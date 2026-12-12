import { ArrowRight, ExternalLink, Landmark, Layers } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';
import { sanitizeExternalUrl } from '../lib/format.ts';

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
                <ProgramCoordinatorCard key={pj.id} item={pj} index={idx} messageMode="consult" />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
