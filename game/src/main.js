// Koi Pond — Spot the Difference: boot and main loop.
// One job: wire the canvas, the state, the renderer and the input together,
// run the animation loop, and honour the ?demo= query used only to take the
// entry's screenshots (start / mid / hint / win). Normal play ignores it.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { differencesFor } from './differences.js';
import { handleClick, handleKey, pointInRect } from './input.js';
import { render } from './render.js';
import { playClick, playCorrect, playFanfare, playHint, playWrong, unlockAudio } from './audio.js';
import { createState, startLevel, tickTimer } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const sounds = {
  correct: playCorrect,
  wrong: playWrong,
  click: playClick,
  fanfare: playFanfare,
  hint: playHint,
};

let buttons = [];
let hoverButtonId = null;
let lastTimestamp = 0;

/** Canvas coordinates of a pointer event, accounting for CSS scaling. */
function eventPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

/** Applies a demo state from the ?demo= query parameter, screenshots only. */
function applyDemo(demo) {
  if (demo === 'start') {
    state.screen = 'title';
    return;
  }
  if (demo === 'mid') {
    // Level 2, four differences already ringed, six still hidden, timer running.
    startLevel(state, 1);
    for (const diff of differencesFor(1).slice(0, 4)) {
      state.found.add(diff.id);
      state.foundOrder.push({ id: diff.id, at: state.now - 2 });
    }
    state.score = 430;
    state.combo = 4;
    state.timeLeft = 150;
    state.message = '4 ditemukan — 6 lagi tersembunyi. Terus berburu!';
    state.messageKind = 'info';
    return;
  }
  if (demo === 'hint') {
    // Level 2, two found, and a hint ring pulsing on one unfound difference.
    startLevel(state, 1);
    for (const diff of differencesFor(1).slice(0, 2)) {
      state.found.add(diff.id);
      state.foundOrder.push({ id: diff.id, at: state.now - 2 });
    }
    state.score = 210;
    state.timeLeft = 168;
    const remaining = differencesFor(1).filter((d) => !state.found.has(d.id));
    state.hintDiffId = remaining[2].id;
    state.hintsLeft = 2;
    state.demoHint = true;
    state.message = 'Hint: perhatikan sekitar yang berdenyut…';
    state.messageKind = 'info';
    return;
  }
  if (demo === 'win') {
    // The win screen after the final level, with a real total score.
    startLevel(state, 2);
    for (const diff of differencesFor(2)) {
      state.found.add(diff.id);
      state.foundOrder.push({ id: diff.id, at: state.now - 2 });
    }
    state.score = 1520;
    state.totalScore = 3480;
    state.bestCombo = 8;
    state.wrongClicks = 2;
    state.screen = 'win';
    return;
  }
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = eventPoint(event);
  hoverButtonId = null;
  for (const button of buttons) {
    if (pointInRect(x, y, button)) {
      hoverButtonId = button.id;
      break;
    }
  }
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const { x, y } = eventPoint(event);
  handleClick(state, buttons, x, y, sounds);
});

window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) event.preventDefault();
  unlockAudio();
  handleKey(state, buttons, event.key, sounds);
});

/** One animation frame: advance the clock, tick the timer, repaint. */
function frame(timestamp) {
  const dt = lastTimestamp === 0 ? 0 : Math.min(0.1, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  state.now += dt;
  tickTimer(state, dt);
  buttons = render(ctx, state, hoverButtonId).buttons;
  requestAnimationFrame(frame);
}

applyDemo(new URLSearchParams(window.location.search).get('demo'));
// A read-only handle for automated playtests (and curious players).
window.__koiState = state;
requestAnimationFrame(frame);
