import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/format.ts';

interface FloatingWhatsAppProps {
  phoneNumber: string;
  currentPath: string;
}

function getContextualMessage(path: string): string {
  if (path.startsWith('/fundraising')) {
    return 'Halo Admin KPA Kota Tangerang, saya ingin berdonasi dan menanyakan informasi program fundraising KPA.';
  }
  if (path.startsWith('/kegiatan')) {
    return 'Halo Admin KPA Kota Tangerang, saya ingin mengetahui informasi lebih lanjut tentang agenda dan kegiatan KPA.';
  }
  if (path.startsWith('/adara')) {
    return 'Halo Admin KPA Kota Tangerang, saya ingin menanyakan informasi program kolaborasi KPA bersama Adara.';
  }
  if (path.startsWith('/bergabung')) {
    return 'Halo Admin KPA Kota Tangerang, saya tertarik bergabung menjadi Relawan atau Duta KPA.';
  }
  if (path.startsWith('/wakaf-orbit')) {
    return 'Halo Admin KPA Kota Tangerang, saya ingin berkonsultasi mengenai program Sinergi Wakaf Orbit KPA.';
  }
  if (path.startsWith('/dokumentasi')) {
    return 'Halo Admin KPA Kota Tangerang, saya ingin menanyakan informasi terkait dokumentasi dan laporan KPA.';
  }
  if (path.startsWith('/store')) {
    return "Assalamu'alaikum Bu Hesti, saya ingin menanyakan pemesanan produk di Store KPA Kota Tangerang.";
  }
  return 'Halo Admin KPA Kota Tangerang, saya ingin mengetahui informasi lebih lanjut tentang program KPA.';
}

export function FloatingWhatsApp({ phoneNumber, currentPath }: FloatingWhatsAppProps) {
  if (currentPath.startsWith('/admin')) return null;

  const isStore = currentPath.startsWith('/store');
  const targetPhone = isStore ? '08561753511' : phoneNumber;
  const url = buildWhatsAppUrl(targetPhone, getContextualMessage(currentPath));

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        isStore
          ? 'Hubungi Bu Hesti (Admin Store KPA Kota Tangerang) via WhatsApp'
          : 'Hubungi Admin KPA Kota Tangerang via WhatsApp'
      }
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#009B50] hover:bg-[#008243] text-white shadow-lg transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">
        {isStore ? 'Hubungi Bu Hesti' : 'Hubungi Admin'}
      </span>
    </a>
  );
}
