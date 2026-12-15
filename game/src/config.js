// Koi Pond — Spot the Difference: shared constants and level metadata.
// One job: every number and label the rest of the game agrees on.

export const GAME_TITLE = 'Koi Pond — Spot the Difference';
export const GAME_SUBTITLE = 'Taman kolam koi yang tenang. Temukan semua perbedaannya!';

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The two picture panels, in canvas pixels. Left is the original, right is the variant.
export const PANEL_WIDTH = 600;
export const PANEL_HEIGHT = 450;
export const PANEL_Y = 112;
export const LEFT_PANEL_X = 20;
export const RIGHT_PANEL_X = 660;
export const HUD_HEIGHT = 100;
export const BOTTOM_Y = 576;

// Time limits per level, in seconds. Wrong clicks cost WRONG_PENALTY_SECONDS.
export const WRONG_PENALTY_SECONDS = 5;
export const HINTS_PER_LEVEL = 3;
export const HINT_SECONDS = 4;
export const FIND_BASE_POINTS = 100;
export const COMBO_BONUS_PER_STEP = 10;
export const TIME_BONUS_PER_SECOND = 2;

// How close a click must land to a difference's centre to count, as a multiplier of its radius.
export const CLICK_TOLERANCE = 1.15;

// Colours shared by the HUD and overlays.
export const COLORS = {
  hudBackground: '#1d2b3a',
  hudText: '#fdf6e3',
  hudMuted: '#b8c7d6',
  accentGold: '#f2b705',
  accentRed: '#e4572e',
  accentGreen: '#57a773',
  panelBorder: '#f2e3c6',
  buttonBackground: '#2e4a63',
  buttonHover: '#3d617e',
  overlayDim: 'rgba(10, 18, 28, 0.72)',
  cardBackground: '#fdf6e3',
  cardText: '#22303f',
};

/**
 * The three levels, easiest first. `timeLimit` is seconds, `diffCount` must match the
 * differences defined for the level in differences.js.
 */
export const LEVELS = [
  {
    id: 0,
    name: 'Taman Fajar',
    tagline: 'Pagi yang tenang di kolam koi',
    timeLimit: 180,
    diffCount: 7,
    blurb: '7 perbedaan untuk pemanasan.',
  },
  {
    id: 1,
    name: 'Senja di Kolam Koi',
    tagline: 'Matahari terbenam di balik torii',
    timeLimit: 210,
    diffCount: 10,
    blurb: '10 perbedaan — mata lebih tajam.',
  },
  {
    id: 2,
    name: 'Malam Festival Lampion',
    tagline: 'Lampion, kembang api, bulan purnama',
    timeLimit: 240,
    diffCount: 12,
    blurb: '12 perbedaan — perburuan dimulai.',
  },
];

/** Formats seconds as M:SS for the timer. */
export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
