// Props for Chapter 7's WHITEWALL (area 11, rooms `ww_*`): the castle town inside the white walls. The same stone
// and slate as the Moat, grander and busier: timber-framed white plaster shop fronts with blue-grey slate roofs,
// white-mortared ridges and blue cloth noren over the doors, carved signboards hanging from iron brackets, the
// smiths' open forges, Grandfather Billet's big forge and its water-wheel, a stone trough, the festival going up
// (poles and streamers, half-built stalls, unlit lantern strings, a cart of paper fish, a man's ladder), a few old
// blossom trees in stone rings, the Brolly-on-a-stick stall, and the forge's and the armourer's insides. A little
// frost lace on the shaded edges, like the Moat. Drawn with ashProps.js's painter (its palette), 16 pixels to a
// tile, standing on the bottom edge and centred over the footprint. Every id starts `wwp_`. (draft, 12 Dec 2026)
//
// Placing them (footprints in WWP_FOOTPRINTS; standing things are solid unless it says decor):
// - SHOP FRONTS (a whole house front, 4.5 to 5.75 tiles tall): lay solid tiles (`5`) over the front's
//   footprint for its height, put a `D` tile (and the room door) under the doorway, and place the front on the
//   bottom row with `walkable: true, decor: true`. Door columns (counted from the prop's own x):
//   `wwp_shop_small` (3 wide, door at +1), `wwp_shop` (4, door +1), `wwp_shop_wide` (5, door +1, open goods
//   front at +3..+4), `wwp_shop_tall` (4, two storeys with a balcony, door +2). `wwp_smithy` (4, an open forge
//   front, glowing; animation 'wwp_smithy'; no door). `wwp_forge_front` (6, Billet's forge: door at +2..+3,
//   two tiles wide; his chimney smokes, animation 'wwp_forge_front').
// - On a wall (`walkable: true, decor: true`, put them on the wall tile they hang from): signboards on iron
//   brackets `wwp_sign_sword`, `wwp_sign_helmet`, `wwp_sign_mask`, `wwp_sign_doll`, `wwp_sign_sack`,
//   `wwp_sign_noodle` (the bracket's wall plate is at the prop's left edge), `wwp_wall_shaft` (2, inside: the
//   water-wheel's shaft through the forge wall, its cam turning; animation 'wwp_wall_shaft').
// - The canal: `wwp_water_wheel` (3, on the canal's water tiles, the wheel's hub stands about 1.5 tiles over
//   the prop's row; animation 'wwp_water_wheel'; `walkable: true, decor: true` on water), `wwp_wheel_shaft`
//   (1, a timber shaft from the wheel's hub into a wall, set at the hub's height; animation 'wwp_wheel_shaft').
// - The square and street: `wwp_trough` (2, a granite trough with a spout trickling; animation 'wwp_trough'),
//   `wwp_trough_cat` (2, the same with the cat asleep on its rim; animation 'wwp_trough_cat'),
//   `wwp_notice_board` (2, the festival board under its little roof: posters, the Brolly one too),
//   `wwp_festival_poles` (3, two tall poles and ribbons strung between; animation 'wwp_festival_poles'),
//   `wwp_festival_pole` (1, one pole with a long five-colour windsock; animation 'wwp_festival_pole'),
//   `wwp_stall_frame` (2, a stall's bare frame and counter, a hammer left on it), `wwp_stall_half` (3, the canvas
//   half on, the rest hanging), `wwp_lantern_string` (3, unlit paper lanterns on a line between two posts;
//   animation 'wwp_lantern_string'), `wwp_fish_cart` (2, a handcart of paper carp), `wwp_ladder_lantern` (1, a
//   lantern post with a ladder up it; `wwp_ladder_man` the same with a man up it, animation 'wwp_ladder_man'),
//   `wwp_lane_mouth` (5, decor: a lane's mouth between two roofs, steps down in shade, lanterns strung across),
//   `wwp_quench_barrel` (1, steaming; animation 'wwp_quench_barrel'),
//   `wwp_crates` (2), `wwp_sacks` (1), `wwp_rice_bales` (2), `wwp_blossom_tree` (3, an old cherry in a stone
//   ring: the ring is solid), `wwp_brolly_stall` (2, Brolly-on-a-stick: little red umbrellas with one eye).
// - Life (`walkable: true, decor: true`): `wwp_pigeons` (pecking; animation 'wwp_pigeons'); flat
//   (`flat: true` too): `wwp_drain` (2, a stone gutter in the cobbles with an iron grate), `wwp_petals` (fallen
//   petals), `wwp_puddle_rime` (a frozen puddle).
// - Inside (Billet's forge, the armourer): `wwp_forge_hearth` (2, glowing; animation 'wwp_forge_hearth'),
//   `wwp_bellows` (2, breathing; animation 'wwp_bellows'), `wwp_anvil` (1, Billet's mark on its side),
//   `wwp_quench_trough` (2), `wwp_blade_rack` (2, finished blades, each with the same little mark),
//   `wwp_tea_table` (2, a low table, a teapot and far too many cups), `wwp_armour_stand` (1, blue lacing),
//   `wwp_armour_stand_red` (1, red lacing). Petalford's `pfi_arms_stand`, `pfi_wall_swords`, `pfi_counter` and
//   `pfi_floor_lamp` fit these rooms too.
// - Save: chapter 7's usual `savepoint` with an `mtp_lantern_post` beside it (no new save look).
// The mark (Billet's): a ring with a dot in it, struck small. It's on the anvil, the blades and the forge noren.

import { AR_PALETTE, Grid, roll } from './ashProps.js';
import { C7F_MT_CAST, C7F_MT_PALETTE } from './ch7MoatFolk.js';

export const WWP_PALETTE = AR_PALETTE;

// --- Colours ---
const OUT = '#1c2029';
const PLASTER = ['#aab2c0', '#c9ced6', '#dfe2e5', '#eeeeea', '#f9f8f3'];
const TIMBER = ['#1f1714', '#2e221c', '#433228', '#5a4435', '#735a46'];
const SLATE = ['#262f3c', '#344052', '#455367', '#5a6a80', '#7a8ca2', '#9eb0c2'];
const MORTAR = ['#c8cfd6', '#eef1f2'];
const STONE = ['#6e6b66', '#86837c', '#a09d95', '#b9b6ad', '#d2cfc6'];
const IRON = ['#25262c', '#3a3c44', '#565a64', '#7a7f8a'];
const WOOD = ['#3a2c24', '#55402f', '#6f563f', '#8a6f52', '#a68a6a'];
const PALEWOOD = ['#8a7052', '#a88c66', '#c4aa80', '#dcc89e'];
const NOREN = ['#16264a', '#203a6c', '#2f5592', '#4d78b4', '#7aa2d2'];
const NOREN_PALE = ['#3a5a7c', '#5a7fa4', '#7ea2c4', '#a8c6e0'];
const INSIDE = ['#120e0c', '#1c1613', '#2a211b'];
const WHITE = ['#c8d0da', '#e4e8ee', '#f6f8fa'];
const ICE = ['#cfe2ee', '#e2eef6', '#f4fafe'];
const RED = ['#6e1f1c', '#a8322a', '#d04a36', '#ec7a5a'];
const GOLD = ['#8a6418', '#c0921e', '#e8c040', '#fae890'];
const BLUE = ['#1d4e86', '#2a69ad', '#3c84c6', '#6aa8dc', '#a8d0ee'];
const PINK = ['#9a4a6a', '#c26a8c', '#e08eac', '#f4b4ca', '#fcd8e4', '#fff0f4'];
const BARK = ['#2e2420', '#463630', '#5e4a40', '#7a6252'];
const GREEN = ['#2e5a2a', '#447a36', '#5e9a44', '#80b858'];
const PAPER = ['#cbbd98', '#e6dcbe', '#f6efda', '#fffaf0'];
const ROPE = ['#7a6240', '#9c8256', '#bca26e', '#d4bf8c'];
const STRAW = ['#8a7034', '#b0924a', '#d0b468', '#e6d090'];
const SACK = ['#8a7656', '#a89270', '#c4b08c', '#dccaa6'];
const HOT = ['#5a1a10', '#a0301a', '#e0661e', '#ffa630', '#ffd870', '#fff6c8'];
const WATER = ['#245e80', '#2f7398', '#4a90b4', '#7cb6d2', '#c4e4f0'];
const SMOKE = ['#8a8e96', '#a8acb4', '#c6cad0', '#dfe2e6'];
const CAT = ['#3a3230', '#6a5a52', '#a08a7a', '#d8c4b0'];
const PIGEON = ['#3c4250', '#5e6676', '#8890a0', '#b0b8c4'];

const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);
const r2 = (x, y, s = 0) => roll(x * 131.7 + y * 517.3 + s * 71.9);

// --- Small painters ---
// A sagging line between two points.
function sagLine(g, x0, y0, x1, y1, sag, c) {
  const steps = Math.max(2, Math.abs(x1 - x0));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    g.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag, c);
  }
}
const sagY = (x0, y0, x1, y1, sag, x) => {
  const t = (x - x0) / (x1 - x0);
  return y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
};
// A round wooden pole with light on its left, a darker foot.
function pole(g, x, top, bottom, w = 2, wood = WOOD) {
  g.rect(x, top, w, bottom - top + 1, wood[2]);
  g.rect(x, top, 1, bottom - top + 1, wood[3]);
  if (w > 2) g.rect(x + w - 1, top, 1, bottom - top + 1, wood[1]);
  g.rect(x, bottom - 2, w, 3, wood[1]);
}
// Rime: white lace on the top edges of what's drawn in a span, only now and then.
function rimeTop(g, x0, x1, seed, chance = 0.3) {
  for (let x = x0; x < x1; x++) {
    if (r(seed + x * 3.1) > chance) continue;
    for (let y = 0; y < g.h; y++) {
      const c = g.get(x, y);
      if (!c || c === OUT || c === OUT_LIT) continue;
      g.set(x, y, ICE[2]);
      break;
    }
  }
}
// Rime hanging under an edge (row y), a few short drips of lace in the shade.
function rimeUnder(g, x0, x1, y, seed, chance = 0.22) {
  for (let x = x0; x < x1; x++) {
    if (r(seed + x * 7.3) > chance) continue;
    g.set(x, y, ICE[1]);
    if (r(seed + x * 2.9) < 0.4) g.set(x, y + 1, ICE[0]);
  }
}
// Billet's mark: a ring with a dot, 3x3, struck.
function mark(g, x, y, c, dot) {
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) g.set(x + dx, y + dy, c);
  if (dot) g.set(x, y, dot);
}

// --- Neatness helpers (draft, 13 Dec 2026 sprite pass) ---
// The outline, lighter where it faces the light (the top and left edges of a shape), the usual dark elsewhere,
// so a sprite doesn't sit in a uniform black ring.
const OUT_LIT = '#3a4150';
function outlineLit(g) {
  const edge = [];
  for (let y = -1; y <= g.h; y++) {
    for (let x = -1; x <= g.w; x++) {
      if (g.get(x, y)) continue;
      const right = g.get(x + 1, y);
      const below = g.get(x, y + 1);
      if (!(g.get(x - 1, y) || right || g.get(x, y - 1) || below)) continue;
      edge.push([x, y, (right || below) && !g.get(x - 1, y) && !g.get(x, y - 1)]);
    }
  }
  for (const [x, y, lit] of edge) g.set(x, y, lit ? OUT_LIT : OUT);
}
// A soft contact shadow on the ground: fills the empty gaps between legs and under bodies on the bottom rows (the
// sun shadow itself comes from the engine, shadows.js, so nothing is cast here). Call after the outline.
const SHADE = 'rgba(14, 18, 30, 0.30)';
function footShadow(g, rows = 2, reach = 3) {
  for (let k = 0; k < rows; k++) {
    const y = g.h - 1 - k;
    let a = -1;
    let b = -1;
    for (let x = 0; x < g.w; x++) if (g.get(x, y)) { if (a < 0) a = x; b = x; }
    if (a < 0) continue;
    for (let x = a; x <= b; x++) if (!g.get(x, y)) g.set(x, y, SHADE);
  }
}
// One shading rule for round things (sacks, bales, cats, birds): 0 dark .. 3 lit, from the top left.
function lightAt(nx, ny) {
  const l = -nx * 0.55 - ny * 0.8;
  return l > 0.45 ? 3 : l > -0.05 ? 2 : l > -0.6 ? 1 : 0;
}

// --- Roofs ---
// A slate roof's front pitch from yTop to yEave, x0..x1 at the eaves; hipped ends step in towards the ridge.
// Courses of slates (lit top row, dark joints, staggered), a white-mortared ridge along the top with upturned
// end tiles, round tile ends along the eaves. `shadeRight` darkens towards the right (light from the top left).
function slateRoof(g, x0, x1, yTop, yEave, { hip = 0.45, ridge = true, seed = 1, ends = true } = {}) {
  const hgt = yEave - yTop;
  for (let y = yTop; y <= yEave; y++) {
    const inset = Math.round((yEave - y) * hip);
    const a = x0 + inset;
    const b = x1 - inset;
    const course = Math.floor((yEave - y) / 3);
    const inCourse = (yEave - y) % 3; // 0 bottom row of a course, 2 top row
    const off = (course % 2) * 2;
    for (let x = a; x <= b; x++) {
      const t = (x - x0) / Math.max(1, x1 - x0);
      let c = inCourse === 2 ? 3 : inCourse === 1 ? 2 : 1;
      if ((x + off) % 4 === 0 && inCourse !== 2) c = 0;
      // (13 Dec sprite pass: shading and lichen now go by whole slates, not single pixels, so the roof reads as
      // courses of slates instead of speckle.)
      const slate = Math.floor((x + off) / 4);
      const sv = r2(slate, course, seed);
      if (c > 0 && c < 3 && t > 0.68 && sv < (t - 0.68) * 2.6) c -= 1; // the shade side, slate by slate
      if (c > 0 && c < 3 && sv > 0.93) c += 1;                           // now and then a paler slate
      g.set(x, y, SLATE[c]);
    }
    // Hip lines: a lit edge on the left hip, a dark one on the right.
    if (inset > 0 || y === yTop) { g.set(a, y, SLATE[4]); g.set(b, y, SLATE[0]); }
  }
  if (ends) {
    // Round tile ends along the eave.
    for (let x = x0; x <= x1; x++) {
      const k = (x - x0) % 4;
      g.set(x, yEave + 1, k === 0 ? OUT : k === 1 ? SLATE[3] : SLATE[2]);
      if (k === 2) g.set(x, yEave + 1, SLATE[1]);
    }
  }
  if (ridge) {
    const inset = Math.round(hgt * hip);
    const a = x0 + inset - 1;
    const b = x1 - inset + 1;
    g.rect(a, yTop - 3, b - a + 1, 2, SLATE[2]);
    for (let x = a; x <= b; x += 3) g.set(x, yTop - 3, SLATE[4]);
    g.rect(a, yTop - 1, b - a + 1, 1, MORTAR[1]);
    for (let x = a; x <= b; x++) if (r2(x, yTop, seed + 3) < 0.25) g.set(x, yTop - 1, MORTAR[0]);
    // Upturned end tiles.
    g.rect(a - 1, yTop - 5, 3, 3, SLATE[3]); g.set(a - 1, yTop - 5, SLATE[4]);
    g.rect(b - 1, yTop - 5, 3, 3, SLATE[1]); g.set(b + 1, yTop - 5, SLATE[2]);
  }
}
// A plaster panel between x0..x1, y0..y1: white, shaded under the eave, a little stained low down on the right.
function plaster(g, x0, y0, x1, y1, seed = 1) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      // (13 Dec sprite pass: smooth, no random speckle) Lit plaster, a shadow band under the eave, the last
      // column by the right-hand post in shade, a soft wavy damp line along the foot.
      let c = 3;
      if (y - y0 < 2) c = y === y0 ? 1 : 2; // eave shadow
      else if (x === x1) c = 2;
      else if (y - y0 === 2 && x - x0 < (x1 - x0) * 0.5) c = 4; // light catching the top left
      const damp = y1 - 1 + Math.round(Math.sin(x * 0.55 + seed * 1.7) * 0.8);
      if (y >= damp && y - y0 > 3) c = 2;
      g.set(x, y, PLASTER[c]);
    }
  }
}
// A timber post or beam.
function post(g, x, y0, y1, w = 2) {
  g.rect(x, y0, w, y1 - y0 + 1, TIMBER[2]);
  g.rect(x, y0, 1, y1 - y0 + 1, TIMBER[3]);
  if (w > 2) g.rect(x + w - 1, y0, 1, y1 - y0 + 1, TIMBER[1]);
}
function beam(g, x0, x1, y, h = 2) {
  g.rect(x0, y, x1 - x0 + 1, h, TIMBER[2]);
  g.rect(x0, y, x1 - x0 + 1, 1, TIMBER[3]);
  g.rect(x0, y + h - 1, x1 - x0 + 1, 1, TIMBER[1]);
}
// A stone plinth along the foot of a wall.
function plinth(g, x0, x1, y0, y1, seed = 1) {
  let x = x0;
  let k = 0;
  while (x <= x1) {
    const w = 4 + Math.floor(r(seed + k * 3) * 5);
    const c = 2 + Math.floor(r(seed + k * 5) * 2);
    for (let xx = x; xx < Math.min(x + w, x1 + 1); xx++) {
      for (let y = y0; y <= y1; y++) g.set(xx, y, y === y0 ? STONE[c + 1] : y === y1 ? STONE[c - 1] : STONE[c]);
    }
    g.set(x, y0 + 1, STONE[0]);
    x += w;
    k++;
  }
}
// A lattice window (koshi): a timber frame over the dark, slats close together.
function koshi(g, x0, y0, w, h) {
  g.rect(x0, y0, w, h, INSIDE[1]);
  g.rect(x0 + 1, y0 + 1, w - 2, 2, INSIDE[2]);
  for (let x = x0 + 1; x < x0 + w - 1; x += 2) g.rect(x, y0 + 1, 1, h - 2, TIMBER[3]);
  g.rect(x0, y0, w, 1, TIMBER[3]);
  g.rect(x0, y0 + h - 1, w, 1, TIMBER[1]);
  g.rect(x0, y0, 1, h, TIMBER[2]);
  g.rect(x0 + w - 1, y0, 1, h, TIMBER[1]);
}
// A loft's slot window (mushiko): plaster ribs over the dark.
function mushiko(g, x0, y0, w, h) {
  g.rect(x0, y0, w, h, INSIDE[2]);
  for (let x = x0 + 1; x < x0 + w; x += 3) g.rect(x, y0, 2, h, PLASTER[2]);
  for (let x = x0 + 1; x < x0 + w; x += 3) g.set(x, y0, PLASTER[3]);
}
// A doorway: dark inside, a sill, a noren hung from a rod over its top (two panels, a white crest across them).
function doorway(g, x0, w, yTop, yBot, cloth = NOREN, crest = 'wave', len = 11) {
  for (let y = yTop; y <= yBot; y++) g.rect(x0, y, w, 1, y < yTop + 6 ? INSIDE[0] : y > yBot - 4 ? INSIDE[2] : INSIDE[1]);
  // A glimpse of a warm lamp inside and a floor edge.
  g.set(x0 + w - 3, yTop + 8, HOT[3]); g.set(x0 + w - 3, yTop + 9, HOT[2]);
  g.rect(x0, yBot - 1, w, 1, TIMBER[2]);
  g.rect(x0 - 1, yBot, w + 2, 1, STONE[3]);
  // The rod and the cloth.
  g.rect(x0 - 1, yTop, w + 2, 1, TIMBER[3]);
  const mid = x0 + Math.floor(w / 2);
  for (let x = x0; x < x0 + w; x++) {
    if (x === mid) continue;
    const drop = len - ((x === x0 || x === x0 + w - 1) ? 1 : 0) - (r(x * 3.3 + w) < 0.3 ? 1 : 0);
    for (let y = yTop + 1; y <= yTop + drop; y++) {
      const c = x === x0 || x === mid + 1 ? 3 : x === mid - 1 || x === x0 + w - 1 ? 1 : 2;
      g.set(x, y, cloth[c]);
    }
    g.set(x, yTop + 1, cloth[0]);
  }
  // The crest, white, across the slit.
  const cy = yTop + Math.round(len * 0.55);
  if (crest === 'wave') {
    g.set(mid - 3, cy + 1, WHITE[2]); g.set(mid - 2, cy, WHITE[2]); g.set(mid - 1, cy, WHITE[2]);
    g.set(mid + 1, cy + 1, WHITE[2]); g.set(mid + 2, cy, WHITE[2]); g.set(mid + 3, cy, WHITE[1]);
    g.set(mid - 1, cy + 2, WHITE[1]); g.set(mid + 1, cy + 2, WHITE[1]);
  } else if (crest === 'mark') {
    mark(g, mid - 2, cy, WHITE[2]); mark(g, mid + 2, cy, WHITE[2]);
  } else if (crest === 'ring') {
    for (const [dx, dy] of [[-2, 0], [-1, -1], [-1, 1], [1, -1], [1, 1], [2, 0]]) g.set(mid + dx, cy + dy, WHITE[2]);
  } else if (crest === 'bars') {
    for (let k = -3; k <= 3; k++) if (k) g.set(mid + k, cy, WHITE[2]);
    for (let k = -3; k <= 3; k++) if (k && k % 2) g.set(mid + k, cy + 2, WHITE[1]);
  }
}
// Goods behind an open front: shelves of jars, bolts of cloth, baskets, a counter.
function goods(g, x0, w, yTop, yBot, seed = 1) {
  g.rect(x0, yTop, w, yBot - yTop + 1, INSIDE[1]);
  const shelf = [yTop + 6, yTop + 12];
  const colors = [RED[2], BLUE[3], GOLD[2], PAPER[2], GREEN[2], PINK[2], NOREN[3], STRAW[2]];
  for (const sy of shelf) {
    g.rect(x0, sy, w, 1, TIMBER[3]);
    let x = x0 + 1;
    let k = 0;
    while (x < x0 + w - 2) {
      const c = colors[Math.floor(r(seed + sy + k * 7) * colors.length)];
      const ww = 2 + Math.floor(r(seed + k * 3 + sy) * 2);
      const hh = 2 + Math.floor(r(seed + k * 5 + sy) * 3);
      g.rect(x, sy - hh, ww, hh, c);
      g.set(x, sy - hh, PLASTER[4]);
      x += ww + 1;
      k++;
    }
  }
  // The counter at the front, a plank on a box, a tray of things on it.
  g.rect(x0 - 1, yBot - 6, w + 2, 2, PALEWOOD[2]);
  g.rect(x0 - 1, yBot - 6, w + 2, 1, PALEWOOD[3]);
  g.rect(x0, yBot - 4, w, 5, TIMBER[2]);
  for (let x = x0 + 2; x < x0 + w - 1; x += 4) g.rect(x, yBot - 4, 1, 5, TIMBER[1]);
  g.rect(x0 + 2, yBot - 8, 4, 2, STRAW[1]); g.set(x0 + 3, yBot - 9, RED[2]); g.set(x0 + 4, yBot - 9, GOLD[2]);
  g.rect(x0 + w - 6, yBot - 9, 3, 3, PAPER[1]); g.set(x0 + w - 5, yBot - 9, PAPER[3]);
}

// --- Shop fronts ---
// `bays` lists each 16-pixel bay from the left: 'door', 'koshi', 'plaster', 'goods', 'goods2' (the second half of
// a two-bay open front). `two`: a second storey with a balcony rail.
function shopFront({ bays, cloth = NOREN, crest = 'wave', two = false, seed = 1, chimney = false }) {
  const tiles = bays.length;
  const W = tiles * 16;
  const extra = two ? 18 : 0;
  const H = 72 + extra;
  const g = new Grid(W + 6, H);
  const L = 3; // the wall's left edge
  const R = L + W - 1;
  const yRidge = 6;
  const yEave = 21;
  const yUp0 = 23;
  const yUp1 = 36 + extra;
  const yPent0 = yUp1 + 1;
  const yPent1 = yPent0 + 5;
  const yG0 = yPent1 + 3;
  const yG1 = H - 4;

  // Upper wall(s).
  plaster(g, L, yUp0 - 1, R, yUp1, seed);
  for (let x = L; x <= R; x += 16) post(g, x === L ? L : x - 1, yUp0, yUp1, 2);
  post(g, R - 1, yUp0, yUp1, 2);
  beam(g, L, R, yUp1 - 1, 2);
  if (two) {
    // A middle floor: a lattice-fronted room behind a balcony rail.
    beam(g, L, R, yUp0 + 15, 2);
    for (let b = 0; b < tiles; b++) koshi(g, L + b * 16 + 3, yUp0 + 2, 11, 11);
    // The loft above it: one slot window in the middle.
    // The balcony: a rail on brackets.
    const by = yUp1 - 6;
    g.rect(L - 1, by, W + 2, 1, TIMBER[3]);
    g.rect(L - 1, by + 4, W + 2, 1, TIMBER[1]);
    for (let x = L; x <= R; x += 3) g.rect(x, by + 1, 1, 3, TIMBER[2]);
    for (let x = L + 2; x <= R; x += 16) { g.set(x, by + 5, TIMBER[1]); g.set(x + 1, by + 5, TIMBER[2]); }
    g.rect(L, yUp0 + 16, W, 3, PLASTER[3]);
  } else {
    for (let b = 0; b < tiles; b++) mushiko(g, L + b * 16 + 4, yUp0 + 4, 9, 6);
  }
  // Main roof over everything.
  slateRoof(g, L - 3, R + 3, yRidge + 3, yEave, { hip: 0.5, seed });
  rimeUnder(g, L, R, yEave + 2, seed + 11, 0.16);
  // The pent roof over the ground floor.
  slateRoof(g, L - 2, R + 2, yPent0, yPent1, { hip: 0, ridge: false, seed: seed + 5 });
  g.rect(L - 2, yPent0 - 1, W + 4, 1, SLATE[4]);
  rimeUnder(g, L + Math.floor(W * 0.4), R, yPent1 + 2, seed + 21, 0.18);

  // Ground floor.
  g.rect(L, yPent1 + 2, W, yG1 - yPent1 - 1, PLASTER[3]);
  g.rect(L, yPent1 + 2, W, 1, PLASTER[1]);
  beam(g, L, R, yPent1 + 2, 2);
  bays.forEach((kind, b) => {
    const bx = L + b * 16;
    if (kind === 'door') doorway(g, bx + 2, 12, yG0, yG1, cloth, crest, 11);
    else if (kind === 'koshi') { koshi(g, bx + 2, yG0 + 2, 12, 13); plaster(g, bx + 2, yG0 + 15, bx + 13, yG1, seed + b); }
    else if (kind === 'plaster') {
      plaster(g, bx + 2, yG0, bx + 13, yG1, seed + b * 7);
      // A tie-beam and a little barred vent.
      beam(g, bx + 2, bx + 13, yG0 + 10, 1);
      g.rect(bx + 6, yG0 + 3, 4, 4, INSIDE[2]); for (let x = bx + 6; x < bx + 10; x += 2) g.rect(x, yG0 + 3, 1, 4, TIMBER[3]);
    } else if (kind === 'goods') goods(g, bx + 1, 30, yG0, yG1, seed + b);
  });
  for (let b = 0; b <= tiles; b++) {
    if (bays[b - 1] === 'goods' && bays[b] === 'goods2') continue;
    const x = b === 0 ? L : b === tiles ? R - 2 : L + b * 16 - 1;
    post(g, x, yPent1 + 2, yG1, 3);
  }
  plinth(g, L - 1, R + 1, H - 3, H - 1, seed + 33);
  // Doors and open fronts cut the plinth: a worn step instead.
  bays.forEach((kind, b) => {
    if (kind !== 'door' && kind !== 'goods') return;
    const bx = L + b * 16;
    const w = kind === 'goods' ? 30 : 12;
    g.rect(bx + (kind === 'goods' ? 1 : 1), H - 3, w + 2, 3, STONE[3]);
    g.rect(bx + 1, H - 3, w + 2, 1, STONE[4]);
    g.rect(bx + 1, H - 1, w + 2, 1, STONE[1]);
  });
  rimeTop(g, R - 12, R + 2, seed + 51, 0.0); // (none on the top: the sun's on it)
  if (chimney) {
    const cx = L + W - 14;
    g.rect(cx, 0, 6, 9, STONE[3]); g.rect(cx, 0, 1, 9, STONE[4]); g.rect(cx + 5, 0, 1, 9, STONE[1]);
    g.rect(cx - 1, 0, 8, 1, STONE[2]);
  }
  outlineLit(g);
  return g.rows();
}

// --- An open-fronted smithy ---
function smithy(f = 0) {
  const W = 64;
  const H = 72;
  const g = new Grid(W + 6, H);
  const L = 3;
  const R = L + W - 1;
  // Smoke from the chimney (animated), drawn first so the roof sits over its foot.
  smokePuffs(g, L + 46, 8, f, 7);
  plaster(g, L, 22, R, 36, 4);
  for (const x of [L, L + 15, L + 31, L + 47, R - 1]) post(g, x, 22, 36, 2);
  beam(g, L, R, 35, 2);
  g.rect(L + 20, 26, 22, 6, INSIDE[2]); for (let x = L + 21; x < L + 42; x += 3) g.rect(x, 26, 2, 6, PLASTER[2]);
  slateRoof(g, L - 3, R + 3, 9, 21, { hip: 0.5, seed: 4 });
  // The chimney through the roof: stone, a hood of iron.
  const cx = L + 44;
  g.rect(cx, 6, 7, 10, STONE[2]); g.rect(cx, 6, 1, 10, STONE[4]); g.rect(cx + 6, 6, 1, 10, STONE[0]);
  for (let y = 8; y < 16; y += 3) g.rect(cx + 1, y, 5, 1, STONE[1]);
  g.rect(cx - 1, 4, 9, 2, IRON[1]); g.rect(cx - 1, 4, 9, 1, IRON[2]);
  rimeUnder(g, L, R, 23, 41, 0.12);
  // The open front: a deep dark room with the hearth's glow at the back.
  const y0 = 39;
  const y1 = H - 4;
  g.rect(L, 37, W, 2, TIMBER[2]); g.rect(L, 37, W, 1, TIMBER[3]);
  for (let y = y0; y <= y1; y++) g.rect(L + 2, y, W - 4, 1, y < y0 + 4 ? INSIDE[0] : INSIDE[1]);
  // The hearth (left), its hood, the glow pulsing.
  const hx = L + 6;
  const glow = [0, 1, 2, 1][f % 4];
  for (let y = y0 + 2; y <= y1; y++) {
    for (let x = L + 2; x < L + 40; x++) {
      const d = Math.hypot((x - (hx + 7)) / 1.4, y - (y1 - 7));
      const lit = 16 + glow * 2 - d + (r2(x, y, 8) - 0.5) * 5;
      if (lit > 6) g.set(x, y, INSIDE[2]);
      if (lit > 11) g.set(x, y, '#33201a');
      if (lit > 15) g.set(x, y, '#4a2a1c');
    }
  }
  g.poly([[hx - 1, y0 + 1], [hx + 15, y0 + 1], [hx + 12, y0 + 8], [hx + 2, y0 + 8]], STONE[1]);
  g.rect(hx + 2, y0 + 8, 11, 1, STONE[0]);
  g.rect(hx, y1 - 9, 15, 10, STONE[1]); g.rect(hx, y1 - 9, 15, 1, STONE[2]);
  g.rect(hx + 3, y1 - 8, 9, 3, HOT[1 + glow]);
  g.rect(hx + 4, y1 - 8, 7, 2, HOT[2 + glow]);
  g.set(hx + 6, y1 - 8, HOT[4 + Math.min(1, glow)]); g.set(hx + 8, y1 - 7, HOT[4]);
  g.set(hx + 4 + (f % 3) * 2, y1 - 11 - (f % 2), HOT[4]);
  g.set(hx + 9 - (f % 2) * 3, y1 - 13, HOT[3]);
  // The anvil in the middle, on its block, catching the glow on one side.
  const ax = L + 28;
  g.rect(ax, y1 - 4, 5, 5, TIMBER[2]); g.rect(ax, y1 - 4, 1, 5, '#7a4630');
  g.rect(ax - 3, y1 - 7, 11, 3, IRON[1]); g.rect(ax - 3, y1 - 7, 11, 1, IRON[3]); g.set(ax - 3, y1 - 6, HOT[2]);
  g.set(ax - 4, y1 - 7, IRON[2]);
  // Tools on the back wall: tongs, hammers.
  g.line(L + 44, y0 + 3, L + 46, y0 + 13, IRON[2]); g.line(L + 47, y0 + 3, L + 46, y0 + 13, IRON[2]);
  g.rect(L + 50, y0 + 3, 1, 9, TIMBER[3]); g.rect(L + 48, y0 + 3, 5, 2, IRON[2]);
  g.rect(L + 55, y0 + 4, 1, 8, TIMBER[3]); g.rect(L + 54, y0 + 4, 3, 2, IRON[3]);
  // A half-wall of planks at the front right, a few bars leaning on it.
  g.rect(L + 40, y1 - 7, W - 42, 8, TIMBER[2]);
  g.rect(L + 40, y1 - 7, W - 42, 1, TIMBER[3]);
  for (let x = L + 43; x < R - 1; x += 5) g.rect(x, y1 - 6, 1, 7, TIMBER[1]);
  g.line(L + 44, y1 - 13, L + 46, y1 - 7, IRON[3]); g.line(L + 47, y1 - 14, L + 49, y1 - 7, IRON[2]);
  post(g, L, 37, y1, 3);
  post(g, R - 2, 37, y1, 3);
  post(g, L + 38, 37, y1 - 8, 2);
  plinth(g, L - 1, R + 1, H - 3, H - 1, 9);
  g.rect(L + 2, H - 3, 36, 3, STONE[3]); g.rect(L + 2, H - 3, 36, 1, STONE[4]);
  g.outline(OUT);
  // The glow spilling out on the step (after the outline: no dark edge on light).
  for (let x = L + 4; x < L + 24; x++) if (r2(x, f, 3) < 0.5 + glow * 0.15) g.set(x, H - 3, HOT[3]);
  return g.rows();
}
// Puffs of smoke over (x, y), rising and drifting right with the frame.
function smokePuffs(g, x, y, f, seed) {
  for (let k = 0; k < 4; k++) {
    const t = ((f + k * 1.0) % 4) / 4;
    const px = x + Math.round(t * 7 + k);
    const py = y - Math.round(t * 8) - k * 2;
    const rad = 1 + Math.round(t * 2);
    if (py - rad < 0) continue;
    g.oval(px, py, rad + 1, rad, SMOKE[1 + (k % 2)]);
    g.set(px - 1, py - rad + 1, SMOKE[3]);
  }
}

// --- Billet's forge ---
function forgeFront(f = 0) {
  const W = 96;
  const H = 92;
  const g = new Grid(W + 8, H);
  const L = 4;
  const R = L + W - 1;
  // Smoke first.
  smokePuffs(g, L + 14, 10, f, 3);
  smokePuffs(g, L + 18, 6, (f + 2) % 4, 5);
  // Upper storey: plaster and dark timber, a long slot window, a big carved board between the floors.
  plaster(g, L, 26, R, 46, 6);
  for (let x = L; x <= R; x += 16) post(g, x === L ? L : x - 1, 26, 46, 2);
  post(g, R - 1, 26, 46, 2);
  beam(g, L, R, 45, 2);
  beam(g, L, R, 33, 1);
  for (const bx of [L + 4, L + 52, L + 68]) mushiko(g, bx, 37, 11, 6);
  // Main roof, a stone chimney at the left end breaking through it.
  slateRoof(g, L - 4, R + 4, 11, 25, { hip: 0.5, seed: 6 });
  const cx = L + 10;
  g.rect(cx, 2, 10, 20, STONE[2]); g.rect(cx, 2, 2, 20, STONE[3]); g.rect(cx + 9, 2, 1, 20, STONE[0]);
  for (let y = 4; y < 22; y += 3) for (let x = cx + ((y / 3) % 2 ? 1 : 3); x < cx + 9; x += 5) g.set(x, y, STONE[1]);
  for (let y = 5; y < 22; y += 3) g.rect(cx + 1, y, 8, 1, STONE[1]);
  g.rect(cx - 1, 1, 12, 2, STONE[3]); g.rect(cx - 1, 1, 12, 1, STONE[4]);
  g.rect(cx + 2, 0, 6, 1, INSIDE[0]);
  rimeUnder(g, L + 40, R, 27, 61, 0.15);
  // The big carved board over the door: Billet's mark and a hammer, gilt on dark wood, on two iron hangers.
  const sx = L + 26;
  g.rect(sx, 28, 44, 12, TIMBER[1]);
  g.rect(sx + 1, 29, 42, 10, TIMBER[2]);
  g.rect(sx + 1, 29, 42, 1, TIMBER[3]);
  g.rect(sx, 39, 44, 1, TIMBER[0]);
  mark(g, sx + 11, 34, GOLD[2], GOLD[1]); g.set(sx + 10, 33, GOLD[3]);
  // A hammer, gilt.
  g.rect(sx + 18, 32, 9, 3, GOLD[2]); g.rect(sx + 18, 32, 9, 1, GOLD[3]); g.rect(sx + 21, 35, 2, 3, GOLD[1]);
  g.rect(sx + 21, 35, 1, 3, GOLD[2]);
  mark(g, sx + 33, 34, GOLD[2], GOLD[1]);
  g.rect(sx + 3, 27, 1, 2, IRON[2]); g.rect(sx + 40, 27, 1, 2, IRON[2]);
  // The pent roof.
  slateRoof(g, L - 2, R + 2, 48, 53, { hip: 0, ridge: false, seed: 13 });
  g.rect(L - 2, 47, W + 4, 1, SLATE[4]);
  rimeUnder(g, L + 50, R, 55, 71, 0.2);
  // Ground floor: stone below (it stands on the canal), a wide double doorway with Billet's noren, a koshi
  // window, a barred window glowing from the forge inside, a stack of charcoal sacks by the wall.
  const yG0 = 57;
  const yG1 = H - 4;
  g.rect(L, 55, W, yG1 - 54, PLASTER[3]);
  beam(g, L, R, 55, 2);
  // Stone lower courses (the canal side of town is built up in stone).
  for (let y = yG1 - 9; y <= yG1; y++) {
    for (let x = L; x <= R; x++) {
      const row = Math.floor((yG1 - y) / 3);
      const joint = (x + row * 5) % 9 === 0 || (yG1 - y) % 3 === 2;
      g.set(x, y, joint ? STONE[1] : STONE[2 + (r2(Math.floor((x + row * 5) / 9), row, 7) < 0.5 ? 0 : 1)]);
    }
  }
  // The double door: two tiles wide (bays 2 and 3).
  doorway(g, L + 34, 28, yG0, yG1, NOREN, 'mark', 13);
  // Left: the forge's barred window, lit from inside.
  const wx = L + 5;
  const glow = [0, 1, 2, 1][f % 4];
  g.rect(wx, yG0 + 2, 20, 11, INSIDE[1]);
  g.rect(wx + 2, yG0 + 6, 16, 6, HOT[1 + glow]);
  g.rect(wx + 5, yG0 + 8, 9, 3, HOT[2 + glow]);
  for (let x = wx; x < wx + 20; x += 3) g.rect(x, yG0 + 2, 1, 11, IRON[1]);
  g.rect(wx - 1, yG0 + 1, 22, 1, TIMBER[3]); g.rect(wx - 1, yG0 + 13, 22, 1, STONE[4]);
  // Right: a lattice window and a rack of new tools by it.
  koshi(g, L + 68, yG0 + 2, 22, 12);
  // Posts.
  for (const x of [L, L + 31, L + 63, R - 2]) post(g, x, 57, yG1 - 10, 3);
  // A step down to the door.
  g.rect(L + 32, H - 3, 32, 3, STONE[3]); g.rect(L + 32, H - 3, 32, 1, STONE[4]);
  plinth(g, L - 1, L + 31, H - 3, H - 1, 17);
  plinth(g, L + 64, R + 1, H - 3, H - 1, 19);
  // The shaft's iron bearing on the right end of the wall, where the wheel's shaft comes in.
  g.rect(R - 5, 64, 6, 7, IRON[1]); g.rect(R - 5, 64, 6, 1, IRON[3]); g.rect(R - 3, 66, 3, 3, INSIDE[0]);
  g.outline(OUT);
  // The forge's glow on the step.
  for (let x = wx; x < wx + 20; x++) if (r2(x, f, 9) < 0.35 + glow * 0.1) g.set(x, yG0 + 14, HOT[3]);
  return g.rows();
}

// --- The water-wheel (face on, in the canal: the bottom third under water) ---
function waterWheel(f = 0) {
  const g = new Grid(56, 58);
  const cx = 28;
  const cy = 26;
  const R = 22;
  const wl = 44; // the waterline
  const turn = (f / 6) * (Math.PI / 4); // 8 paddles: an eighth of a turn loops
  // The rim: two rings (the near one drawn over spokes), paddles round it.
  const setW = (x, y, c) => { if (y < wl + (r2(x, 0, f) < 0.5 ? 0 : 1)) g.set(x, y, c); };
  for (let a = 0; a < 360; a += 1) {
    const t = (a * Math.PI) / 180;
    for (const rr of [R - 1, R - 2, R - 3]) {
      const x = cx + Math.cos(t) * rr;
      const y = cy + Math.sin(t) * rr;
      const lit = Math.sin(t) < -0.2 && Math.cos(t) < 0.4;
      setW(x, y, rr === R - 1 ? (lit ? WOOD[3] : WOOD[1]) : rr === R - 3 ? WOOD[1] : WOOD[2]);
    }
  }
  // Spokes: eight, from the hub to the rim.
  for (let k = 0; k < 8; k++) {
    const t = turn + (k * Math.PI) / 4;
    for (let d = 3; d < R - 3; d++) {
      const x = cx + Math.cos(t) * d;
      const y = cy + Math.sin(t) * d;
      setW(x, y, WOOD[2]);
      setW(x + Math.sin(t) * 0.8, y - Math.cos(t) * 0.8, WOOD[3]);
    }
  }
  // Paddles: boards standing out from the rim, wet and dark on the lower half.
  for (let k = 0; k < 16; k++) {
    const t = turn + (k * Math.PI) / 8;
    const wet = Math.sin(t) > 0.1;
    for (let d = R - 1; d <= R + 2; d++) {
      for (let s = -1; s <= 1; s++) {
        const x = cx + Math.cos(t) * d - Math.sin(t) * s;
        const y = cy + Math.sin(t) * d + Math.cos(t) * s;
        setW(x, y, s === -1 ? (wet ? WOOD[2] : WOOD[4]) : wet ? WOOD[1] : WOOD[3]);
      }
    }
  }
  // The hub with its iron hoop and the square end of the shaft.
  g.oval(cx, cy, 4, 4, IRON[1]);
  g.oval(cx, cy, 3, 3, WOOD[2]);
  g.rect(cx - 2, cy - 2, 4, 4, IRON[2]); g.set(cx - 2, cy - 2, IRON[3]);
  g.rect(cx - 1, cy - 1, 2, 2, IRON[0]);
  g.outline(OUT);
  // Water: falling off the paddles on the rising (left) side, foam where it churns in, ripples.
  for (let k = 0; k < 7; k++) {
    const x = cx - R + 1 + Math.floor(r(k * 7 + f) * 6);
    const y = cy + 4 + Math.floor(((k * 5 + f * 3) % 16));
    if (y < wl) g.set(x, y, WATER[3 + (k % 2)]);
  }
  // The wheel's lower rim and paddles under the water, seen dimly.
  for (let a = 0; a < 180; a += 2) {
    const t = (a * Math.PI) / 180;
    for (const rr of [R - 1, R + 1]) {
      const x = Math.round(cx + Math.cos(t) * rr);
      const y = Math.round(cy + Math.sin(t) * rr);
      if (y > wl + 1 && y < wl + 6) g.set(x, y, WATER[0]);
    }
  }
  for (let k = 0; k < 16; k++) {
    const t = turn + (k * Math.PI) / 8;
    const x = Math.round(cx + Math.cos(t) * (R + 1));
    const y = Math.round(cy + Math.sin(t) * (R + 1));
    if (y > wl + 1 && y < wl + 6) { g.set(x, y, WATER[0]); g.set(x + 1, y, WATER[1]); }
  }
  // Churned foam where the paddles go in: thick under the wheel, breaking up away from it.
  for (let x = 1; x < 55; x++) {
    const d = Math.abs(x - cx) / 27;
    const rows = d < 0.75 ? 2 : 1;
    for (let j = 0; j <= rows; j++) {
      const v = r2(x, j, f * 7 + 1);
      if (v < 0.92 - d * 0.9 - j * 0.15) g.set(x, wl + j - (j === 0 && r2(x, f, 2) < 0.3 ? 1 : 0), j === 0 ? PLASTER[4] : v < 0.4 ? WATER[4] : WATER[3]);
    }
    if (r2(x, f, 4) < 0.3 - d * 0.25) g.set(x, wl + 3 + Math.floor(r2(x, f, 5) * 2), WATER[4]);
    if (r2(x, f, 6) < 0.2 - d * 0.15) g.set(x, wl + 5 + Math.floor(r2(x, f, 7) * 5), WATER[3]);
  }
  // A splash thrown up off the downstroke (right side).
  const sp = f % 3;
  g.set(cx + R - 2 + sp, wl - 2 - sp, WATER[4]); g.set(cx + R + sp, wl - 3, PLASTER[4]); g.set(cx + R + 2, wl - 1 - sp, WATER[4]);
  g.set(cx + R - 6 - sp, wl - 1, WATER[4]);
  return g.rows();
}
// The shaft from the hub to the wall: timber with iron bands, the bands rolling round as it turns.
function wheelShaft(f = 0) {
  const g = new Grid(18, 12);
  g.rect(0, 3, 18, 5, WOOD[2]);
  g.rect(0, 3, 18, 1, WOOD[3]);
  g.rect(0, 7, 18, 1, WOOD[1]);
  for (let x = (f % 4) * 1; x < 18; x += 4) { g.rect(x, 3, 1, 5, WOOD[1]); }
  for (const x of [3, 12]) { g.rect(x, 2, 2, 7, IRON[1]); g.set(x, 3, IRON[3]); }
  g.outline(OUT);
  // Drips off it.
  if (f % 2) g.set(8, 10, WATER[3]);
  else g.set(13, 9, WATER[3]);
  return g.rows();
}

// --- Signboards on brackets ---
// The iron bracket from the wall plate (left) out to the right, a scroll under it, two short chains down.
function bracket(g, x1 = 19) {
  g.rect(0, 1, 2, 10, IRON[1]); g.set(0, 1, IRON[3]); g.set(0, 2, IRON[2]); g.set(1, 4, IRON[0]); g.set(1, 8, IRON[0]);
  g.rect(2, 2, x1 - 1, 1, IRON[2]);
  g.set(x1 + 1, 2, IRON[2]); g.set(x1 + 1, 1, IRON[3]); g.set(x1, 1, IRON[2]);
  // The brace, curving up from low on the plate, and a little curl where it meets the arm.
  g.line(2, 10, 6, 7, IRON[1]); g.line(6, 7, 11, 3, IRON[1]);
  g.set(12, 3, IRON[1]); g.set(4, 6, IRON[2]); g.set(4, 5, IRON[1]);
}
function chains(g, xs, y0, y1) {
  for (const x of xs) for (let y = y0; y <= y1; y++) g.set(x, y, y % 2 ? IRON[2] : IRON[3]);
}
function sign(kind) {
  const g = new Grid(24, 30);
  bracket(g, 20);
  if (kind === 'sword') {
    // A carved wooden sword hung level: a long blade painted steel, a gold guard, a red-wrapped hilt.
    // A big carved wooden sword hung level on two chains, the blade painted steel with a curve to it, a gold
    // guard, a red-wrapped hilt, a tassel.
    chains(g, [8, 18], 4, 10);
    for (let x = 7; x <= 22; x++) {
      const y = 12 - Math.round(((x - 7) / 15) ** 2 * 2);
      g.set(x, y, WHITE[2]); g.set(x, y + 1, PLASTER[3]); g.set(x, y + 2, PLASTER[1]);
    }
    g.set(23, 10, PLASTER[2]); g.set(23, 11, PLASTER[1]);
    g.rect(5, 10, 2, 6, GOLD[2]); g.set(5, 10, GOLD[3]); g.set(6, 15, GOLD[1]);
    g.rect(1, 12, 4, 3, RED[1]); g.set(1, 12, RED[3]); g.set(3, 12, RED[3]); g.set(2, 14, RED[0]); g.set(4, 14, RED[0]);
    g.set(0, 13, GOLD[1]); g.set(0, 15, RED[2]); g.set(0, 16, RED[2]); g.set(1, 17, RED[1]);
  } else if (kind === 'helmet') {
    // A carved helmet: a dark blue ribbed bowl, a brim, the neck guard flaring in laced rows, a gold crescent.
    chains(g, [9, 15], 4, 9);
    for (let y = 9; y <= 15; y++) {
      const ww = Math.round(7 * Math.sqrt(1 - ((15 - y) / 6.5) ** 2));
      for (let x = 12 - ww; x <= 12 + ww; x++) g.set(x, y, (x - 12) % 3 === 0 ? NOREN[1] : x < 11 ? NOREN[3] : NOREN[2]);
    }
    g.set(9, 10, NOREN[4]); g.set(8, 11, NOREN[4]);
    g.rect(11, 8, 3, 2, GOLD[2]); g.set(11, 8, GOLD[3]);
    for (let k = 0; k < 3; k++) {
      const y = 16 + k * 2;
      g.rect(3 - k, y, 19 + k * 2, 2, NOREN[2 - (k % 2)]);
      g.rect(3 - k, y, 19 + k * 2, 1, NOREN[3]);
      for (let x = 4 - k; x < 22 + k; x += 3) g.set(x, y + 1, GOLD[1]);
    }
    g.rect(5, 15, 15, 1, NOREN[4]);
    g.rect(1, 22, 23, 1, NOREN[0]);
    // The crescent, rising from the brow in a wide V.
    g.line(12, 14, 7, 8, GOLD[2]); g.line(12, 14, 17, 8, GOLD[1]);
    g.line(7, 8, 4, 7, GOLD[3]); g.line(17, 8, 20, 7, GOLD[2]);
    g.set(12, 13, GOLD[3]); g.set(12, 14, GOLD[2]);
  } else if (kind === 'mask') {
    // A carved fox mask: white face, red flame marks, a gold ring hanging under it.
    chains(g, [12], 4, 7);
    g.poly([[5, 8], [9, 12], [15, 12], [19, 8], [19, 17], [14, 24], [12, 25], [10, 24], [5, 17]], PLASTER[4]);
    g.poly([[6, 9], [9, 12], [7, 13]], RED[2]); g.poly([[18, 9], [15, 12], [17, 13]], RED[1]);
    g.set(6, 10, PINK[3]); g.set(18, 10, PINK[2]);
    g.line(8, 15, 10, 16, OUT); g.line(16, 15, 14, 16, OUT);
    g.line(8, 14, 10, 15, RED[2]); g.line(16, 14, 14, 15, RED[2]);
    g.rect(11, 21, 3, 2, OUT); g.set(12, 23, RED[1]);
    g.line(12, 13, 12, 18, RED[2]); g.set(11, 13, RED[2]); g.set(13, 13, RED[2]);
    for (let y = 9; y < 24; y++) for (let x = 15; x < 20; x++) if (g.get(x, y) === PLASTER[4] && r2(x, y, 3) < 0.5) g.set(x, y, PLASTER[3]);
    chains(g, [12], 26, 26); g.set(11, 27, GOLD[2]); g.set(13, 27, GOLD[2]); g.set(12, 28, GOLD[1]);
  } else if (kind === 'doll') {
    // A carved doll: a round black-haired head, a red kimono painted with white flowers, a wide obi.
    chains(g, [12], 4, 6);
    g.oval(12, 10, 4, 4, INSIDE[2]);
    g.oval(12, 11, 3, 3, PLASTER[4]);
    g.rect(9, 7, 7, 3, INSIDE[2]); g.set(10, 7, '#3a3a4a');
    g.set(11, 11, OUT); g.set(13, 11, OUT); g.set(11, 13, RED[2]); g.set(13, 13, RED[2]);
    g.poly([[8, 15], [16, 15], [18, 27], [6, 27]], RED[2]);
    g.rect(7, 19, 11, 3, GOLD[2]); g.rect(7, 19, 11, 1, GOLD[3]);
    for (const [x, y] of [[9, 16], [15, 17], [10, 24], [15, 25], [12, 23]]) { g.set(x, y, WHITE[2]); g.set(x + 1, y, PINK[3]); }
    for (let y = 15; y < 28; y++) for (let x = 14; x < 19; x++) if (g.get(x, y) === RED[2]) g.set(x, y, RED[1]);
    g.rect(7, 26, 11, 1, RED[0]);
  } else if (kind === 'sack') {
    // A carved sack, tied at the neck, a coin and a sprig of rice painted on it (the general store).
    chains(g, [12], 4, 6);
    g.rect(10, 7, 5, 3, SACK[2]); g.set(9, 7, SACK[3]); g.set(15, 7, SACK[1]);
    g.rect(10, 10, 5, 1, ROPE[1]); g.set(15, 11, ROPE[1]); g.set(16, 12, ROPE[0]);
    g.oval(12, 18, 7, 8, SACK[2]);
    g.oval(11, 17, 5, 6, SACK[3]);
    for (let y = 12; y < 27; y++) for (let x = 14; x < 20; x++) if (g.get(x, y) && r2(x, y, 5) < 0.6) g.set(x, y, SACK[1]);
    g.oval(12, 19, 3, 3, GOLD[2]); g.rect(11, 18, 2, 2, SACK[1]); g.set(11, 17, GOLD[3]);
    g.line(17, 13, 19, 9, GREEN[2]); g.set(19, 8, STRAW[3]); g.set(20, 9, STRAW[3]); g.set(18, 9, STRAW[2]);
  } else if (kind === 'noodle') {
    // A round board: a bowl of noodles, chopsticks over it, steam curling up.
    chains(g, [7, 17], 4, 6);
    g.oval(12, 16, 9, 9, TIMBER[2]);
    g.oval(12, 16, 8, 8, PALEWOOD[1]);
    g.oval(11, 15, 6, 6, PALEWOOD[2]);
    g.poly([[5, 17], [19, 17], [16, 23], [8, 23]], RED[1]);
    g.rect(5, 17, 15, 1, RED[3]);
    g.rect(6, 16, 13, 1, PAPER[2]); for (let x = 7; x < 18; x += 2) g.set(x, 15, PAPER[3]);
    g.rect(8, 23, 8, 1, RED[0]);
    g.line(9, 14, 19, 9, TIMBER[0]); g.line(10, 15, 20, 10, TIMBER[1]);
    g.set(9, 10, WHITE[2]); g.set(10, 9, WHITE[1]); g.set(9, 8, WHITE[2]);
    g.set(13, 11, WHITE[2]); g.set(14, 10, WHITE[1]);
    g.set(12, 19, GOLD[2]); g.set(13, 19, GOLD[2]); g.set(12, 20, PLASTER[4]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- The square ---
function trough(f = 0, cat = false) {
  const g = new Grid(36, 30);
  // The spout post at the back left: a stone post with a bamboo pipe, water falling into the trough.
  g.rect(4, 4, 6, 16, STONE[2]); g.rect(4, 4, 2, 16, STONE[3]); g.rect(9, 4, 1, 16, STONE[0]);
  g.rect(3, 3, 8, 2, STONE[3]); g.rect(3, 3, 8, 1, STONE[4]);
  g.rect(9, 8, 6, 2, GREEN[2]); g.rect(9, 8, 6, 1, GREEN[3]); g.set(14, 8, GREEN[1]);
  // The trough: a long granite box seen from above-front, rounded corners, the water inside.
  const x0 = 2;
  const x1 = 33;
  g.rect(x0 + 1, 14, x1 - x0 - 1, 4, STONE[3]);
  g.rect(x0, 15, x1 - x0 + 1, 2, STONE[3]);
  g.rect(x0 + 2, 15, x1 - x0 - 3, 3, WATER[1]);
  g.rect(x0 + 2, 15, x1 - x0 - 3, 1, STONE[1]);
  g.rect(x0 + 4, 16, 8, 1, WATER[3]); g.rect(x0 + 18, 17, 6, 1, WATER[2]);
  g.rect(x0 + 1, 14, x1 - x0 - 1, 1, STONE[4]);
  // Front face, chiselled, darker to the right.
  for (let y = 18; y <= 26; y++) {
    for (let x = x0; x <= x1; x++) {
      if ((x === x0 || x === x1) && (y === 26)) continue;
      let c = 2;
      if (x > x0 + (x1 - x0) * 0.65) c = 1;
      if (y === 18) c = 4;
      if (y === 26) c = 0;
      if (r2(x, y, 4) < 0.08) c = Math.max(0, c - 1);
      g.set(x, y, STONE[c]);
    }
  }
  g.rect(x0 + 2, 19, x1 - x0 - 3, 1, STONE[3]);
  g.rect(x0 + 2, 24, x1 - x0 - 3, 1, STONE[1]);
  // A dipper on the rim.
  g.rect(24, 12, 1, 3, PALEWOOD[2]); g.line(24, 12, 30, 10, PALEWOOD[2]); g.rect(22, 13, 4, 2, PALEWOOD[1]);
  // The trickle (animated) and its rings.
  const fall = f % 3;
  g.rect(14, 10, 1, 5, WATER[3]); g.set(14, 10 + fall, WHITE[2]); g.set(14, 12 + fall, WATER[4]);
  g.set(13, 16, fall === 1 ? WATER[4] : WATER[3]); g.set(15, 16, fall === 2 ? WATER[4] : WATER[3]);
  if (cat) {
    // A cat asleep on the rim, curled, its tail over its nose, breathing.
    // (redrawn 13 Dec 2026 sprite pass: read as a stone on the rim) A tabby loaf: a round back shaded from the
    // top left with three stripes, its head tucked at the right end with two pointed ears up and a shut eye,
    // the tail wrapped along the front, breathing (the back rises a pixel).
    const b = f % 2;
    const T = ['#4a3a32', '#7a6352', '#a88a70', '#d2b898'];
    for (let dy = -4; dy <= 2; dy++) for (let dx = -6; dx <= 5; dx++) {
      const ny = (dy + (dy < 0 ? b * 0.25 : 0)) / (dy < 0 ? 3.6 + b * 0.5 : 2.4);
      const nx = dx / 6;
      if (nx * nx + ny * ny > 1) continue;
      g.set(26 + dx, 13 + dy, T[lightAt(nx, ny)]);
    }
    for (const sx of [22, 25, 28]) { g.set(sx, 10 - b, T[0]); g.set(sx + 1, 11 - b, T[0]); g.set(sx, 12, T[1]); }
    // The head, tucked down at the right end.
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy > 5) continue;
      g.set(31 + dx, 12 + dy, T[lightAt(dx / 2.4, dy / 2.4)]);
    }
    g.set(30, 9, T[2]); g.set(30, 8, T[3]); g.set(29, 9, T[2]);       // left ear
    g.set(33, 9, T[1]); g.set(33, 8, T[2]); g.set(32, 9, T[1]);       // right ear
    g.set(30, 12, T[0]); g.set(31, 12, T[0]);                           // the shut eye
    g.set(32, 13, '#e8a8a0');                                           // nose
    // The tail round the front, its tip over the nose.
    for (let x = 21; x <= 31; x++) g.set(x, 15, x > 28 ? T[2] : T[1]);
    g.set(32, 14, T[2]); g.set(32, 15, T[0]);
  }
  outlineLit(g);
  // Rime lace on the shaded right end and wet darker ground (no outline under the drips).
  if (!cat) rimeTop(g, 28, 34, 17, 0.4);
  g.set(x1, 20, ICE[1]); g.set(x1, 22, ICE[0]); g.set(x1 - 1, 25, ICE[1]);
  return g.rows();
}
function noticeBoard() {
  const g = new Grid(36, 42);
  // Two posts, a little slate roof over the board, posters pinned on.
  pole(g, 4, 6, 41, 3, TIMBER);
  pole(g, 29, 6, 41, 3, TIMBER);
  g.rect(3, 10, 30, 20, TIMBER[2]);
  g.rect(4, 11, 28, 18, PALEWOOD[1]);
  for (let y = 12; y < 29; y += 3) g.rect(4, y, 28, 1, PALEWOOD[0]);
  slateRoof(g, 1, 34, 4, 8, { hip: 0.9, ridge: false, seed: 23 });
  g.rect(8, 3, 20, 1, MORTAR[1]);
  // The festival poster: red, a gold carp, a moon.
  g.rect(6, 12, 10, 14, RED[2]); g.rect(6, 12, 10, 1, RED[3]); g.rect(6, 25, 10, 1, RED[0]);
  g.oval(13, 14, 1, 1, PAPER[3]);
  g.oval(10, 19, 3, 2, GOLD[2]); g.set(13, 19, GOLD[2]); g.set(14, 18, GOLD[2]); g.set(14, 20, GOLD[2]); g.set(8, 19, OUT);
  for (let x = 7; x < 15; x += 2) g.set(x, 23, PAPER[3]);
  // The Brolly poster: a red umbrella with one eye, "SEEN HERE".
  g.rect(18, 13, 8, 10, PAPER[3]);
  g.oval(22, 16, 3, 2, RED[2]); g.rect(19, 17, 7, 1, PAPER[3]); g.set(19, 16, RED[2]); g.set(25, 16, RED[1]);
  g.set(23, 15, OUT); g.rect(22, 17, 1, 3, TIMBER[1]); g.set(21, 20, TIMBER[1]);
  g.rect(19, 21, 6, 1, INSIDE[2]);
  // Small notes, one with a cat on it, one torn.
  g.rect(27, 12, 4, 5, PAPER[2]); g.set(28, 14, CAT[1]); g.set(29, 14, CAT[1]); g.set(28, 13, CAT[1]);
  g.rect(27, 19, 4, 6, PAPER[3]); g.rect(27, 21, 3, 1, INSIDE[2]); g.rect(27, 23, 2, 1, INSIDE[2]);
  g.rect(17, 24, 9, 4, PAPER[1]); g.set(25, 27, null);
  for (const [x, y] of [[11, 12], [22, 13], [29, 12], [29, 19], [21, 24]]) g.set(x, y, RED[1]);
  g.outline(OUT);
  rimeUnder(g, 18, 34, 9, 7, 0.35);
  return g.rows();
}
// Ribbon streamers on a line between two tall poles, flapping.
function festivalPoles(f = 0) {
  const w = 52;
  const g = new Grid(w, 62);
  for (const x of [3, w - 5]) {
    pole(g, x, 4, 61, 2, PALEWOOD);
    g.oval(x + 1, 3, 2, 2, GOLD[2]); g.set(x, 2, GOLD[3]);
    g.rect(x, 54, 2, 7, PALEWOOD[0]);
  }
  sagLine(g, 4, 7, w - 4, 7, 7, ROPE[2]);
  const cols = [RED[2], PAPER[3], BLUE[3], GOLD[2], PINK[3], NOREN[2]];
  for (let k = 0; k < 13; k++) {
    const x = 7 + k * 3;
    const y = Math.round(sagY(4, 7, w - 4, 7, 7, x)) + 1;
    const len = 9 + Math.floor(r(k * 5) * 10);
    const c = cols[k % cols.length];
    for (let j = 0; j < len; j++) {
      const sway = Math.round(Math.sin((j / 4) + f * 1.6 + k) * Math.min(2, j / 5)) + Math.round(j * 0.15);
      g.set(x + sway, y + j, c);
      if (j < len - 2) g.set(x + sway + 1, y + j, c === PAPER[3] ? PAPER[1] : c);
    }
  }
  g.outline(OUT);
  return g.rows();
}
// One pole with a five-colour windsock streaming out.
function festivalPole(f = 0) {
  const g = new Grid(30, 64);
  pole(g, 4, 6, 63, 2, PALEWOOD);
  g.oval(5, 4, 2, 2, GOLD[2]); g.set(4, 3, GOLD[3]);
  g.rect(4, 56, 2, 7, PALEWOOD[0]);
  // The ring at the top and the sock: five bands, tapering, rippling.
  g.rect(6, 7, 3, 7, GOLD[1]);
  const bands = [BLUE[2], RED[2], PAPER[3], GOLD[2], GREEN[2]];
  for (let x = 0; x < 20; x++) {
    const wave = Math.round(Math.sin(x / 3.5 - f * 1.5) * (x / 10));
    const top = 7 + Math.round(x * 0.35) + wave;
    const hgt = Math.max(2, 7 - Math.round(x * 0.2));
    for (let j = 0; j < hgt; j++) g.set(8 + x, top + j, bands[Math.min(4, Math.floor((j / hgt) * 5))]);
    if (x > 15 && (x + f) % 2) g.set(8 + x, top + hgt, bands[(x + f) % 5]);
  }
  g.outline(OUT);
  return g.rows();
}
function stallFrame(half = false) {
  const w = half ? 52 : 36;
  const g = new Grid(w, 44);
  const fr = half ? [3, 25, w - 5] : [3, w - 5];
  // Back posts (shorter, higher on screen), front posts, crossbeams.
  for (const x of fr) pole(g, x + 2, 6, 30, 2, PALEWOOD);
  g.rect(4, 6, w - 7, 2, PALEWOOD[2]); g.rect(4, 6, w - 7, 1, PALEWOOD[3]);
  for (const x of fr) pole(g, x, 12, 43, 2, PALEWOOD);
  g.rect(2, 12, w - 4, 2, PALEWOOD[2]); g.rect(2, 12, w - 4, 1, PALEWOOD[3]);
  for (const x of fr) g.line(x + 1, 12, x + 3, 7, PALEWOOD[1]);
  // The counter: planks on two trestles.
  // (13 Dec sprite pass) The counter has depth now: a lit plank top seen from above, a darker front edge, and the
  // board under it in the counter's shadow.
  g.rect(2, 28, w - 4, 2, PALEWOOD[3]); g.rect(2, 28, w - 4, 1, '#e8d8b4');
  g.rect(2, 30, w - 4, 2, PALEWOOD[1]); g.rect(2, 31, w - 4, 1, PALEWOOD[0]);
  for (let x = 8; x < w - 6; x += 9) g.set(x, 29, PALEWOOD[2]);
  // A front board nailed under the counter on the left half only (it's not finished).
  g.rect(5, 32, Math.round((w - 10) * 0.45), 5, PALEWOOD[1]); g.rect(5, 32, Math.round((w - 10) * 0.45), 1, PALEWOOD[0]);
  if (!half) {
    // Left on the counter: a hammer and a little heap of nails; planks leaning on the right post.
    g.rect(10, 27, 7, 2, IRON[2]); g.rect(15, 26, 2, 3, IRON[3]); g.rect(9, 27, 1, 2, TIMBER[3]);
    g.set(20, 28, IRON[3]); g.set(21, 28, IRON[2]); g.set(22, 28, IRON[3]);
    g.line(w - 2, 18, w - 5, 43, PALEWOOD[3]); g.line(w - 1, 18, w - 4, 43, PALEWOOD[2]);
  } else {
    // The canvas half on: a striped cloth over the left part, its loose end hanging over the middle beam.
    for (let x = 3; x < 30; x++) {
      const stripe = Math.floor((x - 3) / 4) % 2 ? NOREN[2] : PAPER[3];
      const sag = Math.round(Math.sin(((x - 3) / 27) * Math.PI) * 2);
      for (let y = 6 + sag; y < 13 + sag; y++) g.set(x, y, stripe === PAPER[3] && y > 10 + sag ? PAPER[1] : stripe);
      g.set(x, 13 + sag, stripe === NOREN[2] ? NOREN[0] : PAPER[0]);
      // The front flap, scalloped.
      if ((x - 3) % 4 < 3) g.set(x, 14 + sag, stripe);
    }
    for (let y = 13; y < 26; y++) {
      const x = 29 + Math.round(Math.sin(y / 3) * 1.2);
      g.set(x, y, NOREN[2]); g.set(x + 1, y, PAPER[3]); g.set(x + 2, y, NOREN[1]);
    }
    // A rolled canvas and a rope coil on the counter.
    g.rect(33, 26, 12, 3, PAPER[2]); g.rect(33, 26, 12, 1, PAPER[3]); g.oval(45, 27, 1, 1, PAPER[1]);
    g.oval(14, 27, 4, 2, ROPE[1]); g.oval(14, 27, 2, 1, ROPE[3]);
  }
  outlineLit(g);
  footShadow(g, 2, 3);
  return g.rows();
}
// Paper lanterns (unlit) on a line between two posts, swaying a little.
function lanternString(f = 0) {
  const w = 52;
  const g = new Grid(w, 46);
  for (const x of [3, w - 5]) {
    pole(g, x, 4, 45, 2, TIMBER);
    g.rect(x - 1, 4, 4, 1, TIMBER[3]); g.set(x + (x < 10 ? 2 : -1), 5, IRON[2]);
  }
  sagLine(g, 4, 5, w - 4, 5, 6, ROPE[1]);
  const kinds = [RED[2], PAPER[2], RED[2], PAPER[2], RED[2]];
  for (let k = 0; k < 5; k++) {
    const x0 = 10 + k * 8;
    const sw = [0, 1, 0, -1][(f + k) % 4];
    const ly = Math.round(sagY(4, 5, w - 4, 5, 6, x0)) + 1;
    g.set(x0, ly, ROPE[0]); g.set(x0 + sw, ly + 1, ROPE[0]);
    const cx = x0 + sw;
    const c = kinds[k];
    const lo = c === RED[2] ? RED[1] : PAPER[0];
    const hi = c === RED[2] ? RED[3] : PAPER[3];
    g.rect(cx - 1, ly + 2, 3, 1, TIMBER[1]);
    for (let y = 0; y < 7; y++) {
      const ww = Math.round(2.6 * Math.sqrt(1 - ((y - 3) / 4) ** 2));
      g.rect(cx - ww, ly + 3 + y, ww * 2 + 1, 1, y % 2 ? c : lo);
      g.set(cx - ww + 1, ly + 3 + y, hi);
    }
    g.rect(cx - 1, ly + 10, 3, 1, TIMBER[1]);
    g.set(cx, ly + 11, GOLD[1]); g.set(cx, ly + 12, GOLD[2]);
  }
  g.outline(OUT);
  rimeTop(g, 6, w - 6, 3, 0.1);
  return g.rows();
}
// A handcart heaped with paper carp, one on a stick.
// (redrawn 13 Dec 2026 sprite pass: was a jumble of six clashing fish over a flat bed) Fewer, cleaner carp: each
// a tapering paper body lit along the top, a round eye, scale marks, a forked tail; a cart bed with a lit rim and
// shaded boards, a proper spoked wheel, the handles out to the left, a prop leg, a shadow under it.
function fishCart() {
  const g = new Grid(40, 34);
  // Handles.
  g.line(0, 23, 7, 21, PALEWOOD[2]); g.line(0, 24, 7, 22, PALEWOOD[0]);
  // The bed.
  g.rect(5, 19, 29, 7, PALEWOOD[2]);
  g.rect(5, 19, 29, 1, PALEWOOD[3]);
  g.rect(5, 20, 29, 1, '#e2cfa8');
  g.rect(5, 25, 29, 1, PALEWOOD[0]);
  g.rect(28, 21, 6, 4, PALEWOOD[1]);
  for (let x = 12; x < 33; x += 7) g.rect(x, 21, 1, 4, PALEWOOD[1]);
  // Prop leg at the back.
  g.rect(8, 26, 2, 7, PALEWOOD[1]); g.set(8, 26, PALEWOOD[2]);
  // The wheel: a rim, six spokes, an iron hub.
  const wx = 24;
  const wy = 27;
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 6.3 || d < 4.6) continue;
    g.set(wx + dx, wy + dy, dx + dy < -2 ? PALEWOOD[2] : dx + dy > 3 ? TIMBER[1] : PALEWOOD[1]);
  }
  for (let k = 0; k < 6; k++) {
    const ang = k * Math.PI / 3 + 0.3;
    g.line(wx, wy, wx + Math.round(Math.cos(ang) * 4.6), wy + Math.round(Math.sin(ang) * 4.6), PALEWOOD[1]);
  }
  g.rect(wx - 1, wy - 1, 2, 2, IRON[2]); g.set(wx - 1, wy - 1, IRON[3]);
  // A paper carp: x is the head, s the direction it faces (1 = facing left, body runs right).
  const carp = (x, y, P, s = 1) => {
    for (let k = 0; k < 11; k++) {
      const half = k < 1 ? 1 : k > 8 ? 1 : 2;
      for (let j = -half; j < half; j++) {
        const c = j === -half ? P[3] : j === half - 1 ? P[0] : (k % 2 === 0 && k > 2 && k < 9) ? P[2] : P[1];
        g.set(x + k * s, y + j, c);
      }
    }
    // Tail fork.
    g.set(x + 11 * s, y - 2, P[2]); g.set(x + 12 * s, y - 2, P[1]);
    g.set(x + 11 * s, y + 1, P[1]); g.set(x + 12 * s, y + 1, P[0]);
    // The eye: a pale ring round a dark pupil.
    g.set(x + 1 * s, y - 1, PAPER[3]); g.set(x + 2 * s, y - 1, PAPER[3]); g.set(x + 1 * s, y, PAPER[2]); g.set(x + 2 * s, y, OUT);
    g.set(x, y, P[0]);                                    // the mouth
  };
  const R = [RED[0], RED[1], RED[2], RED[3]];
  const B = [BLUE[0], BLUE[1], BLUE[2], BLUE[3]];
  const Y = [GOLD[0], GOLD[1], GOLD[2], GOLD[3]];
  const K = [PINK[0], PINK[1], PINK[2], PINK[3]];
  carp(12, 13, Y, 1);
  carp(30, 14, K, -1);
  carp(7, 17, R, 1);
  carp(20, 17, B, 1);
  // One on a stick, flying.
  g.line(33, 18, 36, 1, PALEWOOD[2]); g.line(34, 18, 37, 2, PALEWOOD[0]);
  carp(36, 4, R, -1);
  outlineLit(g);
  footShadow(g, 2, 3);
  return g.rows();
}
// A lantern post with a crossarm, the lantern hung on its hook, a ladder up against it (the man never gets down).
function ladderLantern() {
  const g = new Grid(30, 62);
  pole(g, 12, 4, 61, 3, TIMBER);
  g.rect(10, 59, 7, 3, STONE[2]); g.rect(10, 59, 7, 1, STONE[3]);
  g.rect(12, 8, 14, 2, TIMBER[2]); g.rect(12, 8, 14, 1, TIMBER[3]);
  g.line(14, 14, 20, 9, TIMBER[2]);
  g.set(24, 10, IRON[2]); g.set(24, 11, IRON[2]);
  // The lantern (unlit).
  for (let y = 0; y < 9; y++) {
    const ww = Math.round(3.4 * Math.sqrt(1 - ((y - 4) / 5) ** 2));
    g.rect(24 - ww, 13 + y, ww * 2 + 1, 1, y % 2 ? PAPER[2] : PAPER[1]);
    g.set(24 - ww + 1, 13 + y, PAPER[3]);
  }
  g.rect(22, 12, 5, 1, TIMBER[1]); g.rect(22, 22, 5, 1, TIMBER[1]); g.set(24, 23, RED[2]); g.set(24, 24, RED[1]);
  // The ladder, leaning on the post from the left.
  for (const x0 of [1, 7]) { g.line(x0, 61, x0 + 9, 6, PALEWOOD[2]); g.line(x0 + 1, 61, x0 + 10, 6, PALEWOOD[1]); }
  for (let k = 0; k < 10; k++) {
    const t = (k + 0.5) / 10;
    const y = Math.round(61 - t * 55);
    const xa = Math.round(1 + t * 9);
    g.line(xa + 1, y, xa + 7, y, PALEWOOD[3]);
  }
  g.outline(OUT);
  return g.rows();
}
// A man up the ladder at the lantern (ww_1, ww_3): the same post and ladder, and the porter's mate up it, one of the
// town's own folk (the festival hand: a gull in a red jacket, from ch7MoatFolk.js) seen from behind at his normal
// size, one boot a rung above the other, his left hand on the rail, his right up at the lantern's hook tying it on.
// Frames: his hand works at the hook (up, twist, down), and he leans in to it a pixel. (13 Dec 2026, redrawn: he was
// small and simple, one leg barely showed, only his arm moved.)
const LADDER_MATE = C7F_MT_CAST.find((c) => c.id === 'mt_festival_hand');
function ladderMan(f = 0) {
  const k = f % 4;
  const lean = k === 1 || k === 2 ? 1 : 0;
  const body = LADDER_MATE.up.b; // the step frame: one boot a rung up
  const ox = lean; // only his top half leans; his boots stay on the rungs
  const oy = 13; // his boots on the rung at y 36
  const g = new Grid(30, 62);
  // His right arm, raised to the hook: red sleeve, white wing-tip of a hand, drawn under him and outlined.
  const JACKET = ['#902a24', '#c8443a', '#e2645a'];
  const hand = [[19, 17], [20, 15], [20, 16], [19, 18]][k];
  const sx = ox + 13;
  const sy = oy + 13;
  g.thick(sx, sy, hand[0] - 1, hand[1] + 1, 2, JACKET[1]);
  g.line(sx + 1, sy - 1, hand[0], hand[1] + 1, JACKET[2]);
  g.rect(hand[0] - 1, hand[1] - 1, 2, 2, '#f4f2ee');
  g.set(hand[0], hand[1] - 1, '#ffffff');
  g.outline(OUT);
  // Him, from behind (his own outline comes with him).
  body.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') g.set((y < 15 ? ox : 0) + x, oy + y, C7F_MT_PALETTE[ch]); }));
  const man = g.rows();
  const base = ladderLantern();
  // He stands in front of the ladder, so he's laid over it.
  return base.map((row, y) => [...row].map((ch, x) => (man[y][x] !== '.' ? man[y][x] : ch)).join(''));
}
// The mouth of a lane between two house roofs (ww_2's south-east lane down to the harbour steps), 5 tiles wide,
// set on the roof row and the row under it: the lane in the houses' shade, steps going down and away into it, a
// gutter, iron hooks on the two eaves corners with a line of paper lanterns strung across. (13 Dec 2026)
function laneMouth() {
  const g = new Grid(80, 40);
  // The lantern line between the eaves hooks.
  g.rect(14, 9, 2, 3, IRON[1]); g.rect(64, 9, 2, 3, IRON[1]);
  sagLine(g, 15, 11, 64, 11, 6, ROPE[0]);
  for (const [lx, c] of [[27, RED], [40, PAPER], [53, RED]]) {
    const ly = Math.round(sagY(15, 11, 64, 11, 6, lx));
    g.set(lx, ly + 1, ROPE[0]);
    g.rect(lx - 2, ly + 2, 5, 5, c[1]); g.rect(lx - 2, ly + 2, 1, 5, c[2]);
    g.rect(lx - 2, ly + 2, 5, 1, TIMBER[1]); g.rect(lx - 2, ly + 6, 5, 1, TIMBER[1]);
  }
  g.outline(OUT);
  const empty = (x, y) => !g.get(x, y);
  // Steps going down the lane, each a pale nosing and a dark riser, darker the further down.
  for (const [sy, k] of [[22, 0], [28, 1], [34, 2]]) {
    for (let x = 17; x < 63; x++) {
      if (empty(x, sy)) g.set(x, sy, k < 2 ? STONE[3] : STONE[2]);
      if (empty(x, sy + 1)) g.set(x, sy + 1, STONE[0]);
      if (empty(x, sy + 2)) g.set(x, sy + 2, '#55524c');
    }
  }
  // The gutter down the middle.
  for (let y = 8; y < 40; y++) if (empty(39, y)) g.set(39, y, 'rgba(40, 46, 58, 0.45)');
  // The shade: the houses' eaves overhang the lane, deepest on the west side and further down.
  // (The two roofs' hipped corners leave a wedge of lane showing either side: their width, as moatTiles' drawRoof
  // cuts them for a two-row roof with its ridge on the lower row.)
  const hip = (y) => (y < 24 ? Math.round(((y - 8) / 16) * 7) : Math.round((1 - (y - 24) / 16) * 7));
  for (let y = 8; y < 40; y++) {
    for (let x = 16 - hip(y); x < 64 + hip(y); x++) {
      if (!empty(x, y)) continue;
      const west = Math.max(0, Math.min(1, 1 - (x - 16) / 48));
      const down = (y - 8) / 32;
      const a = 0.12 + west * 0.22 + down * 0.22 + (y < 11 ? 0.12 : 0);
      g.set(x, y, `rgba(22, 28, 44, ${(Math.round(a * 20) / 20).toFixed(2)})`);
    }
  }
  return g.rows();
}
function quenchBarrel(f = 0) {
  const g = new Grid(20, 34);
  // Steam rising and curling, frame by frame.
  for (let k = 0; k < 5; k++) {
    const t = ((f + k) % 5) / 5;
    const y = 15 - Math.round(t * 14);
    const x = 9 + Math.round(Math.sin(t * 5 + k) * 3);
    const c = t < 0.4 ? SMOKE[3] : t < 0.7 ? SMOKE[2] : SMOKE[1];
    g.set(x, y, c); g.set(x + 1, y, c); if (t < 0.6) g.set(x, y - 1, c);
  }
  // The barrel: staves, iron hoops, dark water at the top with a hiss of white.
  for (let y = 16; y <= 32; y++) {
    const bulge = Math.round(Math.sin(((y - 16) / 16) * Math.PI) * 1.5);
    const a = 3 - bulge;
    const b = 16 + bulge;
    for (let x = a; x <= b; x++) {
      const t = (x - a) / (b - a);
      g.set(x, y, t < 0.25 ? WOOD[3] : t > 0.75 ? WOOD[1] : WOOD[2]);
      if ((x - a) % 4 === 3) g.set(x, y, WOOD[1]);
    }
  }
  for (const y of [18, 24, 30]) for (let x = 1; x < 19; x++) if (g.get(x, y)) g.set(x, y, y === 24 ? IRON[2] : IRON[1]);
  g.oval(10, 16, 7, 2, WOOD[1]);
  g.oval(10, 16, 6, 1, INSIDE[2]);
  g.set(8 + (f % 3), 16, WHITE[1]); g.set(12 - (f % 2), 16, WATER[3]);
  // Tongs leaning in it.
  g.line(14, 16, 18, 4, IRON[2]); g.line(15, 16, 18, 5, IRON[1]);
  g.outline(OUT);
  return g.rows();
}
// (redrawn 13 Dec 2026 sprite pass: was three flat beige slabs, the top one with a red block that read as a
// sticker) Three slatted crates seen from above and in front: a lit lid, a framed front with one brace, the shade
// side darker, a burnt-in merchant's stamp, straw poking out of the top one's lid, a shadow at the foot.
const CRATE = ['#4e3c2c', '#76603f', '#9c8158', '#bfa477', '#dcc597'];
function crates() {
  const g = new Grid(36, 30);
  const box = (x, y, w, h, lid = 4) => {
    // Lid: two boards, lit along the top.
    g.rect(x, y, w, lid, CRATE[3]);
    g.rect(x, y, w, 1, CRATE[4]);
    g.rect(x + 1, y + 2, w - 2, 1, CRATE[2]);
    g.set(x + w - 1, y + 1, CRATE[2]); g.set(x + w - 1, y + 3, CRATE[2]);
    // Front: frame boards round a panel, one diagonal brace, the right post in shade.
    const fy = y + lid;
    const fh = h - lid;
    g.rect(x, fy, w, fh, CRATE[2]);
    g.rect(x, fy, w, 1, CRATE[1]);                  // the lid's lip throws a line of shadow
    g.rect(x, fy + 1, w, 2, CRATE[3]);              // top rail
    g.rect(x, fy + fh - 3, w, 2, CRATE[2]);         // bottom rail
    g.rect(x, fy + fh - 1, w, 1, CRATE[0]);
    g.rect(x, fy + 1, 2, fh - 2, CRATE[3]);         // left post, lit
    g.rect(x + w - 2, fy + 1, 2, fh - 2, CRATE[1]); // right post, shaded
    // The panel between, darker, and the brace across it.
    const px0 = x + 2;
    const px1 = x + w - 3;
    const py0 = fy + 3;
    const py1 = fy + fh - 4;
    g.rect(px0, py0, px1 - px0 + 1, py1 - py0 + 1, CRATE[1]);
    g.rect(px0, py0, px1 - px0 + 1, 1, CRATE[0]);
    const steps = px1 - px0;
    for (let i = 0; i <= steps; i++) {
      const yy = Math.round(py1 - ((py1 - py0) * i) / steps);
      g.set(px0 + i, yy, CRATE[3]);
      if (yy + 1 <= py1) g.set(px0 + i, yy + 1, CRATE[2]);
    }
    // Nail heads at the corners.
    for (const [nx, ny] of [[x, fy + 1], [x + w - 2, fy + 1], [x, fy + fh - 3], [x + w - 2, fy + fh - 3]]) g.set(nx, ny, CRATE[0]);
  };
  box(2, 13, 16, 16);
  box(18, 16, 14, 13);
  box(5, 2, 12, 12);
  // Straw tufts out of the top crate's lid gap.
  for (const [x, h, c] of [[7, 2, STRAW[3]], [8, 1, STRAW[2]], [11, 2, STRAW[3]], [12, 3, STRAW[2]], [14, 1, STRAW[3]]]) g.rect(x, 2 - h, 1, h, c);
  // A merchant's stamp burnt into the right crate: a ring with a bar.
  for (const [dx, dy] of [[0, -1], [1, -1], [-1, 0], [2, 0], [0, 1], [1, 1]]) g.set(25 + dx, 23 + dy, CRATE[0]);
  outlineLit(g);
  footShadow(g, 2, 3);
  return g.rows();
}
// (redrawn 13 Dec 2026 sprite pass: was three flat lumps) Three grain sacks slumped against each other: each a
// bag with a flat bottom where it sits, shaded round from the top left, a gathered neck tied with string, a fold
// line down the front; a stencilled mark on one.
function sack(g, cx, cy, rx, ry, P, seed = 1) {
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx - 1; dx <= rx + 1; dx++) {
      const ny = dy / ry;
      // Wider low down where it slumps, a flat base.
      const wide = rx * (ny > 0 ? 1 + ny * 0.18 : 1 - ny * ny * 0.15);
      const nx = dx / wide;
      if (nx * nx + ny * ny > 1 || dy > ry - 1) continue;
      g.set(cx + dx, cy + dy, P[lightAt(nx, ny)]);
    }
  }
  // A fold down the front from the neck, in shade, and a crease low on the left.
  for (let k = 1; k < ry; k++) g.set(cx + 1 + Math.round(Math.sin(k * 0.9 + seed) * 0.6), cy - ry + 1 + k, P[1]);
  g.set(cx - rx + 2, cy + ry - 3, P[1]); g.set(cx - rx + 3, cy + ry - 3, P[1]);
  // The neck: gathered cloth above a string tie, the top frilled.
  g.rect(cx - 1, cy - ry - 1, 3, 2, P[2]); g.set(cx + 1, cy - ry - 1, P[1]);
  g.rect(cx - 1, cy - ry, 3, 1, ROPE[0]);
  g.set(cx - 2, cy - ry - 2, P[3]); g.set(cx, cy - ry - 2, P[3]); g.set(cx + 2, cy - ry - 2, P[2]);
  g.set(cx - 1, cy - ry - 2, P[2]); g.set(cx + 1, cy - ry - 2, P[2]);
}
function sacks() {
  const g = new Grid(20, 20);
  const P = ['#7a6748', '#a08b66', '#c0aa82', '#dccaa2'];
  sack(g, 10, 9, 4, 4, P, 2);
  sack(g, 6, 14, 5, 5, P, 1);
  sack(g, 14, 15, 4, 4, P, 3);
  // A stencilled mark on the front sack: two red strokes.
  for (let x = 11; x <= 15; x++) { g.set(x, 13, '#6e5c42'); g.set(x, 15, '#6e5c42'); }
  outlineLit(g);
  footShadow(g, 2, 2);
  return g.rows();
}
// (redrawn 13 Dec 2026 sprite pass: was striped every pixel, which buzzed) Straw rice bales tied with rope, three
// stacked: each a fat sideways cylinder, lit along its top, darker underneath, straw lines only now and then, a
// round woven lid on the lit end, the far end in shade, three rope bands.
function riceBales() {
  const g = new Grid(36, 24);
  const S = ['#7a6230', '#a68a44', '#c8ac5e', '#e2cc86'];
  const bale = (x, y, w) => {
    for (let yy = -4; yy <= 4; yy++) {
      const ww = w - (Math.abs(yy) > 3 ? 2 : Math.abs(yy) > 2 ? 1 : 0) * 2;
      const tone = yy <= -3 ? 3 : yy <= 0 ? 2 : yy <= 2 ? 1 : 0;
      for (let xx = 0; xx < ww; xx++) {
        let c = tone;
        if (tone > 0 && (xx + (yy & 1) * 2) % 5 === 0 && yy > -3) c = tone - 1; // a straw line here and there
        g.set(x + xx + (w - ww) / 2, y + yy, S[c]);
      }
    }
    // The woven lid on the left (lit) end and the shaded right end.
    g.oval(x + 1, y, 2, 4, S[2]); g.oval(x + 1, y - 1, 1, 2, S[3]); g.set(x + 1, y + 1, S[1]);
    g.set(x + 1, y, S[1]);
    g.oval(x + w - 2, y, 1, 3, S[1]); g.set(x + w - 2, y + 2, S[0]);
    // Rope bands, lit on top.
    for (const k of [0.3, 0.55, 0.8]) {
      const bx = Math.round(x + w * k);
      g.rect(bx, y - 4, 1, 9, ROPE[0]); g.set(bx, y - 4, ROPE[2]); g.set(bx, y - 3, ROPE[1]);
    }
  };
  bale(3, 18, 14);
  bale(19, 18, 14);
  bale(11, 10, 14);
  outlineLit(g);
  footShadow(g, 2, 3);
  return g.rows();
}
// An old cherry in a ring of dressed stones: a gnarled trunk, a wide soft crown in drifts of pink, light from the
// top left, gaps where the branches show, petals in the ring.
function blossomTree() {
  const W = 72;
  const H = 82;
  const g = new Grid(W, H);
  const cx = 36;
  const base = H - 4;
  const ring = (front) => {
    for (let k = 0; k < 28; k++) {
      const a = ((k + 0.5) / 28) * Math.PI * 2;
      if ((Math.sin(a) > 0) !== front) continue;
      const x = Math.round(cx + Math.cos(a) * 22);
      const y = Math.round(base - 4 + Math.sin(a) * 6);
      const c = Math.cos(a) > 0.5 ? 2 : 3;
      g.rect(x - 2, y - 2, 5, front ? 5 : 3, STONE[c]);
      g.rect(x - 2, y - 2, 5, 1, STONE[4]);
      if (front) g.rect(x - 2, y + 2, 5, 1, STONE[1]);
      if (k % 2) g.set(x + 2, y - 1, STONE[1]);
    }
  };
  // Soil inside the ring.
  g.oval(cx, base - 4, 20, 5, '#5a4a3e');
  g.oval(cx - 2, base - 5, 14, 3, '#6a5848');
  ring(false);
  // The trunk and the big limbs.
  g.poly([[cx - 5, base - 2], [cx + 4, base - 2], [cx + 3, base - 18], [cx + 6, base - 30], [cx + 1, base - 32], [cx - 2, base - 20], [cx - 7, base - 30], [cx - 10, base - 28], [cx - 4, base - 16]], BARK[2]);
  g.line(cx - 4, base - 4, cx - 3, base - 16, BARK[3]);
  g.line(cx + 2, base - 6, cx + 2, base - 15, BARK[1]);
  g.line(cx + 5, base - 30, cx + 14, base - 40, BARK[2]); g.line(cx + 6, base - 30, cx + 15, base - 39, BARK[1]);
  g.line(cx - 9, base - 29, cx - 18, base - 38, BARK[2]); g.line(cx - 8, base - 29, cx - 17, base - 39, BARK[3]);
  g.line(cx + 1, base - 32, cx, base - 46, BARK[2]);
  // The crown: overlapping blobs, an edge torn by noise, each pixel lit by its blob's slope.
  const blobs = [];
  for (let k = 0; k < 15; k++) {
    const a = r(k * 3 + 1) * Math.PI * 2;
    const d = r(k * 5 + 2);
    blobs.push([cx + Math.cos(a) * d * 22, 30 + Math.sin(a) * d * 11 - (k < 4 ? 4 : 0), 9 + r(k * 7 + 3) * 6]);
  }
  blobs.push([cx - 22, 36, 9], [cx + 22, 35, 10], [cx, 18, 12], [cx - 10, 22, 10], [cx + 12, 22, 10]);
  for (let y = 0; y < base - 12; y++) {
    for (let x = 0; x < W; x++) {
      let best = -1;
      let bi = -1;
      for (let i = 0; i < blobs.length; i++) {
        const [bx, by, br] = blobs[i];
        const v = 1 - ((x - bx) ** 2 + ((y - by) * 1.15) ** 2) / (br * br);
        if (v > best) { best = v; bi = i; }
      }
      const n = (r2(Math.floor(x / 2), Math.floor(y / 2), 5) - 0.5) * 0.5 + (r2(x, y, 6) - 0.5) * 0.25;
      if (best + n < 0.04) continue;
      const [bx, by, br] = blobs[bi];
      const nx = (x - bx) / br;
      const ny = (y - by) / br;
      let l = -0.55 * nx - 0.75 * ny + (r2(x, y, 7) - 0.5) * 0.5 + (y < 26 ? 0.15 : -0.1);
      if (best < 0.18) l -= 0.25; // the rims of the clumps go into shadow
      const c = l > 0.75 ? 5 : l > 0.35 ? 4 : l > 0 ? 3 : l > -0.4 ? 2 : l > -0.8 ? 1 : 0;
      g.set(x, y, PINK[c]);
    }
  }
  // Gaps where the branches show through.
  for (const [x, y, len] of [[cx - 12, 34, 5], [cx + 9, 30, 6], [cx - 2, 26, 4], [cx + 18, 38, 4]]) {
    for (let k = 0; k < len; k++) g.set(x + k, y + Math.round(k * 0.5), BARK[1]);
  }
  ring(true);
  g.outline(OUT);
  // Petals on the soil inside the ring and a few falling (no outline).
  for (let k = 0; k < 22; k++) {
    const a = r(k * 11) * Math.PI * 2;
    const d = r(k * 13);
    const x = Math.round(cx + Math.cos(a) * d * 17);
    const y = Math.round(base - 3 + Math.sin(a) * d * 3);
    if (g.get(x, y) === '#5a4a3e' || g.get(x, y) === '#6a5848') g.set(x, y, PINK[3 + (k % 3)]);
  }
  for (const [x, y] of [[8, 52], [64, 58], [56, 66], [14, 64]]) g.set(x, y, PINK[4]);
  return g.rows();
}
// Brolly-on-a-stick: a little stall, a straw bale bristling with small red paper umbrellas, each with one eye.
function brollyStall() {
  const g = new Grid(36, 42);
  // The stall: a counter on legs and a hand-painted flag.
  g.rect(3, 30, 30, 3, PALEWOOD[2]); g.rect(3, 30, 30, 1, PALEWOOD[3]);
  g.rect(4, 33, 28, 6, TIMBER[2]); g.rect(4, 33, 28, 1, TIMBER[3]);
  for (const x of [5, 30]) g.rect(x, 39, 2, 3, TIMBER[1]);
  pole(g, 31, 4, 32, 2, PALEWOOD);
  g.rect(33, 5, 2, 0, null);
  g.poly([[30, 5], [30, 20], [22, 20], [22, 5]], PAPER[3]);
  g.rect(22, 5, 9, 1, PAPER[2]);
  g.oval(26, 10, 3, 2, RED[2]); g.rect(23, 11, 7, 1, PAPER[3]); g.set(27, 9, OUT); g.rect(26, 11, 1, 4, TIMBER[1]);
  g.rect(23, 17, 6, 1, INSIDE[2]);
  // The straw bale on the counter.
  g.oval(13, 27, 9, 3, STRAW[1]); g.oval(13, 26, 8, 2, STRAW[2]);
  for (let x = 5; x < 22; x += 2) g.set(x, 26, STRAW[3]);
  // The umbrellas: a canopy dome with ribs, a tip, one eye; sticks into the bale.
  const brolly = (x, y, c) => {
    g.line(x, y + 2, x, 26, PALEWOOD[1]);
    g.set(x, y - 2, PALEWOOD[0]);
    g.rect(x - 2, y - 1, 5, 1, c[2]);
    g.rect(x - 4, y, 9, 1, c[1]); g.set(x - 3, y, c[2]); g.set(x - 2, y, c[2]);
    g.rect(x - 5, y + 1, 11, 1, c[1]);
    for (const dx of [-5, -3, -1, 1, 3, 5]) g.set(x + dx, y + 1, c[0]);
    g.set(x - 3, y + 1, c[1]); g.line(x, y - 1, x - 3, y + 1, c[0]); g.line(x, y - 1, x + 3, y + 1, c[0]);
    g.set(x + 1, y, PAPER[3]); g.set(x + 2, y, OUT);
  };
  brolly(7, 12, [RED[0], RED[2], RED[3]]);
  brolly(14, 7, [RED[0], RED[2], RED[3]]);
  brolly(17, 15, [RED[0], RED[1], RED[3]]);
  brolly(8, 19, [NOREN[0], NOREN[2], NOREN[4]]);
  g.outline(OUT);
  return g.rows();
}

// --- Life ---
function pigeons(f = 0) {
  // (redrawn again 13 Dec 2026 polish G: the heads were pin-heads and the birds read as grey dashes) Three town
  // pigeons, each 12 x 9: a plump body, a round head as big as a real pigeon's next to its body, an eye with a
  // pale ring, a dark bill with its white cere, the green-and-violet sheen on the neck, a pale wing with two dark
  // bars, a dark tail, pink feet, a soft shadow under each. Pecking lowers the head to the ground.
  const g = new Grid(42, 14);
  const STAND = [
    '........LLL.',
    '.......LLLEB',
    '.......LNLK.',
    '..LLLLLNPM..',
    'DLWWLWLLPMM.',
    'DMWDWDWMMMM.',
    '.DMMMMMMMMM.',
    '...MMMMMMM..',
    '....F..F....',
  ];
  const PECK = [
    '............',
    '............',
    '..LLLLLL....',
    'DLWWLWLLLN..',
    'DMWDWDWMMNP.',
    '.DMMMMMMMMLL',
    '...MMMMMMLLE',
    '.........LKB',
    '....F..F....',
  ];
  const key = { D: PIGEON[0], M: PIGEON[1], L: PIGEON[2], W: PIGEON[3], N: '#5e9a86', P: '#8a6a9a', E: '#1a1c22', B: '#e8e4dc', K: '#2e2a2a', F: '#d07a6a' };
  const shadows = [];
  const bird = (x0, y0, peck, flip) => {
    const rows = peck ? PECK : STAND;
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.') return;
      g.set(flip ? x0 + 11 - i : x0 + i, y0 + j, key[ch]);
    }));
    shadows.push([x0 + 2, y0 + 9]);
  };
  bird(15, 1, f % 4 === 0, false);
  bird(1, 4, f % 3 === 1, false);
  bird(29, 4, f % 3 === 2, true);
  outlineLit(g);
  for (const [x, y] of shadows) for (let dx = -1; dx <= 8; dx++) if (!g.get(x + dx, y)) g.set(x + dx, y, SHADE);
  for (const [x, y] of [[13, 13], [21, 12], [28, 13]]) if (!g.get(x, y) || g.get(x, y) === SHADE) g.set(x, y, STRAW[2]);
  return g.rows();
}
function drain() {
  // (redrawn 13 Dec 2026 polish G: a strip of gutter that stopped dead at both ends read like a dropped plank) A
  // square iron grate set in a granite frame among the stones, worn bright on its bars, dark water below them, a
  // damp ring soaking into the stones round it and a little rime at its shaded foot. Flat.
  const g = new Grid(16, 13);
  // The damp ring round it: soft, uneven, see-through.
  for (let y = 0; y < 13; y++) {
    for (let x = 0; x < 16; x++) {
      const dx = (x - 7.5) / 7.6;
      const dy = (y - 6.5) / 6.2;
      const d = dx * dx + dy * dy + (r2(x, y, 41) - 0.5) * 0.35;
      if (d < 1) g.set(x, y, d < 0.7 ? 'rgba(40, 52, 66, 0.30)' : 'rgba(40, 52, 66, 0.16)');
    }
  }
  // The granite frame (lit top and left, dark foot and right).
  g.rect(3, 2, 10, 9, STONE[2]);
  g.rect(3, 2, 10, 1, STONE[4]);
  g.rect(3, 2, 1, 9, STONE[3]);
  g.rect(12, 3, 1, 8, STONE[1]);
  g.rect(3, 10, 10, 1, STONE[0]);
  // The grate: dark water under five bars.
  g.rect(5, 4, 6, 5, '#1a2230');
  g.rect(5, 4, 6, 1, '#0f141c');
  for (let x = 5; x < 11; x += 2) {
    g.rect(x, 4, 1, 5, IRON[2]);
    g.set(x, 4, IRON[3]);
  }
  g.rect(5, 6, 6, 1, IRON[1]);
  g.set(8, 7, WATER[2]);
  // Rime at its shaded foot.
  for (let x = 4; x < 12; x++) if (r2(x, 3, 9) < 0.3) g.set(x, 11, ICE[1]);
  return g.rows();
}
function petals() {
  const g = new Grid(24, 12);
  for (let k = 0; k < 16; k++) {
    const x = Math.floor(r(k * 3 + 1) * 22) + 1;
    const y = Math.floor(r(k * 5 + 2) * 10) + 1;
    g.set(x, y, PINK[2 + (k % 4)]);
    if (k % 3 === 0) g.set(x + 1, y, PINK[3]);
  }
  return g.rows();
}
function puddleRime() {
  const g = new Grid(22, 10);
  g.oval(11, 5, 9, 3, '#8aa8bc');
  g.oval(10, 4, 6, 2, '#b4cad8');
  for (let k = 0; k < 10; k++) g.set(4 + Math.floor(r(k * 7) * 14), 3 + Math.floor(r(k * 9) * 4), ICE[2]);
  g.line(6, 4, 12, 6, ICE[0]);
  return g.rows();
}

// --- Inside ---
function forgeHearth(f = 0) {
  const g = new Grid(38, 58);
  const glow = [0, 1, 2, 1][f % 4];
  // (13 Dec 2026) The flue: soot-black brick going up through the ceiling; the hood: a riveted iron bell, black
  // with smoke, lit warm along its lower edge by the fire under it.
  const BRICK = ['#1e1512', '#2b1e19', '#3a2921', '#4b3529'];
  g.rect(12, 0, 14, 19, BRICK[1]);
  for (let y = 0; y < 19; y++) {
    const off = (Math.floor(y / 3) % 2) * 3;
    for (let x = 12; x < 26; x++) {
      if (y % 3 === 2 || (x + off) % 6 === 0) g.set(x, y, BRICK[0]);
      else if (y % 3 === 0 && r2(x, y, 7) < 0.5) g.set(x, y, BRICK[2]);
      else if (y > 10 && r2(x >> 1, y, 8) < 0.12) g.set(x, y, BRICK[3]);
    }
  }
  g.rect(12, 0, 1, 19, BRICK[0]); g.rect(25, 0, 1, 19, BRICK[0]);
  // The hood, a trapezoid of iron plates, a rolled rim, rivets along the seams.
  g.poly([[4, 18], [34, 18], [30, 30], [8, 30]], IRON[1]);
  g.poly([[6, 19], [11, 19], [10, 29], [9, 29]], IRON[2]);
  g.poly([[29, 19], [32, 19], [29, 29], [28, 29]], IRON[0]);
  for (const sx of [13, 19, 25]) g.line(sx, 19, sx - (sx - 19) * 0.25, 29, IRON[0]);
  for (let y = 21; y < 30; y += 3) for (const sx of [12, 18, 20, 26]) { const xx = Math.round(sx - (sx - 19) * ((y - 18) / 48)); g.set(xx, y, IRON[3]); }
  // Smoke-black at the top of the hood, the fire's light on its lower part.
  // (polish G: soot laid in soft bands, not pixel speckle)
  for (let y = 19; y < 24; y++) for (let x = 5; x < 34; x++) if (g.get(x, y) && (y < 22 || r2(x >> 2, y, 9) < 0.5)) g.set(x, y, IRON[0]);
  for (let y = 26; y < 30; y++) for (let x = 7; x < 32; x++) if (g.get(x, y)) g.set(x, y, ['#3a2a24', '#4e3328', '#6a3a24', HOT[1]][y - 26]);
  // The rolled rim: smoke-dark iron, only a dull warm catch of the fire along its top (polish G: it read grey).
  g.rect(4, 17, 30, 2, IRON[1]); g.rect(4, 17, 30, 1, '#4a3a34');
  for (let x = 5; x < 33; x += 4) g.set(x, 18, IRON[0]);
  g.rect(8, 30, 22, 1, IRON[0]);
  // The hearth: a raised stone bed, the fire in its pot, glowing.
  g.rect(3, 40, 32, 17, STONE[1]);
  g.rect(3, 40, 32, 2, STONE[3]); g.rect(3, 40, 32, 1, STONE[4]);
  for (let y = 43; y < 57; y += 3) for (let x = 4 + ((y / 3) % 2 ? 0 : 3); x < 34; x += 6) g.set(x, y, STONE[0]);
  for (let y = 44; y < 57; y += 3) g.rect(4, y, 30, 1, STONE[0]);
  g.oval(19, 39, 10, 3, INSIDE[1]);
  g.oval(19, 39, 8, 2, HOT[1 + glow]);
  g.oval(19, 38, 6, 2, HOT[2 + glow]);
  g.rect(16, 37, 6, 2, HOT[3 + Math.min(1, glow)]);
  g.set(18, 37, HOT[5]);
  for (let k = 0; k < 4; k++) g.set(11 + Math.floor(r(k * 3 + f) * 16), 34 - Math.floor(r(k * 5 + f) * 4), HOT[3 + (k % 2)]);
  // Coal heaped at the end, a poker leaning.
  g.oval(31, 39, 3, 2, INSIDE[2]); g.set(30, 38, '#4a4a52');
  g.line(4, 30, 7, 39, IRON[2]);
  g.outline(OUT);
  // The glow on the hood's underside and the stone's top (after the outline).
  for (let x = 9; x < 30; x++) if (r2(x, f, 3) < 0.4 + glow * 0.12) g.set(x, 29, HOT[2]);
  for (let x = 5; x < 33; x++) if (r2(x, f, 4) < 0.3 + glow * 0.12) g.set(x, 41, HOT[3]);
  return g.rows();
}
function bellows(f = 0) {
  const g = new Grid(36, 34);
  const lift = [0, 2, 4, 2][f % 4];
  // The frame and the rocker arm overhead, a rod down to the top board.
  pole(g, 3, 2, 33, 2, TIMBER);
  pole(g, 30, 2, 33, 2, TIMBER);
  g.rect(3, 2, 29, 2, TIMBER[2]); g.rect(3, 2, 29, 1, TIMBER[3]);
  g.line(10, 6 - (lift >> 1), 26, 6 + (lift >> 1), TIMBER[3]);
  g.rect(17, 3, 2, 4, IRON[2]);
  g.line(12, 7 - (lift >> 1), 12, 16 - lift, IRON[2]);
  // Leather bellows: a pear of folds between two boards, the top board rising and falling.
  const top = 16 - lift;
  g.rect(6, top, 24, 2, PALEWOOD[2]); g.rect(6, top, 24, 1, PALEWOOD[3]);
  for (let y = top + 2; y < 27; y++) {
    const t = (y - top - 2) / Math.max(1, 25 - top);
    const ww = 11 - Math.round(Math.sin(t * Math.PI) * -2);
    g.rect(18 - ww, y, ww * 2, 1, (y - top) % 3 === 0 ? '#3e2418' : '#5e3a24');
    g.set(18 - ww, y, '#8a5a38'); g.set(19 - ww, y, (y - top) % 3 === 1 ? '#7a4e30' : '#5e3a24');
  }
  g.rect(6, 27, 24, 2, PALEWOOD[1]); g.rect(6, 27, 24, 1, PALEWOOD[2]);
  // The nozzle out to the left.
  g.rect(1, 25, 6, 2, IRON[2]); g.set(1, 25, IRON[3]);
  g.rect(8, 29, 20, 4, STONE[2]); g.rect(8, 29, 20, 1, STONE[3]);
  g.outline(OUT);
  return g.rows();
}
function anvil() {
  const g = new Grid(22, 20);
  // A stump, banded, and the anvil on it: horn to the left, Billet's mark struck on its waist.
  g.rect(6, 11, 10, 8, WOOD[2]); g.rect(6, 11, 2, 8, WOOD[3]); g.rect(14, 11, 2, 8, WOOD[1]);
  g.oval(11, 11, 5, 1, WOOD[3]);
  g.rect(6, 15, 10, 1, IRON[1]);
  g.rect(8, 6, 8, 5, IRON[1]); g.rect(9, 6, 2, 5, IRON[2]);
  g.rect(4, 3, 16, 3, IRON[1]); g.rect(4, 3, 16, 1, IRON[3]); g.rect(5, 4, 14, 1, IRON[2]);
  g.poly([[0, 4], [4, 3], [4, 6], [2, 5]], IRON[2]); g.set(0, 4, IRON[3]);
  g.rect(6, 9, 12, 2, IRON[1]);
  mark(g, 13, 8, IRON[3]);
  g.outline(OUT);
  return g.rows();
}
function quenchTrough() {
  const g = new Grid(36, 18);
  g.rect(2, 4, 32, 4, STONE[3]); g.rect(2, 4, 32, 1, STONE[4]);
  g.rect(4, 5, 28, 3, INSIDE[2]); g.rect(6, 6, 10, 1, '#3a4652');
  g.rect(2, 8, 32, 8, STONE[2]); g.rect(2, 15, 32, 1, STONE[0]);
  for (let x = 24; x < 34; x++) for (let y = 8; y < 15; y++) if (r2(x, y, 3) < 0.5) g.set(x, y, STONE[1]);
  g.rect(4, 10, 28, 1, STONE[3]);
  g.line(20, 7, 30, 0, IRON[2]); g.line(21, 7, 31, 1, IRON[1]);
  g.line(8, 7, 12, 1, TIMBER[3]); g.rect(11, 0, 3, 2, IRON[2]);
  g.outline(OUT);
  return g.rows();
}
function bladeRack() {
  const g = new Grid(36, 36);
  // An upright rack: a base, two uprights, three bars; blades standing in it, each with the same little mark.
  g.rect(2, 31, 32, 4, TIMBER[2]); g.rect(2, 31, 32, 1, TIMBER[3]);
  for (const x of [3, 31]) { g.rect(x, 6, 2, 26, TIMBER[2]); g.set(x, 6, TIMBER[3]); }
  for (const y of [8, 18]) { g.rect(3, y, 30, 2, TIMBER[2]); g.rect(3, y, 30, 1, TIMBER[3]); }
  for (let k = 0; k < 6; k++) {
    const x = 7 + k * 4;
    const tall = k % 2 ? 2 : 0;
    g.rect(x, 2 + tall, 2, 29 - tall, PLASTER[3]); g.rect(x, 2 + tall, 1, 29 - tall, WHITE[2]);
    g.set(x, 1 + tall, PLASTER[2]);
    g.rect(x - 1, 22, 4, 1, GOLD[1]);
    g.rect(x, 23, 2, 7, k % 3 === 0 ? RED[1] : k % 3 === 1 ? NOREN[1] : TIMBER[1]);
    for (let y = 24; y < 30; y += 2) g.set(x, y, PAPER[2]);
    mark(g, x + 1, 13, IRON[2]);
  }
  g.outline(OUT);
  return g.rows();
}
function teaTable() {
  const g = new Grid(36, 20);
  // A low table, the iron teapot in the middle, far too many cups crowding round it.
  g.rect(2, 9, 32, 4, PALEWOOD[2]); g.rect(2, 9, 32, 1, PALEWOOD[3]); g.rect(2, 12, 32, 1, PALEWOOD[0]);
  for (const x of [4, 30]) g.rect(x, 13, 2, 6, TIMBER[2]);
  g.rect(6, 13, 24, 1, TIMBER[1]);
  // The teapot.
  g.oval(18, 6, 4, 3, IRON[1]); g.oval(17, 5, 2, 1, IRON[2]);
  g.line(22, 5, 25, 3, IRON[1]); g.line(14, 2, 22, 2, IRON[2]); g.set(14, 3, IRON[2]); g.set(22, 3, IRON[2]);
  g.set(18, 3, IRON[3]);
  // Cups.
  const cupCols = [PAPER[3], NOREN[3], RED[2], GREEN[2], PAPER[2], GOLD[2], PINK[3], STONE[3], NOREN[2], PAPER[3], RED[3]];
  const spots = [[5, 8], [8, 9], [11, 7], [24, 8], [27, 9], [30, 7], [7, 11], [13, 11], [21, 11], [26, 11], [31, 11]];
  spots.forEach(([x, y], k) => {
    g.rect(x - 1, y - 2, 3, 3, cupCols[k]);
    g.set(x - 1, y - 2, PAPER[3]); g.set(x, y - 2, '#7a8a3a');
  });
  g.outline(OUT);
  // One cup's wisp of steam.
  g.set(25, 4, SMOKE[3]); g.set(24, 3, SMOKE[2]);
  return g.rows();
}
// (polish G, 13 Dec 2026) A smith's tool board on the forge wall: a dark plank on two pegs with his tongs, hammers
// and a file hanging from it, so the wall reads as a working forge (the crossed swords read as two X marks in the
// dark). Two wide; hang it on the wall's lowest row with `lift`.
function toolBoard() {
  const g = new Grid(32, 22);
  // The board and its two pegs.
  g.rect(1, 2, 30, 4, WOOD[1]);
  g.rect(1, 2, 30, 1, WOOD[3]);
  g.rect(1, 5, 30, 1, WOOD[0]);
  for (const x of [4, 27]) { g.rect(x, 3, 2, 2, IRON[2]); g.set(x, 3, IRON[3]); }
  // Tongs: two long jaws crossing at a rivet.
  g.line(7, 6, 9, 19, IRON[1]); g.line(10, 6, 8, 19, IRON[2]); g.set(8, 12, IRON[3]);
  g.line(9, 19, 10, 20, IRON[1]); g.line(8, 19, 7, 20, IRON[1]);
  // A cross-peen hammer, head down.
  g.rect(14, 6, 2, 10, WOOD[3]); g.rect(14, 6, 1, 10, WOOD[4]);
  g.rect(12, 16, 6, 3, IRON[1]); g.rect(12, 16, 6, 1, IRON[3]); g.set(17, 18, IRON[0]);
  // A big sledge, head down.
  g.rect(20, 6, 2, 9, WOOD[2]); g.rect(20, 6, 1, 9, WOOD[3]);
  g.rect(18, 15, 6, 4, IRON[1]); g.rect(18, 15, 6, 1, IRON[3]); g.rect(23, 16, 1, 3, IRON[0]);
  // A file and a little punch.
  g.rect(26, 6, 1, 10, IRON[2]); g.rect(26, 6, 1, 3, WOOD[2]);
  g.rect(28, 6, 1, 5, IRON[3]);
  g.outline(OUT);
  return g.rows();
}
// (polish G, 13 Dec 2026) A gate pier: the town wall's end each side of the gate passage in the gate square (ww_1),
// so the gap in the wall reads as a gateway. Limewashed blocks on a granite plinth, a little hipped slate cap with
// its white ridge, an iron lamp on top with a warm pane, rime in the shade at its foot. One wide, 3.4 tall; stand it
// on the parapet's end tile.
function gatePier() {
  const g = new Grid(22, 46);
  // The body: big limewashed blocks in courses, the right side in shade.
  for (let y = 18; y < 38; y++) {
    const course = Math.floor((y - 18) / 6);
    const off = course % 2 ? 5 : 0;
    for (let x = 2; x <= 19; x++) {
      let c = x >= 17 ? 2 : x <= 3 ? 4 : 3;
      if ((y - 18) % 6 === 5) c = x >= 17 ? 1 : 2;
      else if ((x - 2 + off) % 10 === 9) c = x >= 17 ? 1 : 2;
      g.set(x, y, PLASTER[c]);
    }
  }
  // Stone quoins down the corners.
  for (let y = 18; y < 38; y++) {
    const big = Math.floor((y - 18) / 6) % 2 === 0;
    g.set(2, y, STONE[3]); if (big) g.set(3, y, STONE[3]);
    g.set(19, y, STONE[1]); if (!big) g.set(18, y, STONE[1]);
  }
  // The granite plinth, a lip along its top.
  g.rect(1, 38, 20, 8, STONE[2]);
  g.rect(1, 38, 20, 1, STONE[4]);
  g.rect(1, 39, 20, 1, STONE[3]);
  g.rect(18, 39, 3, 7, STONE[1]);
  for (const x of [7, 13]) g.rect(x, 40, 1, 6, STONE[1]);
  // The cap: a little hipped roof, overhanging.
  slateRoof(g, 0, 21, 13, 17, { hip: 1, seed: 21, ends: true });
  // The lamp on top: a stone foot, an iron cage, a warm pane, a pointed iron hat.
  g.rect(9, 7, 4, 3, STONE[3]);
  g.rect(7, 1, 8, 2, IRON[1]); g.rect(8, 0, 6, 1, IRON[2]); g.set(10, 0, IRON[3]);
  g.rect(8, 3, 6, 4, IRON[0]);
  g.rect(9, 3, 4, 4, '#ffd88a'); g.rect(9, 3, 4, 1, '#fff2c8'); g.rect(12, 4, 1, 3, '#e8a850');
  g.rect(10, 3, 1, 4, IRON[1]);
  g.outline(OUT);
  // Rime at the foot in the shade, a soft damp line along the plinth.
  for (let x = 2; x < 21; x++) if (r2(x, 7, 61) < 0.35) g.set(x, 45, ICE[1]);
  for (let x = 11; x < 19; x++) if (r2(x, 8, 62) < 0.4) g.set(x, 37, PLASTER[1]);
  return g.rows();
}
// (polish G, 13 Dec 2026) The armourer's street window, seen from inside: a timber frame, daylight through the
// lattice, and the Old Brolly poster pasted on it facing the street, so from in here it's the back of the paper with
// the print showing through faint and back to front: the one-eyed umbrella and two lines of letters. Two wide.
function windowPoster() {
  const g = new Grid(30, 24);
  g.rect(0, 1, 30, 21, TIMBER[2]);
  g.rect(0, 1, 30, 1, TIMBER[3]);
  // Daylight, paler towards the top.
  for (let y = 3; y < 19; y++) g.rect(2, y, 26, 1, y < 8 ? '#e6eef2' : y < 14 ? '#d6e4ec' : '#c6d8e2');
  // The lattice.
  for (let x = 8; x < 28; x += 6) g.rect(x, 3, 1, 16, TIMBER[3]);
  g.rect(2, 10, 26, 1, TIMBER[3]);
  // The poster: the paper's back, a little see-through at its edges, taped at the corners.
  g.rect(7, 4, 16, 14, PAPER[1]);
  g.rect(7, 4, 16, 1, PAPER[2]);
  g.rect(22, 5, 1, 13, PAPER[0]);
  // The umbrella showing through, back to front: a faded red dome, its one eye, the crook of its handle.
  for (let dy = 0; dy <= 4; dy++) {
    const w = Math.round(Math.sqrt(1 - (dy / 4.6) ** 2) * 6);
    g.rect(15 - w, 10 - dy, w * 2 + 1, 1, dy === 0 ? '#c88a80' : '#dca69a');
  }
  g.set(13, 8, '#f4ece0'); g.set(12, 8, '#f4ece0'); g.set(13, 7, '#f4ece0'); g.set(13, 8, '#6a5a58');
  g.rect(15, 11, 1, 3, '#a89480');
  g.set(14, 14, '#a89480'); g.set(13, 13, '#a89480');
  // Letters, back to front (just grey ticks at this size).
  for (let x = 9; x < 21; x++) if (r2(x, 1, 51) < 0.7 && x !== 14) g.set(x, 15, '#a8a096');
  for (let x = 11; x < 19; x++) if (r2(x, 2, 52) < 0.7) g.set(x, 16, '#b8b0a4');
  for (const [x, y] of [[7, 4], [22, 4], [7, 17], [22, 17]]) g.set(x, y, '#f6f2e4');
  // The sill.
  g.rect(0, 20, 30, 2, WOOD[3]);
  g.rect(0, 20, 30, 1, WOOD[4]);
  g.outline(OUT);
  return g.rows();
}
function armourStand(lace = NOREN) {
  const g = new Grid(22, 44);
  // A T-stand on a cross foot.
  g.rect(10, 24, 2, 17, TIMBER[2]);
  g.rect(4, 40, 14, 3, TIMBER[2]); g.rect(4, 40, 14, 1, TIMBER[3]);
  // The cuirass: lacquered plates in rows, laced.
  g.rect(5, 13, 12, 14, '#2a2a30');
  for (let y = 14; y < 27; y += 3) { g.rect(5, y, 12, 1, lace[2]); for (let x = 6; x < 17; x += 2) g.set(x, y + 1, lace[3]); }
  g.rect(5, 13, 2, 14, '#44444e');
  g.rect(7, 12, 8, 2, GOLD[1]);
  // Shoulder plates and the skirt.
  for (const sx of [1, 17]) {
    g.rect(sx, 12, 4, 10, '#2a2a30');
    for (let y = 13; y < 22; y += 3) g.rect(sx, y, 4, 1, lace[2]);
  }
  g.poly([[4, 27], [18, 27], [20, 34], [2, 34]], '#2a2a30');
  for (let y = 28; y < 34; y += 2) g.line(3, y, 19, y, lace[1]);
  // The helmet with its crescent crest.
  g.oval(11, 7, 5, 4, '#2a2a30'); g.rect(6, 7, 11, 1, '#44444e');
  g.rect(4, 9, 15, 2, '#2a2a30'); g.rect(4, 10, 15, 1, lace[2]);
  g.line(7, 3, 8, 1, GOLD[2]); g.line(15, 3, 14, 1, GOLD[2]); g.line(6, 1, 7, 0, GOLD[3]); g.line(16, 1, 15, 0, GOLD[1]);
  g.set(11, 4, GOLD[2]);
  g.set(8, 5, '#5a5a66'); g.set(9, 4, '#5a5a66');
  g.outline(OUT);
  return g.rows();
}
// The wheel's shaft through the forge wall (inside): a stone collar, the shaft end with a cam turning, a rod up.
function wallShaft(f = 0) {
  const g = new Grid(32, 26);
  g.oval(10, 14, 8, 8, STONE[2]); g.oval(10, 14, 7, 7, STONE[1]); g.oval(10, 14, 5, 5, INSIDE[1]);
  const t = (f / 4) * Math.PI * 2;
  g.oval(10, 14, 4, 4, WOOD[2]);
  for (let k = 0; k < 4; k++) {
    const a = t + (k * Math.PI) / 2;
    g.line(10, 14, 10 + Math.round(Math.cos(a) * 4), 14 + Math.round(Math.sin(a) * 4), WOOD[1]);
  }
  // The cam (an iron lobe) and the rod it pushes up along the wall to the bellows.
  const cx = 10 + Math.round(Math.cos(t) * 3);
  const cy = 14 + Math.round(Math.sin(t) * 3);
  g.rect(cx - 1, cy - 1, 3, 3, IRON[2]); g.set(cx - 1, cy - 1, IRON[3]);
  const ry = 2 + (Math.sin(t) > 0 ? 0 : 2);
  g.line(cx + 1, cy, 26, ry + 4, IRON[1]);
  g.rect(25, ry, 3, 22 - ry, TIMBER[2]); g.rect(25, ry, 1, 22 - ry, TIMBER[3]);
  g.rect(23, 23, 7, 2, IRON[1]);
  g.outline(OUT);
  return g.rows();
}

const BODY = ['................'];

export const WWP_PROP_SPRITES = {
  wwp_shop_small: shopFront({ bays: ['koshi', 'door', 'plaster'], cloth: NOREN, crest: 'wave', seed: 3 }),
  wwp_shop: shopFront({ bays: ['koshi', 'door', 'koshi', 'plaster'], cloth: NOREN, crest: 'ring', seed: 5 }),
  wwp_shop_wide: shopFront({ bays: ['plaster', 'door', 'koshi', 'goods', 'goods2'], cloth: NOREN, crest: 'bars', seed: 7, chimney: true }),
  wwp_shop_tall: shopFront({ bays: ['koshi', 'plaster', 'door', 'koshi'], cloth: NOREN_PALE, crest: 'wave', two: true, seed: 9 }),
  wwp_smithy: smithy(0),
  wwp_forge_front: forgeFront(0),
  wwp_water_wheel: waterWheel(0),
  wwp_wheel_shaft: wheelShaft(0),
  wwp_sign_sword: sign('sword'),
  wwp_sign_helmet: sign('helmet'),
  wwp_sign_mask: sign('mask'),
  wwp_sign_doll: sign('doll'),
  wwp_sign_sack: sign('sack'),
  wwp_sign_noodle: sign('noodle'),
  wwp_trough: trough(0),
  wwp_trough_cat: trough(0, true),
  wwp_notice_board: noticeBoard(),
  wwp_festival_poles: festivalPoles(0),
  wwp_festival_pole: festivalPole(0),
  wwp_stall_frame: stallFrame(false),
  wwp_stall_half: stallFrame(true),
  wwp_lantern_string: lanternString(0),
  wwp_fish_cart: fishCart(),
  wwp_ladder_lantern: ladderLantern(),
  wwp_ladder_man: ladderMan(0),
  wwp_lane_mouth: laneMouth(),
  wwp_quench_barrel: quenchBarrel(0),
  wwp_crates: crates(),
  wwp_sacks: sacks(),
  wwp_rice_bales: riceBales(),
  wwp_blossom_tree: blossomTree(),
  wwp_brolly_stall: brollyStall(),
  wwp_pigeons: pigeons(0),
  wwp_drain: drain(),
  wwp_petals: petals(),
  wwp_puddle_rime: puddleRime(),
  wwp_forge_hearth: forgeHearth(0),
  wwp_bellows: bellows(0),
  wwp_anvil: anvil(),
  wwp_quench_trough: quenchTrough(),
  wwp_blade_rack: bladeRack(),
  wwp_tea_table: teaTable(),
  wwp_armour_stand: armourStand(NOREN),
  wwp_armour_stand_red: armourStand(RED),
  wwp_wall_shaft: wallShaft(0),
  wwp_window_poster: windowPoster(),
  wwp_gate_pier: gatePier(),
  wwp_tool_board: toolBoard(),
  wwp_body_2: BODY,
  wwp_body_3: BODY,
};

// --- Animations (named after the export: WWP_WATER_WHEEL_SPRITES is 'wwp_water_wheel') ---
export const WWP_WATER_WHEEL_SPRITES = frames([0, 1, 2, 3, 4, 5].map((f) => waterWheel(f)));
export const WWP_WHEEL_SHAFT_SPRITES = frames([0, 1, 2, 3].map((f) => wheelShaft(f)));
export const WWP_SMITHY_SPRITES = frames([0, 1, 2, 3].map((f) => smithy(f)));
export const WWP_FORGE_FRONT_SPRITES = frames([0, 1, 2, 3].map((f) => forgeFront(f)));
export const WWP_TROUGH_SPRITES = frames([0, 1, 2].map((f) => trough(f)));
export const WWP_TROUGH_CAT_SPRITES = frames([0, 1, 2, 3, 4, 5].map((f) => trough(f, true)));
export const WWP_FESTIVAL_POLES_SPRITES = frames([0, 1, 2, 3].map((f) => festivalPoles(f)));
export const WWP_FESTIVAL_POLE_SPRITES = frames([0, 1, 2, 3].map((f) => festivalPole(f)));
export const WWP_LANTERN_STRING_SPRITES = frames([0, 1, 2, 3].map((f) => lanternString(f)));
export const WWP_QUENCH_BARREL_SPRITES = frames([0, 1, 2, 3, 4].map((f) => quenchBarrel(f)));
export const WWP_LADDER_MAN_SPRITES = frames([0, 1, 2, 3].map((f) => ladderMan(f)));
export const WWP_PIGEONS_SPRITES = frames([0, 1, 2, 3, 4, 5].map((f) => pigeons(f)));
export const WWP_FORGE_HEARTH_SPRITES = frames([0, 1, 2, 3].map((f) => forgeHearth(f)));
export const WWP_BELLOWS_SPRITES = frames([0, 1, 2, 3].map((f) => bellows(f)));
export const WWP_WALL_SHAFT_SPRITES = frames([0, 1, 2, 3].map((f) => wallShaft(f)));

export const WWP_FOOTPRINTS = {
  wwp_shop_small: 3, wwp_shop: 4, wwp_shop_wide: 5, wwp_shop_tall: 4, wwp_smithy: 4, wwp_forge_front: 6,
  wwp_water_wheel: 3, wwp_trough: 2, wwp_trough_cat: 2, wwp_notice_board: 2, wwp_festival_poles: 3,
  wwp_stall_frame: 2, wwp_stall_half: 3, wwp_lantern_string: 3, wwp_fish_cart: 2, wwp_crates: 2, wwp_rice_bales: 2,
  wwp_blossom_tree: 3, wwp_brolly_stall: 2, wwp_drain: 1, wwp_forge_hearth: 2, wwp_bellows: 2, wwp_quench_trough: 2,
  wwp_blade_rack: 2, wwp_tea_table: 2, wwp_lane_mouth: 5, wwp_wall_shaft: 2, wwp_window_poster: 2, wwp_tool_board: 2, wwp_pigeons: 2, wwp_body_2: 2, wwp_body_3: 3,
};

// (draft, 13 Dec 2026) The painters, lent to whitewallCastleProps.js (wwc_: the castle approach and the bathhouse).
export const WWP_PAINT = { slateRoof, plaster, post, beam, plinth, doorway, koshi, mushiko, outlineLit, footShadow, rimeUnder, smokePuffs, sagLine, pole, mark };
