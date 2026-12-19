import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Swords,
  QrCode,
  ChevronRight,
  Copy,
  Check,
  X,
  Clock,
  CheckCircle2,
  Circle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  BoardTheme,
  BotProfile,
  COURSES,
  NavTab,
  PUZZLES,
} from '../data/eliteData';
import { BADGE_ICONS, UI_ICONS } from '../data/spriteAssets';
import { ChessBoard } from './ChessBoard';
import { ChibiCoach } from './ChibiCoach';
import { LEARN_TO_PLAY_ARROWS, LEARN_TO_PLAY_FEN } from './CoursesView';

export interface RecentMatch {
  id: string;
  opponent: string;
  result: 'win' | 'loss' | 'draw';
  moves: number;
  reward: number;
  when: string;
}

interface HomeViewProps {
  activeTheme: BoardTheme;
  streak: number;
  balance: number;
  completedNodeIds: string[];
  solvedPuzzles: string[];
  recentMatches: RecentMatch[];
  onPlayQuick: (bot?: BotProfile) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenEmpire: () => void;
  onOpenStore: () => void;
  onOpenProfile: () => void;
}

const WEEK_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const HomeView: React.FC<HomeViewProps> = ({
  activeTheme,
  streak,
  balance,
  completedNodeIds,
  solvedPuzzles,
  recentMatches,
  onPlayQuick,
  onNavigate,
  onOpenEmpire,
  onOpenStore,
  onOpenProfile,
}) => {
  const [showInvite, setShowInvite] = useState(false);
  const [copied, setCopied] = useState(false);
  const inviteLink = 'https://elitechess.xyz/play/r8k2m';

  const handleCopy = () => {
    navigator.clipboard?.writeText(inviteLink).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  // Real progress-driven Daily Routine (matching NeoDashboard daily-quests architecture)
  const lessonsDone = Math.min(2, completedNodeIds.length);
  const puzzlesDone = Math.min(3, solvedPuzzles.length);
  const gamesDone = Math.min(1, recentMatches.filter((m) => m.when === 'Just now').length);

  const dailyQuests = [
    {
      id: 'quest-course',
      title: 'Learn Chess Fundamentals',
      subtitle: 'Complete 2 guided course drills on the path',
      progress: lessonsDone,
      target: 2,
      minutes: 4,
      reward: 40,
      sprite: UI_ICONS.courses,
      cta: 'Continue',
      onClick: () => onNavigate('courses'),
    },
    {
      id: 'quest-tactics',
      title: 'Solve Daily Tactics',
      subtitle: 'Find forcing mates & forks in 3-heart mode',
      progress: puzzlesDone,
      target: 3,
      minutes: 3,
      reward: 35,
      sprite: UI_ICONS.puzzle,
      cta: 'Train',
      onClick: () => onNavigate('train'),
    },
    {
      id: 'quest-match',
      title: 'Play a Rapid Match',
      subtitle: 'Test your openings against a calibrated bot',
      progress: gamesDone,
      target: 1,
      minutes: 5,
      reward: 60,
      sprite: BADGE_ICONS.counters,
      cta: 'Play',
      onClick: () => onPlayQuick(),
    },
  ];

  const completedQuestsCount = dailyQuests.filter((q) => q.progress >= q.target).length;

  // Getting Started Academy Checklist
  const checklist = [
    { id: 'c1', label: 'First rapid game', done: recentMatches.length > 0, action: () => onPlayQuick() },
    { id: 'c2', label: 'First lesson drill', done: completedNodeIds.length > 0, action: () => onNavigate('courses') },
    { id: 'c3', label: 'Daily puzzle solved', done: solvedPuzzles.length > 0, action: () => onNavigate('train') },
    { id: 'c4', label: 'Customize board', done: activeTheme.id !== 'theme-rose-crimson', action: onOpenStore },
  ];
  const checklistDone = checklist.filter((c) => c.done).length;

  // Featured recommended courses with real b2:f6 Knight move board cover
  const recommended = [
    {
      id: 'fundamentals-hero',
      title: 'Chess Fundamentals',
      subtitle: '0 → 1800 Elo',
      progress: `${completedNodeIds.length * 10} / 90`,
      pct: Math.min(100, Math.round((completedNodeIds.length / 8) * 100)),
      fen: LEARN_TO_PLAY_FEN,
      arrows: LEARN_TO_PLAY_ARROWS,
      orientation: 'w' as const,
      elo: 'Elo 400',
    },
    ...COURSES.slice(0, 3).map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      progress: `6 / ${c.totalExercises}`,
      pct: 12,
      fen: c.fen,
      arrows: [],
      orientation: (c.category === 'openings-black' ? 'b' : 'w') as 'w' | 'b',
      elo: c.eloTag,
    })),
  ];

  return (
    <div className="space-y-6 pb-8 max-w-6xl mx-auto">
      {/* Row 1: Clean NeoDashboard Coach Greeting + Primary Actions + Live Streak Card */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr] gap-4 items-stretch">
        <div className="card-surface rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <ChibiCoach
              variant="side"
              mood="coach"
              size="lg"
              className="flex-1"
              text="Ready to climb past Class C? Finish today's 3-step routine to stay sharp before Sunday."
              highlight="3-step routine"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onPlayQuick()}
              className="btn-3d-rose flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold cursor-pointer min-h-[46px] flex-1 sm:flex-none"
            >
              <Swords className="w-4 h-4" />
              <span>Play Now</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="btn-3d-dark flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer min-h-[46px] flex-1 sm:flex-none"
            >
              <span>Resume Path</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowInvite(true)}
              className="btn-3d-dark flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold cursor-pointer min-h-[46px]"
              aria-label="Invite friend"
            >
              <QrCode className="w-4 h-4" />
              <span className="hidden sm:inline">Invite</span>
            </button>
          </div>
        </div>

        {/* Streak & Wallet Summary Card */}
        <button
          type="button"
          onClick={onOpenProfile}
          className="card-surface rounded-3xl p-5 text-left flex flex-col justify-between gap-4 hover:border-[#C93D4C]/55 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={UI_ICONS.flame}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-12 h-12 object-contain shrink-0 drop-shadow-[0_6px_14px_rgba(240,107,120,0.38)]"
              />
              <div>
                <div className="font-display text-xl font-bold text-white leading-tight">
                  {streak} day streak
                </div>
                <div className="text-xs text-[#A6A0A8] mt-0.5">
                  Class C · Rating <span className="font-clock text-white">1240</span>
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#706B74] shrink-0" />
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-1">
            {WEEK_DAYS.map((d, i) => {
              const checked = i < Math.min(7, streak);
              return (
                <div key={`${d}-${i}`} className="flex flex-col items-center gap-1.5 flex-1">
                  <span className="text-[10.5px] font-semibold text-[#706B74]">{d}</span>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                      checked
                        ? 'bg-[#AD303C] border-[#D94A59] text-white'
                        : 'bg-[#1D1C24] border-[#2C2A34] text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                </div>
              );
            })}
          </div>
        </button>
      </section>

      {/* Row 2: NeoDashboard Daily Quests / Today's Routine */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              Today’s Plan
            </h2>
            <p className="text-xs text-[#A6A0A8]">
              {completedQuestsCount} / {dailyQuests.length} complete · Earn bonus{' '}
              <span className="font-clock text-[#F06B78]">+150 $CHESS</span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-24 sm:w-32 h-2 rounded-full bg-[#222129] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C93D4C] transition-all duration-300"
                style={{ width: `${Math.round((completedQuestsCount / dailyQuests.length) * 100)}%` }}
              />
            </div>
            <span className="font-clock text-xs font-semibold text-[#A6A0A8]">
              {completedQuestsCount}/{dailyQuests.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {dailyQuests.map((q, idx) => {
            const done = q.progress >= q.target;
            const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
            return (
              <motion.button
                key={q.id}
                type="button"
                onClick={q.onClick}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.22 }}
                className={`text-left rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3.5 cursor-pointer group ${
                  done
                    ? 'bg-[#121D16] border-[#2C5B37]'
                    : 'card-surface hover:border-[#C93D4C]/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={q.sprite}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 object-contain shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
                    />
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-white truncate">
                        {q.title}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#706B74] mt-0.5 font-clock">
                        <Clock className="w-3 h-3" />
                        <span>~{q.minutes} min</span>
                        <span>·</span>
                        <span className="text-[#F06B78]">+{q.reward}</span>
                      </div>
                    </div>
                  </div>
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
                  ) : (
                    <span className="text-[11px] font-bold text-[#F06B78] group-hover:translate-x-0.5 transition-transform shrink-0">
                      {q.cta} →
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#A6A0A8] leading-snug">{q.subtitle}</p>

                <div className="flex items-center gap-2.5">
                  <div className="flex-1 h-2 rounded-full bg-[#222129] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        done ? 'bg-[#4ADE80]' : 'bg-[#C93D4C]'
                      }`}
                      style={{ width: `${Math.max(done ? 100 : pct, 6)}%` }}
                    />
                  </div>
                  <span className="font-clock text-[11px] font-semibold text-[#A6A0A8]">
                    {q.progress}/{q.target}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Row 3: Recommended Courses Carousel (with real d4 Knight-move cover board!) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            Recommended Courses
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="text-xs font-semibold text-[#F06B78] hover:text-white cursor-pointer"
          >
            View all →
          </button>
        </div>

        <div className="flex lg:grid lg:grid-cols-4 gap-3.5 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory pb-1">
          {recommended.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onNavigate('courses')}
              className="snap-start shrink-0 w-[196px] sm:w-[220px] lg:w-auto text-left card-surface hover:border-[#C93D4C]/65 rounded-2xl overflow-hidden transition-all active:scale-[0.985] cursor-pointer flex flex-col"
            >
              <div className="relative w-full aspect-square overflow-hidden">
                <ChessBoard
                  fen={course.fen}
                  theme={activeTheme}
                  orientation={course.orientation}
                  crop={course.id === 'ruy-lopez' ? { colStart: 1, rowStart: 2, size: 5 } : undefined}
                  arrows={course.arrows}
                  showCoords={false}
                  interactive={false}
                />
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="font-display text-[15px] font-bold text-white truncate">
                    {course.title}
                  </div>
                  <div className="text-[11.5px] text-[#706B74] truncate mt-0.5">
                    {course.subtitle}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-clock text-[#A6A0A8]">
                    <span>Progress</span>
                    <span>{course.progress}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#222129] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C93D4C]"
                      style={{ width: `${Math.max(course.pct, 4)}%` }}
                    />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Row 4: Quick Access Feature Grid + Getting Started Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4 items-stretch">
        <div className="grid grid-cols-2 gap-3">
          {[
            {
              title: 'Daily Puzzle',
              sub: `Mate in 1 · +${PUZZLES[0].reward}`,
              sprite: UI_ICONS.puzzle,
              onClick: () => onNavigate('train'),
            },
            {
              title: 'Chess Empire',
              sub: `${balance.toLocaleString()} $CHESS`,
              sprite: UI_ICONS.home,
              onClick: onOpenEmpire,
            },
            {
              title: 'Royal Store',
              sub: `${activeTheme.name}`,
              sprite: BADGE_ICONS.openingsWhite,
              onClick: onOpenStore,
            },
            {
              title: 'Sunday Cup',
              sub: 'Starts Sun 19:00',
              sprite: UI_ICONS.trophy,
              onClick: () => onNavigate('tournament'),
            },
          ].map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={tile.onClick}
              className="card-surface hover:border-[#C93D4C]/60 rounded-2xl p-4 text-left flex items-center gap-3.5 transition-colors cursor-pointer"
            >
              <img
                src={tile.sprite}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-11 h-11 object-contain shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
              />
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-white truncate">
                  {tile.title}
                </div>
                <div className="text-[11px] text-[#706B74] truncate mt-0.5 font-clock">
                  {tile.sub}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Getting Started Academy Checklist */}
        <div className="card-surface rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F06B78]" />
              <h3 className="font-display text-sm font-bold text-white">Getting Started</h3>
            </div>
            <span className="font-clock text-xs text-[#A6A0A8]">
              {checklistDone}/{checklist.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#191820] hover:bg-[#22212B] border border-[#282730] text-left cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2 text-xs font-medium text-[#E8E2E4]">
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#5A5763] shrink-0" />
                  )}
                  <span className={item.done ? 'line-through text-[#706B74]' : ''}>
                    {item.label}
                  </span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#5A5763]" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Row 5: Recent Games */}
      <section className="card-surface rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-white">Recent Games</h2>
          <span className="text-xs text-[#706B74] font-clock">{recentMatches.length} played</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {recentMatches.slice(0, 6).map((m) => (
            <div
              key={m.id}
              className="relative rounded-xl bg-[#191820] border border-[#282730] px-4 py-3 flex items-center justify-between text-sm gap-3 overflow-hidden"
            >
              <span
                aria-hidden="true"
                className="absolute left-0 inset-y-2 w-[3px] rounded-r-full"
                style={{
                  backgroundColor:
                    m.result === 'win' ? '#4ADE80' : m.result === 'draw' ? '#94A3B8' : '#F87171',
                }}
              />
              <div className="min-w-0">
                <div className="font-semibold text-white truncate text-[13px]">vs {m.opponent}</div>
                <div className="text-[11px] text-[#706B74] mt-0.5">
                  {m.moves} moves · {m.when}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-clock text-[11px] text-[#A6A0A8]">+{m.reward}</span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                    m.result === 'win'
                      ? 'bg-[#173A22] text-[#4ADE80]'
                      : m.result === 'draw'
                        ? 'bg-[#26252E] text-[#A6A0A8]'
                        : 'bg-[#36151B] text-[#F87171]'
                  }`}
                >
                  {m.result === 'win' ? 'Win' : m.result === 'draw' ? 'Draw' : 'Loss'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Friend Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#131317] border border-[#2B2933] p-5 space-y-4 animate-soft-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Challenge a Friend</h3>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="p-2 text-[#A6A0A8] hover:text-white cursor-pointer"
                aria-label="Close invite modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#A6A0A8]">
              Share this instant 1v1 match link. Opens directly in mobile browsers and inside the app.
            </p>
            <div className="flex items-center gap-2 rounded-2xl bg-[#0B0B0E] border border-[#2B2933] p-2 pl-3">
              <span className="font-clock text-xs text-white truncate flex-1">{inviteLink}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="btn-3d-rose flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
