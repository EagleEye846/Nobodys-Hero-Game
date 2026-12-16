import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { vistaHash as hash } from '../engine/noise.js';
// (draft, 6 Dec 2026) The hour: chapter 7's clock runs, so the view goes dusk, night and dawn too.
import { timeOfDay } from './daylight.js';

// MOUNT TSUKI over the blossom valley (Chapter 7, draft 5 December 2026): the view behind the
// valley's outdoor rooms. A room asks for it with `vista: { kind: 'tsuki' }` and shows it through
// its open air (`_` tiles): along the top of a room that looks out north over the valley, and
// down through any gap or drop.
//
// The mountain is the chapter's goal, so it's the one thing in the view that isn't pink: a big
// lone peak, white from the top to halfway down, the snow ending raggedly in tongues down the
// gullies, grey-blue rock below that going into the haze. In front of it, far hills covered in
// blossom, and below the horizon the valley itself, a sea of pink treetops with the river
// glinting through and mist lying in bands. A few slow clouds; a bird or two.
//
// `view.rise` (how far the camera is above the bottom of the room) lifts the horizon as you go
// down a room, `view.driftX` slides the layers at their own speeds as the camera moves, and the
// time of day (`night`, `dusk`) tints all of it. `vista.big` (0 to 1) brings the mountain nearer:
// leave it out on the Petal Road, raise it room by room as the party gets closer.

const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const smooth = (t) => t * t * (3 - 2 * t);
// Smooth 1D noise, 0..1.
function n1(v, seed, scale) {
  const f = v / scale;
  const i = Math.floor(f);
  const u = smooth(f - i);
  return hash(i * 3.1 + seed) * (1 - u) + hash((i + 1) * 3.1 + seed) * u;
}

// --- The mountain, painted once ---
const MW = 300;
const MH = 160;
const SNOW_LIT = ['#ffffff', '#f6f9fd', '#eef4fb'];
const SNOW_SHADE = ['#c9d8ec', '#bccde6', '#d4e0f0'];
const ROCK_LIT = ['#9ea4bf', '#a8adc6', '#959bb8'];
const ROCK_SHADE = ['#7a7fa0', '#727797', '#8085a6'];
let mountain = null;
let creep = null;
// (draft, 12 Dec 2026) Painted at the size it's shown, never stretched: a mountain blown up from a small picture
// came out in uneven blocks and read as a flat pasted image. `s` is the scale; everything is laid out in the
// scale-1 units and each screen pixel looked up from them, so the texture stays one pixel fine at any size.
const mountains = new Map();
function mountainAt(s) {
  const key = Math.round(s * 20) / 20;
  if (!mountains.has(key)) mountains.set(key, paintMountain(key));
  return mountains.get(key);
}
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function paintMountain(s = 1) {
  const W2 = Math.round(MW * s);
  const H2 = Math.round(MH * s);
  const c = makeCanvas(W2, H2);
  const g = c.getContext('2d');
  const img = g.createImageData(W2, H2);
  const d = img.data;
  const put = (x, y, col) => {
    if (x < 0 || y < 0 || x >= W2 || y >= H2) return;
    const i = (y * W2 + x) * 4;
    const p = typeof col === 'string' ? hexRgb(col) : col;
    d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255;
  };
  const cx = MW * 0.55;
  const peak = 8;
  // The ridge line (in scale-1 units): a steep cone with a shoulder on the left and a long arm on the right.
  const topU = (u) => {
    const dd = (u - cx) / (MW * 0.5);
    let h = Math.max(0, 1 - Math.abs(dd) ** 0.95 * 1.05);
    h = h ** 1.25;
    const sh = Math.max(0, 1 - Math.abs((u - MW * 0.3) / 40));
    h = Math.max(h, 0.55 * sh ** 1.4 + h * 0.2);
    h += (n1(u, 11, 9) - 0.5) * 0.05 + (n1(u, 17, 3) - 0.5) * 0.015;
    return MH - h * (MH - peak);
  };
  // Snow to halfway down: the line wanders, and runs down the gullies in tongues.
  const snowline = (u) => {
    const base = peak + (MH - peak) * 0.5;
    const gully = Math.max(0, Math.sin(u * 0.21 + 1.3)) ** 6 * 18;
    return base + (n1(u, 23, 11) - 0.5) * 12 + gully;
  };
  let saddleU = Math.round(MW * 0.3);
  for (let u = Math.round(MW * 0.3); u < cx; u++) if (topU(u) > topU(saddleU)) saddleU = u;
  const shoulderTop = topU(MW * 0.3);
  const saddleTop = topU(saddleU);
  const snowLit = SNOW_LIT.map(hexRgb), snowShade = SNOW_SHADE.map(hexRgb);
  const rockLit = ROCK_LIT.map(hexRgb), rockShade = ROCK_SHADE.map(hexRgb);
  const tops = new Float32Array(W2);
  for (let x = 0; x < W2; x++) {
    const u = (x + 0.5) / s;
    const topY = topU(u) * s;
    tops[x] = topY;
    const sky = Math.ceil(topY);
    const snowY = snowline(u) * s;
    for (let y = sky; y < H2; y++) {
      const v = (y + 0.5) / s;
      const ridge = cx + (v - peak) * 0.18 + (n1(v, 31, 7) - 0.5) * 6;
      const shade = u > ridge;
      const shoulderShade = u > MW * 0.3 + (v - shoulderTop) * 0.35 + (n1(v, 37, 5) - 0.5) * 3
        && u < saddleU + Math.max(0, v - saddleTop) * 0.3 + (n1(v, 43, 6) - 0.5) * 6;
      const dark = shade || shoulderShade;
      const snow = y < snowY;
      // The texture: fine dither, but clumped by a slow noise so it reads as snowfields and scree, not salt.
      const clump = n1(u * 0.8 + n1(v, 61, 6) * 14, 63, 3.5);
      const roll = Math.min(0.999, Math.max(0, hash(x * 13.7 + y * 3.1) * 0.55 + clump * 0.6 - 0.08));
      // Gullies: darker streaks down the face, wandering and broken, never ruled in a row.
      const wob = (n1(v, 71, 13) - 0.5) * 0.9;
      const streak = Math.sin(u * 0.21 + 1.3 + v * 0.012 + wob) > 0.92 + (n1(u * 0.6 + v * 0.9, 73, 6) - 0.5) * 0.12
        && n1(v + u * 2.3, 79, 9) > 0.3;
      let col;
      if (snow) col = streak ? (dark ? snowShade[1] : snowShade[2]) : (dark ? snowShade : snowLit)[Math.floor(roll * 3)];
      else col = (dark ? rockShade : rockLit)[Math.floor(roll * 3)];
      put(x, y, col);
    }
    // The lit edge of the skyline.
    if (sky < snowY) put(x, sky, [255, 255, 255]);
  }
  // Rock showing through the snow up high: a few dark crags and their snowy tops.
  for (let i = 0; i < 9; i++) {
    const u = Math.round(cx - 50 + hash(i + 40) * 110);
    const v0 = Math.max(topU(u) + 6, peak + 14 + hash(i + 41) * 50);
    if (v0 > snowline(u) - 4) continue;
    const len = (4 + Math.round(hash(i + 42) * 8)) * s;
    const x0 = Math.round(u * s), y0 = Math.round(v0 * s);
    const col = u > cx ? '#6e7394' : '#8a90ae';
    // Each its own lean and taper, a lit lip on the sunny side.
    const lean = (hash(i + 43) - 0.35) * 0.8;
    for (let k = 0; k < len; k++) {
      const w = Math.max(1, Math.round((1.5 + hash(i + 44) * 1.5) * s * (1 - k / len * 0.7)));
      const xk = x0 + Math.round(k * lean + (n1(k, i * 7 + 90, 3) - 0.5) * 2);
      for (let q = 0; q < w; q++) put(xk + q, y0 + k, col);
      if (u <= cx && k % 3 !== 2) put(xk - 1, y0 + k, '#b6bbd2');
    }
    for (let q = -1; q < 2 * s; q++) put(x0 + q, y0 - 1, [255, 255, 255]);
  }
  g.putImageData(img, 0, 0);
  // (draft, 11 Dec 2026) The cold pushing back (`view.snow`, 0 to 1): a ragged band of fresh white just under the
  // snowline, deeper down the gullies, thinning to frost at its lower edge. Laid over the mountain as it creeps down.
  const cr = makeCanvas(W2, H2);
  const cg = cr.getContext('2d');
  const cimg = cg.createImageData(W2, H2);
  const cd = cimg.data;
  for (let x = 0; x < W2; x++) {
    const u = (x + 0.5) / s;
    const from = Math.max(Math.ceil(tops[x]), Math.ceil(snowline(u) * s));
    const depth = (5 + n1(u, 41, 7) * 7 + Math.max(0, Math.sin(u * 0.21 + 1.3)) ** 6 * 12) * s;
    for (let y = from; y < from + depth && y < H2; y++) {
      const k = (y - from) / depth;
      if (hash(x * 5.3 + y * 7.7) > 1 - k * 0.85) continue;
      const v = (y + 0.5) / s;
      const p = hexRgb(u > cx + (v - peak) * 0.18 ? (k < 0.4 ? SNOW_SHADE[2] : SNOW_SHADE[0]) : (k < 0.4 ? SNOW_LIT[1] : '#dde7f4'));
      const i = (y * W2 + x) * 4;
      cd[i] = p[0]; cd[i + 1] = p[1]; cd[i + 2] = p[2]; cd[i + 3] = 255;
    }
  }
  cg.putImageData(cimg, 0, 0);
  // The lower slopes go into the haze: a soft pale wash, stronger the lower it is (the coast view relies on it;
  // the valley view adds its own haze down to the horizon as it draws).
  for (const gg of [g, cg]) {
    const haze = gg.createLinearGradient(0, H2 * 0.5, 0, H2);
    haze.addColorStop(0, 'rgba(236, 226, 240, 0)');
    haze.addColorStop(1, 'rgba(236, 226, 240, 0.85)');
    gg.globalCompositeOperation = 'source-atop';
    gg.fillStyle = haze;
    gg.fillRect(0, 0, W2, H2);
    gg.globalCompositeOperation = 'source-over';
  }
  if (s === 1) { mountain = c; creep = cr; }
  return { img: c, creep: cr, s };
}

// --- The blossom valley below the horizon, painted once (a strip that wraps sideways) ---
const VW = 480;
const VH = 150;
let valley = null;
const CANOPY = ['#f4b6cf', '#f7c4d7', '#ee9fbf', '#fbd6e3', '#e88fb4'];
function paintValley() {
  const c = makeCanvas(VW, VH);
  const g = c.getContext('2d');
  // Rows of treetops, small and pale and close together far off, bigger and stronger near.
  for (let row = 0; row < 40; row++) {
    const k = row / 39;
    const y = 2 + k * k * (VH - 6) + k * 8;
    const r = 1 + Math.round(k * 7);
    const step = 2 + r * 1.6;
    for (let x = -10 + (row % 2) * step * 0.5; x < VW + 10; x += step) {
      const roll = hash(row * 97.1 + x * 0.37);
      const cx = x + roll * step * 0.5;
      const cy = y + (hash(row * 13.3 + x) - 0.5) * r;
      const fade = 0.55 + 0.45 * k;
      g.globalAlpha = fade;
      // A darker underside, then the crown.
      g.fillStyle = '#c47296';
      g.beginPath(); g.arc(cx, cy + 1, r + 0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = CANOPY[Math.floor(roll * CANOPY.length)];
      g.beginPath(); g.arc(cx - 0.4, cy - 0.4, r, 0, Math.PI * 2); g.fill();
      if (r > 2 && roll < 0.5) { g.fillStyle = '#fff0f6'; g.fillRect(Math.round(cx - r * 0.5), Math.round(cy - r * 0.6), 2, 1); }
      // Now and then a green tree among them, or a roof.
      if (roll > 0.985 && k > 0.2) {
        g.fillStyle = '#7aa070';
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      } else if (roll > 0.975 && k > 0.35) {
        g.fillStyle = '#4a4458';
        g.fillRect(Math.round(cx - r), Math.round(cy - r * 0.4), r * 2, Math.max(2, Math.round(r * 0.7)));
        g.fillStyle = '#6a6480';
        g.fillRect(Math.round(cx - r), Math.round(cy - r * 0.4), r * 2, 1);
      }
    }
  }
  g.globalAlpha = 1;
  // The river winding through, glinting.
  for (let y = 4; y < VH; y++) {
    const k = y / VH;
    const x = VW * 0.4 + Math.sin(y * 0.05 + 0.6) * (30 + k * 60) + Math.sin(y * 0.013) * 40;
    const w = 1 + Math.round(k * 7);
    for (const wrap of [0, VW, -VW]) {
      g.fillStyle = '#8ccbe8';
      g.fillRect(Math.round(x + wrap), y, w, 1);
      if (hash(y * 7.7) < 0.35) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + wrap + hash(y) * w), y, 1, 1); }
    }
  }
  return c;
}

// Far hills along the horizon: two layers, pale lilac-pink, rounded (gold-lit at dusk, rose at dawn,
// deep blue-violet under the moon).
function hills(ctx, horizon, drift, layer, night = 0, glow = 0, morning = false) {
  const day = layer ? ['#e7bfd4', '#dcaec8'] : ['#d9c7e2', '#cbb6d8'];
  const lit = morning ? ['#f2b8c8', '#e6a4bc'] : ['#e8b08e', '#d89a86'];
  const dark = layer ? ['#4a3c78', '#40346c'] : ['#3a3670', '#332f66'];
  const colors = day.map((c, i) => rgb(mix(mix(c, lit[i], glow * 0.7), dark[i], night)));
  const height = layer ? 16 : 22;
  const speed = layer ? 0.06 : 0.03;
  for (let x = 0; x < W; x++) {
    const wx = x + drift * speed + layer * 500;
    const h = height * (0.35 + 0.65 * n1(wx, 51 + layer * 9, 46)) + n1(wx, 61 + layer, 9) * 3;
    const y = Math.round(horizon - h + (layer ? 4 : 0));
    px(ctx, colors[0], x, y, 1, Math.max(1, Math.ceil(horizon - y) + 2));
    px(ctx, colors[1], x, y + Math.ceil(h * 0.6), 1, 3);
  }
}


// (draft, 9 Dec 2026) Soft pixel clouds: the UNION of a cluster of ellipses, row by row (so overlapping lobes never
// stack their alpha into blotches), flatter on the underside, with the belly colour on the lower rows. Used for the
// sky's clouds and the valley's mist instead of ruled rectangles.
function blob(ctx, lobes, color, alpha, belly = null, bellyFrom = 0.3) {
  let top = Infinity;
  let bot = -Infinity;
  for (const [, cy, , ry] of lobes) { top = Math.min(top, cy - ry); bot = Math.max(bot, cy + ry * 0.7); }
  for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
    const spans = [];
    for (const [cx, cy, rx, ry] of lobes) {
      const dy = (y + 0.5 - cy) / (y + 0.5 > cy ? ry * 0.7 : ry);
      if (Math.abs(dy) >= 1) continue;
      const half = rx * Math.sqrt(1 - dy * dy);
      spans.push([cx - half, cx + half]);
    }
    spans.sort((a, b) => a[0] - b[0]);
    const lower = belly && (y - top) / Math.max(1, bot - top) > 1 - bellyFrom;
    ctx.fillStyle = rgb(lower ? belly : color, alpha);
    let cur = null;
    for (const sp of spans) {
      if (cur && sp[0] <= cur[1]) cur[1] = Math.max(cur[1], sp[1]);
      else { if (cur) ctx.fillRect(Math.round(cur[0]), y, Math.max(1, Math.round(cur[1] - cur[0])), 1); cur = [sp[0], sp[1]]; }
    }
    if (cur) ctx.fillRect(Math.round(cur[0]), y, Math.max(1, Math.round(cur[1] - cur[0])), 1);
  }
}
const cloudLobes = (x, y, w, i) => [
  [x + w * 0.5, y, w * 0.5, 4 + (i % 3)],
  [x + w * 0.25, y - 1, w * 0.26, 4],
  [x + w * 0.72, y - 2, w * 0.28, 5 + (i % 2)],
  [x + w * 0.45, y - 4, w * 0.22, 4],
];
const CLOUDS = Array.from({ length: 7 }, (_, i) => ({ x: hash(i + 1) * W * 1.4, y: 10 + hash(i + 20) * 40, w: 26 + hash(i + 40) * 40, speed: 1 + hash(i + 60) * 1.5 }));
const BIRDS = Array.from({ length: 3 }, (_, i) => ({ x: hash(i + 70) * W, y: 40 + hash(i + 71) * 30, speed: 6 + hash(i + 72) * 5 }));

// --- The hour over the valley (draft, 6 December 2026) ---
// Chapter 7's clock runs (daylight.js), so the view goes through the whole day: the spring blue by
// day, gold at dusk with the snow catching it, a deep blue night full of stars with the moon going
// over and the snow and the blossom still pale under it, and a pink dawn. Each painted layer has a
// night copy (and a dusk and a dawn one for the snow), made once and laid over it as the light goes.

// Recolours a painted layer once, pixel by pixel, keeping its shape.
function recolour(src, fn) {
  const c = makeCanvas(src.width, src.height);
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const [r, gg, b] = fn(d[i], d[i + 1], d[i + 2]);
    d[i] = r; d[i + 1] = gg; d[i + 2] = b;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));
// Moonlight: everything goes blue, the bright things (snow, blossom) keep the most of their light.
const moonlit = (r, g, b) => {
  const lum = (r * 0.3 + g * 0.55 + b * 0.15) / 255;
  const k = 0.45 + 0.55 * lum * lum;
  const pink = Math.max(0, (r - g) / 255);
  return [clampByte(r * 0.64 * k + pink * 40), clampByte(g * 0.7 * k), clampByte(b * 0.95 * k + 24)];
};
// The last of the sun on the snow (gold) and the first of it (pink).
const sunsetSnow = (r, g, b) => [clampByte(r * 1.0 + 4), clampByte(g * 0.8), clampByte(b * 0.62)];
const sunriseSnow = (r, g, b) => [clampByte(r * 1.0 + 6), clampByte(g * 0.8), clampByte(b * 0.86)];
const layers = {};
const layer = (name, make) => (layers[name] ??= make());

const parseHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function mix(a, b, t) {
  const pa = typeof a === 'string' ? parseHex(a) : a;
  const pb = typeof b === 'string' ? parseHex(b) : b;
  return pa.map((v, i) => v + (pb[i] - v) * t);
}
const rgb = (c, alpha = 1) => `rgba(${c.map(Math.round).join(', ')}, ${alpha})`;

// Sky colours, top, middle and at the horizon.
const SKY_DAY = ['#78b0e6', '#b8d8f2', '#f2e2ec'];
const SKY_DUSK = ['#5e72b8', '#e6a07a', '#ffd08e'];
const SKY_DAWN = ['#7f9ad6', '#efb4cc', '#ffe0cc'];
const SKY_NIGHT = ['#0a1238', '#16225c', '#3a3a7c'];

// Which half of the day a dusk-time glow belongs to: the morning (pink) or the evening (gold).
const isMorning = (t) => t > 0.75 || t < 0.25;

// Where the moon is at time `t` (0 sunrise ... 0.75 midnight): it comes up in the east as the sun goes
// down and is gone again by the dawn, a slow arc across the view. In screen pixels, for a camera at
// `drift`, over a horizon at `horizon`. (blossomNight.js puts its path on the paddies and the river.)
export function moonAt(t, drift = 0, horizon = 128) {
  const u = (((t - 0.5) % 1) + 1) % 1 / 0.5;
  const x = W * (0.08 + 0.84 * u) - drift * 0.01;
  const y = Math.max(14, horizon - 26 - Math.sin(Math.min(1, u) * Math.PI) * (horizon - 52));
  return { x, y, up: u < 1 };
}

// Stars: a scatter, a few bright ones with a touch of colour, and a faint band of tiny ones (the
// spring sky's milky way) running up across it.
const STARS = Array.from({ length: 150 }, (_, i) => {
  const band = i < 60;
  const u = hash(i + 300);
  const x = band ? u * W : hash(i + 310) * W;
  const y = band ? 10 + u * 90 + (hash(i + 320) - 0.5) * 26 : hash(i + 330) * 120;
  const roll = hash(i + 340);
  return { x, y, size: !band && roll > 0.93 ? 2 : 1, bright: band ? 0.35 : 0.5 + roll * 0.5, tint: roll > 0.96 ? '255, 214, 226' : roll > 0.9 ? '206, 222, 255' : '255, 255, 255', phase: hash(i + 350) * 6.28 };
});

function drawMoon(ctx, x, y, night, sky) {
  x = Math.round(x);
  y = Math.round(y);
  const halo = ctx.createRadialGradient(x, y, 3, x, y, 46);
  halo.addColorStop(0, `rgba(214, 226, 255, ${(0.34 * night).toFixed(3)})`);
  halo.addColorStop(0.4, `rgba(190, 200, 255, ${(0.12 * night).toFixed(3)})`);
  halo.addColorStop(1, 'rgba(190, 200, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 46, y - 46, 92, 92);
  ctx.save();
  ctx.globalAlpha = night;
  // A full moon, pixel round, with its seas faintly in it.
  for (let dy = -7; dy <= 7; dy++) {
    const w = Math.round(Math.sqrt(49.5 - dy * dy));
    px(ctx, '#f4f2ff', x - w, y + dy, w * 2 + 1, 1);
  }
  px(ctx, '#d6d8f0', x - 3, y - 3, 3, 2);
  px(ctx, '#dcdcf2', x + 1, y + 1, 4, 3);
  px(ctx, '#d6d8f0', x - 4, y + 3, 2, 2);
  px(ctx, '#e4e4f6', x + 3, y - 4, 2, 1);
  px(ctx, '#ffffff', x - 5, y - 5, 2, 1);
  ctx.restore();
  void sky;
}

export function drawTsukiVista(ctx, view, time) {
  const rise = view.rise ?? 0;
  const drift = view.driftX ?? 0;
  const night = view.night ?? 0;
  const dusk = view.dusk ?? 0;
  const t = timeOfDay();
  const morning = isMorning(t);
  const big = Math.max(0, Math.min(1, view.big ?? 0));
  const horizon = Math.round(128 + Math.min(70, rise * 0.15));
  // How much of the sunset (or sunrise) is in the sky: all of it as the sun touches the hills, less as
  // the night comes over.
  const glow = Math.min(1, Math.sqrt(dusk) * 1.15) * (1 - night * 0.6);
  const glowSky = morning ? SKY_DAWN : SKY_DUSK;
  const skyAt = (i) => mix(mix(SKY_DAY[i], glowSky[i], glow), SKY_NIGHT[i], night);
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, rgb(skyAt(0)));
  sky.addColorStop(0.6, rgb(skyAt(1)));
  sky.addColorStop(1, rgb(skyAt(2)));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 1);
  // Stars, and now and then one falling.
  if (night > 0.04) {
    for (const s of STARS) {
      const x = ((s.x - drift * 0.01) % W + W) % W;
      if (s.y > horizon - 12) continue;
      const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + s.phase);
      ctx.fillStyle = `rgba(${s.tint}, ${(night * night * s.bright * tw).toFixed(3)})`;
      ctx.fillRect(Math.round(x), Math.round(s.y), s.size, s.size);
    }
    const period = 11;
    const phase = time % period;
    const streak = Math.floor(time / period);
    if (night > 0.5 && phase < 0.6 && hash(streak + 900) < 0.7) {
      const sx = 30 + hash(streak + 910) * (W - 60);
      const sy = 8 + hash(streak + 920) * 50;
      const k = phase / 0.6;
      const dir = hash(streak + 930) < 0.5 ? -1 : 1;
      for (let d = 0; d < 14; d++) {
        ctx.fillStyle = `rgba(255, 250, 255, ${(night * (1 - k) * (1 - d / 14) * 0.9).toFixed(3)})`;
        ctx.fillRect(Math.round(sx + dir * (k * 70 - d)), Math.round(sy + k * 26 - d * 0.37), 1, 1);
      }
    }
  }
  // The moon, going over through the night (behind the mountain when it's there).
  if (night > 0.02) {
    const m = moonAt(t, drift, horizon);
    if (m.up) drawMoon(ctx, m.x, m.y, Math.min(1, night * 1.4), skyAt(0));
  }
  // The clouds: white by day, gold- or pink-bellied at dusk and dawn, dim blue lit at the edge by night.
  const cloudLit = mix(mix([255, 255, 255], morning ? [255, 214, 226] : [255, 214, 160], glow), [120, 132, 190], night);
  const cloudBelly = mix(mix([214, 226, 240], morning ? [236, 160, 190] : [232, 150, 110], glow), [56, 64, 120], night);
  CLOUDS.forEach((c, i) => {
    const x = ((c.x + time * c.speed - drift * 0.02) % (W + 140)) - 70;
    blob(ctx, cloudLobes(x, c.y + 2, c.w * 1.3, i), cloudLit, 0.85 - night * 0.35, cloudBelly, 0.35);
  });
  // The mountain, standing up out of the far hills: its night copy laid over as the light goes, and the
  // snow gold (or pink in the morning) as the sun touches it.
  // (draft, 12 Dec 2026) Painted at its real size (no stretching), the summit always kept in the sky: when it's
  // near and big its foot sinks behind the far hills instead of the peak going off the top of the screen. Then the
  // air between: a little of the sky's colour over all of it, thickening down to the horizon, in the light of the
  // hour, so it stands back in the view instead of sitting on it like a cut-out.
  const scale = 1 + big * 0.6;
  const M = mountainAt(scale);
  const mw = M.img.width;
  const mh = M.img.height;
  const mx = Math.round(W * 0.56 - mw * 0.55 - drift * 0.015);
  const my = Math.max(horizon - mh + 6, Math.round(14 - 8 * M.s));
  const tag = `@${M.s}`;
  const tmp = layer(`mountainAir${tag}`, () => makeCanvas(mw, mh));
  const tg = tmp.getContext('2d');
  tg.imageSmoothingEnabled = false;
  tg.globalCompositeOperation = 'source-over';
  tg.globalAlpha = 1;
  tg.clearRect(0, 0, mw, mh);
  tg.drawImage(M.img, 0, 0);
  if (glow > 0.02) {
    tg.globalAlpha = Math.min(1, glow * 0.9);
    tg.drawImage(morning ? layer(`mountainDawn${tag}`, () => recolour(M.img, sunriseSnow)) : layer(`mountainDusk${tag}`, () => recolour(M.img, sunsetSnow)), 0, 0);
  }
  if (night > 0.02) {
    tg.globalAlpha = night;
    tg.drawImage(layer(`mountainNight${tag}`, () => recolour(M.img, moonlit)), 0, 0);
  }
  // (draft, 11 Dec 2026) The white creeping a little lower (`view.snow`).
  const snow = Math.max(0, Math.min(1, view.snow ?? 0));
  if (snow > 0.01) {
    tg.globalAlpha = snow * (1 - night * 0.5);
    tg.drawImage(M.creep, 0, 0);
  }
  tg.globalAlpha = 1;
  tg.globalCompositeOperation = 'source-atop';
  tg.fillStyle = rgb(skyAt(1), 0.08 + big * 0.05);
  tg.fillRect(0, 0, mw, mh);
  const foot = horizon - my;
  const air = tg.createLinearGradient(0, foot - 90 * M.s, 0, foot);
  air.addColorStop(0, rgb(skyAt(2), 0));
  air.addColorStop(0.6, rgb(skyAt(2), 0.35));
  air.addColorStop(1, rgb(skyAt(2), 0.8));
  tg.fillStyle = air;
  tg.fillRect(0, 0, mw, mh);
  tg.globalCompositeOperation = 'source-over';
  ctx.drawImage(tmp, mx, my);
  // A wisp of cloud caught on its flank.
  const wisp = Math.sin(time * 0.05) * 6;
  ctx.fillStyle = rgb(cloudLit, 0.55 - night * 0.25);
  ctx.fillRect(Math.round(mx + mw * 0.62 + wisp), Math.round(my + mh * 0.38), 30, 2);
  ctx.fillRect(Math.round(mx + mw * 0.66 + wisp), Math.round(my + mh * 0.38 - 2), 16, 2);
  hills(ctx, horizon, drift, 0, night, glow, morning);
  hills(ctx, horizon, drift, 1, night, glow, morning);
  // Cloud lying along the foot of the far hills and the mountain, so they stand up out of it (no ruled base).
  if (view.fog !== false) {
    const fogC = mix(mix([238, 244, 250], morning ? [255, 214, 228] : [255, 226, 200], glow), [150, 166, 220], night);
    for (let layer2 = 0; layer2 < 2; layer2++) {
      const lobes = [];
      for (let k = 0; k < 12; k++) {
        const cx = ((k * (W + 200) / 12 + hash(k + layer2 * 13 + 700) * 50 + time * (0.8 + layer2 * 0.6) - drift * 0.03) % (W + 200)) - 100;
        lobes.push([cx, horizon - 4 + layer2 * 5 + (hash(k + layer2 * 9 + 720) - 0.5) * 8, 28 + hash(k + layer2 * 5 + 740) * 36, 6 + hash(k + layer2 * 3 + 760) * 8]);
      }
      blob(ctx, lobes, fogC, layer2 ? 0.5 : 0.32);
    }
  }
  // Below the horizon: the valley in flower (by night, the blossom pale under the moon).
  valley ??= paintValley();
  const vx = -(((drift * 0.12) % VW) + VW) % VW;
  const valleyNight = night > 0.02 ? layer('valleyNight', () => recolour(valley, moonlit)) : null;
  for (let x = vx; x < W; x += VW) {
    ctx.drawImage(valley, Math.round(x), horizon + 2);
    if (valleyNight) {
      ctx.globalAlpha = night;
      ctx.drawImage(valleyNight, Math.round(x), horizon + 2);
      ctx.globalAlpha = 1;
    }
  }
  if (horizon + 2 + VH < H) {
    ctx.fillStyle = rgb(mix('#e88fb4', [98, 70, 140], night));
    ctx.fillRect(0, horizon + 2 + VH, W, H - horizon - 2 - VH);
  }
  // The sunset (or sunrise) over the valley: a warm wash, strongest along the horizon.
  if (glow > 0.02) {
    const warm = ctx.createLinearGradient(0, horizon - 60, 0, H);
    const c = morning ? '255, 170, 200' : '255, 160, 90';
    warm.addColorStop(0, `rgba(${c}, 0)`);
    warm.addColorStop(0.35, `rgba(${c}, ${(glow * 0.22).toFixed(3)})`);
    warm.addColorStop(1, `rgba(${c}, ${(glow * 0.1).toFixed(3)})`);
    ctx.fillStyle = warm;
    ctx.fillRect(0, horizon - 60, W, H - horizon + 60);
  }
  // Mist lying along the valley in bands: white by day, rose at dawn, silver under the moon.
  const mistColor = mix(mix([255, 246, 250], morning ? [255, 214, 228] : [255, 220, 190], glow), [170, 184, 236], night);
  for (let i = 0; i < (view.fog === false ? 0 : 3); i++) {
    const y = horizon + 12 + i * 22;
    const a = (0.2 + 0.07 * Math.sin(time * 0.2 + i)) * (1 - night * 0.3);
    const lobes = [];
    const n = 9;
    for (let k = 0; k < n; k++) {
      const cx = ((k * (W + 160) / n + hash(k + i * 11 + 600) * 40 + time * (1.2 + i * 0.5)) % (W + 160)) - 80;
      lobes.push([cx, y + (hash(k + i * 7 + 640) - 0.5) * 5, 34 + hash(k + i * 3 + 660) * 40, 4 + hash(k + i * 5 + 680) * 5 + i]);
    }
    blob(ctx, lobes, mistColor, a);
    // A thinner, denser core inside it.
    blob(ctx, lobes.map(([cx, cy, rx, ry]) => [cx, cy, rx * 0.6, ry * 0.5]), mistColor, a * 0.8);
  }
  // The moon's light on the river far below, and fireflies (the faintest specks) over the valley.
  if (night > 0.3) {
    for (let i = 0; i < 26; i++) {
      const x = ((hash(i + 500) * W * 1.3 - drift * 0.12 + Math.sin(time * 0.4 + i) * 4) % W + W) % W;
      const y = horizon + 14 + hash(i + 510) * Math.min(VH - 20, H - horizon - 20);
      const blink = Math.max(0, Math.sin(time * (0.9 + hash(i + 520)) + i * 1.7));
      if (blink < 0.05) continue;
      ctx.fillStyle = `rgba(232, 255, 150, ${(night * blink * 0.7).toFixed(3)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }
  // Birds, far off (gone to roost by night).
  if (night < 0.6) {
    const bird = rgb(mix('#5a5a78', [30, 30, 50], glow), (1 - night / 0.6).toFixed(3));
    for (const b of BIRDS) {
      const x = ((b.x + time * b.speed) % (W + 40)) - 20;
      const y = b.y + Math.sin(time * 1.3 + b.x) * 3;
      const flap = Math.floor(time * 4 + b.x) % 2;
      px(ctx, bird, x, y, 1, 1);
      px(ctx, bird, x - 2, y - flap, 2, 1);
      px(ctx, bird, x + 1, y - flap, 2, 1);
    }
  }
}

// (draft, 11 Dec 2026) The pieces the River Road's coast view (coastVista.js) borrows: the same mountain (with
// the white crept down), the same sky, clouds, moon and stars, and the night and sunset recolouring.
export function tsukiParts() {
  if (!mountain) paintMountain(1);
  return {
    mountain, creep, MW, MH, recolour, moonlit, sunsetSnow, sunriseSnow, layer, blob, cloudLobes, mix, rgb,
    drawMoon, STARS, CLOUDS, BIRDS, isMorning, SKY_DAY, SKY_DUSK, SKY_DAWN, SKY_NIGHT, n1,
  };
}
