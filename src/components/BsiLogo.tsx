interface BsiLogoProps {
  className?: string;
}

export function BsiLogo({ className = '' }: BsiLogoProps) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg bg-white border border-neutral-200 px-3 py-2 shrink-0 ${className}`}
      aria-label="Logo Bank Syariah Indonesia (BSI)"
    >
      <svg
        viewBox="0 0 112 42"
        className="h-7 w-auto"
        role="img"
        aria-label="BSI Bank Syariah Indonesia"
      >
        {/* 5-point star above I */}
        <polygon
          points="96,2 98.3,7.3 104,7.8 99.6,11.5 101,17 96,14 91,17 92.4,11.5 88,7.8 93.7,7.3"
          fill="#F8AD3C"
        />
        {/* BSI Logotype */}
        <text
          x="4"
          y="33"
          fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
          fontWeight="900"
          fontSize="31"
          letterSpacing="-1"
          fill="#00A39D"
        >
          BS
        </text>
        <rect x="61" y="10" width="9" height="23" rx="1.5" fill="#00A39D" />
        {/* Subtitle */}
        <text
          x="74"
          y="25"
          fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
          fontWeight="700"
          fontSize="7"
          fill="#00A39D"
        >
          BANK
        </text>
        <text
          x="74"
          y="33"
          fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
          fontWeight="700"
          fontSize="7"
          fill="#00A39D"
        >
          SYARIAH
        </text>
      </svg>
    </div>
  );
}
