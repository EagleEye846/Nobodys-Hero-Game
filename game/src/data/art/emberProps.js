// Props for Chapter 6's EMBER LANDS (area 5, rooms `el_*`): the black, still-hot country between
// the last camp and the cave. Old black scales as big as doors, lying in the ash where they fell
// (some flat, some standing on edge, one propped up for a roof); vents in the ground; a smouldering
// heap of clinker to take an ember from; the old wall's beacon and its fire gate; a shed skin, dry as
// paper, caught across a gap; the claw marks; Pim the skink's hut under a scale and the one green
// thing for miles; the child's chalk on a scale; and the cave's mouth. Drawn like ashProps.js (its
// painter and its palette). Every id starts `el_`. (draft, 23 November 2026)

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, RAG, WOOD } from './ashProps.js';

export const EL_PALETTE = AR_PALETTE;

// The scales: black, with a sheen of the dragon's own colour on their ridges (never quite red, never
// quite gold: the ember orange of its fire, which nobody here has seen yet).
const SCALE = ['#15131a', '#201d27', '#2c2834', '#3a3544', '#504a5e'];
const SHEEN = ['#3a1608', '#6e2c0c', '#c0641a', '#f4b050'];
const HOT = ['#5a1a0a', '#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070', '#fff0a0'];
const BASALT = ['#141110', '#1f1b1a', '#2a2523', '#36302e', '#4a4240'];
const IRON = ['#141212', '#262222', '#3a3434', '#56504c', '#746c66'];
const SKIN = ['#6a645c', '#857e74', '#a39b8e', '#c2baac'];
const CHALK = ['#c8c4bc', '#e8e4dc'];
const LEAF = ['#2e4a22', '#3e6a2e', '#5a8a3a', '#7aaa4a'];
const TOMATO = ['#8a1a12', '#c0301e', '#e85a3a'];
const POT = ['#6a3a22', '#8a4a2c', '#a85c36'];
const SKINK = ['#3a2a1e', '#5a4026', '#7a5a34', '#9a7a48', '#c2a060'];
const TAN = ['#6a5a42', '#8c7656', '#b09670'];
const GLASS = ['#1a0a06', '#4e1c0a', '#9a4614', '#e88c2a', '#ffe2a0'];

// The red of the hot ground lighting the underside of a thing: the lowest pixel of each column.
function underRim(g, c = '#6a2a18') {
  for (let x = 0; x < g.w; x++) {
    for (let y = g.h - 1; y >= 0; y--) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

// Ash settled on the upper edges of a thing: the highest pixel of every other column.
function ashTop(g, c = '#8b8782', every = 2) {
  for (let x = 0; x < g.w; x += every) {
    for (let y = 0; y < g.h; y++) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

// Black dust drifted against the foot of a thing.
function dust(g, x0, x1, y, rise = 2) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x * 7) * 0.6);
    g.rect(x, top, 1, y - top + 1, BASALT[2]);
    g.set(x, top, BASALT[3]);
  }
}

// Rows of overlapping ridges across a scale's face, each with a lit edge.
function ridges(g, cx, top, bottom, halfW, seed) {
  for (let y = top + 3; y < bottom - 1; y += 4) {
    const k = (y - top) / (bottom - top);
    const w = Math.round(halfW * Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2 * 0.7)));
    for (let x = cx - w + 1; x < cx + w; x++) {
      const bow = Math.round(Math.abs(x - cx) / Math.max(1, w) * 1.5);
      if (g.get(x, y - bow)) g.set(x, y - bow, SCALE[3]);
      if (g.get(x, y - bow + 1) && roll(seed + x + y) < 0.5) g.set(x, y - bow + 1, SCALE[0]);
    }
  }
}

// --- A scale lying flat in the ash: a rounded shield of black, its tip to one side. 2 tiles. ---
function scaleLying(seed = 1) {
  const g = new Grid(34, 18);
  // Its thickness: the near edge, standing a little proud of the ground.
  g.oval(16, 11, 15, 5, SCALE[0]);
  g.oval(16, 9, 15, 5, SCALE[1]);
  g.poly([[28, 6], [33, 9], [28, 13]], SCALE[1]);
  g.oval(15, 8, 13, 3, SCALE[2]);
  ridges(g, 15, 4, 14, 13, seed);
  // The sheen along its upper rim.
  for (let x = 4; x < 30; x++) if (roll(seed * 3 + x) < 0.55) g.set(x, 4 + Math.round(Math.abs(x - 16) / 6), SHEEN[x % 3 === 0 ? 2 : 1]);
  g.set(9, 6, SHEEN[3]);
  // Ash settled in the hollow of it.
  for (let i = 0; i < 4; i++) g.rect(8 + Math.floor(roll(seed + i) * 14), 9 + (i % 2), 3, 1, ASH[1]);
  underRim(g);
  ashTop(g, SCALE[4], 3);
  g.outline(OUT);
  dust(g, 0, 33, 17, 1);
  return g.rows();
}

// --- A scale standing on its edge, sunk in the ground, leaning a little: as tall as a door. 2 tiles. ---
function scaleStanding(seed = 2, lean = 1) {
  const g = new Grid(34, 44);
  const pts = lean > 0 ? [[6, 43], [4, 22], [9, 8], [17, 2], [24, 7], [29, 22], [27, 43]] : [[7, 43], [5, 22], [10, 7], [17, 2], [25, 8], [30, 22], [28, 43]];
  g.poly(pts, SCALE[1]);
  g.poly(pts.map(([x, y]) => [x + (x < 17 ? 2 : -2), y + (y < 40 ? 2 : 0)]), SCALE[2]);
  ridges(g, 17, 4, 42, 11, seed);
  // The sheen down one edge, catching the red light.
  for (let y = 6; y < 40; y++) if (roll(seed + y * 5) < 0.6) g.set(lean > 0 ? 26 + Math.round(Math.sin(y * 0.1)) : 7, y, SHEEN[y % 4 === 0 ? 3 : 1]);
  // A chip out of its edge, and a crack.
  g.set(5, 26, null); g.set(6, 27, null);
  g.line(14, 30, 18, 38, SCALE[0]);
  underRim(g);
  ashTop(g, SCALE[4], 3);
  g.outline(OUT);
  dust(g, 2, 31, 43, 3);
  return g.rows();
}

// --- The biggest: standing upright like a door, three tiles across, ringing when knocked. ---
// (29 Nov 2026, Patrick: "door looks too similar to places around it") Now unmistakably the big one:
// half as tall again as any other scale, driven into the ground and held upright by two wedged basalt
// stones, a bright sheen running all the way round its rim, and the knot in the middle rubbed bright.
function scaleDoor() {
  const g = new Grid(58, 72);
  // The wedges behind, holding it up.
  g.poly([[1, 71], [3, 58], [9, 52], [14, 60], [15, 71]], BASALT[2]);
  g.poly([[43, 71], [45, 57], [51, 50], [56, 60], [57, 71]], BASALT[2]);
  g.poly([[4, 62], [9, 55], [12, 61]], BASALT[3]);
  g.poly([[47, 60], [51, 53], [54, 60]], BASALT[3]);
  const pts = [[9, 71], [6, 44], [10, 22], [19, 8], [29, 1], [39, 8], [48, 22], [52, 44], [49, 71]];
  g.poly(pts, SCALE[1]);
  g.poly(pts.map(([x, y]) => [x + (x < 29 ? 4 : -4), y + 4]), SCALE[2]);
  ridges(g, 29, 6, 69, 21, 9);
  // The sheen all round the rim, catching the red light (the other scales have it down one edge only).
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n + (x0 < 29 ? 2 : -2));
      const y = Math.round(y0 + (y1 - y0) * k / n + 2);
      if (y < 68 && roll(x * 3 + y * 7) < 0.8) g.set(x, y, SHEEN[(x + y) % 3 === 0 ? 3 : 2]);
    }
  }
  // A second, fainter band inside it, like a growth ring.
  for (let x = 16; x < 43; x++) if (roll(x * 7) < 0.5) g.set(x, 13 + Math.round(Math.abs(x - 29) * 0.45), SHEEN[1]);
  // The knot in the middle Bramble knocks on: a raised boss, rubbed bright.
  g.oval(29, 42, 4, 3, SCALE[3]);
  g.oval(29, 41, 2, 1, SCALE[4]);
  g.set(28, 40, SHEEN[3]);
  underRim(g);
  ashTop(g, SCALE[4], 3);
  g.outline(OUT);
  // Chalk-pale stones and churned ground round its foot.
  dust(g, 0, 57, 71, 4);
  g.oval(20, 70, 2, 1, BASALT[4]);
  g.oval(38, 70, 2, 1, BASALT[4]);
  return g.rows();
}

// --- A scale propped on a stone, a dark space under it (somewhere to keep something dry). 2 tiles. ---
function scaleLeanTo() {
  const g = new Grid(34, 26);
  // The stone it rests on.
  g.oval(25, 21, 6, 4, BASALT[2]);
  g.oval(25, 20, 5, 2, BASALT[3]);
  // The dark under it.
  g.poly([[3, 24], [26, 12], [29, 24]], CHAR[0]);
  // The scale, tilted up from the ground on the left to the stone on the right.
  g.poly([[1, 24], [6, 19], [16, 12], [26, 7], [32, 9], [30, 14], [18, 19], [6, 25]], SCALE[1]);
  g.poly([[5, 22], [16, 14], [27, 9], [29, 12], [17, 17], [6, 23]], SCALE[2]);
  for (let i = 0; i < 6; i++) g.line(6 + i * 4, 21 - i * 2, 9 + i * 4, 23 - i * 2, SCALE[3]);
  for (let x = 6; x < 30; x++) if (roll(x * 11) < 0.5) g.set(x, Math.round(19 - (x - 6) * 0.45), SHEEN[2]);
  underRim(g);
  ashTop(g, SCALE[4], 3);
  g.outline(OUT);
  dust(g, 0, 33, 25, 1);
  return g.rows();
}

// --- A vent: a split in the black ground, its lips red-hot. (The heat column is drawn live.) ---
function vent(frame = 0) {
  const g = new Grid(16, 14);
  g.oval(8, 8, 7, 4, BASALT[1]);
  g.oval(8, 8, 6, 3, BASALT[0]);
  g.poly([[2, 8], [6, 6], [11, 7], [14, 9], [9, 10], [4, 10]], CHAR[0]);
  g.line(3, 8, 13, 9, HOT[1 + (frame % 2)]);
  g.line(5, 8, 11, 8, HOT[3]);
  g.set(8, 8, HOT[5 - (frame % 2)]);
  // Scorched rim, crusted with yellow where the fumes come out.
  for (let i = 0; i < 6; i++) g.set(2 + Math.floor(roll(i + 3) * 12), 5 + Math.floor(roll(i + 9) * 7), i % 2 ? '#8a7a2a' : BASALT[3]);
  return g.rows();
}

// --- A heap of clinker with the fire still in it: somewhere Bramble can take an ember. ---
function smoulderHeap(frame = 0) {
  const g = new Grid(20, 16);
  g.oval(10, 11, 9, 4, BASALT[2]);
  for (let i = 0; i < 9; i++) {
    const x = 3 + Math.floor(roll(i * 5) * 14);
    const y = 6 + Math.floor(roll(i * 7) * 6);
    g.oval(x, y, 2, 1, i % 2 ? BASALT[3] : BASALT[1]);
  }
  // Fire showing between the lumps, breathing.
  const glow = [[6, 9], [10, 7], [13, 10], [8, 12], [12, 12]];
  glow.forEach(([x, y], i) => { g.set(x, y, HOT[2 + ((i + frame) % 3)]); g.set(x + 1, y, HOT[1]); });
  g.set(10, 8, frame % 2 ? HOT[6] : HOT[5]);
  g.outline(OUT);
  return g.rows();
}

// --- The old wall's beacon: an iron basket on a stone pillar, over the gate. Dead, or lit. ---
function flames(g, x0, x1, base, tall, frame) {
  for (let x = x0; x <= x1; x++) {
    const h = Math.round(tall * (0.5 + 0.5 * Math.sin((x + frame * 3) * 1.3)) * (1 - Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) / 2 + 2)));
    for (let y = 0; y < h; y++) g.set(x, base - y, y < h * 0.35 ? HOT[5] : y < h * 0.7 ? HOT[3] : HOT[2]);
    if (h > 2) g.set(x, base - h, frame % 2 ? HOT[6] : null);
  }
}

function beacon(lit, frame = 0) {
  const g = new Grid(20, 40);
  // The pillar of fitted stone.
  g.rect(5, 16, 10, 23, BASALT[2]);
  for (let y = 18; y < 39; y += 4) { g.rect(5, y, 10, 1, BASALT[0]); g.set(5 + ((y / 4) % 2) * 5, y + 1, BASALT[0]); }
  g.rect(5, 16, 2, 23, BASALT[3]);
  g.rect(4, 15, 12, 2, BASALT[3]);
  // The basket.
  g.poly([[2, 6], [18, 6], [15, 14], [5, 14]], IRON[0]);
  for (let x = 3; x <= 17; x += 2) g.line(x, 6, Math.round(5.5 + (x - 3) * 0.65), 14, IRON[2]);
  g.rect(2, 6, 17, 1, IRON[3]);
  if (!lit) {
    g.oval(10, 6, 6, 2, BASALT[1]);
    g.rect(6, 4, 8, 1, ASH[2]);
    g.line(6, 3, 13, 5, CHAR[2]);
  } else {
    g.oval(10, 6, 6, 1, HOT[1]);
    g.rect(5, 6, 11, 1, HOT[3]);
    flames(g, 4, 16, 6, 7, frame);
  }
  g.outline(OUT);
  dust(g, 3, 16, 39, 2);
  return g.rows();
}

// --- The fire gate: an iron grille between two posts of fitted stone, three tiles across. ---
function fireGate(open) {
  const g = new Grid(48, 40);
  for (const x0 of [0, 41]) {
    g.rect(x0, 4, 7, 36, BASALT[2]);
    for (let y = 7; y < 40; y += 5) g.rect(x0, y, 7, 1, BASALT[0]);
    g.rect(x0, 4, 7, 1, BASALT[4]);
    g.rect(x0 + 1, 2, 5, 2, BASALT[3]);
  }
  // The beam across the top.
  g.rect(5, 6, 38, 4, BASALT[1]);
  g.rect(5, 6, 38, 1, BASALT[3]);
  if (!open) {
    for (let x = 9; x < 40; x += 4) { g.rect(x, 10, 2, 29, IRON[1]); g.set(x, 10, IRON[3]); g.rect(x, 37, 2, 2, IRON[0]); }
    for (const y of [16, 27]) g.rect(7, y, 34, 2, IRON[2]);
    for (let x = 9; x < 40; x += 4) g.set(x, 39, IRON[3]);
  } else {
    // Drawn up into the beam: only the teeth of it show.
    for (let x = 9; x < 40; x += 4) { g.rect(x, 10, 2, 3, IRON[1]); g.set(x, 13, IRON[3]); }
    g.rect(7, 10, 34, 1, IRON[2]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- A shed skin, grey and dry as paper, caught across a gap: one piece of the curtain (a tile wide). ---
function shedSkin(seed) {
  const g = new Grid(16, 30);
  // Hanging from the rock above (the top edge tucked under the lip), ragged at the foot.
  for (let x = 0; x < 16; x++) {
    const foot = 26 + Math.round(Math.sin(x * 0.9 + seed) * 2 + roll(x + seed) * 2);
    for (let y = 1; y < foot; y++) g.set(x, y, SKIN[(x + seed) % 3 === 0 ? 0 : 1]);
  }
  // The pattern of the scales it came off: rows of soft diamonds, pale at their edges.
  for (let y = 3; y < 26; y += 4) for (let x = ((y / 4) % 2) * 3; x < 16; x += 6) {
    g.set(x + 1, y, SKIN[3]); g.set(x, y + 1, SKIN[2]); g.set(x + 2, y + 1, SKIN[2]); g.set(x + 1, y + 2, SKIN[0]);
  }
  // Torn here and there, so you see dark through it.
  for (let i = 0; i < 3; i++) g.rect(2 + Math.floor(roll(seed * 7 + i) * 11), 6 + Math.floor(roll(seed * 3 + i) * 16), 2, 2, null);
  g.rect(0, 0, 16, 2, BASALT[1]);
  g.outline(OUT);
  return g.rows();
}

// What's left when it's burnt: a line of ash, a curl or two.
function skinAsh() {
  const g = new Grid(16, 8);
  g.oval(8, 5, 7, 2, ASH[1]);
  g.rect(3, 4, 4, 1, ASH[3]);
  g.set(11, 3, SKIN[1]);
  g.set(12, 3, SKIN[0]);
  return g.rows();
}

// --- The claw marks: three great scores down a face of rock, their edges glassy. 3 tiles, two high. ---
function clawMarks() {
  const g = new Grid(48, 32);
  for (let i = 0; i < 3; i++) {
    const x0 = 8 + i * 13;
    for (let y = 2; y < 31; y++) {
      const x = Math.round(x0 + (y - 2) * 0.32 + Math.sin(y * 0.2 + i) * 0.6);
      const w = y < 5 || y > 27 ? 1 : 3;
      g.rect(x - 1, y, w + 2, 1, BASALT[0]);
      g.rect(x, y, w, 1, CHAR[0]);
      if (y % 3 === 0) g.set(x - 1, y, SHEEN[1]);
      if (y % 7 === 2) g.set(x + w, y, GLASS[3]);
    }
  }
  return g.rows();
}

// --- A basalt chimney: a stack of columns standing alone, smoke coming off its top. 1 tile. ---
function basaltChimney(frame = 0) {
  const g = new Grid(20, 56);
  g.poly([[4, 55], [5, 14], [8, 10], [13, 9], [16, 13], [17, 55]], BASALT[2]);
  for (let x = 6; x < 17; x += 3) g.rect(x, 12, 1, 43, BASALT[0]);
  for (let x = 7; x < 17; x += 3) g.rect(x, 12, 1, 43, BASALT[3]);
  for (let y = 18; y < 54; y += 7) g.rect(5, y + (y % 2), 12, 1, BASALT[0]);
  g.oval(10, 10, 4, 1, BASALT[4]);
  g.set(10, 10, HOT[2]);
  g.outline(OUT);
  // Smoke curling off the top.
  for (let i = 0; i < 5; i++) {
    const y = 8 - i * 2;
    const x = 9 + Math.round(Math.sin(i * 1.2 + frame * 1.6) * 2) + i;
    if (y >= 0) { g.set(x, y, i < 2 ? ASH[2] : ASH[1]); g.set(x + 1, y, ASH[1]); }
  }
  dust(g, 2, 19, 55, 2);
  return g.rows();
}

// --- The pointing tree: dead, every branch swept one way by a hundred years of the same wind. ---
function pointingTree() {
  const g = new Grid(32, 48);
  g.rect(8, 18, 4, 30, CHAR[2]);
  g.rect(9, 18, 1, 30, '#5a4a40');
  g.rect(6, 44, 8, 4, CHAR[1]);
  // The branches: all of them leaving the trunk to the right, the way the wind goes.
  const branches = [[10, 20, 30, 15], [10, 26, 28, 24], [10, 32, 24, 30], [9, 14, 26, 6], [11, 38, 20, 37], [10, 10, 22, 2]];
  for (const [x0, y0, x1, y1] of branches) {
    g.thick(x0, y0, x1, y1, 2, CHAR[2]);
    g.line(x0, y0 - 1, x1, y1 - 1, '#5a4a40');
    // Twigs, swept the same way.
    for (let k = 0.4; k < 1; k += 0.3) {
      const x = Math.round(x0 + (x1 - x0) * k);
      const y = Math.round(y0 + (y1 - y0) * k);
      g.line(x, y, x + 4, y - 2, CHAR[2]);
    }
  }
  g.rect(9, 6, 2, 12, CHAR[1]);
  ashTop(g, '#7e7a74', 1);
  g.outline(OUT);
  dust(g, 3, 17, 47, 2);
  return g.rows();
}

// --- Ground glassed by a great heat, in streaks: black glass with the dragon's colour in it. 2 tiles, flat. ---
function glassStreak(seed = 1) {
  const g = new Grid(34, 14);
  for (let i = 0; i < 3; i++) {
    const y0 = 3 + i * 4;
    const x0 = 2 + Math.floor(roll(seed + i) * 6);
    const x1 = 22 + Math.floor(roll(seed + i * 5) * 10);
    for (let x = x0; x < x1; x++) {
      const y = y0 + Math.round(Math.sin(x * 0.25 + seed + i) * 1);
      g.set(x, y, GLASS[1]);
      g.set(x, y + 1, GLASS[0]);
      if (roll(seed * 9 + x + i) < 0.25) g.set(x, y, GLASS[3]);
    }
    g.set(x0 + 4, y0, GLASS[4]);
  }
  return g.rows();
}

// --- Pim the skink's hut: a big scale propped on a wall of stacked stones for a roof, a ragged curtain
// for a door, pots along the front. 3 tiles. ---
function skinkHut() {
  const g = new Grid(50, 42);
  // The wall: flat stones stacked dry.
  g.rect(5, 18, 40, 23, BASALT[2]);
  for (let y = 19; y < 41; y += 3) for (let x = 5 + ((y / 3) % 2) * 3; x < 44; x += 6) { g.rect(x, y, 5, 2, roll(x * 3 + y) < 0.5 ? BASALT[3] : STONE[1]); }
  // The doorway, a curtain of sacking.
  g.rect(20, 25, 10, 16, CHAR[0]);
  g.rect(20, 25, 10, 13, TAN[0]);
  for (let x = 21; x < 30; x += 2) g.rect(x, 25, 1, 13, TAN[1]);
  g.rect(20, 24, 10, 1, WOOD[1]);
  // The roof: one great scale laid over the wall, its tip hanging down the right.
  g.poly([[0, 20], [6, 9], [20, 3], [32, 3], [44, 8], [49, 16], [46, 22], [24, 17], [3, 22]], SCALE[1]);
  g.poly([[4, 18], [9, 10], [21, 5], [31, 5], [42, 9], [46, 15], [25, 14]], SCALE[2]);
  ridges(g, 25, 3, 20, 20, 4);
  for (let x = 6; x < 46; x++) if (roll(x * 3) < 0.5) g.set(x, Math.round(4 + Math.abs(x - 26) * 0.28), SHEEN[2]);
  // A stone on the roof to hold it down, and a pipe of a chimney poking up through a gap.
  g.oval(14, 9, 3, 2, BASALT[3]);
  g.rect(36, 0, 3, 7, IRON[2]);
  g.rect(36, 0, 3, 1, IRON[4]);
  // A painted board: PIM. TRADES.
  g.rect(33, 25, 10, 6, WOOD[2]);
  g.rect(33, 25, 10, 1, WOOD[3]);
  for (const [x, y] of [[34, 27], [35, 27], [36, 28], [38, 27], [39, 27], [40, 28], [41, 27]]) g.set(x, y, CHALK[1]);
  g.outline(OUT);
  dust(g, 3, 47, 41, 2);
  return g.rows();
}

// --- The kettle on its own little vent, steaming. ---
function kettleVent(frame = 0) {
  const g = new Grid(18, 22);
  g.oval(9, 18, 7, 3, BASALT[1]);
  g.line(4, 18, 14, 19, HOT[2]);
  // Three stones and the kettle on them.
  for (const x of [4, 9, 14]) g.oval(x, 16, 2, 1, BASALT[3]);
  g.oval(9, 11, 5, 4, IRON[2]);
  g.rect(5, 10, 9, 4, IRON[2]);
  g.rect(6, 9, 6, 1, IRON[3]);
  g.rect(7, 6, 4, 3, null);
  g.line(5, 7, 13, 7, IRON[1]);
  g.line(13, 11, 16, 8, IRON[2]);
  g.set(6, 10, IRON[4]);
  g.outline(OUT);
  // Steam.
  for (let i = 0; i < 4; i++) {
    const y = 6 - i * 2;
    const x = 16 + Math.round(Math.sin(i + frame * 1.5) * 1);
    if (y >= 0) g.set(x, y, i % 2 ? ASH[3] : ASH[4]);
  }
  return g.rows();
}

// --- The tomato plant: the one green thing for miles, grown huge in the warmth, tied to a stick. ---
function tomato() {
  const g = new Grid(20, 34);
  // The pot.
  g.poly([[4, 25], [16, 25], [14, 33], [6, 33]], POT[1]);
  g.rect(3, 24, 14, 2, POT[2]);
  g.rect(6, 26, 2, 6, POT[2]);
  // The stake and its string.
  g.rect(13, 2, 1, 23, WOOD[2]);
  for (const y of [8, 15, 21]) g.set(12, y, TAN[2]);
  // Leaves, dark and light, in clumps up the stem.
  g.line(10, 24, 11, 4, LEAF[0]);
  const clumps = [[6, 20, 4], [14, 17, 3], [7, 13, 4], [13, 9, 3], [9, 5, 3]];
  for (const [x, y, r] of clumps) { g.oval(x, y, r, 2, LEAF[1]); g.oval(x - 1, y - 1, r - 1, 1, LEAF[2]); g.set(x - 2, y - 2, LEAF[3]); }
  // The fruit: three red, one still green.
  for (const [x, y, c] of [[5, 22, 1], [15, 14, 1], [8, 16, 2], [11, 8, 0]]) { g.oval(x, y, 1, 1, c ? TOMATO[c] : LEAF[2]); g.set(x - 1, y - 1, c ? TOMATO[2] : LEAF[3]); }
  g.outline(OUT);
  return g.rows();
}

// --- Pim: a little sand skink in a big leather apron, a spectacle lens on a string. ---
function skink(frame = 0) {
  const g = new Grid(18, 20);
  // Tail, curled round to the front on the floor (it twitches).
  const tip = frame % 2 ? 1 : 0;
  g.line(3, 18, 8, 19, SKINK[1]);
  g.line(1, 16 + tip, 3, 18, SKINK[1]);
  // Body and apron.
  g.oval(9, 13, 4, 5, SKINK[2]);
  g.rect(6, 11, 7, 8, TAN[1]);
  g.rect(6, 11, 7, 1, TAN[2]);
  g.set(9, 14, TAN[0]);
  // Feet.
  g.rect(6, 18, 2, 1, SKINK[1]);
  g.rect(11, 18, 2, 1, SKINK[1]);
  // Arms.
  g.rect(5, 12, 1, 4, SKINK[2]);
  g.rect(13, 12, 1, 4, SKINK[2]);
  // Head: long, flat, shiny, with the stripes skinks have down their backs.
  g.oval(9, 6, 4, 3, SKINK[3]);
  g.rect(7, 3, 5, 1, SKINK[2]);
  g.rect(7, 5, 5, 1, SKINK[4]);
  g.set(7, 6, CHAR[0]);
  g.set(11, 6, frame === 2 ? SKINK[2] : CHAR[0]);
  g.set(12, 8, SKINK[1]);
  // The lens on its string, round its neck.
  g.line(8, 9, 10, 11, IRON[3]);
  g.set(10, 11, '#d8e8e0');
  g.outline(OUT);
  return g.rows();
}

// --- A scale stood up against a rock, and on its face, in chalk, by a hand already met at the last
// fire: a small figure in a cape, five fainter ones behind her, and in front a great dark scribble. ---
function chalkScale() {
  const g = new Grid(50, 50);
  // The rock behind.
  g.poly([[0, 49], [2, 18], [10, 6], [40, 4], [49, 16], [49, 49]], BASALT[1]);
  for (let x = 4; x < 48; x += 5) g.rect(x, 8, 1, 41, BASALT[0]);
  // The scale against it.
  const pts = [[6, 49], [5, 28], [10, 13], [20, 7], [30, 7], [40, 13], [45, 28], [44, 49]];
  g.poly(pts, SCALE[1]);
  g.poly(pts.map(([x, y]) => [x + (x < 25 ? 2 : -2), y + 2]), SCALE[2]);
  for (let x = 12; x < 40; x++) if (roll(x * 5) < 0.4) g.set(x, 8 + Math.round(Math.abs(x - 25) * 0.25), SHEEN[1]);
  // The scribble: a great dark shape with a mouth, drawn hard, gone over and over.
  for (let a = 0; a < 6.28; a += 0.08) {
    const r = 8 + Math.sin(a * 3) * 1.5;
    g.set(Math.round(33 + Math.cos(a) * r), Math.round(24 + Math.sin(a) * r * 0.8), CHALK[0]);
  }
  for (let i = 0; i < 14; i++) g.line(27 + Math.floor(roll(i) * 10), 18 + Math.floor(roll(i + 3) * 10), 29 + Math.floor(roll(i + 5) * 10), 20 + Math.floor(roll(i + 7) * 10), '#8a8680');
  g.rect(29, 27, 7, 1, SCALE[0]);
  g.set(29, 26, CHALK[1]); g.set(31, 28, CHALK[1]); g.set(33, 26, CHALK[1]); g.set(35, 28, CHALK[1]);
  // The five behind, faint (rubbed, or drawn lightly on purpose): tall, two the same, a goat, one more.
  const faint = '#5e5a56';
  for (const [x, h] of [[10, 9], [13, 7], [15, 7], [17, 5], [19, 7]]) { g.rect(x, 40 - h, 1, h, faint); g.set(x, 39 - h, faint); }
  g.rect(16, 37, 3, 1, faint);
  // Her: small, in front, in a cape, the chalk pressed harder.
  g.rect(23, 35, 1, 5, CHALK[1]);
  g.oval(23, 33, 1, 1, CHALK[1]);
  g.line(22, 35, 20, 39, CHALK[0]);
  g.line(24, 35, 26, 39, CHALK[0]);
  g.line(23, 40, 22, 43, CHALK[1]);
  g.line(23, 40, 24, 43, CHALK[1]);
  // Her arm out, towards it.
  g.line(24, 36, 27, 34, CHALK[1]);
  g.outline(OUT);
  dust(g, 3, 46, 49, 2);
  return g.rows();
}

// --- The chalk: a stub worn down to nothing, lying in the dust. Flat. ---
function chalkNub() {
  const g = new Grid(8, 6);
  g.rect(2, 2, 3, 2, CHALK[0]);
  g.set(2, 2, CHALK[1]);
  g.set(5, 4, CHALK[0]);
  g.outline('rgba(0, 0, 0, 0.4)');
  return g.rows();
}

// --- The cave's mouth: a great arch of black rock, six tiles across, dark all the way in, and far
// in the dark the light of a fire, breathing. ---
function caveMouth(glow = 0) {
  const g = new Grid(98, 84);
  // The rock round it, in columns.
  g.poly([[0, 83], [0, 24], [8, 10], [24, 2], [49, 0], [74, 2], [90, 10], [97, 24], [97, 83]], BASALT[1]);
  for (let x = 2; x < 96; x += 6) g.rect(x, 4, 1, 79, BASALT[0]);
  for (let x = 4; x < 96; x += 6) g.rect(x, 4, 1, 79, BASALT[2]);
  // The opening.
  g.poly([[10, 83], [12, 50], [20, 30], [34, 18], [49, 14], [64, 18], [78, 30], [86, 50], [88, 83]], CHAR[0]);
  g.poly([[16, 83], [18, 54], [26, 36], [38, 25], [49, 22], [60, 25], [72, 36], [80, 54], [82, 83]], '#060505');
  // Teeth of rock round its lip, hanging and standing.
  for (let i = 0; i < 9; i++) {
    const a = 3.3 + i * 0.35;
    const x = Math.round(49 + Math.cos(a) * 38);
    const y = Math.round(52 + Math.sin(a) * 36);
    g.poly([[x - 2, y], [x + 2, y], [x + Math.round(Math.cos(a + Math.PI) * 0.5), y + 6]], BASALT[2]);
  }
  for (const x of [20, 30, 66, 77]) g.poly([[x - 2, 83], [x + 2, 83], [x, 74]], BASALT[2]);
  // Far in: its fire, faintly (ember: the fire in its ribs).
  const deep = [HOT[0], HOT[2], HOT[5]];
  g.oval(49, 60, 9 + glow, 5 + glow, deep[0]);
  g.oval(49, 61, 5 + glow, 3, deep[1]);
  if (glow) g.oval(49, 61, 2, 1, deep[2]);
  // The lip, scorched glassy.
  for (let x = 18; x < 81; x++) if (roll(x * 3) < 0.4) g.set(x, Math.round(14 + Math.abs(x - 49) * 0.62) + 1, SHEEN[1]);
  g.outline(OUT);
  return g.rows();
}

// --- A small coal: the ember on its own (for a scene: it's thrown, and it lies there glowing). ---
function coal(frame = 0) {
  const g = new Grid(8, 7);
  g.oval(4, 4, 3, 2, CHAR[1]);
  g.oval(4, 4, 2, 1, HOT[2 + (frame % 2)]);
  g.set(4, 3, frame % 2 ? HOT[6] : HOT[5]);
  g.set(3, 5, HOT[1]);
  return g.rows();
}

// --- Bones of a big animal, long ago, half in the black dust (an ox, a cart's). Flat. ---
function oxBones() {
  const g = new Grid(34, 14);
  for (let i = 0; i < 6; i++) { g.line(8 + i * 3, 3, 9 + i * 3, 11, '#bdb6a6'); g.set(8 + i * 3, 3, '#ddd6c6'); }
  g.line(6, 7, 26, 7, '#a8a090');
  g.oval(29, 7, 3, 2, '#c8c0ae');
  g.set(30, 6, CHAR[0]);
  g.line(31, 5, 33, 3, '#bdb6a6');
  return g.rows();
}

// --- A cart wheel, iron-rimmed, half sunk. Bramble's kind of find. ---
function cartWheel() {
  const g = new Grid(22, 16);
  for (let a = 3.14; a < 6.29; a += 0.05) { g.set(Math.round(11 + Math.cos(a) * 9), Math.round(14 + Math.sin(a) * 9), IRON[2]); g.set(Math.round(11 + Math.cos(a) * 8), Math.round(14 + Math.sin(a) * 8), WOOD[1]); }
  for (let a = 3.4; a < 6.2; a += 0.6) g.line(11, 14, Math.round(11 + Math.cos(a) * 8), Math.round(14 + Math.sin(a) * 8), WOOD[1]);
  g.oval(11, 14, 2, 1, IRON[3]);
  dust(g, 0, 21, 15, 2);
  return g.rows();
}

export const EL_PROP_SPRITES = {
  el_scale: scaleLying(1),
  el_scale_b: scaleLying(5),
  el_scale_standing: scaleStanding(2, 1),
  el_scale_standing_b: scaleStanding(7, -1),
  el_scale_door: scaleDoor(),
  el_scale_leanto: scaleLeanTo(),
  el_vent: vent(0),
  el_smoulder: smoulderHeap(0),
  el_beacon: beacon(false),
  el_beacon_lit: beacon(true, 0),
  el_fire_gate: fireGate(false),
  el_fire_gate_open: fireGate(true),
  el_skin: shedSkin(1),
  el_skin_b: shedSkin(4),
  el_skin_ash: skinAsh(),
  el_claw_marks: clawMarks(),
  el_chimney: basaltChimney(0),
  el_pointing_tree: pointingTree(),
  el_glass: glassStreak(1),
  el_glass_b: glassStreak(6),
  el_hut: skinkHut(),
  el_kettle: kettleVent(0),
  el_tomato: tomato(),
  el_pim: skink(0),
  el_chalk_scale: chalkScale(),
  el_chalk_nub: chalkNub(),
  el_cave_mouth: caveMouth(0),
  el_coal: coal(0),
  el_ox_bones: oxBones(),
  el_wheel: cartWheel(),
};

// Things that move: the vent's lips, the heap's fire, the beacon lit, the chimney's smoke, the kettle's
// steam, Pim's tail and blink, the coal, and the colour in the cave breathing.
export const EL_VENT_SPRITES = { f1: vent(0), f2: vent(1) };
export const EL_SMOULDER_SPRITES = { f1: smoulderHeap(0), f2: smoulderHeap(1), f3: smoulderHeap(2) };
export const EL_BEACON_LIT_SPRITES = { f1: beacon(true, 0), f2: beacon(true, 1), f3: beacon(true, 2) };
export const EL_CHIMNEY_SPRITES = { f1: basaltChimney(0), f2: basaltChimney(1), f3: basaltChimney(2), f4: basaltChimney(3) };
export const EL_KETTLE_SPRITES = { f1: kettleVent(0), f2: kettleVent(1), f3: kettleVent(2) };
export const EL_PIM_SPRITES = { f1: skink(0), f2: skink(0), f3: skink(1), f4: skink(0), f5: skink(2), f6: skink(1) };
export const EL_COAL_SPRITES = { f1: coal(0), f2: coal(1) };
export const EL_CAVE_MOUTH_SPRITES = { f1: caveMouth(0), f2: caveMouth(0), f3: caveMouth(1), f4: caveMouth(1) };

export const EL_FOOTPRINTS = {
  el_scale: 2, el_scale_b: 2, el_scale_standing: 2, el_scale_standing_b: 2, el_scale_door: 3, el_scale_leanto: 2,
  el_fire_gate: 3, el_fire_gate_open: 3, el_claw_marks: 3, el_glass: 2, el_glass_b: 2, el_hut: 3, el_chalk_scale: 3,
  el_cave_mouth: 6, el_ox_bones: 2,
};
