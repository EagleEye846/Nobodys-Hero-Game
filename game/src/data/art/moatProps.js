// Props for Chapter 7's THE MOAT (area 10, rooms `mt_*`): the fishing outskirts outside Whitewall's walls. Salt
// and stone, bright and breezy: blue shutters and window boxes, striped awnings and fish stalls, nets drying on
// poles, cork and glass floats, lobster pots, bollards and rope, wash-tubs and flat boats, the locks' gates and
// wheels, line posts and wall hooks for the hook lines, pegged washing, festival crates and bunting, lanterns
// (every one on its own hook, bracket or post), the signal mast, gulls perched and gliding, the Old Brolly
// Society's fish-box stage and board, and the odd things the rooms ask for (the grate, the goldfish ponds' bits,
// the lock-man's house inside). Drawn with ashProps.js's painter (its palette), 16 pixels to a tile, standing on
// the bottom edge and centred over the footprint. Every id starts `mtp_`. (draft, 11 Dec 2026)
//
// Placing them (footprints in MTP_FOOTPRINTS; everything standing is solid unless it says
// `walkable: true, decor: true`; flat things also `flat: true`):
// - On a house wall (put them ON the wall tile, `walkable: true, decor: true`): `mtp_shutters_open`,
//   `mtp_shutters_shut`, `mtp_window_box`, `mtp_wall_hook` (an iron eye on a plate: where a hook line ties on),
//   `mtp_lantern_hook` (a paper lantern hanging from an iron bracket; animation 'mtp_lantern_hook'),
//   `mtp_banner` (a long blue banner on a pole bracket), `mtp_washing_wall` (2: a line along the wall on two
//   hooks, pegged shirts), `mtp_ladder` (a ladder leaning on the wall, standing on the floor row below:
//   place it on the floor row, `walkable: true, decor: true`), `mtp_grate` (2: the culvert grate in a wall's foot).
//   On a roof: `mtp_chimney` (1), `mtp_chimney_pair` (1).
// - Quay and street: `mtp_bollard`, `mtp_bollard_rope` (1, solid), `mtp_rope_coil` (flat), `mtp_capstan` (1),
//   `mtp_tar_barrel` (1), `mtp_lobster_pot` (1), `mtp_lobster_pots` (1, a stack), `mtp_floats_cork` (1, a heap),
//   `mtp_floats_glass` (1, a net of glass floats), `mtp_fish_box` (1, a box of fish on ice),
//   `mtp_crate` (1, stamped FESTIVAL), `mtp_crates` (2, a stack), `mtp_lantern_cart` (2, a handcart of lanterns),
//   `mtp_planter_pot` (1, a pot of rosemary by a door).
// - Stalls: `mtp_awning` (2, a blue-and-white awning on two poles), `mtp_fish_stall` (3, a counter under an
//   awning, fish on ice, brass scales: Mother Sprat's), `mtp_tackle_stall` (3, rods and floats hung up).
// - Nets: `mtp_net_poles` (2, a net hung between two poles: solid at both poles), `mtp_net_poles_wide` (3),
//   `mtp_net_heap` (1, a pile of net and floats). Animations 'mtp_net_poles', 'mtp_net_poles_wide' (a slow sway).
// - Lines (the hook-line engine draws its own posts and ropes; these are the looks to stand beside them, or for
//   rooms without the engine): `mtp_line_post` (1, a tall pole, a cleat and a pennant; animation
//   'mtp_line_post'), `mtp_streamer_posts` (3, two posts with a streamer line between, pennants; animation
//   'mtp_streamer_posts'), `mtp_washing` (3, a washing line on two props with sheets and shirts pegged on;
//   animation 'mtp_washing'), `mtp_bunting_poles` (3, bunting strung between two poles).
// - Lanterns: `mtp_lantern_post` (1, an iron post with a crook arm and a lantern; animation 'mtp_lantern_post').
// - Water: `mtp_tub` (1, a wash-tub boat on the water), `mtp_flat_boat` (3, a flat-bottomed punt, pole laid in
//   it), `mtp_boat_slip` (2, a boat pulled up on the shingle), `mtp_raft` (2, the lock's work-raft),
//   `mtp_pontoon_post` (1, a mooring post on a pontoon). Put boats on water tiles (`walkable: true, decor: true`
//   for a moored one you can't step on; the lock engine moves rafts).
// - Locks: `mtp_lock_gate_4` / `mtp_lock_gate_6` (4 or 6 tiles: two timber leaves meeting in the middle, a plank
//   walk on top with a rail, rime along the top edge, the balance beams sticking out onto the quay either side:
//   put it on the chamber's end row, `walkable: true` if you can cross its walk), `mtp_lock_gate_4_open` /
//   `_6_open` (the leaves folded back into their recesses: only the beams show). `mtp_lock_wheel` (1, an iron
//   wheel on a stone step; animation 'mtp_lock_wheel' while it turns). `mtp_lock_marker` (1, a depth board
//   with painted marks, standing in the water at the chamber's side).
// - The sea wall: `mtp_signal_mast` (1, very tall: a mast with a yard, flags and halyards on a stone foot;
//   animation 'mtp_signal_mast'), `mtp_drain_spout` (1, on a wall face: a stone spout, a drip),
//   `mtp_nest` (1, a gull's nest with a spoon in it, on a ledge).
// - Gulls (`walkable: true, decor: true`): `mtp_gull` (perched: looks round, opens its beak; animation 'mtp_gull'),
//   `mtp_gull_post` (1, a gull on a short post, solid), `mtp_gull_glide` (in the air, wings out; animation
//   'mtp_gull_glide': put it anywhere, it floats over everything; give it `flat: false` and a `wander` if the
//   room wants it to move).
// - The Society (mt_11): `mtp_fishbox_stage` (3, a stage of fish boxes with bunting), `mtp_society_board` (2, the
//   hand-painted board on two legs: give it `text`), `mtp_chair` (1, a folding chair), `mtp_brolly_painting` (1, a
//   painting of a paper umbrella with one eye, propped on an easel).
// - The ponds (mt_10): `mtp_lily` (flat on water), `mtp_reeds` (decor), `mtp_rill_bridge` (2, flat: the footbridge over mt_10's rill, north-south), `mtp_pond_bridge` (2, a foot-high arched
//   bridge: `walkable: true`), `mtp_grave` (1, a pebble headstone, flat), `mtp_bowl_plinth` (1, the raised stone
//   bowl with its rosette), `mtp_willow` (2), `mtp_potting_shed` (3).
// - Trees and green: `mtp_fig` (2, a fig pushing up through the cobbles), `mtp_tamarisk` (2, a wind-bent shore
//   tree), `mtp_sea_kale` (flat), `mtp_thrift` (flat; white sea campion, not pink).
// - The gate (mt_12): `mtp_gate_doors` (3, two enormous doors, one open: `walkable: true, solidSides: 16`).
// - Inside the lock-man's house (mt_8): `mtp_stove` (1, kettle on it), `mtp_armchair` (1), `mtp_ledgers` (2, a
//   wall of ledgers), `mtp_bed` (2), `mtp_field_picture` (1, a picture of a field over a nailed shutter, on the
//   wall), `mtp_knot_string` (1, the knotted string by the door, on the wall), `mtp_table` (2).
// - Life (`flat: true, walkable: true, decor: true`): `mtp_puddle`, `mtp_wrack` (a line of weed), `mtp_crab_shell`,
//   `mtp_fish_bones`.
// - `mtp_body_2` / `_3` / `_4`: nothing to see, collision behind big things.

import { AR_PALETTE, Grid, roll } from './ashProps.js';

export const MTP_PALETTE = AR_PALETTE;

// --- Colours ---
const OUT = '#1c2029';
const WOOD = ['#3a2c24', '#55402f', '#6f563f', '#8a6f52', '#a68a6a'];
const DRIFT = ['#5e5a52', '#7a7468', '#958e80', '#b1aa9a'];       // grey weathered wood
const TARRED = ['#1f1b1a', '#2e2826', '#433b36'];
const IRON = ['#25262c', '#3a3c44', '#565a64', '#7a7f8a'];
const STONE = ['#7e7b74', '#999690', '#b3b0a7', '#c8c5bc', '#dcd9d0'];
const LIME = ['#c9ccd4', '#e2dfd6', '#f2efe8', '#fbfaf6'];
const BLUE = ['#1d4e86', '#2a69ad', '#3c84c6', '#6aa8dc', '#a8d0ee'];
const NAVY = ['#1a2c4e', '#24406a', '#335888'];
const WHITE = ['#c8d0da', '#e4e8ee', '#f6f8fa'];
const RED = ['#8a2a24', '#c0402f', '#e0644a'];
const YELLOW = ['#b8861e', '#e8b830', '#f6d868'];
const GREEN = ['#2e5a2a', '#447a36', '#5e9a44', '#80b858', '#a4cc74'];
const ROPE = ['#7a6240', '#9c8256', '#bca26e', '#d4bf8c'];
const NET = ['#4e6274', '#6a8094', '#8aa0b2', '#aabdcc'];
const CORK = ['#7a4a26', '#a0663a', '#c08452', '#d8a470'];
const GLASSF = ['#2f6f6a', '#4a9a8c', '#7cc4b0', '#c8eee2'];   // sea-green glass
const GLASSB = ['#2a5a8a', '#4682b8', '#7ab0dc', '#d0e8f8'];   // blue glass
const GULL = { white: '#f6f8f8', shade: '#d4dce2', back: '#9aa8b6', backLo: '#7a8898', tip: '#22262c', beak: '#f0c030', spot: '#d04030', leg: '#e09a5a', eye: '#1a1a1a' };
const FISH = ['#5a7080', '#8aa2b2', '#c8d8e0', '#e8f0f4'];
const ICE = ['#cfe2ee', '#e2eef6', '#f4fafe'];
const PAPER = ['#d8c8a0', '#f0e4c0', '#fff6dc'];
const GLOW = ['#f0a040', '#ffd070', '#fff0b0'];
const WATER = ['#2a6a8c', '#3a82a4', '#58a0be', '#8cc4da'];
const MOATW = ['#2b5f58', '#3a776b', '#568f80'];
const MUD = ['#554a3e', '#6d6152'];
const ORANGE = ['#c05a1a', '#e8802a', '#f8a848'];
const BRASS = ['#7a5a1e', '#b88a2e', '#e2c060'];
const BARK = ['#3a2e28', '#54443a', '#6e5c4e'];
const FIG = ['#2e4a26', '#3e6232', '#527c40', '#6a9650'];
const WILLOW = ['#3e5a2a', '#56783a', '#709650', '#90b468'];
const TAMA = ['#3a5236', '#4e6a46', '#688656', '#86a26a'];

const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Neatness helpers (draft, 13 Dec 2026 sprite pass) ---
// The outline lighter where it faces the light (top and left edges), the usual dark elsewhere.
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
// A soft contact shadow: fills gaps between legs on the bottom rows (the sun shadow comes from shadows.js).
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
// 0 dark .. 3 lit, from the top left, for round things.
function lightAt(nx, ny) {
  const l = -nx * 0.55 - ny * 0.8;
  return l > 0.45 ? 3 : l > -0.05 ? 2 : l > -0.6 ? 1 : 0;
}

// --- Small painters ---
// A wooden pole, its foot tarred, a cap on top.
function pole(g, x, top, bottom, { w = 2, wood = WOOD, tar = true, cap = true } = {}) {
  g.rect(x, top, w, bottom - top, wood[2]);
  g.rect(x, top, 1, bottom - top, wood[3]);
  if (w > 1) g.rect(x + w - 1, top, 1, bottom - top, wood[1]);
  if (tar) g.rect(x, bottom - 5, w, 5, TARRED[1]);
  if (tar) g.rect(x, bottom - 5, 1, 5, TARRED[2]);
  if (cap) g.rect(x - (w > 2 ? 0 : 0), top, w, 1, wood[4]);
}
// A rope hanging between two points, sagging.
function sagLine(g, x0, y0, x1, y1, sag, c) {
  const steps = Math.max(2, Math.abs(x1 - x0));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
    g.set(x, y, c);
  }
}
const sagY = (x0, y0, x1, y1, sag, x) => {
  const t = (x - x0) / (x1 - x0);
  return y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
};
// Rime on the top edges of what's drawn (white with a blue under it).
function rimeOn(g, x0, x1, seed, chance = 0.8) {
  for (let x = x0; x < x1; x++) {
    if (r(seed + x) > chance) continue;
    for (let y = 0; y < g.h; y++) {
      const c = g.get(x, y);
      if (!c || c === OUT) continue;
      g.set(x, y, ICE[2]);
      if (r(seed + x * 5) < 0.5) g.set(x, y + 1, ICE[0]);
      break;
    }
  }
}
// A little striped pennant hanging from a line at (x, y).
function pennant(g, x, y, c, f = 0) {
  const lean = f % 2;
  g.set(x, y, c);
  g.set(x + 1, y, c);
  g.set(x, y + 1, c);
  g.set(x + 1 + lean, y + 1, c);
  g.set(x + lean, y + 2, c);
}
const PENNANTS = [BLUE[2], WHITE[2], YELLOW[1], RED[1], BLUE[0], WHITE[1]];

// A gull, standing, `look` 0 ahead, 1 turned, 2 beak open (calling), 3 preening. Drawn at (ox, oy) = its feet.
function gullStanding(g, ox, oy, look = 0, flip = false) {
  const s = flip ? -1 : 1;
  const P = (x, y, c) => g.set(ox + x * s, oy + y, c);
  // Legs.
  P(-1, -1, GULL.leg); P(1, -1, GULL.leg); P(-1, 0, GULL.leg); P(2, 0, GULL.leg); P(-2, 0, GULL.leg);
  // Body: white breast, grey back and wing, black tips over the tail.
  for (let y = -8; y <= -2; y++) {
    for (let x = -5; x <= 4; x++) {
      const dx = x / 5;
      const dy = (y + 5) / 3.6;
      if (dx * dx + dy * dy > 1) continue;
      P(x, y, y > -4 && x > -2 ? GULL.shade : GULL.white);
    }
  }
  for (let x = -5; x <= 2; x++) for (let y = -7; y <= -4; y++) if ((x + 5) / 7 + (y + 7) / 6 < 1.6 && x < 2) P(x, y, y === -7 ? GULL.back : GULL.backLo);
  for (let x = -5; x <= 2; x++) P(x, -7, GULL.back);
  P(-6, -5, GULL.tip); P(-7, -5, GULL.tip); P(-6, -4, GULL.tip); P(-5, -4, GULL.white); P(-7, -6, GULL.tip);
  // Head.
  const hx = look === 3 ? -2 : 3;
  const hy = look === 3 ? -9 : -10;
  for (let y = -2; y <= 1; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4) P(hx + x, hy + y, GULL.white);
  if (look === 3) {
    P(hx - 1, hy, GULL.eye); P(hx - 3, hy + 1, GULL.beak); P(hx - 2, hy + 1, GULL.beak);
  } else {
    P(hx + (look === 1 ? 0 : 1), hy - 1, GULL.eye);
    P(hx + 3, hy, GULL.beak); P(hx + 4, hy, GULL.beak); P(hx + 3, hy + 1, look === 2 ? null : GULL.beak); P(hx + 4, hy + 1, GULL.spot);
    if (look === 2) { P(hx + 4, hy + 2, GULL.beak); P(hx + 3, hy + 2, GULL.spot); }
  }
}
function gullGliding(g, ox, oy, f = 0) {
  // Wings out in a long shallow M; `f` lifts and lowers the tips.
  const tip = [0, -2, -3, -1][f % 4];
  for (let side of [-1, 1]) {
    for (let k = 0; k <= 9; k++) {
      const y = oy + Math.round(k < 4 ? -k * 0.5 : -2 + (k - 4) * (tip / 5) - 0.2 * (k - 4));
      const x = ox + side * (k + 1);
      g.set(x, y, k > 7 ? GULL.tip : GULL.back);
      g.set(x, y + 1, k > 7 ? GULL.tip : k < 2 ? GULL.white : GULL.shade);
    }
  }
  g.rect(ox - 2, oy - 1, 5, 3, GULL.white);
  g.set(ox + 3, oy, GULL.white);
  g.set(ox + 4, oy, GULL.beak);
  g.set(ox + 3, oy - 1, GULL.white);
  g.set(ox - 3, oy, GULL.shade);
  g.set(ox - 4, oy + 1, GULL.white);
  g.set(ox + 3, oy - 1, GULL.eye);
}

// --- On the walls ---
function shutters(open) {
  const g = new Grid(20, 16);
  const wx = 7;
  const wy = 3;
  g.rect(wx - 1, wy - 1, 8, 11, LIME[0]);
  if (open) {
    g.rect(wx, wy, 6, 9, '#2e4a62');
    g.rect(wx, wy, 6, 2, '#1c2a3a');
    g.rect(wx + 1, wy + 2, 1, 5, '#7fb0cc');
    g.set(wx + 1, wy + 2, '#cfe8f4');
    g.rect(wx + 3, wy, 1, 9, LIME[2]);
    g.rect(wx, wy + 4, 6, 1, LIME[2]);
    for (const sx of [wx - 5, wx + 7]) {
      g.rect(sx, wy - 1, 4, 11, BLUE[1]);
      for (let k = 0; k < 11; k += 2) g.rect(sx, wy - 1 + k, 4, 1, BLUE[0]);
      g.rect(sx, wy - 1, 1, 11, BLUE[3]);
      g.set(sx + (sx < wx ? 3 : 0), wy + 4, IRON[1]);
    }
  } else {
    g.rect(wx - 1, wy - 1, 8, 11, BLUE[1]);
    for (let k = 0; k < 11; k += 2) g.rect(wx - 1, wy - 1 + k, 8, 1, BLUE[2]);
    g.rect(wx + 3, wy - 1, 1, 11, BLUE[0]);
    g.rect(wx - 1, wy - 1, 8, 1, BLUE[3]);
    g.set(wx + 4, wy + 4, BRASS[2]);
  }
  g.rect(wx - 2, wy + 10, 10, 1, LIME[3]);
  g.rect(wx - 2, wy + 11, 10, 1, LIME[0]);
  return g.rows();
}
function windowBox() {
  const g = new Grid(14, 9);
  g.rect(1, 5, 12, 3, WOOD[2]);
  g.rect(1, 5, 12, 1, WOOD[3]);
  g.rect(1, 7, 12, 1, WOOD[1]);
  for (let k = 0; k < 12; k++) {
    const h = 2 + Math.floor(r(k * 3 + 1) * 4);
    g.rect(1 + k, 5 - h, 1, h, GREEN[1 + (k % 3)]);
    if (r(k * 7 + 2) < 0.4) g.set(1 + k, 5 - h, k % 2 ? ORANGE[2] : RED[1]);
  }
  g.outline(OUT);
  return g.rows();
}
function wallHook() {
  const g = new Grid(10, 12);
  g.rect(2, 3, 6, 7, IRON[1]);
  g.rect(2, 3, 6, 1, IRON[2]);
  g.set(3, 4, IRON[3]); g.set(6, 8, IRON[3]);
  g.rect(4, 0, 2, 4, IRON[2]);
  g.rect(3, 0, 4, 1, IRON[3]);
  g.set(3, 1, IRON[2]); g.set(6, 1, IRON[2]);
  g.outline(OUT);
  // A rust run down the wall.
  g.set(5, 11, '#b08a6a');
  return g.rows();
}
function lanternHook(f = 0) {
  // An iron bracket out from the wall, a paper lantern hanging from its tip on a short cord.
  const g = new Grid(18, 26);
  g.rect(2, 2, 2, 7, IRON[1]); // wall plate
  g.set(2, 2, IRON[3]);
  g.line(3, 3, 14, 3, IRON[1]);
  g.line(4, 7, 12, 3, IRON[2]); // the brace
  g.set(14, 4, IRON[2]);
  const sw = [0, 1, 0, -1][f % 4];
  const cx = 14 + sw;
  g.line(14, 4, cx, 8, ROPE[0]);
  // The lantern: round paper, ribbed, warm.
  g.rect(cx - 2, 8, 5, 1, NAVY[1]);
  for (let y = 9; y <= 17; y++) {
    const w = Math.round(4 * Math.sqrt(1 - ((y - 13) / 5) ** 2));
    g.rect(cx - w, y, w * 2 + 1, 1, y % 3 === 0 ? PAPER[0] : PAPER[1]);
    if (w > 1) g.set(cx - w, y, PAPER[0]);
  }
  g.rect(cx - 1, 11, 2, 4, PAPER[2]);
  g.rect(cx - 2, 18, 5, 1, NAVY[1]);
  g.set(cx, 19, RED[1]); g.set(cx, 20, RED[1]); g.set(cx, 21, RED[0]);
  g.outline(OUT);
  return g.rows();
}
function banner() {
  const g = new Grid(14, 40);
  g.rect(1, 1, 12, 1, IRON[2]); // the pole bracket
  g.rect(0, 0, 2, 3, IRON[1]);
  g.rect(12, 0, 2, 3, IRON[1]);
  g.rect(2, 2, 10, 32, BLUE[1]);
  g.rect(2, 2, 2, 32, BLUE[2]);
  g.rect(10, 2, 2, 32, BLUE[0]);
  // A white wave and a gull painted on it.
  for (let x = 3; x < 11; x++) g.set(x, 20 + Math.round(Math.sin(x * 0.9) * 1.2), WHITE[2]);
  g.set(5, 12, WHITE[2]); g.set(6, 11, WHITE[2]); g.set(7, 12, WHITE[2]); g.set(8, 11, WHITE[2]); g.set(9, 12, WHITE[2]);
  // Swallowtail foot.
  g.rect(2, 34, 4, 3, BLUE[1]); g.rect(8, 34, 4, 3, BLUE[0]);
  g.set(2, 37, BLUE[1]); g.set(11, 37, BLUE[0]);
  g.outline(OUT);
  return g.rows();
}
function washingWall(f = 0) {
  const g = new Grid(32, 20);
  for (const hx of [1, 29]) { g.rect(hx, 2, 2, 2, IRON[2]); g.set(hx, 2, IRON[3]); }
  sagLine(g, 2, 3, 30, 3, 3, ROPE[2]);
  const things = [[5, 'shirt', BLUE[3]], [12, 'sock', RED[1]], [16, 'sock', WHITE[1]], [21, 'shirt', WHITE[2]], [27, 'cloth', YELLOW[2]]];
  for (const [x, kind, c] of things) {
    const y = Math.round(sagY(2, 3, 30, 3, 3, x)) + 1;
    const sw = (f + x) % 2;
    if (kind === 'shirt') { g.rect(x - 2, y, 6, 7, c); g.rect(x - 3, y, 1, 3, c); g.rect(x + 4, y, 1, 3, c); g.rect(x - 1, y + 7, 4, sw, c); }
    if (kind === 'sock') { g.rect(x, y, 2, 5, c); g.rect(x + (sw ? 1 : -1), y + 4, 2, 2, c); }
    if (kind === 'cloth') { g.rect(x - 2, y, 5, 6 + sw, c); }
    g.set(x, y - 1, WOOD[3]); g.set(x + 1, y - 1, WOOD[3]);
  }
  g.outline(OUT);
  return g.rows();
}
function ladder() {
  const g = new Grid(14, 40);
  for (const x of [2, 10]) { g.line(x, 39, x + 1, 0, WOOD[2]); g.line(x + 1, 39, x + 2, 0, WOOD[1]); }
  for (let y = 4; y < 38; y += 5) g.line(3, y, 11, y, WOOD[3]);
  g.outline(OUT);
  return g.rows();
}
function grate() {
  const g = new Grid(32, 24);
  // The arch in the wall's foot, dark water going in, iron bars, a padlock.
  g.rect(2, 8, 28, 16, STONE[2]);
  for (let x = 2; x < 30; x++) {
    const t = (x - 16) / 14;
    const top = 4 + Math.round(8 * (1 - Math.sqrt(Math.max(0, 1 - t * t))));
    g.rect(x, top, 1, 24 - top, STONE[2]);
  }
  for (let x = 5; x < 27; x++) {
    const t = (x - 16) / 11;
    const top = 8 + Math.round(7 * (1 - Math.sqrt(Math.max(0, 1 - t * t))));
    g.rect(x, top, 1, 24 - top, '#0f1a20');
    g.set(x, top, STONE[0]);
  }
  for (let y = 18; y < 24; y++) for (let x = 5; x < 27; x++) if (r(x * 3 + y) < 0.5) g.set(x, y, y % 2 ? MOATW[0] : '#1a3a36');
  for (let x = 7; x < 26; x += 3) { g.rect(x, 9, 1, 15, IRON[2]); g.set(x, 9, IRON[3]); }
  g.rect(5, 13, 22, 1, IRON[1]);
  g.rect(5, 19, 22, 1, IRON[1]);
  g.rect(15, 14, 3, 3, BRASS[1]); g.set(16, 13, BRASS[0]); g.set(16, 15, OUT);
  // Voussoirs.
  for (let a = 0; a <= 8; a++) {
    const t = a / 8;
    const x = Math.round(4 + t * 24);
    const y = 4 + Math.round(8 * (1 - Math.sin(Math.PI * t)));
    g.set(x, y, STONE[4]);
    g.set(x, y + 1, STONE[1]);
  }
  g.outline(OUT);
  return g.rows();
}
// (redrawn 13 Dec 2026 sprite pass: was a flat white box with an orange top) A lime-washed chimney stack: the
// front lit, a narrow right side in shade, stone quoins up the corners, a dripstone ledge near the top with its
// shadow under it, clay pots with rims and dark mouths, soot streaking down under them, lead flashing at the foot.
function chimney(pair) {
  const W = pair ? 16 : 12;
  const g = new Grid(W, 22);
  const x0 = 2;
  const fw = pair ? 10 : 6;          // the lit front face
  const x1 = x0 + fw;                // the shaded side starts here
  // Front and side.
  g.rect(x0, 7, fw, 13, LIME[2]);
  g.rect(x0, 7, 1, 13, LIME[3]);
  g.rect(x1, 7, 2, 13, LIME[0]);
  g.rect(x1, 7, 1, 13, '#b4b8c2');
  // Quoins: alternating stones up the left corner and the side edge.
  for (let y = 8; y < 19; y += 3) {
    g.rect(x0, y, (y / 3) % 2 < 1 ? 3 : 2, 2, STONE[3]); g.set(x0, y, STONE[4]);
    g.rect(x1, y + 1, 2, 2, STONE[1]);
  }
  // The ledge near the top: lit top, its shadow on the wall under it.
  g.rect(x0 - 1, 5, fw + 4, 2, STONE[3]); g.rect(x0 - 1, 5, fw + 3, 1, STONE[4]); g.set(x0 + fw + 2, 6, STONE[1]);
  g.rect(x0, 7, fw, 1, LIME[0]);
  // Soot under the pots.
  // Pots: clay, a rim, a dark mouth, lit on the left.
  const pots = pair ? [x0 + 1, x0 + 6] : [x0 + 1];
  for (const p of pots) {
    // a flared rim over a narrower round pot
    g.rect(p, 0, 4, 1, ORANGE[2]); g.set(p + 3, 0, ORANGE[1]);
    g.set(p + 1, 0, '#2a2220'); g.set(p + 2, 0, '#2a2220');
    g.rect(p + 1, 1, 2, 3, ORANGE[1]); g.set(p + 1, 1, ORANGE[2]); g.set(p + 2, 3, ORANGE[0]);
    g.rect(p, 4, 4, 1, ORANGE[0]); g.set(p, 4, ORANGE[1]);
    g.set(p + 1, 8, '#a0a2a8'); g.set(p + 2, 8, '#b8bac0'); g.set(p + 1, 9, '#b8bac0');
  }
  // Lead flashing where it meets the roof, stepped.
  g.rect(x0 - 1, 19, fw + 4, 3, '#6a7280'); g.rect(x0 - 1, 19, fw + 3, 1, '#8e96a2'); g.rect(x1, 20, 3, 2, '#525866');
  outlineLit(g);
  return g.rows();
}

// --- Quay and street ---
function bollard(rope) {
  const g = new Grid(14, 16);
  g.oval(7, 13, 5, 2, IRON[0]);
  g.rect(3, 5, 8, 9, IRON[1]);
  g.rect(3, 5, 2, 9, IRON[2]);
  g.set(4, 6, IRON[3]);
  g.oval(7, 4, 5, 2, IRON[1]);
  g.oval(7, 4, 4, 1, IRON[2]);
  g.set(5, 3, IRON[3]);
  if (rope) {
    for (let k = 0; k < 3; k++) { g.rect(2, 8 + k * 2, 10, 1, ROPE[1 + (k % 2)]); g.set(2 + k * 3, 9 + k * 2, ROPE[0]); }
    g.line(11, 10, 13, 15, ROPE[2]);
  }
  g.outline(OUT);
  rimeOn(g, 3, 11, 31, 0.4);
  return g.rows();
}
function ropeCoil() {
  const g = new Grid(16, 10);
  for (let k = 0; k < 4; k++) g.oval(8, 5, 7 - k * 1.5, 4 - k, ROPE[k % 2 ? 1 : 2]);
  g.oval(8, 5, 1, 1, ROPE[0]);
  for (let a = 0; a < 16; a++) g.set(8 + Math.round(Math.cos(a) * 5), 5 + Math.round(Math.sin(a) * 2.5), ROPE[0]);
  g.line(14, 6, 16, 9, ROPE[2]);
  g.outline(OUT);
  return g.rows();
}
function capstan() {
  const g = new Grid(20, 20);
  g.oval(10, 16, 7, 3, STONE[1]);
  g.rect(6, 6, 8, 11, WOOD[2]);
  g.rect(6, 6, 2, 11, WOOD[3]);
  g.rect(12, 6, 2, 11, WOOD[1]);
  for (let y = 8; y < 16; y += 3) g.rect(6, y, 8, 1, IRON[1]);
  g.oval(10, 5, 5, 2, WOOD[3]);
  g.oval(10, 5, 3, 1, WOOD[4]);
  g.line(0, 4, 19, 6, WOOD[2]); // the bar through it
  g.line(0, 3, 19, 5, WOOD[3]);
  g.outline(OUT);
  return g.rows();
}
function tarBarrel() {
  const g = new Grid(14, 18);
  g.rect(2, 3, 10, 14, TARRED[1]);
  g.rect(3, 3, 2, 14, TARRED[2]);
  g.rect(1, 6, 12, 1, IRON[2]);
  g.rect(1, 13, 12, 1, IRON[2]);
  g.oval(7, 3, 5, 2, TARRED[0]);
  g.oval(7, 3, 3, 1, '#111');
  g.set(9, 8, '#5a5048'); g.set(9, 9, '#5a5048'); // a drip of tar shine
  g.outline(OUT);
  return g.rows();
}
function lobsterPot(stack) {
  const g = new Grid(18, stack ? 24 : 14);
  const pot = (oy, ox) => {
    // A half-round creel: wooden base, hoops of withy, netting between.
    g.rect(ox + 1, oy + 9, 14, 3, WOOD[1]);
    g.rect(ox + 1, oy + 9, 14, 1, WOOD[3]);
    for (let x = 1; x < 15; x++) {
      const h = Math.round(8 * Math.sqrt(1 - ((x - 8) / 7.5) ** 2));
      for (let y = 0; y < h; y++) g.set(ox + x, oy + 9 - h + y, (x + y) % 3 === 0 ? NET[3] : null);
      g.set(ox + x, oy + 9 - h, ROPE[2]);
    }
    for (const hx of [3, 8, 13]) { const h = Math.round(8 * Math.sqrt(1 - ((hx - 8) / 7.5) ** 2)); g.rect(ox + hx, oy + 9 - h, 1, h, ROPE[1]); }
    g.oval(ox + 8, oy + 5, 2, 1, NET[0]); // the funnel mouth
  };
  if (stack) { pot(10, 1); pot(1, 0); } else pot(1, 1);
  g.outline(OUT);
  return g.rows();
}
// (redrawn 13 Dec 2026 sprite pass: was a brown heap of blobs) Cork floats strung on a rope and dropped in a
// heap: each a fat little drum, lit on its top left, shaded under, the rope's hole through the middle.
function floatsCork() {
  const g = new Grid(20, 14);
  const spots = [[9, 4], [5, 7], [14, 6], [3, 11], [10, 10], [16, 10]];
  // The rope first, so the floats sit on it; it runs out to the left and right.
  for (let x = 0; x < 20; x++) g.set(x, 12 + Math.round(Math.sin(x * 0.5) * 0.6), ROPE[1]);
  for (const [x, y] of spots) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      const nx = dx / 3.3;
      const ny = dy / 2.3;
      if (nx * nx + ny * ny > 1) continue;
      g.set(x + dx, y + dy, CORK[lightAt(nx, ny)]);
    }
    g.set(x, y, OUT); g.set(x - 1, y, CORK[0]); g.set(x, y - 1, CORK[1]);
  }
  outlineLit(g);
  footShadow(g, 1, 2);
  return g.rows();
}
function floatsGlass() {
  const g = new Grid(18, 16);
  const balls = [[5, 11, GLASSF], [12, 11, GLASSB], [8, 6, GLASSF], [13, 4, GLASSB]];
  for (const [x, y, P] of balls) {
    g.oval(x, y, 3, 3, P[1]);
    g.oval(x - 1, y - 1, 1, 1, P[2]);
    g.set(x - 1, y - 2, P[3]);
    g.set(x + 2, y + 2, P[0]);
  }
  // The net they're slung in: a few strands across each.
  for (const [x, y] of balls) {
    g.line(x - 2, y + 1, x + 2, y + 1, ROPE[0]);
    g.line(x + 1, y - 2, x + 1, y + 2, ROPE[0]);
  }
  g.line(2, 14, 16, 13, ROPE[1]);
  g.outline(OUT);
  return g.rows();
}
function fishBox() {
  const g = new Grid(16, 12);
  g.rect(1, 4, 14, 7, WOOD[2]);
  g.rect(1, 4, 14, 1, WOOD[4]);
  g.rect(1, 8, 14, 1, WOOD[1]);
  g.rect(2, 2, 12, 3, ICE[1]);
  for (let k = 0; k < 4; k++) {
    const x = 2 + k * 3;
    g.rect(x, 1 + (k % 2), 4, 2, FISH[1]);
    g.set(x, 1 + (k % 2), FISH[3]);
    g.set(x + 3, 2 + (k % 2), FISH[0]);
  }
  g.outline(OUT);
  return g.rows();
}
// (redrawn 13 Dec 2026: was a flat box with a red-and-white bar on it that read as a button) A fish crate seen
// from above and in front: a slatted lid lit from the top left, corner posts, slats down the front with shadow
// between them, nail heads, the stencil painted on the top front slat.
function crateAt(g, ox, oy, stamp) {
  const W = 14;
  // The lid: three boards running across, each lit along its upper edge.
  for (let k = 0; k < 3; k++) {
    const y = oy + k * 2;
    g.rect(ox, y, W, 2, WOOD[3]);
    for (let i = 0; i < W; i++) if (r(ox * 7 + y * 13 + i) < 0.18) g.set(ox + i, y + 1, WOOD[2]); // grain
    g.rect(ox + 1, y, W - 2, 1, WOOD[4]);
  }
  g.rect(ox, oy + 6, W, 1, WOOD[1]); // the lid's front edge, in its own shadow
  // The front: posts at the corners, slats between with dark gaps.
  const fy = oy + 7;
  g.rect(ox, fy, W, 7, WOOD[0]);
  g.rect(ox + 1, fy, W - 2, 2, WOOD[3]);
  g.rect(ox + 1, fy + 3, W - 2, 1, WOOD[2]);
  g.rect(ox + 1, fy + 5, W - 2, 1, WOOD[2]);
  g.rect(ox, fy, 2, 7, WOOD[2]);
  g.rect(ox, fy, 1, 7, WOOD[3]);          // the lit left post
  g.rect(ox + W - 2, fy, 2, 7, WOOD[1]);  // the shaded right post
  for (const [x, y] of [[ox + 1, fy + 1], [ox + W - 2, fy + 1], [ox + 1, fy + 5], [ox + W - 2, fy + 5]]) g.set(x, y, IRON[1]);
  if (stamp === 'red' || stamp === true) {
    // FESTIVAL, stencilled in red: letter strokes with the stencil's breaks, not a solid bar.
    for (let i = 3; i < W - 3; i++) if (i % 2 === 1 || r(i * 5 + ox) < 0.35) g.set(ox + i, fy + 1, RED[1]);
    g.set(ox + 4, fy, RED[0]); g.set(ox + 8, fy, RED[0]);
  } else if (stamp === 'blue') {
    for (let i = 4; i < W - 4; i++) if (i % 2 === 0 || r(i * 3 + oy) < 0.3) g.set(ox + i, fy + 1, BLUE[1]);
  }
}
function crate(stamp = true) {
  const g = new Grid(16, 16);
  crateAt(g, 1, 1, stamp);
  g.outline(OUT);
  return g.rows();
}
function crates() {
  const g = new Grid(32, 28);
  // A third crate on top, set back, over two on the ground; bunting spilling from its lid.
  crateAt(g, 9, 1, 'blue');
  crateAt(g, 2, 14, 'red');
  crateAt(g, 16, 14, false);
  g.rect(16, 14, 1, 14, WOOD[0]); // the dark join between the two lower crates
  for (let x = 10; x < 22; x += 2) g.set(x, x % 4 === 0 ? 0 : 1, PENNANTS[x % PENNANTS.length]);
  g.set(22, 2, PENNANTS[2]); g.set(23, 3, PENNANTS[3]); g.set(23, 5, PENNANTS[0]);
  g.outline(OUT);
  return g.rows();
}
// (polish C, 13 Dec 2026) A crate gone down into a lock's drain at low water: only its lid shows, flush with the
// lip, wet and dark, the drain's black gap round it and a skin of water at its foot. Read as a step.
function crateSunk() {
  const g = new Grid(16, 16);
  g.rect(0, 1, 16, 14, '#1d2c33');             // the drain's dark gap round it
  g.rect(1, 2, 14, 12, WOOD[1]);
  for (let k = 0; k < 4; k++) {
    const x = 1 + k * 4 - (k === 3 ? 1 : 0);
    const w = k === 3 ? 3 : 3;
    g.rect(x, 2, w, 12, k % 2 ? WOOD[2] : WOOD[1]); // planks running across the drain, wet
    g.rect(x, 2, w, 1, WOOD[3]);                 // their lit ends
  }
  for (let x = 1; x < 15; x += 4) g.rect(x + 3, 2, 1, 12, WOOD[0]); // the gaps between planks
  for (const [x, y] of [[2, 4], [13, 4], [2, 11], [13, 11]]) g.set(x, y, IRON[2]);
  for (let x = 4; x < 12; x++) if (x % 2 === 0 || r(x * 11) < 0.3) g.set(x, 7, RED[0]); // the stencil, faded
  for (let x = 1; x < 15; x++) {
    if (r(x * 7 + 3) < 0.45) g.set(x, 12, MUD[1]);  // mud left on it by the water going down
    if (r(x * 5 + 1) < 0.3) g.set(x, 13, MUD[0]);
  }
  g.rect(0, 14, 16, 1, WATER[1]);              // water at its foot, a glint
  g.set(3, 14, WATER[3]); g.set(10, 14, WATER[3]);
  g.set(0, 1, null); g.set(15, 1, null);
  return g.rows();
}
function lanternCart() {
  const g = new Grid(34, 26);
  g.rect(3, 12, 26, 6, WOOD[2]);
  g.rect(3, 12, 26, 1, WOOD[4]);
  g.rect(3, 17, 26, 1, WOOD[1]);
  g.line(29, 14, 33, 18, WOOD[2]); // handles
  g.oval(10, 20, 4, 4, WOOD[1]);
  g.oval(10, 20, 2, 2, WOOD[3]);
  g.set(10, 20, IRON[1]);
  const cols = [RED[1], PAPER[1], YELLOW[2], BLUE[3], PAPER[1], RED[2]];
  for (let k = 0; k < 6; k++) {
    const cx = 6 + k * 4;
    const cy = 8 - (k % 2) * 3;
    g.oval(cx, cy, 2, 3, cols[k]);
    g.rect(cx - 1, cy - 4, 3, 1, NAVY[1]);
    g.set(cx - 1, cy, PAPER[2]);
  }
  g.outline(OUT);
  return g.rows();
}
function planterPot() {
  const g = new Grid(12, 16);
  g.rect(2, 9, 8, 6, ORANGE[0]);
  g.rect(2, 9, 8, 1, ORANGE[2]);
  g.rect(2, 9, 2, 6, ORANGE[1]);
  for (let k = 0; k < 9; k++) g.line(3 + k * 0.8, 9, 2 + k + Math.round(r(k) * 2 - 1), 1 + Math.round(r(k + 9) * 3), GREEN[1 + (k % 3)]);
  g.set(4, 2, BLUE[4]); g.set(8, 3, BLUE[4]);
  g.outline(OUT);
  return g.rows();
}

// --- Stalls ---
function stripes(g, x0, x1, y0, y1, flip = 0) {
  for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) g.set(x, y, Math.floor((x - x0) / 3 + flip) % 2 ? WHITE[2] : BLUE[1]);
}
function scallop(g, x0, x1, y) {
  for (let x = x0; x < x1; x++) {
    const k = Math.floor((x - x0) / 3);
    const c = (k + 0) % 2 ? WHITE[2] : BLUE[1];
    g.set(x, y, c);
    if ((x - x0) % 3 === 1) g.set(x, y + 1, c);
  }
}
function awning(w) {
  const g = new Grid(w, 34);
  pole(g, 2, 12, 33, { w: 2, tar: false });
  pole(g, w - 4, 12, 33, { w: 2, tar: false });
  // The canvas pitched back toward the wall, its front edge scalloped.
  stripes(g, 0, w, 4, 12);
  for (let x = 0; x < w; x++) { g.set(x, 4, (Math.floor(x / 3) % 2) ? WHITE[1] : BLUE[0]); }
  for (let x = 0; x < w; x++) g.set(x, 11, (Math.floor(x / 3) % 2) ? WHITE[0] : BLUE[0]);
  scallop(g, 0, w, 12);
  g.outline(OUT);
  return g.rows();
}
function fishStall() {
  const w = 48;
  const g = new Grid(w, 38);
  pole(g, 2, 10, 37, { tar: false });
  pole(g, w - 4, 10, 37, { tar: false });
  stripes(g, 0, w, 2, 10);
  for (let x = 0; x < w; x++) g.set(x, 2, (Math.floor(x / 3) % 2) ? WHITE[1] : BLUE[0]);
  scallop(g, 0, w, 10);
  // The counter: boards, a slab of ice and the catch, brass scales at one end.
  g.rect(3, 24, w - 6, 12, WOOD[2]);
  for (let x = 3; x < w - 3; x += 5) g.rect(x, 24, 1, 12, WOOD[1]);
  g.rect(3, 22, w - 6, 3, WOOD[4]);
  g.rect(5, 19, w - 18, 4, ICE[1]);
  g.rect(5, 19, w - 18, 1, ICE[2]);
  for (let k = 0; k < 7; k++) {
    const x = 6 + k * 4;
    const y = 18 + (k % 2);
    g.rect(x, y, 4, 2, k % 3 === 2 ? '#c0603a' : FISH[1]);
    g.set(x, y, FISH[3]);
    g.set(x + 4, y + 1, FISH[0]);
  }
  // The scales.
  const sx = w - 10;
  g.rect(sx, 12, 1, 10, BRASS[1]);
  g.line(sx - 4, 13, sx + 4, 13, BRASS[2]);
  g.rect(sx - 6, 17, 5, 1, BRASS[1]); g.line(sx - 4, 13, sx - 6, 17, BRASS[0]); g.line(sx - 4, 13, sx - 2, 17, BRASS[0]);
  g.rect(sx + 2, 16, 5, 1, BRASS[1]); g.line(sx + 4, 13, sx + 2, 16, BRASS[0]); g.line(sx + 4, 13, sx + 6, 16, BRASS[0]);
  g.rect(sx - 2, 22, 5, 1, BRASS[0]);
  // A chalked price board.
  g.rect(w - 16, 27, 8, 6, '#2a2e2a');
  g.line(w - 15, 29, w - 10, 29, WHITE[1]);
  g.line(w - 15, 31, w - 12, 31, WHITE[1]);
  g.outline(OUT);
  return g.rows();
}
function tackleStall() {
  const w = 48;
  const g = new Grid(w, 38);
  pole(g, 2, 10, 37, { tar: false });
  pole(g, w - 4, 10, 37, { tar: false });
  stripes(g, 0, w, 2, 10, 1);
  for (let x = 0; x < w; x++) g.set(x, 2, (Math.floor(x / 3 + 1) % 2) ? WHITE[1] : BLUE[0]);
  scallop(g, 0, w, 10);
  g.rect(3, 26, w - 6, 10, WOOD[2]);
  for (let x = 3; x < w - 3; x += 5) g.rect(x, 26, 1, 10, WOOD[1]);
  g.rect(3, 24, w - 6, 3, WOOD[4]);
  // Rods leaning, floats and a net hung from the awning's bar.
  for (let k = 0; k < 4; k++) g.line(8 + k * 3, 24, 4 + k * 4, 12, k % 2 ? WOOD[3] : BAMBOOISH(k));
  for (let k = 0; k < 5; k++) { const x = 24 + k * 4; g.line(x, 12, x, 15 + (k % 2) * 2, ROPE[1]); g.oval(x, 17 + (k % 2) * 2, 1, 2, k % 2 ? RED[1] : CORK[2]); g.set(x, 16 + (k % 2) * 2, WHITE[2]); }
  for (let x = 6; x < 16; x++) for (let y = 13; y < 20; y++) if ((x + y) % 3 === 0) g.set(x + 20, y + 4, NET[2]);
  // Tins of bait and a coil of line on the counter.
  g.rect(8, 21, 4, 3, IRON[2]); g.rect(8, 21, 4, 1, IRON[3]);
  g.rect(14, 21, 4, 3, BLUE[1]); g.rect(14, 21, 4, 1, BLUE[3]);
  g.oval(36, 22, 3, 1, ROPE[2]);
  g.outline(OUT);
  return g.rows();
}
const BAMBOOISH = (k) => (k % 2 ? '#c8b070' : '#a89050');

// --- Nets ---
function netPoles(w, f = 0) {
  const g = new Grid(w, 44);
  pole(g, 2, 4, 43);
  pole(g, w - 4, 4, 43);
  if (w > 40) pole(g, Math.floor(w / 2) - 1, 6, 43);
  // The net hung over a rope between them: a soft grey-blue curtain, sagging, swaying, floats along its foot.
  const sway = [0, 1, 0, -1][f % 4];
  const ropeY = (x) => 6 + Math.sin(Math.PI * ((x - 3) / (w - 6))) * 2;
  sagLine(g, 3, 5, w - 3, 5, 2, ROPE[2]);
  for (let x = 4; x < w - 4; x++) {
    const top = Math.round(ropeY(x));
    const len = 22 + Math.round(Math.sin(x * 0.35) * 3 + Math.sin(x * 0.11 + f) * 2);
    const off = Math.round(sway * ((x % 7) / 7));
    for (let y = 0; y < len; y++) {
      const xx = x + (y > len / 2 ? off : 0);
      const mesh = (x + y) % 4 === 0 || (x - y + 40) % 4 === 0;
      if (mesh) g.set(xx, top + y, y < 3 ? NET[3] : NET[1 + ((x + y) % 2)]);
      else if (r(x * 31 + y) < 0.12) g.set(xx, top + y, NET[0]);
    }
    if (x % 6 === 2) g.oval(x + off, top + len, 1, 1, CORK[2]);
  }
  g.outline(OUT);
  return g.rows();
}
function netHeap() {
  const g = new Grid(18, 12);
  g.oval(9, 8, 8, 4, NET[1]);
  for (let x = 1; x < 17; x++) for (let y = 4; y < 12; y++) if ((x + y) % 3 === 0 && g.get(x, y)) g.set(x, y, NET[3]);
  for (const [x, y] of [[4, 6], [10, 5], [14, 8], [7, 9]]) { g.oval(x, y, 1, 1, CORK[2]); }
  g.oval(13, 4, 2, 2, GLASSF[1]); g.set(12, 3, GLASSF[3]);
  g.outline(OUT);
  return g.rows();
}

// --- Lines ---
function linePost(f = 0) {
  const g = new Grid(18, 56);
  pole(g, 7, 2, 55, { w: 3 });
  g.rect(5, 0, 7, 2, WOOD[4]);
  g.rect(4, 3, 9, 1, IRON[1]); // the cleat
  g.set(4, 2, IRON[2]); g.set(12, 2, IRON[2]);
  // A pennant streaming from the top.
  const fl = [0, 1, 2, 1][f % 4];
  for (let k = 0; k < 7; k++) { g.set(11 + k, 5 + Math.round(Math.sin(k * 0.9 + fl) * 1), BLUE[2]); g.set(11 + k, 6 + Math.round(Math.sin(k * 0.9 + fl) * 1), k < 5 ? WHITE[2] : null); }
  // A coil of line hung on a peg halfway down, and the step-iron.
  g.oval(9, 30, 3, 2, ROPE[2]); g.oval(9, 30, 1, 1, null);
  g.set(9, 28, ROPE[0]);
  g.rect(5, 44, 3, 1, IRON[2]);
  g.outline(OUT);
  return g.rows();
}
function streamerPosts(f = 0) {
  const w = 48;
  const g = new Grid(w, 50);
  pole(g, 2, 2, 49);
  pole(g, w - 4, 2, 49);
  sagLine(g, 3, 4, w - 3, 4, 6, ROPE[2]);
  for (let x = 6; x < w - 5; x += 3) {
    const y = Math.round(sagY(3, 4, w - 3, 4, 6, x)) + 1;
    pennant(g, x, y, PENNANTS[(x / 3) % PENNANTS.length | 0], f + x);
  }
  g.outline(OUT);
  return g.rows();
}
function washing(f = 0) {
  const w = 48;
  const g = new Grid(w, 40);
  // Two clothes props (forked poles) and the line between, sheets and shirts pegged on, flapping.
  for (const x of [2, w - 4]) {
    pole(g, x, 4, 39, { tar: false, wood: DRIFT });
    g.set(x - 1, 3, DRIFT[2]); g.set(x + 2, 3, DRIFT[2]); g.set(x - 2, 2, DRIFT[2]); g.set(x + 3, 2, DRIFT[2]);
  }
  sagLine(g, 3, 4, w - 3, 4, 5, ROPE[3]);
  const items = [[7, 'sheet', WHITE[2], 11], [20, 'shirt', BLUE[3], 0], [27, 'shirt', WHITE[1], 0], [34, 'sheet', '#e8eef4', 9]];
  for (const [x, kind, c, sw] of items) {
    const y = Math.round(sagY(3, 4, w - 3, 4, 5, x)) + 1;
    const flap = [0, 1, 2, 1][(f + x) % 4];
    if (kind === 'sheet') {
      for (let k = 0; k < sw; k++) {
        const yy = Math.round(sagY(3, 4, w - 3, 4, 5, x + k)) + 1;
        const len = 18 - Math.round(Math.abs(k - sw / 2) * 0.3) - (k > sw - 3 ? flap : 0);
        g.rect(x + k, yy, 1, len, k % 4 === 0 ? WHITE[1] : c);
        g.set(x + k + (flap > 1 ? 1 : 0), yy + len, c);
      }
      g.set(x, y - 1, WOOD[3]); g.set(x + sw - 1, y - 1, WOOD[3]);
    } else {
      g.rect(x - 2, y, 6, 9, c);
      g.rect(x - 3 - (flap > 1 ? 1 : 0), y, 1, 4, c);
      g.rect(x + 4 + (flap > 1 ? 1 : 0), y, 1, 4, c);
      g.rect(x, y, 2, 1, NAVY[0]);
      g.set(x - 1, y - 1, WOOD[3]); g.set(x + 2, y - 1, WOOD[3]);
    }
  }
  g.outline(OUT);
  return g.rows();
}
function buntingPoles(f = 0) {
  const w = 48;
  const g = new Grid(w, 44);
  pole(g, 2, 2, 43, { tar: false });
  pole(g, w - 4, 2, 43, { tar: false });
  sagLine(g, 3, 3, w - 3, 3, 8, ROPE[1]);
  for (let x = 6; x < w - 5; x += 4) {
    const y = Math.round(sagY(3, 3, w - 3, 3, 8, x)) + 1;
    const c = PENNANTS[(x / 4) % PENNANTS.length | 0];
    const lean = (f + x) % 2;
    g.rect(x - 1, y, 3, 1, c); g.rect(x - 1 + lean, y + 1, 3, 1, c); g.set(x + lean, y + 2, c); g.set(x + lean, y + 3, c);
  }
  g.outline(OUT);
  return g.rows();
}

// --- Lanterns ---
function lanternPost(f = 0) {
  const g = new Grid(20, 46);
  g.rect(4, 8, 2, 37, IRON[1]);
  g.rect(4, 8, 1, 37, IRON[2]);
  g.rect(2, 42, 6, 3, IRON[0]);
  g.rect(3, 41, 4, 1, IRON[1]);
  // The crook arm.
  g.line(5, 8, 12, 6, IRON[1]);
  g.line(12, 6, 14, 8, IRON[1]);
  g.line(5, 12, 10, 7, IRON[2]);
  const sw = [0, 1, 0, -1][f % 4];
  const cx = 14 + sw;
  g.line(14, 8, cx, 11, ROPE[0]);
  for (let y = 12; y <= 21; y++) {
    const w2 = Math.round(4 * Math.sqrt(1 - ((y - 16.5) / 5.5) ** 2));
    g.rect(cx - w2, y, w2 * 2 + 1, 1, y % 3 === 0 ? PAPER[0] : PAPER[1]);
  }
  g.rect(cx - 1, 14, 2, 5, PAPER[2]);
  g.rect(cx - 2, 11, 5, 1, NAVY[1]);
  g.rect(cx - 2, 22, 5, 1, NAVY[1]);
  g.set(cx, 23, BLUE[2]); g.set(cx, 24, BLUE[2]);
  g.outline(OUT);
  return g.rows();
}

// --- Water ---
function tub() {
  const g = new Grid(18, 14);
  g.oval(9, 8, 8, 5, WATER[1]); // its ring on the water
  g.oval(9, 7, 7, 4, WOOD[2]);
  g.oval(9, 6, 6, 3, WOOD[1]);
  g.oval(9, 6, 5, 2, '#3a2e24');
  for (let k = 0; k < 6; k++) g.set(3 + k * 2, 8 + (k % 2), WOOD[3]);
  g.rect(2, 7, 14, 1, IRON[2]);
  g.line(15, 5, 17, 3, ROPE[2]);
  g.outline(OUT);
  for (let x = 0; x < 18; x++) if (r(x) < 0.4) g.set(x, 13, WATER[3]);
  return g.rows();
}
function flatBoat() {
  // A flat-bottomed punt seen from above and in front: square raked ends, low tarred sides, boards inside,
  // two thwarts, the pole laid along it, a painter rope off the bow.
  const w = 48;
  const g = new Grid(w, 22);
  g.poly([[3, 3], [w - 4, 3], [w - 1, 8], [w - 3, 18], [3, 18], [0, 8]], TARRED[1]);
  g.rect(2, 14, w - 4, 4, TARRED[0]);
  g.rect(2, 13, w - 4, 1, BLUE[1]); // a painted strake
  g.poly([[5, 5], [w - 6, 5], [w - 4, 8], [w - 6, 12], [5, 12], [3, 8]], WOOD[3]);
  for (let y = 6; y < 12; y += 2) g.line(5, y, w - 6, y, WOOD[2]);
  g.rect(3, 3, w - 7, 1, WOOD[4]); // the gunwale
  g.rect(3, 4, 1, 9, WOOD[1]);
  for (const x of [14, 32]) { g.rect(x, 5, 3, 8, WOOD[4]); g.rect(x, 12, 3, 1, WOOD[1]); }
  g.line(7, 10, w - 9, 6, DRIFT[3]);
  g.line(7, 11, w - 9, 7, DRIFT[1]);
  g.oval(24, 9, 2, 1, ROPE[2]);
  g.line(w - 2, 8, w, 4, ROPE[2]);
  g.outline(OUT);
  for (let x = 0; x < w; x++) if (r(x * 3) < 0.4) g.set(x, 21, WATER[3]);
  return g.rows();
}
function boatSlip() {
  const g = new Grid(36, 20);
  // A clinker boat pulled up, tilted on its keel, painted blue with a white strake.
  g.poly([[2, 10], [26, 6], [34, 9], [28, 16], [6, 17]], BLUE[1]);
  g.poly([[3, 11], [26, 8], [32, 10], [27, 12], [5, 13]], WHITE[2]);
  g.poly([[5, 9], [25, 6], [31, 8], [25, 9], [6, 10]], WOOD[1]);
  for (let x = 6; x < 30; x += 4) g.line(x, 13, x + 2, 16, BLUE[0]);
  g.line(6, 15, 28, 14, BLUE[0]);
  g.rect(10, 6, 2, 4, WOOD[3]); g.rect(20, 5, 2, 4, WOOD[3]);
  g.line(34, 9, 36, 13, ROPE[2]);
  g.outline(OUT);
  return g.rows();
}
function raft() {
  const g = new Grid(32, 16);
  g.rect(1, 3, 30, 10, WOOD[2]);
  for (let y = 3; y < 13; y += 3) g.rect(1, y, 30, 1, WOOD[1]);
  g.rect(1, 3, 30, 1, WOOD[4]);
  g.rect(1, 12, 30, 2, TARRED[1]);
  for (const x of [4, 27]) g.rect(x, 1, 2, 3, IRON[1]);
  g.outline(OUT);
  for (let x = 0; x < 32; x++) if (r(x * 5) < 0.35) g.set(x, 15, WATER[3]);
  return g.rows();
}
function pontoonPost() {
  const g = new Grid(16, 40);
  g.rect(1, 30, 14, 8, WOOD[2]);
  g.rect(1, 30, 14, 1, WOOD[4]);
  g.rect(1, 36, 14, 2, TARRED[1]);
  pole(g, 6, 2, 31, { w: 3 });
  g.rect(5, 6, 5, 1, IRON[1]);
  g.rect(5, 20, 5, 2, ROPE[1]);
  g.outline(OUT);
  return g.rows();
}

// --- Locks ---
function lockGate(tiles, open) {
  const w = tiles * 16;
  const g = new Grid(w + 24, 30);
  const ox = 12;
  // The balance beams out onto the quay each side, on their low stone blocks.
  for (const [bx, dir] of [[0, 1], [w + 12, -1]]) {
    g.rect(bx + (dir > 0 ? 2 : 0), 18, 10, 3, WOOD[2]);
    g.rect(bx + (dir > 0 ? 2 : 0), 18, 10, 1, WOOD[3]);
    g.rect(bx + (dir > 0 ? 1 : 9), 21, 3, 6, STONE[2]);
  }
  if (open) {
    // Leaves swung back into their recesses: just the edges show against the chamber walls.
    for (const x of [ox, ox + w - 4]) { g.rect(x, 8, 4, 20, TARRED[1]); g.rect(x, 8, 4, 1, WOOD[2]); g.rect(x + 1, 8, 1, 20, TARRED[2]); }
    g.outline(OUT);
    rimeOn(g, ox, ox + w, 61, 0.5);
    return g.rows();
  }
  // Two leaves meeting in the middle (pointing upstream, a shallow V seen from the side).
  g.rect(ox, 8, w, 20, TARRED[1]);
  for (let y = 8; y < 28; y += 5) g.rect(ox, y, w, 1, TARRED[0]);
  for (let x = ox; x < ox + w; x += 4) g.rect(x, 8, 1, 20, TARRED[2]);
  g.rect(ox + w / 2 - 1, 8, 2, 20, '#0e0c0c'); // the mitre where they meet
  // Paddles (the little sluices) in the bottom of each leaf, iron straps.
  for (const px0 of [ox + 4, ox + w - 12]) { g.rect(px0, 20, 8, 5, TARRED[0]); g.rect(px0 + 1, 21, 6, 3, IRON[1]); g.rect(px0 + 3, 12, 2, 9, IRON[2]); }
  // The walk on top: planks and a white-painted rail.
  g.rect(ox - 2, 4, w + 4, 4, WOOD[3]);
  for (let x = ox - 2; x < ox + w + 2; x += 3) g.set(x, 5, WOOD[1]);
  g.rect(ox - 2, 7, w + 4, 1, WOOD[1]);
  g.rect(ox - 2, 0, w + 4, 1, WHITE[2]);
  for (let x = ox; x < ox + w; x += 8) g.rect(x, 0, 1, 5, WHITE[1]);
  g.rect(ox + w - 1, 0, 1, 5, WHITE[1]);
  // Water pouring through the mitre in a thin sheet, foam at its foot.
  g.rect(ox + w / 2 - 1, 22, 2, 6, WATER[3]);
  g.outline(OUT);
  rimeOn(g, ox - 2, ox + w + 2, 62, 0.85);
  // Rime down the shaded leaf.
  for (let y = 9; y < 26; y++) if (r(y * 7) < 0.5) g.set(ox + w / 2 + 1 + Math.floor(r(y) * (w / 2 - 2)), y, ICE[1]);
  return g.rows();
}
function lockWheel(f = 0, cellar = false) {
  // An upright iron wheel on a post, set on a stone step: rim, six spokes, a brass hub, a handle on the rim.
  const g = new Grid(22, 30);
  if (cellar) {
    // (polish F, 13 Dec 2026) In the cellars (no frost): a worn, round-cornered block of the cellar's own dim stone,
    // wet and mossy at its foot, instead of the lock's white frosted step.
    g.rect(3, 24, 16, 5, DUSKSTONE[2]);
    g.rect(2, 25, 18, 3, DUSKSTONE[2]);
    g.rect(3, 24, 16, 1, DUSKSTONE[3]);
    g.rect(3, 28, 16, 1, DUSKSTONE[0]);
    g.rect(18, 25, 1, 3, DUSKSTONE[1]);
    for (let x = 3; x < 19; x++) if (r(x * 13 + 5) < 0.35) g.set(x, 28, MOSS[1 + (x % 2)]);
  } else {
  g.rect(2, 24, 18, 5, STONE[2]);
  g.rect(2, 24, 18, 1, STONE[4]);
  g.rect(2, 28, 18, 1, STONE[0]);
  }
  g.rect(9, 14, 4, 11, IRON[1]);
  g.rect(9, 14, 1, 11, IRON[2]);
  g.rect(8, 22, 6, 2, IRON[0]);
  const cx = 11;
  const cy = 10;
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
    const d = Math.hypot(x, y);
    if (d <= 8.6 && d > 6.6) g.set(cx + x, cy + y, y < -2 ? IRON[3] : y > 3 ? IRON[1] : IRON[2]);
  }
  for (let a = 0; a < 6; a++) {
    const ang = a * Math.PI / 3 + f * Math.PI / 12;
    g.line(cx, cy, cx + Math.round(Math.cos(ang) * 7), cy + Math.round(Math.sin(ang) * 7), IRON[2]);
  }
  g.oval(cx, cy, 2, 2, BRASS[1]);
  g.set(cx - 1, cy - 1, BRASS[2]);
  const ha = f * Math.PI / 12 - Math.PI / 4;
  const hx = cx + Math.round(Math.cos(ha) * 8);
  const hy = cy + Math.round(Math.sin(ha) * 8);
  g.rect(hx - 1, hy - 1, 3, 3, RED[1]);
  g.set(hx - 1, hy - 1, RED[2]);
  g.outline(OUT);
  if (!cellar) rimeOn(g, 4, 19, 71, 0.55);
  return g.rows();
}
function lockMarker() {
  const g = new Grid(10, 40);
  g.rect(3, 2, 4, 37, WHITE[2]);
  for (let y = 4; y < 38; y += 4) { g.rect(3, y, 4, 1, y % 8 === 0 ? RED[1] : NAVY[1]); }
  g.rect(3, 2, 4, 1, WHITE[1]);
  g.rect(3, 30, 4, 9, '#5e7a5a'); // slime where it stands in the water
  g.outline(OUT);
  return g.rows();
}

// --- The sea wall ---
function signalMast(f = 0) {
  const g = new Grid(36, 96);
  // A stone foot, the mast, a yard across it with flags on its halyards, a little weather vane fish on top.
  g.rect(12, 88, 12, 8, STONE[2]);
  g.rect(12, 88, 12, 1, STONE[4]);
  g.rect(12, 95, 12, 1, STONE[0]);
  g.rect(17, 6, 3, 83, DRIFT[2]);
  g.rect(17, 6, 1, 83, DRIFT[3]);
  g.rect(19, 6, 1, 83, DRIFT[1]);
  g.rect(4, 20, 28, 2, DRIFT[2]);
  g.rect(4, 20, 28, 1, DRIFT[3]);
  // Stays down to the foot.
  g.line(18, 8, 12, 88, ROPE[0]);
  g.line(19, 8, 24, 88, ROPE[0]);
  // The fish vane.
  g.rect(15, 2, 7, 2, BRASS[1]); g.set(22, 2, BRASS[2]); g.set(14, 1, BRASS[1]); g.set(14, 4, BRASS[1]); g.rect(18, 4, 1, 2, BRASS[0]);
  // Flags hung on the yard's halyards: square signal flags, fluttering.
  const fl = f % 3;
  const flags = [[6, 23, [BLUE[1], WHITE[2]]], [6, 33, [YELLOW[1], BLUE[1]]], [27, 23, [RED[1], WHITE[2]]], [27, 33, [WHITE[2], BLUE[0]]]];
  for (const [x, y, [a, b]] of flags) {
    g.line(x + 1, 21, x + 1, y, ROPE[1]);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) {
      const wav = Math.round(Math.sin(i * 0.9 + fl * 2) * 0.8);
      g.set(x - 2 + i, y + j + wav, (i < 3) === (j < 4) ? a : b);
    }
  }
  // Pennant from the masthead.
  for (let k = 0; k < 10; k++) g.set(20 + k, 8 + Math.round(Math.sin(k * 0.8 + fl * 2) * 1), k < 7 ? RED[1] : RED[2]);
  // Steps up its foot.
  for (let y = 40; y < 86; y += 6) g.rect(16, y, 1, 1, IRON[2]);
  g.outline(OUT);
  return g.rows();
}
function drainSpout(f = 0) {
  const g = new Grid(16, 20);
  g.rect(3, 2, 10, 5, STONE[2]);
  g.rect(3, 2, 10, 1, STONE[4]);
  g.rect(5, 6, 6, 2, '#1a2024');
  g.rect(3, 7, 10, 1, STONE[0]);
  g.rect(6, 8 + (f % 2), 2, 4, WATER[3]);
  if (f % 2) g.set(7, 16, WATER[3]);
  g.outline(OUT);
  // Green streak below it.
  for (let y = 9; y < 20; y++) if (r(y) < 0.6) g.set(5 + Math.floor(r(y * 3) * 6), y, '#7f9a6a');
  return g.rows();
}
function nest() {
  const g = new Grid(16, 10);
  g.oval(8, 6, 7, 3, '#8a7a50');
  g.oval(8, 5, 5, 2, '#6a5a3a');
  for (let k = 0; k < 10; k++) g.set(1 + Math.floor(r(k) * 14), 4 + Math.floor(r(k + 5) * 5), k % 2 ? '#b0a070' : '#5a4a30');
  g.line(6, 4, 11, 3, '#c8ccd4'); // the spoon
  g.oval(12, 3, 1, 1, '#dfe4ea');
  g.set(4, 5, '#e8e0c8'); g.set(5, 5, '#d8d0b4'); // an egg
  g.outline(OUT);
  return g.rows();
}

// --- Gulls ---
function gull(look = 0) {
  const g = new Grid(18, 16);
  gullStanding(g, 8, 14, look);
  g.outline(OUT);
  return g.rows();
}
function gullPost(look = 0) {
  const g = new Grid(16, 32);
  pole(g, 6, 15, 31, { w: 4 });
  g.rect(5, 15, 6, 1, WOOD[4]);
  gullStanding(g, 7, 15, look);
  g.outline(OUT);
  return g.rows();
}
function gullGlide(f = 0) {
  const g = new Grid(26, 10);
  gullGliding(g, 12, 5, f);
  g.outline(OUT);
  return g.rows();
}

// --- The Society ---
function fishboxStage() {
  const w = 48;
  const g = new Grid(w, 30);
  // Fish boxes stacked into a stage, three wide and two deep, a plank top, bunting along its front.
  for (let row = 0; row < 2; row++) {
    for (let k = 0; k < 4; k++) {
      const x = 1 + k * 12 - row * 0;
      const y = 14 + row * 7;
      g.rect(x, y, 12, 7, row ? WOOD[2] : WOOD[3]);
      g.rect(x, y, 12, 1, WOOD[4]);
      g.rect(x, y, 1, 7, WOOD[1]);
      g.rect(x + 3, y + 3, 6, 2, PAPER[1]);
      g.set(x + 4, y + 3, NAVY[1]); g.set(x + 6, y + 3, NAVY[1]);
    }
  }
  g.rect(0, 9, w, 5, WOOD[3]);
  for (let x = 0; x < w; x += 6) g.rect(x, 9, 1, 5, WOOD[1]);
  g.rect(0, 9, w, 1, WOOD[4]);
  for (let x = 2; x < w - 1; x += 3) {
    const y = 14 + Math.round(Math.sin(Math.PI * ((x % 24) / 24)) * 2);
    g.set(x, y, PENNANTS[(x / 3 | 0) % PENNANTS.length]);
    g.set(x + 1, y, PENNANTS[(x / 3 | 0) % PENNANTS.length]);
    g.set(x, y + 1, PENNANTS[(x / 3 | 0) % PENNANTS.length]);
  }
  // A little umbrella-shaped weathervane on a pole at one end (the Society's own).
  g.rect(w - 5, 0, 1, 9, IRON[2]);
  g.poly([[w - 10, 4], [w - 5, 0], [w, 4]], PAPER[1]);
  g.set(w - 5, 2, OUT);
  g.outline(OUT);
  return g.rows();
}
function societyBoard() {
  const w = 32;
  const g = new Grid(w, 32);
  pole(g, 3, 8, 31, { tar: false });
  pole(g, w - 5, 8, 31, { tar: false });
  g.rect(1, 2, w - 2, 18, PAPER[1]);
  g.rect(1, 2, w - 2, 1, PAPER[2]);
  g.rect(1, 19, w - 2, 1, PAPER[0]);
  // Hand-painted letters (not readable at this size: lines of blue and red), and an umbrella with one eye.
  for (let k = 0; k < 4; k++) for (let x = 4; x < w - 12; x++) if (r(x * 7 + k) < 0.7) g.set(x, 5 + k * 3, k === 0 ? RED[1] : NAVY[1]);
  g.poly([[w - 11, 11], [w - 7, 5], [w - 3, 11]], PAPER[0]);
  g.line(w - 11, 11, w - 3, 11, NAVY[1]);
  g.set(w - 7, 8, OUT);
  g.rect(w - 7, 11, 1, 5, NAVY[1]);
  // Bunting along its top, a paper rosette pinned at a corner.
  for (let x = 1; x < w - 1; x += 3) { g.set(x, 1, PENNANTS[(x / 3 | 0) % PENNANTS.length]); g.set(x + 1, 1, PENNANTS[(x / 3 | 0) % PENNANTS.length]); g.set(x, 2, PENNANTS[(x / 3 | 0) % PENNANTS.length]); }
  g.oval(4, 17, 2, 2, YELLOW[1]); g.set(4, 17, RED[1]);
  g.outline(OUT);
  return g.rows();
}
function chair() {
  const g = new Grid(12, 18);
  g.rect(2, 2, 8, 6, WOOD[3]);
  g.rect(2, 2, 8, 1, WOOD[4]);
  g.rect(2, 4, 8, 1, WOOD[2]);
  g.rect(1, 9, 10, 2, WOOD[3]);
  g.line(2, 11, 1, 17, WOOD[1]); g.line(9, 11, 10, 17, WOOD[1]);
  g.line(2, 8, 2, 11, WOOD[2]); g.line(9, 8, 9, 11, WOOD[2]);
  g.line(3, 11, 9, 17, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}
function brollyPainting() {
  // (moat polish 12 Dec 2026, draft: redrawn again. The round red canopy still read as a red cross or a little tree
  // at room size. Now a tall portrait canvas in a gilt frame, and on it Old Brolly as the Society paints him: shut
  // and standing upright like a tall red cone, the cream band near the rim, ONE big eye, his one bamboo leg and the
  // clog on the end of it, a puff of rain off his shoulder, on a strip of grass under a pale sky.)
  const g = new Grid(16, 30);
  const PAINT_SKY = ['#9cc8e4', '#bfdcee'];
  const GILT = ['#8a6a24', '#c8a040', '#ecd07a'];
  const BAMBOO = ['#8a6f34', '#c2a55c'];
  // The easel: two splayed legs and a back leg, a ledge the canvas sits on.
  g.line(3, 29, 6, 20, WOOD[2]); g.line(12, 29, 9, 20, WOOD[2]); g.line(8, 29, 8, 22, WOOD[1]);
  g.rect(2, 22, 12, 1, WOOD[3]);
  // The gilt frame (portrait), and the canvas in it.
  g.rect(1, 1, 14, 21, GILT[1]);
  g.rect(1, 1, 14, 1, GILT[2]); g.rect(1, 1, 1, 21, GILT[2]);
  g.rect(1, 21, 14, 1, GILT[0]); g.rect(14, 1, 1, 21, GILT[0]);
  g.set(1, 1, GILT[0]); g.set(14, 21, GILT[0]);
  g.rect(2, 2, 12, 19, PAINT_SKY[1]);
  g.rect(2, 2, 12, 5, PAINT_SKY[0]);
  // A grey cloud and its rain, top left (an umbrella's weather).
  g.rect(3, 3, 4, 2, '#d8dee4'); g.set(4, 2, '#d8dee4'); g.set(5, 2, '#d8dee4');
  for (const [x, y] of [[3, 6], [5, 7], [4, 9], [6, 6]]) g.set(x, y, BLUE[2]);
  // The grass he stands on.
  g.rect(2, 17, 12, 4, GREEN[3]); g.rect(2, 17, 12, 1, GREEN[2]); g.set(4, 19, GREEN[4]); g.set(11, 18, GREEN[4]);
  // Old Brolly, shut: a tall cone, knob on top, lit from the left, a cream band, the scalloped rim.
  const cx = 8;
  g.set(cx, 3, BAMBOO[0]); g.set(cx, 4, BAMBOO[1]);
  for (let y = 5; y <= 13; y++) {
    const h = Math.round((y - 5) * 0.5);
    for (let x = cx - h; x <= cx + h; x++) {
      const band = y === 12;
      g.set(x, y, band ? (x > cx ? PAPER[0] : PAPER[2]) : x < cx - h + 1 && h > 0 ? RED[2] : x === cx + h && h > 0 ? RED[0] : RED[1]);
    }
  }
  for (let x = cx - 4; x <= cx + 4; x++) if ((x - cx) % 2) g.set(x, 14, RED[0]);
  // The one eye: big, white, a dark pupil looking out at you.
  g.rect(cx - 1, 8, 3, 3, '#fffdf2'); g.set(cx - 1, 8, RED[1]); g.set(cx + 1, 8, RED[1]);
  g.rect(cx, 9, 1, 2, OUT); g.set(cx - 2, 8, OUT); g.set(cx + 2, 8, OUT); g.rect(cx - 1, 7, 3, 1, OUT);
  // His one leg (the handle) and the clog on the end of it, hopping.
  g.rect(cx, 15, 1, 3, BAMBOO[1]); g.set(cx, 16, BAMBOO[0]);
  g.rect(cx - 2, 18, 5, 1, WOOD[3]); g.rect(cx - 2, 19, 5, 1, WOOD[1]); g.set(cx - 1, 18, RED[1]);
  g.outline(OUT);
  return g.rows();
}

// --- The ponds ---
function lily() {
  const g = new Grid(14, 8);
  g.oval(5, 4, 4, 2, GREEN[2]);
  g.set(5, 4, GREEN[0]); g.set(6, 4, GREEN[0]);
  g.oval(10, 5, 2, 1, GREEN[3]);
  g.set(4, 3, WHITE[2]); g.set(5, 2, WHITE[2]); g.set(6, 3, YELLOW[2]);
  return g.rows();
}
// (draft, 12 Dec 2026) mt_10: a goldfish home in its pond, seen from above (flat on a water tile): `mtp_pond_fish`
// (just under the top, a ring of ripple; animation 'mtp_pond_fish': the veil tail sways), and `mtp_pond_fish_sulk`
// (a beaten one, sulking on the bottom: dim, deep, still).
function pondFish(f = 0, sulk = false) {
  const g = new Grid(18, 12);
  const body = sulk ? ['#5a3a30', '#74503a', '#8a6248'] : ORANGE;
  const white = sulk ? '#8a8a84' : WHITE[2];
  const sway = [0, 1, 0, -1][f % 4];
  if (!sulk) {
    // A ripple ring round it, broken.
    for (let a = 0; a < 26; a++) {
      if (a % 5 === 2) continue;
      const t = (a / 26) * Math.PI * 2;
      g.set(Math.round(9 + Math.cos(t) * 8), Math.round(6 + Math.sin(t) * 5), WATER[3]);
    }
  }
  // The veil tail: two soft lobes fanning back (left), swaying.
  g.poly([[6, 5], [1, 2 + sway], [2, 5], [1, 8 + sway], [6, 6]], body[0]);
  g.line(2, 3 + sway, 5, 5, body[1]);
  g.line(2, 8 + sway, 5, 6, body[1]);
  // The fat body, the head to the right.
  g.oval(9, 5.5, 3.2, 2.2, body[1]);
  g.oval(10, 5, 2, 1.3, body[2]);
  g.set(8, 5, white); g.set(8, 6, white); g.set(9, 6, white);
  // Pop eyes, one each side of the head.
  g.set(12, 4, white); g.set(12, 7, white);
  g.set(13, 4, OUT); g.set(13, 7, OUT);
  // Side fins.
  g.set(10, 3, body[0]); g.set(10, 8, body[0]);
  if (sulk) {
    // Deep down: the water over it.
    for (let y = 0; y < 12; y++) for (let x = 0; x < 18; x++) if (g.get(x, y) && (x + y) % 3 === 0) g.set(x, y, WATER[0]);
  }
  return g.rows();
}
function reeds() {
  const g = new Grid(16, 22);
  for (let k = 0; k < 9; k++) {
    const x = 3 + k * 1.3;
    const h = 10 + Math.floor(r(k * 5) * 10);
    g.line(x, 21, x + (k % 3) - 1, 21 - h, k % 2 ? GREEN[2] : GREEN[1]);
    if (k % 3 === 0) g.rect(x + (k % 3) - 1, 21 - h, 2, 4, '#6a4a2a');
  }
  g.outline(OUT);
  return g.rows();
}
function pondBridge() {
  const g = new Grid(32, 14);
  for (let x = 1; x < 31; x++) {
    const t = (x - 1) / 29;
    const y = 6 - Math.round(Math.sin(Math.PI * t) * 3);
    g.rect(x, y, 1, 4, x % 4 === 0 ? WOOD[2] : WOOD[3]);
    g.set(x, y, WOOD[4]);
    g.set(x, y - 2, x % 6 === 0 ? BLUE[1] : null);
  }
  for (let x = 1; x < 31; x += 6) { const t = (x - 1) / 29; const y = 6 - Math.round(Math.sin(Math.PI * t) * 3); g.rect(x, y - 3, 1, 3, BLUE[1]); }
  for (let x = 1; x < 31; x++) { const t = (x - 1) / 29; g.set(x, 3 - Math.round(Math.sin(Math.PI * t) * 3), BLUE[2]); }
  g.outline(OUT);
  return g.rows();
}
// (moat polish 12 Dec 2026, draft) mt_10: the little footbridge over the rill, crossing north-south (the `g` deck
// tiles alone barely showed). Two tiles wide and flat (`walkable: true, decor: true, flat: true`): put it on the row
// BELOW the rill, on the bridge's west tile (it reaches up over the rill onto the path north of it). Weathered
// planks laid across, lighter on the hump, blue-painted rails on posts down both sides, stone kerbs where it lands,
// and the rill's dark water running in under each side.
function rillBridge() {
  const g = new Grid(32, 42);
  const RAIL = ['#1d3f6a', '#2a5a92', '#4a82bc'];
  // The water going in under it, both sides (the rill: rows 10 to 25).
  for (let y = 10; y < 26; y++) { g.set(0, y, WATER[0]); g.set(31, y, WATER[0]); g.set(1, y, '#24566e'); g.set(30, y, '#24566e'); }
  // Stone kerbs where it lands, north and south.
  // (The kerbs flare out into wing stones on the path, so the bridge sits in the path rather than on it like a box.)
  for (const [y0, y1, out] of [[2, 9, 0], [26, 33, 1]]) {
    for (let y = y0; y < y1; y++) {
      const k = out ? y - y0 : y1 - 1 - y;            // 0 at the deck end, growing out along the path
      const flare = Math.min(3, Math.floor(k / 2));
      g.rect(3 - flare, y, 26 + flare * 2, 1, y === y0 ? STONE[2] : STONE[1]);
      g.set(3 - flare, y, STONE[0]); g.set(28 + flare, y, STONE[0]);
    }
    for (let x = 4; x < 28; x += 5) g.rect(x, y0 + 1, 1, y1 - y0 - 2, STONE[0]);
  }
  // The deck: planks across, a dark gap between each, lighter over the crown.
  for (let y = 5; y < 30; y++) {
    const crown = 1 - Math.abs(y - 17.5) / 12.5;
    const base = crown > 0.6 ? WOOD[4] : crown > 0.25 ? WOOD[3] : WOOD[2];
    const gap = y % 3 === 2;
    for (let x = 4; x < 28; x++) g.set(x, y, gap ? WOOD[1] : (r(x * 7 + y * 13) < 0.12 ? WOOD[2] : base));
  }
  // Its side beams, seen over the water.
  for (let y = 9; y < 27; y++) { g.set(3, y, WOOD[0]); g.set(28, y, WOOD[0]); g.set(2, y, TARRED[1]); g.set(29, y, TARRED[1]); }
  // The rails down both sides, on posts (the posts stand a little proud).
  for (const x of [4, 26]) {
    g.rect(x, 5, 2, 25, RAIL[1]);
    g.rect(x, 5, 1, 25, RAIL[2]);
    for (const y of [4, 11, 18, 25]) { g.rect(x, y, 2, 4, RAIL[0]); g.rect(x, y, 2, 1, RAIL[2]); }
  }
  g.outline(OUT);
  return g.rows();
}
function grave() {
  const g = new Grid(10, 10);
  g.oval(5, 4, 3, 3, STONE[3]);
  g.set(4, 2, STONE[4]);
  g.rect(3, 4, 4, 1, STONE[1]);
  g.oval(5, 8, 4, 1, GREEN[1]);
  g.set(7, 7, ORANGE[2]);
  g.outline(OUT);
  return g.rows();
}
function bowlPlinth() {
  const g = new Grid(18, 26);
  g.rect(5, 12, 8, 13, STONE[2]);
  g.rect(5, 12, 2, 13, STONE[3]);
  g.rect(3, 23, 12, 3, STONE[1]);
  g.rect(4, 11, 10, 2, STONE[3]);
  g.oval(9, 7, 8, 4, STONE[3]);
  g.oval(9, 6, 6, 2, WATER[2]);
  g.set(7, 6, WATER[3]);
  // The rosette pinned on it.
  g.oval(9, 16, 3, 3, BLUE[2]);
  g.oval(9, 16, 1, 1, YELLOW[2]);
  g.rect(8, 19, 1, 3, BLUE[1]); g.rect(10, 19, 1, 3, BLUE[1]);
  g.outline(OUT);
  return g.rows();
}
// (redrawn 13 Dec 2026 sprite pass: was a striped dome, every other column cut out) A weeping willow: a short
// trunk forking into arching limbs, and the long hanging curtain of leaves in falls; each fall lit on its left
// and shaded on its right, the whole tree lighter on the left, the ends ragged, a gap where the trunk shows.
function willow() {
  const g = new Grid(40, 52);
  // Trunk and limbs.
  g.rect(18, 30, 4, 22, BARK[1]);
  g.rect(18, 30, 1, 22, BARK[2]);
  g.rect(21, 30, 1, 22, BARK[0]);
  g.rect(16, 49, 8, 3, BARK[1]); g.set(16, 49, BARK[2]); g.set(23, 50, BARK[0]);
  g.thick(19, 32, 11, 20, 2, BARK[1]);
  g.thick(21, 31, 29, 19, 2, BARK[1]);
  g.line(18, 32, 10, 20, BARK[2]);
  // The dark heart of the tree behind the falls (seen through the parting and the gaps).
  g.oval(20, 18, 13, 10, WILLOW[0]);
  // Falls of leaves: groups of three columns, the top following an uneven dome; some falls hang further back
  // (darker), lengths vary fall by fall and the tips are ragged.
  for (let x = 2; x < 38; x++) {
    const t = (x - 20) / 18;
    const fall = Math.floor((x + 1) / 3);
    const inFall = (x + 1) % 3;
    const top = 4 + Math.round(13 * t * t) + Math.round(Math.sin(fall * 1.7) * 1.2);
    const parted = (x >= 18 && x <= 21);
    const back = fall % 4 === 2;                          // a fall further back, in the tree's shade
    const len = parted ? 12 + (x % 2) * 2 : 28 - Math.round(Math.abs(t) * 6) + Math.round(Math.sin(fall * 2.3) * 4) + [0, 2, -1][inFall];
    const side = x < 13 ? 1 : x > 27 ? -1 : 0;           // left of the tree lighter, right darker
    for (let y = top; y < top + len && y <= 47; y++) {
      let c = inFall === 0 ? 2 : inFall === 1 ? 2 : 1;
      if (inFall === 0 && y < top + 12) c = 3;            // the lit edge of each fall, high up
      if (y < top + 3) c = 3;                              // the crown's top catches the light
      if (y > top + len - 4) c -= 1;                       // the tips in their own shade
      if (back) c -= 1;
      c = Math.max(0, Math.min(3, c + side));
      g.set(x, y, WILLOW[c]);
    }
  }
  outlineLit(g);
  footShadow(g, 2, 4);
  return g.rows();
}
// (redrawn 13 Dec 2026 sprite pass: was a flat grey box with a toy-blue door) A garden potting shed: grey
// weathered boards, each board its own shade, the left lit, damp along the foot; a slate roof with a lit left
// pitch and a shaded right one over an eave that throws a shadow down the wall; a plank door in old sea-green
// paint with a Z brace and a latch; a four-pane window with a sill; pots of seedlings along the foot.
function pottingShed() {
  const w = 48;
  const g = new Grid(w, 40);
  const SL = ['#2e3644', '#3f4858', '#525d74', '#66738a', '#8494aa'];
  const PAINT = ['#2a4a48', '#3e6a64', '#5a8a80', '#7eaa9c'];
  // Walls.
  for (let x = 3; x < w - 3; x++) {
    const board = Math.floor((x - 3) / 4);
    let c = 2 + (board % 3 === 1 ? 1 : 0) - (board % 4 === 3 ? 1 : 0);
    if (x > w - 9) c = Math.max(0, c - 1);
    const seam = (x - 3) % 4 === 3;
    for (let y = 15; y < 39; y++) {
      let cc = seam ? 0 : c;
      if (y >= 36 && !seam) cc = Math.max(0, cc - 1);
      g.set(x, y, DRIFT[cc]);
    }
  }
  // The roof: two pitches meeting at the ridge, slate courses.
  const peak = w / 2;
  for (let y = 2; y <= 16; y++) {
    const half = Math.round((y - 2) * 1.75) + 2;
    for (let x = Math.max(0, peak - half); x <= Math.min(w - 1, peak + half - 1); x++) {
      const course = Math.floor((16 - y) / 3);
      const rowIn = (16 - y) % 3;
      const left = x < peak;
      let c = left ? 3 : 1;
      if (rowIn === 2) c += 1;
      if (rowIn === 0) c -= 1;
      if ((x + course * 2) % 5 === 0 && rowIn !== 2) c -= 1;
      g.set(x, y, SL[Math.max(0, Math.min(4, c))]);
    }
  }
  g.line(peak - 1, 2, peak - 1, 3, SL[4]); g.set(peak, 2, SL[2]);
  // Eave shadow down the wall.
  g.rect(3, 17, w - 6, 2, DRIFT[0]);
  // Window: frame, four panes, a glint, a sill.
  g.rect(6, 21, 10, 8, DRIFT[3]);
  g.rect(7, 22, 8, 6, '#24324a');
  g.rect(10, 22, 1, 6, DRIFT[3]); g.rect(7, 24, 8, 1, DRIFT[3]);
  g.set(8, 23, '#6a8aaa'); g.set(12, 23, '#3e5470'); g.set(8, 26, '#34465e');
  g.rect(5, 29, 12, 1, DRIFT[3]); g.rect(5, 30, 12, 1, DRIFT[0]);
  // The door: planks, a Z brace, a dark gap round it, the latch.
  g.rect(19, 22, 12, 17, '#2a2826');
  for (let x = 20; x < 30; x++) {
    const c = x < 22 ? 3 : x > 27 ? 1 : 2;
    for (let y = 23; y < 39; y++) g.set(x, y, PAINT[(x - 20) % 3 === 2 && x < 29 ? Math.max(0, c - 1) : c]);
  }
  g.rect(20, 25, 10, 1, PAINT[3]); g.rect(20, 35, 10, 1, PAINT[1]);
  g.line(21, 34, 28, 26, PAINT[1]);
  g.set(28, 30, BRASS[2]); g.set(28, 31, BRASS[0]);
  // Flaked paint showing the boards.
  g.set(24, 29, DRIFT[2]); g.set(25, 29, DRIFT[2]); g.set(22, 37, DRIFT[2]);
  // Pots along the foot, each with a seedling.
  for (let k = 0; k < 3; k++) {
    const px = 33 + k * 4 + (k === 2 ? 1 : 0);
    g.rect(px, 35, 3, 1, ORANGE[2]); g.set(px + 2, 35, ORANGE[1]);           // the rim
    g.rect(px, 36, 3, 3, ORANGE[1]); g.set(px, 36, ORANGE[2]); g.rect(px + 2, 36, 1, 3, ORANGE[0]);
    g.set(px, 38, ORANGE[0]);
    g.set(px + 1, 34, GREEN[3]); g.set(px + 1, 33, GREEN[2]); g.set(px + (k % 2 ? 2 : 0), 33, GREEN[3]);
  }
  outlineLit(g);
  footShadow(g, 1, 3);
  return g.rows();
}
const SLATEC = ['#3f4858', '#525d74', '#66738a'];

// --- Trees and green ---
// (redrawn 13 Dec 2026: was four round blobs filled with a regular dither) A fig pushing up through the
// cobbles: a smooth grey trunk forking low, and a loose crown of big hand-shaped leaves, each one drawn, laid
// from the back of the crown to the front, lit from the top left, dark gaps between them; a few ripe figs.
const FIG_BARK = ['#4e4a44', '#6e6a62', '#8e897e', '#a9a397'];
const LEAF = [
  '.X.X.',
  'XXXXX',
  'XXXXX',
  '.XXX.',
  '..X..',
];
function fig() {
  const g = new Grid(36, 44);
  // Trunk and limbs: smooth grey, lit on the left, forking low into two leaning limbs, the foot flared.
  g.rect(16, 36, 3, 8, FIG_BARK[1]);
  g.rect(15, 42, 5, 2, FIG_BARK[1]);                        // the flared foot
  g.thick(16, 36, 11, 23, 2, FIG_BARK[1]);                  // the left limb
  g.thick(18, 36, 23, 23, 2, FIG_BARK[1]);                  // the right limb
  g.line(16, 43, 16, 36, FIG_BARK[3]);                      // light down the left side
  g.line(15, 35, 10, 23, FIG_BARK[3]);
  g.line(18, 43, 18, 37, FIG_BARK[0]);                      // shade down the right side
  g.line(19, 35, 23, 24, FIG_BARK[0]);
  g.set(15, 43, FIG_BARK[2]); g.set(19, 43, FIG_BARK[0]);
  // Cobbles heaved up round its foot.
  for (const [x, y] of [[11, 41], [22, 41], [13, 43], [21, 43]]) { g.rect(x, y, 3, 2, '#8f949b'); g.set(x, y, '#c0c6cb'); g.set(x + 2, y + 1, '#6e7379'); }
  // The crown's dark heart behind the leaves, an uneven mass.
  const heart = [[17, 15, 13, 9], [9, 18, 6, 5], [27, 17, 6, 5], [18, 23, 9, 4]];
  for (const [cx, cy, rx, ry] of heart) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      if ((x / rx) ** 2 + (y / ry) ** 2 + (r(cx * 5 + x * 11 + y * 23) - 0.5) * 0.3 <= 0.85) g.set(cx + x, cy + y, FIG[0]);
    }
  }
  // Leaves, back of the crown first. Each picks its shade by where it sits: lit up and to the left.
  const leaves = [];
  for (let k = 0; k < 46; k++) {
    const a = r(k * 13 + 1) * Math.PI * 2;
    const d = Math.sqrt(r(k * 7 + 2));
    const x = Math.round(17 + Math.cos(a) * d * 14 - 2);
    const y = Math.round(16 + Math.sin(a) * d * 9 - 2);
    leaves.push([x, y, k]);
  }
  leaves.sort((p, q) => p[1] - q[1]);
  for (const [lx, ly, k] of leaves) {
    const light = clampN(0.55 - (lx - 17) / 40 - (ly - 14) / 22 + (r(k * 3 + 5) - 0.5) * 0.3);
    const body = light > 0.7 ? FIG[3] : light > 0.4 ? FIG[2] : FIG[1];
    const flip = r(k * 17) < 0.5;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      if (LEAF[j][flip ? 4 - i : i] !== 'X') continue;
      let c = body;
      if (j === 1 && i > 0 && i < 4 && light > 0.4) c = FIG[3];         // the lit upper lobes
      if (i === 2 && j >= 2) c = light > 0.7 ? FIG[2] : FIG[0];           // the midrib
      if (j === 3 && (i === 1 || i === 3)) c = body === FIG[1] ? FIG[0] : FIG[1]; // shaded underside
      g.set(lx + i, ly + j, c);
    }
  }
  // Ripe figs hanging in the shade under the leaves.
  for (const [x, y] of [[9, 21], [24, 22], [14, 24], [29, 18], [20, 25]]) { g.set(x, y, '#5a3a5a'); g.set(x, y + 1, '#3e2840'); }
  g.outline(OUT);
  return g.rows();
}
const clampN = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// (redrawn 13 Dec 2026 sprite pass: was soft blobs with random light pixels through them) A tamarisk bent by
// the sea wind: the trunk leans and kinks, lit on its left; the crown streams off downwind in feathery tufts,
// each tuft shaded from the top left, the whole crown darker underneath and away from the light; a few pink
// sprays of flower; a shadow at the foot.
function tamarisk() {
  const g = new Grid(46, 46);
  // Trunk and limbs.
  g.thick(15, 45, 17, 34, 3, BARK[1]);
  g.thick(17, 34, 22, 26, 3, BARK[1]);
  g.line(14, 45, 16, 34, BARK[2]); g.line(16, 33, 20, 26, BARK[2]);
  g.line(18, 45, 19, 36, BARK[0]);
  g.thick(22, 28, 30, 22, 2, BARK[1]);
  g.thick(20, 30, 12, 24, 2, BARK[1]); g.line(19, 29, 12, 23, BARK[2]);
  g.rect(13, 44, 7, 2, BARK[1]); g.set(13, 44, BARK[2]);
  // The crown's dark mass, then tufts over it from the back (top) to the front.
  const mass = [[12, 20, 7, 4], [22, 15, 9, 5], [32, 18, 7, 4], [27, 24, 6, 3], [17, 25, 5, 3]];
  for (const [cx, cy, rx, ry] of mass) g.oval(cx, cy, rx, ry, TAMA[0]);
  const tufts = [];
  for (let k = 0; k < 40; k++) {
    const m = mass[k % mass.length];
    const a = r(k * 13 + 3) * Math.PI * 2;
    const d = Math.sqrt(r(k * 7 + 1));
    tufts.push([Math.round(m[0] + Math.cos(a) * d * m[2]), Math.round(m[1] + Math.sin(a) * d * m[3]), k]);
  }
  tufts.sort((p, q) => p[1] - q[1]);
  for (const [tx, ty, k] of tufts) {
    const glob = 0.5 - (tx - 20) / 36 - (ty - 15) / 18;   // the crown's own light: top left
    const base = glob > 0.45 ? 2 : glob > -0.1 ? 1 : 0;
    for (let dy = -2; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) {
      const nx = dx / 3.2;
      const ny = (dy + 0.5) / 2;
      if (nx * nx + ny * ny > 1) continue;
      const loc = lightAt(nx, ny);
      const c = Math.max(0, Math.min(3, base + (loc >= 3 ? 1 : loc <= 1 ? -1 : 0)));
      g.set(tx + dx, ty + dy, TAMA[c]);
    }
    // Feathery tips off the downwind (right) edge of some tufts.
    if (r(k * 5) < 0.4) { g.set(tx + 4, ty - 1, TAMA[base]); g.set(tx + 5, ty - 1, TAMA[Math.max(0, base - 1)]); }
  }
  // Wisps blown off downwind.
  for (const [x, y] of [[39, 14], [40, 17], [39, 20]]) { g.set(x, y, TAMA[1]); g.set(x + 1, y, TAMA[1]); g.set(x + 2, y - 1, TAMA[0]); }
  // Pink flower sprays on the lit tufts.
  for (const [x, y] of [[10, 17], [18, 12], [24, 11], [14, 21], [30, 15]]) { g.set(x, y, '#e8a0c0'); g.set(x + 1, y - 1, '#f6c8dc'); }
  outlineLit(g);
  footShadow(g, 2, 4);
  return g.rows();
}
function seaKale() {
  const g = new Grid(14, 9);
  g.oval(7, 5, 6, 3, '#7aa0a0');
  for (let k = 0; k < 5; k++) g.set(3 + k * 2, 3 + (k % 2), '#a8c8c4');
  g.set(6, 2, WHITE[2]); g.set(8, 2, WHITE[2]); g.set(7, 1, WHITE[2]);
  g.outline(OUT);
  return g.rows();
}
function campion() {
  const g = new Grid(12, 8);
  g.oval(6, 5, 5, 2, GREEN[2]);
  for (const [x, y] of [[3, 3], [6, 2], [9, 3], [5, 4], [8, 5]]) { g.set(x, y, WHITE[2]); g.set(x + 1, y, WHITE[1]); }
  return g.rows();
}

// --- The gate ---
// (draft, 15 Dec 2026) Redrawn: a tiled gatehouse roof with upturned eaves, a timber lintel, a round arch of dressed
// voussoirs (worn, with a carved petal on the keystone), both timber leaves swung back against the jambs (planks,
// iron straps, studs, hinges, brass rings), the bright street beyond, two paper lanterns on eave brackets, pink and
// gold bunting, and a cherry branch leaning over the roof corner. 80 x 96 on a 3-tile footprint.
const CHERRY = ['#b8506f', '#d97a98', '#ec9ab2', '#f7bccd', '#fde0e8'];
const SLATE = ['#1f3350', '#2c4a72', '#3d6590', '#5a86b0', '#86aed0'];
function cherryClump(g, cx, cy, rx, ry, seed) {
  for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const d = nx * nx + ny * ny + (r(x * 5 + y * 11 + seed) - 0.5) * 0.5;
    if (d > 1) continue;
    const light = 0.5 - nx * 0.28 - ny * 0.34 + (r(x * 3 + y * 7 + seed) - 0.5) * 0.5;
    const i = light > 0.78 ? 4 : light > 0.55 ? 3 : light > 0.3 ? 2 : light > 0.1 ? 1 : 0;
    g.set(x, y, CHERRY[i]);
  }
}
function gateDoors() {
  const W = 80, H = 96, CX = 40, CY = 62, RO = 29, RI = 22;
  const g = new Grid(W, H);
  const inOpening = (x, y) => (y < CY ? Math.hypot(x + 0.5 - CX, y + 0.5 - CY) <= RI : x >= CX - RI && x < CX + RI);
  const inOuter = (x, y) => (y < CY ? Math.hypot(x + 0.5 - CX, y + 0.5 - CY) <= RO : x >= CX - RO && x < CX + RO);
  // --- The roof: a hipped slate roof with a pale ridge ---
  for (let y = 1; y <= 21; y++) {
    const t = (y - 1) / 20;
    const half = 26 + t * 14;
    for (let x = Math.round(CX - half); x <= Math.round(CX + half) - 1; x++) {
      const row = Math.floor((y - 1) / 3), ly = (y - 1) % 3;
      const off = row % 2 ? 2 : 0;
      const col = (x + off) % 4;
      let c = SLATE[2];
      if (ly === 0) c = SLATE[3];
      if (ly === 2) c = SLATE[1];
      if (col === 0) c = ly === 2 ? SLATE[0] : SLATE[1];
      if (col === 1 && ly < 2) c = SLATE[3];
      if (x > CX + 14 && ly !== 0) c = c === SLATE[3] ? SLATE[2] : c === SLATE[2] ? SLATE[1] : SLATE[0];
      if (x < CX - 22 && ly === 0) c = SLATE[4];
      if (r(x * 13 + y * 7) < 0.04) c = SLATE[1];
      g.set(x, y, c);
    }
  }
  // Upturned eave tips.
  for (const sx of [-1, 1]) {
    const ex = CX + sx * 40;
    g.set(ex - sx, 20, SLATE[1]); g.set(ex - sx * 2, 21, SLATE[1]); g.set(ex - sx * 3, 22, SLATE[0]);
    g.set(ex - sx, 19, SLATE[3]); g.set(ex - sx, 18, SLATE[2]);
  }
  // Ridge: pale cap tiles with a little gold finial at each end.
  g.rect(CX - 24, 0, 48, 3, '#ece6d8');
  g.rect(CX - 24, 0, 48, 1, '#fbf7ee');
  for (let x = CX - 22; x < CX + 24; x += 4) g.rect(x, 1, 1, 2, '#b9b2a2');
  g.rect(CX - 26, 0, 3, 5, '#e0b040'); g.rect(CX + 23, 0, 3, 5, '#e0b040');
  g.set(CX - 25, 1, '#f6d868'); g.set(CX + 24, 1, '#f6d868');
  // Eave fascia and rafter ends.
  for (let x = CX - 41; x < CX + 41; x++) {
    if (x < 0 || x >= W) continue;
    g.set(x, 22, '#6a4c36'); g.set(x, 23, '#4a3426'); g.set(x, 24, x % 4 === 1 ? '#2a1e18' : '#3a2a20');
  }
  for (let x = 3; x < W - 3; x += 5) { g.rect(x, 25, 2, 2, '#4a3426'); g.set(x, 25, '#6a4c36'); }
  // --- The lintel: a heavy timber beam with grain ---
  g.rect(11, 28, 58, 6, WOOD[2]);
  g.rect(11, 28, 58, 1, WOOD[4]);
  g.rect(11, 33, 58, 1, WOOD[0]);
  for (let x = 12; x < 68; x++) { const y = 29 + Math.floor(r(x * 3.1) * 4); g.set(x, y, WOOD[1]); if (r(x) > 0.6) g.set(x, y + 1, WOOD[3]); }
  for (const bx of [16, 40, 64]) { g.rect(bx - 1, 28, 3, 6, WOOD[0]); g.set(bx, 30, IRON[3]); }
  g.rect(11, 27, 58, 1, '#b8b2a2');
  // --- The arch: dressed voussoirs, worn and joined, and stone pilasters ---
  for (let y = 34; y < H; y++) for (let x = 11; x < 69; x++) {
    if (!inOuter(x, y) || inOpening(x, y)) continue;
    const dx = x + 0.5 - CX, dy = y + 0.5 - CY;
    let c;
    if (y < CY) {
      const ang = Math.atan2(-dy, dx);
      const sector = Math.floor((ang * 180) / Math.PI / 12);
      const frac = ((ang * 180) / Math.PI / 12) - sector;
      const rr = Math.hypot(dx, dy);
      c = sector % 2 ? STONE[2] : STONE[3];
      if (dx < -8) c = sector % 2 ? STONE[3] : STONE[4];
      if (sector === 7) c = STONE[4];
      if (frac * rr * 0.21 < 0.7) c = STONE[0];
      if (rr > RO - 1.6) c = dx < 0 ? STONE[4] : STONE[3];
      if (rr < RI + 1.6) c = STONE[0];
    } else {
      const course = Math.floor((y - CY) / 6);
      const lx = x < CX ? x - 11 : x - (CX + RI);
      c = course % 2 ? STONE[2] : STONE[3];
      if ((y - CY) % 6 === 5) c = STONE[0];
      if (lx === (course % 2 ? 3 : 5) && (y - CY) % 6 !== 5) c = STONE[0];
      if (x === 11) c = STONE[4];
      if (x === 68 || x === CX + RI) c = STONE[1];
      if (x === CX - RI - 1) c = STONE[1];
    }
    const n = r(x * 7 + y * 13);
    if (n < 0.07) c = STONE[0]; else if (n > 0.95) c = STONE[4];
    g.set(x, y, c);
  }
  // The keystone's carving: a pink petal.
  g.set(CX, 36, '#e08aa4'); g.set(CX - 1, 37, '#f7bccd'); g.set(CX, 37, '#f7bccd'); g.set(CX + 1, 37, '#e08aa4'); g.set(CX, 38, '#b8506f');
  // Plinth, and a little moss in the cracks.
  g.rect(11, 90, 7, 6, STONE[0]); g.rect(62, 90, 7, 6, STONE[0]);
  g.rect(11, 90, 7, 1, STONE[1]); g.rect(62, 90, 7, 1, STONE[1]);
  for (const [x, y] of [[13, 80], [15, 86], [65, 83], [64, 74], [20, 41]]) g.set(x, y, '#6f8f60');
  // --- Through the opening: the tunnel's shadow, then the bright street beyond ---
  for (let y = 34; y < H; y++) for (let x = CX - RI; x < CX + RI; x++) {
    if (!inOpening(x, y)) continue;
    const dist = y < CY ? Math.hypot(x + 0.5 - CX, y + 0.5 - CY) : 0;
    let c;
    if (dist > RI - 4) { c = dist > RI - 2 ? '#4c4c58' : '#3a3a44'; }
    else if (y < 60) {
      c = y < 48 ? '#d6eaf6' : '#e8f3f8';
      if (y > 52 && x > 28 && x < 52) c = '#f4f8fa';
    } else if (y < 74) {
      c = '#eeeae0';
      if (y < 66) c = (x + y) % 9 < 6 ? SLATE[2] : SLATE[1];
      if (y >= 66 && (x % 7 === 3) && y > 68) c = '#a8d0ee';
    } else {
      c = '#c6c1b6';
      if (y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0) c = '#aaa59a';
      if (y > 90) c = '#b6b1a6';
    }
    g.set(x, y, c);
  }
  cherryClump(g, 49, 60, 6, 5, 3);
  g.rect(49, 64, 2, 8, '#54443a');
  cherryClump(g, 31, 64, 4, 3, 9);
  // --- The timber leaves, folded back against the jambs, seen edge-on ---
  const leaf = (x0, x1, sx) => {
    for (let x = x0; x < x1; x++) for (let y = 38; y < H - 2; y++) {
      if (!inOpening(x, y)) continue;
      const dist = y < CY ? Math.hypot(x + 0.5 - CX, y + 0.5 - CY) : 0;
      if (dist > RI - 2) continue;
      const plank = Math.floor(x / 3) % 2;
      let c = plank ? WOOD[2] : WOOD[3];
      if (sx < 0) c = plank ? WOOD[3] : WOOD[4];
      if (r(x * 5 + y * 3) > 0.9) c = WOOD[1];
      if (y % 7 === 0 && r(x + y) > 0.5) c = WOOD[1];
      if (x === x0 || x === x1 - 1) c = WOOD[0];
      g.set(x, y, c);
    }
    for (const sy of [48, 66, 82]) {
      for (let x = x0 + 1; x < x1 - 1; x++) { g.set(x, sy, IRON[1]); g.set(x, sy + 1, IRON[2]); g.set(x, sy + 2, IRON[0]); }
      const eye = sx < 0 ? x0 + 1 : x1 - 3;
      g.rect(eye, sy - 1, 2, 5, IRON[1]); g.set(eye, sy, IRON[3]);
    }
    for (let y = 52; y < 92; y += 6) { const sxs = sx < 0 ? x1 - 4 : x0 + 3; if (y % 18 > 3) { g.set(sxs, y, IRON[3]); g.set(sxs, y + 1, IRON[0]); } }
    const rx = sx < 0 ? x1 - 3 : x0 + 2;
    g.set(rx, 72, BRASS[2]); g.set(rx, 73, BRASS[1]); g.set(rx + 1, 73, BRASS[0]);
  };
  leaf(CX - RI, CX - RI + 9, -1);
  leaf(CX + RI - 9, CX + RI, 1);
  // The threshold: a worn stone sill.
  g.rect(CX - RI, 93, RI * 2, 3, STONE[3]); g.rect(CX - RI, 93, RI * 2, 1, STONE[4]); g.rect(CX - RI, 95, RI * 2, 1, STONE[1]);
  // --- Paper lanterns on eave brackets, with tassels ---
  for (const lx of [6, 74]) {
    g.rect(lx - 1, 25, 3, 1, IRON[1]);
    g.line(lx, 26, lx, 29, ROPE[1]);
    for (let y = 30; y <= 42; y++) {
      const w2 = Math.round(5 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 6.6) ** 2)));
      for (let x = lx - w2; x <= lx + w2; x++) {
        const c = Math.abs(x - lx) < 2 ? RED[2] : x < lx ? RED[1] : RED[0];
        g.set(x, y, y % 4 === 0 ? RED[0] : c);
      }
    }
    g.rect(lx - 3, 29, 7, 2, '#e0b040'); g.rect(lx - 3, 42, 7, 2, '#e0b040');
    g.set(lx - 1, 34, '#ffe9a0'); g.set(lx, 35, '#ffe9a0'); g.set(lx - 1, 36, '#f6d868');
    g.line(lx, 44, lx, 48, '#e0b040'); g.set(lx - 1, 49, '#e0644a'); g.set(lx, 49, '#e0644a'); g.set(lx + 1, 49, '#e0644a');
  }
  // --- Pink and gold bunting in two swags on the lintel ---
  const FEST = ['#e08aa4', '#f6d868', '#fde0e8', '#d9604a', '#f7bccd'];
  const swag = (x0, x1) => {
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      const y = Math.round(34 + Math.sin(Math.PI * t) * 5);
      g.set(x, y, ROPE[3]);
      if ((x - x0) % 4 === 2) {
        const c = FEST[Math.floor((x - x0) / 4) % FEST.length];
        g.rect(x - 1, y + 1, 3, 1, c); g.rect(x - 1, y + 2, 3, 1, c); g.set(x, y + 3, c);
      }
    }
  };
  swag(12, 36); swag(44, 68);
  // --- A cherry branch coming over the roof's right corner ---
  g.thick(80, 11, 66, 8, 2, '#54382c'); g.thick(70, 9, 60, 14, 1, '#54382c'); g.thick(76, 12, 72, 20, 1, '#54382c');
  cherryClump(g, 70, 6, 8, 6, 1);
  cherryClump(g, 61, 13, 6, 4, 5);
  cherryClump(g, 76, 16, 5, 6, 8);
  cherryClump(g, 68, 20, 4, 3, 12);
  for (const [x, y] of [[58, 22], [66, 28], [73, 31], [77, 27], [60, 30]]) { g.set(x, y, CHERRY[3]); g.set(x + 1, y, CHERRY[2]); }
  g.outline(OUT);
  return g.rows();
}

// (draft, 15 Dec 2026) Cherry petals blown across the ground: a loose scatter (flat, walkable).
function petalScatter(w, h, dense, seed) {
  const g = new Grid(w, h);
  const P = ['#d97a98', '#ec9ab2', '#f7bccd', '#fde0e8', '#f2a8bd'];
  const n = Math.round(w * h * dense);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r(i * 3 + seed) * w);
    const y = Math.floor(r(i * 5 + seed + 77) * h);
    const nx = (x / w - 0.5) * 2, ny = (y / h - 0.5) * 2;
    if (nx * nx + ny * ny > 0.4 + r(i + seed) * 0.8) continue;
    g.set(x, y, P[i % P.length]);
    if (i % 3 === 0) g.set(x + 1, y, P[(i + 2) % P.length]);
    if (i % 7 === 0) g.set(x, y + 1, P[(i + 1) % P.length]);
  }
  return g.rows();
}
// (draft, 15 Dec 2026) Festival bunting on two posts in pink, red and gold (same posts as mtp_bunting_poles).
function festivalBunting(f = 0) {
  const w = 48;
  const g = new Grid(w, 44);
  pole(g, 2, 2, 43, { tar: false });
  pole(g, w - 4, 2, 43, { tar: false });
  sagLine(g, 3, 3, w - 3, 3, 8, ROPE[1]);
  const FEST = ['#e08aa4', '#f6d868', '#fde0e8', '#d9604a', '#f7bccd', '#e8b830'];
  for (let x = 6; x < w - 5; x += 4) {
    const y = Math.round(sagY(3, 3, w - 3, 3, 8, x)) + 1;
    const c = FEST[(x / 4) % FEST.length | 0];
    const lean = (f + x) % 2;
    g.rect(x - 1, y, 3, 1, c); g.rect(x - 1 + lean, y + 1, 3, 1, c); g.set(x + lean, y + 2, c); g.set(x + lean, y + 3, c);
  }
  g.outline(OUT);
  return g.rows();
}

// --- Inside the lock-man's house ---
function stove() {
  const g = new Grid(18, 26);
  g.rect(2, 8, 14, 16, IRON[1]);
  g.rect(2, 8, 14, 1, IRON[3]);
  g.rect(2, 8, 2, 16, IRON[2]);
  g.rect(5, 14, 8, 5, IRON[0]);
  g.rect(6, 15, 6, 3, ORANGE[1]);
  g.rect(7, 16, 4, 1, YELLOW[2]);
  g.rect(3, 24, 2, 2, IRON[0]); g.rect(13, 24, 2, 2, IRON[0]);
  g.rect(12, 0, 3, 8, IRON[1]); // the flue
  // The kettle.
  g.oval(7, 6, 3, 2, BLUE[1]);
  g.rect(5, 3, 5, 1, BLUE[2]);
  g.line(10, 6, 12, 4, BLUE[1]);
  g.outline(OUT);
  return g.rows();
}
function armchair() {
  const g = new Grid(20, 22);
  g.rect(3, 2, 14, 12, '#7a3a2e');
  g.rect(3, 2, 14, 2, '#9a4e3a');
  g.rect(1, 8, 4, 10, '#6a3226'); g.rect(15, 8, 4, 10, '#6a3226');
  g.rect(1, 8, 4, 1, '#9a4e3a'); g.rect(15, 8, 4, 1, '#9a4e3a');
  g.rect(5, 12, 10, 5, '#8a4434');
  g.rect(6, 7, 8, 4, PAPER[1]); // a crocheted antimacassar
  for (let x = 6; x < 14; x += 2) g.set(x, 10, PAPER[0]);
  g.rect(2, 18, 2, 3, WOOD[1]); g.rect(16, 18, 2, 3, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}
function ledgers() {
  const w = 32;
  const g = new Grid(w, 40);
  g.rect(1, 0, w - 2, 40, WOOD[1]);
  for (let s = 0; s < 4; s++) {
    const y = 2 + s * 9;
    g.rect(2, y + 7, w - 4, 2, WOOD[3]);
    let x = 3;
    while (x < w - 4) {
      const bw = 2 + Math.floor(r(x * 3 + s) * 2);
      const c = [NAVY[1], '#6a3a2a', '#3a5a3a', '#7a6a4a', NAVY[2]][Math.floor(r(x + s * 9) * 5)];
      g.rect(x, y + (r(x + s) < 0.2 ? 1 : 0), bw, 7, c);
      g.set(x, y + 2, PAPER[1]);
      x += bw;
    }
  }
  g.outline(OUT);
  return g.rows();
}
function bed() {
  const w = 32;
  const g = new Grid(w, 28);
  g.rect(1, 2, w - 2, 6, WOOD[2]);
  g.rect(1, 2, w - 2, 1, WOOD[4]);
  g.rect(2, 7, w - 4, 18, PAPER[2]);
  // A patchwork cover.
  const pc = [BLUE[2], '#c0603a', YELLOW[2], '#5a8a5a', BLUE[4], '#d8d0c0'];
  for (let y = 12; y < 25; y += 4) for (let x = 2; x < w - 2; x += 4) g.rect(x, y, 4, 4, pc[Math.floor(r(x * 5 + y) * pc.length)]);
  g.rect(5, 8, 10, 4, WHITE[2]);
  g.rect(2, 25, w - 4, 2, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}
function fieldPicture() {
  const g = new Grid(16, 14);
  g.rect(1, 1, 14, 11, WOOD[3]);
  g.rect(2, 2, 12, 9, '#a8d0ee');
  g.rect(2, 7, 12, 4, GREEN[3]);
  g.line(2, 7, 13, 6, GREEN[2]);
  g.set(10, 3, YELLOW[2]);
  g.set(5, 8, WHITE[2]); g.set(6, 8, WHITE[2]);
  g.line(8, 0, 4, 1, ROPE[0]); g.line(8, 0, 12, 1, ROPE[0]); g.set(8, 0, IRON[2]);
  g.outline(OUT);
  return g.rows();
}
function knotString() {
  const g = new Grid(8, 30);
  g.rect(2, 0, 4, 2, IRON[2]);
  g.rect(4, 2, 1, 27, ROPE[2]);
  for (let y = 4; y < 29; y += 3) { g.rect(3, y, 3, 1, ROPE[0]); }
  for (let y = 20; y < 29; y++) g.set(4, y, y % 3 === 1 ? '#5a6a7a' : '#7a8a96'); // wet at the bottom
  g.outline(OUT);
  return g.rows();
}
function table() {
  const w = 32;
  const g = new Grid(w, 20);
  g.rect(1, 3, w - 2, 7, WOOD[3]);
  g.rect(1, 3, w - 2, 1, WOOD[4]);
  g.rect(1, 9, w - 2, 2, WOOD[1]);
  g.rect(3, 11, 2, 8, WOOD[1]); g.rect(w - 5, 11, 2, 8, WOOD[1]);
  // The open ledger and a mug.
  g.rect(9, 3, 12, 5, PAPER[2]); g.rect(15, 3, 1, 5, PAPER[0]);
  for (let k = 0; k < 3; k++) { g.line(10, 4 + k, 14, 4 + k, NAVY[2]); g.line(16, 4 + k, 20, 4 + k, NAVY[2]); }
  g.rect(24, 2, 3, 4, BLUE[2]); g.set(27, 3, BLUE[2]);
  g.outline(OUT);
  return g.rows();
}

// --- Life (flat) ---
// (13 Dec 2026) Soft-edged: a ring of damp stone, the water a shade darker at its rim, the sky in the middle, an
// uneven outline (two ovals run together) and no hard white glint. It lies back on the cobbles.
function puddle() {
  const g = new Grid(16, 8);
  const DAMP = '#7d8b94';
  g.oval(7, 4, 6, 3, DAMP); g.oval(11, 4, 4, 2, DAMP);
  for (let x = 0; x < 16; x++) for (let y = 0; y < 8; y++) if (g.get(x, y) && (x + y) % 2 === 0 && (y === 1 || y === 7 || x < 2 || x > 14)) g.set(x, y, null);
  g.oval(7, 4, 5, 2, '#8aa3b2'); g.oval(11, 4, 3, 1, '#8aa3b2');
  g.oval(7, 4, 3, 1, '#a3bccb');
  g.rect(5, 3, 3, 1, '#bcd3df');
  return g.rows();
}
function wrack() {
  const g = new Grid(20, 6);
  for (let x = 1; x < 19; x++) { const y = 3 + Math.round(Math.sin(x * 0.7) * 1.2); g.set(x, y, r(x) < 0.5 ? '#4a5832' : '#5d5a2e'); if (r(x * 3) < 0.4) g.set(x, y + 1, '#3a4a2c'); }
  g.set(6, 2, '#efe8dc'); g.set(14, 4, '#efe8dc');
  return g.rows();
}
function crabShell() {
  const g = new Grid(10, 7);
  g.oval(5, 4, 3, 2, ORANGE[0]);
  g.set(4, 3, ORANGE[2]);
  g.set(1, 3, ORANGE[0]); g.set(9, 3, ORANGE[0]); g.set(2, 5, ORANGE[0]); g.set(8, 5, ORANGE[0]);
  g.outline(OUT);
  return g.rows();
}
function fishBones() {
  const g = new Grid(12, 6);
  g.line(2, 3, 9, 3, '#e8e4dc');
  for (let x = 3; x < 9; x += 2) { g.set(x, 2, '#d8d4cc'); g.set(x, 4, '#d8d4cc'); }
  g.set(10, 2, '#e8e4dc'); g.set(10, 4, '#e8e4dc'); g.set(1, 3, '#c8c4bc');
  return g.rows();
}


// (draft, 12 Dec 2026, rooms mt_1 to mt_3) A few extras for the rooms.
// The river's last blossom, lying on the moat (flat, on water tiles; mt_1 only).
function petalsAfloat() {
  const g = new Grid(32, 14);
  const PINK = ['#e6a6b8', '#f4c4d0', '#fbe0e6'];
  const spots = [[3, 4], [7, 8], [10, 3], [14, 10], [17, 6], [21, 2], [24, 9], [28, 5], [12, 12], [26, 12], [5, 11], [19, 11]];
  spots.forEach(([x, y], i) => {
    g.set(x, y, PINK[i % 3]); g.set(x + 1, y, PINK[(i + 1) % 3]);
    if (i % 2) g.set(x, y + 1, PINK[0]);
    if (i % 3 === 0) g.set(x - 1, y + 1, '#8cc4b0');   // a ring of ripple beside some
  });
  return g.rows();
}
// The crab course: a chalk oval on the flagstones with five lanes chalked across it and a finish line.
function chalkRing() {
  const g = new Grid(48, 30);
  const CH = '#eeeae0';
  const CH2 = '#cfcbc2';
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    const x = Math.round(24 + Math.cos(t) * 22);
    const y = Math.round(15 + Math.sin(t) * 13);
    if (r(a) > 0.12) { g.set(x, y + 1, '#8e8a82'); g.set(x, y, a % 6 ? CH : CH2); }
  }
  for (let k = 0; k < 5; k++) {
    const y = 7 + k * 4;
    for (let x = 8; x < 40; x += 3) if (r(x + k * 40) > 0.2) { g.set(x, y + 1, '#9a968e'); g.set(x, y, CH); }
  }
  for (let y = 5; y < 26; y++) if (y % 2) { g.set(39, y, '#8e8a82'); g.set(38, y, CH); }
  g.line(8, 5, 8, 25, '#8e8a82'); g.line(7, 5, 7, 25, CH);
  return g.rows();
}
// A racing crab (sat still in the paddock: they only run when Odo says go).
function raceCrab(shell) {
  const g = new Grid(12, 9);
  g.oval(6, 5, 4, 2, shell[0]);
  g.oval(6, 4, 3, 1, shell[1]);
  g.set(5, 3, shell[2]);
  g.set(4, 2, '#1a1a1a'); g.set(8, 2, '#1a1a1a');
  g.set(4, 3, shell[0]); g.set(8, 3, shell[0]);
  g.set(1, 4, shell[0]); g.set(0, 3, shell[1]); g.set(11, 3, shell[1]); g.set(10, 4, shell[0]);
  g.set(2, 7, shell[0]); g.set(4, 7, shell[0]); g.set(8, 7, shell[0]); g.set(10, 7, shell[0]);
  g.outline(OUT);
  return g.rows();
}
// The fishing peg: a stout post at the end of the quay with a little brass bell on an arm.
function pegBell() {
  const g = new Grid(16, 30);
  g.rect(6, 6, 4, 23, WOOD[2]); g.rect(6, 6, 1, 23, WOOD[3]); g.rect(9, 6, 1, 23, WOOD[1]);
  g.rect(6, 24, 4, 5, TARRED[1]);
  g.rect(5, 5, 6, 2, WOOD[1]);
  g.line(10, 8, 14, 8, IRON[2]);
  g.oval(14, 11, 1, 2, BRASS[1]); g.set(14, 10, BRASS[2]); g.set(14, 13, BRASS[0]);
  g.line(7, 14, 9, 13, ROPE[2]); g.line(7, 16, 9, 15, ROPE[1]);
  g.outline(OUT);
  return g.rows();
}
// Odo's form board: a slate on an easel, the five crabs' names chalked up with their odds.
function formBoard() {
  const g = new Grid(20, 28);
  g.line(4, 6, 2, 27, WOOD[1]); g.line(15, 6, 17, 27, WOOD[1]); g.line(10, 8, 10, 27, WOOD[0]);
  g.rect(2, 4, 16, 14, '#2c3238'); g.rect(2, 4, 16, 1, WOOD[3]); g.rect(2, 17, 16, 1, WOOD[2]);
  for (let k = 0; k < 5; k++) {
    const y = 6 + k * 2 + (k > 2 ? 1 : 0);
    const len = [9, 7, 6, 5, 8][k];
    for (let x = 4; x < 4 + len; x++) if (r(x * 7 + k) > 0.25) g.set(x, y, '#dcd8d0');
    g.set(15, y, '#dcd8d0'); g.set(14, y, '#b8b4ac');
  }
  g.outline(OUT);
  return g.rows();
}

// The long dark shape that goes by under the moat's petals in scene 2.09: only a shadow in the green, a slow
// tail, and one whisker. Nobody knows what it is (flat, moved by the scene).
function moatShape() {
  const g = new Grid(72, 16);
  const D = ['#173a35', '#1c443e', '#21504a'];
  g.oval(34, 8, 26, 4, D[2]);
  g.oval(30, 8, 20, 3, D[1]);
  g.oval(22, 8, 10, 2, D[0]);
  g.poly([[58, 8], [68, 4], [66, 8], [68, 12]], D[2]);
  g.line(10, 7, 2, 3, D[0]); g.line(2, 3, 0, 4, D[1]);
  g.line(10, 9, 4, 13, D[1]);
  return g.rows();
}
// A small girl's kite, up in the wind (moat polish 12 Dec 2026, draft: redrawn; it read as a flag on a pole). A
// paper carp kite: a red diamond with a white belly, a big eye and two scale marks, light spars behind the paper, a
// tail of paper bows, and the long string sagging all the way down to the girl's hand. The sprite is the whole
// thing: put it on the girl's own tile (its bottom-left end of string lands at her raised hand, just right of her
// middle), `walkable: true, decor: true`.
function kite() {
  const g = new Grid(40, 64);
  const PINE = '#a83428';
  // The paper: a diamond, the top half shorter.
  g.poly([[30, 1], [38, 9], [30, 21], [22, 9]], RED[1]);
  g.poly([[30, 1], [22, 9], [30, 9]], RED[2]);
  g.poly([[30, 9], [38, 9], [30, 21]], RED[0]);
  // The white belly at the bottom, the scale marks, the eye at the top.
  g.poly([[25, 13], [35, 13], [30, 21]], WHITE[2]);
  g.poly([[30, 13], [35, 13], [30, 21]], WHITE[1]);
  g.set(27, 10, RED[0]); g.set(28, 11, RED[0]); g.set(32, 10, '#6a1a18'); g.set(33, 11, '#6a1a18');
  g.rect(29, 4, 3, 3, WHITE[2]); g.rect(30, 5, 2, 2, OUT);
  // The spars, just showing through.
  g.line(30, 2, 30, 20, PINE); g.line(23, 9, 37, 9, PINE);
  g.outline(OUT);
  // The tail: a ribbon off the bottom point, with paper bows tied on.
  for (let y = 22; y < 40; y++) g.set(30 + Math.round(Math.sin(y * 0.45) * 2), y, ROPE[1]);
  [[30, 25, YELLOW[1]], [31, 30, BLUE[2]], [29, 35, YELLOW[1]], [30, 39, BLUE[2]]].forEach(([x, y, c]) => {
    const bx = 30 + Math.round(Math.sin(y * 0.45) * 2) + (x - 30) * 0;
    g.set(bx - 2, y - 1, c); g.set(bx - 1, y, c); g.set(bx + 1, y, c); g.set(bx + 2, y - 1, c);
    g.set(bx - 2, y, OUT); g.set(bx + 2, y, OUT);
  });
  // The string: from the bridle down to her hand, sagging under its own length.
  let last = null;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const pt = [Math.round(27 + (8 - 27) * t + Math.sin(Math.PI * t) * 3), Math.round(12 + (58 - 12) * t)];
    if (last) g.line(last[0], last[1], pt[0], pt[1], ROPE[2]);
    last = pt;
  }
  g.set(8, 58, ROPE[0]); g.set(8, 59, ROPE[0]);
  return g.rows();
}

// The washer twins' festival tablecloth, blown off the line in the night and snagged on a flat roof (mt_2): white
// with a blue check, one corner flapping up (flat; taken when you pick it up).
function flyawayCloth() {
  const g = new Grid(22, 12);
  g.poly([[1, 4], [16, 1], [21, 8], [5, 11]], WHITE[1]);
  for (let x = 2; x < 21; x += 4) for (let y = 2; y < 11; y++) if (g.get(x, y) === WHITE[1]) g.set(x, y, BLUE[3]);
  for (let y = 3; y < 11; y += 3) for (let x = 2; x < 21; x++) if (g.get(x, y) === WHITE[1]) g.set(x, y, BLUE[3]);
  g.poly([[16, 1], [20, 0], [21, 4]], WHITE[2]);
  g.outline(OUT);
  return g.rows();
}

// --- The moat cellars (mc_1 to mc_4, the secret under the grate): the grate from inside with daylight through it,
// light falling through a street grating, vault alcoves and squat piers, mooring rings, the cellar's barrels and
// shelves, drips, bubbles, an eel, a whisker on the bars, the weir board, a sunk punt, the tally-man's desk and the
// ink stone's niche, old wall lamps, moss. (draft, 12 Dec 2026)
const DARKW = ['#0d1614', '#132420', '#1a302a'];                  // deep cellar water
const MOSS = ['#2c4a2a', '#3e6234', '#5a8244', '#7ea05a'];
const DUSKSTONE = ['#3e3c38', '#55524c', '#6c6962', '#86827a'];   // stone in the cellar's dim
const SUN = ['#bcd2b8', '#dcead2', '#f4fae8'];                     // daylight let down through bars
const WHISK = ['#14181a', '#262c2e', '#3a4244'];

// The grate seen from inside: the arch in the wall, daylight behind the bars, the steps' head below.
function barsIn() {
  const g = new Grid(32, 30);
  g.rect(0, 6, 32, 24, DUSKSTONE[1]);
  for (let y = 6; y < 30; y += 5) for (let x = (y % 2) * 4; x < 32; x += 9) g.rect(x, y, 1, 4, DUSKSTONE[0]);
  for (let x = 4; x < 28; x++) {
    const t = (x - 16) / 12;
    const top = 6 + Math.round(9 * (1 - Math.sqrt(Math.max(0, 1 - t * t))));
    g.rect(x, top, 1, 26 - top, SUN[1]);
    if (top < 26) g.set(x, top, DUSKSTONE[3]);
  }
  for (let y = 18; y < 26; y++) for (let x = 5; x < 27; x++) if (r(x * 7 + y) < 0.35) g.set(x, y, SUN[0]);
  for (let x = 6; x < 27; x += 3) { g.rect(x, 7, 1, 19, IRON[1]); g.set(x, 7, IRON[2]); }
  g.rect(4, 12, 24, 1, IRON[0]);
  g.rect(4, 20, 24, 1, IRON[0]);
  g.rect(15, 21, 3, 3, BRASS[0]);
  g.rect(3, 26, 26, 4, DUSKSTONE[2]);
  g.rect(3, 26, 26, 1, DUSKSTONE[3]);
  for (let x = 2; x < 30; x++) if (r(x * 3) < 0.4) g.set(x, 29, MOSS[1]);
  g.outline(OUT);
  return g.rows();
}
// Daylight falling through a grating overhead: a slanting fall of motes onto the floor (put it anywhere; decor).
// (polish F, 13 Dec 2026) It was ruled diagonal hatching that read as rain: now loose dust motes drifting in the
// beam, thicker near the floor, and the grating's barred patch of light lying on the flags where it lands.
function lightShaft() {
  const g = new Grid(28, 44);
  for (let y = 0; y < 36; y++) {
    const x0 = 3 + Math.round(y * 0.22);
    const odds = 0.05 + 0.07 * (y / 36);
    for (let x = x0; x < x0 + 11; x++) if (r(x * 11.3 + y * 7.7) < odds) g.set(x, y, r(x + y * 5) < 0.3 ? SUN[2] : SUN[1]);
  }
  // The patch on the floor: the grating's bars as light and shadow, its edges broken.
  for (let y = 37; y < 44; y++) {
    for (let x = 10; x < 25; x++) {
      if ((x - 10) % 4 === 3 || y === 40) continue;
      if ((x === 10 || x === 24 || y === 37 || y === 43) && r(x * 3 + y) < 0.5) continue;
      if (r(x * 5.1 + y * 2.3) < 0.55) g.set(x, y, r(x * 7 + y) < 0.25 ? SUN[2] : SUN[0]);
    }
  }
  return g.rows();
}
// A vaulted alcove in the cellar wall: a round arch, dark inside, a lip of moss (on a wall tile; decor).
function cellarArch() {
  const g = new Grid(32, 34);
  for (let x = 0; x < 32; x++) {
    const t = (x - 16) / 15;
    const top = 4 + Math.round(12 * (1 - Math.sqrt(Math.max(0, 1 - t * t))));
    g.rect(x, top, 1, 34 - top, DUSKSTONE[2]);
  }
  for (let x = 4; x < 28; x++) {
    const t = (x - 16) / 11;
    const top = 9 + Math.round(9 * (1 - Math.sqrt(Math.max(0, 1 - t * t))));
    g.rect(x, top, 1, 34 - top, DARKW[0]);
    g.set(x, top, DUSKSTONE[3]);
  }
  [[2, 12], [27, 12], [3, 22], [27, 24], [16, 5]].forEach(([x, y]) => g.rect(x, y, 3, 1, DUSKSTONE[0]));
  for (let x = 4; x < 28; x++) if (r(x * 5) < 0.6) g.set(x, 33 - Math.floor(r(x) * 2), MOSS[r(x * 9) < 0.5 ? 1 : 2]);
  for (let y = 20; y < 32; y++) if (r(y * 13) < 0.3) g.set(6 + Math.floor(r(y) * 20), y, DARKW[2]);
  g.outline(OUT);
  return g.rows();
}
// A squat stone pier holding the vault up, wet and green at its foot (1, solid).
function pier() {
  const g = new Grid(18, 40);
  g.rect(3, 4, 12, 34, DUSKSTONE[2]);
  g.rect(3, 4, 3, 34, DUSKSTONE[3]);
  g.rect(12, 4, 3, 34, DUSKSTONE[1]);
  for (let y = 9; y < 38; y += 7) g.rect(3, y, 12, 1, DUSKSTONE[0]);
  g.rect(1, 0, 16, 5, DUSKSTONE[3]);
  g.rect(1, 4, 16, 1, DUSKSTONE[0]);
  g.rect(2, 36, 14, 4, DUSKSTONE[1]);
  for (let y = 26; y < 40; y++) for (let x = 2; x < 16; x++) if (g.get(x, y) && r(x * 17 + y * 3) < (y - 24) / 18) g.set(x, y, MOSS[y > 34 ? 1 : 2]);
  g.outline(OUT);
  return g.rows();
}
// An iron mooring ring on a plate, rust running down from it (on a wall; decor).
function mooringRing() {
  const g = new Grid(14, 18);
  g.rect(4, 2, 6, 5, IRON[1]);
  g.rect(4, 2, 6, 1, IRON[2]);
  for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; g.set(7 + Math.round(Math.cos(t) * 4), 10 + Math.round(Math.sin(t) * 4), a < 12 ? IRON[1] : IRON[3]); }
  for (let y = 7; y < 18; y++) if (r(y * 5) < 0.6) g.set(6 + (y % 3), y, '#7a4a2a');
  return g.rows();
}
// A cellar barrel, black with damp, hoops gone rusty (1, solid); and two, stacked (2, solid).
function cellarBarrel() {
  const g = new Grid(14, 18);
  g.oval(7, 10, 6, 7, WOOD[1]);
  g.rect(2, 4, 10, 13, WOOD[1]);
  g.rect(3, 4, 2, 13, WOOD[2]);
  g.rect(1, 7, 12, 1, '#6a4a2e');
  g.rect(1, 13, 12, 1, '#6a4a2e');
  g.oval(7, 4, 5, 2, WOOD[0]);
  g.oval(7, 4, 3, 1, WOOD[2]);
  for (let x = 2; x < 12; x++) if (r(x * 3) < 0.5) g.set(x, 16, MOSS[1]);
  g.outline(OUT);
  return g.rows();
}
function barrelStack() {
  const g = new Grid(32, 30);
  const barrel = (ox, oy, lying) => {
    if (lying) {
      g.rect(ox + 1, oy + 2, 14, 11, WOOD[1]);
      g.rect(ox + 1, oy + 2, 14, 2, WOOD[2]);
      g.rect(ox + 4, oy + 2, 1, 11, '#6a4a2e'); g.rect(ox + 11, oy + 2, 1, 11, '#6a4a2e');
      g.oval(ox + 15, oy + 7, 2, 5, WOOD[0]);
      g.oval(ox + 15, oy + 7, 1, 3, WOOD[2]);
    } else {
      g.rect(ox + 2, oy + 2, 11, 14, WOOD[1]);
      g.rect(ox + 3, oy + 2, 2, 14, WOOD[2]);
      g.rect(ox + 1, oy + 5, 13, 1, '#6a4a2e'); g.rect(ox + 1, oy + 12, 13, 1, '#6a4a2e');
      g.oval(ox + 7, oy + 2, 5, 2, WOOD[0]);
    }
  };
  barrel(1, 12, false);
  barrel(16, 12, false);
  barrel(6, 0, true);
  for (let x = 1; x < 31; x++) if (r(x * 7) < 0.45) g.set(x, 29, MOSS[1]);
  g.outline(OUT);
  return g.rows();
}
// Old shelves against the wall: warped boards on iron brackets, jars, a swollen ledger, a coil of rope (2; on the
// floor row at the wall's foot, solid).
function cellarShelf() {
  const g = new Grid(32, 34);
  for (const y of [8, 18, 28]) { g.rect(1, y, 30, 2, WOOD[2]); g.rect(1, y, 30, 1, WOOD[3]); g.rect(3, y + 2, 1, 3, IRON[1]); g.rect(28, y + 2, 1, 3, IRON[1]); }
  g.rect(1, 6, 2, 28, WOOD[1]); g.rect(29, 6, 2, 28, WOOD[1]);
  [[5, 3], [10, 4], [20, 3]].forEach(([x, h]) => { g.rect(x, 8 - h, 3, h, GLASSF[0]); g.set(x, 8 - h, GLASSF[2]); });
  g.rect(14, 2, 5, 6, '#5a3a2a'); g.rect(14, 2, 5, 1, '#7a5a3a'); g.rect(15, 3, 3, 4, '#3a2a1e');
  g.rect(5, 13, 8, 5, '#4a3a2e'); g.rect(6, 12, 6, 1, PAPER[0]); g.rect(4, 14, 1, 4, '#3a2a1e');
  g.oval(22, 15, 4, 3, ROPE[1]); g.oval(22, 15, 2, 1, ROPE[0]);
  g.rect(8, 23, 4, 5, '#6a6a5a'); g.rect(17, 24, 6, 4, CORK[1]);
  for (let x = 1; x < 31; x++) if (r(x * 13) < 0.5) g.set(x, 33, MOSS[2]);
  g.outline(OUT);
  return g.rows();
}
// A drip off the vault: the drop falling, then a ring on the floor or the water (decor; animation 'mtp_drip').
function drip(f = 0) {
  const g = new Grid(12, 40);
  g.rect(5, 0, 2, 2, DUSKSTONE[3]);
  if (f < 3) { const y = 2 + f * 11; g.rect(5, y, 1, 3, SUN[0]); g.set(5, y + 3, SUN[2]); }
  if (f === 3) { g.set(3, 37, SUN[1]); g.set(8, 37, SUN[1]); g.set(5, 36, SUN[2]); g.set(6, 36, SUN[2]); g.set(4, 38, SUN[0]); g.set(7, 38, SUN[0]); }
  if (f === 4) { g.set(1, 37, SUN[0]); g.set(10, 37, SUN[0]); g.set(3, 39, SUN[0]); g.set(8, 39, SUN[0]); }
  return g.rows();
}
// Bubbles coming up out of the dark water, one at a time (decor on water; animation 'mtp_bubbles').
function bubbles(f = 0) {
  const g = new Grid(16, 12);
  const at = [[4, 9], [9, 7], [6, 4], [11, 2]];
  for (let k = 0; k < 4; k++) {
    if ((k + f) % 4 === 3) continue;
    const [x, y] = at[(k + f) % 4];
    g.set(x, y, MOATW[2]); g.set(x + 1, y, SUN[0]); g.set(x, y - 1, SUN[1]);
  }
  if (f % 2 === 0) { g.set(5, 11, MOATW[2]); g.set(8, 11, MOATW[2]); g.set(6, 10, MOATW[1]); g.set(7, 10, MOATW[1]); }
  return g.rows();
}
// An eel, low in the water, its back just showing as it goes (decor on water; animation 'mtp_eel').
function eel(f = 0) {
  const g = new Grid(30, 10);
  for (let x = 2; x < 28; x++) {
    const y = 5 + Math.round(Math.sin(x * 0.45 + f * 1.6) * 2);
    g.set(x, y, x < 7 ? '#3a4a2a' : '#2a3620');
    if (x > 5 && x < 24) g.set(x, y + 1, '#1c2616');
  }
  const hy = 5 + Math.round(Math.sin(27 * 0.45 + f * 1.6) * 2);
  g.set(28, hy, '#4a5a34'); g.set(27, hy - 1, '#c8c080');
  return g.rows();
}
// A whisker caught on the bars: thick as a bootlace, black, longer than seems right (flat).
function whisker() {
  const g = new Grid(44, 10);
  for (let x = 1; x < 43; x++) {
    const y = 5 + Math.round(Math.sin(x * 0.16) * 3);
    g.set(x, y, x < 30 ? WHISK[0] : WHISK[1]);
    if (x < 18) g.set(x, y + 1, WHISK[1]);
    if (x % 9 === 0) g.set(x, y - 1, WHISK[2]);
  }
  return g.rows();
}
// The weir: a stone sill across the water with an oak board in iron guides. Up, it holds the water back on one side;
// down, the water pours over it the other way (2, decor; `wet` picks which shows).
function weirBoard(up) {
  const g = new Grid(32, 30);
  g.rect(0, 18, 32, 12, DUSKSTONE[2]);
  g.rect(0, 18, 32, 2, DUSKSTONE[3]);
  g.rect(2, up ? 2 : 12, 3, up ? 18 : 8, IRON[1]); g.rect(27, up ? 2 : 12, 3, up ? 18 : 8, IRON[1]);
  g.rect(5, up ? 4 : 14, 22, up ? 12 : 6, WOOD[2]);
  g.rect(5, up ? 4 : 14, 22, 1, WOOD[3]);
  for (let x = 9; x < 27; x += 6) g.rect(x, up ? 4 : 14, 1, up ? 12 : 6, WOOD[1]);
  g.rect(14, up ? 0 : 10, 4, 4, IRON[2]);
  if (up) for (let x = 5; x < 27; x++) { if (r(x * 3) < 0.6) g.set(x, 17, SUN[0]); }
  else for (let x = 5; x < 27; x++) for (let y = 20; y < 29; y++) if (r(x * 7 + y) < 0.3) g.set(x, y, y % 3 ? SUN[0] : MOATW[2]);
  for (let x = 0; x < 32; x++) if (r(x * 11) < 0.5) g.set(x, 29, MOSS[1]);
  g.outline(OUT);
  return g.rows();
}
// A punt gone down at its moorings: the stern under, the bow and a pole sticking up (3, decor on water).
function sunkPunt() {
  const g = new Grid(48, 16);
  g.poly([[2, 9], [40, 5], [46, 8], [42, 13], [4, 14]], WOOD[1]);
  g.poly([[6, 9], [38, 6], [42, 9], [6, 12]], DARKW[1]);
  for (let x = 6; x < 22; x++) for (let y = 8; y < 14; y++) if (g.get(x, y)) g.set(x, y, r(x + y * 3) < 0.5 ? MOATW[0] : DARKW[2]);
  g.line(24, 12, 36, 0, WOOD[3]);
  g.outline(OUT);
  return g.rows();
}
// The tally-man's desk: a sloped desk on a stone shelf, a stool, a ledger left open and gone to pulp (2, solid).
// (polish F, 13 Dec 2026) It was a grey box with paper on it: now a slab shelf on two stone corbels with the dark
// under it, the wooden desk on top, an ink pot and a quill, and a three-legged stool you can see is a stool.
function tallyDesk() {
  const g = new Grid(32, 26);
  // The dark under the shelf, between the corbels.
  g.rect(8, 15, 14, 10, '#24221e');
  g.rect(8, 15, 14, 2, '#181614');
  // Swollen ledgers stacked under it, gone soft at the corners.
  g.rect(9, 20, 11, 2, '#5a4632'); g.rect(9, 20, 11, 1, '#7a6448');
  g.rect(10, 22, 10, 3, '#4a3a2a'); g.rect(10, 22, 10, 1, '#6a5a48');
  g.rect(8, 23, 2, 2, '#3a2e22');
  g.rect(9, 25, 12, 1, '#2e2820');
  // Two stone corbels: lit on the left, shaded on the right.
  for (const x0 of [2, 20]) {
    g.rect(x0, 15, 6, 11, DUSKSTONE[2]);
    g.rect(x0, 15, 1, 11, DUSKSTONE[3]);
    g.rect(x0 + 5, 15, 1, 11, DUSKSTONE[1]);
    g.rect(x0 + 1, 20, 4, 1, DUSKSTONE[1]);
  }
  // The slab: a lit top edge and a front face.
  g.rect(1, 12, 27, 3, DUSKSTONE[2]);
  g.rect(1, 12, 27, 1, '#a29c8e');
  g.rect(1, 14, 27, 1, DUSKSTONE[1]);
  // The sloped desk on it.
  g.poly([[3, 5], [25, 3], [26, 12], [2, 12]], WOOD[2]);
  g.rect(3, 5, 22, 1, WOOD[3]);
  g.rect(2, 10, 24, 2, WOOD[1]);
  g.rect(2, 10, 24, 1, WOOD[3]);
  // The ledger, open and gone to pulp, columns still showing.
  g.poly([[6, 5], [14, 4], [15, 9], [7, 10]], PAPER[0]);
  g.poly([[14, 4], [22, 3], [22, 8], [15, 9]], PAPER[1]);
  for (let y = 5; y < 9; y++) { g.rect(8, y, 4, 1, '#6a5a48'); g.rect(16, y, 4, 1, '#6a5a48'); }
  g.line(14, 4, 15, 9, '#b8a880');
  // An ink pot and a quill.
  g.rect(23, 6, 3, 3, '#1a1a20'); g.set(24, 6, '#4a4e5a');
  g.line(24, 5, 27, 0, '#e8e0d0'); g.set(27, 0, '#c8c0b0');
  // The stool, in front at the right: a round seat on three legs.
  g.rect(26, 17, 6, 2, WOOD[3]);
  g.rect(26, 19, 6, 1, WOOD[1]);
  g.line(27, 20, 26, 25, WOOD[0]); g.line(30, 20, 31, 25, WOOD[0]); g.line(29, 20, 29, 24, WOOD[1]);
  for (let x = 2; x < 28; x++) if (r(x * 5) < 0.5) g.set(x, 25, MOSS[1]);
  g.outline(OUT);
  return g.rows();
}
// A niche in the wall with a little stone sill: on it, an old ink stone (and the same niche, empty) (on a wall; decor).
// (polish F, 13 Dec 2026) The stone was a dark bar on a dark ground and the two looks were nearly the same: now the
// niche's back catches the lamp low down, and the stone is a rounded slate slab with a worn hollow and a wet glint.
function inkNiche(full) {
  const g = new Grid(16, 22);
  g.rect(1, 4, 14, 14, DUSKSTONE[2]);
  g.oval(8, 5, 7, 3, DUSKSTONE[2]);
  for (let y = 3; y < 17; y++) { g.set(1, y, DUSKSTONE[3]); g.set(14, y, DUSKSTONE[1]); }
  for (let x = 3; x < 13; x++) g.set(x, 3 - (x > 4 && x < 11 ? 1 : 0), DUSKSTONE[3]);
  // The niche's back: deep at the top, warmer and lit just over the sill.
  g.rect(3, 6, 10, 10, '#1e1c19');
  g.oval(8, 6, 5, 2, '#1e1c19');
  g.rect(3, 12, 10, 4, '#2e2a24');
  g.rect(4, 14, 8, 2, '#3c362e');
  g.rect(2, 16, 12, 2, DUSKSTONE[3]);
  g.rect(2, 16, 12, 1, '#a29c8e');
  if (full) {
    // The ink stone: a rounded slate slab worn hollow in the middle, lit along its near rim.
    g.oval(8, 14, 5, 1, '#2a2e34');
    g.rect(3, 15, 11, 1, '#1a1c20');
    g.oval(8, 13, 5, 1, '#4e5662');
    g.rect(6, 13, 5, 1, '#121418');
    g.set(5, 13, '#7c8694'); g.set(11, 13, '#7c8694');
    g.rect(6, 14, 5, 1, '#8e98a6');
    g.set(9, 13, '#d8e4ec');
    g.set(6, 17, '#14141a'); g.set(7, 17, '#14141a'); g.set(7, 18, '#14141a');
  } else {
    // Where it sat: a pale ring on the sill, and the old ink stain.
    g.rect(4, 15, 9, 1, '#3c362e');
    g.rect(4, 16, 9, 1, '#c2bcae');
    g.set(3, 16, '#b2ac9e'); g.set(13, 16, '#b2ac9e');
    g.set(6, 17, '#14141a'); g.set(7, 17, '#14141a');
  }
  for (let x = 2; x < 14; x++) if (r(x * 21) < 0.3) g.set(x, 18, MOSS[2]);
  g.outline(OUT);
  return g.rows();
}
// (polish F, 13 Dec 2026) The footbridge over mc_1's culvert, north to south (2 wide, flat, laid over the `g` tiles;
// place it on the tile below the bridge's south end so it spans the three rows above): big worn granite slabs with a
// raised kerb each side, moss in the joints, and the bridge's dark shadow on the water either side.
function culvertBridge() {
  const W = 36, D = 52;
  const g = new Grid(W, 66);
  const SLAB = ['#aaa59a', '#b3aea3', '#bab5aa'];
  // The shadow on the water each side (ragged, longer downstream to the east).
  for (let y = 3; y < D - 3; y++) {
    if (r(y * 3.1) < 0.8) g.set(1, y, DARKW[0]);
    g.set(34, y, DARKW[0]);
    if (r(y * 5.7) < 0.6) g.set(35, y, DARKW[1]);
  }
  // The slabs, in courses of uneven depth, each course one or two stones.
  let y = 0;
  let k = 0;
  while (y < D) {
    const h = 10 + Math.floor(r(k * 7 + 1) * 5);
    const split = r(k * 13 + 2) < 0.55 ? 8 + Math.floor(r(k * 5 + 3) * 16) : -1;
    for (let j = 0; j < h && y + j < D; j++) {
      for (let x = 5; x < 31; x++) {
        const part = split > 0 && x >= 5 + split ? 1 : 0;
        let c = SLAB[Math.floor(r(k * 17 + part * 3) * 3)];
        if (j === 0) c = '#7a756b';
        else if (j === 1) c = '#d2cec4';
        else if (j === h - 1) c = '#958f85';
        if (split > 0 && x === 5 + split) c = '#7a756b';
        if (j > 1 && r(x * 3.3 + (y + j) * 7.1) < 0.04) c = '#9e998e';
        g.set(x, y + j, c);
      }
    }
    // Moss caught in the joint.
    for (let x = 5; x < 31; x++) if (r(x * 9 + k) < 0.22) g.set(x, y, MOSS[r(x + k * 3) < 0.5 ? 1 : 2]);
    y += h;
    k += 1;
  }
  // The kerbs: a raised coping each side, lit on top, its outer face dark and wet.
  for (let yy = 0; yy < D; yy++) {
    g.set(2, yy, OUT); g.set(3, yy, '#7c786e'); g.set(4, yy, '#d6d2c8');
    g.set(31, yy, '#c4c0b6'); g.set(32, yy, '#7c786e'); g.set(33, yy, OUT);
    if (yy % 13 === 0) { g.set(4, yy, '#7a756b'); g.set(31, yy, '#7a756b'); }
    if (r(yy * 2.7) < 0.12) g.set(3, yy, MOSS[1]);
    if (r(yy * 4.1) < 0.12) g.set(32, yy, MOSS[1]);
  }
  // A shadow inside each kerb's foot, so the deck sits below them.
  for (let yy = 0; yy < D; yy++) { if (g.get(5, yy) !== '#7a756b') g.set(5, yy, '#958f85'); }
  return g.rows();
}
// An old lamp on an iron bracket, burning low (on a wall; decor, with a `glow`).
function cellarLamp() {
  const g = new Grid(14, 22);
  g.rect(2, 4, 6, 1, IRON[1]); g.rect(2, 2, 1, 6, IRON[1]);
  g.rect(7, 4, 1, 3, IRON[1]);
  g.rect(5, 7, 5, 7, IRON[0]);
  g.rect(6, 8, 3, 5, GLOW[1]); g.set(7, 9, GLOW[2]);
  g.rect(4, 14, 7, 1, IRON[1]);
  g.outline(OUT);
  return g.rows();
}
// Moss, a cushion of it on wet stone (flat), and a little shore crab picking at it (decor; animation 'mtp_cellar_crab').
function moss() {
  const g = new Grid(20, 10);
  g.oval(10, 5, 8, 3, MOSS[1]);
  g.oval(8, 4, 5, 2, MOSS[2]);
  for (let k = 0; k < 9; k++) g.set(3 + Math.floor(r(k) * 14), 3 + Math.floor(r(k + 3) * 5), MOSS[3]);
  return g.rows();
}
function cellarCrab(f = 0) {
  const g = new Grid(12, 8);
  const dx = f % 2;
  g.oval(6 + dx, 4, 3, 2, '#6a5a3a');
  g.set(5 + dx, 3, '#8a7a52');
  g.set(2 + dx, 2 + (f % 2), '#6a5a3a'); g.set(10 + dx, 2 + ((f + 1) % 2), '#6a5a3a');
  g.set(3 + dx, 6, '#4a3e2a'); g.set(9 + dx, 6, '#4a3e2a');
  g.set(5 + dx, 2, '#111'); g.set(7 + dx, 2, '#111');
  return g.rows();
}

const BODY = ['................'];

export const MTP_PROP_SPRITES = {
  mtp_shutters_open: shutters(true),
  mtp_shutters_shut: shutters(false),
  mtp_window_box: windowBox(),
  mtp_wall_hook: wallHook(),
  mtp_lantern_hook: lanternHook(0),
  mtp_banner: banner(),
  mtp_washing_wall: washingWall(0),
  mtp_ladder: ladder(),
  mtp_grate: grate(),
  mtp_chimney: chimney(false),
  mtp_chimney_pair: chimney(true),
  mtp_bollard: bollard(false),
  mtp_bollard_rope: bollard(true),
  mtp_rope_coil: ropeCoil(),
  mtp_capstan: capstan(),
  mtp_tar_barrel: tarBarrel(),
  mtp_lobster_pot: lobsterPot(false),
  mtp_lobster_pots: lobsterPot(true),
  mtp_floats_cork: floatsCork(),
  mtp_floats_glass: floatsGlass(),
  mtp_fish_box: fishBox(),
  mtp_crate: crate(true),
  mtp_crates: crates(),
  mtp_crate_sunk: crateSunk(),
  mtp_lantern_cart: lanternCart(),
  mtp_planter_pot: planterPot(),
  mtp_awning: awning(32),
  mtp_fish_stall: fishStall(),
  mtp_tackle_stall: tackleStall(),
  mtp_net_poles: netPoles(32, 0),
  mtp_net_poles_wide: netPoles(48, 0),
  mtp_net_heap: netHeap(),
  mtp_line_post: linePost(0),
  mtp_streamer_posts: streamerPosts(0),
  mtp_washing: washing(0),
  mtp_bunting_poles: buntingPoles(0),
  mtp_lantern_post: lanternPost(0),
  mtp_tub: tub(),
  mtp_flat_boat: flatBoat(),
  mtp_boat_slip: boatSlip(),
  mtp_raft: raft(),
  mtp_pontoon_post: pontoonPost(),
  mtp_lock_gate_4: lockGate(4, false),
  mtp_lock_gate_6: lockGate(6, false),
  mtp_lock_gate_4_open: lockGate(4, true),
  mtp_lock_gate_6_open: lockGate(6, true),
  mtp_lock_wheel: lockWheel(0),
  mtp_lock_marker: lockMarker(),
  mtp_signal_mast: signalMast(0),
  mtp_drain_spout: drainSpout(0),
  mtp_nest: nest(),
  mtp_gull: gull(0),
  mtp_gull_post: gullPost(0),
  mtp_gull_glide: gullGlide(0),
  mtp_fishbox_stage: fishboxStage(),
  mtp_society_board: societyBoard(),
  mtp_chair: chair(),
  mtp_brolly_painting: brollyPainting(),
  mtp_lily: lily(),
  mtp_pond_fish: pondFish(0),
  mtp_pond_fish_sulk: pondFish(0, true),
  mtp_reeds: reeds(),
  mtp_pond_bridge: pondBridge(),
  mtp_rill_bridge: rillBridge(),
  mtp_grave: grave(),
  mtp_bowl_plinth: bowlPlinth(),
  mtp_willow: willow(),
  mtp_potting_shed: pottingShed(),
  mtp_fig: fig(),
  mtp_tamarisk: tamarisk(),
  mtp_sea_kale: seaKale(),
  mtp_thrift: campion(),
  mtp_gate_doors: gateDoors(),
  mtp_petal_scatter: petalScatter(48, 32, 0.11, 1),
  mtp_petal_scatter_dense: petalScatter(48, 32, 0.28, 40),
  mtp_petal_scatter_small: petalScatter(32, 20, 0.07, 90),
  mtp_festival_bunting: festivalBunting(),
  mtp_stove: stove(),
  mtp_armchair: armchair(),
  mtp_ledgers: ledgers(),
  mtp_bed: bed(),
  mtp_field_picture: fieldPicture(),
  mtp_knot_string: knotString(),
  mtp_table: table(),
  mtp_puddle: puddle(),
  mtp_wrack: wrack(),
  mtp_crab_shell: crabShell(),
  mtp_fish_bones: fishBones(),
  mtp_petals_afloat: petalsAfloat(),
  mtp_chalk_ring: chalkRing(),
  mtp_race_crab: raceCrab(ORANGE),
  mtp_race_crab_b: raceCrab(['#5a6a4e', '#7a8a62', '#a2b07c']),
  mtp_race_crab_c: raceCrab(['#6a4a5a', '#8a6276', '#b08ca0']),
  mtp_peg_bell: pegBell(),
  mtp_moat_shape: moatShape(),
  mtp_kite: kite(),
  mtp_flyaway_cloth: flyawayCloth(),
  mtp_form_board: formBoard(),
  // (draft, 12 Dec 2026) The moat cellars.
  mtp_bars_in: barsIn(),
  mtp_light_shaft: lightShaft(),
  mtp_cellar_arch: cellarArch(),
  mtp_pier: pier(),
  mtp_mooring_ring: mooringRing(),
  mtp_cellar_barrel: cellarBarrel(),
  mtp_barrel_stack: barrelStack(),
  mtp_cellar_shelf: cellarShelf(),
  mtp_drip: drip(0),
  mtp_bubbles: bubbles(0),
  mtp_eel: eel(0),
  mtp_whisker: whisker(),
  mtp_weir_up: weirBoard(true),
  mtp_weir_down: weirBoard(false),
  mtp_sunk_punt: sunkPunt(),
  mtp_tally_desk: tallyDesk(),
  mtp_ink_niche: inkNiche(true),
  mtp_ink_niche_empty: inkNiche(false),
  mtp_culvert_bridge: culvertBridge(),
  mtp_cellar_lamp: cellarLamp(),
  mtp_moss: moss(),
  mtp_cellar_crab: cellarCrab(0),
  mtp_sluice_wheel: lockWheel(0, true),
  mtp_sluice_wheel_on: lockWheel(2, true),
  mtp_body_2: BODY,
  mtp_body_3: BODY,
  mtp_body_4: BODY,
};

// --- Animations (named after the export: MTP_GULL_SPRITES is 'mtp_gull') ---
export const MTP_GULL_SPRITES = frames([0, 0, 0, 1, 1, 0, 0, 2, 0, 0, 3, 3, 0].map(gull));
export const MTP_GULL_POST_SPRITES = frames([0, 0, 1, 1, 0, 2, 0, 0, 3, 0].map(gullPost));
export const MTP_GULL_GLIDE_SPRITES = frames([0, 1, 2, 1, 0, 3].map(gullGlide));
export const MTP_LOCK_WHEEL_SPRITES = frames([0, 1, 2, 3].map(lockWheel));
export const MTP_LANTERN_HOOK_SPRITES = frames([0, 1, 0, 3].map(lanternHook));
export const MTP_LANTERN_POST_SPRITES = frames([0, 1, 0, 3].map(lanternPost));
export const MTP_LINE_POST_SPRITES = frames([0, 1, 2, 3].map(linePost));
export const MTP_STREAMER_POSTS_SPRITES = frames([0, 1].map(streamerPosts));
export const MTP_WASHING_SPRITES = frames([0, 1, 2, 3].map(washing));
export const MTP_NET_POLES_SPRITES = frames([0, 1, 2, 3].map((f) => netPoles(32, f)));
export const MTP_NET_POLES_WIDE_SPRITES = frames([0, 1, 2, 3].map((f) => netPoles(48, f)));
export const MTP_SIGNAL_MAST_SPRITES = frames([0, 1, 2].map(signalMast));
export const MTP_DRAIN_SPOUT_SPRITES = frames([0, 1].map(drainSpout));
export const MTP_POND_FISH_SPRITES = frames([0, 1, 2, 3].map((f) => pondFish(f)));
export const MTP_FESTIVAL_BUNTING_SPRITES = frames([0, 1].map(festivalBunting));
export const MTP_BUNTING_POLES_SPRITES = frames([0, 1].map(buntingPoles));
// (draft, 12 Dec 2026) The moat cellars.
export const MTP_DRIP_SPRITES = frames([0, 1, 2, 3, 4, 5, 5, 5, 5].map((f) => drip(f)));
export const MTP_BUBBLES_SPRITES = frames([0, 1, 2, 3].map((f) => bubbles(f)));
export const MTP_EEL_SPRITES = frames([0, 1, 2, 3].map((f) => eel(f)));
export const MTP_CELLAR_CRAB_SPRITES = frames([0, 1, 0, 1, 2, 2, 2, 2].map((f) => cellarCrab(f)));

export const MTP_FOOTPRINTS = {
  mtp_washing_wall: 2, mtp_grate: 2, mtp_crates: 2, mtp_lantern_cart: 2, mtp_awning: 2, mtp_fish_stall: 3, mtp_tackle_stall: 3,
  mtp_net_poles: 2, mtp_net_poles_wide: 3, mtp_streamer_posts: 3, mtp_washing: 3, mtp_bunting_poles: 3,
  mtp_flat_boat: 3, mtp_boat_slip: 2, mtp_raft: 2, mtp_lock_gate_4: 4, mtp_lock_gate_6: 6, mtp_lock_gate_4_open: 4,
  mtp_lock_gate_6_open: 6, mtp_fishbox_stage: 3, mtp_society_board: 2, mtp_pond_bridge: 2, mtp_rill_bridge: 2, mtp_willow: 2,
  mtp_potting_shed: 3, mtp_fig: 2, mtp_tamarisk: 2, mtp_gate_doors: 3, mtp_petal_scatter: 3, mtp_petal_scatter_dense: 3, mtp_petal_scatter_small: 2, mtp_festival_bunting: 3, mtp_ledgers: 2, mtp_bed: 2, mtp_table: 2,
  mtp_body_2: 2, mtp_body_3: 3, mtp_body_4: 4,
  mtp_petals_afloat: 2, mtp_chalk_ring: 3,
  mtp_bars_in: 2, mtp_cellar_arch: 2, mtp_barrel_stack: 2, mtp_cellar_shelf: 2, mtp_weir_up: 2, mtp_weir_down: 2,
  mtp_sunk_punt: 3, mtp_tally_desk: 2, mtp_culvert_bridge: 2,
};
