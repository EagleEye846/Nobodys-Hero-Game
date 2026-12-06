import { SCREEN_WIDTH as W } from '../config.js';
import { vistaHash as hash } from '../engine/noise.js';
// (draft, 24 Nov 2026) The Ashwater's grey river (ashwaterBackdrop.js).
import { drawRiver } from './ashwaterBackdrop.js';

// Battle backgrounds for Chapter 6's Ash Road (see BACKDROPS in backdrops.js),
// picked by the room's `area` (`ashroad`): a wide grey plain under a smoky
// sky, ash lying on it like snow, the old road running off toward the buried
// town, burnt black trees, and far off the ground still smouldering, an orange
// glow along the horizon and cracks that breathe in the near ground. Ash falls
// slowly the whole time and embers rise out of the cracks. `ashroad_gate` is
// the same road at the town gate, with the burnt farmhouse the Lum stood in
// (src/data/enemies/the_lum.js) and the roofs of the buried town showing over
// the ash. Each draws the stage from y = 0 down to `height`; the battle panel
// covers the rest. Scenery that never moves is drawn once onto its own canvas.

const HORIZON = 76;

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
// A soft round light: one gradient sprite per colour, drawn at any size and strength.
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

const SKY = ['#1a1719', '#221e20', '#2b2627', '#342e2e', '#3e3735', '#48403c', '#544a43', '#62554a', '#6e5d4e', '#7a6450'];
const ASH_FAR = '#7e7870';
const ASH_MID = '#948e85';
const ASH_NEAR = '#a9a399';

// A burnt tree: a black trunk, leaning, and a few bare branches that fork.
function tree(c, x, base, height, lean, seed, colors = ['#141012', '#221d1d']) {
  const [dark, light] = colors;
  const topX = x + lean;
  const top = base - height;
  const w = Math.max(1, Math.round(height / 18));
  line(c, dark, x, base, topX, top, w + 1);
  line(c, light, x - 1, base, topX - 1, top + 4, 1);
  const branches = 3 + Math.floor(hash(seed) * 3);
  for (let i = 0; i < branches; i++) {
    const at = 0.3 + (i / branches) * 0.65;
    const bx = x + lean * at;
    const by = base - height * at;
    const side = i % 2 ? 1 : -1;
    const len = height * (0.22 + hash(seed + i) * 0.18) * (1 - at * 0.4);
    const ex = bx + side * len;
    const ey = by - len * (0.5 + hash(seed + i + 10) * 0.5);
    line(c, dark, bx, by, ex, ey, Math.max(1, w - 1));
    // A fork at the end.
    line(c, dark, ex, ey, ex + side * len * 0.35, ey - len * 0.3, 1);
    line(c, dark, ex, ey, ex + side * len * 0.1, ey - len * 0.45, 1);
  }
  // A snapped top.
  line(c, dark, topX, top, topX + (lean > 0 ? 2 : -2), top - 3, 1);
}

// The parts that never move: ridge, far trees, the plain, the road, near trees.
function scenery(height, gate) {
  return cached(gate ? 'ash_gate' : 'ash_road', height, (c) => {
    // The far ridge, low and black, ragged.
    const ridge = [];
    for (let x = 0; x <= W; x += 8) ridge.push([x, HORIZON - 4 - Math.round(Math.sin(x * 0.031) * 3 + Math.sin(x * 0.11) * 2 + hash(x + 5) * 2)]);
    poly(c, '#2a2425', [[0, HORIZON + 2], ...ridge, [W, HORIZON + 2]]);
    // Thin far trees standing on it.
    for (let i = 0; i < 22; i++) {
      const x = hash(i + 6100) * W;
      if (gate && x > 150 && x < 250) continue;
      const h = 6 + hash(i + 6110) * 10;
      tree(c, x, HORIZON - 2, h, (hash(i + 6120) - 0.5) * 3, i + 6130, ['#1e1a1b', '#2a2425']);
    }
    if (gate) {
      // The buried town over the ash: roof ridges and a chimney or two poking out,
      // a church spire, all sunk to the eaves.
      for (const [x, w, h] of [[150, 18, 6], [172, 12, 5], [188, 22, 7], [214, 14, 5], [232, 16, 6]]) {
        poly(c, '#3a3233', [[x, HORIZON], [x + w / 2, HORIZON - h], [x + w, HORIZON]]);
        line(c, '#4e4544', x + 2, HORIZON - 1, x + w / 2, HORIZON - h, 1);
      }
      rect(c, '#2e2829', 178, HORIZON - 9, 2, 4);
      rect(c, '#2e2829', 221, HORIZON - 8, 2, 3);
      // The spire.
      poly(c, '#2e2829', [[201, HORIZON - 7], [204, HORIZON - 26], [207, HORIZON - 7]]);
      rect(c, '#2e2829', 200, HORIZON - 8, 8, 4);
      rect(c, '#1a1617', 203, HORIZON - 14, 2, 2);
    }
    // The plain: ash lying like snow, darker far off.
    const bands = [ASH_FAR, '#868077', '#8d877e', ASH_MID, '#9c968c', '#a39d93', ASH_NEAR];
    const span = height - HORIZON;
    bands.forEach((color, i) => rect(c, color, 0, HORIZON + Math.round((span * i) / bands.length) - (i ? 0 : 1), W, Math.ceil(span / bands.length) + 1));
    // Drifts: long low ridges of paler ash, and shadow under them.
    for (let i = 0; i < 26; i++) {
      const y = HORIZON + 4 + Math.pow(hash(i + 6200), 1.6) * (span - 6);
      const near = (y - HORIZON) / span;
      const x = hash(i + 6210) * W;
      const w = 18 + near * 60 + hash(i + 6220) * 30;
      rect(c, '#b8b2a7', x - w / 2, y, w, 1);
      rect(c, '#7c766d', x - w / 2 + 3, y + 1, w - 6, 1);
    }
    // The old road: a band of trodden ash running off toward the town.
    const vx = gate ? 196 : 150;
    poly(c, '#7a736a', [[vx - 2, HORIZON], [vx + 2, HORIZON], [gate ? 190 : 210, height], [gate ? 70 : 92, height]]);
    poly(c, '#857e74', [[vx - 1, HORIZON], [vx + 1, HORIZON], [gate ? 160 : 178, height], [gate ? 100 : 122, height]]);
    // Wheel ruts.
    line(c, '#6a645c', vx - 1, HORIZON + 2, gate ? 112 : 134, height, 1);
    line(c, '#6a645c', vx + 1, HORIZON + 2, gate ? 150 : 168, height, 1);
    // Milestones along it, getting smaller.
    for (const k of [0.18, 0.4, 0.72]) {
      const y = HORIZON + span * k;
      const edge = vx + ((gate ? 194 : 214) - vx) * k + 4 + k * 6;
      const s = Math.max(1, Math.round(k * 7));
      rect(c, '#4e4842', edge, y - s * 2, s + 1, s * 2);
      rect(c, '#6e685e', edge, y - s * 2, 1, s * 2);
      if (s > 2) rect(c, '#3a3532', edge + 1, y - s * 2 + 2, s - 1, 1);
    }
    if (gate) {
      // The burnt farmhouse: a gable end standing, a broken side wall, charred
      // beams, and the gateposts of the road into town.
      poly(c, '#4a4440', [[236, HORIZON + 30], [236, 34], [262, 14], [288, 34], [288, HORIZON + 30]]);
      poly(c, '#3a3532', [[262, 14], [288, 34], [288, HORIZON + 30], [270, HORIZON + 30]]);
      // Stones in it, and the gap of a window, black inside.
      for (let y = 38; y < HORIZON + 28; y += 5) for (let x = 238 + ((y / 5) % 2) * 4; x < 286; x += 9) rect(c, '#3e3836', x, y, 6, 1);
      rect(c, '#141012', 254, 40, 7, 10);
      rect(c, '#2a2425', 255, 41, 5, 1);
      // The side wall, broken off in steps.
      poly(c, '#433d3a', [[288, HORIZON + 30], [288, 46], [298, 46], [298, 56], [308, 56], [308, 64], [W, 64], [W, HORIZON + 30]]);
      // A roof beam, burnt through, still leaning on the gable.
      line(c, '#1a1415', 262, 16, 300, 50, 3);
      line(c, '#2e2424', 262, 15, 299, 48, 1);
      line(c, '#1a1415', 244, 30, 226, 66, 2);
      // Gateposts either side of the road, with the gate gone.
      for (const x of [118, 176]) {
        rect(c, '#4e4842', x, HORIZON + 4, 6, 26);
        rect(c, '#6e685e', x, HORIZON + 4, 1, 26);
        rect(c, '#5a544c', x - 1, HORIZON + 2, 8, 3);
        rect(c, '#3a3532', x + 5, HORIZON + 6, 1, 23);
      }
      line(c, '#2a2425', 124, HORIZON + 10, 136, HORIZON + 20, 1);
      // Ash heaped against the walls.
      oval(c, ASH_MID, 262, HORIZON + 30, 30, 5);
      oval(c, '#a9a399', 262, HORIZON + 28, 22, 3);
    }
    // Near trees: tall, black, leaning, one each side.
    tree(c, 16, height + 2, 150, 6, 6300);
    tree(c, gate ? 214 : 300, height + 2, gate ? 104 : 140, gate ? -5 : -8, 6310);
    tree(c, gate ? 46 : 58, HORIZON + 26, 52, 3, 6320);
    if (!gate) tree(c, 262, HORIZON + 20, 40, -2, 6330);
    // Stumps.
    for (const [x, y, h] of [[78, HORIZON + 40, 6], [236, HORIZON + 50, 8], [32, HORIZON + 62, 9]]) {
      rect(c, '#1a1617', x, y - h, 4, h);
      rect(c, '#2a2425', x, y - h, 1, h);
      rect(c, '#a9a399', x - 2, y - 1, 8, 2);
    }
  });
}

// Glowing cracks in the near ground: zigzags that breathe.
const CRACKS = Array.from({ length: 7 }, (_, i) => {
  const y = HORIZON + 14 + hash(i + 6400) * 64;
  const x = 10 + hash(i + 6410) * (W - 20);
  const pts = [[x, y]];
  const len = 4 + Math.floor(hash(i + 6420) * 4);
  for (let k = 0; k < len; k++) {
    const [px, py] = pts[pts.length - 1];
    pts.push([px + 3 + hash(i * 9 + k) * 5, py + (k % 2 ? -1 : 1) * (1 + hash(i * 7 + k) * 2)]);
  }
  return { pts, phase: hash(i + 6430) * 6.28 };
});
// Specks of fire along the far ridge.
const SPECKS = Array.from({ length: 16 }, (_, i) => ({ x: hash(i + 6500) * W, y: HORIZON - 1 - hash(i + 6510) * 5, phase: hash(i + 6520) * 6.28 }));
// Ash coming down, slow and swaying.
const FLAKES = Array.from({ length: 70 }, (_, i) => ({
  x: hash(i + 6600) * (W + 40) - 20,
  y: hash(i + 6610),
  speed: 5 + hash(i + 6620) * 9,
  sway: hash(i + 6630) * 6.28,
  big: hash(i + 6640) < 0.25,
  shade: hash(i + 6650) < 0.5 ? '#c8c2b6' : '#9c968c',
}));
// Embers going up out of the cracks.
const EMBERS = Array.from({ length: 20 }, (_, i) => ({
  crack: i % CRACKS.length,
  offset: hash(i + 6700),
  speed: 10 + hash(i + 6710) * 14,
  sway: hash(i + 6720) * 6.28,
}));

function drawAsh(ctx, time, height, gate) {
  // The sky: smoke, lit warm from underneath.
  const sky = HORIZON + 2;
  const band = Math.ceil(sky / SKY.length);
  SKY.forEach((color, i) => rect(ctx, color, 0, i * band, W, band + 1));
  // The far fires: an orange glow along the horizon, breathing.
  for (const [x, w, k] of [[40, 140, 0], [170, 120, 1.7], [280, 150, 3.1]]) {
    soft(ctx, '255, 110, 40', 0.22 + 0.08 * Math.sin(time * 0.7 + k), x - w / 2, HORIZON - 26, w, 44);
  }
  // Slow banks of smoke drifting across.
  for (let i = 0; i < 5; i++) {
    const w = 110 + hash(i + 6800) * 80;
    const x = ((hash(i + 6810) * (W + w) + time * (2 + hash(i + 6820) * 2.5)) % (W + w)) - w;
    const y = 6 + hash(i + 6830) * 48;
    soft(ctx, '96, 88, 84', 0.35, x, y, w, 26 + hash(i + 6840) * 16);
  }
  ctx.drawImage(scenery(height, gate), 0, 0);
  // Fire specks along the ridge.
  for (const s of SPECKS) {
    const on = 0.5 + 0.5 * Math.sin(time * 1.3 + s.phase);
    if (on > 0.35) rect(ctx, on > 0.8 ? '#ffd25e' : '#ff8c1a', s.x, s.y, 1, 1);
  }
  // The cracks breathe: dark red, then bright.
  for (const c of CRACKS) {
    const heat = 0.5 + 0.5 * Math.sin(time * 1.1 + c.phase);
    const [cx, cy] = c.pts[Math.floor(c.pts.length / 2)];
    soft(ctx, '255, 110, 40', 0.18 + heat * 0.25, cx - 18, cy - 8, 36, 16);
    for (let k = 0; k + 1 < c.pts.length; k++) {
      const [ax, ay] = c.pts[k];
      const [bx, by] = c.pts[k + 1];
      line(ctx, '#5a1e0e', ax, ay + 1, bx, by + 1, 1);
      line(ctx, heat > 0.6 ? '#ff8c1a' : '#a8401a', ax, ay, bx, by, 1);
    }
    if (heat > 0.75) rect(ctx, '#ffd25e', cx, cy, 1, 1);
  }
  // Embers rising out of them.
  for (const e of EMBERS) {
    const c = CRACKS[e.crack].pts;
    const [sx, sy] = c[Math.floor(e.offset * (c.length - 1))];
    const rise = (time * e.speed + e.offset * 90) % 90;
    const x = sx + Math.sin(time * 1.4 + e.sway) * (2 + rise * 0.08);
    const y = sy - rise;
    if (y < 4) continue;
    const fade = 1 - rise / 90;
    rect(ctx, fade > 0.6 ? '#ffd25e' : fade > 0.3 ? '#ff8c1a' : '#a8401a', x, y, 1, 1);
  }
  // Ash falling.
  for (const f of FLAKES) {
    const y = (f.y * height + time * f.speed) % (height + 6) - 3;
    const x = f.x + Math.sin(time * 0.8 + f.sway) * 4 + Math.sin(time * 0.23) * 6;
    rect(ctx, f.shade, x, y, f.big ? 2 : 1, 1);
    if (f.big) rect(ctx, '#7c766d', x, y + 1, 1, 1);
  }
  // A dark edge round it all, a lonely sort of light.
  soft(ctx, '0, 0, 0', 0, 0, 0, 0, 0);
  ctx.fillStyle = 'rgba(10, 8, 9, 0.35)';
  ctx.fillRect(0, 0, W, 3);
  ctx.fillRect(0, 0, 3, height);
  ctx.fillRect(W - 3, 0, 3, height);
}

// ---------- the ash plains set (draft) ----------
// One backdrop for each kind of place on the Ash Road. A room picks its own with
// `battleArea` (see battleArea in overworldScene.js); `ashroad` itself, for any
// other room, is the burnt heath.
//   ashroad           the burnt heath: low hills, scorched heather, smoke far off
//   ashroad_tideline  where the bare seabed gives out and the ash begins (ash_tideline)
//   ashroad_orchard   rows of burnt fruit trees, knee-deep in ash (ash_orchard)
//   ashroad_cinders   black cinder ground, seams still smouldering (ash_cinder_field)
//   ashroad_road      the old road through a cut in the rock (ash_buried_road, ash_drift_cut)
//   ashroad_flats     the open flats, cairns with red rags, the wind up (ash_storm_flats)
// The middle of the stage (where the box opens) is kept plain and dark, so
// bullets read against it; the busy things sit at the edges and up in the sky.
// Every picture is painted once, a pixel at a time, onto its own canvases (sky,
// land, hot cracks, foreground); each frame only moves smoke, ash, embers and the
// shimmer over them.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (...hexes) => hexes.map(toRgb);
const clamp01 = (v) => (v < 0 ? 0 : v > 0.9999 ? 0.9999 : v);
// A colour from a ramp, stepped with a 4x4 dither so the bands blend like old pixel art.
function stepped(cols, t, x, y) {
  const f = clamp01(t) * (cols.length - 1);
  const i = Math.floor(f);
  return f - i > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? cols[Math.min(cols.length - 1, i + 1)] : cols[i];
}
// Smooth value noise (wraps every `wrap` cells across when asked, for strips that scroll).
function vnoise(x, y, seed, wrap = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const at = (i, j) => hash((wrap ? ((i % wrap) + wrap) % wrap : i) * 157.3 + j * 311.9 + seed * 7.31);
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = at(xi, yi);
  const b = at(xi + 1, yi);
  const c = at(xi, yi + 1);
  const d = at(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
const fbm = (x, y, seed, wrap = 0) => vnoise(x, y, seed, wrap) * 0.65 + vnoise(x * 2, y * 2, seed + 40, wrap * 2) * 0.35;
// Paint a canvas pixel by pixel, once: `at(x, y)` gives [r, g, b], or null for clear.
function pixels(c, height, at) {
  const img = c.createImageData(W, height);
  const d = img.data;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < W; x++) {
      const p = at(x, y);
      if (!p) continue;
      const i = (y * W + x) * 4;
      d[i] = p[0];
      d[i + 1] = p[1];
      d[i + 2] = p[2];
      d[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
}
const hex = (p) => `rgb(${p[0]},${p[1]},${p[2]})`;
const mixRgb = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

// A jagged crack running mostly across, from (x, y), `len` steps long.
function crackLine(x, y, len, seed, dir = 1) {
  const pts = [[x, y]];
  for (let k = 0; k < len; k++) {
    const [px, py] = pts[pts.length - 1];
    pts.push([px + dir * (3 + hash(seed + k) * 5), py + (k % 2 ? -1 : 1) * hash(seed + k + 30) * 2.4]);
  }
  return pts;
}
function strokePts(c, color, pts, dy = 0) {
  for (let k = 0; k + 1 < pts.length; k++) line(c, color, pts[k][0], pts[k][1] + dy, pts[k + 1][0], pts[k + 1][1] + dy, 1);
}
// A tuft of burnt heather: a few black stalks, ash caught on the tips.
function tuft(c, x, y, s, seed, dark = '#1c1716', tip = '#8e857c') {
  const n = 2 + Math.floor(hash(seed) * 3);
  for (let i = 0; i < n; i++) {
    const h = Math.max(1, Math.round((2 + hash(seed + i) * 4) * s));
    const lean = Math.round((hash(seed + i + 9) - 0.5) * 3 * s);
    const bx = x + i * Math.max(1, Math.round(s)) - n / 2;
    line(c, dark, bx, y, bx + lean, y - h, 1);
    if (hash(seed + i + 19) < 0.5) rect(c, tip, bx + lean, y - h, 1, 1);
  }
}
// A burnt gorse bush: a dark tangle, rounder than a tree, with ash lying on top.
function gorse(c, x, y, s, seed, dark = '#1a1515', mid = '#2a2322', cap = '#7a7068') {
  oval(c, dark, x, y - 3 * s, 8 * s, 4 * s);
  oval(c, dark, x - 5 * s, y - 2 * s, 5 * s, 3 * s);
  oval(c, dark, x + 6 * s, y - 2 * s, 5 * s, 3 * s);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.1 + hash(seed + i) * 0.8);
    const r = (7 + hash(seed + i + 9) * 6) * s;
    line(c, dark, x + Math.cos(a) * r * 0.4, y - 3 * s, x + Math.cos(a) * r, y - 3 * s + Math.sin(a) * r * 0.8, 1);
  }
  for (let i = 0; i < 5; i++) rect(c, mid, x - 6 * s + hash(seed + i + 40) * 12 * s, y - 5 * s + hash(seed + i + 50) * 3 * s, 2, 1);
  rect(c, cap, x - 4 * s, y - 7 * s, 7 * s, 1);
  rect(c, cap, x - 8 * s, y - 4 * s, 3 * s, 1);
}
// A fruit tree burnt black: short trunk, limbs spreading out like a cup, twigs.
function fruitTree(c, x, base, s, seed, color, ash) {
  const trunk = 9 * s;
  const w = Math.max(1, Math.round(2 * s));
  const top = [x + (hash(seed) - 0.5) * 2 * s, base - trunk];
  line(c, color, x, base, top[0], top[1], w + (s > 0.8 ? 1 : 0));
  const limbs = 4 + Math.floor(hash(seed + 1) * 2);
  for (let i = 0; i < limbs; i++) {
    const a = -Math.PI / 2 + (i / (limbs - 1) - 0.5) * 2.1 + (hash(seed + i + 2) - 0.5) * 0.35;
    const len = (11 + hash(seed + i + 9) * 6) * s;
    const ex = top[0] + Math.cos(a) * len;
    const ey = top[1] + Math.sin(a) * len;
    line(c, color, top[0], top[1], ex, ey, Math.max(1, w - 1));
    for (let k = 0; k < 3; k++) {
      const b = a + (k - 1) * 0.5 + (hash(seed + i * 5 + k) - 0.5) * 0.3;
      const l = (4 + hash(seed + i * 7 + k) * 5) * s;
      line(c, color, ex, ey, ex + Math.cos(b) * l, ey + Math.sin(b) * l, 1);
    }
  }
  // Ash lying in the crotch of the limbs, and heaped round the foot.
  if (ash) {
    rect(c, ash, top[0] - s, top[1] - 1, Math.max(1, 3 * s), 1);
    oval(c, ash, x, base, Math.max(2, 7 * s), Math.max(1, Math.round(1.6 * s)));
  }
}
// A cairn of road stones.
function cairn(c, x, base, s, light, dark) {
  for (let r = 0; r < 4; r++) {
    const w = Math.max(2, Math.round((7 - r * 1.4) * s));
    const h = Math.max(1, Math.round(2.4 * s));
    const y = base - (r + 1) * h;
    oval(c, dark, x + (r % 2 ? 1 : -1) * 0.5 * s, y + h / 2, w / 2, h / 2);
    rect(c, light, x - w / 2 + 1, y, Math.max(1, w - 2), 1);
  }
}

// The shimmer over hot ground: rows of the land canvas, nudged a pixel.
function shimmer(ctx, land, time, y0, y1, amp, speed = 2.4) {
  for (let y = y0; y < y1; y++) {
    const fade = Math.sin(((y - y0) / Math.max(1, y1 - y0)) * Math.PI);
    const dx = Math.round(Math.sin(time * speed + y * 0.93) * Math.sin(time * 0.7 + y * 0.21) * amp * fade * 1.6);
    if (dx) ctx.drawImage(land, 0, y, W, 1, dx, y, W, 1);
  }
}
// Ash coming down: every flake of one colour goes in one path.
function ashFall(ctx, time, height, o) {
  const { n, seed, speed, wind = 0, sway = 4, colors, big = 0.25 } = o;
  for (let k = 0; k < colors.length; k++) {
    ctx.fillStyle = colors[k];
    ctx.beginPath();
    for (let i = k; i < n; i += colors.length) {
      const sp = speed * (0.55 + hash(seed + i) * 0.9);
      const y = ((hash(seed + i + 1) * height + time * sp) % (height + 6)) - 3;
      let x = (hash(seed + i + 2) * (W + 60) + time * wind * (0.6 + hash(seed + i + 3) * 0.8) + Math.sin(time * 0.8 + i) * sway) % (W + 60);
      if (x < 0) x += W + 60;
      x -= 30;
      const b = hash(seed + i + 4) < big;
      ctx.rect(Math.round(x), Math.round(y), b ? 2 : 1, b && wind < 20 ? 2 : 1);
    }
    ctx.fill();
  }
}
// Embers going up from `from` (a list of [x, y]), fading yellow to red.
function emberRise(ctx, time, from, n, seed, reach = 80) {
  const cols = ['#ffd25e', '#ff8c1a', '#a8401a'];
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = cols[k];
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const [sx, sy] = from[i % from.length];
      const off = hash(seed + i);
      const rise = (time * (9 + hash(seed + i + 1) * 12) + off * reach) % reach;
      const fade = 1 - rise / reach;
      if ((fade > 0.62 ? 0 : fade > 0.3 ? 1 : 2) !== k) continue;
      const x = sx + (hash(seed + i + 2) - 0.5) * 16 + Math.sin(time * 1.4 + i) * (2 + rise * 0.1);
      const y = sy - rise;
      if (y > 2) ctx.rect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.fill();
  }
}
// A wrapping strip of smoke banks: dithered blobs, two shades, over the sky.
function smokeStrip(key, height, y0, y1, edge, core, seed, thick = 0.5) {
  const e = toRgb(edge);
  const k = toRgb(core);
  const cut = (1 - thick) * 0.62;
  return cached(key, height, (c) => pixels(c, height, (x, y) => {
    if (y < y0 || y >= y1) return null;
    const env = Math.sin(((y - y0) / (y1 - y0)) * Math.PI);
    const n = fbm(x / 40, y / 11, seed, 8) * env;
    const bay = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    if (n < cut + bay * 0.08) return null;
    return n > cut + 0.12 + bay * 0.06 ? k : e;
  }));
}
function driftStrip(ctx, strip, time, speed) {
  const off = (((time * speed) % W) + W) % W;
  ctx.drawImage(strip, -off, 0);
  ctx.drawImage(strip, W - off, 0);
}
// Hot cracks, kept in three canvases that glow in turn.
function hotLayers(key, height, cracks) {
  return [0, 1, 2].map((g) => cached(`${key}_hot${g}`, height, (c) => {
    cracks.forEach((pts, i) => {
      if (i % 3 !== g) return;
      const [mx, my] = pts[Math.floor(pts.length / 2)];
      const span = Math.abs(pts[pts.length - 1][0] - pts[0][0]) + 16;
      soft(c, '255, 110, 40', 0.4, mx - span / 2, my - 7, span, 14);
      strokePts(c, '#ff8c1a', pts);
      for (let k = 1; k < pts.length - 1; k += 2) rect(c, '#ffd25e', pts[k][0], pts[k][1], 1, 1);
    });
  }));
}
function drawHot(ctx, layers, time, base = 0.35) {
  layers.forEach((layer, g) => {
    const before = ctx.globalAlpha;
    ctx.globalAlpha = before * (base + (1 - base) * (0.5 + 0.5 * Math.sin(time * 1.1 + g * 2.1)));
    ctx.drawImage(layer, 0, 0);
    ctx.globalAlpha = before;
  });
}
function edgeShade(key, height, rgb, alpha) {
  return cached(`${key}_vig`, height, (c) => {
    const g = c.createRadialGradient(W / 2, height * 0.46, 60, W / 2, height * 0.46, 220);
    g.addColorStop(0, `rgba(${rgb}, 0)`);
    g.addColorStop(1, `rgba(${rgb}, ${alpha})`);
    c.fillStyle = g;
    c.fillRect(0, 0, W, height);
  });
}
// Rising smoke from far fires: puffs that climb, spread and thin out.
function smokeColumn(ctx, time, x, base, rgb, n = 7, lean = 6, seed = 0) {
  for (let i = 0; i < n; i++) {
    const p = (time * 0.06 + i / n + hash(seed + i) * 0.05) % 1;
    const y = base - p * 56;
    const w = 6 + p * 34;
    soft(ctx, rgb, 0.55 * (1 - p) * Math.min(1, p * 6), x + p * p * lean * 6 - w / 2, y - w * 0.35, w, w * 0.7);
  }
}

// ----- the heath, and the tideline -----
const HEATH_SKY = ramp('#141113', '#1b1618', '#231d1f', '#2c2526', '#362d2c', '#433732', '#534237', '#664e3e', '#7c5c46', '#916a4c');
const TIDE_SKY = ramp('#151416', '#1c1a1c', '#252223', '#2f2a2a', '#3a3332', '#473e3a', '#574a43', '#6a5a50', '#7e6b5e', '#918070');
const HEATH_GROUND = ramp('#6c625b', '#605750', '#544c47', '#49423e', '#403a37', '#383331', '#302b2a', '#282423');
const SAND = ramp('#9a8462', '#8c7757', '#7d6a4d', '#6e5d43', '#5f503a', '#504331');
const HEATH_CRACK_CACHE = new Map();
function heathCracks(height, tide) {
  const id = `${tide}:${height}`;
  if (!HEATH_CRACK_CACHE.has(id)) {
    const spots = tide ? [[226, height - 26, 6], [262, height - 46, 4]] : [[8, height - 40, 6], [40, height - 22, 5], [224, height - 24, 7], [266, height - 52, 4], [70, 96, 3]];
    HEATH_CRACK_CACHE.set(id, spots.map(([x, y, n], i) => crackLine(x, y, n, 7600 + i * 20)));
  }
  return HEATH_CRACK_CACHE.get(id);
}
function heathParts(height, tide) {
  const hz = 70;
  const key = tide ? 'ashp_tide' : 'ashp_heath';
  const skyRamp = tide ? TIDE_SKY : HEATH_SKY;
  const sky = cached(`${key}_sky`, height, (c) => pixels(c, hz + 4, (x, y) => stepped(skyRamp, y / hz + (fbm(x / 46, y / 8, 11) - 0.5) * 0.26, x, y)));
  const far = new Float32Array(W);
  const near = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    far[x] = hz - 4 - Math.sin(x * 0.027) * 2.5 - Math.sin(x * 0.083 + 1) * 1.5 - fbm(x / 9, 0.5, 3) * 4;
    near[x] = hz + 1 - Math.max(0, Math.sin(x * 0.019 + 2) * 5 + 2) - fbm(x / 14, 3.5, 4) * 3;
  }
  // The sand/ash line on the tideline: sand to the left, ash coming in from the right.
  const shore = (x, y) => 120 - (y - hz) * 1.3 + (fbm(x / 10, y / 6, 21) - 0.5) * 36;
  const RIDGE = toRgb(tide ? '#4e4743' : '#463b37');
  const RIM = toRgb(tide ? '#6e665e' : '#64554c');
  const NEAR = toRgb(tide ? '#3e3835' : '#372f2d');
  const ASHRIM = toRgb('#857b72');
  const FLECK = toRgb('#8d847a');
  const SEA = ramp('#8c949a', '#6c767e', '#545e66');
  const land = cached(`${key}_land`, height, (c) => {
    pixels(c, height, (x, y) => {
      if (y < far[x]) return null;
      // The sea, pulled right back: a thin cold line under the far ridge.
      if (tide && y >= hz - 2 && y < hz + 1 && x < 150) return y === hz - 2 ? SEA[0] : stepped(SEA, (y - hz + 2) / 3 + (x / 150) * 0.4, x, y);
      if (y < near[x]) return Math.floor(y) === Math.floor(far[x]) ? RIM : RIDGE;
      if (y < near[x] + 1) return ASHRIM;
      if (y < near[x] + 3 && y < hz + 4) return NEAR;
      const d = (y - hz) / (height - hz);
      const streak = vnoise(x / (12 + d * 70), y / (1.2 + d * 3.5), tide ? 31 : 13);
      if (tide && x < shore(x, y)) {
        // Ripples in the sand, closer together far off.
        const rip = Math.sin(y * (1.6 - d * 0.9) + Math.sin(x * 0.05) * 2) > 0.82;
        return stepped(SAND, d + (streak - 0.5) * 0.3 + (rip ? -0.18 : 0), x, y);
      }
      if (hash(x * 13.1 + y * 71.7) > 0.992) return FLECK;
      return stepped(HEATH_GROUND, d * 0.92 + (streak - 0.5) * 0.34, x, y);
    });
    // Far: a broken line of burnt trees along the ridge.
    for (let i = 0; i < 26; i++) {
      const x = hash(i + 7100) * W;
      const h = 4 + hash(i + 7110) * 9;
      tree(c, x, far[Math.floor(x)] + 1, h, (hash(i + 7120) - 0.5) * 3, i + 7130, ['#2b2425', '#352d2d']);
    }
    // Hummocks of ash out on the heath, pale on top, with a shadow under.
    for (let i = 0; i < 9; i++) {
      const d = 0.12 + hash(i + 7200) * 0.8;
      const y = hz + d * (height - hz);
      let x = hash(i + 7210) * W;
      if (x > 96 && x < 224 && y < 140) x = x < 160 ? x - 70 : x + 70;
      if (tide && x < shore(x, y)) continue;
      const w = 6 + d * 26;
      const h = Math.max(1, Math.round(d * 4));
      oval(c, '#272221', x + 2, y + 1, w, Math.max(1, h - 1));
      oval(c, '#4e4743', x, y, w * 0.9, h);
      oval(c, '#5e5650', x - w * 0.2, y - h * 0.4, w * 0.5, Math.max(1, Math.round(h * 0.5)));
      rect(c, '#7a7068', x - w * 0.45, y - h, w * 0.5, 1);
    }
    // Scorched heather in clumps, more of it the nearer it is; little in the middle.
    for (let i = 0; i < 120; i++) {
      const clump = Math.floor(i / 5);
      const d = Math.pow(hash(clump + 7300), 0.7);
      const y = hz + 3 + d * (height - hz - 3) + (hash(i + 7340) - 0.5) * 4 * d;
      const x = hash(clump + 7310) * W + (hash(i + 7350) - 0.5) * (6 + d * 24);
      if (x > 104 && x < 216 && y < 132 && hash(i + 7320) < 0.8) continue;
      if (tide && x < shore(x, y) + 6) continue;
      tuft(c, x, y, 0.5 + d * 1.4, i + 7330, d > 0.5 ? '#171313' : '#2a2323');
    }
    // Burnt gorse at the sides, middle distance.
    for (const [x, y, s] of tide ? [[286, hz + 14, 0.8], [252, hz + 6, 0.5]] : [[28, hz + 12, 0.7], [72, hz + 6, 0.45], [252, hz + 8, 0.55], [298, hz + 18, 0.9]]) gorse(c, x, y, s, x);
    if (tide) {
      // The old high-water mark: a curve of wrack and driftwood on the sand.
      for (let x = 0; x < 150; x += 2) {
        const y = hz + 10 + (x / 150) * 22 + Math.sin(x * 0.11) * 2;
        if (x > shore(x, y)) break;
        rect(c, hash(x + 7400) < 0.5 ? '#2a2620' : '#3a3428', x, y, 2 + Math.round(hash(x + 7410) * 2), 1);
        if (hash(x + 7420) < 0.18) line(c, '#5a4c3a', x, y - 1, x + 6, y - 2, 1);
      }
      // A boat's ribs sticking out of the sand, far left.
      for (let k = 0; k < 4; k++) line(c, '#2a2420', 14 + k * 5, hz + 24, 12 + k * 6, hz + 15 - k, 1);
      // The first milestone, to the right, leaning.
      rect(c, '#55504a', 268, hz + 26, 6, 11);
      rect(c, '#6f6960', 268, hz + 26, 1, 11);
      rect(c, '#3a3532', 270, hz + 29, 3, 1);
      oval(c, '#8a8178', 271, hz + 37, 6, 1);
    }
    // Smouldering splits in the ground, off to the sides.
    for (const pts of heathCracks(height, tide)) {
      strokePts(c, '#140e0c', pts, 1);
      strokePts(c, '#5a1e0e', pts);
    }
  });
  const hot = hotLayers(key, height, heathCracks(height, tide));
  const front = cached(`${key}_front`, height, (c) => {
    // Framing, close: a big burnt snag on the right and a tangle of burnt gorse low on the left.
    tree(c, 308, height + 2, 150, -9, 7500, ['#0e0b0c', '#1c1718']);
    if (!tide) tree(c, 6, height + 2, 120, 5, 7510, ['#0e0b0c', '#1c1718']);
    gorse(c, 14, height - 2, 1.6, 7520, '#0d0a0a', '#1a1515', '#5e564f');
    for (let i = 0; i < 18; i++) tuft(c, 236 + hash(i + 7530) * 80, height - hash(i + 7540) * 6, 2.2, i + 7550, '#0d0a0a', '#6e665e');
  });
  return { hz, sky, land, hot, front, vig: edgeShade(key, height, '10, 7, 7', 0.6) };
}
function drawHeath(ctx, time, height, tide = false) {
  const p = heathParts(height, tide);
  ctx.drawImage(p.sky, 0, 0);
  driftStrip(ctx, smokeStrip('ashp_smoke_hi', height, 0, 36, '#2a2324', '#221c1e', 51, 0.55), time, 2.2);
  // The far fires: an orange glow along the horizon, breathing (less of it by the sea).
  for (const [x, w, k] of tide ? [[250, 150, 0], [320, 120, 2]] : [[40, 140, 0], [170, 120, 1.7], [280, 150, 3.1]]) {
    soft(ctx, '255, 110, 40', (tide ? 0.12 : 0.2) + 0.07 * Math.sin(time * 0.7 + k), x - w / 2, p.hz - 26, w, 42);
  }
  if (!tide) {
    smokeColumn(ctx, time, 54, p.hz - 6, '70, 60, 58', 7, 4, 7700);
    smokeColumn(ctx, time + 5, 262, p.hz - 5, '70, 60, 58', 7, 5, 7710);
  }
  driftStrip(ctx, smokeStrip('ashp_smoke_lo', height, 26, 62, '#4a3d38', '#3e3330', 53, 0.4), time, 4.5);
  ctx.drawImage(p.land, 0, 0);
  shimmer(ctx, p.land, time, p.hz - 8, p.hz + 3, 1);
  drawHot(ctx, p.hot, time);
  emberRise(ctx, time, heathCracks(height, tide).map((pts) => pts[Math.floor(pts.length / 2)]), tide ? 6 : 16, 7800, 70);
  if (tide) {
    // Glints on the far sea.
    for (let i = 0; i < 6; i++) if (Math.sin(time * 1.7 + i * 2.3) > 0.7) rect(ctx, '#c8d0d4', 10 + i * 22 + Math.round(hash(i + 7820) * 10), p.hz - 1, 2, 1);
  }
  ctx.drawImage(p.front, 0, 0);
  // Ash coming down; on the tideline the first of it, slow and big as snow.
  ashFall(ctx, time, height, tide
    ? { n: 70, seed: 7900, speed: 6, sway: 6, colors: ['#d6d0c6', '#a49c92'], big: 0.45 }
    : { n: 64, seed: 7900, speed: 8, wind: 3, colors: ['#c8c2b6', '#958d84'] });
  ctx.drawImage(p.vig, 0, 0);
}

// ----- the black orchard -----
const ORCHARD_SKY = ramp('#141315', '#1b191b', '#232022', '#2c2829', '#363130', '#423a37', '#50463f', '#605248', '#715f52');
const ORCHARD_GROUND = ramp('#6a625b', '#5f5852', '#554f4a', '#4b4541', '#423d3a', '#3a3633', '#322e2c', '#2a2725');
const ORCHARD_ROWS = [-150, 30, 290, 470];
function orchardParts(height) {
  const hz = 68;
  const vx = 160;
  const sky = cached('ashp_orch_sky', height, (c) => pixels(c, hz + 4, (x, y) => stepped(ORCHARD_SKY, y / hz + (fbm(x / 50, y / 9, 17) - 0.5) * 0.22, x, y)));
  const ridge = new Float32Array(W);
  for (let x = 0; x < W; x++) ridge[x] = hz - 2 - fbm(x / 22, 1.5, 6) * 5 - Math.sin(x * 0.02) * 2;
  const RIM = toRgb('#5e5650');
  const HILL = toRgb('#433c39');
  const land = cached('ashp_orch_land', height, (c) => {
    pixels(c, height, (x, y) => {
      if (y < ridge[x]) return null;
      if (y < hz) return Math.floor(y) === Math.floor(ridge[x]) ? RIM : HILL;
      const d = (y - hz) / (height - hz);
      // Furrows: the ground between the rows, lines running to the far end.
      const along = (x - vx) / Math.max(0.05, d);
      const furrow = Math.sin(along * 0.16 + vnoise(x / 9, y / 4, 27) * 2) > 0.9 ? 0.06 : 0;
      const streak = vnoise(x / (10 + d * 60), y / (1.3 + d * 3), 23);
      return stepped(ORCHARD_GROUND, d * 0.95 + (streak - 0.5) * 0.28 + furrow, x, y);
    });
    // The rows of trees, back to front, hazier far off.
    const haze = toRgb('#5e5650');
    const black = toRgb('#151112');
    const trees = [];
    for (const row of ORCHARD_ROWS) for (let k = 0; k < 16; k++) trees.push({ row, s: 0.05 * Math.pow(1.24, k) * (1 + (hash(row + k) - 0.5) * 0.08) });
    trees.sort((a, b) => a.s - b.s);
    for (const { row, s } of trees) {
      if (s > 1.05) continue;
      const x = vx + (row - vx) * s;
      const y = hz + (height - hz) * s;
      if (x < -30 || x > W + 30) continue;
      const fog = Math.max(0, 1 - s * 2.4);
      const col = hex(mixRgb(black, haze, fog));
      const ash = s > 0.15 ? hex(mixRgb(toRgb('#8e857c'), haze, fog * 0.6)) : null;
      fruitTree(c, x, y, s * 2.7, Math.round(row * 3 + s * 1000), col, ash);
    }
    // The cart, left where it stopped, up the aisle on the right.
    const cx = 204;
    const cy = hz + 13;
    poly(c, '#2a2322', [[cx, cy - 6], [cx + 16, cy - 7], [cx + 17, cy - 2], [cx + 1, cy - 1]]);
    rect(c, '#3e3532', cx + 1, cy - 7, 15, 1);
    line(c, '#1e1919', cx + 16, cy - 3, cx + 24, cy + 1, 1);
    oval(c, '#1e1919', cx + 4, cy, 3, 3);
    oval(c, '#3e3532', cx + 4, cy, 1, 1);
    oval(c, '#8a8178', cx + 8, cy + 1, 11, 1);
  });
  const front = cached('ashp_orch_front', height, (c) => {
    // The nearest trees of the outer rows, cut off by the edges, framing it all.
    fruitTree(c, -6, height + 30, 4.2, 81, '#0c0a0a', '#5e5750');
    fruitTree(c, 328, height + 26, 4.0, 83, '#0c0a0a', '#5e5750');
    // Ash heaped knee-deep along the bottom.
    for (let x = 0; x < W; x++) {
      if (x > 90 && x < 230) continue;
      const y = height - 4 - Math.round((Math.sin(x * 0.05) + 1) * 2 + fbm(x / 7, 0.3, 9) * 3);
      rect(c, '#5a534d', x, y, 1, height - y);
      rect(c, '#7e766e', x, y, 1, 1);
    }
    // The one green shoot.
    line(c, '#3a5a2a', 24, height - 6, 25, height - 12, 1);
    rect(c, '#5e8a3a', 22, height - 12, 2, 1);
    rect(c, '#6ea044', 26, height - 13, 2, 1);
  });
  return { hz, sky, land, front, vig: edgeShade('ashp_orch', height, '8, 7, 8', 0.6) };
}
function drawOrchard(ctx, time, height) {
  const p = orchardParts(height);
  ctx.drawImage(p.sky, 0, 0);
  driftStrip(ctx, smokeStrip('ashp_osmoke_hi', height, 0, 34, '#262123', '#1e1a1c', 61, 0.5), time, 1.8);
  soft(ctx, '255, 120, 50', 0.1 + 0.05 * Math.sin(time * 0.6), 60, p.hz - 22, 200, 36);
  driftStrip(ctx, smokeStrip('ashp_osmoke_lo', height, 24, 60, '#463d39', '#3c3431', 63, 0.35), time, 3.6);
  ctx.drawImage(p.land, 0, 0);
  // Low drifts of ash dust between the rows.
  for (let i = 0; i < 6; i++) {
    const w = 70 + hash(i + 8100) * 70;
    const x = ((hash(i + 8110) * (W + 160) + time * (2 + hash(i + 8120) * 3)) % (W + 160)) - 80;
    const y = p.hz + 8 + hash(i + 8130) * 40;
    soft(ctx, '150, 140, 130', 0.16, x - w / 2, y - 6, w, 12);
  }
  // A last ember in a burnt stump far down the aisle, now and then.
  const e = 0.5 + 0.5 * Math.sin(time * 0.9);
  soft(ctx, '255, 110, 40', 0.25 * e, 150, p.hz + 2, 20, 8);
  if (e > 0.6) rect(ctx, '#ff8c1a', 160, p.hz + 6, 1, 1);
  ctx.drawImage(p.front, 0, 0);
  // The shoot leans with the air.
  if (Math.sin(time * 1.3) > 0.4) rect(ctx, '#6ea044', 28, height - 14, 1, 1);
  ashFall(ctx, time, height, { n: 90, seed: 8200, speed: 6.5, sway: 5, colors: ['#cfc9bd', '#9d958b'], big: 0.3 });
  ctx.drawImage(p.vig, 0, 0);
}

// ----- the cinder field -----
const CINDER_SKY = ramp('#150d0d', '#1e1211', '#281614', '#331b17', '#40201a', '#4f261c', '#612d1e', '#76351f', '#8c3f20', '#a24a22');
const CINDER_GROUND = ramp('#4c3e38', '#41352f', '#372d29', '#2e2623', '#27201e', '#211b19', '#1b1615');
const CINDER_CRACK_CACHE = new Map();
function cinderCracks(height) {
  if (!CINDER_CRACK_CACHE.has(height)) {
    const list = [];
    // Two seams right across the field, crusted over in the middle (where the box is).
    for (const [y0, seed, bend] of [[84, 8300, 5], [height - 26, 8400, 9]]) {
      let part = [];
      for (const raw of crackLine(-4, y0, 70, seed)) {
        // Each seam wanders: it bends and slants across the field.
        const pt = [raw[0], raw[1] + Math.sin(raw[0] * 0.024 + seed) * bend + Math.sin(raw[0] * 0.071) * bend * 0.35];
        if (pt[0] > W + 6) break;
        const quiet = pt[0] > 104 && pt[0] < 216 && pt[1] < 132;
        if (!quiet) part.push(pt);
        else if (part.length) {
          if (part.length > 1) list.push(part);
          part = [];
        }
      }
      if (part.length > 1) list.push(part);
    }
    // Short ones scattered at the sides.
    for (const [x, y, n] of [[10, 100, 4], [34, 124, 5], [240, 96, 4], [272, 120, 5], [290, 142, 3], [6, 146, 4]]) list.push(crackLine(x, y, n, 8500 + x));
    CINDER_CRACK_CACHE.set(height, list);
  }
  return CINDER_CRACK_CACHE.get(height);
}
function cinderParts(height) {
  const hz = 66;
  const sky = cached('ashp_cind_sky', height, (c) => pixels(c, hz + 4, (x, y) => stepped(CINDER_SKY, y / hz + (fbm(x / 40, y / 8, 29) - 0.5) * 0.3, x, y)));
  const ridge = new Float32Array(W);
  for (let x = 0; x < W; x++) ridge[x] = hz - 1 - fbm(x / 6, 0.5, 8) * 3 - Math.max(0, Math.sin(x * 0.04 + 1)) * 3;
  const RIM = toRgb('#5a2c1c');
  const FAR = toRgb('#2a1d1a');
  const PALE = [toRgb('#6a625b'), toRgb('#564e48')];
  const BLACK = toRgb('#120e0d');
  const land = cached('ashp_cind_land', height, (c) => {
    pixels(c, height, (x, y) => {
      if (y < ridge[x]) return null;
      if (y < hz + 1) return Math.floor(y) === Math.floor(ridge[x]) ? RIM : FAR;
      const d = (y - hz) / (height - hz);
      const lump = fbm(x / (5 + d * 14), y / (2 + d * 5), 33);
      const h = hash(x * 17.3 + y * 59.1);
      if (h > 0.985) return PALE[d > 0.4 ? 0 : 1];
      if (h < 0.02) return BLACK;
      return stepped(CINDER_GROUND, d * 0.9 + (lump - 0.5) * 0.45, x, y);
    });
    // Smouldering mounds, low, at the sides.
    for (const [x, y, w] of [[30, 92, 16], [276, 88, 20], [60, 112, 12], [300, 116, 14], [226, 78, 9], [86, 76, 8]]) {
      oval(c, '#1a1413', x, y, w, Math.max(2, Math.round(w / 4)));
      oval(c, '#3a302c', x - 2, y - 1, w * 0.7, Math.max(1, Math.round(w / 6)));
      rect(c, '#6a3a24', x - 2, y - Math.max(2, w / 4) + 1, 3, 1);
    }
    for (const pts of cinderCracks(height)) {
      strokePts(c, '#0e0a09', pts, 1);
      strokePts(c, '#5a1e0e', pts);
    }
    // Pale ash still lying in a few drifts.
    for (let i = 0; i < 14; i++) {
      const d = hash(i + 8600);
      const y = hz + 4 + d * (height - hz - 8);
      const x = hash(i + 8610) * W;
      if (x > 100 && x < 220 && y < 130) continue;
      rect(c, '#6e665e', x, y, 6 + d * 20, 1);
    }
  });
  const hot = hotLayers('ashp_cind', height, cinderCracks(height));
  const front = cached('ashp_cind_front', height, (c) => {
    // A charred log lying across the bottom left, split and glowing in its cracks.
    poly(c, '#0d0a09', [[-4, height - 22], [70, height - 12], [74, height - 4], [-4, height - 8]]);
    line(c, '#2a1f1b', -4, height - 21, 70, height - 11, 1);
    for (let x = 4; x < 66; x += 6) rect(c, '#1c1513', x, height - 18 + x * 0.12, 1, 4);
    oval(c, '#1a1312', 72, height - 8, 4, 5);
    oval(c, '#2a1f1b', 72, height - 8, 2, 3);
    // A burnt stump on the right, and a snag.
    tree(c, 300, height + 2, 92, -4, 8700, ['#0b0809', '#1c1414']);
    rect(c, '#0d0a09', 252, height - 16, 9, 16);
    rect(c, '#2a1f1b', 252, height - 16, 1, 16);
  });
  const glows = cached('ashp_cind_logglow', height, (c) => {
    for (const [x, y] of [[20, height - 16], [44, height - 13], [58, height - 11]]) {
      soft(c, '255, 110, 40', 0.5, x - 8, y - 4, 16, 8);
      rect(c, '#ff8c1a', x, y, 3, 1);
      rect(c, '#ffd25e', x + 1, y, 1, 1);
    }
    rect(c, '#a8401a', 254, height - 17, 5, 1);
  });
  return { hz, sky, land, hot, front, glows: [glows], vig: edgeShade('ashp_cind', height, '12, 5, 4', 0.62) };
}
function drawCinders(ctx, time, height) {
  const p = cinderParts(height);
  ctx.drawImage(p.sky, 0, 0);
  driftStrip(ctx, smokeStrip('ashp_csmoke_hi', height, 0, 38, '#2e1a16', '#241412', 71, 0.6), time, 2.6);
  for (const [x, w, k] of [[60, 170, 0], [200, 150, 1.3], [300, 130, 2.6]]) soft(ctx, '255, 90, 30', 0.3 + 0.1 * Math.sin(time * 0.8 + k), x - w / 2, p.hz - 30, w, 46);
  smokeColumn(ctx, time, 30, p.hz + 26, '60, 44, 40', 8, 3, 8800);
  smokeColumn(ctx, time + 7, 276, p.hz + 22, '60, 44, 40', 8, 4, 8810);
  driftStrip(ctx, smokeStrip('ashp_csmoke_lo', height, 28, 60, '#4a2a20', '#3c221c', 73, 0.4), time, 5);
  ctx.drawImage(p.land, 0, 0);
  shimmer(ctx, p.land, time, p.hz - 6, p.hz + 10, 1.4, 3);
  // A line of fire specks along the far edge.
  for (let i = 0; i < 22; i++) {
    const on = Math.sin(time * 1.6 + i * 1.9);
    if (on > 0.1) rect(ctx, on > 0.75 ? '#ffd25e' : '#ff8c1a', hash(i + 8900) * W, p.hz - hash(i + 8910) * 3, 1, 1);
  }
  drawHot(ctx, p.hot, time, 0.3);
  ctx.drawImage(p.front, 0, 0);
  drawHot(ctx, p.glows, time * 1.3, 0.5);
  emberRise(ctx, time, cinderCracks(height).flatMap((pts) => [pts[0], pts[pts.length - 1]]).concat([[40, height - 14], [256, height - 16]]), 40, 8950, 96);
  ashFall(ctx, time, height, { n: 40, seed: 9000, speed: 7, wind: -2, colors: ['#a89e94', '#6e655d'] });
  ctx.drawImage(p.vig, 0, 0);
}

// ----- the buried road, through the cut -----
const ROAD_SKY = ramp('#151314', '#1c1819', '#252021', '#2f2829', '#3a3130', '#473b37', '#56463e', '#685246', '#7c5f4e');
const ROCK = ramp('#4e4642', '#443d3a', '#3b3532', '#332e2b', '#2b2624', '#231f1e', '#1c1918');
const ROAD_GROUND = ramp('#6e655e', '#625a54', '#57504b', '#4d4743', '#443e3b', '#3b3634', '#33302e');
const ROAD_CRACK = crackLine(204, 84, 4, 9100);
function roadParts(height) {
  const hz = 64;
  const vx = 164;
  const sky = cached('ashp_road_sky', height, (c) => pixels(c, hz + 4, (x, y) => stepped(ROAD_SKY, y / hz + (fbm(x / 44, y / 8, 37) - 0.5) * 0.24, x, y)));
  // The two rock walls: where each one's face starts, row by row, and their tops.
  const leftEdge = (y) => 96 - y * 0.42 + Math.sin(y * 0.21) * 3 + (fbm(0.5, y / 5, 41) - 0.5) * 10;
  const rightEdge = (y) => 226 + y * 0.36 + Math.sin(y * 0.17 + 1) * 3 + (fbm(2.5, y / 5, 43) - 0.5) * 10;
  const lTop = (x) => 6 + fbm(x / 9, 0.2, 45) * 10 + x * 0.05;
  const rTop = (x) => 10 + fbm(x / 9, 1.2, 47) * 10 + (W - x) * 0.04;
  const farRidge = (x) => hz - 3 - fbm(x / 8, 2.5, 49) * 4;
  const C = Object.fromEntries(Object.entries({
    ledge: '#7e766e', band: '#5a524c', lip: '#8a8178', rim: '#5e5048', hill: '#3e3532',
    seam: '#2e2a28', cobA: '#5e5852', cobB: '#545049', rut: '#4a443f',
  }).map(([k, v]) => [k, toRgb(v)]));
  const land = cached('ashp_road_land', height, (c) => {
    pixels(c, height, (x, y) => {
      const le = leftEdge(y);
      const re = rightEdge(y);
      const inL = x < le && y >= lTop(x);
      const inR = x > re && y >= rTop(x);
      if (inL || inR) {
        // Rock: broken into blocks, each its own shade and darker at its foot,
        // dark joints between, pale ash lying on the ledges; the face toward
        // the cut catches the light.
        const into = inL ? le - x : x - re;
        if (y < (inL ? lTop(x) : rTop(x)) + 1.5) return C.lip;
        const u = x / 17 + fbm(x / 22, y / 22, 51) * 1.4;
        const v = y / 12 + fbm(x / 16, y / 16, 52) * 1.1;
        const cu = Math.floor(u);
        const cv = Math.floor(v);
        const fu = u - cu;
        const fv = v - cv;
        const cell = hash(cu * 3.7 + cv * 9.1);
        if (fv < 0.1) return cell < 0.45 ? C.ledge : C.seam;
        if (fv < 0.17 && cell < 0.45) return C.band;
        if (fu < 0.06) return C.seam;
        if (into < 2) return C.band;
        return stepped(ROCK, 0.25 + Math.min(0.45, into / 70) + (cell - 0.5) * 0.35 + fv * 0.28, x, y);
      }
      if (y < farRidge(x)) return null;
      if (y < hz) return Math.floor(y) === Math.floor(farRidge(x)) ? C.rim : C.hill;
      const d = (y - hz) / (height - hz);
      // The road: trodden ash, cobbles showing through near the front.
      const half = 5 + d * 84;
      const mid = vx + (150 - vx) * d;
      const off = Math.abs(x - mid);
      if (off < half) {
        if (d > 0.5 && off > half * 0.45) {
          const cu = (x - mid) / (5 + d * 6);
          const cv = y / (2.4 + d * 2.6);
          const showing = fbm(x / 14, y / 6, 55) < 0.42;
          if (showing && (Math.abs(cu - Math.round(cu)) < 0.12 || Math.abs(cv - Math.round(cv)) < 0.16)) return C.seam;
          if (showing) return hash(Math.round(cu) * 9.1 + Math.round(cv) * 3.3) < 0.5 ? C.cobA : C.cobB;
        }
        if (Math.abs(off - half * 0.55) < 0.6 + d * 0.8) return C.rut;
        return stepped(ROAD_GROUND, d * 0.75 + 0.08 + (vnoise(x / 20, y / 3, 57) - 0.5) * 0.2, x, y);
      }
      return stepped(ROAD_GROUND, d * 0.9 + (vnoise(x / (12 + d * 50), y / (1.4 + d * 3), 59) - 0.5) * 0.3, x, y);
    });
    // Ash heaped against the foot of each wall.
    for (let y = hz; y < height; y++) {
      const d = (y - hz) / (height - hz);
      const lw = 4 + d * 22 + Math.sin(y * 0.3) * 2;
      rect(c, y % 5 === 0 ? '#8a8178' : '#6a625b', leftEdge(y) - 2, y, lw, 1);
      rect(c, y % 5 === 2 ? '#8a8178' : '#6a625b', rightEdge(y) - lw + 2, y, lw, 1);
    }
    // Milestones along the road, half buried, one leaning over.
    for (const [k, lean] of [[0.16, 0], [0.42, 1], [0.8, -2]]) {
      const y = hz + (height - hz) * k;
      const x = vx + (150 - vx) * k + (7 + k * 90);
      const s = Math.max(1, Math.round(k * 9));
      for (let r = 0; r < s * 2; r++) rect(c, r === 0 ? '#6e685e' : '#4e4842', x + Math.round((lean * r) / (s * 2)), y - s * 2 + r, s + 1, 1);
      oval(c, '#8a8178', x + s / 2, y, s + 2, Math.max(1, Math.round(s / 3)));
    }
    // A split across the road far down, still smouldering.
    strokePts(c, '#140e0c', ROAD_CRACK, 1);
    strokePts(c, '#5a1e0e', ROAD_CRACK);
  });
  const hot = hotLayers('ashp_road', height, [ROAD_CRACK]);
  const front = cached('ashp_road_front', height, (c) => {
    // Boulders at the bottom corners, dark against the road.
    for (const [x, y, rx, ry] of [[10, height - 4, 26, 14], [300, height - 2, 30, 18], [44, height, 14, 7]]) {
      oval(c, '#151212', x, y, rx, ry);
      oval(c, '#262120', x - 3, y - 2, rx - 5, ry - 4);
      rect(c, '#6a625b', x - rx * 0.5, y - ry + 1, rx, 1);
    }
  });
  // Where ash pours off the lips of the rock.
  const pours = [38, 74, 262, 300].map((x) => [x, x < 160 ? lTop(x) : rTop(x)]);
  return { hz, sky, land, hot, front, pours, vig: edgeShade('ashp_road', height, '8, 6, 6', 0.62) };
}
function drawRoad(ctx, time, height) {
  const p = roadParts(height);
  ctx.drawImage(p.sky, 0, 0);
  driftStrip(ctx, smokeStrip('ashp_rsmoke_hi', height, 0, 34, '#2a2324', '#221c1e', 81, 0.5), time, 2.4);
  soft(ctx, '255, 110, 40', 0.18 + 0.06 * Math.sin(time * 0.7), 90, p.hz - 24, 150, 38);
  driftStrip(ctx, smokeStrip('ashp_rsmoke_lo', height, 28, 60, '#4a3d38', '#3e3330', 83, 0.4), time, 4);
  ctx.drawImage(p.land, 0, 0);
  shimmer(ctx, p.land, time, p.hz - 5, p.hz + 3, 1);
  drawHot(ctx, p.hot, time);
  emberRise(ctx, time, [ROAD_CRACK[3]], 6, 9150, 50);
  // Ash sifting off the lips of the rock in thin falls, coming and going.
  ctx.fillStyle = '#a8a096';
  ctx.beginPath();
  p.pours.forEach(([x, y], i) => {
    if (Math.sin(time * 0.5 + i * 1.7) < -0.2) return;
    const len = 20 + i * 6;
    for (let k = 0; k < len; k += 2) {
      const yy = y + 2 + ((k + time * 20) % len);
      ctx.rect(Math.round(x + Math.sin(yy * 0.2 + i) * 0.6 + (k % 4 ? 0 : 1)), Math.round(yy), 1, 1);
    }
  });
  ctx.fill();
  // Now and then a gust comes down the cut and carries ash with it.
  const gust = Math.max(0, Math.sin(time * 0.35)) ** 4;
  if (gust > 0.05) {
    ctx.fillStyle = 'rgba(190, 182, 170, 0.7)';
    ctx.beginPath();
    for (let i = 0; i < Math.round(30 * gust); i++) {
      const x = ((hash(i + 9200) * W + time * 90) % (W + 20)) - 10;
      const y = p.hz + 4 + hash(i + 9210) * 70;
      ctx.rect(Math.round(x), Math.round(y), 3 + Math.round(hash(i + 9220) * 4), 1);
    }
    ctx.fill();
  }
  ctx.drawImage(p.front, 0, 0);
  ashFall(ctx, time, height, { n: 56, seed: 9300, speed: 8, wind: 6, colors: ['#c8c2b6', '#958d84'] });
  ctx.drawImage(p.vig, 0, 0);
}

// ----- the open flats -----
const FLATS_SKY = ramp('#231d1b', '#2b2420', '#342b26', '#3d322b', '#463931', '#504137', '#5a493d', '#645144', '#6e5a4b');
const FLATS_GROUND = ramp('#6e665e', '#655d56', '#5b544e', '#514b46', '#47423e', '#3e3936', '#35312f');
const FLATS_CAIRNS = [[300, 160, 2], [262, 102, 1.2], [226, 84, 0.7], [204, 76, 0.45], [190, 72, 0.3]];
function flatsParts(height) {
  const hz = 72;
  const sky = cached('ashp_flat_sky', height, (c) => pixels(c, hz + 4, (x, y) => stepped(FLATS_SKY, y / hz + (fbm(x / 60, y / 6, 61) - 0.5) * 0.18, x, y)));
  const EDGE = toRgb('#5c5148');
  const land = cached('ashp_flat_land', height, (c) => {
    pixels(c, height, (x, y) => {
      if (y < hz) return null;
      if (y === hz) return EDGE;
      const d = (y - hz) / (height - hz);
      // Combed flat by the wind: long thin streaks.
      const streak = vnoise(x / (30 + d * 140), y / (0.9 + d * 2), 63);
      // Ripples the wind has laid in the ash, like sand, finer far off.
      const rip = Math.sin(y * (2.2 - d * 1.4) + x * 0.03 + fbm(x / 18, y / 6, 64) * 4);
      return stepped(FLATS_GROUND, d * 0.95 + (streak - 0.5) * 0.4 + (rip > 0.8 ? -0.14 : rip < -0.85 ? 0.1 : 0), x, y);
    });
    // The cairns that mark the road, each smaller further off.
    for (const [x, y, s] of FLATS_CAIRNS.slice(1)) {
      const fog = Math.max(0, 1 - s * 1.4);
      cairn(c, x, y, s, hex(mixRgb(toRgb('#6e685e'), EDGE, fog)), hex(mixRgb(toRgb('#2a2524'), toRgb('#544a42'), fog)));
      oval(c, '#7a7168', x, y, 5 * s + 1, Math.max(1, Math.round(s)));
    }
    // A few stones half buried, and nothing else for miles.
    for (let i = 0; i < 14; i++) {
      const d = hash(i + 9400);
      const y = hz + 3 + d * (height - hz - 6);
      const x = hash(i + 9410) * W;
      if (x > 100 && x < 220 && y < 130) continue;
      oval(c, '#2e2a28', x, y, 1 + d * 3, Math.max(1, Math.round(d * 1.5)));
      rect(c, '#7a7168', x - d * 3, y + d * 1.5, 2 + d * 6, 1);
    }
  });
  const front = cached('ashp_flat_front', height, (c) => {
    const [x, y, s] = FLATS_CAIRNS[0];
    cairn(c, x, y, s, '#5e5850', '#1a1716');
    line(c, '#1a1414', x, y - 10 * s, x, y - 26 * s, 2);
    oval(c, '#7a7168', x, y, 14, 2);
    // A drift of ash, pale, along the bottom right.
    for (let xx = 230; xx < W; xx++) {
      const yy = height - 3 - Math.round(((xx - 230) / 90) * 8 + fbm(xx / 6, 0.7, 65) * 3);
      rect(c, '#5e5750', xx, yy, 1, height - yy);
      rect(c, '#8e867c', xx, yy, 1, 1);
    }
  });
  // The wall of the ash storm on the horizon, rolling.
  const wall = smokeStrip('ashp_flat_wall', height, hz - 50, hz + 3, '#3a2f28', '#28201b', 67, 0.9);
  return { hz, sky, land, front, wall, vig: edgeShade('ashp_flat', height, '14, 10, 8', 0.55) };
}
// A red rag on a pole, snapping in the wind.
function rag(ctx, time, x, y, s, gust) {
  for (let i = 0; i < Math.round(8 * s); i++) {
    const wave = Math.sin(time * (7 + gust * 6) - i * 0.9) * (0.3 + i * 0.12) * s;
    rect(ctx, i % 3 === 2 ? '#6a1a14' : '#9a2a1e', x + i, y + wave, 1, Math.max(1, Math.round(3 * s - i * 0.15)));
  }
}
function drawFlats(ctx, time, height) {
  const p = flatsParts(height);
  // A gust every so often: the wind gets up, then drops.
  const gust = Math.max(0, Math.sin((time / 14) * Math.PI * 2 - 1.2)) ** 3;
  ctx.drawImage(p.sky, 0, 0);
  // The sun, a pale coin behind the dust.
  soft(ctx, '230, 200, 150', 0.28 - gust * 0.12, 214, 6, 44, 44);
  oval(ctx, gust > 0.5 ? '#8a7660' : '#a08a6a', 236, 28, 6, 6);
  driftStrip(ctx, smokeStrip('ashp_fsmoke_hi', height, 0, 40, '#3a302b', '#322924', 91, 0.5), time, 6 + gust * 10);
  driftStrip(ctx, p.wall, time, 3 + gust * 6);
  ctx.drawImage(p.land, 0, 0);
  // Ash running along the ground in streaks.
  ctx.fillStyle = 'rgba(170, 160, 148, 0.75)';
  ctx.beginPath();
  const streaks = 26 + Math.round(gust * 40);
  for (let i = 0; i < streaks; i++) {
    const d = hash(i + 9500);
    const y = p.hz + 2 + d * (height - p.hz - 4);
    const x = ((hash(i + 9510) * (W + 40) + time * (50 + d * 70) * (1 + gust)) % (W + 40)) - 20;
    if (x > 112 && x < 208 && y < 128 && i % 3) continue;
    ctx.rect(Math.round(x), Math.round(y), 2 + Math.round(d * 6 + gust * 4), 1);
  }
  ctx.fill();
  // The rags on the cairns.
  for (const [x, y, s] of FLATS_CAIRNS.slice(1, 3)) {
    line(ctx, '#2a2422', x, y - 9 * s, x, y - 18 * s, 1);
    rag(ctx, time, x + 1, y - 18 * s, s * 0.8, gust);
  }
  ctx.drawImage(p.front, 0, 0);
  const [cx, cy, cs] = FLATS_CAIRNS[0];
  rag(ctx, time, cx + 1, cy - 26 * cs, cs * 0.7, gust);
  ashFall(ctx, time, height, { n: 70 + Math.round(gust * 50), seed: 9600, speed: 14, wind: 60 + gust * 90, sway: 2, colors: ['#c8c2b6', '#958d84'], big: 0.35 });
  // In a gust the air thickens with dust, more at the edges than the middle.
  if (gust > 0.02) {
    soft(ctx, '120, 104, 90', gust * 0.5, -120, -20, 220, height + 40);
    soft(ctx, '120, 104, 90', gust * 0.5, W - 100, -20, 220, height + 40);
    soft(ctx, '120, 104, 90', gust * 0.22, 0, p.hz - 30, W, 50);
  }
  ctx.drawImage(p.vig, 0, 0);
}

export const ASH_BACKDROPS = {
  // Rooms with `area: 'ashroad'` and no `battleArea` of their own: the burnt heath.
  // (The first version, the wide road under the smoke, is kept as `ashroad_plain`.) (draft)
  ashroad: (ctx, time, height) => drawHeath(ctx, time, height, false),
  ashroad_plain: (ctx, time, height) => drawAsh(ctx, time, height, false),
  ashroad_tideline: (ctx, time, height) => drawHeath(ctx, time, height, true),
  ashroad_orchard: drawOrchard,
  ashroad_cinders: drawCinders,
  ashroad_road: drawRoad,
  ashroad_flats: drawFlats,
  // The Lum's (`backdrop: 'ashroad_gate'` in src/data/enemies/the_lum.js): the town gate.
  ashroad_gate: (ctx, time, height) => drawAsh(ctx, time, height, true),
  // (draft, 24 Nov 2026) The Ashwater (rooms rv_*): the grey river valley.
  ashroad_river: drawRiver,
};
