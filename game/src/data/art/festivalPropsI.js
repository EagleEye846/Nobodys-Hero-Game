// Props for WHITEWALL'S CHERRY-TOWN FESTIVAL STREET (chapter 7, area 12: the sample room fn_3, the market street, 15 Dec
// 2026). Drawn like festivalProps.js (ashProps.js's Grid painter, 16 pixels to a tile, standing on the bottom edge and
// centred over the footprint), with their own colour characters (U+2000 to U+20FF, FNI_PALETTE, merged into
// PROP_PALETTE in props.js). Every id starts `fni_`. (draft)
//
// Placing them (footprints in FNI_FOOTPRINTS; all standing things are solid unless it says decor):
// - `fni_stall_a` .. `_d` (3): a wooden stall front under a striped cloth awning, a noren (split indigo curtain) hung
//   from the awning's edge, a lit paper lantern at each corner. a candy apples (red cloth), b dango (cherry-pink cloth),
//   c steamed buns (indigo cloth), d pinwheels (green cloth). Give them a warm `glow` (FNI_STALL_GLOW in the room file).
// - `fni_lanterns` (5; animation): two lacquered posts and a rope hung with nine LIT paper lanterns that sway. Lay it
//   `walkable: true, solidSides: 5` so you walk under the line. Give it a glow.
// - `fni_lamp` (1): a street andon: a post with a lit paper lantern box on top. Give it a glow.
// - `fni_wall_lantern` (1, decor): a lantern on a bracket pinned to a shop front (place it on the wall row).
// - `fni_balloons` (2; animation): a balloon seller's crate with a bunch of balloons tied to its handle.
// - `fni_fence_a` / `fni_fence_b` (2): a low two-rail fence between two posts with a swag of bunting; _b has a bunch of
//   balloons tied to its left post.
// - `fni_carp_pole` (1; animation): a pole with three paper carp streamers (koinobori) blowing out of it.

import { Grid, roll } from './ashProps.js';
import { WWP_PAINT } from './whitewallProps.js';

const { outlineLit, footShadow } = WWP_PAINT;

// --- Own colour characters ---
export const FNI_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x2000;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x20ff) throw new Error(`festivalPropsI.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    FNI_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours ---
const OUT = '#2a1a1c';
const WOOD = ['#3a2418', '#5a3a26', '#7a5236', '#98683e', '#b88650'];
const LACQUER = ['#5e1418', '#8e2220', '#b83a2c', '#d85a40'];
const GOLD = ['#8a6418', '#c0921e', '#e8c040', '#fae890'];
const INDIGO = ['#1a2448', '#26386e', '#34508e', '#5a7ab4'];
const PAPER = ['#d8c8a0', '#efe2c0', '#fff4d8', '#fffdf0'];
const REDC = ['#9a2a2e', '#d03c3c', '#ee6a52', '#fff2ec'];
const PINKC = ['#c8587c', '#ec88a8', '#f8b4ca', '#fff0f4'];
const GREENC = ['#2e6a3a', '#4a9a52', '#7cc470', '#f2fae6'];
const BLUEC = ['#2a5e98', '#4a8ccc', '#82b8e8', '#f2f8ff'];
const YELC = ['#c8901e', '#eeb830', '#fcd860', '#fffae0'];
const STRING = '#e8dcc0';
const LAN = {
  red: ['#7a1c22', '#c4303a', '#ea5440', '#ff9a68', '#ffdcb0'],
  pink: ['#a04070', '#d8688c', '#f08cae', '#ffc0d4', '#ffeaf0'],
  cream: ['#b8844a', '#e8bc72', '#ffd890', '#fff0b4', '#fffbe0'],
  gold: ['#a8741c', '#e0a030', '#ffcc50', '#ffe88c', '#fffbd0'],
};
const HALO = 'rgba(255, 176, 96, 0.28)';
const BALLOON = [REDC, PINKC, BLUEC, YELC, GREENC, [ '#6a3a98', '#9a68c8', '#c4a0e8', '#f4ecff' ]];
const STEAM = ['rgba(255, 255, 255, 0.55)', 'rgba(255, 255, 255, 0.35)'];

// A lit round paper lantern hung from (cx, y): cap, glowing body with ribs, cap, tassel. Optionally a halo.
function lantern(g, cx, y, col = 'red', { w = 5, h = 6, halo = false, sway = 0 } = {}) {
  const c = LAN[col];
  if (halo) g.oval(cx, y + 1 + Math.floor(h / 2), Math.floor(w / 2) + 2, Math.floor(h / 2) + 2, HALO);
  g.set(cx, y, WOOD[0]);
  g.rect(cx - 1, y + 1, 3, 1, WOOD[1]);
  const top = y + 2;
  for (let k = 0; k < h; k++) {
    const t = (k + 0.5) / h;
    const half = Math.round((w / 2) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) + 0.5);
    const len = half * 2 - 1;
    g.rect(cx - half + 1, top + k, Math.max(3, len), 1, k < 2 ? c[2] : c[3]);
    g.set(cx - half + 1, top + k, c[1]);
    g.set(cx + half - 1, top + k, c[1]);
    g.set(cx, top + k, c[4]);
  }
  g.rect(cx - 2, top + 2, 5, 1, c[1]); g.rect(cx - 2, top + h - 2, 5, 1, c[1]);
  g.rect(cx - 1, top + h, 3, 1, WOOD[1]);
  g.set(cx + sway, top + h + 1, GOLD[2]); g.set(cx + sway, top + h + 2, GOLD[1]);
}

function lacquerPole(g, x, top, bottom, w = 2) {
  g.rect(x, top, w, bottom - top + 1, LACQUER[1]);
  g.rect(x, top, 1, bottom - top + 1, LACQUER[3]);
  g.rect(x + w - 1, top, 1, bottom - top + 1, LACQUER[0]);
  g.rect(x - 1, top, w + 2, 2, GOLD[1]); g.set(x, top - 1, GOLD[3]);
  g.rect(x - 1, bottom - 1, w + 2, 2, WOOD[1]);
}

function sag(x0, y0, x1, y1, s, x) {
  const t = (x - x0) / (x1 - x0);
  return y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * s;
}

// --- A cloth awning, striped, scalloped, slightly flared. ---
function awning(g, x0, x1, y, cloth, depth = 8) {
  for (let yy = 0; yy < depth; yy++) {
    const flare = Math.round((yy / depth) * 3);
    for (let x = x0 - flare; x <= x1 + flare; x++) {
      const k = Math.floor((x - x0 + 40) / 4) % 2;
      g.set(x, y + yy, k ? cloth[3] : cloth[1]);
    }
    g.set(x0 - flare, y + yy, cloth[0]); g.set(x1 + flare, y + yy, cloth[0]);
  }
  for (let x = x0 - 3; x <= x1 + 3; x++) {
    const k = Math.floor((x - x0 + 40) / 4) % 2;
    const sc = (x - x0 + 40) % 4;
    g.set(x, y + depth, k ? cloth[2] : cloth[0]);
    if (sc === 1 || sc === 2) g.set(x, y + depth + 1, k ? cloth[2] : cloth[0]);
  }
  g.rect(x0 - 2, y - 1, x1 - x0 + 5, 1, WOOD[2]);
}

// --- A noren: three panels of indigo hung from a rail, split in the middle, a white mark on the centre two. ---
function noren(g, x0, y, panels = 3) {
  for (let k = 0; k < panels; k++) {
    const x = x0 + k * 7;
    const len = 11 - (k % 2);
    g.rect(x, y, 6, len, INDIGO[1]);
    g.rect(x, y, 6, 1, INDIGO[3]);
    g.rect(x, y, 1, len, INDIGO[2]);
    g.rect(x + 5, y, 1, len, INDIGO[0]);
    g.set(x + 2, y + len, INDIGO[0]); g.set(x + 3, y + len, INDIGO[0]);
    // The mark: a small white blossom.
    if (k === 1) { g.set(x + 3, y + 4, PAPER[3]); g.set(x + 2, y + 5, PAPER[3]); g.set(x + 4, y + 5, PAPER[3]); g.set(x + 3, y + 6, PAPER[3]); g.set(x + 3, y + 5, PINKC[1]); }
  }
}

function stall(kind) {
  const g = new Grid(48, 56);
  const clothC = { a: REDC, b: PINKC, c: ['#1a2448', '#34508e', '#5a7ab4', '#f2f6ff'], d: GREENC }[kind];
  // The dark inside, and the posts.
  g.rect(5, 18, 38, 18, '#2c1c16');
  g.rect(5, 18, 38, 1, '#1c120e');
  lacquerPole(g, 3, 8, 55, 3); lacquerPole(g, 42, 8, 55, 3);
  // A shelf at the back, and what is hung or stood on it.
  g.rect(6, 27, 36, 1, WOOD[2]);
  awning(g, 4, 43, 5, clothC, 7);
  noren(g, 14, 15);
  // The goods.
  if (kind === 'a') {
    for (let k = 0; k < 7; k++) { const x = 8 + k * 5; g.line(x, 36, x, 31, WOOD[4]); g.oval(x, 30, 2, 2, '#d8283a'); g.set(x - 1, 29, '#ff9a8a'); g.set(x + 1, 31, '#8a1020'); }
    for (let k = 0; k < 5; k++) { const x = 10 + k * 6; g.oval(x, 25, 1, 1, '#e8503c'); g.set(x, 24, '#ffb0a0'); }
  } else if (kind === 'b') {
    for (let k = 0; k < 8; k++) {
      const x = 8 + k * 4;
      g.line(x, 36, x, 28, WOOD[4]);
      [[PINKC[1], 29], [PAPER[3], 31], [GREENC[2], 33]].forEach(([c, y]) => { g.rect(x - 1, y, 3, 2, c); g.set(x - 1, y, PAPER[3]); });
    }
    g.rect(8, 22, 8, 4, PAPER[2]); g.rect(8, 22, 8, 1, PINKC[2]);
  } else if (kind === 'c') {
    for (let k = 0; k < 2; k++) {
      const x = 12 + k * 18;
      g.rect(x, 31, 14, 5, '#c89c58'); g.rect(x, 31, 14, 1, '#e8c888'); g.rect(x, 35, 14, 1, '#8a6430');
      g.rect(x + 1, 27, 12, 4, '#d8ac68'); g.rect(x + 1, 27, 12, 1, '#efd098');
      g.rect(x + 2, 23, 10, 4, '#c89c58'); g.rect(x + 2, 23, 10, 1, '#e8c888');
      for (let s = 0; s < 6; s++) { g.set(x + 3 + (s * 3) % 9, 21 - (s % 3) * 2, STEAM[s % 2]); g.set(x + 4 + (s * 3) % 9, 20 - (s % 3) * 2, STEAM[(s + 1) % 2]); }
    }
  } else {
    const cols = [REDC, BLUEC, YELC, PINKC, GREENC];
    for (let k = 0; k < 9; k++) {
      const x = 8 + k * 4; const y = 24 + (k * 5) % 9;
      g.line(x, 36, x, y + 2, WOOD[4]);
      const c = cols[k % 5];
      g.rect(x - 2, y - 2, 2, 2, c[1]); g.rect(x, y - 2, 2, 2, c[3]); g.rect(x - 2, y, 2, 2, c[3]); g.rect(x, y, 2, 2, c[2]); g.set(x - 1, y - 1, GOLD[2]);
    }
  }
  // The counter: wood top with a lip, a cloth skirt in the awning's stripes.
  g.rect(1, 36, 46, 3, WOOD[4]); g.rect(1, 36, 46, 1, '#d8a870'); g.rect(1, 38, 46, 1, WOOD[1]);
  for (let y = 39; y < 55; y++) for (let x = 2; x < 46; x++) g.set(x, y, Math.floor((x + 40) / 4) % 2 ? clothC[3] : clothC[1]);
  g.rect(2, 39, 44, 1, clothC[0]);
  for (let x = 2; x < 46; x++) { if (x % 4 < 2) g.set(x, 54, clothC[2]); }
  // A lit lantern at each corner of the awning, tied up.
  lantern(g, 6, 14, kind === 'b' ? 'pink' : 'red', { w: 5, h: 6, halo: true });
  lantern(g, 41, 14, kind === 'b' ? 'pink' : 'red', { w: 5, h: 6, halo: true });
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The lantern line: two lacquer posts, a rope, nine lit lanterns that swing. 5 tiles. ---
function lanternLine(f = 0) {
  const w = 80;
  const g = new Grid(w, 60);
  for (const x of [4, w - 7]) lacquerPole(g, x, 6, 59, 3);
  for (let x = 6; x <= w - 6; x++) g.set(x, Math.round(sag(6, 9, w - 6, 9, 7, x)), STRING);
  const cols = ['red', 'cream', 'pink', 'red', 'gold', 'red', 'pink', 'cream', 'red'];
  for (let k = 0; k < 9; k++) {
    const x = 10 + k * 7 + (k > 4 ? 0 : 0);
    const y = Math.round(sag(6, 9, w - 6, 9, 7, x)) + 1;
    const sw = Math.round(Math.sin(f * 1.57 + k * 0.9));
    lantern(g, x + (k % 2 ? sw : 0), y, cols[k], { w: k % 3 === 1 ? 5 : 7, h: k % 3 === 1 ? 6 : 7, halo: true, sway: sw });
  }
  // Paper streamers between: little pennants on a second thin rope.
  g.outline(OUT);
  return done(g);
}

// --- A street lamp (andon): a post, a lantern box of glowing paper panels, a little roof. 1 tile. ---
function lamp() {
  const g = new Grid(16, 56);
  g.rect(7, 22, 3, 33, WOOD[2]); g.rect(7, 22, 1, 33, WOOD[4]); g.rect(9, 22, 1, 33, WOOD[1]);
  g.rect(5, 52, 7, 3, WOOD[1]); g.rect(5, 52, 7, 1, WOOD[3]);
  // The box.
  g.rect(3, 8, 11, 14, WOOD[1]);
  g.rect(4, 9, 9, 12, LAN.cream[2]);
  g.rect(4, 9, 9, 3, LAN.cream[1]);
  g.rect(8, 9, 1, 12, WOOD[2]); g.rect(4, 15, 9, 1, WOOD[2]);
  g.rect(5, 12, 3, 3, LAN.cream[4]); g.rect(9, 16, 3, 4, LAN.pink[3]);
  // The roof, with a gold bead on the ridge.
  g.poly([[1, 8], [8, 2], [16, 8]], LACQUER[1]); g.line(1, 8, 8, 2, LACQUER[3]); g.line(8, 2, 15, 8, LACQUER[0]);
  g.set(8, 1, GOLD[3]);
  g.rect(2, 22, 13, 2, WOOD[0]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- A lantern on a bracket pinned to a shop front. 1 tile wide, 2 tall (decor). ---
function wallLantern() {
  const g = new Grid(16, 32);
  g.rect(7, 6, 3, 5, WOOD[1]); g.set(8, 8, GOLD[2]);
  g.rect(8, 11, 1, 3, WOOD[3]); g.rect(5, 13, 7, 1, WOOD[3]); g.rect(5, 13, 1, 2, WOOD[3]);
  lantern(g, 8, 14, 'red', { w: 7, h: 7, halo: true });
  g.outline(OUT);
  return done(g);
}

// --- Balloons tied to a seller's crate. 2 tiles. ---
function balloons(f = 0) {
  const g = new Grid(32, 64);
  const cx = 16;
  const bunch = [[-9, 4, 0], [-4, -3, 1], [2, 0, 2], [8, 5, 3], [-7, 14, 4], [0, 11, 5], [7, 16, 0], [-2, 22, 1]];
  const sw = Math.round(Math.sin(f * 1.57) * 1.4);
  bunch.forEach(([dx, dy, c]) => {
    const bx = cx + dx + Math.round(sw * (1 - (dy + 3) / 30)); const by = 8 + dy;
    g.line(cx, 44, bx, by + 8, STRING);
  });
  bunch.forEach(([dx, dy, c]) => {
    const bx = cx + dx + Math.round(sw * (1 - (dy + 3) / 30)); const by = 8 + dy;
    const col = BALLOON[c];
    g.oval(bx, by, 4, 5, col[1]);
    g.oval(bx - 1, by - 1, 2, 3, col[2]);
    g.set(bx - 2, by - 3, col[3]); g.set(bx - 2, by - 2, col[3]);
    g.set(bx, by + 6, col[0]); g.set(bx - 1, by + 7, col[0]); g.set(bx + 1, by + 7, col[0]);
  });
  // The crate and its cloth, with the strings tied to a peg on its handle.
  g.rect(6, 48, 20, 15, WOOD[2]); g.rect(6, 48, 20, 2, WOOD[4]); g.rect(6, 61, 20, 2, WOOD[1]);
  for (let x = 8; x < 26; x += 4) g.rect(x, 50, 1, 11, WOOD[1]);
  g.rect(14, 43, 4, 5, WOOD[3]); g.rect(15, 41, 2, 3, GOLD[2]);
  g.rect(6, 53, 20, 3, REDC[1]); g.rect(8, 53, 3, 3, PAPER[3]); g.rect(14, 53, 3, 3, PAPER[3]); g.rect(20, 53, 3, 3, PAPER[3]);
  g.outline(OUT);
  footShadow(g, 1);
  return done(g);
}

// --- A low fence with a swag of bunting between two posts. 2 tiles. withBalloons: a bunch tied to the left post. ---
function fence(withBalloons = false, f = 0) {
  const g = new Grid(32, 48);
  const top = 22;
  // Rails, then posts over them.
  g.rect(2, top + 12, 28, 2, WOOD[3]); g.rect(2, top + 12, 28, 1, WOOD[4]);
  g.rect(2, top + 18, 28, 2, WOOD[3]); g.rect(2, top + 18, 28, 1, WOOD[4]);
  for (const x of [1, 28]) {
    g.rect(x, top + 4, 3, 22, LACQUER[1]); g.rect(x, top + 4, 1, 22, LACQUER[3]); g.rect(x + 2, top + 4, 1, 22, LACQUER[0]);
    g.rect(x - 1, top + 3, 5, 2, GOLD[1]); g.set(x + 1, top + 2, GOLD[3]);
  }
  // The bunting: a rope, six triangles in festival colours.
  for (let x = 2; x <= 29; x++) g.set(x, Math.round(sag(2, top + 4, 29, top + 4, 4, x)), STRING);
  const cols = [REDC, PINKC, YELC, BLUEC, GREENC, PINKC];
  for (let k = 0; k < 6; k++) {
    const x = 5 + k * 4;
    const y = Math.round(sag(2, top + 4, 29, top + 4, 4, x)) + 1;
    const c = cols[k];
    g.rect(x - 1, y, 4, 1, c[1]); g.rect(x - 1, y + 1, 3, 1, c[2]); g.rect(x, y + 2, 2, 1, c[1]); g.set(x, y + 3, c[0]);
  }
  if (withBalloons) {
    const sw = Math.round(Math.sin(f * 1.57));
    const bunch = [[-2, 2, 0], [4, -2, 2], [8, 4, 1], [1, 9, 3]];
    bunch.forEach(([dx, dy, c]) => {
      const bx = 3 + dx + sw; const by = 8 + dy;
      g.line(3, top + 2, bx, by + 5, STRING);
    });
    bunch.forEach(([dx, dy, c]) => {
      const bx = 3 + dx + sw; const by = 8 + dy; const col = BALLOON[c];
      g.oval(bx, by, 3, 4, col[1]); g.oval(bx - 1, by - 1, 1, 2, col[2]); g.set(bx - 1, by - 2, col[3]); g.set(bx, by + 5, col[0]);
    });
  }
  g.outline(OUT);
  footShadow(g, 1);
  return done(g);
}

// --- A pole with three koinobori carp streamers, blowing right. 1 tile (drawn 3 wide so the pole stands in the middle). ---
function carpPole(f = 0) {
  const g = new Grid(48, 72);
  g.rect(23, 6, 2, 65, WOOD[2]); g.rect(23, 6, 1, 65, WOOD[4]); g.rect(24, 6, 1, 65, WOOD[1]);
  g.rect(22, 68, 4, 3, WOOD[1]);
  g.oval(24, 4, 2, 2, GOLD[2]); g.set(23, 3, GOLD[3]);
  const carps = [[10, [REDC[1], REDC[2], REDC[0]]], [24, [PAPER[2], PINKC[2], PINKC[0]]], [38, [BLUEC[1], BLUEC[2], BLUEC[0]]]];
  carps.forEach(([y, c], k) => {
    const len = 20 - k * 1;
    for (let i = 0; i < len; i++) {
      const wave = Math.round(Math.sin(i / 3.2 + f * 1.57 + k) * 1.4 * (i / len)) + Math.round(i * 0.1);
      const thick = Math.max(1, Math.round(4 - (i / len) * 2.6));
      for (let t = -thick; t <= thick; t++) g.set(25 + i, y + wave + t, i % 4 === 0 ? c[2] : (t < 0 ? c[1] : c[0]));
      if (i % 4 === 2) g.set(25 + i, y + wave + (f ? 1 : 0), c[2]);
    }
    const tw = Math.round(Math.sin(len / 3.2 + f * 1.57 + k) * 1.4) + 2;
    g.set(25 + len, y + tw - 2, c[1]); g.set(25 + len + 1, y + tw - 3, c[1]); g.set(25 + len, y + tw + 1, c[1]); g.set(25 + len + 1, y + tw + 2, c[1]);
    g.set(27, y - 1, '#1c1420'); g.set(28, y - 1, PAPER[3]);
    g.line(25, y - 4, 25, y + 4, STRING);
  });
  g.outline(OUT);
  return done(g);
}

export const FNI_PROP_SPRITES = {
  fni_stall_a: stall('a'),
  fni_stall_b: stall('b'),
  fni_stall_c: stall('c'),
  fni_stall_d: stall('d'),
  fni_lanterns: lanternLine(0),
  fni_lamp: lamp(),
  fni_wall_lantern: wallLantern(),
  fni_balloons: balloons(0),
  fni_fence_a: fence(false),
  fni_fence_b: fence(true, 0),
  fni_carp_pole: carpPole(0),
};

// --- Animations (named after the export: FNI_LANTERNS_SPRITES is 'fni_lanterns') ---
export const FNI_LANTERNS_SPRITES = frames([0, 1, 2, 3].map((f) => lanternLine(f)));
export const FNI_BALLOONS_SPRITES = frames([0, 1, 2, 3].map((f) => balloons(f)));
export const FNI_FENCE_B_SPRITES = frames([0, 1, 2, 3].map((f) => fence(true, f)));
export const FNI_CARP_POLE_SPRITES = frames([0, 1, 2, 3].map((f) => carpPole(f)));

export const FNI_FOOTPRINTS = {
  fni_stall_a: 3, fni_stall_b: 3, fni_stall_c: 3, fni_stall_d: 3, fni_lanterns: 5, fni_lamp: 1, fni_wall_lantern: 1,
  fni_balloons: 2, fni_fence_a: 2, fni_fence_b: 2, fni_carp_pole: 1,
};

// What glows (placed from the middle of each prop's foot, up is negative).
export const FNI_GLOWS = {
  fni_stall: [
    { dx: -17, dy: -30, bloom: 8, strength: 0.55, flicker: 0.5, color: '255, 140, 70' },
    { dx: 18, dy: -30, bloom: 8, strength: 0.55, flicker: 0.5, color: '255, 140, 70' },
    { dy: -8, pool: 60, strength: 0.3, flicker: 0.35, color: '255, 160, 100' },
  ],
  fni_lamp: [
    { dy: -36, bloom: 12, strength: 0.7, flicker: 0.35, color: '255, 160, 80' },
    { dy: -10, pool: 64, strength: 0.34, flicker: 0.3, color: '255, 165, 105' },
  ],
  fni_lanterns: [-30, 0, 30].map((dx) => ({ dx, dy: -42, pool: 56, strength: 0.26, flicker: 0.4, color: '255, 150, 110' }))
    .concat([-34, -17, 0, 17, 34].map((dx) => ({ dx, dy: -42, bloom: 7, strength: 0.5, flicker: 0.6, color: '255, 150, 90' }))),
  fni_wall_lantern: [
    { dy: -14, bloom: 9, strength: 0.65, flicker: 0.4, color: '255, 130, 70' },
    { dy: 4, pool: 44, strength: 0.26, flicker: 0.3, color: '255, 155, 100' },
  ],
};
