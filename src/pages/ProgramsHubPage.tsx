import type { PublicSitePayload } from '../types.ts';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';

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

      {/* Direktori PJ Program KPA & Kontak WhatsApp */}
      {data.programCoordinators && data.programCoordinators.length > 0 && (
        <section className="py-14 sm:py-16 bg-neutral-50">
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
