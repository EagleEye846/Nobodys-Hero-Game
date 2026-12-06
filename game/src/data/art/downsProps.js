// Props for Chapter 6's HIGH DOWNS (area 9, rooms `dn_*`) and THE WATCH (its hub, rooms `wt_*`): open
// chalk hills, the turf blown pale and the ash blown into the hollows. Beacon towers of knapped flint with
// iron fire-cages on top; a smouldering gorse root to take an ember from; a shepherd's cart stuck to its
// axles; the shepherd's hut on wheels (somebody chewed its spokes; there are hoofprints on its roof); a
// thorn tree grown flat by the wind; the long barrow's stone door and the vent stone on its roof; the
// sheepfold's gate tied with a knot; white-painted marker stones with a red rag for the whiteout; a pair
// of very small boot prints that never fill in; and at the Watch, its tower, the wardens' cottage, the
// barn owls who keep it, the log book, the telescope, the coats on their pegs, and the glass cloches with
// green under them. Drawn like ashProps.js (its painter and its palette). Every id starts `dn_` or `wt_`.
// None of the Keeper's things anywhere here. (draft, 24 November 2026)

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, RAG, WOOD } from './ashProps.js';

export const DN_PALETTE = AR_PALETTE;
export const WT_PALETTE = AR_PALETTE;

const CHALK = ['#a8a397', '#c4c0b4', '#d8d4c8', '#ece8dc'];
const FLINT = ['#22222a', '#33333c', '#4a4a55', '#6a6a76'];
const TURF = ['#4e5244', '#5e6252', '#6f7462', '#878c78', '#a3a892'];
const IRON = ['#141212', '#262222', '#3a3434', '#56504c', '#746c66'];
const HOT = ['#5a1a0a', '#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070', '#fff0a0'];
const OWL = ['#6a4a2a', '#9a7448', '#c49a66', '#e2c49a', '#f4ead8'];
const GREEN = ['#2e4a22', '#3e6a2e', '#5a8a3a', '#7aaa4a', '#9ac862'];
const GLASS = ['#7a9aa0', '#a8c4c8', '#d4e8e8'];
const BLUE = ['#2a3a6a', '#3e5a9a', '#6a8ac8'];
const PAINT = ['#8a8270', '#b8ae94'];

// Ash settled on the upper edges of a thing.
function ashTop(g, c = ASH[3], every = 2) {
  for (let x = 0; x < g.w; x += every) {
    for (let y = 0; y < g.h; y++) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

// Grey drift banked against the foot of a thing.
function drift(g, x0, x1, y, rise = 2) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x * 7) * 0.6);
    g.rect(x, top, 1, y - top + 1, ASH[2]);
    g.set(x, top, ASH[3]);
  }
}

// Knapped flint set in chalk: a wall's face, in courses.
function flintWork(g, x0, y0, w, h, seed = 1) {
  g.rect(x0, y0, w, h, CHALK[1]);
  for (let y = y0 + 1; y < y0 + h - 1; y += 3) {
    for (let x = x0 + ((y / 3) % 2) * 2; x < x0 + w - 2; x += 4) {
      const c = FLINT[Math.floor(roll(seed + x * 3 + y) * 3)];
      g.rect(x, y, 3, 2, c);
      if (roll(seed + x + y * 5) < 0.4) g.set(x, y, FLINT[3]);
    }
  }
}

function flames(g, x0, x1, base, tall, frame) {
  for (let x = x0; x <= x1; x++) {
    const h = Math.round(tall * (0.5 + 0.5 * Math.sin((x + frame * 3) * 1.3)) * (1 - Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 2)));
    for (let y = 0; y < h; y++) g.set(x, base - y, y < h * 0.35 ? HOT[5] : y < h * 0.7 ? HOT[3] : HOT[2]);
    if (h > 2) g.set(x, base - h, frame % 2 ? HOT[6] : null);
  }
}

// --- A beacon tower: a squat round tower of flint and chalk, a ladder up its side, an iron fire-cage on
// top full of old dry furze. Two tiles across. Lit, the cage roars. ---
function beaconTower(lit, frame = 0) {
  const g = new Grid(30, 60);
  // The tower, a little wider at the foot.
  g.poly([[5, 59], [7, 20], [23, 20], [25, 59]], CHALK[1]);
  flintWork(g, 7, 21, 16, 38, 3);
  g.rect(6, 52, 18, 7, CHALK[1]);
  flintWork(g, 6, 52, 18, 7, 9);
  // Shade on its east side, light on its west.
  for (let y = 21; y < 59; y++) { g.set(22 + (y > 52 ? 2 : 0), y, CHALK[0]); g.set(8 - (y > 52 ? 2 : 0), y, CHALK[3]); }
  // The little door at its foot, oak, shut.
  g.rect(12, 48, 6, 11, WOOD[1]);
  g.rect(12, 48, 6, 1, WOOD[3]);
  g.set(16, 53, IRON[4]);
  // A ladder up the side to the top.
  for (let y = 22; y < 50; y += 3) g.rect(24, y, 4, 1, WOOD[2]);
  g.rect(24, 20, 1, 30, WOOD[1]);
  g.rect(27, 20, 1, 30, WOOD[1]);
  // The parapet.
  g.rect(5, 17, 20, 4, CHALK[2]);
  for (let x = 5; x < 25; x += 4) g.rect(x, 15, 2, 2, CHALK[2]);
  // The fire-cage: iron bars, wider at the top, on a post.
  g.rect(14, 10, 2, 7, IRON[2]);
  g.poly([[7, 1], [23, 1], [19, 11], [11, 11]], IRON[0]);
  for (let x = 8; x <= 22; x += 2) g.line(x, 1, Math.round(11.5 + (x - 8) * 0.5), 11, IRON[2]);
  g.rect(7, 1, 17, 1, IRON[3]);
  if (!lit) {
    // Old furze packed in it, grey with ash.
    g.oval(15, 2, 7, 2, '#3a3028');
    for (let x = 9; x < 22; x += 2) g.line(x, 0, x + 1, 3, '#5a4a38');
    g.rect(10, 0, 10, 1, ASH[3]);
  } else {
    g.oval(15, 3, 7, 1, HOT[1]);
    g.rect(9, 3, 13, 2, HOT[3]);
    flames(g, 8, 22, 4, 5, frame);
  }
  g.outline(OUT);
  drift(g, 2, 28, 59, 2);
  return g.rows();
}

// The fire above a lit tower, taller (it stands off the top of the sprite: drawn as its own prop above).
function beaconFlames(frame = 0) {
  const g = new Grid(24, 22);
  flames(g, 1, 22, 21, 20, frame);
  for (let i = 0; i < 5; i++) g.set(4 + Math.floor(roll(frame * 7 + i) * 16), Math.floor(roll(frame * 3 + i * 5) * 8), HOT[5]);
  return g.rows();
}

// A beacon far off on the skyline: a stub of a tower with a cage on top. Decor, small.
function farBeacon(lit = false, frame = 0) {
  const g = new Grid(12, 22);
  g.rect(3, 9, 6, 13, '#8a867a');
  g.rect(3, 9, 1, 13, '#a8a497');
  g.poly([[1, 4], [11, 4], [9, 9], [3, 9]], IRON[1]);
  if (lit) { g.rect(2, 2, 8, 2, frame % 2 ? HOT[4] : HOT[3]); g.rect(4, 0, 4, 2, HOT[5]); }
  return g.rows();
}

// --- A gorse root that has smouldered for a hundred years under the turf: a black knot of root broken
// open, red inside, a thread of smoke. Bramble takes his ember from it. ---
function smoulderRoot(frame = 0) {
  const g = new Grid(22, 16);
  g.oval(11, 11, 9, 4, CHAR[1]);
  for (const [x0, y0, x1, y1] of [[3, 12, 0, 9], [18, 12, 21, 10], [8, 9, 6, 5], [14, 9, 16, 4]]) g.line(x0, y0, x1, y1, CHAR[2]);
  g.oval(11, 10, 6, 3, CHAR[2]);
  // The red inside.
  const glow = frame % 3;
  g.oval(11, 10, 4, 1, HOT[1 + glow]);
  g.set(9 + glow, 10, HOT[4]);
  g.set(13, 11, HOT[2]);
  g.outline(OUT);
  // Turf peeled back round it.
  g.rect(1, 14, 20, 2, TURF[2]);
  g.rect(1, 14, 20, 1, TURF[3]);
  // Smoke.
  for (let i = 0; i < 3; i++) g.set(10 + ((i + frame) % 3), 4 - i, ASH[2 + (i % 2)]);
  return g.rows();
}

// --- The shepherd's cart, stuck in a drift to its axles, its shafts in the air. Two tiles. ---
function cart() {
  const g = new Grid(36, 26);
  // The bed, tipped back.
  g.poly([[4, 8], [28, 12], [28, 20], [4, 17]], WOOD[1]);
  g.poly([[4, 8], [28, 12], [28, 13], [4, 9]], WOOD[3]);
  for (let x = 8; x < 28; x += 5) g.line(x, 9 + Math.round((x - 4) / 6), x, 17 + Math.round((x - 4) / 8), WOOD[0]);
  // The shafts, up in the air.
  g.line(28, 13, 35, 2, WOOD[2]);
  g.line(28, 16, 35, 5, WOOD[1]);
  // A wheel, the top half above the drift.
  for (let a = 3.14; a < 6.29; a += 0.06) g.set(Math.round(14 + Math.cos(a) * 7), Math.round(22 + Math.sin(a) * 7), IRON[2]);
  for (let a = 3.4; a < 6.2; a += 0.7) g.line(14, 22, Math.round(14 + Math.cos(a) * 6), Math.round(22 + Math.sin(a) * 6), WOOD[2]);
  // A sack still in it, and a hurdle.
  g.oval(10, 11, 4, 3, '#8a7a5a');
  g.set(9, 10, '#a8986e');
  ashTop(g, ASH[3], 2);
  g.outline(OUT);
  drift(g, 0, 35, 25, 6);
  return g.rows();
}

// --- The shepherd's hut on its iron wheels: a little house of boards with a round roof, a stovepipe, steps
// up to the door. Somebody has gnawed the spokes of the wheels, round and round, and there are small
// split hoofprints all over the roof, in the ash, where a goat stood a long time ago. Three tiles. ---
function shepherdsHut() {
  const g = new Grid(50, 44);
  // Wheels and chassis.
  g.rect(6, 34, 38, 3, IRON[1]);
  for (const cx of [11, 39]) {
    for (let a = 0; a < 6.29; a += 0.05) g.set(Math.round(cx + Math.cos(a) * 5), Math.round(38 + Math.sin(a) * 5), IRON[2]);
    // Gnawed spokes: thin and ragged, one bitten through.
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      if (k === 2) continue;
      g.line(cx, 38, Math.round(cx + Math.cos(a) * 4), Math.round(38 + Math.sin(a) * 4), k % 2 ? WOOD[1] : WOOD[2]);
    }
    g.set(cx, 38, IRON[4]);
  }
  // The body: boards, a window, the door.
  g.rect(5, 14, 40, 21, '#5a6a5a');
  for (let y = 16; y < 35; y += 3) g.rect(5, y, 40, 1, '#4a5a4a');
  g.rect(5, 14, 40, 1, '#7a8a78');
  g.rect(31, 18, 8, 16, WOOD[1]);
  g.rect(31, 18, 8, 1, WOOD[3]);
  g.set(37, 26, IRON[4]);
  g.rect(12, 19, 8, 6, CHAR[0]);
  g.rect(12, 19, 8, 1, '#7a8a78');
  g.line(16, 19, 16, 24, '#7a8a78');
  // Steps up to the door.
  for (let i = 0; i < 3; i++) g.rect(31 + i, 35 + i * 2, 8, 1, WOOD[2]);
  // The round roof, corrugated, with ash lying on it and hoofprints in the ash.
  g.poly([[2, 15], [8, 6], [25, 3], [42, 6], [48, 15]], '#4a4440');
  for (let x = 6; x < 46; x += 3) g.line(x, Math.round(14 - Math.sin(((x - 2) / 46) * Math.PI) * 9), x, 14, '#3a3432');
  for (let x = 6; x < 45; x++) g.set(x, Math.round(14 - Math.sin(((x - 2) / 46) * Math.PI) * 10), ASH[3]);
  for (const [hx, hy] of [[12, 9], [16, 7], [21, 6], [27, 6], [33, 7], [38, 9]]) { g.set(hx, hy, CHAR[1]); g.set(hx + 1, hy, CHAR[1]); g.set(hx, hy + 1, CHAR[2]); }
  // The stovepipe, cold.
  g.rect(40, 0, 3, 7, IRON[2]);
  g.rect(39, 0, 5, 1, IRON[3]);
  g.outline(OUT);
  drift(g, 0, 49, 43, 3);
  return g.rows();
}

// --- A thorn tree on the bare top, grown flat by the wind: its trunk bent right over, its branches all
// streaming the same way. Two tiles. ---
function thornTree() {
  const g = new Grid(36, 28);
  g.thick(6, 27, 10, 18, 3, WOOD[0]);
  g.thick(10, 18, 20, 12, 2, WOOD[0]);
  g.line(20, 12, 34, 9, WOOD[1]);
  for (let i = 0; i < 9; i++) {
    const x0 = 8 + i * 3;
    const y0 = 18 - i * 0.8;
    g.line(x0, y0, x0 + 8, y0 - 4 + (i % 3), i % 2 ? WOOD[1] : WOOD[0]);
    if (i % 2) g.set(x0 + 9, y0 - 5 + (i % 3), '#5a4a3a');
  }
  // Last year's haws, a few, black.
  for (const [x, y] of [[22, 9], [27, 10], [31, 8]]) g.set(x, y, '#3a1414');
  ashTop(g, ASH[3], 3);
  g.outline(OUT);
  g.rect(2, 26, 12, 2, TURF[2]);
  return g.rows();
}

// --- The long barrow's door: three great stones, two standing and one across, sunk into the end of the
// mound, the gap between them packed shut with chalk rubble long ago. Three tiles. ---
function barrowDoor() {
  const g = new Grid(50, 40);
  // The mound behind, turf over it.
  g.poly([[0, 39], [4, 14], [16, 4], [34, 4], [46, 14], [49, 39]], TURF[1]);
  for (let x = 4; x < 46; x += 3) g.set(x, 6 + Math.round(Math.abs(x - 25) * 0.4), TURF[3]);
  // The stones.
  g.rect(10, 14, 9, 25, '#6e6a62');
  g.rect(31, 14, 9, 25, '#6a665e');
  g.rect(7, 10, 36, 7, '#7a766e');
  for (const [x, y, w] of [[11, 15, 3], [32, 16, 4], [9, 11, 8], [24, 11, 6]]) g.rect(x, y, w, 1, '#9a968c');
  g.set(13, 22, '#b8b884'); g.set(35, 28, '#c8c49a'); g.set(20, 12, '#b8b884');
  // The packed gap.
  g.rect(19, 17, 12, 22, CHALK[1]);
  for (let i = 0; i < 14; i++) g.rect(19 + Math.floor(roll(i * 3) * 10), 18 + Math.floor(roll(i * 7) * 19), 2, 2, roll(i) < 0.5 ? CHALK[0] : FLINT[1]);
  g.outline(OUT);
  drift(g, 0, 49, 39, 3);
  return g.rows();
}

// --- The vent stone on the barrow's roof: a flat stone with a round hole worn through, soft ash in it. ---
function ventStone() {
  const g = new Grid(18, 12);
  g.oval(9, 7, 8, 4, '#6e6a62');
  g.oval(9, 6, 7, 3, '#86827a');
  g.oval(9, 6, 3, 1, CHAR[1]);
  g.rect(7, 6, 5, 1, ASH[2]);
  g.set(4, 5, '#b8b884');
  g.outline(OUT);
  return g.rows();
}

// --- The sheepfold's gate: a wooden hurdle gate, its latch gone, tied shut with a shepherd's knot. Two tiles. ---
function foldGate(open = false) {
  const g = new Grid(32, 22);
  for (const x of [0, 29]) { g.rect(x, 2, 3, 20, WOOD[1]); g.rect(x, 2, 3, 1, WOOD[3]); }
  if (open) {
    g.line(3, 6, 6, 20, WOOD[2]);
    g.line(6, 6, 9, 20, WOOD[2]);
  } else {
    for (const y of [6, 11, 16]) g.rect(3, y, 26, 2, WOOD[2]);
    g.line(3, 18, 28, 6, WOOD[1]);
    for (const x of [10, 18]) g.rect(x, 5, 2, 14, WOOD[1]);
    // The knot: a fat rope tied twice round the post.
    g.rect(26, 8, 4, 5, '#a8946a');
    g.set(27, 9, '#7a6a4a'); g.set(28, 11, '#7a6a4a');
    g.line(29, 12, 31, 16, '#a8946a');
  }
  ashTop(g, ASH[3], 2);
  g.outline(OUT);
  return g.rows();
}

// --- A marker stone: a knee-high stone, whitewashed long ago, with a strip of red rag tied round a stake
// in its top, to show the way across the saddle in bad weather. (Seen through the whiteout.) ---
function markerStone(frame = 0) {
  const g = new Grid(12, 20);
  g.rect(5, 2, 1, 10, WOOD[1]);
  g.rect(6, 3, 4 + (frame % 2), 2, RAG[1]);
  g.set(9 + (frame % 2), 4, RAG[0]);
  g.oval(6, 15, 4, 4, '#d8d4c8');
  g.oval(5, 14, 2, 2, '#ece8dc');
  g.rect(3, 17, 7, 1, '#a8a397');
  g.outline(OUT);
  return g.rows();
}

// --- Two small boot prints, sharp-edged in the drift, that the wind hasn't filled. (Ferris's.) Flat. ---
function bootPrints() {
  const g = new Grid(16, 12);
  for (const [x, y] of [[2, 1], [9, 6]]) {
    g.rect(x, y, 3, 4, ASH[0]);
    g.rect(x, y + 4, 3, 1, ASH[1]);
    g.set(x + 1, y + 1, CHAR[3]);
    g.rect(x, y, 3, 1, ASH[4]);
  }
  return g.rows();
}

// --- Sheep hurdles stacked against each other: woven hazel panels. ---
function hurdles() {
  const g = new Grid(30, 18);
  for (let k = 0; k < 3; k++) {
    const x0 = 2 + k * 8;
    g.poly([[x0, 17], [x0 + 4, 2], [x0 + 16, 2], [x0 + 12, 17]], WOOD[1 + (k % 2)]);
    for (let y = 4; y < 17; y += 3) g.line(x0 + 1 + (17 - y) * 0.25, y, x0 + 13 + (17 - y) * 0.25, y, WOOD[0]);
  }
  ashTop(g, ASH[3], 2);
  g.outline(OUT);
  return g.rows();
}

// --- A sheep's skull in the turf, white, long ago. Flat. ---
function skull() {
  const g = new Grid(12, 8);
  g.oval(5, 4, 4, 2, '#ddd6c6');
  g.rect(8, 3, 3, 2, '#c8c0ae');
  g.set(4, 3, CHAR[0]); g.set(6, 3, CHAR[0]);
  g.line(2, 2, 0, 0, '#bdb6a6');
  g.line(7, 2, 9, 0, '#bdb6a6');
  return g.rows();
}

// --- Harebells: a tuft of the old turf that came through, with three little blue bells nodding. ---
function harebells(frame = 0) {
  const g = new Grid(12, 12);
  for (const [x, h] of [[3, 8], [6, 10], [9, 7]]) {
    g.line(x, 11, x + (frame % 2), 11 - h, TURF[2]);
    g.rect(x - 1 + (frame % 2), 11 - h, 3, 2, BLUE[1]);
    g.set(x + (frame % 2), 12 - h, BLUE[2]);
  }
  g.rect(1, 10, 10, 2, TURF[2]);
  return g.rows();
}

// --- An old fingerpost on the chalk track: one arm left, the words worn off it but the one cut deep: WATCH. ---
function fingerpost() {
  const g = new Grid(20, 34);
  g.rect(9, 6, 2, 28, WOOD[1]);
  g.rect(9, 6, 1, 28, WOOD[2]);
  g.poly([[11, 7], [19, 7], [19, 11], [11, 11]], PAINT[0]);
  g.rect(11, 7, 8, 1, PAINT[1]);
  for (let x = 12; x < 18; x += 2) g.set(x, 9, CHAR[1]);
  g.rect(8, 4, 4, 2, WOOD[2]);
  ashTop(g, ASH[3], 2);
  g.outline(OUT);
  return g.rows();
}

// --- The shepherd's winter store, in the secret under the barrow: his coat and crook hung on a peg driven
// into the chalk, a sack, a crock with a slate lid. ---
function winterStore(taken = false) {
  const g = new Grid(34, 34);
  // The peg, driven into the wall.
  g.rect(15, 4, 4, 2, WOOD[2]);
  g.set(18, 4, WOOD[3]);
  // The coat: a long brown smock, hung from its shoulders.
  g.poly([[9, 6], [25, 6], [27, 30], [7, 30]], '#6a5a44');
  g.poly([[9, 6], [25, 6], [24, 9], [10, 9]], '#857256');
  for (let y = 12; y < 30; y += 3) g.line(10, y, 24, y, '#5a4c3a');
  g.rect(16, 6, 2, 24, '#5a4c3a');
  if (!taken) {
    // The crook, leaning on the wall, its head over the peg.
    g.line(28, 33, 22, 2, WOOD[1]);
    g.line(22, 2, 19, 1, WOOD[1]);
    g.line(19, 1, 18, 4, WOOD[1]);
    g.set(23, 3, WOOD[3]);
  }
  // The sack and crock at its foot.
  g.oval(5, 30, 4, 3, '#8a7a5a');
  g.oval(29, 31, 3, 2, '#7a5a3a');
  g.rect(27, 28, 5, 1, STONE[2]);
  g.outline(OUT);
  return g.rows();
}

// --- The Watch: its tower's foot (the tower rises out of the top of the picture), round, flint and chalk,
// with a heavy door and a stone over it carved with a flame. Three tiles. ---
function watchTower() {
  const g = new Grid(48, 70);
  g.poly([[6, 69], [9, 0], [39, 0], [42, 69]], CHALK[1]);
  flintWork(g, 9, 0, 30, 69, 21);
  for (let y = 0; y < 69; y++) { g.set(38 + Math.floor(y / 30), y, CHALK[0]); g.set(10 - Math.floor(y / 30), y, CHALK[3]); }
  // Windows up it, deep and dark.
  for (const [x, y] of [[22, 6], [16, 26], [28, 40]]) { g.rect(x, y, 4, 8, CHAR[0]); g.rect(x, y, 4, 1, CHALK[3]); }
  // The door, oak, iron-bound, and the carved stone over it.
  g.rect(18, 50, 12, 19, WOOD[1]);
  for (const y of [54, 62]) g.rect(18, y, 12, 1, IRON[2]);
  g.rect(18, 50, 12, 1, WOOD[3]);
  g.set(27, 59, IRON[4]);
  g.rect(16, 45, 16, 5, CHALK[2]);
  g.rect(16, 45, 16, 1, CHALK[3]);
  g.oval(24, 47, 2, 1, '#c8a070');
  g.set(24, 45, '#c8a070');
  g.outline(OUT);
  drift(g, 3, 45, 69, 2);
  return g.rows();
}

// --- A warden's cottage: low flint walls, a thatch gone grey, a round window, a door painted green long ago.
// Three tiles. ---
function cottage(variant = 0) {
  const g = new Grid(48, 44);
  flintWork(g, 3, 18, 42, 25, 31 + variant);
  g.rect(3, 18, 42, 1, CHALK[3]);
  // Thatch.
  g.poly([[0, 20], [8, 3], [40, 3], [48, 20]], '#8a8070');
  for (let x = 2; x < 47; x += 2) g.line(x, 19, x + (x < 24 ? 3 : -3), 5, '#7a7062');
  g.rect(8, 3, 32, 2, '#a89e8a');
  ashTop(g, ASH[3], 2);
  // The door and window.
  g.rect(variant ? 9 : 31, 28, 8, 15, '#3e5a3a');
  g.rect(variant ? 9 : 31, 28, 8, 1, '#5a7a54');
  g.oval(variant ? 33 : 13, 30, 3, 3, CHAR[0]);
  g.set(variant ? 33 : 13, 30, '#c8a070');
  // A chimney, smoking a little (a fire kept in).
  g.rect(36, 0, 4, 6, CHALK[1]);
  g.rect(36, 0, 4, 1, CHALK[3]);
  g.outline(OUT);
  drift(g, 0, 47, 43, 2);
  return g.rows();
}

// --- The barn owls who keep the Watch, each about the height of a child: pale heart faces, dark eyes,
// golden backs. Frames: 0 still, 1 blink, 2 head turned (owls do). ---
function owl(kind = 'mabb', frame = 0) {
  const tall = kind === 'nettle' ? 14 : 20;
  const wide = kind === 'nettle' ? 12 : 16;
  const g = new Grid(wide + 4, tall + 4);
  const cx = Math.floor((wide + 4) / 2);
  const top = 2;
  // Body: golden-buff back, white front.
  g.oval(cx, top + tall * 0.62, wide / 2 - 1, tall * 0.36, OWL[1]);
  g.oval(cx, top + tall * 0.66, wide / 2 - 3, tall * 0.3, OWL[4]);
  for (let i = 0; i < 4; i++) g.set(cx - 2 + i * 1.5, top + tall * 0.6 + (i % 2) * 2, OWL[2]);
  // Head: the heart-shaped face.
  const hy = top + tall * 0.26;
  const turn = frame === 2 ? 1 : 0;
  g.oval(cx + turn, hy, wide / 2 - 2, tall * 0.22, OWL[2]);
  g.oval(cx + turn, hy + 1, wide / 2 - 3, tall * 0.18, OWL[4]);
  g.set(cx + turn, hy - tall * 0.16, OWL[2]);
  // Eyes: dark and round (shut, a line).
  const ey = Math.round(hy);
  for (const s of [-1, 1]) {
    const ex = cx + turn + s * Math.max(2, Math.round(wide / 6));
    if (frame === 1) g.set(ex, ey, OWL[0]);
    else { g.set(ex, ey, CHAR[0]); g.set(ex, ey - 1, CHAR[1]); }
  }
  g.set(cx + turn, ey + 2, '#c8a070');
  // Feet.
  g.rect(cx - 3, top + tall + 1, 2, 1, '#8a8070');
  g.rect(cx + 2, top + tall + 1, 2, 1, '#8a8070');
  // Mabb: spectacles and a grey shawl. Tor: a warden's scarf. Nettle: a scarf too big for her.
  if (kind === 'mabb') {
    g.set(cx - 4 + turn, ey, IRON[4]); g.set(cx - 2 + turn, ey + 1, IRON[4]);
    g.rect(cx - 1 + turn, ey - 1, 3, 1, IRON[4]);
    g.set(cx + 2 + turn, ey, IRON[4]); g.set(cx + 4 + turn, ey, IRON[4]);
    g.rect(cx - 6, top + tall * 0.48, 12, 3, '#8a8a8a');
    g.set(cx - 5, top + tall * 0.48 + 3, '#6a6a6a');
  } else {
    const c = kind === 'tor' ? '#7a2a20' : '#a8402c';
    g.rect(cx - (kind === 'tor' ? 5 : 5), top + tall * 0.46, kind === 'tor' ? 10 : 11, 2, c);
    g.rect(cx + 2, top + tall * 0.46 + 2, 2, kind === 'tor' ? 4 : 6, c);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The log book on its stand in the tower: open, the pages close-written, a quill in the gutter. ---
function logBook() {
  const g = new Grid(20, 24);
  g.rect(9, 10, 2, 13, WOOD[1]);
  g.rect(5, 22, 10, 2, WOOD[1]);
  g.poly([[1, 3], [19, 3], [18, 11], [2, 11]], WOOD[2]);
  g.rect(2, 2, 7, 8, '#e8e0c8');
  g.rect(11, 2, 7, 8, '#e8e0c8');
  for (let y = 3; y < 9; y++) { g.rect(3, y, 5, 1, y % 2 ? '#8a8270' : '#b8ae94'); g.rect(12, y, 5, 1, y % 2 ? '#b8ae94' : '#8a8270'); }
  g.rect(9, 2, 2, 8, '#a89e86');
  g.line(14, 0, 17, 4, '#f4ead8');
  g.outline(OUT);
  return g.rows();
}

// --- The telescope: brass, on a wooden tripod, pointed east out of the window. ---
function telescope() {
  const g = new Grid(26, 28);
  for (const [x0, x1] of [[6, 2], [8, 9], [10, 16]]) g.line(9, 14, x1, 27, WOOD[x0 === 8 ? 2 : 1]);
  g.thick(4, 13, 22, 6, 3, '#a8803a');
  g.line(4, 12, 22, 5, '#d8b060');
  g.rect(21, 4, 4, 5, '#8a6a2a');
  g.set(24, 6, '#c8d8e8');
  g.outline(OUT);
  return g.rows();
}

// --- The wardens' coats on a row of pegs: a hundred years of them, one for each who kept the Watch, the
// oldest faded nearly white, the newest still dark blue. Four tiles. ---
function coatRow() {
  const g = new Grid(64, 30);
  g.rect(0, 3, 64, 3, WOOD[1]);
  g.rect(0, 3, 64, 1, WOOD[3]);
  const shades = ['#c8c4bc', '#a8aab0', '#8a90a0', '#6a7690', '#4a5a80', '#2e3e6a'];
  shades.forEach((c, i) => {
    const x = 3 + i * 10;
    g.rect(x + 3, 2, 2, 4, WOOD[2]);
    g.poly([[x, 6], [x + 8, 6], [x + 9, 28], [x - 1, 28]], c);
    g.line(x + 4, 7, x + 4, 27, shades[Math.min(5, i + 1)]);
    g.rect(x + 1, 6, 6, 2, c);
    // A brass button or two still on, on the newer ones.
    if (i > 2) { g.set(x + 4, 12, '#c8a060'); g.set(x + 4, 17, '#c8a060'); }
  });
  g.outline(OUT);
  return g.rows();
}

// --- A glass cloche over a plant: a bell of old greenish glass, and under it, green. ---
function cloche(kind = 0, frame = 0) {
  const g = new Grid(16, 18);
  // The plant: a lettuce, beans on a twig, a little apple seedling.
  if (kind === 0) { g.oval(8, 13, 4, 3, GREEN[2]); g.oval(8, 12, 2, 2, GREEN[3]); g.set(7, 11, GREEN[4]); }
  else if (kind === 1) { g.line(8, 16, 8, 5, WOOD[1]); for (const y of [7, 10, 13]) { g.rect(6, y, 2, 2, GREEN[2]); g.rect(9, y + 1, 2, 2, GREEN[3]); } }
  else { g.line(8, 16, 8, 8, WOOD[2]); g.oval(8, 8, 3, 2, GREEN[3]); g.set(6, 9, GREEN[2]); }
  // The bell.
  for (let y = 2; y < 17; y++) {
    const w = y < 5 ? 3 + y : 7;
    g.set(8 - w, y, GLASS[0]);
    g.set(8 + w, y, GLASS[0]);
  }
  g.rect(5, 2, 7, 1, GLASS[1]);
  g.rect(7, 0, 3, 2, GLASS[0]);
  // The shine on the glass (it moves a little, catching the sky).
  g.line(4 + (frame % 2), 5, 4 + (frame % 2), 12, GLASS[2]);
  g.rect(1, 16, 15, 2, '#5a4a3a');
  return g.rows();
}

// --- A water butt by the garden, a dipper on its rim. ---
function waterButt() {
  const g = new Grid(14, 20);
  g.rect(2, 5, 10, 15, WOOD[1]);
  for (const y of [7, 13, 18]) g.rect(1, y, 12, 1, IRON[2]);
  g.rect(2, 5, 10, 1, '#3a4a50');
  g.line(10, 3, 13, 6, WOOD[2]);
  g.outline(OUT);
  return g.rows();
}

// --- Then and now: the picture on the tower wall. The downs green under a blue sky, the beacon towers on
// the tops, and on the hillside facing the Watch, a white horse, galloping. Two tiles, on the wall. ---
function thenBoard() {
  const g = new Grid(32, 22);
  g.rect(0, 0, 32, 22, WOOD[1]);
  g.rect(2, 2, 28, 18, '#8ab0d0');
  g.poly([[2, 14], [10, 8], [18, 11], [26, 7], [30, 9], [30, 20], [2, 20]], GREEN[2]);
  g.poly([[2, 17], [12, 13], [22, 15], [30, 13], [30, 20], [2, 20]], GREEN[1]);
  // The horse on the far hill: a few white strokes.
  g.line(13, 11, 19, 10, '#f4f0e4');
  g.line(19, 10, 21, 8, '#f4f0e4');
  g.line(14, 11, 12, 14, '#f4f0e4');
  g.line(18, 10, 20, 13, '#f4f0e4');
  g.line(13, 11, 11, 10, '#f4f0e4');
  // A tower on a top.
  g.rect(25, 4, 2, 4, '#c8c4b8');
  g.set(25, 3, HOT[4]);
  g.outline(OUT);
  return g.rows();
}

// --- The stores' counter: a trestle under the cottage eaves with what the Watch has to sell on it. ---
function storesTable() {
  const g = new Grid(32, 18);
  g.rect(1, 6, 30, 3, WOOD[2]);
  g.rect(1, 6, 30, 1, WOOD[3]);
  for (const x of [3, 27]) g.rect(x, 9, 2, 9, WOOD[1]);
  g.oval(7, 5, 3, 2, '#c8a060');
  g.rect(13, 2, 5, 4, '#8a7a5a');
  g.rect(21, 3, 6, 3, '#5a6a8a');
  g.set(23, 2, '#c8c4bc');
  g.outline(OUT);
  return g.rows();
}

// --- The dipping place at the dew pond's edge: a flat stone laid into the bank, worn hollow. Flat. ---
function dipStone() {
  const g = new Grid(18, 10);
  g.oval(9, 5, 8, 4, '#8a867a');
  g.oval(9, 4, 6, 2, '#a8a497');
  g.oval(9, 4, 3, 1, '#7a9aa0');
  g.set(7, 4, '#c8d8d8');
  g.outline(OUT);
  return g.rows();
}

// --- The downs' fire gate across the drove road: an iron bar gate between two flint posts, its bar hung on
// chains that run up and away (to the beacons' cages). Two tiles. Open, the bar is up. ---
function fireGate(open) {
  const g = new Grid(34, 34);
  for (const x0 of [0, 28]) { flintWork(g, x0, 6, 6, 28, 41 + x0); g.rect(x0, 5, 6, 2, CHALK[3]); }
  // The chains, going up out of the picture.
  g.line(3, 0, 3, 5, IRON[3]);
  g.line(30, 0, 30, 5, IRON[3]);
  if (open) {
    g.rect(6, 6, 22, 2, IRON[2]);
    g.rect(6, 6, 22, 1, IRON[4]);
  } else {
    for (let x = 7; x < 28; x += 3) { g.rect(x, 10, 1, 23, IRON[1]); g.set(x, 10, IRON[3]); }
    for (const y of [12, 22]) g.rect(6, y, 22, 2, IRON[2]);
    g.rect(6, 31, 22, 2, IRON[0]);
  }
  ashTop(g, ASH[3], 3);
  g.outline(OUT);
  return g.rows();
}

export const DN_PROP_SPRITES = {
  dn_dip: dipStone(),
  dn_fire_gate: fireGate(false),
  dn_fire_gate_open: fireGate(true),
  dn_beacon: beaconTower(false),
  dn_beacon_lit: beaconTower(true, 0),
  dn_far_beacon: farBeacon(false),
  dn_far_beacon_lit: farBeacon(true, 0),
  dn_smoulder: smoulderRoot(0),
  dn_cart: cart(),
  dn_hut: shepherdsHut(),
  dn_thorn: thornTree(),
  dn_barrow_door: barrowDoor(),
  dn_vent_stone: ventStone(),
  dn_fold_gate: foldGate(false),
  dn_fold_gate_open: foldGate(true),
  dn_marker: markerStone(0),
  dn_boots: bootPrints(),
  dn_hurdles: hurdles(),
  dn_skull: skull(),
  dn_harebells: harebells(0),
  dn_fingerpost: fingerpost(),
  dn_winter_store: winterStore(false),
  dn_winter_store_taken: winterStore(true),
  wt_tower: watchTower(),
  wt_cottage: cottage(0),
  wt_cottage_b: cottage(1),
  wt_mabb: owl('mabb', 0),
  wt_tor: owl('tor', 0),
  wt_nettle: owl('nettle', 0),
  wt_log_book: logBook(),
  wt_telescope: telescope(),
  wt_coats: coatRow(),
  wt_cloche: cloche(0),
  wt_cloche_b: cloche(1),
  wt_cloche_c: cloche(2),
  wt_butt: waterButt(),
  wt_then_board: thenBoard(),
  wt_stores: storesTable(),
};

// Things that move: the beacon lit (and its far answer), the smouldering root, the marker's rag, the
// harebells, the owls blinking and turning their heads, the shine on the cloches.
export const DN_BEACON_LIT_SPRITES = { f1: beaconTower(true, 0), f2: beaconTower(true, 1), f3: beaconTower(true, 2) };
export const DN_FAR_BEACON_LIT_SPRITES = { f1: farBeacon(true, 0), f2: farBeacon(true, 1) };
export const DN_BEACON_FLAMES_SPRITES = { f1: beaconFlames(0), f2: beaconFlames(1), f3: beaconFlames(2) };
export const DN_SMOULDER_SPRITES = { f1: smoulderRoot(0), f2: smoulderRoot(1), f3: smoulderRoot(2) };
export const DN_MARKER_SPRITES = { f1: markerStone(0), f2: markerStone(1) };
export const DN_HAREBELLS_SPRITES = { f1: harebells(0), f2: harebells(1) };
export const WT_MABB_SPRITES = { f1: owl('mabb', 0), f2: owl('mabb', 0), f3: owl('mabb', 0), f4: owl('mabb', 1), f5: owl('mabb', 0), f6: owl('mabb', 2), f7: owl('mabb', 2), f8: owl('mabb', 0) };
export const WT_TOR_SPRITES = { f1: owl('tor', 0), f2: owl('tor', 0), f3: owl('tor', 1), f4: owl('tor', 0), f5: owl('tor', 2), f6: owl('tor', 0) };
export const WT_NETTLE_SPRITES = { f1: owl('nettle', 0), f2: owl('nettle', 2), f3: owl('nettle', 0), f4: owl('nettle', 1), f5: owl('nettle', 2), f6: owl('nettle', 0) };
export const WT_CLOCHE_SPRITES = { f1: cloche(0, 0), f2: cloche(0, 1) };

export const DN_FOOTPRINTS = {
  dn_fire_gate: 2, dn_fire_gate_open: 2, dn_dip: 1,
  dn_beacon: 2, dn_beacon_lit: 2, dn_cart: 2, dn_hut: 3, dn_thorn: 2, dn_barrow_door: 3, dn_fold_gate: 2,
  dn_fold_gate_open: 2, dn_hurdles: 2, dn_winter_store: 2, dn_winter_store_taken: 2,
  wt_tower: 3, wt_cottage: 3, wt_cottage_b: 3, wt_coats: 4, wt_then_board: 2, wt_stores: 2, wt_telescope: 2,
};
