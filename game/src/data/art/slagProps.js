// Props for Chapter 6's SLAG RIVERS (area 11, rooms `sr_*`) and SLAGSIDE, the salamander potters' village
// (11a, rooms `ss_*`). The red country: black banks, slow rivers of glowing slag, the green land's old
// smelter in ruins, iron chains and ladles over a gorge; then a village built into a warm cliff, glazed in
// every colour, pots firing in the vents. Drawn like ashProps.js / emberProps.js (their painter and their
// palette). Every id starts `sr_` or `ss_`. (draft, 24 November 2026)

import { AR_PALETTE, Grid, roll, OUT, STONE, WOOD } from './ashProps.js';

export const SR_PALETTE = AR_PALETTE;
// (Slagside's animations look their palette up by their own prefix.)
export const SS_PALETTE = AR_PALETTE;

const BASALT = ['#141110', '#1f1b1a', '#2a2523', '#36302e', '#4a4240'];
const HOT = ['#5a1a0a', '#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070', '#fff0a0'];
const IRON = ['#141212', '#262222', '#3a3434', '#56504c', '#746c66'];
const RUST = ['#4a2014', '#6a3018', '#8a4424', '#a85c34'];
const CLINK = ['#2a201c', '#3e342f', '#564640'];
const CRUST = ['#3a3430', '#5a524c', '#6e6660', '#8a827a'];
const CHALK = ['#c8c4bc', '#e8e4dc'];
const BRICK = ['#4a2418', '#6a3020', '#844030', '#9a5440'];
// Slagside's glazes: every colour, the first real colour for a long way.
const GLAZE = {
  teal: ['#163a3a', '#226058', '#3a8a7a', '#6ab4a2'],
  blue: ['#1a2a5a', '#2a4a8a', '#4a6ab4', '#8aa4dc'],
  ochre: ['#6a4a12', '#9a6a1a', '#c8942a', '#ecc45a'],
  plum: ['#3a1a3a', '#5a2a5a', '#844a84', '#b07ab0'],
  red: ['#5a1a12', '#8a2a1a', '#b84a2a', '#e07a4a'],
  green: ['#1e3a1a', '#2e5a22', '#4a8a34', '#86c05a'],
  cream: ['#8a7a5a', '#b0a07a', '#d8c8a0', '#f0e8cc'],
};
const GLAZES = Object.values(GLAZE);
// The salamanders: glossy black, spotted yellow and orange.
const SAL = ['#0e0c10', '#1e1a22', '#2e2834', '#46404c'];
const SPOT = ['#c87a12', '#ecb02a', '#ffd860'];
const APRON = ['#5a4a3a', '#7a6650', '#9a8468'];

// The red of the slag lighting the underside of a thing.
function underRim(g, c = '#6a2a18') {
  for (let x = 0; x < g.w; x++) {
    for (let y = g.h - 1; y >= 0; y--) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

// A low mound of black ground where something stands.
function base(g, x0, x1, y, rise = 2) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x * 7) * 0.6);
    g.rect(x, top, 1, y - top + 1, BASALT[2]);
    g.set(x, top, BASALT[3]);
  }
}

// --- A seam in the slag Ves could cool: a thin lip of darker crust along a narrow run. Flat. ---
// (4 Dec 2026) Bare now: the dark streak it had read as a black line stuck on the screen. The seam is just slag
// till Ves cools it (slagRivers.js draws the glass).
function seam() {
  const g = new Grid(16, 16);
  return g.rows();
}

// --- Where a drip of the slag falls hits the ledge: a splash crater, ringed with spatter. Flat. ---
function dripPit() {
  const g = new Grid(16, 12);
  g.oval(8, 7, 6, 3, BASALT[0]);
  g.oval(8, 7, 4, 2, HOT[1]);
  g.oval(8, 7, 2, 1, HOT[3]);
  for (const [x, y] of [[1, 5], [14, 6], [3, 10], [12, 10], [8, 2]]) g.set(x, y, CLINK[2]);
  return g.rows();
}

// --- A footbridge post burnt to a black stump, a scrap of plank still bolted on. ---
function stump(seed = 0) {
  const g = new Grid(12, 24);
  g.rect(4, 6, 4, 16, BASALT[1]);
  g.rect(4, 6, 1, 16, BASALT[3]);
  for (let y = 6; y < 22; y += 3) g.set(5 + (y % 2), y, HOT[1]);
  g.poly([[3, 6], [5, 2 + seed], [7, 4], [9, 1], [9, 6]], BASALT[0]);
  g.rect(7, 12, 5, 2, WOOD[1]);
  g.set(8, 12, IRON[3]);
  g.outline(OUT);
  base(g, 1, 10, 23, 1);
  return g.rows();
}

// --- The old smelter: a ruined furnace house, three walls of brick, roof gone, and the furnace's great
// stone mouth in the middle, black inside, a tongue of old slag frozen running out of it. 4 tiles. ---
function smelter() {
  const g = new Grid(64, 58);
  // The back wall, broken off ragged.
  for (let x = 2; x < 62; x++) {
    const top = 8 + Math.round(Math.abs(Math.sin(x * 0.31)) * 7 + roll(x) * 4);
    g.rect(x, top, 1, 40 - top, BRICK[1 + ((x >> 2) % 2)]);
  }
  for (let y = 12; y < 40; y += 4) for (let x = 2 + ((y >> 2) % 2) * 3; x < 62; x += 6) g.rect(x, y, 5, 1, BRICK[0]);
  // The furnace: a squat tower of stone with a round mouth.
  g.poly([[16, 56], [18, 14], [24, 6], [40, 6], [46, 14], [48, 56]], STONE[1]);
  g.poly([[19, 56], [21, 16], [26, 9], [38, 9], [43, 16], [45, 56]], STONE[2]);
  for (let y = 12; y < 54; y += 5) g.line(20, y, 44, y, STONE[0]);
  g.oval(32, 38, 10, 10, OUT);
  g.oval(32, 38, 8, 9, BASALT[0]);
  g.oval(32, 44, 5, 3, HOT[0]);
  // The arch stones round the mouth.
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.35) g.rect(Math.round(32 + Math.cos(a) * 11), Math.round(38 + Math.sin(a) * 11), 3, 2, STONE[3]);
  // The tongue of old slag frozen running out over the sill.
  g.poly([[26, 48], [38, 48], [42, 57], [22, 57]], CLINK[1]);
  for (let x = 24; x < 41; x += 3) g.set(x, 52 + (x % 2), HOT[1]);
  // Side walls in the front, low and broken.
  g.rect(2, 40, 12, 16, BRICK[2]);
  g.rect(50, 42, 12, 14, BRICK[2]);
  for (let y = 42; y < 56; y += 4) { g.rect(2, y, 12, 1, BRICK[0]); g.rect(50, y, 12, 1, BRICK[0]); }
  g.outline(OUT);
  underRim(g);
  return g.rows();
}

// --- The smelter's tin sign on its post: rusted through, but the painting shows where the rust hasn't
// got: a little green hill, a wheel, and a man with an iron bar (then and now, light). ---
function tinSign() {
  const g = new Grid(22, 30);
  g.rect(10, 12, 2, 17, WOOD[1]);
  g.rect(10, 12, 1, 17, WOOD[2]);
  g.rect(1, 1, 20, 12, RUST[1]);
  g.rect(1, 1, 20, 1, RUST[3]);
  // What's left of the painting: a green hill, a sky going up.
  g.poly([[3, 11], [9, 6], [15, 8], [19, 11]], GLAZE.green[2]);
  g.rect(3, 3, 6, 3, GLAZE.blue[3]);
  g.oval(14, 8, 2, 2, IRON[3]);
  for (let i = 0; i < 9; i++) g.set(2 + Math.floor(roll(i * 7) * 18), 2 + Math.floor(roll(i * 3) * 10), RUST[0]);
  g.set(20, 12, RUST[2]);
  g.outline(OUT);
  base(g, 6, 15, 29, 1);
  return g.rows();
}

// --- A low stone at the side of the way with a chalk arrow on it, at a child's height. ---
function chalkStone(kind = 'arrow') {
  const g = new Grid(16, 14);
  g.oval(8, 8, 7, 5, BASALT[2]);
  g.oval(7, 7, 5, 3, BASALT[3]);
  if (kind === 'arrow') {
    g.line(3, 8, 11, 8, CHALK[1]);
    g.line(9, 6, 11, 8, CHALK[1]);
    g.line(9, 10, 11, 8, CHALK[1]);
  } else if (kind === 'smiley') {
    g.set(5, 6, CHALK[1]); g.set(9, 6, CHALK[1]);
    g.line(4, 9, 6, 10, CHALK[0]); g.line(6, 10, 9, 10, CHALK[0]); g.line(9, 10, 10, 9, CHALK[0]);
  } else {
    // THIS WAY, in two scrawls.
    for (let x = 3; x < 13; x++) if (roll(x * 5) < 0.75) g.set(x, 6, CHALK[1]);
    for (let x = 4; x < 12; x++) if (roll(x * 9) < 0.75) g.set(x, 9, CHALK[0]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The toad rock: a lump of black rock everybody thinks is a toad. Two dints for eyes, a mouth line,
// a crust of clinker on its back. It isn't a toad. 3 tiles. ---
function toadRock() {
  const g = new Grid(46, 32);
  g.oval(23, 21, 20, 10, BASALT[2]);
  g.oval(21, 18, 16, 8, BASALT[3]);
  g.oval(14, 12, 6, 5, BASALT[3]);
  g.oval(32, 12, 6, 5, BASALT[3]);
  g.oval(14, 11, 2, 2, BASALT[0]);
  g.oval(32, 11, 2, 2, BASALT[0]);
  g.set(13, 10, BASALT[4]);
  g.set(31, 10, BASALT[4]);
  g.line(10, 22, 36, 22, BASALT[0]);
  for (let i = 0; i < 12; i++) g.oval(10 + Math.floor(roll(i * 5) * 26), 16 + Math.floor(roll(i * 7) * 5), 1, 1, CLINK[2]);
  g.outline(OUT);
  underRim(g);
  return g.rows();
}

// --- An iron post at the pool's edge with the end of the old boom chained to it, snapped. ---
function boomPost() {
  const g = new Grid(26, 28);
  g.rect(4, 4, 5, 22, IRON[2]);
  g.rect(4, 4, 1, 22, IRON[4]);
  g.rect(3, 3, 7, 2, IRON[3]);
  // The chain going off, three links, the last one broken open.
  for (let i = 0; i < 4; i++) {
    const x = 10 + i * 4;
    const y = 12 + i * 2;
    g.rect(x, y, 3, 2, i % 2 ? RUST[2] : IRON[3]);
    if (i < 3) g.set(x + 1, y, OUT);
  }
  g.set(25, 19, RUST[3]);
  g.outline(OUT);
  base(g, 1, 12, 27, 1);
  return g.rows();
}

// --- An iron fire-basket on three legs: dead, or lit (two frames). ---
function brazier(lit, frame = 0) {
  const g = new Grid(18, 26);
  g.line(4, 25, 7, 14, IRON[2]);
  g.line(13, 25, 10, 14, IRON[2]);
  g.line(9, 25, 9, 14, IRON[1]);
  g.rect(3, 10, 12, 5, IRON[2]);
  for (let x = 4; x < 14; x += 2) g.set(x, 11, IRON[0]);
  g.rect(3, 10, 12, 1, IRON[4]);
  if (lit) {
    g.oval(9, 9, 5, 2, HOT[3]);
    const tips = frame ? [[6, 3], [9, 1], [12, 4]] : [[6, 4], [9, 2], [12, 3]];
    for (const [x, y] of tips) { g.line(x, 9, x, y, HOT[4]); g.set(x, y, HOT[6]); }
    g.oval(9, 8, 3, 1, HOT[5]);
  } else {
    g.oval(9, 9, 5, 2, CLINK[1]);
    g.set(7, 9, CLINK[2]);
    g.set(11, 9, BASALT[4]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- An iron post with a ring at the top, where a chain is made fast. ---
function chainPost() {
  const g = new Grid(12, 26);
  g.rect(4, 6, 4, 18, IRON[2]);
  g.rect(4, 6, 1, 18, IRON[4]);
  g.oval(6, 4, 3, 3, IRON[3]);
  g.oval(6, 4, 1, 1, null);
  g.rect(2, 22, 8, 2, IRON[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The windlass furnace at the end of the ladle bridge: a little brick firebox under a great iron
// drum, the chains of the ladles wound round it. Lit, the drum turns and the chains come up. 2 tiles. ---
function windlass(lit, frame = 0) {
  const g = new Grid(36, 36);
  // The firebox.
  g.rect(4, 18, 28, 16, BRICK[1]);
  for (let y = 20; y < 34; y += 3) for (let x = 4 + ((y / 3) % 2) * 2; x < 32; x += 5) g.rect(x, y, 4, 1, BRICK[0]);
  g.rect(12, 24, 12, 9, OUT);
  g.rect(13, 25, 10, 8, lit ? HOT[3] : BASALT[0]);
  if (lit) { g.rect(14, 27, 8, 5, HOT[4 + (frame % 2)]); g.rect(16, 29, 4, 3, HOT[6]); }
  // The drum on its two cheeks.
  g.rect(3, 6, 4, 13, IRON[2]);
  g.rect(29, 6, 4, 13, IRON[2]);
  g.rect(6, 8, 24, 8, IRON[3]);
  for (let x = 7; x < 30; x += 2) g.rect(x, 8 + ((x + frame) % 3 === 0 ? 1 : 0), 1, 7, IRON[1]);
  g.rect(6, 8, 24, 1, IRON[4]);
  g.oval(5, 12, 2, 2, IRON[4]);
  g.oval(31, 12, 2, 2, IRON[4]);
  // A handle crank.
  g.line(33, 12, 35, 5 + frame, IRON[3]);
  g.outline(OUT);
  return g.rows();
}

// --- A ladle off the old smelting chain: an iron pot as big as a bath, hanging by its bail. ---
function ladle() {
  const g = new Grid(18, 18);
  g.line(3, 6, 9, 0, IRON[3]);
  g.line(15, 6, 9, 0, IRON[3]);
  g.oval(9, 11, 7, 5, IRON[2]);
  g.oval(9, 9, 6, 2, IRON[1]);
  g.oval(9, 9, 4, 1, CLINK[1]);
  g.rect(3, 10, 1, 4, IRON[4]);
  g.set(15, 12, RUST[2]);
  g.outline(OUT);
  return g.rows();
}

// --- The kettle's mouth: the top of a cinder cone, a ring of clinker round a pit of boiling slag. 3 tiles. ---
function kettleMouth(frame = 0) {
  const g = new Grid(48, 30);
  g.oval(24, 18, 22, 11, CLINK[1]);
  g.oval(24, 17, 19, 9, CLINK[2]);
  g.oval(24, 17, 14, 6, BASALT[0]);
  g.oval(24, 18, 12, 5, HOT[1]);
  g.oval(24, 18, 9, 3, HOT[2 + (frame % 2)]);
  for (let i = 0; i < 6; i++) {
    const x = 14 + Math.floor(roll(i * 9 + frame) * 20);
    const y = 15 + Math.floor(roll(i * 5 + frame * 3) * 5);
    g.oval(x, y, 1, 1, HOT[4 + (i % 3)]);
  }
  for (let i = 0; i < 10; i++) g.set(4 + Math.floor(roll(i * 13) * 40), 12 + Math.floor(roll(i * 11) * 14), CLINK[0]);
  g.outline(OUT);
  return g.rows();
}

// --- A stack of glazed pots, every colour. ---
function potStack(seed = 0) {
  const g = new Grid(22, 26);
  const pots = [[6, 20, 5, 5], [16, 20, 5, 5], [11, 11, 5, 5], [11, 3, 3, 3]];
  pots.forEach(([x, y, rx, ry], i) => {
    const c = GLAZES[(i + seed) % GLAZES.length];
    g.oval(x, y, rx, ry, c[1]);
    g.oval(x - 1, y - 1, rx - 2, ry - 2, c[2]);
    g.set(x - rx + 2, y - 2, c[3]);
    g.rect(x - rx + 2, y - ry, rx * 2 - 3, 1, c[0]);
  });
  g.outline(OUT);
  return g.rows();
}

// --- A potter's house built into the cliff: a front of fired brick, a door and a round window, and a roof of
// glazed tiles in rows of colour. The cliff's black rock wraps round its back. 3 tiles. ---
function house(seed = 0) {
  const g = new Grid(54, 48);
  // The cliff behind, round its shoulders.
  g.poly([[0, 47], [0, 6], [8, 0], [46, 0], [53, 6], [53, 47]], BASALT[1]);
  for (let x = 3; x < 52; x += 4) g.rect(x, 2, 1, 44, BASALT[0]);
  // The front.
  g.rect(6, 22, 42, 25, BRICK[2]);
  for (let y = 24; y < 47; y += 3) for (let x = 6 + ((y / 3) % 2) * 3; x < 48; x += 6) g.rect(x, y, 5, 1, BRICK[1]);
  // The roof: glazed tiles, rows of two colours, an overhang.
  const a = GLAZES[seed % GLAZES.length];
  const b = GLAZES[(seed + 3) % GLAZES.length];
  for (let row = 0; row < 5; row++) {
    const y = 10 + row * 3;
    const inset = 5 - row;
    const c = row % 2 ? a : b;
    for (let x = inset + 2; x < 52 - inset; x += 3) { g.rect(x, y, 3, 3, c[1]); g.set(x, y, c[3]); g.set(x + 2, y + 2, c[0]); }
  }
  g.rect(3, 25, 48, 1, OUT);
  // Door and window.
  g.rect(22, 32, 10, 15, WOOD[1]);
  g.rect(22, 32, 10, 1, WOOD[3]);
  for (let x = 23; x < 32; x += 3) g.rect(x, 33, 1, 14, WOOD[0]);
  g.oval(39, 33, 4, 4, OUT);
  g.oval(39, 33, 3, 3, '#ffb060');
  g.rect(39, 30, 1, 7, WOOD[1]);
  g.rect(36, 33, 7, 1, WOOD[1]);
  // A pot on the step.
  const p = GLAZES[(seed + 5) % GLAZES.length];
  g.oval(13, 43, 3, 3, p[1]);
  g.oval(12, 42, 1, 1, p[3]);
  g.outline(OUT);
  return g.rows();
}

// --- Pots firing in a vent in the street: a little ring of stones over a vent, three pots in the heat. ---
function ventKiln(frame = 0) {
  const g = new Grid(22, 22);
  g.oval(11, 17, 9, 4, BASALT[2]);
  g.oval(11, 17, 7, 3, HOT[1 + (frame % 2)]);
  for (const [x, i] of [[6, 0], [11, 1], [16, 2]]) {
    const c = GLAZES[(i * 2 + 1) % GLAZES.length];
    g.oval(x, 12, 3, 4, c[1]);
    g.oval(x - 1, 11, 1, 2, c[2]);
    g.rect(x - 2, 8, 4, 1, c[0]);
  }
  for (let i = 0; i < 3; i++) g.set(5 + i * 6, 4 - ((frame + i) % 3), HOT[5]);
  for (let x = 2; x < 21; x += 4) g.oval(x, 19, 1, 1, STONE[2]);
  g.outline(OUT);
  return g.rows();
}

// --- Mother Ochre's stall: a counter of fired brick under an awning of glazed tiles on two iron poles, pots
// and a rack of blades and spears in a jar. 3 tiles. ---
function stall() {
  const g = new Grid(50, 40);
  g.rect(4, 6, 2, 32, IRON[2]);
  g.rect(44, 6, 2, 32, IRON[2]);
  for (let row = 0; row < 3; row++) {
    const c = [GLAZE.ochre, GLAZE.teal, GLAZE.red][row];
    for (let x = 2; x < 48; x += 3) { g.rect(x, 3 + row * 3, 3, 3, c[1]); g.set(x, 3 + row * 3, c[3]); }
  }
  g.rect(1, 12, 48, 1, OUT);
  g.rect(6, 26, 38, 12, BRICK[2]);
  g.rect(6, 26, 38, 2, BRICK[3]);
  for (let x = 8; x < 44; x += 6) g.rect(x, 30, 1, 8, BRICK[1]);
  // On the counter: pots, and a jar of blades.
  [[12, 22, 'blue'], [20, 23, 'plum'], [36, 22, 'green']].forEach(([x, y, k]) => { g.oval(x, y, 3, 3, GLAZE[k][1]); g.oval(x - 1, y - 1, 1, 1, GLAZE[k][3]); });
  g.oval(28, 22, 3, 3, GLAZE.cream[1]);
  for (const [x, h] of [[27, 10], [29, 12], [28, 8]]) { g.rect(x, 22 - h, 1, h, IRON[4]); g.set(x, 22 - h, '#d8e0e8'); }
  g.outline(OUT);
  return g.rows();
}

// --- The big communal kiln on the terrace: a beehive of brick over the biggest vent, glowing at its door. 3 tiles. ---
function bigKiln(frame = 0) {
  const g = new Grid(54, 50);
  g.oval(27, 30, 24, 20, BRICK[2]);
  g.oval(24, 26, 18, 14, BRICK[3]);
  for (let y = 14; y < 50; y += 4) for (let x = 6 + ((y / 4) % 2) * 3; x < 50; x += 6) if (g.get(x, y)) g.rect(x, y, 5, 1, BRICK[1]);
  g.rect(0, 46, 54, 4, null);
  g.rect(3, 44, 48, 3, BASALT[2]);
  // The door: an arch, the fire behind it.
  g.oval(27, 38, 8, 8, OUT);
  g.rect(19, 38, 17, 7, OUT);
  g.oval(27, 39, 6, 6, HOT[2]);
  g.rect(21, 39, 13, 5, HOT[2]);
  g.oval(27, 41, 4, 3, HOT[4 + (frame % 2)]);
  g.oval(27, 42, 2, 1, HOT[6]);
  // A chimney hole at the top, heat shimmer.
  g.oval(27, 10, 3, 1, OUT);
  g.set(26, 7 - (frame % 2), HOT[5]);
  g.outline(OUT);
  return g.rows();
}

// --- A salamander: glossy black, yellow and orange spots, a long tail. `kind`: 'ochre' (Mother Ochre, old,
// big, a glaze-spattered apron and a headscarf), 'potter' (an apron, clay to the elbows), 'child' (small,
// no apron), 'elder' (sitting, a shawl). Frames: 0 still, 1 blink, 2 tail flick. ---
function salamander(kind = 'potter', frame = 0) {
  const small = kind === 'child';
  const g = new Grid(20, small ? 16 : 22);
  const h = small ? 16 : 22;
  const cx = 10;
  const by = h - 2;
  // The tail, curling along the floor.
  const flick = frame === 2 ? -1 : 0;
  g.line(cx + 2, by, cx + 7, by - 1, SAL[1]);
  g.line(cx + 7, by - 1, cx + 9, by - 3 + flick, SAL[1]);
  if (kind === 'elder') {
    // Sitting: a round body, a shawl over it.
    g.oval(cx, by - 5, 6, 5, SAL[2]);
    g.poly([[cx - 6, by - 2], [cx - 5, by - 9], [cx + 5, by - 9], [cx + 6, by - 2]], GLAZE.plum[1]);
    for (let x = cx - 5; x < cx + 6; x += 2) g.set(x, by - 2, GLAZE.plum[3]);
  } else {
    const bodyH = small ? 4 : 6;
    g.oval(cx, by - bodyH, small ? 3 : 4, bodyH, SAL[2]);
    // Legs.
    g.rect(cx - 4, by - 1, 2, 1, SAL[1]);
    g.rect(cx + 2, by - 1, 2, 1, SAL[1]);
    // Arms.
    g.rect(cx - (small ? 4 : 5), by - bodyH - 2, 1, small ? 3 : 4, SAL[2]);
    g.rect(cx + (small ? 4 : 5), by - bodyH - 2, 1, small ? 3 : 4, SAL[2]);
    if (kind === 'potter' || kind === 'ochre') {
      const ap = kind === 'ochre' ? GLAZE.cream : APRON;
      g.rect(cx - 3, by - bodyH - 2, 7, bodyH + 1, ap[1]);
      g.rect(cx - 3, by - bodyH - 2, 7, 1, ap[2]);
      // Clay to the elbows / glaze spatter.
      if (kind === 'potter') { g.set(cx - 5, by - bodyH, CRUST[2]); g.set(cx + 5, by - bodyH, CRUST[2]); }
      else for (const [x, y, k] of [[cx - 2, by - 4, 'teal'], [cx + 2, by - 6, 'blue'], [cx, by - 3, 'red']]) g.set(x, y, GLAZE[k][2]);
    }
  }
  // The head: round and flat, wide mouth, two bright eyes.
  const hy = kind === 'elder' ? by - 11 : small ? by - 10 : by - 14;
  g.oval(cx, hy, small ? 3 : 4, small ? 2 : 3, SAL[2]);
  g.rect(cx - 2, hy - (small ? 2 : 3), 5, 1, SAL[3]);
  g.line(cx - 2, hy + 1, cx + 2, hy + 1, SAL[0]);
  const eye = frame === 1 ? SAL[3] : '#f0e8a0';
  g.set(cx - 2, hy - 1, eye);
  g.set(cx + 2, hy - 1, eye);
  // The spots.
  const spots = [[cx - 2, hy + 2], [cx + 3, hy - 2], [cx - 3, hy - 1], [cx + 1, by - 2], [cx + 6, by - 1], [cx - 3, by - 6], [cx + 3, by - 5]];
  spots.forEach(([x, y], i) => { if (g.get(x, y) === SAL[2] || g.get(x, y) === SAL[1]) g.set(x, y, SPOT[i % 3]); });
  if (kind === 'ochre') {
    // A headscarf, knotted.
    g.rect(cx - 4, hy - 3, 9, 2, GLAZE.red[2]);
    g.set(cx + 5, hy - 2, GLAZE.red[1]);
    g.set(cx + 6, hy - 1, GLAZE.red[1]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The glaze table on the terrace: a board on trestles, pots of glaze in every colour, a blank plate and
// brushes. 2 tiles. ---
function glazeTable() {
  const g = new Grid(32, 22);
  g.rect(2, 8, 28, 4, WOOD[2]);
  g.rect(2, 8, 28, 1, WOOD[3]);
  g.rect(4, 12, 2, 9, WOOD[1]);
  g.rect(26, 12, 2, 9, WOOD[1]);
  GLAZES.slice(0, 6).forEach((c, i) => { g.oval(5 + i * 3, 6, 1, 1, c[2]); });
  g.oval(24, 6, 4, 2, GLAZE.cream[3]);
  g.oval(24, 6, 2, 1, GLAZE.cream[2]);
  g.line(22, 3, 21, 7, WOOD[3]);
  g.outline(OUT);
  return g.rows();
}

// --- A plate hung on a peg: the land as it was, green hills, blue sky, white sheep. Hung on the wall. ---
function plate(kind = 0) {
  const g = new Grid(14, 16);
  g.rect(6, 0, 2, 3, WOOD[1]);
  g.oval(7, 9, 6, 6, GLAZE.cream[2]);
  g.oval(7, 9, 5, 5, GLAZE.blue[3]);
  if (kind === 1) {
    // Yours: a big blob of a picture, every colour at once.
    g.oval(5, 9, 2, 2, GLAZE.red[2]);
    g.oval(9, 8, 2, 1, GLAZE.ochre[3]);
    g.line(3, 12, 11, 11, GLAZE.green[2]);
    g.set(7, 6, GLAZE.plum[2]);
  } else {
    g.poly([[2, 13], [5, 8], [9, 10], [12, 13]], GLAZE.green[2]);
    g.set(5, 11, GLAZE.cream[3]);
    g.set(8, 11, GLAZE.cream[3]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- A row of painted plates on a rail, as an inn's whole wall would have. 3 tiles. ---
function plateRail() {
  const g = new Grid(48, 22);
  g.rect(0, 18, 48, 2, WOOD[2]);
  g.rect(0, 18, 48, 1, WOOD[3]);
  for (let i = 0; i < 4; i++) {
    const x = 6 + i * 12;
    g.oval(x, 10, 5, 7, GLAZE.cream[2]);
    g.oval(x, 10, 4, 6, i % 2 ? GLAZE.blue[3] : GLAZE.teal[3]);
    // The land as it was: green hills, a river, a wheel, an orchard.
    g.poly([[x - 4, 14], [x - 1, 9], [x + 2, 11], [x + 4, 14]], GLAZE.green[i % 2 ? 2 : 3]);
    if (i === 1) g.line(x - 3, 15, x + 3, 12, GLAZE.blue[2]);
    if (i === 2) g.oval(x, 9, 1, 1, GLAZE.ochre[3]);
    if (i === 3) { g.set(x - 2, 10, GLAZE.red[2]); g.set(x + 1, 9, GLAZE.red[2]); }
  }
  g.outline(OUT);
  return g.rows();
}

// --- Ferris's pot on the far ledge, broken in two, and his note tucked under it: A MINOR SETBACK. ---
function ferrisPot() {
  const g = new Grid(18, 14);
  g.oval(6, 9, 4, 4, GLAZE.plum[1]);
  g.oval(5, 8, 2, 2, GLAZE.plum[2]);
  g.oval(13, 10, 3, 3, GLAZE.plum[1]);
  g.rect(10, 4, 7, 4, GLAZE.cream[3]);
  for (let x = 11; x < 16; x += 2) g.set(x, 6, OUT);
  g.outline(OUT);
  return g.rows();
}

// --- A stone bench by the far ledge where the old ones sit. 2 tiles. ---
function bench() {
  const g = new Grid(32, 14);
  g.rect(2, 4, 28, 4, STONE[2]);
  g.rect(2, 4, 28, 1, STONE[3]);
  g.rect(4, 8, 4, 5, STONE[1]);
  g.rect(24, 8, 4, 5, STONE[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The first kiln (the secret): a small low beehive of stone, the oldest thing in Slagside, its shelf of
// cups, one for every family, and a spare. 3 tiles. ---
function firstKiln() {
  const g = new Grid(48, 40);
  g.oval(24, 26, 20, 14, STONE[1]);
  g.oval(22, 22, 14, 9, STONE[2]);
  for (let y = 16; y < 40; y += 4) for (let x = 6 + ((y / 4) % 2) * 3; x < 44; x += 5) if (g.get(x, y)) g.rect(x, y, 4, 1, STONE[0]);
  g.rect(0, 38, 48, 2, null);
  g.oval(24, 33, 6, 6, OUT);
  g.rect(18, 33, 13, 5, OUT);
  g.oval(24, 34, 4, 4, HOT[0]);
  // Cups along the top, in every colour.
  for (let i = 0; i < 8; i++) { const c = GLAZES[i % GLAZES.length]; g.rect(9 + i * 4, 10, 3, 3, c[2]); g.set(9 + i * 4, 10, c[3]); }
  g.outline(OUT);
  return g.rows();
}

export const SR_PROP_SPRITES = {
  sr_seam: seam(),
  sr_drip: dripPit(),
  sr_stump: stump(0),
  sr_stump_b: stump(2),
  sr_smelter: smelter(),
  sr_tin_sign: tinSign(),
  sr_chalk_arrow: chalkStone('arrow'),
  sr_chalk_smiley: chalkStone('smiley'),
  sr_chalk_words: chalkStone('words'),
  sr_toad_rock: toadRock(),
  sr_boom: boomPost(),
  sr_brazier: brazier(false),
  sr_brazier_lit: brazier(true, 0),
  sr_chain_post: chainPost(),
  sr_windlass: windlass(false, 0),
  sr_windlass_lit: windlass(true, 0),
  sr_ladle: ladle(),
  sr_kettle_mouth: kettleMouth(0),
  sr_pots: potStack(0),
  sr_pots_b: potStack(3),
  ss_house: house(0),
  ss_house_b: house(2),
  ss_house_c: house(4),
  ss_vent_kiln: ventKiln(0),
  ss_stall: stall(),
  ss_big_kiln: bigKiln(0),
  ss_ochre: salamander('ochre', 0),
  ss_potter: salamander('potter', 0),
  ss_child: salamander('child', 0),
  ss_elder: salamander('elder', 0),
  ss_glaze_table: glazeTable(),
  ss_plate: plate(0),
  ss_plate_yours: plate(1),
  ss_plate_rail: plateRail(),
  ss_ferris_pot: ferrisPot(),
  ss_bench: bench(),
  ss_first_kiln: firstKiln(),
};

// Things that move.
export const SR_BRAZIER_LIT_SPRITES = { f1: brazier(true, 0), f2: brazier(true, 1) };
export const SR_WINDLASS_LIT_SPRITES = { f1: windlass(true, 0), f2: windlass(true, 1), f3: windlass(true, 2) };
export const SR_KETTLE_MOUTH_SPRITES = { f1: kettleMouth(0), f2: kettleMouth(1), f3: kettleMouth(2) };
export const SS_VENT_KILN_SPRITES = { f1: ventKiln(0), f2: ventKiln(1) };
export const SS_BIG_KILN_SPRITES = { f1: bigKiln(0), f2: bigKiln(1) };
export const SS_OCHRE_SPRITES = { f1: salamander('ochre', 0), f2: salamander('ochre', 0), f3: salamander('ochre', 1), f4: salamander('ochre', 0), f5: salamander('ochre', 2) };
export const SS_POTTER_SPRITES = { f1: salamander('potter', 0), f2: salamander('potter', 2), f3: salamander('potter', 0), f4: salamander('potter', 1) };
export const SS_CHILD_SPRITES = { f1: salamander('child', 0), f2: salamander('child', 2), f3: salamander('child', 0), f4: salamander('child', 1) };
export const SS_ELDER_SPRITES = { f1: salamander('elder', 0), f2: salamander('elder', 0), f3: salamander('elder', 0), f4: salamander('elder', 1) };

export const SR_FOOTPRINTS = {
  sr_smelter: 4, sr_toad_rock: 3, sr_windlass: 2, sr_windlass_lit: 2, sr_kettle_mouth: 3, ss_house: 3, ss_house_b: 3,
  ss_house_c: 3, ss_stall: 3, ss_big_kiln: 3, ss_glaze_table: 2, ss_plate_rail: 3, ss_bench: 2, ss_first_kiln: 3,
};
