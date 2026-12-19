import React, { useMemo, useState } from 'react';
import { Chess, Square } from 'chess.js';
import { BoardTheme } from '../data/eliteData';
import { ChessPiece } from './ChessPieces';

interface ChessBoardProps {
  fen: string;
  theme: BoardTheme;
  orientation?: 'w' | 'b';
  interactive?: boolean;
  showCoords?: boolean;
  lastMove?: { from: string; to: string } | null;
  onMove?: (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n') => void;
  className?: string;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  theme,
  orientation = 'w',
  interactive = false,
  showCoords = true,
  lastMove = null,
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

  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();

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
      className={`relative w-full aspect-square select-none overflow-hidden ${className}`}
      style={{
        backgroundColor: theme.darkSquare,
      }}
      role={interactive ? 'application' : 'img'}
      aria-label="Chessboard"
    >
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {displayRanks.map((rank, rIdx) =>
          displayFiles.map((file, fIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileIndex = FILES.indexOf(file);
            const rankIndex = RANKS.indexOf(rank);
            const isLight = (fileIndex + rankIndex) % 2 === 0;
            const piece = board[rankIndex][fileIndex];

            const isSelected = selectedSquare === sq;
            const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
            const isTarget = legalTargets.has(sq);
            const isKingChecked = checkedKingSquare === sq;

            const bg = isLight ? theme.lightSquare : theme.darkSquare;
            const coordColor = isLight ? theme.coordLight : theme.coordDark;

            const squareContent = (
              <>
                {/* Last move subtle warm tint */}
                {isLast && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{ backgroundColor: isLight ? 'rgba(234, 179, 8, 0.32)' : 'rgba(245, 220, 150, 0.28)' }}
                  />
                )}

                {/* Selected square highlight */}
                {isSelected && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{ backgroundColor: 'rgba(255, 232, 160, 0.42)' }}
                  />
                )}

                {/* Check glow */}
                {isKingChecked && (
                  <span
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,35,35,0.88) 0%, rgba(190,0,0,0.45) 55%, transparent 80%)',
                    }}
                  />
                )}

                {/* Coordinate rank (leftmost column) */}
                {showCoords && fIdx === 0 && (
                  <span
                    className="absolute top-[4%] left-[6%] text-[9px] sm:text-[10px] font-semibold leading-none pointer-events-none font-clock"
                    style={{ color: coordColor, opacity: 0.85 }}
                  >
                    {rank}
                  </span>
                )}

                {/* Coordinate file (bottom row) */}
                {showCoords && rIdx === 7 && (
                  <span
                    className="absolute bottom-[4%] right-[6%] text-[9px] sm:text-[10px] font-semibold leading-none pointer-events-none font-clock"
                    style={{ color: coordColor, opacity: 0.85 }}
                  >
                    {file}
                  </span>
                )}

                {/* Piece SVG */}
                {piece && (
                  <ChessPiece
                    color={piece.color}
                    type={piece.type}
                    className="relative z-10 w-full h-full drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.28)] transition-transform duration-150"
                  />
                )}

                {/* Legal move hint dot or capture ring */}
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
                  className="relative flex items-center justify-center w-full h-full p-[6%]"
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
                className="relative flex items-center justify-center w-full h-full p-[6%] focus:outline-none cursor-pointer active:brightness-95"
                style={{ backgroundColor: bg }}
              >
                {squareContent}
              </button>
            );
          }),
        )}
      </div>

      {/* Promotion chooser overlay */}
      {pendingPromo && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 backdrop-blur-[2px]">
          <div className="flex items-center gap-2 rounded-2xl bg-[#151418] border border-[#2C2831] p-3 shadow-2xl">
            {(['q', 'r', 'b', 'n'] as const).map((promo) => (
              <button
                key={promo}
                type="button"
                onClick={() => {
                  onMove?.(pendingPromo.from, pendingPromo.to, promo);
                  setPendingPromo(null);
                }}
                className="w-12 h-12 rounded-xl bg-[#1E1C22] hover:bg-[#AD303C]/30 border border-[#2C2831] p-1.5 transition-colors cursor-pointer"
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
