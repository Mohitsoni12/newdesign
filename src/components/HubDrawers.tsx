import React from 'react';
import { X } from 'lucide-react';
import {
  BOARD_THEMES,
  BoardTheme,
  EmpireTile,
} from '../data/eliteData';
import { PieceSetId } from '../data/spriteAssets';
import { ChessBoard } from './ChessBoard';
import { ChessPiece } from './ChessPieces';

interface StoreDrawerProps {
  open: boolean;
  balance: number;
  unlockedThemes: string[];
  activeThemeId: string;
  pieceSet: PieceSetId;
  onChangePieceSet: (set: PieceSetId) => void;
  onClose: () => void;
  onSelectTheme: (theme: BoardTheme) => void;
}

export const StoreDrawer: React.FC<StoreDrawerProps> = ({
  open,
  balance,
  unlockedThemes,
  activeThemeId,
  pieceSet,
  onChangePieceSet,
  onClose,
  onSelectTheme,
}) => {
  if (!open) return null;
  const previewFen = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/78 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#131317] border border-[#26252D] overflow-hidden animate-soft-pop safe-pb">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#26252D] shrink-0">
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">Royal Store</h2>
            <p className="text-xs text-[#A69FA4] font-clock">
              Balance: {balance.toLocaleString()} $CHESS (virtual gameplay points)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#A69FA4] hover:text-white cursor-pointer"
            aria-label="Close Royal Store"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5 no-scrollbar">
          {/* EliteChess Native Chess Pieces Theme Selector */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-extrabold text-white">Chess Piece Theme</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    id: 'elite-native' as PieceSetId,
                    name: 'EliteChess Native',
                    desc: 'Bold flat-2D cartoon pieces with crisp outlines',
                  },
                  {
                    id: 'classic-svg' as PieceSetId,
                    name: 'Classic Staunton',
                    desc: 'Minimalist crisp vector silhouettes',
                  },
                ]
              ).map((opt) => {
                const active = pieceSet === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePieceSet(opt.id)}
                    className={`text-left rounded-2xl p-3.5 border-[1.5px] transition-colors cursor-pointer space-y-2.5 ${
                      active
                        ? 'border-[#C93D4C] bg-[#1D1216]'
                        : 'border-[#26252D] bg-[#0B0B0E] hover:border-[#34323D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-extrabold text-white">
                        {opt.name}
                      </span>
                      {active && (
                        <span className="text-[10px] font-extrabold text-[#F06B78] uppercase">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 rounded-xl bg-[#AD303C]/85 px-2.5 py-2">
                      {(['p', 'n', 'b', 'r', 'q', 'k'] as const).map((pt) => (
                        <div key={pt} className="w-7 h-7">
                          <ChessPiece color={pt === 'n' || pt === 'q' ? 'b' : 'w'} type={pt} pieceSet={opt.id} />
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#A69FA4]">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <h3 className="font-display text-sm font-extrabold text-white pt-1">Board Themes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BOARD_THEMES.map((t) => {
            const owned = unlockedThemes.includes(t.id);
            const active = activeThemeId === t.id;
            const canAfford = balance >= t.cost;

            return (
              <div
                key={t.id}
                className={`rounded-2xl border-[1.5px] overflow-hidden flex flex-col ${
                  active ? 'border-[#C93D4C] bg-[#1D1216]' : 'border-[#26252D] bg-[#0B0B0E]'
                }`}
              >
                <div className="w-full aspect-square">
                  <ChessBoard fen={previewFen} theme={t} showCoords={false} interactive={false} />
                </div>
                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="font-display font-extrabold text-sm text-white">{t.name}</div>
                    <p className="text-xs text-[#A69FA4] mt-0.5">{t.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!owned && !canAfford}
                    onClick={() => onSelectTheme(t)}
                    className={`w-full py-2.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-40 ${
                      active ? 'btn-3d-green' : owned ? 'btn-3d-dark' : 'btn-3d-rose'
                    }`}
                  >
                    {active ? 'Equipped' : owned ? 'Equip Theme' : `Unlock · ${t.cost} $CHESS`}
                  </button>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface EmpireDrawerProps {
  open: boolean;
  balance: number;
  tiles: EmpireTile[];
  onClose: () => void;
  onUpgradeTile: (tileId: string) => void;
}

export const EmpireDrawer: React.FC<EmpireDrawerProps> = ({
  open,
  balance,
  tiles,
  onClose,
  onUpgradeTile,
}) => {
  if (!open) return null;
  const totalRate = tiles.reduce((sum, t) => sum + t.level * t.baseRate, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/78 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#131317] border border-[#26252D] overflow-hidden animate-soft-pop safe-pb">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#26252D] shrink-0">
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">Chess Empire</h2>
            <p className="text-xs text-[#A69FA4] font-clock">
              {totalRate} / hr rate · {balance.toLocaleString()} $CHESS
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#A69FA4] hover:text-white cursor-pointer"
            aria-label="Close Chess Empire"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-3 no-scrollbar">
          {tiles.map((tile) => {
            const cost = tile.upgradeCost + tile.level * 180;
            const canAfford = balance >= cost;
            return (
              <div
                key={tile.id}
                className="rounded-2xl bg-[#0B0B0E] border border-[#26252D] p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-extrabold text-sm text-white">
                      {tile.name}
                    </span>
                    <span className="font-clock text-xs font-bold text-[#F06B78]">
                      Lv {tile.level}
                    </span>
                  </div>
                  <p className="text-xs text-[#A69FA4] mt-1">{tile.description}</p>
                  <div className="font-clock text-[11px] text-[#70696E] mt-1">
                    +{tile.baseRate} / hr per level
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onUpgradeTile(tile.id)}
                  className="btn-3d-rose px-4 py-2.5 rounded-xl text-xs font-extrabold shrink-0 font-clock disabled:opacity-40 cursor-pointer"
                >
                  {cost}
                </button>
              </div>
            );
          })}
          <p className="text-[11px] text-[#70696E] pt-2 leading-relaxed">
            $CHESS points are strictly virtual gameplay rewards with no real-world monetary value.
          </p>
        </div>
      </div>
    </div>
  );
};
