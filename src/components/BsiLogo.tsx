interface BsiLogoProps {
  className?: string;
}

export function BsiLogo({ className = '' }: BsiLogoProps) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg bg-white border border-neutral-200 px-3 py-2 shrink-0 ${className}`}
      aria-label="Logo Bank Syariah Indonesia (BSI)"
    >
      <img
        src="/assets/aistudio/image_37194030.png"
        alt="BSI Bank Syariah Indonesia"
        className="h-7 w-auto object-contain"
      />
    </div>
  );
}
