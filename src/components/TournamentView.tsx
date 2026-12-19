import React, { useEffect, useState } from 'react';
import { Check, Trophy } from 'lucide-react';
import {
  CLASS_META,
  CLASS_ORDER,
  COURSE_ASSETS,
  PlayerClass,
  SUNDAY_STANDINGS,
} from '../data/eliteData';

interface TournamentViewProps {
  playerClass: PlayerClass;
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
  registered,
  onToggleRegister,
}) => {
  const [countdown, setCountdown] = useState(getNextSundayCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getNextSundayCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-6 pb-8">
      {/* Sunday Promotion Cup Hero */}
      <section className="rounded-2xl bg-[#151418] border border-[#2C2831] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={COURSE_ASSETS.trophyCrest}
            alt="Sunday Class Promotion Cup Trophy"
            className="w-24 h-24 rounded-2xl object-cover border border-[#2C2831] shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 space-y-2">
            <div className="text-xs text-[#A39BA0]">
              Weekly Arena <span aria-hidden="true">·</span> Sunday 19:00
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F3F4]">
              Sunday Promotion Cup
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="text-[#A39BA0]">
                Starts in <strong className="font-clock text-[#F5EBED]">{countdown}</strong>
              </span>
              <span className="text-xs text-[#766F74]">Your tier: {playerClass}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleRegister}
            className={`px-5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer shrink-0 flex items-center justify-center gap-2 min-h-[46px] ${
              registered
                ? 'bg-[#1E1C22] border border-[#B63643] text-[#F5EBED]'
                : 'bg-[#AD303C] hover:bg-[#B63643] text-white'
            }`}
          >
            {registered ? (
              <>
                <Check className="w-4 h-4" />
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

      {/* Class D -> Elite Ladder */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F7F3F4]">Class Ladder</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {CLASS_ORDER.map((tier) => {
            const meta = CLASS_META[tier];
            const isCurrent = tier === playerClass;
            return (
              <div
                key={tier}
                className={`rounded-2xl p-3.5 border transition-colors ${
                  isCurrent
                    ? 'bg-[#AD303C]/18 border-[#B63643]'
                    : 'bg-[#151418] border-[#2C2831]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm" style={{ color: meta.color }}>
                    {tier}
                  </span>
                  {isCurrent && (
                    <span className="text-[11px] font-medium text-[#F5EBED]">You</span>
                  )}
                </div>
                <div className="text-xs text-[#A39BA0] font-clock mt-2">{meta.range}</div>
                <div className="text-[11px] text-[#766F74] mt-0.5">{meta.hourlyBonus}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Current Standings Table */}
      <section className="rounded-2xl bg-[#151418] border border-[#2C2831] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#2C2831] flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#F7F3F4]">Top Standings</h2>
          <span className="text-xs text-[#766F74]">Last Sunday</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#2C2831] text-xs text-[#766F74]">
                <th className="py-2.5 px-5 font-medium">Rank</th>
                <th className="py-2.5 px-3 font-medium">Player</th>
                <th className="py-2.5 px-3 font-medium">Class</th>
                <th className="py-2.5 px-3 font-medium text-right">Rating</th>
                <th className="py-2.5 px-5 font-medium text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C2831]/60">
              {SUNDAY_STANDINGS.map((row) => (
                <tr key={row.player} className="hover:bg-[#1E1C22]/50 transition-colors">
                  <td className="py-3 px-5 font-clock text-[#A39BA0]">#{row.rank}</td>
                  <td className="py-3 px-3 font-medium text-[#F7F3F4]">{row.player}</td>
                  <td
                    className="py-3 px-3 text-xs font-semibold"
                    style={{ color: CLASS_META[row.tier].color }}
                  >
                    {row.tier}
                  </td>
                  <td className="py-3 px-3 font-clock text-right text-[#A39BA0]">{row.rating}</td>
                  <td className="py-3 px-5 font-clock text-right font-semibold text-[#F5EBED]">
                    {row.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
