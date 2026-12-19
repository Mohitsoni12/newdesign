import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Settings,
  Plus,
  Share2,
  X,
  QrCode,
  Search,
  Users,
  ScanLine,
  MessageCircle,
  Instagram,
  Download,
  MoreHorizontal,
  Volume2,
  VolumeX,
  Trash2,
  Shield,
  Check,
  Copy,
  UserCheck,
  UserPlus,
  Award,
} from 'lucide-react';
import { AvatarConfig, NEWTHEME_CSS_SNIPPET, PlayerClass } from '../data/eliteData';
import {
  ACHIEVEMENT_ICONS,
  CHIBI_PORTRAITS,
  NATIVE_PIECE_SPRITES,
  PieceSetId,
  RANK_BADGES,
  UI_ICONS,
} from '../data/spriteAssets';
import { AvatarRenderer, AvatarStudio } from './AvatarStudio';
import { ChessPiece } from './ChessPieces';
import { RecentMatch } from './HomeView';

export interface FriendEntry {
  username: string;
  playerClass: PlayerClass;
  streak: number;
  score: number;
}

interface AchievementDef {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  count: number;
  unlocked: boolean;
}

interface ProfileViewProps {
  open: boolean;
  username: string;
  avatarConfig: AvatarConfig;
  playerClass: PlayerClass;
  streak: number;
  balance: number;
  pieceSet: PieceSetId;
  soundEnabled: boolean;
  friends: FriendEntry[];
  equippedBadges: string[];
  completedNodeIds: string[];
  solvedPuzzles: string[];
  recentMatches: RecentMatch[];
  onClose: () => void;
  onUpdateUsername: (name: string) => void;
  onUpdateAvatar: (config: AvatarConfig) => void;
  onAddFriend: (friend: FriendEntry) => void;
  onRemoveFriend: (username: string) => void;
  onToggleEquipBadge: (badgeId: string) => void;
  onChangePieceSet: (set: PieceSetId) => void;
  onToggleSound: () => void;
  onResetAccount: () => void;
  onNotify: (msg: string) => void;
}

const CHART_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const CLUB_DIRECTORY: FriendEntry[] = [
  { username: 'arjun_mehta', playerClass: 'Class B', streak: 14, score: 2480 },
  { username: 'pooja_gupta', playerClass: 'Class C', streak: 9, score: 1710 },
  { username: 'vikram_patel', playerClass: 'Class A', streak: 22, score: 3190 },
  { username: 'aman_yadav', playerClass: 'Class C', streak: 5, score: 1520 },
  { username: 'ananya_roy', playerClass: 'Class B', streak: 11, score: 2140 },
  { username: 'rohit_sharma', playerClass: 'Class C', streak: 3, score: 1190 },
];

type ProfileMode = 'main' | 'friends' | 'settings' | 'achievements';

/**
 * Deterministic crisp inline SVG QR-style matrix matching PDF Page 6,
 * with authentic 7x7 corner finders and a clean centered frame for our chibi avatar.
 */
const ProfileQRCode: React.FC<{ seed: string; avatarConfig: AvatarConfig }> = ({
  seed,
  avatarConfig,
}) => {
  const size = 21;
  const cells = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const rand = (x: number, y: number) => {
      const n = Math.imul(h ^ (x * 73856093) ^ (y * 19349663), 2654435761);
      return ((n >>> 0) % 100) < 52;
    };

    const isFinder = (x: number, y: number) =>
      (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
    const isCenterLogo = (x: number, y: number) =>
      x >= 7 && x <= 13 && y >= 7 && y <= 13;

    const list: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (isFinder(x, y) || isCenterLogo(x, y)) continue;
        // Timing tracks
        if (y === 6 || x === 6) {
          if ((x + y) % 2 === 0) list.push({ x, y });
          continue;
        }
        // Subtle quiet separator around finders
        const nearTL = x <= 7 && y <= 7;
        const nearTR = x >= size - 8 && y <= 7;
        const nearBL = x <= 7 && y >= size - 8;
        if (nearTL || nearTR || nearBL) continue;

        if (rand(x, y)) list.push({ x, y });
      }
    }
    return list;
  }, [seed]);

  const Finder = ({ x, y }: { x: number; y: number }) => (
    <g transform={`translate(${x}, ${y})`}>
      <rect width="7" height="7" rx="1.4" fill="none" stroke="#2D1519" strokeWidth="1" transform="translate(0.5,0.5) scale(0.857)" />
      <rect x="1.8" y="1.8" width="3.4" height="3.4" rx="0.7" fill="#2D1519" />
    </g>
  );

  return (
    <div className="relative w-52 h-52 mx-auto rounded-2xl bg-white p-3 shadow-[0_10px_30px_rgba(74,20,28,0.16)] flex items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full" aria-label={`QR code for @${seed}`}>
        <Finder x={0} y={0} />
        <Finder x={size - 7} y={0} />
        <Finder x={0} y={size - 7} />
        {cells.map((c) => (
          <circle key={`${c.x}-${c.y}`} cx={c.x + 0.5} cy={c.y + 0.5} r={0.44} fill="#2D1519" />
        ))}
      </svg>
      {/* Centered custom avatar emblem matching PDF Page 6 */}
      <div
        className="absolute w-12 h-12 rounded-xl border-2 border-white shadow-sm flex items-end justify-center overflow-hidden"
        style={{ backgroundColor: avatarConfig.bgColor }}
      >
        <AvatarRenderer config={avatarConfig} className="w-11 h-11" />
      </div>
    </div>
  );
};

/** Small dashed-border chibi silhouette slot matching PDF Pages 3–4 */
const EmptyFriendSlot: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="aspect-square rounded-2xl bg-[#131317] hover:bg-[#1A1A20] border border-dashed border-[#3B3844] flex flex-col items-center justify-center text-[#78727D] hover:text-[#F06B78] transition-colors cursor-pointer group"
    aria-label="Add a friend"
  >
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 64 64" className="w-12 h-12 fill-[#78727D]/85 group-hover:fill-[#F06B78]/85 transition-colors">
        <path d="M32 10c-9 0-15 6.5-15 15 0 4.5 1.8 8.3 4.8 11-5.2 2.4-9.8 6.8-10.8 14.5-.2 1.9 1.2 3.5 3.1 3.5h35.8c1.9 0 3.3-1.6 3.1-3.5-1-7.7-5.6-12.1-10.8-14.5 3-2.7 4.8-6.5 4.8-11 0-8.5-6-15-15-15z" />
      </svg>
      <span className="absolute bottom-[10px] w-4 h-4 rounded-full bg-[#131317] flex items-center justify-center text-white">
        <Plus className="w-3 h-3" strokeWidth={3} />
      </span>
    </div>
  </button>
);

export const ProfileView: React.FC<ProfileViewProps> = ({
  open,
  username,
  avatarConfig,
  playerClass,
  streak,
  balance,
  pieceSet,
  soundEnabled,
  friends,
  equippedBadges,
  completedNodeIds,
  solvedPuzzles,
  recentMatches,
  onClose,
  onUpdateUsername,
  onUpdateAvatar,
  onAddFriend,
  onRemoveFriend,
  onToggleEquipBadge,
  onChangePieceSet,
  onToggleSound,
  onResetAccount,
  onNotify,
}) => {
  const [mode, setMode] = useState<ProfileMode>('main');
  const [showAvatarStudio, setShowAvatarStudio] = useState(false);
  const [showEditName, setShowEditName] = useState(false);
  const [draftName, setDraftName] = useState(username);
  const [showShareQR, setShowShareQR] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [contactEmail, setContactEmail] = useState('');
  const [copiedCss, setCopiedCss] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pickingSlot, setPickingSlot] = useState<number | null>(null);

  if (!open) return null;

  const recentPoints =
    recentMatches.reduce((acc, m) => acc + m.reward, 0) +
    solvedPuzzles.length * 25 +
    completedNodeIds.length * 30;
  const bestStreak = Math.max(streak, 6);

  const achievements: AchievementDef[] = [
    {
      id: 'ach-flame',
      title: 'My brightest flame',
      subtitle: `${streak} day training streak`,
      icon: ACHIEVEMENT_ICONS.flame,
      count: Math.max(1, Math.floor(streak / 3)),
      unlocked: true,
    },
    {
      id: 'ach-rook',
      title: 'My busiest month',
      subtitle: `${recentMatches.length + solvedPuzzles.length} games & drills`,
      icon: ACHIEVEMENT_ICONS.rook,
      count: Math.max(1, Math.min(9, solvedPuzzles.length)),
      unlocked: true,
    },
    {
      id: 'ach-crown',
      title: 'Academy tactician',
      subtitle: `${completedNodeIds.length} course drills cleared`,
      icon: ACHIEVEMENT_ICONS.crown,
      count: Math.max(1, completedNodeIds.length),
      unlocked: completedNodeIds.length > 0 || solvedPuzzles.length > 0,
    },
  ];

  const filteredDirectory = CLUB_DIRECTORY.filter(
    (p) =>
      p.username.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
      p.username !== username,
  );

  const shareUrl = `https://elitechess.xyz/@${encodeURIComponent(username)}`;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20);
    if (cleaned.length < 3) {
      onNotify('Username must be at least 3 characters');
      return;
    }
    onUpdateUsername(cleaned);
    setShowEditName(false);
    onNotify(`Updated username to @${cleaned}`);
  };

  const handleCopyShare = (channel: string) => {
    if (channel === 'More' && navigator.share) {
      navigator
        .share({
          title: 'Add me on EliteChess',
          text: `Add me as a friend on EliteChess! @${username}`,
          url: shareUrl,
        })
        .catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    onNotify(
      channel === 'Save'
        ? 'Invite link saved to clipboard'
        : `Ready to share on ${channel} · link copied`,
    );
  };

  const handleContactInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.includes('@')) {
      onNotify('Enter a valid email address');
      return;
    }
    setContactEmail('');
    setContactOpen(false);
    onNotify('Invitation link prepared for contact');
  };

  const copyTokens = () => {
    navigator.clipboard?.writeText(NEWTHEME_CSS_SNIPPET).catch(() => {});
    setCopiedCss(true);
    window.setTimeout(() => setCopiedCss(false), 1800);
  };

  const resetAndClose = () => {
    setMode('main');
    setShowShareQR(false);
    setShowEditName(false);
    setPickingSlot(null);
    setConfirmDelete(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/82 backdrop-blur-sm sm:p-4">
      <div className="relative w-full sm:max-w-md h-[100dvh] sm:h-auto sm:max-h-[90vh] flex flex-col sm:rounded-3xl bg-[#0B0B0E] sm:border border-[#26252D] overflow-hidden animate-soft-pop">
        {/* ==================== MAIN PROFILE (PDF Pages 3 & 4) ==================== */}
        {mode === 'main' && (
          <>
            {/* Custom colored pastel header matching PDF Page 3 & Avatar Studio */}
            <div
              className="relative px-5 pt-4 pb-6 text-[#220B0F] shrink-0 safe-pt transition-colors duration-200"
              style={{ backgroundColor: avatarConfig.bgColor }}
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="w-9 h-9 rounded-xl bg-white/85 hover:bg-white border border-black/10 border-b-[3px] border-b-black/20 flex items-center justify-center text-[#220B0F] shrink-0 cursor-pointer active:translate-y-[1px]"
                    aria-label="Back"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={2.8} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(username);
                      setShowEditName(true);
                    }}
                    className="font-display text-lg font-extrabold tracking-tight truncate hover:underline cursor-pointer"
                    title="Edit username"
                  >
                    {username}
                  </button>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowAvatarStudio(true)}
                    className="w-9 h-9 rounded-xl bg-white/80 hover:bg-white border border-black/10 flex items-center justify-center text-[#220B0F] cursor-pointer"
                    aria-label="Customize avatar"
                    title="Customize Avatar Studio"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={2.4} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('settings')}
                    className="w-9 h-9 rounded-xl bg-white/80 hover:bg-white border border-black/10 flex items-center justify-center text-[#220B0F] cursor-pointer"
                    aria-label="Open settings"
                  >
                    <Settings className="w-5 h-5" strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {/* Mini 2x2 rose-cream board badge with rook & knight matching PDF Page 3 left */}
                <div className="w-[74px] h-[74px] rounded-2xl overflow-hidden grid grid-cols-2 grid-rows-2 border-2 border-[#AD303C]/30 shadow-[0_6px_14px_rgba(116,27,37,0.2)] shrink-0">
                  <span className="bg-[#FFF6F7] flex items-center justify-center p-0.5">
                    <div className="w-7 h-7">
                      <ChessPiece color="b" type="r" pieceSet={pieceSet} />
                    </div>
                  </span>
                  <span className="bg-[#AD303C]" />
                  <span className="bg-[#AD303C]" />
                  <span className="bg-[#FFF6F7] flex items-center justify-center p-0.5">
                    <div className="w-7 h-7">
                      <ChessPiece color="w" type="n" pieceSet={pieceSet} />
                    </div>
                  </span>
                </div>

                {/* Centered customizable interactive Avatar (tap to open Avatar Studio!) */}
                <button
                  type="button"
                  onClick={() => setShowAvatarStudio(true)}
                  className="relative w-32 h-32 flex items-end justify-center shrink-0 cursor-pointer group"
                  aria-label="Tap to customize your avatar"
                >
                  <span
                    className="absolute inset-0 rounded-full bg-white/35 border border-white/60 group-hover:scale-105 transition-transform"
                    aria-hidden="true"
                  />
                  <AvatarRenderer
                    config={avatarConfig}
                    className="relative z-10 w-[124px] h-[124px] drop-shadow-[0_6px_12px_rgba(30,10,16,0.22)]"
                  />
                </button>

                {/* 3 stacked beveled '+' badge slots matching PDF Page 3 right */}
                <div className="flex flex-col gap-1.5 shrink-0">
                  {[0, 1, 2].map((slotIdx) => {
                    const equippedId = equippedBadges[slotIdx];
                    const equipped = achievements.find((a) => a.id === equippedId);
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        onClick={() => setPickingSlot(slotIdx)}
                        className="w-11 h-7 rounded-lg bg-[#FFF4F5] hover:bg-white border border-[#DFB9BF] border-b-[3px] border-b-[#CAA0A7] flex items-center justify-center text-[#8B6A70] cursor-pointer active:translate-y-[1px]"
                        aria-label={equipped ? `Change ${equipped.title}` : 'Equip achievement badge'}
                      >
                        {equipped ? (
                          <img
                            src={equipped.icon}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 object-contain"
                          />
                        ) : (
                          <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Dark obsidian scrollable body matching PDF Pages 3–4 */}
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-7 no-scrollbar safe-pb">
              {/* Progress 7-day dot chart */}
              <section className="space-y-3">
                <h3 className="font-display text-lg font-extrabold text-white">Progress</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="font-clock text-[11px] font-semibold text-[#7A757D] w-3 text-right">
                      1
                    </span>
                    <div className="flex-1 h-[1px] bg-[#26252D]" />
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="font-clock text-[11px] font-semibold text-[#7A757D] w-3 text-right -mt-1.5">
                      0
                    </span>
                    <div className="relative flex-1 flex items-center justify-between pt-0.5">
                      <span className="absolute inset-x-1 top-[6px] h-[2px] bg-[#48444E]" />
                      {CHART_DAYS.map((d, i) => {
                        const active = i < Math.min(7, streak);
                        return (
                          <div
                            key={`${d}-${i}`}
                            className="relative z-10 flex flex-col items-center gap-2"
                          >
                            <span
                              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                                active
                                  ? 'bg-[#F06B78] ring-4 ring-[#AD303C]/30'
                                  : 'bg-[#948E96]'
                              }`}
                            />
                            <span className="text-[11px] font-bold text-[#A69FA4]">{d}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-right text-xs text-[#C4BDC1] font-medium">
                    {recentPoints > 0
                      ? `${recentPoints.toLocaleString()} points earned in the last 7 days.`
                      : 'No points earned in the last 7 days.'}
                  </p>
                </div>
              </section>

              {/* 2x2 Overview */}
              <section className="space-y-3.5">
                <h3 className="font-display text-lg font-extrabold text-white">Overview</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={UI_ICONS.flame}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 object-contain shrink-0"
                    />
                    <span className="text-sm font-extrabold text-white">
                      {streak} {streak === 1 ? 'day' : 'days'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <img
                      src={ACHIEVEMENT_ICONS.flame}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 object-contain shrink-0"
                    />
                    <span className="text-sm font-extrabold text-white">
                      Record of {bestStreak} days
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <img
                      src={UI_ICONS.trophy}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 object-contain shrink-0"
                    />
                    <span className="text-sm font-extrabold text-white font-clock">
                      {balance.toLocaleString()} total score
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <img
                      src={RANK_BADGES[playerClass]}
                      alt={playerClass}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 object-contain shrink-0"
                    />
                    <span className="text-sm font-extrabold text-[#F5D8DC]">{playerClass}</span>
                  </div>
                </div>
              </section>

              {/* Friends Section matching PDF Pages 3–4 */}
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-white">Friends</h3>
                  <button
                    type="button"
                    onClick={() => setMode('friends')}
                    className="flex items-center gap-1 text-xs font-semibold text-[#C4BDC1] hover:text-white cursor-pointer"
                  >
                    <span>See all</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[0, 1, 2].map((i) => {
                    const fr = friends[i];
                    if (fr) {
                      return (
                        <button
                          key={fr.username}
                          type="button"
                          onClick={() => setMode('friends')}
                          className="aspect-square rounded-2xl bg-[#131317] border border-[#2C2A34] hover:border-[#C93D4C] p-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <div className="w-11 h-11 rounded-full bg-[#241418] border border-[#C93D4C]/40 flex items-end justify-center overflow-hidden">
                            <img
                              src={i % 2 === 0 ? CHIBI_PORTRAITS.thinking : CHIBI_PORTRAITS.calm}
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 object-contain object-bottom"
                            />
                          </div>
                          <span className="text-[11px] font-bold text-white truncate w-full text-center">
                            {fr.username}
                          </span>
                        </button>
                      );
                    }
                    return <EmptyFriendSlot key={i} onClick={() => setMode('friends')} />;
                  })}
                </div>

                <div className="flex items-center gap-2.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setMode('friends')}
                    className="flex-1 h-12 rounded-2xl bg-[#131317] hover:bg-[#1A1A20] border border-[#2C2A34] border-b-[3px] border-b-[#1E1D25] text-sm font-extrabold text-white cursor-pointer active:translate-y-[1px]"
                  >
                    Add a friend
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowShareQR(true)}
                    className="w-12 h-12 rounded-2xl bg-[#131317] hover:bg-[#1A1A20] border border-[#2C2A34] border-b-[3px] border-b-[#1E1D25] flex items-center justify-center text-white cursor-pointer shrink-0 active:translate-y-[1px]"
                    aria-label="Share my profile QR code"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </section>

              {/* Achievements Section matching PDF Page 4 */}
              <section className="space-y-3.5 pb-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-white">Achievements</h3>
                  <button
                    type="button"
                    onClick={() => setMode('achievements')}
                    className="flex items-center gap-1 text-xs font-semibold text-[#C4BDC1] hover:text-white cursor-pointer"
                  >
                    <span>See all</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {achievements.map((ach) => (
                    <button
                      key={ach.id}
                      type="button"
                      onClick={() => setMode('achievements')}
                      className="flex flex-col items-center text-center gap-2 cursor-pointer group"
                    >
                      <div className="relative w-24 h-24 flex items-center justify-center">
                        <img
                          src={ach.icon}
                          alt={ach.title}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-contain transition-transform group-hover:scale-105 ${
                            ach.unlocked ? '' : 'opacity-40 grayscale'
                          }`}
                        />
                        <span
                          className="absolute inset-0 flex items-center justify-center pt-3 font-display text-3xl font-black text-white drop-shadow-[0_3px_6px_rgba(34,11,15,0.95)]"
                          style={{
                            WebkitTextStroke: '2px #2E1015',
                          }}
                        >
                          {ach.count}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-white leading-tight">
                        {ach.title}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}

        {/* ==================== FRIENDS SUB-SCREEN (PDF Page 5) ==================== */}
        {mode === 'friends' && (
          <div className="flex flex-col h-full bg-[#0B0B0E] safe-pt safe-pb">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1D24] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setContactOpen(false);
                  setMode('main');
                }}
                className="w-9 h-9 rounded-xl hover:bg-[#1A1A20] flex items-center justify-center text-white cursor-pointer"
                aria-label="Close friends"
              >
                <X className="w-6 h-6" strokeWidth={2.8} />
              </button>
              <h2 className="font-display text-lg font-extrabold text-white">Friends</h2>
              <button
                type="button"
                onClick={() => setShowShareQR(true)}
                className="w-9 h-9 rounded-xl hover:bg-[#1A1A20] flex items-center justify-center text-white cursor-pointer"
                aria-label="Open my QR code"
              >
                <QrCode className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 no-scrollbar">
              <section className="space-y-3">
                <h3 className="font-display text-base font-extrabold text-white">
                  Find your friends
                </h3>

                <div className="space-y-2.5">
                  {/* Search on EliteChess */}
                  <div className="rounded-2xl bg-[#131317] border border-[#26252D] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setSearchOpen((v) => !v)}
                      className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-[#1A1A20] transition-colors cursor-pointer"
                    >
                      <Search className="w-5 h-5 text-[#A69FA4] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-display text-sm font-extrabold text-white">
                          Search on EliteChess
                        </div>
                        <div className="text-xs text-[#A69FA4]">Search for a player</div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 text-[#A69FA4] transition-transform ${
                          searchOpen ? 'rotate-90' : ''
                        }`}
                      />
                    </button>

                    {searchOpen && (
                      <div className="px-4 pb-4 pt-1 space-y-3 border-t border-[#222129]">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Type username (e.g. arjun, pooja)..."
                          className="w-full h-10 px-3.5 rounded-xl bg-[#0B0B0E] border border-[#2C2A34] text-sm text-white placeholder-[#706B74] focus:outline-none focus:border-[#C93D4C]"
                        />
                        <div className="space-y-2 max-h-52 overflow-y-auto no-scrollbar">
                          {filteredDirectory.map((player) => {
                            const added = friends.some((f) => f.username === player.username);
                            return (
                              <div
                                key={player.username}
                                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0B0B0E] border border-[#222129]"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-extrabold text-white truncate">
                                    @{player.username}
                                  </div>
                                  <div className="text-[11px] text-[#8E8890]">
                                    {player.playerClass} · {player.streak}d streak
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (added) {
                                      onRemoveFriend(player.username);
                                    } else {
                                      onAddFriend(player);
                                      onNotify(`Added @${player.username} as a friend`);
                                    }
                                  }}
                                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer shrink-0 ${
                                    added
                                      ? 'bg-[#1D1C24] text-[#4ADE80] border border-[#2C5B37]'
                                      : 'btn-3d-rose'
                                  }`}
                                >
                                  {added ? (
                                    <>
                                      <UserCheck className="w-3.5 h-3.5" />
                                      <span>Added</span>
                                    </>
                                  ) : (
                                    <>
                                      <UserPlus className="w-3.5 h-3.5" />
                                      <span>Add</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                          {filteredDirectory.length === 0 && (
                            <p className="text-xs text-[#706B74] text-center py-2">
                              No matching players found.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Find my contacts */}
                  <div className="rounded-2xl bg-[#131317] border border-[#26252D] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setContactOpen((v) => !v)}
                      className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-[#1A1A20] transition-colors cursor-pointer"
                    >
                      <Users className="w-5 h-5 text-[#A69FA4] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-display text-sm font-extrabold text-white">
                          Find my contacts
                        </div>
                        <div className="text-xs text-[#A69FA4]">Find friends by email</div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 text-[#A69FA4] transition-transform ${
                          contactOpen ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                    {contactOpen && (
                      <form
                        onSubmit={handleContactInvite}
                        className="px-4 pb-4 pt-2 border-t border-[#222129] flex gap-2"
                      >
                        <input
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="friend@email.com"
                          className="flex-1 h-10 px-3 rounded-xl bg-[#0B0B0E] border border-[#2C2A34] text-sm text-white placeholder-[#706B74] focus:outline-none focus:border-[#C93D4C]"
                        />
                        <button
                          type="submit"
                          className="btn-3d-rose px-4 rounded-xl text-xs font-extrabold cursor-pointer shrink-0"
                        >
                          Invite
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Share my profile */}
                  <button
                    type="button"
                    onClick={() => setShowShareQR(true)}
                    className="w-full rounded-2xl bg-[#131317] hover:bg-[#1A1A20] border border-[#26252D] px-4 py-3.5 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
                  >
                    <Share2 className="w-5 h-5 text-[#A69FA4] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-sm font-extrabold text-white">
                        Share my profile
                      </div>
                      <div className="text-xs text-[#A69FA4]">Send your invitation link</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#A69FA4]" />
                  </button>

                  {/* Scan a QR code */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowShareQR(true);
                      onNotify('Show this QR code to add friends instantly');
                    }}
                    className="w-full rounded-2xl bg-[#131317] hover:bg-[#1A1A20] border border-[#26252D] px-4 py-3.5 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
                  >
                    <ScanLine className="w-5 h-5 text-[#A69FA4] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-sm font-extrabold text-white">
                        Scan a QR code
                      </div>
                      <div className="text-xs text-[#A69FA4]">
                        Point the camera at a friend&apos;s EliteChess QR code.
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#A69FA4]" />
                  </button>
                </div>
              </section>

              {/* My friends section */}
              <section className="space-y-3">
                <h3 className="font-display text-base font-extrabold text-white">My friends</h3>

                {friends.length === 0 ? (
                  <div className="rounded-2xl bg-[#131317] border border-[#26252D] px-5 py-7 text-center text-sm text-[#A69FA4]">
                    Your friends list is empty.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {friends.map((fr, idx) => (
                      <div
                        key={fr.username}
                        className="rounded-2xl bg-[#131317] border border-[#26252D] px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-[#241418] border border-[#C93D4C]/40 flex items-end justify-center overflow-hidden shrink-0">
                            <img
                              src={idx % 2 === 0 ? CHIBI_PORTRAITS.thinking : CHIBI_PORTRAITS.calm}
                              alt=""
                              aria-hidden="true"
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 object-contain object-bottom"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-display text-sm font-extrabold text-white truncate">
                              @{fr.username}
                            </div>
                            <div className="text-[11px] text-[#A69FA4] font-clock">
                              {fr.playerClass} · {fr.streak}d streak · {fr.score} pts
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onRemoveFriend(fr.username);
                            onNotify(`Removed @${fr.username}`);
                          }}
                          className="text-xs font-bold text-[#A69FA4] hover:text-[#F87171] px-2 py-1 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* ==================== ACHIEVEMENTS SUB-SCREEN ==================== */}
        {mode === 'achievements' && (
          <div className="flex flex-col h-full bg-[#0B0B0E] safe-pt safe-pb">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1D24] shrink-0">
              <button
                type="button"
                onClick={() => setMode('main')}
                className="w-9 h-9 rounded-xl hover:bg-[#1A1A20] flex items-center justify-center text-white cursor-pointer"
                aria-label="Back to profile"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={2.8} />
              </button>
              <h2 className="font-display text-lg font-extrabold text-white">Achievements</h2>
              <div className="w-9" />
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3 no-scrollbar">
              {achievements.map((ach) => {
                const isEquipped = equippedBadges.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className="rounded-2xl bg-[#131317] border border-[#26252D] p-4 flex items-center gap-4"
                  >
                    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                      <img
                        src={ach.icon}
                        alt={ach.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                      <span
                        className="absolute inset-0 flex items-center justify-center pt-2 font-display text-xl font-black text-white"
                        style={{ WebkitTextStroke: '1.5px #2E1015' }}
                      >
                        {ach.count}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-sm font-extrabold text-white">
                        {ach.title}
                      </div>
                      <div className="text-xs text-[#A69FA4] mt-0.5">{ach.subtitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleEquipBadge(ach.id);
                        onNotify(isEquipped ? 'Badge removed from profile' : 'Badge showcased!');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer shrink-0 ${
                        isEquipped ? 'btn-3d-green' : 'btn-3d-dark'
                      }`}
                    >
                      {isEquipped ? 'Shown' : 'Pin'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== SETTINGS SUB-SCREEN ==================== */}
        {mode === 'settings' && (
          <div className="flex flex-col h-full bg-[#0B0B0E] safe-pt safe-pb">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1E1D24] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  setMode('main');
                }}
                className="w-9 h-9 rounded-xl hover:bg-[#1A1A20] flex items-center justify-center text-white cursor-pointer"
                aria-label="Back to profile"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={2.8} />
              </button>
              <h2 className="font-display text-lg font-extrabold text-white">Settings</h2>
              <div className="w-9" />
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-3.5 no-scrollbar">
              <button
                type="button"
                onClick={() =>
                  onChangePieceSet(pieceSet === 'elite-native' ? 'classic-svg' : 'elite-native')
                }
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#131317] border border-[#26252D] text-sm cursor-pointer"
              >
                <span className="flex items-center gap-3 font-bold text-white">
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

              <button
                type="button"
                onClick={onToggleSound}
                className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#131317] border border-[#26252D] text-sm cursor-pointer"
              >
                <span className="flex items-center gap-3 font-bold text-white">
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
                  <span className="text-xs font-extrabold text-white">EliteChess Theme Tokens</span>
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
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#131317] hover:bg-[#AD303C]/22 border border-[#26252D] text-xs font-bold text-[#FCA5A5] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Local Account Data</span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-[#FCA5A5] text-center">
                      This clears all saved progress, friends, unlocked themes, and chat blocks.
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
                          resetAndClose();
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
        )}

        {/* ==================== EDIT USERNAME MODAL ==================== */}
        {showEditName && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-xs p-5">
            <form
              onSubmit={handleSaveName}
              className="w-full max-w-xs rounded-3xl bg-[#131317] border border-[#2C2A34] p-5 space-y-4 animate-soft-pop"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-extrabold text-white">Edit Username</h3>
                <button
                  type="button"
                  onClick={() => setShowEditName(false)}
                  className="p-1 text-[#A69FA4] hover:text-white cursor-pointer"
                  aria-label="Close edit dialog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={20}
                autoFocus
                className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0E] border border-[#2C2A34] text-sm font-bold text-white focus:outline-none focus:border-[#C93D4C]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditName(false)}
                  className="btn-3d-dark py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-3d-rose py-2.5 rounded-xl text-xs font-extrabold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================== BADGE SLOT PICKER MODAL ==================== */}
        {pickingSlot !== null && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-xs p-5">
            <div className="w-full max-w-xs rounded-3xl bg-[#131317] border border-[#2C2A34] p-5 space-y-3 animate-soft-pop">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#F06B78]" />
                  <h3 className="font-display text-sm font-extrabold text-white">
                    Pin Achievement
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPickingSlot(null)}
                  className="p-1 text-[#A69FA4] hover:text-white cursor-pointer"
                  aria-label="Close badge picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {achievements.map((ach) => {
                  const pinned = equippedBadges.includes(ach.id);
                  return (
                    <button
                      key={ach.id}
                      type="button"
                      onClick={() => {
                        onToggleEquipBadge(ach.id);
                        setPickingSlot(null);
                      }}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left cursor-pointer ${
                        pinned
                          ? 'bg-[#241418] border-[#C93D4C]'
                          : 'bg-[#0B0B0E] border-[#26252D] hover:border-[#3A3742]'
                      }`}
                    >
                      <img
                        src={ach.icon}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 object-contain shrink-0"
                      />
                      <span className="text-xs font-bold text-white flex-1">{ach.title}</span>
                      {pinned && <Check className="w-4 h-4 text-[#F06B78]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== SHARE PROFILE QR SHEET (PDF Page 6) ==================== */}
        {showShareQR && (
          <div className="absolute inset-0 z-40 flex flex-col justify-between bg-black/70 backdrop-blur-xs">
            <div className="flex-1 flex items-center justify-center p-5 pt-8">
              {/* Rose-cream pastel checkerboard card matching PDF Page 6 */}
              <div
                className="relative w-full max-w-[300px] rounded-[28px] p-6 pb-5 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden animate-soft-pop"
                style={{
                  backgroundColor: '#FDE8EC',
                  backgroundImage:
                    'linear-gradient(45deg, #F6CDD5 25%, transparent 25%), linear-gradient(-45deg, #F6CDD5 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #F6CDD5 75%), linear-gradient(-45deg, transparent 75%, #F6CDD5 75%)',
                  backgroundSize: '48px 48px',
                  backgroundPosition: '0 0, 0 24px, 24px -24px, -24px 0',
                }}
              >
                <h3 className="font-display text-lg font-extrabold text-[#2D1216] leading-snug">
                  Add me as a friend on EliteChess!
                </h3>
                <p className="text-xs font-extrabold text-[#5E2831] mt-1 mb-4">@{username}</p>

                <ProfileQRCode seed={username} avatarConfig={avatarConfig} />

                <div className="mt-4 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#AD303C] flex items-end justify-center overflow-hidden shadow-xs">
                    <img
                      src={CHIBI_PORTRAITS.calm}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 object-contain object-bottom"
                    />
                  </div>
                  <span className="font-display text-xs font-extrabold text-[#2D1216]">
                    EliteChess
                  </span>
                </div>
              </div>
            </div>

            {/* Dark bottom Share action sheet matching PDF Page 6 */}
            <div className="rounded-t-3xl bg-[#0F0F13] border-t border-[#26252D] px-5 pt-5 pb-6 safe-pb space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-extrabold text-white">
                  Share my profile
                </h4>
                <button
                  type="button"
                  onClick={() => setShowShareQR(false)}
                  className="w-8 h-8 rounded-xl hover:bg-[#1A1A20] flex items-center justify-center text-white cursor-pointer"
                  aria-label="Close share sheet"
                >
                  <X className="w-5 h-5" strokeWidth={2.8} />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {[
                  {
                    id: 'Messages',
                    bg: 'bg-[#2563EB]',
                    icon: MessageCircle,
                  },
                  {
                    id: 'Instagram',
                    bg: 'bg-gradient-to-tr from-[#F59E0B] via-[#EC4899] to-[#8B5CF6]',
                    icon: Instagram,
                  },
                  {
                    id: 'Save',
                    bg: 'bg-[#1A1A20] border border-[#2C2A34]',
                    icon: Download,
                  },
                  {
                    id: 'More',
                    bg: 'bg-[#1A1A20] border border-[#2C2A34]',
                    icon: MoreHorizontal,
                  },
                ].map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleCopyShare(tile.id)}
                      className="flex flex-col items-center justify-center gap-2 py-3 rounded-2xl bg-[#131317] hover:bg-[#1C1B22] border border-[#26252D] cursor-pointer transition-colors"
                    >
                      <span
                        className={`w-10 h-10 rounded-xl ${tile.bg} flex items-center justify-center text-white`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-[#E6E0E2]">{tile.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive 9-tab Avatar Studio Customizer (PDF Pages 2–18) */}
      <AvatarStudio
        open={showAvatarStudio}
        initialConfig={avatarConfig}
        username={username}
        onClose={() => setShowAvatarStudio(false)}
        onSave={(nextConfig, nextName) => {
          onUpdateAvatar(nextConfig);
          if (nextName !== username) {
            onUpdateUsername(nextName);
          }
          setShowAvatarStudio(false);
          onNotify('Avatar & profile updated!');
        }}
      />
    </div>
  );
};
