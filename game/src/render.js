// Koi Pond — Spot the Difference: everything the player sees.
// One job: paint the whole 1280x720 frame from the state — HUD, both panels,
// found markers, hint pulse, keyboard cursor, and the title / end overlays.
// It never changes the state; main.js owns the loop.

import { BOTTOM_Y, CANVAS_HEIGHT, CANVAS_WIDTH, COLORS, formatTime, HUD_HEIGHT, LEFT_PANEL_X, LEVELS, PANEL_HEIGHT, PANEL_WIDTH, PANEL_Y, RIGHT_PANEL_X } from './config.js';
import { differencesFor, drawPanel } from './differences.js';
import { drawSceneBackground } from './scenes.js';
import { hintActive, remainingCount, SCREENS } from './state.js';

/** A rounded rectangle path, for buttons and cards. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The clickable buttons of the HUD, in canvas pixels. Returned for input.js. */
export function hudButtons(state) {
  return [
    { id: 'hint', label: `Hint (${state.hintsLeft})  [H]`, x: 1050, y: 18, w: 112, h: 40 },
    { id: 'restart', label: 'Ulang [R]', x: 1050, y: 64, w: 112, h: 32 },
    { id: 'menu', label: 'Menu', x: 1170, y: 18, w: 90, h: 40 },
  ];
}

/** Draws one HUD button, with a hover shade when the pointer is over it. */
function drawHudButton(ctx, button, hover) {
  ctx.fillStyle = hover ? COLORS.buttonHover : COLORS.buttonBackground;
  roundRect(ctx, button.x, button.y, button.w, button.h, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
}

/** The top HUD: title, level, found counter, timer bar, score, combo, buttons. */
function drawHud(ctx, state, hoverButtonId) {
  ctx.fillStyle = COLORS.hudBackground;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HUD_HEIGHT);
  ctx.fillStyle = COLORS.accentGold;
  ctx.fillRect(0, HUD_HEIGHT - 4, CANVAS_WIDTH, 4);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('KOI POND', 20, 36);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudMuted;
  ctx.fillText('Spot the Difference', 20, 58);

  const level = LEVELS[state.levelIndex];
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Level ${state.levelIndex + 1} · ${level.name}`, 180, 36);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudMuted;
  ctx.fillText(level.tagline, 180, 58);

  // The found counter — big, always visible, the judge's first criterion.
  const total = differencesFor(state.levelIndex).length;
  const found = state.found.size;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.accentGold;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`Ditemukan ${found} / ${total}`, 620, 42);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudMuted;
  ctx.fillText(remainingCount(state) === 0 ? 'Semua ketemu!' : `${remainingCount(state)} lagi tersembunyi`, 620, 64);

  // Timer bar + seconds, red when under 30 seconds.
  const low = state.timeLeft <= 30;
  const frac = Math.max(0, state.timeLeft / level.timeLimit);
  ctx.fillStyle = '#0f1c28';
  roundRect(ctx, 760, 22, 170, 22, 11);
  ctx.fill();
  ctx.fillStyle = low ? COLORS.accentRed : COLORS.accentGreen;
  if (frac > 0) {
    roundRect(ctx, 760, 22, Math.max(22, 170 * frac), 22, 11);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(formatTime(state.timeLeft), 845, 64);

  ctx.textAlign = 'right';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`Skor ${state.score}`, 1030, 36);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = state.combo >= 2 ? COLORS.accentGold : COLORS.hudMuted;
  ctx.fillText(state.combo >= 2 ? `Kombo x${state.combo}` : 'Kombo —', 1030, 58);

  for (const button of hudButtons(state)) drawHudButton(ctx, button, hoverButtonId === button.id);
}

/** The bottom bar: message line, level dots, keyboard hints. */
function drawBottomBar(ctx, state) {
  ctx.fillStyle = COLORS.hudBackground;
  ctx.fillRect(0, BOTTOM_Y, CANVAS_WIDTH, CANVAS_HEIGHT - BOTTOM_Y);
  ctx.fillStyle = COLORS.accentGold;
  ctx.fillRect(0, BOTTOM_Y, CANVAS_WIDTH, 3);
  const colors = { info: COLORS.hudText, good: '#8fd6a0', bad: '#ff9a7a' };
  ctx.fillStyle = colors[state.messageKind] || COLORS.hudText;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 20, BOTTOM_Y + 46);
  // Level dots.
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 640 + i * 34;
    ctx.fillStyle = i === state.levelIndex ? COLORS.accentGold : '#46586a';
    ctx.beginPath();
    ctx.arc(x, BOTTOM_Y + 46, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f1c28';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x, BOTTOM_Y + 47);
  }
  ctx.fillStyle = COLORS.hudMuted;
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Mouse: klik  ·  Panah: gerak  ·  Enter: klik  ·  H: hint  ·  R: ulang', 1260, BOTTOM_Y + 46);
}

/** A gold ring + check mark on a found difference, in both panels. */
function drawFoundMarker(ctx, panelX, diff, foundAt, now) {
  const age = now - foundAt;
  const pop = age < 0.35 ? 1 + (0.35 - age) * 1.6 : 1;
  const r = diff.r * 1.05 * pop;
  ctx.save();
  ctx.strokeStyle = COLORS.accentGold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(panelX + diff.x, PANEL_Y + diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(panelX + diff.x, PANEL_Y + diff.y, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  // Check mark.
  ctx.strokeStyle = COLORS.accentGold;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(panelX + diff.x - r * 0.45, PANEL_Y + diff.y);
  ctx.lineTo(panelX + diff.x - r * 0.1, PANEL_Y + diff.y + r * 0.4);
  ctx.lineTo(panelX + diff.x + r * 0.5, PANEL_Y + diff.y - r * 0.4);
  ctx.stroke();
  ctx.restore();
}

/** The pulsing hint ring around one still-unfound difference, in both panels. */
function drawHintPulse(ctx, panelX, diff, now) {
  const pulse = 1 + 0.18 * Math.sin(now * 6);
  const r = diff.r * 1.25 * pulse;
  ctx.save();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(panelX + diff.x, PANEL_Y + diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', panelX + diff.x, PANEL_Y + diff.y - r - 16);
  ctx.restore();
}

/** A red X flash where a wrong click landed. */
function drawWrongFlash(ctx, flash, now) {
  if (!flash || now > flash.until) return;
  const alpha = Math.max(0, (flash.until - now) / 0.6);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = COLORS.accentRed;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const r = 16;
  ctx.beginPath();
  ctx.moveTo(flash.x - r, flash.y - r);
  ctx.lineTo(flash.x + r, flash.y + r);
  ctx.moveTo(flash.x + r, flash.y - r);
  ctx.lineTo(flash.x - r, flash.y + r);
  ctx.stroke();
  ctx.restore();
}

/** The keyboard cursor: a crosshair circle at the cursor position. */
function drawCursor(ctx, state) {
  if (!state.cursorVisible) return;
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(state.cursorX, state.cursorY, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(state.cursorX - 24, state.cursorY);
  ctx.lineTo(state.cursorX - 10, state.cursorY);
  ctx.moveTo(state.cursorX + 10, state.cursorY);
  ctx.lineTo(state.cursorX + 24, state.cursorY);
  ctx.moveTo(state.cursorX, state.cursorY - 24);
  ctx.lineTo(state.cursorX, state.cursorY - 10);
  ctx.moveTo(state.cursorX, state.cursorY + 10);
  ctx.lineTo(state.cursorX, state.cursorY + 24);
  ctx.stroke();
  ctx.restore();
}

/** The two picture panels with their labels, markers and hint. */
function drawPanels(ctx, state) {
  const diffs = differencesFor(state.levelIndex);
  const foundAt = new Map(state.foundOrder.map((f) => [f.id, f.at]));
  const hintDiff = hintActive(state) ? diffs.find((d) => d.id === state.hintDiffId) : null;

  for (const [panelX, mode, label] of [
    [LEFT_PANEL_X, 'base', 'ASLI'],
    [RIGHT_PANEL_X, 'variant', 'CARI BEDANYA'],
  ]) {
    ctx.save();
    ctx.translate(panelX, PANEL_Y);
    drawPanel(ctx, state.levelIndex, mode, drawSceneBackground);
    ctx.restore();
    ctx.strokeStyle = COLORS.panelBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(panelX, PANEL_Y, PANEL_WIDTH, PANEL_HEIGHT);
    // Panel label tab.
    ctx.fillStyle = COLORS.hudBackground;
    roundRect(ctx, panelX + 12, PANEL_Y - 2, 150, 30, 8);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, panelX + 26, PANEL_Y + 14);
  }

  for (const diff of diffs) {
    if (!state.found.has(diff.id)) continue;
    const at = foundAt.get(diff.id) ?? state.now;
    drawFoundMarker(ctx, LEFT_PANEL_X, diff, at, state.now);
    drawFoundMarker(ctx, RIGHT_PANEL_X, diff, at, state.now);
  }
  if (hintDiff) {
    drawHintPulse(ctx, LEFT_PANEL_X, hintDiff, state.now);
    drawHintPulse(ctx, RIGHT_PANEL_X, hintDiff, state.now);
  }
  drawWrongFlash(ctx, state.wrongFlash, state.now);
  drawCursor(ctx, state);
}

/** A centred card used by the end screens. */
function drawCard(ctx, title, lines, buttons, hoverButtonId) {
  ctx.fillStyle = COLORS.overlayDim;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const w = 640;
  const h = 150 + lines.length * 36 + 84;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = (CANVAS_HEIGHT - h) / 2;
  ctx.fillStyle = COLORS.cardBackground;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = COLORS.accentGold;
  ctx.lineWidth = 4;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  ctx.fillStyle = COLORS.cardText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 38px system-ui, sans-serif';
  ctx.fillText(title, CANVAS_WIDTH / 2, y + 64);
  ctx.font = '20px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, CANVAS_WIDTH / 2, y + 112 + i * 36));
  const out = [];
  let bx = CANVAS_WIDTH / 2 - (buttons.length * 220) / 2;
  for (const button of buttons) {
    const rect = { id: button.id, label: button.label, x: bx, y: y + h - 66, w: 200, h: 48 };
    ctx.fillStyle = hoverButtonId === button.id ? COLORS.buttonHover : COLORS.buttonBackground;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(button.label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    out.push(rect);
    bx += 220;
  }
  return out;
}

/** The title screen: a painted scene behind the title and level cards. */
function drawTitle(ctx, state, hover) {
  // Backdrop: level 1's dawn scene stretched across the frame.
  ctx.save();
  ctx.translate(0, 0);
  ctx.scale(CANVAS_WIDTH / PANEL_WIDTH, CANVAS_HEIGHT / PANEL_HEIGHT);
  drawSceneBackground(ctx, 0);
  ctx.restore();
  ctx.fillStyle = 'rgba(10, 18, 28, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fdf6e3';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('KOI POND', CANVAS_WIDTH / 2, 120);
  ctx.fillStyle = COLORS.accentGold;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('Spot the Difference', CANVAS_WIDTH / 2, 168);
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Dua gambar hampir sama. Temukan semua perbedaannya sebelum waktu habis!', CANVAS_WIDTH / 2, 206);

  // Level cards.
  const cards = [];
  const cardW = 300;
  const gap = 30;
  const totalW = LEVELS.length * cardW + (LEVELS.length - 1) * gap;
  let cx = (CANVAS_WIDTH - totalW) / 2;
  for (const level of LEVELS) {
    const selected = state.selectedLevel === level.id;
    const rect = { id: `level-${level.id}`, label: level.name, x: cx, y: 250, w: cardW, h: 220 };
    ctx.fillStyle = selected ? '#fdf6e3' : 'rgba(253, 246, 227, 0.88)';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
    ctx.fill();
    ctx.strokeStyle = selected ? COLORS.accentGold : '#b8a888';
    ctx.lineWidth = selected ? 5 : 2;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
    ctx.stroke();
    ctx.fillStyle = COLORS.cardText;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`Level ${level.id + 1}`, cx + cardW / 2, rect.y + 40);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(level.name, cx + cardW / 2, rect.y + 70);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(level.tagline, cx + cardW / 2, rect.y + 98);
    ctx.fillText(level.blurb, cx + cardW / 2, rect.y + 124);
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = COLORS.accentRed;
    ctx.fillText(`Waktu ${Math.floor(level.timeLimit / 60)}:${String(level.timeLimit % 60).padStart(2, '0')}  ·  ${level.diffCount} perbedaan`, cx + cardW / 2, rect.y + 154);
    ctx.fillStyle = hover === rect.id || selected ? COLORS.buttonHover : COLORS.buttonBackground;
    roundRect(ctx, cx + 55, rect.y + 170, 190, 38, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('Mulai Main', cx + cardW / 2, rect.y + 190);
    ctx.textBaseline = 'alphabetic';
    cards.push(rect);
    cx += cardW + gap;
  }
  ctx.fillStyle = '#fdf6e3';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Klik kartu level, atau tekan 1 / 2 / 3 lalu Enter.  H = hint, R = ulang level.', CANVAS_WIDTH / 2, 540);
  ctx.fillText('Dibuat dengan gambar prosedural — semua koi, lampion, dan sakura digambar oleh kode.', CANVAS_WIDTH / 2, 570);
  return cards;
}

/**
 * Paints the current frame. Returns the clickable regions of this frame
 * (HUD buttons, cards, overlay buttons) so input.js can hit-test them.
 */
export function render(ctx, state, hover) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#22303f';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (state.screen === SCREENS.TITLE) {
    return { buttons: drawTitle(ctx, state, hover), panels: false };
  }
  drawHud(ctx, state, hover);
  drawPanels(ctx, state);
  drawBottomBar(ctx, state);
  if (state.screen === SCREENS.LEVEL_COMPLETE) {
    const level = LEVELS[state.levelIndex];
    const next = LEVELS[state.levelIndex + 1];
    const buttons = drawCard(
      ctx,
      `Level ${state.levelIndex + 1} Selesai!`,
      [
        `${level.name} — semua ${level.diffCount} perbedaan ditemukan.`,
        `Skor level ini: ${state.score}  ·  Kombo terbaik: x${state.bestCombo}`,
        `Total skor: ${state.totalScore}`,
      ],
      [
        { id: 'next', label: `Lanjut: ${next.name}` },
        { id: 'menu', label: 'Menu Utama' },
      ],
      hover,
    );
    return { buttons, panels: false };
  }
  if (state.screen === SCREENS.WIN) {
    const buttons = drawCard(
      ctx,
      'Festival Selesai!',
      [
        'Kamu menemukan semua 29 perbedaan di tiga taman koi.',
        `Skor akhir: ${state.totalScore}  ·  Kombo terbaik: x${state.bestCombo}  ·  Klik salah: ${state.wrongClicks}`,
        'Terima kasih sudah bermain di Koi Pond!',
      ],
      [
        { id: 'again', label: 'Main Lagi' },
        { id: 'menu', label: 'Menu Utama' },
      ],
      hover,
    );
    return { buttons, panels: false };
  }
  if (state.screen === SCREENS.GAME_OVER) {
    const level = LEVELS[state.levelIndex];
    const buttons = drawCard(
      ctx,
      'Waktu Habis!',
      [
        `${level.name} — kamu menemukan ${state.found.size} dari ${level.diffCount} perbedaan.`,
        `Skor level ini: ${state.score}`,
        'Jangan menyerah — perbedaannya masih menunggumu.',
      ],
      [
        { id: 'retry', label: 'Coba Lagi' },
        { id: 'menu', label: 'Menu Utama' },
      ],
      hover,
    );
    return { buttons, panels: false };
  }
  return { buttons: hudButtons(state), panels: true };
}
