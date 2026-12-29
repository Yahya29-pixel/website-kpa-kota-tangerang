import { useEffect, useState } from 'react';
import { Award as AwardIcon, CheckCircle2, ShieldCheck, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { OrgMember, PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';
import { LogoPhilosophySection } from '../components/LogoPhilosophySection.tsx';
import { useLanguage } from '../lib/i18n.tsx';

const KPA_SYSTEM_IMAGE_URL = '/assets/aistudio/KPA_SYSTEM_7d1da4ac.jpg';
const ZOOM_WIDTH_CLASSES = ['w-full', 'w-[140%]', 'w-[185%]', 'w-[230%]'] as const;
const ZOOM_PERCENT_LABELS = ['100%', '140%', '185%', '230%'] as const;

interface AboutPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function AboutPage({ data, onNavigate }: AboutPageProps) {
  const { lang, tx } = useLanguage();
  const { profile, orgMembers, programCoordinators = [], awards } = data;
  const [kpaSystemOpen, setKpaSystemOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(0);

  const l = {
    eyebrow: {
      id: 'Profil, Visi, Misi & Struktur Organisasi',
      en: 'Profile, Vision, Mission & Organizational Structure',
      ar: 'الملف التعريفي والرؤية والرسالة والهيكل التنظيمي',
    },
    missionOfficial: { id: 'Misi Resmi KPA', en: 'Official KPA Mission', ar: 'رسالة KPA الرسمية' },
    historyTitle: {
      id: 'Sejarah & Jati Diri KPA Kota Tangerang',
      en: 'History & Identity of KPA Kota Tangerang',
      ar: 'تاريخ وهوية مجتمع KPA مدينة تانغيرانغ',
    },
    historyBox: {
      id: 'Catatan Sejarah Organisasi',
      en: 'Organizational History Notes',
      ar: 'السجل التاريخي للمؤسسة',
    },
    objectives: { id: 'Tujuan Organisasi', en: 'Organizational Objectives', ar: 'أهداف المؤسسة' },
    secretariat: { id: 'Sekretariat Resmi', en: 'Official Secretariat', ar: 'الأمانة العامة الرسمية' },
    workflowTitle: {
      id: "Alur Kerja · KPA's System",
      en: "Workflow · KPA's System",
      ar: 'منهجية العمل · نظام KPA',
    },
    workflowAlt: {
      id: "Alur Kerja KPA's System — Bersama, Bergerak untuk Palestina",
      en: "KPA's System Workflow — Together, Moving for Palestine",
      ar: 'منهجية عمل نظام KPA — معًا نتحرك لأجل فلسطين',
    },
    zoom: { id: 'Perbesar', en: 'Zoom In', ar: 'تكبير' },
    zoomOutAria: { id: 'Perkecil gambar', en: 'Zoom out image', ar: 'تصغير الصورة' },
    zoomInAria: { id: 'Perbesar gambar', en: 'Zoom in image', ar: 'تكبير الصورة' },
    clickToZoom: { id: 'Klik untuk perbesar', en: 'Click to zoom', ar: 'اضغط للتكبير' },
    closeImgAria: { id: 'Tutup tampilan gambar', en: 'Close image view', ar: 'إغلاق الصورة' },
    strategicMission: { id: 'Misi Strategis', en: 'Strategic Mission', ar: 'الرسالة الاستراتيجية' },
    missionHeading: {
      id: 'Misi KPA Kota Tangerang',
      en: 'Mission of KPA Kota Tangerang',
      ar: 'مهام مجتمع KPA تانغيرانغ',
    },
    valuesEyebrow: { id: 'Nilai-Nilai Utama', en: 'Core Values', ar: 'القيم الجوهرية' },
    valuesHeading: {
      id: 'Prinsip Kerja Pengurus & Relawan',
      en: 'Working Principles of Board & Volunteers',
      ar: 'مبادئ عمل الإدارة والمتطوعين',
    },
    structEyebrow: {
      id: 'Struktur Kepengurusan',
      en: 'Organizational Structure',
      ar: 'الهيكل الإداري',
    },
    structHeading: {
      id: 'BPH & Divisi Pengurus KPA Kota Tangerang',
      en: 'Executive Board & Divisions of KPA Kota Tangerang',
      ar: 'الهيئة التنفيذية وأقسام إدارة KPA مدينة تانغيرانغ',
    },
    joinCta: {
      id: 'Bergabung Menjadi Penggerak',
      en: 'Join as a Movement Volunteer',
      ar: 'انضم كفاعل في المسيرة',
    },
    pjEyebrow: {
      id: 'Narahubung Program Resmi',
      en: 'Official Program Contacts',
      ar: 'منسقات البرامج الرسمية',
    },
    pjHeading: {
      id: 'Program KPA Kota Tangerang',
      en: 'KPA Kota Tangerang Programs',
      ar: 'برامج مجتمع KPA تانغيرانغ',
    },
    contactBtn: {
      id: 'Buka Pusat Kontak & Formulir WA',
      en: 'Open Contact Center & WA Form',
      ar: 'فتح مركز التواصل ونموذج واتساب',
    },
    awardsEyebrow: {
      id: 'Penghargaan & Pencapaian',
      en: 'Awards & Achievements',
      ar: 'التكريمات والإنجازات',
    },
    awardsHeading: {
      id: 'Apresiasi atas Gerakan Kemanusiaan',
      en: 'Recognition for Humanitarian Action',
      ar: 'تقدير للجهود الإنسانية',
    },
  };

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
            {l.eyebrow[lang]}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-4xl leading-tight">
            {tx(profile.name)}
          </h1>
          <div className="pt-4 border-t border-neutral-800 max-w-3xl">
            <p className="text-xs uppercase tracking-widest text-neutral-400 mb-2">
              {l.missionOfficial[lang]}
            </p>
            <p className="text-xl sm:text-2xl font-bold text-[#F9C928]">
              “{tx(profile.vision)}”
            </p>
          </div>
        </div>
      </section>

      {/* Sejarah & Profil Organisasi */}
      <section className="py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
              {l.historyTitle[lang]}
            </h2>
            <p className="text-base text-neutral-700 leading-relaxed">
              {tx(profile.aboutSummary)}
            </p>
            <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {l.historyBox[lang]}
              </p>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                {tx(profile.history)}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl border border-neutral-200 space-y-4">
              <h3 className="text-lg font-bold text-[#171717]">{l.objectives[lang]}</h3>
              <ul className="space-y-3">
                {profile.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-[#009B50] shrink-0 mt-0.5" />
                    <span>{tx(obj)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {l.secretariat[lang]}
              </p>
              <p className="text-sm font-medium text-[#171717] leading-relaxed">
                {profile.secretariatAddress}
              </p>
              <p className="text-xs text-neutral-500 pt-1">
                WhatsApp: <span dir="ltr" className="font-mono">{profile.whatsappNumber}</span> · Email:{' '}
                <span dir="ltr" className="font-mono">{profile.email}</span>
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-white border border-neutral-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  {l.workflowTitle[lang]}
                </p>
                <button
                  type="button"
                  onClick={openKpaSystem}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009B50] hover:text-[#007a3f] cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{l.zoom[lang]}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={openKpaSystem}
                aria-label={l.workflowAlt[lang]}
                className="group relative block w-full rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]"
              >
                <img
                  src={KPA_SYSTEM_IMAGE_URL}
                  alt={l.workflowAlt[lang]}
                  className="w-full h-auto object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                />
                <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#171717]/85 text-white text-[11px] font-medium opacity-95 group-hover:opacity-100">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{l.clickToZoom[lang]}</span>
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
                {l.strategicMission[lang]}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                {l.missionHeading[lang]}
              </h2>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile.mission.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2"
                >
                  <span className="font-mono text-xs font-semibold text-[#E5242B]" dir="ltr">
                    0{idx + 1}
                  </span>
                  <p className="text-sm text-neutral-700 leading-relaxed">{tx(m)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-10 border-t border-neutral-200">
            <div className="mb-8">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                {l.valuesEyebrow[lang]}
              </p>
              <h2 className="text-2xl font-bold text-[#171717] mt-1">
                {l.valuesHeading[lang]}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {profile.values.map((val, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-xl bg-white border border-neutral-200 space-y-2"
                >
                  <ShieldCheck className="w-5 h-5 text-[#009B50]" />
                  <h3 className="text-base font-bold text-[#171717]">{tx(val.title)}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {tx(val.description)}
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
                {l.structEyebrow[lang]}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                {l.structHeading[lang]}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/bergabung')}
              className="px-4 py-2 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold cursor-pointer whitespace-nowrap w-fit"
            >
              {l.joinCta[lang]}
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
                          alt={`${leader.name} — ${tx(leader.roleTitle)}`}
                          className="w-full h-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-semibold text-[#009B50]">{tx(leader.division)}</p>
                      <h3 className="text-base font-bold text-[#171717]">
                        {leader.name}
                      </h3>
                      <p className="text-xs text-neutral-600">{tx(leader.roleTitle)}</p>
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
                                        alt={`${node.name} — ${tx(node.roleTitle)}`}
                                        className="w-full h-full object-cover object-top"
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>
                                  )}
                                  <div className="flex items-center justify-between text-xs text-neutral-500">
                                    <span className="font-semibold text-[#171717]">
                                      {tx(node.division)}
                                    </span>
                                  </div>
                                  <h4 className="text-sm font-bold text-[#171717]">
                                    {node.name}
                                  </h4>
                                  <p className="text-xs font-medium text-[#009B50]">
                                    {tx(node.roleTitle)}
                                  </p>
                                  <p className="text-xs text-neutral-600 leading-relaxed">
                                    {tx(node.bio)}
                                  </p>
                                </div>

                                {subUnits.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className={
                                      lang === 'ar'
                                        ? 'mr-4 pr-3.5 border-r border-neutral-300'
                                        : 'ml-4 pl-3.5 border-l border-neutral-300'
                                    }
                                  >
                                    <div className="bg-white rounded-xl border border-neutral-200 p-4 flex items-center gap-3.5">
                                      {sub.photoUrl && (
                                        <div className="w-16 aspect-[3/4] shrink-0 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
                                          <img
                                            src={sub.photoUrl}
                                            alt={`${sub.name} — ${tx(sub.roleTitle)}`}
                                            className="w-full h-full object-cover object-top"
                                            referrerPolicy="no-referrer"
                                          />
                                        </div>
                                      )}
                                      <div className="min-w-0 space-y-1">
                                        <p className="text-[11px] font-semibold text-neutral-500">
                                          {tx(sub.roleTitle)}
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
                  {l.pjEyebrow[lang]}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                  {l.pjHeading[lang]}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/kontak')}
                className="px-4 py-2 rounded-md border border-neutral-300 bg-white hover:border-[#171717] text-[#171717] text-xs font-semibold cursor-pointer whitespace-nowrap w-fit"
              >
                {l.contactBtn[lang]}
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
              {l.awardsEyebrow[lang]}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              {l.awardsHeading[lang]}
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
                  alt={tx(award.title)}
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
                    <span className="font-mono" dir="ltr">{award.year}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#171717]">{tx(award.title)}</h3>
                  {award.description && award.description !== award.title && (
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {tx(award.description)}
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
                {l.workflowTitle[lang]}
              </h3>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" dir="ltr">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0, z - 1))}
                  disabled={zoomLevel === 0}
                  aria-label={l.zoomOutAria[lang]}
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
                  aria-label={l.zoomInAria[lang]}
                  className="w-8 h-8 rounded-md border border-neutral-200 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed text-[#171717] flex items-center justify-center cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setKpaSystemOpen(false)}
                  aria-label={l.closeImgAria[lang]}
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
                  alt={l.workflowAlt[lang]}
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
