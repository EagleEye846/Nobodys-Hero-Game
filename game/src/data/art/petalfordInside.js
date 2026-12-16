// Props for the INSIDES of Chapter 7's PETALFORD (area 2): the umbrella-makers' workshop (paper umbrellas open
// and drying, bamboo, paper, paste), the general store (shelves, a stand of blades and bows, coats on pegs, the
// crates of welcome lanterns nobody has lit), the sweet shop (trays, jars, a stack of steamers), the inn (the
// clay stove, low tables and cushions, bedding, the screen, the stair, the picture of the badger kettle) and
// the dojo hall (the course dummy with Sorrel's red cord on it, the best-run board, a barrel of broken practice
// swords, a water jar); and the small things the dojo's training montages need (a bud opening on a branch, a
// sapling on its stake at four heights, a stone post, a very surprised bird, a bending limb, a burst of
// petals). Drawn with ashProps.js's painter like petalfordProps.js, 16 pixels to a tile, standing on the
// bottom edge and centred over the footprint. Every id starts `pfi_`. (draft, 7 Dec 2026)
//
// Placing them (the footprints are in PFI_FOOTPRINTS):
// - Everything standing is solid. Cushions, mats and the paste pot's spill lie flat: `walkable: true, flat: true`.
// - Windows and the picture go on the wall's lower row (the row above the first floor row): they hang on it.
// - The umbrellas that hang are on a rail between two posts that stand on the floor. Lanterns are unlit.
// - The dummies are straw and wood only: no faces.

import { AR_PALETTE, Grid, roll } from './ashProps.js';
// (draft, 12 Dec 2026) The futons with someone in them are stamped from the real sprites.
import { PLAYER_PALETTE, PLAYER_SPRITES } from './player.js';
import { BRAMBLE_FRAMES, BRAMBLE_PALETTE } from './bramble.js';

export const PFI_PALETTE = AR_PALETTE;

const OUT = '#2a1e22';
const WOOD = ['#3e2a1e', '#5a3e2a', '#7a5638', '#9a7048', '#b88a5c'];
const PALEWOOD = ['#a8845a', '#c8a274', '#dcbc8e', '#ecd4aa'];
const STONE = ['#6e6862', '#8a847c', '#a8a298', '#c4beb4', '#dcd6cc'];
const RED = ['#7a1c18', '#a82a24', '#c8382e', '#e05a48', '#f08a70'];
const BLACK = ['#1e1a1c', '#2e2a2c', '#46403e'];
const GOLD = ['#8a6a2a', '#c8a050', '#f0d080'];
const PAPER = ['#d8ccb4', '#ece2cc', '#f8f2e4'];
const PETAL = ['#f9a9c6', '#ffc6da', '#ffe2ec', '#ee8db2'];
const BAMBOO = ['#6a7a34', '#8a9c44', '#b0c060', '#d0dc88'];
const STRAW = ['#8a6a30', '#b08c44', '#d0ac5c', '#e8cc80', '#f4e0a8'];
const ROPE = ['#a8884a', '#d0b070', '#ecd498'];
const INDIGO = ['#24305a', '#33427a', '#46589a', '#6a7cb8'];
const GREEN = ['#3e6a3a', '#5a8a4a', '#7aa85a', '#a0c878'];
const CLAY = ['#6a4a3a', '#8a6248', '#a87a58', '#c4966e'];
const IRON = ['#26262c', '#3a3a44', '#565662', '#7c7c8a'];
// Umbrella papers: [dark, mid, light].
const BROLLY = {
  red: ['#a82a24', '#d8452e', '#f0704e'],
  blue: ['#33427a', '#46589a', '#7a8cc8'],
  plain: ['#c8b890', '#e6d8b4', '#f6eed4'],
  green: ['#4a7a4a', '#6aa060', '#98c480'],
  plum: ['#6a3458', '#985a80', '#c088a8'],
  pink: ['#d8709a', '#f9a9c6', '#ffd6e4'],
};

// A paper umbrella open, seen a little from above and tilted on its rim on the floor (or hung by its handle):
// a round canopy of pleats from a hub, a dark rim band, the handle sticking out.
function wagasa(g, cx, cy, r, kind, { tilt = 0, handle = true } = {}) {
  const [lo, mid, hi] = BROLLY[kind];
  const ry = Math.round(r * 0.62);
  g.oval(cx, cy, r, ry, lo);
  g.oval(cx, cy - 1, r - 1, ry - 1, mid);
  // Pleats from the hub: light and dark spokes.
  const hx = cx + tilt;
  const hy = cy - 1;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const ex = cx + Math.cos(a) * (r - 1);
    const ey = cy - 1 + Math.sin(a) * (ry - 1);
    g.line(hx, hy, ex, ey, i % 2 ? hi : lo);
  }
  // A ring painted round it, and the hub.
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    g.set(cx + Math.cos(a) * (r * 0.62) + tilt * 0.4, cy - 1 + Math.sin(a) * (ry * 0.62), i % 3 ? hi : mid);
  }
  g.rect(hx - 1, hy - 1, 2, 2, BLACK[1]);
  g.set(hx - 1, hy - 1, GOLD[1]);
  if (handle) {
    g.line(hx + 1, hy + 1, cx + r - 2, cy + ry + 3, BAMBOO[1]);
    g.line(hx + 2, hy + 1, cx + r - 1, cy + ry + 3, BAMBOO[0]);
  }
}
// One open umbrella set on the floor to dry, on its rim and handle.
function umbrellaOpen(kind, tilt = 0) {
  const g = new Grid(26, 22);
  wagasa(g, 12, 10, 11, kind, { tilt });
  g.outline(OUT);
  return g.rows();
}
// A closed paper umbrella hanging point down: a long narrow cone of folded paper, a band, the handle up.
function closedBrolly(g, x, y0, len, kind) {
  const [lo, mid, hi] = BROLLY[kind];
  for (let j = 0; j < len; j++) {
    const w = j < len - 4 ? 3 : j < len - 2 ? 2 : 1;
    const xx = x - Math.floor(w / 2);
    g.rect(xx, y0 + j, w, 1, mid);
    g.set(xx, y0 + j, hi);
    if (w > 2) g.set(xx + w - 1, y0 + j, lo);
  }
  g.rect(x - 1, y0 + 3, 3, 1, BLACK[1]);
  g.rect(x, y0 - 4, 1, 4, BAMBOO[1]);
}
// A rail on two posts, six closed umbrellas hanging from it by their handles.
function hangingRail() {
  const g = new Grid(48, 40);
  for (const x of [1, 44]) { g.rect(x, 2, 3, 37, WOOD[2]); g.rect(x, 2, 1, 37, WOOD[3]); g.rect(x - 1, 37, 5, 2, WOOD[1]); }
  g.rect(0, 3, 48, 2, WOOD[1]); g.rect(0, 3, 48, 1, WOOD[3]);
  const kinds = ['red', 'plain', 'blue', 'pink', 'green', 'plum'];
  kinds.forEach((k, i) => closedBrolly(g, 8 + i * 6, 9, 22 + (i % 2) * 3, k));
  g.outline(OUT);
  return g.rows();
}
// A bundle of green bamboo poles leaning in a corner, tied twice.
function bambooBundle() {
  const g = new Grid(16, 44);
  for (let i = 0; i < 5; i++) {
    const x = 3 + i * 2;
    const top = 2 + ((i * 5) % 7);
    g.rect(x, top, 2, 42 - top, BAMBOO[1 + (i % 2)]);
    g.rect(x, top, 1, 42 - top, BAMBOO[3]);
    for (let y = top + 5 + i; y < 42; y += 8) g.rect(x, y, 2, 1, BAMBOO[0]);
  }
  g.rect(2, 16, 12, 2, ROPE[1]); g.rect(2, 16, 12, 1, ROPE[2]);
  g.rect(2, 32, 12, 2, ROPE[1]); g.rect(2, 32, 12, 1, ROPE[2]);
  g.rect(2, 42, 12, 2, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}
// Shelves of paper: rolls end-on in pigeonholes, sheets stacked flat, pots of paste and oil on top.
function paperShelf() {
  const g = new Grid(32, 38);
  g.rect(0, 6, 32, 32, WOOD[1]);
  g.rect(0, 6, 32, 1, WOOD[3]);
  for (let r = 0; r < 3; r++) {
    const y = 8 + r * 10;
    g.rect(2, y, 28, 8, WOOD[0]);
    if (r < 2) {
      for (let x = 3; x < 29; x += 5) {
        const c = [PAPER[2], BROLLY.pink[1], PAPER[1], BROLLY.blue[2], PAPER[2], BROLLY.red[2]][((x + r * 2) / 5 | 0) % 6];
        g.oval(x + 2, y + 4, 2, 3, c); g.set(x + 2, y + 4, WOOD[1]);
      }
    } else {
      for (let k = 0; k < 6; k++) g.rect(3 + (k % 2), y + 7 - k, 12 - (k % 2), 1, k % 2 ? PAPER[2] : PAPER[0]);
      for (let k = 0; k < 4; k++) g.rect(18, y + 7 - k, 11, 1, k % 2 ? BROLLY.pink[2] : BROLLY.pink[1]);
    }
  }
  // On top: a paste pot with a brush in it, an oil jar.
  g.rect(4, 1, 7, 5, CLAY[2]); g.rect(4, 1, 7, 1, CLAY[3]); g.line(8, 2, 12, -2, WOOD[3]); g.rect(11, 0, 2, 2, BLACK[1]);
  g.oval(22, 3, 3, 3, INDIGO[1]); g.rect(21, 0, 3, 1, INDIGO[2]); g.set(21, 2, INDIGO[3]);
  g.outline(OUT);
  return g.rows();
}
// The workbench: a low bench with an umbrella's bare frame on it (ribs spread like a wheel), a knife, shavings.
function workbench() {
  const g = new Grid(32, 26);
  g.rect(1, 14, 30, 4, PALEWOOD[1]); g.rect(1, 14, 30, 1, PALEWOOD[3]); g.rect(1, 17, 30, 1, PALEWOOD[0]);
  for (const x of [3, 26]) { g.rect(x, 18, 3, 8, WOOD[2]); g.rect(x, 18, 1, 8, WOOD[3]); }
  g.rect(6, 22, 20, 1, WOOD[1]);
  // The frame: a hub and bare bamboo ribs.
  const cx = 12;
  const cy = 9;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.line(cx, cy, cx + Math.cos(a) * 9, cy + Math.sin(a) * 5, i % 2 ? BAMBOO[3] : BAMBOO[2]);
  }
  g.rect(cx - 1, cy - 1, 2, 2, WOOD[0]);
  // Half of it papered already.
  for (let i = 0; i < 20; i++) {
    const a = Math.PI + (i / 20) * Math.PI * 0.8;
    g.line(cx + Math.cos(a) * 3, cy + Math.sin(a) * 2, cx + Math.cos(a) * 9, cy + Math.sin(a) * 5, i % 3 ? BROLLY.plain[2] : BROLLY.plain[1]);
  }
  // A knife, a few curls of shaving, a pot.
  g.rect(23, 12, 5, 1, IRON[3]); g.rect(27, 12, 3, 1, WOOD[1]);
  g.set(22, 13, BAMBOO[3]); g.set(25, 10, BAMBOO[3]); g.set(20, 12, BAMBOO[2]);
  g.rect(26, 7, 4, 4, CLAY[2]); g.rect(26, 7, 4, 1, PAPER[2]);
  g.outline(OUT);
  return g.rows();
}
// A paste pot on the floor with its brush across it.
function pastePot() {
  const g = new Grid(12, 10);
  g.rect(2, 3, 8, 6, CLAY[2]); g.rect(2, 3, 8, 1, CLAY[3]); g.rect(3, 4, 6, 1, PAPER[2]); g.rect(2, 8, 8, 1, CLAY[0]);
  g.line(1, 2, 10, 5, WOOD[3]); g.rect(0, 1, 2, 2, BLACK[1]);
  g.outline(OUT);
  return g.rows();
}

// A low shop counter of pale wood, one tile; side by side they make a long one.
function counter() {
  const g = new Grid(16, 16);
  g.rect(0, 2, 16, 14, WOOD[2]);
  g.rect(0, 2, 16, 3, PALEWOOD[2]); g.rect(0, 2, 16, 1, PALEWOOD[3]); g.rect(0, 5, 16, 1, WOOD[1]);
  for (let x = 3; x < 16; x += 5) g.rect(x, 6, 1, 10, WOOD[1]);
  g.rect(0, 15, 16, 1, WOOD[0]);
  return g.rows();
}
// The same with something on it.
function counterWith(what) {
  const g = new Grid(16, 22);
  const base = new Grid(16, 16);
  base.rect(0, 2, 16, 14, WOOD[2]);
  base.rect(0, 2, 16, 3, PALEWOOD[2]); base.rect(0, 2, 16, 1, PALEWOOD[3]); base.rect(0, 5, 16, 1, WOOD[1]);
  for (let x = 3; x < 16; x += 5) base.rect(x, 6, 1, 10, WOOD[1]);
  base.rect(0, 15, 16, 1, WOOD[0]);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) g.set(x, y + 6, base.get(x, y));
  if (what === 'dango') {
    // A tray of dango sticks: pink, white, green.
    g.rect(1, 6, 14, 2, BLACK[1]); g.rect(1, 6, 14, 1, RED[1]);
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 3;
      g.rect(x, 1, 2, 2, PETAL[0]); g.rect(x, 3, 2, 2, '#fbfaf6'); g.rect(x, 5, 2, 2, GREEN[3]);
      g.set(x, 1, PETAL[2]);
    }
  } else if (what === 'jars') {
    // Three glass jars of sweets with wooden lids.
    for (const [x, c] of [[1, RED[3]], [6, GOLD[2]], [11, PETAL[0]]]) {
      g.rect(x, 2, 4, 6, '#d8ecf0'); g.rect(x + 1, 4, 2, 3, c); g.set(x + 1, 3, c); g.rect(x, 1, 4, 1, WOOD[2]); g.set(x, 2, '#ffffff');
    }
  } else if (what === 'bells') {
    // A little frame of wind bells and a fan stood open.
    g.rect(1, 0, 8, 1, WOOD[2]); g.rect(1, 0, 1, 8, WOOD[2]); g.rect(8, 0, 1, 8, WOOD[2]);
    for (const x of [3, 6]) { g.rect(x, 1, 1, 1, ROPE[0]); g.rect(x - 1, 2, 3, 2, '#bfe4f0'); g.set(x - 1, 2, '#ffffff'); g.rect(x, 4, 1, 3, PAPER[2]); }
    g.poly([[10, 7], [15, 7], [15, 2], [12, 1]], PAPER[2]); g.line(10, 7, 15, 2, RED[2]); g.line(10, 7, 13, 1, RED[2]); g.set(10, 7, WOOD[0]);
  } else if (what === 'teapot') {
    g.oval(6, 5, 4, 3, IRON[1]); g.rect(5, 1, 3, 1, IRON[2]); g.line(10, 4, 13, 2, IRON[1]); g.set(4, 4, IRON[3]);
    g.rect(12, 5, 3, 3, PAPER[2]); g.rect(12, 5, 3, 1, GREEN[2]);
  }
  g.outline(OUT);
  return g.rows();
}
// Shop shelves, two tiles: jars, boxes, bolts of cloth, a coil of rope, straw sandals hung on a peg.
function goodsShelf(kind = 'goods') {
  const g = new Grid(32, 40);
  g.rect(0, 2, 32, 38, WOOD[1]); g.rect(0, 2, 32, 1, WOOD[3]);
  g.rect(0, 2, 2, 38, WOOD[2]); g.rect(30, 2, 2, 38, WOOD[2]);
  for (let r = 0; r < 3; r++) {
    const y = 5 + r * 12;
    g.rect(2, y, 28, 10, WOOD[0]);
    g.rect(2, y + 10, 28, 1, WOOD[3]);
    if (kind === 'sweets') {
      if (r === 0) for (const [x, c] of [[4, RED[3]], [10, GOLD[2]], [16, PETAL[0]], [22, GREEN[3]]]) { g.rect(x, y + 3, 5, 7, '#d8ecf0'); g.rect(x + 1, y + 5, 3, 4, c); g.rect(x, y + 2, 5, 1, WOOD[3]); g.set(x, y + 3, '#ffffff'); }
      if (r === 1) for (let x = 4; x < 27; x += 8) { g.rect(x, y + 5, 7, 5, PALEWOOD[2]); g.rect(x, y + 5, 7, 1, PALEWOOD[3]); g.rect(x + 1, y + 3, 5, 2, [PETAL[1], '#fbfaf6', GREEN[3]][(x >> 3) % 3]); }
      if (r === 2) { for (let x = 4; x < 16; x += 4) { g.oval(x + 1, y + 7, 2, 2, '#f2e6d0'); g.set(x + 1, y + 6, RED[3]); } g.rect(18, y + 3, 9, 7, RED[1]); g.rect(18, y + 3, 9, 1, RED[3]); g.rect(21, y + 5, 3, 3, GOLD[1]); }
    } else {
      if (r === 0) { for (const [x, c] of [[4, INDIGO[1]], [9, CLAY[2]], [14, INDIGO[2]]]) { g.oval(x + 2, y + 6, 2, 3, c); g.rect(x + 1, y + 2, 3, 1, c); g.set(x + 1, y + 5, PAPER[2]); } g.rect(20, y + 4, 8, 6, PALEWOOD[1]); g.rect(20, y + 4, 8, 1, PALEWOOD[3]); g.rect(23, y + 6, 2, 2, RED[2]); }
      if (r === 1) { for (const [x, c] of [[3, INDIGO[1]], [9, RED[2]], [15, GREEN[1]], [21, BROLLY.plum[1]]]) { g.rect(x, y + 4, 5, 6, c); g.rect(x, y + 4, 5, 1, PAPER[2]); g.rect(x + 1, y + 6, 3, 1, PAPER[1]); } }
      if (r === 2) { g.oval(8, y + 6, 4, 3, ROPE[1]); g.oval(8, y + 6, 2, 1, WOOD[0]); for (const x of [17, 23]) { g.rect(x, y + 3, 4, 7, STRAW[2]); g.rect(x, y + 3, 4, 1, STRAW[4]); g.line(x, y + 5, x + 3, y + 5, RED[2]); } }
    }
  }
  g.outline(OUT);
  return g.rows();
}
// A stand of what the store sells to heroes: a pike, a bow, a staff and two blades upright in a rack.
function armsStand() {
  const g = new Grid(32, 44);
  g.rect(1, 38, 30, 5, WOOD[1]); g.rect(1, 38, 30, 1, WOOD[3]);
  g.rect(1, 14, 3, 25, WOOD[2]); g.rect(28, 14, 3, 25, WOOD[2]);
  g.rect(0, 14, 32, 3, WOOD[1]); g.rect(0, 14, 32, 1, WOOD[3]); g.rect(1, 28, 30, 2, WOOD[1]);
  // A bamboo pike.
  g.rect(6, 4, 2, 34, BAMBOO[1]); g.rect(6, 4, 1, 34, BAMBOO[3]); for (let y = 10; y < 38; y += 7) g.rect(6, y, 2, 1, BAMBOO[0]);
  g.poly([[5, 4], [9, 4], [7, 0]], IRON[3]);
  // A bow.
  for (let i = 0; i <= 30; i++) { const k = i / 30; g.set(12 + Math.sin(k * Math.PI) * 5, 6 + i, i % 9 < 2 ? RED[1] : '#b06a4a'); g.set(13 + Math.sin(k * Math.PI) * 5, 6 + i, '#8a4a34'); }
  g.line(12, 6, 12, 36, PAPER[1]);
  // Two blades in dark scabbards.
  for (const x of [19, 23]) { g.line(x, 10, x + 1, 37, BLACK[1]); g.line(x + 1, 10, x + 2, 37, BLACK[0]); g.rect(x - 1, 14, 4, 1, GOLD[1]); g.rect(x, 7, 2, 7, INDIGO[1]); g.set(x, 8, INDIGO[3]); g.set(x, 11, INDIGO[3]); }
  // A willow staff.
  g.rect(27, 2, 2, 12, '#b8a070'); g.rect(27, 2, 1, 12, '#d8c090');
  g.outline(OUT);
  return g.rows();
}
// Coats on a row of pegs on a rail between two posts: an indigo work coat, a pink robe, a small rush cape.
function coatRail() {
  const g = new Grid(32, 38);
  for (const x of [0, 29]) { g.rect(x, 2, 3, 36, WOOD[2]); g.rect(x, 2, 1, 36, WOOD[3]); }
  g.rect(0, 3, 32, 2, WOOD[1]); g.rect(0, 3, 32, 1, WOOD[3]);
  // Indigo coat with white stitching.
  g.rect(4, 6, 9, 20, INDIGO[1]); g.rect(4, 6, 9, 1, INDIGO[2]); g.rect(2, 7, 2, 9, INDIGO[1]); g.rect(13, 7, 2, 9, INDIGO[1]);
  for (let y = 9; y < 25; y += 3) for (let x = 5 + (y % 2); x < 12; x += 2) g.set(x, y, PAPER[2]);
  g.rect(8, 6, 1, 20, INDIGO[0]);
  // Blossom robe.
  g.rect(16, 6, 8, 24, PETAL[1]); g.rect(16, 6, 8, 1, PETAL[2]); g.rect(15, 7, 1, 10, PETAL[1]); g.rect(24, 7, 1, 10, PETAL[1]);
  for (const [x, y] of [[18, 10], [21, 14], [17, 19], [22, 23], [19, 26]]) g.set(x, y, PETAL[3]);
  g.rect(16, 16, 8, 2, BROLLY.plum[1]);
  // A small rush cape.
  for (let y = 0; y < 12; y++) g.rect(26 - Math.floor(y / 3), 6 + y, 3 + Math.floor(y / 2), 1, y % 2 ? STRAW[2] : STRAW[3]);
  g.outline(OUT);
  return g.rows();
}
// Two crates stencilled with a lantern, paper lanterns packed in straw sticking out of the open one. Never lit.
function lanternCrates() {
  const g = new Grid(32, 30);
  g.rect(1, 12, 15, 17, PALEWOOD[1]); g.rect(1, 12, 15, 1, PALEWOOD[3]); g.rect(1, 20, 15, 1, PALEWOOD[0]);
  g.rect(16, 6, 15, 23, PALEWOOD[1]); g.rect(16, 6, 15, 1, PALEWOOD[3]); g.rect(16, 17, 15, 1, PALEWOOD[0]);
  for (const x of [1, 15, 16, 30]) g.rect(x, x < 16 ? 12 : 6, 1, 23, WOOD[2]);
  // The stencil.
  g.oval(8, 23, 2, 3, RED[1]); g.rect(7, 19, 3, 1, BLACK[1]); g.oval(23, 23, 2, 3, RED[1]); g.rect(22, 19, 3, 1, BLACK[1]);
  // The open crate: straw, and three round paper lanterns, dark.
  g.rect(17, 3, 13, 4, STRAW[2]);
  for (let x = 17; x < 30; x += 2) g.set(x, 2 + (x % 3), STRAW[4]);
  for (const x of [20, 26]) { g.oval(x, 1, 2, 3, PAPER[1]); g.rect(x - 1, -2, 3, 1, BLACK[1]); g.line(x - 2, 1, x + 2, 1, PAPER[0]); }
  g.outline(OUT);
  return g.rows();
}
// A stack of round bamboo steamers on a clay pot-stand, steam off the top (`t` moves the steam).
function steamers(t = 0) {
  const g = new Grid(20, 36);
  g.rect(3, 24, 14, 11, CLAY[1]); g.rect(3, 24, 14, 1, CLAY[3]); g.rect(7, 29, 6, 4, BLACK[0]); g.rect(8, 30, 4, 2, t % 2 ? '#f08a3a' : '#e0602a');
  for (let k = 0; k < 3; k++) {
    const y = 18 - k * 6;
    g.rect(2, y, 16, 6, PALEWOOD[1]); g.rect(2, y, 16, 1, PALEWOOD[3]); g.rect(2, y + 5, 16, 1, WOOD[2]);
    g.rect(2, y + 2, 16, 1, PALEWOOD[0]);
  }
  g.rect(3, 4, 14, 2, PALEWOOD[2]); g.rect(8, 3, 4, 1, WOOD[2]);
  g.outline(OUT);
  // Steam, after the outline so it stays soft.
  const puffs = [[6, 2], [11, 0], [14, 3], [9, -2]];
  puffs.forEach(([x, y], i) => { const yy = y - ((t + i) % 4); g.set(x + ((t + i) % 2), yy, '#f4f4f4'); g.set(x + 1, yy - 1, '#e0e0e4'); });
  return g.rows();
}
// A paper lattice window on the wall, blossom showing pink through the paper.
function window_() {
  const g = new Grid(16, 16);
  g.rect(1, 2, 14, 12, WOOD[1]);
  g.rect(2, 3, 12, 10, PAPER[2]);
  for (const [x, y] of [[4, 5], [9, 4], [11, 8], [5, 10], [8, 7]]) { g.rect(x, y, 2, 2, '#fbd8e4'); }
  for (let x = 5; x < 14; x += 4) g.rect(x, 3, 1, 10, WOOD[2]);
  g.rect(2, 7, 12, 1, WOOD[2]);
  g.rect(0, 14, 16, 1, WOOD[2]);
  return g.rows();
}
// A potted dwarf pine on a little stand.
function bonsai() {
  const g = new Grid(16, 24);
  g.rect(4, 19, 8, 4, WOOD[2]); g.rect(3, 18, 10, 1, WOOD[3]);
  g.rect(4, 13, 8, 5, INDIGO[1]); g.rect(4, 13, 8, 1, INDIGO[3]);
  g.line(8, 13, 6, 8, WOOD[1]); g.line(6, 8, 10, 5, WOOD[1]);
  g.oval(5, 7, 3, 2, GREEN[1]); g.oval(11, 4, 3, 2, GREEN[1]); g.oval(8, 2, 2, 1, GREEN[2]); g.set(4, 6, GREEN[3]); g.set(10, 3, GREEN[3]);
  g.outline(OUT);
  return g.rows();
}

// --- The inn ---
// The clay stove, two tiles: a plastered hearth with two fire holes, an iron rice pot with a wooden lid on one, a
// kettle on the other, a stack of split wood beside it (`t` flickers the fires).
function stove(t = 0) {
  const g = new Grid(32, 30);
  g.rect(1, 12, 30, 17, CLAY[2]); g.rect(1, 12, 30, 2, CLAY[3]); g.rect(1, 27, 30, 2, CLAY[0]);
  for (const x of [5, 19]) { g.rect(x, 19, 8, 8, BLACK[0]); g.oval(x + 4, 19, 4, 2, BLACK[0]); g.rect(x + 2, 23 - (t % 2), 4, 4 + (t % 2), '#e0602a'); g.rect(x + 3, 24, 2, 3, '#ffc050'); g.set(x + 3 + (t % 2), 22, '#ffb040'); }
  // The pot and its lid.
  g.oval(9, 9, 6, 4, IRON[1]); g.rect(3, 9, 12, 1, IRON[2]); g.rect(4, 5, 10, 2, PALEWOOD[1]); g.rect(4, 5, 10, 1, PALEWOOD[3]); g.rect(7, 3, 4, 2, WOOD[2]);
  // The kettle.
  g.oval(23, 8, 5, 4, IRON[1]); g.set(20, 6, IRON[3]); g.line(27, 7, 30, 4, IRON[1]);
  for (let i = 0; i <= 8; i++) g.set(19 + i, 3 - Math.round(Math.sin((i / 8) * Math.PI) * 3), IRON[2]);
  g.outline(OUT);
  g.set(30, 2 - (t % 3), '#f0f0f0'); g.set(31, 0 - (t % 3), '#e0e0e4');
  return g.rows();
}
// A low table, two tiles: a teapot, cups, a dish of dango.
function lowTable() {
  const g = new Grid(32, 16);
  g.rect(1, 5, 30, 4, WOOD[2]); g.rect(1, 5, 30, 1, WOOD[4]); g.rect(1, 8, 30, 1, WOOD[1]);
  for (const x of [3, 26]) g.rect(x, 9, 3, 6, WOOD[1]);
  g.oval(9, 3, 3, 2, IRON[1]); g.line(12, 3, 14, 1, IRON[1]); g.rect(8, 0, 2, 1, IRON[2]);
  for (const x of [16, 20]) { g.rect(x, 3, 2, 2, PAPER[2]); g.set(x, 3, GREEN[2]); }
  g.rect(24, 4, 6, 1, BLACK[1]); g.rect(25, 2, 1, 2, PETAL[0]); g.rect(27, 2, 1, 2, '#fbfaf6'); g.rect(29, 2, 1, 2, GREEN[3]);
  g.outline(OUT);
  return g.rows();
}
// A floor cushion, flat.
function cushion(c) {
  const g = new Grid(14, 9);
  g.rect(1, 1, 12, 7, c[1]); g.rect(1, 1, 12, 1, c[2]); g.rect(1, 7, 12, 1, c[0]);
  g.rect(6, 4, 2, 1, c[0]);
  for (const [x, y] of [[0, 0], [13, 0], [0, 8], [13, 8]]) g.set(x, y, GOLD[1]);
  g.outline(OUT);
  return g.rows();
}
// Bedding on the mats: a thick quilt folded back, a pillow at the top. One tile wide, nearly two long.
// (draft, 12 Dec 2026, redrawn) THE BEDDING: a thick mattress on the mats (its side showing along the foot and the
// right, in shade), a small rounded pillow, and a heavy quilt with its lining turned back at the top, petals on it,
// soft folds, lit from the top left. `who`: 'sleeping' (you, asleep: the futon's `_sleeping` look, see tuckIn in
// overworldScene.js), 'sitting' (you, sat bolt upright: `_sitting`), 'bramble' (Bramble flat out, the quilt kicked
// down, an arm flung off the side and a foot out of the end). The people are their own sprites (player.js,
// bramble.js), stamped on a pixel at a time, never redrawn.
const QUILT_LINING = ['#d8ccb4', '#ece2cc', '#f8f2e4'];
function stamp(g, rows, palette, x0, y0, { from = 0, to = rows.length, cols = null, swap = {} } = {}) {
  for (let r = from; r < to; r++) {
    const row = rows[r];
    const [c0, c1] = cols ?? [0, row.length];
    for (let c = c0; c < c1; c++) {
      const ch = swap[`${r},${c}`] ?? row[c];
      if (ch === '.' || !palette[ch]) continue;
      g.set(x0 + c - c0, y0 + r - from, palette[ch]);
    }
  }
}
function futon(c, who = null) {
  const g = new Grid(16, 32);
  // The mattress: its top, then its side along the foot (and a sliver down the right) in shade.
  g.rect(1, 1, 14, 28, PAPER[2]);
  g.rect(1, 1, 14, 1, '#ffffff');
  g.rect(14, 2, 1, 27, PAPER[1]);
  g.rect(1, 29, 14, 2, PAPER[0]); g.rect(1, 29, 14, 1, '#c8baa0');
  g.set(1, 1, null); g.set(14, 1, null);
  // The pillow: a small round bolster, lit on top, its shadow on the mattress under it.
  g.rect(4, 5, 8, 1, PAPER[0]);
  g.rect(4, 2, 8, 3, '#f0e6d2'); g.rect(5, 2, 6, 1, '#ffffff'); g.rect(4, 4, 8, 1, '#d8ccb4');
  g.set(4, 2, PAPER[2]); g.set(11, 2, PAPER[2]);
  // The quilt (its top edge lower when he's kicked it down, lower still with you sat up in it).
  const top = who === 'sitting' ? 16 : who === 'bramble' ? 17 : 11;
  const lumpy = who === 'sleeping' || who === 'sitting';
  for (let y = top; y < 30; y++) {
    for (let x = 0; x < 16; x++) {
      // It hangs a pixel past the mattress each side, rounded at the corners, and droops at the foot.
      const edge = x === 0 || x === 15;
      if (edge && (y === top || y > 27)) continue;
      if (y === 29 && (x < 2 || x > 13)) continue;
      // Light from the top left; a body under it raises a ridge down the middle.
      let k = 1;
      if (x <= 2 || y < top + 3) k = 2;
      if (x >= 12 || y >= 27) k = 0;
      if (lumpy && x >= 5 && x <= 10 && y > top + 3 && y < 25) k = x <= 7 ? 2 : 1;
      g.set(x, y, c[k]);
    }
  }
  // Soft folds: a couple of curved creases, darker.
  for (let x = 2; x < 13; x++) {
    const y1 = Math.round(top + 9 + Math.sin(x * 0.55) * 1.2);
    if (y1 < 28) g.set(x, y1, c[0]);
  }
  g.line(13, top + 4, 12, 26, c[0]);
  // Petals on it, scattered (fewer where it folds).
  for (const [x, y] of [[3, top + 5], [9, top + 4], [6, top + 12], [11, top + 10], [3, top + 15], [8, top + 17]]) {
    if (y < 28 && y > top + 2) { g.rect(x, y, 2, 1, PETAL[1]); g.set(x, y, PETAL[2]); g.set(x + 1, y + 1, PETAL[3]); }
  }
  // The lining turned back over the top: a cream band with its own shadow under it.
  g.rect(1, top, 14, 2, QUILT_LINING[2]); g.rect(1, top + 1, 14, 1, QUILT_LINING[1]); g.rect(1, top + 2, 14, 1, c[0]);
  g.set(1, top, QUILT_LINING[1]); g.set(14, top, QUILT_LINING[0]); g.set(14, top + 1, QUILT_LINING[0]);

  if (who === 'sleeping') {
    // Your head on the pillow (your own sprite's head, eyes shut), the quilt up to your chin.
    const rows = PLAYER_SPRITES.downIdle;
    stamp(g, rows, PLAYER_PALETTE, 2, 2, { from: 0, to: 9, swap: { '6,3': 's', '6,8': 's' } });
    for (const x of [4, 5, 10, 11]) g.set(x, 8, '#6a4030');
    // Your scarf's end out over the turned-back quilt.
    g.rect(10, top, 3, 1, PLAYER_PALETTE.f); g.set(12, top + 1, PLAYER_PALETTE.f); g.set(10, top + 1, '#b85a2a');
  }
  if (who === 'sitting') {
    // Sat bolt upright: your sprite's head and shoulders, the quilt round your waist, fists in it.
    stamp(g, PLAYER_SPRITES.downIdle, PLAYER_PALETTE, 2, 2, { from: 0, to: 14 });
    // Hands gripping the quilt's edge.
    g.rect(2, top - 1, 2, 2, PLAYER_PALETTE.s); g.rect(12, top - 1, 2, 2, PLAYER_PALETTE.s);
    g.set(1, top, OUT); g.set(14, top, OUT);
  }
  if (who === 'bramble') {
    // His flannel above the kicked-down quilt (his own sprite's shirt), and his head lolled on the pillow.
    stamp(g, BRAMBLE_FRAMES.downIdle, BRAMBLE_PALETTE, 3, 11, { from: 12, to: 18, cols: [5, 14] });
    // Eyes shut (the lower row of each eye to skin, the upper to a lash), mouth hanging open.
    stamp(g, BRAMBLE_FRAMES.downIdle, BRAMBLE_PALETTE, 3, 1, { from: 1, to: 12, cols: [5, 16],
      swap: { '9,7': 'C', '9,11': 'C', '8,7': 'L', '8,11': 'L' } });
    g.set(6, 11, '#5a2a36'); g.set(7, 11, '#5a2a36'); g.set(8, 11, '#5a2a36'); g.set(7, 12, '#e06a6a');
    // An arm flung off the right edge: red sleeve, a hand hanging over onto the mats.
    g.rect(13, 14, 3, 2, BRAMBLE_PALETTE['3']); g.set(14, 14, BRAMBLE_PALETTE.U);
    g.rect(14, 16, 2, 2, BRAMBLE_PALETTE.C);
    // A bare foot out of the end of the quilt.
    g.rect(10, 29, 3, 2, BRAMBLE_PALETTE.C); g.set(12, 30, '#d8b08c');
  }
  g.outline(OUT);
  return g.rows();
}
// A folding screen of four panels, two tiles: paper in a dark frame, a branch of blossom painted across it.
function screen() {
  const g = new Grid(34, 36);
  for (let p = 0; p < 4; p++) {
    const x = 1 + p * 8;
    const y = 2 + (p % 2) * 2;
    g.rect(x, y, 8, 32, BLACK[1]);
    g.rect(x + 1, y + 1, 6, 30, PAPER[p % 2 ? 1 : 2]);
    g.rect(x + 1, y + 26, 6, 5, GOLD[0]);
  }
  g.line(3, 22, 12, 16, WOOD[0]); g.line(12, 16, 22, 14, WOOD[0]); g.line(22, 14, 30, 8, WOOD[0]); g.line(14, 16, 18, 22, WOOD[0]);
  for (const [x, y] of [[6, 19], [11, 14], [16, 13], [20, 16], [24, 11], [28, 8], [18, 21], [30, 12], [9, 21]]) { g.rect(x, y, 2, 2, PETAL[0]); g.set(x, y, PETAL[2]); }
  g.outline(OUT);
  return g.rows();
}
// A steep wooden stair going up into the dark under the rafters, a rope across its foot with a paper tag.
function stair() {
  const g = new Grid(32, 48);
  g.poly([[2, 47], [16, 47], [30, 2], [18, 2]], WOOD[1]);
  for (let k = 0; k < 9; k++) {
    const y = 43 - k * 5;
    const x = 3 + k * 1.6;
    g.rect(Math.round(x), y, 13, 2, PALEWOOD[1]); g.rect(Math.round(x), y, 13, 1, PALEWOOD[3]);
    g.rect(Math.round(x), y + 2, 13, 3, WOOD[0]);
  }
  g.line(2, 47, 17, 2, WOOD[3]); g.line(16, 47, 30, 2, WOOD[2]);
  g.rect(18, 0, 13, 3, BLACK[0]);
  // The rope and its tag.
  g.line(1, 36, 17, 36, ROPE[1]); g.line(1, 37, 17, 37, ROPE[0]); g.rect(8, 37, 4, 5, PAPER[2]); g.rect(9, 39, 2, 1, BLACK[1]);
  g.outline(OUT);
  return g.rows();
}
// The picture on the inn's wall: an iron kettle with a badger's striped face, four paws and a tail, dancing.
function kettlePicture() {
  const g = new Grid(16, 16);
  g.rect(0, 0, 16, 16, WOOD[1]); g.rect(1, 1, 14, 14, PAPER[2]);
  g.oval(8, 9, 4, 3, IRON[1]);
  for (let i = 0; i <= 6; i++) g.set(5 + i, 5 - Math.round(Math.sin((i / 6) * Math.PI) * 2), IRON[2]);
  // The face out of the spout side, the tail out of the other, feet under.
  g.rect(11, 6, 3, 3, '#8a7a6a'); g.rect(11, 7, 3, 1, '#fbfaf6'); g.set(13, 6, BLACK[0]); g.set(13, 8, BLACK[0]); g.set(14, 7, BLACK[0]);
  g.rect(2, 8, 2, 2, '#8a7a6a'); g.set(2, 7, '#8a7a6a');
  g.set(6, 13, '#8a7a6a'); g.set(10, 12, '#8a7a6a'); g.set(5, 12, '#8a7a6a');
  g.set(3, 3, PETAL[0]); g.set(12, 2, PETAL[0]);
  return g.rows();
}
// A paper floor lamp in a wooden frame, unlit.
function floorLamp() {
  const g = new Grid(12, 28);
  g.rect(2, 4, 8, 16, PAPER[1]); g.rect(2, 4, 1, 16, WOOD[1]); g.rect(9, 4, 1, 16, WOOD[1]); g.rect(2, 4, 8, 1, WOOD[1]); g.rect(2, 12, 8, 1, WOOD[2]); g.rect(2, 19, 8, 1, WOOD[1]);
  g.rect(3, 5, 2, 14, PAPER[2]);
  g.rect(3, 20, 1, 7, WOOD[1]); g.rect(8, 20, 1, 7, WOOD[1]); g.rect(2, 26, 8, 1, WOOD[2]);
  g.line(4, 1, 7, 1, WOOD[2]); g.set(5, 0, WOOD[2]); g.rect(4, 2, 1, 2, WOOD[1]); g.rect(7, 2, 1, 2, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}

// A rice cake on a folded leaf, toasted on one side: somebody tucked it behind the stove.
function mochi() {
  const g = new Grid(10, 7);
  g.rect(0, 4, 10, 2, GREEN[1]); g.rect(1, 4, 8, 1, GREEN[3]);
  g.oval(5, 3, 3, 2, '#fbf6ea'); g.rect(3, 1, 4, 1, '#d8a868'); g.set(4, 2, '#ffffff');
  g.outline(OUT);
  return g.rows();
}

// --- The dojo hall ---
// A straw dummy on its post, as petalfordProps.js's, for the course: a longer crossbar on a rope swivel and
// Sorrel's red cord tied round its middle, so you can tell which one starts the run. `arm`: how far the
// crossbar has swung (0 to 2).
function courseDummy(arm = 0) {
  const g = new Grid(26, 38);
  // Post and foot.
  g.rect(12, 14, 3, 22, WOOD[2]); g.rect(12, 14, 1, 22, WOOD[3]);
  g.rect(6, 35, 15, 2, WOOD[1]); g.rect(6, 35, 15, 1, WOOD[3]); g.rect(12, 31, 3, 5, WOOD[1]);
  // The straw body: a bound sheaf.
  g.rect(8, 10, 11, 18, STRAW[2]);
  for (let x = 8; x < 19; x++) for (let y = 10; y < 28; y++) if (roll(x * 31 + y * 7) < 0.3) g.set(x, y, roll(x + y) < 0.5 ? STRAW[3] : STRAW[1]);
  g.rect(8, 10, 1, 18, STRAW[1]); g.rect(18, 10, 1, 18, STRAW[0]);
  for (const y of [13, 24]) { g.rect(8, y, 11, 1, ROPE[0]); }
  // The head: a round bound bundle, no face.
  g.oval(13, 5, 4, 4, STRAW[3]); g.rect(9, 8, 9, 1, ROPE[0]); g.set(11, 3, STRAW[4]); g.set(12, 2, STRAW[4]);
  for (let x = 10; x < 17; x += 2) g.set(x, 0, STRAW[2]);
  // The crossbar, a stout pole, tipped by how far it's swung.
  const dy = [0, 2, -2][arm] ?? 0;
  g.line(0, 15 + dy, 25, 15 - dy, WOOD[1]); g.line(0, 16 + dy, 25, 16 - dy, WOOD[3]);
  g.rect(0, 14 + dy, 2, 4, STRAW[2]); g.rect(24, 14 - dy, 2, 4, STRAW[2]);
  // The red cord, tied in a bow at the front.
  g.rect(8, 18, 11, 2, RED[2]); g.rect(8, 18, 11, 1, RED[3]);
  g.rect(12, 17, 3, 4, RED[1]); g.line(11, 20, 9, 23, RED[2]); g.line(15, 20, 17, 23, RED[2]);
  g.outline(OUT);
  return g.rows();
}
// The best-run board: a dark lacquered board on two legs, a red header strip, rows of little wooden name
// tags hung on pegs (most of the pegs empty), a small dummy chalked in the corner.
function runBoard() {
  const g = new Grid(32, 34);
  for (const x of [3, 26]) { g.rect(x, 20, 3, 13, WOOD[2]); g.rect(x, 20, 1, 13, WOOD[3]); g.rect(x - 1, 32, 5, 2, WOOD[1]); }
  g.rect(0, 0, 32, 24, BLACK[1]); g.rect(1, 1, 30, 22, BLACK[0]);
  g.rect(1, 1, 30, 4, RED[1]); g.rect(1, 1, 30, 1, RED[3]);
  for (let x = 4; x < 28; x += 3) g.set(x, 3, GOLD[2]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    const x = 3 + c * 5;
    const y = 7 + r * 5;
    g.set(x + 1, y, GOLD[1]);
    if ((r === 0 && c < 2)) { g.rect(x, y + 1, 3, 3, PALEWOOD[2]); g.set(x + 1, y + 2, BLACK[1]); }
  }
  // The chalk dummy.
  g.set(27, 19, PAPER[2]); g.rect(26, 20, 3, 1, PAPER[2]); g.set(27, 21, PAPER[2]);
  g.outline(OUT);
  return g.rows();
}
// A barrel of broken wooden practice swords, snapped ends up.
function brokenSwords() {
  const g = new Grid(16, 30);
  g.rect(2, 14, 12, 15, WOOD[2]); g.rect(2, 14, 1, 15, WOOD[3]); g.rect(13, 14, 1, 15, WOOD[1]);
  for (const y of [16, 25]) { g.rect(2, y, 12, 1, IRON[2]); }
  g.oval(8, 14, 6, 2, WOOD[0]);
  const swords = [[4, 2, 5], [7, 5, 7], [9, 0, 10], [11, 6, 12], [6, 8, 5]];
  for (const [x0, top, x1] of swords) { g.line(x0, top, x1, 14, '#c89a62'); g.line(x0 + 1, top, x1 + 1, 14, '#a87a48'); g.set(x0, top, '#ecd4aa'); g.set(x0 + 1, top - 1, '#ecd4aa'); }
  g.outline(OUT);
  return g.rows();
}
// A big water jar with a bamboo ladle laid across its mouth.
function waterJar() {
  const g = new Grid(16, 22);
  g.oval(8, 13, 6, 7, INDIGO[0]); g.oval(7, 12, 4, 5, INDIGO[1]); g.rect(4, 4, 8, 3, INDIGO[0]); g.rect(4, 4, 8, 1, INDIGO[2]);
  g.rect(5, 5, 6, 1, '#7ab0d0'); g.set(5, 10, INDIGO[3]); g.set(5, 11, INDIGO[3]);
  g.line(2, 2, 13, 4, BAMBOO[2]); g.rect(12, 2, 3, 3, BAMBOO[1]);
  g.rect(4, 20, 8, 1, INDIGO[0]);
  g.outline(OUT);
  return g.rows();
}
// A row of practice things on wall pegs: two wooden swords crossed and a headband, one tile.
function wallSwords() {
  const g = new Grid(16, 16);
  g.line(2, 12, 13, 3, '#c89a62'); g.line(2, 13, 13, 4, '#a87a48'); g.line(13, 12, 2, 3, '#c89a62'); g.line(13, 13, 2, 4, '#a87a48');
  g.rect(4, 9, 2, 2, BLACK[1]); g.rect(10, 9, 2, 2, BLACK[1]);
  g.rect(6, 1, 4, 1, WOOD[2]);
  g.outline(OUT);
  return g.rows();
}
// A tall hanging banner on the wall: dark cloth, one great brush-stroke ring in white (no words), a red seal.
function banner() {
  const g = new Grid(14, 30);
  g.rect(0, 0, 14, 2, WOOD[1]); g.rect(1, 2, 12, 26, INDIGO[0]); g.rect(1, 2, 1, 26, INDIGO[1]);
  for (let i = 0; i < 34; i++) { const a = (i / 40) * Math.PI * 2 - 1; g.rect(Math.round(7 + Math.cos(a) * 4) - (i < 12 ? 1 : 0), Math.round(12 + Math.sin(a) * 6), i < 14 ? 2 : 1, 1, PAPER[2]); }
  g.rect(9, 22, 2, 2, RED[2]);
  g.poly([[1, 28], [13, 28], [7, 30]], INDIGO[0]);
  return g.rows();
}

// --- The training montages ---
// The tip of a cherry branch with one late bud on it: tight, swelling, splitting, half open, open, wide open
// with a petal coming away (`t` 0 to 5). Big, for a close shot in front of everything.
function bud(t) {
  const g = new Grid(40, 30);
  // The branch in from the left, knotty.
  g.thick(0, 22, 14, 18, 3, WOOD[0]); g.thick(14, 18, 24, 15, 2, WOOD[0]); g.line(0, 21, 14, 17, WOOD[2]); g.line(14, 17, 24, 14, WOOD[2]);
  g.line(8, 19, 11, 26, WOOD[0]); g.set(11, 27, GREEN[2]);
  // Two flowers already out, further back.
  for (const [x, y] of [[5, 15], [15, 12]]) { g.oval(x, y, 2, 2, PETAL[1]); g.set(x, y, '#e8c060'); g.set(x - 2, y - 1, PETAL[2]); }
  const bx = 27;
  const by = 13;
  g.rect(24, 13, 3, 2, '#7a4a3a');
  if (t === 0) { g.oval(bx, by, 2, 2, '#b85a78'); g.set(bx - 1, by - 1, '#d8809c'); g.rect(bx - 2, by + 1, 2, 2, GREEN[1]); }
  if (t === 1) { g.oval(bx + 1, by - 1, 3, 3, '#d8709a'); g.set(bx, by - 2, PETAL[0]); g.rect(bx - 2, by + 1, 2, 2, GREEN[1]); }
  if (t === 2) { g.oval(bx + 1, by - 1, 3, 3, PETAL[3]); g.line(bx + 1, by - 4, bx + 1, by + 1, PETAL[1]); g.set(bx + 3, by - 3, PETAL[2]); g.rect(bx - 2, by + 1, 2, 2, GREEN[1]); }
  if (t >= 3) {
    const r = t === 3 ? 4 : t === 4 ? 5 : 6;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      g.oval(Math.round(bx + 2 + Math.cos(a) * r * 0.6), Math.round(by - 2 + Math.sin(a) * r * 0.6), Math.max(1, r - 2), Math.max(1, r - 3), k % 2 ? PETAL[1] : PETAL[0]);
    }
    g.oval(bx + 2, by - 2, 1, 1, '#e8c060'); g.set(bx + 2, by - 2, '#b8802a');
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.set(Math.round(bx + 2 + Math.cos(a) * (r - 1)), Math.round(by - 2 + Math.sin(a) * (r - 2)), PETAL[2]); }
  }
  g.outline(OUT);
  if (t === 5) { g.rect(36, 20, 2, 2, PETAL[1]); g.set(36, 20, PETAL[2]); }
  return g.rows();
}
// A cherry sapling tied to a stake with a strip of red rag: a whip with two leaves, then taller, then with
// side shoots, then with its first three flowers (`n` 0 to 3).
function sapling(n) {
  const g = new Grid(16, 40);
  const top = [28, 22, 14, 6][n];
  g.rect(9, 12, 2, 27, PALEWOOD[1]); g.rect(9, 12, 1, 27, PALEWOOD[3]);
  for (let y = 38; y >= top; y--) g.set(7 + Math.round(Math.sin(y / 5) * 0.8), y, WOOD[1]);
  g.rect(6, 38, 5, 1, WOOD[0]);
  g.rect(6, 30, 5, 1, RED[2]); g.set(11, 31, RED[2]);
  const leaf = (x, y, d) => { g.set(x, y, GREEN[2]); g.set(x + d, y - 1, GREEN[3]); g.set(x + d * 2, y - 1, GREEN[2]); };
  leaf(7, top + 1, -1); leaf(7, top + 3, 1);
  if (n >= 1) { leaf(7, top + 8, -1); }
  if (n >= 2) { g.line(7, top + 10, 3, top + 6, WOOD[1]); g.line(7, top + 14, 12, top + 9, WOOD[1]); leaf(3, top + 6, -1); leaf(12, top + 9, 1); g.rect(6, 20, 5, 1, RED[2]); }
  if (n >= 3) { g.line(7, top + 20, 2, top + 15, WOOD[1]); for (const [x, y] of [[3, top + 5], [12, top + 8], [7, top - 1]]) { g.rect(x - 1, y - 1, 3, 3, PETAL[1]); g.set(x, y, '#e8c060'); g.set(x - 1, y - 1, PETAL[2]); } }
  g.outline(OUT);
  return g.rows();
}
// A stone post in the gravel, waist high, its top worn flat: something to balance on.
function stonePost() {
  const g = new Grid(14, 22);
  g.rect(3, 2, 8, 18, STONE[2]); g.rect(3, 2, 2, 18, STONE[3]); g.rect(9, 2, 2, 18, STONE[1]);
  g.rect(2, 1, 10, 2, STONE[3]); g.rect(2, 1, 10, 1, STONE[4]);
  g.rect(1, 19, 12, 2, STONE[1]); g.rect(1, 19, 12, 1, STONE[2]);
  g.set(5, 8, STONE[1]); g.set(8, 13, STONE[1]); g.rect(4, 16, 2, 1, '#7aa856');
  g.outline(OUT);
  return g.rows();
}
// A small brown bird, very surprised: wings out, beak open, feathers coming off it (`t` 0 to 3).
function bird(t) {
  const g = new Grid(18, 14);
  const up = t % 2 === 0;
  g.oval(9, 8, 3, 3, '#8a6a4a'); g.oval(9, 9, 2, 2, '#d8c4a0');
  g.oval(10, 5, 2, 2, '#8a6a4a'); g.set(11, 4, '#ffffff'); g.set(11, 5, BLACK[0]); g.rect(12, 5, 2, 1, '#e8a030'); g.set(13, 6, '#e8a030');
  if (up) { g.poly([[6, 7], [1, 1], [8, 5]], '#6e5238'); g.poly([[12, 7], [17, 1], [10, 5]], '#6e5238'); }
  else { g.poly([[6, 8], [0, 11], [7, 10]], '#6e5238'); g.poly([[12, 8], [17, 11], [11, 10]], '#6e5238'); }
  g.rect(8, 11, 1, 2, '#e8a030'); g.rect(10, 11, 1, 2, '#e8a030');
  g.line(6, 10, 3, 12, '#6e5238');
  g.outline(OUT);
  g.set(2 + t, 13 - t, '#d8c4a0'); g.set(15 - t, 12, '#8a6a4a');
  return g.rows();
}
// One long limb of the garden cherry, out to the left from the trunk, bending under a weight at its end
// (`bend` 0 to 3): blossom along it, a prop under it at the trunk end.
function limb(bend) {
  const g = new Grid(56, 34);
  const drop = [0, 4, 9, 14][bend];
  let px = 55;
  let py = 6;
  for (let i = 0; i <= 52; i++) {
    const k = i / 52;
    const x = 55 - i;
    const y = Math.round(6 + k * 3 + k * k * drop);
    g.thick(px, py, x, y, k < 0.5 ? 3 : 2, WOOD[0]);
    g.set(x, y - 1, WOOD[2]);
    px = x; py = y;
  }
  for (let i = 6; i < 50; i += 5) {
    const k = i / 52;
    const x = 55 - i;
    const y = Math.round(6 + k * 3 + k * k * drop) - 3 - (i % 2);
    g.oval(x, y, 2, 1, i % 3 ? PETAL[1] : PETAL[0]); g.set(x, y, PETAL[2]);
  }
  g.outline(OUT);
  return g.rows();
}
// A burst of petals flying off something struck: a ring opening out and thinning (`t` 0 to 5).
function petalBurst(t) {
  const g = new Grid(48, 48);
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + roll(i) * 0.5;
    const r = 3 + t * (2.8 + roll(i * 7) * 2.2);
    const x = Math.round(24 + Math.cos(a) * r);
    const y = Math.round(22 + Math.sin(a) * r * 0.8 + t * t * 0.3);
    if (t >= 4 && i % 2) continue;
    if (t >= 5 && i % 4) continue;
    g.rect(x, y, t < 4 ? 2 : 1, t < 3 ? 2 : 1, PETAL[i % 4]);
    if (t < 4) g.set(x, y, i % 3 ? PETAL[2] : '#ffffff');
  }
  return g.rows();
}
// A wave of petals: a long drift of them lifted off the ground and rolling (`t` 0 to 3), four tiles wide.
function petalWave(t) {
  const g = new Grid(64, 34);
  for (let i = 0; i < 300; i++) {
    const u = roll(i * 3.1);
    const x = Math.floor(u * 64);
    const crest = 16 + Math.sin((x / 64) * Math.PI * 2 + t * 1.5) * 6;
    const y = Math.round(crest + (roll(i * 5.7) - 0.5) * 24 + Math.sin(i + t) * 2 + ((i * 3 + t * 4) % 9) - 4);
    g.rect(x, y, roll(i) < 0.5 ? 2 : 1, roll(i * 2) < 0.3 ? 2 : 1, PETAL[(i + t) % 4]);
    if (roll(i * 9) < 0.2) g.set(x + 1, y - 1, '#ffffff');
  }
  return g.rows();
}

const frames = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => ['abcdefgh'[i], f(i)]));

export const PFI_PROP_SPRITES = {
  pfi_umbrella_red: umbrellaOpen('red', -2),
  pfi_umbrella_blue: umbrellaOpen('blue', 2),
  pfi_umbrella_plain: umbrellaOpen('plain', 0),
  pfi_umbrella_green: umbrellaOpen('green', 1),
  pfi_umbrella_plum: umbrellaOpen('plum', -1),
  pfi_umbrella_pink: umbrellaOpen('pink', 2),
  pfi_hanging_rail: hangingRail(),
  pfi_bamboo_bundle: bambooBundle(),
  pfi_paper_shelf: paperShelf(),
  pfi_workbench: workbench(),
  pfi_paste_pot: pastePot(),
  pfi_counter: counter(),
  pfi_counter_dango: counterWith('dango'),
  pfi_counter_jars: counterWith('jars'),
  pfi_counter_bells: counterWith('bells'),
  pfi_counter_teapot: counterWith('teapot'),
  pfi_goods_shelf: goodsShelf('goods'),
  pfi_sweets_shelf: goodsShelf('sweets'),
  pfi_arms_stand: armsStand(),
  pfi_coat_rail: coatRail(),
  pfi_lantern_crates: lanternCrates(),
  pfi_steamers: steamers(0),
  pfi_window: window_(),
  pfi_bonsai: bonsai(),
  pfi_stove: stove(0),
  pfi_low_table: lowTable(),
  pfi_cushion_red: cushion([RED[0], RED[1], RED[3]]),
  pfi_cushion_blue: cushion(INDIGO),
  pfi_futon_blue: futon(INDIGO),
  pfi_futon_plum: futon(BROLLY.plum),
  pfi_futon_blue_sleeping: futon(INDIGO, 'sleeping'),
  pfi_futon_blue_sitting: futon(INDIGO, 'sitting'),
  pfi_futon_plum_bramble: futon(BROLLY.plum, 'bramble'),
  pfi_screen: screen(),
  pfi_stair: stair(),
  pfi_kettle_picture: kettlePicture(),
  pfi_floor_lamp: floorLamp(),
  pfi_mochi: mochi(),
  pfi_course_dummy: courseDummy(0),
  pfi_run_board: runBoard(),
  pfi_broken_swords: brokenSwords(),
  pfi_water_jar: waterJar(),
  pfi_wall_swords: wallSwords(),
  pfi_banner: banner(),
  pfi_sapling_1: sapling(0),
  pfi_sapling_2: sapling(1),
  pfi_sapling_3: sapling(2),
  pfi_sapling_4: sapling(3),
  pfi_stone_post: stonePost(),
  pfi_bud: bud(0),
  pfi_limb: limb(0),
};

// Animations (src/engine/animations.js names them in snake_case: 'pfi_steam', 'pfi_fire', 'pfi_bud_open'...).
export const PFI_STEAM_SPRITES = frames(4, steamers);
export const PFI_FIRE_SPRITES = frames(4, stove);
export const PFI_BUD_OPEN_SPRITES = frames(6, bud);
export const PFI_BIRD_SPRITES = frames(4, bird);
export const PFI_LIMB_BEND_SPRITES = frames(4, limb);
export const PFI_PETAL_BURST_SPRITES = frames(6, petalBurst);
export const PFI_PETAL_WAVE_SPRITES = frames(4, petalWave);
export const PFI_COURSE_ARM_SPRITES = { a: courseDummy(0), b: courseDummy(1), c: courseDummy(0), d: courseDummy(2) };

export const PFI_FOOTPRINTS = {
  pfi_hanging_rail: 3, pfi_paper_shelf: 2, pfi_workbench: 2, pfi_goods_shelf: 2, pfi_sweets_shelf: 2,
  pfi_arms_stand: 2, pfi_coat_rail: 2, pfi_lantern_crates: 2, pfi_stove: 2, pfi_low_table: 2, pfi_screen: 2,
  pfi_stair: 2, pfi_run_board: 2,
};
