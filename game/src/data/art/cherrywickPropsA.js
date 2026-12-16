// CHERRYWICK, wave A props (draft, 16 Dec 2026): the gate square (ww_1) and its festival night (fn_1). Drawn like
// cherrywickProps.js and cherrywickConcept.js (ashProps.js's Grid, 16 pixels to a tile, standing on the bottom edge,
// centred over the footprint), with their own colour characters (U+7600 to U+77FF, CHWA_PALETTE, merged into
// PROP_PALETTE in props.js). Every id starts `chwa_`. The number after each name is its footprint in tiles.
//
// THE TOWN WALL AND ITS GATE (seen from inside the town, along the bottom of the gate square; give them `lift: -20`
// / `-24` so their feet sink off the room's bottom edge and only the coping, the plaster and the top of the boards
// show; the tiles under them do the blocking)
//   chwa_town_wall (4)    white plaster under a dark tile coping, a black board wainscot, a stone footing
//   chwa_town_wall_b (4)  the same with a little barred window and a festival bill pasted beside it
//   chwa_town_gate (8)    the roofed wooden gate: a heavy tiled roof with turned-up ends, a black name plaque, two
//                         great posts, the plank doors folded back, two big paper lanterns (they glow by night).
//                         `walkable: true` (the passage is the middle four tiles; the tiles block the sides)
// THE LANES NORTH (flat; laid over the `D` tiles that carry a lane up through the sky band, so the sky is covered there)
//   chwa_lane (4, 8 tall)    the market street going up between the houses: trodden earth, a stone gutter each side
//   chwa_lane_2 (2, 8 tall)  a narrow alley the same way
// THE SQUARE
//   chwa_notice_board (2)  the festival board under its little roof, papers all over it, a red TONIGHT bill
//   chwa_basin (2)         the old stone trough with a bamboo spout, a ginger cat asleep along its rim
//   chwa_stall_bare (3)    a red stall frame, no roof yet, a rolled curtain and a hammer on the counter
//   chwa_stall_half (3)    a red stall with half its roof on, the other half folded on the counter
//   chwa_crates (2)        festival crates: lanterns in packets, a paper carp poking out
//   chwa_ladder_post (2)   a lantern post with a ladder up it and a pair of boots at the top (the lantern is lit)
//   chwa_carp_cart (2)     a handcart heaped with paper carp, red and gold and blue
//   chwa_ribbon_line (5)   five-colour ribbons on a rope between two bamboo poles, one end higher (`walkable: true,
//                          solidSides: 5`)
//   chwa_far_castle (6)    the castle far off over the roofs, white keep and dark roofs in the dusk, a few lit windows:
//                          stand it on the wall row BEFORE the houses in front of it
// THE NIGHT (fn_1)
//   chwa_streamers (5)     a rope of bright streamers and lit lanterns between two poles (`walkable: true, solidSides: 5`)
//   chwa_taiko (2)         a big drum on its stand, sticks across it
//   chwa_brolly_poster (1) a standing board with Old Brolly's bill on it (an umbrella, a lot of red letters)

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHWA_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x7600;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x77ff) throw new Error(`cherrywickPropsA.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWA_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const r = (n) => roll(n);

// --- Colours (the town's own, as cherrywickProps.js) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const TIMBER = ['#22160f', '#33221a', '#4a3226', '#664634', '#86604a'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const BAMBOO = ['#6a6a2e', '#8a8a3c', '#a8a654', '#c8c47a'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const ROOF = { trough: '#2e2e36', conv: '#45464f', hi: '#62646e', end: '#80828c', course: '#26262c', ridge: '#202026', ridgeHi: '#5a5c66', edge: '#18181c' };
const LACQ = ['#5c1410', '#8e1f18', '#b83224', '#d84a30', '#f07850'];
const BLACK = ['#1c1216', '#2e2026', '#4a3840', '#6e5a62'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const IRON = ['#2a2a30', '#3e3e46', '#5a5a64', '#8a8a96'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const CREAM = ['#c8b894', '#e6d8b8', '#f6ecd4', '#fffaf0'];
const INDIGO = ['#1e2a52', '#2e3e74', '#465a98', '#6c82bc'];
const CH = {
  red: ['#5e1216', '#a8242a', '#d8443c', '#f07a5a', '#ffb890'],
  white: ['#a89c86', '#d8ccb0', '#f0e6cc', '#fff8e6', '#ffffff'],
};
const GINGER = ['#7a3e1a', '#b0602a', '#d8853e', '#f0b070'];
const WATER = ['#2a3a5a', '#3e5a7e', '#5a7ea0', '#9ab8d0'];
const EARTH = ['#cfa97a', '#c89f70', '#d4b083', '#c6a072'];
const EARTH_WORN = '#dcbb8c';
const EARTH_LO = '#b08a5c';
const EARTH_DARK = '#9a7a52';
const PEBBLE = ['#efe2c6', '#8a6a48', '#d8c8a8', '#6e5038'];
const SHADE = 'rgba(14, 10, 20, 0.30)';
const RIBBONS = [['#a8242a', '#d8443c'], ['#c8961e', '#ecc038'], ['#2a5634', '#3e744a'], ['#26346a', '#3a4e8c'], ['#dcd4c6', '#fffaf0']];

// --- Shared painting ---
function outlineLit(g) {
  const edge = [];
  for (let y = -1; y <= g.h; y++) {
    for (let x = -1; x <= g.w; x++) {
      if (g.get(x, y)) continue;
      const right = g.get(x + 1, y); const below = g.get(x, y + 1);
      if (!(g.get(x - 1, y) || right || g.get(x, y - 1) || below)) continue;
      edge.push([x, y, (right || below) && !g.get(x - 1, y) && !g.get(x, y - 1)]);
    }
  }
  for (const [x, y, lit] of edge) g.set(x, y, lit ? OUT_LIT : OUT);
}
function footShadow(g, rows = 1) {
  for (let k = 0; k < rows; k++) {
    const y = g.h - 1 - k;
    let a = -1; let b = -1;
    for (let x = 0; x < g.w; x++) if (g.get(x, y)) { if (a < 0) a = x; b = x; }
    if (a < 0) continue;
    for (let x = a; x <= b; x++) if (!g.get(x, y)) g.set(x, y, SHADE);
  }
}
function petalsOn(g, x0, x1, y0, y1, seed, rate = 0.02) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!g.get(x, y) || r(seed + x * 13 + y * 7) > rate) continue;
    g.set(x, y, PETAL[Math.floor(r(seed + x + y * 3) * 3)]);
  }
}
// A paper lantern hung on a cord from (cx, y).
function chochin(g, cx, y, col = 'red', { h = 8, w = 7, cord = 2 } = {}) {
  const c = CH[col];
  for (let k = 0; k < cord; k++) g.set(cx, y + k, TIMBER[1]);
  const top = y + cord;
  g.rect(cx - 1, top, 3, 1, TIMBER[0]);
  for (let k = 0; k < h; k++) {
    const t = (k + 0.5) / h;
    const half = Math.max(1, Math.round((w / 2) * Math.sqrt(1 - (2 * t - 1) ** 2 * 0.75)));
    const yy = top + 1 + k;
    g.rect(cx - half, yy, half * 2 + 1, 1, c[2]);
    g.set(cx - half, yy, c[1]); g.set(cx + half, yy, c[1]); g.set(cx - half + 1, yy, c[3]);
    if (k % 2 === 1) for (let x = cx - half + 1; x < cx + half; x++) if ((x + k) % 2) g.set(x, yy, c[1]);
  }
  const mid = top + 1 + Math.floor(h / 2);
  if (col === 'white') { g.rect(cx - 1, mid - 1, 3, 2, CH.red[2]); g.set(cx, mid - 2, CH.red[2]); g.set(cx, mid + 1, CH.red[1]); } else g.rect(cx, mid - 2, 1, 4, c[4]);
  g.rect(cx - 1, top + h + 1, 3, 1, TIMBER[0]);
  g.set(cx, top + h + 2, GOLD[2]);
  return { x: cx, y: mid };
}
// Tile courses seen from the front, between x0 and x1, from yTop to yEave (inclusive), hipped in by `inset`.
function tiles(g, x0, x1, yTop, yEave, R = ROOF, inset = 0) {
  const hgt = Math.max(1, yEave - yTop);
  for (let y = yTop; y <= yEave; y++) {
    const ins = Math.round(((yEave - y) / hgt) * inset);
    const a = x0 + ins; const b = x1 - ins;
    const fromEave = yEave - y;
    for (let x = a; x <= b; x++) {
      const k = ((x % 4) + 4) % 4;
      let c = k === 0 ? R.trough : k === 2 ? R.hi : R.conv;
      if (fromEave % 5 === 4 && k !== 2) c = R.course;
      if (y === yEave) c = k === 1 || k === 2 ? R.end : R.trough;
      if (y === yEave && k === 1) c = R.hi;
      g.set(x, y, c);
    }
    if (inset) { g.set(a, y, R.edge); g.set(b, y, R.edge); if (y < yEave) g.set(a + 1, y, R.hi); }
  }
}
// A paper bill: cream with a few lines of brush strokes.
function bill(g, x, y, w, h, ink = BLACK[1], paper = CREAM[2], seed = 1) {
  g.rect(x, y, w, h, paper); g.rect(x, y + h - 1, w, 1, CREAM[0]); g.set(x + w - 1, y, CREAM[1]);
  for (let ly = y + 2; ly < y + h - 2; ly += 2) {
    const len = 1 + Math.floor(r(seed + ly * 7) * (w - 3));
    g.rect(x + 1, ly, len, 1, ink);
  }
}

// =====================================================================================================================
// THE TOWN WALL: 4 wide, 58 tall. Coping on top (rows 0-9), its shadow, plaster, black boards, a stone footing.
// In the room it's sunk 20 px (`lift: -20`) so its foot is off the bottom edge.
// =====================================================================================================================
function townWall(kind = 'a') {
  const W = 64; const H = 58;
  const g = new Grid(W, H);
  // Ridge of the coping, then the tiles down to the eave.
  g.rect(0, 0, W, 3, ROOF.ridge); g.rect(0, 0, W, 1, ROOF.ridgeHi); g.rect(0, 2, W, 1, ROOF.course);
  for (let x = 2; x < W; x += 8) g.set(x, 1, ROOF.hi);
  tiles(g, 0, W - 1, 3, 9);
  petalsOn(g, 0, W - 1, 0, 8, kind === 'a' ? 11 : 23, 0.04);
  // Shadow under the eave.
  g.rect(0, 10, W, 2, '#8e8478'); g.rect(0, 10, W, 1, '#6e665c');
  // Plaster, a little weathered.
  g.rect(0, 12, W, 17, PLASTER[2]);
  for (let k = 0; k < 26; k++) g.set(Math.floor(r(500 + k * 3 + (kind === 'a' ? 0 : 91)) * W), 13 + Math.floor(r(530 + k * 5) * 15), k % 3 ? PLASTER[1] : PLASTER[3]);
  g.rect(0, 12, W, 1, PLASTER[0]);
  // A dark timber rail along the plaster's foot.
  g.rect(0, 29, W, 2, TIMBER[2]); g.rect(0, 29, W, 1, TIMBER[3]);
  // Black boards (charred cedar), battens every 8.
  g.rect(0, 31, W, 15, BLACK[1]);
  for (let x = 0; x < W; x += 4) g.rect(x, 31, 1, 15, BLACK[0]);
  for (let x = 2; x < W; x += 8) { g.rect(x, 31, 2, 15, BLACK[2]); g.set(x, 31, BLACK[3]); }
  // Stone footing.
  g.rect(0, 46, W, 12, STONE[2]); g.rect(0, 46, W, 1, STONE[4]);
  for (let x = 6; x < W; x += 13) g.rect(x, 47, 1, 5, STONE[1]);
  g.rect(0, 52, W, 1, STONE[1]); for (let x = 12; x < W; x += 13) g.rect(x, 53, 1, 5, STONE[1]);
  g.set(9, 47, MOSS[1]); g.set(40, 48, MOSS[0]); g.set(52, 46, MOSS[2]);
  if (kind === 'b') {
    // A little barred window in the plaster, and a festival bill pasted beside it.
    g.rect(13, 15, 14, 10, TIMBER[1]); g.rect(14, 16, 12, 8, '#2a1c1a');
    for (let x = 15; x < 26; x += 3) { g.rect(x, 16, 2, 8, WOOD[2]); g.set(x, 16, WOOD[3]); }
    g.rect(12, 14, 16, 1, PLASTER[4]); g.rect(12, 25, 16, 1, PLASTER[0]);
    bill(g, 38, 14, 9, 12, CH.red[1], CREAM[3], 41);
    g.rect(39, 15, 7, 2, CH.red[2]);
  } else {
    // Weather streaks and a creeper of ivy coming over the coping.
    for (const [x, y, n] of [[46, 13, 3], [21, 13, 2]]) for (let k = 0; k < n; k++) g.set(x, y + k * 2, PLASTER[1]);
    for (const [x, y] of [[52, 10], [53, 11], [52, 12], [54, 13], [53, 14], [55, 15]]) g.set(x, y, MOSS[(x + y) % 3]);
  }
  // Only the top gets the outline (the segments run on into each other).
  for (let x = 0; x < W; x++) g.set(x, 0, OUT);
  return done(g);
}

// =====================================================================================================================
// THE TOWN GATE: 8 wide (128), 74 tall. The roof (rows 0-21), the plaque, two great posts at tiles 1 and 6, the
// passage between (tiles 2-5: x 32-95), the plank doors folded back against the wing walls at tiles 0 and 7.
// Sunk 24 px in the room (`lift: -24`).
// =====================================================================================================================
const GATE_LIGHTS = [];
function townGate() {
  const W = 128; const H = 74;
  const g = new Grid(W, H);
  // Wing walls at each end, under the roof's ends (plaster over boards, like the town wall).
  for (const x0 of [0, 112]) {
    g.rect(x0, 18, 16, H - 18, PLASTER[2]); g.rect(x0, 42, 16, H - 42, BLACK[1]);
    for (let x = x0; x < x0 + 16; x += 4) g.rect(x, 42, 1, H - 42, BLACK[0]);
    g.rect(x0, 40, 16, 2, TIMBER[2]);
  }
  // The doors, folded back flat against the wings: heavy planks, iron straps and studs.
  for (const x0 of [6, 108]) {
    g.rect(x0, 24, 14, H - 24, WOOD[1]);
    for (let x = x0; x < x0 + 14; x += 3) g.rect(x, 24, 1, H - 24, WOOD[0]);
    g.rect(x0, 24, 14, 1, WOOD[3]);
    for (const y of [30, 44, 58]) { g.rect(x0, y, 14, 2, IRON[1]); g.rect(x0, y, 14, 1, IRON[3]); for (let x = x0 + 1; x < x0 + 14; x += 4) g.set(x, y + 1, IRON[3]); }
  }
  // The two great posts (tiles 1 and 6), black-lacquered timber on stone feet.
  for (const x0 of [21, 99]) {
    g.rect(x0, 20, 9, H - 20, TIMBER[1]);
    g.rect(x0, 20, 2, H - 20, TIMBER[3]); g.rect(x0 + 7, 20, 2, H - 20, TIMBER[0]);
    for (let y = 26; y < H - 8; y += 9) g.set(x0 + 4, y, TIMBER[2]);
    // Iron caps and bands.
    for (const y of [24, 46]) { g.rect(x0, y, 9, 2, IRON[2]); g.rect(x0, y, 9, 1, IRON[3]); }
    g.rect(x0 - 1, H - 8, 11, 8, STONE[2]); g.rect(x0 - 1, H - 8, 11, 1, STONE[4]);
  }
  // The tie beam across, under the plaque, and the lintel.
  g.rect(16, 30, 96, 4, TIMBER[2]); g.rect(16, 30, 96, 1, TIMBER[4]); g.rect(16, 33, 96, 1, TIMBER[0]);
  g.rect(14, 20, 100, 4, TIMBER[1]); g.rect(14, 20, 100, 1, TIMBER[3]);
  // Brackets under the eave: dark wood with gold ends.
  for (let x = 16; x < 112; x += 6) { g.rect(x, 18, 3, 2, TIMBER[2]); g.set(x + 1, 19, GOLD[2]); }
  // The roof: ridge with turned-up end tiles, the courses, a deep eave.
  tiles(g, 2, 125, 7, 17, ROOF, 6);
  g.rect(14, 3, 100, 4, ROOF.ridge); g.rect(14, 3, 100, 1, ROOF.ridgeHi); g.rect(14, 5, 100, 1, ROOF.course);
  for (let x = 18; x < 112; x += 10) g.set(x, 4, ROOF.hi);
  for (const [ex, dir] of [[11, -1], [116, 1]]) {
    g.rect(ex - (dir > 0 ? 0 : 2), 1, 4, 6, ROOF.ridge); g.rect(ex - (dir > 0 ? 0 : 2), 1, 4, 1, ROOF.ridgeHi);
    g.set(ex + dir * 2 + (dir > 0 ? 1 : 0), 0, ROOF.ridgeHi); g.set(ex + dir * 2 + (dir > 0 ? 1 : 0), 1, ROOF.ridge);
  }
  // Eave corners turned up a touch.
  for (const [x, dir] of [[2, -1], [125, 1]]) { g.set(x + dir, 16, ROOF.end); g.set(x + dir, 15, ROOF.hi); }
  petalsOn(g, 2, 125, 2, 16, 77, 0.035);
  // The plaque: black board, gold frame, the town's name in gold strokes.
  g.rect(55, 22, 18, 12, BLACK[0]); g.rect(55, 22, 18, 1, GOLD[2]); g.rect(55, 33, 18, 1, GOLD[1]); g.rect(55, 22, 1, 12, GOLD[1]); g.rect(72, 22, 1, 12, GOLD[1]);
  for (const [x, y, w, h] of [[58, 25, 3, 1], [59, 24, 1, 6], [58, 28, 4, 1], [63, 24, 1, 7], [64, 26, 2, 1], [66, 24, 1, 6], [68, 25, 2, 1], [68, 27, 3, 1], [69, 26, 1, 5]]) g.rect(x, y, w, h, GOLD[2]);
  g.set(57, 24, GOLD[3]);
  // Two big paper lanterns hung under the eave, over the passage's edges.
  for (const [cx, col] of [[40, 'white'], [87, 'white']]) {
    const p = chochin(g, cx, 24, col, { h: 12, w: 9, cord: 3 });
    GATE_LIGHTS.push(p);
  }
  // A sprig of blossom fallen on the tie beam.
  g.set(46, 29, PETAL[1]); g.set(80, 29, PETAL[2]); g.set(30, 19, PETAL[0]);
  outlineLit(g);
  return done(g);
}

// =====================================================================================================================
// THE LANES: flat ground laid over the `D` tiles of a lane through the sky band.
// =====================================================================================================================
function lane(tilesW) {
  const W = tilesW * 16; const H = 128;
  const g = new Grid(W, H);
  const seed = 900 + tilesW;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const fromEdge = Math.min(x, W - 1 - x);
    const n = r(seed + x * 31 + y * 17); const n2 = r(seed + Math.floor(x / 3) * 7 + Math.floor(y / 3) * 13);
    let c = EARTH[Math.floor(n2 * 4)];
    if (fromEdge > W * 0.3 && n > 0.55) c = EARTH_WORN;
    if (n > 0.96) c = PEBBLE[Math.floor(r(seed + x + y) * 4)];
    if (fromEdge <= 2) c = n > 0.5 ? EARTH_LO : EARTH_DARK;
    g.set(x, y, c);
  }
  // A stone gutter down each side (the houses' drip line), with a tuft of grass here and there.
  for (const x0 of tilesW > 2 ? [0, W - 3] : []) {
    for (let y = 0; y < H; y++) { g.rect(x0, y, 3, 1, y % 6 === 0 ? STONE[1] : STONE[2]); g.set(x0 + (x0 ? 0 : 2), y, STONE[3]); }
  }
  for (let k = 0; k < (tilesW > 2 ? 8 : 4); k++) {
    const x = k % 2 ? W - 4 - Math.floor(r(seed + k) * 2) : 3 + Math.floor(r(seed + k) * 2); const y = 6 + Math.floor(r(seed + k * 9) * (H - 14));
    g.set(x, y, MOSS[1]); g.set(x, y - 1, MOSS[2]); g.set(x + (k % 2 ? -1 : 1), y, MOSS[0]);
  }
  // Petals blown into it.
  for (let k = 0; k < tilesW * 6; k++) g.set(Math.floor(r(seed + k * 5) * W), Math.floor(r(seed + k * 11) * H), PETAL[k % 4]);
  // The far end, at the top: the town going on beyond the street's end, roof over roof in the dusk (a window or
  // two lit), and the road running on into it under a little red arch, so the lane reads as a street going up into
  // town and not a strip of ground standing up in the sky.
  const FAR = 30;
  const FAR_ROOF = ['#2a1a30', '#3a2442', '#4c2e54', '#603c68'];
  const FAR_WALL = ['#6a5266', '#84687e', '#9c8296'];
  const cx = W / 2;
  for (let y = 0; y < FAR; y++) {
    const t = y / FAR;
    const half = Math.round(W * (0.2 + t * 0.3));
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x + 0.5 - cx);
      if (dx < half && y > 9) {
        const n = r(seed + x * 7 + y * 19);
        g.set(x, y, t < 0.6 ? (n > 0.5 ? '#8a6a52' : '#7a5e4a') : n > 0.5 ? EARTH_DARK : EARTH_LO);
        continue;
      }
      // Far roofs, row over row (each a dark roof band over a strip of plaster), offset so they never line up.
      const off = Math.floor(r(seed + Math.floor(x / 11)) * 5);
      const k = (y + off) % 8;
      let c = k < 4 ? FAR_ROOF[k === 0 ? 3 : k < 2 ? 2 : 1] : FAR_WALL[(x + off) % 5 === 0 ? 0 : 1];
      if (k >= 4 && (x + off) % 5 === 0) c = FAR_ROOF[0];
      if (k === 5 && r(seed + x * 3 + y * 11) < 0.16) c = '#ffd070';
      if (y > 9 && dx < half + 2) c = FAR_ROOF[0];
      g.set(x, y, c);
    }
  }
  // The little red arch over the road where it goes into the far town.
  const ah = Math.round(W * 0.27);
  for (const sx of [cx - ah, cx + ah - 2]) g.rect(sx, 10, 2, 12, LACQ[2]);
  g.rect(cx - ah - 3, 9, ah * 2 + 6, 2, LACQ[3]); g.rect(cx - ah - 4, 8, ah * 2 + 8, 1, BLACK[1]); g.rect(cx - ah, 13, ah * 2, 1, LACQ[1]);
  // A string of little lit lanterns across the street just this side of it.
  for (let x = 2; x < W - 2; x += 5) { const y = 25 + Math.round(Math.sin(Math.PI * x / W) * 3); g.set(x, y, x % 10 === 2 ? '#ffb860' : '#f06a4a'); g.set(x, y - 1, '#2a1c1a'); }
  return done(g);
}

// =====================================================================================================================
// THE SQUARE
// =====================================================================================================================
function noticeBoard() {
  const W = 32; const H = 46;
  const g = new Grid(W, H);
  // Posts.
  for (const x of [4, 26]) { g.rect(x, 10, 3, H - 10, WOOD[1]); g.set(x, 10, WOOD[3]); g.rect(x, 10, 1, H - 10, WOOD[2]); }
  // A little gabled roof.
  g.poly([[0, 10], [6, 3], [25, 3], [31, 10]], ROOF.conv);
  tiles(g, 1, 30, 4, 10, ROOF, 4);
  g.rect(6, 2, 20, 2, ROOF.ridge); g.rect(6, 2, 20, 1, ROOF.ridgeHi);
  petalsOn(g, 1, 30, 2, 9, 61, 0.06);
  // The board, and the bills all over it.
  g.rect(3, 12, 26, 20, WOOD[2]); g.rect(3, 12, 26, 1, WOOD[4]); g.rect(3, 31, 26, 1, WOOD[0]);
  for (let x = 3; x < 29; x += 5) g.rect(x, 13, 1, 18, WOOD[1]);
  bill(g, 5, 14, 9, 11, CH.red[1], CREAM[3], 5); g.rect(5, 14, 9, 3, CH.red[2]); g.rect(6, 15, 7, 1, CREAM[3]);
  bill(g, 15, 13, 6, 8, BLACK[1], CREAM[2], 9);
  bill(g, 22, 15, 6, 9, BLACK[1], '#e8dcc0', 13);
  bill(g, 14, 22, 8, 8, INDIGO[1], CREAM[3], 17);
  bill(g, 6, 26, 6, 5, BLACK[1], '#f0e0c8', 21);
  // The lost-cat bill: a ginger smudge.
  g.rect(16, 24, 3, 2, GINGER[2]); g.set(16, 23, GINGER[2]); g.set(18, 23, GINGER[2]);
  // A rail under the board, a brush pot hung on it.
  g.rect(2, 34, 28, 2, WOOD[1]); g.rect(2, 34, 28, 1, WOOD[3]);
  g.rect(22, 36, 4, 4, BAMBOO[1]); g.set(22, 36, BAMBOO[3]); g.set(23, 34, BLACK[0]); g.set(24, 33, BLACK[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function basin() {
  const W = 32; const H = 30;
  const g = new Grid(W, H);
  // The bamboo pipe on its post, on the left, dribbling in.
  g.rect(1, 6, 3, H - 8, BAMBOO[1]); g.rect(1, 6, 1, H - 8, BAMBOO[3]); for (let y = 10; y < H - 2; y += 6) g.rect(1, y, 3, 1, BAMBOO[0]);
  g.rect(1, 7, 10, 2, BAMBOO[2]); g.rect(1, 7, 10, 1, BAMBOO[3]); g.set(10, 8, BAMBOO[0]);
  for (let y = 9; y < 15; y++) g.set(10 + (y % 2), y, y % 2 ? WATER[3] : '#d8ecf8');
  // The trough: rough-hewn grey stone, rounded at the corners, the rim lit along the top.
  for (let y = 14; y < H - 1; y++) {
    const ins = y === 14 || y === H - 2 ? 1 : 0;
    for (let x = 4 + ins; x <= 30 - ins; x++) {
      const n = r(700 + x * 13 + y * 7);
      let c = y <= 15 ? STONE[4] : y <= 16 ? STONE[3] : n > 0.8 ? STONE[3] : n < 0.15 ? STONE[1] : STONE[2];
      if (x >= 28 && y > 16) c = STONE[1];
      if (x <= 5 && y > 16) c = STONE[3];
      g.set(x, y, c);
    }
  }
  // The water in it, petals afloat.
  g.rect(7, 15, 21, 2, WATER[1]); g.rect(7, 15, 21, 1, WATER[2]); g.set(12, 15, '#d8ecf8'); g.set(13, 15, WATER[3]);
  g.set(18, 16, PETAL[1]); g.set(24, 15, PETAL[2]);
  // A chip out of one corner, a crack, moss at the foot.
  g.set(30, 18, null); g.set(30, 19, null); g.line(16, 19, 18, 24, STONE[1]);
  for (const [x, y, c] of [[5, 27, 0], [6, 28, 1], [8, 28, 2], [26, 28, 1], [28, 27, 0], [29, 26, 2], [21, 28, 1]]) g.set(x, y, MOSS[c]);
  // The ginger cat, asleep along the rim: head on its paws at the right, tail curling over the front, a paw hanging.
  g.oval(19, 12, 7, 3, GINGER[2]); g.rect(13, 10, 12, 1, GINGER[3]); g.rect(14, 14, 11, 1, GINGER[1]);
  for (const x of [15, 18, 21, 24]) { g.set(x, 10, GINGER[1]); g.set(x, 11, GINGER[1]); }
  g.oval(27, 11, 3, 3, GINGER[2]); g.rect(26, 9, 3, 1, GINGER[3]);
  g.set(25, 7, GINGER[2]); g.set(25, 8, GINGER[2]); g.set(29, 7, GINGER[2]); g.set(29, 8, GINGER[2]); g.set(25, 8, '#f0a0a0');
  g.set(26, 11, BLACK[1]); g.set(28, 11, BLACK[1]); g.set(27, 13, '#f0a0a0');
  g.set(30, 12, CREAM[3]); g.set(30, 11, CREAM[3]);
  g.line(12, 12, 10, 15, GINGER[2]); g.line(11, 13, 9, 16, GINGER[1]); g.set(9, 17, GINGER[3]);
  g.rect(23, 15, 2, 4, GINGER[2]); g.set(23, 18, CREAM[3]); g.set(24, 18, CREAM[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// A red stall being put up. `half`: half the roof on; else a bare frame.
function stallUp(half = false) {
  const W = 48; const H = 58;
  const g = new Grid(W, H);
  // Posts and the top beam.
  for (const x of [4, 41]) { g.rect(x, 12, 3, H - 13, LACQ[2]); g.rect(x, 12, 1, H - 13, LACQ[4]); g.set(x + 2, 12, LACQ[0]); }
  g.rect(2, 12, 44, 3, LACQ[1]); g.rect(2, 12, 44, 1, LACQ[3]);
  if (half) {
    // The left half of the roof on, the right half bare rafters.
    tiles(g, 1, 24, 4, 11, ROOF, 0);
    g.rect(1, 3, 24, 2, ROOF.ridge); g.rect(1, 3, 24, 1, ROOF.ridgeHi);
    for (let x = 26; x < 46; x += 4) g.line(x, 11, x - 2, 4, WOOD[2]);
    g.rect(24, 4, 22, 1, WOOD[3]);
    petalsOn(g, 1, 24, 3, 10, 81, 0.05);
    // A short noren on the roofed half.
    g.rect(7, 15, 17, 6, INDIGO[1]); for (let x = 11; x < 24; x += 5) g.rect(x, 17, 1, 4, INDIGO[0]); g.rect(7, 15, 17, 1, INDIGO[2]);
  } else {
    // A bare frame: rafters only, a coil of rope over the beam.
    for (let x = 4; x < 46; x += 5) g.line(x, 11, x - 2, 5, WOOD[2]);
    g.rect(2, 5, 44, 1, WOOD[3]);
    g.oval(30, 15, 3, 2, BAMBOO[2]); g.oval(30, 15, 1, 1, null); g.set(30, 15, LACQ[1]);
  }
  // Counter and its skirt.
  g.rect(3, 36, 42, 4, WOOD[2]); g.rect(3, 36, 42, 1, WOOD[4]);
  g.rect(5, 40, 38, H - 42, LACQ[1]); for (let x = 7; x < 43; x += 6) g.rect(x, 40, 1, H - 42, LACQ[0]);
  if (half) {
    // The other half of the roofing, folded very neatly on the counter.
    g.rect(26, 31, 16, 5, ROOF.conv); g.rect(26, 31, 16, 1, ROOF.hi); g.rect(26, 33, 16, 1, ROOF.course);
    g.rect(8, 32, 12, 4, CREAM[2]); g.rect(8, 32, 12, 1, CREAM[3]); g.rect(8, 34, 12, 1, CREAM[1]);
  } else {
    // A rolled curtain, a hammer, the note: BACK IN A MINUTE.
    g.rect(6, 32, 18, 4, INDIGO[2]); g.rect(6, 32, 18, 1, INDIGO[3]); g.oval(23, 34, 2, 2, INDIGO[1]); g.set(23, 34, INDIGO[0]);
    g.rect(29, 34, 10, 2, WOOD[3]); g.rect(37, 32, 3, 4, IRON[2]); g.set(37, 32, IRON[3]);
    g.rect(31, 31, 6, 4, CREAM[3]); g.rect(32, 32, 4, 1, BLACK[1]); g.rect(32, 34, 3, 1, BLACK[1]);
  }
  // A plank leaning on the right post, a lantern not yet hung, sitting on the ground.
  g.line(44, H - 2, 47, 24, WOOD[3]); g.line(45, H - 2, 47, 28, WOOD[2]);
  chochin(g, 2, H - 12, 'red', { h: 7, w: 5, cord: 1 });
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function crates() {
  const W = 32; const H = 30;
  const g = new Grid(W, H);
  const crate = (x, y, w, h, seed) => {
    g.rect(x, y, w, h, WOOD[2]); g.rect(x, y, w, 1, WOOD[4]); g.rect(x, y + h - 1, w, 1, WOOD[0]);
    for (let yy = y + 3; yy < y + h - 1; yy += 4) g.rect(x, yy, w, 1, WOOD[1]);
    g.rect(x, y, 1, h, WOOD[3]); g.rect(x + w - 1, y, 1, h, WOOD[0]);
    g.rect(x + Math.floor(w / 2) - 2, y + Math.floor(h / 2) - 1, 5, 3, LACQ[1]); g.set(x + Math.floor(w / 2), y + Math.floor(h / 2), CREAM[3]);
    if (seed) g.set(x + 2, y + 2, PETAL[1]);
  };
  crate(1, 14, 16, 15, 1);
  crate(17, 18, 14, 11, 0);
  crate(4, 3, 12, 11, 1);
  // Lantern packets in the top crate, a paper carp poking out of the right one.
  for (let k = 0; k < 3; k++) { g.rect(5 + k * 4, 1, 3, 3, k % 2 ? CH.white[2] : CH.red[2]); g.set(5 + k * 4, 1, k % 2 ? CH.white[4] : CH.red[3]); }
  g.oval(24, 15, 5, 2, CH.red[2]); g.set(29, 14, CH.red[1]); g.set(29, 16, CH.red[1]); g.set(20, 15, CREAM[3]); g.set(21, 15, BLACK[0]); g.rect(23, 14, 4, 1, GOLD[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// A lantern post with a ladder up it and a pair of boots at the top. Footprint 2: the post in tile 0, the ladder's
// foot in tile 1.
const LADDER_LIGHTS = [];
function ladderPost() {
  const W = 32; const H = 84;
  const g = new Grid(W, H);
  // The post and its arm, the lantern hung from it (lit).
  g.rect(6, 10, 4, H - 12, WOOD[1]); g.rect(6, 10, 1, H - 12, WOOD[3]); g.rect(9, 10, 1, H - 12, WOOD[0]);
  g.rect(4, H - 4, 8, 4, STONE[2]); g.rect(4, H - 4, 8, 1, STONE[4]);
  g.rect(2, 12, 14, 2, WOOD[2]); g.rect(2, 12, 14, 1, WOOD[4]);
  g.rect(6, 6, 4, 4, ROOF.conv); g.rect(5, 6, 6, 1, ROOF.hi);
  LADDER_LIGHTS.push(chochin(g, 3, 14, 'red', { h: 9, w: 7, cord: 2 }));
  // The ladder leaning on the post, foot out to the right.
  for (const [x0, x1] of [[13, 27], [16, 30]]) g.line(x1, H - 2, x0, 16, WOOD[3]);
  for (let k = 0; k < 11; k++) { const t = k / 11; const y = Math.round(H - 6 - t * (H - 24)); const x = Math.round(27 - t * 14); g.rect(x, y, 4, 1, WOOD[2]); }
  // The boots at the top of it (the rest of him is somewhere above the picture's edge, saying "Nearly.").
  g.rect(14, 0, 3, 10, INDIGO[1]); g.rect(18, 0, 3, 8, INDIGO[1]); g.set(14, 0, INDIGO[2]);
  g.rect(13, 10, 5, 3, BLACK[1]); g.rect(17, 8, 5, 3, BLACK[1]); g.set(13, 10, BLACK[3]); g.set(17, 8, BLACK[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function carpCart() {
  const W = 40; const H = 34;
  const g = new Grid(W, H);
  // Handles out to the left.
  g.line(0, 24, 10, 22, WOOD[3]); g.line(0, 25, 10, 23, WOOD[1]);
  // The bed.
  g.rect(8, 18, 30, 6, WOOD[2]); g.rect(8, 18, 30, 1, WOOD[4]); g.rect(8, 23, 30, 1, WOOD[0]);
  // The heap of paper carp, mouths open.
  const fish = [[14, 15, CH.red], [24, 14, [GOLD[0], GOLD[1], GOLD[2], GOLD[3], '#fff4c0']], [32, 16, INDIGO], [19, 10, CH.white], [29, 9, CH.red], [23, 5, [BLACK[0], BLACK[1], BLACK[2], BLACK[3], CREAM[3]]]];
  for (const [cx, cy, c] of fish) {
    g.oval(cx, cy, 6, 3, c[2]); g.rect(cx - 5, cy - 2, 9, 1, c[3]);
    g.set(cx + 7, cy - 2, c[1]); g.set(cx + 7, cy + 2, c[1]); g.set(cx + 6, cy, c[1]);
    g.oval(cx - 6, cy, 1, 2, CREAM[3]); g.set(cx - 6, cy, BLACK[0]);
    g.set(cx - 3, cy - 1, CREAM[3]); g.set(cx - 3, cy - 1, BLACK[0]);
    for (let x = cx - 2; x < cx + 5; x += 2) g.set(x, cy + 1, c[1]);
  }
  // Two wheels.
  for (const cx of [14, 31]) { g.oval(cx, 27, 5, 5, WOOD[1]); g.oval(cx, 27, 3, 3, null); g.oval(cx, 27, 3, 3, WOOD[0]); g.oval(cx, 27, 1, 1, IRON[2]); g.line(cx - 3, 27, cx + 3, 27, WOOD[2]); g.line(cx, 24, cx, 30, WOOD[2]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function ribbonLine() {
  const W = 80; const H = 60;
  const g = new Grid(W, H);
  // Bamboo poles; the left one taller (one end is higher than the other).
  for (const [x, top] of [[3, 2], [75, 10]]) {
    g.rect(x, top, 3, H - top - 1, BAMBOO[1]); g.rect(x, top, 1, H - top - 1, BAMBOO[3]);
    for (let y = top + 6; y < H - 2; y += 9) g.rect(x, y, 3, 1, BAMBOO[0]);
    g.set(x + 1, top - 1, MOSS[2]); g.set(x, top - 2, MOSS[1]);
  }
  // The rope, sagging from high left to lower right.
  const ropeY = (x) => Math.round(4 + (x - 5) * 0.1 + Math.sin(Math.PI * (x - 5) / 70) * 6);
  for (let x = 5; x <= 75; x++) g.set(x, ropeY(x), TIMBER[2]);
  // Ribbons in five colours, long and lifting a little in the wind.
  for (let k = 0; k < 14; k++) {
    const x = 9 + k * 5; const y = ropeY(x) + 1; const [a, b] = RIBBONS[k % 5];
    const len = 6 + Math.floor(r(70 + k) * 6);
    for (let j = 0; j < len; j++) { const sx = x + Math.round(j * 0.45 + Math.sin(j / 2 + k) * 0.6); g.set(sx, y + j, j % 3 ? a : b); g.set(sx + 1, y + j, a); }
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// =====================================================================================================================
// THE CASTLE, far off over the roofs: hazed into the dusk (plum-grey plaster, slate-dark roofs), a few lit windows.
// =====================================================================================================================
const CASTLE_LIGHTS = [];
function farCastle() {
  const W = 96; const H = 116;
  const g = new Grid(W, H);
  const cx = 48;
  // Hazed by distance into the dusk: grey-mauve plaster, slate-dark roofs, the stone base nearly lost.
  const WALLC = ['#6e5c72', '#86728a', '#9c88a0', '#b2a0b4'];
  const RF = { trough: '#241c2e', conv: '#30263c', hi: '#43384f', end: '#5a4c66', course: '#1e1828', ridge: '#1a1424', ridgeHi: '#43384f', edge: '#140f1c' };
  const STO = ['#3a2e40', '#46384c', '#544458'];
  for (let y = 88; y < H; y++) { const ins = Math.round((H - y) * 0.4); g.rect(cx - 34 + ins, y, 68 - ins * 2, 1, STO[(y >> 2) % 2]); }
  for (let y = 90; y < H; y += 5) for (let x = cx - 30; x < cx + 30; x += 8) g.set(x + (y % 2) * 4, y, STO[2]);
  // Storeys from the bottom up: [eave y of the roof over it, half width of the storey, storey top y].
  const storeys = [[88, 30, 70], [66, 22, 50], [46, 15, 32], [28, 10, 16]];
  storeys.forEach(([base, half, top], i) => {
    g.rect(cx - half, top, half * 2, base - top, WALLC[2]);
    g.rect(cx - half, top, 2, base - top, WALLC[3]); g.rect(cx + half - 2, top, 2, base - top, WALLC[0]);
    // A dark timber band under each roof, and one lit window (the rest shuttered).
    g.rect(cx - half, top + 3, half * 2, 1, WALLC[0]);
    for (let x = cx - half + 4; x < cx + half - 4; x += 7) g.rect(x, base - 9, 3, 3, '#3a2c40');
    if (i === 1 || i === 2) { const x = cx + (i === 1 ? -9 : 4); g.rect(x, base - 9, 3, 3, '#ffcf78'); CASTLE_LIGHTS.push({ x: x + 1, y: base - 8 }); }
  });
  // The roofs: each a broad flared skirt over the storey below, the eave corners swept up hard.
  const roofs = [[70, 36, 6], [50, 28, 6], [32, 20, 6], [16, 15, 9]];
  roofs.forEach(([y, half, h], i) => {
    for (let k = 0; k <= h; k++) {
      const hw = Math.round(half - (h - k) * (i === 3 ? 1.1 : 1.6));
      for (let x = cx - hw; x < cx + hw; x++) {
        const m = ((x % 4) + 4) % 4;
        let c = m === 0 ? RF.trough : m === 2 ? RF.hi : RF.conv;
        if (k === h) c = m === 1 ? RF.end : RF.trough;
        if (x < cx - hw + 2) c = RF.hi;
        g.set(x, y - h + k, c);
      }
    }
    for (const s of [-1, 1]) { const ex = cx + s * half - (s > 0 ? 1 : 0); g.set(ex + s, y - 1, RF.end); g.set(ex + s * 2, y - 2, RF.hi); g.set(ex + s * 2, y - 3, RF.end); }
    // A little gable (chidori) on the two middle roofs.
    if (i === 1 || i === 2) { const gx = cx + (i === 1 ? 8 : -6); g.poly([[gx - 6, y - 2], [gx, y - h - 4], [gx + 6, y - 2]], RF.conv); g.line(gx - 6, y - 2, gx, y - h - 4, RF.end); g.line(gx, y - h - 4, gx + 6, y - 2, RF.edge); g.set(gx, y - h - 1, WALLC[3]); }
  });
  // The ridge on top and the golden fish at its ends.
  g.rect(cx - 7, 5, 14, 2, RF.ridge); g.rect(cx - 7, 5, 14, 1, RF.ridgeHi);
  for (const s of [-1, 1]) { const x = cx + s * 8 - (s > 0 ? 1 : 0); g.rect(x, 1, 2, 5, GOLD[1]); g.set(x, 1, GOLD[3]); g.set(x + s, 0, GOLD[2]); }
  outlineLit(g);
  return done(g);
}

// =====================================================================================================================
// THE NIGHT
// =====================================================================================================================
const STREAMER_LIGHTS = [];
function streamers() {
  const W = 80; const H = 62;
  const g = new Grid(W, H);
  for (const x of [3, 75]) {
    g.rect(x, 4, 3, H - 5, LACQ[2]); g.rect(x, 4, 1, H - 5, LACQ[4]); g.rect(x - 1, 2, 5, 2, GOLD[2]);
  }
  const ropeY = (x) => Math.round(6 + Math.sin(Math.PI * (x - 5) / 70) * 7);
  for (let x = 5; x <= 75; x++) g.set(x, ropeY(x), TIMBER[2]);
  // Streamers between the lanterns.
  for (let k = 0; k < 16; k++) {
    const x = 8 + k * 4.3; const y = ropeY(Math.round(x)) + 1; const [a, b] = RIBBONS[(k * 2) % 5];
    const len = 10 + Math.floor(r(170 + k) * 8);
    for (let j = 0; j < len; j++) { const sx = Math.round(x + Math.sin(j / 3 + k) * 1); g.set(sx, y + j, j % 4 ? a : b); }
  }
  for (let k = 0; k < 4; k++) {
    const x = 15 + k * 16;
    STREAMER_LIGHTS.push(chochin(g, x, ropeY(x) + 1, k % 2 ? 'white' : 'red', { h: 8, w: 7, cord: 1 }));
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function taiko() {
  const W = 32; const H = 36;
  const g = new Grid(W, H);
  // The stand: two splayed legs each side and a cross bar.
  g.line(4, H - 1, 9, 18, WOOD[1]); g.line(27, H - 1, 22, 18, WOOD[1]); g.line(5, H - 1, 10, 18, WOOD[2]); g.line(26, H - 1, 21, 18, WOOD[2]);
  g.rect(5, H - 8, 22, 2, WOOD[1]); g.rect(5, H - 8, 22, 1, WOOD[3]);
  // The drum, face on: the skin, its rim of tacks, the red body showing round it.
  g.oval(16, 15, 13, 12, LACQ[1]); g.oval(16, 15, 12, 11, LACQ[2]);
  g.oval(16, 15, 10, 9, CREAM[2]); g.oval(15, 14, 7, 6, CREAM[3]);
  for (let a = 0; a < 18; a++) { const t = (a / 18) * Math.PI * 2; g.set(Math.round(16 + Math.cos(t) * 11), Math.round(15 + Math.sin(t) * 10), GOLD[2]); }
  // The three commas (tomoe) in the middle.
  for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2 - 0.4; const x = Math.round(16 + Math.cos(t) * 3); const y = Math.round(15 + Math.sin(t) * 3); g.rect(x - 1, y - 1, 2, 2, LACQ[1]); g.set(x + Math.round(Math.cos(t + 1.6) * 2), y + Math.round(Math.sin(t + 1.6) * 2), LACQ[1]); }
  // The sticks across the top of the stand.
  g.line(6, 4, 14, 6, WOOD[4]); g.line(18, 6, 27, 3, WOOD[4]); g.set(6, 4, WOOD[2]); g.set(27, 3, WOOD[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function brollyPoster() {
  const W = 16; const H = 36;
  const g = new Grid(W, H);
  g.rect(7, 18, 2, H - 18, WOOD[1]); g.set(7, 18, WOOD[3]);
  g.rect(1, 2, 14, 18, WOOD[2]); g.rect(1, 2, 14, 1, WOOD[4]);
  g.rect(2, 3, 12, 16, CREAM[3]);
  // OLD BROLLY in red over a black umbrella.
  g.rect(3, 4, 10, 2, CH.red[2]);
  g.poly([[3, 11], [8, 7], [13, 11]], BLACK[1]); g.rect(3, 11, 11, 1, BLACK[0]); g.rect(8, 11, 1, 5, BLACK[0]); g.set(7, 16, BLACK[0]);
  g.rect(3, 17, 4, 1, CH.red[1]); g.rect(9, 17, 4, 1, CH.red[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The sprites ---
export const CHWA_PROP_SPRITES = {
  chwa_town_wall: townWall('a'),
  chwa_town_wall_b: townWall('b'),
  chwa_town_gate: townGate(),
  chwa_lane: lane(4),
  chwa_lane_2: lane(2),
  chwa_notice_board: noticeBoard(),
  chwa_basin: basin(),
  chwa_stall_bare: stallUp(false),
  chwa_stall_half: stallUp(true),
  chwa_crates: crates(),
  chwa_ladder_post: ladderPost(),
  chwa_carp_cart: carpCart(),
  chwa_ribbon_line: ribbonLine(),
  chwa_far_castle: farCastle(),
  chwa_streamers: streamers(),
  chwa_taiko: taiko(),
  chwa_brolly_poster: brollyPoster(),
};
export const CHWA_FOOTPRINTS = {
  chwa_town_wall: 4, chwa_town_wall_b: 4, chwa_town_gate: 8, chwa_lane: 4, chwa_lane_2: 2,
  chwa_notice_board: 2, chwa_basin: 2, chwa_stall_bare: 3, chwa_stall_half: 3, chwa_crates: 2, chwa_ladder_post: 2,
  chwa_carp_cart: 2, chwa_ribbon_line: 5, chwa_far_castle: 6, chwa_streamers: 5, chwa_taiko: 2, chwa_brolly_poster: 1,
};

// --- What glows at night (the shape of CHW_GLOWS: offsets from the sprite's foot centre). ---
const LANTERN_C = '255, 140, 80';
const WARM = '255, 170, 100';
const at = (lights, W, H, dyFix = 0) => lights.map((l) => ({ dx: l.x - W / 2, dy: l.y - H + dyFix, bloom: 9, strength: 0.8, flicker: 0.5, color: LANTERN_C }));
export const CHWA_GLOWS = {
  // The gate is sunk 24 px in its room, so its lights sit 24 px lower than the picture says.
  chwa_town_gate: at(GATE_LIGHTS, 128, 74, 24).concat([{ dy: -20, pool: 110, strength: 0.4, flicker: 0.3, color: LANTERN_C }]),
  chwa_ladder_post: at(LADDER_LIGHTS, 32, 84).concat([{ dx: -12, dy: -10, pool: 48, strength: 0.3, flicker: 0.3, color: LANTERN_C }]),
  chwa_streamers: at(STREAMER_LIGHTS, 80, 62).concat([{ dy: -20, pool: 90, strength: 0.32, flicker: 0.3, color: LANTERN_C }]),
  chwa_far_castle: CASTLE_LIGHTS.map((l) => ({ dx: l.x - 48, dy: l.y - 116, bloom: 5, strength: 0.45, flicker: 0.2, color: WARM })),
};
