// Koi Pond — Spot the Difference: game state and rules.
// One job: hold the mutable state (screen, level, finds, timer, score, hints)
// and the pure rule functions that change it. It knows nothing about drawing.

import { COMBO_BONUS_PER_STEP, FIND_BASE_POINTS, HINTS_PER_LEVEL, HINT_SECONDS, LEVELS, TIME_BONUS_PER_SECOND, WRONG_PENALTY_SECONDS } from './config.js';
import { differencesFor } from './differences.js';

/** Screens the game can show. */
export const SCREENS = {
  TITLE: 'title',
  PLAYING: 'playing',
  LEVEL_COMPLETE: 'levelComplete',
  GAME_OVER: 'gameOver',
  WIN: 'win',
};

/** A fresh state: title screen, no level started. */
export function createState() {
  return {
    screen: SCREENS.TITLE,
    levelIndex: 0,
    selectedLevel: 0,
    found: new Set(),
    foundOrder: [],
    timeLeft: 0,
    score: 0,
    totalScore: 0,
    combo: 0,
    bestCombo: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintDiffId: null,
    hintUntil: 0,
    wrongClicks: 0,
    message: 'Pilih level untuk mulai berburu perbedaan!',
    messageKind: 'info',
    messageUntil: 0,
    lastFindAt: 0,
    levelStartAt: 0,
    // Keyboard cursor, in canvas pixels. Starts in the middle of the left panel.
    cursorX: 320,
    cursorY: 337,
    cursorVisible: false,
    // A short-lived wrong-click flash: { x, y, until } in canvas pixels.
    wrongFlash: null,
    // Demo mode keeps a hint pulsing forever for screenshots.
    demoHint: false,
    // Monotonic clock (seconds) fed by the animation loop.
    now: 0,
  };
}

/** Starts a level from the title screen or a retry. */
export function startLevel(state, levelIndex) {
  const level = LEVELS[levelIndex];
  state.screen = SCREENS.PLAYING;
  state.levelIndex = levelIndex;
  state.found = new Set();
  state.foundOrder = [];
  state.timeLeft = level.timeLimit;
  state.score = 0;
  state.combo = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintDiffId = null;
  state.hintUntil = 0;
  state.wrongClicks = 0;
  state.message = `Level ${levelIndex + 1}: ${level.name} — temukan ${level.diffCount} perbedaan!`;
  state.messageKind = 'info';
  state.messageUntil = state.now + 4;
  state.levelStartAt = state.now;
  state.cursorX = 320;
  state.cursorY = 337;
  state.cursorVisible = false;
  state.wrongFlash = null;
}

/** Returns to the title screen, keeping the total score. */
export function backToTitle(state) {
  state.screen = SCREENS.TITLE;
  state.hintDiffId = null;
  state.message = 'Pilih level untuk mulai berburu perbedaan!';
  state.messageKind = 'info';
}

/** Marks a difference as found. Returns the points earned. */
export function registerFind(state, diffId) {
  if (state.found.has(diffId)) return 0;
  state.found.add(diffId);
  state.foundOrder.push({ id: diffId, at: state.now });
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const points = FIND_BASE_POINTS + COMBO_BONUS_PER_STEP * (state.combo - 1);
  state.score += points;
  state.lastFindAt = state.now;
  const remaining = differencesFor(state.levelIndex).length - state.found.size;
  if (remaining === 0) {
    const timeBonus = Math.round(state.timeLeft) * TIME_BONUS_PER_SECOND;
    state.score += timeBonus;
    state.totalScore += state.score;
    state.screen = state.levelIndex === LEVELS.length - 1 ? SCREENS.WIN : SCREENS.LEVEL_COMPLETE;
    state.message = `Semua perbedaan ditemukan! Bonus waktu +${timeBonus}.`;
    state.messageKind = 'good';
  } else {
    state.message = `Ketemu! +${points} poin — ${remaining} lagi.`;
    state.messageKind = 'good';
    state.messageUntil = state.now + 2.5;
  }
  return points;
}

/** A click that hit no difference: costs time, breaks the combo. */
export function registerWrongClick(state, x, y) {
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SECONDS);
  state.combo = 0;
  state.wrongClicks += 1;
  state.wrongFlash = { x, y, until: state.now + 0.6 };
  state.message = `Bukan itu! −${WRONG_PENALTY_SECONDS} detik.`;
  state.messageKind = 'bad';
  state.messageUntil = state.now + 2;
  if (state.timeLeft <= 0) {
    state.screen = SCREENS.GAME_OVER;
    state.message = 'Waktu habis! Coba lagi, mata tajammu pasti bisa.';
    state.messageKind = 'bad';
  }
}

/** Spends one hint on a random difference that is still unfound. Returns it, or null. */
export function useHint(state) {
  if (state.screen !== SCREENS.PLAYING) return null;
  if (state.hintsLeft <= 0) {
    state.message = 'Hint habis! Cari dengan matamu sendiri.';
    state.messageKind = 'bad';
    state.messageUntil = state.now + 2;
    return null;
  }
  const remaining = differencesFor(state.levelIndex).filter((d) => !state.found.has(d.id));
  if (remaining.length === 0) return null;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.hintDiffId = pick.id;
  state.hintUntil = state.now + HINT_SECONDS;
  state.message = `Hint: perhatikan sekitar “${pick.label}”…`;
  state.messageKind = 'info';
  state.messageUntil = state.now + HINT_SECONDS;
  return pick;
}

/** Advances the timer. Called every animation frame while playing. */
export function tickTimer(state, dt) {
  if (state.screen !== SCREENS.PLAYING) return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = SCREENS.GAME_OVER;
    state.message = 'Waktu habis! Coba lagi, mata tajammu pasti bisa.';
    state.messageKind = 'bad';
  }
}

/** How many differences are still unfound in the current level. */
export function remainingCount(state) {
  return differencesFor(state.levelIndex).length - state.found.size;
}

/** Whether the hint ring should be drawn right now. */
export function hintActive(state) {
  if (state.demoHint && state.hintDiffId) return true;
  return state.hintDiffId !== null && state.now < state.hintUntil;
}
