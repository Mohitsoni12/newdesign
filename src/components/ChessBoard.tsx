import React, { useMemo, useState } from 'react';
import { Chess, Square } from 'chess.js';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { BoardTheme } from '../data/eliteData';
import { BoardArrow } from '../data/lessonPathData';
import { ChessPiece } from './ChessPieces';

export interface BoardCrop {
  colStart: number; // 0-7 from left (in white orientation)
  rowStart: number; // 0-7 from top (rank 8 = row 0)
  size: number; // e.g., 5 for a zoomed 5x5 tactical board thumbnail
}

interface ChessBoardProps {
  fen: string;
  theme: BoardTheme;
  orientation?: 'w' | 'b';
  interactive?: boolean;
  showCoords?: boolean;
  crop?: BoardCrop;
  lastMove?: { from: string; to: string } | null;
  highlightColor?: 'gold' | 'yellow';
  openRings?: string[];
  highlightSquares?: string[];
  arrows?: BoardArrow[];
  squareBadges?: Record<string, 'correct' | 'wrong'>;
  onMove?: (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => void;
  className?: string;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function squareCenter(sq: string, orientation: 'w' | 'b'): { x: number; y: number } {
  const f = FILES.indexOf(sq[0]);
  const r = RANKS.indexOf(sq[1]);
  if (f === -1 || r === -1) return { x: 0, y: 0 };
  const col = orientation === 'w' ? f : 7 - f;
  const row = orientation === 'w' ? r : 7 - r;
  return { x: col * 12.5 + 6.25, y: row * 12.5 + 6.25 };
}

function buildArrowPath(
  arrow: BoardArrow,
  orientation: 'w' | 'b',
): { d: string; tip: { x: number; y: number; angle: number } } {
  const s = squareCenter(arrow.from, orientation);
  const e = squareCenter(arrow.to, orientation);

  if (arrow.style === 'knight') {
    const dx = e.x - s.x;
    const dy = e.y - s.y;
    const mid = Math.abs(dy) >= Math.abs(dx) ? { x: s.x, y: e.y } : { x: e.x, y: s.y };
    const angle = (Math.atan2(e.y - mid.y, e.x - mid.x) * 180) / Math.PI;
    return {
      d: `M ${s.x} ${s.y} L ${mid.x} ${mid.y} L ${e.x} ${e.y}`,
      tip: { x: e.x, y: e.y, angle },
    };
  }

  const angle = (Math.atan2(e.y - s.y, e.x - s.x) * 180) / Math.PI;
  const dist = Math.hypot(e.x - s.x, e.y - s.y);
  const shorten = dist > 6 ? 2.6 : 0;
  const ex = e.x - Math.cos((angle * Math.PI) / 180) * shorten;
  const ey = e.y - Math.sin((angle * Math.PI) / 180) * shorten;
  return {
    d: `M ${s.x} ${s.y} L ${ex} ${ey}`,
    tip: { x: e.x, y: e.y, angle },
  };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  theme,
  orientation = 'w',
  interactive = false,
  showCoords = true,
  crop,
  lastMove = null,
  highlightColor = 'yellow',
  openRings = [],
  highlightSquares = [],
  arrows = [],
  squareBadges,
  onMove,
  className = '',
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromo, setPendingPromo] = useState<{ from: Square; to: Square; color: 'w' | 'b' } | null>(null);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const board = chess.board();
  const inCheck = chess.inCheck();
  const turn = chess.turn();

  const openRingSet = useMemo(() => new Set(openRings), [openRings]);
  const highlightSet = useMemo(() => new Set(highlightSquares), [highlightSquares]);

  const legalTargets = useMemo(() => {
    if (!selectedSquare || !interactive) return new Set<string>();
    const moves = chess.moves({ square: selectedSquare, verbose: true });
    return new Set(moves.map((m) => m.to));
  }, [chess, selectedSquare, interactive]);

  const checkedKingSquare = useMemo(() => {
    if (!inCheck) return null;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'k' && piece.color === turn) {
          return `${FILES[c]}${RANKS[r]}`;
        }
      }
    }
    return null;
  }, [board, inCheck, turn]);

  const fullRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const fullFiles = orientation === 'w' ? FILES : [...FILES].reverse();

  const displayRanks = crop
    ? fullRanks.slice(crop.rowStart, crop.rowStart + crop.size)
    : fullRanks;
  const displayFiles = crop
    ? fullFiles.slice(crop.colStart, crop.colStart + crop.size)
    : fullFiles;
  const gridCount = crop ? crop.size : 8;

  const attemptMove = (from: Square, to: Square) => {
    if (!onMove) return;
    const moves = chess.moves({ square: from, verbose: true });
    const match = moves.filter((m) => m.to === to);
    if (match.length === 0) return;
    if (match.some((m) => m.promotion)) {
      const piece = chess.get(from);
      setPendingPromo({ from, to, color: piece?.color ?? 'w' });
      setSelectedSquare(null);
      return;
    }
    onMove(from, to);
    setSelectedSquare(null);
  };

  const handleSquareClick = (sq: Square) => {
    if (!interactive || pendingPromo) return;
    const piece = chess.get(sq);

    if (selectedSquare === sq) {
      setSelectedSquare(null);
      return;
    }

    if (selectedSquare && legalTargets.has(sq)) {
      attemptMove(selectedSquare, sq);
      return;
    }

    if (piece && piece.color === turn) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  return (
    <div
      className={`relative w-full aspect-square shrink-0 select-none overflow-hidden ${className}`}
      style={{ backgroundColor: theme.darkSquare }}
      role={interactive ? 'application' : 'img'}
      aria-label="Chessboard"
    >
      <div
        className="grid w-full h-full"
        style={{
          gridTemplateColumns: `repeat(${gridCount}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${gridCount}, minmax(0, 1fr))`,
        }}
      >
        {displayRanks.map((rank, rIdx) =>
          displayFiles.map((file, fIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileIndex = FILES.indexOf(file);
            const rankIndex = RANKS.indexOf(rank);
            const isLight = (fileIndex + rankIndex) % 2 === 0;
            const piece = board[rankIndex][fileIndex];

            const isSelected = selectedSquare === sq;
            const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
            const isHighlighted = highlightSet.has(sq);
            const isOpenRing = openRingSet.has(sq);
            const isTarget = legalTargets.has(sq);
            const isKingChecked = checkedKingSquare === sq;
            const badge = squareBadges?.[sq];

            const bg = isLight ? theme.lightSquare : theme.darkSquare;
            const coordColor = isLight ? theme.coordLight : theme.coordDark;

            const lastBg =
              highlightColor === 'yellow'
                ? isLight
                  ? 'rgba(247, 232, 92, 0.72)'
                  : 'rgba(245, 224, 72, 0.58)'
                : isLight
                  ? 'rgba(234, 179, 8, 0.34)'
                  : 'rgba(255, 224, 145, 0.28)';

            const squareContent = (
              <>
                {(isLast || isHighlighted) && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{ backgroundColor: lastBg }}
                  />
                )}

                {isSelected && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{ backgroundColor: 'rgba(247, 232, 92, 0.65)' }}
                  />
                )}

                {isKingChecked && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,35,35,0.88) 0%, rgba(190,0,0,0.45) 55%, transparent 80%)',
                    }}
                  />
                )}

                {showCoords && !crop && fIdx === 0 && (
                  <span
                    className="absolute top-[4%] left-[6%] text-[9px] font-bold leading-none pointer-events-none font-clock z-20"
                    style={{ color: coordColor, opacity: 0.92 }}
                  >
                    {rank}
                  </span>
                )}

                {showCoords && !crop && rIdx === gridCount - 1 && (
                  <span
                    className="absolute bottom-[4%] right-[6%] text-[9px] font-bold leading-none pointer-events-none font-clock z-20"
                    style={{ color: coordColor, opacity: 0.92 }}
                  >
                    {file}
                  </span>
                )}

                {piece && (() => {
                  let glideFrom: string | null = null;
                  if (lastMove && !crop) {
                    if (lastMove.to === sq) {
                      glideFrom = lastMove.from;
                    } else if (piece.type === 'r') {
                      if (lastMove.from === 'e1' && lastMove.to === 'g1' && sq === 'f1') glideFrom = 'h1';
                      else if (lastMove.from === 'e1' && lastMove.to === 'c1' && sq === 'd1') glideFrom = 'a1';
                      else if (lastMove.from === 'e8' && lastMove.to === 'g8' && sq === 'f8') glideFrom = 'h8';
                      else if (lastMove.from === 'e8' && lastMove.to === 'c8' && sq === 'd8') glideFrom = 'a8';
                    }
                  }

                  let dxPct = 0;
                  let dyPct = 0;
                  if (glideFrom) {
                    const fromF = FILES.indexOf(glideFrom[0]);
                    const fromR = RANKS.indexOf(glideFrom[1]);
                    const toF = FILES.indexOf(sq[0]);
                    const toR = RANKS.indexOf(sq[1]);
                    if (fromF !== -1 && fromR !== -1 && toF !== -1 && toR !== -1) {
                      const fromCol = orientation === 'w' ? fromF : 7 - fromF;
                      const fromRow = orientation === 'w' ? fromR : 7 - fromR;
                      const toCol = orientation === 'w' ? toF : 7 - toF;
                      const toRow = orientation === 'w' ? toR : 7 - toR;
                      dxPct = (fromCol - toCol) * 100;
                      dyPct = (fromRow - toRow) * 100;
                    }
                  }

                  const isGliding = glideFrom !== null && (dxPct !== 0 || dyPct !== 0);

                  return (
                    <motion.div
                      key={
                        isGliding
                          ? `glide-${glideFrom}-${sq}-${piece.color}-${piece.type}`
                          : `${sq}-${piece.color}-${piece.type}`
                      }
                      initial={
                        isGliding
                          ? { x: `${dxPct}%`, y: `${dyPct}%`, scale: 1.08 }
                          : false
                      }
                      animate={{ x: '0%', y: '0%', scale: 1 }}
                      transition={
                        isGliding
                          ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                          : { duration: 0.1 }
                      }
                      style={{ willChange: isGliding ? 'transform' : undefined }}
                      className={`absolute inset-0 p-[3.5%] flex items-center justify-center pointer-events-none ${
                        isGliding ? 'z-30' : 'z-10'
                      }`}
                    >
                      <ChessPiece
                        color={piece.color}
                        type={piece.type}
                        className="w-full h-full"
                      />
                    </motion.div>
                  );
                })()}

                {/* Exact DESIGNSAMPLE.pdf p16 / p18 square corner badge */}
                {badge && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                    className={`absolute top-[4%] right-[4%] z-30 w-[34%] h-[34%] rounded-md flex items-center justify-center shadow-md border border-white/40 pointer-events-none ${
                      badge === 'correct' ? 'bg-[#38A81E]' : 'bg-[#DC2638]'
                    }`}
                  >
                    {badge === 'correct' ? (
                      <Check className="w-[75%] h-[75%] text-white" strokeWidth={3.5} />
                    ) : (
                      <X className="w-[75%] h-[75%] text-white" strokeWidth={3.5} />
                    )}
                  </motion.span>
                )}

                {/* Exact DESIGNSAMPLE.pdf p27 alternating move guide dots: solid on light squares, hollow white ring on dark squares */}
                {isOpenRing && (
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [0.92, 1.06, 0.92], opacity: 0.95 }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className={
                      isLight
                        ? 'absolute z-20 w-[30%] h-[30%] rounded-full pointer-events-none'
                        : 'absolute z-20 w-[32%] h-[32%] rounded-full border-[2.5px] border-white/95 bg-transparent pointer-events-none'
                    }
                    style={
                      isLight
                        ? { backgroundColor: theme.darkSquare, opacity: 0.65 }
                        : undefined
                    }
                  />
                )}

                {isTarget && !piece && (
                  <span className="absolute z-20 w-[28%] h-[28%] rounded-full bg-black/30 pointer-events-none" />
                )}
                {isTarget && piece && (
                  <span className="absolute z-20 inset-[4%] rounded-full border-[3px] border-black/35 pointer-events-none" />
                )}
              </>
            );

            if (!interactive) {
              return (
                <div
                  key={sq}
                  aria-hidden="true"
                  className="relative flex items-center justify-center w-full h-full p-[3.5%]"
                  style={{ backgroundColor: bg }}
                >
                  {squareContent}
                </div>
              );
            }

            return (
              <button
                key={sq}
                type="button"
                onClick={() => handleSquareClick(sq)}
                aria-label={`${sq}${piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}` : ''}`}
                className="relative flex items-center justify-center w-full h-full p-[3.5%] focus:outline-none cursor-pointer active:brightness-95"
                style={{ backgroundColor: bg }}
              >
                {squareContent}
              </button>
            );
          }),
        )}
      </div>

      {/* Animated SVG Move Arrows Overlay */}
      {arrows.length > 0 && !crop && (
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 z-20 w-full h-full pointer-events-none"
        >
          {arrows.map((arrow, i) => {
            const { d, tip } = buildArrowPath(arrow, orientation);
            const color = arrow.color ?? '#22D3EE';
            return (
              <g key={`${arrow.from}-${arrow.to}-${i}`} opacity="0.94">
                <motion.path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 0.95 }}
                  transition={{ duration: 0.36, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.polygon
                  points="-3.6,-2.7 1.1,0 -3.6,2.7"
                  fill={color}
                  transform={`translate(${tip.x} ${tip.y}) rotate(${tip.angle})`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.16, delay: 0.24 + i * 0.05 }}
                />
              </g>
            );
          })}
        </svg>
      )}

      {pendingPromo && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 backdrop-blur-[2px]">
          <div className="flex items-center gap-2 rounded-2xl bg-[#141416] border border-[#2C2A30] p-3 shadow-2xl">
            {(['q', 'r', 'b', 'n'] as const).map((promo) => (
              <button
                key={promo}
                type="button"
                onClick={() => {
                  onMove?.(pendingPromo.from, pendingPromo.to, promo);
                  setPendingPromo(null);
                }}
                className="w-12 h-12 rounded-xl bg-[#1D1C20] hover:bg-[#AD303C]/30 border border-[#2C2A30] p-1.5 transition-colors cursor-pointer"
                aria-label={`Promote to ${promo}`}
              >
                <ChessPiece color={pendingPromo.color} type={promo} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
