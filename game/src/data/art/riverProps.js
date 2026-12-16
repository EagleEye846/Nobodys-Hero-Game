// Props for Chapter 7's RIVER (area 4, "The River and the Ferry"): the tea house on its stilts over the water and
// its bench of steaming cups, the stone weir with the water pouring over it and the fish ladder stepping up beside
// it, the snag (a fallen trunk across a channel) and the petal jam packed against it (jammed, letting go, broken
// up), a fallen bough, leaning cherries over the water (Bramble can climb and shake them: treeClimb.js), the stone
// steps going up into the cedars at the foot of the temple hill and a cedar, reed clumps, a jetty post and a
// mooring stone with their iron rings, a coil of rope. Drawn with ashProps.js's painter (its palette, so the same
// characters), 16 pixels to a tile, standing on the bottom edge and centred over the footprint. Every id starts
// `rvf_`. (draft, 6 Dec 2026)
//
// Not here: the ferry and the weir boards (riverFerryProps.js, `rfy_`). The heron is the Paddy Steps' (`pds_heron`,
// animation 'pds_heron'): it stands in the shallows as well as in a paddy.
//
// Placing them (the footprints are in RVF_FOOTPRINTS):
// - The tea house (`rvf_tea_house`, 5 tiles, animation 'rvf_tea_house': steam from the kitchen window): put it on
//   the back row of its deck (jetty planks `=`), the rows behind it stilts (`9`), a row of stilts in front of the
//   deck, solid all along (7 Dec: the open doorway led nowhere; except in rf_3, where the doorway is a trap: a
//   cutscene on the door tile, rf_kitchen_door, and so `walkable: true, solidSides: 32` there); `rvf_body_5` on the rows
//   behind if they aren't solid already. Its bench (`rvf_tea_bench`, 2 tiles, animation 'rvf_tea_bench': the cups
//   steaming, too fast in the cold) goes on the deck in front.
// - The weir (`rvf_weir`, 5 tiles, animation 'rvf_weir') lies across a channel flowing DOWN the screen, over
//   water tiles: the water above it is the high pool, its foot the low one. The fish ladder (`rvf_fish_ladder`,
//   2 tiles, animation 'rvf_fish_ladder': the water spilling down, now and then a koi jumping it) stands beside
//   it, its bottom row level with the weir's.
// - The snag: `rvf_snag` (5 tiles) lies across a channel flowing down the screen; `rvf_snag_v` (2 tiles wide,
//   5 tall in the picture) across one flowing to the right. Over water: `walkable: true` (the water's solid).
// - The petal jam, upstream of the snag (`walkable: true, decor: true`):
//     across a channel flowing down:   rvf_jam (jammed)   rvf_jam_broken (broken up: a few loose rafts)
//       put it on the row above the snag, over the same columns (5 tiles)
//     across a channel flowing right:  rvf_jam_v         rvf_jam_v_broken
//       put it on the snag's bottom row, two tiles to its left (2 tiles)
//   animations: 'rvf_jam' / 'rvf_jam_v' (jammed: a slow heave, loop), 'rvf_jam_break' / 'rvf_jam_v_break' (it lets
//   go: cracks, splits, the rafts slide off and thin out; play once, 6 frames, ends on the broken look), and
//   'rvf_jam_drift' / 'rvf_jam_v_drift' (the broken rafts bobbing, loop).
//   The bough that falls on it: `rvf_fallen_bough` (3 tiles), shown after the shake's flag.
// - Leaning cherries (1 tile: the trunk's foot; the crown leans out over the water): `rvf_cherry_lean` (big,
//   leaning right), `rvf_cherry_lean_l` (leaning left), `rvf_cherry_lean_small`, `rvf_cherry_lean_small_l`. Stand
//   one on the bank tile at the water's edge. As a climb tree: `climbTrees: [{ x, y, ... }]` with the same x, y.
// - The steps into the cedars (`rvf_cedar_steps`, 4 tiles; `walkable: true, solidSides: 12`: the cedars either side
//   block, the steps between are open) and a cedar (`rvf_cedar`, 2 tiles) for the hill's foot.
// - Reeds: `rvf_reeds`, `rvf_reeds_small` (1 tile, solid; or use the tile `"`). Jetty post `rvf_jetty_post` (on the
//   planks, at a corner), mooring stone `rvf_mooring_stone` (on the bank), `rvf_rope_coil` (`walkable: true,
//   decor: true`).

import { AR_PALETTE, Grid, roll } from './ashProps.js';

export const RVF_PALETTE = AR_PALETTE;

const OUT = '#2a1e22';
const WOOD = ['#3e2a1e', '#5a3e2a', '#7a5638', '#9a7048', '#b88a5c'];
const CEDAR = ['#4a2e22', '#6a4230', '#84543c', '#9e6a4c'];
const GREY_WOOD = ['#4e4234', '#6a5a46', '#86745a', '#a08c70', '#bca88a'];
const STONE = ['#6e6862', '#8a847c', '#a8a298', '#c4beb4', '#dcd6cc'];
const MOSS = ['#4e7a3a', '#6e9a4c', '#8cb862'];
const THATCH = ['#6a5228', '#8a6c34', '#a88a44', '#c4a65a', '#dcc27a'];
const PLASTER = ['#d8ccb4', '#ece4d2', '#f6f0e4'];
const PAPER = ['#e6dac0', '#f2ead6', '#faf6ea'];
const PETAL = ['#f9a9c6', '#ffc6da', '#ffe2ec', '#ee8db2'];
const PETAL_DARK = ['#d8709a', '#c45a86', '#a84870'];
const CROWN = ['#f4b2cc', '#f7c2d6', '#ee9fbf', '#fbd3e1'];
const CROWN_DARK = '#c9729a';
const CROWN_DEEP = '#a65a80';
const CROWN_HI = '#fff0f5';
const BARK = ['#3e282e', '#4a3036', '#5a3a3e', '#7a5458'];
const INDIGO = ['#1e2848', '#2c3a68', '#3e5088', '#5a6ca4'];
const RED = ['#7a2a1e', '#a83a2a', '#c85a40', '#e08a64'];
const FELT = ['#8a1e22', '#b42a2e', '#d84a44'];
const WATER = ['#2e5e86', '#3d7fa8', '#5cb2da', '#94d4ee', '#d8f2fc'];
const FOAM = ['#c8e8f4', '#e6f6fc', '#ffffff'];
const STEAM = ['#e8eef2', '#f6f9fb', '#ffffff'];
const IRON = ['#2a2a30', '#44444c', '#66666e'];
const ROPE = ['#8a6a3a', '#b0905a', '#d6ba84'];
const REED = ['#3e6a32', '#4e7a3a', '#5e8c42', '#6e9c4a', '#a8c86a'];
const RUSH = ['#3e2618', '#5a3a24', '#7a5034'];
const CEDAR_GREEN = ['#1e3a2e', '#28483a', '#335a46', '#43705a', '#5a8a6e'];
const CEDAR_BARK = ['#4a2a1e', '#6a3a28', '#8a4e34', '#a8664a'];
const KOI = ['#e8642a', '#f8a060', '#ffffff', '#c8401a'];
const CLAY = ['#6a4a3a', '#8a6450', '#a8806a'];
const TEA = '#7a8a3a';

const flipRows = (rows) => rows.map((row) => [...row].reverse().join(''));
// Petals fallen on whatever's there: a few pink pixels on the top edge of things.
function petalsOn(g, x0, x1, seed, every = 3) {
  for (let x = x0; x < x1; x += every) {
    if (roll(seed + x) < 0.45) continue;
    for (let y = 0; y < g.h; y++) {
      if (!g.get(x, y) || g.get(x, y) === OUT) continue;
      g.set(x, y, PETAL[Math.floor(roll(seed + x * 7) * 4)]);
      break;
    }
  }
}
function post(g, x, y0, y1, w = 3, col = WOOD) {
  g.rect(x, y0, w, y1 - y0, col[2]);
  g.rect(x, y0, 1, y1 - y0, col[3]);
  g.rect(x + w - 1, y0, 1, y1 - y0, col[1]);
}
// A puff of steam rising from (x, y), `t` (0-3) how far through its rise; `fast` rises quicker and frays.
function steam(g, x, y, t, { tall = 10, lean = 1, fast = false } = {}) {
  const step = fast ? 3 : 2;
  for (let k = 0; k < 4; k++) {
    const h = ((t + k) % 4) * step + 1;
    if (h > tall) continue;
    const sx = Math.round(x + Math.sin((t + k) * 1.4) * 1 + (h / tall) * lean * 3);
    const sy = y - h;
    const col = STEAM[h > tall * 0.6 ? 0 : k % 2 ? 1 : 2];
    g.set(sx, sy, col);
    if (h < tall * 0.7) g.set(sx + 1, sy, STEAM[0]);
    if (h > 2 && k % 2) g.set(sx - 1, sy + 1, STEAM[0]);
  }
}
// An oval with a lit top and a dark underside.
function lump(g, cx, cy, rx, ry, cols) {
  g.oval(cx, cy + 1, rx, ry, cols[0]);
  g.oval(cx, cy, rx, ry, cols[1]);
  g.oval(cx - 1, cy - 1, Math.max(1, rx - 2), Math.max(1, ry - 2), cols[2]);
  if (cols[3]) g.oval(cx - 2, cy - 2, Math.max(1, rx - 4), Math.max(1, ry - 3), cols[3]);
}

// =====================================================================
// THE TEA HOUSE ON STILTS
// =====================================================================
// A little thatched tea house standing on its deck out over the water: a shaggy thatched hip roof with a ridge cap
// and petals caught in the straw, dark cedar boards to the sill and paper screens above, a doorway in the middle
// with an indigo split curtain (a white teacup on it), the kitchen window on the right pushed open with steam
// pouring out of it, a red paper lantern (unlit) hung on a hook under the eaves, and a board with a teacup painted
// on it (no words) on two pegs. f: the steam's beat (0-3).
function teaHouse(f = 0) {
  const W = 80;
  const H = 76;
  const g = new Grid(W, H);
  // The sill beam it stands on (over the deck's back row).
  g.rect(3, 71, W - 6, 5, GREY_WOOD[1]);
  g.rect(3, 71, W - 6, 1, GREY_WOOD[3]);
  g.rect(3, 75, W - 6, 1, GREY_WOOD[0]);
  // Cedar boards to the waist.
  g.rect(4, 56, W - 8, 15, CEDAR[1]);
  for (let x = 4; x < W - 4; x += 3) { g.rect(x, 56, 1, 15, CEDAR[0]); if (roll(x + 3) < 0.5) g.rect(x + 1, 58 + Math.floor(roll(x + 1) * 9), 1, 3, CEDAR[2]); }
  g.rect(4, 56, W - 8, 1, CEDAR[3]);
  // Paper screens above: a lattice over warm paper.
  g.rect(4, 38, W - 8, 18, PAPER[1]);
  for (let x = 4; x < W - 4; x += 5) g.rect(x, 38, 1, 18, WOOD[2]);
  for (let y = 38; y < 56; y += 6) g.rect(4, y, W - 8, 1, WOOD[2]);
  for (let i = 0; i < 12; i++) g.set(6 + Math.floor(roll(i * 3 + 1) * (W - 12)), 40 + Math.floor(roll(i * 7) * 14), PAPER[0]);
  g.rect(4, 37, W - 8, 2, WOOD[1]);
  g.rect(4, 55, W - 8, 1, WOOD[1]);
  for (const x of [4, 22, W - 25, W - 7]) post(g, x, 37, 71, 3, WOOD);
  // The kitchen window (right), its screen pushed open on the dark inside; a kettle's glow.
  const kx = 56;
  g.rect(kx, 41, 12, 11, WOOD[0]);
  g.rect(kx + 1, 42, 10, 9, '#2e221c');
  g.rect(kx + 1, 48, 10, 3, '#4a3426');
  g.oval(kx + 6, 47, 2, 2, IRON[1]); g.set(kx + 5, 46, IRON[2]); g.rect(kx + 3, 50, 6, 1, '#c86a2a');
  g.rect(kx + 8, 42, 3, 9, PAPER[0]);
  g.rect(kx - 1, 52, 14, 1, WOOD[2]);
  // The doorway, the curtain split in two, a white teacup on it.
  g.rect(31, 50, 18, 21, WOOD[1]);
  g.rect(33, 52, 14, 19, '#2a1e1a');
  g.rect(33, 64, 14, 7, '#3a2a22');
  g.rect(32, 52, 7, 9, INDIGO[2]); g.rect(41, 52, 7, 9, INDIGO[2]);
  g.rect(32, 52, 7, 1, INDIGO[3]); g.rect(41, 52, 7, 1, INDIGO[3]);
  g.rect(32, 60, 7, 1, INDIGO[1]); g.rect(41, 60, 7, 1, INDIGO[1]);
  // The cup, across the split: a bowl with a ring of steam.
  g.rect(36, 56, 8, 2, PAPER[2]); g.rect(37, 58, 6, 1, PAPER[2]); g.rect(38, 59, 4, 1, PAPER[1]);
  g.set(38, 54, PAPER[2]); g.set(40, 53, PAPER[2]); g.set(42, 54, PAPER[2]);
  g.rect(31, 51, 18, 1, WOOD[0]);
  // The board: a teacup painted on it, on two pegs in the beam over the left screen.
  g.set(10, 36, IRON[1]); g.set(18, 36, IRON[1]);
  g.line(10, 37, 9, 39, ROPE[1]); g.line(18, 37, 19, 39, ROPE[1]);
  g.rect(7, 40, 15, 9, CEDAR[2]); g.rect(7, 40, 15, 1, CEDAR[3]); g.rect(7, 48, 15, 1, CEDAR[0]);
  g.rect(11, 43, 7, 2, TEA); g.rect(12, 45, 5, 1, TEA); g.rect(18, 43, 1, 1, TEA);
  // The roof: thatch, hipped, eaves well out past the walls, shaggy at the edge, a ridge cap of bark and bamboo.
  g.poly([[0, 38], [W, 38], [W - 14, 9], [14, 9]], THATCH[2]);
  for (let y = 10; y < 38; y++) {
    const inset = Math.max(0, Math.round(14 - (y - 9) * 0.48));
    for (let x = inset; x < W - inset; x++) {
      const r = roll(x * 13 + y * 7);
      if (r < 0.2) g.set(x, y, THATCH[1]);
      else if (r > 0.86) g.set(x, y, THATCH[3]);
      // Long straw streaks down the slope.
      if ((x * 3 + Math.floor(y / 4)) % 7 === 0) g.set(x, y, THATCH[1]);
    }
    // The hips: the thatch turning the corner, darker.
    g.set(inset, y, THATCH[0]); g.set(inset + 1, y, THATCH[1]);
    g.set(W - inset - 1, y, THATCH[0]); g.set(W - inset - 2, y, THATCH[1]);
  }
  // The shaggy eave edge, cut thick.
  g.rect(0, 35, W, 4, THATCH[1]);
  g.rect(0, 35, W, 1, THATCH[3]);
  for (let x = 0; x < W; x++) { const d = Math.floor(roll(x * 5 + 2) * 3); g.rect(x, 39, 1, d, THATCH[d > 1 ? 0 : 1]); }
  // The ridge cap.
  g.rect(13, 6, W - 26, 5, CEDAR[1]); g.rect(13, 6, W - 26, 1, CEDAR[3]); g.rect(13, 10, W - 26, 1, CEDAR[0]);
  for (let x = 18; x < W - 16; x += 8) { g.rect(x, 4, 2, 8, '#7a8c3c'); g.set(x, 4, '#9cb052'); }
  g.rect(10, 4, 5, 4, CEDAR[0]); g.rect(W - 15, 4, 5, 4, CEDAR[0]); g.set(10, 3, CEDAR[2]); g.set(W - 11, 3, CEDAR[2]);
  // Moss in the old thatch, petals caught in it.
  for (let i = 0; i < 9; i++) { const x = 8 + Math.floor(roll(i * 11 + 4) * (W - 16)); const y = 22 + Math.floor(roll(i * 5 + 9) * 12); g.rect(x, y, 3, 1, MOSS[1]); g.set(x + 1, y - 1, MOSS[2]); }
  for (let i = 0; i < 26; i++) { const x = 6 + Math.floor(roll(i * 17 + 1) * (W - 12)); const y = 12 + Math.floor(roll(i * 23 + 5) * 26); g.set(x, y, PETAL[i % 4]); }
  // The lantern under the left eave, on a cord from an iron hook in the eave beam: red paper, unlit.
  g.set(27, 39, IRON[2]); g.set(27, 40, IRON[1]); g.set(27, 41, ROPE[0]);
  g.rect(25, 42, 5, 1, '#2a2020');
  g.oval(27, 46, 3, 4, RED[1]); g.rect(26, 43, 3, 7, RED[2]); g.set(25, 44, RED[0]); g.set(29, 48, RED[0]);
  g.rect(24, 45, 7, 1, RED[0]); g.rect(24, 48, 7, 1, RED[0]);
  g.rect(25, 50, 5, 1, '#2a2020');
  g.outline(OUT);
  // The steam out of the kitchen window, over the outline (it's air).
  steam(g, kx + 5, 43, f, { tall: 14, lean: 2 });
  steam(g, kx + 8, 42, (f + 2) % 4, { tall: 11, lean: 3 });
  return g.rows();
}

// The bench out on the deck: a low bench with its red felt cloth hanging over the sides, a tray on it with a clay
// teapot and two cups, steaming (too fast: it's cold), and a red paper parasol on its pole in a stone stand at the
// bench's end. f: the steam's beat (0-3).
function teaBench(f = 0) {
  const W = 32;
  const H = 46;
  const g = new Grid(W, H);
  // The parasol's stone stand and pole, the canopy over the bench.
  g.rect(2, 41, 6, 5, STONE[2]); g.rect(2, 41, 6, 1, STONE[3]); g.rect(2, 45, 6, 1, STONE[1]);
  g.rect(4, 8, 2, 34, '#c4a46a'); g.set(4, 8, '#e0c48a');
  const cx = 14;
  for (let y = 0; y < 11; y++) {
    const w = Math.round(3 + y * 1.45);
    const x0 = cx - w;
    for (let x = x0; x <= cx + w; x++) {
      const rib = (x - cx) % 4 === 0;
      g.set(x, y + 1, rib ? RED[0] : y > 8 ? RED[1] : (x + y) % 9 === 0 ? RED[3] : RED[2]);
    }
  }
  for (let x = cx - 18; x <= cx + 18; x++) if (x >= 0 && x < W && roll(x) < 0.7) g.set(x, 12, RED[0]);
  g.set(cx, 0, '#2a2020');
  // The ribs under the canopy to the pole.
  g.line(cx - 9, 11, 5, 15, '#c4a46a'); g.line(cx + 9, 11, 6, 15, '#c4a46a');
  // The bench: legs, seat, the red felt cloth over it.
  g.rect(9, 40, 2, 6, WOOD[1]); g.rect(28, 40, 2, 6, WOOD[1]);
  g.rect(8, 33, 23, 8, FELT[1]);
  g.rect(8, 33, 23, 2, FELT[2]);
  g.rect(8, 40, 23, 1, FELT[0]);
  for (let x = 9; x < 31; x += 4) g.set(x, 38, FELT[0]);
  // The tray, the teapot, two cups.
  g.rect(13, 31, 14, 3, WOOD[3]); g.rect(13, 31, 14, 1, WOOD[4]); g.rect(13, 33, 14, 1, WOOD[1]);
  g.oval(17, 28, 3, 3, CLAY[1]); g.rect(15, 26, 5, 1, CLAY[2]); g.set(17, 24, CLAY[0]); g.rect(20, 27, 2, 1, CLAY[1]); g.set(22, 26, CLAY[1]);
  g.line(14, 25, 20, 25, '#c4a46a');
  g.rect(23, 28, 3, 3, PAPER[2]); g.rect(23, 28, 3, 1, TEA);
  g.rect(11, 29, 3, 3, PAPER[2]); g.rect(11, 29, 3, 1, TEA);
  // A sweet on a little plate (the owner's secret one is on her tray; this is the house's).
  g.rect(27, 31, 3, 1, PAPER[1]); g.set(28, 30, PETAL[0]);
  g.outline(OUT);
  steam(g, 24, 27, f, { tall: 9, lean: 1, fast: true });
  steam(g, 12, 28, (f + 1) % 4, { tall: 8, lean: 1, fast: true });
  steam(g, 22, 24, (f + 2) % 4, { tall: 7, lean: 2 });
  return g.rows();
}

// =====================================================================
// THE WEIR AND THE FISH LADDER
// =====================================================================
// A wide stone weir across a channel flowing down the screen: the high pool still and glassy above it, petals
// riding toward the lip; the dressed coping stones; the water pouring over in a sheet, streaked and glossy; white
// water churning at its foot, spray. Squared stone abutments at each end. f: the pour's beat (0-3).
function weir(f = 0) {
  const W = 80;
  const H = 48;
  const g = new Grid(W, H);
  // The high pool: dark and smooth, the sky's light in a band, petals drifting to the lip.
  g.rect(0, 0, W, 14, WATER[1]);
  for (let y = 0; y < 14; y++) for (let x = 0; x < W; x++) if (roll(x * 7 + y * 31) < 0.06) g.set(x, y, WATER[2]);
  g.rect(0, 10, W, 2, WATER[2]);
  g.rect(0, 12, W, 2, WATER[3]);
  for (let i = 0; i < 14; i++) { const x = Math.floor(roll(i * 5 + f * 0.0) * (W - 2)); const y = 2 + ((Math.floor(roll(i * 9) * 10) + f * 2) % 11); g.set(x, y, PETAL[i % 4]); g.set(x + 1, y, PETAL[(i + 1) % 4]); }
  // The coping along the crest: dressed blocks under the glassy skin of water going over.
  for (let x = 0; x < W; x += 8) { g.rect(x, 14, 7, 4, STONE[2]); g.rect(x, 14, 7, 1, STONE[3]); g.rect(x + 7, 14, 1, 4, STONE[0]); }
  g.rect(0, 14, W, 2, WATER[3]);
  for (let x = 0; x < W; x++) if ((x + f * 2) % 6 === 0) g.set(x, 14, FOAM[2]);
  // The sheet pouring down the face: streaks running down, shifting each beat.
  for (let x = 0; x < W; x++) {
    const lane = (x * 5 + Math.floor(roll(x) * 7)) % 9;
    for (let y = 18; y < 36; y++) {
      const ph = (y - 18 + f * 4 + lane) % 9;
      let c = ph < 2 ? WATER[3] : ph < 5 ? WATER[2] : WATER[1];
      if (ph === 0 && roll(x * 3 + y) < 0.5) c = FOAM[1];
      if (y > 30 && roll(x * 11 + y * 3 + f) < 0.35) c = FOAM[0];
      g.set(x, y, c);
    }
  }
  // The foot: white water churning, bubbles, spray thrown up, thinning into the low pool.
  for (let y = 34; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const r = roll(x * 17 + y * 5 + f * 101);
      const fade = (y - 34) / (H - 34);
      if (r < 0.75 - fade * 0.6) g.set(x, y, r < 0.3 ? FOAM[2] : r < 0.55 ? FOAM[1] : FOAM[0]);
      else if (fade < 0.7 && r < 0.9) g.set(x, y, WATER[3]);
    }
  }
  for (let i = 0; i < 16; i++) { const x = Math.floor(roll(i * 13 + f * 7) * W); const y = 30 + Math.floor(roll(i * 3 + f) * 6); g.set(x, y, FOAM[2]); }
  // The abutments: squared stone at each end, a little taller, moss where the spray reaches.
  for (const ax of [0, W - 6]) {
    g.rect(ax, 8, 6, 34, STONE[2]);
    for (let y = 8; y < 42; y += 5) { g.rect(ax, y, 6, 1, STONE[1]); g.set(ax + ((y / 5) % 2 ? 3 : 1), y + 2, STONE[1]); }
    g.rect(ax, 8, 6, 1, STONE[4]); g.rect(ax, 9, 6, 1, STONE[3]);
    g.rect(ax + (ax ? 0 : 5), 8, 1, 34, ax ? STONE[3] : STONE[0]);
    for (let y = 30; y < 42; y += 2) g.set(ax + 1 + (y % 4), y, MOSS[1]);
  }
  g.outline(OUT);
  // Only the abutments keep an outline: the water runs on into the river's tiles, its spray just stops.
  for (let y = 0; y < H; y++) for (let x = 7; x < W - 7; x++) if (g.get(x, y) === OUT) g.set(x, y, y < 30 ? WATER[1] : null);
  return g.rows();
}

// The fish ladder: four stone pools stepping up beside the weir, the water spilling from each into the next through
// a notch, foam at each fall; now and then a koi jumps from one pool up into the next. f: 0-7 (k: the koi's jump,
// 0 none, 1-3 up, out and in).
function fishLadder(f = 0, koi = 0) {
  const W = 32;
  const H = 64;
  const g = new Grid(W, H);
  const steps = 4;
  const sh = 14;
  for (let s = 0; s < steps; s++) {
    const top = s * sh + 4;
    // The walls of this pool and the water in it.
    g.rect(2, top, W - 4, sh + 2, STONE[2]);
    g.rect(2, top, W - 4, 2, STONE[3]);
    g.rect(2, top, W - 4, 1, STONE[4]);
    g.rect(5, top + 2, W - 10, sh - 4, WATER[1]);
    g.rect(5, top + 2, W - 10, 1, '#1e3e5a');
    for (let x = 6; x < W - 6; x++) if ((x + f + s * 3) % 7 === 0) g.set(x, top + 5 + (s % 2), WATER[2]);
    // Its front wall, a step down to the next, and the notch the water spills through.
    g.rect(2, top + sh - 2, W - 4, 4, STONE[1]);
    g.rect(2, top + sh - 2, W - 4, 1, STONE[3]);
    for (let x = 4; x < W - 4; x += 6) g.set(x, top + sh, STONE[0]);
    const nx = s % 2 ? 7 : W - 13;
    g.rect(nx, top + sh - 2, 6, 5, WATER[2]);
    for (let y = top + sh - 2; y < top + sh + 3; y++) for (let x = nx; x < nx + 6; x++) if ((y + x + f * 2) % 4 === 0) g.set(x, y, FOAM[1]);
    g.rect(nx - 1, top + sh + 3, 8, 2, FOAM[(f + s) % 2 ? 1 : 2]);
    if (s % 2 === f % 2) g.set(nx + 7, top + sh + 2, FOAM[2]);
    // Moss along the wet walls.
    g.set(3, top + 6 + (s % 3), MOSS[1]); g.set(W - 4, top + 8 - (s % 3), MOSS[0]);
  }
  // The top pool's inflow (from the high pool, beside the weir's crest) and the bottom's outflow.
  g.rect(8, 0, W - 16, 5, WATER[2]);
  for (let x = 8; x < W - 8; x++) if ((x + f) % 3 === 0) g.set(x, 2, WATER[3]);
  g.rect(4, H - 4, W - 8, 4, FOAM[0]);
  for (let x = 4; x < W - 4; x++) if ((x * 3 + f) % 5 === 0) g.set(x, H - 3, FOAM[2]);
  // The koi: out of the second pool from the bottom, arcing up into the one above.
  if (koi) {
    const base = 2 * sh + 4;
    const pos = [[16, base + 4], [17, base - 6], [18, base - 14]][koi - 1];
    const [kx, ky] = pos;
    g.oval(kx, ky, 2, 4, KOI[0]);
    g.set(kx, ky - 3, KOI[1]); g.set(kx - 1, ky - 1, KOI[2]); g.set(kx + 1, ky + 1, KOI[2]);
    g.rect(kx - 2, ky + 4, 5, 1, KOI[3]); g.set(kx - 2, ky + 5, KOI[3]); g.set(kx + 2, ky + 5, KOI[3]);
    g.set(kx, ky - 4, '#1a1010');
    for (const [dx, dy] of [[-4, 4], [4, 3], [-3, -1], [3, 6]]) g.set(kx + dx, ky + dy + (koi === 1 ? 2 : 0), FOAM[2]);
  }
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE SNAG AND THE PETAL JAM
// =====================================================================
// A fallen trunk lying across a channel: the root plate standing up at one end, clotted with earth, broken branch
// stubs, moss, bark peeling, and the water ruffling white along its downstream side.
function bark(g, x, y, along, cross) {
  const lit = cross < 0.3;
  const dark = cross > 0.75;
  const ridge = (along + Math.floor(cross * 6)) % 5 === 0;
  let c = dark ? BARK[0] : lit ? BARK[3] : ridge ? BARK[1] : BARK[2];
  if (!dark && roll(x * 7 + y * 3) < 0.05) c = MOSS[1];
  if (lit && roll(x * 3 + y * 5) < 0.08) c = '#9a7a7a';
  g.set(x, y, c);
}
function snag() {
  const W = 80;
  const H = 30;
  const g = new Grid(W, H);
  // The trunk: from the root end to the broken top, thinning.
  for (let x = 10; x < W - 2; x++) {
    const r = 6 - (x / W) * 2;
    const cy = 18 + Math.sin(x / 13) * 1;
    for (let y = Math.round(cy - r); y <= Math.round(cy + r); y++) bark(g, x, y, x, (y - (cy - r)) / (2 * r));
  }
  // The broken top: splintered pale wood.
  for (let y = 14; y < 23; y++) g.set(W - 3, y, y % 2 ? '#d8c4a0' : '#b8a07a');
  g.set(W - 2, 16, '#d8c4a0'); g.set(W - 2, 19, '#d8c4a0');
  // Branch stubs sticking up, one with a twig of dead leaves.
  for (const [bx, h] of [[30, 9], [52, 12], [64, 6]]) {
    g.thick(bx, 14, bx + 3, 14 - h, 2, BARK[1]); g.set(bx + 3, 14 - h, BARK[3]);
  }
  g.line(55, 2, 60, 0, BARK[1]); g.set(60, 1, '#8a6a3a'); g.set(58, 0, '#8a6a3a');
  // The root plate, standing up at the left end: earth clotted in a fan of roots, a stone caught in it.
  g.oval(7, 14, 7, 13, '#6a5038');
  g.oval(6, 13, 5, 10, '#7e6044');
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.line(7, 14, Math.round(7 + Math.cos(a) * 9), Math.round(14 + Math.sin(a) * 14), BARK[i % 2 ? 1 : 2]); }
  g.oval(5, 10, 2, 2, STONE[2]); g.set(4, 9, STONE[4]);
  for (let i = 0; i < 6; i++) g.set(3 + Math.floor(roll(i * 3) * 8), 4 + Math.floor(roll(i * 7) * 20), MOSS[i % 3]);
  // Moss along its top, petals caught on it.
  for (let x = 14; x < W - 6; x += 3) if (roll(x * 5) < 0.45) g.set(x, 12 + Math.round(Math.sin(x / 13)) + (x / W > 0.5 ? 1 : 0), MOSS[2]);
  petalsOn(g, 12, W - 4, 41, 2);
  g.outline(OUT);
  // The ruffle along its downstream side (water: no outline).
  for (let x = 12; x < W - 2; x++) { if (!g.get(x, 26)) g.set(x, 26, FOAM[x % 3 === 0 ? 2 : 1]); if (x % 4 === 1) g.set(x, 28, FOAM[0]); }
  return g;
}
// The same, lying the other way (across a channel flowing right): the root plate at the top end.
function snagV() {
  const W = 32;
  const H = 84;
  const g = new Grid(W, H);
  for (let y = 14; y < H - 2; y++) {
    const r = 5.5 - (y / H) * 1.8;
    const cx = 15 + Math.sin(y / 13);
    for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) bark(g, x, y, y, (x - (cx - r)) / (2 * r));
  }
  for (let x = 11; x < 20; x++) g.set(x, H - 3, x % 2 ? '#d8c4a0' : '#b8a07a');
  for (const [by, w] of [[34, 8], [56, -7], [68, 6]]) { g.thick(15 + Math.sign(w) * 4, by, 15 + w + Math.sign(w) * 4, by - 4, 2, BARK[1]); }
  // The root plate at the top: seen from above, a fan of roots and earth.
  g.oval(15, 9, 13, 8, '#6a5038');
  g.oval(14, 8, 10, 6, '#7e6044');
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.line(15, 9, Math.round(15 + Math.cos(a) * 14), Math.round(9 + Math.sin(a) * 9), BARK[i % 2 ? 1 : 2]); }
  g.oval(10, 7, 2, 2, STONE[2]); g.set(9, 6, STONE[4]);
  for (let y = 18; y < H - 6; y += 3) if (roll(y * 5) < 0.45) g.set(11, y, MOSS[2]);
  for (let y = 18; y < H - 6; y += 2) if (roll(y * 9 + 1) < 0.35) g.set(12 + Math.floor(roll(y) * 4), y, PETAL[y % 4]);
  g.outline(OUT);
  for (let y = 18; y < H - 2; y++) { if (!g.get(23, y)) g.set(23, y, FOAM[y % 3 === 0 ? 2 : 1]); if (y % 4 === 1) g.set(25, y, FOAM[0]); }
  return g;
}

// The petal jam: blossom packed solid against the snag, a heaving pink mat, ridged where it's pushed up against
// the trunk, twigs and a leaf or two in it, its upstream edge fraying into loose petals. Drawn for a channel
// flowing down the screen (the snag below it); the `_v` ones are the same turned for a channel flowing right.
// `crack` (0-5): 0 jammed; 1 cracks across it; 2 split into rafts; 3 the rafts sliding apart; 4 thinning out;
// 5 broken up (a few loose rafts). `heave` (0-3): the mat's slow rise and fall.
const JW = 80;
const JH = 32;
function jamCell(x, y) {
  // Which raft a pixel is in once it splits (a jittered grid of blocks).
  const bx = Math.floor((x + roll(Math.floor(y / 10) * 7) * 9) / 14);
  const by = Math.floor((y + roll(Math.floor(x / 14) * 5) * 5) / 10);
  return [bx, by];
}
function jam(crack = 0, heave = 0) {
  const g = new Grid(JW, JH);
  // The mass: thick along the bottom (against the trunk), ragged along the top.
  const edge = (x) => 6 + Math.round(Math.sin(x / 6) * 2 + roll(x) * 3);
  const drift = [0, 0, 1, 3, 5, 7][crack];
  for (let x = 0; x < JW; x++) {
    for (let y = edge(x); y < JH; y++) {
      const [bx, by] = jamCell(x, y);
      // Splitting: gaps along the rafts' edges, then rafts dropping out.
      const keep = roll(bx * 31 + by * 17);
      if (crack >= 2) {
        const cx = (x + roll(Math.floor(y / 10) * 7) * 9) % 14;
        const cy = (y + roll(Math.floor(x / 14) * 5) * 5) % 10;
        if (cx < crack - 1 || cy < Math.max(0, crack - 2)) continue;
        if (crack >= 3 && keep < 0.25 * (crack - 2)) continue;
      }
      // Rafts sliding off down-channel (and sideways) as it goes.
      const ox = crack >= 3 ? Math.round((roll(bx * 3 + by) - 0.5) * drift) : 0;
      const oy = crack >= 3 ? Math.round(roll(bx * 7 + by * 3) * drift * 0.6) : 0;
      const depth = (y - edge(x)) / (JH - edge(x));
      const ridge = (Math.round(y + Math.sin(x / 5) * 2 + heave * 0.5) % 5 === 0) && depth > 0.3;
      let c = ridge ? PETAL_DARK[0] : depth > 0.75 ? PETAL[0] : roll(x * 13 + y * 7) < 0.3 ? PETAL[2] : PETAL[1];
      if (roll(x * 5 + y * 11) < 0.08) c = PETAL[3];
      if (depth > 0.88) c = PETAL_DARK[1];
      if (crack === 1 && (x * 3 + y * 5) % 23 === 0) c = PETAL_DARK[2];
      g.set(x + ox, y + oy, c);
    }
  }
  if (crack === 1) {
    // The cracks: dark lines wandering across it.
    for (const [x0, y0, x1, y1] of [[12, 10, 30, 28], [40, 8, 36, 30], [58, 12, 70, 27], [6, 20, 60, 22]]) g.line(x0, y0, x1, y1, PETAL_DARK[2]);
  }
  if (crack < 3) {
    // Twigs and a leaf or two packed in it, and a bubble.
    g.line(18, 18, 25, 16, BARK[2]); g.line(47, 24, 52, 21, BARK[1]); g.set(62, 14, '#6e9a4c'); g.set(63, 14, '#86b25c'); g.set(31, 22, '#86b25c');
    g.set(42 + heave, 15, FOAM[2]); g.set(66 - heave, 25, FOAM[1]);
  }
  g.outline(crack >= 2 ? PETAL_DARK[2] : OUT);
  // Loose petals fraying off its top edge (and off the rafts once it's going): no outline on these.
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(roll(i * 7 + crack) * JW);
    const y = Math.floor(roll(i * 13 + heave) * (crack >= 3 ? JH : 8));
    if (!g.get(x, y) && !g.get(x + 1, y)) { g.set(x, y, PETAL[i % 4]); if (i % 3 === 0) g.set(x + 1, y, PETAL_DARK[0]); }
  }
  return g;
}
const transpose = (g) => {
  const t = new Grid(g.h, g.w);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) t.set(y, x, g.get(x, y));
  return t;
};

// A cherry bough, fallen: the broken end pale, clumps of blossom along it.
function fallenBough() {
  const g = new Grid(48, 20);
  g.thick(2, 14, 44, 9, 3, BARK[2]);
  g.line(2, 13, 44, 8, BARK[3]);
  g.thick(18, 12, 24, 4, 2, BARK[1]); g.thick(32, 10, 38, 16, 2, BARK[1]);
  for (let y = 12; y < 17; y++) g.set(1, y, y % 2 ? '#d8c4a0' : '#b8a07a');
  for (const [x, y, r] of [[24, 5, 4], [12, 12, 3], [38, 16, 3], [42, 7, 4], [30, 9, 3]]) lump(g, x, y, r, r - 1, [CROWN_DEEP, CROWN_DARK, CROWN[0], CROWN[3]]);
  for (let i = 0; i < 8; i++) g.set(4 + Math.floor(roll(i * 5) * 40), 2 + Math.floor(roll(i * 9) * 16), CROWN_HI);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// LEANING CHERRIES
// =====================================================================
// A cherry growing on the bank and leaning out over the water: its roots gripping the bank, the trunk curving out
// low, the crown a mass of blossom hanging over the river. Drawn leaning right; `_l` turned round.
function leaningCherry(big = true) {
  const W = big ? 96 : 72;
  const H = big ? 72 : 56;
  const g = new Grid(W, H);
  const bx = W / 2;
  const reach = big ? 22 : 15;
  const rise = big ? 40 : 30;
  // The trunk: a curve from the foot out and up.
  const at = (t) => [bx + Math.pow(t, 1.4) * reach, H - 3 - t * rise + Math.pow(t, 2) * (big ? 6 : 4)];
  const thick = big ? 5 : 4;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const [x, y] = at(t);
    const w = Math.max(2, Math.round(thick - t * 2));
    for (let k = -Math.floor(w / 2); k <= Math.ceil(w / 2); k++) g.set(Math.round(x + k), Math.round(y), k === -Math.floor(w / 2) ? BARK[3] : k === Math.ceil(w / 2) ? BARK[0] : BARK[1]);
  }
  // Roots gripping the bank.
  g.line(bx - 1, H - 2, bx - 6, H - 1, BARK[1]); g.line(bx + 1, H - 2, bx + 5, H - 1, BARK[1]); g.line(bx - 2, H - 3, bx - 4, H - 1, BARK[2]);
  // A branch off the trunk, back up the other way, and twigs.
  const [mx, my] = at(0.7);
  g.thick(mx, my, mx - (big ? 3 : 2), my - (big ? 9 : 7), 2, BARK[1]);
  const [ex, ey] = at(1);
  // The crown: lumps of blossom, darker underneath, hanging out over the water, a few strands hanging lower.
  const r = big ? 11 : 8;
  const lumps = [[0, 0, r], [-r + 4, 4, r - 3], [r - 2, 3, r - 2], [-3, -6, r - 3], [6, -5, r - 4], [r + 2, 9, r - 5], [-r + 1, -2, r - 5], [2, 8, r - 4]];
  const cx = ex + 2;
  const cy = ey - 2;
  for (const [dx, dy, rr] of lumps) g.oval(Math.round(cx + dx), Math.round(cy + dy + 1), rr + 1, Math.max(2, rr), CROWN_DEEP);
  for (const [dx, dy, rr] of lumps) g.oval(Math.round(cx + dx), Math.round(cy + dy), rr, Math.max(2, rr - 1), CROWN_DARK);
  lumps.forEach(([dx, dy, rr], i) => g.oval(Math.round(cx + dx - 1), Math.round(cy + dy - 2), Math.max(2, rr - 2), Math.max(1, rr - 3), CROWN[i % 4]));
  for (const [dx, dy, rr] of lumps.slice(0, 5)) g.oval(Math.round(cx + dx - 2), Math.round(cy + dy - 4), Math.max(1, rr - 6), Math.max(1, rr - 7), CROWN[3]);
  for (let i = 0; i < 10; i++) g.set(Math.round(cx - r + roll(i * 3) * r * 2), Math.round(cy - r + roll(i * 7) * r * 1.4), CROWN_HI);
  // Strands of blossom hanging down toward the water.
  for (let i = 0; i < 6; i++) {
    const sx = Math.round(cx - r + 3 + roll(i * 11 + 2) * (r * 2 - 2));
    const len = 3 + Math.floor(roll(i * 5 + 1) * (big ? 8 : 5));
    for (let k = 0; k < len; k++) g.set(sx, Math.round(cy + r - 2 + k), k % 2 ? CROWN[0] : CROWN_DARK);
  }
  // The branch's own small crown.
  lump(g, Math.round(mx - (big ? 4 : 3)), Math.round(my - (big ? 10 : 8)), big ? 6 : 4, big ? 5 : 3, [CROWN_DEEP, CROWN_DARK, CROWN[1], CROWN[3]]);
  // Petals fallen round its foot.
  for (let i = 0; i < 7; i++) g.set(Math.round(bx - 8 + roll(i * 13) * 16), H - 1 - Math.floor(roll(i * 3 + 1) * 2), PETAL[i % 4]);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// THE FOOT OF THE TEMPLE HILL
// =====================================================================
// Grey stone steps going up between two old cedars into their shade: the treads narrowing as they climb, worn
// hollow in the middle, moss at their ends, a petal or two blown up them; the cedars' red fibrous trunks either
// side and their dark tiers of foliage closing over the top, so the steps go up into the dark.
function cedarFoliage(g, cx, cy, w, h, seed) {
  for (let t = 0; t < 4; t++) {
    const ty = cy + t * Math.round(h / 4);
    const tw = Math.round(w * (0.55 + t * 0.15));
    g.oval(cx, ty + 1, tw, Math.round(h / 6) + 1, CEDAR_GREEN[0]);
    g.oval(cx, ty, tw, Math.round(h / 6), CEDAR_GREEN[1]);
    for (let i = 0; i < tw * 2; i++) {
      const x = cx - tw + i;
      if (roll(seed + i * 3 + t * 50) < 0.5) g.set(x, ty - Math.round(h / 6) + 1 + Math.floor(roll(seed + i + t) * 2), CEDAR_GREEN[3]);
      if (roll(seed + i * 7 + t * 20) < 0.25) g.set(x, ty - 1, CEDAR_GREEN[2]);
    }
    g.set(cx - tw + 2, ty, CEDAR_GREEN[4]);
  }
}
function cedarTrunk(g, x, y0, y1, w = 5) {
  g.rect(x, y0, w, y1 - y0, CEDAR_BARK[1]);
  for (let y = y0; y < y1; y++) for (let k = 0; k < w; k++) if ((k * 3 + Math.floor(y / 3)) % 4 === 0) g.set(x + k, y, CEDAR_BARK[0]);
  g.rect(x, y0, 1, y1 - y0, CEDAR_BARK[2]);
  g.rect(x + 1, y0, 1, y1 - y0, CEDAR_BARK[3]);
  g.rect(x + w - 1, y0, 1, y1 - y0, CEDAR_BARK[0]);
  // Roots spreading at the foot.
  g.line(x - 2, y1, x + 1, y1 - 3, CEDAR_BARK[1]); g.line(x + w + 1, y1, x + w - 2, y1 - 3, CEDAR_BARK[1]);
}
function cedarSteps() {
  const W = 64;
  const H = 88;
  const g = new Grid(W, H);
  // The dark under the trees, behind the top of the flight.
  g.rect(14, 18, 36, 30, CEDAR_GREEN[0]);
  // The steps: eleven treads, the lowest widest, going up into the shade.
  const treads = 11;
  for (let s = 0; s < treads; s++) {
    const y = H - 4 - s * 6;
    const half = 18 - s * 0.9;
    const x0 = Math.round(W / 2 - half);
    const x1 = Math.round(W / 2 + half);
    const shade = s > 7 ? 2 : s > 5 ? 1 : 0;
    // The riser (front face) and the tread (top).
    g.rect(x0, y - 2, x1 - x0, 4, [STONE[1], STONE[0], '#4e4a46'][shade]);
    g.rect(x0, y - 5, x1 - x0, 3, [STONE[3], STONE[2], STONE[1]][shade]);
    g.rect(x0, y - 5, x1 - x0, 1, [STONE[4], STONE[3], STONE[2]][shade]);
    // Worn hollow in the middle, a joint or two, moss at the ends.
    g.rect(Math.round(W / 2 - 3), y - 4, 6, 1, [STONE[2], STONE[1], STONE[0]][shade]);
    g.set(x0 + 5 + (s * 7) % 12, y - 1, STONE[0]);
    g.rect(x0, y - 5, 2, 3, MOSS[shade ? 0 : 1]); g.rect(x1 - 2, y - 5, 2, 3, MOSS[shade ? 0 : 1]);
    if (roll(s * 5) < 0.5 && s < 7) g.set(Math.round(W / 2 - 6 + roll(s * 3) * 12), y - 4, PETAL[s % 4]);
  }
  // The cedars either side, their trunks going up past the top of the picture's shade, and their foliage.
  cedarTrunk(g, 4, 20, H - 2, 7);
  cedarTrunk(g, W - 11, 16, H - 2, 7);
  cedarFoliage(g, 10, 6, 16, 40, 3);
  cedarFoliage(g, W - 9, 2, 16, 44, 9);
  // The boughs closing over the top of the flight.
  g.oval(32, 10, 18, 7, CEDAR_GREEN[0]);
  g.oval(30, 8, 15, 5, CEDAR_GREEN[1]);
  for (let i = 0; i < 24; i++) g.set(16 + Math.floor(roll(i * 5) * 32), 4 + Math.floor(roll(i * 9) * 6), CEDAR_GREEN[i % 3 ? 2 : 3]);
  g.outline(OUT);
  return g.rows();
}
function cedar() {
  const W = 32;
  const H = 92;
  const g = new Grid(W, H);
  cedarTrunk(g, 13, 30, H - 2, 6);
  cedarFoliage(g, 16, 8, 14, 52, 21);
  g.outline(OUT);
  return g.rows();
}

// =====================================================================
// REEDS, POSTS, RINGS, ROPE
// =====================================================================
function reeds(small = false) {
  const W = 16;
  const H = small ? 20 : 32;
  const g = new Grid(W, H);
  const n = small ? 8 : 13;
  for (let k = 0; k < n; k++) {
    const sx = 2 + (k * 11) / n + roll(k * 3) * 2;
    const h = (small ? 8 : 14) + roll(k * 7 + 1) * (small ? 9 : 16);
    const lean = (sx - 8) / 5 + (roll(k * 5) - 0.5) * 1.5;
    for (let s = 0; s < h; s++) g.set(Math.round(sx + (lean * s * s) / (h * h) * 3), H - 2 - s, s > h - 3 ? REED[4] : REED[k % 4]);
    if (!small && roll(k * 9) < 0.35) { const hx = Math.round(sx + lean * 3); const hy = Math.round(H - 2 - h + 3); g.rect(hx - 1, hy, 3, 5, RUSH[1]); g.rect(hx - 1, hy, 1, 4, RUSH[2]); }
  }
  g.rect(3, H - 2, 10, 2, '#2e4430');
  g.set(5, H - 9, PETAL[0]); g.set(6, H - 9, PETAL[1]);
  g.outline(OUT);
  return g.rows();
}
// A thick old post at a jetty's corner: rope wound round it, an iron mooring ring, petals on its top.
function jettyPost() {
  const g = new Grid(16, 30);
  g.rect(5, 4, 6, 26, GREY_WOOD[2]);
  g.rect(5, 4, 1, 26, GREY_WOOD[4]); g.rect(6, 4, 1, 26, GREY_WOOD[3]); g.rect(10, 4, 1, 26, GREY_WOOD[0]);
  for (let y = 8; y < 28; y += 5) g.set(7 + (y % 3), y, GREY_WOOD[1]);
  g.oval(8, 4, 3, 1, GREY_WOOD[3]); g.set(7, 3, GREY_WOOD[4]);
  for (let y = 12; y < 18; y++) { g.rect(4, y, 8, 1, y % 2 ? ROPE[1] : ROPE[2]); g.set(4, y, ROPE[0]); }
  g.line(11, 17, 13, 22, ROPE[1]);
  g.rect(7, 21, 2, 1, IRON[2]); g.oval(8, 24, 2, 2, IRON[1]); g.set(8, 24, null); g.set(7, 23, IRON[2]);
  g.set(7, 3, PETAL[0]); g.set(9, 4, PETAL[1]);
  g.outline(OUT);
  return g.rows();
}
// A squat granite mooring stone on the bank with an iron ring in its side.
function mooringStone() {
  const g = new Grid(16, 16);
  g.oval(8, 9, 5, 6, STONE[2]);
  g.oval(7, 7, 3, 3, STONE[3]); g.set(6, 5, STONE[4]);
  g.rect(3, 13, 11, 3, STONE[1]);
  g.oval(8, 11, 2, 2, IRON[1]); g.set(8, 11, null); g.set(7, 10, IRON[2]);
  g.set(4, 12, MOSS[1]); g.set(12, 13, MOSS[0]);
  g.set(9, 4, PETAL[1]);
  g.outline(OUT);
  return g.rows();
}
function ropeCoil() {
  const g = new Grid(16, 10);
  g.oval(8, 5, 6, 3, ROPE[1]);
  g.oval(8, 5, 4, 2, ROPE[2]);
  g.oval(8, 5, 2, 1, ROPE[0]);
  g.line(13, 6, 15, 9, ROPE[1]);
  for (let x = 3; x < 14; x += 2) g.set(x, 4, ROPE[0]);
  g.outline(OUT);
  return g.rows();
}

// Nothing to see: collision behind the tea house.
const BODY = ['................'];

const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const SNAG = snag();
const SNAG_V = snagV();
const JAM_STEPS = [0, 1, 2, 3, 4, 4].map((c, i) => jam(c, i === 5 ? 1 : 0));
const JAM_HEAVE = [0, 1, 2, 1].map((h) => jam(0, h));
const JAM_DRIFT = [0, 1, 2, 3].map((h) => jam(4, h));
const LEAN_BIG = leaningCherry(true);
const LEAN_SMALL = leaningCherry(false);

export const RVF_PROP_SPRITES = {
  rvf_tea_house: teaHouse(0),
  rvf_tea_bench: teaBench(0),
  rvf_weir: weir(0),
  rvf_fish_ladder: fishLadder(0),
  rvf_snag: SNAG.rows(),
  rvf_snag_v: SNAG_V.rows(),
  rvf_jam: JAM_STEPS[0].rows(),
  rvf_jam_broken: JAM_STEPS[5].rows(),
  rvf_jam_v: transpose(JAM_STEPS[0]).rows(),
  rvf_jam_v_broken: transpose(JAM_STEPS[5]).rows(),
  rvf_fallen_bough: fallenBough(),
  rvf_cherry_lean: LEAN_BIG,
  rvf_cherry_lean_l: flipRows(LEAN_BIG),
  rvf_cherry_lean_small: LEAN_SMALL,
  rvf_cherry_lean_small_l: flipRows(LEAN_SMALL),
  rvf_cedar_steps: cedarSteps(),
  rvf_cedar: cedar(),
  rvf_reeds: reeds(false),
  rvf_reeds_small: reeds(true),
  rvf_jetty_post: jettyPost(),
  rvf_mooring_stone: mooringStone(),
  rvf_rope_coil: ropeCoil(),
  rvf_body_5: BODY,
  rvf_body_2: BODY,
  rvf_body_1: BODY,
};

// --- Animations (named after the export: RVF_WEIR_SPRITES is 'rvf_weir') ---
export const RVF_TEA_HOUSE_SPRITES = frames([0, 1, 2, 3].map(teaHouse));
export const RVF_TEA_BENCH_SPRITES = frames([0, 1, 2, 3].map(teaBench));
export const RVF_WEIR_SPRITES = frames([0, 1, 2, 3].map(weir));
// The water spilling down the ladder; every so often a koi jumps up it (frames 6-8).
export const RVF_FISH_LADDER_SPRITES = frames([[0, 0], [1, 0], [2, 0], [3, 0], [0, 0], [1, 1], [2, 2], [3, 3], [0, 0], [1, 0], [2, 0], [3, 0]].map(([f, k]) => fishLadder(f, k)));
// The jam: jammed (heaving), letting go (play once), and its broken rafts bobbing.
export const RVF_JAM_SPRITES = frames(JAM_HEAVE.map((g) => g.rows()));
export const RVF_JAM_BREAK_SPRITES = frames(JAM_STEPS.map((g) => g.rows()));
export const RVF_JAM_DRIFT_SPRITES = frames(JAM_DRIFT.map((g) => g.rows()));
export const RVF_JAM_V_SPRITES = frames(JAM_HEAVE.map((g) => transpose(g).rows()));
export const RVF_JAM_V_BREAK_SPRITES = frames(JAM_STEPS.map((g) => transpose(g).rows()));
export const RVF_JAM_V_DRIFT_SPRITES = frames(JAM_DRIFT.map((g) => transpose(g).rows()));

export const RVF_FOOTPRINTS = {
  rvf_tea_house: 5, rvf_body_5: 5, rvf_body_2: 2, rvf_tea_bench: 2, rvf_weir: 5, rvf_fish_ladder: 2,
  rvf_snag: 5, rvf_snag_v: 2, rvf_jam: 5, rvf_jam_broken: 5, rvf_jam_v: 2, rvf_jam_v_broken: 2,
  rvf_fallen_bough: 3, rvf_cedar_steps: 4, rvf_cedar: 2,
};
