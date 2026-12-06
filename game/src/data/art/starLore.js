// Star lore touches (draft, 23 November 2026): a few small, quiet things in chapters 5 and 6 that
// remember the night the star came down, a hundred years ago, and the small someone who came down
// the coast about then. Nothing here explains anything. Drawn like ashProps.js (its painter and its
// colours, so the same palette); every id starts `stl_`.
//   stl_beads          glass beads in the bare seabed's sand, in a line running north-east (flat)
//   stl_little_stones  a little pile of flat stones at the foot of the Ash Road's first milestone
//   stl_glazed_boulder a boulder in the cinder field, charred on its side and run to glass on top
//   stl_chalk_star     a child's chalk drawing low on a trench wall in Hearth (on the wall face)
//   stl_wish_jar       a jam jar of blue sea glass on Gullrest beach: STAR BITS

import { Grid, roll, OUT, ASH, CHAR, STONE } from './ashProps.js';

// Star glass: the pale blue of the flecks in the Wreck Yard's scorch and the guardians' shards.
const GLASS = ['#2e4c66', '#5a8cb4', '#9cc8e6', '#e4f4ff'];
const CHALK = ['#d8d2c4', '#f0ece2'];
const CHALK_YELLOW = '#e8d27a';
const FAINT = 'rgba(0, 0, 0, 0.18)';

// Ash drifted against the foot of a thing, along the bottom of the grid.
function drift(g, x0, x1, y, rise = 2) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x * 5) * 0.6);
    g.rect(x, top, 1, y - top + 1, ASH[2]);
    g.set(x, top, ASH[3]);
  }
}

// --- Glass beads in the sand, dropped in a line like drips off a spoon, running up toward the
// north-east (right and up the screen). Flat: you walk over them. ---
function beads() {
  const g = new Grid(46, 16);
  const drops = [[2, 13, 1], [6, 12, 0], [9, 12, 2], [13, 10, 1], [16, 10, 0], [20, 8, 2], [24, 8, 1], [27, 7, 0], [31, 5, 2], [35, 5, 1], [38, 4, 0], [42, 2, 1]];
  for (const [x, y, size] of drops) {
    g.set(x, y + (size ? 2 : 1), FAINT);
    if (size === 2) {
      g.rect(x, y, 2, 2, GLASS[1]);
      g.set(x, y + 1, GLASS[0]);
      g.set(x + 1, y + 1, GLASS[1]);
      g.set(x, y, GLASS[3]);
      g.set(x + 2, y + 1, FAINT);
    } else if (size === 1) {
      g.rect(x, y, 2, 1, GLASS[2]);
      g.set(x, y, GLASS[3]);
      g.set(x + 1, y + 1, GLASS[0]);
    } else {
      g.set(x, y, GLASS[2]);
    }
  }
  return g.rows();
}

// --- A little pile of flat stones, no higher than your ankle, each smaller than the one under it,
// the ash set hard round the bottom one. ---
function littleStones() {
  const g = new Grid(18, 14);
  // Flat stones, biggest at the bottom: [half width, top row, height, colour set].
  const stones = [[9, 7, 9, 3, ['#2a2420', '#6e665e', '#948a7e']], [8, 5, 6, 3, ['#241e1a', '#5e5650', '#867c70']], [10, 4, 4, 2, ['#2a2420', '#766c62', '#a0968a']], [9, 2, 2, 2, ['#2a2420', '#6a625a', '#b0a698']]];
  for (const [cx, hw, top, h, [dark, mid, light]] of stones) {
    g.rect(cx - hw, top, hw * 2, h, mid);
    g.rect(cx - hw + 1, top, hw * 2 - 2, 1, light);
    g.rect(cx - hw, top + h - 1, hw * 2, 1, dark);
    g.set(cx - hw - 1, top + 1, mid);
    g.set(cx + hw, top + 1, mid);
  }
  g.outline(OUT);
  drift(g, 0, 17, 13, 1);
  return g.rows();
}

// --- A boulder, charred on the side that faced the fire, and on top a long groove run to glass,
// faintly blue, smooth as the inside of a bottle. ---
function glazedBoulder() {
  const g = new Grid(22, 20);
  g.oval(11, 11, 9, 8, STONE[1]);
  g.oval(10, 10, 8, 7, STONE[2]);
  g.oval(8, 9, 5, 4, STONE[3]);
  // The fire's side (the right: the north-east, where it came from), black.
  for (let y = 4; y <= 19; y++) for (let x = 12; x <= 20; x++) if (g.get(x, y) && roll(x * 13 + y * 7) < 0.2 + (x - 12) * 0.11) g.set(x, y, CHAR[2]);
  // The groove across the top, glassy, running from low left to high right, kept inside the stone.
  const onStone = (x, y, c) => { if (g.get(x, y)) g.set(x, y, c); };
  for (let x = 4; x <= 17; x++) {
    const y = Math.round(8 - (x - 4) * 0.28);
    onStone(x, y + 1, GLASS[0]);
    onStone(x, y, GLASS[1]);
    if (x > 5 && x < 16) onStone(x, y - 1, GLASS[2]);
  }
  for (const x of [7, 11, 14]) onStone(x, Math.round(8 - (x - 4) * 0.28) - 1, GLASS[3]);
  g.outline(OUT);
  drift(g, 1, 20, 19, 2);
  return g.rows();
}

// --- Chalk on a trench wall, low down where a small arm reaches: a star with a long tail coming
// down over two little houses, and a stick child under it holding up a bucket. No outline: it's
// drawn on the wall. ---
function chalkStar() {
  // Wider than the drawing, so it sits a little left of centre, clear of the shoring post.
  const g = new Grid(34, 18);
  // The tail, from high on the left, thinning out.
  g.line(2, 1, 15, 6, CHALK[0]);
  for (const [x, y] of [[4, 3], [7, 3], [10, 5], [5, 1]]) g.set(x, y, CHALK[0]);
  // The star: a fat little cross with a dot, coloured in yellow.
  g.rect(16, 5, 3, 3, CHALK_YELLOW);
  g.set(17, 4, CHALK[1]);
  g.set(17, 8, CHALK[1]);
  g.set(15, 6, CHALK[1]);
  g.set(19, 6, CHALK[1]);
  g.set(17, 6, CHALK[1]);
  // Two houses, a roof each.
  for (const hx of [2, 9]) {
    g.line(hx, 13, hx + 2, 11, CHALK[0]);
    g.line(hx + 2, 11, hx + 4, 13, CHALK[0]);
    g.line(hx, 13, hx, 17, CHALK[0]);
    g.line(hx + 4, 13, hx + 4, 17, CHALK[0]);
    g.set(hx + 2, 15, CHALK[0]);
  }
  // The child: a round head, arms up, a bucket held over the head.
  g.set(21, 11, CHALK[1]);
  g.rect(20, 12, 3, 1, CHALK[1]);
  g.line(21, 13, 21, 15, CHALK[1]);
  g.line(21, 15, 20, 17, CHALK[1]);
  g.line(21, 15, 22, 17, CHALK[1]);
  g.line(21, 13, 19, 11, CHALK[1]);
  g.line(21, 13, 23, 11, CHALK[1]);
  g.rect(19, 8, 5, 1, CHALK[0]);
  g.line(19, 8, 20, 10, CHALK[0]);
  g.line(23, 8, 22, 10, CHALK[0]);
  g.rect(20, 10, 3, 1, CHALK[0]);
  return g.rows();
}

// --- A jam jar on Gullrest beach, half full of sea glass, all of it blue, with a paper label
// tied round its neck. Sitting in the sand. ---
function wishJar() {
  const g = new Grid(14, 16);
  // The jar: glass, so mostly see-through, with the blue bits in the bottom half.
  g.rect(3, 4, 8, 10, 'rgba(210, 236, 240, 0.35)');
  g.rect(4, 3, 6, 1, '#8a8478');
  g.rect(4, 2, 6, 1, '#b8b2a4');
  // The bottom half heaped with blue bits, a little higher in the middle.
  for (let y = 8; y <= 13; y++) for (let x = 3; x <= 10; x++) {
    if (y === 8 && (x < 5 || x > 8)) continue;
    const r = roll(x * 11 + y * 17);
    if (r < 0.85) g.set(x, y, r < 0.3 ? GLASS[1] : r < 0.6 ? GLASS[2] : r < 0.75 ? GLASS[0] : GLASS[3]);
  }
  // A shine down the left of the glass.
  g.line(4, 4, 4, 7, 'rgba(255, 255, 255, 0.55)');
  // The label, tied on with string.
  g.rect(6, 5, 4, 2, '#efe6cc');
  g.set(7, 6, '#6a5a3a');
  g.set(8, 5, '#6a5a3a');
  g.outline(OUT);
  // Its shadow in the sand, under the outline.
  for (let x = 1; x <= 12; x++) if (!g.get(x, 15)) g.set(x, 15, FAINT);
  return g.rows();
}

export const STL_PROP_SPRITES = {
  stl_beads: beads(),
  stl_little_stones: littleStones(),
  stl_glazed_boulder: glazedBoulder(),
  stl_chalk_star: chalkStar(),
  stl_wish_jar: wishJar(),
};
