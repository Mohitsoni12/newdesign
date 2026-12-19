import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  ArrowRight,
  ArrowDown,
  Check,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';
import { BOARD_THEMES, NavTab } from '../data/eliteData';
import {
  BADGE_ICONS,
  CHIBI_PORTRAITS,
  RANK_BADGES,
  UI_ICONS,
} from '../data/spriteAssets';
import { ChessBoard } from './ChessBoard';
import { ChibiCoach } from './ChibiCoach';
import { LEARN_TO_PLAY_ARROWS, LEARN_TO_PLAY_FEN } from './CoursesView';

interface LandingViewProps {
  onLaunchApp: (initialTab?: NavTab) => void;
}

type PreviewTabId = 'learning' | 'review' | 'analysis' | 'puzzles' | 'stats';
type LandingStep = 'hero' | 'welcome' | 'goal';

const PREVIEW_TABS: Array<{
  id: PreviewTabId;
  label: string;
  sprite: string;
  title: string;
  coachLine: string;
  fen: string;
  arrows?: Array<{ from: string; to: string; color?: string; style?: 'straight' | 'knight' }>;
}> = [
  {
    id: 'learning',
    label: 'Learning',
    sprite: UI_ICONS.courses,
    title: 'Interactive Academy Path',
    coachLine: 'Attack the center and keep every piece active. Tap Launch App to try your first drill.',
    fen: LEARN_TO_PLAY_FEN,
    arrows: LEARN_TO_PLAY_ARROWS,
  },
  {
    id: 'review',
    label: 'Game review',
    sprite: BADGE_ICONS.mistakes,
    title: 'Plain-English Blunder Review',
    coachLine: 'Spot missed tactics immediately after every rapid match against calibrated club bots.',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    arrows: [{ from: 'c4', to: 'f7', color: '#F06B78' }],
  },
  {
    id: 'analysis',
    label: 'Analysis',
    sprite: BADGE_ICONS.defense,
    title: 'Tactical Line Explorer',
    coachLine: 'See key diagonals, forks, and knight outposts directly on your custom rose-crimson board.',
    fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    arrows: [{ from: 'b5', to: 'c6', color: '#22D3EE' }],
  },
  {
    id: 'puzzles',
    label: 'Puzzles',
    sprite: UI_ICONS.puzzle,
    title: '3-Heart Tactical Puzzles',
    coachLine: 'Sharpen mating patterns and back-rank combinations with instant smooth move feedback.',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    arrows: [{ from: 'd1', to: 'd8', color: '#4ADE80' }],
  },
  {
    id: 'stats',
    label: 'Statistics',
    sprite: UI_ICONS.trophy,
    title: 'Class D → Elite Progression',
    coachLine: 'Track your 7-day streaks, Sunday Promotion Cup standings, and unlock prestige badges.',
    fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 3',
  },
];

const MENU_FEATURES: Array<{ label: string; sprite: string; tab: NavTab }> = [
  { label: 'Academy Coach', sprite: CHIBI_PORTRAITS.coach, tab: 'home' },
  { label: 'Tactics Drills', sprite: UI_ICONS.puzzle, tab: 'train' },
  { label: 'Play Bots', sprite: BADGE_ICONS.counters, tab: 'train' },
  { label: 'Course Paths', sprite: UI_ICONS.courses, tab: 'courses' },
  { label: 'Global Lounge', sprite: UI_ICONS.chat, tab: 'chat' },
  { label: 'Sunday Cup', sprite: UI_ICONS.trophy, tab: 'tournament' },
  { label: 'Blunder Check', sprite: BADGE_ICONS.blunder, tab: 'train' },
  { label: 'Opening Trainer', sprite: BADGE_ICONS.openingsWhite, tab: 'courses' },
  { label: 'Black Defenses', sprite: BADGE_ICONS.openingsBlack, tab: 'courses' },
  { label: 'Mistake Review', sprite: BADGE_ICONS.mistakes, tab: 'train' },
  { label: 'Tactical Defense', sprite: BADGE_ICONS.defense, tab: 'train' },
  { label: 'Streak Rewards', sprite: UI_ICONS.flame, tab: 'home' },
];

const GOALS: Array<{
  id: string;
  title: string;
  sub: string;
  sprite: string;
  tab: NavTab;
}> = [
  {
    id: 'basics',
    title: 'Rules & basics of the game',
    sub: 'Guided visual academy path from move one',
    sprite: UI_ICONS.courses,
    tab: 'courses',
  },
  {
    id: 'calc',
    title: 'Calculation & Tactics',
    sub: 'Forcing mates, forks & 3-heart puzzles',
    sprite: UI_ICONS.puzzle,
    tab: 'train',
  },
  {
    id: 'openings',
    title: 'Openings & Repertoire',
    sub: 'Italian Game, Ruy Lopez, Sicilian & Caro-Kann',
    sprite: BADGE_ICONS.openingsWhite,
    tab: 'courses',
  },
  {
    id: 'bots',
    title: 'Play Calibrated Bots',
    sub: 'Spar Class D through Elite club opponents',
    sprite: BADGE_ICONS.counters,
    tab: 'train',
  },
  {
    id: 'lounge',
    title: 'Compete in Sunday Cup & Lounge',
    sub: 'Climb from Class D to Elite with your club',
    sprite: UI_ICONS.trophy,
    tab: 'tournament',
  },
];

export const LandingView: React.FC<LandingViewProps> = ({ onLaunchApp }) => {
  const [step, setStep] = useState<LandingStep>('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<PreviewTabId>('learning');
  const [selectedGoal, setSelectedGoal] = useState<string>('basics');

  const activePreview =
    PREVIEW_TABS.find((t) => t.id === previewTab) ?? PREVIEW_TABS[0];

  /* ==================== WELCOME STEP (Image 3: image_f1b5cbc7.png) ==================== */
  if (step === 'welcome') {
    const cards = [
      { title: 'Blunder Review', sprite: BADGE_ICONS.mistakes },
      { title: 'Analysis', sprite: BADGE_ICONS.defense },
      { title: 'Sunday Cup', sprite: UI_ICONS.trophy },
      { title: 'Learn & Review', sprite: UI_ICONS.courses },
      { title: 'Free Courses', sprite: BADGE_ICONS.openingsWhite },
      { title: 'Puzzles', sprite: UI_ICONS.puzzle },
    ];

    return (
      <div className="min-h-dvh bg-[#0B0B0E] text-white flex flex-col justify-between px-5 py-6 max-w-md mx-auto safe-pt safe-pb">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep('hero')}
            className="w-10 h-10 rounded-xl bg-[#141318] border border-[#282530] flex items-center justify-center text-white cursor-pointer"
            aria-label="Back to landing"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="px-3.5 py-1.5 rounded-xl bg-[#141318] border border-[#282530] text-xs font-bold text-[#D6CFD3]">
            EliteChess Web
          </span>
        </div>

        <div className="space-y-3 my-auto py-8">
          <div className="grid grid-cols-3 gap-2.5">
            {cards.slice(0, 3).map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl bg-[#131317] border border-[#26252D] p-3.5 flex flex-col items-center justify-center gap-2.5 aspect-square text-center"
              >
                <img
                  src={c.sprite}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-contain drop-shadow-[0_6px_12px_rgba(173,48,60,0.28)]"
                />
                <span className="text-[11px] font-extrabold text-white leading-tight">
                  {c.title}
                </span>
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2.5 pl-4">
            {cards.slice(3, 6).map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14 + i * 0.05 }}
                className="rounded-2xl bg-[#131317] border border-[#26252D] p-3.5 flex flex-col items-center justify-center gap-2.5 aspect-square text-center"
              >
                <img
                  src={c.sprite}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 object-contain drop-shadow-[0_6px_12px_rgba(173,48,60,0.28)]"
                />
                <span className="text-[11px] font-extrabold text-white leading-tight">
                  {c.title}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-3 text-center">
          <h2 className="font-display text-2xl font-black text-white leading-tight">
            Your next great move starts here.
          </h2>
          <button
            type="button"
            onClick={() => setStep('goal')}
            className="btn-3d-rose w-full py-3.5 rounded-2xl text-[15px] font-extrabold cursor-pointer"
          >
            I&apos;m in!
          </button>
          <button
            type="button"
            onClick={() => onLaunchApp('home')}
            className="btn-3d-dark w-full py-3.5 rounded-2xl text-sm font-bold cursor-pointer"
          >
            Launch App directly
          </button>
        </div>
      </div>
    );
  }

  /* ==================== GOAL PICKER STEP (Image 4: image_61b4b7cd.png) ==================== */
  if (step === 'goal') {
    const chosenGoalObj = GOALS.find((g) => g.id === selectedGoal) ?? GOALS[0];

    return (
      <div className="min-h-dvh bg-[#0B0B0E] text-white flex flex-col px-5 py-5 max-w-md mx-auto safe-pt safe-pb">
        <div className="flex items-center gap-3 mb-4">
          <button
            type="button"
            onClick={() => setStep('welcome')}
            className="w-10 h-10 rounded-xl bg-[#141318] border border-[#282530] flex items-center justify-center text-white cursor-pointer shrink-0"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 h-2.5 rounded-full bg-[#242228] overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-[#E05160]" />
          </div>
        </div>

        <div className="mb-3">
          <ChibiCoach
            variant="side"
            size="md"
            mood="coach"
            text="What do you want to work on first?"
            highlight="work on"
          />
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto no-scrollbar pb-4">
          {GOALS.map((g) => {
            const active = selectedGoal === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGoal(g.id)}
                className={`w-full rounded-2xl px-4 py-3.5 border flex items-center gap-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#221318] border-[#E05160] shadow-[0_6px_18px_rgba(224,81,96,0.2)]'
                    : 'bg-[#131317] border-[#26252D] hover:border-[#3A3542]'
                }`}
              >
                <img
                  src={g.sprite}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-contain shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-display text-sm font-extrabold text-white">
                    {g.title}
                  </div>
                  <div className="text-xs text-[#9E979F] mt-0.5">{g.sub}</div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    active ? 'border-[#FF6B7B] bg-[#E05160]' : 'border-[#4A4552]'
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onLaunchApp(chosenGoalObj.tab)}
          className="btn-3d-rose w-full py-3.5 rounded-2xl text-[15px] font-extrabold cursor-pointer mt-2"
        >
          Continue to App
        </button>
      </div>
    );
  }

  /* ==================== MAIN HERO LANDING PAGE (Image 1 & Menu Image 2) ==================== */
  return (
    <div
      className="min-h-dvh bg-[#0B0B0E] text-[#F6F2F3] relative overflow-x-hidden"
      style={{
        backgroundImage:
          'linear-gradient(180deg, rgba(173,48,60,0.12) 0%, rgba(11,11,14,0.96) 44%, #0B0B0E 100%), repeating-conic-gradient(rgba(173,48,60,0.06) 0% 25%, transparent 0% 50%)',
        backgroundSize: '100% 100%, 76px 76px',
      }}
    >
      {/* Floating Rounded Mobile/Web Top Navbar (Image 1 exact geometry) */}
      <div className="sticky top-0 z-40 px-3 pt-3 safe-pt">
        <header className="max-w-3xl mx-auto rounded-2xl bg-[#131217]/95 backdrop-blur-md border border-[#2D2834] px-3.5 h-15 flex items-center justify-between gap-2 shadow-[0_14px_34px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C93D4C] to-[#741B25] flex items-end justify-center overflow-hidden border border-[#F06B78]/40 shrink-0">
              <img
                src={CHIBI_PORTRAITS.coach}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain object-bottom"
              />
            </div>
            <div className="leading-none">
              <div className="font-display text-base font-black tracking-tight text-white">
                Elite<span className="text-[#F06B78]">Chess</span>
              </div>
              <div className="text-[10px] font-bold text-[#9C949C] mt-0.5">
                Academy &amp; Arena
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Explicitly NON-FUNCTIONAL Install APK button as requested by user */}
            <button
              type="button"
              onClick={() => {
                /* Intentionally non-functional APK install button per user request */
              }}
              aria-disabled="true"
              title="Android APK download coming soon"
              className="btn-3d-rose px-4 h-10 rounded-xl text-xs font-extrabold tracking-tight opacity-95 cursor-default select-none"
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="w-10 h-10 rounded-xl bg-[#1B1921] hover:bg-[#26222D] border border-[#2F2A36] flex items-center justify-center text-white cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>
      </div>

      {/* Main Hero Content */}
      <main className="max-w-3xl mx-auto px-4 pt-9 pb-14 space-y-8">
        <section className="text-center space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-1.5"
          >
            <h1 className="font-display text-[36px] sm:text-5xl font-black tracking-tight leading-[1.06] text-white">
              Get better at chess.
              <span className="block text-[#F06B78] mt-1">Learn, review, train.</span>
            </h1>
          </motion.div>

          <p className="text-[14.5px] sm:text-base text-[#B8B0B6] leading-relaxed max-w-md mx-auto">
            Courses guided by a coach, your games explained in plain words, puzzles at your level. And a club lounge that keeps you sharp.
          </p>

          {/* Primary Launch App CTA + Secondary Tools/Setup CTA */}
          <div className="max-w-sm mx-auto space-y-3 pt-1">
            <button
              type="button"
              onClick={() => onLaunchApp('home')}
              className="btn-3d-rose w-full py-4 rounded-2xl text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Launch App</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('landing-tools-preview');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-3d-dark w-full py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>See all the tools</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>

          {/* Unboxed clean social proof line matching Image 1 */}
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-semibold text-[#C8C0C6]">
            <span className="inline-flex items-center gap-1 text-[#4ADE80]">
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
              Free web app
            </span>
            <span className="text-[#6E6770]">·</span>
            <span>No credit card required</span>
            <span className="text-[#6E6770]">·</span>
            <button
              type="button"
              onClick={() => setStep('welcome')}
              className="text-[#FF8592] hover:underline cursor-pointer"
            >
              Guided setup →
            </button>
          </div>
        </section>

        {/* Feature Switcher Tabs + Interactive Live Board Showcase Frame (Image 1 lower half) */}
        <section id="landing-tools-preview" className="space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PREVIEW_TABS.map((t) => {
              const active = previewTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPreviewTab(t.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#231318] border-[#E05160] text-white shadow-[0_6px_16px_rgba(224,81,96,0.25)]'
                      : 'bg-[#141318] border-[#282530] text-[#B8B0B6] hover:text-white'
                  }`}
                >
                  <img
                    src={t.sprite}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 object-contain shrink-0"
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Browser/App Frame Preview */}
          <div className="rounded-3xl bg-[#131218] border border-[#2C2632] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#24202A] bg-[#18161E]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
              </div>
              <span className="text-[11px] font-bold text-[#A69FA4]">
                {activePreview.title}
              </span>
              <button
                type="button"
                onClick={() => onLaunchApp('home')}
                className="text-[11px] font-extrabold text-[#FF7A87] hover:underline cursor-pointer"
              >
                Open →
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3 bg-[#0E0D12]">
              <ChibiCoach
                variant="side"
                size="sm"
                mood="coach"
                flushBottom
                text={activePreview.coachLine}
                highlight="Launch App"
              />
              <div className="max-w-[340px] mx-auto rounded-2xl overflow-hidden border border-[#2C2632]">
                <ChessBoard
                  fen={activePreview.fen}
                  theme={BOARD_THEMES[0]}
                  arrows={activePreview.arrows ?? []}
                  showCoords={false}
                  interactive={false}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Rank Ladder Strip showcasing all 5 Nano-Banana Chibi Rank Badges */}
        <section className="rounded-3xl bg-[#131218] border border-[#282430] p-5 space-y-4 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#F06B78]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Class D to Elite Ladder</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {(['Class D', 'Class C', 'Class B', 'Class A', 'Elite'] as const).map((tier) => (
              <div key={tier} className="flex flex-col items-center gap-1.5">
                <img
                  src={RANK_BADGES[tier]}
                  alt={tier}
                  referrerPolicy="no-referrer"
                  className="w-13 h-13 sm:w-16 sm:h-16 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
                />
                <span className="text-[10px] sm:text-xs font-extrabold text-[#E2DCE0]">
                  {tier}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onLaunchApp('home')}
            className="btn-3d-rose w-full sm:w-auto sm:px-8 py-3 rounded-2xl text-sm font-extrabold cursor-pointer"
          >
            Enter EliteChess Web App →
          </button>
        </section>
      </main>

      {/* ==================== FULL-SCREEN MOBILE MENU DRAWER (Image 2: image_ef4be42b.png) ==================== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#0B0B0E] flex flex-col safe-pt safe-pb"
          >
            <div className="max-w-md w-full mx-auto flex flex-col h-full px-4 py-4">
              {/* Top header */}
              <div className="flex items-center justify-between pb-4 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C93D4C] to-[#741B25] flex items-end justify-center overflow-hidden">
                    <img
                      src={CHIBI_PORTRAITS.coach}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 object-contain object-bottom"
                    />
                  </div>
                  <span className="font-display text-lg font-black text-white">
                    Elite<span className="text-[#F06B78]">Chess</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="w-10 h-10 rounded-xl bg-[#16151C] border border-[#2C2834] flex items-center justify-center text-white cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Menu Body */}
              <div className="flex-1 overflow-y-auto space-y-5 no-scrollbar pb-4">
                {/* 2x2 Primary Quick Tiles */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'Courses', sprite: UI_ICONS.courses, tab: 'courses' as NavTab },
                    { label: 'Train Tactics', sprite: UI_ICONS.puzzle, tab: 'train' as NavTab },
                    { label: 'Global Chat', sprite: UI_ICONS.chat, tab: 'chat' as NavTab },
                    { label: 'Sunday Cup', sprite: UI_ICONS.trophy, tab: 'tournament' as NavTab },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLaunchApp(item.tab);
                      }}
                      className="rounded-2xl bg-[#131317] hover:bg-[#1B1921] border border-[#282530] px-3.5 py-3 flex items-center gap-2.5 text-left cursor-pointer transition-colors"
                    >
                      <img
                        src={item.sprite}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 object-contain shrink-0"
                      />
                      <span className="font-display text-xs font-extrabold text-white">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* FEATURES 2-column grid matching Image 2 */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-extrabold tracking-widest text-[#8E8790] uppercase px-1">
                    Features
                  </div>
                  <div className="rounded-3xl bg-[#131317] border border-[#26252D] p-3.5 grid grid-cols-2 gap-x-3 gap-y-3">
                    {MENU_FEATURES.map((f) => (
                      <button
                        key={f.label}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onLaunchApp(f.tab);
                        }}
                        className="flex items-center gap-2.5 py-1 text-left hover:text-[#FF8592] transition-colors cursor-pointer"
                      >
                        <img
                          src={f.sprite}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 object-contain shrink-0"
                        />
                        <span className="text-xs font-bold text-[#F2ECEE] leading-tight">
                          {f.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pinned Bottom Dual Bar: Non-functional Install + Working Launch App (Image 2 exact!) */}
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#22202A] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    /* Intentionally non-functional APK install button per user request */
                  }}
                  aria-disabled="true"
                  title="Android APK download coming soon"
                  className="btn-3d-rose py-3.5 rounded-2xl text-sm font-extrabold opacity-95 cursor-default select-none"
                >
                  Install
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLaunchApp('home');
                  }}
                  className="btn-3d-dark py-3.5 rounded-2xl text-sm font-extrabold cursor-pointer"
                >
                  Launch App
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
