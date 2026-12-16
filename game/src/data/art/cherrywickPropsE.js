// CHERRYWICK, PART E (draft, 16 Dec 2026): the castle end of town. The castle approach (ww_6, and fn_17 on the
// festival night), the castle forecourt before and after the rite (fn_28, fn_29), the moat bank and the roof seat
// (fn_27, fn_s2). A Japanese castle among the cherries: white walls and layered curved roofs on a sloped stone base,
// the keep rising behind a big roofed gatehouse. Drawn like cherrywickConcept.js (ashProps.js's Grid, 16 pixels to a
// tile, standing on the bottom edge, centred over the footprint), with its own colour characters (U+8400 to U+85FF,
// CHWE_PALETTE). Every id starts `chwe_`. Registered in props.js (CHWE_PROP_SPRITES, CHWE_FOOTPRINTS) and
// lamplight.js (CHWE_GLOWS). The number after each name is its width in tiles.
//
// THE CASTLE (stand them all on the castle's gate row; list the keep first so it rises behind)
//   chwe_keep (14)          the keep: white storeys, curved roofs with triangle and bell gables, gold fish on top.
//                           Tall: stand it a row above the gate row and let its top run off the screen.
//   chwe_gatehouse (12)     the gatehouse: a roofed white storey over the gate, on two sloped stone bases; the gate
//                           shut, two big lanterns. chwe_gatehouse_open: the same with the doors swung in.
//   chwe_castle_wall (4)    a run of the castle's wall: sloped stone base, white plaster, a tiled coping
//   chwe_turret (6)         a two-storey corner turret on its stone base
//   chwe_inner_wall (4), chwe_inner_wall_2 (2), chwe_inner_gate (4, shut; _open, walk through), chwe_inner_corner (2)
//                           the inner court's wall, gate and a little corner turret (fn_28, fn_29)
// THE APPROACH
//   chwe_lodge (5) the steward's lodge, its door 3rd tile from the left (2 in from the prop's x)
//   chwe_sentry (2) a wooden sentry box     chwe_stage_frame (4) the contest stage going up
//   chwe_house_a/b/c (4/4/5), chwe_shop_polish (4), chwe_shop_cushions (4), chwe_shop_flags (5): low two-storey town
//     houses, 80 high (they fit a five-row block)
//   chwe_willow (2; animation chwe_willow) a weeping willow    chwe_herb_pot (1)    chwe_crates (2) stacked boxes
//   chwe_spike (1), chwe_spike_kite (1) the old banner spike on the turret mound, with and without the paper fish
//   chwe_ruin_stones (2, walkable decor) fallen foundation stones    chwe_lily, chwe_petals_afloat (flat, on water)
//   chwe_stone_proud, chwe_drain (flat)
// BENCHES (32 x 14, seat 9): chwe_bench, chwe_bench_over (knocked over)
// THE RITE AND THE SHAKE (flat unless said): chwe_mark_a..h (a flat stone with a mark), chwe_keystone,
//   chwe_keystone_struck, chwe_frost_a/b/c (1), chwe_frost_big (2), chwe_crack_a/b/c (2), chwe_mallet,
//   chwe_cup_dented (1, standing), chwe_streamers_down (3), chwe_stall_over (3), chwe_cart_over (3; animation:
//   its wheel turning), chwe_brazier_over (2; animation: the coals), chwe_shelter (3)
// THE BANK AND THE ROOF: chwe_boathouse (5), chwe_barge (6; animation), chwe_cushion_a..d (flat), chwe_line_ring (1),
//   chwe_roof (14, flat: the whole boathouse roof seen from above), chwe_roof_vent (1; animation: the cat breathing),
//   chwe_blanket (2, flat), chwe_picnic (1)

import { Grid, roll } from './ashProps.js';

export const CHWE_PALETTE = {};
export const CHWE_PROP_PALETTE = CHWE_PALETTE;
const CHAR_OF = new Map();
let nextChar = 0x8400;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x85ff) throw new Error(`cherrywickPropsE.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWE_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const r = (n) => roll(n);

// --- Colours (the town's, as cherrywickConcept.js) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const LACQ = ['#5c1410', '#8e1f18', '#b83224', '#d84a30', '#f07850'];
const BLACK = ['#1c1216', '#2e2026', '#4a3840', '#6e5a62'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const CEDAR = ['#3e2a20', '#5a3c2a', '#765038', '#94684a', '#b08460'];
const TILE = ['#2c303a', '#3e4450', '#565e6c', '#737c8a', '#98a0ac'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#4e4844', '#6a635c', '#857e75', '#a39b90', '#c2bbae'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const PINE = ['#1c4232', '#2a6040', '#3c7e4c', '#5c9e5a', '#88c070'];
const WILLOW = ['#2e5a2c', '#447a36', '#609a44', '#84ba58', '#acd47a'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const CREAM = ['#c8b894', '#e6d8b8', '#f6ecd4', '#fffaf0'];
const INDIGO = ['#1e2a52', '#2e3e74', '#465a98', '#6c82bc'];
const RED_L = ['#8e1f18', '#c8362a', '#e8553c', '#f88a6a', '#ffc0a8'];
const WHITE_L = ['#c8bca4', '#e8dec8', '#f8f0e0', '#fffaf0', '#ffffff'];
const EARTH = ['#6e5038', '#8a6a48', '#a8845c', '#c6a072'];
const FROST = ['#cfe2f0', '#e6f2fa', '#ffffff', 'rgba(220, 238, 250, 0.55)'];
const WATER_LIT = 'rgba(180, 220, 240, 0.5)';
const SHADE = 'rgba(14, 10, 20, 0.30)';
const DARK_IN = '#1a1216';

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
function petalsOn(g, x0, x1, y0, y1, seed, rate = 0.03) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!g.get(x, y) || r(seed + x * 13 + y * 7) > rate) continue;
    g.set(x, y, PETAL[Math.floor(r(seed + x + y * 3) * 3)]);
  }
}
// A paper lantern hung on a cord from (cx, y). Returns its middle (for the glow).
function chochin(g, cx, y, col = 'red', { h = 7, w = 5, cord = 1 } = {}) {
  const c = col === 'red' ? RED_L : WHITE_L;
  for (let k = 0; k < cord; k++) g.set(cx, y + k, BLACK[1]);
  const top = y + cord;
  g.rect(cx - 1, top, 3, 1, BLACK[0]);
  for (let k = 0; k < h; k++) {
    const t = (k + 0.5) / h;
    const half = Math.max(1, Math.round((w / 2) * Math.sqrt(1 - (2 * t - 1) ** 2 * 0.75)));
    const yy = top + 1 + k;
    g.rect(cx - half, yy, half * 2 + 1, 1, c[2]);
    g.set(cx - half, yy, c[1]); g.set(cx + half, yy, c[1]); g.set(cx - half + 1, yy, c[3]);
    if (k % 2 === 1) for (let x = cx - half + 1; x < cx + half; x++) if ((x + k) % 2) g.set(x, yy, c[1]);
  }
  const mid = top + 1 + Math.floor(h / 2);
  if (col === 'white') g.rect(cx - 1, mid - 1, 3, 2, RED_L[1]); else g.rect(cx, mid - 2, 1, 4, c[4]);
  g.rect(cx - 1, top + h + 1, 3, 1, BLACK[0]);
  return { x: cx, y: mid };
}

// A Japanese tiled roof seen from the front: narrow at the ridge, sweeping out to the eaves (the curve is steep at
// the top and flattens to the eave), the eave's corners turned up, round tile ends along the eave, a dark shadow
// under it. (cx, yTop): the middle of the ridge. `half0` half-width at the ridge, `half1` at the eave.
function roofFront(g, cx, yTop, h, half0, half1, { ridge = true, shachi = false, seed = 1, flick = 3 } = {}) {
  for (let k = 0; k < h; k++) {
    const t = h > 1 ? k / (h - 1) : 1;
    const half = Math.round(half0 + (half1 - half0) * t * t);
    for (let dx = -half; dx <= half; dx++) {
      const x = cx + dx;
      let c = t < 0.3 ? TILE[3] : t < 0.7 ? TILE[2] : TILE[1];
      if ((x + 64) % 3 === 0) c = t < 0.3 ? TILE[2] : TILE[1];
      if (dx < -half + 2 && t > 0.4) c = TILE[3];
      if (dx > half - 3 && t > 0.4) c = TILE[0];
      g.set(x, yTop + k, c);
    }
  }
  // The eave line: round tile ends, light and dark, and the shadow under it.
  const ye = yTop + h - 1;
  for (let dx = -half1; dx <= half1; dx++) g.set(cx + dx, ye, (cx + dx + 64) % 3 === 1 ? TILE[4] : TILE[2]);
  for (let dx = -half1 + 1; dx <= half1 - 1; dx++) g.set(cx + dx, ye + 1, BLACK[0]);
  // Corners turned up.
  for (const s of [-1, 1]) {
    for (let k = 1; k <= flick; k++) { g.set(cx + s * (half1 + k), ye - k + 1, k === flick ? TILE[4] : TILE[2]); g.set(cx + s * (half1 + k - 1), ye - k + 1, TILE[3]); }
  }
  if (ridge) {
    g.rect(cx - half0, yTop - 2, half0 * 2 + 1, 2, TILE[1]); g.rect(cx - half0, yTop - 3, half0 * 2 + 1, 1, TILE[3]);
    for (const s of [-1, 1]) { g.rect(cx + s * half0 - 1, yTop - 4, 3, 3, TILE[0]); g.set(cx + s * half0, yTop - 4, TILE[3]); }
  }
  if (shachi) for (const s of [-1, 1]) shachiFish(g, cx + s * (half0 - 1), yTop - 4, s);
  petalsOn(g, cx - half1, cx + half1, yTop, ye - 1, seed, 0.02);
}
// The gold fish on a ridge end, tail up.
function shachiFish(g, x, y, s) {
  g.set(x, y, GOLD[1]); g.set(x, y - 1, GOLD[2]); g.set(x - s, y - 2, GOLD[2]); g.set(x - s, y - 3, GOLD[3]);
  g.set(x - 2 * s, y - 4, GOLD[2]); g.set(x - s, y - 4, GOLD[1]); g.set(x, y - 2, GOLD[1]);
}
// A triangle gable (chidori-hafu) set on a roof: white face, dark barge-boards, a gold drop at the apex.
function triGable(g, cx, yApex, half, h) {
  for (let k = 0; k < h; k++) {
    const w = Math.round((half * k) / (h - 1));
    g.rect(cx - w, yApex + k, w * 2 + 1, 1, k < 2 ? TILE[3] : PLASTER[2]);
    g.set(cx - w, yApex + k, TILE[3]); g.set(cx - w - 1, yApex + k, TILE[1]);
    g.set(cx + w, yApex + k, TILE[1]); g.set(cx + w + 1, yApex + k, TILE[0]);
    if (k > 2 && k < h - 1) g.set(cx + w - 1, yApex + k, PLASTER[0]);
  }
  for (const s of [-1, 1]) g.set(cx + s * (half + 2), yApex + h - 2, TILE[3]);
  g.rect(cx - 1, yApex + 2, 3, 2, GOLD[2]); g.set(cx, yApex + 4, GOLD[1]);
  g.rect(cx - Math.round(half * 0.6), yApex + h - 1, Math.round(half * 1.2) + 1, 1, BLACK[1]);
}
// A bell-curved gable (kara-hafu) over the middle of an eave.
function bellGable(g, cx, yBase, half, h) {
  for (let dx = -half; dx <= half; dx++) {
    const t = Math.abs(dx) / half;
    const yTop = yBase - Math.round(h * (1 - t * t) * (0.5 + 0.5 * Math.cos(t * Math.PI * 0.5)));
    for (let y = yTop; y <= yBase; y++) g.set(cx + dx, y, y < yTop + 2 ? (dx < 0 ? TILE[3] : TILE[2]) : y < yTop + 3 ? TILE[1] : PLASTER[2]);
    g.set(cx + dx, yTop, TILE[4]);
  }
  g.rect(cx - 1, yBase - h + 3, 3, 2, GOLD[2]);
  g.rect(cx - half + 2, yBase, half * 2 - 3, 1, BLACK[1]);
}
// A white plastered storey: a faint post at each bay, a black board skirt along the foot, a timber band at the top.
function whiteStorey(g, x0, x1, y0, y1, { windows = 0, lit = [], seed = 1, skirt = 3, winH = 5 } = {}) {
  const lights = [];
  g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, PLASTER[2]);
  g.rect(x1 - 2, y0, 3, y1 - y0 + 1, PLASTER[1]); g.rect(x0, y0, x1 - x0 + 1, 1, PLASTER[0]); g.rect(x0, y0 + 1, 1, y1 - y0, PLASTER[3]);
  for (let k = 0; k < 6; k++) g.set(x0 + Math.floor(r(seed + k) * (x1 - x0)), y0 + 2 + Math.floor(r(seed + 9 + k) * Math.max(1, y1 - y0 - 3)), PLASTER[1]);
  if (skirt) { g.rect(x0, y1 - skirt + 1, x1 - x0 + 1, skirt, BLACK[1]); for (let x = x0; x <= x1; x += 3) g.set(x, y1 - skirt + 1, BLACK[2]); }
  if (windows > 0) {
    const span = x1 - x0 + 1;
    const wy = y0 + Math.max(2, Math.floor((y1 - skirt - y0 - winH) / 2) + 1);
    for (let i = 0; i < windows; i++) {
      const wx = x0 + Math.round(((i + 0.5) * span) / windows) - 3;
      const on = lit.includes(i);
      g.rect(wx, wy, 7, winH, BLACK[0]);
      for (let x = wx + 1; x < wx + 6; x++) for (let y = wy + 1; y < wy + winH - 1; y++) g.set(x, y, on ? (x % 2 ? FIRE[3] : FIRE[2]) : (x % 2 ? BLACK[3] : BLACK[1]));
      g.rect(wx - 1, wy + winH, 9, 1, TILE[2]);
      if (on) lights.push({ x: wx + 3, y: wy + 2, kind: 'window' });
    }
  }
  return lights;
}
// The sloped stone base (ishigaki): big fitted stones in uneven courses, the faces flaring out towards the foot
// (each side curves out, `flare` pixels at the bottom), moss in the joints.
function stoneBase(g, x0, x1, y0, y1, { flare = 6, seed = 1, left = true, right = true } = {}) {
  const h = y1 - y0 + 1;
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / Math.max(1, h - 1);
    const out = Math.round(flare * t * t);
    const a = x0 - (left ? out : 0); const b = x1 + (right ? out : 0);
    const course = Math.floor((y - y0) / 5);
    const inCourse = (y - y0) % 5;
    for (let x = a; x <= b; x++) {
      const bw = 6 + Math.floor(r(seed + course * 31) * 4);
      const off = Math.floor(r(seed + course * 7) * bw);
      const bx = Math.floor((x - a + off) / bw);
      const local = (x - a + off) % bw;
      const tone = r(seed + course * 13 + bx * 5);
      let c = tone < 0.3 ? STONE[2] : tone < 0.75 ? STONE[3] : STONE[1];
      if (inCourse === 0) c = STONE[4];
      if (inCourse === 4 || local === 0) c = STONE[0];
      if (local === 1 && inCourse < 4) c = STONE[4];
      if ((inCourse === 4 || local === 0) && r(seed + x * 3 + y * 11) < 0.12) c = MOSS[Math.floor(r(seed + x + y) * 3)];
      g.set(x, y, c);
    }
    // The corners' long stones, lighter, so the edge reads as a dressed corner.
    if (left) g.set(a, y, inCourse === 4 ? STONE[1] : STONE[4]);
    if (right) g.set(b, y, inCourse === 4 ? STONE[0] : STONE[2]);
  }
}

// --- THE KEEP: 14 wide, 120 tall. The bottom ~16 pixels are always behind the wall. ---
function keep() {
  const W = 224; const H = 136;
  const g = new Grid(W, H);
  const cx = 112;
  const lights = [];
  // Storeys from the bottom: [top y, bottom y, half width, windows]. Roofs sit over each storey's top.
  const storeys = [[112, 135, 98, 9], [84, 101, 78, 7], [58, 73, 58, 5], [34, 48, 40, 3], [14, 26, 26, 2]];
  storeys.forEach(([y0, y1, half, n], i) => {
    lights.push(...whiteStorey(g, cx - half, cx + half - 1, y0, y1, { windows: n, lit: i === 1 ? [1, 5] : i === 2 ? [2] : i === 3 ? [1] : [], seed: 40 + i * 7, skirt: i === 0 ? 4 : 2 }));
  });
  // Roofs over storeys (from the top down so the lower ones overlap the upper storeys' feet).
  const roofs = [[2, 12, 10, 34], [24, 12, 22, 52], [48, 12, 34, 72], [74, 12, 50, 92], [102, 12, 66, 110]];
  roofs.forEach(([y, h, h0, h1], i) => roofFront(g, cx, y, h, h0, h1, { ridge: i === 0, shachi: i === 0, seed: 70 + i, flick: i === 0 ? 2 : 3 }));
  // Gables: two triangles on the big lower roof, a bell gable in the middle of the next, one triangle above.
  triGable(g, cx - 40, 92, 14, 14); triGable(g, cx + 40, 92, 14, 14);
  bellGable(g, cx, 84, 18, 9);
  triGable(g, cx, 40, 16, 14);
  bellGable(g, cx, 34, 10, 6);
  outlineLit(g);
  return { rows: done(g), lights, W, H };
}

// --- THE GATEHOUSE: 12 wide, 76 tall. A white storey across two stone bases, its roof with a bell gable and gold
// fish; under it the gate, shut (or open), a big lantern either side. The doorway is the middle 2 tiles. ---
function gatehouse(open = false) {
  const W = 192; const H = 76;
  const g = new Grid(W, H);
  const cx = 96;
  const lights = [];
  // The two stone bases, flaring to the foot, with the passage between (x 80..111).
  stoneBase(g, 8, 77, 44, 75, { flare: 8, seed: 11, right: false });
  stoneBase(g, 114, 183, 44, 75, { flare: 8, seed: 23, left: false });
  // The passage: posts, a lintel beam, the gate.
  g.rect(78, 40, 36, 36, DARK_IN);
  for (const x of [78, 110]) { g.rect(x, 40, 4, 36, CEDAR[1]); g.rect(x, 40, 1, 36, CEDAR[3]); g.rect(x + 3, 40, 1, 36, CEDAR[0]); }
  g.rect(74, 38, 44, 4, CEDAR[2]); g.rect(74, 38, 44, 1, CEDAR[4]); g.rect(74, 41, 44, 1, CEDAR[0]);
  for (let x = 77; x < 116; x += 6) g.set(x, 39, GOLD[2]);
  if (!open) {
    g.rect(82, 42, 28, 34, CEDAR[1]);
    for (let x = 82; x < 110; x += 3) g.rect(x, 42, 1, 34, CEDAR[0]);
    g.rect(95, 42, 2, 34, BLACK[0]);
    for (const y of [47, 58, 69]) { g.rect(82, y, 28, 2, BLACK[1]); for (let x = 84; x < 110; x += 4) g.set(x, y, GOLD[1]); }
    g.rect(92, 52, 8, 2, BLACK[2]); g.set(93, 52, GOLD[2]); g.set(98, 52, GOLD[2]);
    // A little wicket door in the right leaf.
    g.rect(100, 60, 7, 15, CEDAR[0]); g.rect(100, 60, 7, 1, CEDAR[3]);
  } else {
    // The leaves swung in, dark slabs at each side; a glimpse of the lit court through.
    g.rect(82, 42, 5, 34, CEDAR[0]); g.rect(105, 42, 5, 34, CEDAR[0]);
    g.rect(87, 62, 18, 14, '#6e4a30'); for (let x = 87; x < 105; x += 2) g.set(x, 62, '#a8744a');
    g.rect(87, 44, 18, 18, '#2a1c22');
  }
  // The pent roof over the gate.
  roofFront(g, cx, 31, 6, 50, 56, { ridge: false, seed: 5, flick: 2 });
  // The white storey across the top, lattice windows.
  lights.push(...whiteStorey(g, 12, 179, 14, 30, { windows: 6, lit: [1, 4], seed: 9, skirt: 3 }));
  // The roof: long, a bell gable in the middle, fish on the ridge.
  roofFront(g, cx, 4, 11, 70, 96, { ridge: true, shachi: true, seed: 3 });
  bellGable(g, cx, 14, 22, 9);
  g.rect(cx - 6, 8, 12, 4, BLACK[0]); g.rect(cx - 5, 9, 10, 2, GOLD[2]); g.set(cx, 9, GOLD[3]);
  // The two big lanterns hung from the lintel.
  for (const x of [70, 122]) { const p = chochin(g, x, 42, 'white', { h: 11, w: 9, cord: 3 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- A run of the castle's wall: 4 wide, 42 tall. ---
function castleWall(seed = 1) {
  const W = 64; const H = 42;
  const g = new Grid(W, H);
  stoneBase(g, 0, 63, 20, 41, { flare: 0, seed });
  g.rect(0, 9, 64, 11, PLASTER[2]); g.rect(0, 9, 64, 1, PLASTER[0]); g.rect(0, 17, 64, 3, BLACK[1]);
  for (let x = 0; x < 64; x += 3) g.set(x, 17, BLACK[2]);
  // Loopholes, a triangle and a square in turn.
  for (let i = 0; i < 4; i++) {
    const x = 6 + i * 16;
    if (i % 2) g.rect(x, 12, 3, 3, BLACK[0]); else { g.set(x + 1, 12, BLACK[0]); g.rect(x, 13, 3, 2, BLACK[0]); }
  }
  for (let k = 0; k < 5; k++) g.set(Math.floor(r(seed * 9 + k) * 64), 10 + Math.floor(r(seed * 5 + k) * 6), PLASTER[1]);
  // The coping: a little tiled roof along the top.
  for (let y = 2; y < 9; y++) for (let x = 0; x < 64; x++) { let c = y < 4 ? TILE[3] : y < 7 ? TILE[2] : TILE[1]; if (x % 3 === 0) c = TILE[y < 4 ? 2 : 1]; if (y === 8) c = x % 3 === 1 ? TILE[4] : TILE[2]; g.set(x, y, c); }
  g.rect(0, 0, 64, 2, TILE[1]); g.rect(0, 0, 64, 1, TILE[3]);
  petalsOn(g, 0, 63, 2, 8, seed * 17, 0.05);
  petalsOn(g, 0, 63, 20, 22, seed * 19, 0.06);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A corner turret: 6 wide, 76 tall. ---
function turret(seed = 1) {
  const W = 96; const H = 76;
  const g = new Grid(W, H);
  const cx = 48;
  const lights = [];
  stoneBase(g, 14, 81, 46, 75, { flare: 9, seed });
  lights.push(...whiteStorey(g, 18, 77, 30, 45, { windows: 3, lit: [1], seed: seed + 3, skirt: 3 }));
  roofFront(g, cx, 22, 8, 24, 36, { ridge: false, seed: seed + 5 });
  lights.push(...whiteStorey(g, 28, 67, 12, 22, { windows: 2, seed: seed + 7, skirt: 2, winH: 4 }));
  roofFront(g, cx, 3, 9, 14, 26, { ridge: true, shachi: true, seed: seed + 9 });
  triGable(g, cx, 21, 9, 8);
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- The inner court's wall (fn_28): 4 or 2 wide, 50 tall, white over a stone foot, a tiled coping. ---
function innerWall(w = 4, seed = 1) {
  const W = w * 16; const H = 50;
  const g = new Grid(W, H);
  stoneBase(g, 0, W - 1, 38, 49, { flare: 0, seed });
  g.rect(0, 12, W, 26, PLASTER[2]); g.rect(0, 12, W, 1, PLASTER[0]); g.rect(0, 33, W, 5, BLACK[1]);
  for (let x = 0; x < W; x += 3) g.set(x, 33, BLACK[2]);
  for (let x = 0; x < W; x += 16) { g.rect(x + 1, 13, 2, 20, PLASTER[1]); }
  for (let i = 0; i < w / 2; i++) { const x = 12 + i * 32; g.set(x + 1, 20, BLACK[0]); g.rect(x, 21, 3, 2, BLACK[0]); }
  for (let y = 3; y < 12; y++) for (let x = 0; x < W; x++) { let c = y < 6 ? TILE[3] : y < 9 ? TILE[2] : TILE[1]; if (x % 3 === 0) c = TILE[y < 6 ? 2 : 1]; if (y === 11) c = x % 3 === 1 ? TILE[4] : TILE[2]; g.set(x, y, c); }
  g.rect(0, 0, W, 3, TILE[1]); g.rect(0, 0, W, 1, TILE[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// The inner gate: 4 wide, 64 tall, a roofed gate on the wall line. Open: the leaves swung back, the way through dark.
function innerGate(open = false) {
  const W = 64; const H = 64;
  const g = new Grid(W, H);
  const lights = [];
  g.rect(6, 26, 52, 38, DARK_IN);
  for (const x of [4, 56]) { g.rect(x, 22, 4, 42, CEDAR[1]); g.rect(x, 22, 1, 42, CEDAR[3]); g.rect(x + 3, 22, 1, 42, CEDAR[0]); g.rect(x - 1, 60, 6, 4, STONE[2]); }
  g.rect(2, 22, 60, 4, CEDAR[2]); g.rect(2, 22, 60, 1, CEDAR[4]); for (let x = 5; x < 60; x += 6) g.set(x, 24, GOLD[2]);
  if (!open) {
    g.rect(8, 26, 48, 38, CEDAR[1]); for (let x = 8; x < 56; x += 3) g.rect(x, 26, 1, 38, CEDAR[0]);
    g.rect(31, 26, 2, 38, BLACK[0]);
    for (const y of [33, 46, 57]) { g.rect(8, y, 48, 2, BLACK[1]); for (let x = 10; x < 56; x += 4) g.set(x, y, GOLD[1]); }
    g.rect(20, 40, 24, 3, CEDAR[3]); g.rect(20, 40, 24, 1, CEDAR[4]);
  } else {
    g.rect(8, 26, 6, 38, CEDAR[0]); g.rect(50, 26, 6, 38, CEDAR[0]);
    g.rect(14, 50, 36, 14, '#3a2a22'); for (let x = 14; x < 50; x += 3) g.set(x, 50, '#5a4030');
  }
  roofFront(g, 32, 6, 15, 20, 34, { ridge: true, shachi: true, seed: 61 });
  bellGable(g, 32, 18, 12, 6);
  for (const x of [12, 52]) { const p = chochin(g, x, 26, 'red', { h: 7, w: 5, cord: 2 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}
// A little corner turret for the inner wall: 2 wide, 76 tall.
function innerCorner() {
  const W = 40; const H = 76;
  const g = new Grid(W, H);
  stoneBase(g, 6, 33, 54, 75, { flare: 4, seed: 91 });
  const lights = whiteStorey(g, 7, 32, 30, 53, { windows: 1, lit: [0], seed: 93, skirt: 4 });
  roofFront(g, 20, 20, 10, 6, 16, { ridge: false, seed: 95 });
  whiteStorey(g, 11, 28, 12, 20, { seed: 97, skirt: 1 });
  roofFront(g, 20, 5, 8, 4, 12, { ridge: true, shachi: true, seed: 99, flick: 2 });
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- The steward's lodge: 5 wide, 78 tall; its door 2 tiles in from the left. ---
function lodge() {
  const W = 80; const H = 78;
  const g = new Grid(W, H);
  const lights = [];
  // Stone footing.
  g.rect(3, 72, 74, 6, STONE[2]); g.rect(3, 72, 74, 1, STONE[4]); for (let x = 8; x < 76; x += 9) g.rect(x, 73, 1, 5, STONE[1]);
  // The walls.
  lights.push(...whiteStorey(g, 5, 74, 34, 71, { seed: 31, skirt: 12 }));
  for (const x of [5, 30, 49, 72]) { g.rect(x, 34, 3, 38, CEDAR[1]); g.rect(x, 34, 1, 38, CEDAR[3]); }
  g.rect(5, 34, 70, 3, CEDAR[2]); g.rect(5, 34, 70, 1, CEDAR[4]);
  // The door (at x 32..47): a latticed sliding door, an indigo curtain with a key on it, a scrubbed white step.
  g.rect(33, 42, 15, 30, CEDAR[0]);
  for (let x = 34; x < 47; x += 2) g.rect(x, 50, 1, 22, CEDAR[3]);
  for (let y = 52; y < 72; y += 5) g.rect(34, y, 13, 1, CEDAR[3]);
  g.rect(32, 40, 17, 9, INDIGO[1]); g.rect(32, 40, 17, 1, INDIGO[3]); g.rect(40, 41, 1, 8, INDIGO[0]);
  g.rect(36, 43, 3, 3, CREAM[2]); g.set(37, 44, INDIGO[1]); g.rect(38, 44, 2, 1, CREAM[2]); g.set(39, 45, CREAM[2]);
  g.rect(31, 75, 19, 3, CREAM[3]); g.rect(31, 75, 19, 1, '#ffffff');
  // A lattice window, lit warm.
  g.rect(53, 44, 16, 12, BLACK[0]);
  for (let x = 54; x < 68; x++) for (let y = 45; y < 55; y++) g.set(x, y, x % 3 === 0 || y % 4 === 0 ? CEDAR[1] : FIRE[3]);
  lights.push({ x: 60, y: 50, kind: 'window' });
  g.rect(52, 56, 18, 2, CEDAR[2]);
  // The signboard with a key.
  g.rect(10, 42, 16, 9, WOOD[3]); g.rect(10, 42, 16, 1, WOOD[4]); g.rect(10, 50, 16, 1, WOOD[1]);
  g.rect(13, 45, 4, 3, BLACK[1]); g.rect(17, 46, 6, 1, BLACK[1]); g.set(21, 47, BLACK[1]); g.set(19, 47, BLACK[1]);
  // The roof: hipped and gabled, a little gable over the door.
  roofFront(g, 40, 12, 20, 22, 40, { ridge: true, seed: 33 });
  triGable(g, 40, 6, 10, 10);
  // A lantern at the door.
  const p = chochin(g, 28, 36, 'white', { h: 6, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- A low two-storey town house, 80 tall (fits a five-row block). kind: the shop front. ---
const HOUSES = {
  house_a: { w: 4, noren: INDIGO, plaster: 0, sign: null, seed: 1 },
  house_b: { w: 4, noren: [LACQ[0], LACQ[1], LACQ[2], LACQ[3]], plaster: 1, sign: null, seed: 2 },
  house_c: { w: 5, noren: INDIGO, plaster: 0, sign: null, door: 'indigo', seed: 3 },
  shop_polish: { w: 4, noren: ['#3a2048', '#54306a', '#74468e', '#9a6ab4'], plaster: 1, sign: 'polish', seed: 4 },
  shop_cushions: { w: 4, noren: [LACQ[0], LACQ[1], LACQ[2], LACQ[3]], plaster: 0, sign: 'cushion', seed: 5 },
  shop_flags: { w: 5, noren: INDIGO, plaster: 1, sign: 'flags', seed: 6 },
};
function townHouse(kind) {
  const o = HOUSES[kind];
  const W = o.w * 16; const H = 80;
  const g = new Grid(W, H);
  const lights = [];
  const cx = W / 2;
  // Ground floor: dark timber lattice front, a noren'd doorway, a stone footing.
  g.rect(1, 50, W - 2, 27, CEDAR[1]);
  for (let x = 1; x < W - 1; x += 2) g.rect(x, 52, 1, 25, CEDAR[0]);
  for (const x of [1, Math.floor(W / 2) - 1, W - 4]) { g.rect(x, 48, 3, 30, CEDAR[2]); g.rect(x, 48, 1, 30, CEDAR[4]); }
  const dx = o.w === 5 ? 28 : 22; const dw = 18;
  g.rect(dx, 54, dw, 23, DARK_IN); g.rect(dx, 72, dw, 5, '#5a3c2a');
  g.rect(dx, 61, dw, 4, '#ffcf80'); lights.push({ x: dx + dw / 2, y: 62, kind: 'window' });
  const n = o.noren;
  g.rect(dx - 1, 52, dw + 2, 10, n[1]); g.rect(dx - 1, 52, dw + 2, 1, n[3]);
  for (let x = dx + 4; x < dx + dw; x += 5) g.rect(x, 53, 1, 9, n[0]);
  g.rect(dx + dw / 2 - 2, 55, 4, 3, CREAM[2]);
  if (o.door === 'indigo') { g.rect(dx - 1, 52, dw + 2, 20, INDIGO[1]); g.rect(dx - 1, 52, dw + 2, 1, INDIGO[3]); g.rect(dx + 8, 53, 1, 19, INDIGO[0]); }
  g.rect(0, 77, W, 3, STONE[2]); g.rect(0, 77, W, 1, STONE[4]);
  // Window boxes / goods on the left of the door.
  if (o.sign === 'cushion') { g.rect(6, 64, 10, 6, LACQ[2]); g.rect(6, 64, 10, 1, LACQ[4]); g.set(7, 64, GOLD[2]); g.set(14, 64, GOLD[2]); g.rect(9, 70, 4, 6, CEDAR[3]); }
  else if (o.sign === 'polish') { for (let i = 0; i < 4; i++) { g.rect(4 + i * 4, 66, 3, 4, i % 2 ? GOLD[1] : '#7a8a9a'); g.set(4 + i * 4, 66, '#ffffff'); } g.rect(3, 70, 16, 1, CEDAR[3]); }
  else if (o.sign === 'flags') { for (let i = 0; i < 3; i++) { g.rect(5 + i * 7, 56, 5, 14, INDIGO[2]); g.rect(6 + i * 7, 60, 3, 2, '#ffffff'); g.set(7 + i * 7, 62, '#ffffff'); } }
  else { g.rect(5, 58, 12, 8, '#e8d8b0'); for (let x = 6; x < 17; x += 2) g.rect(x, 58, 1, 8, CEDAR[1]); }
  // The pent roof between the floors.
  roofFront(g, cx, 42, 6, Math.floor(W / 2) - 4, Math.floor(W / 2) + 1, { ridge: false, seed: o.seed * 7, flick: 2 });
  // The upper floor: plaster with a slatted window (mushiko).
  whiteStorey(g, 3, W - 4, 22, 41, { seed: o.seed * 11, skirt: 0 });
  if (o.plaster) g.rect(3, 22, W - 6, 1, PLASTER[0]);
  g.rect(Math.round(W * 0.25), 28, Math.round(W * 0.5), 8, BLACK[0]);
  for (let x = Math.round(W * 0.25) + 1; x < Math.round(W * 0.75) - 1; x += 2) g.rect(x, 29, 1, 6, PLASTER[1]);
  // The sign board on the upper floor.
  if (o.sign) { g.rect(W - 15, 25, 9, 14, WOOD[1]); g.rect(W - 14, 26, 7, 12, WOOD[3]); for (let y = 28; y < 37; y += 3) g.rect(W - 12, y, 3, 1, BLACK[1]); }
  // The main roof.
  roofFront(g, cx, 6, 15, Math.floor(W / 2) - 12, Math.floor(W / 2) - 1, { ridge: true, seed: o.seed * 13 });
  // A lantern by the door.
  const p = chochin(g, dx - 4, 46, o.seed % 2 ? 'red' : 'white', { h: 6, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- A wooden sentry box: 2 wide, 44 tall. ---
function sentry() {
  const g = new Grid(32, 44);
  g.rect(4, 18, 24, 24, CEDAR[2]); for (let x = 4; x < 28; x += 3) g.rect(x, 18, 1, 24, CEDAR[1]);
  g.rect(4, 18, 1, 24, CEDAR[4]); g.rect(26, 18, 2, 24, CEDAR[0]);
  g.rect(9, 22, 14, 20, DARK_IN); g.rect(13, 34, 6, 3, WOOD[3]); g.rect(14, 37, 1, 5, WOOD[1]); g.rect(17, 37, 1, 5, WOOD[1]);
  g.rect(10, 24, 7, 5, CREAM[2]); g.rect(11, 25, 5, 1, BLACK[2]); g.rect(11, 27, 4, 1, BLACK[2]);
  g.rect(3, 41, 26, 3, STONE[2]);
  roofFront(g, 16, 6, 12, 6, 15, { ridge: true, seed: 81, flick: 2 });
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The contest stage going up: 4 wide, 46 tall. A timber platform on trestles, red and white cloth half hung
// along its front, a banner half unrolled on two poles, a ladder against it, planks waiting. ---
function stageFrame() {
  const g = new Grid(64, 46);
  g.rect(2, 26, 60, 4, WOOD[3]); g.rect(2, 26, 60, 1, WOOD[4]); for (let x = 2; x < 62; x += 7) g.set(x, 27, WOOD[1]);
  for (const x of [4, 20, 40, 57]) { g.line(x, 30, x - 2, 45, CEDAR[1]); g.line(x + 1, 30, x + 3, 45, CEDAR[1]); g.line(x - 1, 38, x + 2, 38, CEDAR[2]); }
  // Red and white cloth hung along the left half, the rest still in a roll.
  for (let x = 3; x < 34; x++) g.rect(x, 30, 1, 9, Math.floor((x - 3) / 4) % 2 ? '#fff6ea' : LACQ[2]);
  g.rect(3, 39, 31, 1, LACQ[1]);
  g.rect(34, 30, 6, 4, LACQ[2]); g.rect(36, 30, 2, 4, '#fff6ea');
  // Banner poles and the banner, half rolled.
  for (const x of [8, 54]) { g.rect(x, 2, 2, 25, CEDAR[2]); g.set(x, 2, GOLD[2]); }
  g.rect(10, 4, 44, 3, CREAM[1]); g.rect(10, 4, 44, 1, CREAM[3]);
  g.rect(10, 7, 44, 8, '#fff6ea'); g.rect(10, 14, 44, 2, CREAM[0]);
  for (let i = 0; i < 9; i++) g.rect(13 + i * 4, 9, 2, 3, LACQ[1]);
  g.rect(10, 16, 44, 3, CREAM[2]); g.rect(10, 18, 44, 1, CREAM[0]);
  // A ladder against the right end, planks stacked under it.
  g.line(48, 26, 52, 8, WOOD[2]); g.line(52, 26, 56, 8, WOOD[2]); for (let k = 0; k < 6; k++) g.line(49 + k * 0.7, 23 - k * 3, 53 + k * 0.7, 23 - k * 3, WOOD[3]);
  g.rect(42, 40, 18, 2, WOOD[3]); g.rect(43, 42, 18, 2, WOOD[2]); g.rect(42, 40, 18, 1, WOOD[4]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Benches, 32 x 14 (seat at 4..6): a plain cedar bench with a red cloth laid along it; and knocked over. ---
function bench() {
  const g = new Grid(32, 14);
  g.rect(1, 4, 30, 3, CEDAR[3]); g.rect(1, 4, 30, 1, CEDAR[4]); g.rect(1, 7, 30, 1, CEDAR[0]);
  g.rect(5, 4, 22, 2, LACQ[2]); g.rect(5, 4, 22, 1, LACQ[4]); g.rect(5, 6, 22, 1, LACQ[1]);
  for (const x of [3, 25]) { g.rect(x, 8, 4, 5, CEDAR[1]); g.rect(x, 8, 1, 5, CEDAR[3]); g.rect(x, 8, 4, 1, CEDAR[0]); }
  g.rect(7, 10, 18, 1, CEDAR[1]);
  petalsOn(g, 1, 30, 4, 5, 707, 0.08);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function benchOver() {
  const g = new Grid(32, 14);
  // On its back, legs in the air; the cloth slid off onto the ground.
  g.rect(2, 9, 28, 3, CEDAR[2]); g.rect(2, 9, 28, 1, CEDAR[0]); g.rect(2, 11, 28, 1, CEDAR[3]);
  for (const x of [5, 23]) { g.rect(x, 3, 3, 6, CEDAR[1]); g.rect(x, 3, 1, 6, CEDAR[3]); }
  g.rect(9, 12, 14, 2, LACQ[2]); g.rect(18, 11, 8, 1, LACQ[1]); g.set(10, 12, LACQ[4]);
  outlineLit(g);
  return done(g);
}

// --- The weeping willow: 2 wide, 72 tall, two frames (the strands swing a pixel). ---
function willow(f = 0) {
  const g = new Grid(40, 72);
  // Trunk, leaning a little.
  g.thick(20, 71, 18, 40, 4, CEDAR[1]); g.line(19, 71, 17, 42, CEDAR[3]); g.line(21, 66, 23, 50, CEDAR[0]);
  g.line(18, 44, 10, 30, CEDAR[1]); g.line(19, 42, 28, 28, CEDAR[1]); g.line(18, 40, 19, 22, CEDAR[1]);
  // The crown: a soft dome, then strands hanging down.
  for (let i = 0; i < 70; i++) {
    const a = r(900 + i) * Math.PI; const rr = 4 + r(950 + i) * 13;
    const x = Math.round(20 + Math.cos(a) * rr * 1.2); const y = Math.round(22 - Math.sin(a) * rr * 0.8);
    g.oval(x, y, 2, 1, WILLOW[1 + Math.floor(r(990 + i) * 3)]);
  }
  for (let s = 0; s < 22; s++) {
    const x0 = 3 + Math.round(r(1100 + s) * 34); const len = 18 + Math.round(r(1200 + s) * 26);
    const y0 = 14 + Math.round(r(1300 + s) * 12);
    const sway = (f ? 1 : 0) * (s % 2 ? 1 : -1);
    for (let k = 0; k < len; k++) {
      const y = y0 + k; if (y > 66) break;
      const x = x0 + Math.round((x0 - 20) * k / 90) + (k > len / 2 ? sway : 0);
      g.set(x, y, k > len - 3 ? WILLOW[4] : k % 3 === 0 ? WILLOW[3] : WILLOW[2]);
      if (k % 4 === 1) g.set(x + 1, y, WILLOW[1]);
    }
  }
  for (let i = 0; i < 18; i++) { const x = 6 + Math.floor(r(1400 + i) * 28); const y = 10 + Math.floor(r(1500 + i) * 14); if (g.get(x, y)) g.set(x, y, WILLOW[4]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Small things ---
function herbPot() {
  const g = new Grid(16, 18);
  g.rect(4, 11, 8, 6, '#8a5a3a'); g.rect(3, 10, 10, 2, '#a8704a'); g.rect(3, 10, 10, 1, '#c88a5a');
  for (let x = 4; x < 12; x++) { g.rect(x, 3 + (x % 2), 1, 7 - (x % 2), x % 2 ? PINE[3] : PINE[2]); g.set(x, 3 + (x % 2), PINE[4]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function crates() {
  const g = new Grid(32, 28);
  const box = (x, y, w, h) => { g.rect(x, y, w, h, WOOD[3]); g.rect(x, y, w, 1, WOOD[4]); g.rect(x + w - 1, y, 1, h, WOOD[1]); g.rect(x + 2, y + 3, w - 4, 1, BLACK[1]); g.rect(x + w / 2 - 1, y, 2, h, '#e8dcc0'); };
  box(2, 13, 14, 13); box(16, 15, 14, 11); box(8, 2, 14, 11);
  g.rect(10, 5, 4, 3, LACQ[2]); g.rect(4, 17, 5, 3, LACQ[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function spike(kite = false) {
  const g = new Grid(16, 44);
  g.rect(5, 38, 7, 6, STONE[2]); g.rect(5, 38, 7, 1, STONE[4]); g.rect(7, 39, 3, 2, BLACK[0]);
  g.line(8, 39, 8, 14, BLACK[2]); g.line(9, 39, 9, 14, BLACK[1]); g.line(8, 14, 10, 8, BLACK[2]); g.set(10, 7, BLACK[3]);
  if (kite) {
    // The red paper carp wound on by its tail, flapping.
    g.rect(1, 13, 7, 2, LACQ[1]);
    for (let k = 0; k < 9; k++) { const y = 15 + k; const w = k < 2 || k > 7 ? 3 : 5; g.rect(3, y, w, 1, k % 3 === 0 ? LACQ[3] : LACQ[2]); g.set(3, y, LACQ[1]); }
    g.rect(3, 24, 5, 3, '#fff6ea'); g.set(5, 25, BLACK[0]); g.set(2, 17, GOLD[2]); g.set(2, 20, GOLD[2]);
    g.line(4, 27, 1, 32, '#ece4d4');
  } else {
    g.rect(10, 14, 4, 3, CREAM[1]); g.set(13, 17, CREAM[0]);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function ruinStones() {
  const g = new Grid(32, 16);
  const stone = (x, y, w, h, s) => { g.rect(x, y, w, h, STONE[2 + (s % 2)]); g.rect(x, y, w, 1, STONE[4]); g.rect(x, y + h - 1, w, 1, STONE[1]); g.set(x + 1, y + 1, MOSS[s % 3]); };
  stone(2, 8, 10, 6, 1); stone(13, 10, 8, 5, 2); stone(22, 6, 8, 7, 3); stone(9, 3, 6, 4, 4);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function lily(seed = 1) {
  const g = new Grid(16, 10);
  g.oval(5, 5, 4, 2, '#3c7e4c'); g.set(5, 5, '#2a6040'); g.rect(5, 3, 1, 2, '#2a6040');
  g.oval(12, 4, 2, 1, '#5c9e5a');
  g.set(11, 2, PETAL[1]); g.set(12, 1, PETAL[2]); g.set(13, 2, PETAL[1]); g.set(12, 2, PETAL[3]);
  g.set(3 + (seed % 3), 4, '#88c070');
  return done(g);
}
function petalsAfloat(seed = 1) {
  const g = new Grid(32, 12);
  for (let i = 0; i < 16; i++) g.set(2 + Math.floor(r(seed * 70 + i) * 28), 2 + Math.floor(r(seed * 80 + i) * 8), PETAL[Math.floor(r(seed * 90 + i) * 4)]);
  for (let i = 0; i < 3; i++) g.rect(4 + i * 9, 4 + (i % 2) * 3, 3, 1, WATER_LIT);
  return done(g);
}
// A flat stone set in the ground, `mark` cut into it (a to h), or none.
const MARK_SHAPES = {
  a: [[7, 5], [7, 6], [7, 7], [7, 8], [6, 6], [8, 6]], b: [[5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [7, 5], [7, 7]],
  c: [[5, 5], [6, 6], [7, 7], [8, 6], [9, 5]], d: [[6, 5], [8, 5], [6, 7], [8, 7], [7, 6]],
  e: [[6, 5], [7, 5], [8, 5], [6, 6], [6, 7], [7, 7], [8, 7]], f: [[7, 5], [6, 6], [8, 6], [7, 7]],
  g: [[5, 6], [6, 5], [7, 6], [8, 5], [9, 6]], h: [[6, 5], [6, 6], [6, 7], [8, 5], [8, 6], [8, 7], [7, 6]],
};
function flatStone(mark = null, seed = 1, { proud = false, struck = false } = {}) {
  const g = new Grid(16, 12);
  g.oval(7, 6, 6, 4, STONE[3]);
  g.rect(3, 2, 9, 1, STONE[4]); g.set(2, 4, STONE[4]);
  for (let x = 2; x < 13; x++) g.set(x, 9 + (x % 3 === 0 ? 1 : 0), STONE[1]);
  for (let i = 0; i < 3; i++) g.set(3 + Math.floor(r(seed * 13 + i) * 9), 4 + Math.floor(r(seed * 17 + i) * 4), STONE[2]);
  if (proud) { g.rect(2, 10, 12, 1, BLACK[1]); g.rect(4, 2, 7, 1, '#e0dad0'); }
  if (mark) for (const [x, y] of MARK_SHAPES[mark]) g.set(x, y, STONE[0]);
  if (struck) {
    for (const [x, y] of [[7, 2], [7, 3], [6, 4], [7, 5], [8, 6], [7, 7], [6, 8], [9, 4], [10, 3], [5, 6], [4, 7]]) g.set(x, y, BLACK[0]);
    for (const [x, y] of [[3, 3], [11, 5], [10, 8], [4, 8], [12, 7]]) g.set(x, y, FROST[2]);
  }
  outlineLit(g);
  return done(g);
}
function drain() {
  const g = new Grid(16, 12);
  g.rect(2, 3, 12, 7, STONE[2]); g.rect(2, 3, 12, 1, STONE[4]);
  g.rect(4, 5, 8, 4, BLACK[0]); for (let x = 5; x < 12; x += 2) g.rect(x, 5, 1, 4, '#5a7a4a');
  outlineLit(g);
  return done(g);
}
function frostPatch(w = 1, seed = 1) {
  const W = w * 16; const g = new Grid(W, 14);
  for (let i = 0; i < 22 * w; i++) {
    const x = Math.floor(r(seed * 31 + i) * (W - 2)) + 1; const y = Math.floor(r(seed * 37 + i) * 11) + 1;
    g.set(x, y, FROST[Math.floor(r(seed * 41 + i) * 4)]);
    if (r(seed * 43 + i) < 0.5) g.set(x + 1, y, FROST[3]);
    if (r(seed * 47 + i) < 0.3) g.set(x, y + 1, FROST[0]);
  }
  return done(g);
}
function crack(seed = 1) {
  const g = new Grid(32, 16);
  let y = 8;
  for (let x = 0; x < 32; x++) {
    y = Math.max(3, Math.min(12, y + (r(seed * 19 + x) < 0.33 ? -1 : r(seed * 23 + x) < 0.5 ? 1 : 0)));
    g.set(x, y, BLACK[0]); g.set(x, y + 1, EARTH[0]); g.set(x, y - 1, EARTH[3]);
    if (r(seed * 29 + x) < 0.2) { g.set(x, y + 2, BLACK[1]); g.set(x + 1, y + 3, EARTH[0]); }
    if (r(seed * 31 + x) < 0.15) g.set(x, y - 2, FROST[1]);
  }
  return done(g);
}
function mallet() {
  const g = new Grid(16, 12);
  g.rect(1, 3, 7, 6, WOOD[2]); g.rect(1, 3, 7, 1, WOOD[4]); g.rect(1, 8, 7, 1, WOOD[0]); g.rect(1, 3, 1, 6, WOOD[3]);
  g.rect(8, 5, 7, 2, WOOD[3]); g.rect(8, 5, 7, 1, WOOD[4]);
  g.rect(3, 4, 3, 1, '#ffffff');
  outlineLit(g);
  return done(g);
}
function cupDented() {
  const g = new Grid(16, 16);
  g.rect(5, 13, 6, 2, GOLD[1]); g.rect(7, 10, 2, 3, GOLD[2]);
  g.poly([[3, 3], [13, 3], [11, 10], [5, 10]], GOLD[2]); g.rect(3, 3, 10, 1, GOLD[3]);
  g.rect(9, 5, 2, 2, GOLD[0]); g.set(10, 4, GOLD[1]); g.rect(5, 5, 1, 3, GOLD[3]);
  g.rect(1, 4, 2, 3, GOLD[1]); g.rect(13, 4, 2, 3, GOLD[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function streamersDown() {
  const g = new Grid(48, 14);
  // A fallen line: the cord in a heap, paper lanterns squashed flat along it, a streamer or two.
  for (let x = 2; x < 46; x++) g.set(x, 7 + Math.round(Math.sin(x * 0.4) * 2), BLACK[2]);
  for (let i = 0; i < 5; i++) { const x = 4 + i * 9; const c = i % 2 ? WHITE_L : RED_L; g.oval(x, 7, 3, 2, c[2]); g.set(x - 3, 7, c[1]); g.rect(x - 1, 6, 1, 3, c[1]); g.rect(x - 1, 5, 3, 1, BLACK[0]); }
  for (let x = 10; x < 40; x += 13) for (let k = 0; k < 6; k++) g.set(x + k, 10 + (k % 2), k % 2 ? PETAL[1] : '#7ab8e0');
  outlineLit(g);
  return done(g);
}
// A red stall knocked on its side: 3 wide.
function stallOver() {
  const g = new Grid(48, 36);
  // The body, lying on its back towards us: counter front up, the little roof off to the left, a lantern rolled away.
  g.rect(8, 18, 34, 14, LACQ[2]); g.rect(8, 18, 34, 1, LACQ[4]); g.rect(8, 31, 34, 1, LACQ[0]);
  for (let x = 12; x < 42; x += 8) g.rect(x, 19, 1, 12, LACQ[1]);
  g.rect(18, 22, 14, 6, CREAM[2]); g.rect(20, 24, 10, 1, BLACK[1]);
  g.rect(8, 12, 34, 6, BLACK[1]); g.rect(8, 12, 34, 1, BLACK[3]);
  for (const x of [10, 38]) { g.rect(x, 2, 3, 10, LACQ[2]); g.rect(x, 2, 1, 10, LACQ[4]); }
  g.poly([[0, 26], [8, 20], [10, 33], [2, 34]], TILE[2]); g.line(0, 26, 8, 20, TILE[4]);
  chochin(g, 44, 24, 'red', { h: 5, w: 5, cord: 0 });
  for (let i = 0; i < 4; i++) g.set(14 + i * 7, 33, ['#f0c040', '#e05a24', '#88c070', '#ffffff'][i]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// A handcart on its side, one wheel in the air still going round (two frames).
function cartOver(f = 0) {
  const g = new Grid(48, 34);
  g.rect(6, 16, 34, 10, WOOD[2]); g.rect(6, 16, 34, 1, WOOD[4]); g.rect(6, 25, 34, 1, WOOD[0]);
  for (let x = 10; x < 40; x += 6) g.rect(x, 17, 1, 8, WOOD[1]);
  g.line(40, 20, 47, 14, WOOD[2]); g.line(40, 22, 47, 18, WOOD[1]);
  // The wheel underneath on the ground, the top one turning.
  g.oval(20, 29, 8, 3, BLACK[1]); g.oval(20, 29, 6, 2, null);
  const wx = 22; const wy = 9;
  for (let a = 0; a < 24; a++) { const t = (a / 24) * Math.PI * 2; g.set(Math.round(wx + Math.cos(t) * 8), Math.round(wy + Math.sin(t) * 7), CEDAR[2]); }
  for (let k = 0; k < 4; k++) { const t = (k / 4) * Math.PI + (f ? Math.PI / 8 : 0); g.line(wx - Math.round(Math.cos(t) * 7), wy - Math.round(Math.sin(t) * 6), wx + Math.round(Math.cos(t) * 7), wy + Math.round(Math.sin(t) * 6), CEDAR[3]); }
  g.rect(wx - 1, wy - 1, 3, 3, BLACK[2]);
  // Blades laid out along the top, as Billet keeps shop on it.
  for (let i = 0; i < 4; i++) { g.rect(10 + i * 7, 14, 5, 1, '#c8d0d8'); g.set(10 + i * 7, 14, '#ffffff'); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// A brazier tipped over, coals spilled and still burning (two frames).
function brazierOver(f = 0) {
  const g = new Grid(32, 20);
  g.rect(16, 8, 12, 7, BLACK[1]); g.rect(16, 8, 12, 1, BLACK[3]); for (let y = 9; y < 15; y += 2) g.rect(16, y, 12, 1, BLACK[0]);
  g.line(20, 7, 24, 1, BLACK[1]); g.line(25, 8, 30, 3, BLACK[1]); g.line(18, 15, 14, 19, BLACK[2]);
  for (let i = 0; i < 12; i++) {
    const x = 2 + Math.floor(r(600 + i) * 15); const y = 11 + Math.floor(r(610 + i) * 7);
    g.set(x, y, FIRE[(i + f) % 2 ? 1 : 3]); if (i % 3 === f) g.set(x, y - 1, FIRE[2]);
  }
  g.set(8 + f, 9, FIRE[4]); g.set(12 - f, 10, FIRE[3]);
  outlineLit(g);
  return done(g);
}
// A fallen stall's little roof propped up on two poles: a shelter (3 wide).
function shelter() {
  const g = new Grid(48, 40);
  for (const x of [5, 42]) { g.rect(x, 14, 2, 26, CEDAR[2]); g.set(x, 14, CEDAR[4]); }
  g.line(30, 14, 26, 39, CEDAR[1]);
  g.poly([[0, 16], [8, 6], [42, 4], [48, 14], [44, 18], [4, 20]], TILE[2]);
  for (let x = 2; x < 46; x += 3) g.line(x, 8 + Math.round(x / 16), x + 1, 18, TILE[1]);
  g.line(8, 6, 42, 4, TILE[4]); g.rect(4, 19, 40, 2, LACQ[2]); g.rect(4, 19, 40, 1, LACQ[4]);
  // The noren still hanging off the front, torn.
  for (let x = 8; x < 38; x += 6) g.rect(x, 21, 5, 5 + (x % 4), INDIGO[1]);
  g.rect(6, 36, 36, 4, CREAM[1]); g.rect(6, 36, 36, 1, CREAM[3]);
  const p = chochin(g, 40, 20, 'red', { h: 6, w: 5, cord: 2 });
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights: [{ x: p.x, y: p.y, kind: 'lantern' }], W: 48, H: 40 };
}

// --- The bank and the roof ---
// The boathouse: 5 wide, 84 tall. Tiled roof, timber walls, half over the water on piles, its landing stage.
function boathouse() {
  const W = 80; const H = 84;
  const g = new Grid(W, H);
  const lights = [];
  for (const x of [8, 24, 40, 56, 72]) { g.rect(x, 66, 3, 18, CEDAR[0]); g.rect(x, 66, 1, 18, CEDAR[2]); }
  g.rect(2, 64, 76, 4, WOOD[2]); g.rect(2, 64, 76, 1, WOOD[4]); g.rect(2, 67, 76, 1, WOOD[0]);
  g.rect(6, 34, 68, 30, CEDAR[2]); for (let x = 6; x < 74; x += 3) g.rect(x, 34, 1, 30, CEDAR[1]); g.rect(6, 34, 1, 30, CEDAR[4]); g.rect(72, 34, 2, 30, CEDAR[0]);
  // The water door, open on the moat; a little window lit.
  g.rect(30, 42, 22, 22, DARK_IN); g.rect(30, 58, 22, 6, '#26343e'); for (let x = 32; x < 50; x += 4) g.set(x, 60, WATER_LIT);
  g.rect(12, 42, 12, 9, BLACK[0]); for (let x = 13; x < 23; x++) for (let y = 43; y < 50; y++) g.set(x, y, x % 3 === 0 ? CEDAR[1] : FIRE[3]);
  lights.push({ x: 18, y: 46, kind: 'window' });
  g.rect(56, 40, 12, 3, CREAM[2]); g.rect(56, 43, 12, 14, '#fff6ea'); for (let i = 0; i < 3; i++) g.rect(58 + i * 3, 45, 2, 9, BLACK[1]);
  roofFront(g, 40, 12, 22, 18, 38, { ridge: true, seed: 401 });
  triGable(g, 40, 6, 11, 12);
  const p = chochin(g, 28, 40, 'red', { h: 6, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  // A short ladder up the side (the roof seat's way down).
  g.line(75, 64, 77, 30, WOOD[2]); g.line(79, 64, 79, 30, WOOD[2]); for (let y = 34; y < 64; y += 5) g.line(76, y, 79, y, WOOD[3]);
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}
// The firework-maker's barge: 6 wide, 36 tall, bobbing (two frames); a flat boat stacked with mortar tubes.
function barge(f = 0) {
  const g = new Grid(96, 36);
  const dy = f;
  g.poly([[2, 22 + dy], [94, 22 + dy], [88, 32 + dy], [8, 32 + dy]], CEDAR[2]);
  g.rect(4, 22 + dy, 88, 2, CEDAR[4]); g.rect(10, 30 + dy, 78, 1, CEDAR[0]);
  for (let x = 12; x < 88; x += 8) g.rect(x, 24 + dy, 1, 6, CEDAR[1]);
  // Mortar tubes in racks, bamboo and paper, a few red-capped.
  for (let i = 0; i < 10; i++) { const x = 14 + i * 7; const h = 8 + (i % 3) * 3; g.rect(x, 22 + dy - h, 4, h, i % 2 ? '#c8b070' : '#a8c070'); g.rect(x, 22 + dy - h, 4, 1, i % 3 ? LACQ[2] : '#fff6ea'); g.set(x + 3, 22 + dy - h + 1, '#6a5a30'); }
  // A little roof over the stern, a lantern.
  g.rect(82, 10 + dy, 2, 12, CEDAR[1]); g.rect(74, 8 + dy, 16, 3, TILE[2]); g.rect(74, 8 + dy, 16, 1, TILE[4]);
  chochin(g, 80, 11 + dy, 'red', { h: 5, w: 5, cord: 1 });
  for (let x = 0; x < 96; x += 5) g.set(x + (f ? 2 : 0), 34, WATER_LIT);
  outlineLit(g);
  return done(g);
}
function cushion(seed = 0) {
  const cols = [[LACQ[1], LACQ[2], LACQ[4]], [INDIGO[1], INDIGO[2], INDIGO[3]], ['#7a5a20', '#b88c36', '#f8e08c'], ['#5a3a6a', '#7a5a8e', '#a888c0']][seed];
  const g = new Grid(16, 8);
  g.rect(2, 2, 12, 5, cols[1]); g.rect(2, 2, 12, 1, cols[2]); g.rect(2, 6, 12, 1, cols[0]);
  g.set(2, 2, cols[0]); g.set(13, 2, cols[0]); g.set(7, 4, cols[0]); g.set(8, 4, cols[2]);
  outlineLit(g);
  return done(g);
}
function lineRing() {
  const g = new Grid(16, 30);
  g.rect(6, 6, 4, 23, CEDAR[2]); g.rect(6, 6, 1, 23, CEDAR[4]); g.rect(9, 6, 1, 23, CEDAR[0]); g.rect(5, 5, 6, 2, CEDAR[3]);
  for (let a = 0; a < 16; a++) { const t = (a / 16) * Math.PI * 2; g.set(Math.round(8 + Math.cos(t) * 3), Math.round(14 + Math.sin(t) * 3), BLACK[2]); }
  g.set(5, 12, BLACK[3]); g.line(11, 14, 15, 6, CREAM[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// The boathouse roof from above: 14 wide, 4 rows. Courses of round tiles running across, the ridge along the top,
// the eave along the bottom, ornament tiles at the ridge's ends.
function roofTop() {
  const W = 224; const H = 64;
  const g = new Grid(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const course = Math.floor((y - 6) / 6); const k = (y - 6) % 6;
    let c = k === 0 ? TILE[4] : k < 3 ? TILE[3] : k < 5 ? TILE[2] : TILE[1];
    if ((x + course * 3) % 6 === 0) c = TILE[1];
    if ((x + course * 3) % 6 === 1 && k < 4) c = TILE[4];
    g.set(x, y, c);
  }
  g.rect(0, 0, W, 6, TILE[1]); g.rect(0, 1, W, 2, TILE[3]); g.rect(0, 0, W, 1, TILE[4]);
  for (const x of [0, W - 10]) { g.rect(x, 0, 10, 8, TILE[0]); g.rect(x + 2, 1, 6, 3, TILE[3]); }
  g.rect(0, H - 3, W, 3, BLACK[1]); for (let x = 0; x < W; x += 6) g.rect(x, H - 4, 4, 2, TILE[4]);
  petalsOn(g, 0, W - 1, 6, H - 5, 4401, 0.015);
  return done(g);
}
function roofVent(f = 0) {
  const g = new Grid(16, 26);
  g.rect(3, 12, 10, 12, TILE[2]); for (let x = 4; x < 13; x += 2) g.rect(x, 13, 1, 10, BLACK[1]);
  g.poly([[1, 12], [8, 5], [15, 12]], TILE[3]); g.line(1, 12, 8, 5, TILE[4]); g.rect(1, 12, 15, 1, TILE[1]);
  // The cat, asleep against it: a round of orange fur, breathing.
  g.oval(4, 22 - f, 4, 3 + f, '#e0904a'); g.set(1, 20 - f, '#e0904a'); g.set(2, 19 - f, '#c87038'); g.rect(3, 21, 3, 1, '#c87038');
  g.set(7, 23, '#fff0e0'); g.set(0, 23, '#e0904a');
  outlineLit(g);
  return done(g);
}
function blanket() {
  const g = new Grid(32, 14);
  g.rect(1, 2, 30, 11, INDIGO[2]); g.rect(1, 2, 30, 1, INDIGO[3]); g.rect(1, 12, 30, 1, INDIGO[0]);
  for (let x = 1; x < 31; x += 6) g.rect(x, 2, 3, 11, INDIGO[1]);
  for (let y = 4; y < 12; y += 4) g.rect(1, y, 30, 1, '#ece4d4');
  g.rect(24, 9, 7, 3, INDIGO[1]);
  outlineLit(g);
  return done(g);
}
function picnic() {
  const g = new Grid(16, 16);
  g.rect(2, 7, 12, 7, BLACK[1]); g.rect(2, 7, 12, 1, LACQ[2]); g.rect(2, 10, 12, 1, LACQ[1]);
  g.rect(3, 4, 10, 3, BLACK[2]); g.rect(3, 4, 10, 1, LACQ[3]);
  g.set(5, 3, PETAL[2]); g.set(7, 3, '#ffffff'); g.set(9, 3, '#a8d080'); g.set(6, 2, PETAL[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The sprites ---
const KEEP = keep();
const GATE = gatehouse(false);
const GATE_OPEN = gatehouse(true);
const TURRET = turret(5);
const IGATE = innerGate(false);
const IGATE_OPEN = innerGate(true);
const ICORNER = innerCorner();
const LODGE = lodge();
const HOUSE_SPRITES = Object.fromEntries(Object.keys(HOUSES).map((k) => [k, townHouse(k)]));
const SHELTER = shelter();
const BOATHOUSE = boathouse();
export const CHWE_PROP_SPRITES = {
  chwe_keep: KEEP.rows, chwe_gatehouse: GATE.rows, chwe_gatehouse_open: GATE_OPEN.rows,
  chwe_castle_wall: castleWall(3), chwe_castle_wall_b: castleWall(7), chwe_turret: TURRET.rows,
  chwe_inner_wall: innerWall(4, 2), chwe_inner_wall_2: innerWall(2, 4), chwe_inner_gate: IGATE.rows, chwe_inner_gate_open: IGATE_OPEN.rows,
  chwe_inner_corner: ICORNER.rows,
  chwe_lodge: LODGE.rows, chwe_sentry: sentry(), chwe_stage_frame: stageFrame(),
  ...Object.fromEntries(Object.entries(HOUSE_SPRITES).map(([k, v]) => [`chwe_${k}`, v.rows])),
  chwe_willow: willow(0), chwe_herb_pot: herbPot(), chwe_crates: crates(),
  chwe_spike: spike(false), chwe_spike_kite: spike(true), chwe_ruin_stones: ruinStones(),
  chwe_lily: lily(1), chwe_lily_b: lily(2), chwe_petals_afloat: petalsAfloat(1), chwe_petals_afloat_b: petalsAfloat(2),
  chwe_stone_proud: flatStone(null, 3, { proud: true }), chwe_drain: drain(),
  chwe_bench: bench(), chwe_bench_over: benchOver(),
  ...Object.fromEntries(Object.keys(MARK_SHAPES).map((k, i) => [`chwe_mark_${k}`, flatStone(k, 10 + i)])),
  chwe_keystone: flatStone(null, 77, { proud: true }), chwe_keystone_struck: flatStone(null, 77, { proud: true, struck: true }),
  chwe_frost_a: frostPatch(1, 1), chwe_frost_b: frostPatch(1, 2), chwe_frost_c: frostPatch(1, 3), chwe_frost_big: frostPatch(2, 4),
  chwe_crack_a: crack(1), chwe_crack_b: crack(2), chwe_crack_c: crack(3),
  chwe_mallet: mallet(), chwe_cup_dented: cupDented(), chwe_streamers_down: streamersDown(),
  chwe_stall_over: stallOver(), chwe_cart_over: cartOver(0), chwe_brazier_over: brazierOver(0), chwe_shelter: SHELTER.rows,
  chwe_boathouse: BOATHOUSE.rows, chwe_barge: barge(0),
  chwe_cushion_a: cushion(0), chwe_cushion_b: cushion(1), chwe_cushion_c: cushion(2), chwe_cushion_d: cushion(3),
  chwe_line_ring: lineRing(), chwe_roof: roofTop(), chwe_roof_vent: roofVent(0), chwe_blanket: blanket(), chwe_picnic: picnic(),
};
// Animations (named after their exports: CHWE_WILLOW_SPRITES is `chwe_willow`).
export const CHWE_WILLOW_SPRITES = { f1: willow(0), f2: willow(1) };
export const CHWE_CART_OVER_SPRITES = { f1: cartOver(0), f2: cartOver(1) };
export const CHWE_BRAZIER_OVER_SPRITES = { f1: brazierOver(0), f2: brazierOver(1) };
export const CHWE_BARGE_SPRITES = { f1: barge(0), f2: barge(1) };
export const CHWE_ROOF_VENT_SPRITES = { f1: roofVent(0), f2: roofVent(1) };

export const CHWE_FOOTPRINTS = {
  chwe_keep: 14, chwe_gatehouse: 12, chwe_gatehouse_open: 12, chwe_castle_wall: 4, chwe_castle_wall_b: 4, chwe_turret: 6,
  chwe_inner_wall: 4, chwe_inner_wall_2: 2, chwe_inner_gate: 4, chwe_inner_gate_open: 4, chwe_inner_corner: 2,
  chwe_lodge: 5, chwe_sentry: 2, chwe_stage_frame: 4,
  ...Object.fromEntries(Object.entries(HOUSES).map(([k, v]) => [`chwe_${k}`, v.w])),
  chwe_willow: 2, chwe_crates: 2, chwe_ruin_stones: 2, chwe_petals_afloat: 2, chwe_petals_afloat_b: 2,
  chwe_bench: 2, chwe_bench_over: 2, chwe_frost_big: 2, chwe_crack_a: 2, chwe_crack_b: 2, chwe_crack_c: 2,
  chwe_streamers_down: 3, chwe_stall_over: 3, chwe_cart_over: 3, chwe_brazier_over: 2, chwe_shelter: 3,
  chwe_boathouse: 5, chwe_barge: 6, chwe_roof: 14, chwe_blanket: 2,
};

// --- What glows at night (the same shape as CHWK_GLOWS). ---
const LANTERN_C = '255, 140, 80';
const WARM = '255, 170, 100';
const FIRE_C = '255, 120, 50';
function glowsFrom(lights, W, H, pool = true) {
  const out = [];
  for (const l of lights) {
    const dx = l.x - W / 2; const dy = l.y - H;
    if (l.kind === 'lantern') out.push({ dx, dy, bloom: 9, strength: 0.8, flicker: 0.5, color: LANTERN_C });
    else out.push({ dx, dy, bloom: 7, strength: 0.45, flicker: 0.3, color: WARM });
  }
  if (pool && lights.some((l) => l.kind === 'lantern')) out.push({ dy: -8, pool: Math.min(96, W + 30), strength: 0.3, flicker: 0.3, color: LANTERN_C });
  return out;
}
export const CHWE_GLOWS = {
  // The keep and the gatehouse keep their shape against the night: a soft wash up their white walls.
  chwe_keep: glowsFrom(KEEP.lights, KEEP.W, KEEP.H, false).concat([{ dy: -40, pool: 120, strength: 0.25, flicker: 0.1, color: WARM }]),
  chwe_gatehouse: glowsFrom(GATE.lights, GATE.W, GATE.H).concat([{ dy: -40, pool: 110, strength: 0.3, flicker: 0.2, color: WARM }]),
  chwe_gatehouse_open: glowsFrom(GATE_OPEN.lights, GATE_OPEN.W, GATE_OPEN.H).concat([{ dy: -20, pool: 80, strength: 0.45, flicker: 0.3, color: LANTERN_C }]),
  chwe_turret: glowsFrom(TURRET.lights, TURRET.W, TURRET.H, false),
  chwe_inner_gate: glowsFrom(IGATE.lights, IGATE.W, IGATE.H),
  chwe_inner_gate_open: glowsFrom(IGATE_OPEN.lights, IGATE_OPEN.W, IGATE_OPEN.H),
  chwe_inner_corner: glowsFrom(ICORNER.lights, ICORNER.W, ICORNER.H, false),
  chwe_lodge: glowsFrom(LODGE.lights, LODGE.W, LODGE.H),
  ...Object.fromEntries(Object.entries(HOUSE_SPRITES).map(([k, v]) => [`chwe_${k}`, glowsFrom(v.lights, v.W, v.H)])),
  chwe_shelter: glowsFrom(SHELTER.lights, SHELTER.W, SHELTER.H),
  chwe_boathouse: glowsFrom(BOATHOUSE.lights, BOATHOUSE.W, BOATHOUSE.H),
  chwe_barge: [{ dx: 32, dy: -22, bloom: 8, strength: 0.7, flicker: 0.5, color: LANTERN_C }],
  chwe_brazier_over: [{ dx: -6, dy: -6, bloom: 10, strength: 0.6, flicker: 0.9, color: FIRE_C }, { dy: 0, pool: 70, strength: 0.45, flicker: 0.8, color: FIRE_C }],
};
