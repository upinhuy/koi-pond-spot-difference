// Koi Pond — Spot the Difference: procedural scene art.
// One job: paint the static background of each level on a panel canvas.
// Every picture is drawn with Canvas 2D primitives; no external image is used.
// Differences themselves live in differences.js and are painted on top of this.

import { PANEL_HEIGHT, PANEL_WIDTH } from './config.js';

/** Fills a rectangle with a vertical gradient. */
export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A filled ellipse. */
export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A filled circle. */
export function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

/** A soft white cloud made of overlapping circles. */
export function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28 * scale, y + 6 * scale, 26 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * scale, y + 6 * scale, 28 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A five-petalled sakura blossom. */
export function drawBlossom(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.38, a, 0, Math.PI * 2);
    ctx.fill();
  }
  circle(ctx, x, y, r * 0.22, '#f7c948');
}

/** A sakura branch with blossoms, drawn from (x, y) toward the upper right. */
export function drawSakuraBranch(ctx, x, y, length, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#6b4a3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.12, length, -length * 0.08);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(length * 0.45, -length * 0.06);
  ctx.quadraticCurveTo(length * 0.7, -length * 0.3, length * 0.85, -length * 0.38);
  ctx.stroke();
  const spots = [
    [length * 0.35, -length * 0.1, 13],
    [length * 0.6, -length * 0.14, 15],
    [length * 0.82, -length * 0.12, 14],
    [length * 0.88, -length * 0.36, 12],
    [length * 0.55, -length * 0.3, 11],
  ];
  for (const [bx, by, br] of spots) drawBlossom(ctx, bx, by, br, '#f9a8c0');
  ctx.restore();
}

/** A koi fish, swimming toward `angle` (radians). */
export function drawKoi(ctx, x, y, angle, size, bodyColor, patchColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Tail.
  ctx.fillStyle = patchColor;
  ctx.beginPath();
  ctx.moveTo(-size * 0.7, 0);
  ctx.quadraticCurveTo(-size * 1.25, -size * 0.55, -size * 1.5, -size * 0.15);
  ctx.quadraticCurveTo(-size * 1.25, 0, -size * 1.5, size * 0.15);
  ctx.quadraticCurveTo(-size * 1.25, size * 0.55, -size * 0.7, 0);
  ctx.fill();
  // Body.
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  // Patches.
  ctx.fillStyle = patchColor;
  ctx.beginPath();
  ctx.ellipse(-size * 0.15, -size * 0.08, size * 0.34, size * 0.22, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.35, size * 0.1, size * 0.22, size * 0.16, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Dorsal fin and eye.
  ctx.beginPath();
  ctx.ellipse(-size * 0.05, -size * 0.38, size * 0.3, size * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, size * 0.72, -size * 0.14, size * 0.07, '#1d2b3a');
  ctx.restore();
}

/** A lily pad with an optional flower. */
export function drawLilyPad(ctx, x, y, r, flowerColor) {
  ctx.fillStyle = '#3f8f5f';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, r, 0.25, Math.PI * 2 - 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f7a4e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + r * 0.9, y - r * 0.25);
  ctx.stroke();
  if (flowerColor) {
    drawBlossom(ctx, x - r * 0.15, y - r * 0.2, r * 0.42, flowerColor);
  }
}

/** A round stone. */
export function drawStone(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r * 0.72, color);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.25, y - r * 0.28, r * 0.45, r * 0.22, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

/** Concentric ripple rings on the water. */
export function drawRipples(ctx, x, y, maxR, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#dff3ff';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y, (maxR * i) / 3, (maxR * i) / 3 / 2.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** A paper lantern hanging from a string. */
export function drawPaperLantern(ctx, x, y, r, color, lit) {
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.9);
  ctx.lineTo(x, y - r);
  ctx.stroke();
  const glow = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 1.7);
  if (lit) {
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.85)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x, y, r * 0.78, r, color);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  for (const dy of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y + dy * r, r * 0.72, r * 0.16, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(x - r * 0.3, y - r - 6, r * 0.6, 6);
  ctx.fillRect(x - r * 0.3, y + r, r * 0.6, 6);
}

/** A small five-point star. */
export function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------- level backgrounds

/** Level 1, Taman Fajar: dawn sky, pond, sakura tree, stones and lantern base. */
function drawDawnBackground(ctx) {
  verticalGradient(ctx, 0, 0, PANEL_WIDTH, PANEL_HEIGHT, [
    [0, '#ffe9c4'],
    [0.45, '#ffd9a3'],
    [0.62, '#cfe8d8'],
    [1, '#9fc8b8'],
  ]);
  // Sun.
  const sunGlow = ctx.createRadialGradient(500, 66, 8, 500, 66, 90);
  sunGlow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  sunGlow.addColorStop(1, 'rgba(255, 236, 170, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(400, 0, 200, 160);
  circle(ctx, 500, 66, 30, '#ffd76a');
  circle(ctx, 500, 66, 22, '#ffe9a8');
  // Distant hills.
  ctx.fillStyle = '#8fb89a';
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.quadraticCurveTo(150, 190, 300, 245);
  ctx.quadraticCurveTo(450, 290, 600, 235);
  ctx.lineTo(600, 300);
  ctx.lineTo(0, 300);
  ctx.closePath();
  ctx.fill();
  // Pond.
  verticalGradient(ctx, 0, 270, PANEL_WIDTH, PANEL_HEIGHT - 270, [
    [0, '#5fb3a6'],
    [1, '#2e7d8c'],
  ]);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (const [x, y, w] of [[60, 300, 90], [330, 330, 120], [180, 400, 70], [470, 290, 80]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grassy bank and stones.
  ctx.fillStyle = '#7fae7a';
  ctx.beginPath();
  ctx.moveTo(0, 268);
  ctx.quadraticCurveTo(200, 252, 400, 268);
  ctx.quadraticCurveTo(520, 276, 600, 264);
  ctx.lineTo(600, 286);
  ctx.lineTo(0, 286);
  ctx.closePath();
  ctx.fill();
  drawStone(ctx, 250, 282, 16, '#9aa5a0');
  drawStone(ctx, 330, 284, 12, '#8b9791');
  // Sakura tree on the left.
  ctx.strokeStyle = '#5d4033';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(52, 272);
  ctx.quadraticCurveTo(58, 190, 44, 128);
  ctx.stroke();
  drawSakuraBranch(ctx, 48, 190, 110, -0.5);
  drawSakuraBranch(ctx, 46, 150, 90, -2.4);
  drawBlossom(ctx, 30, 96, 15, '#f9a8c0');
  drawBlossom(ctx, 78, 84, 13, '#f7c6d4');
  drawBlossom(ctx, 130, 132, 12, '#f9a8c0');
  // Stone lantern base on the right bank.
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(512, 236, 34, 12);
  ctx.fillRect(520, 212, 18, 26);
  ctx.fillRect(510, 200, 38, 12);
  ctx.beginPath();
  ctx.moveTo(506, 200);
  ctx.lineTo(529, 178);
  ctx.lineTo(552, 200);
  ctx.closePath();
  ctx.fill();
  // Lily pads that never change.
  drawLilyPad(ctx, 90, 400, 26, null);
  drawLilyPad(ctx, 520, 420, 30, null);
  drawLilyPad(ctx, 250, 430, 22, null);
}

/** Level 2, Senja di Kolam Koi: sunset, torii gate, fence and reeds. */
function drawDuskBackground(ctx) {
  verticalGradient(ctx, 0, 0, PANEL_WIDTH, PANEL_HEIGHT, [
    [0, '#ff9d5c'],
    [0.4, '#e8736b'],
    [0.62, '#7a4a8a'],
    [1, '#4a3566'],
  ]);
  // Low sun.
  const glow = ctx.createRadialGradient(300, 190, 10, 300, 190, 120);
  glow.addColorStop(0, 'rgba(255, 190, 120, 0.9)');
  glow.addColorStop(1, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(170, 60, 260, 240);
  circle(ctx, 300, 195, 34, '#ffb347');
  circle(ctx, 300, 195, 25, '#ffd27a');
  // Torii gate silhouette.
  ctx.fillStyle = '#8c2f2f';
  ctx.fillRect(268, 120, 64, 10);
  ctx.fillRect(258, 104, 84, 12);
  ctx.fillRect(276, 130, 8, 130);
  ctx.fillRect(316, 130, 8, 130);
  ctx.fillRect(262, 168, 76, 8);
  // Wooden fence on the right.
  ctx.fillStyle = '#6b4a3a';
  ctx.fillRect(430, 226, 170, 8);
  ctx.fillRect(430, 246, 170, 8);
  for (const x of [440, 480, 520, 560, 592]) ctx.fillRect(x, 214, 8, 52);
  // Pond.
  verticalGradient(ctx, 0, 262, PANEL_WIDTH, PANEL_HEIGHT - 262, [
    [0, '#b06a8a'],
    [1, '#3c2a5e'],
  ]);
  ctx.fillStyle = 'rgba(255, 190, 130, 0.25)';
  for (const [x, y, w] of [[80, 300, 100], [380, 340, 130], [220, 410, 80], [500, 300, 70]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Reeds that never change.
  ctx.strokeStyle = '#3f7a4e';
  ctx.lineWidth = 4;
  for (const [x, h] of [[40, 60], [56, 74], [70, 52]]) {
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.quadraticCurveTo(x + 6, 300 - h / 2, x - 4, 300 - h);
    ctx.stroke();
    ellipse(ctx, x - 4, 296 - h, 4, 10, '#7a5a3a');
  }
  drawLilyPad(ctx, 120, 410, 26, null);
  drawLilyPad(ctx, 480, 420, 28, null);
}

/** Level 3, Malam Festival Lampion: night sky, stalls, pagoda and pond. */
function drawNightBackground(ctx) {
  verticalGradient(ctx, 0, 0, PANEL_WIDTH, PANEL_HEIGHT, [
    [0, '#0e1e3d'],
    [0.5, '#1d2f57'],
    [0.62, '#2c3f66'],
    [1, '#1a2c4e'],
  ]);
  // Stars that never change.
  for (const [x, y, r] of [[40, 40, 2], [140, 90, 1.6], [240, 34, 2], [330, 110, 1.5], [430, 44, 2], [560, 120, 1.6], [300, 60, 1.4], [180, 140, 1.5]]) {
    drawStar(ctx, x, y, r, '#fff7d6');
  }
  // Festival stalls on the left bank.
  ctx.fillStyle = '#3a2b4a';
  ctx.fillRect(20, 200, 130, 70);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(10, 202);
  ctx.lineTo(85, 168);
  ctx.lineTo(160, 202);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(60, 216, 14, 18);
  ctx.fillRect(96, 216, 14, 18);
  // Little pagoda on the right.
  ctx.fillStyle = '#2c2340';
  ctx.fillRect(520, 190, 60, 80);
  ctx.fillStyle = '#7a2e3a';
  ctx.beginPath();
  ctx.moveTo(508, 192);
  ctx.lineTo(550, 164);
  ctx.lineTo(592, 192);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(514, 166);
  ctx.lineTo(550, 142);
  ctx.lineTo(586, 166);
  ctx.closePath();
  ctx.fill();
  // Lantern strings across the sky.
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 120);
  ctx.quadraticCurveTo(300, 150, 460, 108);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(60, 90);
  ctx.quadraticCurveTo(220, 118, 380, 84);
  ctx.stroke();
  // Pond with moonlight shimmer.
  verticalGradient(ctx, 0, 270, PANEL_WIDTH, PANEL_HEIGHT - 270, [
    [0, '#2c4a7a'],
    [1, '#12233f'],
  ]);
  ctx.fillStyle = 'rgba(255, 240, 190, 0.16)';
  for (const [x, y, w] of [[120, 310, 90], [350, 350, 110], [500, 300, 80], [220, 420, 70]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawLilyPad(ctx, 150, 410, 26, null);
  drawLilyPad(ctx, 540, 430, 24, null);
}

/** Paints a level's static background. `levelIndex` is 0, 1 or 2. */
export function drawSceneBackground(ctx, levelIndex) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_WIDTH, PANEL_HEIGHT);
  ctx.clip();
  if (levelIndex === 0) drawDawnBackground(ctx);
  else if (levelIndex === 1) drawDuskBackground(ctx);
  else drawNightBackground(ctx);
  ctx.restore();
}
