import { SCREEN_WIDTH as W } from '../config.js';

// (draft, 29 Nov 2026) Chapter 6's Glass Hollow: the fights in the star's crater (rooms `gh_*`, which say
// `battleArea: 'glass_hollow'`). You stand inside the bowl the falling star melted out of the sand a hundred
// years ago: smoky bottle-green glass all round, the far lip ragged with glass fins, the sides climbing up
// into the smoke. The floor runs away in perspective, ringed where the glass ran and cracked like ice, the
// cracks fanning out from where the star struck; there the glass went amber and the cracks still glow. Out of
// that spot the glass spire rises, slim and leaning, up into the smoke, the hot wind roaring up it, pulling
// the smoke and the embers with it; right at the top, now and then, something glints. Broken shards stand at
// the near corners. The middle, where the box opens, is kept dim and plain.
// Painted once a pixel at a time (same colours as the rooms, src/overworld/glassTiles.js); each frame moves
// only the glow, the wind up the spire, the smoke, the embers, the ash and the glint.

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const hash2 = (x, y) => hash(x * 57.3 + y * 113.9);
const rect = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Soft noise, for the smoke and the run of the glass.
function noise(x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0);
  const b = hash2(x0 + 1, y0);
  const c = hash2(x0, y0 + 1);
  const d = hash2(x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 5.3, y * 2.1 + 1.7) * 0.3 + noise(x * 4.3 + 9.1, y * 4.3 + 3.3) * 0.15;

// The rooms' glass (glassTiles.js), and the smoke and the heat.
const FLOOR = ['#16282a', '#1d322f', '#22392f'].map(rgb);
const FLOOR_HI = rgb('#3c6058');
const FLOOR_LO = rgb('#0c1816');
const SHEEN = rgb('#5e8e80');
const AMBER = ['#6a4018', '#a86a2a', '#e0a050', '#ffd890'].map(rgb);
const ASHF = rgb('#6a6560');
const FACE = rgb('#1d3a36');
const FACE_DARK = rgb('#0e1918');
const FACE_HI = rgb('#5a8a7c');
const SOOT = rgb('#0f0d0b');
const SMOKE = rgb('#2c261d');
const SMOKE_LIT = rgb('#4a3c2a');
const HEAT = rgb('#7a4a1e');
const REFLECT = rgb('#4a4628');

// Where things stand, for a stage `h` high.
function layout(h) {
  const k = h / 164;
  const hy = 50 * k; // the vanishing line
  const floorTop = 60 * k;
  const baseX = 96; // where the star struck, and the spire stands
  const baseY = 86 * k;
  // The far lip of the bowl: low across the back, climbing up the sides, ragged with fins of glass.
  const rim = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    const side = Math.max(0, (Math.abs(x - 160) - 84) / 76);
    let y = 57 * k - 40 * k * side * side - 3 * k * fbm(x / 11, 3.7);
    for (let f = 0; f < 16; f++) {
      const c = hash(f + 900) * W;
      const fw = 3 + hash(f + 920) * 7;
      const fh = (2 + hash(f + 940) * 6) * k;
      y -= fh * Math.max(0, 1 - Math.abs(x - c) / fw);
    }
    rim[x] = y;
  }
  // The spire: its middle line and its half width, from the bottom up.
  const spireX = (y) => baseX + 5 * Math.sin((baseY - y) * 0.035) - (baseY - y) * 0.04;
  const spireHalf = (y) => 2.5 + 12 * Math.pow(clamp((y + 12 * k) / (baseY + 12 * k)), 1.7);
  return { k, hy, floorTop, baseX, baseY, rim, spireX, spireHalf };
}

// Ground underfoot, as a flat plane seen in perspective: screen to ground.
const ground = (L, x, y) => {
  const z = (40 * L.k) / Math.max(0.5, y - L.hy);
  return { z, gx: ((x - 160) / 160) * z * 1.6, pw: (z * 1.6) / 160 };
};

// The cracks like ice: the edges of uneven cells over the ground.
function cellEdge(gx, gz, size) {
  const u = gx / size;
  const v = gz / size;
  const cu = Math.floor(u);
  const cv = Math.floor(v);
  let f1 = 9;
  let f2 = 9;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const px = cu + i + hash2(cu + i, cv + j);
      const py = cv + j + hash2(cv + j + 31, cu + i + 17);
      const d = Math.hypot(u - px, v - py);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
  }
  return (f2 - f1) * size;
}

function skyAt(L, x, y) {
  const t = clamp(y / (L.floorTop));
  let c = mix(SOOT, SMOKE, t * 0.9);
  // Banks of smoke, lying long.
  const n = fbm(x / 46 + 2.1, y / 13 + 0.4);
  c = mix(c, n > 0.5 ? SMOKE_LIT : SOOT, Math.abs(n - 0.5) * 1.1);
  // The heat under the smoke, lighting it from below, strongest over the strike.
  const near = Math.exp(-((x - L.baseX) ** 2) / (2 * 70 * 70));
  c = mix(c, HEAT, clamp(smooth(0.35, 1, t) * (0.25 + 0.55 * near)));
  // The smoke dragged up round the spire by the wind.
  const col = Math.exp(-((x - L.spireX(y)) ** 2) / (2 * 16 * 16));
  const streak = fbm(x / 7, y / 34 + 4);
  c = mix(c, SMOKE_LIT, col * (0.25 + 0.35 * streak));
  return c;
}

function wallAt(L, x, y) {
  // The inside of the bowl climbing up at the sides, ringed where it ran.
  const below = y - L.rim[x];
  let c = mix(FACE, FACE_DARK, clamp(below / (30 * L.k)) * 0.6);
  const ring = Math.sin(below * 1.25 + fbm(x / 9, y / 9) * 4);
  if (ring > 0.86) c = mix(c, FACE_HI, 0.35);
  if (ring < -0.9) c = mix(c, FACE_DARK, 0.5);
  // Lit warm on the faces turned toward the strike.
  c = mix(c, HEAT, 0.18 * Math.exp(-((x - L.baseX) ** 2) / (2 * 90 * 90)));
  return c;
}

function floorAt(L, x, y) {
  const { z, gx, pw } = ground(L, x, y);
  const strike = ground(L, L.baseX, L.baseY);
  const dx = gx - strike.gx;
  const dz = z - strike.z;
  const d = Math.hypot(dx, dz);
  // The glass itself, and the run of it.
  const n = fbm(gx * 3 + 7, z * 3);
  let c = mix(FLOOR[0], FLOOR[2], n);
  // Far off, the glass gives back the glow of the smoke.
  const far = 1 - clamp((y - L.floorTop) / (60 * L.k));
  c = mix(c, REFLECT, far * far * 0.6);
  // Rings where the glass ran out from the strike.
  const ring = Math.cos(d * 26 + n * 2.2);
  if (ring > 0.9 && d < 1.8) c = mix(c, FLOOR_HI, 0.35 * (1 - d / 1.8));
  // A long slant of sheen across it, as in the rooms.
  if (Math.sin((x * 0.6 + y * 1.5) * 0.07 + n * 3) > 0.975) c = mix(c, SHEEN, 0.3);
  // The spire's reflection, under it.
  const under = y - L.baseY;
  if (under > 0 && Math.abs(x - L.baseX) < 9 - under * 0.05) c = mix(c, REFLECT, 0.3 * clamp(1 - under / (70 * L.k)));
  // Amber where the heat was worst.
  const heat = Math.pow(clamp(1 - d / (0.6 + 0.15 * n)), 1.4);
  c = mix(c, AMBER[0], heat * 0.8);
  c = mix(c, AMBER[1], Math.pow(heat, 2.2) * 0.8);
  // Cracks: the ice-like cells, and the long ones fanning from the strike.
  let crack = cellEdge(gx, z, 0.18 + 0.05 * n) < pw * 0.9;
  const rays = 16;
  const u = (Math.atan2(dz, dx) / (Math.PI * 2)) * rays + 0.35 * Math.sin(d * 7) + 0.2 * n;
  const ray = Math.round(u);
  const off = Math.abs(u - ray) * ((Math.PI * 2) / rays) * d;
  if (off < pw * 0.75 && d > 0.04 && d < 0.4 + hash(ray + 400) * 1.2) crack = true;
  if (crack) c = heat > 0.12 ? mix(AMBER[2], AMBER[3], heat) : mix(c, FLOOR_LO, 0.75);
  // Ash blown into the low places.
  if (hash2(x * 3.1, y * 1.7) < 0.008) c = ASHF;
  return { c, crack, heat };
}

function spireAt(L, x, y, under) {
  const cx = L.spireX(y);
  const hw = L.spireHalf(y);
  const u = (x - cx) / hw;
  if (Math.abs(u) > 1) return null;
  // Dark bottle glass, darker than the smoke behind, so it stands out against it.
  let c = mix(FACE_DARK, FACE, 0.55 + 0.25 * fbm(u * 2, y / 14));
  // Facets: the light down its left side, a bright line where the edge turns.
  if (u < -0.5) c = mix(c, FACE_HI, (-u - 0.5) * 1.4);
  if (Math.abs(u + 0.78) < 0.1) c = mix(c, SHEEN, 0.7);
  if (Math.abs(u + 0.12) < 0.08 || Math.abs(u - 0.42) < 0.07) c = mix(c, FACE_DARK, 0.7);
  // The heat's glow down its right side, and its heart still burning, low down.
  const low = clamp((y - 6 * L.k) / (L.baseY - 6 * L.k));
  if (u > 0.62) c = mix(c, AMBER[1], 0.25 + 0.55 * low);
  if (u > 0.88) c = mix(c, AMBER[2], 0.5 * low);
  c = mix(c, AMBER[2], Math.exp(-u * u * 9) * Math.pow(low, 1.8) * 0.7);
  // Rings where it ran, a little crooked.
  if (Math.sin(y * 0.72 + u * 1.6 + fbm(y / 8, 2) * 3) > 0.93) c = mix(c, FACE_HI, 0.5);
  // Up at the top it goes into the smoke.
  return mix(c, under, clamp((22 * L.k - y) / (26 * L.k)) * 0.8);
}

// A shard of broken glass standing at a near corner: a slim leaning blade.
function shard(img, h, bx, bw, tipX, tipY, lit) {
  for (let y = Math.max(0, Math.floor(tipY)); y < h; y++) {
    const t = (y - tipY) / (h - tipY);
    const left = tipX + (bx - tipX) * t;
    const right = tipX + (bx + bw - tipX) * t;
    for (let x = Math.floor(left); x <= Math.ceil(right); x++) {
      if (x < 0 || x >= W) continue;
      const u = right > left ? (x - left) / (right - left) : 0.5;
      let c = mix(FACE_DARK, FACE, 0.4);
      if (u < 0.22) c = mix(c, lit ? FACE_HI : FACE, 0.55);
      else if (u > 0.55) c = mix(c, SOOT, 0.45);
      if (x === Math.floor(left) || x === Math.ceil(right)) c = mix(c, lit ? SHEEN : FACE_HI, 0.5);
      if (Math.abs(u - 0.4 - Math.sin(y * 0.4) * 0.08) < 0.04 && hash(y + bx) < 0.6) c = AMBER[1];
      const i = (y * W + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
  }
}

const cache = new Map();
function paint(height) {
  if (cache.has(height)) return cache.get(height);
  const L = layout(height);
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height });
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(W, height);
  const cracks = new Uint8Array(W * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < W; x++) {
      let c;
      const rimY = L.rim[x];
      if (y < rimY) c = skyAt(L, x, y);
      else if (y < L.floorTop) {
        c = wallAt(L, x, y);
        // The lip itself catches the glow.
        if (y - rimY < 1.2) c = mix(c, mix(FACE_HI, AMBER[1], Math.exp(-((x - L.baseX) ** 2) / 5000)), 0.6);
      } else {
        const f = floorAt(L, x, y);
        c = f.c;
        if (f.crack) cracks[y * W + x] = f.heat > 0.12 ? 2 : 1;
      }
      // The spire, standing in front of all that from its foot up.
      if (y <= L.baseY + 1) {
        const s = spireAt(L, x, y, c);
        if (s) c = s;
      }
      const i = (y * W + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
  }
  // A glint along the top of each cold crack, so they read as cut into the glass.
  for (let y = 1; y < height; y++) {
    for (let x = 0; x < W; x++) {
      if (cracks[y * W + x] !== 1 || cracks[(y - 1) * W + x] || hash2(x, y) > 0.35) continue;
      const i = ((y - 1) * W + x) * 4;
      const c = mix([img.data[i], img.data[i + 1], img.data[i + 2]], SHEEN, 0.45);
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2];
    }
  }
  // The mound of run glass at the spire's foot.
  for (let y = Math.floor(L.baseY - 6 * L.k); y < L.baseY + 5 * L.k; y++) {
    for (let x = L.baseX - 26; x < L.baseX + 26; x++) {
      const e = ((x - L.baseX) / 24) ** 2 + ((y - L.baseY) / (5 * L.k)) ** 2;
      if (e > 1 || y < 0) continue;
      const top = y < L.baseY;
      let c = mix(FACE, AMBER[top ? 1 : 0], top ? 0.35 + 0.3 * (1 - e) : 0.5);
      if (e > 0.82 && top) c = mix(c, FACE_HI, 0.4);
      if (hash2(x, y + 50) < 0.06) c = AMBER[2];
      const i = (y * W + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2];
    }
  }
  // Shards at the near corners, out of the way of whoever's fighting.
  shard(img, height, -6, 16, 4, height - 40 * L.k, true);
  shard(img, height, 8, 12, 17, height - 26 * L.k, true);
  shard(img, height, 20, 9, 28, height - 13 * L.k, false);
  shard(img, height, 300, 18, 312, height - 46 * L.k, false);
  shard(img, height, 292, 11, 289, height - 24 * L.k, true);
  shard(img, height, 314, 10, 322, height - 30 * L.k, false);
  ctx.putImageData(img, 0, 0);
  // Keep the middle dim and plain for the box.
  const g = ctx.createRadialGradient(166, 84 * L.k, 8, 166, 84 * L.k, 62);
  g.addColorStop(0, 'rgba(5, 10, 9, 0.62)');
  g.addColorStop(1, 'rgba(5, 10, 9, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, height);
  // A little darker up in the smoke, and along the bottom.
  const v = ctx.createLinearGradient(0, 0, 0, height);
  v.addColorStop(0, 'rgba(6, 5, 4, 0.45)');
  v.addColorStop(0.3, 'rgba(6, 5, 4, 0)');
  v.addColorStop(0.85, 'rgba(4, 8, 7, 0)');
  v.addColorStop(1, 'rgba(4, 8, 7, 0.4)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, height);
  const parts = { canvas, L };
  cache.set(height, parts);
  return parts;
}

function drawHollow(ctx, time, height) {
  const { canvas, L } = paint(height);
  ctx.drawImage(canvas, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // The strike still breathing heat.
  const breath = 0.6 + 0.25 * Math.sin(time * 1.1) + 0.1 * Math.sin(time * 4.3);
  const glow = ctx.createRadialGradient(L.baseX, L.baseY, 2, L.baseX, L.baseY, 46);
  glow.addColorStop(0, `rgba(255, 150, 60, ${0.22 * breath})`);
  glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(L.baseX - 46, L.baseY - 46, 92, 92);
  // The hot wind roaring up the spire: streaks of light racing up it.
  for (let i = 0; i < 22; i++) {
    const speed = 70 + hash(i + 10) * 60;
    const y = L.baseY - ((time * speed + hash(i + 20) * 300) % (L.baseY + 20));
    const x = L.spireX(y) + (hash(i + 30) - 0.5) * L.spireHalf(y) * 1.5;
    const len = 3 + Math.floor(hash(i + 40) * 6);
    const a = 0.6 * clamp(y / (L.baseY * 0.5)) * clamp((L.baseY - y) / 10);
    ctx.fillStyle = hash(i + 50) < 0.35 ? `rgba(255, 190, 110, ${a})` : `rgba(190, 240, 220, ${a})`;
    ctx.fillRect(Math.round(x), Math.round(y), 1, len);
  }
  ctx.restore();
  // Smoke pulled up round the spire, spreading as it goes.
  for (let i = 0; i < 7; i++) {
    const p = (time * 0.09 + hash(i + 60)) % 1;
    const y = L.baseY - 10 - p * (L.baseY + 10);
    const x = L.spireX(y) + Math.sin(time * 0.8 + i * 2) * (4 + p * 10);
    const r = 8 + p * 22;
    const s = ctx.createRadialGradient(x, y, 1, x, y, r);
    s.addColorStop(0, `rgba(80, 66, 50, ${0.22 * Math.sin(p * Math.PI)})`);
    s.addColorStop(1, 'rgba(80, 66, 50, 0)');
    ctx.fillStyle = s;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Smoke rolling over the top.
  for (let i = 0; i < 9; i++) {
    const x = ((hash(i + 70) * (W + 140) + time * (4 + hash(i + 80) * 5)) % (W + 140)) - 70;
    const y = 4 + hash(i + 90) * height * 0.2 - Math.sin(time * 0.2 + i) * 2;
    const r = 20 + hash(i + 95) * 24;
    const s = ctx.createRadialGradient(x, y, 2, x, y, r);
    s.addColorStop(0, 'rgba(24, 20, 16, 0.4)');
    s.addColorStop(1, 'rgba(24, 20, 16, 0)');
    ctx.fillStyle = s;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Embers going up on the wind, most of them off the strike.
  for (let i = 0; i < 30; i++) {
    const nearSpire = i < 16;
    const speed = nearSpire ? 22 + hash(i + 100) * 26 : 8 + hash(i + 100) * 10;
    const y = height - ((time * speed + hash(i + 110) * height) % (height + 8));
    const baseX = nearSpire ? L.spireX(Math.max(0, y)) + (hash(i + 120) - 0.5) * 50 : hash(i + 120) * W;
    const x = baseX + Math.sin(time * (1 + hash(i + 130)) + i) * 4;
    // Fewer over the middle, so the box reads.
    if (x > 116 && x < 204 && y > 40 && y < 128 && hash(i + 140) < 0.7) continue;
    const f = Math.sin(time * 9 + i * 3);
    rect(ctx, f > 0.5 ? '#ffd080' : f > -0.3 ? '#f08a30' : '#9a3a10', x, y);
  }
  // Ash drifting up, slower.
  for (let i = 0; i < 16; i++) {
    const y = height - ((time * (5 + hash(i + 150) * 6) + hash(i + 160) * height) % (height + 6));
    const x = (hash(i + 170) * W + time * 3 + Math.sin(time * 0.6 + i) * 5) % W;
    if (x > 116 && x < 204 && y > 40 && y < 128) continue;
    rect(ctx, hash(i + 180) < 0.5 ? '#8a8480' : '#5a5550', x, y);
  }
  // High in the smoke over the spire, now and then, something glints.
  const gx = Math.round(L.spireX(0) + 2);
  const gy = Math.round(7 * L.k);
  const tw = Math.pow(Math.max(0, Math.sin(time * 0.9)), 14);
  rect(ctx, `rgba(255, 236, 190, ${0.25 + 0.75 * tw})`, gx, gy);
  if (tw > 0.05) {
    const arm = Math.round(1 + tw * 4);
    ctx.fillStyle = `rgba(255, 236, 190, ${0.7 * tw})`;
    ctx.fillRect(gx - arm, gy, arm * 2 + 1, 1);
    ctx.fillRect(gx, gy - arm, 1, arm * 2 + 1);
  }
}

export const GLASS_BACKDROPS = {
  // The Glass Hollow, the star's crater (rooms say `battleArea: 'glass_hollow'`).
  glass_hollow: drawHollow,
};
