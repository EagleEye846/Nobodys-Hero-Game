// Props for chapter 6's ending, "Home again" (the east drifts and the first green). (draft, 24 November 2026)
//
//   hm_sward, hm_sward_b   the first green: a spread of new grass come up through the thinned ash, the ash
//                          still lying round its edges in a ragged crust, a daisy or two (flat, walkable)
//   hm_sprig_tree          the old tree on the common: burnt black a hundred years ago, split, still standing,
//                          and on its lowest branch a handful of new leaves (they stir: HM_SPRIG_TREE_SPRITES)
//   hm_slide_marks         where the three of you came down off the drift at dawn: a long scuffed slide
//                          and boot prints at the foot of it (flat, walkable)
//   hm_kite_line           the kite's string, from Midge's paws up to the kite (a scene actor only)
//
// Drawn with ashProps.js's painter and colours (its palette, so the same characters), 16 pixels to a tile,
// standing on the bottom edge and centred over the footprint. Every id starts `hm_`.

import { Grid, roll, OUT, ASH, CHAR, AR_PALETTE } from './ashProps.js';

const GREEN = ['#2e5a2a', '#3e6e3a', '#4f8a4a', '#6aa65c', '#8ac66c'];
const MOSS = ['#3a4a24', '#56682e', '#74883c'];
const BARK = ['#141010', '#221a16', '#32261f', '#45362b'];
const STRING = '#e8dcc0';

// --- The first green: new grass through the ash. ---
function sward(seed = 0) {
  const g = new Grid(56, 26);
  // The ground it's coming up out of: the ash worn thin and darkened, a soft blob, not a box.
  g.oval(28, 15, 26, 9, ASH[1]);
  g.oval(27, 15, 23, 8, MOSS[0]);
  g.oval(29, 14, 18, 6, MOSS[1]);
  // Blades, thick in the middle and thinning out to the edges.
  for (let i = 0; i < 120; i++) {
    const a = roll(i * 2.7 + seed) * Math.PI * 2;
    const r = Math.sqrt(roll(i * 4.3 + seed)) * 0.95;
    const x = Math.round(28 + Math.cos(a) * r * 23);
    const y = Math.round(16 + Math.sin(a) * r * 7);
    const h = 2 + Math.round(roll(i * 6.1 + seed) * 2 * (1 - r * 0.6));
    const lean = (i % 3) - 1;
    const tone = r > 0.75 ? GREEN[1] : i % 3 === 0 ? GREEN[3] : GREEN[2];
    g.line(x, y, x + lean, y - h, tone);
    g.set(x + lean, y - h, r > 0.7 ? GREEN[2] : GREEN[4]);
  }
  // A few daisies, in the thick of it.
  for (const [x, y] of [[16 + (seed % 5), 12], [33, 10 + (seed % 3)], [41 - (seed % 4), 15]]) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.set(x + dx, y + dy, '#f0ece0');
    g.set(x, y, '#f0d040');
  }
  // The ash still lying round it, in a ragged crust, and a few flakes caught in the grass.
  for (let x = 2; x < 54; x++) {
    const d = (x - 28) / 26;
    const edge = Math.round(15 + 9 * Math.sqrt(Math.max(0, 1 - d * d)));
    if (roll(x * 3.3 + seed) < 0.6) g.set(x, edge - 1 + (x % 2), ASH[3]);
    if (roll(x * 5.9 + seed) < 0.35) g.set(x, edge, ASH[2]);
  }
  for (let i = 0; i < 6; i++) g.set(10 + Math.round(roll(i * 8.8 + seed) * 36), 9 + Math.round(roll(i * 3.7 + seed) * 10), ASH[4]);
  return g.rows();
}

// --- The old tree on the common: black, split, and a sprig of new leaves on the low branch. ---
function sprigTree(frame = 0) {
  const g = new Grid(56, 72);
  const foot = 69;
  // Its shadow and the roots, spread out into the ash.
  g.oval(28, foot, 16, 2, ASH[1]);
  for (const [x1, y1] of [[10, foot + 1], [16, foot + 2], [41, foot + 2], [47, foot]]) g.thick(28, foot - 2, x1, y1, 2, BARK[1]);
  // The trunk: thick, leaning a little, split down the middle where the fire went in.
  g.poly([[21, foot], [35, foot], [33, 40], [31, 26], [25, 26], [23, 40]], BARK[1]);
  g.poly([[23, foot - 1], [27, foot - 1], [26, 34], [25, 28]], BARK[2]);
  g.line(29, 30, 28, foot - 4, BARK[0]);
  g.line(30, 33, 30, foot - 8, BARK[0]);
  // Charcoal checking on the bark: little squares of light.
  for (let i = 0; i < 26; i++) {
    const y = 30 + Math.round(roll(i * 2.9) * 36);
    const x = 23 + Math.round(roll(i * 4.7) * 10);
    g.set(x, y, BARK[3]);
  }
  // The big limbs: bare and black, broken off at the ends.
  g.thick(27, 30, 12, 10, 3, BARK[1]);
  g.thick(29, 28, 42, 6, 3, BARK[1]);
  g.thick(28, 27, 27, 2, 2, BARK[1]);
  g.line(12, 10, 7, 6, BARK[1]);
  g.line(19, 18, 15, 22, BARK[1]);
  g.line(38, 13, 47, 12, BARK[1]);
  g.line(42, 6, 45, 1, BARK[1]);
  for (const [x, y] of [[13, 10], [41, 7], [27, 3]]) g.set(x, y, BARK[3]);
  // The low branch, out to the right at shoulder height, still alive.
  g.thick(33, 46, 47, 41, 2, BARK[2]);
  g.line(47, 41, 51, 38, BARK[2]);
  g.line(42, 43, 44, 47, BARK[2]);
  // Its new leaves: a handful, bright, the only soft thing on the tree. They stir.
  const leaves = [[44, 38], [48, 36], [51, 35], [46, 42], [50, 40], [43, 47], [40, 40], [53, 37]];
  leaves.forEach(([x, y], i) => {
    const lift = frame === 1 && i % 2 ? -1 : 0;
    const sway = frame === 1 && i % 3 === 0 ? 1 : 0;
    g.oval(x + sway, y + lift, 1, 1, GREEN[2]);
    g.set(x + sway - 1, y + lift - 1, GREEN[4]);
    g.set(x + sway + 1, y + lift + 1, GREEN[1]);
  });
  g.outline(OUT);
  // Ash lying in the crook and along the top of the limbs (over the outline: it's lying on it).
  for (const [x, y] of [[26, 26], [27, 26], [28, 25], [16, 14], [17, 15], [37, 11], [38, 10]]) g.set(x, y, ASH[3]);
  return g.rows();
}

// --- Where the three of you came down off the drift: one long slide, and prints at its foot. ---
function slideMarks() {
  const g = new Grid(32, 40);
  // The slide: two scuffed grooves down the slope, ash pushed up along their sides.
  for (let y = 0; y < 30; y++) {
    const x = 12 + Math.round(Math.sin(y * 0.18) * 2);
    g.rect(x, y, 3, 1, ASH[1]);
    g.rect(x + 5, y, 2, 1, ASH[1]);
    g.set(x - 1, y, ASH[4]);
    g.set(x + 7, y, ASH[4]);
    if (y % 3 === 0) g.set(x + 1, y, ASH[0]);
  }
  // Where they landed: a scuffed heap, then boot prints going off three ways and joining up.
  g.oval(15, 31, 7, 2, ASH[1]);
  g.oval(15, 31, 5, 1, ASH[0]);
  const prints = [[10, 34], [7, 36], [5, 38], [20, 34], [23, 36], [25, 38], [14, 35], [15, 37]];
  for (const [x, y] of prints) {
    g.rect(x, y, 2, 1, CHAR[3]);
    g.set(x, y + 1, ASH[1]);
  }
  return g.rows();
}

// --- The kite's string: from Midge's paws, curving up and out to the kite. ---
function kiteLine() {
  const g = new Grid(48, 104);
  // From the bottom left (her paws) to the top right (the kite's cross), sagging a little.
  const x0 = 6, y0 = 100, x1 = 43, y1 = 2;
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const sag = Math.sin(t * Math.PI) * 9;
    g.set(Math.round(x0 + (x1 - x0) * t + sag), Math.round(y0 + (y1 - y0) * t), STRING);
  }
  return g.rows();
}

export const HM_PALETTE = AR_PALETTE;
export const HM_PROP_SPRITES = {
  hm_sward: sward(0),
  hm_sward_b: sward(7),
  hm_sprig_tree: sprigTree(0),
  hm_slide_marks: slideMarks(),
  hm_kite_line: kiteLine(),
};
export const HM_FOOTPRINTS = { hm_sprig_tree: 2 };

// What moves: the tree's new leaves, stirring in the wind off the drifts.
export const HM_SPRIG_TREE_SPRITES = { f1: sprigTree(0), f2: sprigTree(0), f3: sprigTree(1), f4: sprigTree(0), f5: sprigTree(1), f6: sprigTree(1) };
