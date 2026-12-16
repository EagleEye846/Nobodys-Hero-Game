// Props for THE CASTLE WALLS (chapter 7, area 13, rooms cw_*), batch A: cw_1 the frozen moat, cw_2 the outer wall's
// foot, cw_3 the wall-top, cw_4 the plum garden. Drawn like festivalPropsH.js (ashProps.js's Grid painter, 16 pixels
// to a tile, standing on the bottom edge and centred over the footprint), with their own colour characters (U+A500
// to U+A5FF, CWP_PALETTE, merged into PROP_PALETTE in props.js; no other art file uses them). Every id starts `cwp_`.
// The night is the room's light (lamplight.js), so these are drawn in plain colours: frost is white-blue, not grey.
// (draft, 15 Dec 2026)
//
// Placing them (footprints in CWP_FOOTPRINTS; standing things are solid unless it says decor):
// The frozen moat (cw_1)
// - `cwp_tooth_a`, `_b`, `_c` (1): a fallen stone of the bridge standing up out of the ice at a slant, rimed.
// - `cwp_post` (1): a mooring post frozen in, an iron ring on it, a collar of ice at its foot.
// - `cwp_boat` (3): a rowing boat frozen in at a tilt, an oar still in its rowlock, snow in the bottom.
// - `cwp_supper` (1, decor, flat): a festival supper for two in a cloth, frozen solid, on the ice by the boat.
// - `cwp_crate` (1): one of the firework barge's crates, stencilled TEST, frozen in at an angle.
// - `cwp_carp_tail` (1): the paper carp off the fish float, frozen in nose first, its tail sticking up.
// - `cwp_reeds` (1, decor): a clump of reeds stiff with rime. `cwp_reeds_b`: the same, other way round.
// - `cwp_ducks` (2, decor; animation): six ducks standing on the ice where the water was, baffled.
// - `cwp_stub_cat` (3, decor; animation): a cat walking out along the broken bridge's stub, looking at the gap,
//   and walking back as if that was the plan.
// - `cwp_ice_crack` (4, decor, flat): the long hairline crack the shape under the ice leaves behind it.
// - `cwp_drift` (2, decor, flat): a low wind-drift of snow. `cwp_drift_b`: smaller.
// The outer wall's foot (cw_2)
// - `cwp_gate_shut` (4, decor): the gate's iron grille down in its arch, iced into its grooves.
//   `cwp_gate_up` (4, decor): the same, wound up and pegged.
// - `cwp_windlass` (2, decor): the windlass beside the parapet gap at the top of the wall.
// - `cwp_sentry_box` (1): a sentry box with a hat of snow.     `cwp_notice` (1): VISITORS: RING BELL.
// - `cwp_slit` (1, decor): an arrow slit in the wall.      `cwp_owl` (1, decor; animation): an owl asleep in one.
// - `cwp_nest` (1, decor): a jackdaw's nest on a drain spout, a token's ribbon showing.
// - `cwp_sparrows` (1, decor; animation): sparrows huddled in a crack.
// The wall-top (cw_3)
// - `cwp_turret` (2): a small watch turret, white, with a slate cap and a dark doorway.
// - `cwp_snowman` (1): the garrison: a snowman in a real helmet holding a paper Brolly on a stick, a board on him.
// - `cwp_spyglass` (1): a brass spyglass on a swivel post.
// - `cwp_hour_board` (1): a wooden hour-board on a post, a little mallet hung on a cord.
// - `cwp_pigeons` (2, decor; animation): pigeons along the parapet, shuffling up one place.
// - `cwp_kettle` (1, decor): a kettle frozen in the middle of pouring, the tea a brown icicle down to the cup.
// - `cwp_streamers` (1, decor; animation): festival streamers caught on a merlon, standing straight out in the wind.
// - `cwp_merlons` (2, decor): a pair of merlons along the parapet's top, capped with snow.
// - `cwp_town_fire` (1, decor; animation): a cooking fire down in the town, small and warm, smoke going up.
// The plum garden (cw_4)
// - `cwp_plum` (2), `cwp_plum_b` (2), `cwp_plum_tall` (2): old plum trees, crooked and black, in full bloom
//   under the frost.
// - `cwp_pot` (1): a clay smudge pot, cold. `cwp_pot_lit` (1; animation): the same, its charcoal going.
// - `cwp_pot_drift` (1, a dig mound): a rounded drift against the wall with a pot's handle just showing; with
//   `_dig` and `_dug` looks for Bramble's digging (digging.js).
// - `cwp_basin` (1): a stone basin frozen over.   `cwp_barrow` (2): a wheelbarrow with a sack in it.
// - `cwp_cold_frame` (2): a cold frame, glass panes rimed, a purse just showing under one.
// - `cwp_bench` (2, decor): a low stone bench under the tallest plum.
// - `cwp_robin` (1, decor; animation): a robin, bobbing.   `cwp_petal_fall` (1, decor; animation): one plum petal
//   at a time, falling properly.
// - `cwp_sacking` (1): a young plum wrapped in sacking for the night, tied with string.

import { Grid, roll } from './ashProps.js';
import { WWP_PAINT } from './whitewallProps.js';

const { outlineLit, footShadow } = WWP_PAINT;

// --- Own colour characters ---
export const CWP_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0xa500;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0xa5ff) throw new Error(`castleWallsProps.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CWP_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);
const flipRows = (rows) => rows.map((row) => [...row].reverse().join(''));

// --- Colours ---
const OUT = '#1c2029';
const STONE = ['#5a606c', '#747b88', '#9198a4', '#adb3bd', '#c9ced6'];
const RIME = ['#b9d0e2', '#d7e6f2', '#eef6fb', '#ffffff'];
const SNOW = ['#c7d3e0', '#dfe7ef', '#eef3f8', '#ffffff'];
const WOOD = ['#2e2219', '#46352a', '#62503e', '#7e6a52', '#9c8668'];
const TAR = ['#1d1a1c', '#2c282a', '#403a3a'];
const IRON = ['#23252c', '#373a44', '#525764', '#727886'];
const BRASS = ['#7a5a1e', '#b0882c', '#dcb850', '#f6e08c'];
const SLATE = ['#262c3a', '#343c4e', '#465066', '#5c6880'];
const LIME = ['#a9b0bd', '#cfd4dc', '#e8ebf0', '#f6f7f9'];
const RED = ['#6e1f1c', '#a8322a', '#d04a36', '#ec7a5a'];
const GOLD = ['#8a6418', '#c0921e', '#e8c040', '#fae890'];
const BLUE = ['#1d3e76', '#2a559d', '#3c70b6', '#6a98d0'];
const PAPER = ['#b9ab88', '#dcd1b2', '#f2ead4'];
const STRAW = ['#7d6a40', '#a8925a', '#cdb67a', '#e6d49c'];
const REED = ['#6a6044', '#8a7e58', '#a89c72'];
const BARK = ['#1a1416', '#2a2024', '#3a2e30', '#4e4044'];
const PLUM = ['#c2557a', '#e07ea0', '#f4b0c6', '#fde0ea'];
const PLUM_WHITE = ['#e8d8e2', '#f6eef2', '#ffffff'];
const CLAY = ['#5a3424', '#7e4a32', '#a2664a', '#c08462'];
const EMBER = ['#7a1e10', '#d0451c', '#f48a2a', '#ffd070'];
const FEATHER = { duck: ['#5e4a36', '#7e6648', '#a08866'], drake: ['#2a5a3a', '#3e7a4e'], bill: '#e0a030' };
const CAT = ['#2c2830', '#4a4450', '#6a6472'];
const PIGEON = ['#5a6070', '#7a8294', '#9aa2b2', '#6e8a7e'];
const FIRE = ['#a83a14', '#e8742a', '#ffc860', '#fff0b8'];
const SMOKE = ['rgba(150, 156, 170, 0.32)', 'rgba(170, 176, 190, 0.22)'];
const GLASS = ['#7f98ac', '#a8c0d0', '#d8e8f2'];

// Rime along every top edge a shape has: where the pixel above is empty, a pixel of white lace (now and then two).
function rimeTops(g, salt = 1, amount = 0.75, rows = 1) {
  const tops = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (!g.get(x, y) || g.get(x, y - 1)) continue;
    tops.push([x, y]);
  }
  for (const [x, y] of tops) {
    if (r(x * 13.1 + y * 7.7 + salt) > amount) continue;
    g.set(x, y, RIME[2 + (r(x + salt) < 0.4 ? 1 : 0)]);
    if (rows > 1 && r(x * 3.3 + salt) < 0.5) g.set(x, y + 1, RIME[1]);
  }
}
// Snow lying on every top edge: a soft cap two or three pixels deep, rounded off at the ends.
function snowCap(g, salt = 1, depth = 2) {
  const tops = [];
  for (let x = 0; x < g.w; x++) for (let y = 0; y < g.h; y++) {
    if (!g.get(x, y)) continue;
    if (!g.get(x, y - 1)) tops.push([x, y]);
    break;
  }
  for (const [x, y] of tops) {
    const d = depth + (r(x * 5.1 + salt) < 0.35 ? 1 : 0);
    for (let k = 0; k < d; k++) g.set(x, y - k, k === d - 1 ? SNOW[3] : SNOW[2]);
    g.set(x, y + 1, SNOW[0]);
  }
}

// =====================================================================
// THE FROZEN MOAT
// =====================================================================
// A fallen stone of the bridge: a big dressed block standing up out of the ice at a slant, its cut face pale, its
// weathered face darker, rime along its top edges, and a collar of ice and snow round its foot.
function tooth(n) {
  const g = new Grid(18, 22);
  // A broken block, not a cut slab: a jagged top where it snapped, a facet of its broken top showing, leaning.
  const shapes = [
    { body: [[3, 20], [2, 11], [5, 6], [8, 8], [11, 4], [14, 9], [15, 20]], top: [[2, 11], [5, 6], [8, 8], [11, 4], [14, 9], [11, 10], [7, 11], [4, 12]] },
    { body: [[4, 20], [5, 8], [9, 3], [12, 6], [15, 5], [16, 20]], top: [[5, 8], [9, 3], [12, 6], [15, 5], [14, 8], [10, 8], [7, 9]] },
    { body: [[2, 20], [2, 13], [6, 10], [9, 12], [13, 9], [16, 12], [16, 20]], top: [[2, 13], [6, 10], [9, 12], [13, 9], [16, 12], [12, 13], [8, 14], [4, 14]] },
  ][n];
  g.poly(shapes.body, STONE[1]);
  g.poly(shapes.top, STONE[3] ?? STONE[2]);
  // The weathered side face: a shade darker down its right, a couple of old courses and cracks.
  const xs = shapes.body.map((p) => p[0]);
  const right = Math.max(...xs);
  for (let y = 12; y < 20; y++) { g.set(right - 1, y, STONE[0]); if (r(y * 3.7 + n) < 0.5) g.set(right - 2, y, STONE[0]); }
  for (let y = 15; y < 20; y += 3) for (let x = Math.min(...xs) + 1; x < right - 2; x++) if (g.get(x, y) && r(x * 1.3 + y + n) < 0.7) g.set(x, y, STONE[0]);
  g.line(7 + n, 13, 9 + n, 18, STONE[0]);
  // A fallen chip beside it.
  const cx = n === 1 ? 2 : 15;
  g.poly([[cx - 2, 21], [cx - 1, 18], [cx + 1, 18], [cx + 2, 21]], STONE[1]);
  outlineLit(g);
  rimeTops(g, n * 9 + 2, 0.9, 2);
  // The collar of ice round its foot.
  g.oval(9, 20, 8, 1, RIME[1]);
  g.rect(1, 21, 16, 1, RIME[0]);
  return done(g);
}

function post() {
  const g = new Grid(12, 28);
  g.rect(4, 4, 4, 22, WOOD[2]); g.rect(4, 4, 1, 22, WOOD[3]); g.rect(7, 4, 1, 22, WOOD[1]);
  g.rect(3, 3, 6, 2, WOOD[3]); g.rect(4, 2, 4, 1, WOOD[4]);
  for (let y = 7; y < 26; y += 5) g.set(5, y, WOOD[1]);
  // Iron ring through a staple.
  g.set(8, 11, IRON[2]); g.set(9, 12, IRON[3]); g.set(9, 13, IRON[3]); g.set(9, 14, IRON[2]); g.set(8, 15, IRON[2]); g.set(7, 13, IRON[1]);
  outlineLit(g);
  snowCap(g, 3, 2);
  g.oval(6, 26, 5, 1, RIME[1]); g.rect(1, 27, 10, 1, RIME[0]);
  return done(g);
}

// The rowing boat, frozen in tipped up a little at the bow (right), an oar still in its rowlock.
function boat() {
  const g = new Grid(50, 26);
  // The ice around it, heaped where it froze against the hull.
  g.oval(25, 22, 23, 3, RIME[1]);
  // Hull: side-on, the near side planked.
  g.poly([[4, 13], [44, 8], [47, 10], [42, 21], [9, 22]], WOOD[2]);
  for (let k = 0; k < 4; k++) g.line(6 + k, 15 + k * 2, 43 - k, 11 + k * 2.4, k % 2 ? WOOD[1] : WOOD[3]);
  g.line(4, 13, 44, 8, WOOD[4]); g.line(5, 14, 45, 9, WOOD[3]);
  // Inside: thwart, snow in the bottom, a packed supper under the thwart.
  g.poly([[8, 13], [42, 9], [42, 11], [9, 15]], WOOD[0]);
  g.rect(22, 10, 3, 4, WOOD[3]);
  g.poly([[12, 13], [38, 10], [38, 11], [13, 14]], SNOW[2]);
  // The oar.
  g.line(30, 9, 38, 2, WOOD[4]); g.line(38, 2, 41, 0, WOOD[3]); g.rect(40, 0, 3, 2, WOOD[3]);
  outlineLit(g);
  rimeTops(g, 21, 0.85, 2);
  g.rect(8, 22, 36, 1, RIME[0]); g.rect(12, 23, 28, 1, RIME[1]);
  return done(g);
}

function supper() {
  const g = new Grid(16, 10);
  g.oval(8, 6, 6, 3, RED[1]);
  g.rect(3, 5, 10, 1, RED[2]);
  for (let x = 4; x < 13; x += 3) g.set(x, 6, PAPER[2]);
  g.set(8, 2, RED[2]); g.set(7, 1, RED[2]); g.set(9, 1, RED[2]);
  g.outline(OUT);
  rimeTops(g, 4, 1);
  return done(g);
}

function crate() {
  const g = new Grid(18, 20);
  g.poly([[2, 7], [13, 4], [16, 15], [5, 18]], WOOD[3]);
  g.line(2, 7, 13, 4, WOOD[4]); g.line(13, 4, 16, 15, WOOD[1]); g.line(5, 18, 16, 15, WOOD[1]);
  g.line(3, 12, 14, 9, WOOD[2]);
  // TEST, stencilled, a bit squint.
  const T = [[5, 9], [6, 9], [7, 9], [6, 10], [6, 11]];
  const E = [[8, 9], [8, 10], [8, 11], [9, 9], [9, 10], [9, 11]];
  const S = [[10, 9], [11, 9], [10, 10], [11, 11], [10, 11]];
  const T2 = [[12, 8], [13, 8], [14, 8], [13, 9], [13, 10]];
  for (const [x, y] of [...T, ...E, ...S, ...T2]) g.set(x, y + 1, RED[1]);
  outlineLit(g);
  rimeTops(g, 7, 0.9, 2);
  g.rect(3, 19, 14, 1, RIME[1]);
  return done(g);
}

// The paper carp off the fish float, frozen in nose first: its tail sticks up out of the ice, red and gold.
function carpTail() {
  const g = new Grid(16, 22);
  g.poly([[5, 20], [6, 10], [10, 10], [11, 20]], RED[1]);
  g.rect(6, 13, 4, 1, GOLD[2]); g.rect(6, 16, 4, 1, GOLD[2]);
  g.set(7, 11, RED[3]); g.set(7, 14, RED[3]); g.set(8, 17, RED[3]);
  g.poly([[6, 10], [2, 2], [7, 7]], RED[2]); g.poly([[10, 10], [14, 2], [9, 7]], RED[2]);
  g.line(3, 3, 6, 9, GOLD[2]); g.line(13, 3, 10, 9, GOLD[2]);
  outlineLit(g);
  rimeTops(g, 5, 0.8);
  g.oval(8, 20, 5, 1, RIME[1]); g.rect(2, 21, 12, 1, RIME[0]);
  return done(g);
}

function reeds() {
  const g = new Grid(16, 20);
  for (let k = 0; k < 9; k++) {
    const x = 2 + Math.round(r(k * 3.1) * 12);
    const top = 3 + Math.round(r(k * 5.3) * 8);
    const lean = Math.round((r(k * 7.7) - 0.5) * 4);
    g.line(x, 19, x + lean, top, REED[k % 3]);
    if (k % 3 === 0) { g.rect(x + lean, top - 3, 1, 4, WOOD[1]); g.set(x + lean, top - 4, RIME[2]); }
    g.set(x + lean, top, RIME[2]);
    g.set(x + Math.round(lean / 2), Math.round((19 + top) / 2), RIME[1]);
  }
  g.rect(1, 19, 14, 1, SNOW[1]);
  return done(g);
}

// Six ducks on the ice, side by side and facing every way, very puzzled. f moves their heads.
function ducks(f = 0) {
  const g = new Grid(36, 14);
  const one = (x, face, drake, bob) => {
    const pal = FEATHER.duck;
    g.oval(x, 9, 4, 2, pal[1]);
    g.rect(x - 3, 8, 7, 1, pal[2]);
    g.rect(x - 2 * face - 1, 10, 3, 1, pal[0]);
    const hx = x + face * 3;
    const hy = 5 + bob;
    g.oval(hx, hy, 1, 1, drake ? FEATHER.drake[1] : pal[1]);
    g.set(hx + face * 2, hy + 1, FEATHER.bill); g.set(hx + face, hy + 1, FEATHER.bill);
    g.set(hx, hy, OUT);
    g.line(hx, hy + 2, x + face, 7, drake ? FEATHER.drake[0] : pal[1]);
    g.set(x - 1, 12, FEATHER.bill); g.set(x + 1, 12, FEATHER.bill);
  };
  const faces = [1, -1, 1, 1, -1, -1];
  for (let i = 0; i < 6; i++) one(3 + i * 6, faces[(i + (f === 2 ? 1 : 0)) % 6], i % 2 === 1, (i + f) % 3 === 0 ? 1 : 0);
  g.outline(OUT);
  return done(g);
}

// The cat on the bridge stub: it walks out to the broken end, looks down at the gap, and walks back.
function stubCat(f = 0) {
  const g = new Grid(48, 14);
  const path = [4, 12, 20, 28, 34, 34, 34, 28, 20, 12];
  const x = path[f];
  const left = f >= 6;
  const look = f === 4 || f === 5;
  const step = f % 2;
  g.rect(x - 4, 7, 9, 3, CAT[1]);
  g.rect(x - 3, 6, 7, 1, CAT[2]);
  for (const dx of [-3, -1, 2, 4]) g.rect(x + dx, 10, 1, 3 - ((dx + step) % 2 === 0 ? 1 : 0), CAT[0]);
  const hx = left ? x - 5 : x + 5;
  const hy = look ? 7 : 5;
  g.oval(hx, hy, 2, 2, CAT[1]);
  g.set(hx - 1, hy - 3, CAT[1]); g.set(hx + 1, hy - 3, CAT[1]);
  g.set(hx + (left ? -1 : 1), hy, GOLD[2]);
  const tx = left ? x + 5 : x - 5;
  g.line(tx, 7, tx + (left ? 2 : -2), 2 + step, CAT[1]);
  g.outline(OUT);
  return done(g);
}

function iceCrack() {
  const g = new Grid(64, 10);
  let y = 5;
  for (let x = 0; x < 64; x++) {
    y += Math.round((r(x * 1.7) - 0.5) * 1.6);
    y = Math.max(1, Math.min(8, y));
    g.set(x, y, '#5f7f98');
    if (r(x * 3.9) < 0.2) g.set(x, y + 1, '#e8f2f8');
    if (r(x * 2.3) < 0.08) { g.set(x + 1, y - 1, '#5f7f98'); g.set(x + 2, y - 2, '#7f9cb2'); }
  }
  return done(g);
}

function drift(w = 32) {
  const g = new Grid(w, 8);
  g.oval(Math.floor(w / 2), 6, Math.floor(w / 2) - 2, 3, SNOW[2]);
  g.oval(Math.floor(w / 2) - 3, 5, Math.floor(w / 3), 2, SNOW[3]);
  g.rect(3, 7, w - 6, 1, SNOW[0]);
  return done(g);
}

// =====================================================================
// THE OUTER WALL'S FOOT
// =====================================================================
// The gate's grille in its arch: a round-headed arch of big pale voussoirs, the iron grille down and iced into its
// grooves (`up`: wound up to half, pegged, the gate's dark showing under it).
function gate(up = false) {
  const W = 64;
  const g = new Grid(W, 52);
  // The arch: voussoirs round a dark opening.
  const cx = 32;
  for (let y = 4; y < 52; y++) for (let x = 0; x < W; x++) {
    const dx = x - cx;
    const inArch = y > 22 ? Math.abs(dx) < 22 : Math.hypot(dx, (y - 22) * 1.2) < 22;
    const inRing = y > 22 ? Math.abs(dx) < 28 : Math.hypot(dx, (y - 22) * 1.2) < 28;
    if (inArch) g.set(x, y, '#0e1018');
    else if (inRing) g.set(x, y, STONE[(Math.floor(Math.atan2(y - 22, dx) * 5) + 9) % 2 ? 3 : 2]);
  }
  // Joints between the voussoirs.
  for (let k = 0; k <= 8; k++) {
    const a = Math.PI + (k / 8) * Math.PI;
    g.line(cx + Math.cos(a) * 22, 22 + (Math.sin(a) * 22) / 1.2, cx + Math.cos(a) * 28, 22 + (Math.sin(a) * 28) / 1.2, STONE[0]);
  }
  for (let y = 26; y < 52; y += 6) { g.rect(4, y, 6, 1, STONE[0]); g.rect(54, y, 6, 1, STONE[0]); }
  // The grille: iron bars and cross-bars, points at the foot, rime and icicles.
  const drop = up ? 22 : 0;
  const bottom = 51 - drop;
  for (let x = cx - 20; x <= cx + 20; x += 5) {
    for (let y = 5; y <= bottom; y++) {
      const dx = x - cx;
      if (y <= 22 && Math.hypot(dx, (y - 22) * 1.2) >= 22) continue;
      g.set(x, y, IRON[2]); g.set(x + 1, y, IRON[1]);
    }
    g.set(x, bottom + 1, IRON[3]);
  }
  for (let y = 14; y <= bottom; y += 8) for (let x = cx - 21; x <= cx + 21; x++) {
    if (y <= 22 && Math.hypot(x - cx, (y - 22) * 1.2) >= 22) continue;
    g.set(x, y, IRON[1]); g.set(x, y - 1, IRON[3]);
  }
  for (let x = cx - 20; x <= cx + 20; x += 5) {
    for (let y = 13; y <= bottom; y += 8) if (r(x * 3 + y) < 0.6) g.set(x, y - 1, RIME[2]);
    if (!up || r(x) < 0.4) { const len = 1 + Math.round(r(x * 7.1) * 3); for (let k = 1; k <= len; k++) g.set(x, bottom + 1 + k, RIME[k === len ? 3 : 1]); }
  }
  if (up) {
    // The peg through the groove, holding it.
    g.rect(cx + 22, bottom - 2, 6, 2, WOOD[3]); g.set(cx + 27, bottom - 1, WOOD[1]);
  }
  outlineLit(g);
  rimeTops(g, 31, 0.6);
  return done(g);
}

function windlass() {
  const g = new Grid(32, 22);
  // Two posts, the drum with rope wound round it, a crank handle.
  g.rect(5, 8, 3, 13, WOOD[2]); g.rect(24, 8, 3, 13, WOOD[2]);
  g.rect(5, 8, 1, 13, WOOD[3]); g.rect(24, 8, 1, 13, WOOD[3]);
  g.rect(7, 10, 18, 6, WOOD[3]);
  for (let x = 8; x < 24; x += 2) g.line(x, 10, x + 1, 15, STRAW[1]);
  g.rect(7, 10, 18, 1, WOOD[4]);
  g.rect(27, 12, 3, 2, IRON[2]); g.rect(29, 12, 1, 7, IRON[2]); g.rect(29, 18, 3, 2, WOOD[3]);
  g.rect(3, 20, 26, 2, STONE[1]);
  outlineLit(g);
  snowCap(g, 11, 2);
  return done(g);
}

function sentryBox() {
  const g = new Grid(22, 38);
  // A narrow wooden box with a pitched roof, a hat of snow, an empty stool inside.
  g.rect(3, 12, 16, 25, WOOD[2]);
  g.rect(3, 12, 1, 25, WOOD[3]); g.rect(18, 12, 1, 25, WOOD[1]);
  g.rect(6, 16, 10, 20, '#12141c');
  g.rect(8, 29, 6, 2, WOOD[3]); g.rect(9, 31, 1, 5, WOOD[1]); g.rect(12, 31, 1, 5, WOOD[1]);
  g.poly([[0, 13], [11, 4], [22, 13]], SLATE[2]);
  g.line(0, 13, 11, 4, SLATE[3]); g.rect(0, 13, 22, 1, SLATE[0]);
  for (let x = 4; x < 19; x += 3) g.set(x, 11, SLATE[1]);
  outlineLit(g);
  // The hat of snow, deep, slipping a little to one side.
  g.poly([[1, 11], [11, 1], [21, 10], [17, 12], [6, 12]], SNOW[2]);
  g.line(1, 11, 11, 1, SNOW[3]); g.line(11, 1, 21, 10, SNOW[1]);
  g.rect(18, 11, 2, 3, SNOW[2]);
  footShadow(g, 1);
  return done(g);
}

function notice() {
  const g = new Grid(18, 30);
  g.rect(8, 12, 2, 18, WOOD[2]);
  g.rect(1, 2, 16, 12, WOOD[3]); g.rect(2, 3, 14, 10, PAPER[2]);
  for (let y = 5; y < 12; y += 2) g.line(3, y, 3 + 6 + Math.round(r(y) * 5), y, '#3a3a44');
  g.rect(3, 4, 6, 1, RED[1]);
  outlineLit(g);
  snowCap(g, 13, 1);
  footShadow(g, 1);
  return done(g);
}

function slit() {
  const g = new Grid(10, 18);
  g.rect(3, 2, 4, 15, STONE[3]);
  g.rect(4, 3, 2, 13, '#0c0e14');
  g.rect(2, 16, 6, 1, STONE[1]);
  g.set(4, 2, RIME[2]); g.set(5, 2, RIME[2]);
  return done(g);
}
// An owl asleep in an arrow slit, squeezed in sideways; f1 asleep, f2 one eye open.
function owl(f = 0) {
  const g = new Grid(14, 18);
  g.rect(3, 1, 8, 16, STONE[3]);
  g.rect(4, 2, 6, 14, '#0c0e14');
  g.oval(7, 10, 3, 5, '#8a7050');
  g.oval(7, 7, 3, 2, '#a68a64');
  g.set(5, 5, '#8a7050'); g.set(9, 5, '#8a7050');
  if (f) { g.set(6, 7, '#ffd040'); g.set(6, 8, OUT); } else g.rect(5, 7, 2, 1, OUT);
  g.rect(8, 7, 2, 1, OUT);
  g.set(7, 9, BRASS[2]);
  for (let y = 11; y < 15; y += 2) { g.set(6, y, '#6a5238'); g.set(8, y + 1, '#6a5238'); }
  return done(g);
}
function nest() {
  const g = new Grid(20, 16);
  // A drain spout out of the wall, a scruffy nest on it, a festival token's red ribbon and a coin's glint.
  g.rect(0, 8, 14, 3, STONE[2]); g.rect(12, 8, 3, 4, STONE[1]);
  g.oval(8, 6, 7, 3, WOOD[1]);
  for (let k = 0; k < 10; k++) g.line(2 + k * 1.3, 4 + (k % 3), 4 + k * 1.2, 8 - (k % 2), k % 2 ? WOOD[3] : STRAW[1]);
  g.rect(11, 3, 2, 3, RED[2]); g.set(13, 5, RED[1]);
  g.set(6, 4, GOLD[3]); g.set(7, 4, GOLD[2]);
  outlineLit(g);
  rimeTops(g, 17, 0.5);
  return done(g);
}
function sparrows(f = 0) {
  const g = new Grid(16, 10);
  for (let i = 0; i < 3; i++) {
    const x = 3 + i * 5;
    const bob = (i + f) % 2;
    g.oval(x, 6 + bob, 2, 2, WOOD[3]);
    g.set(x + (i === 1 ? -2 : 2), 5 + bob, WOOD[2]);
    g.set(x + (i === 1 ? -1 : 1), 5 + bob, OUT);
    g.set(x, 8 + bob, '#d8c8a8');
  }
  g.outline(OUT);
  return done(g);
}

// =====================================================================
// THE WALL-TOP
// =====================================================================
function turret() {
  const g = new Grid(34, 54);
  // A round little tower: limewashed courses, shade on its right, a dark doorway, a slit, a slate cap.
  for (let y = 18; y < 53; y++) for (let x = 3; x < 31; x++) {
    const k = (x - 3) / 28;
    g.set(x, y, k > 0.78 ? LIME[0] : k > 0.6 ? LIME[1] : k < 0.12 ? LIME[2] : LIME[3]);
  }
  for (let y = 24; y < 53; y += 7) for (let x = 3; x < 31; x++) if (r(x * 2 + y) < 0.5) g.set(x, y, LIME[0]);
  g.rect(3, 48, 28, 5, STONE[2]); g.rect(3, 48, 28, 1, STONE[3]);
  // Doorway.
  g.rect(12, 36, 9, 17, '#0e1018'); g.oval(16, 36, 4, 3, '#0e1018');
  g.rect(11, 52, 11, 1, STONE[1]);
  g.rect(16, 24, 2, 6, '#0e1018');
  // The cap: a cone of slate, a snow lip at its rim, a little finial.
  g.poly([[0, 20], [17, 2], [33, 20]], SLATE[2]);
  for (let k = 0; k < 6; k++) g.line(2 + k * 5, 19, 17, 3, k % 2 ? SLATE[1] : SLATE[3]);
  g.rect(0, 19, 34, 2, SLATE[0]);
  g.rect(16, 0, 2, 3, IRON[2]);
  outlineLit(g);
  g.poly([[1, 18], [17, 3], [12, 12], [6, 17]], SNOW[2]);
  g.line(1, 18, 17, 3, SNOW[3]);
  rimeTops(g, 41, 0.7);
  footShadow(g, 1);
  return done(g);
}

// The garrison: a snowman in a real helmet, holding a paper Brolly on a stick, a board hung on him: GARRISON 1.
function snowman() {
  const g = new Grid(22, 36);
  g.oval(11, 29, 7, 6, SNOW[2]);
  g.oval(11, 19, 5, 5, SNOW[2]);
  g.oval(11, 11, 4, 4, SNOW[2]);
  g.oval(9, 28, 4, 4, SNOW[3]); g.oval(10, 18, 3, 3, SNOW[3]); g.oval(10, 10, 2, 2, SNOW[3]);
  // Coal eyes, a stern mouth of pebbles.
  g.set(9, 11, OUT); g.set(12, 11, OUT); g.set(10, 13, IRON[1]); g.set(11, 13, IRON[1]);
  // The helmet: an old iron kabuto with a crest.
  g.oval(11, 7, 5, 2, IRON[2]); g.rect(6, 7, 11, 2, IRON[1]); g.rect(5, 9, 13, 1, IRON[1]);
  g.line(9, 4, 7, 1, BRASS[2]); g.line(13, 4, 15, 1, BRASS[2]);
  // The board: GARRISON.
  g.rect(6, 17, 10, 5, WOOD[3]); g.line(7, 16, 11, 14, STRAW[1]); g.line(15, 16, 11, 14, STRAW[1]);
  for (let x = 7; x < 15; x += 1) if (x % 2) g.set(x, 19, OUT);
  g.set(14, 21, '#f4f0e0');
  // The stick, and on it the paper Brolly: a black umbrella face with two white eyes.
  g.line(18, 33, 19, 8, WOOD[2]);
  g.oval(19, 6, 3, 3, '#2a2630'); g.set(18, 5, '#ffffff'); g.set(20, 5, '#ffffff');
  g.line(16, 20, 18, 19, WOOD[1]);
  outlineLit(g);
  footShadow(g, 1);
  return done(g);
}

function spyglass(f = 0) {
  const g = new Grid(18, 28);
  g.rect(8, 12, 2, 15, WOOD[2]); g.rect(5, 26, 8, 2, WOOD[1]);
  g.rect(7, 11, 4, 2, BRASS[1]);
  // The glass, on its swivel, pointing out and down a little.
  const dir = f ? -1 : 1;
  g.line(9 - dir * 6, 7, 9 + dir * 7, 11, BRASS[2]);
  g.line(9 - dir * 6, 8, 9 + dir * 7, 12, BRASS[1]);
  g.line(9 - dir * 5, 6, 9 - dir * 1, 7, BRASS[3]);
  g.rect(9 + dir * 7 - 1, 10, 2, 3, BRASS[0]);
  outlineLit(g);
  rimeTops(g, 51, 0.7);
  footShadow(g, 1);
  return done(g);
}

function hourBoard() {
  const g = new Grid(18, 32);
  g.rect(8, 10, 2, 21, WOOD[2]); g.rect(8, 10, 1, 21, WOOD[3]);
  g.rect(2, 4, 14, 8, WOOD[3]); g.rect(2, 4, 14, 1, WOOD[4]); g.rect(2, 11, 14, 1, WOOD[1]);
  g.rect(8, 6, 2, 3, WOOD[1]); // the worn spot where it's knocked
  g.line(4, 5, 4, 10, WOOD[2]); g.line(13, 5, 13, 10, WOOD[2]);
  // The little mallet on its cord.
  g.line(14, 12, 15, 18, STRAW[2]);
  g.rect(13, 18, 5, 3, WOOD[4]); g.rect(15, 21, 1, 4, WOOD[2]);
  outlineLit(g);
  snowCap(g, 61, 1);
  footShadow(g, 1);
  return done(g);
}

function pigeons(f = 0) {
  const g = new Grid(36, 12);
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x = 3 + i * 7 + (f === 1 && i >= 2 ? 2 : 0) + (f >= 2 ? 1 : 0);
    const bob = (i + f) % 3 === 0 ? 1 : 0;
    g.oval(x, 7 + bob, 3, 2, PIGEON[1]);
    g.oval(x + 2, 4 + bob, 1, 1, PIGEON[2]);
    g.set(x + 2, 6 + bob, PIGEON[3]);
    g.set(x + 3, 4 + bob, OUT); g.set(x + 4, 4 + bob, '#c8a080');
    g.rect(x - 3, 7 + bob, 2, 1, PIGEON[0]);
    g.set(x, 10, '#c86a6a'); g.set(x + 1, 10, '#c86a6a');
  }
  g.outline(OUT);
  return done(g);
}

function kettle() {
  const g = new Grid(18, 16);
  // A kettle on a stone ledge, tipped to pour; the tea a brown icicle from the spout down to a cup.
  g.rect(0, 14, 18, 2, STONE[2]);
  g.oval(6, 7, 4, 3, IRON[2]); g.rect(3, 7, 7, 3, IRON[2]); g.rect(4, 4, 4, 1, IRON[3]);
  g.line(9, 6, 12, 4, IRON[2]);
  g.line(12, 5, 13, 12, '#8a5a2a'); g.set(12, 6, '#a87440'); g.set(13, 9, '#c89a60');
  g.rect(11, 11, 5, 3, PAPER[2]); g.rect(12, 11, 3, 1, '#8a5a2a');
  g.line(3, 4, 6, 1, IRON[1]); g.line(6, 1, 8, 3, IRON[1]);
  outlineLit(g);
  rimeTops(g, 71, 0.8);
  return done(g);
}

function streamers(f = 0) {
  const g = new Grid(30, 16);
  const cols = [RED[2], GOLD[2], BLUE[2], PLUM[1]];
  for (let k = 0; k < 4; k++) {
    const y = 3 + k * 3;
    for (let x = 2; x < 28; x++) {
      const wave = Math.round(Math.sin(x * 0.5 + f * 1.6 + k) * 1);
      if (x > 22 + k && r(x + k * 9) < 0.5) continue;
      g.set(x, y + wave, cols[k]);
    }
  }
  g.rect(0, 2, 3, 13, STONE[2]);
  return done(g);
}

function merlons() {
  const g = new Grid(32, 14);
  for (const x0 of [2, 18]) {
    g.rect(x0, 3, 12, 11, STONE[2]);
    g.rect(x0, 3, 12, 1, STONE[3]); g.rect(x0 + 11, 3, 1, 11, STONE[1]);
    g.rect(x0, 8, 12, 1, STONE[1]);
  }
  outlineLit(g);
  snowCap(g, 81, 2);
  return done(g);
}

// A cooking fire down in the town (seen from the wall: small, warm, a wisp of smoke going up).
function townFire(f = 0) {
  const g = new Grid(12, 22);
  for (let k = 0; k < 4; k++) {
    const y = 10 - k * 3 - (f % 2);
    g.oval(6 + Math.round(Math.sin(k + f) * 1.5), y, 2 + (k > 1 ? 1 : 0), 1, SMOKE[k % 2]);
  }
  g.rect(3, 19, 6, 2, WOOD[1]);
  g.oval(6, 18, 2, 2, FIRE[1]);
  g.set(6, 16 - (f % 2), FIRE[2]); g.set(5, 17, FIRE[2]); g.set(7, 17 + (f % 2), FIRE[3]);
  return done(g);
}

// =====================================================================
// THE PLUM GARDEN
// =====================================================================
// An old plum tree: a short black crooked trunk, branches that go off at elbows, and blossom all along them in
// small knots, frosted white on top. `kind` 0 and 1 are two shapes, 2 the tallest. `lit`: the frost gone off the
// blossom nearest a lit pot (darker, wetter pinks).
function plum(kind = 0, lit = false) {
  const tall = kind === 2;
  const W = 44;
  const H = tall ? 64 : 52;
  const g = new Grid(W, H);
  const baseX = 22 + (kind === 1 ? 3 : 0);
  // The trunk: leaning, then elbowing back.
  const bends = tall ? [[baseX, H - 2], [baseX - 3, H - 14], [baseX + 2, H - 26], [baseX - 1, H - 36]] : [[baseX, H - 2], [baseX + (kind ? -4 : 3), H - 12], [baseX + (kind ? 1 : -2), H - 22]];
  for (let i = 0; i + 1 < bends.length; i++) g.thick(bends[i][0], bends[i][1], bends[i + 1][0], bends[i + 1][1], i === 0 ? 5 : 4, BARK[1]);
  const top = bends[bends.length - 1];
  // Branches: crooked, each with a kink.
  const limbs = [];
  const nL = tall ? 7 : 6;
  for (let i = 0; i < nL; i++) {
    const from = bends[1 + (i % (bends.length - 1))];
    const ang = -Math.PI / 2 + (i / (nL - 1) - 0.5) * 2.9 + (r(i * 7.3 + kind) - 0.5) * 0.7;
    const len = 12 + r(i * 3.9 + kind) * (tall ? 12 : 9);
    const mid = [from[0] + Math.cos(ang) * len * 0.55, from[1] + Math.sin(ang) * len * 0.55];
    const ang2 = ang + (r(i * 2.1) - 0.5) * 1.1;
    const end = [mid[0] + Math.cos(ang2) * len * 0.5, mid[1] + Math.sin(ang2) * len * 0.5];
    g.thick(from[0], from[1], mid[0], mid[1], 2, BARK[2]);
    g.line(mid[0], mid[1], end[0], end[1], BARK[2]);
    limbs.push([from, mid, end]);
  }
  g.thick(top[0], top[1], top[0] + 1, top[1] - 6, 2, BARK[2]);
  // Bark light along the trunk's left side.
  for (let y = top[1]; y < H - 2; y += 3) for (let x = 0; x < W; x++) if (g.get(x, y) === BARK[1] && !g.get(x - 1, y)) { g.set(x, y, BARK[3]); break; }
  // Twigs: two or three short crooked ones off every limb, so the crown is a tangle, not a hand of fingers.
  const twigs = [];
  limbs.forEach(([a, b, c], i) => {
    for (let t = 0; t < 3; t++) {
      const from = t === 0 ? b : [b[0] + (c[0] - b[0]) * 0.6, b[1] + (c[1] - b[1]) * 0.6];
      const ang = Math.atan2(c[1] - b[1], c[0] - b[0]) + (t % 2 ? 1 : -1) * (0.7 + r(i * 5.7 + t) * 0.6);
      const len = 4 + r(i * 1.9 + t * 3.1 + kind) * 6;
      const end = [from[0] + Math.cos(ang) * len, from[1] + Math.sin(ang) * len];
      g.line(from[0], from[1], end[0], end[1], BARK[2]);
      twigs.push([from, end]);
    }
  });
  // Blossom: loose clouds of single flowers along the twigs and limb ends (scattered, never a solid blob),
  // pink-white, frost on their tops.
  const pinks = lit ? [PLUM[0], PLUM[1], PLUM[2]] : [PLUM[1], PLUM[2], PLUM_WHITE[0]];
  let n = 0;
  const flower = (x, y) => {
    const c = pinks[n % 3];
    g.set(x, y, c); g.set(x + 1, y, c); g.set(x, y + 1, c);
    if (r(n * 0.73 + kind) < 0.5) g.set(x + 1, y + 1, pinks[0]);
    n++;
  };
  const cloud = (cx, cy, rad, count) => {
    for (let k = 0; k < count; k++) {
      const a = r(n * 2.31 + k * 7.7 + kind) * Math.PI * 2;
      const d = Math.sqrt(r(n * 1.17 + k * 3.3 + kind)) * rad;
      flower(Math.round(cx + Math.cos(a) * d * 1.3), Math.round(cy + Math.sin(a) * d));
    }
  };
  for (const [, b, c] of limbs) { cloud(c[0], c[1], 5, 9); cloud((b[0] + c[0]) / 2, (b[1] + c[1]) / 2, 4, 5); }
  for (const [, e] of twigs) cloud(e[0], e[1], 3.5, 5);
  g.oval(top[0], top[1] - 6, 3, 2, pinks[1]);
  outlineLit(g);
  // Frost on the blossom's tops (gone where a pot warms it).
  if (!lit) rimeTops(g, 91 + kind, 0.6);
  // The foot: a ring of raked gravel and snow.
  g.oval(baseX, H - 2, 6, 1, SNOW[1]);
  footShadow(g, 1);
  return done(g);
}

function pot(f = -1) {
  const g = new Grid(16, 22);
  // A squat clay pot on three stubby feet, a lid with vents, the charcoal showing through them when lit.
  g.oval(8, 15, 5, 4, CLAY[2]);
  g.rect(3, 12, 11, 4, CLAY[2]);
  g.rect(3, 12, 11, 1, CLAY[3]); g.rect(12, 13, 1, 5, CLAY[1]);
  g.rect(4, 11, 9, 1, CLAY[1]); g.rect(6, 10, 5, 1, CLAY[2]);
  g.set(4, 20, CLAY[0]); g.set(12, 20, CLAY[0]); g.set(8, 20, CLAY[0]);
  for (const x of [5, 8, 11]) g.set(x, 15, f >= 0 ? EMBER[2 + ((x + f) % 2)] : CLAY[0]);
  if (f >= 0) {
    // Heat shimmer, a curl of smoke.
    g.set(8, 8 - (f % 2), EMBER[3]); g.set(7, 9, EMBER[2]);
    for (let k = 0; k < 3; k++) g.set(8 + Math.round(Math.sin(f + k) * 1.5), 6 - k * 2 - (f % 2), SMOKE[0]);
  }
  outlineLit(g);
  if (f < 0) rimeTops(g, 101, 0.7);
  footShadow(g, 1);
  return done(g);
}

// The rounded drift against the wall with a pot's handle just showing; dug ('dig' half, 'dug' scuffed flat).
function potDrift(stage = 0) {
  const g = new Grid(20, 14);
  if (stage < 2) {
    const h = stage ? 3 : 5;
    g.oval(10, 13 - h + 1, 8, h, SNOW[2]);
    g.oval(8, 13 - h, 5, h - 2, SNOW[3]);
    g.rect(3, 13, 14, 1, SNOW[0]);
    // The handle (a clay loop) poking out of the top.
    g.set(12, 13 - h * 2 + 1, CLAY[2]); g.set(13, 13 - h * 2, CLAY[2]); g.set(14, 13 - h * 2 + 1, CLAY[2]);
    if (stage) { g.rect(5, 9, 3, 2, SNOW[0]); g.set(15, 12, SNOW[1]); g.set(4, 12, SNOW[3]); }
  } else {
    g.oval(10, 12, 8, 1, SNOW[1]);
    g.oval(4, 11, 2, 1, SNOW[2]); g.oval(16, 11, 2, 1, SNOW[2]);
    g.rect(8, 12, 4, 1, '#8a8478');
  }
  return done(g);
}

function basin() {
  const g = new Grid(18, 16);
  g.rect(6, 9, 6, 6, STONE[1]); g.rect(4, 14, 10, 2, STONE[1]);
  g.oval(9, 7, 7, 3, STONE[2]);
  g.oval(9, 6, 5, 2, '#a9c2d2'); g.set(7, 6, '#e4eef4'); g.set(8, 5, '#ffffff');
  outlineLit(g);
  rimeTops(g, 111, 0.6);
  footShadow(g, 1);
  return done(g);
}

function barrow() {
  const g = new Grid(30, 18);
  g.poly([[4, 6], [22, 6], [19, 13], [6, 13]], WOOD[3]);
  g.rect(4, 6, 18, 1, WOOD[4]);
  g.oval(12, 6, 6, 3, STRAW[1]); g.oval(11, 5, 4, 2, STRAW[2]);
  g.line(19, 10, 28, 7, WOOD[2]); g.line(19, 12, 28, 9, WOOD[2]);
  g.oval(6, 14, 3, 3, WOOD[1]); g.set(6, 14, IRON[2]);
  g.line(15, 13, 16, 17, WOOD[1]);
  outlineLit(g);
  snowCap(g, 121, 1);
  footShadow(g, 1);
  return done(g);
}

function coldFrame() {
  const g = new Grid(34, 16);
  g.poly([[2, 9], [31, 5], [31, 14], [2, 14]], WOOD[2]);
  // Glass panes, rimed, one propped a crack open with a purse just showing under it.
  for (let k = 0; k < 3; k++) {
    const x0 = 3 + k * 10;
    g.poly([[x0, 9 - k * 1.3], [x0 + 9, 8 - k * 1.3], [x0 + 9, 12], [x0, 12]], k === 1 ? GLASS[0] : GLASS[1]);
    g.line(x0 + 1, 9 - k, x0 + 7, 8 - k, GLASS[2]);
  }
  g.rect(15, 11, 3, 2, BRASS[2]);
  g.rect(2, 13, 30, 1, WOOD[1]);
  outlineLit(g);
  rimeTops(g, 131, 0.9);
  footShadow(g, 1);
  return done(g);
}

function bench() {
  const g = new Grid(30, 12);
  g.rect(3, 3, 24, 4, STONE[3]); g.rect(3, 3, 24, 1, STONE[4]); g.rect(3, 6, 24, 1, STONE[1]);
  g.rect(5, 7, 4, 4, STONE[1]); g.rect(21, 7, 4, 4, STONE[1]);
  outlineLit(g);
  snowCap(g, 141, 1);
  return done(g);
}

function robin(f = 0) {
  const g = new Grid(10, 10);
  const b = f % 2;
  g.oval(5, 6 + b, 3, 2, WOOD[3]);
  g.oval(6, 6 + b, 2, 1, '#d86a3a');
  g.oval(6, 3 + b, 2, 2, WOOD[3]); g.set(7, 3 + b, '#d86a3a');
  g.set(6, 2 + b, OUT); g.set(8, 3 + b, IRON[1]);
  g.line(1, 5 + b, 2, 7 + b, WOOD[2]);
  g.set(5, 9, IRON[1]); g.set(6, 9, IRON[1]);
  g.outline(OUT);
  return done(g);
}

function petalFall(f = 0) {
  const g = new Grid(16, 40);
  const y = 2 + f * 4;
  const x = 8 + Math.round(Math.sin(f * 1.1) * 4);
  g.set(x, y, PLUM[2]); g.set(x + (f % 2 ? 1 : -1), y, PLUM[1]); g.set(x, y + 1, PLUM[3]);
  return done(g);
}

function sacking() {
  const g = new Grid(18, 34);
  g.rect(8, 22, 3, 11, BARK[1]);
  g.poly([[3, 26], [5, 4], [9, 1], [13, 4], [15, 26]], STRAW[1]);
  for (let y = 6; y < 26; y += 4) g.line(4, y + 1, 14, y, STRAW[0]);
  g.line(9, 2, 9, 25, STRAW[2]);
  g.rect(5, 12, 9, 1, WOOD[1]); g.rect(4, 20, 11, 1, WOOD[1]);
  g.set(14, 12, WOOD[1]); g.set(15, 13, WOOD[1]);
  outlineLit(g);
  snowCap(g, 151, 1);
  footShadow(g, 1);
  return done(g);
}

// --- The pictures ---
export const CWP_PROP_SPRITES = {
  cwp_tooth_a: tooth(0), cwp_tooth_b: tooth(1), cwp_tooth_c: tooth(2),
  cwp_post: post(),
  cwp_boat: boat(),
  cwp_supper: supper(),
  cwp_crate: crate(),
  cwp_carp_tail: carpTail(),
  cwp_reeds: reeds(),
  cwp_reeds_b: flipRows(reeds()),
  cwp_ducks: ducks(0),
  cwp_stub_cat: stubCat(0),
  cwp_ice_crack: iceCrack(),
  cwp_drift: drift(32),
  cwp_drift_b: drift(20),
  cwp_gate_shut: gate(false),
  cwp_gate_up: gate(true),
  cwp_windlass: windlass(),
  cwp_sentry_box: sentryBox(),
  cwp_notice: notice(),
  cwp_slit: slit(),
  cwp_owl: owl(0),
  cwp_nest: nest(),
  cwp_sparrows: sparrows(0),
  cwp_turret: turret(),
  cwp_snowman: snowman(),
  cwp_spyglass: spyglass(0),
  cwp_hour_board: hourBoard(),
  cwp_pigeons: pigeons(0),
  cwp_kettle: kettle(),
  cwp_streamers: streamers(0),
  cwp_merlons: merlons(),
  cwp_town_fire: townFire(0),
  cwp_plum: plum(0),
  cwp_plum_b: plum(1),
  cwp_plum_tall: plum(2),
  cwp_plum_warm: plum(0, true),
  cwp_plum_b_warm: plum(1, true),
  cwp_plum_tall_warm: plum(2, true),
  cwp_pot: pot(-1),
  cwp_pot_lit: pot(0),
  cwp_pot_drift: potDrift(0),
  cwp_pot_drift_dig: potDrift(1),
  cwp_pot_drift_dug: potDrift(2),
  cwp_basin: basin(),
  cwp_barrow: barrow(),
  cwp_cold_frame: coldFrame(),
  cwp_bench: bench(),
  cwp_robin: robin(0),
  cwp_petal_fall: petalFall(0),
  cwp_sacking: sacking(),
};

// --- Animations (named after the export: CWP_DUCKS_SPRITES is 'cwp_ducks') ---
export const CWP_DUCKS_SPRITES = frames([0, 0, 1, 1, 2, 2, 1, 0].map((f) => ducks(f)));
export const CWP_STUB_CAT_SPRITES = frames([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((f) => stubCat(f)));
export const CWP_OWL_SPRITES = frames([0, 0, 0, 0, 0, 1, 1, 0].map((f) => owl(f)));
export const CWP_SPARROWS_SPRITES = frames([0, 1, 0, 1].map((f) => sparrows(f)));
export const CWP_SPYGLASS_SPRITES = frames([0, 0, 0, 1, 1, 1].map((f) => spyglass(f)));
export const CWP_PIGEONS_SPRITES = frames([0, 0, 1, 2, 2, 2].map((f) => pigeons(f)));
export const CWP_STREAMERS_SPRITES = frames([0, 1, 2, 3].map((f) => streamers(f)));
export const CWP_TOWN_FIRE_SPRITES = frames([0, 1, 2, 3].map((f) => townFire(f)));
export const CWP_POT_LIT_SPRITES = frames([0, 1, 2, 3].map((f) => pot(f)));
export const CWP_ROBIN_SPRITES = frames([0, 0, 1, 0, 1, 1].map((f) => robin(f)));
export const CWP_PETAL_FALL_SPRITES = frames([0, 1, 2, 3, 4, 5, 6, 7, 8].map((f) => petalFall(f)));

export const CWP_FOOTPRINTS = {
  cwp_boat: 3, cwp_ducks: 2, cwp_stub_cat: 3, cwp_ice_crack: 4, cwp_drift: 2, cwp_gate_shut: 4, cwp_gate_up: 4,
  cwp_windlass: 2, cwp_turret: 2, cwp_pigeons: 2, cwp_streamers: 2, cwp_merlons: 2, cwp_plum: 2, cwp_plum_b: 2,
  cwp_plum_tall: 2, cwp_plum_warm: 2, cwp_plum_b_warm: 2, cwp_plum_tall_warm: 2, cwp_barrow: 2, cwp_cold_frame: 2,
  cwp_bench: 2,
};
