// Chapter 6 life pass, areas 1 and 2 (23 November 2026, draft): the small things a burnt heath and a
// stubborn dug-out town keep. A burnt stump with a green shoot, a scorched fence post, crow feathers,
// cinders, a lost boot and a lost mitten; in Hearth, washing on a line between two posts, a cat, a
// child's chalk game, a shovel left standing in the drift. Drawn like ashProps.js (its painter and its
// palette, so the same characters). Every id starts `cl6_`. The flat bits have no body.

import { Grid, roll, OUT, ASH, CHAR, WOOD, HOT, AR_PALETTE } from './ashProps.js';

const IRON = ['#1c1a1a', '#3a3636', '#5a5450', '#7a746c'];
const GREEN = ['#3e6e3a', '#4f8a4a', '#6aa65c', '#8ac66c'];

// Ash drifted up to the foot of a thing.
function skirt(g, x0, x1, y) {
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(2 * (1 - d * d) + roll(x) * 0.5);
    g.rect(x, top, 1, y - top + 1, ASH[2]);
    g.set(x, top, ASH[3]);
  }
}

// A burnt stump with one green shoot coming out of its split top.
function stumpShoot() {
  const g = new Grid(16, 18);
  g.rect(4, 8, 8, 8, CHAR[1]);
  g.rect(5, 6, 6, 3, CHAR[1]);
  g.rect(4, 8, 2, 8, CHAR[2]);
  g.rect(9, 9, 2, 6, CHAR[0]);
  g.line(7, 6, 8, 9, CHAR[0]);
  g.set(6, 7, WOOD[1]);
  g.set(10, 7, WOOD[1]);
  skirt(g, 1, 14, 16);
  // The shoot.
  g.rect(8, 2, 1, 5, GREEN[1]);
  g.rect(5, 2, 3, 1, GREEN[2]);
  g.set(4, 1, GREEN[2]);
  g.rect(9, 1, 3, 1, GREEN[2]);
  g.set(12, 0, GREEN[3]);
  g.set(7, 1, GREEN[3]);
  g.outline(OUT);
  return g.rows();
}

// A fence post burnt to a black stub, a loop of wire still round its neck.
function fencePost() {
  const g = new Grid(10, 22);
  g.rect(3, 4, 4, 16, CHAR[1]);
  g.rect(3, 4, 1, 16, CHAR[2]);
  g.rect(6, 6, 1, 13, CHAR[0]);
  g.rect(4, 3, 2, 1, CHAR[1]);
  g.set(3, 5, WOOD[1]);
  g.line(0, 10, 3, 9, IRON[2]);
  g.line(6, 9, 9, 12, IRON[2]);
  g.set(9, 13, IRON[1]);
  skirt(g, 0, 9, 20);
  g.outline(OUT);
  return g.rows();
}

// Three crow feathers dropped in the ash.
function feathers() {
  const g = new Grid(14, 7);
  g.line(1, 4, 8, 2, '#1c1a24');
  g.line(1, 5, 7, 3, '#2a2a3c');
  g.line(5, 5, 12, 5, '#1c1a24');
  g.line(6, 4, 11, 4, '#34344a');
  g.line(3, 1, 6, 0, '#1c1a24');
  g.set(8, 2, '#4a5a7a');
  g.set(11, 4, '#4a5a7a');
  return g.rows();
}

// A scatter of cinders, a speck or two still red.
function cinders() {
  const g = new Grid(16, 8);
  for (const [x, y, w] of [[2, 4, 3], [7, 2, 2], [10, 5, 3], [5, 6, 2], [13, 3, 2]]) {
    g.rect(x, y, w, 1, CHAR[1]);
    g.set(x, y - 1, CHAR[2]);
  }
  g.set(8, 3, HOT[0]);
  g.set(11, 6, HOT[1]);
  g.rect(1, 7, 4, 1, ASH[3]);
  return g.rows();
}

// A man's boot on its side, one lace trailing.
function boot() {
  const g = new Grid(14, 10);
  g.poly([[2, 3], [7, 2], [8, 6], [12, 7], [12, 9], [2, 9]], '#4a3a2c');
  g.rect(2, 3, 5, 6, '#5e4a38');
  g.rect(2, 8, 11, 2, '#2a2018');
  g.oval(2, 6, 1, 3, '#16110f');
  g.line(4, 3, 6, 4, '#a89878');
  g.line(7, 5, 9, 8, '#a89878');
  g.set(4, 5, ASH[3]);
  g.set(9, 8, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// A red knitted mitten, dropped.
function mitten() {
  const g = new Grid(9, 8);
  g.rect(2, 3, 5, 4, '#a8322a');
  g.rect(3, 1, 3, 2, '#a8322a');
  g.rect(0, 4, 2, 2, '#a8322a');
  g.rect(2, 6, 5, 1, '#6a1e1a');
  g.rect(2, 3, 5, 1, '#d8c4a8');
  g.set(4, 2, '#c8483a');
  g.outline(OUT);
  return g.rows();
}

// Washing between two posts: a shirt, a pair of socks, a small jumper, all pegged.
function washing() {
  const g = new Grid(48, 34);
  for (const px of [3, 43]) {
    g.rect(px, 3, 3, 30, WOOD[1]);
    g.rect(px, 3, 1, 30, WOOD[2]);
    g.rect(px - 1, 2, 5, 2, WOOD[2]);
    g.rect(px - 1, 31, 5, 3, ASH[2]);
  }
  // The line sags a little in the middle.
  const sag = (x) => 5 + Math.round(2.5 * Math.sin(((x - 5) / 38) * Math.PI));
  for (let x = 5; x <= 43; x++) g.set(x, sag(x), IRON[3]);
  // A shirt.
  g.rect(9, sag(9) + 1, 8, 9, '#6a7a9a');
  g.rect(7, sag(9) + 1, 2, 4, '#6a7a9a');
  g.rect(17, sag(9) + 1, 2, 4, '#6a7a9a');
  g.rect(9, sag(9) + 1, 8, 1, '#8a9aba');
  g.rect(11, sag(9) + 9, 4, 1, '#4a5a7a');
  // Socks.
  g.rect(22, sag(22) + 1, 2, 6, '#8a5a3a');
  g.rect(22, sag(22) + 6, 4, 2, '#8a5a3a');
  g.rect(27, sag(27) + 1, 2, 6, '#a8a29a');
  g.rect(27, sag(27) + 6, 4, 2, '#a8a29a');
  // A jumper with one arm lower than the other, darned.
  g.rect(32, sag(32) + 1, 7, 8, '#8a3a3a');
  g.rect(30, sag(32) + 1, 2, 6, '#8a3a3a');
  g.rect(39, sag(32) + 1, 2, 5, '#8a3a3a');
  g.rect(34, sag(32) + 4, 2, 2, '#c8a860');
  // Pegs.
  for (const x of [10, 15, 23, 28, 34, 38]) g.set(x, sag(x), '#d8c8a0');
  g.outline(OUT);
  return g.rows();
}

// A cat, sitting up and looking at the street. Grey tabby, white bib, tail curled round.
function catSitting() {
  const g = new Grid(14, 14);
  g.oval(7, 9, 4, 4, '#8a8478');
  g.rect(4, 11, 6, 2, '#8a8478');
  g.oval(7, 4, 3, 3, '#8a8478');
  g.set(4, 1, '#8a8478'); g.set(4, 2, '#8a8478'); g.set(10, 1, '#8a8478'); g.set(10, 2, '#8a8478');
  g.set(6, 4, '#c8d86a'); g.set(8, 4, '#c8d86a');
  g.set(7, 5, '#d8a0a0');
  g.rect(6, 7, 3, 4, '#dedad2');
  for (const y of [8, 10]) { g.set(4, y, '#5e5a55'); g.set(10, y, '#5e5a55'); }
  g.line(11, 12, 12, 9, '#8a8478');
  g.line(12, 9, 12, 7, '#5e5a55');
  g.rect(4, 12, 2, 1, '#dedad2'); g.rect(8, 12, 2, 1, '#dedad2');
  g.outline(OUT);
  return g.rows();
}

// A black cat asleep in a loaf, nose under tail.
function catLoaf() {
  const g = new Grid(14, 9);
  g.oval(7, 5, 5, 3, '#2a2630');
  g.oval(4, 4, 2, 2, '#2a2630');
  g.set(3, 1, '#2a2630'); g.set(5, 1, '#2a2630');
  g.line(11, 7, 7, 8, '#16141a');
  g.rect(4, 5, 1, 1, '#6a6a7a');
  g.rect(5, 3, 5, 1, '#3e3a48');
  g.outline(OUT);
  return g.rows();
}

// A hopscotch scratched in chalk: squares, a mark or two, a pebble on one.
function chalkGame() {
  const g = new Grid(16, 40);
  const C = '#e6e2d8';
  const box = (x, y, w, h) => { g.rect(x, y, w, 1, C); g.rect(x, y + h - 1, w, 1, C); g.rect(x, y, 1, h, C); g.rect(x + w - 1, y, 1, h, C); };
  box(4, 33, 8, 7);
  box(4, 26, 8, 7);
  box(0, 19, 8, 7); box(8, 19, 8, 7);
  box(4, 12, 8, 7);
  box(0, 5, 8, 7); box(8, 5, 8, 7);
  g.rect(5, 0, 6, 1, C);
  g.set(7, 29, C); g.set(8, 30, C);
  g.rect(2, 22, 1, 3, C);
  g.set(9, 8, ASH[1]); g.set(10, 8, ASH[1]);
  return g.rows();
}

// A shovel left standing in the drift, a name burnt into the handle.
function shovel() {
  const g = new Grid(10, 28);
  g.rect(4, 2, 2, 17, WOOD[2]);
  g.rect(4, 2, 1, 17, WOOD[3]);
  g.rect(3, 0, 4, 2, WOOD[1]);
  g.set(5, 8, CHAR[0]); g.set(5, 10, CHAR[0]); g.set(4, 12, CHAR[0]);
  g.poly([[2, 18], [7, 18], [7, 25], [4, 27], [2, 25]], IRON[2]);
  g.rect(3, 19, 1, 5, IRON[3]);
  skirt(g, 0, 9, 26);
  g.outline(OUT);
  return g.rows();
}

// ---------------------------------------------------------------------------------------------------
// The bolder pass (23 November 2026, draft): bigger pieces that read from across a room. A great burnt
// oak with green at its foot, a snag with a crow on it, a fallen trunk with moss under it, patches of old
// green through the ash, ferns, a log still glowing inside; in Hearth, a lantern on its post, a bench of
// pots, a woodpile, a tin bath of greens, a handcart, a bird table with sparrows; in the ember lands,
// fireweed (the first thing back after a fire), basalt stubs, black glass, a little smoking fumarole.

const MOSS = ['#3a4a24', '#56682e', '#74883c'];
const FUNGUS = ['#7a3a1a', '#b8642a', '#e0944a', '#f4c070'];
const FIREWEED = ['#6a1e52', '#a8327a', '#d85aa0', '#f49ac8'];
const GLASS = ['#0c0a12', '#201c32', '#3e3660', '#7a6ab0', '#b8acec'];
const TIN = ['#3a4044', '#5a6268', '#7e868a', '#a8b0b2'];
const LAMPLIGHT = ['#8a4a1a', '#e09a3a', '#ffd27a', '#fff2c0'];
const BASALT = ['#141216', '#2a262e', '#433d48', '#6a6070'];
const FIRELIT = '#a8582e';
const SULPHUR = ['#8a7a2a', '#c8b04a', '#e8d870'];

// Light down the left edge of every pixel of `c`, and ash lying on the tops like snow.
function shade(g, c, light, ashChance = 0.6, seed = 0) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y) === c && !g.get(x - 1, y)) g.set(x, y, light);
  for (let x = 0; x < g.w; x++) {
    for (let y = 0; y < g.h; y++) {
      const here = g.get(x, y);
      if (!here) continue;
      if ((here === c || here === light) && roll(x * 7 + y + seed) < ashChance) {
        g.set(x, y, ASH[3]);
        if (roll(x + seed) < 0.4) g.set(x, y - 1, ASH[4]);
      }
      break;
    }
  }
}

// A great burnt oak, too big to fall: a split trunk, heavy boughs, ash along every top like snow,
// a bracket of orange fungus, and at its foot, green coming back.
function greatSnag() {
  const g = new Grid(44, 66);
  const base = 62;
  const limb = (x0, y0, x1, y1, t) => g.thick(x0, y0, x1, y1, t, CHAR[1]);
  g.poly([[14, base], [17, 40], [16, 28], [20, 22], [24, 22], [28, 30], [27, 40], [30, base]], CHAR[1]);
  g.poly([[10, base], [15, base - 6], [16, base]], CHAR[1]);
  g.poly([[29, base], [31, base - 5], [35, base]], CHAR[1]);
  limb(20, 26, 8, 12, 4);
  limb(9, 13, 3, 8, 2);
  limb(8, 13, 9, 4, 2);
  limb(24, 26, 36, 14, 4);
  limb(36, 14, 42, 12, 2);
  limb(35, 15, 37, 5, 2);
  limb(22, 22, 21, 3, 3);
  limb(21, 6, 17, 1, 1);
  limb(21, 7, 26, 2, 1);
  limb(14, 19, 12, 24, 1);
  limb(30, 22, 33, 26, 1);
  // The split, and the char cracked in squares.
  g.line(22, 30, 21, base - 4, CHAR[0]);
  g.line(23, 30, 22, base - 8, CHAR[0]);
  for (let y = 30; y < base; y += 4) for (let x = 16; x < 29; x += 5) if (g.get(x, y) === CHAR[1] && roll(x * 3 + y) < 0.6) g.rect(x, y, 3, 1, CHAR[0]);
  shade(g, CHAR[1], CHAR[3], 0.85, 3);
  // A heavy lip of ash along the big boughs.
  g.line(9, 11, 18, 21, ASH[3]);
  g.line(26, 23, 35, 12, ASH[3]);
  g.line(10, 10, 17, 19, ASH[4]);
  // Fungus brackets, orange, one over another.
  for (const [x, y, w] of [[27, 38, 4], [28, 41, 3], [15, 46, 3]]) {
    g.rect(x, y, w, 1, FUNGUS[2]);
    g.rect(x, y + 1, w, 1, FUNGUS[1]);
    g.set(x + w - 1, y, FUNGUS[3]);
  }
  // Ash drifted round the foot, and green coming up through it.
  skirt(g, 4, 40, base + 2);
  for (const [x, h] of [[7, 4], [9, 6], [11, 3], [33, 5], [35, 3], [37, 6], [39, 4]]) {
    g.line(x, base + 1, x + (x % 3) - 1, base + 1 - h, GREEN[1]);
    g.set(x + (x % 3) - 1, base + 1 - h, GREEN[3]);
    g.set(x - 1, base - 1, GREEN[2]);
  }
  g.rect(13, base, 4, 1, MOSS[1]);
  g.rect(27, base - 1, 5, 1, MOSS[2]);
  g.outline(OUT);
  return g.rows();
}

// A snag snapped off half way, leaning, and (one of them) a crow on its broken top that looks about and caws.
function leanSnag(frame = 0, crow = true) {
  const g = new Grid(30, 52);
  const base = 48;
  g.poly([[9, base], [11, 30], [14, 16], [18, 10], [21, 12], [18, 22], [16, 34], [17, base]], CHAR[1]);
  g.thick(15, 26, 7, 18, 2, CHAR[1]);
  g.thick(7, 18, 5, 12, 1, CHAR[1]);
  g.thick(17, 18, 25, 15, 2, CHAR[1]);
  g.thick(25, 15, 28, 10, 1, CHAR[1]);
  // The snapped top, pale where it broke.
  g.set(18, 9, WOOD[3]); g.set(19, 10, WOOD[3]); g.set(17, 10, WOOD[2]);
  shade(g, CHAR[1], CHAR[3], 0.9, 7);
  g.line(8, 17, 14, 25, ASH[3]);
  g.line(17, 17, 24, 14, ASH[3]);
  for (let y = 32; y < base; y += 3) g.set(13, y, CHAR[0]);
  skirt(g, 3, 24, base + 2);
  g.set(6, base - 1, GREEN[2]); g.set(7, base - 2, GREEN[1]); g.set(21, base - 1, GREEN[2]);
  if (crow) {
    const cx = 17, cy = 8;
    g.oval(cx, cy - 1, 3, 2, '#1c1a24');
    g.rect(cx - 4, cy - 1, 2, 1, '#1c1a24');
    g.set(cx - 5, cy, '#1c1a24');
    const look = frame === 1 ? -1 : 1;
    const caw = frame === 2;
    g.oval(cx + 2 * look, cy - 4, 1, 1, '#1c1a24');
    g.set(cx + 3 * look, cy - 4, '#e6d8b0');
    g.set(cx + 4 * look, cy - 4, '#5a5048');
    if (caw) { g.set(cx + 4 * look, cy - 5, '#5a5048'); g.set(cx + 5 * look, cy - 6, '#5a5048'); }
    g.set(cx + 1, cy - 2, '#4a5a7a');
    g.set(cx - 1, cy + 1, '#5a5048'); g.set(cx + 1, cy + 1, '#5a5048');
  }
  g.outline(OUT);
  return g.rows();
}

// A big trunk come down and lying in the ash: the root plate up at one end, ash along its top,
// moss and a fern on the side out of the wind.
function fallenTrunk() {
  const g = new Grid(52, 26);
  const base = 22;
  g.poly([[6, base - 2], [8, base - 10], [44, base - 9], [46, base - 1]], CHAR[1]);
  g.rect(8, base - 10, 36, 1, CHAR[2]);
  for (let x = 10; x < 44; x += 6) g.rect(x + (x % 4), base - 7 + (x % 3), 4, 1, CHAR[0]);
  // The root plate: a ragged disc stood on end, roots sticking out of it.
  for (const [x1, y1] of [[51, 3], [51, 18], [41, 1], [49, 0], [40, 19]]) g.line(46, base - 9, x1, y1, CHAR[1]);
  g.oval(46, base - 9, 5, 9, CHAR[2]);
  g.oval(46, base - 9, 3, 6, WOOD[1]);
  g.oval(46, base - 9, 1, 3, WOOD[0]);
  // The broken end, pale.
  g.rect(5, base - 9, 2, 7, WOOD[3]);
  g.rect(6, base - 8, 1, 5, WOOD[2]);
  // Ash all along the top.
  for (let x = 7; x < 42; x++) { g.set(x, base - 11, ASH[3]); if (roll(x * 1.3) < 0.5) g.set(x, base - 12, ASH[4]); }
  // Moss low on the near side, and a fern.
  for (let x = 12; x < 40; x++) if (roll(x * 2.1) < 0.55) g.rect(x, base - 3, 1, 2, roll(x) < 0.5 ? MOSS[1] : MOSS[2]);
  for (const [dx, dy] of [[-4, -5], [-2, -6], [0, -6], [2, -5], [3, -3], [-3, -3]]) g.line(22, base, 22 + dx, base + dy, GREEN[1]);
  g.set(18, base - 5, GREEN[3]); g.set(25, base - 3, GREEN[3]); g.set(22, base - 6, GREEN[2]);
  skirt(g, 2, 50, base + 2);
  g.outline(OUT);
  return g.rows();
}

// Old green coming up through the ash: a tuft, and a wider patch with two white flowers in it.
function greenTuft(seed = 0) {
  const g = new Grid(16, 10);
  g.oval(8, 8, 6, 1, ASH[3]);
  for (let i = 0; i < 9; i++) {
    const x = 2 + Math.round(roll(i * 3.1 + seed) * 12);
    const h = 3 + Math.round(roll(i * 5.7 + seed) * 4);
    g.line(x, 8, x + (i % 3) - 1, 8 - h, i % 2 ? GREEN[1] : GREEN[2]);
    g.set(x + (i % 3) - 1, 8 - h, GREEN[3]);
  }
  return g.rows();
}

function greenPatch(seed = 0) {
  const g = new Grid(34, 14);
  g.oval(17, 9, 15, 4, MOSS[0]);
  g.oval(16, 9, 12, 3, MOSS[1]);
  for (let i = 0; i < 26; i++) {
    const x = 3 + Math.round(roll(i * 2.3 + seed) * 28);
    const y = 7 + Math.round(roll(i * 4.1 + seed) * 5);
    g.line(x, y, x + (i % 3) - 1, y - 2 - (i % 3), i % 2 ? GREEN[1] : GREEN[2]);
    g.set(x + (i % 3) - 1, y - 2 - (i % 3), GREEN[3]);
  }
  for (const [x, y] of [[9, 5], [24, 6]]) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.set(x + dx, y + dy, '#f0ece0');
    g.set(x, y, '#f0d040');
  }
  // Ash still lying in a ragged edge round it.
  for (let x = 1; x < 33; x++) if (roll(x * 3.3 + seed) < 0.5) g.set(x, 12 + (x % 2), ASH[3]);
  return g.rows();
}

// A fern uncurling, the fronds still rolled at the tips.
function fern() {
  const g = new Grid(18, 16);
  g.oval(9, 14, 6, 1, ASH[3]);
  for (const [x1, y1] of [[2, 7], [5, 3], [9, 1], [13, 3], [16, 7], [12, 9], [6, 9]]) {
    g.line(9, 14, x1, y1, GREEN[1]);
    const mx = (9 + x1) >> 1, my = (14 + y1) >> 1;
    g.set(mx - 1, my, GREEN[2]); g.set(mx + 1, my, GREEN[2]);
    g.set(x1, y1, GREEN[3]);
  }
  g.set(9, 0, GREEN[2]); g.set(10, 1, GREEN[3]);
  g.outline(OUT);
  return g.rows();
}

// A crow on the ground, pecking at the ash.
function crow(frame) {
  const g = new Grid(14, 12);
  const peck = frame === 1;
  g.oval(7, 7, 4, 2, '#1c1a24');
  g.rect(1, 6, 3, 2, '#1c1a24');
  g.set(0, 6, '#1c1a24');
  if (peck) { g.oval(11, 9, 1, 1, '#1c1a24'); g.set(13, 10, '#5a5048'); g.set(12, 9, '#e6d8b0'); }
  else { g.oval(11, 4, 1, 1, '#1c1a24'); g.set(13, 4, '#5a5048'); g.set(12, 3, '#e6d8b0'); g.rect(10, 5, 2, 2, '#1c1a24'); }
  g.set(7, 6, '#4a5a7a'); g.set(5, 7, '#34344a');
  g.set(6, 10, '#5a5048'); g.set(8, 10, '#5a5048');
  g.outline(OUT);
  if (frame === 2) g.rect(2, 11, 2, 1, ASH[3]);
  return g.rows();
}

// A log that has been burning on the inside for a hundred years: black, split, and red in the splits.
function emberLog(frame) {
  const g = new Grid(36, 18);
  const base = 15;
  g.poly([[2, base - 1], [4, base - 8], [32, base - 8], [34, base - 1]], CHAR[1]);
  g.rect(4, base - 8, 28, 1, CHAR[2]);
  g.oval(33, base - 4, 2, 4, CHAR[2]);
  g.oval(33, base - 4, 1, 2, HOT[frame % 2 ? 1 : 0]);
  const glow = [HOT[0], HOT[1], HOT[frame === 1 ? 2 : 1]];
  for (const [x, y, w] of [[7, base - 5, 6], [15, base - 6, 4], [20, base - 4, 7], [27, base - 6, 3]]) {
    g.rect(x, y, w, 1, glow[(x + frame) % 3]);
    g.set(x + 1, y - 1, HOT[0]);
  }
  g.set(12, base - 3, HOT[frame === 2 ? 2 : 0]);
  for (let x = 5; x < 32; x++) if (roll(x * 2.7) < 0.45) g.set(x, base - 9, ASH[3]);
  skirt(g, 0, 35, base + 1);
  g.outline(OUT);
  // A thread of smoke.
  const sx = 18 + (frame % 2);
  g.set(sx, 3, ASH[2]); g.set(sx + 1, 1, ASH[1]); g.set(sx - 1, 5, ASH[2]);
  return g.rows();
}

// A cartwheel rim standing half out of a drift of ash.
function wheelDrift() {
  const g = new Grid(30, 22);
  for (let a = 0; a <= 40; a++) {
    const t = (a / 40) * Math.PI;
    g.rect(14 + Math.round(Math.cos(t) * 10), 14 - Math.round(Math.sin(t) * 10), 2, 2, IRON[1]);
  }
  for (let k = 0; k < 4; k++) { const t = 0.4 + k * 0.75; g.line(15, 15, 15 + Math.round(Math.cos(t) * 9), 15 - Math.round(Math.sin(t) * 9), WOOD[1]); }
  g.oval(15, 15, 2, 2, WOOD[0]);
  g.poly([[0, 21], [5, 14], [12, 12], [20, 13], [27, 15], [30, 21]], ASH[2]);
  for (let x = 2; x < 29; x++) for (let y = 10; y < 22; y++) if (g.get(x, y) === ASH[2] && !g.get(x, y - 1)) { g.set(x, y, ASH[3]); g.set(x, y + 1, ASH[3]); break; }
  g.outline(OUT);
  return g.rows();
}

// A stump grown over with orange bracket fungus and moss.
function bracketStump() {
  const g = new Grid(18, 20);
  g.rect(4, 6, 10, 11, CHAR[1]);
  g.oval(9, 6, 5, 2, WOOD[2]);
  g.oval(9, 6, 3, 1, WOOD[1]);
  g.set(9, 6, WOOD[0]);
  g.rect(4, 7, 2, 10, CHAR[2]);
  for (const [x, y, w] of [[12, 9, 4], [12, 12, 5], [1, 11, 4]]) {
    g.rect(x, y, w, 1, FUNGUS[2]);
    g.rect(x, y + 1, w, 1, FUNGUS[1]);
    g.set(x + (x < 9 ? 0 : w - 1), y, FUNGUS[3]);
  }
  g.rect(5, 15, 7, 2, MOSS[1]);
  g.set(7, 14, MOSS[2]); g.set(10, 14, MOSS[2]);
  skirt(g, 1, 16, 18);
  g.outline(OUT);
  return g.rows();
}

// HEARTH. A lantern on its post, on a hook at the end of an arm, lit, and the flame breathing.
function lanternPost(frame) {
  const g = new Grid(20, 40);
  g.rect(4, 4, 3, 34, WOOD[1]);
  g.rect(4, 4, 1, 34, WOOD[2]);
  g.rect(3, 35, 5, 3, WOOD[0]);
  g.rect(4, 6, 13, 2, WOOD[1]);
  g.rect(4, 6, 13, 1, WOOD[2]);
  g.line(6, 12, 11, 8, WOOD[1]);
  // The hook, and the lantern on it.
  g.rect(14, 8, 1, 3, IRON[2]);
  g.rect(11, 11, 7, 2, IRON[1]);
  g.rect(12, 13, 5, 8, IRON[1]);
  g.rect(13, 14, 3, 6, LAMPLIGHT[frame === 1 ? 2 : 1]);
  g.rect(14, 15, 1, 3, LAMPLIGHT[frame === 2 ? 2 : 3]);
  g.rect(11, 21, 7, 1, IRON[1]);
  g.rect(5, 3, 1, 1, ASH[3]); g.rect(7, 5, 9, 1, ASH[3]);
  g.set(7, 24, WOOD[3]);
  skirt(g, 1, 10, 38);
  g.outline(OUT);
  return g.rows();
}

// A bench by a door with three pots of green on it.
function benchPots() {
  const g = new Grid(34, 22);
  g.rect(2, 12, 30, 3, WOOD[2]);
  g.rect(2, 12, 30, 1, WOOD[3]);
  for (const x of [4, 28]) g.rect(x, 15, 2, 6, WOOD[1]);
  g.rect(3, 19, 28, 1, WOOD[0]);
  const pot = (x, w, h, leaf) => {
    g.rect(x, 12 - h, w, h, '#8a4a2a');
    g.rect(x - 1, 12 - h, w + 2, 1, '#a8603a');
    for (let i = 0; i < w + 2; i++) { const lx = x - 1 + i; const t = 2 + ((lx * 7) % 4); g.line(lx, 12 - h - 1, lx + (i % 3) - 1, 12 - h - t, leaf[i % 2]); }
  };
  pot(5, 5, 4, [GREEN[1], GREEN[2]]);
  pot(14, 6, 5, [GREEN[2], GREEN[3]]);
  pot(24, 4, 3, [MOSS[2], GREEN[1]]);
  g.set(16, 1, '#c8302a'); g.set(17, 2, '#c8302a');
  g.outline(OUT);
  return g.rows();
}

// The winter's wood, stacked under a scrap of roof against the drift, an axe leant on the end.
function woodpile() {
  const g = new Grid(34, 26);
  g.poly([[0, 7], [17, 2], [34, 7], [34, 9], [0, 9]], '#3a3436');
  g.line(0, 7, 17, 2, '#5a5458');
  g.line(17, 2, 34, 7, '#4a4448');
  for (const x of [2, 30]) g.rect(x, 9, 2, 15, WOOD[1]);
  g.rect(4, 9, 26, 13, WOOD[0]);
  // The cut ends of the logs, pale, each with its rings, stacked in staggered rows.
  const END = ['#b8946a', '#d8b484', '#8a6a48'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
    const cx = 7 + i * 6 + (row % 2 ? 3 : 0), cy = 19 - row * 4;
    if (cx > 27) continue;
    g.oval(cx, cy, 2, 2, END[0]);
    g.rect(cx - 1, cy - 1, 2, 2, END[1]);
    g.set(cx, cy, END[2]);
    g.set(cx + 2, cy + 1, WOOD[1]);
  }
  g.rect(4, 22, 26, 2, WOOD[1]);
  g.rect(2, 7, 30, 1, ASH[3]);
  g.rect(10, 4, 10, 1, ASH[4]);
  g.line(32, 23, 30, 12, WOOD[2]);
  g.rect(28, 11, 4, 2, IRON[3]);
  g.outline(OUT);
  return g.rows();
}

// An old tin bath on bricks, planted up with kale and lettuces.
function tinBath() {
  const g = new Grid(32, 18);
  g.poly([[2, 8], [30, 8], [27, 15], [5, 15]], TIN[1]);
  g.rect(2, 8, 29, 1, TIN[3]);
  g.rect(4, 11, 25, 1, TIN[2]);
  for (const x of [5, 25]) g.rect(x, 15, 3, 2, '#6a3e30');
  for (let i = 0; i < 7; i++) {
    const cx = 5 + i * 4;
    g.oval(cx, 6, 2, 2, i % 2 ? GREEN[1] : MOSS[2]);
    g.set(cx, 5, GREEN[3]);
    g.set(cx - 1, 4, i % 2 ? GREEN[2] : GREEN[1]);
  }
  g.set(1, 9, TIN[2]); g.set(31, 9, TIN[2]);
  g.outline(OUT);
  return g.rows();
}

// A handcart, its shafts down, two sacks of something and a spade across it.
function handcart() {
  const g = new Grid(34, 22);
  g.rect(4, 8, 22, 6, WOOD[1]);
  g.rect(4, 8, 22, 1, WOOD[3]);
  g.line(26, 12, 33, 18, WOOD[2]);
  g.line(26, 13, 33, 19, WOOD[1]);
  g.oval(15, 16, 4, 4, IRON[1]);
  g.oval(15, 16, 2, 2, WOOD[0]);
  g.set(15, 16, IRON[3]);
  g.oval(9, 6, 4, 3, '#8a7a5a');
  g.oval(18, 5, 4, 4, '#a8946a');
  g.line(16, 2, 19, 2, '#6a5a3a');
  g.line(2, 9, 27, 3, WOOD[2]);
  g.rect(0, 9, 3, 3, IRON[2]);
  g.outline(OUT);
  return g.rows();
}

// A bird table on a post, a little roof over it, and two sparrows on it at the crumbs.
function birdTable(frame) {
  const g = new Grid(20, 34);
  g.rect(9, 12, 2, 20, WOOD[1]);
  g.rect(9, 12, 1, 20, WOOD[2]);
  g.rect(7, 30, 6, 2, WOOD[0]);
  g.rect(3, 12, 14, 2, WOOD[2]);
  for (const x of [4, 15]) g.rect(x, 6, 1, 6, WOOD[1]);
  g.poly([[1, 6], [10, 1], [19, 6]], WOOD[1]);
  g.line(1, 6, 10, 1, ASH[3]);
  g.line(10, 1, 19, 6, ASH[3]);
  g.set(7, 11, '#d8c8a0'); g.set(12, 11, '#d8c8a0'); g.set(9, 11, '#d8c8a0');
  const sp = (x, up) => {
    g.oval(x, 10, 2, 1, '#8a6a4a');
    g.rect(x + 1, up ? 7 : 8, 2, 2, '#6a4a32');
    g.set(x + 3, up ? 7 : 9, '#e0c070');
    g.set(x - 2, 9, '#5a4030');
  };
  sp(6, frame === 1);
  sp(12, frame !== 1);
  skirt(g, 4, 15, 32);
  g.outline(OUT);
  return g.rows();
}

// EMBER LANDS. Fireweed: the first thing back after a fire, pink spikes on red stems out of the black.
function fireweed(seed = 0) {
  const g = new Grid(18, 22);
  for (let i = 0; i < 5; i++) {
    const x = 2 + i * 3 + Math.round(roll(i + seed) * 2);
    const h = 10 + Math.round(roll(i * 3.3 + seed) * 8);
    g.line(x, 21, x, 21 - h, '#7a2a2a');
    for (let k = 0; k < 5; k++) g.set(x + (k % 2 ? 1 : -1), 21 - h + 3 + k * 2, GREEN[1]);
    for (let k = 0; k < 4; k++) { g.set(x, 21 - h - k, FIREWEED[1 + (k % 3)]); if (k > 0) g.set(x + (k % 2 ? 1 : -1), 21 - h - k + 1, FIREWEED[2]); }
    g.set(x, 21 - h - 4, FIREWEED[0]);
  }
  g.rect(1, 21, 16, 1, CHAR[2]);
  return g.rows();
}

// Basalt stubs: the tops of columns, six-sided, standing up out of the black ground in a cluster.
function basaltStubs() {
  const g = new Grid(34, 26);
  const col = (x, w, top, bottom) => {
    g.rect(x, top, w, bottom - top, BASALT[1]);
    g.rect(x, top, 1, bottom - top, BASALT[2]);
    g.rect(x + w - 1, top, 1, bottom - top, BASALT[0]);
    g.poly([[x, top], [x + 2, top - 2], [x + w - 2, top - 2], [x + w, top]], BASALT[3]);
    g.line(x + 1, top - 1, x + w - 2, top - 1, BASALT[2]);
    // The far glow catching the rim of each top.
    g.line(x + 2, top - 2, x + w - 2, top - 2, FIRELIT);
    g.rect(x + w - 1, top, 1, Math.min(4, bottom - top), FIRELIT);
    for (let y = top + 3; y < bottom; y += 5) g.rect(x + 1, y, w - 2, 1, BASALT[0]);
  };
  col(2, 7, 12, 24);
  col(9, 8, 4, 24);
  col(17, 7, 9, 24);
  col(24, 6, 15, 24);
  g.set(12, 3, ASH[3]); g.set(13, 3, ASH[3]); g.set(19, 8, ASH[3]);
  g.rect(0, 24, 34, 2, CHAR[2]);
  g.outline(OUT);
  return g.rows();
}

// Black glass where the heat ran: shards standing up, a sheen of violet in them.
function obsidian() {
  const g = new Grid(22, 20);
  for (const [pts, c] of [
    [[[2, 18], [5, 8], [8, 18]], GLASS[1]],
    [[[6, 18], [10, 2], [14, 18]], GLASS[1]],
    [[[12, 18], [17, 9], [20, 18]], GLASS[2]],
  ]) g.poly(pts, c);
  g.line(10, 3, 9, 15, GLASS[3]);
  g.line(10, 4, 11, 9, GLASS[4]);
  g.line(5, 9, 4, 15, GLASS[3]);
  g.line(17, 10, 18, 15, GLASS[3]);
  g.rect(1, 18, 20, 2, CHAR[2]);
  g.outline(OUT);
  return g.rows();
}

// A fumarole: a crusted little cone with yellow at its lip, smoking.
function fumarole(frame) {
  const g = new Grid(20, 34);
  g.poly([[2, 32], [7, 24], [13, 24], [18, 32]], BASALT[2]);
  g.oval(10, 24, 3, 1, CHAR[0]);
  g.rect(7, 23, 7, 1, SULPHUR[1]);
  g.set(6, 24, SULPHUR[2]); g.set(14, 24, SULPHUR[0]);
  g.line(5, 30, 8, 26, BASALT[3]);
  g.outline(OUT);
  // The smoke, curling up and off to the left.
  const sway = [0, 1, 2, 1][frame % 4];
  for (let i = 0; i < 9; i++) {
    const y = 21 - i * 2;
    const x = 10 + Math.round(Math.sin((i + frame) * 0.9) * 1.5) - Math.floor(i / 3) - sway + 1;
    g.rect(x, y, i > 5 ? 3 : 2, 2, i > 5 ? ASH[1] : ASH[2]);
  }
  return g.rows();
}

export const CL6_PROP_SPRITES = {
  cl6_stump_shoot: stumpShoot(),
  cl6_post: fencePost(),
  cl6_feathers: feathers(),
  cl6_cinders: cinders(),
  cl6_boot: boot(),
  cl6_mitten: mitten(),
  cl6_washing: washing(),
  cl6_cat: catSitting(),
  cl6_cat_loaf: catLoaf(),
  cl6_chalk: chalkGame(),
  cl6_shovel: shovel(),
  // The bolder pass (23 November 2026, draft).
  cl6_great_snag: greatSnag(),
  cl6_lean_snag: leanSnag(0, false),
  cl6_crow_snag: leanSnag(0, true),
  cl6_fallen_trunk: fallenTrunk(),
  cl6_tuft: greenTuft(0),
  cl6_tuft_b: greenTuft(5),
  cl6_green_patch: greenPatch(0),
  cl6_green_patch_b: greenPatch(9),
  cl6_fern: fern(),
  cl6_crow: crow(0),
  cl6_ember_log: emberLog(0),
  cl6_wheel_drift: wheelDrift(),
  cl6_bracket_stump: bracketStump(),
  cl6_lantern_post: lanternPost(0),
  cl6_bench_pots: benchPots(),
  cl6_woodpile: woodpile(),
  cl6_tin_bath: tinBath(),
  cl6_handcart: handcart(),
  cl6_bird_table: birdTable(0),
  cl6_fireweed: fireweed(0),
  cl6_fireweed_b: fireweed(4),
  cl6_basalt_stubs: basaltStubs(),
  cl6_obsidian: obsidian(),
  cl6_fumarole: fumarole(0),
};

export const CL6_FOOTPRINTS = {
  cl6_washing: 3, cl6_great_snag: 2, cl6_fallen_trunk: 3, cl6_ember_log: 2, cl6_wheel_drift: 2,
  cl6_bench_pots: 2, cl6_woodpile: 2, cl6_tin_bath: 2, cl6_handcart: 2, cl6_basalt_stubs: 2,
};

// What moves: the crow pecks and looks up, the crow on the snag looks about and caws, the log's
// splits breathe, the lantern flickers, the sparrows hop, the fumarole smokes.
export const CL6_PALETTE = AR_PALETTE;
export const CL6_CROW_SPRITES = { f1: crow(0), f2: crow(1), f3: crow(0), f4: crow(0), f5: crow(1), f6: crow(1), f7: crow(0), f8: crow(2) };
export const CL6_CROW_SNAG_SPRITES = { f1: leanSnag(0), f2: leanSnag(0), f3: leanSnag(1), f4: leanSnag(1), f5: leanSnag(0), f6: leanSnag(2), f7: leanSnag(0), f8: leanSnag(0) };
export const CL6_EMBER_LOG_SPRITES = { f1: emberLog(0), f2: emberLog(1), f3: emberLog(2), f4: emberLog(1) };
export const CL6_LANTERN_POST_SPRITES = { f1: lanternPost(0), f2: lanternPost(1), f3: lanternPost(0), f4: lanternPost(2) };
export const CL6_BIRD_TABLE_SPRITES = { f1: birdTable(0), f2: birdTable(1), f3: birdTable(0), f4: birdTable(0), f5: birdTable(1), f6: birdTable(1) };
export const CL6_FUMAROLE_SPRITES = { f1: fumarole(0), f2: fumarole(1), f3: fumarole(2), f4: fumarole(3) };
