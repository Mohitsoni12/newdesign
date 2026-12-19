import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COACH_ASSETS, CoachMood } from '../data/lessonPathData';

interface ChibiCoachProps {
  mood?: CoachMood;
  text: string;
  highlight?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'side' | 'centered';
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

function renderHighlighted(text: string, highlight?: string) {
  if (!highlight) return text;
  const idx = text.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlight.length);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span className="font-bold text-[#F06B78]">{match}</span>
      {after}
    </>
  );
}

/**
 * Original COTE-style chibi academy strategist mascot framed identically to DESIGNSAMPLE.pdf:
 * - 'side': borderless portrait left + dark rounded speech bubble with left triangle pointer (p18, p19, p27, p35)
 * - 'centered': dark rounded speech bubble with downward pointer sitting above centered bust (p1)
 */
export const ChibiCoach: React.FC<ChibiCoachProps> = ({
  mood = 'calm',
  text,
  highlight,
  size = 'md',
  variant = 'side',
  actionLabel,
  onAction,
  className = '',
}) => {
  if (variant === 'centered') {
    const bustSize = size === 'lg' ? 'w-36 h-36' : size === 'sm' ? 'w-24 h-24' : 'w-28 h-28';
    return (
      <div className={`flex flex-col items-center ${className}`}>
        {/* Speech bubble sitting above mascot with downward tail (PDF p1) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${mood}-${text}`}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-[330px] rounded-2xl bg-[#161619] border border-[#2C2A30] px-5 py-3 text-center shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            <p className="relative z-10 text-[13.5px] font-medium text-[#F4EEF0] leading-snug">
              {renderHighlighted(text, highlight)}
            </p>
            {actionLabel && onAction && (
              <button
                type="button"
                onClick={onAction}
                className="relative z-10 mt-1.5 text-xs font-bold text-[#F06B78] hover:text-white transition-colors cursor-pointer"
              >
                {actionLabel} →
              </button>
            )}
            <span
              aria-hidden="true"
              className="absolute left-1/2 -bottom-[7px] -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#161619] border-r border-b border-[#2C2A30]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Borderless centered chibi bust floating smoothly onto canvas */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className={`relative ${bustSize} mt-2 -mb-2 shrink-0 select-none pointer-events-none`}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={mood}
              src={COACH_ASSETS[mood]}
              alt="EliteChess Chibi Coach"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full object-cover object-top coach-blend mix-blend-lighten"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  const imgSize =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-24 h-24' : 'w-[78px] h-[78px]';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Borderless animated Chibi Portrait floating directly on dark canvas (PDF p18, p27, p35) */}
      <motion.div
        animate={{ y: [0, -3.5, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className={`relative ${imgSize} shrink-0 select-none pointer-events-none`}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={mood}
            src={COACH_ASSETS[mood]}
            alt="EliteChess Chibi Coach"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full object-cover object-top coach-blend mix-blend-lighten"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
      </motion.div>

      {/* Dark rounded speech bubble with left-pointing tail */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${mood}-${text}`}
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex-1 min-w-0 rounded-2xl bg-[#161619] border border-[#2C2A30] px-4 py-3 shadow-[0_6px_18px_rgba(0,0,0,0.38)]"
        >
          <span
            aria-hidden="true"
            className="absolute left-[-7px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rotate-45 bg-[#161619] border-l border-b border-[#2C2A30]"
          />
          <p className="relative z-10 text-[13.5px] sm:text-sm text-[#F4EEF0] leading-snug font-medium">
            {renderHighlighted(text, highlight)}
          </p>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="relative z-10 mt-1.5 text-xs font-bold text-[#F06B78] hover:text-white transition-colors cursor-pointer"
            >
              {actionLabel} →
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
