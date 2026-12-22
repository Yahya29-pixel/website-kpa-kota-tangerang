import { useEffect, useState } from 'react';
import { Award as AwardIcon, CheckCircle2, ShieldCheck, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { OrgMember, PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';
import { LogoPhilosophySection } from '../components/LogoPhilosophySection.tsx';

const KPA_SYSTEM_IMAGE_URL = '/assets/aistudio/KPA_SYSTEM_7d1da4ac.jpg';
const ZOOM_WIDTH_CLASSES = ['w-full', 'w-[140%]', 'w-[185%]', 'w-[230%]'] as const;
const ZOOM_PERCENT_LABELS = ['100%', '140%', '185%', '230%'] as const;

interface AboutPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function AboutPage({ data, onNavigate }: AboutPageProps) {
  const { profile, orgMembers, programCoordinators = [], awards } = data;
  const [kpaSystemOpen, setKpaSystemOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(0);

  useEffect(() => {
    if (!kpaSystemOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setKpaSystemOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [kpaSystemOpen]);

  const openKpaSystem = () => {
    setZoomLevel(0);
    setKpaSystemOpen(true);
  };

  const topLeaders = orgMembers.filter((m) => !m.parentId);
  const getChildren = (parentId: string): OrgMember[] =>
    orgMembers.filter((m) => m.parentId === parentId);

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="bg-[#171717] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Profil, Visi, Misi & Struktur Organisasi
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-4xl leading-tight">
            {profile.name}
          </h1>
          <div className="pt-4 border-t border-neutral-800 max-w-3xl">
            <p className="text-xs uppercase tracking-widest text-neutral-400 mb-2">
              Misi Resmi KPA
            </p>
            <p className="text-xl sm:text-2xl font-bold text-[#F9C928]">
              “{profile.vision}”
            </p>
          </div>
        </div>
      </section>

      {/* Sejarah & Profil Organisasi */}
      <section className="py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
              Sejarah & Jati Diri KPA Kota Tangerang
            </h2>
            <p className="text-base text-neutral-700 leading-relaxed">
              {profile.aboutSummary}
            </p>
            <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Catatan Sejarah Organisasi
              </p>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                {profile.history}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl border border-neutral-200 space-y-4">
              <h3 className="text-lg font-bold text-[#171717]">Tujuan Organisasi</h3>
              <ul className="space-y-3">
                {profile.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-[#009B50] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Sekretariat Resmi
              </p>
              <p className="text-sm font-medium text-[#171717] leading-relaxed">
                {profile.secretariatAddress}
              </p>
              <p className="text-xs text-neutral-500 pt-1">
                WhatsApp: {profile.whatsappNumber} · Email: {profile.email}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-white border border-neutral-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Alur Kerja · KPA&apos;s System
                </p>
                <button
                  type="button"
                  onClick={openKpaSystem}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009B50] hover:text-[#007a3f] cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Perbesar</span>
                </button>
              </div>
              <button
                type="button"
                onClick={openKpaSystem}
                aria-label="Perbesar gambar Alur Kerja KPA's System"
                className="group relative block w-full rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]"
              >
                <img
                  src={KPA_SYSTEM_IMAGE_URL}
                  alt="Alur Kerja KPA's System — Bersama, Bergerak untuk Palestina"
                  className="w-full h-auto object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                />
                <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#171717]/85 text-white text-[11px] font-medium opacity-95 group-hover:opacity-100">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Klik untuk perbesar</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filosofi Logo KPA Kota Tangerang */}
      <LogoPhilosophySection surfaceClass="bg-neutral-50 border-b border-neutral-200" />

      {/* Misi & Nilai Organisasi */}
      <section className="py-16 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Misi Strategis
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                Misi KPA Kota Tangerang
              </h2>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile.mission.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2"
                >
                  <span className="font-mono text-xs font-semibold text-[#E5242B]">
                    0{idx + 1}
                  </span>
                  <p className="text-sm text-neutral-700 leading-relaxed">{m}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-10 border-t border-neutral-200">
            <div className="mb-8">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                Nilai-Nilai Utama
              </p>
              <h2 className="text-2xl font-bold text-[#171717] mt-1">
                Prinsip Kerja Pengurus & Relawan
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {profile.values.map((val, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-xl bg-white border border-neutral-200 space-y-2"
                >
                  <ShieldCheck className="w-5 h-5 text-[#009B50]" />
                  <h3 className="text-base font-bold text-[#171717]">{val.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Struktur Kepengurusan (Modern Organizational Chart) */}
      <section className="py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Struktur Kepengurusan
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                BPH & Divisi Pengurus KPA Kota Tangerang
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/bergabung')}
              className="px-4 py-2 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold cursor-pointer whitespace-nowrap w-fit"
            >
              Bergabung Menjadi Penggerak
            </button>
          </div>

          {/* Interactive Modern Org Chart Tree */}
          <div className="p-6 sm:p-10 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-8">
            {topLeaders.map((leader) => {
              const directReports = getChildren(leader.id);
              return (
                <div key={leader.id} className="flex flex-col items-center">
                  {/* Top Node */}
                  <div className="w-full max-w-md bg-white rounded-xl border border-[#171717] p-5 shadow-sm text-center space-y-3">
                    {leader.photoUrl && (
                      <div className="w-24 aspect-[3/4] mx-auto rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
                        <img
                          src={leader.photoUrl}
                          alt={leader.name}
                          className="w-full h-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-semibold text-[#009B50]">{leader.division}</p>
                      <h3 className="text-base font-bold text-[#171717]">
                        {leader.name}
                      </h3>
                      <p className="text-xs text-neutral-600">{leader.roleTitle}</p>
                    </div>
                  </div>

                  {directReports.length > 0 && (
                    <>
                      <div className="w-px h-8 bg-neutral-300" aria-hidden="true" />
                      <div className="w-full border-t border-neutral-300 pt-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                          {directReports.map((node) => {
                            const subUnits = getChildren(node.id);
                            return (
                              <div key={node.id} className="space-y-4">
                                <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-2.5">
                                  {node.photoUrl && (
                                    <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
                                      <img
                                        src={node.photoUrl}
                                        alt={node.name}
                                        className="w-full h-full object-cover object-top"
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>
                                  )}
                                  <div className="flex items-center justify-between text-xs text-neutral-500">
                                    <span className="font-semibold text-[#171717]">
                                      {node.division}
                                    </span>
                                  </div>
                                  <h4 className="text-sm font-bold text-[#171717]">
                                    {node.name}
                                  </h4>
                                  <p className="text-xs font-medium text-[#009B50]">
                                    {node.roleTitle}
                                  </p>
                                  <p className="text-xs text-neutral-600 leading-relaxed">
                                    {node.bio}
                                  </p>
                                </div>

                                {subUnits.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className="ml-4 pl-3.5 border-l border-neutral-300"
                                  >
                                    <div className="bg-white rounded-xl border border-neutral-200 p-4 flex items-center gap-3.5">
                                      {sub.photoUrl && (
                                        <div className="w-16 aspect-[3/4] shrink-0 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
                                          <img
                                            src={sub.photoUrl}
                                            alt={sub.name}
                                            className="w-full h-full object-cover object-top"
                                            referrerPolicy="no-referrer"
                                          />
                                        </div>
                                      )}
                                      <div className="min-w-0 space-y-1">
                                        <p className="text-[11px] font-semibold text-neutral-500">
                                          {sub.roleTitle}
                                        </p>
                                        <h5 className="text-sm font-bold text-[#171717] leading-snug">
                                          {sub.name}
                                        </h5>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Penanggung Jawab (PJ) Program KPA & Kontak WhatsApp */}
      {programCoordinators.length > 0 && (
        <section className="py-16 bg-neutral-50 border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                  Narahubung Program Resmi
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                  Program KPA Kota Tangerang
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/kontak')}
                className="px-4 py-2 rounded-md border border-neutral-300 bg-white hover:border-[#171717] text-[#171717] text-xs font-semibold cursor-pointer whitespace-nowrap w-fit"
              >
                Buka Pusat Kontak & Formulir WA
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {programCoordinators.map((item, idx) => (
                <ProgramCoordinatorCard key={item.id} item={item} index={idx} messageMode="info" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Penghargaan & Pencapaian */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
              Penghargaan & Pencapaian
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Apresiasi atas Gerakan Kemanusiaan
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              awards.length > 2 ? 'lg:grid-cols-3' : ''
            } gap-6`}
          >
            {awards.map((award) => (
              <div
                key={award.id}
                className="rounded-xl border border-neutral-200 overflow-hidden flex flex-col bg-white"
              >
                <MediaFrame
                  src={award.imageUrl}
                  alt={award.title}
                  className="w-full aspect-[4/3] border-b border-neutral-100 bg-neutral-50 shrink-0"
                  imgClassName={
                    award.isDummy
                      ? 'w-full h-full object-cover'
                      : 'w-full h-full object-contain bg-white'
                  }
                />
                <div className="p-6 space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                    <AwardIcon className="w-3.5 h-3.5 text-[#F9C928] shrink-0" />
                    <span>{award.issuer}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{award.year}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#171717]">{award.title}</h3>
                  {award.description && award.description !== award.title && (
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {award.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal KPA's System */}
      {kpaSystemOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kpa-system-modal-title"
          onClick={() => setKpaSystemOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-neutral-200 max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3.5 border-b border-neutral-200 flex items-center justify-between gap-3 bg-white shrink-0">
              <h3
                id="kpa-system-modal-title"
                className="text-sm sm:text-base font-bold text-[#171717] truncate"
              >
                Alur Kerja · KPA&apos;s System
              </h3>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0, z - 1))}
                  disabled={zoomLevel === 0}
                  aria-label="Perkecil gambar"
                  className="w-8 h-8 rounded-md border border-neutral-200 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed text-[#171717] flex items-center justify-center cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-semibold text-neutral-700 w-11 text-center tabular-nums">
                  {ZOOM_PERCENT_LABELS[zoomLevel]}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setZoomLevel((z) => Math.min(ZOOM_WIDTH_CLASSES.length - 1, z + 1))
                  }
                  disabled={zoomLevel === ZOOM_WIDTH_CLASSES.length - 1}
                  aria-label="Perbesar gambar"
                  className="w-8 h-8 rounded-md border border-neutral-200 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed text-[#171717] flex items-center justify-center cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setKpaSystemOpen(false)}
                  aria-label="Tutup tampilan gambar"
                  className="ml-1 w-8 h-8 rounded-full border border-neutral-200 hover:bg-neutral-100 text-neutral-700 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-neutral-100 p-3 sm:p-5">
              <div className={`${ZOOM_WIDTH_CLASSES[zoomLevel]} mx-auto max-w-none transition-all duration-200`}>
                <img
                  src={KPA_SYSTEM_IMAGE_URL}
                  alt="Alur Kerja KPA's System — Bersama, Bergerak untuk Palestina"
                  onClick={() =>
                    setZoomLevel((z) =>
                      z >= ZOOM_WIDTH_CLASSES.length - 1 ? 0 : z + 1
                    )
                  }
                  className={`w-full h-auto block rounded-lg shadow-sm bg-white ${
                    zoomLevel >= ZOOM_WIDTH_CLASSES.length - 1
                      ? 'cursor-zoom-out'
                      : 'cursor-zoom-in'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
