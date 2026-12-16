import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { animationFrame } from '../engine/animations.js';
import { tsukiParts } from './tsukiVista.js';

// (draft, 12 Dec 2026) THE WAY DOWN FROM THE BELL (sh_float_down in screenHall.js), as a whole-screen vision,
// 'petalDrift'. Moods, one after the other (each fades into the next over most of a second):
//   'lift'     low down at the cliff's lip, looking up: her umbrella snaps full, a column of petals roars up
//              out of the drop, and the three of you go up with it; the lip falls away below.
//   'over'     far off and wide: three small figures under one umbrella, out over the whole evening valley.
//              Mount Tsuki behind, its white a little lower than it was; the paddy steps and the river
//              catching the last of the light; windows coming on one by one all down the valley.
//   'close'    the three of you, near: Ves holding her umbrella up, you holding her other hand, Bramble holding
//              yours and swinging on the end, his hair everywhere, the sky going to night behind.
//   'descent'  Petalford coming up to meet you in the dark: roofs, the square with the tables carried out,
//              people looking up and pointing.
//   'cover'    the same, lost in blossom (the scene's petal wipe takes over from it).
// (16 Dec 2026) The three are their ordinary game sprites, the room's own float frames (see `drawTrio` below).
// Everything is painted at the game's own pixel size on a hidden canvas and put on the screen whole, so one mood can
// fade into the next.

export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const rgb = (c, a = 1) => `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`;
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const wrap = (v, m) => ((v % m) + m) % m;
export const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const dot = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };
// Smooth noise along a line, 0 to 1.
export function n1(v, seed, scale) {
  const f = v / scale;
  const i = Math.floor(f);
  const u = (f - i) * (f - i) * (3 - 2 * (f - i));
  return hash(i * 3.1 + seed) * (1 - u) + hash((i + 1) * 3.1 + seed) * u;
}

let P = null;
export const parts = () => (P ??= tsukiParts());

// --- The three of you -------------------------------------------------------------------------------
// (16 Dec 2026) Their ordinary game sprites, the very frames the room shows when they float ('shp_trio_float',
// screenHallProps.js: Ves's floatHandA/B under her open umbrella, your holdA/B holding her hand, Bramble hanging on
// to your other hand): nothing redrawn, nothing smoothed, their own four frames (0.25 s each) the only life in them.
// `scale` 1 far off (the size they walk about at), 2 near, every pixel a square; the point given is the middle of
// Ves. Only the evening light is laid over them, inside their own outline (`warm` down the sun's side, `cool` the
// other, `dim`, `under` a town's light from below). The bay glide (bayVisions.js) draws them with these too.
export const TRIO_SPRITE_W = 41;
export const TRIO_SPRITE_H = 44;
export const TRIO_SPRITE_MID = { x: 8, y: 15 };
let trioBuf = null;
export function trioSprite(t, o = {}) {
  const w = TRIO_SPRITE_W;
  const h = TRIO_SPRITE_H;
  trioBuf ??= makeCanvas(w, h);
  const g = trioBuf.getContext('2d', { willReadFrequently: true });
  g.save();
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  const f = animationFrame('shp_trio_float', Math.max(0, t), 0.25);
  if (f) g.drawImage(f, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  const side = g.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, `rgba(255, 168, 96, ${((o.warm ?? 0.25) * 0.8).toFixed(3)})`);
  side.addColorStop(0.5, 'rgba(255, 168, 96, 0)');
  side.addColorStop(0.55, 'rgba(30, 40, 110, 0)');
  side.addColorStop(1, `rgba(30, 40, 110, ${(o.cool ?? 0.3).toFixed(3)})`);
  g.fillStyle = side;
  g.fillRect(0, 0, w, h);
  if (o.dim) { g.fillStyle = `rgba(24, 28, 84, ${o.dim.toFixed(3)})`; g.fillRect(0, 0, w, h); }
  if (o.under) {
    const up = g.createLinearGradient(0, h, 0, h * 0.3);
    up.addColorStop(0, `rgba(255, 196, 110, ${o.under.toFixed(3)})`);
    up.addColorStop(1, 'rgba(255, 196, 110, 0)');
    g.fillStyle = up;
    g.fillRect(0, 0, w, h);
  }
  g.restore();
  return trioBuf;
}
export function drawTrio(g, x, y, scale, t, o) {
  const s = Math.max(1, Math.round(scale));
  const c = trioSprite(t, o);
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(c, Math.round(x - TRIO_SPRITE_MID.x * s), Math.round(y - TRIO_SPRITE_MID.y * s), TRIO_SPRITE_W * s, TRIO_SPRITE_H * s);
  g.restore();
}
// How they move, the same in every mood: Bramble's swing on the end of the chain.
export const trioMotion = (t) => ({ swing: Math.sin(t * 2.7) * 0.9 + Math.sin(t * 4.3) * 0.25 });

// --- Sky, far things --------------------------------------------------------------------------------
// The sky, from the gold of the evening (k 0) through the afterglow (0.5) to the night (1): top to horizon.
const SKIES = [
  [[70, 86, 170], [148, 112, 176], [238, 150, 116], [255, 214, 146]],
  [[34, 42, 118], [84, 72, 150], [186, 108, 134], [246, 168, 124]],
  [[9, 14, 50], [18, 28, 84], [40, 46, 116], [86, 74, 134]],
];
export function skyColours(k) {
  const a = k < 0.5 ? SKIES[0] : SKIES[1];
  const b = k < 0.5 ? SKIES[1] : SKIES[2];
  const u = k < 0.5 ? k * 2 : (k - 0.5) * 2;
  return a.map((c, i) => mix(c, b[i], u));
}
const STARS = Array.from({ length: 120 }, (_, i) => ({ x: hash(i + 800) * W, y: hash(i + 801) * H, b: 0.4 + hash(i + 802) * 0.6, p: hash(i + 803) * 6.3, big: hash(i + 804) > 0.9 }));
export function sky(g, t, k, horizon, rise = 0) {
  const cols = skyColours(k);
  const grad = g.createLinearGradient(0, Math.min(0, horizon - 150), 0, horizon);
  grad.addColorStop(0, rgb(cols[0]));
  grad.addColorStop(0.45, rgb(cols[1]));
  grad.addColorStop(0.82, rgb(cols[2]));
  grad.addColorStop(1, rgb(cols[3]));
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  const night = clamp((k - 0.2) / 0.8) ** 1.4;
  if (night > 0.02) {
    for (const s of STARS) {
      const y = wrap(s.y + rise * 0.15, H);
      if (y > horizon - 10) continue;
      const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + s.p);
      const high = 1 - clamp(y / Math.max(1, horizon)) * 0.6;
      g.fillStyle = `rgba(255, 250, 240, ${(night * s.b * tw * high).toFixed(3)})`;
      g.fillRect(Math.round(s.x), Math.round(y), 1, 1);
      if (s.big && night > 0.5) { g.fillRect(Math.round(s.x) - 1, Math.round(y), 3, 1); g.fillRect(Math.round(s.x), Math.round(y) - 1, 1, 3); }
    }
  }
}
// Clouds: lit along the top by what light there is, their bellies in the afterglow.
const CLOUDS = Array.from({ length: 9 }, (_, i) => ({ x: hash(i + 30) * (W + 160), y: hash(i + 31), w: 34 + hash(i + 32) * 58, s: 0.5 + hash(i + 33) }));
export function clouds(g, t, k, top, bottom, drift, speed = 2, alpha = 0.8) {
  const p = parts();
  const lit = mix([255, 226, 196], [150, 152, 214], k);
  const belly = mix([232, 132, 112], [70, 70, 140], k);
  CLOUDS.forEach((c, i) => {
    const x = wrap(c.x + t * speed * c.s - drift, W + 160) - 100;
    const y = lerp(top, bottom, c.y);
    p.blob(g, p.cloudLobes(x, y, c.w, i), lit, alpha - k * 0.25, belly, 0.4);
  });
}
// The mountain: its foot at `footY`, `scale` its size, the gold of the evening on its snow going over to the
// night's blue; `snow` how far the white has crept down.
export function mountain(g, x, footY, scale, k, snow = 0.6) {
  const p = parts();
  const mw = Math.round(p.MW * scale);
  const mh = Math.round(p.MH * scale);
  const mx = Math.round(x - mw * 0.55);
  const my = Math.round(footY - mh);
  g.save();
  g.imageSmoothingEnabled = false;
  g.drawImage(p.mountain, mx, my, mw, mh);
  g.globalAlpha = clamp(1 - k * 0.9) * 0.9;
  g.drawImage(p.layer('mountainDusk', () => p.recolour(p.mountain, p.sunsetSnow)), mx, my, mw, mh);
  g.globalAlpha = clamp(k * 1.25) * 0.92;
  g.drawImage(p.layer('mountainNight', () => p.recolour(p.mountain, p.moonlit)), mx, my, mw, mh);
  if (p.creep && snow > 0) {
    g.globalAlpha = snow * (1 - k * 0.45);
    g.drawImage(p.creep, mx, my, mw, mh);
  }
  g.restore();
}
// A line of far hills in blossom, as a ragged skyline down to `base`.
export function hills(g, horizon, drift, layer, k, height = 20) {
  const lit = layer ? [226, 150, 150] : [214, 160, 176];
  const dark = layer ? [44, 36, 96] : [52, 46, 110];
  const c0 = rgb(mix(lit, dark, k));
  const c1 = rgb(mix(mix(lit, [120, 70, 120], 0.45), mix(dark, [20, 16, 60], 0.4), k));
  const top = rgb(mix([255, 206, 170], [96, 92, 160], k));
  for (let x = 0; x < W; x++) {
    const wx = x + drift + layer * 500;
    const h = height * (0.3 + 0.7 * n1(wx, 51 + layer * 9, 52)) + n1(wx, 61 + layer, 8) * 3;
    const y = Math.round(horizon - h + layer * 5);
    dot(g, c0, x, y, 1, Math.max(1, horizon - y + 8));
    dot(g, c1, x, y + Math.ceil(h * 0.55), 1, Math.max(1, horizon - y + 8 - Math.ceil(h * 0.55)));
    if (hash(Math.floor(wx) * 1.7 + layer) > 0.45) dot(g, top, x, y, 1, 1);
  }
}
export function mist(g, t, y, color, alpha, seed, n = 9, thick = 5, speed = 1.4) {
  const p = parts();
  const lobes = [];
  for (let i = 0; i < n; i++) {
    const cx = wrap((i * (W + 160)) / n + hash(i + seed) * 40 + t * speed, W + 160) - 80;
    lobes.push([cx, y + (hash(i + seed + 40) - 0.5) * 5, 34 + hash(i + seed + 60) * 40, thick * (0.6 + hash(i + seed + 80) * 0.8)]);
  }
  p.blob(g, lobes, color, alpha);
  p.blob(g, lobes.map(([cx, cy, rx, ry]) => [cx, cy, rx * 0.6, ry * 0.5]), color, alpha * 0.8);
}

// --- Petals -----------------------------------------------------------------------------------------
export const PETALS = [[249, 169, 198], [255, 198, 218], [255, 226, 236], [238, 141, 178]];
// One petal, tumbling: `size` 1 (a speck) to 5 (near the glass), `turn` which way up it is this moment.
export function petal(g, x, y, size, turn, c, alpha) {
  const X = Math.round(x);
  const Y = Math.round(y);
  g.fillStyle = rgb(c, alpha);
  if (size <= 1) { g.fillRect(X, Y, 1, 1); return; }
  if (size === 2) {
    if (turn === 0) g.fillRect(X, Y, 2, 1);
    else if (turn === 1) g.fillRect(X, Y, 1, 2);
    else if (turn === 2) { g.fillRect(X, Y, 2, 1); g.fillRect(X + 1, Y - 1, 1, 1); } else g.fillRect(X, Y, 1, 1);
    return;
  }
  const [w, h] = size === 3 ? [[3, 2], [2, 3], [3, 1], [2, 2]][turn] : [[6, 4], [4, 6], [6, 2], [5, 5]][turn];
  g.fillRect(X + 1, Y, w - 2 || 1, h);
  g.fillRect(X, Y + (h > 2 ? 1 : 0), w, Math.max(1, h - (h > 2 ? 2 : 0)));
  g.fillStyle = rgb(mix(c, [255, 255, 255], 0.55), alpha);
  g.fillRect(X + 1, Y + (h > 2 ? 1 : 0), Math.max(1, Math.floor(w / 2) - 1), 1);
  if (size > 3) { g.fillStyle = rgb(mix(c, [190, 80, 130], 0.5), alpha); g.fillRect(X + w - 2, Y + h - 1 - (h > 2 ? 1 : 0), 1, 1); }
}
// A layer of them going by: `vx`, `vy` pixels a second, `sway` how far they wander, `dim` how much night is on them.
export function petals(g, t, o) {
  const m = 24;
  for (let i = 0; i < o.n; i++) {
    const s = o.seed + i;
    const sp = 0.6 + hash(s * 3.1) * 0.8;
    const x = wrap(hash(s * 1.7) * (W + m * 2) + t * o.vx * sp + Math.sin(t * (1 + hash(s)) + i) * o.sway, W + m * 2) - m;
    const y = wrap(hash(s * 2.3) * (H + m * 2) + t * o.vy * sp + Math.cos(t * (0.8 + hash(s + 5)) + i * 2) * o.sway * 0.6, H + m * 2) - m;
    if (o.band && (y < o.band[0] || y > o.band[1])) continue;
    const c = mix(PETALS[i % 4], [112, 104, 170], (o.dim ?? 0) * 0.65);
    const turn = Math.floor(t * (3 + hash(s + 9) * 4) + i) % 4;
    if (o.streak) {
      const len = Math.hypot(o.vx, o.vy) || 1;
      for (let q = 3; q >= 1; q--) petal(g, x - (o.vx / len) * q * o.streak, y - (o.vy / len) * q * o.streak, Math.max(1, o.size - 1), turn, c, (o.alpha ?? 1) * (0.34 - q * 0.08));
    }
    petal(g, x, y, o.size, turn, c, o.alpha ?? 1);
  }
}

// --- 'lift': the cliff's lip ------------------------------------------------------------------------
// The ledge beside the steps, painted once: grass along its top, the rock falling away under it on the right,
// a cedar and a stone lantern (unlit) back from the edge. `LIP_TOP` is where the grass is, down the picture.
const LIP_W = 230;
const LIP_H = 340;
const LIP_TOP = 124;
let lip = null;
function paintLip() {
  const c = makeCanvas(LIP_W, LIP_H);
  const g = c.getContext('2d');
  const top = (x) => LIP_TOP + n1(x, 7, 34) * 5 + (x > 150 ? ((x - 150) / 52) ** 2 * 9 : 0);
  const edge = (y) => 202 - (y - LIP_TOP) * 0.3 + (n1(y, 3, 16) - 0.5) * 16 - Math.max(0, 1 - (y - LIP_TOP) / 14) * -6;
  const ROCK = [[196, 146, 124], [150, 108, 112], [116, 82, 104], [76, 54, 88]];
  for (let y = LIP_TOP - 2; y < LIP_H; y++) {
    const xe = Math.round(edge(y));
    for (let x = 0; x < xe; x++) {
      if (y < top(x)) continue;
      const d = (xe - x) / 40;
      // Beds of rock of uneven thickness, tilted and wandering, each with its own tone; a crack here and there; the
      // face's edge catching what light there is, the inside of the hill darker.
      const v = y + x * 0.16 + n1(x, 13, 46) * 22 + n1(x + y, 29, 17) * 6;
      const bedAt = v / 19 + n1(v, 37, 60) * 2.4;
      const bed = Math.floor(bedAt);
      const inBed = bedAt - bed;
      const cx = x + n1(y, 41 + bed, 14) * 8;
      const crack = hash(Math.floor(cx / 23) * 7.1 + bed * 3.3) > 0.6 && Math.floor(cx) % 23 === Math.floor(hash(bed * 9.9) * 23);
      let tone = 1 + Math.floor(hash(bed * 5.7) * 2);
      if (inBed < 0.09) tone = Math.max(0, tone - 1);
      if (inBed > 0.93 || crack) tone = 3;
      if (d < 0.1) tone = Math.max(0, tone - 1);
      if (n1(x + bed * 31, 53, 6) * n1(y, 59, 5) > 0.55) tone = Math.min(3, tone + 1);
      const deep = clamp((y - LIP_TOP) / 210);
      g.fillStyle = rgb(mix(ROCK[tone], [44, 34, 76], deep * 0.5 + clamp(d / 7) * 0.3));
      g.fillRect(x, y, 1, 1);
    }
  }
  // Ledges of rock sticking out of the face, with grass on them.
  for (let i = 0; i < 5; i++) {
    const y = LIP_TOP + 30 + i * 38 + Math.round(hash(i + 3) * 14);
    const xe = Math.round(edge(y));
    const w = 6 + Math.round(hash(i + 9) * 8);
    for (let r = 0; r < 4; r++) dot(g, rgb(ROCK[r < 1 ? 0 : 2]), xe - 2, y + r, w - r * 2, 1);
    dot(g, '#7e9a54', xe - 1, y - 1, w - 2, 1);
    dot(g, '#f9a9c6', xe + 2 + (i % 3), y - 1, 1, 1);
  }
  // The cedar, back from the edge: one layered cone, its trunk showing only under the crown.
  const cedar = (cx, base, hgt, wdt, seed) => {
    dot(g, '#3a2620', cx - 2, base - 14, 5, 16);
    dot(g, '#6a4630', cx - 2, base - 14, 2, 16);
    const tiers = Math.round(hgt / 11);
    const apex = base - 10 - hgt;
    // Boughs from the top down, each a drooping skirt of needles wider than the one above, ragged along its hem.
    for (let j = 0; j < tiers; j++) {
      const y0 = apex + (j / tiers) * hgt - 3;
      const th = hgt / tiers + 7;
      const reach = wdt * ((j + 1) / tiers) ** 0.85;
      for (let r = 0; r < th; r++) {
        const u = r / th;
        const half = 1 + reach * u ** 0.75;
        for (let dx = -Math.ceil(half); dx <= half; dx++) {
          const rag = hash(seed + j * 17 + dx * 3.3) * 4 * u;
          if (Math.abs(dx) > half - rag * 0.5) continue;
          if (r > th - 1 - rag) continue;
          const side = dx / half;
          const n = hash(seed + dx * 7.7 + (y0 + r) * 3.1);
          let col = '#234438';
          if (u > 0.72) col = n > 0.5 ? '#16302c' : '#1c3a32';
          else if (side < -0.25 && u < 0.6) col = n > 0.6 ? '#6c9460' : '#44705a';
          else if (u < 0.3) col = n > 0.5 ? '#3a6450' : '#2c5244';
          else if (n > 0.8) col = '#2e5646';
          if (side < -0.7 && n > 0.55 && u < 0.7) col = '#d8b472';
          g.fillStyle = col;
          g.fillRect(Math.round(cx + dx), Math.round(y0 + r), 1, 1);
        }
      }
    }
    dot(g, '#234438', cx, apex - 5, 1, 4);
  };
  cedar(22, top(22) + 2, 108, 30, 11);
  cedar(74, top(74) + 1, 74, 21, 47);
  // The stone lantern (nobody has lit it).
  const lx = 118;
  const ly = Math.round(top(lx)) + 1;
  const ST = ['#5a5266', '#847a86', '#a89a9c', '#d8b89c'];
  dot(g, ST[0], lx - 7, ly - 3, 15, 3); dot(g, ST[2], lx - 7, ly - 3, 15, 1);
  dot(g, ST[1], lx - 3, ly - 14, 7, 11); dot(g, ST[2], lx - 3, ly - 14, 2, 11); dot(g, ST[0], lx + 2, ly - 14, 2, 11);
  dot(g, ST[1], lx - 6, ly - 17, 13, 3); dot(g, ST[2], lx - 6, ly - 17, 13, 1);
  dot(g, ST[1], lx - 5, ly - 26, 11, 9); dot(g, '#2a2440', lx - 3, ly - 24, 7, 6); dot(g, ST[1], lx, ly - 24, 1, 6);
  dot(g, ST[2], lx - 5, ly - 26, 2, 9);
  for (let r = 0; r < 5; r++) dot(g, r === 0 ? ST[3] : r < 3 ? ST[2] : ST[0], lx - 10 + r * 2 - (r === 4 ? -8 : 0), ly - 27 - (4 - r), r === 4 ? 1 : 21 - r * 4, 1);
  dot(g, ST[0], lx - 10, ly - 27, 21, 1);
  dot(g, ST[1], lx - 1, ly - 34, 3, 3); dot(g, ST[3], lx - 1, ly - 34, 1, 1);
  dot(g, '#7e9a54', lx - 6, ly - 18, 4, 1); dot(g, '#7e9a54', lx + 3, ly - 4, 4, 1);
  // The grass along the top: lit by the last of the sun, tufts over the edge, blossom fallen in it.
  for (let x = 0; x < 206; x++) {
    const y = Math.round(top(x));
    if (x >= edge(y + 1) + 3) continue;
    const thick = 5 + Math.round(n1(x, 23, 9) * 3) + (x > 192 ? Math.round((x - 192) * 0.5 * hash(x)) : 0);
    for (let r = 0; r < thick; r++) {
      const n = hash(x * 5.1 + r * 9.7);
      g.fillStyle = r === 0 ? (n > 0.4 ? '#e2cc7c' : '#b4c468') : r < 3 ? (n > 0.5 ? '#86a452' : '#6c8e4a') : (n > 0.5 ? '#4e7046' : '#3c5a44');
      g.fillRect(x, y + r, 1, 1);
    }
    if (hash(x * 2.3) > 0.62) dot(g, hash(x) > 0.5 ? '#e2cc7c' : '#86a452', x, y - 1 - Math.round(hash(x * 7) * 2), 1, 2);
    if (hash(x * 4.9) > 0.86) dot(g, ['#f9a9c6', '#ffc6da', '#ffe2ec'][x % 3], x, y + Math.round(hash(x * 3) * 3), 2, 1);
  }
  return c;
}
// The column of warm air coming up out of the drop, full of petals: fast pale streaks and petals with tails,
// wider the higher it goes. `front` draws the half of it that's nearer than the three of you.
export function column(g, t, x0, power, front) {
  const seed = front ? 1200 : 1100;
  if (!front) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const glow = g.createLinearGradient(x0 - 70, 0, x0 + 70, 0);
    glow.addColorStop(0, 'rgba(255, 190, 200, 0)');
    glow.addColorStop(0.5, `rgba(255, 206, 210, ${(0.2 * power).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255, 190, 200, 0)');
    g.fillStyle = glow;
    g.fillRect(x0 - 70, 0, 140, H);
    g.restore();
  }
  // The air itself: a few pale ribbons winding up it, slowly turning.
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < (front ? 2 : 3); k++) {
    for (let y = H; y > -4; y -= 2) {
      const up = 1 - y / H;
      const ph = y * 0.021 + t * 4.2 + k * 2.1 + (front ? 1 : 0);
      const x = x0 + Math.sin(ph) * (12 + up * 40);
      const wide = 2 + Math.round((1 + Math.cos(ph)) * (front ? 2 : 3));
      g.fillStyle = `rgba(255, ${k % 2 ? 214 : 236}, ${k % 2 ? 226 : 240}, ${((front ? 0.1 : 0.13) * power * (0.4 + 0.6 * Math.abs(Math.cos(ph)))).toFixed(3)})`;
      g.fillRect(Math.round(x - wide / 2), y, wide, 2);
    }
  }
  g.restore();
  const n = Math.round((front ? 26 : 44) * power);
  for (let i = 0; i < n; i++) {
    const s = seed + i;
    const speed = 240 + hash(s) * 260;
    const y = H + 30 - wrap(t * speed + hash(s + 1) * (H + 80), H + 80);
    const up = 1 - y / H;
    const x = x0 + (hash(s + 2) - 0.5) * (56 + up * 60) + Math.sin(t * 3 + i) * 3;
    const len = 12 + hash(s + 3) * 30;
    g.fillStyle = `rgba(255, ${i % 3 ? 240 : 214}, ${i % 3 ? 244 : 226}, ${((front ? 0.34 : 0.22) * power * (0.5 + hash(s + 4) * 0.5)).toFixed(3)})`;
    g.fillRect(Math.round(x), Math.round(y), 1, Math.round(len));
  }
  const m = Math.round((front ? 46 : 90) * power);
  for (let i = 0; i < m; i++) {
    const s = seed + 300 + i;
    const speed = 110 + hash(s) * 190;
    const y = H + 20 - wrap(t * speed + hash(s + 1) * (H + 50), H + 50);
    const up = 1 - y / H;
    const x = x0 + Math.sin(y * 0.035 + hash(s + 2) * 6.3 + t * 1.5) * (14 + up * 46) * (0.4 + hash(s + 3) * 0.6);
    const size = front ? (i % 5 === 0 ? 5 : 3) : 2 + (i % 3 === 0 ? 1 : 0);
    const turn = Math.floor(t * 9 + i) % 4;
    petal(g, x, y + size * 2.4, Math.max(1, size - 1), turn, PETALS[i % 4], 0.3);
    petal(g, x, y, size, turn, PETALS[i % 4], 1);
  }
}
function drawLift(g, t, mt) {
  const rise = ease((mt - 0.55) / 4.6);
  const horizon = Math.round(168 + rise * 30);
  sky(g, t, 0.06, horizon);
  // The sun, gone behind the hills on the left: its glow.
  const sun = g.createRadialGradient(46, horizon + 4, 4, 46, horizon + 4, 170);
  sun.addColorStop(0, 'rgba(255, 232, 170, 0.75)');
  sun.addColorStop(0.35, 'rgba(255, 180, 110, 0.32)');
  sun.addColorStop(1, 'rgba(255, 150, 100, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, H);
  clouds(g, t, 0.05, 20 + rise * 26, 120 + rise * 30, 0, 3);
  mountain(g, 112, horizon + 10, 0.86, 0.05, 0.6);
  hills(g, horizon, 30, 0, 0.05, 24);
  hills(g, horizon + 6, 90, 1, 0.08, 18);
  // The valley down past the edge, in haze.
  const haze = g.createLinearGradient(0, horizon + 8, 0, H + 40);
  haze.addColorStop(0, 'rgb(232, 166, 150)');
  haze.addColorStop(1, 'rgb(128, 86, 132)');
  g.fillStyle = haze;
  g.fillRect(0, horizon + 8, W, H);
  mist(g, t, horizon + 14, [255, 222, 196], 0.4, 500, 9, 5);
  mist(g, t, horizon + 34, [255, 206, 190], 0.3, 540, 8, 7, 2);
  // The lip, falling away below as you go up.
  lip ??= paintLip();
  const lipY = Math.round(170 - LIP_TOP + rise * 200);
  const shake = mt > 0.3 && mt < 0.9 ? Math.round(Math.sin(mt * 70) * 1.5 * (1 - (mt - 0.3) / 0.6)) : 0;
  const power = clamp(0.35 + mt * 1.6);
  column(g, t, 232, power, false);
  if (lipY < H) g.drawImage(lip, shake, lipY);
  // The three of you: her umbrella snapping full, then up.
  // (Half shut from the jump, the air starts to fill it, then it snaps full, over-opens a touch and settles.)
  const open = mt < 0.3 ? 0.32 + 0.16 * ease(mt / 0.3) : mt < 0.75 ? 0.48 + 0.66 * ease((mt - 0.3) / 0.22) - 0.14 * ease((mt - 0.52) / 0.2) : 1;
  const m = trioMotion(t);
  const yank = mt > 0.3 ? Math.sin(Math.min(1, (mt - 0.3) / 0.5) * Math.PI) * -7 : 0;
  const x = 200 + Math.sin(t * 1.1) * 5 * rise;
  const y = 106 - rise * 26 + yank + Math.sin(t * 2.1) * 2.5 * clamp(mt - 0.5);
  drawTrio(g, x, y, 2, t, { ...m, swing: m.swing * clamp(mt - 0.4), kicking: mt < 0.5 ? 0.15 : 1, open, warm: 0.34, cool: 0.16 });
  column(g, t, 232, power, true);
  // Grass and blossom torn off the lip as it goes.
  if (mt > 0.3 && lipY < H) {
    for (let i = 0; i < 26; i++) {
      const life = (mt - 0.3) * (0.7 + hash(i + 70) * 0.8);
      if (life > 1.6) continue;
      const bx = 150 + hash(i + 71) * 70 + life * (20 + hash(i + 72) * 40);
      const by = lipY + LIP_TOP - life * (60 + hash(i + 73) * 90) + life * life * 14;
      dot(g, i % 3 ? rgb(PETALS[i % 4]) : '#a4bc62', bx, by, i % 3 ? 2 : 1, i % 3 ? 1 : 2);
    }
  }
  petals(g, t, { n: 26, seed: 20, vx: 14, vy: -90 - rise * 60, size: 2, sway: 5, alpha: 0.9 });
  petals(g, t, { n: 8, seed: 60, vx: 26, vy: -170 - rise * 60, size: 5, sway: 8, streak: 5, alpha: 0.95 });
}

// --- 'over': the whole valley -------------------------------------------------------------------------
// The valley floor from high up, painted once in the evening's colours: the far end still in the light, the near
// end already in shadow. The river comes down the middle of it; the paddy steps climb the left; hamlets along
// the road, and Petalford low on the right. `VAL_LIGHTS` are its windows, in the order they come on.
const VAL_W = 440;
const VAL_H = 134;
const riverX = (s) => 318 - 168 * s ** 1.15 + Math.sin(s * 6.5 + 0.6) * 28 * (0.25 + s);
const riverHalf = (s) => 0.7 + s * 3 + s * s * 15;
const VAL_LIGHTS = [];
let valley = null;
function paintValley() {
  const c = makeCanvas(VAL_W, VAL_H);
  const g = c.getContext('2d');
  const far = [214, 152, 168];
  const mid = [150, 98, 142];
  const near = [66, 48, 100];
  const ground = (s) => (s < 0.45 ? mix(far, mid, s / 0.45) : mix(mid, near, (s - 0.45) / 0.55));
  for (let y = 0; y < VAL_H; y++) { g.fillStyle = rgb(ground(y / VAL_H)); g.fillRect(0, y, VAL_W, 1); }
  // The paddy steps, up the valley's left side (second pass, 12 Dec 2026): a hillside cut into terraces that
  // follow its contours, bowing toward you over the spur in the middle; each a long flat of still water holding
  // the sky (gold far off, rose, then lavender near), its low wall (the riser up to the next one) a strip of earth
  // and grass along its far side with the sun catching the lip; short banks across the water dividing the fields;
  // a few green rows of new rice. Each step stops at its own place at either end, so the edges go down in stairs.
  const PADDY_N = 17;
  const terraceAt = (x, y) => {
    const c = y - 17 * Math.exp(-(((x - 96) / 58) ** 2)) - (n1(x, 5, 30) - 0.5) * 5 + x * 0.04 + 6;
    if (c < 8 || c > 112) return null;
    const f = PADDY_N * ((c - 8) / 104) ** 0.8;
    const j = Math.floor(f);
    const mid = 100 + (hash(j * 7.1 + 3) - 0.5) * 16 + j * 1.5;
    let hw = (30 + 78 * (j / PADDY_N) ** 0.75) * (0.84 + hash(j * 2.9 + 1) * 0.3);
    if (j >= 14) hw *= 1 - (j - 13) * 0.17;
    const edge = hw - Math.abs(x - mid);
    return edge > 0 ? { j, fr: f - j, edge } : null;
  };
  const inPaddy = (x, y, grow = 1) => { const p = terraceAt(x, y); return !!p && p.edge > (grow < 1 ? 3 : 0); };
  for (let y = 8; y < 122; y++) {
    const s = y / VAL_H;
    for (let x = 0; x < 230; x++) {
      const p = terraceAt(x, y);
      if (!p) continue;
      const near = p.j / PADDY_N;
      const riser = 0.12 + 0.1 * (1 - near);
      let col;
      const green = hash(p.j * 9.3 + 4) < 0.3;
      if (p.fr < riser * 0.45) col = mix([214, 200, 128], [150, 140, 120], s); // the lip, catching the sun
      else if (p.fr < riser + 0.06) col = mix([78, 92, 62], [48, 46, 74], s); // the wall's face, in its own shadow
      else if (p.edge < 1.4) col = mix([132, 120, 92], [74, 64, 96], s); // the field's end, earth
      else {
        // The water: the sky in it, a little brighter just under the wall, darker toward its near edge.
        col = near < 0.45 ? mix([248, 214, 160], [232, 168, 160], near / 0.45) : mix([232, 168, 160], [160, 156, 216], (near - 0.45) / 0.55);
        col = mix(col, [255, 240, 200], clamp(1 - x / 160) * 0.25);
        col = mix(col, [255, 255, 236], (hash(p.j * 3.3) - 0.5) * 0.2);
        // (Some steps are already green with young rice, not water.)
        if (green) col = mix(mix([150, 168, 96], [92, 104, 96], s), col, 0.25 + (hash(x * 1.3 + p.j) > 0.7 ? 0.15 : 0));
        if (p.fr < riser + 0.14) col = mix(col, [255, 250, 230], 0.35);
        else if (p.fr > 0.86) col = mix(col, [120, 100, 150], 0.25);
        // Banks across it between fields; rows of new rice.
        const period = 20 + p.j * 2.5 + hash(p.j * 1.9) * 18;
        const bank = Math.floor(x + hash(p.j * 5.7) * 60 + (p.fr - 0.5) * 3);
        if (bank % Math.round(period) === 0 && hash(Math.floor(bank / period) + p.j * 11) > 0.35) col = mix([112, 118, 82], [70, 66, 92], s);
        else if (!green && hash(x * 3.1 + y * 7.7) > 0.93 && p.fr > 0.4) col = mix(col, [120, 160, 96], 0.5);
      }
      g.fillStyle = rgb(col);
      g.fillRect(x, y, 1, 1);
    }
  }
  // Blossom, everywhere else: treetops in clumps, small and pale far off, big and dusky near; cedars among them.
  const clumps = [];
  for (let i = 0; i < 2100; i++) {
    const y = hash(i * 1.3 + 1) ** 0.85 * (VAL_H + 6);
    const x = hash(i * 2.7 + 2) * VAL_W;
    const s = clamp(y / VAL_H);
    if (inPaddy(x, y, 0.93)) continue;
    if (Math.abs(x - riverX(s)) < riverHalf(s) + 1) continue;
    clumps.push([x, y, s, i]);
  }
  clumps.sort((a, b) => a[1] - b[1]);
  const clump = ([x, y, s, i]) => {
    const r = 1 + s * 6.5 * (0.6 + hash(i + 0.5) * 0.7);
    const cedar = hash(i * 9.1) < 0.16;
    let base = cedar ? mix([92, 122, 110], [28, 40, 72], s) : mix([236, 176, 196], [98, 66, 126], s ** 0.8);
    base = mix(base, [255, 255, 255], (hash(i * 4.4) - 0.5) * 0.14);
    const pool = n1(x + y * 1.7, 71, 70) * n1(y * 2.3 - x * 0.4, 73, 50);
    base = pool > 0.3 ? mix(base, [255, 214, 190], (pool - 0.3) * 0.9 * (1 - s * 0.6)) : mix(base, [50, 34, 90], (0.3 - pool) * 0.8);
    const lit = mix(base, cedar ? [190, 190, 130] : [255, 222, 196], 0.5 * (1 - s * 0.7));
    const shade = mix(base, [44, 30, 84], 0.42);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      const hw = Math.sqrt(Math.max(0, r * r - dy * dy)) + (hash(i + dy * 3.3) - 0.5) * Math.min(2, r * 0.4);
      if (hw < 0.4) continue;
      g.fillStyle = rgb(dy > r * 0.3 ? shade : base);
      g.fillRect(Math.round(x - hw), Math.round(y + dy), Math.max(1, Math.round(hw * 2)), 1);
      if (dy < -r * 0.15) { g.fillStyle = rgb(lit); g.fillRect(Math.round(x - hw), Math.round(y + dy), Math.max(1, Math.round(hw * 0.95)), 1); }
    }
  };
  clumps.forEach(clump);
  // The river: gold where it comes out of the far light, rose in the middle, steel blue near.
  for (let y = 0; y < VAL_H; y++) {
    const s = y / VAL_H;
    const cx = riverX(s);
    const hw = riverHalf(s) * (1 + (n1(y, 9, 6) - 0.5) * 0.3);
    const water = s < 0.4 ? mix([255, 244, 204], [255, 216, 190], s / 0.4) : mix([255, 216, 190], [164, 182, 250], (s - 0.4) / 0.6);
    g.fillStyle = rgb(mix(ground(s), [40, 28, 84], 0.55));
    g.fillRect(Math.round(cx - hw - 1 - s * 2), y, Math.round(hw * 2 + 2 + s * 4), 1);
    g.fillStyle = rgb(water);
    g.fillRect(Math.round(cx - hw), y, Math.max(1, Math.round(hw * 2)), 1);
    if (hw > 2 && hash(y * 5.5) > 0.5) { g.fillStyle = rgb(mix(water, [255, 250, 230], 0.6)); g.fillRect(Math.round(cx - hw * 0.5 + (hash(y) - 0.5) * hw), y, Math.max(1, Math.round(hw * 0.6)), 1); }
  }
  // Trees along its banks, over its edges.
  for (let i = 0; i < 150; i++) {
    const s = 0.08 + hash(i + 3000) * 0.92;
    const side = i % 2 ? 1 : -1;
    clump([riverX(s) + side * (riverHalf(s) + 2 + (1 + s * 6.5) * 0.8 + hash(i + 3100) * 3), s * VAL_H, s, i + 5000]);
  }
  // The road down the valley beside it, a bridge, and the hamlets: slate roofs over pale walls.
  for (let y = 12; y < VAL_H; y++) {
    const s = y / VAL_H;
    const x = riverX(s) + riverHalf(s) + 5 + s * 12 + Math.sin(s * 11) * 4;
    dot(g, rgb(mix([240, 206, 176], [120, 100, 150], s)), x, y, Math.max(1, Math.round(s * 3)), 1);
  }
  const bs = 0.52;
  const bw = Math.round(riverHalf(bs) + 4);
  dot(g, '#4a2c34', riverX(bs) - bw, bs * VAL_H, bw * 2, 2);
  dot(g, '#c8644c', riverX(bs) - bw, bs * VAL_H - 1, bw * 2, 1);
  const roof = (x, y, s, order) => {
    const w = Math.round(3 + s * 9);
    const h = Math.max(1, Math.round(1 + s * 4));
    const wall = Math.max(1, Math.round(s * 3.4));
    dot(g, rgb(mix([226, 196, 176], [110, 96, 140], s)), x + 1, y, w - 2, wall);
    dot(g, rgb(mix([96, 96, 124], [40, 42, 78], s)), x, y - h, w, h);
    dot(g, rgb(mix([190, 170, 170], [96, 100, 150], s)), x + 1, y - h, w - 2, 1);
    VAL_LIGHTS.push({ x: x + Math.floor(w / 2) - (s > 0.5 ? 1 : 0), y: y + Math.max(0, wall - 2), big: s > 0.5, order });
  };
  const hamlets = [[0.16, 30, 3], [0.24, -34, 4], [0.34, 26, 4], [0.36, -150, 3], [0.46, 44, 5], [0.5, -52, 4], [0.6, -190, 4], [0.66, 60, 5], [0.72, -78, 4], [0.9, -120, 5]];
  hamlets.forEach(([s, off, n], hi) => {
    for (let i = 0; i < n; i++) {
      const ss = s + (hash(hi * 7 + i) - 0.5) * 0.05;
      roof(Math.round(riverX(ss) + off + (off > 0 ? riverHalf(ss) : -riverHalf(ss)) + (i - n / 2) * (5 + ss * 13) + hash(hi + i * 3) * 4), Math.round(ss * VAL_H), ss, hi + hash(hi * 3 + i) * 1.5);
    }
  });
  // Petalford: the most roofs, round its square, where the road meets the river.
  const ps = 0.8;
  const px0 = riverX(ps) + riverHalf(ps) + 34;
  for (let dy = -5; dy <= 5; dy++) { const hw = Math.sqrt(25 - dy * dy) * 3.4 + hash(dy + 9) * 2; dot(g, rgb(dy < -2 ? [196, 170, 180] : [170, 146, 172]), px0 + 28 - hw, ps * VAL_H + 2 + dy, hw * 2, 1); }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const ss = ps + Math.sin(a) * 0.1;
    roof(Math.round(px0 + 28 + Math.cos(a) * (34 + hash(i + 77) * 10)), Math.round(ss * VAL_H + 2), ss, 9.5 + hash(i + 78) * 2.5);
  }
  VAL_LIGHTS.sort((a, b) => a.order - b.order);
  return c;
}
function drawOver(g, t, mt) {
  const k = 0.28 + 0.36 * clamp(mt / 13);
  const horizon = 106;
  const drift = mt * 3.4;
  sky(g, t, k, horizon + 4);
  const glowX = 70 - drift * 0.2;
  const sun = g.createRadialGradient(glowX, horizon, 4, glowX, horizon, 150);
  sun.addColorStop(0, `rgba(255, 214, 150, ${(0.6 * (1 - k)).toFixed(3)})`);
  sun.addColorStop(1, 'rgba(255, 150, 110, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, horizon + 6);
  clouds(g, t, k, 8, 70, drift * 0.3, 1.6);
  mountain(g, 214 - drift * 0.12, horizon + 6, 0.68, k, 0.7);
  hills(g, horizon, 40 + drift * 0.3, 0, k, 20);
  hills(g, horizon + 3, 160 + drift * 0.5, 1, k, 15);
  mist(g, t, horizon - 1, mix([255, 226, 204], [140, 150, 214], k), 0.42, 300, 10, 5, 0.9);
  valley ??= paintValley();
  const vx = -Math.round(Math.min(VAL_W - W, 20 + drift));
  g.drawImage(valley, vx, horizon + 4);
  // The last of the light lying along the far end; the dark coming up the near end.
  g.save();
  g.globalCompositeOperation = 'lighter';
  const warm = g.createLinearGradient(0, horizon - 4, 0, horizon + 70);
  warm.addColorStop(0, `rgba(255, 170, 96, ${(0.3 * (1 - k)).toFixed(3)})`);
  warm.addColorStop(1, 'rgba(255, 170, 96, 0)');
  g.fillStyle = warm;
  g.fillRect(0, horizon - 4, W, 74);
  g.restore();
  const dark = g.createLinearGradient(0, horizon, 0, H);
  dark.addColorStop(0, `rgba(22, 20, 70, ${(k * 0.22).toFixed(3)})`);
  dark.addColorStop(1, `rgba(16, 14, 56, ${(0.06 + k * 0.5).toFixed(3)})`);
  g.fillStyle = dark;
  g.fillRect(0, horizon, W, H - horizon);
  // The river's glints.
  for (let i = 0; i < 46; i++) {
    const s = 0.04 + hash(i + 900) * 0.9;
    const tw = Math.sin(t * (2 + hash(i + 901) * 3) + i * 2.1);
    if (tw < 0.55) continue;
    const x = vx + riverX(s) + (hash(i + 902) - 0.5) * riverHalf(s) * 1.5;
    g.fillStyle = `rgba(255, 246, 220, ${((tw - 0.55) * 2 * (1 - s * 0.5)).toFixed(3)})`;
    g.fillRect(Math.round(x), Math.round(horizon + 4 + s * VAL_H), s > 0.5 ? 2 : 1, 1);
  }
  mist(g, t, horizon + 22, mix([255, 220, 200], [150, 160, 224], k), 0.2, 340, 8, 4, 1.2);
  mist(g, t, horizon + 60, mix([255, 214, 200], [130, 140, 210], k), 0.14, 380, 7, 6, 1.8);
  // Windows coming on, one by one, all the way down.
  VAL_LIGHTS.forEach((l, i) => {
    const at = 1.2 + (i / VAL_LIGHTS.length) * 9.5;
    if (mt < at) return;
    const pop = clamp((mt - at) / 0.35);
    const fl = 0.85 + 0.15 * Math.sin(t * 5 + i * 1.9);
    const x = vx + l.x;
    const y = horizon + 4 + l.y;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const r = (l.big ? 7 : 4) * (1.5 - pop * 0.5);
    const halo = g.createRadialGradient(x + 0.5, y + 0.5, 0, x + 0.5, y + 0.5, r);
    halo.addColorStop(0, `rgba(255, 190, 96, ${(0.5 * fl).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255, 170, 80, 0)');
    g.fillStyle = halo;
    g.fillRect(x - r, y - r, r * 2 + 1, r * 2 + 1);
    g.restore();
    dot(g, pop < 1 ? '#fff8dc' : '#ffdc8c', x, y, l.big ? 2 : 1, 1);
  });
  // Petals going by, far and near; and the three of you, small, under one umbrella.
  petals(g, t, { n: 70, seed: 100, vx: -9, vy: -5, size: 1, sway: 3, alpha: 0.85, dim: k * 0.5 });
  petals(g, t, { n: 40, seed: 200, vx: -22, vy: -10, size: 2, sway: 6, alpha: 0.9, dim: k * 0.4 });
  const m = trioMotion(t);
  const x = 66 + mt * 8.2 + Math.sin(t * 0.7) * 5;
  const y = 50 + mt * 2.5 + Math.sin(t * 1.1) * 3;
  // A few petals drawn along after them.
  for (let i = 0; i < 12; i++) {
    const life = wrap(t * 0.5 + hash(i + 440), 1);
    petal(g, x - 8 - life * 46 + Math.sin(life * 7 + i) * 4, y + 6 - life * 16 + (hash(i + 441) - 0.5) * 22, 2, Math.floor(t * 6 + i) % 4, PETALS[i % 4], 0.9 * (1 - life));
  }
  drawTrio(g, x, y, 1, t, { ...m, warm: 0.3 * (1 - k), cool: 0.16 + k * 0.2, dim: k * 0.16 });
  petals(g, t, { n: 16, seed: 300, vx: -60, vy: -22, size: 3, sway: 10, alpha: 0.95, dim: k * 0.3 });
  petals(g, t, { n: 6, seed: 400, vx: -130, vy: -44, size: 5, sway: 14, streak: 5, alpha: 0.95, dim: k * 0.25 });
}

// --- 'close': the three of you ---------------------------------------------------------------------------
function drawClose(g, t, mt) {
  const k = 0.62 + 0.16 * clamp(mt / 12);
  const horizon = Math.round(198 - mt * 1.6);
  sky(g, t, k, horizon, mt * 8);
  // What's left of the evening, low on the left.
  const sun = g.createRadialGradient(30, horizon + 6, 4, 30, horizon + 6, 190);
  sun.addColorStop(0, `rgba(255, 176, 120, ${(0.5 * (1 - k)).toFixed(3)})`);
  sun.addColorStop(1, 'rgba(255, 140, 110, 0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, H);
  mountain(g, 62 - mt * 0.8, horizon + 12, 0.8, k, 0.7);
  clouds(g, t, k, horizon - 190 - mt * 4, horizon - 30 - mt * 4, -mt * 6, 5, 0.85);
  hills(g, horizon, 300 + mt * 3, 0, k, 26);
  hills(g, horizon + 6, 420 + mt * 5, 1, k, 20);
  g.fillStyle = rgb(mix([120, 80, 130], [26, 22, 70], k));
  g.fillRect(0, horizon + 12, W, H);
  mist(g, t, horizon + 2, mix([255, 220, 200], [120, 132, 204], k), 0.35, 620, 9, 6, 2.2);
  // Windows, far below.
  for (let i = 0; i < 22; i++) {
    const x = wrap(hash(i + 660) * W - mt * 3, W);
    const y = horizon + 14 + hash(i + 661) * 30;
    if (y > H) continue;
    dot(g, `rgba(255, 210, 130, ${(0.5 + 0.4 * Math.sin(t * 3 + i)).toFixed(3)})`, x, y, 1, 1);
  }
  petals(g, t, { n: 60, seed: 700, vx: -16, vy: -26, size: 1, sway: 3, alpha: 0.8, dim: k * 0.5 });
  petals(g, t, { n: 34, seed: 760, vx: -34, vy: -52, size: 2, sway: 6, alpha: 0.9, dim: k * 0.4 });
  petals(g, t, { n: 14, seed: 800, vx: -50, vy: -84, size: 3, sway: 8, alpha: 0.95, dim: k * 0.3 });
  // Cloud you're coming down through: a bank going up past behind you.
  mist(g, t, 250 - wrap(mt * 16 + 60, 330), mix([240, 200, 200], [128, 134, 206], k), 0.18, 640, 7, 16, 9);
  const m = trioMotion(t);
  const x = 124 + Math.sin(t * 0.8) * 7 + Math.sin(t * 0.33) * 4;
  const y = 76 + Math.sin(t * 1.3) * 3 + (1 - ease(mt / 1.4)) * -8;
  drawTrio(g, x, y, 2, t, { ...m, warm: 0.26 * (1 - k * 0.5), cool: 0.3, dim: 0.08 });
  petals(g, t, { n: 9, seed: 860, vx: -90, vy: -150, size: 5, sway: 12, streak: 6, alpha: 0.95, dim: k * 0.2 });
  mist(g, t, 290 - wrap(mt * 30, 420), mix([240, 200, 200], [150, 152, 220], k), 0.11, 680, 6, 20, 14);
  // The corners, soft and dark.
  const vg = g.createRadialGradient(W / 2, H * 0.42, 90, W / 2, H * 0.42, 230);
  vg.addColorStop(0, 'rgba(8, 8, 40, 0)');
  vg.addColorStop(1, 'rgba(8, 8, 40, 0.5)');
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
}

// --- 'descent': Petalford, coming up ----------------------------------------------------------------------
export const TILE = ['#3a3f4a', '#4c5260', '#5c6372', '#78808e', '#9ca4b2'];
export const WOOD = ['#3e2a1e', '#5a3e2a', '#7a5638', '#9a7048'];
export const PLASTER = ['#d8ccb4', '#ece2cc', '#f8f2e4'];
export const BLOSSOM = ['#f9a9c6', '#ffc6da', '#ffe2ec', '#ee8db2', '#dcaec0'];
// Day colours to the colours of a night with windows lit: blue, the pale things keeping the most.
export const toNight = (r, gg, b) => {
  const lum = (r * 0.3 + gg * 0.55 + b * 0.15) / 255;
  const kk = 0.34 + 0.4 * lum;
  return [Math.min(255, r * kk + 4), Math.min(255, gg * kk * 1.04 + 8), Math.min(255, b * kk * 1.5 + 26)];
};
// A house from the front: a tiled roof with its eave to you (the corners turned up), a plaster wall under it
// between posts, and windows. Gives back where its windows are, to light them after the night's gone over it.
function house(g, x, y, w, rh, wh, seed, windows = 2) {
  for (let r = 0; r < rh; r++) {
    const u = r / Math.max(1, rh - 1);
    const inset = Math.round((1 - u) ** 1.4 * w * 0.17);
    const x0 = x + inset;
    const rw = w - inset * 2;
    for (let i = 0; i < rw; i++) {
      const joint = (i + (r % 2) * 2 + seed) % 4 === 0;
      g.fillStyle = r === 0 ? TILE[3] : r === rh - 1 ? TILE[0] : joint ? TILE[0] : TILE[(r % 2) + 1];
      g.fillRect(x0 + i, y + r, 1, 1);
    }
    if (r === 0) { dot(g, TILE[4], x0 + 1, y, rw - 2, 1); dot(g, TILE[3], x0 - 1, y - 1, 3, 1); dot(g, TILE[3], x0 + rw - 2, y - 1, 3, 1); }
    // Blossom fallen on the tiles.
    if (r > 0 && r < rh - 1) for (let i = 0; i < rw; i += 3) if (hash(seed * 3.1 + r * 7 + i) > 0.8) dot(g, BLOSSOM[(i + r) % 3], x0 + i, y + r, 1, 1);
  }
  // The eave's corners, turned up.
  dot(g, TILE[0], x - 2, y + rh - 2, 2, 1); dot(g, TILE[0], x + w, y + rh - 2, 2, 1);
  dot(g, TILE[1], x - 1, y + rh - 1, 1, 1); dot(g, TILE[1], x + w, y + rh - 1, 1, 1);
  const wx = x + 3;
  const ww = w - 6;
  const wy = y + rh;
  dot(g, PLASTER[1], wx, wy, ww, wh);
  dot(g, '#a89a88', wx, wy, ww, Math.min(2, wh));
  dot(g, WOOD[1], wx, wy, 2, wh); dot(g, WOOD[1], wx + ww - 2, wy, 2, wh);
  dot(g, WOOD[0], wx, wy + wh - 1, ww, 1);
  const out = [];
  for (let i = 0; i < windows; i++) {
    const cw = Math.max(4, Math.min(9, Math.floor(ww / (windows + 1))));
    const cx = wx + Math.round(((i + 1) * ww) / (windows + 1) - cw / 2);
    dot(g, WOOD[0], cx - 1, wy + 2, cw + 2, Math.max(3, wh - 4));
    out.push({ x: cx, y: wy + 3, w: cw, h: Math.max(2, wh - 6), lit: hash(seed * 5.3 + i) > 0.25 });
  }
  return out;
}
// A blossom tree's crown (and a bit of trunk under it).
export function crown(g, cx, cy, r, seed) {
  dot(g, WOOD[0], cx - 1, cy + r * 0.5, 3, r);
  for (let i = 0; i < 9; i++) {
    const a = hash(seed + i) * 6.3;
    const d = hash(seed + i + 20) * r * 0.95;
    const rr = r * (0.42 + hash(seed + i + 40) * 0.3);
    const x = cx + Math.cos(a) * d * 1.25;
    const y = cy + Math.sin(a) * d * 0.55;
    for (let dy = -Math.ceil(rr); dy <= rr; dy++) {
      const hw = Math.sqrt(Math.max(0, rr * rr - dy * dy)) + (hash(seed + i * 9 + dy) - 0.5) * 1.6;
      if (hw < 0.5) continue;
      dot(g, dy > rr * 0.35 ? BLOSSOM[3] : BLOSSOM[i % 2], x - hw, y + dy, Math.max(1, Math.round(hw * 2)), 1);
      if (dy < -rr * 0.3) dot(g, BLOSSOM[2], x - hw * 0.8, y + dy, Math.max(1, Math.round(hw * 0.9)), 1);
    }
  }
}
// Lights a layer's windows, after the night's gone over it.
export function lightWindows(g, wins) {
  for (const w of wins) {
    if (!w.lit) { dot(g, '#1c2248', w.x, w.y, w.w, w.h); continue; }
    dot(g, '#ffc866', w.x, w.y, w.w, w.h);
    dot(g, '#fff0c0', w.x + 1, w.y, Math.max(1, w.w - 2), Math.max(1, w.h - 1));
    dot(g, '#b87838', w.x + Math.floor(w.w / 2), w.y, 1, w.h);
    if (w.h > 3) dot(g, '#b87838', w.x, w.y + Math.floor(w.h / 2), w.w, 1);
  }
}
const town = { back: null, square: null, front: null, backWins: [], squareWins: [], folk: [] };
function paintTown() {
  const p = parts();
  // The far rows: roofs behind roofs, blossom between them, the river's bridge on the left.
  {
    const c = makeCanvas(W, 96);
    const g = c.getContext('2d');
    const wins = [];
    for (let row = 0; row < 3; row++) {
      const n = 9 - row * 2;
      for (let i = 0; i <= n; i++) {
        const seed = row * 31 + i;
        const w = 24 + Math.round(hash(seed + 1) * 12) + row * 6;
        const x = Math.round(-14 + (i * (W + 20)) / n + (hash(seed + 2) - 0.5) * 12 + row * 9);
        const y = 14 + row * 22 + Math.round(hash(seed + 3) * 5);
        if (hash(seed + 4) > 0.72) { crown(g, x + w / 2, y + 8, 11 + row * 3, seed * 3); continue; }
        if (row === 0 && i < 2) continue;
        wins.push(...house(g, x, y, w, 8 + row * 2, 9 + row * 3, seed, w > 30 ? 2 : 1));
        if (hash(seed + 5) > 0.6) crown(g, x - 4, y + 12, 7 + row * 2, seed * 5);
      }
    }
    // The bridge, far left, over the river.
    dot(g, '#9a2a1c', 0, 22, 52, 2); dot(g, '#d8452e', 0, 21, 52, 1);
    for (let i = 0; i < 6; i++) dot(g, '#9a2a1c', 4 + i * 9, 17, 1, 5);
    dot(g, '#d8452e', 0, 17, 52, 1);
    town.back = p.recolour(c, toNight);
    lightWindows(town.back.getContext('2d'), wins);
    town.backWins = wins.filter((w) => w.lit);
  }
  // The square: flagstones, the houses down its two sides, the town's tables carried out, strings of paper
  // lanterns across it (nobody's lit them), the banner at the back.
  {
    const c = makeCanvas(W, 130);
    const g = c.getContext('2d');
    const wins = [];
    const left = (y) => 74 - y * 0.62;
    const right = (y) => 246 + y * 0.62;
    for (let y = 0; y < 130; y++) {
      const rowH = 4 + Math.floor(y / 22);
      const band = Math.floor(y / rowH);
      for (let x = Math.round(left(y)) - 30; x < right(y) + 30; x++) {
        const persp = (x - 160) / (86 + y * 0.62);
        const col = Math.floor(persp * 9 + (band % 2) * 0.5 + 40);
        const edge = y % rowH === 0 || Math.abs((persp * 9 + (band % 2) * 0.5 + 40) % 1) < 0.07;
        const n = hash(col * 7.7 + band * 3.3);
        g.fillStyle = edge && n > 0.25 ? '#9c96a4' : n > 0.7 ? '#bab4ba' : n > 0.3 ? '#b0aab2' : '#a8a2ac';
        g.fillRect(x, y, 1, 1);
      }
    }
    // Blossom along the square's far side, so it has no ruled edge.
    for (let i = 0; i < 9; i++) crown(g, 60 + i * 26 + hash(i + 400) * 10, 1 + hash(i + 401) * 3, 9 + hash(i + 402) * 4, 410 + i * 7);
    // Houses down the sides, the nearer the bigger.
    const sides = [[-8, -2, 62, 12, 14], [246 + 20, -2, 62, 12, 14], [-22, 30, 80, 15, 20], [262, 30, 80, 15, 20]];
    sides.forEach(([x, y, w, rh, wh], i) => {
      wins.push(...house(g, x, y, w, rh, wh, 80 + i, 2));
      crown(g, i % 2 ? x - 2 : x + w + 2, y + rh + 4, 10 + (i > 1 ? 4 : 0), 90 + i);
    });
    // Posts with strings of lanterns between them, and the banner (three new patches on it).
    const posts = [[84, 6, 26], [236, 6, 26], [58, 44, 34], [262, 44, 34]];
    const string = (ax, ay, bx2, by2, sag, n) => {
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        dot(g, '#4a3a34', lerp(ax, bx2, u), lerp(ay, by2, u) + Math.sin(u * Math.PI) * sag, 1, 1);
      }
      for (let i = 1; i < n; i++) {
        const u = i / n;
        const lx = Math.round(lerp(ax, bx2, u));
        const ly = Math.round(lerp(ay, by2, u) + Math.sin(u * Math.PI) * sag) + 1;
        dot(g, '#a82a24', lx - 1, ly, 3, 1);
        dot(g, PLASTER[2], lx - 1, ly + 1, 3, 3);
        dot(g, PLASTER[0], lx + 1, ly + 1, 1, 3);
        dot(g, '#a82a24', lx - 1, ly + 4, 3, 1);
      }
    };
    string(84, 8, 236, 8, 7, 12);
    string(58, 46, 262, 46, 10, 15);
    string(84, 8, 58, 46, 3, 4);
    string(236, 8, 262, 46, 3, 4);
    for (const [x, y, h] of posts) { dot(g, WOOD[1], x - 1, y, 2, h); dot(g, WOOD[3], x - 1, y, 1, h); dot(g, WOOD[0], x - 2, y + h - 1, 4, 1); }
    dot(g, WOOD[1], 124, 2, 1, 16); dot(g, WOOD[1], 196, 2, 1, 16);
    dot(g, '#ee8db2', 125, 3, 71, 9); dot(g, '#fbd3e1', 125, 3, 71, 2); dot(g, '#c85a88', 125, 11, 71, 1);
    [[134, '#f4d878'], [156, '#46589a'], [180, '#f6eef0']].forEach(([x, col]) => { dot(g, col, x, 5, 5, 4); dot(g, '#7a1c18', x, 5, 5, 1); });
    // The tables: cloths, dishes, benches.
    const tables = [[100, 30, 40], [180, 30, 40], [84, 58, 52], [184, 58, 52], [128, 86, 64]];
    for (const [x, y, w] of tables) {
      dot(g, 'rgba(40, 36, 70, 0.35)', x - 1, y + 6, w + 2, 3);
      dot(g, WOOD[1], x + 2, y + 4, 2, 5); dot(g, WOOD[1], x + w - 4, y + 4, 2, 5);
      dot(g, '#f6eef0', x, y, w, 4); dot(g, '#fbd3e1', x, y + 3, w, 2);
      for (let i = 3; i < w - 3; i += 5) {
        const n = hash(x + i * 3.1);
        dot(g, n > 0.6 ? '#c8382e' : n > 0.3 ? '#c8a050' : '#5e8a44', x + i, y, 3, 1);
        dot(g, '#fffafc', x + i, y + 1, 3, 1);
      }
      dot(g, WOOD[2], x + 3, y + 10, w - 6, 2);
    }
    town.square = p.recolour(c, toNight);
    lightWindows(town.square.getContext('2d'), wins);
    town.squareWins = wins.filter((w) => w.lit);
    // The town, out at its tables: where each one stands, what they wear, and what they do when they see you.
    const cloth = ['#c8382e', '#46589a', '#e0b84a', '#5e8a44', '#ee8db2', '#f6eef0', '#8a6a30', '#33427a'];
    const fur = ['#f2d6b0', '#e8a060', '#f6eef0', '#8a6a52', '#c8c0b8', '#e0b890'];
    const spots = [[96, 26], [108, 25], [122, 26], [136, 25], [184, 26], [198, 25], [212, 26], [92, 54], [106, 53], [120, 54], [132, 53], [190, 54], [204, 53], [218, 54], [232, 53], [136, 82], [150, 81], [166, 82], [180, 81],
      [150, 44], [164, 40], [176, 46], [72, 76], [246, 78], [112, 102], [206, 100], [158, 66]];
    town.folk = spots.map(([x, y], i) => ({ x, y, cloth: cloth[i % cloth.length], fur: fur[(i * 3) % fur.length], ears: i % 3, does: i % 4 === 3 ? 'hop' : i % 4 === 0 ? 'wave' : 'point', when: 0.3 + hash(i + 55) * 2.6, tall: y > 60 ? 1 : 0 }));
  }
  // The near roofs, right under you: big tiles, a ridge, blossom in the gutters; a tree's crown between.
  {
    const c = makeCanvas(W, 110);
    const g = c.getContext('2d');
    const big = (x0, x1, y0, seed) => {
      for (let y = y0; y < 110; y++) {
        const r = y - y0;
        const inset = Math.round(Math.max(0, 10 - r) ** 1.3 * 0.6);
        for (let x = x0 + inset; x < x1 - inset; x++) {
          const row = Math.floor(r / 5);
          const joint = (x + (row % 2) * 4 + seed) % 8 === 0;
          const lip2 = r % 5 === 4;
          g.fillStyle = r < 2 ? TILE[4] : r < 4 ? TILE[3] : joint || lip2 ? TILE[0] : (x + (row % 2) * 4 + seed) % 8 < 3 ? TILE[2] : TILE[1];
          g.fillRect(x, y, 1, 1);
          if (r > 5 && hash(x * 3.7 + y * 9.1 + seed) > 0.985) dot(g, BLOSSOM[(x + y) % 3], x, y, 2, 1);
        }
      }
      dot(g, TILE[3], x0 + 6, y0 - 3, 10, 3); dot(g, TILE[3], x1 - 16, y0 - 3, 10, 3);
      dot(g, TILE[4], x0 + 6, y0 - 3, 10, 1); dot(g, TILE[4], x1 - 16, y0 - 3, 10, 1);
    };
    big(-30, 118, 34, 3);
    big(214, 350, 22, 6);
    crown(g, 150, 84, 30, 300);
    crown(g, 196, 96, 20, 320);
    town.front = p.recolour(c, toNight);
  }
}
// One of the town, small: a head (some with ears), a body in their colours, legs; and an arm up, pointing at you.
export function person(g, f, x, y, t, mt) {
  const seen = mt > f.when;
  const hop = seen && f.does === 'hop' ? Math.round(Math.abs(Math.sin((t + f.x) * 6)) * 2) : 0;
  const X = Math.round(x);
  const Y = Math.round(y) - hop;
  const night = [50, 52, 124];
  const skin = rgb(mix(hex(f.fur), night, 0.22));
  const cl = rgb(mix(hex(f.cloth), night, 0.3));
  const clDark = rgb(mix(hex(f.cloth), [20, 20, 70], 0.6));
  const top = Y - 8 - f.tall;
  // Their shadow on the flags; legs; a body wider at the shoulders; a round head, looking up.
  dot(g, 'rgba(20, 18, 60, 0.45)', X - 2, Math.round(y), 5, 1);
  dot(g, '#1e1c40', X - 1, Y - 2, 1, 2); dot(g, '#1e1c40', X + 1, Y - 2, 1, 2);
  dot(g, cl, X - 1, Y - 5 - f.tall, 3, 3 + f.tall);
  dot(g, clDark, X + 1, Y - 4 - f.tall, 1, 2 + f.tall);
  dot(g, skin, X - 1, top, 3, 3);
  dot(g, rgb(mix(hex(f.fur), [30, 24, 60], 0.55)), X - 1, top + (seen ? 2 : 0), 3, 1);
  if (f.ears === 1) { dot(g, skin, X - 1, top - 2, 1, 2); dot(g, skin, X + 1, top - 2, 1, 2); }
  if (f.ears === 2) { dot(g, skin, X - 2, top, 1, 1); dot(g, skin, X + 2, top, 1, 1); }
  // The side of them the windows are on.
  dot(g, 'rgba(255, 206, 130, 0.55)', X + (x < 160 ? -1 : 1), top, 1, 5);
  const side = x < 160 ? 1 : -1;
  const arm = Y - 5 - f.tall;
  if (!seen) { dot(g, cl, X - 2, arm, 1, 3); dot(g, cl, X + 2, arm, 1, 3); return; }
  if (f.does === 'point') {
    dot(g, cl, X - side * 2, arm, 1, 3);
    dot(g, cl, X + side * 2, arm - 1, 1, 2); dot(g, skin, X + side * 3, arm - 2, 1, 1); dot(g, skin, X + side * 3, arm - 3, 1, 1);
  } else {
    const w = f.does === 'wave' ? Math.floor(t * 6 + f.x) % 2 : 0;
    dot(g, cl, X - 2, arm - 1, 1, 2); dot(g, cl, X + 2, arm - 1, 1, 2);
    dot(g, skin, X - 2 - w, arm - 3, 1, 2); dot(g, skin, X + 2 + w, arm - 3, 1, 2);
  }
}
function drawDescent(g, t, mt) {
  if (!town.back) paintTown();
  const k = 0.9;
  const d = ease(mt / 9.5);
  const down = 1 - d;
  const horizon = Math.round(104 + down * 34);
  sky(g, t, k, horizon, mt * 4);
  mountain(g, 250, horizon + 8, 0.5, 0.95, 0.7);
  hills(g, horizon, 700, 0, 0.94, 18);
  hills(g, horizon + 5, 800, 1, 0.97, 14);
  // The valley's dark behind the town, the river coming through it with a little sky still on it.
  g.fillStyle = '#141642';
  g.fillRect(0, horizon + 8, W, H);
  for (let y = 0; y < 16; y++) {
    const u = y / 16;
    const x = 20 + u * u * 70 + Math.sin(u * 5) * 8;
    dot(g, rgb(mix([110, 110, 176], [60, 70, 150], u)), x - 2 - u * 8, horizon + 9 + y, 5 + u * 18, 1);
    if (Math.sin(t * 3 + y) > 0.6) dot(g, 'rgba(230, 230, 255, 0.7)', x + (hash(y) - 0.5) * 8, horizon + 9 + y, 2, 1);
  }
  for (let i = 0; i < 16; i++) dot(g, `rgba(255, 206, 120, ${(0.55 + 0.3 * Math.sin(t * 4 + i)).toFixed(3)})`, 100 + hash(i + 31) * 220, horizon + 9 + hash(i + 32) * 12, 1, 1);
  mist(g, t, horizon + 10, [110, 122, 196], 0.25, 720, 9, 5, 1.5);
  // The town's three layers, the nearest coming up fastest.
  const backY = Math.round(108 + down * 84);
  const squareY = Math.round(140 + down * 150);
  const frontY = Math.round(190 + down * 240);
  const glow = (cx, cy, r, a) => {
    const h = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    h.addColorStop(0, `rgba(255, 186, 96, ${a})`);
    h.addColorStop(1, 'rgba(255, 170, 80, 0)');
    g.fillStyle = h;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  };
  g.drawImage(town.back, 0, backY);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const w of town.backWins) glow(w.x + w.w / 2, backY + w.y + w.h / 2, 12, 0.3);
  g.restore();
  mist(g, t, backY + 78, [150, 130, 190], 0.16, 760, 8, 5, 2);
  if (squareY < H) {
    g.drawImage(town.square, 0, squareY);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const w of town.squareWins) {
      glow(w.x + w.w / 2, squareY + w.y + w.h / 2, 16, 0.36);
      // Its light lying out across the flags.
      const cx = w.x + w.w / 2 + (w.x < 160 ? 30 : -30);
      const pool = g.createRadialGradient(cx, squareY + w.y + 26, 2, cx, squareY + w.y + 26, 46);
      pool.addColorStop(0, 'rgba(255, 176, 90, 0.34)');
      pool.addColorStop(1, 'rgba(255, 170, 80, 0)');
      g.fillStyle = pool;
      g.fillRect(cx - 46, squareY + w.y + 4, 92, 44);
    }
    g.restore();
    for (const f of town.folk) person(g, f, f.x, squareY + f.y, t, mt - 2.2);
  }
  // The town's light, standing over it in the dark.
  g.save();
  g.globalCompositeOperation = 'lighter';
  const dome = g.createRadialGradient(160, squareY + 40, 10, 160, squareY + 40, 170);
  dome.addColorStop(0, 'rgba(255, 170, 96, 0.2)');
  dome.addColorStop(1, 'rgba(255, 150, 90, 0)');
  g.fillStyle = dome;
  g.fillRect(0, 0, W, H);
  g.restore();
  // You, coming down over them.
  petals(g, t, { n: 50, seed: 900, vx: -8, vy: -14, size: 1, sway: 3, alpha: 0.7, dim: 0.6 });
  petals(g, t, { n: 26, seed: 950, vx: -16, vy: -30, size: 2, sway: 6, alpha: 0.85, dim: 0.5 });
  const m = trioMotion(t);
  const x = 130 + Math.sin(t * 0.7) * 8;
  const y = 58 + d * 18 + Math.sin(t * 1.2) * 3;
  drawTrio(g, x, y, 2, t, { ...m, warm: 0.06, cool: 0.2, dim: 0.2, under: 0.1 + d * 0.3 });
  if (frontY < H) g.drawImage(town.front, 0, frontY);
  petals(g, t, { n: 10, seed: 980, vx: -30, vy: -70, size: 3, sway: 9, alpha: 0.9, dim: 0.4 });
  petals(g, t, { n: 4, seed: 990, vx: -60, vy: -120, size: 5, sway: 12, streak: 5, alpha: 0.9, dim: 0.3 });
}

// --- 'cover': lost in blossom -------------------------------------------------------------------------
function drawCover(g, t, mt, descentTime) {
  drawDescent(g, t, descentTime);
  const k = ease(mt / 0.9);
  for (let i = 0; i < Math.round(k * 260); i++) {
    const x = wrap(hash(i + 1500) * (W + 40) - t * (40 + hash(i + 1501) * 80), W + 40) - 20;
    const y = wrap(hash(i + 1502) * (H + 40) - t * (60 + hash(i + 1503) * 90), H + 40) - 20;
    petal(g, x, y, i % 3 ? 5 : 3, Math.floor(t * 7 + i) % 4, PETALS[i % 4], 1);
  }
  g.fillStyle = `rgba(243, 167, 196, ${ease((mt - 0.25) / 0.75).toFixed(3)})`;
  g.fillRect(0, 0, W, H);
}

// --- The vision -----------------------------------------------------------------------------------------
const FADE = 0.9;
const MOODS = { lift: drawLift, over: drawOver, close: drawClose, descent: drawDescent };
const state = { mood: null, start: 0, prev: null, last: -1, bufA: null, bufB: null };
function paint(g, mood, t, mt) {
  g.save();
  g.imageSmoothingEnabled = false;
  if (mood === 'cover') drawCover(g, t, mt, state.prev?.mood === 'descent' ? t - state.prev.start : 9.5 + mt);
  else (MOODS[mood] ?? drawLift)(g, t, mt);
  g.restore();
}
export function drawPetalDrift(ctx, t, mood, moodTime) {
  if (!state.bufA) { state.bufA = makeCanvas(W, H); state.bufB = makeCanvas(W, H); }
  // A new showing (the clock's gone back): forget the last one.
  if (t < state.last - 0.25) { state.mood = null; state.prev = null; }
  state.last = t;
  if (mood !== state.mood) {
    state.prev = state.mood ? { mood: state.mood, start: state.start } : null;
    state.mood = mood;
    state.start = t - moodTime;
  }
  const mt = t - state.start;
  paint(state.bufA.getContext('2d'), mood, t, mt);
  const alpha = ctx.globalAlpha;
  ctx.imageSmoothingEnabled = false;
  if (state.prev && mood !== 'cover' && mt < FADE) {
    paint(state.bufB.getContext('2d'), state.prev.mood, t, t - state.prev.start);
    ctx.drawImage(state.bufB, 0, 0);
    ctx.globalAlpha = alpha * ease(mt / FADE);
  }
  ctx.drawImage(state.bufA, 0, 0);
  ctx.globalAlpha = alpha;
}

export const PETAL_VISIONS = { petalDrift: drawPetalDrift };
