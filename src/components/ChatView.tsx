import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Lock,
  Flag,
  Ban,
  Swords,
  Smile,
  Info,
  X,
  Link2,
  Check,
  ChevronRight,
} from 'lucide-react';
import {
  AvatarConfig,
  BOTS,
  BotProfile,
  CLASS_META,
  CLASS_ORDER,
  ChatMessage,
  ChatRoomId,
  PlayerClass,
} from '../data/eliteData';
import { CHIBI_PORTRAITS, RANK_BADGES } from '../data/spriteAssets';
import { AvatarRenderer } from './AvatarStudio';

interface ChatViewProps {
  username: string;
  avatarConfig: AvatarConfig;
  playerClass: PlayerClass;
  balance: number;
  messages: ChatMessage[];
  blockedUsers: string[];
  onSendMessage: (room: ChatRoomId, text: string) => void;
  onBlockUser: (username: string) => void;
  onReportMessage: (msg: ChatMessage) => void;
  onAcceptChallenge?: (bot?: BotProfile) => void;
}

const ROOMS: Array<{
  id: ChatRoomId;
  label: string;
  title: string;
  badgeTier: PlayerClass;
  desc: string;
  online: number;
}> = [
  {
    id: 'global',
    label: 'Global',
    title: 'Global Lounge',
    badgeTier: 'Class D',
    desc: 'Open club lounge for all EliteChess players.',
    online: 142,
  },
  {
    id: 'Class D',
    label: 'Class D',
    title: 'Class D Lounge',
    badgeTier: 'Class D',
    desc: 'Public chat room open to all players.',
    online: 48,
  },
  {
    id: 'Class C',
    label: 'Class C',
    title: 'Class C Lounge',
    badgeTier: 'Class C',
    desc: 'Tacticians & rising club competitors.',
    online: 36,
  },
  {
    id: 'Class B',
    label: 'Class B',
    title: 'Class B Lounge',
    badgeTier: 'Class B',
    desc: 'Strong positional players & rapid grinders.',
    online: 24,
  },
  {
    id: 'Class A',
    label: 'Class A',
    title: 'Class A Lounge',
    badgeTier: 'Class A',
    desc: 'High-rated academy contenders.',
    online: 15,
  },
  {
    id: 'Elite',
    label: 'Elite',
    title: 'Elite Grand Lounge',
    badgeTier: 'Elite',
    desc: 'Top-seeded Sunday Cup grandmasters.',
    online: 8,
  },
];

const TIER_ACCESS_ROWS: Array<{
  tier: PlayerClass;
  label: string;
  access: string;
}> = [
  { tier: 'Elite', label: 'ELITE', access: 'All lounges' },
  { tier: 'Class A', label: 'CLASS A', access: 'Class A – D' },
  { tier: 'Class B', label: 'CLASS B', access: 'Class B – D' },
  { tier: 'Class C', label: 'CLASS C', access: 'Class C & D' },
  { tier: 'Class D', label: 'CLASS D', access: 'Open lounge' },
];

const QUICK_EMOJIS = ['♟️', '🔥', '👑', '⚔️', 'GG!', 'Nice move!', '👏', '🤝'];

function senderPortrait(sender: string): string {
  let sum = 0;
  for (let i = 0; i < sender.length; i++) sum += sender.charCodeAt(i);
  const pool = [
    CHIBI_PORTRAITS.calm,
    CHIBI_PORTRAITS.thinking,
    CHIBI_PORTRAITS.happy,
    CHIBI_PORTRAITS.coach,
  ];
  return pool[sum % pool.length];
}

export const ChatView: React.FC<ChatViewProps> = ({
  username,
  avatarConfig,
  playerClass,
  messages,
  blockedUsers,
  onSendMessage,
  onBlockUser,
  onReportMessage,
  onAcceptChallenge,
}) => {
  const [activeRoom, setActiveRoom] = useState<ChatRoomId>('global');
  const [draft, setDraft] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const playerRankIndex = CLASS_ORDER.indexOf(playerClass);

  const isLocked = (room: ChatRoomId) => {
    if (room === 'global') return false;
    return CLASS_ORDER.indexOf(room) > playerRankIndex;
  };

  const locked = isLocked(activeRoom);
  const roomMeta = ROOMS.find((r) => r.id === activeRoom) ?? ROOMS[0];

  const roomMessages = useMemo(() => {
    return messages.filter(
      (m) => m.room === activeRoom && !blockedUsers.includes(m.sender),
    );
  }, [messages, activeRoom, blockedUsers]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2400);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || locked) return;
    onSendMessage(activeRoom, cleaned);
    setDraft('');
    setShowEmojis(false);
  };

  const handlePostChallenge = () => {
    if (locked) {
      showToast(`Promote to ${activeRoom} to post challenges here.`);
      return;
    }
    onSendMessage(
      activeRoom,
      `⚔️ OPEN 1v1 CHALLENGE · 5+0 Rapid (${playerClass}) — Tap to accept duel!`,
    );
    setShowDetails(false);
    showToast('Public 1v1 challenge posted to lounge!');
  };

  const handleCopyChallengeLink = () => {
    const url = `https://elitechess.xyz/duel/${encodeURIComponent(username)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    showToast('Instant 1v1 duel link copied!');
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="relative flex flex-col h-[calc(100dvh-100px)] lg:h-[calc(100dvh-116px)] min-h-[500px] max-w-3xl mx-auto">
      {/* Lounge Header styled after reference image in EliteChess Rose-Pink Dark theme */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#26252D] shrink-0">
        <button
          type="button"
          onClick={() => setShowDetails(true)}
          className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
        >
          <div className="relative w-11 h-11 rounded-2xl bg-[#1A1317] border border-[#C93D4C]/45 flex items-center justify-center p-1 shrink-0 shadow-[0_4px_14px_rgba(173,48,60,0.28)]">
            <img
              src={RANK_BADGES[roomMeta.badgeTier]}
              alt={roomMeta.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-display text-lg font-extrabold text-white truncate group-hover:text-[#FF8592] transition-colors">
                {roomMeta.title}
              </h1>
              <ChevronRight className="w-4 h-4 text-[#8E878F] shrink-0" />
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#A69FA4]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#4ADE80]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
                {roomMeta.online} Online
              </span>
              <span>·</span>
              <span className="truncate">{roomMeta.desc}</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowDetails(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#161318] hover:bg-[#22171D] border border-[#C93D4C]/45 text-xs font-extrabold text-[#F5D8DC] shrink-0 cursor-pointer transition-colors"
          aria-label="Open channel details"
        >
          <Info className="w-4 h-4 text-[#F06B78]" />
          <span className="hidden sm:inline">Details</span>
        </button>
      </div>

      {/* Horizontal Lounge Switcher with our new Nano-Banana Chibi Rank Badges */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2.5 shrink-0">
        {ROOMS.map((r) => {
          const rLocked = isLocked(r.id);
          const active = activeRoom === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveRoom(r.id)}
              className={`flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border transition-all cursor-pointer min-h-[38px] ${
                active
                  ? 'bg-[#AD303C]/22 border-[#E05160] text-white shadow-[0_4px_12px_rgba(173,48,60,0.28)]'
                  : 'bg-[#131317] border-[#26252D] text-[#B8B1B6] hover:text-white hover:border-[#3A3542]'
              }`}
            >
              <img
                src={RANK_BADGES[r.badgeTier]}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className={`w-6 h-6 object-contain shrink-0 ${rLocked ? 'opacity-50' : ''}`}
              />
              {rLocked && <Lock className="w-3 h-3 text-[#8E878F]" />}
              <span>{r.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="mb-2 px-3.5 py-2 rounded-xl bg-[#221318] border border-[#E05160]/60 text-xs font-semibold text-[#FCEBED] shrink-0">
          {notice}
        </div>
      )}

      {/* Clean Lounge Message Feed (Discord / Reference-style sleek rows on deep rose-obsidian) */}
      <div className="flex-1 overflow-y-auto py-2 space-y-1.5 no-scrollbar">
        {roomMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
            <img
              src={RANK_BADGES[roomMeta.badgeTier]}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-16 h-16 object-contain opacity-90"
            />
            <div className="text-sm font-bold text-white">Welcome to {roomMeta.title}</div>
            <p className="text-xs text-[#8E878F] max-w-xs">
              Start the conversation or broadcast an open 1v1 challenge directly into the channel.
            </p>
          </div>
        ) : (
          roomMessages.map((msg) => {
            const meta = CLASS_META[msg.senderClass];
            const isChallengeMsg = msg.text.startsWith('⚔️ OPEN 1v1 CHALLENGE');

            return (
              <div
                key={msg.id}
                className={`group rounded-2xl px-3 py-2.5 flex items-start gap-3 transition-colors ${
                  msg.isOwn
                    ? 'bg-[#1D1216]/85 border border-[#C93D4C]/35'
                    : 'hover:bg-[#141318] border border-transparent'
                }`}
              >
                {/* Round Player Avatar */}
                {msg.isOwn ? (
                  <div
                    className="w-9 h-9 rounded-full border border-[#F06B78]/60 overflow-hidden shrink-0 flex items-end justify-center"
                    style={{ backgroundColor: avatarConfig.bgColor }}
                  >
                    <AvatarRenderer config={avatarConfig} className="w-9 h-9" />
                  </div>
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#1C161B] border border-[#2F2A35] overflow-hidden shrink-0 flex items-end justify-center">
                    <img
                      src={senderPortrait(msg.sender)}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 object-contain object-bottom"
                    />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`font-display text-[13.5px] font-extrabold truncate ${
                          msg.isOwn ? 'text-[#FF8592]' : 'text-white'
                        }`}
                      >
                        {msg.isOwn ? username : msg.sender}
                      </span>
                      <img
                        src={RANK_BADGES[msg.senderClass]}
                        alt={msg.senderClass}
                        title={msg.senderClass}
                        referrerPolicy="no-referrer"
                        className="w-5 h-5 object-contain shrink-0"
                      />
                      <span
                        className="hidden sm:inline text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#1E1A22] border border-[#2D2834]"
                        style={{ color: meta.color }}
                      >
                        {msg.senderClass}
                      </span>
                    </div>
                    <span className="font-clock text-[10.5px] text-[#7A737A] shrink-0">
                      {msg.time}
                    </span>
                  </div>

                  {isChallengeMsg ? (
                    <div className="mt-1.5 rounded-2xl bg-gradient-to-r from-[#28131A] to-[#1A1318] border border-[#E05160]/55 p-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#FF8592] flex items-center gap-1.5">
                          <Swords className="w-3.5 h-3.5" />
                          <span>Open 1v1 Rated Duel · 5+0</span>
                        </div>
                        <p className="text-[11.5px] text-[#D8CFD3] mt-0.5">
                          {msg.isOwn ? 'Waiting for a club challenger…' : `${msg.sender} posted an open match`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAcceptChallenge?.(BOTS[3])}
                        className="btn-3d-rose px-3.5 py-1.5 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer"
                      >
                        Play Duel
                      </button>
                    </div>
                  ) : (
                    <p className="text-[13.5px] text-[#E8E2E5] leading-snug mt-0.5 break-words">
                      {msg.text}
                    </p>
                  )}

                  {!msg.isOwn && (
                    <div className="flex items-center gap-3.5 mt-1.5 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-[11px] text-[#847C84]">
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

      {/* Quick Emoji Strip */}
      <AnimatePresence>
        {showEmojis && !locked && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2 px-1 shrink-0"
          >
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setDraft((d) => `${d}${d ? ' ' : ''}${em}`)}
                className="px-3 py-1.5 rounded-xl bg-[#18151C] hover:bg-[#261920] border border-[#2C2834] text-xs font-bold text-white shrink-0 cursor-pointer"
              >
                {em}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Composer Bar matching reference image (Emoji + Challenge Swords + Input + Rose Send) */}
      {locked ? (
        <div className="pt-2 shrink-0">
          <div className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#151217] border border-[#2D2630] text-xs font-semibold text-[#A6A0A8]">
            <Lock className="w-4 h-4 text-[#F06B78]" />
            <span>Promote to {activeRoom} in Sunday Cup to chat here.</span>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 pt-2 shrink-0"
        >
          <div className="flex-1 flex items-center gap-1.5 h-12 px-2 rounded-2xl bg-[#141318] border border-[#2B2732] focus-within:border-[#E05160] transition-colors">
            <button
              type="button"
              onClick={() => setShowEmojis((v) => !v)}
              className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                showEmojis ? 'text-[#FF7A87] bg-[#AD303C]/20' : 'text-[#9C949C] hover:text-white'
              }`}
              aria-label="Quick reactions"
            >
              <Smile className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handlePostChallenge}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-[#F06B78] hover:bg-[#AD303C]/20 cursor-pointer transition-colors"
              aria-label="Post 1v1 challenge"
              title="Post 1v1 Challenge"
            >
              <Swords className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={240}
              placeholder={`Message ${roomMeta.title}…`}
              className="flex-1 bg-transparent text-sm text-white placeholder:text-[#78707A] focus:outline-none min-w-0"
            />
          </div>

          <button
            type="submit"
            disabled={!draft.trim()}
            className="btn-3d-rose h-12 px-4 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* ==================== CHANNEL DETAILS SLIDE-OVER (Matching image_fd69fb29.png in EliteChess Rose-Pink Dark!) ==================== */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setShowDetails(false)}
            className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[350px] h-full bg-[#0E0D12] border-l border-[#2B2530] flex flex-col safe-pt safe-pb shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#242029] shrink-0">
                <h2 className="font-display text-base font-extrabold text-white">
                  Channel Details
                </h2>
                <button
                  type="button"
                  onClick={() => setShowDetails(false)}
                  className="w-9 h-9 rounded-xl bg-[#18161E] hover:bg-[#241D25] border border-[#2D2834] flex items-center justify-center text-white cursor-pointer"
                  aria-label="Close channel details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar">
                {/* Centered Hero Crest Card with our Nano-Banana Chibi Rank Badge */}
                <div className="rounded-3xl bg-[#15131A] border border-[#2C2632] p-5 text-center space-y-2.5">
                  <img
                    src={RANK_BADGES[roomMeta.badgeTier]}
                    alt={roomMeta.title}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 mx-auto object-contain drop-shadow-[0_10px_22px_rgba(201,61,76,0.35)]"
                  />
                  <h3 className="font-display text-xl font-black text-white">
                    {roomMeta.title}
                  </h3>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2A151B] border border-[#C93D4C]/60 text-[11px] font-extrabold tracking-wider text-[#FF8592] uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B7B]" />
                    <span>{roomMeta.badgeTier.toUpperCase()}</span>
                  </div>
                  <p className="text-xs text-[#A69FA4] leading-relaxed">{roomMeta.desc}</p>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#101815] border border-[#234332] text-[11px] font-bold text-[#4ADE80]">
                    <span className="w-2 h-2 rounded-full bg-[#4ADE80]" />
                    <span>{roomMeta.online} Online</span>
                    <span className="text-[#9AA8A0] font-medium">active in lounge</span>
                  </div>
                </div>

                {/* LOUNGE MATCHMAKING Card */}
                <div className="rounded-3xl bg-[#15131A] border border-[#2C2632] p-4 space-y-3">
                  <div className="text-[11px] font-extrabold tracking-widest text-[#A69FA4] uppercase">
                    Lounge Matchmaking
                  </div>
                  <p className="text-xs text-[#C6BFC5] leading-relaxed">
                    Broadcast an open rated 1v1 challenge directly into this channel.
                  </p>
                  <button
                    type="button"
                    onClick={handlePostChallenge}
                    className="btn-3d-rose w-full py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Swords className="w-4 h-4" />
                    <span>Post Public Challenge</span>
                  </button>
                </div>

                {/* TIER ACCESS Card with all 5 Nano-Banana Chibi Rank Badges */}
                <div className="rounded-3xl bg-[#15131A] border border-[#2C2632] p-4 space-y-2.5">
                  <div className="text-[11px] font-extrabold tracking-widest text-[#A69FA4] uppercase">
                    Tier Access
                  </div>
                  <div className="space-y-2">
                    {TIER_ACCESS_ROWS.map((row) => {
                      const isCurrent = row.tier === roomMeta.badgeTier;
                      return (
                        <button
                          key={row.tier}
                          type="button"
                          onClick={() => {
                            setActiveRoom(row.tier);
                            setShowDetails(false);
                          }}
                          className={`w-full px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#28141B] border-[#E05160] shadow-[0_0_16px_rgba(224,81,96,0.2)]'
                              : 'bg-[#100F14] border-[#25212C] hover:border-[#3E3545]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={RANK_BADGES[row.tier]}
                              alt={row.tier}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 object-contain shrink-0"
                            />
                            <span
                              className={`text-xs font-extrabold tracking-wide ${
                                isCurrent ? 'text-[#FF8592]' : 'text-[#EFE8EA]'
                              }`}
                            >
                              {row.label}
                            </span>
                          </div>
                          <span
                            className={`text-xs font-semibold shrink-0 ${
                              isCurrent ? 'text-white' : 'text-[#9A939B]'
                            }`}
                          >
                            {row.access}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 1V1 INSTANT DUEL Card */}
                <div className="rounded-3xl bg-[#15131A] border border-[#2C2632] p-4 space-y-3">
                  <div className="text-[11px] font-extrabold tracking-widest text-[#A69FA4] uppercase">
                    1v1 Instant Duel
                  </div>
                  <p className="text-xs text-[#C6BFC5] leading-relaxed">
                    Share an instant challenge link with anyone—zero registration needed.
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyChallengeLink}
                    className="btn-3d-dark w-full py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-[#4ADE80]" />
                        <span>Challenge Link Copied!</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-4 h-4 text-[#F06B78]" />
                        <span>Copy Challenge Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
