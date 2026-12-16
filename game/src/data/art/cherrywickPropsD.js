// CHERRYWICK, part D (draft, 16 Dec 2026): the pieces for the mask lane (ww_5 by day, fn_12 on the festival night)
// and the bathhouse yard (ww_7 by day, fn_5 food row on the night). Drawn like cherrywickProps.js (ashProps.js's Grid,
// 16 pixels to a tile, standing on the bottom edge, centred over the footprint; the same timber, plaster, roof tile and
// lantern colours, so these sit with the chw_ houses and the chwk_ stalls), with their own colour characters (U+8200 to
// U+83FF, CHWD_PALETTE, merged into PROP_PALETTE in props.js). Every id starts `chwd_`. The number is the footprint.
//
// BUILDINGS (decor, laid on the wall row over solid `a`; a `D` under each door you can go in by; door column from the left)
//   chwd_mask_shop_5    the mask-maker's: two storeys, masks hung all over the front, a big fox-mask sign, door col 2
//   chwd_doll_shop_5    the doll-painter's: two storeys, daruma in the window, a daruma sign, door col 3
//   chwd_carver_4       a mask carver's open workshop (one storey): blank faces on the shelves, blocks, shavings
//   chwd_fans_4         a fan and comb shop (two storeys): fans opened out on the back wall, paper flowers
//   chwd_lanterns_4     a lantern painter's (one storey): paper lanterns hung across the front, half painted
//   chwd_soap_5         the soap-and-towel shop by the baths (two storeys): buckets, stools, towels
//   chwd_sento_8        THE BATHHOUSE: a big curved gable over two doorways, each with a long noren (indigo at col 2,
//                       red at col 5), the hot-spring mark on a board between them, lanterns (two frames: steam)
//   chwd_boiler_3       the bathhouse's boiler shed and its tall chimney, the stoke-hole glowing (four frames: smoke)
//   chwd_lane_gate      (2) a roofed wooden gate stood open on a lane going on beyond (a way out: put a `D` under it)
// THE LANE
//   chwd_mask_rack (2; two frames) masks drying on strings from a wooden frame; chwd_mask_rack_empty (2; two frames)
//   chwd_doll_shelf (2) a stepped stand of daruma and kokeshi drying; chwd_mask_crate (1) blank masks in straw
//   chwd_cat_mask (1; two frames) a cat sat up on a step in a fox mask; chwd_shavings (1, flat)
//   chwd_washing (2, decor on a house's wall row) a bamboo pole on wall brackets: yukata, towels, three little masks
//   chwd_wash_tub (1) a wooden tub; chwd_tsukubai (1) a stone water basin with a bamboo spout and a dipper
//   chwd_lend_stall (2) a low table of plain paper masks to lend; chwd_paint_table (2) the doll-painter's low table
//   chwd_rope_coil (1, flat)
// THE DOLL-PAINTER'S YARD
//   chwd_yard_gate (1) a plank gate with a cat flap; chwd_yard_gate_open (1); chwd_key_post / _empty (1)
//   chwd_soft_earth (+ _dig, _dug; flat, `dig: 'mound'`); chwd_plum_crock (1); chwd_plum_tree (1, crown 3 wide)
// THE BATH YARD
//   chwd_bath_stools (1) stools and yellow buckets stacked to dry; chwd_towel_line (3; two frames; walkable,
//   solidSides 5); chwd_woodpile (2) split logs under a lean-to; chwd_milk_cart (2) cold milk in a tub, a little awning
//   chwd_foot_bath (2) the dry foot bath; chwd_foot_bath_full (2; three frames: steam); chwd_warm_grit (+ _dig, _dug)
// FOOD ROW (the night)
//   chwd_food_corn / _noodles / _buns / _ice (2; two frames each) low stalls you can see the cook over
//   chwd_bench (2, 32x14) a low wooden bench with a red felt cover (breather benches)
//   chwd_hedge (1), chwd_hedge_gap2 (2, a hole low down: Bramble's size), chwd_gate / chwd_gate_open (2) the garden
//   gate in the hedge, chwd_latch_post (1), chwd_skewer_grave (1)

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHWD_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x8200;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x83ff) throw new Error(`cherrywickPropsD.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWD_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours (cherrywickProps.js's) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const TIMBER = ['#22160f', '#33221a', '#4a3226', '#664634', '#86604a'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const CEDAR = ['#3e2a20', '#5a3c2a', '#765038', '#94684a', '#b08460'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const LEAF = ['#2e5a2e', '#3e7a3a', '#5a9a48', '#82bc5e'];
const HEDGE = ['#1e3e26', '#2a5432', '#3a6c3e', '#548a4c', '#78aa62'];
const ROOFS = {
  grey: { trough: '#3e4350', conv: '#5a6170', hi: '#7c8494', end: '#9aa2b0', course: '#343844', ridge: '#2e323c', ridgeHi: '#6a7282', edge: '#262a32' },
  brown: { trough: '#5a3626', conv: '#7c4c36', hi: '#a06a4e', end: '#c08a6a', course: '#4a2c1e', ridge: '#3e2418', ridgeHi: '#8a5a44', edge: '#2e1a12' },
  dark: { trough: '#2e2e36', conv: '#45464f', hi: '#62646e', end: '#80828c', course: '#26262c', ridge: '#202026', ridgeHi: '#5a5c66', edge: '#18181c' },
};
const NOREN = {
  indigo: ['#1a2246', '#26346a', '#3a4e8c', '#5a72b0'],
  red: ['#5e1216', '#8e1e24', '#b8323a', '#d85a5a'],
  green: ['#1a3a22', '#2a5634', '#3e744a', '#64986a'],
  ochre: ['#5a3a14', '#86581e', '#b07a2a', '#d4a04a'],
  plum: ['#38183a', '#5a2a58', '#7a4276', '#a0689a'],
  sky: ['#1e4a6a', '#2e6a92', '#4a8cb8', '#7ab4d8'],
  white: ['#b8b0a4', '#dcd4c6', '#f0eadc', '#fffaf0'],
  pink: ['#8e3a5e', '#c45a84', '#e886aa', '#fbc4d6'],
};
const CH = {
  red: ['#5e1216', '#a8242a', '#d8443c', '#f07a5a', '#ffb890'],
  white: ['#a89c86', '#d8ccb0', '#f0e6cc', '#fff8e6', '#ffffff'],
};
const VERM = ['#6a1a14', '#a82a20', '#d8452e', '#f0704e', '#ff9c78'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const BARK = ['#2e1c20', '#43292e', '#5e3c40', '#7e5458'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const IRON = ['#2a2a30', '#3e3e46', '#5a5a64', '#8a8a96', '#c4c4cc'];
const BAMBOO = ['#6a7a2e', '#8a9a3e', '#a8b05a', '#c8d07a', '#e0e6a0'];
const EARTH = ['#6e5038', '#8a6a48', '#a8845a', '#c6a072', '#dcbb8c'];
const WATER = ['#24486e', '#2e6a92', '#4a8cb8', '#8ac0e0', '#d8f0fa'];
const DARK = '#1a100c';
const SHADE = 'rgba(14, 10, 20, 0.30)';
const STEAM = ['rgba(255, 255, 255, 0.55)', 'rgba(255, 255, 255, 0.38)', 'rgba(255, 255, 255, 0.22)'];

// --- Shared painting (as cherrywickProps.js) ---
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
// Outline, but leave see-through colours (steam) unoutlined.
function outlineSolid(g) {
  const keep = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = g.get(x, y); if (c && c.startsWith('rgba')) { keep.push([x, y, c]); g.set(x, y, null); } }
  outlineLit(g);
  for (const [x, y, c] of keep) if (!g.get(x, y)) g.set(x, y, c);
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
// A paper lantern (chochin) on a cord from (cx, y).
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
  if (col === 'white') { g.rect(cx - 1, mid - 1, 3, 2, CH.red[2]); g.set(cx, mid - 2, CH.red[2]); } else g.rect(cx, mid - 2, 1, 4, c[4]);
  g.rect(cx - 1, top + h + 1, 3, 1, TIMBER[0]);
  g.set(cx, top + h + 2, GOLD[2]);
  return { x: cx, y: mid };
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
function mushiko(g, x, y, w, h) {
  g.rect(x - 1, y - 1, w + 2, h + 2, PLASTER[1]);
  g.rect(x - 1, y - 1, w + 2, 1, PLASTER[4]);
  for (let i = 0; i < w; i++) { const slot = i % 4 >= 2; g.rect(x + i, y, 1, h, slot ? TIMBER[1] : (i % 4 === 0 ? PLASTER[3] : PLASTER[1])); }
  g.rect(x - 1, y + h, w + 2, 1, PLASTER[0]);
}

// --- Little things the shops are full of ---
// A festival mask, 5 wide and 6 tall, its top-left at (x, y). kinds: fox, oni, hyottoko, okame, tengu, cat, blank.
function mask(g, x, y, kind = 'fox') {
  const W = '#fffaf0';
  if (kind === 'fox') {
    g.rect(x, y + 1, 5, 4, W); g.set(x, y, W); g.set(x + 4, y, W); g.rect(x + 1, y + 5, 3, 1, W);
    g.set(x, y, VERM[2]); g.set(x + 4, y, VERM[2]); g.set(x + 1, y + 2, VERM[2]); g.set(x + 3, y + 2, VERM[2]); g.set(x + 2, y + 5, DARK); g.set(x + 2, y + 1, GOLD[2]);
  } else if (kind === 'oni') {
    g.rect(x, y + 1, 5, 5, VERM[2]); g.set(x, y, GOLD[3]); g.set(x + 4, y, GOLD[3]); g.rect(x, y + 1, 5, 1, VERM[3]);
    g.set(x + 1, y + 2, GOLD[3]); g.set(x + 3, y + 2, GOLD[3]); g.rect(x + 1, y + 4, 3, 1, DARK); g.set(x + 1, y + 5, W); g.set(x + 3, y + 5, W);
  } else if (kind === 'hyottoko') {
    g.rect(x, y + 1, 5, 5, '#f2d6a8'); g.rect(x + 1, y, 3, 1, '#f2d6a8'); g.set(x + 1, y + 2, DARK); g.set(x + 3, y + 3, DARK);
    g.set(x + 4, y + 4, '#d88a6a'); g.set(x + 3, y + 4, '#d88a6a'); g.rect(x, y + 1, 5, 1, '#1e1a1a');
  } else if (kind === 'okame') {
    g.rect(x, y + 1, 5, 5, W); g.rect(x + 1, y, 3, 1, W); g.rect(x, y, 5, 1, '#1e1a1a'); g.set(x + 1, y + 2, DARK); g.set(x + 3, y + 2, DARK);
    g.set(x, y + 3, PETAL[0]); g.set(x + 4, y + 3, PETAL[0]); g.set(x + 2, y + 4, VERM[2]);
  } else if (kind === 'tengu') {
    g.rect(x, y + 1, 5, 5, VERM[1]); g.rect(x, y + 1, 5, 1, '#2a1a1a'); g.set(x + 1, y + 2, GOLD[3]); g.set(x + 3, y + 2, GOLD[3]);
    g.rect(x + 2, y + 3, 1, 3, VERM[3]); g.set(x + 2, y + 6, VERM[3]);
  } else if (kind === 'cat') {
    g.rect(x, y + 1, 5, 4, W); g.set(x, y, W); g.set(x + 4, y, W); g.rect(x + 1, y + 5, 3, 1, W);
    g.set(x + 1, y + 2, NOREN.indigo[2]); g.set(x + 3, y + 2, NOREN.indigo[2]); g.set(x + 2, y + 3, PETAL[0]); g.set(x, y + 4, IRON[3]); g.set(x + 4, y + 4, IRON[3]);
  } else {
    g.rect(x, y + 1, 5, 4, PLASTER[3]); g.rect(x + 1, y, 3, 1, PLASTER[3]); g.rect(x + 1, y + 5, 3, 1, PLASTER[2]);
    g.set(x + 1, y + 2, PLASTER[0]); g.set(x + 3, y + 2, PLASTER[0]); g.set(x, y + 1, PLASTER[4]);
  }
}
const MASK_KINDS = ['fox', 'oni', 'okame', 'hyottoko', 'fox', 'tengu', 'cat', 'okame'];
// A daruma, 5 wide 6 tall, top-left (x, y): red, a white face, one eye painted in.
function daruma(g, x, y, col = VERM, eyes = 1) {
  g.rect(x + 1, y, 3, 1, col[2]); g.rect(x, y + 1, 5, 4, col[2]); g.rect(x + 1, y + 5, 3, 1, col[1]); g.set(x, y + 1, col[3]); g.set(x + 4, y + 4, col[1]);
  g.rect(x + 1, y + 2, 3, 2, '#fffaf0'); g.set(x + 1, y + 2, eyes ? DARK : '#fffaf0'); g.set(x + 3, y + 2, eyes > 1 ? DARK : '#fffaf0'); g.set(x + 2, y + 1, GOLD[2]);
}
// A kokeshi, 3 wide 6 tall.
function kokeshi(g, x, y, col) {
  g.rect(x, y, 3, 2, '#1e1a1a'); g.set(x + 1, y + 1, '#f6e0c0'); g.rect(x, y + 2, 3, 4, col[2]); g.set(x + 1, y + 3, col[0]); g.set(x, y + 2, col[3]); g.rect(x, y + 5, 3, 1, WOOD[3]);
}
// A folding fan opened out, its pivot at (cx, cy), radius rr.
function fan(g, cx, cy, rr, c1, c2) {
  for (let dy = -rr; dy <= 0; dy++) for (let dx = -rr; dx <= rr; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > rr + 0.3 || d < rr * 0.35) continue;
    const ang = Math.atan2(-dy, dx);
    g.set(cx + dx, cy + dy, Math.floor(ang / 0.32) % 2 ? c1 : c2);
  }
  g.set(cx, cy, WOOD[1]); g.set(cx, cy - 1, WOOD[2]);
}

// --- One bay of a ground floor (as cherrywickProps.js, plus the craft fronts) ---
function bay(g, kind, bx, span, y0, y1, o = {}) {
  const w = span * 16;
  const N = NOREN[o.noren ?? 'indigo'];
  const x0 = bx + 2; const x1 = bx + w - 3;
  const lights = [];
  const seed = o.seed ?? 3;
  if (kind === 'koshi') {
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, '#3a2418');
    for (let x = x0; x <= x1; x++) g.rect(x, y0 + 1, 1, y1 - y0 - 6, x % 2 ? TIMBER[3] : '#5a3a26');
    for (let x = x0; x <= x1; x += 2) g.set(x, y0 + 1, TIMBER[4]);
    g.rect(x0, y0 + 3, x1 - x0 + 1, 1, TIMBER[2]);
    g.rect(x0, y1 - 5, x1 - x0 + 1, 1, TIMBER[4]);
    g.rect(x0, y1 - 4, x1 - x0 + 1, 5, TIMBER[2]);
    for (let x = x0 + 3; x < x1; x += 5) g.rect(x, y1 - 4, 1, 5, TIMBER[1]);
  } else if (kind === 'shut') {
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, TIMBER[2]);
    const mid = Math.floor((x0 + x1) / 2);
    const pTop = y0 + 2; const pBot = y1 - 10;
    g.rect(x0 + 1, pTop, x1 - x0 - 1, pBot - pTop, PLASTER[2]);
    for (let x = x0 + 1; x < x1; x += 3) g.rect(x, pTop, 1, pBot - pTop, TIMBER[3]);
    for (let y = pTop; y < pBot; y += 4) g.rect(x0 + 1, y, x1 - x0 - 1, 1, TIMBER[3]);
    g.rect(x0 + 1, pBot, x1 - x0 - 1, y1 - pBot - 1, TIMBER[3]);
    g.rect(x0 + 1, pBot, x1 - x0 - 1, 1, TIMBER[4]);
    g.rect(mid, y0, 1, y1 - y0, TIMBER[0]);
    lights.push({ x: mid, y: Math.floor((pTop + pBot) / 2), kind: 'door' });
  } else if (kind === 'door') {
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, DARK);
    g.rect(x0, y1 - 8, x1 - x0 + 1, 8, '#2e2018');
    g.rect(x0 + 2, y1 - 12, 3, 4, '#4a3426');
    const panels = Math.max(2, Math.round((x1 - x0 + 1) / 7));
    const pw = (x1 - x0 + 2) / panels;
    const len0 = o.long ? 22 : 15;
    for (let k = 0; k < panels; k++) {
      const a = Math.round(x0 + k * pw); const b = Math.round(x0 + (k + 1) * pw) - 2;
      const len = len0 + (k % 2);
      g.rect(a, y0, b - a + 1, len, N[1]); g.rect(a, y0, 1, len, N[2]); g.rect(b, y0, 1, len, N[0]); g.rect(a, y0 + len - 1, b - a + 1, 1, N[2]);
    }
    g.rect(x0, y0, x1 - x0 + 1, 2, N[0]);
    const cx = Math.round((x0 + x1) / 2); const cy = y0 + 7;
    if (o.mark === 'mask') mask(g, cx - 2, cy - 3, 'fox');
    else if (o.mark === 'daruma') daruma(g, cx - 2, cy - 3);
    else for (const [dx, dy] of [[0, -2], [2, -1], [1, 2], [-1, 2], [-2, -1]]) g.set(cx + dx, cy + dy, NOREN.white[3]);
    g.rect(x0 - 1, y1 - 1, x1 - x0 + 3, 2, STONE[3]); g.rect(x0 - 1, y1 - 1, x1 - x0 + 3, 1, STONE[4]);
    lights.push({ x: cx, y: y1 - 10, kind: 'door' });
  } else if (kind === 'craft') {
    // An open craft front: the dark inside, the goods on the back wall, a counter or the workbench, a short valance.
    const goods = o.goods;
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, '#2a1a12');
    g.rect(x0, y0 + 6, x1 - x0 + 1, y1 - y0 - 14, '#3a2418');
    for (let x = x0 + 3; x < x1; x += 6) g.rect(x, y0 + 6, 1, y1 - y0 - 14, '#2e1c12');
    const span0 = x1 - x0;
    if (goods === 'masks') {
      for (let row = 0; row < 2; row++) for (let k = 0; k * 7 + 3 < span0 - 3; k++) mask(g, x0 + 2 + k * 7 + row * 3, y0 + 8 + row * 9, MASK_KINDS[(k + row * 3 + seed) % MASK_KINDS.length]);
    } else if (goods === 'dolls') {
      for (let row = 0; row < 2; row++) {
        const sy = y0 + 15 + row * 9;
        g.rect(x0 + 1, sy, x1 - x0 - 1, 1, WOOD[3]); g.rect(x0 + 1, sy + 1, x1 - x0 - 1, 1, TIMBER[1]);
        for (let k = 0; k * 6 + 6 < span0; k++) { if ((k + row) % 3 === 2) kokeshi(g, x0 + 2 + k * 6, sy - 6, [NOREN.pink, NOREN.sky, NOREN.green][k % 3]); else daruma(g, x0 + 2 + k * 6, sy - 6, (k + row) % 4 === 3 ? ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'] : VERM, (k + seed) % 3 === 0 ? 2 : 1); }
      }
    } else if (goods === 'fans') {
      const cols = [[VERM[2], PLASTER[4]], [NOREN.indigo[2], NOREN.sky[3]], [PETAL[0], PETAL[3]], [GOLD[2], VERM[1]], [NOREN.green[2], PLASTER[3]]];
      for (let k = 0; k * 11 + 10 < span0; k++) { const c = cols[(k + seed) % 5]; fan(g, x0 + 7 + k * 11, y0 + 16, 5, c[0], c[1]); }
      for (let k = 0; k * 5 + 4 < span0; k++) { const x = x0 + 3 + k * 5; g.set(x, y0 + 21, [PETAL[1], GOLD[3], VERM[3], PLASTER[4]][k % 4]); g.set(x + 1, y0 + 22, LEAF[2]); g.rect(x, y0 + 23, 3, 2, '#5a3a2a'); }
    } else if (goods === 'lanterns') {
      for (let k = 0; k * 7 + 4 < span0; k++) { const lx = x0 + 4 + k * 7; const lit = (k + seed) % 3 !== 1; chochin(g, lx, y0 + 6, k % 2 ? 'white' : 'red', { h: 6, w: 5, cord: 1 + (k % 2) * 2 }); if (lit && k % 2 === 0) lights.push({ x: lx, y: y0 + 11, kind: 'lantern' }); }
      for (let k = 0; k < 3; k++) { const px = x0 + 4 + k * 9; g.rect(px, y0 + 22, 2, 2, [VERM[2], NOREN.indigo[2], GOLD[2]][k]); g.set(px, y0 + 21, PLASTER[4]); }
    } else if (goods === 'carver') {
      // Blank faces on the shelf, blocks of wood, tools hung up.
      g.rect(x0 + 1, y0 + 15, x1 - x0 - 1, 1, WOOD[3]); g.rect(x0 + 1, y0 + 16, x1 - x0 - 1, 1, TIMBER[1]);
      for (let k = 0; k * 7 + 6 < span0; k++) mask(g, x0 + 2 + k * 7, y0 + 8, k % 3 === 2 ? 'fox' : 'blank');
      for (let k = 0; k < 5; k++) { const tx = x0 + 3 + k * 3; g.rect(tx, y0 + 18, 1, 5, IRON[3]); g.set(tx, y0 + 18, WOOD[2]); }
      for (let k = 0; k < 3; k++) { const bx2 = x1 - 14 + k * 5; g.rect(bx2, y0 + 20, 4, 5 - (k % 2), WOOD[3]); g.rect(bx2, y0 + 20, 4, 1, WOOD[4]); }
    } else if (goods === 'soap') {
      for (let row = 0; row < 2; row++) {
        const sy = y0 + 14 + row * 9;
        g.rect(x0 + 1, sy, x1 - x0 - 1, 1, WOOD[3]); g.rect(x0 + 1, sy + 1, x1 - x0 - 1, 1, TIMBER[1]);
        for (let k = 0; k * 5 + 4 < span0; k++) {
          const x = x0 + 2 + k * 5;
          if (row === 0) { g.rect(x, sy - 4, 4, 4, [PLASTER[4], '#f8e8a0', '#c8e0f0', PETAL[2]][(k + seed) % 4]); g.rect(x, sy - 4, 4, 1, WOOD[4]); }
          else if (k % 2) { g.rect(x, sy - 5, 4, 5, '#e8c440'); g.rect(x, sy - 5, 4, 1, '#f8e070'); g.set(x + 1, sy - 3, VERM[2]); } else { g.rect(x, sy - 5, 4, 5, WOOD[2]); g.rect(x, sy - 5, 4, 1, WOOD[4]); g.rect(x, sy - 3, 4, 1, IRON[2]); }
        }
      }
    }
    // The counter / workbench.
    if (goods !== 'carver') {
      const cTop = y1 - 9;
      g.rect(x0 - 1, cTop, x1 - x0 + 3, 2, WOOD[3]); g.rect(x0 - 1, cTop, x1 - x0 + 3, 1, WOOD[4]);
      g.rect(x0, cTop + 2, x1 - x0 + 1, y1 - cTop - 1, TIMBER[3]);
      for (let x = x0 + 2; x < x1; x += 4) g.rect(x, cTop + 2, 1, y1 - cTop - 2, TIMBER[2]);
      for (let x = x0 + 2; x <= x1 - 5; x += 6) {
        if (goods === 'masks') mask(g, x, cTop - 6, MASK_KINDS[(x + seed) % MASK_KINDS.length]);
        else if (goods === 'dolls') daruma(g, x, cTop - 6, VERM, 0);
        else if (goods === 'fans') { g.rect(x, cTop - 2, 5, 2, [VERM[2], NOREN.indigo[2], PETAL[1]][x % 3]); g.rect(x, cTop - 2, 5, 1, PLASTER[4]); }
        else if (goods === 'soap') { g.rect(x, cTop - 2, 4, 2, PLASTER[4]); g.set(x + 1, cTop - 2, NOREN.sky[2]); }
        else if (goods === 'lanterns') { g.rect(x, cTop - 3, 4, 3, PLASTER[3]); g.set(x + 1, cTop - 2, VERM[2]); }
      }
    } else {
      // A low workbench, a half-carved face on it, the floor deep in shavings.
      g.rect(x0 + 3, y1 - 8, 18, 2, WOOD[3]); g.rect(x0 + 3, y1 - 8, 18, 1, WOOD[4]); g.rect(x0 + 4, y1 - 6, 2, 6, WOOD[1]); g.rect(x0 + 18, y1 - 6, 2, 6, WOOD[1]);
      mask(g, x0 + 9, y1 - 14, 'blank'); g.set(x0 + 14, y1 - 10, IRON[4]); g.rect(x0 + 15, y1 - 10, 3, 1, WOOD[1]);
      for (let x = x0; x <= x1; x++) if (r(seed + x * 7) < 0.55) g.set(x, y1 - (r(seed + x) < 0.5 ? 0 : 1), r(seed + x * 3) < 0.5 ? '#e8d0a0' : '#d4b480');
    }
    // Valance.
    for (let x = x0; x <= x1; x++) { const k = (x - x0) % 5; g.rect(x, y0, 1, 6 - (k === 4 ? 1 : 0), k === 0 ? N[2] : k === 4 ? N[0] : N[1]); }
    lights.push({ x: Math.round((x0 + x1) / 2), y: y0 + 14, kind: 'shop' });
  }
  return lights;
}

// A sign on the lower roof: a dark frame, a cream face, a picture (no words).
function signBoard(g, cx, y, icon, big = false) {
  const w = big ? 26 : 22; const h = big ? 13 : 10; const x = cx - Math.floor(w / 2);
  g.rect(x, y, w, h, TIMBER[1]); g.rect(x + 1, y + 1, w - 2, h - 2, PLASTER[3]); g.rect(x + 1, y + 1, w - 2, 1, PLASTER[4]);
  g.rect(x + 3, y + h, 1, 2, TIMBER[1]); g.rect(x + w - 4, y + h, 1, 2, TIMBER[1]);
  const m = y + Math.floor(h / 2);
  if (icon === 'mask') { mask(g, cx - 7, m - 3, 'fox'); mask(g, cx + 2, m - 3, 'oni'); }
  else if (icon === 'daruma') { daruma(g, cx - 7, m - 3, VERM, 2); daruma(g, cx + 2, m - 3, VERM, 1); }
  else if (icon === 'fan') fan(g, cx, m + 3, 5, VERM[2], PLASTER[4]);
  else if (icon === 'lantern') { g.rect(cx - 2, m - 3, 5, 6, CH.red[2]); g.rect(cx - 1, m - 4, 3, 1, TIMBER[0]); g.rect(cx - 1, m + 3, 3, 1, TIMBER[0]); g.rect(cx, m - 2, 1, 4, CH.red[4]); }
  else if (icon === 'bucket') { g.rect(cx - 3, m - 2, 7, 5, '#e8c440'); g.rect(cx - 3, m - 2, 7, 1, '#f8e070'); g.set(cx, m, VERM[2]); }
  else g.oval(cx, m, 2, 2, VERM[2]);
}

// A building. o: w, storeys, roof, upper, bays, sign, signX, bigSign, lanterns, hung (masks on the posts), pines, seed.
function building(o) {
  const W = o.w * 16;
  const two = o.storeys !== 1;
  const H = two ? 96 : 72;
  const g = new Grid(W, H);
  const R = ROOFS[o.roof ?? 'grey'];
  const lights = [];
  const groundTop = two ? 56 : 32;
  const y1 = H - 5;
  g.rect(0, H - 4, W, 4, STONE[2]);
  for (let x = 0; x < W; x += 7 + (x % 3)) g.rect(x, H - 4, 1, 4, STONE[0]);
  g.rect(0, H - 4, W, 1, STONE[3]);
  g.rect(0, groundTop - 2, W, 2, TIMBER[3]); g.rect(0, groundTop - 2, W, 1, TIMBER[4]);
  let bx = 0;
  for (const [kind, span, bo] of o.bays) { lights.push(...bay(g, kind, bx, span, groundTop, y1, { seed: (o.seed ?? 1) + bx, ...(bo ?? {}) })); bx += span * 16; }
  for (let x = 0; x <= W; x += 16) { const px = Math.min(W - 2, Math.max(0, x - 1)); g.rect(px, groundTop - 2, 2, y1 - groundTop + 3, TIMBER[2]); g.rect(px, groundTop - 2, 1, y1 - groundTop + 3, TIMBER[3]); }
  g.rect(0, groundTop - 2, 2, y1 - groundTop + 3, TIMBER[1]); g.rect(W - 2, groundTop - 2, 2, y1 - groundTop + 3, TIMBER[1]);
  if (two) {
    g.rect(0, 22, W, 24, PLASTER[3]);
    for (let y = 24; y < 45; y++) for (let x = 2; x < W - 2; x++) if (r(o.seed * 31 + x * 7 + y * 13) < 0.06) g.set(x, y, PLASTER[2]);
    g.rect(0, 22, 3, 24, TIMBER[2]); g.rect(W - 3, 22, 3, 24, TIMBER[2]); g.rect(0, 22, 1, 24, TIMBER[3]);
    g.rect(0, 22, W, 2, TIMBER[1]); g.rect(3, 24, W - 6, 1, PLASTER[1]);
    const up = o.upper ?? 'mushiko';
    if (up === 'mushiko') { if (W >= 72) { mushiko(g, 9, 29, 22, 8); mushiko(g, W - 31, 29, 22, 8); } else mushiko(g, Math.floor(W / 2) - 13, 29, 26, 8); }
    else if (up === 'lattice') {
      for (const wx of W >= 72 ? [8, W - 30] : [Math.floor(W / 2) - 11]) {
        g.rect(wx, 28, 22, 11, TIMBER[2]); g.rect(wx + 1, 29, 20, 9, PLASTER[2]);
        for (let x = wx + 1; x < wx + 21; x += 4) g.rect(x, 29, 1, 9, TIMBER[3]);
        g.rect(wx + 1, 33, 20, 1, TIMBER[3]);
        g.rect(wx - 1, 39, 24, 3, WOOD[1]); g.rect(wx - 1, 39, 24, 1, WOOD[3]);
        for (let x = wx; x < wx + 22; x += 2) g.set(x, 38, LEAF[1 + (x % 3)]);
        for (let x = wx + 1; x < wx + 22; x += 5) { g.set(x, 37, VERM[3]); g.set(x + 2, 37, PETAL[1]); }
        lights.push({ x: wx + 11, y: 33, kind: 'window' });
      }
    } else if (up === 'maskwall') {
      // The mask-maker's upper floor: the paper doors slid open, masks looking out of every one.
      g.rect(4, 26, W - 8, 18, TIMBER[2]); g.rect(5, 27, W - 10, 16, '#3a2418');
      for (let k = 0; k * 8 + 8 < W - 10; k++) { mask(g, 7 + k * 8, 28, MASK_KINDS[(k + 2) % 8]); mask(g, 10 + k * 8, 35, MASK_KINDS[(k + 5) % 8]); }
      for (let x = 5; x < W - 5; x += 16) g.rect(x, 27, 1, 16, TIMBER[3]);
      g.rect(2, 42, W - 4, 2, WOOD[2]); g.rect(2, 42, W - 4, 1, WOOD[4]);
      lights.push({ x: Math.floor(W / 2), y: 34, kind: 'window' });
    } else {
      g.rect(4, 26, W - 8, 18, TIMBER[2]); g.rect(5, 27, W - 10, 16, PLASTER[2]);
      for (let x = 5; x < W - 5; x += 4) g.rect(x, 27, 1, 16, TIMBER[3]);
      g.rect(5, 27, W - 10, 8, '#c8a868'); for (let y = 27; y < 35; y += 2) g.rect(5, y, W - 10, 1, '#a88848'); g.rect(5, 35, W - 10, 1, '#7a5a30');
      g.rect(2, 36, W - 4, 2, TIMBER[2]); g.rect(2, 36, W - 4, 1, TIMBER[3]); for (let x = 3; x < W - 3; x += 3) g.rect(x, 38, 1, 6, TIMBER[1]); g.rect(2, 43, W - 4, 2, TIMBER[2]);
      lights.push({ x: Math.floor(W / 2), y: 32, kind: 'window' });
    }
    roofFront(g, 0, W - 1, 46, 53, R, { inset: 0, ridge: false, seed: o.seed * 5 });
    g.rect(0, 45, W, 1, PLASTER[1]); g.rect(2, 54, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
    roofFront(g, 1, W - 2, 6, 20, R, { inset: 3, seed: o.seed * 7 });
    g.rect(3, 21, W - 6, 1, TIMBER[0]);
  } else {
    roofFront(g, 1, W - 2, 8, 28, R, { inset: 3, seed: o.seed * 7 });
    g.rect(2, 29, W - 4, 1, TIMBER[0]); g.rect(2, 30, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
  }
  if (o.sign) signBoard(g, o.signX ?? Math.floor(W / 2), two ? (o.bigSign ? 36 : 38) : 18, o.sign, o.bigSign);
  for (const [lx, col] of o.lanterns ?? []) { const p = chochin(g, lx, two ? 55 : 31, col, { h: 7, w: 5, cord: 2 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  // Masks hung outside on the posts, on cords from little nails.
  for (const [hx, n] of o.hung ?? []) {
    for (let k = 0; k < n; k++) { const my = groundTop + 3 + k * 9; g.set(hx + 2, my - 1, TIMBER[0]); mask(g, hx, my, MASK_KINDS[(hx + k * 3) % 8]); }
  }
  for (const px of o.pines ?? []) {
    g.rect(px - 3, H - 8, 7, 5, '#6a4a7a'); g.rect(px - 3, H - 8, 7, 1, '#8a6a9a'); g.rect(px - 2, H - 4, 5, 1, '#4a3058');
    g.oval(px, H - 12, 4, 2, LEAF[1]); g.oval(px - 1, H - 13, 2, 1, LEAF[3]); g.oval(px + 2, H - 15, 3, 1, LEAF[2]); g.set(px, H - 10, BARK[2]);
  }
  outlineLit(g);
  return { rows: done(g), lights, W, H };
}

const B = {};
const LIGHTS = {};
function addBuilding(name, o) { const b = building(o); B[name] = b.rows; LIGHTS[name] = { lights: b.lights, W: b.W, H: b.H }; }
// The mask-maker's: door at column 2, masks in every window and hung down the posts.
addBuilding('chwd_mask_shop_5', { w: 5, roof: 'dark', upper: 'maskwall', bays: [['craft', 2, { goods: 'masks', noren: 'indigo' }], ['door', 1, { noren: 'red', mark: 'mask' }], ['craft', 2, { goods: 'masks', noren: 'indigo', seed: 9 }]], sign: 'mask', bigSign: true, lanterns: [[30, 'red'], [50, 'red']], hung: [[1, 3], [74, 3]], seed: 41 });
// The doll-painter's: door at column 3, daruma on the shelves.
addBuilding('chwd_doll_shop_5', { w: 5, roof: 'brown', upper: 'lattice', bays: [['craft', 3, { goods: 'dolls', noren: 'pink' }], ['door', 1, { noren: 'pink', mark: 'daruma' }], ['koshi', 1]], sign: 'daruma', signX: 24, lanterns: [[46, 'white'], [64, 'white']], seed: 42 });
addBuilding('chwd_carver_4', { w: 4, storeys: 1, roof: 'brown', bays: [['craft', 3, { goods: 'carver', noren: 'ochre' }], ['koshi', 1]], sign: 'mask', signX: 24, seed: 43, pines: [56] });
addBuilding('chwd_fans_4', { w: 4, roof: 'grey', upper: 'lattice', bays: [['koshi', 1], ['craft', 3, { goods: 'fans', noren: 'sky' }]], sign: 'fan', signX: 40, lanterns: [[16, 'white']], seed: 44 });
addBuilding('chwd_lanterns_4', { w: 4, storeys: 1, roof: 'dark', bays: [['craft', 4, { goods: 'lanterns', noren: 'red' }]], sign: 'lantern', signX: 32, seed: 45 });
addBuilding('chwd_soap_5', { w: 5, roof: 'grey', upper: 'balcony', bays: [['koshi', 1], ['craft', 3, { goods: 'soap', noren: 'sky' }], ['koshi', 1]], sign: 'bucket', lanterns: [[16, 'white'], [64, 'white']], seed: 46, pines: [] });

// --- THE BATHHOUSE (8 wide, 7 tall: on the wall row, doors at columns 2 and 5). ---
function sento(f = 0) {
  const W = 128; const H = 112;
  const g = new Grid(W, H);
  const lights = [];
  const R = ROOFS.dark;
  const y1 = H - 5;
  const gTop = 62;
  // Footing, plaster, the long side wings with lattice windows.
  g.rect(0, H - 4, W, 4, STONE[2]); for (let x = 0; x < W; x += 8) g.rect(x, H - 4, 1, 4, STONE[0]); g.rect(0, H - 4, W, 1, STONE[3]);
  g.rect(0, 30, W, gTop - 30, PLASTER[3]);
  for (let y = 32; y < gTop; y++) for (let x = 2; x < W - 2; x++) if (r(700 + x * 7 + y * 13) < 0.05) g.set(x, y, PLASTER[2]);
  g.rect(0, 30, W, 2, TIMBER[1]);
  for (const x of [0, 30, 97, 126]) { g.rect(x, 30, 2, y1 - 29, TIMBER[2]); g.set(x, 30, TIMBER[3]); }
  mushiko(g, 6, 40, 20, 8); mushiko(g, 102, 40, 20, 8);
  // The ground storey under the wings: lattice (koshi) both sides.
  g.rect(0, gTop - 2, W, 2, TIMBER[3]); g.rect(0, gTop - 2, W, 1, TIMBER[4]);
  for (const [a, b] of [[2, 29], [99, 125]]) {
    g.rect(a, gTop, b - a + 1, y1 - gTop + 1, '#3a2418');
    for (let x = a; x <= b; x++) g.rect(x, gTop + 1, 1, y1 - gTop - 8, x % 2 ? TIMBER[3] : '#5a3a26');
    g.rect(a, gTop + 4, b - a + 1, 1, TIMBER[2]); g.rect(a, y1 - 7, b - a + 1, 1, TIMBER[4]); g.rect(a, y1 - 6, b - a + 1, 7, TIMBER[2]);
    for (let x = a + 3; x < b; x += 5) g.rect(x, y1 - 6, 1, 7, TIMBER[1]);
  }
  // The middle: the entrance hall under its own curved gable (karahafu), cedar posts, two doorways.
  g.rect(31, 44, 66, y1 - 43, CEDAR[2]);
  for (const x of [31, 62, 65, 95]) { g.rect(x, 44, 2, y1 - 43, CEDAR[1]); g.set(x, 44, CEDAR[4]); }
  const door = (x0, N, col) => {
    const x1 = x0 + 25;
    g.rect(x0, gTop - 4, x1 - x0 + 1, y1 - gTop + 5, DARK);
    g.rect(x0, y1 - 8, x1 - x0 + 1, 8, '#2e2018'); g.rect(x0 + 3, y1 - 12, 4, 4, '#4a3426'); g.rect(x1 - 7, y1 - 11, 3, 3, '#4a3426');
    // The big noren: three long panels nearly to the step, the hot-spring mark across them.
    const len = 30;
    for (let k = 0; k < 3; k++) {
      const a = x0 + k * 9; const b = a + 7 + (k === 2 ? 1 : 0);
      const sway = f && k === 1 ? 1 : 0;
      g.rect(a, gTop - 4, b - a + 1, len - 2, N[1]); g.rect(a, gTop - 4, 1, len - 2, N[2]); g.rect(b, gTop - 4, 1, len - 2, N[0]);
      g.rect(a + sway, gTop - 6 + len, b - a + 1, 2, N[1]); g.rect(a, gTop - 4 + len - 1, b - a + 1, 1, N[2]);
    }
    g.rect(x0, gTop - 4, x1 - x0 + 1, 3, N[0]);
    const cx = x0 + 13; const cy = gTop + 12;
    g.oval(cx, cy + 3, 6, 2, NOREN.white[3]); g.oval(cx, cy + 3, 4, 1, N[1]);
    for (const dx of [-3, 0, 3]) for (let k = 0; k < 6; k++) g.set(cx + dx + ((k + (dx === 0 ? 1 : 0)) % 2 ? 1 : 0), cy - 4 + k, NOREN.white[3]);
    g.rect(x0 - 2, y1 - 1, x1 - x0 + 5, 2, STONE[3]); g.rect(x0 - 2, y1 - 1, x1 - x0 + 5, 1, STONE[4]);
    lights.push({ x: cx, y: y1 - 12, kind: 'door' });
    void col;
  };
  door(34, NOREN.indigo, 'blue');
  door(68, NOREN.red, 'red');
  // Between the doors: a shoe-locker board and the hot-spring sign.
  g.rect(60, 64, 8, y1 - 63, CEDAR[3]); for (let y = 66; y < y1 - 2; y += 5) g.rect(61, y, 6, 1, CEDAR[1]);
  // The karahafu: a gable whose eave sweeps up in the middle in a wave, gold-tipped.
  for (let x = 24; x <= 104; x++) {
    const t = (x - 64) / 40;
    const lift = Math.round(Math.cos(t * Math.PI) * 6 + 6 - Math.abs(t) ** 4 * 2);
    const yEave = 54 - lift;
    for (let y = yEave - 10 - Math.round((1 - Math.abs(t)) * 14); y <= yEave; y++) {
      const k = (x - 24) % 4;
      let c = k === 0 ? R.trough : k === 2 ? R.hi : R.conv;
      if ((yEave - y) % 5 === 4 && k !== 2) c = R.course;
      if (y === yEave) c = k === 1 || k === 2 ? R.end : R.trough;
      g.set(x, y, c);
    }
    g.set(x, yEave + 1, CEDAR[3]); g.set(x, yEave + 2, CEDAR[1]);
  }
  // The gable's face: a cream board with a white swirl of steam and a gold edge.
  g.poly([[48, 44], [64, 30], [80, 44]], CEDAR[2]); g.poly([[52, 43], [64, 33], [76, 43]], PLASTER[3]);
  g.line(48, 44, 64, 30, GOLD[2]); g.line(80, 44, 64, 30, GOLD[1]);
  for (const dx of [-4, 0, 4]) for (let k = 0; k < 5; k++) g.set(64 + dx + (k % 2), 36 + k, VERM[2]);
  g.oval(64, 42, 5, 1, VERM[1]);
  // The main roof behind, big and dark, and its ridge.
  roofFront(g, 0, W - 1, 10, 28, R, { inset: 4, seed: 707 });
  g.rect(2, 29, W - 4, 1, TIMBER[0]);
  // Lanterns at the doors, hung from the gable's eave.
  for (const [lx, col] of [[30, 'white'], [98, 'white'], [64, 'red']]) { const p = chochin(g, lx, 54, col, { h: 8, w: 6, cord: 2 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  petalsOn(g, 0, W - 1, 6, 52, 711, 0.02);
  // Steam curling out under the curtains.
  for (const x0 of [36, 70]) for (let k = 0; k < 4; k++) g.set(x0 + 4 + k * 6 + ((k + f) % 2), y1 - 3 - ((k + f) % 3), STEAM[(k + f) % 3]);
  outlineSolid(g);
  return { rows: done(g), lights, W, H };
}
const SENTO = sento(0);

// --- The boiler shed and its chimney (3 wide, 7 tall; four frames of smoke). ---
function boiler(f = 0) {
  const W = 48; const H = 112;
  const g = new Grid(W, H);
  // The chimney: brick-red, banded, standing behind the shed's right half.
  const cx0 = 26; const cw = 10;
  for (let y = 8; y < H - 30; y++) {
    const ins = Math.floor((y - 8) / 40);
    for (let x = cx0 - ins; x < cx0 + cw + ins; x++) g.set(x, y, (x === cx0 - ins) ? '#c8644a' : (x === cx0 + cw + ins - 1) ? '#6a2a1e' : ((y + (Math.floor(x / 3) % 2) * 2) % 4 === 0 ? '#8a3a2a' : '#a84a34'));
  }
  g.rect(cx0 - 1, 6, cw + 2, 3, IRON[1]); g.rect(cx0 - 1, 6, cw + 2, 1, IRON[3]);
  for (const y of [24, 48, 70]) { g.rect(cx0 - 1, y, cw + 2 + Math.floor((y - 8) / 40) * 2, 2, IRON[2]); g.rect(cx0 - 1, y, cw + 2, 1, IRON[3]); }
  // An iron ladder up its side.
  for (let y = 12; y < H - 30; y += 3) g.rect(cx0 + cw + 1, y, 3, 1, IRON[2]);
  g.rect(cx0 + cw + 1, 12, 1, H - 42, IRON[2]); g.rect(cx0 + cw + 3, 12, 1, H - 42, IRON[1]);
  // Smoke out of the top, drifting off left.
  const puffs = [[0, 0, 4], [-5, -3, 3], [-10, -4, 3], [-15, -6, 2]];
  for (const [k, [dx, dy, rr]] of puffs.entries()) {
    const sx = cx0 + 5 + dx - f * 2; const sy = 3 + dy + (k === 0 ? 2 : 0);
    if (k === 0 && f % 2) continue;
    g.oval(sx, Math.max(1, sy + 1), rr, Math.max(1, rr - 1), STEAM[Math.min(2, k)]);
  }
  // The shed: plank walls, a lean-to roof, the stoke-hole glowing.
  const sTop = H - 36;
  g.rect(1, sTop + 8, W - 2, H - sTop - 12, CEDAR[1]);
  for (let x = 2; x < W - 2; x += 4) g.rect(x, sTop + 8, 1, H - sTop - 12, CEDAR[0]);
  for (let x = 4; x < W - 2; x += 4) g.set(x, sTop + 10, CEDAR[3]);
  // A lean-to roof of brown tile, rising towards the chimney.
  for (let x = 0; x < W; x++) {
    const top = sTop + 4 - Math.round((x / (W - 1)) * 5);
    for (let y = top; y <= sTop + 9; y++) {
      const k = x % 4;
      let c = k === 0 ? ROOFS.brown.trough : k === 2 ? ROOFS.brown.hi : ROOFS.brown.conv;
      if ((sTop + 9 - y) % 4 === 3 && k !== 2) c = ROOFS.brown.course;
      if (y === sTop + 9) c = k === 1 || k === 2 ? ROOFS.brown.end : ROOFS.brown.trough;
      if (y === top) c = ROOFS.brown.ridgeHi;
      g.set(x, y, c);
    }
  }
  petalsOn(g, 0, W - 1, sTop - 2, sTop + 8, 733, 0.05);
  // The stoke-hole: a brick arch, the fire breathing, the glow on the floor.
  const hx = 8; const hy = H - 22;
  g.rect(hx - 2, hy - 3, 18, 19, '#8a3a2a'); g.rect(hx - 2, hy - 3, 18, 1, '#c8644a');
  g.rect(hx, hy, 14, 14, '#2a140c'); g.rect(hx + 1, hy - 1, 12, 1, '#2a140c');
  const fl = [FIRE[f % 2], FIRE[1 + (f % 2)], FIRE[2 + ((f + 1) % 2)], FIRE[3 + (f % 2)]];
  g.oval(hx + 7, hy + 10, 5, 3, fl[0]); g.oval(hx + 7, hy + 10, 4, 2, fl[1]); g.rect(hx + 4, hy + 9, 6, 2, fl[2]);
  for (let k = 0; k < 4; k++) g.set(hx + 3 + k * 3, hy + 7 - ((k + f) % 3), fl[3]);
  g.rect(hx - 1, H - 6, 16, 2, '#7a4422');
  // Logs stacked against the shed's right.
  for (let k = 0; k < 3; k++) for (let j = 0; j < 2 - (k === 2 ? 1 : 0); j++) { const lx = 30 + j * 7 + (k % 2) * 3; const ly = H - 9 - k * 5; g.oval(lx, ly, 3, 2, WOOD[2]); g.oval(lx, ly, 1, 1, WOOD[4]); g.set(lx, ly, WOOD[1]); }
  g.rect(0, H - 4, W, 4, STONE[2]); g.rect(0, H - 4, W, 1, STONE[3]);
  outlineSolid(g);
  return done(g);
}

// --- A roofed lane gate, stood open (2 wide): the way out up the lane beyond. ---
function laneGate() {
  const W = 32; const H = 58;
  const g = new Grid(W, H);
  // Through the gate: the lane going on, a warm lantern, a cherry's pink.
  g.rect(5, 18, 22, H - 20, '#c6a072');
  for (let y = 18; y < H - 2; y++) { const half = 3 + Math.round((y - 18) * 0.22); for (let x = 16 - half; x <= 15 + half; x++) g.set(x, y, y < 30 ? '#d4b083' : '#dcbb8c'); }
  g.rect(5, 18, 22, 6, '#e896ba'); for (let x = 5; x < 27; x++) if (r(800 + x) < 0.5) g.set(x, 24, '#d47ca2');
  g.rect(5, 18, 22, 2, '#f4b2cc');
  g.rect(7, 25, 5, 10, '#7a5a8a'); g.rect(21, 26, 5, 9, '#6a4a7a'); g.rect(20, 26, 1, 9, '#4a3058');
  g.rect(22, 28, 2, 3, '#fff0c8'); g.set(22, 27, TIMBER[1]);
  for (let k = 0; k < 6; k++) g.set(8 + Math.floor(r(810 + k) * 16), 34 + Math.floor(r(820 + k) * 18), PETAL[k % 3]);
  // The posts, the cross-beam, the doors swung open against the posts.
  for (const x of [2, 27]) { g.rect(x, 12, 3, H - 14, CEDAR[2]); g.rect(x, 12, 1, H - 14, CEDAR[4]); g.rect(x + 2, 12, 1, H - 14, CEDAR[0]); }
  g.rect(0, 16, W, 3, CEDAR[1]); g.rect(0, 16, W, 1, CEDAR[3]);
  for (const [x, d] of [[5, 1], [24, -1]]) { g.rect(x, 20, 3, H - 23, CEDAR[1]); for (let y = 22; y < H - 4; y += 4) g.set(x + (d > 0 ? 1 : 1), y, CEDAR[3]); g.set(x + (d > 0 ? 2 : 0), 38, IRON[3]); }
  // The little tiled roof.
  for (let y = 4; y <= 13; y++) { const ins = Math.round((13 - y) * 0.5); for (let x = ins; x < W - ins; x++) { const k = x % 4; let c = k === 0 ? ROOFS.grey.trough : k === 2 ? ROOFS.grey.hi : ROOFS.grey.conv; if (y === 13) c = k === 1 || k === 2 ? ROOFS.grey.end : ROOFS.grey.trough; g.set(x, y, c); } }
  g.rect(4, 1, W - 8, 3, ROOFS.grey.ridge); g.rect(4, 1, W - 8, 1, ROOFS.grey.ridgeHi); g.set(3, 0, ROOFS.grey.ridgeHi); g.set(W - 4, 0, ROOFS.grey.ridgeHi);
  petalsOn(g, 0, W - 1, 1, 12, 830, 0.06);
  // A red lantern hung under the beam, and the stone sill.
  chochin(g, 16, 19, 'red', { h: 5, w: 5, cord: 1 });
  g.rect(1, H - 3, W - 2, 3, STONE[3]); g.rect(1, H - 3, W - 2, 1, STONE[4]);
  outlineLit(g);
  return done(g);
}

// --- Mask racks: a wooden frame, masks hung on strings from the bar (2 wide; two frames as they turn). ---
function maskRack(f = 0, empty = false) {
  const W = 32; const H = 40;
  const g = new Grid(W, H);
  for (const x of [2, 28]) { g.rect(x, 6, 2, H - 7, WOOD[2]); g.rect(x, 6, 1, H - 7, WOOD[4]); g.rect(x - 1, H - 2, 4, 2, WOOD[1]); }
  g.rect(0, 5, W, 2, WOOD[1]); g.rect(0, 5, W, 1, WOOD[3]); g.set(0, 4, WOOD[3]); g.set(W - 1, 4, WOOD[3]);
  g.rect(2, 22, 28, 1, WOOD[1]);
  for (let k = 0; k < 4; k++) {
    const x = 6 + k * 6; const len = 3 + (k % 2) * 4 + (empty ? (f + k) % 2 : 0);
    g.rect(x + 2, 7, 1, len, '#e8dcc0');
    if (!empty) { const kind = MASK_KINDS[(k * 3 + 1) % 8]; if ((k + f) % 3 === 2) { g.rect(x + 2, 7 + len, 2, 6, '#e8dcc0'); g.set(x + 3, 8 + len, PLASTER[0]); } else mask(g, x + (f && k % 2 ? 1 : 0), 7 + len, kind); }
    else g.set(x + 2, 7 + len, '#c8b890');
  }
  for (let k = 0; k < 3; k++) {
    const x = 8 + k * 7; const len = 2 + (k % 2) * 2;
    g.rect(x + 2, 23, 1, len, '#e8dcc0');
    if (!empty) mask(g, x + (f && k === 1 ? 1 : 0), 23 + len, MASK_KINDS[(k * 5 + 2) % 8]);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Dolls drying on a stepped stand (2 wide). ---
function dollShelf() {
  const W = 32; const H = 30;
  const g = new Grid(W, H);
  for (let s = 0; s < 3; s++) {
    const y = 12 + s * 6; const a = 2 + (2 - s) * 2; const b = W - 3 - (2 - s) * 2;
    g.rect(a, y, b - a + 1, 2, WOOD[3]); g.rect(a, y, b - a + 1, 1, WOOD[4]); g.rect(a, y + 2, b - a + 1, 4, VERM[1]); g.rect(a, y + 2, b - a + 1, 1, VERM[0]);
    for (let x = a + 1; x + 5 <= b; x += 6) { if ((x + s) % 4 === 1) kokeshi(g, x + 1, y - 6, [NOREN.pink, NOREN.sky, NOREN.green][(x + s) % 3]); else daruma(g, x, y - 6, (x + s) % 5 === 0 ? ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'] : VERM, (x + s * 2) % 3 === 0 ? 0 : 1); }
  }
  g.rect(2, H - 2, 2, 2, WOOD[1]); g.rect(W - 4, H - 2, 2, 2, WOOD[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A crate of blank masks in straw (1 wide). ---
function maskCrate() {
  const g = new Grid(16, 18);
  g.rect(1, 7, 14, 10, WOOD[2]); g.rect(1, 7, 14, 1, WOOD[4]); g.rect(1, 11, 14, 1, WOOD[1]); g.rect(1, 16, 14, 1, WOOD[0]);
  g.rect(1, 7, 1, 10, WOOD[3]); g.rect(14, 7, 1, 10, WOOD[0]);
  for (let x = 2; x < 14; x++) g.set(x, 6, r(850 + x) < 0.6 ? '#e8d08a' : '#c8a860');
  mask(g, 2, 1, 'blank'); mask(g, 8, 2, 'blank'); g.set(7, 5, '#e8d08a');
  g.rect(5, 13, 6, 2, PLASTER[3]); g.set(6, 13, VERM[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A cat sat up on a step in a fox mask (1 wide; two frames: its tail). ---
function catMask(f = 0) {
  const g = new Grid(16, 22);
  g.rect(1, 18, 14, 4, STONE[3]); g.rect(1, 18, 14, 1, STONE[4]);
  const FUR = ['#3a3236', '#54484e', '#6e6268'];
  g.oval(8, 13, 4, 5, FUR[1]); g.oval(7, 12, 2, 3, FUR[2]); g.rect(6, 17, 5, 1, FUR[0]);
  g.oval(8, 6, 3, 3, FUR[1]); g.set(5, 3, FUR[1]); g.set(11, 3, FUR[1]);
  mask(g, 6, 4, 'fox'); g.set(8, 9, '#e8dcc0');
  if (f) { g.line(12, 16, 14, 12, FUR[1]); g.set(14, 11, FUR[2]); } else { g.line(12, 17, 15, 16, FUR[1]); g.set(15, 15, FUR[2]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function shavings() {
  const g = new Grid(16, 10);
  for (let k = 0; k < 14; k++) { const x = 1 + Math.floor(r(860 + k) * 13); const y = 2 + Math.floor(r(870 + k) * 6); g.rect(x, y, 2, 1, k % 3 ? '#e8d0a0' : '#c8a870'); g.set(x + 1, y - 1, '#f6e4c0'); }
  return done(g);
}

// --- Washing on a bamboo pole held on brackets in a house's wall (2 wide, decor on the wall row). ---
function washing() {
  const W = 32; const H = 30;
  const g = new Grid(W, H);
  for (const x of [1, 29]) { g.rect(x, 2, 2, 6, TIMBER[2]); g.set(x, 2, TIMBER[4]); g.rect(x, 7, 2, 1, IRON[2]); }
  g.rect(0, 4, W, 2, BAMBOO[2]); g.rect(0, 4, W, 1, BAMBOO[4]); for (let x = 4; x < W; x += 7) g.set(x, 5, BAMBOO[0]);
  // A yukata on its sleeves, two towels, three little masks pegged by their strings.
  g.rect(4, 6, 12, 3, NOREN.indigo[2]); g.rect(6, 9, 8, 13, NOREN.indigo[1]); for (let y = 8; y < 22; y += 3) for (let x = 6; x < 14; x += 3) g.set(x + (y % 2), y, NOREN.white[3]);
  g.rect(9, 9, 2, 13, NOREN.indigo[2]); g.rect(4, 9, 2, 5, NOREN.indigo[1]); g.rect(14, 9, 2, 5, NOREN.indigo[1]);
  g.rect(17, 6, 4, 11, PLASTER[4]); g.rect(17, 8, 4, 1, VERM[2]); g.rect(17, 14, 4, 1, VERM[2]);
  g.rect(22, 6, 4, 9, NOREN.sky[3]); g.rect(22, 9, 4, 1, NOREN.sky[1]);
  g.set(27, 6, '#e8dcc0'); mask(g, 25, 16, 'fox'); g.rect(27, 6, 1, 10, '#e8dcc0');
  outlineLit(g);
  return done(g);
}

// --- A wooden wash tub (1 wide), a mask floating face up in it. ---
function washTub() {
  const g = new Grid(16, 16);
  g.rect(1, 6, 14, 9, WOOD[2]); g.rect(1, 6, 1, 9, WOOD[4]); for (let x = 4; x < 14; x += 3) g.rect(x, 7, 1, 8, WOOD[1]);
  g.rect(1, 8, 14, 1, IRON[2]); g.rect(1, 13, 14, 1, IRON[2]);
  g.oval(8, 6, 7, 2, WOOD[3]); g.oval(8, 6, 6, 1, WATER[2]); g.set(5, 5, WATER[4]);
  g.rect(7, 5, 3, 2, PLASTER[4]); g.set(7, 5, VERM[2]); g.set(9, 5, VERM[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A stone water basin with a bamboo spout and a dipper (1 wide). ---
function tsukubai() {
  const g = new Grid(16, 22);
  g.oval(8, 17, 7, 4, STONE[2]); g.oval(7, 16, 5, 2, STONE[3]); g.oval(8, 15, 4, 1, WATER[1]); g.set(6, 15, WATER[3]);
  g.rect(1, 19, 14, 3, STONE[1]); g.set(3, 18, MOSS[1]); g.set(12, 19, MOSS[0]); g.set(4, 20, MOSS[2]);
  g.rect(12, 5, 2, 12, BAMBOO[2]); g.set(12, 5, BAMBOO[4]); g.rect(6, 7, 7, 2, BAMBOO[2]); g.rect(6, 7, 7, 1, BAMBOO[4]); g.set(6, 9, WATER[3]);
  g.line(3, 14, 8, 12, WOOD[3]); g.rect(2, 13, 2, 2, WOOD[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The mask-maker's lending table (2 wide): plain paper masks in stacks, a brush and ink. ---
function lendStall() {
  const W = 32; const H = 26;
  const g = new Grid(W, H);
  g.rect(1, 14, 30, 3, WOOD[3]); g.rect(1, 14, 30, 1, WOOD[4]);
  g.rect(2, 17, 28, 7, NOREN.indigo[1]); g.rect(2, 17, 28, 1, NOREN.indigo[3]); for (let x = 4; x < 30; x += 6) g.rect(x, 18, 1, 6, NOREN.indigo[0]);
  g.rect(13, 19, 6, 4, PLASTER[3]); mask(g, 13, 18, 'blank');
  for (let k = 0; k < 3; k++) { mask(g, 3 + k * 6, 8 - (k % 2), 'blank'); g.rect(3 + k * 6, 13, 5, 1, PLASTER[1]); }
  mask(g, 21, 8, 'blank'); g.set(22, 11, DARK); g.set(23, 12, DARK); g.set(24, 11, DARK);
  g.rect(27, 11, 3, 3, '#1e1a1a'); g.set(28, 11, '#3a3a4a'); g.line(26, 12, 28, 6, WOOD[2]); g.set(28, 5, DARK);
  g.rect(2, 2, 1, 12, WOOD[2]); g.rect(1, 1, 6, 4, PLASTER[3]); g.rect(2, 2, 4, 1, VERM[2]); g.rect(2, 4, 3, 1, TIMBER[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The doll-painter's low table (2 wide): festival figures half painted, pots, brushes. ---
function paintTable() {
  const W = 32; const H = 22;
  const g = new Grid(W, H);
  g.rect(1, 12, 30, 3, WOOD[2]); g.rect(1, 12, 30, 1, WOOD[4]); for (const x of [3, 27]) g.rect(x, 15, 2, 6, WOOD[1]);
  daruma(g, 3, 6, VERM, 0); daruma(g, 9, 6, VERM, 1); kokeshi(g, 15, 6, NOREN.pink);
  g.rect(20, 8, 3, 4, '#fffaf0'); g.rect(20, 8, 3, 1, VERM[2]);
  for (const [x, c] of [[24, VERM[2]], [27, GOLD[2]], [30, DARK]]) { g.rect(x - 1, 9, 3, 3, PLASTER[3]); g.set(x, 9, c); }
  g.line(22, 11, 26, 5, WOOD[3]); g.set(26, 4, DARK);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

function ropeCoil() {
  const g = new Grid(16, 12);
  g.oval(8, 7, 6, 3, '#a88848'); g.oval(8, 7, 4, 2, '#c8a868'); g.oval(8, 7, 2, 1, '#a88848'); g.set(8, 7, '#7a5a30');
  for (let k = 0; k < 6; k++) g.set(3 + k * 2, 5 + (k % 2), '#e0c888');
  g.line(13, 6, 15, 1, '#a88848');
  outlineLit(g);
  return done(g);
}

// --- The doll-painter's yard: the gate (cat flap), the key post, the soft earth, the crock, the plum tree. ---
function yardGate(open = false) {
  const g = new Grid(16, 34);
  for (const x of [0, 14]) { g.rect(x, 6, 2, 28, CEDAR[2]); g.set(x, 6, CEDAR[4]); }
  g.rect(0, 2, 16, 3, ROOFS.brown.conv); g.rect(0, 2, 16, 1, ROOFS.brown.hi); g.rect(0, 4, 16, 1, ROOFS.brown.trough); g.set(7, 1, ROOFS.brown.ridge); g.rect(5, 1, 6, 1, ROOFS.brown.ridge);
  if (!open) {
    g.rect(2, 8, 12, 25, CEDAR[1]); for (let x = 3; x < 14; x += 3) g.rect(x, 8, 1, 25, CEDAR[0]); g.rect(2, 12, 12, 1, CEDAR[3]); g.rect(2, 26, 12, 1, CEDAR[3]);
    // The card pinned on, and the cat flap worn shiny.
    g.rect(5, 15, 6, 6, PLASTER[3]); g.rect(6, 17, 4, 1, TIMBER[1]); g.rect(6, 19, 3, 1, TIMBER[1]); g.set(8, 14, IRON[3]);
    g.rect(5, 28, 6, 5, '#2a1a12'); g.rect(5, 28, 6, 1, CEDAR[4]); g.rect(5, 28, 1, 5, CEDAR[4]); g.rect(10, 28, 1, 5, CEDAR[4]);
  } else {
    // Swung back: a thin edge of the door, the yard's grass through the gap.
    g.rect(2, 8, 12, 25, '#5e8a44'); for (let x = 2; x < 14; x++) if (r(880 + x) < 0.5) g.set(x, 8 + Math.floor(r(890 + x) * 20), '#7aa856');
    g.set(5, 20, PETAL[1]); g.set(10, 24, PETAL[2]);
    g.rect(2, 8, 3, 25, CEDAR[1]); g.rect(2, 8, 1, 25, CEDAR[3]);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function keyPost(key = true) {
  const g = new Grid(16, 28);
  g.rect(6, 4, 4, 23, CEDAR[2]); g.rect(6, 4, 1, 23, CEDAR[4]); g.rect(9, 4, 1, 23, CEDAR[0]); g.rect(5, 2, 6, 2, CEDAR[1]); g.rect(5, 2, 6, 1, CEDAR[3]);
  g.set(10, 10, IRON[4]); g.set(11, 10, IRON[3]);
  if (key) { g.rect(11, 11, 1, 5, IRON[3]); g.oval(11, 9, 1, 1, IRON[3]); g.set(12, 14, IRON[3]); g.set(12, 15, IRON[2]); g.set(11, 16, IRON[2]); g.rect(9, 11, 1, 1, VERM[2]); }
  g.rect(5, 18, 6, 4, PLASTER[3]); g.rect(6, 19, 4, 1, TIMBER[1]);
  g.rect(4, 26, 8, 2, STONE[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function softEarth(stage = 0) {
  const g = new Grid(16, 16);
  if (stage === 0) {
    g.oval(8, 11, 7, 3, EARTH[1]); g.oval(8, 10, 6, 2, EARTH[2]); for (let x = 3; x < 14; x += 2) g.set(x, 10, EARTH[3]); for (let x = 2; x < 14; x += 3) g.set(x, 12, EARTH[0]);
    g.rect(11, 1, 1, 10, BAMBOO[2]); g.set(11, 1, BAMBOO[4]); g.rect(12, 3, 3, 4, PLASTER[3]); g.set(13, 4, DARK); g.set(13, 5, DARK);
    g.set(4, 9, PETAL[1]);
  } else if (stage === 1) {
    g.oval(8, 11, 7, 3, EARTH[1]); g.oval(8, 11, 4, 2, EARTH[0]); g.oval(8, 11, 2, 1, '#3e2a1e');
    g.oval(13, 9, 2, 2, EARTH[2]); g.set(13, 8, EARTH[3]); g.oval(3, 9, 2, 1, EARTH[2]);
    g.rect(14, 1, 1, 8, BAMBOO[2]);
  } else {
    g.oval(8, 11, 7, 3, EARTH[1]); g.oval(8, 11, 4, 2, '#3e2a1e'); g.oval(8, 12, 2, 1, '#2a1a12'); g.oval(13, 9, 2, 2, EARTH[2]); g.set(12, 8, EARTH[3]);
    g.line(1, 14, 7, 15, BAMBOO[2]); g.rect(2, 12, 3, 3, PLASTER[3]);
  }
  outlineLit(g);
  return done(g);
}
function plumCrock() {
  const g = new Grid(16, 18);
  g.oval(8, 11, 6, 6, '#7a4a2a'); g.oval(7, 10, 4, 4, '#9a6438'); g.set(5, 8, '#c08a58'); g.rect(4, 16, 9, 1, '#5a3420');
  g.rect(4, 3, 9, 3, PLASTER[3]); g.rect(4, 3, 9, 1, PLASTER[4]); g.rect(4, 5, 9, 1, '#c8a868'); g.set(7, 4, DARK); g.set(9, 4, DARK);
  g.oval(8, 11, 6, 6, null);
  g.oval(8, 11, 6, 5, '#7a4a2a'); g.oval(7, 10, 4, 3, '#9a6438'); g.set(5, 8, '#c08a58');
  for (const [x, y] of [[3, 16], [12, 15], [14, 16]]) g.set(x, y, EARTH[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// An old plum: a split silver-dark trunk, crooked branches, white and deep pink blossom sparse along them.
function plumTree() {
  const W = 52; const H = 64;
  const g = new Grid(W, H);
  const PB = ['#2a2226', '#3e3238', '#5a4a50', '#8a7c80'];
  const trunkPts = [[26, H - 1], [24, H - 10], [27, H - 20], [23, H - 30], [25, H - 36]];
  for (let i = 0; i + 1 < trunkPts.length; i++) g.thick(trunkPts[i][0], trunkPts[i][1], trunkPts[i + 1][0], trunkPts[i + 1][1], 5 - i, PB[1]);
  for (let y = H - 30; y < H; y++) { g.set(24 + Math.round(Math.sin(y / 5)), y, PB[3]); }
  const branches = [[25, H - 34, 8, 14], [24, H - 30, 44, 18], [27, H - 22, 46, 30], [23, H - 26, 4, 26], [25, H - 36, 30, 6], [8, 14, 3, 6], [44, 18, 49, 12], [30, 6, 34, 2], [8, 14, 14, 8]];
  for (const [ax, ay, bx, by] of branches) { g.thick(ax, ay, bx, by, 2, PB[1]); g.line(ax, ay - 1, bx, by - 1, PB[2]); }
  // Blossom: little clusters along the branches, white with pink hearts, and a deep-pink run.
  const W1 = ['#fff6f8', '#ffe2ec', '#f9a9c6', '#d8608a'];
  for (const [ax, ay, bx, by] of branches) {
    const n = Math.max(3, Math.round(Math.hypot(bx - ax, by - ay) / 3));
    for (let k = 1; k <= n; k++) {
      const t = k / n; const x = Math.round(ax + (bx - ax) * t + (r(900 + k * 7 + ax) - 0.5) * 4); const y = Math.round(ay + (by - ay) * t + (r(910 + k * 5 + ay) - 0.5) * 4) - 1;
      if (r(920 + k + ax * 3) < 0.3) continue;
      const deep = (ax + k) % 4 === 0;
      g.set(x, y, deep ? W1[3] : W1[0]); g.set(x + 1, y, deep ? W1[2] : W1[1]); g.set(x, y - 1, deep ? W1[2] : W1[0]); g.set(x - 1, y, W1[1]); g.set(x, y + 1, deep ? W1[3] : W1[2]);
    }
  }
  g.rect(18, H - 2, 16, 2, MOSS[0]); g.set(20, H - 3, MOSS[2]); g.set(31, H - 3, MOSS[1]);
  outlineLit(g);
  for (let k = 0; k < 8; k++) { const x = 6 + Math.floor(r(940 + k) * 40); const y = 30 + Math.floor(r(950 + k) * 30); if (!g.get(x, y)) g.set(x, y, k % 2 ? '#fff6f8' : '#f9a9c6'); }
  return done(g);
}

// --- The bath yard ---
function bathStools() {
  const g = new Grid(16, 26);
  const stool = (x, y) => { g.rect(x, y, 8, 2, WOOD[3]); g.rect(x, y, 8, 1, WOOD[4]); g.rect(x + 1, y + 2, 1, 3, WOOD[1]); g.rect(x + 6, y + 2, 1, 3, WOOD[1]); g.rect(x + 1, y + 2, 6, 3, WOOD[2]); };
  stool(1, 20); stool(1, 15); stool(2, 10);
  const pail = (x, y) => { g.rect(x, y, 6, 5, '#e8c440'); g.rect(x, y, 6, 1, '#f8e070'); g.rect(x + 1, y + 2, 3, 1, VERM[2]); g.rect(x, y + 4, 6, 1, '#b89420'); };
  pail(9, 20); pail(9, 15); pail(3, 4);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function towelLine(f = 0) {
  const W = 48; const H = 40;
  const g = new Grid(W, H);
  for (const x of [2, 44]) { g.rect(x, 6, 2, H - 7, BAMBOO[2]); g.rect(x, 6, 1, H - 7, BAMBOO[4]); for (let y = 10; y < H; y += 8) g.set(x, y, BAMBOO[0]); g.rect(x - 1, H - 2, 4, 2, STONE[2]); }
  for (let x = 3; x < 45; x++) g.set(x, 8 + Math.round(Math.sin(((x - 3) / 41) * Math.PI) * 3), '#c8b890');
  const towels = [[7, 'w'], [13, 'b'], [19, 'w'], [25, 'b'], [31, 'w'], [37, 'b']];
  for (const [k, [x, kind]] of towels.entries()) {
    const y = 9 + Math.round(Math.sin(((x + 2 - 3) / 41) * Math.PI) * 3);
    const sway = f && k % 2 ? 1 : 0;
    const len = 11 + (k % 3);
    for (let j = 0; j < len; j++) g.rect(x + (j > 6 ? sway : 0), y + j, 5, 1, kind === 'w' ? (j % 4 === 3 ? NOREN.white[1] : PLASTER[4]) : (j % 3 === 1 ? NOREN.white[3] : NOREN.sky[2]));
    g.rect(x, y, 5, 1, kind === 'w' ? NOREN.white[2] : NOREN.sky[1]);
  }
  for (let k = 0; k < 3; k++) g.set(10 + k * 12 + f, 2 + (k % 2), STEAM[1]);
  outlineSolid(g); footShadow(g, 1);
  return done(g);
}
function woodpile() {
  const W = 32; const H = 34;
  const g = new Grid(W, H);
  for (const x of [1, 29]) { g.rect(x, 6, 2, H - 7, CEDAR[1]); g.set(x, 6, CEDAR[3]); }
  for (let y = 2; y <= 8; y++) for (let x = 0; x < W; x++) { const k = x % 3; g.set(x, y + Math.round(x / 10), y === 8 ? CEDAR[3] : k === 0 ? CEDAR[0] : CEDAR[2]); }
  // Split logs end-on, packed tight: bark round a pale cut face.
  for (let row = 0; row < 5; row++) for (let k = 0; k < 6; k++) {
    const lx = 5 + k * 5 - (row % 2) * 2; const ly = H - 4 - row * 5;
    if (lx < 4 || lx > W - 5) continue;
    g.rect(lx - 2, ly - 2, 5, 4, WOOD[1]); g.rect(lx - 1, ly - 2, 3, 3, (k + row) % 3 ? '#d8b888' : '#c8a070'); g.set(lx - 1, ly - 2, '#e8cca0'); g.set(lx + 1, ly, WOOD[2]);
  }
  g.line(26, H - 2, 30, H - 12, WOOD[1]); g.rect(28, H - 14, 4, 3, IRON[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function milkCart() {
  const W = 32; const H = 48;
  const g = new Grid(W, H);
  for (const x of [3, 27]) { g.rect(x, 8, 2, 28, WOOD[2]); g.set(x, 8, WOOD[4]); }
  // The little cloth awning, a board hung from it.
  for (let y = 3; y <= 9; y++) for (let x = 0; x < W; x++) g.set(x, y, Math.floor(x / 4) % 2 ? NOREN.sky[2] : PLASTER[4]);
  for (let x = 0; x < W; x += 4) g.set(x + 1, 10, Math.floor(x / 4) % 2 ? NOREN.sky[2] : PLASTER[4]);
  g.rect(0, 2, W, 1, NOREN.sky[1]);
  g.rect(9, 12, 14, 7, PLASTER[3]); g.rect(9, 12, 14, 1, PLASTER[4]); g.rect(11, 14, 4, 1, NOREN.sky[1]); g.rect(11, 16, 9, 1, TIMBER[1]); g.set(12, 11, TIMBER[1]); g.set(20, 11, TIMBER[1]);
  // The tub of cold water with the bottles standing in it, the cart's body and wheel.
  g.rect(2, 30, 28, 14, WOOD[2]); g.rect(2, 30, 28, 1, WOOD[4]); g.rect(2, 34, 28, 1, WOOD[1]); for (let x = 5; x < 30; x += 5) g.rect(x, 35, 1, 8, WOOD[1]);
  g.rect(4, 26, 24, 4, WATER[2]); g.rect(4, 26, 24, 1, WATER[3]); g.rect(3, 26, 1, 4, WOOD[3]); g.rect(28, 26, 1, 4, WOOD[3]);
  for (let k = 0; k < 6; k++) { const x = 5 + k * 4; g.rect(x, 21, 2, 7, k % 3 === 1 ? '#c8905a' : '#f6f2ea'); g.rect(x, 20, 2, 1, VERM[2]); g.set(x, 23, PLASTER[4]); }
  g.oval(24, 44, 3, 3, WOOD[1]); g.oval(24, 44, 1, 1, IRON[2]); g.rect(6, 43, 2, 4, WOOD[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// The foot bath: a long low basin edged in cedar, river stones round it, a bamboo pipe on a post, a board.
function footBath(full = false, f = 0) {
  const W = 32; const H = 34;
  const g = new Grid(W, H);
  g.oval(16, 27, 15, 6, STONE[1]); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; g.oval(Math.round(16 + Math.cos(a) * 13), Math.round(27 + Math.sin(a) * 5), 2, 1, STONE[2 + (k % 3)]); }
  g.oval(16, 27, 11, 4, CEDAR[2]); g.oval(16, 27, 10, 3, CEDAR[1]);
  if (full) { g.oval(16, 27, 9, 2, WATER[2]); g.rect(9, 26, 9, 1, WATER[3]); g.set(11 + f, 27, WATER[4]); g.set(20 - f, 28, WATER[4]); }
  else { g.oval(16, 27, 9, 2, '#a89a88'); for (let k = 0; k < 10; k++) g.set(8 + Math.floor(r(960 + k) * 17), 26 + Math.floor(r(970 + k) * 3), k % 2 ? '#c8bca8' : '#7a6e60'); g.set(14, 27, PETAL[1]); }
  // The pipe on its post, the board.
  g.rect(27, 8, 2, 20, BAMBOO[1]); g.set(27, 8, BAMBOO[4]); g.rect(17, 10, 11, 2, BAMBOO[2]); g.rect(17, 10, 11, 1, BAMBOO[4]); g.set(17, 12, full ? WATER[3] : BAMBOO[0]);
  if (full) { g.rect(17, 13, 1, 11, WATER[3]); g.set(17, 13 + ((f * 3) % 10), WATER[4]); }
  g.rect(2, 6, 2, 22, WOOD[1]); g.rect(0, 2, 10, 8, PLASTER[3]); g.rect(0, 2, 10, 1, PLASTER[4]); g.rect(1, 4, 6, 1, TIMBER[1]); g.rect(1, 6, 8, 1, full ? NOREN.sky[1] : TIMBER[1]);
  if (full) for (let k = 0; k < 6; k++) g.set(9 + k * 3 + ((k + f) % 2), 22 - ((k * 2 + f) % 5), STEAM[(k + f) % 3]);
  outlineSolid(g); footShadow(g, 1);
  return done(g);
}
function warmGrit(stage = 0) {
  const g = new Grid(16, 16);
  if (stage === 0) {
    g.oval(8, 12, 7, 3, '#8a7c6c'); g.oval(8, 11, 5, 2, '#a89a88'); for (let k = 0; k < 10; k++) g.set(3 + Math.floor(r(980 + k) * 11), 10 + Math.floor(r(990 + k) * 4), k % 2 ? '#c8bca8' : '#6a5e50');
    g.set(7, 6, STEAM[0]); g.set(8, 4, STEAM[1]); g.set(7, 2, STEAM[2]);
  } else if (stage === 1) {
    g.oval(8, 12, 7, 3, '#8a7c6c'); g.oval(8, 12, 4, 2, '#4a3e34'); g.oval(13, 10, 2, 2, '#a89a88'); g.oval(3, 10, 2, 1, '#a89a88');
    g.set(8, 8, STEAM[0]); g.set(9, 6, STEAM[0]); g.set(8, 4, STEAM[1]); g.set(7, 2, STEAM[2]);
  } else {
    g.oval(8, 12, 7, 3, '#8a7c6c'); g.oval(8, 12, 4, 2, STONE[1]); g.oval(8, 12, 2, 1, WATER[2]); g.set(7, 12, WATER[4]); g.oval(13, 10, 2, 2, '#a89a88'); g.oval(2, 11, 1, 1, '#a89a88');
    g.set(8, 8, STEAM[0]); g.set(9, 6, STEAM[1]);
  }
  outlineSolid(g);
  return done(g);
}

// --- FOOD ROW: low stalls (2 wide) you can see the cook over. ---
const FOOD = {
  corn: { cloth: NOREN.ochre, mark: GOLD[3] },
  noodles: { cloth: NOREN.indigo, mark: PLASTER[4] },
  buns: { cloth: NOREN.white, mark: VERM[2] },
  ice: { cloth: NOREN.sky, mark: VERM[2] },
};
function foodStall(kind, f = 0) {
  const W = 32; const H = 52;
  const g = new Grid(W, H);
  const S = FOOD[kind];
  const lights = [];
  // Posts, a little roof of cedar shingles, a short noren.
  for (const x of [1, 29]) { g.rect(x, 6, 2, H - 7, VERM[2]); g.rect(x, 6, 1, H - 7, VERM[4]); g.rect(x + 1, 6, 1, H - 7, VERM[0]); }
  for (let y = 1; y <= 7; y++) { const ins = Math.round((7 - y) * 0.6); for (let x = ins; x < W - ins; x++) g.set(x, y, y === 7 ? CEDAR[3] : x % 3 === 0 ? CEDAR[1] : y < 4 ? CEDAR[3] : CEDAR[2]); }
  g.rect(4, 0, W - 8, 1, CEDAR[0]);
  for (let x = 3; x < 29; x++) { const k = (x - 3) % 8; g.rect(x, 8, 1, k === 7 ? 3 : 5, k === 0 ? S.cloth[2] : k === 7 ? S.cloth[0] : S.cloth[1]); }
  g.rect(3, 8, 26, 1, S.cloth[0]);
  for (const cx of [7, 15, 23]) { g.rect(cx - 1, 10, 3, 2, S.mark); }
  // The counter: a plank top and a red front with a paper plaque.
  const cTop = 34;
  g.rect(0, cTop, W, 2, WOOD[3]); g.rect(0, cTop, W, 1, WOOD[4]);
  g.rect(2, cTop + 2, 28, H - cTop - 3, VERM[2]); for (let x = 2; x < 30; x += 5) g.rect(x, cTop + 2, 1, H - cTop - 3, VERM[1]); g.rect(2, cTop + 2, 28, 1, VERM[0]);
  g.rect(11, cTop + 5, 10, 9, PLASTER[3]); g.rect(11, cTop + 5, 10, 1, PLASTER[4]);
  const ix = 16; const iy = cTop + 9;
  // The goods on the counter, and the plaque's picture.
  if (kind === 'corn') {
    g.rect(3, cTop - 3, 26, 3, IRON[1]); for (let x = 4; x < 28; x++) g.set(x, cTop - 3, (x + f) % 3 ? FIRE[1 + ((x + f) % 2)] : FIRE[3]);
    for (let k = 0; k < 5; k++) { const x = 5 + k * 5; g.rect(x, cTop - 6, 3, 3, k % 2 ? '#e8b030' : '#f0c040'); g.set(x + 1, cTop - 6, '#8a4a1a'); g.set(x + (k % 2), cTop - 5, '#c07a20'); g.rect(x + 1, cTop - 3, 1, 1, WOOD[1]); }
    for (let k = 0; k < 3; k++) g.set(7 + k * 7 + f, cTop - 10 - k % 2, STEAM[1]);
    g.rect(ix - 3, iy - 1, 6, 3, '#f0c040'); g.set(ix - 4, iy, '#6a8a2a'); g.set(ix + 3, iy, '#8a4a1a');
    lights.push({ x: 16, y: cTop - 3, kind: 'fire' });
  } else if (kind === 'noodles') {
    g.oval(9, cTop - 3, 6, 3, IRON[1]); g.oval(9, cTop - 4, 5, 1, '#d8c890'); g.rect(3, cTop - 3, 12, 3, IRON[1]); g.rect(3, cTop - 3, 12, 1, IRON[3]);
    for (let k = 0; k < 3; k++) { const x = 18 + k * 4; g.rect(x, cTop - 3, 3, 3, k % 2 ? PLASTER[4] : VERM[2]); g.rect(x, cTop - 3, 3, 1, k % 2 ? '#e8d890' : '#f0c070'); }
    for (let k = 0; k < 4; k++) g.set(6 + k * 2 + ((k + f) % 2), cTop - 7 - k * 2, STEAM[k % 3]);
    g.oval(ix, iy + 1, 3, 2, VERM[2]); g.rect(ix - 3, iy - 1, 7, 1, '#e8d890'); g.line(ix + 1, iy - 4, ix + 3, iy - 1, WOOD[2]);
  } else if (kind === 'buns') {
    for (let s = 0; s < 3; s++) { const y = cTop - 3 - s * 4; g.rect(5, y, 12, 4, '#c8a868'); g.rect(5, y, 12, 1, '#e0c888'); for (let x = 6; x < 17; x += 3) g.set(x, y + 2, '#a88848'); }
    g.rect(5, cTop - 14, 12, 2, '#a88848'); g.rect(10, cTop - 15, 2, 1, '#7a5a30');
    for (let k = 0; k < 3; k++) { g.oval(22 + k * 3, cTop - 2, 2, 1, PLASTER[4]); g.set(22 + k * 3, cTop - 3, '#ffffff'); }
    for (let k = 0; k < 4; k++) g.set(8 + k * 3 + ((k + f) % 2), cTop - 18 - (k % 2) * 2, STEAM[(k + f) % 3]);
    g.oval(ix, iy, 3, 2, PLASTER[4]); g.set(ix, iy - 1, VERM[2]);
  } else {
    // Shaved ice: the iron wheel machine, a block of ice, syrup bottles; the ice flag on the post.
    g.rect(5, cTop - 12, 8, 2, IRON[2]); g.rect(8, cTop - 10, 2, 7, IRON[1]); g.oval(9, cTop - 14, 3, 1, IRON[3]); g.rect(12, cTop - 15, 2, 1, VERM[2]);
    g.rect(6, cTop - 9, 6, 4, '#d8f0fa'); g.set(6, cTop - 9, '#ffffff'); g.rect(6, cTop - 3, 6, 3, '#f6f2ea');
    for (const [k, c] of [VERM[2], '#3a8ae0', '#5ac04a'].entries()) { g.rect(17 + k * 4, cTop - 6, 2, 6, c); g.rect(17 + k * 4, cTop - 7, 2, 1, PLASTER[4]); }
    g.rect(26, cTop - 3, 3, 3, '#3a8ae0'); g.rect(26, cTop - 4, 3, 1, '#ffffff');
    g.rect(ix - 3, iy - 3, 7, 7, PLASTER[4]); g.rect(ix - 3, iy + 1, 7, 2, '#3a8ae0'); g.rect(ix - 1, iy - 2, 3, 2, VERM[2]);
    // The flag: white, a red mark, blue waves at its foot.
    g.rect(29, 12, 2, 1, WOOD[2]);
    g.rect(22, 13, 8, 10 + (f ? 0 : 1), PLASTER[4]); g.rect(24, 15, 4, 4, VERM[2]); g.rect(25, 16, 2, 2, PLASTER[4]); for (let x = 22; x < 30; x++) g.set(x, 21 + (x % 2), '#3a8ae0');
  }
  // Lanterns at the eave's corners.
  for (const [x, col] of [[4, 'red'], [27, kind === 'ice' || kind === 'buns' ? 'white' : 'red']]) { const p = chochin(g, x, 9, col, { h: 5, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  outlineSolid(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// A low wooden bench with a red felt cover (32 x 14).
function bench() {
  const g = new Grid(32, 14);
  g.rect(1, 4, 30, 4, VERM[2]); g.rect(1, 4, 30, 1, VERM[4]); g.rect(1, 7, 30, 1, VERM[0]);
  for (let x = 2; x < 31; x += 3) g.set(x, 8, VERM[1]);
  g.rect(1, 8, 30, 1, WOOD[3]);
  for (const x of [3, 27]) { g.rect(x, 9, 2, 5, WOOD[1]); g.set(x, 9, WOOD[3]); }
  g.rect(5, 11, 22, 1, WOOD[1]);
  g.set(7, 3, NOREN.green[2]); g.set(8, 3, NOREN.green[2]); g.set(24, 3, PETAL[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The garden gate in the hedge, the hedge, the gap, the latch ---
function hedgeBody(g, x0, x1, top, H, seed) {
  for (let x = x0; x <= x1; x++) {
    const bump = Math.round(Math.sin((x + seed) / 3) * 1.2 + r(seed + x) * 1.2);
    for (let y = top - bump; y < H - 1; y++) {
      const d = y - (top - bump);
      const n = r(seed + x * 7 + y * 13);
      let c = d < 2 ? HEDGE[4] : d < 5 ? HEDGE[3] : d < 10 ? HEDGE[2] : HEDGE[1];
      if (n < 0.18) c = HEDGE[Math.max(0, HEDGE.indexOf(c) - 1)]; else if (n > 0.9 && d > 1) c = HEDGE[Math.min(4, HEDGE.indexOf(c) + 1)];
      g.set(x, y, c);
    }
    g.set(x, H - 1, HEDGE[0]);
  }
  petalsOn(g, x0, x1, top - 3, top + 4, seed, 0.08);
}
function hedge() {
  const g = new Grid(16, 26);
  hedgeBody(g, 0, 15, 6, 26, 1001);
  outlineLit(g);
  return done(g);
}
function hedgeGap2() {
  const g = new Grid(32, 26);
  hedgeBody(g, 0, 31, 6, 26, 1013);
  // The hole, low and dark, twigs round its edge.
  g.oval(16, 21, 7, 5, '#0e1a10'); g.rect(9, 21, 15, 5, '#0e1a10'); g.oval(16, 20, 5, 3, '#162a18');
  for (const [x, y] of [[9, 17], [23, 18], [12, 15], [20, 15]]) g.set(x, y, BARK[2]);
  g.rect(9, 25, 15, 1, EARTH[2]);
  outlineLit(g);
  return done(g);
}
function gardenGate(open = false) {
  const W = 32; const H = 40;
  const g = new Grid(W, H);
  for (const x of [1, 28]) { g.rect(x, 6, 3, H - 7, CEDAR[2]); g.rect(x, 6, 1, H - 7, CEDAR[4]); g.set(x + 1, 6, CEDAR[3]); }
  g.rect(0, 4, W, 3, CEDAR[1]); g.rect(0, 4, W, 1, CEDAR[3]); g.set(0, 3, CEDAR[3]); g.set(W - 1, 3, CEDAR[3]);
  if (!open) {
    // Two leaves of split bamboo in cedar frames.
    for (const [a, b] of [[4, 15], [16, 27]]) {
      g.rect(a, 10, b - a + 1, H - 13, CEDAR[1]);
      for (let x = a + 1; x < b; x += 2) g.rect(x, 11, 1, H - 15, x % 4 === 1 ? BAMBOO[2] : BAMBOO[3]);
      g.rect(a, 18, b - a + 1, 1, CEDAR[3]); g.rect(a, H - 9, b - a + 1, 1, CEDAR[3]);
    }
    g.rect(15, 10, 2, H - 13, CEDAR[0]);
  } else {
    g.rect(4, 10, 24, H - 12, '#5e8a44'); for (let x = 4; x < 28; x++) if (r(1100 + x) < 0.5) g.set(x, 10 + Math.floor(r(1110 + x) * (H - 14)), '#7aa856');
    g.rect(11, 10, 10, H - 12, EARTH[3]); for (let k = 0; k < 4; k++) g.oval(16 + (k % 2) * 2 - 1, 14 + k * 6, 3, 1, STONE[3]);
    g.rect(4, 10, 3, H - 13, CEDAR[1]); g.rect(25, 10, 3, H - 13, CEDAR[1]);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function latchPost() {
  const g = new Grid(16, 28);
  g.rect(6, 4, 4, 23, CEDAR[2]); g.rect(6, 4, 1, 23, CEDAR[4]); g.rect(9, 4, 1, 23, CEDAR[0]);
  // The latch: a wooden bar resting in two pegs on the post's garden side.
  g.rect(10, 11, 2, 2, WOOD[1]); g.rect(13, 11, 2, 2, WOOD[1]);
  g.rect(9, 13, 7, 2, WOOD[3]); g.rect(9, 13, 7, 1, WOOD[4]); g.set(15, 15, WOOD[1]);
  g.rect(4, 26, 8, 2, STONE[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function skewerGrave() {
  const g = new Grid(16, 18);
  g.oval(8, 15, 5, 2, EARTH[2]); g.oval(8, 14, 3, 1, EARTH[3]);
  g.rect(8, 3, 1, 11, WOOD[4]); g.oval(8, 5, 1, 1, PETAL[1]); g.oval(8, 8, 1, 1, PLASTER[4]); g.set(8, 2, WOOD[3]);
  g.set(4, 15, PETAL[2]); g.set(12, 14, PETAL[1]); g.rect(10, 15, 2, 1, PLASTER[3]);
  outlineLit(g);
  return done(g);
}

// --- The sprites ---
const FOODS = Object.fromEntries(Object.keys(FOOD).map((k) => [k, foodStall(k, 0)]));
export const CHWD_PROP_SPRITES = {
  ...B,
  chwd_sento_8: SENTO.rows,
  chwd_boiler_3: boiler(0),
  chwd_lane_gate: laneGate(),
  chwd_mask_rack: maskRack(0), chwd_mask_rack_empty: maskRack(0, true),
  chwd_doll_shelf: dollShelf(), chwd_mask_crate: maskCrate(), chwd_cat_mask: catMask(0), chwd_shavings: shavings(),
  chwd_washing: washing(), chwd_wash_tub: washTub(), chwd_tsukubai: tsukubai(),
  chwd_lend_stall: lendStall(), chwd_paint_table: paintTable(), chwd_rope_coil: ropeCoil(),
  chwd_yard_gate: yardGate(false), chwd_yard_gate_open: yardGate(true), chwd_key_post: keyPost(true), chwd_key_post_empty: keyPost(false),
  chwd_soft_earth: softEarth(0), chwd_soft_earth_dig: softEarth(1), chwd_soft_earth_dug: softEarth(2),
  chwd_plum_crock: plumCrock(), chwd_plum_tree: plumTree(),
  chwd_bath_stools: bathStools(), chwd_towel_line: towelLine(0), chwd_woodpile: woodpile(), chwd_milk_cart: milkCart(),
  chwd_foot_bath: footBath(false), chwd_foot_bath_full: footBath(true, 0),
  chwd_warm_grit: warmGrit(0), chwd_warm_grit_dig: warmGrit(1), chwd_warm_grit_dug: warmGrit(2),
  ...Object.fromEntries(Object.entries(FOODS).map(([k, v]) => [`chwd_food_${k}`, v.rows])),
  chwd_bench: bench(),
  chwd_hedge: hedge(), chwd_hedge_gap2: hedgeGap2(), chwd_gate: gardenGate(false), chwd_gate_open: gardenGate(true),
  chwd_latch_post: latchPost(), chwd_skewer_grave: skewerGrave(),
};

// --- Animations (named after the export: CHWD_MASK_RACK_SPRITES is 'chwd_mask_rack') ---
export const CHWD_SENTO_8_SPRITES = frames([0, 1].map((f) => sento(f).rows));
export const CHWD_BOILER_3_SPRITES = frames([0, 1, 2, 3].map((f) => boiler(f)));
export const CHWD_MASK_RACK_SPRITES = frames([0, 1].map((f) => maskRack(f)));
export const CHWD_MASK_RACK_EMPTY_SPRITES = frames([0, 1].map((f) => maskRack(f, true)));
export const CHWD_CAT_MASK_SPRITES = frames([0, 0, 1, 0].map((f) => catMask(f)));
export const CHWD_TOWEL_LINE_SPRITES = frames([0, 1].map((f) => towelLine(f)));
export const CHWD_FOOT_BATH_FULL_SPRITES = frames([0, 1, 2].map((f) => footBath(true, f)));
export const CHWD_FOOD_CORN_SPRITES = frames([0, 1].map((f) => foodStall('corn', f).rows));
export const CHWD_FOOD_NOODLES_SPRITES = frames([0, 1].map((f) => foodStall('noodles', f).rows));
export const CHWD_FOOD_BUNS_SPRITES = frames([0, 1].map((f) => foodStall('buns', f).rows));
export const CHWD_FOOD_ICE_SPRITES = frames([0, 1].map((f) => foodStall('ice', f).rows));

export const CHWD_FOOTPRINTS = {
  chwd_mask_shop_5: 5, chwd_doll_shop_5: 5, chwd_carver_4: 4, chwd_fans_4: 4, chwd_lanterns_4: 4, chwd_soap_5: 5,
  chwd_sento_8: 8, chwd_boiler_3: 3, chwd_lane_gate: 2,
  chwd_mask_rack: 2, chwd_mask_rack_empty: 2, chwd_doll_shelf: 2, chwd_mask_crate: 1, chwd_cat_mask: 1, chwd_shavings: 1,
  chwd_washing: 2, chwd_wash_tub: 1, chwd_tsukubai: 1, chwd_lend_stall: 2, chwd_paint_table: 2, chwd_rope_coil: 1,
  chwd_yard_gate: 1, chwd_yard_gate_open: 1, chwd_key_post: 1, chwd_key_post_empty: 1,
  chwd_soft_earth: 1, chwd_soft_earth_dig: 1, chwd_soft_earth_dug: 1, chwd_plum_crock: 1, chwd_plum_tree: 1,
  chwd_bath_stools: 1, chwd_towel_line: 3, chwd_woodpile: 2, chwd_milk_cart: 2, chwd_foot_bath: 2, chwd_foot_bath_full: 2,
  chwd_warm_grit: 1, chwd_warm_grit_dig: 1, chwd_warm_grit_dug: 1,
  chwd_food_corn: 2, chwd_food_noodles: 2, chwd_food_buns: 2, chwd_food_ice: 2, chwd_bench: 2,
  chwd_hedge: 1, chwd_hedge_gap2: 2, chwd_gate: 2, chwd_gate_open: 2, chwd_latch_post: 1, chwd_skewer_grave: 1,
};

// --- What glows by lamplight (lamplight.js reads this by sprite name; placed from the middle of the prop's foot). ---
const LANTERN_C = '255, 140, 80';
const WARM = '255, 170, 100';
const FIRE_C = '255, 120, 50';
function glowsFrom(lights, W, H) {
  const out = [];
  for (const l of lights) {
    const dx = l.x - W / 2; const dy = l.y - H;
    if (l.kind === 'lantern') out.push({ dx, dy, bloom: 9, strength: 0.8, flicker: 0.5, color: LANTERN_C });
    else if (l.kind === 'fire') out.push({ dx, dy, bloom: 12, strength: 0.7, flicker: 1, color: FIRE_C }, { dx, dy: -6, pool: 56, strength: 0.45, flicker: 0.8, color: FIRE_C });
    else out.push({ dx, dy, bloom: 10, strength: 0.4, flicker: 0.3, color: WARM }, { dx, dy: -4, pool: 40, strength: 0.25, flicker: 0.2, color: WARM });
  }
  if (lights.some((l) => l.kind === 'lantern')) out.push({ dy: -8, pool: Math.min(96, W), strength: 0.28, flicker: 0.3, color: LANTERN_C });
  return out;
}
export const CHWD_GLOWS = {
  ...Object.fromEntries(Object.entries(LIGHTS).map(([k, v]) => [k, glowsFrom(v.lights, v.W, v.H)])),
  chwd_sento_8: glowsFrom(SENTO.lights, SENTO.W, SENTO.H).concat([{ dy: -30, pool: 110, strength: 0.35, flicker: 0.25, color: WARM }]),
  chwd_boiler_3: [{ dx: -9, dy: -12, bloom: 12, strength: 0.75, flicker: 1, color: FIRE_C }, { dx: -9, dy: -2, pool: 60, strength: 0.5, flicker: 0.8, color: FIRE_C }],
  chwd_lane_gate: [{ dy: -34, bloom: 8, strength: 0.7, flicker: 0.5, color: LANTERN_C }, { dy: -10, pool: 44, strength: 0.25, flicker: 0.3, color: LANTERN_C }],
  ...Object.fromEntries(Object.entries(FOODS).map(([k, v]) => [`chwd_food_${k}`, glowsFrom(v.lights, v.W, v.H).concat([{ dy: -14, pool: 60, strength: 0.34, flicker: 0.3, color: WARM }])])),
};
