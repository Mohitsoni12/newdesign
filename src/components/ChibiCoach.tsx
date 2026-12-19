import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COACH_ASSETS, CoachMood } from '../data/lessonPathData';

interface ChibiCoachProps {
  mood?: CoachMood;
  text: string;
  highlight?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'side' | 'centered';
  flushBottom?: boolean;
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
 * Pure transparent PNG cutout mascot — ZERO background, ZERO box, ZERO border.
 * Matches the exact floating mascot geometry in DESIGNSAMPLE.pdf:
 * - variant="side" with flushBottom sits directly on top of the chessboard edge
 * - variant="centered" centers downward-tail bubble above mascot (Chat & celebrations)
 */
export const ChibiCoach: React.FC<ChibiCoachProps> = ({
  mood = 'calm',
  text,
  highlight,
  size = 'md',
  variant = 'side',
  flushBottom = false,
  actionLabel,
  onAction,
  className = '',
}) => {
  if (variant === 'centered') {
    const imgSize =
      size === 'lg' ? 'w-32 h-32' : size === 'sm' ? 'w-20 h-20' : 'w-24 h-24';
    return (
      <div className={`flex flex-col items-center ${className}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${mood}-${text}`}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-[330px] rounded-2xl bg-[#111114] border border-[#2C2A33] px-4 py-2.5 text-center shadow-[0_8px_22px_rgba(0,0,0,0.5)]"
          >
            <p className="relative z-10 text-[13.5px] font-medium text-[#F6F2F3] leading-snug">
              {renderHighlighted(text, highlight)}
            </p>
            {actionLabel && onAction && (
              <button
                type="button"
                onClick={onAction}
                className="relative z-10 mt-1 text-xs font-bold text-[#F06B78] hover:text-white transition-colors cursor-pointer"
              >
                {actionLabel} →
              </button>
            )}
            <span
              aria-hidden="true"
              className="absolute left-1/2 -bottom-[7px] -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-[#111114] border-r border-b border-[#2C2A33]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Transparent cutout floating freely with subtle breathing bob */}
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className={`${imgSize} mt-1.5 shrink-0 select-none pointer-events-none flex items-end justify-center`}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={mood}
              src={COACH_ASSETS[mood]}
              alt="EliteChess Chibi Coach"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full object-contain object-bottom drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  // Exact PDF screenshot layout: cutout standing right-beside bubble, waist flush at bottom
  const imgBox =
    size === 'sm'
      ? 'w-[74px] h-[78px]'
      : size === 'lg'
        ? 'w-[104px] h-[110px]'
        : 'w-[92px] h-[98px]';

  return (
    <div
      className={`flex ${flushBottom ? 'items-end' : 'items-center'} gap-2.5 ${className}`}
    >
      {/* Pure transparent cutout sitting flush on top edge of chessboard (no box/bg!) */}
      <motion.div
        animate={flushBottom ? undefined : { y: [0, -2.5, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className={`relative ${imgBox} shrink-0 select-none pointer-events-none flex items-end justify-center ${
          flushBottom ? 'mb-0' : ''
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={mood}
            src={COACH_ASSETS[mood]}
            alt="EliteChess Chibi Coach"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full object-contain object-bottom drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
      </motion.div>

      {/* Clean dark speech bubble with left-pointing tail aligned mid-chest */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${mood}-${text}`}
          initial={{ opacity: 0, x: 4, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -4 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`relative flex-1 min-w-0 rounded-2xl bg-[#111114] border border-[#2C2A33] px-3.5 py-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.42)] ${
            flushBottom ? 'mb-3.5' : ''
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute left-[-6.5px] top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 bg-[#111114] border-l border-b border-[#2C2A33]"
          />
          <p className="relative z-10 text-[13.5px] text-[#F6F2F3] leading-snug font-medium">
            {renderHighlighted(text, highlight)}
          </p>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="relative z-10 mt-1 text-xs font-bold text-[#F06B78] hover:text-white transition-colors cursor-pointer"
            >
              {actionLabel} →
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
