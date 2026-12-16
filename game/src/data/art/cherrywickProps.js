// Props for CHERRYWICK, chapter 7's festival town (the day streets ww_* and the festival night fn_*, as they are
// rebuilt; the sample room is ww_2 and its night fn_6). A Japanese spring-festival town in the valley's own style:
// dark timber townhouses with lattice fronts and white plaster upstairs under deep grey or brown tile roofs, noren in
// the doorways, food stalls, red-and-white paper lanterns, banners, carp streamers, a drum tower, cherry trees in full
// bloom. Drawn with ashProps.js's Grid (16 pixels to a tile, standing on the bottom edge, centred over the footprint),
// own colour characters (U+2600 to U+27FF, CHW_PALETTE, merged into PROP_PALETTE in props.js). Every id starts `chw_`.
// The ground is cherrywickTiles.js (`tileLook: 'blossom', town: 'cherrywick'`). (draft, 15 Dec 2026)
//
// BUILDINGS (all `walkable: true, decor: true`, laid on the wall row over solid `a` tiles; a `D` tile under each door
// you can go in by). 2-storey ones are 6 tiles tall, 1-storey ones 4.5. The door column is counted from the left.
//   chw_house_4         2-storey house, 4 wide, shut lattice doors, slatted upstairs window (no way in)
//   chw_house_5         2-storey house, 5 wide, balcony upstairs with a blind, brown roof (no way in)
//   chw_house_low_4     1-storey house, 4 wide, brown roof, potted pines (no way in)
//   chw_door_4          2-storey house, 4 wide, an open doorway with an indigo noren at column 1
//   chw_door_5          2-storey house, 5 wide, open doorway with a red noren at column 2, lanterns either side
//   chw_shop_tools_4    file-and-hammer shop, open front across columns 0-2 (shut), green valance
//   chw_shop_knives_4   knife shop, open front, knife sign on the eave (no way in)
//   chw_armourer_4      the armourer: door at column 2 (plum noren), armour in the window, helmet sign
//   chw_shop_shut_5     a shop shuttered for the festival, brown roof (no way in)
//   chw_smithy_4        a smithy, open front with the hearth glowing (animated), smoke vent on the roof
//   chw_teahouse_5      two-storey teahouse: red balcony, lanterns all along, teacup sign (no way in)
//   chw_forge_7         Billet's forge, 7 wide: big roof, smoke vent, hearth bays at 0-2, door at columns 4-5 (animated)
//   chw_eave_lanterns   (decor, 4 wide) a string of red and white lanterns nailed under a 2-storey eave: put it on
//                       the wall row AFTER the building in the props list
// FESTIVAL (stalls 3 wide, solid; give them glows at night: CHW_GLOWS does it by sprite name in lamplit rooms)
//   chw_yatai_takoyaki, _ringo (candy apples), _kakigori (shaved ice), _yakizakana (grilled fish, coals),
//   _kingyo (goldfish tubs), _omen (fox and other masks on pegs), _wanage (ring toss), _dango
//   chw_chochin_line (5 wide; animation) red and white lanterns on a rope between two posts: `walkable: true,
//                    solidSides: 6` so you walk under the rope; chw_chochin_line_3 the same, 3 wide
//   chw_nobori_a / _b / _c (1; animation) a tall banner on a pole (red, indigo, white)
//   chw_koinobori (1, drawn 3 wide; animation) pole, arrow wheel, five-colour streamer, three carp
//   chw_yagura (5) the drum tower: red-and-white curtain, lanterns, a taiko on top
//   chw_bench_red (2) a red-felt bench under a red parasol
// NATURE AND STREET
//   chw_cherry_a (1, crown 4 wide) / chw_cherry_b (1, crown 3 wide) cherry trees in full bloom
//   chw_toro (1) a stone lantern; chw_andon (1) a paper street lamp on a post; chw_torii (4, `walkable: true,
//   solidSides: 16`) a vermilion shrine gate; chw_shrine (3) a little shrine with a rope and bell; chw_kitsune (1)
//   a stone fox with a red bib; chw_sake (2) straw-wrapped sake barrels; chw_buckets (1) red fire buckets;
//   chw_pots (1) potted plants; chw_sign_stand (1) a standing menu board; chw_fence (2) a low bamboo fence
//   chw_quench (1; animation) a smith's quench tub, steaming; chw_blade_rack (1) a rack of finished blades
//   chw_petals_a (2) / chw_petals_b (1) / chw_puddle (2): flat (`walkable: true, decor: true, flat: true`)

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHW_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x2600;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x27ff) throw new Error(`cherrywickProps.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHW_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const TIMBER = ['#22160f', '#33221a', '#4a3226', '#664634', '#86604a'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const LEAF = ['#2e5a2e', '#3e7a3a', '#5a9a48', '#82bc5e'];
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
  yellow: ['#8a6414', '#c8961e', '#ecc038', '#fae68a'],
};
const CH = {
  red: ['#5e1216', '#a8242a', '#d8443c', '#f07a5a', '#ffb890'],
  white: ['#a89c86', '#d8ccb0', '#f0e6cc', '#fff8e6', '#ffffff'],
};
const VERM = ['#6a1a14', '#a82a20', '#d8452e', '#f0704e', '#ff9c78'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const CROWN = ['#b8608a', '#d47ca2', '#e896ba', '#f4b2cc', '#f9c8da', '#fde4ee'];
const BARK = ['#2e1c20', '#43292e', '#5e3c40', '#7e5458'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const DARK = '#1a100c';
const IRON = ['#2a2a30', '#3e3e46', '#5a5a64', '#8a8a96', '#c4c4cc'];
const SHADE = 'rgba(14, 10, 20, 0.30)';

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
// A few fallen petals on the top surfaces of whatever is drawn (roofs, awnings).
function petalsOn(g, x0, x1, y0, y1, seed, rate = 0.02) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!g.get(x, y) || r(seed + x * 13 + y * 7) > rate) continue;
    g.set(x, y, PETAL[Math.floor(r(seed + x + y * 3) * 3)]);
  }
}

// A paper lantern (chochin) hung on a cord from (cx, y): black caps, ribbed body, a mark on it.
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
  // The mark: a red disc on a white lantern, a white bar on a red one.
  const mid = top + 1 + Math.floor(h / 2);
  if (col === 'white') { g.rect(cx - 1 + sway, mid - 1, 3, 2, CH.red[2]); g.set(cx + sway, mid - 2, CH.red[2]); g.set(cx + sway, mid + 1, CH.red[1]); } else { g.rect(cx + sway, mid - 2, 1, 4, c[4]); }
  g.rect(cx - 1 + sway, top + h + 1, 3, 1, TIMBER[0]);
  g.set(cx + sway, top + h + 2, GOLD[2]);
  return { x: cx + sway, y: mid };
}

// A tiled roof seen from the street: tile channels, courses, a ridge with turned-up end tiles, round eave ends.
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
    // The end tiles (onigawara), turned up.
    for (const [ex, dir] of [[a - 2, -1], [b + 2, 1]]) {
      g.rect(ex - (dir > 0 ? 2 : 0), yTop - 6, 3, 6, R.ridge);
      g.set(ex + dir, yTop - 7, R.ridge); g.set(ex + dir * 2, yTop - 8, R.ridgeHi);
      g.set(ex - (dir > 0 ? 2 : 0), yTop - 6, R.ridgeHi);
    }
  }
  if (petals) petalsOn(g, x0, x1, yTop - 4, yEave - 1, seed, petals);
}

// The slatted plaster window (mushiko-mado) of an upper floor.
function mushiko(g, x, y, w, h) {
  g.rect(x - 1, y - 1, w + 2, h + 2, PLASTER[1]);
  g.rect(x - 1, y - 1, w + 2, 1, PLASTER[4]);
  for (let i = 0; i < w; i++) {
    const slot = i % 4 >= 2;
    g.rect(x + i, y, 1, h, slot ? TIMBER[1] : (i % 4 === 0 ? PLASTER[3] : PLASTER[1]));
  }
  g.rect(x - 1, y + h, w + 2, 1, PLASTER[0]);
}

// One bay of a ground floor, `span` tiles wide, from bx; ground storey from y0 to y1 (inclusive).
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
    // Two sliding doors: paper lattice over a board panel.
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, TIMBER[2]);
    const mid = Math.floor((x0 + x1) / 2);
    const pTop = y0 + 2; const pBot = y1 - 10;
    g.rect(x0 + 1, pTop, x1 - x0 - 1, pBot - pTop, PLASTER[2]);
    for (let x = x0 + 1; x < x1; x += 3) g.rect(x, pTop, 1, pBot - pTop, TIMBER[3]);
    for (let y = pTop; y < pBot; y += 4) g.rect(x0 + 1, y, x1 - x0 - 1, 1, TIMBER[3]);
    g.rect(x0 + 1, pBot, x1 - x0 - 1, y1 - pBot - 1, TIMBER[3]);
    g.rect(x0 + 1, pBot, x1 - x0 - 1, 1, TIMBER[4]);
    g.rect(mid, y0, 1, y1 - y0, TIMBER[0]);
    g.set(mid - 2, Math.floor((pBot + y1) / 2), GOLD[1]); g.set(mid + 2, Math.floor((pBot + y1) / 2), GOLD[1]);
  } else if (kind === 'shutters') {
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, TIMBER[2]);
    for (let x = x0; x <= x1; x += 4) { g.rect(x, y0, 1, y1 - y0, TIMBER[1]); g.rect(x + 1, y0, 1, y1 - y0, TIMBER[3]); }
    for (let y = y0 + 4; y < y1; y += 10) for (let x = x0 + 2; x < x1; x += 4) g.set(x, y, TIMBER[4]);
    // A paper notice pasted on: shut for the festival.
    const cx = Math.floor((x0 + x1) / 2);
    g.rect(cx - 4, y0 + 6, 9, 11, PLASTER[3]); g.rect(cx - 4, y0 + 6, 9, 1, PLASTER[4]);
    for (let k = 0; k < 3; k++) g.rect(cx - 2, y0 + 9 + k * 3, 5, 1, k === 0 ? VERM[2] : TIMBER[1]);
  } else if (kind === 'door') {
    // An open doorway: the dark earth floor inside, a split noren over its top, a stone step.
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
    // The mark across the split: a white blossom.
    const cx = Math.round((x0 + x1) / 2); const cy = y0 + 7;
    for (const [dx, dy] of [[0, -2], [2, -1], [1, 2], [-1, 2], [-2, -1]]) g.set(cx + dx, cy + dy, NOREN.white[3]);
    g.set(cx, cy, GOLD[2]);
    g.rect(x0 - 1, y1 - 1, x1 - x0 + 3, 2, STONE[3]); g.rect(x0 - 1, y1 - 1, x1 - x0 + 3, 1, STONE[4]);
    lights.push({ x: cx, y: y1 - 10, kind: 'door' });
  } else if (kind === 'shop') {
    // An open shop front: the dark inside, shelves of goods, a counter, a short valance over the top.
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, '#2a1a12');
    const sh = [y0 + 12, y0 + 20];
    for (const y of sh) { g.rect(x0 + 1, y, x1 - x0 - 1, 1, WOOD[2]); g.rect(x0 + 1, y + 1, x1 - x0 - 1, 1, TIMBER[1]); }
    goods(g, o.goods ?? 'jars', x0 + 2, x1 - 2, sh, o.seed ?? 3);
    const cTop = y1 - 9;
    g.rect(x0 - 1, cTop, x1 - x0 + 3, 2, WOOD[3]); g.rect(x0 - 1, cTop, x1 - x0 + 3, 1, WOOD[4]);
    g.rect(x0, cTop + 2, x1 - x0 + 1, y1 - cTop - 1, TIMBER[3]);
    for (let x = x0 + 2; x < x1; x += 4) g.rect(x, cTop + 2, 1, y1 - cTop - 2, TIMBER[2]);
    goodsOnCounter(g, o.goods ?? 'jars', x0 + 2, x1 - 2, cTop - 1, o.seed ?? 3);
    // The valance: short cloth panels the whole width.
    for (let x = x0; x <= x1; x++) {
      const k = Math.floor((x - x0) / 5);
      const len = 6 + ((x - x0) % 5 === 4 ? -1 : 0);
      g.rect(x, y0, 1, len, (x - x0) % 5 === 0 ? N[2] : (x - x0) % 5 === 4 ? N[0] : N[1]);
      void k;
    }
    lights.push({ x: Math.round((x0 + x1) / 2), y: y0 + 14, kind: 'shop' });
  } else if (kind === 'hearth') {
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, '#1e1410');
    // The clay hearth at the back, its mouth glowing.
    const hx = x0 + 3; const hw = Math.min(x1 - x0 - 6, 18);
    g.rect(hx, y0 + 6, hw, y1 - y0 - 10, '#6a4434');
    g.rect(hx, y0 + 6, hw, 1, '#8a5a44');
    g.oval(hx + Math.floor(hw / 2), y0 + 15, Math.floor(hw / 2) - 2, 5, '#2a140c');
    g.rect(hx + 2, y0 + 15, hw - 4, 4, '#2a140c');
    g.oval(hx + Math.floor(hw / 2), y0 + 16, Math.floor(hw / 2) - 3, 3, FIRE[o.flick ? 1 : 0]);
    g.rect(hx + 3, y0 + 16, hw - 6, 3, FIRE[o.flick ? 2 : 1]);
    g.rect(hx + 4, y0 + 17, hw - 8, 2, FIRE[o.flick ? 3 : 2]);
    g.rect(hx + 1, y0 + 6, hw - 2, 2, '#7a5040'); g.rect(hx + Math.floor(hw / 2) - 2, y0 - 2, 4, 8, '#5a3a2c');
    for (let k = 0; k < hw - 8; k += 2) g.set(hx + 4 + k, y0 + 15 + ((k + (o.flick ?? 0)) % 2), FIRE[3 + ((k + (o.flick ?? 0)) % 2)]);
    // Glow on the floor, the anvil, tongs hung on the post.
    g.rect(x0, y1 - 4, x1 - x0 + 1, 4, '#4a2a1a');
    g.rect(x0 + 2, y1 - 4, x1 - x0 - 3, 1, '#7a4422');
    const ax = Math.min(x1 - 9, hx + hw + 1);
    g.rect(ax, y1 - 10, 8, 3, IRON[2]); g.rect(ax, y1 - 10, 8, 1, IRON[4]); g.rect(ax + 2, y1 - 7, 4, 4, IRON[1]); g.rect(ax - 1, y1 - 9, 1, 1, IRON[3]);
    g.line(x1 - 1, y0 + 3, x1 - 3, y0 + 14, IRON[3]); g.line(x1, y0 + 3, x1 - 1, y0 + 14, IRON[2]);
    lights.push({ x: hx + Math.floor(hw / 2), y: y0 + 14, kind: 'fire' });
  } else if (kind === 'window') {
    // An armour window: a lattice frame round a lacquered helmet and breastplate on a stand.
    g.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, TIMBER[2]);
    g.rect(x0 + 2, y0 + 3, x1 - x0 - 3, y1 - y0 - 12, '#2a1a12');
    const cx = Math.round((x0 + x1) / 2);
    g.oval(cx, y0 + 9, 4, 3, '#2a2228'); g.rect(cx - 5, y0 + 11, 11, 2, '#1e1a22'); g.set(cx, y0 + 6, GOLD[2]); g.line(cx - 3, y0 + 5, cx - 5, y0 + 3, GOLD[2]); g.line(cx + 3, y0 + 5, cx + 5, y0 + 3, GOLD[2]);
    g.rect(cx - 3, y0 + 14, 7, 7, VERM[1]); for (let y = y0 + 15; y < y0 + 21; y += 2) g.rect(cx - 3, y, 7, 1, VERM[0]); g.rect(cx - 3, y0 + 14, 7, 1, VERM[3]);
    for (let x = x0 + 2; x < x1; x += 3) g.rect(x, y0 + 3, 1, y1 - y0 - 12, TIMBER[3]);
    g.rect(x0, y1 - 8, x1 - x0 + 1, 8, TIMBER[3]); g.rect(x0, y1 - 8, x1 - x0 + 1, 1, TIMBER[4]);
  }
  return lights;
}

// Goods on the shelves of an open shop front.
function goods(g, kind, x0, x1, shelves, seed) {
  for (const [si, y] of shelves.entries()) {
    for (let x = x0; x <= x1 - 2; x += 3) {
      const k = r(seed + x * 3 + si * 17);
      if (kind === 'knives') { g.line(x, y - 1, x + 1, y - 7, IRON[4]); g.set(x, y - 1, WOOD[1]); g.set(x + 1, y - 7, IRON[3]); }
      else if (kind === 'tools') { if (k < 0.5) { g.rect(x, y - 6, 1, 6, IRON[3]); g.set(x, y - 6, WOOD[2]); } else { g.rect(x, y - 5, 1, 5, WOOD[3]); g.rect(x - 1, y - 6, 3, 2, IRON[2]); } }
      else if (kind === 'tea') { g.rect(x, y - 4, 2, 4, [NOREN.green[2], '#c8a070', NOREN.indigo[2]][Math.floor(k * 3)]); g.set(x, y - 5, WOOD[1]); }
      else if (kind === 'armour') { g.rect(x, y - 3, 2, 3, k < 0.5 ? VERM[1] : '#2a2228'); g.set(x, y - 4, GOLD[2]); }
      else { g.rect(x, y - 4, 2, 4, [VERM[2], NOREN.indigo[2], '#e8d8b0', NOREN.green[2], GOLD[2]][Math.floor(k * 5)]); g.set(x, y - 4, PLASTER[4]); }
    }
  }
}
function goodsOnCounter(g, kind, x0, x1, y, seed) {
  for (let x = x0; x <= x1 - 3; x += 5) {
    const k = r(seed + x * 7);
    if (kind === 'knives') { g.rect(x, y - 1, 4, 1, IRON[4]); g.rect(x + 4, y - 1, 1, 1, WOOD[1]); }
    else if (kind === 'tools') { g.rect(x, y - 1, 3, 1, IRON[3]); g.set(x + 3, y - 1, WOOD[2]); }
    else if (kind === 'tea') { g.rect(x, y - 2, 3, 2, k < 0.5 ? '#c8a070' : PLASTER[3]); g.set(x + 1, y - 3, WOOD[1]); }
    else { g.rect(x, y - 2, 3, 2, [VERM[2], GOLD[2], NOREN.indigo[2]][Math.floor(k * 3)]); }
  }
}

// A signboard on the lower roof: a dark frame, a cream face, a picture (no words).
function signBoard(g, cx, y, icon) {
  const w = 22; const x = cx - 11;
  g.rect(x, y, w, 10, TIMBER[1]);
  g.rect(x + 1, y + 1, w - 2, 8, PLASTER[3]);
  g.rect(x + 1, y + 1, w - 2, 1, PLASTER[4]);
  g.rect(x + 3, y + 10, 1, 2, TIMBER[1]); g.rect(x + w - 4, y + 10, 1, 2, TIMBER[1]);
  const c = cx; const m = y + 5;
  if (icon === 'knife') { g.line(c - 6, m + 1, c + 3, m - 2, IRON[3]); g.line(c - 6, m + 2, c + 3, m - 1, IRON[2]); g.rect(c + 4, m - 2, 4, 2, TIMBER[2]); }
  else if (icon === 'helmet') { g.oval(c, m, 4, 2, '#2a2228'); g.rect(c - 5, m + 2, 11, 1, '#1e1a22'); g.line(c - 2, m - 2, c - 4, m - 3, GOLD[2]); g.line(c + 2, m - 2, c + 4, m - 3, GOLD[2]); }
  else if (icon === 'hammer') { g.rect(c - 4, m - 2, 7, 3, IRON[2]); g.rect(c - 4, m - 2, 7, 1, IRON[4]); g.rect(c - 1, m + 1, 2, 3, WOOD[2]); }
  else if (icon === 'tea') { g.rect(c - 3, m - 1, 7, 4, NOREN.green[2]); g.rect(c - 3, m - 1, 7, 1, NOREN.green[3]); g.rect(c + 4, m, 2, 2, NOREN.green[1]); g.set(c - 1, m - 3, PLASTER[0]); g.set(c + 1, m - 4, PLASTER[0]); }
  else if (icon === 'flame') { g.rect(c - 1, m - 3, 3, 6, FIRE[1]); g.rect(c, m - 2, 1, 4, FIRE[3]); g.set(c - 2, m + 1, FIRE[1]); g.set(c + 2, m, FIRE[1]); }
  else { g.oval(c, m, 2, 2, VERM[2]); }
}

// A building. opts: w (tiles), storeys (1|2), roof, upper ('mushiko' | 'balcony' | 'redBalcony' | 'lattice'),
// bays ([kind, span, opts] left to right), sign, lanterns ([[x, 'red'|'white']...]), vent (a smoke vent), pines, seed.
function building(o) {
  const W = o.w * 16;
  const two = o.storeys !== 1;
  const H = two ? 96 : 72;
  const g = new Grid(W, H);
  const R = ROOFS[o.roof ?? 'grey'];
  const lights = [];
  const groundTop = two ? 56 : 32;
  const y1 = H - 5;
  // Stone footing.
  g.rect(0, H - 4, W, 4, STONE[2]);
  for (let x = 0; x < W; x += 7 + (x % 3)) g.rect(x, H - 4, 1, 4, STONE[0]);
  g.rect(0, H - 4, W, 1, STONE[3]);
  // Ground storey: posts, a head beam, the bays.
  g.rect(0, groundTop - 2, W, 2, TIMBER[3]); g.rect(0, groundTop - 2, W, 1, TIMBER[4]);
  let bx = 0;
  for (const [kind, span, bo] of o.bays) {
    lights.push(...bay(g, kind, bx, span, groundTop, y1, { seed: (o.seed ?? 1) + bx, ...(bo ?? {}) }));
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
    // Upper storey: plaster between timber posts, a beam under the eaves.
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
    } else {
      // A balcony: the room's paper doors, a blind half down, a railing in front.
      const red = up === 'redBalcony';
      g.rect(4, 26, W - 8, 18, TIMBER[2]);
      g.rect(5, 27, W - 10, 16, PLASTER[2]);
      for (let x = 5; x < W - 5; x += 4) g.rect(x, 27, 1, 16, TIMBER[3]);
      // The blind (sudare): split cane, rolled half down.
      g.rect(5, 27, W - 10, 8, '#c8a868');
      for (let y = 27; y < 35; y += 2) g.rect(5, y, W - 10, 1, '#a88848');
      g.rect(5, 35, W - 10, 1, '#7a5a30');
      const rail = red ? VERM : [TIMBER[1], TIMBER[2], TIMBER[3], TIMBER[4], WOOD[3]];
      g.rect(2, 36, W - 4, 2, rail[2]); g.rect(2, 36, W - 4, 1, rail[3]);
      for (let x = 3; x < W - 3; x += 3) g.rect(x, 38, 1, 6, rail[1]);
      g.rect(2, 43, W - 4, 2, rail[2]);
      if (red) for (let x = 10; x < W - 6; x += 14) chochin(g, x, 25, x % 28 === 10 ? 'red' : 'white', { h: 6, w: 5, cord: 1 }), lights.push({ x, y: 30, kind: 'lantern' });
    }
    // The lower roof (hisashi), its shadow on the ground storey.
    roofFront(g, 0, W - 1, 46, 53, R, { inset: 0, ridge: false, seed: o.seed * 5 });
    g.rect(0, 45, W, 1, PLASTER[1]);
    g.rect(2, 54, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
    // The main roof.
    roofFront(g, 1, W - 2, 6, 20, R, { inset: 3, seed: o.seed * 7 });
    g.rect(3, 21, W - 6, 1, TIMBER[0]);
  } else {
    roofFront(g, 1, W - 2, 8, 28, R, { inset: 3, seed: o.seed * 7 });
    g.rect(2, 29, W - 4, 1, TIMBER[0]);
    g.rect(2, 30, W - 4, 1, 'rgba(20, 12, 10, 0.55)');
  }
  if (o.vent) {
    // A smoke vent (a little roof over the ridge) and its smoke.
    const vx = o.vent;
    g.rect(vx - 6, 1, 13, 4, ROOFS.dark.conv); g.rect(vx - 6, 1, 13, 1, ROOFS.dark.hi); g.rect(vx - 4, 5, 9, 2, TIMBER[0]);
    for (let x = vx - 3; x <= vx + 3; x += 2) g.set(x, 5, FIRE[1]);
  }
  if (o.sign) signBoard(g, o.signX ?? Math.floor(W / 2), two ? 38 : 20, o.sign);
  // Lanterns hung from the eave.
  for (const [lx, col] of o.lanterns ?? []) {
    const p = chochin(g, lx, two ? 55 : 31, col, { h: 7, w: 5, cord: 2 });
    lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  }
  if (o.pines) {
    for (const px of o.pines) {
      g.rect(px - 3, H - 8, 7, 5, '#6a4a7a'); g.rect(px - 3, H - 8, 7, 1, '#8a6a9a'); g.rect(px - 2, H - 4, 5, 1, '#4a3058');
      g.oval(px, H - 12, 4, 2, LEAF[1]); g.oval(px - 1, H - 13, 2, 1, LEAF[3]); g.oval(px + 2, H - 15, 3, 1, LEAF[2]); g.set(px, H - 10, BARK[2]);
    }
  }
  outlineLit(g);
  // The outline along the bottom becomes contact shadow.
  return { rows: done(g), lights, W, H };
}

// --- The named buildings ---
const B = {};
const LIGHTS = {};
function addBuilding(name, o, flickFrames = 0) {
  const b = building(o);
  B[name] = b.rows;
  LIGHTS[name] = { lights: b.lights, W: b.W, H: b.H };
  if (flickFrames) B[`${name}__anim`] = [0, 1, 2, 1].map((f) => building({ ...o, bays: o.bays.map(([k, s, bo]) => [k, s, { ...(bo ?? {}), flick: f }]) }).rows);
}
addBuilding('chw_house_4', { w: 4, roof: 'grey', upper: 'mushiko', bays: [['koshi', 1], ['shut', 2], ['koshi', 1]], seed: 11 });
addBuilding('chw_house_5', { w: 5, roof: 'brown', upper: 'balcony', bays: [['koshi', 2], ['shut', 1], ['koshi', 2]], seed: 12, pines: [] });
addBuilding('chw_house_low_4', { w: 4, storeys: 1, roof: 'brown', bays: [['koshi', 1], ['shut', 2], ['koshi', 1]], seed: 13, pines: [6, 58] });
addBuilding('chw_door_4', { w: 4, roof: 'grey', upper: 'lattice', bays: [['koshi', 1], ['door', 1, { noren: 'indigo' }], ['koshi', 2]], seed: 14 });
addBuilding('chw_door_5', { w: 5, roof: 'dark', upper: 'mushiko', bays: [['koshi', 2], ['door', 1, { noren: 'red' }], ['koshi', 2]], lanterns: [[30, 'red'], [50, 'red']], seed: 15 });
addBuilding('chw_shop_tools_4', { w: 4, roof: 'grey', upper: 'mushiko', bays: [['shop', 3, { goods: 'tools', noren: 'green' }], ['koshi', 1]], sign: 'hammer', signX: 24, seed: 16 });
addBuilding('chw_shop_knives_4', { w: 4, roof: 'dark', upper: 'lattice', bays: [['koshi', 1], ['shop', 3, { goods: 'knives', noren: 'indigo' }]], sign: 'knife', signX: 40, lanterns: [[16, 'white']], seed: 17 });
addBuilding('chw_armourer_4', { w: 4, roof: 'grey', upper: 'mushiko', bays: [['window', 2], ['door', 1, { noren: 'plum' }], ['koshi', 1]], sign: 'helmet', signX: 20, lanterns: [[32, 'red'], [48, 'red']], seed: 18 });
addBuilding('chw_shop_shut_5', { w: 5, roof: 'brown', upper: 'mushiko', bays: [['shutters', 2], ['shutters', 2], ['koshi', 1]], seed: 19, pines: [72] });
addBuilding('chw_teahouse_5', { w: 5, roof: 'dark', upper: 'redBalcony', bays: [['shop', 2, { goods: 'tea', noren: 'white' }], ['shut', 1], ['shop', 2, { goods: 'tea', noren: 'white' }]], sign: 'tea', lanterns: [[16, 'red'], [64, 'red']], seed: 20 });
addBuilding('chw_smithy_4', { w: 4, storeys: 1, roof: 'dark', bays: [['hearth', 3], ['koshi', 1]], vent: 30, sign: 'flame', signX: 24, seed: 21 }, 4);
addBuilding('chw_forge_7', { w: 7, roof: 'dark', upper: 'mushiko', bays: [['hearth', 3], ['koshi', 1], ['door', 2, { noren: 'ochre' }], ['koshi', 1]], vent: 56, sign: 'hammer', signX: 40, lanterns: [[64, 'red'], [96, 'red']], seed: 22 }, 4);

// --- Lanterns under an eave: a string of red and white chochin nailed to the eave (decor, 4 wide). ---
function eaveLanterns(f = 0) {
  const g = new Grid(64, 48);
  const y = 7;
  for (let x = 0; x < 64; x++) g.set(x, y + Math.round(Math.sin((x % 16) / 16 * Math.PI) * 2), '#d8ccb0');
  for (const x of [0, 16, 32, 48, 63]) { g.rect(x - 1, y - 1, 2, 2, TIMBER[0]); }
  const cols = ['red', 'white', 'red', 'white'];
  for (let k = 0; k < 4; k++) chochin(g, 8 + k * 16, y + 2, cols[k], { h: 8, w: 6, cord: 1, sway: Math.round(Math.sin(f * 1.57 + k)) * (k % 2) });
  outlineLit(g);
  return done(g);
}

// --- A string of chochin between two posts (5 wide, or 3). ---
function sag(x0, y0, x1, x, s) { const t = (x - x0) / (x1 - x0); return y0 + Math.sin(Math.PI * t) * s; }
function chochinLine(tiles = 5, f = 0) {
  const W = tiles * 16; const H = 60;
  const g = new Grid(W, H);
  const pl = 3; const pr = W - 6;
  for (const x of [pl, pr]) {
    g.rect(x, 8, 3, H - 9, WOOD[2]); g.rect(x, 8, 1, H - 9, WOOD[4]); g.rect(x + 2, 8, 1, H - 9, WOOD[0]);
    g.rect(x - 1, 6, 5, 2, TIMBER[1]); g.rect(x - 1, H - 4, 5, 3, STONE[2]); g.rect(x - 1, H - 4, 5, 1, STONE[4]);
  }
  for (let x = pl + 2; x <= pr; x++) g.set(x, Math.round(sag(pl + 2, 9, pr, x, 6)), '#d8ccb0');
  const n = tiles === 5 ? 6 : 3;
  for (let k = 0; k < n; k++) {
    const x = Math.round(pl + 8 + k * ((pr - pl - 12) / (n - 1)));
    const y = Math.round(sag(pl + 2, 9, pr, x, 6)) + 1;
    const sw = (k % 2 ? 1 : -1) * Math.round(Math.sin(f * 1.57 + k * 0.7));
    chochin(g, x, y, k % 2 ? 'white' : 'red', { h: 9, w: 7, cord: 2, sway: sw });
  }
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- A food stall (yatai), 3 wide. ---
const STALLS = {
  takoyaki: { roof: CH.red, roof2: CH.white, cloth: NOREN.red, icon: 'balls' },
  ringo: { roof: NOREN.pink, roof2: CH.white, cloth: NOREN.red, icon: 'apple' },
  kakigori: { roof: NOREN.sky, roof2: CH.white, cloth: NOREN.white, icon: 'ice' },
  yakizakana: { roof: NOREN.yellow, roof2: CH.white, cloth: NOREN.green, icon: 'fish' },
  kingyo: { roof: NOREN.sky, roof2: NOREN.white, cloth: NOREN.indigo, icon: 'goldfish' },
  omen: { roof: NOREN.plum, roof2: CH.white, cloth: NOREN.plum, icon: 'fox' },
  wanage: { roof: NOREN.green, roof2: CH.white, cloth: NOREN.green, icon: 'ring' },
  dango: { roof: NOREN.pink, roof2: NOREN.white, cloth: NOREN.pink, icon: 'dango' },
};
function foxMask(g, x, y, base = '#fffaf0', mark = VERM[2]) {
  g.rect(x, y + 1, 5, 4, base); g.set(x, y, base); g.set(x + 4, y, base); g.rect(x + 1, y + 5, 3, 1, base); g.set(x + 2, y + 6, base);
  g.set(x + 1, y + 2, mark); g.set(x + 3, y + 2, mark); g.set(x, y, mark); g.set(x + 4, y, mark); g.set(x + 2, y + 6, TIMBER[0]);
}
function stallIcon(g, cx, cy, icon) {
  if (icon === 'balls') { for (const dx of [-3, 0, 3]) { g.oval(cx + dx, cy, 1, 1, '#c8803c'); g.set(cx + dx, cy - 1, '#f0c890'); } }
  else if (icon === 'apple') { g.oval(cx, cy, 2, 2, VERM[2]); g.set(cx - 1, cy - 1, VERM[4]); g.set(cx, cy - 3, WOOD[1]); g.set(cx + 1, cy - 3, LEAF[2]); }
  else if (icon === 'ice') { g.rect(cx - 2, cy - 2, 5, 5, VERM[2]); g.set(cx, cy - 1, NOREN.white[3]); g.set(cx - 1, cy + 1, NOREN.white[3]); g.set(cx + 1, cy + 1, NOREN.white[3]); }
  else if (icon === 'fish') { g.rect(cx - 3, cy, 6, 2, NOREN.white[3]); g.set(cx + 3, cy - 1, NOREN.white[3]); g.set(cx + 3, cy + 2, NOREN.white[3]); g.set(cx - 2, cy, TIMBER[0]); }
  else if (icon === 'goldfish') { g.oval(cx - 1, cy, 2, 1, '#f08a2a'); g.set(cx + 2, cy - 1, '#f08a2a'); g.set(cx + 2, cy + 1, '#f08a2a'); g.set(cx - 2, cy, TIMBER[0]); }
  else if (icon === 'fox') { foxMask(g, cx - 2, cy - 3); }
  else if (icon === 'ring') { g.oval(cx, cy, 3, 2, GOLD[2]); g.oval(cx, cy, 1, 0, null); g.set(cx, cy, null); g.rect(cx - 1, cy, 3, 1, NOREN.green[1]); }
  else { for (const [dy, c] of [[-2, PETAL[1]], [0, NOREN.white[3]], [2, LEAF[3]]]) g.rect(cx - 1, cy + dy, 3, 2, c); g.rect(cx, cy - 4, 1, 9, WOOD[3]); }
}
function yatai(kind, f = 0) {
  const S = STALLS[kind];
  const W = 48; const H = 52;
  const g = new Grid(W, H);
  const lights = [];
  // Inside: dark, a back shelf.
  g.rect(4, 18, 40, 18, '#2a1a14');
  g.rect(4, 27, 40, 1, WOOD[2]);
  // Posts.
  for (const x of [2, 43]) { g.rect(x, 8, 3, H - 9, WOOD[2]); g.rect(x, 8, 1, H - 9, WOOD[4]); g.rect(x + 2, 8, 1, H - 9, WOOD[0]); }
  // The cloth roof: striped, seen from above, sloping down to the front edge.
  for (let y = 2; y <= 10; y++) {
    const ins = Math.round((10 - y) * 0.5);
    for (let x = 1 + ins; x <= W - 2 - ins; x++) {
      const stripe = Math.floor((x + 1) / 6) % 2;
      const c = stripe ? S.roof2 : S.roof;
      g.set(x, y, y === 10 ? c[1] : (y < 4 ? c[3] : c[2]));
    }
  }
  petalsOn(g, 1, W - 2, 2, 9, kind.length * 31, 0.05);
  // The front valance (maku), its icon in a white disc, a fringe.
  g.rect(1, 11, W - 2, 8, S.cloth[1]); g.rect(1, 11, W - 2, 1, S.cloth[3]); g.rect(1, 17, W - 2, 1, S.cloth[0]);
  for (let x = 1; x < W - 1; x += 3) g.set(x, 19, S.cloth[1]);
  if (kind === 'kakigori') { for (let x = 1; x < W - 1; x++) g.set(x, 16 + Math.round(Math.sin(x / 2) * 0.6), NOREN.sky[2]); }
  g.oval(24, 14, 4, 3, S.cloth === NOREN.white ? NOREN.sky[3] : NOREN.white[3]);
  stallIcon(g, 24, 14, S.icon);
  // The goods.
  if (kind === 'takoyaki') {
    g.rect(10, 30, 28, 5, IRON[1]); g.rect(10, 30, 28, 1, IRON[3]);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 7; x++) { g.oval(13 + x * 4, 32 + y * 2, 1, 0, '#c8803c'); g.set(13 + x * 4, 31 + y * 2, (x + y) % 2 ? '#7a3a1c' : '#f0c890'); }
    for (let k = 0; k < 6; k++) g.set(14 + k * 4 + (f % 2), 26 - (k % 3) * 2 - (f % 2), 'rgba(255,255,255,0.55)');
    lights.push({ x: 24, y: 30, kind: 'fire' });
  } else if (kind === 'ringo') {
    for (let row = 0; row < 2; row++) for (let k = 0; k < 7; k++) { const x = 9 + k * 5 + row * 2; const y = 30 + row * 3; g.rect(x, y - 4, 1, 4, WOOD[4]); g.oval(x, y - 5, 2, 2, k % 4 === 3 ? '#e85a7a' : VERM[2]); g.set(x - 1, y - 6, '#ffd0c0'); }
    for (let k = 0; k < 6; k++) { g.oval(10 + k * 6, 24, 1, 1, VERM[3]); }
  } else if (kind === 'kakigori') {
    g.rect(8, 22, 8, 12, IRON[1]); g.oval(12, 24, 3, 3, IRON[3]); g.rect(9, 28, 6, 3, '#bfe8f4'); g.set(12, 24, IRON[4]);
    const syr = [VERM[2], LEAF[3], NOREN.sky[2], NOREN.yellow[2], VERM[2]];
    for (let k = 0; k < 5; k++) { const x = 20 + k * 4; g.rect(x, 31, 3, 3, PLASTER[3]); g.oval(x + 1, 30, 1, 1, syr[k]); g.set(x + 1, 29, '#ffffff'); }
    for (let k = 0; k < 4; k++) g.rect(20 + k * 5, 23, 2, 4, syr[k]);
  } else if (kind === 'yakizakana') {
    g.rect(8, 31, 32, 4, '#3a2a22'); for (let x = 9; x < 39; x++) g.set(x, 31, x % 3 ? FIRE[1 + ((x + f) % 2)] : FIRE[3]);
    for (let k = 0; k < 7; k++) { const x = 10 + k * 4; g.line(x, 33, x + 2, 22, WOOD[3]); g.rect(x + 1, 23, 2, 6, IRON[3]); g.set(x + 1, 23, IRON[4]); g.set(x + 2, 26, '#8a5a30'); g.set(x + 1, 28, IRON[2]); }
    for (let k = 0; k < 4; k++) g.set(12 + k * 8 + (f % 2), 20 - (k % 2), 'rgba(230,230,240,0.5)');
    lights.push({ x: 24, y: 32, kind: 'fire' });
  } else if (kind === 'kingyo') {
    // Wide blue tubs out front, low.
    for (const [tx, tw] of [[6, 16], [26, 16]]) {
      g.rect(tx, 30, tw, 8, NOREN.sky[1]); g.rect(tx + 1, 31, tw - 2, 6, '#7ac8e8'); g.rect(tx + 1, 31, tw - 2, 1, '#b8e8f8');
      for (let k = 0; k < 4; k++) { const fx = tx + 3 + ((k * 5 + f) % (tw - 5)); const fy = 32 + (k % 3); g.rect(fx, fy, 2, 1, k === 2 ? '#2a2230' : '#f07a2a'); g.set(fx + 2, fy, k === 2 ? '#2a2230' : '#ff9a4a'); }
    }
    g.rect(20, 29, 6, 1, PLASTER[4]); g.oval(24, 29, 2, 1, PLASTER[3]);
    for (let k = 0; k < 6; k++) { const x = 8 + k * 6; g.set(x + 1, 21, '#d8ccb0'); g.rect(x, 22, 3, 4, '#bfe8f4'); g.set(x, 22, '#e8f8fc'); g.set(x + 1, 24, '#f07a2a'); g.rect(x, 26, 3, 1, '#8cc4dc'); }
  } else if (kind === 'omen') {
    g.rect(5, 19, 38, 16, WOOD[1]); for (let x = 7; x < 42; x += 6) for (const y of [20, 27]) g.set(x + 2, y, TIMBER[0]);
    const masks = [['#fffaf0', VERM[2]], ['#e8443c', '#2a1a1a'], ['#fffaf0', NOREN.indigo[2]], ['#f4d070', '#a03020'], ['#fffaf0', VERM[2]], ['#fbd3e1', VERM[2]]];
    for (let k = 0; k < 6; k++) { foxMask(g, 6 + k * 6, 21, masks[k][0], masks[k][1]); foxMask(g, 7 + k * 6, 28, masks[(k + 3) % 6][0], masks[(k + 3) % 6][1]); }
  } else if (kind === 'wanage') {
    for (const [y, w] of [[33, 32], [28, 26], [23, 20]]) { g.rect(24 - w / 2, y, w, 2, WOOD[3]); g.rect(24 - w / 2, y, w, 1, WOOD[4]); }
    const prizes = [[12, 32, VERM[2]], [17, 32, NOREN.sky[2]], [22, 32, GOLD[2]], [27, 32, LEAF[3]], [32, 32, VERM[2]], [15, 27, PETAL[1]], [21, 27, NOREN.plum[3]], [27, 27, VERM[3]], [19, 22, GOLD[3]], [25, 22, VERM[2]]];
    for (const [x, y, c] of prizes) { g.rect(x, y - 3, 3, 3, c); g.set(x + 1, y - 4, c); g.set(x + 1, y - 2, PLASTER[4]); }
    for (let k = 0; k < 4; k++) { g.oval(38, 22 + k * 3, 2, 1, k % 2 ? VERM[2] : GOLD[2]); }
    g.rect(37, 21, 1, 12, WOOD[3]);
  } else {
    for (let k = 0; k < 9; k++) { const x = 9 + k * 4; g.rect(x, 24, 1, 10, WOOD[4]); g.rect(x - 1, 25, 3, 2, PETAL[1]); g.rect(x - 1, 27, 3, 2, NOREN.white[3]); g.rect(x - 1, 29, 3, 2, LEAF[3]); }
  }
  // The counter and its cloth front.
  g.rect(1, 35, W - 2, 3, WOOD[3]); g.rect(1, 35, W - 2, 1, WOOD[4]); g.rect(1, 37, W - 2, 1, WOOD[1]);
  if (kind === 'kingyo') g.rect(1, 35, W - 2, 3, null);
  for (let y = 38; y < H - 1; y++) for (let x = 3; x < W - 3; x++) g.set(x, y, S.cloth[y === 38 ? 0 : (x % 8 === 0 ? 2 : 1)]);
  for (let x = 3; x < W - 3; x += 2) g.set(x, H - 2, S.cloth[0]);
  // A lantern at each front corner, hung from the roof's edge.
  for (const [x, col] of [[6, 'red'], [41, kind === 'kakigori' || kind === 'kingyo' ? 'white' : 'red']]) {
    const p = chochin(g, x, 10, col, { h: 7, w: 5, cord: 1, sway: (f % 2) * (x < 24 ? 1 : 0) });
    lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  }
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights };
}

// --- A tall banner (nobori) on a pole. ---
const NOBORI = { a: [CH.red, NOREN.white], b: [NOREN.indigo, NOREN.white], c: [NOREN.white, CH.red] };
function nobori(v, f = 0) {
  const [cl, mk] = NOBORI[v];
  const g = new Grid(16, 76);
  g.rect(3, 2, 2, 74, '#b89a5a'); g.rect(3, 2, 1, 74, '#e0c890'); for (let y = 8; y < 76; y += 9) g.set(3, y, '#8a6a30');
  g.rect(3, 4, 11, 1, '#b89a5a');
  g.rect(1, 72, 6, 4, STONE[2]); g.rect(1, 72, 6, 1, STONE[4]);
  for (let y = 5; y < 62; y++) {
    const wave = Math.round(Math.sin(y / 7 + f * 1.57) * 0.8);
    const right = 13 + (y > 20 ? wave : 0);
    for (let x = 5; x <= right; x++) g.set(x, y, x === 5 ? cl[2] : x >= right - 1 ? cl[0] : cl[1]);
    if (y % 6 === 2) g.set(5, y, TIMBER[0]);
  }
  // The pattern: a band and a mark.
  g.rect(6, 8, 7, 3, mk[2]);
  if (v === 'a') { g.oval(9, 26, 3, 3, mk[3]); g.oval(9, 26, 1, 1, cl[1]); for (let y = 36; y < 56; y += 5) g.rect(7, y, 5, 2, mk[3]); }
  else if (v === 'b') { for (let y = 20; y < 58; y += 6) for (let x = 6; x < 13; x++) g.set(x, y + Math.round(Math.sin(x / 1.5)), mk[3]); }
  else { for (const [dx, dy] of [[0, -2], [2, -1], [1, 2], [-1, 2], [-2, -1]]) g.set(9 + dx, 28 + dy, PETAL[0]); g.set(9, 28, GOLD[2]); for (let y = 38; y < 58; y += 5) g.rect(7, y, 5, 2, cl[2]); }
  g.rect(5, 61, 9, 1, cl[0]);
  outlineLit(g);
  return done(g);
}

// --- A carp-streamer pole (koinobori). ---
function carp(g, y, len, body, f, k) {
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const wave = Math.round(Math.sin(i / 4 + f * 1.57 + k) * 1.6 * t) + Math.round(i * 0.08);
    const half = Math.max(1, Math.round(4.5 - t * 2.6));
    for (let d = -half; d <= half; d++) {
      let c = d < -half + 1 ? body[3] : d > half - 1 ? body[0] : body[1];
      if (i > 4 && (i + d * 2) % 6 === 0 && Math.abs(d) < half) c = body[2]; // scales
      g.set(26 + i, y + wave + d, c);
    }
  }
  const tw = Math.round(Math.sin(len / 4 + f * 1.57 + k) * 1.6) + Math.round(len * 0.08);
  for (let d = 0; d < 4; d++) { g.set(26 + len + d, y + tw - 1 - d, body[1]); g.set(26 + len + d, y + tw + 1 + d, body[1]); }
  g.rect(25, y - 4, 2, 9, NOREN.white[3]);
  g.set(29, y - 1, NOREN.white[3]); g.set(30, y - 1, NOREN.white[3]); g.set(30, y - 2, NOREN.white[3]); g.set(29, y - 2, '#1a1a20');
  g.rect(30, y + 2, 2, 1, body[2]);
}
function koinobori(f = 0) {
  const g = new Grid(56, 120);
  const px = 27;
  g.rect(px, 8, 3, 112, '#b89a5a'); g.rect(px, 8, 1, 112, '#e0c890'); for (let y = 12; y < 116; y += 10) g.rect(px, y, 3, 1, '#8a6a30');
  g.rect(px - 3, 114, 9, 6, STONE[2]); g.rect(px - 3, 114, 9, 1, STONE[4]);
  // The arrow wheel and the ball on top.
  for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, 3], [-3, 3], [3, -3]]) g.line(px + 1, 6, px + 1 + dx, 6 + dy, GOLD[2]);
  g.oval(px + 1, 6, 1, 1, GOLD[3]); g.set(px + 1, 1, GOLD[3]);
  // The five-colour streamer.
  const five = [NOREN.sky[2], NOREN.white[3], VERM[2], NOREN.yellow[2], LEAF[2]];
  for (let i = 0; i < 24; i++) { const w = Math.round(Math.sin(i / 4 + f * 1.57) * 1.5 * (i / 24)); for (let k = 0; k < 5; k++) g.set(px + 3 + i, 12 + k + w, five[k]); }
  carp(g, 28, 24, ['#14141c', '#26262e', '#4a4a58', '#5a5a6a'], f, 0);
  carp(g, 48, 21, ['#8a1a1a', '#c8302c', '#f07050', '#f8a080'], f, 1.2);
  carp(g, 66, 18, ['#1a4a8a', '#2e6ac0', '#6aa0e0', '#9ac4f0'], f, 2.1);
  // A guy line down to a peg.
  g.line(px + 1, 10, 4, 118, '#d8ccb0'); g.rect(3, 117, 3, 2, WOOD[1]);
  outlineLit(g);
  return done(g);
}

// --- The drum tower (yagura), 5 wide. ---
function yagura(f = 0) {
  const W = 80; const H = 124;
  const g = new Grid(W, H);
  const legs = [8, 69];
  // Back legs (higher, dimmer), front legs, bracing.
  for (const x of [16, 61]) g.rect(x, 44, 3, 66, TIMBER[2]);
  for (const x of legs) { g.rect(x, 40, 4, H - 41, WOOD[2]); g.rect(x, 40, 1, H - 41, WOOD[4]); g.rect(x + 3, 40, 1, H - 41, WOOD[0]); g.rect(x - 1, H - 5, 6, 5, STONE[2]); g.rect(x - 1, H - 5, 6, 1, STONE[4]); }
  g.line(12, 66, 68, 96, WOOD[1]); g.line(12, 96, 68, 66, WOOD[1]);
  // The red-and-white curtain round the lower stage.
  for (let x = 10; x < 70; x++) for (let y = 64; y < 100; y++) { const st = Math.floor((x - 10) / 5) % 2; g.set(x, y, st ? CH.white[2] : CH.red[2]); if (y === 64) g.set(x, y, st ? CH.white[4] : CH.red[3]); if (y > 96) g.set(x, y, st ? CH.white[1] : CH.red[1]); }
  for (let x = 10; x < 70; x += 5) g.set(x, 100, CH.red[1]);
  g.rect(8, 62, 64, 2, WOOD[3]);
  // The platform, its railing.
  g.rect(2, 52, 76, 6, WOOD[3]); g.rect(2, 52, 76, 1, WOOD[4]); g.rect(2, 57, 76, 1, WOOD[0]);
  g.rect(4, 40, 72, 2, WOOD[3]); g.rect(4, 40, 72, 1, WOOD[4]);
  for (let x = 5; x < 76; x += 4) g.rect(x, 42, 1, 10, WOOD[2]);
  // The drum on its stand.
  g.rect(28, 44, 3, 8, TIMBER[2]); g.rect(49, 44, 3, 8, TIMBER[2]);
  g.oval(40, 32, 14, 11, '#8a3a24'); g.oval(40, 32, 12, 10, '#a84a2c');
  for (let y = 23; y < 42; y += 3) g.set(27, y, GOLD[2]), g.set(53, y, GOLD[2]);
  g.oval(40, 32, 9, 8, '#efe2c0'); g.oval(40, 32, 8, 7, '#f8f0dc');
  // A three-comma mark on the head.
  g.oval(38, 30, 2, 2, VERM[2]); g.oval(43, 31, 2, 2, NOREN.indigo[2]); g.oval(40, 35, 2, 2, NOREN.yellow[2]);
  // Sticks resting on it, swinging.
  const s = f % 2;
  g.line(24 - s, 22 + s, 30, 30, WOOD[4]); g.line(56 + s, 22 + s, 50, 30, WOOD[4]);
  // Lanterns under the platform's edge, all round.
  for (let k = 0; k < 7; k++) chochin(g, 8 + k * 11, 58, k % 2 ? 'white' : 'red', { h: 6, w: 5, cord: 0, sway: 0 });
  // A ladder up the right side.
  g.rect(73, 58, 1, H - 60, WOOD[2]); g.rect(77, 58, 1, H - 60, WOOD[2]); for (let y = 62; y < H - 2; y += 6) g.rect(73, y, 5, 1, WOOD[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// --- Cherry trees in full bloom. ---
function cherry(size = 'a') {
  const big = size === 'a';
  const W = big ? 72 : 52; const H = big ? 84 : 66;
  const g = new Grid(W, H);
  const cx = Math.floor(W / 2);
  const seed = big ? 401 : 433;
  // Trunk and the branches into the crown.
  const tTop = big ? 44 : 36;
  for (let y = tTop; y < H - 1; y++) {
    const w = 3 + (y > H - 7 ? Math.round((y - (H - 7)) * 0.8) : 0);
    const lean = Math.round(Math.sin(y / 9) * 1);
    g.rect(cx - Math.floor(w / 2) + lean, y, w, 1, BARK[1]);
    g.set(cx - Math.floor(w / 2) + lean, y, BARK[3]);
    g.set(cx + Math.ceil(w / 2) - 1 + lean, y, BARK[0]);
  }
  g.thick(cx, tTop + 2, cx - (big ? 16 : 11), tTop - 10, 2, BARK[1]);
  g.thick(cx, tTop + 2, cx + (big ? 15 : 10), tTop - 12, 2, BARK[1]);
  g.thick(cx, tTop, cx + 2, tTop - 16, 2, BARK[2]);
  // The crown: overlapping clumps, lit from the top left, ragged at the edge, gaps where branches show.
  const blobs = big
    ? [[cx, 26, 20, 15], [cx - 18, 32, 13, 10], [cx + 18, 30, 14, 11], [cx - 9, 16, 13, 10], [cx + 10, 15, 13, 10], [cx, 38, 15, 8], [cx - 24, 40, 8, 6], [cx + 25, 40, 8, 6]]
    : [[cx, 22, 15, 12], [cx - 14, 28, 10, 8], [cx + 13, 26, 10, 8], [cx - 4, 12, 10, 8], [cx + 7, 13, 9, 7], [cx, 32, 11, 6]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let best = -1; let bi = -1;
    blobs.forEach(([bx, by, rx, ry], i) => { const e = 1 - (((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2); if (e > best) { best = e; bi = i; } });
    const rag = (r(seed + x * 17 + y * 29) - 0.5) * 0.35 + (r(seed + Math.floor(x / 3) * 7 + Math.floor(y / 3) * 11) - 0.5) * 0.3;
    if (best + rag < 0.02) continue;
    const [bx, by, rx, ry] = blobs[bi];
    const nx = (x - bx) / rx; const ny = (y - by) / ry;
    const light = -nx * 0.55 - ny * 0.85 + (r(seed + x * 3 + y * 5) - 0.5) * 0.18 + (r(seed + Math.floor(x / 4) * 5 + Math.floor(y / 3) * 9) - 0.5) * 0.35;
    const c = light > 0.75 ? CROWN[5] : light > 0.3 ? CROWN[4] : light > -0.15 ? CROWN[3] : light > -0.6 ? CROWN[2] : light > -1 ? CROWN[1] : CROWN[0];
    g.set(x, y, c);
  }
  // A few gaps with a twig behind, and loose blossom falling under the crown.
  // Branch ends showing through the lower crown: short dark strokes, never lone dots.
  for (const [x0, y0, x1, y1] of big ? [[cx - 16, 34, cx - 22, 30], [cx + 15, 32, cx + 21, 29], [cx - 3, 30, cx - 6, 24]] : [[cx - 11, 26, cx - 15, 23], [cx + 10, 24, cx + 14, 21]]) g.line(x0, y0, x1, y1, BARK[1]);
  outlineLit(g);
  for (let k = 0; k < (big ? 10 : 6); k++) { const x = Math.floor(4 + r(seed + k * 13) * (W - 8)); const y = Math.floor((big ? 48 : 38) + r(seed + k * 7) * (H - (big ? 54 : 44))); if (!g.get(x, y)) g.set(x, y, PETAL[k % 4]); }
  // Petals heaped round the roots.
  for (let x = cx - 9; x <= cx + 9; x++) if (!g.get(x, H - 1) && r(seed + x) < 0.6) g.set(x, H - 1, PETAL[Math.floor(r(seed + x * 3) * 4)]);
  return done(g);
}

// --- Stone lantern (toro). ---
function toro() {
  const g = new Grid(16, 40);
  g.rect(3, 35, 10, 5, STONE[2]); g.rect(3, 35, 10, 1, STONE[4]); g.rect(2, 38, 12, 2, STONE[1]);
  g.rect(6, 24, 4, 11, STONE[2]); g.rect(6, 24, 1, 11, STONE[4]);
  g.rect(3, 21, 10, 3, STONE[3]); g.rect(3, 21, 10, 1, STONE[4]);
  g.rect(4, 13, 8, 8, STONE[2]); g.rect(6, 14, 4, 5, '#2a2020'); g.rect(7, 15, 2, 3, '#f8d890');
  g.poly([[0, 13], [3, 8], [12, 8], [15, 13]], STONE[3]); g.line(0, 12, 3, 8, STONE[4]); g.set(0, 11, STONE[4]); g.set(15, 11, STONE[2]);
  g.rect(6, 5, 4, 3, STONE[2]); g.set(7, 3, STONE[3]); g.rect(7, 4, 2, 1, STONE[3]);
  g.set(5, 34, MOSS[1]); g.set(10, 36, MOSS[0]); g.set(4, 12, MOSS[1]); g.set(11, 9, PETAL[1]); g.set(5, 22, PETAL[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Paper street lamp (andon) on a post. ---
function andon() {
  const g = new Grid(16, 46);
  g.rect(7, 22, 3, 22, WOOD[2]); g.rect(7, 22, 1, 22, WOOD[4]); g.rect(5, 42, 7, 4, STONE[2]); g.rect(5, 42, 7, 1, STONE[4]);
  g.rect(3, 8, 11, 14, TIMBER[1]); g.rect(4, 9, 9, 12, '#fff0c8'); g.rect(4, 9, 1, 12, '#e8d4a0');
  g.rect(8, 9, 1, 12, TIMBER[2]); g.rect(4, 14, 9, 1, TIMBER[2]);
  g.oval(10, 18, 1, 1, VERM[2]);
  g.poly([[1, 8], [8, 3], [15, 8]], TIMBER[1]); g.line(1, 8, 8, 3, TIMBER[3]); g.set(8, 2, GOLD[2]);
  g.rect(3, 22, 11, 1, TIMBER[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Torii, 4 wide. ---
function torii() {
  const W = 64; const H = 74;
  const g = new Grid(W, H);
  for (const x of [10, 49]) { g.rect(x, 14, 5, H - 15, VERM[2]); g.rect(x, 14, 1, H - 15, VERM[4]); g.rect(x + 4, 14, 1, H - 15, VERM[0]); g.rect(x - 1, H - 7, 7, 7, TIMBER[0]); g.rect(x - 1, H - 7, 7, 1, TIMBER[2]); }
  g.rect(4, 24, 56, 4, VERM[2]); g.rect(4, 24, 56, 1, VERM[4]); g.rect(4, 27, 56, 1, VERM[0]);
  for (let x = 0; x < W; x++) { const lift = Math.round(((x - 32) / 32) ** 4 * 4); g.rect(x, 8 - lift, 1, 4, VERM[2]); g.set(x, 11 - lift, VERM[0]); g.rect(x, 5 - lift, 1, 3, TIMBER[0]); g.set(x, 5 - lift, TIMBER[2]); }
  g.rect(29, 12, 6, 12, TIMBER[1]); g.rect(30, 13, 4, 10, GOLD[1]); g.rect(31, 15, 2, 6, TIMBER[0]);
  // A rope across with paper zigzags.
  for (let x = 15; x < 49; x++) g.set(x, 30 + Math.round(Math.sin(((x - 15) / 34) * Math.PI) * 3), '#d8c088');
  for (const x of [22, 32, 42]) { const y = 31 + Math.round(Math.sin(((x - 15) / 34) * Math.PI) * 3); g.rect(x, y, 2, 2, '#ffffff'); g.rect(x + 1, y + 2, 2, 2, '#ffffff'); g.rect(x, y + 4, 2, 2, '#ffffff'); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A little shrine, 3 wide. ---
function shrine() {
  const W = 48; const H = 66;
  const g = new Grid(W, H);
  g.rect(4, H - 8, 40, 8, STONE[2]); g.rect(4, H - 8, 40, 1, STONE[4]); for (let x = 8; x < 44; x += 9) g.rect(x, H - 7, 1, 7, STONE[0]);
  g.rect(8, 30, 32, 28, WOOD[2]);
  g.rect(10, 34, 28, 22, WOOD[1]); for (let x = 10; x < 38; x += 3) g.rect(x, 34, 1, 22, WOOD[3]); for (let y = 34; y < 56; y += 4) g.rect(10, y, 28, 1, WOOD[3]); g.rect(24, 34, 1, 22, TIMBER[1]);
  for (const x of [8, 37]) { g.rect(x, 30, 3, 28, VERM[2]); g.set(x, 30, VERM[4]); }
  roofFront(g, 0, W - 1, 12, 28, ROOFS.dark, { inset: 4, seed: 77 });
  // Rope, papers, the bell and its rope, the offering box.
  for (let x = 8; x < 40; x++) g.set(x, 32 + Math.round(Math.sin(((x - 8) / 32) * Math.PI) * 2), '#d8c088');
  for (const x of [14, 23, 32]) { g.rect(x, 34, 2, 2, '#ffffff'); g.rect(x + 1, 36, 2, 2, '#ffffff'); }
  g.oval(24, 34, 2, 2, GOLD[2]); g.set(23, 33, GOLD[3]);
  for (let y = 37; y < 54; y++) g.set(24 + (y % 2), y, y % 4 < 2 ? VERM[2] : '#ffffff');
  g.rect(16, 52, 16, 6, WOOD[1]); g.rect(16, 52, 16, 1, WOOD[3]); for (let x = 17; x < 32; x += 2) g.set(x, 53, TIMBER[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Small things ---
function kitsune() {
  const g = new Grid(16, 30);
  g.rect(3, 24, 10, 6, STONE[2]); g.rect(3, 24, 10, 1, STONE[4]);
  g.oval(8, 18, 4, 5, STONE[3]); g.oval(8, 9, 3, 3, STONE[3]); g.set(6, 5, STONE[3]); g.set(6, 4, STONE[4]); g.set(10, 5, STONE[3]); g.set(10, 4, STONE[2]);
  g.rect(8, 11, 3, 1, STONE[2]); g.set(7, 9, TIMBER[0]); g.set(9, 9, TIMBER[0]);
  g.rect(5, 13, 7, 3, VERM[2]); g.rect(6, 16, 5, 1, VERM[1]);
  g.line(12, 21, 14, 14, STONE[3]); g.set(14, 13, STONE[4]);
  g.set(5, 20, MOSS[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function sake() {
  const g = new Grid(32, 36);
  const barrel = (x, y, mark) => {
    g.rect(x, y, 14, 14, '#d8c088'); g.rect(x, y, 14, 2, '#ece0b0'); g.rect(x, y + 12, 14, 2, '#a88848');
    for (let k = 0; k < 14; k += 2) g.set(x + k, y + 6, '#b89858');
    g.rect(x, y + 3, 14, 1, '#7a5a30'); g.rect(x, y + 10, 14, 1, '#7a5a30');
    g.rect(x + 5 + (mark === VERM[1] ? 0 : 1), y + 3, 4, 9, PLASTER[4]); g.rect(x + 6 + (mark === VERM[1] ? 0 : 1), y + 4, 2, 7, mark);
    g.set(x, y, null); g.set(x + 13, y, null); g.set(x, y + 13, null); g.set(x + 13, y + 13, null);
  };
  barrel(2, 21, VERM[2]); barrel(16, 21, NOREN.indigo[2]); barrel(9, 7, VERM[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function buckets() {
  const g = new Grid(16, 32);
  g.rect(2, 20, 12, 12, WOOD[2]); g.rect(2, 20, 12, 1, WOOD[4]); g.rect(2, 24, 12, 1, TIMBER[1]); g.rect(2, 29, 12, 1, TIMBER[1]);
  const b = (x, y) => { g.rect(x, y, 4, 4, VERM[2]); g.rect(x, y, 4, 1, VERM[4]); g.set(x + 1, y + 2, PLASTER[4]); g.rect(x, y + 3, 4, 1, VERM[0]); };
  b(2, 16); b(6, 16); b(10, 16); b(4, 12); b(8, 12); b(6, 8);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function pots() {
  const g = new Grid(16, 22);
  g.rect(1, 15, 6, 7, '#6a4a7a'); g.rect(1, 15, 6, 1, '#8a6a9a');
  g.rect(9, 13, 6, 9, '#4a6a8a'); g.rect(9, 13, 6, 1, '#6a8aaa');
  g.oval(4, 12, 3, 3, LEAF[1]); g.oval(3, 11, 1, 1, LEAF[3]); g.set(5, 10, VERM[3]); g.set(3, 13, PETAL[1]);
  g.rect(12, 2, 1, 11, '#b89a5a'); for (let y = 3; y < 12; y += 2) { g.set(11 + (y % 4 ? 0 : 2), y, LEAF[2]); } g.set(11, 4, NOREN.sky[3]); g.set(13, 7, NOREN.plum[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function signStand() {
  const g = new Grid(16, 30);
  g.line(3, 29, 5, 8, WOOD[1]); g.line(12, 29, 10, 8, WOOD[1]);
  g.rect(3, 6, 10, 18, TIMBER[1]); g.rect(4, 7, 8, 16, PLASTER[3]);
  g.rect(4, 7, 8, 3, VERM[2]);
  for (let y = 12; y < 22; y += 3) g.rect(5, y, 6, 1, TIMBER[1]);
  g.oval(8, 4, 2, 1, VERM[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function fence() {
  const g = new Grid(32, 24);
  for (let x = 1; x < 31; x += 2) { g.rect(x, 8, 2, 15, x % 4 === 1 ? '#a8b05a' : '#c8d07a'); g.set(x, 8, '#e0e6a0'); }
  for (const y of [11, 18]) { g.rect(0, y, 32, 2, '#7a8a3a'); for (let x = 2; x < 32; x += 6) g.set(x, y, TIMBER[0]); }
  for (const x of [0, 29]) { g.rect(x, 6, 3, 18, WOOD[2]); g.rect(x, 6, 1, 18, WOOD[4]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function bench(f = 0) {
  const g = new Grid(40, 58);
  // The parasol: a wide red dome on a tall pole.
  g.rect(19, 10, 2, 40, '#c8a870');
  for (let y = 2; y <= 16; y++) { const half = Math.round(19 * Math.sqrt(Math.max(0, 1 - ((16 - y) / 15) ** 2))); for (let x = 20 - half; x <= 19 + half; x++) { const rib = ((x - 20 + 40) % 6 === 0); g.set(x, y, y > 14 ? VERM[1] : rib ? VERM[1] : (x < 20 ? VERM[3] : VERM[2])); } }
  for (let x = 1; x < 39; x += 3) g.set(x, 17, VERM[0]);
  g.rect(18, 1, 4, 2, GOLD[2]);
  // The bench: red felt over a wooden frame.
  g.rect(2, 40, 36, 5, VERM[2]); g.rect(2, 40, 36, 1, VERM[4]); g.rect(2, 44, 36, 1, VERM[0]);
  for (let x = 3; x < 37; x += 2) g.set(x, 45, VERM[1]);
  for (const x of [4, 34]) g.rect(x, 46, 2, 11, WOOD[1]);
  g.rect(4, 52, 32, 1, WOOD[1]);
  // A teacup and a plate of dango on it.
  g.rect(9, 38, 3, 2, NOREN.green[2]); g.rect(26, 39, 6, 1, PLASTER[4]); g.set(27, 38, PETAL[1]); g.set(29, 38, PLASTER[4]); g.set(31, 38, LEAF[3]);
  void f;
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function petalDrift(w) {
  const g = new Grid(w, 12);
  for (let y = 0; y < 12; y++) for (let x = 0; x < w; x++) {
    const e = ((x - w / 2) / (w / 2)) ** 2 + ((y - 6) / 5) ** 2;
    const n = r(x * 13 + y * 7 + w);
    if (e < 0.55 && n < 0.85) g.set(x, y, PETAL[Math.floor(r(x * 5 + y * 11) * 4)]);
    else if (e < 1 && n < 0.35) g.set(x, y, PETAL[Math.floor(r(x * 7 + y) * 4)]);
    if (g.get(x, y) && r(x * 3 + y * 17) < 0.1) g.set(x, y, '#d8709a');
  }
  return done(g);
}
function puddle() {
  const g = new Grid(32, 12);
  for (let y = 0; y < 12; y++) for (let x = 0; x < 32; x++) {
    const e = ((x - 16) / 14) ** 2 + ((y - 6) / 4.5) ** 2 + (r(x * 3 + y * 11) - 0.5) * 0.25;
    if (e < 0.78) g.set(x, y, y < 5 ? '#a6d6ea' : '#8cc4dc');
    else if (e < 1) g.set(x, y, '#7e5a38');
  }
  g.rect(8, 4, 7, 1, '#e2f4fa'); g.set(20, 7, PETAL[1]); g.set(21, 7, PETAL[2]); g.set(12, 8, PETAL[0]);
  return done(g);
}

function quench(f = 0) {
  const g = new Grid(16, 30);
  g.rect(2, 18, 12, 11, WOOD[2]); g.rect(2, 18, 1, 11, WOOD[4]); for (let x = 4; x < 14; x += 3) g.rect(x, 19, 1, 10, WOOD[1]);
  g.rect(2, 20, 12, 1, IRON[2]); g.rect(2, 26, 12, 1, IRON[2]);
  g.oval(8, 18, 6, 2, WOOD[3]); g.oval(8, 18, 5, 1, '#5a8aa0'); g.set(6, 18, '#9ac4d8');
  const st = 'rgba(255, 255, 255, 0.5)';
  for (let k = 0; k < 5; k++) g.set(5 + ((k * 3 + f) % 7), 14 - k * 2 - (f % 2), st);
  for (let k = 0; k < 3; k++) g.set(9 + ((k * 2 + f) % 4), 12 - k * 3, st);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function bladeRack() {
  const g = new Grid(16, 30);
  g.rect(1, 12, 2, 18, WOOD[2]); g.rect(13, 12, 2, 18, WOOD[2]); g.rect(1, 12, 14, 2, WOOD[3]); g.rect(1, 12, 14, 1, WOOD[4]); g.rect(1, 24, 14, 2, WOOD[2]);
  for (let k = 0; k < 4; k++) { const x = 4 + k * 3; g.rect(x, 4, 1, 16, IRON[3]); g.set(x, 4, IRON[4]); g.rect(x - 1, 20, 3, 1, GOLD[1]); g.rect(x, 21, 1, 3, k % 2 ? NOREN.indigo[1] : TIMBER[1]); g.set(x, 17, IRON[1]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The sprites ---
const Y = Object.fromEntries(Object.keys(STALLS).map((k) => [k, yatai(k, 0)]));
export const CHW_PROP_SPRITES = {
  ...Object.fromEntries(Object.entries(B).filter(([k]) => !k.endsWith('__anim'))),
  chw_eave_lanterns: eaveLanterns(0),
  chw_chochin_line: chochinLine(5, 0),
  chw_chochin_line_3: chochinLine(3, 0),
  ...Object.fromEntries(Object.entries(Y).map(([k, v]) => [`chw_yatai_${k}`, v.rows])),
  chw_nobori_a: nobori('a'), chw_nobori_b: nobori('b'), chw_nobori_c: nobori('c'),
  chw_koinobori: koinobori(0),
  chw_yagura: yagura(0),
  chw_bench_red: bench(0),
  chw_cherry_a: cherry('a'), chw_cherry_b: cherry('b'),
  chw_toro: toro(), chw_andon: andon(), chw_torii: torii(), chw_shrine: shrine(), chw_kitsune: kitsune(),
  chw_sake: sake(), chw_buckets: buckets(), chw_pots: pots(), chw_sign_stand: signStand(), chw_fence: fence(),
  chw_quench: quench(0), chw_blade_rack: bladeRack(),
  chw_petals_a: petalDrift(32), chw_petals_b: petalDrift(16), chw_puddle: puddle(),
};

// --- Animations (named after the export: CHW_SMITHY_4_SPRITES is 'chw_smithy_4') ---
export const CHW_SMITHY_4_SPRITES = frames(B.chw_smithy_4__anim);
export const CHW_FORGE_7_SPRITES = frames(B.chw_forge_7__anim);
export const CHW_EAVE_LANTERNS_SPRITES = frames([0, 1, 2, 3].map((f) => eaveLanterns(f)));
export const CHW_CHOCHIN_LINE_SPRITES = frames([0, 1, 2, 3].map((f) => chochinLine(5, f)));
export const CHW_CHOCHIN_LINE_3_SPRITES = frames([0, 1, 2, 3].map((f) => chochinLine(3, f)));
export const CHW_NOBORI_A_SPRITES = frames([0, 1, 2, 3].map((f) => nobori('a', f)));
export const CHW_NOBORI_B_SPRITES = frames([0, 1, 2, 3].map((f) => nobori('b', f)));
export const CHW_NOBORI_C_SPRITES = frames([0, 1, 2, 3].map((f) => nobori('c', f)));
export const CHW_KOINOBORI_SPRITES = frames([0, 1, 2, 3].map((f) => koinobori(f)));
export const CHW_QUENCH_SPRITES = frames([0, 1, 2, 3].map((f) => quench(f)));
export const CHW_YAGURA_SPRITES = frames([0, 1].map((f) => yagura(f)));
export const CHW_YATAI_TAKOYAKI_SPRITES = frames([0, 1].map((f) => yatai('takoyaki', f).rows));
export const CHW_YATAI_YAKIZAKANA_SPRITES = frames([0, 1].map((f) => yatai('yakizakana', f).rows));
export const CHW_YATAI_KINGYO_SPRITES = frames([0, 1, 2, 3].map((f) => yatai('kingyo', f).rows));

export const CHW_FOOTPRINTS = {
  chw_house_4: 4, chw_house_5: 5, chw_house_low_4: 4, chw_door_4: 4, chw_door_5: 5, chw_shop_tools_4: 4, chw_shop_knives_4: 4,
  chw_armourer_4: 4, chw_shop_shut_5: 5, chw_teahouse_5: 5, chw_smithy_4: 4, chw_forge_7: 7, chw_eave_lanterns: 4,
  chw_chochin_line: 5, chw_chochin_line_3: 3,
  ...Object.fromEntries(Object.keys(STALLS).map((k) => [`chw_yatai_${k}`, 3])),
  chw_nobori_a: 1, chw_nobori_b: 1, chw_nobori_c: 1, chw_koinobori: 1, chw_yagura: 5, chw_bench_red: 2,
  chw_cherry_a: 1, chw_cherry_b: 1, chw_toro: 1, chw_andon: 1, chw_torii: 4, chw_shrine: 3, chw_kitsune: 1,
  chw_sake: 2, chw_buckets: 1, chw_pots: 1, chw_sign_stand: 1, chw_fence: 2, chw_quench: 1, chw_blade_rack: 1, chw_petals_a: 2, chw_petals_b: 1, chw_puddle: 2,
};

// --- What glows at night (lamplight.js reads this by sprite name, in lamplit rooms only: the fn_ rooms). Each light
// is placed from the middle of the prop's foot (up is negative). ---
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
export const CHW_GLOWS = {
  ...Object.fromEntries(Object.entries(LIGHTS).map(([k, v]) => [k, glowsFrom(v.lights, v.W, v.H)])),
  ...Object.fromEntries(Object.entries(Y).map(([k, v]) => [`chw_yatai_${k}`, glowsFrom(v.lights, 48, 52).concat([{ dy: -14, pool: 64, strength: 0.32, flicker: 0.3, color: WARM }])])),
  chw_eave_lanterns: [-24, -8, 8, 24].map((dx) => ({ dx, dy: -34, bloom: 9, strength: 0.8, flicker: 0.5, color: LANTERN_C })).concat([{ dy: -20, pool: 64, strength: 0.26, flicker: 0.3, color: LANTERN_C }]),
  chw_chochin_line: [-30, -18, -6, 6, 18, 30].map((dx) => ({ dx, dy: -42, bloom: 10, strength: 0.8, flicker: 0.5, color: LANTERN_C })).concat([-20, 20].map((dx) => ({ dx, dy: -20, pool: 60, strength: 0.28, flicker: 0.3, color: LANTERN_C }))),
  chw_chochin_line_3: [-14, 0, 14].map((dx) => ({ dx, dy: -42, bloom: 10, strength: 0.8, flicker: 0.5, color: LANTERN_C })).concat([{ dy: -20, pool: 56, strength: 0.28, flicker: 0.3, color: LANTERN_C }]),
  chw_yagura: [-32, -21, -10, 1, 12, 23, 34].map((dx) => ({ dx, dy: -60, bloom: 9, strength: 0.75, flicker: 0.5, color: LANTERN_C })).concat([{ dy: -30, pool: 110, strength: 0.4, flicker: 0.3, color: LANTERN_C }]),
  chw_toro: [{ dy: -24, bloom: 7, strength: 0.6, flicker: 0.6, color: FIRE_C }, { dy: -4, pool: 36, strength: 0.25, flicker: 0.4, color: WARM }],
  chw_andon: [{ dy: -31, bloom: 11, strength: 0.7, flicker: 0.3, color: WARM }, { dy: -6, pool: 60, strength: 0.38, flicker: 0.25, color: WARM }],
};
