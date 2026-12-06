import { SCREEN_WIDTH as W } from '../config.js';

// (draft, 24 November 2026) The fire square of Cinderford (`backdrop:
// 'cinderford_square'`, src/data/enemies/cinderford_engine.js), by the east
// gate: the land's old market town, still standing, black stone, every roof
// gone and every window empty, so the sky shows through the house fronts.
// Shop signs still hang over the doors on their iron brackets. The town
// clock on its tower stopped at ten to four. The light is a low, ashy late
// afternoon, amber through the smoke that never quite cleared. Across the
// cobbles the engine's hoses are still laid out, running off toward fires
// that went out a hundred years ago. Ash comes down slowly. The middle of the
// stage, where the box opens, is kept plain and dark so bullets read.
// Scenery that never moves is drawn once.

let still = null;
let stillH = 0;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function paint(height) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = height;
  const ctx = c.getContext('2d');
  const rect = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const HORIZON = 96;
  // The sky: smoke, lit amber low down by a sun you can't see.
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, '#1e1a1c');
  g.addColorStop(0.55, '#3a2e2a');
  g.addColorStop(1, '#6a4a34');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HORIZON);
  // Smoke banks across it.
  for (let i = 0; i < 9; i++) {
    const y = 8 + i * 9 + hash(i) * 6;
    rect(`rgba(${30 + i * 4}, ${26 + i * 3}, ${26 + i * 2}, 0.35)`, 0, y, W, 3 + hash(i + 9) * 3);
  }
  // The town: house fronts of black stone with no roofs, their gables ragged,
  // window holes showing the sky behind. Far row first, then near.
  const skyAt = (y) => (y < HORIZON * 0.6 ? '#3a2e2a' : '#5e4232');
  const house = (x, w, top, base, stone, edge, seed) => {
    // The front, with a broken gable (or a flat parapet).
    ctx.fillStyle = stone;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x, top + 6);
    if (hash(seed) < 0.6) {
      const mid = x + w / 2;
      ctx.lineTo(mid - 4, top + 1);
      ctx.lineTo(mid - 1, top + 3 + hash(seed + 1) * 3);
      ctx.lineTo(mid + 2, top - 1);
      ctx.lineTo(mid + 5, top + 4);
    } else {
      for (let k = 0; k <= w; k += 4) ctx.lineTo(x + k, top + 4 + (k / 4) % 2 * 2 + hash(seed + k) * 2);
    }
    ctx.lineTo(x + w, top + 6);
    ctx.lineTo(x + w, base);
    ctx.closePath();
    ctx.fill();
    rect(edge, x, top + 6, 1, base - top - 6);
    // Windows: empty holes with the sky in them, two or three rows.
    for (let row = 0; row < 3; row++) {
      const wy = top + 12 + row * 12;
      if (wy + 7 > base - 10) break;
      for (let wx = x + 4; wx + 4 < x + w - 2; wx += 9) {
        rect('#0a0808', wx - 1, wy - 1, 6, 9);
        rect(skyAt(wy), wx, wy, 4, 7);
        // A broken sill, a scorch above.
        rect('#1a1414', wx, wy - 3, 4, 2);
      }
    }
    // A door, dark.
    rect('#0a0808', x + w / 2 - 3, base - 10, 6, 10);
  };
  // The far row (smaller, greyer).
  let x = -6;
  for (let i = 0; i < 9; i++) {
    const w = 26 + Math.round(hash(i + 40) * 14);
    house(x, w, 44 + Math.round(hash(i + 50) * 10), HORIZON, '#1e1a1a', '#2c2624', i + 60);
    x += w + 2;
  }
  // The clock tower of the market cross, left of middle: stopped at ten to four.
  const tx = 70;
  rect('#141010', tx, 16, 22, HORIZON - 16);
  rect('#221c1a', tx + 1, 16, 2, HORIZON - 16);
  ctx.fillStyle = '#141010';
  ctx.beginPath();
  ctx.moveTo(tx - 2, 18);
  ctx.lineTo(tx + 11, 4);
  ctx.lineTo(tx + 24, 18);
  ctx.closePath();
  ctx.fill();
  // (Its spire's slates are gone too: the ribs show against the sky.)
  for (let k = 0; k < 4; k++) rect(skyAt(10), tx + 4 + k * 4, 12 - (k % 2) * 2, 1, 5);
  const cx = tx + 11;
  const cy = 30;
  ctx.fillStyle = '#c8bca4';
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2220';
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    rect('#2a2220', cx + Math.sin(a) * 5.5 - 0.5, cy - Math.cos(a) * 5.5 - 0.5, 1, 1);
  }
  // Ten to four: the hour hand just short of four, the minute hand on the ten.
  const hand = (a, len) => {
    for (let d = 0; d <= len; d += 0.5) rect('#1a1414', cx + Math.sin(a) * d - 0.5, cy - Math.cos(a) * d - 0.5, 1, 1);
  };
  hand(((3 + 50 / 60) / 12) * Math.PI * 2, 3.5);
  hand((50 / 60) * Math.PI * 2, 5.5);
  ctx.strokeStyle = '#0a0808';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
  ctx.stroke();
  // The near row, darker and taller, at the edges (the middle kept clear).
  for (const [hx, hw, top, seed] of [[-4, 40, 30, 80], [36, 30, 38, 81], [232, 34, 34, 82], [266, 58, 26, 83]]) {
    house(hx, hw, top, HORIZON + 4, '#100c0c', '#241c1a', seed);
  }
  // Shop signs on iron brackets over the near doors.
  for (const [sx, sy, col] of [[30, 64, '#5a3a22'], [244, 62, '#4a3a2a'], [300, 58, '#3e2e24']]) {
    rect('#0a0808', sx - 6, sy - 6, 12, 1);
    rect('#0a0808', sx - 6, sy - 6, 1, 3);
    rect('#0a0808', sx - 4, sy - 5, 1, 3);
    rect('#0a0808', sx + 3, sy - 5, 1, 3);
    rect(col, sx - 6, sy - 3, 12, 7);
    rect('#8a6a3a', sx - 5, sy - 1, 10, 1);
  }
  // The cobbles of the square.
  const ground = ctx.createLinearGradient(0, HORIZON, 0, height);
  ground.addColorStop(0, '#2a2422');
  ground.addColorStop(1, '#141010');
  ctx.fillStyle = ground;
  ctx.fillRect(0, HORIZON, W, height - HORIZON);
  for (let row = 0; HORIZON + 2 + row * 4 < height; row++) {
    const y = HORIZON + 2 + row * (3 + row * 0.25);
    const step = 6 + row * 1.2;
    for (let cxx = (row % 2) * step * 0.5; cxx < W; cxx += step) {
      rect(hash(row * 31 + cxx) < 0.5 ? '#36302c' : '#221c1a', cxx, y, step - 1.5, 1);
    }
  }
  // Ash lying in drifts along the house fronts.
  for (let i = 0; i < 60; i++) {
    const ax = hash(i + 200) * W;
    rect(hash(i + 210) < 0.5 ? '#8b8782' : '#5c5854', ax, HORIZON + 2 + hash(i + 220) * 4, 2 + hash(i + 230) * 4, 1);
  }
  // The hoses, laid out across the cobbles from the right (where the engine
  // stands), running off left toward fires that went out long ago.
  const hose = (pts, col, hi) => {
    for (let s = 0; s + 1 < pts.length; s++) {
      const [x0, y0] = pts[s];
      const [x1, y1] = pts[s + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t + Math.sin((x0 + (x1 - x0) * t) * 0.09) * 1.5;
        rect('#0a0808', px, py - 1, 2, 4);
        rect(col, px, py, 2, 2);
        if (k % 5 === 0) rect(hi, px, py, 1, 1);
      }
    }
  };
  hose([[W, 132], [260, 128], [210, 140], [140, 146], [80, 140], [30, 150], [-4, 148]], '#6e6046', '#988462');
  hose([[W, 112], [282, 108], [248, 104], [214, 106]], '#5e5240', '#887656');
  hose([[0, 118], [26, 116], [54, 122], [96, 120]], '#5e5240', '#887656');
  // A leather bucket on its side, and a dropped helmet's brass comb.
  rect('#0a0808', 40, 126, 9, 6);
  rect('#4a2e1e', 41, 127, 7, 4);
  rect('#6a4a2a', 41, 127, 7, 1);
  rect('#0a0808', 282, 146, 8, 4);
  rect('#86602a', 283, 146, 6, 2);
  rect('#c09040', 284, 146, 3, 1);
  // The middle kept dark, so bullets read.
  const mid = ctx.createRadialGradient(160, height * 0.52, 12, 160, height * 0.52, 86);
  mid.addColorStop(0, 'rgba(8, 6, 6, 0.7)');
  mid.addColorStop(1, 'rgba(8, 6, 6, 0)');
  ctx.fillStyle = mid;
  ctx.fillRect(0, 0, W, height);
  return c;
}

const ASH = Array.from({ length: 34 }, (_, i) => ({ x: hash(i + 700) * W, off: hash(i + 710), speed: 5 + hash(i + 720) * 7, sway: hash(i + 730) * 6.28 }));

function drawSquare(ctx, time, height) {
  if (!still || stillH !== height) { still = paint(height); stillH = height; }
  ctx.drawImage(still, 0, 0);
  // The low amber light, breathing a little through the smoke.
  const k = 0.5 + 0.5 * Math.sin(time * 0.4);
  ctx.fillStyle = `rgba(140, 90, 50, ${(0.05 + 0.03 * k).toFixed(3)})`;
  ctx.fillRect(0, 60, W, 40);
  for (const a of ASH) {
    const y = (((time * a.speed) / height + a.off) % 1) * height;
    const x = a.x + Math.sin(time * 0.7 + a.sway) * 6;
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = a.off < 0.3 ? '#b9b4ac' : '#8b8782';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ctx.globalAlpha = 1;
}

export const CINDERFORD_BACKDROPS = {
  cinderford_square: drawSquare,
};
