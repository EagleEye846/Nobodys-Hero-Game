// CHERRYWICK, THE FESTIVAL GROUND AND ITS NIGHT ROOMS (chapter 7): the pieces for the festival ground (ww_8) and the
// night rooms built from it or beside it: games row west (fn_7), the shooting alley (fn_8), the drum yard (fn_9), the
// prize booth lane (fn_10) and the sweet-makers' corner (fn_11). (draft, 16 Dec 2026)
// Drawn like cherrywickConcept.js (ashProps.js's Grid, 16 pixels to a tile, standing on the bottom edge, centred over
// the footprint), with their own colour characters (U+8800 to U+89FF, CHWG_PALETTE). Every id starts `chwg_`. Every
// piece is solid (the props default) unless a room says `walkable`. The number after each name is its footprint.
//
// THE BON GROUND (ww_8 and fn_7 share it)
//   chwg_bon_lines (27; decor, walkable) the lantern ropes running out from the yagura (chw_yagura) to six poles.
//     It only lines up laid exactly so: the yagura at (19, 15), the poles (chwg_pole) at (9, 8), (6, 13), (10, 19),
//     (29, 8), (32, 13), (28, 19), and this at (6, 16).
//   chwg_pole (1) a red lantern pole, gold cap, a white lantern on an arm
//   chwg_old_cherry (3) a great old cherry, its low bough on a wooden crutch (Bramble climbs it: trunk on the middle tile)
//   chwg_shuttle_snag (anim) a shuttlecock and a painted paddle caught in the crown; chwg_shuttle_down (flat) the two
//   on the grass. chwg_kite_snag (2, anim) a paper kite caught by its string; chwg_kite_down (flat)
//   chwg_stage (7) the contest stage, half built: left half boarded, right half joists, curtain rolled on its beam
//   chwg_signup_table (2), chwg_winners_board (2) the sign-up table (book, brush, bell, card) and the board of plates
//   chwg_stall_frame (3), chwg_stall_half (3) a stall's bare red frame, and one half dressed
//   chwg_cart_carp (3), chwg_cart_poles (3) a two-wheeled handcart of paper carp / of lantern poles
//   chwg_bales (2) straw rice bales; chwg_crates (1); chwg_barrel (1); chwg_sacks (1); chwg_chalk (6, flat)
//   chwg_top_barrel (2, anim) the top duel's barrel, two tops spinning on its head
//   chwg_juggle (anim, decor) a juggler's balls in the air
//   chwg_taiko (2) a big drum on its stand; chwg_taiko_small (1)
//   chwg_poster (1) a post with the Old Brolly poster
//   chwg_parasol_hats / _pickles / _popguns (3) a low red-felt stall under a big red parasol
// THE SHOOTING ALLEY (fn_8)
//   chwg_shateki (8, anim) the cork-gun gallery: three shelves of prizes, a bell swinging on its bracket
//   chwg_shateki_counter (8) its long counter, cork guns on strings
//   chwg_shut_stall (3) a stall with its shutters down and a board nailed across
//   chwg_awning (4; walkable, solidSides 5) red-and-cream canvas on two poles
//   chwg_sawdust (2) a heap of sawdust and corks (dug: _dig, _dug); chwg_corks (1, flat)
// THE DRUM YARD (fn_9)
//   chwg_drum_tower (7) the great drum tower: three storeys, a drum on each, lit lamps, rest ledge and top landing
//     drawn so they sit on fn_9's rows (top landing rows 3-4, the ledge row 11); laid at (15, 20)
//   chwg_brolly_stage (3) the Brolly Society's little stage of boxes; chwg_chair (1); chwg_society_board (2)
//   chwg_curtain (1) the stage's side curtain, hanging at the yard's east edge
// THE PRIZE LANE AND THE SWEET CORNER (fn_10, fn_11)
//   chwg_prize_booth (4) the prize booth, hung top to bottom with prizes
//   chwg_paint_table (2) the doll-painter's table, figures drying in a row
//   chwg_maku (3), chwg_maku_b (3) red-and-white festival curtain on bamboo poles (the lane's sides)
//   chwg_hedge, _l, _r, _side (1), chwg_hedge_gap2 (2; a kid-sized hole) a clipped hedge; chwg_sugar_tin (1)
//   chwg_body_1 .. chwg_body_4 invisible blocks (behind a stage's front row)

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHWG_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x8800;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x89ff) throw new Error(`cherrywickPropsG.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWG_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours (the town's own, as cherrywickConcept.js) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const LACQ = ['#5c1410', '#8e1f18', '#b83224', '#d84a30', '#f07850'];
const BLACK = ['#1c1216', '#2e2026', '#4a3840', '#6e5a62'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const CEDAR = ['#3e2a20', '#5a3c2a', '#765038', '#94684a', '#b08460'];
const TILE = ['#2c303a', '#3e4450', '#565e6c', '#737c8a', '#98a0ac'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const CROWN = ['#b8608a', '#d47ca2', '#e896ba', '#f4b2cc', '#f9c8da', '#fde4ee'];
const BARK = ['#2e1c20', '#43292e', '#5e3c40', '#7e5458'];
const PINE = ['#1c4232', '#2a6040', '#3c7e4c', '#5c9e5a', '#88c070'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const CREAM = ['#c8b894', '#e6d8b8', '#f6ecd4', '#fffaf0'];
const INDIGO = ['#1e2a52', '#2e3e74', '#465a98', '#6c82bc'];
const RED_L = ['#8e1f18', '#c8362a', '#e8553c', '#f88a6a', '#ffc0a8'];
const WHITE_L = ['#c8bca4', '#e8dec8', '#f8f0e0', '#fffaf0', '#ffffff'];
const STRAW = ['#7a5e2a', '#a8843c', '#c8a452', '#e2c472', '#f4dc98'];
const HEDGE = ['#1a3a26', '#245032', '#33683e', '#4a8450', '#6ea266'];
const ROPE = '#3a2a24';
const SHADE = 'rgba(14, 10, 20, 0.30)';
const DARK_IN = '#24141a';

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
// A paper lantern hung on a cord from (cx, y). Returns its middle.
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
    g.set(cx - half, yy, c[1]); g.set(cx + half, yy, c[1]); if (half > 1) g.set(cx - half + 1, yy, c[3]);
    if (h > 5 && k % 2 === 1) for (let x = cx - half + 1; x < cx + half; x++) if ((x + k) % 2) g.set(x, yy, c[1]);
  }
  const mid = top + 1 + Math.floor(h / 2);
  if (h > 5) { if (col === 'white') g.rect(cx - 1, mid - 1, 3, 2, RED_L[1]); else g.rect(cx, mid - 2, 1, 4, c[4]); }
  else g.set(cx, mid, c[4]);
  g.rect(cx - 1, top + h + 1, 3, 1, BLACK[0]);
  return { x: cx, y: mid };
}
// A crown of blossom: overlapping clumps lit from the top left, ragged at the edge (as cherrywickProps.js's cherries).
function crown(g, blobs, seed) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    let best = -1; let bi = -1;
    blobs.forEach(([bx, by, rx, ry], i) => { const e = 1 - (((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2); if (e > best) { best = e; bi = i; } });
    const rag = (r(seed + x * 17 + y * 29) - 0.5) * 0.35 + (r(seed + Math.floor(x / 3) * 7 + Math.floor(y / 3) * 11) - 0.5) * 0.3;
    if (best + rag < 0.02) continue;
    const [bx, by, rx, ry] = blobs[bi];
    const nx = (x - bx) / rx; const ny = (y - by) / ry;
    const light = -nx * 0.55 - ny * 0.85 + (r(seed + x * 3 + y * 5) - 0.5) * 0.18 + (r(seed + Math.floor(x / 4) * 5 + Math.floor(y / 3) * 9) - 0.5) * 0.35;
    g.set(x, y, light > 0.75 ? CROWN[5] : light > 0.3 ? CROWN[4] : light > -0.15 ? CROWN[3] : light > -0.6 ? CROWN[2] : light > -1 ? CROWN[1] : CROWN[0]);
  }
}
// A wooden post with a lit and a dark side.
function post(g, x, y0, y1, w = 3, pal = WOOD) {
  g.rect(x, y0, w, y1 - y0, pal[2]); g.set(x, y0, pal[3]); g.rect(x, y0, 1, y1 - y0, pal[3]); g.rect(x + w - 1, y0, 1, y1 - y0, pal[0]);
}
// Planks seen from above, running across: rows of boards with joints.
function boards(g, x0, y0, w, h, seed, pal = WOOD) {
  for (let y = y0; y < y0 + h; y++) {
    const row = Math.floor((y - y0) / 4);
    for (let x = x0; x < x0 + w; x++) {
      const joint = (x - x0 + row * 11) % 23 === 0;
      const edge = (y - y0) % 4 === 3;
      g.set(x, y, edge ? pal[1] : joint ? pal[1] : (y - y0) % 4 === 0 ? pal[3] : r(seed + x * 7 + row * 13) < 0.12 ? pal[1] : pal[2]);
    }
  }
}
// A taiko's head facing you: skin, a gold-tacked rim, the three-comma crest.
function drumHead(g, cx, cy, rad, seed = 1) {
  g.oval(cx, cy, rad + 2, rad + 2, '#6a2a1c'); g.oval(cx, cy, rad + 1, rad + 1, '#8a3a24');
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.set(Math.round(cx + Math.cos(a) * (rad + 1)), Math.round(cy + Math.sin(a) * (rad + 1)), GOLD[2]); }
  g.oval(cx, cy, rad, rad, '#e8d8b4'); g.oval(cx - 1, cy - 1, rad - 2, rad - 2, '#f6ecd4');
  const s = Math.max(1, Math.round(rad / 5));
  g.oval(cx - s, cy - s, s, s, LACQ[2]); g.oval(cx + s + 1, cy, s, s, INDIGO[2]); g.oval(cx, cy + s + 1, s, s, GOLD[2]);
  if (rad > 8) { g.set(cx - s - 1, cy - s + 2, LACQ[2]); g.set(cx + s + 3, cy - 2, INDIGO[2]); g.set(cx - 2, cy + s + 2, GOLD[2]); }
}
// A strip of red-and-white festival curtain (kohaku maku): vertical bands, darker in the folds.
function kohaku(g, x0, y0, w, h, band = 5) {
  for (let x = x0; x < x0 + w; x++) {
    const red = Math.floor((x - x0) / band) % 2 === 0;
    const fold = (x - x0) % band === band - 1;
    for (let y = y0; y < y0 + h; y++) {
      const pal = red ? RED_L : WHITE_L;
      g.set(x, y, fold ? pal[1] : y === y0 ? pal[3] : y === y0 + h - 1 ? pal[1] : pal[2]);
    }
  }
}

// =====================================================================================================================
// THE BON GROUND
// =====================================================================================================================

// --- A red lantern pole (1): the bon lines tie off to the ring at its top (8, 4). ---
function pole() {
  const g = new Grid(16, 66);
  post(g, 6, 4, 62, 4, LACQ);
  g.rect(6, 22, 4, 1, GOLD[2]); g.rect(6, 50, 4, 1, GOLD[1]);
  g.rect(5, 1, 6, 3, GOLD[2]); g.rect(5, 1, 6, 1, GOLD[3]); g.set(7, 0, GOLD[3]); g.set(8, 0, GOLD[2]);
  g.set(7, 5, BLACK[1]); g.set(9, 5, BLACK[1]);
  // An arm with a white lantern on it.
  g.rect(10, 14, 4, 1, BLACK[2]);
  chochin(g, 13, 15, 'white', { h: 6, w: 4, cord: 1 });
  g.rect(4, 60, 8, 6, STONE[2]); g.rect(4, 60, 8, 1, STONE[4]); g.rect(3, 64, 10, 2, STONE[1]);
  g.set(5, 61, MOSS[1]); g.set(10, 63, PETAL[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
const POLE_LIGHTS = [{ x: 13, y: 20, kind: 'lantern' }];

// --- The bon lines: lantern ropes from the yagura's two top corners out to six poles. ---
const BON_W = 432; const BON_H = 192;
const BON_FROM = { l: [212, 92], r: [284, 92] };
const BON_TO = [['l', 56, 2], ['l', 8, 82], ['l', 72, 178], ['r', 376, 2], ['r', 424, 82], ['r', 360, 178]];
function bonLines() {
  const g = new Grid(BON_W, BON_H);
  const lights = [];
  BON_TO.forEach(([side, tx, ty], i) => {
    const [fx, fy] = BON_FROM[side];
    const len = Math.hypot(tx - fx, ty - fy);
    const steps = Math.ceil(len * 1.5);
    const sag = 6 + len / 22;
    const at = (t) => [fx + (tx - fx) * t, fy + (ty - fy) * t + sag * 4 * t * (1 - t)];
    for (let s = 0; s <= steps; s++) { const [x, y] = at(s / steps); g.set(x, y, ROPE); }
    const n = Math.max(3, Math.floor(len / 13));
    for (let k = 1; k < n; k++) {
      const [x, y] = at(k / n);
      const col = (k + i) % 2 ? 'red' : 'white';
      const p = chochin(g, Math.round(x), Math.round(y) + 1, col, { h: 5, w: 4, cord: 1 + (k % 2) });
      if (k % 2 === 0) lights.push({ x: p.x, y: p.y, kind: 'lantern' });
    }
    // Little paper flags between the lanterns, on the upper ropes.
    if (ty < fy) for (let k = 0; k < n; k++) { const [x, y] = at((k + 0.5) / n); g.set(x, y + 1, [GOLD[2], PETAL[1], INDIGO[3]][k % 3]); g.set(x + 1, y + 1, [GOLD[1], PETAL[0], INDIGO[2]][k % 3]); }
  });
  return { rows: done(g), lights };
}

// --- The great old cherry (3), its low bough on a crutch. Trunk on the middle tile. ---
function oldCherry() {
  const W = 96; const H = 112;
  const g = new Grid(W, H);
  const cx = 48; const seed = 811;
  // The trunk: thick, twisted, splitting low into three.
  for (let y = 58; y < H - 1; y++) {
    const t = (y - 58) / (H - 59);
    const w = Math.round(7 + t * 4 + (y > H - 8 ? (y - (H - 8)) * 1.6 : 0));
    const lean = Math.round(Math.sin(y / 11) * 2 - t * 1);
    const x0 = cx - Math.floor(w / 2) + lean;
    g.rect(x0, y, w, 1, BARK[1]); g.set(x0, y, BARK[3]); g.set(x0 + 1, y, BARK[2]); g.set(x0 + w - 1, y, BARK[0]);
    if ((y * 7) % 5 === 0) g.set(x0 + 2 + (y % (w - 3)), y, BARK[0]);
  }
  g.thick(cx - 2, 62, cx - 30, 52, 4, BARK[1]); g.line(cx - 2, 60, cx - 30, 50, BARK[3]);
  g.thick(cx - 30, 52, cx - 40, 46, 2, BARK[1]);
  g.thick(cx + 2, 60, cx + 26, 40, 3, BARK[1]); g.line(cx + 1, 58, cx + 25, 38, BARK[2]);
  g.thick(cx, 60, cx - 4, 30, 3, BARK[1]); g.line(cx - 1, 60, cx - 5, 30, BARK[3]);
  // (the crutch is drawn after the crown, under the low bough)
  // The crown.
  crown(g, [[cx, 30, 30, 20], [cx - 28, 42, 17, 12], [cx + 26, 36, 18, 13], [cx - 12, 16, 18, 12], [cx + 14, 14, 17, 11], [cx, 48, 20, 9], [cx - 40, 50, 8, 6], [cx + 38, 48, 8, 6], [cx - 2, 6, 10, 6]], seed);
  for (const [x0, y0, x1, y1] of [[cx - 26, 50, cx - 32, 44], [cx + 20, 44, cx + 27, 40], [cx - 3, 40, cx - 6, 33], [cx + 8, 46, cx + 12, 41]]) g.line(x0, y0, x1, y1, BARK[1]);
  // The long low bough reaching out west under the crown, and the wooden crutch holding it up, on a stone.
  g.thick(cx - 3, 64, cx - 24, 57, 4, BARK[1]); g.line(cx - 3, 62, cx - 24, 55, BARK[3]); g.thick(cx - 24, 57, cx - 30, 52, 2, BARK[1]);
  g.thick(cx - 22, H - 3, cx - 21, 59, 2, WOOD[2]); g.line(cx - 23, H - 3, cx - 22, 59, WOOD[4]);
  g.line(cx - 21, 59, cx - 25, 55, WOOD[2]); g.line(cx - 21, 59, cx - 17, 56, WOOD[2]);
  g.rect(cx - 26, H - 4, 8, 3, STONE[2]); g.rect(cx - 26, H - 4, 8, 1, STONE[4]);
  g.rect(cx - 22, 60, 3, 2, '#e8dcc0'); g.set(cx - 21, 62, LACQ[2]);
  // Moss on the roots, a shimenawa rope round the trunk (it's an honoured old tree).
  g.rect(cx - 6, 74, 13, 2, '#d8c088'); for (const x of [cx - 3, cx + 2]) { g.rect(x, 76, 2, 2, '#ffffff'); g.rect(x + 1, 78, 2, 2, '#ffffff'); }
  for (let x = cx - 9; x < cx + 10; x++) if (r(seed + x) < 0.5) g.set(x, H - 2, MOSS[Math.floor(r(seed + x * 5) * 3)]);
  outlineLit(g);
  for (let k = 0; k < 14; k++) { const x = Math.floor(4 + r(seed + k * 13) * (W - 8)); const y = Math.floor(62 + r(seed + k * 7) * (H - 66)); if (!g.get(x, y)) g.set(x, y, PETAL[k % 4]); }
  for (let x = cx - 16; x <= cx + 16; x++) if (!g.get(x, H - 1) && r(seed + x) < 0.6) g.set(x, H - 1, PETAL[Math.floor(r(seed + x * 3) * 4)]);
  return done(g);
}

// --- What's caught in the crown: a shuttlecock and a painted paddle (hanetsuki), a kite. ---
function shuttleSnag(f = 0) {
  const g = new Grid(16, 16);
  // The paddle (hagoita): a long board, painted, wedged at a slant.
  g.thick(3, 14, 6, 4, 1, WOOD[1]);
  g.poly([[5, 2], [10, 1], [12, 9], [7, 11]], CREAM[2]); g.line(5, 2, 7, 11, CREAM[3]);
  g.rect(8, 3, 2, 3, LACQ[2]); g.set(9, 6, '#2a1a1a'); g.rect(8, 7, 3, 2, INDIGO[2]); g.set(10, 4, GOLD[2]);
  // The shuttlecock: a black seed with red and yellow feathers.
  const s = f ? 1 : 0;
  g.rect(12, 11, 2, 2, BLACK[0]); g.set(12 + s, 9, LACQ[3]); g.set(13, 8 + s, GOLD[3]); g.set(14 - s, 9, '#3e8a5a'); g.set(11, 10, LACQ[2]); g.set(14, 10, GOLD[2]);
  outlineLit(g);
  return done(g);
}
function shuttleDown() {
  const g = new Grid(16, 16);
  g.poly([[1, 12], [3, 6], [10, 5], [9, 11]], CREAM[2]); g.thick(9, 8, 14, 9, 1, WOOD[1]);
  g.rect(4, 7, 3, 2, LACQ[2]); g.rect(5, 9, 3, 2, INDIGO[2]); g.set(6, 7, GOLD[2]);
  g.rect(11, 12, 2, 2, BLACK[0]); g.set(12, 11, LACQ[3]); g.set(13, 11, GOLD[3]); g.set(14, 12, '#3e8a5a'); g.set(13, 13, LACQ[2]);
  g.set(2, 14, PETAL[1]); g.set(8, 13, PETAL[2]);
  outlineLit(g);
  return done(g);
}
function kiteSnag(f = 0) {
  const g = new Grid(32, 24);
  // A diamond kite painted like Old Brolly (a red-and-white umbrella with one foot), tangled by its string.
  const sway = f ? 1 : 0;
  g.poly([[16 + sway, 1], [25 + sway, 9], [16 + sway, 19], [7 + sway, 9]], CREAM[2]);
  g.line(16 + sway, 1, 16 + sway, 19, WOOD[2]); g.line(7 + sway, 9, 25 + sway, 9, WOOD[2]);
  g.poly([[10 + sway, 10], [16 + sway, 5], [22 + sway, 10]], LACQ[2]); for (let x = 12; x < 22; x += 3) g.set(x + sway, 9, WHITE_L[3]);
  g.line(16 + sway, 10, 16 + sway, 15, BLACK[1]); g.set(15 + sway, 15, BLACK[1]); g.set(13 + sway, 7, '#ffffff'); g.set(13 + sway, 8, BLACK[0]);
  // The tail and the string, wound round a bough.
  for (let k = 0; k < 6; k++) g.set(17 + sway + (k % 2), 20 + k > 23 ? 23 : 20 + k, k % 2 ? GOLD[2] : LACQ[3]);
  g.line(7 + sway, 9, 2, 14, WHITE_L[1]); g.line(2, 14, 6, 18, WHITE_L[1]); g.line(6, 18, 1, 21, WHITE_L[1]);
  outlineLit(g);
  return done(g);
}
function kiteDown() {
  const g = new Grid(16, 12);
  g.poly([[8, 0], [14, 5], [8, 10], [2, 5]], CREAM[2]); g.line(8, 0, 8, 10, WOOD[2]);
  g.poly([[4, 6], [8, 2], [12, 6]], LACQ[2]); g.set(6, 4, '#ffffff'); g.line(8, 6, 8, 9, BLACK[1]);
  g.set(13, 9, GOLD[2]); g.set(14, 10, LACQ[3]); g.set(15, 11, GOLD[2]);
  outlineLit(g);
  return done(g);
}

// --- The contest stage, half built (7): its floor over rows 7-9, its front on row 10 (the room blocks the floor). ---
function stage() {
  const W = 112; const H = 104;
  const g = new Grid(W, H);
  const top = 40; const front = H - 18; // floor from y 40 to 86, the front face 86..103
  // Back posts and the beam with the curtain rolled on it.
  post(g, 4, 6, top + 4, 4, WOOD); post(g, 104, 6, top + 4, 4, WOOD);
  g.rect(0, 6, W, 5, WOOD[2]); g.rect(0, 6, W, 1, WOOD[4]); g.rect(0, 10, W, 1, WOOD[0]);
  g.rect(2, 2, 5, 4, WOOD[1]); g.rect(105, 2, 5, 4, WOOD[1]);
  for (let x = 6; x < W - 6; x++) { const c = Math.floor(x / 6) % 2 ? RED_L : WHITE_L; g.rect(x, 11, 1, 6, c[2]); g.set(x, 11, c[3]); g.set(x, 16, c[1]); }
  for (let x = 8; x < W - 8; x += 18) g.rect(x, 11, 2, 7, ROPE);
  // The floor, seen from above: the left half boarded, the right half only joists with the ground between.
  for (let y = top; y < front; y++) for (let x = 2; x < W - 2; x++) g.set(x, y, '#3a2a1e');
  for (let y = top; y < front; y++) for (let x = 2; x < W - 2; x++) if (r(900 + x * 13 + y * 7) < 0.08) g.set(x, y, '#5e8a44');
  boards(g, 2, top, 56, front - top, 901);
  for (let x = 58; x < W - 2; x += 9) { g.rect(x, top, 3, front - top, WOOD[2]); g.rect(x, top, 1, front - top, WOOD[3]); g.rect(x + 2, top, 1, front - top, WOOD[0]); }
  g.rect(56, top, W - 58, 3, WOOD[2]); g.rect(56, top, W - 58, 1, WOOD[4]);
  // Loose boards, a saw and a hammer on the done half.
  g.rect(64, top + 18, 22, 3, WOOD[3]); g.rect(64, top + 18, 22, 1, WOOD[4]); g.rect(70, top + 26, 18, 3, WOOD[3]);
  g.rect(20, top + 30, 9, 2, STONE[3]); g.rect(28, top + 29, 3, 4, WOOD[1]); g.rect(36, top + 10, 2, 6, WOOD[1]); g.rect(34, top + 10, 6, 2, BLACK[2]);
  // The front: a board skirt on the left, open joists on the right, a sign.
  for (let x = 2; x < W - 2; x++) for (let y = front; y < H - 2; y++) {
    const done_ = x < 58;
    if (done_) g.set(x, y, y === front ? WOOD[4] : (x % 14 === 0) ? WOOD[0] : y % 5 === 0 ? WOOD[1] : WOOD[2]);
    else if ((x - 58) % 9 < 3 || y === front) g.set(x, y, y === front ? WOOD[3] : WOOD[1]);
    else g.set(x, y, DARK_IN);
  }
  post(g, 0, top - 4, H - 1, 4, WOOD); post(g, W - 4, top - 4, H - 1, 4, WOOD); post(g, 55, front - 2, H - 1, 3, WOOD);
  g.rect(18, front + 3, 24, 9, CREAM[2]); g.rect(18, front + 3, 24, 1, CREAM[3]); for (let k = 0; k < 5; k++) g.rect(20 + k * 4, front + 6, 3, 1, LACQ[1]); g.rect(21, front + 9, 14, 1, BLACK[2]);
  // Lanterns tied to the front posts, already up for the night.
  chochin(g, 2, 26, 'red', { h: 6, w: 4, cord: 2 }); chochin(g, W - 3, 26, 'red', { h: 6, w: 4, cord: 2 });
  petalsOn(g, 2, W - 3, top, front, 907, 0.02);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The sign-up table (2) and the board of past winners (2). ---
function signupTable() {
  const g = new Grid(32, 30);
  g.rect(2, 14, 28, 4, BLACK[1]); g.rect(2, 14, 28, 1, BLACK[3]);
  for (let y = 18; y < 28; y++) g.rect(3, y, 26, 1, y === 18 ? LACQ[3] : LACQ[2]); for (let x = 3; x < 29; x += 6) g.rect(x, 19, 1, 9, LACQ[1]);
  // The book, open, empty; a brush on an ink stone; a bell.
  g.rect(6, 11, 12, 4, WHITE_L[3]); g.rect(12, 11, 1, 4, WHITE_L[1]); g.rect(6, 11, 12, 1, WHITE_L[4]);
  g.rect(19, 12, 4, 3, BLACK[0]); g.line(20, 11, 24, 8, WOOD[3]); g.set(24, 8, BLACK[1]);
  g.oval(26, 12, 2, 2, GOLD[2]); g.set(25, 11, GOLD[3]); g.set(26, 9, BLACK[2]);
  // BACK IN FIVE MINUTES, on a stick.
  g.rect(3, 2, 1, 12, WOOD[2]); g.rect(1, 1, 11, 6, CREAM[2]); g.rect(1, 1, 11, 1, CREAM[3]); for (let k = 0; k < 4; k++) g.rect(2 + k * 2 + (k > 1 ? 1 : 0), 3, 1, 2, BLACK[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function winnersBoard() {
  const g = new Grid(32, 46);
  post(g, 3, 10, 45, 3, CEDAR); post(g, 26, 10, 45, 3, CEDAR);
  g.poly([[0, 10], [5, 4], [26, 4], [31, 10]], TILE[2]); g.line(0, 10, 5, 4, TILE[4]); g.rect(5, 4, 21, 1, TILE[3]); g.rect(0, 10, 32, 1, TILE[0]);
  g.rect(5, 12, 22, 22, CEDAR[3]); g.rect(5, 12, 22, 1, CEDAR[4]); g.rect(5, 33, 22, 1, CEDAR[1]);
  for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { const px = 7 + x * 5; const py = 14 + y * 3; g.rect(px, py, 4, 2, y === 5 && x === 3 ? GOLD[3] : y < 2 ? GOLD[0] : GOLD[1]); g.set(px, py, GOLD[2]); }
  g.rect(9, 36, 14, 3, LACQ[2]); g.rect(9, 36, 14, 1, LACQ[4]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A stall's bare red frame (3), and one half dressed. ---
function stallFrame(half = false) {
  const W = 48; const H = 58;
  const g = new Grid(W, H);
  for (const x of [4, 41]) post(g, x, 12, H - 3, 3, LACQ);
  // The roof frame: rafters only on a bare one; half the cedar roof on and a noren rolled on the other.
  g.rect(1, 10, W - 2, 3, LACQ[2]); g.rect(1, 10, W - 2, 1, LACQ[4]);
  if (half) {
    for (let y = 2; y < 10; y++) { const x0 = 1 + Math.max(0, 4 - y); g.rect(x0, y, 26 - x0, 1, y % 3 ? CEDAR[2] : CEDAR[1]); g.set(x0, y, CEDAR[4]); }
    for (let x = 27; x < W - 2; x += 5) g.line(x, 10, x - 2, 3, WOOD[2]); g.rect(26, 3, W - 28, 1, WOOD[1]);
    g.rect(6, 13, 18, 10, INDIGO[1]); g.rect(6, 13, 18, 1, INDIGO[3]); for (let x = 9; x < 24; x += 5) g.rect(x, 14, 1, 9, INDIGO[0]);
    g.rect(13, 16, 4, 4, CREAM[3]); g.rect(26, 13, 18, 3, INDIGO[2]); g.rect(26, 13, 18, 1, INDIGO[3]);
  } else {
    for (let x = 3; x < W - 2; x += 6) g.line(x, 10, x - 1, 3, WOOD[2]); g.rect(1, 3, W - 2, 1, WOOD[1]);
  }
  // The counter, black, a cloth skirt on a half-dressed one, bare boards on a frame.
  g.rect(2, 36, W - 4, 3, BLACK[1]); g.rect(2, 36, W - 4, 1, BLACK[3]);
  if (half) { for (let y = 39; y < H - 3; y++) for (let x = 3; x < W - 3; x++) g.set(x, y, (x - 3) % 8 === 0 ? CREAM[0] : y === 39 ? CREAM[3] : CREAM[1]); }
  else { for (let y = 39; y < H - 3; y++) for (const x of [6, 23, 39]) g.rect(x, y, 2, 1, WOOD[1]); g.rect(4, 47, W - 8, 2, WOOD[2]); }
  // A hammer left on the counter.
  g.rect(28, 34, 8, 2, WOOD[3]); g.rect(35, 32, 3, 4, BLACK[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A two-wheeled handcart (3), with paper carp or lantern poles. ---
function cart(load) {
  const W = 48; const H = 38;
  const g = new Grid(W, H);
  // Shafts out to the left, the bed, the big wheel.
  g.rect(0, 24, 14, 2, WOOD[2]); g.rect(0, 24, 14, 1, WOOD[4]);
  g.rect(10, 20, 36, 6, WOOD[2]); g.rect(10, 20, 36, 1, WOOD[4]); g.rect(10, 25, 36, 1, WOOD[0]);
  g.oval(30, 29, 8, 8, WOOD[1]); g.oval(30, 29, 6, 6, null);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI; g.line(30 - Math.cos(a) * 6, 29 - Math.sin(a) * 6, 30 + Math.cos(a) * 6, 29 + Math.sin(a) * 6, WOOD[2]); }
  g.oval(30, 29, 1, 1, BLACK[1]);
  if (load === 'carp') {
    const cs = [[LACQ[2], LACQ[4]], [INDIGO[2], INDIGO[3]], ['#e8a030', '#f8d070'], [PETAL[0], PETAL[2]]];
    cs.forEach(([a, b], k) => {
      const y = 15 - k * 4; const x = 12 + (k % 2) * 4;
      g.rect(x, y, 28, 5, a); g.rect(x, y, 28, 1, b); g.poly([[x + 28, y], [x + 32, y - 2], [x + 31, y + 3], [x + 32, y + 7], [x + 28, y + 5]], a);
      g.oval(x + 3, y + 2, 2, 2, '#ffffff'); g.set(x + 3, y + 2, BLACK[0]); for (let s = x + 8; s < x + 26; s += 4) g.set(s, y + 2, b);
    });
  } else {
    for (let k = 0; k < 6; k++) { const y = 18 - (k % 3) * 2 - Math.floor(k / 3); g.rect(6 + k, y, 40, 2, LACQ[2 + (k % 2)]); g.set(45, y, GOLD[2]); }
    chochin(g, 16, 6, 'white', { h: 5, w: 4, cord: 0 }); chochin(g, 24, 7, 'red', { h: 5, w: 4, cord: 0 }); g.rect(12, 14, 18, 2, CREAM[1]);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Straw rice bales (2), festival crates (1), a barrel (1), straw sacks (1). ---
function bales() {
  const g = new Grid(32, 26);
  const bale = (x, y, w) => {
    g.oval(x + w / 2, y + 5, w / 2, 5, STRAW[2]);
    for (let k = 0; k < w; k++) g.set(x + k, y + 1 + (k % 3), STRAW[3]);
    for (const dx of [3, w - 4]) g.rect(x + dx, y, 1, 11, ROPE);
    g.oval(x + 1, y + 5, 1, 4, STRAW[1]); g.oval(x + w - 1, y + 5, 1, 4, STRAW[4]);
  };
  bale(1, 14, 14); bale(16, 14, 14); bale(8, 4, 15);
  g.set(12, 2, LACQ[2]); g.rect(11, 3, 3, 1, LACQ[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function crates() {
  const g = new Grid(16, 24);
  const box = (y, h, mark) => { g.rect(1, y, 14, h, WOOD[2]); g.rect(1, y, 14, 1, WOOD[4]); g.rect(1, y + h - 1, 14, 1, WOOD[0]); g.rect(1, y, 1, h, WOOD[3]); g.rect(14, y, 1, h, WOOD[1]); g.oval(8, y + Math.floor(h / 2), 2, 2, mark); };
  box(12, 11, LACQ[2]); box(3, 9, INDIGO[2]);
  g.rect(4, 1, 6, 2, WHITE_L[2]); g.set(5, 0, WHITE_L[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function barrel() {
  const g = new Grid(16, 22);
  for (let y = 4; y < 21; y++) { const t = (y - 12.5) / 8.5; const w = Math.round(6 * Math.sqrt(1 - t * t * 0.35)); g.rect(8 - w, y, w * 2, 1, WOOD[2]); g.set(8 - w, y, WOOD[3]); g.set(7 + w, y, WOOD[0]); }
  for (const y of [7, 17]) g.rect(2, y, 12, 1, BLACK[2]);
  g.oval(8, 4, 5, 2, WOOD[3]); g.oval(8, 4, 3, 1, LACQ[2]); g.oval(8, 4, 1, 0, WOOD[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function sacks() {
  const g = new Grid(16, 16);
  g.oval(5, 10, 4, 5, STRAW[2]); g.oval(11, 11, 4, 4, STRAW[1]); g.rect(4, 4, 3, 2, ROPE); g.set(4, 8, STRAW[4]); g.set(10, 9, STRAW[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// A chalk lane that will not go straight (flat).
function chalk() {
  const g = new Grid(96, 16);
  for (let x = 2; x < 94; x++) { const y = 8 + Math.round(Math.sin(x / 9) * 3 + Math.sin(x / 23) * 2); g.set(x, y, '#f4f0e6'); if (x % 7) g.set(x, y + 1, 'rgba(244,240,230,0.5)'); }
  g.oval(60, 8, 4, 3, null); for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; g.set(Math.round(60 + Math.cos(a) * 5), Math.round(8 + Math.sin(a) * 4), '#f4f0e6'); }
  return done(g);
}

// --- Top duel: a barrel with a domed canvas head, a red ring painted on, two tops spinning (2, three frames). ---
function topBarrel(f = 0) {
  const W = 32; const H = 34;
  const g = new Grid(W, H);
  for (let y = 12; y < H - 1; y++) { const t = (y - 22) / 11; const w = Math.round(12 * Math.sqrt(1 - t * t * 0.3)); g.rect(16 - w, y, w * 2, 1, WOOD[2]); g.set(16 - w, y, WOOD[3]); g.set(15 + w, y, WOOD[0]); for (let x = 16 - w + 4; x < 16 + w; x += 5) g.set(x, y, WOOD[1]); }
  for (const y of [15, 28]) g.rect(4, y, 24, 2, BLACK[2]);
  g.oval(16, 11, 13, 5, CREAM[1]); g.oval(16, 10, 12, 4, CREAM[2]); g.oval(16, 10, 8, 2, LACQ[2]); g.oval(16, 10, 7, 1, CREAM[2]);
  // Two tops: a red one and a blue one, their stripes turning.
  const top = (x, y, pal, k) => { g.rect(x - 2, y - 2, 5, 2, pal[(k) % 3 + 1]); g.rect(x - 1, y - 2, 1, 2, pal[(k + 1) % 3 + 1]); g.rect(x - 1, y, 3, 1, pal[0]); g.set(x, y + 1, BLACK[1]); g.set(x, y - 3, WOOD[3]); };
  top(11 + (f % 3), 10 - (f === 1 ? 1 : 0), RED_L, f); top(21 - (f % 2), 9 + (f === 2 ? 1 : 0), [INDIGO[0], INDIGO[1], INDIGO[2], INDIGO[3]], f + 1);
  if (f === 1) { g.set(14, 8, GOLD[3]); g.set(18, 9, GOLD[3]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// --- A juggler's balls in the air (four frames). ---
function juggle(f = 0) {
  const g = new Grid(16, 24);
  const cols = [LACQ[3], GOLD[3], INDIGO[3], PETAL[1]];
  for (let k = 0; k < 4; k++) {
    const t = ((k / 4 + f / 4) % 1);
    const x = 8 + Math.cos(t * Math.PI * 2) * 6; const y = 12 - Math.sin(t * Math.PI) * 10 + (t > 0.5 ? 0 : 0);
    g.rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, cols[k]); g.set(Math.round(x) - 1, Math.round(y) - 1, '#ffffff');
  }
  return done(g);
}

// --- A big taiko on a stand (2) and a little one (1). ---
function taiko() {
  const g = new Grid(32, 38);
  // The stand: a slanting cradle of dark wood.
  g.thick(5, 36, 11, 22, 2, CEDAR[1]); g.thick(27, 36, 21, 22, 2, CEDAR[1]); g.rect(6, 30, 20, 2, CEDAR[2]); g.rect(6, 30, 20, 1, CEDAR[4]);
  // The barrel's side behind the head, gold tacks, a carrying ring.
  g.oval(16, 17, 14, 13, '#7a3220'); g.oval(17, 16, 13, 12, '#9a4428');
  for (let y = 6; y < 28; y += 3) { g.set(4, y, GOLD[2]); g.set(29, y, GOLD[1]); }
  drumHead(g, 15, 17, 10);
  g.line(24, 4, 30, 1, WOOD[4]); g.line(25, 5, 31, 3, WOOD[3]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function taikoSmall() {
  const g = new Grid(16, 26);
  g.line(3, 25, 5, 15, CEDAR[1]); g.line(12, 25, 10, 15, CEDAR[1]); g.line(8, 25, 8, 16, CEDAR[2]);
  g.rect(2, 6, 12, 10, '#9a4428'); g.rect(2, 6, 12, 1, '#b85a34'); for (const x of [2, 13]) for (let y = 7; y < 16; y += 2) g.set(x, y, GOLD[2]);
  g.oval(8, 6, 6, 2, '#e8d8b4'); g.oval(8, 6, 4, 1, '#f6ecd4'); g.set(8, 6, LACQ[2]);
  g.line(10, 4, 14, 0, WOOD[4]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The Old Brolly poster on a post (1). ---
function poster() {
  const g = new Grid(16, 44);
  post(g, 7, 2, 42, 3, WOOD);
  g.rect(1, 6, 14, 18, CREAM[2]); g.rect(1, 6, 14, 1, CREAM[3]); g.rect(1, 23, 14, 1, CREAM[0]);
  g.poly([[3, 13], [8, 8], [13, 13]], LACQ[2]); for (let x = 5; x < 12; x += 2) g.set(x, 12, WHITE_L[4]);
  g.line(8, 13, 8, 19, BLACK[1]); g.set(7, 19, BLACK[1]); g.set(6, 10, '#ffffff'); g.set(6, 11, BLACK[0]);
  g.rect(3, 21, 10, 1, LACQ[1]); g.set(2, 7, GOLD[2]); g.set(13, 7, GOLD[2]);
  g.rect(5, 40, 7, 3, STONE[2]); g.rect(5, 40, 7, 1, STONE[4]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A low stall under a big red parasol (3): paper hats, pickles, pop-guns. ---
function parasolStall(kind) {
  const W = 48; const H = 60;
  const g = new Grid(W, H);
  const lights = [];
  // The parasol: a wide red dome on a tall pole at the back, its ribs showing underneath.
  post(g, 33, 18, H - 3, 2, WOOD);
  for (let y = 4; y < 20; y++) {
    const t = (y - 4) / 15;
    const half = Math.round(4 + Math.sqrt(t) * 20);
    for (let x = 34 - half; x <= 34 + half; x++) if (x >= 1 && x < W - 1) g.set(x, y, y > 17 ? LACQ[1] : (x - 34 + 40) % 8 === 0 ? LACQ[1] : t < 0.3 ? LACQ[4] : LACQ[3]);
  }
  for (let x = 12; x < W - 1; x += 4) g.set(x, 20, LACQ[0]);
  g.rect(33, 1, 2, 3, BLACK[2]);
  // A lantern hung off the parasol's rim.
  const p = chochin(g, 14, 20, 'red', { h: 6, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  // The bench-table, red felt over it, its legs.
  g.rect(3, 38, 40, 3, LACQ[3]); g.rect(3, 38, 40, 1, LACQ[4]);
  for (let y = 41; y < 48; y++) g.rect(3, y, 40, 1, y === 41 ? LACQ[2] : LACQ[1]);
  for (const x of [5, 39]) g.rect(x, 48, 2, H - 50, WOOD[1]);
  // The goods.
  if (kind === 'hats') {
    for (let k = 0; k < 5; k++) { const x = 6 + k * 7; const c = [WHITE_L[3], GOLD[3], PETAL[1], INDIGO[3], WHITE_L[3]][k]; g.poly([[x, 37], [x + 3, 31], [x + 6, 37]], c); g.rect(x - 1, 36, 8, 2, c); g.set(x + 3, 32, LACQ[2]); }
    g.rect(24, 24, 8, 10, CREAM[2]); g.rect(25, 26, 6, 1, BLACK[2]); g.rect(25, 29, 4, 1, BLACK[2]);
  } else if (kind === 'pickles') {
    for (let k = 0; k < 4; k++) { const x = 8 + k * 9; g.oval(x, 34, 4, 3, WOOD[2]); g.oval(x, 32, 4, 1, k % 2 ? '#8ab040' : '#c8a040'); g.rect(x - 4, 34, 9, 1, BLACK[2]); }
    g.rect(38, 28, 4, 8, '#b8d8c8'); g.rect(38, 28, 4, 1, WOOD[3]); g.set(39, 31, '#6a9a30');
  } else {
    for (let k = 0; k < 6; k++) { const x = 6 + k * 6; g.rect(x, 34, 5, 2, k % 2 ? LACQ[2] : INDIGO[2]); g.rect(x, 36, 1, 2, WOOD[1]); g.set(x + 5, 34, '#d8b888'); }
    g.rect(34, 24, 8, 10, CREAM[2]); g.oval(38, 28, 2, 2, LACQ[2]); g.set(38, 28, CREAM[3]);
  }
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// =====================================================================================================================
// THE SHOOTING ALLEY
// =====================================================================================================================

// --- The cork-gun gallery (8): a red frame, a dark back cloth, three stepped shelves of prizes, a bell swinging. ---
function shateki(f = 0) {
  const W = 128; const H = 76;
  const g = new Grid(W, H);
  const lights = [];
  // The back cloth and shelves.
  g.rect(6, 14, W - 12, H - 16, '#2a1418');
  for (let y = 14; y < H - 2; y++) for (let x = 6; x < W - 6; x += 9) g.set(x, y, '#341a1e');
  const shelf = (y, x0, x1) => { g.rect(x0, y, x1 - x0, 3, WOOD[3]); g.rect(x0, y, x1 - x0, 1, WOOD[4]); g.rect(x0, y + 3, x1 - x0, 1, WOOD[0]); };
  shelf(32, 14, W - 14); shelf(48, 12, W - 12); shelf(64, 10, W - 10);
  // Prizes: tin cups, little foxes, red daruma with one eye, boxes, a kokeshi doll.
  const cup = (x, y) => { g.rect(x, y - 5, 4, 5, STONE[3]); g.rect(x, y - 5, 4, 1, STONE[4]); g.set(x + 4, y - 3, STONE[2]); };
  const fox = (x, y) => { g.rect(x, y - 5, 4, 5, '#fffaf0'); g.set(x, y - 6, '#fffaf0'); g.set(x + 3, y - 6, '#fffaf0'); g.set(x + 1, y - 4, LACQ[3]); g.set(x + 3, y - 4, LACQ[3]); };
  const daruma = (x, y) => { g.oval(x + 2, y - 3, 3, 3, LACQ[2]); g.rect(x + 1, y - 5, 3, 2, WHITE_L[3]); g.set(x + 1, y - 4, BLACK[0]); };
  const box = (x, y, c) => { g.rect(x, y - 6, 6, 6, c); g.rect(x, y - 6, 6, 1, WHITE_L[3]); g.rect(x + 2, y - 6, 1, 6, GOLD[2]); };
  const kokeshi = (x, y) => { g.rect(x + 1, y - 6, 3, 6, LACQ[2]); g.oval(x + 2, y - 8, 2, 2, '#f6e4c8'); g.rect(x + 1, y - 10, 3, 1, BLACK[0]); };
  const goods = [cup, fox, daruma, box, cup, kokeshi, daruma, fox, cup, box, fox, daruma];
  for (let k = 0; k < 12; k++) { const x = 18 + k * 8; const fn = goods[(k + 2) % goods.length]; fn === box ? box(x, 32, [INDIGO[2], PETAL[0], '#3e8a5a'][k % 3]) : fn(x, 32); }
  for (let k = 0; k < 13; k++) { const x = 14 + k * 8; const fn = goods[k % goods.length]; fn === box ? box(x, 48, [LACQ[2], GOLD[1], INDIGO[2]][k % 3]) : fn(x, 48); }
  for (let k = 0; k < 13; k++) { const x = 13 + k * 8; const fn = goods[(k + 5) % goods.length]; fn === box ? box(x, 64, [PETAL[0], INDIGO[2], GOLD[1]][k % 3]) : fn(x, 64); }
  // The frame: red posts, a black lintel with turned-up ends, a valance with the stall's mark.
  for (const x of [1, W - 6]) post(g, x, 8, H - 2, 5, LACQ);
  for (let x = 0; x < W; x++) { const lift = x < 5 ? 5 - x : x > W - 6 ? x - (W - 6) : 0; const y = 4 - Math.round(lift * 0.6); g.rect(x, y, 1, 4, BLACK[1]); g.set(x, y, BLACK[3]); g.set(x, y + 3, BLACK[0]); }
  g.rect(6, 8, W - 12, 6, INDIGO[1]); g.rect(6, 8, W - 12, 1, INDIGO[3]); for (let x = 6; x < W - 6; x += 10) g.rect(x, 9, 1, 5, INDIGO[0]);
  g.rect(56, 7, 16, 9, CREAM[2]); g.rect(56, 7, 16, 1, CREAM[3]); g.oval(64, 11, 3, 3, LACQ[2]); g.oval(64, 11, 1, 1, CREAM[2]); g.set(64, 11, LACQ[2]);
  // Lanterns under the lintel.
  for (let k = 0; k < 7; k++) { if (k === 3) continue; const p = chochin(g, 12 + k * 17, 14, k % 2 ? 'white' : 'red', { h: 7, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  // The brass bell on its bracket, swinging.
  g.rect(64, 14, 1, 4, BLACK[2]); const bx = 64 + (f ? 2 : -2);
  g.line(64, 18, bx, 22, BLACK[1]); g.rect(bx - 2, 22, 5, 4, GOLD[2]); g.rect(bx - 2, 22, 5, 1, GOLD[3]); g.rect(bx - 3, 26, 7, 1, GOLD[1]); g.set(bx, 27, GOLD[0]);
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}
function shatekiCounter() {
  const W = 128; const H = 24;
  const g = new Grid(W, H);
  g.rect(1, 4, W - 2, 4, BLACK[1]); g.rect(1, 4, W - 2, 1, BLACK[3]); g.rect(1, 7, W - 2, 1, BLACK[0]);
  for (let y = 8; y < H - 2; y++) for (let x = 2; x < W - 2; x++) g.set(x, y, (x - 2) % 12 === 0 ? LACQ[0] : y === 8 ? LACQ[3] : LACQ[2]);
  for (let x = 6; x < W - 6; x += 24) { g.rect(x, 12, 8, 6, CREAM[2]); g.oval(x + 4, 15, 2, 2, LACQ[1]); }
  // Cork guns on strings, a bowl of corks at each end.
  for (let k = 0; k < 5; k++) { const x = 14 + k * 22; g.rect(x, 2, 12, 2, WOOD[2]); g.rect(x, 2, 12, 1, WOOD[4]); g.rect(x + 9, 3, 3, 3, WOOD[1]); g.set(x, 2, BLACK[1]); g.line(x + 11, 5, x + 13, 9, '#d8c088'); }
  for (const x of [4, W - 10]) { g.oval(x + 3, 3, 3, 1, WOOD[3]); for (let k = 0; k < 4; k++) g.set(x + 1 + k, 2, '#d8b888'); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// --- A stall with its shutters down and a board across (3). ---
function shutStall() {
  const W = 48; const H = 58;
  const g = new Grid(W, H);
  for (let y = 2; y < 12; y++) { const x0 = Math.max(0, 5 - y); g.rect(x0, y, W - x0 * 2, 1, y % 3 === 0 ? TILE[1] : TILE[2]); g.set(x0, y, TILE[4]); }
  g.rect(0, 11, W, 2, TILE[0]);
  for (const x of [3, 42]) post(g, x, 12, H - 3, 3, LACQ);
  for (let y = 14; y < H - 4; y++) for (let x = 6; x < 42; x++) g.set(x, y, (y - 14) % 4 === 0 ? CEDAR[1] : (y - 14) % 4 === 1 ? CEDAR[3] : CEDAR[2]);
  // The crooked board: BACK NEXT YEAR.
  g.thick(8, 30, 40, 26, 6, CREAM[2]); g.line(8, 28, 40, 24, CREAM[3]);
  for (let k = 0; k < 8; k++) g.rect(11 + k * 3 + (k > 3 ? 2 : 0), 27 - Math.floor(k / 2) + (k > 3 ? 0 : 1), 2, 2, BLACK[1]);
  g.rect(9, 29, 2, 2, STONE[3]); g.rect(37, 25, 2, 2, STONE[3]);
  chochin(g, 6, 12, 'white', { h: 6, w: 4, cord: 1 });
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// --- Red-and-cream striped canvas on two poles (4; walk under it). ---
function awning() {
  const W = 64; const H = 46;
  const g = new Grid(W, H);
  for (const x of [1, 59]) post(g, x, 10, H - 1, 3, WOOD);
  for (let y = 4; y < 14; y++) { const sagY = (x) => Math.round(Math.sin((x / W) * Math.PI) * 3); for (let x = 0; x < W; x++) { const yy = y + sagY(x); const c = Math.floor(x / 6) % 2 ? CREAM[2] : LACQ[2]; g.set(x, yy, y === 4 ? (Math.floor(x / 6) % 2 ? CREAM[3] : LACQ[4]) : c); } }
  for (let x = 0; x < W; x += 3) g.set(x, 14 + Math.round(Math.sin((x / W) * Math.PI) * 3), Math.floor(x / 6) % 2 ? CREAM[0] : LACQ[0]);
  g.oval(32, 9, 4, 1, 'rgba(120,150,190,0.55)');
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// --- A heap of sawdust and old corks (2), being dug, dug. ---
function sawdust(stage = 0) {
  const g = new Grid(32, 16);
  const SAW = ['#a8885a', '#c8a878', '#dcc090', '#ecd6a8'];
  if (stage < 2) {
    const h = stage ? 5 : 8;
    for (let y = 15 - h; y < 16; y++) { const t = (y - (15 - h)) / h; const half = Math.round(4 + t * 11); for (let x = 16 - half; x <= 16 + half; x++) g.set(x, y, t < 0.3 ? SAW[3] : x < 16 - half / 2 ? SAW[2] : r(1200 + x * 7 + y * 5) < 0.2 ? SAW[0] : SAW[1]); }
    for (let k = 0; k < 6; k++) { const x = 8 + Math.floor(r(1210 + k) * 16); const y = 15 - Math.floor(r(1220 + k) * h * 0.8); g.rect(x, y, 2, 1, '#8a5a34'); g.set(x, y - 1, '#b8864e'); }
    if (stage) { g.oval(16, 12, 4, 2, '#6a5030'); }
    outlineLit(g);
  } else {
    for (let y = 9; y < 16; y++) for (let x = 3; x < 29; x++) if (r(1230 + x * 3 + y * 11) < 0.55 - Math.abs(x - 16) / 40) g.set(x, y, SAW[1 + Math.floor(r(1240 + x + y) * 3)]);
    g.rect(12, 13, 2, 1, '#8a5a34'); g.rect(20, 11, 2, 1, '#8a5a34');
  }
  return done(g);
}
function corks() {
  const g = new Grid(16, 16);
  for (let k = 0; k < 9; k++) { const x = 1 + Math.floor(r(1300 + k * 3) * 13); const y = 3 + Math.floor(r(1310 + k * 5) * 11); g.rect(x, y, 2, 1, '#b8864e'); g.set(x + (k % 2), y, '#d8a868'); }
  return done(g);
}

// =====================================================================================================================
// THE DRUM YARD
// =====================================================================================================================

// --- The great drum tower (7), laid at (15, 20) in fn_9. Pixel rows: tile row R starts at (R - 2) * 16 + 28. ---
const TOWER_W = 112; const TOWER_H = 332;
const rowY = (R) => (R - 2) * 16 + 28;
function drumTower() {
  const W = TOWER_W; const H = TOWER_H;
  const g = new Grid(W, H);
  const top3 = rowY(3); const face5 = rowY(5); const ledge = rowY(11); const face12 = rowY(12);
  // --- The roof over the top drum: cedar shingles, turned-up eaves, a gold finial. ---
  for (let y = 4; y < 24; y++) {
    const t = (y - 4) / 19;
    const half = Math.round(18 + t * 36);
    for (let x = 56 - half; x <= 56 + half; x++) g.set(x, y, (y - 4) % 4 === 0 ? CEDAR[1] : x < 56 - half + 3 ? CEDAR[4] : x > 56 + half - 3 ? CEDAR[1] : CEDAR[2 + (Math.floor(x / 5) + y) % 2]);
  }
  for (let x = 1; x < W - 1; x++) { const lift = x < 6 ? 6 - x : x > W - 7 ? x - (W - 7) : 0; g.rect(x, 24 - Math.round(lift * 0.7), 1, 3, BLACK[1]); g.set(x, 24 - Math.round(lift * 0.7), BLACK[3]); }
  g.rect(36, 2, 40, 3, BLACK[1]); g.rect(36, 2, 40, 1, BLACK[3]); g.rect(54, 0, 4, 3, GOLD[2]); g.set(55, 0, GOLD[3]);
  // Lanterns at the eaves' corners.
  chochin(g, 6, 26, 'red', { h: 7, w: 5, cord: 1 }); chochin(g, W - 7, 26, 'red', { h: 7, w: 5, cord: 1 });
  // --- The top landing (rows 3-4): a plank floor between the posts, the big drum standing at its back. ---
  boards(g, 12, top3, 88, 32, 1401, WOOD);
  g.rect(12, top3, 88, 2, WOOD[1]);
  // The big drum, its head up to you, on a stand at the back of the landing (tiles 17-19, row 3).
  g.rect(30, top3 + 10, 52, 6, CEDAR[1]); g.rect(30, top3 + 10, 52, 1, CEDAR[3]);
  g.oval(56, top3 - 2, 20, 15, '#7a3220'); g.oval(56, top3 - 3, 19, 14, '#9a4428');
  drumHead(g, 56, top3 - 2, 13);
  g.line(78, top3 - 18, 84, top3 - 8, WOOD[4]); g.rect(83, top3 - 8, 2, 4, WOOD[3]);
  // The landing's front edge: a low rail with a gap in the middle (where the rope ring is).
  g.rect(12, face5 - 3, 88, 3, WOOD[3]); g.rect(12, face5 - 3, 88, 1, WOOD[4]); g.rect(12, face5 - 1, 88, 1, WOOD[0]);
  for (let x = 14; x < 98; x += 10) if (x < 44 || x > 66) g.rect(x, face5 - 8, 2, 5, WOOD[2]);
  g.rect(12, face5 - 9, 30, 1, WOOD[3]); g.rect(70, face5 - 9, 30, 1, WOOD[3]);
  // --- The two main posts all the way down, stone feet. ---
  for (const x of [2, W - 11]) { post(g, x, 22, H - 4, 9, WOOD); g.rect(x + 2, 22, 1, H - 26, WOOD[4]); g.rect(x - 1, H - 6, 11, 6, STONE[2]); g.rect(x - 1, H - 6, 11, 1, STONE[4]); }
  // --- A storey's face: cross-braced timber, the drum seen through the opening, a curtain band, lanterns under the
  // floor above it, a lamp on a peg. ---
  const storey = (y0, y1, drumY, rad, seed) => {
    g.rect(11, y0, W - 22, y1 - y0, '#2c1a16');
    for (let y = y0; y < y1; y++) for (let x = 11; x < W - 11; x += 12) g.set(x, y, '#3a2420');
    // A crossbeam, X bracing.
    g.thick(12, y0 + 4, W - 13, y1 - 8, 2, CEDAR[2]); g.thick(W - 13, y0 + 4, 12, y1 - 8, 2, CEDAR[2]);
    g.rect(11, y0, W - 22, 4, WOOD[2]); g.rect(11, y0, W - 22, 1, WOOD[4]); g.rect(11, y0 + 3, W - 22, 1, WOOD[0]);
    // Lanterns hung under the floor above.
    for (let k = 0; k < 6; k++) chochin(g, 20 + k * 14, y0 + 4, k % 2 ? 'white' : 'red', { h: 6, w: 5, cord: 1 + (k % 2) });
    // The drum, its head to us, on a cradle.
    g.rect(56 - rad - 4, drumY + rad, (rad + 4) * 2, 3, CEDAR[1]); g.rect(56 - rad - 4, drumY + rad, (rad + 4) * 2, 1, CEDAR[3]);
    for (const dx of [-rad - 2, rad + 1]) g.rect(56 + dx, drumY + rad + 3, 2, 8, CEDAR[1]);
    g.oval(56, drumY, rad + 4, rad + 3, '#7a3220');
    drumHead(g, 56, drumY, rad, seed);
    // The red-and-white curtain band, near the foot of the storey.
    kohaku(g, 11, y1 - 22, W - 22, 16, 6);
    g.rect(11, y1 - 23, W - 22, 1, ROPE);
    for (let x = 14; x < W - 12; x += 18) g.oval(x, y1 - 23, 2, 1, ROPE);
  };
  storey(face5, ledge, rowY(7) + 6, 15, 3);
  storey(face12, H - 4, rowY(15), 17, 5);
  // --- The rest ledge (row 11): a plank walk across the front, a rail. ---
  boards(g, 6, ledge, W - 12, 16, 1402, WOOD);
  g.rect(6, ledge, W - 12, 1, WOOD[4]); g.rect(6, ledge + 15, W - 12, 1, WOOD[0]);
  for (let x = 8; x < W - 8; x += 12) g.rect(x, ledge - 6, 2, 6, WOOD[2]);
  g.rect(6, ledge - 7, W - 12, 1, WOOD[3]);
  // The lamps on their pegs (lit by the room): the upper storey's and the lower's, west side.
  for (const y of [90, 202]) { g.rect(8, y - 6, 5, 1, BLACK[2]); g.rect(9, y - 5, 3, 1, BLACK[0]); g.rect(9, y - 4, 4, 6, '#fff0c8'); g.rect(9, y - 4, 1, 6, '#e8d4a0'); g.rect(9, y + 2, 4, 1, BLACK[0]); }
  // The bottom stair, up the west side to the lower storey.
  for (let k = 0; k < 6; k++) { const y = H - 6 - k * 7; g.rect(0, y, 12, 2, WOOD[3]); g.rect(0, y, 12, 1, WOOD[4]); }
  petalsOn(g, 0, W - 1, 0, 24, 1403, 0.03); petalsOn(g, 12, 99, top3, face5 - 4, 1404, 0.02);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- The Brolly Society's little stage of boxes (3), a chair (1), their painted board (2), the side curtain (1). ---
function brollyStage() {
  const W = 48; const H = 30;
  const g = new Grid(W, H);
  const box = (x, y, w, h) => { g.rect(x, y, w, h, WOOD[2]); g.rect(x, y, w, 1, WOOD[4]); g.rect(x, y + h - 1, w, 1, WOOD[0]); g.rect(x, y, 1, h, WOOD[3]); for (let k = x + 4; k < x + w - 1; k += 5) g.rect(k, y + 1, 1, h - 2, WOOD[1]); };
  box(2, 18, 22, 11); box(24, 18, 22, 11); box(8, 8, 32, 10);
  g.rect(8, 8, 32, 2, LACQ[2]); g.rect(8, 8, 32, 1, LACQ[4]);
  // Bunting along the front, and a painted umbrella on the boxes.
  for (let x = 2; x < 46; x += 4) { const c = [LACQ[3], WHITE_L[3], GOLD[2], INDIGO[3]][(x / 4) % 4 | 0]; g.poly([[x, 18], [x + 3, 18], [x + 1, 22]], c); }
  g.poly([[12, 27], [16, 23], [20, 27]], LACQ[2]); g.line(16, 27, 16, 28, BLACK[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function chair() {
  const g = new Grid(16, 24);
  post(g, 3, 4, 22, 2, WOOD); post(g, 11, 4, 22, 2, WOOD);
  g.rect(3, 4, 10, 2, WOOD[3]); g.rect(3, 8, 10, 1, WOOD[2]);
  g.rect(2, 13, 12, 3, LACQ[2]); g.rect(2, 13, 12, 1, LACQ[4]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function societyBoard() {
  const g = new Grid(32, 44);
  post(g, 3, 8, 43, 3, WOOD); post(g, 26, 8, 43, 3, WOOD);
  g.rect(2, 6, 28, 22, CREAM[2]); g.rect(2, 6, 28, 1, CREAM[3]); g.rect(2, 27, 28, 1, CREAM[0]);
  g.rect(2, 6, 28, 2, LACQ[2]);
  g.poly([[6, 15], [11, 10], [16, 15]], LACQ[2]); g.line(11, 15, 11, 21, BLACK[1]); g.set(10, 21, BLACK[1]);
  for (let k = 0; k < 4; k++) g.rect(19, 11 + k * 3, 8 - (k % 2) * 3, 1, BLACK[2]);
  g.rect(5, 24, 10, 1, BLACK[2]); g.line(5, 25, 14, 23, LACQ[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function curtain() {
  const g = new Grid(16, 40);
  g.rect(0, 1, 16, 3, LACQ[2]); g.rect(0, 1, 16, 1, GOLD[2]);
  kohaku(g, 1, 4, 14, 34, 3);
  for (let x = 1; x < 15; x += 2) g.set(x, 4, GOLD[3]);
  g.rect(7, 20, 2, 18, DARK_IN); g.set(8, 22, '#f8f0e0');
  outlineLit(g);
  return done(g);
}

// =====================================================================================================================
// THE PRIZE LANE AND THE SWEET CORNER
// =====================================================================================================================

// --- The prize booth (4): a red-wood booth hung top to bottom with prizes; the good ones up top, the radish in front. ---
function prizeBooth() {
  const W = 64; const H = 82;
  const g = new Grid(W, H);
  const lights = [];
  // Roof: tiled, turned up, a valance with the booth's mark.
  for (let y = 2; y < 14; y++) { const x0 = Math.max(0, 6 - y); g.rect(x0, y, W - x0 * 2, 1, (y - 2) % 3 === 0 ? TILE[1] : TILE[2]); g.set(x0, y, TILE[4]); }
  g.rect(0, 13, W, 2, TILE[0]);
  for (const x of [2, W - 6]) post(g, x, 14, H - 2, 4, LACQ);
  g.rect(6, 15, W - 12, 5, LACQ[3]); g.rect(6, 15, W - 12, 1, LACQ[4]);
  g.rect(26, 14, 12, 8, CREAM[2]); g.rect(26, 14, 12, 1, CREAM[3]); g.oval(32, 18, 2, 2, GOLD[2]);
  // The back and shelves, stepped.
  g.rect(6, 20, W - 12, H - 40, '#2e1a18');
  const shelf = (y) => { g.rect(6, y, W - 12, 2, WOOD[3]); g.rect(6, y, W - 12, 1, WOOD[4]); };
  shelf(34); shelf(48);
  // Top shelf: the good things (a golden daruma, a beckoning cat, a big kite).
  g.oval(16, 29, 5, 5, GOLD[2]); g.rect(14, 26, 5, 3, WHITE_L[3]); g.set(14, 27, BLACK[0]); g.set(17, 27, BLACK[0]);
  g.rect(28, 24, 8, 10, WHITE_L[3]); g.rect(28, 24, 8, 1, WHITE_L[4]); g.set(29, 23, WHITE_L[3]); g.set(34, 23, WHITE_L[3]); g.rect(30, 30, 4, 2, LACQ[2]); g.set(30, 26, BLACK[0]); g.set(33, 26, BLACK[0]); g.rect(35, 22, 2, 5, WHITE_L[3]);
  g.poly([[46, 22], [54, 27], [46, 33], [40, 27]], LACQ[2]); g.line(46, 22, 46, 33, WOOD[2]); g.oval(46, 27, 2, 2, GOLD[3]);
  // Middle shelf: a goldfish bowl with no goldfish, ribbons, a box of confetti, a spinning top.
  g.oval(14, 44, 4, 3, '#b8dcf0'); g.rect(11, 41, 7, 1, '#e8f4fc');
  for (let k = 0; k < 3; k++) { g.rect(22 + k * 3, 39, 2, 7, [PETAL[0], GOLD[2], INDIGO[2]][k]); g.set(22 + k * 3, 46, [PETAL[0], GOLD[2], INDIGO[2]][k]); }
  g.rect(34, 40, 8, 7, CREAM[2]); for (let k = 0; k < 7; k++) g.set(34 + k, 39, [LACQ[3], GOLD[3], INDIGO[3], PETAL[1], MOSS[2], LACQ[4], GOLD[2]][k]);
  g.rect(46, 41, 7, 3, INDIGO[2]); g.rect(48, 44, 3, 2, INDIGO[1]); g.set(49, 40, WOOD[3]);
  // The counter, and the radish, at the front, as big as a child.
  g.rect(2, 56, W - 4, 4, BLACK[1]); g.rect(2, 56, W - 4, 1, BLACK[3]);
  for (let y = 60; y < H - 2; y++) for (let x = 6; x < W - 6; x++) g.set(x, y, (x - 6) % 9 === 0 ? LACQ[0] : y === 60 ? LACQ[3] : LACQ[2]);
  g.oval(48, 46, 6, 10, WHITE_L[3]); g.oval(46, 44, 3, 7, WHITE_L[4]); for (let k = 0; k < 5; k++) g.line(46 + k, 36, 42 + k * 3, 28 + (k % 2) * 2, MOSS[k % 3]);
  g.set(48, 57, WHITE_L[2]); g.rect(42, 52, 10, 1, WHITE_L[1]);
  g.rect(14, 62, 14, 8, CREAM[2]); g.rect(16, 64, 10, 1, BLACK[2]); g.rect(16, 67, 7, 1, BLACK[2]);
  // Lanterns at the corners.
  for (const x of [5, W - 6]) { const p = chochin(g, x, 15, 'red', { h: 7, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}
// --- The doll-painter's table (2): festival figures drying on a cloth. ---
function paintTable() {
  const g = new Grid(32, 30);
  g.rect(1, 16, 30, 3, WOOD[3]); g.rect(1, 16, 30, 1, WOOD[4]); for (const x of [3, 27]) g.rect(x, 19, 2, 10, WOOD[1]);
  g.rect(2, 14, 28, 2, CREAM[2]);
  const figs = [[LACQ[2], 2], [INDIGO[2], 2], ['#3e8a5a', 2], [LACQ[3], 1], [GOLD[2], 2], [PETAL[0], 2]];
  figs.forEach(([c, eyes], k) => { const x = 4 + k * 4; g.rect(x, 9, 3, 5, c); g.oval(x + 1, 7, 1, 1, '#f6e4c8'); g.set(x + 1, 6, BLACK[0]); if (eyes === 1) g.set(x, 7, BLACK[0]); else { g.set(x, 7, BLACK[0]); g.set(x + 2, 7, BLACK[0]); } });
  // Brushes in a pot, a paint dish.
  g.rect(27, 10, 3, 4, '#3e5a8a'); g.line(28, 10, 27, 5, WOOD[4]); g.line(29, 10, 30, 6, WOOD[3]);
  g.oval(24, 14, 2, 1, WHITE_L[3]); g.set(24, 14, LACQ[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// --- Red-and-white festival curtain on bamboo poles (3), and one with a lantern on its pole. ---
function maku(lantern = false) {
  const W = 48; const H = 38;
  const g = new Grid(W, H);
  for (const x of [1, 45]) { g.rect(x, 2, 2, H - 3, '#8aa050'); g.rect(x, 2, 1, H - 3, '#b4c878'); for (let y = 8; y < H; y += 9) g.set(x, y, '#5e7a34'); }
  g.line(2, 5, 46, 5, ROPE);
  for (let x = 3; x < 45; x++) { const drop = 5 + Math.round(Math.sin(((x - 3) / 42) * Math.PI) * 2); const c = Math.floor((x - 3) / 6) % 2 ? WHITE_L : RED_L; for (let y = drop + 1; y < H - 4; y++) g.set(x, y, (x - 3) % 6 === 5 ? c[1] : y === drop + 1 ? c[3] : c[2]); g.set(x, drop, ROPE); }
  for (let x = 3; x < 45; x += 7) g.oval(x, 5, 1, 1, ROPE);
  if (lantern) chochin(g, 2, 6, 'red', { h: 6, w: 4, cord: 1 });
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
// --- A clipped hedge (1): plain, its ends, a run going up the screen, and a two-wide run with a hole at the foot. ---
function hedge(kind = 'b') {
  const W = kind === 'gap2' ? 32 : 16; const H = 26;
  const g = new Grid(W, H);
  const seed = { b: 1501, l: 1502, r: 1503, side: 1504, gap2: 1505 }[kind];
  const x0 = kind === 'l' ? 3 : 0; const x1 = kind === 'r' ? W - 3 : W;
  const topY = kind === 'side' ? 2 : 6;
  for (let y = topY; y < H - 1; y++) for (let x = x0; x < x1; x++) {
    const round = (kind === 'l' && x < x0 + 3 && y < topY + 3 - (x - x0)) || (kind === 'r' && x > x1 - 4 && y < topY + 3 - (x1 - 1 - x));
    if (round) continue;
    const n = r(seed + x * 13 + y * 7);
    const light = (y - topY) < 3 ? 4 : (y - topY) < 7 ? 3 : y > H - 6 ? 1 : 2;
    g.set(x, y, HEDGE[Math.max(0, Math.min(4, light + (n < 0.18 ? -1 : n > 0.9 ? 1 : 0)))]);
  }
  // Leaves breaking the top line.
  for (let x = x0; x < x1; x++) if (r(seed + x * 5) < 0.35) g.set(x, topY - 1, HEDGE[3]);
  if (kind === 'side') for (let y = 4; y < H - 2; y += 5) g.rect(x0, y, x1 - x0, 1, HEDGE[3]);
  if (kind === 'gap2') { for (let y = 15; y < H - 1; y++) { const half = Math.round(5 * Math.sqrt(Math.max(0, 1 - ((y - (H - 1)) / 10) ** 2))); g.rect(16 - half, y, half * 2, 1, '#10201a'); } for (let x = 11; x < 21; x++) g.set(x, H - 1, '#7a5a3a'); }
  for (let k = 0; k < 2; k++) g.set(x0 + 2 + Math.floor(r(seed + k) * (x1 - x0 - 4)), topY + 2 + k * 4, PETAL[k]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function sugarTin() {
  const g = new Grid(16, 12);
  g.rect(3, 4, 10, 7, '#7a8ea8'); g.rect(3, 4, 10, 1, '#b8c8dc'); g.rect(2, 3, 12, 2, '#9aacc4'); g.rect(6, 6, 4, 3, PETAL[1]); g.set(7, 7, '#ffffff');
  g.set(12, 9, '#4a5a72'); g.set(4, 10, '#4a5a72');
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Invisible blocks: hold the depth of a raised stage behind its front row. ---
const BODY = ['................'];

// --- The sprites ---
const BON = bonLines();
const PARASOL = Object.fromEntries(['hats', 'pickles', 'popguns'].map((k) => [k, parasolStall(k)]));
const SHATEKI = [0, 1].map((f) => shateki(f));
const BOOTH = prizeBooth();
export const CHWG_PROP_SPRITES = {
  chwg_pole: pole(),
  chwg_bon_lines: BON.rows,
  chwg_old_cherry: oldCherry(),
  chwg_shuttle_snag: shuttleSnag(0), chwg_shuttle_down: shuttleDown(),
  chwg_kite_snag: kiteSnag(0), chwg_kite_down: kiteDown(),
  chwg_stage: stage(),
  chwg_signup_table: signupTable(), chwg_winners_board: winnersBoard(),
  chwg_stall_frame: stallFrame(false), chwg_stall_half: stallFrame(true),
  chwg_cart_carp: cart('carp'), chwg_cart_poles: cart('poles'),
  chwg_bales: bales(), chwg_crates: crates(), chwg_barrel: barrel(), chwg_sacks: sacks(), chwg_chalk: chalk(),
  chwg_top_barrel: topBarrel(0), chwg_juggle: juggle(0),
  chwg_taiko: taiko(), chwg_taiko_small: taikoSmall(),
  chwg_poster: poster(),
  chwg_parasol_hats: PARASOL.hats.rows, chwg_parasol_pickles: PARASOL.pickles.rows, chwg_parasol_popguns: PARASOL.popguns.rows,
  chwg_shateki: SHATEKI[0].rows, chwg_shateki_counter: shatekiCounter(), chwg_shut_stall: shutStall(), chwg_awning: awning(),
  chwg_sawdust: sawdust(0), chwg_sawdust_dig: sawdust(1), chwg_sawdust_dug: sawdust(2), chwg_corks: corks(),
  chwg_drum_tower: drumTower(),
  chwg_brolly_stage: brollyStage(), chwg_chair: chair(), chwg_society_board: societyBoard(), chwg_curtain: curtain(),
  chwg_prize_booth: BOOTH.rows, chwg_paint_table: paintTable(),
  chwg_maku: maku(false), chwg_maku_b: maku(true),
  chwg_hedge: hedge('b'), chwg_hedge_l: hedge('l'), chwg_hedge_r: hedge('r'), chwg_hedge_side: hedge('side'), chwg_hedge_gap2: hedge('gap2'),
  chwg_sugar_tin: sugarTin(),
  chwg_body_1: BODY, chwg_body_2: BODY, chwg_body_3: BODY, chwg_body_4: BODY,
};
// Animations (the name is the export's, in snake case: CHWG_TOP_BARREL_SPRITES is `chwg_top_barrel`).
export const CHWG_SHUTTLE_SNAG_SPRITES = frames([shuttleSnag(0), shuttleSnag(1)]);
export const CHWG_KITE_SNAG_SPRITES = frames([kiteSnag(0), kiteSnag(1)]);
export const CHWG_TOP_BARREL_SPRITES = frames([0, 1, 2].map((f) => topBarrel(f)));
export const CHWG_JUGGLE_SPRITES = frames([0, 1, 2, 3].map((f) => juggle(f)));
export const CHWG_SHATEKI_SPRITES = frames(SHATEKI.map((s) => s.rows));
export const CHWG_FOOTPRINTS = {
  chwg_pole: 1, chwg_bon_lines: 27, chwg_old_cherry: 3, chwg_shuttle_snag: 1, chwg_shuttle_down: 1, chwg_kite_snag: 2, chwg_kite_down: 1,
  chwg_stage: 7, chwg_signup_table: 2, chwg_winners_board: 2, chwg_stall_frame: 3, chwg_stall_half: 3, chwg_cart_carp: 3, chwg_cart_poles: 3,
  chwg_bales: 2, chwg_crates: 1, chwg_barrel: 1, chwg_sacks: 1, chwg_chalk: 6, chwg_top_barrel: 2, chwg_juggle: 1, chwg_taiko: 2, chwg_taiko_small: 1,
  chwg_poster: 1, chwg_parasol_hats: 3, chwg_parasol_pickles: 3, chwg_parasol_popguns: 3,
  chwg_shateki: 8, chwg_shateki_counter: 8, chwg_shut_stall: 3, chwg_awning: 4, chwg_sawdust: 2, chwg_sawdust_dig: 2, chwg_sawdust_dug: 2, chwg_corks: 1,
  chwg_drum_tower: 7, chwg_brolly_stage: 3, chwg_chair: 1, chwg_society_board: 2, chwg_curtain: 1,
  chwg_prize_booth: 4, chwg_paint_table: 2, chwg_maku: 3, chwg_maku_b: 3,
  chwg_hedge: 1, chwg_hedge_l: 1, chwg_hedge_r: 1, chwg_hedge_side: 1, chwg_hedge_gap2: 2, chwg_sugar_tin: 1,
  chwg_body_1: 1, chwg_body_2: 2, chwg_body_3: 3, chwg_body_4: 4,
};

// --- What glows at night (the same shape as CHWK_GLOWS; merged in lamplight.js). ---
const LANTERN_C = '255, 140, 80';
const WARM = '255, 170, 100';
function glowsFrom(lights, W, H, bloom = 9, strength = 0.8) {
  return lights.map((l) => ({ dx: l.x - W / 2, dy: l.y - H, bloom, strength, flicker: 0.5, color: LANTERN_C }));
}
export const CHWG_GLOWS = {
  chwg_pole: glowsFrom(POLE_LIGHTS, 16, 66, 7, 0.7),
  chwg_bon_lines: glowsFrom(BON.lights, BON_W, BON_H, 7, 0.65),
  ...Object.fromEntries(Object.entries(PARASOL).map(([k, v]) => [`chwg_parasol_${k}`, glowsFrom(v.lights, v.W, v.H).concat([{ dy: -14, pool: 60, strength: 0.32, flicker: 0.3, color: WARM }])])),
  chwg_shateki: glowsFrom(SHATEKI[0].lights, SHATEKI[0].W, SHATEKI[0].H).concat([{ dy: -30, pool: 110, strength: 0.4, flicker: 0.3, color: WARM }]),
  chwg_prize_booth: glowsFrom(BOOTH.lights, BOOTH.W, BOOTH.H).concat([{ dy: -26, pool: 76, strength: 0.4, flicker: 0.3, color: WARM }]),
};
