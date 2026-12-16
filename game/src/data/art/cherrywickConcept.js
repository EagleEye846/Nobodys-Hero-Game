// CHERRYWICK KIT (chapter 7's festival town; started as concept pieces 15 Dec 2026, in the game since 16 Dec 2026).
// Registered in props.js (CHWK_PROP_SPRITES, CHWK_FOOTPRINTS) and lamplight.js (CHWK_GLOWS). Drawn like
// cherrywickProps.js (ashProps.js's Grid, 16 pixels to a tile, standing on the bottom edge, centred over the
// footprint), with their own colour characters (U+6400 to U+65FF, CHWK_PALETTE: 152 used so far, the last U+6497;
// the chw_ houses in cherrywickProps.js use U+2600 to U+27FF). Every id starts `chwk_`. Every piece is solid (the
// props default) unless a room says `walkable`. The number after each name is its width in tiles.
//
// STALLS (3, solid): red-lacquered wooden yatai under a little tiled or cedar roof, a short noren, a black counter,
// a paper plaque on the front saying what they sell, a lantern at each corner (each lantern glows by night).
//   chwk_yatai_dango, _grill (coals), _masks, _ringo (candy apples), _tea (kettle and cups), _bonsai (little trees
//   for sale), _pinwheel, _lantern (paper lanterns, lit), _kingyo (goldfish tubs, bags of fish, scoops: the
//   goldfish game), _wanage (a peg shelf of prizes and rope rings: the ring toss)
// OPEN STANDS (4, solid): the second silhouette, for variety along a row of yatai. No roof: two posts, a black
//   crossbeam with upturned ends, a red tie-beam hung with lanterns or masks, a banner, a long table with a cloth
//   skirt and a stool. chwk_stand_prizes, _masks, _sweets, _petals (the petal-catch game)
// BONSAI AND GARDEN
//   chwk_bonsai_a (1) an upright pine in a blue pot on a stand; chwk_bonsai_b (1) a cascade over the pot's side on a
//   tall stand; chwk_bonsai_c (1) a flowering plum in a red pot; chwk_bonsai_shelf (2) a stepped stand of five
//   chwk_niwaki_a (2) a planted, cloud-pruned garden pine, gnarled, moss and stones at its foot
//   chwk_niwaki_b (2) a smaller leaning pine on a bamboo prop
//   chwk_wall (2) a plastered garden wall with a tile coping; chwk_wall_gate (2) the same with a little roofed gate
// FESTIVAL
//   chwk_chochin_tower (2) a red pole with three bars of paper lanterns
//   chwk_pagoda (4) a red pagoda's top three storeys, little lanterns at each eave's corners (it glows by night, so
//     it stays a landmark): list it BEFORE a garden wall on the same row, so it rises behind the wall
//   chwk_brazier (1) an iron fire basket on legs, two frames (CHWK_BRAZIER_SPRITES), a fire glow by night
// PAINTERS (canvas, not sprites): chwkPaintSky (dusk / night / day skies with far hills, roofs and a far pagoda),
//   chwkPaintFirework, chwkPaintPetalRain (concept page only), chwkPaintFarPagoda. CHWK_FIREWORK_COLOURS.
//
// HOW A CHERRYWICK STREET IS BUILT (see wwSmithsStreet.js, ww_2, and fnGamesRowEast.js, fn_6):
// - Spread `...CHERRYWICK_DUSK` (day rooms: held at sunset, plum shade, one firework now and then) or
//   `...CHERRYWICK_NIGHT` (festival night: deeper plum shade, strong lantern pools, fireworks) from
//   src/data/rooms/chwKit.js into the room. chwKit.js also has DECOR, FLAT and HOUSE() helpers.
// - Room flags read by src/overworld/cherrySky.js: `cherrySky: 'dusk' | 'night' | true` (true: night once the
//   room's hour is dark, else dusk) or `{ mood, h, seed, pagodas }`; `fireworks: n` (bursts per screen width; left out: 5 by
//   night, 1.4 at dusk). A quiet far pop plays for about one burst in three.
// - The sky is the room's leading rows made only of `a` and `D` tiles: start the map with open `a` rows (the first
//   row must be all `a`) and stand the houses on the last of them, so roofs cut the sky and fireworks show over
//   the low roofs and gaps. The lamplight shade is cut away over the open sky, so the sky keeps its own colour.
// - Ground: `X` (cherrywickTiles.js) is a trodden-earth path with soft grassy edges (it blends into the turf like
//   a valley path); `,` turf, `N`/`d` as the valley's blossom tiles.
// - Petals: Cherrywick rooms (`town: 'cherrywick'`) get the valley's falling petals at 1.6x (petalWeather.js);
//   a room can still set `petals: { amount }`.
// - Use only the chw_ houses and these chwk_ pieces (plus savepoint, travel points, gold pouches and the shared
//   critters): nothing from whitewall*Props, festivalProps* or moatProps, no Moat folk, no grey stone paving.
// - Keep the middle of the street open (lively, not cramped): stalls and trees along the edges, a strolling crowd.

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHWK_PALETTE = {};
export const CHWK_PROP_PALETTE = CHWK_PALETTE;
const CHAR_OF = new Map();
let nextChar = 0x6400;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x65ff) throw new Error(`cherrywickConcept.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWK_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const r = (n) => roll(n);

// --- Colours (the town's own, so the new pieces sit with cherrywickProps.js) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const LACQ = ['#5c1410', '#8e1f18', '#b83224', '#d84a30', '#f07850'];
const BLACK = ['#1c1216', '#2e2026', '#4a3840', '#6e5a62'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const CEDAR = ['#3e2a20', '#5a3c2a', '#765038', '#94684a', '#b08460'];
const TILE = ['#2c303a', '#3e4450', '#565e6c', '#737c8a', '#98a0ac'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const PINE = ['#1c4232', '#2a6040', '#3c7e4c', '#5c9e5a', '#88c070'];
const PBARK = ['#34201a', '#523224', '#754832', '#9a6644'];
const MOSS = ['#5e8a44', '#7aa856', '#98c46a'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const CREAM = ['#c8b894', '#e6d8b8', '#f6ecd4', '#fffaf0'];
const INDIGO = ['#1e2a52', '#2e3e74', '#465a98', '#6c82bc'];
const RED_L = ['#8e1f18', '#c8362a', '#e8553c', '#f88a6a', '#ffc0a8'];
const WHITE_L = ['#c8bca4', '#e8dec8', '#f8f0e0', '#fffaf0', '#ffffff'];
const SHADE = 'rgba(14, 10, 20, 0.30)';
const SMOKE = 'rgba(255,255,255,0.55)';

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
// A paper lantern hung on a cord from (cx, y).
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
  if (col === 'white') { g.rect(cx - 1, mid - 1, 3, 2, RED_L[1]); } else g.rect(cx, mid - 2, 1, 4, c[4]);
  g.rect(cx - 1, top + h + 1, 3, 1, BLACK[0]);
  g.set(cx, top + h + 2, GOLD[2]);
  return { x: cx, y: mid };
}

// A pad of pine needles: a low dome, flat underneath, lit from the top left.
function pad(g, cx, cy, rx, ry, seed = 1, pal = PINE) {
  for (let dy = -ry; dy <= 1; dy++) {
    const t = dy <= 0 ? Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.3))) : 0.72;
    const half = Math.max(1, Math.round(rx * t));
    for (let dx = -half; dx <= half; dx++) {
      const x = cx + dx; const y = cy + dy;
      const n = r(seed * 31 + x * 17 + y * 29);
      const light = (-dy / (ry + 1)) * 1.1 - (dx / (rx + 1)) * 0.6 + (n - 0.5) * 0.5;
      let c = light > 0.85 ? pal[4] : light > 0.45 ? pal[3] : light > 0.0 ? pal[2] : pal[1];
      if (dy === 1) c = pal[0];
      else if (dy === 0 && n > 0.4) c = pal[1];
      g.set(x, y, c);
    }
  }
  // Needle tufts breaking the top edge.
  for (let k = 0; k < rx; k++) {
    const dx = Math.round((r(seed * 7 + k * 13) - 0.5) * rx * 1.6);
    const t = Math.sqrt(Math.max(0, 1 - (dx * dx) / (rx * rx)));
    if (r(seed + k * 5) > 0.45) g.set(cx + dx, cy - Math.round(ry * t) - 1, pal[3]);
  }
}
// A gnarled trunk through points, thick at the foot.
function trunk(g, pts, w0, w1, pal = PBARK) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i]; const [bx, by] = pts[i + 1];
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let s = 0; s <= steps; s++) {
      const t = (i + s / steps) / (pts.length - 1);
      const w = Math.max(1, Math.round(w0 + (w1 - w0) * t));
      const x = Math.round(ax + ((bx - ax) * s) / steps) - Math.floor(w / 2); const y = Math.round(ay + ((by - ay) * s) / steps);
      g.rect(x, y, w, 1, pal[1]);
      if (w > 1) g.set(x, y, pal[3]);
      if (w > 2) { g.set(x + w - 1, y, pal[0]); if ((y + i) % 3 === 0) g.set(x + 1, y, pal[2]); }
    }
  }
}
// A glazed pot with a rim.
function pot(g, cx, y, w, h, pal) {
  const x0 = cx - Math.floor(w / 2);
  g.rect(x0 - 1, y, w + 2, 1, pal[3]);
  for (let k = 1; k < h; k++) { const ins = k === h - 1 ? 1 : 0; g.rect(x0 + ins, y + k, w - ins * 2, 1, pal[k === 1 ? 2 : 1]); g.set(x0 + ins, y + k, pal[3]); g.set(x0 + w - 1 - ins, y + k, pal[0]); }
}
const GLAZE_BLUE = ['#22386a', '#34549a', '#4e74c0', '#8aaae0'];
const GLAZE_RED = ['#6a2a1c', '#9a4428', '#be6238', '#e09460'];
const GLAZE_WHITE = ['#a8a090', '#d8d0c0', '#f0eadc', '#ffffff'];
const GLAZE_GREEN = ['#2a4a3a', '#3e6a52', '#5a8a6a', '#90b898'];

// A little bonsai standing with its pot's rim at (cx, y). kind: 0 upright pine, 1 slanting pine, 2 plum in flower,
// 3 maple (spring red). s: 1 small (for a stall's counter), 2 full.
function miniBonsai(g, cx, y, kind = 0, s = 1, seed = 1) {
  const glaze = [GLAZE_BLUE, GLAZE_GREEN, GLAZE_RED, GLAZE_WHITE][kind % 4];
  if (s === 1) {
    pot(g, cx, y, 5, 3, glaze);
    g.set(cx, y - 1, PBARK[1]); g.set(cx + (kind === 1 ? 1 : 0), y - 2, PBARK[2]);
    const pal = kind === 2 ? ['#b8608a', '#d47ca2', '#e896ba', '#f4b2cc', '#fde4ee'] : kind === 3 ? ['#7a2418', '#a8361e', '#cc5228', '#e87a3a', '#f8a860'] : PINE;
    pad(g, cx + (kind === 1 ? 2 : 0), y - 4, 3, 2, seed, pal);
    if (kind !== 1) pad(g, cx - 1, y - 7, 2, 1, seed + 3, pal); else pad(g, cx - 2, y - 3, 1, 1, seed + 3, pal);
    return;
  }
  pot(g, cx, y, 9, 4, glaze);
  g.rect(cx - 3, y, 7, 1, MOSS[0]); g.set(cx - 2, y, MOSS[2]); g.set(cx + 2, y, MOSS[1]);
  const pal = kind === 2 ? ['#b8608a', '#d47ca2', '#e896ba', '#f4b2cc', '#fde4ee'] : kind === 3 ? ['#7a2418', '#a8361e', '#cc5228', '#e87a3a', '#f8a860'] : PINE;
  if (kind === 1) {
    trunk(g, [[cx, y - 1], [cx + 2, y - 5], [cx - 1, y - 8], [cx - 4, y - 11]], 3, 1);
    g.line(cx + 1, y - 5, cx + 5, y - 7, PBARK[1]);
    pad(g, cx - 4, y - 12, 4, 3, seed, pal); pad(g, cx + 5, y - 8, 3, 2, seed + 2, pal); pad(g, cx - 1, y - 16, 3, 2, seed + 4, pal);
  } else {
    trunk(g, [[cx, y - 1], [cx - 2, y - 5], [cx + 1, y - 9], [cx, y - 13]], 3, 1);
    g.line(cx - 1, y - 5, cx - 5, y - 7, PBARK[1]); g.line(cx + 1, y - 9, cx + 4, y - 10, PBARK[1]);
    pad(g, cx - 5, y - 8, 3, 2, seed, pal); pad(g, cx + 4, y - 11, 4, 2, seed + 2, pal); pad(g, cx, y - 15, 5, 3, seed + 4, pal);
    if (kind === 2) for (let k = 0; k < 4; k++) g.set(cx - 5 + k * 3, y - 6 - (k % 2) * 7, '#fff0f5');
  }
}

// --- A red-lacquered wooden stall (yatai), 3 wide. ---
const RED_STALLS = {
  dango: { roof: 'tile', cloth: CREAM, mon: LACQ[2] },
  grill: { roof: 'cedar', cloth: INDIGO, mon: CREAM[3] },
  masks: { roof: 'tile', cloth: CREAM, mon: INDIGO[1] },
  ringo: { roof: 'cedar', cloth: CREAM, mon: LACQ[2] },
  tea: { roof: 'tile', cloth: INDIGO, mon: CREAM[3] },
  bonsai: { roof: 'cedar', cloth: ['#3a5a3a', '#4e7a4a', '#6a9a5c', '#90ba78'], mon: CREAM[3] },
  pinwheel: { roof: 'tile', cloth: CREAM, mon: LACQ[2] },
  lantern: { roof: 'cedar', cloth: INDIGO, mon: GOLD[2] },
  // (16 Dec 2026) The festival games, in the same red stall: goldfish scooping and ring toss.
  kingyo: { roof: 'tile', cloth: ['#1e3a5a', '#2e5a84', '#4a80b0', '#8ab8e0'], mon: CREAM[3] },
  wanage: { roof: 'cedar', cloth: CREAM, mon: '#3e6a52' },
};
function foxMask(g, x, y, base = '#fffaf0', mark = LACQ[3]) {
  g.rect(x, y + 1, 5, 4, base); g.set(x, y, base); g.set(x + 4, y, base); g.rect(x + 1, y + 5, 3, 1, base); g.set(x + 2, y + 6, base);
  g.set(x + 1, y + 2, mark); g.set(x + 3, y + 2, mark); g.set(x, y, mark); g.set(x + 4, y, mark); g.set(x + 2, y + 6, BLACK[0]);
}
function pinwheel(g, x, y, c1, c2) {
  g.rect(x, y + 2, 1, 6, WOOD[3]);
  g.rect(x - 2, y - 2, 2, 2, c1); g.rect(x + 1, y + 1, 2, 2, c1); g.rect(x + 1, y - 2, 2, 2, c2); g.rect(x - 2, y + 1, 2, 2, c2);
  g.set(x, y, GOLD[3]); g.set(x - 1, y, c1); g.set(x + 1, y, c1); g.set(x, y - 1, c2); g.set(x, y + 1, c2);
}
function redYatai(kind) {
  const S = RED_STALLS[kind];
  const W = 48; const H = 60;
  const g = new Grid(W, H);
  const lights = [];
  const seed = kind.length * 37 + kind.charCodeAt(0);
  // Inside: dark, a red back shelf.
  g.rect(4, 17, 40, 24, '#2a1614');
  g.rect(4, 17, 40, 3, '#1a0c0e');
  g.rect(4, 31, 40, 1, LACQ[1]); g.rect(4, 32, 40, 1, '#1a0c0e');
  // The goods.
  if (kind === 'dango') {
    for (let k = 0; k < 9; k++) { const x = 8 + k * 4; g.rect(x, 28, 1, 10, WOOD[4]); g.rect(x - 1, 29, 3, 2, PETAL[1]); g.rect(x - 1, 31, 3, 2, WHITE_L[3]); g.rect(x - 1, 33, 3, 2, MOSS[2]); g.set(x - 1, 29, PETAL[3]); }
    for (let k = 0; k < 5; k++) { g.rect(8 + k * 7, 24, 5, 3, CREAM[2]); g.rect(8 + k * 7, 24, 5, 1, CREAM[3]); g.rect(9 + k * 7, 23, 3, 1, k % 2 ? PETAL[1] : MOSS[2]); }
  } else if (kind === 'grill') {
    g.rect(8, 35, 32, 4, BLACK[1]); for (let x = 9; x < 39; x++) g.set(x, 35, x % 3 ? FIRE[1 + (x % 2)] : FIRE[3]);
    for (let k = 0; k < 7; k++) { const x = 10 + k * 4; g.line(x, 37, x + 2, 26, WOOD[3]); g.rect(x + 1, 27, 2, 6, '#c8803c'); g.set(x + 1, 27, '#f0c890'); g.set(x + 2, 30, '#7a3a1c'); }
    for (let k = 0; k < 5; k++) g.set(11 + k * 7, 23 - (k % 2) * 2, SMOKE);
    for (let k = 0; k < 4; k++) g.set(14 + k * 7, 20 - (k % 2), 'rgba(255,255,255,0.3)');
    lights.push({ x: 24, y: 36, kind: 'fire' });
  } else if (kind === 'masks') {
    g.rect(5, 20, 38, 19, CEDAR[1]); for (let x = 5; x < 43; x += 6) g.rect(x, 20, 1, 19, CEDAR[0]);
    const masks = [['#fffaf0', LACQ[3]], ['#e8443c', '#2a1a1a'], ['#fffaf0', INDIGO[2]], ['#f4d070', '#a03020'], ['#fffaf0', LACQ[3]], ['#fbd3e1', LACQ[3]]];
    for (let k = 0; k < 6; k++) { foxMask(g, 7 + k * 6, 22, masks[k][0], masks[k][1]); foxMask(g, 6 + k * 6, 31, masks[(k + 3) % 6][0], masks[(k + 3) % 6][1]); }
  } else if (kind === 'ringo') {
    for (let row = 0; row < 2; row++) for (let k = 0; k < 7; k++) { const x = 9 + k * 5 + row * 2; const y = 35 + row * 3; g.rect(x, y - 4, 1, 4, WOOD[4]); g.oval(x, y - 5, 2, 2, k % 4 === 3 ? '#e85a7a' : LACQ[3]); g.set(x - 1, y - 6, '#ffd0c0'); }
    for (let k = 0; k < 6; k++) { g.oval(10 + k * 6, 27, 1, 1, LACQ[4]); g.set(10 + k * 6, 25, MOSS[1]); }
  } else if (kind === 'tea') {
    // An iron kettle on a brazier, cups in a row, tins on the shelf.
    g.rect(7, 35, 10, 4, STONE[1]); g.rect(7, 35, 10, 1, FIRE[2]); g.oval(12, 31, 4, 3, BLACK[1]); g.set(10, 29, BLACK[3]); g.rect(15, 30, 3, 1, BLACK[1]); g.set(18, 29, BLACK[1]);
    g.line(9, 27, 15, 27, BLACK[2]); g.set(8, 28, BLACK[2]); g.set(16, 28, BLACK[2]);
    for (let k = 0; k < 3; k++) g.set(18 + k, 26 - k * 2, SMOKE);
    for (let k = 0; k < 5; k++) { const x = 21 + k * 4; g.rect(x, 36, 3, 3, k % 2 ? GLAZE_BLUE[2] : PLASTER[3]); g.rect(x, 36, 3, 1, k % 2 ? GLAZE_BLUE[3] : PLASTER[4]); g.set(x + 1, 36, '#8aa850'); }
    for (let k = 0; k < 5; k++) { g.rect(22 + k * 4, 25, 3, 6, [LACQ[2], GLAZE_GREEN[2], GOLD[1], BLACK[2], LACQ[2]][k]); g.rect(22 + k * 4, 25, 3, 1, GOLD[2]); }
    lights.push({ x: 12, y: 35, kind: 'fire' });
  } else if (kind === 'bonsai') {
    for (let k = 0; k < 4; k++) miniBonsai(g, 10 + k * 9, 36, k, 1, seed + k);
    for (let k = 0; k < 3; k++) miniBonsai(g, 15 + k * 9, 28, (k + 2) % 4, 1, seed + 9 + k);
  } else if (kind === 'pinwheel') {
    const cols = [[LACQ[3], CREAM[3]], [GLAZE_BLUE[2], CREAM[3]], [GOLD[2], LACQ[3]], [PETAL[1], PETAL[3]], [MOSS[2], CREAM[3]]];
    for (let k = 0; k < 6; k++) { const c = cols[k % 5]; pinwheel(g, 9 + k * 6, 24 + (k % 2) * 2, c[0], c[1]); }
    for (let k = 0; k < 5; k++) { const c = cols[(k + 2) % 5]; pinwheel(g, 12 + k * 6, 33, c[0], c[1]); }
  } else if (kind === 'kingyo') {
    // Two shallow tubs of water with goldfish in them, paper scoops on a tray, fish in bags hung up to show.
    for (const [cx, n] of [[14, 0], [34, 1]]) {
      g.oval(cx, 36, 9, 3, '#24486e'); g.oval(cx, 36, 8, 2, '#3a76a8'); g.rect(cx - 6, 35, 6, 1, '#7ab8e0');
      g.rect(cx - 9, 36, 1, 2, '#c8d8e8'); g.rect(cx + 9, 36, 1, 2, '#9ab0c8');
      for (let k = 0; k < 5; k++) { const fx = cx - 6 + Math.floor(r(seed + k * 7 + n * 31) * 12); const fy = 35 + (k % 3); g.rect(fx, fy, 2, 1, k % 3 ? '#f07830' : '#ff5a3a'); g.set(fx + (k % 2 ? -1 : 2), fy, '#ffb070'); }
    }
    for (let k = 0; k < 5; k++) { const bx = 8 + k * 8; g.rect(bx + 1, 20, 1, 2, BLACK[2]); g.oval(bx + 1, 25, 2, 3, '#9cc4e0'); g.rect(bx, 25, 3, 1, '#c8e4f8'); g.set(bx + 1, 26, '#f07830'); g.set(bx + 2, 26, '#ffb070'); }
    for (let k = 0; k < 4; k++) { g.rect(20 + k * 3, 30, 2, 2, PLASTER[4]); g.set(20 + k * 3, 32, WOOD[3]); }
  } else if (kind === 'wanage') {
    // A stepped shelf of pegs with little prizes on them, rope rings hung on a nail.
    g.rect(6, 27, 36, 2, WOOD[3]); g.rect(6, 27, 36, 1, WOOD[4]); g.rect(6, 35, 36, 2, WOOD[3]); g.rect(6, 35, 36, 1, WOOD[4]);
    const prizes = [LACQ[3], GOLD[2], GLAZE_BLUE[2], PETAL[1], MOSS[2], WHITE_L[3]];
    for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) {
      const x = 9 + k * 6 + row * 2; const y = row ? 35 : 27;
      g.rect(x, y - 3, 1, 3, WOOD[1]);
      const c = prizes[(k + row * 3) % 6];
      if ((k + row) % 3 === 0) { g.oval(x, y - 5, 2, 2, c); g.set(x - 1, y - 6, WHITE_L[4]); }
      else if ((k + row) % 3 === 1) { g.rect(x - 1, y - 7, 3, 4, c); g.rect(x - 1, y - 7, 3, 1, GOLD[3]); }
      else { g.rect(x - 1, y - 5, 3, 2, c); g.set(x, y - 6, c); }
    }
    for (let k = 0; k < 3; k++) { const cx = 40 - k; const cy = 22 + k * 2; g.oval(cx, cy, 3, 2, CREAM[1]); g.oval(cx, cy, 1, 0, '#2a1614'); }
    g.set(40, 19, BLACK[2]);
  } else {
    // Paper lanterns on a rail, lit.
    g.rect(5, 21, 38, 1, WOOD[2]);
    const cs = ['red', 'white', 'red', 'white', 'red'];
    for (let k = 0; k < 5; k++) { const p = chochin(g, Math.round(9 + k * 7.5), 22, cs[k], { h: 8, w: 5, cord: 1 }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
    for (let k = 0; k < 6; k++) { g.rect(8 + k * 6, 36, 4, 3, k % 2 ? RED_L[2] : WHITE_L[2]); g.rect(8 + k * 6, 36, 4, 1, BLACK[1]); }
  }
  // Posts: red lacquer, gold bands.
  for (const x of [2, 43]) {
    g.rect(x, 15, 3, H - 16, LACQ[2]); g.rect(x, 15, 1, H - 16, LACQ[4]); g.rect(x + 2, 15, 1, H - 16, LACQ[0]);
    g.rect(x, 24, 3, 1, GOLD[2]); g.rect(x, H - 6, 3, 2, GOLD[1]); g.set(x, H - 6, GOLD[3]);
  }
  // The roof, seen from the front and a little above: courses falling to the eave, corners turned up.
  const R = S.roof === 'tile' ? TILE : CEDAR;
  for (let y = 3; y <= 13; y++) {
    const ins = Math.round((13 - y) * 0.45);
    for (let x = ins; x <= W - 1 - ins; x++) {
      const turn = y === 13 && (x < 2 || x > W - 3);
      if (turn) continue;
      let c = y <= 5 ? R[3] : y <= 9 ? R[2] : R[1];
      if (S.roof === 'tile') { if (x % 4 === 1) c = y <= 5 ? R[2] : R[1]; if (x % 4 === 3 && y <= 9) c = R[4 - (y > 5 ? 1 : 0)]; if (y === 13) c = x % 4 === 3 ? R[4] : R[2]; } else { if (x % 3 === 0) c = R[y <= 5 ? 2 : 0]; if (y % 4 === 1) c = R[1]; if (y === 13) c = R[3]; }
      g.set(x, y, c);
    }
  }
  g.set(0, 11, R[2]); g.set(1, 12, R[3]); g.set(W - 1, 11, R[1]); g.set(W - 2, 12, R[2]);
  // Ridge beam: red, gold ends.
  g.rect(4, 1, W - 8, 3, LACQ[2]); g.rect(4, 1, W - 8, 1, LACQ[4]); g.rect(4, 3, W - 8, 1, LACQ[0]);
  g.rect(3, 0, 2, 4, GOLD[2]); g.rect(W - 5, 0, 2, 4, GOLD[1]); g.set(3, 0, GOLD[3]);
  petalsOn(g, 0, W - 1, 3, 12, seed, 0.03);
  // The eave board, red, with gold nail heads.
  g.rect(2, 14, W - 4, 2, LACQ[3]); g.rect(2, 15, W - 4, 1, LACQ[1]);
  for (let x = 5; x < W - 3; x += 6) g.set(x, 14, GOLD[3]);
  // The noren: short, slit, a crest in the middle.
  g.rect(5, 16, 38, 6, S.cloth[1]); g.rect(5, 16, 38, 1, S.cloth[0]); g.rect(5, 17, 38, 1, S.cloth[3]);
  for (let x = 5; x < 43; x++) { const flap = Math.floor((x - 5) / 9.5); g.set(x, 22, (x + flap) % 9 === 4 || (x - 5) % 9.5 < 1 ? null : S.cloth[0]); }
  for (const x of [14, 24, 33]) g.rect(x, 20, 1, 3, S.cloth[0]);
  for (const cx of [9, 19, 29, 38]) { g.rect(cx, 18, 3, 3, S.mon); g.set(cx + 1, 19, S.cloth[1]); }
  // The counter: black lacquer top, red plank front, a paper plaque, a gold-studded foot rail.
  g.rect(1, 39, W - 2, 3, BLACK[1]); g.rect(1, 39, W - 2, 1, BLACK[3]); g.rect(1, 41, W - 2, 1, BLACK[0]);
  for (let x = 3; x < W - 3; x += 9) g.set(x + 2, 39, '#b8a8b0');
  for (let y = 42; y < H - 1; y++) for (let x = 5; x < W - 5; x++) {
    const k = (x - 5) % 8;
    g.set(x, y, y === 42 ? LACQ[0] : k === 0 ? LACQ[1] : k === 1 ? LACQ[4] : y > H - 6 ? LACQ[2] : LACQ[3]);
  }
  g.rect(5, H - 5, W - 10, 1, LACQ[1]); g.rect(5, H - 2, W - 10, 1, LACQ[0]);
  for (let x = 8; x < W - 6; x += 8) g.set(x, H - 3, GOLD[2]);
  g.rect(17, 44, 14, 10, CREAM[2]); g.rect(17, 44, 14, 1, CREAM[3]); g.rect(17, 53, 14, 1, CREAM[0]); g.rect(17, 44, 1, 10, CREAM[3]); g.rect(30, 44, 1, 10, CREAM[0]);
  const ix = 24; const iy = 49;
  if (kind === 'dango') { for (const [dy, c] of [[-3, PETAL[1]], [-1, WHITE_L[1]], [1, MOSS[1]]]) g.rect(ix - 1, iy + dy, 3, 2, c); g.rect(ix, iy - 4, 1, 8, WOOD[1]); }
  else if (kind === 'grill') { g.rect(ix - 4, iy, 8, 2, '#c8803c'); g.rect(ix - 5, iy, 1, 1, WOOD[1]); g.set(ix + 4, iy - 1, '#c8803c'); g.set(ix + 4, iy + 2, '#c8803c'); g.set(ix - 2, iy, BLACK[0]); }
  else if (kind === 'masks') foxMask(g, ix - 2, iy - 4, '#fffaf0', LACQ[2]);
  else if (kind === 'ringo') { g.oval(ix, iy, 2, 2, LACQ[3]); g.set(ix - 1, iy - 1, LACQ[4]); g.rect(ix, iy - 4, 1, 2, WOOD[1]); }
  else if (kind === 'tea') { g.rect(ix - 3, iy - 1, 6, 4, GLAZE_GREEN[1]); g.rect(ix - 3, iy - 1, 6, 1, '#8aa850'); g.set(ix - 1, iy - 3, BLACK[2]); g.set(ix + 1, iy - 4, BLACK[2]); }
  else if (kind === 'bonsai') { g.rect(ix - 2, iy + 2, 5, 2, GLAZE_BLUE[1]); g.set(ix, iy + 1, PBARK[1]); g.oval(ix, iy - 1, 3, 1, PINE[2]); g.rect(ix - 1, iy - 3, 3, 1, PINE[3]); }
  else if (kind === 'kingyo') { g.rect(ix - 3, iy, 5, 2, '#f07830'); g.set(ix + 2, iy - 1, '#f07830'); g.set(ix + 2, iy + 2, '#f07830'); g.set(ix - 2, iy, BLACK[0]); g.set(ix - 4, iy + 1, '#ffb070'); }
  else if (kind === 'wanage') { g.oval(ix, iy, 3, 3, CREAM[0]); g.oval(ix, iy, 1, 1, CREAM[2]); g.rect(ix, iy - 4, 1, 3, WOOD[1]); }
  else if (kind === 'pinwheel') { g.rect(ix - 3, iy - 3, 3, 3, LACQ[3]); g.rect(ix + 1, iy + 1, 3, 3, LACQ[3]); g.rect(ix + 1, iy - 3, 3, 3, GLAZE_BLUE[2]); g.rect(ix - 3, iy + 1, 3, 3, GLAZE_BLUE[2]); g.set(ix, iy, GOLD[1]); }
  else { g.rect(ix - 2, iy - 3, 5, 7, RED_L[1]); g.rect(ix - 1, iy - 4, 3, 1, BLACK[0]); g.rect(ix - 1, iy + 4, 3, 1, BLACK[0]); g.rect(ix, iy - 2, 1, 5, RED_L[3]); }
  // A lantern at each front corner, hung from the eave.
  for (const [x, col] of [[8, 'red'], [39, kind === 'tea' || kind === 'bonsai' || kind === 'masks' || kind === 'kingyo' ? 'white' : 'red']]) {
    const p = chochin(g, x, 16, col, { h: 7, w: 5, cord: 1 });
    lights.push({ x: p.x, y: p.y, kind: 'lantern' });
  }
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- Bonsai on stands. ---
function stand(g, cx, yTop, w, h) {
  const x0 = cx - Math.floor(w / 2);
  g.rect(x0 - 1, yTop, w + 2, 2, WOOD[3]); g.rect(x0 - 1, yTop, w + 2, 1, WOOD[4]);
  g.rect(x0, yTop + 2, 2, h - 2, WOOD[2]); g.rect(x0 + w - 2, yTop + 2, 2, h - 2, WOOD[1]); g.set(x0, yTop + 2, WOOD[0]); g.set(x0 + w - 2, yTop + 2, WOOD[0]);
  if (h > 6) g.rect(x0 + 2, yTop + Math.floor(h / 2) + 1, w - 4, 1, WOOD[1]);
}
function bonsaiA() {
  const g = new Grid(20, 34);
  stand(g, 10, 26, 12, 8);
  miniBonsai(g, 10, 22, 0, 2, 11);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function bonsaiB() {
  // A cascade: the trunk goes up, turns over the rim and pours down past the pot on a tall stand.
  const g = new Grid(22, 42);
  stand(g, 13, 22, 10, 20);
  pot(g, 13, 16, 7, 6, GLAZE_GREEN);
  g.rect(11, 16, 5, 1, MOSS[0]); g.set(12, 16, MOSS[2]);
  trunk(g, [[13, 15], [14, 11], [10, 9], [6, 13], [5, 20], [7, 26]], 3, 1);
  pad(g, 13, 7, 4, 3, 21); pad(g, 6, 11, 3, 2, 23); pad(g, 4, 19, 3, 2, 25); pad(g, 7, 27, 3, 2, 27); pad(g, 3, 33, 2, 1, 29);
  g.line(6, 27, 4, 31, PBARK[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function bonsaiC() {
  const g = new Grid(20, 34);
  stand(g, 10, 26, 12, 8);
  miniBonsai(g, 10, 22, 2, 2, 31);
  for (const [x, y] of [[4, 25], [15, 24], [7, 33]]) if (!g.get(x, y)) g.set(x, y, PETAL[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function bonsaiShelf() {
  const g = new Grid(36, 44);
  // Two steps of plank on a frame.
  g.rect(2, 22, 32, 2, WOOD[3]); g.rect(2, 22, 32, 1, WOOD[4]);
  g.rect(1, 34, 34, 2, WOOD[3]); g.rect(1, 34, 34, 1, WOOD[4]);
  for (const x of [3, 31]) { g.rect(x, 24, 2, 20, WOOD[1]); g.set(x, 24, WOOD[0]); }
  g.rect(5, 29, 26, 1, WOOD[0]); g.rect(5, 40, 26, 1, WOOD[1]);
  miniBonsai(g, 10, 18, 1, 2, 41); miniBonsai(g, 25, 18, 0, 2, 43);
  miniBonsai(g, 7, 31, 2, 1, 45); miniBonsai(g, 18, 31, 3, 1, 47); miniBonsai(g, 29, 31, 0, 1, 49);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- Planted garden pines, cloud-pruned. ---
function niwakiA() {
  const W = 56; const H = 70;
  const g = new Grid(W, H);
  // Moss mound and stones at the foot.
  g.oval(28, H - 4, 15, 3, MOSS[0]); g.oval(27, H - 5, 12, 2, MOSS[1]); for (let k = 0; k < 7; k++) g.set(17 + k * 3 + (k % 2), H - 6 + (k % 2), MOSS[2]);
  g.oval(13, H - 4, 4, 3, STONE[2]); g.rect(10, H - 6, 5, 1, STONE[4]); g.set(15, H - 3, STONE[1]); g.rect(11, H - 2, 6, 1, STONE[1]);
  g.oval(42, H - 3, 3, 2, STONE[3]); g.rect(40, H - 5, 4, 1, STONE[4]);
  // The trunk: an old S.
  const pts = [[27, H - 6], [23, H - 18], [30, H - 30], [24, H - 42], [29, H - 52], [27, H - 58]];
  trunk(g, [[24, H - 5], [27, H - 10]], 9, 6);
  trunk(g, pts, 6, 2);
  // Branches out to the pads.
  const pads = [[10, H - 22, 9, 4, [23, H - 18]], [44, H - 31, 10, 4, [30, H - 30]], [10, H - 40, 9, 4, [24, H - 42]], [42, H - 49, 8, 4, [28, H - 50]], [26, H - 61, 11, 5, [27, H - 58]], [45, H - 14, 6, 3, [26, H - 12]]];
  for (const [px, py, , , [fx, fy]] of pads) { g.thick(fx, fy, px, py + 1, 2, PBARK[1]); g.line(fx, fy - 1, px, py, PBARK[2]); }
  pads.forEach(([px, py, rx, ry], i) => pad(g, px, py, rx, ry, 60 + i * 7));
  // A second, smaller pad riding on the big ones (the cloud shape).
  pad(g, 14, H - 26, 5, 3, 91); pad(g, 40, H - 35, 6, 3, 93); pad(g, 13, H - 44, 5, 3, 95); pad(g, 30, H - 66, 6, 3, 97);
  outlineLit(g);
  for (const [x, y] of [[20, H - 5], [33, H - 4], [8, H - 16], [38, H - 24], [18, H - 32]]) if (!g.get(x, y) || y > H - 8) g.set(x, y, PETAL[(x + y) % 3]);
  return done(g);
}
function niwakiB() {
  const W = 44; const H = 50;
  const g = new Grid(W, H);
  g.oval(14, H - 3, 9, 2, MOSS[0]); g.oval(13, H - 4, 7, 1, MOSS[1]); g.set(9, H - 5, MOSS[2]); g.set(17, H - 4, MOSS[2]);
  g.oval(6, H - 3, 3, 2, STONE[2]); g.rect(4, H - 5, 4, 1, STONE[4]);
  // A leaning trunk, out over the path, on a bamboo prop.
  trunk(g, [[13, H - 4], [15, H - 14], [22, H - 22], [32, H - 27]], 5, 2);
  trunk(g, [[15, H - 14], [11, H - 24], [14, H - 32]], 3, 1);
  g.rect(31, H - 25, 1, 23, '#b8c078'); g.rect(32, H - 25, 1, 23, '#7a8a48'); for (let y = H - 20; y < H - 3; y += 6) g.rect(31, y, 2, 1, '#5a6a34');
  g.rect(29, H - 26, 6, 1, '#3a2a20'); g.rect(30, H - 3, 4, 1, STONE[1]);
  pad(g, 34, H - 31, 8, 4, 101); pad(g, 22, H - 27, 6, 3, 103); pad(g, 13, H - 36, 8, 4, 105); pad(g, 6, H - 26, 5, 3, 107); pad(g, 37, H - 36, 4, 2, 109); pad(g, 15, H - 41, 4, 2, 111);
  outlineLit(g);
  return done(g);
}

// --- A plastered garden wall with a tile coping, 2 wide; `gate`: a little roofed gate in it. ---
function wall(gate = false) {
  const W = 32; const H = gate ? 44 : 30;
  const g = new Grid(W, H);
  const top = H - 22;
  g.rect(0, top + 6, W, 12, PLASTER[2]); g.rect(0, top + 6, W, 2, PLASTER[0]); g.rect(0, top + 8, W, 1, PLASTER[1]);
  for (let k = 0; k < 9; k++) g.set(Math.floor(r(300 + k) * W), top + 10 + Math.floor(r(310 + k) * 6), PLASTER[1]);
  g.rect(0, top + 18, W, 4, STONE[2]); g.rect(0, top + 18, W, 1, STONE[4]); for (let x = 5; x < W; x += 8) g.rect(x, top + 19, 1, 3, STONE[1]);
  g.set(3, top + 20, MOSS[1]); g.set(20, top + 21, MOSS[0]); g.set(27, top + 19, MOSS[2]);
  for (let y = 0; y < 6; y++) for (let x = 0; x < W; x++) { let c = y < 2 ? TILE[3] : y < 4 ? TILE[2] : TILE[1]; if (x % 4 === 1) c = TILE[y < 2 ? 2 : 1]; if (y === 5) c = x % 4 === 3 ? TILE[4] : TILE[2]; g.set(x, top + y, c); }
  g.rect(0, top - 1, W, 1, TILE[1]); g.rect(0, top - 2, W, 1, TILE[3]);
  petalsOn(g, 0, W - 1, top - 2, top + 4, 320, 0.06);
  if (gate) {
    g.rect(7, 10, 18, H - 10, '#2a1614'); g.rect(9, 14, 14, H - 14, CEDAR[1]);
    for (let x = 9; x < 23; x += 2) g.rect(x, 14, 1, H - 14, CEDAR[0]); g.rect(15, 14, 2, H - 14, CEDAR[3]); g.rect(9, 26, 14, 1, CEDAR[3]);
    for (const x of [6, 24]) { g.rect(x, 10, 2, H - 10, LACQ[2]); g.rect(x, 10, 1, H - 10, LACQ[4]); }
    for (let y = 2; y <= 9; y++) { const ins = Math.round((9 - y) * 0.6); for (let x = 2 + ins; x <= 29 - ins; x++) { let c = y <= 4 ? TILE[3] : y <= 7 ? TILE[2] : TILE[1]; if (x % 4 === 1) c = TILE[1]; if (y === 9) c = x % 4 === 3 ? TILE[4] : TILE[2]; g.set(x, y, c); } }
    g.rect(7, 0, 18, 2, TILE[1]); g.rect(7, 0, 18, 1, TILE[3]); g.rect(4, 10, 24, 1, LACQ[1]);
    petalsOn(g, 2, 29, 2, 8, 330, 0.06);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// --- A lantern tower: a red pole, three bars of paper lanterns. ---
function chochinTower() {
  const W = 36; const H = 76;
  const g = new Grid(W, H);
  const lights = [];
  g.rect(13, H - 5, 10, 5, STONE[2]); g.rect(13, H - 5, 10, 1, STONE[4]); g.rect(12, H - 2, 12, 2, STONE[1]);
  g.rect(17, 4, 3, H - 9, LACQ[2]); g.rect(17, 4, 1, H - 9, LACQ[4]); g.rect(19, 4, 1, H - 9, LACQ[0]);
  g.rect(16, 2, 5, 2, GOLD[2]); g.rect(17, 0, 3, 2, GOLD[1]); g.set(17, 0, GOLD[3]);
  const bars = [[8, 5, 2], [24, 9, 3], [40, 13, 4]];
  bars.forEach(([y, half, n], bi) => {
    g.rect(18 - half, y, half * 2 + 1, 2, LACQ[2]); g.rect(18 - half, y, half * 2 + 1, 1, LACQ[4]); g.set(18 - half, y, GOLD[2]); g.set(18 + half, y, GOLD[2]);
    for (let k = 0; k < n; k++) {
      const x = Math.round(18 - half + 2 + (k * (half * 2 - 4)) / (n - 1));
      const p = chochin(g, x, y + 2, (k + bi) % 2 ? 'white' : 'red', { h: 8, w: 5, cord: 1 });
      lights.push({ x: p.x, y: p.y, kind: 'lantern' });
    }
  });
  g.rect(17, H - 14, 3, 2, GOLD[1]);
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- A red pagoda's top three storeys, to rise behind a garden wall. ---
function pagoda() {
  const W = 64; const H = 104;
  const g = new Grid(W, H);
  const cx = 32;
  const lights = [];
  // The spire.
  g.rect(cx - 1, 0, 2, 20, GOLD[1]); g.rect(cx - 1, 0, 1, 20, GOLD[3]);
  for (let k = 0; k < 5; k++) { g.rect(cx - 3, 4 + k * 3, 6, 1, GOLD[2]); g.set(cx - 3, 4 + k * 3, GOLD[3]); }
  g.oval(cx, 1, 1, 1, GOLD[3]);
  // Tiers from the top down.
  const tiers = [[20, 16], [44, 21], [70, 27]]; // [roof top y, half width at the eave]
  tiers.forEach(([y, half], ti) => {
    // Roof: a hipped slope, eave corners turned up.
    for (let k = 0; k < 9; k++) {
      const hw = Math.round(half - 9 + k * (k < 5 ? 0.8 : 1.6));
      for (let x = cx - hw; x <= cx + hw - 1; x++) {
        const dx = x - cx;
        let c = k < 3 ? TILE[3] : k < 6 ? TILE[2] : TILE[1];
        if ((x + 400) % 4 === 1) c = TILE[k < 3 ? 2 : 1];
        if (k === 8) c = (x + 400) % 4 === 3 ? TILE[4] : TILE[2];
        if (dx < -hw + 3 && k > 5) c = TILE[3];
        if (dx > hw - 4 && k > 5) c = TILE[0];
        g.set(x, y + k, c);
      }
    }
    for (const s of [-1, 1]) { const ex = cx + s * (half - 1) - (s > 0 ? 1 : 0); g.set(ex + s, y + 7, TILE[2]); g.set(ex + s * 2, y + 6, TILE[3]); g.set(ex + s * 3, y + 5, s < 0 ? TILE[4] : TILE[2]); g.set(ex + s * 2, y + 7, GOLD[1]); }
    g.rect(cx - (half - 9), y - 1, (half - 9) * 2, 1, TILE[4]);
    petalsOn(g, cx - half, cx + half, y, y + 7, 500 + ti * 11, 0.03);
    // Brackets under the eave: red, gold ends.
    const bw = half - 5;
    g.rect(cx - bw, y + 9, bw * 2, 2, LACQ[1]); g.rect(cx - bw, y + 9, bw * 2, 1, LACQ[0]);
    for (let x = cx - bw + 1; x < cx + bw; x += 3) g.set(x, y + 10, GOLD[2]);
    // The storey: red posts, white panels, a dark lattice window, a balcony rail.
    const sw = half - 8; const sh = ti === tiers.length - 1 ? 17 : (tiers[ti + 1][0] - y - 11);
    g.rect(cx - sw, y + 11, sw * 2, sh, PLASTER[2]); g.rect(cx - sw, y + 11, sw * 2, 2, PLASTER[0]);
    for (let x = cx - sw; x <= cx + sw - 1; x += Math.max(4, Math.round((sw * 2 - 2) / (ti + 2)))) { g.rect(x, y + 11, 2, sh, LACQ[2]); g.rect(x, y + 11, 1, sh, LACQ[4]); }
    g.rect(cx + sw - 2, y + 11, 2, sh, LACQ[1]);
    g.rect(cx - 3, y + 13, 6, sh - 4, '#2a1614'); for (let x = cx - 3; x < cx + 3; x += 2) g.rect(x, y + 13, 1, sh - 4, FIRE[3]);
    lights.push({ x: cx, y: y + 15, kind: 'window' });
    g.rect(cx - sw - 2, y + 11 + sh - 3, sw * 2 + 4, 1, LACQ[3]); g.rect(cx - sw - 2, y + 11 + sh - 1, sw * 2 + 4, 1, LACQ[1]);
    for (let x = cx - sw - 2; x <= cx + sw + 1; x += 3) g.set(x, y + 11 + sh - 2, LACQ[2]);
  });
  g.rect(cx - 24, H - 6, 48, 6, STONE[2]); g.rect(cx - 24, H - 6, 48, 1, STONE[4]);
  // (16 Dec 2026) A lantern hung at each eave corner, so the pagoda keeps its shape by night.
  tiers.forEach(([y, half], ti) => {
    for (const s of [-1, 1]) {
      const x = cx + s * (half - 4);
      const p = chochin(g, x, y + 9, ti % 2 ? 'white' : 'red', { h: 5, w: 3, cord: 1 });
      lights.push({ x: p.x, y: p.y, kind: 'lantern' });
    }
  });
  outlineLit(g); footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}


// --- (16 Dec 2026) The second stall shape: an OPEN FRAME STAND, 4 wide. Two red posts and a black crossbeam with
// turned-up ends (a little gate's shape, no roof), a red tie-beam below it hung with lanterns (or masks), a tall
// cloth banner down the left post, a long low table with a cloth skirt and the goods on it, a stool at the end.
// Variants: prizes (the prize booth: a stepped shelf of joke prizes), masks, sweets, petals (the petal catch). ---
const STANDS = {
  prizes: { cloth: ['#5e1216', '#8e1e24', '#b8323a', '#d85a5a'], banner: CREAM, hang: 'lanterns' },
  masks: { cloth: INDIGO, banner: ['#5e1216', '#8e1e24', '#b8323a', '#d85a5a'], hang: 'masks' },
  sweets: { cloth: ['#b85a86', '#d47ca2', '#ee9cbc', '#fcc4da'], banner: INDIGO, hang: 'lanterns' },
  petals: { cloth: ['#3a5a3a', '#4e7a4a', '#6a9a5c', '#90ba78'], banner: ['#c8508a', '#f080b4', '#ffb8d8', '#fff0f8'], hang: 'lanterns' },
};
function frameStand(kind) {
  const S = STANDS[kind];
  const W = 64; const H = 62;
  const g = new Grid(W, H);
  const lights = [];
  const seed = kind.length * 53 + kind.charCodeAt(0);
  // Posts, red lacquer with gold bands, on stone feet.
  for (const x of [5, 56]) {
    g.rect(x, 8, 3, H - 11, LACQ[2]); g.rect(x, 8, 1, H - 11, LACQ[4]); g.rect(x + 2, 8, 1, H - 11, LACQ[0]);
    g.rect(x, 20, 3, 1, GOLD[2]); g.rect(x - 1, H - 4, 5, 3, STONE[2]); g.rect(x - 1, H - 4, 5, 1, STONE[4]);
  }
  // The crossbeam: black lacquer, the ends turned up, a gold cap at each end; under it a red tie-beam.
  for (let x = 0; x < W; x++) {
    const lift = x < 4 ? 4 - x : x > W - 5 ? x - (W - 5) : 0;
    const y = 4 - Math.round(lift * 0.6);
    g.rect(x, y, 1, 3, BLACK[1]); g.set(x, y, BLACK[3]); g.set(x, y + 2, BLACK[0]);
  }
  g.rect(0, 1, 2, 2, GOLD[2]); g.rect(W - 2, 1, 2, 2, GOLD[1]);
  g.rect(3, 8, W - 6, 2, LACQ[3]); g.rect(3, 8, W - 6, 1, LACQ[4]); g.rect(3, 10, W - 6, 1, LACQ[0]);
  g.rect(30, 7, 4, 5, CREAM[2]); g.rect(30, 7, 4, 1, CREAM[3]); g.rect(31, 9, 2, 2, LACQ[1]);
  petalsOn(g, 0, W - 1, 0, 7, seed, 0.05);
  // What hangs from the tie-beam.
  if (S.hang === 'masks') {
    const masks = [['#fffaf0', LACQ[3]], ['#e8443c', '#2a1a1a'], ['#fffaf0', INDIGO[2]], ['#f4d070', '#a03020'], ['#fbd3e1', LACQ[3]], ['#fffaf0', LACQ[3]], ['#8ac0e8', INDIGO[1]]];
    for (let k = 0; k < 7; k++) { const x = 10 + k * 7; g.rect(x + 2, 11, 1, 2 + (k % 2) * 2, BLACK[2]); foxMask(g, x, 13 + (k % 2) * 2, masks[k][0], masks[k][1]); }
  } else {
    const cs = ['red', 'white', 'red', 'white', 'red', 'white'];
    for (let k = 0; k < 6; k++) { const p = chochin(g, 11 + k * 8.4 | 0, 11, cs[k], { h: 7, w: 5, cord: 1 + (k % 2) }); lights.push({ x: p.x, y: p.y, kind: 'lantern' }); }
  }
  // The banner down the left post: a long strip of cloth with a crest, its foot lifting in the air.
  g.rect(8, 12, 5, 30, S.banner[1]); g.rect(8, 12, 1, 30, S.banner[3]); g.rect(12, 12, 1, 30, S.banner[0]);
  g.rect(9, 16, 3, 3, S.banner === CREAM ? LACQ[2] : CREAM[3]); for (let y = 22; y < 38; y += 4) g.rect(9, y, 3, 1, S.banner[0]);
  g.set(12, 42, S.banner[1]); g.set(13, 43, S.banner[0]);
  // The goods, behind and on the table.
  const top = H - 20;
  if (kind === 'prizes') {
    // A stepped shelf of joke prizes: a radish, ribbons, a box of confetti, a goldfish bowl, a daruma, a top.
    g.rect(18, top - 16, 34, 2, WOOD[3]); g.rect(18, top - 16, 34, 1, WOOD[4]); g.rect(18, top - 8, 34, 2, WOOD[3]); g.rect(18, top - 8, 34, 1, WOOD[4]);
    for (const x of [18, 50]) g.rect(x, top - 16, 2, 16, WOOD[1]);
    g.rect(22, top - 21, 3, 4, WHITE_L[3]); g.rect(22, top - 23, 3, 2, MOSS[1]); g.set(23, top - 24, MOSS[2]); g.set(23, top - 17, WHITE_L[1]);
    g.oval(32, top - 19, 3, 2, '#b8dcf0'); g.rect(30, top - 21, 5, 1, '#e8f4fc'); g.set(31, top - 19, '#f07830'); g.set(33, top - 18, '#f07830');
    g.oval(43, top - 19, 3, 3, LACQ[3]); g.rect(42, top - 20, 3, 2, WHITE_L[4]); g.set(42, top - 20, BLACK[1]); g.set(44, top - 20, BLACK[1]);
    for (let k = 0; k < 3; k++) { g.rect(21 + k * 4, top - 12, 1, 4, [PETAL[0], GOLD[2], GLAZE_BLUE[2]][k]); g.set(22 + k * 4, top - 12, [PETAL[1], GOLD[3], GLAZE_BLUE[3]][k]); }
    g.rect(35, top - 13, 6, 5, CREAM[2]); g.rect(35, top - 13, 6, 1, CREAM[3]); for (let k = 0; k < 6; k++) g.set(35 + k, top - 14, [LACQ[3], GOLD[3], GLAZE_BLUE[3], PETAL[1], MOSS[2], LACQ[4]][k]);
    g.oval(46, top - 11, 2, 2, GLAZE_BLUE[2]); g.set(46, top - 14, WOOD[1]); g.set(45, top - 12, GOLD[3]);
  } else if (kind === 'masks') {
    // A mask tree on the table: a pole with arms, masks on the pegs.
    g.rect(33, top - 18, 1, 18, WOOD[1]); g.rect(26, top - 15, 15, 1, WOOD[2]); g.rect(27, top - 8, 13, 1, WOOD[2]);
    const masks = [['#fffaf0', LACQ[3]], ['#f4d070', '#a03020'], ['#e8443c', '#2a1a1a'], ['#fffaf0', INDIGO[2]]];
    masks.forEach(([b, m], k) => foxMask(g, 22 + k * 7 + (k > 1 ? 2 : 0), top - 14 + (k % 2) * 7, b, m));
  } else if (kind === 'sweets') {
    // Candy apples standing in a block, puffed bags of cotton candy hung on the posts, a tray of sweets.
    for (let k = 0; k < 6; k++) { const x = 20 + k * 3; g.rect(x, top - 5, 1, 4, WOOD[4]); g.oval(x, top - 7, 1, 1, k % 2 ? '#e85a7a' : LACQ[3]); g.set(x - 1, top - 8, '#ffd0c0'); }
    g.rect(18, top - 2, 20, 2, WOOD[2]);
    for (const [x, c] of [[44, PETAL[2]], [50, '#b8dcf8'], [47, '#fff2a0']]) { g.oval(x, top - 12, 3, 4, c); g.set(x - 1, top - 14, WHITE_L[4]); g.rect(x, top - 17, 1, 2, BLACK[2]); g.rect(x - 1, top - 8, 3, 1, LACQ[2]); }
    for (let k = 0; k < 5; k++) { g.rect(40 + k * 3, top - 2, 2, 2, [PETAL[1], MOSS[2], WHITE_L[3], GOLD[2], PETAL[0]][k]); }
  } else {
    // The petal catch: a painted board (a basket, petals falling into it in paint) and real baskets on the table.
    g.rect(22, top - 20, 24, 16, CREAM[2]); g.rect(22, top - 20, 24, 1, CREAM[3]); g.rect(22, top - 5, 24, 1, CREAM[0]);
    g.rect(21, top - 20, 1, 16, WOOD[1]); g.rect(46, top - 20, 1, 16, WOOD[1]);
    g.oval(34, top - 9, 6, 2, WOOD[2]); g.rect(28, top - 10, 13, 1, WOOD[3]); for (let x = 29; x < 40; x += 2) g.set(x, top - 8, WOOD[1]);
    for (let k = 0; k < 9; k++) { const x = 25 + Math.floor(r(seed + k * 3) * 18); const y = top - 18 + Math.floor(r(seed + k * 5) * 8); g.rect(x, y, 2, 1, PETAL[k % 3]); g.set(x + 1, y + 1, PETAL[0]); }
    for (const x of [20, 30, 40]) { g.oval(x, top - 2, 3, 2, WOOD[3]); g.rect(x - 3, top - 3, 7, 1, WOOD[4]); g.set(x - 1, top - 2, PETAL[1]); g.set(x + 1, top - 3, PETAL[2]); }
  }
  // The table: black lacquer top, a cloth skirt with a crest, a little stool at the right end.
  g.rect(15, top, 38, 3, BLACK[1]); g.rect(15, top, 38, 1, BLACK[3]); g.rect(15, top + 2, 38, 1, BLACK[0]);
  for (let y = top + 3; y < H - 3; y++) for (let x = 16; x < 52; x++) g.set(x, y, (x - 16) % 9 === 0 ? S.cloth[0] : y === top + 3 ? S.cloth[3] : S.cloth[1]);
  for (let x = 16; x < 52; x += 2) g.set(x, H - 3, S.cloth[0]);
  g.rect(31, top + 6, 6, 6, S.cloth[2]); g.rect(32, top + 7, 4, 4, CREAM[3]); g.rect(33, top + 8, 2, 2, S.cloth[1]);
  g.rect(48, H - 10, 10, 2, WOOD[3]); g.rect(48, H - 10, 10, 1, WOOD[4]); for (const x of [49, 56]) g.rect(x, H - 8, 1, 6, WOOD[1]);
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights, W, H };
}

// --- (16 Dec 2026) A charcoal brazier on iron legs (1 wide; two frames: the coals breathing, a lick of flame). ---
function brazier(f = 0) {
  const g = new Grid(16, 26);
  g.line(4, 25, 6, 15, BLACK[1]); g.line(11, 25, 9, 15, BLACK[1]); g.line(8, 25, 8, 16, BLACK[2]);
  g.rect(2, 10, 12, 6, BLACK[1]); g.rect(2, 10, 12, 1, BLACK[3]); for (let x = 3; x < 14; x += 3) g.rect(x, 11, 1, 5, BLACK[0]);
  for (let x = 3; x < 13; x++) g.set(x, 10, (x + f) % 3 ? FIRE[1 + ((x + f) % 2)] : FIRE[3]);
  const flames = f ? [[5, 8], [8, 6], [11, 8]] : [[6, 7], [9, 8], [10, 6]];
  for (const [x, y] of flames) { g.rect(x, y, 1, 10 - y, FIRE[2]); g.set(x, y, FIRE[4]); g.set(x, 9, FIRE[3]); }
  g.set(7, 3 - f, 'rgba(255,255,255,0.4)'); g.set(9, 1 + f, 'rgba(255,255,255,0.3)');
  for (let k = 0; k < 3; k++) g.line(6 + k * 2, 9, 9 - k, 4, WOOD[3]);
  outlineLit(g);
  return done(g);
}

// --- The sprites ---
const Y = Object.fromEntries(Object.keys(RED_STALLS).map((k) => [k, redYatai(k)]));
const TOWER = chochinTower();
const PAGODA = pagoda();
const STAND = Object.fromEntries(Object.keys(STANDS).map((k) => [k, frameStand(k)]));
export const CHWK_PROP_SPRITES = {
  ...Object.fromEntries(Object.entries(Y).map(([k, v]) => [`chwk_yatai_${k}`, v.rows])),
  chwk_bonsai_a: bonsaiA(), chwk_bonsai_b: bonsaiB(), chwk_bonsai_c: bonsaiC(), chwk_bonsai_shelf: bonsaiShelf(),
  chwk_niwaki_a: niwakiA(), chwk_niwaki_b: niwakiB(),
  chwk_wall: wall(false), chwk_wall_gate: wall(true),
  chwk_chochin_tower: TOWER.rows,
  chwk_pagoda: PAGODA.rows,
  ...Object.fromEntries(Object.entries(STAND).map(([k, v]) => [`chwk_stand_${k}`, v.rows])),
  chwk_brazier: brazier(0),
};
// The brazier's coals breathing (animation `chwk_brazier`).
export const CHWK_BRAZIER_SPRITES = { f1: brazier(0), f2: brazier(1) };
export const CHWK_FOOTPRINTS = {
  ...Object.fromEntries(Object.keys(RED_STALLS).map((k) => [`chwk_yatai_${k}`, 3])),
  chwk_bonsai_a: 1, chwk_bonsai_b: 1, chwk_bonsai_c: 1, chwk_bonsai_shelf: 2, chwk_niwaki_a: 2, chwk_niwaki_b: 2,
  chwk_wall: 2, chwk_wall_gate: 2, chwk_chochin_tower: 2, chwk_pagoda: 4,
  ...Object.fromEntries(Object.keys(STANDS).map((k) => [`chwk_stand_${k}`, 4])),
  chwk_brazier: 1,
};

// --- What glows at night (the same shape as CHW_GLOWS in cherrywickProps.js). ---
const LANTERN_C = '255, 140, 80';
const WARM = '255, 170, 100';
const FIRE_C = '255, 120, 50';
function glowsFrom(lights, W, H) {
  const out = [];
  for (const l of lights) {
    const dx = l.x - W / 2; const dy = l.y - H;
    if (l.kind === 'lantern') out.push({ dx, dy, bloom: 9, strength: 0.8, flicker: 0.5, color: LANTERN_C });
    else if (l.kind === 'fire') out.push({ dx, dy, bloom: 12, strength: 0.7, flicker: 1, color: FIRE_C }, { dx, dy: -6, pool: 56, strength: 0.45, flicker: 0.8, color: FIRE_C });
    else out.push({ dx, dy, bloom: 8, strength: 0.5, flicker: 0.3, color: WARM });
  }
  if (lights.some((l) => l.kind === 'lantern')) out.push({ dy: -8, pool: Math.min(96, W + 30), strength: 0.3, flicker: 0.3, color: LANTERN_C });
  return out;
}
export const CHWK_GLOWS = {
  ...Object.fromEntries(Object.entries(Y).map(([k, v]) => [`chwk_yatai_${k}`, glowsFrom(v.lights, v.W, v.H).concat([{ dy: -16, pool: 66, strength: 0.34, flicker: 0.3, color: WARM }])])),
  chwk_chochin_tower: glowsFrom(TOWER.lights, TOWER.W, TOWER.H),
  // (16 Dec 2026) The pagoda by night: its eave lanterns and windows, and a soft light up its storeys so it never sinks
  // into the dark behind the garden wall.
  chwk_pagoda: glowsFrom(PAGODA.lights, PAGODA.W, PAGODA.H).concat([
    { dy: -62, pool: 64, strength: 0.42, flicker: 0.2, color: WARM },
    { dy: -30, pool: 72, strength: 0.4, flicker: 0.2, color: LANTERN_C },
  ]),
  ...Object.fromEntries(Object.entries(STAND).map(([k, v]) => [`chwk_stand_${k}`, glowsFrom(v.lights, v.W, v.H).concat([{ dy: -14, pool: 70, strength: 0.34, flicker: 0.3, color: WARM }])])),
  chwk_brazier: [{ dy: -16, bloom: 12, strength: 0.75, flicker: 1, color: FIRE_C }, { dy: -8, pool: 64, strength: 0.5, flicker: 0.8, color: FIRE_C }],
};

// =====================================================================================================================
// PAINTERS: the sky over the roofs, fireworks, and petal rain. They paint whole pixels on a canvas context (no
// smoothing), so the room builders can lay them behind or over a room's picture.
// =====================================================================================================================
function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const px = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const SKIES = {
  dusk: { bands: ['#33265c', '#4a2e6c', '#743a78', '#a84a7a', '#dc6c6e', '#f6a070', '#ffd09a'], far: '#7a3a6a', far2: '#58305e', dab: '#e88aa8', star: 0.0012, win: '#ffd070' },
  night: { bands: ['#0c0a24', '#121032', '#1a1642', '#241c50', '#30225a', '#3e2862', '#4e2e66'], far: '#1c1638', far2: '#140f2c', dab: '#5a3a66', star: 0.006, win: '#ffb860' },
  day: { bands: ['#58aaea', '#6ab8f0', '#80c6f4', '#9ad4f8', '#b6e2fa', '#d0eefc', '#e8f8fe'], far: '#9cc8a8', far2: '#86b89a', dab: '#f9c0d6', star: 0, win: null },
};
// The sky, W by H, its horizon on the bottom edge: bands of colour dithered into each other, stars, far hills with
// cherry on them, a line of far roofs and one far pagoda.
export function chwkPaintSky(ctx, W, H, mood = 'dusk', seed = 1) {
  const S = SKIES[mood];
  const n = S.bands.length;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = Math.min(n - 1.001, ((y / H) ** 1.15) * (n - 1) + (mood === 'day' ? 0 : Math.sin(x / 70 + seed) * 0.12));
    const i = Math.max(0, Math.floor(f)); const t = f - i;
    px(ctx, t * 16 > BAYER[y & 3][x & 3] + 0.5 ? S.bands[i + 1] : S.bands[i], x, y);
  }
  if (S.star) for (let y = 0; y < H * 0.75; y++) for (let x = 0; x < W; x++) {
    const h = hash(x, y, seed + 11);
    if (h < S.star) { px(ctx, h < S.star * 0.3 ? '#ffffff' : '#c8c0e8', x, y); if (h < S.star * 0.12) { px(ctx, '#8a84b8', x - 1, y); px(ctx, '#8a84b8', x + 1, y); px(ctx, '#8a84b8', x, y - 1); px(ctx, '#8a84b8', x, y + 1); } }
  }
  if (mood === 'day') {
    // A few flat-bottomed clouds.
    for (let k = 0; k < 5; k++) {
      const cx = Math.floor(hash(k, 1, seed) * W); const cy = Math.floor(H * (0.18 + hash(k, 2, seed) * 0.4)); const w = 22 + Math.floor(hash(k, 3, seed) * 26);
      for (let j = 0; j < 4; j++) { const bx = cx + (j - 1.5) * (w / 4); const rr = 4 + Math.floor(hash(k, 4 + j, seed) * 5); for (let dy = -rr; dy <= 0; dy++) { const hw = Math.round(Math.sqrt(rr * rr - dy * dy) * 1.5); px(ctx, dy < -rr + 2 ? '#ffffff' : '#f2f8fe', bx - hw, cy + dy, hw * 2, 1); } }
      px(ctx, '#cfe4f6', cx - w / 2 - 2, cy, w + 6, 1);
    }
  }
  // Far hills, with blossom on them.
  for (let x = 0; x < W; x++) {
    const hgt = Math.round(H * 0.16 + Math.sin(x / 47 + seed * 2) * H * 0.07 + Math.sin(x / 19 + seed) * H * 0.03);
    px(ctx, S.far, x, H - hgt, 1, hgt);
    for (let y = H - hgt; y < H; y++) if (hash(Math.floor(x / 2), Math.floor(y / 2), seed + 5) < 0.2) px(ctx, S.dab, x, y);
    px(ctx, S.dab, x, H - hgt - (hash(Math.floor(x / 3), 0, seed + 6) < 0.5 ? 1 : 0), 1, 1);
  }
  // A line of far roofs, lit windows.
  let x = 0; let k = 0;
  while (x < W) {
    const w = 14 + Math.floor(hash(k, 7, seed) * 16); const hgt = 5 + Math.floor(hash(k, 8, seed) * 7);
    for (let j = 0; j < 4; j++) px(ctx, S.far2, x + 3 - j, H - hgt - 4 + j, w - 6 + j * 2, 1);
    px(ctx, S.far2, x + 1, H - hgt, w - 2, hgt);
    if (S.win) for (let wx = x + 3; wx < x + w - 3; wx += 4) if (hash(wx, k, seed + 9) < 0.5) px(ctx, S.win, wx, H - hgt + 2, 2, 2);
    x += w + Math.floor(hash(k, 9, seed) * 10) - 2; k++;
  }
}
// A far pagoda's dark shape against the sky, its foot at (cx, yBase).
export function chwkPaintFarPagoda(ctx, cx, yBase, mood = 'dusk', tiers = 4) {
  const S = SKIES[mood];
  let y = yBase;
  for (let t = 0; t < tiers; t++) {
    const half = 9 - t * 1.5;
    px(ctx, S.far2, cx - half + 2, y - 5, half * 2 - 4, 5);
    if (S.win) px(ctx, S.win, cx - 1, y - 4, 2, 2);
    y -= 5;
    for (let j = 0; j < 3; j++) px(ctx, S.far2, cx - half - 2 + j * 2, y - j, (half + 2 - j * 2) * 2, 1);
    px(ctx, S.far2, cx - half - 3, y - 1, 1, 1); px(ctx, S.far2, cx + half + 2, y - 1, 1, 1);
    y -= 3;
  }
  px(ctx, S.far2, cx, y - 7, 1, 7); px(ctx, S.far2, cx - 1, y - 4, 3, 1); px(ctx, S.far2, cx - 1, y - 2, 3, 1);
}

export const CHWK_FIREWORK_COLOURS = {
  red: ['#c8283a', '#f0506a', '#ff9aa8', '#fff0f0'],
  gold: ['#c87a1c', '#f0b040', '#ffe08a', '#fffbe0'],
  pink: ['#c8508a', '#f080b4', '#ffb8d8', '#fff0f8'],
  green: ['#2a9a5a', '#5ad084', '#a8f0b8', '#f0fff0'],
  blue: ['#3a6ad0', '#6a9cf0', '#a8ccff', '#f0f8ff'],
  violet: ['#7a48c8', '#a878f0', '#d0b0ff', '#f8f0ff'],
  white: ['#b8b0c8', '#e0d8ec', '#ffffff', '#ffffff'],
};
// One firework at (cx, cy), radius R. kind: 'peony' (a full round burst, a second colour inside), 'willow' (gold
// trails that droop), 'ring' (a ring of sparks round a small core), 'puff' (a daytime smoke burst), 'trail' (a rocket
// still climbing: R is how far it has come). `glow`: lay a soft light under it (off for a day sky).
export function chwkPaintFirework(ctx, cx, cy, R, colour = 'red', kind = 'peony', seed = 1, glow = true) {
  const C = CHWK_FIREWORK_COLOURS[colour] ?? CHWK_FIREWORK_COLOURS.red;
  if (kind === 'trail') {
    for (let k = 0; k < R; k++) if (k % 3 !== 2 || k < 4) px(ctx, k < 3 ? C[3] : k < R * 0.5 ? C[2] : C[0], cx + Math.round(Math.sin(k / 5 + seed) * 1.2), cy + k);
    px(ctx, '#ffffff', cx - 1, cy, 3, 1); px(ctx, '#ffffff', cx, cy - 1, 1, 3);
    return;
  }
  if (kind === 'puff') {
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + seed; const d = R * (0.35 + hash(k, 1, seed) * 0.55);
      const bx = cx + Math.cos(a) * d; const by = cy + Math.sin(a) * d * 0.8; const rr = 2 + Math.floor(hash(k, 2, seed) * 3);
      for (let dy = -rr; dy <= rr; dy++) { const hw = Math.round(Math.sqrt(rr * rr - dy * dy)); px(ctx, dy < 0 ? C[3] : C[2], bx - hw, by + dy, hw * 2 + 1, 1); }
      px(ctx, C[1], bx - rr + 1, by + rr, rr * 2 - 1, 1);
    }
    for (let k = 0; k < 14; k++) { const a = hash(k, 3, seed) * 6.283; const d = R * (0.9 + hash(k, 4, seed) * 0.5); px(ctx, k % 2 ? C[1] : C[2], cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8); }
    return;
  }
  if (glow) {
    for (const [rr, a] of [[R * 1.2, 0.035], [R * 0.8, 0.045], [R * 0.4, 0.06]]) {
      ctx.fillStyle = C[1]; ctx.globalAlpha = a;
      for (let dy = -Math.ceil(rr); dy <= rr; dy++) { const hw = Math.round(Math.sqrt(Math.max(0, rr * rr - dy * dy))); ctx.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1); }
      ctx.globalAlpha = 1;
    }
  }
  const rays = kind === 'ring' ? 22 : Math.max(14, Math.round(R * 0.75));
  for (let i = 0; i < rays; i++) {
    const a = ((i + (hash(i, 5, seed) - 0.5) * 0.5) / rays) * Math.PI * 2;
    const len = R * (kind === 'willow' ? 0.8 + hash(i, 6, seed) * 0.3 : 0.9 + hash(i, 6, seed) * 0.14);
    const droop = kind === 'willow' ? 0.75 : 0.16;
    if (kind === 'ring') {
      const x = cx + Math.cos(a) * R; const y = cy + Math.sin(a) * R * 0.92;
      px(ctx, C[2], x, y, 2, 2); px(ctx, C[3], x, y); px(ctx, C[0], x - Math.cos(a) * 3, y - Math.sin(a) * 3);
      continue;
    }
    const steps = Math.ceil(len / 1.6);
    for (let s = Math.ceil(steps * 0.22); s <= steps; s++) {
      const t = s / steps;
      const x = cx + Math.cos(a) * len * t; const y = cy + Math.sin(a) * len * t * 0.94 + t * t * R * droop;
      if (hash(i, s, seed + 7) < (kind === 'willow' ? 0.18 + t * 0.3 : 0.06 + (t > 0.6 ? 0.22 : 0))) continue;
      px(ctx, t < 0.45 ? C[3] : t < 0.75 ? C[2] : C[1], x, y);
      if (R > 20 && kind === 'peony' && t > 0.5 && t < 0.9 && i % 2 === 0) px(ctx, C[1], x + 1, y);
    }
    const ex = cx + Math.cos(a) * len; const ey = cy + Math.sin(a) * len * 0.94 + R * droop;
    if (kind === 'willow') { px(ctx, C[2], ex, ey); px(ctx, C[0], ex, ey + 2); if (i % 3 === 0) px(ctx, C[0], ex, ey + 5); } else {
      px(ctx, C[3], ex, ey); px(ctx, C[2], ex + 1, ey); px(ctx, C[2], ex, ey + 1);
      if (i % 3 === 0) { px(ctx, C[2], ex - 1, ey); px(ctx, C[2], ex, ey - 1); px(ctx, '#ffffff', ex, ey); }
    }
  }
  // The heart of it.
  if (kind === 'peony') {
    const I = CHWK_FIREWORK_COLOURS[{ red: 'gold', gold: 'red', pink: 'white', green: 'gold', blue: 'white', violet: 'pink', white: 'pink' }[colour] ?? 'gold'];
    const n = Math.max(8, Math.round(R * 0.4));
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2; for (const t of [0.2, 0.32, 0.44]) px(ctx, t > 0.4 ? I[1] : I[2], cx + Math.cos(a) * R * t, cy + Math.sin(a) * R * t * 0.94); }
  }
  if (kind === 'ring') { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; px(ctx, C[2], cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.28); } }
  px(ctx, '#ffffff', cx - 1, cy, 3, 1); px(ctx, '#ffffff', cx, cy - 1, 1, 3);
}

// Petal rain over a W by H picture: small petals everywhere, drifting down to the left in loose gusts, a few big ones
// close to the eye. `amount` 1 is a steady fall; `night`: dimmer, so the lanterns stay the brightest things.
export function chwkPaintPetalRain(ctx, W, H, seed = 1, amount = 1, night = false) {
  const P = night ? ['#c88aa8', '#dca0bc', '#b0789a', '#f0c0d4'] : ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
  const EDGE = night ? '#8a5a7c' : '#d8709a';
  const count = Math.round((W * H) / 900 * amount);
  for (let k = 0; k < count; k++) {
    // Loose diagonal gusts: petals gather along slanting bands.
    const band = hash(k, 1, seed);
    let x = Math.floor(hash(k, 2, seed) * (W + 40)) - 20;
    let y = Math.floor(hash(k, 3, seed) * H);
    if (band < 0.45) { const g = Math.floor(hash(k, 4, seed) * 6); const gx = hash(g, 5, seed) * W * 1.3; x = Math.floor(gx - y * 0.55 + (hash(k, 6, seed) - 0.5) * 46); }
    const c = P[k % 4];
    const size = hash(k, 7, seed);
    if (size < 0.5) px(ctx, c, x, y);
    else if (size < 0.8) { px(ctx, c, x, y, 2, 1); if (k % 2) px(ctx, P[(k + 1) % 4], x + 1, y + 1); }
    else if (size < 0.95) { px(ctx, c, x, y, 2, 2); px(ctx, P[2], x, y); px(ctx, EDGE, x + 1, y + 1); }
    else { px(ctx, c, x, y, 3, 2); px(ctx, c, x + 1, y + 2, 2, 1); px(ctx, P[2], x, y, 2, 1); px(ctx, EDGE, x + 2, y + 2); px(ctx, EDGE, x + 3, y + 1); }
  }
}
