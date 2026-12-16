// CHERRYWICK PROPS, PART F (draft, 16 Dec 2026): THE PARADE. The festival floats (dashi), their marchers and the
// storehouse yard they come out of (fn_14 the storehouse yard, fn_15 the parade street, fn_16 the turn at the bridge,
// fn_17 the castle approach). Drawn like cherrywickProps.js (ashProps.js's Grid, 16 pixels to a tile, standing on the
// bottom edge, centred over the footprint). Own colour characters U+8640 to U+87FF (CHWF_PALETTE, merged into
// PROP_PALETTE in props.js; U+8600-862B is seaStair.js's). Every id starts `chwf_`; the number after a name is its
// footprint in tiles. Registered in props.js (CHWF_PROP_SPRITES, CHWF_FOOTPRINTS) and lamplight.js (CHWF_GLOWS).
// All floats face and travel LEFT (west): the front is on the left.
//
// THE FLOATS (each the same pixel size and anchor as the old parade floats, so the parade's pixel spots still fit)
//   chwf_float_carp (7; 112 x 60; animation, 4 frames): a great paper lantern carp in red and white (lit from inside,
//     inked like a festival lantern) riding a black-lacquered float on big solid wheels, a red curtain with a gold
//     fringe round the platform and little lanterns under the deck. A torn panel in the middle of its side shows the
//     bamboo ribs like a ladder (centre x 56, 30 up). On the third frame the eye winks.
//     chwf_float_carp_sheet (7) under its cotton cover; chwf_float_carp_stuck (7; animation, 4 frames) the tail
//     yanked up and back to the top right corner (x 111, 58 up), the body rocking a pixel; chwf_float_carp_hand (7;
//     animation, 2 frames) at rest, a small hand waving out of its mouth.
//   chwf_float_ship (5; 80 x 72; animation, 4 frames): the ship float (a funaboko): a black-lacquered hull with a red
//     band and gold trim, a gilded bird's head at the prow, a little roofed pavilion with red posts and lanterns, a tall
//     pole with a gold tip, a wave-painted curtain, the miller asleep at the stern. chwf_float_ship_sheet (5).
//   chwf_float_taiko (3; 48 x 84; animation, 4 frames): the tower of drums (a taiko float): a curved, carved roof with a
//     gold ridge and lanterns at its corners on four black posts, a great drum facing you, two small drums on the red
//     rail, the drummer in a fox mask and headband swinging his sticks. chwf_float_taiko_sheet (3).
// MARCHERS
//   chwf_drummer (1; animation, 4 frames): a marcher in an indigo festival coat and headband, a fox mask, a small drum
//     on a strap. chwf_ox (2; animation, 2 frames): a black ox in a red-and-gold harness with big tassels, a red saddle
//     cloth, a garland of paper flowers.
// THE YARD AND THE STREET
//   chwf_kura_4, chwf_kura_5 (decor buildings on the wall row, 6 tiles tall): white plaster storehouses, black tile
//     roofs, the grey lattice tiles along the foot, small iron-shuttered windows, a crest. chwf_kura_low_4,
//     chwf_kura_low_5: one-storey ones (4.5 tiles tall), for under a low skyline. chwf_kura_open_6: the big
//     storehouse with its thick plaster doors swung open and the work lamp burning inside (a glow by night).
//   chwf_crowd_rope (3) a red-and-white rope on bamboo posts, paper zigzags hung along it (low, solid).
//   chwf_quay_pole (1; 16 x 64) a tall bamboo pole, the streamer line tied near its top (running off to the right at
//     7 down), a lit lantern on a hook arm, a straw rope coil at its foot.
//   chwf_tow_rope / chwf_tow_rope_taut (2, flat) a thick straw rope with a red-and-white tassel, slack or pulled.
//   chwf_sheet_heap (2) the floats' covers in a heap: unbleached cotton, indigo borders.
//   chwf_spare_wheel (1) a float's solid wheel leaning on a lacquered box.
//   chwf_sunk_wheel, _dig, _dug (1) a float wheel sunk in soft ground, half dug, free (Bramble digs: `dig: 'mound'`).
//   chwf_crates (2) boxes of spare paper, paste pots and bundled laths.
//   chwf_poster (1) a board on a post with the Society's poster (a paper umbrella on one leg).

import { Grid, roll } from './ashProps.js';
import { C7F_KIT } from './ch7Folk.js';

const { figure, BASE } = C7F_KIT;

// --- Own colour characters ---
export const CHWF_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x8640;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x87ff) throw new Error(`cherrywickPropsF.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWF_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours (the town's own, as cherrywickProps.js and cherrywickConcept.js) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const TIMBER = ['#22160f', '#33221a', '#4a3226', '#664634', '#86604a'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const LACQ = ['#5c1410', '#8e1f18', '#b83224', '#d84a30', '#f07850'];
const BLACK = ['#1c1216', '#2e2026', '#4a3840', '#6e5a62'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const INDIGO = ['#1a2246', '#26346a', '#3a4e8c', '#5a72b0', '#8ea2d0'];
const CH = {
  red: ['#5e1216', '#a8242a', '#d8443c', '#f07a5a', '#ffb890'],
  white: ['#a89c86', '#d8ccb0', '#f0e6cc', '#fff8e6', '#ffffff'],
};
const ROOF = { trough: '#2e2e36', conv: '#45464f', hi: '#62646e', end: '#80828c', course: '#26262c', ridge: '#202026', ridgeHi: '#5a5c66', edge: '#18181c' };
const PETAL = ['#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const BAMBOO = ['#5a6a26', '#7e8e34', '#a4b04a', '#c8d070', '#e4e6a0'];
const STRAW = ['#6e5a2e', '#9a7e40', '#c0a258', '#dcc27a', '#eedc9e'];
const IRON = ['#1e1e24', '#34343c', '#50505a', '#7a7a86'];
const MUD = ['#3a2a1e', '#56402c', '#6e563c', '#8a6e4e'];
const SKIN = ['#a8643a', '#c8844e', '#e0a46a'];
// The carp's lantern paper: warm white, lit from inside; its red; its ink.
const KOI_W = ['#c8b498', '#ecdcc0', '#fff2da', '#fffaf0'];
const KOI_R = ['#7a1612', '#b8281e', '#e04630', '#f87a4e'];
const KOI_G = ['#a8641a', '#e0962a', '#f8c04a', '#ffe08a'];
const INK = '#1c1014';
const COTTON = ['#6a6670', '#928c88', '#b6aea2', '#d2cabc', '#e8e2d4'];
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
function petalsOn(g, x0, x1, y0, y1, seed, rate = 0.02) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!g.get(x, y) || r(seed + x * 13 + y * 7) > rate) continue;
    g.set(x, y, PETAL[Math.floor(r(seed + x + y * 3) * 3)]);
  }
}

// A paper lantern (chochin) hung on a cord from (cx, y).
function chochin(g, cx, y, col = 'red', { h = 7, w = 5, cord = 1 } = {}) {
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
  if (col === 'white') g.rect(cx - 1, mid - 1, 3, 2, CH.red[2]); else g.rect(cx, mid - 2, 1, 3, c[4]);
  g.rect(cx - 1, top + h + 1, 3, 1, TIMBER[0]);
  return { x: cx, y: mid };
}
// A tiny lantern (3 wide) for under a float's deck.
function miniLantern(g, cx, y, col = 'red') {
  const c = CH[col];
  g.set(cx, y, TIMBER[0]);
  g.rect(cx - 1, y + 1, 3, 1, BLACK[0]);
  g.rect(cx - 1, y + 2, 3, 3, c[2]); g.set(cx - 1, y + 2, c[3]); g.set(cx + 1, y + 4, c[1]);
  g.set(cx, y + 3, col === 'white' ? CH.red[2] : c[4]);
  g.rect(cx - 1, y + 5, 3, 1, BLACK[0]);
  return { x: cx, y: y + 3 };
}

// A float's solid wooden wheel seen from the side: iron tyre, plank face, a brass hub; `spin` turns the bolts.
function bigWheel(g, cx, cy, rr, spin = 0) {
  g.oval(cx, cy, rr, rr, IRON[1]);
  g.oval(cx, cy, rr - 1, rr - 1, WOOD[2]);
  for (let y = -rr + 1; y <= rr - 1; y++) for (let x = -rr + 1; x <= rr - 1; x++) {
    if (x * x + y * y > (rr - 1.2) ** 2) continue;
    if ((x + cx) % 3 === 0) g.set(cx + x, cy + y, WOOD[1]);
    if (x < -1 && y < -1 && x * x + y * y > (rr - 2.5) ** 2) g.set(cx + x, cy + y, WOOD[3]);
  }
  g.set(cx - rr + 1, cy - 1, IRON[3]); g.set(cx - 1, cy - rr + 1, IRON[3]);
  // Bolts round the hub, turning.
  for (let k = 0; k < 4; k++) { const a = spin + (k * Math.PI) / 2; g.set(cx + Math.cos(a) * (rr - 3), cy + Math.sin(a) * (rr - 3), IRON[2]); }
  g.rect(cx - 1, cy - 1, 3, 3, GOLD[1]); g.set(cx - 1, cy - 1, GOLD[3]); g.set(cx, cy, GOLD[0]);
}

// A float's platform: the black-lacquered deck beam with gold fittings, a red curtain (or `curtain` colours) with a
// gold fringe hanging under it, little lanterns, the wheels in front. Returns the lanterns' spots.
function dashiBase(g, x0, x1, deckY, wheelY, wheelR, wheels, f, { curtain = 'red', lanterns = [], crest = null } = {}) {
  const lights = [];
  const curtBot = wheelY - 1;
  // The curtain, in soft swags.
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    const sw = Math.round(1.2 * Math.sin(((x - x0) / 12) * Math.PI));
    for (let y = deckY + 4; y <= curtBot + Math.abs(sw); y++) {
      let c;
      if (curtain === 'waves') {
        // Indigo painted with white wave scales.
        const row = Math.floor((y - deckY) / 3);
        const cx = ((x + (row % 2) * 3) % 6) - 3;
        const cy = (y - deckY) % 3;
        c = cy === 0 && Math.abs(cx) <= 2 ? INDIGO[4] : cy === 1 && Math.abs(cx) === 2 ? INDIGO[3] : INDIGO[1 + ((x + y) % 7 === 0 ? 1 : 0)];
      } else {
        const fold = (x - x0) % 6;
        c = fold === 0 ? LACQ[1] : fold === 3 ? LACQ[3] : LACQ[2];
      }
      g.set(x, y, c);
    }
    // The gold fringe along the hem.
    const hem = curtBot + Math.abs(sw) + 1;
    g.set(x, hem, x % 2 ? GOLD[2] : GOLD[1]);
    if (x % 3 === 0) g.set(x, hem + 1, GOLD[1]);
  }
  if (crest) {
    // A white crest disc with a red comma (tomoe) in it.
    const [kx, ky] = crest;
    g.oval(kx, ky, 3, 3, CH.white[3]); g.oval(kx, ky, 2, 2, CH.white[2]);
    g.rect(kx - 1, ky - 1, 2, 2, LACQ[2]); g.set(kx + 1, ky + 1, LACQ[2]); g.set(kx, ky + 1, LACQ[1]);
  }
  // The deck beam.
  g.rect(x0, deckY, x1 - x0 + 1, 4, BLACK[1]);
  g.rect(x0, deckY, x1 - x0 + 1, 1, BLACK[3]);
  g.rect(x0, deckY + 3, x1 - x0 + 1, 1, BLACK[0]);
  for (let x = x0 + 1; x < x1; x++) if ((x - x0) % 9 === 4) { g.set(x, deckY + 1, BLACK[2]); }
  // Gold corner fittings and studs.
  for (const ex of [x0, x1 - 3]) { g.rect(ex, deckY, 4, 4, GOLD[1]); g.rect(ex, deckY, 4, 1, GOLD[3]); g.set(ex + 1, deckY + 2, GOLD[0]); }
  for (let x = x0 + 8; x < x1 - 6; x += 8) { g.set(x, deckY + 2, GOLD[2]); g.set(x, deckY + 1, GOLD[3]); }
  for (const [lx, col] of lanterns) lights.push(miniLantern(g, lx, deckY + 4, col));
  for (const wx of wheels) bigWheel(g, wx, wheelY, wheelR, f * 0.4);
  return lights;
}

// A cotton float cover: broad soft folds, lit over the top, an indigo band along the hem.
function coverShade(x, y, yTop, yBot, xl, xr, phase, prev) {
  const k = Math.max(0, Math.min(1, (y - yTop) / Math.max(1, yBot - yTop)));
  const f = Math.sin(phase);
  let v = 0.62 - 0.4 * k + 0.34 * f * (0.2 + 0.8 * k);
  const side = Math.min(x - xl, xr - x);
  if (side < 5) v -= (5 - side) * 0.07;
  if (y - yTop < 2) v += 0.25;
  const band = yBot - y >= 3 && yBot - y <= 6;
  const pal = band ? INDIGO : COTTON;
  if (k > 0.3 && Math.sin(prev) > 0 && f <= 0) return pal[0];
  return band ? (v > 0.45 ? INDIGO[2] : v > 0.15 ? INDIGO[1] : INDIGO[0]) : v > 0.74 ? COTTON[4] : v > 0.5 ? COTTON[3] : v > 0.27 ? COTTON[2] : v > 0.05 ? COTTON[1] : COTTON[0];
}
const hemLift = (phase) => Math.round(1.5 + 1.5 * Math.cos(phase));
function coverRows(g, y0, y1, edge, seed = 0) {
  const [cl, cr] = edge(y0);
  const cx = (cl + cr) / 2;
  const phaseAt = (x, y) => ((x - cx) / (y - y0 + 12)) * 10 + seed * 1.7 + 0.4 * Math.sin(y * 0.07 + seed);
  for (let y = y0; y <= y1; y++) {
    const [xl, xr] = edge(y);
    for (let x = Math.round(xl); x <= Math.round(xr); x++) {
      const ph = phaseAt(x, y);
      if (y > y1 - hemLift(ph)) continue;
      g.set(x, y, coverShade(x, y, y0, y1, xl, xr, ph, phaseAt(x - 1, y)));
    }
  }
}
function coverCols(g, x0, x1, span, seed = 0) {
  const phaseAt = (x, y, t, b) => x * 0.19 + 1.1 * Math.sin(x * 0.041 + seed) + ((y - t) / Math.max(1, b - t)) * 0.7 + seed;
  for (let x = x0; x <= x1; x++) {
    const [t, b] = span(x);
    for (let y = Math.round(t); y <= Math.round(b); y++) {
      const ph = phaseAt(x, y, t, b);
      if (y > b - hemLift(ph)) continue;
      g.set(x, y, coverShade(x, y, t, b, x0, x1, ph, phaseAt(x - 1, y, t, b)));
    }
  }
}

// =====================================================================
// THE LANTERN CARP (112 x 60, faces left; same shape and spots as last year's paper fish)
// =====================================================================
export const CARP_LADDER = { x: 56, up: 30 };
export const CARP_MOUTH = { x: 8, up: 26 };
export const CARP_TAIL_TIP_STUCK = { x: 111, up: 58 };
const X0 = 8; const XM = 42; const X1 = 102;
const cyAt = (x) => 27 - 0.05 * (x - X0);
function halfAt(x) {
  if (x < X0 || x > X1) return 0;
  if (x <= XM) { const d = (XM - x) / (XM - X0); return 20 * Math.pow(Math.max(0, 1 - d ** 3), 1 / 3); }
  const d = (x - XM) / (X1 - XM);
  return 5 + 15 * Math.pow(Math.max(0, 1 - d ** 1.8), 1 / 1.8);
}
// Red patches on the white (a red-and-white carp), in broad soft shapes.
function smooth(x, y, scale, salt) {
  const fx = x / scale; const fy = y / scale;
  const ix = Math.floor(fx); const iy = Math.floor(fy);
  const ux = fx - ix; const uy = fy - iy;
  const s = (t) => t * t * (3 - 2 * t);
  const n = (a, b) => r(a * 57 + b * 131 + salt);
  const top = n(ix, iy) + (n(ix + 1, iy) - n(ix, iy)) * s(ux);
  const bot = n(ix, iy + 1) + (n(ix + 1, iy + 1) - n(ix, iy + 1)) * s(ux);
  return top + (bot - top) * s(uy);
}
function koiColour(x, y, top, bot) {
  const v = (y - top) / Math.max(1, bot - top);
  const red = smooth(x, y * 1.4, 11, 7) + (0.5 - v) * 0.7 > 0.62 && v < 0.8;
  const pal = red ? KOI_R : KOI_W;
  // Scales: rows of shallow U-shaped rims, each scale lit above its rim.
  const row = Math.floor(y / 4);
  const off = (row % 2) * 2.5;
  const fx = Math.floor(x + off) % 5;
  const fy = y % 4;
  const rim = [1, 2, 3, 2, 1][fx];
  // Soft scale rims only (the paper is lit from inside, so the scales are painted lines, not lumps).
  let tone = fy === rim ? 1 : 2;
  // The glow from inside: brightest through the middle of the body, deeper towards back and belly.
  if (v > 0.3 && v < 0.62 && tone === 2 && !red) tone = 3;
  if (v < 0.1 || v > 0.9) tone = 1;
  return pal[tone];
}

function carpTail(g, s, stuck) {
  const base = [99, 24];
  const pts = stuck
    ? [[98, 20], [101, 13], [105, 6], [111, 0], [111, 4], [108, 10], [106, 16], [103, 24], [100, 28], [98, 27]]
    : [[98, 20], [99, 12], [102, 5], [106 + s, 1], [109 + s, 5], [111, 12], [109, 19], [104, 25], [100, 29], [98, 27]];
  g.poly(pts, KOI_R[2]);
  // Ink rays from the root, the paper between them lit, a white edge.
  for (const [x, y] of pts.slice(2, 8)) g.line(base[0], base[1], x, y, KOI_R[0]);
  for (let i = 2; i < 7; i++) g.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], KOI_W[2]);
  g.line(99, 20, 100, 28, INK);
}

function carpBody(g, bx, s) {
  const put = (x, y, c) => g.set(x + bx, y, c);
  for (let x = X0; x <= X1; x++) {
    const h = halfAt(x);
    const cy = cyAt(x);
    const top = Math.round(cy - h);
    const bot = Math.round(cy + h);
    for (let y = top; y <= bot; y++) put(x, y, koiColour(x, y, top, bot));
    if (h > 3) { put(x, bot, KOI_W[0]); put(x, top, KOI_R[1]); }
  }
  // The gill: an inked arc behind the head, gold just inside it.
  for (let y = 12; y <= 42; y++) { const d = (y - 27) / 15; const gx = Math.round(30 - 5 * d * d); put(gx, y, INK); put(gx - 1, y, KOI_G[2]); }
  // The dorsal fin along the back (sways): red with ink rays, a white edge.
  for (let x = 46; x <= 80; x++) {
    const a = (x - 46) / 34;
    const y0 = Math.round(cyAt(x) - halfAt(x));
    const hh = Math.round(8 * Math.pow(Math.sin(Math.PI * a), 0.8) + s * Math.sin(Math.PI * a));
    for (let y = y0 - hh; y < y0; y++) put(x, y, x % 4 === 0 ? INK : y === y0 - hh ? KOI_W[2] : KOI_R[y > y0 - 3 ? 1 : 2]);
  }
  // The belly fin and the pectoral fin by the gill: white paper, red tips, ink rays.
  for (let x = 58; x <= 70; x++) {
    const a = (x - 58) / 12; const y0 = Math.round(cyAt(x) + halfAt(x));
    const end = y0 + Math.round(4 * Math.sin(Math.PI * a)) + (s > 0 ? 1 : 0);
    for (let y = y0; y <= end; y++) put(x, y, x % 3 === 0 ? INK : y >= end - 1 ? KOI_R[2] : KOI_W[2]);
  }
  g.poly([[31 + bx, 33], [35 + bx, 33], [42 + bx + s, 43], [34 + bx + s, 44]], KOI_W[2]);
  g.line(32 + bx, 34, 38 + bx + s, 43, INK); g.line(34 + bx, 34, 41 + bx + s, 43, KOI_R[2]);
  g.line(35 + bx + s, 43, 41 + bx + s, 43, KOI_R[2]);
  // Bold ink along the back and the belly (the lantern's frame showing through).
  for (let x = X0 + 4; x <= X1 - 2; x += 1) {
    const h = halfAt(x);
    if (h < 4) continue;
    if (x > 46 && x < 81) continue;
    put(x, Math.round(cyAt(x) - h), INK);
  }
}

function carpFace(g, bx, wink, hand, f) {
  const put = (x, y, c) => g.set(x + bx, y, c);
  const ex = 17; const ey = 22;
  // The great painted eye: an ink ring, gold, a black pupil, a white shine.
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d > 5.6) continue;
    put(ex + x, ey + y, d > 4.6 ? INK : d > 3.4 ? KOI_W[3] : d > 2.2 ? KOI_G[2] : INK);
  }
  if (wink) {
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 20) put(ex + x, ey + y, KOI_W[2]);
    for (let x = -4; x <= 4; x++) put(ex + x, ey + 1 - Math.round(1.5 * Math.cos((x / 4) * 1.2)), INK);
    put(ex - 5, ey - 1, INK); put(ex + 5, ey - 1, INK);
  } else { put(ex - 1, ey - 1, '#ffffff'); put(ex, ey - 1, '#ffffff'); put(ex + 1, ey + 1, KOI_G[3]); }
  // The brow: a fierce inked sweep, red above it.
  for (let x = -6; x <= 7; x++) { const yy = ey - 7 + Math.round(Math.abs(x - 1) * 0.35) - (x > 3 ? 1 : 0); put(ex + x, yy, INK); put(ex + x, yy - 1, KOI_R[2]); }
  // A gold blush on the cheek.
  for (const [cx2, cy2] of [[20, 30], [21, 31], [22, 30], [23, 31], [19, 31]]) put(cx2, cy2, KOI_G[2]);
  // The mouth: lips, red, a dark gap, gold barbels each side.
  const open = hand ? 4 : 1;
  for (let x = X0; x <= X0 + 7; x++) {
    put(x, 31, KOI_R[1]); put(x, 32, KOI_R[2]);
    for (let k = 0; k < open; k++) put(x, 33 + k, x === X0 ? INK : '#3a1410');
    put(x, 33 + open, KOI_R[2]); put(x, 34 + open, KOI_R[0]);
  }
  put(X0 + 8, 31, INK); put(X0 + 8, 34 + open, INK);
  if (!hand) {
    g.line(X0 + bx + 1, 31, 2, 28, KOI_G[1]); g.line(X0 + bx + 1, 36, 2, 39, KOI_G[1]);
    g.set(2, 27, KOI_G[3]); g.set(2, 40, KOI_G[3]);
  } else {
    // The small hand, out of the mouth on a thin indigo sleeve, waving.
    const w = f % 2;
    g.rect(8, 33, 6, 2, INDIGO[2]); g.rect(8, 33, 6, 1, INDIGO[3]);
    const hx = 4; const hy = 31 - w;
    g.rect(hx, hy + 1, 4, 3, SKIN[2]); g.rect(hx, hy + 3, 4, 1, SKIN[1]);
    if (w) { g.set(hx, hy, SKIN[2]); g.set(hx + 1, hy - 1, SKIN[2]); g.set(hx + 2, hy - 1, SKIN[2]); g.set(hx + 3, hy, SKIN[2]); }
    else { g.set(hx - 1, hy + 1, SKIN[2]); g.set(hx - 2, hy, SKIN[2]); g.set(hx + 1, hy, SKIN[2]); g.set(hx + 3, hy, SKIN[2]); g.set(hx + 4, hy + 1, SKIN[2]); }
    g.set(hx - 1, hy + 2, SKIN[0]);
  }
}

// The torn panel in the middle of the side: bamboo ribs like a ladder, torn paper curling at its edges, the lamp's
// glow inside.
function carpPanel(g, bx) {
  const put = (x, y, c) => g.set(x + bx, y, c);
  for (let y = 15; y <= 42; y++) {
    const xl = 47 + (r(y * 3) < 0.4 ? 1 : 0) + (y < 19 ? 19 - y : 0);
    const xr = 65 - (r(y * 5 + 1) < 0.4 ? 1 : 0) - (y > 38 ? y - 38 : 0);
    for (let x = xl; x <= xr; x++) put(x, y, x === xl || x === xr ? KOI_W[1] : y > 34 ? '#5a2e18' : '#3a1e14');
    put(xl - 1, y, INK);
  }
  // The lamp inside, low down: a warm glow on the floor of the fish.
  for (let x = 53; x <= 59; x++) { put(x, 40, '#a85a24'); put(x, 41, '#e08a3a'); }
  put(56, 39, '#f8c870');
  for (let y = 16; y <= 42; y++) { put(50, y, BAMBOO[3]); put(51, y, BAMBOO[1]); put(61, y, BAMBOO[3]); put(62, y, BAMBOO[1]); }
  for (let y = 19; y <= 41; y += 4) for (let x = 52; x <= 60; x++) { put(x, y, BAMBOO[4]); put(x, y + 1, BAMBOO[1]); }
  for (let y = 16; y <= 38; y++) put(56, y, '#4a2a1a');
  const flap = (fx, fy, dir) => { for (let k = 0; k < 4; k++) { put(fx + dir * k, fy + k, KOI_W[2]); put(fx + dir * (k + 1), fy + k, KOI_W[1]); } put(fx + dir * 4, fy + 4, KOI_W[0]); };
  flap(46, 22, -1); flap(46, 33, -1); flap(66, 26, 1); flap(55, 14, 0);
}

function carpFloat(f = 0, kind = 'fish') {
  const s = [0, 1, 0, -1][f % 4];
  const stuck = kind === 'stuck';
  const bx = stuck ? [-1, 0, 1, 0][f % 4] - 1 : 0;
  const g = new Grid(112, 60);
  const lights = dashiBase(g, 5, 105, 46, 53, 6, [19, 45, 70, 95], f, { lanterns: [[32, 'red'], [58, 'white'], [83, 'red']] });
  carpTail(g, s, stuck);
  carpBody(g, bx, s);
  carpFace(g, bx, kind === 'fish' && f % 4 === 2, kind === 'hand', f);
  carpPanel(g, bx);
  // The bamboo props that hold the carp up off the deck.
  for (const px of [26, 78]) { g.rect(px + bx, 45, 2, 2, BAMBOO[2]); g.set(px + bx, 45, BAMBOO[4]); }
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights, W: 112, H: 60 };
}

function carpSheet() {
  const g = new Grid(112, 60);
  carpTail(g, 0, false);
  dashiBase(g, 5, 105, 46, 53, 6, [19, 45, 70, 95], 0, {});
  coverCols(g, 6, 99, (x) => {
    const h = halfAt(Math.max(X0 + 2, Math.min(X1, x))) + 3;
    const lump = 4 * Math.sin(x * 0.17 + 1) + 2.4 * Math.sin(x * 0.43) + (x > 44 && x < 82 ? 3 : 0);
    return [cyAt(x) - h - lump * (h > 8 ? 1 : 0.4), 48];
  }, 3);
  // A straw cord round the tail's root, the cover pinched there.
  g.rect(98, 22, 2, 9, STRAW[2]); g.set(98, 24, STRAW[0]); g.set(99, 27, STRAW[0]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// =====================================================================
// THE SHIP FLOAT (80 x 72)
// =====================================================================
// A pavilion roof: curved, black tiles, a gold ridge, upturned ends, from x0 to x1 with its eave at yE.
function curvedRoof(g, x0, x1, yTop, yE, { gable = true } = {}) {
  const w = x1 - x0;
  for (let y = yTop; y <= yE; y++) {
    const k = (y - yTop) / Math.max(1, yE - yTop);
    const ins = Math.round((1 - k) * w * 0.18);
    for (let x = x0 + ins; x <= x1 - ins; x++) {
      const kk = (x - x0) % 3;
      let c = kk === 0 ? ROOF.trough : kk === 1 ? ROOF.hi : ROOF.conv;
      if (y === yE) c = kk === 1 ? ROOF.end : ROOF.course;
      g.set(x, y, c);
    }
  }
  // Upturned eave tips.
  g.rect(x0 - 2, yE - 2, 3, 2, ROOF.conv); g.set(x0 - 3, yE - 3, ROOF.hi); g.set(x0 - 2, yE - 3, ROOF.edge);
  g.rect(x1, yE - 2, 3, 2, ROOF.conv); g.set(x1 + 3, yE - 3, ROOF.hi); g.set(x1 + 2, yE - 3, ROOF.edge);
  // The ridge, gold-capped, and its end ornaments.
  const a = x0 + Math.round(w * 0.18); const b = x1 - Math.round(w * 0.18);
  g.rect(a, yTop - 2, b - a + 1, 2, ROOF.ridge); g.rect(a, yTop - 2, b - a + 1, 1, GOLD[2]);
  g.rect(a - 1, yTop - 4, 2, 4, GOLD[1]); g.set(a - 1, yTop - 4, GOLD[3]);
  g.rect(b, yTop - 4, 2, 4, GOLD[1]); g.set(b + 1, yTop - 4, GOLD[3]);
  // The carved gable: a gold-edged bargeboard arch over the middle.
  if (gable) {
    const cx = Math.round((x0 + x1) / 2);
    for (let x = -7; x <= 7; x++) { const yy = yE - 1 - Math.round(3 * Math.cos((x / 7) * (Math.PI / 2))); g.set(cx + x, yy, GOLD[2]); g.set(cx + x, yy + 1, GOLD[0]); }
    g.rect(cx - 1, yE - 5, 3, 2, GOLD[3]);
  }
  g.rect(x0, yE + 1, w + 1, 1, 'rgba(20, 12, 10, 0.55)');
}

function shipFloat(f = 0, sheet = false) {
  const g = new Grid(80, 72);
  const lights = [];
  // The platform: wave-painted curtain, deck, three wheels.
  lights.push(...dashiBase(g, 3, 76, 53, 65, 6, [15, 40, 65], f, { curtain: 'waves', lanterns: [[28, 'red'], [52, 'red']] }));
  if (!sheet) {
    // The pole behind the pavilion: lacquered, gold bands, a gold blade tip, a white streamer with a red crest.
    g.thick(31, 4, 31, 30, 2, BLACK[2]); g.line(30, 4, 30, 30, BLACK[3]);
    for (const y of [12, 20]) g.rect(30, y, 3, 1, GOLD[2]);
    g.poly([[31, 0], [33, 3], [31, 5], [29, 3]], GOLD[2]); g.set(31, 1, GOLD[3]); g.set(31, 4, GOLD[0]);
    const pf = [0, 1, 0, -1][f % 4];
    for (let x = 33; x <= 44; x++) {
      const yy = 6 + Math.round(Math.sin((x - 33) * 0.5 + f * 1.57) * 0.8) + Math.round((x - 33) * 0.15);
      g.rect(x, yy, 1, 3, x > 41 ? CH.white[2] : CH.white[3]);
      if (x === 37) g.rect(x, yy + 1, 2, 1, LACQ[2]);
    }
    g.set(45, 8 + pf, CH.white[1]);
    // The pavilion: two red posts on the deck, a black floor rail, the curved roof, lanterns from its eaves.
    for (const px of [20, 42]) { g.rect(px, 19, 2, 13, LACQ[2]); g.set(px, 19, LACQ[4]); g.rect(px, 20, 1, 11, LACQ[3]); }
    // Inside it, behind the posts: a hanging blind of bamboo, a gold-paper screen.
    g.rect(22, 19, 20, 4, '#c8a868'); for (let y = 19; y < 23; y += 2) g.rect(22, y, 20, 1, '#a88848');
    g.rect(22, 23, 20, 8, GOLD[1]); for (let x = 22; x < 42; x += 5) g.rect(x, 23, 1, 8, GOLD[0]);
    g.rect(24, 25, 4, 3, PETAL[1]); g.rect(35, 26, 3, 2, PETAL[2]); g.set(29, 27, '#6a8a44'); g.set(30, 26, '#6a8a44');
    curvedRoof(g, 16, 46, 9, 18);
    lights.push(chochin(g, 18, 19, 'red', { h: 6, w: 4, cord: 1 }));
    lights.push(chochin(g, 44, 19, 'red', { h: 6, w: 4, cord: 1 }));
    // The miller, asleep at the stern behind the rail: an indigo coat, a white mask with shut eyes, a hand dangling.
    const b = f % 2;
    g.oval(64, 30 - b, 8, 4, INDIGO[1]); g.oval(62, 28 - b, 5, 3, INDIGO[2]);
    g.oval(54, 27 - b, 4, 4, CH.white[3]); g.rect(52, 27 - b, 2, 1, INK); g.rect(56, 27 - b, 2, 1, INK);
    g.set(54, 30 - b, CH.white[1]); g.set(51, 25 - b, LACQ[2]); g.set(57, 25 - b, LACQ[2]);
    g.rect(50, 23 - b, 9, 2, CH.white[2]); g.set(49, 24 - b, CH.white[1]);
    g.rect(70, 33, 3, 3, SKIN[1]);
    if (f % 4 < 2) { g.set(49, 20 - b, CH.white[3]); g.set(50, 20 - b, CH.white[3]); g.set(50, 21 - b, CH.white[3]); g.set(49, 22 - b, CH.white[3]); g.set(50, 22 - b, CH.white[3]); }
  }
  // The hull: black lacquer, a red band under the gunwale, gold trim, the sheer rising at bow and stern.
  const topAt = (x) => (x < 14 ? 26 + (x - 3) * 0.6 : x < 62 ? 33 : 33 - (x - 62) * 0.5);
  const hull = [[3, 26], [14, 33], [62, 33], [76, 26], [74, 40], [66, 52], [14, 52], [6, 40]];
  if (!sheet) {
    g.poly(hull, BLACK[1]);
    for (let y = 26; y <= 52; y++) for (let x = 2; x <= 77; x++) {
      if (g.get(x, y) !== BLACK[1]) continue;
      const top = topAt(x);
      const d = y - top;
      if (d < 0) continue;
      if (d < 1) g.set(x, y, GOLD[2]);
      else if (d < 4) g.set(x, y, d < 2 ? LACQ[3] : LACQ[2]);
      else if (d < 5) g.set(x, y, GOLD[1]);
      else if (y > 48) g.set(x, y, BLACK[0]);
      else if ((y + x * 2) % 23 === 0) g.set(x, y, BLACK[2]);
    }
    // Gold cloud curls painted along the hull.
    for (const cx of [22, 36, 50]) {
      for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 1.6; g.set(cx + Math.cos(t) * 3, 43 + Math.sin(t) * 2, GOLD[2]); }
      g.line(cx + 3, 43, cx + 8, 43, GOLD[1]);
    }
    // The deck rail: red posts with gold knobs between the pavilion and the bow and stern.
    for (let x = 6; x <= 74; x += 4) { if (x > 18 && x < 46) continue; const t = Math.round(topAt(x)); g.rect(x, t - 4, 1, 4, LACQ[2]); g.set(x, t - 5, GOLD[2]); }
    for (let x = 5; x <= 75; x++) { if (x > 18 && x < 46) continue; g.set(x, Math.round(topAt(x)) - 4, LACQ[3]); }
    g.rect(18, 31, 28, 2, LACQ[1]); g.rect(18, 31, 28, 1, LACQ[3]);
    // The gilded bird's head at the prow, on a curving neck, and a lantern on the stern post.
    g.thick(4, 27, 2, 20, 2, GOLD[1]); g.line(1, 20, 2, 27, GOLD[2]);
    g.oval(3, 17, 3, 2, GOLD[2]); g.set(2, 16, GOLD[3]); g.set(4, 16, INK);
    g.line(0, 18, -1, 19, GOLD[1]); g.set(0, 18, GOLD[0]); g.rect(0, 19, 2, 1, GOLD[1]);
    g.line(5, 15, 7, 12, GOLD[2]); g.set(8, 11, GOLD[3]);
    g.rect(75, 16, 2, 10, BLACK[2]); g.set(75, 16, GOLD[2]);
    lights.push(chochin(g, 73, 16, 'white', { h: 5, w: 4, cord: 1 }));
    g.rect(73, 16, 3, 1, BLACK[2]);
  } else {
    // Under its cover: a tent from the pole's top over the pavilion and the hull, lumpy at the bow and the miller.
    coverRows(g, 3, 54, (y) => {
      const t = Math.pow((y - 3) / 51, 0.85);
      const lump = (y > 26 ? 1.4 * Math.sin(y * 0.7) : 0) + (y > 30 && y < 44 ? 2.5 : 0);
      return [31 - 28 * t - lump * 0.5, 31 + 44 * t + lump];
    }, 1);
    g.poly([[31, 0], [33, 3], [31, 4], [29, 3]], GOLD[2]);
  }
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights, W: 80, H: 72 };
}

// =====================================================================
// THE TOWER OF DRUMS (48 x 84)
// =====================================================================
function taikoFace(g, cx, cy, rr) {
  g.oval(cx, cy, rr, rr, LACQ[1]);
  g.oval(cx, cy, rr - 1, rr - 1, '#e8d8b0');
  g.oval(cx - 1, cy - 1, rr - 3, rr - 3, '#f6ead0');
  // Gold tacks round the rim.
  for (let k = 0; k < 14; k++) { const a = (k * Math.PI * 2) / 14; g.set(cx + Math.cos(a) * (rr - 0.5), cy + Math.sin(a) * (rr - 0.5), GOLD[2]); }
  // The three-comma swirl painted on the skin, in red: each comma a head and a long curling tail.
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI * 2) / 3 + 0.4;
    for (let t = 0; t <= 1; t += 0.08) {
      const aa = a + t * 2.1; const rad = 2.2 + t * 3.6;
      g.set(cx + Math.cos(aa) * rad, cy + Math.sin(aa) * rad, LACQ[2]);
    }
    const hx = cx + Math.cos(a) * 2.4; const hy = cy + Math.sin(a) * 2.4;
    g.rect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 2, LACQ[2]);
  }
}
// A small drum seen from the side: a red-lacquered barrel, gold studs round both rims, the skin on top.
function drumBarrel(g, cx, base) {
  g.rect(cx - 4, base - 6, 9, 6, LACQ[2]); g.rect(cx - 4, base - 6, 2, 6, LACQ[3]); g.rect(cx + 3, base - 6, 2, 6, LACQ[1]);
  for (let x = cx - 4; x <= cx + 4; x += 2) { g.set(x, base - 5, GOLD[2]); g.set(x, base - 1, GOLD[2]); }
  g.oval(cx, base - 7, 4, 1, '#e8d8b0'); g.rect(cx - 2, base - 8, 3, 1, '#f6ead0');
  g.rect(cx - 3, base, 7, 1, WOOD[1]);
}
function taikoFloat(f = 0, sheet = false) {
  const g = new Grid(48, 84);
  const lights = [];
  lights.push(...dashiBase(g, 2, 45, 66, 77, 6, [11, 37], f, { crest: [24, 71] }));
  if (!sheet) {
    // Four black-lacquered posts (two seen), gold-capped.
    for (const px of [4, 42]) { g.rect(px, 22, 2, 44, BLACK[2]); g.rect(px, 22, 1, 44, BLACK[3]); g.rect(px - 1, 64, 4, 2, GOLD[1]); }
    // The red rail round the drum floor, gold knobs.
    g.rect(3, 58, 42, 2, LACQ[2]); g.rect(3, 58, 42, 1, LACQ[4]); g.rect(3, 64, 42, 2, LACQ[1]);
    for (let x = 6; x <= 42; x += 4) g.rect(x, 60, 1, 4, LACQ[1]);
    for (const x of [3, 44]) { g.set(x, 57, GOLD[3]); g.set(x, 56, GOLD[2]); }
    // The drummer behind the great drum: an indigo coat, a fox mask, a red-and-white headband.
    const up = [0, 1, 2, 1][f % 4];
    g.rect(18, 30, 13, 14, INDIGO[1]); g.rect(18, 30, 3, 14, INDIGO[2]);
    g.rect(21, 30, 1, 10, CH.white[3]); g.rect(27, 30, 1, 10, CH.white[3]);
    g.oval(24, 25, 4, 4, CH.white[3]); g.oval(23, 24, 2, 2, '#ffffff');
    g.set(21, 21, CH.white[3]); g.set(20, 20, CH.white[3]); g.set(27, 21, CH.white[3]); g.set(28, 20, CH.white[3]);
    g.set(22, 24, LACQ[2]); g.set(26, 24, LACQ[2]); g.set(22, 25, INK); g.set(26, 25, INK); g.rect(23, 28, 3, 1, LACQ[2]);
    g.rect(19, 21, 11, 2, CH.white[2]); g.rect(19, 22, 11, 1, LACQ[2]); g.line(30, 22, 33, 25, LACQ[2]); g.set(33, 26, CH.white[2]);
    const lh = [[14, 33], [15, 38], [16, 42], [15, 38]][f % 4];
    const rh = [[33, 42], [33, 38], [32, 33], [33, 38]][f % 4];
    g.thick(19, 32, lh[0] + 2, lh[1], 3, INDIGO[1]); g.rect(lh[0] + 1, lh[1], 3, 3, SKIN[2]);
    g.thick(30, 32, rh[0] - 1, rh[1], 3, INDIGO[2]); g.rect(rh[0] - 2, rh[1], 3, 3, SKIN[2]);
    const stick = (x0, y0, x1, y1) => { g.line(x0, y0, x1, y1, WOOD[4]); g.set(x1, y1, LACQ[3]); };
    if (up === 0) { stick(lh[0] + 2, lh[1], 9, lh[1] - 9); stick(rh[0] - 2, rh[1], 24, 44); }
    else if (up === 2) { stick(lh[0] + 2, lh[1], 24, 44); stick(rh[0] - 2, rh[1], 39, rh[1] - 9); }
    else { stick(lh[0] + 2, lh[1], 20, 43); stick(rh[0] - 2, rh[1], 28, 43); }
    // The great drum, a small drum on the rail each side.
    taikoFace(g, 24, 50, 9);
    g.rect(17, 58, 15, 2, LACQ[1]);
    drumBarrel(g, 9, 57); drumBarrel(g, 39, 57);
    // The carved roof, lanterns from its corners, a gold flame on top.
    curvedRoof(g, 3, 44, 9, 20);
    g.poly([[24, 0], [26, 3], [25, 6], [23, 6], [22, 3]], GOLD[2]); g.set(24, 1, GOLD[3]); g.set(24, 5, GOLD[0]);
    lights.push(chochin(g, 5, 21, 'red', { h: 6, w: 4, cord: 1 }));
    lights.push(chochin(g, 42, 21, 'white', { h: 6, w: 4, cord: 1 }));
    // Paper streamers from the eave tips.
    for (const [px, c] of [[1, LACQ[2]], [46, GOLD[2]]]) for (let y = 18; y < 26; y++) g.set(px + (y % 3 === 0 ? 0 : 0), y, y % 2 ? c : CH.white[3]);
  } else {
    coverRows(g, 6, 68, (y) => {
      const t = Math.pow((y - 6) / 62, 0.8);
      const lump = (y > 40 && y < 60 ? 2.2 : 0) + (y > 20 && y < 40 ? 1.2 : 0) + 0.8 * Math.sin(y * 0.8);
      return [24 - 21 * t - lump, 24 + 21 * t + lump];
    }, 2);
    g.poly([[24, 0], [26, 3], [25, 6], [23, 6], [22, 3]], GOLD[2]);
  }
  outlineLit(g);
  footShadow(g, 1);
  return { rows: done(g), lights, W: 48, H: 84 };
}

// =====================================================================
// THE OX (32 x 30, faces left)
// =====================================================================
const OXB = ['#141014', '#241c22', '#3a2e34', '#56464e'];
function ox(f = 0) {
  const g = new Grid(32, 30);
  const sw = f % 2;
  g.line(28, 10, 30 + sw, 18, OXB[1]); g.rect(29 + sw, 18, 3, 4, OXB[0]);
  for (const [lx, back] of [[9, 0], [13, 1], [22, 1], [26, 0]]) {
    g.rect(lx, 19, 3, 8, back ? OXB[1] : OXB[2]); g.rect(lx, 26, 3, 3, '#0a0808'); g.rect(lx, 19, 1, 8, back ? OXB[0] : OXB[1]);
  }
  g.oval(18, 14, 11, 7, OXB[2]); g.oval(17, 11, 10, 4, OXB[3]); g.oval(10, 11, 5, 4, OXB[3]);
  g.rect(8, 19, 21, 2, OXB[1]);
  // The saddle cloth: red, a gold edge, a white crest; over it a gold cord.
  g.rect(14, 8, 12, 10, LACQ[2]); g.rect(14, 8, 12, 1, LACQ[4]); g.rect(14, 17, 12, 1, GOLD[2]);
  for (let x = 14; x < 26; x += 2) g.set(x, 18, GOLD[1]);
  g.oval(20, 12, 2, 2, CH.white[3]); g.set(20, 12, LACQ[2]);
  // Neck and head, carried low and forward.
  g.poly([[8, 8], [13, 9], [13, 19], [4, 20], [3, 12]], OXB[2]);
  g.oval(5, 15, 5, 4, OXB[2]); g.oval(5, 13, 4, 2, OXB[3]);
  g.oval(2, 18, 3, 2, '#5a4a4e'); g.set(1, 17, OXB[0]); g.set(3, 17, OXB[0]);
  g.line(6, 10, 3, 8, '#e8dcc0'); g.line(3, 8, 2, 5, '#e8dcc0'); g.set(2, 4, '#1a1410');
  g.line(9, 9, 12, 6, '#e8dcc0'); g.line(12, 6, 12, 3, '#e8dcc0'); g.set(12, 2, '#1a1410');
  g.rect(9, 11, 3, 2, OXB[1]);
  g.rect(5, 13, 3, 1, OXB[0]); if (!sw) g.set(6, 14, '#e8dcc0');
  // The harness: a red cord over the brow and the nose, big tassels hanging at the cheek and the chest.
  g.line(3, 12, 9, 12, LACQ[2]); g.line(1, 16, 7, 18, LACQ[2]);
  const tassel = (tx, ty) => { g.rect(tx - 1, ty, 3, 1, GOLD[2]); g.rect(tx - 1, ty + 1, 3, 4, LACQ[2]); g.set(tx - 1, ty + 1, LACQ[4]); g.set(tx, ty + 5, LACQ[1]); g.set(tx - 1, ty + 5, LACQ[1]); g.set(tx + 1, ty + 5, LACQ[1]); };
  tassel(8 + sw, 18); tassel(14, 20 - sw);
  // The garland of paper flowers across the shoulder (bobbing).
  const flowers = [[13, 7, PETAL[2]], [11, 9, CH.white[3]], [16, 6, PETAL[1]], [19, 6, GOLD[2]], [22, 6, PETAL[2]], [25, 7, CH.white[3]]];
  flowers.forEach(([fx, fy, c], i) => {
    const y = fy + sw;
    g.set(fx, y, c); g.set(fx - 1, y, c); g.set(fx + 1, y, c); g.set(fx, y - 1, c); g.set(fx, y + 1, c); g.set(fx, y, i % 2 ? GOLD[3] : CH.red[2]);
  });
  g.set(12, 2, PETAL[3]); g.set(11, 3, PETAL[2]); g.set(13, 3, PETAL[2]); g.set(12, 4, PETAL[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// =====================================================================
// THE STOREHOUSES (kura): 96 tall, on the wall row
// =====================================================================
function kura(w, { open = false, seed = 1, windows = null, low = false } = {}) {
  const W = w * 16; const H = low ? 72 : 96;
  const g = new Grid(W, H);
  const lights = [];
  // Footing.
  g.rect(0, H - 4, W, 4, STONE[2]); g.rect(0, H - 4, W, 1, STONE[3]);
  for (let x = 0; x < W; x += 9 + (x % 4)) g.rect(x, H - 4, 1, 4, STONE[0]);
  // The grey lattice tiles along the foot (namako wall): square tiles set on the diagonal, raised white joints.
  const nTop = low ? 50 : 64;
  for (let y = nTop; y < H - 4; y++) for (let x = 1; x < W - 1; x++) {
    const a = (x + y) % 8; const b = (x - y + 800) % 8;
    let c = a === 0 || b === 0 ? PLASTER[3] : (a < 4 && b < 4) ? '#565a64' : (a >= 4 && b >= 4) ? '#3e424c' : '#4a4e58';
    if ((a === 1 || b === 1) && c !== PLASTER[3]) c = '#6e727c';
    g.set(x, y, c);
  }
  g.rect(0, nTop - 2, W, 2, PLASTER[2]); g.rect(0, nTop - 1, W, 1, PLASTER[0]);
  // The plaster body.
  g.rect(0, 24, W, nTop - 26, PLASTER[3]);
  for (let y = 26; y < nTop - 2; y++) for (let x = 1; x < W - 1; x++) {
    const n = r(seed * 31 + x * 7 + y * 13);
    if (n < 0.05) g.set(x, y, PLASTER[2]); else if (n > 0.992) g.set(x, y, PLASTER[1]);
  }
  // Weathering: a soft stain under the eaves and down from the windows.
  for (let x = 1; x < W - 1; x++) for (let y = 26; y < 30; y++) if (r(seed + x * 3 + y) < 0.35 - (y - 26) * 0.08) g.set(x, y, PLASTER[1]);
  g.rect(0, 24, 2, nTop - 24, PLASTER[1]); g.rect(W - 2, 24, 2, nTop - 24, PLASTER[2]);
  // The heavy plaster cornice under the roof, in steps.
  g.rect(0, 20, W, 2, PLASTER[4]); g.rect(0, 22, W, 1, PLASTER[1]); g.rect(1, 23, W - 2, 1, PLASTER[2]);
  // The roof: black tiles, deep, a heavy ridge with end tiles.
  const R = ROOF;
  for (let y = 6; y <= 19; y++) {
    const ins = Math.round(((19 - y) / 13) * 3);
    for (let x = ins; x <= W - 1 - ins; x++) {
      const k = x % 4;
      let c = k === 0 ? R.trough : k === 2 ? R.hi : R.conv;
      if ((19 - y) % 5 === 4 && k !== 2) c = R.course;
      if (y === 19) c = k === 1 || k === 2 ? R.end : R.trough;
      g.set(x, y, c);
    }
    g.set(ins, y, R.edge); g.set(W - 1 - ins, y, R.edge);
  }
  g.rect(2, 1, W - 4, 5, R.ridge); g.rect(2, 1, W - 4, 1, R.ridgeHi); g.rect(2, 3, W - 4, 1, PLASTER[2]); g.rect(2, 4, W - 4, 1, R.course);
  for (const [ex, dir] of [[1, -1], [W - 2, 1]]) { g.rect(ex - (dir > 0 ? 2 : 0), 0, 3, 6, R.ridge); g.set(ex + dir, 0, R.ridgeHi); g.set(ex, 1, R.ridgeHi); }
  petalsOn(g, 0, W - 1, 1, 18, seed * 3, 0.016);
  // The crest, high in the middle (a white disc, a black ring, a diamond).
  const cx = Math.floor(W / 2);
  if (!open && !low) {
    // The family crest: four small black diamonds in a diamond.
    for (const [dx, dy] of [[0, -3], [-3, 0], [3, 0], [0, 3]]) { g.rect(cx + dx - 1, 31 + dy, 3, 1, INK); g.set(cx + dx, 31 + dy - 1, INK); g.set(cx + dx, 31 + dy + 1, INK); }
  }
  // Small windows: a black frame, two thick plaster shutters half open, iron bars.
  const wins = windows ?? (open ? [12, W - 22] : w >= 5 ? [10, W - 20] : [7, W - 17]);
  for (const wx of wins) {
    const wy = open ? 32 : low ? 29 : 36;
    g.rect(wx, wy, 10, 9, INK); g.rect(wx + 1, wy + 1, 8, 7, '#2e2426');
    for (let x = wx + 2; x < wx + 9; x += 2) g.rect(x, wy + 1, 1, 7, IRON[2]);
    g.rect(wx - 4, wy, 4, 9, PLASTER[2]); g.rect(wx - 4, wy, 4, 1, PLASTER[4]); g.rect(wx - 4, wy, 1, 9, INK);
    g.rect(wx + 10, wy, 4, 9, PLASTER[2]); g.rect(wx + 10, wy, 4, 1, PLASTER[4]); g.rect(wx + 13, wy, 1, 9, INK);
    g.rect(wx - 2, wy - 3, 14, 2, R.conv); g.rect(wx - 2, wy - 3, 14, 1, R.hi);
  }
  if (open) {
    // The great doorway: thick stepped plaster jambs, a little tiled roof over it, the leaves swung open to the sides,
    // the inner lattice door slid away, and the work lamp burning inside.
    const d0 = cx - 18; const d1 = cx + 17;
    g.rect(d0 - 6, 40, d1 - d0 + 13, 4, R.conv); g.rect(d0 - 6, 40, d1 - d0 + 13, 1, R.hi); g.rect(d0 - 6, 43, d1 - d0 + 13, 1, R.end);
    g.rect(d0 - 4, 44, d1 - d0 + 9, 1, 'rgba(20, 12, 10, 0.5)');
    for (let y = 46; y < H - 4; y++) for (let x = d0; x <= d1; x++) {
      const k = (y - 46) / (H - 50);
      g.set(x, y, k > 0.78 ? '#4a2a18' : k > 0.6 ? '#2e1c16' : '#1a1214');
    }
    // Inside: lath frames, a spare wheel, a paste pot, the lamp's glow on the floor.
    const dim = '#4a3226'; const dim2 = '#36241c';
    for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; g.set(cx - 7 + Math.cos(t) * 9, 74 + Math.sin(t) * 9, dim); }
    g.rect(cx - 8, 73, 3, 3, '#6a4a2a');
    g.line(cx + 4, 90, cx + 9, 54, dim); g.line(cx + 8, 90, cx + 13, 54, dim);
    for (let y = 58; y <= 86; y += 6) g.line(cx + 4 + ((90 - y) / 36) * 5, y, cx + 8 + ((90 - y) / 36) * 5, y, dim2);
    g.rect(cx - 14, 84, 6, 6, '#5a3a24'); g.rect(cx - 14, 84, 6, 1, '#8a5a34');
    g.rect(cx + 1, 82, 3, 6, '#c08a4a'); g.set(cx + 2, 81, '#ffe0a0'); g.set(cx + 2, 80, '#ffd070');
    lights.push({ x: cx + 2, y: 80, kind: 'fire' });
    for (let x = d0 + 2; x <= d1 - 2; x++) { const k = 1 - Math.abs(x - cx - 2) / 20; if (k > 0) g.set(x, H - 5, k > 0.5 ? '#c07a3a' : '#7a4a26'); }
    // The jambs.
    for (const [jx, s] of [[d0 - 4, -1], [d1 + 1, 1]]) {
      g.rect(jx, 44, 4, H - 48, PLASTER[3]); g.rect(jx + (s < 0 ? 3 : 0), 44, 1, H - 48, INK);
      g.rect(jx + (s < 0 ? 1 : 2), 44, 1, H - 48, PLASTER[1]);
    }
    g.rect(d0 - 4, 44, d1 - d0 + 9, 2, PLASTER[4]); g.rect(d0, 46, d1 - d0 + 1, 1, INK);
    // The thick leaves, open flat against the wall: plaster faces, stepped black edges.
    for (const lx of [d0 - 14, d1 + 5]) {
      g.rect(lx, 46, 10, H - 50, PLASTER[2]); g.rect(lx, 46, 10, 1, PLASTER[4]);
      g.rect(lx, 46, 1, H - 50, INK); g.rect(lx + 9, 46, 1, H - 50, INK); g.rect(lx + 2, 48, 6, H - 54, PLASTER[3]);
      g.rect(lx + 2, 48, 6, 1, INK); g.rect(lx + 2, H - 7, 6, 1, INK);
      g.rect(lx + 4, 70, 2, 3, IRON[3]);
    }
    // Lanterns either side of the doorway.
    lights.push(chochin(g, d0 - 9, 44, 'red', { h: 7, w: 5, cord: 1 }));
    lights.push(chochin(g, d1 + 9, 44, 'red', { h: 7, w: 5, cord: 1 }));
  } else if (w >= 4) {
    // A shut door, low in the middle: black-edged plaster leaves, an iron ring, a lantern on a peg.
    const d0 = cx - 8; const dt = low ? 34 : 46;
    g.rect(d0 - 2, dt, 20, H - dt - 4, PLASTER[2]); g.rect(d0 - 2, dt, 20, 1, PLASTER[4]);
    g.rect(d0, dt + 2, 16, H - dt - 6, INK); g.rect(d0 + 1, dt + 3, 7, H - dt - 8, '#3a3036'); g.rect(d0 + 8, dt + 3, 7, H - dt - 8, '#2e262c');
    g.set(d0 + 6, dt + 20, GOLD[2]); g.set(d0 + 9, dt + 20, GOLD[2]);
    g.rect(d0 - 6, dt - 2, 28, 2, R.conv); g.rect(d0 - 6, dt - 2, 28, 1, R.hi);
    lights.push(chochin(g, d0 - 5, dt, 'white', { h: 6, w: 4, cord: 1 }));
  }
  outlineLit(g);
  return { rows: done(g), lights, W, H };
}

// =====================================================================
// SMALLER THINGS
// =====================================================================

// A red-and-white rope on three bamboo posts, white paper zigzags hung along it (low).
function bambooPost(g, px, y0, y1) {
  g.rect(px - 1, y0, 3, y1 - y0 + 1, BAMBOO[2]); g.rect(px - 1, y0, 1, y1 - y0 + 1, BAMBOO[3]); g.rect(px + 1, y0, 1, y1 - y0 + 1, BAMBOO[1]);
  for (let y = y0 + 4; y < y1; y += 5) g.rect(px - 1, y, 3, 1, BAMBOO[0]);
  g.rect(px - 1, y0, 3, 1, BAMBOO[4]);
}
function shide(g, x, y) {
  // A paper zigzag: white steps going down.
  g.rect(x, y, 2, 2, CH.white[4]); g.rect(x + 1, y + 2, 2, 2, CH.white[3]); g.rect(x, y + 4, 2, 2, CH.white[4]); g.set(x + 1, y + 6, CH.white[2]);
}
function crowdRope() {
  const g = new Grid(48, 14);
  for (const px of [3, 24, 45]) bambooPost(g, px, 2, 12);
  const rope = (x0, x1, y0) => {
    for (let x = x0; x <= x1; x++) {
      const k = (x - x0) / (x1 - x0);
      const y = Math.round(y0 + 3 * Math.sin(Math.PI * k));
      const red = Math.floor((x + 0) / 2) % 2 === 0;
      g.set(x, y, red ? LACQ[3] : CH.white[4]); g.set(x, y + 1, red ? LACQ[1] : CH.white[1]);
    }
  };
  rope(3, 24, 3); rope(24, 45, 3);
  for (const tx of [10, 16, 31, 38]) shide(g, tx, 6 + (tx % 3 === 0 ? 0 : 1));
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A tall bamboo pole, the streamer line tied near its top and running off to the right, a lit lantern on a hook arm.
function quayPole() {
  const g = new Grid(16, 64);
  bambooPost(g, 7, 2, 61);
  g.rect(6, 1, 3, 1, BAMBOO[3]);
  // A tuft of leaves at the top (the pole was cut with them on, for luck).
  for (const [lx, ly] of [[4, 0], [5, 1], [9, 0], [10, 1], [3, 1], [11, 2]]) g.set(lx, ly, '#5a8a3a');
  // The line tied round the pole at 7-8.
  g.rect(6, 7, 3, 2, STRAW[3]); g.set(7, 8, STRAW[0]);
  for (let x = 9; x <= 15; x++) g.set(x, 8 + Math.round((x - 9) * 0.25), x % 2 ? STRAW[3] : STRAW[1]);
  // The hook arm and the lantern on it (lit).
  g.line(9, 20, 12, 20, IRON[2]); g.set(12, 21, IRON[2]);
  chochin(g, 12, 21, 'red', { h: 6, w: 4, cord: 1 });
  // A paper streamer tied under the line.
  for (let y = 10; y < 16; y++) g.set(9, y, y % 2 ? LACQ[2] : CH.white[3]);
  // The straw rope coil at the foot.
  g.oval(7, 59, 5, 2, STRAW[1]); g.oval(7, 58, 4, 2, STRAW[2]); g.oval(7, 58, 2, 1, STRAW[0]); g.set(11, 60, STRAW[3]); g.line(11, 61, 14, 62, STRAW[1]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A thick straw tow rope in a loose S, a red-and-white tassel on its end; and pulled tight.
function towRope(taut = false) {
  const g = new Grid(32, 10);
  const pts = [];
  for (let x = 6; x <= 29; x++) pts.push([x, taut ? 2 + ((x - 6) / 23) * 6 : 5 + 2.6 * Math.sin((x - 6) * 0.27)]);
  for (const [x, y] of pts) {
    const yy = Math.round(y);
    g.set(x, yy, (x % 3 === 0) ? STRAW[1] : STRAW[3]); g.set(x, yy + 1, (x % 3 === 1) ? STRAW[4] : STRAW[0]);
  }
  // The loop at the left end.
  const ly = taut ? 3 : 5;
  g.oval(4, ly, 3, 2, STRAW[2]); g.set(4, ly, null); g.set(3, ly, null); g.set(5, ly, null);
  // The tassel at the right end.
  const [ex, ey] = pts[pts.length - 1];
  g.rect(ex + 1, Math.round(ey) - 1, 1, 3, LACQ[2]); g.set(ex + 2, Math.round(ey), CH.white[3]); g.set(ex + 2, Math.round(ey) + 1, LACQ[1]);
  if (taut) for (const dx of [12, 18, 24]) g.set(dx, 9, 'rgba(14, 18, 30, 0.30)');
  outlineLit(g);
  return done(g);
}

// The covers in a heap: unbleached cotton, indigo borders, a corner trailing.
function sheetHeap() {
  const g = new Grid(32, 18);
  const lump = (cx, cy, rx, ry, seed) => {
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const a = (x - cx) / rx; const b = (y - cy) / ry;
      if (a * a + b * b > 1) continue;
      const v = -0.5 * a - 0.85 * b + Math.sin(x * 0.9 + seed) * 0.3;
      const rim = a * a + b * b > 0.72 && b > 0;
      g.set(x, y, rim ? (v > -0.2 ? INDIGO[2] : INDIGO[1]) : v > 0.6 ? COTTON[4] : v > 0.1 ? COTTON[3] : v > -0.4 ? COTTON[2] : COTTON[1]);
    }
  };
  lump(11, 12, 10, 5, 1); lump(21, 11, 9, 6, 3); lump(16, 8, 8, 5, 5);
  g.line(26, 15, 31, 16, INDIGO[2]); g.line(25, 16, 30, 17, INDIGO[1]);
  g.line(9, 10, 14, 14, COTTON[1]); g.line(19, 6, 24, 12, COTTON[1]); g.line(14, 5, 17, 9, COTTON[1]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A float's spare solid wheel leaning on a lacquered box.
function spareWheel() {
  const g = new Grid(16, 24);
  bigWheel(g, 9, 9, 7, 0.3);
  g.rect(1, 14, 12, 9, BLACK[1]); g.rect(1, 14, 12, 1, BLACK[3]); g.rect(1, 22, 12, 1, BLACK[0]);
  g.rect(1, 14, 2, 2, GOLD[1]); g.rect(11, 14, 2, 2, GOLD[1]); g.rect(5, 17, 4, 3, LACQ[2]); g.set(6, 18, GOLD[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A float wheel sunk in soft ground: stage 0 to the hub, 1 half dug, 2 free with the earth heaped beside it.
function sunkWheel(stage = 0) {
  const g = new Grid(16, 16);
  const lift = [0, 2, 4][stage];
  const cx = 8; const cy = 10 - lift;
  if (stage < 2) { g.oval(8, 13, 7, 2, MUD[1]); g.oval(8, 14, 6, 1, MUD[0]); g.set(5, 13, MUD[3]); g.set(10, 12, MUD[3]); }
  bigWheel(g, cx, cy, 6, 0.2);
  if (stage === 0) {
    for (let y = 11; y <= 15; y++) for (let x = 0; x <= 15; x++) if (g.get(x, y) && (x - 8) ** 2 / 49 + (y - 13) ** 2 / 9 < 1.4) g.set(x, y, y === 11 ? MUD[3] : MUD[y % 2 ? 1 : 2]);
    g.set(3, 11, MUD[3]); g.set(13, 11, MUD[2]);
  } else if (stage === 1) {
    for (let y = 13; y <= 15; y++) for (let x = 2; x <= 14; x++) if (g.get(x, y) && (x - 8) ** 2 / 49 + (y - 14) ** 2 / 5 < 1.3) g.set(x, y, MUD[y % 2 ? 1 : 2]);
  }
  if (stage >= 1) { g.oval(stage === 1 ? 13 : 12, 14, stage === 1 ? 2 : 3, stage === 1 ? 1 : 2, MUD[2]); g.set(14, 13, MUD[1]); g.set(12, 12, MUD[3]); }
  if (stage === 2) { g.oval(3, 15, 2, 0, MUD[0]); g.set(2, 14, MUD[1]); g.set(3, 14, MUD[2]); }
  outlineLit(g);
  return done(g);
}

// Boxes of spare paper, paste pots, a bundle of laths.
function crates() {
  const g = new Grid(32, 30);
  // A long bundle of laths leaning at the back.
  for (let k = 0; k < 4; k++) g.line(18 + k, 2, 26 + k, 26, k % 2 ? BAMBOO[2] : BAMBOO[3]);
  g.rect(20, 12, 6, 2, STRAW[2]);
  // Two wooden boxes, rope-tied, a paper label.
  const box = (x, y, w, h) => {
    g.rect(x, y, w, h, WOOD[2]); g.rect(x, y, w, 1, WOOD[4]); g.rect(x, y + h - 1, w, 1, WOOD[0]);
    g.rect(x, y, 1, h, WOOD[1]); g.rect(x + w - 1, y, 1, h, WOOD[1]);
    g.rect(x + Math.floor(w / 2), y, 1, h, STRAW[2]); g.rect(x, y + Math.floor(h / 2), w, 1, STRAW[2]);
    g.rect(x + 2, y + 2, 4, 3, CH.white[3]); g.set(x + 3, y + 3, INK); g.set(x + 4, y + 3, INK);
  };
  box(2, 14, 16, 14); box(5, 6, 11, 8);
  // Paste pots: round brown crocks with white lids, and a stack of red paper.
  g.oval(24, 25, 4, 3, '#7a4a2a'); g.oval(24, 23, 4, 1, CH.white[2]); g.set(23, 22, CH.white[4]);
  g.rect(18, 26, 5, 2, LACQ[2]); g.rect(18, 25, 5, 1, LACQ[3]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// A board on a post with the Society's poster: a paper umbrella standing on one leg, red lettering.
function poster() {
  const g = new Grid(16, 44);
  g.rect(7, 18, 2, 25, TIMBER[3]); g.rect(7, 18, 1, 25, TIMBER[4]);
  g.rect(1, 3, 14, 17, WOOD[1]); g.rect(1, 3, 14, 1, WOOD[3]);
  g.rect(0, 1, 16, 2, ROOF.conv); g.rect(0, 1, 16, 1, ROOF.hi);
  g.rect(2, 4, 12, 14, CH.white[3]);
  // The umbrella on its one leg.
  for (let x = -4; x <= 4; x++) { const yy = 8 - Math.round(Math.sqrt(16 - x * x) * 0.6); for (let y = yy; y <= 8; y++) g.set(8 + x, y, LACQ[2]); }
  g.line(8, 9, 8, 14, INK); g.set(7, 14, INK);
  // Lettering: little red strokes, and somebody's second leg, crossed out.
  for (let x = 3; x <= 12; x += 2) g.set(x, 16, LACQ[1]);
  g.line(10, 10, 10, 14, '#3a5a9a'); g.line(9, 11, 11, 13, LACQ[2]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

// =====================================================================
// THE DRUMMER (the body kit of ch7Folk.js, our own colours)
// =====================================================================
const FOLK_PAL = (table) => {
  const map = {};
  for (const [letter, color] of Object.entries(table)) map[letter] = charOf(color);
  return (rows) => rows.map((row) => [...row].map((ch) => map[ch] ?? ch).join(''));
};
function foxMask(x) {
  const { c, cx, hy, back, side } = x;
  const my = hy + 0.5;
  if (back) { c.rect(Math.round(cx - 3), Math.round(my - 3), 7, 1, 'E'); c.rect(Math.round(cx - 3), Math.round(my - 2), 7, 1, 'W'); return; }
  const mx = side ? cx + 1.6 : cx;
  const rx = side ? 2.6 : 4.2;
  c.px(Math.round(mx - rx + 0.5), Math.round(my - 4.6), 'M'); c.px(Math.round(mx - rx + 1), Math.round(my - 3.6), 'M');
  c.px(Math.round(mx + rx - 0.5), Math.round(my - 4.6), 'M'); c.px(Math.round(mx + rx - 1), Math.round(my - 3.6), 'M');
  c.ell(mx, my, rx, 3.6, 'M', 'W', 'N');
  for (const e of side ? [mx + 1] : [mx - 1.6, mx + 1.6]) { c.px(Math.round(e), Math.round(my - 0.6), 'E'); }
  if (!side) { c.px(Math.round(mx), Math.round(my + 1.4), 'Y'); c.px(Math.round(mx - 3), Math.round(my + 0.8), 'E'); c.px(Math.round(mx + 3), Math.round(my + 0.8), 'E'); }
  // The headband over the top of the mask, its knot at the side.
  c.rect(Math.round(cx - 4), Math.round(my - 4.5), 9, 1, 'W');
  c.rect(Math.round(cx - 4), Math.round(my - 3.6), 9, 1, 'E');
  if (!side) { c.px(Math.round(cx + 5), Math.round(my - 4), 'E'); c.px(Math.round(cx + 6), Math.round(my - 3), 'W'); }
}
function armTo(x, sgn, hx, hy) {
  const { c, cx, top, front } = x;
  if (!front) return;
  const h = x.half(top + 2);
  const sx = Math.round(cx + sgn * (h + 0.5));
  if (sgn > 0) c.rect(Math.round(cx + x.half(top + 1)), top + 1, 3, 7, '.'); else c.rect(Math.round(cx - x.half(top + 1) - 2), top + 1, 3, 7, '.');
  c.thick(sx, top + 2, Math.round(cx + sgn * hx), Math.round(top + hy), 3, 'R');
  c.rect(Math.round(cx + sgn * hx) - 1, Math.round(top + hy) - 1, 2, 2, 'F');
}
const DRUMMER_S = {
  name: 'A parade drummer', kind: 'fox', tail: 'fox', coat: 8, legs: 'split', arms: 'hang',
  head: foxMask,
  item(x) {
    const { c, cx, top, front, p } = x;
    if (front) {
      // The coat's white collar band down the front; the small drum on its strap: rope-laced, cream skin.
      c.line(Math.round(cx - 2), top, Math.round(cx - 1), top + 7, 'u'); c.line(Math.round(cx + 2), top, Math.round(cx + 1), top + 7, 'u');
      c.line(Math.round(cx - 4), top, Math.round(cx + 2), top + 5, 'k');
      c.ell(cx, top + 8, 5.4, 3.4, 'X', 'X', 'x'); c.ell(cx, top + 7.4, 4, 2.2, 'Z', 'W', 'I');
      for (const dx of [-4, -2, 0, 2, 4]) c.px(Math.round(cx + dx), top + 10, 'J');
    }
    const t = p.t ?? 0;
    const up = [[0, 1], [1, 0], [1, 1], [0, 0]][t % 4];
    if (front) {
      armTo(x, -1, up[0] ? 8 : 5, up[0] ? -3 : 6);
      armTo(x, 1, up[1] ? 8 : 5, up[1] ? -3 : 6);
      c.line(Math.round(cx - (up[0] ? 8 : 5)), top + (up[0] ? -3 : 6), Math.round(cx - (up[0] ? 9 : 3)), top + (up[0] ? -6 : 7), 'J');
      c.line(Math.round(cx + (up[1] ? 8 : 5)), top + (up[1] ? -3 : 6), Math.round(cx + (up[1] ? 9 : 3)), top + (up[1] ? -6 : 7), 'J');
    }
  },
  idle: [{ step: 1, t: 0 }, { t: 1 }, { step: 2, t: 2 }, { t: 3 }],
};
const DRUMMER_COLS = {
  F: '#c86a2a', f: '#e88a44', D: '#8a4416', i: '#f4e8d4', I: '#cdbfa6', P: '#e0a090',
  R: INDIGO[1], r: INDIGO[2], Q: INDIGO[0], V: '#2e3448', v: '#1e2236', u: '#f2ead8', O: '#f2ead8', o: '#b8ae98',
  J: '#e6d9a8', X: LACQ[2], x: LACQ[0], Z: '#efe2c2', k: STRAW[2],
  M: '#fbf6ea', N: '#c8bca4', W: '#ffffff', E: '#d8382c', Y: '#1a1220',
};
function drummerFrames() {
  const P = FOLK_PAL({ ...BASE, ...DRUMMER_COLS });
  const out = {};
  DRUMMER_S.idle.forEach((p, i) => { out['abcd'[i]] = P(figure(DRUMMER_S, 'down', p).closed().rows()); });
  return out;
}
const DRUMMER = drummerFrames();

// =====================================================================
// EXPORTS
// =====================================================================
const CARP = carpFloat(0);
const SHIP = shipFloat(0);
const TAIKO = taikoFloat(0);
const KURA5 = kura(5, { seed: 3 });
const KURA4 = kura(4, { seed: 5 });
const KURA_OPEN = kura(6, { open: true, seed: 7 });
const KURA_LOW = kura(4, { low: true, seed: 9 });
const KURA_LOW_5 = kura(5, { low: true, seed: 11, windows: [8, 60] });

export const CHWF_PROP_SPRITES = {
  chwf_float_carp: CARP.rows,
  chwf_float_carp_sheet: carpSheet(),
  chwf_float_carp_stuck: carpFloat(0, 'stuck').rows,
  chwf_float_carp_hand: carpFloat(0, 'hand').rows,
  chwf_float_ship: SHIP.rows,
  chwf_float_ship_sheet: shipFloat(0, true).rows,
  chwf_float_taiko: TAIKO.rows,
  chwf_float_taiko_sheet: taikoFloat(0, true).rows,
  chwf_drummer: DRUMMER.a,
  chwf_ox: ox(0),
  chwf_kura_4: KURA4.rows,
  chwf_kura_5: KURA5.rows,
  chwf_kura_open_6: KURA_OPEN.rows,
  chwf_kura_low_4: KURA_LOW.rows,
  chwf_kura_low_5: KURA_LOW_5.rows,
  chwf_crowd_rope: crowdRope(),
  chwf_quay_pole: quayPole(),
  chwf_tow_rope: towRope(false),
  chwf_tow_rope_taut: towRope(true),
  chwf_sheet_heap: sheetHeap(),
  chwf_spare_wheel: spareWheel(),
  chwf_sunk_wheel: sunkWheel(0),
  chwf_sunk_wheel_dig: sunkWheel(1),
  chwf_sunk_wheel_dug: sunkWheel(2),
  chwf_crates: crates(),
  chwf_poster: poster(),
};

// --- Animations (named after the export: CHWF_FLOAT_CARP_SPRITES is 'chwf_float_carp') ---
const four = (fn) => frames([0, 1, 2, 3].map((f) => fn(f)));
export const CHWF_FLOAT_CARP_SPRITES = four((f) => carpFloat(f).rows);
export const CHWF_FLOAT_CARP_STUCK_SPRITES = four((f) => carpFloat(f, 'stuck').rows);
export const CHWF_FLOAT_CARP_HAND_SPRITES = frames([0, 1].map((f) => carpFloat(f, 'hand').rows));
export const CHWF_FLOAT_SHIP_SPRITES = four((f) => shipFloat(f).rows);
export const CHWF_FLOAT_TAIKO_SPRITES = four((f) => taikoFloat(f).rows);
export const CHWF_OX_SPRITES = frames([0, 1].map((f) => ox(f)));
export const CHWF_DRUMMER_SPRITES = DRUMMER;

export const CHWF_FOOTPRINTS = {
  chwf_float_carp: 7, chwf_float_carp_sheet: 7, chwf_float_carp_stuck: 7, chwf_float_carp_hand: 7,
  chwf_float_ship: 5, chwf_float_ship_sheet: 5, chwf_float_taiko: 3, chwf_float_taiko_sheet: 3,
  chwf_ox: 2, chwf_kura_4: 4, chwf_kura_5: 5, chwf_kura_open_6: 6, chwf_kura_low_4: 4, chwf_kura_low_5: 5,
  chwf_crowd_rope: 3, chwf_tow_rope: 2, chwf_tow_rope_taut: 2, chwf_sheet_heap: 2, chwf_crates: 2,
};

// --- What glows at night (lamplight.js reads this by sprite name) ---
const LANTERN_C = '255, 140, 80';
const FIRE_C = '255, 150, 70';
const PAPER_C = '255, 200, 140';
function glowsFrom(lights, W, H, extra = []) {
  const out = [];
  for (const l of lights) {
    const dx = l.x - W / 2; const dy = l.y - H;
    if (l.kind === 'fire') out.push({ dx, dy, bloom: 12, strength: 0.7, flicker: 1, color: FIRE_C }, { dx, dy: 2, pool: 90, strength: 0.5, flicker: 0.8, color: FIRE_C });
    else out.push({ dx, dy, bloom: 7, strength: 0.75, flicker: 0.5, color: LANTERN_C });
  }
  return out.concat(extra);
}
// The carp glows from inside, like a paper lantern.
const CARP_GLOW = [{ dx: -2, dy: -34, bloom: 34, strength: 0.42, flicker: 0.25, color: PAPER_C }, { dy: -4, pool: 110, strength: 0.32, flicker: 0.2, color: PAPER_C }];
const carpGlows = glowsFrom(CARP.lights, 112, 60, CARP_GLOW);
export const CHWF_GLOWS = {
  chwf_float_carp: carpGlows,
  chwf_float_carp_stuck: carpGlows,
  chwf_float_carp_hand: carpGlows,
  chwf_float_ship: glowsFrom(SHIP.lights, 80, 72, [{ dy: -4, pool: 80, strength: 0.3, flicker: 0.3, color: LANTERN_C }]),
  chwf_float_taiko: glowsFrom(TAIKO.lights, 48, 84, [{ dy: -4, pool: 60, strength: 0.3, flicker: 0.3, color: LANTERN_C }]),
  chwf_kura_open_6: glowsFrom(KURA_OPEN.lights, 96, 96),
  chwf_kura_4: glowsFrom(KURA4.lights, 64, 96),
  chwf_kura_5: glowsFrom(KURA5.lights, 80, 96),
  chwf_kura_low_4: glowsFrom(KURA_LOW.lights, 64, 72),
  chwf_kura_low_5: glowsFrom(KURA_LOW_5.lights, 80, 72),
  chwf_quay_pole: [{ dx: 4, dy: -38, bloom: 8, strength: 0.75, flicker: 0.5, color: LANTERN_C }, { dy: -4, pool: 36, strength: 0.2, flicker: 0.3, color: LANTERN_C }],
};
