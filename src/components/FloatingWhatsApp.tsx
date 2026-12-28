import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';
import type { TranslationKey } from '../lib/i18n.tsx';

interface FloatingWhatsAppProps {
  phoneNumber: string;
  currentPath: string;
}

function getContextualMessageKey(path: string): TranslationKey {
  if (path.startsWith('/fundraising')) return 'wa.msgFundraising';
  if (path.startsWith('/kegiatan')) return 'wa.msgActivities';
  if (path.startsWith('/adara')) return 'wa.msgAdara';
  if (path.startsWith('/bergabung')) return 'wa.msgJoin';
  if (path.startsWith('/wakaf-orbit')) return 'wa.msgWakaf';
  if (path.startsWith('/dokumentasi')) return 'wa.msgDocs';
  if (path.startsWith('/store')) return 'wa.msgStore';
  return 'wa.msgDefault';
}

export function FloatingWhatsApp({ phoneNumber, currentPath }: FloatingWhatsAppProps) {
  const { t } = useLanguage();
  if (currentPath.startsWith('/admin')) return null;

  const isStore = currentPath.startsWith('/store');
  const targetPhone = isStore ? '08561753511' : phoneNumber;
  const url = buildWhatsAppUrl(targetPhone, t(getContextualMessageKey(currentPath)));

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isStore ? t('wa.ariaStore') : t('wa.ariaAdmin')}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 rtl:right-auto rtl:left-4 sm:rtl:left-6 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#009B50] hover:bg-[#008243] text-white shadow-lg transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
        {isStore ? t('wa.store') : t('wa.admin')}
      </span>
    </a>
  );
}
