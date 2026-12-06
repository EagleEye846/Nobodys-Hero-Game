import { SCREEN_WIDTH as W } from '../config.js';
import { vistaHash as hash } from '../engine/noise.js';

// (draft, 22 November 2026) Battle backgrounds for chapter 6's buried woods
// and fields (area `ashwoods`). `ashwoods_farm` is the Barrow Tortoise's
// (src/data/enemies/barrow_tortoise.js): the farmyard of the farmhouse buried
// to its roof. The yard is the top of the ash now. On the left the roof comes
// up out of it, slates under a crust of ash, the stone chimney standing cold
// with its pot, a tin cockerel on the ridge that no wind turns; posts of the
// yard fence poking up in a line; beyond, the grey meadow running off to a
// burnt wood, and in the grey, a few flowers pushing through. Ash comes down
// slowly the whole time. It draws the stage from y = 0 down to `height`; the
// battle panel covers the rest. Scenery that never moves is drawn once.

const HORIZON = 72;

const rect = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
function line(ctx, color, x0, y0, x1, y1, t = 1) {
  ctx.fillStyle = color;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - (t - 1) / 2), Math.round(y0 + ((y1 - y0) * i) / n), t, 1);
}
function poly(ctx, color, pts) {
  ctx.fillStyle = color;
  const ys = pts.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) ctx.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1);
  }
}
function oval(ctx, color, cx, cy, rx, ry) {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
    ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
  }
}
const SOFT = new Map();
function soft(ctx, rgb, strength, x, y, w, h) {
  if (strength <= 0) return;
  if (!SOFT.has(rgb)) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const c = canvas.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rgb}, 1)`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    SOFT.set(rgb, canvas);
  }
  const before = ctx.globalAlpha;
  ctx.globalAlpha = before * Math.min(1, strength);
  ctx.drawImage(SOFT.get(rgb), x, y, w, h);
  ctx.globalAlpha = before;
}
const CACHED = new Map();
function cached(key, height, draw) {
  const id = `${key}:${height}`;
  if (!CACHED.has(id)) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = height;
    draw(canvas.getContext('2d'));
    CACHED.set(id, canvas);
  }
  return CACHED.get(id);
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// A colour from a list, stepped with a 4x4 dither so bands blend like old pixel art.
function stepped(cols, t, x, y) {
  const f = Math.min(0.9999, Math.max(0, t)) * (cols.length - 1);
  const i = Math.floor(f);
  return f - i > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? cols[Math.min(cols.length - 1, i + 1)] : cols[i];
}

const SKY = ['#1d1a1b', '#252122', '#2e2928', '#38312f', '#433a36', '#50453e', '#5e5047', '#6c5c50', '#7a6857', '#88745f'];
const GROUND = ['#a7a197', '#9f998f', '#979187', '#8e887f', '#858077', '#7c776f', '#736e67'];
// Slate, ash on slate, the chimney's stone.
const SLATE = ['#2c2f36', '#363a42', '#41454d'];
const STONE = ['#4c4642', '#5c5550', '#6e6660'];

// A burnt tree for the far wood: a trunk and a few bare limbs.
function farTree(c, x, base, h, seed) {
  line(c, '#221d1d', x, base, x + (hash(seed) - 0.5) * 2, base - h, 1);
  for (let i = 0; i < 3; i++) {
    const y = base - h * (0.45 + i * 0.18);
    const side = i % 2 ? 1 : -1;
    line(c, '#221d1d', x, y, x + side * (2 + hash(seed + i) * 3), y - 2 - hash(seed + i + 5) * 2, 1);
  }
}

function scenery(height) {
  return cached('aw_farm', height, (c) => {
    // The sky, smoky, warmer toward the ground.
    for (let y = 0; y < HORIZON + 2; y++) {
      for (let x = 0; x < W; x++) {
        const n = hash(Math.floor(x / 23) * 7 + Math.floor(y / 6) * 131) * 0.12;
        c.fillStyle = stepped(SKY, y / HORIZON + n - 0.06, x, y);
        c.fillRect(x, y, 1, 1);
      }
    }
    // The far wood, burnt, along the end of the meadow.
    const ridge = [];
    for (let x = 0; x <= W; x += 6) ridge.push([x, HORIZON - 3 - Math.round(Math.sin(x * 0.04) * 2 + hash(x + 9) * 2)]);
    poly(c, '#2c2627', [[0, HORIZON + 2], ...ridge, [W, HORIZON + 2]]);
    for (let i = 0; i < 34; i++) {
      const x = hash(i + 7100) * W;
      farTree(c, x, HORIZON - 2, 5 + hash(i + 7110) * 9, i + 7120);
    }
    // The meadow: grey ash lying flat to the wood, paler near.
    const span = height - HORIZON;
    for (let y = HORIZON; y < height; y++) {
      for (let x = 0; x < W; x++) {
        c.fillStyle = stepped(GROUND, 1 - (y - HORIZON) / span + (hash(x * 3 + y * 977) - 0.5) * 0.05, x, y);
        c.fillRect(x, y, 1, 1);
      }
    }
    // Long low drifts, a pale crest and a shadow under each.
    for (let i = 0; i < 22; i++) {
      const y = HORIZON + 4 + Math.pow(hash(i + 7200), 1.5) * (span - 8);
      const near = (y - HORIZON) / span;
      const x = hash(i + 7210) * W;
      const w = 16 + near * 60 + hash(i + 7220) * 26;
      rect(c, '#b9b3a8', x - w / 2, y, w, 1);
      rect(c, '#7f7970', x - w / 2 + 3, y + 1, w - 6, 1);
    }
    // Flowers coming up through the grey: little points of colour, more far off.
    const FLOWER = ['#e8d36a', '#9db4e8', '#f2ece0', '#e38fa6', '#f09a28'];
    for (let i = 0; i < 46; i++) {
      const y = HORIZON + 3 + Math.pow(hash(i + 7300), 1.8) * (span * 0.7);
      const x = hash(i + 7310) * W;
      if (x < 112 && y > HORIZON + 10) continue;
      rect(c, '#4e6a32', x, y, 1, 1 + (y - HORIZON > 20 ? 1 : 0));
      rect(c, FLOWER[i % FLOWER.length], x, y - 1, 1, 1);
    }
    // The fence round the yard, buried: post tops in a line running off, a rail showing here and there.
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      const x = 128 + k * 170;
      const y = HORIZON + 14 + k * 4;
      const h = 3 + Math.round(k * 2);
      rect(c, '#3a3431', x, y - h, 2, h);
      rect(c, '#55504a', x, y - h, 1, 1);
      rect(c, '#b9b3a8', x - 1, y, 4, 1);
      if (i % 3 === 1) line(c, '#3a3431', x + 2, y - h + 1, x + 19, y - h + 2, 1);
    }

    // --- The farmhouse roof, coming up out of the ash on the left. ---
    // The gable end: a triangle of stone, the ridge running back, slates down the near slope into the ash.
    const ridgeY = 50;
    const eaveY = 104;
    // The far slope, seen over the ridge.
    poly(c, SLATE[0], [[0, ridgeY + 2], [104, ridgeY - 6], [112, ridgeY - 2], [8, ridgeY + 8]]);
    // The near slope.
    poly(c, SLATE[1], [[0, ridgeY + 6], [108, ridgeY - 3], [124, eaveY], [0, eaveY + 10]]);
    // Rows of slates, staggered, and the odd one slipped.
    for (let r = 0; r < 14; r++) {
      const k = r / 13;
      const yL = ridgeY + 9 + k * (eaveY + 6 - ridgeY - 9);
      const yR = ridgeY - 1 + k * (eaveY - ridgeY + 1);
      const xR = 108 + k * 16;
      line(c, SLATE[0], 0, yL, xR, yR, 1);
      for (let x = (r % 2) * 4; x < xR; x += 8) {
        const y = yL + (yR - yL) * (x / xR);
        rect(c, SLATE[0], x, y - 3, 1, 3);
        if (hash(r * 31 + x) < 0.07) rect(c, '#1c1e22', x + 1, y - 3, 5, 3);
        else if (hash(r * 17 + x) < 0.2) rect(c, SLATE[2], x + 1, y - 3, 4, 1);
      }
    }
    // The ridge tiles.
    line(c, '#22252a', 0, ridgeY + 5, 108, ridgeY - 4, 2);
    line(c, SLATE[2], 0, ridgeY + 4, 108, ridgeY - 5, 1);
    // Ash lying on the roof in drifts, thick along the ridge and in the hollows.
    for (let i = 0; i < 40; i++) {
      const k = hash(i + 7400);
      const x = hash(i + 7410) * 110;
      const y = ridgeY + 6 - x * 0.08 + k * (eaveY - ridgeY - 4) * (0.4 + x / 220);
      const w = 4 + hash(i + 7420) * 12;
      rect(c, '#9e988e', x, y, w, 1);
      rect(c, '#c4beb3', x + 1, y - 1, w - 2, 1);
    }
    line(c, '#c9c3b8', 0, ridgeY + 3, 108, ridgeY - 6, 1);
    // The ash it's buried in, heaped against the eaves.
    poly(c, GROUND[1], [[0, eaveY + 6], [40, eaveY - 2], [90, eaveY - 4], [128, eaveY + 2], [140, eaveY + 14], [0, eaveY + 26]]);
    line(c, '#bdb7ac', 0, eaveY + 5, 40, eaveY - 3, 1);
    line(c, '#bdb7ac', 40, eaveY - 3, 90, eaveY - 5, 1);
    line(c, '#bdb7ac', 90, eaveY - 5, 128, eaveY + 1, 1);
    // A dormer window in the slope, its glass gone dark.
    poly(c, SLATE[2], [[44, 76], [52, 68], [60, 76]]);
    rect(c, '#4c4642', 45, 76, 14, 10);
    rect(c, '#141214', 47, 78, 10, 7);
    rect(c, '#4c4642', 51, 78, 1, 7);
    rect(c, '#4c4642', 47, 81, 10, 1);
    rect(c, '#c4beb3', 44, 75, 16, 1);
    // The chimney: stone, a little lean, its pot, cold.
    const cx = 78;
    poly(c, STONE[0], [[cx, 52], [cx + 13, 50], [cx + 13, 22], [cx + 1, 23]]);
    for (let y = 25; y < 51; y += 4) for (let x = cx + ((y / 4) % 2) * 3; x < cx + 12; x += 6) rect(c, STONE[2], x + 1, y, 4, 1);
    rect(c, STONE[1], cx + 1, 23, 2, 28);
    rect(c, '#3a3431', cx - 1, 20, 16, 3);
    rect(c, '#6e6660', cx - 1, 20, 16, 1);
    // The pot, cracked, and ash in its mouth.
    rect(c, '#6a3a26', cx + 4, 13, 5, 7);
    rect(c, '#8a4e32', cx + 4, 13, 1, 7);
    rect(c, '#2a1a14', cx + 7, 15, 1, 3);
    rect(c, '#c4beb3', cx + 3, 12, 7, 1);
    rect(c, '#c4beb3', cx - 1, 19, 16, 1);
    // The tin cockerel on the ridge end, on its rod.
    line(c, '#22252a', 104, ridgeY - 6, 104, ridgeY - 22, 1);
    rect(c, '#22252a', 101, ridgeY - 14, 7, 1);
    poly(c, '#3a3a3e', [[100, ridgeY - 22], [104, ridgeY - 28], [107, ridgeY - 26], [109, ridgeY - 22], [106, ridgeY - 19], [101, ridgeY - 19]]);
    rect(c, '#5e5a5c', 104, ridgeY - 27, 2, 1);
    rect(c, '#a8401a', 106, ridgeY - 28, 1, 2);

    // The yard in front: a water trough half sunk, a dropped hay rake, a stump.
    poly(c, '#4c4440', [[18, 140], [52, 136], [54, 142], [20, 147]]);
    rect(c, '#2a2422', 22, 139, 28, 2);
    rect(c, '#b9b3a8', 18, 136, 34, 1);
    line(c, '#4a3a2c', 66, 150, 104, 142, 1);
    for (let i = 0; i < 6; i++) line(c, '#4a3a2c', 98 + i, 141 + i * 0.2, 99 + i, 144, 1);
    rect(c, '#2a2422', 140, 128, 5, 5);
    rect(c, '#b9b3a8', 139, 127, 7, 1);
  });
}

// Ash coming down slowly, two shades.
function ashFall(ctx, time, height) {
  for (let k = 0; k < 2; k++) {
    ctx.fillStyle = k ? '#958f86' : '#cec8bd';
    ctx.beginPath();
    for (let i = k; i < 64; i += 2) {
      const sp = 9 * (0.55 + hash(i + 7600) * 0.9);
      const y = ((hash(i + 7601) * height + time * sp) % (height + 6)) - 3;
      let x = (hash(i + 7602) * (W + 40) + time * 4 * (0.6 + hash(i + 7603)) + Math.sin(time * 0.7 + i) * 4) % (W + 40);
      if (x < 0) x += W + 40;
      x -= 20;
      const big = hash(i + 7604) < 0.25;
      ctx.rect(Math.round(x), Math.round(y), big ? 2 : 1, big ? 2 : 1);
    }
    ctx.fill();
  }
}

function drawFarm(ctx, time, height) {
  ctx.drawImage(scenery(height), 0, 0);
  // A pale sun behind the smoke, and smoke banks drifting.
  soft(ctx, '230, 205, 160', 0.22, 196, 2, 54, 40);
  for (let i = 0; i < 5; i++) {
    const x = ((i * 83 + time * (3 + i)) % (W + 120)) - 60;
    soft(ctx, '40, 34, 32', 0.35, x, 4 + i * 7, 90, 22);
  }
  // No smoke from the cold chimney: only the ash, coming down.
  ashFall(ctx, time, height);
  // Dusk at the edges.
  soft(ctx, '12, 10, 10', 0.5, -110, -40, 200, height + 80);
  soft(ctx, '12, 10, 10', 0.35, W - 80, -40, 200, height + 80);
}

export const ASHWOODS_BACKDROPS = {
  // The Barrow Tortoise's (`backdrop: 'ashwoods_farm'`): the farmyard of the buried farmhouse.
  ashwoods_farm: drawFarm,
};
