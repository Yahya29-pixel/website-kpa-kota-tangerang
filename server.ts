import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import {
  createSessionToken,
  hashPassword,
  requireAuth,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  UPLOADS_DIR,
  buildPublicPayload,
  computeMovementStats,
  createDefaultVisitorStats,
  ensureDatabaseInitialized,
  mutateDatabase,
  readDatabase,
} from './server/db.ts';
import { buildSamplePdfBuffer } from './server/pdfHelper.ts';
import type {
  Activity,
  AdaraActivity,
  AdminUserRecord,
  Award,
  DocumentItem,
  DonorPartner,
  FacebookPost,
  FundraisingProgram,
  InstagramPost,
  NewsArticle,
  OrgMember,
  PaymentAccount,
  ProgramContactPerson,
  ProgramCoordinator,
  PublicAdminUser,
  SuccessStory,
  UserRole,
  VisitorContact,
  VisitorContactSource,
  VolunteerApplication,
  VolunteerContributionType,
  VolunteerStatus,
} from './src/types.ts';

const PORT = 3000;
const PRIVATE_UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'private_uploads');

function isSafeUrl(raw: unknown, allowEmpty = true): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return allowEmpty;
  if (
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/api/')
  ) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function cleanStr(val: unknown, maxLen = 2000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanNum(val: unknown, min = 0, max = 1_000_000_000_000): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

function cleanContacts(raw: unknown): ProgramContactPerson[] {
  if (!Array.isArray(raw)) return [];
  const results: ProgramContactPerson[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as { name?: unknown; whatsapp?: unknown };
    const name = cleanStr(entry.name, 120);
    const whatsapp = cleanStr(entry.whatsapp, 30);
    if (!name) continue;
    if (whatsapp && !/^[0-9+\-\s()]{7,30}$/.test(whatsapp)) continue;
    results.push({ name, whatsapp });
    if (results.length >= 12) break;
  }
  return results;
}

function cleanPaymentAccounts(raw: unknown): PaymentAccount[] {
  if (!Array.isArray(raw)) return [];
  const results: PaymentAccount[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as { bankName?: unknown; accountNumber?: unknown; accountHolder?: unknown };
    const bankName = cleanStr(entry.bankName, 100);
    const accountNumber = cleanStr(entry.accountNumber, 60);
    const accountHolder = cleanStr(entry.accountHolder, 120);
    if (!bankName || !accountNumber) continue;
    results.push({ bankName, accountNumber, accountHolder });
    if (results.length >= 10) break;
  }
  return results;
}

function getTodayDateKey(): string {
  // WIB (Asia/Jakarta, UTC+7) date key YYYY-MM-DD
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

const LIVE_VISITOR_WINDOW_MS = 90_000;
const liveVisitorSessions = new Map<string, number>();

function touchLiveVisitor(visitorKey?: string): number {
  const now = Date.now();
  for (const [key, lastSeen] of liveVisitorSessions.entries()) {
    if (now - lastSeen > LIVE_VISITOR_WINDOW_MS) {
      liveVisitorSessions.delete(key);
    }
  }
  if (visitorKey) {
    if (liveVisitorSessions.size > 10_000 && !liveVisitorSessions.has(visitorKey)) {
      const oldestKey = liveVisitorSessions.keys().next().value;
      if (oldestKey) liveVisitorSessions.delete(oldestKey);
    }
    liveVisitorSessions.set(visitorKey, now);
  }
  return liveVisitorSessions.size;
}

function removeLiveVisitor(visitorKey?: string): void {
  if (visitorKey) {
    liveVisitorSessions.delete(visitorKey);
  }
}

function formatPublicVisitorStats(
  visitorStats: {
    totalVisits?: number;
    uniqueVisitors?: number;
    dailyCounts?: Record<string, number>;
  } | undefined,
  onlineNow: number
) {
  const todayKey = getTodayDateKey();
  const dailyCounts = visitorStats?.dailyCounts || {};
  return {
    onlineNow,
    totalVisits: Number(visitorStats?.totalVisits) || 0,
    uniqueVisitors: Number(visitorStats?.uniqueVisitors) || 0,
    todayVisits: Number(dailyCounts[todayKey]) || 0,
  };
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(bucketKey: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }
  const existing = rateBuckets.get(bucketKey);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) return false;
  existing.count += 1;
  return true;
}

function toPublicUser(u: AdminUserRecord): PublicAdminUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt,
  };
}

function safeId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '15mb' }));

let appBootstrapPromise: Promise<void> | null = null;

async function ensureServerReady(): Promise<void> {
  if (!appBootstrapPromise) {
    appBootstrapPromise = (async () => {
      await ensureDatabaseInitialized();
      await fs.mkdir(PRIVATE_UPLOADS_DIR, { recursive: true }).catch(() => undefined);
    })().catch((err) => {
      appBootstrapPromise = null;
      throw err;
    });
  }
  return appBootstrapPromise;
}

app.use(async (req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
    try {
      await ensureServerReady();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal menginisialisasi layanan database.';
      res.status(500).json({ error: message });
      return;
    }
  }
  next();
});

function registerRoutes(app: express.Express) {

  // Serve public uploads safely with path confinement
  app.get('/uploads/:filename', async (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).json({ error: 'Nama file tidak valid.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Akses ditolak.' });
      return;
    }
    try {
      await fs.access(resolved);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.sendFile(resolved);
    } catch {
      res.status(404).json({ error: 'Berkas tidak ditemukan.' });
    }
  });

  // =====================================================
  // LIVE NEWS SYNC (Adara Relief + Media Nasional RSS)
  // =====================================================
  const LIVE_NEWS_TTL_MS = 30 * 60 * 1000;
  let lastLiveNewsSyncAt = 0;
  let liveNewsSyncPromise: Promise<number> | null = null;

  const decodeHtmlText = (raw: string): string =>
    raw
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#8211;|&ndash;/g, '–')
      .replace(/&#8212;|&mdash;/g, '—')
      .replace(/&#8217;|&#8216;/g, "'")
      .replace(/&#8220;|&#8221;|&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  async function syncLiveKpaNews(timeoutMs = 3500, force = false): Promise<number> {
    const now = Date.now();
    if (!force && now - lastLiveNewsSyncAt < LIVE_NEWS_TTL_MS) {
      return 0;
    }
    if (liveNewsSyncPromise) {
      return liveNewsSyncPromise;
    }
    lastLiveNewsSyncAt = now;

    liveNewsSyncPromise = (async () => {
      try {
        const candidates: Array<Omit<NewsArticle, 'id' | 'isDummy'>> = [];

        // 1. Adara Relief official WordPress API (allowlisted endpoints)
        const adaraEndpoints = [
          'https://adararelief.com/wp-json/wp/v2/posts?_embed=1&search=KPA+Tangerang&per_page=10',
          'https://adararelief.com/wp-json/wp/v2/posts?_embed=1&search=Komunitas+Pecinta+Al+Aqsha&per_page=10',
        ];
        await Promise.allSettled(
          adaraEndpoints.map(async (endpoint) => {
            const resp = await fetch(endpoint, { signal: AbortSignal.timeout(timeoutMs) });
            if (!resp.ok) return;
            const posts = (await resp.json()) as Array<{
              date?: string;
              link?: string;
              title?: { rendered?: string };
              excerpt?: { rendered?: string };
              content?: { rendered?: string };
              _embedded?: { 'wp:featuredmedia'?: Array<{ source_url?: string }> };
            }>;
            if (!Array.isArray(posts)) return;
            for (const p of posts) {
              const link = typeof p.link === 'string' ? p.link.trim() : '';
              if (!link || !isSafeUrl(link, false)) continue;
              const title = decodeHtmlText(p.title?.rendered || '').slice(0, 240);
              const fullText = decodeHtmlText(p.content?.rendered || '');
              const summary = decodeHtmlText(p.excerpt?.rendered || '').slice(0, 400);
              if (!title || !/tangerang|pecinta al[- ]?aqsh?a/i.test(`${title} ${fullText}`)) continue;
              const rawThumb = p._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
              const coverImage =
                rawThumb && isSafeUrl(rawThumb, true)
                  ? rawThumb
                  : '/assets/aistudio/Adara_Logo-01_702d103f.png';
              candidates.push({
                title,
                sourceName: 'Adara Relief International',
                sourceDomain: 'adararelief.com',
                sourceType: 'adara',
                articleUrl: link,
                coverImage,
                summary: summary || title,
                publishedAt:
                  typeof p.date === 'string'
                    ? p.date.slice(0, 10)
                    : new Date().toISOString().slice(0, 10),
              });
            }
          })
        );

        // 2. Media massa nasional via Google News RSS (allowlisted endpoint, filtered strictly for Al-Aqsha/Palestina/Adara)
        try {
          const rssUrl =
            'https://news.google.com/rss/search?q=%22Komunitas+Pecinta+Al+Aqsha%22+OR+(%22KPA+Tangerang%22+Adara)+OR+(%22KPA+Kota+Tangerang%22+Palestina)&hl=id&gl=ID&ceid=ID:id';
          const rssResp = await fetch(rssUrl, { signal: AbortSignal.timeout(timeoutMs) });
          if (rssResp.ok) {
            const xml = await rssResp.text();
            const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
            for (const block of items.slice(0, 10)) {
              const rawTitle = (block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
              const rawLink = (block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '';
              const rawPub = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '';
              const rawSource = (block.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1] || '';
              const rawDesc = (block.match(/<description>([\s\S]*?)<\/description>/) || [])[1] || '';

              const link = decodeHtmlText(rawLink);
              if (!link || !isSafeUrl(link, false)) continue;
              const title = decodeHtmlText(rawTitle).replace(/\s+-\s+[^-]+$/, '').slice(0, 240);
              const desc = decodeHtmlText(rawDesc).slice(0, 400);
              const combined = `${title} ${desc}`;
              if (!title || !/(al[- ]?aqsh?a|palestin|adara)/i.test(combined)) continue;

              const sourceName = decodeHtmlText(rawSource) || 'Media Nasional';
              const parsedDate = rawPub ? new Date(rawPub) : new Date();
              const publishedAt = Number.isNaN(parsedDate.getTime())
                ? new Date().toISOString().slice(0, 10)
                : parsedDate.toISOString().slice(0, 10);

              let domain = 'news.google.com';
              try {
                domain = new URL(link).hostname.replace(/^www\./, '');
              } catch {
                // ignore
              }
              const isAdara = domain.includes('adararelief.com') || /adara/i.test(sourceName);
              candidates.push({
                title,
                sourceName,
                sourceDomain: domain,
                sourceType: isAdara ? 'adara' : 'external',
                articleUrl: link,
                coverImage: isAdara
                  ? '/assets/aistudio/Adara_Logo-01_702d103f.png'
                  : '/src/assets/images/hero_alaqsha_tangerang_1796451597494.jpg',
                summary: desc || title,
                publishedAt,
              });
            }
          }
        } catch {
          // ignore RSS errors silently
        }

        if (candidates.length === 0) {
          lastLiveNewsSyncAt = Date.now();
          return 0;
        }

        const addedCount = await mutateDatabase((db) => {
          if (!Array.isArray(db.newsArticles)) {
            db.newsArticles = [];
          }
          const existingUrls = new Set(
            db.newsArticles.map((n) => n.articleUrl.replace(/\/+$/, '').toLowerCase())
          );
          let added = 0;
          for (const item of candidates) {
            if (item.title.toLowerCase().includes('adara tempuh jalur diplomasi demi palestina')) {
              continue;
            }
            const norm = item.articleUrl.replace(/\/+$/, '').toLowerCase();
            if (existingUrls.has(norm)) continue;
            db.newsArticles.push({
              id: safeId('news'),
              ...item,
              isDummy: false,
            });
            existingUrls.add(norm);
            added += 1;
          }
          db.newsArticles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
          return added;
        });

        lastLiveNewsSyncAt = Date.now();
        return addedCount;
      } finally {
        liveNewsSyncPromise = null;
      }
    })();

    return liveNewsSyncPromise;
  }

  // =====================================================
  // PUBLIC ROUTES
  // =====================================================
  app.get('/api/public/overview', async (_req, res) => {
    try {
      await Promise.race([
        syncLiveKpaNews(2500).catch(() => 0),
        new Promise<void>((resolve) => setTimeout(resolve, 2600)),
      ]);
      const db = await readDatabase();
      res.json(buildPublicPayload(db));
    } catch {
      res.status(500).json({ error: 'Gagal memuat data situs KPA.' });
    }
  });

  const KPA_YT_CHANNEL_ID = 'UCjKE_p4xdC2blJ1LL7kLB2A';
  const KPA_YT_CHANNEL_URL = 'https://www.youtube.com/@kpakotatangerang';
  const decodeXmlText = (raw: string): string =>
    raw
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
      .trim();

  let cachedYtVideos: Array<{
    videoId: string;
    title: string;
    publishedAt: string;
    thumbnailUrl: string;
    link: string;
    isShort: boolean;
  }> = [];
  let cachedYtAt = 0;

  app.get('/api/public/youtube-channel', async (_req, res) => {
    const now = Date.now();
    if (cachedYtVideos.length > 0 && now - cachedYtAt < 15 * 60 * 1000) {
      res.json({
        channelUrl: KPA_YT_CHANNEL_URL,
        channelTitle: 'KPA Kota Tangerang',
        videos: cachedYtVideos,
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const ytRes = await fetch(
        `https://www.youtube.com/feeds/videos.xml?channel_id=${KPA_YT_CHANNEL_ID}`,
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      if (!ytRes.ok) {
        res.status(cachedYtVideos.length > 0 ? 200 : 502).json({
          channelUrl: KPA_YT_CHANNEL_URL,
          channelTitle: 'KPA Kota Tangerang',
          videos: cachedYtVideos,
        });
        return;
      }

      const xml = await ytRes.text();
      const parsed = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
        .map((m) => {
          const entry = m[1] || '';
          const videoId = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1]?.trim() || '';
          const titleRaw = (entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
          const publishedAt =
            (entry.match(/<published>([^<]+)<\/published>/) || [])[1]?.trim() || '';
          const link =
            (entry.match(/<link rel="alternate" href="([^"]+)"/) || [])[1]?.trim() ||
            `https://www.youtube.com/watch?v=${videoId}`;
          return {
            videoId,
            title: decodeXmlText(titleRaw),
            publishedAt,
            thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            link,
            isShort: link.includes('/shorts/'),
          };
        })
        .filter((v) => /^[A-Za-z0-9_-]{6,20}$/.test(v.videoId));

      if (parsed.length > 0) {
        cachedYtVideos = parsed;
        cachedYtAt = now;
      }

      res.json({
        channelUrl: KPA_YT_CHANNEL_URL,
        channelTitle: 'KPA Kota Tangerang',
        videos: cachedYtVideos,
      });
    } catch {
      res.json({
        channelUrl: KPA_YT_CHANNEL_URL,
        channelTitle: 'KPA Kota Tangerang',
        videos: cachedYtVideos,
      });
    }
  });

  app.get('/api/public/sample-pdf/:slug', (req, res) => {
    const slug = req.params.slug;
    if (slug === 'materi-edukasi') {
      const pdf = buildSamplePdfBuffer(
        'KPA KOTA TANGERANG - MATERI EDUKASI AL-AQSHA',
        'Visi: Luaskan Jaringan, Optimalkan Gerak, Mudahkan Masyarakat Bantu Palestina.',
        [
          'Dokumen Contoh Preview (Data Dummy)',
          '------------------------------------------------------------',
          '1. Mengenal Keutamaan Masjid Al-Aqsha dalam Sejarah Islam.',
          '2. Peran Komunitas Lokal dalam Edukasi & Kemanusiaan.',
          '3. Cara Berpartisipasi melalui Program OTA HAQ, OTA DYP, dan Wakaf Orbit.',
          ' ',
          'Sekretariat: Buana Gardenia Blok F1 No. 16 RT 03/RW 04,',
          'Kelurahan Pinang, Kota Tangerang, Banten 15145 | WA: 085214138900',
        ]
      );
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="kpa-materi-edukasi-preview.pdf"');
      res.send(pdf);
      return;
    }
    if (slug === 'lpj-kpa') {
      const pdf = buildSamplePdfBuffer(
        'LAPORAN PERTANGGUNGJAWABAN (CONTOH PREVIEW)',
        'KPA (Komunitas Pecinta Al Aqsha) Kota Tangerang - 2025',
        [
          'Dokumen Contoh Preview (Data Dummy - Dapat diganti PDF resmi oleh Admin)',
          '------------------------------------------------------------',
          'Ringkasan Program Penyaluran:',
          '- Penyaluran Langsung Sumur Bor Aceh Tamiang (Terealisasi)',
          '- Bantuan Paket Pangan & Medis Darurat Keluarga Gaza (Berjalan)',
          '- Pembinaan Orang Tua Asuh OTA HAQ & OTA DYP (Berjalan)',
          ' ',
          'Seluruh dokumen resmi dapat diunggah admin melalui Dashboard Admin.',
        ]
      );
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="kpa-lpj-preview.pdf"');
      res.send(pdf);
      return;
    }
    res.status(404).json({ error: 'Dokumen PDF tidak tersedia untuk publik.' });
  });

  app.post('/api/public/volunteers', async (req, res) => {
    const fullName = cleanStr(req.body?.fullName, 120);
    const whatsapp = cleanStr(req.body?.whatsapp, 30);
    const email = cleanStr(req.body?.email, 120);
    const domicile = cleanStr(req.body?.domicile, 160);
    const contributionType = cleanStr(req.body?.contributionType, 60) as VolunteerContributionType;
    const reason = cleanStr(req.body?.reason, 1200);
    const orgExperience = cleanStr(req.body?.orgExperience, 800);
    const privacyConsent = req.body?.privacyConsent === true;

    const allowedTypes: VolunteerContributionType[] = [
      'Relawan Kegiatan',
      'Duta KPA',
      'Penggerak Komunitas',
      'Kolaborator Program',
      'Mitra Organisasi',
    ];

    if (
      fullName.length < 2 ||
      !/^[0-9+\-\s]{8,20}$/.test(whatsapp) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      domicile.length < 3 ||
      !allowedTypes.includes(contributionType) ||
      reason.length < 10 ||
      !privacyConsent
    ) {
      res.status(400).json({
        error:
          'Mohon lengkapi seluruh kolom wajib dengan format nomor WhatsApp dan email yang valid serta setujui kebijakan privasi data.',
      });
      return;
    }

    try {
      const record = await mutateDatabase((db) => {
        const created: VolunteerApplication = {
          id: safeId('vol'),
          fullName,
          whatsapp,
          email,
          domicile,
          contributionType,
          reason,
          orgExperience,
          privacyConsent: true,
          status: 'Menunggu Review',
          submittedAt: new Date().toISOString(),
          isDummy: false,
        };
        db.volunteers.unshift(created);
        if (!Array.isArray(db.visitorContacts)) {
          db.visitorContacts = [];
        }
        db.visitorContacts.unshift({
          id: safeId('vc'),
          name: fullName,
          whatsapp,
          source: 'Pendaftaran Relawan / Pengurus',
          message: `${contributionType} · ${domicile}`,
          submittedAt: created.submittedAt,
        });
        if (db.visitorContacts.length > 500) {
          db.visitorContacts = db.visitorContacts.slice(0, 500);
        }
        return created;
      });
      res.status(201).json({
        id: record.id,
        fullName: record.fullName,
        contributionType: record.contributionType,
        submittedAt: record.submittedAt,
      });
    } catch {
      res.status(500).json({ error: 'Gagal menyimpan pendaftaran relawan ke database.' });
    }
  });

  app.post('/api/public/visit', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`visit:${ip}`, 60, 60_000)) {
      res.status(204).end();
      return;
    }
    const rawVisitorId = cleanStr(req.body?.visitorId, 80);
    const visitorId = /^[a-zA-Z0-9_-]{8,80}$/.test(rawVisitorId) ? rawVisitorId : '';
    const todayKey = getTodayDateKey();

    try {
      const onlineNow = touchLiveVisitor(visitorId || `ip:${ip}`);
      const stats = await mutateDatabase((db) => {
        if (!db.visitorStats) {
          db.visitorStats = createDefaultVisitorStats();
        }
        if (!Array.isArray(db.uniqueVisitorIds)) {
          db.uniqueVisitorIds = [];
        }
        if (!db.visitorStats.dailyCounts || typeof db.visitorStats.dailyCounts !== 'object') {
          db.visitorStats.dailyCounts = {};
        }

        db.visitorStats.totalVisits = (db.visitorStats.totalVisits || 0) + 1;
        db.visitorStats.dailyCounts[todayKey] =
          (db.visitorStats.dailyCounts[todayKey] || 0) + 1;
        db.visitorStats.todayVisits = db.visitorStats.dailyCounts[todayKey];
        db.visitorStats.lastVisitAt = new Date().toISOString();

        // Keep only the last 90 daily keys
        const dateKeys = Object.keys(db.visitorStats.dailyCounts).sort();
        if (dateKeys.length > 90) {
          for (const oldKey of dateKeys.slice(0, dateKeys.length - 90)) {
            delete db.visitorStats.dailyCounts[oldKey];
          }
        }

        if (visitorId && !db.uniqueVisitorIds.includes(visitorId)) {
          db.uniqueVisitorIds.push(visitorId);
          db.visitorStats.uniqueVisitors = (db.visitorStats.uniqueVisitors || 0) + 1;
          if (db.uniqueVisitorIds.length > 5000) {
            db.uniqueVisitorIds = db.uniqueVisitorIds.slice(db.uniqueVisitorIds.length - 5000);
          }
        }

        return formatPublicVisitorStats(db.visitorStats, onlineNow);
      });
      res.json({ ok: true, ...stats });
    } catch {
      res.status(500).json({ error: 'Gagal mencatat kunjungan.' });
    }
  });

  app.get('/api/public/live-visitors', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`live-get:${ip}`, 60, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak permintaan.' });
      return;
    }
    try {
      const db = await readDatabase();
      const onlineNow = touchLiveVisitor();
      res.json(formatPublicVisitorStats(db.visitorStats, onlineNow));
    } catch {
      res.status(500).json({ error: 'Gagal memuat statistik pengunjung.' });
    }
  });

  app.post('/api/public/live-visitors', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`live-post:${ip}`, 60, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak permintaan.' });
      return;
    }
    const rawVisitorId = cleanStr(req.body?.visitorId, 80);
    const visitorId = /^[a-zA-Z0-9_-]{8,80}$/.test(rawVisitorId) ? rawVisitorId : '';
    try {
      const db = await readDatabase();
      const onlineNow = touchLiveVisitor(visitorId || `ip:${ip}`);
      res.json(formatPublicVisitorStats(db.visitorStats, onlineNow));
    } catch {
      res.status(500).json({ error: 'Gagal memperbarui status pengunjung.' });
    }
  });

  app.post('/api/public/live-visitors/leave', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const rawVisitorId = cleanStr(req.body?.visitorId, 80);
    const visitorId = /^[a-zA-Z0-9_-]{8,80}$/.test(rawVisitorId) ? rawVisitorId : '';
    removeLiveVisitor(visitorId || `ip:${ip}`);
    res.status(204).end();
  });

  app.post('/api/public/visitor-contact', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`vcontact:${ip}`, 15, 60_000)) {
      res.status(429).json({ error: 'Terlalu banyak pengiriman. Mohon tunggu sebentar.' });
      return;
    }

    const name = cleanStr(req.body?.name, 120) || 'Pengunjung Website';
    const whatsapp = cleanStr(req.body?.whatsapp, 30);
    const rawSource = cleanStr(req.body?.source, 60) as VisitorContactSource;
    const message = cleanStr(req.body?.message, 600);

    const allowedSources: VisitorContactSource[] = [
      'Buku Tamu Website',
      'Pendaftaran Relawan / Pengurus',
      'Store KPA',
      'Kontak Cepat WA',
    ];
    const source: VisitorContactSource = allowedSources.includes(rawSource)
      ? rawSource
      : 'Buku Tamu Website';

    if (!/^[0-9+\-\s()]{8,25}$/.test(whatsapp)) {
      res.status(400).json({ error: 'Format nomor WhatsApp tidak valid.' });
      return;
    }

    try {
      const created = await mutateDatabase((db) => {
        if (!Array.isArray(db.visitorContacts)) {
          db.visitorContacts = [];
        }
        const entry: VisitorContact = {
          id: safeId('vc'),
          name,
          whatsapp,
          source,
          message,
          submittedAt: new Date().toISOString(),
        };
        db.visitorContacts.unshift(entry);
        if (db.visitorContacts.length > 500) {
          db.visitorContacts = db.visitorContacts.slice(0, 500);
        }
        return entry;
      });
      res.status(201).json({ id: created.id, submittedAt: created.submittedAt });
    } catch {
      res.status(500).json({ error: 'Gagal menyimpan kontak WhatsApp pengunjung.' });
    }
  });

  // Cached public translation proxy (Indonesian -> English / Arabic)
  const translateCache = new Map<string, string>();
  const TRANSLATE_CACHE_MAX = 5000;
  const translateRateLimits = new Map<string, { count: number; resetAt: number }>();

  app.post('/api/public/translate', async (req, res) => {
    const target = req.body?.target;
    const rawTexts = req.body?.texts;

    if (target !== 'en' && target !== 'ar') {
      res.status(400).json({ error: 'Bahasa tujuan harus "en" atau "ar".' });
      return;
    }
    if (!Array.isArray(rawTexts) || rawTexts.length === 0) {
      res.status(400).json({ error: 'Daftar teks harus berupa array tidak kosong.' });
      return;
    }

    const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
    const now = Date.now();
    const limitEntry = translateRateLimits.get(clientIp);
    if (!limitEntry || now >= limitEntry.resetAt) {
      translateRateLimits.set(clientIp, { count: 1, resetAt: now + 60_000 });
    } else if (limitEntry.count >= 120) {
      res.status(429).json({ error: 'Terlalu banyak permintaan terjemahan.' });
      return;
    } else {
      limitEntry.count += 1;
    }

    const uniqueTexts: string[] = [];
    const seen = new Set<string>();
    for (const item of rawTexts) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      if (!trimmed || trimmed.length > 4000 || seen.has(trimmed)) continue;
      seen.add(trimmed);
      uniqueTexts.push(trimmed);
      if (uniqueTexts.length >= 80) break;
    }

    const translations: Record<string, string> = {};
    const pending: string[] = [];

    for (const text of uniqueTexts) {
      const cacheKey = `${target}::${text}`;
      const cached = translateCache.get(cacheKey);
      if (cached !== undefined) {
        translations[text] = cached;
      } else {
        pending.push(text);
      }
    }

    const fetchOne = async (text: string): Promise<void> => {
      try {
        const params = new URLSearchParams({
          client: 'gtx',
          sl: 'id',
          tl: target,
          dt: 't',
          q: text,
        });
        const upstream = await fetch(
          `https://translate.googleapis.com/translate_a/single?${params.toString()}`,
          { signal: AbortSignal.timeout(6000) }
        );
        if (!upstream.ok) return;
        const json = (await upstream.json()) as unknown;
        if (!Array.isArray(json) || !Array.isArray(json[0])) return;
        const translated = (json[0] as unknown[])
          .map((part) => (Array.isArray(part) && typeof part[0] === 'string' ? part[0] : ''))
          .join('')
          .trim();
        if (!translated) return;
        translations[text] = translated;
        if (translateCache.size >= TRANSLATE_CACHE_MAX) {
          const firstKey = translateCache.keys().next().value;
          if (firstKey !== undefined) translateCache.delete(firstKey);
        }
        translateCache.set(`${target}::${text}`, translated);
      } catch {
        // Keep original text on transient translation errors
      }
    };

    const concurrency = 6;
    for (let i = 0; i < pending.length; i += concurrency) {
      await Promise.all(pending.slice(i, i + concurrency).map(fetchOne));
    }

    res.json({ translations });
  });

  // =====================================================
  // AUTH ROUTES
  // =====================================================
  app.get('/api/auth/status', async (_req, res) => {
    try {
      const db = await readDatabase();
      const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE?.trim());
      res.json({
        needsInitialSetup: !hasEnvPasscode && db.users.length === 0,
        hasEnvPasscode,
      });
    } catch {
      res.status(500).json({ error: 'Gagal memeriksa status autentikasi.' });
    }
  });

  app.post('/api/auth/claim-admin', async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({
        error: 'Passcode admin telah dikonfigurasi di server environment. Silakan login langsung.',
      });
      return;
    }

    const name = cleanStr(req.body?.name, 100);
    const email = cleanStr(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      res.status(400).json({
        error: 'Nama minimal 2 karakter, email valid, dan kata sandi minimal 8 karakter.',
      });
      return;
    }

    try {
      const passwordHash = await hashPassword(password);
      const createdUser = await mutateDatabase((db) => {
        if (db.users.length > 0) {
          return null;
        }
        const now = new Date().toISOString();
        const user: AdminUserRecord = {
          id: safeId('usr'),
          name,
          email,
          role: 'super_admin',
          passwordHash,
          createdAt: now,
          lastLoginAt: now,
        };
        db.users.push(user);
        return user;
      });

      if (!createdUser) {
        res.status(409).json({
          error: 'Akun Super Admin sudah diklaim sebelumnya. Silakan masuk dengan akun terdaftar.',
        });
        return;
      }

      const token = createSessionToken({
        userId: createdUser.id,
        email: createdUser.email,
        name: createdUser.name,
        role: createdUser.role,
      });

      res.status(201).json({
        token,
        user: toPublicUser(createdUser),
      });
    } catch {
      res.status(500).json({ error: 'Gagal membuat akun Super Admin.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const email = cleanStr(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    if (!password) {
      res.status(400).json({ error: 'Kata sandi atau passcode wajib diisi.' });
      return;
    }

    try {
      // Check server environment passcode first if set
      if (envPasscode) {
        const a = crypto.createHash('sha256').update(password).digest();
        const b = crypto.createHash('sha256').update(envPasscode).digest();
        if (crypto.timingSafeEqual(a, b)) {
          const userEmail = email || 'admin@kpakotatangerang.org';
          const token = createSessionToken({
            userId: 'env-super-admin',
            email: userEmail,
            name: 'Admin KPA (Env)',
            role: 'super_admin',
          });
          res.json({
            token,
            user: {
              id: 'env-super-admin',
              name: 'Admin KPA (Env)',
              email: userEmail,
              role: 'super_admin' as UserRole,
              createdAt: new Date().toISOString(),
              lastLoginAt: new Date().toISOString(),
            },
          });
          return;
        }
      }

      const db = await readDatabase();
      const matched = db.users.find((u) => u.email.toLowerCase() === email);
      if (!matched) {
        res.status(401).json({ error: 'Email atau kata sandi admin tidak valid.' });
        return;
      }

      const valid = await verifyPassword(password, matched.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Email atau kata sandi admin tidak valid.' });
        return;
      }

      await mutateDatabase((draft) => {
        const target = draft.users.find((u) => u.id === matched.id);
        if (target) target.lastLoginAt = new Date().toISOString();
      });

      const token = createSessionToken({
        userId: matched.id,
        email: matched.email,
        name: matched.name,
        role: matched.role,
      });

      res.json({
        token,
        user: toPublicUser({ ...matched, lastLoginAt: new Date().toISOString() }),
      });
    } catch {
      res.status(500).json({ error: 'Gagal memproses login admin.' });
    }
  });

  app.get('/api/auth/me', requireAuth(), (req: AuthenticatedRequest, res) => {
    res.json({ user: req.adminUser });
  });

  // =====================================================
  // PROTECTED ADMIN ROUTES
  // =====================================================
  app.get('/api/admin/overview', requireAuth(), async (_req, res) => {
    try {
      const db = await readDatabase();
      res.json({
        profile: db.profile,
        orgMembers: db.orgMembers,
        programCoordinators: db.programCoordinators || [],
        activities: db.activities,
        adaraActivities: db.adaraActivities,
        fundraisingPrograms: db.fundraisingPrograms,
        successStories: db.successStories,
        awards: db.awards,
        donors: db.donors,
        volunteers: db.volunteers,
        wakafOrbit: db.wakafOrbit,
        documents: db.documents,
        instagramPosts: db.instagramPosts,
        facebookPosts: db.facebookPosts || [],
        newsArticles: db.newsArticles || [],
        users: db.users.map(toPublicUser),
        stats: computeMovementStats(db),
        visitorStats: (() => {
          const vs = db.visitorStats || createDefaultVisitorStats();
          const todayKey = getTodayDateKey();
          return {
            ...vs,
            todayVisits: vs.dailyCounts?.[todayKey] || 0,
          };
        })(),
        visitorContacts: db.visitorContacts || [],
      });
    } catch {
      res.status(500).json({ error: 'Gagal memuat data dashboard admin.' });
    }
  });

  app.delete(
    '/api/admin/visitor-contacts/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        if (!Array.isArray(db.visitorContacts)) return false;
        const before = db.visitorContacts.length;
        db.visitorContacts = db.visitorContacts.filter((v) => v.id !== req.params.id);
        return db.visitorContacts.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Kontak pengunjung tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  app.get('/api/admin/sample-pdf/internal-raker', requireAuth(), (_req, res) => {
    const pdf = buildSamplePdfBuffer(
      'DOKUMEN INTERNAL KPA (KHUSUS ADMIN TEROTORISASI)',
      'Notulensi Raker & Rencana Strategis KPA Kota Tangerang',
      [
        'Akses Terbatas - Hanya dapat diakses melalui Dashboard Admin.',
        'Dokumen ini tidak dipublikasikan pada portal dokumentasi publik.',
      ]
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="internal-raker-kpa.pdf"');
    res.send(pdf);
  });

  app.get('/api/admin/private-file/:filename', requireAuth(), async (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).json({ error: 'Nama file tidak valid.' });
      return;
    }
    const resolved = path.resolve(PRIVATE_UPLOADS_DIR, filename);
    if (!resolved.startsWith(PRIVATE_UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Akses ditolak.' });
      return;
    }
    try {
      await fs.access(resolved);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.sendFile(resolved);
    } catch {
      res.status(404).json({ error: 'Dokumen privat tidak ditemukan.' });
    }
  });

  app.post(
    '/api/admin/upload',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const filename = cleanStr(req.body?.filename, 120);
      const mimeType = cleanStr(req.body?.mimeType, 100);
      const base64Data = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';
      const isPublic = req.body?.isPublic !== false;

      const allowedMimes: Record<string, string> = {
        'image/jpeg': '.jpg',
        'image/png': '.png',
        'image/webp': '.webp',
        'video/mp4': '.mp4',
        'application/pdf': '.pdf',
      };

      const ext = allowedMimes[mimeType];
      if (!ext) {
        res.status(400).json({
          error: 'Format berkas tidak didukung. Gunakan JPG, PNG, WEBP, MP4, atau PDF.',
        });
        return;
      }

      const rawBase64 = base64Data.includes(',') ? base64Data.split(',')[1] || '' : base64Data;
      const buf = Buffer.from(rawBase64, 'base64');
      if (buf.length === 0 || buf.length > 10 * 1024 * 1024) {
        res.status(400).json({ error: 'Ukuran berkas harus antara 1 byte hingga 10 MB.' });
        return;
      }

      const safeSlug = filename
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '-')
        .slice(0, 40) || 'kpa-file';
      const finalName = `${safeSlug}-${Date.now()}${ext}`;
      const targetDir = isPublic ? UPLOADS_DIR : PRIVATE_UPLOADS_DIR;
      const targetPath = path.resolve(targetDir, finalName);

      if (!targetPath.startsWith(targetDir + path.sep)) {
        res.status(403).json({ error: 'Jalur penyimpanan tidak diizinkan.' });
        return;
      }

      try {
        await fs.mkdir(targetDir, { recursive: true });
        await fs.writeFile(targetPath, buf);
        const url = isPublic ? `/uploads/${finalName}` : `/api/admin/private-file/${finalName}`;
        res.status(201).json({ url, filename: finalName });
      } catch {
        res.status(500).json({ error: 'Gagal menyimpan berkas unggahan.' });
      }
    }
  );

  // Profile & Settings
  app.put('/api/admin/profile', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const b = req.body || {};
    if (
      !isSafeUrl(b.instagramUrl, false) ||
      !isSafeUrl(b.facebookUrl ?? '', true) ||
      !isSafeUrl(b.wakafOrbitUrl ?? '', true) ||
      !isSafeUrl(b.adaraWebsiteUrl, false) ||
      !isSafeUrl(b.paymentInfo?.qrisImageUrl ?? '', true)
    ) {
      res.status(400).json({ error: 'Format URL media sosial, Wakaf Orbit, Adara, atau QRIS tidak valid.' });
      return;
    }

    try {
      const updated = await mutateDatabase((db) => {
        db.profile = {
          ...db.profile,
          name: cleanStr(b.name, 160) || db.profile.name,
          aboutHeadline: cleanStr(b.aboutHeadline, 200) || db.profile.aboutHeadline,
          aboutSummary: cleanStr(b.aboutSummary, 1000),
          history: cleanStr(b.history, 6000),
          mission: Array.isArray(b.mission)
            ? b.mission.map((m: unknown) => cleanStr(m, 500)).filter(Boolean)
            : db.profile.mission,
          objectives: Array.isArray(b.objectives)
            ? b.objectives.map((o: unknown) => cleanStr(o, 500)).filter(Boolean)
            : db.profile.objectives,
          values: Array.isArray(b.values)
            ? b.values
                .map((v: { title?: unknown; description?: unknown }) => ({
                  title: cleanStr(v?.title, 120),
                  description: cleanStr(v?.description, 500),
                }))
                .filter((v: { title: string }) => Boolean(v.title))
            : db.profile.values,
          secretariatAddress: cleanStr(b.secretariatAddress, 300),
          whatsappNumber: cleanStr(b.whatsappNumber, 30),
          instagramUrl: cleanStr(b.instagramUrl, 300),
          facebookUrl: cleanStr(b.facebookUrl, 300) || db.profile.facebookUrl,
          wakafOrbitUrl: cleanStr(b.wakafOrbitUrl, 300) || db.profile.wakafOrbitUrl,
          adaraWebsiteUrl: cleanStr(b.adaraWebsiteUrl, 300),
          email: cleanStr(b.email, 120),
          paymentInfo: {
            bankName: cleanStr(b.paymentInfo?.bankName, 100),
            accountNumber: cleanStr(b.paymentInfo?.accountNumber, 60),
            accountHolder: cleanStr(b.paymentInfo?.accountHolder, 120),
            qrisImageUrl: cleanStr(b.paymentInfo?.qrisImageUrl, 300),
            instructions: cleanStr(b.paymentInfo?.instructions, 1000),
            confirmationName:
              cleanStr(b.paymentInfo?.confirmationName, 80) ||
              db.profile.paymentInfo?.confirmationName ||
              'Kanti',
            confirmationWhatsapp:
              cleanStr(b.paymentInfo?.confirmationWhatsapp, 30) ||
              db.profile.paymentInfo?.confirmationWhatsapp ||
              '+62 815-1328-1245',
            accounts:
              b.paymentInfo?.accounts !== undefined
                ? cleanPaymentAccounts(b.paymentInfo.accounts)
                : db.profile.paymentInfo?.accounts || [],
          },
          baselineStats: {
            extraActivities: cleanNum(b.baselineStats?.extraActivities, 0, 100000),
            extraVolunteers: cleanNum(b.baselineStats?.extraVolunteers, 0, 100000),
            extraDonors: cleanNum(b.baselineStats?.extraDonors, 0, 100000),
            extraPartners: cleanNum(b.baselineStats?.extraPartners, 0, 100000),
            extraProgramsCompleted: cleanNum(b.baselineStats?.extraProgramsCompleted, 0, 100000),
          },
        };
        return db.profile;
      });
      res.json(updated);
    } catch {
      res.status(500).json({ error: 'Gagal memperbarui profil organisasi.' });
    }
  });

  // Sinergi Wakaf Orbit
  app.put(
    '/api/admin/wakaf-orbit',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.heroImage ?? '', true)) {
        res.status(400).json({ error: 'URL gambar utama Wakaf Orbit tidak valid.' });
        return;
      }
      try {
        const updated = await mutateDatabase((db) => {
          db.wakafOrbit = {
            headline: cleanStr(b.headline, 200) || db.wakafOrbit.headline,
            subheadline: cleanStr(b.subheadline, 300),
            description: cleanStr(b.description, 4000),
            objectives: Array.isArray(b.objectives)
              ? b.objectives.map((o: unknown) => cleanStr(o, 400)).filter(Boolean)
              : db.wakafOrbit.objectives,
            benefits: Array.isArray(b.benefits)
              ? b.benefits.map((o: unknown) => cleanStr(o, 400)).filter(Boolean)
              : db.wakafOrbit.benefits,
            participationSteps: Array.isArray(b.participationSteps)
              ? b.participationSteps.map((s: { step?: unknown; title?: unknown; detail?: unknown }) => ({
                  step: cleanStr(s?.step, 10),
                  title: cleanStr(s?.title, 120),
                  detail: cleanStr(s?.detail, 400),
                }))
              : db.wakafOrbit.participationSteps,
            heroImage: cleanStr(b.heroImage, 400),
            galleryImages: Array.isArray(b.galleryImages)
              ? b.galleryImages.filter((u: unknown) => isSafeUrl(u, false)).slice(0, 10)
              : db.wakafOrbit.galleryImages,
            whatsappConsultMessage: cleanStr(b.whatsappConsultMessage, 500),
            contactPerson: cleanStr(b.contactPerson, 160),
            isDummy: Boolean(b.isDummy),
          };
          return db.wakafOrbit;
        });
        res.json(updated);
      } catch {
        res.status(500).json({ error: 'Gagal memperbarui konten Sinergi Wakaf Orbit.' });
      }
    }
  );

  // Org Members CRUD
  app.post('/api/admin/org-members', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const b = req.body || {};
    if (!isSafeUrl(b.photoUrl ?? '', true)) {
      res.status(400).json({ error: 'URL foto pengurus tidak valid.' });
      return;
    }
    const created = await mutateDatabase((db) => {
      const item: OrgMember = {
        id: safeId('org'),
        name: cleanStr(b.name, 120),
        roleTitle: cleanStr(b.roleTitle, 140),
        division: cleanStr(b.division, 100),
        parentId: b.parentId ? cleanStr(b.parentId, 60) : null,
        photoUrl: cleanStr(b.photoUrl, 400),
        bio: cleanStr(b.bio, 600),
        order: cleanNum(b.order, 1, 999),
        isDummy: Boolean(b.isDummy),
        contacts: cleanContacts(b.contacts),
      };
      db.orgMembers.push(item);
      return item;
    });
    res.status(201).json(created);
  });

  app.put('/api/admin/org-members/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const b = req.body || {};
    if (!isSafeUrl(b.photoUrl ?? '', true)) {
      res.status(400).json({ error: 'URL foto pengurus tidak valid.' });
      return;
    }
    const updated = await mutateDatabase((db) => {
      const idx = db.orgMembers.findIndex((m) => m.id === req.params.id);
      if (idx === -1) return null;
      db.orgMembers[idx] = {
        ...db.orgMembers[idx],
        name: cleanStr(b.name, 120),
        roleTitle: cleanStr(b.roleTitle, 140),
        division: cleanStr(b.division, 100),
        parentId: b.parentId ? cleanStr(b.parentId, 60) : null,
        photoUrl: cleanStr(b.photoUrl, 400),
        bio: cleanStr(b.bio, 600),
        order: cleanNum(b.order, 1, 999),
        isDummy: Boolean(b.isDummy),
        contacts:
          b.contacts !== undefined ? cleanContacts(b.contacts) : db.orgMembers[idx].contacts,
      };
      return db.orgMembers[idx];
    });
    if (!updated) {
      res.status(404).json({ error: 'Pengurus tidak ditemukan.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/org-members/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const deleted = await mutateDatabase((db) => {
      const before = db.orgMembers.length;
      db.orgMembers = db.orgMembers.filter((m) => m.id !== req.params.id);
      return db.orgMembers.length < before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Pengurus tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // Program Coordinators (PJ Program KPA & WhatsApp Contacts) CRUD
  app.post(
    '/api/admin/program-coordinators',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      const programName = cleanStr(b.programName, 140);
      if (!programName) {
        res.status(400).json({ error: 'Nama program PJ wajib diisi.' });
        return;
      }
      const coverImage = isSafeUrl(b.coverImage) ? cleanStr(b.coverImage, 500) : '';
      const contacts = cleanContacts(b.contacts);
      const created = await mutateDatabase((db) => {
        if (!Array.isArray(db.programCoordinators)) {
          db.programCoordinators = [];
        }
        const item: ProgramCoordinator = {
          id: safeId('pj'),
          programName,
          categoryTag: cleanStr(b.categoryTag, 80) || 'Program KPA',
          coverImage,
          description: cleanStr(b.description, 600),
          contacts,
          order: cleanNum(b.order, 1, 999) || db.programCoordinators.length + 1,
        };
        db.programCoordinators.push(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.put(
    '/api/admin/program-coordinators/:id',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      const programName = cleanStr(b.programName, 140);
      if (!programName) {
        res.status(400).json({ error: 'Nama program PJ wajib diisi.' });
        return;
      }
      const coverImage = isSafeUrl(b.coverImage) ? cleanStr(b.coverImage, 500) : undefined;
      const contacts = cleanContacts(b.contacts);
      const updated = await mutateDatabase((db) => {
        if (!Array.isArray(db.programCoordinators)) {
          db.programCoordinators = [];
        }
        const idx = db.programCoordinators.findIndex((p) => p.id === req.params.id);
        if (idx === -1) return null;
        db.programCoordinators[idx] = {
          ...db.programCoordinators[idx],
          programName,
          categoryTag: cleanStr(b.categoryTag, 80) || db.programCoordinators[idx].categoryTag,
          coverImage: coverImage !== undefined ? coverImage : db.programCoordinators[idx].coverImage || '',
          description: cleanStr(b.description, 600),
          contacts,
          order: cleanNum(b.order, 1, 999) || db.programCoordinators[idx].order,
        };
        return db.programCoordinators[idx];
      });
      if (!updated) {
        res.status(404).json({ error: 'PJ Program tidak ditemukan.' });
        return;
      }
      res.json(updated);
    }
  );

  app.delete(
    '/api/admin/program-coordinators/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        if (!Array.isArray(db.programCoordinators)) return false;
        const before = db.programCoordinators.length;
        db.programCoordinators = db.programCoordinators.filter((p) => p.id !== req.params.id);
        return db.programCoordinators.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'PJ Program tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Activities KPA CRUD
  app.post(
    '/api/admin/activities',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.coverImage ?? '', true) || !isSafeUrl(b.videoUrl ?? '', true)) {
        res.status(400).json({ error: 'URL gambar atau video kegiatan tidak valid.' });
        return;
      }
      const dateStr = cleanStr(b.date, 20) || new Date().toISOString().slice(0, 10);
      const created = await mutateDatabase((db) => {
        const item: Activity = {
          id: safeId('act'),
          title: cleanStr(b.title, 200),
          category: b.category,
          date: dateStr,
          year: Number(dateStr.slice(0, 4)) || new Date().getFullYear(),
          location: cleanStr(b.location, 160),
          coverImage: cleanStr(b.coverImage, 400),
          description: cleanStr(b.description, 4000),
          objective: cleanStr(b.objective, 1000),
          impact: cleanStr(b.impact, 1000),
          galleryImages: Array.isArray(b.galleryImages)
            ? b.galleryImages.filter((u: unknown) => isSafeUrl(u, false)).slice(0, 12)
            : [],
          videoUrl: cleanStr(b.videoUrl, 400),
          isDummy: Boolean(b.isDummy),
        };
        db.activities.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.put(
    '/api/admin/activities/:id',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.coverImage ?? '', true) || !isSafeUrl(b.videoUrl ?? '', true)) {
        res.status(400).json({ error: 'URL gambar atau video kegiatan tidak valid.' });
        return;
      }
      const dateStr = cleanStr(b.date, 20) || new Date().toISOString().slice(0, 10);
      const updated = await mutateDatabase((db) => {
        const idx = db.activities.findIndex((a) => a.id === req.params.id);
        if (idx === -1) return null;
        db.activities[idx] = {
          ...db.activities[idx],
          title: cleanStr(b.title, 200),
          category: b.category,
          date: dateStr,
          year: Number(dateStr.slice(0, 4)) || new Date().getFullYear(),
          location: cleanStr(b.location, 160),
          coverImage: cleanStr(b.coverImage, 400),
          description: cleanStr(b.description, 4000),
          objective: cleanStr(b.objective, 1000),
          impact: cleanStr(b.impact, 1000),
          galleryImages: Array.isArray(b.galleryImages)
            ? b.galleryImages.filter((u: unknown) => isSafeUrl(u, false)).slice(0, 12)
            : db.activities[idx].galleryImages,
          videoUrl: cleanStr(b.videoUrl, 400),
          isDummy: Boolean(b.isDummy),
        };
        return db.activities[idx];
      });
      if (!updated) {
        res.status(404).json({ error: 'Kegiatan tidak ditemukan.' });
        return;
      }
      res.json(updated);
    }
  );

  app.delete(
    '/api/admin/activities/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        const before = db.activities.length;
        db.activities = db.activities.filter((a) => a.id !== req.params.id);
        return db.activities.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Kegiatan tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Adara Activities CRUD
  app.post(
    '/api/admin/adara-activities',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.coverImage ?? '', true) || !isSafeUrl(b.externalUrl ?? '', true)) {
        res.status(400).json({ error: 'URL gambar atau tautan Adara tidak valid.' });
        return;
      }
      const created = await mutateDatabase((db) => {
        const item: AdaraActivity = {
          id: safeId('adara'),
          title: cleanStr(b.title, 200),
          category: cleanStr(b.category, 80) || 'Kolaborasi Adara',
          date: cleanStr(b.date, 20) || new Date().toISOString().slice(0, 10),
          location: cleanStr(b.location, 160),
          coverImage: cleanStr(b.coverImage, 400),
          summary: cleanStr(b.summary, 600),
          content: cleanStr(b.content, 4000),
          galleryImages: Array.isArray(b.galleryImages)
            ? b.galleryImages.filter((u: unknown) => isSafeUrl(u, false)).slice(0, 10)
            : [],
          externalUrl: cleanStr(b.externalUrl, 300) || db.profile.adaraWebsiteUrl,
          isDummy: Boolean(b.isDummy),
        };
        db.adaraActivities.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.put(
    '/api/admin/adara-activities/:id',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.coverImage ?? '', true) || !isSafeUrl(b.externalUrl ?? '', true)) {
        res.status(400).json({ error: 'URL gambar atau tautan Adara tidak valid.' });
        return;
      }
      const updated = await mutateDatabase((db) => {
        const idx = db.adaraActivities.findIndex((a) => a.id === req.params.id);
        if (idx === -1) return null;
        db.adaraActivities[idx] = {
          ...db.adaraActivities[idx],
          title: cleanStr(b.title, 200),
          category: cleanStr(b.category, 80),
          date: cleanStr(b.date, 20),
          location: cleanStr(b.location, 160),
          coverImage: cleanStr(b.coverImage, 400),
          summary: cleanStr(b.summary, 600),
          content: cleanStr(b.content, 4000),
          externalUrl: cleanStr(b.externalUrl, 300),
          isDummy: Boolean(b.isDummy),
        };
        return db.adaraActivities[idx];
      });
      if (!updated) {
        res.status(404).json({ error: 'Kegiatan Adara tidak ditemukan.' });
        return;
      }
      res.json(updated);
    }
  );

  app.delete(
    '/api/admin/adara-activities/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        const before = db.adaraActivities.length;
        db.adaraActivities = db.adaraActivities.filter((a) => a.id !== req.params.id);
        return db.adaraActivities.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Kegiatan Adara tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Fundraising CRUD
  app.post('/api/admin/fundraising', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const b = req.body || {};
    if (!isSafeUrl(b.coverImage ?? '', true)) {
      res.status(400).json({ error: 'URL gambar program tidak valid.' });
      return;
    }
    const title = cleanStr(b.title, 200);
    const slug =
      cleanStr(b.slug, 120) ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const created = await mutateDatabase((db) => {
      const item: FundraisingProgram = {
        id: safeId('prog'),
        title,
        slug,
        summary: cleanStr(b.summary, 500),
        description: cleanStr(b.description, 4000),
        coverImage: cleanStr(b.coverImage, 400),
        targetAmount: cleanNum(b.targetAmount, 100000),
        collectedAmount: cleanNum(b.collectedAmount, 0),
        status: b.status || 'Aktif',
        deadline: cleanStr(b.deadline, 30),
        category: cleanStr(b.category, 80) || 'Bantuan Kemanusiaan',
        beneficiaries: cleanStr(b.beneficiaries, 200),
        isDummy: Boolean(b.isDummy),
      };
      db.fundraisingPrograms.unshift(item);
      return item;
    });
    res.status(201).json(created);
  });

  app.put('/api/admin/fundraising/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const b = req.body || {};
    if (!isSafeUrl(b.coverImage ?? '', true)) {
      res.status(400).json({ error: 'URL gambar program tidak valid.' });
      return;
    }
    const updated = await mutateDatabase((db) => {
      const idx = db.fundraisingPrograms.findIndex((p) => p.id === req.params.id);
      if (idx === -1) return null;
      db.fundraisingPrograms[idx] = {
        ...db.fundraisingPrograms[idx],
        title: cleanStr(b.title, 200),
        summary: cleanStr(b.summary, 500),
        description: cleanStr(b.description, 4000),
        coverImage: cleanStr(b.coverImage, 400),
        targetAmount: cleanNum(b.targetAmount, 100000),
        collectedAmount: cleanNum(b.collectedAmount, 0),
        status: b.status || db.fundraisingPrograms[idx].status,
        deadline: cleanStr(b.deadline, 30),
        category: cleanStr(b.category, 80),
        beneficiaries: cleanStr(b.beneficiaries, 200),
        isDummy: Boolean(b.isDummy),
      };
      return db.fundraisingPrograms[idx];
    });
    if (!updated) {
      res.status(404).json({ error: 'Program fundraising tidak ditemukan.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/fundraising/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const deleted = await mutateDatabase((db) => {
      const before = db.fundraisingPrograms.length;
      db.fundraisingPrograms = db.fundraisingPrograms.filter((p) => p.id !== req.params.id);
      return db.fundraisingPrograms.length < before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Program fundraising tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // Success Stories CRUD
  app.post(
    '/api/admin/stories',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.coverImage ?? '', true)) {
        res.status(400).json({ error: 'URL gambar tidak valid.' });
        return;
      }
      const created = await mutateDatabase((db) => {
        const item: SuccessStory = {
          id: safeId('story'),
          title: cleanStr(b.title, 200),
          programName: cleanStr(b.programName, 160),
          impactMetric: cleanStr(b.impactMetric, 160),
          narrative: cleanStr(b.narrative, 4000),
          beneficiaryQuote: cleanStr(b.beneficiaryQuote, 1000),
          beneficiaryName: cleanStr(b.beneficiaryName, 120),
          beneficiaryRole: cleanStr(b.beneficiaryRole, 120),
          coverImage: cleanStr(b.coverImage, 400),
          date: cleanStr(b.date, 20) || new Date().toISOString().slice(0, 10),
          isDummy: Boolean(b.isDummy),
        };
        db.successStories.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.put(
    '/api/admin/stories/:id',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.coverImage ?? '', true)) {
        res.status(400).json({ error: 'URL gambar tidak valid.' });
        return;
      }
      const updated = await mutateDatabase((db) => {
        const idx = db.successStories.findIndex((s) => s.id === req.params.id);
        if (idx === -1) return null;
        db.successStories[idx] = {
          ...db.successStories[idx],
          title: cleanStr(b.title, 200),
          programName: cleanStr(b.programName, 160),
          impactMetric: cleanStr(b.impactMetric, 160),
          narrative: cleanStr(b.narrative, 4000),
          beneficiaryQuote: cleanStr(b.beneficiaryQuote, 1000),
          beneficiaryName: cleanStr(b.beneficiaryName, 120),
          beneficiaryRole: cleanStr(b.beneficiaryRole, 120),
          coverImage: cleanStr(b.coverImage, 400),
          date: cleanStr(b.date, 20),
          isDummy: Boolean(b.isDummy),
        };
        return db.successStories[idx];
      });
      if (!updated) {
        res.status(404).json({ error: 'Success story tidak ditemukan.' });
        return;
      }
      res.json(updated);
    }
  );

  app.delete('/api/admin/stories/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const deleted = await mutateDatabase((db) => {
      const before = db.successStories.length;
      db.successStories = db.successStories.filter((s) => s.id !== req.params.id);
      return db.successStories.length < before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Success story tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // Awards CRUD
  app.post(
    '/api/admin/awards',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.imageUrl ?? '', true)) {
        res.status(400).json({ error: 'URL gambar penghargaan tidak valid.' });
        return;
      }
      const created = await mutateDatabase((db) => {
        const item: Award = {
          id: safeId('award'),
          title: cleanStr(b.title, 200),
          issuer: cleanStr(b.issuer, 160),
          year: cleanStr(b.year, 10),
          description: cleanStr(b.description, 1000),
          imageUrl: cleanStr(b.imageUrl, 400),
          isDummy: Boolean(b.isDummy),
        };
        db.awards.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.delete('/api/admin/awards/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const deleted = await mutateDatabase((db) => {
      const before = db.awards.length;
      db.awards = db.awards.filter((a) => a.id !== req.params.id);
      return db.awards.length < before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Penghargaan tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // Donors & Partners PRIVATE CRUD (PII protected!)
  app.post('/api/admin/donors', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const b = req.body || {};
    const created = await mutateDatabase((db) => {
      const item: DonorPartner = {
        id: safeId('don'),
        name: cleanStr(b.name, 160),
        entityType: b.entityType || 'Donatur Individu',
        phone: cleanStr(b.phone, 40),
        email: cleanStr(b.email, 120),
        contributionHistory: cleanStr(b.contributionHistory, 1000),
        programSupported: cleanStr(b.programSupported, 200),
        totalAmount: cleanNum(b.totalAmount, 0),
        joinedDate: cleanStr(b.joinedDate, 20) || new Date().toISOString().slice(0, 10),
        publicConsent: b.publicConsent === true,
        notes: cleanStr(b.notes, 600),
        isDummy: Boolean(b.isDummy),
      };
      db.donors.unshift(item);
      return item;
    });
    res.status(201).json(created);
  });

  app.put('/api/admin/donors/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const b = req.body || {};
    const updated = await mutateDatabase((db) => {
      const idx = db.donors.findIndex((d) => d.id === req.params.id);
      if (idx === -1) return null;
      db.donors[idx] = {
        ...db.donors[idx],
        name: cleanStr(b.name, 160),
        entityType: b.entityType || db.donors[idx].entityType,
        phone: cleanStr(b.phone, 40),
        email: cleanStr(b.email, 120),
        contributionHistory: cleanStr(b.contributionHistory, 1000),
        programSupported: cleanStr(b.programSupported, 200),
        totalAmount: cleanNum(b.totalAmount, 0),
        joinedDate: cleanStr(b.joinedDate, 20),
        publicConsent: b.publicConsent === true,
        notes: cleanStr(b.notes, 600),
        isDummy: Boolean(b.isDummy),
      };
      return db.donors[idx];
    });
    if (!updated) {
      res.status(404).json({ error: 'Data donatur/mitra tidak ditemukan.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/admin/donors/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const deleted = await mutateDatabase((db) => {
      const before = db.donors.length;
      db.donors = db.donors.filter((d) => d.id !== req.params.id);
      return db.donors.length < before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Data donatur/mitra tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // Volunteers Admin Review & Status CRUD
  app.put('/api/admin/volunteers/:id', requireAuth(['super_admin', 'admin']), async (req, res) => {
    const status = cleanStr(req.body?.status, 40) as VolunteerStatus;
    const allowed: VolunteerStatus[] = ['Menunggu Review', 'Diterima', 'Aktif', 'Arsip'];
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Status relawan tidak valid.' });
      return;
    }
    const updated = await mutateDatabase((db) => {
      const idx = db.volunteers.findIndex((v) => v.id === req.params.id);
      if (idx === -1) return null;
      db.volunteers[idx].status = status;
      return db.volunteers[idx];
    });
    if (!updated) {
      res.status(404).json({ error: 'Pendaftar relawan tidak ditemukan.' });
      return;
    }
    res.json(updated);
  });

  app.delete(
    '/api/admin/volunteers/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        const before = db.volunteers.length;
        db.volunteers = db.volunteers.filter((v) => v.id !== req.params.id);
        return db.volunteers.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Pendaftar relawan tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Documents CRUD (Foto, Video, PDF, LPJ)
  app.post(
    '/api/admin/documents',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.fileUrl ?? '', false) || !isSafeUrl(b.thumbnailUrl ?? '', true)) {
        res.status(400).json({ error: 'URL berkas atau thumbnail tidak valid.' });
        return;
      }
      const created = await mutateDatabase((db) => {
        const item: DocumentItem = {
          id: safeId('doc'),
          title: cleanStr(b.title, 200),
          category: b.category,
          subCategory: cleanStr(b.subCategory, 100),
          year: cleanNum(b.year, 2000, 2100) || new Date().getFullYear(),
          fileUrl: cleanStr(b.fileUrl, 400),
          thumbnailUrl: cleanStr(b.thumbnailUrl, 400),
          description: cleanStr(b.description, 1000),
          isPublic: b.isPublic !== false,
          allowDownload: b.allowDownload !== false,
          uploadedAt: new Date().toISOString().slice(0, 10),
          isDummy: Boolean(b.isDummy),
        };
        db.documents.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.delete(
    '/api/admin/documents/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        const before = db.documents.length;
        db.documents = db.documents.filter((d) => d.id !== req.params.id);
        return db.documents.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Instagram Posts CRUD
  app.post(
    '/api/admin/instagram',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.postUrl ?? '', false) || !isSafeUrl(b.mediaUrl ?? '', false)) {
        res.status(400).json({ error: 'URL Instagram atau URL media tidak valid.' });
        return;
      }
      const created = await mutateDatabase((db) => {
        const item: InstagramPost = {
          id: safeId('ig'),
          postUrl: cleanStr(b.postUrl, 400),
          mediaType: b.mediaType || 'photo',
          mediaUrl: cleanStr(b.mediaUrl, 400),
          caption: cleanStr(b.caption, 1000),
          postedAt: cleanStr(b.postedAt, 20) || new Date().toISOString().slice(0, 10),
          isDummy: Boolean(b.isDummy),
        };
        db.instagramPosts.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.delete(
    '/api/admin/instagram/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        const before = db.instagramPosts.length;
        db.instagramPosts = db.instagramPosts.filter((p) => p.id !== req.params.id);
        return db.instagramPosts.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Post Instagram tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Facebook Fanpage Posts CRUD
  app.post(
    '/api/admin/facebook',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.postUrl ?? '', false) || !isSafeUrl(b.mediaUrl ?? '', false)) {
        res.status(400).json({ error: 'URL Facebook atau URL media tidak valid.' });
        return;
      }
      const mediaType: FacebookPost['mediaType'] =
        b.mediaType === 'video' || b.mediaType === 'article' ? b.mediaType : 'photo';
      const created = await mutateDatabase((db) => {
        const item: FacebookPost = {
          id: safeId('fb'),
          postUrl: cleanStr(b.postUrl, 400),
          mediaType,
          mediaUrl: cleanStr(b.mediaUrl, 400),
          caption: cleanStr(b.caption, 1000),
          postedAt: cleanStr(b.postedAt, 20) || new Date().toISOString().slice(0, 10),
          isDummy: Boolean(b.isDummy),
        };
        if (!Array.isArray(db.facebookPosts)) {
          db.facebookPosts = [];
        }
        db.facebookPosts.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.delete(
    '/api/admin/facebook/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        if (!Array.isArray(db.facebookPosts)) return false;
        const before = db.facebookPosts.length;
        db.facebookPosts = db.facebookPosts.filter((p) => p.id !== req.params.id);
        return db.facebookPosts.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Post Facebook tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // News Articles CRUD & Live Sync from Adara Relief
  app.post(
    '/api/admin/news',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      const b = req.body || {};
      if (!isSafeUrl(b.articleUrl ?? '', false) || !isSafeUrl(b.coverImage ?? '', true)) {
        res.status(400).json({ error: 'URL berita atau gambar sampul tidak valid.' });
        return;
      }
      let domain = 'sumber-eksternal';
      try {
        domain = new URL(cleanStr(b.articleUrl, 400)).hostname.replace(/^www\./, '');
      } catch {
        domain = cleanStr(b.sourceDomain, 100) || 'sumber-eksternal';
      }
      const created = await mutateDatabase((db) => {
        const item: NewsArticle = {
          id: safeId('news'),
          title: cleanStr(b.title, 240),
          sourceName: cleanStr(b.sourceName, 120) || domain,
          sourceDomain: domain,
          sourceType: domain.includes('adararelief.com') ? 'adara' : 'external',
          articleUrl: cleanStr(b.articleUrl, 400),
          coverImage: cleanStr(b.coverImage, 400) || '/src/assets/images/hero_alaqsha_tangerang_1796451597494.jpg',
          summary: cleanStr(b.summary, 1000),
          publishedAt: cleanStr(b.publishedAt, 20) || new Date().toISOString().slice(0, 10),
          isDummy: false,
        };
        if (!Array.isArray(db.newsArticles)) {
          db.newsArticles = [];
        }
        db.newsArticles.unshift(item);
        return item;
      });
      res.status(201).json(created);
    }
  );

  app.post(
    '/api/admin/news/sync-adara',
    requireAuth(['super_admin', 'admin', 'editor']),
    async (_req, res) => {
      try {
        const addedCount = await syncLiveKpaNews(8000, true);
        res.json({ ok: true, addedCount });
      } catch {
        res.status(502).json({ error: 'Terjadi gangguan saat menyinkronkan berita dari media online.' });
      }
    }
  );

  app.delete(
    '/api/admin/news/:id',
    requireAuth(['super_admin', 'admin']),
    async (req, res) => {
      const deleted = await mutateDatabase((db) => {
        if (!Array.isArray(db.newsArticles)) return false;
        const before = db.newsArticles.length;
        db.newsArticles = db.newsArticles.filter((n) => n.id !== req.params.id);
        return db.newsArticles.length < before;
      });
      if (!deleted) {
        res.status(404).json({ error: 'Berita tidak ditemukan.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // Admin Users Management (RBAC: super_admin only)
  app.post('/api/admin/users', requireAuth(['super_admin']), async (req, res) => {
    const name = cleanStr(req.body?.name, 100);
    const email = cleanStr(req.body?.email, 120).toLowerCase();
    const role = cleanStr(req.body?.role, 30) as UserRole;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (
      name.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !['super_admin', 'admin', 'editor'].includes(role) ||
      password.length < 8
    ) {
      res.status(400).json({
        error: 'Data pengguna tidak valid (kata sandi minimal 8 karakter).',
      });
      return;
    }

    const passwordHash = await hashPassword(password);
    const created = await mutateDatabase((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return null;
      }
      const record: AdminUserRecord = {
        id: safeId('usr'),
        name,
        email,
        role,
        passwordHash,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      };
      db.users.push(record);
      return toPublicUser(record);
    });

    if (!created) {
      res.status(409).json({ error: 'Email tersebut sudah terdaftar.' });
      return;
    }
    res.status(201).json(created);
  });

  app.delete('/api/admin/users/:id', requireAuth(['super_admin']), async (req: AuthenticatedRequest, res) => {
    if (req.adminUser?.userId === req.params.id) {
      res.status(400).json({ error: 'Tidak dapat menghapus akun yang sedang aktif login.' });
      return;
    }
    const deleted = await mutateDatabase((db) => {
      const before = db.users.length;
      db.users = db.users.filter((u) => u.id !== req.params.id);
      return db.users.length < before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

}

registerRoutes(app);

// =====================================================
// LOCAL SERVER & AI STUDIO DEV ENTRYPOINT (NON-VERCEL)
// Pada Vercel Express, aset statis dari root public/ dan
// routing SPA disajikan melalui CDN & vercel.json.
// =====================================================
const isVercelRuntime = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);

async function startLocalServer() {
  await ensureServerReady();

  if (process.env.NODE_ENV === 'production') {
    const publicDir = path.resolve(process.cwd(), 'public');
    const distDir = path.resolve(process.cwd(), 'dist');
    const staticDir = await fs
      .access(path.join(publicDir, 'index.html'))
      .then(() => publicDir)
      .catch(() => distDir);

    app.use(express.static(staticDir));
    app.get('*all', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KPA Kota Tangerang Digital Hub server running on http://0.0.0.0:${PORT}`);
  });
}

if (!isVercelRuntime) {
  void startLocalServer();
}

export default app;
