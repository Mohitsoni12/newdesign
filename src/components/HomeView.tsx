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
}

export const HomeView: React.FC<HomeViewProps> = ({
  activeTheme,
  streak,
  balance,
  recentMatches,
  onPlayQuick,
  onNavigate,
  onOpenEmpire,
  onOpenStore,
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
    <div className="space-y-6 pb-8">
      {/* Hero Banner with Generated Studio Macro Chess Photography */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2C2831] bg-[#151418]">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] items-stretch">
          <div className="relative z-10 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-2.5 max-w-lg">
              <div className="text-xs font-medium text-[#A39BA0]">
                Class C <span aria-hidden="true">·</span> Rating <span className="font-clock text-[#F7F3F4]">1240</span>
              </div>
              <h1
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F7F3F4] leading-[1.1]"
                style={{ textWrap: 'balance' }}
              >
                Sharp chess, zero clutter.
              </h1>
              <p className="text-sm text-[#A39BA0] leading-relaxed max-w-md">
                Jump into rapid 1v1 matches, master opening courses, climb Class D to Elite every Sunday, and spar anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onPlayQuick()}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#AD303C] hover:bg-[#B63643] active:scale-[0.99] text-sm font-semibold text-white transition-all cursor-pointer min-h-[46px]"
              >
                <Swords className="w-4 h-4" />
                <span>Play Now</span>
              </button>
              <button
                type="button"
                onClick={() => setShowInvite(true)}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E1C22] hover:bg-[#2C2831] border border-[#2C2831] text-sm font-medium text-[#F7F3F4] transition-colors cursor-pointer min-h-[46px]"
              >
                <QrCode className="w-4 h-4" />
                <span>Invite Friend</span>
              </button>
            </div>
          </div>

          <div className="relative h-44 lg:h-auto overflow-hidden border-t lg:border-t-0 lg:border-l border-[#2C2831]">
            <img
              src={COURSE_ASSETS.heroCrown}
              alt="Deep rose-crimson and cream chessboard with obsidian and ivory chess pieces"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#151418]/90 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#151418]/50 lg:to-transparent pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Primary Quick Trio: Daily Puzzle, Chess Empire, Royal Store */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Daily Puzzle card */}
        <button
          type="button"
          onClick={() => onNavigate('train')}
          className="text-left rounded-2xl bg-[#151418] hover:bg-[#1E1C22] border border-[#2C2831] p-4 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-[#2C2831]">
            <ChessBoard
              fen={PUZZLES[0].fen}
              theme={activeTheme}
              showCoords={false}
              interactive={false}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs text-[#A39BA0]">
              <Flame className="w-3.5 h-3.5 text-[#B63643]" />
              <span className="font-clock">{streak} day streak</span>
            </div>
            <div className="font-display font-semibold text-base text-[#F7F3F4] mt-0.5 truncate">
              Daily Puzzle
            </div>
            <div className="text-xs text-[#766F74] mt-0.5">
              Mate in 1 <span aria-hidden="true">·</span> +{PUZZLES[0].reward} $CHESS
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#766F74] shrink-0" />
        </button>

        {/* Chess Empire shortcut */}
        <button
          type="button"
          onClick={onOpenEmpire}
          className="text-left rounded-2xl bg-[#151418] hover:bg-[#1E1C22] border border-[#2C2831] p-4 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-[#AD303C]/18 border border-[#B63643]/35 flex items-center justify-center shrink-0">
            <Castle className="w-6 h-6 text-[#F5EBED]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[#A39BA0]">Progression Tiles</div>
            <div className="font-display font-semibold text-base text-[#F7F3F4] mt-0.5">
              Chess Empire
            </div>
            <div className="text-xs text-[#766F74] mt-0.5 font-clock">
              {balance.toLocaleString()} $CHESS available
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#766F74] shrink-0" />
        </button>

        {/* Royal Store shortcut */}
        <button
          type="button"
          onClick={onOpenStore}
          className="text-left rounded-2xl bg-[#151418] hover:bg-[#1E1C22] border border-[#2C2831] p-4 transition-colors flex items-center gap-4 cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-[#1E1C22] border border-[#2C2831] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5 text-[#F5EBED]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[#A39BA0]">Board Themes</div>
            <div className="font-display font-semibold text-base text-[#F7F3F4] mt-0.5">
              Royal Store
            </div>
            <div className="text-xs text-[#766F74] mt-0.5">
              {BOARD_THEMES.length} themes <span aria-hidden="true">·</span> {activeTheme.name}
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#766F74] shrink-0" />
        </button>
      </section>

      {/* Two-Column Activity: Recent Games & Sunday Highlight */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-5 items-stretch">
        <div className="rounded-2xl bg-[#151418] border border-[#2C2831] p-5 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-[#2C2831]">
            <h2 className="font-display text-lg font-semibold text-[#F7F3F4]">Recent Games</h2>
            <span className="text-xs text-[#766F74] font-clock">{recentMatches.length} played</span>
          </div>
          <div className="divide-y divide-[#2C2831]/70 flex-1">
            {recentMatches.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between py-3 text-sm gap-3"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[#F7F3F4] truncate">vs {m.opponent}</div>
                  <div className="text-xs text-[#766F74] mt-0.5">
                    {m.moves} moves <span aria-hidden="true">·</span> {m.when}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-clock text-xs text-[#A39BA0]">+{m.reward}</span>
                  <span
                    className={`text-xs font-semibold w-12 text-right ${
                      m.result === 'win'
                        ? 'text-[#6EE7B7]'
                        : m.result === 'draw'
                          ? 'text-[#A39BA0]'
                          : 'text-[#FCA5A5]'
                    }`}
                  >
                    {m.result === 'win' ? 'Win' : m.result === 'draw' ? 'Draw' : 'Loss'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#151418] border border-[#2C2831] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={COURSE_ASSETS.trophyCrest}
              alt="Sunday Class Promotion Trophy"
              className="w-16 h-16 rounded-xl object-cover border border-[#2C2831] shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="text-xs text-[#A39BA0]">Class Promotion Cup</div>
              <h3 className="font-display text-lg font-semibold text-[#F7F3F4] mt-0.5">
                Sunday Arena
              </h3>
              <div className="font-clock text-xs text-[#B63643] mt-0.5">Starts Sun 19:00</div>
            </div>
          </div>
          <p className="text-xs text-[#A39BA0] leading-relaxed">
            Top finishers promote from Class C to Class B and unlock higher hourly point accrual plus the Class B chat room.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('tournament')}
            className="w-full py-2.5 rounded-xl bg-[#1E1C22] hover:bg-[#AD303C] border border-[#2C2831] hover:border-[#B63643] text-sm font-semibold text-[#F7F3F4] transition-colors cursor-pointer"
          >
            View Tournament
          </button>
        </div>
      </section>

      {/* Friend Invite Modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#151418] border border-[#2C2831] p-5 space-y-4 animate-soft-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#F7F3F4]">
                Challenge a Friend
              </h3>
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="p-2 text-[#A39BA0] hover:text-white cursor-pointer"
                aria-label="Close invite modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#A39BA0]">
              Share this instant 1v1 match link. Works directly in mobile browsers and opens inside the app.
            </p>
            <div className="flex items-center gap-2 rounded-xl bg-[#0D0D0F] border border-[#2C2831] p-2 pl-3">
              <span className="font-clock text-xs text-[#F7F3F4] truncate flex-1">{inviteLink}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#AD303C] hover:bg-[#B63643] text-xs font-semibold text-white shrink-0 cursor-pointer"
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
