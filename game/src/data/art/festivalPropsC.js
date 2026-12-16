// Props for WHITEWALL'S FESTIVAL NIGHT, batch C (chapter 7, area 12: fn_7 games row west, fn_8 the shooting alley,
// fn_9 the drum yard). Drawn like festivalProps.js (ashProps.js's Grid painter, 16 pixels to a tile, standing on the
// bottom edge and centred over the footprint), with their own colour characters (U+1B00 to U+1BFF, FNC_PALETTE,
// merged into PROP_PALETTE in props.js; no other art file uses them). Every id starts `fnc_`. (draft, 14 Dec 2026)
//
// Placing them (footprints in FNC_FOOTPRINTS; standing things are solid unless it says decor):
// - `fnc_mask_table` (3; animation): the mask-maker's second table, sixteen masks face down in four rows, fidgeting,
//   and a sand timer. `fnc_top_barrel` (2; animation): the old akita's barrel, its domed head painted with a ring,
//   two tops going round on it.
// - `fnc_gallery` (8; animation): the cork-gun gallery, a striped back cloth, three shelves of tin cups, a fox, two
//   wishing dolls and the bell on its bracket (block the tiles behind it with `mtp_body_4` bodies), and
//   `fnc_gallery_counter` (8): the long high counter, two rows in front of it, cork guns on it (the stallholder walks
//   the row between). `fnc_shut_stall` (3): the stall next door,
//   shutter down, a board: BACK NEXT YEAR. `fnc_canvas` (4; walk under it like a streamer line: `walkable: true,
//   solidSides: 5`): striped canvas sagging between two poles, the alley's roof.
// - `fnc_sawdust` (2): a soft heap of sawdust and old corks (Bramble digs it: `dig: 'mound'`; `fnc_sawdust_dug`
//   after). `fnc_specs` (1, decor): a pair of round spectacles lying in the sawdust.
// - `fnc_drum_tower` (7, flat; put it on the tower's bottom row): the drum tower, three storeys of timber scaffold
//   19 tiles tall, a drum on each landing and the biggest on the top. The room's own solid tiles make the face (the
//   picture is laid over them: `flat: true, walkable: true, decor: true`); its landings are the room's walkable rows.
// - `fnc_juggle` (1, decor; animation): four balls going round in the air (put it over a juggler, `lift`).
// - `fnc_kite_snag` (2, decor; animation): a paper kite painted like Old Brolly, its string wound round a bough
//   (put it over a tree's crown with `lift`). `fnc_kite_down` (1, decor): the same kite on the grass.
// - `fnc_curtain` (1, decor): the stage's side curtain, red, hung from a beam on two posts.

import { Grid, roll } from './ashProps.js';
import { WWP_PAINT } from './whitewallProps.js';

const { outlineLit, footShadow, pole } = WWP_PAINT;

// --- Own colour characters ---
export const FNC_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x1b00;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x1bff) throw new Error(`festivalPropsC.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    FNC_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours (Whitewall's festival ones) ---
const OUT = '#1c2029';
const TIMBER = ['#1f1714', '#2e221c', '#433228', '#5a4435', '#735a46'];
const WOOD = ['#3a2c24', '#55402f', '#6f563f', '#8a6f52', '#a68a6a'];
const PALEWOOD = ['#8a7052', '#a88c66', '#c4aa80', '#dcc89e'];
const IRON = ['#25262c', '#3a3c44', '#565a64', '#7a7f8a', '#b4b8c0'];
const RED = ['#6e1f1c', '#a8322a', '#d04a36', '#ec7a5a'];
const GOLD = ['#8a6418', '#c0921e', '#e8c040', '#fae890'];
const BLUE = ['#1d4e86', '#2a69ad', '#3c84c6', '#6aa8dc'];
const PINK = ['#9a4a6a', '#c26a8c', '#e08eac', '#f4b4ca'];
const GREEN = ['#2e5a2a', '#447a36', '#5e9a44', '#80b858'];
const PAPER = ['#cbbd98', '#e6dcbe', '#f6efda', '#fffaf0'];
const ROPE = ['#7a6240', '#9c8256', '#bca26e', '#d4bf8c'];
const SAWDUST = ['#a88a58', '#c8a870', '#e0c690', '#f0dcb0'];
const CORK = ['#8a6a44', '#b08a5a', '#d0aa78'];
const CANVAS = ['#6e1f1c', '#a8322a', '#f2eee2', '#d8d2c2'];
const SKIN = ['#c8b48a', '#e2d2aa', '#f4ead0'];
const BROLLY = ['#22222e', '#34344a', '#4a4a66', '#6a6a8a'];

// A striped canvas sagging between x0 and x1 at y (its top), `deep` rows of cloth, scalloped hem.
function canvasSag(g, x0, x1, y, deep, sag, cols = CANVAS) {
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / (x1 - x0);
    const top = Math.round(y + Math.sin(Math.PI * t) * sag);
    const stripe = Math.floor((x - x0) / 4) % 2 ? cols[1] : cols[2];
    const hem = deep + ((x - x0) % 4 === 1 || (x - x0) % 4 === 2 ? 1 : 0);
    for (let k = 0; k < hem; k++) g.set(x, top + k, k === 0 ? (stripe === cols[1] ? cols[0] : cols[3]) : stripe);
  }
}

// --- The mask-maker's second table: sixteen plain paper backs in four rows, a sand timer. 3 tiles. ---
function maskTable(f = 0) {
  const g = new Grid(48, 30);
  // Trestle legs and the top.
  g.line(5, 19, 3, 29, WOOD[1]); g.line(42, 19, 44, 29, WOOD[1]); g.line(9, 19, 8, 28, WOOD[0]); g.line(38, 19, 39, 28, WOOD[0]);
  g.rect(1, 4, 46, 15, PALEWOOD[2]); g.rect(1, 4, 46, 1, PALEWOOD[3]); g.rect(1, 18, 46, 2, PALEWOOD[0]);
  g.rect(1, 20, 46, 1, WOOD[1]);
  // Four rows of four mask backs (pale ovals with a ribbon), each fidgeting its own way on its frame.
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const i = row * 4 + col;
    const kind = [0, 1, 2, 3, 2, 0, 3, 1, 1, 3, 0, 2, 3, 2, 1, 0][i];
    let dx = 0; let dy = 0;
    if (kind === 0 && f % 2) dy = -1;
    if (kind === 1) dx = f % 2 ? 1 : -1;
    if (kind === 2 && f === 1) dx = 1;
    if (kind === 3 && f === 0) dy = -1;
    const cx = 8 + col * 10 + dx;
    const cy = 7 + row * 3 + dy;
    g.oval(cx, cy, 4, 2, SKIN[1]); g.rect(cx - 3, cy - 1, 6, 1, SKIN[2]); g.set(cx + 3, cy + 1, SKIN[0]);
    g.set(cx - 4, cy, [RED[2], BLUE[2], GOLD[2], PINK[2]][i % 4]);
  }
  // The sand timer at the right end.
  g.rect(43, 0, 5, 1, WOOD[3]); g.rect(43, 9, 5, 1, WOOD[3]);
  g.poly([[44, 1], [47, 1], [46, 5], [45, 5]], 'rgba(200, 220, 230, 0.6)'); g.poly([[45, 5], [46, 5], [47, 8], [44, 8]], 'rgba(200, 220, 230, 0.6)');
  g.rect(45, 2, 2, 1, SAWDUST[2]); g.rect(44, 7, 4, 2, SAWDUST[2]); g.set(45 + (f % 2), 5, SAWDUST[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The old akita's barrel: staves and hoops, the domed head with a red ring, two tops going round. 2 tiles. ---
function topBarrel(f = 0) {
  const g = new Grid(32, 30);
  // The barrel body.
  g.rect(4, 10, 24, 19, WOOD[2]);
  for (let x = 6; x < 28; x += 4) g.rect(x, 10, 1, 19, WOOD[1]);
  g.rect(4, 10, 2, 19, WOOD[3]); g.rect(26, 10, 2, 19, WOOD[0]);
  g.rect(4, 14, 24, 2, IRON[1]); g.rect(4, 24, 24, 2, IRON[1]); g.rect(4, 14, 24, 1, IRON[2]);
  // The head, seen from above at a slant: a pale dome, the painted ring.
  g.oval(16, 9, 13, 6, PALEWOOD[1]); g.oval(15, 8, 11, 5, PALEWOOD[2]); g.oval(14, 7, 5, 2, PALEWOOD[3]);
  for (let a = 0; a < 28; a++) {
    const ang = a / 28 * Math.PI * 2;
    g.set(Math.round(16 + Math.cos(ang) * 9), Math.round(9 + Math.sin(ang) * 4), RED[2]);
  }
  // Two tops: hers black and red, the blue one with a gold band, going round the ring.
  const tops = [[f * 0.8, [OUT, RED[2]]], [f * 0.8 + Math.PI, [BLUE[1], GOLD[2]]]];
  for (const [ang, [body, band]] of tops) {
    const x = Math.round(16 + Math.cos(ang) * 6);
    const y = Math.round(9 + Math.sin(ang) * 2);
    g.oval(x, y, 2, 2, body); g.set(x - 1 + (f % 2), y, band); g.set(x + 1 - (f % 2), y, band); g.set(x, y - 2, PAPER[2]);
  }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The cork-gun gallery: a striped back cloth, three shelves of targets, the bell on its bracket, the long high
// counter in front with three cork guns. 8 tiles. `f` slides the shelves. ---
function gallery(f = 0) {
  const W = 128;
  const g = new Grid(W, 56);
  // Poles at the ends and the top beam, a scalloped pelmet.
  pole(g, 1, 2, 55, 3, WOOD); pole(g, W - 4, 2, 55, 3, WOOD);
  g.rect(1, 2, W - 2, 3, WOOD[2]); g.rect(1, 2, W - 2, 1, WOOD[3]);
  // The back cloth: red and blue stripes, darker low down.
  for (let x = 4; x < W - 4; x++) {
    const c = Math.floor((x - 4) / 8) % 2 ? '#3a3062' : RED[1];
    for (let y = 5; y < 56; y++) g.set(x, y, y > 48 ? (c === RED[1] ? RED[0] : '#2a2248') : c);
  }
  canvasSag(g, 4, W - 5, 5, 3, 0, [RED[0], RED[2], PAPER[2], PAPER[1]]);
  // The bell, on its bracket, top middle.
  g.rect(52, 9, 24, 1, IRON[2]); g.rect(63, 9, 2, 4, IRON[1]);
  g.poly([[60, 13], [68, 13], [70, 19], [58, 19]], GOLD[1]); g.rect(61, 13, 3, 6, GOLD[2]); g.set(61, 14, GOLD[3]); g.rect(63, 19, 2, 2, GOLD[0]);
  // Three shelves.
  const shelves = [22, 34, 46];
  shelves.forEach((y, i) => {
    g.rect(4, y, W - 8, 2, WOOD[3]); g.rect(4, y, W - 8, 1, WOOD[4]); g.rect(4, y + 2, W - 8, 1, WOOD[0]);
    const shift = ((i % 2 ? -1 : 1) * f * 3 + 200) % 24;
    for (let k = 0; k < 6; k++) {
      const x = 8 + ((k * 21 + shift) % (W - 20));
      if (i === 0 && k % 3 === 0) {
        // A wishing doll: round, red, one painted eye.
        g.oval(x + 2, y - 4, 3, 4, RED[2]); g.rect(x, y - 6, 4, 2, PAPER[2]); g.set(x + 1, y - 5, OUT);
      } else if (i === 1 && k === 2) {
        // The small quick fox.
        g.rect(x, y - 5, 4, 5, '#c0401e'); g.set(x, y - 6, '#c0401e'); g.set(x + 3, y - 6, '#c0401e'); g.rect(x + 1, y - 2, 2, 1, PAPER[3]);
      } else {
        const big = i === 2;
        const w = big ? 6 : 4;
        const h = big ? 8 : 6;
        g.rect(x, y - h, w, h, IRON[3]); g.rect(x, y - h, 1, h, IRON[4]); g.rect(x, y - h + 2, w, 1, RED[2]);
      }
    }
  });
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The gallery's long high counter: pale top, dark front panels, three cork guns and a tin of corks. 8 tiles. ---
function galleryCounter() {
  const W = 128;
  const g = new Grid(W, 22);
  g.rect(0, 4, W, 5, PALEWOOD[2]); g.rect(0, 4, W, 1, PALEWOOD[3]); g.rect(0, 9, W, 12, WOOD[2]); g.rect(0, 9, W, 1, WOOD[1]);
  for (let x = 6; x < W; x += 16) g.rect(x, 11, 10, 8, WOOD[1]);
  for (const x of [22, 58, 96]) { g.line(x, 5, x + 12, 2, TIMBER[3]); g.rect(x + 10, 1, 4, 2, IRON[2]); g.set(x, 6, TIMBER[2]); }
  g.rect(80, 1, 6, 4, IRON[2]); g.rect(80, 1, 6, 1, IRON[3]); g.set(81, 0, CORK[2]); g.set(83, 0, CORK[1]); g.set(84, 0, CORK[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The stall next door: shutter down, a board nailed across it: BACK NEXT YEAR. 3 tiles. ---
function shutStall() {
  const g = new Grid(48, 44);
  pole(g, 2, 4, 43, 3, WOOD); pole(g, 43, 4, 43, 3, WOOD);
  canvasSag(g, 1, 46, 3, 4, 2, [GREEN[0], GREEN[2], PAPER[2], PAPER[1]]);
  // The shutter: grey slats, a padlock.
  g.rect(5, 10, 38, 33, IRON[2]);
  for (let y = 11; y < 43; y += 3) g.rect(5, y, 38, 1, IRON[1]);
  g.rect(5, 10, 38, 1, IRON[3]);
  g.rect(22, 38, 4, 4, GOLD[1]); g.rect(23, 36, 2, 2, IRON[3]);
  // The board, crooked, three red lines of lettering.
  g.poly([[8, 18], [40, 16], [40, 27], [8, 29]], PAPER[2]);
  g.line(8, 18, 40, 16, PAPER[3]);
  g.rect(12, 20, 24, 1, RED[2]); g.rect(14, 23, 20, 1, RED[2]); g.rect(17, 26, 14, 1, RED[1]);
  g.set(9, 19, IRON[4]); g.set(39, 17, IRON[4]); g.set(9, 27, IRON[4]); g.set(39, 25, IRON[4]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- A canvas roof on two poles, red and cream stripes, sagging; you walk under it. 4 tiles. ---
function canvasRoof() {
  const g = new Grid(64, 56);
  pole(g, 3, 6, 55, 2, PALEWOOD); pole(g, 59, 6, 55, 2, PALEWOOD);
  g.set(3, 5, GOLD[2]); g.set(60, 5, GOLD[2]);
  canvasSag(g, 3, 60, 6, 8, 4);
  // Guy ropes down to pegs.
  g.line(3, 7, 0, 20, ROPE[1]); g.line(60, 7, 63, 20, ROPE[1]);
  outlineLit(g);
  return done(g);
}

// --- A soft heap of sawdust and old corks; dug, a scuffed patch. 2 tiles. ---
function sawdust(dug = false) {
  const g = new Grid(32, dug ? 10 : 16);
  if (dug) {
    for (let k = 0; k < 40; k++) { const x = 2 + Math.floor(r(k * 7) * 28); const y = 2 + Math.floor(r(k * 11 + 3) * 7); g.set(x, y, SAWDUST[k % 3]); }
    g.oval(16, 6, 6, 2, SAWDUST[0]); g.oval(16, 6, 4, 1, '#7a6444');
    g.set(6, 3, CORK[1]); g.set(25, 7, CORK[2]);
    return done(g);
  }
  g.oval(16, 11, 15, 5, SAWDUST[1]); g.oval(15, 9, 11, 5, SAWDUST[2]); g.oval(13, 8, 6, 3, SAWDUST[3]);
  for (let k = 0; k < 30; k++) { const x = 3 + Math.floor(r(k * 5 + 1) * 26); const y = 6 + Math.floor(r(k * 9 + 2) * 9); if (g.get(x, y)) g.set(x, y, SAWDUST[k % 4]); }
  for (const [x, y] of [[8, 10], [20, 8], [24, 12], [13, 13], [17, 6]]) { g.rect(x, y, 2, 2, CORK[1]); g.set(x, y, CORK[2]); }
  outlineLit(g);
  return done(g);
}

// --- Round spectacles lying in the sawdust. 1 tile. ---
function specs() {
  const g = new Grid(16, 8);
  for (const cx of [5, 11]) for (let a = 0; a < 12; a++) { const ang = a / 12 * Math.PI * 2; g.set(Math.round(cx + Math.cos(ang) * 2.5), Math.round(4 + Math.sin(ang) * 2), IRON[1]); }
  g.set(5, 3, 'rgba(220, 240, 255, 0.8)'); g.set(11, 3, 'rgba(220, 240, 255, 0.8)');
  g.rect(7, 3, 2, 1, IRON[2]); g.line(2, 3, 0, 2, IRON[2]); g.line(14, 3, 15, 2, IRON[2]);
  return done(g);
}

// --- The drum tower: three storeys of timber scaffold, 7 tiles wide and 19 tall, laid over the room's solid face.
// Rows (tiles, from the top): 0 the top's back rail, 1-2 the top landing (the big drum, the chest's spot), 3-8 the
// upper storey, 9 the middle landing (the rest ledge), 10-17 the lower storey, 18 its foot. A drum on each storey
// and the biggest on top. Planks where you stand; posts, braces and ladders everywhere else. ---
function drumTower() {
  const T = 16;
  const W = 7 * T;
  const H = 19 * T;
  const g = new Grid(W, H);
  const deck = (y0, rows) => {
    for (let y = y0 * T; y < (y0 + rows) * T; y++) for (let x = T; x < W - T; x++) {
      const plank = Math.floor((y - y0 * T) / 5);
      const seam = (y - y0 * T) % 5 === 4;
      g.set(x, y, seam ? WOOD[0] : [PALEWOOD[1], PALEWOOD[2], PALEWOOD[1]][plank % 3]);
      if (!seam && r(x * 3 + y * 7) > 0.93) g.set(x, y, PALEWOOD[0]);
    }
  };
  const storey = (y0, rows) => {
    const top = y0 * T;
    const bot = (y0 + rows) * T - 1;
    // Inside: the boards of the tower's back wall (end-to-end pass, 15 Dec: it was flat black and read as a hole),
    // upright planks with dark seams, then posts and braces over them. A lamp on a peg lights each storey.
    for (let y = top; y <= bot; y++) for (let x = 4; x < W - 4; x++) {
      const col = Math.floor((x - 4) / 6);
      const seam = (x - 4) % 6 === 5;
      g.set(x, y, seam ? TIMBER[0] : (col + Math.floor(y / 23)) % 3 === 0 ? TIMBER[2] : TIMBER[1]);
      if (!seam && r(x * 5 + y * 11) > 0.95) g.set(x, y, TIMBER[0]);
    }
    for (const x of [4, W / 2 - 2, W - 8]) { g.rect(x, top, 4, bot - top + 1, WOOD[2]); g.rect(x, top, 1, bot - top + 1, WOOD[3]); g.rect(x + 3, top, 1, bot - top + 1, WOOD[0]); }
    // Cross braces in each bay.
    for (const [a, b] of [[8, W / 2 - 2], [W / 2 + 2, W - 8]]) { g.thick(a, top + 4, b, bot - 4, 2, WOOD[1]); g.thick(b, top + 4, a, bot - 4, 2, WOOD[1]); }
    // A rail along the top of the storey, rope lashings at the joints.
    g.rect(2, top, W - 4, 3, WOOD[3]); g.rect(2, top, W - 4, 1, WOOD[4]);
    for (const x of [5, W / 2 - 1, W - 7]) { g.rect(x, top + 3, 3, 2, ROPE[2]); g.set(x + 1, top + 4, ROPE[0]); }
    // The storey's lamp: a little oil lamp hung on a peg in the left post's side.
    const lx = 11;
    const ly = top + 14;
    g.rect(lx - 3, ly - 4, 3, 1, WOOD[3]); g.rect(lx, ly - 4, 1, 3, IRON[2]);
    g.rect(lx - 1, ly - 1, 3, 1, IRON[2]); g.rect(lx - 1, ly, 3, 3, GOLD[3]); g.set(lx, ly + 1, '#fffbe0');
    g.rect(lx - 1, ly + 3, 3, 1, IRON[1]);
  };
  const bigDrum = (cx, cy, rx, ry) => {
    g.oval(cx, cy, rx + 1, ry + 1, OUT); g.oval(cx, cy, rx, ry, RED[1]); g.oval(cx, cy - 1, rx - 1, ry - 1, RED[2]);
    g.oval(cx, cy - Math.round(ry * 0.35), Math.round(rx * 0.75), Math.round(ry * 0.45), SKIN[1]); g.oval(cx - 1, cy - Math.round(ry * 0.45), Math.round(rx * 0.4), Math.round(ry * 0.2), SKIN[2]);
    for (let a = 0; a < 20; a++) g.set(Math.round(cx + Math.cos(a / 20 * Math.PI * 2) * (rx - 2)), Math.round(cy + Math.sin(a / 20 * Math.PI * 2) * (ry - 2)), GOLD[2]);
  };
  // The top: back rail, the top landing (rows 1-2).
  g.rect(T - 2, 4, W - 2 * T + 4, 4, WOOD[3]); g.rect(T - 2, 4, W - 2 * T + 4, 1, WOOD[4]);
  for (const x of [T - 2, W / 2 - 1, W - T]) g.rect(x, 4, 3, T - 4, WOOD[2]);
  deck(1, 2);
  // The side posts of the top landing (the room's walls there).
  g.rect(0, 0, T, 3 * T, WOOD[2]); g.rect(W - T, 0, T, 3 * T, WOOD[2]);
  g.rect(T - 2, 0, 2, 3 * T, WOOD[3]); g.rect(W - T, 0, 2, 3 * T, WOOD[1]);
  // A streamer flying from each top post.
  for (const [x, c] of [[4, PINK[2]], [W - 6, BLUE[3]]]) { g.rect(x, 0, 2, T, WOOD[3]); for (let k = 0; k < 9; k++) g.set(x + 2 + k, 2 + Math.round(Math.sin(k / 2) * 1.5), c); }
  // The upper storey (rows 3-8), the middle landing (row 9), the lower storey (10-17), the foot (18).
  storey(3, 6);
  g.rect(0, 9 * T, T, T, WOOD[2]); g.rect(W - T, 9 * T, T, T, WOOD[2]);
  deck(9, 1);
  storey(10, 8);
  g.rect(0, 18 * T, W, T, WOOD[1]); g.rect(0, 18 * T, W, 2, WOOD[3]);
  for (let x = 2; x < W - 2; x += 10) g.rect(x, 18 * T + 4, 6, 10, WOOD[0]);
  // The drums: one in each storey's middle bay, the biggest on the top landing.
  bigDrum(W / 2, 6 * T, 12, 9);
  bigDrum(W / 2, 14 * T, 14, 10);
  bigDrum(W / 2, T + 6, 18, 10);
  // (touch-up, 15 Dec) No ladders (they read as a way up you couldn't use; yours is the rope and its rings): in the
  // side bays, spare hand drums hung on pegs and a coil of rope lashed to a post.
  for (const [x, y] of [[W - 20, 5 * T], [W - 16, 7 * T - 4], [14, 12 * T], [18, 15 * T + 2]]) {
    g.rect(x + 2, y - 5, 1, 4, ROPE[1]); g.set(x + 2, y - 6, WOOD[3]);
    g.oval(x + 2, y + 2, 4, 3, OUT); g.oval(x + 2, y + 2, 3, 2, RED[1]); g.oval(x + 2, y + 1, 2, 1, SKIN[1]); g.set(x + 1, y + 1, SKIN[2]);
  }
  for (const [x, y] of [[W - 10, 4 * T + 2], [6, 11 * T]]) { g.oval(x, y + 6, 3, 5, ROPE[1]); g.oval(x, y + 6, 1, 3, TIMBER[0]); g.rect(x - 3, y + 2, 7, 1, ROPE[3]); }
  // Streamers looped along each storey's rail.
  for (const y of [3 * T + 6, 10 * T + 6]) for (let x = 6; x < W - 6; x++) g.set(x, y + Math.round(Math.sin(x / 5) * 2 + 2), [PINK[2], GOLD[2], BLUE[3], GREEN[3]][Math.floor(x / 14) % 4]);
  return done(g);
}

// --- Four balls going round in the air over a juggler. 1 tile. ---
function juggle(f = 0) {
  const g = new Grid(16, 24);
  const cols = [RED[2], GOLD[2], BLUE[3], PINK[2]];
  for (let k = 0; k < 4; k++) {
    const t = (f / 4 + k / 4) % 1;
    const x = Math.round(8 + Math.cos(t * Math.PI * 2) * 6);
    const y = Math.round(14 - Math.sin(t * Math.PI) * 12 * (t < 0.5 ? 1 : 0.4)) + (t >= 0.5 ? 4 : 0);
    g.rect(x - 1, y - 1, 2, 2, cols[k]); g.set(x - 1, y - 1, PAPER[3]);
  }
  return done(g);
}

// --- Old Brolly's kite: a black paper umbrella with one leg for a tail, string wound round a bough. ---
function brollyKite(g, cx, cy, tilt = 0) {
  g.poly([[cx - 7, cy + 3 + tilt], [cx, cy - 4], [cx + 7, cy + 3 - tilt]], BROLLY[1]);
  g.line(cx - 7, cy + 3 + tilt, cx, cy - 4, BROLLY[3]); g.set(cx, cy - 5, GOLD[2]);
  for (const x of [cx - 4, cx, cx + 4]) g.set(x, cy + 2, BROLLY[0]);
  g.line(cx, cy + 3, cx, cy + 7, WOOD[3]); g.set(cx - 1, cy + 8, WOOD[3]); g.set(cx + 1, cy + 8, '#c0a080');
  // A painted face, very pleased with itself.
  g.set(cx - 2, cy, PAPER[3]); g.set(cx + 2, cy, PAPER[3]); g.rect(cx - 1, cy + 1, 3, 1, RED[2]);
}
function kiteSnag(f = 0) {
  const g = new Grid(32, 24);
  // The string, wound round and round a bough, the kite hanging off it, turning in the breeze.
  for (let k = 0; k < 6; k++) g.line(8 + k * 3, 6 + (k % 2) * 2, 10 + k * 3, 4 + (k % 2) * 3, PAPER[1]);
  g.line(26, 7, 22, 13, PAPER[1]);
  brollyKite(g, 20, 15, f % 2 ? 1 : -1);
  for (let k = 0; k < 5; k++) g.set(14 + k, 20 + (k + f) % 2, k % 2 ? RED[2] : PAPER[3]);
  outlineLit(g);
  return done(g);
}
function kiteDown() {
  const g = new Grid(16, 14);
  brollyKite(g, 8, 6, 2);
  for (let k = 0; k < 5; k++) g.set(1 + k, 12, PAPER[1]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- The stage's side curtain: red velvet on a beam between two posts, a gold fringe. 1 tile wide, 3 tall. ---
function curtain() {
  const g = new Grid(20, 48);
  pole(g, 0, 2, 47, 2, TIMBER); pole(g, 18, 2, 47, 2, TIMBER);
  g.rect(0, 2, 20, 3, WOOD[3]);
  for (let x = 2; x < 18; x++) {
    const fold = (x - 2) % 4;
    const c = fold === 0 ? RED[0] : fold === 3 ? RED[3] : RED[fold === 1 ? 1 : 2];
    for (let y = 5; y < 46; y++) g.set(x, y, c);
  }
  for (let x = 2; x < 18; x++) g.set(x, 5 + (x % 2), GOLD[2]);
  // Drawn back a little at the middle: a gap of dark, somebody's eye in it.
  g.rect(9, 10, 2, 35, '#0e0a10'); g.set(9, 22, PAPER[3]);
  outlineLit(g);
  return done(g);
}

export const FNC_PROP_SPRITES = {
  fnc_mask_table: maskTable(0),
  fnc_top_barrel: topBarrel(0),
  fnc_gallery: gallery(0),
  fnc_gallery_counter: galleryCounter(),
  fnc_shut_stall: shutStall(),
  fnc_canvas: canvasRoof(),
  fnc_sawdust: sawdust(false),
  fnc_sawdust_dug: sawdust(true),
  fnc_specs: specs(),
  fnc_drum_tower: drumTower(),
  fnc_juggle: juggle(0),
  fnc_kite_snag: kiteSnag(0),
  fnc_kite_down: kiteDown(),
  fnc_curtain: curtain(),
};

// --- Animations (named after the export: FNC_MASK_TABLE_SPRITES is 'fnc_mask_table') ---
export const FNC_MASK_TABLE_SPRITES = frames([0, 1, 2, 1].map((f) => maskTable(f)));
export const FNC_TOP_BARREL_SPRITES = frames([0, 1, 2, 3, 4, 5, 6, 7].map((f) => topBarrel(f)));
export const FNC_GALLERY_SPRITES = frames([0, 1, 2, 3, 4, 5, 6, 7].map((f) => gallery(f)));
export const FNC_JUGGLE_SPRITES = frames([0, 1, 2, 3].map((f) => juggle(f)));
export const FNC_KITE_SNAG_SPRITES = frames([0, 1].map((f) => kiteSnag(f)));

export const FNC_FOOTPRINTS = {
  fnc_mask_table: 3, fnc_top_barrel: 2, fnc_gallery: 8, fnc_gallery_counter: 8, fnc_shut_stall: 3, fnc_canvas: 4, fnc_sawdust: 2,
  fnc_sawdust_dug: 2, fnc_drum_tower: 7, fnc_kite_snag: 2,
};
