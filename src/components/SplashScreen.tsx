import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SPLASH_IMAGE } from '../data/spriteAssets';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const start = performance.now();
    const duration = 1650;
    let rafId = 0;
    let doneTimer: number | undefined;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Smooth ease-out progress mimicking native game loader
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const nextVal = Math.max(12, Math.round(eased * 100));
      setProgress(nextVal);
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        doneTimer = window.setTimeout(onComplete, 220);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      onClick={onComplete}
      role="status"
      aria-label="Loading EliteChess"
      className="fixed inset-0 z-[100] bg-[#0B0609] flex items-center justify-center overflow-hidden cursor-pointer select-none"
    >
      {/* Subtle blurred crimson ambiance behind splash on wide desktop screens */}
      <img
        src={SPLASH_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="hidden sm:block absolute inset-0 w-full h-full object-cover scale-110 blur-3xl opacity-35"
      />

      {/* Full-bleed vertical art container (edge-to-edge on mobile, crisp phone frame on desktop) */}
      <div className="relative w-full h-full sm:max-w-[460px] flex flex-col justify-end overflow-hidden sm:shadow-[0_0_90px_rgba(173,48,60,0.45)]">
        <img
          src={SPLASH_IMAGE}
          alt="EliteChess Academy Fortress"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Soft bottom vignette so beveled loading bar pops cleanly */}
        <div
          className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0D070A] via-[#0D070A]/65 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Subtle brand mark + beveled PDF Page 1 progress bar */}
        <div className="relative z-10 px-6 pb-8 sm:pb-10 safe-pb space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <span className="font-display text-lg font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              Elite<span className="text-[#F06B78]">Chess</span>
            </span>
            <span className="font-clock text-[11px] font-bold text-[#F5D8DC]/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
              {progress}%
            </span>
          </div>

          {/* Beveled low-poly inspired loading track matching PDF Page 1 */}
          <div
            className="relative h-5 rounded-full bg-[#1C0D12] border-2 border-[#C95C68] p-[3px] shadow-[0_6px_18px_rgba(0,0,0,0.72),inset_0_2px_4px_rgba(0,0,0,0.6)] overflow-hidden"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            role="progressbar"
          >
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-[#AD303C] via-[#E85867] to-[#FCE3E7] transition-[width] duration-75 ease-out overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              {/* Glossy top highlight strip */}
              <span
                className="absolute inset-x-1 top-[2px] h-[35%] rounded-full bg-white/40 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
