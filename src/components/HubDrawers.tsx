import React, { useState } from 'react';
import { X, Check, Copy, Volume2, VolumeX, Trash2, Shield } from 'lucide-react';
import {
  BOARD_THEMES,
  BoardTheme,
  EmpireTile,
  NEWTHEME_CSS_SNIPPET,
  PlayerClass,
} from '../data/eliteData';
import { ChessBoard } from './ChessBoard';

interface StoreDrawerProps {
  open: boolean;
  balance: number;
  unlockedThemes: string[];
  activeThemeId: string;
  onClose: () => void;
  onSelectTheme: (theme: BoardTheme) => void;
}

export const StoreDrawer: React.FC<StoreDrawerProps> = ({
  open,
  balance,
  unlockedThemes,
  activeThemeId,
  onClose,
  onSelectTheme,
}) => {
  if (!open) return null;
  const previewFen = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#151418] border border-[#2C2831] overflow-hidden animate-soft-pop safe-pb">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2C2831] shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F7F3F4]">Royal Store</h2>
            <p className="text-xs text-[#A39BA0] font-clock">
              Balance: {balance.toLocaleString()} $CHESS (virtual gameplay points)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#A39BA0] hover:text-white cursor-pointer"
            aria-label="Close Royal Store"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BOARD_THEMES.map((t) => {
            const owned = unlockedThemes.includes(t.id);
            const active = activeThemeId === t.id;
            const canAfford = balance >= t.cost;

            return (
              <div
                key={t.id}
                className={`rounded-2xl border overflow-hidden flex flex-col ${
                  active ? 'border-[#B63643] bg-[#1E1C22]' : 'border-[#2C2831] bg-[#0D0D0F]'
                }`}
              >
                <div className="w-full aspect-square">
                  <ChessBoard fen={previewFen} theme={t} showCoords={false} interactive={false} />
                </div>
                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="font-display font-bold text-sm text-[#F7F3F4]">{t.name}</div>
                    <p className="text-xs text-[#A39BA0] mt-0.5">{t.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!owned && !canAfford}
                    onClick={() => onSelectTheme(t)}
                    className={`w-full py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                      active
                        ? 'bg-[#AD303C]/25 border border-[#B63643] text-[#F5EBED]'
                        : owned
                          ? 'bg-[#1E1C22] hover:bg-[#2C2831] text-white border border-[#2C2831]'
                          : 'bg-[#AD303C] hover:bg-[#B63643] text-white'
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#151418] border border-[#2C2831] overflow-hidden animate-soft-pop safe-pb">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2C2831] shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F7F3F4]">Chess Empire</h2>
            <p className="text-xs text-[#A39BA0] font-clock">
              {totalRate} / hr rate <span aria-hidden="true">·</span> {balance.toLocaleString()} $CHESS
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#A39BA0] hover:text-white cursor-pointer"
            aria-label="Close Chess Empire"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-3">
          {tiles.map((tile) => {
            const cost = tile.upgradeCost + tile.level * 180;
            const canAfford = balance >= cost;
            return (
              <div
                key={tile.id}
                className="rounded-2xl bg-[#0D0D0F] border border-[#2C2831] p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-sm text-[#F7F3F4]">
                      {tile.name}
                    </span>
                    <span className="font-clock text-xs text-[#B63643]">Lv {tile.level}</span>
                  </div>
                  <p className="text-xs text-[#A39BA0] mt-1">{tile.description}</p>
                  <div className="font-clock text-[11px] text-[#766F74] mt-1">
                    +{tile.baseRate} / hr per level
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onUpgradeTile(tile.id)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#AD303C] hover:bg-[#B63643] disabled:opacity-40 text-xs font-semibold text-white shrink-0 font-clock cursor-pointer"
                >
                  {cost}
                </button>
              </div>
            );
          })}
          <p className="text-[11px] text-[#766F74] pt-2 leading-relaxed">
            $CHESS points are strictly virtual gameplay rewards with no real-world monetary value. They cannot be bought, sold, traded, or cashed out.
          </p>
        </div>
      </div>
    </div>
  );
};

interface ProfileDrawerProps {
  open: boolean;
  playerClass: PlayerClass;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onResetAccount: () => void;
}

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  open,
  playerClass,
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-md max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#151418] border border-[#2C2831] overflow-hidden animate-soft-pop safe-pb">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2C2831]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#AD303C] flex items-center justify-center font-display font-bold text-white">
              M
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#F7F3F4]">Profile & Settings</h2>
              <div className="text-xs text-[#A39BA0]">
                {playerClass} <span aria-hidden="true">·</span> Rating 1240
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmDelete(false);
              onClose();
            }}
            className="p-2 text-[#A39BA0] hover:text-white cursor-pointer"
            aria-label="Close profile"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {/* Audio toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#0D0D0F] border border-[#2C2831] text-sm cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-[#F7F3F4]">
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#B63643]" /> : <VolumeX className="w-4 h-4 text-[#766F74]" />}
              Board Sound Effects
            </span>
            <span className="text-xs font-semibold text-[#A39BA0]">
              {soundEnabled ? 'On' : 'Off'}
            </span>
          </button>

          {/* Fair Play Summary */}
          <div className="rounded-xl bg-[#0D0D0F] border border-[#2C2831] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F7F3F4]">
              <Shield className="w-4 h-4 text-[#B63643]" />
              <span>Fair Play Charter</span>
            </div>
            <p className="text-xs text-[#A39BA0] leading-relaxed">
              Ad-free competitive environment. External engines, multi-accounting, and rating manipulation are prohibited.
            </p>
          </div>

          {/* Copyable CSS theme snippet for Mohit's ChessV2 NEWTHEMEBRANCH */}
          <div className="rounded-xl bg-[#0D0D0F] border border-[#2C2831] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F7F3F4]">
                ChessV2 Theme Tokens
              </span>
              <button
                type="button"
                onClick={copyTokens}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1E1C22] hover:bg-[#AD303C] text-[11px] font-semibold text-white transition-colors cursor-pointer"
              >
                {copiedCss ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCss ? 'Copied' : 'Copy CSS'}</span>
              </button>
            </div>
            <pre className="text-[11px] font-clock text-[#A39BA0] overflow-x-auto leading-relaxed max-h-32 no-scrollbar">
              {NEWTHEME_CSS_SNIPPET}
            </pre>
          </div>

          {/* In-app Account Deletion (App Store 5.1.1(v) compliant UX) */}
          <div className="pt-2 border-t border-[#2C2831]">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1E1C22] hover:bg-[#AD303C]/25 border border-[#2C2831] text-xs font-medium text-[#FCA5A5] cursor-pointer"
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
                    className="py-2 rounded-xl bg-[#1E1C22] text-xs font-semibold text-white cursor-pointer"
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
                    className="py-2 rounded-xl bg-[#B63643] text-xs font-semibold text-white cursor-pointer"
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
