import { SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { vistaHash as hash } from '../engine/noise.js';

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
function paintMountain() {
  const c = makeCanvas(MW, MH);
  const g = c.getContext('2d');
  const cx = MW * 0.55;
  const peak = 8;
  // The ridge line: a steep cone with a shoulder on the left and a long arm on the right.
  const top = new Float32Array(MW);
  for (let x = 0; x < MW; x++) {
    const d = (x - cx) / (MW * 0.5);
    let h = Math.max(0, 1 - Math.abs(d) ** 0.95 * 1.05);
    h = h ** 1.25;
    // The shoulder to the left of the summit.
    const sh = Math.max(0, 1 - Math.abs((x - MW * 0.3) / 40));
    h = Math.max(h, 0.55 * sh ** 1.4 + h * 0.2);
    // Rough edges along the skyline.
    h += (n1(x, 11, 9) - 0.5) * 0.05 + (n1(x, 17, 3) - 0.5) * 0.015;
    top[x] = MH - h * (MH - peak);
  }
  // Snow to halfway down: the line wanders, and runs down the gullies in tongues.
  const snowline = (x) => {
    const base = peak + (MH - peak) * 0.5;
    const gully = Math.max(0, Math.sin(x * 0.21 + 1.3)) ** 6 * 18;
    return base + (n1(x, 23, 11) - 0.5) * 12 + gully;
  };
  for (let x = 0; x < MW; x++) {
    const sky = Math.ceil(top[x]);
    // Which side of the main ridge (the summit's fall line, bent a little): the right side is in shade.
    const ridgeX = cx;
    for (let y = sky; y < MH; y++) {
      const ridge = ridgeX + (y - peak) * 0.18 + (n1(y, 31, 7) - 0.5) * 6;
      const shade = x > ridge;
      // The shoulder has its own fall line.
      const shoulderShade = x > MW * 0.3 + (y - top[Math.round(MW * 0.3)]) * 0.35 && x < ridgeX - 10 && y > top[Math.round(MW * 0.3)];
      const dark = shade || shoulderShade;
      const snow = y < snowline(x);
      const roll = hash(x * 13.7 + y * 3.1);
      // Gullies: darker streaks running down the face.
      const streak = Math.sin(x * 0.21 + 1.3 + y * 0.012) > 0.93;
      let color;
      if (snow) color = streak ? (dark ? SNOW_SHADE[1] : SNOW_SHADE[2]) : (dark ? SNOW_SHADE : SNOW_LIT)[Math.floor(roll * 3)];
      else color = (dark ? ROCK_SHADE : ROCK_LIT)[Math.floor(roll * 3)];
      g.fillStyle = color;
      g.fillRect(x, y, 1, 1);
    }
    // The lit edge of the skyline.
    g.fillStyle = '#ffffff';
    if (sky < snowline(x)) g.fillRect(x, sky, 1, 1);
  }
  // Rock showing through the snow up high: a few dark crags and their snowy tops.
  for (let i = 0; i < 9; i++) {
    const x = Math.round(cx - 50 + hash(i + 40) * 110);
    const y0 = Math.round(Math.max(top[x] + 6, peak + 14 + hash(i + 41) * 50));
    if (y0 > snowline(x) - 4) continue;
    const len = 4 + Math.round(hash(i + 42) * 8);
    for (let k = 0; k < len; k++) {
      g.fillStyle = x > cx ? '#6e7394' : '#8a90ae';
      g.fillRect(x + Math.round(k * 0.3), y0 + k, 2, 1);
    }
    g.fillStyle = '#ffffff';
    g.fillRect(x - 1, y0 - 1, 3, 1);
  }
  // The lower slopes go into the haze: a soft pale wash, stronger the lower it is.
  const haze = g.createLinearGradient(0, MH * 0.5, 0, MH);
  haze.addColorStop(0, 'rgba(236, 226, 240, 0)');
  haze.addColorStop(1, 'rgba(236, 226, 240, 0.85)');
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = haze;
  g.fillRect(0, 0, MW, MH);
  g.globalCompositeOperation = 'source-over';
  return c;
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

// Far hills along the horizon: two layers, pale lilac-pink, rounded.
function hills(ctx, horizon, drift, layer) {
  const colors = layer ? ['#e7bfd4', '#dcaec8'] : ['#d9c7e2', '#cbb6d8'];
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

const CLOUDS = Array.from({ length: 7 }, (_, i) => ({ x: hash(i + 1) * W * 1.4, y: 10 + hash(i + 20) * 40, w: 26 + hash(i + 40) * 40, speed: 1 + hash(i + 60) * 1.5 }));
const BIRDS = Array.from({ length: 3 }, (_, i) => ({ x: hash(i + 70) * W, y: 40 + hash(i + 71) * 30, speed: 6 + hash(i + 72) * 5 }));

export function drawTsukiVista(ctx, view, time) {
  const rise = view.rise ?? 0;
  const drift = view.driftX ?? 0;
  const night = view.night ?? 0;
  const dusk = view.dusk ?? 0;
  const big = Math.max(0, Math.min(1, view.big ?? 0));
  const horizon = Math.round(128 + Math.min(70, rise * 0.15));
  // Sky: clear spring blue, paler and a touch pink down at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#78b0e6');
  sky.addColorStop(0.6, '#b8d8f2');
  sky.addColorStop(1, '#f2e2ec');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 1);
  for (const c of CLOUDS) {
    const x = ((c.x + time * c.speed - drift * 0.02) % (W + 140)) - 70;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(Math.round(x), Math.round(c.y), Math.round(c.w), 4);
    ctx.fillRect(Math.round(x + 5), Math.round(c.y - 3), Math.round(c.w - 14), 3);
    ctx.fillStyle = 'rgba(214, 226, 240, 0.9)';
    ctx.fillRect(Math.round(x + 2), Math.round(c.y + 4), Math.round(c.w - 4), 2);
  }
  // The mountain, standing up out of the far hills.
  mountain ??= paintMountain();
  const scale = 1 + big * 0.6;
  const mw = Math.round(MW * scale);
  const mh = Math.round(MH * scale);
  const mx = Math.round(W * 0.56 - mw * 0.55 - drift * 0.015);
  const my = horizon - mh + 6;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(mountain, mx, my, mw, mh);
  ctx.restore();
  // A wisp of cloud caught on its flank.
  const wisp = Math.sin(time * 0.05) * 6;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fillRect(Math.round(mx + mw * 0.62 + wisp), Math.round(my + mh * 0.38), 30, 2);
  ctx.fillRect(Math.round(mx + mw * 0.66 + wisp), Math.round(my + mh * 0.38 - 2), 16, 2);
  hills(ctx, horizon, drift, 0);
  hills(ctx, horizon, drift, 1);
  // Below the horizon: the valley in flower.
  valley ??= paintValley();
  const vx = -(((drift * 0.12) % VW) + VW) % VW;
  for (let x = vx; x < W; x += VW) ctx.drawImage(valley, Math.round(x), horizon + 2);
  if (horizon + 2 + VH < H) {
    ctx.fillStyle = '#e88fb4';
    ctx.fillRect(0, horizon + 2 + VH, W, H - horizon - 2 - VH);
  }
  // Mist lying along the valley in bands.
  for (let i = 0; i < 3; i++) {
    const y = horizon + 10 + i * 22;
    const a = 0.18 + 0.08 * Math.sin(time * 0.2 + i);
    ctx.fillStyle = `rgba(255, 246, 250, ${a.toFixed(3)})`;
    ctx.fillRect(0, y, W, 4 + i * 2);
  }
  // Birds, far off.
  for (const b of BIRDS) {
    const x = ((b.x + time * b.speed) % (W + 40)) - 20;
    const y = b.y + Math.sin(time * 1.3 + b.x) * 3;
    const flap = Math.floor(time * 4 + b.x) % 2;
    px(ctx, '#5a5a78', x, y, 1, 1);
    px(ctx, '#5a5a78', x - 2, y - flap, 2, 1);
    px(ctx, '#5a5a78', x + 1, y - flap, 2, 1);
  }
  // The time of day over all of it.
  if (dusk > 0) {
    ctx.fillStyle = `rgba(255, 150, 90, ${(dusk * 0.25).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (night > 0) {
    ctx.fillStyle = `rgba(14, 18, 48, ${(night * 0.72).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // Stars, and the snow still faintly white under them.
    for (let i = 0; i < 40; i++) {
      const sx = hash(i + 200) * W;
      const sy = hash(i + 220) * (horizon - 30);
      const tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
      ctx.fillStyle = `rgba(255, 255, 255, ${(night * tw * 0.8).toFixed(3)})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1);
    }
  }
}
