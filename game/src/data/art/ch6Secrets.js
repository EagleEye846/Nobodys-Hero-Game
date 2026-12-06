// Props for chapter 6's three hidden places (notes/docs/secrets-ch6-2026-11-23.md). (draft, 23 November 2026)
//
//   The Cider Cellar, under the Black Orchard (secret_orchard_cellar): the cellar steps choked with soft
//   ash, the cider-mill stone left in the orchard, the screw press, the barrel racks, the harvest barrel,
//   the tally slate, the pruning hooks on their rack (the billhook, and the rack without it).
//   The Sweep's House, off the Swept Street (secret_sweeps_house): the wall of chimney brushes, the
//   fireplace with the soot come down it in a cone, the brush-brolly on its pegs with a note pinned
//   under it (and the pegs bare).
//   The Goat's Larder, up the crag (secret_goat_larder): the knight's lance leaning on the rock, the
//   goat's hoard laid round its sleeping hollow (a long spoon, a chewed page, one sock, a tassel, a
//   white pebble), and a tuft of white goat hair caught on the rock outside.
//
// Drawn with ashProps.js's painter and colours (its palette, so the same characters), 16 pixels to a
// tile, standing on the bottom edge and centred over the footprint. Every id starts `sx_`.

import { Grid, roll, OUT, ASH, CHAR, STONE, WOOD, HOT, RAG } from './ashProps.js';

const IRON = ['#1c1a1a', '#3a3636', '#5a5450', '#7a746c'];
const BRICK = ['#2a1612', '#4a261c', '#6a3626', '#8a4a32'];
const OAK = ['#2e2216', '#4a3622', '#6a5034', '#8a6c48'];
const CHALK = '#d8d4ca';
const SOOT = ['#0c0a0a', '#1a1716', '#2a2624', '#3c3634'];
const SOFT = ['#9a968e', '#b2aea6', '#c8c4bb', '#dedad2'];
const DARK = '#0a0808';
const BRASS = ['#5a4420', '#8a6a30', '#c49a4a', '#e8c878'];
const WOOL = ['#8a8478', '#b8b2a4', '#e4e0d4'];
const PAPER = ['#8a8070', '#b8ae98', '#ddd4bc'];

// A shaded oval: lit from the top left.
function ell(g, cx, cy, rx, ry, base, hi = null, lo = null) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const n = (x - cx) / rx;
      const m = (y - cy) / ry;
      if (n * n + m * m > 1) continue;
      const v = -0.6 * n - 0.8 * m;
      g.set(x, y, hi && v > 0.5 ? hi : lo && v < -0.45 ? lo : base);
    }
  }
}

// =====================================================================
// THE CIDER CELLAR
// =====================================================================

// The stair going down into the dark, between two stone cheeks (flat; the door is on it).
function pressStair() {
  const g = new Grid(16, 16);
  g.rect(0, 0, 16, 16, STONE[1]);
  g.rect(3, 0, 10, 16, DARK);
  // The steps: each a little lower and darker than the last.
  const tones = [STONE[3], STONE[2], STONE[1], SOOT[3], SOOT[2]];
  for (let i = 0; i < 5; i++) {
    g.rect(3, i * 3, 10, 2, tones[i]);
    g.rect(3, i * 3, 10, 1, i < 2 ? STONE[4] : tones[i]);
  }
  // The cheeks, worn round on top, ash lying along them.
  g.rect(0, 0, 3, 16, STONE[2]);
  g.rect(13, 0, 3, 16, STONE[2]);
  g.rect(0, 0, 3, 1, ASH[3]);
  g.rect(13, 0, 3, 1, ASH[3]);
  for (let y = 2; y < 16; y += 4) { g.set(1, y, STONE[3]); g.set(14, y + 1, STONE[3]); }
  g.rect(3, 14, 10, 2, DARK);
  return g.rows();
}

// The soft ash dug out of the stair-head: the top step showing, the spoil thrown to both sides (flat).
function pressMoundDug() {
  const g = new Grid(18, 12);
  g.rect(4, 2, 10, 10, DARK);
  g.rect(4, 3, 10, 2, STONE[3]);
  g.rect(4, 3, 10, 1, STONE[4]);
  g.rect(4, 7, 10, 2, STONE[2]);
  g.rect(4, 11, 10, 1, SOOT[3]);
  // Spoil: ash flung either side, a scuffed lip at the top.
  for (let x = 0; x < 5; x++) { const t = 5 + Math.round(roll(x + 3) * 3); g.rect(x, t, 1, 12 - t, SOFT[1]); g.set(x, t, SOFT[3]); }
  for (let x = 13; x < 18; x++) { const t = 4 + Math.round(roll(x + 8) * 3); g.rect(x, t, 1, 12 - t, SOFT[1]); g.set(x, t, SOFT[3]); }
  g.rect(3, 1, 12, 1, SOFT[2]);
  g.set(6, 0, SOFT[3]); g.set(11, 0, SOFT[2]);
  return g.rows();
}

// The cider-mill stone: a great round stone on its edge, half sunk in the ash, a square hole through it.
function millStone() {
  const g = new Grid(22, 20);
  ell(g, 11, 10, 9, 9, STONE[2], STONE[3], STONE[1]);
  ell(g, 11, 10, 7, 7, STONE[2], STONE[3], STONE[1]);
  // Grooves cut in its face, worn.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    g.line(11 + Math.cos(a) * 3, 10 + Math.sin(a) * 3, 11 + Math.cos(a) * 8, 10 + Math.sin(a) * 8, STONE[1]);
  }
  g.rect(9, 8, 4, 4, DARK);
  g.rect(9, 8, 4, 1, SOOT[2]);
  // Sunk in the ash to a third of its height.
  for (let x = 0; x < 22; x++) {
    const t = 14 + Math.round(Math.sin(x * 0.5) * 1 + roll(x + 21));
    g.rect(x, t, 1, 20 - t, SOFT[1]);
    g.set(x, t, SOFT[3]);
  }
  g.outline(OUT);
  return g.rows();
}

// The screw press: two great posts and a beam, the oak screw down the middle, the cage of slats and
// the stone bed it pressed into. Three tiles wide.
function ciderPress() {
  const g = new Grid(46, 44);
  // The bed: a round stone trough with a lip and a spout.
  ell(g, 23, 37, 20, 6, STONE[2], STONE[3], STONE[1]);
  ell(g, 23, 36, 17, 4, STONE[1]);
  g.rect(41, 36, 5, 2, STONE[2]);
  g.set(45, 38, STONE[1]);
  // The cage of slats round the cheese, iron hoops.
  for (let x = 11; x <= 35; x += 3) g.rect(x, 22, 2, 14, x % 2 ? OAK[2] : OAK[1]);
  g.rect(10, 23, 27, 1, IRON[2]);
  g.rect(10, 31, 27, 1, IRON[2]);
  g.rect(12, 21, 23, 2, OAK[3]);
  // The posts and the beam.
  g.rect(3, 2, 5, 36, OAK[1]); g.rect(3, 2, 1, 36, OAK[3]);
  g.rect(38, 2, 5, 36, OAK[1]); g.rect(38, 2, 1, 36, OAK[3]);
  g.rect(1, 2, 44, 6, OAK[2]); g.rect(1, 2, 44, 1, OAK[3]); g.rect(1, 7, 44, 1, OAK[0]);
  // Pegs through the beam.
  g.rect(5, 4, 1, 2, OAK[0]); g.rect(40, 4, 1, 2, OAK[0]);
  // The screw: a thick oak thread, then the turning bar through its head.
  for (let y = 8; y < 20; y++) {
    g.rect(20, y, 6, 1, OAK[2]);
    if (y % 3 === 0) { g.rect(19, y, 8, 1, OAK[3]); g.set(26, y, OAK[0]); }
  }
  g.rect(18, 18, 10, 3, OAK[1]);
  g.rect(8, 18, 30, 2, OAK[2]); g.rect(8, 18, 30, 1, OAK[3]);
  // Old stain down the slats, dark as tea.
  g.rect(14, 30, 2, 6, '#3a2414'); g.rect(29, 28, 2, 8, '#3a2414');
  g.outline(OUT);
  return g.rows();
}

// A cradle of barrels lying on their sides, ends to you: three below, two on top. Three tiles wide.
function barrelRack() {
  const g = new Grid(46, 30);
  g.rect(0, 26, 46, 4, OAK[1]); g.rect(0, 26, 46, 1, OAK[3]);
  const end = (cx, cy) => {
    ell(g, cx, cy, 7, 7, OAK[2], OAK[3], OAK[1]);
    ell(g, cx, cy, 6, 6, OAK[1]);
    ell(g, cx, cy, 5, 5, OAK[2]);
    for (let x = cx - 5; x <= cx + 5; x += 3) g.rect(x, cy - 4, 1, 9, OAK[1]);
    g.rect(cx - 1, cy + 2, 2, 2, IRON[1]);
    // Hoops.
    for (let a = 0; a < 24; a++) { const t = (a / 24) * Math.PI * 2; g.set(cx + Math.cos(t) * 7, cy + Math.sin(t) * 7, IRON[2]); }
  };
  end(8, 19); end(23, 19); end(38, 19);
  end(15, 8); end(31, 8);
  // Chalk on one: a number.
  g.rect(21, 17, 1, 3, CHALK); g.rect(24, 17, 2, 1, CHALK); g.rect(25, 18, 1, 2, CHALK);
  g.outline(OUT);
  return g.rows();
}

// The harvest barrel, standing on its end, the tap still in, chalk on its belly.
function harvestBarrel() {
  const g = new Grid(18, 22);
  g.rect(3, 4, 12, 17, OAK[2]);
  g.rect(2, 7, 14, 11, OAK[2]);
  for (let x = 3; x < 15; x += 3) g.rect(x, 4, 1, 17, OAK[1]);
  g.rect(2, 6, 14, 1, IRON[2]); g.rect(2, 18, 14, 1, IRON[2]);
  ell(g, 9, 4, 6, 2, OAK[3]);
  ell(g, 9, 4, 4, 1, OAK[2]);
  // The tap.
  g.rect(0, 14, 3, 2, BRASS[2]); g.set(0, 16, BRASS[1]);
  // Chalk: a wobbly ring and a line, as if words.
  g.rect(5, 10, 8, 1, CHALK); g.rect(5, 13, 6, 1, CHALK); g.set(12, 13, CHALK);
  g.outline(OUT);
  return g.rows();
}

// A slate on the wall, chalked in fives, row on row (two tiles wide).
function tallySlate() {
  const g = new Grid(30, 22);
  g.rect(1, 1, 28, 18, OAK[1]);
  g.rect(2, 2, 26, 16, '#2a2c30');
  for (let row = 0; row < 4; row++) {
    const y = 4 + row * 4;
    const count = row === 3 ? 2 : 4;
    for (let k = 0; k < count; k++) {
      const x = 4 + k * 6;
      for (let i = 0; i < 4; i++) g.rect(x + i, y, 1, 3, CHALK);
      g.line(x - 1, y + 2, x + 4, y, CHALK);
    }
  }
  // The last mark, bigger, ringed.
  g.oval(22, 17, 3, 1, CHALK);
  g.rect(14, 20, 2, 2, IRON[2]);
  g.outline(OUT);
  return g.rows();
}

// The pruning rack: shears, a saw, a ladder hook, and (until it's taken) the billhook.
function hookRack(bare) {
  const g = new Grid(32, 24);
  g.rect(1, 2, 30, 3, OAK[1]); g.rect(1, 2, 30, 1, OAK[3]);
  // Shears.
  g.line(5, 5, 3, 18, IRON[3]); g.line(7, 5, 9, 18, IRON[3]); g.rect(4, 5, 4, 2, OAK[2]);
  // A pruning saw.
  g.rect(12, 5, 2, 4, OAK[2]); g.rect(12, 9, 3, 10, IRON[2]);
  for (let y = 10; y < 19; y += 2) g.set(15, y, IRON[1]);
  if (!bare) {
    // The billhook: a short haft and a broad hooked blade, kept bright.
    g.rect(21, 5, 2, 7, OAK[2]); g.rect(21, 5, 1, 7, OAK[3]);
    g.rect(20, 12, 4, 6, IRON[3]);
    g.rect(24, 15, 2, 4, IRON[3]);
    g.rect(25, 13, 2, 3, IRON[3]);
    g.rect(20, 12, 1, 6, '#c8c4bc');
    g.set(26, 13, '#e8e4dc');
  } else {
    // Where it hung, a clean shape in the dust.
    g.rect(21, 6, 2, 1, SOFT[0]);
    g.set(20, 17, SOFT[0]); g.set(25, 18, SOFT[0]);
  }
  for (const x of [5, 13, 22]) g.rect(x, 3, 1, 2, IRON[0]);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE SWEEP'S HOUSE
// =====================================================================

// The wall of chimney brushes: every size there is, fanned out on their rods like a tail. Three wide.
function brushFan() {
  const g = new Grid(46, 40);
  const hubX = 23;
  const hubY = 38;
  const brushes = [
    [-1.0, 30, 5], [-0.72, 33, 6], [-0.45, 35, 7], [-0.18, 36, 8], [0.1, 36, 8], [0.38, 35, 7], [0.65, 33, 6], [0.92, 30, 5],
    [-0.86, 20, 3], [-0.3, 23, 4], [0.24, 23, 4], [0.78, 20, 3],
  ];
  for (const [ang, len, r] of brushes) {
    const ex = hubX + Math.sin(ang) * len;
    const ey = hubY - Math.cos(ang) * len;
    g.line(hubX, hubY, ex, ey, OAK[2]);
  }
  for (const [ang, len, r] of brushes) {
    const ex = Math.round(hubX + Math.sin(ang) * len);
    const ey = Math.round(hubY - Math.cos(ang) * len);
    ell(g, ex, ey, r, r, SOOT[2], SOOT[3], SOOT[0]);
    // Bristles standing out round the edge.
    for (let a = 0; a < 16; a++) {
      const t = (a / 16) * Math.PI * 2;
      g.set(ex + Math.cos(t) * (r + 1), ey + Math.sin(t) * (r + 1), SOOT[1]);
    }
    g.set(ex, ey, OAK[1]);
  }
  g.rect(hubX - 3, hubY - 2, 7, 2, IRON[2]);
  g.outline(OUT);
  return g.rows();
}

// The fireplace, and the soot that came down the chimney the day the sky did, in a cone on the hearth.
function sootCone() {
  const g = new Grid(34, 36);
  // The brick breast and its arch.
  g.rect(0, 0, 34, 36, BRICK[1]);
  for (let y = 1; y < 36; y += 4) for (let x = (y % 8 === 1 ? 0 : 3); x < 34; x += 6) g.rect(x, y, 5, 3, BRICK[(x + y) % 3 === 0 ? 2 : 1]);
  g.rect(5, 12, 24, 24, DARK);
  ell(g, 17, 12, 12, 5, DARK);
  g.rect(3, 10, 28, 2, STONE[3]);
  g.rect(3, 10, 28, 1, STONE[4]);
  // The cone of soot, nearly to the mantel, spilling out over the hearthstone.
  for (let x = 2; x < 32; x++) {
    const d = Math.abs(x - 17) / 15;
    const top = Math.round(15 + 18 * d + roll(x + 40) * 1.2);
    g.rect(x, top, 1, 36 - top, SOOT[2]);
    g.set(x, top, SOOT[3]);
    if (x > 19) g.rect(x, top + 1, 1, 35 - top, SOOT[1]);
  }
  g.rect(0, 34, 34, 2, STONE[2]);
  g.outline(OUT);
  return g.rows();
}

// The brush-brolly on two pegs: a sweep's brush on a long cane, its bristles opened round like an
// umbrella, and a note pinned under it. Bare: the pegs, and a clean stripe on the wall.
function brollyPeg(bare) {
  const g = new Grid(20, 34);
  g.rect(3, 6, 2, 2, OAK[1]); g.rect(15, 6, 2, 2, OAK[1]);
  if (!bare) {
    // The cane across the pegs, the brush head at the right end, opened out.
    g.rect(1, 5, 15, 1, OAK[3]); g.rect(1, 6, 15, 1, OAK[2]);
    ell(g, 15, 13, 5, 8, SOOT[2], SOOT[3], SOOT[0]);
    for (let y = 5; y <= 21; y += 2) { g.set(9, y, SOOT[1]); g.set(19, y + 1, SOOT[1]); }
    g.rect(14, 5, 2, 17, BRASS[2]);
    g.set(14, 21, BRASS[3]);
    // The note.
    g.rect(3, 18, 8, 9, PAPER[2]); g.rect(3, 18, 8, 1, PAPER[1]);
    g.rect(4, 20, 6, 1, SOOT[2]); g.rect(4, 22, 5, 1, SOOT[2]); g.rect(4, 24, 3, 1, SOOT[2]);
    g.set(6, 17, IRON[3]);
  } else {
    g.rect(1, 5, 15, 2, '#5a4a40');
    g.set(6, 17, IRON[3]);
  }
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE GOAT'S LARDER
// =====================================================================

// The knight's lance, propped on the rock: very long, its pennon gone to a red rag, a tag tied on.
function lance() {
  const g = new Grid(16, 50);
  g.line(10, 1, 6, 47, OAK[2]);
  g.line(11, 1, 7, 47, OAK[3]);
  // The point.
  g.rect(9, 0, 3, 5, IRON[3]); g.set(10, 0, '#e8e4dc');
  // The vamplate: a cone of iron to guard the hand.
  g.poly([[4, 34], [12, 34], [10, 40], [6, 40]], IRON[2]);
  g.rect(4, 34, 9, 1, IRON[3]);
  // The pennon, a rag now.
  g.poly([[11, 6], [15, 8], [11, 12]], RAG[1]);
  g.set(14, 8, RAG[2]);
  // The tag.
  g.rect(2, 22, 5, 4, PAPER[2]); g.line(6, 22, 9, 21, PAPER[1]);
  g.rect(3, 23, 3, 1, SOOT[2]);
  g.outline(OUT);
  return g.rows();
}

// Little flat things on the floor of the larder.
function spoon() {
  const g = new Grid(16, 16);
  g.line(2, 13, 11, 4, '#8a8a8a');
  g.line(2, 12, 11, 3, '#b8b8b4');
  ell(g, 12, 3, 2, 2, '#9a9a96', '#d0d0cc');
  g.outline(OUT);
  return g.rows();
}
function chewedPage() {
  const g = new Grid(16, 16);
  g.poly([[2, 4], [13, 3], [14, 12], [9, 13], [7, 11], [5, 13], [2, 12]], PAPER[2]);
  for (let y = 5; y < 11; y += 2) g.rect(4, y, 8, 1, PAPER[0]);
  g.set(9, 12, PAPER[1]); g.set(6, 12, PAPER[1]);
  g.outline(OUT);
  return g.rows();
}
function oneSock() {
  const g = new Grid(16, 16);
  g.rect(4, 2, 5, 8, '#5a6a8a');
  g.rect(4, 10, 9, 4, '#5a6a8a');
  g.rect(4, 2, 5, 2, WOOL[2]);
  g.rect(10, 10, 3, 4, '#3a4a6a');
  g.set(6, 6, '#7a8aaa'); g.set(7, 11, '#7a8aaa');
  g.outline(OUT);
  return g.rows();
}
function tassel() {
  const g = new Grid(16, 16);
  g.rect(7, 3, 2, 3, BRASS[2]);
  for (let x = 5; x <= 10; x++) g.rect(x, 6, 1, 7 + (x % 2), x % 2 ? '#7a3a5a' : '#9a4a6a');
  g.outline(OUT);
  return g.rows();
}
function whitePebble() {
  const g = new Grid(16, 16);
  ell(g, 8, 10, 4, 3, '#d8d6d0', '#f4f2ec', '#a8a69e');
  g.outline(OUT);
  return g.rows();
}

// White goat hair caught on a snag of rock (on the face by the cleft).
function goatTuft() {
  const g = new Grid(12, 10);
  g.rect(2, 4, 3, 2, STONE[2]);
  g.line(4, 4, 10, 2, WOOL[2]);
  g.line(4, 5, 11, 5, WOOL[1]);
  g.line(4, 5, 9, 8, WOOL[2]);
  g.set(10, 3, WOOL[1]);
  return g.rows();
}

export const SX_PROP_SPRITES = {
  sx_press_stair: pressStair(),
  sx_press_mound_dug: pressMoundDug(),
  sx_mill_stone: millStone(),
  sx_cider_press: ciderPress(),
  sx_barrel_rack: barrelRack(),
  sx_harvest_barrel: harvestBarrel(),
  sx_tally_slate: tallySlate(),
  sx_hook_rack: hookRack(false),
  sx_hook_rack_bare: hookRack(true),
  sx_brush_fan: brushFan(),
  sx_soot_cone: sootCone(),
  sx_brolly_peg: brollyPeg(false),
  sx_brolly_peg_bare: brollyPeg(true),
  sx_lance: lance(),
  sx_long_spoon: spoon(),
  sx_chewed_page: chewedPage(),
  sx_one_sock: oneSock(),
  sx_tassel: tassel(),
  sx_white_pebble: whitePebble(),
  sx_goat_tuft: goatTuft(),
};

// How many tiles wide the big ones stand.
export const SX_FOOTPRINTS = {
  sx_cider_press: 3, sx_barrel_rack: 3, sx_tally_slate: 2, sx_hook_rack: 2, sx_hook_rack_bare: 2,
  sx_brush_fan: 3, sx_soot_cone: 2,
};
