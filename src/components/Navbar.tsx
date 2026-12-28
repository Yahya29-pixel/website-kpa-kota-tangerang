import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n.tsx';
import type { TranslationKey } from '../lib/i18n.tsx';
import { LanguageSwitcher } from './LanguageSwitcher.tsx';

export interface NavItem {
  labelKey: TranslationKey;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { labelKey: 'nav.home', path: '/' },
  { labelKey: 'nav.about', path: '/tentang' },
  { labelKey: 'nav.activities', path: '/kegiatan' },
  { labelKey: 'nav.programs', path: '/program' },
  { labelKey: 'nav.documentation', path: '/dokumentasi' },
  { labelKey: 'nav.store', path: '/store' },
  { labelKey: 'nav.awards', path: '/penghargaan' },
  { labelKey: 'nav.join', path: '/bergabung' },
];

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileBarRef = useRef<HTMLElement | null>(null);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    if (path === '/penghargaan' && currentPath === '/mitra-donatur') return true;
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  useEffect(() => {
    const activeEl = mobileBarRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    activeEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [currentPath]);

  const handleLink = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand lockup with official KPA Logo + Single-line brand title */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="flex items-center gap-2 sm:gap-3 min-w-0 shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] rounded-md py-1"
        >
          <img
            src="/assets/aistudio/atuk_82_3024a726.png"
            alt="Logo KPA Kota Tangerang"
            className="h-8 sm:h-9 w-auto object-contain shrink-0"
          />
          <span className="text-sm sm:text-[15px] font-bold tracking-tight text-[#171717] truncate">
            KPA Kota Tangerang
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links (Desktop >= xl) */}
        <nav
          aria-label={t('nav.ariaMain')}
          className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-neutral-600"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.path);
                }}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'text-[#171717] font-semibold'
                    : 'text-neutral-600 hover:text-[#171717]'
                }`}
              >
                {t(item.labelKey)}
                <span
                  className={`absolute left-0 right-0 bottom-0.5 h-[2px] bg-[#E5242B] transition-transform duration-150 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: CTA + Flag-only Language Switcher (top-right corner) + Mobile menu toggle */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('/kontak')}
            className="hidden sm:inline-flex px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold tracking-wide text-[#171717] bg-[#F9C928] hover:bg-[#e7b81e] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]"
          >
            {t('nav.cta')}
          </button>

          <LanguageSwitcher />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={mobileOpen}
            className="xl:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-md border border-neutral-200 text-[#171717] hover:bg-neutral-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Persistent Horizontal Bar for Mobile & Tablet (< xl) */}
      <div className="xl:hidden border-t border-neutral-100 bg-white">
        <nav
          ref={mobileBarRef}
          aria-label={t('nav.ariaMobileBar')}
          className="flex items-center gap-4 px-3 sm:px-6 overflow-x-auto no-scrollbar text-xs font-medium text-neutral-600"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            return (
              <a
                key={`mobile-bar-${item.path}`}
                href={item.path}
                data-active={active ? 'true' : 'false'}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.path);
                }}
                className={`relative py-2.5 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active ? 'text-[#171717] font-semibold' : 'text-neutral-600 hover:text-[#171717]'
                }`}
              >
                {t(item.labelKey)}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[#E5242B] transition-transform duration-150 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>
      </div>

      {/* Mobile & Tablet Extra Menu Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-neutral-200 bg-white">
          <nav
            aria-label={t('nav.ariaMobileDrawer')}
            className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-1 sm:grid-cols-2 gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(item.path);
                  }}
                  className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#171717] text-white'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {t(item.labelKey)}
                </a>
              );
            })}
            <a
              href="/adara"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/adara');
              }}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-[#007e87] hover:bg-[#00A9B5]/10"
            >
              {t('nav.adara')}
            </a>
            <a
              href="/wakaf-orbit"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/wakaf-orbit');
              }}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              {t('nav.wakafOrbit')}
            </a>
            <a
              href="/kontak"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/kontak');
              }}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              {t('nav.contact')}
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/admin');
              }}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-neutral-500 hover:bg-neutral-100"
            >
              {t('nav.admin')}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
