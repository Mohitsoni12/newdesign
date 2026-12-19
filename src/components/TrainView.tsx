import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Heart,
  HeartCrack,
  CheckCircle2,
  XCircle,
  Puzzle,
  Swords,
  Shield,
  SearchCode,
  Layers,
  Zap,
} from 'lucide-react';
import {
  BOTS,
  BoardTheme,
  BotProfile,
  CLASS_META,
  PUZZLES,
} from '../data/eliteData';
import { ChessBoard } from './ChessBoard';
import { ChibiCoach } from './ChibiCoach';
import { ChessPiece } from './ChessPieces';
import { playChessSound } from '../utils/audio';

interface TrainViewProps {
  theme: BoardTheme;
  balance: number;
  soundEnabled: boolean;
  solvedIds: string[];
  onSolvePuzzle: (puzzleId: string, reward: number) => void;
  onChallengeBot: (bot: BotProfile) => void;
}

type TrainScreen = 'hub' | 'puzzle' | 'bots';

export const TrainView: React.FC<TrainViewProps> = ({
  theme,
  balance,
  soundEnabled,
  solvedIds,
  onSolvePuzzle,
  onChallengeBot,
}) => {
  const [screen, setScreen] = useState<TrainScreen>('hub');
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [status, setStatus] = useState<'playing' | 'solved' | 'wrong' | 'out-of-hearts'>('playing');
  const [displayFen, setDisplayFen] = useState<string>(PUZZLES[0].fen);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [badges, setBadges] = useState<Record<string, 'correct' | 'wrong'>>({});

  const puzzle = PUZZLES[puzzleIdx];
  const alreadySolved = solvedIds.includes(puzzle.id);
  const solvedCount = useMemo(() => solvedIds.length, [solvedIds]);

  const loadPuzzle = (nextIndex: number, resetHearts = false) => {
    const safeIdx = (nextIndex + PUZZLES.length) % PUZZLES.length;
    setPuzzleIdx(safeIdx);
    setDisplayFen(PUZZLES[safeIdx].fen);
    setLastMove(null);
    setBadges({});
    setShowHint(false);
    setStatus('playing');
    if (resetHearts) setHearts(3);
  };

  const openPuzzleMode = (idx = 0) => {
    loadPuzzle(idx, true);
    setScreen('puzzle');
    playChessSound('tap', soundEnabled);
  };

  const handlePuzzleMove = (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => {
    if (status !== 'playing') return;
    const chess = new Chess(puzzle.fen);
    try {
      const move = chess.move({ from, to, promotion: promotion ?? 'q' });
      if (!move) return;

      if (move.san === puzzle.solutionSan) {
        setDisplayFen(chess.fen());
        setLastMove({ from: move.from, to: move.to });
        setBadges({ [move.to]: 'correct' });
        setStatus('solved');
        playChessSound('win', soundEnabled);
        if (!alreadySolved) {
          onSolvePuzzle(puzzle.id, puzzle.reward);
        }
      } else {
        setDisplayFen(chess.fen());
        setLastMove({ from: move.from, to: move.to });
        setBadges({ [move.to]: 'wrong' });
        playChessSound('wrong', soundEnabled);
        setHearts((prev) => Math.max(0, prev - 1));
        setStatus('wrong');
      }
    } catch {
      // ignore invalid
    }
  };

  const handleRetryWrong = () => {
    if (hearts <= 0) {
      setStatus('out-of-hearts');
      return;
    }
    setDisplayFen(puzzle.fen);
    setLastMove(null);
    setBadges({});
    setStatus('playing');
  };

  /* ============ FULL-SCREEN INTERACTIVE PUZZLE PLAYER (PDF p15, p16, p18, p19) ============ */
  if (screen === 'puzzle') {
    const pct = Math.round(((puzzleIdx + (status === 'solved' ? 1 : 0)) / PUZZLES.length) * 100);

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-[#0A0A0C] safe-pt safe-pb">
        {/* Out-of-Hearts Screen (exact PDF p15!) */}
        {status === 'out-of-hearts' ? (
          <div className="flex flex-col h-full justify-between px-6 py-10 max-w-md mx-auto w-full text-center">
            <div />
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="w-28 h-28 rounded-3xl bg-[#2A1014] border border-[#DC2638]/40 flex items-center justify-center shadow-[0_12px_32px_rgba(220,38,56,0.28)]">
                <HeartCrack className="w-16 h-16 text-[#EF4444]" strokeWidth={2.2} />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-white leading-snug max-w-[280px]">
                Not this time! Keep practising, then give it another go.
              </h2>
            </motion.div>
            <button
              type="button"
              onClick={() => setScreen('hub')}
              className="btn-3d-rose w-full py-4 rounded-2xl text-[16px] font-extrabold cursor-pointer"
            >
              Continue
            </button>
          </div>
        ) : (
          <>
            {/* Top Bar: Rounded Square Back + Progress Bar Pill + 3 Pink Hearts (PDF p18/p19) */}
            <header className="flex items-center gap-3 px-4 h-16 shrink-0">
              <button
                type="button"
                onClick={() => setScreen('hub')}
                className="w-11 h-11 rounded-2xl bg-[#161519] border border-[#2C2A30] border-b-[3px] border-b-[#0E0D10] flex items-center justify-center text-white cursor-pointer shrink-0 active:translate-y-0.5"
                aria-label="Back to Train hub"
              >
                <ChevronLeft className="w-6 h-6" strokeWidth={2.8} />
              </button>
              <div className="flex-1 h-3 rounded-full bg-[#242228] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#D94654]"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(8, pct)}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <div className="flex items-center gap-1 shrink-0" aria-label={`${hearts} hearts left`}>
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`w-5 h-5 transition-transform duration-200 ${
                      i < hearts
                        ? 'text-[#FF4F87] fill-[#FF4F87] scale-100'
                        : 'text-[#312D35] fill-[#242127] scale-90'
                    }`}
                  />
                ))}
              </div>
            </header>

            <div className="flex-1 overflow-y-auto flex flex-col items-center justify-start sm:justify-center gap-3 pb-4 no-scrollbar">
              <div className="w-full max-w-[460px] px-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[19px] font-extrabold text-white">
                    {puzzle.title}
                  </h2>
                  <span className="font-clock text-xs font-bold text-[#F06B78]">
                    +{puzzle.reward} $CHESS
                  </span>
                </div>
                <ChibiCoach
                  variant="side"
                  size="md"
                  mood={
                    status === 'solved'
                      ? 'happy'
                      : status === 'wrong' || showHint
                        ? 'thinking'
                        : 'calm'
                  }
                  text={
                    status === 'solved'
                      ? `Exact move ${puzzle.solutionSan}. Clean vision under pressure.`
                      : status === 'wrong'
                        ? `Check the opponent's threats first and look for a stronger forcing move.`
                        : showHint
                          ? puzzle.hint
                          : `${puzzle.theme} · White to move. Find the single best move.`
                  }
                  highlight={status === 'solved' ? puzzle.solutionSan : puzzle.theme}
                />
              </div>

              {/* Full-bleed edge-to-edge interactive board with yellow highlights & green/red corner badges */}
              <div className="w-full max-w-[460px] sm:rounded-2xl overflow-hidden border-y sm:border border-[#26242A]">
                <ChessBoard
                  fen={displayFen}
                  theme={theme}
                  interactive={status === 'playing'}
                  highlightColor="yellow"
                  lastMove={lastMove}
                  squareBadges={badges}
                  onMove={handlePuzzleMove}
                />
              </div>
            </div>

            {/* Bottom Dynamic Drawer: p19 centered Hint | p18 Green You found it! | p16 Crimson Retry */}
            <AnimatePresence mode="wait">
              {status === 'solved' ? (
                <motion.div
                  key="solved-sheet"
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 60, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="bg-[#0F2312] border-t border-[#2D5E2E] px-4 pt-4 pb-5 shrink-0 safe-pb"
                >
                  <div className="max-w-[460px] mx-auto space-y-3">
                    <div className="flex items-center gap-2 text-[#5AD149] font-display font-extrabold text-[17px]">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>You found it!</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadPuzzle(puzzleIdx + 1)}
                      className="btn-3d-green w-full py-3.5 rounded-2xl text-[16px] font-extrabold cursor-pointer min-h-[52px]"
                    >
                      I’ve got this!
                    </button>
                  </div>
                </motion.div>
              ) : status === 'wrong' ? (
                <motion.div
                  key="wrong-sheet"
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 60, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="bg-[#291015] border-t border-[#6D2230] px-4 pt-4 pb-5 shrink-0 safe-pb"
                >
                  <div className="max-w-[460px] mx-auto space-y-3">
                    <div className="flex items-center gap-2 text-[#F87171] font-display font-bold text-sm">
                      <XCircle className="w-5 h-5 shrink-0" />
                      <span>{puzzle.hint}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRetryWrong}
                      className="btn-3d-red w-full py-3.5 rounded-2xl text-[16px] font-extrabold cursor-pointer min-h-[52px]"
                    >
                      {hearts <= 0 ? 'Continue' : 'Retry'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="hint-footer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-5 px-4 flex justify-center shrink-0 safe-pb"
                >
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="btn-3d-dark flex items-center gap-2 px-7 py-3 rounded-2xl text-[15px] font-extrabold cursor-pointer min-h-[48px]"
                  >
                    <Lightbulb className="w-4 h-4 text-[#F5EBED]" />
                    <span>Hint</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    );
  }

  /* ============ AI BOTS SPARRING LIST ============ */
  if (screen === 'bots') {
    return (
      <div className="space-y-5 pb-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setScreen('hub')}
              className="w-10 h-10 rounded-xl bg-[#141416] border border-[#2C2A30] flex items-center justify-center text-white cursor-pointer"
              aria-label="Back to Train hub"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white">AI Bots</h1>
              <p className="text-xs text-[#A69FA4]">8 sparring opponents · Class D to Elite</p>
            </div>
          </div>
        </div>

        <ChibiCoach
          variant="side"
          size="sm"
          mood="calm"
          text="Pick a bot slightly above your rating—pressure exposes weak squares fastest."
          highlight="slightly above"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {BOTS.map((bot) => {
            const meta = CLASS_META[bot.tier];
            return (
              <div
                key={bot.id}
                className="rounded-2xl bg-[#141416] border border-[#26242A] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-extrabold text-lg text-[#0A0A0C] shrink-0"
                      style={{ backgroundColor: meta.color }}
                    >
                      {bot.displayName[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-base text-white truncate">
                        {bot.displayName}
                      </div>
                      <div className="text-xs text-[#A69FA4] font-clock">
                        {bot.rating} · {bot.tier}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#A69FA4] leading-relaxed">{bot.bio}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onChallengeBot(bot)}
                  className="btn-3d-rose w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer min-h-[42px]"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Challenge</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* ============ EXACT DESIGNSAMPLE.pdf p14 "Tools" / "Train" HUB ============ */
  const tacticsCards: Array<{
    id: string;
    title: string;
    subtitle: string;
    badgeColor: string;
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
  }> = [
    {
      id: 'puzzle',
      title: 'Puzzle',
      subtitle: `Find the best move, one puzzle at a time. (${solvedCount}/${PUZZLES.length})`,
      badgeColor: '#D94654',
      icon: Puzzle,
      action: () => openPuzzleMode(0),
    },
    {
      id: 'bots',
      title: 'AI Bots',
      subtitle: 'Spar 8 club & master personalities from Class D to Elite.',
      badgeColor: '#E07A3D',
      icon: Swords,
      action: () => setScreen('bots'),
    },
    {
      id: 'blunder',
      title: 'Blunder Check',
      subtitle: 'Spot the danger before you play.',
      badgeColor: '#EAB308',
      icon: SearchCode,
      action: () => openPuzzleMode(1),
    },
    {
      id: 'defense',
      title: 'Tactical Defense',
      subtitle: 'Spot threats and find a way to hold.',
      badgeColor: '#C93D4C',
      icon: Shield,
      action: () => openPuzzleMode(2),
    },
    {
      id: 'themes',
      title: 'Puzzles by theme',
      subtitle: 'Pick a motif and sharpen forcing lines.',
      badgeColor: '#B84B78',
      icon: Layers,
      action: () => openPuzzleMode(3),
    },
  ];

  return (
    <div className="space-y-5 pb-8 max-w-3xl mx-auto">
      {/* Header matching PDF p14 */}
      <div className="flex items-center justify-between pt-1">
        <h1 className="font-display text-[28px] font-extrabold text-white tracking-tight">
          Train
        </h1>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#161519] border border-[#2C2A30] font-clock text-sm font-extrabold text-[#F06B78]">
          <Zap className="w-4 h-4 fill-[#F06B78] text-[#F06B78]" />
          <span>{Math.min(999, balance)}</span>
        </div>
      </div>

      {/* Exact PDF p14 Hero Crimson/Rose Card: "Correct my mistakes" + White Knight + ?? */}
      <button
        type="button"
        onClick={() => openPuzzleMode(0)}
        className="w-full text-left relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#8D1E2E] via-[#AD303C] to-[#741B25] border border-[#C93D4C]/70 border-b-[4px] border-b-[#4F1119] p-5 flex items-center justify-between gap-4 cursor-pointer active:translate-y-0.5 transition-transform shadow-[0_10px_28px_rgba(173,48,60,0.3)]"
      >
        <div className="space-y-1 z-10">
          <h2 className="font-display text-[20px] font-extrabold text-white leading-tight">
            Correct my mistakes
          </h2>
          <p className="text-[13px] text-white/85">Turn your mistakes into practice.</p>
        </div>

        <div className="relative flex items-center shrink-0 pr-1">
          <span className="absolute -top-3 -right-1 px-2 py-0.5 rounded-md bg-white text-[10px] font-extrabold text-[#8D1E2E] shadow">
            PRO
          </span>
          <ChessPiece color="w" type="n" className="w-14 h-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)] -mr-2" />
          <div className="w-12 h-12 rounded-xl bg-[#DC2638] border-b-[4px] border-[#8E1522] flex items-center justify-center font-display font-extrabold text-xl text-white rotate-[6deg] shadow-lg">
            ??
          </div>
        </div>
      </button>

      {/* Tactics Section matching PDF p14 */}
      <section className="space-y-3">
        <h2 className="font-display text-[20px] font-extrabold text-white">Tactics</h2>
        <div className="space-y-2.5">
          {tacticsCards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={item.action}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.22 }}
                className="w-full text-left rounded-2xl bg-[#141416] hover:bg-[#1B1A1F] border border-[#26242A] hover:border-[#C93D4C]/60 px-4 py-4 flex items-center gap-4 cursor-pointer active:scale-[0.99] transition-all"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)]"
                  style={{ backgroundColor: `${item.badgeColor}22` }}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[17px] font-extrabold text-white leading-tight">
                    {item.title}
                  </div>
                  <p className="text-[12.5px] text-[#A69FA4] leading-snug mt-0.5 line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#70696E] shrink-0" />
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
