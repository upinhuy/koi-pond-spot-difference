// Koi Pond — Spot the Difference: player input.
// One job: turn pointer and keyboard events into game actions. It owns the
// hit-testing (buttons, panels, differences) and calls back into state.js;
// main.js wires the listeners and the sound effects.

import { CLICK_TOLERANCE, LEFT_PANEL_X, PANEL_HEIGHT, PANEL_WIDTH, PANEL_Y, RIGHT_PANEL_X } from './config.js';
import { differencesFor } from './differences.js';
import { backToTitle, registerFind, registerWrongClick, SCREENS, startLevel, useHint } from './state.js';

/** Whether a point is inside a rectangle. */
export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Whether a point is inside one of the two picture panels. */
function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_HEIGHT) return null;
  if (x >= LEFT_PANEL_X && x <= LEFT_PANEL_X + PANEL_WIDTH) return LEFT_PANEL_X;
  if (x >= RIGHT_PANEL_X && x <= RIGHT_PANEL_X + PANEL_WIDTH) return RIGHT_PANEL_X;
  return null;
}

/**
 * The difference under a panel click, if any: the nearest unfound difference
 * whose centre is within its radius (times the tolerance) of the click.
 */
function differenceAt(state, panelX, x, y) {
  const lx = x - panelX;
  const ly = y - PANEL_Y;
  let best = null;
  let bestDist = Infinity;
  for (const diff of differencesFor(state.levelIndex)) {
    if (state.found.has(diff.id)) continue;
    const dx = lx - diff.x;
    const dy = ly - diff.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= diff.r * CLICK_TOLERANCE && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

/**
 * Handles a click at canvas coordinates (x, y).
 * `buttons` is the clickable list render() returned for this frame.
 * `sounds` is { correct, wrong, click, fanfare, hint }.
 * Returns true when the click did something.
 */
export function handleClick(state, buttons, x, y, sounds) {
  // Buttons first (HUD, cards, overlays).
  for (const button of buttons) {
    if (!pointInRect(x, y, button)) continue;
    return handleButton(state, button.id, sounds);
  }
  if (state.screen === SCREENS.PLAYING) {
    const panelX = panelAt(x, y);
    if (panelX === null) return false;
    const diff = differenceAt(state, panelX, x, y);
    if (diff) {
      registerFind(state, diff.id);
      sounds.correct();
      if (state.screen === SCREENS.LEVEL_COMPLETE || state.screen === SCREENS.WIN) sounds.fanfare();
      return true;
    }
    registerWrongClick(state, x, y);
    sounds.wrong();
    return true;
  }
  return false;
}

/** The action behind a button id. */
export function handleButton(state, id, sounds) {
  sounds.click();
  if (id === 'hint') {
    if (useHint(state)) sounds.hint();
    return true;
  }
  if (id === 'restart') {
    startLevel(state, state.levelIndex);
    return true;
  }
  if (id === 'menu') {
    backToTitle(state);
    return true;
  }
  if (id === 'next') {
    startLevel(state, state.levelIndex + 1);
    return true;
  }
  if (id === 'retry') {
    startLevel(state, state.levelIndex);
    return true;
  }
  if (id === 'again') {
    state.totalScore = 0;
    startLevel(state, 0);
    return true;
  }
  if (id.startsWith('level-')) {
    startLevel(state, Number(id.slice('level-'.length)));
    return true;
  }
  return false;
}

/**
 * Handles a key press. `buttons` is render()'s clickable list for this frame.
 * Arrow keys move the keyboard cursor (and reveal it); Enter/Space clicks at
 * the cursor; H spends a hint; R restarts the level; 1/2/3 pick a level on
 * the title screen; Escape returns to the menu.
 */
export function handleKey(state, buttons, key, sounds) {
  const step = key === 'ArrowLeft' || key === 'ArrowRight' ? 24 : 24;
  if (key.startsWith('Arrow')) {
    state.cursorVisible = true;
    if (key === 'ArrowLeft') state.cursorX -= step;
    if (key === 'ArrowRight') state.cursorX += step;
    if (key === 'ArrowUp') state.cursorY -= step;
    if (key === 'ArrowDown') state.cursorY += step;
    // Keep the cursor inside the two panels.
    const inLeft = state.cursorX >= LEFT_PANEL_X && state.cursorX <= LEFT_PANEL_X + PANEL_WIDTH;
    const inRight = state.cursorX >= RIGHT_PANEL_X && state.cursorX <= RIGHT_PANEL_X + PANEL_WIDTH;
    if (!inLeft && !inRight) {
      state.cursorX = state.cursorX < (LEFT_PANEL_X + RIGHT_PANEL_X) / 2 ? LEFT_PANEL_X + 24 : RIGHT_PANEL_X + PANEL_WIDTH - 24;
    }
    state.cursorY = Math.max(PANEL_Y + 12, Math.min(PANEL_Y + PANEL_HEIGHT - 12, state.cursorY));
    return true;
  }
  if (key === 'Enter' || key === ' ') {
    if (state.screen === SCREENS.TITLE) {
      startLevel(state, state.selectedLevel);
      sounds.click();
      return true;
    }
    if (state.screen === SCREENS.PLAYING) {
      state.cursorVisible = true;
      return handleClick(state, buttons, state.cursorX, state.cursorY, sounds);
    }
    return false;
  }
  if (key === 'h' || key === 'H') {
    if (useHint(state)) sounds.hint();
    return true;
  }
  if (key === 'r' || key === 'R') {
    if (state.screen === SCREENS.PLAYING) startLevel(state, state.levelIndex);
    return true;
  }
  if (key === 'Escape') {
    if (state.screen !== SCREENS.TITLE) backToTitle(state);
    return true;
  }
  if (state.screen === SCREENS.TITLE && ['1', '2', '3'].includes(key)) {
    state.selectedLevel = Number(key) - 1;
    sounds.click();
    return true;
  }
  return false;
}
