export type CoachMood = 'calm' | 'thinking' | 'happy';

export const COACH_ASSETS: Record<CoachMood, string> = {
  calm: '/src/assets/images/chibi_coach_calm_1797660750776.jpg',
  thinking: '/src/assets/images/chibi_coach_thinking_1797660750625.jpg',
  happy: '/src/assets/images/chibi_coach_happy_1797660749678.jpg',
};

export interface BoardArrow {
  from: string;
  to: string;
  color?: string;
  style?: 'straight' | 'knight';
}

export interface ExampleOpeningStat {
  id: string;
  title: string;
  winPct: number;
  games: number;
  fen: string;
  badge?: string;
  accentColor: string;
}

export interface LessonStep {
  id: string;
  title: string;
  mood: CoachMood;
  text: string;
  highlight?: string;
  fen: string;
  openRings?: string[];
  highlightSquares?: string[];
  arrows?: BoardArrow[];
  showExampleData?: boolean;
  ctaLabel?: string;
}

export interface PathNode {
  id: string;
  unitId: string;
  title: string;
  icon: 'rook' | 'bishop' | 'queen' | 'knight' | 'pawn' | 'king' | 'review' | 'advance' | 'swords' | 'fork';
  reward: number;
  exercises: number;
  offset: -1 | 0 | 1; // horizontal S-curve position
  steps: LessonStep[];
}

export interface CourseUnit {
  id: string;
  chapterLabel: string;
  title: string;
  nodes: PathNode[];
}

export const EXAMPLE_OPENING_STATS: ExampleOpeningStat[] = [
  {
    id: 'ex-sicilian',
    title: 'Sicilian Defense',
    winPct: 25,
    games: 20,
    fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2',
    badge: 'First priority',
    accentColor: '#E05A68',
  },
  {
    id: 'ex-french',
    title: 'French Defense',
    winPct: 40,
    games: 20,
    fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
    accentColor: '#D4A853',
  },
  {
    id: 'ex-italian',
    title: 'Italian Game',
    winPct: 60,
    games: 20,
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    accentColor: '#34D399',
  },
];

export const COURSE_UNITS: CourseUnit[] = [
  {
    id: 'unit-1',
    chapterLabel: 'Chapter 1, Unit 1',
    title: 'Move the pieces',
    nodes: [
      {
        id: 'node-rook',
        unitId: 'unit-1',
        title: 'The rook',
        icon: 'rook',
        reward: 35,
        exercises: 6,
        offset: -1,
        steps: [
          {
            id: 'r-1',
            title: 'Observe the moves',
            mood: 'calm',
            text: 'Meet the rook. It controls entire ranks and files cleanly in straight lines.',
            highlight: 'rook',
            fen: '8/8/8/8/4R3/8/8/8 w - - 0 1',
          },
          {
            id: 'r-2',
            title: 'Observe the moves',
            mood: 'thinking',
            text: 'The open rings mark every square the rook can strike along the e-file and 4th rank.',
            highlight: 'e-file and 4th rank',
            fen: '8/8/8/8/4R3/8/8/8 w - - 0 1',
            openRings: ['e8', 'e7', 'e6', 'e5', 'e3', 'e2', 'e1', 'a4', 'b4', 'c4', 'd4', 'f4', 'g4', 'h4'],
            highlightSquares: ['e4'],
          },
          {
            id: 'r-3',
            title: 'Back-rank strike',
            mood: 'happy',
            text: 'Slide the rook up an open file to deliver an unstoppable back-rank checkmate.',
            highlight: 'checkmate',
            fen: '7k/6pp/5K2/8/4R3/8/8/8 w - - 0 1',
            arrows: [{ from: 'e4', to: 'e8', color: '#22C55E', style: 'straight' }],
            ctaLabel: 'Finish Lesson',
          },
        ],
      },
      {
        id: 'node-bishop',
        unitId: 'unit-1',
        title: 'The bishop',
        icon: 'bishop',
        reward: 35,
        exercises: 6,
        offset: 0,
        steps: [
          {
            id: 'b-1',
            title: 'Long diagonals',
            mood: 'calm',
            text: 'The bishop slices across diagonals. Place it where it stays active past your own pawns.',
            highlight: 'diagonals',
            fen: '8/8/8/8/3B4/8/8/8 w - - 0 1',
            openRings: ['a7', 'b6', 'c5', 'e3', 'f2', 'g1', 'a1', 'b2', 'c3', 'e5', 'f6', 'g7', 'h8'],
            highlightSquares: ['d4'],
          },
          {
            id: 'b-2',
            title: 'Aim at f7',
            mood: 'happy',
            text: 'In the Italian Game, your bishop pressures the weakest square in Black’s camp: f7.',
            highlight: 'f7',
            fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
            arrows: [{ from: 'c4', to: 'f7', color: '#EAB308', style: 'straight' }],
            ctaLabel: 'Finish Lesson',
          },
        ],
      },
      {
        id: 'node-queen',
        unitId: 'unit-1',
        title: 'The queen',
        icon: 'queen',
        reward: 40,
        exercises: 7,
        offset: -1,
        steps: [
          {
            id: 'q-1',
            title: 'Combined power',
            mood: 'calm',
            text: 'The queen combines the rook and bishop. Keep her safe early, then strike decisively.',
            highlight: 'rook and bishop',
            fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
            arrows: [
              { from: 'h5', to: 'f7', color: '#22C55E', style: 'straight' },
              { from: 'c4', to: 'f7', color: '#EAB308', style: 'straight' },
            ],
            highlightSquares: ['f7'],
            ctaLabel: 'Finish Lesson',
          },
        ],
      },
      {
        id: 'node-knight',
        unitId: 'unit-1',
        title: 'The knight',
        icon: 'knight',
        reward: 40,
        exercises: 8,
        offset: 0,
        steps: [
          {
            id: 'n-1',
            title: 'Jump in an L',
            mood: 'thinking',
            text: 'Knights leap over every piece in an L-shape: two squares forward, then one to the side.',
            highlight: 'L-shape',
            fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 1 2',
            arrows: [{ from: 'f3', to: 'e5', color: '#22C55E', style: 'knight' }],
            highlightSquares: ['f3', 'e5'],
          },
          {
            id: 'n-2',
            title: 'Opening example data',
            mood: 'calm',
            text: 'Track which defenses give you trouble first, then drill the highest-impact lines.',
            highlight: 'highest-impact',
            fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
            showExampleData: true,
            ctaLabel: 'Finish Lesson',
          },
        ],
      },
      {
        id: 'node-review',
        unitId: 'unit-1',
        title: 'Review — All the moves',
        icon: 'review',
        reward: 50,
        exercises: 10,
        offset: 1,
        steps: [
          {
            id: 'rev-1',
            title: 'Putting the plan together',
            mood: 'happy',
            text: 'Control the center, develop knights before bishops, and castle early to connect your rooks.',
            highlight: 'castle early',
            fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/2BNP3/2N1B3/PPPQ1PPP/R3K2R w KQ - 4 8',
            arrows: [
              { from: 'e1', to: 'g1', color: '#38BDF8', style: 'straight' },
              { from: 'd4', to: 'c6', color: '#EAB308', style: 'knight' },
            ],
            ctaLabel: 'Complete Unit 1',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-2',
    chapterLabel: 'Chapter 1, Unit 2',
    title: 'Capture & Tactics',
    nodes: [
      {
        id: 'node-advance',
        unitId: 'unit-2',
        title: 'Advance here',
        icon: 'advance',
        reward: 45,
        exercises: 8,
        offset: 0,
        steps: [
          {
            id: 'adv-1',
            title: 'Spotting hanging pieces',
            mood: 'thinking',
            text: 'Before every move, check which enemy pieces are undefended and open to a clean capture.',
            highlight: 'undefended',
            fen: '3r2k1/5ppp/8/8/8/8/3Q1PPP/6K1 w - - 0 1',
            arrows: [{ from: 'd2', to: 'd8', color: '#22C55E', style: 'straight' }],
            highlightSquares: ['d8'],
            ctaLabel: 'Finish Lesson',
          },
        ],
      },
      {
        id: 'node-fork',
        unitId: 'unit-2',
        title: 'Knight forks',
        icon: 'fork',
        reward: 50,
        exercises: 9,
        offset: -1,
        steps: [
          {
            id: 'fk-1',
            title: 'Double attack',
            mood: 'happy',
            text: 'One knight jump hits both the king and the rook. Forks win material fast.',
            highlight: 'king and the rook',
            fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
            arrows: [
              { from: 'b5', to: 'c7', color: '#22C55E', style: 'knight' },
              { from: 'c7', to: 'e8', color: '#E05A68', style: 'knight' },
              { from: 'c7', to: 'a8', color: '#EAB308', style: 'knight' },
            ],
            highlightSquares: ['c7'],
            ctaLabel: 'Finish Lesson',
          },
        ],
      },
      {
        id: 'node-dragon',
        unitId: 'unit-2',
        title: 'Sicilian Dragon ideas',
        icon: 'swords',
        reward: 55,
        exercises: 12,
        offset: 0,
        steps: [
          {
            id: 'dr-1',
            title: 'Dragon long diagonal',
            mood: 'calm',
            text: 'Black fianchettoes the dark-squared bishop to rule the long diagonal from h8 to a1.',
            highlight: 'long diagonal',
            fen: 'r1bqk2r/pp2ppbp/2np1np1/8/3NP3/2N1B3/PPP2PPP/R2QKB1R w KQkq - 3 7',
            arrows: [{ from: 'g7', to: 'd4', color: '#EAB308', style: 'straight' }],
            highlightSquares: ['g7', 'd4'],
            ctaLabel: 'Finish Lesson',
          },
        ],
      },
    ],
  },
];
