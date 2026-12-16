// CHERRYWICK PROPS, PART C (draft, 16 Dec 2026): the canal bridge (ww_4) and its festival night (fn_4), the waterfront
// (ww_9) and the firework-maker's barge (fn_13). Drawn like cherrywickProps.js (the chw_ houses) and
// cherrywickConcept.js (the chwk_ kit): ashProps.js's Grid, 16 pixels to a tile, standing on the bottom edge, centred
// over the footprint. Own colour characters U+8000 to U+81FF (CHWC_PALETTE, merged into PROP_PALETTE in props.js).
// Every id starts `chwc_`; the number after each name is its width in tiles. Registered in props.js
// (CHWC_PROP_SPRITES, CHWC_FOOTPRINTS) and lamplight.js (CHWC_GLOWS).
//
// THE CANAL (ww_4, fn_4)
//   chwc_taiko_bridge (9; walkable, flat) the humped red drum bridge: a plank deck rising to a crown, vermilion rails
//                     with bronze caps on the end posts, the arch and its piles over the water. Put it on the row
//                     under the deck's last row, over `z` deck tiles (the deck is 3 rows, the arch the row below).
//   chwc_water_gate (9; decor) where the canal comes out under the town's garden wall: a plastered wall with a tile
//                     coping, a dark arched culvert with its wooden sluice raised, the water spilling out. On the wall row.
//   chwc_terrace_house (6; walkable, decor, flat) a corner house with a drying deck (monohoshi) on its roof: the deck's
//                     floor is drawn over the rows 4 and 3 above the house's foot, 4 tiles from column 1 (stand on it
//                     through invisible chwc_deck props). Flat, so whoever is up there is drawn over the house.
//   chwc_willow (1, crown 4 wide) a weeping willow; chwc_willow_b (1) a smaller one leaning right
//   chwc_worried_mask (1) a white mask on the rail by its string, brows up in the middle, a crack over one eye
//   chwc_washing_basket (1; flat) a basket of pegs and folded washing; chwc_rope_coil (1; flat) a coil of straw rope
//   chwc_mooring_post (1) a wooden pile with a straw rope round it; chwc_note_post (1) the same with a note pinned on
//   chwc_sign_board (1) a wooden notice board on a post under a little roof
//   chwc_rod (1; decor) a fishing rod over the rail, its line down to the water
//   chwc_umbrella_stand (2) oiled-paper umbrellas open on a stand outside the umbrella shop
//   chwc_lantern_rack (2) paper lanterns hung on a rack outside the lantern shop (they glow)
//   chwc_petals_water (2; decor) a raft of petals on the water; chwc_paper_boats (2; animation) folded paper boats
//   chwc_supper (1) somebody's supper on a little table: a covered bowl, a dish of sweets, a cup
//   BOATS, bow up the canal, standing on their bottom row (2 wide, 3 rows): chwc_punt (an open boat, its boards 12 up),
//   chwc_lantern_boat (an open boat loaded with paper carp and lanterns), chwc_houseboat (a little roofed yakatabune,
//   its roof 24 up, a grill on it; animation), chwc_rock_boat (12 up, a noodle pot, rocking; animation); and lying
//   across the water (3 wide, 2 rows): chwc_far_boat (its cabin roof 24 up, a grill on the stern; animation).
//   chwc_deck1 / _deck2 / _deck3 / _deck4: nothing to see (what you stand on is drawn by the boat or the deck).
// THE WATERFRONT (ww_9, fn_13)
//   chwc_lane_steps (4; walkable, flat) the lane up to the smiths' street: earth and log steps between bamboo
//                     fences, a little roofed gate at the top (over the sky band's `D` tiles, 6 rows)
//   chwc_kura_4 (4; decor) a white storehouse: plaster, a black-and-white tiled skirt, iron doors, a tile roof
//   chwc_boathouse_5 (5; decor) a boat-shed and net loft on the landing: open front, a boat inside, a loft over it
//   chwc_fire_shed (4) the firework-maker's shed: charred cedar boards, a tile roof, scorched, door at column 2
//   chwc_crane (2) a timber derrick on the landing: post, jib, block and rope, a crate hung under it
//   chwc_gull (1; decor) a grey-and-white gull sitting; chwc_gull_glide (2; decor, animation) one gliding
//   chwc_fishing_boat (5; walkable, flat) the boat moored out on the water: plank deck over 2 rows, hull below
//   chwc_anchor_charm (1; decor) a little brass anchor on a red cord
//   chwc_beacon (2) the harbour light: a wooden lantern tower on a timber base at the end of the pier (it glows)
//   chwc_keg (1) a powder keg (a hooped wooden tub with a red mark); chwc_crates (1) wooden boxes roped together
//   chwc_scorch / chwc_scorch_b (2; flat) old scorch marks on the ground
//   chwc_beach_boat (2) a little boat pulled up on the bank
//   chwc_barge (15; walkable, flat) the firework-maker's barge: deck over 4 rows, a red rail, lantern poles at the
//                     corners, a gangplank at columns 7-8 of the row above, the round bow over the last column
//   chwc_mortars (5; animation) seven numbered mortar tubes in a wooden rack, a fuse from each
//   chwc_test_crates (2) wooden crates with a TEST label; chwc_sand_buckets (1) buckets of sand; chwc_ointment (1)
//   one bucket with a paper label; chwc_tarp_heap (1; `_dig`, `_dug`) a straw mat over a heap of fire sand
//   chwc_cook_boat (3; animation) a little cook-boat: a stove, a noodle pot, a lantern on a pole

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHWC_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x8000;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x81ff) throw new Error(`cherrywickPropsC.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWC_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours (the town's own, as cherrywickProps.js) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const TIMBER = ['#22160f', '#33221a', '#4a3226', '#664634', '#86604a'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const CEDAR = ['#4a3020', '#6a4630', '#8a6040', '#aa7c54', '#c89a6c', '#e0b88a'];
const CHAR = ['#141014', '#1e181c', '#2a2226', '#3a3034', '#4c4044'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const LEAF = ['#2e5a2e', '#3e7a3a', '#5a9a48', '#82bc5e'];
const WILLOW = ['#2c4e22', '#3c6a2c', '#4e8236', '#66a044', '#86bc58', '#a8d474'];
const ROOFS = {
  grey: { trough: '#3e4350', conv: '#5a6170', hi: '#7c8494', end: '#9aa2b0', course: '#343844', ridge: '#2e323c', ridgeHi: '#6a7282', edge: '#262a32' },
  brown: { trough: '#5a3626', conv: '#7c4c36', hi: '#a06a4e', end: '#c08a6a', course: '#4a2c1e', ridge: '#3e2418', ridgeHi: '#8a5a44', edge: '#2e1a12' },
  dark: { trough: '#2e2e36', conv: '#45464f', hi: '#62646e', end: '#80828c', course: '#26262c', ridge: '#202026', ridgeHi: '#5a5c66', edge: '#18181c' },
};
const CH = {
  red: ['#5e1216', '#a8242a', '#d8443c', '#f07a5a', '#ffb890'],
  white: ['#a89c86', '#d8ccb0', '#f0e6cc', '#fff8e6', '#ffffff'],
};
const VERM = ['#6a1a14', '#a82a20', '#d8452e', '#f0704e', '#ff9c78'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const BRONZE = ['#3e4a3a', '#5a6e52', '#7e9670', '#a8bc90'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const BARK = ['#2e1c20', '#43292e', '#5e3c40', '#7e5458'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const IRON = ['#2a2a30', '#3e3e46', '#5a5a64', '#8a8a96', '#c4c4cc'];
const STRAW = ['#7a6030', '#a08040', '#c4a458', '#e0c47a', '#f4e0a4'];
const PAPER = ['#c8bca4', '#e4dac4', '#f4ecdc', '#fffaf0'];
const INDIGO = ['#1a2246', '#26346a', '#3a4e8c', '#5a72b0', '#8aa0d0'];
const UMB = { red: ['#7a1a1a', '#b8302a', '#e05a44', '#f88a6a'], blue: ['#1e3460', '#2e4e8a', '#4a72b4', '#7aa0d8'], ochre: ['#7a5014', '#b07a24', '#dca848', '#f4d080'], plum: ['#4a1e4a', '#743470', '#a05298', '#c880bc'], green: ['#1e4a2a', '#2e6e3a', '#4e9454', '#7ebc7a'] };
const WINDOW = ['#7a4a1e', '#d89a48', '#f8cc7a', '#fff0b8'];
const GULL = ['#4a4e58', '#7a808a', '#b4bac2', '#e4e8ec', '#ffffff'];
const SAND = ['#9a845e', '#b89e72', '#d4bc8c', '#ead6aa'];
const NOODLE = ['#c89a40', '#e8c060', '#f8e098'];
const CERAMIC = ['#6a7890', '#9aa8bc', '#d0d8e4', '#f4f6fa'];
const STEAM = ['rgba(255, 255, 255, 0.45)', 'rgba(255, 255, 255, 0.3)'];
const SMOKE = ['rgba(200, 196, 200, 0.5)', 'rgba(170, 166, 176, 0.35)'];
const SHADE = 'rgba(14, 10, 20, 0.30)';
const UNDER = 'rgba(10, 24, 40, 0.45)';
const UNDER_LT = 'rgba(10, 24, 40, 0.25)';
const RIPPLE = 'rgba(255, 255, 255, 0.55)';
const RIPPLE_LT = 'rgba(220, 240, 255, 0.35)';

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
// Outline only what isn't see-through (water shadows and ripples keep soft edges).
function outlineSolid(g) {
  const solid = (x, y) => { const c = g.get(x, y); return c && !c.startsWith('rgba'); };
  const edge = [];
  for (let y = -1; y <= g.h; y++) {
    for (let x = -1; x <= g.w; x++) {
      if (solid(x, y)) continue;
      const right = solid(x + 1, y); const below = solid(x, y + 1);
      if (!(solid(x - 1, y) || right || solid(x, y - 1) || below)) continue;
      edge.push([x, y, (right || below) && !solid(x - 1, y) && !solid(x, y - 1)]);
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
// A paper lantern (chochin) hung on a cord from (cx, y).
function chochin(g, cx, y, col = 'red', { h = 8, w = 7, cord = 2, sway = 0 } = {}) {
  const c = CH[col];
  for (let k = 0; k < cord; k++) g.set(cx, y + k, TIMBER[1]);
  const top = y + cord;
  g.rect(cx - 1 + sway, top, 3, 1, TIMBER[0]);
  for (let k = 0; k < h; k++) {
    const t = (k + 0.5) / h;
    const half = Math.max(1, Math.round((w / 2) * Math.sqrt(1 - (2 * t - 1) ** 2 * 0.75)));
    const yy = top + 1 + k;
    g.rect(cx - half + sway, yy, half * 2 + 1, 1, c[2]);
    g.set(cx - half + sway, yy, c[1]);
    g.set(cx + half + sway, yy, c[1]);
    g.set(cx - half + 1 + sway, yy, c[3]);
    if (k % 2 === 1) for (let x = cx - half + 1; x < cx + half; x++) if ((x + k) % 2) g.set(x + sway, yy, c[1]);
  }
  const mid = top + 1 + Math.floor(h / 2);
  if (col === 'white') { g.rect(cx - 1 + sway, mid - 1, 3, 2, CH.red[2]); } else { g.rect(cx + sway, mid - 2, 1, 4, c[4]); }
  g.rect(cx - 1 + sway, top + h + 1, 3, 1, TIMBER[0]);
  g.set(cx + sway, top + h + 2, GOLD[2]);
  return { x: cx + sway, y: mid };
}
// A tiled roof seen from the street (as cherrywickProps.js).
function roofFront(g, x0, x1, yTop, yEave, R, { inset = 3, ridge = true, seed = 1, petals = 0.018 } = {}) {
  const hgt = Math.max(1, yEave - yTop);
  for (let y = yTop; y <= yEave; y++) {
    const ins = Math.round(((yEave - y) / hgt) * inset);
    const a = x0 + ins; const b = x1 - ins;
    const fromEave = yEave - y;
    for (let x = a; x <= b; x++) {
      const k = (x - x0) % 4;
      let c = k === 0 ? R.trough : k === 2 ? R.hi : R.conv;
      if (fromEave % 5 === 4 && k !== 2) c = R.course;
      if (y === yEave) c = k === 1 || k === 2 ? R.end : R.trough;
      if (y === yEave && k === 1) c = R.hi;
      g.set(x, y, c);
    }
    g.set(a, y, R.edge); g.set(b, y, R.edge);
    if (y < yEave) g.set(a + 1, y, R.hi);
  }
  if (ridge) {
    const a = x0 + inset; const b = x1 - inset;
    g.rect(a - 1, yTop - 4, b - a + 3, 4, R.ridge);
    g.rect(a - 1, yTop - 4, b - a + 3, 1, R.ridgeHi);
    g.rect(a - 1, yTop - 2, b - a + 3, 1, R.course);
    for (const [ex, dir] of [[a - 2, -1], [b + 2, 1]]) {
      g.rect(ex - (dir > 0 ? 2 : 0), yTop - 6, 3, 6, R.ridge);
      g.set(ex + dir, yTop - 7, R.ridge); g.set(ex + dir * 2, yTop - 8, R.ridgeHi);
      g.set(ex - (dir > 0 ? 2 : 0), yTop - 6, R.ridgeHi);
    }
  }
  if (petals) petalsOn(g, x0, x1, yTop - 4, yEave - 1, seed, petals);
}
// Lattice (koshi) across a ground-floor bay.
function koshi(g, x, y, w, h, lit = false) {
  g.rect(x, y, w, h, lit ? WINDOW[1] : TIMBER[0]);
  for (let i = x; i < x + w; i += 2) g.rect(i, y, 1, h, TIMBER[3]);
  g.rect(x, y, w, 1, TIMBER[4]);
}
// The water a hull sits in: a darker band under it, ripples along the waterline.
function waterline(g, x0, x1, y, seed, f = 0) {
  for (let x = x0 - 2; x <= x1 + 2; x++) {
    if (!g.get(x, y)) g.set(x, y, UNDER);
    if (!g.get(x, y + 1) && x > x0 && x < x1) g.set(x, y + 1, UNDER_LT);
  }
  for (let x = x0 - 2; x <= x1 + 2; x += 3) {
    const xx = x + ((f + Math.floor(r(seed + x) * 3)) % 3);
    g.set(xx, y + 1 + ((x + f) % 2), r(seed + x * 7) < 0.5 ? RIPPLE : RIPPLE_LT);
  }
}
function rising(g, f, x, y, n, cols, len) {
  for (let k = 0; k < n; k++) {
    const p = (f * 3 + k * 4) % len;
    const sx = x + Math.round(Math.sin((p + k) * 0.8) * 2);
    g.set(sx, y - p, cols[k % cols.length]);
    if (p < len - 3) g.set(sx + 1, y - p, cols[(k + 1) % cols.length]);
  }
}
// A crown of blossom or leaves from blobs, lit from the top left, ragged at the edge.
function crown(g, blobs, cols, seed, { rag = 0.35 } = {}) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    let best = -1; let bi = -1;
    blobs.forEach(([bx, by, rx, ry], i) => { const e = 1 - (((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2); if (e > best) { best = e; bi = i; } });
    const rr = (r(seed + x * 17 + y * 29) - 0.5) * rag + (r(seed + Math.floor(x / 3) * 7 + Math.floor(y / 3) * 11) - 0.5) * 0.3;
    if (best + rr < 0.02) continue;
    const [bx, by, rx, ry] = blobs[bi];
    const nx = (x - bx) / rx; const ny = (y - by) / ry;
    const light = -nx * 0.55 - ny * 0.85 + (r(seed + x * 3 + y * 5) - 0.5) * 0.18 + (r(seed + Math.floor(x / 4) * 5 + Math.floor(y / 3) * 9) - 0.5) * 0.35;
    const n = cols.length;
    const idx = light > 0.75 ? n - 1 : light > 0.3 ? n - 2 : light > -0.15 ? n - 3 : light > -0.6 ? n - 4 : light > -1 ? 1 : 0;
    g.set(x, y, cols[Math.max(0, idx)]);
  }
}
// A tiny pixel font for a stencil or a number: 3 x 5.
const FONT = {
  T: ['111', '010', '010', '010', '010'], E: ['111', '100', '110', '100', '111'], S: ['111', '100', '111', '001', '111'],
  1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'],
  4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'],
  7: ['111', '001', '010', '010', '010'],
};
function text(g, x, y, s, c) {
  for (const ch of s) { const f = FONT[ch]; if (f) f.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') g.set(x + i, y + j, c); })); x += 4; }
}

// =====================================================================================================================
// THE CANAL
// =====================================================================================================================

// --- The humped red drum bridge (taiko-bashi), 9 wide: the deck from column 0 to 8 over rows 1 to 3 of the picture's
// 5, the crown lifted, the arch and its piles over the water in the last row. ---
function taikoBridge() {
  const W = 144; const H = 80;
  const g = new Grid(W, H);
  const lift = (x) => Math.round(Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 6) / (W - 13)))) * 12);
  const deckTop = (x) => 15 - lift(x);
  const deckBot = (x) => 62 - Math.round(lift(x) * 0.6);
  // Under the bridge first: the shadow on the water, the arch, the piles.
  for (let x = 14; x < W - 14; x++) {
    const b = deckBot(x);
    for (let y = b + 4; y < H; y++) g.set(x, y, y > H - 4 ? UNDER_LT : UNDER);
  }
  // The arch: a curved vermilion beam under the deck, the dark between it and the deck, piles down into the water.
  for (let x = 16; x < W - 16; x++) {
    const t = (x - 16) / (W - 33);
    const ay = Math.round(H - 3 - Math.sin(Math.PI * t) * 11);
    const b = deckBot(x);
    for (let y = b + 4; y < ay; y++) g.set(x, y, (x + y) % 7 === 0 ? TIMBER[2] : TIMBER[1]);
    g.set(x, ay, VERM[1]); g.set(x, ay - 1, VERM[2]); g.set(x, ay - 2, VERM[3]);
    if (ay + 1 < H) g.set(x, ay + 1, VERM[0]);
  }
  for (const px of [18, 40, 62, 81, 103, 125]) {
    const b = deckBot(px);
    for (let y = b + 4; y < H - 1; y++) { g.set(px, y, TIMBER[2]); g.set(px + 1, y, TIMBER[1]); g.set(px - 1, y, TIMBER[3]); }
    g.set(px - 2, H - 2, RIPPLE); g.set(px + 2, H - 1, RIPPLE_LT); g.set(px + 3, H - 2, RIPPLE_LT);
  }
  // The abutments on the banks: timber cribbing with earth behind.
  for (const [x0, x1] of [[0, 14], [W - 15, W - 1]]) {
    for (let x = x0; x <= x1; x++) for (let y = deckBot(x) + 1; y < H - 6; y++) g.set(x, y, (y - deckBot(x)) % 4 === 0 ? CEDAR[0] : CEDAR[1]);
    for (let x = x0; x <= x1; x += 5) for (let y = deckBot(x) + 1; y < H - 6; y++) g.set(x, y, CEDAR[0]);
  }
  // The deck: planks across the way you walk, paler on the crown, the slopes in shade.
  for (let x = 0; x < W; x++) {
    const t = deckTop(x); const b = deckBot(x);
    const slope = lift(x + 1) - lift(x - 1);
    for (let y = t; y <= b; y++) {
      // Lit on the crown and the west slope (the light is from the top left), the east slope in shade.
      const h = lift(x) / 12;
      let c = slope < 0 ? (h > 0.75 ? CEDAR[3] : CEDAR[2]) : (h > 0.75 ? CEDAR[4] : CEDAR[3]);
      if (Math.abs(x - W / 2) < 10) c = CEDAR[4];
      if (x % 4 === 0) c = slope < 0 ? CEDAR[1] : CEDAR[2];
      else if (r(x * 7 + y * 13) < 0.04) c = CEDAR[5];
      if (y < t + 3) c = CEDAR[1];
      else if (y > b - 3) c = slope < 0 ? CEDAR[1] : CEDAR[2];
      g.set(x, y, c);
    }
    // A few petals blown onto it.
    for (let y = t + 2; y < b - 4; y++) if (r(x * 31 + y * 17 + 5) < 0.012) g.set(x, y, PETAL[Math.floor(r(x + y) * 3)]);
  }
  // The south fascia: a vermilion beam along the deck's near edge, a white edge stripe of capped beam ends.
  for (let x = 0; x < W; x++) {
    const b = deckBot(x);
    g.set(x, b + 1, VERM[3]); g.set(x, b + 2, VERM[2]); g.set(x, b + 3, VERM[1]);
    if (x % 9 === 4) { g.set(x, b + 2, GOLD[2]); g.set(x, b + 3, GOLD[1]); }
  }
  // A rail: posts and two rails following the deck's edge, bronze onion caps (giboshi) on the end posts.
  const rail = (base, hgt, near) => {
    const posts = [];
    for (let x = 3; x < W - 2; x += 12) posts.push(x);
    posts[posts.length - 1] = W - 4;
    for (let x = 3; x < W - 3; x++) {
      const y0 = base(x);
      g.set(x, y0 - hgt, VERM[3]); g.set(x, y0 - hgt + 1, VERM[2]); g.set(x, y0 - hgt + 2, VERM[1]);
      g.set(x, y0 - Math.round(hgt / 2), VERM[2]); g.set(x, y0 - Math.round(hgt / 2) + 1, VERM[1]);
      if (!near) g.set(x, y0, VERM[0]);
    }
    posts.forEach((px, i) => {
      const y0 = base(px);
      const end = i === 0 || i === posts.length - 1;
      g.rect(px - 1, y0 - hgt - (end ? 3 : 1), 3, hgt + (end ? 4 : 2), VERM[2]);
      g.rect(px - 1, y0 - hgt - (end ? 3 : 1), 1, hgt + (end ? 4 : 2), VERM[4]);
      g.set(px + 1, y0 - hgt, VERM[0]);
      if (end) {
        const cy = y0 - hgt - 4;
        g.rect(px - 2, cy - 1, 5, 2, BRONZE[1]); g.rect(px - 1, cy - 3, 3, 2, BRONZE[2]); g.set(px, cy - 4, BRONZE[3]); g.set(px, cy - 5, BRONZE[2]);
        g.set(px - 1, cy - 2, BRONZE[3]); g.rect(px - 2, cy + 1, 5, 1, BRONZE[0]);
      } else g.set(px, y0 - hgt - 2, GOLD[2]);
    });
  };
  rail((x) => deckTop(x) + 1, 10, false);
  rail((x) => deckBot(x) + 1, 9, true);
  outlineSolid(g);
  return done(g);
}

// --- Where the canal comes out under the garden wall, 9 wide, on the wall row. ---
function waterGate() {
  const W = 144; const H = 50;
  const g = new Grid(W, H);
  const wallTop = 14;
  // The wall: plaster over a stone-and-timber footing, a tile coping on top.
  g.rect(0, wallTop, W, H - wallTop, PLASTER[3]);
  for (let y = wallTop + 2; y < H - 8; y++) for (let x = 0; x < W; x++) if (r(x * 7 + y * 13 + 3) < 0.05) g.set(x, y, PLASTER[2]);
  g.rect(0, H - 9, W, 9, TIMBER[2]); for (let x = 0; x < W; x += 3) g.rect(x, H - 9, 1, 9, TIMBER[3]); g.rect(0, H - 9, W, 1, TIMBER[4]);
  for (let x = 0; x < W; x += 24) g.rect(x, wallTop, 3, H - wallTop - 9, TIMBER[2]);
  roofFront(g, -2, W + 1, wallTop - 6, wallTop + 1, ROOFS.dark, { inset: 0, ridge: false, seed: 51 });
  g.rect(0, wallTop - 9, W, 3, ROOFS.dark.ridge); g.rect(0, wallTop - 9, W, 1, ROOFS.dark.ridgeHi);
  // The culvert over the canal (columns 1 to 7): a wide timber-framed arch, dark inside, the sluice raised in it.
  const x0 = 18; const x1 = W - 19; const top = wallTop + 8;
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / (x1 - x0);
    const ay = Math.round(top + (1 - Math.sin(Math.PI * t)) * 10);
    for (let y = ay; y < H; y++) g.set(x, y, y > H - 6 ? '#0e1a24' : '#160e10');
    g.set(x, ay - 1, CEDAR[1]); g.set(x, ay - 2, CEDAR[3]); g.set(x, ay - 3, CEDAR[2]);
  }
  // The sluice: a plank gate hauled up into the arch on two ropes, dripping.
  g.rect(x0 + 18, top + 4, x1 - x0 - 36, 8, CEDAR[2]);
  for (let x = x0 + 18; x < x1 - 18; x += 6) g.rect(x, top + 4, 1, 8, CEDAR[0]);
  g.rect(x0 + 18, top + 4, x1 - x0 - 36, 1, CEDAR[4]);
  for (const rx of [x0 + 24, x1 - 24]) { g.rect(rx, top - 1, 1, 5, STRAW[1]); }
  for (let x = x0 + 20; x < x1 - 20; x += 5) g.set(x, top + 13 + (x % 2), RIPPLE_LT);
  // The water spilling out: a lip of foam and bright streaks at the foot.
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    g.set(x, H - 4, '#2a6a8a'); g.set(x, H - 3, x % 3 ? '#4a9ac0' : '#ffffff'); g.set(x, H - 2, x % 4 ? '#7ac0dc' : '#ffffff'); g.set(x, H - 1, x % 2 ? '#ffffff' : '#a8dcec');
  }
  // The wall's ends: a little more timber, a stone at the foot, moss.
  for (const sx of [0, W - 16]) { g.rect(sx, H - 9, 16, 9, STONE[2]); g.rect(sx, H - 9, 16, 1, STONE[4]); g.rect(sx + 5, H - 8, 1, 8, STONE[0]); g.rect(sx + 11, H - 8, 1, 8, STONE[0]); g.set(sx + 2, H - 9, MOSS[1]); g.set(sx + 13, H - 9, MOSS[2]); }
  // Ivy and blossom over the coping.
  for (let x = 2; x < W - 2; x++) if (r(x * 5 + 7) < 0.12) { g.set(x, wallTop + 2, LEAF[2]); g.set(x, wallTop + 3, LEAF[1]); if (r(x) < 0.5) g.set(x, wallTop + 4, LEAF[1]); }
  petalsOn(g, 0, W - 1, wallTop - 9, wallTop + 1, 57, 0.04);
  outlineLit(g);
  return done(g);
}

// --- The corner house with a drying deck (monohoshi) on its roof, 6 wide, 7 rows tall: the deck's floor is drawn over
// columns 1 to 4 of rows 2 and 3 (pixels 16..80 by 32..64). Flat (whoever's on the deck is drawn over it). ---
function terraceHouse() {
  const W = 96; const H = 112;
  const g = new Grid(W, H);
  const R = ROOFS.grey;
  // Ground storey (from y 74): posts, lattice, a door with a noren, a stone footing.
  g.rect(0, H - 4, W, 4, STONE[2]); g.rect(0, H - 4, W, 1, STONE[3]);
  for (let x = 0; x < W; x += 7) g.rect(x, H - 4, 1, 4, STONE[0]);
  g.rect(0, 74, W, H - 78, TIMBER[2]);
  koshi(g, 3, 80, 26, 26);
  koshi(g, 66, 80, 27, 26);
  // The door (no way in): shut lattice with an indigo noren over its top.
  g.rect(34, 78, 28, 30, TIMBER[1]); koshi(g, 36, 86, 24, 22);
  g.rect(34, 78, 28, 10, INDIGO[2]); for (let x = 34; x < 62; x += 7) g.rect(x, 78, 1, 10, INDIGO[0]);
  g.rect(34, 78, 28, 1, INDIGO[3]); g.rect(44, 81, 8, 5, PAPER[2]); g.set(47, 83, INDIGO[1]); g.set(48, 83, INDIGO[1]);
  for (const px of [0, 32, 63, W - 2]) { g.rect(px, 74, 2, H - 78, TIMBER[3]); g.set(px, 74, TIMBER[4]); }
  g.rect(0, 74, W, 2, TIMBER[3]); g.rect(0, 74, W, 1, TIMBER[4]);
  // Potted pine by the door, a lantern on a bracket.
  g.rect(64, H - 9, 7, 5, '#6a4a7a'); g.rect(64, H - 9, 7, 1, '#8a6a9a'); g.oval(67, H - 13, 4, 2, LEAF[1]); g.oval(66, H - 14, 2, 1, LEAF[3]);
  chochin(g, 30, 74, 'red', { h: 7, w: 5, cord: 2 });
  // The roof over the ground storey (a deep eave, the deck stands on it): front pitch from y 58 to 73.
  roofFront(g, 0, W - 1, 58, 73, R, { inset: 4, ridge: false, seed: 61, petals: 0.02 });
  g.rect(2, 74, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
  // The deck: posts up through the roof, a plank floor (y 30..63 over x 14..81), rails round three sides.
  for (const px of [16, 78]) { g.rect(px, 56, 3, 16, TIMBER[2]); g.rect(px, 56, 1, 16, TIMBER[3]); }
  for (const px of [36, 58]) { g.rect(px, 60, 2, 10, TIMBER[1]); }
  for (let y = 30; y < 62; y++) for (let x = 14; x < 82; x++) {
    let c = (x - 14) % 6 === 0 ? CEDAR[1] : (y % 9 === 0 ? CEDAR[2] : CEDAR[3]);
    if (r(x * 11 + y * 7) < 0.04) c = CEDAR[4];
    g.set(x, y, c);
  }
  g.rect(14, 61, 68, 2, CEDAR[1]); g.rect(14, 62, 68, 1, TIMBER[0]);
  // Rails: the back (north) rail, both sides; open at the front edge (you look down at the street from it).
  const railC = [TIMBER[1], TIMBER[2], TIMBER[3], WOOD[2]];
  g.rect(13, 22, 70, 2, railC[3]); g.rect(13, 24, 70, 1, railC[1]);
  for (let x = 13; x <= 82; x += 6) g.rect(x, 22, 1, 9, railC[2]);
  for (const sx of [12, 82]) { g.rect(sx, 22, 2, 40, railC[2]); g.rect(sx, 22, 1, 40, railC[3]); for (let y = 26; y < 60; y += 8) g.set(sx + (sx > 40 ? 1 : 0), y, railC[0]); }
  g.rect(12, 60, 3, 3, railC[1]); g.rect(81, 60, 3, 3, railC[1]);
  // Drying poles across the back, a yukata and a towel hung out.
  g.rect(16, 8, 1, 15, WOOD[2]); g.rect(79, 8, 1, 15, WOOD[2]);
  g.line(16, 9, 79, 9, '#d8c88a');
  g.rect(30, 10, 14, 11, INDIGO[2]); for (let y = 11; y < 21; y += 3) g.rect(30, y, 14, 1, INDIGO[4]); g.rect(36, 10, 2, 11, INDIGO[1]);
  g.rect(52, 10, 8, 8, PAPER[3]); g.rect(52, 17, 8, 1, PAPER[1]); g.set(55, 12, CH.red[2]);
  g.rect(64, 10, 6, 6, PETAL[1]); g.rect(64, 15, 6, 1, PETAL[0]);
  // Flowerpots along the side rails.
  for (const [px, c] of [[18, LEAF[2]], [76, PETAL[1]]]) { g.rect(px - 2, 52, 6, 5, '#8a5a3a'); g.rect(px - 2, 52, 6, 1, '#aa7a52'); g.oval(px + 1, 50, 3, 2, c); g.set(px, 49, c === LEAF[2] ? LEAF[3] : PETAL[3]); }
  // The house's side walls under the deck, set back (plaster), behind the roof at the corners.
  g.rect(0, 46, 12, 13, PLASTER[3]); g.rect(84, 46, 12, 13, PLASTER[3]);
  roofFront(g, 0, 11, 40, 46, R, { inset: 0, ridge: false, seed: 63 });
  roofFront(g, 84, W - 1, 40, 46, R, { inset: 0, ridge: false, seed: 65 });
  outlineLit(g);
  return done(g);
}

// --- Weeping willows: a gnarled trunk, long curtains of fine green strands. ---
function willow(lean = 0, big = true) {
  const W = big ? 64 : 52; const H = big ? 86 : 72;
  const g = new Grid(W, H);
  const cx = Math.floor(W / 2);
  const tTop = big ? 30 : 26;
  for (let y = tTop; y < H - 1; y++) {
    const w = 4 + (y > H - 8 ? Math.round((y - (H - 8)) * 0.8) : 0);
    const lx = Math.round(((H - y) / (H - tTop)) * lean * 6);
    g.rect(cx - 2 + lx, y, w, 1, BARK[1]); g.set(cx - 2 + lx, y, BARK[3]); g.set(cx + w - 3 + lx, y, BARK[0]);
    if (y % 6 === 0) g.set(cx + lx, y, BARK[0]);
  }
  const top = (x) => cx + Math.round(lean * 6);
  g.thick(top(), tTop + 2, top() - 14, tTop - 10, 2, BARK[1]);
  g.thick(top(), tTop + 2, top() + 15, tTop - 8, 2, BARK[1]);
  g.thick(top(), tTop, top() + 2, tTop - 16, 2, BARK[2]);
  // The canopy: a soft dome (outlined), then fine strands hanging down from it (soft, no outline).
  crown(g, [[top(), 14, big ? 22 : 18, 11], [top() - 14, 20, 12, 8], [top() + 14, 18, 12, 8]], [WILLOW[0], WILLOW[1], WILLOW[2], WILLOW[3], WILLOW[4], WILLOW[5]], big ? 711 : 733, { rag: 0.5 });
  outlineLit(g);
  const strands = [];
  for (let x = 1; x < W - 1; x++) {
    if (r(x * 13 + 5) < 0.3) continue;
    let startY = -1;
    for (let y = 0; y < H; y++) if (WILLOW.includes(g.get(x, y))) startY = y;
    if (startY < 0) continue;
    const len = Math.round(8 + r(x * 7 + 1) * (big ? 40 : 32) * (1 - 0.8 * Math.abs(x - top()) / W));
    strands.push([x, startY - Math.floor(r(x * 5) * 4), len]);
  }
  for (const [x, sy, len] of strands) {
    const bend = r(x * 3) < 0.5 ? -1 : 1;
    for (let k = 1; k < len && sy + k < H - 3; k++) {
      const xx = x + (k > len * 0.55 ? bend : 0);
      const cur = g.get(xx, sy + k);
      if (cur && (BARK.includes(cur) || cur === OUT || cur === OUT_LIT) && k < 4) continue;
      if (cur && BARK.includes(cur) && r(x + k) < 0.5) continue;
      g.set(xx, sy + k, k > len - 3 ? WILLOW[5] : k % 4 === 0 ? WILLOW[1] : (x + k) % 3 ? WILLOW[3] : WILLOW[4]);
      if (k % 5 === 2 && r(x * 11 + k) < 0.5) g.set(xx + bend, sy + k, WILLOW[4]);
    }
  }
  // A little early blossom caught in it.
  for (let k = 0; k < 6; k++) { const x = Math.floor(6 + r(k * 19 + 3) * (W - 12)); const y = Math.floor(8 + r(k * 23 + 7) * 30); if (g.get(x, y)) g.set(x, y, PETAL[k % 3]); }
  return done(g);
}

// --- The worried mask on the rail: white, brows up in the middle, a crack over one eye. ---
function worriedMask() {
  const g = new Grid(16, 22);
  g.line(5, 0, 8, 4, STRAW[1]); g.line(11, 0, 8, 4, STRAW[1]);
  g.oval(8, 12, 5, 7, PAPER[3]); g.oval(7, 11, 3, 5, '#ffffff');
  g.line(4, 9, 7, 7, OUT); g.line(9, 7, 12, 9, OUT);
  g.rect(5, 11, 2, 1, OUT); g.rect(10, 11, 2, 1, OUT);
  g.rect(7, 16, 3, 1, VERM[1]); g.set(6, 15, VERM[1]); g.set(10, 15, VERM[1]);
  g.set(4, 13, PETAL[1]); g.set(12, 13, PETAL[1]);
  g.line(11, 6, 12, 9, PAPER[0]); g.line(12, 9, 11, 12, PAPER[0]);
  outlineLit(g);
  return done(g);
}
function washingBasket() {
  const g = new Grid(16, 12);
  g.oval(8, 7, 7, 4, STRAW[1]); g.oval(8, 6, 6, 3, STRAW[2]); for (let x = 2; x < 15; x += 2) g.set(x, 8, STRAW[0]);
  g.oval(7, 5, 4, 2, PAPER[3]); g.rect(5, 4, 4, 1, INDIGO[2]); g.set(10, 5, PETAL[1]);
  for (const x of [3, 12]) { g.set(x, 3, WOOD[3]); g.set(x, 4, WOOD[2]); }
  outlineLit(g);
  return done(g);
}
function ropeCoil() {
  const g = new Grid(16, 10);
  g.oval(8, 5, 7, 4, STRAW[1]); g.oval(8, 5, 5, 3, STRAW[2]); g.oval(8, 5, 3, 2, STRAW[1]); g.oval(8, 5, 1, 1, STRAW[0]);
  for (let x = 2; x < 15; x += 3) g.set(x, 5, STRAW[3]);
  g.line(14, 5, 15, 1, STRAW[2]);
  outlineLit(g);
  return done(g);
}
function mooringPost(note = false) {
  const g = new Grid(16, 28);
  g.rect(5, 4, 6, 23, CEDAR[1]); g.rect(5, 4, 2, 23, CEDAR[3]); g.rect(10, 4, 1, 23, CEDAR[0]);
  g.oval(8, 4, 3, 1, CEDAR[4]); g.set(8, 4, CEDAR[2]);
  for (let y = 12; y < 17; y++) g.rect(4, y, 8, 1, y % 2 ? STRAW[1] : STRAW[2]);
  g.line(11, 15, 14, 19, STRAW[1]);
  g.set(6, 24, MOSS[1]); g.set(9, 25, MOSS[0]);
  if (note) { g.rect(4, 6, 8, 6, PAPER[3]); g.rect(4, 11, 8, 1, PAPER[1]); for (let y = 7; y < 11; y += 2) g.rect(5, y, 6, 1, PAPER[0]); g.set(8, 5, IRON[2]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// A notice board on a post under a little roof (tatefuda).
function signBoard() {
  const g = new Grid(16, 34);
  g.rect(7, 14, 2, 20, CEDAR[1]); g.rect(7, 14, 1, 20, CEDAR[3]);
  g.rect(1, 9, 14, 11, PAPER[2]); g.rect(1, 9, 14, 1, PAPER[3]); g.rect(1, 19, 14, 1, PAPER[0]);
  g.rect(1, 9, 1, 11, CEDAR[2]); g.rect(14, 9, 1, 11, CEDAR[2]);
  for (let y = 11; y < 18; y += 2) for (let x = 3; x < 13; x += 1) if (r(x * 5 + y * 3) < 0.6) g.set(x, y, OUT);
  g.rect(9, 15, 4, 3, VERM[2]);
  g.poly([[0, 9], [3, 5], [12, 5], [15, 9]], ROOFS.dark.conv); g.rect(0, 8, 16, 1, ROOFS.dark.end); g.line(3, 5, 12, 5, ROOFS.dark.hi);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function rod() {
  const g = new Grid(16, 30);
  g.line(2, 18, 13, 2, CEDAR[2]); g.line(3, 18, 13, 3, CEDAR[3]);
  g.line(13, 2, 13, 28, 'rgba(240, 240, 240, 0.6)');
  g.set(13, 26, VERM[2]); g.set(13, 25, PAPER[3]);
  g.set(12, 29, RIPPLE); g.set(14, 29, RIPPLE);
  return done(g);
}
// Oiled-paper umbrellas open on a stand: five of them, tilted, each its own colour.
function umbrellaStand() {
  const g = new Grid(32, 34);
  g.rect(2, 28, 28, 3, CEDAR[1]); g.rect(2, 28, 28, 1, CEDAR[3]); g.rect(4, 31, 2, 3, CEDAR[0]); g.rect(26, 31, 2, 3, CEDAR[0]);
  const umb = (cx, cy, rad, col) => {
    const c = UMB[col];
    for (let a = 0; a < 16; a++) {
      const t0 = Math.PI + (a / 16) * Math.PI; const t1 = Math.PI + ((a + 1) / 16) * Math.PI;
      g.poly([[cx, cy], [cx + Math.cos(t0) * rad, cy + Math.sin(t0) * rad * 0.75], [cx + Math.cos(t1) * rad, cy + Math.sin(t1) * rad * 0.75]], a % 2 ? c[2] : c[1]);
    }
    g.oval(cx, cy - Math.round(rad * 0.35), Math.max(1, Math.round(rad * 0.35)), 1, c[3]);
    g.rect(cx, cy, 1, 28 - cy, WOOD[3]); g.set(cx, cy - Math.round(rad * 0.75), c[0]);
    for (let x = cx - rad + 1; x < cx + rad; x += 2) g.set(x, cy, c[0]);
  };
  umb(8, 14, 8, 'red'); umb(24, 13, 8, 'blue'); umb(16, 18, 9, 'ochre'); umb(5, 24, 5, 'plum'); umb(27, 23, 5, 'green');
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// Paper lanterns on a rack outside the lantern shop: two rows of chochin on a bamboo frame.
function lanternRack() {
  const g = new Grid(32, 40);
  g.rect(2, 4, 2, 36, '#8a9a4a'); g.rect(28, 4, 2, 36, '#8a9a4a'); g.rect(2, 4, 1, 36, '#b4c46a');
  g.rect(1, 4, 30, 2, '#8a9a4a'); g.rect(1, 4, 30, 1, '#b4c46a'); g.rect(1, 18, 30, 1, '#7a8a3a');
  for (let y = 8; y < 40; y += 8) g.set(2, y, '#6a7a2a');
  [[8, 'red'], [16, 'white'], [24, 'red']].forEach(([x, c]) => chochin(g, x, 6, c, { h: 8, w: 6, cord: 1 }));
  [[8, 'white'], [16, 'red'], [24, 'white']].forEach(([x, c]) => chochin(g, x, 20, c, { h: 7, w: 5, cord: 1 }));
  g.rect(4, 34, 24, 5, PAPER[1]); g.rect(4, 34, 24, 1, PAPER[3]); for (let x = 5; x < 27; x += 3) g.rect(x, 35, 2, 4, x % 2 ? CH.red[2] : PAPER[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function petalsWater() {
  const g = new Grid(32, 12);
  for (let k = 0; k < 34; k++) {
    const x = Math.floor(3 + r(k * 13 + 1) * 26); const y = Math.floor(3 + r(k * 7 + 2) * 7 + Math.sin(x / 5) * 1.5);
    g.set(x, y, PETAL[k % 4]); if (k % 3 === 0) g.set(x + 1, y, PETAL[(k + 1) % 4]);
  }
  for (let k = 0; k < 5; k++) g.set(Math.floor(2 + r(k * 5 + 9) * 28), 10 + (k % 2), RIPPLE_LT);
  return done(g);
}
function paperBoats(f = 0) {
  const g = new Grid(32, 14);
  [[5, 8, PAPER[3]], [16, 5, PETAL[2]], [26, 9, '#cfe2ff']].forEach(([x, y, c], i) => {
    const b = (f + i) % 2;
    g.poly([[x - 4, y + b], [x + 4, y + b], [x + 2, y + 3 + b], [x - 2, y + 3 + b]], c);
    g.poly([[x - 1, y - 4 + b], [x + 2, y + b], [x - 1, y + b]], PAPER[2]);
    g.set(x - 3, y + 4 + b, RIPPLE); g.set(x + 3, y + 4 + b, RIPPLE_LT);
  });
  outlineSolid(g);
  return done(g);
}
// Somebody's supper on a little low table: a lacquered covered bowl, a dish of sakura sweets, a cup, a note.
function supper() {
  const g = new Grid(20, 20);
  g.rect(1, 9, 18, 3, VERM[1]); g.rect(1, 9, 18, 1, VERM[3]); g.rect(2, 12, 2, 6, CHAR[2]); g.rect(16, 12, 2, 6, CHAR[2]);
  g.oval(6, 7, 3, 2, CHAR[2]); g.oval(6, 6, 3, 2, VERM[2]); g.set(6, 4, GOLD[2]); g.set(5, 5, VERM[4]);
  g.oval(13, 8, 3, 1, CERAMIC[3]); g.set(12, 7, PETAL[1]); g.set(14, 7, PETAL[2]); g.set(13, 7, '#9ad07a');
  g.rect(16, 6, 2, 3, CERAMIC[2]); g.set(16, 6, '#6a8a3a');
  g.rect(9, 10, 4, 1, PAPER[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Boats. Bow up (north), standing on the bottom row: `rows` tall in tiles, the deck `lift` pixels up, so the
// stern's face (or a cabin's front) shows below the deck. Natural cedar, a raised prow (the misaki). ---
function hullNS(w, rows, lift, { cabin = false, bob = 0, seed = 0, f = 0, paint = VERM } = {}) {
  const W = w * 16;
  const top = 8;
  const H = top + rows * 16 + lift + 3;
  const g = new Grid(W, H);
  const y0 = top + bob;
  const y1 = top + rows * 16 + bob;
  // The hull from above: a sharp raised prow, the sides swelling out, a square stern.
  const hull = [[W / 2 - 1, y0 - 7], [W / 2 + 1, y0 - 7], [W - 2, y0 + 12], [W - 1, y1], [0, y1], [1, y0 + 12]];
  g.poly(hull, CEDAR[1]);
  // The stern's face: planks, a painted strake.
  g.rect(0, y1, W, lift, CEDAR[0]);
  for (let y = y1 + 3; y < y1 + lift; y += 4) g.rect(0, y, W, 1, TIMBER[2]);
  g.rect(0, y1, W, 2, paint[1]); g.rect(0, y1, W, 1, paint[2]);
  if (cabin) {
    // A roofed cabin (yakatabune): its roof is what you stand on; its front shows over the stern.
    g.poly([[W / 2 - 1, y0 - 1], [W - 3, y0 + 12], [W - 2, y1], [1, y1], [2, y0 + 12]], ROOFS.dark.conv);
    for (let y = y0 + 3; y < y1; y += 3) for (let x = 1; x < W - 1; x++) if (g.get(x, y) === ROOFS.dark.conv) g.set(x, y, ROOFS.dark.trough);
    for (let y = y0 + 1; y < y1; y++) { g.set(W / 2 - 1, y, ROOFS.dark.ridge); g.set(W / 2, y, ROOFS.dark.ridgeHi); }
    g.rect(1, y1 - 1, W - 2, 1, ROOFS.dark.end);
    // The cabin front: paper screens lit warm, a red curtain, the eave lanterns.
    g.rect(1, y1, W - 2, lift - 6, CHAR[2]);
    g.rect(3, y1 + 3, W - 6, lift - 11, WINDOW[2]);
    for (let x = 3; x < W - 3; x += 4) g.rect(x, y1 + 3, 1, lift - 11, CEDAR[1]);
    g.rect(3, y1 + 3 + Math.floor((lift - 11) / 2), W - 6, 1, CEDAR[1]);
    g.rect(1, y1, W - 2, 3, paint[2]); g.rect(1, y1, W - 2, 1, paint[3]);
    for (let x = 4; x < W - 3; x += 6) g.rect(x, y1 + 1, 3, 2, paint[1]);
    g.rect(0, y1 + lift - 6, W, 2, paint[1]); g.rect(0, y1 + lift - 6, W, 1, paint[2]);
  } else {
    // Open boards inside the gunwale, two thwarts.
    g.poly([[W / 2 - 1, y0 - 3], [W - 4, y0 + 13], [W - 4, y1 - 2], [3, y1 - 2], [3, y0 + 13], [W / 2 - 2, y0 - 3]], CEDAR[3]);
    for (let y = y0 + 4; y < y1 - 2; y += 3) g.rect(4, y, W - 8, 1, CEDAR[2]);
    g.line(W / 2, y0 - 7, W - 2, y0 + 12, CEDAR[4]); g.line(W / 2 - 1, y0 - 7, 1, y0 + 12, CEDAR[5]);
    g.rect(1, y0 + 12, 1, y1 - y0 - 12, CEDAR[4]); g.rect(W - 2, y0 + 12, 1, y1 - y0 - 12, CEDAR[2]);
    for (const t of [0.4, 0.75]) { const y = Math.round(y0 + rows * 16 * t); g.rect(3, y, W - 6, 3, CEDAR[4]); g.rect(3, y + 2, W - 6, 1, CEDAR[1]); }
  }
  // The prow post, standing up and forward.
  g.rect(W / 2 - 1, y0 - 9, 2, 5, CEDAR[2]); g.set(W / 2 - 1, y0 - 9, CEDAR[4]);
  g.line(W / 2, y0 - 9, W / 2 + 4, y0 - 6, STRAW[2]);
  waterline(g, 0, W - 1, H - 3 + bob, seed, f);
  return g;
}
// A grill on a boat: a little charcoal brazier on legs with skewers, smoke rising. `bx, by`: its foot.
function boatGrill(g, bx, by, f) {
  rising(g, f, bx + 5, by - 14, 3, SMOKE, 12);
  g.rect(bx + 1, by - 3, 2, 3, IRON[1]); g.rect(bx + 9, by - 3, 2, 3, IRON[1]);
  g.rect(bx, by - 7, 12, 4, IRON[2]); g.rect(bx, by - 7, 12, 1, IRON[3]);
  g.rect(bx + 1, by - 8, 10, 1, '#3a2016');
  for (let k = 0; k < 4; k++) g.set(bx + 2 + k * 2, by - 8, (k + f) % 3 ? '#7a2a14' : FIRE[2]);
  if (f % 2 === 0) { g.set(bx + 4, by - 9, FIRE[1]); g.set(bx + 4, by - 10, FIRE[2]); } else { g.set(bx + 8, by - 9, FIRE[1]); g.set(bx + 8, by - 10, FIRE[3]); }
  for (let k = 0; k < 3; k++) { g.line(bx + 1, by - 9 - k, bx + 11, by - 10 - k, CEDAR[3]); g.set(bx + 4 + k * 2, by - 10 - k, VERM[2]); g.set(bx + 6 + k * 2, by - 10 - k, GOLD[2]); }
}
function punt(f = 0) {
  const g = hullNS(2, 3, 12, { seed: 11, f });
  // A sack of rice and a coil of rope in it, a pole laid along it.
  g.oval(11, 22, 4, 3, STRAW[1]); g.oval(11, 21, 3, 2, STRAW[2]); g.rect(9, 19, 4, 1, STRAW[0]);
  g.oval(21, 42, 3, 2, STRAW[1]); g.oval(21, 42, 1, 1, STRAW[0]);
  g.line(25, 14, 25, 48, '#8a9a4a'); g.line(26, 14, 26, 48, '#b4c46a');
  outlineSolid(g);
  return done(g);
}
function lanternBoat(f = 0) {
  const g = hullNS(2, 3, 12, { seed: 17, f });
  // Loaded with paper carp, a stack of folded lanterns, a lantern on a pole at the stern.
  const carp = (x, y, c) => { g.rect(x, y, 7, 3, c[2]); g.rect(x, y, 7, 1, c[3]); g.set(x + 1, y + 1, OUT); g.poly([[x + 7, y], [x + 9, y - 1], [x + 9, y + 3], [x + 7, y + 2]], c[1]); };
  carp(5, 14, CH.red); carp(10, 19, [INDIGO[0], INDIGO[1], INDIGO[3], INDIGO[4]]); carp(6, 25, [GOLD[0], GOLD[1], GOLD[2], GOLD[3]]); carp(14, 30, CH.red); carp(5, 36, CH.white);
  for (let k = 0; k < 4; k++) { g.rect(18, 36 - k * 2, 9, 2, k % 2 ? CH.red[2] : PAPER[2]); g.rect(18, 36 - k * 2, 9, 1, k % 2 ? CH.red[3] : PAPER[3]); }
  g.rect(4, 45, 1, 12, '#8a9a4a'); chochin(g, 5, 43, 'red', { h: 6, w: 5, cord: 1 });
  outlineSolid(g);
  return { rows: done(g), H: g.h };
}
function houseboat(f = 0) {
  const g = hullNS(2, 3, 24, { cabin: true, seed: 23, f });
  // On the roof: the grill, a crate of skewers; lanterns hung along the eaves.
  boatGrill(g, 3, 36, f);
  g.rect(19, 40, 9, 6, CEDAR[3]); g.rect(19, 40, 9, 1, CEDAR[4]); g.line(20, 42, 27, 42, CEDAR[1]);
  for (let k = 0; k < 4; k++) g.set(20 + k * 2, 39, CEDAR[1]);
  for (const y of [18, 32]) { chochin(g, 1, y, 'red', { h: 5, w: 3, cord: 1, sway: f % 2 }); chochin(g, 30, y, 'red', { h: 5, w: 3, cord: 1, sway: -(f % 2) }); }
  outlineSolid(g);
  return done(g);
}
function rockBoat(f = 0) {
  const bob = f === 1 || f === 2 ? 1 : 0;
  const g = hullNS(2, 3, 12, { bob, seed: 37, f, paint: [INDIGO[0], INDIGO[1], INDIGO[2], INDIGO[3]] });
  const tilt = f === 1 ? 1 : f === 3 ? -1 : 0;
  rising(g, f, 15, 15 + bob, 3, STEAM, 12);
  g.rect(9, 30 + bob, 13, 4, IRON[1]); g.rect(10, 28 + bob, 11, 2, '#3a2016'); g.set(12, 28 + bob, FIRE[2]); g.set(18, 28 + bob, FIRE[1]);
  g.oval(15 + tilt, 24 + bob, 6, 3, IRON[2]); g.rect(9 + tilt, 24 + bob, 13, 5, IRON[2]); g.oval(15 + tilt, 24 + bob, 5, 2, NOODLE[1]);
  g.set(14 + tilt, 23 + bob, NOODLE[2]); g.set(17 + tilt, 24 + bob, VERM[2]); g.rect(9 + tilt, 24 + bob, 1, 5, IRON[3]);
  for (let k = 0; k < 3; k++) { g.rect(21, 46 - k * 2 + bob, 6, 2, CERAMIC[2]); g.rect(21, 46 - k * 2 + bob, 6, 1, CERAMIC[3]); }
  g.rect(5, 38 + bob, 1, 12, '#8a9a4a'); chochin(g, 6, 36 + bob, 'white', { h: 6, w: 5, cord: 1 });
  outlineSolid(g);
  return done(g);
}
// The far boat lies across the water (bow to the east): its cabin roof (2 rows deep) 24 up, the hull's side below.
function farBoat(f = 0) {
  const W = 48; const lift = 24; const top = 8;
  const H = top + 32 + lift + 3;
  const g = new Grid(W + 8, H);
  const y0 = top; const y1 = top + 32;
  // The hull: long side face, the bow sweeping up at the east end.
  g.poly([[0, y1], [W - 2, y1], [W + 6, y1 - 10], [W + 6, y1 - 6], [W, y1 + lift - 6], [2, y1 + lift - 4]], CEDAR[1]);
  for (let y = y1 + 3; y < y1 + lift - 4; y += 4) g.line(1, y, W - 1, y, TIMBER[2]);
  g.rect(0, y1, W, 2, GOLD[1]); g.rect(0, y1, W, 1, GOLD[2]);
  // The cabin: roof from above (2 rows), its long side with lit paper windows.
  g.rect(1, y0, W - 2, 32, ROOFS.brown.conv);
  for (let y = y0 + 2; y < y1; y += 3) g.rect(1, y, W - 2, 1, ROOFS.brown.trough);
  g.rect(1, y0 + 15, W - 2, 2, ROOFS.brown.ridge); g.rect(1, y0 + 15, W - 2, 1, ROOFS.brown.ridgeHi);
  g.rect(1, y1 - 1, W - 2, 1, ROOFS.brown.end);
  g.rect(2, y1 + 2, W - 6, 9, CHAR[2]); g.rect(4, y1 + 3, W - 10, 7, WINDOW[2]);
  for (let x = 4; x < W - 6; x += 4) g.rect(x, y1 + 3, 1, 7, CEDAR[1]);
  boatGrill(g, 32, 36, f);
  // A string of paper fish along the roof's edge, on two little posts, and a pole laid along the roof.
  g.rect(3, 6, 1, 10, CEDAR[3]); g.rect(26, 6, 1, 10, CEDAR[3]);
  for (let x = 4; x < 26; x++) g.set(x, 7 + Math.round(Math.sin(((x - 3) / 23) * Math.PI) * 2), STRAW[2]);
  for (let k = 0; k < 4; k++) { const x = 7 + k * 5; const y = 10 + Math.round(Math.sin(((x - 3) / 23) * Math.PI) * 2); g.rect(x - 1, y, 3, 2, k % 2 ? CH.red[2] : INDIGO[3]); g.set(x + 2, y, PAPER[3]); }
  g.line(4, 30, 26, 22, '#8a9a4a'); g.line(4, 31, 26, 23, '#6a7a2a');
  chochin(g, W + 4, y1 - 18, 'red', { h: 6, w: 5, cord: 1, sway: f % 2 });
  g.rect(W + 4, y1 - 20, 1, 2, CEDAR[2]);
  waterline(g, 0, W + 4, H - 3, 41, f);
  outlineSolid(g);
  // Trim to 48 wide with the prow hanging over the east edge: keep the full picture, centred over the 3-tile footprint.
  return done(g);
}
const blank = (w) => ['.'.repeat(w * 16)];

// =====================================================================================================================
// THE WATERFRONT
// =====================================================================================================================

// --- The lane up to the smiths' street (4 wide, 6 rows): earth and log steps between bamboo fences, a little roofed
// gate at the top. Flat: you walk over it. ---
function laneSteps() {
  const W = 64; const H = 96;
  const g = new Grid(W, H);
  const EARTH = ['#b08a5c', '#c6a072', '#cfa97a', '#dcbb8c'];
  // The earth lane, worn paler down the middle, log steps across it.
  for (let y = 10; y < H; y++) for (let x = 6; x < W - 6; x++) {
    const d = Math.abs(x - W / 2) / (W / 2 - 6);
    let c = d < 0.45 ? EARTH[3] : d < 0.8 ? EARTH[2] : EARTH[1];
    if (r(x * 13 + y * 7) < 0.06) c = EARTH[0];
    g.set(x, y, c);
  }
  for (let y = 22; y < H - 6; y += 12) { g.rect(7, y, W - 14, 3, CEDAR[2]); g.rect(7, y, W - 14, 1, CEDAR[4]); g.rect(7, y + 3, W - 14, 1, 'rgba(60, 36, 20, 0.4)'); for (let x = 9; x < W - 8; x += 11) g.set(x, y + 1, CEDAR[0]); }
  // Grass in over the lane's edges.
  for (let y = 10; y < H; y++) for (const side of [0, 1]) {
    const n = Math.round(2 + r(y * 3 + side) * 4);
    for (let k = 0; k < n; k++) g.set(side ? W - 7 - k : 6 + k, y, k === n - 1 ? '#8ccc5e' : '#6aae48');
  }
  // Bamboo fences up each side.
  for (const fx of [0, W - 6]) {
    for (let y = 14; y < H - 2; y++) g.rect(fx, y, 6, 1, (y % 6 === 0) ? '#6a7a2a' : '#9aac52');
    for (let y = 14; y < H - 2; y += 4) g.set(fx + 2, y, '#c4d47a');
    g.rect(fx, 14, 6, 1, '#c4d47a');
    for (let y = 20; y < H; y += 16) { g.rect(fx + 1, y, 4, 2, STRAW[1]); }
  }
  // The little gate at the top: two posts, a tie beam, a tiled roof, a lantern.
  g.rect(8, 6, 3, 24, CEDAR[1]); g.rect(W - 11, 6, 3, 24, CEDAR[1]); g.rect(8, 6, 1, 24, CEDAR[3]); g.rect(W - 11, 6, 1, 24, CEDAR[3]);
  g.rect(6, 12, W - 12, 3, CEDAR[2]); g.rect(6, 12, W - 12, 1, CEDAR[4]);
  roofFront(g, 2, W - 3, 3, 9, ROOFS.dark, { inset: 2, ridge: true, seed: 81, petals: 0.04 });
  chochin(g, W / 2, 15, 'red', { h: 6, w: 5, cord: 1 });
  outlineLit(g);
  return done(g);
}
// --- A white storehouse (kura): plaster, a black-and-white tiled skirt (namako), iron-studded doors, a little window
// with a shutter, a heavy tile roof. 4 wide, 6 rows. ---
function kura(seed = 1, door = true) {
  const W = 64; const H = 96;
  const g = new Grid(W, H);
  const R = ROOFS.dark;
  g.rect(2, 26, W - 4, H - 30, PLASTER[3]);
  for (let y = 28; y < H - 30; y++) for (let x = 3; x < W - 3; x++) if (r(seed * 7 + x * 11 + y * 5) < 0.05) g.set(x, y, PLASTER[2]);
  // The namako skirt: grey tiles set on the diagonal with white plaster joints.
  for (let y = H - 30; y < H - 4; y++) for (let x = 2; x < W - 2; x++) {
    const u = (x + y) % 8; const v = (x - y + 64) % 8;
    g.set(x, y, u === 0 || v === 0 ? PLASTER[4] : ((x + y) >> 3) % 2 ? '#3e4450' : '#4a505c');
  }
  g.rect(2, H - 31, W - 4, 2, CHAR[3]);
  g.rect(0, H - 4, W, 4, STONE[2]); g.rect(0, H - 4, W, 1, STONE[3]);
  // The window up under the eaves.
  g.rect(W / 2 - 6, 34, 12, 10, CHAR[1]); g.rect(W / 2 - 5, 35, 10, 8, '#2a2a30'); g.rect(W / 2 - 5, 35, 2, 8, PLASTER[1]); g.rect(W / 2 + 3, 35, 2, 8, PLASTER[1]);
  g.rect(W / 2 - 8, 32, 16, 2, PLASTER[4]); g.rect(W / 2 - 8, 44, 16, 1, PLASTER[1]);
  if (door) {
    // The doors: thick plastered leaves folded back, the dark doorway, a wooden lattice door shut in it.
    const dx = W / 2 - 10;
    g.rect(dx - 6, 50, 6, 40, PLASTER[2]); g.rect(dx + 20, 50, 6, 40, PLASTER[2]);
    g.rect(dx, 50, 20, 42, CHAR[2]); koshi(g, dx + 1, 52, 18, 40);
    g.rect(dx - 2, 48, 24, 2, CHAR[3]);
    for (const y of [56, 70, 84]) { g.set(dx - 4, y, IRON[3]); g.set(dx + 23, y, IRON[3]); }
  }
  // The family mark on the gable band, white on black.
  g.rect(4, 26, W - 8, 4, CHAR[2]); g.oval(10, 28, 2, 1, PLASTER[4]);
  roofFront(g, 0, W - 1, 8, 24, R, { inset: 3, seed: seed * 7 + 3 });
  g.rect(2, 25, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
  outlineLit(g);
  return done(g);
}
// --- A boat-shed with a net loft over it on the landing, 5 wide, 6 rows: an open front with a boat's prow inside,
// oars on the wall, a loft with its shutter propped open. ---
function boathouse() {
  const W = 80; const H = 96;
  const g = new Grid(W, H);
  const R = ROOFS.brown;
  g.rect(0, 24, W, H - 28, CEDAR[1]);
  for (let x = 0; x < W; x += 4) g.rect(x, 24, 1, H - 28, CEDAR[0]);
  g.rect(0, H - 4, W, 4, STONE[1]); g.rect(0, H - 4, W, 1, STONE[3]);
  // The loft: a shutter propped open, paper lanterns stored, a straw bundle.
  g.rect(16, 30, 48, 16, CHAR[2]); g.rect(16, 30, 48, 1, CEDAR[4]);
  g.poly([[14, 30], [66, 30], [70, 24], [10, 24]], CEDAR[3]); g.line(10, 24, 70, 24, CEDAR[5]);
  g.line(16, 30, 12, 36, CEDAR[2]); g.line(64, 30, 68, 36, CEDAR[2]);
  for (let k = 0; k < 4; k++) chochin(g, 22 + k * 11, 31, k % 2 ? 'white' : 'red', { h: 6, w: 5, cord: 1 });
  g.rect(0, 48, W, 3, CEDAR[3]); g.rect(0, 48, W, 1, CEDAR[5]);
  // The boat bay: dark inside, a boat's prow nosing out, oars on the wall, a hanging lantern.
  g.rect(6, 52, 50, H - 56, '#1a1214');
  g.poly([[20, H - 6], [40, H - 6], [44, H - 14], [36, 64], [26, 64], [18, H - 14]], CEDAR[3]);
  g.poly([[24, H - 10], [38, H - 10], [40, H - 14], [34, 68], [28, 68], [22, H - 14]], CEDAR[2]);
  g.rect(30, 60, 2, 6, CEDAR[4]);
  for (const ox of [10, 48]) { g.line(ox, 56, ox + 2, 84, CEDAR[4]); g.rect(ox + 1, 82, 3, 6, CEDAR[4]); }
  chochin(g, 31, 52, 'red', { h: 5, w: 4, cord: 2 });
  // The door at the side, shut, a noren over it.
  g.rect(60, 54, 16, H - 58, TIMBER[1]); koshi(g, 61, 62, 14, H - 66);
  g.rect(60, 54, 16, 9, INDIGO[2]); for (let x = 60; x < 76; x += 5) g.rect(x, 54, 1, 9, INDIGO[0]); g.rect(60, 54, 16, 1, INDIGO[3]);
  roofFront(g, 0, W - 1, 6, 22, R, { inset: 3, seed: 91 });
  g.rect(2, 23, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
  outlineLit(g);
  return done(g);
}
// --- The firework-maker's shed: charred cedar boards (yakisugi), a tile roof with a scorched corner, a red warning
// board, a fire bucket, door at column 2. 4 wide, 4 rows (and its roof above). ---
function fireShed() {
  const W = 64; const H = 80;
  const g = new Grid(W, H);
  const R = ROOFS.dark;
  g.rect(1, 30, W - 2, H - 33, CHAR[2]);
  for (let x = 1; x < W - 1; x += 5) g.rect(x, 30, 1, H - 33, CHAR[0]);
  for (let y = 31; y < H - 4; y++) for (let x = 2; x < W - 2; x++) if (r(x * 17 + y * 3) < 0.08) g.set(x, y, CHAR[4]);
  g.rect(1, 30, W - 2, 2, CEDAR[2]); g.rect(1, H - 6, W - 2, 3, CEDAR[1]);
  g.rect(0, H - 3, W, 3, STONE[1]); g.rect(0, H - 3, W, 1, STONE[3]);
  // The door (column 2, the doorway tile under it): a plank door, ajar, warm light at the gap.
  const dx = 34;
  g.rect(dx, 42, 14, H - 45, CHAR[1]); g.rect(dx + 1, 43, 12, H - 47, CEDAR[1]);
  for (let x = dx + 1; x < dx + 13; x += 3) g.rect(x, 43, 1, H - 47, CEDAR[0]);
  g.rect(dx + 12, 43, 1, H - 47, WINDOW[2]); g.rect(dx + 13, 43, 1, H - 47, WINDOW[1]);
  g.rect(dx + 3, 58, 2, 2, IRON[3]);
  // The warning board: red, with a white flame and three marks.
  g.rect(8, 40, 18, 14, VERM[1]); g.rect(8, 40, 18, 1, VERM[3]); g.rect(9, 41, 16, 12, VERM[2]);
  g.poly([[17, 43], [21, 49], [17, 51], [13, 49]], PAPER[3]); g.set(17, 47, VERM[2]); g.set(17, 48, GOLD[2]);
  // A little window with a shutter, smoke-stained above.
  g.rect(8, 58, 12, 8, CHAR[0]); g.rect(9, 59, 10, 6, WINDOW[1]); for (let x = 9; x < 19; x += 3) g.rect(x, 59, 1, 6, CHAR[1]);
  // Scorch over the door and up the wall; the roof's corner singed.
  for (let k = 0; k < 40; k++) { const x = dx - 4 + Math.floor(r(k * 7 + 1) * 22); const y = 32 + Math.floor(r(k * 11 + 3) * 12); g.set(x, y, '#0a0808'); }
  roofFront(g, -1, W, 10, 28, R, { inset: 4, seed: 99, petals: 0.01 });
  for (let k = 0; k < 30; k++) { const x = W - 22 + Math.floor(r(k * 5 + 2) * 20); const y = 10 + Math.floor(r(k * 9 + 4) * 16); if (g.get(x, y)) g.set(x, y, '#141010'); }
  g.rect(2, 29, W - 4, 1, 'rgba(20, 12, 10, 0.6)');
  outlineLit(g);
  return done(g);
}
// --- The timber derrick on the landing: a stout post on a cross foot, a jib out to the east with a block, the rope
// down to a crate in a sling. The jib's end (where Ves's hook catches) is 74 up over the east column. ---
function crane(f = 0) {
  const W = 32; const H = 98;
  const g = new Grid(W, H);
  const sw = f % 2;
  // The foot: crossed timbers, stones on them.
  g.rect(0, H - 6, W, 4, CEDAR[1]); g.rect(0, H - 6, W, 1, CEDAR[3]);
  g.oval(4, H - 7, 3, 2, STONE[2]); g.oval(27, H - 7, 3, 2, STONE[2]);
  // The post and its brace.
  g.rect(6, 18, 5, H - 22, CEDAR[2]); g.rect(6, 18, 2, H - 22, CEDAR[4]); g.rect(10, 18, 1, H - 22, CEDAR[0]);
  g.line(11, H - 20, 24, 26, CEDAR[1]); g.line(12, H - 20, 25, 26, CEDAR[2]);
  // The jib: out to the east, the block at its end.
  g.rect(4, 18, 26, 4, CEDAR[2]); g.rect(4, 18, 26, 1, CEDAR[4]); g.rect(4, 21, 26, 1, CEDAR[0]);
  g.rect(22, 22, 5, 5, IRON[2]); g.set(24, 24, IRON[4]);
  // The rope: from the post's winch up over the jib, down to the sling.
  g.rect(4, 56, 9, 6, CEDAR[1]); g.oval(8, 59, 3, 3, STRAW[1]); g.set(8, 59, STRAW[0]);
  g.line(8, 56, 8, 22, STRAW[2]);
  const cy = 60;
  g.line(24 + sw, 27, 24 + sw, cy - 6, STRAW[2]);
  g.line(24 + sw, cy - 6, 18 + sw, cy, STRAW[1]); g.line(24 + sw, cy - 6, 30 + sw, cy, STRAW[1]);
  // The crate: wooden, roped, a red paper label (DO NOT DROP).
  g.rect(17 + sw, cy, 14, 11, CEDAR[3]); g.rect(17 + sw, cy, 14, 1, CEDAR[5]); g.rect(17 + sw, cy + 5, 14, 1, CEDAR[1]);
  g.rect(20 + sw, cy + 2, 8, 6, VERM[2]); g.rect(21 + sw, cy + 3, 6, 1, PAPER[3]); g.rect(21 + sw, cy + 5, 4, 1, PAPER[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function gull(f = 0) {
  const g = new Grid(16, 14);
  g.oval(8, 9, 5, 3, GULL[3]); g.oval(7, 8, 3, 2, GULL[4]);
  g.oval(11, 6, 2, 2, GULL[4]); g.set(12, 6, OUT); g.rect(13, 7, 2, 1, GOLD[2]);
  g.rect(3, 8, 6, 2, GULL[2]); g.rect(2, 9, 3, 1, GULL[1]); g.set(2, 8, GULL[0]);
  g.set(7, 12, GOLD[1]); g.set(9, 12, GOLD[1]);
  if (f) { g.rect(4, 6, 5, 1, GULL[2]); }
  outlineLit(g);
  return done(g);
}
function gullGlide(f = 0) {
  const g = new Grid(32, 14);
  const up = f % 2 ? -2 : 1;
  g.oval(16, 7, 4, 2, GULL[4]); g.set(20, 6, GULL[4]); g.set(21, 7, GOLD[2]); g.set(20, 6, OUT);
  g.line(13, 7, 4, 7 + up, GULL[3]); g.line(13, 6, 5, 6 + up, GULL[2]); g.set(3, 7 + up, GULL[0]);
  g.line(18, 7, 27, 7 + up, GULL[3]); g.line(18, 6, 26, 6 + up, GULL[2]); g.set(28, 7 + up, GULL[0]);
  g.rect(11, 8, 2, 1, GULL[2]);
  outlineLit(g);
  g.rect(12, 12, 8, 1, 'rgba(10, 24, 40, 0.25)');
  return done(g);
}
// --- The fishing boat moored out on the water (5 wide): a plank deck over 2 rows (walkable over `z` tiles), the hull's
// side below it, the prow sweeping up to the east, a stern oar, a furled straw-mat sail along a boom. Put it on the row
// below the deck. ---
function fishingBoat() {
  const W = 80; const H = 54;
  const g = new Grid(W + 10, H);
  const y0 = 4; const y1 = 36;
  // The hull's side: planks, a dark wale, the prow sweeping up to the east.
  g.poly([[0, y1 - 2], [W - 2, y1 - 2], [W + 8, y1 - 16], [W + 9, y1 - 12], [W + 2, H - 6], [4, H - 5], [0, y1 + 6]], CEDAR[1]);
  for (let y = y1 + 2; y < H - 6; y += 4) g.line(1, y, W, y, CEDAR[0]);
  g.line(0, y1 - 1, W + 6, y1 - 14, CEDAR[4]); g.line(0, y1, W + 2, y1 - 6, CEDAR[3]);
  g.rect(0, y1 + 4, W, 2, TIMBER[1]);
  // The deck from above: planks across.
  for (let y = y0; y < y1 - 1; y++) for (let x = 1; x < W - 1; x++) g.set(x, y, x % 5 === 0 ? CEDAR[2] : (y % 7 === 0 ? CEDAR[3] : CEDAR[4]));
  g.rect(0, y0, W, 2, CEDAR[5]); g.rect(0, y0 + 2, W, 1, CEDAR[2]);
  g.poly([[W - 1, y0], [W + 8, y1 - 16], [W - 1, y1 - 2]], CEDAR[3]);
  // A hatch, a coil of rope, a furled sail on its boom along the deck, the stern oar.
  g.rect(40, 12, 14, 10, CEDAR[2]); g.rect(40, 12, 14, 1, CEDAR[5]); g.rect(41, 13, 12, 8, CEDAR[1]); g.rect(46, 13, 1, 8, CEDAR[3]);
  g.oval(60, 26, 4, 2, STRAW[1]); g.oval(60, 26, 2, 1, STRAW[0]);
  g.rect(6, 20, 30, 4, STRAW[2]); g.rect(6, 20, 30, 1, STRAW[3]); for (let x = 8; x < 36; x += 4) g.rect(x, 20, 1, 4, STRAW[0]);
  g.line(-1, 30, 6, 26, CEDAR[3]); g.line(0, 31, 6, 27, CEDAR[1]);
  g.rect(0, 30, 3, 6, CEDAR[2]);
  // A little bunting of flags from the bow post.
  waterline(g, 0, W + 2, H - 3, 51, 0);
  outlineSolid(g);
  return done(g);
}
function anchorCharm() {
  const g = new Grid(16, 14);
  g.line(8, 2, 8, 10, GOLD[2]); g.line(9, 2, 9, 10, GOLD[1]);
  g.rect(6, 4, 6, 1, GOLD[2]);
  g.oval(8, 1, 1, 1, GOLD[3]); g.set(8, 1, null);
  g.line(4, 8, 8, 11, GOLD[2]); g.line(13, 8, 9, 11, GOLD[1]); g.set(4, 7, GOLD[3]); g.set(13, 7, GOLD[2]);
  g.line(8, 0, 3, 2, VERM[2]); g.line(8, 0, 13, 3, VERM[1]); g.set(2, 3, VERM[2]);
  outlineLit(g);
  g.rect(4, 13, 9, 1, 'rgba(14, 10, 20, 0.3)');
  return done(g);
}
// --- The harbour light: a wooden lantern tower (a joyato) on a timber base at the end of the pier. ---
function beacon() {
  const W = 32; const H = 88;
  const g = new Grid(W, H);
  // A stepped timber base, the tower tapering up, the lantern room with paper windows, a little roof.
  g.rect(2, H - 10, 28, 8, CEDAR[1]); g.rect(2, H - 10, 28, 1, CEDAR[4]); g.rect(4, H - 14, 24, 4, CEDAR[2]); g.rect(4, H - 14, 24, 1, CEDAR[4]);
  for (let y = 36; y < H - 14; y++) { const w = Math.round(14 + (y - 36) * 0.14); g.rect(16 - Math.floor(w / 2), y, w, 1, y % 6 === 0 ? CEDAR[1] : CEDAR[2]); g.set(16 - Math.floor(w / 2), y, CEDAR[4]); }
  g.rect(12, 50, 8, 10, CHAR[2]); g.rect(13, 51, 6, 8, PAPER[1]); g.rect(15, 51, 1, 8, CEDAR[1]);
  g.rect(6, 34, 20, 3, CEDAR[1]); g.rect(6, 34, 20, 1, CEDAR[4]);
  g.rect(8, 18, 16, 16, CEDAR[0]); g.rect(9, 19, 14, 14, WINDOW[2]); g.rect(11, 21, 10, 10, WINDOW[3]);
  for (const x of [12, 16, 20]) g.rect(x, 19, 1, 14, CEDAR[1]); g.rect(9, 26, 14, 1, CEDAR[1]);
  g.poly([[3, 18], [9, 9], [23, 9], [29, 18]], ROOFS.dark.conv); g.rect(3, 17, 26, 2, ROOFS.dark.end); g.line(9, 9, 23, 9, ROOFS.dark.hi);
  for (let x = 5; x < 28; x += 3) g.set(x, 15, ROOFS.dark.trough);
  g.rect(14, 4, 4, 5, BRONZE[2]); g.set(15, 2, BRONZE[3]); g.set(16, 3, BRONZE[2]);
  chochin(g, 4, 18, 'red', { h: 5, w: 3, cord: 1 }); chochin(g, 28, 18, 'red', { h: 5, w: 3, cord: 1 });
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function keg() {
  const g = new Grid(16, 20);
  g.rect(2, 6, 12, 13, CEDAR[3]); g.rect(2, 6, 2, 13, CEDAR[4]); g.rect(12, 6, 2, 13, CEDAR[1]);
  for (let x = 4; x < 12; x += 3) g.rect(x, 6, 1, 13, CEDAR[2]);
  g.oval(8, 6, 6, 2, CEDAR[4]); g.oval(8, 6, 4, 1, CEDAR[2]);
  for (const y of [9, 16]) g.rect(2, y, 12, 1, '#7a8a3a');
  g.oval(8, 12, 2, 2, VERM[2]); g.set(8, 12, PAPER[3]);
  g.rect(7, 2, 1, 4, STRAW[2]); g.set(7, 1, STRAW[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function scorch(seed = 0) {
  const g = new Grid(32, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) {
    const d = ((x - 16) / 15) ** 2 + ((y - 8) / 7) ** 2 + (r(seed * 7 + x * 3 + y * 11) - 0.5) * 0.5;
    if (d < 0.35) g.set(x, y, 'rgba(20, 14, 12, 0.55)');
    else if (d < 0.8) g.set(x, y, 'rgba(30, 20, 16, 0.35)');
    else if (d < 1 && r(seed + x * 5 + y) < 0.4) g.set(x, y, 'rgba(40, 28, 20, 0.2)');
  }
  for (let k = 0; k < 6; k++) g.set(Math.floor(6 + r(seed + k * 9) * 20), Math.floor(4 + r(seed + k * 13) * 8), '#2a1a14');
  return done(g);
}
function crates() {
  const g = new Grid(16, 24);
  const box = (x, y, w, h) => { g.rect(x, y, w, h, CEDAR[3]); g.rect(x, y, w, 1, CEDAR[5]); g.rect(x, y + h - 1, w, 1, CEDAR[1]); g.rect(x, y, 1, h, CEDAR[4]); g.rect(x + w - 1, y, 1, h, CEDAR[1]); g.line(x + 1, y + 1, x + w - 2, y + h - 2, CEDAR[2]); };
  box(1, 12, 14, 11); box(3, 3, 11, 9);
  g.rect(5, 6, 6, 4, PAPER[2]); g.rect(6, 7, 4, 1, VERM[2]);
  g.line(1, 17, 14, 17, STRAW[2]); g.line(3, 7, 13, 7, STRAW[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function beachBoat() {
  const g = new Grid(32, 22);
  g.poly([[0, 12], [26, 12], [31, 6], [31, 9], [27, 18], [3, 18]], CEDAR[1]);
  g.poly([[1, 8], [26, 8], [30, 5], [27, 12], [1, 12]], CEDAR[3]);
  g.rect(2, 9, 23, 3, CEDAR[2]); for (let x = 6; x < 24; x += 7) g.rect(x, 8, 2, 4, CEDAR[4]);
  g.line(0, 12, 26, 12, CEDAR[4]);
  g.line(4, 15, 25, 15, CEDAR[0]);
  g.line(6, 4, 22, 10, '#8a9a4a');
  g.set(28, 3, CEDAR[2]); g.set(29, 2, CEDAR[3]);
  outlineLit(g);
  g.rect(3, 19, 24, 1, SHADE); g.rect(5, 20, 20, 1, 'rgba(14, 10, 20, 0.18)');
  return done(g);
}

// --- THE BARGE (15 wide): the deck over 4 rows (pixels 16..79 down from the gangplank's row), a red rail, lantern
// poles at the corners, a gangplank at columns 7-8 of the row above, the hull's side under the deck, the round bow
// over the last column. Put it on the row under the deck. ---
function barge() {
  const W = 240; const top = 26; const H = top + 16 + 64 + 18;
  const g = new Grid(W, H);
  const d0 = top + 16; const d1 = top + 16 + 64; // the deck's rows
  const bowX = W - 16;
  // The hull's side below the deck, the bow rounding up into the last column.
  for (let x = 0; x < W; x++) {
    const bow = x >= bowX - 8 ? Math.round(Math.sqrt(Math.max(0, 1 - ((x - (bowX - 8)) / 24) ** 2)) * 64) : 64;
    if (x >= bowX - 8 && bow <= 0) continue;
    const top2 = d0 + (64 - bow) / 2; const bot = d1 - (64 - bow) / 2;
    for (let y = Math.round(bot); y < Math.round(bot) + 14 && y < H - 3; y++) g.set(x, y, (y - Math.round(bot)) % 4 === 0 ? CEDAR[0] : CEDAR[1]);
    for (let y = Math.round(top2); y < Math.round(bot); y++) g.set(x, y, x >= bowX - 8 ? CEDAR[3] : CEDAR[3]);
  }
  // The deck: planks across, a few darker ones, tar seams.
  for (let y = d0; y < d1; y++) for (let x = 0; x < W; x++) {
    if (!g.get(x, y)) continue;
    let c = x % 6 === 0 ? CEDAR[1] : (r(x * 3 + Math.floor(y / 16) * 13) < 0.15 ? CEDAR[2] : CEDAR[3]);
    if ((y - d0) % 16 === 15) c = CEDAR[2];
    if (r(x * 17 + y * 5) < 0.02) c = CEDAR[4];
    g.set(x, y, c);
  }
  // A painted strake along the side, red and gold.
  for (let x = 0; x < W; x++) {
    let y = d1; while (y > d0 && !g.get(x, y)) y--;
    if (g.get(x, d1 + 1) || x < bowX) { g.set(x, d1, VERM[2]); g.set(x, d1 + 1, VERM[1]); if (x % 12 === 6) g.set(x, d1, GOLD[2]); }
  }
  // The rail round the deck: low red posts and a rail on the far side and the two ends.
  for (let x = 0; x < bowX - 4; x++) for (let y = d0 - 4; y < d0; y++) g.set(x, y, y === d0 - 4 ? CEDAR[4] : CEDAR[2]);
  for (let x = 2; x < bowX - 6; x++) { g.set(x, d0 - 6, VERM[3]); g.set(x, d0 - 5, VERM[2]); g.set(x, d0 - 1, VERM[1]); }
  for (let x = 2; x < bowX - 6; x += 10) { g.rect(x, d0 - 6, 2, 6, VERM[2]); g.set(x, d0 - 6, VERM[4]); }
  g.rect(0, d0 - 6, 2, 64, VERM[2]); g.rect(0, d0 - 6, 1, 64, VERM[4]);
  // The near rail: posts only, so the deck stays open (and the gangplank's gap).
  for (let x = 4; x < bowX - 6; x += 20) { if (x > 108 && x < 146) continue; g.rect(x, d1 - 6, 2, 6, VERM[2]); g.set(x, d1 - 6, VERM[4]); }
  // The gangplank: up from the deck over the row above (columns 7 and 8), cleats across it.
  for (let y = top; y < d0 + 4; y++) for (let x = 114; x < 142; x++) g.set(x, y, (y - top) % 4 === 0 ? CEDAR[2] : CEDAR[4]);
  g.rect(113, top, 1, 20, CEDAR[1]); g.rect(142, top, 1, 20, CEDAR[1]);
  // Lantern poles at the four corners, red and white lanterns on them; a banner on the stern pole.
  for (const [px, py] of [[4, d0 - 2], [bowX - 12, d0 - 2], [4, d1 - 2], [bowX - 12, d1 - 2]]) {
    g.rect(px, py - 24, 2, 24, CEDAR[1]); g.set(px, py - 24, CEDAR[4]);
    g.rect(px - 4, py - 22, 10, 1, CEDAR[2]);
    chochin(g, px - 3, py - 21, 'red', { h: 6, w: 4, cord: 1 }); chochin(g, px + 4, py - 21, 'white', { h: 6, w: 4, cord: 1 });
  }
  g.rect(7, d0 - 26, 8, 18, INDIGO[2]); g.rect(7, d0 - 26, 8, 1, INDIGO[4]); g.rect(10, d0 - 22, 2, 10, PAPER[3]);
  // A rope coil, and petals blown onto the boards.
  for (let y = d0; y < d1; y++) for (let x = 2; x < bowX; x++) if (g.get(x, y) && r(x * 29 + y * 31) < 0.006) g.set(x, y, PETAL[Math.floor(r(x + y) * 3)]);
  waterline(g, 0, W - 2, H - 3, 71, 0);
  outlineSolid(g);
  return done(g);
}
// --- Seven numbered mortar tubes in a wooden rack (5 wide), a fuse curling from each; the fuses fizz in turn. ---
function mortars(f = 0) {
  const W = 80; const H = 44;
  const g = new Grid(W, H);
  g.rect(2, H - 12, W - 4, 8, CEDAR[1]); g.rect(2, H - 12, W - 4, 1, CEDAR[4]);
  g.rect(4, H - 4, 4, 4, CEDAR[0]); g.rect(W - 8, H - 4, 4, 4, CEDAR[0]);
  for (let k = 0; k < 7; k++) {
    const x = 6 + k * 10; const h = 22 + (k % 3) * 3;
    g.rect(x, H - 12 - h, 8, h, k % 2 ? '#8a9a4a' : '#9aac52'); g.rect(x, H - 12 - h, 2, h, '#c4d47a'); g.rect(x + 7, H - 12 - h, 1, h, '#5a6a2a');
    g.oval(x + 4, H - 12 - h, 3, 1, '#1a1410');
    for (const y of [H - 16, H - 12 - h + 6]) g.rect(x, y, 8, 1, STRAW[1]);
    g.rect(x + 1, H - 22, 6, 5, PAPER[3]); text(g, x + 2, H - 22, String(k + 1), OUT);
    // The fuse, and its spark when it's this one's turn.
    g.line(x + 6, H - 13, x + 9, H - 8, '#5a3a20');
    if ((f + k) % 4 === 0) { g.set(x + 9, H - 9, FIRE[3]); g.set(x + 10, H - 10, FIRE[4]); g.set(x + 8, H - 10, FIRE[2]); }
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function testCrates() {
  const g = new Grid(32, 26);
  const box = (x, y, w, h) => { g.rect(x, y, w, h, CEDAR[3]); g.rect(x, y, w, 1, CEDAR[5]); g.rect(x, y + h - 1, w, 1, CEDAR[1]); g.rect(x, y, 1, h, CEDAR[4]); g.rect(x + w - 1, y, 1, h, CEDAR[1]); };
  box(1, 12, 16, 13); box(16, 14, 15, 11); box(4, 2, 14, 10);
  for (const [x, y] of [[3, 16], [18, 17], [6, 4]]) { g.rect(x, y, 15, 7, PAPER[3]); text(g, x - 1 + 1, y + 1, 'TEST', VERM[1]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function bucket(x, y, g, fill, label = false) {
  g.rect(x, y, 10, 10, CEDAR[3]); g.rect(x, y, 2, 10, CEDAR[4]); g.rect(x + 8, y, 2, 10, CEDAR[1]);
  g.rect(x, y + 2, 10, 1, '#7a8a3a'); g.rect(x, y + 7, 10, 1, '#7a8a3a');
  g.oval(x + 5, y, 4, 1, fill); g.line(x, y - 1, x + 5, y - 5, CEDAR[2]); g.line(x + 9, y - 1, x + 5, y - 5, CEDAR[2]);
  if (label) { g.rect(x + 2, y + 3, 6, 4, PAPER[3]); g.rect(x + 3, y + 4, 4, 1, OUT); g.rect(x + 3, y + 6, 3, 1, OUT); }
}
function sandBuckets() {
  const g = new Grid(16, 22);
  bucket(0, 11, g, SAND[2]); bucket(6, 9, g, SAND[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function ointment() {
  const g = new Grid(16, 18);
  bucket(3, 6, g, '#f0e8d0', true);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// A straw mat (mushiro) over a heap of fire sand: whole, half dug, dug out.
function tarpHeap(stage = 0) {
  const g = new Grid(16, 16);
  if (stage < 2) {
    g.oval(8, 10, 7, 5, SAND[1]); g.oval(8, 9, 6, 4, SAND[2]);
    if (stage === 0) { g.oval(8, 9, 7, 4, STRAW[2]); for (let y = 6; y < 14; y += 2) g.rect(2, y, 12, 1, STRAW[1]); g.set(3, 13, SAND[3]); g.set(12, 12, SAND[3]); }
    else { g.poly([[1, 12], [5, 6], [10, 8], [6, 13]], STRAW[2]); g.oval(10, 10, 4, 3, SAND[3]); g.set(11, 9, '#1a1410'); g.set(9, 11, SAND[0]); }
  } else {
    g.oval(8, 11, 7, 4, SAND[1]); g.oval(8, 11, 4, 2, '#2a1e14'); g.poly([[0, 14], [3, 8], [7, 10], [4, 15]], STRAW[2]); g.set(13, 9, SAND[3]); g.set(14, 12, SAND[2]);
  }
  outlineLit(g);
  return done(g);
}
// A little cook-boat tied up past the barge (3 wide): a stove and noodle pot, a stack of bowls, a lantern on a pole.
function cookBoat(f = 0) {
  const W = 48; const H = 46;
  const g = new Grid(W, H);
  const y1 = 30;
  g.poly([[0, y1 - 14], [W - 6, y1 - 14], [W, y1 - 20], [W, y1 - 16], [W - 4, y1 + 6], [3, y1 + 7]], CEDAR[1]);
  g.poly([[2, y1 - 13], [W - 6, y1 - 13], [W - 2, y1 - 17], [W - 6, y1 - 2], [2, y1 - 2]], CEDAR[3]);
  for (let x = 6; x < W - 6; x += 5) g.rect(x, y1 - 13, 1, 11, CEDAR[2]);
  g.line(0, y1 - 14, W - 6, y1 - 14, CEDAR[4]);
  g.rect(8, y1 - 10, 12, 6, IRON[1]); g.rect(9, y1 - 11, 10, 1, FIRE[1 + (f % 2)]);
  g.oval(14, y1 - 14, 6, 2, IRON[2]); g.rect(8, y1 - 14, 13, 4, IRON[2]); g.oval(14, y1 - 14, 5, 1, NOODLE[1]);
  rising(g, f, 14, y1 - 18, 3, STEAM, 10);
  for (let k = 0; k < 3; k++) { g.rect(26, y1 - 6 - k * 2, 7, 2, CERAMIC[2]); g.rect(26, y1 - 6 - k * 2, 7, 1, CERAMIC[3]); }
  g.rect(36, 4, 1, y1 - 16, CEDAR[2]); chochin(g, 37, 4, 'red', { h: 7, w: 5, cord: 2, sway: f % 2 });
  waterline(g, 0, W - 2, H - 4, 91, f);
  outlineSolid(g);
  return done(g);
}

// --- The sprites ---
export const CHWC_PROP_SPRITES = {
  chwc_taiko_bridge: taikoBridge(),
  chwc_water_gate: waterGate(),
  chwc_terrace_house: terraceHouse(),
  chwc_willow: willow(0, true),
  chwc_willow_b: willow(0.6, false),
  chwc_worried_mask: worriedMask(),
  chwc_washing_basket: washingBasket(),
  chwc_rope_coil: ropeCoil(),
  chwc_mooring_post: mooringPost(false),
  chwc_note_post: mooringPost(true),
  chwc_sign_board: signBoard(),
  chwc_rod: rod(),
  chwc_umbrella_stand: umbrellaStand(),
  chwc_lantern_rack: lanternRack(),
  chwc_petals_water: petalsWater(),
  chwc_paper_boats: paperBoats(0),
  chwc_supper: supper(),
  chwc_punt: punt(0),
  chwc_lantern_boat: lanternBoat(0).rows,
  chwc_houseboat: houseboat(0),
  chwc_rock_boat: rockBoat(0),
  chwc_far_boat: farBoat(0),
  chwc_deck1: blank(1), chwc_deck2: blank(2), chwc_deck3: blank(3), chwc_deck4: blank(4),
  chwc_lane_steps: laneSteps(),
  chwc_kura_4: kura(3, true),
  chwc_kura_4b: kura(5, false),
  chwc_boathouse_5: boathouse(),
  chwc_fire_shed: fireShed(),
  chwc_crane: crane(0),
  chwc_gull: gull(0),
  chwc_gull_glide: gullGlide(0),
  chwc_fishing_boat: fishingBoat(),
  chwc_anchor_charm: anchorCharm(),
  chwc_beacon: beacon(),
  chwc_keg: keg(),
  chwc_scorch: scorch(3),
  chwc_scorch_b: scorch(11),
  chwc_crates: crates(),
  chwc_beach_boat: beachBoat(),
  chwc_barge: barge(),
  chwc_mortars: mortars(0),
  chwc_test_crates: testCrates(),
  chwc_sand_buckets: sandBuckets(),
  chwc_ointment: ointment(),
  chwc_tarp_heap: tarpHeap(0),
  chwc_tarp_heap_dig: tarpHeap(1),
  chwc_tarp_heap_dug: tarpHeap(2),
  chwc_cook_boat: cookBoat(0),
};

// --- Animations (named after the export: CHWC_HOUSEBOAT_SPRITES is 'chwc_houseboat') ---
export const CHWC_PAPER_BOATS_SPRITES = frames([0, 1].map((f) => paperBoats(f)));
export const CHWC_HOUSEBOAT_SPRITES = frames([0, 1, 2, 3].map((f) => houseboat(f)));
export const CHWC_ROCK_BOAT_SPRITES = frames([0, 1, 2, 3].map((f) => rockBoat(f)));
export const CHWC_FAR_BOAT_SPRITES = frames([0, 1, 2, 3].map((f) => farBoat(f)));
export const CHWC_LANTERN_BOAT_SPRITES = frames([0, 1, 2].map((f) => lanternBoat(f).rows));
export const CHWC_PUNT_SPRITES = frames([0, 1, 2].map((f) => punt(f)));
export const CHWC_CRANE_SPRITES = frames([0, 0, 1, 1].map((f) => crane(f)));
export const CHWC_GULL_SPRITES = frames([0, 0, 0, 1].map((f) => gull(f)));
export const CHWC_GULL_GLIDE_SPRITES = frames([0, 1].map((f) => gullGlide(f)));
export const CHWC_MORTARS_SPRITES = frames([0, 1, 2, 3].map((f) => mortars(f)));
export const CHWC_COOK_BOAT_SPRITES = frames([0, 1, 2, 3].map((f) => cookBoat(f)));

export const CHWC_FOOTPRINTS = {
  chwc_taiko_bridge: 9, chwc_water_gate: 9, chwc_terrace_house: 6, chwc_willow: 1, chwc_willow_b: 1, chwc_worried_mask: 1,
  chwc_washing_basket: 1, chwc_rope_coil: 1, chwc_mooring_post: 1, chwc_note_post: 1, chwc_sign_board: 1, chwc_rod: 1,
  chwc_umbrella_stand: 2, chwc_lantern_rack: 2, chwc_petals_water: 2, chwc_paper_boats: 2, chwc_supper: 1,
  chwc_punt: 2, chwc_lantern_boat: 2, chwc_houseboat: 2, chwc_rock_boat: 2, chwc_far_boat: 3,
  chwc_deck1: 1, chwc_deck2: 2, chwc_deck3: 3, chwc_deck4: 4,
  chwc_lane_steps: 4, chwc_kura_4: 4, chwc_kura_4b: 4, chwc_boathouse_5: 5, chwc_fire_shed: 4, chwc_crane: 2, chwc_gull: 1,
  chwc_gull_glide: 2, chwc_fishing_boat: 5, chwc_anchor_charm: 1, chwc_beacon: 2, chwc_keg: 1, chwc_scorch: 2, chwc_scorch_b: 2,
  chwc_crates: 1, chwc_beach_boat: 2, chwc_barge: 15, chwc_mortars: 5, chwc_test_crates: 2, chwc_sand_buckets: 1,
  chwc_ointment: 1, chwc_tarp_heap: 1, chwc_tarp_heap_dig: 1, chwc_tarp_heap_dug: 1, chwc_cook_boat: 3,
};

// --- What glows in the lamplit rooms (lamplight.js reads this by sprite name). From the middle of the prop's foot. ---
const LANTERN_C = '255, 140, 80';
const WARM = '255, 170, 100';
const L = (dx, dy, bloom = 8, strength = 0.75) => ({ dx, dy, bloom, strength, flicker: 0.5, color: LANTERN_C });
const POOL = (dy, pool, strength = 0.3, dx = 0) => ({ dx, dy, pool, strength, flicker: 0.3, color: WARM });
export const CHWC_GLOWS = {
  chwc_taiko_bridge: [L(-69, -66, 6, 0.4), L(69, -66, 6, 0.4)],
  chwc_terrace_house: [L(-18, -34), POOL(-20, 60)],
  chwc_lantern_rack: [L(-8, -28), L(0, -28), L(8, -28), L(-8, -14, 7), L(0, -14, 7), L(8, -14, 7), POOL(-10, 50)],
  chwc_houseboat: [L(-15, -40, 6), L(14, -40, 6), L(-15, -26, 6), L(14, -26, 6), { dy: -20, bloom: 12, strength: 0.5, flicker: 0.8, color: '255, 150, 70' }, POOL(-6, 56, 0.4)],
  chwc_rock_boat: [L(-10, -26, 7), POOL(-6, 44, 0.35)],
  chwc_far_boat: [L(24, -36, 7), { dx: 13, dy: -30, bloom: 10, strength: 0.5, flicker: 0.8, color: '255, 150, 70' }, { dx: -2, dy: -18, bloom: 14, strength: 0.4, flicker: 0.3, color: WARM }, POOL(-6, 60, 0.4)],
  chwc_lantern_boat: [L(-11, -20, 7), POOL(-6, 40, 0.3)],
  chwc_lane_steps: [L(0, -76, 8, 0.7), POOL(-60, 40, 0.3)],
  chwc_boathouse_5: [L(-18, -60, 6), L(-7, -60, 6), L(4, -60, 6), L(15, -60, 6), L(-9, -38, 7), POOL(-20, 70)],
  chwc_fire_shed: [{ dx: 13, dy: -18, bloom: 8, strength: 0.4, flicker: 0.6, color: '255, 160, 80' }],
  chwc_beacon: [{ dy: -62, bloom: 16, strength: 0.85, flicker: 0.4, color: '255, 190, 110' }, L(-12, -66, 6), L(12, -66, 6), POOL(-40, 90, 0.35)],
  chwc_barge: [L(-123, -78, 6), L(-116, -78, 6), L(91, -78, 6), L(98, -78, 6), L(-123, -14, 6), L(-116, -14, 6), L(91, -14, 6), L(98, -14, 6), POOL(-50, 140, 0.3)],
  chwc_cook_boat: [L(13, -32, 8), { dx: -10, dy: -18, bloom: 8, strength: 0.5, flicker: 0.9, color: '255, 140, 60' }, POOL(-8, 64, 0.4)],
  chwc_mortars: [{ dy: -12, bloom: 6, strength: 0.35, flicker: 1, color: '255, 190, 90' }],
};
