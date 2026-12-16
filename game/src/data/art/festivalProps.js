// Props for WHITEWALL'S FESTIVAL NIGHT (chapter 7, area 12, batch A: fn_1 the gate square at dusk, fn_2 the sign-up
// table, fn_3 the market street, fn_6 games row east). Drawn like whitewallCastleProps.js (ashProps.js's Grid painter,
// 16 pixels to a tile, standing on the bottom edge and centred over the footprint), but with their own colour
// characters (U+1900 to U+19FF, FNP_PALETTE, merged into PROP_PALETTE in props.js), so they never eat into the shared
// ash palette. Every id starts `fnp_`. (draft, 14 Dec 2026)
//
// Placing them (footprints in FNP_FOOTPRINTS; standing things are solid unless it says decor):
// - `fnp_streamer_line` (3; animation): two poles, a rope hung with streamers and folded paper lanterns, unlit ("for
//   after"). Put it on with `walkable: true, solidSides: 5` like the day's ribbon poles, so you walk under the line.
// - `fnp_cookfire` (2; animation): a charcoal grill on legs, skewers on it, flames and smoke. Give it a warm `glow`.
// - Stalls (all solid): `fnp_goldfish_tubs` (3; animation), `fnp_ring_stall` (3), `fnp_petal_board` (1, the petal
//   catch's sign and baskets), `fnp_prize_tray` (2), `fnp_mask_stall` (2), `fnp_fortune_stall` (2),
//   `fnp_pickle_stall` (2), `fnp_drum` (2).
// - `fnp_bench` (2), `fnp_brolly_poster` (1, a poster on its own post).
// - `fnp_test_pop` (3, decor, over the roofs; animation): the firework-maker's test pops, a small burst and a puff.

import { Grid, roll } from './ashProps.js';
import { WWP_PAINT } from './whitewallProps.js';

const { outlineLit, footShadow, pole } = WWP_PAINT;

// --- Own colour characters ---
export const FNP_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x1900;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x19ff) throw new Error(`festivalProps.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    FNP_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));

// --- Colours (Whitewall's, plus the festival's) ---
const OUT = '#1c2029';
const TIMBER = ['#1f1714', '#2e221c', '#433228', '#5a4435', '#735a46'];
const WOOD = ['#3a2c24', '#55402f', '#6f563f', '#8a6f52', '#a68a6a'];
const PALEWOOD = ['#8a7052', '#a88c66', '#c4aa80', '#dcc89e'];
const IRON = ['#25262c', '#3a3c44', '#565a64', '#7a7f8a'];
const RED = ['#6e1f1c', '#a8322a', '#d04a36', '#ec7a5a'];
const GOLD = ['#8a6418', '#c0921e', '#e8c040', '#fae890'];
const BLUE = ['#1d4e86', '#2a69ad', '#3c84c6', '#6aa8dc', '#a8d0ee'];
const PINK = ['#9a4a6a', '#c26a8c', '#e08eac', '#f4b4ca', '#fcd8e4'];
const GREEN = ['#2e5a2a', '#447a36', '#5e9a44', '#80b858'];
const PAPER = ['#cbbd98', '#e6dcbe', '#f6efda', '#fffaf0'];
const ROPE = ['#7a6240', '#9c8256', '#bca26e', '#d4bf8c'];
const SMOKE = ['rgba(120, 124, 134, 0.45)', 'rgba(150, 154, 162, 0.55)', 'rgba(180, 184, 190, 0.4)'];
const FLAME = ['#c0401e', '#ee7a26', '#ffc048', '#fff2a8'];
const COAL = ['#1a1010', '#3a1a12', '#8a2a14', '#e2582a'];
const WATER = ['#1e5a72', '#2c7690', '#4a98ac', '#8cc8d4'];
const FISH = ['#c0401a', '#f07a2a', '#ffb060', '#fff4e8'];
const CANVAS = ['#2a4a7a', '#3a64a0', '#f2eee2', '#d8d2c2'];
const PURPLE = ['#3a2a5a', '#5a4488', '#8a70b8', '#bca8e0'];
const CERAMIC = ['#6a7a6a', '#8aa08a', '#b4c8b0', '#dfe8d8'];
const PICKLE = ['#6a7a1a', '#98a828', '#c8cc4a', '#e8e090'];
const SPARK = ['#fff8e0', '#ffe070', '#ff9a50', '#ff6a8a', '#8ad0ff'];

const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

function sagAt(x0, y0, x1, y1, sag, x) {
  const t = (x - x0) / (x1 - x0);
  return y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
}
function sagRope(g, x0, y0, x1, y1, sag, c) {
  for (let x = x0; x <= x1; x++) g.set(x, Math.round(sagAt(x0, y0, x1, y1, sag, x)), c);
}

// --- A folded paper lantern, unlit: squashed flat like a closed concertina, a cap top and bottom. ---
function foldedLantern(g, cx, y, col = RED) {
  g.set(cx, y, ROPE[0]);
  g.rect(cx - 1, y + 1, 3, 1, TIMBER[1]);
  for (let k = 0; k < 3; k++) { g.rect(cx - 2, y + 2 + k, 5, 1, k % 2 ? col[1] : col[2]); g.set(cx - 2, y + 2 + k, col[3] ?? col[2]); }
  g.rect(cx - 1, y + 5, 3, 1, TIMBER[1]);
  g.set(cx, y + 6, GOLD[1]);
}

// --- The streamer line: two poles, a rope sagging between, streamers in every colour and folded lanterns, unlit. ---
function streamerLine(f = 0) {
  const w = 52;
  const g = new Grid(w, 60);
  for (const x of [3, w - 5]) {
    pole(g, x, 5, 59, 2, PALEWOOD);
    g.oval(x + 1, 4, 2, 2, GOLD[2]); g.set(x, 3, GOLD[3]);
    g.rect(x, 52, 2, 7, PALEWOOD[0]);
  }
  sagRope(g, 4, 7, w - 4, 7, 6, ROPE[2]);
  const cols = [RED[2], PAPER[3], BLUE[3], GOLD[2], PINK[3], GREEN[3], BLUE[2], PINK[2]];
  for (let k = 0; k < 14; k++) {
    const x = 7 + k * 3;
    const y = Math.round(sagAt(4, 7, w - 4, 7, 6, x)) + 1;
    if (k % 4 === 2) { foldedLantern(g, x, y, k % 8 === 2 ? RED : [PAPER[0], PAPER[1], PAPER[2], PAPER[3]]); continue; }
    const len = 7 + Math.floor(r(k * 5 + 1) * 9);
    const c = cols[k % cols.length];
    for (let j = 0; j < len; j++) {
      const sway = Math.round(Math.sin(j / 4 + f * 1.6 + k) * Math.min(2, j / 5)) + Math.round(j * 0.12);
      g.set(x + sway, y + j, c);
      if (j < len - 2 && k % 2) g.set(x + sway + 1, y + j, c);
    }
  }
  g.outline(OUT);
  return done(g);
}

// --- A charcoal grill on iron legs: glowing coals, four skewers, a flame now and then, smoke. 2 tiles. ---
function cookfire(f = 0) {
  const g = new Grid(32, 40);
  // Smoke first, so the grill draws over it.
  for (let k = 0; k < 3; k++) {
    const t = ((f + k * 1.33) % 4) / 4;
    const px = 14 + k * 3 + Math.sin((t + k) * 4) * 2;
    const py = 18 - t * 16;
    const rad = 1.6 + t * 2.4;
    for (let yy = Math.floor(py - rad); yy <= Math.ceil(py + rad); yy++) for (let xx = Math.floor(px - rad); xx <= Math.ceil(px + rad); xx++) {
      if (((xx + 0.5 - px) ** 2) + ((yy + 0.5 - py) ** 2) / 0.7 > rad * rad) continue;
      g.set(xx, yy, SMOKE[k % 3]);
    }
  }
  // Legs and the box.
  g.line(6, 30, 4, 39, IRON[1]); g.line(26, 30, 28, 39, IRON[1]); g.line(10, 30, 9, 38, IRON[0]); g.line(22, 30, 23, 38, IRON[0]);
  g.rect(3, 24, 26, 7, IRON[1]); g.rect(3, 24, 26, 1, IRON[3]); g.rect(3, 30, 26, 1, IRON[0]);
  for (let x = 6; x < 27; x += 4) g.set(x, 27, IRON[2]);
  // Coals across the top, flickering.
  for (let x = 4; x < 28; x++) {
    const hot = r(x * 3 + f * 7);
    g.set(x, 23, hot > 0.6 ? COAL[3] : hot > 0.3 ? COAL[2] : COAL[1]);
    if (hot > 0.75) g.set(x, 22, COAL[2]);
  }
  // Four skewers: a stick, three lumps, a lit edge.
  [[7, 0], [12, 1], [17, 0], [22, 1]].forEach(([x, k]) => {
    g.line(x - 2, 21, x + 3, 19, WOOD[3]);
    for (let j = 0; j < 3; j++) { g.rect(x - 1 + j * 2 - k, 19 - j + k, 2, 2, j === 1 ? '#8a4a24' : '#a85e2c'); g.set(x - 1 + j * 2 - k, 19 - j + k, '#d08848'); }
  });
  // A flame or two licking up, moving each frame.
  for (let k = 0; k < 3; k++) {
    const fx = 8 + ((k * 7 + f * 5) % 17);
    const fh = 3 + ((k + f) % 3);
    for (let j = 0; j < fh; j++) { g.set(fx, 22 - j, FLAME[Math.min(3, j)]); if (j < fh - 1) g.set(fx + 1, 22 - j, FLAME[Math.max(0, j - 1)]); }
  }
  // A paper fan resting on the box's edge.
  g.rect(27, 21, 4, 3, PAPER[2]); g.set(30, 21, RED[2]); g.line(28, 24, 29, 26, WOOD[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- A little stall roof: a striped canvas awning on four posts, scalloped edge. ---
function awning(g, x0, x1, y, stripe = CANVAS, depth = 6) {
  for (let yy = 0; yy < depth; yy++) for (let x = x0 + (depth - yy) ; x <= x1 - (depth - yy) + depth; x++) {
    if (x < x0 || x > x1) continue;
    g.set(x, y + yy, (Math.floor((x - x0) / 4) % 2) ? stripe[2] : stripe[1]);
  }
  for (let x = x0; x <= x1; x++) {
    const sc = (x - x0) % 4;
    g.set(x, y + depth, (Math.floor((x - x0) / 4) % 2) ? stripe[3] : stripe[0]);
    if (sc === 1 || sc === 2) g.set(x, y + depth + 1, (Math.floor((x - x0) / 4) % 2) ? stripe[3] : stripe[0]);
  }
}

// --- The goldfish tubs: three wide shallow tubs of water under a blue-and-white awning, orange fish in each, a
// rack of paper scoops. 3 tiles. ---
function goldfishTubs(f = 0) {
  const w = 52;
  const g = new Grid(w, 46);
  for (const x of [3, w - 5]) pole(g, x, 8, 44, 2, PALEWOOD);
  awning(g, 1, w - 2, 4, CANVAS, 6);
  // The banner on the awning's edge: a big painted goldfish.
  g.oval(26, 18, 7, 4, PAPER[2]); g.oval(25, 18, 4, 2, FISH[1]); g.set(29, 17, FISH[1]); g.set(30, 18, FISH[1]); g.set(29, 19, FISH[1]); g.set(23, 17, OUT);
  // The tubs: low wooden rims, water, fish, ripple.
  for (let k = 0; k < 3; k++) {
    const cx = 9 + k * 17;
    const cy = 36;
    g.oval(cx, cy, 8, 4, WOOD[2]);
    g.oval(cx, cy - 1, 7, 3, WATER[1]);
    g.oval(cx, cy - 1, 5, 2, WATER[2]);
    g.set(cx - 5, cy - 3, WOOD[4]); g.rect(cx - 4, cy - 4, 8, 1, WOOD[3]);
    for (let j = 0; j < 3; j++) {
      const a = (f / 4 + j / 3 + k * 0.2) * Math.PI * 2;
      const fx = Math.round(cx + Math.cos(a) * 4);
      const fy = Math.round(cy - 1 + Math.sin(a) * 1.4);
      g.set(fx, fy, FISH[1]); g.set(fx + (Math.sin(a) > 0 ? 1 : -1), fy, FISH[2]);
    }
    if ((f + k) % 2) g.set(cx + 2, cy - 2, WATER[3]);
    g.rect(cx - 7, cy + 3, 15, 1, WOOD[1]);
  }
  // The scoop rack on the left post: white paper rounds on sticks.
  for (let j = 0; j < 3; j++) { g.oval(7, 25 + j * 3, 2, 1, PAPER[3]); g.line(9, 25 + j * 3, 12, 25 + j * 3, WOOD[3]); }
  // A string of fish bags on the right: little clear bags each with an orange dot.
  for (let j = 0; j < 3; j++) { const bx = 40 + j * 3; g.rect(bx, 23, 2, 3, 'rgba(220, 240, 250, 0.75)'); g.set(bx, 24, FISH[1]); g.set(bx, 22, RED[2]); }
  g.line(38, 22, 48, 22, ROPE[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The ring toss: a stepped shelf of pegs and little prizes behind a low rope, a rack of rope rings. 3 tiles. ---
function ringStall() {
  const w = 52;
  const g = new Grid(w, 50);
  for (const x of [3, w - 5]) pole(g, x, 8, 48, 2, PALEWOOD);
  awning(g, 1, w - 2, 4, [RED[0], RED[2], PAPER[3], PAPER[1]], 6);
  // Three tiers of shelf, each wider and lower, with pegs and prizes.
  for (let t = 0; t < 3; t++) {
    const y = 20 + t * 8;
    const x0 = 14 - t * 4;
    const x1 = 38 + t * 4;
    g.rect(x0, y + 4, x1 - x0, 3, WOOD[2]); g.rect(x0, y + 4, x1 - x0, 1, WOOD[4]); g.rect(x0, y + 6, x1 - x0, 1, WOOD[0]);
    for (let x = x0 + 3, k = 0; x < x1 - 1; x += 6, k++) {
      g.rect(x, y, 1, 4, PALEWOOD[3]);
      const pick = (t * 5 + k) % 5;
      if (pick === 0) { g.oval(x + 3, y + 2, 1, 1, PINK[3]); }
      else if (pick === 1) { g.rect(x + 2, y + 1, 2, 3, BLUE[3]); }
      else if (pick === 2) { g.set(x + 3, y + 1, GOLD[2]); g.set(x + 3, y + 2, GOLD[1]); g.set(x + 3, y + 3, GOLD[1]); }
      else if (pick === 3) { g.oval(x + 3, y + 2, 1, 1, GREEN[3]); }
    }
  }
  // The rope in front, on two stubby posts.
  g.rect(4, 42, 2, 6, WOOD[2]); g.rect(46, 42, 2, 6, WOOD[2]);
  for (let x = 5; x < 47; x++) g.set(x, 43 + Math.round(Math.sin(Math.PI * (x - 5) / 42) * 2), ROPE[2]);
  // Rope rings hanging on the left post.
  for (let j = 0; j < 3; j++) { const cy = 22 + j * 5; for (let a = 0; a < 12; a++) g.set(Math.round(7 + Math.cos(a / 12 * Math.PI * 2) * 2.5), Math.round(cy + Math.sin(a / 12 * Math.PI * 2) * 2), j % 2 ? RED[2] : ROPE[3]); }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The petal catch's board: a painted sign on a post (a basket and falling petals), baskets stacked at its foot. ---
function petalBoard() {
  const g = new Grid(20, 44);
  pole(g, 9, 6, 42, 2, PALEWOOD);
  g.rect(1, 6, 18, 16, PAPER[2]); g.rect(1, 6, 18, 1, PAPER[3]); g.rect(1, 21, 18, 1, PAPER[0]);
  // Petals falling into a basket, painted.
  [[4, 9], [9, 8], [14, 10], [7, 12], [12, 13]].forEach(([x, y]) => { g.set(x, y, PINK[2]); g.set(x + 1, y, PINK[3]); });
  g.rect(6, 16, 9, 3, WOOD[3]); g.rect(6, 16, 9, 1, WOOD[4]); g.set(6, 19, WOOD[2]); g.set(14, 19, WOOD[2]);
  // The baskets: a stack of three woven ones by the foot of the post.
  for (let k = 0; k < 3; k++) { const y = 37 - k * 3; g.rect(3 + k, y, 7 - k * 2 + 3, 3, k % 2 ? PALEWOOD[1] : PALEWOOD[2]); g.rect(3 + k, y, 7 - k * 2 + 3, 1, PALEWOOD[3]); }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The prize tray: a trestle table, a cloth, and the four joke prizes: a very large radish, a ribbon that says
// SECOND, a bag of confetti, an empty goldfish bowl. 2 tiles. ---
function prizeTray() {
  const g = new Grid(34, 32);
  g.rect(1, 18, 32, 3, PURPLE[2]); g.rect(1, 18, 32, 1, PURPLE[3]); g.rect(1, 21, 32, 4, PURPLE[1]);
  for (let x = 2; x < 32; x += 4) g.set(x, 24, GOLD[2]);
  g.line(4, 25, 3, 31, WOOD[1]); g.line(29, 25, 30, 31, WOOD[1]);
  // The radish: huge, white, leaves up.
  g.oval(7, 14, 3, 4, '#f6f2ea'); g.rect(6, 17, 3, 2, '#e8e2d6'); g.set(7, 19, '#d8d0c4');
  g.line(6, 10, 4, 5, GREEN[2]); g.line(7, 10, 7, 4, GREEN[3]); g.line(8, 10, 10, 5, GREEN[1]);
  // The second-place ribbon: a blue rosette, two tails.
  g.oval(15, 13, 2, 2, BLUE[3]); g.set(15, 13, PAPER[3]); g.line(14, 15, 13, 18, BLUE[2]); g.line(16, 15, 17, 18, BLUE[2]);
  // The confetti bag: a paper bag, bits on the cloth.
  g.rect(19, 12, 5, 6, PAPER[1]); g.rect(19, 12, 5, 1, PAPER[3]); g.set(21, 11, RED[2]); g.set(20, 10, GOLD[2]);
  [[18, 18], [25, 18], [22, 19], [27, 19]].forEach(([x, y], i) => g.set(x, y, [RED[2], GOLD[2], BLUE[3], PINK[3]][i]));
  // The bowl: glass, empty, a gleam.
  g.oval(29, 15, 3, 3, 'rgba(200, 230, 245, 0.6)'); g.rect(27, 12, 5, 1, 'rgba(230, 245, 255, 0.8)'); g.set(28, 14, '#ffffff');
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- A mask stall: a board hung with festival masks (fox, demon, cat, tiger, carp), a counter of more. 2 tiles. ---
function mask(g, cx, cy, kind) {
  const base = { fox: PAPER[3], oni: RED[2], cat: PAPER[2], tiger: GOLD[2], carp: FISH[1], smile: PAPER[3] }[kind];
  g.oval(cx, cy, 2, 2, base);
  if (kind === 'fox' || kind === 'cat') { g.set(cx - 2, cy - 3, base); g.set(cx + 2, cy - 3, base); }
  if (kind === 'oni') { g.set(cx - 2, cy - 3, PAPER[3]); g.set(cx + 2, cy - 3, PAPER[3]); }
  const mark = kind === 'fox' ? RED[2] : kind === 'tiger' ? OUT : kind === 'carp' ? PAPER[3] : OUT;
  g.set(cx - 1, cy, mark); g.set(cx + 1, cy, mark);
  if (kind === 'smile' || kind === 'oni') g.set(cx, cy + 1, kind === 'oni' ? PAPER[3] : RED[2]);
  if (kind === 'tiger') { g.set(cx, cy - 2, OUT); }
}
function maskStall() {
  const g = new Grid(36, 44);
  pole(g, 3, 6, 42, 2, PALEWOOD); pole(g, 31, 6, 42, 2, PALEWOOD);
  g.rect(3, 6, 30, 2, PALEWOOD[2]); g.rect(3, 6, 30, 1, PALEWOOD[3]);
  // The back board, masks pinned in two rows.
  g.rect(6, 8, 24, 18, TIMBER[2]); g.rect(6, 8, 24, 1, TIMBER[3]);
  const kinds = ['fox', 'oni', 'cat', 'tiger', 'carp', 'smile', 'fox', 'cat'];
  kinds.forEach((k, i) => mask(g, 9 + (i % 4) * 6, 12 + Math.floor(i / 4) * 8, k));
  // The counter, three more masks face up.
  g.rect(2, 30, 32, 3, PALEWOOD[3]); g.rect(2, 30, 32, 1, '#e8d8b4'); g.rect(2, 33, 32, 9, PALEWOOD[1]); g.rect(2, 33, 32, 1, PALEWOOD[0]);
  mask(g, 9, 28, 'oni'); mask(g, 17, 28, 'smile'); mask(g, 25, 28, 'fox');
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The fortune stall: a little purple booth, a box of paper slips on the counter, slips tied along a string. ---
function fortuneStall() {
  const g = new Grid(32, 44);
  pole(g, 2, 8, 42, 2, WOOD); pole(g, 28, 8, 42, 2, WOOD);
  // A peaked roof.
  g.poly([[0, 10], [16, 2], [32, 10]], PURPLE[1]); g.line(0, 10, 16, 2, PURPLE[3]); g.line(16, 2, 31, 10, PURPLE[0]);
  g.set(16, 1, GOLD[2]);
  // A string of slips tied on, white knots.
  for (let x = 5; x < 28; x++) g.set(x, 14 + Math.round(Math.sin(Math.PI * (x - 5) / 22) * 2), ROPE[1]);
  for (let k = 0; k < 6; k++) { const x = 7 + k * 4; const y = 15 + Math.round(Math.sin(Math.PI * (x - 5) / 22) * 2); g.rect(x, y, 2, 3, PAPER[3]); g.set(x, y + 3, PAPER[1]); }
  // The counter and the slip box (a six-sided wooden shaker with a hole).
  g.rect(1, 30, 30, 3, PURPLE[2]); g.rect(1, 30, 30, 1, PURPLE[3]); g.rect(1, 33, 30, 9, PURPLE[0]);
  for (let x = 4; x < 30; x += 5) g.set(x, 37, GOLD[2]);
  g.rect(12, 22, 7, 8, WOOD[3]); g.rect(12, 22, 7, 1, WOOD[4]); g.rect(14, 21, 3, 1, OUT); g.set(18, 26, WOOD[1]);
  g.rect(21, 27, 3, 2, PAPER[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The pickle stall: barrels of pickles, a row of crocks, a hanging string of dried radishes, a back shelf. ---
function pickleStall() {
  const g = new Grid(36, 44);
  pole(g, 3, 6, 42, 2, PALEWOOD); pole(g, 31, 6, 42, 2, PALEWOOD);
  awning(g, 1, 34, 3, [GREEN[0], GREEN[2], PAPER[3], PAPER[1]], 5);
  // The dried radishes on a string under the awning.
  for (let k = 0; k < 5; k++) { const x = 8 + k * 5; g.line(x, 11, x, 13, ROPE[1]); g.rect(x - 1, 14, 2, 5, '#e2d6b4'); g.set(x - 1, 19, '#c8b890'); }
  // Crocks on the counter.
  g.rect(2, 30, 32, 3, PALEWOOD[3]); g.rect(2, 30, 32, 1, '#e8d8b4'); g.rect(2, 33, 32, 9, PALEWOOD[1]);
  for (let k = 0; k < 4; k++) { const x = 7 + k * 7; g.oval(x, 26, 3, 3, CERAMIC[1]); g.rect(x - 2, 22, 5, 1, CERAMIC[3]); g.set(x - 2, 25, CERAMIC[3]); g.rect(x - 1, 27, 3, 1, PICKLE[1]); }
  // Two barrels in front, pickles heaped yellow-green.
  for (const x of [8, 26]) {
    g.rect(x - 4, 34, 9, 8, WOOD[2]); g.rect(x - 4, 36, 9, 1, IRON[1]); g.rect(x - 4, 40, 9, 1, IRON[1]); g.rect(x - 4, 34, 1, 8, WOOD[3]);
    g.oval(x, 33, 4, 1, PICKLE[1]); g.set(x - 1, 32, PICKLE[2]); g.set(x + 2, 32, PICKLE[3]);
  }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- A festival drum on a stand: a big barrel drum, its skin pale, red cords, two sticks across the top. 2 tiles. ---
function drum() {
  const g = new Grid(32, 34);
  g.line(6, 24, 3, 33, WOOD[1]); g.line(26, 24, 29, 33, WOOD[1]); g.line(4, 30, 28, 30, WOOD[2]);
  g.oval(16, 16, 12, 10, RED[1]); g.oval(16, 16, 11, 9, RED[2]);
  g.oval(16, 16, 7, 7, PAPER[2]); g.oval(15, 15, 5, 5, PAPER[3]);
  for (let a = 0; a < 16; a++) g.set(Math.round(16 + Math.cos(a / 16 * Math.PI * 2) * 9), Math.round(16 + Math.sin(a / 16 * Math.PI * 2) * 8), GOLD[2]);
  g.line(6, 4, 15, 9, WOOD[3]); g.line(26, 4, 17, 9, WOOD[3]); g.set(6, 4, WOOD[4]); g.set(26, 4, WOOD[4]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- A bench: two planks on stone feet. 2 tiles. ---
function bench() {
  const g = new Grid(32, 14);
  g.rect(1, 4, 30, 3, PALEWOOD[2]); g.rect(1, 4, 30, 1, PALEWOOD[3]); g.rect(1, 7, 30, 1, PALEWOOD[0]);
  g.rect(3, 8, 4, 5, '#8a8780'); g.rect(25, 8, 4, 5, '#8a8780'); g.rect(3, 8, 4, 1, '#b0ada4'); g.rect(25, 8, 4, 1, '#b0ada4');
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- Brolly's poster on its own post: a painted umbrella with one leg under it, red lettering in three lines
// (THE ORIGINAL. ONE NIGHT. ONE LEG.). 1 tile. ---
function brollyPoster() {
  const g = new Grid(18, 40);
  pole(g, 8, 18, 39, 2, TIMBER);
  g.rect(1, 2, 16, 18, PAPER[2]); g.rect(1, 2, 16, 1, PAPER[3]); g.rect(1, 19, 16, 1, PAPER[0]);
  // Lettering (three red lines).
  g.rect(3, 4, 12, 1, RED[2]); g.rect(4, 6, 10, 1, RED[1]);
  // The umbrella: a dark canopy, a handle, one leg.
  g.poly([[3, 12], [9, 7], [15, 12]], OUT); g.rect(4, 11, 11, 1, '#3a3c50'); g.set(9, 7, GOLD[2]);
  g.line(9, 12, 9, 15, WOOD[3]); g.set(8, 16, WOOD[3]); g.set(10, 16, '#c0a080');
  g.rect(5, 17, 8, 1, RED[1]);
  // A torn corner and a tack.
  g.set(16, 19, null); g.set(15, 19, null); g.set(2, 3, IRON[3]); g.set(15, 3, IRON[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The test pop over the roofs: nothing, a rising spark, a small burst of colour, a puff with "sparkles". ---
function testPop(f = 0) {
  const g = new Grid(48, 40);
  if (f === 1) { g.set(24, 30, SPARK[1]); g.set(24, 31, SPARK[2]); g.set(24, 33, SPARK[2]); g.set(24, 36, SPARK[2]); }
  if (f === 2) {
    for (let a = 0; a < 14; a++) {
      const ang = a / 14 * Math.PI * 2;
      for (let d = 3; d < 10; d++) if (d % 2 || d > 7) g.set(Math.round(24 + Math.cos(ang) * d), Math.round(16 + Math.sin(ang) * d * 0.85), SPARK[d < 6 ? 0 : (a % 2 ? 3 : 4)]);
    }
    g.oval(24, 16, 2, 2, SPARK[0]);
  }
  if (f === 3) {
    g.oval(24, 17, 6, 4, 'rgba(200, 200, 210, 0.45)'); g.oval(22, 16, 3, 2, 'rgba(220, 220, 228, 0.5)');
    [[16, 10], [31, 12], [20, 24], [29, 23], [24, 7]].forEach(([x, y], i) => g.set(x, y + (i % 2), SPARK[1 + (i % 3)]));
  }
  return done(g);
}

export const FNP_PROP_SPRITES = {
  fnp_streamer_line: streamerLine(0),
  fnp_cookfire: cookfire(0),
  fnp_goldfish_tubs: goldfishTubs(0),
  fnp_ring_stall: ringStall(),
  fnp_petal_board: petalBoard(),
  fnp_prize_tray: prizeTray(),
  fnp_mask_stall: maskStall(),
  fnp_fortune_stall: fortuneStall(),
  fnp_pickle_stall: pickleStall(),
  fnp_drum: drum(),
  fnp_bench: bench(),
  fnp_brolly_poster: brollyPoster(),
  fnp_test_pop: testPop(2),
};

// --- Animations (named after the export: FNP_COOKFIRE_SPRITES is 'fnp_cookfire') ---
export const FNP_STREAMER_LINE_SPRITES = frames([0, 1, 2, 3].map((f) => streamerLine(f)));
export const FNP_COOKFIRE_SPRITES = frames([0, 1, 2, 3].map((f) => cookfire(f)));
export const FNP_GOLDFISH_TUBS_SPRITES = frames([0, 1, 2, 3].map((f) => goldfishTubs(f)));
// The test pop: mostly empty sky, then the spark, the burst and the puff.
export const FNP_TEST_POP_SPRITES = frames([0, 0, 0, 0, 0, 0, 1, 2, 3, 0, 0, 0].map((f) => testPop(f)));

export const FNP_FOOTPRINTS = {
  fnp_streamer_line: 3, fnp_cookfire: 2, fnp_goldfish_tubs: 3, fnp_ring_stall: 3, fnp_prize_tray: 2,
  fnp_mask_stall: 2, fnp_fortune_stall: 2, fnp_pickle_stall: 2, fnp_drum: 2, fnp_bench: 2, fnp_test_pop: 3,
};
