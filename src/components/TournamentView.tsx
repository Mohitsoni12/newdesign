import React, { useEffect, useState } from 'react';
import { Check, Trophy, Coins } from 'lucide-react';
import {
  CLASS_META,
  CLASS_ORDER,
  COURSE_ASSETS,
  PlayerClass,
  SUNDAY_STANDINGS,
} from '../data/eliteData';
import { ChibiCoach } from './ChibiCoach';
import { UI_ICONS } from '../data/spriteAssets';

interface TournamentViewProps {
  playerClass: PlayerClass;
  balance: number;
  registered: boolean;
  onToggleRegister: () => void;
}

function getNextSundayCountdown(): string {
  const now = new Date();
  const target = new Date(now);
  const daysUntilSunday = (7 - now.getDay()) % 7;
  target.setDate(now.getDate() + (daysUntilSunday === 0 && now.getHours() >= 19 ? 7 : daysUntilSunday));
  target.setHours(19, 0, 0, 0);

  const diff = Math.max(0, target.getTime() - now.getTime());
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  return `${d}d ${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s
    .toString()
    .padStart(2, '0')}s`;
}

export const TournamentView: React.FC<TournamentViewProps> = ({
  playerClass,
  balance,
  registered,
  onToggleRegister,
}) => {
  const [countdown, setCountdown] = useState(getNextSundayCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getNextSundayCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-5 pb-8 max-w-4xl mx-auto">
      {/* Top title row matching PDF tab headers */}
      <div className="flex items-center justify-between pt-1">
        <h1 className="font-display text-[26px] font-extrabold text-white tracking-tight">
          Tournament
        </h1>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#161519] border border-[#2C2A30] font-clock text-sm font-extrabold text-white">
          <Coins className="w-4 h-4 text-[#F06B78]" />
          <span>{balance.toLocaleString()}</span>
        </div>
      </div>

      {/* Rose-Checker Sunday Promotion Cup Hero */}
      <section className="rounded-3xl bg-[#141416] border-[1.5px] border-[#C93D4C]/65 overflow-hidden">
        <div className="rose-checker-band px-5 py-3 border-b border-[#8C1F2B] flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#26090D]">
            Weekly Class Arena
          </span>
          <span className="font-clock text-xs font-extrabold text-[#26090D]">
            Sunday 19:00
          </span>
        </div>
        <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={UI_ICONS.trophy}
            alt="Sunday Class Promotion Cup Trophy"
            className="w-24 h-24 object-contain shrink-0 drop-shadow-[0_10px_22px_rgba(0,0,0,0.6)]"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 space-y-1.5">
            <h2 className="font-display text-2xl font-extrabold text-white">
              Sunday Promotion Cup
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="text-[#A69FA4]">
                Starts in <strong className="font-clock text-white">{countdown}</strong>
              </span>
              <span className="text-xs font-bold text-[#F06B78]">Your tier: {playerClass}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleRegister}
            className={`px-6 py-3.5 rounded-2xl text-sm font-extrabold cursor-pointer shrink-0 flex items-center justify-center gap-2 min-h-[50px] ${
              registered ? 'btn-3d-green' : 'btn-3d-rose'
            }`}
          >
            {registered ? (
              <>
                <Check className="w-4 h-4" strokeWidth={3} />
                <span>Checked In</span>
              </>
            ) : (
              <>
                <Trophy className="w-4 h-4" />
                <span>Join Cup</span>
              </>
            )}
          </button>
        </div>
      </section>

      <ChibiCoach
        variant="side"
        size="sm"
        mood={registered ? 'happy' : 'thinking'}
        text={
          registered
            ? `You are locked in for Sunday. Keep your openings sharp to climb past ${playerClass}.`
            : `Check in early—Sunday is your weekly shot to promote up the Class ladder.`
        }
        highlight={registered ? playerClass : 'Class ladder'}
      />

      {/* Class D -> Elite Ladder */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-extrabold text-white">Class Ladder</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {CLASS_ORDER.map((tier) => {
            const meta = CLASS_META[tier];
            const isCurrent = tier === playerClass;
            return (
              <div
                key={tier}
                className={`rounded-2xl p-3.5 border-[1.5px] transition-colors ${
                  isCurrent
                    ? 'bg-[#1D1216] border-[#C93D4C]'
                    : 'bg-[#141416] border-[#26242A]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-extrabold text-sm" style={{ color: meta.color }}>
                    {tier}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-extrabold text-[#F06B78]">YOU</span>
                  )}
                </div>
                <div className="text-xs text-[#A69FA4] font-clock mt-2">{meta.range}</div>
                <div className="text-[11px] text-[#70696E] mt-0.5">{meta.hourlyBonus}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Current Standings Table styled with PDF left-edge accents */}
      <section className="rounded-2xl bg-[#141416] border border-[#26242A] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#26242A] flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-white">Top Standings</h2>
          <span className="text-xs text-[#70696E]">Last Sunday</span>
        </div>
        <div className="divide-y divide-[#222026]">
          {SUNDAY_STANDINGS.map((row) => (
            <div
              key={row.player}
              className="relative px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#1A191F] transition-colors"
            >
              <span
                aria-hidden="true"
                className="absolute left-0 inset-y-2.5 w-[3px] rounded-r-full"
                style={{ backgroundColor: CLASS_META[row.tier].color }}
              />
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="font-clock text-sm font-extrabold text-[#A69FA4] w-7">
                  #{row.rank}
                </span>
                <div className="min-w-0">
                  <div className="font-display font-bold text-white truncate">{row.player}</div>
                  <div className="text-[11px] font-bold" style={{ color: CLASS_META[row.tier].color }}>
                    {row.tier} · <span className="font-clock text-[#70696E]">{row.rating}</span>
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-clock text-base font-extrabold text-white">{row.points} pts</div>
                <div className="text-[11px] text-[#70696E]">{row.wins} wins</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
