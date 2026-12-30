import type {
  Activity,
  AdaraActivity,
  Award,
  DocumentItem,
  DonorPartner,
  FacebookPost,
  FundraisingProgram,
  InstagramPost,
  MovementStats,
  NewsArticle,
  OrgMember,
  OrganizationProfile,
  ProgramCoordinator,
  PublicAdminUser,
  PublicSitePayload,
  SuccessStory,
  VisitorContact,
  VisitorStats,
  VolunteerApplication,
  WakafOrbitContent,
} from '../types.ts';

export interface AdminOverviewPayload {
  profile: OrganizationProfile;
  orgMembers: OrgMember[];
  programCoordinators: ProgramCoordinator[];
  activities: Activity[];
  adaraActivities: AdaraActivity[];
  fundraisingPrograms: FundraisingProgram[];
  successStories: SuccessStory[];
  awards: Award[];
  donors: DonorPartner[];
  volunteers: VolunteerApplication[];
  wakafOrbit: WakafOrbitContent;
  documents: DocumentItem[];
  instagramPosts: InstagramPost[];
  facebookPosts: FacebookPost[];
  newsArticles: NewsArticle[];
  users: PublicAdminUser[];
  stats: MovementStats;
  visitorStats: VisitorStats;
  visitorContacts: VisitorContact[];
}

async function handleJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status}).`);
  }
  return data as T;
}

export async function fetchPublicOverview(): Promise<PublicSitePayload> {
  const res = await fetch('/api/public/overview');
  return handleJson<PublicSitePayload>(res);
}

export async function submitVolunteerApplication(payload: {
  fullName: string;
  whatsapp: string;
  email: string;
  domicile: string;
  contributionType: string;
  reason: string;
  orgExperience: string;
  privacyConsent: boolean;
}): Promise<{ id: string; fullName: string; contributionType: string; submittedAt: string }> {
  const res = await fetch('/api/public/volunteers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export interface LiveVisitorStats {
  onlineNow: number;
  totalVisits: number;
  uniqueVisitors: number;
  todayVisits: number;
}

export function getOrCreateVisitorId(): string {
  const key = 'kpa_visitor_id';
  try {
    const existing = window.localStorage.getItem(key);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `v_${crypto.randomUUID().replace(/-/g, '')}`
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(key, generated);
    return generated;
  } catch {
    return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

export async function recordPageVisit(visitorId: string): Promise<LiveVisitorStats | null> {
  try {
    const res = await fetch('/api/public/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId }),
      keepalive: true,
    });
    if (!res.ok || res.status === 204) return null;
    const data = await res.json();
    if (typeof data?.onlineNow === 'number') {
      return {
        onlineNow: data.onlineNow,
        totalVisits: Number(data.totalVisits) || 0,
        uniqueVisitors: Number(data.uniqueVisitors) || 0,
        todayVisits: Number(data.todayVisits) || 0,
      };
    }
    return null;
  } catch {
    // Non-blocking analytics call
    return null;
  }
}

export async function sendLiveVisitorHeartbeat(
  visitorId: string
): Promise<LiveVisitorStats | null> {
  try {
    const res = await fetch('/api/public/live-visitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data?.onlineNow === 'number') {
      return {
        onlineNow: data.onlineNow,
        totalVisits: Number(data.totalVisits) || 0,
        uniqueVisitors: Number(data.uniqueVisitors) || 0,
        todayVisits: Number(data.todayVisits) || 0,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function notifyLiveVisitorLeave(visitorId: string): void {
  try {
    const payload = JSON.stringify({ visitorId });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/public/live-visitors/leave', blob);
    }
  } catch {
    // Non-blocking cleanup
  }
}

export async function submitVisitorContact(payload: {
  name?: string;
  whatsapp: string;
  source: 'Buku Tamu Website' | 'Pendaftaran Relawan / Pengurus' | 'Store KPA' | 'Kontak Cepat WA';
  message?: string;
}): Promise<{ id: string; submittedAt: string }> {
  const res = await fetch('/api/public/visitor-contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function fetchAuthStatus(): Promise<{
  needsInitialSetup: boolean;
  hasEnvPasscode: boolean;
}> {
  const res = await fetch('/api/auth/status');
  return handleJson(res);
}

export async function claimInitialAdmin(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: PublicAdminUser }> {
  const res = await fetch('/api/auth/claim-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: PublicAdminUser }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function adminRequest<T>(
  token: string,
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(path, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  return handleJson<T>(res);
}

export async function uploadFileToServer(
  token: string,
  file: File,
  isPublic: boolean
): Promise<{ url: string; filename: string }> {
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
  return adminRequest<{ url: string; filename: string }>(token, '/api/admin/upload', {
    method: 'POST',
    body: {
      filename: file.name,
      mimeType: file.type,
      base64Data,
      isPublic,
    },
  });
}
