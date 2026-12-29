import type { JSX } from 'react';
import { useLanguage } from '../lib/i18n.tsx';
import type { Language } from '../lib/i18n.tsx';

function FlagIndonesia() {
  return (
    <svg viewBox="0 0 24 16" className="w-5 h-[14px] rounded-[2px] block" aria-hidden="true">
      <rect width="24" height="8" fill="#E5242B" />
      <rect y="8" width="24" height="8" fill="#FFFFFF" />
    </svg>
  );
}

function FlagUnitedKingdom() {
  return (
    <svg viewBox="0 0 24 16" className="w-5 h-[14px] rounded-[2px] block" aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.6" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.6" />
    </svg>
  );
}

function FlagSaudiArabia() {
  return (
    <svg viewBox="0 0 24 16" className="w-5 h-[14px] rounded-[2px] block" aria-hidden="true">
      <rect width="24" height="16" fill="#006C35" />
      {/* Stylized Arabic script motif */}
      <path
        d="M5.5 6.4h1.6m1.2 0h2.1m1.1 0h1.9m1.2 0h2.8M6.2 4.7v2.4m3.4-2.1v2.1m3.6-2.3v2.3m2.9-1.9v1.9m-9.2 1.2h10.2"
        stroke="#FFFFFF"
        strokeWidth="0.95"
        strokeLinecap="round"
        fill="none"
      />
      {/* Stylized sword */}
      <path
        d="M6.4 11.4h10.5m-1.3-.9l1.3.9-1.3.9m-7.9-1.6v1.4"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

const OPTIONS: Array<{ code: Language; label: string; Flag: () => JSX.Element }> = [
  { code: 'id', label: 'Bahasa Indonesia', Flag: FlagIndonesia },
  { code: 'en', label: 'English', Flag: FlagUnitedKingdom },
  { code: 'ar', label: 'العربية', Flag: FlagSaudiArabia },
];

export function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      dir="ltr"
      data-no-translate
      role="group"
      aria-label={t('nav.langGroup')}
      className="relative z-50 inline-flex items-center gap-1 shrink-0"
    >
      {OPTIONS.map(({ code, label, Flag }) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-label={label}
            title={label}
            aria-pressed={active}
            className={`p-0.5 rounded-[4px] border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] ${
              active
                ? 'border-[#171717] bg-neutral-100 ring-1 ring-[#F9C928] opacity-100 scale-105'
                : 'border-neutral-200 bg-white opacity-70 hover:opacity-100 hover:border-neutral-400'
            }`}
          >
            <Flag />
          </button>
        );
      })}
    </div>
  );
}
