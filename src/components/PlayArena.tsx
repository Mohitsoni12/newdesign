import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowLeft, Flag, RotateCcw, RefreshCw, List, X } from 'lucide-react';
import { BoardTheme, BotProfile, CLASS_META } from '../data/eliteData';
import { ChessBoard } from './ChessBoard';
import { playChessSound } from '../utils/audio';

interface PlayArenaProps {
  bot: BotProfile;
  theme: BoardTheme;
  soundEnabled: boolean;
  onExit: () => void;
  onFinishGame: (result: 'win' | 'loss' | 'draw', reward: number, opponent: string, moves: number) => void;
}

const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

function evaluateBoard(chess: Chess): number {
  let score = 0;
  for (const row of chess.board()) {
    for (const sq of row) {
      if (!sq) continue;
      const val = PIECE_VALUES[sq.type] ?? 0;
      score += sq.color === 'w' ? val : -val;
    }
  }
  return score;
}

function chooseBotMove(chess: Chess, blunderRate: number): string | null {
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  if (Math.random() < blunderRate * 0.65) {
    return moves[Math.floor(Math.random() * moves.length)].san;
  }

  let bestScore = Infinity;
  let candidates: string[] = [];

  for (const m of moves) {
    const clone = new Chess(chess.fen());
    clone.move(m.san);
    let score = evaluateBoard(clone);
    if (clone.isCheckmate()) {
      score = -9999;
    } else if (clone.inCheck()) {
      score -= 0.35;
    }
    if (m.captured) {
      score -= 0.15;
    }
    // Gentle center tie-breaker
    if (['d4', 'd5', 'e4', 'e5', 'c4', 'c5', 'f3', 'f6'].includes(m.to)) {
      score -= 0.08;
    }
    score += (Math.random() - 0.5) * blunderRate * 1.4;

    if (score < bestScore - 0.05) {
      bestScore = score;
      candidates = [m.san];
    } else if (Math.abs(score - bestScore) <= 0.05) {
      candidates.push(m.san);
    }
  }

  return candidates[Math.floor(Math.random() * candidates.length)] ?? moves[0].san;
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const PlayArena: React.FC<PlayArenaProps> = ({
  bot,
  theme,
  soundEnabled,
  onExit,
  onFinishGame,
}) => {
  const [fen, setFen] = useState(() => new Chess().fen());
  const [orientation, setOrientation] = useState<'w' | 'b'>('w');
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [whiteTime, setWhiteTime] = useState(300);
  const [blackTime, setBlackTime] = useState(300);
  const [showMoves, setShowMoves] = useState(false);
  const [gameResult, setGameResult] = useState<{
    outcome: 'win' | 'loss' | 'draw';
    reason: string;
    reward: number;
  } | null>(null);

  const recordedRef = useRef(false);
  const chess = useMemo(() => new Chess(fen), [fen]);
  const turn = chess.turn();

  // Clock timer
  useEffect(() => {
    if (gameResult || history.length === 0) return;
    const id = window.setInterval(() => {
      if (turn === 'w') {
        setWhiteTime((t) => {
          if (t <= 1) {
            setGameResult({ outcome: 'loss', reason: 'Time expired', reward: 10 });
            return 0;
          }
          return t - 1;
        });
      } else {
        setBlackTime((t) => {
          if (t <= 1) {
            setGameResult({ outcome: 'win', reason: 'Opponent ran out of time', reward: 65 });
            return 0;
          }
          return t - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [turn, gameResult, history.length]);

  // Persist finished game once
  useEffect(() => {
    if (gameResult && !recordedRef.current) {
      recordedRef.current = true;
      onFinishGame(gameResult.outcome, gameResult.reward, bot.username, Math.ceil(history.length / 2));
      playChessSound(gameResult.outcome === 'win' ? 'win' : 'wrong', soundEnabled);
    }
  }, [gameResult, onFinishGame, bot.username, history.length, soundEnabled]);

  // Automated bot move with realistic thinking delay
  useEffect(() => {
    if (gameResult || turn !== 'b') return;
    const delay = 480 + Math.floor(Math.random() * 450);
    const timer = window.setTimeout(() => {
      const next = new Chess(fen);
      const san = chooseBotMove(next, bot.blunderRate);
      if (!san) return;
      const move = next.move(san);
      setFen(next.fen());
      setLastMove({ from: move.from, to: move.to });
      setHistory((prev) => [...prev, move.san]);

      if (next.inCheck()) {
        playChessSound('check', soundEnabled);
      } else if (move.captured) {
        playChessSound('capture', soundEnabled);
      } else {
        playChessSound('move', soundEnabled);
      }

      if (next.isCheckmate()) {
        setGameResult({ outcome: 'loss', reason: 'Checkmate', reward: 15 });
      } else if (next.isDraw() || next.isStalemate()) {
        setGameResult({ outcome: 'draw', reason: 'Draw by rule', reward: 30 });
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [fen, turn, gameResult, bot.blunderRate, soundEnabled]);

  const handlePlayerMove = (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => {
    if (gameResult || turn !== 'w') return;
    const next = new Chess(fen);
    try {
      const move = next.move({ from, to, promotion: promotion ?? 'q' });
      if (!move) return;
      setFen(next.fen());
      setLastMove({ from: move.from, to: move.to });
      setHistory((prev) => [...prev, move.san]);

      if (next.inCheck()) {
        playChessSound('check', soundEnabled);
      } else if (move.captured) {
        playChessSound('capture', soundEnabled);
      } else {
        playChessSound('move', soundEnabled);
      }

      if (next.isCheckmate()) {
        setGameResult({ outcome: 'win', reason: 'Checkmate!', reward: 80 });
      } else if (next.isDraw() || next.isStalemate()) {
        setGameResult({ outcome: 'draw', reason: 'Draw by rule', reward: 30 });
      }
    } catch {
      // ignore invalid
    }
  };

  const handleUndo = () => {
    if (gameResult || history.length < 2) return;
    const replay = new Chess();
    const targetMoves = history.slice(0, -2);
    let prevMove: { from: string; to: string } | null = null;
    for (const san of targetMoves) {
      const m = replay.move(san);
      if (m) prevMove = { from: m.from, to: m.to };
    }
    setFen(replay.fen());
    setHistory(targetMoves);
    setLastMove(prevMove);
    playChessSound('tap', soundEnabled);
  };

  const handleReset = () => {
    recordedRef.current = false;
    setFen(new Chess().fen());
    setHistory([]);
    setLastMove(null);
    setWhiteTime(300);
    setBlackTime(300);
    setGameResult(null);
    playChessSound('tap', soundEnabled);
  };

  const handleResign = () => {
    if (gameResult) return;
    setGameResult({ outcome: 'loss', reason: 'Resigned', reward: 5 });
  };

  const movePairs = useMemo(() => {
    const pairs: Array<{ num: number; w: string; b?: string }> = [];
    for (let i = 0; i < history.length; i += 2) {
      pairs.push({ num: Math.floor(i / 2) + 1, w: history[i], b: history[i + 1] });
    }
    return pairs;
  }, [history]);

  const botClassMeta = CLASS_META[bot.tier];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0D0D0F] safe-pt safe-pb">
      {/* Slim match header */}
      <div className="flex items-center justify-between px-3 h-12 border-b border-[#2C2831]/80 bg-[#100F13] shrink-0">
        <button
          type="button"
          onClick={onExit}
          className="flex items-center gap-1.5 text-sm font-medium text-[#A39BA0] hover:text-white min-h-[40px] px-2 rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="text-sm font-display font-semibold text-[#F7F3F4] whitespace-nowrap">
          5+0 Rapid
        </div>
        <button
          type="button"
          onClick={() => setShowMoves((s) => !s)}
          className="flex items-center gap-1.5 text-xs font-medium text-[#A39BA0] hover:text-white min-h-[40px] px-2 rounded-lg transition-colors cursor-pointer"
        >
          <List className="w-4 h-4" />
          <span>Moves</span>
        </button>
      </div>

      {/* Main arena grid: full-width mobile board, centered split on desktop */}
      <div className="flex-1 flex flex-col lg:flex-row lg:items-center lg:justify-center lg:gap-8 overflow-y-auto px-0 lg:px-6 py-2 lg:py-4">
        <div className="w-full max-w-[560px] mx-auto lg:mx-0 flex flex-col justify-center gap-2">
          {/* Opponent strip */}
          <div className="flex items-center justify-between px-3 lg:px-1 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-sm text-[#0D0D0F] shrink-0"
                style={{ backgroundColor: botClassMeta.color }}
              >
                {bot.displayName[0]}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-[#F7F3F4] truncate">{bot.username}</span>
                  <span className="text-xs text-[#A39BA0] font-clock">{bot.rating}</span>
                </div>
                <div className="text-xs text-[#766F74]">
                  {turn === 'b' && !gameResult ? 'Thinking…' : `${bot.tier} · ${bot.style}`}
                </div>
              </div>
            </div>
            <div
              className={`font-clock text-base font-semibold px-3 py-1.5 rounded-lg border min-w-[70px] text-center ${
                turn === 'b' && !gameResult
                  ? 'bg-[#AD303C] border-[#B63643] text-white'
                  : 'bg-[#151418] border-[#2C2831] text-[#A39BA0]'
              }`}
            >
              {formatClock(blackTime)}
            </div>
          </div>

          {/* Full-width edge-to-edge board on mobile */}
          <div className="w-full lg:rounded-xl overflow-hidden border-y lg:border border-[#2C2831]">
            <ChessBoard
              fen={fen}
              theme={theme}
              orientation={orientation}
              interactive={!gameResult && turn === 'w'}
              lastMove={lastMove}
              onMove={handlePlayerMove}
            />
          </div>

          {/* Player strip */}
          <div className="flex items-center justify-between px-3 lg:px-1 py-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#AD303C] flex items-center justify-center font-display font-bold text-sm text-white shrink-0">
                Y
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-[#F7F3F4]">You</span>
                  <span className="text-xs text-[#A39BA0] font-clock">1240</span>
                </div>
                <div className="text-xs text-[#766F74]">
                  {turn === 'w' && !gameResult ? 'Your move' : 'Class C · White'}
                </div>
              </div>
            </div>
            <div
              className={`font-clock text-base font-semibold px-3 py-1.5 rounded-lg border min-w-[70px] text-center ${
                whiteTime < 20 && !gameResult
                  ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#FCA5A5]'
                  : turn === 'w' && !gameResult
                    ? 'bg-[#F5EBED] border-[#F5EBED] text-[#0D0D0F]'
                    : 'bg-[#151418] border-[#2C2831] text-[#A39BA0]'
              }`}
            >
              {formatClock(whiteTime)}
            </div>
          </div>

          {/* Compact thumb-zone controls */}
          <div className="grid grid-cols-4 gap-2 px-3 lg:px-0 pt-1">
            <button
              type="button"
              onClick={() => {
                setOrientation((o) => (o === 'w' ? 'b' : 'w'));
                playChessSound('tap', soundEnabled);
              }}
              className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl bg-[#151418] hover:bg-[#1E1C22] border border-[#2C2831] text-xs font-medium text-[#A39BA0] hover:text-white transition-colors cursor-pointer min-h-[52px]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Flip</span>
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length < 2 || !!gameResult}
              className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl bg-[#151418] hover:bg-[#1E1C22] disabled:opacity-40 border border-[#2C2831] text-xs font-medium text-[#A39BA0] hover:text-white transition-colors cursor-pointer min-h-[52px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={handleResign}
              disabled={!!gameResult}
              className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl bg-[#151418] hover:bg-[#AD303C]/20 disabled:opacity-40 border border-[#2C2831] text-xs font-medium text-[#A39BA0] hover:text-[#F7F3F4] transition-colors cursor-pointer min-h-[52px]"
            >
              <Flag className="w-4 h-4" />
              <span>Resign</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl bg-[#AD303C] hover:bg-[#B63643] text-xs font-semibold text-white transition-colors cursor-pointer min-h-[52px]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Desktop move sheet panel */}
        <aside className="hidden lg:flex flex-col w-72 h-[540px] rounded-2xl bg-[#151418] border border-[#2C2831] p-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#2C2831]">
            <h3 className="font-display font-semibold text-base text-[#F7F3F4]">Move List</h3>
            <span className="text-xs text-[#766F74] font-clock">{history.length} ply</span>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-1 no-scrollbar">
            {movePairs.length === 0 ? (
              <p className="text-sm text-[#766F74] pt-4">
                Tap any white piece to begin your match against {bot.displayName}.
              </p>
            ) : (
              movePairs.map((pair) => (
                <div
                  key={pair.num}
                  className="grid grid-cols-[36px_1fr_1fr] items-center text-sm font-clock px-2 py-1 rounded-md hover:bg-[#1E1C22]"
                >
                  <span className="text-[#766F74]">{pair.num}.</span>
                  <span className="text-[#F7F3F4]">{pair.w}</span>
                  <span className="text-[#A39BA0]">{pair.b ?? ''}</span>
                </div>
              ))
            )}
          </div>
          <div className="pt-3 border-t border-[#2C2831] text-xs text-[#766F74]">
            Theme: <span className="text-[#F7F3F4]">{theme.name}</span>
          </div>
        </aside>
      </div>

      {/* Mobile Move List drawer */}
      {showMoves && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-[#151418] border-t border-[#2C2831] max-h-[50vh] flex flex-col p-4 safe-pb animate-soft-pop">
          <div className="flex items-center justify-between pb-3 border-b border-[#2C2831]">
            <h3 className="font-display font-semibold text-base">Move List</h3>
            <button
              type="button"
              onClick={() => setShowMoves(false)}
              className="p-2 text-[#A39BA0] hover:text-white cursor-pointer"
              aria-label="Close moves"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="overflow-y-auto py-3 space-y-1">
            {movePairs.length === 0 ? (
              <p className="text-sm text-[#766F74]">No moves played yet.</p>
            ) : (
              movePairs.map((pair) => (
                <div
                  key={pair.num}
                  className="grid grid-cols-[36px_1fr_1fr] text-sm font-clock px-2 py-1.5 rounded-md bg-[#1E1C22]/50"
                >
                  <span className="text-[#766F74]">{pair.num}.</span>
                  <span className="text-[#F7F3F4]">{pair.w}</span>
                  <span className="text-[#A39BA0]">{pair.b ?? ''}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Game Over summary modal */}
      {gameResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#151418] border border-[#2C2831] p-6 text-center space-y-4 animate-soft-pop">
            <h2 className="font-display text-2xl font-bold text-[#F7F3F4]">
              {gameResult.outcome === 'win'
                ? 'Victory'
                : gameResult.outcome === 'draw'
                  ? 'Draw'
                  : 'Game Over'}
            </h2>
            <p className="text-sm text-[#A39BA0]">
              {gameResult.reason} · vs {bot.username}
            </p>
            <div className="py-3 rounded-xl bg-[#1E1C22] border border-[#2C2831]">
              <div className="text-xs text-[#766F74]">Match Points Earned</div>
              <div className="font-clock text-2xl font-bold text-[#F5EBED] mt-1">
                +{gameResult.reward} $CHESS
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={onExit}
                className="py-3 rounded-xl bg-[#1E1C22] hover:bg-[#2C2831] text-sm font-semibold text-[#F7F3F4] transition-colors cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="py-3 rounded-xl bg-[#AD303C] hover:bg-[#B63643] text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
