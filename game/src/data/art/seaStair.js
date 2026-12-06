// THE SEA STAIR (draft, 22 November 2026): the old gate in Saltcombe's quay rail and the steps under it.
// Drawn like saltcombeProps.js: rows of characters from the small painter below, 16 pixels to a tile,
// standing on the bottom edge, starting at their own tile and going right. Every id starts `qs_` (quay stair).
//
//   qs_sea_gate        the gate, shut: two stone posts, iron leaves rusted solid, and where a lock should be
//                      a little sun cast in the iron (2 wide, stands on the quay's rail row)
//   qs_sea_gate_open   the same gate standing open, its leaves folded back to the posts
//   qs_sea_steps       stone steps going down from the gate into the harbour, the lower ones under water
//                      (2 wide, 3 tall, lies flat on the water)
//   qs_sea_road        the old stones out from the foot of the steps, just under the surface, with the light
//                      still in them (2 wide, 5 tall, lies flat on the water); also an animation (qs_sea_road)
//
// Animations (a cutscene plays them: src/data/scenes/seaStair.js):
//   qs_gate_wake       the rust giving all at once, the leaves banging back (once)
//   qs_road_wake       the light running down the steps' foot and on out along the stones (once)
//   qs_folk_*_walk     Saltcombe folk walking, cut from their own standing sprites (coastFolk.js): the body
//                      lifts a pixel and the feet take turns, eight frames a cycle

import { CF_PALETTE, CF_KID_PUP_SPRITES, CF_KID_OTTER_SPRITES, CF_CLERK_PUFFIN_SPRITES, CF_RAT_INNKEEPER_SPRITES, CF_ORLA_SPRITES, CF_WRASSE_SPRITES, CF_CRAB_COCKLE_SPRITES } from './coastFolk.js';

// --- A tiny painter (as in saltcombeProps.js) ---------------------------
const OUT = '#1a1410';
const colors = new Map();
const palette = {};
function char(hex) {
  if (!colors.has(hex)) {
    const c = String.fromCharCode(0x8600 + colors.size);
    colors.set(hex, c);
    palette[c] = hex;
  }
  return colors.get(hex);
}

class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.cells = Array.from({ length: h }, () => Array(w).fill(null));
  }

  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.cells[y][x] = c || null;
  }

  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.cells[y][x] : null;
  }

  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }

  line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) this.set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c);
  }

  outline(c, only = null) {
    const edge = [];
    for (let y = -1; y <= this.h; y++) {
      for (let x = -1; x <= this.w; x++) {
        if (this.get(x, y)) continue;
        if (only && !only(x, y)) continue;
        if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) edge.push([x, y]);
      }
    }
    for (const [x, y] of edge) this.set(x, y, c);
  }

  rows() {
    return this.cells.map((row) => row.map((c) => (c ? char(c) : '.')).join(''));
  }
}

// A little noise, the same every time.
function noise(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// [dark, mid, light, top]
const STONE = ['#343c3a', '#56605c', '#7a8680', '#9aa6a0'];
const IRON = ['#1c2022', '#33393c', '#525a5e', '#6e787a'];
const RUST = ['#5a2e1a', '#8a4a26', '#b06a34'];
const VERD = ['#2e5a4c', '#4a8270'];
const WEED = ['#22381e', '#3a5a2c', '#56783a'];
const BRONZE = ['#4a3c26', '#6a5a3a', '#8a7448'];
const GOLD = ['#c88a2a', '#ffc864', '#fff0b8', '#ffffff'];
const DEEP = '#1a2c32';
// Sea over stone: see-through, so the harbour's own water shows through it.
const WASH = ['#2a5a6c55', '#2a5a6c99', '#244e5ecc'];
const FOAM = '#cfe8e4';

// --- The gate ------------------------------------------------------------
// 32 x 32, on two tiles of the quay's rail row (it reaches up over the row above). `wake` 0 is
// shut and cold; 1..3 the sun on it warming to a blaze; `open` 0 shut .. 1 the leaves right back.
function gate({ wake = 0, open = 0, flakes = 0 } = {}) {
  const g = new Grid(32, 32);
  // The opening behind the leaves: shadow, the stair dropping away below the boards.
  const gap = Math.round(open * 9);
  // Two stone posts, a cap on each.
  for (const x0 of [0, 27]) {
    g.rect(x0, 6, 5, 26, STONE[1]);
    g.rect(x0, 6, 1, 26, STONE[0]);
    g.rect(x0 + 4, 6, 1, 26, STONE[0]);
    g.rect(x0 + 1, 6, 1, 26, STONE[2]);
    for (let y = 10; y < 31; y += 5) g.rect(x0, y, 5, 1, STONE[0]);
    g.rect(x0 - (x0 ? 1 : 0), 3, 6, 3, STONE[2]);
    g.rect(x0 - (x0 ? 1 : 0), 3, 6, 1, STONE[3]);
    g.rect(x0 - (x0 ? 1 : 0), 5, 6, 1, STONE[0]);
    // Weed and a wet line low on the posts, where the sea has been at them.
    for (let x = x0; x < x0 + 5; x++) if (noise(x * 3.1) > 0.35) g.set(x, 29 + Math.round(noise(x) * 2), WEED[1]);
    g.set(x0 + 2, 28, VERD[0]);
  }
  // The leaves: an arch of iron bars between the posts, each leaf swinging back toward its post.
  const leaf = (side) => {
    // side -1: the left leaf (x 5..15), +1: the right (16..26). Folded back, it narrows to its post.
    const hinge = side < 0 ? 5 : 26;
    const full = 11;
    const width = Math.max(2, Math.round(full - gap));
    const xs = [];
    for (let i = 0; i < width; i++) xs.push(side < 0 ? hinge + i : hinge - i);
    const arch = (x) => 8 + Math.round(4 * ((x - 15.5) / 10.5) ** 2);
    for (const [i, x] of xs.entries()) {
      // Where this bar would be on the shut leaf (so the arch keeps its shape as it folds).
      const along = Math.round((i / Math.max(1, width - 1)) * (full - 1));
      const sx = side < 0 ? 5 + along : 26 - along;
      const top = arch(sx) + Math.round(open * 2);
      const bar = along % 3 === 0 || along === full - 1;
      if (bar) {
        g.rect(x, top, 1, 31 - top, IRON[1]);
        g.set(x, top, IRON[3]);
      }
      // The top rail and two cross rails.
      g.set(x, top, IRON[2]);
      g.set(x, top + 1, IRON[1]);
      for (const y of [18, 27]) g.set(x, y + (open ? 1 : 0), IRON[2]);
      g.set(x, 30, IRON[0]);
      // Rust down the bars, verdigris low.
      if (bar && noise(x * 5.7 + side) > 0.45) g.rect(x, 20 + Math.round(noise(x) * 4), 1, 3, RUST[1]);
      if (noise(x * 2.3 + side * 9) > 0.6) g.set(x, 28, VERD[1]);
    }
    return xs;
  };
  // Behind the bars: shadow (the boards end and the stair drops away), drawn first where the leaves don't cover.
  for (let x = 5; x <= 26; x++) for (let y = 12; y <= 30; y++) if (!g.get(x, y)) g.set(x, y, null);
  const left = leaf(-1);
  const right = leaf(1);
  // Shut, the gaps between the bars are dark: you can't see through to anything.
  if (gap < 2) {
    for (let x = 5; x <= 26; x++) {
      const top = 8 + Math.round(4 * ((x - 15.5) / 10.5) ** 2) + 2;
      for (let y = top; y <= 29; y++) if (!g.get(x, y)) g.set(x, y, DEEP);
    }
  }
  // The meeting of the leaves: a double bar, rusted together.
  if (gap < 1) {
    g.rect(15, 8, 2, 23, IRON[1]);
    g.rect(16, 8, 1, 23, IRON[2]);
    for (let y = 12; y < 30; y += 3) g.set(15, y, RUST[2]);
    g.rect(14, 24, 4, 5, RUST[1]);
    g.rect(15, 25, 2, 3, RUST[0]);
  }
  // Rust flaking away as it gives.
  for (let i = 0; i < flakes; i++) {
    const x = 7 + Math.floor(noise(i * 7.7 + flakes) * 18);
    const y = 14 + Math.floor(noise(i * 3.3 + flakes * 2) * 16);
    g.set(x, y, i % 2 ? RUST[2] : RUST[1]);
  }
  // The sun: on the meeting of the leaves when shut, on the right leaf once it's open.
  const sx = gap < 1 ? 15.5 : right[right.length - 1] + 0.5 - 1;
  const sy = 19 + Math.round(open * 1);
  const warm = wake > 0;
  const body = warm ? [GOLD[0], GOLD[1], GOLD[2]][Math.min(2, wake - 1)] : BRONZE[1];
  const rim = warm ? GOLD[0] : BRONZE[0];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.2) g.set(sx + dx, sy + dy, d > 2.3 ? rim : body);
    }
  }
  // Its rays: eight short ones.
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const len = warm ? 2 + Math.min(2, wake) : 2;
    for (let r = 4; r < 4 + len; r++) g.set(sx + Math.cos(a) * r, sy + Math.sin(a) * r, warm ? (r === 4 ? GOLD[1] : GOLD[0]) : BRONZE[2]);
  }
  // Its face, worn nearly smooth by hands (a brighter middle when lit).
  if (warm) {
    g.rect(sx - 1, sy - 1, 2, 2, wake >= 2 ? GOLD[3] : GOLD[2]);
  } else {
    g.set(sx - 1, sy - 1, BRONZE[2]);
    g.set(sx, sy, BRONZE[2]);
    // Green in the cracks of it.
    g.set(sx + 1, sy + 1, VERD[0]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The steps ------------------------------------------------------------
// 32 x 48, lying flat on the water below the gate: a stair of old stone going down toward you, low
// kerbs either side, each step a tread and a dark riser. The sea is over the lower ones.
function steps() {
  const g = new Grid(32, 48);
  const STEP = 6;
  for (let s = 0; s * STEP < 48; s++) {
    const y0 = s * STEP;
    // Tread, then the riser's dark face.
    g.rect(3, y0, 26, STEP - 2, STONE[2]);
    g.rect(3, y0, 26, 1, STONE[3]);
    g.rect(3, y0 + STEP - 2, 26, 2, STONE[0]);
    // The joints between slabs, a different place each step.
    const j = 8 + Math.floor(noise(s * 4.1) * 14);
    g.rect(j, y0, 1, STEP - 2, STONE[1]);
    if (s % 2) g.rect(j + 7 > 27 ? j - 7 : j + 7, y0, 1, STEP - 2, STONE[1]);
    // Worn hollows down the middle, where feet went.
    g.rect(13, y0 + 1, 6, 1, STONE[1]);
    // Weed on the lower ones.
    if (s >= 3) for (let x = 4; x < 28; x++) if (noise(x * 1.7 + s * 13) > 0.72) g.set(x, y0 + STEP - 3, WEED[1 + (x % 2)]);
  }
  // The kerbs.
  for (const x0 of [0, 29]) {
    g.rect(x0, 0, 3, 48, STONE[1]);
    g.rect(x0 + (x0 ? 2 : 0), 0, 1, 48, STONE[0]);
    g.rect(x0 + (x0 ? 0 : 2), 0, 1, 48, STONE[2]);
  }
  // The sea over the lower steps: deeper the further down.
  for (let y = 14; y < 48; y++) {
    const wash = y < 22 ? WASH[0] : y < 42 ? WASH[1] : WASH[2];
    for (let x = 0; x < 32; x++) if (g.get(x, y)) g.set(x, y, mixWash(g.get(x, y), wash));
  }
  // The water's edge across it: a broken line of foam.
  for (let x = 0; x < 32; x++) if (noise(x * 2.9) > 0.25) g.set(x, 14 + (x % 5 === 0 ? 1 : 0), FOAM);
  return g.rows();
}

// The colour of stone under that much sea (worked out here, so each is a plain colour).
function mixWash(stone, wash) {
  const a = parseInt(wash.slice(7, 9), 16) / 255;
  const s = [1, 3, 5].map((i) => parseInt(stone.slice(i, i + 2), 16));
  const w = [1, 3, 5].map((i) => parseInt(wash.slice(i, i + 2), 16));
  return `#${s.map((v, i) => Math.round(v * (1 - a) + w[i] * a).toString(16).padStart(2, '0')).join('')}`;
}

// --- The road out ---------------------------------------------------------
// 32 x 80, lying flat on the water: two-abreast old flat stones out from the foot of the steps, set
// a little crooked, wet, weed at their edges, the sea lapping just over their rims. `lit` 0..1 is how
// much of the light is still in them (down to row `front`, in pixels); past the front they're only a
// shape under the water. `sparkle` moves the glints.
const STONES = (() => {
  const out = [];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 2; col++) {
      const n = row * 2 + col;
      out.push({
        x: 3 + col * 13 + Math.round((noise(n * 3.7) - 0.5) * 3),
        y: 2 + row * 11 + Math.round((noise(n * 5.1) - 0.5) * 3),
        w: 11 + Math.round(noise(n * 2.2) * 2),
        h: 8 + Math.round(noise(n * 6.6) * 1),
      });
    }
  }
  return out;
})();
function road({ front = 80, lit = 1, sparkle = 0, head = false } = {}) {
  const g = new Grid(32, 80);
  for (const [i, s] of STONES.entries()) {
    const reached = s.y + s.h <= front;
    // Only the crown of each stone is out of the water; the rest is seen through a hand of sea.
    const top = reached ? (lit > 0.5 ? '#8e9284' : STONE[2]) : mixWash(STONE[1], WASH[2]);
    const sunk = reached ? mixWash(lit > 0.5 ? '#9a9478' : STONE[2], WASH[1]) : mixWash(STONE[1], WASH[2]);
    const side = reached ? mixWash(STONE[0], WASH[1]) : mixWash(STONE[0], WASH[2]);
    const hi = reached ? (lit > 0.5 ? '#cfc49a' : STONE[3]) : mixWash(STONE[2], WASH[2]);
    // Rounded corners: the slab, then its lit top, then its wet near edge.
    for (let y = 0; y < s.h; y++) {
      for (let x = 0; x < s.w; x++) {
        const corner = (x === 0 || x === s.w - 1) && (y === 0 || y === s.h - 1);
        if (corner) continue;
        g.set(s.x + x, s.y + y, y >= s.h - 2 ? side : y >= 4 ? sunk : top);
      }
    }
    g.rect(s.x + 1, s.y, s.w - 2, 1, hi);
    if (reached) {
      // Weed at an edge, and the sea lapping over a rim.
      if (noise(i * 9.1) > 0.4) g.rect(s.x + 1 + Math.floor(noise(i) * (s.w - 4)), s.y + s.h - 2, 2, 1, WEED[2]);
      for (let x = 1; x < s.w - 1; x++) if (noise(x * 1.3 + i * 7) > 0.55) g.set(s.x + x, s.y + 4, FOAM);
      // The light in them: a few warm glints that come and go.
      if (lit > 0.5) {
        for (let k = 0; k < 2; k++) {
          const gx = s.x + 2 + Math.floor(noise(i * 4.4 + k * 17 + sparkle * 3.3) * (s.w - 4));
          const gy = s.y + 1 + Math.floor(noise(i * 2.8 + k * 5 + sparkle * 1.9) * 3);
          g.set(gx, gy, (k + sparkle + i) % 3 === 0 ? GOLD[3] : GOLD[2]);
        }
      }
    }
  }
  // The head of the light as it runs: a bright band across the stones it's just reached.
  if (head && front < 80) {
    for (let x = 1; x < 31; x++) {
      for (let y = Math.max(0, front - 6); y < front; y++) {
        if (!g.get(x, y)) continue;
        g.set(x, y, y >= front - 2 ? GOLD[3] : y >= front - 4 ? GOLD[2] : GOLD[1]);
      }
    }
  }
  return g.rows();
}

// --- Folk walking -----------------------------------------------------------
// From a standing frame: the body lifts a pixel and one foot comes up with it while the other stays
// planted, then down, then the other. Eight frames: stand, foot up, step, foot down, stand, and the
// same on the other side. (The bottom `feet` rows are the feet; the middle column splits them.)
function walkCycle(rows, feet = 2) {
  const h = rows.length;
  const w = rows[0].length;
  const mid = Math.floor(w / 2);
  const at = (x, y) => (y >= 0 && y < h ? [...rows[y]][x] ?? '.' : '.');
  // `lift`: how far the body comes up; `foot` -1 lifts the left foot with it, +1 the right, 0 neither.
  const frame = (lift, foot) => {
    const out = Array.from({ length: h }, () => Array(w).fill('.'));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = at(x, y);
        if (c === '.') continue;
        const isFoot = y >= h - feet;
        const side = x < mid ? -1 : 1;
        const up = isFoot ? (foot === side ? Math.max(1, lift) : 0) : lift;
        const ty = y - up;
        if (ty >= 0) out[ty][x] = c;
      }
    }
    // Under a lifted foot, nothing (it has come up off the ground).
    return out.map((r) => r.join(''));
  };
  return {
    a: frame(0, 0), b: frame(0, -1), c: frame(1, -1), d: frame(0, -1),
    e: frame(0, 0), f: frame(0, 1), g: frame(1, 1), h: frame(0, 1),
  };
}

export const QS_PROP_SPRITES = {
  qs_sea_gate: gate(),
  qs_sea_gate_open: gate({ open: 1 }),
  qs_sea_steps: steps(),
  qs_sea_road: road({ sparkle: 0 }),
};

// The colours the rows above use (on private characters), for PROP_PALETTE.
export const QS_PALETTE_EXTRA = palette;
export const QS_PALETTE = palette;

// The gate giving (ten frames, played once; 23 Nov 2026, no glow: Bramble shoulders it, the rust
// cracks and sheds, and the leaves bang back against the posts).
export const QS_GATE_WAKE_SPRITES = {
  a: gate({ flakes: 4 }),
  b: gate({ flakes: 10 }),
  c: gate({ flakes: 14 }),
  d: gate({ flakes: 14, open: 0.08 }),
  e: gate({ flakes: 10, open: 0.25 }),
  f: gate({ flakes: 8, open: 0.5 }),
  g: gate({ flakes: 5, open: 0.8 }),
  h: gate({ flakes: 3, open: 1 }),
  i: gate({ flakes: 1, open: 0.94 }),
  j: gate({ open: 1 }),
};

// The light running out along the stones (twelve frames, once), then the stones as they stay.
export const QS_ROAD_WAKE_SPRITES = Object.fromEntries(Array.from({ length: 12 }, (_, i) => {
  const front = Math.round(((i + 1) / 12) * 86);
  return [String.fromCharCode(97 + i), i === 11 ? road({ sparkle: 0 }) : road({ front, head: true })];
}));
// The light still in them: glints that come and go (the prop plays it as it sits).
export const QS_SEA_ROAD_SPRITES = { a: road({ sparkle: 0 }), b: road({ sparkle: 1 }), c: road({ sparkle: 2 }), d: road({ sparkle: 3 }) };

// Folk walking (their own palette: coastFolk.js).
export const QS_FOLK_PALETTE = CF_PALETTE;
export const QS_FOLK_PUP_WALK_SPRITES = walkCycle(CF_KID_PUP_SPRITES.a, 2);
export const QS_FOLK_OTTER_WALK_SPRITES = walkCycle(CF_KID_OTTER_SPRITES.a, 2);
export const QS_FOLK_CLERK_WALK_SPRITES = walkCycle(CF_CLERK_PUFFIN_SPRITES.a, 2);
export const QS_FOLK_RAT_WALK_SPRITES = walkCycle(CF_RAT_INNKEEPER_SPRITES.a, 2);
// (draft, 23 Nov 2026) Down the hill stair to see you off: Orla, Mrs Wrasse and the cockle crab.
export const QS_FOLK_ORLA_WALK_SPRITES = walkCycle(CF_ORLA_SPRITES.a, 2);
export const QS_FOLK_WRASSE_WALK_SPRITES = walkCycle(CF_WRASSE_SPRITES.a, 3);
export const QS_FOLK_COCKLE_WALK_SPRITES = walkCycle(CF_CRAB_COCKLE_SPRITES.a, 3);

// How many tiles wide each one stands.
export const QS_FOOTPRINTS = {
  qs_sea_gate: 2,
  qs_sea_gate_open: 2,
  qs_sea_steps: 2,
  qs_sea_road: 2,
};
