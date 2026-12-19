import React, { useState } from 'react';
import { X, Check, Copy, Volume2, VolumeX, Trash2, Shield, Flame, Plus, UserPlus } from 'lucide-react';
import {
  BOARD_THEMES,
  BoardTheme,
  EmpireTile,
  NEWTHEME_CSS_SNIPPET,
  PlayerClass,
} from '../data/eliteData';
import { COACH_ASSETS } from '../data/lessonPathData';
import { NATIVE_PIECE_SPRITES, PieceSetId, UI_ICONS } from '../data/spriteAssets';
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

interface ProfileDrawerProps {
  open: boolean;
  playerClass: PlayerClass;
  streak: number;
  balance: number;
  pieceSet: PieceSetId;
  onChangePieceSet: (set: PieceSetId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onResetAccount: () => void;
}

const CHART_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  open,
  playerClass,
  streak,
  balance,
  pieceSet,
  onChangePieceSet,
  soundEnabled,
  onToggleSound,
  onClose,
  onResetAccount,
}) => {
  const [copiedCss, setCopiedCss] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!open) return null;

  const copyTokens = () => {
    navigator.clipboard?.writeText(NEWTHEME_CSS_SNIPPET).catch(() => {});
    setCopiedCss(true);
    window.setTimeout(() => setCopiedCss(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/78 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-md max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0B0B0E] border border-[#26252D] overflow-hidden animate-soft-pop safe-pb">
        {/* Exact DESIGNSAMPLE.pdf p12 blush-rose pastel header with avatar + mini board badge + 3 '+' slots */}
        <div className="relative bg-[#F5D8DC] px-5 pt-4 pb-5 text-[#220B0F] shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-extrabold tracking-tight">eliteplayer</h2>
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onClose();
              }}
              className="w-9 h-9 rounded-xl bg-white/70 hover:bg-white flex items-center justify-center text-[#220B0F] cursor-pointer"
              aria-label="Close profile"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            {/* Mini 2x2 board badge matching PDF p12 left */}
            <div className="w-16 h-16 rounded-2xl overflow-hidden grid grid-cols-2 grid-rows-2 border-2 border-white shadow-md shrink-0">
              <span className="bg-[#FFF6F7]" />
              <span className="bg-[#AD303C]" />
              <span className="bg-[#AD303C]" />
              <span className="bg-[#FFF6F7]" />
            </div>

            {/* Centered transparent COTE chibi cutout */}
            <div className="w-24 h-24 rounded-full overflow-hidden border-[3px] border-white bg-[#FFF4F6] shadow-lg shrink-0 flex items-end justify-center pt-1.5">
              <img
                src={COACH_ASSETS.calm}
                alt="Player Avatar"
                className="w-full h-full object-contain object-bottom"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* 3 '+' trophy badge slots matching PDF p12 right */}
            <div className="flex flex-col gap-1.5 shrink-0">
              {[0, 1, 2].map((slot) => (
                <span
                  key={slot}
                  className="w-10 h-6 rounded-lg bg-[#FFF4F5] border border-[#DFB9BF] border-b-2 border-b-[#CAA0A7] flex items-center justify-center text-[#8B6A70]"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.8} />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Dark obsidian scrollable stats matching PDF p12 */}
        <div className="overflow-y-auto p-5 space-y-5 no-scrollbar">
          {/* 7-day Progress line chart */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-extrabold text-white">Progress</h3>
            <div className="pt-2 pb-1">
              <div className="h-[1px] bg-[#26252D] mb-6" />
              <div className="relative flex items-center justify-between px-1">
                <span className="absolute inset-x-1 top-1/2 -translate-y-1/2 h-[2px] bg-[#3A3740]" />
                {CHART_DAYS.map((d, i) => {
                  const active = i < Math.min(7, streak);
                  return (
                    <div key={`${d}-${i}`} className="relative z-10 flex flex-col items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          active ? 'bg-[#F06B78] ring-4 ring-[#AD303C]/30' : 'bg-[#7A757D]'
                        }`}
                      />
                      <span className="text-[11px] font-bold text-[#A69FA4]">{d}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2x2 Overview matching PDF p12 */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-extrabold text-white">Overview</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 font-extrabold text-white">
                <img src={UI_ICONS.flame} alt="" aria-hidden="true" referrerPolicy="no-referrer" className="w-6 h-6 object-contain" />
                <span>{streak} days</span>
              </div>
              <div className="flex items-center gap-2 font-extrabold text-white">
                <Flame className="w-5 h-5 text-[#FBBF24]" />
                <span>Record {Math.max(streak, 6)}</span>
              </div>
              <div className="flex items-center gap-2 font-extrabold text-white font-clock">
                <img src={UI_ICONS.trophy} alt="" aria-hidden="true" referrerPolicy="no-referrer" className="w-6 h-6 object-contain" />
                <span>{balance}</span>
              </div>
              <div className="flex items-center gap-2 font-extrabold text-[#A69FA4]">
                <span className="text-xs px-2 py-0.5 rounded-md bg-[#1D1C20] border border-[#2C2A30] text-white">
                  {playerClass}
                </span>
              </div>
            </div>
          </div>

          {/* Friends dashed slots matching PDF p12 */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-extrabold text-white">Friends</h3>
            <div className="grid grid-cols-3 gap-2.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="aspect-square rounded-2xl bg-[#131317] border border-dashed border-[#34323D] flex items-center justify-center text-[#706B74]"
                >
                  <UserPlus className="w-7 h-7" />
                </div>
              ))}
            </div>
          </div>

          {/* Piece set quick toggle */}
          <button
            type="button"
            onClick={() =>
              onChangePieceSet(pieceSet === 'elite-native' ? 'classic-svg' : 'elite-native')
            }
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#131317] border border-[#26252D] text-sm cursor-pointer"
          >
            <span className="flex items-center gap-2.5 font-bold text-white">
              <img
                src={NATIVE_PIECE_SPRITES.w.n}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain"
              />
              Chess Piece Style
            </span>
            <span className="text-xs font-extrabold text-[#F06B78]">
              {pieceSet === 'elite-native' ? 'Elite Native' : 'Classic SVG'}
            </span>
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={onToggleSound}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#131317] border border-[#26252D] text-sm cursor-pointer"
          >
            <span className="flex items-center gap-2.5 font-bold text-white">
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#F06B78]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#706B74]" />
              )}
              Board Sound Effects
            </span>
            <span className="text-xs font-extrabold text-[#A6A0A8]">
              {soundEnabled ? 'On' : 'Off'}
            </span>
          </button>

          <div className="rounded-2xl bg-[#131317] border border-[#26252D] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-white">
              <Shield className="w-4 h-4 text-[#F06B78]" />
              <span>Fair Play Charter</span>
            </div>
            <p className="text-xs text-[#A6A0A8] leading-relaxed">
              Ad-free competitive environment. External engines and rating manipulation are prohibited.
            </p>
          </div>

          <div className="rounded-2xl bg-[#131317] border border-[#26252D] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-white">ChessV2 Theme Tokens</span>
              <button
                type="button"
                onClick={copyTokens}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1A1A20] hover:bg-[#AD303C] text-[11px] font-bold text-white transition-colors cursor-pointer"
              >
                {copiedCss ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCss ? 'Copied' : 'Copy CSS'}</span>
              </button>
            </div>
            <pre className="text-[11px] font-clock text-[#A6A0A8] overflow-x-auto leading-relaxed max-h-28 no-scrollbar">
              {NEWTHEME_CSS_SNIPPET}
            </pre>
          </div>

          <div className="pt-2 border-t border-[#26252D]">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#131317] hover:bg-[#AD303C]/22 border border-[#26252D] text-xs font-bold text-[#FCA5A5] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Local Account Data</span>
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-[#FCA5A5] text-center">
                  This clears all saved progress, unlocked themes, and chat blocks.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="btn-3d-dark py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetAccount();
                      setConfirmDelete(false);
                      onClose();
                    }}
                    className="btn-3d-red py-2.5 rounded-xl text-xs font-extrabold cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
