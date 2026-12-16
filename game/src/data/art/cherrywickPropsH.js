// CHERRYWICK, PART H (draft, 16 Dec 2026): the last of the town. The contest stage (fn_19 to fn_24), backstage (fn_18),
// under the stage (fn_s1), the back garden (fn_25), the willow walk (fn_26) and the outdoor kit room (ww_kit). Drawn
// like cherrywickProps.js and cherrywickConcept.js (ashProps.js's Grid, 16 pixels to a tile, standing on the bottom
// edge, centred over the footprint), with their own colour characters (U+8A00 to U+8BFF, CHWH_PALETTE, merged into
// PROP_PALETTE in props.js). Every id starts `chwh_`. Registered in props.js (CHWH_PROP_SPRITES, CHWH_FOOTPRINTS) and
// lamplight.js (CHWH_GLOWS). The number after each name is its footprint in tiles.
//
// THE STAGE (a raised wooden kagura stage, seen from the crowd)
//   chwh_stage_back (34; decor) the stage's back under its roof: the bark-shingle eave, a vermilion beam hung with red
//     and white lanterns, the red-and-white curtain along it, the sacred rope in the middle, and the old painted pine on
//     the back boards. Lay it at (0, 2) over the top rows.
//   chwh_stage_deck (34; flat) the plank floor of the stage (rows 3 to 13 when laid at (0, 14)) and its front face on
//     row 14: the red-and-white skirt, with three wooden steps down at tiles 16-17.
//   chwh_stage_post (1; decor) a front pillar of the stage, vermilion on a black foot, a white lantern on its bracket.
//   chwh_agemaku (1; decor) the five-colour curtain over the wing's way in.
//   chwh_backdrop_blossom / _moon / _pond / _race (2, 192 wide; decor) the round's painted folding screen.
//   chwh_mortar (1) the rice-cake mortar; chwh_mallet (2, flat) the pounding mallet; chwh_fish_bowl (1) the Duchess's
//   bowl on a stool; chwh_tea_table (1) a low black table; chwh_finish (3) the finish posts and ribbon;
//   chwh_cloth (2, flat) the cup's dust cloth, thrown; chwh_prize_table (2) the prize table.
// BACKSTAGE
//   chwh_curtain (3; two frames) the five-colour curtain onto the stage; chwh_costume_rack / _b (2) costumes on
//   lacquer stands; chwh_mirror (1); chwh_rope_rail (2) the fly ropes on their pin rail; chwh_sandbag (1) a straw
//   counterweight with a face drawn on; chwh_tea_urn (1; two frames) a copper kettle on a brazier; chwh_stool (1);
//   chwh_ribbon_box (1); chwh_trap_shut / chwh_trap (2, flat) the trap in the boards; chwh_flat_a / _b / _gap (1)
//   old painted scenery flats, leaning; chwh_crate (1); chwh_streamer_crate (1); chwh_mask_board (2; decor) festival
//   masks on a board; chwh_screen (2) a folding paper screen; chwh_mat (2, flat) a straw mat; chwh_bench (2, 32 x 14,
//   seat 9) a plank bench on two stones; chwh_wall_lanterns (3; decor) paper lanterns on a cord between pegs.
// UNDER THE STAGE
//   chwh_leg (1) a stage leg on its footing stone; chwh_light_slits (2, flat); chwh_cards (2; decor) speech cards on
//   the low beam; chwh_candle (1; two frames) on an upturned bucket; chwh_practice_mirror (1); chwh_tally_me /
//   chwh_tally_others (1); chwh_ladder (1; decor).
// THE BACK GARDEN
//   chwh_garden_gate (4; decor) a little roofed gate, open, over the `D` tiles of the path; chwh_garden_cherry (3) the
//   old cherry leaning on the wall on a crutch (Bramble climbs it: trunk on the middle tile); chwh_maple (2) and
//   chwh_maple_b (1) red Japanese maples; chwh_yukimi (1) a snow-viewing lantern, lit; chwh_koi (2; decor, three
//   frames) two koi; chwh_frog (1; two frames); chwh_petal_trail / _b (2, flat); chwh_bare_patch (+ _dig, _dug; flat);
//   chwh_shishi (2; three frames) a bamboo deer-scarer tipping into its basin; chwh_stepstone (1, flat); chwh_pot (1);
//   chwh_island_rock (1).
// THE WILLOW WALK
//   chwh_landing (3, flat) a plank landing stage on piles; chwh_bank_stones (2, flat); chwh_path_lantern (1) a red
//   lantern hung from a bamboo pole.

import { Grid, roll } from './ashProps.js';

// --- Own colour characters ---
export const CHWH_PALETTE = {};
const CHAR_OF = new Map();
let nextChar = 0x8a00;
function charOf(c) {
  if (!CHAR_OF.has(c)) {
    if (nextChar > 0x8bff) throw new Error(`cherrywickPropsH.js: out of colour characters at ${c}`);
    const ch = String.fromCharCode(nextChar++);
    CHAR_OF.set(c, ch);
    CHWH_PALETTE[ch] = c;
  }
  return CHAR_OF.get(c);
}
const done = (g) => g.cells.map((row) => row.map((c) => (c ? charOf(c) : '.')).join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const r = (n) => roll(n);

// --- Colours (the town's, as cherrywickConcept.js) ---
const OUT = '#2a1e22';
const OUT_LIT = '#4e3a3a';
const TIMBER = ['#22160f', '#33221a', '#4a3226', '#664634', '#86604a'];
const WOOD = ['#5a3e2a', '#7a5638', '#9a7048', '#b88a5c', '#d4a878'];
const HINOKI = ['#7a5534', '#9c7048', '#b58658', '#c99a68', '#dbb07c', '#e8c696'];
const BARK_ROOF = ['#2a1a14', '#3e271c', '#553526', '#6e4632'];
const VERM = ['#6a1a14', '#a82a20', '#d8452e', '#f0704e', '#ff9c78'];
const BLACK = ['#1c1216', '#2e2026', '#4a3840', '#6e5a62'];
const GOLD = ['#7a5a20', '#b88c36', '#e0b850', '#f8e08c'];
const LEAF_GOLD = ['#9a7434', '#b8913f', '#cfa850', '#e2c068', '#f0d890'];
const PLASTER = ['#bfb4a2', '#d9cfbd', '#ece4d4', '#f6f0e4', '#fffbf2'];
const STONE = ['#5e5852', '#7a746c', '#96908a', '#b4aea4', '#d2ccc2'];
const MOSS = ['#4e7a3a', '#6a9a48', '#8aba5c'];
const PINE = ['#1c4232', '#2a6040', '#3c7e4c', '#5c9e5a', '#88c070'];
const PBARK = ['#34201a', '#523224', '#754832', '#9a6644'];
const BARK = ['#2e1c20', '#43292e', '#5e3c40', '#7e5458'];
const PETAL = ['#d8709a', '#ee8db2', '#f9a9c6', '#ffc6da', '#ffe2ec'];
const MAPLE = ['#5e1418', '#8e2020', '#c03a26', '#e0602e', '#f69040'];
const RED_W = ['#8e1f18', '#b8302a', '#d8443c'];
const WHITE_W = ['#c8bcaa', '#e4dccc', '#f6f0e4'];
const CH = {
  red: ['#5e1216', '#a8242a', '#d8443c', '#f07a5a', '#ffb890'],
  white: ['#a89c86', '#d8ccb0', '#f0e6cc', '#fff8e6', '#ffffff'],
};
const FIVE = [['#1e5a34', '#2e7a46', '#4a9a5e'], ['#b8901e', '#d8b02e', '#f0d060'], ['#8e1e1c', '#b8302a', '#d8503c'], ['#c8c0b0', '#e8e0d0', '#fffaf0'], ['#3a1e4e', '#56306e', '#74488e']];
const STRAW = ['#8a6a2e', '#a8843c', '#c4a04e', '#dcbc6a', '#eed88c'];
const INDIGO = ['#141c3a', '#1e2a52', '#2e3e74', '#465a98', '#6c82bc'];
const MOON = ['#d8d0b0', '#eee6c8', '#fffbe8'];
const SILVER = ['#8a92a0', '#b4bcc8', '#dce2ea'];
const WATER = ['#24486e', '#2e6a92', '#4a8cb8', '#8ac0e0', '#d8f0fa'];
const IRIS = ['#3a2a6e', '#5a44a0', '#8a74cc'];
const GRASS = ['#2e5a2e', '#3e7a3a', '#5a9a48', '#82bc5e'];
const COPPER = ['#5e2e1a', '#8a4626', '#b86a3a', '#d8925a', '#f0b88a'];
const CERAMIC = ['#3a4a6a', '#5a6e94', '#9aaac4', '#dce4ee'];
const FIRE = ['#a8301c', '#e05a24', '#f8963a', '#ffd070', '#fff4c0'];
const IRON = ['#2a2a30', '#3e3e46', '#5a5a64', '#8a8a96'];
const BAMBOO = ['#5a6a26', '#7a8a36', '#a0aa52', '#c4ca74', '#e0e6a0'];
const EARTH = ['#4a3424', '#6e5038', '#8a6a48', '#a8845a'];
const KOI = { orange: ['#c8501e', '#f07a2e', '#ffb060'], white: ['#c8c0b4', '#f0ece4', '#ffffff'], red: ['#a01c1c', '#d83030'] };
const FROG = ['#2e4a1e', '#4a7a2a', '#76a83e', '#a8d070'];
const CANVAS = ['#8e8270', '#b0a48e', '#cfc4ac', '#e4dac4'];
const SHADE = 'rgba(14, 10, 20, 0.30)';
const DARK = '#140c0a';
const STEAM = ['rgba(255, 255, 255, 0.5)', 'rgba(255, 255, 255, 0.32)', 'rgba(255, 255, 255, 0.18)'];
const BEAM = ['rgba(255, 222, 160, 0.30)', 'rgba(255, 230, 180, 0.18)', 'rgba(255, 240, 200, 0.5)'];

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
// Outline, but leave see-through colours (steam, light) unoutlined.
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
// A paper lantern hung on a cord from (cx, y). Returns where its light is.
function chochin(g, cx, y, col = 'red', { h = 7, w = 5, cord = 1 } = {}) {
  const c = CH[col];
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
  if (col === 'white') g.rect(cx - 1, mid - 1, 3, 2, CH.red[1]); else g.rect(cx, mid - 2, 1, 4, c[4]);
  g.rect(cx - 1, top + h + 1, 3, 1, BLACK[0]);
  g.set(cx, top + h + 2, GOLD[2]);
  return { x: cx, y: mid };
}
// A lumpy crown of leaves or blossom: blobs in a palette, lit from the top left, a darker underside.
function crown(g, cx, cy, rx, ry, pal, seed, blobs = 9) {
  const parts = [];
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2 + r(seed + i) * 0.6;
    const d = 0.35 + r(seed + 20 + i) * 0.5;
    parts.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d * 0.8, rx * (0.38 + r(seed + 40 + i) * 0.22), ry * (0.42 + r(seed + 60 + i) * 0.2)]);
  }
  parts.push([cx, cy, rx * 0.55, ry * 0.55]);
  for (const [bx, by, brx, bry] of parts) g.oval(Math.round(bx), Math.round(by + 1), Math.round(brx), Math.round(bry), pal[0]);
  for (const [bx, by, brx, bry] of parts) g.oval(Math.round(bx), Math.round(by), Math.round(brx), Math.round(bry), pal[1]);
  for (const [bx, by, brx, bry] of parts) {
    g.oval(Math.round(bx - brx * 0.2), Math.round(by - bry * 0.25), Math.max(1, Math.round(brx * 0.65)), Math.max(1, Math.round(bry * 0.55)), pal[2]);
    g.oval(Math.round(bx - brx * 0.35), Math.round(by - bry * 0.45), Math.max(1, Math.round(brx * 0.3)), Math.max(1, Math.round(bry * 0.25)), pal[3]);
  }
  // Speckle so it isn't smooth plastic.
  for (let y = Math.round(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.round(cx - rx - 2); x <= cx + rx + 2; x++) {
    const c = g.get(x, y); if (!c) continue;
    const k = pal.indexOf(c); if (k < 0) continue;
    const q = r(seed * 7 + x * 13 + y * 31);
    if (q < 0.12 && k > 0) g.set(x, y, pal[k - 1]); else if (q > 0.93 && k < pal.length - 1) g.set(x, y, pal[k + 1]);
  }
}
// A vertical wooden post with a lit left edge.
function post(g, x, y0, y1, w, pal) {
  g.rect(x, y0, w, y1 - y0 + 1, pal[1]);
  g.rect(x, y0, 1, y1 - y0 + 1, pal[3]);
  g.rect(x + w - 1, y0, 1, y1 - y0 + 1, pal[0]);
}

// ====================================================================================================================
// THE STAGE
// ====================================================================================================================
const STAGE_W = 544;
const STAGE_LANTERNS = [];
function stageBack() {
  const W = STAGE_W; const H = 48; const g = new Grid(W, H);
  const mid = W / 2;
  const eave = (x) => 9 - Math.round(4 * Math.abs((x - mid) / mid) ** 3);
  // The back boards (hinoki), and the old pine painted on them.
  for (let y = 14; y < H; y++) for (let x = 0; x < W; x++) {
    const b = Math.floor(x / 9);
    g.set(x, y, HINOKI[1 + (b % 2)]);
    if (x % 9 === 0) g.set(x, y, HINOKI[0]);
    else if (r(x * 3 + y * 17) < 0.05) g.set(x, y, HINOKI[0 + (b % 2)]);
  }
  // The pine's gold ground (kagami-ita), framed, across the middle of the back.
  const p0 = 40; const p1 = W - 40;
  g.rect(p0, 22, p1 - p0, 24, LEAF_GOLD[2]);
  for (let y = 22; y < 46; y++) for (let x = p0; x < p1; x++) if (r(x * 7 + y * 11) < 0.18) g.set(x, y, LEAF_GOLD[1 + Math.floor(r(x + y * 5) * 3)]);
  g.rect(p0 - 2, 21, p1 - p0 + 4, 1, TIMBER[2]); g.rect(p0 - 2, 46, p1 - p0 + 4, 2, TIMBER[1]);
  g.rect(p0 - 2, 21, 2, 27, TIMBER[2]); g.rect(p1, 21, 2, 27, TIMBER[2]);
  // The pine: a low trunk swinging out both ways, its needles in flat pads.
  const trunk = [[mid - 30, 46], [mid - 22, 40], [mid - 8, 36], [mid + 10, 34], [mid + 40, 31], [mid + 80, 30], [mid + 140, 28]];
  for (let i = 0; i + 1 < trunk.length; i++) g.thick(trunk[i][0], trunk[i][1], trunk[i + 1][0], trunk[i + 1][1], i < 3 ? 5 - i : 2, PBARK[1]);
  const trunkL = [[mid - 8, 36], [mid - 50, 32], [mid - 110, 30], [mid - 170, 31]];
  for (let i = 0; i + 1 < trunkL.length; i++) g.thick(trunkL[i][0], trunkL[i][1], trunkL[i + 1][0], trunkL[i + 1][1], 2, PBARK[1]);
  for (const [x, y] of [...trunk, ...trunkL]) g.set(x, y - 1, PBARK[3]);
  const pads = [[mid - 170, 28, 22], [mid - 120, 26, 26], [mid - 64, 28, 22], [mid - 20, 30, 18], [mid + 30, 27, 24], [mid + 86, 26, 26], [mid + 140, 25, 22], [mid + 190, 27, 18], [mid - 205, 31, 14]];
  pads.forEach(([x, y, w], i) => {
    for (let dx = -w; dx <= w; dx++) {
      const t = 1 - (dx / w) ** 2; const top = Math.round(y - 3 * t - r(i * 40 + dx) * 1.5); const bot = Math.round(y + 2 * t);
      for (let yy = top; yy <= bot; yy++) g.set(x + dx, yy, yy === top ? PINE[3] : yy === bot ? PINE[0] : PINE[1 + ((dx + yy) % 3 === 0 ? 1 : 0)]);
    }
  });
  // The curtain: red and white stripes along the beam, a black cord over it, little folds.
  for (let x = 0; x < W; x++) {
    const s = Math.floor(x / 10) % 2; const p = s ? WHITE_W : RED_W; const k = x % 10;
    const drop = 21 + (k === 4 || k === 5 ? 1 : 0);
    for (let y = 14; y <= drop; y++) g.set(x, y, k === 0 ? p[0] : k === 1 || k === 2 ? p[2] : p[1]);
  }
  g.rect(0, 14, W, 1, BLACK[0]);
  // The beam: vermilion, gold caps along it.
  g.rect(0, 10, W, 4, VERM[2]); g.rect(0, 10, W, 1, VERM[3]); g.rect(0, 13, W, 1, VERM[0]);
  for (let x = 20; x < W; x += 68) { g.rect(x, 11, 3, 2, GOLD[2]); g.set(x, 11, GOLD[3]); }
  // The roof: bark shingles in thin layers, the eave curving up at the ends, rafter ends under it.
  for (let x = 0; x < W; x++) {
    const e = eave(x);
    for (let y = 0; y <= e; y++) {
      const fromEdge = e - y;
      let c = BARK_ROOF[1];
      if (fromEdge < 4) c = fromEdge % 2 ? BARK_ROOF[3] : BARK_ROOF[2];
      else if (r(x * 5 + y * 29) < 0.2) c = BARK_ROOF[0];
      else if ((x + y * 7) % 23 === 0) c = BARK_ROOF[2];
      g.set(x, y, c);
    }
    g.set(x, e + 1, x % 6 < 3 ? WOOD[4] : TIMBER[1]);
  }
  // Gold ridge-ends up at the corners of the eave.
  for (const x of [3, W - 6]) { g.rect(x, 2, 4, 3, GOLD[2]); g.set(x, 2, GOLD[3]); }
  // The back corner posts.
  for (const x of [0, W - 7]) { post(g, x, 10, H - 1, 7, VERM); g.rect(x, H - 4, 7, 4, BLACK[1]); }
  // The sacred rope across the middle, sagging, its paper zigzags.
  for (let x = mid - 96; x <= mid + 96; x++) {
    const t = (x - mid) / 96; const y = Math.round(14 + 5 * (1 - t * t));
    for (let k = 0; k < 4; k++) g.set(x, y + k, STRAW[(x + k * 2) % 6 < 3 ? 3 : 1 + (k === 3 ? -1 : 0)]);
    g.set(x, y, STRAW[4]);
  }
  for (const dx of [-64, -22, 22, 64]) {
    const x = mid + dx; const t = dx / 96; const y = Math.round(18 + 5 * (1 - t * t));
    for (let k = 0; k < 8; k++) { g.set(x + (k % 4 < 2 ? 0 : 1), y + k, WHITE_W[2]); g.set(x + (k % 4 < 2 ? 1 : 2), y + k, WHITE_W[1]); }
  }
  // Lanterns hung off the eave, red and white turn about.
  STAGE_LANTERNS.length = 0;
  for (let x = 28, i = 0; x < W - 20; x += 40, i++) {
    if (Math.abs(x - mid) < 100) continue;
    STAGE_LANTERNS.push(chochin(g, x, eave(x) + 2, i % 2 ? 'white' : 'red', { h: 8, w: 6, cord: 2 }));
  }
  return done(g);
}

// The stage's plank floor (W x 176) and its front face (16 more), steps down at tiles 16-17.
function stageDeck() {
  const W = STAGE_W; const H = 192; const g = new Grid(W, H);
  const FLOOR = 176;
  for (let row = 0; row * 6 < FLOOR; row++) {
    const y0 = row * 6;
    let x = -Math.floor(r(row * 3.1) * 60);
    while (x < W) {
      const len = 44 + Math.floor(r(row * 17 + x) * 60);
      const shade = r(row * 7 + x * 3) < 0.5 ? 2 : 3;
      for (let xx = Math.max(0, x); xx < Math.min(W, x + len); xx++) {
        for (let yy = y0; yy < Math.min(FLOOR, y0 + 6); yy++) {
          let c = HINOKI[shade];
          if (yy === y0) c = HINOKI[shade + 1];
          else if (yy === y0 + 5) c = HINOKI[shade - 2];
          else if (r(xx * 1.3 + yy * 7.7 + row) < 0.06) c = HINOKI[shade - 1];
          // Worn pale down the middle, where a hundred years of entrants walked on.
          const fromMid = Math.abs(xx - W / 2) / (W / 2);
          if (c === HINOKI[shade] && fromMid < 0.45 && r(xx * 3 + yy * 5) < 0.45 - fromMid * 0.8) c = HINOKI[shade + 1];
          g.set(xx, yy, c);
        }
      }
      if (x > 0) for (let yy = y0; yy < Math.min(FLOOR, y0 + 5); yy++) g.set(x, yy, HINOKI[0]);
      if (x > 2) { g.set(x + 2, y0 + 2, TIMBER[2]); g.set(x - 3, y0 + 2, TIMBER[2]); }
      x += len;
    }
  }
  // The front edge: a pale lip, a shadow under it, then the red-and-white skirt.
  g.rect(0, FLOOR, W, 2, HINOKI[5]); g.rect(0, FLOOR + 1, W, 1, HINOKI[3]);
  for (let x = 0; x < W; x++) {
    const s = Math.floor(x / 12) % 2; const p = s ? WHITE_W : RED_W; const k = x % 12;
    for (let y = FLOOR + 2; y < H; y++) g.set(x, y, k === 0 ? p[0] : k < 3 ? p[2] : (k === 7 ? p[0] : p[1]));
    g.set(x, FLOOR + 2, BLACK[0]);
    if (k === 5 || k === 6) g.set(x, H - 1, p[0]);
  }
  // Steps down in the middle (tiles 16-17).
  const s0 = 16 * 16 - 2; const s1 = 18 * 16 + 1;
  for (let y = FLOOR; y < H; y++) for (let x = s0; x <= s1; x++) g.set(x, y, TIMBER[1]);
  for (let k = 0; k < 3; k++) {
    const y = FLOOR + 1 + k * 5;
    g.rect(s0 + 2, y, s1 - s0 - 3, 3, HINOKI[4 - k]); g.rect(s0 + 2, y, s1 - s0 - 3, 1, HINOKI[5]); g.rect(s0 + 2, y + 3, s1 - s0 - 3, 1, TIMBER[0]);
  }
  g.rect(s0, FLOOR, 2, H - FLOOR, VERM[1]); g.rect(s1 - 1, FLOOR, 2, H - FLOOR, VERM[1]);
  g.set(s0, FLOOR, GOLD[2]); g.set(s1, FLOOR, GOLD[2]);
  return done(g);
}

const POST_LIGHT = { x: 0, y: 0 };
function stagePost() {
  const W = 16; const H = 224; const g = new Grid(W, H);
  post(g, 4, 6, H - 8, 8, VERM);
  g.rect(3, H - 8, 10, 8, BLACK[1]); g.rect(3, H - 8, 10, 1, BLACK[3]);
  for (const y of [H - 22, 14]) { g.rect(4, y, 8, 2, GOLD[2]); g.rect(4, y, 8, 1, GOLD[3]); }
  // The bracket at the top and a white lantern hung off it.
  g.rect(2, 0, 12, 6, TIMBER[2]); g.rect(2, 0, 12, 1, TIMBER[4]);
  g.rect(9, 70, 6, 2, TIMBER[2]);
  const l = chochin(g, 13, 72, 'white', { h: 9, w: 5, cord: 2 });
  POST_LIGHT.x = l.x; POST_LIGHT.y = l.y;
  outlineLit(g);
  return done(g);
}

function agemaku() {
  const W = 16; const H = 44; const g = new Grid(W, H);
  for (let x = 0; x < W; x++) {
    const p = FIVE[Math.min(4, Math.floor(x / 3.2))];
    const k = x % 3;
    const hem = H - 2 - (x > 10 ? Math.round((x - 10) * 0.9) : 0);
    for (let y = 3; y <= hem; y++) g.set(x, y, k === 0 ? p[2] : k === 2 ? p[0] : p[1]);
  }
  g.rect(0, 1, W, 2, BAMBOO[2]); g.rect(0, 1, W, 1, BAMBOO[4]);
  for (const x of [4, 11]) g.set(x, 1, BAMBOO[0]);
  outlineLit(g);
  return done(g);
}

// The round's painted folding screen: six panels on gold, a black lacquer frame.
function backdrop(kind) {
  const W = 192; const H = 72; const g = new Grid(W, H);
  const x0 = 2; const x1 = W - 3; const y0 = 2; const y1 = H - 5;
  const ground = kind === 'moon' ? INDIGO : LEAF_GOLD;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let c = ground[2];
    if (kind === 'moon') c = y < 30 ? INDIGO[1] : INDIGO[2];
    if (r(x * 3.3 + y * 9.1) < 0.12) c = ground[kind === 'moon' ? 1 : 1 + Math.floor(r(x + y) * 3)];
    g.set(x, y, c);
  }
  // Gold clouds (long bands with round ends), across every screen.
  const cloud = (cx, cy, len) => {
    for (let dx = -len; dx <= len; dx++) {
      const end = Math.abs(dx) > len - 4 ? 1 : 2;
      for (let dy = -end; dy <= end; dy++) g.set(cx + dx, cy + dy, dy === -end ? LEAF_GOLD[4] : LEAF_GOLD[3]);
    }
  };
  const sc = (fn) => fn();
  if (kind === 'blossom') {
    cloud(40, 12, 26); cloud(150, 18, 30); cloud(100, 58, 34);
    for (let i = 0; i < 4; i++) g.thick(20 + i * 18, y1 - i * 4, 34 + i * 22, y1 - 10 - i * 6, 5 - i, BARK[1 + (i % 2)]);
    g.thick(92, y1 - 22, 140, 26, 3, BARK[1]); g.thick(110, 40, 170, 30, 2, BARK[1]); g.thick(60, 40, 30, 22, 2, BARK[1]);
    crown(g, 140, 22, 26, 12, PETAL.slice(1), 11, 8); crown(g, 70, 26, 24, 11, PETAL.slice(1), 23, 7); crown(g, 30, 18, 18, 9, PETAL.slice(1), 31, 6); crown(g, 172, 30, 14, 8, PETAL.slice(1), 47, 5);
    for (let i = 0; i < 40; i++) g.set(x0 + Math.floor(r(i * 7) * (x1 - x0)), 36 + Math.floor(r(i * 13) * 28), PETAL[2 + (i % 2)]);
  } else if (kind === 'moon') {
    g.oval(140, 20, 13, 13, MOON[1]); g.oval(137, 17, 9, 9, MOON[2]); g.set(146, 24, MOON[0]); g.set(144, 26, MOON[0]); g.set(132, 23, MOON[0]);
    cloud(60, 16, 30); cloud(160, 44, 26);
    for (let i = 0; i < 46; i++) {
      const bx = x0 + 3 + Math.floor(r(i * 5.7) * (x1 - x0 - 6)); const hgt = 16 + Math.floor(r(i * 3.1) * 18); const lean = r(i * 9) < 0.5 ? -1 : 1;
      for (let k = 0; k < hgt; k++) g.set(bx + Math.round(lean * (k * k) / (hgt * 3)), y1 - k, k > hgt - 5 ? SILVER[2] : SILVER[k % 3 ? 1 : 0]);
    }
  } else if (kind === 'pond') {
    cloud(50, 10, 30); cloud(150, 14, 24);
    for (let y = 36; y <= y1; y++) for (let x = x0; x <= x1; x++) g.set(x, y, (y + Math.floor(x / 11)) % 7 === 0 ? WATER[3] : WATER[y < 46 ? 2 : 1]);
    for (let i = 0; i < 9; i++) {
      const bx = 14 + i * 20 + Math.floor(r(i) * 6);
      for (let k = 0; k < 18; k++) { g.set(bx, y1 - k, GRASS[1]); g.set(bx + 2 + Math.round(k / 8), y1 - k + 2, GRASS[2]); }
      g.rect(bx - 2, y1 - 22, 5, 3, IRIS[1]); g.set(bx, y1 - 23, IRIS[2]); g.set(bx - 2, y1 - 20, IRIS[0]); g.set(bx + 2, y1 - 20, IRIS[0]);
    }
    for (const [x, y] of [[40, 44], [100, 50], [150, 42]]) { g.rect(x, y, 10, 1, WATER[4]); g.rect(x + 3, y + 2, 6, 1, WATER[3]); }
  } else {
    // The race: green hills, a road winding up them, pennants along it, a red sun.
    cloud(40, 12, 24); cloud(110, 8, 20);
    g.oval(160, 18, 11, 11, VERM[2]); g.oval(158, 16, 7, 7, VERM[3]);
    for (let x = x0; x <= x1; x++) {
      const h1 = Math.round(36 + 8 * Math.sin(x / 23) + 4 * Math.sin(x / 9));
      const h2 = Math.round(50 + 6 * Math.sin(x / 17 + 2));
      for (let y = h1; y <= y1; y++) g.set(x, y, y < h2 ? GRASS[2] : GRASS[1]);
      g.set(x, h1, GRASS[3]);
    }
    for (let t = 0; t <= 1; t += 0.004) {
      const x = Math.round(20 + 150 * t); const y = Math.round(y1 - 2 - 26 * t + 5 * Math.sin(t * 14));
      g.rect(x, y, 3 - Math.round(t * 1.5), 2, STRAW[4]);
    }
    for (let i = 0; i < 7; i++) {
      const t = i / 6; const x = Math.round(24 + 150 * t); const y = Math.round(y1 - 6 - 26 * t + 5 * Math.sin(t * 14));
      g.rect(x, y - 6, 1, 6, TIMBER[2]); g.rect(x + 1, y - 6, 3, 2, i % 2 ? VERM[2] : WHITE_W[2]);
    }
  }
  // The fold lines between the six panels, the black lacquer frame, gold corners, little feet.
  for (let k = 1; k < 6; k++) { const x = x0 + Math.round(k * (x1 - x0) / 6); for (let y = y0; y <= y1; y++) { g.set(x, y, BLACK[2]); g.set(x + 1, y, k % 2 ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.18)'); } }
  g.rect(0, 0, W, 2, BLACK[1]); g.rect(0, y1 + 1, W, 2, BLACK[1]); g.rect(0, 0, 2, y1 + 3, BLACK[1]); g.rect(W - 2, 0, 2, y1 + 3, BLACK[1]);
  g.rect(0, 0, W, 1, BLACK[3]);
  for (const [x, y] of [[0, 0], [W - 4, 0], [0, y1 - 1], [W - 4, y1 - 1]]) { g.rect(x, y, 4, 4, GOLD[2]); g.set(x + 1, y + 1, GOLD[3]); }
  for (const x of [8, W / 2 - 2, W - 12]) g.rect(x, y1 + 3, 4, 2, BLACK[0]);
  sc(() => 0);
  outlineSolid(g);
  return done(g);
}

function mortar() {
  const W = 24; const H = 24; const g = new Grid(W, H);
  for (let y = 8; y < H - 2; y++) {
    const t = (y - 8) / (H - 10); const half = Math.round(9 - 2 * Math.sin(t * Math.PI));
    g.rect(12 - half, y, half * 2, 1, WOOD[2]); g.set(12 - half, y, WOOD[4]); g.set(12 - half + 1, y, WOOD[3]); g.set(11 + half, y, WOOD[0]);
  }
  for (const y of [11, 19]) g.rect(4, y, 16, 1, TIMBER[1]);
  g.oval(12, 8, 9, 3, WOOD[3]); g.oval(12, 8, 7, 2, TIMBER[2]);
  g.oval(12, 7, 6, 3, WHITE_W[1]); g.oval(11, 6, 4, 2, WHITE_W[2]); g.set(10, 5, '#ffffff');
  outlineLit(g); footShadow(g, 2);
  return done(g);
}
function mallet() {
  const W = 30; const H = 8; const g = new Grid(W, H);
  g.rect(2, 3, 18, 2, WOOD[3]); g.rect(2, 3, 18, 1, WOOD[4]);
  g.rect(19, 0, 9, 7, WOOD[2]); g.rect(19, 0, 9, 1, WOOD[4]); g.rect(19, 0, 1, 7, WOOD[3]); g.rect(27, 0, 1, 7, WOOD[0]);
  g.rect(21, 0, 1, 7, TIMBER[2]); g.rect(25, 0, 1, 7, TIMBER[2]);
  outlineLit(g);
  return done(g);
}
function fishBowl() {
  const W = 16; const H = 28; const g = new Grid(W, H);
  for (const x of [3, 11]) g.rect(x, 17, 2, 11, TIMBER[2]);
  g.rect(2, 16, 12, 2, WOOD[3]); g.rect(2, 16, 12, 1, WOOD[4]); g.rect(4, 23, 8, 1, TIMBER[2]);
  g.oval(8, 9, 7, 6, 'rgba(170, 220, 240, 0.55)');
  for (let y = 8; y <= 14; y++) for (let x = 1; x < 15; x++) if (g.get(x, y)) g.set(x, y, y === 8 ? WATER[4] : WATER[3]);
  g.rect(4, 3, 8, 1, 'rgba(220, 240, 250, 0.7)');
  g.oval(8, 11, 3, 2, KOI.orange[1]); g.set(7, 10, KOI.orange[2]); g.set(5, 11, KOI.orange[0]); g.set(4, 10, KOI.orange[1]); g.set(4, 12, KOI.orange[1]);
  g.set(10, 10, BLACK[0]);
  g.rect(8, 7, 3, 1, GOLD[2]); g.set(8, 6, GOLD[3]); g.set(10, 6, GOLD[3]);
  g.set(3, 5, '#ffffff');
  outlineSolid(g); footShadow(g, 1);
  return done(g);
}
function teaTable() {
  const W = 22; const H = 16; const g = new Grid(W, H);
  g.rect(1, 7, 20, 3, BLACK[1]); g.rect(1, 7, 20, 1, BLACK[3]);
  for (const x of [2, 18]) g.rect(x, 10, 2, 6, BLACK[1]);
  g.rect(5, 6, 12, 2, VERM[2]); g.rect(5, 6, 12, 1, VERM[3]);
  g.rect(12, 3, 4, 3, WHITE_W[2]); g.rect(12, 5, 4, 1, WHITE_W[0]); g.set(13, 3, PINE[3]); g.set(14, 3, PINE[3]);
  g.oval(7, 4, 2, 2, VERM[2]); g.set(6, 3, VERM[4]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function finish() {
  const W = 48; const H = 32; const g = new Grid(W, H);
  for (const x of [3, 42]) {
    for (let y = 2; y < H - 3; y++) g.rect(x, y, 3, 1, Math.floor((y + x) / 3) % 2 ? VERM[2] : WHITE_W[2]);
    g.rect(x - 1, H - 4, 5, 3, BLACK[1]); g.rect(x, 0, 3, 2, GOLD[2]);
  }
  for (let x = 6; x <= 41; x++) {
    const t = (x - 6) / 35; const y = Math.round(9 + 4 * Math.sin(t * Math.PI));
    g.set(x, y, VERM[2]); g.set(x, y + 1, VERM[1]);
  }
  g.rect(22, 12, 5, 4, WHITE_W[2]); g.set(23, 13, VERM[1]); g.set(25, 13, VERM[1]); g.set(24, 14, VERM[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function cloth() {
  const W = 32; const H = 10; const g = new Grid(W, H);
  for (let x = 2; x < 30; x++) {
    const top = 2 + Math.round(2 * Math.sin(x / 3) * (x > 20 ? 0.4 : 1)); const bot = 8 - Math.round(r(x) * 1.5);
    for (let y = top; y <= bot; y++) g.set(x, y, y === top ? WHITE_W[2] : (x + y) % 5 === 0 ? WHITE_W[0] : WHITE_W[1]);
    g.set(x, bot, GOLD[1]);
  }
  outlineLit(g);
  return done(g);
}
function prizeTable() {
  const W = 32; const H = 30; const g = new Grid(W, H);
  g.rect(1, 14, 30, 10, WHITE_W[2]); g.rect(1, 14, 30, 1, '#ffffff');
  for (let x = 1; x < 31; x++) for (let y = 21; y < 24; y++) g.set(x, y, Math.floor(x / 4) % 2 ? RED_W[1] : WHITE_W[2]);
  for (const x of [3, 27]) g.rect(x, 24, 2, 6, BLACK[1]);
  // The empty stand (a sanbo) where the little figure stood, and the rosette.
  g.rect(16, 8, 10, 2, HINOKI[4]); g.rect(17, 10, 8, 4, HINOKI[3]); g.rect(19, 11, 4, 2, HINOKI[1]);
  g.oval(8, 10, 4, 4, VERM[2]); g.oval(8, 10, 2, 2, VERM[4]); g.set(8, 10, GOLD[3]);
  g.rect(6, 14, 2, 4, VERM[1]); g.rect(9, 14, 2, 3, VERM[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// ====================================================================================================================
// BACKSTAGE
// ====================================================================================================================
function curtain(f) {
  const W = 48; const H = 64; const g = new Grid(W, H);
  for (let x = 2; x < W - 2; x++) {
    const p = FIVE[Math.min(4, Math.floor((x - 2) / 8.8))]; const k = (x - 2) % 9;
    const sway = f && x > W / 2 ? Math.round(Math.sin((x - W / 2) / 6)) : 0;
    const hem = H - 1 - sway;
    for (let y = 4; y <= hem; y++) {
      let c = p[1];
      if (k === 0 || k === 5) c = p[0]; else if (k === 1 || k === 2) c = p[2];
      if (y > hem - 2) c = p[0];
      g.set(x, y, c);
    }
  }
  // The bamboo rod, its cords to pegs in the wall.
  g.rect(0, 2, W, 2, BAMBOO[2]); g.rect(0, 2, W, 1, BAMBOO[4]);
  for (const x of [1, W - 2]) { g.rect(x, 0, 1, 2, BLACK[1]); g.set(x, 0, GOLD[2]); }
  // The stage light, through the gap at the right-hand edge.
  for (let y = 6; y < H; y++) { g.set(W - 3, y, 'rgba(255, 236, 190, 0.85)'); g.set(W - 2, y, 'rgba(255, 226, 170, 0.4)'); }
  outlineSolid(g);
  return done(g);
}
function costumeRack(b) {
  const W = 32; const H = 42; const g = new Grid(W, H);
  // The lacquer stand: two posts, a top bar with turned-up ends, a low bar, feet.
  for (const x of [3, 27]) post(g, x, 6, H - 3, 2, BLACK);
  g.rect(0, 5, W, 2, BLACK[1]); g.rect(0, 5, W, 1, BLACK[3]); g.set(0, 4, BLACK[1]); g.set(W - 1, 4, BLACK[1]);
  g.rect(3, 30, 26, 1, BLACK[2]);
  for (const x of [1, 25]) g.rect(x, H - 2, 6, 2, BLACK[1]);
  if (!b) {
    // A tiger, stripes and all, hung by its arms across the bar; a sun beside it, slightly squashed.
    g.rect(4, 7, 18, 20, '#e08a2a'); g.rect(4, 7, 18, 1, '#f8b050');
    for (let y = 9; y < 27; y += 4) for (let x = 5; x < 21; x++) if ((x + y) % 7 < 3) g.set(x, y, TIMBER[0]);
    g.rect(10, 7, 6, 8, '#f8e0b0');
    g.oval(24, 18, 5, 4, GOLD[2]); g.oval(23, 17, 3, 2, GOLD[3]);
    for (let a = 0; a < 8; a++) g.set(24 + Math.round(Math.cos(a * 0.8) * 7), 18 + Math.round(Math.sin(a * 0.8) * 5), GOLD[1]);
  } else {
    // A long blue coat (SECOND on the back), a fish's tail, a tall hat on the end post.
    g.rect(5, 7, 14, 28, INDIGO[2]); g.rect(5, 7, 14, 1, INDIGO[4]); g.rect(5, 7, 1, 28, INDIGO[3]);
    g.rect(8, 14, 8, 2, WHITE_W[2]); g.rect(9, 18, 6, 1, WHITE_W[1]);
    g.poly([[20, 7], [25, 7], [24, 20], [27, 26], [21, 24], [18, 27], [20, 20]], KOI.orange[1]);
    g.line(21, 9, 22, 19, KOI.orange[2]);
    g.rect(26, 0, 4, 5, BLACK[1]); g.set(26, 0, BLACK[3]);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function mirror() {
  const W = 16; const H = 30; const g = new Grid(W, H);
  g.rect(2, 22, 12, 8, BLACK[1]); g.rect(2, 22, 12, 1, BLACK[3]); g.rect(7, 25, 2, 1, GOLD[2]);
  for (const x of [3, 11]) g.rect(x, 6, 2, 16, BLACK[1]);
  g.oval(8, 12, 5, 6, BLACK[2]); g.oval(8, 12, 4, 5, SILVER[1]); g.oval(7, 10, 2, 3, SILVER[2]); g.set(10, 15, SILVER[0]);
  g.rect(6, 3, 5, 2, PETAL[2]); g.set(5, 4, PETAL[1]); g.set(11, 4, PETAL[1]); g.set(7, 5, PETAL[1]); g.set(10, 6, PETAL[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function ropeRail() {
  const W = 32; const H = 48; const g = new Grid(W, H);
  for (const x of [1, 28]) post(g, x, 20, H - 2, 3, TIMBER);
  g.rect(0, 26, W, 3, TIMBER[3]); g.rect(0, 26, W, 1, TIMBER[4]);
  for (let x = 4; x < 28; x += 5) { g.rect(x, 24, 1, 6, IRON[2]); g.set(x, 24, IRON[3]); }
  for (let k = 0; k < 5; k++) {
    const x = 4 + k * 5;
    g.line(x + (k % 2), 0, x, 25, STRAW[k % 2 ? 2 : 1]);
    g.oval(x, 34 + (k % 2) * 3, 2, 4, STRAW[2]); g.set(x, 33 + (k % 2) * 3, STRAW[4]);
  }
  g.rect(13, 12, 5, 6, WHITE_W[2]); g.rect(14, 14, 3, 1, VERM[1]); g.rect(14, 16, 2, 1, VERM[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function sandbag() {
  const W = 14; const H = 30; const g = new Grid(W, H);
  g.rect(7, 0, 1, 12, STRAW[1]);
  g.oval(7, 20, 6, 8, STRAW[2]); g.oval(6, 18, 4, 5, STRAW[3]);
  for (const y of [14, 26]) g.rect(2, y, 10, 1, STRAW[0]);
  for (let y = 13; y < 28; y++) if (y % 2) g.set(10, y, STRAW[1]);
  g.set(5, 19, BLACK[0]); g.set(9, 19, BLACK[0]); g.rect(6, 22, 3, 1, BLACK[0]); g.set(5, 21, BLACK[0]); g.set(9, 21, BLACK[0]);
  outlineLit(g);
  return done(g);
}
const URN_LIGHT = { x: 8, y: 20 };
function teaUrn(f) {
  const W = 16; const H = 32; const g = new Grid(W, H);
  g.rect(1, 27, 14, 2, BLACK[1]); for (const x of [2, 12]) g.rect(x, 29, 2, 3, BLACK[1]);
  g.oval(8, 23, 6, 4, CERAMIC[1]); g.rect(2, 20, 13, 1, CERAMIC[3]); g.oval(6, 23, 2, 2, CERAMIC[2]); g.set(10, 24, CERAMIC[0]);
  g.rect(4, 19, 9, 1, FIRE[1]); g.set(6, 19, FIRE[3]); g.set(9, 19, FIRE[2]);
  g.oval(8, 14, 5, 5, COPPER[2]); g.oval(7, 13, 3, 3, COPPER[3]); g.set(6, 12, COPPER[4]);
  g.rect(3, 18, 11, 1, COPPER[0]);
  g.line(13, 13, 15, 11, COPPER[1]);
  g.rect(7, 8, 3, 1, COPPER[1]);
  for (let a = 0; a <= 8; a++) g.set(8 + Math.round(Math.cos(Math.PI + a * Math.PI / 8) * 5), 9 + Math.round(-Math.sin(a * Math.PI / 8) * 4), BLACK[2]);
  // Steam off the spout.
  const s = f ? [[15, 8], [14, 6], [15, 4], [14, 2]] : [[15, 9], [16, 7], [15, 5], [15, 3]];
  s.forEach(([x, y], i) => { g.set(Math.min(W - 1, x), y, STEAM[Math.min(2, i >> 1)]); g.set(Math.min(W - 1, x) - 1, y - 1, STEAM[2]); });
  outlineSolid(g);
  return done(g);
}
function stool() {
  const W = 14; const H = 12; const g = new Grid(W, H);
  g.rect(1, 3, 12, 3, WOOD[3]); g.rect(1, 3, 12, 1, WOOD[4]); g.rect(1, 5, 12, 1, WOOD[1]);
  for (const x of [2, 10]) g.rect(x, 6, 2, 6, WOOD[1]);
  g.rect(4, 9, 6, 1, WOOD[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function ribbonBox() {
  const W = 16; const H = 14; const g = new Grid(W, H);
  g.rect(1, 6, 14, 7, BLACK[1]); g.rect(1, 6, 14, 1, BLACK[3]); g.rect(1, 12, 14, 1, GOLD[1]);
  g.rect(1, 3, 14, 2, BLACK[2]); g.rect(1, 3, 14, 1, BLACK[3]);
  for (const [x, c] of [[3, VERM[2]], [6, VERM[3]], [9, VERM[2]], [12, INDIGO[3]]]) { g.rect(x, 5, 2, 3, c); g.set(x, 8, c); }
  g.rect(10, 8, 3, 5, VERM[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function trap(open) {
  const W = 32; const H = 16; const g = new Grid(W, H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) g.set(x, y, open ? DARK : HINOKI[(Math.floor(y / 5) % 2) ? 2 : 1]);
  if (open) {
    for (const x of [9, 21]) g.rect(x, 1, 2, H - 2, WOOD[2]);
    for (let y = 3; y < H - 1; y += 4) g.rect(9, y, 14, 1, WOOD[3]);
    g.rect(1, 1, W - 2, 1, TIMBER[0]);
  } else {
    for (let y = 1; y < H - 1; y += 5) g.rect(1, y, W - 2, 1, HINOKI[0]);
    g.rect(22, 6, 7, 2, IRON[2]); g.rect(22, 6, 7, 1, IRON[3]); g.rect(27, 5, 2, 4, IRON[1]);
    g.oval(9, 8, 2, 2, IRON[2]); g.set(9, 8, HINOKI[1]);
  }
  g.rect(0, 0, W, 1, TIMBER[1]); g.rect(0, H - 1, W, 1, TIMBER[1]); g.rect(0, 0, 1, H, TIMBER[1]); g.rect(W - 1, 0, 1, H, TIMBER[1]);
  return done(g);
}
function sceneryFlat(kind) {
  const W = 20; const H = 42; const g = new Grid(W, H);
  const lean = (y, side) => Math.round((H - y) * (side ? -0.18 : 0.18));
  const paint = (xa, xb, top, side, fill) => {
    for (let y = top; y < H - 1; y++) {
      const s = lean(y, side); const a = xa + s; const b = xb + s;
      for (let x = a; x <= b; x++) g.set(x, y, fill(x - a, y - top, b - a));
      g.set(a, y, WOOD[3]); g.set(b, y, WOOD[1]);
    }
    const s = lean(top, side); g.rect(xa + s, top, xb - xa + 1, 1, WOOD[4]);
  };
  if (kind === 'gap') {
    paint(1, 8, 6, 0, (x, y) => (y > 26 ? CANVAS[1] : x < 4 ? '#7a9ab8' : CANVAS[2]));
    paint(11, 18, 6, 1, (x, y) => (y > 26 ? CANVAS[1] : x > 4 ? '#c0a070' : CANVAS[2]));
    // The gap at their feet: low and dark.
    for (let y = H - 11; y < H - 1; y++) for (let x = 8; x <= 12; x++) g.set(x, y, DARK);
  } else if (kind === 'sun') {
    paint(2, 15, 2, 0, (x, y) => (y < 22 ? '#a8bcc8' : '#9aa87a'));
    g.oval(10, 14, 4, 4, '#d8c070'); g.oval(9, 13, 2, 2, '#e8d890');
  } else {
    paint(3, 16, 2, 1, (x, y) => (y < 16 ? CANVAS[2] : WATER[2]));
    for (let x = 0; x < 13; x++) { const y = 18 - Math.round(4 * Math.sin(x / 2.2)); g.set(x + 2, y, WHITE_W[2]); g.set(x + 2, y + 1, WATER[3]); }
    g.rect(4, 26, 8, 1, WATER[1]); g.rect(6, 31, 8, 1, WATER[1]);
  }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function crate() {
  const W = 16; const H = 18; const g = new Grid(W, H);
  g.rect(1, 4, 14, 13, HINOKI[2]); g.rect(1, 4, 14, 1, HINOKI[4]); g.rect(1, 4, 1, 13, HINOKI[3]); g.rect(14, 4, 1, 13, HINOKI[0]);
  g.rect(1, 10, 14, 1, HINOKI[1]);
  g.rect(7, 4, 2, 13, STRAW[2]); g.rect(1, 7, 14, 1, STRAW[2]);
  g.rect(3, 12, 4, 4, WHITE_W[2]); g.set(4, 13, BLACK[0]); g.set(5, 14, BLACK[0]); g.set(4, 15, BLACK[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function streamerCrate() {
  const W = 16; const H = 16; const g = new Grid(W, H);
  for (let y = 6; y < 15; y++) for (let x = 1; x < 15; x++) g.set(x, y, (x + y) % 3 === 0 ? STRAW[1] : (x * 2 + y) % 5 === 0 ? STRAW[0] : STRAW[2]);
  g.rect(1, 6, 14, 1, STRAW[3]); g.rect(1, 14, 14, 1, STRAW[0]);
  const cols = [VERM[2], GOLD[2], PINE[3], INDIGO[3], PETAL[2], WHITE_W[2]];
  for (let k = 0; k < 6; k++) { const x = 2 + k * 2; g.rect(x, 2 + (k % 3), 2, 5, cols[k]); g.set(x + (k % 2), 7 + (k % 2) * 2, cols[k]); }
  g.line(13, 6, 15, 12, cols[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function maskBoard() {
  const W = 40; const H = 22; const g = new Grid(W, H);
  g.rect(0, 2, W, 3, WOOD[2]); g.rect(0, 2, W, 1, WOOD[4]);
  const face = (cx, base, kind) => {
    g.rect(cx, 4, 1, 2, BLACK[0]);
    g.oval(cx, base + 6, 4, 6, kind === 'oni' ? VERM[2] : kind === 'fox' ? WHITE_W[2] : '#f6e8d8');
    if (kind === 'okame') { g.set(cx - 2, base + 9, PETAL[1]); g.set(cx + 2, base + 9, PETAL[1]); g.set(cx - 2, base + 5, BLACK[0]); g.set(cx + 2, base + 5, BLACK[0]); g.set(cx, base + 10, VERM[2]); }
    if (kind === 'hyotto') { g.set(cx - 2, base + 5, BLACK[0]); g.set(cx + 1, base + 4, BLACK[0]); g.rect(cx + 1, base + 9, 2, 2, '#f6e8d8'); g.set(cx + 2, base + 10, VERM[1]); }
    if (kind === 'oni') { g.set(cx - 3, base, GOLD[2]); g.set(cx + 3, base, GOLD[2]); g.set(cx - 3, base + 1, GOLD[2]); g.set(cx + 3, base + 1, GOLD[2]); g.rect(cx - 2, base + 5, 2, 1, GOLD[3]); g.rect(cx + 1, base + 5, 2, 1, GOLD[3]); g.rect(cx - 2, base + 9, 5, 1, BLACK[0]); }
    if (kind === 'fox') { g.set(cx - 3, base, WHITE_W[2]); g.set(cx + 3, base, WHITE_W[2]); g.set(cx - 2, base + 5, VERM[2]); g.set(cx + 2, base + 5, VERM[2]); g.rect(cx - 1, base + 4, 3, 1, VERM[1]); g.set(cx, base + 10, BLACK[0]); }
  };
  face(6, 5, 'okame'); face(15, 5, 'oni'); face(25, 5, 'fox'); face(34, 5, 'hyotto');
  outlineLit(g);
  return done(g);
}
function screen() {
  const W = 32; const H = 32; const g = new Grid(W, H);
  for (let p = 0; p < 2; p++) {
    const x0 = 1 + p * 15;
    g.rect(x0, 2, 15, 28, BLACK[1]);
    g.rect(x0 + 2, 4, 11, 24, p ? WHITE_W[1] : WHITE_W[2]);
    g.rect(x0 + 2, 15, 11, 1, BLACK[2]);
  }
  g.line(6, 26, 10, 8, PINE[0]); g.line(10, 8, 12, 6, PINE[0]);
  for (const [x, y] of [[8, 14], [11, 9], [7, 20], [21, 10], [24, 18]]) { g.set(x, y, PINE[2]); g.set(x + 1, y, PINE[1]); g.set(x - 1, y + 1, PINE[2]); }
  g.line(20, 26, 22, 6, PINE[0]);
  for (const x of [3, 27]) g.rect(x, 30, 3, 2, BLACK[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function mat() {
  const W = 32; const H = 14; const g = new Grid(W, H);
  for (let y = 1; y < 13; y++) for (let x = 1; x < 31; x++) g.set(x, y, x % 2 ? STRAW[3] : STRAW[2]);
  g.rect(1, 1, 30, 2, INDIGO[2]); g.rect(1, 11, 30, 2, INDIGO[2]);
  outlineLit(g);
  return done(g);
}
function bench() {
  const W = 32; const H = 14; const g = new Grid(W, H);
  g.rect(1, 4, 30, 4, HINOKI[3]); g.rect(1, 4, 30, 1, HINOKI[5]); g.rect(1, 7, 30, 1, HINOKI[0]);
  for (let x = 4; x < 30; x += 7) g.set(x, 5, HINOKI[2]);
  for (const x of [3, 23]) { g.rect(x, 8, 6, 6, STONE[2]); g.rect(x, 8, 6, 1, STONE[4]); g.rect(x + 5, 9, 1, 5, STONE[0]); g.set(x + 1, 10, MOSS[1]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
const WALL_LIGHTS = [];
function wallLanterns() {
  const W = 48; const H = 24; const g = new Grid(W, H);
  for (const x of [1, 46]) { g.rect(x, 1, 2, 3, TIMBER[3]); }
  for (let x = 2; x < 46; x++) g.set(x, 2 + Math.round(2 * Math.sin(((x - 2) / 44) * Math.PI)), BLACK[1]);
  WALL_LIGHTS.length = 0;
  for (const [x, c] of [[12, 'red'], [24, 'white'], [36, 'red']]) WALL_LIGHTS.push(chochin(g, x, 4 + (x === 24 ? 0 : 0), c, { h: 8, w: 6, cord: 1 }));
  outlineLit(g);
  return done(g);
}

// ====================================================================================================================
// UNDER THE STAGE
// ====================================================================================================================
function leg() {
  const W = 14; const H = 48; const g = new Grid(W, H);
  post(g, 3, 0, H - 7, 8, TIMBER);
  for (let y = 4; y < H - 8; y += 7) g.set(5, y, TIMBER[1]);
  g.oval(7, H - 4, 6, 3, STONE[2]); g.oval(6, H - 5, 4, 1, STONE[4]);
  for (const y of [H - 14, H - 17, H - 21]) g.rect(4, y, 3, 1, STONE[4]);
  outlineLit(g);
  return done(g);
}
function lightSlits() {
  const W = 32; const H = 12; const g = new Grid(W, H);
  for (let k = 0; k < 3; k++) for (let x = 2; x < 30; x++) { const y = 2 + k * 4 + Math.round((x - 16) / 14); g.set(x, y, BEAM[k === 1 ? 0 : 1]); }
  for (let i = 0; i < 6; i++) g.set(3 + Math.floor(r(i * 3) * 26), Math.floor(r(i * 7) * 11), BEAM[2]);
  return done(g);
}
function cards() {
  const W = 40; const H = 24; const g = new Grid(W, H);
  g.rect(0, 1, W, 4, TIMBER[2]); g.rect(0, 1, W, 1, TIMBER[4]); g.rect(0, 4, W, 1, TIMBER[0]);
  for (let k = 0; k < 6; k++) {
    const x = 2 + k * 6 + (k > 2 ? 1 : 0); const y = 5 + (k % 2) * 2; const h = 10 + (k % 3);
    g.rect(x, y, 5, h, k === 2 ? '#f0e0c0' : WHITE_W[2]); g.rect(x, y, 5, 1, WHITE_W[1]);
    for (let l = y + 2; l < y + h - 1; l += 2) g.rect(x + 1, l, 2 + ((l + k) % 2), 1, BLACK[3]);
    g.set(x + 2, y, VERM[2]);
  }
  outlineLit(g);
  return done(g);
}
function candle(f) {
  const W = 12; const H = 20; const g = new Grid(W, H);
  for (let y = 11; y < 19; y++) { const half = 4 + Math.round((y - 11) / 7); g.rect(6 - half, y, half * 2, 1, WOOD[2]); g.set(6 - half, y, WOOD[3]); }
  g.rect(1, 11, 10, 1, WOOD[4]); g.rect(1, 15, 10, 1, IRON[1]);
  g.rect(5, 6, 3, 5, WHITE_W[2]); g.set(5, 6, '#ffffff'); g.rect(4, 10, 5, 1, WHITE_W[1]); g.set(8, 9, WHITE_W[1]);
  if (f) { g.set(6, 3, FIRE[2]); g.rect(6, 4, 1, 2, FIRE[3]); g.set(5, 5, FIRE[1]); } else { g.set(6, 2, FIRE[2]); g.set(7, 3, FIRE[2]); g.rect(6, 4, 1, 2, FIRE[4]); g.set(5, 4, FIRE[1]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function practiceMirror() {
  const W = 16; const H = 20; const g = new Grid(W, H);
  g.rect(1, 11, 14, 8, HINOKI[2]); g.rect(1, 11, 14, 1, HINOKI[4]); g.rect(1, 15, 14, 1, HINOKI[1]);
  g.oval(8, 6, 4, 5, BLACK[1]); g.oval(8, 6, 3, 4, SILVER[1]); g.set(7, 4, SILVER[2]); g.set(6, 5, SILVER[2]);
  g.rect(8, 11, 1, 2, BLACK[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function tally(me) {
  const W = 12; const H = 44; const g = new Grid(W, H);
  post(g, 2, 2, H - 2, 8, HINOKI);
  g.rect(1, 2, 10, 5, WHITE_W[2]); g.rect(3, 4, me ? 3 : 6, 1, BLACK[0]); if (me) g.rect(7, 4, 2, 1, BLACK[0]);
  if (me) {
    for (let y = 9; y < H - 3; y += 2) { g.rect(3, y, 4, 1, BLACK[2]); if ((y >> 1) % 5 === 0) g.set(7, y, BLACK[2]); }
  } else {
    for (let k = 0; k < 4; k++) { g.line(3, 9 + k * 2, 9, 9 + k, 'rgba(230, 230, 240, 0.45)'); }
    g.line(3, 9, 9, 15, 'rgba(230, 230, 240, 0.45)'); g.line(9, 9, 3, 15, 'rgba(230, 230, 240, 0.45)');
  }
  outlineSolid(g); footShadow(g, 1);
  return done(g);
}
function ladder() {
  const W = 16; const H = 48; const g = new Grid(W, H);
  for (const x of [2, 12]) post(g, x, 0, H - 1, 2, WOOD);
  for (let y = 4; y < H; y += 7) { g.rect(3, y, 10, 2, WOOD[2]); g.rect(3, y, 10, 1, WOOD[4]); }
  outlineLit(g);
  return done(g);
}

// ====================================================================================================================
// THE BACK GARDEN
// ====================================================================================================================
const GATE_LIGHTS = [];
function gardenGate() {
  const W = 64; const H = 56; const g = new Grid(W, H);
  // Through the gate: the lane going up between the bathhouse's back and a neighbour's, lamplight at its far end.
  for (let y = 8; y < H; y++) for (let x = 8; x < W - 8; x++) g.set(x, y, y < 24 ? (y < 14 ? TIMBER[1] : '#6a4a3a') : EARTH[2 + ((x * 3 + y) % 7 === 0 ? 1 : 0)]);
  for (let y = 14; y < 24; y++) { g.set(8, y, PLASTER[1]); g.set(9, y, PLASTER[2]); g.set(W - 10, y, PLASTER[1]); g.set(W - 9, y, PLASTER[0]); }
  g.rect(26, 15, 12, 6, '#f8c070'); g.rect(27, 16, 10, 4, '#ffe0a0');
  for (const [x, y] of [[30, 28], [34, 34], [29, 41], [33, 49]]) { g.oval(x, y, 4, 2, STONE[3]); g.oval(x - 1, y - 1, 2, 1, STONE[4]); }
  for (let y = 26; y < H; y++) { g.set(9 + (y % 3 === 0 ? 1 : 0), y, GRASS[2]); g.set(W - 10 - (y % 4 === 0 ? 1 : 0), y, GRASS[2]); }
  // The posts and the little roof (brown tiles, turned-up ends), a lantern under it.
  for (const x of [4, W - 10]) post(g, x, 10, H - 1, 6, WOOD);
  g.rect(2, 10, W - 4, 3, WOOD[2]); g.rect(2, 10, W - 4, 1, WOOD[4]);
  for (let x = 0; x < W; x++) {
    const lift = x < 6 ? 6 - x : x > W - 7 ? x - (W - 7) : 0;
    for (let y = 1 - Math.round(lift / 2); y <= 8 - Math.round(lift / 2); y++) g.set(x, y, (x % 4 === 0) ? '#4a2c1e' : y === 8 - Math.round(lift / 2) ? '#c08a6a' : '#7c4c36');
  }
  g.rect(4, 0, W - 8, 2, '#3e2418');
  GATE_LIGHTS.length = 0;
  GATE_LIGHTS.push(chochin(g, W / 2, 13, 'red', { h: 7, w: 5, cord: 1 }));
  outlineLit(g);
  return done(g);
}
function gardenCherry() {
  const W = 72; const H = 86; const g = new Grid(W, H);
  // A stone ring at the foot, the old trunk leaning towards the wall, a wooden crutch under its low bough.
  g.oval(36, H - 5, 14, 4, STONE[1]); g.oval(36, H - 6, 12, 3, EARTH[1]); g.oval(36, H - 7, 9, 2, EARTH[2]);
  const tr = [[36, H - 7], [35, H - 24], [30, H - 40], [24, H - 52]];
  for (let i = 0; i + 1 < tr.length; i++) g.thick(tr[i][0], tr[i][1], tr[i + 1][0], tr[i + 1][1], 7 - i * 2, BARK[1]);
  for (let i = 0; i + 1 < tr.length; i++) g.line(tr[i][0] - 2, tr[i][1], tr[i + 1][0] - 2, tr[i + 1][1], BARK[3]);
  g.thick(33, H - 36, 52, H - 46, 3, BARK[1]); g.thick(50, H - 46, 62, H - 50, 2, BARK[1]);
  g.thick(29, H - 44, 12, H - 50, 2, BARK[1]);
  g.rect(56, H - 47, 2, 40, WOOD[1]); g.rect(55, H - 48, 4, 2, WOOD[2]); g.set(56, H - 47, WOOD[3]);
  g.rect(53, H - 47, 7, 1, STRAW[2]);
  crown(g, 30, 24, 26, 18, PETAL, 501, 11); crown(g, 54, 34, 16, 11, PETAL, 517, 7); crown(g, 12, 38, 11, 8, PETAL, 533, 6);
  for (let i = 0; i < 14; i++) g.set(Math.floor(r(i * 5.1) * W), H - 2 - Math.floor(r(i * 2.3) * 3), PETAL[3]);
  outlineLit(g);
  return done(g);
}
function maple(small) {
  const W = small ? 30 : 46; const H = small ? 42 : 58; const g = new Grid(W, H);
  const cx = W / 2;
  g.thick(cx, H - 2, cx - 1, H - (small ? 16 : 22), small ? 2 : 3, BARK[1]);
  g.thick(cx - 1, H - (small ? 16 : 22), cx - 8, H - (small ? 24 : 34), 2, BARK[1]);
  g.thick(cx, H - (small ? 16 : 22), cx + 8, H - (small ? 26 : 36), 2, BARK[1]);
  g.line(cx - 1, H - 2, cx - 1, H - 14, BARK[3]);
  // Tiers of leaves, flat-bottomed like a maple's, red going to orange at the top.
  const tiers = small ? [[cx - 5, 22, 9, 5], [cx + 5, 17, 9, 5], [cx, 10, 10, 6]] : [[cx - 9, 32, 13, 6], [cx + 9, 28, 13, 6], [cx - 3, 20, 15, 7], [cx + 4, 10, 12, 6]];
  tiers.forEach(([x, y, rx, ry], i) => crown(g, x, y, rx, ry, MAPLE, 700 + i * 13 + (small ? 50 : 0), 7));
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
const YUKIMI_LIGHT = { x: 12, y: 13 };
function yukimi() {
  const W = 24; const H = 28; const g = new Grid(W, H);
  // Three curved legs, the light box, the broad hat, a little knob.
  for (const [a, b] of [[5, 8], [12, 12], [19, 16]]) { g.line(a, H - 2, b, H - 10, STONE[2]); g.line(a + 1, H - 2, b + 1, H - 10, STONE[1]); }
  g.rect(6, H - 12, 12, 2, STONE[3]);
  g.rect(8, 10, 8, 7, STONE[2]); g.rect(10, 11, 4, 5, '#ffd890'); g.rect(11, 12, 2, 3, '#fff0c0');
  g.poly([[1, 10], [12, 3], [23, 10], [20, 10], [12, 6], [4, 10]], STONE[3]); g.rect(1, 8, 22, 2, STONE[2]); g.rect(1, 8, 22, 1, STONE[4]);
  g.oval(12, 3, 2, 2, STONE[3]); g.set(11, 2, STONE[4]);
  g.set(4, 9, MOSS[1]); g.set(18, 8, MOSS[2]); g.set(7, H - 4, MOSS[1]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function koi(f) {
  const W = 40; const H = 16; const g = new Grid(W, H);
  const fish = (cx, cy, dir, pal, spots, t) => {
    for (let k = 0; k < 9; k++) {
      const x = cx - dir * k; const y = cy + Math.round(Math.sin(t + k * 0.6) * 1.2);
      const w = k < 2 ? 1 : k < 6 ? 2 : 1;
      for (let dy = -w + 1; dy < w; dy++) g.set(x, y + dy, k === 0 ? pal[2] : (spots && k % 3 === 1) ? spots : pal[1]);
    }
    const tx = cx - dir * 9; const ty = cy + Math.round(Math.sin(t + 5.4) * 1.2);
    g.set(tx - dir, ty - 1, pal[0]); g.set(tx - dir, ty + 1, pal[0]);
  };
  const ph = f * 2.1;
  fish(16 + f * 3, 6, 1, KOI.orange, KOI.white[1], ph);
  fish(26 - f * 2, 11, -1, KOI.white, KOI.red[1], ph + 1.5);
  // A ring on the water where one just rose.
  if (f === 1) { g.set(30, 4, 'rgba(220, 240, 255, 0.5)'); g.set(32, 4, 'rgba(220, 240, 255, 0.5)'); g.set(31, 3, 'rgba(220, 240, 255, 0.5)'); g.set(31, 5, 'rgba(220, 240, 255, 0.5)'); }
  return done(g);
}
function frog(f) {
  const W = 12; const H = 10; const g = new Grid(W, H);
  g.oval(6, 6, 4, 3, FROG[1]); g.oval(5, 5, 2, 1, FROG[2]);
  g.set(3, 3, FROG[2]); g.set(8, 3, FROG[2]); g.set(3, 2, BLACK[0]); g.set(8, 2, BLACK[0]);
  g.rect(2, 8, 2, 1, FROG[0]); g.rect(8, 8, 2, 1, FROG[0]);
  if (f) g.rect(5, 8, 2, 1, FROG[3]);
  outlineLit(g);
  return done(g);
}
function petalTrail(seed) {
  const W = 32; const H = 16; const g = new Grid(W, H);
  for (let i = 0; i < 30; i++) {
    const t = r(seed + i * 3); const x = Math.round(t * 30); const y = Math.round(12 - t * 9 + (r(seed + i * 7) - 0.5) * 4);
    g.set(x, y, PETAL[1 + Math.floor(r(seed + i) * 4)]);
    if (r(seed + i * 11) < 0.4) g.set(x + 1, y, PETAL[2]);
  }
  return done(g);
}
function barePatch(stage) {
  const W = 16; const H = 12; const g = new Grid(W, H);
  g.oval(8, 6, 6, 4, EARTH[2]); g.oval(7, 5, 4, 2, EARTH[3]);
  for (let i = 0; i < 6; i++) g.set(3 + Math.floor(r(i * 5 + 3) * 10), 3 + Math.floor(r(i * 9) * 6), EARTH[1]);
  if (stage === 1) { g.oval(8, 6, 3, 2, EARTH[1]); g.oval(8, 7, 2, 1, EARTH[0]); g.rect(12, 3, 3, 2, EARTH[3]); }
  if (stage === 2) { g.oval(7, 6, 3, 2, EARTH[0]); g.rect(11, 6, 4, 3, IRON[2]); g.rect(11, 6, 4, 1, IRON[3]); g.rect(3, 2, 3, 2, EARTH[3]); g.rect(12, 2, 2, 2, EARTH[3]); }
  return done(g);
}
function shishi(f) {
  const W = 28; const H = 24; const g = new Grid(W, H);
  // The stone basin, the post and pivot, the bamboo tube tipping.
  g.oval(20, H - 5, 7, 4, STONE[2]); g.oval(20, H - 6, 5, 2, WATER[2]); g.set(18, H - 7, WATER[4]);
  for (const x of [8, 12]) g.rect(x, 8, 2, H - 9, BAMBOO[1]);
  g.rect(7, 12, 8, 1, BAMBOO[0]);
  const ang = [-0.45, 0, 0.42][f];
  const px = 11; const py = 12;
  for (let k = -9; k <= 11; k++) { const x = px + Math.round(Math.cos(ang) * k); const y = py + Math.round(Math.sin(ang) * k); g.set(x, y, BAMBOO[2]); g.set(x, y - 1, BAMBOO[3]); }
  // The pipe dripping into it from the left.
  g.rect(0, 4, 5, 2, BAMBOO[2]); g.rect(0, 4, 5, 1, BAMBOO[4]); g.rect(0, 4, 1, H - 6, BAMBOO[1]);
  if (f === 0) g.set(5, 7, WATER[3]);
  if (f === 2) { g.set(22, 17, WATER[3]); g.set(23, 18, WATER[4]); }
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function stepStone(seed) {
  const W = 16; const H = 10; const g = new Grid(W, H);
  g.oval(8, 5, 6, 3, STONE[2]); g.oval(7, 4, 4, 2, STONE[3]); g.set(5, 3, STONE[4]);
  if (r(seed) < 0.6) g.set(12, 6, MOSS[1]);
  outlineLit(g);
  return done(g);
}
function pot() {
  const W = 14; const H = 18; const g = new Grid(W, H);
  for (let y = 9; y < 17; y++) { const half = 5 - Math.round(Math.abs(y - 12) / 3); g.rect(7 - half, y, half * 2, 1, CERAMIC[1]); g.set(7 - half, y, CERAMIC[2]); }
  g.rect(2, 8, 10, 1, CERAMIC[3]); g.rect(3, 9, 8, 1, EARTH[1]);
  g.line(7, 9, 6, 2, BARK[2]); g.line(6, 5, 3, 3, BARK[2]); g.line(6, 4, 9, 1, BARK[2]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}
function islandRock() {
  const W = 18; const H = 12; const g = new Grid(W, H);
  g.oval(9, 7, 7, 4, STONE[1]); g.oval(8, 6, 5, 3, STONE[2]); g.oval(7, 5, 3, 1, STONE[3]);
  g.rect(4, 4, 4, 1, MOSS[1]); g.set(6, 3, MOSS[2]); g.set(12, 5, MOSS[0]);
  outlineLit(g); footShadow(g, 1);
  return done(g);
}

// ====================================================================================================================
// THE WILLOW WALK
// ====================================================================================================================
function landing() {
  const W = 48; const H = 22; const g = new Grid(W, H);
  for (const x of [3, 22, 42]) { g.rect(x, 8, 3, 14, TIMBER[2]); g.set(x, 8, TIMBER[4]); g.rect(x, H - 2, 3, 1, 'rgba(220, 240, 255, 0.4)'); }
  for (let k = 0; k < 6; k++) { const x = 1 + k * 8; g.rect(x, 2, 7, 8, HINOKI[k % 2 ? 2 : 3]); g.rect(x, 2, 7, 1, HINOKI[4]); g.rect(x + 6, 2, 1, 8, HINOKI[0]); }
  g.rect(1, 9, 46, 2, TIMBER[1]);
  outlineSolid(g);
  return done(g);
}
function bankStones(seed) {
  const W = 32; const H = 10; const g = new Grid(W, H);
  for (let i = 0; i < 7; i++) {
    const x = 3 + Math.floor(r(seed + i * 3) * 26); const y = 3 + Math.floor(r(seed + i * 5) * 5); const rx = 1 + Math.floor(r(seed + i) * 3);
    g.oval(x, y, rx, 1 + (rx > 2 ? 1 : 0), STONE[1 + (i % 3)]); g.set(x - 1, y - 1, STONE[4]);
  }
  outlineLit(g);
  return done(g);
}
const PATH_LIGHT = { x: 0, y: 0 };
function pathLantern() {
  const W = 16; const H = 46; const g = new Grid(W, H);
  post(g, 3, 4, H - 3, 3, BAMBOO);
  for (let y = 10; y < H - 3; y += 9) g.rect(3, y, 3, 1, BAMBOO[0]);
  g.rect(3, 4, 9, 2, BAMBOO[2]); g.rect(3, 4, 9, 1, BAMBOO[4]);
  const l = chochin(g, 11, 6, 'red', { h: 8, w: 5, cord: 2 });
  PATH_LIGHT.x = l.x; PATH_LIGHT.y = l.y;
  g.rect(1, H - 3, 7, 3, STONE[2]); g.rect(1, H - 3, 7, 1, STONE[4]);
  outlineLit(g);
  return done(g);
}

// --- The sprites ---
export const CHWH_PROP_SPRITES = {
  chwh_stage_back: stageBack(), chwh_stage_deck: stageDeck(), chwh_stage_post: stagePost(), chwh_agemaku: agemaku(),
  chwh_backdrop_blossom: backdrop('blossom'), chwh_backdrop_moon: backdrop('moon'), chwh_backdrop_pond: backdrop('pond'), chwh_backdrop_race: backdrop('race'),
  chwh_mortar: mortar(), chwh_mallet: mallet(), chwh_fish_bowl: fishBowl(), chwh_tea_table: teaTable(), chwh_finish: finish(),
  chwh_cloth: cloth(), chwh_prize_table: prizeTable(),
  chwh_curtain: curtain(0), chwh_costume_rack: costumeRack(false), chwh_costume_rack_b: costumeRack(true), chwh_mirror: mirror(),
  chwh_rope_rail: ropeRail(), chwh_sandbag: sandbag(), chwh_tea_urn: teaUrn(0), chwh_stool: stool(), chwh_ribbon_box: ribbonBox(),
  chwh_trap_shut: trap(false), chwh_trap: trap(true), chwh_flat_a: sceneryFlat('sun'), chwh_flat_b: sceneryFlat('wave'), chwh_flat_gap: sceneryFlat('gap'),
  chwh_crate: crate(), chwh_streamer_crate: streamerCrate(), chwh_mask_board: maskBoard(), chwh_screen: screen(), chwh_mat: mat(), chwh_bench: bench(),
  chwh_wall_lanterns: wallLanterns(),
  chwh_leg: leg(), chwh_light_slits: lightSlits(), chwh_cards: cards(), chwh_candle: candle(0), chwh_practice_mirror: practiceMirror(),
  chwh_tally_me: tally(true), chwh_tally_others: tally(false), chwh_ladder: ladder(),
  chwh_garden_gate: gardenGate(), chwh_garden_cherry: gardenCherry(), chwh_maple: maple(false), chwh_maple_b: maple(true), chwh_yukimi: yukimi(),
  chwh_koi: koi(0), chwh_frog: frog(0), chwh_petal_trail: petalTrail(11), chwh_petal_trail_b: petalTrail(47),
  chwh_bare_patch: barePatch(0), chwh_bare_patch_dig: barePatch(1), chwh_bare_patch_dug: barePatch(2),
  chwh_shishi: shishi(0), chwh_stepstone: stepStone(1), chwh_stepstone_b: stepStone(9), chwh_pot: pot(), chwh_island_rock: islandRock(),
  chwh_landing: landing(), chwh_bank_stones: bankStones(3), chwh_bank_stones_b: bankStones(61), chwh_path_lantern: pathLantern(),
};

// --- Animations (named after the export: CHWH_CURTAIN_SPRITES is 'chwh_curtain') ---
export const CHWH_CURTAIN_SPRITES = frames([0, 1].map((f) => curtain(f)));
export const CHWH_TEA_URN_SPRITES = frames([0, 1].map((f) => teaUrn(f)));
export const CHWH_CANDLE_SPRITES = frames([0, 1].map((f) => candle(f)));
export const CHWH_KOI_SPRITES = frames([0, 1, 2].map((f) => koi(f)));
export const CHWH_FROG_SPRITES = frames([0, 0, 0, 1, 0, 1].map((f) => frog(f)));
export const CHWH_SHISHI_SPRITES = frames([0, 0, 0, 1, 2, 1].map((f) => shishi(f)));

export const CHWH_FOOTPRINTS = {
  chwh_stage_back: 34, chwh_stage_deck: 34, chwh_stage_post: 1, chwh_agemaku: 1,
  chwh_backdrop_blossom: 2, chwh_backdrop_moon: 2, chwh_backdrop_pond: 2, chwh_backdrop_race: 2,
  chwh_mortar: 1, chwh_mallet: 2, chwh_fish_bowl: 1, chwh_tea_table: 1, chwh_finish: 3, chwh_cloth: 2, chwh_prize_table: 2,
  chwh_curtain: 3, chwh_costume_rack: 2, chwh_costume_rack_b: 2, chwh_mirror: 1, chwh_rope_rail: 2, chwh_sandbag: 1, chwh_tea_urn: 1,
  chwh_stool: 1, chwh_ribbon_box: 1, chwh_trap_shut: 2, chwh_trap: 2, chwh_flat_a: 1, chwh_flat_b: 1, chwh_flat_gap: 1,
  chwh_crate: 1, chwh_streamer_crate: 1, chwh_mask_board: 2, chwh_screen: 2, chwh_mat: 2, chwh_bench: 2, chwh_wall_lanterns: 3,
  chwh_leg: 1, chwh_light_slits: 2, chwh_cards: 2, chwh_candle: 1, chwh_practice_mirror: 1, chwh_tally_me: 1, chwh_tally_others: 1, chwh_ladder: 1,
  chwh_garden_gate: 4, chwh_garden_cherry: 3, chwh_maple: 2, chwh_maple_b: 1, chwh_yukimi: 1, chwh_koi: 2, chwh_frog: 1,
  chwh_petal_trail: 2, chwh_petal_trail_b: 2, chwh_bare_patch: 1, chwh_bare_patch_dig: 1, chwh_bare_patch_dug: 1,
  chwh_shishi: 2, chwh_stepstone: 1, chwh_stepstone_b: 1, chwh_pot: 1, chwh_island_rock: 1,
  chwh_landing: 3, chwh_bank_stones: 2, chwh_bank_stones_b: 2, chwh_path_lantern: 1,
};

// --- What glows by lamplight (lamplight.js reads this by sprite name; offsets from the middle of the prop's foot) ---
const LANTERN_C = '255, 140, 80';
const WARM = '255, 176, 100';
const FIRE_C = '255, 130, 60';
const lanternGlow = (l, W, H, more = {}) => ({ dx: l.x - W / 2, dy: l.y - H, bloom: 9, strength: 0.75, flicker: 0.5, color: LANTERN_C, ...more });
export const CHWH_GLOWS = {
  chwh_stage_back: STAGE_LANTERNS.map((l) => lanternGlow(l, STAGE_W, 48)).concat([{ dy: -8, pool: 220, strength: 0.25, flicker: 0.2, color: WARM }]),
  chwh_stage_post: [lanternGlow(POST_LIGHT, 16, 224, { bloom: 10 }), { dx: POST_LIGHT.x - 8, dy: POST_LIGHT.y - 224 + 30, pool: 50, strength: 0.25, flicker: 0.3, color: LANTERN_C }],
  chwh_wall_lanterns: WALL_LIGHTS.map((l) => lanternGlow(l, 48, 24)).concat([{ dy: 6, pool: 56, strength: 0.35, flicker: 0.3, color: LANTERN_C }]),
  chwh_tea_urn: [{ dy: -12, bloom: 7, strength: 0.5, flicker: 0.8, color: FIRE_C }, { dy: 0, pool: 40, strength: 0.4, flicker: 0.6, color: FIRE_C }],
  chwh_candle: [{ dy: -16, bloom: 9, strength: 0.6, flicker: 0.8, color: '255, 176, 84' }, { dy: 2, pool: 62, strength: 0.5, flicker: 0.6, color: '255, 170, 80' }],
  chwh_garden_gate: GATE_LIGHTS.map((l) => lanternGlow(l, 64, 56)).concat([{ dy: -36, pool: 40, strength: 0.3, flicker: 0.2, color: WARM }]),
  chwh_yukimi: [{ dx: YUKIMI_LIGHT.x - 12, dy: YUKIMI_LIGHT.y - 28, bloom: 8, strength: 0.7, flicker: 0.4, color: '255, 196, 110' }, { dy: -4, pool: 46, strength: 0.35, flicker: 0.3, color: '255, 190, 100' }],
  chwh_path_lantern: [lanternGlow(PATH_LIGHT, 16, 46), { dx: PATH_LIGHT.x - 8, dy: -4, pool: 52, strength: 0.32, flicker: 0.3, color: LANTERN_C }],
};
