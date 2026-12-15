// Koi Pond — Spot the Difference: the differences themselves.
// One job: for each level, the list of fair-but-not-obvious differences, each with
// a position, a click radius, a label, and how to paint it in the original panel
// ('base') versus the changed panel ('variant'). The scene background in scenes.js
// is painted first; each difference paints its own element on top, so the two
// panels stay identical except for exactly these changes.

import { circle, drawBlossom, drawCloud, drawKoi, drawLilyPad, drawPaperLantern, drawRipples, drawStar, drawStone, ellipse } from './scenes.js';

/**
 * A difference: { id, x, y, r, label, draw(ctx, mode) }.
 * Coordinates are panel-local (0..600, 0..450). `draw` paints the element in the
 * 'base' or 'variant' state; drawing nothing is a valid variant (the thing is gone).
 */

// ---------------------------------------------------------------- level 1: Taman Fajar (7)

const LEVEL_1 = [
  {
    id: 'koi-oranye',
    x: 180, y: 330, r: 34,
    label: 'Warna koi berubah',
    draw(ctx, mode) {
      if (mode === 'base') drawKoi(ctx, 180, 330, 0.25, 30, '#ff7f2a', '#ffffff');
      else drawKoi(ctx, 180, 330, 0.25, 30, '#f5f0e6', '#ff7f2a');
    },
  },
  {
    id: 'api-lampion',
    x: 529, y: 190, r: 20,
    label: 'Api lampion batu padam',
    draw(ctx, mode) {
      if (mode === 'base') {
        const glow = ctx.createRadialGradient(529, 190, 2, 529, 190, 26);
        glow.addColorStop(0, 'rgba(255, 200, 90, 0.9)');
        glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(529, 190, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffcf4d';
        ctx.beginPath();
        ctx.ellipse(529, 190, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#3a3a3a';
        ctx.beginPath();
        ctx.ellipse(529, 192, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  {
    id: 'bunga-sakura',
    x: 130, y: 132, r: 26,
    label: 'Bunga sakura hilang',
    draw(ctx, mode) {
      if (mode === 'base') drawBlossom(ctx, 130, 132, 12, '#f9a8c0');
    },
  },
  {
    id: 'batu-tengah',
    x: 300, y: 382, r: 24,
    label: 'Batu di kolam hilang',
    draw(ctx, mode) {
      if (mode === 'base') drawStone(ctx, 300, 382, 20, '#9aa5a0');
    },
  },
  {
    id: 'bunga-teratai',
    x: 430, y: 360, r: 22,
    label: 'Bunga teratai hilang',
    draw(ctx, mode) {
      drawLilyPad(ctx, 430, 360, 24, mode === 'base' ? '#f7a8c4' : null);
    },
  },
  {
    id: 'kupu-kupu',
    x: 350, y: 120, r: 20,
    label: 'Kupu-kupu hilang',
    draw(ctx, mode) {
      if (mode === 'base') {
        ctx.fillStyle = '#7b61ff';
        ctx.beginPath();
        ctx.ellipse(344, 116, 10, 6, -0.5, 0, Math.PI * 2);
        ctx.ellipse(356, 116, 10, 6, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3a2b5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(350, 112);
        ctx.lineTo(350, 128);
        ctx.stroke();
      }
    },
  },
  {
    id: 'awan-tambahan',
    x: 470, y: 66, r: 30,
    label: 'Awan tambahan',
    draw(ctx, mode) {
      if (mode === 'variant') drawCloud(ctx, 470, 66, 0.7, 0.9);
    },
  },
];

// ---------------------------------------------------------------- level 2: Senja di Kolam Koi (10)

const LEVEL_2 = [
  {
    id: 'koi-hitam',
    x: 220, y: 320, r: 32,
    label: 'Koi merah jadi hitam',
    draw(ctx, mode) {
      if (mode === 'base') drawKoi(ctx, 220, 320, -0.3, 28, '#e8503a', '#ffffff');
      else drawKoi(ctx, 220, 320, -0.3, 28, '#2b2b33', '#e8503a');
    },
  },
  {
    id: 'balok-torii',
    x: 300, y: 110, r: 28,
    label: 'Balok torii berubah emas',
    draw(ctx, mode) {
      ctx.fillStyle = mode === 'base' ? '#8c2f2f' : '#d4a017';
      ctx.fillRect(258, 104, 84, 12);
    },
  },
  {
    id: 'bulan-sabit',
    x: 520, y: 62, r: 26,
    label: 'Bulan jadi sabit',
    draw(ctx, mode) {
      circle(ctx, 520, 62, 18, '#fff3c4');
      if (mode === 'variant') circle(ctx, 528, 58, 15, '#e8736b');
    },
  },
  {
    id: 'lampion-kertas',
    x: 120, y: 150, r: 22,
    label: 'Lampion kertas hilang',
    draw(ctx, mode) {
      if (mode === 'base') drawPaperLantern(ctx, 120, 150, 16, '#e4572e', true);
    },
  },
  {
    id: 'alang-tambahan',
    x: 566, y: 300, r: 20,
    label: 'Alang-alang tambahan',
    draw(ctx, mode) {
      if (mode === 'variant') {
        ctx.strokeStyle = '#3f7a4e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(566, 300);
        ctx.quadraticCurveTo(572, 272, 562, 246);
        ctx.stroke();
        ellipse(ctx, 562, 242, 4, 10, '#7a5a3a');
      }
    },
  },
  {
    id: 'kucing-pagar',
    x: 480, y: 222, r: 26,
    label: 'Kucing di pagar hilang',
    draw(ctx, mode) {
      if (mode === 'base') {
        ctx.fillStyle = '#3a3a3a';
        ellipse(ctx, 480, 214, 16, 9, '#3a3a3a');
        circle(ctx, 492, 206, 7, '#3a3a3a');
        ctx.beginPath();
        ctx.moveTo(488, 200);
        ctx.lineTo(490, 192);
        ctx.lineTo(493, 200);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(494, 200);
        ctx.lineTo(497, 193);
        ctx.lineTo(499, 201);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(464, 212);
        ctx.quadraticCurveTo(452, 200, 458, 192);
        ctx.stroke();
        ctx.strokeStyle = '#3a3a3a';
        ctx.lineWidth = 3;
      }
    },
  },
  {
    id: 'teratai-putih',
    x: 180, y: 390, r: 20,
    label: 'Bunga teratai jadi merah muda',
    draw(ctx, mode) {
      drawLilyPad(ctx, 180, 390, 22, mode === 'base' ? '#ffffff' : '#f78fb8');
    },
  },
  {
    id: 'riak-koi',
    x: 350, y: 340, r: 30,
    label: 'Riak air di sekitar koi hilang',
    draw(ctx, mode) {
      if (mode === 'base') drawRipples(ctx, 350, 340, 42, 0.8);
    },
  },
  {
    id: 'bintang-tambahan',
    x: 80, y: 60, r: 16,
    label: 'Bintang tambahan',
    draw(ctx, mode) {
      if (mode === 'variant') drawStar(ctx, 80, 60, 10, '#fff7d6');
    },
  },
  {
    id: 'koi-berbalik',
    x: 400, y: 300, r: 30,
    label: 'Koi berbalik arah',
    draw(ctx, mode) {
      if (mode === 'base') drawKoi(ctx, 400, 300, 0.5, 26, '#ffffff', '#ff7f2a');
      else drawKoi(ctx, 400, 300, Math.PI - 0.5, 26, '#ffffff', '#ff7f2a');
    },
  },
];

// ---------------------------------------------------------------- level 3: Malam Festival Lampion (12)

const LEVEL_3 = [
  {
    id: 'lampion-biru',
    x: 150, y: 120, r: 28,
    label: 'Lampion besar jadi biru',
    draw(ctx, mode) {
      drawPaperLantern(ctx, 150, 120, 22, mode === 'base' ? '#e4572e' : '#3a6fd8', true);
    },
  },
  {
    id: 'kembang-api',
    x: 480, y: 80, r: 30,
    label: 'Kembang api hilang',
    draw(ctx, mode) {
      if (mode === 'base') {
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ctx.strokeStyle = i % 2 === 0 ? '#ffd76a' : '#ff8fb8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(480 + Math.cos(a) * 8, 80 + Math.sin(a) * 8);
          ctx.lineTo(480 + Math.cos(a) * 26, 80 + Math.sin(a) * 26);
          ctx.stroke();
        }
        circle(ctx, 480, 80, 5, '#fff3c4');
      }
    },
  },
  {
    id: 'bulan-besar',
    x: 90, y: 70, r: 26,
    label: 'Bulan membesar',
    draw(ctx, mode) {
      const r = mode === 'base' ? 16 : 26;
      const glow = ctx.createRadialGradient(90, 70, 2, 90, 70, r * 2.2);
      glow.addColorStop(0, 'rgba(255, 243, 196, 0.7)');
      glow.addColorStop(1, 'rgba(255, 243, 196, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(90, 70, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      circle(ctx, 90, 70, r, '#fff3c4');
      circle(ctx, 84, 64, r * 0.18, '#e8d9a0');
      circle(ctx, 96, 76, r * 0.14, '#e8d9a0');
    },
  },
  {
    id: 'koi-tambahan',
    x: 300, y: 360, r: 30,
    label: 'Koi tambahan',
    draw(ctx, mode) {
      if (mode === 'variant') drawKoi(ctx, 300, 360, 0.15, 26, '#ffb347', '#ffffff');
    },
  },
  {
    id: 'bendera-warung',
    x: 250, y: 180, r: 22,
    label: 'Bendera warung hilang',
    draw(ctx, mode) {
      if (mode === 'base') {
        ctx.strokeStyle = '#f2e3c6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(250, 200);
        ctx.lineTo(250, 168);
        ctx.stroke();
        ctx.fillStyle = '#f2b705';
        ctx.beginPath();
        ctx.moveTo(250, 168);
        ctx.lineTo(272, 174);
        ctx.lineTo(250, 182);
        ctx.closePath();
        ctx.fill();
      }
    },
  },
  {
    id: 'teratai-bersinar',
    x: 420, y: 380, r: 22,
    label: 'Teratai bersinar',
    draw(ctx, mode) {
      if (mode === 'variant') {
        const glow = ctx.createRadialGradient(420, 380, 2, 420, 380, 34);
        glow.addColorStop(0, 'rgba(190, 240, 255, 0.8)');
        glow.addColorStop(1, 'rgba(190, 240, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(420, 380, 34, 0, Math.PI * 2);
        ctx.fill();
      }
      drawLilyPad(ctx, 420, 380, 22, mode === 'variant' ? '#bfefff' : '#f7a8c4');
    },
  },
  {
    id: 'bintang-jatuh',
    x: 350, y: 50, r: 24,
    label: 'Bintang jatuh hilang',
    draw(ctx, mode) {
      if (mode === 'base') {
        ctx.strokeStyle = '#fff7d6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(330, 62);
        ctx.lineTo(368, 38);
        ctx.stroke();
        drawStar(ctx, 370, 37, 7, '#fff7d6');
      }
    },
  },
  {
    id: 'lampion-rantai',
    x: 380, y: 140, r: 20,
    label: 'Lampion di tali hilang',
    draw(ctx, mode) {
      if (mode === 'base') drawPaperLantern(ctx, 380, 140, 14, '#e4572e', true);
    },
  },
  {
    id: 'pantulan-bulan',
    x: 90, y: 400, r: 24,
    label: 'Pantulan bulan hilang',
    draw(ctx, mode) {
      if (mode === 'base') {
        ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.ellipse(90, 392 + i * 9, 16 - i * 2, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  {
    id: 'katak-teratai',
    x: 500, y: 390, r: 22,
    label: 'Katak di teratai hilang',
    draw(ctx, mode) {
      if (mode === 'base') {
        circle(ctx, 500, 388, 11, '#57a773');
        circle(ctx, 493, 379, 5, '#57a773');
        circle(ctx, 507, 379, 5, '#57a773');
        circle(ctx, 491, 378, 2, '#1d2b3a');
        circle(ctx, 509, 378, 2, '#1d2b3a');
      }
    },
  },
  {
    id: 'jendela-pagoda',
    x: 550, y: 210, r: 20,
    label: 'Jendela pagoda padam',
    draw(ctx, mode) {
      ctx.fillStyle = mode === 'base' ? '#ffd76a' : '#1a2c4e';
      ctx.fillRect(542, 202, 16, 16);
    },
  },
  {
    id: 'kelopak-jatuh',
    x: 200, y: 250, r: 16,
    label: 'Kelopak jatuh hilang',
    draw(ctx, mode) {
      if (mode === 'base') drawBlossom(ctx, 200, 250, 9, '#f9a8c0');
    },
  },
];

/** All levels' differences, indexed by level. */
export const DIFFERENCES = [LEVEL_1, LEVEL_2, LEVEL_3];

/** The differences of one level. */
export function differencesFor(levelIndex) {
  return DIFFERENCES[levelIndex] ?? [];
}

/**
 * Paints one panel of a level: the static background, then every difference
 * in its 'base' (left panel) or 'variant' (right panel) state, then the koi
 * that never change, so the pond always feels alive.
 */
export function drawPanel(ctx, levelIndex, mode, drawSceneBackground) {
  drawSceneBackground(ctx, levelIndex);
  for (const diff of differencesFor(levelIndex)) diff.draw(ctx, mode);
  // Resident koi that are the same in both panels.
  if (levelIndex === 0) {
    drawKoi(ctx, 90, 340, 0.1, 24, '#ffffff', '#ff7f2a');
    drawKoi(ctx, 480, 400, Math.PI + 0.2, 22, '#ff7f2a', '#2b2b33');
  } else if (levelIndex === 1) {
    drawKoi(ctx, 90, 350, 0.2, 24, '#ffb347', '#ffffff');
    drawKoi(ctx, 500, 390, Math.PI - 0.1, 22, '#ffffff', '#e8503a');
  } else {
    drawKoi(ctx, 120, 350, 0.2, 24, '#ffffff', '#ff7f2a');
    drawKoi(ctx, 480, 330, Math.PI + 0.3, 22, '#ff7f2a', '#ffffff');
  }
}
