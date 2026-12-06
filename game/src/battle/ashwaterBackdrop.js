import { SCREEN_WIDTH as W } from '../config.js';

// (draft, 24 Nov 2026) The battle background for chapter 6's Ashwater (`battleArea: 'ashroad_river'`, rooms rv_*):
// the grey river valley. A low smoky sky, the valley sides far off, the river across the stage, wide and slow,
// grey skins sliding along it, dead willows leaning over at either side, and ash coming down. The middle of the
// stage, where the box opens, stays plain and dark so the bullets read. Drawn from y = 0 down to `height`;
// what never moves is drawn once onto its own canvas.

const rect = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const SKY = ['#1a1817', '#201d1c', '#262321', '#2c2826', '#332e2b', '#3a3430', '#423b36'];
const RIVER = ['#3a3733', '#403c38', '#46423d', '#4c4842', '#524e48'];
const HORIZON = 64;
let cache = null;

function still(height) {
  if (cache && cache.height === height) return cache.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  // Sky, in bands, with smoke smudges.
  for (let y = 0; y < HORIZON; y++) rect(ctx, SKY[Math.min(SKY.length - 1, Math.floor((y / HORIZON) * SKY.length))], 0, y, W, 1);
  for (let i = 0; i < 18; i++) rect(ctx, 'rgba(70, 62, 58, 0.25)', hash(i) * W, 8 + hash(i + 50) * 40, 30 + hash(i + 9) * 50, 3);
  // The valley sides: two ridges, far and near.
  for (let x = 0; x < W; x++) {
    const far = HORIZON - 14 - Math.sin(x * 0.02) * 6 - Math.sin(x * 0.057 + 1) * 3;
    rect(ctx, '#2e2a28', x, far, 1, HORIZON - far);
    const near = HORIZON - 6 - Math.abs(x - W / 2) * 0.09 - Math.sin(x * 0.041 + 2) * 3;
    rect(ctx, '#3a3532', x, near, 1, HORIZON - near + 1);
  }
  // The river from the horizon down, getting wider toward you, banks of shingle each side.
  for (let y = HORIZON; y < height; y++) {
    const d = (y - HORIZON) / Math.max(1, height - HORIZON);
    const half = 40 + d * W * 0.55;
    rect(ctx, '#5a5650', 0, y, W, 1);
    rect(ctx, RIVER[Math.min(RIVER.length - 1, Math.floor(d * RIVER.length))], W / 2 - half, y, half * 2, 1);
    // pebbles on the banks
    if (hash(y) < 0.5) rect(ctx, '#6e6964', hash(y * 3) * (W / 2 - half), y, 2, 1);
    if (hash(y + 7) < 0.5) rect(ctx, '#6e6964', W / 2 + half + hash(y * 5) * (W / 2 - half), y, 2, 1);
  }
  // Dead willows leaning in over the water at both sides.
  const willow = (x0, lean) => {
    for (let i = 0; i < 70; i++) {
      const x = x0 + lean * i * 0.55;
      const y = height - i * 1.4;
      rect(ctx, '#151211', x - 4, y, 8, 2);
    }
    const hx = x0 + lean * 70 * 0.55;
    const hy = height - 98;
    for (let k = 0; k < 12; k++) {
      const sx = hx - 18 + k * 3;
      const len = 14 + hash(k + x0) * 30;
      for (let j = 0; j < len; j++) rect(ctx, '#1e1a18', sx + Math.sin(j * 0.2 + k) * 1.5, hy + j, 1, 1);
    }
  };
  willow(14, 1);
  willow(W - 14, -1);
  cache = { height, canvas };
  return canvas;
}

export function drawRiver(ctx, time, height) {
  ctx.drawImage(still(height), 0, 0);
  // Grey skins sliding down the river toward you, slow.
  for (let i = 0; i < 40; i++) {
    const k = (hash(i) + time * 0.05 * (0.6 + hash(i + 3))) % 1;
    const y = HORIZON + k * (height - HORIZON);
    const d = (y - HORIZON) / Math.max(1, height - HORIZON);
    const half = 40 + d * W * 0.55;
    const x = W / 2 + (hash(i + 11) - 0.5) * half * 1.8;
    rect(ctx, d > 0.5 ? '#6c675f' : '#5a5650', x, y, 2 + d * 6, 1);
  }
  // Ash coming down, slowly.
  for (let i = 0; i < 50; i++) {
    const x = (hash(i + 100) * W + Math.sin(time * 0.6 + i) * 6 + time * 4) % W;
    const y = (hash(i + 200) * height + time * (6 + hash(i) * 6)) % height;
    rect(ctx, i % 3 ? '#a49c92' : '#d6d0c6', x, y, 1, 1);
  }
}
