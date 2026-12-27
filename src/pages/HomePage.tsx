import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  ExternalLink,
  HandHeart,
  MessageCircle,
  Network,
  Newspaper,
  Play,
  Quote,
} from 'lucide-react';
import type { NewsArticle, PublicSitePayload } from '../types.ts';
import { BsiLogo } from '../components/BsiLogo.tsx';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { NewsArticleModal } from '../components/NewsArticleModal.tsx';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';
import { VideoChannelSection } from '../components/VideoChannelSection.tsx';
import {
  buildWhatsAppUrl,
  formatDateId,
  getYouTubeEmbedUrl,
  sanitizeExternalUrl,
} from '../lib/format.ts';

interface CollaborationPartner {
  name: string;
  logoUrl: string;
  bgClass: string;
}

const COLLABORATION_PARTNERS_ROW_1: CollaborationPartner[] = [
  {
    name: 'Masjid Quba Al-Muhajirin',
    logoUrl: '/assets/aistudio/masqurin_822c2e84.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'TPA Antariksa · Yayasan Insan Buana Gardenia',
    logoUrl: '/assets/aistudio/TK_ANTARIKSA_e10a82f1.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Veteran Voice',
    logoUrl: '/assets/aistudio/veteran_voice_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Wang Odeng Pinang',
    logoUrl: '/assets/aistudio/wang_odeng_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: "Masjid Jami' Al Ikhwan",
    logoUrl: '/assets/aistudio/MASJID_JAMI_AL_IKHWAN_7cfed0d1.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Yayasan Iqro Tartila Cabang Bogor',
    logoUrl: '/assets/aistudio/tartila_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Al Barkah Taman Royal 1, Tangerang',
    logoUrl: '/assets/aistudio/al_barkah_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'AMKIN · Asosiasi Muslim Konselor Indonesia',
    logoUrl: '/assets/aistudio/AMKIN_c5e45450.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'DIKARA Peduli Kesehatan Keluarga',
    logoUrl: '/assets/aistudio/dikara_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'DKM Al-Hidayah',
    logoUrl: '/assets/aistudio/DKM_AL_HIDAYAH_fce211f2.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'FKMT DKI Jakarta',
    logoUrl: '/assets/aistudio/fkmt_dki_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'HCQ Rumah Tahfizh Nurul Iman',
    logoUrl: '/assets/aistudio/rt_nurul_iman_c1767be3.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'DKM Masjid Al-Jannah',
    logoUrl: '/assets/aistudio/DKM_AL_JANNAH_84aa8ce9.jpg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Naura Aqiqah & Catering',
    logoUrl: '/assets/aistudio/naura_aqiqah_07f59c0c.jpg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'IA Inti Aqiqah',
    logoUrl: '/assets/aistudio/ia_aqiqah_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Khadeejah',
    logoUrl: '/assets/aistudio/khadeejah_946fd421.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'LTQ Al-Ikhlas',
    logoUrl: '/assets/aistudio/LTQ_AL_IKHLAS_9be89f74.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
];

const COLLABORATION_PARTNERS_ROW_2: CollaborationPartner[] = [
  {
    name: "LPTQ (Lembaga Pengembangan Tilawatil Qur'an)",
    logoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_20.29.17_aec00e82.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'ZIS Indosat',
    logoUrl: '/assets/aistudio/zis_indosat_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Masjid Raya Al Muhajirin (RAM)',
    logoUrl: '/assets/aistudio/masjid_ram_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'FKMT Kec. Cipayung, Jakarta Timur',
    logoUrl: '/assets/aistudio/fkmt_cipayung_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'FORMAT Kota Tangerang',
    logoUrl: '/assets/aistudio/FORMAT_TANGERANG_a8f5a867.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Griya Klinik Langit',
    logoUrl: '/assets/aistudio/GRIYA_KLINIK_LANGIT_c7ad285b.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: "GusBin · Sekolah Penghafal Qur'an & Pengusaha",
    logoUrl: '/assets/aistudio/GUSBIN_8ca57758.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'SMPIT Insan Mubarak',
    logoUrl: '/assets/aistudio/insan_mubarak_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Ikatan Silaturahim Muslimah Kranggan Permai',
    logoUrl: '/assets/aistudio/KRANGGAN_be3e0fea.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Literasi untuk Indonesia Emas',
    logoUrl: '/assets/aistudio/literasi_emas_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'TPQ / TKQ Nurul Iman Kunciran',
    logoUrl: '/assets/aistudio/tkit_nurul_iman_bfa5345e.jpeg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Dandelion Publishing',
    logoUrl: '/assets/aistudio/dandelion_publishing_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Rumah Ngemil',
    logoUrl: '/assets/aistudio/rumah_ngemil_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Tiga Putra Nabawi Bakery',
    logoUrl: '/assets/aistudio/tiga_putra_nabawi_56c24a29.jpg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Buana Herbal SR12',
    logoUrl: '/assets/aistudio/buana_herbal_80db904a.jpg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'TPA Uswatun Hasanah PGP',
    logoUrl: '/assets/aistudio/USWATUN_37d9abc6.jpg',
    bgClass: 'bg-white border border-neutral-100',
  },
  {
    name: 'Arridwan · Yayasan Tarbiyah Islamiyyah',
    logoUrl: '/assets/aistudio/ar_ridwan_clean.png',
    bgClass: 'bg-white border border-neutral-100',
  },
];

const PARTNER_TRACK_1 = COLLABORATION_PARTNERS_ROW_1;
const PARTNER_TRACK_2 = COLLABORATION_PARTNERS_ROW_2;

interface ProgramBannerItem {
  id: string;
  src: string;
  alt: string;
  waNumber: string;
  waMessage: string;
}

const PROGRAM_BANNERS: ProgramBannerItem[] = [
  {
    id: 'dyp',
    src: '/assets/aistudio/banner_dyp_horizontal_02bf8ccf.png',
    alt: 'Program Dekap Yatim Palestina (DYP) — Daftar jadi Orang Tua Asuh',
    waNumber: '+62 813-6825-2683',
    waMessage:
      "Assalamu'alaikum Bu Nurul Devanni, saya ingin mendaftar program Dekap Yatim Palestina (DYP) KPA Kota Tangerang.",
  },
  {
    id: 'haq',
    src: '/assets/aistudio/banner_haq_horizontal_89a9b71a.png',
    alt: "Program Hidupkan Ahlul Qur'an (HAQ) — Daftar jadi Orang Tua Asuh",
    waNumber: '+62 878-7144-0442',
    waMessage:
      "Assalamu'alaikum Bu Ratna Ahsanty, saya ingin mendaftar program Hidupkan Ahlul Qur'an (HAQ) KPA Kota Tangerang.",
  },
  {
    id: 'taqur',
    src: '/assets/aistudio/banner__taqur_horizontal_72acbf3f.png',
    alt: 'Program Tabungan Qurban (Bagi-Bagi Qurban) KPA Kota Tangerang — Konfirmasi Bu Syita',
    waNumber: '+62 812-1066-3691',
    waMessage:
      "Assalamu'alaikum Bu Siti Masyita, saya ingin konfirmasi program Tabungan Qurban (Bagi-Bagi Qurban) KPA Kota Tangerang.",
  },
];

interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'Aktifitas ibu-ibu Komunitas Pecinta Al-Aqsha (KPA) mulai dari memupuk pemahaman, berjibaku menghimpun bantuan, ikut serta dalam penyaluran, dan berjumpa dengan para pejuang adalah hari-hari yang tidak akan dilupakan dalam sejarah perjuangan kaum Muslimin.',
    author: 'Abdi Sumaithi (Abu Ridha)',
    role: 'Tokoh Internasional',
  },
  {
    quote:
      'KPA sahabat perjuangan Palestina. Terus bergerak. Bertemu dengan kelebihannya. Soliditas merupakan kunci keberhasilan dalam bergerak. Baarokallah fiikum...',
    author: 'Dr. Nurjanah Hulwani, S.Ag., M.E.',
    role: "President Global Women's Coalition for Al-Quds and Palestine (GWCQP)",
  },
];

interface HomePageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function HomePage({ data, onNavigate }: HomePageProps) {
  const {
    profile,
    programCoordinators = [],
    activities,
    documents = [],
    newsArticles = [],
    stats,
  } = data;

  const [copiedRek, setCopiedRek] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [isBannerPaused, setIsBannerPaused] = useState(false);
  const bannerTouchStartXRef = useRef<number | null>(null);
  const bannerDidSwipeRef = useRef(false);

  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);

  useEffect(() => {
    if (isBannerPaused || PROGRAM_BANNERS.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveBannerIndex((prev) => (prev + 1) % PROGRAM_BANNERS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isBannerPaused]);

  const handlePrevBanner = () => {
    setActiveBannerIndex(
      (prev) => (prev - 1 + PROGRAM_BANNERS.length) % PROGRAM_BANNERS.length
    );
  };

  const handleNextBanner = () => {
    setActiveBannerIndex((prev) => (prev + 1) % PROGRAM_BANNERS.length);
  };

  const handleBannerTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    bannerTouchStartXRef.current = e.touches[0]?.clientX ?? null;
    bannerDidSwipeRef.current = false;
    setIsBannerPaused(true);
  };

  const handleBannerTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = bannerTouchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    bannerTouchStartXRef.current = null;
    setIsBannerPaused(false);
    if (startX === null || endX === null) return;
    const deltaX = endX - startX;
    if (Math.abs(deltaX) > 40) {
      bannerDidSwipeRef.current = true;
      if (deltaX < 0) {
        handleNextBanner();
      } else {
        handlePrevBanner();
      }
    }
  };

  useEffect(() => {
    if (isTestimonialPaused || TESTIMONIALS.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [isTestimonialPaused]);

  const handlePrevTestimonial = () => {
    setActiveTestimonialIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
    );
  };

  const handleNextTestimonial = () => {
    setActiveTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const waUrl = buildWhatsAppUrl(
    profile.whatsappNumber,
    'Halo Admin KPA Kota Tangerang, saya ingin mengetahui informasi lebih lanjut tentang program KPA.'
  );
  const hasBankInfo = Boolean(
    profile.paymentInfo?.bankName && profile.paymentInfo?.accountNumber
  );

  const handleCopyAccount = () => {
    if (!profile.paymentInfo?.accountNumber) return;
    navigator.clipboard?.writeText(profile.paymentInfo.accountNumber).catch(() => undefined);
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2000);
  };

  const sortedActivities = [...activities].sort((a, b) =>
    (b.date || '').localeCompare(a.date || '')
  );
  const recentActivities = sortedActivities.slice(0, 3);
  const galleryPhotos = [...documents]
    .filter((doc) => doc.isPublic !== false && doc.category === 'Galeri Foto')
    .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));

  const homeActivityPhotos = (() => {
    const items: Array<{ id: string; title: string; image: string; date: string }> = [];
    const seenImgs = new Set<string>();

    const addPhoto = (id: string, title: string, image: string | undefined, date: string) => {
      const cleanImg = (image || '').trim();
      if (!cleanImg || seenImgs.has(cleanImg)) return;
      seenImgs.add(cleanImg);
      items.push({ id, title, image: cleanImg, date: date || '' });
    };

    for (const act of sortedActivities) {
      addPhoto(act.id, act.title, act.coverImage, act.date);
      for (const [idx, gImg] of (act.galleryImages || []).entries()) {
        addPhoto(`${act.id}-g-${idx}`, act.title, gImg, act.date);
      }
    }

    for (const doc of galleryPhotos) {
      addPhoto(doc.id, doc.title, doc.thumbnailUrl || doc.fileUrl, doc.uploadedAt);
    }

    for (const adara of data.adaraActivities || []) {
      if (!adara.isDummy) {
        addPhoto(adara.id, adara.title, adara.coverImage, adara.date);
        for (const [idx, gImg] of (adara.galleryImages || []).entries()) {
          addPhoto(`${adara.id}-g-${idx}`, adara.title, gImg, adara.date);
        }
      }
    }

    return items.sort((a, b) => b.date.localeCompare(a.date));
  })();

  const featuredNews = newsArticles.slice(0, 3);

  return (
    <div>
      {/* A. HERO SECTION */}
      <section className="relative bg-[#171717] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/src/assets/images/hero_alaqsha_tangerang_1796451597494.jpg"
            alt="Masjid Al-Aqsha dan Kubah Emas"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171717] via-[#171717]/80 to-[#171717]/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 lg:py-32">
          <div className="max-w-3xl space-y-5 sm:space-y-6">
            <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#F9C928]">
              Komunitas Pecinta Al Aqsha · Kota Tangerang
            </p>

            <h1 className="text-2xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.14] text-white">
              {profile.vision}
            </h1>

            <p className="text-sm sm:text-lg text-neutral-200 leading-relaxed max-w-2xl">
              KPA Kota Tangerang hadir sebagai ruang kolaborasi, edukasi, dan gerakan
              kecintaan untuk memudahkan masyarakat berkontribusi nyata bagi Palestina.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/kontak')}
                className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Dukung Gerakan KPA</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/program')}
                className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-md border border-white/30 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Lihat Program Kami
              </button>

              <a
                href="/tentang"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tentang');
                }}
                aria-label="Kenali KPA — Buka halaman Tentang KPA"
                className="px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold text-neutral-200 hover:text-[#F9C928] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                Kenali KPA
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO PROFIL KPA KOTA TANGERANG */}
      <section className="py-12 sm:py-16 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                Video Profil Resmi
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
                Mengenal Lebih Dekat KPA Kota Tangerang
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                Saksikan profil singkat Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang dalam
                menggerakkan edukasi publik, kolaborasi komunitas, dan aksi kemanusiaan untuk
                Palestina.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href="https://youtu.be/Qh7fD6W9niE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-md bg-[#E5242B] hover:bg-[#c81e24] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Tonton di YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="aspect-video w-full rounded-2xl overflow-hidden border border-neutral-200 bg-[#171717] shadow-sm">
                <iframe
                  src="https://www.youtube.com/embed/Qh7fD6W9niE?rel=0"
                  title="Video Profil KPA Kota Tangerang"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BANNER SWIPE PROGRAM DYP & HAQ */}
      <section className="py-8 sm:py-12 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="relative group"
            onMouseEnter={() => setIsBannerPaused(true)}
            onMouseLeave={() => setIsBannerPaused(false)}
            onFocus={() => setIsBannerPaused(true)}
            onBlur={() => setIsBannerPaused(false)}
            onTouchStart={handleBannerTouchStart}
            onTouchEnd={handleBannerTouchEnd}
            role="region"
            aria-roledescription="carousel"
            aria-label="Banner Program Dekap Yatim Palestina, Hidupkan Ahlul Qur'an, dan Tabungan Qurban"
          >
            <div className="overflow-hidden rounded-2xl border border-neutral-200 shadow-sm bg-[#eaf6fc]">
              <div
                className={`flex transition-transform duration-700 ease-in-out ${
                  activeBannerIndex === 0
                    ? 'translate-x-0'
                    : activeBannerIndex === 1
                      ? '-translate-x-full'
                      : '-translate-x-[200%]'
                }`}
              >
                {PROGRAM_BANNERS.map((banner, idx) => (
                  <a
                    key={banner.id}
                    href={buildWhatsAppUrl(banner.waNumber, banner.waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={banner.alt}
                    aria-hidden={activeBannerIndex !== idx}
                    tabIndex={activeBannerIndex === idx ? 0 : -1}
                    onClick={(e) => {
                      if (bannerDidSwipeRef.current) {
                        e.preventDefault();
                        bannerDidSwipeRef.current = false;
                      }
                    }}
                    className="w-full shrink-0 block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#009B50]"
                  >
                    <img
                      src={banner.src}
                      alt={banner.alt}
                      className="w-full aspect-[2048/768] object-cover block select-none"
                      draggable={false}
                    />
                  </a>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handlePrevBanner}
              aria-label="Banner sebelumnya"
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#171717] shadow-md border border-neutral-200/80 absolute left-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextBanner}
              aria-label="Banner berikutnya"
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#171717] shadow-md border border-neutral-200/80 absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="mt-4 flex items-center justify-center gap-2">
              {PROGRAM_BANNERS.map((banner, idx) => {
                const isActive = activeBannerIndex === idx;
                return (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => setActiveBannerIndex(idx)}
                    aria-label={`Tampilkan banner ${banner.id.toUpperCase()}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-7 bg-[#009B50]' : 'w-2 bg-neutral-300 hover:bg-neutral-400'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* B. MISI PERGERAKAN KPA — 3 PILAR UTAMA */}
      <section className="py-16 sm:py-20 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
              Misi Pergerakan KPA
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
              3 Pilar yang Menggerakkan Setiap Langkah Kami
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-7 rounded-xl border border-neutral-200 bg-neutral-50/50 flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[#E5242B]">01</span>
                <div className="w-11 h-11 rounded-lg bg-[#171717] text-[#F9C928] flex items-center justify-center">
                  <Network className="w-5 h-5" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-[#171717]">
                  Luaskan Jaringan
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Memperluas kolaborasi kebaikan dan sinergi dengan pemerintahan, berbagai
                  komunitas, lembaga, mitra, dan masyarakat luas.
                </p>
              </div>
            </div>

            <div className="p-7 rounded-xl border border-neutral-200 bg-neutral-50/50 flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[#009B50]">02</span>
                <div className="w-11 h-11 rounded-lg bg-[#009B50] text-white flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-[#171717]">
                  Optimalkan Gerak
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Mengoptimalkan potensi yang Allah titipkan kepada kita dalam membersamai
                  perjuangan pembebasan Palestina.
                </p>
              </div>
            </div>

            <div className="p-7 rounded-xl border border-neutral-200 bg-neutral-50/50 flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[#171717]">03</span>
                <div className="w-11 h-11 rounded-lg bg-[#F9C928] text-[#171717] flex items-center justify-center">
                  <HandHeart className="w-5 h-5" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-[#171717]">
                  Mudahkan Masyarakat
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Memudahkan Masyarakat dalam membantu Palestina dalam edukasi,
                  sosialisasi, dan pengumpulan donasi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. TENTANG KPA & SEJARAH LAUNCHING */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <figure className="w-full max-w-md mx-auto bg-neutral-50 rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
                <img
                  src="/assets/aistudio/BPH_KPA_b0114323.jpg"
                  alt="Badan Pengurus Harian KPA Kota Tangerang: Siti Masyita (Bendahara), Nieke Pangeran, S.Kom (Ketua KPA), Mutia Rusliana, S.Pd (Sekretaris)"
                  className="w-full aspect-[4/5] object-cover object-top bg-neutral-100"
                />
                <figcaption className="px-4 py-3.5 text-center space-y-1 bg-white border-t border-neutral-200">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#009B50]">
                    Badan Pengurus Harian (BPH) KPA
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#171717] leading-relaxed">
                    Siti Masyita (Bendahara), Nieke Pangeran, S.Kom (Ketua KPA), Mutia Rusliana, S.Pd (Sekretaris)
                  </p>
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                  Tentang KPA Kota Tangerang
                </p>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#171717] leading-tight">
                  {profile.aboutHeadline}
                </h2>
                <p className="text-base text-neutral-700 leading-relaxed">
                  {profile.aboutSummary}
                </p>
              </div>

              <div className="pt-5 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Adara_Logo-01_702d103f.png"
                    alt="Logo Mitra Adara"
                    className="h-7 w-auto object-contain"
                  />
                  <span className="text-xs text-neutral-500">
                    Komunitas ke-6 Adara Relief International
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/tentang')}
                    className="px-4 py-2 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Profil & Struktur KPA</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sejarah Launching Editorial Reading Grid */}
          <div className="pt-10 border-t border-neutral-200 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="text-sm sm:text-[15px] text-neutral-700 leading-relaxed whitespace-pre-line max-w-3xl">
                {profile.history}
              </div>
            </div>

            <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
              <figure className="rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50">
                <MediaFrame
                  src="/assets/aistudio/image_34082366.png"
                  alt="Launching, Training for Trainers, dan Pelantikan Pengurus KPA Kota Tangerang bersama Adara Relief International"
                  className="w-full aspect-[3/2]"
                  imgClassName="w-full h-full object-cover object-center"
                />
                <figcaption className="px-4 py-3 text-xs text-neutral-600 leading-relaxed border-t border-neutral-200">
                  Dokumentasi Launching, Training for Trainers (TFT), dan Pelantikan Pengurus KPA
                  Kota Tangerang bersama Adara Relief International (Ahad, 5 Agustus 2018).
                </figcaption>
              </figure>

              <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-4">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                  Tonggak Sejarah Resmi
                </p>
                <div className="space-y-4 divide-y divide-neutral-200">
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-semibold text-[#E5242B]">
                      Juni 2018
                    </p>
                    <p className="text-sm font-bold text-[#171717]">
                      Mandat Pembentukan Komunitas ke-6
                    </p>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Amanah dari Ketua Adara Relief International kepada Ibu Nieke
                      Pangeran, S.Kom untuk membentuk KPA Kota Tangerang.
                    </p>
                  </div>

                  <div className="pt-4 space-y-1">
                    <p className="font-mono text-xs font-semibold text-[#009B50]">
                      Ahad, 5 Agustus 2018
                    </p>
                    <p className="text-sm font-bold text-[#171717]">
                      Launching, TFT & Pelantikan Pengurus
                    </p>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Bertempat di Masjid Al Muhajirin, Buana Gardenia, Kota Tangerang,
                      dilantik oleh Ustadzah Sri Vira Chandra, S.S., M.A.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* E. STATISTIK PERGERAKAN (Claim-to-Proof Adjacency) */}
      <section className="py-14 bg-[#171717] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
                Statistik Pergerakan
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
                Rekam Jejak Gerakan Terpadu di Database KPA
              </h2>
            </div>
            <p className="text-xs text-neutral-400 max-w-sm">
              Seluruh angka mencerminkan capaian kegiatan, donatur, dan mitra kolaborasi
              KPA Kota Tangerang.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-neutral-800 pt-8">
            {[
              { label: 'Jumlah Kegiatan', value: '150', unit: 'Agenda' },
              { label: 'Jumlah Donatur', value: '500+', unit: 'Tercatat' },
              { label: 'Jumlah Mitra', value: '50', unit: 'Kolaborator' },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="font-mono text-3xl sm:text-4xl font-semibold text-[#F9C928] tabular-nums">
                  {item.value}
                </p>
                <p className="text-sm font-semibold text-white">{item.label}</p>
                <p className="text-xs text-neutral-400">{item.unit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D. PROGRAM UNGGULAN KPA */}
      <section className="py-16 sm:py-20 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Program Unggulan KPA
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
                Salurkan Kecintaan Melalui Program Terverifikasi
              </h2>
            </div>
          </div>

          {programCoordinators.length > 0 && (
            <div className="mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {programCoordinators.map((item, idx) => (
                <ProgramCoordinatorCard key={item.id} item={item} index={idx} messageMode="info" />
              ))}
            </div>
          )}

          {hasBankInfo && (
            <div className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 min-w-0">
                <BsiLogo className="w-fit" />
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                    Rekening Resmi Donasi KPA
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-sm font-bold text-[#171717]">
                      {profile.paymentInfo.bankName}
                    </span>
                    <span className="font-mono text-lg sm:text-2xl font-extrabold text-[#171717] tabular-nums tracking-tight break-all sm:break-normal">
                      {profile.paymentInfo.accountNumber}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-neutral-700">
                      a.n. {profile.paymentInfo.accountHolder}
                    </span>
                  </div>
                  {profile.paymentInfo.instructions && (
                    <p className="text-xs text-neutral-500 max-w-2xl">
                      {profile.paymentInfo.instructions}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  className="px-4 py-2.5 rounded-md border border-neutral-300 hover:border-[#171717] bg-white text-xs font-semibold text-[#171717] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedRek ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#009B50]" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Norek</span>
                    </>
                  )}
                </button>
                <a
                  href={buildWhatsAppUrl(
                    profile.whatsappNumber,
                    `Assalamu'alaikum Admin KPA, saya ingin konfirmasi donasi ke rekening ${profile.paymentInfo.bankName} ${profile.paymentInfo.accountNumber} a.n. ${profile.paymentInfo.accountHolder}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Konfirmasi via WA</span>
                </a>
              </div>
            </div>
          )}

          {/* Sinergi Wakaf Orbit & Kegiatan Terbaru Spotlight */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold tracking-widest uppercase text-[#009B50]">
                  Program Strategis Berkelanjutan
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-[#171717]">
                  {data.wakafOrbit.headline}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {data.wakafOrbit.subheadline}
                </p>
              </div>

              <figure className="space-y-1.5">
                <MediaFrame
                  src={data.wakafOrbit.heroImage || '/assets/aistudio/cover_program_Wakaf_Orbit_19346166.jpg'}
                  alt="Cover Program Sinergi Wakaf Orbit KPA Kota Tangerang"
                  className="w-full aspect-video rounded-lg border border-neutral-200"
                />
                <figcaption className="text-[11px] text-neutral-500 leading-snug">
                  Wakaf Orbit · Melangkah Bersama untuk Masa Depan Umat
                </figcaption>
              </figure>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/wakaf-orbit')}
                  className="px-4 py-2 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Pelajari Wakaf Orbit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={sanitizeExternalUrl(profile.wakafOrbitUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-md border border-neutral-300 hover:border-[#171717] text-[#171717] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>Website Wakaf Orbit</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white rounded-xl border border-neutral-200 p-5 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                    Kegiatan Terbaru
                  </p>
                  <span className="text-[11px] font-medium text-neutral-500 tabular-nums">
                    {homeActivityPhotos.length} Dokumentasi Kegiatan
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3.5">
                  {homeActivityPhotos.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate('/kegiatan')}
                      className="text-left group space-y-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] rounded-xl"
                    >
                      <MediaFrame
                        src={item.image}
                        alt={item.title}
                        className="w-full aspect-[4/3] rounded-xl border border-neutral-200"
                        imgClassName="w-full h-full object-cover object-[center_22%] transition-transform duration-200 group-hover:scale-[1.02]"
                      />
                      <span className="block text-[11px] text-neutral-600 group-hover:text-[#171717] leading-snug line-clamp-2">
                        {item.title}
                      </span>
                    </button>
                  ))}
                </div>
                <ul className="divide-y divide-neutral-100 pt-1">
                  {recentActivities.slice(0, 2).map((act) => (
                    <li key={act.id} className="py-2 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onNavigate('/kegiatan')}
                        className="text-left group w-full cursor-pointer"
                      >
                        <p className="text-[11px] text-neutral-500">
                          {act.category} · {formatDateId(act.date)}
                        </p>
                        <p className="text-xs font-semibold text-[#171717] group-hover:text-[#009B50] transition-colors line-clamp-1 mt-0.5">
                          {act.title}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/kegiatan')}
                className="text-xs font-semibold text-[#171717] hover:text-[#E5242B] inline-flex items-center gap-1.5 cursor-pointer w-fit"
              >
                <span>Buka Portal Kegiatan KPA</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BANNER KPA STORE */}
      <section className="py-10 sm:py-14 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <a
            href="/store"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/store');
            }}
            aria-label="Kunjungi KPA Store - Bersama Mendukung Palestina"
            className="block rounded-2xl overflow-hidden border border-neutral-200 shadow-sm hover:shadow-lg transition-all duration-300 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009B50] focus-visible:ring-offset-2"
          >
            <img
              src="/assets/aistudio/BANNER_b1590461.png"
              alt="KPA Store - Bersama Mendukung Palestina"
              className="w-full h-auto block group-hover:scale-[1.01] transition-transform duration-300"
              loading="lazy"
            />
          </a>
        </div>
      </section>

      {/* VIDEO CHANNEL YOUTUBE RESMI @kpakotatangerang */}
      <VideoChannelSection />

      {/* H. BERITA & LIPUTAN MEDIA KPA KOTA TANGERANG */}
      {featuredNews.length > 0 && (
        <section className="py-16 sm:py-20 bg-white border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#00A9B5]">
                  Publikasi Adara Relief & Media Nasional
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
                  Berita & Liputan KPA Kota Tangerang
                </h2>
              </div>

              <a
                href={sanitizeExternalUrl(profile.adaraWebsiteUrl || 'https://adararelief.com')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-md border border-[#00A9B5] text-[#007e87] hover:bg-[#00A9B5]/10 text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Newspaper className="w-4 h-4" />
                <span>Portal Berita Adara</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredNews.map((item) => {
                const isVideoOrRichPost =
                  Boolean(getYouTubeEmbedUrl(item.articleUrl)) || item.summary.includes('\n');
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#171717] transition-colors"
                  >
                    <div>
                      <div className="relative">
                        <MediaFrame
                          src={item.coverImage}
                          alt={item.title}
                          accent={item.sourceType === 'adara' ? 'adara' : 'kpa'}
                          className="aspect-[16/10] w-full"
                        />
                        {getYouTubeEmbedUrl(item.articleUrl) && (
                          <button
                            type="button"
                            onClick={() => setSelectedNews(item)}
                            aria-label={`Putar video ${item.title}`}
                            className="absolute inset-0 bg-black/20 hover:bg-black/30 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <span className="w-12 h-12 rounded-full bg-[#E5242B] text-white flex items-center justify-center shadow-lg">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </span>
                          </button>
                        )}
                      </div>
                      <div className="p-6 space-y-2.5">
                        <p className="text-xs text-neutral-500">
                          <span
                            className={`font-semibold ${
                              item.sourceType === 'adara' ? 'text-[#00828b]' : 'text-[#171717]'
                            }`}
                          >
                            {item.sourceName}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{formatDateId(item.publishedAt)}</span>
                        </p>
                        <h3 className="text-lg font-bold text-[#171717] leading-snug line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line line-clamp-4">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-5 pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                      {isVideoOrRichPost ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedNews(item)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5242B] hover:text-[#b81b21] transition-colors cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Tonton &amp; Baca Liputan</span>
                          </button>
                          <a
                            href={sanitizeExternalUrl(item.articleUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-[#171717] transition-colors"
                          >
                            <span>YouTube</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      ) : (
                        <a
                          href={sanitizeExternalUrl(item.articleUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
                            item.sourceType === 'adara'
                              ? 'text-[#00828b] hover:text-[#006168]'
                              : 'text-[#171717] hover:text-[#E5242B]'
                          }`}
                        >
                          <span>Baca Berita Selengkapnya</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* I. MITRA KOLABORASI KEBAIKAN */}
      <section className="py-16 sm:py-20 bg-neutral-50 border-t border-neutral-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
          <div className="max-w-2xl mx-auto text-center space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
              Jejaring Sinergi Komunitas &amp; Lembaga
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
              Mitra Kolaborasi Kebaikan
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Bersama masjid, lembaga pendidikan, media komunitas, dan mitra kebaikan yang terus
              membersamai gerakan kemanusiaan KPA Kota Tangerang.
            </p>
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-neutral-50 to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-neutral-50 to-transparent z-10"
            aria-hidden="true"
          />

          <div className="space-y-5 marquee-container">
            {/* Baris 1 */}
            <div className="overflow-hidden">
              <div className="animate-marquee-rtl gap-5">
                {[...PARTNER_TRACK_1, ...PARTNER_TRACK_1].map((partner, idx) => {
                  const isClone = idx >= PARTNER_TRACK_1.length;
                  return (
                    <div
                      key={`row1-${partner.name}-${idx}`}
                      aria-hidden={isClone}
                      className="w-56 sm:w-64 shrink-0 rounded-xl border border-neutral-200 bg-white p-3.5 flex flex-col gap-2.5"
                    >
                      <div
                        className={`h-24 sm:h-28 w-full rounded-lg overflow-hidden flex items-center justify-center p-2.5 ${partner.bgClass}`}
                      >
                        <img
                          src={partner.logoUrl}
                          alt={isClone ? '' : partner.name}
                          className="max-h-full max-w-full w-auto h-auto object-contain"
                          loading="lazy"
                        />
                      </div>
                      <p className="text-xs font-semibold text-[#171717] text-center truncate px-1">
                        {partner.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Baris 2 */}
            <div className="overflow-hidden">
              <div className="animate-marquee-rtl-row2 gap-5">
                {[...PARTNER_TRACK_2, ...PARTNER_TRACK_2].map((partner, idx) => {
                  const isClone = idx >= PARTNER_TRACK_2.length;
                  return (
                    <div
                      key={`row2-${partner.name}-${idx}`}
                      aria-hidden={isClone}
                      className="w-56 sm:w-64 shrink-0 rounded-xl border border-neutral-200 bg-white p-3.5 flex flex-col gap-2.5"
                    >
                      <div
                        className={`h-24 sm:h-28 w-full rounded-lg overflow-hidden flex items-center justify-center p-2.5 ${partner.bgClass}`}
                      >
                        <img
                          src={partner.logoUrl}
                          alt={isClone ? '' : partner.name}
                          className="max-h-full max-w-full w-auto h-auto object-contain"
                          loading="lazy"
                        />
                      </div>
                      <p className="text-xs font-semibold text-[#171717] text-center truncate px-1">
                        {partner.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* I2. TESTIMONI TOKOH */}
      <section
        className="relative py-16 sm:py-24 bg-[#171717] text-white border-t border-neutral-800 overflow-hidden"
        onMouseEnter={() => setIsTestimonialPaused(true)}
        onMouseLeave={() => setIsTestimonialPaused(false)}
        onFocus={() => setIsTestimonialPaused(true)}
        onBlur={() => setIsTestimonialPaused(false)}
        aria-label="Testimoni"
      >
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#009B50]/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#F9C928]/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <h2 className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Testimoni
          </h2>

          <div className="w-12 h-12 rounded-full bg-white/10 border border-white/15 flex items-center justify-center mx-auto">
            <Quote className="w-5 h-5 text-[#F9C928]" aria-hidden="true" />
          </div>

          <div className="relative grid" aria-live="polite">
            {TESTIMONIALS.map((item, idx) => {
              const isActive = idx === activeTestimonialIndex;
              return (
                <figure
                  key={item.author}
                  aria-hidden={!isActive}
                  className={`col-start-1 row-start-1 flex flex-col justify-center space-y-6 transition-all duration-700 ease-in-out ${
                    isActive
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  <blockquote className="text-lg sm:text-2xl font-medium text-neutral-100 leading-relaxed sm:leading-loose tracking-tight">
                    “{item.quote}”
                  </blockquote>

                  <div className="w-12 h-0.5 bg-[#009B50] mx-auto" aria-hidden="true" />

                  <figcaption className="space-y-1">
                    <p className="text-base sm:text-lg font-bold text-white">{item.author}</p>
                    <p className="text-xs sm:text-sm font-medium uppercase tracking-widest text-neutral-400">
                      {item.role}
                    </p>
                  </figcaption>
                </figure>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handlePrevTestimonial}
              aria-label="Testimoni sebelumnya"
              className="w-9 h-9 rounded-full border border-white/20 text-neutral-300 hover:text-white hover:border-[#F9C928] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Pilih testimoni">
              {TESTIMONIALS.map((item, idx) => {
                const isActive = idx === activeTestimonialIndex;
                return (
                  <button
                    key={`dot-${item.author}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Tampilkan testimoni ${idx + 1}: ${item.author}`}
                    onClick={() => setActiveTestimonialIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-7 bg-[#F9C928]' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNextTestimonial}
              aria-label="Testimoni berikutnya"
              className="w-9 h-9 rounded-full border border-white/20 text-neutral-300 hover:text-white hover:border-[#F9C928] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* J. CALL TO ACTION AKHIR */}
      <section className="py-16 sm:py-20 bg-white border-t border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
            Ajakan Berkolaborasi
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171717]">
            Palestina Membutuhkan Kecintaan Kita.
          </h2>
          <p className="text-base text-neutral-600 leading-relaxed max-w-2xl mx-auto">
            Jadilah bagian dari gerakan kebaikan. Bersama KPA, mari perluas jaringan,
            optimalkan gerak, dan mudahkan masyarakat membantu Palestina.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/bergabung')}
              className="px-6 py-3 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Jadi Relawan
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/program')}
              className="px-6 py-3 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-sm font-bold transition-colors cursor-pointer"
            >
              Lihat Program
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-md border border-[#009B50] text-[#009B50] hover:bg-[#009B50]/10 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi KPA</span>
            </a>
          </div>
        </div>
      </section>

      <NewsArticleModal article={selectedNews} onClose={() => setSelectedNews(null)} />
    </div>
  );
}
