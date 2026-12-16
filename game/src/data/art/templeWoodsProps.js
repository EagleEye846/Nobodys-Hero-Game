// Props for Chapter 7's TEMPLE WOODS (area 6): the old cedars (standing, a stump, one fallen), stone lanterns
// (unlit, mossy; one tipped over long ago), the little roadside shrines and a stone figure by the path, a signpost,
// the spring's mouth and the stream running out of it, the arched stone bridge's face, the knocker court's water
// gate (shut, opening, open), its stone basin and the gate's carved stele, the pagoda outside (five roofs, moss on
// every one), the pagoda inside (the heart pillar going up through the floors, old offerings, the stair up, the
// broken stair, the stair down, SHUTTERS on all four walls, shut and open), the moss garden (stepping stones, moss
// hills, a rock, the small sign, the scroll store), the BELL HOUSE (its great green bell; the striker iced into the
// roof beams, then cracked free and swinging on its ropes; the bell rope), the hatch on its roof, the spot on the
// ridge and the Twins' stone ball, the upper gate, and the life: a sparrow, a bush warbler, a red squirrel, ferns,
// moss, needles, petals frozen in rime, icicles. Drawn with ashProps.js's painter (its palette, so the same
// characters), 16 pixels to a tile, standing on the bottom edge and centred over the footprint. Every id starts
// `twp_`. (draft, 8 Dec 2026)
//
// Placing them (the footprints are in TWP_FOOTPRINTS; everything standing is solid unless it says):
// - Cedars: `twp_cedar` / `twp_cedar_b` (2 tiles; the crown spreads well above). `twp_cedar_stump` (1),
//   `twp_cedar_fallen` (3, a log on its side).
// - Lanterns (never lit): `twp_lantern` (1), `twp_lantern_low` (1, the wide-roofed kind), `twp_lantern_fallen`
//   (2, lying on its side in the moss), and `_frost` looks of the first two for the high rooms.
// - Holy things, drawn plainly and kept clean: `twp_shrine` (1, a small wooden shrine on a stone base, paper
//   streamers, a cup and a sprig in front; `twp_shrine_frost`), `twp_wayside_stone` (1, a little stone figure in a
//   red bib; `_frost`), `twp_offering_stone` (1, a flat stone with a cup on it).
// - `twp_signpost` (1).
// - The spring: `twp_spring_mouth` (1, over `~`: rocks where the water wells up; animation 'twp_spring_mouth',
//   `walkable: true, decor: true`); `twp_stream_flow` (1, over a `~` stream running down the screen; animation
//   'twp_stream_flow'); `twp_reeds` (1, frosted reeds at the edge, `walkable: true, decor: true`).
// - The stone bridge: the deck is the tile `g`; `twp_bridge` (3 tiles) is the arch's face, on the row BELOW the
//   deck, its middle tile over the stream (`walkable: true, decor: true`; the water under it is solid).
// - The knocker court: `twp_water_gate` (3 tiles, shut: solid) in the court's front wall, `twp_water_gate_open`
//   (`walkable: true, solidSides: 6`: only its two posts block), animation 'twp_water_gate_opening' (play once:
//   the board rises as the bucket fills and sinks; 62 high, so the board lifted clear leaves the way under it
//   open). `twp_basin` (2, animation 'twp_basin'). `twp_gate_stele` (1:
//   the tune's carved stone, three blank panels for its pieces; `drawTuneMarks` in paddyProps.js can cut marks in
//   them: the panels' tops are at y 8, 15 and 22 of the 16 x 30 picture, x 4 to 11). `twp_court_pine` (1).
//   The knockers and tune stones themselves are the Paddy Steps' (`pds_knocker`, `pds_tune_stone_*`).
// - The pagoda outside: `twp_pagoda` (5 tiles wide, 160 high) with `walkable: true, solidSides: 32` (its middle
//   tile is the doorway: put the door into the pagoda there); `twp_body_5` on the two rows behind it.
// - Inside the pagoda: `twp_heart_pillar` (2 tiles, the pillar going up through the floors; `_top` on the top
//   floor), `twp_offerings` (2), `twp_offering_bowl` (1), `twp_stair_up` (2, on the floor row in front of the back
//   wall: it climbs the wall into the dark above), `twp_stair_broken` (2, the same with its upper half gone),
//   `twp_stair_down` (2, a railed hole with the stair going down: `flat: true, walkable: true`, a door on it),
//   `twp_petal_drift`, `twp_dust`, `twp_sandals` (flat).
// - SHUTTERS (another file makes them work; these are the looks). On the back wall: `twp_shutter` /
//   `twp_shutter_open` (2 tiles, on the wall's lower row). On the side walls (on the wall column itself, the slot
//   at its inner edge): `twp_shutter_w` / `_w_open` (west wall), `twp_shutter_e` / `_e_open` (east). On the front
//   wall (the bottom row): `twp_shutter_s` / `_s_open` (2 tiles). Side and front ones: `walkable: true, decor: true`.
//   Open, with petals blowing IN through it (animations): 'twp_shutter_open_in', 'twp_shutter_w_open_in',
//   'twp_shutter_e_open_in', 'twp_shutter_s_open_in'; and petals blowing OUT of the room through it:
//   'twp_shutter_open_out', 'twp_shutter_w_open_out', 'twp_shutter_e_open_out', 'twp_shutter_s_open_out'.
// - The moss garden: `twp_step_stone` / `_b` / `_c` (flat, walkable), `twp_moss_hill` (2), `twp_moss_hill_small`
//   (1), `twp_garden_rock` (1), `twp_garden_sign` (1: the PLEASE KEEP TO THE STONES sign; give it `text`),
//   `twp_scroll_store` (3 tiles, the little scroll store; outside only, its door shut).
// - THE BELL HOUSE (7 tiles wide, 64 high = four rows, solid): put its roof as tiles (`r` rows, then the eaves
//   `e` on the row above the house; templeWoodsTiles.js; the roof a tile wider than the house each side), the
//   house on the FOURTH row under the eaves, `twp_body_7` on the three rows between. Looks: `twp_bell_house`
//   (the striker iced into the roof beams, icicles off it and the eaves, its ropes hanging slack, the bell rope up to the hatch with ice on it in places), `twp_bell_house_freed` (the
//   striker hanging on its ropes beside the bell, at rest; a few chips of ice on the floor). Animations:
//   'twp_bell_house_iced' (a drip off the icicles, loop), 'twp_bell_house_crack' (play once, 10 frames: the ice
//   cracks, bursts, the log drops onto its ropes and swings, slower each time), 'twp_bell_house_swing' (the
//   freed log swinging gently, loop). The log never touches the bell: nobody rings it.
//   On the roof: `twp_roof_hatch` / `twp_roof_hatch_open` (1, flat, walkable). On the ridge above it:
//   `twp_ridge_spot` (1, flat, walkable: the lip of rock where the ball goes over), `twp_stone_ball` (1: the
//   Twins' pierced stone ball; animation 'twp_stone_ball_roll').
// - The upper gate: `twp_upper_gate` (3 tiles, open: `walkable: true, solidSides: 16`, the middle tile is the way
//   through) and `twp_upper_gate_shut` (solid).
// - (draft, 12 Dec 2026) For the bell at evening (sh_3): `twp_tower_gate` (5 tiles, 80 high, the two-storey gate at
//   the top of the temple's back steps: `walkable: true, solidSides: 16`, the middle three tiles the way through);
//   `twp_bell_roof` (9 tiles: the bell house's roof as one piece with the house; on the row in front of it with
//   `lift: 76`, `walkable: true, decor: true`). The evening animations hang the log lower and swing the bell itself
//   after each strike ('twp_bell_house_strike', 34 frames; 'twp_bell_house_sway', the swing alone).
// - Life (`walkable: true, decor: true`): `twp_bird` (a sparrow: hops, pecks, looks round), `twp_warbler` (a bush
//   warbler: sits, sings, flicks its tail), `twp_squirrel` (a red squirrel on a root: nibbles a cone, flicks its
//   tail, looks round) with animations of the same names; `twp_fern`, `twp_fern_b`, `twp_icicles` (hang it on the
//   row under an eave); flat (`flat: true`): `twp_needles`, `twp_moss_tuft`, `twp_frozen_petals`.
// - `twp_body_3`, `twp_body_5`, `twp_body_7`: nothing to see, collision behind big things.

import { AR_PALETTE, Grid, roll } from './ashProps.js';
import { TREE_STYLE } from '../../overworld/templeWoodsStyle.js';

export const TWP_PALETTE = AR_PALETTE;

const OUT = '#1e1a18';
const TREE_OUT = '#101c15';
const BARK = ['#2e1a14', '#45271b', '#5e3524', '#784530', '#94593c', '#ad7050'];
const NEEDLE = ['#13251b', '#1a3023', '#223d2b', '#2c4c34', '#3a5e40', '#4d744e', '#6a9064'];
const MOSS = ['#3f6a33', '#4f7c3a', '#5f8f44', '#74a650', '#8cbc5e', '#a6d070'];
const STONE = ['#5e605a', '#7f827a', '#92958c', '#a5a79d', '#b9baaf', '#cfcfc4'];
const WOOD = ['#3a2418', '#52341f', '#6c4a2e', '#8a6440', '#a88052'];
const OLDWOOD = ['#3c3630', '#56504a', '#706a60', '#8c867a'];
const ROOF = ['#2e323a', '#3e444e', '#525a66', '#6a7380', '#8c94a0'];
const VERM = ['#5a1e18', '#7e2c20', '#9c3e2a', '#b85a3e', '#cc7a5a'];
const PLASTER = ['#bdb5a2', '#d4cdba', '#e6e0d0'];
const BRONZE = ['#1e3a34', '#2c5448', '#3c6e5c', '#55907a', '#7cb49c', '#a8d4bc'];
const ICE = ['#9cc4dc', '#c2e0f0', '#e2f2fa', '#ffffff'];
const PETAL = ['#f9a9c6', '#ffc6da', '#ffe2ec', '#ee8db2'];
const CROWN = ['#b8668e', '#e79bbb', '#f4b2cc', '#fbd3e1'];
const ROPE = ['#7a5a32', '#a08050', '#c8aa78'];
const STRAW = ['#8a6a30', '#b08c44', '#d0ac5c', '#e8cc80'];
const PAPER = ['#d6cebc', '#ece6d6', '#faf6ec'];
const RED = ['#7a1e20', '#a82c2c', '#cc4a44'];
const SKY = ['#a8d4ec', '#c6e4f4', '#e2f2fa'];
const DARK = ['#0e0a08', '#18120e', '#22180f'];
const BROWN = ['#5a3a24', '#7a5232', '#9a6a40', '#c09060'];
const SPARROW = ['#4a3424', '#7a5636', '#a07a52', '#d8c4a0', '#f2e8d4'];
const WARBLER = ['#4a5a2a', '#6a7a3a', '#8e9c52', '#c4c890'];
const SQUIRREL = ['#5a2a14', '#8a4422', '#b0602e', '#d08a4e', '#f0d8b8'];
const FERN = ['#2e5a2a', '#447a36', '#5e9a44', '#80b858'];
const IRON = ['#2a2a30', '#44444c', '#66666e'];

const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));

// --- Small painters ---
function petalsOn(g, x0, x1, seed, every = 3) {
  for (let x = x0; x < x1; x += every) {
    if (roll(seed + x) < 0.5) continue;
    for (let y = 0; y < g.h; y++) {
      const c = g.get(x, y);
      if (!c || c === OUT || c === TREE_OUT) continue;
      g.set(x, y, PETAL[Math.floor(roll(seed + x * 7) * 4)]);
      break;
    }
  }
}
// Moss lying on the top edges of whatever's drawn between x0 and x1 (a pixel or two deep).
function mossOn(g, x0, x1, seed, chance = 0.6) {
  for (let x = x0; x < x1; x++) {
    if (roll(seed + x * 3) > chance) continue;
    for (let y = 0; y < g.h; y++) {
      const c = g.get(x, y);
      if (!c || c === OUT || c === TREE_OUT) continue;
      g.set(x, y, MOSS[3 + Math.floor(roll(seed + x) * 2)]);
      if (roll(seed + x * 11) < 0.6) g.set(x, y + 1, MOSS[2]);
      break;
    }
  }
}
// Rime on the top edges (white with a blue under it).
function rimeOn(g, x0, x1, seed) {
  for (let x = x0; x < x1; x++) {
    for (let y = 0; y < g.h; y++) {
      const c = g.get(x, y);
      if (!c || c === OUT || c === TREE_OUT) continue;
      g.set(x, y, roll(seed + x) < 0.7 ? ICE[3] : ICE[2]);
      if (roll(seed + x * 5) < 0.5) g.set(x, y + 1, ICE[1]);
      break;
    }
  }
}
function post(g, x, y0, y1, w = 3, col = WOOD) {
  g.rect(x, y0, w, y1 - y0, col[2]);
  g.rect(x, y0, 1, y1 - y0, col[3]);
  g.rect(x + w - 1, y0, 1, y1 - y0, col[1]);
}
// A clump of needle sprays (or blossom), lit from the top left.
function clump(g, cx, cy, rx, ry, pal, seed) {
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
    for (let dx = -w; dx <= w; dx++) {
      const t = (dy / ry) * 0.8 + (dx / rx) * 0.35 + (roll(seed + dx * 13 + dy * 7) - 0.5) * 0.6;
      const k = t > 0.55 ? 0 : t > 0.1 ? 1 : t > -0.35 ? 2 : 3;
      g.set(cx + dx, cy + dy, pal[k]);
    }
  }
  // The drooping tips under it.
  for (let dx = -rx + 1; dx < rx; dx += 2) if (roll(seed + dx) < 0.6) g.set(cx + dx, cy + ry + 1, pal[0]);
}
const NEEDLE_PAL = [NEEDLE[1], NEEDLE[2], NEEDLE[4], NEEDLE[5]];
const NEEDLE_PAL_LIT = [NEEDLE[2], NEEDLE[3], NEEDLE[5], NEEDLE[6]];
const BLOSSOM_PAL = [CROWN[0], CROWN[1], CROWN[2], CROWN[3]];

// A trunk of cedar bark, stringy, lit on the left, tapering from `w0` at the foot to `w1` at the top.
function trunk(g, cx, yTop, yFoot, w0, w1, seed) {
  for (let y = yTop; y <= yFoot; y++) {
    const t = (y - yTop) / Math.max(1, yFoot - yTop);
    const half = (w1 + (w0 - w1) * t) / 2;
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
      const u = (x - cx) / Math.max(1, half);
      const fibre = roll(seed + x * 17 + Math.floor((y + x) / 3) * 5) < 0.3 ? 1 : 0;
      let k = Math.round(3.4 - u * 1.8 - fibre);
      if (Math.abs(u) > 0.8) k = Math.min(k, 1);
      g.set(x, y, BARK[Math.max(0, Math.min(5, k))]);
    }
  }
}
// Roots flaring out at a trunk's foot, moss in the crotches.
function rootFoot(g, cx, yFoot, half, spread, seed) {
  for (let i = -spread; i <= spread; i++) {
    const h = Math.max(0, Math.round((1 - Math.abs(i) / spread) * 7));
    for (let k = 0; k < h; k++) {
      const x = cx + i;
      const y = yFoot - k;
      if (Math.abs(i) <= half) continue;
      g.set(x, y, k === h - 1 ? BARK[4] : BARK[2 + (roll(seed + i * 3 + k) < 0.3 ? 1 : 0)]);
    }
  }
  for (let i = -spread; i <= spread; i += 3) if (roll(seed + i) < 0.6) g.set(cx + i, yFoot, MOSS[2 + (i & 1)]);
}

// --- The cedars ---
// Smooth value noise for the crown's clumps and the boughs' ragged tips.
const vh = (x, y, sd) => roll(x * 37.1 + y * 71.3 + sd * 13.7);
function vn(x, y, scale, sd) {
  const fx = x / scale;
  const fy = y / scale;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const a = vh(x0, y0, sd);
  const b = vh(x0 + 1, y0, sd);
  const c = vh(x0, y0 + 1, sd);
  const d = vh(x0 + 1, y0 + 1, sd);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
function cedar(variant = 'a') {
  // (draft, 9 Dec 2026) Redrawn big: a tall old cedar, 5 tiles wide and 10 high. The crown is a stack of heavy
  // boughs, each a skirt whose tips hang down and out in ragged sprays, the underside of every skirt dark so the
  // tiers read, light catching the upper left, needles in drooping streaks. A bare trunk and flared roots below.
  const A = variant === 'a';
  const W = A ? 72 : 80;
  const H = A ? 150 : 158;
  const g = new Grid(W, H);
  const cx = W / 2;
  const s = A ? 100 : 300;
  const footY = H - 1;
  trunk(g, cx, 70, footY, A ? 13 : 15, 8, s);
  rootFoot(g, cx, footY, A ? 6 : 7, A ? 17 : 19, s + 1);
  // Bark ridges and a mossy lower trunk.
  for (let y = H - 60; y < footY - 6; y++) {
    if (roll(s + y * 5) < 0.55) g.set(Math.round(cx + 3 + roll(s + y) * 3), y, MOSS[1 + (y & 1)]);
  }
  const tiers = A ? 8 : 9;
  const top = 3;
  const crownBottom = H - 38;
  const step = (crownBottom - top - 22) / (tiers - 1);
  const maxHalf = A ? 34 : 38;
  const masks = [];
  for (let k = 0; k < tiers; k++) {
    const y0 = top + k * step;
    const f = k / (tiers - 1);
    const half = 7 + (maxHalf - 7) * Math.pow(f, 0.85);
    const th = 24 + f * 4; // how far down the skirt's middle reaches
    const sag = 5 + f * 5; // how far its tips hang
    const m = new Map();
    for (let dx = -Math.ceil(half + 2); dx <= Math.ceil(half + 2); dx++) {
      const ad = Math.abs(dx);
      const nz = vn(dx, k * 9, 3.2, s + k) - 0.5;
      const tip = vn(dx * 1.4, k * 5, 2.2, s + 50 + k) - 0.5;
      const bottom = y0 + th * 0.62 + sag * Math.pow(ad / half, 1.6) + nz * 5 + tip * 3 - (ad > half ? 3 : 0);
      for (let y = Math.floor(y0); y <= Math.ceil(bottom); y++) {
        const wAt = half * Math.pow(Math.min(1, (y - y0 + 1.5) / (th * 0.66)), 0.8)
          + (vn(y, k * 3, 2.4, s + 77 + k) - 0.5) * 3.5;
        if (ad > wAt) continue;
        m.set(dx + ',' + y, 1);
      }
    }
    masks.push({ m, y0, half, th });
    for (const key of m.keys()) {
      const [dx, y] = key.split(',').map(Number);
      const ad = Math.abs(dx);
      const up = m.has(dx + ',' + (y - 1));
      const dn1 = m.has(dx + ',' + (y + 1));
      const dn2 = m.has(dx + ',' + (y + 2));
      const dn3 = m.has(dx + ',' + (y + 3));
      const lf = m.has((dx - 1) + ',' + y);
      let bot = 0.0;
      let rowsFromBottom = 0;
      while (rowsFromBottom < 5 && m.has(dx + ',' + (y + rowsFromBottom + 1))) rowsFromBottom++;
      const pos = (y - y0) / (th * 0.9);
      const streak = vn(dx + Math.sign(dx || 1) * y * 0.55, y * 0.5, 2.6, s + 31 + k);
      const clump = vn(dx, y, 3.5, s + 17 + k);
      let t = 0.62 - pos * 0.30 - (dx / half) * 0.22 + (streak - 0.5) * 0.55 + (clump - 0.5) * 0.4;
      if (rowsFromBottom < 1) t -= 0.55;
      else if (rowsFromBottom < 2) t -= 0.38;
      else if (rowsFromBottom < 4) t -= 0.16;
      if (!up) t += 0.22; // top edge catches the light
      if (!lf && dx < 0) t += 0.15;
      let idx = Math.round(t * 6.2);
      idx = Math.max(0, Math.min(6, idx));
      g.set(cx + dx, y, NEEDLE[idx]);
    }
  }
  // A few loose needle sprays hanging below the skirts' tips.
  for (const { m, half } of masks) {
    for (const key of m.keys()) {
      const [dx, y] = key.split(',').map(Number);
      if (m.has(dx + ',' + (y + 1))) continue;
      if (Math.abs(dx) > half * 0.35 && roll(s + dx * 7 + y * 3) < 0.28) {
        g.set(cx + dx, y + 1, NEEDLE[1]);
        if (roll(s + dx * 3 + y * 11) < 0.4) g.set(cx + dx + (dx > 0 ? 1 : -1), y + 2, NEEDLE[0]);
      }
    }
  }
  g.outline(TREE_OUT);
  // An old one stands where the blossom blows through: petals caught in its boughs, mostly on the lit side.
  if (!A) {
    for (let i = 0; i < 90; i++) {
      const y = 12 + Math.floor(roll(s + 40 + i) * 110);
      const x = cx - 32 + Math.floor(roll(s + 80 + i) * 52);
      const c = g.get(x, y);
      if (c && c !== TREE_OUT) g.set(x, y, PETAL[Math.floor(roll(s + 120 + i) * 4)]);
    }
  }
  petalsOn(g, 4, W - 4, s + 9, 6);
  return g.rows();
}
// (draft, 9 Dec 2026) Three new cedars to choose between (templeWoodsStyle.js TREE_STYLE); `cedar()` above stays as
// the old look. All three: an uneven crown, a trunk that bends a little, roots, branches seen in the gaps.
// 1 old cedar: broad and ragged, many lobes on crooked branches. 2 slender cedar: a tall bare trunk with drooping
// pads of needles up its top half. 3 bold cedar: a few big lobes with strong light on the top left.

// A bent trunk: `cxAt(y)` gives its middle on each row.
function trunkBent(g, cxAt, yTop, yFoot, w0, w1, seed) {
  for (let y = yTop; y <= yFoot; y++) {
    const t = (y - yTop) / Math.max(1, yFoot - yTop);
    const half = (w1 + (w0 - w1) * Math.pow(t, 1.6)) / 2;
    const cx = cxAt(y);
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
      const u = (x - cx) / Math.max(1, half);
      const fibre = roll(seed + x * 17 + Math.floor((y + x * 2) / 4) * 5) < 0.3 ? 1 : 0;
      let k = Math.round(3.4 - u * 1.8 - fibre);
      if (Math.abs(u) > 0.8) k = Math.min(k, 1);
      g.set(x, y, BARK[Math.max(0, Math.min(5, k))]);
    }
  }
}
// Roots spreading from the foot, uneven, three or four of them reaching out over the ground.
function rootsSpread(g, cx, yFoot, half, seed) {
  const n = 4;
  for (let r = 0; r < n; r++) {
    const side = r % 2 ? 1 : -1;
    const len = half + 5 + roll(seed + r) * 9;
    const y0 = yFoot - 1 - Math.floor(roll(seed + 7 + r) * 2);
    for (let i = 0; i <= len; i++) {
      const x = cx + side * (half * 0.5 + i);
      const th = Math.max(1, Math.round((1 - i / len) * 5));
      const y = y0 + Math.round(i / len * 1.5);
      for (let k = 0; k < th; k++) g.set(x, y - k, k === th - 1 ? BARK[4] : BARK[2 + (roll(seed + i * 3 + k) < 0.3 ? 1 : 0)]);
    }
  }
  for (let i = -half - 6; i <= half + 6; i += 3) if (roll(seed + 50 + i) < 0.5) g.set(cx + i, yFoot, MOSS[2 + (i & 1)]);
}
// A branch: a line of bark from (x0, y0) to (x1, y1), `w` thick at its base thinning out.
function branch(g, x0, y0, x1, y1, w) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let s = 0; s <= n; s++) {
    const t = s / Math.max(1, n);
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const th = Math.max(1, Math.round(w * (1 - t * 0.6)));
    for (let k = 0; k < th; k++) g.set(x, y + k, k === 0 ? BARK[3] : BARK[1]);
  }
}
// Foliage lobes: each pixel belongs to the front-most (lowest) lobe over it. A lobe's edge is torn with noise; it is
// lit from the top left, darkest along its lower lip, its needles in short hanging streaks. `rim` adds a bright
// edge where the top or left of the crown meets the sky.
function paintLobes(g, lobes, { seed, tear = 0.28, droop = 0, streak = 0.5, rim = false, blossom = 0 }) {
  const W = g.w;
  const H = g.h;
  const own = Array.from({ length: H }, () => new Int16Array(W).fill(-1));
  const inLobe = (L, x, y) => {
    const dx = (x - L.x) / L.rx;
    const dy = (y - L.y - droop * (x - L.x) * (x - L.x) / L.rx) / L.ry;
    const d = Math.hypot(dx, dy) + (vn(x, y, 2.6, seed + 5) - 0.5) * tear * 2 + (vn(x, y, 6, seed + 6) - 0.5) * tear;
    return d < 1;
  };
  lobes.forEach((L, idx) => {
    const x0 = Math.max(0, Math.floor(L.x - L.rx * 1.6));
    const x1 = Math.min(W - 1, Math.ceil(L.x + L.rx * 1.6));
    const y0 = Math.max(0, Math.floor(L.y - L.ry * 1.6));
    const y1 = Math.min(H - 1, Math.ceil(L.y + L.ry * 1.6 + droop * L.rx * 2));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inLobe(L, x, y)) continue;
      const cur = own[y][x];
      if (cur < 0 || lobes[cur].y <= L.y) own[y][x] = idx;
    }
  });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const idx = own[y][x];
    if (idx < 0) continue;
    const L = lobes[idx];
    const dx = (x - L.x) / L.rx;
    const dy = (y - L.y) / L.ry;
    let t = dy * 0.75 + dx * 0.4;
    t += (vn(x + y * 0.15, y * 0.45, 2.2, seed + 31) - 0.5) * streak;
    t += (vn(x, y, 4, seed + 17) - 0.5) * 0.45;
    const below1 = y + 1 < H ? own[y + 1][x] : -1;
    const below2 = y + 2 < H ? own[y + 2][x] : -1;
    if (below1 !== idx) t += 0.9;
    else if (below2 !== idx) t += 0.4;
    const above = y > 0 ? own[y - 1][x] : -1;
    const left = x > 0 ? own[y][x - 1] : -1;
    let k = Math.round(3.2 - t * 2.6);
    if (rim && (above < 0 || (left < 0 && dx < 0))) k = 6;
    else if (above !== idx && above >= 0 && dy < 0) k += 1;
    k = Math.max(0, Math.min(6, k));
    let c = NEEDLE[k];
    if (L.bloom) c = [CROWN[0], CROWN[0], CROWN[1], CROWN[1], CROWN[2], CROWN[3], '#fff0f5'][k];
    g.set(x, y, c);
  }
  // Loose tips hanging from the lower lips.
  for (let y = 0; y < H - 2; y++) for (let x = 0; x < W; x++) {
    const idx = own[y][x];
    if (idx < 0 || own[y + 1][x] >= 0) continue;
    if (roll(seed + x * 7 + y * 13) < 0.3) g.set(x, y + 1, lobes[idx].bloom ? CROWN[0] : NEEDLE[1]);
  }
  if (blossom) {
    for (let i = 0; i < blossom; i++) {
      const x = Math.floor(roll(seed + 900 + i) * W);
      const y = Math.floor(roll(seed + 1900 + i) * H);
      if (own[y]?.[x] >= 0 && roll(seed + 2900 + i) < 0.75 - x / W * 0.4) g.set(x, y, PETAL[Math.floor(roll(seed + 3900 + i) * 4)]);
    }
  }
  return own;
}

// (draft, 9 Dec 2026) 1: the calm cedar (sugi). A straight trunk tapering up, two branch stubs on its bare lower
// part, roots flaring smoothly at the foot. The crown is six or seven boughs stacked into a cone, each a smooth
// drooping skirt: a peak at the trunk, its shoulders sloping down to the tips, its hem in a few soft scallops. Each
// upper bough lies over the one below and shades it. Four flat tones (light on the top left of each bough, the body,
// shade on the right, dark under the hem), a one-pixel outline, no dither and no specks.
const CALM_NEEDLE = ['#182e21', '#223f2c', '#2b4f36', '#3a6240'];
const CALM_OUT = '#11221a';
const CALM_BARK = ['#33201a', '#4c2f22', '#664030', '#7f5440'];
function cedarCalm(variant = 'a') {
  const A = variant === 'a';
  const W = 80;
  const H = A ? 160 : 168;
  const g = new Grid(W, H);
  const cx = 40 + (A ? 0 : 1);
  const footY = H - 1;
  const tiers = A ? 6 : 7;
  const step = A ? 15 : 14.5;
  const lean = A ? 1 : -1;
  // The trunk: lit on the left, a dark groove up it, flaring at the foot.
  const trunkTop = 6;
  for (let y = trunkTop; y <= footY; y++) {
    const t = (y - trunkTop) / (footY - trunkTop);
    let half = 1.5 + t * (A ? 4.5 : 5);
    const flare = Math.max(0, y - (footY - 7));
    half += flare * flare * 0.16;
    const mid = cx + lean * (1 - t) * 1.5;
    for (let x = Math.round(mid - half); x <= Math.round(mid + half); x++) {
      const u = (x - mid) / Math.max(1, half);
      const k = u < -0.5 ? 3 : u < 0.15 ? 2 : u < 0.65 ? 1 : 0;
      g.set(x, y, CALM_BARK[k]);
    }
    if (half > 3 && y < footY - 6) g.set(Math.round(mid + half * 0.3), y, CALM_BARK[1]);
  }
  // Two short stubs of old branches on the bare trunk, pointing up and out.
  const crownFoot = 3 + (tiers - 1) * step + 30;
  for (const [dy, side] of [[14, -1], [28, 1]]) {
    const y = Math.round(crownFoot + dy);
    if (y > footY - 12) continue;
    const t = (y - trunkTop) / (footY - trunkTop);
    const x0 = cx + side * (1.5 + t * 4.5);
    for (let i = 0; i < 5; i++) {
      g.set(x0 + side * i, y - Math.floor(i / 2), CALM_BARK[i < 3 ? 1 : 0]);
      g.set(x0 + side * i, y - Math.floor(i / 2) - 1, CALM_BARK[2]);
    }
  }
  // The boughs, bottom first; an upper bough is drawn over the one below it.
  const own = Array.from({ length: H }, () => new Int8Array(W).fill(-1));
  const shape = [];
  for (let k = tiers - 1; k >= 0; k--) {
    const f = k / (tiers - 1);
    const top = 3 + k * step;
    const th = 20 + f * 11; // the bough's depth at the trunk
    const half = Math.min(32, 8 + f * 27 + (k % 2 ? 1.5 : -1));
    const off = lean * (k % 2 ? 2 : -1) * f;
    const lobes = 2 + Math.round(f * 2);
    const sk = { top, th, half, off, lobes, ph: roll((A ? 10 : 40) + k) * 3 };
    shape[k] = sk;
    // Uneven: each bough reaches further on one side than the other.
    sk.asym = (roll((A ? 20 : 50) + k * 7) - 0.5) * 0.36;
    for (let dx = -Math.ceil(half * 1.2); dx <= Math.ceil(half * 1.2); dx++) {
      const a = Math.abs(dx - off) / (half * (1 + Math.sign(dx - off) * sk.asym));
      if (a > 1) continue;
      const yTop = top + th * 0.78 * Math.pow(a, 1.4);
      // The hem: soft scallops, broken by drooping sprays of needles a pixel or two wide.
      const scallop = Math.abs(Math.sin(((dx - off) / half) * Math.PI * lobes * 0.5 + sk.ph)) * 1.6
        + (vn(dx, k * 7, 2.2, 600 + k) - 0.5) * 2.4
        + (roll((A ? 70 : 90) + k * 31 + Math.floor(dx / 2)) < 0.14 ? 1.5 + roll(k * 13 + Math.floor(dx / 2)) * 1.5 : 0);
      const yBot = top + th * 0.66 + th * 0.5 * a * a + scallop - (a > 0.92 ? (a - 0.92) * 40 : 0);
      // The shoulders are uneven too, needles standing up here and there.
      const yTopE = yTop - (vn(dx, k * 5, 2.6, 640 + k) - 0.5) * 2.2;
      for (let y = Math.round(yTopE); y <= Math.round(yBot); y++) {
        if (y < 0 || y >= H) continue;
        own[y][cx + dx] = k;
      }
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = own[y][x];
      if (k < 0) continue;
      const sk = shape[k];
      const dx = x - cx - sk.off;
      const a = dx / (sk.half * (1 + Math.sign(dx) * sk.asym)); // -1 left tip .. +1 right tip
      const yTop = sk.top + sk.th * 0.78 * Math.pow(Math.abs(a), 1.4);
      let tone = 2;
      const hemBelow = (y + 1 < H ? own[y + 1][x] : -1) !== k;
      const underUpper = [1, 2].some((d) => y - d >= 0 && own[y - d][x] >= 0 && own[y - d][x] < k);
      const v = y - yTop; // pixels down from the bough's upper edge
      const wob = (vn(x, y, 3, 660 + k) - 0.5) * 0.5;
      if (hemBelow) tone = 0;
      else if (underUpper) tone = own[Math.max(0, y - 1)][x] < k ? 0 : 1;
      else if (a + wob > 0.38 - v * 0.02) tone = 1;
      else if (v < 4 + (1 - Math.abs(a)) * 3 + wob * 6 && a + wob < 0.2) tone = 3;
      // The trunk seen in the shadow under a bough, where it leaves the bough below.
      const tHalf = 1.5 + ((y - trunkTop) / (footY - trunkTop)) * (A ? 4.5 : 5);
      if (underUpper && Math.abs(x - cx) <= Math.min(tHalf, 1.5) && k > 1) { g.set(x, y, CALM_BARK[0]); continue; }
      g.set(x, y, CALM_NEEDLE[tone]);
    }
  }
  // A soft outline, a shade darker than what it edges, on the shaded side (below and right) only; the lit side
  // stands against the ground with no line.
  const edge = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g.get(x, y)) continue;
    const l = g.get(x - 1, y);
    const u = g.get(x, y - 1);
    if (l || u) edge.push([x, y, CALM_BARK.includes(l || u) ? '#24140e' : CALM_OUT]);
  }
  for (const [x, y, c] of edge) g.set(x, y, c);
  return g.rows();
}

// 1 (before 9 Dec 2026): the old cedar. A broad, ragged crown of many lobes on crooked side branches. No longer used.
function cedarOld(variant = 'a') {
  const A = variant === 'a';
  const W = A ? 96 : 104;
  const H = A ? 156 : 164;
  const g = new Grid(W, H);
  const s = A ? 1100 : 1300;
  const cx = W / 2;
  const footY = H - 1;
  const lean = A ? 3 : -4;
  const cxAt = (y) => cx + Math.sin(y * 0.05 + s) * 1.6 + lean * Math.pow(1 - y / H, 1.4);
  trunkBent(g, cxAt, 14, footY, A ? 15 : 17, 5, s);
  rootsSpread(g, Math.round(cxAt(footY)), footY, A ? 7 : 8, s + 1);
  const lobes = [];
  const levels = 7;
  const crownBottom = H - 46;
  for (let i = 0; i < levels; i++) {
    const f = i / (levels - 1);
    const y = 12 + f * (crownBottom - 22);
    const spread = 6 + f * (A ? 34 : 38);
    const tx = cxAt(y);
    for (const side of [-1, 1]) {
      if (i > 1 && roll(s + i * 5 + side) < 0.18) continue;
      const out = spread * (0.55 + roll(s + i * 3 + side * 2) * 0.45);
      const ly = y + (roll(s + i * 9 + side) - 0.5) * 8 + out * 0.12;
      const rx = 10 + f * 11 + roll(s + i * 11 + side) * 4;
      lobes.push({ x: tx + side * out, y: ly, rx, ry: rx * 0.66 });
      if (f > 0.15) branch(g, tx, ly + 6, tx + side * out * 0.85, ly + 2, 2 + Math.round(f * 2));
    }
    if (i < levels - 1 && roll(s + i * 13) < 0.7) lobes.push({ x: tx + (roll(s + i * 17) - 0.5) * 6, y: y - 4, rx: 7 + f * 7, ry: 5 + f * 4 });
  }
  lobes.push({ x: cxAt(6) + 1, y: 8, rx: 5, ry: 6 });
  paintLobes(g, lobes, { seed: s, tear: 0.3, droop: 0.012, streak: 0.55, blossom: A ? 0 : 110 });
  g.outline(TREE_OUT);
  petalsOn(g, 4, W - 4, s + 9, 6);
  return g.rows();
}

// 2: the slender cedar (sugi). A tall straight-ish trunk, bare below with a few dead stubs; above, short branches
// carry drooping pads of needles, left and right in turn, the trunk showing between them.
function cedarSlender(variant = 'a') {
  const A = variant === 'a';
  const W = A ? 68 : 74;
  const H = A ? 176 : 186;
  const g = new Grid(W, H);
  const s = A ? 2100 : 2300;
  const cx = W / 2;
  const footY = H - 1;
  const cxAt = (y) => cx + Math.sin(y * 0.035 + s) * 1.5 + (A ? 1 : -1) * Math.pow(1 - y / H, 2) * 3;
  trunkBent(g, cxAt, 4, footY, A ? 12 : 13, 3, s);
  rootsSpread(g, Math.round(cxAt(footY)), footY, A ? 6 : 7, s + 1);
  // Dead stubs on the bare trunk.
  for (let k = 0; k < 3; k++) {
    const y = H - 70 + k * 14 + Math.floor(roll(s + k) * 6);
    const side = (k + (A ? 0 : 1)) % 2 ? 1 : -1;
    branch(g, cxAt(y), y, cxAt(y) + side * (4 + roll(s + k * 3) * 3), y - 2, 1);
  }
  const lobes = [];
  const top = 6;
  const bottom = H - 82;
  const n = A ? 13 : 14;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    const y = top + f * (bottom - top);
    const tx = cxAt(y);
    const side = (i % 2 ? 1 : -1) * (A ? 1 : -1);
    const reach = 3 + f * (A ? 15 : 17) + (roll(s + i * 7) - 0.5) * 5;
    const rx = 6 + f * 7 + roll(s + i * 5) * 3;
    lobes.push({ x: tx + side * reach, y, rx, ry: 4 + f * 2.2 });
    branch(g, tx, y + 3, tx + side * reach * 0.8, y + 1, 1 + Math.round(f));
    if (f > 0.3 && roll(s + i * 19) < 0.45) lobes.push({ x: tx - side * (2 + f * 6), y: y + 3, rx: rx * 0.6, ry: 3 });
  }
  lobes.push({ x: cxAt(3), y: 5, rx: 3, ry: 5 });
  paintLobes(g, lobes, { seed: s, tear: 0.24, droop: 0.06, streak: 0.7, blossom: A ? 0 : 70 });
  g.outline(TREE_OUT);
  petalsOn(g, 4, W - 4, s + 9, 6);
  return g.rows();
}

// 3: the bold cedar. Five or six big lobes stacked unevenly, a bright edge where the top left meets the sky, deep
// shade under each lobe. Reads clearly at a distance.
function cedarBold(variant = 'a') {
  const A = variant === 'a';
  const W = A ? 92 : 100;
  const H = A ? 146 : 156;
  const g = new Grid(W, H);
  const s = A ? 3100 : 3300;
  const cx = W / 2;
  const footY = H - 1;
  const m = A ? 1 : -1;
  const cxAt = (y) => cx + Math.sin(y * 0.06 + s) * 1.2 + m * Math.pow(1 - y / H, 1.5) * 3;
  trunkBent(g, cxAt, 30, footY, A ? 17 : 19, 7, s);
  rootsSpread(g, Math.round(cxAt(footY)), footY, A ? 8 : 9, s + 1);
  const k = A ? 1 : 1.08;
  const b = H - 58;
  const lobes = [
    { x: cx - 2 * m, y: 14, rx: 10 * k, ry: 11 * k },
    { x: cx + 6 * m, y: 34, rx: 15 * k, ry: 12 * k },
    { x: cx - 12 * m, y: 52, rx: 17 * k, ry: 13 * k },
    { x: cx + 14 * m, y: 62, rx: 18 * k, ry: 13 * k },
    { x: cx - 20 * m, y: b, rx: 22 * k, ry: 14 * k },
    { x: cx + 18 * m, y: b + 6, rx: 22 * k, ry: 14 * k },
    { x: cx - 1 * m, y: b + 4, rx: 15 * k, ry: 11 * k },
  ];
  branch(g, cxAt(b), b + 8, cx - 30 * m, b + 4, 3);
  branch(g, cxAt(b), b + 10, cx + 30 * m, b + 9, 3);
  paintLobes(g, lobes, { seed: s, tear: 0.22, droop: 0.008, streak: 0.35, rim: true, blossom: A ? 0 : 90 });
  g.outline(TREE_OUT);
  petalsOn(g, 4, W - 4, s + 9, 6);
  return g.rows();
}
// (draft, 9 Dec 2026) 1 is now the calm cedar; the old cedar (cedarOld) is kept in the file but no longer offered.
const CEDARS = { 1: cedarCalm, 2: cedarSlender, 3: cedarBold };
// (draft, 9 Dec 2026) Every look is kept so the comparison sheet can show them side by side.
export const TWP_CEDAR_OPTIONS = Object.fromEntries([1, 2, 3].flatMap((n) => [[`cedar${n}`, CEDARS[n]('a')], [`cedar${n}_b`, CEDARS[n]('b')]]));

function cedarStump() {
  const g = new Grid(22, 16);
  trunk(g, 11, 5, 15, 14, 14, 500);
  rootFoot(g, 11, 15, 7, 11, 501);
  g.oval(11, 5, 7, 3, '#b48a5c');
  g.oval(11, 5, 5, 2, '#c8a070');
  g.oval(11, 5, 2, 1, '#b48a5c');
  g.set(11, 5, '#9a7048');
  for (let x = 5; x < 18; x++) if (roll(502 + x) < 0.5) g.set(x, 3 + (x & 1), MOSS[3]);
  g.outline(OUT);
  return g.rows();
}
function cedarFallen() {
  const g = new Grid(50, 20);
  for (let x = 2; x < 46; x++) {
    for (let y = 6; y < 17; y++) {
      const v = (y - 6) / 10;
      const fibre = roll(600 + x * 3 + Math.floor((x + y * 2) / 3)) < 0.3 ? 1 : 0;
      g.set(x, y, BARK[Math.max(0, Math.min(5, Math.round(4 - v * 3 - fibre)))]);
    }
  }
  // The broken end: rings.
  g.oval(46, 11, 3, 5, '#a8804e'); g.oval(46, 11, 2, 3, '#c09060'); g.set(46, 11, '#8a6440');
  // Moss along its top, shelf fungus, a fern from under it.
  for (let x = 3; x < 44; x++) if (roll(601 + x) < 0.75) { g.set(x, 6, MOSS[3]); if (roll(602 + x) < 0.5) g.set(x, 5, MOSS[4]); }
  for (const x of [13, 29]) { g.set(x, 11, MOSS[2]); g.set(x + 1, 11, MOSS[3]); g.set(x, 12, MOSS[1]); }
  g.line(6, 18, 3, 14, FERN[2]); g.line(7, 18, 9, 13, FERN[3]);
  g.outline(OUT);
  petalsOn(g, 3, 44, 603, 4);
  return g.rows();
}

// --- Lanterns (never lit) ---
function lantern(frost = false) {
  const g = new Grid(18, 36);
  // Base, pole, the platform, the firebox (dark: no light in it), the roof, the jewel on top.
  g.rect(3, 32, 12, 4, STONE[2]); g.rect(3, 32, 12, 1, STONE[4]);
  g.rect(7, 20, 4, 12, STONE[2]); g.rect(7, 20, 1, 12, STONE[4]); g.rect(10, 20, 1, 12, STONE[1]);
  g.rect(8, 25, 2, 1, STONE[1]);
  g.rect(3, 17, 12, 3, STONE[3]); g.rect(3, 17, 12, 1, STONE[5]);
  g.rect(5, 10, 8, 7, STONE[2]); g.rect(5, 10, 1, 7, STONE[4]);
  g.rect(7, 12, 4, 4, DARK[1]); g.set(8, 13, DARK[2]);
  g.poly([[1, 10], [17, 10], [13, 5], [5, 5]], STONE[3]);
  g.rect(1, 9, 16, 1, STONE[1]);
  g.set(0, 8, STONE[3]); g.set(17, 8, STONE[3]);
  g.rect(5, 5, 8, 1, STONE[5]);
  g.rect(8, 2, 2, 3, STONE[3]); g.set(8, 1, STONE[4]); g.set(9, 1, STONE[3]);
  g.outline(OUT);
  mossOn(g, 1, 17, 700, 0.7);
  if (frost) rimeOn(g, 0, 18, 701);
  return g.rows();
}
function lanternLow(frost = false) {
  const g = new Grid(24, 20);
  // (draft, 7 Dec 2026) A stout stem on a wide foot (the three thin legs read as a spider), the firebox under a
  // wide umbrella of a roof (the snow-viewing kind).
  g.rect(5, 17, 14, 3, STONE[2]); g.rect(5, 17, 14, 1, STONE[4]); g.rect(5, 19, 14, 1, STONE[1]);
  g.rect(9, 13, 6, 4, STONE[2]); g.rect(9, 13, 1, 4, STONE[4]); g.rect(14, 13, 1, 4, STONE[1]);
  g.rect(7, 8, 10, 6, STONE[2]); g.rect(7, 8, 1, 6, STONE[4]);
  g.rect(10, 10, 4, 3, DARK[1]);
  g.poly([[0, 8], [24, 8], [17, 3], [7, 3]], STONE[3]);
  g.rect(0, 8, 24, 1, STONE[1]);
  g.rect(7, 3, 10, 1, STONE[5]);
  g.rect(11, 0, 2, 3, STONE[3]);
  g.outline(OUT);
  mossOn(g, 0, 24, 710, 0.75);
  if (frost) rimeOn(g, 0, 24, 711);
  return g.rows();
}
function lanternFallen() {
  const g = new Grid(32, 14);
  // On its side in the moss: pole, firebox, roof rolled a little away.
  g.rect(2, 6, 4, 7, STONE[2]); g.rect(2, 6, 4, 1, STONE[4]);
  g.rect(6, 8, 10, 4, STONE[2]); g.rect(6, 8, 10, 1, STONE[4]);
  g.rect(16, 6, 6, 7, STONE[3]); g.rect(18, 8, 3, 3, DARK[1]);
  g.poly([[24, 3], [24, 13], [29, 11], [29, 5]], STONE[3]);
  g.rect(24, 3, 1, 10, STONE[1]);
  g.outline(OUT);
  mossOn(g, 0, 32, 720, 0.9);
  for (let x = 0; x < 32; x += 2) if (roll(721 + x) < 0.6) g.set(x, 13, MOSS[2]);
  return g.rows();
}

// --- Holy things (plain and kept clean) ---
function shrine(frost = false) {
  const g = new Grid(24, 32);
  // A two-step stone base.
  g.rect(1, 26, 22, 6, STONE[2]); g.rect(1, 26, 22, 1, STONE[4]); g.rect(1, 29, 22, 1, STONE[1]);
  g.rect(4, 22, 16, 4, STONE[3]); g.rect(4, 22, 16, 1, STONE[5]);
  // The little house: weathered wood, doors shut, a gabled roof with moss on it.
  g.rect(6, 12, 12, 10, OLDWOOD[2]); g.rect(6, 12, 1, 10, OLDWOOD[3]); g.rect(17, 12, 1, 10, OLDWOOD[0]);
  g.rect(8, 14, 8, 8, OLDWOOD[1]); g.rect(11, 14, 2, 8, OLDWOOD[0]);
  g.set(10, 18, IRON[2]); g.set(13, 18, IRON[2]);
  g.poly([[2, 12], [22, 12], [16, 5], [8, 5]], ROOF[2]);
  g.rect(2, 11, 20, 1, ROOF[0]);
  for (let x = 4; x < 21; x += 3) g.line(x, 11, x + (x < 12 ? 2 : -2), 6, ROOF[1]);
  g.rect(8, 5, 8, 1, ROOF[4]);
  g.set(1, 10, ROOF[2]); g.set(22, 10, ROOF[2]);
  // A straw rope under the eaves with paper streamers.
  g.line(5, 12, 19, 12, STRAW[2]);
  for (const sx of [7, 12, 17]) { g.set(sx, 13, PAPER[2]); g.set(sx + 1, 14, PAPER[2]); g.set(sx, 15, PAPER[1]); g.set(sx + 1, 16, PAPER[2]); }
  // A cup and a sprig of blossom in front.
  g.rect(9, 24, 2, 2, PAPER[2]); g.set(9, 24, '#ffffff');
  g.line(14, 25, 15, 21, BARK[2]); g.set(15, 21, PETAL[1]); g.set(16, 22, PETAL[0]); g.set(14, 22, PETAL[2]);
  g.outline(OUT);
  mossOn(g, 2, 22, 730, 0.7);
  if (frost) rimeOn(g, 2, 22, 731);
  return g.rows();
}
function waysideStone(frost = false) {
  const g = new Grid(14, 22);
  g.rect(1, 18, 12, 4, STONE[1]); g.rect(1, 18, 12, 1, STONE[3]);
  g.oval(7, 12, 4, 6, STONE[2]);
  g.oval(7, 5, 3, 3, STONE[3]);
  g.set(6, 5, STONE[1]); g.set(8, 5, STONE[1]);
  g.set(6, 3, STONE[5]);
  // Hands together, a red bib.
  g.poly([[3, 9], [11, 9], [9, 14], [5, 14]], RED[1]);
  g.rect(4, 9, 6, 1, RED[2]);
  g.set(7, 11, STONE[3]); g.set(7, 12, STONE[3]);
  g.outline(OUT);
  mossOn(g, 3, 11, 740, 0.8);
  if (frost) rimeOn(g, 2, 12, 741);
  // A little cup at its feet.
  g.set(10, 19, PAPER[2]); g.set(11, 19, PAPER[1]);
  return g.rows();
}
function offeringStone() {
  const g = new Grid(16, 12);
  g.oval(8, 8, 7, 3, STONE[2]); g.oval(8, 7, 6, 2, STONE[3]);
  g.rect(5, 4, 3, 3, PAPER[2]); g.set(5, 4, '#ffffff');
  g.set(10, 6, '#c8a050'); g.set(11, 6, '#f0d080');
  g.set(12, 5, PETAL[1]);
  g.outline(OUT);
  mossOn(g, 1, 15, 745, 0.4);
  return g.rows();
}
function signpost() {
  const g = new Grid(20, 32);
  post(g, 9, 6, 32, 3, OLDWOOD);
  // Two boards, each cut to a point: up the steps, and off along the side path.
  g.poly([[1, 7], [10, 7], [10, 12], [1, 12], [-1, 9.5]], WOOD[3]);
  g.rect(1, 7, 9, 1, WOOD[4]);
  g.poly([[11, 14], [19, 14], [21, 16.5], [19, 19], [11, 19]], WOOD[3]);
  g.rect(11, 14, 8, 1, WOOD[4]);
  // The words cut in (too small to read here: Z reads them).
  for (const [x, y, w] of [[2, 9, 6], [3, 10, 4], [12, 16, 6], [12, 17, 4]]) g.rect(x, y, w, 1, WOOD[1]);
  g.rect(8, 3, 6, 3, ROOF[2]); g.rect(7, 5, 8, 1, ROOF[1]);
  g.outline(OUT);
  mossOn(g, 7, 15, 750, 0.6);
  for (let x = 7; x < 14; x++) if (roll(751 + x) < 0.6) g.set(x, 31, MOSS[2]);
  return g.rows();
}

// --- The spring and the bridge ---
function springMouth(f) {
  // (draft, 9 Dec 2026) Where the water wells up: a loose ring of rounded, mossy stones round a bright boil, the
  // ripples going out in rings (three frames), a glint of sun on the bubble.
  const g = new Grid(16, 16);
  const cx = 8;
  const cy = 9;
  const r = 2.5 + f * 1.6;
  for (let a = 0; a < 40; a++) {
    const ang = (a / 40) * Math.PI * 2;
    if (roll(a * 3 + f * 31) < 0.28) continue;
    g.set(cx + Math.round(Math.cos(ang) * r), cy + Math.round(Math.sin(ang) * r * 0.55), f === 2 ? '#9fd2d8' : '#d6f0f2');
  }
  g.oval(cx, cy, 2, 1, '#e8f8fa'); g.oval(cx - 1, cy - 1, 1, 0, '#ffffff');
  g.set(cx + 1, cy, '#bfe6ea');
  // The stones: six, big and small, some half in the water, lit from the top left, moss on their tops.
  const stones = [[2, 8, 2.4, 1.6], [4, 12, 2.2, 1.4], [10, 13, 2.6, 1.6], [14, 10, 2, 1.5], [12, 5, 2.4, 1.6], [5, 5, 1.8, 1.2]];
  stones.forEach(([x, y, rx, ry], i) => {
    g.oval(x, y, rx, ry, STONE[1]);
    g.oval(x - 0.5, y - 0.5, rx - 0.8, ry - 0.6, STONE[3]);
    g.set(Math.round(x - 1), Math.round(y - ry + 0.4), STONE[5]);
    for (let k = -1; k <= 1; k++) if (roll(i * 7 + k + 900) < 0.7) g.set(Math.round(x + k), Math.round(y - ry), MOSS[2 + (k & 1)]);
    g.set(Math.round(x), Math.round(y + ry), '#2e3a30');
  });
  return g.rows();
}
function streamFlow(f) {
  const g = new Grid(16, 16);
  for (let k = 0; k < 5; k++) {
    const x = 2 + Math.floor(roll(k * 7 + 3) * 12);
    const y0 = (Math.floor(roll(k * 11) * 16) + f * 4) % 16;
    for (let j = 0; j < 4; j++) g.set(x, (y0 + j) % 16, j === 0 ? '#e8f8fa' : '#a8dce4');
  }
  if (f % 2 === 0) g.set(8, (f * 4 + 6) % 16, PETAL[1]);
  return g.rows();
}
function reeds() {
  const g = new Grid(14, 16);
  for (let i = 0; i < 7; i++) {
    const x = 1 + i * 2;
    const h = 7 + Math.floor(roll(760 + i) * 7);
    g.line(x, 15, x + (i % 2 ? 1 : -1), 15 - h, i % 2 ? '#7a8a4a' : '#9aa660');
    g.set(x + (i % 2 ? 1 : -1), 15 - h, ICE[3]);
  }
  return g.rows();
}
function bridgeArch() {
  // (draft, 9 Dec 2026) ONE old humpbacked stone bridge, five tiles wide and two high (80 x 32), drawn flat over the
  // deck row and the row under it: coping along both parapets, flagstones between, the wall below them coursed
  // stone with a round arch for the stream, a keystone, wing walls that step down into the banks, moss on the top
  // edges and drooping off the parapet, a dark outline round the whole thing. The deck's slope: the ends sit a
  // pixel or two lower than the crown.
  const W = 80;
  const H = 32;
  const cells = Array.from({ length: H }, () => Array(W).fill(null));
  const mid = 39.5;
  // (13 Dec 2026) The hump: the whole top drops away from the crown in a smooth curve, five pixels by the ends
  // (it was one or two, which read as a flat slab).
  const lift = (x) => Math.round(5 * ((x - mid) / mid) ** 2);
  const wallBot = (x) => {
    const d = Math.max(0, 11 - Math.min(x, W - 1 - x));
    return Math.min(31, 31 - Math.round(d * 1.15 + (roll(900 + x) - 0.5) * 1.4));
  };
  const flag = (x, r) => {
    // Flagstones: two courses, joints staggered, each stone its own shade.
    const course = r < 8 ? 0 : 1;
    const off = course ? 5 : 0;
    const k = Math.floor((x + off) / 9);
    const edge = (x + off) % 9 === 0;
    const sh = roll(910 + k * 5 + course * 31);
    let c = sh < 0.34 ? STONE[2] : sh < 0.7 ? STONE[3] : '#a3a595';
    if (roll(x * 13 + r * 7 + 920) < 0.12) c = STONE[1];
    if (edge || r === 8 || r === 5) c = STONE[1];
    return c;
  };
  for (let x = 0; x < W; x++) {
    const s = lift(x);
    const bot = wallBot(x);
    for (let y = s; y <= bot; y++) {
      const r = y - s;
      let c;
      if (r <= 15) {
        if (r === 0) c = STONE[5];
        else if (r === 1) c = STONE[4];
        else if (r === 2) c = STONE[3];
        else if (r === 3) c = STONE[1];
        else if (r === 4) c = STONE[0];
        else if (r <= 11) c = flag(x, r);
        else if (r === 12) c = STONE[5];
        else if (r === 13) c = STONE[4];
        else if (r === 14) c = STONE[3];
        else c = STONE[0];
        // The coping stones: a joint every nine pixels across both parapets.
        if (((r <= 2) || (r >= 12 && r <= 14)) && (x + 4) % 9 === 0) c = STONE[1];
      } else {
        const row = Math.floor((y - 16 - s) / 4);
        const xo = x + (row & 1) * 4;
        const bx = Math.floor(xo / 8);
        const sh = roll(780 + bx * 7 + row * 13);
        c = sh < 0.3 ? STONE[1] : sh < 0.75 ? STONE[2] : STONE[3];
        if ((y - 16 - s) % 4 === 3 || xo % 8 === 7) c = STONE[0];
        else if ((y - 16 - s) % 4 === 0) c = STONE[3];
        if (y > bot - 3 && roll(x * 17 + y * 5 + 940) < 0.5) c = STONE[0];
      }
      cells[y][x] = c;
    }
  }
  // The arch: a dark half-round, water at its foot, dressed voussoirs round it, a keystone at the crown.
  const cy = 31;
  const rx = 9;
  const ry = 11;
  for (let y = 14; y < H; y++) {
    for (let x = 28; x < 52; x++) {
      const dx = (x - mid) / rx;
      const dy = (y - cy) / ry;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        const t = (y - (cy - ry)) / ry;
        cells[y][x] = y >= 30 ? (y === 30 ? '#4e8a98' : '#3a6a78') : t < 0.3 ? DARK[0] : t < 0.7 ? DARK[1] : DARK[2];
        if (y === 30 && x === 36) cells[y][x] = '#a8dce4';
      } else if (d2 < 1.5 && y < 32) {
        const ang = Math.atan2(y - cy, x - mid);
        const sector = Math.floor(((ang + Math.PI) / Math.PI) * 11);
        const dd = Math.sqrt(d2);
        let c = sector & 1 ? STONE[4] : STONE[3];
        if (Math.abs(((ang + Math.PI) / Math.PI) * 11 - Math.round(((ang + Math.PI) / Math.PI) * 11)) < 0.1) c = STONE[0];
        if (dd < 1.07) c = c === STONE[0] ? STONE[0] : STONE[1];
        if (sector === 5 && dd > 1.07) c = STONE[5];
        cells[y][x] = c;
      }
    }
  }
  // Newel posts at the four corners of the deck: a squared stone with its own cap, a little proud of the coping.
  const post = (x0, y0, h) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < 6; i++) {
      cells[y0 + j][x0 + i] = j === 0 ? STONE[5] : j === 1 ? STONE[4] : (i === 0 || i === 5) ? STONE[0] : i === 1 ? STONE[3] : STONE[2];
    }
  };
  post(2, lift(4) + 1, 5); post(72, lift(75) + 1, 5); post(2, lift(4) + 12, 5); post(72, lift(75) + 12, 5);
  // Moss on the coping and in the joints, drooping off the south parapet down the wall.
  for (let x = 0; x < W; x++) {
    const s = lift(x);
    for (let y = s; y < s + 3; y++) if (cells[y][x] && roll(x * 11 + y * 3 + 950) < 0.18) cells[y][x] = MOSS[1 + Math.floor(roll(x + y) * 3)];
    if (roll(960 + x) < 0.1 && cells[16 + s]?.[x]) {
      const len = 2 + Math.floor(roll(970 + x) * 4);
      for (let k = 0; k < len; k++) if (cells[16 + s + k][x] && cells[16 + s + k][x] !== DARK[1]) cells[16 + s + k][x] = MOSS[k < len - 1 ? 1 + (k & 1) : 3];
    }
    const bot = wallBot(x);
    // Grass and moss at the foot: ragged, with a blade or two standing up over the stone.
    if (cells[bot][x] && !(x > 29 && x < 50 && bot > 28)) {
      cells[bot][x] = MOSS[1 + Math.floor(roll(x * 3 + 980) * 3)];
      if (roll(x * 7 + 981) < 0.55 && cells[bot - 1][x]) cells[bot - 1][x] = MOSS[roll(x + 982) < 0.5 ? 0 : 2];
      if (roll(x * 5 + 983) < 0.2 && bot > 17) cells[bot - 2][x] = MOSS[3];
    }
  }
  // Fallen petals and needles on the deck, a puddle-glint of wear down its middle.
  for (let i = 0; i < 9; i++) {
    const x = 6 + Math.floor(roll(990 + i) * 68);
    const y = 6 + Math.floor(roll(1000 + i) * 5) + lift(x);
    if (cells[y]?.[x]) cells[y][x] = i % 3 === 0 ? '#8a6a48' : PETAL[i % 4];
  }
  for (let x = 12; x < 68; x++) if (roll(1010 + x) < 0.2) cells[8 + lift(x)][x] = STONE[4];
  // A dark outline round the whole shape (where it meets nothing).
  const out = cells.map((row) => row.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!cells[y][x]) continue;
    const open = [[1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => !cells[y + dy]?.[x + dx]);
    if (open && cells[y][x] !== DARK[1]) out[y][x] = '#2b2d2a';
  }
  const g = new Grid(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (out[y][x]) g.set(x, y, out[y][x]);
  return g.rows();
}

// --- Laid across a gap: the cedar bough (tw_5's gully) and the pagoda's plank (tw_8's crack) ---
// Both are FLAT (you walk on them): seen from above, a bridge with its ends on the ground either side.
function logBridge() {
  // Five tiles wide (80 x 16): the gully is the middle three, a tile of bank each side. A bough of cedar, bark
  // shaded across its width, lit from the top, rough rings at the broken ends, moss and fallen needles on it.
  const g = new Grid(80, 16);
  const top = 2;
  const thick = 11;
  for (let x = 2; x < 78; x++) {
    const sag = Math.round(Math.sin((x / 80) * Math.PI) * 1);
    for (let k = 0; k < thick; k++) {
      const v = k / (thick - 1);
      const fibre = roll(1500 + x * 3 + Math.floor(k / 2) * 17) < 0.22 ? 1 : 0;
      const shade = Math.round(4.2 - v * 3.6 - fibre);
      g.set(x, top + k + sag, BARK[Math.max(0, Math.min(5, shade))]);
    }
  }
  // Ends: the cut face on the left (rings), the splintered break on the right.
  g.oval(3, 7, 2, 5, '#a8804e'); g.oval(3, 7, 1, 3, '#c09060'); g.set(3, 7, '#8a6440');
  for (let y = 3; y < 13; y++) if (roll(1520 + y) < 0.5) g.set(77 + (roll(1530 + y) < 0.5 ? 0 : 1), y, BARK[2]);
  // Stubs of branches sticking up (the ones that snapped), and a few still with needles.
  for (const [x, len] of [[14, 2], [27, 3], [41, 2], [55, 3], [68, 2]]) { g.rect(x, top - len, 2, len, BARK[2]); g.set(x, top - len, BARK[4]); }
  clump(g, 31, 2, 5, 2, NEEDLE_PAL, 1540);
  clump(g, 58, 2, 4, 2, NEEDLE_PAL_LIT, 1541);
  // Moss on the lit upper side and shelf fungus.
  for (let x = 5; x < 76; x++) if (roll(1550 + x) < 0.5) { g.set(x, top + 1, MOSS[3]); if (roll(1551 + x) < 0.4) g.set(x, top + 2, MOSS[2]); }
  g.rect(46, 9, 4, 2, '#c8a870'); g.rect(46, 9, 4, 1, '#e0c890');
  g.outline(TREE_OUT);
  // Its shadow: on the banks (dark moss) and on the water (dark teal), broken up a little.
  const shadow = [];
  for (let x = 4; x < 77; x++) {
    const water = x >= 16 && x < 64;
    for (let y = top + thick + 1; y < top + thick + 3; y++) if (!g.get(x, y) && (y === top + thick + 1 || roll(1560 + x + y * 9) < 0.6)) shadow.push([x, y, water ? '#215a68' : '#2b4a2c']);
  }
  for (const [x, y, c] of shadow) g.set(x, y, c);
  petalsOn(g, 6, 74, 1570, 6);
  return g.rows();
}
function plankLaid() {
  // Four tiles wide (64 x 16): the crack is the middle two, a tile of old floor each side. One wide old board,
  // its grain along it, a cleat nailed across at each end, dust and petals on it.
  const g = new Grid(64, 16);
  for (let x = 4; x < 60; x++) {
    for (let y = 3; y < 13; y++) {
      const v = (y - 3) / 9;
      const grain = roll(1600 + x * 2 + y * 31) < 0.12 ? 1 : 0;
      g.set(x, y, WOOD[Math.max(0, Math.min(4, Math.round(3.4 - v * 2.2 - grain)))]);
    }
  }
  for (const x of [7, 54]) { g.rect(x, 2, 3, 12, WOOD[1]); g.rect(x, 2, 3, 1, WOOD[3]); g.set(x + 1, 4, IRON[2]); g.set(x + 1, 11, IRON[2]); }
  for (const x of [12, 25, 38, 49]) g.rect(x, 5 + (x & 3), 6, 1, WOOD[0]);
  for (let y = 4; y < 12; y++) if (roll(1610 + y) < 0.5) g.set(4, y, WOOD[1]);
  g.outline(OUT);
  for (let x = 6; x < 58; x++) if (!g.get(x, 14) && roll(1620 + x) < 0.7) g.set(x, 14, x >= 16 && x < 48 ? '#0e0a08' : '#2b2420');
  petalsOn(g, 8, 56, 1630, 7);
  return g.rows();
}

// --- The knocker court ---
// The water gate: two granite posts, a beam with a pulley, the gate board, a rope over the pulley to a bucket that
// fills from a bamboo spout and, filling, sinks and lifts the board. `t` 0 (shut) .. 1 (open).
function waterGate(t) {
  // Tall, so the board lifted clear leaves room to walk under it: shut, it stands on the sill (y 36 to 60);
  // open, it hangs up under the beam (y 9 to 33) and the way under it is clear.
  const g = new Grid(48, 62);
  const board = Math.round(36 - t * 27);
  // Posts, each with the groove the board runs in.
  for (const x of [0, 41]) {
    g.rect(x, 4, 7, 58, STONE[2]); g.rect(x, 4, 1, 58, STONE[4]); g.rect(x + 6, 4, 1, 58, STONE[1]);
    g.rect(x + (x ? 0 : 5), 10, 2, 50, STONE[0]);
  }
  // The stone sill.
  g.rect(7, 59, 34, 3, STONE[3]); g.rect(7, 59, 34, 1, STONE[5]);
  // The board: cedar planks bound with iron, wet and dark along its foot.
  g.rect(5, board, 38, 24, WOOD[2]);
  for (let x = 5; x < 43; x += 6) g.rect(x, board, 1, 24, WOOD[1]);
  g.rect(5, board, 38, 1, WOOD[4]);
  g.rect(5, board + 4, 38, 2, IRON[1]); g.rect(5, board + 17, 38, 2, IRON[1]);
  g.rect(5, board + 21, 38, 3, WOOD[1]);
  // The beam and its little roof, the pulley in the middle.
  g.rect(0, 3, 48, 6, WOOD[2]); g.rect(0, 3, 48, 1, WOOD[4]); g.rect(0, 8, 48, 1, WOOD[0]);
  g.poly([[-1, 3], [49, 3], [44, 0], [4, 0]], ROOF[2]); g.rect(4, 0, 40, 1, ROOF[4]);
  g.oval(24, 10, 3, 3, WOOD[1]); g.set(24, 10, IRON[2]);
  // The rope: board to pulley, over to the right, down to the bucket.
  const bucket = Math.round(14 + t * 34);
  g.line(24, board, 24, 13, ROPE[1]);
  g.line(27, 10, 37, 10, ROPE[1]);
  g.line(37, 10, 37, bucket, ROPE[1]);
  // The bucket (empty and high when shut; brim full, low and spilling when open).
  g.rect(33, bucket, 9, 8, WOOD[3]); g.rect(33, bucket, 9, 1, WOOD[4]); g.rect(33, bucket + 3, 9, 1, IRON[1]);
  if (t > 0.2) g.rect(34, bucket, 7, 1, '#7cc8dc');
  if (t > 0.9) { g.set(33, bucket + 1, '#a8dce4'); g.set(32, bucket + 3, '#a8dce4'); g.set(32, bucket + 6, '#d8f2f4'); }
  // The bamboo spout on the right post, running while the knockers' water comes (opening, open).
  g.rect(41, 11, 7, 2, '#9cb052'); g.set(41, 11, '#c4d47c');
  if (t > 0) for (let y = 13; y < bucket; y++) g.set(39 + (y & 1), y, '#a8dce4');
  g.outline(OUT);
  mossOn(g, 0, 48, 780, 0.5);
  return g.rows();
}
function basin(f) {
  const g = new Grid(32, 22);
  g.rect(9, 14, 14, 8, STONE[1]); g.rect(9, 14, 14, 1, STONE[3]);
  g.oval(16, 9, 14, 6, STONE[2]);
  g.oval(16, 8, 14, 5, STONE[3]);
  g.oval(16, 8, 11, 3, '#4a8a98');
  g.oval(16, 8, 9, 2, '#5ca4b0');
  // Rings on the water and a petal or two afloat.
  const r = 2 + f * 3;
  for (let a = 0; a < 20; a++) { const ang = (a / 20) * Math.PI * 2; if (roll(a + f * 7) < 0.4) continue; g.set(16 + Math.round(Math.cos(ang) * r), 8 + Math.round(Math.sin(ang) * r * 0.35), '#a8dce4'); }
  g.set(11 + f, 7, PETAL[1]); g.set(21, 9, PETAL[0]);
  g.rect(4, 5, 24, 1, STONE[5]);
  g.outline(OUT);
  mossOn(g, 2, 30, 790, 0.45);
  for (let x = 9; x < 23; x++) if (roll(791 + x) < 0.5) g.set(x, 21, MOSS[2]);
  return g.rows();
}
function gateStele() {
  const g = new Grid(16, 30);
  g.rect(1, 26, 14, 4, STONE[1]); g.rect(1, 26, 14, 1, STONE[3]);
  g.rect(2, 4, 12, 22, STONE[2]); g.rect(2, 4, 1, 22, STONE[4]); g.rect(13, 4, 1, 22, STONE[1]);
  g.poly([[1, 4], [15, 4], [12, 1], [4, 1]], STONE[3]);
  // A carved wave at the top (the water), then three sunken panels for the tune's three pieces.
  g.line(4, 6, 6, 5, STONE[0]); g.line(6, 5, 8, 6, STONE[0]); g.line(8, 6, 10, 5, STONE[0]); g.line(10, 5, 12, 6, STONE[0]);
  for (const y of [8, 15, 22]) { g.rect(4, y, 8, 5, STONE[1]); g.rect(4, y, 8, 1, STONE[0]); g.rect(4, y + 4, 8, 1, STONE[3]); }
  g.outline(OUT);
  mossOn(g, 1, 15, 795, 0.6);
  return g.rows();
}
function courtPine() {
  const g = new Grid(26, 36);
  g.oval(13, 32, 8, 3, STONE[2]); g.oval(13, 31, 7, 2, STONE[3]);
  // A trunk that leans and turns, pads of needles trained flat like clouds.
  g.thick(12, 30, 9, 22, 3, BARK[2]); g.thick(9, 22, 14, 14, 3, BARK[2]); g.thick(14, 14, 12, 6, 2, BARK[3]);
  for (const [x, y, rx, ry] of [[6, 22, 6, 3], [19, 17, 6, 3], [9, 11, 5, 2], [16, 5, 5, 3]]) clump(g, x, y, rx, ry, NEEDLE_PAL_LIT, 800 + x * y);
  g.outline(TREE_OUT);
  petalsOn(g, 2, 24, 801, 4);
  return g.rows();
}

// --- The pagoda outside: five roofs, moss on every one ---
// (draft, 9 Dec 2026) Redrawn as one building standing on itself: a granite plinth with steps up to the door, the
// ground storey (red lacquer posts, old white plaster, lattice windows, the doors open on the dark inside, two bronze
// lanterns hung from the beam), and four storeys over it, each a little narrower, on the same middle line, each with
// a railed gallery standing on the roof below it. Every roof is a deep eave that curves up to its corners: tile rows
// fanning out to the eave, hips capped with ridge tiles, the rafter ends and bracket blocks in the shadow under it
// (the brackets sit on the storey's posts, so each roof is held up), a bronze wind bell hung from each corner on its
// hook. Moss lies in drifts low on the slopes and hangs over the eaves; a few petals are caught. On top the bronze
// spire: the dew basin, nine rings, the water flame and the jewel.
const P_SHADE = '#a29a86';
const P_SHADE_DEEP = '#8a8270';
const P_OCHRE = ['#a07a40', '#c8a060', '#e2c88e'];
function pNoise(x, y, s, seed) {
  const fx = x / s;
  const fy = y / s;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const ux = fx - ix;
  const uy = fy - iy;
  const e = (t) => t * t * (3 - 2 * t);
  const n = (a, b) => roll(a * 57.13 + b * 131.71 + seed * 7.7);
  const top = n(ix, iy) + (n(ix + 1, iy) - n(ix, iy)) * e(ux);
  const bot = n(ix, iy + 1) + (n(ix + 1, iy + 1) - n(ix, iy + 1)) * e(ux);
  return top + (bot - top) * e(uy);
}
// A roof: eave at y E (its middle), slope rh high, half-width hw at the eave and tw where it meets the wall above
// (tw small = the top roof, a pyramid). bodyHalf: the storey under it (its brackets and tie beam).
function pRoof(g, cx, E, rh, hw, tw, bodyHalf, seed, mossy = 1) {
  const lift = (u) => { const k = Math.max(0, (u - 0.5) / 0.5); return u * u * 1.6 + k * k * k * 9; };
  const top = E - rh;
  const eaveY = (dx) => E - Math.round(lift(Math.min(1, Math.abs(dx) / hw)));
  const cornerY = eaveY(hw);
  const topY = (dx) => {
    const a = Math.abs(dx);
    if (a <= tw) return top;
    const t = Math.min(1, (a - tw) / (hw - tw));
    return Math.round(top + (cornerY - 1 - top) * (1 - Math.pow(1 - t, 1.7)));
  };
  const N = Math.max(6, Math.round(hw / 2.2));
  const isMoss = new Set();
  for (let x = cx - hw; x <= cx + hw; x++) {
    const dx = x - cx;
    const y0 = topY(dx);
    const y1 = eaveY(dx);
    for (let y = y0; y < y1; y++) {
      const dd = Math.max(0, Math.min(1, (y - top) / Math.max(1, E - top)));
      const s = dx / Math.max(1, tw + (hw - tw) * (0.35 + dd * 0.65));
      const f = (((s * N) % 1) + 1) % 1;
      let k = f < 0.24 ? 0 : f < 0.5 ? 3 : 2;
      if ((y - top) % 4 === 3) k = Math.max(0, k - 1);
      if (s > 0.2 && k === 3) k = 2;
      if (s < -0.2 && k === 2 && f > 0.8) k = 3;
      if (dd < 0.18 && k > 0) k = Math.min(4, k + 1);
      let c = ROOF[k];
      // Moss in drifts, low on the slope where the wet lies.
      const m = pNoise(x, y, 4, seed) + dd * 0.22 - (tw < 6 ? 0.04 : 0) - (1 - mossy) * 0.3;
      if (m > 0.8 || (m > 0.7 && f < 0.24)) { c = f < 0.24 ? MOSS[0] : m > 0.92 ? MOSS[3] : MOSS[1]; isMoss.add(`${x},${y}`); }
      g.set(x, y, c);
    }
    // Where a lower roof meets the wall over it: a line of shadow.
    if (tw > 6 && Math.abs(dx) <= tw) g.set(x, y0, ROOF[1]);
  }
  // The hips: ridge tiles from the wall (or the peak) down to each corner, a lit top and a dark underside.
  for (const side of [-1, 1]) {
    for (let a = tw; a <= hw; a++) {
      const dx = side * a;
      const yA = topY(dx);
      const yB = topY(dx + side);
      for (let y = Math.min(yA, yB); y <= Math.max(yA, yB); y++) {
        g.set(cx + dx, y - 1, side < 0 ? ROOF[4] : ROOF[3]);
        g.set(cx + dx, y, ROOF[1]);
      }
    }
    // The corner turned up: a tile curl at the tip.
    const tx = cx + side * hw;
    g.set(tx, cornerY - 1, ROOF[3]); g.set(tx + side, cornerY - 2, ROOF[4]); g.set(tx + side, cornerY - 1, ROOF[2]);
    g.set(tx + side * 2, cornerY - 3, ROOF[3]);
  }
  // The peak of a top roof: a ridge-tile knot.
  if (tw < 6) { g.rect(cx - 3, top - 1, 7, 2, ROOF[3]); g.rect(cx - 3, top - 1, 7, 1, ROOF[4]); }
  // The eave's front: round tile ends, the painted fascia, rafter ends in the dark under it, bracket blocks on the
  // posts and the tie beam they sit on.
  for (let x = cx - hw; x <= cx + hw; x++) {
    const dx = x - cx;
    const u = Math.abs(dx) / hw;
    const y1 = eaveY(dx);
    g.set(x, y1, (x & 1) ? ROOF[4] : ROOF[2]);
    g.set(x, y1 + 1, ROOF[0]);
    g.set(x, y1 + 2, u > 0.96 ? ROOF[0] : VERM[1]);
    if (u < 0.93) g.set(x, y1 + 3, (x & 1) ? P_OCHRE[1] : DARK[2]);
    if (u < 0.86) g.set(x, y1 + 4, DARK[1]);
    if (Math.abs(dx) <= bodyHalf + 2) {
      const b = (((dx + 64) % 6) + 6) % 6;
      g.set(x, y1 + 5, b < 3 ? (b === 0 ? P_OCHRE[2] : P_OCHRE[1]) : DARK[1]);
      g.set(x, y1 + 6, b < 3 ? VERM[2] : DARK[2]);
      g.set(x, y1 + 7, Math.abs(dx) <= bodyHalf ? (dx < 0 ? VERM[3] : VERM[2]) : null);
    }
    // Moss hanging over the eave in a few places.
    if (pNoise(x, E, 3, seed + 5) > 0.74 + (1 - mossy) * 0.2 && u < 0.85) { g.set(x, y1, MOSS[2]); g.set(x, y1 + 1, MOSS[1]); if (roll(seed + x) < 0.5) g.set(x, y1 + 2, MOSS[0]); }
  }
  // Light catching the top of each moss drift.
  for (const key of isMoss) {
    const [x, y] = key.split(',').map(Number);
    if (!isMoss.has(`${x},${y - 1}`) && roll(seed + x * 3 + y) < 0.6) g.set(x, y, roll(seed + x + y * 5) < 0.4 ? MOSS[4] : MOSS[3]);
  }
  // A few petals caught on the tiles.
  for (let i = 0; i < 5; i++) {
    const x = Math.round(cx - hw * 0.8 + roll(seed + 40 + i) * hw * 1.6);
    const y = Math.round(top + 2 + roll(seed + 50 + i) * (rh - 4));
    if (y >= topY(x - cx) + 1 && y < eaveY(x - cx)) { g.set(x, y, PETAL[i % 4]); if (i & 1) g.set(x + 1, y, PETAL[2]); }
  }
  return { cornerY, eaveY };
}
// A storey's wall from yTop down to yBot (its foot hidden behind the roof below), posts at the bay lines.
function pBody(g, cx, half, yTop, yBot, seed, { door = false, gallery = 0 } = {}) {
  const x0 = cx - half;
  const x1 = cx + half;
  const bay = Math.round((half * 2) / 3);
  const posts = [x0, x0 + bay, x1 - bay - 2, x1 - 2];
  for (let y = yTop; y <= yBot; y++) {
    for (let x = x0; x <= x1; x++) {
      let c = PLASTER[1];
      if (pNoise(x, y * 0.25, 2, seed) > 0.72) c = PLASTER[0];
      if (x > cx + half * 0.4) c = c === PLASTER[1] ? PLASTER[0] : P_SHADE;
      if (y < yTop + 3) c = y < yTop + 2 ? P_SHADE_DEEP : P_SHADE;
      g.set(x, y, c);
    }
  }
  // The middle bay: a panelled door, the side bays: lattice windows.
  if (!door) {
    const dl = x0 + bay + 3;
    const dr = x1 - bay - 3;
    g.rect(dl, yTop + 2, dr - dl, yBot - yTop - 1, WOOD[1]);
    for (let x = dl; x < dr; x += 3) g.rect(x, yTop + 2, 1, yBot - yTop - 1, WOOD[0]);
    g.rect(Math.round((dl + dr) / 2), yTop + 2, 1, yBot - yTop - 1, DARK[1]);
    for (const [a, b] of [[x0 + 3, x0 + bay - 1], [x1 - bay + 1, x1 - 3]]) {
      if (b - a < 3) continue;
      g.rect(a, yTop + 2, b - a, yBot - yTop - 1, DARK[1]);
      for (let x = a + 1; x < b; x += 2) g.rect(x, yTop + 2, 1, yBot - yTop - 1, WOOD[3]);
      g.rect(a, yTop + 2, b - a, 1, WOOD[0]);
    }
  }
  for (const p of posts) {
    g.rect(p, yTop, 1, yBot - yTop + 1, VERM[3]);
    g.rect(p + 1, yTop, 1, yBot - yTop + 1, VERM[2]);
    g.rect(p + 2, yTop, 1, yBot - yTop + 1, VERM[1]);
    // Lacquer worn off low down.
    for (let y = yBot - 4; y <= yBot; y++) if (roll(seed + p + y * 3) < 0.35) g.set(p + 1, y, WOOD[2]);
  }
  // The gallery: a deck on the roof below, a red rail on posts in front of the wall.
  if (gallery) {
    const r0 = x0 - 4;
    const r1 = x1 + 4;
    const yd = gallery;
    const yr = yd - 4;
    g.rect(r0, yd - 1, r1 - r0 + 1, 2, WOOD[2]); g.rect(r0, yd - 1, r1 - r0 + 1, 1, WOOD[3]);
    for (let x = r0; x <= r1; x += 2) g.rect(x, yr + 2, 1, 2, (x - r0) % 6 === 0 ? VERM[2] : VERM[0]);
    g.rect(r0, yr, r1 - r0 + 1, 1, VERM[3]); g.rect(r0, yr + 1, r1 - r0 + 1, 1, VERM[1]);
    for (const x of [r0, r1]) g.rect(x, yr - 1, 1, 5, VERM[2]);
  }
}
// A bronze wind bell hanging from a roof corner: the hook, two links, the bell, its clapper and tongue.
function pWindBell(g, x, y) {
  g.set(x, y, IRON[0]); g.set(x, y + 1, BRONZE[1]); g.set(x, y + 2, BRONZE[2]);
  g.rect(x - 1, y + 3, 3, 1, BRONZE[3]); g.rect(x - 1, y + 4, 3, 2, BRONZE[2]); g.set(x - 1, y + 4, BRONZE[4]);
  g.set(x + 1, y + 5, BRONZE[1]); g.set(x, y + 6, BRONZE[1]); g.set(x, y + 7, PAPER[1]);
}
// A bronze lantern hung on a cord from the tie beam (never lit now).
function pHangLantern(g, x, y) {
  g.set(x, y, IRON[0]); g.set(x, y + 1, ROPE[0]); g.set(x, y + 2, ROPE[0]);
  g.rect(x - 3, y + 3, 7, 1, BRONZE[2]); g.rect(x - 2, y + 2, 5, 1, BRONZE[3]); g.set(x, y + 1, BRONZE[4]);
  g.rect(x - 2, y + 4, 5, 5, BRONZE[1]);
  g.rect(x - 1, y + 5, 1, 3, PAPER[0]); g.rect(x + 1, y + 5, 1, 3, DARK[1]);
  g.set(x - 2, y + 4, BRONZE[3]);
  g.rect(x - 3, y + 9, 7, 1, BRONZE[2]); g.set(x, y + 10, BRONZE[1]);
}
function pagoda() {
  const W = 112;
  const H = 168;
  const g = new Grid(W, H);
  const cx = 56;
  // Eave lines, slope heights, half-widths at the eave, and the storeys' half-widths, from the ground up.
  const E = [134, 108, 86, 64, 42];
  const RH = [12, 8, 8, 8, 11];
  const HW = [54, 48, 43, 39, 35];
  const BODY = [35, 28, 25, 22, 19];
  // --- The bodies first (each roof then sits over its own storey and in front of the foot of the one above) ---
  // Ground storey: down to the plinth.
  pBody(g, cx, BODY[0], E[0] + 2, 156, 920, { door: true });
  for (let i = 1; i < 5; i++) pBody(g, cx, BODY[i], E[i] + 2, E[i - 1] - RH[i - 1] + 3, 920 + i, { gallery: E[i - 1] - RH[i - 1] - 1 });
  // The ground storey's front: the doors open on the dark, a plaque over them, lattice windows, a sill beam.
  g.rect(48, 143, 16, 14, DARK[0]);
  for (let y = 149; y < 157; y++) g.rect(50, y, 12, 1, y > 153 ? DARK[2] : DARK[1]);
  g.rect(48, 143, 16, 1, WOOD[0]);
  g.rect(48, 144, 2, 13, WOOD[2]); g.rect(62, 144, 2, 13, WOOD[1]);
  for (const y of [146, 150, 154]) { g.set(48, y, P_OCHRE[2]); g.set(63, y, P_OCHRE[1]); }
  for (const wx of [26, 74]) {
    g.rect(wx, 144, 12, 8, DARK[1]);
    for (let x = wx + 1; x < wx + 12; x += 2) g.rect(x, 144, 1, 8, WOOD[3]);
    g.rect(wx - 1, 143, 14, 1, WOOD[1]); g.rect(wx - 1, 152, 14, 1, WOOD[2]);
  }
  // Wainscot boards along the ground storey's foot, a sill beam on the stone.
  for (let x = 21; x <= 91; x++) {
    if (x >= 48 && x < 64) continue;
    g.set(x, 153, WOOD[3]); g.set(x, 154, x % 3 ? WOOD[2] : WOOD[1]); g.set(x, 155, WOOD[1]);
  }
  g.rect(20, 156, 72, 1, WOOD[0]);
  // --- The roofs, top down (a lower roof covers the foot of the storey over it) ---
  const roofs = [];
  for (let i = 4; i >= 0; i--) roofs[i] = pRoof(g, cx, E[i], RH[i], HW[i], i === 4 ? 2 : BODY[i + 1] + 3, BODY[i], 930 + i * 11);
  // --- The spire: the dew basin on the peak, the mast, nine rings, the water flame, the jewel ---
  const peak = E[4] - RH[4];
  g.rect(cx - 4, peak - 4, 9, 3, BRONZE[1]); g.rect(cx - 4, peak - 4, 9, 1, BRONZE[3]); g.set(cx - 4, peak - 3, BRONZE[2]);
  g.rect(cx - 3, peak - 6, 7, 2, BRONZE[2]); g.rect(cx - 3, peak - 6, 3, 1, BRONZE[4]);
  g.rect(cx - 1, 6, 2, peak - 12, BRONZE[2]); g.rect(cx - 1, 6, 1, peak - 12, BRONZE[4]);
  for (let k = 0; k < 9; k++) {
    const y = peak - 9 - k * 2;
    const r = 5 - Math.floor(k / 3);
    g.rect(cx - r, y, r * 2 + 1, 1, BRONZE[k % 2 ? 2 : 3]);
    g.set(cx - r, y, BRONZE[4]); g.set(cx + r, y, BRONZE[1]);
  }
  // The water flame: openwork round the mast's top.
  for (const [x, y] of [[-3, 8], [-4, 7], [-3, 6], [-2, 5], [3, 8], [4, 7], [3, 6], [2, 5], [-2, 9], [2, 9], [-1, 4], [1, 4]]) g.set(cx + x, y, x < 0 ? BRONZE[4] : BRONZE[3]);
  g.oval(cx, 2, 1, 1, P_OCHRE[1]); g.set(cx, 0, P_OCHRE[2]); g.set(cx - 1, 2, P_OCHRE[2]);
  // --- The plinth: granite blocks, two tiers, steps up to the door ---
  for (let x = 6; x < 106; x++) {
    for (let y = 157; y < 168; y++) {
      const tier2 = y >= 163;
      if (!tier2 && (x < 12 || x > 99)) continue;
      const topRow = y === 157 || y === 163;
      let c = topRow ? STONE[4] : y === 158 || y === 164 ? STONE[3] : STONE[2];
      const block = tier2 ? Math.floor((x + 3) / 9) : Math.floor(x / 11);
      if (!topRow && (tier2 ? (x + 3) % 9 === 0 : x % 11 === 0)) c = STONE[0];
      if (y === 162 || y === 167) c = STONE[1];
      if (!topRow && roll(940 + block * 7 + (tier2 ? 3 : 0)) < 0.3 && c === STONE[2]) c = STONE[1];
      g.set(x, y, c);
    }
  }
  // Shade of the first roof on the plinth's top, the steps cut into its front.
  for (let x = 14; x < 98; x++) if (pNoise(x, 0, 3, 945) > 0.2) g.set(x, 157, STONE[3]);
  for (let s = 0; s < 3; s++) {
    const y = 159 + s * 3;
    g.rect(44 - s * 2, y, 24 + s * 4, 1, STONE[5]); g.rect(44 - s * 2, y + 1, 24 + s * 4, 2, STONE[2]);
    g.set(44 - s * 2, y + 1, STONE[1]); g.set(67 + s * 2, y + 1, STONE[1]);
  }
  // Moss in the plinth's joints and on its corners.
  for (let x = 6; x < 106; x++) {
    if (pNoise(x, 1, 4, 947) > 0.62) { g.set(x, x < 12 || x > 99 ? 163 : 157, MOSS[3]); if (roll(948 + x) < 0.5) g.set(x, (x < 12 || x > 99 ? 164 : 158), MOSS[1]); }
    if (pNoise(x, 2, 3, 949) > 0.7) g.set(x, 167, MOSS[2]);
  }
  g.outline(OUT);
  // Hung after the outline (they keep their own thin look): bells from the roofs' corners, lanterns from the beam.
  for (let i = 0; i < 5; i++) for (const side of [-1, 1]) pWindBell(g, cx + side * (HW[i] - 1), roofs[i].cornerY + 1);
  pHangLantern(g, 41, E[0] + 6);
  pHangLantern(g, 70, E[0] + 6);
  return g.rows();
}

// --- Inside the pagoda ---
// (draft, 9 Dec 2026) Redrawn. The heart pillar reads as what it is, one ancient cedar trunk: stringy red-brown bark
// twisting gently up, lit from the left, its roots flaring onto a round stone footing, a thick straw rope tied round
// it with zigzag paper streamers and straw tassels hanging, a few old paper slips; indoors its top goes up into the
// dark, on the top floor (`_top`) it ends under the roof's great beam and bracket, so it holds the roof up.
function heartPillar(h = 96) {
  const g = new Grid(32, h);
  const top = h <= 64;
  const foot = h - 6;
  const y0 = top ? 7 : 0;
  for (let y = y0; y < foot; y++) {
    const fromFoot = foot - y;
    // The roots flare out over the last few pixels.
    const flare = fromFoot < 7 ? Math.round(Math.pow((7 - fromFoot) / 7, 1.6) * 4) : 0;
    const l = 6 - flare;
    const r = 25 + flare;
    const fade = top ? 0 : Math.max(0, 1 - y / 30);
    for (let x = l; x <= r; x++) {
      const u = (x - (l + r) / 2) / ((r - l) / 2);
      // Bark fibres: long streaks running up, leaning a little (the trunk's twist).
      const fx = Math.floor(x + y * 0.12);
      const streak = roll(950 + fx * 13) < 0.3 ? -1 : roll(951 + fx * 7) < 0.2 ? 1 : 0;
      const split = roll(952 + fx * 5 + Math.floor(y / 9) * 31) < 0.07 ? -2 : 0;
      let k = Math.round(3.2 - (u + 0.25) * 2.2 + streak + split);
      if (Math.abs(u) > 0.88) k = Math.min(k, 1);
      k = Math.max(0, Math.min(5, k));
      if (fade > 0.05) k = Math.max(0, Math.round(k * (1 - fade)));
      g.set(x, y, fade > 0.8 ? DARK[1] : fade > 0.55 ? (k > 1 ? BARK[1] : DARK[2]) : BARK[k]);
    }
  }
  // The stone footing it stands on, and the floor's dark collar round it.
  g.oval(16, h - 4, 15, 3, DARK[1]);
  g.oval(16, h - 5, 14, 2, STONE[1]);
  g.rect(3, h - 6, 26, 1, STONE[3]);
  g.oval(16, h - 6, 13, 1, STONE[2]);
  for (let x = 4; x < 29; x++) if (roll(990 + x) < 0.3) g.set(x, h - 4, MOSS[1]);
  // Re-draw the root flare over the footing's top.
  for (let x = 2; x < 30; x++) {
    const reach = Math.abs(x - 16) > 10 ? 1 : 2;
    for (let k = 0; k < reach; k++) g.set(x, h - 6 + k, x < 12 ? BARK[3] : x < 22 ? BARK[2] : BARK[1]);
  }
  // The straw rope tied round it (bowing down across the front), its twist, the knot on the left.
  const ry = top ? 26 : h - 44;
  for (let x = 4; x <= 27; x++) {
    const u = (x - 15.5) / 12;
    const sag = Math.round(2 * (1 - u * u));
    for (let k = 0; k < 4; k++) {
      const tw = (x + k * 2) % 5;
      g.set(x, ry + sag + k, k === 0 ? STRAW[3] : tw < 2 ? STRAW[1] : k === 3 ? STRAW[0] : STRAW[2]);
    }
  }
  g.rect(3, ry + 1, 3, 5, STRAW[1]); g.set(3, ry + 1, STRAW[3]); g.set(4, ry + 6, STRAW[0]);
  // Zigzag paper streamers hanging from the rope, and straw tassels between them.
  for (const sx of [9, 21]) {
    const sy = ry + 4 + Math.round(2 * (1 - ((sx - 15.5) / 12) ** 2));
    const steps = [[0, 0], [1, 0], [1, 1], [1, 2], [0, 2], [-1, 2], [-1, 3], [-1, 4], [0, 4], [1, 4], [1, 5], [1, 6], [0, 6], [-1, 6], [-1, 7], [-1, 8]];
    for (const [dx, dy] of steps) { g.set(sx + dx, sy + dy, dy % 4 < 2 ? PAPER[2] : PAPER[1]); }
    g.set(sx + 2, sy + 1, PAPER[0]); g.set(sx - 2, sy + 5, PAPER[0]);
  }
  for (const tx of [13, 15, 17]) {
    const ty = ry + 5 + Math.round(2 * (1 - ((tx - 15.5) / 12) ** 2));
    for (let k = 0; k < 4 + (tx & 2); k++) g.set(tx, ty + k, k === 0 ? STRAW[2] : STRAW[1]);
  }
  // Old paper slips pinned to the bark, gone the colour of tea.
  for (const [x, y] of top ? [[8, 40], [22, 46]] : [[8, h - 24], [22, h - 30]]) { g.rect(x, y, 3, 5, PAPER[0]); g.rect(x, y, 3, 1, PAPER[1]); g.set(x + 1, y + 2, BROWN[0]); }
  if (top) {
    // The roof's great beam across its top, a bracket block on the pillar under it.
    g.rect(0, 0, 32, 5, WOOD[1]); g.rect(0, 0, 32, 1, WOOD[3]); g.rect(0, 4, 32, 1, WOOD[0]);
    for (let x = 1; x < 32; x += 6) g.set(x, 2, WOOD[2]);
    g.rect(4, 5, 24, 2, VERM[1]); g.rect(4, 5, 24, 1, VERM[3]);
    g.rect(7, 7, 18, 2, WOOD[2]); g.rect(7, 7, 18, 1, WOOD[3]);
  }
  g.outline(OUT);
  return g.rows();
}
// The old offerings: a low red-lacquered table (its top seen from above, legs curling), a bronze candle stand at each
// end with a burnt-down candle (wax run down it, never lit now), a bronze incense bowl full of grey ash with three
// burnt-out sticks, a stack of rice cakes on a stand, a white flask, a sprig of evergreen with blossom in a vase.
function offerings() {
  const g = new Grid(32, 20);
  // The table: top, its lacquered front edge, legs.
  g.rect(2, 10, 28, 3, WOOD[3]); g.rect(2, 10, 28, 1, WOOD[4]);
  for (let x = 3; x < 29; x += 5) g.set(x, 11, WOOD[2]);
  g.rect(1, 13, 30, 2, VERM[2]); g.rect(1, 13, 30, 1, VERM[3]); g.rect(1, 14, 30, 1, VERM[1]);
  for (const x of [3, 27]) { g.rect(x, 15, 2, 4, VERM[1]); g.set(x - 1, 18, VERM[1]); g.set(x + 2, 18, VERM[1]); g.set(x, 15, VERM[3]); }
  // Candle stands at each end.
  for (const x of [4, 27]) {
    g.rect(x - 1, 9, 3, 1, BRONZE[1]); g.rect(x, 5, 1, 4, BRONZE[2]); g.rect(x - 1, 5, 3, 1, BRONZE[3]);
    g.rect(x, 1, 1, 4, PAPER[2]); g.set(x, 0, DARK[1]); g.set(x + 1, 3, PAPER[1]); g.set(x - 1, 4, PAPER[1]);
  }
  // The incense bowl: bronze, ash, three burnt sticks.
  g.oval(11, 8, 3, 2, BRONZE[2]); g.rect(8, 7, 7, 1, BRONZE[4]); g.rect(9, 7, 5, 1, '#8a867e');
  g.rect(9, 9, 5, 1, BRONZE[1]);
  for (const [x, l] of [[10, 4], [11, 5], [12, 3]]) { g.rect(x, 7 - l, 1, l, BROWN[0]); g.set(x, 7 - l, '#6a6660'); }
  // Rice cakes on a little stand.
  g.rect(16, 8, 5, 2, WOOD[2]); g.oval(18, 7, 2, 1, PAPER[1]); g.oval(18, 5, 2, 1, PAPER[2]); g.set(18, 4, PETAL[1]);
  // A white flask.
  g.rect(21, 5, 3, 5, PAPER[1]); g.rect(22, 3, 1, 2, PAPER[1]); g.set(21, 5, PAPER[2]); g.set(23, 7, PAPER[0]);
  // The vase with its sprig: dark leaves, a little blossom.
  g.rect(25, 7, 1, 3, BRONZE[2]);
  g.set(24, 6, FERN[1]); g.set(26, 5, FERN[2]); g.set(25, 4, FERN[1]); g.set(24, 3, FERN[2]); g.set(26, 2, PETAL[1]); g.set(25, 1, PETAL[0]);
  // Dust and a fallen petal on the table.
  g.set(7, 10, '#9a8a74'); g.set(15, 11, PETAL[1]);
  g.outline(OUT);
  return g.rows();
}
function offeringBowl() {
  const g = new Grid(14, 10);
  // A low lacquer stand, on it a white bowl of water gone still, a petal floating.
  g.rect(3, 7, 8, 2, VERM[1]); g.rect(3, 7, 8, 1, VERM[3]); g.rect(4, 9, 1, 1, VERM[0]); g.rect(9, 9, 1, 1, VERM[0]);
  g.oval(7, 5, 5, 2, PAPER[1]); g.rect(3, 6, 9, 1, PAPER[0]);
  g.oval(7, 4, 4, 1, '#5c8a94'); g.set(5, 4, '#8cbcc4');
  g.set(8, 4, PETAL[1]); g.set(9, 4, PETAL[2]);
  g.outline(OUT);
  return g.rows();
}
// A steep wooden stair from the floor up the back wall into the hatch of the floor above: two heavy stringers, the
// treads lit on their front edges, a hand rail on posts each side, the dark hatch at the top with its lit frame.
function stair(broken) {
  const g = new Grid(32, 52);
  // The hatch above.
  g.rect(5, 0, 22, 10, DARK[0]);
  g.rect(6, 1, 20, 4, DARK[1]);
  g.rect(4, 0, 24, 1, WOOD[2]); g.rect(4, 9, 24, 1, WOOD[4]); g.rect(4, 0, 1, 10, WOOD[2]); g.rect(27, 0, 1, 10, WOOD[1]);
  for (let y = 10; y < 52; y++) {
    const t = (y - 10) / 41;
    const l = Math.round(8 - t * 3);
    const r = Math.round(23 + t * 3);
    // Risers in shadow, then a tread every 5 rows: a lit nose, its top, a dark line under it.
    const s = (y - 10) % 5;
    const c = s === 0 ? WOOD[4] : s === 1 ? WOOD[3] : s === 2 ? WOOD[2] : DARK[1 + (s & 1)];
    g.rect(l + 2, y, r - l - 3, 1, c);
    if (s === 0) { g.set(l + 2, y, WOOD[3]); g.set(r - 2, y, WOOD[2]); }
    // The stringers.
    g.set(l, y, WOOD[1]); g.set(l + 1, y, WOOD[3]);
    g.set(r, y, WOOD[0]); g.set(r - 1, y, WOOD[2]);
    // The hand rails, a little outside, on posts.
    g.set(l - 2, y, y > 12 ? VERM[2] : null); g.set(r + 2, y, y > 12 ? VERM[1] : null);
    if (y % 12 === 4) { g.set(l - 1, y, VERM[1]); g.set(r + 1, y, VERM[0]); }
  }
  // The newel posts at the foot, with caps.
  for (const [x, c] of [[2, VERM[2]], [28, VERM[1]]]) { g.rect(x, 38, 2, 14, c); g.rect(x - 1, 37, 4, 2, P_OCHRE[1]); g.set(x - 1, 37, P_OCHRE[2]); }
  if (broken) {
    // Its upper half gone: the stringers and rails snapped and splintered, the dark between, broken treads lying at
    // the foot.
    g.rect(0, 0, 32, 30, null);
    g.rect(5, 0, 22, 10, DARK[0]); g.rect(6, 1, 20, 4, DARK[1]);
    g.rect(4, 0, 24, 1, WOOD[2]); g.rect(4, 9, 24, 1, WOOD[4]);
    for (const [x, y] of [[6, 30], [7, 29], [8, 31], [22, 31], [23, 29], [24, 30], [4, 32], [27, 31]]) g.set(x, y, WOOD[3]);
    g.set(7, 28, WOOD[4]); g.set(23, 28, WOOD[4]);
    // Two snapped stubs hanging from the floor above.
    g.rect(8, 10, 2, 5, WOOD[2]); g.set(9, 15, WOOD[4]); g.set(8, 15, WOOD[3]); g.rect(22, 10, 2, 3, WOOD[1]); g.set(23, 13, WOOD[3]);
    // Broken treads at the foot.
    g.rect(0, 47, 10, 2, WOOD[3]); g.rect(0, 47, 10, 1, WOOD[4]);
    g.line(23, 50, 31, 46, WOOD[3]); g.line(24, 50, 31, 47, WOOD[1]);
  }
  g.outline(OUT);
  return g.rows();
}
// The stair going down, seen from above: a dark well with the treads falling away into it (each dimmer), the floor's
// cut edge lit, a red rail round three sides on posts with bronze caps.
function stairDown() {
  const g = new Grid(32, 26);
  g.rect(3, 3, 26, 22, DARK[0]);
  for (let k = 0; k < 4; k++) {
    const y = 6 + k * 5;
    const tone = Math.max(0, 3 - k);
    g.rect(5, y, 22, 3, WOOD[tone]); g.rect(5, y, 22, 1, WOOD[Math.min(4, tone + 1)]);
    g.rect(5, y + 3, 22, 2, DARK[k < 2 ? 2 : 1]);
  }
  g.rect(4, 3, 1, 22, WOOD[1]); g.rect(27, 3, 1, 22, WOOD[0]);
  // The rails, their posts and caps.
  g.rect(1, 1, 30, 2, VERM[2]); g.rect(1, 1, 30, 1, VERM[3]);
  g.rect(1, 1, 2, 24, VERM[2]); g.rect(1, 1, 1, 24, VERM[3]);
  g.rect(29, 1, 2, 24, VERM[1]); g.rect(30, 1, 1, 24, VERM[0]);
  for (const [x, y] of [[1, 0], [29, 0], [1, 23], [29, 23]]) { g.rect(x, y, 2, 2, BRONZE[2]); g.set(x, y, BRONZE[4]); }
  g.outline(OUT);
  return g.rows();
}
function petalDrift() {
  const g = new Grid(16, 8);
  // A little drift of petals blown in: thicker in the middle, a few loose ones.
  for (let i = 0; i < 22; i++) {
    const a = roll(960 + i) * Math.PI * 2;
    const r = Math.pow(roll(961 + i), 1.5);
    const x = Math.round(8 + Math.cos(a) * r * 7);
    const y = Math.round(4 + Math.sin(a) * r * 3);
    g.set(x, y, PETAL[i % 4]);
    if (i % 3 === 0) g.set(x + 1, y, PETAL[2]);
  }
  return g.rows();
}
function dust() {
  // Grey dust lying in a soft heap where nobody sweeps, a few motes and a cobweb thread of fluff.
  const g = new Grid(16, 10);
  for (let i = 0; i < 26; i++) {
    const a = roll(965 + i) * Math.PI * 2;
    const r = Math.pow(roll(966 + i), 0.8);
    g.set(Math.round(8 + Math.cos(a) * r * 7), Math.round(5 + Math.sin(a) * r * 4), r < 0.5 ? '#8a7a66' : i % 3 ? '#7a6c5a' : '#9a8a74');
  }
  g.line(3, 7, 7, 6, '#a89a84');
  return g.rows();
}
function sandals() {
  // A pair of straw sandals left side by side: woven soles, red thongs.
  const g = new Grid(14, 8);
  for (const x of [1, 7]) {
    g.oval(x + 3, 4, 3, 3, STRAW[1]);
    g.oval(x + 3, 4, 2, 2, STRAW[2]);
    for (let y = 2; y < 7; y += 2) g.rect(x + 1, y, 5, 1, STRAW[1]);
    g.set(x + 3, 1, STRAW[3]);
    g.line(x + 3, 2, x + 1, 4, RED[1]); g.line(x + 3, 2, x + 5, 4, RED[1]); g.set(x + 3, 2, RED[2]);
  }
  g.outline(OUT);
  return g.rows();
}

// --- Shutters (top-hung lattice shutters, propped open) ---
// (draft, 9 Dec 2026) Redrawn: a heavy frame in the wall (lit on its top and left, grain along it), the shut panel a
// close lattice of lit bars over dark boards, iron hinge straps at its top and a hasp and ring at its foot; open, the
// panel is hung up and propped on its stick, the wall's thickness shows round the opening, the day outside (sky, a
// cedar's sprays, a bough of blossom), and warm light on the sill. The same sizes and frames as before.
// Outside, through an open one: pale sky going warm low down, a cedar's dark sprays, a bough of blossom.
function view(g, x0, y0, w, h, seed) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) g.set(x, y, SKY[Math.min(2, Math.floor(((y - y0) / h) * 3))]);
  // Far ridge, then the cedar's sprays across the bottom.
  for (let x = x0; x < x0 + w; x++) {
    const ridge = Math.round(h * 0.55 + Math.sin((x + seed) * 0.5) * 1.5);
    for (let y = y0 + ridge; y < y0 + h; y++) g.set(x, y, '#9cb8c4');
    const ch = Math.floor(roll(seed + x) * 4) + 3;
    for (let y = y0 + h - ch; y < y0 + h; y++) g.set(x, y, NEEDLE[2 + ((x + y) & 1)]);
    g.set(x, y0 + h - ch, NEEDLE[4]);
  }
  // A bough of blossom across the top corner.
  for (let i = 0; i < Math.max(4, w / 2.5); i++) {
    const x = x0 + Math.floor(roll(seed + 40 + i) * w * 0.7);
    const y = y0 + Math.floor(roll(seed + 50 + i) * (h / 3));
    g.set(x, y, CROWN[1 + (i % 3)]);
    if (i & 1) g.set(x + 1, y, CROWN[0]);
  }
  g.line(x0, y0 + 2, x0 + Math.floor(w * 0.6), y0, BARK[1]);
}
// Petals blowing through: `dir` the way they move (screen), frame `f` of 4.
function petalsBlowing(g, x0, y0, w, h, dir, f, seed) {
  const [vx, vy] = dir;
  for (let i = 0; i < 6; i++) {
    const p = (roll(seed + i) + f / 4) % 1;
    const sx = x0 + roll(seed + 10 + i) * w;
    const sy = y0 + roll(seed + 20 + i) * h;
    const x = Math.round(vx ? (vx > 0 ? x0 + p * w : x0 + (1 - p) * w) : sx);
    const y = Math.round(vy ? (vy > 0 ? y0 + p * h : y0 + (1 - p) * h) : sy);
    g.set(x, y, PETAL[i % 4]);
    if (i % 2) g.set(x + (vx || 1), y + (vy || 0), PETAL[2]);
  }
}
// A frame: lit on its top and left, shaded on its right and foot, grain along it.
function shFrame(g, x, y, w, h, t = 2) {
  g.rect(x, y, w, h, WOOD[2]);
  for (let i = x; i < x + w; i++) if (roll(1700 + i * 3) < 0.25) g.set(i, y + 1, WOOD[1]);
  g.rect(x, y, w, 1, WOOD[4]); g.rect(x, y, 1, h, WOOD[3]);
  g.rect(x + w - 1, y, 1, h, WOOD[0]); g.rect(x, y + h - 1, w, 1, WOOD[1]);
  g.rect(x + t, y + t, w - 2 * t, h - 2 * t, DARK[1]);
  // The opening's shadowed reveal (the wall's thickness).
  g.rect(x + t, y + t, w - 2 * t, 1, DARK[0]); g.rect(x + t, y + t, 1, h - 2 * t, DARK[0]);
}
// The lattice panel: lit bars over dark boards.
function shLattice(g, x, y, w, h, across = true) {
  g.rect(x, y, w, h, WOOD[1]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = i % 3 === 0;
    const b = j % 3 === 0;
    if (a || b) g.set(x + i, y + j, a && b ? WOOD[4] : across ? (b ? WOOD[3] : WOOD[2]) : (a ? WOOD[3] : WOOD[2]));
    else if (i % 3 === 2 || j % 3 === 2) g.set(x + i, y + j, DARK[2]);
  }
}
function shutterN(open, f = -1, dir = 1) {
  const g = new Grid(32, 24);
  shFrame(g, 2, 2, 28, 20, 2);
  if (!open) {
    shLattice(g, 4, 4, 24, 16);
    // Hinge straps at the top, the hasp and its ring at the foot.
    for (const x of [8, 22]) { g.rect(x, 4, 2, 4, IRON[1]); g.set(x, 4, IRON[2]); g.set(x + 1, 6, IRON[0]); }
    g.rect(14, 16, 4, 2, IRON[1]); g.rect(14, 16, 4, 1, IRON[2]); g.set(15, 18, IRON[2]); g.set(16, 19, IRON[1]); g.set(14, 19, IRON[1]);
  } else {
    view(g, 4, 4, 24, 16, 1000);
    g.rect(4, 4, 24, 1, DARK[0]); g.rect(4, 4, 1, 16, DARK[1]);
    // The panel hung from its top, propped out: its underside, lattice foreshortened, and the stick.
    g.rect(2, 0, 28, 5, WOOD[2]);
    for (let x = 3; x < 30; x += 3) g.rect(x, 0, 1, 4, WOOD[3]);
    g.rect(2, 0, 28, 1, WOOD[4]); g.rect(2, 4, 28, 1, WOOD[0]);
    g.line(7, 5, 5, 19, WOOD[3]); g.line(8, 5, 6, 19, WOOD[1]);
    // Warm light on the sill.
    g.rect(4, 19, 24, 1, '#f2ead6'); g.rect(5, 18, 22, 1, '#e8d4a8');
    if (f >= 0) petalsBlowing(g, 5, 5, 22, 17, [0, dir], f, 1010 + dir);
  }
  g.rect(1, 20, 30, 3, WOOD[3]); g.rect(1, 20, 30, 1, WOOD[4]); g.rect(1, 22, 30, 1, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}
// On a side wall (seen edge on): the slot at the wall's inner edge. `side` 'w' (slot at the right) or 'e'.
function shutterSide(side, open, f = -1, inward = true) {
  const g = new Grid(16, 32);
  const sx = side === 'w' ? 10 : 0;
  const inner = side === 'w' ? sx + 5 : sx;
  g.rect(sx, 2, 6, 28, WOOD[2]); g.rect(sx, 2, 6, 1, WOOD[4]); g.rect(sx, 29, 6, 1, WOOD[0]);
  g.rect(inner, 2, 1, 28, side === 'w' ? WOOD[4] : WOOD[3]);
  if (!open) {
    // The shut panel edge on: lattice bars catching the light, a hasp on the room side.
    for (let y = 4; y < 28; y++) g.rect(sx + 1, y, 4, 1, y % 3 === 0 ? WOOD[3] : y % 3 === 1 ? WOOD[1] : DARK[2]);
    g.rect(side === 'w' ? sx + 4 : sx + 1, 4, 1, 24, WOOD[3]);
    g.rect(inner, 15, 1, 3, IRON[1]); g.set(inner, 15, IRON[2]);
  } else {
    // A bright slot of daylight, its glow on the wall's edge, the panel swung out flat beyond.
    for (let y = 4; y < 28; y++) g.rect(sx + 1, y, 4, 1, SKY[y < 10 ? 2 : y % 3 === 0 ? 1 : 2]);
    g.rect(sx + 1, 21, 4, 7, NEEDLE[3]); g.rect(sx + 1, 21, 4, 1, NEEDLE[5]);
    g.set(sx + 2, 6, CROWN[2]); g.set(sx + 3, 8, CROWN[1]);
    g.rect(inner, 4, 1, 24, '#f2ead6');
    g.rect(side === 'w' ? sx - 3 : sx + 6, 2, 3, 7, WOOD[2]); g.rect(side === 'w' ? sx - 3 : sx + 8, 2, 1, 7, WOOD[3]);
    if (f >= 0) {
      const toward = (side === 'w') === inward ? 1 : -1;
      petalsBlowing(g, 0, 4, 16, 24, [toward, 0], f, 1020 + (side === 'w' ? 1 : 2) + (inward ? 4 : 0));
    }
  }
  g.outline(OUT);
  return g.rows();
}
// On the front (bottom) wall: the slot at the wall's top edge (the room's side), seen from above.
function shutterS(open, f = -1, inward = true) {
  const g = new Grid(32, 16);
  g.rect(2, 0, 28, 6, WOOD[2]); g.rect(2, 0, 28, 1, WOOD[4]); g.rect(2, 5, 28, 1, WOOD[0]); g.rect(2, 0, 1, 6, WOOD[3]);
  if (!open) {
    for (let x = 4; x < 28; x++) g.rect(x, 1, 1, 4, x % 3 === 0 ? WOOD[3] : x % 3 === 1 ? WOOD[1] : DARK[2]);
    g.rect(4, 1, 24, 1, WOOD[4]);
    g.rect(15, 2, 2, 2, IRON[1]); g.set(15, 2, IRON[2]);
  } else {
    for (let x = 4; x < 28; x++) g.rect(x, 1, 1, 4, SKY[x % 3 === 0 ? 1 : 2]);
    for (let x = 4; x < 28; x += 5) g.set(x, 4, NEEDLE[3]);
    g.rect(4, 0, 24, 1, '#f2ead6');
    g.rect(2, 6, 28, 3, WOOD[2]); g.rect(2, 6, 28, 1, WOOD[3]); g.rect(2, 8, 28, 1, WOOD[0]);
    if (f >= 0) petalsBlowing(g, 4, 0, 24, 16, [0, inward ? -1 : 1], f, 1030 + (inward ? 1 : 2));
  }
  g.outline(OUT);
  return g.rows();
}

// One tile wide, for templeWoods.js's shutters (one wall tile each): the north wall's (standing on the wall's
// lower row, like the two-tile one) and the south wall's (seen from above, the slot on its top edge).
function shutterNorthOne(open, f = -1, dir = 1) {
  const g = new Grid(16, 24);
  shFrame(g, 1, 2, 14, 20, 1);
  if (!open) {
    shLattice(g, 2, 3, 12, 17);
    g.rect(4, 3, 2, 3, IRON[1]); g.set(4, 3, IRON[2]); g.rect(10, 3, 2, 3, IRON[1]); g.set(10, 3, IRON[2]);
    g.rect(7, 16, 2, 2, IRON[1]); g.set(7, 16, IRON[2]); g.set(7, 18, IRON[2]);
  } else {
    view(g, 2, 4, 12, 16, 1040);
    g.rect(2, 4, 1, 16, DARK[1]);
    g.rect(1, 0, 14, 5, WOOD[2]);
    for (let x = 2; x < 15; x += 3) g.rect(x, 0, 1, 4, WOOD[3]);
    g.rect(1, 0, 14, 1, WOOD[4]); g.rect(1, 4, 14, 1, WOOD[0]);
    g.line(4, 5, 3, 19, WOOD[3]);
    g.rect(2, 19, 12, 1, '#f2ead6'); g.rect(3, 18, 10, 1, '#e8d4a8');
    if (f >= 0) petalsBlowing(g, 3, 5, 10, 17, [0, dir], f, 1050 + dir);
  }
  g.rect(0, 20, 16, 3, WOOD[3]); g.rect(0, 20, 16, 1, WOOD[4]); g.rect(0, 22, 16, 1, WOOD[1]);
  g.outline(OUT);
  return g.rows();
}
function shutterSouthOne(open, f = -1, inward = true) {
  const g = new Grid(16, 16);
  g.rect(1, 0, 14, 6, WOOD[2]); g.rect(1, 0, 14, 1, WOOD[4]); g.rect(1, 5, 14, 1, WOOD[0]); g.rect(1, 0, 1, 6, WOOD[3]);
  if (!open) {
    for (let x = 2; x < 14; x++) g.rect(x, 1, 1, 4, x % 3 === 0 ? WOOD[3] : x % 3 === 1 ? WOOD[1] : DARK[2]);
    g.rect(2, 1, 12, 1, WOOD[4]);
    g.rect(7, 2, 2, 2, IRON[1]); g.set(7, 2, IRON[2]);
  } else {
    for (let x = 2; x < 14; x++) g.rect(x, 1, 1, 4, SKY[x % 3 === 0 ? 1 : 2]);
    for (let x = 3; x < 14; x += 4) g.set(x, 4, NEEDLE[3]);
    g.rect(2, 0, 12, 1, '#f2ead6');
    g.rect(1, 6, 14, 3, WOOD[2]); g.rect(1, 6, 14, 1, WOOD[3]); g.rect(1, 8, 14, 1, WOOD[0]);
    if (f >= 0) petalsBlowing(g, 2, 0, 12, 16, [0, inward ? -1 : 1], f, 1060 + (inward ? 1 : 2));
  }
  g.outline(OUT);
  return g.rows();
}

// --- The bell house from inside its yard, as a tall wall face (templeWoods.js's bell rope: Bramble climbs the
// ropes hanging on it): the tile `h` in a temple room is the face (the roof's front on top, old boards below);
// these go on it. ---
// A tie beam across the face, one tile of it (lay a row of them; `_l` / `_r` are its ends, cut and pegged).
function wallBeam(end = '') {
  const g = new Grid(16, 16);
  g.rect(0, 6, 16, 6, WOOD[2]); g.rect(0, 6, 16, 1, WOOD[4]); g.rect(0, 11, 16, 1, WOOD[0]);
  for (let x = 2; x < 16; x += 5) g.set(x, 8 + (x % 3), WOOD[1]);
  g.rect(0, 12, 16, 1, DARK[1]);
  if (end === 'l') { g.rect(0, 5, 3, 8, WOOD[3]); g.set(1, 8, IRON[2]); }
  if (end === 'r') { g.rect(13, 5, 3, 8, WOOD[3]); g.set(14, 8, IRON[2]); }
  for (let x = 0; x < 16; x += 4) if (roll(1600 + x) < 0.4) g.set(x + 1, 6, ICE[3]);
  return g.rows();
}
// The hatch in the roof seen from under it: a square of dark boards in a frame (shut), or open on the sky.
function wallHatch(open) {
  const g = new Grid(16, 16);
  g.rect(1, 2, 14, 12, WOOD[1]);
  if (!open) {
    g.rect(2, 3, 12, 10, OLDWOOD[1]);
    for (let y = 3; y < 13; y += 3) g.rect(2, y, 12, 1, OLDWOOD[0]);
    g.set(7, 8, IRON[2]);
    g.rect(2, 12, 12, 1, ICE[1]);
  } else {
    for (let y = 3; y < 13; y++) g.rect(2, y, 12, 1, SKY[Math.min(2, Math.floor((y - 3) / 4))]);
    g.rect(2, 3, 12, 2, OLDWOOD[2]);
    g.set(5, 9, CROWN[2]); g.set(10, 7, CROWN[1]);
  }
  g.outline(OUT);
  return g.rows();
}
// The striker on its own (3 tiles wide), for the face: iced into the beams; dropping and swinging on its ropes.
function striker({ state = 'iced', swing = 0, crack = 0 } = {}) {
  const g = new Grid(48, 32);
  const logAt = (x0, y0, slope) => {
    for (let i = 0; i < 36; i++) {
      const x = x0 + i;
      const y = y0 + Math.round(i * slope);
      g.rect(x, y, 1, 7, BARK[3]); g.set(x, y, BARK[5]); g.set(x, y + 1, BARK[4]); g.set(x, y + 5, BARK[2]); g.set(x, y + 6, BARK[1]);
      if (roll(1610 + i) < 0.3) g.set(x, y + 3, BARK[2]);
    }
    g.oval(x0 + 36, y0 + Math.round(36 * slope) + 3, 1, 3, '#c09060');
  };
  if (state === 'iced') {
    logAt(5, 3, 0.12);
    const shards = [[[3, 12], [6, 2], [13, 3], [15, 12], [9, 14]], [[15, 12], [18, 3], [25, 4], [27, 13], [20, 15]],
      [[27, 13], [30, 5], [37, 6], [39, 14], [32, 16]], [[39, 14], [41, 7], [46, 9], [45, 15]]];
    for (const pts of shards) {
      g.poly(pts, ICE[0]);
      const [a, b, c] = pts;
      g.poly([a, b, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + 2]], ICE[1]);
      g.line(b[0], b[1], c[0], c[1], ICE[3]);
      g.line(a[0], a[1], b[0], b[1], ICE[2]);
    }
    if (crack > 0) for (let k = 0; k < crack * 4; k++) { const x = 4 + Math.floor(roll(1620 + k) * 40); const y = 3 + Math.floor(roll(1621 + k) * 10); g.line(x, y, x + 2, y + 3, '#4a7a9a'); g.set(x + 1, y + 1, ICE[3]); }
    if (crack >= 3) for (let k = 0; k < 14; k++) g.set(Math.floor(roll(1630 + k) * 48), Math.floor(roll(1631 + k) * 32), ICE[2 + (k & 1)]);
    [[6, 13, 8], [12, 14, 12], [18, 15, 7], [24, 15, 13], [30, 16, 8], [36, 16, 10], [42, 16, 6]].forEach(([x, y, l]) => {
      g.line(x, y, x, Math.min(31, y + l), ICE[1]); g.set(x + 1, y, ICE[2]); g.set(x, Math.min(31, y + l), ICE[3]);
    });
  } else {
    // On its two ropes from the beam above (off the top of the picture), level, swinging by `swing`.
    const y = state === 'drop' ? 12 : 22;
    for (const rx of [14, 30]) g.line(rx, 0, rx + swing, y, ROPE[1]);
    logAt(4 + swing, y, 0);
    for (const rx of [14, 30]) g.rect(rx + swing - 1, y, 3, 1, ROPE[0]);
  }
  g.outline(OUT);
  return g.rows();
}
// The rope ladder the hatch lets down: rolled up under the hatch, and hanging down the face (7 tiles).
function ropeLadder(down) {
  const h = down ? 112 : 16;
  const g = new Grid(16, h);
  if (!down) {
    g.oval(8, 9, 6, 4, ROPE[1]); g.oval(8, 9, 4, 2, ROPE[0]); g.rect(3, 6, 10, 1, ROPE[2]);
    for (const x of [4, 8, 12]) g.set(x, 9, WOOD[3]);
  } else {
    g.line(3, 0, 3, h - 1, ROPE[1]); g.line(12, 0, 12, h - 1, ROPE[1]);
    for (let y = 3; y < h; y += 6) { g.rect(3, y, 10, 2, WOOD[3]); g.rect(3, y, 10, 1, WOOD[4]); }
    g.set(3, 0, IRON[2]); g.set(12, 0, IRON[2]);
  }
  g.outline(OUT);
  return g.rows();
}
// The great bell on its own (3 tiles wide), hanging from its hook on a short chain: green bronze, bosses, the
// worn striking seat.
function bellAlone() {
  const g = new Grid(40, 50);
  const bx = 20;
  g.rect(bx - 1, 0, 2, 8, IRON[1]); g.set(bx, 2, IRON[2]); g.set(bx, 5, IRON[2]);
  g.rect(bx - 4, 8, 8, 4, BRONZE[1]); g.rect(bx - 3, 7, 6, 1, BRONZE[3]);
  for (let y = 12; y <= 44; y++) {
    const shoulder = y < 16 ? Math.round(Math.sqrt(Math.max(0, 1 - ((16 - y) / 4) ** 2)) * 13) : 13;
    const half = y < 16 ? shoulder : Math.round(13 + ((y - 16) / 28) * 4);
    for (let x = bx - half; x <= bx + half; x++) {
      const u = (x - bx) / half;
      let k = Math.round(3.2 - u * 1.8 - (u > 0.7 ? 0.6 : 0));
      if (u < -0.55 && u > -0.75) k = 4;
      if (roll(1700 + x * 7 + y * 3) < 0.1) k -= 1;
      g.set(x, y, BRONZE[Math.max(0, Math.min(5, k))]);
    }
  }
  for (const y of [20, 31, 41]) for (let x = 0; x < 40; x++) if (g.get(x, y)) g.set(x, y, BRONZE[1]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.set(bx - 11 + c * 2 + (r & 1), 23 + r * 2, BRONZE[5]); g.set(bx + 3 + c * 2 - (r & 1), 23 + r * 2, BRONZE[4]); }
  g.oval(bx - 8, 36, 3, 3, BRONZE[2]); g.oval(bx - 8, 36, 2, 2, BRONZE[4]); g.set(bx - 8, 36, BRONZE[5]);
  g.rect(bx - 17, 43, 35, 2, BRONZE[1]); g.rect(bx - 15, 45, 31, 1, DARK[0]);
  g.outline(OUT);
  // Its shadow on the floor under it.
  g.oval(bx, 48, 14, 1, '#2a2a2a');
  return g.rows();
}

// --- The moss garden ---
function stepStone(w, h, seed) {
  const g = new Grid(w + 2, h + 2);
  g.oval(Math.floor((w + 2) / 2), Math.floor((h + 2) / 2), Math.floor(w / 2), Math.floor(h / 2), STONE[3]);
  g.oval(Math.floor((w + 2) / 2) - 1, Math.floor((h + 2) / 2) - 1, Math.floor(w / 2) - 2, Math.floor(h / 2) - 2, STONE[4]);
  for (let i = 0; i < 4; i++) g.set(Math.floor(roll(seed + i) * (w + 2)), Math.floor(roll(seed + 9 + i) * (h + 2)), g.get(Math.floor(roll(seed + i) * (w + 2)), Math.floor(roll(seed + 9 + i) * (h + 2))) ? STONE[2] : null);
  g.outline('#4a5046');
  // A rim of moss round its foot.
  for (let x = 0; x < w + 2; x++) if (roll(seed + 30 + x) < 0.5 && g.get(x, h + 1)) g.set(x, h + 1, MOSS[2]);
  mossOn(g, 0, w + 2, seed + 40, 0.55);
  for (let i = 0; i < 3; i++) { const x = 2 + Math.floor(roll(seed + 70 + i) * (w - 2)); const y = 2 + Math.floor(roll(seed + 80 + i) * (h - 2)); if (g.get(x, y)) g.set(x, y, STONE[5]); }
  return g.rows();
}
function mossHill(w, h, seed) {
  // (draft, 9 Dec 2026) A soft, lumpy mound of cushion moss, not a half-disc: its skyline wanders, the foot
  // feathers away into nothing (no flat bottom), the light falls from the top left, blades and tiny flowers
  // stand along the crown, and only its upper edge is shaded dark.
  const g = new Grid(w, h);
  const top = new Array(w).fill(0);
  for (let x = 0; x < w; x++) {
    const dx = (x - w / 2 + 0.5) / (w / 2);
    const dome = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(dx), 2.4)), 0.75);
    top[x] = h - Math.round(dome * (h - 1) * (0.86 + 0.14 * vn(x, 3, 5, seed)) + (vn(x, 9, 3, seed + 1) - 0.5) * 2.2);
  }
  for (let x = 0; x < w; x++) {
    for (let y = Math.max(0, top[x]); y < h; y++) {
      const depth = y - top[x];
      const foot = h - 1 - y;
      if (foot < 3 && roll(seed + x * 5 + y * 3) < (3 - foot) * 0.3) continue;
      const dx = (x - w / 2) / (w / 2);
      const t = 0.5 - depth * 0.05 - dx * 0.25 - (foot < 4 ? (4 - foot) * 0.06 : 0) + (vn(x, y, 3, seed + 2) - 0.5) * 0.7;
      g.set(x, y, MOSS[Math.max(0, Math.min(5, Math.round(t * 5.2)))]);
    }
  }
  for (let x = 0; x < w; x++) {
    if (top[x] > 0 && top[x] < h && g.get(x, top[x])) g.set(x, top[x] - 1, MOSS[0]);
    if (roll(seed + 90 + x) < 0.22 && top[x] > 1) { g.set(x, top[x] - 2, MOSS[4]); g.set(x, top[x] - 1, MOSS[3]); }
    if (roll(seed + 120 + x) < 0.05 && top[x] > 1) g.set(x, top[x] - 1, PETAL[Math.floor(roll(x + seed) * 3)]);
  }
  petalsOn(g, 1, w - 1, seed + 70, 5);
  return g.rows();
}
function gardenRock() {
  const g = new Grid(18, 22);
  g.poly([[3, 21], [1, 12], [5, 3], [10, 1], [15, 6], [17, 15], [15, 21]], STONE[2]);
  g.poly([[4, 18], [3, 12], [6, 5], [10, 3], [9, 12]], STONE[3]);
  g.line(6, 6, 9, 4, STONE[5]);
  g.line(11, 9, 14, 17, STONE[1]);
  g.outline(OUT);
  mossOn(g, 1, 17, 1100, 0.8);
  for (let x = 2; x < 16; x++) if (roll(1101 + x) < 0.7) g.set(x, 21, MOSS[2]);
  return g.rows();
}
function gardenSign() {
  const g = new Grid(16, 22);
  post(g, 7, 10, 22, 2, OLDWOOD);
  g.rect(1, 2, 14, 9, WOOD[3]); g.rect(1, 2, 14, 1, WOOD[4]); g.rect(1, 10, 14, 1, WOOD[1]);
  // Three short lines of brush writing (too small to read here: Z reads them).
  for (const [y, w] of [[4, 10], [6, 8], [8, 9]]) g.rect(3, y, w, 1, '#2a201a');
  g.rect(0, 0, 16, 2, ROOF[2]); g.rect(0, 0, 16, 1, ROOF[3]);
  g.outline(OUT);
  mossOn(g, 0, 16, 1110, 0.4);
  return g.rows();
}
function scrollStore() {
  const g = new Grid(48, 46);
  // Raised on stones; dark boards; a small tiled roof gone green with moss; a sliding door shut with a hasp;
  // a little barred vent up under the gable; a board by the door.
  g.rect(3, 40, 42, 6, STONE[2]); g.rect(3, 40, 42, 1, STONE[4]);
  for (const x of [5, 22, 39]) g.rect(x, 40, 5, 6, STONE[3]);
  g.rect(5, 18, 38, 22, OLDWOOD[1]);
  for (let x = 5; x < 43; x += 4) g.rect(x, 18, 1, 22, OLDWOOD[0]);
  g.rect(5, 18, 38, 3, PLASTER[1]); g.rect(5, 20, 38, 1, PLASTER[0]);
  post(g, 4, 18, 40, 3, WOOD); post(g, 41, 18, 40, 3, WOOD);
  g.rect(17, 24, 14, 16, WOOD[2]); g.rect(17, 24, 14, 1, WOOD[4]); g.rect(24, 24, 1, 16, WOOD[1]);
  for (let y = 27; y < 40; y += 4) g.rect(17, y, 14, 1, WOOD[1]);
  g.rect(23, 31, 3, 2, IRON[2]);
  g.rect(33, 26, 6, 8, PAPER[1]); g.rect(34, 28, 4, 1, '#2a201a'); g.rect(34, 30, 3, 1, '#2a201a');
  g.poly([[0, 20], [48, 20], [40, 6], [8, 6]], ROOF[2]);
  for (let x = 2; x < 47; x += 3) g.line(x, 19, 24 + Math.round((x - 24) * 0.7), 7, ROOF[1]);
  g.rect(8, 5, 32, 2, ROOF[4]);
  g.rect(0, 19, 48, 1, ROOF[0]);
  g.rect(20, 8, 8, 5, DARK[1]); for (let x = 21; x < 28; x += 2) g.rect(x, 8, 1, 5, WOOD[2]);
  g.outline(OUT);
  mossOn(g, 0, 48, 1120, 0.75);
  petalsOn(g, 1, 47, 1121, 4);
  return g.rows();
}

// --- The bell house ---
// `striker`: 'iced' (jammed up in the roof beams in ice), 'drop' (falling, `drop` 0..1), or 'hang' (on its
// ropes, swung by `swing` px: + toward the bell, never touching it). `crack` 0..3: cracks in the ice, then
// shards flying. `chips`: bits of ice on the floor. `drip`: which icicle drips (frame of the iced loop).
// (draft, 12 Dec 2026) `sway`: the bell itself swinging on its hanger after a strike (a lean, + its mouth to the right:
// each row of it moves over by its depth below the hanger times this), with a glint running over its shoulder as it
// moves. `hang`: how low the log hangs on its ropes (34 in the woods; 38 at evening, so its back end sits lower
// for the pull rope tied to it).
function bellHouse({ striker = 'iced', swing = 0, drop = 0, crack = 0, chips = false, drip = -1, sway = 0, hang = 34, arc = false } = {}) {
  const g = new Grid(112, 60);
  // Through the open house, the woods behind: the gloom, far trunks, a little blossom.
  for (let y = 7; y < 52; y++) for (let x = 0; x < 112; x++) g.set(x, y, y > 44 ? '#22302a' : roll(1190 + x * 3 + (y >> 2)) < 0.5 ? '#16241c' : '#1a2b20');
  for (const tx of [14, 33, 47, 70, 92]) for (let y = 7; y < 52; y++) { g.set(tx, y, '#3a2a22'); g.set(tx + 1, y, '#46322a'); g.set(tx + 2, y, '#2e221c'); }
  for (let k = 0; k < 10; k++) g.set(Math.floor(roll(1195 + k) * 112), 8 + Math.floor(roll(1196 + k) * 10), CROWN[1]);
  // The stone floor and its step.
  g.rect(2, 51, 108, 9, STONE[2]); g.rect(2, 51, 108, 1, STONE[4]); g.rect(2, 55, 108, 1, STONE[1]);
  for (let x = 6; x < 108; x += 14) g.rect(x, 52, 1, 3, STONE[1]);
  // The dark under the roof, the rafters' ends, the back posts in shade.
  g.rect(0, 0, 112, 7, DARK[1]);
  for (let x = 2; x < 112; x += 6) { g.rect(x, 0, 3, 5, WOOD[1]); g.set(x, 0, WOOD[2]); }
  for (const x of [24, 85]) { g.rect(x, 7, 3, 45, OLDWOOD[0]); g.rect(x, 7, 1, 45, OLDWOOD[1]); }
  // The tie beam across, and the two front posts, thick and old, on their stones.
  g.rect(0, 7, 112, 6, WOOD[2]); g.rect(0, 7, 112, 1, WOOD[4]); g.rect(0, 12, 112, 1, WOOD[0]);
  for (let x = 3; x < 110; x += 9) g.set(x, 9, WOOD[1]);
  for (const x of [4, 101]) { g.rect(x, 7, 7, 45, WOOD[2]); g.rect(x, 7, 2, 45, WOOD[3]); g.rect(x + 6, 7, 1, 45, WOOD[1]); g.rect(x - 1, 49, 9, 3, STONE[3]); g.rect(x - 1, 49, 9, 1, STONE[5]); }
  // The bell: green bronze, its hanging loop on the beam, the rounded shoulder, bands, the raised bosses, the
  // striking seat, the dark of its mouth at the lip.
  const bx = 56;
  // Painted on a sheet of its own, then laid in leaning by `sway` from the hanger (its loop stays put on the beam).
  const house = g;
  {
  const g = new Grid(112, 60);
  g.rect(bx - 3, 12, 6, 3, BRONZE[1]); g.rect(bx - 2, 11, 4, 1, BRONZE[3]);
  for (let y = 15; y <= 46; y++) {
    const t = (y - 15) / 31;
    const shoulder = y < 19 ? Math.round(Math.sqrt(Math.max(0, 1 - ((19 - y) / 4) ** 2)) * 12) : 12;
    const half = y < 19 ? shoulder : Math.round(12 + t * 3);
    for (let x = bx - half; x <= bx + half; x++) {
      const u = (x - bx) / half;
      let k = Math.round(3.2 - u * 1.8 - (u > 0.7 ? 0.6 : 0));
      if (u < -0.55 && u > -0.75) k = 4;
      if (roll(1200 + x * 7 + y * 3) < 0.1) k -= 1; // the patina's streaks
      g.set(x, y, BRONZE[Math.max(0, Math.min(5, k))]);
    }
  }
  for (const y of [22, 33, 43]) { for (let x = bx - 15; x <= bx + 15; x++) if (g.get(x, y)) g.set(x, y, BRONZE[1]); }
  for (const y of [23, 34]) { for (let x = bx - 15; x <= bx + 15; x++) if (g.get(x, y) && (x - bx) < 6) g.set(x, y, BRONZE[4]); }
  // Bosses: rows of little knobs in the upper panels.
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.set(bx - 10 + c * 2 + (r & 1), 25 + r * 2, BRONZE[5]); g.set(bx + 3 + c * 2 - (r & 1), 25 + r * 2, BRONZE[4]); }
  // The striking seat: a raised lotus disc low on its side, worn smooth by a long time of being struck.
  const seatY = Math.min(41, hang + 4);
  g.oval(bx - 7, seatY, 3, 3, BRONZE[2]); g.oval(bx - 7, seatY, 2, 2, BRONZE[4]); g.set(bx - 7, seatY, BRONZE[5]);
  g.rect(bx - 15, 45, 31, 2, BRONZE[1]); g.rect(bx - 13, 47, 27, 1, DARK[0]);
  // Swinging: the light slides over the bronze (a bright run on the lit shoulder and down the band, moving the
  // way it leans), and a faint shimmer at the lip while it still rings.
  if (Math.abs(sway) > 0.004) {
    const gx = bx - 9 + Math.round(sway * 60);
    for (const [dx, dy] of [[0, 17], [1, 17], [-1, 18], [0, 18], [0, 23], [1, 23], [-1, 24], [0, 30], [0, 35]]) if (g.get(gx + dx, dy)) g.set(gx + dx, dy, dy < 20 ? '#e6fff2' : BRONZE[5]);
    if (Math.abs(sway) > 0.03) for (const x of [bx - 12, bx - 5, bx + 4, bx + 10]) if (roll(1290 + x + Math.round(sway * 1000)) < 0.6) g.set(x, 46, '#d8fff0');
  }
  for (let y = 0; y < 60; y++) {
    const dx = y <= 14 ? 0 : Math.round((y - 12) * sway);
    for (let x = 0; x < 112; x++) { const c = g.get(x, y); if (c) house.set(x + dx, y, c); }
  }
  }
  // The bell rope: down from the hatch in the ceiling on the right, to a loop near the floor; ice on it in places.
  g.rect(81, 0, 8, 5, DARK[0]); g.rect(80, 0, 1, 5, WOOD[3]); g.rect(89, 0, 1, 5, WOOD[3]);
  g.line(84, 5, 84, 44, ROPE[1]);
  for (let y = 6; y < 44; y += 3) g.set(84, y, ROPE[0]);
  g.line(84, 44, 82, 47, ROPE[1]); g.line(84, 44, 86, 47, ROPE[1]); g.set(84, 48, ROPE[2]);
  for (const y of [12, 23, 33]) { g.rect(83, y, 3, 4, ICE[1]); g.set(83, y, ICE[3]); g.set(85, y + 3, ICE[0]); g.set(84, y + 4, ICE[2]); }
  // The striker: a log of cedar, a pale cut end, its two ropes from the beam.
  const logLen = 34;
  const logAt = (x0, y0, slope, len = logLen, backEnd = false) => {
    for (let i = 0; i < len; i++) {
      const x = x0 + i;
      const y = y0 + Math.round(i * slope);
      g.rect(x, y, 1, 7, BARK[3]); g.set(x, y, BARK[5]); g.set(x, y + 1, BARK[4]); g.set(x, y + 5, BARK[2]); g.set(x, y + 6, BARK[1]);
      if (roll(1205 + i) < 0.3) g.set(x, y + 3, BARK[2]);
    }
    const ex = x0 + len;
    const ey = y0 + Math.round(len * slope);
    g.oval(ex, ey + 3, 1, 3, '#c09060'); g.set(ex, ey + 3, '#a07048');
    // (draft, 12 Dec 2026) Its back end, where the pull rope is tied: rounded off, the bark darker on the end.
    if (backEnd) { g.set(x0, y0, null); g.set(x0, y0 + 6, null); g.rect(x0, y0 + 1, 1, 5, BARK[2]); g.set(x0 + 1, y0 + 1, BARK[4]); }
  };
  if (striker === 'iced') {
    // Jammed slantwise up in the beams, ice clotted round it in hard, glassy lumps, icicles off it.
    logAt(12, 1, 0.12);
    // Glassy shards of ice packed round it: hard facets, a lit edge, a blue shadow.
    const shards = [[[11, 9], [14, 0], [20, 1], [22, 9], [17, 11]], [[22, 9], [25, 2], [31, 3], [33, 10], [27, 12]],
      [[33, 10], [36, 3], [42, 4], [44, 11], [38, 13]], [[44, 11], [46, 5], [51, 7], [50, 13]]];
    for (const pts of shards) {
      g.poly(pts, ICE[0]);
      const [a, b, c] = pts;
      g.poly([a, b, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + 2]], ICE[1]);
      g.line(b[0], b[1], c[0], c[1], ICE[3]);
      g.line(a[0], a[1], b[0], b[1], ICE[2]);
    }
    if (crack > 0) for (let k = 0; k < crack * 4; k++) { const x = 13 + Math.floor(roll(1210 + k) * 36); const y = 2 + Math.floor(roll(1211 + k) * 8); g.line(x, y, x + 2, y + 3, '#4a7a9a'); g.set(x + 1, y + 1, ICE[3]); }
    const ic = [[14, 10, 7], [19, 9, 11], [24, 11, 6], [29, 10, 13], [34, 11, 8], [39, 10, 10], [44, 12, 6], [48, 11, 8]];
    ic.forEach(([x, y, l], i) => { g.line(x, y, x, y + l, ICE[1]); g.set(x + 1, y, ICE[2]); g.set(x, y + l, ICE[3]); if (i === drip) g.set(x, y + l + 3, ICE[2]); });
    // Its ropes hanging slack from the beam.
    g.line(24, 13, 23, 28, ROPE[1]); g.line(23, 28, 27, 31, ROPE[1]);
    g.line(40, 13, 41, 26, ROPE[1]); g.line(41, 26, 38, 29, ROPE[1]);
  } else {
    // Dropping, or hanging on its ropes level with the bell's waist, its nose toward the bell's seat.
    const yHang = hang;
    // (draft, 12 Dec 2026) `arc`: swinging free on its ropes it rides up in an arc, the further out the higher
    // (drawn a little steeper than its ropes would make it, so it reads as an arc at this size). Off: held on the
    // pull rope, level (the rope picture is tied to it there).
    const L = 18;
    const lift = striker === 'hang' && arc ? Math.round(L - Math.sqrt(Math.max(0, L * L - swing * swing))) : 0;
    const y = striker === 'drop' ? Math.round(3 + (yHang - 3) * drop) : yHang - lift;
    // (draft, 12 Dec 2026) A little shorter than the iced one and hung further in, so pulled right back (swing -12)
    // its back end is still inside the picture (it used to run off the left edge and look cut off there).
    const sx = 13 + swing;
    for (const rx of [20, 34]) g.line(rx, 13, rx + swing, y, ROPE[1]);
    logAt(sx, y, 0, 27, true);
    for (const rx of [20, 34]) g.rect(rx + swing - 1, y, 3, 1, ROPE[0]);
    // A few icicles left on the beam, broken short.
    for (const [x, l] of [[60, 2], [70, 3], [95, 2]]) g.line(x, 13, x, 13 + l, ICE[1]);
  }
  if (crack >= 3) for (let k = 0; k < 18; k++) g.set(8 + Math.floor(roll(1220 + k + crack * 31) * 56), 2 + Math.floor(roll(1230 + k + crack * 17) * 44), ICE[2 + (k & 1)]);
  if (chips) for (let k = 0; k < 12; k++) { const x = 10 + Math.floor(roll(1240 + k) * 44); const y = 52 + Math.floor(roll(1241 + k) * 3); g.set(x, y, ICE[2]); if (k % 3 === 0) g.set(x + 1, y, ICE[3]); }
  // Icicles along the eaves (the iced house; a few, short, once freed).
  for (let x = 3; x < 110; x += 4) {
    if (striker !== 'iced' && roll(1251 + x) < 0.7) continue;
    const l = striker === 'iced' ? 2 + Math.floor(roll(1250 + x) * 6) : 1 + Math.floor(roll(1250 + x) * 2);
    g.line(x, 0, x, l, ICE[1]); g.set(x, l, ICE[3]);
  }
  g.outline(OUT);
  // The floor: frost and a petal or two.
  for (let x = 2; x < 110; x += 3) if (roll(1260 + x) < 0.3) g.set(x, 51, ICE[3]);
  petalsOn(g, 2, 110, 1261, 9);
  // Four more pixels of the dark up under the roof on top, so the house is exactly four tiles high.
  const top = new Grid(112, 4);
  top.rect(0, 0, 112, 4, DARK[1]);
  for (let x = 2; x < 112; x += 6) top.rect(x, 1, 3, 3, WOOD[1]);
  return [...top.rows(), ...g.rows()];
}
function roofHatch(open) {
  // Set flush in the roof: a frame of old grey timber, the lid of weathered boards with an iron ring; rime on it.
  const g = new Grid(16, 16);
  g.rect(2, 3, 12, 11, OLDWOOD[0]);
  if (!open) {
    g.rect(3, 4, 10, 9, OLDWOOD[2]);
    for (let y = 4; y < 13; y += 3) g.rect(3, y, 10, 1, OLDWOOD[1]);
    g.rect(3, 4, 10, 1, OLDWOOD[3]);
    g.set(7, 8, IRON[2]); g.set(8, 8, IRON[1]); g.set(7, 9, IRON[1]);
    for (let x = 3; x < 13; x += 2) if (roll(1300 + x) < 0.6) g.set(x, 4 + (x % 3), ICE[3]);
  } else {
    g.rect(3, 4, 10, 9, DARK[0]);
    g.rect(3, 4, 10, 2, DARK[2]);
    // The lid thrown back on its hinge (its underside, lying up the roof), the bell rope's top coming through.
    g.rect(2, 0, 12, 3, OLDWOOD[1]); g.rect(2, 0, 12, 1, OLDWOOD[2]);
    g.line(8, 5, 8, 12, ROPE[1]); g.set(8, 5, ROPE[2]);
  }
  g.outline('#262a30');
  return g.rows();
}
function ridgeSpot() {
  const g = new Grid(16, 12);
  g.oval(8, 7, 7, 4, STONE[2]); g.oval(7, 6, 5, 3, STONE[3]);
  g.oval(9, 7, 2, 1, STONE[1]); g.set(8, 6, STONE[0]);
  g.rect(1, 10, 14, 2, STONE[1]);
  for (let x = 2; x < 14; x += 2) if (roll(1310 + x) < 0.5) g.set(x, 3 + (x & 1), ICE[3]);
  g.outline('#4a5046');
  return g.rows();
}
// The Twins' pierced stone ball (as in the loud one's paw at the gate), turning a quarter at a time.
function stoneBall(f = 0) {
  const g = new Grid(14, 14);
  g.oval(7, 7, 6, 6, STONE[2]);
  g.oval(6, 6, 4, 4, STONE[3]);
  g.set(5, 4, STONE[5]); g.set(4, 5, STONE[4]);
  const holes = [[4, 7], [9, 5], [8, 10], [6, 2], [11, 8], [3, 10]];
  holes.forEach(([x, y], i) => {
    const a = (f * Math.PI) / 2;
    const rx = Math.round(7 + (x - 7) * Math.cos(a) - (y - 7) * Math.sin(a) * 0.4);
    const ry = Math.round(7 + (y - 7) * Math.cos(a * 0.5) + (x - 7) * Math.sin(a) * 0.2);
    if (g.get(rx, ry)) { g.set(rx, ry, DARK[1]); if (i % 2) g.set(rx + 1, ry, STONE[0]); }
  });
  g.outline(OUT);
  return g.rows();
}

// --- The upper gate ---
function upperGate(open) {
  const g = new Grid(48, 50);
  // Two round posts on stones, a tie beam, a little tiled roof with moss; the doors swung back inside (open) or
  // shut across with iron studs.
  for (const x of [5, 38]) { g.rect(x, 18, 5, 30, WOOD[2]); g.rect(x, 18, 2, 30, WOOD[3]); g.rect(x + 4, 18, 1, 30, WOOD[1]); g.rect(x - 1, 46, 7, 4, STONE[3]); }
  g.rect(2, 16, 44, 4, WOOD[2]); g.rect(2, 16, 44, 1, WOOD[4]); g.rect(2, 19, 44, 1, WOOD[0]);
  g.rect(10, 20, 28, 2, DARK[1]);
  g.poly([[-1, 17], [49, 17], [42, 4], [6, 4]], ROOF[2]);
  for (let x = 1; x < 48; x += 3) g.line(x, 16, 24 + Math.round((x - 24) * 0.72), 5, ROOF[1]);
  g.rect(6, 3, 36, 2, ROOF[4]); g.rect(4, 2, 4, 2, ROOF[3]); g.rect(40, 2, 4, 2, ROOF[3]);
  g.rect(-1, 16, 50, 1, ROOF[0]);
  if (open) {
    // The doors folded back against the posts, seen edge on.
    g.rect(10, 22, 3, 24, WOOD[3]); g.rect(35, 22, 3, 24, WOOD[3]);
    g.rect(10, 22, 1, 24, WOOD[4]);
  } else {
    g.rect(10, 22, 28, 24, WOOD[2]);
    g.rect(23, 22, 2, 24, WOOD[0]);
    for (let y = 26; y < 46; y += 6) for (let x = 13; x < 36; x += 5) g.set(x, y, IRON[2]);
    g.rect(10, 22, 28, 1, WOOD[4]);
  }
  g.outline(OUT);
  mossOn(g, 0, 48, 1400, 0.75);
  petalsOn(g, 1, 47, 1401, 5);
  return g.rows();
}

// (draft, 12 Dec 2026) THE BELL HOUSE'S ROOF at evening (sh_3), as one piece with the house under it, 9 tiles wide
// (a tile past the house each side): a hipped roof of grey tiles curving up to turned-up corners, a heavy ridge with
// its end tiles curled up, the eave's painted fascia, rafter ends and bracket blocks along the tie beam. Stand it on
// the row in front of the house (`walkable: true, decor: true`) with `lift: 76`, centred over the house: its
// eave then comes down over the top of the house's own dark under the roof.
function bellRoof() {
  const W = 144;
  const H = 62;
  const g = new Grid(W, H);
  const cx = 72;
  const E = 46;
  const top = E - 30;
  pRoof(g, cx, E, 30, 66, 28, 54, 1500, 0.45);
  // The ridge: a heavy cap of tiles along the top, lit along its upper edge, and the ridge-end tiles (onigawara)
  // standing up and curling outward at each end.
  g.rect(cx - 31, top - 4, 63, 4, ROOF[2]);
  g.rect(cx - 31, top - 4, 63, 1, ROOF[4]);
  g.rect(cx - 31, top - 3, 63, 1, ROOF[3]);
  g.rect(cx - 31, top - 1, 63, 1, ROOF[0]);
  for (let x = cx - 29; x < cx + 30; x += 4) g.set(x, top - 2, ROOF[1]);
  for (const side of [-1, 1]) {
    const ex = cx + side * 31;
    // A ridge-end tile a little taller than the cap, its top curling outward.
    g.rect(side < 0 ? ex - 3 : ex, top - 7, 4, 7, ROOF[side < 0 ? 3 : 2]);
    g.rect(side < 0 ? ex - 3 : ex, top - 7, 4, 1, ROOF[4]);
    g.set(ex + side * 4, top - 8, ROOF[4]); g.set(ex + side * 5, top - 9, ROOF[3]); g.set(ex + side * 4, top - 7, ROOF[2]);
    g.set(side < 0 ? ex - 2 : ex + 1, top - 4, P_OCHRE[1]);
  }
  // Moss along the ridge, a petal or two.
  for (let x = cx - 30; x < cx + 30; x++) if (pNoise(x, 0, 3, 1510) > 0.72) g.set(x, top - 4, MOSS[3]);
  g.outline(OUT);
  for (const side of [-1, 1]) pWindBell(g, cx + side * 64, E - 10);
  return g.rows();
}

// (draft, 12 Dec 2026) THE TOWER GATE at the top of the temple's back steps (sh_3), where you come out of the painted
// hall: a two-storey gate in the temple's own style. Four red posts on stone feet, the steps running out through
// the middle bay, lattice in the side bays, a hanging lantern in each; the lower roof right across on its bracket
// sets; above it the upper storey with its railed gallery, its panelled doors and a gold-rimmed plaque; the upper
// roof with its turned-up corners, a wind bell at each, and the ridge with its gold ridge-ends. 5 tiles wide, 80
// high: put it on the steps' last row under it with `walkable: true, solidSides: 16` (the middle three tiles are
// the way through; the side bays are solid).
function towerGate() {
  const W = 80;
  const H = 80;
  const g = new Grid(W, H);
  const cx = 40;
  // The lower storey: the side bays (dark lattice over the woods' gloom, a board skirt), then the four posts on
  // their stones.
  for (const [a, b] of [[4, 13], [67, 76]]) {
    g.rect(a, 50, b - a, 26, DARK[1]);
    for (let x = a + 1; x < b; x += 2) g.rect(x, 52, 1, 16, WOOD[2]);
    g.rect(a, 51, b - a, 1, WOOD[1]); g.rect(a, 68, b - a, 1, WOOD[1]);
    g.rect(a, 69, b - a, 7, WOOD[2]); g.rect(a, 69, b - a, 1, WOOD[3]);
  }
  for (const x of [1, 13, 63, 75]) {
    g.rect(x, 46, 4, 31, VERM[2]); g.rect(x, 46, 1, 31, VERM[3]); g.rect(x + 3, 46, 1, 31, VERM[1]);
    for (let y = 70; y < 76; y++) if (roll(1700 + x + y * 3) < 0.4) g.set(x + 1, y, WOOD[2]);
    g.rect(x - 1, 75, 6, 5, STONE[2]); g.rect(x - 1, 75, 6, 1, STONE[4]); g.set(x + 4, 77, STONE[1]);
  }
  // (draft, 12 Dec 2026) Depth through the way: it was a front face only, the steps showing straight through as if
  // the gate were a cut-out stood on them. Now the ceiling's beams up under the roof, and the back pair of posts
  // (farther, so higher and darker) with the back lintel between them; the roof's shadow goes on over the steps
  // after the outline.
  g.rect(17, 51, 46, 2, DARK[1]); g.rect(17, 53, 46, 1, DARK[2]);
  for (let x = 18; x < 62; x += 5) g.rect(x, 51, 2, 3, WOOD[0]);
  g.rect(17, 54, 46, 2, WOOD[1]); g.rect(17, 54, 46, 1, WOOD[0]); g.rect(17, 56, 46, 1, DARK[2]);
  for (const x of [21, 56]) {
    g.rect(x, 54, 3, 13, VERM[1]); g.set(x, 54, VERM[2]); g.rect(x, 55, 1, 12, VERM[2]); g.rect(x + 2, 55, 1, 12, VERM[0]);
    g.rect(x - 1, 66, 5, 2, STONE[1]); g.rect(x - 1, 66, 5, 1, STONE[3]);
  }
  // A stone plinth along under each side bay, its lit top and its coursed front, so the gate stands on something.
  for (const [a, b, out] of [[0, 18, 0], [62, 80, 79]]) {
    g.rect(a, 75, b - a, 5, STONE[1]); g.rect(a, 75, b - a, 1, STONE[3]); g.rect(a, 76, b - a, 1, STONE[2]);
    for (let x = a + 2; x < b - 1; x += 5) { g.set(x, 76, STONE[1]); g.set(x + 2, 78, STONE[0]); }
    for (let x = a; x < b; x++) if (roll(1770 + x) < 0.3) g.set(x, 75, MOSS[2 + (x & 1)]);
    g.set(out, 79, null); g.set(out, 78, null);
  }
  // The threshold across the way through: a worn, low stone sill, darker than the steps it lies across.
  g.rect(17, 76, 46, 2, STONE[2]); g.rect(17, 76, 46, 1, STONE[3]); g.rect(17, 78, 46, 1, STONE[0]);
  for (let x = 20; x < 60; x++) if (roll(1760 + x) < 0.3) g.set(x, 77, STONE[1]);
  for (let x = 22; x < 58; x++) if (roll(1780 + x) < 0.12) g.set(x, 76, MOSS[2]);
  // The upper storey (its foot behind the lower roof), its gallery standing on that roof.
  pBody(g, cx, 21, 20, 36, 1710, { gallery: 35 });
  // The plaque on the upper storey's face: dark lacquer in a gold rim, a gold mark on it.
  g.rect(cx - 7, 23, 15, 8, GOLDRIM[0]); g.rect(cx - 6, 24, 13, 6, DARK[1]);
  g.rect(cx - 7, 23, 15, 1, GOLDRIM[2]);
  for (const [x, y] of [[0, 25], [0, 26], [-1, 27], [1, 27], [0, 28], [-3, 26], [3, 26], [-4, 27], [4, 27]]) g.set(cx + x, y, GOLDRIM[1]);
  // The roofs, top down: the upper (narrower, with the ridge), then the lower right across the gate.
  pRoof(g, cx, 15, 11, 31, 12, 21, 1720, 0.5);
  const rt = 15 - 11;
  g.rect(cx - 14, rt - 3, 29, 3, ROOF[2]); g.rect(cx - 14, rt - 3, 29, 1, ROOF[4]); g.rect(cx - 14, rt - 1, 29, 1, ROOF[0]);
  for (const side of [-1, 1]) {
    const ex = cx + side * 14;
    g.rect(side < 0 ? ex - 2 : ex, rt - 4, 3, 1, GOLDRIM[1]);
    g.set(ex + side * 2, rt - 4, GOLDRIM[2]); g.set(ex + side * 3, rt - 4, GOLDRIM[1]);
  }
  pRoof(g, cx, 45, 9, 40, 25, 38, 1730, 0.5);
  g.outline(OUT);
  // Hung after the outline: wind bells at the corners, a lantern in each side bay, lit warm.
  pWindBell(g, cx - 32, 6); pWindBell(g, cx + 32, 6);
  for (const x of [8, 71]) {
    g.set(x, 52, IRON[0]); g.set(x, 53, ROPE[0]);
    g.rect(x - 2, 54, 5, 1, WOOD[1]); g.rect(x - 2, 55, 5, 6, '#e8a050'); g.rect(x - 1, 56, 3, 4, '#ffd890');
    g.set(x, 57, '#fff4d0'); g.rect(x - 2, 61, 5, 1, WOOD[1]); g.set(x, 62, '#c04030');
  }
  mossOn(g, 0, W, 1740, 0.85);
  petalsOn(g, 0, W, 1741, 5);
  // (draft, 12 Dec 2026) The roof's shadow, laid over last (see-through): deep up under the eaves on the posts and the
  // bays, and over the steps in the way through, thinning toward the sill where the evening comes in under it.
  for (let y = 46; y < 51; y++) for (let x = 0; x < W; x++) if (g.get(x, y)) g.set(x, y, mixShade(g.get(x, y), 0.35));
  for (let y = 57; y < 76; y++) {
    const a = 0.55 * (1 - (y - 57) / 22);
    for (let x = 17; x < 63; x++) {
      const on = g.get(x, y);
      if (!on) g.set(x, y, `rgba(14, 8, 10, ${a.toFixed(2)})`);
      else if (y > 66 || x < 21 || x > 58) g.set(x, y, mixShade(on, a * 0.6));
    }
  }
  return g.rows();
}
// Darkens a solid colour toward the shadow's purple-brown by `k` (0 to 1).
function mixShade(c, k) {
  if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c;
  const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const t = [14, 8, 10];
  return '#' + v.map((n, i) => Math.round(n + (t[i] - n) * k).toString(16).padStart(2, '0')).join('');
}
const GOLDRIM = ['#8a6420', '#d0a848', '#f2d478'];

// --- Life ---
// A sparrow on the ground: 0 stands, 1 pecks, 2 hops (up), 3 looks back.
function bird(f) {
  const g = new Grid(12, 10);
  const up = f === 2 ? 2 : 0;
  const head = f === 1 ? [7, 6] : f === 3 ? [3, 3] : [7, 3];
  g.oval(5, 6 - up, 3, 2, SPARROW[1]);
  g.rect(3, 5 - up, 4, 1, SPARROW[2]);
  g.set(4, 6 - up, SPARROW[0]); g.set(6, 6 - up, SPARROW[0]);
  g.line(1, 6 - up, 0, 5 - up, SPARROW[0]);
  g.oval(head[0], head[1] - up, 2, 2, SPARROW[1]);
  g.set(head[0], head[1] - 1 - up, SPARROW[0]);
  g.set(head[0] + (f === 3 ? -1 : 1), head[1] - up, '#000000');
  g.set(head[0] + (f === 3 ? -2 : 2), head[1] + 1 - up, '#e0a040');
  g.set(head[0], head[1] + 1 - up, SPARROW[4]);
  g.oval(5, 7 - up, 2, 1, SPARROW[3]);
  if (!up) { g.set(4, 9, '#8a5a3a'); g.set(6, 9, '#8a5a3a'); }
  g.outline(OUT);
  return g.rows();
}
// A bush warbler: 0 sits, 1 sings (beak open, throat puffed), 2 flicks its tail up.
function warbler(f) {
  const g = new Grid(12, 10);
  g.oval(5, 6, 3, 2, WARBLER[1]);
  g.rect(3, 5, 4, 1, WARBLER[2]);
  g.line(1, 6, f === 2 ? 0 : 0, f === 2 ? 3 : 7, WARBLER[0]);
  g.oval(8, 4, 2, 2, WARBLER[1]);
  g.set(8, 3, WARBLER[2]); g.set(9, 4, '#000000');
  g.set(10, f === 1 ? 3 : 4, '#5a4a2a');
  if (f === 1) { g.set(10, 5, '#5a4a2a'); g.set(8, 6, WARBLER[3]); }
  g.oval(5, 7, 2, 1, WARBLER[3]);
  g.set(4, 9, '#8a6a4a'); g.set(6, 9, '#8a6a4a');
  g.outline(OUT);
  return g.rows();
}
// A red squirrel sat up on a root with a cone: 0/1 nibbling, 2 tail flicked, 3 looking round, 4 a scratch.
function squirrel(f) {
  const g = new Grid(18, 18);
  // The root it sits on.
  g.oval(9, 16, 8, 2, BARK[3]); g.oval(8, 15, 6, 1, BARK[4]); g.line(2, 17, 15, 17, BARK[1]);
  for (const x of [3, 4, 12, 13]) g.set(x, 15, MOSS[2 + (x & 1)]);
  // Tail: a big curl up its back (flicked: higher and fluffed).
  const tl = f === 2 ? -2 : 0;
  g.oval(4, 7 + tl, 3, 5, SQUIRREL[1]); g.oval(4, 5 + tl, 2, 3, SQUIRREL[2]); g.set(3, 2 + tl, SQUIRREL[3]); g.set(5, 2 + tl, SQUIRREL[3]);
  // Body sat up, pale belly, haunch.
  g.oval(9, 10, 3, 4, SQUIRREL[2]); g.oval(10, 11, 1, 2, SQUIRREL[4]); g.oval(8, 12, 2, 2, SQUIRREL[1]);
  // Head (turned when looking round), ear tufts, eye.
  const hx = f === 3 ? 8 : 11;
  g.oval(hx, 5, 2, 2, SQUIRREL[2]); g.set(hx - 1, 2, SQUIRREL[0]); g.set(hx + 1, 2, SQUIRREL[0]); g.set(hx - 1, 3, SQUIRREL[1]); g.set(hx + 1, 3, SQUIRREL[1]);
  g.set(f === 3 ? hx - 1 : hx + 1, 5, '#000000'); g.set(f === 3 ? hx - 2 : hx + 2, 6, SQUIRREL[0]);
  // Paws and the cone (raised to the mouth when nibbling).
  const cy = f === 0 ? 8 : f === 1 ? 7 : 10;
  if (f !== 4) { g.rect(12, cy, 2, 3, '#7a5232'); g.set(12, cy, '#9a6a40'); g.set(13, cy + 2, '#5a3a24'); g.set(11, cy + 1, SQUIRREL[3]); }
  else { g.line(7, 11, 6, 8, SQUIRREL[3]); }
  g.set(9, 14, SQUIRREL[1]); g.set(11, 14, SQUIRREL[1]);
  if (f === 1) { g.set(14, 12, '#9a6a40'); g.set(15, 13, '#7a5232'); }
  g.outline(OUT);
  return g.rows();
}
function fern(variant) {
  // (draft, 9 Dec 2026) A crown of arching fronds from one root: each frond curves out and over, with paired
  // leaflets that shorten toward the tip, lit on the left and dark underneath. Not a patch of dots.
  const g = new Grid(18, 14);
  const angles = variant ? [-62, -30, 0, 28, 58] : [-78, -52, -26, 0, 24, 50, 76];
  const base = [9, 13];
  angles.forEach((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const len = (variant ? 9 : 8.5) - Math.abs(deg) * 0.04 + roll(1900 + i + (variant ? 9 : 0)) * 2;
    const dir = deg < 0 ? -1 : 1;
    let px = base[0];
    let py = base[1];
    for (let k = 1; k <= len; k++) {
      const u = k / len;
      px = base[0] + Math.sin(a) * k * 0.95 + dir * u * u * 2.2;
      py = base[1] - Math.cos(a) * k * 0.9 + u * u * (Math.abs(Math.sin(a)) * 5.5);
      g.set(px, py, FERN[deg < 0 ? 2 : 1]);
      if (k % 2 === 0 && u < 0.93) {
        const ll = Math.max(1, Math.round((1 - u) * 3));
        for (let j = 1; j <= ll; j++) {
          const col = FERN[Math.min(3, 1 + (deg < 0 ? 1 : 0) + (j === ll ? 1 : 0))];
          g.set(px - j, py + (j > 1 ? 1 : 0), col);
          g.set(px + j, py + (j > 1 ? 1 : 0), FERN[deg < 0 ? 2 : 1]);
        }
      }
    }
    g.set(px, py, FERN[3]);
  });
  g.rect(8, 13, 2, 1, FERN[0]);
  return g.rows();
}
function needlesFlat() {
  const g = new Grid(16, 12);
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(roll(1500 + i) * 14) + 1;
    const y = Math.floor(roll(1501 + i) * 10) + 1;
    const c = ['#8a5a30', '#a8703c', '#6a4426', '#c08a50'][i % 4];
    g.set(x, y, c); g.set(x + (i % 2 ? 1 : -1), y + 1, c);
  }
  return g.rows();
}
function mossTuft() {
  const g = new Grid(12, 6);
  g.oval(6, 3, 5, 2, MOSS[2]); g.oval(5, 2, 3, 1, MOSS[4]); g.set(4, 1, MOSS[5]); g.set(8, 2, MOSS[5]);
  return g.rows();
}
function frozenPetals() {
  const g = new Grid(16, 12);
  for (let i = 0; i < 8; i++) {
    const x = 1 + Math.floor(roll(1520 + i) * 13);
    const y = 1 + Math.floor(roll(1521 + i) * 9);
    g.set(x, y, '#f0d2e0'); g.set(x + 1, y, '#e2b2c8'); g.set(x, y + 1, ICE[2]); g.set(x - 1, y, ICE[3]);
  }
  return g.rows();
}
function icicles() {
  const g = new Grid(16, 16);
  for (let x = 1; x < 16; x += 2) {
    const l = 3 + Math.floor(roll(1530 + x) * 9);
    g.line(x, 0, x, l, ICE[1]); g.set(x, 0, ICE[3]); g.set(x, l, ICE[3]);
    if (l > 6) g.set(x + 1, 1, ICE[0]);
  }
  return g.rows();
}

// Nothing to see: collision behind big things.
const BODY = ['................'];

export const TWP_PROP_SPRITES = {
  twp_cedar: TWP_CEDAR_OPTIONS[`cedar${TREE_STYLE}`],
  twp_cedar_b: TWP_CEDAR_OPTIONS[`cedar${TREE_STYLE}_b`],  twp_cedar_stump: cedarStump(),
  twp_cedar_fallen: cedarFallen(),
  twp_log_bridge: logBridge(),
  twp_plank_laid: plankLaid(),
  twp_lantern: lantern(false),
  twp_lantern_frost: lantern(true),
  twp_lantern_low: lanternLow(false),
  twp_lantern_low_frost: lanternLow(true),
  twp_lantern_fallen: lanternFallen(),
  twp_shrine: shrine(false),
  twp_shrine_frost: shrine(true),
  twp_wayside_stone: waysideStone(false),
  twp_wayside_stone_frost: waysideStone(true),
  twp_offering_stone: offeringStone(),
  twp_signpost: signpost(),
  twp_spring_mouth: springMouth(0),
  twp_stream_flow: streamFlow(0),
  twp_reeds: reeds(),
  twp_bridge: bridgeArch(),
  twp_water_gate: waterGate(0),
  twp_water_gate_open: waterGate(1),
  twp_basin: basin(0),
  twp_gate_stele: gateStele(),
  twp_court_pine: courtPine(),
  twp_pagoda: pagoda(),
  twp_heart_pillar: heartPillar(96),
  twp_heart_pillar_top: heartPillar(64),
  twp_offerings: offerings(),
  twp_offering_bowl: offeringBowl(),
  twp_stair_up: stair(false),
  twp_stair_broken: stair(true),
  twp_stair_down: stairDown(),
  twp_petal_drift: petalDrift(),
  twp_dust: dust(),
  twp_sandals: sandals(),
  twp_shutter: shutterN(false),
  twp_shutter_open: shutterN(true),
  twp_shutter_w: shutterSide('w', false),
  twp_shutter_w_open: shutterSide('w', true),
  twp_shutter_e: shutterSide('e', false),
  twp_shutter_e_open: shutterSide('e', true),
  twp_shutter_s: shutterS(false),
  twp_shutter_s_open: shutterS(true),
  // The same, by the wall each is on (templeWoods.js looks for these first: one wall tile each).
  twp_shutter_north: shutterNorthOne(false),
  twp_shutter_north_open: shutterNorthOne(true),
  twp_shutter_south: shutterSouthOne(false),
  twp_shutter_south_open: shutterSouthOne(true),
  twp_shutter_west: shutterSide('w', false),
  twp_shutter_west_open: shutterSide('w', true),
  twp_shutter_east: shutterSide('e', false),
  twp_shutter_east_open: shutterSide('e', true),
  // The bell house as a tall face (for the bell rope): beams, the hatch from below, the striker, the rope ladder, the bell.
  twp_beam: wallBeam(''),
  twp_beam_l: wallBeam('l'),
  twp_beam_r: wallBeam('r'),
  twp_wall_hatch: wallHatch(false),
  twp_wall_hatch_open: wallHatch(true),
  twp_striker_iced: striker({ state: 'iced' }),
  twp_striker_freed: striker({ state: 'hang' }),
  twp_rope_ladder_up: ropeLadder(false),
  twp_rope_ladder_down: ropeLadder(true),
  twp_bell: bellAlone(),
  twp_step_stone: stepStone(14, 9, 1600),
  twp_step_stone_b: stepStone(11, 8, 1610),
  twp_step_stone_c: stepStone(15, 10, 1620),
  twp_moss_hill: mossHill(32, 16, 1630),
  twp_moss_hill_small: mossHill(16, 9, 1640),
  twp_garden_rock: gardenRock(),
  twp_garden_sign: gardenSign(),
  twp_scroll_store: scrollStore(),
  twp_bell_house: bellHouse({ striker: 'iced' }),
  twp_bell_house_freed: bellHouse({ striker: 'hang', chips: true }),
  twp_roof_hatch: roofHatch(false),
  twp_roof_hatch_open: roofHatch(true),
  twp_ridge_spot: ridgeSpot(),
  twp_stone_ball: stoneBall(0),
  twp_upper_gate: upperGate(true),
  twp_upper_gate_shut: upperGate(false),
  twp_bell_roof: bellRoof(),
  twp_tower_gate: towerGate(),
  twp_bird: bird(0),
  twp_warbler: warbler(0),
  twp_squirrel: squirrel(0),
  twp_fern: fern(0),
  twp_fern_b: fern(1),
  twp_needles: needlesFlat(),
  twp_moss_tuft: mossTuft(),
  twp_frozen_petals: frozenPetals(),
  twp_icicles: icicles(),
  twp_body_3: BODY,
  twp_body_5: BODY,
  twp_body_7: BODY,
};

// --- Animations (named after the export: TWP_BASIN_SPRITES is 'twp_basin') ---
export const TWP_SPRING_MOUTH_SPRITES = frames([0, 1, 2].map(springMouth));
export const TWP_STREAM_FLOW_SPRITES = frames([0, 1, 2, 3].map(streamFlow));
export const TWP_BASIN_SPRITES = frames([0, 1, 2].map(basin));
export const TWP_WATER_GATE_OPENING_SPRITES = frames([0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map(waterGate));
export const TWP_SHUTTER_OPEN_IN_SPRITES = frames([0, 1, 2, 3].map((f) => shutterN(true, f, 1)));
export const TWP_SHUTTER_OPEN_OUT_SPRITES = frames([0, 1, 2, 3].map((f) => shutterN(true, f, -1)));
export const TWP_SHUTTER_W_OPEN_IN_SPRITES = frames([0, 1, 2, 3].map((f) => shutterSide('w', true, f, true)));
export const TWP_SHUTTER_W_OPEN_OUT_SPRITES = frames([0, 1, 2, 3].map((f) => shutterSide('w', true, f, false)));
export const TWP_SHUTTER_E_OPEN_IN_SPRITES = frames([0, 1, 2, 3].map((f) => shutterSide('e', true, f, true)));
export const TWP_SHUTTER_E_OPEN_OUT_SPRITES = frames([0, 1, 2, 3].map((f) => shutterSide('e', true, f, false)));
export const TWP_SHUTTER_S_OPEN_IN_SPRITES = frames([0, 1, 2, 3].map((f) => shutterS(true, f, true)));
export const TWP_SHUTTER_S_OPEN_OUT_SPRITES = frames([0, 1, 2, 3].map((f) => shutterS(true, f, false)));
// The bell house: a drip off the icicles (loop); the ice cracking and the log coming down onto its ropes and
// swinging (play once, 10 frames); the freed log swinging gently (loop). It never reaches the bell.
export const TWP_BELL_HOUSE_ICED_SPRITES = frames([-1, -1, 1, -1, -1, 4].map((drip) => bellHouse({ striker: 'iced', drip })));
export const TWP_BELL_HOUSE_CRACK_SPRITES = frames([
  bellHouse({ striker: 'iced', crack: 1 }), bellHouse({ striker: 'iced', crack: 2 }), bellHouse({ striker: 'iced', crack: 3 }),
  bellHouse({ striker: 'drop', drop: 0.4, crack: 3 }), bellHouse({ striker: 'drop', drop: 0.85, crack: 3, chips: true }),
  bellHouse({ striker: 'hang', swing: 3, chips: true }), bellHouse({ striker: 'hang', swing: -6, chips: true }),
  bellHouse({ striker: 'hang', swing: 2, chips: true }), bellHouse({ striker: 'hang', swing: -3, chips: true }),
  bellHouse({ striker: 'hang', swing: 0, chips: true }),
]);
export const TWP_BELL_HOUSE_SWING_SPRITES = frames([0, 1, 2, 1, 0, -1, -2, -1].map((swing) => bellHouse({ striker: 'hang', swing, chips: true })));
// (draft, 11 Dec 2026) The bell house at evening (the Screen Hall's sh_3): the log at rest on its ropes, the ice gone
// (loop, 'twp_bell_house_rest'); pulled back on its rope (play once, 'twp_bell_house_pull', holds the last frame);
// let go, it swings in and strikes the bell, rocks back and settles (play once, 'twp_bell_house_strike').
// (draft, 12 Dec 2026) The log hangs a little lower at evening (`hang: 38`), so the pull rope tied to its back end runs
// out nearly level to the pullers' hands. The strike now sets the bell itself swinging: struck on its left, its mouth
// swings right, back, and on, smaller each time over three seconds or so, until it hangs still (34 frames at 0.1 s:
// the log hits on the fifth). 'twp_bell_house_sway' is the bell's swing alone, the log still (play once).
const EVENING = { striker: 'hang', hang: 38 };
const bellSwayAt = (k) => (k <= 0 ? 0 : 0.11 * Math.exp(-k / 9) * Math.sin(k * ((Math.PI * 2) / 9)));
export const TWP_BELL_HOUSE_REST_SPRITES = frames([0, 0, 1, 1, 0, 0, -1, -1].map((swing) => bellHouse({ ...EVENING, swing })));
export const TWP_BELL_HOUSE_PULL_SPRITES = frames([0, -2, -4, -6, -8, -10, -11, -12, -12].map((swing) => bellHouse({ ...EVENING, swing })));
const STRIKE_LOG = [-12, -9, -5, -1, 2, 2, 0, -3, -5, -6, -5, -3, -1, 1, 1, 0, -2, -2, -1, 0, 0, 1, 1, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0];
export const TWP_BELL_HOUSE_STRIKE_SPRITES = frames(STRIKE_LOG.map((swing, i) => bellHouse({ ...EVENING, swing, sway: bellSwayAt(i - 4) })));
// (draft, 12 Dec 2026) Pulled ONCE: let go, the log swings in and strikes, bounces back off the bell in a big wide arc,
// swings in again and strikes, three strikes in all, the arcs a little smaller each time, then it rocks to rest.
// Each strike sets the bell swinging again on top of the last (play once at 0.08 s a frame; the strikes land on
// frames RING_HITS, for the scene's sounds). The log's way: eased like a pendulum, fastest as it meets the bell.
const RING_PATH = [];
const ringLeg = (from, to, n, accelerate) => {
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    const e = accelerate ? 1 - Math.cos((Math.PI / 2) * t) : Math.sin((Math.PI / 2) * t);
    RING_PATH.push(Math.round(from + (to - from) * e));
  }
};
RING_PATH.push(-12);
export const RING_HITS = [];
// (Each bounce goes back as far as the pull did, or nearly: any further and the log's end leaves the picture.)
for (const [back, n] of [[-12, 8], [-11, 9], [-8, 8]]) {
  ringLeg(RING_PATH[RING_PATH.length - 1], 2, n === 8 && back === -12 ? 6 : n, true);
  RING_HITS.push(RING_PATH.length - 1);
  ringLeg(2, back, n, false);
}
// Rocks to rest without touching the bell again.
for (const v of [-7, -5, -3, -1, 0, -1, -3, -4, -4, -3, -2, 0, 0, -1, -2, -2, -1, 0, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0]) RING_PATH.push(v);
const ringSwayAt = (i) => Math.max(-0.2, Math.min(0.2, RING_HITS.reduce((sum, h, n) => sum + bellSwayAt((i - h) * 0.8) * [1, 0.9, 1.1][n], 0)));
export const TWP_BELL_HOUSE_RING_SPRITES = frames(RING_PATH.map((swing, i) => bellHouse({ ...EVENING, swing, sway: ringSwayAt(i), arc: i >= RING_HITS[0] })));
export const TWP_BELL_HOUSE_SWAY_SPRITES = frames(Array.from({ length: 30 }, (_, i) => bellHouse({ ...EVENING, sway: bellSwayAt(i) })));
export const TWP_STRIKER_CRACK_SPRITES = frames([
  striker({ crack: 1 }), striker({ crack: 2 }), striker({ crack: 3 }), striker({ state: 'drop' }),
  striker({ state: 'hang', swing: 4 }), striker({ state: 'hang', swing: -5 }), striker({ state: 'hang', swing: 3 }),
  striker({ state: 'hang', swing: -2 }), striker({ state: 'hang', swing: 0 }),
]);
export const TWP_STRIKER_SWING_SPRITES = frames([0, 1, 2, 1, 0, -1, -2, -1].map((swing) => striker({ state: 'hang', swing })));
export const TWP_STONE_BALL_ROLL_SPRITES = frames([0, 1, 2, 3].map(stoneBall));
export const TWP_BIRD_SPRITES = frames([0, 0, 1, 0, 1, 0, 0, 3, 3, 0, 2, 0].map(bird));
export const TWP_WARBLER_SPRITES = frames([0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 2, 0].map(warbler));
export const TWP_SQUIRREL_SPRITES = frames([0, 1, 0, 1, 0, 1, 2, 0, 3, 3, 0, 1, 0, 4, 4, 0].map(squirrel));

export const TWP_FOOTPRINTS = {
  twp_cedar: 2, twp_cedar_b: 2, twp_cedar_fallen: 3, twp_log_bridge: 5, twp_plank_laid: 4, twp_lantern_fallen: 2,
  twp_bridge: 5, twp_water_gate: 3, twp_water_gate_open: 3, twp_basin: 2,
  twp_pagoda: 5, twp_body_3: 3, twp_body_5: 5, twp_body_7: 7,
  twp_heart_pillar: 2, twp_heart_pillar_top: 2, twp_offerings: 2, twp_stair_up: 2, twp_stair_broken: 2, twp_stair_down: 2,
  twp_shutter: 2, twp_shutter_open: 2, twp_shutter_s: 2, twp_shutter_s_open: 2,
  twp_moss_hill: 2, twp_scroll_store: 3, twp_bell_house: 7, twp_bell_house_freed: 7,
  twp_upper_gate: 3, twp_upper_gate_shut: 3, twp_bell_roof: 9, twp_tower_gate: 5,
  twp_striker_iced: 3, twp_striker_freed: 3, twp_bell: 3,
};
