import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Search,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  BoardTheme,
  COURSE_ASSETS,
  COURSES,
  CourseItem,
} from '../data/eliteData';
import { ChessBoard } from './ChessBoard';

interface CoursesViewProps {
  theme: BoardTheme;
  progressMap: Record<string, number>;
  onCompleteStep: (courseId: string) => void;
}

const CATEGORIES: Array<{
  id: 'openings-white' | 'fundamentals' | 'openings-black';
  label: string;
  image: string;
}> = [
  { id: 'openings-white', label: 'Openings - White', image: COURSE_ASSETS.openingsWhite },
  { id: 'fundamentals', label: 'Fundamentals', image: COURSE_ASSETS.fundamentals },
  { id: 'openings-black', label: 'Openings - Black', image: COURSE_ASSETS.openingsBlack },
];

export const CoursesView: React.FC<CoursesViewProps> = ({
  theme,
  progressMap,
  onCompleteStep,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);
  const [stepIdx, setStepIdx] = useState(0);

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
    return CATEGORIES.filter((cat) => filtered.some((c) => c.category === cat.id)).map((cat) => ({
      ...cat,
      items: filtered.filter((c) => c.category === cat.id),
    }));
  }, [filtered]);

  const courseFen = useMemo(() => {
    if (!activeCourse) return new Chess().fen();
    const game = new Chess();
    if (activeCourse.category === 'fundamentals' && stepIdx === 0) {
      return activeCourse.fen;
    }
    const baseMoves = activeCourse.sampleMoves;
    if (activeCourse.category === 'fundamentals') {
      const g = new Chess(activeCourse.fen);
      for (let i = 0; i < stepIdx && i < baseMoves.length; i++) {
        try {
          g.move(baseMoves[i]);
        } catch {
          break;
        }
      }
      return g.fen();
    }
    for (let i = 0; i < stepIdx && i < baseMoves.length; i++) {
      try {
        game.move(baseMoves[i]);
      } catch {
        break;
      }
    }
    return game.fen();
  }, [activeCourse, stepIdx]);

  const openCourse = (course: CourseItem) => {
    setActiveCourse(course);
    setStepIdx(0);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Reference-inspired rose-pink checkerboard header band with 3D cream category cards */}
      <section className="rose-checker-band -mx-4 lg:mx-0 lg:rounded-2xl px-4 pt-5 pb-4 border-b lg:border border-[#9E2834]">
        <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory((prev) => (prev === cat.id ? 'all' : cat.id))}
                className="flex flex-col items-center gap-2 shrink-0 min-w-[116px] flex-1 max-w-[170px] cursor-pointer group focus:outline-none"
              >
                <div
                  className={`w-full aspect-[4/3] rounded-2xl bg-[#F5EBED] overflow-hidden border-2 transition-transform duration-150 group-active:scale-[0.98] ${
                    isActive
                      ? 'border-white shadow-[0_6px_18px_rgba(0,0,0,0.35)]'
                      : 'border-[#9E2834]/35 opacity-95'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span
                  className={`text-xs font-display font-semibold whitespace-nowrap ${
                    isActive ? 'text-white underline underline-offset-4' : 'text-[#F5EBED]/95'
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop inline search bar */}
      <div className="hidden lg:flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-[#A39BA0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search EliteChess courses"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#151418] border border-[#2C2831] focus:border-[#B63643] focus:outline-none text-sm text-[#F7F3F4] placeholder:text-[#766F74]"
          />
        </div>
        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className="text-xs font-medium text-[#B63643] hover:text-[#F7F3F4] cursor-pointer"
          >
            Show all tracks
          </button>
        )}
      </div>

      {/* Section Carousels with Edge-to-Edge Full-Width Square Chessboards */}
      {sections.length === 0 ? (
        <div className="rounded-2xl bg-[#151418] border border-[#2C2831] p-8 text-center">
          <p className="text-sm text-[#A39BA0]">No courses match “{searchQuery}”.</p>
        </div>
      ) : (
        sections.map((section) => (
          <section key={section.id} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F7F3F4] tracking-tight">
                {section.label}
              </h2>
              <img
                src={section.image}
                alt=""
                aria-hidden="true"
                className="w-10 h-10 rounded-xl object-cover border border-[#2C2831] bg-[#F5EBED]"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex lg:grid lg:grid-cols-4 gap-3.5 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory pb-1">
              {section.items.map((course) => {
                const done = progressMap[course.id] ?? 0;
                const pct = Math.min(100, Math.round((done / course.totalExercises) * 100));

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => openCourse(course)}
                    className="snap-start shrink-0 w-[200px] sm:w-[220px] lg:w-auto text-left rounded-2xl bg-[#151418] border border-[#2C2831] hover:border-[#B63643]/60 overflow-hidden transition-colors group cursor-pointer flex flex-col"
                  >
                    {/* Edge-to-edge full-card-width square chessboard */}
                    <div className="relative w-full aspect-square overflow-hidden">
                      <ChessBoard
                        fen={course.fen}
                        theme={theme}
                        orientation={course.category === 'openings-black' ? 'b' : 'w'}
                        showCoords={false}
                        interactive={false}
                      />
                      <span
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#0D0D0F]/70 backdrop-blur-[2px] flex items-center justify-center text-[#F5EBED]"
                        aria-hidden="true"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </span>
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0D0D0F]/80 text-[11px] font-clock font-semibold text-[#F5EBED]">
                        {course.eloTag}
                      </span>
                    </div>

                    {/* Dark card footer matching reference proportion */}
                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display text-base font-bold text-[#F7F3F4] truncate group-hover:text-white">
                          {course.title}
                        </h3>
                        <div className="text-xs text-[#A39BA0] font-clock mt-1">
                          {done} / {course.totalExercises} exercises
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#242129] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#B63643] transition-all duration-200"
                          style={{ width: `${Math.max(done > 0 ? 6 : 0, pct)}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))
      )}

      {/* Mobile Floating Search Pill right above the 5-tab Bottom Navbar */}
      <div className="lg:hidden fixed inset-x-3 bottom-[78px] z-30 safe-pb">
        <div className="relative">
          <Search className="w-4 h-4 text-[#A39BA0] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search EliteChess"
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-[#1E1C22]/95 backdrop-blur-md border border-[#2C2831] focus:border-[#B63643] focus:outline-none text-sm text-[#F7F3F4] placeholder:text-[#A39BA0] shadow-[0_8px_24px_rgba(0,0,0,0.55)]"
          />
        </div>
      </div>

      {/* Interactive Course / Opening Explorer Modal */}
      {activeCourse && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#151418] border border-[#2C2831] overflow-hidden animate-soft-pop safe-pb">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#2C2831]">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-base text-[#F7F3F4] truncate">
                  {activeCourse.title}
                </h3>
                <div className="text-xs text-[#A39BA0]">{activeCourse.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                className="p-2 text-[#A39BA0] hover:text-white cursor-pointer"
                aria-label="Close course"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full">
              <ChessBoard
                fen={courseFen}
                theme={theme}
                orientation={activeCourse.category === 'openings-black' ? 'b' : 'w'}
                interactive={false}
              />
            </div>

            <div className="p-4 space-y-3.5">
              <p className="text-xs text-[#A39BA0] leading-relaxed">{activeCourse.lessonTip}</p>

              {/* Step move rail */}
              <div className="flex flex-wrap gap-1.5 font-clock text-xs">
                {activeCourse.sampleMoves.map((mv, i) => (
                  <button
                    key={`${mv}-${i}`}
                    type="button"
                    onClick={() => setStepIdx(i + 1)}
                    className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                      stepIdx === i + 1
                        ? 'bg-[#AD303C] text-white'
                        : 'bg-[#1E1C22] text-[#A39BA0] hover:text-white'
                    }`}
                  >
                    {mv}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                  className="p-3 rounded-xl bg-[#1E1C22] hover:bg-[#2C2831] disabled:opacity-40 text-white cursor-pointer"
                  aria-label="Previous move"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={stepIdx >= activeCourse.sampleMoves.length}
                  onClick={() => setStepIdx((s) => Math.min(activeCourse.sampleMoves.length, s + 1))}
                  className="p-3 rounded-xl bg-[#1E1C22] hover:bg-[#2C2831] disabled:opacity-40 text-white cursor-pointer"
                  aria-label="Next move"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCompleteStep(activeCourse.id);
                    setActiveCourse(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#AD303C] hover:bg-[#B63643] text-sm font-semibold text-white cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete Drill (+25)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
