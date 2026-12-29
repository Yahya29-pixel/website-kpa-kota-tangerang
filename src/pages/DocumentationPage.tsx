import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Facebook,
  FileText,
  Film,
  Image as ImageIcon,
  Instagram,
  Lock,
  Newspaper,
  Play,
  Search,
  X,
  Youtube,
} from 'lucide-react';
import type {
  DocumentItem,
  NewsArticle,
  PublicSitePayload,
  YouTubeChannelVideo,
} from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { NewsArticleModal } from '../components/NewsArticleModal.tsx';
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  getYouTubeVideoId,
  sanitizeExternalUrl,
} from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  FALLBACK_KPA_CHANNEL_VIDEOS,
  fetchKpaYouTubeChannelVideos,
  KPA_YOUTUBE_CHANNEL_URL,
} from '../lib/youtubeChannel.ts';

interface DocumentationPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

type DocTab = 'Semua' | 'Video & YouTube' | 'Foto' | 'Berita & Liputan' | 'Dokumen & LPJ';

interface UnifiedVideoItem {
  id: string;
  title: string;
  sourceLabel: string;
  date: string;
  year: number;
  videoUrl: string;
  thumbnailUrl: string;
  description: string;
  isYouTube: boolean;
  linkedNewsArticle?: NewsArticle;
}

interface UnifiedPhotoItem {
  id: string;
  title: string;
  categoryLabel: string;
  date: string;
  year: number;
  imageUrl: string;
  description: string;
}

const OFFICIAL_PROFILE_YOUTUBE_URL = 'https://youtu.be/Qh7fD6W9niE';

function extractYear(dateStr: string | undefined, fallbackYear = 2025): number {
  if (!dateStr) return fallbackYear;
  const match = /^(\d{4})/.exec(dateStr.trim());
  if (match) return Number(match[1]);
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? fallbackYear : parsed.getFullYear();
}

export function DocumentationPage({ data, onNavigate }: DocumentationPageProps) {
  const { lang, tx, formatDate } = useLanguage();
  const [selectedTab, setSelectedTab] = useState<DocTab>('Semua');
  const [selectedYear, setSelectedYear] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<UnifiedVideoItem | null>(null);
  const [activePhoto, setActivePhoto] = useState<UnifiedPhotoItem | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [channelVideos, setChannelVideos] = useState<YouTubeChannelVideo[]>(
    FALLBACK_KPA_CHANNEL_VIDEOS
  );

  const l = {
    eyebrow: {
      id: 'Arsip & Transparansi Publik',
      en: 'Archive & Public Transparency',
      ar: 'الأرشيف والشفافية العامة',
    },
    title: {
      id: 'Pusat Dokumentasi Digital KPA',
      en: 'KPA Digital Documentation Center',
      ar: 'مركز التوثيق الرقمي لـ KPA',
    },
    subtitle: {
      id: 'Seluruh dokumentasi foto kegiatan, video dan tautan YouTube resmi, berita serta liputan media, hingga materi edukasi dan Laporan Pertanggungjawaban KPA Kota Tangerang.',
      en: 'Complete archive of activity photos, official videos and YouTube links, media coverage, educational materials, and accountability reports of KPA Kota Tangerang.',
      ar: 'الأرشيف الشامل لصور الأنشطة ومقاطع الفيديو وروابط يوتيوب الرسمية والأخبار والتغطيات الإعلامية والمواد التوعوية والتقارير لـ KPA مدينة تانغيرانغ.',
    },
    ytChannel: {
      id: 'Channel YouTube @kpakotatangerang',
      en: 'YouTube Channel @kpakotatangerang',
      ar: 'قناة يوتيوب @kpakotatangerang',
    },
    igKpa: { id: 'Instagram KPA', en: 'KPA Instagram', ar: 'إنستغرام KPA' },
    fbKpa: { id: 'Facebook KPA', en: 'KPA Facebook', ar: 'فيسبوك KPA' },
    adaraPortal: { id: 'Portal Berita Adara', en: 'Adara News Portal', ar: 'بوابة أخبار أدارا' },
    searchPh: { id: 'Cari dokumentasi...', en: 'Search documentation...', ar: 'ابحث في التوثيق...' },
    yearLabel: { id: 'Tahun:', en: 'Year:', ar: 'السنة:' },
    allYears: { id: 'Semua Tahun', en: 'All Years', ar: 'جميع السنوات' },
    tabAll: { id: 'Semua Dokumentasi', en: 'All Documentation', ar: 'جميع المواد' },
    tabVideo: { id: 'Video & YouTube', en: 'Videos & YouTube', ar: 'الفيديو ويوتيوب' },
    tabPhoto: { id: 'Foto Kegiatan', en: 'Activity Photos', ar: 'صور الأنشطة' },
    tabNews: { id: 'Berita & Liputan', en: 'News & Coverage', ar: 'الأخبار والتغطيات' },
    tabPdf: { id: 'Materi PDF & LPJ', en: 'PDF & Reports', ar: 'ملفات PDF والتقارير' },
    empty: {
      id: 'Tidak ada dokumentasi publik untuk filter atau pencarian yang dipilih.',
      en: 'No public documentation matches the selected filter or search.',
      ar: 'لا توجد مواد توثيقية مطابقة للبحث أو الفلتر المحدد.',
    },
    resetFilter: { id: 'Reset Filter', en: 'Reset Filters', ar: 'إعادة تعيين' },
    vidEyebrow: {
      id: 'Video & Tautan YouTube Resmi',
      en: 'Official Videos & YouTube Links',
      ar: 'الفيديو وروابط يوتيوب الرسمية',
    },
    vidHeading: (n: number) =>
      lang === 'ar'
        ? `مقاطع الفيديو والتغطيات (${n})`
        : lang === 'en'
          ? `Documentation Videos & Coverage (${n})`
          : `Video Dokumentasi & Liputan YouTube (${n})`,
    playVideo: { id: 'Putar Video', en: 'Play Video', ar: 'تشغيل الفيديو' },
    openYt: { id: 'Buka di YouTube', en: 'Open on YouTube', ar: 'فتح على يوتيوب' },
    watchYt: { id: 'Tonton di YouTube', en: 'Watch on YouTube', ar: 'شاهد على يوتيوب' },
    videoLink: { id: 'Tautan Video', en: 'Video Link', ar: 'رابط الفيديو' },
    openVideoLink: { id: 'Buka Tautan Video', en: 'Open Video Link', ar: 'فتح رابط الفيديو' },
    photoEyebrow: { id: 'Galeri Visual Lapangan', en: 'Field Visual Gallery', ar: 'معرض الصور الميداني' },
    photoHeading: (n: number) =>
      lang === 'ar'
        ? `صور التوثيق والأنشطة (${n})`
        : lang === 'en'
          ? `Documentation & Activity Photos (${n})`
          : `Foto Dokumentasi & Kegiatan (${n})`,
    newsEyebrow: {
      id: 'Publikasi Media Nasional & Adara Relief',
      en: 'National Media & Adara Relief Publications',
      ar: 'الإعلام الوطني ومنشورات أدارا للإغاثة',
    },
    newsHeading: (n: number) =>
      lang === 'ar'
        ? `الأخبار والتغطيات الإعلامية (${n})`
        : lang === 'en'
          ? `News & Media Coverage (${n})`
          : `Berita & Liputan Media (${n})`,
    watchRead: { id: 'Tonton & Baca Liputan', en: 'Watch & Read Report', ar: 'شاهد واقرأ التغطية' },
    readReport: { id: 'Baca Liputan', en: 'Read Coverage', ar: 'اقرأ التغطية' },
    newsSummary: { id: 'Ringkasan Berita', en: 'News Summary', ar: 'ملخص الخبر' },
    openSource: { id: 'Buka Sumber', en: 'Open Source', ar: 'فتح المصدر' },
    source: { id: 'Sumber', en: 'Source', ar: 'المصدر' },
    pdfEyebrow: {
      id: 'Dokumen Edukasi & Transparansi',
      en: 'Educational & Transparency Documents',
      ar: 'الوثائق التوعوية وتقارير الشفافية',
    },
    pdfHeading: (n: number) =>
      lang === 'ar'
        ? `ملفات PDF وتقارير المساءلة (${n})`
        : lang === 'en'
          ? `PDF Materials & Accountability Reports (${n})`
          : `Materi PDF & Laporan Pertanggungjawaban (${n})`,
    uploadedOn: { id: 'Diunggah', en: 'Uploaded', ar: 'تاريخ الرفع' },
    downloadDoc: {
      id: 'Buka / Unduh Dokumen',
      en: 'Open / Download Document',
      ar: 'فتح / تحميل المستند',
    },
    internalTitle: {
      id: 'Akses Dokumen Internal Organisasi',
      en: 'Internal Organizational Document Access',
      ar: 'الوصول إلى الوثائق الداخلية',
    },
    internalDesc: {
      id: 'Notulensi rapat internal dan dokumen administratif sensitif tidak dipublikasikan kepada umum dan hanya tersedia bagi pengurus terotorisasi.',
      en: 'Internal meeting minutes and sensitive administrative records are not published publicly and are restricted to authorized board members.',
      ar: 'محاضر الاجتماعات الداخلية والوثائق الإدارية الحساسة غير منشورة للعامة ومتاحة للإدارة المخوّلة فقط.',
    },
    adminLogin: { id: 'Login Admin', en: 'Admin Login', ar: 'دخول الإدارة' },
    closePhoto: { id: 'Tutup foto', en: 'Close photo', ar: 'إغلاق الصورة' },
    closeVideo: { id: 'Tutup video', en: 'Close video', ar: 'إغلاق الفيديو' },
    close: { id: 'Tutup', en: 'Close', ar: 'إغلاق' },
  };

  useEffect(() => {
    let mounted = true;
    fetchKpaYouTubeChannelVideos().then((list) => {
      if (mounted && list.length > 0) {
        setChannelVideos(list);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const publicDocs = useMemo(
    () => (data.documents || []).filter((doc) => doc.isPublic !== false),
    [data.documents]
  );

  // 1. Collect all Videos & YouTube links
  const allVideos = useMemo<UnifiedVideoItem[]>(() => {
    const items: UnifiedVideoItem[] = [];
    const seenKeys = new Set<string>();

    const addVideo = (item: UnifiedVideoItem) => {
      const cleanUrl = sanitizeExternalUrl(item.videoUrl);
      if (cleanUrl === '#') return;
      const ytId = getYouTubeVideoId(cleanUrl);
      const dedupeKey = ytId ? `yt:${ytId}` : cleanUrl;
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);
      items.push({
        ...item,
        videoUrl: cleanUrl,
        isYouTube: Boolean(ytId),
        thumbnailUrl:
          item.thumbnailUrl ||
          (ytId ? getYouTubeThumbnailUrl(cleanUrl) || '' : ''),
      });
    };

    // Official KPA Profile Video on YouTube
    addVideo({
      id: 'yt-profil-kpa',
      title: 'Mengenal Lebih Dekat KPA Kota Tangerang (Video Profil Resmi)',
      sourceLabel: 'YouTube Resmi KPA',
      date: '2025-11-26',
      year: 2025,
      videoUrl: OFFICIAL_PROFILE_YOUTUBE_URL,
      thumbnailUrl: getYouTubeThumbnailUrl(OFFICIAL_PROFILE_YOUTUBE_URL) || '',
      description:
        'Video profil singkat Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang dalam menggerakkan edukasi publik, kolaborasi komunitas, dan aksi kemanusiaan untuk Palestina.',
      isYouTube: true,
    });

    // News articles with YouTube / video links
    for (const article of data.newsArticles || []) {
      const ytId = getYouTubeVideoId(article.articleUrl);
      if (ytId) {
        addVideo({
          id: `video-${article.id}`,
          title: article.title,
          sourceLabel: `${article.sourceName} · YouTube`,
          date: article.publishedAt,
          year: extractYear(article.publishedAt, 2026),
          videoUrl: article.articleUrl,
          thumbnailUrl: article.coverImage || getYouTubeThumbnailUrl(article.articleUrl) || '',
          description: article.summary,
          isYouTube: true,
          linkedNewsArticle: article,
        });
      }
    }

    // Uploaded video documents
    for (const doc of publicDocs) {
      if (doc.category === 'Galeri Video' && doc.fileUrl) {
        addVideo({
          id: `doc-vid-${doc.id}`,
          title: doc.title,
          sourceLabel: doc.subCategory || 'Video Dokumentasi',
          date: doc.uploadedAt,
          year: doc.year || extractYear(doc.uploadedAt),
          videoUrl: doc.fileUrl,
          thumbnailUrl: doc.thumbnailUrl || getYouTubeThumbnailUrl(doc.fileUrl) || '',
          description: doc.description,
          isYouTube: Boolean(getYouTubeVideoId(doc.fileUrl)),
        });
      }
    }

    // Uploaded activity videos
    for (const act of data.activities || []) {
      if (act.videoUrl?.trim()) {
        addVideo({
          id: `act-vid-${act.id}`,
          title: act.title,
          sourceLabel: `Video Kegiatan · ${act.category}`,
          date: act.date,
          year: act.year || extractYear(act.date),
          videoUrl: act.videoUrl,
          thumbnailUrl: getYouTubeThumbnailUrl(act.videoUrl) || act.coverImage || '',
          description: act.description || act.objective,
          isYouTube: Boolean(getYouTubeVideoId(act.videoUrl)),
        });
      }
    }

    // Non-dummy uploaded social videos
    for (const post of data.instagramPosts || []) {
      if (!post.isDummy && (post.mediaType === 'video' || post.mediaType === 'reels')) {
        addVideo({
          id: `ig-vid-${post.id}`,
          title: post.caption.slice(0, 90) || 'Video Instagram KPA',
          sourceLabel: 'Instagram KPA',
          date: post.postedAt,
          year: extractYear(post.postedAt),
          videoUrl: post.mediaUrl || post.postUrl,
          thumbnailUrl: '',
          description: post.caption,
          isYouTube: false,
        });
      }
    }

    for (const post of data.facebookPosts || []) {
      if (!post.isDummy && post.mediaType === 'video') {
        addVideo({
          id: `fb-vid-${post.id}`,
          title: post.caption.slice(0, 90) || 'Video Facebook KPA',
          sourceLabel: 'Facebook Fanpage KPA',
          date: post.postedAt,
          year: extractYear(post.postedAt),
          videoUrl: post.mediaUrl || post.postUrl,
          thumbnailUrl: '',
          description: post.caption,
          isYouTube: false,
        });
      }
    }

    // Official @kpakotatangerang YouTube channel feed (videos & Shorts)
    for (const cv of channelVideos) {
      addVideo({
        id: `yt-ch-${cv.videoId}`,
        title: cv.title,
        sourceLabel: cv.isShort
          ? 'YouTube Shorts · @kpakotatangerang'
          : 'YouTube · @kpakotatangerang',
        date: cv.publishedAt.slice(0, 10),
        year: extractYear(cv.publishedAt, 2026),
        videoUrl: cv.link,
        thumbnailUrl: cv.thumbnailUrl,
        description: cv.isShort
          ? 'Video pendek dari channel YouTube resmi KPA Kota Tangerang (@kpakotatangerang).'
          : 'Video dari channel YouTube resmi KPA Kota Tangerang (@kpakotatangerang).',
        isYouTube: true,
      });
    }

    return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [
    channelVideos,
    data.activities,
    data.facebookPosts,
    data.instagramPosts,
    data.newsArticles,
    publicDocs,
  ]);

  // 2. Collect all Uploaded Photos across Documents, Activities, Adara & Awards (deduplicated)
  const allPhotos = useMemo<UnifiedPhotoItem[]>(() => {
    const items: UnifiedPhotoItem[] = [];
    const seenUrls = new Set<string>();

    const addPhoto = (item: UnifiedPhotoItem) => {
      const url = (item.imageUrl || '').trim();
      if (!url || seenUrls.has(url)) return;
      seenUrls.add(url);
      items.push({ ...item, imageUrl: url });
    };

    // Documents: Galeri Foto
    for (const doc of publicDocs) {
      if (doc.category === 'Galeri Foto') {
        addPhoto({
          id: `photo-doc-${doc.id}`,
          title: doc.title,
          categoryLabel: doc.subCategory || 'Galeri Foto',
          date: doc.uploadedAt,
          year: doc.year || extractYear(doc.uploadedAt),
          imageUrl: doc.thumbnailUrl || doc.fileUrl,
          description: doc.description,
        });
      }
    }

    // Activities: coverImage & galleryImages
    for (const act of data.activities || []) {
      const actImages = [act.coverImage, ...(act.galleryImages || [])].filter(Boolean);
      actImages.forEach((imgUrl, idx) => {
        addPhoto({
          id: `photo-act-${act.id}-${idx}`,
          title: act.title,
          categoryLabel: act.category || 'Foto Kegiatan',
          date: act.date,
          year: act.year || extractYear(act.date),
          imageUrl: imgUrl,
          description: act.description || act.impact || act.objective,
        });
      });
    }

    // Non-dummy Adara collaborative photos
    for (const adara of data.adaraActivities || []) {
      if (!adara.isDummy) {
        const imgs = [adara.coverImage, ...(adara.galleryImages || [])].filter(Boolean);
        imgs.forEach((imgUrl, idx) => {
          addPhoto({
            id: `photo-adara-${adara.id}-${idx}`,
            title: adara.title,
            categoryLabel: adara.category || 'Kolaborasi Adara',
            date: adara.date,
            year: extractYear(adara.date),
            imageUrl: imgUrl,
            description: adara.summary,
          });
        });
      }
    }

    // Awards photos (non-dummy uploaded certificate/appreciation images)
    for (const award of data.awards || []) {
      if (!award.isDummy && award.imageUrl) {
        const yrNum = Number(award.year) || 2025;
        addPhoto({
          id: `photo-award-${award.id}`,
          title: award.title,
          categoryLabel: `Penghargaan · ${award.issuer}`,
          date: `${yrNum}-01-01`,
          year: yrNum,
          imageUrl: award.imageUrl,
          description: award.description,
        });
      }
    }

    // Non-dummy Instagram & Facebook photo uploads
    for (const post of data.instagramPosts || []) {
      if (!post.isDummy && post.mediaType === 'photo' && post.mediaUrl) {
        addPhoto({
          id: `photo-ig-${post.id}`,
          title: post.caption.slice(0, 80) || 'Dokumentasi Instagram KPA',
          categoryLabel: 'Instagram KPA',
          date: post.postedAt,
          year: extractYear(post.postedAt),
          imageUrl: post.mediaUrl,
          description: post.caption,
        });
      }
    }

    for (const post of data.facebookPosts || []) {
      if (!post.isDummy && post.mediaType === 'photo' && post.mediaUrl) {
        addPhoto({
          id: `photo-fb-${post.id}`,
          title: post.caption.slice(0, 80) || 'Dokumentasi Facebook KPA',
          categoryLabel: 'Facebook Fanpage KPA',
          date: post.postedAt,
          year: extractYear(post.postedAt),
          imageUrl: post.mediaUrl,
          description: post.caption,
        });
      }
    }

    return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [data.activities, data.adaraActivities, data.awards, data.facebookPosts, data.instagramPosts, publicDocs]);

  // 3. News Articles
  const allNews = useMemo(
    () =>
      [...(data.newsArticles || [])].sort((a, b) =>
        (b.publishedAt || '').localeCompare(a.publishedAt || '')
      ),
    [data.newsArticles]
  );

  // 4. PDF & LPJ Documents
  const pdfDocuments = useMemo<DocumentItem[]>(
    () =>
      publicDocs
        .filter(
          (doc) =>
            doc.category === 'Materi PDF' ||
            doc.category === 'Laporan Pertanggungjawaban'
        )
        .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || '')),
    [publicDocs]
  );

  // Years list across all items
  const years = useMemo(() => {
    const yearSet = new Set<number>();
    allVideos.forEach((v) => yearSet.add(v.year));
    allPhotos.forEach((p) => yearSet.add(p.year));
    allNews.forEach((n) => yearSet.add(extractYear(n.publishedAt)));
    pdfDocuments.forEach((d) => yearSet.add(d.year || extractYear(d.uploadedAt)));
    const sorted = Array.from(yearSet)
      .filter((y) => y > 2000)
      .sort((a, b) => b - a)
      .map(String);
    return ['Semua', ...sorted];
  }, [allNews, allPhotos, allVideos, pdfDocuments]);

  const query = searchQuery.trim().toLowerCase();

  const filteredVideos = useMemo(
    () =>
      allVideos.filter((v) => {
        const yrOk = selectedYear === 'Semua' || String(v.year) === selectedYear;
        const qOk =
          !query ||
          v.title.toLowerCase().includes(query) ||
          v.description.toLowerCase().includes(query) ||
          v.sourceLabel.toLowerCase().includes(query);
        return yrOk && qOk;
      }),
    [allVideos, query, selectedYear]
  );

  const filteredPhotos = useMemo(
    () =>
      allPhotos.filter((p) => {
        const yrOk = selectedYear === 'Semua' || String(p.year) === selectedYear;
        const qOk =
          !query ||
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.categoryLabel.toLowerCase().includes(query);
        return yrOk && qOk;
      }),
    [allPhotos, query, selectedYear]
  );

  const filteredNews = useMemo(
    () =>
      allNews.filter((n) => {
        const yrOk =
          selectedYear === 'Semua' ||
          String(extractYear(n.publishedAt)) === selectedYear;
        const qOk =
          !query ||
          n.title.toLowerCase().includes(query) ||
          n.summary.toLowerCase().includes(query) ||
          n.sourceName.toLowerCase().includes(query);
        return yrOk && qOk;
      }),
    [allNews, query, selectedYear]
  );

  const filteredPdfs = useMemo(
    () =>
      pdfDocuments.filter((d) => {
        const yrOk =
          selectedYear === 'Semua' ||
          String(d.year || extractYear(d.uploadedAt)) === selectedYear;
        const qOk =
          !query ||
          d.title.toLowerCase().includes(query) ||
          d.description.toLowerCase().includes(query) ||
          d.subCategory.toLowerCase().includes(query);
        return yrOk && qOk;
      }),
    [pdfDocuments, query, selectedYear]
  );

  const totalCount =
    filteredVideos.length +
    filteredPhotos.length +
    filteredNews.length +
    filteredPdfs.length;

  const tabs: Array<{ id: DocTab; label: string; count: number }> = [
    { id: 'Semua', label: l.tabAll[lang], count: totalCount },
    { id: 'Video & YouTube', label: l.tabVideo[lang], count: filteredVideos.length },
    { id: 'Foto', label: l.tabPhoto[lang], count: filteredPhotos.length },
    { id: 'Berita & Liputan', label: l.tabNews[lang], count: filteredNews.length },
    { id: 'Dokumen & LPJ', label: l.tabPdf[lang], count: filteredPdfs.length },
  ];

  const showVideos =
    (selectedTab === 'Semua' || selectedTab === 'Video & YouTube') &&
    filteredVideos.length > 0;
  const showPhotos =
    (selectedTab === 'Semua' || selectedTab === 'Foto') &&
    filteredPhotos.length > 0;
  const showNews =
    (selectedTab === 'Semua' || selectedTab === 'Berita & Liputan') &&
    filteredNews.length > 0;
  const showPdfs =
    (selectedTab === 'Semua' || selectedTab === 'Dokumen & LPJ') &&
    filteredPdfs.length > 0;

  const visibleCountForTab =
    selectedTab === 'Semua'
      ? totalCount
      : selectedTab === 'Video & YouTube'
        ? filteredVideos.length
        : selectedTab === 'Foto'
          ? filteredPhotos.length
          : selectedTab === 'Berita & Liputan'
            ? filteredNews.length
            : filteredPdfs.length;

  const igUrl = sanitizeExternalUrl(
    data.profile.instagramUrl || 'https://www.instagram.com/kpakotatangerang/'
  );
  const fbUrl = sanitizeExternalUrl(
    data.profile.facebookUrl || 'https://www.facebook.com/KPAKotaTangerang'
  );
  const adaraNewsUrl = sanitizeExternalUrl(
    data.profile.adaraWebsiteUrl || 'https://adararelief.com'
  );

  const activeVideoEmbedUrl = activeVideo ? getYouTubeEmbedUrl(activeVideo.videoUrl) : null;

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
              {l.eyebrow[lang]}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {l.title[lang]}
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 max-w-2xl leading-relaxed">
              {l.subtitle[lang]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={KPA_YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-md bg-[#E5242B] hover:bg-[#c81e24] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Youtube className="w-4 h-4" />
              <span>{l.ytChannel[lang]}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Instagram className="w-4 h-4" />
              <span>{l.igKpa[lang]}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Facebook className="w-4 h-4" />
              <span>{l.fbKpa[lang]}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={adaraNewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-md bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Newspaper className="w-4 h-4" />
              <span>{l.adaraPortal[lang]}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {tabs.map((tab) => {
                if (tab.id === 'Dokumen & LPJ' && pdfDocuments.length === 0 && !query) {
                  return null;
                }
                const active = selectedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedTab(tab.id)}
                    className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#171717] text-white'
                        : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[11px] font-mono ${
                        active ? 'text-[#F9C928]' : 'text-neutral-400'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search
                  className={`w-3.5 h-3.5 text-neutral-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                    lang === 'ar' ? 'right-3' : 'left-3'
                  }`}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={l.searchPh[lang]}
                  aria-label={l.searchPh[lang]}
                  className={`py-2 text-xs bg-white border border-neutral-300 rounded-md w-52 sm:w-60 focus:outline-none focus:ring-2 focus:ring-[#171717] ${
                    lang === 'ar' ? 'pr-8 pl-3' : 'pl-8 pr-3'
                  }`}
                />
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="doc-year-select" className="text-xs font-semibold text-neutral-600">
                  {l.yearLabel[lang]}
                </label>
                <select
                  id="doc-year-select"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="px-3 py-2 text-xs font-medium bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                >
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr === 'Semua' ? l.allYears[lang] : yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {visibleCountForTab === 0 ? (
            <div className="p-12 rounded-xl border border-neutral-200 text-center space-y-3">
              <p className="text-sm font-semibold text-[#171717]">
                {l.empty[lang]}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedTab('Semua');
                  setSelectedYear('Semua');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-md border border-neutral-300 hover:border-[#171717] text-xs font-semibold text-[#171717] cursor-pointer"
              >
                {l.resetFilter[lang]}
              </button>
            </div>
          ) : (
            <>
              {/* 1. VIDEO & YOUTUBE LINKS */}
              {showVideos && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-200 pb-4">
                    <div>
                      <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                        {l.vidEyebrow[lang]}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717] mt-1">
                        {l.vidHeading(filteredVideos.length)}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredVideos.map((vid) => (
                      <article
                        key={vid.id}
                        className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#171717] transition-colors"
                      >
                        <div>
                          <div className="relative">
                            <MediaFrame
                              src={vid.thumbnailUrl}
                              alt={vid.title}
                              fallbackTitle="Video Dokumentasi"
                              className="aspect-video w-full"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (vid.linkedNewsArticle) {
                                  setSelectedNews(vid.linkedNewsArticle);
                                } else {
                                  setActiveVideo(vid);
                                }
                              }}
                              aria-label={`Putar video ${vid.title}`}
                              className="absolute inset-0 bg-black/25 hover:bg-black/35 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <span className="w-12 h-12 rounded-full bg-[#E5242B] text-white flex items-center justify-center shadow-lg">
                                <Play className="w-5 h-5 fill-current ml-0.5" />
                              </span>
                            </button>
                          </div>

                          <div className="p-5 space-y-2">
                            <div className="flex items-center gap-2 text-xs text-neutral-500">
                              {vid.isYouTube ? (
                                <Youtube className="w-3.5 h-3.5 text-[#E5242B] shrink-0" />
                              ) : (
                                <Film className="w-3.5 h-3.5 text-[#009B50] shrink-0" />
                              )}
                              <span className="font-semibold text-[#171717]">{vid.sourceLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{vid.year}</span>
                            </div>
                            <h3 className="text-base font-bold text-[#171717] leading-snug line-clamp-2">
                              {tx(vid.title)}
                            </h3>
                            <p className="text-xs text-neutral-600 leading-relaxed line-clamp-3">
                              {tx(vid.description)}
                            </p>
                          </div>
                        </div>

                        <div className="px-5 pb-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              if (vid.linkedNewsArticle) {
                                setSelectedNews(vid.linkedNewsArticle);
                              } else {
                                setActiveVideo(vid);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5242B] hover:text-[#b81b21] transition-colors cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{l.playVideo[lang]}</span>
                          </button>
                          <a
                            href={vid.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-[#171717] transition-colors"
                          >
                            <span>{vid.isYouTube ? l.openYt[lang] : l.videoLink[lang]}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. FOTO DOKUMENTASI */}
              {showPhotos && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-200 pb-4">
                    <div>
                      <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                        {l.photoEyebrow[lang]}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717] mt-1">
                        {l.photoHeading(filteredPhotos.length)}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPhotos.map((photo) => (
                      <article
                        key={photo.id}
                        className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#171717] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => setActivePhoto(photo)}
                          className={`group w-full cursor-pointer ${lang === 'ar' ? 'text-right' : 'text-left'}`}
                        >
                          <MediaFrame
                            src={photo.imageUrl}
                            alt={tx(photo.title)}
                            fallbackTitle={tx('Galeri Foto')}
                            className="aspect-[16/10] w-full"
                            imgClassName="w-full h-full object-cover object-[center_25%] transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                          <div className="p-5 space-y-2">
                            <div className="flex items-center gap-2 text-xs text-neutral-500 flex-wrap">
                              <ImageIcon className="w-3.5 h-3.5 text-[#171717] shrink-0" />
                              <span className="font-semibold text-[#171717]">
                                {tx(photo.categoryLabel)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono" dir="ltr">{photo.year}</span>
                            </div>
                            <h3 className="text-base font-bold text-[#171717] leading-snug line-clamp-2 group-hover:text-[#E5242B] transition-colors">
                              {tx(photo.title)}
                            </h3>
                            <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                              {tx(photo.description)}
                            </p>
                            <p className="text-[11px] text-neutral-400">
                              {formatDate(photo.date)}
                            </p>
                          </div>
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. BERITA & LIPUTAN MEDIA */}
              {showNews && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-200 pb-4">
                    <div>
                      <p className="text-xs font-semibold tracking-widest uppercase text-[#00A9B5]">
                        {l.newsEyebrow[lang]}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717] mt-1">
                        {l.newsHeading(filteredNews.length)}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredNews.map((item) => {
                      const ytEmbed = getYouTubeEmbedUrl(item.articleUrl);
                      const isVideoOrRich = Boolean(ytEmbed) || item.summary.includes('\n');
                      const extHref = sanitizeExternalUrl(item.articleUrl);

                      return (
                        <article
                          key={item.id}
                          className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#171717] transition-colors"
                        >
                          <div>
                            <div className="relative">
                              <MediaFrame
                                src={item.coverImage}
                                alt={tx(item.title)}
                                accent={item.sourceType === 'adara' ? 'adara' : 'kpa'}
                                className="aspect-[16/10] w-full"
                              />
                              {ytEmbed && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedNews(item)}
                                  aria-label={tx(item.title)}
                                  className="absolute inset-0 bg-black/20 hover:bg-black/30 flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <span className="w-12 h-12 rounded-full bg-[#E5242B] text-white flex items-center justify-center shadow-lg">
                                    <Play className="w-5 h-5 fill-current ml-0.5" />
                                  </span>
                                </button>
                              )}
                            </div>

                            <div className="p-5 space-y-2">
                              <p className="text-xs text-neutral-500">
                                <span
                                  className={`font-semibold ${
                                    item.sourceType === 'adara'
                                      ? 'text-[#00828b]'
                                      : 'text-[#171717]'
                                  }`}
                                >
                                  {item.sourceName}
                                </span>
                                <span aria-hidden="true"> · </span>
                                <span>{formatDate(item.publishedAt)}</span>
                              </p>
                              <h3 className="text-base font-bold text-[#171717] leading-snug line-clamp-2">
                                {tx(item.title)}
                              </h3>
                              <p className="text-xs text-neutral-600 leading-relaxed whitespace-pre-line line-clamp-3">
                                {tx(item.summary)}
                              </p>
                            </div>
                          </div>

                          <div className="px-5 pb-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                            {isVideoOrRich ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setSelectedNews(item)}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5242B] hover:text-[#b81b21] transition-colors cursor-pointer"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                  <span>{ytEmbed ? l.watchRead[lang] : l.readReport[lang]}</span>
                                </button>
                                {extHref !== '#' && (
                                  <a
                                    href={extHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-[#171717] transition-colors"
                                  >
                                    <span>{ytEmbed ? 'YouTube' : l.source[lang]}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setSelectedNews(item)}
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] hover:text-[#E5242B] transition-colors cursor-pointer"
                                >
                                  <Newspaper className="w-3.5 h-3.5" />
                                  <span>{l.newsSummary[lang]}</span>
                                </button>
                                {extHref !== '#' && (
                                  <a
                                    href={extHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
                                      item.sourceType === 'adara'
                                        ? 'text-[#00828b] hover:text-[#006168]'
                                        : 'text-neutral-600 hover:text-[#171717]'
                                    }`}
                                  >
                                    <span>{l.openSource[lang]}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. MATERI PDF & LPJ */}
              {showPdfs && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-200 pb-4">
                    <div>
                      <p className="text-xs font-semibold tracking-widest uppercase text-[#171717]">
                        {l.pdfEyebrow[lang]}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717] mt-1">
                        {l.pdfHeading(filteredPdfs.length)}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPdfs.map((doc) => {
                      const fileHref = sanitizeExternalUrl(doc.fileUrl);
                      return (
                        <article
                          key={doc.id}
                          className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            <MediaFrame
                              src={doc.thumbnailUrl}
                              alt={tx(doc.title)}
                              fallbackTitle={tx(doc.category)}
                              className="h-44 w-full"
                            />
                            <div className="p-5 space-y-2">
                              <div className="flex items-center gap-2 text-xs text-neutral-500">
                                <FileText className="w-3.5 h-3.5 text-[#E5242B] shrink-0" />
                                <span className="font-semibold text-[#171717]">{tx(doc.category)}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono" dir="ltr">{doc.year}</span>
                              </div>
                              <h3 className="text-base font-bold text-[#171717] leading-snug">
                                {tx(doc.title)}
                              </h3>
                              <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                                {tx(doc.description)}
                              </p>
                              <p className="text-[11px] text-neutral-400">
                                {l.uploadedOn[lang]} {formatDate(doc.uploadedAt)}
                              </p>
                            </div>
                          </div>

                          {doc.allowDownload !== false && fileHref !== '#' && (
                            <div className="px-5 pb-4 pt-3 border-t border-neutral-100">
                              <a
                                href={fileHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] hover:text-[#E5242B] transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>{l.downloadDoc[lang]}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Internal documents notice */}
          <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-[#171717] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#171717]">
                  {l.internalTitle[lang]}
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {l.internalDesc[lang]}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="px-4 py-2 rounded-md border border-neutral-300 bg-white hover:border-[#171717] text-xs font-semibold text-[#171717] cursor-pointer whitespace-nowrap shrink-0"
            >
              {l.adminLogin[lang]}
            </button>
          </div>
        </div>
      </section>

      {/* Photo Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="photo-modal-title"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="bg-white rounded-2xl border border-neutral-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b border-neutral-100 px-6 py-4 flex items-center justify-between gap-4">
              <p className="text-xs text-neutral-500">
                <span className="font-semibold text-[#171717]">{tx(activePhoto.categoryLabel)}</span>
                <span aria-hidden="true"> · </span>
                <span>{formatDate(activePhoto.date)}</span>
              </p>
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label={l.closePhoto[lang]}
                className="w-8 h-8 rounded-full border border-neutral-200 hover:bg-neutral-100 text-neutral-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
                <img
                  src={activePhoto.imageUrl}
                  alt={tx(activePhoto.title)}
                  className="w-full max-h-[65vh] object-contain mx-auto"
                />
              </div>
              <div className="space-y-1.5">
                <h3 id="photo-modal-title" className="text-lg font-bold text-[#171717]">
                  {tx(activePhoto.title)}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {tx(activePhoto.description)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="bg-white rounded-2xl border border-neutral-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b border-neutral-100 px-6 py-4 flex items-center justify-between gap-4">
              <p className="text-xs text-neutral-500">
                <span className="font-semibold text-[#E5242B]">{activeVideo.sourceLabel}</span>
                <span aria-hidden="true"> · </span>
                <span>{formatDate(activeVideo.date)}</span>
              </p>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label={l.closeVideo[lang]}
                className="w-8 h-8 rounded-full border border-neutral-200 hover:bg-neutral-100 text-neutral-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {activeVideoEmbedUrl ? (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#171717] border border-neutral-200">
                  <iframe
                    src={activeVideoEmbedUrl}
                    title={tx(activeVideo.title)}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#171717] border border-neutral-200">
                  <video
                    src={activeVideo.videoUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div className="space-y-2">
                <h3 id="video-modal-title" className="text-lg sm:text-xl font-bold text-[#171717]">
                  {tx(activeVideo.title)}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
                  {tx(activeVideo.description)}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                <a
                  href={activeVideo.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-md bg-[#E5242B] hover:bg-[#c81e24] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>{activeVideo.isYouTube ? l.watchYt[lang] : l.openVideoLink[lang]}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="px-4 py-2.5 rounded-md border border-neutral-300 hover:bg-neutral-100 text-[#171717] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {l.close[lang]}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* News Article & YouTube Coverage Modal */}
      <NewsArticleModal article={selectedNews} onClose={() => setSelectedNews(null)} />
    </div>
  );
}
