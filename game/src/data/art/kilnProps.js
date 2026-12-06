// Props for Chapter 6's KILNWORKS (area 8, rooms `kw_*`): the town's brick and pottery works on the clay
// flats. Bottle kilns like great jars, chimneys, the iron ash-pit doors of the flues, small kilns to fire
// again (lit, the heat stands up over the grate beside them), the great kiln's fire-mouths, carts of bricks
// stopped where they stood, racks of grey unfired pots, saggar stacks, the pug mill and its harness, the
// potter's wheel with a pot still on it, the firing slate, and the last firing's cups. Drawn like
// ashProps.js (its painter and its palette). Every id starts `kw_`. (draft, 24 November 2026)

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, WOOD } from './ashProps.js';

export const KW_PALETTE = AR_PALETTE;

const BRICK = ['#4a2014', '#6a2e1e', '#8a3e2c', '#a24c34', '#c0664a'];
const CLAY = ['#5a3020', '#7a4430', '#9a5a40', '#b47a5a'];
const POT = ['#6e6a64', '#8a857e', '#a49e96', '#c2bcb2'];   // grey, unfired
const IRON = ['#141212', '#262222', '#3a3434', '#56504c', '#746c66'];
const HOT = ['#5a1a0a', '#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070', '#fff0a0'];
const GLAZE = ['#1e4a5a', '#2e6e7e', '#4a9aa4', '#8ad0c8', '#e8f4ee'];
const HONEY = ['#7a4a12', '#b0741e', '#e0a83a'];
const SLATE = ['#2a2e34', '#3a4048', '#4e5660'];
const CHALKW = '#e8e4dc';

// Ash settled on the upper edges of a thing: the highest pixel of every other column.
function ashTop(g, c = ASH[3], every = 2) {
  for (let x = 0; x < g.w; x += every) {
    for (let y = 0; y < g.h; y++) if (g.get(x, y)) { g.set(x, y, c); break; }
  }
}

// Bricks in courses over a rectangle.
function courses(g, x0, y0, w, h, shade = 0) {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const row = Math.floor((y - y0) / 3);
      const joint = (y - y0) % 3 === 2 || (x - x0 + (row % 2) * 3) % 6 === 5;
      g.set(x, y, joint ? BRICK[0] : BRICK[Math.min(4, 2 + shade + (roll(x * 3 + y * 7) < 0.25 ? 1 : 0))]);
    }
  }
}

// --- A bottle kiln: a great brick jar, wider at the shoulder, a door at its foot. ---
// `door`: 'open' (dark), 'heaped' (buried to the lintel in packed ash), 'cleared' (open again, ash spilled out).
function bottleKiln(door = 'open', number = null) {
  const g = new Grid(48, 72);
  // The body: a bottle, its sides curving in to the neck.
  for (let y = 10; y < 70; y++) {
    const k = (y - 10) / 60;
    const half = y < 22 ? 6 + (y - 10) * 0.45 : Math.round(12 + 10 * Math.sin(Math.min(1, (k - 0.2) / 0.55) * Math.PI / 2));
    for (let x = 24 - half; x <= 24 + half; x++) {
      const row = Math.floor(y / 3);
      const joint = y % 3 === 2 || (x + (row % 2) * 3) % 6 === 5;
      const lit = x < 24 - half * 0.4 ? 3 : x > 24 + half * 0.5 ? 1 : 2;
      g.set(x, y, joint ? BRICK[0] : BRICK[lit]);
    }
  }
  // Iron bands round its belly.
  for (const y of [34, 48, 60]) for (let x = 2; x < 46; x++) if (g.get(x, y)) g.set(x, y, IRON[2]);
  // The rim at the neck, soot streaks down from it.
  g.rect(17, 8, 14, 3, BRICK[1]);
  g.rect(18, 8, 12, 1, BRICK[3]);
  for (let i = 0; i < 5; i++) g.rect(19 + i * 2 + (i % 2), 11, 1, 6 + Math.floor(roll(i * 5) * 10), CHAR[1]);
  // The door: an arch at its foot.
  const dx = 18;
  const dy = 52;
  g.rect(dx - 1, dy - 1, 14, 19, BRICK[1]);
  g.oval(dx + 6, dy + 2, 7, 4, BRICK[1]);
  if (door === 'heaped') {
    g.rect(dx, dy, 12, 17, CHAR[2]);
    g.oval(dx + 6, dy + 2, 6, 3, CHAR[2]);
    // Packed ash to the lintel, spilling out in a fan.
    g.oval(dx + 6, 66, 14, 6, ASH[1]);
    g.oval(dx + 6, 63, 10, 8, ASH[2]);
    g.oval(dx + 6, 58, 6, 6, ASH[3]);
    for (let i = 0; i < 6; i++) g.rect(dx - 4 + i * 4, 61 + (i % 2), 3, 1, ASH[4]);
  } else {
    g.rect(dx, dy, 12, 17, CHAR[0]);
    g.oval(dx + 6, dy + 2, 6, 3, CHAR[0]);
    g.rect(dx + 2, dy + 12, 8, 5, CHAR[1]);
    if (door === 'cleared') { g.oval(dx + 6, 68, 12, 3, ASH[2]); g.rect(dx + 2, 67, 8, 1, ASH[3]); }
  }
  // A painted number on the shoulder, white and flaking.
  if (number === 5) {
    const n = ['###', '#..', '###', '..#', '###'];
    n.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#' && roll(i + j * 7) > 0.15) g.set(22 + i, 26 + j, CHALKW); }));
  }
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- A small kiln to fire again: a squat brick oven with an iron door. Cold, or lit. ---
function kiln(lit = false, frame = 0) {
  const g = new Grid(32, 40);
  courses(g, 3, 12, 26, 27, 0);
  g.oval(16, 12, 13, 8, BRICK[2]);
  courses(g, 6, 5, 20, 8, 1);
  g.oval(16, 6, 9, 3, BRICK[3]);
  // The chimney pot on top.
  g.rect(13, 0, 6, 7, BRICK[1]);
  g.rect(13, 0, 6, 1, BRICK[3]);
  // The fire-hole: an arch with an iron door hung open.
  g.rect(10, 24, 12, 13, BRICK[0]);
  g.oval(16, 24, 6, 3, BRICK[0]);
  if (lit) {
    g.rect(11, 25, 10, 12, HOT[2]);
    g.oval(16, 25, 5, 2, HOT[2]);
    for (let x = 11; x < 21; x++) {
      const h = 3 + Math.round(4 * (0.5 + 0.5 * Math.sin((x + frame * 2) * 1.7)));
      for (let y = 0; y < h; y++) g.set(x, 36 - y, y < 2 ? HOT[6] : y < 4 ? HOT[5] : HOT[4]);
    }
    // Light spilling on the bricks round the hole.
    for (const [x, y] of [[9, 26], [22, 27], [9, 31], [22, 33], [12, 22], [19, 22]]) g.set(x, y, HOT[3]);
  } else {
    g.rect(11, 25, 10, 12, CHAR[0]);
    g.oval(16, 25, 5, 2, CHAR[0]);
    g.rect(12, 33, 8, 3, ASH[1]);
  }
  g.rect(22, 25, 2, 12, IRON[2]);
  g.rect(23, 25, 1, 12, IRON[4]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- One of the great kiln's fire-mouths: an arch in the curved wall, iron bars, cold or roaring. ---
function firemouth(lit = false, frame = 0) {
  const g = new Grid(20, 26);
  courses(g, 0, 2, 20, 24, 0);
  g.rect(4, 10, 12, 15, BRICK[0]);
  g.oval(10, 10, 6, 4, BRICK[0]);
  if (lit) {
    g.rect(5, 11, 10, 13, HOT[2]);
    g.oval(10, 11, 5, 3, HOT[3]);
    for (let x = 5; x < 15; x++) {
      const h = 4 + Math.round(5 * (0.5 + 0.5 * Math.sin((x + frame * 3) * 1.4)));
      for (let y = 0; y < h; y++) g.set(x, 23 - y, y < 2 ? HOT[6] : y < 5 ? HOT[5] : HOT[4]);
    }
  } else {
    g.rect(5, 11, 10, 13, CHAR[0]);
    g.oval(10, 11, 5, 3, CHAR[0]);
    g.rect(6, 20, 8, 3, ASH[1]);
  }
  for (const x of [7, 10, 13]) g.rect(x, 12, 1, 12, IRON[3]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- A flue's mouth: an iron ash-pit door low in a brick stub, at the ground. ---
function flueMouth(number = null) {
  const g = new Grid(18, 16);
  courses(g, 1, 3, 16, 12, 0);
  g.rect(4, 6, 10, 8, IRON[1]);
  g.rect(4, 6, 10, 1, IRON[3]);
  g.rect(5, 8, 8, 5, IRON[0]);
  for (const x of [6, 9, 12]) g.rect(x, 8, 1, 5, IRON[2]);
  g.rect(13, 9, 1, 2, IRON[4]);
  if (number) {
    // A number painted on the brick above the door.
    const shapes = { 1: ['.#', '##', '.#'], 2: ['##', '.#', '#.'], 3: ['##', '.#', '##'], 4: ['#.', '##', '.#'], 5: ['##', '#.', '##'] };
    (shapes[number] ?? []).forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') g.set(8 + i, 3 + j, CHALKW); }));
  }
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- A brick chimney, tall and square, its top black with soot. `cracked`: the tallest, split down one side. ---
function chimney(tall = 80, cracked = false) {
  const g = new Grid(14, tall);
  courses(g, 2, 4, 10, tall - 4, 0);
  for (let y = 4; y < tall; y++) { g.set(2, y, BRICK[3]); g.set(11, y, BRICK[1]); }
  g.rect(1, 2, 12, 3, BRICK[1]);
  g.rect(1, 2, 12, 1, BRICK[3]);
  g.rect(3, 0, 8, 2, CHAR[1]);
  g.rect(2, 5, 10, 6, CHAR[2]);
  for (let i = 0; i < 4; i++) g.rect(3 + i * 2, 11, 1, 3 + Math.floor(roll(i + tall) * 6), CHAR[2]);
  // Iron hoops to keep it standing.
  for (let y = 16; y < tall - 8; y += 18) for (let x = 2; x < 12; x++) g.set(x, y, IRON[2]);
  if (cracked) {
    let x = 9;
    for (let y = 14; y < tall - 10; y++) { g.set(x, y, CHAR[0]); g.set(x + 1, y, BRICK[0]); if (roll(y * 3) < 0.3) x += roll(y) < 0.5 ? -1 : 1; x = Math.max(5, Math.min(10, x)); }
  }
  // A base of bigger bricks, ash drifted against it.
  g.rect(1, tall - 6, 12, 6, BRICK[1]);
  g.rect(1, tall - 6, 12, 1, BRICK[3]);
  g.rect(0, tall - 2, 14, 2, ASH[2]);
  g.outline(OUT);
  return g.rows();
}

// --- The iron grate over a flue, flat in the floor: where the heat comes up. ---
function grate() {
  const g = new Grid(16, 10);
  g.rect(1, 1, 14, 8, IRON[1]);
  g.rect(1, 1, 14, 1, IRON[3]);
  for (let x = 2; x < 14; x += 2) g.rect(x, 2, 1, 6, IRON[0]);
  g.rect(2, 4, 12, 1, IRON[2]);
  g.outline(OUT);
  return g.rows();
}

// --- A cart of bricks, stopped where it stood, one shaft down in the ash. ---
function brickCart() {
  const g = new Grid(32, 24);
  g.rect(3, 9, 26, 7, WOOD[1]);
  g.rect(3, 9, 26, 1, WOOD[3]);
  for (let x = 4; x < 28; x += 5) g.rect(x, 10, 1, 6, WOOD[0]);
  // The load: bricks stacked in a block, a few slid off.
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
    const bx = 5 + i * 4 + (row % 2) * 2;
    const by = 3 + row * 2;
    if (bx + 3 > 28) continue;
    g.rect(bx, by, 3, 2, BRICK[2 + ((i + row) % 2)]);
    g.set(bx, by, BRICK[4]);
  }
  // The wheel, the shaft down.
  for (let a = 0; a < 6.3; a += 0.15) g.set(Math.round(10 + Math.cos(a) * 5), Math.round(18 + Math.sin(a) * 5), IRON[2]);
  for (let a = 0; a < 6.3; a += 1.05) g.line(10, 18, Math.round(10 + Math.cos(a) * 4), Math.round(18 + Math.sin(a) * 4), WOOD[2]);
  g.line(28, 13, 31, 21, WOOD[1]);
  g.rect(19, 21, 3, 2, BRICK[2]);
  g.rect(24, 22, 3, 2, BRICK[3]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- A stack of bricks, criss-crossed to dry. ---
function brickStack() {
  const g = new Grid(16, 22);
  for (let row = 0; row < 8; row++) {
    const y = 19 - row * 2;
    if (row % 2) for (let i = 0; i < 3; i++) g.rect(2 + i * 4, y, 3, 2, BRICK[2 + (i % 2)]);
    else g.rect(2, y, 12, 2, BRICK[2 + (row % 3 === 0 ? 1 : 0)]);
    g.set(2, y, BRICK[4]);
  }
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- A drying rack of grey unfired pots, shelf on shelf under a little roof. ---
function potRack(thumb = false) {
  const g = new Grid(32, 34);
  g.rect(2, 4, 2, 30, WOOD[1]);
  g.rect(28, 4, 2, 30, WOOD[1]);
  g.rect(1, 2, 30, 3, WOOD[2]);
  g.rect(1, 2, 30, 1, ASH[3]);
  for (const y of [12, 21, 30]) {
    g.rect(2, y, 28, 2, WOOD[2]);
    g.rect(2, y, 28, 1, WOOD[3]);
    for (let i = 0; i < 5; i++) {
      const px = 5 + i * 5;
      const tall = 4 + Math.floor(roll(i + y) * 3);
      g.rect(px, y - tall, 4, tall, POT[1 + (i % 2)]);
      g.rect(px, y - tall, 1, tall, POT[3]);
      g.rect(px, y - tall, 4, 1, POT[0]);
      if (roll(i * 9 + y) < 0.2) g.rect(px + 1, y - tall - 1, 2, 1, POT[0]);
    }
  }
  if (thumb) {
    // One pot set apart at the end of the low shelf, a little lopsided.
    g.rect(24, 25, 4, 5, POT[2]);
    g.rect(25, 27, 2, 1, POT[0]);
  }
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- The old ladder tower over the great pit: a timber frame, a ladder up it, a pulley at the top. ---
function ladderTower() {
  const g = new Grid(22, 64);
  g.rect(3, 6, 2, 58, WOOD[1]);
  g.rect(17, 6, 2, 58, WOOD[1]);
  for (let y = 10; y < 62; y += 12) g.line(4, y, 17, y + 10, WOOD[0]);
  for (let y = 8; y < 62; y += 4) g.rect(8, y, 6, 1, WOOD[2]);
  g.rect(8, 6, 1, 58, WOOD[2]);
  g.rect(13, 6, 1, 58, WOOD[2]);
  g.rect(1, 3, 20, 3, WOOD[2]);
  g.oval(11, 2, 2, 2, IRON[3]);
  g.line(11, 4, 11, 22, IRON[2]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- The pug mill: a round iron tub on a brick base, the shaft and the long arm the horse pulled. ---
function pugMill() {
  const g = new Grid(32, 34);
  g.oval(16, 28, 12, 4, BRICK[1]);
  g.rect(6, 14, 20, 14, IRON[1]);
  g.rect(6, 14, 4, 14, IRON[3]);
  g.oval(16, 14, 10, 3, IRON[2]);
  g.oval(16, 14, 8, 2, CLAY[1]);
  for (const y of [18, 24]) g.rect(6, y, 20, 1, IRON[0]);
  // The shaft and the sweep arm, out to the side.
  g.rect(15, 2, 2, 12, WOOD[1]);
  g.line(16, 6, 31, 9, WOOD[2]);
  g.line(16, 7, 31, 10, WOOD[1]);
  // Clay still squeezed out of the mouth at the foot.
  g.rect(24, 24, 5, 3, CLAY[2]);
  g.rect(24, 24, 5, 1, CLAY[3]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- The mill horse's harness, hung on a post: collar, hames, a brass on the brow-band. ---
function harnessPost() {
  const g = new Grid(16, 32);
  g.rect(7, 4, 2, 28, WOOD[1]);
  g.rect(6, 4, 4, 1, WOOD[2]);
  g.rect(5, 7, 6, 2, IRON[3]);
  g.oval(8, 15, 5, 6, '#3a2418');
  g.oval(8, 15, 3, 4, null);
  g.oval(8, 15, 3, 4, WOOD[1]);
  g.oval(8, 15, 2, 3, null);
  g.rect(7, 14, 2, 3, WOOD[1]);
  g.set(8, 21, HONEY[2]);
  g.line(4, 20, 3, 29, '#3a2418');
  g.line(12, 20, 13, 29, '#3a2418');
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- A painted board on two legs (the pug mill's: the works as it was). ---
function board() {
  const g = new Grid(28, 26);
  g.rect(4, 12, 2, 14, WOOD[1]);
  g.rect(22, 12, 2, 14, WOOD[1]);
  g.rect(1, 2, 26, 14, WOOD[0]);
  g.rect(2, 3, 24, 12, '#6a7a8a');
  g.rect(2, 10, 24, 5, '#5a7a3a');
  // Kilns and chimneys painted on it, smoke going up, a white horse at the mill.
  for (const x of [5, 11, 17]) { g.rect(x, 6, 4, 5, BRICK[3]); g.rect(x + 1, 4, 2, 2, BRICK[2]); g.rect(x + 1, 3, 2, 1, '#c0bcb4'); }
  g.rect(22, 3, 1, 8, BRICK[2]);
  g.rect(20, 11, 4, 2, '#e8e4dc');
  g.set(23, 10, '#e8e4dc');
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- The potter's wheel, with the pot still on it, half thrown, dried grey. ---
function wheel() {
  const g = new Grid(20, 22);
  g.rect(2, 12, 16, 3, WOOD[2]);
  g.rect(2, 12, 16, 1, WOOD[3]);
  g.rect(3, 15, 2, 7, WOOD[1]);
  g.rect(15, 15, 2, 7, WOOD[1]);
  g.oval(10, 19, 5, 2, STONE[1]);
  g.rect(9, 13, 2, 6, IRON[2]);
  g.oval(10, 11, 5, 1, IRON[3]);
  // The pot: a tall shape, its lip only half pulled up.
  g.rect(7, 4, 6, 7, POT[2]);
  g.rect(7, 4, 1, 7, POT[3]);
  g.rect(12, 6, 1, 5, POT[1]);
  g.rect(8, 3, 2, 1, POT[2]);
  g.set(11, 4, POT[0]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- The firing slate: a slate hung on a nail by the kiln, chalk on it. ---
function firingSlate() {
  const g = new Grid(16, 30);
  g.rect(7, 12, 2, 18, WOOD[1]);
  g.rect(2, 2, 12, 11, WOOD[1]);
  g.rect(3, 3, 10, 9, SLATE[1]);
  g.rect(3, 3, 10, 1, SLATE[2]);
  for (const [y, w] of [[5, 8], [7, 6], [9, 7]]) g.rect(4, y, w, 1, CHALKW);
  g.set(8, 1, IRON[4]);
  g.outline(OUT);
  return g.rows();
}

// --- A stack of saggars: the fireclay boxes pots were fired in, piled up like a stepped tower. ---
function saggarStack(levels = 4) {
  const g = new Grid(18, 8 + levels * 7);
  for (let i = 0; i < levels; i++) {
    const y = g.h - 7 - i * 7;
    const w = 14 - (i % 2);
    const x = 2 + (i % 2);
    g.rect(x, y, w, 6, CLAY[2]);
    g.rect(x, y, w, 1, CLAY[3]);
    g.rect(x, y + 5, w, 1, CLAY[0]);
    g.rect(x + w - 2, y + 1, 2, 4, CLAY[1]);
    if (roll(i * 7) < 0.4) g.set(x + 3 + Math.floor(roll(i) * 6), y + 2, CHAR[2]);
  }
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- A heap of broken pots and kiln waste. ---
function shards(n = 0) {
  const g = new Grid(24, 14);
  g.oval(12, 10, 11, 4, CLAY[0]);
  for (let i = 0; i < 14; i++) {
    const x = 2 + Math.floor(roll(i * 5 + n) * 19);
    const y = 5 + Math.floor(roll(i * 9 + n) * 7);
    const c = i % 4 === 0 ? GLAZE[2] : i % 3 === 0 ? HONEY[1] : i % 2 ? POT[2] : CLAY[2];
    g.rect(x, y, 2 + (i % 2), 1 + (i % 3 === 0 ? 1 : 0), c);
  }
  ashTop(g, ASH[3], 2);
  g.outline(OUT);
  return g.rows();
}

// --- A blaze: a drift of old straw and broken crates, still on fire after all this time (packing, from
// the drying sheds). Burning, or put out: a black smear and a wisp of smoke. ---
function blaze(frame = 0) {
  const g = new Grid(20, 22);
  g.oval(10, 18, 9, 3, CHAR[1]);
  g.rect(3, 14, 6, 3, WOOD[1]);
  g.line(11, 17, 17, 12, WOOD[0]);
  for (let x = 2; x <= 18; x++) {
    const h = Math.round(11 * (0.45 + 0.55 * Math.sin((x + frame * 3) * 0.9)) * (1 - Math.abs(x - 10) / 12));
    for (let y = 0; y < h; y++) g.set(x, 17 - y, y < h * 0.3 ? HOT[6] : y < h * 0.6 ? HOT[5] : HOT[3]);
    if (h > 3 && (x + frame) % 3 === 0) g.set(x, 16 - h, HOT[2]);
  }
  g.outline(OUT);
  return g.rows();
}
function blazeOut() {
  const g = new Grid(20, 22);
  g.oval(10, 18, 9, 3, CHAR[1]);
  g.oval(10, 18, 6, 2, ASH[1]);
  g.rect(4, 17, 5, 1, CHAR[0]);
  g.line(11, 18, 16, 16, CHAR[0]);
  g.rect(9, 15, 1, 2, ASH[2]);
  g.outline(OUT);
  return g.rows();
}

// --- The potter's cottage: a low brick house, slate roof half gone, a door and one window. ---
function cottage() {
  const g = new Grid(64, 52);
  courses(g, 4, 22, 56, 29, 0);
  // The roof: slates, a corner of it fallen in.
  g.poly([[0, 24], [32, 4], [64, 24]], SLATE[1]);
  for (let y = 8; y < 24; y += 3) for (let x = 0; x < 64; x++) if (g.get(x, y)) g.set(x, y, SLATE[0]);
  g.poly([[40, 12], [52, 18], [44, 22]], CHAR[0]);
  g.line(42, 14, 50, 21, WOOD[1]);
  g.rect(46, 2, 6, 10, BRICK[2]);
  g.rect(46, 2, 6, 1, BRICK[4]);
  // The door (shut, never locked) and a window, its glass gone.
  g.rect(14, 34, 10, 17, WOOD[1]);
  g.rect(14, 34, 10, 1, WOOD[3]);
  g.set(22, 43, IRON[4]);
  g.rect(36, 32, 12, 9, CHAR[0]);
  g.rect(41, 32, 1, 9, WOOD[2]);
  g.rect(36, 36, 12, 1, WOOD[2]);
  g.rect(35, 41, 14, 1, STONE[3]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- The workshop's lean-to roof on posts (the wheel stands under it). ---
function leanTo() {
  const g = new Grid(48, 40);
  g.rect(3, 10, 2, 30, WOOD[1]);
  g.rect(43, 10, 2, 30, WOOD[1]);
  g.poly([[0, 12], [48, 4], [48, 9], [0, 15]], SLATE[1]);
  for (let x = 0; x < 48; x += 4) g.line(x, 13 - Math.round(x / 6), x, 15 - Math.round(x / 6), SLATE[0]);
  // A shelf of tools at the back: wire, ribs, a sponge on a stick.
  g.rect(8, 24, 32, 2, WOOD[2]);
  g.rect(10, 20, 1, 4, IRON[3]);
  g.rect(14, 21, 4, 3, WOOD[3]);
  g.rect(22, 21, 3, 3, HONEY[0]);
  g.rect(30, 19, 2, 5, POT[2]);
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}

// --- The last firing's cups: a shelf inside the kiln, row on row of glazed cups, perfect. ---
function cupShelf(taken = false) {
  const g = new Grid(32, 30);
  g.rect(2, 2, 2, 28, CLAY[1]);
  g.rect(28, 2, 2, 28, CLAY[1]);
  for (const y of [10, 19, 28]) {
    g.rect(2, y, 28, 2, CLAY[2]);
    g.rect(2, y, 28, 1, CLAY[3]);
    for (let i = 0; i < 6; i++) {
      if (taken && y === 28 && i === 2) continue;
      const cx = 5 + i * 4;
      const c = (i + y) % 3 === 0 ? HONEY : GLAZE;
      g.rect(cx, y - 4, 3, 4, c[1]);
      g.rect(cx, y - 4, 1, 4, c[2]);
      g.set(cx + 1, y - 4, (c === GLAZE ? GLAZE[4] : HONEY[2]));
      g.set(cx + 3, y - 3, c[0]);
    }
  }
  g.outline(OUT);
  return g.rows();
}

// --- A long crate where the last firing's tools were put away (the Saggar Maul, before it's taken). ---
function toolCrate(empty = false) {
  const g = new Grid(32, 16);
  g.rect(2, 5, 28, 10, WOOD[1]);
  g.rect(2, 5, 28, 1, WOOD[3]);
  for (let x = 4; x < 30; x += 6) g.rect(x, 6, 1, 9, WOOD[0]);
  if (!empty) {
    // The maul's long haft and its saggar-clay head, lying across the top.
    g.line(5, 4, 26, 3, WOOD[2]);
    g.rect(22, 0, 7, 6, CLAY[2]);
    g.rect(22, 0, 7, 1, CLAY[3]);
    g.rect(28, 1, 1, 4, CLAY[0]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- A clay pit's ladder, leaning on a bank (scenery). ---
function pitLadder() {
  const g = new Grid(14, 40);
  g.line(3, 39, 5, 0, WOOD[1]);
  g.line(10, 39, 12, 0, WOOD[1]);
  for (let y = 3; y < 38; y += 5) g.line(4 + Math.round(y / 20), 39 - y, 11 + Math.round(y / 20), 39 - y, WOOD[2]);
  g.outline(OUT);
  return g.rows();
}

// --- (draft, 29 Nov 2026) The Spoil Heaps' rope ladder down the spoil bank, from the crest to the field:
// rolled up at the lip until it's kicked down (`ladder: 8` on the gate, room.js ladderAt). `rows` tiles long. ---
function spoilLadder(down, rows = 8) {
  const h = rows * 16;
  const g = new Grid(16, h);
  if (!down) {
    // Just the roll over the lip, lashed, up out of reach.
    g.rect(3, 0, 10, 4, WOOD[1]);
    g.rect(3, 0, 10, 1, WOOD[3]);
    for (const x of [5, 8, 11]) g.rect(x, 1, 1, 2, WOOD[2]);
    g.set(8, 4, WOOD[0]);
    g.set(8, 5, WOOD[0]);
    g.outline(OUT);
    return g.rows();
  }
  // The two ropes, rungs every five.
  for (const x of [3, 12]) {
    g.line(x, 0, x, h - 3, WOOD[1]);
    g.set(x, 0, WOOD[3]);
  }
  for (let y = 3; y < h - 2; y += 5) {
    g.rect(4, y, 8, 1, WOOD[2]);
    g.set(4, y + 1, WOOD[0]);
    g.set(11, y + 1, WOOD[0]);
  }
  // Ash lying on a few rungs, and the bottom rung on the ground at the foot.
  for (let y = 8; y < h - 4; y += 20) g.rect(5 + (y % 3), y - 1, 3, 1, ASH[3]);
  g.rect(3, h - 2, 10, 1, WOOD[2]);
  g.outline(OUT);
  return g.rows();
}

// --- The works' sign over the gate, on two posts. ---
function worksSign() {
  const g = new Grid(48, 36);
  g.rect(4, 6, 3, 30, WOOD[1]);
  g.rect(41, 6, 3, 30, WOOD[1]);
  g.rect(1, 4, 46, 11, WOOD[0]);
  g.rect(2, 5, 44, 9, WOOD[2]);
  // Painted letters, mostly flaked off: just their shapes.
  for (let i = 0; i < 9; i++) if (roll(i * 3) > 0.25) g.rect(5 + i * 4 + (i > 4 ? 2 : 0), 7, 3, 5, '#d8d0c0');
  g.rect(2, 5, 44, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- The potter's garden gate: boards between two brick piers, and the bolt on its post. ---
function gardenGate(open = false) {
  const g = new Grid(16, 30);
  g.rect(0, 6, 3, 24, BRICK[2]);
  g.rect(13, 6, 3, 24, BRICK[2]);
  g.rect(0, 5, 3, 1, BRICK[4]);
  g.rect(13, 5, 3, 1, BRICK[4]);
  if (open) {
    // Swung back against the far pier: just its edge showing.
    g.rect(11, 12, 2, 16, WOOD[1]);
    g.rect(11, 12, 1, 16, WOOD[3]);
  } else {
    for (let x = 3; x < 13; x += 2) { g.rect(x, 12, 2, 16, WOOD[x % 4 === 1 ? 2 : 1]); g.set(x, 12, WOOD[3]); }
    g.rect(3, 15, 10, 1, WOOD[0]);
    g.rect(3, 23, 10, 1, WOOD[0]);
  }
  ashTop(g, ASH[3], 1);
  g.outline(OUT);
  return g.rows();
}
function bolt(on = false) {
  const g = new Grid(12, 24);
  g.rect(4, 4, 4, 20, WOOD[1]);
  g.rect(4, 4, 1, 20, WOOD[3]);
  g.rect(2, 10, 8, 3, IRON[2]);
  g.rect(on ? 9 : 1, 9, 2, 5, IRON[3]);
  g.set(on ? 10 : 1, 9, IRON[4]);
  g.outline(OUT);
  return g.rows();
}

// --- One loose pot off a drying rack, grey and unfired, the right size for a small head (a scene's prop:
// src/data/scenes/ch6Moments.js). (draft, 30 Nov 2026) ---
function loosePot() {
  const g = new Grid(11, 10);
  g.oval(5, 5, 4, 4, POT[1]);
  g.rect(2, 1, 7, 2, POT[2]);
  g.rect(3, 0, 5, 1, POT[3]);
  g.rect(2, 3, 2, 4, POT[2]);
  g.set(3, 4, POT[3]);
  g.rect(7, 4, 2, 4, POT[0]);
  g.outline(OUT);
  return g.rows();
}

export const KW_PROP_SPRITES = {
  kw_pot_loose: loosePot(),
  kw_garden_gate: gardenGate(false),
  kw_garden_gate_open: gardenGate(true),
  kw_bolt: bolt(false),
  kw_bolt_on: bolt(true),
  kw_bottle_kiln: bottleKiln('open'),
  kw_bottle_kiln_b: bottleKiln('open'),
  kw_bottle_kiln_heaped: bottleKiln('heaped', 5),
  kw_bottle_kiln_cleared: bottleKiln('cleared', 5),
  kw_kiln: kiln(false),
  kw_kiln_lit: kiln(true, 0),
  kw_firemouth: firemouth(false),
  kw_firemouth_lit: firemouth(true, 0),
  kw_flue_mouth: flueMouth(),
  kw_flue_mouth_1: flueMouth(1),
  kw_flue_mouth_2: flueMouth(2),
  kw_flue_mouth_3: flueMouth(3),
  kw_flue_mouth_4: flueMouth(4),
  kw_flue_mouth_5: flueMouth(5),
  kw_chimney: chimney(80),
  kw_chimney_short: chimney(56),
  kw_chimney_tall: chimney(112, true),
  kw_grate: grate(),
  kw_brick_cart: brickCart(),
  kw_brick_stack: brickStack(),
  kw_pot_rack: potRack(false),
  kw_pot_rack_thumb: potRack(true),
  kw_ladder_tower: ladderTower(),
  kw_pug_mill: pugMill(),
  kw_harness: harnessPost(),
  kw_mill_board: board(),
  kw_wheel: wheel(),
  kw_slate: firingSlate(),
  kw_saggars: saggarStack(4),
  kw_saggars_low: saggarStack(2),
  kw_shards: shards(0),
  kw_shards_b: shards(5),
  kw_blaze: blaze(0),
  kw_blaze_out: blazeOut(),
  kw_cottage: cottage(),
  kw_lean_to: leanTo(),
  kw_cup_shelf: cupShelf(false),
  kw_cup_shelf_taken: cupShelf(true),
  kw_tool_crate: toolCrate(false),
  kw_tool_crate_empty: toolCrate(true),
  kw_pit_ladder: pitLadder(),
  kw_spoil_ladder_up: spoilLadder(false),
  kw_spoil_ladder_down: spoilLadder(true),
  kw_works_sign: worksSign(),
};

// Things that move: a kiln and a fire-mouth lit, a blaze burning.
export const KW_KILN_LIT_SPRITES = { f1: kiln(true, 0), f2: kiln(true, 1), f3: kiln(true, 2) };
export const KW_FIREMOUTH_LIT_SPRITES = { f1: firemouth(true, 0), f2: firemouth(true, 1), f3: firemouth(true, 2) };
export const KW_BLAZE_SPRITES = { f1: blaze(0), f2: blaze(1), f3: blaze(2) };

// How many tiles wide each one stands (the rest stand on one).
export const KW_FOOTPRINTS = {
  kw_bottle_kiln: 3, kw_bottle_kiln_b: 3, kw_bottle_kiln_heaped: 3, kw_bottle_kiln_cleared: 3,
  kw_kiln: 2, kw_kiln_lit: 2, kw_brick_cart: 2, kw_pot_rack: 2, kw_pot_rack_thumb: 2, kw_pug_mill: 2,
  kw_mill_board: 2, kw_cottage: 4, kw_lean_to: 3, kw_cup_shelf: 2, kw_cup_shelf_taken: 2, kw_tool_crate: 2,
  kw_tool_crate_empty: 2, kw_shards: 2, kw_shards_b: 2, kw_works_sign: 3,
};
