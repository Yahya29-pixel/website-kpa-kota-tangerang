import { ArrowRight, ExternalLink, HandHeart, Landmark, Layers, MessageCircle, Users } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { buildWhatsAppUrl, sanitizeExternalUrl } from '../lib/format.ts';

interface ProgramsHubPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function ProgramsHubPage({ data, onNavigate }: ProgramsHubPageProps) {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Ekosistem Gerakan KPA Kota Tangerang
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Program & Inisiatif Kemanusiaan
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Setiap program dirancang untuk mewujudkan misi: {data.profile.vision}
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1: Fundraising KPA */}
          <div className="rounded-2xl border border-neutral-200 overflow-hidden bg-white flex flex-col justify-between">
            <div>
              <MediaFrame
                src="/src/assets/images/success_story_impact_1796451599292.jpg"
                alt="Program Fundraising KPA"
                className="h-56 w-full"
              />
              <div className="p-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#009B50]">
                  <HandHeart className="w-4 h-4" />
                  <span>Penghimpunan Amanah Publik</span>
                </div>
                <h2 className="text-2xl font-bold text-[#171717]">
                  Program Fundraising KPA
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Penggalangan dana bantuan kemanusiaan darurat, pangan, medis, Orang Tua
                  Asuh (OTA HAQ & OTA DYP), hingga infrastruktur air bersih dengan
                  progres yang dapat dipantau transparan.
                </p>
              </div>
            </div>
            <div className="px-7 pb-7">
              <button
                type="button"
                onClick={() => onNavigate('/fundraising')}
                className="px-5 py-2.5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Buka Halaman Fundraising</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Sinergi Wakaf Orbit */}
          <div className="rounded-2xl border border-neutral-200 overflow-hidden bg-white flex flex-col justify-between">
            <div>
              <MediaFrame
                src={data.wakafOrbit.heroImage}
                alt="Sinergi Wakaf Orbit KPA"
                className="h-56 w-full"
              />
              <div className="p-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#E5242B]">
                  <Landmark className="w-4 h-4" />
                  <span>Wakaf Produktif Berkelanjutan</span>
                </div>
                <h2 className="text-2xl font-bold text-[#171717]">
                  {data.wakafOrbit.headline}
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {data.wakafOrbit.subheadline}
                </p>
              </div>
            </div>
            <div className="px-7 pb-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/wakaf-orbit')}
                className="px-5 py-2.5 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Pelajari Sinergi Wakaf Orbit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={sanitizeExternalUrl(data.profile.wakafOrbitUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-md border border-neutral-300 hover:border-[#171717] text-[#171717] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>Website Wakaf Orbit</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Card 3: Kolaborasi Adara */}
          <div className="rounded-2xl border border-[#00A9B5]/35 overflow-hidden bg-white flex flex-col justify-between">
            <div>
              <div className="h-56 w-full bg-[#00A9B5]/10 flex items-center justify-center p-8">
                <img
                  src="/assets/aistudio/Adara_Logo-01_702d103f.png"
                  alt="Logo Adara"
                  className="max-h-20 w-auto object-contain"
                />
              </div>
              <div className="p-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#00828b]">
                  <Layers className="w-4 h-4" />
                  <span>Mitra Kemanusiaan Strategis</span>
                </div>
                <h2 className="text-2xl font-bold text-[#171717]">
                  Kegiatan & Kolaborasi Adara
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Sinergi program perlindungan anak dan keluarga Palestina bersama jaringan
                  komunitas Adara Relief International.
                </p>
              </div>
            </div>
            <div className="px-7 pb-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/adara')}
                className="px-5 py-2.5 rounded-md bg-[#00A9B5] hover:bg-[#008f9a] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Lihat Kegiatan Adara</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={sanitizeExternalUrl(data.profile.adaraWebsiteUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-md border border-[#00A9B5] text-[#00828b] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>Website Adara</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Card 4: Pembinaan Relawan & Edukasi Komunitas */}
          <div className="rounded-2xl border border-neutral-200 overflow-hidden bg-white flex flex-col justify-between">
            <div>
              <MediaFrame
                src="/src/assets/images/program_ota_alquran_1796451599790.jpg"
                alt="Edukasi dan Relawan KPA"
                className="h-56 w-full"
              />
              <div className="p-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#009B50]">
                  <Users className="w-4 h-4" />
                  <span>Pemberdayaan Masyarakat</span>
                </div>
                <h2 className="text-2xl font-bold text-[#171717]">
                  Edukasi Publik & Duta KPA
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Program KR, BBQ, Ruwad, Milad KPA, hingga rekrutmen Duta KPA untuk
                  memperluas edukasi sejarah Masjid Al-Aqsha di tengah masyarakat Tangerang.
                </p>
              </div>
            </div>
            <div className="px-7 pb-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/kegiatan')}
                className="px-5 py-2.5 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Jelajahi Agenda Kegiatan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/bergabung')}
                className="px-4 py-2.5 rounded-md border border-neutral-300 text-[#171717] text-xs font-semibold cursor-pointer"
              >
                Jadi Relawan / Duta KPA
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Direktori PJ Program KPA & Kontak WhatsApp */}
      {data.programCoordinators && data.programCoordinators.length > 0 && (
        <section className="py-14 sm:py-16 bg-neutral-50 border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                  Terhubung Langsung Dengan Pengelola
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
                  Program KPA Kota Tangerang
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/tentang')}
                className="text-xs font-semibold text-[#171717] hover:text-[#009B50] underline underline-offset-4 cursor-pointer w-fit"
              >
                Lihat Struktur Pengurus BPH & Divisi
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.programCoordinators.map((pj, idx) => (
                <article
                  key={pj.id}
                  className="bg-white rounded-xl border border-neutral-200 p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#E5242B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-neutral-500">{pj.categoryTag}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#171717]">{pj.programName}</h3>
                    {pj.description && (
                      <p className="text-xs text-neutral-600 leading-relaxed">{pj.description}</p>
                    )}
                    {pj.id === 'pj-1' && (
                      <figure className="pt-2 space-y-1.5">
                        <MediaFrame
                          src="/assets/aistudio/Cover_program_DYP_2_98dbc711.jpg"
                          alt="Program DYP (Dekap Yatim Palestina)"
                          className="w-full aspect-video rounded-lg border border-neutral-200"
                          imgClassName="w-full h-full object-cover object-center"
                        />
                      </figure>
                    )}
                    {pj.id === 'pj-3' && (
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
                    {pj.id === 'pj-12' && (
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

                  <div className="pt-3 border-t border-neutral-100 space-y-2">
                    {pj.contacts.map((c) => (
                      <div
                        key={`${pj.id}-${c.name}`}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <p className="font-semibold text-[#171717] truncate min-w-0">{c.name}</p>
                        {c.whatsapp && (
                          <a
                            href={buildWhatsAppUrl(
                              c.whatsapp,
                              `Assalamu'alaikum ${c.name}, saya ingin berkonsultasi mengenai program "${pj.programName}" KPA Kota Tangerang.`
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
          </div>
        </section>
      )}
    </div>
  );
}
