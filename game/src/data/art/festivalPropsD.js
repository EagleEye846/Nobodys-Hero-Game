// Props for WHITEWALL'S FESTIVAL NIGHT, batch D (chapter 7, area 12: fn_10 the prize booth lane, fn_11 the sweet-makers'
// corner, fn_13 the firework-maker's barge, fn_26 the willow walk). Drawn like festivalProps.js (ashProps.js's Grid
// painter, 16 pixels to a tile, standing on the bottom edge and centred over the footprint), with their own colour
// characters (U+1F00 to U+1FFF, FND_PALETTE, merged into PROP_PALETTE in props.js; no other art file uses them).
// Every id starts `fnd_`. (draft, 14 Dec 2026)
//
// Placing them (footprints in FND_FOOTPRINTS; standing things are solid unless it says decor):
// - `fnd_prize_booth` (4; animation): the prize booth, canvas, hung top to bottom with prizes (the parasol, the hatchet
//   and the coat at the top, sugar flowers, the joke prizes, the radish at the front). Its prizes sway.
// - `fnd_radish_boy` (1; animation, walking): a very large radish with a small boy behind it. Give it a `stroll`.
// - `fnd_canvas_screen` (3): a run of striped canvas on posts, the lane's side; `fnd_guy_rope` (1, decor): a guy rope
//   pegged into the ground.
// - `fnd_sweet_table` (3; animation): the sweet-makers' table under a pink awning, trays of honey twists and sugar
//   flowers, a little steam. `fnd_kids_heap` (2; animation): a bench with Petalford's kids asleep in a heap under a
//   blanket, breathing. `fnd_sugar_tin` (1): a dented tin of sugar flowers (the corner's secret).
// - `fnd_mortars` (5; animation): seven numbered mortar tubes in a rack on the barge's deck, a fuse curling from each.
// - `fnd_test_crates` (2): crates stencilled TEST. `fnd_sand_buckets` (1): buckets of sand. `fnd_ointment` (1): one
//   bucket, labelled EYEBROWS. `fnd_tarp_heap` (1; `_dig`, `_dug`): a tarpaulin over a heap of fire sand in the bow
//   (Bramble digs it: `dig: 'mound'`). `fnd_bollard_note` (1): a bollard with a note pinned to it.
// - `fnd_willow` (3; animation): a weeping willow, its curtain of fronds swaying. `fnd_willow_b` the same, flipped and
//   smaller. `fnd_rime_stones` (1, decor, flat): rimed stones on the bank. `fnd_line_post` (1): a tarred post with a coil
//   of rope at its foot and a line running off it up into the dark (the roof seat's way, built later).
// - `fnd_breath` (1, decor; animation): a little cloud of breath that comes and goes (stand it by someone at the water).

import { Grid, roll } from './ashProps.js';
import { WWP_PAINT } from './whitewallProps.js';

const { outlineLit, footShadow, pole } = WWP_PAINT;

// --- Own colour characters ---
export const FND_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x1f00;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x1fff) throw new Error(`festivalPropsD.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    FND_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours (the festival's, a little cooler for the night) ---
const OUT = '#1c2029';
const WOOD = ['#3a2c24', '#55402f', '#6f563f', '#8a6f52', '#a68a6a'];
const PALEWOOD = ['#8a7052', '#a88c66', '#c4aa80', '#dcc89e'];
const TIMBER = ['#1f1714', '#2e221c', '#433228', '#5a4435', '#735a46'];
const IRON = ['#25262c', '#3a3c44', '#565a64', '#7a7f8a'];
const RED = ['#6e1f1c', '#a8322a', '#d04a36', '#ec7a5a'];
const GOLD = ['#8a6418', '#c0921e', '#e8c040', '#fae890'];
const PINK = ['#9a4a6a', '#c26a8c', '#e08eac', '#f4b4ca', '#fcd8e4'];
const BLUE = ['#1d4e86', '#2a69ad', '#3c84c6', '#6aa8dc'];
const GREEN = ['#2e5a2a', '#447a36', '#5e9a44', '#80b858', '#a8d080'];
const PAPER = ['#cbbd98', '#e6dcbe', '#f6efda', '#fffaf0'];
const ROPE = ['#7a6240', '#9c8256', '#bca26e', '#d4bf8c'];
const CANVAS = ['#5a2a3a', '#8a3a4a', '#e8e0cc', '#c8c0aa'];
const SAND = ['#8a7448', '#b0985e', '#d0b878', '#e8d49a'];
const TARP = ['#26302a', '#34443a', '#46584c', '#5e7264'];
const HONEY = ['#a86a18', '#d89a2a', '#f2c45a', '#fde4a0'];
const RADISH = ['#b8b4a8', '#dcd8cc', '#f2efe6', '#ffffff'];
const WILLOW = ['#24402a', '#2e5434', '#3e6a40', '#55844e', '#78a262'];
const BARK = ['#1e1812', '#2e241a', '#3e3224', '#54442e'];
const STONE = ['#4a4e58', '#6a6e78', '#8e929a'];
const RIME = ['#cfe0ec', '#eef6fc'];
const SKIN = ['#a8643a', '#c8844e', '#e0a46a'];
const BLANKET = ['#3a4a7a', '#4e62a0', '#6a80c0', '#8aa0d8'];

// =====================================================================
// THE PRIZE BOOTH LANE (fn_10)
// =====================================================================

// The prize booth: a canvas booth four tiles wide, a red-and-cream striped top, a back board hung top to bottom with
// prizes on pegs (they sway, one frame to the next), a counter with the joke prizes and the radish at the front.
function prizeBooth(f = 0) {
  const w = 64;
  const g = new Grid(w, 76);
  // Posts and the back board.
  for (const x of [2, w - 4]) pole(g, x, 10, 75, 2, PALEWOOD);
  g.rect(5, 14, w - 10, 40, '#4a2a2e'); g.rect(5, 14, w - 10, 1, '#6a3a3e');
  for (let x = 7; x < w - 6; x += 6) g.rect(x, 15, 1, 39, '#3e2226');
  // The striped top, with a scalloped edge and a pennant on top.
  for (let y = 4; y < 13; y++) for (let x = 1 + (12 - y); x < w - 1 - (12 - y) + 0; x++) g.set(x, y, Math.floor(x / 5) % 2 ? CANVAS[2] : CANVAS[1]);
  for (let x = 1; x < w - 1; x++) { const s = Math.floor(x / 5) % 2; g.set(x, 13, s ? CANVAS[3] : CANVAS[0]); if (x % 5 === 2 || x % 5 === 3) g.set(x, 14, s ? CANVAS[3] : CANVAS[0]); }
  g.line(32, 4, 32, 0, WOOD[3]); g.rect(33, 0, 5, 3, GOLD[2]); g.set(37, 1, GOLD[1]);
  // A painted board across the top: PRIZES (red letters as bars).
  g.rect(18, 16, 28, 6, PAPER[2]); for (let k = 0; k < 6; k++) g.rect(20 + k * 4, 18, 3, 2, RED[2]);
  const sway = (k) => Math.round(Math.sin(f * 1.5 + k) * 1);
  // Top shelf: the fireworks parasol (open, bursts on it), the hatchet, the coat.
  const px = 13 + sway(0);
  g.poly([[px - 6, 30], [px, 24], [px + 6, 30]], PINK[2]); g.rect(px - 6, 29, 13, 1, PINK[1]);
  g.set(px - 3, 27, GOLD[3]); g.set(px + 2, 28, GOLD[3]); g.set(px, 26, '#fff8e0'); g.line(px, 30, px, 34, WOOD[3]); g.set(px + 1, 34, WOOD[3]);
  const hx = 27 + sway(1);
  g.line(hx, 24, hx, 34, WOOD[3]); g.rect(hx - 3, 24, 4, 3, IRON[3]); g.set(hx - 3, 26, IRON[2]); g.rect(hx + 1, 29, 2, 2, RED[2]);
  const cx = 43 + sway(2);
  g.rect(cx - 4, 24, 9, 10, RED[1]); g.rect(cx - 4, 24, 9, 2, GOLD[2]); g.rect(cx - 5, 25, 1, 6, RED[2]); g.rect(cx + 5, 25, 1, 6, RED[2]); g.line(cx, 26, cx, 33, GOLD[1]);
  // A gold rope across under the top shelf (TOP SHELF), then the sugar flowers on a string.
  g.line(6, 36, w - 7, 36, GOLD[2]);
  for (let k = 0; k < 6; k++) { const x = 10 + k * 8 + sway(k + 3); g.set(x, 38, ROPE[1]); g.rect(x - 1, 39, 3, 3, PINK[3]); g.set(x, 40, PINK[4]); g.set(x, 42, GREEN[2]); }
  // The ribbon, the confetti bag, the goldfish bowl (no goldfish) on a ledge.
  g.rect(6, 46, w - 12, 2, WOOD[3]);
  g.rect(10, 41, 4, 4, BLUE[2]); g.line(11, 45, 10, 47, BLUE[1]); g.line(12, 45, 13, 47, BLUE[1]);
  g.rect(20, 41, 5, 5, PAPER[1]); g.set(21, 42, PINK[2]); g.set(23, 43, GOLD[2]); g.set(22, 44, BLUE[3]);
  g.oval(48, 43, 4, 3, 'rgba(200, 230, 245, 0.55)'); g.rect(45, 40, 7, 1, '#d8eef8');
  // The counter: a plank on trestles, a cloth over it.
  g.rect(3, 54, w - 6, 4, WOOD[3]); g.rect(3, 54, w - 6, 1, WOOD[4]);
  g.rect(4, 58, w - 8, 9, CANVAS[1]); for (let x = 4; x < w - 4; x += 4) g.set(x + 2, 66, CANVAS[0]);
  g.rect(6, 67, 2, 8, WOOD[1]); g.rect(w - 8, 67, 2, 8, WOOD[1]);
  // The radish at the front: huge, white, its leaves over the counter edge.
  g.oval(52, 66, 6, 7, RADISH[2]); g.oval(51, 64, 3, 4, RADISH[3]); g.line(52, 73, 53, 75, RADISH[1]);
  for (let k = 0; k < 4; k++) g.line(50 + k * 2, 59, 47 + k * 3, 52 - (k % 2) * 2, k % 2 ? GREEN[3] : GREEN[2]);
  g.rect(40, 60, 6, 1, PAPER[3]); g.set(40, 61, RED[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A very large radish, being carried home by a small boy (or the other way about). Four walking frames.
function radishBoy(f = 0) {
  const g = new Grid(18, 34);
  const step = f % 2;
  const bob = f % 2 ? 1 : 0;
  // His legs and feet under it.
  g.rect(6, 27, 2, 5 - step, '#3a3e58'); g.rect(10, 27, 2, 4 + step, '#3a3e58');
  g.rect(5, 31 - step, 3, 2, TIMBER[2]); g.rect(10, 30 + step, 3, 2, TIMBER[2]);
  // The radish: a great white root, taller than he is, its point trailing down the back.
  g.oval(9, 18 + bob, 7, 9, RADISH[2]);
  g.oval(7, 15 + bob, 3, 5, RADISH[3]);
  g.oval(12, 22 + bob, 3, 4, RADISH[1]);
  g.line(14, 24 + bob, 16, 29, RADISH[1]); g.set(17, 30, RADISH[0]);
  for (let k = 0; k < 4; k++) g.set(5 + k * 3, 20 + (k % 2) * 4 + bob, RADISH[0]);
  // The leaves, flopping over the top.
  for (let k = 0; k < 5; k++) {
    const x = 5 + k * 2;
    g.line(x + 2, 10 + bob, x - 2 + k, 2 + (k % 2) * 2 + step, k % 2 ? GREEN[3] : GREEN[2]);
    g.set(x - 2 + k, 2 + (k % 2) * 2 + step, GREEN[4]);
  }
  // Two small hands round it, and the top of a head (a fox mask pushed up) peeking over one side.
  g.rect(2, 19 + bob, 2, 2, SKIN[1]); g.rect(15, 18 + bob, 2, 2, SKIN[1]);
  g.rect(1, 9 + bob, 4, 4, SKIN[2]); g.set(2, 10 + bob, OUT); g.rect(0, 7 + bob, 4, 2, '#e8743a'); g.set(0, 6 + bob, '#e8743a');
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A run of canvas on posts, the side of the lane: three tiles, striped, sagging between the poles.
function canvasScreen(k = 0) {
  const g = new Grid(48, 34);
  for (const x of [1, 23, 45]) pole(g, x, 4, 33, 2, PALEWOOD);
  for (let x = 3; x < 45; x++) {
    const seg = x < 23 ? (x - 3) / 20 : (x - 25) / 20;
    const sag = Math.round(Math.sin(Math.PI * Math.max(0, Math.min(1, seg))) * 2);
    for (let y = 6 + sag; y < 30; y++) g.set(x, y, Math.floor((x + k) / 4) % 2 ? CANVAS[2] : CANVAS[1]);
    g.set(x, 30, CANVAS[0]);
  }
  // A paper poster or two pinned on, and a patch.
  g.rect(8, 12, 7, 9, PAPER[2]); g.rect(9, 14, 5, 1, RED[2]); g.rect(9, 16, 4, 1, RED[1]);
  g.rect(31, 18, 5, 4, CANVAS[3]); g.set(31, 18, ROPE[2]); g.set(35, 21, ROPE[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function guyRope() {
  const g = new Grid(16, 24);
  g.line(1, 0, 11, 20, ROPE[2]); g.line(2, 0, 12, 20, ROPE[1]);
  g.rect(11, 19, 3, 4, WOOD[3]); g.set(11, 19, WOOD[4]);
  footShadow(g, 1);
  return done(g);
}

// =====================================================================
// THE SWEET-MAKERS' CORNER (fn_11)
// =====================================================================

// The table under a pink-and-white awning: trays of honey twists, sugar flowers, a bowl of whistle pops; a kettle
// steaming on a little brazier at one end.
function sweetTable(f = 0) {
  const w = 48;
  const g = new Grid(w, 50);
  for (const x of [2, w - 4]) pole(g, x, 8, 49, 2, PALEWOOD);
  for (let y = 3; y < 11; y++) for (let x = 1 + (10 - y); x < w - 1 - (10 - y); x++) g.set(x, y, Math.floor(x / 4) % 2 ? PINK[4] : PINK[2]);
  for (let x = 1; x < w - 1; x++) { const s = Math.floor(x / 4) % 2; g.set(x, 11, s ? PINK[3] : PINK[1]); if (x % 4 === 1 || x % 4 === 2) g.set(x, 12, s ? PINK[3] : PINK[1]); }
  // A paper sign hung from the awning on two strings: a sugar flower painted on it.
  g.line(20, 13, 20, 16, ROPE[2]); g.line(28, 13, 28, 16, ROPE[2]); g.rect(18, 17, 13, 7, PAPER[2]);
  g.oval(24, 20, 2, 2, PINK[2]); g.set(24, 20, GOLD[2]);
  // The table.
  g.rect(3, 34, w - 6, 4, WOOD[3]); g.rect(3, 34, w - 6, 1, WOOD[4]); g.rect(4, 38, w - 8, 6, PINK[1]);
  g.rect(6, 44, 2, 6, WOOD[1]); g.rect(w - 8, 44, 2, 6, WOOD[1]);
  // Trays: honey twists (gold spirals on sticks), sugar flowers (pink five-petals), whistle pops (bright rounds).
  g.rect(6, 31, 12, 3, WOOD[2]);
  for (let k = 0; k < 4; k++) { const x = 8 + k * 3; g.line(x, 24, x, 31, PALEWOOD[2]); for (let j = 0; j < 4; j++) g.set(x + (j % 2 ? 1 : -1), 25 + j, HONEY[2 + (j % 2)]); }
  g.rect(20, 31, 12, 3, WOOD[2]);
  for (let k = 0; k < 3; k++) { const x = 22 + k * 4; g.set(x, 29, PINK[3]); g.set(x - 1, 30, PINK[3]); g.set(x + 1, 30, PINK[3]); g.set(x, 31, PINK[2]); g.set(x, 30, GOLD[3]); }
  g.oval(37, 32, 4, 2, BLUE[1]); [[35, 31, RED[3]], [37, 30, GOLD[2]], [39, 31, GREEN[3]], [37, 32, PINK[3]]].forEach(([x, y, c]) => g.set(x, y, c));
  // The kettle on its brazier at the end, steam rising (moves each frame).
  g.rect(w - 12, 28, 7, 6, IRON[1]); g.rect(w - 11, 26, 5, 2, IRON[2]); g.set(w - 5, 28, IRON[2]); g.set(w - 4, 27, IRON[2]);
  for (let k = 0; k < 3; k++) { const t = ((f + k) % 4) / 4; g.set(w - 8 + Math.round(Math.sin(t * 6 + k) * 1.5), 24 - Math.round(t * 10), 'rgba(230, 230, 240, 0.5)'); }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A bench, and on it Petalford's school, asleep in a heap under one blanket: ears, a fox mask, a foot, a hand still
// holding a stick with nothing on it. The blanket rises and falls.
function kidsHeap(f = 0) {
  const g = new Grid(32, 26);
  const b = f % 2;
  g.rect(1, 18, 30, 3, PALEWOOD[2]); g.rect(1, 18, 30, 1, PALEWOOD[3]); g.rect(3, 21, 3, 5, STONE[1]); g.rect(26, 21, 3, 5, STONE[1]);
  // The blanket: a lumpy hill, rising.
  g.oval(16, 14 - b, 13, 5, BLANKET[1]); g.oval(10, 12 - b, 5, 4, BLANKET[2]); g.oval(21, 13 - b, 5, 3, BLANKET[2]);
  for (let x = 4; x < 29; x += 5) g.set(x, 16 - b, BLANKET[3]);
  // Ears out of the top (a rabbit's, a mouse's), a fox mask on someone's head, a foot, a stick.
  g.rect(8, 5 - b, 1, 4, '#e8dcd0'); g.rect(10, 4 - b, 1, 5, '#e8dcd0'); g.set(10, 4 - b, '#f0a0b0');
  g.oval(18, 8 - b, 2, 2, '#b8a898'); g.oval(22, 8 - b, 2, 2, '#b8a898');
  g.rect(13, 8 - b, 4, 3, '#e8743a'); g.set(14, 9 - b, PAPER[3]); g.set(13, 7 - b, '#e8743a'); g.set(16, 7 - b, '#e8743a');
  g.rect(27, 15, 3, 2, SKIN[1]); g.line(3, 14, 0, 9, PALEWOOD[2]);
  outlineLit(g);
  // A little zzz drifting up (every other frame).
  if (f % 4 < 2) { g.set(24, 3 - (f % 2), '#cfe0ec'); g.set(25, 3 - (f % 2), '#cfe0ec'); g.set(24, 5 - (f % 2), '#cfe0ec'); g.set(25, 4 - (f % 2), '#cfe0ec'); }
  footShadow(g, 1);
  return done(g);
}

// A dented tin of sugar flowers, lid half off: somebody's secret supply.
function sugarTin() {
  const g = new Grid(16, 12);
  g.rect(3, 4, 10, 7, IRON[2]); g.rect(3, 4, 10, 1, IRON[3]); g.rect(4, 6, 8, 3, RED[1]); g.set(6, 7, GOLD[2]); g.set(9, 7, GOLD[2]);
  g.set(12, 6, IRON[1]); g.set(12, 7, IRON[1]);
  g.rect(9, 1, 6, 2, IRON[3]); g.set(14, 3, IRON[1]);
  g.set(5, 3, PINK[3]); g.set(7, 3, PINK[3]); g.set(6, 2, PINK[3]); g.set(6, 3, GOLD[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// =====================================================================
// THE FIREWORK-MAKER'S BARGE (fn_13)
// =====================================================================

// Seven mortar tubes in a wooden rack, numbered on paper bands, a fuse curling out of each (a spark creeps on one now
// and then: he's always testing).
function mortars(f = 0) {
  const w = 80;
  const g = new Grid(w, 34);
  g.rect(2, 24, w - 4, 6, WOOD[2]); g.rect(2, 24, w - 4, 1, WOOD[3]); g.rect(2, 29, w - 4, 1, WOOD[0]);
  g.rect(4, 30, 3, 4, WOOD[1]); g.rect(w - 7, 30, 3, 4, WOOD[1]); g.rect(38, 30, 3, 4, WOOD[1]);
  for (let k = 0; k < 7; k++) {
    const x = 6 + k * 11;
    g.rect(x, 8, 7, 17, IRON[1]); g.rect(x, 8, 2, 17, IRON[2]); g.rect(x + 6, 8, 1, 17, IRON[0]);
    g.rect(x - 1, 7, 9, 2, IRON[3]);
    g.rect(x, 14, 7, 4, PAPER[1]);
    // The number, as pips: one to seven little red dots in a row (readable at the game's size).
    for (let j = 0; j <= k; j++) g.set(x + (j % 4) + 1 + (j >= 4 ? 0.5 : 0), 15 + (j >= 4 ? 1 : 0), RED[2]);
    // The fuse.
    g.line(x + 7, 20, x + 9, 17, ROPE[2]); g.set(x + 9, 16, ROPE[3]);
    if ((f + k) % 5 === 0) { g.set(x + 9, 15, GOLD[3]); g.set(x + 10, 15, '#ff8a3a'); }
  }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function testCrates() {
  const g = new Grid(32, 26);
  const crate = (x, y, w, h) => {
    g.rect(x, y, w, h, WOOD[2]); g.rect(x, y, w, 1, WOOD[4]); g.rect(x, y + h - 1, w, 1, WOOD[0]);
    g.line(x + 1, y + 1, x + w - 2, y + h - 2, WOOD[1]);
    // TEST, stencilled in red bars.
    g.rect(x + 2, y + Math.floor(h / 2) - 1, w - 4, 3, PAPER[1]);
    for (let k = 0; k < 4; k++) g.rect(x + 3 + k * Math.floor((w - 6) / 4), y + Math.floor(h / 2), Math.max(1, Math.floor((w - 6) / 4) - 1), 1, RED[1]);
  };
  crate(1, 12, 16, 13); crate(16, 14, 14, 11); crate(5, 1, 14, 11);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function sandBuckets() {
  const g = new Grid(16, 18);
  for (const [x, y] of [[2, 7], [8, 9]]) {
    g.rect(x, y, 7, 8, RED[1]); g.rect(x, y, 7, 1, RED[3]); g.rect(x + 1, y + 1, 5, 1, SAND[2]); g.set(x + 3, y + 1, SAND[3]);
    g.line(x, y, x + 3, y - 3, IRON[2]); g.line(x + 3, y - 3, x + 6, y, IRON[2]);
    g.rect(x + 1, y + 4, 5, 2, PAPER[1]);
  }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// One bucket on its own, labelled EYEBROWS (it's ointment).
function ointment() {
  const g = new Grid(16, 16);
  g.rect(4, 6, 8, 9, BLUE[1]); g.rect(4, 6, 8, 1, BLUE[3]); g.rect(5, 7, 6, 1, '#f0e8d8');
  g.line(4, 6, 8, 2, IRON[2]); g.line(8, 2, 11, 6, IRON[2]);
  g.rect(5, 9, 6, 4, PAPER[2]); g.rect(6, 10, 4, 1, OUT); g.rect(6, 12, 3, 1, OUT);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// (draft, 15 Dec 2026, play pass) The barge's hull, laid flat over its deck tiles (15 x 4, the deck at rows 0-63 of
// the picture) and the water row below (the hull's side, 64-79): a tarred gunwale all round with a lit top, broken for
// the gangplank, cleats, rope fenders on the quay side, a tiller at the stern (west), the bow (east) drawn in round
// with the rail, and below the deck the planked side to a waterline. Without it the deck read as a pier.
function bargeHull() {
  const W = 240;
  const g = new Grid(W, 80);
  const TAR = ['#14110f', '#221c18', '#2e2620', '#3e3329'];
  const RAIL = ['#3a2c22', '#55402f', '#6f563f', '#8a6f52'];
  const bowIn = (y) => {
    const k = Math.min(1, Math.abs(y - 31.5) / 32);
    return Math.round(20 * (1 - Math.sqrt(Math.max(0, 1 - k * k))));
  };
  const sternIn = (y) => (y < 4 || y > 59 ? 4 - Math.min(y, 63 - y) : 0);
  // The deck's corners outside the hull's line. (touch-up, 15 Dec) The bow's last tile column is water in the room
  // (fnBarge.js), so past the bow's curve the water shows through; the hull's inside in that column gets its deck
  // planks drawn here (as moatTiles.js draws '='). Only the sliver of corner over the deck tiles stays tarred.
  const PLANK = ['#6e5a48', '#7b6552', '#64513f', '#86705a'];
  for (let y = 0; y < 64; y++) {
    const east = W - 1 - bowIn(y);
    for (let x = east + 1; x < W - 16; x++) g.set(x, y, TAR[0]);
    for (let x = 0; x < sternIn(y); x++) g.set(x, y, TAR[0]);
    const yy = y % 16;
    for (let x = W - 16; x <= east - 4; x++) {
      const c = yy % 4 === 0 ? '#a08a70' : yy % 4 === 3 ? '#3a2e26' : PLANK[(Math.floor(y / 4) * 3) % 4];
      g.set(x, y, (x === W - 3 && yy % 4 === 1) ? '#2e2622' : c);
    }
  }
  // The gunwale: 4 px of rail following the hull's line, lit along its top, dark on the inboard side.
  const gap = [112, 143];
  for (let y = 0; y < 64; y++) {
    const east = W - 1 - bowIn(y);
    const west = sternIn(y);
    for (let t = 0; t < 4; t++) {
      g.set(east - t, y, t === 0 ? RAIL[1] : t === 1 ? RAIL[3] : t === 2 ? RAIL[2] : TAR[2]);
      g.set(west + t, y, t === 0 ? RAIL[1] : t === 1 ? RAIL[3] : t === 2 ? RAIL[2] : TAR[2]);
    }
  }
  for (let x = 0; x < W; x++) {
    const lo = Math.max(sternIn(0), 0);
    if (x < lo || x > W - 1 - bowIn(0)) continue;
    const inGap = x >= gap[0] && x <= gap[1];
    if (!inGap) for (let t = 0; t < 4; t++) g.set(x, t, t === 0 ? RAIL[3] : t === 1 ? RAIL[2] : t === 2 ? RAIL[1] : TAR[2]);
    for (let t = 0; t < 4; t++) if (x > sternIn(63) && x < W - 1 - bowIn(63)) g.set(x, 63 - t, t === 0 ? RAIL[1] : t === 1 ? RAIL[2] : t === 2 ? RAIL[3] : TAR[2]);
  }
  // Rail posts and cleats along the rails.
  for (let x = 14; x < W - 24; x += 22) {
    if (x >= gap[0] - 4 && x <= gap[1] + 4) continue;
    g.rect(x, 0, 2, 4, TAR[1]); g.set(x, 0, RAIL[3]);
    g.rect(x, 60, 2, 4, TAR[1]); g.set(x, 60, RAIL[3]);
  }
  g.rect(gap[0] - 6, 4, 4, 2, IRON[2]); g.rect(gap[1] + 3, 4, 4, 2, IRON[2]);
  // Rope fenders hung over the quay side.
  for (const fx of [40, 90, 170, 205]) { g.rect(fx, 1, 1, 3, ROPE[1]); g.oval(fx, 6, 3, 2, ROPE[0]); g.oval(fx, 5, 2, 1, ROPE[2]); }
  // The tiller at the stern, swung over, its shadow.
  g.line(6, 30, 26, 24, WOOD[1]); g.line(6, 31, 26, 25, WOOD[3]); g.rect(4, 28, 4, 6, TAR[1]); g.rect(25, 23, 3, 2, WOOD[4]);
  g.line(7, 33, 26, 27, 'rgba(10,8,6,0.35)');
  // The bow's post, and a coil of mooring line running off to the quay.
  g.rect(W - 18, 28, 5, 7, TAR[2]); g.rect(W - 18, 28, 5, 1, RAIL[3]);
  // The hull's side below the deck: tarred planks in strakes, a pale waterline, the water's lap along it.
  for (let y = 64; y < 80; y++) {
    const k = y - 64;
    const inset = Math.round(k * k / 22);
    const west = sternIn(63) + Math.round(inset * 0.6);
    const east = W - 1 - bowIn(63) - inset * 2;
    for (let x = west; x <= east; x++) {
      let c = k === 0 ? RAIL[0] : k % 4 === 0 ? TAR[0] : (x + k * 7) % 31 === 0 ? TAR[0] : TAR[k < 6 ? 3 : 2];
      if (k >= 11 && k <= 12) c = k === 11 ? '#5a6a6e' : '#3a4a52';
      if (k > 12) c = (x + k) % 5 === 0 ? 'rgba(160,200,220,0.35)' : 'rgba(10,20,30,0.45)';
      g.set(x, y, c);
    }
  }
  return done(g);
}

// A tarpaulin roped over a heap of fire sand in the bow. Dug: the tarp pulled back, the sand scooped out.
function tarpHeap(stage = 0) {
  const g = new Grid(16, 14);
  if (stage < 2) {
    g.oval(8, 9, 7, 4, TARP[2]); g.oval(7, 8, 4, 2, TARP[3]); g.rect(1, 11, 14, 2, TARP[1]);
    g.line(2, 8, 14, 11, ROPE[2]); g.line(3, 12, 13, 6, ROPE[1]);
    if (stage === 1) { g.oval(11, 10, 3, 2, SAND[2]); g.set(13, 8, SAND[3]); g.set(9, 7, SAND[1]); }
    else g.set(12, 12, SAND[2]);
  } else {
    g.rect(1, 9, 5, 4, TARP[1]); g.rect(1, 9, 5, 1, TARP[3]);
    g.oval(10, 11, 5, 2, SAND[1]); g.oval(10, 10, 3, 1, SAND[0]); g.set(14, 9, SAND[3]); g.set(7, 9, SAND[2]);
  }
  outlineLit(g);
  return done(g);
}

function bollardNote() {
  const g = new Grid(16, 20);
  g.rect(4, 8, 8, 11, IRON[1]); g.rect(3, 6, 10, 3, IRON[2]); g.rect(3, 6, 10, 1, IRON[3]); g.rect(5, 9, 1, 9, IRON[2]);
  g.rect(6, 10, 6, 6, PAPER[2]); g.rect(7, 11, 4, 1, OUT); g.rect(7, 13, 3, 1, OUT); g.set(8, 10, RED[2]);
  g.line(1, 16, 4, 14, ROPE[2]); g.line(12, 14, 15, 17, ROPE[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// =====================================================================
// THE WILLOW WALK (fn_26)
// =====================================================================

// A weeping willow: a dark trunk leaning a little over the water, and a curtain of long fronds that sways.
function willow(f = 0, flip = false, small = false) {
  const w = 56;
  const h = small ? 66 : 80;
  const g = new Grid(w, h);
  const top = small ? 6 : 4;
  // Trunk, leaning, with a knot and a root or two into the ground.
  const base = h - 1;
  g.thick(26, base, 28, base - 26, 6, BARK[2]);
  g.thick(28, base - 26, 30, top + 14, 4, BARK[2]);
  g.line(24, base - 2, 30, base - 24, BARK[3]);
  g.line(22, base, 18, base - 2, BARK[1]); g.line(31, base, 36, base - 1, BARK[1]);
  g.set(27, base - 14, BARK[0]); g.set(28, base - 15, BARK[0]);
  // The crown: a dome of leaves, then long fronds hanging down from it in strands, swaying.
  g.oval(29, top + 14, 22, 11, WILLOW[1]);
  g.oval(27, top + 11, 16, 7, WILLOW[2]);
  g.oval(24, top + 8, 9, 4, WILLOW[3]);
  for (let k = 0; k < 22; k++) {
    const x0 = 8 + k * 2;
    const len = (small ? 22 : 30) + Math.floor(r(k * 7 + 3) * (small ? 14 : 20)) - Math.abs(k - 11);
    for (let j = 0; j < len; j++) {
      const sway = Math.round(Math.sin(f * 1.57 + k * 0.6 + j / 9) * Math.min(3, j / 8));
      const y = top + 16 + j - Math.abs(k - 11) * 0.6;
      g.set(x0 + sway, y, j % 5 === 0 ? WILLOW[4] : k % 3 ? WILLOW[2] : WILLOW[3]);
    }
  }
  // Light on the near side of the crown.
  for (let k = 0; k < 9; k++) g.set(16 + k * 3, top + 6 + (k % 3), WILLOW[4]);
  outlineLit(g);
  footShadow(g, 1);
  const rows = done(g);
  return flip ? rows.map((row) => [...row].reverse().join('')) : rows;
}

function rimeStones() {
  const g = new Grid(16, 10);
  g.oval(5, 6, 4, 3, STONE[1]); g.oval(11, 7, 4, 2, STONE[0]); g.oval(4, 5, 2, 1, STONE[2]);
  for (const [x, y] of [[3, 3], [5, 3], [7, 4], [9, 5], [11, 5], [13, 6]]) g.set(x, y, RIME[1]);
  g.set(4, 4, RIME[0]); g.set(10, 6, RIME[0]);
  return done(g);
}

// A tarred post at the water's edge, a coil of rope at its foot, the line running off it up into the dark.
function linePost() {
  const g = new Grid(16, 44);
  g.rect(6, 6, 4, 38, TIMBER[2]); g.rect(6, 6, 1, 38, TIMBER[4]); g.rect(5, 4, 6, 3, TIMBER[3]);
  g.line(10, 8, 15, 0, ROPE[2]); g.line(10, 9, 15, 1, ROPE[1]);
  g.oval(4, 41, 3, 2, ROPE[2]); g.oval(4, 41, 1, 1, ROPE[0]); g.set(2, 40, ROPE[3]);
  g.rect(6, 22, 4, 2, ROPE[1]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// Breath in the cold: a small cloud that puffs out, hangs and goes.
function breath(f = 0) {
  const g = new Grid(16, 12);
  const a = ['rgba(230, 240, 250, 0.0)', 'rgba(230, 240, 250, 0.45)', 'rgba(230, 240, 250, 0.32)', 'rgba(230, 240, 250, 0.16)'][f % 4];
  if (f % 4) { g.oval(6 + (f % 4), 6, 2 + (f % 4), 2, a); g.set(5, 6, a); }
  return done(g);
}

// =====================================================================
// TOUCH-UP PASS (15 Dec 2026): life for the willow walk (fn_26) and the barge's quay (fn_13)
// =====================================================================

// Supper on the bank: an old badger and an old rabbit on stools either side of an upturned crate, a little clay
// grill on it with skewers going (the warm light), steam. She eats; he blows on his bowl. 3 tiles. Side on.
function bankSupper(f = 0) {
  const g = new Grid(48, 34);
  const eat = f % 2;
  const COAT = ['#26304e', '#34426a', '#4a5a86'];
  const SHAWL = ['#8a3a52', '#b4506c', '#d4768e'];
  const FUR_B = ['#4a4a52', '#6e6e78', '#9a9aa4', '#e6e2da'];
  const FUR_R = ['#b8aa98', '#d8ccba', '#f0e8da'];
  // Stools.
  for (const x of [6, 37]) { g.rect(x, 26, 8, 2, WOOD[3]); g.rect(x, 26, 8, 1, WOOD[4]); g.rect(x + 1, 28, 1, 6, WOOD[1]); g.rect(x + 6, 28, 1, 6, WOOD[1]); }
  // The crate table, a cloth over a corner, two cups.
  g.rect(18, 22, 13, 12, PALEWOOD[1]); g.rect(18, 22, 13, 1, PALEWOOD[3]); g.rect(18, 27, 13, 1, PALEWOOD[0]); g.rect(24, 23, 1, 11, PALEWOOD[0]);
  g.rect(19, 22, 5, 5, PAPER[1]); g.set(19, 26, PAPER[0]);
  g.rect(28, 19, 2, 3, PAPER[2]); g.set(28, 19, PAPER[3]);
  // The little clay grill: a round pot, glowing coals, skewers across, steam going up.
  g.oval(24, 18, 4, 3, '#8a5a3a'); g.rect(20, 18, 9, 4, '#7a4a30'); g.rect(21, 21, 7, 1, '#5a3420');
  g.rect(21, 16, 7, 2, ['#c0401a', '#e8702a'][f % 2]); g.set(22 + (f % 3), 16, '#ffd070'); g.set(26 - (f % 2), 17, '#ffb040');
  for (let k = 0; k < 3; k++) { g.line(19, 15 - k, 30, 16 - k, WOOD[4]); g.rect(22 + k * 2, 14 - k, 2, 2, ['#a8642a', '#c87a3a', '#8a4a2a'][k]); }
  // The badger (left, facing right): a dark coat, grey head, white stripe, a bowl held up to blow on.
  g.oval(10, 20, 5, 6, COAT[1]); g.rect(6, 22, 9, 5, COAT[1]); g.oval(9, 19, 2, 4, COAT[2]);
  g.rect(12, 26, 5, 2, COAT[0]); g.rect(16, 27, 2, 6, COAT[0]); g.rect(15, 32, 4, 2, TIMBER[1]);
  const by = eat ? 0 : 1;
  g.oval(11, 9, 4, 4, FUR_B[1]); g.rect(14, 9, 3, 3, FUR_B[1]); g.rect(16, 10, 1, 1, OUT);
  g.rect(9, 5, 5, 2, FUR_B[3]); g.rect(12, 7, 5, 2, FUR_B[3]); g.rect(12, 9, 3, 1, FUR_B[0]); g.set(13, 9, OUT);
  g.oval(8, 6, 1, 1, FUR_B[0]);
  g.line(12, 18, 16, 15 + by, COAT[2]); g.rect(15, 14 + by, 5, 2, '#c8a070'); g.rect(15, 13 + by, 5, 1, '#f0e0c0'); g.rect(16, 16 + by, 3, 1, '#a07a50');
  // The rabbit (right, facing left): a pink shawl, long ears, a skewer up to her mouth and down again.
  g.oval(40, 20, 5, 6, SHAWL[1]); g.rect(36, 22, 10, 5, SHAWL[1]); g.oval(42, 18, 2, 4, SHAWL[2]); g.rect(36, 18, 8, 1, SHAWL[2]);
  g.rect(32, 26, 6, 2, SHAWL[0]); g.rect(31, 27, 2, 6, SHAWL[0]); g.rect(30, 32, 4, 2, TIMBER[1]);
  g.oval(39, 10, 4, 4, FUR_R[1]); g.rect(34, 10, 3, 3, FUR_R[1]); g.set(34, 12, '#c87a8a'); g.set(36, 9, OUT);
  g.rect(39, 0, 2, 7, FUR_R[1]); g.rect(42, 1, 2, 6, FUR_R[0]); g.set(39, 2, '#e8a0b0'); g.set(39, 3, '#e8a0b0');
  g.rect(37, 14, 6, 1, PAPER[2]);
  if (eat) { g.line(38, 17, 35, 13, SHAWL[2]); g.line(34, 13, 31, 9, WOOD[4]); g.rect(31, 9, 2, 2, '#c87a3a'); }
  else { g.line(38, 18, 33, 19, SHAWL[2]); g.line(33, 19, 29, 16, WOOD[4]); g.rect(29, 15, 2, 2, '#c87a3a'); }
  outlineLit(g);
  // Steam off the grill and his bowl (after the outline: steam has no edge).
  const st = (f % 4);
  g.set(23 + (st % 2), 11 - st, 'rgba(230,236,244,0.5)'); g.set(25, 8 - st, 'rgba(230,236,244,0.35)'); g.set(24, 5 - (st % 2), 'rgba(230,236,244,0.2)');
  if (!eat) { g.set(19, 11, 'rgba(230,236,244,0.45)'); g.set(20, 10, 'rgba(230,236,244,0.3)'); }
  footShadow(g, 1);
  return done(g);
}

// A small brown dog sitting up, begging at the supper, its tail going. 1 tile, facing left.
function bankDog(f = 0) {
  const g = new Grid(16, 18);
  const D = ['#6a4426', '#8e5e34', '#b07a48', '#d0a070'];
  const up = f % 4 === 1 ? 1 : 0;
  g.oval(9, 12, 4, 4, D[1]); g.rect(6, 13, 7, 4, D[1]); g.oval(8, 11, 2, 3, D[2]);
  g.rect(6, 15, 2, 2, D[2]); g.rect(9, 16, 2, 1, D[0]);
  g.oval(6, 6 - up, 3, 3, D[2]); g.rect(2, 6 - up, 3, 2, D[3]); g.set(1, 6 - up, OUT); g.set(5, 5 - up, OUT);
  g.rect(7, 2 - up, 2, 3, D[0]); g.set(8, 5 - up, D[0]);
  g.rect(3, 8 - up, 1, 1, '#c86070');
  const tail = [[13, 10, 15, 6], [13, 10, 15, 8], [13, 10, 15, 5], [13, 10, 15, 9]][f % 4];
  g.line(tail[0], tail[1], tail[2], tail[3], D[1]); g.set(tail[2], tail[3], D[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// The cook-boat: a punt with a charcoal brazier aboard, a pot of noodles steaming on it, an otter cook in a
// headband ladling, and a cloth flag (NOODLES, unlit) on a short pole at the stern. It rocks. 3 tiles, on the water.
function cookBoat(f = 0) {
  const g = new Grid(48, 36);
  const bob = f % 4 === 1 || f % 4 === 2 ? 1 : 0;
  const HULL = ['#1e1612', '#2e221a', '#433226', '#5c4634'];
  const OTTER = ['#4a3424', '#6e5034', '#9a7650', '#d8c0a0'];
  const y0 = 22 + bob;
  // The hull: a long low punt, square-ended, seen a little from above (its inside, a plank seat).
  g.rect(2, y0, 44, 8, HULL[1]); g.rect(1, y0 + 1, 46, 6, HULL[1]);
  g.rect(3, y0 + 1, 42, 4, HULL[3]); g.rect(3, y0 + 1, 42, 1, '#7a6048');
  g.rect(2, y0, 44, 1, HULL[2]); g.rect(2, y0 + 6, 44, 2, HULL[0]);
  for (const x of [10, 24, 38]) g.rect(x, y0 + 1, 1, 4, HULL[2]);
  // The water lapping along her side.
  for (let x = 0; x < 48; x += 3) g.set(x + (f % 3), y0 + 8, 'rgba(170,205,225,0.5)');
  g.rect(4, y0 + 9, 40, 1, 'rgba(10,20,30,0.35)');
  // The flag pole at the stern (right), the cloth flag: red, NOODLES in pale bars.
  g.rect(42, y0 - 20, 1, 21, WOOD[2]);
  const wave = f % 2;
  g.rect(36, y0 - 19 + wave, 6, 9, RED[1]); g.rect(36, y0 - 19 + wave, 6, 1, RED[2]); g.set(35, y0 - 11 + wave * -1, RED[0]);
  for (let k = 0; k < 3; k++) g.rect(38, y0 - 17 + k * 2 + wave, 2, 1, PAPER[2]);
  // The brazier and the pot (left of the middle), steam.
  g.rect(8, y0 - 5, 10, 6, IRON[1]); g.rect(8, y0 - 5, 10, 1, IRON[2]);
  g.rect(9, y0 - 6, 8, 1, ['#d04a20', '#f07a2a'][f % 2]); g.set(10 + (f % 3) * 2, y0 - 6, '#ffd070');
  g.oval(13, y0 - 9, 4, 3, IRON[2]); g.rect(9, y0 - 11, 9, 2, IRON[3]); g.rect(10, y0 - 12, 7, 1, '#e8dcc0');
  // The cook: an otter in a blue jacket and a white headband, leaning over the pot with a ladle.
  const lean = f % 2;
  g.rect(22, y0 - 12, 7, 12, BLUE[0]); g.rect(22, y0 - 12, 7, 1, BLUE[2]); g.rect(23, y0 - 3, 2, 3, BLUE[0]);
  g.oval(25, y0 - 16, 4, 4, OTTER[1]); g.rect(21 - lean, y0 - 16, 3, 3, OTTER[2]); g.set(20 - lean, y0 - 15, OUT); g.set(23 - lean, y0 - 17, OUT);
  g.rect(22, y0 - 19, 7, 1, PAPER[3]); g.set(29, y0 - 18, PAPER[2]); g.oval(27, y0 - 20, 1, 1, OTTER[0]);
  g.rect(22 - lean, y0 - 14, 1, 1, OTTER[3]);
  g.line(22, y0 - 9, 18 - lean, y0 - 11, BLUE[2]); g.line(18 - lean, y0 - 11, 14 - lean, y0 - 10, IRON[3]); g.set(14 - lean, y0 - 10, IRON[2]);
  // A stack of bowls by him.
  g.rect(31, y0 - 3, 5, 3, PAPER[1]); g.rect(31, y0 - 3, 5, 1, PAPER[3]);
  outlineLit(g);
  for (let k = 0; k < 3; k++) g.set(11 + k * 2 + ((f + k) % 2), y0 - 15 - k * 2 - (f % 2), `rgba(230,236,244,${0.5 - k * 0.12})`);
  return done(g);
}

// The mask-maker's drying brazier: a little iron pot on three legs on his roof terrace, coals banked low to dry the
// lacquer on his best masks (the terrace's warm light). 1 tile.
function lacquerBrazier(f = 0) {
  const g = new Grid(16, 18);
  g.line(4, 17, 6, 11, IRON[1]); g.line(12, 17, 10, 11, IRON[1]); g.line(8, 17, 8, 12, IRON[0]);
  g.oval(8, 10, 6, 3, IRON[1]); g.rect(2, 8, 13, 3, IRON[1]); g.rect(2, 8, 13, 1, IRON[3]);
  g.rect(3, 7, 11, 1, ['#c0401a', '#e0602a'][f % 2]); g.set(5 + (f % 3) * 2, 7, '#ffd070'); g.set(11 - (f % 2), 6, '#ffb040');
  g.rect(6, 9, 4, 1, IRON[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

export const FND_PROP_SPRITES = {
  fnd_prize_booth: prizeBooth(0),
  fnd_radish_boy: radishBoy(0),
  fnd_canvas_screen: canvasScreen(0),
  fnd_canvas_screen_b: canvasScreen(2),
  fnd_guy_rope: guyRope(),
  fnd_sweet_table: sweetTable(0),
  fnd_kids_heap: kidsHeap(0),
  fnd_sugar_tin: sugarTin(),
  fnd_mortars: mortars(0),
  fnd_test_crates: testCrates(),
  fnd_sand_buckets: sandBuckets(),
  fnd_ointment: ointment(),
  fnd_tarp_heap: tarpHeap(0),
  fnd_tarp_heap_dig: tarpHeap(1),
  fnd_tarp_heap_dug: tarpHeap(2),
  fnd_bollard_note: bollardNote(),
  fnd_willow: willow(0),
  fnd_willow_b: willow(0, true, true),
  fnd_rime_stones: rimeStones(),
  fnd_line_post: linePost(),
  fnd_breath: breath(1),
  fnd_barge_hull: bargeHull(),
  fnd_bank_supper: bankSupper(0),
  fnd_bank_dog: bankDog(0),
  fnd_cook_boat: cookBoat(0),
  fnd_lacquer_brazier: lacquerBrazier(0),
};

// --- Animations (named after the export: FND_PRIZE_BOOTH_SPRITES is 'fnd_prize_booth') ---
const four = (fn) => frames([0, 1, 2, 3].map((f) => fn(f)));
export const FND_PRIZE_BOOTH_SPRITES = four(prizeBooth);
export const FND_RADISH_BOY_SPRITES = four(radishBoy);
export const FND_SWEET_TABLE_SPRITES = four(sweetTable);
export const FND_KIDS_HEAP_SPRITES = four(kidsHeap);
export const FND_MORTARS_SPRITES = frames([0, 1, 2, 3, 4].map((f) => mortars(f)));
export const FND_WILLOW_SPRITES = four((f) => willow(f));
export const FND_WILLOW_B_SPRITES = four((f) => willow(f, true, true));
export const FND_BANK_SUPPER_SPRITES = four(bankSupper);
export const FND_BANK_DOG_SPRITES = four(bankDog);
export const FND_COOK_BOAT_SPRITES = four(cookBoat);
export const FND_LACQUER_BRAZIER_SPRITES = four(lacquerBrazier);
export const FND_BREATH_SPRITES = frames([0, 0, 1, 2, 3, 0, 0, 0].map((f) => breath(f)));

export const FND_FOOTPRINTS = {
  fnd_prize_booth: 4, fnd_canvas_screen: 3, fnd_canvas_screen_b: 3, fnd_sweet_table: 3, fnd_kids_heap: 2,
  fnd_mortars: 5, fnd_test_crates: 2, fnd_barge_hull: 15, fnd_willow: 3, fnd_willow_b: 3,
  fnd_bank_supper: 3, fnd_cook_boat: 3,
};
