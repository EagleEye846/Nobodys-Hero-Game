// Props for Chapter 6's FLINT PITS (area 10, rooms `fp_*`): the old flint mines under the High Downs. The
// windlass over the shaft and its basket; the timber props that hold the galleries' roofs up (plain ones,
// ones still smouldering from inside after a hundred years, dry ones that will burn, and what's left when one
// has); a slab of roof come down across a gap; the miners' shift board (DOWN AT 6. UP AT 4.), their benches
// cut in the chalk, their bench of tools set down tidy, antler picks; a hand carved in a chalk pillar, pointing
// up; stones the singer scratched her marks on; the old seam door and the wedge that holds it; the knapped
// flint walls like dark mirrors; a heap of flint flakes; the adit's square of red light; the shawl folded with
// its note. Drawn like ashProps.js (its painter and its palette). Every id starts `fp_`. No lamps, lanterns or
// hooks anywhere here. (draft, 24 November 2026)

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, WOOD } from './ashProps.js';

export const FP_PALETTE = AR_PALETTE;

const CHALK = ['#a6a195', '#cbc6b9', '#d8d3c6', '#ece8dc'];
const FLINT = ['#1c1c22', '#2c2c34', '#44444e', '#6a6a78'];
const GLINT = '#c8d0e0';
const TIMBER = ['#2a1e14', '#3a2c20', '#4a3828', '#5c4632', '#6e563e'];
const HOT = ['#5a1a0a', '#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070', '#fff0a0'];
const IRON = ['#141212', '#262222', '#3a3434', '#56504c'];
const ROPE = ['#5a4a32', '#7a6644', '#9a845c'];
const ANTLER = ['#8a7a5e', '#b0a080', '#d4c8aa'];
const RED = ['#3a0e06', '#6a1a0a', '#a8340e', '#e0601a', '#ff9040'];
const WOOL = ['#4a5a6a', '#5e7088', '#7a8ca4', '#9aacc0'];

// A timber pit prop: a post with a cap-piece across the top, the roof's weight on it. `state`: 'plain',
// 'smoulder' (a red seam glowing in its heart, frame 0-2), 'dry' (split and grey, ready to burn), 'cracked'.
function pitProp(state = 'plain', frame = 0) {
  const g = new Grid(16, 34);
  const wood = state === 'dry' ? [ASH[0], ASH[1], ASH[2], ASH[3]] : TIMBER.slice(1);
  // The cap-piece, wider than the post, chalk crumbled on top of it.
  g.rect(1, 2, 14, 4, wood[1]);
  g.rect(1, 2, 14, 1, wood[3]);
  g.rect(1, 5, 14, 1, wood[0]);
  for (let x = 2; x < 14; x += 3) g.set(x, 1, CHALK[1 + (x % 2)]);
  // The post.
  g.rect(5, 6, 6, 27, wood[1]);
  g.rect(5, 6, 1, 27, wood[3]);
  g.rect(10, 6, 1, 27, wood[0]);
  for (let y = 9; y < 32; y += 5) g.set(7 + (y % 3), y, wood[0]);
  // A wedge driven in under the cap.
  g.rect(6, 6, 4, 2, wood[2]);
  if (state === 'dry') {
    // Split along its length, grey and light: it would go up like paper.
    g.line(8, 10, 7, 30, CHAR[2]);
    g.set(9, 14, ASH[4]);
    g.set(6, 22, ASH[4]);
  }
  if (state === 'cracked') g.line(5, 18, 10, 22, CHAR[1]);
  if (state === 'smoulder') {
    // Charred black down one side, and a seam in its heart glowing, breathing.
    g.rect(5, 12, 3, 20, CHAR[1]);
    const glow = [HOT[2], HOT[3], HOT[4]][frame % 3];
    for (let y = 14; y < 30; y++) {
      const x = 7 + Math.round(Math.sin(y * 0.7) * 1);
      g.set(x, y, y % 4 === frame % 4 ? HOT[5] : glow);
    }
    g.set(8, 18, HOT[5 + (frame % 2)]);
    // A thread of smoke from the top of the seam.
    g.set(7, 12 - (frame % 2), ASH[2]);
    g.set(8, 10 - (frame % 2), ASH[1]);
  }
  // Its foot, set in a chalk socket.
  g.rect(3, 31, 10, 3, CHALK[1]);
  g.rect(3, 31, 10, 1, CHALK[3]);
  g.outline(OUT);
  return g.rows();
}

// What's left when a prop has burned: a black stump and a heap of grey ash, flat on the floor.
function propScorch() {
  const g = new Grid(16, 10);
  g.oval(8, 6, 7, 3, ASH[1]);
  g.oval(8, 6, 5, 2, ASH[2]);
  g.rect(5, 3, 6, 4, CHAR[1]);
  g.rect(5, 3, 6, 1, CHAR[3]);
  g.set(7, 5, HOT[1]);
  g.outline(OUT);
  return g.rows();
}

// A slab of the roof come down across a gap: a thick white chalk slab, flint in it, flat to walk on.
function roofSlab() {
  const g = new Grid(32, 16);
  g.rect(0, 2, 32, 12, CHALK[1]);
  g.rect(0, 2, 32, 1, CHALK[3]);
  g.rect(0, 13, 32, 1, CHALK[0]);
  for (let x = 2; x < 30; x += 5) { g.rect(x, 7 + (x % 3), 3, 2, FLINT[roll(x) < 0.5 ? 0 : 1]); g.set(x, 7 + (x % 3), FLINT[3]); }
  for (let x = 1; x < 31; x += 7) g.line(x, 3, x + 2, 12, CHALK[0]);
  g.outline(OUT);
  return g.rows();
}

// The windlass over the shaft head: two stout posts, a drum across with a crank, the rope going down.
function windlass() {
  const g = new Grid(48, 40);
  for (const x of [4, 40]) {
    g.rect(x, 8, 5, 32, TIMBER[2]);
    g.rect(x, 8, 1, 32, TIMBER[4]);
    g.rect(x + 4, 8, 1, 32, TIMBER[0]);
    g.rect(x - 2, 36, 9, 4, CHALK[1]);
  }
  // The drum, rope wound round it.
  g.rect(8, 10, 32, 7, TIMBER[3]);
  for (let x = 9; x < 39; x += 2) g.line(x, 10, x + 1, 16, ROPE[x % 3]);
  g.rect(8, 10, 32, 1, TIMBER[4]);
  // The crank on the right post.
  g.rect(44, 12, 3, 2, IRON[3]);
  g.rect(46, 12, 1, 8, IRON[2]);
  g.rect(45, 19, 3, 2, TIMBER[3]);
  // The rope going down, off the drum, into the pit (below the picture).
  g.rect(23, 17, 2, 23, ROPE[1]);
  g.set(23, 20, ROPE[2]);
  g.set(24, 28, ROPE[0]);
  // Ash settled on the drum.
  for (let x = 8; x < 40; x += 3) g.set(x, 9, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// The shaft's mouth: a round black hole with a chalk rim, two tiles across, lying flat.
function shaftMouth() {
  const g = new Grid(48, 28);
  g.oval(24, 14, 23, 13, CHALK[1]);
  g.oval(24, 14, 21, 11, CHALK[0]);
  g.oval(24, 15, 19, 10, '#0c0b0a');
  g.oval(24, 13, 19, 2, '#2a2622');
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    g.set(24 + Math.cos(a) * 22, 14 + Math.sin(a) * 12, i % 3 ? FLINT[1] : CHALK[3]);
  }
  g.outline(OUT);
  return g.rows();
}

// The basket on its rope: a deep wicker basket, big enough for three, the rope's knot over it.
function basket(down = true) {
  const g = new Grid(26, down ? 44 : 24);
  const top = down ? 22 : 2;
  if (down) {
    // The rope, coming down out of the dark from the top of the shaft.
    g.rect(12, 0, 2, top, ROPE[1]);
    g.set(12, 6, ROPE[2]);
    g.set(13, 14, ROPE[0]);
  }
  // The bridle: three ropes from the knot to the rim.
  g.line(13, top, 3, top + 6, ROPE[0]);
  g.line(13, top, 22, top + 6, ROPE[0]);
  g.rect(12, top - 1, 3, 2, ROPE[2]);
  // The basket.
  g.poly([[2, top + 6], [24, top + 6], [22, top + 20], [4, top + 20]], WOOD[2]);
  for (let y = top + 7; y < top + 20; y += 2) g.line(3, y, 23, y, y % 4 ? WOOD[1] : WOOD[3]);
  for (let x = 4; x < 23; x += 3) g.line(x, top + 7, x, top + 19, WOOD[1]);
  g.rect(2, top + 6, 23, 2, WOOD[3]);
  g.outline(OUT);
  return g.rows();
}

// The shift board: a slate on two legs, chalked. DOWN AT 6. UP AT 4. A row of tally pegs.
function shiftBoard() {
  const g = new Grid(32, 30);
  for (const x of [3, 27]) { g.rect(x, 6, 2, 24, TIMBER[2]); g.rect(x, 6, 1, 24, TIMBER[4]); }
  g.rect(1, 3, 30, 17, TIMBER[3]);
  g.rect(2, 4, 28, 15, '#2e3236');
  g.rect(2, 4, 28, 1, '#3e4246');
  // The chalked words, as a few short strokes (too small to read here; Z reads them).
  for (const [x, y, w] of [[4, 6, 5], [11, 6, 3], [16, 6, 2], [4, 9, 3], [9, 9, 3], [14, 9, 2]]) g.rect(x, y, w, 1, CHALK[3]);
  // Two rows of tally pegs: the morning's all in; the afternoon's one short.
  for (let i = 0; i < 6; i++) { g.set(5 + i * 4, 13, IRON[3]); g.set(5 + i * 4, 12, TIMBER[4]); }
  for (let i = 0; i < 6; i++) { g.set(5 + i * 4, 16, IRON[3]); if (i !== 5) g.set(5 + i * 4, 15, TIMBER[4]); }
  g.outline(OUT);
  return g.rows();
}

// A bench cut in the chalk: a low white block, worn hollow where people sat, a flint or two in it.
function chalkBench() {
  const g = new Grid(32, 14);
  g.rect(1, 3, 30, 10, CHALK[1]);
  g.rect(1, 3, 30, 2, CHALK[3]);
  g.rect(1, 11, 30, 2, CHALK[0]);
  g.rect(6, 4, 7, 1, CHALK[0]);
  g.rect(19, 4, 7, 1, CHALK[0]);
  g.rect(14, 7, 3, 2, FLINT[0]);
  g.outline(OUT);
  return g.rows();
}

// The miners' bench of tools, set down tidy at the end of a shift: antler picks in a row, a wooden mallet,
// a basket, a striker and a nodule half-knapped.
function toolBench() {
  const g = new Grid(32, 22);
  g.rect(1, 6, 30, 4, TIMBER[3]);
  g.rect(1, 6, 30, 1, TIMBER[4]);
  for (const x of [3, 27]) g.rect(x, 10, 2, 12, TIMBER[2]);
  // The picks: antlers, the tines worn short, laid side by side.
  for (let i = 0; i < 3; i++) {
    const x = 3 + i * 4;
    g.line(x, 5, x + 2, 1, ANTLER[1]);
    g.set(x + 2, 1, ANTLER[2]);
    g.set(x, 5, ANTLER[0]);
  }
  // The mallet.
  g.rect(16, 2, 5, 3, TIMBER[2]);
  g.rect(18, 5, 1, 1, TIMBER[1]);
  // A half-knapped nodule, black with its white rind.
  g.rect(24, 2, 4, 4, CHALK[3]);
  g.rect(25, 3, 3, 3, FLINT[0]);
  g.set(26, 3, GLINT);
  // A basket under the bench.
  g.rect(8, 15, 12, 6, WOOD[2]);
  g.rect(8, 15, 12, 1, WOOD[3]);
  for (let x = 9; x < 20; x += 3) g.line(x, 16, x, 20, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}

// A chalk pillar left standing to hold the roof, a hand carved in it pointing up.
function handPillar() {
  const g = new Grid(16, 36);
  g.rect(2, 2, 12, 32, CHALK[1]);
  g.rect(2, 2, 1, 32, CHALK[3]);
  g.rect(13, 2, 1, 32, CHALK[0]);
  for (let y = 6; y < 32; y += 6) g.rect(2, y, 12, 1, CHALK[0]);
  g.rect(3, 12, 10, 2, FLINT[0]);
  g.set(5, 12, FLINT[3]);
  // The hand: a palm, a pointing finger going up, cut into the chalk.
  g.rect(6, 22, 5, 5, CHALK[0]);
  g.rect(8, 16, 2, 6, CHALK[0]);
  g.rect(7, 22, 3, 3, CHALK[2]);
  g.set(8, 16, CHALK[3]);
  g.outline(OUT);
  return g.rows();
}

// A boulder of chalk with the singer's marks scratched on it: little strokes like notes on a line.
// `odd`: the marks on it run the wrong way (the fork that hums wrong).
function markedStone(odd = false) {
  const g = new Grid(18, 16);
  g.oval(9, 9, 8, 6, CHALK[1]);
  g.oval(9, 8, 7, 5, CHALK[2]);
  g.rect(3, 13, 12, 2, CHALK[0]);
  // The line, and the notes on it.
  g.line(3, 9, 15, 9, CHALK[0]);
  const notes = odd ? [[4, 6], [7, 8], [10, 10], [13, 12]] : [[4, 11], [7, 9], [10, 7], [13, 5]];
  for (const [x, y] of notes) { g.rect(x, y - 1, 2, 2, '#5a564e'); g.line(x + 1, y - 1, x + 1, y - 4, '#5a564e'); }
  g.outline(OUT);
  return g.rows();
}

// The old seam door: heavy planks in a timber frame set in the chalk, shut; open, swung back into the dark.
function seamDoor(open = false) {
  const g = new Grid(32, 40);
  // The frame.
  g.rect(1, 2, 4, 38, TIMBER[2]);
  g.rect(27, 2, 4, 38, TIMBER[2]);
  g.rect(1, 2, 30, 4, TIMBER[3]);
  g.rect(1, 2, 30, 1, TIMBER[4]);
  if (open) {
    g.rect(5, 6, 22, 34, '#0c0b0a');
    // The door, swung in against the frame, seen edge-on.
    g.rect(5, 6, 4, 34, TIMBER[3]);
    g.rect(5, 6, 1, 34, TIMBER[4]);
    // A breath of moving air through it: the way on.
    g.set(16, 20, ASH[2]);
    g.set(19, 26, ASH[1]);
  } else {
    for (let x = 5; x < 27; x += 4) { g.rect(x, 6, 4, 34, TIMBER[2 + (x % 8 ? 0 : 1)]); g.rect(x, 6, 1, 34, TIMBER[1]); }
    // Iron straps, and a ring.
    for (const y of [12, 30]) g.rect(5, y, 22, 2, IRON[2]);
    g.rect(21, 20, 3, 3, IRON[3]);
  }
  g.outline(OUT);
  return g.rows();
}

// The wedge: a baulk of dry timber jammed slantwise against the seam door, a hundred years dry.
function wedge() {
  const g = new Grid(16, 26);
  g.thick(3, 24, 12, 3, 4, ASH[1]);
  g.line(4, 24, 13, 3, ASH[3]);
  g.line(2, 23, 11, 2, ASH[0]);
  g.rect(1, 22, 6, 4, CHALK[1]);
  g.outline(OUT);
  return g.rows();
}

// A wall of knapped flint: the faces where the miners split the nodules, black and glassy, giving back
// any light like dark mirrors. Two tiles across, standing against the chalk.
function flintMirror() {
  const g = new Grid(32, 30);
  g.rect(0, 2, 32, 28, CHALK[1]);
  for (let i = 0; i < 9; i++) {
    const x = 1 + (i % 3) * 10 + Math.round(roll(i) * 3);
    const y = 4 + Math.floor(i / 3) * 8 + Math.round(roll(i + 9) * 2);
    g.oval(x + 4, y + 3, 4, 3, FLINT[0]);
    g.oval(x + 3, y + 2, 2, 1, FLINT[2]);
    g.set(x + 2, y + 1, GLINT);
  }
  g.rect(0, 2, 32, 1, CHALK[3]);
  g.outline(OUT);
  return g.rows();
}

// A heap of flakes: the waste of a knapper's day, black chips piled where they fell.
function flakeHeap() {
  const g = new Grid(20, 10);
  g.oval(10, 7, 9, 3, FLINT[1]);
  g.oval(10, 6, 6, 2, FLINT[0]);
  for (let i = 0; i < 10; i++) g.set(2 + Math.round(roll(i) * 16), 4 + Math.round(roll(i + 5) * 5), i % 3 ? FLINT[2] : GLINT);
  g.outline(OUT);
  return g.rows();
}

// A pick of red deer antler, dropped. Flat on the floor.
function antlerPick() {
  const g = new Grid(14, 8);
  g.line(1, 6, 12, 2, ANTLER[1]);
  g.line(5, 5, 6, 1, ANTLER[1]);
  g.set(12, 2, ANTLER[2]);
  g.set(6, 1, ANTLER[2]);
  g.outline(OUT);
  return g.rows();
}

// The far end of the adit: a square of red light, the red country seen down a long dark tunnel.
function aditLight(frame = 0) {
  const g = new Grid(32, 36);
  g.rect(4, 4, 24, 30, RED[0]);
  g.rect(6, 6, 20, 26, RED[1]);
  g.rect(8, 9, 16, 21, RED[2 + (frame % 2)]);
  g.rect(10, 18, 12, 2, RED[4]);
  g.rect(8, 22, 16, 8, RED[1]);
  // The timber set framing the tunnel mouth.
  g.rect(2, 2, 3, 32, TIMBER[2]);
  g.rect(27, 2, 3, 32, TIMBER[2]);
  g.rect(2, 2, 28, 3, TIMBER[3]);
  g.outline(OUT);
  return g.rows();
}

// The singer's shawl, folded, on the ledge in the little chamber, a note pinned under a flint on it.
function shawl(taken = false) {
  const g = new Grid(20, 12);
  g.rect(1, 6, 18, 5, CHALK[1]);
  g.rect(1, 6, 18, 1, CHALK[3]);
  if (!taken) {
    g.rect(3, 3, 14, 5, WOOL[1]);
    g.rect(3, 3, 14, 1, WOOL[3]);
    for (let x = 4; x < 17; x += 3) g.set(x, 5, WOOL[2]);
    g.rect(3, 7, 14, 1, WOOL[0]);
    // The note, under a flint.
    g.rect(9, 1, 6, 3, '#e8e0c8');
    g.rect(11, 1, 2, 1, FLINT[0]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- A pebble of chalk, come down a shaft (a scene's prop: src/data/scenes/ch6Moments.js). (draft, 30 Nov 2026) ---
function pebble() {
  const g = new Grid(5, 4);
  g.rect(1, 1, 3, 2, CHALK[2]);
  g.set(1, 1, CHALK[3]);
  g.set(3, 2, CHALK[0]);
  g.outline(OUT);
  return g.rows();
}

export const FP_PROP_SPRITES = {
  fp_pebble: pebble(),
  fp_prop: pitProp('plain'),
  fp_prop_cracked: pitProp('cracked'),
  fp_prop_smoulder: pitProp('smoulder', 0),
  fp_prop_dry: pitProp('dry'),
  fp_prop_scorch: propScorch(),
  fp_slab: roofSlab(),
  fp_windlass: windlass(),
  fp_shaft_mouth: shaftMouth(),
  fp_basket: basket(true),
  fp_basket_up: basket(false),
  fp_shift_board: shiftBoard(),
  fp_bench: chalkBench(),
  fp_tool_bench: toolBench(),
  fp_hand_pillar: handPillar(),
  fp_marked_stone: markedStone(false),
  fp_marked_stone_odd: markedStone(true),
  fp_seam_door: seamDoor(false),
  fp_seam_door_open: seamDoor(true),
  fp_wedge: wedge(),
  fp_flint_mirror: flintMirror(),
  fp_flake_heap: flakeHeap(),
  fp_antler_pick: antlerPick(),
  fp_adit_light: aditLight(0),
  fp_shawl: shawl(false),
  fp_shawl_taken: shawl(true),
};

// Things that move: the props smouldering in their hearts, the red light at the end of the adit.
export const FP_PROP_SMOULDER_SPRITES = { f1: pitProp('smoulder', 0), f2: pitProp('smoulder', 1), f3: pitProp('smoulder', 2) };
export const FP_ADIT_LIGHT_SPRITES = { f1: aditLight(0), f2: aditLight(1) };

export const FP_FOOTPRINTS = {
  fp_slab: 2, fp_windlass: 3, fp_shaft_mouth: 3, fp_basket: 2, fp_basket_up: 2, fp_shift_board: 2, fp_bench: 2,
  fp_tool_bench: 2, fp_seam_door: 2, fp_seam_door_open: 2, fp_flint_mirror: 2, fp_adit_light: 2,
};
