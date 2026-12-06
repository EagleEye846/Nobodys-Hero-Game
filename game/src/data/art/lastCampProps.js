// Props for Chapter 6's six old camps (area 4, rooms `camps_*`). Six camps on the one road
// east, the six who came after the boy. They never met: each came alone, years apart, and each
// camp is one hero's alone, older and more buried the further west. Each says who they were:
//   the knight (very tall): his great helm, used as a cooking pot, and the long hollow he slept in;
//   the scholar: a writing slab with his notebook under a stone, his finds laid out in a row,
//     and the flat stones round his camp (one with a cross: the tea he left);
//   the sister who went on alone: two cups, one turned down; one bedroll laid out, one never untied;
//   the goat: its bell on a root, its hoofprints, a shrub nibbled bare, the round hollow it slept in;
//   the singer: a tuning fork in a crack, rings in the ash round the seat where she sang;
//   the child: a blanket patched in three colours (the same three as her tent on the stair),
//     and a ring of white pebbles round a fire long out.
// And, older than any of them, the boy's little pile of flat stones with a sweet wrapper under it.
// (cairnSix and stoneRing are no longer used: there's no shared cairn. Kept for reference.)
// Drawn like ashProps.js (its painter and its colours, so the same palette); every id
// starts `lc_`. (draft, 22 November 2026)

import { AR_PALETTE, Grid, roll, OUT, ASH, CHAR, STONE, RAG, WOOD } from './ashProps.js';

// The same palette as the Ash Road's (so the same characters), for the tuning fork's glint.
export const LC_PALETTE = AR_PALETTE;

const IRON = ['#1c1a1a', '#34302f', '#4e4846', '#6e6864', '#8e8882'];
const TIN = ['#3a3a3c', '#5c5c60', '#86868a', '#b0b0b2'];
const CREAM = ['#8a8270', '#b8ae96', '#dcd2bc', '#ece4d4'];
// The child's blanket: the same three colours as her tent on the stair (props.js `tent`).
const LINEN = ['#a89c86', '#ece4d4'];
const TAN = ['#9a8866', '#cdb98f'];
const PLUM = ['#4e2440', '#7a3a5e'];
const SALT = ['#a8a090', '#cfc6b2', '#e8e0cc'];
const SOOT = '#141010';
const FAINT = 'rgba(0, 0, 0, 0.22)';

// Ash drifted against the foot of a thing, along the bottom of the grid.
function drift(g, x0, x1, y, rise = 2) {
  const mid = (x0 + x1) / 2;
  for (let x = x0; x <= x1; x++) {
    const d = Math.abs(x - mid) / ((x1 - x0) / 2 + 0.5);
    const top = y - Math.round(rise * (1 - d * d) + roll(x * 7) * 0.6);
    g.rect(x, top, 1, y - top + 1, ASH[2]);
    g.set(x, top, ASH[3]);
  }
}

// --- THE CAIRN OF SIX: on an older, smaller pile of flat stones (a corner of a sweet
// wrapper pressed under the lowest), six stones that don't match, bottom to top: a block cut
// square like a step of the great stair; a flat slate written all round its edge; two
// pebbles bound together with thread; a lump of salt licked into a bowl; a white stone with a
// hole worn through it; a small pebble with a face drawn on it. ---
function cairnSix() {
  const g = new Grid(22, 44);
  // The old little pile at the foot: thin flat stones, wider than they are tall.
  g.oval(11, 41, 9, 2, STONE[1]);
  g.oval(11, 39, 8, 1, STONE[2]);
  g.rect(4, 38, 14, 1, STONE[3]);
  // The wrapper's corner: faded white, a faded red stripe.
  g.rect(15, 39, 3, 2, '#d6d0c2');
  g.set(16, 39, '#a0544a');
  g.set(17, 40, '#bcb6a8');
  // 1. The squared block: crisp edges, a dressed face, a chip off one corner.
  g.rect(5, 29, 13, 9, STONE[2]);
  g.rect(5, 29, 13, 1, STONE[4]);
  g.rect(5, 30, 1, 8, STONE[3]);
  g.rect(17, 30, 1, 8, STONE[1]);
  for (let x = 7; x < 16; x += 2) g.set(x, 33 + (x % 4 === 1 ? 1 : 0), STONE[1]);
  g.set(17, 29, null);
  g.set(16, 29, STONE[3]);
  // 2. The slate: thin and dark, overhanging, flecks of old writing along it.
  g.rect(3, 26, 16, 3, STONE[0]);
  g.rect(3, 26, 16, 1, STONE[1]);
  for (let x = 4; x < 18; x += 2) if (roll(x + 3) < 0.7) g.set(x, 27, STONE[3]);
  // 3. Two round pebbles side by side, the thread wound round both.
  g.oval(8, 23, 3, 2, STONE[2]);
  g.oval(14, 23, 3, 2, STONE[3]);
  g.set(7, 22, STONE[4]);
  g.set(13, 22, STONE[4]);
  g.rect(5, 23, 13, 1, RAG[1]);
  g.set(11, 24, RAG[2]);
  g.set(11, 22, RAG[2]);
  // 4. The salt lick: pale, lumpy, licked hollow on top.
  g.oval(11, 18, 5, 3, SALT[1]);
  g.rect(7, 16, 9, 1, SALT[2]);
  g.oval(11, 17, 2, 1, SALT[0]);
  g.set(14, 19, SALT[0]);
  // 5. The white stone with the hole.
  g.oval(11, 12, 4, 3, CREAM[2]);
  g.rect(8, 10, 5, 1, CREAM[3]);
  g.oval(12, 12, 1, 1, SOOT);
  g.set(14, 14, CREAM[1]);
  // 6. On top: a small brown pebble with a face drawn on it (two dots, a crooked smile).
  g.oval(11, 6, 3, 2, '#7a6a58');
  g.rect(9, 5, 4, 1, '#94826c');
  g.set(10, 6, SOOT);
  g.set(12, 6, SOOT);
  g.set(10, 7, SOOT);
  g.set(11, 8, SOOT);
  g.set(12, 7, SOOT);
  // Ash settled on every ledge of it.
  for (const [x, y, w] of [[6, 28, 3], [13, 25, 4], [5, 21, 2], [8, 15, 3], [9, 9, 2], [3, 37, 2], [18, 37, 2]]) g.rect(x, y, w, 1, ASH[3]);
  g.outline(OUT);
  drift(g, 0, 21, 43, 2);
  return g.rows();
}

// --- The knight's great helm, set upside down on three stones and black inside: his
// cooking pot. The visor beside it, for a lid. ---
function helmPot() {
  const g = new Grid(22, 20);
  // Three stones.
  for (const [x, y] of [[4, 17], [11, 18], [17, 17]]) { g.oval(x, y, 2, 1, STONE[1]); g.set(x - 1, y - 1, STONE[3]); }
  // The helm: a tall iron bucket, wider at the brim (now the top), rivets round it.
  g.poly([[5, 4], [17, 4], [16, 16], [6, 16]], IRON[2]);
  g.rect(6, 5, 2, 11, IRON[3]);
  g.rect(15, 5, 1, 11, IRON[1]);
  g.rect(5, 4, 13, 2, IRON[3]);
  g.oval(11, 4, 6, 1, SOOT);
  // The breathing holes and the eye slit (upside down, so near the bottom).
  g.rect(7, 12, 9, 1, SOOT);
  for (let x = 8; x < 15; x += 2) g.set(x, 14, SOOT);
  for (let x = 7; x < 16; x += 3) g.set(x, 7, IRON[4]);
  // Soot licked up its sides from the fire.
  for (let x = 6; x < 17; x++) if (roll(x) < 0.6) g.rect(x, 15 - Math.floor(roll(x + 9) * 3), 1, 2, IRON[0]);
  // The visor, leaning on the stones.
  g.poly([[17, 18], [21, 12], [21, 14], [19, 18]], IRON[2]);
  g.line(18, 17, 20, 13, IRON[3]);
  g.rect(5, 3, 3, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- (23 Nov 2026) The knight's helm as it is now: the oldest camp, so the ash has come up
// nearly to its rim. Only the sooty mouth and the top of the iron show, and one corner of the
// visor. ---
function helmBuried() {
  const g = new Grid(24, 18);
  // The helm: the top of the tall iron bucket, upside down (the brim is the top).
  g.poly([[6, 3], [18, 3], [17, 14], [7, 14]], IRON[2]);
  g.rect(7, 4, 2, 10, IRON[3]);
  g.rect(16, 4, 1, 10, IRON[1]);
  g.rect(6, 3, 13, 2, IRON[3]);
  g.oval(12, 3, 6, 1, SOOT);
  for (let x = 8; x < 17; x += 3) g.set(x, 6, IRON[4]);
  // Rust coming through on the side away from the wind.
  for (let y = 5; y < 12; y++) if (roll(y * 5) < 0.5) g.set(15, y, '#5a3a2a');
  // The visor's corner, just poking up out of the ash.
  g.poly([[19, 12], [22, 8], [22, 10], [21, 12]], IRON[2]);
  g.set(21, 9, IRON[3]);
  // Ash settled in the rim.
  g.rect(6, 2, 3, 1, ASH[3]);
  g.rect(15, 2, 2, 1, ASH[3]);
  g.outline(OUT);
  // The ash it has sunk in, heaped round it.
  drift(g, 0, 23, 17, 8);
  return g.rows();
}

// --- (23 Nov 2026) The boy's little pile, the oldest thing on the rise: three flat stones,
// each smaller than the one under it, the ash set hard round the bottom one, and the corner of a
// sweet wrapper (faded white, a faded red stripe) pressed under the lowest. ---
function wrapperPile() {
  const g = new Grid(16, 12);
  g.oval(8, 8, 6, 2, STONE[1]);
  g.rect(3, 7, 10, 1, STONE[3]);
  g.oval(8, 5, 4, 1, STONE[2]);
  g.rect(5, 4, 7, 1, STONE[3]);
  g.oval(8, 3, 2, 1, STONE[1]);
  g.set(7, 2, STONE[3]);
  // The wrapper's corner.
  g.rect(11, 8, 3, 2, '#d6d0c2');
  g.set(12, 8, '#a0544a');
  g.set(13, 9, '#bcb6a8');
  g.outline(OUT);
  drift(g, 0, 15, 11, 2);
  return g.rows();
}

// --- (draft, 4 Dec 2026) The boy's pile again, for the rest of the road east: one in every area, always
// the oldest mark there, never beside anything the six left. The same three flat stones and the wrapper's
// corner, with no ash heaped round it (for ground that isn't ash: chalk, clay, black rock): only the
// shadow it sits in. `wrapper: false` is the last one, on the stair under the cave: three stones, and
// nothing under them. ---
function boyPile(wrapper = true) {
  const g = new Grid(16, 12);
  // The shadow it sits in, and a few crumbs of the ground come up round the bottom stone.
  g.rect(2, 10, 12, 1, FAINT);
  g.rect(4, 11, 8, 1, FAINT);
  g.oval(8, 8, 6, 2, STONE[1]);
  g.rect(3, 7, 10, 1, STONE[3]);
  g.set(4, 9, STONE[2]);
  g.set(10, 9, STONE[0]);
  g.oval(8, 5, 4, 1, STONE[2]);
  g.rect(5, 4, 7, 1, STONE[4]);
  g.oval(8, 3, 2, 1, STONE[1]);
  g.set(7, 2, STONE[3]);
  g.set(8, 2, STONE[3]);
  if (wrapper) {
    g.rect(11, 8, 3, 2, '#d6d0c2');
    g.set(12, 8, '#a0544a');
    g.set(13, 9, '#bcb6a8');
  }
  g.outline(OUT);
  return g.rows();
}

// --- The long hollow: a dip pressed into the hardened ash where somebody very tall slept
// for a good many nights. Three tiles long. Flat. ---
function longHollow() {
  const g = new Grid(48, 12);
  g.oval(24, 6, 22, 4, '#7a7670');
  g.oval(24, 6, 20, 3, '#6c6862');
  g.oval(23, 7, 17, 2, '#66625c');
  // The rim the body pushed up, paler on the windward side.
  for (let x = 4; x < 44; x++) if (roll(x + 40) < 0.6) g.set(x, 2 + (x > 10 && x < 38 ? 0 : 1), ASH[3]);
  // A heel dent at one end, a head dent at the other.
  g.oval(43, 7, 2, 1, '#5e5a55');
  g.oval(6, 6, 3, 2, '#605c56');
  return g.rows();
}

// --- The scholar's writing slab: a flat slab across two stones, a book on it with a
// stone on the book to keep the pages down, a stub of pencil beside. ---
function writingSlab() {
  const g = new Grid(30, 22);
  // The two stones under it.
  g.rect(4, 13, 5, 8, STONE[1]);
  g.rect(21, 13, 5, 8, STONE[1]);
  g.rect(4, 13, 1, 8, STONE[2]);
  g.rect(21, 13, 1, 8, STONE[2]);
  // The slab.
  g.rect(1, 8, 28, 5, STONE[2]);
  g.rect(1, 8, 28, 1, STONE[3]);
  g.rect(1, 12, 28, 1, STONE[0]);
  // The book: a dark board cover, swollen, pages showing at the edge.
  g.rect(9, 4, 11, 5, '#3c2e24');
  g.rect(9, 4, 11, 1, '#54402e');
  g.rect(10, 8, 9, 1, CREAM[1]);
  g.rect(19, 5, 1, 4, CREAM[0]);
  // The stone on it.
  g.oval(14, 3, 3, 2, STONE[3]);
  g.set(13, 2, STONE[4]);
  // The pencil stub.
  g.rect(22, 7, 4, 1, '#b08a40');
  g.set(26, 7, SOOT);
  g.rect(9, 3, 2, 1, ASH[3]);
  g.rect(2, 7, 5, 1, ASH[3]);
  g.outline(OUT);
  drift(g, 0, 29, 21, 2);
  return g.rows();
}

// --- His finds, in a row on the ground: little things each with a scrap of paper weighted
// beside it (a lump of charcoal, a bead of glass, a seed, a nail, a feather). Flat. ---
function findsRow() {
  const g = new Grid(40, 10);
  const things = [
    (x) => { g.rect(x, 4, 4, 3, CHAR[1]); g.set(x + 1, 4, CHAR[3]); },
    (x) => { g.oval(x + 2, 5, 2, 1, '#6a8a86'); g.set(x + 1, 4, '#c2dcd6'); },
    (x) => { g.oval(x + 2, 5, 1, 1, '#6a5030'); g.set(x + 2, 4, '#8a6a40'); },
    (x) => { g.rect(x, 5, 5, 1, IRON[2]); g.rect(x, 4, 1, 3, IRON[3]); },
    (x) => { g.line(x, 6, x + 4, 3, ASH[4]); g.set(x + 1, 5, ASH[2]); },
  ];
  things.forEach((draw, i) => {
    const x = 2 + i * 8;
    draw(x);
    // The label: a scrap of paper with a line of writing on it, and a pebble on its corner.
    g.rect(x, 7, 5, 2, CREAM[2]);
    g.rect(x + 1, 7, 3, 1, CREAM[0]);
    g.set(x + 4, 8, STONE[1]);
  });
  return g.rows();
}

// --- A flat stone of the scholar's ring, laid round his camp; one has a cross scratched on it. ---
function flatStone(cross) {
  const g = new Grid(16, 10);
  g.oval(8, 6, 6, 3, STONE[1]);
  g.oval(8, 5, 6, 3, STONE[2]);
  g.rect(4, 3, 7, 1, STONE[3]);
  if (cross) {
    g.line(6, 4, 10, 7, STONE[0]);
    g.line(10, 4, 6, 7, STONE[0]);
  }
  g.rect(9, 3, 3, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- Two tin cups on a flat stone, one standing, one turned down. ---
function twoCups() {
  const g = new Grid(18, 14);
  g.oval(9, 10, 8, 3, STONE[1]);
  g.oval(9, 9, 8, 3, STONE[2]);
  g.rect(3, 7, 9, 1, STONE[3]);
  // Standing: open mouth up, a handle.
  g.rect(3, 3, 5, 6, TIN[1]);
  g.rect(3, 3, 5, 1, TIN[3]);
  g.rect(4, 4, 3, 1, TIN[0]);
  g.rect(8, 5, 1, 3, TIN[1]);
  g.set(9, 6, TIN[1]);
  // Turned down: the base up, a ring of rust round the rim.
  g.rect(11, 4, 5, 5, TIN[1]);
  g.rect(11, 4, 5, 1, TIN[2]);
  g.rect(11, 8, 5, 1, '#6a4030');
  g.rect(10, 6, 1, 2, TIN[1]);
  g.set(12, 5, TIN[3]);
  g.rect(12, 3, 3, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- (draft, 28 Nov 2026) The scholar's tea tin: small, square-shouldered, the lid sealed round with wax. ---
function teaTin() {
  const g = new Grid(10, 11);
  g.oval(5, 9, 5, 1.5, FAINT);
  g.rect(2, 3, 6, 6, TIN[1]);
  g.rect(2, 3, 2, 6, TIN[2]);
  g.rect(3, 4, 1, 4, TIN[3]);
  g.rect(2, 2, 6, 2, TIN[2]);
  g.rect(2, 2, 6, 1, TIN[3]);
  // The wax round the lid, and a paper label gone brown.
  g.rect(2, 4, 6, 1, '#b8463a');
  g.set(6, 5, '#8a2e28');
  g.rect(4, 6, 3, 2, CREAM[1]);
  g.outline(OUT);
  return g.rows();
}

// --- A bedroll laid out and slept in: grey wool, a turned-back corner. Flat. ---
function bedrollLaid() {
  const g = new Grid(32, 12);
  g.rect(2, 3, 28, 7, '#5a5048');
  g.rect(2, 3, 28, 1, '#766a5e');
  g.rect(2, 9, 28, 1, '#3e3630');
  // The stripe across its foot, the folded-back corner, the dent where a head went.
  g.rect(24, 3, 2, 7, RAG[0]);
  g.poly([[2, 3], [9, 3], [2, 8]], '#8a7e70');
  g.oval(5, 6, 2, 1, '#4c443c');
  // Ash in the folds.
  for (let x = 4; x < 28; x += 3) if (roll(x + 70) < 0.5) g.set(x, 5 + (x % 2), ASH[3]);
  g.outline('#2a2420');
  return g.rows();
}

// --- The other bedroll: rolled tight and tied twice. It was never undone. ---
function bedrollTied() {
  const g = new Grid(18, 12);
  g.oval(9, 7, 7, 3, '#5a5048');
  g.rect(3, 4, 12, 1, '#766a5e');
  g.oval(15, 7, 2, 3, '#4c443c');
  g.oval(15, 7, 1, 2, '#6a5e52');
  // The two cords, knotted.
  g.rect(6, 4, 1, 7, RAG[1]);
  g.rect(11, 4, 1, 7, RAG[1]);
  g.set(7, 5, RAG[2]);
  g.set(12, 5, RAG[2]);
  g.rect(5, 3, 4, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- Two black trees grown so close their trunks have twisted round each other, the fire
// took them both at once and left them standing together. Two tiles wide. ---
function twinTrees() {
  const W = 60, H = 88, BASE = 85;
  const g = new Grid(W, H);
  // Two trunks wound round each other like rope, one a shade lighter so the eye can follow
  // each. They cross three times on the way up; whichever is in front at a height is drawn last.
  const strand = (phase, colour, edge, front) => {
    for (let y = 24; y <= BASE; y++) {
      const t = (BASE - y) / (BASE - 24);
      const a = t * Math.PI * 3 + phase;
      const inFront = Math.cos(a) > 0;
      if (inFront !== front) continue;
      const x = Math.round(W / 2 + Math.sin(a) * (5 - t * 2.5));
      const w = Math.round(7 - t * 3.5);
      g.rect(x - Math.floor(w / 2), y, w, 1, colour);
      g.set(x - Math.floor(w / 2), y, edge);
      if (y % 4 === 0) g.set(x + 1, y, edge);
    }
  };
  strand(0, CHAR[1], CHAR[0], false);
  strand(Math.PI, CHAR[3], CHAR[2], false);
  strand(0, CHAR[1], CHAR[0], true);
  strand(Math.PI, CHAR[3], CHAR[2], true);
  // The roots, spread into the ash both ways.
  for (const [x0, x1, y1] of [[26, 12, 86], [27, 18, 87], [33, 46, 86], [32, 42, 87], [29, 24, 87]]) g.thick(x0, BASE - 1, x1, y1, 2, CHAR[1]);
  // Two crowns: the dark tree's reaching left, the light one's right, two branches crossing over the middle.
  const dark = (x0, y0, x1, y1, t = 1) => g.thick(x0, y0, x1, y1, t, CHAR[1]);
  const light = (x0, y0, x1, y1, t = 1) => g.thick(x0, y0, x1, y1, t, CHAR[3]);
  dark(29, 30, 14, 16, 3); dark(18, 20, 6, 17, 2); dark(14, 16, 12, 5, 2); dark(9, 17, 3, 11); dark(12, 8, 8, 2); dark(22, 24, 20, 10, 2); dark(20, 12, 24, 3);
  light(31, 28, 46, 14, 3); light(42, 18, 54, 15, 2); light(46, 14, 49, 4, 2); light(51, 15, 57, 9); light(48, 7, 52, 1); light(37, 22, 39, 8, 2); light(38, 11, 34, 2);
  // Where two branches meet over the middle and have grown into each other.
  dark(27, 26, 36, 9, 2); light(33, 26, 25, 9, 2); g.oval(30, 15, 2, 2, CHAR[2]);
  // Ash along the tops of the branches.
  for (const [x, y, w] of [[6, 16, 4], [12, 13, 3], [44, 13, 4], [51, 13, 3], [19, 9, 2], [37, 9, 2], [3, 10, 2], [55, 8, 2], [28, 13, 4]]) g.rect(x, y, w, 1, ASH[3]);
  g.outline(OUT);
  drift(g, 8, 52, 87, 2);
  return g.rows();
}

// --- The goat's bell: a snag of burnt root standing up out of the rock, with a stub of a
// branch, and the little bell hanging from the stub on its frayed cord. ---
function goatBell() {
  const g = new Grid(16, 26);
  // The root, twisted, up out of the ground.
  g.poly([[5, 25], [6, 12], [8, 6], [10, 8], [10, 25]], CHAR[1]);
  g.rect(7, 9, 1, 16, CHAR[3]);
  g.line(6, 25, 2, 24, CHAR[1]);
  g.line(10, 25, 14, 24, CHAR[1]);
  // The stub it hangs on.
  g.thick(9, 10, 13, 8, 2, CHAR[1]);
  // The cord, and the bell: a small brass bell, dulled, with its clapper showing.
  g.rect(12, 9, 1, 4, CREAM[0]);
  g.poly([[10, 17], [11, 13], [14, 13], [15, 17]], '#8a6a30');
  g.rect(11, 13, 1, 4, '#b08a40');
  g.rect(10, 17, 6, 1, '#5a4420');
  g.set(13, 18, IRON[1]);
  g.rect(6, 5, 3, 1, ASH[3]);
  g.outline(OUT);
  drift(g, 1, 14, 25, 1);
  return g.rows();
}

// --- Hoofprints, pressed into the ash when it was soft and gone hard since: small, split,
// wandering. Flat. ---
function hoofprints() {
  const g = new Grid(40, 16);
  const steps = [[3, 11], [8, 9], [13, 11], [18, 8], [22, 10], [27, 7], [31, 9], [36, 6]];
  for (const [x, y] of steps) {
    g.rect(x, y, 1, 2, '#5e5a55');
    g.rect(x + 2, y, 1, 2, '#5e5a55');
    g.set(x + 1, y + 1, '#6a6660');
  }
  return g.rows();
}

// --- A burnt shrub, every twig bitten off pale at exactly the height of a goat. ---
function nibbledShrub() {
  const g = new Grid(18, 18);
  for (const [x0, x1, y1] of [[9, 3, 6], [9, 6, 3], [9, 9, 2], [9, 12, 3], [9, 15, 6], [9, 5, 9], [9, 14, 9]]) g.line(x0, 17, x1, y1, CHAR[1]);
  // The bitten ends.
  for (const [x, y] of [[3, 6], [6, 3], [9, 2], [12, 3], [15, 6], [5, 9], [14, 9]]) g.set(x, y, '#b8a88a');
  g.rect(7, 16, 5, 2, CHAR[2]);
  g.outline(OUT);
  drift(g, 3, 15, 17, 1);
  return g.rows();
}

// --- The round hollow the goat slept in, curled up, under the lip of the rock. Flat. ---
function goatHollow() {
  const g = new Grid(24, 12);
  g.oval(12, 6, 9, 4, '#76726c');
  g.oval(12, 6, 7, 3, '#6a6660');
  for (let x = 4; x < 21; x++) if (roll(x + 90) < 0.55) g.set(x, 2, ASH[3]);
  // A few white hairs caught in the ash.
  for (const [x, y] of [[9, 5], [14, 7], [12, 4], [16, 5]]) g.set(x, y, '#d8d4cc');
  return g.rows();
}

// --- The singer's tuning fork, pushed into a crack in a rock at the middle of the bowl,
// standing up straight. It glints. ---
function tuningFork(frame = 0) {
  const g = new Grid(18, 22);
  // The rock, with its crack.
  g.poly([[1, 21], [2, 14], [6, 11], [12, 11], [16, 14], [17, 21]], STONE[2]);
  g.rect(3, 13, 3, 8, STONE[3]);
  g.rect(14, 14, 2, 7, STONE[1]);
  g.line(9, 12, 8, 19, STONE[0]);
  g.line(8, 19, 10, 21, STONE[0]);
  // The fork: a stem in the crack, two tines up.
  g.rect(9, 6, 1, 7, IRON[3]);
  g.rect(7, 1, 1, 6, IRON[3]);
  g.rect(11, 1, 1, 6, IRON[3]);
  g.rect(7, 6, 5, 1, IRON[3]);
  g.set(7, 1, IRON[4]);
  g.set(11, 1, IRON[4]);
  if (frame) { g.set(11, 2, '#f0eee6'); g.set(7, 3, '#f0eee6'); }
  g.rect(4, 12, 5, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- Rings in the ash round the singer's seat, faint and wide, the way the ash lies where
// it has been shaken many times by the same note. Flat. Three tiles across. ---
function soundRings() {
  const g = new Grid(56, 28);
  for (const [rx, ry, c] of [[26, 12, '#83807a'], [19, 9, '#93908a'], [12, 6, '#83807a'], [6, 3, '#93908a']]) {
    for (let a = 0; a < 360; a += 3) {
      if (roll(a + rx) < 0.25) continue;
      const t = (a * Math.PI) / 180;
      g.set(28 + Math.cos(t) * rx, 14 + Math.sin(t) * ry, c);
    }
  }
  return g.rows();
}

// --- The stone the singer sat on, worn smooth, a hollow in the middle of it. ---
function singerSeat() {
  const g = new Grid(18, 12);
  g.oval(9, 7, 7, 4, STONE[2]);
  g.oval(9, 6, 7, 3, STONE[3]);
  g.oval(9, 6, 3, 1, STONE[4]);
  g.rect(3, 10, 12, 1, STONE[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The child's shelter: a blanket patched in three colours (linen, tan and plum, the
// same as her tent on the stair), thrown over a stick leaned on the rock and held down
// at its corners with stones. Two tiles wide. ---
function blanketShelter() {
  const g = new Grid(32, 26);
  // The stick, leaning back against the slab.
  g.line(26, 4, 22, 24, WOOD[1]);
  g.line(27, 4, 23, 24, WOOD[2]);
  // The blanket over it, sloping to the ground at the front.
  g.poly([[3, 24], [24, 5], [29, 7], [29, 24]], LINEN[1]);
  // Its patches.
  g.poly([[8, 20], [14, 14], [17, 17], [11, 23]], TAN[1]);
  g.poly([[17, 11], [22, 7], [24, 11], [19, 15]], PLUM[1]);
  g.poly([[19, 20], [24, 16], [27, 19], [22, 23]], PLUM[1]);
  g.poly([[24, 13], [28, 10], [28, 15]], TAN[1]);
  // Stitching round the patches, a few dots.
  for (const [x, y] of [[12, 15], [10, 18], [19, 10], [21, 14], [21, 17], [25, 21], [26, 12]]) g.set(x, y, LINEN[0]);
  // The shadow inside, under the high side.
  g.poly([[18, 24], [27, 10], [29, 10], [29, 24]], 'rgba(30, 20, 18, 0.55)');
  // Stones on the corners.
  for (const [x, y] of [[4, 23], [14, 24], [28, 23]]) { g.oval(x, y, 2, 1, STONE[2]); g.set(x - 1, y - 1, STONE[3]); }
  // A scrap of paper pinned to the stick, under a twist of string.
  g.rect(24, 8, 4, 5, CREAM[3]);
  g.rect(25, 9, 2, 1, CREAM[0]);
  g.rect(25, 11, 2, 1, CREAM[0]);
  g.rect(23, 9, 5, 1, RAG[1]);
  // Ash along the top fold.
  g.line(10, 17, 23, 6, ASH[3]);
  g.outline(OUT);
  drift(g, 1, 30, 25, 1);
  return g.rows();
}

// --- The ring of white pebbles round a fire long out: pebbles carried from somewhere
// else in somebody's pockets, a great many trips. Flat; the save crystal stands in the middle. ---
function pebbleRing() {
  const g = new Grid(42, 20);
  g.oval(21, 10, 12, 5, '#3a3230');
  g.oval(21, 10, 9, 4, CHAR[1]);
  g.oval(21, 10, 5, 2, CHAR[0]);
  // Charred sticks, burnt right through, and a little old ash.
  g.line(14, 10, 27, 9, CHAR[2]);
  g.line(17, 13, 25, 7, CHAR[2]);
  g.rect(19, 10, 4, 1, ASH[1]);
  // The pebbles: white, carried here a pocketful at a time.
  for (let a = 0; a < 20; a++) {
    const t = (a / 20) * Math.PI * 2;
    const x = Math.round(21 + Math.cos(t) * 16);
    const y = Math.round(10 + Math.sin(t) * 7);
    g.rect(x - 1, y - 1, 3, 2, a % 4 === 0 ? CREAM[2] : '#f4efe2');
    g.set(x - 1, y, CREAM[1]);
    g.set(x + 1, y, CREAM[1]);
  }
  return g.rows();
}

// ===== Second pass (23 November 2026, draft): landmarks you can't miss, and the small remains. =====

// --- THE LEANING SLAB: a great plate of dark rock tipped over to the west like a roof, its
// underside in shadow, its top furred with ash. On its face, low down where a child could reach,
// a chalk drawing: six little figures in a row holding hands. The first is tall with a pointy
// helmet, one is a goat, and the last is the smallest, in a cape. Five tiles wide. ---
function leaningSlab() {
  const g = new Grid(84, 80);
  // The slab: a thick plate from its foot (east) leaning up and over to the west.
  g.poly([[82, 79], [56, 79], [10, 30], [2, 26], [6, 12], [30, 6], [44, 10], [80, 62]], STONE[1]);
  // Its face, a shade lighter, banded by old strata.
  g.poly([[80, 62], [44, 10], [30, 6], [8, 12], [10, 24], [58, 79], [82, 79]], STONE[2]);
  for (let i = 0; i < 6; i++) g.line(44 + i * 6, 12 + i * 9, 12 + i * 7, 22 + i * 9, STONE[1]);
  g.line(30, 6, 8, 12, STONE[3]);
  g.line(44, 10, 80, 62, STONE[3]);
  // Ash thick along the top edges.
  g.thick(8, 11, 30, 5, 2, ASH[3]);
  g.thick(31, 6, 44, 9, 2, ASH[3]);
  g.thick(46, 12, 78, 58, 2, ASH[3]);
  // The chalk drawing, low on the face: six figures holding hands.
  const CHALK = '#ece6d8';
  const fig = (x, y, h, extra) => {
    g.rect(x, y, 2, 2, CHALK);
    g.rect(x, y + 2, 1, h, CHALK);
    g.set(x - 1, y + h + 2, CHALK);
    g.set(x + 1, y + h + 2, CHALK);
    if (extra === 'helm') { g.set(x, y - 1, CHALK); g.set(x, y - 2, CHALK); }
    if (extra === 'cape') g.line(x - 1, y + 2, x - 3, y + h + 1, CHALK);
  };
  const base = 74;
  fig(52, base - 13, 9, 'helm');
  fig(57, base - 10, 6);
  fig(62, base - 10, 6);
  // The goat: a body, legs, two little horns.
  g.rect(66, base - 5, 5, 2, CHALK);
  g.set(66, base - 3, CHALK);
  g.set(70, base - 3, CHALK);
  g.set(71, base - 7, CHALK);
  g.set(72, base - 8, CHALK);
  fig(75, base - 10, 6);
  fig(79, base - 7, 3, 'cape');
  // Their hands, joined in one long line.
  g.line(53, base - 8, 79, base - 5, CHALK);
  g.outline(OUT);
  return g.rows();
}

// --- The child's shelter, bigger: the blanket over a stick, under the slab, and the list. 3 tiles. ---
function bigShelter() {
  const g = new Grid(48, 34);
  g.line(40, 4, 34, 32, WOOD[1]);
  g.line(41, 4, 35, 32, WOOD[2]);
  g.poly([[3, 32], [36, 5], [44, 8], [45, 32]], LINEN[1]);
  g.poly([[9, 28], [18, 19], [22, 23], [13, 31]], TAN[1]);
  g.poly([[24, 15], [32, 9], [35, 15], [28, 20]], PLUM[1]);
  g.poly([[28, 28], [36, 21], [41, 25], [33, 31]], PLUM[1]);
  g.poly([[36, 17], [43, 12], [43, 20]], TAN[1]);
  for (const [x, y] of [[16, 20], [13, 25], [27, 13], [30, 19], [31, 23], [38, 28], [40, 15], [20, 27]]) g.set(x, y, LINEN[0]);
  g.poly([[26, 32], [40, 12], [45, 12], [45, 32]], 'rgba(30, 20, 18, 0.55)');
  // A small pair of boots inside, side by side.
  g.rect(36, 28, 3, 3, '#3a2a20');
  g.rect(40, 28, 3, 3, '#3a2a20');
  g.set(36, 28, '#5a4434');
  g.set(40, 28, '#5a4434');
  for (const [x, y] of [[4, 31], [20, 32], [43, 31]]) { g.oval(x, y, 2, 1, STONE[2]); g.set(x - 1, y - 1, STONE[3]); }
  // The list, pinned to the stick under a twist of string.
  g.rect(37, 9, 5, 7, CREAM[3]);
  for (let y = 10; y < 15; y += 2) g.rect(38, y, 3, 1, CREAM[0]);
  g.rect(36, 10, 7, 1, RAG[1]);
  g.line(12, 25, 35, 6, ASH[3]);
  g.outline(OUT);
  drift(g, 1, 46, 33, 1);
  return g.rows();
}

// --- A soft dark patch of old ash, burnt deeper (flat): breaks up the grey. ---
function scorch(w, h, seed) {
  const g = new Grid(w, h);
  for (let i = 0; i < 7; i++) {
    const cx = Math.round(w * (0.2 + roll(seed + i) * 0.6));
    const cy = Math.round(h * (0.3 + roll(seed + i + 9) * 0.4));
    g.oval(cx, cy, Math.max(2, Math.round(w * 0.12 + roll(seed + i * 3) * w * 0.1)), Math.max(1, Math.round(h * 0.18)), i % 2 ? '#6a6660' : '#625e58');
  }
  for (let i = 0; i < 6; i++) g.set(Math.round(roll(seed + 40 + i) * (w - 1)), Math.round(roll(seed + 50 + i) * (h - 1)), CHAR[2]);
  return g.rows();
}

// --- A tuft of burnt grass, the stalks gone black and bent the way the wind goes. ---
function tuft(seed) {
  const g = new Grid(14, 12);
  for (let i = 0; i < 6; i++) {
    const x = 3 + Math.round(roll(seed + i) * 7);
    const top = 2 + Math.round(roll(seed + i + 7) * 5);
    g.line(x, 11, x + 2, top, i % 2 ? CHAR[2] : CHAR[1]);
    if (roll(seed + i + 20) < 0.4) g.set(x + 2, top, ASH[3]);
  }
  g.rect(3, 11, 8, 1, ASH[2]);
  return g.rows();
}

// --- A strip of cloth tied to a stick pushed into the ash, streaming in the wind (two frames). ---
function ragStick(frame, colour) {
  const g = new Grid(18, 28);
  g.rect(4, 4, 2, 24, WOOD[1]);
  g.rect(4, 4, 1, 24, WOOD[2]);
  g.rect(3, 25, 4, 3, CHAR[1]);
  g.rect(4, 5, 3, 2, colour[0]);
  const wave = frame ? [1, 1, 0, -1, -1, 0, 1, 1, 0, -1] : [0, 1, 1, 0, -1, -1, 0, 1, 1, 0];
  for (let i = 0; i < 10; i++) g.rect(6 + i, 6 + wave[i] + Math.floor(i / 4), 1, 2 - Math.floor(i / 6), i < 5 ? colour[1] : colour[0]);
  g.rect(4, 3, 2, 1, ASH[3]);
  g.outline(OUT);
  return g.rows();
}

// --- A ring of small stones round the foot of the cairn, laid by many hands (flat). ---
function stoneRing() {
  const g = new Grid(64, 30);
  g.oval(32, 15, 22, 9, '#7c7872');
  g.oval(32, 15, 19, 7, '#86827c');
  for (let a = 0; a < 26; a++) {
    const t = (a / 26) * Math.PI * 2;
    const x = Math.round(32 + Math.cos(t) * 26);
    const y = Math.round(15 + Math.sin(t) * 11);
    g.rect(x - 1, y - 1, 3, 2, a % 3 ? STONE[3] : STONE[4]);
    g.set(x - 1, y, STONE[1]);
  }
  return g.rows();
}

// --- The scholar's measuring line: two stakes with a string between, knotted along its length. 3 tiles. ---
function surveyLine() {
  const g = new Grid(48, 18);
  for (const x of [3, 44]) { g.rect(x, 4, 2, 14, WOOD[1]); g.rect(x, 4, 1, 14, WOOD[2]); g.rect(x, 3, 2, 1, ASH[3]); }
  g.line(5, 6, 44, 6, CREAM[1]);
  for (let x = 8; x < 44; x += 4) g.set(x, 7, CREAM[0]);
  // A notch-stick beside one stake, the depth of the ash cut along it.
  g.rect(9, 9, 1, 8, WOOD[2]);
  for (let y = 10; y < 17; y += 2) g.set(10, y, WOOD[3]);
  g.outline(OUT);
  drift(g, 0, 47, 17, 1);
  return g.rows();
}

// --- The singer's seat with a shawl folded on it, mended over and over in other wools. ---
function shawlSeat() {
  const g = new Grid(22, 16);
  g.oval(11, 11, 9, 4, STONE[2]);
  g.oval(11, 10, 9, 3, STONE[3]);
  g.rect(3, 14, 16, 1, STONE[1]);
  g.rect(6, 5, 11, 6, '#5e6a86');
  g.rect(6, 5, 11, 1, '#7a86a2');
  g.rect(8, 7, 3, 2, '#8a6a4a');
  g.rect(13, 6, 2, 3, '#6a4a5e');
  g.rect(11, 9, 3, 1, '#9a9a7a');
  for (let x = 7; x < 17; x += 2) g.rect(x, 11, 1, 2, '#4a5470');
  g.outline(OUT);
  return g.rows();
}

// --- A pointed rock at the edge of the crag, the goat's lookout, its top worn pale by hooves. ---
function goatStone() {
  const g = new Grid(22, 30);
  g.poly([[2, 29], [5, 14], [10, 3], [13, 2], [17, 12], [20, 29]], STONE[2]);
  g.poly([[10, 3], [13, 2], [17, 12], [14, 12]], STONE[3]);
  g.rect(4, 18, 3, 11, STONE[1]);
  g.rect(10, 2, 3, 1, '#b8b2a6');
  g.set(11, 3, STONE[4]);
  g.outline(OUT);
  drift(g, 0, 21, 29, 2);
  return g.rows();
}

const LC_RAG_COLOURS = { red: [RAG[0], RAG[2]], blue: ['#3a4a6a', '#5a6a8a'] };

// --- An empty sprite, for a light with no prop to stand on (the glow on the far horizon). ---
const nothing = () => ['.'];

export const LC_PROP_SPRITES = {
  lc_cairn_six: cairnSix(),
  lc_helm_pot: helmPot(),
  lc_helm_buried: helmBuried(),
  lc_wrapper_pile: wrapperPile(),
  lc_boy_pile: boyPile(true),
  lc_boy_pile_bare: boyPile(false),
  lc_long_hollow: longHollow(),
  lc_writing_slab: writingSlab(),
  lc_finds_row: findsRow(),
  lc_flat_stone: flatStone(false),
  lc_cross_stone: flatStone(true),
  lc_two_cups: twoCups(),
  lc_bedroll_laid: bedrollLaid(),
  lc_bedroll_tied: bedrollTied(),
  lc_twin_trees: twinTrees(),
  lc_goat_bell: goatBell(),
  lc_hoofprints: hoofprints(),
  lc_nibbled_shrub: nibbledShrub(),
  lc_goat_hollow: goatHollow(),
  lc_tuning_fork: tuningFork(0),
  lc_sound_rings: soundRings(),
  lc_singer_seat: singerSeat(),
  lc_blanket_shelter: blanketShelter(),
  lc_pebble_ring: pebbleRing(),
  lc_glow: nothing(),
  lc_leaning_slab: leaningSlab(),
  lc_big_shelter: bigShelter(),
  lc_scorch: scorch(40, 18, 3),
  lc_scorch_b: scorch(56, 22, 11),
  lc_tuft: tuft(2),
  lc_tuft_b: tuft(9),
  lc_rag_stick: ragStick(0, LC_RAG_COLOURS.red),
  lc_rag_stick_blue: ragStick(0, LC_RAG_COLOURS.blue),
  lc_stone_ring: stoneRing(),
  lc_survey_line: surveyLine(),
  lc_shawl_seat: shawlSeat(),
  lc_goat_stone: goatStone(),
  lc_tea_tin: teaTin(),
};

// Cloth on its stick, streaming.
export const LC_RAG_STICK_SPRITES = { f1: ragStick(0, LC_RAG_COLOURS.red), f2: ragStick(1, LC_RAG_COLOURS.red) };
export const LC_RAG_STICK_BLUE_SPRITES = { f1: ragStick(0, LC_RAG_COLOURS.blue), f2: ragStick(1, LC_RAG_COLOURS.blue) };

// The tuning fork glints now and then.
export const LC_TUNING_FORK_SPRITES = { f1: tuningFork(0), f2: tuningFork(0), f3: tuningFork(0), f4: tuningFork(1) };

export const LC_FOOTPRINTS = { lc_writing_slab: 2, lc_twin_trees: 2, lc_blanket_shelter: 2, lc_leaning_slab: 5, lc_big_shelter: 3, lc_survey_line: 3 };
