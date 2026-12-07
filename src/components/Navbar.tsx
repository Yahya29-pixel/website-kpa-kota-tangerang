import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Beranda', path: '/' },
  { label: 'Tentang KPA', path: '/tentang' },
  { label: 'Kegiatan', path: '/kegiatan' },
  { label: 'Program', path: '/program' },
  { label: 'Fundraising', path: '/fundraising' },
  { label: 'Dokumentasi', path: '/dokumentasi' },
  { label: 'Mitra & Donatur', path: '/mitra-donatur' },
  { label: 'Bergabung', path: '/bergabung' },
];

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleLink = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand lockup with official KPA Logo + Single-line brand title */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] rounded-md py-1"
        >
          <img
            src="/assets/aistudio/atuk_82_3024a726.png"
            alt="Logo KPA Kota Tangerang"
            className="h-9 w-auto object-contain shrink-0"
          />
          <span className="text-[15px] font-bold tracking-tight text-[#171717] whitespace-nowrap shrink-0">
            KPA Kota Tangerang
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-neutral-600"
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
                {item.label}
                <span
                  className={`absolute left-0 right-0 bottom-0.5 h-[2px] bg-[#E5242B] transition-transform duration-150 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action CTA + Mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('/fundraising')}
            className="px-4 py-2 text-xs font-bold tracking-wide text-[#171717] bg-[#F9C928] hover:bg-[#e7b81e] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]"
          >
            DUKUNG KPA
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="xl:hidden w-10 h-10 flex items-center justify-center rounded-md border border-neutral-200 text-[#171717] hover:bg-neutral-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-neutral-200 bg-white">
          <nav
            aria-label="Navigasi Mobile"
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
                  {item.label}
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
              Kegiatan Adara
            </a>
            <a
              href="/wakaf-orbit"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/wakaf-orbit');
              }}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Sinergi Wakaf Orbit
            </a>
            <a
              href="/kontak"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/kontak');
              }}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              Kontak Sekretariat
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/admin');
              }}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-neutral-500 hover:bg-neutral-100"
            >
              Portal Admin
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
