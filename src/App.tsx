import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Dumbbell,
  Home,
  MessageSquare,
  Trophy,
  Coins,
} from 'lucide-react';
import {
  AvatarConfig,
  BOARD_THEMES,
  BOTS,
  BoardTheme,
  BotProfile,
  ChatMessage,
  ChatRoomId,
  DEFAULT_AVATAR_CONFIG,
  EmpireTile,
  INITIAL_CHAT_MESSAGES,
  INITIAL_EMPIRE_TILES,
  NavTab,
  PlayerClass,
} from './data/eliteData';
import { HomeView, RecentMatch } from './components/HomeView';
import { CoursesView } from './components/CoursesView';
import { TrainView } from './components/TrainView';
import { ChatView } from './components/ChatView';
import { TournamentView } from './components/TournamentView';
import { PlayArena } from './components/PlayArena';
import { EmpireDrawer, StoreDrawer } from './components/HubDrawers';
import { FriendEntry, ProfileView } from './components/ProfileView';
import { AvatarRenderer } from './components/AvatarStudio';
import { LandingView } from './components/LandingView';
import { SplashScreen } from './components/SplashScreen';
import { PieceSetProvider } from './components/ChessPieces';
import { PieceSetId, UI_ICONS } from './data/spriteAssets';
import { playChessSound } from './utils/audio';

const STORAGE_KEY = 'elitechess_newtheme_state_v1';

interface SavedState {
  username: string;
  avatarConfig: AvatarConfig;
  balance: number;
  streak: number;
  activeThemeId: string;
  pieceSet: PieceSetId;
  unlockedThemes: string[];
  courseProgress: Record<string, number>;
  completedNodeIds: string[];
  solvedPuzzles: string[];
  empireTiles: EmpireTile[];
  friends: FriendEntry[];
  equippedBadges: string[];
  tournamentRegistered: boolean;
  soundEnabled: boolean;
  blockedUsers: string[];
  chatMessages: ChatMessage[];
  recentMatches: RecentMatch[];
}

const DEFAULT_MATCHES: RecentMatch[] = [
  { id: 'rm-1', opponent: 'aman_yadav', result: 'win', moves: 31, reward: 65, when: '2h ago' },
  { id: 'rm-2', opponent: 'gautam_verma', result: 'draw', moves: 44, reward: 30, when: 'Yesterday' },
  { id: 'rm-3', opponent: 'suresh_sharma', result: 'win', moves: 27, reward: 55, when: '2d ago' },
];

const DEFAULT_STATE: SavedState = {
  username: 'eliteplayer',
  avatarConfig: DEFAULT_AVATAR_CONFIG,
  balance: 1850,
  streak: 6,
  activeThemeId: 'theme-rose-crimson',
  pieceSet: 'elite-native',
  unlockedThemes: ['theme-rose-crimson'],
  courseProgress: {
    'italian-game': 8,
    'ruy-lopez': 4,
    'center-control': 6,
    sicilian: 3,
  },
  completedNodeIds: [],
  solvedPuzzles: ['puz-scholars'],
  empireTiles: INITIAL_EMPIRE_TILES,
  friends: [],
  equippedBadges: [],
  tournamentRegistered: false,
  soundEnabled: true,
  blockedUsers: [],
  chatMessages: INITIAL_CHAT_MESSAGES,
  recentMatches: DEFAULT_MATCHES,
};

function loadState(): SavedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      avatarConfig: {
        ...DEFAULT_AVATAR_CONFIG,
        ...(parsed.avatarConfig ?? {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  sprite: string;
}> = [
  { id: 'courses', label: 'Courses', icon: BookOpen, sprite: UI_ICONS.courses },
  { id: 'train', label: 'Train', icon: Dumbbell, sprite: UI_ICONS.train },
  { id: 'home', label: 'Home', icon: Home, sprite: UI_ICONS.home },
  { id: 'chat', label: 'Chat', icon: MessageSquare, sprite: UI_ICONS.chat },
  { id: 'tournament', label: 'Tournament', icon: Trophy, sprite: UI_ICONS.trophy },
];

export default function App() {
  const [state, setState] = useState<SavedState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [playingBot, setPlayingBot] = useState<BotProfile | null>(null);
  const [openDrawer, setOpenDrawer] = useState<'store' | 'empire' | 'profile' | null>(null);
  const [showLanding, setShowLanding] = useState(true);
  const [showSplash, setShowSplash] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const playerClass: PlayerClass = 'Class C';

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota ignored
    }
  }, [state]);

  const activeTheme = useMemo<BoardTheme>(() => {
    return BOARD_THEMES.find((t) => t.id === state.activeThemeId) ?? BOARD_THEMES[0];
  }, [state.activeThemeId]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--board-light', activeTheme.lightSquare);
    root.style.setProperty('--board-dark', activeTheme.darkSquare);
    root.style.setProperty('--board-border', activeTheme.borderColor);
    root.style.setProperty('--board-coord-light', activeTheme.coordLight);
    root.style.setProperty('--board-coord-dark', activeTheme.coordDark);
  }, [activeTheme]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    playChessSound('tap', state.soundEnabled);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayQuick = (bot?: BotProfile) => {
    setPlayingBot(bot ?? BOTS[2]);
    playChessSound('tap', state.soundEnabled);
  };

  const handleFinishGame = (
    result: 'win' | 'loss' | 'draw',
    reward: number,
    opponent: string,
    moves: number,
  ) => {
    const entry: RecentMatch = {
      id: `rm-${Date.now()}`,
      opponent,
      result,
      moves: Math.max(1, moves),
      reward,
      when: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      balance: prev.balance + reward,
      recentMatches: [entry, ...prev.recentMatches].slice(0, 8),
    }));
  };

  const handleCompleteNode = (nodeId: string, reward: number) => {
    setState((prev) => {
      const alreadyDone = prev.completedNodeIds.includes(nodeId);
      return {
        ...prev,
        balance: alreadyDone ? prev.balance : prev.balance + reward,
        completedNodeIds: alreadyDone
          ? prev.completedNodeIds
          : [...prev.completedNodeIds, nodeId],
      };
    });
    notify(`Lesson completed · +${reward} $CHESS`);
  };

  const handleResetPath = () => {
    setState((prev) => ({
      ...prev,
      completedNodeIds: [],
    }));
    notify('Course path reset to start');
  };

  const handleSolvePuzzle = (puzzleId: string, reward: number) => {
    setState((prev) => ({
      ...prev,
      balance: prev.balance + reward,
      streak: prev.solvedPuzzles.length === 0 ? 1 : prev.streak,
      solvedPuzzles: prev.solvedPuzzles.includes(puzzleId)
        ? prev.solvedPuzzles
        : [...prev.solvedPuzzles, puzzleId],
    }));
    notify(`Puzzle solved · +${reward} $CHESS`);
  };

  const handleSendMessage = (room: ChatRoomId, text: string) => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const msg: ChatMessage = {
      id: `m-${Date.now()}`,
      room,
      sender: 'you',
      senderClass: playerClass,
      text,
      time: `${hh}:${mm}`,
      isOwn: true,
    };
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, msg],
    }));
    playChessSound('tap', state.soundEnabled);
  };

  const handleBlockUser = (username: string) => {
    setState((prev) => ({
      ...prev,
      blockedUsers: prev.blockedUsers.includes(username)
        ? prev.blockedUsers
        : [...prev.blockedUsers, username],
    }));
  };

  const handleSelectTheme = (theme: BoardTheme) => {
    const owned = state.unlockedThemes.includes(theme.id);
    if (owned) {
      setState((prev) => ({ ...prev, activeThemeId: theme.id }));
      playChessSound('tap', state.soundEnabled);
      notify(`Equipped ${theme.name}`);
      return;
    }
    if (state.balance < theme.cost) return;
    setState((prev) => ({
      ...prev,
      balance: prev.balance - theme.cost,
      unlockedThemes: [...prev.unlockedThemes, theme.id],
      activeThemeId: theme.id,
    }));
    playChessSound('win', state.soundEnabled);
    notify(`Unlocked ${theme.name}`);
  };

  const handleUpgradeTile = (tileId: string) => {
    setState((prev) => {
      const target = prev.empireTiles.find((t) => t.id === tileId);
      if (!target) return prev;
      const cost = target.upgradeCost + target.level * 180;
      if (prev.balance < cost) return prev;
      return {
        ...prev,
        balance: prev.balance - cost,
        empireTiles: prev.empireTiles.map((t) =>
          t.id === tileId ? { ...t, level: t.level + 1 } : t,
        ),
      };
    });
    playChessSound('win', state.soundEnabled);
    notify('Empire tile upgraded');
  };

  const handleResetAccount = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState({ ...DEFAULT_STATE });
    notify('Local account data cleared');
  };

  // On mobile, DESIGNSAMPLE.pdf lets Courses, Train, Chat & Tournament own the full top edge cleanly
  const showMobileHeader = activeTab === 'home';

  const handleLaunchFromLanding = (initialTab: NavTab = 'home') => {
    setActiveTab(initialTab);
    setShowLanding(false);
    setShowSplash(true);
    playChessSound('tap', state.soundEnabled);
    window.scrollTo({ top: 0 });
  };

  if (showLanding) {
    return (
      <MotionConfig reducedMotion="user">
        <PieceSetProvider value={state.pieceSet}>
          <LandingView onLaunchApp={handleLaunchFromLanding} />
        </PieceSetProvider>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <PieceSetProvider value={state.pieceSet}>
      <div className="min-h-dvh bg-[#0B0B0E] text-[#F6F2F3] flex flex-col">
        {/* Desktop Header always visible; Mobile Header only on Home so PDF screens sit flush at top */}
        <header
          className={`${
            showMobileHeader ? 'block' : 'hidden lg:block'
          } sticky top-0 z-30 h-14 bg-[#0B0B0E]/95 backdrop-blur-md border-b border-[#26252D] safe-pt`}
        >
          <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between gap-4 lg:gap-8">
            <button
              type="button"
              onClick={() => handleSelectTab('home')}
              className="font-display text-lg font-extrabold tracking-tight text-[#F8F4F5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Elite<span className="text-[#D44452]">Chess</span>
            </button>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`text-sm font-semibold whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#B63643] text-white'
                        : 'border-transparent text-[#A69FA4] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setOpenDrawer('store')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131317] hover:bg-[#1A1A20] border border-[#26252D] text-xs font-clock font-bold text-[#F5EBED] whitespace-nowrap cursor-pointer min-h-[36px] transition-colors"
                aria-label="Open Royal Store"
              >
                <Coins className="w-3.5 h-3.5 text-[#E85867]" />
                <span>{state.balance.toLocaleString()}</span>
              </button>
              <button
                type="button"
                onClick={() => setOpenDrawer('profile')}
                className="w-9 h-9 rounded-xl border border-white/25 flex items-end justify-center overflow-hidden cursor-pointer transition-transform active:scale-95"
                style={{ backgroundColor: state.avatarConfig.bgColor }}
                aria-label="Open profile and avatar studio"
              >
                <AvatarRenderer config={state.avatarConfig} className="w-9 h-9" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Responsive Canvas */}
        <main
          className={`flex-1 w-full max-w-7xl mx-auto px-4 ${
            activeTab === 'courses' ? 'pt-0 lg:pt-6' : 'pt-4 lg:pt-6'
          } pb-[84px] lg:pb-8 safe-pt`}
        >
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'transform, opacity' }}
          >
            {activeTab === 'home' && (
              <HomeView
                activeTheme={activeTheme}
                streak={state.streak}
                balance={state.balance}
                completedNodeIds={state.completedNodeIds}
                solvedPuzzles={state.solvedPuzzles}
                recentMatches={state.recentMatches}
                onPlayQuick={handlePlayQuick}
                onNavigate={handleSelectTab}
                onOpenEmpire={() => setOpenDrawer('empire')}
                onOpenStore={() => setOpenDrawer('store')}
                onOpenProfile={() => setOpenDrawer('profile')}
              />
            )}

            {activeTab === 'courses' && (
              <CoursesView
                theme={activeTheme}
                soundEnabled={state.soundEnabled}
                progressMap={state.courseProgress}
                completedNodeIds={state.completedNodeIds}
                onCompleteNode={handleCompleteNode}
                onResetPath={handleResetPath}
              />
            )}

            {activeTab === 'train' && (
              <TrainView
                theme={activeTheme}
                balance={state.balance}
                soundEnabled={state.soundEnabled}
                solvedIds={state.solvedPuzzles}
                onSolvePuzzle={handleSolvePuzzle}
                onChallengeBot={(bot) => handlePlayQuick(bot)}
              />
            )}

            {activeTab === 'chat' && (
              <ChatView
                username={state.username}
                avatarConfig={state.avatarConfig}
                playerClass={playerClass}
                balance={state.balance}
                messages={state.chatMessages}
                blockedUsers={state.blockedUsers}
                onSendMessage={handleSendMessage}
                onBlockUser={handleBlockUser}
                onReportMessage={() => {}}
                onAcceptChallenge={(bot) => handlePlayQuick(bot)}
              />
            )}

            {activeTab === 'tournament' && (
              <TournamentView
                playerClass={playerClass}
                balance={state.balance}
                registered={state.tournamentRegistered}
                onToggleRegister={() => {
                  setState((prev) => ({
                    ...prev,
                    tournamentRegistered: !prev.tournamentRegistered,
                  }));
                  playChessSound('tap', state.soundEnabled);
                  notify(
                    state.tournamentRegistered
                      ? 'Removed from Sunday Cup'
                      : 'Checked in for Sunday Promotion Cup',
                  );
                }}
              />
            )}
          </motion.div>
        </main>

        {/* Exact Rounded 5-Tab Mobile Bottom Dock with Highlighted Smooth Unselected Icons */}
        {!playingBot && (
          <nav
            className="lg:hidden fixed bottom-0 inset-x-0 z-40 rounded-t-2xl bg-[#100F15]/98 backdrop-blur-md border-t border-x border-[#2B2734] px-2 pt-2 pb-2 safe-pb shadow-[0_-10px_28px_rgba(0,0,0,0.65)]"
            aria-label="Mobile Navigation"
          >
            <div className="grid grid-cols-5 items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`relative flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-colors duration-150 min-h-[56px] cursor-pointer ${
                      active ? 'text-[#FF8592]' : 'text-[#CFC7CD] hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-footer-pill"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-[#AD303C]/20 border-[1.5px] border-[#E05160] shadow-[0_0_16px_rgba(224,81,96,0.22)]"
                        aria-hidden="true"
                      />
                    )}
                    <img
                      src={item.sprite}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className={`relative z-10 w-7 h-7 object-contain transition-transform duration-150 ${
                        active
                          ? 'opacity-100 scale-110 brightness-110 drop-shadow-[0_3px_10px_rgba(240,107,120,0.55)]'
                          : 'opacity-90 scale-100 brightness-105 saturate-[0.95] drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]'
                      }`}
                    />
                    <span className="relative z-10 text-[10.5px] font-bold tracking-tight whitespace-nowrap leading-none">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}

        {/* Active Play Arena */}
        {playingBot && (
          <PlayArena
            bot={playingBot}
            theme={activeTheme}
            soundEnabled={state.soundEnabled}
            onExit={() => setPlayingBot(null)}
            onFinishGame={handleFinishGame}
          />
        )}

        {/* Royal Store, Chess Empire & Profile Drawers */}
        <StoreDrawer
          open={openDrawer === 'store'}
          balance={state.balance}
          unlockedThemes={state.unlockedThemes}
          activeThemeId={state.activeThemeId}
          pieceSet={state.pieceSet}
          onChangePieceSet={(nextSet) => {
            setState((prev) => ({ ...prev, pieceSet: nextSet }));
            playChessSound('tap', state.soundEnabled);
            notify(
              nextSet === 'elite-native'
                ? 'Equipped EliteChess Native pieces'
                : 'Equipped Classic Staunton pieces',
            );
          }}
          onClose={() => setOpenDrawer(null)}
          onSelectTheme={handleSelectTheme}
        />

        <EmpireDrawer
          open={openDrawer === 'empire'}
          balance={state.balance}
          tiles={state.empireTiles}
          onClose={() => setOpenDrawer(null)}
          onUpgradeTile={handleUpgradeTile}
        />

        <ProfileView
          open={openDrawer === 'profile'}
          username={state.username}
          avatarConfig={state.avatarConfig}
          playerClass={playerClass}
          streak={state.streak}
          balance={state.balance}
          pieceSet={state.pieceSet}
          soundEnabled={state.soundEnabled}
          friends={state.friends}
          equippedBadges={state.equippedBadges}
          completedNodeIds={state.completedNodeIds}
          solvedPuzzles={state.solvedPuzzles}
          recentMatches={state.recentMatches}
          onUpdateUsername={(nextName) =>
            setState((prev) => ({ ...prev, username: nextName }))
          }
          onUpdateAvatar={(nextAvatar) =>
            setState((prev) => ({ ...prev, avatarConfig: nextAvatar }))
          }
          onAddFriend={(friend) =>
            setState((prev) =>
              prev.friends.some((f) => f.username === friend.username)
                ? prev
                : { ...prev, friends: [...prev.friends, friend] },
            )
          }
          onRemoveFriend={(uname) =>
            setState((prev) => ({
              ...prev,
              friends: prev.friends.filter((f) => f.username !== uname),
            }))
          }
          onToggleEquipBadge={(badgeId) =>
            setState((prev) => {
              const exists = prev.equippedBadges.includes(badgeId);
              const next = exists
                ? prev.equippedBadges.filter((id) => id !== badgeId)
                : [...prev.equippedBadges, badgeId].slice(-3);
              return { ...prev, equippedBadges: next };
            })
          }
          onChangePieceSet={(nextSet) => {
            setState((prev) => ({ ...prev, pieceSet: nextSet }));
            playChessSound('tap', state.soundEnabled);
            notify(
              nextSet === 'elite-native'
                ? 'Equipped EliteChess Native pieces'
                : 'Equipped Classic Staunton pieces',
            );
          }}
          onToggleSound={() =>
            setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
          }
          onClose={() => setOpenDrawer(null)}
          onResetAccount={handleResetAccount}
          onNotify={notify}
        />

        {/* Themed Initial Loading Splash Screen (PDF Page 1) */}
        <AnimatePresence>
          {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
        </AnimatePresence>

        {/* Quiet Toast Feedback */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="fixed top-4 lg:top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#1A1A20] border border-[#C93D4C] text-xs font-semibold text-[#F6F2F3] shadow-2xl whitespace-nowrap"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </PieceSetProvider>
    </MotionConfig>
  );
}
