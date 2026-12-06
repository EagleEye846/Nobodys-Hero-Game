// Props for chapter 5's hidden ways (secrets-ch5-2026-11-22.md): the smugglers' hatch in the
// Saltcombe market's boards and the line that lifts it. Drawn in Saltcombe's own plank colours
// (coastTiles.js, saltcombe), 16 pixels to a tile, lying flat on the boards. Every id starts `sh_`.
//   sh_trap_shut   a square of boards that don't quite match the rest, an iron ring let into it
//   sh_trap_open   the same hatch thrown back, a ladder going down into the dark
//   sh_trap_line   a tarred line tied off on a cleat, running down through a knot-hole (the lever)
//   sh_trap_line_on  the line hauled up and coiled by the cleat

const colors = new Map();
const palette = {};
function char(hex) {
  if (!colors.has(hex)) {
    const c = String.fromCharCode(0x7200 + colors.size);
    colors.set(hex, c);
    palette[c] = hex;
  }
  return colors.get(hex);
}

class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.cells = Array.from({ length: h }, () => Array(w).fill(null));
  }

  set(x, y, c) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.cells[y][x] = c || null;
  }

  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }

  rows() {
    return this.cells.map((row) => row.map((c) => (c ? char(c) : '.')).join(''));
  }
}

// Saltcombe's boards (a shade off, so the hatch reads as its own square).
const PLANK = ['#6e5538', '#765c3c', '#664e33', '#7c6242'];
const PLANK_HI = '#94784e';
const GAP = '#1e150c';
const DARK = '#06090a';
const IRON = ['#1a1e24', '#3a424c', '#68747e'];
const ROPE = ['#3a2c18', '#6a5432', '#9c845a'];
const WOOD = ['#3a2c1c', '#5a4430', '#7a6040'];

// The boards of the hatch: short planks laid the other way to the floor's.
function boards(g) {
  for (let x = 1; x < 15; x++) {
    const plank = PLANK[Math.floor((x - 1) / 3) % PLANK.length];
    g.rect(x, 1, 1, 14, plank);
  }
  for (const x of [4, 7, 10, 13]) g.rect(x, 1, 1, 14, GAP);
  g.rect(1, 1, 14, 1, PLANK_HI);
}

function trapShut() {
  const g = new Grid(16, 16);
  boards(g);
  // Its edge: a dark seam all the way round.
  g.rect(0, 0, 16, 1, GAP);
  g.rect(0, 15, 16, 1, GAP);
  g.rect(0, 0, 1, 16, GAP);
  g.rect(15, 0, 1, 16, GAP);
  // Two strap hinges at the top, and the iron ring at the bottom, worn bright.
  g.rect(3, 2, 3, 1, IRON[1]);
  g.rect(10, 2, 3, 1, IRON[1]);
  g.rect(7, 11, 3, 1, IRON[2]);
  g.rect(6, 12, 1, 2, IRON[1]);
  g.rect(10, 12, 1, 2, IRON[1]);
  g.rect(7, 14, 3, 1, IRON[0]);
  return g.rows();
}

function trapOpen() {
  const g = new Grid(16, 16);
  g.rect(0, 0, 16, 16, GAP);
  g.rect(1, 3, 14, 12, DARK);
  // The ladder's top rungs going down.
  g.rect(4, 3, 1, 12, WOOD[2]);
  g.rect(11, 3, 1, 12, WOOD[2]);
  for (const y of [5, 8, 11, 14]) g.rect(5, y, 6, 1, WOOD[1]);
  // The lid, thrown back on its hinges.
  g.rect(1, 0, 14, 3, PLANK[1]);
  for (const x of [4, 7, 10, 13]) g.rect(x, 0, 1, 3, GAP);
  g.rect(1, 2, 14, 1, PLANK[2]);
  g.rect(7, 1, 3, 1, IRON[2]);
  return g.rows();
}

// The cleat and its line, on the boards beside the hatch.
function trapLine(hauled) {
  const g = new Grid(16, 16);
  // The cleat: a horned iron bar on a little block.
  g.rect(4, 6, 8, 2, IRON[1]);
  g.rect(4, 6, 8, 1, IRON[2]);
  g.rect(3, 5, 2, 1, IRON[1]);
  g.rect(11, 5, 2, 1, IRON[1]);
  g.rect(6, 8, 4, 1, IRON[0]);
  if (!hauled) {
    // The line, made fast round the horns and going taut down through a knot-hole.
    g.rect(5, 6, 1, 2, ROPE[2]);
    g.rect(10, 6, 1, 2, ROPE[2]);
    g.rect(7, 8, 1, 5, ROPE[1]);
    g.rect(8, 9, 1, 4, ROPE[2]);
    g.rect(6, 13, 4, 2, GAP);
    g.rect(7, 13, 2, 1, DARK);
  } else {
    // Hauled up: a loose coil on the boards, the knot-hole empty.
    g.rect(5, 6, 1, 2, ROPE[2]);
    g.rect(10, 6, 1, 2, ROPE[2]);
    g.rect(2, 10, 8, 1, ROPE[1]);
    g.rect(1, 11, 1, 2, ROPE[1]);
    g.rect(2, 13, 8, 1, ROPE[1]);
    g.rect(10, 11, 1, 2, ROPE[1]);
    g.rect(3, 11, 6, 1, ROPE[2]);
    g.rect(3, 12, 6, 1, ROPE[0]);
    g.rect(12, 13, 3, 2, GAP);
  }
  return g.rows();
}

export const SH_PROP_SPRITES = {
  sh_trap_shut: trapShut(),
  sh_trap_open: trapOpen(),
  sh_trap_line: trapLine(false),
  sh_trap_line_on: trapLine(true),
};
export const SH_PALETTE = palette;
