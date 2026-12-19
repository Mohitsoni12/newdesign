export type NavTab = 'courses' | 'train' | 'home' | 'chat' | 'tournament';

export type PlayerClass = 'Class D' | 'Class C' | 'Class B' | 'Class A' | 'Elite';

export const CLASS_ORDER: PlayerClass[] = [
  'Class D',
  'Class C',
  'Class B',
  'Class A',
  'Elite',
];

export const CLASS_META: Record<
  PlayerClass,
  { color: string; short: string; hourlyBonus: string; range: string }
> = {
  'Class D': { color: '#9B9890', short: 'D', hourlyBonus: '12 / hr', range: 'Under 1150' },
  'Class C': { color: '#C08A5A', short: 'C', hourlyBonus: '20 / hr', range: '1150 – 1399' },
  'Class B': { color: '#B8C4D4', short: 'B', hourlyBonus: '32 / hr', range: '1400 – 1649' },
  'Class A': { color: '#B68CD9', short: 'A', hourlyBonus: '48 / hr', range: '1650 – 1899' },
  Elite: { color: '#D4A853', short: 'E', hourlyBonus: '75 / hr', range: '1900+' },
};

export interface AvatarConfig {
  gender: 'male' | 'female';
  skinColor: string;
  faceShape: number; // 0..4
  bodyStyle: number; // 0..4
  eyeColor: string;
  expression: number; // 0..11
  hairColor: string;
  hairStyle: number; // 0..9
  facialHair: number; // 0..5
  glassesStyle: number; // 0..4
  glassesColor: string;
  headwearStyle: number; // 0..4
  headwearColor: string;
  clothesStyle: number; // 0..3
  clothesColor: string;
  bgColor: string;
}

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  gender: 'male',
  skinColor: '#F3C9AE',
  faceShape: 0,
  bodyStyle: 1,
  eyeColor: '#2B2427',
  expression: 0,
  hairColor: '#222126',
  hairStyle: 0,
  facialHair: 0,
  glassesStyle: 0,
  glassesColor: '#232227',
  headwearStyle: 0,
  headwearColor: '#AD303C',
  clothesStyle: 1,
  clothesColor: '#C93D4C',
  bgColor: '#F5D8DC',
};

export interface BoardTheme {
  id: string;
  name: string;
  lightSquare: string;
  darkSquare: string;
  borderColor: string;
  coordLight: string;
  coordDark: string;
  cost: number;
  description: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  {
    id: 'theme-rose-crimson',
    name: 'Rose Crimson',
    lightSquare: '#F5EFF0',
    darkSquare: '#AD303C',
    borderColor: '#9E2834',
    coordLight: '#8C2530',
    coordDark: '#F5EFF0',
    cost: 0,
    description: 'Signature EliteChess deep rose-pink and warm cream board.',
  },
  {
    id: 'theme-obsidian-gold',
    name: 'Obsidian & Gold',
    lightSquare: '#DEC38B',
    darkSquare: '#1E1D24',
    borderColor: '#B89240',
    coordLight: '#1E1D24',
    coordDark: '#DEC38B',
    cost: 800,
    description: 'Matte dark charcoal paired with warm champagne gold.',
  },
  {
    id: 'theme-royal-emerald',
    name: 'Royal Emerald',
    lightSquare: '#E6ECE2',
    darkSquare: '#1B5636',
    borderColor: '#154229',
    coordLight: '#1B5636',
    coordDark: '#E6ECE2',
    cost: 1200,
    description: 'Classic club emerald felt with crisp off-white squares.',
  },
  {
    id: 'theme-classic-walnut',
    name: 'Classic Walnut',
    lightSquare: '#F0D9B5',
    darkSquare: '#A67852',
    borderColor: '#7D583A',
    coordLight: '#633F24',
    coordDark: '#F5EFE3',
    cost: 1500,
    description: 'Warm tournament walnut timber and ivory grain tone.',
  },
  {
    id: 'theme-sapphire-ocean',
    name: 'Sapphire Slate',
    lightSquare: '#DCEAF5',
    darkSquare: '#234B7A',
    borderColor: '#1B3A5E',
    coordLight: '#1B3A5E',
    coordDark: '#DCEAF5',
    cost: 2000,
    description: 'Focused tournament sapphire squares for long sessions.',
  },
];

export interface CourseItem {
  id: string;
  category: 'openings-white' | 'fundamentals' | 'openings-black' | 'counters';
  title: string;
  subtitle: string;
  totalExercises: number;
  eloTag: string;
  fen: string;
  sampleMoves: string[];
  lessonTip: string;
}

export const COURSE_ASSETS = {
  openingsWhite: '/src/assets/images/course_openings_white_1797658704234.jpg',
  fundamentals: '/src/assets/images/course_fundamentals_1797658704234.jpg',
  openingsBlack: '/src/assets/images/course_openings_black_1797658704859.jpg',
  heroCrown: '/src/assets/images/hero_chess_crown_1797658704957.jpg',
  trophyCrest: '/src/assets/images/sunday_trophy_crest_1797658705233.jpg',
};

export const COURSES: CourseItem[] = [
  {
    id: 'italian-game',
    category: 'openings-white',
    title: 'Italian Game',
    subtitle: 'Rapid development targeting f7',
    totalExercises: 65,
    eloTag: 'Elo 800+',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    sampleMoves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4'],
    lessonTip: 'Control the center with e4 and d4 while aiming your light-squared bishop straight at f7.',
  },
  {
    id: 'ruy-lopez',
    category: 'openings-white',
    title: 'Ruy Lopez',
    subtitle: 'Classical pressure on e5',
    totalExercises: 44,
    eloTag: 'Elo 1100+',
    fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    sampleMoves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O'],
    lessonTip: 'Pinning or threatening the c6 knight undermines the defender of Black’s central e5 pawn.',
  },
  {
    id: 'london-system',
    category: 'openings-white',
    title: 'London System',
    subtitle: 'Solid pyramid structure',
    totalExercises: 38,
    eloTag: 'Elo 700+',
    fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 3',
    sampleMoves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nf3', 'Bd6', 'Bg3'],
    lessonTip: 'Develop the dark-squared bishop before locking in e3 so every minor piece stays active.',
  },
  {
    id: 'queens-gambit',
    category: 'openings-white',
    title: "Queen's Gambit",
    subtitle: 'Fight for central space',
    totalExercises: 52,
    eloTag: 'Elo 1000+',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3 0 2',
    sampleMoves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3'],
    lessonTip: 'Offering the c4 flank pawn deflects Black’s d5 pawn and opens lines for rapid piece play.',
  },
  {
    id: 'center-control',
    category: 'fundamentals',
    title: 'Center Control',
    subtitle: 'Occupy e4, d4, e5, d5',
    totalExercises: 24,
    eloTag: 'Elo 400',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    sampleMoves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4'],
    lessonTip: 'Pieces placed near the center reach far more squares and swing cleanly to either flank.',
  },
  {
    id: 'knight-forks',
    category: 'fundamentals',
    title: 'Knight Forks',
    subtitle: 'Double attacks for wins',
    totalExercises: 30,
    eloTag: 'Elo 600',
    fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
    sampleMoves: ['Nc7+', 'Kd7', 'Nxa8'],
    lessonTip: 'Always scan squares where a single knight check simultaneously attacks the rook or queen.',
  },
  {
    id: 'back-rank',
    category: 'fundamentals',
    title: 'Back-Rank Mates',
    subtitle: 'Punish trapped kings',
    totalExercises: 28,
    eloTag: 'Elo 650',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    sampleMoves: ['Rd8#'],
    lessonTip: 'When three pawns trap the king on the 8th rank, one open file is enough for immediate mate.',
  },
  {
    id: 'opposition',
    category: 'fundamentals',
    title: 'Pawn Endgames',
    subtitle: 'Master king opposition',
    totalExercises: 22,
    eloTag: 'Elo 900',
    fen: '8/8/4k3/8/4K3/4P3/8/8 w - - 0 1',
    sampleMoves: ['Kf4', 'Kf6', 'e4', 'Ke6', 'e5'],
    lessonTip: 'Bring your king in front of the passed pawn before pushing to lock down promotion.',
  },
  {
    id: 'sicilian',
    category: 'openings-black',
    title: 'Sicilian Defense',
    subtitle: 'Asymmetric counterplay',
    totalExercises: 58,
    eloTag: 'Elo 1050+',
    fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2',
    sampleMoves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6'],
    lessonTip: 'Trading a wing c-pawn for White’s central d-pawn hands Black an extra center pawn.',
  },
  {
    id: 'caro-kann',
    category: 'openings-black',
    title: 'Caro-Kann Defense',
    subtitle: 'Resilient d5 challenge',
    totalExercises: 41,
    eloTag: 'Elo 900+',
    fen: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
    sampleMoves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'],
    lessonTip: 'Unlike the French, the Caro-Kann frees your light-squared bishop cleanly outside the chain.',
  },
  {
    id: 'french-defense',
    category: 'openings-black',
    title: 'French Defense',
    subtitle: 'Counter-strike the d4 chain',
    totalExercises: 36,
    eloTag: 'Elo 950+',
    fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
    sampleMoves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6'],
    lessonTip: 'Strike early with c5 and Nc6 to put relentless pressure on the base of White’s pawn chain.',
  },
  {
    id: 'kings-indian',
    category: 'openings-black',
    title: "King's Indian",
    subtitle: 'Dynamic kingside storms',
    totalExercises: 46,
    eloTag: 'Elo 1200+',
    fen: 'rnbqkb1r/pppppp1p/5np1/8/2PP4/2N5/PP2PPPP/R1BQKBNR b KQkq - 1 3',
    sampleMoves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O'],
    lessonTip: 'Fianchetto the dark-squared bishop, castle fast, then launch a timely e5 or c5 break.',
  },
  {
    id: 'anti-sicilian',
    category: 'counters',
    title: 'vs. Sicilian Defense',
    subtitle: 'Sidestep theory with Bb5 & c3',
    totalExercises: 34,
    eloTag: 'Elo 950+',
    fen: 'rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3',
    sampleMoves: ['e4', 'c5', 'Nf3', 'd6', 'Bb5+', 'Bd7', 'Bxd7+', 'Qxd7', 'O-O'],
    lessonTip: 'Check on b5 early to disrupt Black’s setup and claim a clean, practical middlegame.',
  },
  {
    id: 'anti-french',
    category: 'counters',
    title: 'vs. French Defense',
    subtitle: 'Crack the e6-d5 chain fast',
    totalExercises: 29,
    eloTag: 'Elo 900+',
    fen: 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
    sampleMoves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6', 'Nf3'],
    lessonTip: 'Advance e5 to restrict Black’s light-squared bishop and reinforce d4 with c3.',
  },
  {
    id: 'anti-scholars',
    category: 'counters',
    title: 'Stop Early Queen Attacks',
    subtitle: 'Punish premature Qh5 raids',
    totalExercises: 22,
    eloTag: 'Elo 500+',
    fen: 'r1bqkb1r/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
    sampleMoves: ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'g6', 'Qf3', 'Nf6'],
    lessonTip: 'Defend e5 with Nc6 first, then kick the queen with g6 and develop Nf6 with tempo.',
  },
];

export interface BotProfile {
  id: string;
  username: string;
  displayName: string;
  rating: number;
  style: string;
  bio: string;
  tier: PlayerClass;
  blunderRate: number;
}

export const BOTS: BotProfile[] = [
  {
    id: 'sunil_pandey',
    username: 'sunil_pandey',
    displayName: 'Sunil',
    rating: 890,
    style: 'Compact',
    bio: 'Varanasi chess hobbyist. Keeps the center compact and tests simple tactics.',
    tier: 'Class D',
    blunderRate: 0.65,
  },
  {
    id: 'pooja_gupta',
    username: 'pooja_gupta',
    displayName: 'Pooja',
    rating: 950,
    style: 'Tactical',
    bio: 'Indore player who enjoys tactical puzzles and fast rapid games.',
    tier: 'Class D',
    blunderRate: 0.52,
  },
  {
    id: 'suresh_sharma',
    username: 'suresh_sharma',
    displayName: 'Suresh',
    rating: 1120,
    style: 'Classical',
    bio: 'Chess enthusiast from Delhi. Enjoys classical endgames and steady play.',
    tier: 'Class D',
    blunderRate: 0.36,
  },
  {
    id: 'aman_yadav',
    username: 'aman_yadav',
    displayName: 'Aman',
    rating: 1340,
    style: 'Rapid',
    bio: 'Gurgaon club player. Fast piece development and early castling.',
    tier: 'Class C',
    blunderRate: 0.22,
  },
  {
    id: 'gautam_verma',
    username: 'gautam_verma',
    displayName: 'Gautam',
    rating: 1450,
    style: 'Positional',
    bio: 'Lucknow regular. Calm positional defense and precise knight outposts.',
    tier: 'Class B',
    blunderRate: 0.14,
  },
  {
    id: 'vikram_patel',
    username: 'vikram_patel',
    displayName: 'Vikram',
    rating: 1720,
    style: 'Squeeze',
    bio: 'Ahmedabad veteran. Patient bishop fianchetto and endgame squeeze.',
    tier: 'Class A',
    blunderRate: 0.08,
  },
  {
    id: 'arjun_mehta',
    username: 'arjun_mehta',
    displayName: 'Arjun',
    rating: 1880,
    style: 'Sharp',
    bio: 'Mumbai rated contender. Calculates sharp variations and active play.',
    tier: 'Class A',
    blunderRate: 0.04,
  },
  {
    id: 'mohit_joshi',
    username: 'mohit_joshi',
    displayName: 'Mohit',
    rating: 1950,
    style: 'Master',
    bio: 'Pune master aspirant. Deep opening preparation and tactical foresight.',
    tier: 'Elite',
    blunderRate: 0.0,
  },
];

export interface PuzzleItem {
  id: string;
  title: string;
  theme: string;
  rating: number;
  fen: string;
  solutionSan: string;
  hint: string;
  reward: number;
}

export const PUZZLES: PuzzleItem[] = [
  {
    id: 'puz-back-rank',
    title: 'Back-Rank Strike',
    theme: 'Mate in 1',
    rating: 780,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solutionSan: 'Rd8#',
    hint: 'Black’s pawns trap the king on the 8th rank.',
    reward: 35,
  },
  {
    id: 'puz-royal-fork',
    title: 'Royal Knight Fork',
    theme: 'Tactic',
    rating: 940,
    fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
    solutionSan: 'Nc7+',
    hint: 'Jump your knight to hit both the king and the rook.',
    reward: 45,
  },
  {
    id: 'puz-queen-mate',
    title: 'Corridor Finish',
    theme: 'Mate in 1',
    rating: 860,
    fen: '6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1',
    solutionSan: 'Qe8#',
    hint: 'Slide the queen straight up the e-file.',
    reward: 40,
  },
  {
    id: 'puz-scholars',
    title: 'F7 Battery Finale',
    theme: 'Mate in 1',
    rating: 720,
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solutionSan: 'Qxf7#',
    hint: 'Your bishop on c4 guards the f7 square.',
    reward: 30,
  },
  {
    id: 'puz-a-file-mate',
    title: 'Edge File Mate',
    theme: 'Mate in 1',
    rating: 810,
    fen: '7k/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    solutionSan: 'Ra8#',
    hint: 'Use the open a-file for an instant back-rank checkmate.',
    reward: 35,
  },
  {
    id: 'puz-capture-mate',
    title: 'Back-Rank Deflection',
    theme: 'Mate in 1',
    rating: 990,
    fen: '3r2k1/5ppp/8/8/8/8/3Q1PPP/6K1 w - - 0 1',
    solutionSan: 'Qxd8#',
    hint: 'Capture the undefended rook directly on d8.',
    reward: 50,
  },
];

export type ChatRoomId = 'global' | PlayerClass;

export interface ChatMessage {
  id: string;
  room: ChatRoomId;
  sender: string;
  senderClass: PlayerClass;
  text: string;
  time: string;
  isOwn?: boolean;
}

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    room: 'global',
    sender: 'arjun_mehta',
    senderClass: 'Class A',
    text: 'Anyone warming up for the Sunday Promotion Cup? Playing Italian lines today.',
    time: '21:08',
  },
  {
    id: 'm2',
    room: 'global',
    sender: 'pooja_gupta',
    senderClass: 'Class D',
    text: 'Just hit a 6-day puzzle streak. That back-rank drill actually helped in my last blitz game.',
    time: '21:11',
  },
  {
    id: 'm3',
    room: 'global',
    sender: 'vikram_patel',
    senderClass: 'Class A',
    text: 'Drop your friend link if you want a 3+2 rapid set.',
    time: '21:14',
  },
  {
    id: 'm4',
    room: 'Class D',
    sender: 'sunil_pandey',
    senderClass: 'Class D',
    text: 'Two more wins and I am pushing into Class C this Sunday.',
    time: '20:52',
  },
  {
    id: 'm5',
    room: 'Class D',
    sender: 'suresh_sharma',
    senderClass: 'Class D',
    text: 'Remember not to push f3 early against the bishop on c5.',
    time: '20:58',
  },
  {
    id: 'm6',
    room: 'Class C',
    sender: 'aman_yadav',
    senderClass: 'Class C',
    text: 'Who else struggles against the Caro-Kann Advance?',
    time: '20:41',
  },
  {
    id: 'm7',
    room: 'Class B',
    sender: 'gautam_verma',
    senderClass: 'Class B',
    text: 'Solid London vs KID analysis tonight after the 9 PM arena.',
    time: '20:19',
  },
  {
    id: 'm8',
    room: 'Class A',
    sender: 'arjun_mehta',
    senderClass: 'Class A',
    text: 'Looking for sharp Sicilian Najdorf sparring partners.',
    time: '19:55',
  },
  {
    id: 'm9',
    room: 'Elite',
    sender: 'mohit_joshi',
    senderClass: 'Elite',
    text: 'Top 4 seeds confirmed for Sunday Elite finals.',
    time: '19:30',
  },
];

export interface TournamentStanding {
  rank: number;
  player: string;
  tier: PlayerClass;
  rating: number;
  points: number;
  wins: number;
}

export const SUNDAY_STANDINGS: TournamentStanding[] = [
  { rank: 1, player: 'mohit_joshi', tier: 'Elite', rating: 1950, points: 24, wins: 8 },
  { rank: 2, player: 'arjun_mehta', tier: 'Class A', rating: 1880, points: 21, wins: 7 },
  { rank: 3, player: 'vikram_patel', tier: 'Class A', rating: 1720, points: 18, wins: 6 },
  { rank: 4, player: 'gautam_verma', tier: 'Class B', rating: 1450, points: 15, wins: 5 },
  { rank: 5, player: 'aman_yadav', tier: 'Class C', rating: 1340, points: 12, wins: 4 },
  { rank: 6, player: 'suresh_sharma', tier: 'Class D', rating: 1120, points: 9, wins: 3 },
];

export interface EmpireTile {
  id: string;
  name: string;
  level: number;
  baseRate: number;
  upgradeCost: number;
  description: string;
}

export const INITIAL_EMPIRE_TILES: EmpireTile[] = [
  {
    id: 'pawn-barracks',
    name: 'Pawn Courtyard',
    level: 2,
    baseRate: 14,
    upgradeCost: 300,
    description: 'Boosts passive hourly points from completed rapid games.',
  },
  {
    id: 'knight-academy',
    name: 'Knight Academy',
    level: 1,
    baseRate: 22,
    upgradeCost: 520,
    description: 'Multiplies daily puzzle streak bonuses.',
  },
  {
    id: 'bishop-archive',
    name: 'Opening Archive',
    level: 1,
    baseRate: 18,
    upgradeCost: 440,
    description: 'Increases rewards earned from Academy course drills.',
  },
  {
    id: 'rook-citadel',
    name: 'Sunday Citadel',
    level: 0,
    baseRate: 36,
    upgradeCost: 850,
    description: 'Unlocks higher hourly Class Promotion payout boosts.',
  },
];

export const NEWTHEME_CSS_SNIPPET = `/* EliteChess NeoDashboard — Unified Tokens */
:root {
  color-scheme: dark;
  --bg-canvas: #0B0B0E;
  --bg-surface: #131317;
  --bg-elevated: #1A1A20;
  --bg-nav: #0F0F13;
  --border-subtle: #26252D;
  --border-strong: #34323D;
  --accent-primary: #AD303C;
  --accent-primary-hover: #B63643;
  --accent-primary-deep: #9E2834;
  --accent-primary-soft: rgba(173, 48, 60, 0.14);
  --accent-primary-border: rgba(182, 54, 67, 0.45);
  --board-light: #F5EFF0;
  --board-dark: #AD303C;
  --card-cream: #FFF6F7;
  --text-primary: #F6F2F3;
  --text-secondary: #A6A0A8;
}`;
