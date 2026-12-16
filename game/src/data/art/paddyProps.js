// Props for Chapter 7's PADDY STEPS (area 3): the middle mill (outside, with its water wheel turning; inside,
// the millstones grinding, the great gear, the grain chute, sacks and the KIP & CAT, MILLERS sign), Mr Kip asleep
// on his sacks with the cat asleep on him, the scarecrow and its rope (the Kettle Badger's tightrope), the bamboo
// water-knockers and their carved tune stones, stone channel heads, sluice gates and running water for the
// channels, frogs and a heron, and the PAPER YARD (the umbrella-makers' old drying yard): paper on racks, drying
// boards, a fallen-in shed and a very old, much-mended child's paper umbrella. Drawn with ashProps.js's painter
// (its palette, so the same characters), 16 pixels to a tile, standing on the bottom edge and centred over the
// footprint. Every id starts `pds_`. (draft, 7 Dec 2026)
//
// Placing them (the footprints are in PDS_FOOTPRINTS):
// - Everything standing is solid. Whatever hangs (the scarecrow's rope, paper on the racks, the sign) is tied to
//   posts or pegs that stand on the ground or are in a wall.
// - The mill (`pds_mill`, 5 tiles): `walkable: true, solidSides: 32`, so only its middle tile (the doorway) is
//   open, for the door into the mill; `pds_body_5` on the two rows behind it. Its wheel (`pds_mill_wheel`,
//   3 tiles, animation 'pds_mill_wheel') goes on its RIGHT, over the mill race (`~`), with its axle into the
//   mill's right wall: put the wheel's x at the mill's x + 5, on the same row.
// - The scarecrow's rope (`pds_scarecrow_rope`, 5 tiles): `walkable: true, solidSides: 12` (the two poles
//   block, you can walk under the rope). The rope runs from the scarecrow's arm to the far pole; where it is
//   (for the Kettle Badger walking it) is `ropeAt(i)` below, in the sprite's own pixels.
// - The knocker (`pds_knocker`, 2 tiles) and its tune stone (`pds_tune_stone...`, 1 tile) stand side by side.
// - Inside the mill: the millstones (3 tiles), the gear (2 tiles, on a wall row), the chute (1 tile, against
//   the back wall), sacks, the sign (3 tiles, on a wall row), Mr Kip on his sacks (3 tiles).
// - Paper sheets on the ground lie flat: `walkable: true, decor: true`.
//
// THE KNOCKER'S STATES, for the knocker tunes (another file wires them up; this file only draws):
//   looks (prop sprites):   pds_knocker (at rest, the spout running)   pds_knocker_dry (no water coming)
//                           pds_knocker_full (brim full, about to go)   pds_knocker_tipped (pouring out)
//                           pds_knocker_clack (its tail just come down on the stone)
//   animations:             'pds_knocker'        the whole idle cycle, looping (fill, tip, pour, CLACK, rest)
//                           'pds_knocker_fill'   filling (loop it while it fills)
//                           'pds_knocker_tip'    tip, pour, come back, CLACK, rest (play once: 6 frames)
//                           'pds_knocker_knock'  a knock by hand: the tail pressed down onto the stone and let
//                                                go (play once: 3 frames; hold the middle one for a long knock)
//   The carved TUNE STONE: `tuneStoneRows(pattern, lit, { wrong })` gives the rows for a stone with that tune
//   carved on it ('LSS' = long, short, short; up to 6 marks, read top to bottom), the first `lit` marks lit up
//   gold, or all of them flashing red-brown when `wrong`. Ready-made looks: pds_tune_stone (blank),
//   pds_tune_stone_<pattern> for LSS, SLS, LLS, SSL, LSL, SLL, LSLS, SSLL, LLSS, SLSL (all lowercase in the
//   id, e.g. pds_tune_stone_lss) and pds_tune_stone_<pattern>_lit (all lit). `TUNE_MARKS` says where the marks
//   sit if you'd rather draw over the stone yourself (`drawTuneMarks`).
//
// Holy things never appear here. The scarecrow is a plain farm scarecrow.

import { AR_PALETTE, Grid, roll } from './ashProps.js';

export const PDS_PALETTE = AR_PALETTE;

const OUT = '#2a1e22';
const WOOD = ['#3e2a1e', '#5a3e2a', '#7a5638', '#9a7048', '#b88a5c'];
const CEDAR = ['#4a2e22', '#6a4230', '#84543c', '#9e6a4c'];
const STONE = ['#6e6862', '#8a847c', '#a8a298', '#c4beb4', '#dcd6cc'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const TILE = ['#3a3f4a', '#4c5260', '#5c6372', '#78808e', '#9ca4b2'];
const PLASTER = ['#d8ccb4', '#ece4d2', '#f6f0e4'];
const PAPER = ['#d6c8a8', '#e6dac0', '#f2ead6', '#faf6ea'];
const OLDPAPER = ['#b8a684', '#c8b894', '#d8caa8'];
const PETAL = ['#f9a9c6', '#ffc6da', '#ffe2ec', '#ee8db2'];
const BAMBOO = ['#5a6a2c', '#7a8c3c', '#9cb052', '#c4d47c'];
const STRAW = ['#8a6a30', '#b08c44', '#d0ac5c', '#e8cc80', '#f4e0a8'];
const ROPE = ['#8a6a3a', '#b0905a', '#d6ba84'];
const INDIGO = ['#1e2848', '#2c3a68', '#3e5088', '#5a6ca4'];
const WATER = ['#3d7fa8', '#5cb2da', '#94d4ee', '#d8f2fc'];
const FLOUR = ['#e8e2d6', '#f6f2ea', '#ffffff'];
const SACK = ['#a8987a', '#c0b090', '#d6c8a8', '#e6dcc4'];
const IRON = ['#2a2a30', '#44444c', '#66666e'];
const GINGER = ['#9a5a2a', '#c07a3a', '#e09a52', '#f4c088'];
const HOUND = ['#7a5232', '#a07048', '#c8986a', '#e6c49a'];
const GREEN = ['#2e5a2a', '#4a8a3a', '#6aac4a', '#9ccc6a'];
const HERON = ['#5a6070', '#7c8494', '#a4acb8', '#d8dce4', '#f6f8fa'];
const GOLD = ['#8a6a2a', '#c8a050', '#f0d080', '#fff4c0'];
const RED = ['#7a2a1e', '#a83a2a', '#c85a40', '#e08a64'];

// Petals fallen on whatever's there: a few pink pixels on the top edge of things.
function petalsOn(g, x0, x1, seed, every = 3) {
  for (let x = x0; x < x1; x += every) {
    if (roll(seed + x) < 0.45) continue;
    for (let y = 0; y < g.h; y++) {
      if (!g.get(x, y) || g.get(x, y) === OUT) continue;
      g.set(x, y, PETAL[Math.floor(roll(seed + x * 7) * 4)]);
      break;
    }
  }
}
function post(g, x, y0, y1, w = 3, col = WOOD) {
  g.rect(x, y0, w, y1 - y0, col[2]);
  g.rect(x, y0, 1, y1 - y0, col[3]);
  g.rect(x + w - 1, y0, 1, y1 - y0, col[1]);
}
function pole(g, x, y0, y1, w = 2) {
  g.rect(x, y0, w, y1 - y0, BAMBOO[1]);
  g.rect(x, y0, 1, y1 - y0, BAMBOO[3]);
  for (let y = y0 + 5; y < y1; y += 6) g.rect(x, y, w, 1, BAMBOO[0]);
}
function footing(g, x, y, w) {
  g.rect(x, y, w, 3, STONE[2]);
  g.rect(x, y, w, 1, STONE[3]);
  g.rect(x, y + 2, w, 1, STONE[1]);
}
// A ring between two radii (for wheels and gears).
function ring(g, cx, cy, r0, r1, c, sy = 1) {
  for (let y = Math.floor(-r1 * sy) - 1; y <= Math.ceil(r1 * sy) + 1; y++) {
    for (let x = -r1 - 1; x <= r1 + 1; x++) {
      const d = Math.hypot(x, y / sy);
      if (d >= r0 && d <= r1) g.set(cx + x, cy + y, c);
    }
  }
}

// --- A little pixel font (5 rows high) for the mill's sign ---
const FONT = {
  K: ['1.1', '1.1', '11.', '1.1', '1.1'], I: ['111', '.1.', '.1.', '.1.', '111'], P: ['11.', '1.1', '11.', '1..', '1..'],
  '&': ['.1..', '1.1.', '.1..', '1.11', '.11.'], C: ['.11', '1..', '1..', '1..', '.11'], A: ['.1.', '1.1', '111', '1.1', '1.1'],
  T: ['111', '.1.', '.1.', '.1.', '.1.'], M: ['1...1', '11.11', '1.1.1', '1...1', '1...1'], L: ['1..', '1..', '1..', '1..', '111'],
  E: ['111', '1..', '11.', '1..', '111'], R: ['11.', '1.1', '11.', '1.1', '1.1'], S: ['.11', '1..', '.1.', '..1', '11.'],
  ',': ['.', '.', '.', '1', '1'], ' ': ['.', '.', '.', '.', '.'],
};
const textWidth = (s) => [...s].reduce((w, ch) => w + FONT[ch][0].length + 1, -1);
function write(g, s, x, y, color) {
  for (const ch of s) {
    const glyph = FONT[ch];
    for (let r = 0; r < 5; r++) for (let c = 0; c < glyph[r].length; c++) if (glyph[r][c] === '1') g.set(x + c, y + r, color);
    x += glyph[0].length + 1;
  }
}
// The signboard: weathered cedar, the words cut in and filled with white, hung by cords from two pegs.
function signBoard(g, cx, top, { pegs = true } = {}) {
  const w = Math.max(textWidth('KIP & CAT'), textWidth('MILLERS,')) + 6;
  const x0 = Math.round(cx - w / 2);
  if (pegs) {
    g.set(x0 + 3, top - 4, IRON[1]); g.set(x0 + w - 4, top - 4, IRON[1]);
    g.line(x0 + 3, top - 3, x0 + 2, top, ROPE[1]); g.line(x0 + w - 4, top - 3, x0 + w - 3, top, ROPE[1]);
  }
  g.rect(x0, top, w, 15, CEDAR[2]);
  g.rect(x0, top, w, 1, CEDAR[3]);
  g.rect(x0, top + 14, w, 1, CEDAR[0]);
  g.rect(x0, top, 1, 15, CEDAR[1]); g.rect(x0 + w - 1, top, 1, 15, CEDAR[1]);
  for (let x = x0 + 4; x < x0 + w; x += 9) g.set(x, top + 7, CEDAR[1]);
  write(g, 'KIP & CAT', Math.round(cx - textWidth('KIP & CAT') / 2), top + 2, FLOUR[1]);
  write(g, 'MILLERS', Math.round(cx - textWidth('MILLERS') / 2), top + 8, FLOUR[0]);
}

// =====================================================================
// THE MILL, outside
// =====================================================================
// A two-storey country mill: a stone footing, dark cedar boards up to the waist, white plaster between dark
// timbers above, a hipped roof of grey tiles with a little louvred vent on the ridge, an open doorway with a
// short white curtain marked with a sack, the KIP & CAT, MILLERS board over it, flour dusted on the step, and
// the hub of the wheel's axle coming through the right wall.
function mill() {
  const W = 80;
  const g = new Grid(W, 86);
  // The footing.
  g.rect(1, 77, W - 2, 9, STONE[2]);
  for (let y = 77; y < 86; y += 3) for (let x = 1 + ((y / 3) % 2) * 4; x < W - 1; x += 8) { g.rect(x, y, 7, 2, STONE[roll(x * 3 + y) < 0.5 ? 2 : 3]); g.set(x, y, STONE[4]); }
  g.rect(1, 85, W - 2, 1, STONE[1]);
  // Cedar boards to the waist.
  g.rect(2, 58, W - 4, 19, CEDAR[1]);
  for (let x = 2; x < W - 2; x += 3) { g.rect(x, 58, 1, 19, CEDAR[0]); if (roll(x) < 0.5) g.rect(x + 1, 60 + Math.floor(roll(x + 1) * 12), 1, 3, CEDAR[2]); }
  g.rect(2, 58, W - 4, 1, CEDAR[3]);
  // Plaster and timbers above.
  g.rect(2, 36, W - 4, 22, PLASTER[1]);
  for (let i = 0; i < 30; i++) g.set(3 + Math.floor(roll(i * 5) * (W - 6)), 38 + Math.floor(roll(i * 9) * 18), PLASTER[0]);
  g.rect(2, 36, W - 4, 2, WOOD[1]);
  g.rect(2, 56, W - 4, 2, WOOD[1]);
  for (const x of [2, 20, 59, W - 5]) post(g, x, 36, 77, 3, WOOD);
  // Windows: slatted, dark behind.
  for (const wx of [7, 64]) {
    g.rect(wx, 41, 10, 10, WOOD[0]);
    g.rect(wx + 1, 42, 8, 8, '#3a2a22');
    for (let x = wx + 2; x < wx + 9; x += 2) g.rect(x, 42, 1, 8, WOOD[3]);
    g.rect(wx - 1, 51, 12, 1, WOOD[2]);
  }
  // The doorway.
  g.rect(31, 56, 18, 21, WOOD[1]);
  g.rect(33, 58, 14, 19, '#2a1e1a');
  g.rect(33, 70, 14, 7, '#3a2a22');
  // A short curtain: indigo, split down the middle, a white band along its hem.
  g.rect(32, 58, 7, 7, INDIGO[2]); g.rect(41, 58, 7, 7, INDIGO[2]);
  g.rect(32, 63, 7, 1, FLOUR[1]); g.rect(41, 63, 7, 1, FLOUR[1]);
  g.rect(32, 64, 7, 1, INDIGO[1]); g.rect(41, 64, 7, 1, INDIGO[1]);
  g.rect(31, 57, 18, 1, WOOD[0]);
  // The step, floury.
  g.rect(30, 77, 20, 3, STONE[3]); g.rect(30, 77, 20, 1, STONE[4]);
  for (let i = 0; i < 9; i++) g.set(31 + Math.floor(roll(i + 40) * 18), 77 + Math.floor(roll(i + 50) * 3), FLOUR[roll(i + 60) < 0.5 ? 0 : 1]);
  // The sign over the door, on the plaster, hung from two pegs in the beam.
  signBoard(g, 40, 41);
  // The axle hub through the right wall.
  g.oval(W - 3, 50, 3, 3, IRON[1]); g.set(W - 3, 50, IRON[2]); g.rect(W - 2, 49, 2, 3, WOOD[0]);
  // The roof: hipped, grey tiles in rows, eaves out past the walls, a ridge with curled ends and a vent.
  g.poly([[0, 38], [W, 38], [W - 10, 13], [10, 13]], TILE[2]);
  for (let y = 15; y < 38; y += 3) {
    const inset = Math.max(0, Math.round(10 - (y - 13) * 0.4));
    g.rect(inset, y, W - inset * 2, 1, TILE[1]);
    for (let x = inset + ((y / 3) % 2) * 2; x < W - inset; x += 4) g.set(x, y - 1, TILE[3]);
  }
  g.rect(0, 36, W, 2, TILE[0]);
  for (let x = 0; x < W; x += 4) g.set(x + 1, 37, TILE[4]);
  g.rect(9, 10, W - 18, 4, TILE[0]); g.rect(9, 10, W - 18, 1, TILE[3]);
  g.rect(6, 8, 4, 3, TILE[0]); g.set(6, 7, TILE[3]); g.rect(W - 10, 8, 4, 3, TILE[0]); g.set(W - 7, 7, TILE[3]);
  // The vent on the ridge: a little roofed box with slats (flour dust gets out here).
  g.rect(32, 3, 16, 8, WOOD[1]);
  for (let x = 33; x < 47; x += 2) g.rect(x, 4, 1, 6, WOOD[3]);
  g.poly([[29, 4], [51, 4], [47, 0], [33, 0]], TILE[1]); g.rect(29, 3, 22, 1, TILE[0]);
  petalsOn(g, 0, W, 11, 2);
  g.outline(OUT);
  return g.rows();
}

// The wheel: an overshot water wheel, oak, sixteen buckets round its rim, eight spokes, an iron hub on an
// axle that goes into the mill's wall (on the wheel's left). Water comes to it along a wooden flume on two
// posts from the right and falls on the buckets; the wheel dips into the race at its foot in a splash.
// `f` (0-3) turns it a quarter of a bucket.
function millWheel(f) {
  const W = 48;
  const H = 62;
  const g = new Grid(W, H);
  const cx = 22;
  const cy = 34;
  const R = 19;
  // The race at its foot.
  g.rect(0, H - 8, W, 8, WATER[1]);
  for (let x = 0; x < W; x += 3) g.set(x + ((f + x) % 3), H - 6 + (x % 2), WATER[2]);
  // The axle stub into the wall.
  g.rect(0, cy - 1, cx, 3, WOOD[1]); g.rect(0, cy - 1, cx, 1, WOOD[3]);
  const a0 = (f / 4) * ((Math.PI * 2) / 16);
  // Spokes.
  for (let k = 0; k < 8; k++) {
    const a = a0 + (k / 8) * Math.PI * 2;
    g.thick(cx, cy, cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2), 2, WOOD[2]);
  }
  // Rim (two rings) and buckets.
  ring(g, cx, cy, R - 3, R, WOOD[2]);
  ring(g, cx, cy, R - 1, R, WOOD[3]);
  for (let k = 0; k < 16; k++) {
    const a = a0 + (k / 16) * Math.PI * 2;
    const x0 = cx + Math.cos(a) * (R - 1);
    const y0 = cy + Math.sin(a) * (R - 1);
    const x1 = cx + Math.cos(a + 0.12) * (R + 4);
    const y1 = cy + Math.sin(a + 0.12) * (R + 4);
    g.thick(x0, y0, x1, y1, 2, WOOD[1]);
    g.set(Math.round(x1), Math.round(y1), WOOD[3]);
  }
  // Hub.
  g.oval(cx, cy, 3, 3, IRON[1]); g.set(cx - 1, cy - 1, IRON[2]); g.set(cx, cy, IRON[0]);
  // The flume: a wooden trough on two posts, coming in from the right over the top of the wheel.
  post(g, 41, 12, H - 6, 3, WOOD);
  post(g, 30, 12, 15, 2, WOOD);
  g.rect(22, 8, W - 22, 5, WOOD[2]); g.rect(22, 8, W - 22, 1, WOOD[3]); g.rect(22, 12, W - 22, 1, WOOD[0]);
  g.rect(23, 9, W - 23, 2, WATER[1]); g.set(24 + f * 3, 9, WATER[3]); g.set(36 + f * 2, 10, WATER[2]);
  // Water falling from the flume's end onto the buckets.
  for (let y = 13; y < 18; y++) { g.set(22 + (y % 2), y, WATER[2]); g.set(23 + ((y + f) % 2), y, WATER[1]); }
  g.set(21, 13 + f, WATER[3]);
  // Splash at its foot.
  for (let k = 0; k < 6; k++) g.set(cx - 9 + k * 4 + (f % 2), H - 9 - ((k + f) % 2), WATER[3]);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE MILL, inside
// =====================================================================
// The millstones: a round wooden casing (the tun) of boards with iron hoops, the runner stone turning in it
// (its dressing grooves going round), the hopper on its frame above feeding grain into the stone's eye, and a
// wooden spout at the front pouring flour into a sack. `f` (0-3).
function millstones(f) {
  const g = new Grid(48, 46);
  const cx = 22;
  // The tun: boards round it, two hoops.
  g.rect(3, 26, 38, 15, CEDAR[2]);
  for (let x = 4; x < 41; x += 3) g.rect(x, 26, 1, 15, CEDAR[1]);
  g.rect(3, 30, 38, 1, IRON[1]); g.rect(3, 37, 38, 1, IRON[1]);
  g.oval(cx, 41, 19, 3, CEDAR[1]);
  g.oval(cx, 26, 19, 7, CEDAR[3]);
  // The runner stone: grey, grooves going round, the eye in the middle.
  g.oval(cx, 26, 15, 5, STONE[2]);
  g.oval(cx, 25, 15, 4, STONE[3]);
  for (let k = 0; k < 6; k++) {
    const a = (f / 4) * (Math.PI / 3) + (k / 6) * Math.PI * 2;
    g.line(cx + Math.cos(a) * 4, 25 + Math.sin(a) * 1.3, cx + Math.cos(a + 0.4) * 13, 25 + Math.sin(a + 0.4) * 3.8, STONE[1]);
  }
  g.oval(cx, 25, 3, 1, '#2a2622');
  // The frame (four legs from the tun's rim) and the hopper on it.
  for (const x of [8, 35]) { g.rect(x, 6, 2, 20, WOOD[2]); g.set(x, 6, WOOD[3]); }
  g.rect(8, 12, 29, 2, WOOD[1]);
  g.poly([[10, 2], [35, 2], [26, 14], [19, 14]], WOOD[3]);
  g.rect(10, 2, 26, 2, WOOD[4]);
  g.rect(12, 3, 22, 1, STRAW[3]);
  for (let x = 13; x < 33; x += 3) g.set(x, 3, STRAW[2]);
  // The shoe, and the grain trickling from it into the eye.
  g.line(20, 15, 23, 20, WOOD[2]);
  for (let y = 20; y < 25; y++) if ((y + f) % 2 === 0) g.set(cx + ((y + f) % 3 === 0 ? 1 : 0), y, STRAW[3]);
  // The spout at the front and the sack it fills.
  g.rect(33, 33, 8, 3, WOOD[2]); g.rect(33, 33, 8, 1, WOOD[3]);
  g.oval(42, 41, 5, 5, SACK[1]); g.rect(38, 36, 9, 4, SACK[2]); g.rect(38, 36, 9, 1, SACK[3]);
  g.set(40, 44, SACK[0]); g.set(44, 43, SACK[0]);
  for (let k = 0; k < 3; k++) g.set(41 + ((k + f) % 3), 35 + ((k * 2 + f) % 2), FLOUR[2]);
  if (f % 2 === 0) { g.set(44, 34, FLOUR[1]); g.set(46, 33, FLOUR[0]); } else { g.set(45, 33, FLOUR[1]); g.set(47, 32, FLOUR[0]); }
  g.outline(OUT);
  return g.rows();
}
// The great gear: a wooden face wheel with pegs for teeth, set on the wall on its axle (an iron hub), turning.
function millGear(f) {
  const g = new Grid(32, 32);
  const cx = 15.5;
  const cy = 15.5;
  // The bearing block on the wall behind it.
  g.rect(12, 0, 8, 32, WOOD[1]); g.rect(12, 0, 1, 32, WOOD[2]);
  ring(g, cx, cy, 9, 12.5, WOOD[3]);
  ring(g, cx, cy, 11.5, 12.5, WOOD[2]);
  const a0 = (f / 4) * ((Math.PI * 2) / 12);
  for (let k = 0; k < 12; k++) {
    const a = a0 + (k / 12) * Math.PI * 2;
    g.thick(cx + Math.cos(a) * 12.5, cy + Math.sin(a) * 12.5, cx + Math.cos(a) * 15, cy + Math.sin(a) * 15, 2, WOOD[4]);
  }
  for (let k = 0; k < 4; k++) {
    const a = a0 * 1 + (k / 4) * Math.PI * 2;
    g.thick(cx, cy, cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 2, WOOD[2]);
  }
  g.oval(cx, cy, 3, 3, IRON[1]); g.set(Math.round(cx) - 1, Math.round(cy) - 1, IRON[2]);
  g.outline(OUT);
  return g.rows();
}
// The grain chute: a boxed wooden chute down from the loft (its top under a beam in the wall), into a bin
// on two legs. `f` (0-2): grain pattering into the bin.
function chute(f) {
  const g = new Grid(16, 48);
  g.rect(0, 0, 16, 4, WOOD[1]); g.rect(0, 0, 16, 1, WOOD[3]);
  g.poly([[5, 4], [11, 4], [10, 32], [5, 32]], WOOD[2]);
  g.rect(5, 4, 1, 28, WOOD[3]); g.rect(9, 4, 1, 28, WOOD[1]);
  for (let y = 9; y < 32; y += 8) g.rect(5, y, 6, 1, IRON[1]);
  // The bin and its legs.
  g.rect(1, 33, 14, 10, WOOD[3]); g.rect(1, 33, 14, 1, WOOD[4]); g.rect(2, 34, 12, 3, STRAW[3]);
  for (let x = 2; x < 14; x += 3) g.set(x + (f % 2), 34, STRAW[2]);
  g.rect(1, 43, 2, 5, WOOD[1]); g.rect(13, 43, 2, 5, WOOD[1]);
  for (let k = 0; k < 2; k++) g.set(7 + ((f + k) % 3) - 1, 32 + k, STRAW[4]);
  g.outline(OUT);
  return g.rows();
}
// Sacks: cloth flour sacks tied at the neck, and straw rice bales (tied in three places).
function flourSack(g, x, y, s = 0) {
  // (draft, 13 Dec 2026, polish A) A cloth sack slumped full at the bottom and tied at the neck, lit from the
  // left, a fold or two, the mill's mark two faded stripes round the belly (it was a square blue patch under a pointed top,
  // so a row of them read as little huts with doors).
  const cx = x + 6;
  const h = 14;
  for (let j = 0; j < h; j++) {
    const t = j / (h - 1);
    const half = Math.round(t < 0.2 ? 1.5 + t * 6 : 3.6 + Math.sin(Math.min(1, (t - 0.2) / 0.65) * Math.PI * 0.5) * 2.6);
    for (let i = -half; i <= half; i++) {
      const lx = i / Math.max(1, half);
      let k = lx < -0.4 ? 3 : lx < 0.35 ? 2 : lx < 0.75 ? 1 : 0;
      if (t > 0.88) k = Math.max(0, k - 1);
      g.set(cx + i, y + j, SACK[k]);
    }
  }
  // The neck: cloth flared above a tie of rope.
  g.rect(cx - 2, y, 5, 1, SACK[3]); g.set(cx + 2, y, SACK[1]);
  g.rect(cx - 2, y + 3, 5, 1, ROPE[1]); g.set(cx + 2, y + 3, ROPE[0]); g.set(cx + 3, y + 4, ROPE[0]);
  // Folds.
  g.line(cx - 1, y + 5, cx - 3, y + 8, SACK[1]);
  g.line(cx + 2, y + 5, cx + 3, y + 9, SACK[0]);
  // The mill's mark: two faded indigo stripes woven round the belly, following its curve.
  for (const [row, dip] of [[8, 0], [10, 1]]) {
    for (let i = -5; i <= 5; i++) {
      const yy = y + row + (Math.abs(i) > 3 ? -dip : 0);
      if (g.get(cx + i, yy) && g.get(cx + i, yy) !== OUT) g.set(cx + i, yy, Math.abs(i) > 3 ? INDIGO[1] : INDIGO[2]);
    }
  }
  for (let i = 0; i < 3; i++) g.set(cx - 4 + Math.floor(roll(s + i) * 8), y + 6 + Math.floor(roll(s + i + 9) * 6), FLOUR[1]);
}
function riceBale(g, x, y) {
  // (draft, 13 Dec 2026, polish A) A straw bale lying on its side: rounded ends, straw running along it in
  // streaks, three rope ties that dip at the top and bottom as they go round (it was a flat ruled block).
  for (let j = 0; j < 8; j++) {
    const inset = j === 0 || j === 7 ? 2 : j === 1 || j === 6 ? 1 : 0;
    for (let i = inset; i < 16 - inset; i++) {
      let c = j < 2 ? STRAW[3] : j > 5 ? STRAW[1] : STRAW[2];
      if (roll(x * 7 + i * 3 + j * 17) < 0.22) c = j < 3 ? STRAW[4] : STRAW[1];
      if (i === inset && j > 0 && j < 7) c = STRAW[3];
      g.set(x + i, y + 1 + j, c);
    }
  }
  // Cut ends showing the stalks.
  for (const j of [2, 4, 6]) { g.set(x, y + j, STRAW[4]); g.set(x + 15, y + j, STRAW[1]); }
  for (const k of [3, 8, 12]) {
    for (let j = 0; j < 8; j++) {
      const inset = j === 0 || j === 7 ? 2 : j === 1 || j === 6 ? 1 : 0;
      if (x + k < x + inset || k >= 16 - inset) continue;
      g.set(x + k, y + 1 + j, j < 2 ? ROPE[2] : j > 5 ? ROPE[0] : ROPE[1]);
    }
  }
}
function sacksPile() {
  const g = new Grid(32, 22);
  riceBale(g, 0, 12); riceBale(g, 15, 12);
  flourSack(g, 2, 2, 1); flourSack(g, 16, 4, 5);
  g.outline(OUT);
  return g.rows();
}
function oneSack() {
  const g = new Grid(16, 16);
  flourSack(g, 1, 1, 9);
  g.outline(OUT);
  return g.rows();
}
function sacksStack() {
  const g = new Grid(32, 30);
  riceBale(g, 0, 20); riceBale(g, 16, 20); riceBale(g, 8, 11);
  flourSack(g, 1, 4, 3); flourSack(g, 18, 6, 7);
  g.outline(OUT);
  return g.rows();
}
function millSign() {
  const g = new Grid(48, 22);
  signBoard(g, 24, 5);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// MR KIP, asleep on his sacks, and the cat asleep on him
// =====================================================================
// An old hound in a big floury indigo work coat, lying on his back on a bed of rice bales with a flour sack
// for a pillow, his straw hat over his face (only the end of his nose out from under the brim), one long ear
// hanging down the pillow, his arms folded on his belly, white socks, one sandal on (the other's on the floor),
// his tail hanging over the edge. A ginger cat is curled up asleep on his belly. Kip, the cat and the bed are
// each outlined on their own, so they read apart.
// Poses: `kip` 'back' (on his back), 'roll' (halfway over), 'side' (rolled over, his back to you, the hat
// tipped over the back of his head); `breath` 0-1 (his belly up a pixel); `cat` 'curl', 'look' (head up,
// glaring), 'stand' (up, back arched), 'flop' (lying down again), 'belly' (on her back, paws in the air).
function over(dst, src) {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const c = src.get(x, y); if (c) dst.set(x, y, c); }
}
function catAt(pose, x, y) {
  const g = new Grid(56, 36);
  const stripes = (x0, x1, yy) => { for (let k = x0; k <= x1; k += 2) g.set(k, yy, GINGER[0]); };
  if (pose === 'curl' || pose === 'look') {
    // A loaf curled round, tail wrapped round the front, stripes on the back.
    g.oval(x, y, 6, 3, GINGER[1]);
    g.oval(x, y - 1, 5, 2, GINGER[2]);
    stripes(x - 3, x + 3, y - 2);
    g.line(x + 5, y + 2, x - 3, y + 3, GINGER[0]); g.set(x - 4, y + 2, GINGER[3]);
    if (pose === 'look') {
      g.oval(x - 6, y - 3, 3, 2, GINGER[2]);
      g.set(x - 8, y - 6, GINGER[1]); g.set(x - 8, y - 5, GINGER[2]); g.set(x - 4, y - 6, GINGER[1]); g.set(x - 4, y - 5, GINGER[2]);
    } else {
      g.oval(x - 5, y, 3, 2, GINGER[2]);
      g.set(x - 7, y - 2, GINGER[1]); g.set(x - 4, y - 2, GINGER[1]);
    }
  } else if (pose === 'stand') {
    g.oval(x, y - 3, 6, 2, GINGER[2]);
    stripes(x - 3, x + 3, y - 4);
    for (const k of [-4, -2, 2, 4]) g.rect(x + k, y - 1, 1, 4, GINGER[1]);
    g.oval(x - 7, y - 5, 2, 2, GINGER[2]); g.set(x - 8, y - 8, GINGER[1]); g.set(x - 6, y - 8, GINGER[1]);
    g.line(x + 6, y - 4, x + 8, y - 9, GINGER[1]);
  } else if (pose === 'flop') {
    g.oval(x, y, 7, 2, GINGER[2]); stripes(x - 4, x + 4, y - 1);
    g.oval(x + 7, y - 1, 2, 2, GINGER[2]); g.set(x + 8, y - 3, GINGER[1]); g.set(x + 6, y - 3, GINGER[1]);
    g.line(x - 7, y + 1, x - 10, y - 1, GINGER[1]);
  } else if (pose === 'belly') {
    // On her back, cream belly up, four paws bent in the air, head lolling at the end.
    g.oval(x, y, 6, 3, GINGER[1]);
    g.oval(x, y - 1, 4, 2, GINGER[3]);
    for (const k of [-5, -3, 3, 5]) { const out = k < 0 ? -1 : 1; g.line(x + k, y - 2, x + k + out, y - 5, GINGER[2]); g.set(x + k + out * 2, y - 6, GINGER[3]); }
    g.oval(x + 7, y, 2, 2, GINGER[2]); g.set(x + 8, y + 2, GINGER[1]); g.set(x + 9, y + 1, GINGER[1]);
    g.line(x - 6, y + 1, x - 9, y - 1, GINGER[1]); g.set(x - 9, y - 2, GINGER[0]);
  }
  g.outline(OUT);
  // Eyes after the outline: shut (a dark line), or open and glaring.
  if (pose === 'look') { g.set(x - 7, y - 3, '#d8e860'); g.set(x - 5, y - 3, '#d8e860'); g.set(x - 6, y - 2, '#c07070'); }
  else if (pose === 'curl') { g.set(x - 6, y, GINGER[0]); g.set(x - 4, y, GINGER[0]); }
  return g;
}
function kip({ kip: pose = 'back', breath = 0, cat = 'curl' } = {}) {
  const b = breath ? 1 : 0;
  // The bed: three rice bales, a flour sack for a pillow, flour about, the fallen sandal on the floor.
  const bed = new Grid(56, 36);
  riceBale(bed, 4, 26); riceBale(bed, 19, 27); riceBale(bed, 34, 26);
  flourSack(bed, 0, 17, 2);
  bed.rect(49, 34, 6, 2, WOOD[3]); bed.set(51, 34, RED[1]);
  bed.outline(OUT);
  for (let i = 0; i < 6; i++) bed.set(6 + Math.floor(roll(i + 70) * 40), 28 + Math.floor(roll(i + 80) * 4), FLOUR[1]);
  // Kip.
  const k = new Grid(56, 36);
  if (pose === 'back' || pose === 'roll') {
    const r = pose === 'roll' ? 1 : 0;
    // Legs: knees up a little, socks, one sandal.
    k.thick(37, 23, 43, 19 - r, 3, INDIGO[1]); k.thick(43, 19 - r, 48, 23, 3, INDIGO[1]);
    k.thick(36, 25, 45, 24, 3, INDIGO[0]);
    k.rect(47, 21, 4, 3, FLOUR[1]); k.rect(48, 24, 4, 1, WOOD[3]);
    k.rect(45, 23, 3, 3, FLOUR[0]);
    // The tail, over the edge of the bales.
    k.line(35, 26, 38, 30, HOUND[1]); k.set(38, 31, HOUND[2]);
    // The body: the coat over a round belly (up when he breathes in), a lighter front, the belt, flour.
    k.oval(27, 21 - b - r, 11, 5 + b, INDIGO[2]);
    k.oval(26, 19 - b - r, 9, 2, INDIGO[3]);
    k.rect(36, 18 - b, 2, 8 + b, '#6a4a2a');
    for (let i = 0; i < 6; i++) k.set(19 + Math.floor(roll(i + 90) * 15), 18 + Math.floor(roll(i + 95) * 6) - b, FLOUR[1]);
    // Arms folded on his belly, the paws together.
    k.rect(21, 18 - b - r, 10, 3, INDIGO[3]); k.rect(21, 20 - b - r, 10, 1, INDIGO[1]);
    k.rect(30, 18 - b - r, 3, 2, HOUND[2]); k.set(32, 18 - b - r, HOUND[3]);
    // The head on the pillow, the long ear hanging down it.
    k.oval(11, 21, 5, 3, HOUND[2]);
    k.oval(8, 25, 2, 4, HOUND[1]); k.set(8, 29, HOUND[0]);
    // The straw hat over his face: a cone lying on it, the brim, a red cord; his nose out from under the brim.
    k.poly([[3, 19], [19, 19], [12, 11 - b]], STRAW[2]);
    k.line(12, 11 - b, 6, 18, STRAW[3]); k.line(12, 12 - b, 14, 18, STRAW[1]);
    k.rect(2, 19, 19, 2, STRAW[1]); k.rect(2, 19, 19, 1, STRAW[3]);
    k.rect(7, 17, 9, 1, RED[1]);
    k.rect(0, 20, 2, 2, HOUND[2]); k.set(0, 20, '#2a1e1a');
  } else {
    // Rolled over, his back to you: knees drawn up, the soles of his socks; the coat's back with the mill's mark.
    k.thick(38, 24, 46, 21, 3, INDIGO[1]); k.thick(37, 26, 45, 26, 3, INDIGO[0]);
    k.rect(46, 20, 3, 3, FLOUR[1]); k.rect(45, 25, 3, 3, FLOUR[0]); k.set(48, 23, WOOD[3]);
    k.line(37, 22, 41, 30, HOUND[1]); k.set(41, 31, HOUND[2]);
    k.oval(27, 21 - b, 12, 6 + b, INDIGO[2]);
    k.oval(27, 17 - b, 10, 2, INDIGO[3]);
    k.rect(37, 17 - b, 2, 9 + b, '#6a4a2a');
    k.rect(25, 18 - b, 4, 4, FLOUR[1]); k.set(26, 17 - b, FLOUR[1]); k.set(27, 17 - b, FLOUR[1]);
    for (let i = 0; i < 6; i++) k.set(18 + Math.floor(roll(i + 100) * 17), 16 + Math.floor(roll(i + 105) * 9) - b, FLOUR[1]);
    // The back of his head on the pillow, an ear over it, the hat tipped over the back of his head.
    k.oval(11, 21, 5, 4, HOUND[1]);
    k.oval(13, 24, 2, 3, HOUND[0]);
    k.poly([[2, 18], [14, 15], [10, 10]], STRAW[2]); k.line(2, 18, 15, 15, STRAW[1]); k.line(3, 17, 10, 11, STRAW[3]);
    k.line(5, 16, 12, 14, RED[1]);
  }
  k.outline(OUT);
  over(bed, k);
  if (cat) {
    const at = pose === 'back' ? [26, 14 - b] : pose === 'roll' ? [25, 13 - b] : [29, 13 - b];
    over(bed, catAt(cat, at[0], at[1]));
  }
  return bed.rows();
}

// =====================================================================
// THE SCARECROW and its rope (the Kettle Badger's tightrope)
// =====================================================================
// A plain farm scarecrow on its pole: a straw hat, a face drawn on a sack, a patched blue coat on a crossbar,
// straw sticking out of the sleeves; from its right arm a rope runs, sagging, to a bamboo pole at the far end
// with a bundle of rags tied on it to flap. Both stand in stone footings.
const ROPE_FROM = [21, 20];
const ROPE_TO = [76, 18];
const ROPE_SAG = 4;
// Where the rope is at pixel column `i` of the sprite (its y, in the sprite's pixels from the top): for
// putting the Kettle Badger's feet on it. The sprite is 80 x 52; its bottom row is the ground.
export function ropeAt(i) {
  const k = Math.max(0, Math.min(1, (i - ROPE_FROM[0]) / (ROPE_TO[0] - ROPE_FROM[0])));
  return Math.round(ROPE_FROM[1] + (ROPE_TO[1] - ROPE_FROM[1]) * k + Math.sin(k * Math.PI) * ROPE_SAG);
}
export const PDS_ROPE = { from: ROPE_FROM, to: ROPE_TO, sag: ROPE_SAG, width: 80, height: 52 };
function scarecrowFigure(g, x) {
  // The pole and crossbar.
  post(g, x - 1, 8, 49, 3, WOOD);
  footing(g, x - 3, 49, 7);
  g.rect(x - 11, 17, 23, 2, WOOD[2]); g.rect(x - 11, 17, 23, 1, WOOD[3]);
  // The coat: patched indigo, hanging off the crossbar, straw out of the sleeves and the hem.
  g.poly([[x - 6, 16], [x + 6, 16], [x + 7, 34], [x - 7, 34]], INDIGO[2]);
  g.rect(x - 11, 16, 7, 5, INDIGO[2]); g.rect(x + 5, 16, 7, 5, INDIGO[2]);
  g.rect(x - 4, 22, 4, 4, RED[2]); g.rect(x + 2, 27, 3, 3, STRAW[3]);
  g.rect(x - 7, 25, 14, 2, ROPE[1]);
  for (const sx of [x - 13, x + 12]) { g.set(sx, 17, STRAW[3]); g.set(sx, 19, STRAW[2]); g.set(sx + (sx < x ? -1 : 1), 18, STRAW[3]); }
  for (let k = -6; k <= 6; k += 2) g.rect(x + k, 34, 1, 2 + (k % 4 === 0 ? 1 : 0), STRAW[2 + (k % 3 === 0 ? 1 : 0)]);
  // The head: a sack, a simple drawn face, a wide straw hat.
  g.oval(x, 11, 5, 5, SACK[2]);
  g.set(x - 2, 10, '#2a2426'); g.set(x + 2, 10, '#2a2426'); g.rect(x - 2, 13, 5, 1, '#2a2426');
  g.rect(x - 1, 16, 3, 1, ROPE[0]);
  g.rect(x - 9, 7, 19, 2, STRAW[2]); g.rect(x - 9, 7, 19, 1, STRAW[3]);
  g.oval(x, 5, 5, 3, STRAW[2]); g.rect(x - 5, 6, 11, 1, RED[1]);
}
function scarecrowRope() {
  const g = new Grid(80, 52);
  scarecrowFigure(g, 10);
  // The far pole with its rag bundle.
  pole(g, 76, 10, 49, 3);
  footing(g, 74, 49, 6);
  g.rect(74, 22, 6, 5, RED[2]); g.rect(73, 26, 3, 4, FLOUR[0]); g.set(78, 27, RED[1]);
  // The rope, knotted at the arm and round the pole.
  for (let i = ROPE_FROM[0]; i <= ROPE_TO[0]; i++) {
    const y = ropeAt(i);
    g.set(i, y, ROPE[1]);
    if (i % 3 === 0) g.set(i, y, ROPE[2]);
  }
  g.rect(ROPE_FROM[0] - 1, ROPE_FROM[1] - 1, 2, 2, ROPE[0]);
  g.rect(ROPE_TO[0] - 1, ROPE_TO[1] - 1, 4, 2, ROPE[0]);
  g.outline(OUT);
  return g.rows();
}
function scarecrowAlone() {
  const g = new Grid(28, 52);
  scarecrowFigure(g, 14);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE KNOCKERS (bamboo water-knockers) and their tune stones
// =====================================================================
// A bamboo spout on a crossed bamboo stand drips into a length of bamboo that pivots on a pin between two
// short posts; when it fills it tips, pours into the stone basin under it, swings back, and its tail knocks
// on a stone: CLACK. `state`: 'rest' (open end up, tail on the stone), 'fill1'..'fill3' (water rising in
// it), 'level', 'tip' (pouring), 'back' (swinging back), 'clack' (tail just down on the stone, a knock),
// 'press' (pressed down by hand, the tail held on the stone). `dry`: no water coming from the spout.
const PIVOT = [17, 18];
function knocker(state, { dry = false, drop = 0 } = {}) {
  const g = new Grid(32, 32);
  // The stone basin (under the open end) and the knocking stone (under the tail).
  g.oval(8, 27, 7, 3, STONE[1]); g.oval(8, 26, 6, 2, STONE[3]); g.oval(8, 26, 4, 1, WATER[1]);
  g.set(6, 26, WATER[2]);
  g.oval(27, 28, 4, 3, STONE[2]); g.oval(27, 27, 3, 2, STONE[3]); g.set(26, 26, STONE[4]);
  g.rect(3, 29, 2, 1, MOSS[1]); g.set(30, 30, MOSS[0]);
  // The spout's stand: two crossed bamboo sticks, the spout lying in the cross.
  g.line(1, 30, 5, 6, BAMBOO[1]); g.line(6, 30, 2, 6, BAMBOO[1]);
  g.rect(0, 7, 9, 2, BAMBOO[2]); g.rect(0, 7, 9, 1, BAMBOO[3]); g.set(8, 8, BAMBOO[0]);
  // The two short posts and the pin.
  post(g, 14, PIVOT[1] - 2, 31, 2, WOOD); post(g, 19, PIVOT[1] - 2, 31, 2, WOOD);
  // The bamboo, at its angle.
  const ang = { rest: -0.42, fill1: -0.42, fill2: -0.4, fill3: -0.36, level: -0.05, tip: 0.5, back: -0.2, clack: -0.46, press: -0.46 }[state] ?? -0.42;
  const L = 11;
  const R = 10;
  const ox = PIVOT[0];
  const oy = PIVOT[1];
  // Left end (open, under the spout) goes up as the angle goes negative.
  const lx = ox - Math.cos(ang) * L;
  const ly = oy + Math.sin(ang) * L;
  const rx = ox + Math.cos(ang) * R;
  const ry = oy - Math.sin(ang) * R;
  g.thick(lx, ly, rx, ry, 3, BAMBOO[1]);
  g.line(lx, ly - 1, rx, ry - 1, BAMBOO[3]);
  // Its nodes.
  for (const k of [0.35, 0.7]) g.set(Math.round(lx + (rx - lx) * k), Math.round(ly + (ry - ly) * k), BAMBOO[0]);
  // The open end, cut on the slant: pale inside, water in it as it fills.
  const fill = { fill1: 1, fill2: 2, fill3: 3, level: 3, rest: 0, back: 0, clack: 0, press: 0, tip: 0 }[state] ?? 0;
  g.set(Math.round(lx), Math.round(ly) - 1, BAMBOO[3]);
  g.set(Math.round(lx) - 1, Math.round(ly), '#f4f0d8');
  if (fill) g.set(Math.round(lx), Math.round(ly), WATER[fill > 2 ? 3 : 2]);
  // The tail's end, closed.
  g.set(Math.round(rx) + 1, Math.round(ry), BAMBOO[0]);
  // The pin through the posts.
  g.rect(14, oy, 7, 1, IRON[1]); g.set(ox, oy, IRON[2]);
  // Water from the spout: a drip, falling into the open end.
  if (!dry) {
    g.set(9, 9, WATER[2]);
    if (state !== 'tip' && state !== 'level') g.set(Math.round(lx), Math.min(Math.round(ly) - 2, 10 + drop * 2), WATER[2 + (drop % 2)]);
  }
  // Pouring out.
  if (state === 'tip') { for (let y = Math.round(ly) + 1; y < 26; y++) g.set(Math.round(lx) + (y % 2), y, WATER[y % 3 === 0 ? 3 : 2]); g.set(5, 24, WATER[3]); g.set(11, 24, WATER[3]); }
  if (state === 'level') g.set(Math.round(lx) - 1, Math.round(ly) + 1, WATER[2]);
  g.outline(OUT);
  // The knock: a few white strokes off the stone (after the outline, so they read as light, not things).
  if (state === 'clack' || state === 'press') {
    const k = state === 'clack' ? '#ffffff' : '#fff4c0';
    g.set(24, 23, k); g.set(23, 22, k); g.set(29, 23, k); g.set(30, 22, k); g.set(27, 21, k); g.set(27, 20, k);
  }
  return g.rows();
}

// The tune stone: an upright slab of rough granite in a bed of moss, a smooth face cut in it, and the tune
// carved down the face: a long bar for a long knock, a short one for a short, read from the top down.
export const TUNE_MARKS = { x: 8, y0: 9, step: 4, long: 9, short: 3, max: 6, width: 16, height: 36 };
const MARK_DARK = '#4e4a44';
const MARK_LIT = [GOLD[1], GOLD[2], GOLD[3]];
const MARK_WRONG = ['#7a3a2a', '#b06a4a'];
function tuneStone(pattern = '', lit = 0, { wrong = false } = {}) {
  const g = new Grid(16, 36);
  // The slab, a little uneven, darker down its right side, moss at its foot.
  g.poly([[2, 4], [5, 1], [11, 1], [14, 4], [14, 33], [2, 33]], STONE[2]);
  g.rect(11, 3, 3, 30, STONE[1]);
  g.rect(3, 2, 7, 1, STONE[4]);
  g.rect(4, 6, 8, 24, STONE[3]);
  g.rect(4, 6, 8, 1, STONE[1]);
  g.rect(2, 32, 13, 2, MOSS[0]); g.set(3, 31, MOSS[1]); g.set(12, 31, MOSS[2]);
  g.rect(1, 34, 15, 2, STONE[1]);
  g.outline(OUT);
  // The marks (after the outline: they're cut into the face).
  const M = TUNE_MARKS;
  [...pattern.toUpperCase()].slice(0, M.max).forEach((ch, k) => {
    const len = ch === 'L' ? M.long : M.short;
    const x = Math.round(M.x - len / 2);
    const y = M.y0 + k * M.step;
    const on = wrong || k < lit;
    const col = wrong ? MARK_WRONG : MARK_LIT;
    g.rect(x, y, len, 2, on ? col[1] : MARK_DARK);
    g.rect(x, y + 1, len, 1, on ? col[0] : STONE[1]);
    if (on && !wrong) { g.set(x, y, MARK_LIT[2]); g.set(x + len, y, MARK_LIT[2]); g.set(x - 1, y + 1, MARK_LIT[1]); }
  });
  return g.rows();
}
export const tuneStoneRows = (pattern, lit = 0, opts = {}) => tuneStone(pattern, lit, opts);
// Draw the marks straight onto a canvas over a blank stone (its top-left at x, y on the screen).
export function drawTuneMarks(ctx, x, y, pattern, lit = 0, { wrong = false } = {}) {
  const M = TUNE_MARKS;
  [...pattern.toUpperCase()].slice(0, M.max).forEach((ch, k) => {
    const len = ch === 'L' ? M.long : M.short;
    const mx = x + Math.round(M.x - len / 2);
    const my = y + M.y0 + k * M.step;
    const on = wrong || k < lit;
    ctx.fillStyle = on ? (wrong ? MARK_WRONG[1] : MARK_LIT[1]) : MARK_DARK;
    ctx.fillRect(mx, my, len, 2);
    ctx.fillStyle = on ? (wrong ? MARK_WRONG[0] : MARK_LIT[0]) : STONE[1];
    ctx.fillRect(mx, my + 1, len, 1);
  });
}
const TUNES = ['LSS', 'SLS', 'LLS', 'SSL', 'LSL', 'SLL', 'LSLS', 'SSLL', 'LLSS', 'SLSL'];

// =====================================================================
// CHANNELS: a stone channel head, sluice gates, running water
// =====================================================================
// A channel head: a carved granite block set into a terrace face, water gushing from its lip into the
// channel below. `f` (0-2).
function channelHead(f) {
  const g = new Grid(16, 26);
  g.rect(1, 2, 14, 14, STONE[2]); g.rect(1, 2, 14, 2, STONE[3]); g.rect(1, 2, 14, 1, STONE[4]);
  g.rect(13, 4, 2, 12, STONE[1]);
  g.rect(4, 12, 8, 3, STONE[3]); g.rect(5, 13, 6, 2, WATER[1]);
  g.set(3, 7, MOSS[1]); g.set(4, 6, MOSS[0]); g.set(12, 8, MOSS[0]);
  g.outline(OUT);
  // The water falling (after the outline: a sheet, not an object).
  for (let y = 15; y < 26; y++) {
    g.rect(5, y, 6, 1, WATER[1]);
    g.set(5 + ((y + f) % 5), y, WATER[3]);
    g.set(6 + ((y * 3 + f) % 4), y, WATER[2]);
  }
  g.rect(3, 23, 10, 1, WATER[3]); g.set(2 + f, 22, WATER[3]); g.set(12 - f, 22, WATER[3]);
  return g.rows();
}
// A sluice gate in the valley's way (the same shape as Hushwood's, so it can stand in for it): two granite
// posts with slots, a cedar beam across them with a little winch, and a board of planks let down between
// them. Open, the board hangs up under the beam and the channel below shows through.
function sluice(open) {
  const g = new Grid(16, 24);
  for (const x of [0, 13]) { g.rect(x, 2, 3, 22, STONE[2]); g.rect(x, 2, 1, 22, STONE[3]); g.rect(x + 2, 2, 1, 22, STONE[1]); g.rect(x, 1, 3, 1, STONE[4]); }
  g.rect(0, 3, 16, 3, CEDAR[2]); g.rect(0, 3, 16, 1, CEDAR[3]); g.rect(0, 5, 16, 1, CEDAR[0]);
  // The winch: a drum on the beam and its handle.
  g.rect(6, 0, 4, 3, WOOD[3]); g.rect(6, 0, 4, 1, WOOD[4]); g.set(10, 1, IRON[1]); g.set(11, 0, IRON[1]);
  const top = open ? 6 : 12;
  const bottom = open ? 13 : 24;
  g.rect(7, 2, 2, top - 2, ROPE[1]);
  g.rect(3, top, 10, bottom - top, CEDAR[2]);
  for (let y = top + 3; y < bottom; y += 4) g.rect(3, y, 10, 1, CEDAR[1]);
  g.rect(3, top, 10, 1, CEDAR[3]);
  g.rect(4, top + 1, 1, bottom - top - 1, IRON[1]); g.rect(11, top + 1, 1, bottom - top - 1, IRON[1]);
  if (!open) { g.rect(3, 22, 10, 2, WATER[1]); g.set(5, 22, WATER[3]); g.set(9, 23, WATER[2]); }
  g.outline(OUT);
  return g.rows();
}
// Running water to lay over a dry channel (`y`) while it's wet (a prop with `wet: [...]`): across the
// screen, or down it. 16 x 16, `f` (0-2), with the kerbs left alone (3 px each side clear).
function flow(across, f) {
  const g = new Grid(16, 16);
  for (let a = 0; a < 16; a++) {
    for (let b = 3; b < 13; b++) {
      const s = (a + f * 2 + ((b * 7) % 5)) % 8;
      const col = s < 1 ? WATER[3] : s < 3 ? WATER[2] : b === 3 ? WATER[0] : WATER[1];
      if (across) g.set(a, b, col); else g.set(b, a, col);
    }
  }
  return g.rows();
}

// =====================================================================
// LIFE: frogs and a heron
// =====================================================================
// A paddy frog, sitting: `f` 0 still, 1 blink, 2 throat out (a croak), 3 still.
function frog(f) {
  const g = new Grid(12, 10);
  g.oval(6, 6, 5, 3, GREEN[2]);
  g.oval(6, 5, 4, 2, GREEN[3]);
  g.oval(3, 3, 1, 1, GREEN[2]); g.oval(9, 3, 1, 1, GREEN[2]);
  g.rect(1, 8, 3, 1, GREEN[1]); g.rect(8, 8, 3, 1, GREEN[1]);
  g.set(5, 6, GREEN[1]); g.set(7, 5, GREEN[1]);
  g.outline(OUT);
  if (f !== 1) { g.set(3, 3, '#1a1614'); g.set(9, 3, '#1a1614'); g.set(3, 2, '#f8e878'); g.set(9, 2, '#f8e878'); }
  else { g.set(3, 3, GREEN[1]); g.set(9, 3, GREEN[1]); }
  if (f === 2) { g.oval(6, 8, 2, 1, '#f4f0d8'); g.set(6, 8, '#ffffff'); }
  return g.rows();
}
// A grey heron standing in a paddy on its long legs: `f` 0 still, 1 blink, 2 neck up, 3 neck out
// (looking), 4 strike (the bill in the water, a splash), 5 back up with a little fish.
function heron(f) {
  const g = new Grid(26, 36);
  // Ripples round its feet.
  g.oval(10, 34, 6, 1, WATER[2]); g.oval(10, 34, 4, 1, null);
  // Legs.
  g.rect(9, 22, 1, 12, STRAW[1]); g.rect(11, 22, 1, 12, STRAW[1]);
  // Body: grey back, paler breast, dark flight feathers at the tail.
  g.oval(11, 18, 6, 5, HERON[1]);
  g.oval(9, 18, 4, 4, HERON[3]);
  g.rect(14, 18, 4, 3, HERON[0]); g.set(18, 20, HERON[0]);
  // Neck and head by pose.
  const strike = f === 4;
  const out = f === 3 || f === 5;
  const up = f === 2;
  const hx = strike ? 3 : out ? 2 : 6;
  const hy = strike ? 30 : out ? 11 : up ? 3 : 7;
  if (strike) { g.thick(8, 15, 5, 22, 2, HERON[4]); g.thick(5, 22, hx + 1, hy - 3, 2, HERON[4]); }
  else if (out) { g.thick(8, 15, 5, 12, 2, HERON[4]); }
  else { g.thick(8, 15, 6, 11, 2, HERON[4]); g.thick(6, 11, hx, hy + 2, 2, HERON[4]); }
  g.oval(hx, hy, 2, 2, HERON[4]);
  g.rect(hx - 1, hy - 2, 3, 1, '#1a1614'); g.line(hx + 1, hy - 2, hx + 5, hy - 3, '#1a1614');
  // The bill, long and yellow.
  if (strike) g.line(hx - 1, hy + 1, hx - 1, hy + 4, '#e0b040');
  else g.line(hx - 2, hy, hx - 7, hy + 1, '#e0b040');
  if (f === 5) { g.rect(hx - 8, hy, 3, 1, '#c8d4dc'); g.set(hx - 9, hy - 1, '#c8d4dc'); }
  // Streaks down the breast.
  g.set(8, 17, HERON[2]); g.set(8, 19, HERON[2]); g.set(9, 21, HERON[2]);
  g.outline(OUT);
  if (f !== 1 && !strike) g.set(hx, hy, '#f0d040');
  if (strike) { g.set(hx - 3, 32, WATER[3]); g.set(hx + 2, 32, WATER[3]); g.set(hx, 31, WATER[3]); }
  return g.rows();
}

// =====================================================================
// THE PAPER YARD (the umbrella-makers' old drying yard)
// =====================================================================
// A long drying rack: bamboo poles on two posts in stone footings, old paper sheets hung over the poles,
// some faded yellow, some torn, one mended with a square of newer paper, petals stuck to them.
function paperRack() {
  const g = new Grid(48, 40);
  for (const x of [2, 44]) { post(g, x, 4, 37, 3, WOOD); footing(g, x - 1, 37, 5); }
  g.rect(1, 5, 47, 2, BAMBOO[2]); g.rect(1, 5, 47, 1, BAMBOO[3]);
  g.rect(1, 18, 47, 2, BAMBOO[1]); g.rect(1, 18, 47, 1, BAMBOO[3]);
  const sheet = (x, y, w, h, col, { torn = false, patch = false } = {}) => {
    g.rect(x, y, w, h, col[1]); g.rect(x, y, w, 1, col[2]); g.rect(x + w - 1, y, 1, h, col[0]);
    for (let k = 0; k < 3; k++) g.set(x + 1 + Math.floor(roll(x * 7 + k) * (w - 2)), y + 2 + Math.floor(roll(y + k * 5 + x) * (h - 3)), col[0]);
    if (torn) { g.set(x + w - 2, y + h - 1, null); g.set(x + w - 3, y + h - 1, null); g.set(x + w - 2, y + h - 2, null); }
    if (patch) { g.rect(x + 2, y + 3, 3, 3, PAPER[3]); g.set(x + 2, y + 3, PAPER[2]); }
  };
  sheet(6, 7, 8, 10, OLDPAPER, { patch: true });
  sheet(15, 7, 8, 9, PAPER);
  sheet(25, 7, 7, 10, OLDPAPER, { torn: true });
  sheet(34, 7, 8, 8, PAPER);
  sheet(8, 20, 9, 10, PAPER, { torn: true });
  sheet(19, 20, 7, 9, OLDPAPER);
  sheet(28, 20, 9, 11, OLDPAPER, { patch: true });
  // One sheet blown off, lying at the foot, a stone on it.
  g.rect(16, 36, 8, 2, PAPER[1]); g.rect(16, 36, 8, 1, PAPER[2]); g.oval(20, 36, 2, 1, STONE[2]);
  petalsOn(g, 4, 44, 31, 2);
  g.outline(OUT);
  return g.rows();
}
// Drying boards: paper pasted on wide boards, leant on a trestle in the sun; one sheet peeling off.
function dryingBoards() {
  const g = new Grid(32, 36);
  // The trestle.
  g.line(4, 35, 8, 8, WOOD[2]); g.line(28, 35, 24, 8, WOOD[2]); g.rect(6, 8, 21, 2, WOOD[3]);
  // Two boards leaning, paper on them.
  for (const [x, off] of [[3, 0], [16, 2]]) {
    g.poly([[x + 2, 6 + off], [x + 13, 6 + off], [x + 14, 33], [x, 33]], WOOD[3]);
    g.poly([[x + 3, 8 + off], [x + 12, 8 + off], [x + 12, 31], [x + 2, 31]], off ? OLDPAPER[1] : PAPER[2]);
    g.rect(x + 3, 8 + off, 9, 1, PAPER[3]);
  }
  // The peeling corner.
  g.poly([[27, 10], [30, 9], [29, 15]], PAPER[3]); g.set(28, 11, PAPER[1]);
  petalsOn(g, 2, 30, 41, 3);
  g.outline(OUT);
  return g.rows();
}
// The drying shed, fallen in: one corner post still up, the others snapped, the roof boards down at a slant
// into the shed, old drying frames and a bundle of umbrella ribs sticking out from under, moss on the boards,
// petals over everything.
function collapsedShed() {
  const g = new Grid(64, 44);
  // The floor and what's on it.
  g.rect(2, 36, 60, 7, WOOD[1]); g.rect(2, 36, 60, 1, WOOD[2]);
  // Snapped posts.
  post(g, 3, 22, 40, 3, WOOD); g.line(3, 22, 6, 20, WOOD[4]);
  post(g, 57, 6, 40, 4, WOOD); footing(g, 56, 40, 6);
  post(g, 30, 30, 40, 3, WOOD);
  // A frame and the ribs sticking out from under the roof.
  g.rect(10, 24, 14, 14, WOOD[2]); g.rect(12, 26, 10, 10, OLDPAPER[0]); g.line(12, 26, 22, 36, WOOD[1]);
  for (let k = 0; k < 6; k++) g.line(36 + k * 2, 38, 30 + k * 3, 22, BAMBOO[2]);
  g.rect(32, 30, 12, 2, ROPE[0]);
  // The roof, come down from the standing post to the ground on the left, boards and moss.
  g.poly([[0, 34], [6, 38], [60, 10], [58, 4]], CEDAR[1]);
  for (let k = 0; k < 9; k++) g.line(2 + k * 6, 35 - k * 3.4, 6 + k * 6, 37 - k * 3.4, CEDAR[0]);
  g.line(0, 34, 58, 4, CEDAR[3]);
  for (let k = 0; k < 10; k++) { const x = 6 + Math.floor(roll(k + 120) * 50); g.set(x, Math.round(34 - (x / 58) * 30), MOSS[1]); g.set(x + 1, Math.round(35 - (x / 58) * 30), MOSS[0]); }
  // A board fallen loose against the post.
  g.line(48, 40, 54, 18, CEDAR[2]); g.line(49, 40, 55, 18, CEDAR[3]);
  // Weeds through the floor.
  for (const x of [8, 26, 44]) { g.line(x, 42, x - 1, 37, GREEN[2]); g.set(x + 1, 38, GREEN[3]); }
  petalsOn(g, 0, 64, 51, 2);
  g.outline(OUT);
  return g.rows();
}
// The child's paper umbrella: small, very old, its oiled paper gone brown, mended over and over with
// patches of other papers (white, indigo, yellow), two ribs splinted with thread, a tear stitched shut.
// It lies open on its side, propped on its handle. Somebody kept mending it for a long time.
function childUmbrella() {
  const g = new Grid(20, 16);
  // The handle and shaft.
  g.line(16, 15, 9, 8, WOOD[2]); g.set(17, 15, WOOD[1]);
  // The canopy, seen from the side, tipped: a fan of panels.
  g.poly([[1, 9], [4, 3], [10, 1], [15, 3], [12, 12], [5, 13]], '#b88a5a');
  for (let k = 0; k < 6; k++) g.line(9, 8, 1 + k * 3, k < 3 ? 9 - k * 3 : 2 + k, '#8a6a3e');
  // Patches.
  g.rect(5, 4, 3, 3, PAPER[3]); g.set(5, 4, PAPER[2]);
  g.rect(10, 4, 3, 2, INDIGO[3]);
  g.rect(4, 9, 3, 2, '#e8d070');
  g.rect(11, 9, 2, 2, PAPER[2]);
  // Thread wraps on two ribs, and the stitched tear.
  g.set(7, 7, RED[2]); g.set(6, 7, RED[2]); g.set(12, 7, RED[2]);
  g.line(8, 10, 10, 12, '#5a3a2a'); g.set(8, 11, PAPER[3]); g.set(9, 12, PAPER[3]);
  // The top knob.
  g.rect(9, 7, 2, 2, WOOD[3]);
  g.outline(OUT);
  return g.rows();
}
// Old paper sheets lying in the grass, weighted down with stones.
function paperSheets() {
  const g = new Grid(32, 12);
  g.rect(2, 4, 10, 6, OLDPAPER[1]); g.rect(2, 4, 10, 1, OLDPAPER[2]);
  g.rect(15, 2, 9, 7, PAPER[1]); g.rect(15, 2, 9, 1, PAPER[2]);
  g.rect(24, 6, 6, 5, OLDPAPER[0]);
  g.oval(7, 6, 2, 1, STONE[2]); g.oval(19, 5, 2, 1, STONE[1]); g.set(18, 4, STONE[3]);
  g.set(4, 8, PETAL[0]); g.set(21, 7, PETAL[1]); g.set(26, 8, PETAL[3]);
  return g.rows();
}

// Nothing to see: collision behind the mill.
const BODY = ['................'];

const KNOCK = (s, o) => knocker(s, o);
export const PDS_PROP_SPRITES = {
  pds_mill: mill(),
  pds_mill_wheel: millWheel(0),
  pds_millstones: millstones(0),
  pds_mill_gear: millGear(0),
  pds_chute: chute(0),
  pds_sacks_pile: sacksPile(),
  pds_sack: oneSack(),
  pds_sacks_stack: sacksStack(),
  pds_sign_kip: millSign(),
  pds_kip_asleep: kip({ kip: 'back' }),
  pds_kip_turned: kip({ kip: 'side', cat: 'belly' }),
  pds_kip_glare: kip({ kip: 'back', cat: 'look' }),
  // Rolled over, and the cat's head up, eyes open (Z on his pocket after he's turned, ps_mill).
  pds_kip_turned_glare: kip({ kip: 'side', cat: 'look' }),
  pds_scarecrow_rope: scarecrowRope(),
  pds_scarecrow: scarecrowAlone(),
  pds_knocker: KNOCK('rest'),
  pds_knocker_dry: KNOCK('rest', { dry: true }),
  pds_knocker_full: KNOCK('fill3'),
  pds_knocker_tipped: KNOCK('tip'),
  pds_knocker_clack: KNOCK('clack'),
  pds_tune_stone: tuneStone(''),
  pds_channel_head: channelHead(0),
  pds_sluice: sluice(false),
  pds_sluice_open: sluice(true),
  pds_flow_across: flow(true, 0),
  pds_flow_down: flow(false, 0),
  pds_frog: frog(0),
  pds_heron: heron(0),
  pds_paper_rack: paperRack(),
  pds_drying_boards: dryingBoards(),
  pds_shed_fallen: collapsedShed(),
  pds_child_umbrella: childUmbrella(),
  pds_paper_sheets: paperSheets(),
  pds_body_5: BODY,
  pds_body_3: BODY,
};
for (const t of TUNES) {
  PDS_PROP_SPRITES[`pds_tune_stone_${t.toLowerCase()}`] = tuneStone(t, 0);
  PDS_PROP_SPRITES[`pds_tune_stone_${t.toLowerCase()}_lit`] = tuneStone(t, t.length);
}
// (Built once here so every colour the stones can show has its character before props.js reads the palette.)
tuneStone('LS', 1, { wrong: true });

// --- Animations (named after the export: PDS_MILL_WHEEL_SPRITES is 'pds_mill_wheel') ---
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
export const PDS_MILL_WHEEL_SPRITES = frames([0, 1, 2, 3].map(millWheel));
export const PDS_MILLSTONES_SPRITES = frames([0, 1, 2, 3].map(millstones));
export const PDS_MILL_GEAR_SPRITES = frames([0, 1, 2, 3].map(millGear));
export const PDS_CHUTE_SPRITES = frames([0, 1, 2].map(chute));
// Mr Kip breathing (on his back, the cat on him), and turning over (play once: 7 frames), and breathing
// again once he's turned (the cat on her back on his hip), and the cat glaring (Z on him for the sweet).
export const PDS_KIP_ASLEEP_SPRITES = frames([0, 0, 1, 1, 1, 0].map((b) => kip({ kip: 'back', breath: b })));
export const PDS_KIP_TURN_SPRITES = frames([
  kip({ kip: 'back', cat: 'look' }), kip({ kip: 'roll', cat: 'stand' }), kip({ kip: 'roll', cat: 'stand', breath: 1 }),
  kip({ kip: 'side', cat: 'stand' }), kip({ kip: 'side', cat: 'flop' }), kip({ kip: 'side', cat: 'belly' }), kip({ kip: 'side', cat: 'belly', breath: 1 }),
]);
export const PDS_KIP_TURNED_SPRITES = frames([0, 0, 1, 1, 1, 0].map((b) => kip({ kip: 'side', cat: 'belly', breath: b })));
export const PDS_KIP_GLARE_SPRITES = frames([kip({ kip: 'back', cat: 'look' }), kip({ kip: 'back', cat: 'look', breath: 1 })]);
// The knocker's idle cycle (fill, fill, fill, full, tip, pour, swing back, CLACK, rest), filling alone, the tip
// (play once), and a knock by hand (play once; hold the middle frame for a long knock).
export const PDS_KNOCKER_SPRITES = frames([
  KNOCK('rest', { drop: 0 }), KNOCK('rest', { drop: 2 }), KNOCK('fill1', { drop: 1 }), KNOCK('fill1', { drop: 3 }),
  KNOCK('fill2', { drop: 0 }), KNOCK('fill2', { drop: 2 }), KNOCK('fill3', { drop: 1 }), KNOCK('fill3', { drop: 3 }),
  KNOCK('level'), KNOCK('tip'), KNOCK('tip'), KNOCK('back'), KNOCK('clack'), KNOCK('rest', { drop: 1 }),
]);
export const PDS_KNOCKER_FILL_SPRITES = frames([KNOCK('fill1', { drop: 1 }), KNOCK('fill2', { drop: 2 }), KNOCK('fill2', { drop: 3 }), KNOCK('fill3', { drop: 0 })]);
export const PDS_KNOCKER_TIP_SPRITES = frames([KNOCK('level'), KNOCK('tip'), KNOCK('tip'), KNOCK('back'), KNOCK('clack'), KNOCK('rest')]);
export const PDS_KNOCKER_KNOCK_SPRITES = frames([KNOCK('back'), KNOCK('press'), KNOCK('rest')]);
export const PDS_CHANNEL_HEAD_SPRITES = frames([0, 1, 2].map(channelHead));
export const PDS_FLOW_ACROSS_SPRITES = frames([0, 1, 2, 3].map((f) => flow(true, f)));
export const PDS_FLOW_DOWN_SPRITES = frames([0, 1, 2, 3].map((f) => flow(false, f)));
// The frog sits, blinks, croaks; the heron stands, blinks, looks, strikes and comes up with a fish.
export const PDS_FROG_SPRITES = frames([0, 0, 0, 1, 0, 0, 2, 2, 0, 0].map(frog));
export const PDS_HERON_SPRITES = frames([0, 0, 0, 1, 0, 0, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 0, 0].map(heron));

export const PDS_FOOTPRINTS = {
  pds_mill: 5, pds_body_5: 5, pds_body_3: 3, pds_mill_wheel: 3,
  pds_millstones: 3, pds_mill_gear: 2, pds_sacks_pile: 2, pds_sacks_stack: 2, pds_sign_kip: 3, pds_kip_asleep: 3,
  pds_kip_turned: 3, pds_kip_glare: 3, pds_kip_turned_glare: 3,
  pds_scarecrow_rope: 5, pds_scarecrow: 2, pds_knocker: 2, pds_knocker_dry: 2, pds_knocker_full: 2, pds_knocker_tipped: 2,
  pds_knocker_clack: 2, pds_heron: 2, pds_paper_rack: 3, pds_drying_boards: 2, pds_shed_fallen: 4, pds_paper_sheets: 2,
};
