import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Lightbulb, ArrowRight, RotateCcw, Swords, CheckCircle2 } from 'lucide-react';
import {
  BOTS,
  BoardTheme,
  BotProfile,
  CLASS_META,
  PUZZLES,
} from '../data/eliteData';
import { ChessBoard } from './ChessBoard';
import { playChessSound } from '../utils/audio';

interface TrainViewProps {
  theme: BoardTheme;
  soundEnabled: boolean;
  solvedIds: string[];
  onSolvePuzzle: (puzzleId: string, reward: number) => void;
  onChallengeBot: (bot: BotProfile) => void;
}

export const TrainView: React.FC<TrainViewProps> = ({
  theme,
  soundEnabled,
  solvedIds,
  onSolvePuzzle,
  onChallengeBot,
}) => {
  const [mode, setMode] = useState<'puzzles' | 'bots'>('puzzles');
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<'playing' | 'solved' | 'wrong'>('playing');
  const [displayFen, setDisplayFen] = useState<string>(PUZZLES[0].fen);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);

  const puzzle = PUZZLES[puzzleIdx];
  const alreadySolved = solvedIds.includes(puzzle.id);

  const loadPuzzle = (nextIndex: number) => {
    const safeIdx = (nextIndex + PUZZLES.length) % PUZZLES.length;
    setPuzzleIdx(safeIdx);
    setDisplayFen(PUZZLES[safeIdx].fen);
    setLastMove(null);
    setShowHint(false);
    setStatus('playing');
  };

  const handlePuzzleMove = (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => {
    if (status === 'solved') return;
    const chess = new Chess(puzzle.fen);
    try {
      const move = chess.move({ from, to, promotion: promotion ?? 'q' });
      if (!move) return;

      if (move.san === puzzle.solutionSan) {
        setDisplayFen(chess.fen());
        setLastMove({ from: move.from, to: move.to });
        setStatus('solved');
        playChessSound('win', soundEnabled);
        if (!alreadySolved) {
          onSolvePuzzle(puzzle.id, puzzle.reward);
        }
      } else {
        setDisplayFen(chess.fen());
        setLastMove({ from: move.from, to: move.to });
        setStatus('wrong');
        playChessSound('wrong', soundEnabled);
        window.setTimeout(() => {
          setDisplayFen(puzzle.fen);
          setLastMove(null);
          setStatus('playing');
        }, 650);
      }
    } catch {
      // ignore invalid
    }
  };

  const solvedCount = useMemo(() => solvedIds.length, [solvedIds]);

  return (
    <div className="space-y-5 pb-8">
      {/* Segmented switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F7F3F4]">Train</h1>
          <p className="text-xs text-[#A39BA0] mt-0.5">
            {solvedCount} / {PUZZLES.length} puzzles solved <span aria-hidden="true">·</span> 8 sparring bots
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#151418] border border-[#2C2831]">
          <button
            type="button"
            onClick={() => setMode('puzzles')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
              mode === 'puzzles'
                ? 'bg-[#AD303C] text-white'
                : 'text-[#A39BA0] hover:text-white'
            }`}
          >
            Puzzles
          </button>
          <button
            type="button"
            onClick={() => setMode('bots')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
              mode === 'bots'
                ? 'bg-[#AD303C] text-white'
                : 'text-[#A39BA0] hover:text-white'
            }`}
          >
            AI Bots
          </button>
        </div>
      </div>

      {mode === 'puzzles' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,480px)_1fr] gap-6 items-start">
          {/* Full-width interactive puzzle board */}
          <div className="-mx-4 sm:mx-0 sm:rounded-2xl overflow-hidden border-y sm:border border-[#2C2831]">
            <ChessBoard
              fen={displayFen}
              theme={theme}
              interactive={status !== 'solved'}
              lastMove={lastMove}
              onMove={handlePuzzleMove}
            />
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl bg-[#151418] border border-[#2C2831] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-[#A39BA0]">
                  {puzzle.theme} <span aria-hidden="true">·</span> Rated{' '}
                  <span className="font-clock text-[#F7F3F4]">{puzzle.rating}</span>
                </div>
                <span className="font-clock text-xs text-[#F5EBED]">+{puzzle.reward} $CHESS</span>
              </div>

              <h2 className="font-display text-xl font-bold text-[#F7F3F4]">{puzzle.title}</h2>

              <p className="text-sm text-[#A39BA0]">
                {status === 'solved'
                  ? `Best move ${puzzle.solutionSan}. Nice calculation.`
                  : status === 'wrong'
                    ? 'Not quite — try another forcing move.'
                    : 'White to move. Tap a piece to find the winning move.'}
              </p>

              {showHint && status !== 'solved' && (
                <div className="rounded-xl bg-[#1E1C22] border border-[#B63643]/40 p-3 text-xs text-[#F5EBED]">
                  Hint: {puzzle.hint}
                </div>
              )}

              {status === 'solved' && (
                <div className="flex items-center gap-2 text-xs font-medium text-[#6EE7B7]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{alreadySolved ? 'Solved earlier' : `Earned +${puzzle.reward} $CHESS`}</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  disabled={status === 'solved'}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E1C22] hover:bg-[#2C2831] disabled:opacity-40 border border-[#2C2831] text-xs font-semibold text-[#F7F3F4] cursor-pointer min-h-[42px]"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>Hint</span>
                </button>
                <button
                  type="button"
                  onClick={() => loadPuzzle(puzzleIdx)}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E1C22] hover:bg-[#2C2831] border border-[#2C2831] text-xs font-semibold text-[#F7F3F4] cursor-pointer min-h-[42px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => loadPuzzle(puzzleIdx + 1)}
                  className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#AD303C] hover:bg-[#B63643] text-xs font-semibold text-white cursor-pointer min-h-[42px]"
                >
                  <span>Next Puzzle</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Puzzle selector strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PUZZLES.map((p, i) => {
                const isSolved = solvedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadPuzzle(i)}
                    className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      i === puzzleIdx
                        ? 'bg-[#AD303C]/18 border-[#B63643]'
                        : 'bg-[#151418] border-[#2C2831] hover:border-[#413A47]'
                    }`}
                  >
                    <div className="text-xs font-clock text-[#A39BA0] flex items-center justify-between">
                      <span>#{i + 1}</span>
                      {isSolved && <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" />}
                    </div>
                    <div className="text-xs font-semibold text-[#F7F3F4] truncate mt-1">
                      {p.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {BOTS.map((bot) => {
            const meta = CLASS_META[bot.tier];
            return (
              <div
                key={bot.id}
                className="rounded-2xl bg-[#151418] border border-[#2C2831] p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-lg text-[#0D0D0F] shrink-0"
                      style={{ backgroundColor: meta.color }}
                    >
                      {bot.displayName[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-[#F7F3F4] truncate">
                        {bot.displayName}
                      </div>
                      <div className="text-xs text-[#A39BA0] font-clock">
                        {bot.rating} · {bot.tier}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#A39BA0] leading-relaxed">{bot.bio}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onChallengeBot(bot)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1E1C22] hover:bg-[#AD303C] border border-[#2C2831] hover:border-[#B63643] text-xs font-semibold text-[#F7F3F4] transition-colors cursor-pointer min-h-[42px]"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Challenge</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
