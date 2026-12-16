// CHERRYWICK PROPS, PART B (draft, 16 Dec 2026): the market street (ww_3) and its festival night (fn_3). Drawn like
// cherrywickProps.js (the chw_ houses) and cherrywickConcept.js (the chwk_ kit): ashProps.js's Grid, 16 pixels to a
// tile, standing on the bottom edge, centred over the footprint. Own colour characters U+7E00 to U+7FFF
// (CHWB_PALETTE, merged into PROP_PALETTE in props.js). Every id starts `chwb_`; the number after each name is its
// width in tiles. Registered in props.js (CHWB_PROP_SPRITES, CHWB_FOOTPRINTS) and lamplight.js (CHWB_GLOWS).
//
// SHOP FRONTS (walkable decor on the wall row over solid `a` tiles, like the chw_ houses; a `D` tile under a door you
// go in by). 2-storey ones are 6 tiles tall, 1-storey ones 4.5. Door columns counted from the left.
//   chwb_inn_5          the inn: two storeys, red balcony with lanterns, a hanging sign, indigo noren door at column 3
//   chwb_shop_general_5 the general store: open front of goods (cols 0-2), green noren door at column 3
//   chwb_shop_noodles_4 the noodle shop: red noren door at column 1, an open kitchen counter of bowls, steam
//   chwb_shop_rice_4    1-storey rice merchant: sacks and bales on the shelves, ochre valance
//   chwb_shop_combs_4   combs, hairpins and fans; pink valance, balcony upstairs
//   chwb_shop_masks_4   the mask shop: masks all over the back wall, plum noren door at column 2
//   chwb_shop_lacquer_4 red bowls and black trays; red valance
//   chwb_shop_paper_4   1-storey paper shop: lantern packets, rolls of paper, folded umbrellas
//   chwb_gate_6         the inner town gate up to the castle approach: a roofed gate on two great posts, the
//                       passage open over columns 1-4 (stone steps going up between lanterns), plaster wall stubs
// STREET (solid unless a room says otherwise)
//   chwb_yatai_noodles / _pickles / _brolly / _brolly_sold / _fish (3): red stalls in the chwk_ style
//   chwb_stall_frame (3) a bare red stall frame, a hammer and a note on the counter
//   chwb_stall_half (3) a stall with half its roof canvas on, the other half folded on the counter
//   chwb_fortune (2) a little purple fortune booth: curtain, slip-box, fortunes tied to a string
//   chwb_notice_board (2) the festival board under a little roof, the GRAND PRIZE poster biggest
//   chwb_crate (1) a stack of festival crates; chwb_crates (2) a wider pile
//   chwb_rice_bales (2) straw rice bales, streamers tucked in them
//   chwb_goods_step (2) the general store's goods out on the step: baskets, brooms, a sack, a crock
//   chwb_carp_cart (2) a handcart heaped with paper carp
//   chwb_ladder_post (1) a lantern post with a ladder up it and a pair of boots at the top
//   chwb_umbrellas (2) paper umbrellas open on the ground to dry (flat-ish, solid)

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHWB_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x7e00;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x7fff) throw new Error(`cherrywickPropsB.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWB_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const r = (n) => roll(n);

// --- Colours (shared with cherrywickProps.js and cherrywickConcept.js, so the pieces sit together) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const TIMBER = ['#22160f', '#33221a', '#4a3226', '#664634', '#86604a'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const CEDAR = ['#3e2a20', '#5a3c2a', '#765038', '#94684a', '#b08460'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const LEAF = ['#2e5a2e', '#3e7a3a', '#5a9a48', '#82bc5e'];
const LACQ = ['#5c1410', '#8e1f18', '#b83224', '#d84a30', '#f07850'];
const BLACK = ['#1c1216', '#2e2026', '#4a3840', '#6e5a62'];
const TILE = ['#2c303a', '#3e4450', '#565e6c', '#737c8a', '#98a0ac'];
const CREAM = ['#c8b894', '#e6d8b8', '#f6ecd4', '#fffaf0'];
const INDIGO = ['#1e2a52', '#2e3e74', '#465a98', '#6c82bc'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const STRAW = ['#7a6430', '#a48a48', '#c8ac64', '#e4cc8a'];
const PURPLE = ['#2e1a3e', '#4a2a62', '#6a4088', '#9068b0', '#bca0d8'];
const DARK = '#1a100c';
const SHADE = 'rgba(14, 10, 20, 0.30)';
const SMOKE = 'rgba(255,255,255,0.55)';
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
// A paper lantern (chochin) hung on a cord from (cx, y).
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
function foxMask(g, x, y, base = '#fffaf0', mark = LACQ[3]) {
  g.rect(x, y + 1, 5, 4, base); g.set(x, y, base); g.set(x + 4, y, base); g.rect(x + 1, y + 5, 3, 1, base); g.set(x + 2, y + 6, base);
  g.set(x + 1, y + 2, mark); g.set(x + 3, y + 2, mark); g.set(x, y, mark); g.set(x + 4, y, mark); g.set(x + 2, y + 6, BLACK[0]);
}
// A little paper umbrella seen from the side, closed (for shelves) or open (from above).
function brollyOpen(g, cx, cy, rad, c, seed) {
  g.oval(cx, cy, rad, Math.max(1, Math.round(rad * 0.55)), c[1]);
  g.oval(cx, cy - 1, rad - 1, Math.max(1, Math.round(rad * 0.45)), c[2]);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + seed; g.line(cx, cy, cx + Math.round(Math.cos(a) * (rad - 1)), cy + Math.round(Math.sin(a) * (rad - 1) * 0.55), c[0]); }
  g.oval(cx, cy, 1, 0, c[3]); g.set(cx, cy, GOLD[2]);
}

// --- Roofs, windows, bays (the chw_ houses' way of drawing a town house) ---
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
  for (let i = 0; i < w; i++) {
    const slot = i % 4 >= 2;
    g.rect(x + i, y, 1, h, slot ? TIMBER[1] : (i % 4 === 0 ? PLASTER[3] : PLASTER[1]));
  }
  g.rect(x - 1, y + h, w + 2, 1, PLASTER[0]);
}

// Goods on the shelves of an open shop front.
function goods(g, kind, x0, x1, shelves, seed) {
  for (const [si, y] of shelves.entries()) {
    for (let x = x0; x <= x1 - 2; x += 3) {
      const k = r(seed + x * 3 + si * 17);
      if (kind === 'rice') { g.rect(x - 1, y - 5, 3, 5, STRAW[2]); g.rect(x - 1, y - 5, 3, 1, STRAW[3]); g.set(x, y - 3, STRAW[0]); if (k < 0.3) g.set(x, y - 6, STRAW[1]); x += 1; }
      else if (kind === 'general') { const c = [WOOD[3], STRAW[2], NOREN.indigo[2], CREAM[2], MOSS[1]][Math.floor(k * 5)]; if (k < 0.4) { g.rect(x - 1, y - 3, 3, 3, c); g.rect(x - 1, y - 4, 3, 1, WOOD[1]); } else { g.rect(x, y - 5, 2, 5, c); g.set(x, y - 5, PLASTER[4]); } }
      else if (kind === 'combs') { if (si === 0) { // fans open on the top shelf
        g.rect(x - 1, y - 4, 3, 2, [NOREN.pink[2], NOREN.sky[2], CREAM[2], VERM[2]][Math.floor(k * 4)]); g.set(x, y - 2, WOOD[1]); g.set(x - 1, y - 5, PLASTER[4]); }
        else { g.rect(x - 1, y - 2, 3, 2, k < 0.5 ? WOOD[3] : LACQ[2]); for (let i = -1; i <= 1; i++) g.set(x + i, y - 3, k < 0.5 ? WOOD[4] : LACQ[3]); g.set(x, y - 4, GOLD[2]); } }
      else if (kind === 'masks') { const m = [['#fffaf0', LACQ[3]], ['#e8443c', '#2a1a1a'], ['#fffaf0', INDIGO[2]], ['#f4d070', '#a03020'], ['#fbd3e1', LACQ[3]]][Math.floor(k * 5)]; foxMask(g, x - 1, y - 8, m[0], m[1]); x += 3; }
      else if (kind === 'lacquer') { if (k < 0.5) { g.rect(x - 1, y - 3, 4, 3, LACQ[2]); g.rect(x - 1, y - 3, 4, 1, LACQ[4]); g.set(x, y - 2, BLACK[0]); } else { g.rect(x - 1, y - 6, 1, 6, BLACK[1]); g.rect(x, y - 6, 2, 1, GOLD[2]); g.rect(x, y - 5, 2, 5, BLACK[2]); } x += 1; }
      else if (kind === 'paper') { if (k < 0.4) { g.rect(x, y - 7, 1, 7, [VERM[2], NOREN.sky[2], CREAM[2], NOREN.pink[2]][Math.floor(k * 10) % 4]); g.set(x, y - 8, WOOD[1]); g.set(x + 1, y - 6, WOOD[2]); } else { g.rect(x - 1, y - 3, 3, 3, CREAM[2 + (k < 0.7 ? 0 : 1)]); g.rect(x - 1, y - 3, 3, 1, PLASTER[4]); g.set(x, y - 2, k < 0.7 ? VERM[2] : INDIGO[2]); } }
      else if (kind === 'noodles') { g.rect(x - 1, y - 3, 3, 3, si ? PLASTER[3] : NOREN.indigo[2]); g.rect(x - 1, y - 3, 3, 1, si ? PLASTER[4] : NOREN.indigo[3]); }
      else { g.rect(x, y - 4, 2, 4, [VERM[2], NOREN.indigo[2], '#e8d8b0', NOREN.green[2], GOLD[2]][Math.floor(k * 5)]); g.set(x, y - 4, PLASTER[4]); }
    }
  }
}
function goodsOnCounter(g, kind, x0, x1, y, seed, flick = 0) {
  for (let x = x0; x <= x1 - 3; x += 5) {
    const k = r(seed + x * 7);
    if (kind === 'noodles') { g.oval(x + 1, y - 1, 2, 1, PLASTER[3]); g.rect(x, y - 2, 3, 1, '#f0d890'); g.line(x + 3, y - 4, x + 1, y - 1, WOOD[1]); g.set(x + 1 + ((x + flick) % 2), y - 5 - flick, SMOKE); g.set(x + 2, y - 7 + ((x + flick) % 2), 'rgba(255,255,255,0.35)'); }
    else if (kind === 'rice') { g.rect(x, y - 2, 4, 2, STRAW[2]); g.rect(x, y - 2, 4, 1, STRAW[3]); g.rect(x + 1, y - 3, 2, 1, CREAM[3]); }
    else if (kind === 'combs') { g.rect(x, y - 1, 3, 1, k < 0.5 ? WOOD[3] : LACQ[2]); g.set(x + 1, y - 2, PETAL[1]); }
    else if (kind === 'lacquer') { g.oval(x + 1, y - 1, 2, 1, LACQ[2]); g.set(x, y - 2, LACQ[4]); }
    else if (kind === 'paper') { g.rect(x, y - 2, 4, 2, CREAM[2]); g.rect(x, y - 2, 4, 1, PLASTER[4]); g.set(x + 1, y - 1, VERM[2]); }
    else if (kind === 'masks') { foxMask(g, x, y - 7, k < 0.5 ? '#fffaf0' : '#f4d070', LACQ[3]); }
    else { g.rect(x, y - 2, 3, 2, [VERM[2], GOLD[2], NOREN.indigo[2]][Math.floor(k * 3)]); }
  }
}

// One bay of a ground floor, `span` tiles wide, from bx; the ground storey from y0 to y1.
function bay(g, kind, bx, span, y0, y1, o = {}) {
  const w = span * 16;
  const N = NOREN[o.noren ?? 'indigo'];
  const x0 = bx + 2; const x1 = bx + w - 3;
  const lights = [];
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
    lights.push({ x: mid, y: y0 + 8, kind: 'paper' });
  } else if (kind === 'door') {
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, DARK);
    g.rect(x0, y1 - 8, x1 - x0 + 1, 8, '#2e2018');
    g.rect(x0 + 2, y1 - 12, 3, 4, '#4a3426');
    const panels = Math.max(2, Math.round((x1 - x0 + 1) / 7));
    const pw = (x1 - x0 + 2) / panels;
    for (let k = 0; k < panels; k++) {
      const a = Math.round(x0 + k * pw); const b = Math.round(x0 + (k + 1) * pw) - 2;
      const len = 15 + (k % 2);
      g.rect(a, y0, b - a + 1, len, N[1]);
      g.rect(a, y0, 1, len, N[2]);
      g.rect(b, y0, 1, len, N[0]);
      g.rect(a, y0 + len - 1, b - a + 1, 1, N[2]);
    }
    g.rect(x0, y0, x1 - x0 + 1, 2, N[0]);
    const cx = Math.round((x0 + x1) / 2); const cy = y0 + 7;
    if (o.mark === 'inn') { g.oval(cx, cy, 3, 3, NOREN.white[3]); g.oval(cx + 1, cy - 1, 2, 2, N[1]); }
    else if (o.mark === 'bowl') { g.rect(cx - 3, cy, 7, 2, NOREN.white[3]); g.rect(cx - 2, cy + 2, 5, 1, NOREN.white[3]); g.line(cx - 1, cy - 1, cx + 3, cy - 4, NOREN.white[2]); }
    else for (const [dx, dy] of [[0, -2], [2, -1], [1, 2], [-1, 2], [-2, -1]]) g.set(cx + dx, cy + dy, NOREN.white[3]);
    g.set(cx, cy, GOLD[2]);
    g.rect(x0 - 1, y1 - 1, x1 - x0 + 3, 2, STONE[3]); g.rect(x0 - 1, y1 - 1, x1 - x0 + 3, 1, STONE[4]);
    lights.push({ x: cx, y: y1 - 10, kind: 'door' });
  } else if (kind === 'shop') {
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, '#2a1a12');
    const sh = [y0 + 12, y0 + 20];
    for (const y of sh) { g.rect(x0 + 1, y, x1 - x0 - 1, 1, WOOD[2]); g.rect(x0 + 1, y + 1, x1 - x0 - 1, 1, TIMBER[1]); }
    goods(g, o.goods ?? 'jars', x0 + 2, x1 - 2, sh, o.seed ?? 3);
    const cTop = y1 - 9;
    g.rect(x0 - 1, cTop, x1 - x0 + 3, 2, WOOD[3]); g.rect(x0 - 1, cTop, x1 - x0 + 3, 1, WOOD[4]);
    g.rect(x0, cTop + 2, x1 - x0 + 1, y1 - cTop - 1, TIMBER[3]);
    for (let x = x0 + 2; x < x1; x += 4) g.rect(x, cTop + 2, 1, y1 - cTop - 2, TIMBER[2]);
    goodsOnCounter(g, o.goods ?? 'jars', x0 + 2, x1 - 2, cTop - 1, o.seed ?? 3, o.flick ?? 0);
    for (let x = x0; x <= x1; x++) {
      const len = 6 + ((x - x0) % 5 === 4 ? -1 : 0);
      g.rect(x, y0, 1, len, (x - x0) % 5 === 0 ? N[2] : (x - x0) % 5 === 4 ? N[0] : N[1]);
    }
    lights.push({ x: Math.round((x0 + x1) / 2), y: y0 + 14, kind: 'shop' });
  }
  return lights;
}

// A signboard on the lower roof: a dark frame, a cream face, a picture (no words).
function signBoard(g, cx, y, icon, wide = false) {
  const w = wide ? 30 : 22; const x = cx - Math.floor(w / 2);
  g.rect(x, y, w, 10, TIMBER[1]);
  g.rect(x + 1, y + 1, w - 2, 8, PLASTER[3]);
  g.rect(x + 1, y + 1, w - 2, 1, PLASTER[4]);
  g.rect(x + 3, y + 10, 1, 2, TIMBER[1]); g.rect(x + w - 4, y + 10, 1, 2, TIMBER[1]);
  const c = cx; const m = y + 5;
  if (icon === 'bowl') { g.rect(c - 5, m, 11, 2, VERM[2]); g.rect(c - 4, m + 2, 9, 1, VERM[1]); g.rect(c - 4, m - 1, 9, 1, '#f0d890'); g.line(c + 1, m - 1, c + 6, m - 4, WOOD[1]); g.line(c + 2, m - 1, c + 7, m - 3, WOOD[1]); }
  else if (icon === 'rice') { g.rect(c - 4, m - 3, 8, 7, STRAW[2]); g.rect(c - 4, m - 3, 8, 1, STRAW[3]); g.rect(c - 2, m - 4, 4, 1, STRAW[1]); g.rect(c - 1, m - 1, 2, 2, VERM[2]); }
  else if (icon === 'comb') { g.rect(c - 5, m - 2, 11, 2, WOOD[2]); for (let i = -5; i <= 5; i += 2) g.rect(c + i, m, 1, 3, WOOD[2]); g.set(c, m - 3, PETAL[0]); g.set(c - 1, m - 3, PETAL[1]); }
  else if (icon === 'fox') { foxMask(g, c - 2, m - 4, '#fffaf0', LACQ[2]); }
  else if (icon === 'lacquer') { g.oval(c, m, 4, 2, LACQ[2]); g.rect(c - 4, m - 2, 9, 1, LACQ[4]); g.set(c, m + 1, GOLD[2]); }
  else if (icon === 'umbrella') { g.rect(c - 5, m - 1, 11, 2, VERM[2]); g.rect(c - 3, m - 2, 7, 1, VERM[3]); g.rect(c, m + 1, 1, 4, WOOD[1]); g.set(c - 1, m + 4, WOOD[1]); }
  else if (icon === 'basket') { g.rect(c - 4, m - 1, 9, 4, STRAW[2]); for (let i = -4; i <= 4; i += 2) g.rect(c + i, m - 1, 1, 4, STRAW[0]); g.line(c - 3, m - 1, c, m - 4, STRAW[1]); g.line(c + 3, m - 1, c, m - 4, STRAW[1]); }
  else if (icon === 'inn') { g.rect(c - 9, m - 2, 18, 2, INDIGO[2]); g.rect(c - 9, m + 1, 18, 2, INDIGO[1]); g.oval(c, m, 3, 3, PLASTER[4]); g.oval(c + 1, m - 1, 2, 2, INDIGO[2]); }
  else { g.oval(c, m, 2, 2, VERM[2]); }
}

// A shop front. o: w (tiles), storeys, roof, upper ('mushiko' | 'balcony' | 'redBalcony' | 'lattice'), bays, sign,
// signX, wideSign, lanterns ([[x, 'red'|'white']...]), pines, seed, steam (x: a kitchen chimney with steam), flick.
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
  for (const [kind, span, bo] of o.bays) {
    lights.push(...bay(g, kind, bx, span, groundTop, y1, { seed: (o.seed ?? 1) + bx, flick: o.flick ?? 0, ...(bo ?? {}) }));
    bx += span * 16;
  }
  for (let x = 0; x <= W; x += 16) {
    const px = Math.min(W - 2, Math.max(0, x - 1));
    g.rect(px, groundTop - 2, 2, y1 - groundTop + 3, TIMBER[2]);
    g.rect(px, groundTop - 2, 1, y1 - groundTop + 3, TIMBER[3]);
  }
  g.rect(0, groundTop - 2, 2, y1 - groundTop + 3, TIMBER[1]);
  g.rect(W - 2, groundTop - 2, 2, y1 - groundTop + 3, TIMBER[1]);
  if (two) {
    g.rect(0, 22, W, 24, PLASTER[3]);
    for (let y = 24; y < 45; y++) for (let x = 2; x < W - 2; x++) if (r(o.seed * 31 + x * 7 + y * 13) < 0.06) g.set(x, y, PLASTER[2]);
    g.rect(0, 22, 3, 24, TIMBER[2]); g.rect(W - 3, 22, 3, 24, TIMBER[2]); g.rect(0, 22, 1, 24, TIMBER[3]);
    g.rect(0, 22, W, 2, TIMBER[1]);
    g.rect(3, 24, W - 6, 1, PLASTER[1]);
    const up = o.upper ?? 'mushiko';
    if (up === 'mushiko') {
      if (W >= 72) { mushiko(g, 9, 29, 22, 8); mushiko(g, W - 31, 29, 22, 8); } else mushiko(g, Math.floor(W / 2) - 13, 29, 26, 8);
    } else if (up === 'lattice') {
      for (const wx of W >= 72 ? [8, W - 30] : [Math.floor(W / 2) - 11]) {
        g.rect(wx, 28, 22, 11, TIMBER[2]); g.rect(wx + 1, 29, 20, 9, PLASTER[2]);
        for (let x = wx + 1; x < wx + 21; x += 4) g.rect(x, 29, 1, 9, TIMBER[3]);
        g.rect(wx + 1, 33, 20, 1, TIMBER[3]);
        g.rect(wx - 1, 39, 24, 3, WOOD[1]); g.rect(wx - 1, 39, 24, 1, WOOD[3]);
        for (let x = wx; x < wx + 22; x += 2) g.set(x, 38, LEAF[1 + (x % 3)]);
        for (let x = wx + 1; x < wx + 22; x += 5) { g.set(x, 37, VERM[3]); g.set(x + 2, 37, PETAL[1]); }
      }
      if (o.light) lights.push({ x: Math.floor(W / 2), y: 33, kind: 'paper' });
    } else {
      const red = up === 'redBalcony';
      g.rect(4, 26, W - 8, 18, TIMBER[2]);
      g.rect(5, 27, W - 10, 16, PLASTER[2]);
      for (let x = 5; x < W - 5; x += 4) g.rect(x, 27, 1, 16, TIMBER[3]);
      g.rect(5, 27, W - 10, 8, '#c8a868');
      for (let y = 27; y < 35; y += 2) g.rect(5, y, W - 10, 1, '#a88848');
      g.rect(5, 35, W - 10, 1, '#7a5a30');
      const rail = red ? VERM : [TIMBER[1], TIMBER[2], TIMBER[3], TIMBER[4], WOOD[3]];
      g.rect(2, 36, W - 4, 2, rail[2]); g.rect(2, 36, W - 4, 1, rail[3]);
      for (let x = 3; x < W - 3; x += 3) g.rect(x, 38, 1, 6, rail[1]);
      g.rect(2, 43, W - 4, 2, rail[2]);
      if (red) for (let x = 10; x < W - 6; x += 14) { chochin(g, x, 25, x % 28 === 10 ? 'red' : 'white', { h: 6, w: 5, cord: 1 }); lights.push({ x, y: 30, kind: 'lantern' }); }
      lights.push({ x: Math.floor(W / 2), y: 38, kind: 'paper' });
    }
    roofFront(g, 0, W - 1, 46, 53, R, { inset: 0, ridge: false, seed: o.seed * 5 });
    g.rect(0, 45, W, 1, PLASTER[1]);
    g.rect(2, 54, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
    roofFront(g, 1, W - 2, 6, 20, R, { inset: 3, seed: o.seed * 7 });
    g.rect(3, 21, W - 6, 1, TIMBER[0]);
  } else {
    roofFront(g, 1, W - 2, 8, 28, R, { inset: 3, seed: o.seed * 7 });
    g.rect(2, 29, W - 4, 1, TIMBER[0]);
    g.rect(2, 30, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
  }
  if (o.steam != null) {
    // A kitchen's little chimney on the roof, steam going up from it.
    const sx = o.steam; const f = o.flick ?? 0;
    g.rect(sx - 2, 2, 5, 6, TIMBER[2]); g.rect(sx - 3, 1, 7, 2, ROOFS.dark.conv); g.rect(sx - 3, 1, 7, 1, ROOFS.dark.hi);
    for (let k = 0; k < 4; k++) g.set(sx - 1 + ((k + f) % 3), -k * 2 + 0, SMOKE);
  }
  if (o.sign) signBoard(g, o.signX ?? Math.floor(W / 2), two ? 37 : 19, o.sign, o.wideSign);
  for (const [lx, col] of o.lanterns ?? []) {
    const p = chochin(g, lx, two ? 55 : 31, col, { h: 7, w: 5, cord: 2 });
    lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  }
  for (const px of o.pines ?? []) {
    g.rect(px - 3, H - 8, 7, 5, '#6a4a7a'); g.rect(px - 3, H - 8, 7, 1, '#8a6a9a'); g.rect(px - 2, H - 4, 5, 1, '#4a3058');
    g.oval(px, H - 12, 4, 2, LEAF[1]); g.oval(px - 1, H - 13, 2, 1, LEAF[3]); g.oval(px + 2, H - 15, 3, 1, LEAF[2]);
  }
  outlineLit(g);
  return { rows: done(g), lights, W, H };
}

const B = {};
const LIGHTS = {};
function addBuilding(name, o, flickFrames = 0) {
  const b = building(o);
  B[name] = b.rows;
  LIGHTS[name] = { lights: b.lights, W: b.W, H: b.H };
  if (flickFrames) B[`${name}__anim`] = [0, 1, 2, 1].slice(0, flickFrames).map((f) => building({ ...o, flick: f }).rows);
}
addBuilding('chwb_inn_5', { w: 5, roof: 'dark', upper: 'redBalcony', bays: [['koshi', 1], ['shut', 2], ['door', 1, { noren: 'indigo', mark: 'inn' }], ['koshi', 1]], sign: 'inn', wideSign: true, signX: 36, lanterns: [[44, 'white'], [68, 'white']], seed: 31 });
addBuilding('chwb_shop_general_5', { w: 5, roof: 'grey', upper: 'mushiko', bays: [['shop', 3, { goods: 'general', noren: 'green' }], ['door', 1, { noren: 'green' }], ['koshi', 1]], sign: 'basket', signX: 24, lanterns: [[48, 'red']], seed: 32 });
addBuilding('chwb_shop_noodles_4', { w: 4, roof: 'brown', upper: 'lattice', light: true, bays: [['koshi', 1], ['door', 1, { noren: 'red', mark: 'bowl' }], ['shop', 2, { goods: 'noodles', noren: 'white' }]], sign: 'bowl', signX: 46, lanterns: [[16, 'red']], steam: 50, seed: 33 }, 3);
addBuilding('chwb_shop_rice_4', { w: 4, storeys: 1, roof: 'brown', bays: [['shop', 3, { goods: 'rice', noren: 'ochre' }], ['koshi', 1]], sign: 'rice', signX: 24, seed: 34, pines: [58] });
addBuilding('chwb_shop_combs_4', { w: 4, roof: 'grey', upper: 'balcony', bays: [['koshi', 1], ['shop', 3, { goods: 'combs', noren: 'pink' }]], sign: 'comb', signX: 40, lanterns: [[16, 'white']], seed: 35 });
addBuilding('chwb_shop_masks_4', { w: 4, roof: 'dark', upper: 'mushiko', bays: [['shop', 2, { goods: 'masks', noren: 'plum' }], ['door', 1, { noren: 'plum' }], ['koshi', 1]], sign: 'fox', signX: 16, lanterns: [[40, 'red']], seed: 36 });
addBuilding('chwb_shop_lacquer_4', { w: 4, roof: 'grey', upper: 'lattice', bays: [['shop', 3, { goods: 'lacquer', noren: 'red' }], ['koshi', 1]], sign: 'lacquer', signX: 24, lanterns: [[56, 'red']], seed: 37 });
addBuilding('chwb_shop_paper_4', { w: 4, storeys: 1, roof: 'brown', bays: [['koshi', 1], ['shop', 3, { goods: 'paper', noren: 'sky' }]], sign: 'umbrella', signX: 40, seed: 38, pines: [6] });

// --- The inner town gate (6 wide): a roofed gate on two great posts, the passage open over the middle 4 tiles. ---
function gate() {
  const W = 96; const H = 92;
  const g = new Grid(W, H);
  const lights = [];
  const pL = 13; const pR = 79; // the great posts' left edges (each 5 wide)
  // The passage: stone steps going up into the dusk between lanterns.
  const top = 30;
  for (let y = top; y < H - 2; y++) {
    const t = (y - top) / (H - 2 - top);
    for (let x = pL + 5; x < pR; x++) {
      const step = Math.floor(t * 9);
      let c = step % 2 ? STONE[1] : STONE[2];
      if ((y - top) % Math.max(2, Math.round(2 + t * 4)) === 0) c = STONE[3];
      if (t < 0.18) c = '#3a2a30';
      g.set(x, y, c);
    }
  }
  // Far end: a glimpse of the castle street, a pale wall and a cherry, dim.
  g.rect(pL + 5, top, pR - pL - 5, 6, '#4a3a48'); g.rect(pL + 5, top + 6, pR - pL - 5, 2, '#6a5a64');
  for (let k = 0; k < 6; k++) g.oval(30 + k * 7, top + 4 - (k % 2), 4, 2, ['#c47ca0', '#e09ab8', '#b8608a'][k % 3]);
  // Side walls of the passage in shadow, and a toro lantern each side partway up.
  for (let y = top; y < H - 2; y++) { const t = (y - top) / (H - 2 - top); const ins = Math.round((1 - t) * 8); g.rect(pL + 5, y, ins, 1, '#2a1e22'); g.rect(pR - ins, y, ins, 1, '#2a1e22'); }
  for (const lx of [pL + 14, pR - 10]) {
    g.rect(lx - 1, 52, 3, 8, STONE[2]); g.rect(lx - 3, 50, 7, 2, STONE[3]); g.rect(lx - 2, 46, 5, 4, STONE[1]); g.rect(lx - 1, 47, 3, 2, FIRE[3]); g.rect(lx - 3, 44, 7, 2, STONE[3]);
    lights.push({ x: lx, y: 48, kind: 'fire' });
  }
  // The great posts: dark cedar on stone feet, iron bands.
  for (const x of [pL, pR]) {
    g.rect(x, 22, 5, H - 26, CEDAR[1]); g.rect(x, 22, 1, H - 26, CEDAR[3]); g.rect(x + 4, 22, 1, H - 26, CEDAR[0]);
    for (const y of [40, 62]) { g.rect(x, y, 5, 2, BLACK[2]); g.set(x + 2, y, GOLD[2]); }
    g.rect(x - 1, H - 5, 7, 5, STONE[2]); g.rect(x - 1, H - 5, 7, 1, STONE[4]);
  }
  // The plaster wall stubs either side, tile-coped.
  for (const [a, b] of [[0, pL - 1], [pR + 5, W - 1]]) {
    g.rect(a, 46, b - a + 1, H - 50, PLASTER[2]); g.rect(a, 46, b - a + 1, 2, PLASTER[0]);
    g.rect(a, H - 6, b - a + 1, 6, STONE[2]); g.rect(a, H - 6, b - a + 1, 1, STONE[4]);
    for (let y = 40; y < 46; y++) for (let x = a; x <= b; x++) { let c = y < 42 ? TILE[3] : y < 44 ? TILE[2] : TILE[1]; if (x % 4 === 1) c = TILE[1]; g.set(x, y, c); }
    g.rect(a, 39, b - a + 1, 1, TILE[3]);
  }
  // The tie-beam under the roof, black lacquer with gold studs, a white lantern hung each side of the opening.
  g.rect(pL - 2, 22, pR - pL + 9, 5, BLACK[1]); g.rect(pL - 2, 22, pR - pL + 9, 1, BLACK[3]); g.rect(pL - 2, 26, pR - pL + 9, 1, BLACK[0]);
  for (let x = pL + 2; x < pR + 4; x += 8) g.set(x, 24, GOLD[2]);
  // A plaque in the middle of the beam.
  g.rect(40, 20, 16, 9, TIMBER[1]); g.rect(41, 21, 14, 7, GOLD[1]); g.rect(42, 22, 12, 5, BLACK[1]); g.rect(44, 23, 1, 3, GOLD[3]); g.rect(47, 23, 3, 1, GOLD[3]); g.rect(48, 24, 1, 2, GOLD[3]); g.rect(51, 23, 1, 3, GOLD[3]);
  for (const lx of [pL + 9, pR - 4]) { const p = chochin(g, lx, 27, 'white', { h: 9, w: 7, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  // The roof: a broad tiled roof with turned-up ends and a ridge with end tiles.
  roofFront(g, 2, W - 3, 9, 20, ROOFS.dark, { inset: 4, seed: 91, petals: 0.03 });
  g.rect(4, 21, W - 8, 1, TIMBER[0]);
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}
const GATE = gate();

// --- Red stalls (yatai), 3 wide, in the chwk_ kit's style. ---
const STALLS = {
  noodles: { roof: 'tile', cloth: CREAM, mon: LACQ[2] },
  pickles: { roof: 'cedar', cloth: ['#3a5a3a', '#4e7a4a', '#6a9a5c', '#90ba78'], mon: CREAM[3] },
  brolly: { roof: 'tile', cloth: CREAM, mon: LACQ[2] },
  brolly_sold: { roof: 'tile', cloth: CREAM, mon: LACQ[2] },
  fish: { roof: 'cedar', cloth: INDIGO, mon: CREAM[3] },
};
function stallBody(g, W, H, S, seed, lights, { roof = true, roofHalf = false, cloth = true } = {}) {
  for (const x of [2, 43]) {
    g.rect(x, 15, 3, H - 16, LACQ[2]); g.rect(x, 15, 1, H - 16, LACQ[4]); g.rect(x + 2, 15, 1, H - 16, LACQ[0]);
    g.rect(x, 24, 3, 1, GOLD[2]); g.rect(x, H - 6, 3, 2, GOLD[1]); g.set(x, H - 6, GOLD[3]);
  }
  if (roof) {
    const R = S.roof === 'tile' ? TILE : CEDAR;
    for (let y = 3; y <= 13; y++) {
      const ins = Math.round((13 - y) * 0.45);
      for (let x = ins; x <= W - 1 - ins; x++) {
        if (y === 13 && (x < 2 || x > W - 3)) continue;
        if (roofHalf && x > W / 2) continue;
        let c = y <= 5 ? R[3] : y <= 9 ? R[2] : R[1];
        if (S.roof === 'tile') { if (x % 4 === 1) c = y <= 5 ? R[2] : R[1]; if (x % 4 === 3 && y <= 9) c = R[4 - (y > 5 ? 1 : 0)]; if (y === 13) c = x % 4 === 3 ? R[4] : R[2]; } else { if (x % 3 === 0) c = R[y <= 5 ? 2 : 0]; if (y % 4 === 1) c = R[1]; if (y === 13) c = R[3]; }
        g.set(x, y, c);
      }
    }
    if (!roofHalf) { g.set(0, 11, R[2]); g.set(1, 12, R[3]); g.set(W - 1, 11, R[1]); g.set(W - 2, 12, R[2]); }
    g.rect(4, 1, W - 8, 3, LACQ[2]); g.rect(4, 1, W - 8, 1, LACQ[4]); g.rect(4, 3, W - 8, 1, LACQ[0]);
    g.rect(3, 0, 2, 4, GOLD[2]); g.rect(W - 5, 0, 2, 4, GOLD[1]); g.set(3, 0, GOLD[3]);
    petalsOn(g, 0, W - 1, 3, 12, seed, 0.03);
  } else {
    // A bare ridge beam only, the rafters showing.
    g.rect(4, 1, W - 8, 3, LACQ[2]); g.rect(4, 1, W - 8, 1, LACQ[4]); g.rect(4, 3, W - 8, 1, LACQ[0]);
    for (let x = 6; x < W - 5; x += 6) g.line(x, 4, x + (x < W / 2 ? -3 : 3), 13, WOOD[2]);
  }
  g.rect(2, 14, W - 4, 2, LACQ[3]); g.rect(2, 15, W - 4, 1, LACQ[1]);
  for (let x = 5; x < W - 3; x += 6) g.set(x, 14, GOLD[3]);
  if (cloth) {
    g.rect(5, 16, 38, 6, S.cloth[1]); g.rect(5, 16, 38, 1, S.cloth[0]); g.rect(5, 17, 38, 1, S.cloth[3]);
    for (let x = 5; x < 43; x++) { const flap = Math.floor((x - 5) / 9.5); g.set(x, 22, (x + flap) % 9 === 4 || (x - 5) % 9.5 < 1 ? null : S.cloth[0]); }
    for (const x of [14, 24, 33]) g.rect(x, 20, 1, 3, S.cloth[0]);
    for (const cx of [9, 19, 29, 38]) { g.rect(cx, 18, 3, 3, S.mon); g.set(cx + 1, 19, S.cloth[1]); }
  }
  g.rect(1, 39, W - 2, 3, BLACK[1]); g.rect(1, 39, W - 2, 1, BLACK[3]); g.rect(1, 41, W - 2, 1, BLACK[0]);
  for (let y = 42; y < H - 1; y++) for (let x = 5; x < W - 5; x++) {
    const k = (x - 5) % 8;
    g.set(x, y, y === 42 ? LACQ[0] : k === 0 ? LACQ[1] : k === 1 ? LACQ[4] : y > H - 6 ? LACQ[2] : LACQ[3]);
  }
  g.rect(5, H - 5, W - 10, 1, LACQ[1]); g.rect(5, H - 2, W - 10, 1, LACQ[0]);
  for (let x = 8; x < W - 6; x += 8) g.set(x, H - 3, GOLD[2]);
}
function plaque(g, icon) {
  g.rect(17, 44, 14, 10, CREAM[2]); g.rect(17, 44, 14, 1, CREAM[3]); g.rect(17, 53, 14, 1, CREAM[0]); g.rect(17, 44, 1, 10, CREAM[3]); g.rect(30, 44, 1, 10, CREAM[0]);
  const ix = 24; const iy = 49;
  if (icon === 'bowl') { g.rect(ix - 4, iy, 9, 2, VERM[2]); g.rect(ix - 3, iy + 2, 7, 1, VERM[1]); g.rect(ix - 3, iy - 1, 7, 1, '#f0d890'); g.line(ix + 1, iy - 1, ix + 4, iy - 4, WOOD[1]); }
  else if (icon === 'radish') { g.rect(ix - 1, iy - 2, 3, 6, CREAM[3]); g.set(ix, iy + 4, CREAM[1]); g.rect(ix - 2, iy - 4, 2, 2, MOSS[1]); g.rect(ix + 1, iy - 4, 2, 2, MOSS[2]); }
  else if (icon === 'brolly') { g.rect(ix - 4, iy - 2, 9, 2, VERM[2]); g.rect(ix - 2, iy - 3, 5, 1, VERM[3]); g.rect(ix, iy, 1, 4, WOOD[1]); g.set(ix + 2, iy - 2, '#fffaf0'); g.set(ix + 2, iy - 1, BLACK[0]); }
  else if (icon === 'fish') { g.rect(ix - 3, iy, 6, 2, '#c8803c'); g.set(ix + 3, iy - 1, '#c8803c'); g.set(ix + 3, iy + 2, '#c8803c'); g.set(ix - 2, iy, BLACK[0]); g.line(ix - 5, iy + 3, ix + 5, iy - 3, WOOD[3]); }
}
function redYatai(kind, f = 0) {
  const S = STALLS[kind];
  const W = 48; const H = 60;
  const g = new Grid(W, H);
  const lights = [];
  const seed = kind.length * 41 + kind.charCodeAt(0);
  g.rect(4, 17, 40, 24, '#2a1614');
  g.rect(4, 17, 40, 3, '#1a0c0e');
  g.rect(4, 31, 40, 1, LACQ[1]); g.rect(4, 32, 40, 1, '#1a0c0e');
  if (kind === 'noodles') {
    // Two big pots steaming over a fire, bowls stacked, ladles hung up.
    for (const cx of [13, 27]) { g.rect(cx - 6, 35, 13, 4, BLACK[1]); g.rect(cx - 6, 35, 13, 1, FIRE[2]); g.oval(cx, 32, 6, 3, BLACK[2]); g.rect(cx - 5, 30, 11, 1, BLACK[3]); g.rect(cx - 4, 31, 9, 1, cx === 13 ? '#c89a5a' : '#e8d0a0'); }
    for (let k = 0; k < 7; k++) g.set(10 + k * 3 + (f % 2), 27 - (k % 3) * 2 - f, SMOKE);
    for (let k = 0; k < 4; k++) g.set(12 + k * 5, 22 - (k % 2) - f, 'rgba(255,255,255,0.32)');
    for (let k = 0; k < 3; k++) { g.rect(36, 36 - k * 2, 6, 2, k % 2 ? PLASTER[3] : VERM[2]); g.rect(36, 36 - k * 2, 6, 1, k % 2 ? PLASTER[4] : VERM[3]); }
    for (const x of [35, 39]) { g.rect(x, 21, 1, 7, WOOD[2]); g.rect(x - 1, 28, 3, 2, WOOD[1]); }
    lights.push({ x: 20, y: 36, kind: 'fire' });
  } else if (kind === 'pickles') {
    // Crocks and a cask of pickles, dried radishes strung from the eave.
    for (const [cx, c] of [[10, '#8a5a3a'], [19, '#6a4a3a'], [28, '#9a6a44']]) { g.oval(cx, 34, 4, 4, c); g.rect(cx - 3, 30, 7, 1, '#c8a070'); g.oval(cx, 30, 3, 1, '#d8c068'); g.set(cx - 2, 33, '#b88a5c'); }
    g.rect(34, 28, 8, 11, WOOD[2]); for (let y = 30; y < 39; y += 4) g.rect(34, y, 8, 1, BLACK[2]); g.rect(34, 28, 8, 1, WOOD[4]); g.rect(35, 27, 6, 1, '#c8d040');
    for (let k = 0; k < 9; k++) { const x = 7 + k * 4; g.rect(x, 21, 1, 4 + (k % 2) * 2, '#e8e0c8'); g.set(x, 20, MOSS[1]); }
  } else if (kind === 'brolly' || kind === 'brolly_sold') {
    if (kind === 'brolly') {
      // Little red umbrellas on sticks, each with one painted eye, stood in a rack.
      for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) {
        const x = 8 + k * 6 + row * 3; const y = row ? 37 : 29;
        g.rect(x, y - 4, 1, 5, WOOD[3]);
        g.rect(x - 2, y - 6, 5, 2, k % 3 === 2 ? LACQ[2] : VERM[2]); g.rect(x - 1, y - 7, 3, 1, VERM[3]);
        g.set(x + 1, y - 6, '#fffaf0'); g.set(x + 1, y - 5, BLACK[0]);
      }
    } else {
      // Sold out: the rack bare, one stick lying flat, a card propped on the counter.
      for (let k = 0; k < 6; k++) g.rect(8 + k * 6, 33, 1, 4, WOOD[1]);
      g.line(10, 37, 26, 36, WOOD[3]);
      g.rect(30, 30, 11, 8, CREAM[3]); g.rect(30, 30, 11, 1, PLASTER[4]); g.rect(32, 32, 7, 1, LACQ[2]); g.rect(32, 34, 5, 1, BLACK[2]); g.rect(32, 36, 6, 1, BLACK[2]);
    }
  } else if (kind === 'fish') {
    // Fish grilling on skewers round a charcoal bed, a basket of more.
    g.rect(8, 35, 28, 4, BLACK[1]); for (let x = 9; x < 35; x++) g.set(x, 35, x % 3 ? FIRE[1 + ((x + f) % 2)] : FIRE[3]);
    for (let k = 0; k < 6; k++) { const x = 11 + k * 4; g.line(x, 38, x + 1, 25, WOOD[3]); g.rect(x, 27, 2, 6, '#9aa0a8'); g.set(x, 27, '#d8dce0'); g.set(x + 1, 32, '#c8803c'); }
    for (let k = 0; k < 4; k++) g.set(12 + k * 6 + f, 22 - (k % 2) - f, SMOKE);
    g.oval(40, 35, 3, 3, STRAW[1]); g.rect(37, 32, 7, 1, STRAW[3]); g.set(39, 33, '#9aa0a8'); g.set(41, 33, '#b8c0c8');
    lights.push({ x: 22, y: 36, kind: 'fire' });
  }
  stallBody(g, W, H, S, seed, lights);
  plaque(g, { noodles: 'bowl', pickles: 'radish', brolly: 'brolly', brolly_sold: 'brolly', fish: 'fish' }[kind]);
  for (const [x, col] of [[8, 'red'], [39, kind === 'pickles' || kind === 'fish' ? 'white' : 'red']]) {
    const p = chochin(g, x, 16, col, { h: 7, w: 5, cord: 1 });
    lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  }
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- A bare stall frame, and a half-roofed one (the festival still going up, by day). ---
function stallFrame() {
  const W = 48; const H = 60; const g = new Grid(W, H);
  stallBody(g, W, H, STALLS.brolly, 77, [], { roof: false, cloth: false });
  // The hammer and the note on the counter.
  g.rect(14, 36, 9, 2, WOOD[3]); g.rect(21, 34, 4, 5, BLACK[2]); g.rect(21, 34, 4, 1, BLACK[3]);
  g.rect(28, 34, 8, 6, PLASTER[4]); g.rect(30, 36, 4, 1, BLACK[2]); g.rect(30, 38, 3, 1, BLACK[2]);
  g.rect(6, 33, 3, 6, WOOD[2]); g.rect(39, 30, 2, 9, WOOD[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function stallHalf() {
  const W = 48; const H = 60; const g = new Grid(W, H);
  g.rect(4, 17, 40, 24, '#2a1614');
  stallBody(g, W, H, STALLS.noodles, 78, [], { roofHalf: true, cloth: false });
  // The other half of the canvas, folded very neatly on the counter.
  for (let k = 0; k < 4; k++) { g.rect(26, 35 - k * 2, 14, 2, k % 2 ? CREAM[2] : LACQ[3]); g.rect(26, 35 - k * 2, 14, 1, k % 2 ? CREAM[3] : LACQ[4]); }
  for (let x = 28; x < 47; x += 6) g.line(x, 4, x + 3, 13, WOOD[2]);
  g.rect(5, 16, 18, 6, CREAM[1]); g.rect(5, 16, 18, 1, CREAM[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The fortune booth (2 wide): a little purple booth, curtains, a slip-box, fortunes tied to a string. ---
function fortune() {
  const W = 32; const H = 52; const g = new Grid(W, H);
  const lights = [];
  // Roof: a little purple hood with gold edging.
  for (let y = 4; y <= 11; y++) { const ins = Math.round((11 - y) * 0.6); g.rect(1 + ins, y, W - 2 - ins * 2, 1, y < 7 ? PURPLE[3] : PURPLE[2]); }
  g.rect(1, 11, W - 2, 1, GOLD[2]); g.rect(12, 1, 8, 3, PURPLE[2]); g.set(15, 0, GOLD[3]); g.set(16, 0, GOLD[2]);
  // Box: purple panels, the curtain parted in the middle, the dark gap.
  g.rect(3, 12, W - 6, H - 15, PURPLE[1]);
  g.rect(7, 13, W - 14, 18, '#140a1c');
  for (let y = 13; y < 31; y++) { const t = (y - 13) / 18; const op = Math.round(2 + t * 4); g.rect(7, y, op, 1, PURPLE[3]); g.rect(W - 7 - op, y, op, 1, PURPLE[3]); g.set(7 + op - 1, y, PURPLE[2]); g.set(W - 7 - op, y, PURPLE[2]); }
  g.rect(14, 22, 4, 3, '#f4d0b0'); g.set(13, 23, '#f4d0b0'); // a hand, palm up, waiting
  // Stars on the panels.
  for (const [x, y] of [[5, 16], [26, 19], [5, 36], [26, 40]]) { g.set(x, y, GOLD[3]); g.set(x - 1, y, GOLD[1]); g.set(x + 1, y, GOLD[1]); g.set(x, y - 1, GOLD[1]); g.set(x, y + 1, GOLD[1]); }
  // The counter and the slip-box.
  g.rect(2, 31, W - 4, 3, BLACK[1]); g.rect(2, 31, W - 4, 1, BLACK[3]);
  g.rect(18, 26, 7, 5, WOOD[3]); g.rect(18, 26, 7, 1, WOOD[4]); g.rect(20, 27, 3, 1, BLACK[0]);
  // A string of fortunes tied on, flapping, down the right post.
  g.line(W - 2, 12, W - 2, 44, TIMBER[1]);
  for (let k = 0; k < 6; k++) { const y = 15 + k * 5; g.rect(W - 2, y, 2, 3, PLASTER[4]); g.set(W - 1, y + 3, PLASTER[2]); }
  g.rect(8, 37, 16, 8, CREAM[3]); g.rect(8, 37, 16, 1, PLASTER[4]); g.rect(10, 39, 12, 1, PURPLE[2]); g.rect(10, 41, 9, 1, BLACK[2]); g.rect(10, 43, 7, 1, BLACK[2]);
  const p = chochin(g, 3, 12, 'white', { h: 6, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- The festival board (2 wide): a plank board under a little roof, posters on it. ---
function noticeBoard() {
  const W = 32; const H = 44; const g = new Grid(W, H);
  for (const x of [3, 26]) { g.rect(x, 6, 3, H - 7, CEDAR[2]); g.rect(x, 6, 1, H - 7, CEDAR[4]); g.rect(x - 1, H - 3, 5, 3, STONE[2]); }
  g.rect(2, 10, W - 4, 22, CEDAR[1]); for (let y = 12; y < 32; y += 4) g.rect(2, y, W - 4, 1, CEDAR[0]);
  // The grand-prize poster, big, gold edged; smaller bills round it.
  g.rect(9, 11, 14, 18, CREAM[3]); g.rect(9, 11, 14, 1, GOLD[2]); g.rect(9, 28, 14, 1, GOLD[1]); g.rect(9, 11, 1, 18, GOLD[2]); g.rect(22, 11, 1, 18, GOLD[1]);
  g.oval(16, 16, 3, 3, GOLD[2]); g.oval(16, 16, 1, 1, LACQ[2]); g.rect(11, 21, 10, 1, LACQ[2]); g.rect(11, 23, 8, 1, BLACK[2]); g.rect(11, 25, 9, 1, BLACK[2]);
  g.rect(4, 13, 4, 6, PLASTER[3]); g.rect(4, 15, 3, 1, BLACK[2]); g.rect(24, 14, 4, 5, NOREN.pink[3]); g.rect(24, 16, 3, 1, BLACK[2]); g.rect(4, 22, 4, 7, PLASTER[4]); g.rect(5, 24, 2, 1, INDIGO[2]); g.rect(24, 21, 5, 6, PLASTER[3]);
  // The roof.
  for (let y = 2; y <= 8; y++) { const ins = Math.round((8 - y) * 0.5); for (let x = ins; x < W - ins; x++) g.set(x, y, x % 4 === 1 ? TILE[1] : y < 5 ? TILE[3] : TILE[2]); }
  g.rect(0, 9, W, 1, TIMBER[1]); g.rect(4, 1, W - 8, 1, TILE[1]);
  petalsOn(g, 0, W - 1, 2, 8, 404, 0.06);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Crates, bales, goods, a cart. ---
function crate(g, x, y, w, h, stamp) {
  g.rect(x, y, w, h, WOOD[2]); g.rect(x, y, w, 1, WOOD[4]); g.rect(x, y + h - 1, w, 1, WOOD[0]);
  g.rect(x, y, 1, h, WOOD[3]); g.rect(x + w - 1, y, 1, h, WOOD[1]);
  for (let yy = y + 3; yy < y + h - 1; yy += 3) g.rect(x + 1, yy, w - 2, 1, WOOD[1]);
  g.line(x + 1, y + 1, x + w - 2, y + h - 2, WOOD[1]);
  g.rect(x + Math.floor(w / 2) - 3, y + Math.floor(h / 2) - 1, 7, 3, CREAM[2]); g.rect(x + Math.floor(w / 2) - 2, y + Math.floor(h / 2), 5, 1, stamp);
}
function crates(wide) {
  const W = wide ? 32 : 16; const H = wide ? 30 : 26; const g = new Grid(W, H);
  if (wide) { crate(g, 1, H - 13, 15, 12, LACQ[2]); crate(g, 16, H - 13, 15, 12, INDIGO[2]); crate(g, 7, H - 24, 15, 11, BLACK[2]); g.rect(25, H - 19, 5, 6, LACQ[3]); g.rect(25, H - 19, 5, 1, LACQ[4]); }
  else { crate(g, 1, H - 13, 14, 12, LACQ[2]); crate(g, 2, H - 24, 12, 11, INDIGO[2]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function riceBales() {
  const W = 32; const H = 28; const g = new Grid(W, H);
  const bale = (cx, cy, rx, ry, s) => {
    g.oval(cx, cy, rx, ry, STRAW[1]); g.oval(cx - 1, cy - 1, rx - 1, ry - 1, STRAW[2]);
    for (let x = cx - rx + 1; x < cx + rx; x += 2) g.set(x, cy - ry + 1 + ((x + s) % 2), STRAW[3]);
    for (const dx of [-Math.floor(rx / 2), Math.floor(rx / 2)]) g.rect(cx + dx, cy - ry, 1, ry * 2 + 1, STRAW[0]);
  };
  bale(9, 20, 8, 6, 1); bale(23, 20, 8, 6, 2); bale(16, 11, 8, 6, 3);
  // A paper streamer tucked in each, like a flower in a hat.
  for (const [x, y, c] of [[11, 13, VERM[2]], [25, 13, NOREN.sky[2]], [18, 4, NOREN.pink[2]]]) { g.rect(x, y - 4, 1, 5, c); g.set(x + 1, y - 4, c); g.set(x + 2, y - 3, c); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function goodsStep() {
  const W = 32; const H = 30; const g = new Grid(W, H);
  // A low bench, baskets and a crock on it, brooms leaning, a sack at the foot.
  g.rect(1, 18, 30, 3, WOOD[3]); g.rect(1, 18, 30, 1, WOOD[4]); g.rect(2, 21, 2, 8, WOOD[1]); g.rect(28, 21, 2, 8, WOOD[1]);
  for (const cx of [7, 16]) { g.oval(cx, 15, 4, 3, STRAW[2]); g.rect(cx - 4, 12, 9, 1, STRAW[3]); for (let x = cx - 3; x <= cx + 3; x += 2) g.rect(x, 13, 1, 4, STRAW[0]); }
  g.set(6, 11, VERM[2]); g.set(8, 11, '#f0a040'); g.set(15, 11, MOSS[2]); g.set(17, 11, MOSS[1]);
  g.oval(24, 14, 3, 4, '#7a4a3a'); g.rect(22, 10, 5, 1, '#a06a4e');
  for (const x of [28, 30]) { g.line(x, 2, x - 2, 16, WOOD[3]); g.rect(x - 4, 16, 5, 10, STRAW[2]); for (let k = 0; k < 5; k++) g.set(x - 4 + k, 26, STRAW[0]); }
  g.oval(12, 26, 6, 3, CREAM[1]); g.rect(9, 22, 7, 2, CREAM[2]); g.set(12, 22, STRAW[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function carpCart() {
  const W = 32; const H = 34; const g = new Grid(W, H);
  g.rect(2, 18, 26, 7, WOOD[2]); g.rect(2, 18, 26, 1, WOOD[4]); g.rect(2, 24, 26, 1, WOOD[0]);
  g.line(27, 20, 31, 14, WOOD[3]);
  for (const cx of [8, 22]) { g.oval(cx, 28, 5, 5, WOOD[1]); g.oval(cx, 28, 3, 3, WOOD[3]); g.oval(cx, 28, 1, 1, BLACK[1]); }
  // Paper carp heaped up, red, gold, blue, mouths open.
  const cols = [[LACQ[2], LACQ[4]], [GOLD[2], GOLD[3]], [INDIGO[2], INDIGO[3]], [LACQ[3], CREAM[3]], [NOREN.pink[2], NOREN.pink[3]]];
  for (let k = 0; k < 7; k++) {
    const x = 4 + (k % 4) * 6 + (k > 3 ? 3 : 0); const y = 14 - (k > 3 ? 5 : 0) + (k % 2);
    const c = cols[k % 5];
    g.oval(x + 3, y, 4, 2, c[0]); g.rect(x + 1, y - 1, 5, 1, c[1]); g.set(x + 7, y - 1, c[0]); g.set(x + 7, y + 1, c[0]);
    g.oval(x, y, 1, 1, PLASTER[4]); g.set(x, y, BLACK[0]); g.set(x - 1, y, '#2a1614');
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function ladderPost() {
  const W = 24; const H = 64; const g = new Grid(W, H);
  // A lantern post: a cedar pole, a bracket arm, a big paper lamp not yet hung right.
  g.rect(9, 10, 3, H - 13, CEDAR[2]); g.rect(9, 10, 1, H - 13, CEDAR[4]); g.rect(7, H - 4, 7, 4, STONE[2]); g.rect(7, H - 4, 7, 1, STONE[4]);
  g.rect(9, 12, 12, 2, CEDAR[1]);
  chochin(g, 19, 14, 'red', { h: 8, w: 6, cord: 1 });
  // The ladder leaning on it, and a pair of boots at the top.
  g.line(1, H - 2, 7, 12, WOOD[3]); g.line(5, H - 2, 11, 14, WOOD[2]);
  for (let y = H - 6; y > 16; y -= 5) { const t = (H - 2 - y) / (H - 14); g.line(Math.round(1 + t * 6), y, Math.round(5 + t * 6), y, WOOD[4]); }
  // (Whoever is up it: only the legs show, the rest is lost in the lamp.)
  g.rect(5, 0, 8, 4, INDIGO[2]); g.rect(5, 0, 8, 1, INDIGO[3]);
  g.rect(5, 4, 3, 6, INDIGO[1]); g.rect(5, 4, 1, 6, INDIGO[2]); g.rect(10, 3, 3, 6, INDIGO[1]); g.rect(10, 3, 1, 6, INDIGO[2]);
  g.rect(3, 10, 5, 2, BLACK[1]); g.set(3, 10, BLACK[3]); g.rect(10, 9, 5, 2, BLACK[1]); g.set(14, 9, BLACK[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function umbrellas() {
  const W = 32; const H = 22; const g = new Grid(W, H);
  brollyOpen(g, 9, 13, 8, [VERM[1], VERM[2], VERM[3], CREAM[3]], 0.3);
  brollyOpen(g, 23, 12, 7, [INDIGO[1], INDIGO[2], INDIGO[3], CREAM[3]], 1.1);
  brollyOpen(g, 16, 17, 6, [GOLD[1], GOLD[2], GOLD[3], CREAM[3]], 0.7);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The sprites ---
const Y = Object.fromEntries(Object.keys(STALLS).map((k) => [k, redYatai(k, 0)]));
const FORTUNE = fortune();
export const CHWB_PROP_SPRITES = {
  ...Object.fromEntries(Object.entries(B).filter(([k]) => !k.endsWith('__anim'))),
  chwb_gate_6: GATE.rows,
  ...Object.fromEntries(Object.entries(Y).map(([k, v]) => [`chwb_yatai_${k}`, v.rows])),
  chwb_stall_frame: stallFrame(),
  chwb_stall_half: stallHalf(),
  chwb_fortune: FORTUNE.rows,
  chwb_notice_board: noticeBoard(),
  chwb_crate: crates(false), chwb_crates: crates(true),
  chwb_rice_bales: riceBales(),
  chwb_goods_step: goodsStep(),
  chwb_carp_cart: carpCart(),
  chwb_ladder_post: ladderPost(),
  chwb_umbrellas: umbrellas(),
};
// Animations (named after the export): the noodle shop's steam, the noodle and fish stalls' steam and coals.
export const CHWB_SHOP_NOODLES_4_SPRITES = Object.fromEntries(B.chwb_shop_noodles_4__anim.map((rows, i) => [`f${i + 1}`, rows]));
export const CHWB_YATAI_NOODLES_SPRITES = { f1: redYatai('noodles', 0).rows, f2: redYatai('noodles', 1).rows };
export const CHWB_YATAI_FISH_SPRITES = { f1: redYatai('fish', 0).rows, f2: redYatai('fish', 1).rows };

export const CHWB_FOOTPRINTS = {
  chwb_inn_5: 5, chwb_shop_general_5: 5, chwb_shop_noodles_4: 4, chwb_shop_rice_4: 4, chwb_shop_combs_4: 4,
  chwb_shop_masks_4: 4, chwb_shop_lacquer_4: 4, chwb_shop_paper_4: 4, chwb_gate_6: 6,
  ...Object.fromEntries(Object.keys(STALLS).map((k) => [`chwb_yatai_${k}`, 3])),
  chwb_stall_frame: 3, chwb_stall_half: 3, chwb_fortune: 2, chwb_notice_board: 2, chwb_crate: 1, chwb_crates: 2,
  chwb_rice_bales: 2, chwb_goods_step: 2, chwb_carp_cart: 2, chwb_ladder_post: 1, chwb_umbrellas: 2,
};

// --- What glows at night (lamplight.js reads this by sprite name). ---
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
  if (lights.some((l) => l.kind === 'lantern')) out.push({ dy: -8, pool: Math.min(96, W + 30), strength: 0.28, flicker: 0.3, color: LANTERN_C });
  return out;
}
export const CHWB_GLOWS = {
  ...Object.fromEntries(Object.entries(LIGHTS).map(([k, v]) => [k, glowsFrom(v.lights, v.W, v.H)])),
  chwb_gate_6: glowsFrom(GATE.lights, GATE.W, GATE.H),
  ...Object.fromEntries(Object.entries(Y).map(([k, v]) => [`chwb_yatai_${k}`, glowsFrom(v.lights, v.W, v.H).concat([{ dy: -16, pool: 66, strength: 0.34, flicker: 0.3, color: WARM }])])),
  chwb_fortune: glowsFrom(FORTUNE.lights, FORTUNE.W, FORTUNE.H).concat([{ dy: -20, bloom: 8, strength: 0.4, flicker: 0.6, color: '200, 150, 255' }]),
  chwb_ladder_post: [{ dx: 7, dy: -42, bloom: 9, strength: 0.75, flicker: 0.5, color: LANTERN_C }, { dy: -10, pool: 40, strength: 0.22, flicker: 0.3, color: LANTERN_C }],
};
