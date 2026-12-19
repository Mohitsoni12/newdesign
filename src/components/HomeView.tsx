import React, { useState } from 'react';
import {
  Swords,
  QrCode,
  Flame,
  Castle,
  ShoppingBag,
  ChevronRight,
  Copy,
  Check,
  X,
} from 'lucide-react';
import {
  BOARD_THEMES,
  BoardTheme,
  BotProfile,
  COURSE_ASSETS,
  NavTab,
  PUZZLES,
} from '../data/eliteData';
import { ChessBoard } from './ChessBoard';
import { ChibiCoach } from './ChibiCoach';
import { UI_ICONS } from '../data/spriteAssets';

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

  return (
    <div className="space-y-5 pb-8">
      {/* Compact Rose-Obsidian Hero Card with tactile 3D CTAs */}
      <section className="relative overflow-hidden rounded-3xl border border-[#28262D] bg-[#141416]">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] items-stretch">
          <div className="relative z-10 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5 max-w-lg">
              <div className="text-xs font-semibold text-[#A69FA4]">
                Class C <span aria-hidden="true">·</span> Rating{' '}
                <span className="font-clock text-white">1240</span>
              </div>
              <h1
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Sharp chess, zero clutter.
              </h1>
              <p className="text-sm text-[#A69FA4] leading-relaxed max-w-md">
                Play rapid 1v1 matches, clear guided course paths, climb Class D to Elite every Sunday, and spar bots anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onPlayQuick()}
                className="btn-3d-rose flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-[15px] font-extrabold cursor-pointer min-h-[50px]"
              >
                <Swords className="w-4 h-4" />
                <span>Play Now</span>
              </button>
              <button
                type="button"
                onClick={() => setShowInvite(true)}
                className="btn-3d-dark flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold cursor-pointer min-h-[50px]"
              >
                <QrCode className="w-4 h-4" />
                <span>Invite Friend</span>
              </button>
            </div>
          </div>

          <div className="relative h-40 lg:h-auto overflow-hidden border-t lg:border-t-0 lg:border-l border-[#28262D]">
            <img
              src={COURSE_ASSETS.heroCrown}
              alt="Deep rose-crimson and cream chessboard with obsidian and ivory chess pieces"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#141416]/55 lg:to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Borderless Chibi Coach Greeting Strip (PDF style) */}
      <ChibiCoach
        variant="side"
        mood="coach"
        size="md"
        text="Welcome back. Clear one guided lesson today before the Sunday Cup."
        highlight="guided lesson"
        actionLabel="Open Courses Path"
        onAction={() => onNavigate('courses')}
      />

      {/* Exact PDF p13-inspired Streak Strip with 3D Flame Sprite */}
      <button
        type="button"
        onClick={onOpenProfile}
        className="w-full text-left rounded-2xl bg-[#141416] border border-[#26242A] hover:border-[#C93D4C]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3.5">
          <img
            src={UI_ICONS.flame}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-14 h-14 object-contain shrink-0 drop-shadow-[0_6px_14px_rgba(240,107,120,0.4)]"
          />
          <div>
            <div className="font-display text-lg font-extrabold text-white leading-tight">
              {streak} days in a row!
            </div>
            <div className="text-xs text-[#A69FA4]">Today already counts · View profile stats</div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {WEEK_DAYS.map((d, i) => {
            const checked = i < Math.min(7, streak);
            return (
              <div key={`${d}-${i}`} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-[#A69FA4]">{d}</span>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                    checked
                      ? 'bg-[#C93D4C] border-[#F06B78] text-white'
                      : 'bg-[#222026] border-[#2E2B33] text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </span>
              </div>
            );
          })}
        </div>
      </button>

      {/* Primary Quick Trio */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigate('train')}
          className="text-left rounded-2xl bg-[#141416] hover:bg-[#1B1A1F] border border-[#26242A] p-4 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[#2C2A30]">
            <ChessBoard
              fen={PUZZLES[0].fen}
              theme={activeTheme}
              showCoords={false}
              interactive={false}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#F06B78]">Daily Puzzle</div>
            <div className="font-display font-extrabold text-base text-white mt-0.5 truncate">
              Back-Rank Strike
            </div>
            <div className="text-xs text-[#A69FA4] mt-0.5 font-clock">
              Mate in 1 · +{PUZZLES[0].reward} $CHESS
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#70696E] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenEmpire}
          className="text-left rounded-2xl bg-[#141416] hover:bg-[#1B1A1F] border border-[#26242A] p-4 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#AD303C]/18 border border-[#C93D4C]/35 flex items-center justify-center shrink-0">
            <Castle className="w-6 h-6 text-[#F5EBED]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[#A69FA4]">Progression Tiles</div>
            <div className="font-display font-extrabold text-base text-white mt-0.5">
              Chess Empire
            </div>
            <div className="text-xs text-[#70696E] mt-0.5 font-clock">
              {balance.toLocaleString()} $CHESS available
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#70696E] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenStore}
          className="text-left rounded-2xl bg-[#141416] hover:bg-[#1B1A1F] border border-[#26242A] p-4 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#1D1C20] border border-[#2C2A30] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5 text-[#F5EBED]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[#A69FA4]">Board Themes</div>
            <div className="font-display font-extrabold text-base text-white mt-0.5">
              Royal Store
            </div>
            <div className="text-xs text-[#70696E] mt-0.5">
              {BOARD_THEMES.length} themes · {activeTheme.name}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#70696E] shrink-0" />
        </button>
      </section>

      {/* Two-Column Activity: Recent Games (with PDF p1 left arc glow) & Sunday Arena */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-4 items-stretch">
        <div className="rounded-2xl bg-[#141416] border border-[#26242A] p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-white">Recent Games</h2>
            <span className="text-xs text-[#70696E] font-clock">{recentMatches.length} played</span>
          </div>
          <div className="space-y-2 flex-1">
            {recentMatches.map((m) => (
              <div
                key={m.id}
                className="relative rounded-xl bg-[#19181D] border border-[#26242A] px-4 py-3 flex items-center justify-between text-sm gap-3 overflow-hidden"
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
                  <div className="font-bold text-white truncate">vs {m.opponent}</div>
                  <div className="text-xs text-[#70696E] mt-0.5">
                    {m.moves} moves · {m.when}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-clock text-xs text-[#A69FA4]">+{m.reward}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                      m.result === 'win'
                        ? 'bg-[#173A22] text-[#5AD149]'
                        : m.result === 'draw'
                          ? 'bg-[#25242B] text-[#A69FA4]'
                          : 'bg-[#36151B] text-[#F87171]'
                    }`}
                  >
                    {m.result === 'win' ? 'Win' : m.result === 'draw' ? 'Draw' : 'Loss'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#141416] border border-[#26242A] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={UI_ICONS.trophy}
              alt="Sunday Class Promotion Trophy"
              className="w-16 h-16 object-contain shrink-0 drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="text-xs text-[#A69FA4]">Class Promotion Cup</div>
              <h3 className="font-display text-lg font-extrabold text-white mt-0.5">
                Sunday Arena
              </h3>
              <div className="font-clock text-xs font-bold text-[#F06B78] mt-0.5">
                Starts Sun 19:00
              </div>
            </div>
          </div>
          <p className="text-xs text-[#A69FA4] leading-relaxed">
            Top finishers promote from Class C to Class B and unlock higher hourly point accrual plus the Class B chat room.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('tournament')}
            className="btn-3d-dark w-full py-3 rounded-2xl text-sm font-extrabold cursor-pointer"
          >
            View Tournament
          </button>
        </div>
      </section>

      {/* Friend Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#141416] border border-[#2C2A30] p-5 space-y-4 animate-soft-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-white">
                Challenge a Friend
              </h3>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="p-2 text-[#A69FA4] hover:text-white cursor-pointer"
                aria-label="Close invite modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#A69FA4]">
              Share this instant 1v1 match link. Opens directly in mobile browsers and inside the app.
            </p>
            <div className="flex items-center gap-2 rounded-2xl bg-[#0A0A0C] border border-[#2C2A30] p-2 pl-3">
              <span className="font-clock text-xs text-white truncate flex-1">{inviteLink}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="btn-3d-rose flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer"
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
