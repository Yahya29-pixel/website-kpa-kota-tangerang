import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { sanitizeExternalUrl } from '../lib/format.ts';

interface MediaFrameProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
  accent?: 'kpa' | 'adara';
}

export function MediaFrame({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  fallbackTitle,
  accent = 'kpa',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = src ? sanitizeExternalUrl(src) : '';
  const hasValidSrc = Boolean(safeSrc && safeSrc !== '#' && !failed);

  if (!hasValidSrc) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center p-6 text-center ${
          accent === 'adara'
            ? 'bg-gradient-to-br from-[#00A9B5]/15 via-[#171717]/5 to-[#00A9B5]/10 text-[#171717]'
            : 'bg-gradient-to-br from-[#171717] via-[#262626] to-[#171717] text-white'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-10 h-10 rounded-full border border-current/20 flex items-center justify-center mb-3 opacity-80">
          <ImageOff className="w-4 h-4" />
        </div>
        <p className="text-xs font-medium opacity-80 max-w-[220px] leading-relaxed">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-neutral-100 ${className}`}>
      <img
        src={safeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
        loading="lazy"
      />
    </div>
  );
}
