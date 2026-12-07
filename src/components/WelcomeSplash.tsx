import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface WelcomeSplashProps {
  visible: boolean;
  vision: string;
  onDismiss: () => void;
}

export function WelcomeSplash({ visible, vision, onDismiss }: WelcomeSplashProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;
    const durationMs = prefersReducedMotion ? 1800 : 4500;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Sambutan Pembuka KPA Kota Tangerang"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: prefersReducedMotion ? 0 : -24,
            transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-50 bg-[#171717] text-white flex flex-col items-center justify-center overflow-hidden px-4 sm:px-6"
        >
          {/* Animated architectural Al-Aqsha background */}
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? { scale: 1 } : { scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.22 }}
            transition={{ duration: 3.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 pointer-events-none"
          >
            <img
              src="/src/assets/images/hero_alaqsha_tangerang_1796451597494.jpg"
              alt=""
              className="w-full h-full object-cover object-center"
            />
          </motion.div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#171717]/80 via-[#171717]/75 to-[#171717]"
          />

          {/* Top animated Palestine + Gold bar */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-0 right-0 h-1.5 flex origin-left"
          >
            <div className="flex-1 bg-[#171717]" />
            <div className="flex-1 bg-[#E5242B]" />
            <div className="flex-1 bg-[#009B50]" />
            <div className="flex-1 bg-[#F9C928]" />
          </motion.div>

          {/* Center Welcome Card Content */}
          <div className="relative z-10 max-w-3xl w-full text-center flex flex-col items-center space-y-6">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white/95 rounded-2xl px-5 py-3 shadow-xl flex items-center gap-4"
            >
              <img
                src="/assets/aistudio/atuk_82_3024a726.png"
                alt="Logo KPA Kota Tangerang"
                className="h-12 sm:h-14 w-auto object-contain"
              />
              <div className="h-8 w-px bg-neutral-200" aria-hidden="true" />
              <img
                src="/assets/aistudio/Adara_Logo-01_702d103f.png"
                alt="Logo Adara"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </motion.div>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif italic text-lg sm:text-xl text-[#F9C928]"
            >
              Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3"
            >
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Selamat Datang di Digital Hub Resmi
              </p>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang
              </h2>
            </motion.div>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-xl font-semibold text-neutral-100 max-w-2xl leading-relaxed"
            >
              “{vision}”
            </motion.p>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm text-neutral-400"
            >
              Berawal dari Kecintaan, Bergerak dalam Barisan, Bertumbuh dalam Perjuangan.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="pt-2"
            >
              <button
                type="button"
                onClick={onDismiss}
                className="px-6 py-3 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Masuk ke Website KPA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          </div>

          {/* Smooth bottom progress bar */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-56 sm:w-72 space-y-2 text-center">
            <div className="h-1 w-full bg-white/15 rounded-full overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 1.8 : 4.5,
                  ease: 'linear',
                }}
                className="h-full bg-[#F9C928] origin-left"
              />
            </div>
            <p className="text-[11px] text-neutral-400">
              Membuka halaman utama...
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
