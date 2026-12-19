import React, { useMemo, useState } from 'react';
import { Send, Lock, Flag, Ban, Filter, TrendingUp } from 'lucide-react';
import {
  CLASS_META,
  CLASS_ORDER,
  ChatMessage,
  ChatRoomId,
  PlayerClass,
} from '../data/eliteData';
import { ChibiCoach } from './ChibiCoach';

interface ChatViewProps {
  playerClass: PlayerClass;
  balance: number;
  messages: ChatMessage[];
  blockedUsers: string[];
  onSendMessage: (room: ChatRoomId, text: string) => void;
  onBlockUser: (username: string) => void;
  onReportMessage: (msg: ChatMessage) => void;
}

const ROOMS: Array<{ id: ChatRoomId; label: string }> = [
  { id: 'global', label: 'Global' },
  { id: 'Class D', label: 'Class D' },
  { id: 'Class C', label: 'Class C' },
  { id: 'Class B', label: 'Class B' },
  { id: 'Class A', label: 'Class A' },
  { id: 'Elite', label: 'Elite' },
];

const MINI_CHECKER = (color: string) => (
  <div
    aria-hidden="true"
    className="w-11 h-11 rounded-xl overflow-hidden grid grid-cols-4 grid-rows-4 shrink-0 border border-white/10"
  >
    {Array.from({ length: 16 }).map((_, i) => {
      const r = Math.floor(i / 4);
      const c = i % 4;
      const isLight = (r + c) % 2 === 0;
      return (
        <span
          key={i}
          style={{ backgroundColor: isLight ? '#F5EFF0' : color }}
        />
      );
    })}
  </div>
);

/**
 * Exact DESIGNSAMPLE.pdf p1 ("My games" -> "Chat") layout:
 * - Header title left + stat pill & filter icon right
 * - Centered dark speech bubble with downward pointer onto centered borderless chibi coach
 * - Stacked dark rounded rows with tiny checkerboard thumbnails & colored left-edge arc glow
 * - Pinned bottom composer + full 3D rose send button
 */
export const ChatView: React.FC<ChatViewProps> = ({
  playerClass,
  balance,
  messages,
  blockedUsers,
  onSendMessage,
  onBlockUser,
  onReportMessage,
}) => {
  const [activeRoom, setActiveRoom] = useState<ChatRoomId>('global');
  const [showRooms, setShowRooms] = useState(true);
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const playerRankIndex = CLASS_ORDER.indexOf(playerClass);

  const isLocked = (room: ChatRoomId) => {
    if (room === 'global') return false;
    return CLASS_ORDER.indexOf(room) > playerRankIndex;
  };

  const locked = isLocked(activeRoom);

  const roomMessages = useMemo(() => {
    return messages.filter(
      (m) => m.room === activeRoom && !blockedUsers.includes(m.sender),
    );
  }, [messages, activeRoom, blockedUsers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || locked) return;
    onSendMessage(activeRoom, cleaned);
    setDraft('');
  };

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2400);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-100px)] lg:h-[calc(100dvh-116px)] min-h-[500px] max-w-3xl mx-auto">
      {/* Header matching PDF p1 */}
      <div className="flex items-center justify-between gap-2 pb-2 shrink-0">
        <h1 className="font-display text-[26px] font-extrabold text-white tracking-tight">
          Chat
        </h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131317] border border-[#26252D] font-clock text-sm font-extrabold text-white">
            <TrendingUp className="w-4 h-4 text-[#F06B78]" />
            <span>{balance}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowRooms((s) => !s)}
            className="w-10 h-10 rounded-xl bg-[#131317] border border-[#26252D] flex items-center justify-center text-white cursor-pointer"
            aria-label="Toggle class room filter"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Exact PDF p1 Centered Chibi Coach + Downward-Tail Speech Bubble */}
      <div className="pt-1 pb-2 shrink-0">
        <ChibiCoach
          variant="centered"
          size="md"
          mood={locked ? 'thinking' : 'calm'}
          text={
            locked
              ? `Promote to ${activeRoom} this Sunday to unlock this room!`
              : `Welcome to ${activeRoom === 'global' ? 'Global' : activeRoom} chat! Share lines and keep it respectful.`
          }
          highlight={locked ? activeRoom : activeRoom === 'global' ? 'Global' : activeRoom}
        />
      </div>

      {/* Horizontal Class Room Switcher */}
      {showRooms && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 shrink-0">
          {ROOMS.map((r) => {
            const rLocked = isLocked(r.id);
            const active = activeRoom === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveRoom(r.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-colors cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-[#AD303C]/22 border-[#C93D4C] text-white'
                    : 'bg-[#131317] border-[#26252D] text-[#A6A0A8] hover:text-white'
                }`}
              >
                {rLocked && <Lock className="w-3 h-3 text-[#70696E]" />}
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {notice && (
        <div className="mb-2 px-3 py-2 rounded-xl bg-[#1D1C20] border border-[#C93D4C]/60 text-xs text-[#F8F4F5] shrink-0">
          {notice}
        </div>
      )}

      {/* Message List styled after PDF p1 stacked dark cards with mini checkerboards & left-edge color arc */}
      <div className="flex-1 overflow-y-auto py-2 space-y-2.5 no-scrollbar">
        {roomMessages.length === 0 ? (
          <div className="text-center py-8 text-sm text-[#70696E]">
            No messages yet in {activeRoom === 'global' ? 'Global' : activeRoom}.
          </div>
        ) : (
          roomMessages.map((msg) => {
            const meta = CLASS_META[msg.senderClass];
            const arcColor = msg.isOwn ? '#C93D4C' : meta.color;
            return (
              <div
                key={msg.id}
                className={`relative rounded-2xl border p-3 flex items-start gap-3 overflow-hidden ${
                  msg.isOwn
                    ? 'bg-[#1B1215] border-[#C93D4C]/55'
                    : 'bg-[#131317] border-[#26252D]'
                }`}
              >
                {/* Exact PDF p1 subtle colored left-edge accent bar */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 inset-y-2 w-[3px] rounded-r-full"
                  style={{ backgroundColor: arcColor }}
                />

                {MINI_CHECKER(msg.isOwn ? '#AD303C' : '#9E2834')}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs min-w-0">
                      <span className="font-display font-extrabold text-white truncate">
                        {msg.sender}
                      </span>
                      <span
                        className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-black/40"
                        style={{ color: meta.color }}
                      >
                        {meta.short}
                      </span>
                    </div>
                    <span className="font-clock text-[11px] text-[#70696E] shrink-0">
                      {msg.time}
                    </span>
                  </div>

                  <p className="text-[13.5px] text-[#EDE7E9] leading-snug mt-1 break-words">
                    {msg.text}
                  </p>

                  {!msg.isOwn && (
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-[#70696E]">
                      <button
                        type="button"
                        onClick={() => {
                          onReportMessage(msg);
                          showToast(`Reported message from ${msg.sender}.`);
                        }}
                        className="flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onBlockUser(msg.sender);
                          showToast(`Blocked ${msg.sender}.`);
                        }}
                        className="flex items-center gap-1 hover:text-[#FCA5A5] cursor-pointer"
                      >
                        <Ban className="w-3 h-3" />
                        <span>Block</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Composer + Tactile 3D Send Button (matching PDF p1 big CTA energy) */}
      {locked ? (
        <div className="pt-2 shrink-0">
          <div className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#131317] border border-[#26252D] text-xs font-semibold text-[#A6A0A8]">
            <Lock className="w-4 h-4 text-[#F06B78]" />
            <span>Promote to {activeRoom} in Sunday Tournament to post here.</span>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex items-center gap-2.5 pt-2 shrink-0">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={240}
            placeholder={`Message ${activeRoom === 'global' ? 'Global' : activeRoom}…`}
            className="flex-1 h-12 px-4 rounded-2xl bg-[#131317] border border-[#26252D] focus:border-[#C93D4C] focus:outline-none text-sm text-white placeholder:text-[#706B74]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="btn-3d-rose h-12 px-5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      )}
    </div>
  );
};
