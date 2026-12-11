import {
  ArrowRight,
  Compass,
  ExternalLink,
  Facebook,
  HandHeart,
  Instagram,
  MessageCircle,
  Network,
  Newspaper,
} from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import {
  buildWhatsAppUrl,
  formatDateId,
  formatRupiah,
  sanitizeExternalUrl,
} from '../lib/format.ts';

interface HomePageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function HomePage({ data, onNavigate }: HomePageProps) {
  const {
    profile,
    programCoordinators = [],
    fundraisingPrograms,
    activities,
    documents = [],
    newsArticles = [],
    stats,
  } = data;

  const waUrl = buildWhatsAppUrl(
    profile.whatsappNumber,
    'Halo Admin KPA Kota Tangerang, saya ingin mengetahui informasi lebih lanjut tentang program KPA.'
  );

  const featuredPrograms = fundraisingPrograms.slice(0, 3);
  const recentActivities = activities.slice(0, 3);
  const galleryHighlights = documents
    .filter((doc) => doc.category === 'Galeri Foto' || doc.category === 'Galeri Video')
    .slice(0, 3);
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
                onClick={() => onNavigate('/fundraising')}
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

      {/* D. PROGRAM UNGGULAN & FUNDRAISING */}
      <section className="py-16 sm:py-20 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Program Unggulan KPA
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
                Salurkan Kecintaan Melalui Program Terverifikasi
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/fundraising')}
              className="text-sm font-semibold text-[#171717] hover:text-[#009B50] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Lihat Semua Fundraising</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredPrograms.map((program) => {
              const pct = Math.min(
                100,
                Math.round((program.collectedAmount / Math.max(1, program.targetAmount)) * 100)
              );
              return (
                <article
                  key={program.id}
                  className="bg-white rounded-xl border border-neutral-200 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <MediaFrame
                      src={program.coverImage}
                      alt={program.title}
                      className="h-52 w-full"
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <span>{program.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            program.status === 'Tercapai'
                              ? 'text-[#009B50] font-semibold'
                              : 'text-[#171717] font-semibold'
                          }
                        >
                          {program.status}
                        </span>
                        {program.isDummy && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-neutral-400">Preview</span>
                          </>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-[#171717] leading-snug">
                        {program.title}
                      </h3>

                      <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">
                        {program.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-500">Terkumpul</span>
                        <span className="font-mono font-semibold text-[#171717] tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#009B50] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-neutral-600 tabular-nums">
                        <span className="font-semibold text-[#171717]">
                          {formatRupiah(program.collectedAmount)}
                        </span>
                        <span>Target {formatRupiah(program.targetAmount)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate(`/fundraising/${program.slug}`)}
                      className="w-full py-2.5 px-4 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Selengkapnya & Dukung
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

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
                      src="/assets/aistudio/Penyaluran_Bantuan_Bencana_Aceh_Tamiang.jpg"
                      alt="Penyaluran Bantuan Bencana Aceh Tamiang"
                      className="w-full aspect-video rounded-xl border border-neutral-200"
                      imgClassName="w-full h-full object-cover object-center"
                    />
                    <figcaption className="text-[11px] text-neutral-500 leading-snug">
                      Penyaluran Bantuan Bencana Aceh Tamiang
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

          {programCoordinators.length > 0 && (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {programCoordinators.map((item, idx) => (
                <article
                  key={item.id}
                  className="bg-white rounded-xl border border-neutral-200 p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span className="font-mono font-semibold text-[#E5242B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-[#009B50]">{item.categoryTag}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#171717]">{item.programName}</h3>
                    {item.description && (
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    {item.id === 'pj-1' && (
                      <figure className="pt-2 space-y-1.5">
                        <MediaFrame
                          src="/assets/aistudio/Cover_program_DYP_2_98dbc711.jpg"
                          alt="Program DYP (Dekap Yatim Palestina)"
                          className="w-full aspect-video rounded-lg border border-neutral-200"
                          imgClassName="w-full h-full object-cover object-center"
                        />
                      </figure>
                    )}
                    {item.id === 'pj-3' && (
                      <figure className="pt-2 space-y-1.5">
                        <MediaFrame
                          src="/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg"
                          alt="Penyaluran Bagi-Bagi Qurban di Lebanon 2024"
                          className="w-full aspect-square rounded-lg border border-neutral-200"
                          imgClassName="w-full h-full object-cover object-top"
                        />
                        <figcaption className="text-[11px] text-neutral-500 leading-snug">
                          Penyaluran Bagi-Bagi Qurban di Lebanon 2024
                        </figcaption>
                      </figure>
                    )}
                    {item.id === 'pj-12' && (
                      <figure className="pt-2 space-y-1.5">
                        <MediaFrame
                          src="/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg"
                          alt="Workshop Jurnalistik KPA"
                          className="w-full aspect-[2/1] rounded-lg border border-neutral-200"
                          imgClassName="w-full h-full object-cover object-center"
                        />
                        <figcaption className="text-[11px] text-neutral-500 leading-snug">
                          Workshop Jurnalistik KPA
                        </figcaption>
                      </figure>
                    )}
                  </div>

                  <div className="pt-3 border-t border-neutral-200 space-y-2">
                    {item.contacts.map((c) => (
                      <div
                        key={`${item.id}-${c.name}`}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <p className="font-semibold text-[#171717] truncate min-w-0">{c.name}</p>
                        {c.whatsapp && (
                          <a
                            href={buildWhatsAppUrl(
                              c.whatsapp,
                              `Assalamu'alaikum ${c.name}, saya ingin mengetahui informasi program "${item.programName}" KPA Kota Tangerang.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Chat WA</span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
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
              {featuredNews.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#171717] transition-colors"
                >
                  <div>
                    <MediaFrame
                      src={item.coverImage}
                      alt={item.title}
                      accent={item.sourceType === 'adara' ? 'adara' : 'kpa'}
                      className="aspect-[16/10] w-full"
                    />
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
                      <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-5 pt-3 border-t border-neutral-100">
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
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* H. CALL TO ACTION AKHIR */}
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
              onClick={() => onNavigate('/fundraising')}
              className="px-6 py-3 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-sm font-bold transition-colors cursor-pointer"
            >
              Dukung Program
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
    </div>
  );
}
