export type PieceSetId = 'elite-native' | 'classic-svg';

/**
 * 4x2 nano-banana sprite sheet slices — transparent cutout COTE-style crimson-blazer
 * chibi strategist (ZERO background, ZERO frame — sits flush on OLED canvas & board edge).
 */
export const CHIBI_PORTRAITS = {
  calm: '/src/assets/sprites/chibi_calm.png',
  thinking: '/src/assets/sprites/chibi_thinking.png',
  happy: '/src/assets/sprites/chibi_happy.png',
  coach: '/src/assets/sprites/chibi_coach.png',
} as const;

/**
 * 4x2 nano-banana sprite sheet slices — transparent 3D glossy UI icons.
 */
export const UI_ICONS = {
  courses: '/src/assets/sprites/icon_courses.png',
  train: '/src/assets/sprites/icon_train.png',
  home: '/src/assets/sprites/icon_home.png',
  chat: '/src/assets/sprites/icon_chat.png',
  trophy: '/src/assets/sprites/icon_trophy.png',
  puzzle: '/src/assets/sprites/icon_puzzle.png',
  flame: '/src/assets/sprites/icon_flame.png',
  heartcrack: '/src/assets/sprites/icon_heartcrack.png',
} as const;

/**
 * 3x2 nano-banana sprite sheet slices — transparent 3D chess-feature badges.
 */
export const BADGE_ICONS = {
  mistakes: '/src/assets/sprites/badge_mistakes.png',
  counters: '/src/assets/sprites/badge_counters.png',
  blunder: '/src/assets/sprites/badge_blunder.png',
  defense: '/src/assets/sprites/badge_defense.png',
  openingsBlack: '/src/assets/sprites/badge_openings_black.png',
  openingsWhite: '/src/assets/sprites/badge_openings_white.png',
} as const;

/**
 * 3x1 nano-banana sprite sheet slices — glossy 3D Profile achievement badges.
 */
export const ACHIEVEMENT_ICONS = {
  flame: '/src/assets/sprites/ach_flame.png',
  rook: '/src/assets/sprites/ach_rook.png',
  crown: '/src/assets/sprites/ach_crown.png',
} as const;

/**
 * 5 distinct nano-banana chibi esports rank crest badges (Class D -> Elite).
 */
export const RANK_BADGES = {
  'Class D': '/src/assets/sprites/rank_d.png',
  'Class C': '/src/assets/sprites/rank_c.png',
  'Class B': '/src/assets/sprites/rank_b.png',
  'Class A': '/src/assets/sprites/rank_a.png',
  Elite: '/src/assets/sprites/rank_elite.png',
} as const;

/**
 * Full-screen vertical loading/splash artwork (original EliteChess crimson fortress + chibi strategist).
 */
export const SPLASH_IMAGE = '/src/assets/images/elite_loading_splash_1797666125995.jpg';

/**
 * 6x2 nano-banana sprite sheet slices — PDF-matched chunky flat-2D sticker chess pieces
 * (Pure white w/ dark ink contour & solid charcoal-black w/ crisp white sticker border).
 */
export const NATIVE_PIECE_SPRITES: Record<'w' | 'b', Record<'p' | 'n' | 'b' | 'r' | 'q' | 'k', string>> = {
  w: {
    p: '/src/assets/sprites/piece_wp.png',
    n: '/src/assets/sprites/piece_wn.png',
    b: '/src/assets/sprites/piece_wb.png',
    r: '/src/assets/sprites/piece_wr.png',
    q: '/src/assets/sprites/piece_wq.png',
    k: '/src/assets/sprites/piece_wk.png',
  },
  b: {
    p: '/src/assets/sprites/piece_bp.png',
    n: '/src/assets/sprites/piece_bn.png',
    b: '/src/assets/sprites/piece_bb.png',
    r: '/src/assets/sprites/piece_br.png',
    q: '/src/assets/sprites/piece_bq.png',
    k: '/src/assets/sprites/piece_bk.png',
  },
};
