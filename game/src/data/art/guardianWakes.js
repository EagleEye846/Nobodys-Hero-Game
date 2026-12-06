// THE GUARDIANS WAKING (2026-11-21): the pictures for the new way chapter 3's and chapter 4's secret star guardians come
// on, done the way Madam Fairweather's was (src/data/scenes/figureheadMeets.js): the star-shard lies there on its own,
// in plain sight, you take it and turn to go, and the guardian comes up behind you and takes it back.
//
// QUIRE, in the Registry (registry_lair, scene tally_wakes):
//   gw_register_open   the great ledger lying open on its black stone stand, a splinter of star on the right-hand page
//                      (it twinkles: the gw_register_open animation). 44x40, stands on one tile, centred.
//   gw_register_bare   the same, with the splinter gone (you've taken it).
//   gw_register_riffle the pages turning over by themselves (an animation).
//   gw_register_shut   the ledger shut on its stand, asleep (after you spare it).
//   gw_lectern_bare    the stand with nothing on it (while Quire is up off it).
//   gw_lectern_ruin    the stand heaped with grey paper (after you beat it).
//   gw_quire_rise      Quire standing up out of the open pages, the socket in its chest dark (an animation, play it once).
//   gw_quire_count     counting you: the quill going up and down, spectacles dull.
//   gw_quire_take      the splinter going back in: the light filling its chest, its spectacles coming on (once).
//   gw_quire_awake     awake and lit, as it is in the fight.
//   gw_quire_sink      sinking back down into its pages and the cover closing (spared; once).
//   (Quire's own pictures, drawn on its stand: 64x74, standing on the stand's tile, centred like the stand.)
//   gw_shard_blue      the splinter itself, for flying through the air.
//
// THE PALE OLM, at Seam Nine's pool (diggings_star_pool, scenes pudding_wakes and pudding_again):
//   gw_pool_shard      the shard lying in the shallows at the pool's edge, rings going out from it (an animation).
//   gw_olm_rise        the olm coming up out of the floor, the stone gone glassy round it so you can see the rest of
//                      it underneath; its belly socket empty (once).
//   gw_olm_rise_lit    the same with its star in it (pudding_again, every try after the first).
//   gw_olm_hunt        up, blind, hunting by feel: the head swinging, the gills lifting, the seam of its mouth parting.
//   gw_olm_take        the shard going back into its belly: the light filling it, the seven eyes opening (once).
//   gw_olm_awake       awake, the star lit, the seven eyes open.
//   (64x64; its fingers rest on the floor 14 pixels above the bottom of the picture, the glassy part below that.)
//
// Drawn like cityLife.js (rows of characters from a small painter; colours go into GW_PALETTE as they're used). The
// guardians themselves come from their battle pictures (drawTally in tally.js, drawOlm in pudding.js), so they're the
// same creatures you then fight.
import { drawTally, TALLY_PALETTE } from './tally.js';
import { drawOlm, PUDDING_PALETTE } from './pudding.js';

const colors = new Map();
const palette = {};
function char(color) {
  if (!colors.has(color)) {
    const c = String.fromCharCode(0x2a00 + colors.size);
    colors.set(color, c);
    palette[c] = color;
  }
  return colors.get(color);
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

  poly(pts, c) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, c);
    }
  }

  disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, c);
      }
    }
  }

  // An ellipse's rim, `only` where nothing is drawn yet if `under` (so it goes round things, not over them).
  ring(cx, cy, rx, ry, c, under = false) {
    const n = Math.max(24, Math.round((rx + ry) * 4));
    for (let i = 0; i < n; i++) {
      const x = Math.round(cx + Math.cos((i / n) * 6.2832) * rx);
      const y = Math.round(cy + Math.sin((i / n) * 6.2832) * ry);
      if (under && this.get(x, y)) continue;
      this.set(x, y, c);
    }
  }

  outline(c = INK) {
    const pts = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) pts.push([x, y]);
    }
    for (const [x, y] of pts) this.set(x, y, c);
    return this;
  }

  // Another picture's rows (in its own palette) laid on at (ox, oy); `keep(x, y)` says which of this grid's pixels
  // it may cover; `tone(color, x, y)` can change a colour on the way (or return null to leave that pixel out).
  stamp(rows, pal, ox, oy, keep = () => true, tone = (color) => color) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      const color = pal[ch];
      if (!color) return;
      const x = ox + i;
      const y = oy + j;
      if (!keep(x, y)) return;
      const out = tone(color, x, y);
      if (out) this.set(x, y, out);
    }));
  }

  rows() {
    return this.cells.map((row) => row.map((c) => (c ? char(c) : '.')).join(''));
  }
}

// A colour as [r, g, b, a], from '#rrggbb' or 'rgba(r, g, b, a)'.
function rgba(color) {
  if (color.startsWith('#')) return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).concat(1);
  const [r, g, b, a = 1] = color.replace(/[^\d.,]/g, '').split(',').map(Number);
  return [r, g, b, a];
}
// Part of the way from one colour to another, with its see-through scaled by `alpha`.
function mix(color, toward, k, alpha = 1) {
  const [r, g, b, a] = rgba(color);
  const [r2, g2, b2] = rgba(toward);
  const m = (u, v) => Math.round(u + (v - u) * k);
  return `rgba(${m(r, r2)}, ${m(g, g2)}, ${m(b, b2)}, ${Math.round(a * alpha * 100) / 100})`;
}

const INK = '#13101c';
// The Registry's black stone (the old city's slab stone, gone dark), the ledger's leather and paper, and the star.
const STONE = ['#1a1626', '#2a2438', '#3e3656', '#5a4f7e', '#7c70a8'];
const LEATHER = ['#3e1824', '#6e2a3c', '#a04a5e'];
const PAPER = ['#8a7a56', '#bfae84', '#eadfbb', '#f6f0da'];
const LINES = '#6a6a8a';
const RIBBON = ['#8a1c2c', '#c83a4a'];
const GOLD = ['#9a7220', '#e8c060'];
const STAR = ['#4ab8e0', '#c4f6ff', '#ffffff'];
const GREY = ['#5c5a60', '#8c8a8e', '#b4b2b0', '#d2d0ca'];

// ---------------------------------------------------------------------------------------------
// QUIRE'S STAND

const LW = 44;
const LH = 40;

// The black stone stand: a plinth, a fluted column and a slanted reading top.
function stand(g, ox = 0, oy = 0) {
  g.rect(ox + 9, oy + 36, 26, 4, STONE[1]);
  g.rect(ox + 9, oy + 36, 26, 1, STONE[3]);
  g.rect(ox + 12, oy + 34, 20, 2, STONE[2]);
  g.rect(ox + 16, oy + 24, 12, 10, STONE[1]);
  g.rect(ox + 16, oy + 24, 2, 10, STONE[2]);
  g.rect(ox + 26, oy + 24, 2, 10, STONE[0]);
  for (const x of [20, 23]) g.rect(ox + x, oy + 25, 1, 8, STONE[0]);
  g.poly([[ox + 3, oy + 19], [ox + 41, oy + 19], [ox + 38, oy + 25], [ox + 6, oy + 25]], STONE[2]);
  g.rect(ox + 6, oy + 24, 32, 2, STONE[1]);
  g.line(ox + 3, oy + 19, ox + 41, oy + 19, STONE[4]);
  g.line(ox + 5, oy + 20, ox + 39, oy + 20, STONE[3]);
}

// The ledger lying open on it: leather under, a page each side, the ribbon hanging down the front.
// `lift`: pages standing up off it, each [angle 0 (flat right) .. 1 (flat left), height].
function ledger(g, ox = 0, oy = 0, lift = []) {
  g.poly([[ox + 3, oy + 9], [ox + 41, oy + 9], [ox + 43, oy + 20], [ox + 1, oy + 20]], LEATHER[1]);
  g.line(ox + 1, oy + 20, ox + 43, oy + 20, LEATHER[0]);
  g.line(ox + 3, oy + 9, ox + 41, oy + 9, LEATHER[2]);
  // The page block's edges, thick: a ledger the size of a door.
  g.poly([[ox + 5, oy + 8], [ox + 21, oy + 10], [ox + 21, oy + 19], [ox + 3, oy + 18]], PAPER[1]);
  g.poly([[ox + 23, oy + 10], [ox + 39, oy + 8], [ox + 41, oy + 18], [ox + 23, oy + 19]], PAPER[1]);
  g.poly([[ox + 5, oy + 7], [ox + 21, oy + 9], [ox + 21, oy + 17], [ox + 4, oy + 16]], PAPER[2]);
  g.poly([[ox + 23, oy + 9], [ox + 39, oy + 7], [ox + 40, oy + 16], [ox + 23, oy + 17]], PAPER[3]);
  g.rect(ox + 21, oy + 9, 2, 10, PAPER[0]);
  // Columns of names and little tallies, in faded ink.
  for (const y of [10, 12, 14]) {
    g.line(ox + 7, oy + y - 1, ox + 13, oy + y, LINES);
    g.line(ox + 15, oy + y, ox + 19, oy + y, LINES);
    g.line(ox + 25, oy + y, ox + 31, oy + y - 1, LINES);
    g.line(ox + 33, oy + y - 1, ox + 37, oy + y - 1, LINES);
  }
  g.rect(ox + 23, oy + 17, 2, 9, RIBBON[1]);
  g.rect(ox + 23, oy + 25, 2, 2, RIBBON[0]);
  g.set(ox + 23, oy + 27, RIBBON[0]);
  // Gold corners on the cover.
  for (const [x, y] of [[2, 18], [41, 18]]) g.rect(ox + x, oy + y, 2, 2, GOLD[1]);
  // Pages lifting and turning over by themselves.
  for (const [a, h] of lift) {
    const reach = Math.cos(a * Math.PI) * 17;
    const up = Math.sin(a * Math.PI) * h;
    const tx = ox + 22 + reach;
    const top = oy + 8 - up;
    g.poly([[ox + 22, oy + 9], [tx, top], [tx, top + 8], [ox + 22, oy + 17]], a > 0.5 ? PAPER[2] : PAPER[3]);
    g.line(ox + 22, oy + 9, tx, top, PAPER[1]);
  }
}

// The splinter of star, lying on the right-hand page (or on its own, `twinkle` 0 to 3).
function splinter(g, x, y, twinkle = 0) {
  g.poly([[x, y - 4], [x + 2, y], [x, y + 3], [x - 2, y]], STAR[0]);
  g.poly([[x, y - 3], [x + 1, y], [x, y + 2], [x - 1, y]], STAR[1]);
  g.set(x, y - 1, STAR[2]);
  g.set(x, y, STAR[2]);
  const glint = [[[x - 4, y - 3], [x + 4, y + 1]], [[x + 3, y - 4], [x - 3, y + 2]], [[x, y - 7], [x + 5, y - 1]], [[x - 5, y], [x + 1, y - 6]]][twinkle % 4];
  for (const [gx, gy] of glint) g.set(gx, gy, STAR[1]);
}

function registerOpen(twinkle) {
  const g = new Grid(LW, LH);
  stand(g);
  ledger(g);
  splinter(g, 31, 12, twinkle);
  return g.outline().rows();
}

function registerBare(lift = []) {
  const g = new Grid(LW, LH);
  stand(g);
  ledger(g, 0, 0, lift);
  return g.outline().rows();
}

function registerShut() {
  const g = new Grid(LW, LH);
  stand(g);
  // Shut: a fat leather block lying on the slant, gold clasp, page edges along the front.
  g.poly([[5, 8], [39, 8], [41, 18], [3, 18]], LEATHER[1]);
  g.line(5, 8, 39, 8, LEATHER[2]);
  g.rect(4, 15, 36, 3, PAPER[1]);
  g.line(4, 16, 39, 16, PAPER[0]);
  g.rect(3, 18, 38, 1, LEATHER[0]);
  g.rect(20, 7, 4, 12, GOLD[0]);
  g.rect(21, 7, 2, 12, GOLD[1]);
  g.rect(30, 16, 2, 8, RIBBON[1]);
  g.set(30, 24, RIBBON[0]);
  for (const x of [8, 13, 27, 34]) g.set(x, 11, LEATHER[2]);
  return g.outline().rows();
}
function lecternBare() {
  const g = new Grid(LW, LH);
  stand(g);
  // A few pages left lying on the slant, and the ribbon.
  g.poly([[12, 15], [20, 14], [21, 19], [13, 19]], PAPER[1]);
  g.poly([[26, 16], [33, 15], [34, 19], [26, 19]], PAPER[2]);
  g.rect(22, 19, 2, 7, RIBBON[1]);
  return g.outline().rows();
}

function lecternRuin() {
  const g = new Grid(LW, LH);
  stand(g);
  // A heap of grey loose paper on the slant and spilling down the column to the floor.
  const sheets = [
    [6, 15, 0], [12, 12, 1], [19, 10, 2], [26, 12, 1], [32, 14, 0], [9, 17, 2], [22, 15, 3], [29, 17, 2],
    [16, 13, 3], [24, 9, 1], [14, 26, 1], [24, 29, 2], [8, 34, 3], [30, 35, 1], [36, 31, 0],
  ];
  for (const [x, y, k] of sheets) {
    const tilt = (k % 2 ? 1 : -1) * (k > 1 ? 2 : 1);
    g.poly([[x, y + tilt], [x + 8, y], [x + 8, y + 5], [x, y + 5 + tilt]], GREY[k]);
    g.line(x + 2, y + 2, x + 6, y + 2, GREY[0]);
  }
  // The first page, on top: WELCOME, gone grey.
  g.poly([[17, 6], [27, 5], [28, 12], [17, 12]], GREY[3]);
  g.line(19, 8, 25, 7, GREY[0]);
  g.line(19, 10, 23, 10, GREY[1]);
  return g.outline().rows();
}

// QUIRE ON ITS STAND: the bare stand at the bottom of a 64x74 picture, and Quire standing up out of where the book was.
const QW = 64;
const QH = 74;
const STAND_X = (QW - LW) / 2;
const STAND_Y = QH - LH;
// Pixels above this line are out in the air; below it, Quire is still inside the pages.
const PAGE_LINE = STAND_Y + 14;
// How much of Quire shows when it's all the way up (its gown and the stack it sits on stay in the book).
const QUIRE_SHOWS = 46;

function quire(pose, { rise = 0, lift = [], pages = 0 } = {}) {
  const g = new Grid(QW, QH);
  stand(g, STAND_X, STAND_Y);
  ledger(g, STAND_X, STAND_Y, lift);
  // Quire, pushed down into the book by `rise` (0 all the way up, 1 not yet out at all).
  const down = Math.round(rise * QUIRE_SHOWS);
  const top = PAGE_LINE - QUIRE_SHOWS + down;
  g.stamp(drawTally(pose), TALLY_PALETTE, Math.round(QW / 2 - 29), top, (x, y) => y < PAGE_LINE);
  // Loose pages flaring out round it where it comes out of the book.
  for (let i = 0; i < pages; i++) {
    const side = i % 2 ? 1 : -1;
    const x = QW / 2 + side * (8 + ((i * 5) % 9));
    const y = PAGE_LINE - 3 - ((i * 7) % 6);
    g.poly([[x, y], [x + side * 6, y - 3], [x + side * 7, y + 2], [x + side, y + 4]], PAPER[(i % 2) + 2]);
  }
  return g.outline().rows();
}

function shardBlue() {
  const g = new Grid(10, 12);
  splinter(g, 5, 6, 0);
  return g.outline('#1c2446').rows();
}

// ---------------------------------------------------------------------------------------------
// THE OLM

const OW = 64;
const OH = 64;
// Where its fingers rest on the floor, in the picture (the stone's surface), and the olm's own picture laid on so.
const FLOOR = 50;
const OLM_X = 0;
const OLM_Y = FLOOR - 40;
const PLAN_K = 0.64;
// The wedge of the olm's battle picture its tail dives into (pudding.js `rock`), in its own pixels.
const inRock = (x, y) => x / PLAN_K > 54 && y / PLAN_K > 62 - (x / PLAN_K - 56) * 0.45;
// The rock it is coming up through, seen as if through dark glass: the olm's colours drowned in it, faint.
const GLASS = '#2a2234';

// `rise` 0 up, 1 under. `ripple` how far the rings in the stone have spread (0 to 1).
function olm(pose, { rise = 0, ripple = 0, pulse = 0 } = {}) {
  const g = new Grid(OW, OH);
  const down = Math.round(rise * 44);
  const rows = drawOlm({ ...pose, bare: true });
  const oy = OLM_Y + down;
  // Under the floor: dim, sunk in glassy stone. Over it: itself. (Its tail always dives back into the rock.)
  g.stamp(rows, PUDDING_PALETTE, OLM_X, oy, () => true, (color, x, y) => {
    const tail = inRock(x - OLM_X, y - oy);
    if (y < FLOOR && !tail) return color;
    const depth = Math.max(0, y - FLOOR) + (tail ? 4 : 0);
    const k = Math.min(0.92, 0.62 + depth * 0.025);
    return mix(color, GLASS, k, Math.max(0.12, 0.55 - depth * 0.025));
  });
  // The stone round it gone glassy: rings going out across the floor where it comes through, under it.
  const cx = OLM_X + 30;
  const spread = 0.35 + ripple * 0.65;
  g.ring(cx, FLOOR + 1, 26 * spread + pulse, 4 * spread + pulse * 0.3, 'rgba(168, 152, 180, 0.55)', true);
  g.ring(cx, FLOOR + 1, 18 * spread + pulse * 0.6, 2.6 * spread, 'rgba(216, 208, 232, 0.7)', true);
  if (ripple > 0.5) g.ring(cx, FLOOR + 2, 31 * spread + pulse, 5.5 * spread, 'rgba(122, 102, 132, 0.45)', true);
  // And round the tail where it goes back in.
  g.ring(OLM_X + 57, FLOOR - 4 + down * 0, 6 + pulse * 0.5, 1.6, 'rgba(216, 208, 232, 0.6)', true);
  return g.rows();
}

// The shard lying in the shallows at the pool's edge: a gold splinter under a skin of water, rings going out.
function poolShard(f) {
  const g = new Grid(16, 14);
  g.disc(8, 9, 6.5, 3.2, 'rgba(255, 217, 90, 0.18)');
  g.disc(8, 9, 4, 2, 'rgba(255, 226, 140, 0.3)');
  g.ring(8, 10, 4 + f * 1.2, 1.6 + f * 0.35, `rgba(255, 246, 200, ${0.5 - f * 0.11})`);
  g.poly([[8, 4], [10, 8], [8, 11], [6, 8]], '#d9a03a');
  g.poly([[8, 5], [9, 8], [8, 10], [7, 8]], '#ffd95a');
  g.set(8, 7, '#fff6c8');
  g.set(8, 8, '#ffffff');
  // The water's skin across it.
  g.line(5, 9, 11, 9, 'rgba(140, 206, 192, 0.55)');
  if (f % 2) g.set(5 + f, 5, '#fff6c8');
  else g.set(11 - f, 6, '#fff6c8');
  return g.rows();
}

const frames = (n, make) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`f${i + 1}`, make(i, n)]));
const ease = (t) => t * t * (3 - 2 * t);

// ---------------------------------------------------------------------------------------------
// THE PICTURES

export const GW_PALETTE = palette;

export const GW_REGISTER_OPEN_SPRITES = frames(4, (i) => registerOpen(i));
// Open, the splinter gone; now and then the corner of a page lifts, as if somebody breathed on it.
export const GW_REGISTER_BARE_SPRITES = { f1: registerBare(), f2: registerBare(), f3: registerBare([[0.04, 3]]), f4: registerBare() };
export const GW_REGISTER_RIFFLE_SPRITES = frames(8, (i) => registerBare([
  [((i * 0.27) % 1), 7 + (i % 3)],
  [((i * 0.27 + 0.45) % 1), 5 + ((i + 1) % 3)],
  ...(i % 2 ? [[((i * 0.27 + 0.8) % 1), 9]] : []),
]));

const HOLLOW = { hollow: true, glow: 0, eyes: 'open', mouth: 'line' };
export const GW_QUIRE_RISE_SPRITES = frames(18, (i, n) => {
  const t = ease(i / (n - 1));
  return quire({ ...HOLLOW, flutter: i % 4, eyes: i < n - 3 ? 'squint' : 'open', droop: i < n - 2 ? 2 : 0 }, {
    rise: 1 - t,
    pages: i < n - 2 ? 6 : 2,
    lift: [[(i * 0.31) % 1, 8], [(i * 0.31 + 0.5) % 1, 6]],
  });
});
export const GW_QUIRE_COUNT_SPRITES = {
  f1: quire({ ...HOLLOW, flutter: 0, quill: 0 }),
  f2: quire({ ...HOLLOW, flutter: 1, quill: 5, bob: 1 }),
  f3: quire({ ...HOLLOW, flutter: 2, quill: 8, eyes: 'wide' }),
  f4: quire({ ...HOLLOW, flutter: 3, quill: 3, bob: 1 }),
};
export const GW_QUIRE_TAKE_SPRITES = {
  f1: quire({ ...HOLLOW, flutter: 0, eyes: 'wide', mouth: 'open' }),
  f2: quire({ glow: 0, flutter: 1, eyes: 'wide', mouth: 'open', stamp: 3, quill: 3 }),
  f3: quire({ glow: 1, flutter: 2, eyes: 'wide', mouth: 'open', stamp: 6, quill: 6 }, { pages: 4 }),
  f4: quire({ glow: 2, flutter: 3, eyes: 'wide', mouth: 'open', stamp: 8, quill: 8 }, { pages: 6 }),
  f5: quire({ glow: 2, flutter: 0, eyes: 'open', stamp: 4, quill: 4 }, { pages: 2 }),
};
export const GW_QUIRE_AWAKE_SPRITES = {
  f1: quire({ glow: 1, flutter: 0 }),
  f2: quire({ glow: 2, flutter: 1, bob: 1 }),
  f3: quire({ glow: 1, flutter: 2, bob: 1, eyes: 'wide' }),
  f4: quire({ glow: 0, flutter: 3 }),
};
// Spared: the splinter given back (the chest dark), happy, and slowly back down into its pages; then the last page turns and the book shuts on the stand.
// (The stand on its own is 44x40: `tall` sets it in a 64x74 picture like Quire's.)
function tall(rows) {
  return [...Array(QH - LH).fill('.'.repeat(QW)), ...rows.map((row) => '.'.repeat(STAND_X) + row + '.'.repeat(QW - LW - STAND_X))];
}
export const GW_QUIRE_SINK_SPRITES = {
  ...frames(12, (i, n) => quire({ hollow: true, glow: 0, eyes: 'happy', mouth: 'smile', flutter: i % 4, droop: Math.min(3, i) }, { rise: ease(i / (n - 1)), pages: 2 })),
  f13: tall(registerBare([[0.2, 8]])),
  f14: tall(registerBare([[0.6, 10]])),
  f15: tall(registerShut()),
};

const OLM_STILL = { wave: 0.3, bob: 0, glow: 0, fan: 0, hollow: true };
export const GW_OLM_RISE_SPRITES = frames(22, (i, n) => {
  const t = ease(i / (n - 1));
  return olm({ ...OLM_STILL, fan: i > n - 4 ? 1 : 0, turn: i * 0.03 }, { rise: 1 - t, ripple: Math.min(1, i / (n * 0.6)), pulse: i % 3 });
});
export const GW_OLM_RISE_LIT_SPRITES = frames(16, (i, n) => {
  const t = ease(i / (n - 1));
  return olm({ wave: 0.3, glow: 1, fan: 1, cracks: 1, turn: i * 0.1 }, { rise: 1 - t, ripple: Math.min(1, i / (n * 0.6)), pulse: i % 3 });
});
// Up, blind, hunting by feel: it holds, the head swings a little, the gills lift, the seam parts, and it holds again.
export const GW_OLM_HUNT_SPRITES = {
  f1: olm({ ...OLM_STILL }, { ripple: 1 }),
  f2: olm({ ...OLM_STILL, wave: 0.45, fan: 1 }, { ripple: 1, pulse: 1 }),
  f3: olm({ ...OLM_STILL, wave: 0.6, fan: 2 }, { ripple: 1, pulse: 2 }),
  f4: olm({ ...OLM_STILL, wave: 0.6, fan: 2, mouth: 1 }, { ripple: 1, pulse: 1 }),
  f5: olm({ ...OLM_STILL, wave: 0.45, fan: 1 }, { ripple: 1 }),
  f6: olm({ ...OLM_STILL }, { ripple: 1 }),
  f7: olm({ ...OLM_STILL, turn: 0.2 }, { ripple: 1, pulse: 1 }),
  f8: olm({ ...OLM_STILL, turn: 0.2 }, { ripple: 1 }),
};
// The shard goes back in: the socket fills with light, the cracks run out from it, the seven eyes open.
export const GW_OLM_TAKE_SPRITES = {
  f1: olm({ wave: 0.3, glow: 0, fan: 1 }, { ripple: 1 }),
  f2: olm({ wave: 0.3, glow: 1, fan: 2 }, { ripple: 1, pulse: 2 }),
  f3: olm({ wave: 0.35, glow: 2, cracks: 1, fan: 2 }, { ripple: 1, pulse: 3 }),
  f4: olm({ wave: 0.4, glow: 2, cracks: 1, fan: 2, eyes: 1 }, { ripple: 1, pulse: 2 }),
  f5: olm({ wave: 0.45, glow: 1, cracks: 1, fan: 2, eyes: 1, mouth: 1 }, { ripple: 1, pulse: 1 }),
};
export const GW_OLM_AWAKE_SPRITES = frames(4, (i) => olm({ wave: 0.3 + i * 0.25, bob: Math.round(Math.sin(i * 1.6)), glow: 1, cracks: 1, fan: 1 + (i % 2), eyes: 1, frame: i, turn: i * 0.4, mouth: i === 2 ? 1 : 0 }, { ripple: 1, pulse: i % 3 }));
export const GW_POOL_SHARD_SPRITES = frames(4, (i) => poolShard(i));

// ---------------------------------------------------------------------------------------------
// As props (each a single picture: the first frame of its animation, where it has one).
export const GW_PROP_SPRITES = {
  gw_register_open: GW_REGISTER_OPEN_SPRITES.f1,
  gw_register_bare: registerBare(),
  gw_register_riffle: GW_REGISTER_RIFFLE_SPRITES.f1,
  gw_register_shut: registerShut(),
  gw_lectern_bare: lecternBare(),
  gw_lectern_ruin: lecternRuin(),
  gw_quire_awake: GW_QUIRE_AWAKE_SPRITES.f1,
  gw_shard_blue: shardBlue(),
  gw_pool_shard: GW_POOL_SHARD_SPRITES.f1,
  gw_olm_hunt: GW_OLM_HUNT_SPRITES.f1,
};
export const GW_PALETTE_EXTRA = palette;
// (All of them stand on one tile and are centred over it.)
export const GW_FOOTPRINTS = {};
