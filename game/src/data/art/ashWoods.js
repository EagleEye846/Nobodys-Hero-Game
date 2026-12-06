// (draft, 23 November 2026) The buried woods and fields (Chapter 6, area 3): the green under the ash.
// The wood is buried to its shoulders: only the crowns of the trees stand out of the grey. The
// fields beyond are the old farm's: a wain left in the lane, a charcoal burners' clamp still
// smouldering after a hundred years, the woodwards' iron fire-baskets along the way down, a great
// oak with marks cut in it, flowers coming up through the ash in the meadow, the mill and its wheel
// still turning in the race, the farmhouse buried to its roof, black hedges of dead brambles, and
// the woodwards' beacon at the wood's end. Drawn like ashProps.js (its painter, its colours: the
// same palette, so the same characters). Every id starts `aw_`. Stumps, braziers and brambles are
// for the embers (src/overworld/embers.js).

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, WOOD, HOT } from './ashProps.js';

export const AW_PALETTE = AR_PALETTE;

const IRON = ['#151314', '#2c2829', '#46403e', '#625a56'];
const BARK = ['#141010', '#241c18', '#34281f', '#4a3a2c'];
const SLATE = ['#262a30', '#343a42', '#454c55', '#5c646c'];
const MOSS = ['#2e3a24', '#3e4e2c', '#56683a'];
const FLAME = ['#c84a14', '#ff8c2a', '#ffc04a', '#fff0a0'];
const TURF = ['#2e2a22', '#3e382c', '#4e4636'];

// Ash drifted against the foot of a thing, from x0 to x1, its top `rise` above y.
function drift(g, x0, x1, y, rise = 3, seed = 0) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x + seed) * 0.6);
    g.rect(x, top, 1, y - top + 1, ASH[2]);
    g.set(x, top, ASH[3]);
    if (roll(x * 3 + seed) < 0.2) g.set(x, top, ASH[4]);
  }
}

// Little flames licking up from a bed between x0 and x1 at row y, `frame` turning them.
function flames(g, x0, x1, y, tall, frame) {
  for (let x = x0; x <= x1; x++) {
    const h = Math.max(1, Math.round(tall * (0.45 + 0.55 * roll(x * 7 + frame * 13))));
    for (let k = 0; k < h; k++) {
      const c = k < h * 0.3 ? FLAME[1] : k < h * 0.65 ? FLAME[2] : FLAME[3];
      g.set(x + (k > h * 0.6 && roll(x + k + frame) < 0.5 ? (frame % 2 ? 1 : -1) : 0), y - k, k === h - 1 && roll(x + frame) < 0.4 ? FLAME[0] : c);
    }
  }
  for (let x = x0; x <= x1; x += 2) g.set(x, y, FLAME[0]);
}

// --- A stump that has smouldered for a hundred years: split, black, a red heart in the split. ---
function smoulderStump(frame) {
  const g = new Grid(18, 20);
  g.oval(9, 18, 8, 2, ASH[1]);
  g.rect(3, 6, 12, 12, BARK[1]);
  g.rect(4, 6, 3, 12, BARK[2]);
  g.rect(12, 7, 2, 11, BARK[0]);
  // The broken top, jagged.
  for (let x = 3; x < 15; x++) g.rect(x, 4 + Math.round(roll(x * 5) * 3), 1, 3, BARK[x < 9 ? 2 : 1]);
  // Roots into the ash.
  g.line(3, 16, 0, 18, BARK[1]);
  g.line(14, 16, 17, 19, BARK[1]);
  // The split down the middle, glowing from inside.
  const glow = [HOT[0], HOT[1], HOT[2]];
  g.line(9, 5, 8, 15, CHAR[0]);
  g.line(10, 5, 9, 15, CHAR[0]);
  for (let y = 7; y < 15; y++) if (roll(y * 3 + frame) < 0.7) g.set(y % 2 ? 9 : 8, y, glow[(y + frame) % 3]);
  g.set(9, 11, HOT[2]);
  g.set(8, 12, frame === 1 ? HOT[2] : HOT[1]);
  // Grey ash on the top, a crumb of ember on it.
  g.rect(4, 6, 4, 1, ASH[3]);
  g.rect(11, 7, 3, 1, ASH[3]);
  if (frame !== 2) g.set(6, 5, HOT[1]);
  // A wisp of smoke going up.
  g.set(9 + (frame - 1), 2, ASH[2]);
  g.set(10 + (frame % 2), 0, ASH[1]);
  drift(g, 1, 16, 19, 2, 4);
  g.outline(OUT);
  return g.rows();
}

// --- A woodward's fire-basket: an iron cage on a post, full of grey dead ash (or burning). ---
function brazier(lit, frame = 0) {
  const g = new Grid(16, 30);
  // Post and its foot.
  g.rect(7, 12, 2, 17, IRON[1]);
  g.rect(7, 12, 1, 17, IRON[2]);
  g.rect(5, 26, 6, 2, IRON[1]);
  g.line(4, 28, 7, 24, IRON[1]);
  g.line(11, 28, 8, 24, IRON[1]);
  // The basket: a bowl of iron straps.
  g.poly([[2, 5], [14, 5], [12, 12], [4, 12]], IRON[0]);
  for (let x = 3; x <= 13; x += 2) g.line(x, 5, Math.round(4 + (x - 3) * 0.8), 12, IRON[2]);
  g.rect(2, 5, 13, 1, IRON[3]);
  g.rect(4, 11, 9, 1, IRON[2]);
  if (!lit) {
    // Dead: grey ash heaped in it, a charred stick.
    g.oval(8, 5, 5, 2, ASH[2]);
    g.rect(5, 3, 6, 1, ASH[3]);
    g.line(5, 2, 10, 4, CHAR[2]);
  } else {
    g.oval(8, 5, 5, 1, HOT[0]);
    g.rect(4, 5, 9, 1, HOT[1]);
    flames(g, 4, 12, 4, 6, frame);
  }
  drift(g, 2, 14, 29, 2, 9);
  g.outline(OUT);
  return g.rows();
}

// --- The farm's corn-drying kiln: a stone hump with a fire mouth at its foot (dead, or lit). ---
function kiln(lit, frame = 0) {
  const g = new Grid(32, 24);
  g.poly([[2, 23], [6, 8], [12, 4], [20, 4], [26, 8], [30, 23]], STONE[1]);
  for (let y = 7; y < 23; y += 3) for (let x = 4 + ((y / 3) % 2) * 2; x < 29; x += 5) g.rect(x, y, 4, 2, roll(x + y * 3) < 0.5 ? STONE[2] : STONE[1]);
  // The flue at the top.
  g.rect(13, 1, 6, 4, STONE[0]);
  g.rect(14, 1, 4, 1, CHAR[0]);
  // The mouth.
  g.rect(12, 14, 8, 9, CHAR[0]);
  g.oval(16, 14, 4, 3, CHAR[0]);
  g.rect(11, 13, 10, 1, STONE[3]);
  if (lit) {
    g.rect(13, 19, 6, 3, HOT[0]);
    flames(g, 13, 18, 20, 5, frame);
    g.set(16 + (frame % 2), 0, ASH[2]);
  } else {
    g.rect(13, 19, 6, 3, ASH[1]);
    g.rect(14, 18, 3, 1, ASH[2]);
  }
  // Ash on its back.
  g.poly([[8, 7], [12, 4], [20, 4], [24, 7], [16, 6]], ASH[3]);
  drift(g, 0, 31, 23, 3, 2);
  g.outline(OUT);
  return g.rows();
}

// --- Dead brambles: a hedge of black thorn, dry as paper, waist high. Two shapes. ---
function brambles(seed) {
  const g = new Grid(16, 22);
  for (let i = 0; i < 9; i++) {
    const x0 = 1 + Math.floor(roll(seed + i) * 14);
    const y0 = 21;
    const x1 = Math.max(0, Math.min(15, x0 + Math.round((roll(seed + i * 5) - 0.5) * 14)));
    const y1 = 3 + Math.floor(roll(seed + i * 9) * 10);
    const mx = (x0 + x1) / 2 + (roll(seed + i * 2) - 0.5) * 6;
    g.line(x0, y0, Math.round(mx), Math.round((y0 + y1) / 2) - 2, i % 3 ? CHAR[2] : CHAR[3]);
    g.line(Math.round(mx), Math.round((y0 + y1) / 2) - 2, x1, y1, i % 2 ? CHAR[2] : CHAR[1]);
    // Thorns.
    for (let k = 0; k < 3; k++) g.set(Math.round(mx + (x1 - mx) * (k / 3)) + 1, Math.round((y0 + y1) / 2 - 2 + (y1 - (y0 + y1) / 2) * (k / 3)), '#5a4a3a');
  }
  // Grey ash caught in the tangle.
  for (let i = 0; i < 6; i++) g.set(2 + Math.floor(roll(seed + 40 + i) * 12), 6 + Math.floor(roll(seed + 50 + i) * 12), ASH[3]);
  // A dead leaf or two, curled.
  g.set(4 + (seed % 5), 9, '#6a4a2a');
  g.set(11 - (seed % 3), 13, '#5a3e24');
  drift(g, 0, 15, 21, 3, seed);
  g.outline(OUT);
  return g.rows();
}

// --- Where something burnt away: a black ring in the ash, flecked with a few last sparks. ---
function scorch() {
  const g = new Grid(16, 10);
  g.oval(8, 5, 7, 3, '#3a3532');
  g.oval(8, 5, 5, 2, '#26211f');
  for (let i = 0; i < 6; i++) g.set(2 + Math.floor(roll(i + 70) * 12), 3 + Math.floor(roll(i + 80) * 4), i < 2 ? HOT[0] : '#14100e');
  return g.rows();
}

// --- The charcoal burners' clamp: a dome of turf over a stack of wood, smoking at the top for a hundred years. ---
function clamp(frame) {
  const g = new Grid(60, 42);
  g.oval(30, 30, 28, 17, TURF[1]);
  g.rect(2, 30, 57, 11, TURF[1]);
  // Turf sods, laid like scales.
  for (let y = 15; y < 41; y += 3) for (let x = 4 + ((y / 3) % 2) * 3; x < 57; x += 6) if (g.get(x, y)) g.rect(x, y, 5, 2, roll(x * 2 + y) < 0.5 ? TURF[2] : TURF[0]);
  // Ash on its shoulders like snow.
  g.oval(30, 17, 20, 4, ASH[2]);
  g.oval(28, 15, 12, 3, ASH[3]);
  g.oval(40, 20, 6, 2, ASH[2]);
  // The vent at the top, red inside, smoke going up.
  g.oval(30, 13, 3, 1, CHAR[0]);
  g.set(30, 13, HOT[frame % 3]);
  g.set(29, 13, HOT[(frame + 1) % 3]);
  for (let k = 0; k < 6; k++) g.set(30 + Math.round(Math.sin(frame * 1.7 + k) * 1.5), 11 - k * 2, k < 3 ? ASH[2] : ASH[1]);
  // The side vent near the foot (east), glowing: where Bramble reaches in.
  g.oval(47, 32, 3, 2, CHAR[0]);
  g.set(47, 32, HOT[(frame + 2) % 3]);
  g.set(46, 33, HOT[frame % 3]);
  // The burners' ladder laid against it, charred.
  g.line(9, 40, 18, 21, WOOD[0]);
  g.line(13, 41, 22, 22, WOOD[0]);
  for (let k = 0; k < 5; k++) g.line(10 + k * 2, 37 - k * 4, 14 + k * 2, 38 - k * 4, WOOD[1]);
  drift(g, 0, 59, 41, 3, 6);
  g.outline(OUT);
  return g.rows();
}

// --- A tree of the wood buried to its shoulders: the crown's black limbs forking out of the ash. ---
function crown(seed) {
  const g = new Grid(34, 34);
  const base = 31;
  const limb = (x0, y0, x1, y1, t) => g.thick(x0, y0, x1, y1, t, BARK[1]);
  limb(17, base, 16, base - 10, 4);
  limb(16, base - 9, 6 + seed % 3, base - 22, 3);
  limb(17, base - 9, 28 - seed % 4, base - 24, 3);
  limb(16, base - 12, 15, base - 29, 2);
  limb(8, base - 19, 3, base - 26, 1);
  limb(26, base - 21, 32, base - 27, 1);
  limb(15, base - 24, 11, base - 31, 1);
  limb(15, base - 22, 20, base - 32, 1);
  // Light down one side of every limb.
  for (let y = 0; y < base; y++) for (let x = 0; x < 34; x++) if (g.get(x, y) === BARK[1] && !g.get(x - 1, y)) g.set(x, y, BARK[3]);
  // Ash lying along the tops of the limbs.
  for (let x = 0; x < 34; x++) for (let y = 0; y < base; y++) if (g.get(x, y) && !g.get(x, y - 1) && roll(x * 7 + y + seed) < 0.6) { g.set(x, y, ASH[3]); break; }
  drift(g, 6, 28, base + 2, 4, seed);
  g.outline(OUT);
  return g.rows();
}

// --- A hay wain left in the lane: its big wheels sunk, its load burnt to black. ---
function wain() {
  const g = new Grid(48, 30);
  // The bed and its rails.
  g.rect(4, 12, 40, 6, WOOD[1]);
  g.rect(4, 12, 40, 1, WOOD[2]);
  for (let x = 6; x < 44; x += 5) g.rect(x, 7, 1, 6, WOOD[1]);
  g.rect(4, 7, 40, 1, WOOD[2]);
  // The load: hay gone to charcoal, slumped.
  g.poly([[6, 12], [8, 4], [20, 1], [34, 2], [42, 6], [42, 12]], CHAR[1]);
  for (let i = 0; i < 18; i++) g.line(8 + i * 2, 11, 9 + i * 2 + Math.round(roll(i) * 2), 4 + Math.round(roll(i + 9) * 3), i % 2 ? CHAR[2] : CHAR[0]);
  g.poly([[10, 4], [20, 1], [34, 2], [30, 4]], ASH[3]);
  // Wheels, sunk to their hubs.
  for (const cx of [12, 36]) {
    g.oval(cx, 21, 7, 7, WOOD[0]);
    g.oval(cx, 21, 5, 5, null);
    for (let a = 0; a < 6; a++) g.line(cx, 21, cx + Math.round(Math.cos(a * 1.05) * 5), 21 + Math.round(Math.sin(a * 1.05) * 5), WOOD[1]);
    g.oval(cx, 21, 1, 1, IRON[2]);
  }
  // The shafts, down in the ash where the horse stood.
  g.line(44, 16, 47, 22, WOOD[1]);
  g.line(44, 14, 47, 19, WOOD[1]);
  drift(g, 0, 47, 29, 7, 3);
  g.outline(OUT);
  return g.rows();
}

// --- The marked oak: the biggest tree in the wood, dead and standing, its trunk cut with marks. ---
function markedOak() {
  const g = new Grid(68, 80);
  const base = 76;
  const limb = (x0, y0, x1, y1, t, c = BARK[1]) => g.thick(x0, y0, x1, y1, t, c);
  // The trunk, wide and buttressed.
  g.poly([[20, base], [24, 40], [28, 30], [40, 30], [44, 40], [48, base]], BARK[1]);
  g.poly([[14, base], [22, 60], [26, base]], BARK[1]);
  g.poly([[44, base], [48, 58], [56, base]], BARK[1]);
  // Bark ridges.
  for (let x = 23; x < 46; x += 3) g.line(x, 34 + Math.round(roll(x) * 6), x + Math.round((roll(x + 3) - 0.5) * 3), base - 2, BARK[0]);
  for (let x = 25; x < 44; x += 4) g.line(x + 1, 36, x + 1, base - 6, BARK[2]);
  // The crown: great limbs.
  limb(30, 32, 10, 12, 5);
  limb(38, 32, 58, 10, 5);
  limb(34, 31, 33, 2, 4);
  limb(14, 16, 2, 10, 2);
  limb(12, 14, 14, 2, 2);
  limb(54, 13, 66, 6, 2);
  limb(56, 12, 52, 1, 2);
  limb(33, 10, 24, 1, 2);
  limb(34, 8, 44, 0, 2);
  // Light on their upper sides.
  for (let y = 0; y < 34; y++) for (let x = 0; x < 68; x++) if (g.get(x, y) === BARK[1] && !g.get(x, y - 1)) g.set(x, y, BARK[3]);
  // Ash along the limbs.
  for (let x = 0; x < 68; x++) for (let y = 0; y < 34; y++) if (g.get(x, y) && !g.get(x, y - 1) && roll(x * 5 + y) < 0.55) { g.set(x, y, ASH[3]); break; }
  // The blaze: bark cut away to the pale wood, an arrow, old and grown over at the edges.
  g.rect(28, 44, 12, 22, '#6a5844');
  g.rect(29, 45, 10, 20, '#8a7458');
  g.rect(27, 44, 1, 22, BARK[2]);
  g.rect(40, 44, 1, 22, BARK[2]);
  g.line(34, 47, 34, 54, '#3a2e22');
  g.line(31, 50, 34, 47, '#3a2e22');
  g.line(37, 50, 34, 47, '#3a2e22');
  // Under it, six marks, each by a different hand: a square, a line of tiny writing, two strokes
  // side by side, a smile; the singer's five lines; and down at the root, the goat's teeth.
  g.rect(30, 56, 3, 3, '#3a2e22');
  g.set(31, 57, '#8a7458');
  for (let x = 35; x < 39; x++) g.set(x, 57, x % 2 ? '#3a2e22' : '#5a4a38');
  g.line(30, 60, 30, 62, '#3a2e22');
  g.line(32, 60, 32, 63, '#3a2e22');
  g.set(36, 61, '#3a2e22');
  g.set(38, 61, '#3a2e22');
  g.line(36, 63, 38, 63, '#3a2e22');
  for (let k = 0; k < 5; k++) g.set(30 + k, 64, k % 2 ? '#3a2e22' : '#5a4a38');
  g.rect(26, 70, 6, 3, '#4a3a2c');
  for (let x = 26; x < 32; x += 2) g.set(x, 71, '#7a6448');
  // And one fresh one, pale and badly cut: a seventh.
  g.line(39, 59, 40, 64, '#c8b498');
  g.line(41, 59, 40, 64, '#c8b498');
  // A hollow at the foot, dark.
  g.oval(44, 70, 3, 4, CHAR[0]);
  // Roots, and the ash drifted round them.
  g.line(14, base, 6, base + 2, BARK[1]);
  g.line(56, base, 64, base + 2, BARK[1]);
  drift(g, 4, 64, base + 3, 5, 11);
  g.outline(OUT);
  return g.rows();
}

// --- Flowers coming up through the ash: cornflowers, poppies, daisies, in a little clump. ---
function flowers(kind) {
  const g = new Grid(16, 12);
  const sets = [['#4a6ec8', '#7a9ae0'], ['#c8302a', '#e8584a'], ['#e8e4d8', '#f0d040']];
  const [a, b] = sets[kind];
  const spots = [[3, 5], [7, 3], [11, 6], [5, 8], [13, 3], [9, 8], [1, 7], [14, 7], [10, 2]];
  // Ash pushed up round them, cracked.
  g.oval(8, 9, 7, 2, ASH[3]);
  g.line(2, 9, 6, 10, ASH[1]);
  for (const [x, y] of spots.slice(0, 7 + (kind % 2) * 2)) {
    g.line(x, y + 1, x + (x % 2 ? 1 : 0), 10, '#4f8a4a');
    g.set(x - 1, y + 3, '#6aa65c');
    g.set(x, y, a);
    g.set(x + 1, y, kind === 2 ? a : b);
    g.set(x, y - 1, a);
    if (kind === 2) g.set(x, y, '#f0d040');
  }
  g.set(1, 10, '#6aa65c');
  g.set(14, 10, '#6aa65c');
  return g.rows();
}

// --- The farmhouse, buried to the eaves: its slate roof, a dormer, and its chimney, warm. ---
function farmRoof() {
  const g = new Grid(100, 56);
  const eave = 46;
  // The roof slope, seen from the yard, the ridge along the top.
  g.poly([[2, eave], [14, 14], [86, 14], [98, eave]], SLATE[1]);
  for (let y = 16; y < eave; y += 3) {
    const left = 2 + Math.round((eave - y) * 0.37);
    const right = 98 - Math.round((eave - y) * 0.37);
    for (let x = left + ((y / 3) % 2) * 3; x < right; x += 6) g.rect(x, y, 5, 2, roll(x * 3 + y) < 0.3 ? SLATE[2] : roll(x + y) < 0.2 ? SLATE[0] : SLATE[1]);
  }
  g.rect(14, 13, 72, 2, SLATE[3]);
  // A few slates gone, showing the black battens.
  for (const [x, y] of [[30, 22], [58, 30], [70, 19], [22, 38]]) { g.rect(x, y, 5, 3, CHAR[0]); g.rect(x, y + 1, 5, 1, WOOD[0]); }
  // The dormer, its window black, a curtain still in it.
  g.poly([[40, 30], [48, 22], [56, 30]], SLATE[2]);
  g.rect(42, 30, 12, 10, STONE[1]);
  g.rect(44, 31, 8, 7, CHAR[0]);
  g.rect(44, 31, 3, 7, '#5a3a3a');
  g.rect(43, 38, 10, 1, STONE[3]);
  // Moss in the gutters, the only green: the farm's last.
  for (let x = 6; x < 94; x += 2) if (roll(x * 5) < 0.4) g.set(x, eave - 1, MOSS[Math.floor(roll(x) * 3)]);
  // The chimney stack at the east end, warm brick, a red glow low in its pot.
  g.rect(76, 0, 10, 16, '#4a2c24');
  for (let y = 1; y < 15; y += 3) for (let x = 76 + ((y / 3) % 2) * 2; x < 86; x += 4) g.rect(x, y, 3, 2, roll(x + y * 3) < 0.5 ? '#6a3e30' : '#5a342a');
  g.rect(75, 0, 12, 2, STONE[2]);
  g.rect(78, 0, 6, 1, CHAR[0]);
  g.set(80, 0, HOT[0]);
  // Ash lying thick on the slope and along the ridge, the eaves going under it.
  g.poly([[16, 15], [30, 13], [50, 14], [74, 13], [76, 16], [40, 17]], ASH[3]);
  g.poly([[0, 55], [0, eave - 2], [10, eave - 6], [30, eave - 3], [60, eave - 5], [88, eave - 3], [100, eave - 6], [100, 55]], ASH[2]);
  g.rect(6, eave - 4, 30, 1, ASH[3]);
  g.rect(60, eave - 5, 26, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- The mill house's gable over the race, buried to the sill, the door with the heights on it. ---
function mill() {
  const g = new Grid(80, 64);
  g.rect(6, 22, 68, 38, STONE[1]);
  g.poly([[4, 24], [40, 2], [76, 24]], SLATE[1]);
  for (let y = 6; y < 24; y += 3) for (let x = 40 - (y - 2) * 1.6 + ((y / 3) % 2) * 3; x < 40 + (y - 2) * 1.6; x += 6) g.rect(Math.round(x), y, 5, 2, roll(x + y) < 0.3 ? SLATE[2] : SLATE[1]);
  for (let y = 24; y < 58; y += 4) for (let x = 6 + ((y / 4) % 2) * 3; x < 73; x += 7) g.rect(x, y, 6, 3, roll(x * 3 + y) < 0.5 ? STONE[2] : STONE[1]);
  // The loft door and its hoist beam (a hook on a rope, hanging off the beam).
  g.rect(35, 10, 10, 10, WOOD[1]);
  g.rect(36, 11, 8, 8, WOOD[0]);
  g.rect(33, 8, 14, 2, WOOD[2]);
  g.line(46, 9, 46, 18, '#8a7a62');
  g.set(46, 19, IRON[3]);
  // Two windows.
  for (const wx of [14, 58]) { g.rect(wx, 30, 9, 9, CHAR[0]); g.rect(wx + 4, 30, 1, 9, WOOD[1]); g.rect(wx, 34, 9, 1, WOOD[1]); g.rect(wx - 1, 39, 11, 1, STONE[3]); }
  // The door, painted once (a ghost of green), with the children's heights pencilled up the frame.
  g.rect(34, 34, 12, 24, '#3a4a3a');
  g.rect(35, 35, 10, 22, '#4a5a48');
  g.rect(33, 33, 14, 1, STONE[3]);
  for (const y of [40, 42, 45, 46, 49, 54, 55]) g.rect(46, y, 2, 1, '#d8d2c4');
  g.set(44, 46, IRON[3]);
  // Ash up to the sill.
  g.poly([[0, 63], [0, 54], [14, 50], [30, 56], [52, 55], [66, 50], [80, 54], [80, 63]], ASH[2]);
  g.rect(14, 50, 14, 1, ASH[3]);
  g.rect(56, 50, 12, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- The mill wheel, still turning in the race after a hundred years. Four frames. ---
function millWheel(frame) {
  const g = new Grid(44, 46);
  const cx = 22;
  const cy = 22;
  g.oval(cx, cy, 20, 20, WOOD[0]);
  g.oval(cx, cy, 17, 17, null);
  g.oval(cx, cy, 3, 3, WOOD[1]);
  g.oval(cx, cy, 1, 1, IRON[2]);
  const turn = (frame * Math.PI) / 16;
  for (let a = 0; a < 8; a++) {
    const ang = turn + (a * Math.PI) / 4;
    g.line(cx, cy, cx + Math.round(Math.cos(ang) * 18), cy + Math.round(Math.sin(ang) * 18), WOOD[1]);
  }
  // The paddles round the rim.
  for (let a = 0; a < 16; a++) {
    const ang = turn + (a * Math.PI) / 8;
    const x = cx + Math.cos(ang) * 20;
    const y = cy + Math.sin(ang) * 20;
    g.thick(Math.round(x), Math.round(y), Math.round(x + Math.cos(ang) * 3), Math.round(y + Math.sin(ang) * 3), 2, WOOD[2]);
  }
  // Water dripping off the paddles on the way up, and green weed on the low ones.
  for (let k = 0; k < 4; k++) g.set(4 + k * 2 + (frame % 2), 26 + k * 3, '#8ab8c8');
  g.set(6, 34, MOSS[2]);
  g.set(38, 34, MOSS[1]);
  // The axle's housing on the wall side.
  g.rect(cx - 2, cy - 1, 4, 3, IRON[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The mill's old painted sign: the mill, the race, and a cherry tree in flower by it. ---
function millSign() {
  const g = new Grid(20, 26);
  g.rect(9, 12, 2, 13, WOOD[1]);
  g.rect(1, 1, 18, 12, WOOD[2]);
  g.rect(2, 2, 16, 10, '#a8b8b8');
  // The picture: green ground, blue water, the mill, the tree.
  g.rect(2, 8, 16, 4, '#5a8a4a');
  g.rect(2, 10, 16, 1, '#4a6ec8');
  g.rect(9, 4, 5, 4, '#c8b498');
  g.poly([[8, 4], [11, 2], [15, 4]], '#6a4a3a');
  g.oval(5, 6, 2, 2, '#e8a8b8');
  g.rect(5, 7, 1, 2, WOOD[0]);
  // Faded, scorched at one corner.
  g.rect(15, 2, 3, 3, '#6a5a48');
  g.set(17, 2, CHAR[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The stump of the cherry tree that grew by the race. ---
function cherryStump() {
  const g = new Grid(16, 12);
  g.rect(4, 4, 8, 7, '#3a2420');
  g.rect(4, 4, 8, 1, '#7a5040');
  g.oval(8, 4, 3, 1, '#9a6a52');
  g.set(8, 4, '#5a3a30');
  g.line(4, 10, 1, 11, '#3a2420');
  g.line(11, 10, 15, 11, '#3a2420');
  drift(g, 0, 15, 11, 1, 8);
  g.outline(OUT);
  return g.rows();
}

// --- The woodwards' boundary stone: a worn standing stone, a line cut on each face. ---
function boundaryStone() {
  const g = new Grid(16, 26);
  g.poly([[3, 25], [4, 5], [7, 1], [11, 2], [13, 7], [13, 25]], STONE[2]);
  g.poly([[9, 3], [11, 2], [13, 7], [13, 25], [10, 25]], STONE[1]);
  g.line(5, 8, 5, 22, STONE[3]);
  for (let y = 9; y < 20; y += 3) g.line(6, y, 9, y, STONE[0]);
  g.set(7, 12, MOSS[1]);
  g.set(6, 13, MOSS[2]);
  drift(g, 0, 15, 25, 3, 12);
  g.outline(OUT);
  return g.rows();
}

// --- The woodwards' beacon: a cairn with an iron cradle full of old wood on top (dead, or burning). ---
function beacon(lit, frame = 0) {
  const g = new Grid(32, 38);
  g.poly([[3, 37], [7, 22], [25, 22], [29, 37]], STONE[1]);
  for (let y = 24; y < 37; y += 3) for (let x = 5 + ((y / 3) % 2) * 3; x < 28; x += 5) if (g.get(x, y)) g.rect(x, y, 4, 2, roll(x * 3 + y) < 0.5 ? STONE[2] : STONE[0]);
  // The cradle.
  g.rect(8, 14, 16, 8, IRON[0]);
  for (let x = 8; x < 24; x += 3) g.rect(x, 14, 1, 8, IRON[2]);
  g.rect(7, 14, 18, 1, IRON[3]);
  if (!lit) {
    for (let i = 0; i < 7; i++) g.line(9 + i * 2, 13, 11 + i * 2 - (i % 2) * 4, 9 + (i % 3), CHAR[2]);
    g.rect(9, 12, 14, 2, ASH[3]);
  } else {
    g.rect(8, 12, 16, 3, HOT[0]);
    flames(g, 8, 23, 12, 11, frame);
  }
  drift(g, 0, 31, 37, 3, 21);
  g.outline(OUT);
  return g.rows();
}

// --- A rick of hay by the threshing floor, gone to black, its thatch cap still on it. ---
function rick() {
  const g = new Grid(32, 26);
  g.poly([[2, 25], [4, 10], [16, 3], [28, 10], [30, 25]], CHAR[1]);
  for (let i = 0; i < 14; i++) g.line(4 + i * 2, 24, 5 + i * 2, 11 + Math.round(roll(i) * 3), i % 2 ? CHAR[2] : CHAR[0]);
  g.poly([[3, 11], [16, 2], [29, 11], [16, 8]], '#4a3a2a');
  g.poly([[8, 8], [16, 3], [24, 8], [16, 6]], ASH[3]);
  g.rect(15, 0, 2, 3, WOOD[1]);
  drift(g, 0, 31, 25, 4, 17);
  g.outline(OUT);
  return g.rows();
}

// --- A flail left leaning, the threshers' tool: two sticks joined by a strap. ---
function flail() {
  const g = new Grid(14, 22);
  g.line(3, 21, 8, 4, WOOD[2]);
  g.line(4, 21, 9, 4, WOOD[1]);
  g.rect(8, 2, 3, 3, '#6a5040');
  g.line(10, 3, 12, 14, WOOD[2]);
  g.line(11, 3, 13, 14, WOOD[1]);
  drift(g, 0, 13, 21, 2, 5);
  g.outline(OUT);
  return g.rows();
}

// --- A smooth flat stone of the threshing floor's edge, a bench to sit on. ---
function benchStone() {
  const g = new Grid(32, 12);
  g.rect(2, 4, 28, 6, STONE[2]);
  g.rect(2, 4, 28, 1, STONE[3]);
  g.rect(4, 10, 4, 2, STONE[1]);
  g.rect(24, 10, 4, 2, STONE[1]);
  g.rect(14, 4, 8, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- The mill's doorstep, worn hollow in the middle by feet going in and out. ---
function doorstep() {
  const g = new Grid(16, 8);
  g.rect(1, 2, 14, 5, STONE[2]);
  g.rect(1, 2, 14, 1, STONE[3]);
  g.oval(8, 4, 4, 1, STONE[1]);
  g.rect(3, 6, 10, 1, STONE[0]);
  g.set(12, 3, ASH[3]);
  g.set(2, 5, ASH[3]);
  return g.rows();
}

export const AW_PROP_SPRITES = {
  aw_doorstep: doorstep(),
  aw_smoulder_stump: smoulderStump(0),
  aw_brazier: brazier(false),
  aw_brazier_lit: brazier(true, 0),
  aw_kiln: kiln(false),
  aw_kiln_lit: kiln(true, 0),
  aw_dead_brambles: brambles(3),
  aw_dead_brambles_b: brambles(17),
  aw_scorch: scorch(),
  aw_clamp: clamp(0),
  aw_crown: crown(1),
  aw_crown_b: crown(6),
  aw_wain: wain(),
  aw_marked_oak: markedOak(),
  aw_flowers_blue: flowers(0),
  aw_flowers_red: flowers(1),
  aw_flowers_white: flowers(2),
  aw_farm_roof: farmRoof(),
  aw_mill: mill(),
  aw_millwheel: millWheel(0),
  aw_mill_sign: millSign(),
  aw_cherry_stump: cherryStump(),
  aw_boundary_stone: boundaryStone(),
  aw_beacon: beacon(false),
  aw_beacon_lit: beacon(true, 0),
  aw_rick: rick(),
  aw_flail: flail(),
  aw_bench_stone: benchStone(),
};

// What moves: the stump's heart breathing, the clamp's smoke, fires, the wheel going round.
export const AW_SMOULDER_STUMP_SPRITES = { f1: smoulderStump(0), f2: smoulderStump(1), f3: smoulderStump(2) };
export const AW_BRAZIER_LIT_SPRITES = { f1: brazier(true, 0), f2: brazier(true, 1), f3: brazier(true, 2) };
export const AW_KILN_LIT_SPRITES = { f1: kiln(true, 0), f2: kiln(true, 1), f3: kiln(true, 2) };
export const AW_CLAMP_SPRITES = { f1: clamp(0), f2: clamp(1), f3: clamp(2) };
export const AW_MILLWHEEL_SPRITES = { f1: millWheel(0), f2: millWheel(1), f3: millWheel(2), f4: millWheel(3), f5: millWheel(4), f6: millWheel(5), f7: millWheel(6), f8: millWheel(7) };
export const AW_BEACON_LIT_SPRITES = { f1: beacon(true, 0), f2: beacon(true, 1), f3: beacon(true, 2) };

export const AW_FOOTPRINTS = {
  aw_kiln: 2, aw_kiln_lit: 2, aw_clamp: 3, aw_crown: 2, aw_crown_b: 2, aw_wain: 3, aw_marked_oak: 4,
  aw_farm_roof: 6, aw_mill: 5, aw_millwheel: 2, aw_beacon: 2, aw_beacon_lit: 2, aw_rick: 2, aw_bench_stone: 2,
};
