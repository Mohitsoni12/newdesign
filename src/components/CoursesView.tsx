import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MoreVertical, Clock } from 'lucide-react';
import {
  BoardTheme,
  COURSES,
  CourseItem,
} from '../data/eliteData';
import { BADGE_ICONS, UI_ICONS } from '../data/spriteAssets';
import { BoardArrow } from '../data/lessonPathData';
import { ChessBoard } from './ChessBoard';
import { CoursePathModal } from './CoursePathModal';

interface CoursesViewProps {
  theme: BoardTheme;
  soundEnabled: boolean;
  progressMap: Record<string, number>;
  completedNodeIds: string[];
  onCompleteNode: (nodeId: string, reward: number) => void;
  onResetPath: () => void;
}

const CATEGORIES: Array<{
  id: 'fundamentals' | 'openings-black' | 'openings-white';
  label: string;
  image: string;
}> = [
  { id: 'fundamentals', label: 'Fundamentals', image: UI_ICONS.courses },
  { id: 'openings-black', label: 'Openings - Black', image: BADGE_ICONS.openingsBlack },
  { id: 'openings-white', label: 'Openings - White', image: BADGE_ICONS.openingsWhite },
];

// Exact 8 radiating cyan arrows from DESIGNSAMPLE.pdf p7 "Learn to play" card
export const LEARN_TO_PLAY_ARROWS: BoardArrow[] = [
  { from: 'd4', to: 'd8', color: '#14B8C4', style: 'straight' },
  { from: 'd4', to: 'd1', color: '#14B8C4', style: 'straight' },
  { from: 'd4', to: 'a4', color: '#14B8C4', style: 'straight' },
  { from: 'd4', to: 'h4', color: '#14B8C4', style: 'straight' },
  { from: 'd4', to: 'a7', color: '#14B8C4', style: 'straight' },
  { from: 'd4', to: 'g7', color: '#14B8C4', style: 'straight' },
  { from: 'd4', to: 'a1', color: '#14B8C4', style: 'straight' },
  { from: 'd4', to: 'g1', color: '#14B8C4', style: 'straight' },
];

export const LEARN_TO_PLAY_FEN = '8/8/8/8/3N4/8/8/8 w - - 0 1';

const SILVER_DISC_ICON = (
  <span
    aria-hidden="true"
    className="inline-block w-3.5 h-2.5 rounded-full bg-gradient-to-b from-[#EAE6E8] via-[#B4AEB2] to-[#5B565A] shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)] shrink-0"
  />
);

export const CoursesView: React.FC<CoursesViewProps> = ({
  theme,
  soundEnabled,
  progressMap,
  completedNodeIds,
  onCompleteNode,
  onResetPath,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openPathTitle, setOpenPathTitle] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COURSES.filter((c) => {
      const catOk = selectedCategory === 'all' || c.category === selectedCategory;
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.eloTag.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [selectedCategory, searchQuery]);

  const sections = useMemo(() => {
    return CATEGORIES.filter(
      (cat) => cat.id === 'fundamentals' || filtered.some((c) => c.category === cat.id),
    ).map((cat) => ({
      ...cat,
      items: filtered.filter((c) => c.category === cat.id),
    }));
  }, [filtered]);

  const openCoursePath = (course?: CourseItem | string) => {
    if (typeof course === 'string') setOpenPathTitle(course);
    else setOpenPathTitle(course ? course.title : 'Learn to play');
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Exact DESIGNSAMPLE.pdf p6/p7 full-bleed rose-pink checkerboard header with 3D cream cards */}
      <section className="rose-checker-band -mx-4 lg:mx-0 lg:rounded-2xl px-3.5 pt-4 lg:pt-5 pb-0 border-b border-[#8C1F2B] overflow-hidden">
        <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const isActive =
              selectedCategory === cat.id || (selectedCategory === 'all' && cat.id === 'fundamentals');
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory((prev) => (prev === cat.id ? 'all' : cat.id))}
                className="relative flex flex-col items-center shrink-0 min-w-[116px] flex-1 max-w-[180px] pb-3 cursor-pointer group focus:outline-none"
              >
                <div
                  className={`w-full aspect-[1.28/1] rounded-2xl overflow-hidden border-2 border-b-[5px] transition-all duration-150 group-active:translate-y-0.5 ${
                    isActive
                      ? 'bg-[#FFF9FA] border-white border-b-[#DFCDD0] shadow-[0_8px_18px_rgba(0,0,0,0.28)]'
                      : 'bg-[#F2DFE2]/90 border-white/50 border-b-[#C9ACB1] opacity-85 hover:opacity-100'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-contain p-2 drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span
                  className={`mt-2 text-[13px] font-display font-bold whitespace-nowrap tracking-tight ${
                    isActive ? 'text-[#210A0E]' : 'text-[#2E0E13]/85'
                  }`}
                >
                  {cat.label}
                </span>
                {/* Exact thick dark bottom active underline flush on checker header edge */}
                {isActive && (
                  <motion.span
                    layoutId="course-cat-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute bottom-0 inset-x-0 h-[4px] bg-[#19080B] rounded-t-full"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop Search Bar */}
      <div className="hidden lg:flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-[#A69FA4] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search EliteChess"
            className="w-full h-11 pl-11 pr-4 rounded-2xl bg-[#141416] border border-[#2C2A30] focus:border-[#C93D4C] focus:outline-none text-sm text-[#F8F4F5] placeholder:text-[#70696E]"
          />
        </div>
        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className="text-xs font-bold text-[#F06B78] hover:text-white cursor-pointer"
          >
            Show all tracks
          </button>
        )}
      </div>

      {/* Exact DESIGNSAMPLE.pdf p6/p7 Sections with Borderless Floating Icons & Flush Edge-to-Edge Cards */}
      {sections.map((section, sIdx) => {
        const showFundamentalsFeatured =
          section.id === 'fundamentals' &&
          (!searchQuery.trim() || 'learn to play'.includes(searchQuery.trim().toLowerCase()));

        return (
          <motion.section
            key={section.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sIdx * 0.05, duration: 0.24 }}
            className="space-y-3"
          >
            {/* Section Title Left + Floating Borderless 3D Icon Right (PDF p6/p7) */}
            <div className="flex items-center justify-between pt-1">
              <h2 className="font-display text-[22px] sm:text-2xl font-extrabold text-[#FFFFFF] tracking-tight">
                {section.label}
              </h2>
              <img
                src={section.image}
                alt=""
                aria-hidden="true"
                className="w-16 h-16 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] shrink-0"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex lg:grid lg:grid-cols-4 gap-3 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory pb-1">
              {/* Featured PDF p7 "Learn to play" card with 8 radiating cyan arrows */}
              {showFundamentalsFeatured && (
                <button
                  type="button"
                  onClick={() => openCoursePath('Learn to play')}
                  className="snap-start shrink-0 w-[182px] sm:w-[210px] lg:w-auto text-left rounded-2xl bg-[#141416] border border-[#26242A] hover:border-[#C93D4C]/70 overflow-hidden transition-all active:scale-[0.985] group cursor-pointer flex flex-col"
                >
                  <div className="relative w-full aspect-square overflow-hidden">
                    <ChessBoard
                      fen={LEARN_TO_PLAY_FEN}
                      theme={theme}
                      showCoords={false}
                      arrows={LEARN_TO_PLAY_ARROWS}
                      interactive={false}
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#0D0D0F]/88 text-[11px] font-clock font-bold text-white shadow">
                      Elo 400
                    </span>
                    <span
                      className="absolute top-2.5 right-2.5 w-6 h-8 rounded-lg bg-[#DDD8D9]/85 backdrop-blur-[2px] flex items-center justify-center text-[#1B181A]"
                      aria-hidden="true"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-[17px] font-extrabold text-white leading-tight truncate">
                        Learn to play
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-[#A69FA4] font-clock mt-2">
                        {SILVER_DISC_ICON}
                        <span>{completedNodeIds.length * 10} / 90 exercises</span>
                      </div>
                    </div>
                    <div className="h-3.5 w-full rounded-full bg-[#252328] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#C93D4C] transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.round((completedNodeIds.length / 8) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </button>
              )}

              {/* Exact PDF p7 dimmed locked "Coming soon" card */}
              {showFundamentalsFeatured && (
                <div className="snap-start shrink-0 w-[182px] sm:w-[210px] lg:w-auto text-left rounded-2xl bg-[#111113] border border-[#222026] overflow-hidden opacity-55 flex flex-col select-none">
                  <div className="relative w-full aspect-square overflow-hidden grayscale-[35%]">
                    <ChessBoard
                      fen="6k1/5ppp/8/8/3N4/8/4P3/6K1 w - - 0 1"
                      theme={theme}
                      showCoords={false}
                      arrows={[{ from: 'd4', to: 'f6', color: '#38BDF8', style: 'knight' }]}
                      interactive={false}
                    />
                    <div className="absolute inset-0 bg-[#1B191E]/55" />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#0D0D0F]/75 text-[11px] font-clock font-bold text-[#DDD]">
                      Elo 600
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-[17px] font-extrabold text-[#9D979B] leading-tight">
                        Win your first games
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-[#70696E] mt-2">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Coming soon</span>
                      </div>
                    </div>
                    <div className="h-3.5 w-full rounded-full bg-[#1C1B1F]" />
                  </div>
                </div>
              )}

              {/* Regular Course Cards matching PDF p6/p7 */}
              {section.items.map((course) => {
                const done = progressMap[course.id] ?? 0;
                const pct = Math.min(100, Math.round((done / course.totalExercises) * 100));

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => openCoursePath(course)}
                    className="snap-start shrink-0 w-[182px] sm:w-[210px] lg:w-auto text-left rounded-2xl bg-[#141416] border border-[#26242A] hover:border-[#C93D4C]/70 overflow-hidden transition-all active:scale-[0.985] group cursor-pointer flex flex-col"
                  >
                    <div className="relative w-full aspect-square overflow-hidden">
                      <ChessBoard
                        fen={course.fen}
                        theme={theme}
                        orientation={course.category === 'openings-black' ? 'b' : 'w'}
                        showCoords={false}
                        interactive={false}
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#0D0D0F]/86 text-[11px] font-clock font-bold text-white shadow">
                        {course.eloTag}
                      </span>
                      <span
                        className="absolute top-2.5 right-2.5 w-6 h-8 rounded-lg bg-[#DDD8D9]/85 backdrop-blur-[2px] flex items-center justify-center text-[#1B181A]"
                        aria-hidden="true"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display text-[17px] font-extrabold text-white truncate leading-tight">
                          {course.title}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-[#A69FA4] font-clock mt-2">
                          {SILVER_DISC_ICON}
                          <span>
                            {done} / {course.totalExercises} exercises
                          </span>
                        </div>
                      </div>
                      <div className="h-3.5 w-full rounded-full bg-[#252328] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#C93D4C] transition-all duration-300"
                          style={{ width: `${Math.max(done > 0 ? 8 : 0, pct)}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.section>
        );
      })}

      {/* Exact DESIGNSAMPLE.pdf p6/p7 Floating Translucent Search Pill right above 5-Tab Dock */}
      <div className="lg:hidden fixed inset-x-3 bottom-[84px] z-30 safe-pb">
        <div className="relative">
          <Search className="w-4 h-4 text-[#A69FA4] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search EliteChess"
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-[#161519]/95 backdrop-blur-md border border-[#2C2A30] focus:border-[#C93D4C] focus:outline-none text-[15px] text-white placeholder:text-[#969094] shadow-[0_10px_28px_rgba(0,0,0,0.6)]"
          />
        </div>
      </div>

      {/* Full PDF-Style Winding Unit Map + Guided Lesson Player */}
      <CoursePathModal
        open={openPathTitle !== null}
        courseTitle={openPathTitle ?? 'Learn to play'}
        theme={theme}
        soundEnabled={soundEnabled}
        completedNodeIds={completedNodeIds}
        onClose={() => setOpenPathTitle(null)}
        onCompleteNode={onCompleteNode}
        onResetPath={onResetPath}
      />
    </div>
  );
};
