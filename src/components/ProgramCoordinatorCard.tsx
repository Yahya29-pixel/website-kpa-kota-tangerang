import { useEffect, useState } from 'react';
import { MessageCircle, X, ZoomIn } from 'lucide-react';
import type { ProgramCoordinator } from '../types.ts';
import { buildWhatsAppUrl, formatBuGreeting } from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';
import { MediaFrame } from './MediaFrame.tsx';

interface ProgramCoordinatorCardProps {
  item: ProgramCoordinator;
  index: number;
  messageMode?: 'info' | 'consult' | 'contact';
}

const DEFAULT_PROGRAM_COVERS: Record<string, string> = {
  'pj-1': '/assets/aistudio/Cover_program_DYP_2_98dbc711.jpg',
  'pj-2': '/assets/aistudio/cover_program_Hidupkan_Ahlul_Quran_81d56127.jpg',
  'pj-3': '/assets/aistudio/BBQ_c1f5aa5f.jpg',
  'pj-5': '/assets/aistudio/Cover_kolak_ramadhan_745550a1.jpg',
  'pj-6': '/assets/aistudio/cover_program_Donasi_Palestina_de014dfe.jpg',
  'pj-sumur-bor': '/assets/aistudio/cover_sumur_bor_af6a08b9.jpg',
  'pj-12': '/assets/aistudio/Cover_Jurnalistik_a8ede013.jpg',
};

export function ProgramCoordinatorCard({
  item,
  index,
  messageMode = 'info',
}: ProgramCoordinatorCardProps) {
  const { t, tx } = useLanguage();
  const coverSrc = item.coverImage || DEFAULT_PROGRAM_COVERS[item.id] || '';
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const displayName = tx(item.programName);
  const displayTag = tx(item.categoryTag);
  const displayDesc = tx(item.description);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen]);

  const buildGreetingMessage = (contactName: string) => {
    const greeting = formatBuGreeting(contactName);
    if (messageMode === 'consult') {
      return `Assalamu'alaikum ${greeting}, saya ingin berkonsultasi mengenai program "${item.programName}" KPA Kota Tangerang.`;
    }
    if (messageMode === 'contact') {
      return `Assalamu'alaikum ${greeting}, saya ingin menghubungi PJ ${item.programName} KPA Kota Tangerang.`;
    }
    return `Assalamu'alaikum ${greeting}, saya ingin mengetahui informasi program "${item.programName}" KPA Kota Tangerang.`;
  };

  return (
    <>
      <article className="bg-white rounded-xl border border-neutral-200 p-6 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* 1. Nama Program & Kategori */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-500">
              <span className="font-mono font-semibold text-[#E5242B]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-medium text-[#009B50]">{displayTag}</span>
            </div>
            <h3 className="text-lg font-bold text-[#171717] leading-snug">{displayName}</h3>
          </div>

          {/* 2. Foto Cover Program */}
          {coverSrc ? (
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              aria-label={`${t('common.zoom')} ${displayName}`}
              className="group relative block w-full text-left rtl:text-right rounded-lg overflow-hidden cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-[#009B50]"
            >
              <MediaFrame
                src={coverSrc}
                alt={displayName}
                fallbackTitle={displayName}
                className="w-full aspect-video rounded-lg border border-neutral-200"
                imgClassName="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-2 right-2 rtl:right-auto rtl:left-2 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <ZoomIn className="w-3 h-3" />
                <span>{t('common.zoom')}</span>
              </span>
            </button>
          ) : (
            <MediaFrame
              src={coverSrc}
              alt={displayName}
              fallbackTitle={displayName}
              className="w-full aspect-video rounded-lg border border-neutral-200"
              imgClassName="w-full h-full object-cover object-center"
            />
          )}

          {/* 3. Keterangan Program */}
          {displayDesc && (
            <p className="text-xs text-neutral-600 leading-relaxed whitespace-pre-line">
              {displayDesc}
            </p>
          )}
        </div>

        {/* 4. PJ & Kontak WA Terkoneksi */}
        <div className="pt-3 border-t border-neutral-200 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            {t('common.pjWhatsapp')}
          </p>
          {item.contacts.map((c) => (
            <div
              key={`${item.id}-${c.name}`}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <p className="font-semibold text-[#171717] truncate min-w-0">{c.name}</p>
              {c.whatsapp && (
                <a
                  href={buildWhatsAppUrl(c.whatsapp, buildGreetingMessage(c.name))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{t('common.chatWa')}</span>
                </a>
              )}
            </div>
          ))}
        </div>
      </article>

      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={displayName}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-h-[92vh] max-w-3xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label={t('common.closePreview')}
              className="absolute -top-3 -right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#171717] shadow-lg hover:bg-neutral-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={coverSrc}
              alt={displayName}
              className="max-h-[86vh] w-auto rounded-lg bg-white object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}

