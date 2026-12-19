import React, { useMemo, useState } from 'react';
import { Send, Lock, Flag, Ban, ShieldCheck } from 'lucide-react';
import {
  CLASS_META,
  CLASS_ORDER,
  ChatMessage,
  ChatRoomId,
  PlayerClass,
} from '../data/eliteData';

interface ChatViewProps {
  playerClass: PlayerClass;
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

export const ChatView: React.FC<ChatViewProps> = ({
  playerClass,
  messages,
  blockedUsers,
  onSendMessage,
  onBlockUser,
  onReportMessage,
}) => {
  const [activeRoom, setActiveRoom] = useState<ChatRoomId>('global');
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
    <div className="flex flex-col h-[calc(100dvh-148px)] lg:h-[calc(100dvh-116px)] min-h-[460px]">
      {/* Header + Room Switcher */}
      <div className="space-y-3 pb-3 border-b border-[#2C2831] shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#F7F3F4]">Chat</h1>
            <p className="text-xs text-[#A39BA0] mt-0.5">
              Separate rooms by Class <span aria-hidden="true">·</span> You are {playerClass}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#A39BA0]">
            <ShieldCheck className="w-4 h-4 text-[#B63643]" />
            <span className="hidden sm:inline">Moderated</span>
          </div>
        </div>

        {/* Horizontal Class Room Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {ROOMS.map((r) => {
            const rLocked = isLocked(r.id);
            const active = activeRoom === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveRoom(r.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer min-h-[38px] ${
                  active
                    ? 'bg-[#AD303C]/20 border-[#B63643] text-white'
                    : 'bg-[#151418] border-[#2C2831] text-[#A39BA0] hover:text-white'
                }`}
              >
                {rLocked && <Lock className="w-3 h-3 text-[#766F74]" />}
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div className="mt-2 px-3 py-2 rounded-xl bg-[#1E1C22] border border-[#B63643]/50 text-xs text-[#F5EBED] shrink-0">
          {notice}
        </div>
      )}

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3 no-scrollbar">
        {roomMessages.length === 0 ? (
          <div className="text-center py-10 text-sm text-[#766F74]">
            No messages yet in {activeRoom === 'global' ? 'Global' : activeRoom}.
          </div>
        ) : (
          roomMessages.map((msg) => {
            const meta = CLASS_META[msg.senderClass];
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.isOwn ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 py-2.5 border ${
                    msg.isOwn
                      ? 'bg-[#AD303C]/25 border-[#B63643]/50 text-[#F7F3F4]'
                      : 'bg-[#151418] border-[#2C2831] text-[#F7F3F4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#F7F3F4]">{msg.sender}</span>
                      <span className="font-medium" style={{ color: meta.color }}>
                        {msg.senderClass}
                      </span>
                    </div>
                    <span className="font-clock text-[11px] text-[#766F74]">{msg.time}</span>
                  </div>
                  <p className="text-sm text-[#EAE4E6] leading-relaxed break-words">{msg.text}</p>

                  {!msg.isOwn && (
                    <div className="flex items-center gap-3 mt-2 pt-1.5 border-t border-[#2C2831]/60 text-[11px] text-[#766F74]">
                      <button
                        type="button"
                        onClick={() => {
                          onReportMessage(msg);
                          showToast(`Reported message from ${msg.sender} for review.`);
                        }}
                        className="flex items-center gap-1 hover:text-[#F5EBED] cursor-pointer"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onBlockUser(msg.sender);
                          showToast(`Blocked ${msg.sender}. Their messages are now hidden.`);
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

      {/* Composer / Class Lock Footer */}
      {locked ? (
        <div className="pt-3 border-t border-[#2C2831] shrink-0">
          <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#151418] border border-[#2C2831] text-xs text-[#A39BA0]">
            <Lock className="w-4 h-4 text-[#B63643]" />
            <span>Promote to {activeRoom} in Sunday Tournaments to post in this room.</span>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-3 border-t border-[#2C2831] shrink-0">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={240}
            placeholder={`Message ${activeRoom === 'global' ? 'Global' : activeRoom} room…`}
            className="flex-1 h-11 px-4 rounded-xl bg-[#151418] border border-[#2C2831] focus:border-[#B63643] focus:outline-none text-sm text-[#F7F3F4] placeholder:text-[#766F74]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="h-11 px-4 rounded-xl bg-[#AD303C] hover:bg-[#B63643] disabled:opacity-40 text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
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
