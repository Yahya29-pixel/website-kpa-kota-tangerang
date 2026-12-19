import { useState } from 'react';
import { Check, Copy, MapPin, Phone, Mail, Instagram, Facebook, ExternalLink, Lock } from 'lucide-react';
import type { OrganizationProfile } from '../types.ts';
import { BsiLogo } from './BsiLogo.tsx';
import { buildWhatsAppUrl, sanitizeExternalUrl } from '../lib/format.ts';

interface FooterProps {
  profile: OrganizationProfile;
  onNavigate: (path: string) => void;
}

export function Footer({ profile, onNavigate }: FooterProps) {
  const [copiedRek, setCopiedRek] = useState(false);

  const waUrl = buildWhatsAppUrl(
    profile.whatsappNumber,
    'Halo Admin KPA Kota Tangerang, saya ingin mengetahui informasi lebih lanjut tentang program KPA.'
  );

  const hasBankInfo = Boolean(
    profile.paymentInfo?.bankName && profile.paymentInfo?.accountNumber
  );

  const handleCopyAccount = () => {
    if (!profile.paymentInfo?.accountNumber) return;
    navigator.clipboard?.writeText(profile.paymentInfo.accountNumber).catch(() => undefined);
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2000);
  };

  return (
    <footer className="bg-[#171717] text-neutral-300 border-t border-neutral-800">
      {/* Subtle 3-color Palestine ribbon */}
      <div className="h-1 w-full flex">
        <div className="flex-1 bg-[#171717]" />
        <div className="flex-1 bg-[#E5242B]" />
        <div className="flex-1 bg-[#009B50]" />
        <div className="flex-1 bg-[#F9C928]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand & Official Vision */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3.5 bg-white/95 rounded-lg p-2.5 w-fit">
              <img
                src="/assets/aistudio/atuk_82_3024a726.png"
                alt="Logo KPA Kota Tangerang"
                className="h-10 w-auto object-contain"
              />
              <span className="text-sm font-bold text-[#171717] pr-2">
                KPA Kota Tangerang
              </span>
            </div>

            <p className="text-sm leading-relaxed text-neutral-300 max-w-md">
              Komunitas Pecinta Al Aqsha Kota Tangerang, bergerak memperluas jaringan,
              mengoptimalkan gerak, dan memudahkan masyarakat membantu Palestina.
            </p>

            <div className="pt-3 border-t border-neutral-800">
              <p className="text-xs font-semibold tracking-wider text-[#F9C928] uppercase mb-1.5">
                Misi Kami
              </p>
              <p className="text-base font-semibold text-white leading-snug">
                “{profile.vision}”
              </p>
            </div>

            {hasBankInfo && (
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold tracking-wider text-[#00A39D] uppercase">
                    Rekening Resmi KPA
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-300 hover:text-[#F9C928] cursor-pointer transition-colors"
                  >
                    {copiedRek ? (
                      <>
                        <Check className="w-3 h-3 text-[#009B50]" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <BsiLogo />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-neutral-300">
                      {profile.paymentInfo.bankName}
                    </p>
                    <p className="font-mono text-base font-extrabold text-white tabular-nums">
                      {profile.paymentInfo.accountNumber}
                    </p>
                    <p className="text-xs text-neutral-400">
                      a.n. {profile.paymentInfo.accountHolder}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Column 2: Navigation & Programs */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-white">
              Navigasi
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Beranda', path: '/' },
                { label: 'Tentang KPA', path: '/tentang' },
                { label: 'Kegiatan KPA', path: '/kegiatan' },
                { label: 'Kegiatan Adara', path: '/adara' },
                { label: 'Penghargaan', path: '/penghargaan' },
                { label: 'Bergabung Relawan', path: '/bergabung' },
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="text-neutral-400 hover:text-[#F9C928] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Program & Dokumentasi */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-white">
              Program & Arsip
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Program Unggulan', path: '/program' },
                { label: 'Sinergi Wakaf Orbit', path: '/wakaf-orbit' },
                { label: 'Galeri & Materi PDF', path: '/dokumentasi' },
                { label: 'Store KPA', path: '/store' },
                { label: 'Kontak Sekretariat', path: '/kontak' },
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="text-neutral-400 hover:text-[#F9C928] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/admin');
                  }}
                  className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors pt-1"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Dashboard Admin</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Sekretariat & Kontak Resmi */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-white">
              Sekretariat & Kontak
            </h3>
            <div className="space-y-3 text-sm text-neutral-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F9C928] shrink-0 mt-0.5" />
                <p className="leading-relaxed text-xs sm:text-sm">
                  {profile.secretariatAddress}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#009B50] shrink-0" />
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F9C928] transition-colors tabular-nums"
                >
                  WhatsApp: {profile.whatsappNumber}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#5ad9e2] shrink-0" />
                <a
                  href={`mailto:${profile.email || 'kpakotatangerang@gmail.com'}`}
                  className="hover:text-[#F9C928] transition-colors break-all"
                >
                  {profile.email || 'kpakotatangerang@gmail.com'}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-[#E5242B] shrink-0" />
                <a
                  href={sanitizeExternalUrl(profile.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F9C928] transition-colors inline-flex items-center gap-1"
                >
                  <span>Instagram: @kpakotatangerang</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Facebook className="w-4 h-4 text-[#F9C928] shrink-0" />
                <a
                  href={sanitizeExternalUrl(profile.facebookUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F9C928] transition-colors inline-flex items-center gap-1"
                >
                  <span>Facebook: KPAKotaTangerang</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={sanitizeExternalUrl(profile.wakafOrbitUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded border border-[#F9C928]/40 text-xs font-medium text-[#F9C928] hover:bg-[#F9C928]/10 transition-colors"
                >
                  <span>Portal Wakaf: wakaforbit.org</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
                <a
                  href={sanitizeExternalUrl(profile.adaraWebsiteUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded border border-[#00A9B5]/40 text-xs font-medium text-[#5ad9e2] hover:bg-[#00A9B5]/10 transition-colors"
                >
                  <span>Mitra Kolaborasi: Website Adara</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© KPA Kota Tangerang. All Rights Reserved.</p>
          <p>Komunitas Pecinta Al Aqsha — Kota Tangerang, Banten</p>
        </div>
      </div>
    </footer>
  );
}
