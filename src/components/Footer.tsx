import { MapPin, Phone, Mail, Instagram, Facebook, ExternalLink, Lock } from 'lucide-react';
import type { OrganizationProfile } from '../types.ts';
import { DonationAccountsCard } from './DonationAccountsCard.tsx';
import { LiveVisitorBar } from './LiveVisitorBar.tsx';
import { buildWhatsAppUrl, sanitizeExternalUrl } from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';

interface FooterProps {
  profile: OrganizationProfile;
  onNavigate: (path: string) => void;
}

export function Footer({ profile, onNavigate }: FooterProps) {
  const { t, tx } = useLanguage();
  const waUrl = buildWhatsAppUrl(profile.whatsappNumber, t('wa.msgDefault'));

  const hasBankInfo = Boolean(
    profile.paymentInfo &&
      ((profile.paymentInfo.accounts && profile.paymentInfo.accounts.length > 0) ||
        (profile.paymentInfo.bankName && profile.paymentInfo.accountNumber))
  );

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
              {t('footer.desc')}
            </p>

            <div className="pt-3 border-t border-neutral-800">
              <p className="text-xs font-semibold tracking-wider text-[#F9C928] uppercase mb-1.5">
                {t('footer.missionLabel')}
              </p>
              <p className="text-base font-semibold text-white leading-snug">
                “{tx(profile.vision)}”
              </p>
            </div>

            {hasBankInfo && (
              <DonationAccountsCard paymentInfo={profile.paymentInfo} variant="dark" />
            )}
          </div>

          {/* Column 2: Navigation & Programs */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-white">
              {t('footer.navHeading')}
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: t('nav.home'), path: '/' },
                { label: t('nav.about'), path: '/tentang' },
                { label: t('footer.linkActivitiesKpa'), path: '/kegiatan' },
                { label: t('nav.adara'), path: '/adara' },
                { label: t('nav.awards'), path: '/penghargaan' },
                { label: t('footer.linkJoinVolunteer'), path: '/bergabung' },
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
              {t('footer.archiveHeading')}
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: t('footer.linkFeaturedPrograms'), path: '/program' },
                { label: t('nav.wakafOrbit'), path: '/wakaf-orbit' },
                { label: t('footer.linkGalleryPdf'), path: '/dokumentasi' },
                { label: t('footer.linkStore'), path: '/store' },
                { label: t('nav.contact'), path: '/kontak' },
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
                  <span>{t('footer.linkAdmin')}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Sekretariat & Kontak Resmi */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-white">
              {t('footer.contactHeading')}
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
                  <span>{t('footer.wakafPortal')}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
                <a
                  href={sanitizeExternalUrl(profile.adaraWebsiteUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded border border-[#00A9B5]/40 text-xs font-medium text-[#5ad9e2] hover:bg-[#00A9B5]/10 transition-colors"
                >
                  <span>{t('footer.adaraPartner')}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <LiveVisitorBar />

        <div className="mt-6 pt-5 border-t border-neutral-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>{t('footer.copyright')}</p>
          <p>{t('footer.subtitle')}</p>
        </div>
      </div>
    </footer>
  );
}
