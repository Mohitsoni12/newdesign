import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Dumbbell,
  Home,
  MessageSquare,
  Trophy,
  Coins,
  User,
} from 'lucide-react';
import {
  BOARD_THEMES,
  BOTS,
  BoardTheme,
  BotProfile,
  ChatMessage,
  ChatRoomId,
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
import { EmpireDrawer, ProfileDrawer, StoreDrawer } from './components/HubDrawers';
import { playChessSound } from './utils/audio';

const STORAGE_KEY = 'elitechess_newtheme_state_v1';

interface SavedState {
  balance: number;
  streak: number;
  activeThemeId: string;
  unlockedThemes: string[];
  courseProgress: Record<string, number>;
  solvedPuzzles: string[];
  empireTiles: EmpireTile[];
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
  balance: 1850,
  streak: 6,
  activeThemeId: 'theme-rose-crimson',
  unlockedThemes: ['theme-rose-crimson'],
  courseProgress: {
    'italian-game': 8,
    'ruy-lopez': 4,
    'center-control': 6,
    sicilian: 3,
  },
  solvedPuzzles: ['puz-scholars'],
  empireTiles: INITIAL_EMPIRE_TILES,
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
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'train', label: 'Train', icon: Dumbbell },
  { id: 'home', label: 'Home', icon: Home },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'tournament', label: 'Tournament', icon: Trophy },
];

export default function App() {
  const [state, setState] = useState<SavedState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [playingBot, setPlayingBot] = useState<BotProfile | null>(null);
  const [openDrawer, setOpenDrawer] = useState<'store' | 'empire' | 'profile' | null>(null);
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

  const handleCompleteCourseStep = (courseId: string) => {
    setState((prev) => ({
      ...prev,
      balance: prev.balance + 25,
      courseProgress: {
        ...prev.courseProgress,
        [courseId]: (prev.courseProgress[courseId] ?? 0) + 1,
      },
    }));
    playChessSound('win', state.soundEnabled);
    notify('Course drill completed · +25 $CHESS');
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

  return (
    <div className="min-h-dvh bg-[#0D0D0F] text-[#F7F3F4] flex flex-col">
      {/* Top Bar — Clean 3-Zone Contract on Desktop & Slim Header on Mobile */}
      <header className="sticky top-0 z-30 h-14 bg-[#100F13]/95 backdrop-blur-md border-b border-[#2C2831]/80 safe-pt">
        <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="font-display text-lg font-extrabold tracking-tight text-[#F7F3F4] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Elite<span className="text-[#B63643]">Chess</span>
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#B63643] text-white'
                      : 'border-transparent text-[#A39BA0] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Balance / Store & Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setOpenDrawer('store')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#151418] hover:bg-[#1E1C22] border border-[#2C2831] text-xs font-clock font-semibold text-[#F5EBED] whitespace-nowrap cursor-pointer min-h-[36px]"
              aria-label="Open Royal Store"
            >
              <Coins className="w-3.5 h-3.5 text-[#B63643]" />
              <span>{state.balance.toLocaleString()}</span>
            </button>
            <button
              type="button"
              onClick={() => setOpenDrawer('profile')}
              className="w-9 h-9 rounded-xl bg-[#151418] hover:bg-[#1E1C22] border border-[#2C2831] flex items-center justify-center text-[#F7F3F4] cursor-pointer"
              aria-label="Open profile and settings"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Canvas */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 ${
          activeTab === 'courses' ? 'pt-0 lg:pt-6' : 'pt-5 lg:pt-6'
        } pb-[76px] lg:pb-8`}
      >
        {activeTab === 'home' && (
          <HomeView
            activeTheme={activeTheme}
            streak={state.streak}
            balance={state.balance}
            recentMatches={state.recentMatches}
            onPlayQuick={handlePlayQuick}
            onNavigate={handleSelectTab}
            onOpenEmpire={() => setOpenDrawer('empire')}
            onOpenStore={() => setOpenDrawer('store')}
          />
        )}

        {activeTab === 'courses' && (
          <CoursesView
            theme={activeTheme}
            progressMap={state.courseProgress}
            onCompleteStep={handleCompleteCourseStep}
          />
        )}

        {activeTab === 'train' && (
          <TrainView
            theme={activeTheme}
            soundEnabled={state.soundEnabled}
            solvedIds={state.solvedPuzzles}
            onSolvePuzzle={handleSolvePuzzle}
            onChallengeBot={(bot) => handlePlayQuick(bot)}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            playerClass={playerClass}
            messages={state.chatMessages}
            blockedUsers={state.blockedUsers}
            onSendMessage={handleSendMessage}
            onBlockUser={handleBlockUser}
            onReportMessage={() => {}}
          />
        )}

        {activeTab === 'tournament' && (
          <TournamentView
            playerClass={playerClass}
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
      </main>

      {/* Confirmed 5-Tab Mobile Bottom Navbar (Auto-hidden during live play) */}
      {!playingBot && (
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#100F13]/95 backdrop-blur-md border-t border-[#2C2831] px-2 pt-1.5 pb-1.5 safe-pb"
          aria-label="Mobile Navigation"
        >
          <div className="grid grid-cols-5 items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl border transition-all min-h-[52px] cursor-pointer ${
                    active
                      ? 'bg-[#AD303C]/18 border-[#B63643] text-[#F5EBED]'
                      : 'bg-transparent border-transparent text-[#8F878C] hover:text-[#F7F3F4]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap leading-none">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Active Play Arena (Full Screen, hides bottom nav) */}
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

      <ProfileDrawer
        open={openDrawer === 'profile'}
        playerClass={playerClass}
        soundEnabled={state.soundEnabled}
        onToggleSound={() =>
          setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        onClose={() => setOpenDrawer(null)}
        onResetAccount={handleResetAccount}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#1E1C22] border border-[#B63643] text-xs font-medium text-[#F5EBED] shadow-xl whitespace-nowrap animate-soft-pop">
          {toast}
        </div>
      )}
    </div>
  );
}
