import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Facebook,
  HandHeart,
  Instagram,
  MessageCircle,
  Network,
  Newspaper,
  Play,
} from 'lucide-react';
import type { NewsArticle, PublicSitePayload } from '../types.ts';
import { BsiLogo } from '../components/BsiLogo.tsx';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { NewsArticleModal } from '../components/NewsArticleModal.tsx';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';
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
];

const PARTNER_TRACK_1 = COLLABORATION_PARTNERS_ROW_1;
const PARTNER_TRACK_2 = COLLABORATION_PARTNERS_ROW_2;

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

  const recentActivities = activities.slice(0, 3);
  const galleryHighlights = [...documents]
    .filter((doc) => doc.category === 'Galeri Foto' || doc.category === 'Galeri Video')
    .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''))
    .slice(0, 6);
  const featuredNews = newsArticles.slice(0, 3);
  const igUrl = sanitizeExternalUrl(
    profile.instagramUrl || 'https://www.instagram.com/kpakotatangerang/'
  );
  const fbUrl = sanitizeExternalUrl(
    profile.facebookUrl || 'https://www.facebook.com/KPAKotaTangerang'
  );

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

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#F9C928]">
              Komunitas Pecinta Al Aqsha · Kota Tangerang
            </p>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.12] text-white">
              {profile.vision}
            </h1>

            <p className="text-base sm:text-lg text-neutral-200 leading-relaxed max-w-2xl">
              KPA Kota Tangerang hadir sebagai ruang kolaborasi, edukasi, dan gerakan
              kecintaan untuk memudahkan masyarakat berkontribusi nyata bagi Palestina.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/kontak')}
                className="px-6 py-3.5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Dukung Gerakan KPA</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/program')}
                className="px-6 py-3.5 rounded-md border border-white/30 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Lihat Program Kami
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/tentang')}
                className="px-4 py-3.5 text-sm font-semibold text-neutral-200 hover:text-[#F9C928] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                Kenali KPA
              </button>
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
                  Memperluas kolaborasi kebaikan dan sinergi dengan berbagai komunitas,
                  lembaga, mitra, dan masyarakat luas.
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
                  <button
                    type="button"
                    onClick={() => onNavigate('/adara')}
                    className="px-4 py-2 rounded-md border border-[#00A9B5] text-[#00828b] hover:bg-[#00A9B5]/10 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Kegiatan Adara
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
              Seluruh angka dihitung langsung dari data kegiatan, relawan, donatur, mitra,
              dan program yang tercatat di sistem admin.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 border-t border-neutral-800 pt-8">
            {[
              { label: 'Jumlah Kegiatan', value: stats.totalActivities, unit: 'Agenda' },
              { label: 'Jumlah Relawan', value: stats.totalVolunteers, unit: 'Personel' },
              { label: 'Jumlah Donatur', value: stats.totalDonors, unit: 'Tercatat' },
              { label: 'Jumlah Mitra', value: stats.totalPartners, unit: 'Kolaborator' },
              {
                label: 'Program Terlaksana',
                value: stats.totalProgramsCompleted,
                unit: 'Selesai/Tercapai',
              },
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
            <div className="bg-white rounded-xl border border-neutral-200 p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <BsiLogo />
                <div className="space-y-1">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                    Rekening Resmi Donasi KPA
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-sm font-bold text-[#171717]">
                      {profile.paymentInfo.bankName}
                    </span>
                    <span className="font-mono text-xl sm:text-2xl font-extrabold text-[#171717] tabular-nums tracking-tight">
                      {profile.paymentInfo.accountNumber}
                    </span>
                    <span className="text-sm font-semibold text-neutral-700">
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
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl border border-neutral-200 p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                    Program Strategis Berkelanjutan
                  </p>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#171717]">
                    {data.wakafOrbit.headline}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {data.wakafOrbit.subheadline}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/wakaf-orbit')}
                    className="px-5 py-2.5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Pelajari Sinergi Wakaf Orbit</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={sanitizeExternalUrl(profile.wakafOrbitUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-md border border-neutral-300 hover:border-[#171717] text-[#171717] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>Website Wakaf Orbit</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <figure className="sm:col-span-6 space-y-2">
                <MediaFrame
                  src="/assets/aistudio/Penyaluran_bantuan_HHR_Wakaf_Orbit_untuk_anak-anak_Palestina_di_pengungsian_Palestina_Yordania__2025_3_f354bb77.jpg"
                  alt="Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025"
                  className="w-full aspect-[4/3] rounded-xl border border-neutral-200"
                />
                <figcaption className="text-[11px] text-neutral-500 leading-snug">
                  Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl border border-neutral-200 p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                  Kegiatan Terbaru
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <figure className="space-y-1.5">
                    <MediaFrame
                      src="/assets/aistudio/Penyaluran_Winter_Relief__2-5_Desember_2026_a1adb3e5.jpg"
                      alt="Penyaluran Winter Relief, 2-5 Desember 2026"
                      className="w-full aspect-video rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-center"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Penyaluran Winter Relief, 2-5 Desember 2026
                    </figcaption>
                  </figure>
                  <figure className="space-y-1.5">
                    <MediaFrame
                      src="/assets/aistudio/Program_Tabungan_Qurban_BBQ_KPA_2027.jpg"
                      alt="Program Tabungan Qurban BBQ KPA 2027"
                      className="w-full aspect-[4/3] rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-[center_20%]"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Program Tabungan Qurban BBQ KPA 2027
                    </figcaption>
                  </figure>
                  <figure className="space-y-1.5">
                    <MediaFrame
                      src="/assets/aistudio/Penyaluran_Bantuan_Bencana_Aceh_Tamiang.jpg"
                      alt="Penyaluran Bantuan Bencana Aceh Tamiang"
                      className="w-full aspect-video rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-center"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Penyaluran Bantuan Bencana Aceh Tamiang
                    </figcaption>
                  </figure>
                  <figure className="space-y-1.5">
                    <MediaFrame
                      src="/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg"
                      alt="Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025"
                      className="w-full aspect-[4/3] rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-center"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025
                    </figcaption>
                  </figure>
                  <figure className="space-y-1.5">
                    <MediaFrame
                      src="/assets/aistudio/Delegasi_Indonesia_untuk_konferensi_internasional_Al_Quds_dan_Palestina__Istanbul__Turki__18-20_Mei_2024_ba59aff8.jpg"
                      alt="Delegasi Indonesia untuk konferensi internasional Al Quds dan Palestina, Istanbul, Turki, 18-20 Mei 2024"
                      className="w-full aspect-video rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-center"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Delegasi Indonesia untuk konferensi internasional Al Quds dan Palestina, Istanbul, Turki, 18-20 Mei 2024
                    </figcaption>
                  </figure>
                  <figure className="space-y-1.5">
                    <MediaFrame
                      src="/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg"
                      alt="Penyaluran Bagi-Bagi Qurban di Lebanon 2024"
                      className="w-full aspect-[4/3] rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-center"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Penyaluran Bagi-Bagi Qurban di Lebanon 2024
                    </figcaption>
                  </figure>
                  <figure className="space-y-1.5">
                    <MediaFrame
                      src="/assets/aistudio/Aksi_Solidaritas_Palestina_8_Januari_2024.jpg"
                      alt="Membawa rombongan masyarakat Tangerang pada Aksi Solidaritas Palestina, 8 Januari 2024"
                      className="w-full aspect-[4/3] rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-center"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Membawa rombongan masyarakat Tangerang pada Aksi Solidaritas Palestina, 8 Januari 2024
                    </figcaption>
                  </figure>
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

      {/* G. JEJAK VISUAL & DOKUMENTASI KPA */}
      <section className="py-16 sm:py-20 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                Dokumentasi & Media Sosial Resmi
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
                Jejak Visual KPA Kota Tangerang
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Instagram className="w-4 h-4" />
                <span>Follow Instagram KPA</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-md border border-neutral-300 bg-white hover:border-[#171717] text-[#171717] text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Facebook className="w-4 h-4" />
                <span>Fanpage Facebook KPA</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/dokumentasi')}
                className="px-4 py-2.5 rounded-md border border-neutral-300 bg-white hover:bg-neutral-100 text-[#171717] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Pusat Dokumentasi
              </button>
            </div>
          </div>

          {galleryHighlights.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {galleryHighlights.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onNavigate('/dokumentasi')}
                  className="group text-left bg-white rounded-xl border border-neutral-200 overflow-hidden flex flex-col justify-between hover:border-[#171717] transition-colors cursor-pointer"
                >
                  <MediaFrame
                    src={doc.thumbnailUrl || doc.fileUrl}
                    alt={doc.title}
                    className="aspect-[16/10] w-full"
                    imgClassName="w-full h-full object-cover object-[center_25%]"
                  />
                  <div className="p-5 space-y-2">
                    <p className="text-xs text-neutral-500">
                      <span className="font-semibold text-[#171717]">{doc.subCategory}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatDateId(doc.uploadedAt)}</span>
                    </p>
                    <h3 className="text-base font-bold text-[#171717] leading-snug line-clamp-2 group-hover:text-[#E5242B] transition-colors">
                      {doc.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                      {doc.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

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
