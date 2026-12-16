// Props for Chapter 7's SCREEN HALL (area 7): the temple courtyard's wish board (seven hooks, six old plaques of
// six woods, one hook bare and worn as bright as the rest; turning in the wind), the painted hall's front (a great
// grey roof, painted brackets, white plaster, its sliding doors), and inside the hall: the old gold six-panel
// screen (bamboo, pine, rocks, a cloud, and a gap in the paint the shape of a tiger), the screen with the tiger back
// in it (its best pose, one paw up), faint with its back to the room, folding shut, and folded; the tie beam across
// the hall on its two posts; the tiger itself as the overworld sees it (lying on the beam belly-up with one paw
// hanging, and standing); paper floor lamps; faded wall paintings; the far door; a sheen on the polished boards;
// one wet inky paw print. And for the bell house at evening: the post the striking log's pull rope is tied to,
// and the rope pulled taut. Drawn with ashProps.js's painter (its palette, so the same characters), 16 pixels to a
// tile, standing on the bottom edge and centred over the footprint. Every id starts `shp_`. (draft, 11 Dec 2026)
//
// Placing them (footprints in SHP_FOOTPRINTS; standing things are solid unless it says):
// - `shp_wish_board` (3 tiles; animation 'shp_wish_board': the plaques turning on their hooks in the wind).
//   `shp_wish_board_seven` (the same with a seventh plaque, new wood, turned to the wall; animation of the same name).
// - `shp_hall_front` (8 tiles wide, 104 high): `walkable: true, solidSides: 48`, so its middle two tiles are the
//   doorway (put the door to the hall there). Solid tiles behind it.
// - `shp_screen` (6 tiles, 58 high): the screen with the tiger-shaped gap. Looks for a scene's stand-in, as
//   animations: 'shp_screen_posed' (the tiger back in the paint, paw up), 'shp_screen_faint' (faint, its back to
//   the room), 'shp_screen_folding' (play once: the panels folding to the left end). `shp_screen_faint` is also a
//   look for the room once the fight's lost. `shp_screen_folded` (1 tile): the screen folded shut, standing.
// - `shp_beam_span` (10 tiles, 72 high): two posts and the tie beam across the hall. `walkable: true,
//   solidSides: 16`: only the posts block; you walk under the beam.
// - `shp_tiger_lying` (look: 64 wide, 72 high, transparent below, so its foot sits where the beam's does: stand
//   the actor on the beam's row, in the middle): the tiger along the top of the beam, belly up, a paw hanging;
//   animation 'shp_tiger_lying' (the tail swinging). `shp_tiger` (standing, facing left) and 'shp_tiger_walk'.
//   (draft, 11 Dec 2026, the entrance redo) The tiger is now big (92 x 57 standing, twice Bramble's height):
//   `shp_tiger_crouch` (look, 100 x 100, paws on row 41: put the actor on the beam's row and it sits on the beam;
//   in the dark, eyes glinting; animation 'shp_tiger_crouch', the tail lashing; `shp_tiger_crouch_shut` and its
//   animation, eyes shut), `shp_tiger_leap` (mid-pounce, claws out; animation of the same name), `shp_tiger_pin`
//   (head down over someone, one paw planted, ink running off it; animation of the same name, the drips growing),
//   `shp_ink_drop` (a falling drop) and `shp_ink_splat` (flat, on the boards).
// - `shp_floor_lamp` (1, a paper lamp on legs, lit: give it a `glow`); `shp_wall_painting` / `_b` (2, on a wall's
//   lower row, `walkable: true, decor: true`); `shp_far_door` (8, on the back wall's lower row, `walkable: true,
//   decor: true`: the door is the middle two tiles in front of it); `shp_floor_sheen` (2, flat), `shp_ink_paw` (1, flat).
// - `shp_rope_post` (1: the pull rope tied off and coiled on a short post), `shp_rope_post_bare` (untied),
//   `shp_rope_taut` (look, 7 tiles wide: the rope from the pullers' hands, level, to the striking log's back end).
// - (draft, 12 Dec 2026) `shp_far_door` is now the grand doorway, 8 tiles wide (put it 3 tiles left of the door, on
//   the back wall's lower row). `shp_trio_float` (look and animation: the three of you on the wind, Ves's umbrella
//   open) and `shp_petal_geyser` (animation, 2 tiles: a column of warm air full of petals) for the way down.
//
// Holy things are drawn plainly and kept clean. The tiger is the joke, never the temple.

import { AR_PALETTE, Grid, roll } from './ashProps.js';
import { screenTigerPicture, screenTigerOnBeam, SCREEN_TIGER_PALETTE } from './ch7ScreenTiger.js';
import { VES_FRAMES, VES_PALETTE } from './vesper.js';
import { PLAYER_PALETTE, PLAYER_HANG_SPRITES } from './player.js';
import { BRAMBLE_PALETTE } from './bramble.js';

export const SHP_PALETTE = AR_PALETTE;

const OUT = '#1e1a18';
const WOOD = ['#3a2418', '#52341f', '#6c4a2e', '#8a6440', '#a88052'];
const OLDWOOD = ['#3c3630', '#56504a', '#706a60', '#8c867a'];
const DARKWOOD = ['#1a120e', '#261a14', '#33241b', '#46322a', '#5a4234'];
const STONE = ['#5e605a', '#7f827a', '#92958c', '#a5a79d', '#b9baaf', '#cfcfc4'];
const ROOF = ['#2e323a', '#3e444e', '#525a66', '#6a7380', '#8c94a0'];
const VERM = ['#5a1e18', '#7e2c20', '#9c3e2a', '#b85a3e', '#cc7a5a'];
const PLASTER = ['#bdb5a2', '#d4cdba', '#e6e0d0'];
const GOLD = ['#7a5a1e', '#a8822a', '#c8a040', '#e0bc58', '#f2d878', '#fff0a8'];
const PAPER = ['#cbbf9e', '#e2d6b6', '#efe6cc', '#faf4e2'];
const INK = ['#17110c', '#2e241a', '#5e4a34', '#8a7a64'];
const BAMBOO = ['#3e5a26', '#567a32', '#76983e', '#a4bc62'];
const PINE = ['#1a3020', '#24442a', '#335a36', '#4a7448'];
const ROCKS = ['#4a5260', '#646e7c', '#8792a0', '#aab2bc'];
const CLOUD = ['#f6e8b0', '#fff6d0'];
// The tiger's paint (draft, 11 Dec 2026; the final look the same day: its INK FORM, the one the overworld sees;
// the paper form is only in the fight): black wet ink and its deeper shade, a wet sheen, the darker belly and
// ruff, glowing gold for fangs and claws, the nose, the mouth, gold, the gold of its eyes and their hot centre,
// the sheen on the brow, the warm gold rim light round it (so it reads on the dark boards), the calligraphy
// (paper showing through, and dry), the painter's grey sketch lines where it was never finished, and the brush.
const TIGER = {
  o: '#1b1722', O: '#0f0c14', y: '#2e2938', c: '#0c0a10', C: '#1f1a26', e: '#ffe39a', n: '#020104', m: '#5a160c',
  r: '#c22a1c', R: '#f2a090', g: '#e0b84c', h: '#fff2a8', G: '#8a6420', a: '#ffc83a', A: '#fff4b8', w: '#3a3546',
  p: '#f2dc9a', P: '#d8b868', q: '#eadfc0', Q: '#a89878', s: '#8a8680', S: '#bdb8ac', u: '#7a5430', U: '#4a3018',
};
const ROPE = ['#6a4a26', '#a08050', '#c8aa78'];
const BRASS = ['#a8802a', '#e8c860', '#fff2b0'];
const GREEN = ['#2e5a2a', '#447a36', '#5e9a44'];
const PETAL = ['#f9a9c6', '#ffc6da', '#ffe2ec', '#ee8db2'];
const MOSS = ['#4f7c3a', '#74a650', '#8cbc5e'];
const LAMP = ['#f8d88a', '#ffeec0', '#fff8e0', '#d8a050'];

const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));

// Petals fallen on the top edges of things, here and there.
function petalsOn(g, x0, x1, seed, every = 3) {
  for (let x = x0; x < x1; x += every) {
    if (roll(seed + x) < 0.5) continue;
    for (let y = 0; y < g.h; y++) {
      const c = g.get(x, y);
      if (!c || c === OUT) continue;
      g.set(x, y, PETAL[Math.floor(roll(seed + x * 7) * 4)]);
      break;
    }
  }
}
// Moss on the top edges (a pixel or two deep).
function mossOn(g, x0, x1, seed, chance = 0.5) {
  for (let x = x0; x < x1; x++) {
    if (roll(seed + x * 3) > chance) continue;
    for (let y = 0; y < g.h; y++) {
      const c = g.get(x, y);
      if (!c || c === OUT) continue;
      g.set(x, y, MOSS[1 + Math.floor(roll(seed + x) * 2)]);
      break;
    }
  }
}

// =====================================================================================================
// THE WISH BOARD. Two old posts under a little tiled roof; a rail with seven brass hooks; six plaques, each a
// different wood and a different age, oldest on the left, each with a few brush strokes down it; the seventh hook
// bare, worn bright. `turn` (0..3) turns the plaques on their strings in the wind, each a little out of step.
// =====================================================================================================
const PLAQUES = [
  // The oldest: silver-grey, cracked, lichen on it.
  { body: ['#7c7c76', '#9a9a94', '#b8b8b0'], ink: '#4a4a46', crack: true, lichen: true },
  { body: ['#6a4a30', '#86603e', '#a27a52'], ink: '#2e1e14', crack: true },
  { body: ['#3e2a20', '#56402e', '#6e5440'], ink: '#d8c8a8' },
  { body: ['#9a7448', '#b88e5a', '#d0a874'], ink: '#3a2618' },
  { body: ['#7a3a2c', '#9a4e3a', '#b8664e'], ink: '#2a1410' },
  // The newest: pale fresh wood, hardly weathered.
  { body: ['#c0a070', '#d8bc8a', '#eed6a6'], ink: '#4a3420' },
];
function plaque(g, cx, top, p, turn, seed) {
  // On its string from the hook.
  g.line(cx, top - 3, cx, top - 1, ROPE[1]);
  const widths = [5, 3, 1, 3];
  const w = widths[turn % 4];
  const back = turn % 4 === 2;
  const x0 = cx - Math.floor(w / 2);
  for (let y = 0; y < 9; y++) for (let x = 0; x < w; x++) {
    const shade = x === 0 ? 2 : x === w - 1 ? 0 : 1;
    g.set(x0 + x, top + y, p.body[w === 1 ? 0 : shade]);
  }
  // A rounded-off top.
  if (w >= 3) { g.set(x0, top, null); g.set(x0 + w - 1, top, null); g.set(cx, top - 1, p.body[2]); }
  // The wish, in a column of brush strokes (only on the face, and only when it's turned to you).
  if (w === 5) for (let y = 2; y < 8; y++) if (roll(seed + y * 13) < 0.62) g.set(cx + (roll(seed + y) < 0.3 ? -1 : 0), top + y, p.ink);
  if (w === 3 && !back) for (let y = 2; y < 8; y += 2) g.set(cx, top + y, p.ink);
  if (p.crack && w >= 3) { g.set(x0 + 1, top + 3, p.body[0]); g.set(x0 + 1, top + 4, p.body[0]); g.set(x0 + 2, top + 5, p.body[0]); }
  if (p.lichen && w >= 3) { g.set(x0, top + 7, '#8ca86a'); g.set(x0 + 1, top + 8, '#a6c07c'); }
}
function wishBoard(turn = 0, seventh = false) {
  const g = new Grid(48, 46);
  // Stone footings, the two posts, a brace.
  for (const x of [3, 41]) {
    g.rect(x - 1, 41, 6, 5, STONE[2]); g.rect(x - 1, 41, 6, 1, STONE[4]); g.rect(x - 1, 45, 6, 1, STONE[0]);
    g.rect(x, 8, 4, 33, OLDWOOD[1]); g.rect(x, 8, 1, 33, OLDWOOD[3]); g.rect(x + 3, 8, 1, 33, OLDWOOD[0]);
    for (let y = 12; y < 40; y += 5) if (roll(x + y) < 0.5) g.set(x + 1 + Math.floor(roll(x * y) * 2), y, OLDWOOD[0]);
  }
  // The rail the hooks hang from, and a lower rail.
  g.rect(3, 12, 42, 3, WOOD[2]); g.rect(3, 12, 42, 1, WOOD[4]); g.rect(3, 14, 42, 1, WOOD[0]);
  g.rect(7, 34, 34, 2, WOOD[1]); g.rect(7, 34, 34, 1, WOOD[3]);
  // The little roof: grey tiles in courses, the eave curving up at each end, a ridge cap.
  g.poly([[0, 9], [47, 9], [42, 3], [5, 3]], ROOF[2]);
  for (let x = 2; x < 46; x += 3) g.line(x, 4, x - 1 + (x > 24 ? 2 : 0), 8, ROOF[1]);
  g.rect(0, 8, 48, 2, ROOF[1]); g.rect(1, 9, 46, 1, ROOF[0]);
  g.set(0, 7, ROOF[3]); g.set(47, 7, ROOF[3]); g.set(0, 6, ROOF[4]); g.set(47, 6, ROOF[4]);
  g.rect(5, 2, 38, 2, ROOF[3]); g.rect(5, 2, 38, 1, ROOF[4]);
  g.rect(3, 1, 3, 2, ROOF[2]); g.rect(42, 1, 3, 2, ROOF[2]);
  // The dark under the roof.
  g.rect(3, 10, 42, 2, '#26201c');
  // Seven hooks, all worn bright from a long time of hands.
  for (let i = 0; i < 7; i++) {
    const hx = 9 + i * 5;
    g.set(hx, 15, BRASS[1]); g.set(hx, 16, BRASS[2]); g.set(hx + 1, 17, BRASS[1]); g.set(hx, 17, BRASS[0]);
  }
  g.outline(OUT);
  // The plaques hang below the rail, over the outline (inside the frame).
  for (let i = 0; i < 6; i++) plaque(g, 9 + i * 5, 21, PLAQUES[i], turn + (i * 3 + (i >> 1)) % 4, 400 + i * 37);
  if (seventh) {
    // New wood, turned to the wall: you see only its back.
    const t = [1, 1, 2, 1][turn % 4];
    plaque(g, 39, 21, { body: ['#c8a878', '#dcc092', '#f0dab0'], ink: '#f0dab0' }, t === 2 ? 2 : 3, 777);
    g.set(39, 26, '#c8a878');
  } else {
    // The seventh hook bare: catching the light like the rest.
    g.set(39, 16, BRASS[2]); g.set(40, 16, BRASS[2]);
  }
  mossOn(g, 0, 48, 410, 0.35);
  petalsOn(g, 0, 48, 420, 5);
  return g.rows();
}

// =====================================================================================================
// THE PAINTED HALL, FROM OUTSIDE. A great hip roof of grey clay tiles, the eaves sweeping up at the corners, a ridge
// with fish-tail ends; deep eaves on painted brackets (green and gold, faded); a tie beam with the hall's name
// board; red-brown posts on stone; white plaster between them over a band of old boards; in the middle two sliding
// doors of paper and dark lattice, shut; stone steps up to them. 128 x 104.
// =====================================================================================================
function hallFront() {
  const W = 128;
  const g = new Grid(W, 104);
  // The stone platform and the steps.
  g.rect(2, 92, 124, 12, STONE[2]); g.rect(2, 92, 124, 1, STONE[4]); g.rect(2, 103, 124, 1, STONE[0]);
  for (let x = 6; x < 124; x += 11) g.rect(x, 93, 1, 10, STONE[1]);
  g.rect(42, 96, 44, 4, STONE[3]); g.rect(42, 96, 44, 1, STONE[5]);
  g.rect(46, 100, 36, 4, STONE[3]); g.rect(46, 100, 36, 1, STONE[5]);
  // The wall: old boards low down, white plaster above, framed.
  g.rect(6, 44, 116, 48, PLASTER[1]);
  for (let y = 44; y < 92; y++) for (let x = 6; x < 122; x++) if (roll(x * 7 + y * 13) < 0.05) g.set(x, y, PLASTER[0]);
  g.rect(6, 74, 116, 18, WOOD[1]);
  for (let x = 6; x < 122; x += 5) g.rect(x, 74, 1, 18, WOOD[0]);
  g.rect(6, 74, 116, 1, WOOD[3]);
  g.rect(6, 60, 116, 2, WOOD[2]);
  // Green at the foot of the plaster, where the rain splashes.
  for (let x = 6; x < 122; x++) if (roll(x + 90) < 0.4) g.set(x, 73, '#9aa88a');
  // The posts: thick, red-brown lacquer gone dull, on round stones.
  for (const px of [6, 38, 86, 118]) {
    g.rect(px, 40, 5, 52, VERM[1]); g.rect(px, 40, 1, 52, VERM[3]); g.rect(px + 4, 40, 1, 52, VERM[0]);
    g.rect(px - 1, 89, 7, 3, STONE[3]); g.rect(px - 1, 89, 7, 1, STONE[5]);
  }
  // The doors: two sliding panels of paper in a dark lattice, shut, a little light behind the paper.
  for (const dx of [44, 64]) {
    g.rect(dx, 50, 20, 42, DARKWOOD[2]);
    g.rect(dx + 2, 52, 16, 26, PAPER[2]);
    for (let x = dx + 2; x < dx + 18; x += 4) g.rect(x, 52, 1, 26, DARKWOOD[1]);
    for (let y = 52; y < 78; y += 5) g.rect(dx + 2, y, 16, 1, DARKWOOD[1]);
    g.rect(dx + 2, 80, 16, 10, DARKWOOD[3]); g.rect(dx + 2, 80, 16, 1, DARKWOOD[4]);
    g.rect(dx, 50, 20, 1, DARKWOOD[4]);
  }
  g.rect(63, 50, 2, 42, DARKWOOD[0]);
  // Brass pulls.
  g.set(61, 72, BRASS[1]); g.set(66, 72, BRASS[1]);
  // The tie beam across the posts, with the name board in the middle (gold strokes on black).
  g.rect(2, 36, 124, 6, VERM[2]); g.rect(2, 36, 124, 1, VERM[4]); g.rect(2, 41, 124, 1, VERM[0]);
  g.rect(50, 30, 28, 12, '#1a1410'); g.rect(50, 30, 28, 1, GOLD[1]); g.rect(50, 41, 28, 1, GOLD[1]);
  g.rect(49, 30, 1, 12, GOLD[1]); g.rect(78, 30, 1, 12, GOLD[1]);
  for (const cx of [55, 62, 69, 74]) for (let y = 32; y < 40; y++) if (roll(cx * 5 + y) < 0.6) g.set(cx + (y % 3 === 0 ? 1 : 0), y, GOLD[3 + (y & 1)]);
  // The brackets under the eaves: blocks painted green and gold, faded.
  for (let x = 4; x < 124; x += 8) {
    g.rect(x, 30, 6, 6, GREEN[1]); g.rect(x, 30, 6, 1, GREEN[2]); g.rect(x + 1, 32, 4, 1, GOLD[2]);
    g.rect(x + 1, 26, 4, 4, WOOD[2]); g.rect(x + 1, 26, 4, 1, WOOD[4]);
  }
  // The dark under the deep eaves, rafter ends in a row.
  g.rect(0, 22, W, 5, '#14100e');
  for (let x = 1; x < W; x += 4) { g.rect(x, 22, 2, 3, WOOD[1]); g.set(x, 22, PLASTER[1]); }
  // The roof: courses of grey tile, the eave sweeping up at both ends.
  const eave = (x) => 22 - Math.round(Math.max(0, Math.abs(x - W / 2) - 44) ** 1.4 * 0.22);
  for (let x = 0; x < W; x++) {
    const top = 8 + Math.round(Math.abs(x - W / 2) * 0.04);
    const bottom = eave(x);
    for (let y = top; y < bottom; y++) {
      const course = (y - top) % 4 === 0;
      const tileLine = (x + Math.floor((y - top) / 4)) % 6 === 0;
      g.set(x, y, course ? ROOF[1] : tileLine ? ROOF[1] : y < top + 3 ? ROOF[3] : ROOF[2]);
    }
    // Round tile ends along the eave.
    g.set(x, bottom, x % 4 === 0 ? ROOF[4] : ROOF[1]);
  }
  // The ridge and its fish-tail ends.
  g.rect(18, 4, 92, 5, ROOF[1]); g.rect(18, 4, 92, 1, ROOF[4]); g.rect(18, 6, 92, 1, ROOF[3]);
  g.poly([[14, 9], [19, 0], [24, 3], [22, 9]], ROOF[2]); g.set(19, 1, ROOF[4]);
  g.poly([[106, 9], [104, 3], [109, 0], [114, 9]], ROOF[2]); g.set(109, 1, ROOF[4]);
  g.outline(OUT);
  mossOn(g, 0, W, 520, 0.35);
  petalsOn(g, 0, W, 530, 4);
  return g.rows();
}

// =====================================================================================================
// THE GOLD SCREEN. Six panels on little black feet, gold leaf laid in squares, a black lacquer edge round each.
// Painted across them: rocks low on the left, bamboo going up through the second and third, a cloud along the top,
// an old pine leaning in from the right. Low in the middle panels, where a tiger should be, there's bare paper the
// shape of one (a few grey sketch lines left in it). `tiger`: 'gap', 'posed' (back in, paw up, pleased with
// itself), 'faint' (back in, faint, sitting with its back to the room). 96 x 58.
// =====================================================================================================
const SW = 96;
const SH = 58;
// The tiger on the screen (draft, 11 Dec 2026, redrawn after an old screen painting): the battle drawing at 0.4x,
// about 36 x 22, its paws on (x0 + 2 .. x0 + 36, y0 + 16). 'posed': painted in ochre with black stripes, one paw up,
// the red seal on its flank; 'gap': the same shape left as bare paper with a few sketch lines; 'faint': faint grey,
// looking away from the room.
const SCREEN_PAINT = {
  o: '#b0722c', O: '#8a5622', y: '#b0722c', W: '#b0722c', c: PAPER[2], C: PAPER[0], i: INK[0], k: INK[0], j: INK[2],
  a: '#f2b632', A: '#fff3b4', n: '#7a3a30', e: PAPER[3], m: '#5a160c', s: INK[3], S: INK[3], p: PAPER[1], u: '#7a5430', U: '#4a3018',
};
function screenTigerRows(mode) {
  return screenTigerPicture({ w: 40, h: 24, scale: 0.4, dx: -28, dy: -36, drip: 0, pose: mode === 'posed' ? 'roar' : mode === 'faint' ? 'look' : 'prowl', k: 1, brows: 0.2 });
}
function paintTiger(g, x0, y0, mode) {
  const rows = screenTigerRows(mode);
  const ox = x0 - 2; const oy = y0 - 5; // its paws on row y0 + 16, as before
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' || ch === 'w' || ch === 'q') return;
    const gx = ox + x; const gy = oy + y;
    if (gx % 16 === 0 || gx % 16 === 15) return; // not over the panel joins
    if (mode === 'gap') { g.set(gx, gy, ch === 'k' ? PAPER[1] : PAPER[3]); return; }
    if (mode === 'faint') { g.set(gx, gy, ch === 'k' || ch === 'i' ? INK[2] : ch === 'c' || ch === 'C' ? PAPER[1] : '#6a6470'); return; }
    if (SCREEN_PAINT[ch]) g.set(gx, gy, SCREEN_PAINT[ch]);
  }));
  if (mode === 'gap') {
    // a few grey sketch lines left in the bare paper
    for (const [x, y] of [[6, 4], [11, 3], [9, 7], [18, 6], [24, 6], [30, 8], [12, 19], [27, 19], [35, 2]]) g.set(ox + x, oy + y, INK[3]);
  }
  if (mode === 'posed') { g.rect(ox + 22, oy + 13, 2, 2, '#c22a1c'); g.set(ox + 22, oy + 13, '#f2a090'); }
}
function screenPanels(tiger = 'gap') {
  const g = new Grid(SW, SH);
  for (let p = 0; p < 6; p++) {
    const x0 = p * 16;
    const lit = p % 2 === 0;
    // Gold leaf, laid in squares, each a hair different; darker toward the bottom.
    for (let y = 3; y < 52; y++) for (let x = x0 + 1; x < x0 + 15; x++) {
      const sq = Math.floor((x - x0) / 5) + Math.floor(y / 5) * 3 + p * 7;
      let k = (lit ? 3 : 2) + (roll(sq + 3100) < 0.3 ? 1 : 0) - (y > 40 ? 1 : 0);
      if ((x - x0) % 5 === 0 || y % 5 === 0) k -= 1;
      g.set(x, y, GOLD[Math.max(0, Math.min(5, k))]);
    }
    // The lacquer edge and the little feet.
    g.rect(x0, 2, 16, 1, INK[0]); g.rect(x0, 52, 16, 1, INK[0]);
    g.rect(x0, 2, 1, 51, INK[0]); g.rect(x0 + 15, 2, 1, 51, INK[0]);
    g.rect(x0 + 2, 53, 3, 3, INK[1]); g.rect(x0 + 11, 53, 3, 3, INK[1]);
    g.set(x0 + 1, 3, GOLD[5]);
  }
  // A cloud lying along the top, across the middle panels: pale gold, scalloped.
  for (let x = 20; x < 76; x++) {
    const h = 3 + Math.round(Math.sin(x * 0.45) * 1.5 + Math.sin(x * 0.13) * 1.5);
    for (let y = 5; y < 5 + h; y++) if (x % 16 !== 0 && x % 16 !== 15) g.set(x, y, y === 5 + h - 1 ? CLOUD[0] : CLOUD[1]);
  }
  // Rocks low on the left: blue-grey ink wash, lit on top.
  const rocks = [[4, 40, 12, 10], [14, 44, 9, 7], [24, 47, 6, 4], [72, 46, 8, 5]];
  for (const [cx, cy, rx, ry] of rocks) for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x / rx) ** 2 + (y / ry) ** 2 > 1 || cy + y > 51) continue;
    const gx = cx + x;
    if (gx % 16 === 0 || gx % 16 === 15) continue;
    g.set(gx, cy + y, ROCKS[y < -ry * 0.5 ? 3 : y < 0 ? 2 : x > rx * 0.4 ? 0 : 1]);
  }
  // Bamboo: three stalks going up through the second and third panels, nodes, leaves like brushed blades.
  for (const [bx, lean] of [[19, 0.05], [24, -0.04], [35, 0.03]]) {
    for (let y = 8; y < 50; y++) {
      const x = Math.round(bx + (50 - y) * lean);
      if (x % 16 === 0 || x % 16 === 15) continue;
      g.set(x, y, y % 8 === 0 ? BAMBOO[0] : BAMBOO[2]); g.set(x + 1, y, BAMBOO[1]);
      if (y % 8 === 0 && y < 40) {
        const dir = (y / 8) % 2 ? 1 : -1;
        for (let k = 1; k < 6; k++) g.set(x + dir * k, y + Math.round(k * 0.5), BAMBOO[k < 3 ? 2 : 3]);
        for (let k = 1; k < 4; k++) g.set(x + dir * k, y + k + 1, BAMBOO[1]);
      }
    }
  }
  // An old pine leaning in from the right edge: a crooked trunk, flat clouds of needles.
  for (let y = 14; y < 51; y++) {
    const x = Math.round(88 - (51 - y) * 0.35 + Math.sin(y * 0.3) * 1.5);
    if (x % 16 === 0 || x % 16 === 15) continue;
    g.set(x, y, INK[2]); g.set(x + 1, y, INK[1]); if (y > 40) g.set(x + 2, y, INK[2]);
  }
  for (const [cx, cy, rx] of [[78, 14, 8], [90, 20, 6], [70, 22, 6], [84, 9, 5]]) {
    for (let y = -2; y <= 2; y++) for (let x = -rx; x <= rx; x++) {
      if ((x / rx) ** 2 + (y / 2.4) ** 2 > 1) continue;
      const gx = cx + x;
      if (gx % 16 === 0 || gx % 16 === 15) continue;
      g.set(gx, cy + y, PINE[y < 0 ? 3 : y === 0 ? 2 : 1]);
    }
  }
  // The tiger's place, low across the third and fourth panels.
  paintTiger(g, 33, 34, tiger);
  // Fold lines: the panels are a zigzag, so every other join is in shadow.
  for (let p = 1; p < 6; p++) if (p % 2 === 1) g.rect(p * 16, 3, 1, 49, INK[1]);
  return g;
}
function screen(tiger = 'gap') {
  return screenPanels(tiger).rows();
}
// Folding to the left end: each panel squashed to `pw` wide (16 down to 2), the stack against the left.
function screenFolding(pw, tiger = 'posed') {
  const src = screenPanels(tiger);
  const g = new Grid(SW, SH);
  for (let p = 0; p < 6; p++) {
    for (let i = 0; i < pw; i++) {
      const sx = p * 16 + Math.min(15, Math.floor((i * 16) / pw));
      for (let y = 0; y < SH; y++) {
        const c = src.get(sx, y);
        if (c) g.set(p * pw + i, y, c);
      }
    }
    // The edge of each panel as it turns: dark lacquer.
    for (let y = 2; y < 53; y++) g.set(p * pw, y, INK[0]);
  }
  return g;
}
function screenFolded() {
  // The six panels folded together and standing: a thick stack of black lacquer edges, gold showing between.
  const g = new Grid(16, SH);
  const s = screenFolding(2);
  for (let y = 0; y < SH; y++) for (let x = 0; x < 12; x++) { const c = s.get(x, y); if (c) g.set(x + 2, y, c); }
  g.rect(2, 2, 1, 51, INK[0]); g.rect(13, 2, 1, 51, INK[0]);
  g.rect(2, 2, 12, 1, INK[0]);
  return g.rows();
}

// =====================================================================================================
// THE TIE BEAM across the hall on two posts, 160 x 72: you walk under it. The beam's top is at y 14.
// =====================================================================================================
function beamSpan() {
  const g = new Grid(160, 72);
  for (const px of [4, 148]) {
    g.rect(px, 12, 8, 60, DARKWOOD[2]); g.rect(px, 12, 2, 60, DARKWOOD[4]); g.rect(px + 7, 12, 1, 60, DARKWOOD[0]);
    g.rect(px - 1, 67, 10, 5, STONE[2]); g.rect(px - 1, 67, 10, 1, STONE[4]);
    // A painted band near the top: faded green and gold.
    g.rect(px, 26, 8, 3, GREEN[0]); g.rect(px, 27, 8, 1, GOLD[2]);
  }
  // The beam: heavy, dark, polished on top where nobody can reach (except a tiger), its ends cut through the posts.
  g.rect(0, 14, 160, 9, DARKWOOD[2]); g.rect(0, 14, 160, 1, DARKWOOD[4]); g.rect(0, 15, 160, 1, DARKWOOD[3]);
  g.rect(0, 22, 160, 1, DARKWOOD[0]);
  for (let x = 2; x < 158; x += 13) g.rect(x, 18, 3, 1, DARKWOOD[1]);
  // A gold fitting where it meets each post.
  for (const x of [5, 149]) { g.rect(x, 16, 6, 5, GOLD[1]); g.rect(x, 16, 6, 1, GOLD[3]); g.set(x + 2, 18, GOLD[4]); }
  // Dust on the top, except in the middle, which is rubbed clean in the shape of something long.
  for (let x = 0; x < 160; x++) if ((x < 54 || x > 106) && roll(x + 640) < 0.4) g.set(x, 14, '#7a6a5a');
  g.outline(OUT);
  return g.rows();
}

// =====================================================================================================
// THE TIGER in the overworld: the battle drawing's tiger at a walking size. (draft, 11 Dec 2026, restyled as ink
// and paper) A tiger painted in ink on the gold screen that has stepped out of the paint: flat as a sheet of paper
// (a pale cut paper edge round it, torn here and there), a muted ochre wash for a coat with dry brush gaps in it,
// grey ink washed down the spine, the paper itself left bare for the belly and jaw, stripes as single tapered
// slashes, a heavy outline that is thick where the brush landed and dry at the ends, and wet: it drips. Lean and
// hunched; slanted gold eyes with pinprick pupils, still set a little too close (the painter never saw a tiger),
// heavy brows down, a wide grin full of brushed fangs, hooked ink claws. A gold flake or two, the red seal.
// =====================================================================================================
// A thin pale paper edge round the outside of the ink, as if cut out (torn in places). Not on the rows its paws
// stand on (`ground`).
function paperEdge(g, seed, ground = null) {
  const keep = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) keep.push(g.get(x, y));
  const at = (x, y) => (x < 0 || y < 0 || x >= g.w || y >= g.h ? null : keep[y * g.w + x]);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (at(x, y) || (ground !== null && y >= ground - 2)) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) === INK[0])) continue;
    const r = roll(x * 5 + y * 11 + seed);
    const run = roll(Math.floor(x / 3) * 5 + Math.floor(y / 3) * 11 + seed);
    if (run < 0.8) g.set(x, y, r < 0.15 ? TIGER.P : TIGER.p);
    // A torn tag of paper sticking out.
    if (r < 0.05 && y > 0 && !at(x, y - 1)) g.set(x, y - 1, TIGER.P);
  }
}
function tigerOnBeam(swing = 0) {
  // (draft, 11 Dec 2026) redrawn to match the battle tiger: see screenTigerOnBeam in ch7ScreenTiger.js
  return hexRows(screenTigerOnBeam(swing));
}
// (draft, 11 Dec 2026, the entrance redo; ink-and-paper restyle the same day) THE BIG TIGER: the hall's scare.
// Drawn bigger than the party (about twice Bramble's height at the shoulder), from the same parts as the battle
// drawing. One painter, four poses: standing (and walking), crouched on the beam in the dark, mid-pounce, and
// pinning Bramble.
const NIGHT = '#120d0a';
function mixHex(a, b, t) {
  const A = parseInt(a.slice(1), 16);
  const B = parseInt(b.slice(1), 16);
  return '#' + [16, 8, 0].map((sh) => Math.round(((A >> sh) & 255) * (1 - t) + ((B >> sh) & 255) * t).toString(16).padStart(2, '0')).join('');
}
// Claws are inked on last, over the outline, so they stay sharp hooks; the sketch lines and the brush too.
let LATE = [];
let SKETCH = [];
function sketchLine(x0, y0, x1, y1, c = TIGER.s) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let k = 0; k <= n; k++) SKETCH.push([Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), c]);
}
// The tail: inked thick at the root (a stroke of calligraphy in it), the brush running dry, then only the
// painter's grey sketch lines, and the brush itself still caught in the curl at the tip.
function tigerTail(g, pts, seed = 0) {
  let s = 0;
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let k = 0; k <= steps; k++, s++) {
      const t = i / n + k / steps / n;
      const x = Math.round(ax + ((bx - ax) * k) / steps);
      const y = Math.round(ay + ((by - ay) * k) / steps);
      if (t < 0.42) { const w = t < 0.22 ? 3 : 2; g.rect(x - (w >> 1), y - (w >> 1), w, w, TIGER.o); if (s % 7 === 3) g.set(x, y, TIGER.q); continue; }
      if (t < 0.56) { if (roll(s * 7 + seed) < 1 - (t - 0.42) * 6) g.rect(x - 1, y, 2, 1, TIGER.C); continue; }
      SKETCH.push([x - 1, y, TIGER.s], [x + 1, y, s % 4 === 0 ? TIGER.S : TIGER.s]);
    }
  }
  const [tx, ty] = pts[n];
  SKETCH.push([tx, ty + 1, INK[0]], [tx - 1, ty + 1, INK[0]], [tx, ty, INK[0]], [tx + 1, ty - 1, TIGER.p], [tx + 2, ty - 1, TIGER.P]);
  for (let k = 0; k < 6; k++) SKETCH.push([tx + 3 + k, ty - 2 - Math.round(k * 0.7), TIGER.u]);
}
// A leg and its paw: lean, angular; `far` legs are in the darker wash behind the body; hooked claws always show,
// long ones (`claws`) for a pounce.
function tigerLeg(g, { from, to, far = false, paw = [4, 2], claws = false, sketch = false, hind = false, bend = null }) {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const col = far ? TIGER.O : TIGER.o;
  // (draft, 11 Dec 2026, redrawn curved) The leg's joints. `n` points forward of the leg (toward the head for a
  // leg that hangs down). A front leg: shoulder, the elbow a little back, the wrist. A hind leg: a big thigh
  // swung forward to the knee, the shank back to the hock, the foot forward again.
  const L = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = -(y1 - y0) / L; const ny = (x1 - x0) / L;
  const z = bend ?? (hind ? Math.min(5, L * 0.3) : Math.min(2.2, L * 0.15));
  const P = (k, off) => [x0 + (x1 - x0) * k + nx * off, y0 + (y1 - y0) * k + ny * off];
  const ey = y1 - 1;
  const pts = hind
    ? [[x0, y0], P(0.5, z), P(0.8, -z * 0.7), [x1, ey]]
    : [[x0, y0], P(0.55, -z), [x1, ey]];
  const wid = hind ? [far ? 9 : 10.5, far ? 5 : 5.6, 3.2, 3] : [far ? 6.4 : 7.6, far ? 4 : 4.6, 3];
  const disc = (cx, cy, d) => { const r = d / 2; for (let yy = Math.floor(cy - r); yy <= Math.ceil(cy + r); yy++) for (let xx = Math.floor(cx - r); xx <= Math.ceil(cx + r); xx++) if ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r + 0.3) g.set(xx, yy, col); };
  const seg = (i, k0 = 0, k1 = 1) => {
    const [ax, ay] = pts[i]; const [bx, by] = pts[i + 1];
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) || 1;
    for (let k = Math.round(k0 * n); k <= Math.round(k1 * n); k++) disc(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, wid[i] + ((wid[i + 1] - wid[i]) * k) / n);
  };
  if (sketch) {
    // Never painted: the thigh runs out in dry brush, and the rest is the painter's grey lines.
    seg(0, 0, 0.6);
    const [rx, ry] = paw;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i]; const [bx, by] = pts[i + 1];
      const a = i === 0 ? [ax + (bx - ax) * 0.6, ay + (by - ay) * 0.6] : [ax, ay];
      const w = i === 0 ? 3 : 2;
      sketchLine(Math.round(a[0] - w), Math.round(a[1]), Math.round(bx - 2), Math.round(by));
      sketchLine(Math.round(a[0] + w), Math.round(a[1]), Math.round(bx + 2), Math.round(by));
    }
    // the foot: a rounded pad, toes forward
    sketchLine(x1 - rx, y1 + ry, x1 + 1, y1 + ry); sketchLine(x1 - rx - 1, y1 + 1, x1 - rx - 1, y1 + ry - 1);
    sketchLine(x1 - rx, y1, x1 - 2, y1 - 1); sketchLine(x1 + 2, y1, x1 + 2, y1 + ry - 1);
    const [mx, my] = pts[2] ?? pts[1];
    sketchLine(Math.round(mx - 2), Math.round(my - 3), Math.round(mx + 2), Math.round(my - 2), TIGER.S);
    return;
  }
  for (let i = 0; i + 1 < pts.length; i++) seg(i);
  // Strokes of calligraphy across the upper leg (they go round it), the paper showing through.
  if (!far) {
    const [ax, ay] = pts[0]; const [bx, by] = pts[1];
    for (const k of hind ? [0.3, 0.62] : [0.45]) {
      const mx = Math.round(ax + (bx - ax) * k); const my = Math.round(ay + (by - ay) * k);
      const hw = hind ? 3 : 2;
      for (let d = -hw; d <= hw; d++) g.set(Math.round(mx + ny * d * -1 + nx * (1 - (d * d) / (hw * hw))), Math.round(my + nx * d + ny * (1 - (d * d) / (hw * hw))), d === hw ? TIGER.Q : TIGER.q);
    }
  }
  // The foot: a flat brushed wedge, longer than it is tall, the toes spread.
  const [rx, ry] = paw;
  g.poly([[x1 - rx - 1, y1 + ry], [x1 + 2, y1 + ry], [x1 + 2, y1 - 1], [x1 - rx + 1, y1 - 1]], col);
  g.line(x1 - rx, y1 + ry - 1, x1 + 1, y1 + ry - 1, INK[1]);
  // Hooked ink claws off the front of the foot.
  const fx = x1 - rx - 1;
  if (claws) {
    for (let k = 0; k < 3; k++) {
      const cy = y1 - 1 + k * 2;
      LATE.push([fx - 1, cy, TIGER.e], [fx - 2, cy, TIGER.e], [fx - 3, cy + 1, TIGER.e], [fx - 4, cy + 2, TIGER.G]);
    }
  } else {
    // Big hooked claws even standing: gold, curling down over the front of the foot.
    for (let k = 0; k < 2; k++) LATE.push([fx - k * 2, y1 + ry - 2, far ? TIGER.G : TIGER.e], [fx - 1 - k * 2, y1 + ry - 1, far ? TIGER.G : TIGER.e], [fx - 1 - k * 2, y1 + ry, far ? TIGER.G : TIGER.e]);
  }
}
// The head: a long hard wedge, heavy brow ridge, sharp ears laid back, a jaw that hangs low, a paper ruff jagged
// at the cheek. `mouth` 'shut' (a wide grin, fang tips showing) or 'open' (a snarl); `brows` 'down' or 'up'.
function tigerHead(g, { at: [hx, hy], mouth = 'shut', brows = 'down' }) {
  g.poly([[hx + 1, hy - 6], [hx + 9, hy - 14], [hx + 8, hy - 4]], TIGER.O);
  g.poly([[hx - 4, hy - 6], [hx + 1, hy - 15], [hx + 4, hy - 6]], TIGER.o);
  g.line(hx, hy - 12, hx + 1, hy - 8, INK[0]);
  // (redrawn curved) a round dome at the back, the brow sloping down a long narrowing muzzle, a shallow chin
  g.poly([[hx - 17, hy + 1], [hx - 16, hy - 2], [hx - 11, hy - 4], [hx - 7, hy - 7], [hx - 2, hy - 9], [hx + 4, hy - 9], [hx + 8, hy - 7], [hx + 11, hy - 3], [hx + 11, hy + 2], [hx + 7, hy + 7], [hx + 1, hy + 9], [hx - 5, hy + 8], [hx - 11, hy + 6], [hx - 16, hy + 4]], TIGER.o);
  // Grey ink washed over the brow.
  for (let y = hy - 9; y < hy - 5; y++) for (let x = hx - 12; x <= hx + 9; x++) if (g.get(x, y) === TIGER.o && roll(x * 3 + y) < 0.8) g.set(x, y, TIGER.w);
  // The bare paper of the jaw and muzzle, and the cheek ruff in jagged tufts pointing back.
  g.poly([[hx - 16, hy + 2], [hx - 7, hy + 2], [hx - 3, hy + 8], [hx - 11, hy + 6], [hx - 16, hy + 4]], TIGER.c);
  g.poly([[hx + 2, hy + 1], [hx + 14, hy - 1], [hx + 9, hy + 3], [hx + 17, hy + 6], [hx + 9, hy + 7], [hx + 13, hy + 13], [hx + 5, hy + 9], [hx + 3, hy + 13], [hx + 1, hy + 8]], TIGER.c);
  for (const [x, y] of [[hx + 4, hy + 5], [hx + 6, hy + 8], [hx + 3, hy + 3]]) g.set(x, y, TIGER.C);
  // Stripes: tapered slashes on the forehead and cheek.
  // (calligraphy: the paper showing through the ink)
  g.line(hx + 2, hy - 8, hx + 4, hy - 5, TIGER.q); g.set(hx + 3, hy - 8, TIGER.Q);
  g.line(hx + 10, hy - 2, hx + 5, hy + 1, TIGER.q); g.set(hx + 9, hy - 1, TIGER.Q);
  g.line(hx + 10, hy + 2, hx + 7, hy + 3, TIGER.Q);
  // The nose: an ink blot at the end of the snout.
  g.rect(hx - 17, hy - 1, 2, 2, TIGER.n);
  if (mouth === 'open') {
    // A snarl: the jaw dropped, dark inside, brushed fangs top and bottom.
    g.poly([[hx - 16, hy + 3], [hx - 2, hy + 3], [hx - 4, hy + 10], [hx - 9, hy + 11], [hx - 14, hy + 8]], TIGER.m);
    for (const fx of [hx - 14, hx - 7]) { g.rect(fx, hy + 3, 2, 2, TIGER.e); g.set(fx, hy + 5, TIGER.e); g.set(fx, hy + 6, TIGER.e); }
    for (const fx of [hx - 12, hx - 6]) { g.set(fx, hy + 8, TIGER.e); g.set(fx, hy + 7, TIGER.e); }
  } else {
    // A wide grin from the snout back under the eye, the corner turned up, fang tips hanging over the lip.
    g.line(hx - 16, hy + 3, hx - 3, hy + 4, TIGER.m); g.line(hx - 3, hy + 4, hx, hy + 1, TIGER.m);
    for (const fx of [hx - 13, hx - 7]) { g.set(fx, hy + 4, TIGER.e); g.set(fx, hy + 5, TIGER.e); }
    g.set(hx - 10, hy + 4, TIGER.e);
  }
  // Whiskers, each one flick of a dry brush.
  // (put on after the outline, so they stay hairs and the muzzle keeps its point)
  sketchLine(hx - 15, hy + 1, hx - 19, hy - 1, INK[2]); sketchLine(hx - 14, hy + 2, hx - 19, hy + 4, INK[2]);
  // The heavy brows: down and in (it means it), or up in a hard bar.
  if (brows === 'down') {
    g.line(hx - 13, hy - 9, hx - 7, hy - 6, TIGER.y); g.line(hx - 5, hy - 6, hx + 1, hy - 9, TIGER.y);
    g.thick(hx - 13, hy - 7, hx - 7, hy - 4, 2, INK[0]); g.thick(hx - 5, hy - 4, hx + 1, hy - 7, 2, INK[0]);
  }
  else { g.rect(hx - 13, hy - 8, 7, 2, INK[0]); g.rect(hx - 4, hy - 8, 6, 2, INK[0]); }
}
// The eyes: slanted slits of gold with pinprick pupils, still set too close. 'glare', 'wild' (wider, the pupils a
// dot), 'glint' (lit gold in the dark), 'shut' (a slanted ink stroke).
function tigerEyes(g, [hx, hy], eyes, dark = 0) {
  for (const ex of [hx - 10, hx - 4]) {
    if (eyes === 'shut') { g.line(ex - 1, hy - 3, ex + 2, hy - 2, INK[0]); continue; }
    const gold = eyes === 'glint' ? '#ffd860' : TIGER.a;
    g.rect(ex, hy - 3, 3, 1, gold); g.rect(ex - 1, hy - 2, 3, 1, gold);
    if (eyes === 'wild') { g.set(ex + 2, hy - 2, gold); g.rect(ex, hy - 4, 2, 1, gold); }
    g.set(ex + 1, hy - 3, eyes === 'glint' ? '#fff6c0' : INK[0]);
    if (eyes !== 'glint') g.set(ex, hy - 3, TIGER.A);
    if (eyes === 'glint') g.set(ex, hy - 2, '#3a2a10');
    // The lower lid, inked under it.
    g.line(ex - 1, hy - 1, ex + 2, hy - 1, INK[0]);
  }
}
// The whole tiger. `spine`: [x, top, bottom] points along the body, head end first, joined in one smooth line (so
// the back can rise over the shoulders, dip, and rise again over the haunch, and the belly tuck up to the hips). `ground`: the row its paws stand on (no drips there).
function bigTiger(w, h, { spine, legs, head, tail, eyes = 'glare', ground = null, dark = 0, drips = [], seed = 0 }) {
  const g = new Grid(w, h);
  LATE = [];
  SKETCH = [];
  tigerTail(g, tail, seed);
  for (const leg of legs.filter((l) => l.far)) tigerLeg(g, leg);
  // The body: painted as one mass, then washed by how far down each column it is.
  const B = '#010101';
  for (let i = 0; i + 1 < spine.length; i++) {
    const [ax, at, ab] = spine[i]; const [bx, bt, bb] = spine[i + 1];
    for (let x = ax; x <= bx; x++) {
      const k = (1 - Math.cos(((x - ax) / Math.max(1, bx - ax)) * Math.PI)) / 2;
      const top = Math.round(at + (bt - at) * k); const bot = Math.round(ab + (bb - ab) * k);
      for (let y = top; y <= bot; y++) g.set(x, y, B);
    }
  }
  // The neck: thick off the shoulders, dipping to the back of the skull.
  {
    const [sx0, st, sb] = spine[1];
    const [ax, ay] = [sx0 - 2, st + (sb - st) * 0.42];
    const [bx, by] = [head.at[0] + 6, head.at[1] + 1];
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) || 1;
    for (let k = 0; k <= n; k++) {
      const q = k / n; const r = 7.5 - q * 1.5;
      const cx = ax + (bx - ax) * q; const cy = ay + (by - ay) * q + Math.sin(q * Math.PI) * 1.5;
      for (let yy = Math.floor(cy - r); yy <= Math.ceil(cy + r); yy++) for (let xx = Math.floor(cx - r); xx <= Math.ceil(cx + r); xx++) if ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) g.set(xx, yy, B);
    }
  }
  const tops = [];
  for (let x = 0; x < w; x++) {
    let top = -1, bot = -1;
    for (let y = 0; y < h; y++) if (g.get(x, y) === B) { if (top < 0) top = y; bot = y; }
    tops[x] = [top, bot];
    if (top < 0) continue;
    const belly = 0.68 + roll(x * 0.5 + seed) * 0.1;
    for (let y = top; y <= bot; y++) {
      if (g.get(x, y) !== B) continue;
      const f = (y - top) / Math.max(1, bot - top);
      let c = f < 0.16 ? TIGER.w : f > belly ? TIGER.c : f > belly - 0.1 ? TIGER.y : TIGER.o;
      // Dry brush: streaks where the brush ran out and the paper shows, and darker wet pools of wash.
      if (f > 0.2 && f < belly && roll(y * 31 + Math.floor(x / 6) * 7 + seed) < 0.16) c = TIGER.y;
      if (f > 0.16 && f < belly - 0.1 && roll(Math.floor(x / 3) * 7 + Math.floor(y / 3) * 13 + seed) < 0.05) c = TIGER.O;
      if (f > belly && roll(x * 7 + y * 3 + seed) < 0.1) c = TIGER.C;
      g.set(x, y, c);
    }
  }
  // Stripes: little characters of calligraphy down the flank, the paper showing through the ink.
  let sx = -1;
  for (let x = 0; x < w; x++) if (tops[x][0] >= 0) { sx = x; break; }
  const body = [TIGER.o, TIGER.O, TIGER.y, TIGER.w, TIGER.c, TIGER.C];
  const put = (x, y, c) => { if (body.includes(g.get(x, y))) g.set(x, y, c); };
  // (redrawn curved) Each wraps round the body: one bowed down stroke off the spine, following the ribs (bowed
  // toward the head at the chest, toward the tail at the hips), with a cross tick and a foot.
  const [bx0, bx1] = [spine[1][0] - 4, spine[spine.length - 2][0] - 2];
  for (let x = bx0 + Math.floor(roll(seed) * 2), n = 0; sx >= 0 && x < bx1; x += 6 + Math.floor(roll(x + seed) * 2), n++) {
    const [top, bot] = tops[x];
    if (top < 0 || bot - top < 8) continue;
    const len = Math.round((bot - top) * (n % 2 ? 0.5 : 0.62));
    const bow = ((x - (bx0 + bx1) / 2) / (bx1 - bx0)) * 5;
    const lean = ((tops[Math.min(w - 1, x + 2)][0] - tops[Math.max(0, x - 2)][0]) || 0) * 0.5;
    const at = (k) => [Math.round(x + bow * Math.sin((k / len) * Math.PI) - (lean * k) / len), top + 2 + k];
    for (let k = 0; k <= len; k++) { const [px, py] = at(k); put(px, py, k > len * 0.75 ? TIGER.Q : TIGER.q); if (k < len * 0.4) put(px + 1, py, TIGER.q); }
    const [cx, cy] = at(Math.round(len * 0.35));
    put(cx - 2, cy, TIGER.q); put(cx - 1, cy, TIGER.q); put(cx + 2, cy - 1, TIGER.q);
    const [fx, fy] = at(len);
    if (n % 2) { put(fx - 1, fy + 1, TIGER.Q); put(fx + 1, fy + 1, TIGER.Q); } else { put(fx + (bow < 0 ? -1 : 1), fy + 1, TIGER.Q); put(fx + (bow < 0 ? -2 : 2), fy + 2, TIGER.Q); }
    if (n % 3 === 0) put(cx + 3, cy - 3, TIGER.q);
  }
  for (const leg of legs.filter((l) => !l.far)) tigerLeg(g, leg);
  tigerHead(g, head);
  g.outline(INK[0]);
  // The brush's weight: a second line of ink along the top where it pressed down, and the underside dry and broken.
  for (let x = 0; x < w; x++) {
    let y0 = -1;
    for (let y = 0; y < h; y++) if (g.get(x, y)) { y0 = y; break; }
    if (y0 > 0 && g.get(x, y0) === INK[0] && roll(x * 0.37 + seed) < 0.5) g.set(x, y0 - 1, INK[0]);
    let y1 = -1;
    for (let y = h - 1; y >= 0; y--) if (g.get(x, y)) { y1 = y; break; }
    if (y1 > 0 && g.get(x, y1) === INK[0] && (ground === null || y1 < ground - 2) && roll(x * 3.1 + seed) < 0.22) g.set(x, y1, INK[2]);
  }
  paperEdge(g, seed * 17 + 3, ground);
  for (const [x, y, c] of LATE) g.set(x, y, c);
  for (const [x, y, c] of SKETCH) g.set(x, y, c);
  // The outline is wet: it drips (never off the paws onto the floor it stands on).
  for (let x = 0; x < w; x++) {
    let bot = -1;
    for (let y = h - 1; y >= 0; y--) if (g.get(x, y) === INK[0] || g.get(x, y) === INK[2]) { bot = y; break; }
    if (bot < 0 || (ground !== null && bot >= ground - 1)) continue;
    const r = roll(x * 3.7 + seed + 50);
    if (r < 0.16) { const len = 1 + Math.floor(r * 14); for (let k = 1; k <= len; k++) g.set(x, bot + k, k === len ? '#3a3028' : INK[1]); }
  }
  for (const [x, y, len] of drips) for (let k = 0; k < len; k++) g.set(x, y + k, k === len - 1 ? INK[0] : INK[1]);
  // In the dark, everything but the eyes sinks toward the shadow.
  if (dark) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = g.get(x, y); if (c) g.set(x, y, mixHex(c, NIGHT, dark)); }
  tigerEyes(g, head.at, eyes, dark);
  return g.rows();
}
// (draft, 11 Dec 2026, redrawn after an old screen painting) The big tiger is now the battle drawing itself
// (src/data/art/ch7ScreenTiger.js, its ink form), drawn on each pose's own canvas so the sizes, ids and ground rows
// stay as they were. The old painter above (bigTiger and its parts) is kept but no longer used.
function inkTiger(w, h, dx, dy, o, dark = 0) {
  const rows = screenTigerPicture({ w, h, dx, dy, ...o });
  const g = new Grid(w, h);
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const c = SCREEN_TIGER_PALETTE[ch];
    if (!c || c.startsWith('rgba')) return;
    // in the dark everything but the eyes sinks toward the shadow
    g.set(x, y, dark && !'aA'.includes(ch) ? mixHex(c, NIGHT, dark) : c);
  }));
  return g.rows();
}
function hexRows(rows) {
  const g = new Grid(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => { const c = SCREEN_TIGER_PALETTE[ch]; if (c && !c.startsWith('rgba')) g.set(x, y, c); }));
  return g.rows();
}
// Standing, facing left (and its walk: `step` swings the legs). 92 x 57, paws on row 54.
function tigerStanding(step = 0) {
  return inkTiger(92, 57, -3, -4, { pose: 'prowl', brows: 0.2, stride: step ? 2.5 : 0, t: step * 0.5 });
}
// Low on the beam in the dark, about to spring: belly to the wood, head low, tail lashing. 100 x 100, paws on
// row 41 (with the actor on the beam's row it sits on the beam).
function tigerCrouch(lash = 0, eyes = 'glint') {
  return inkTiger(100, 100, 0, -17, { pose: 'stalk', brows: -0.6, eyes: eyes === 'shut' ? 'shut' : 'on', lash: 1, t: 0.25 + lash * 0.12 }, 0.7);
}
// Mid-pounce: stretched long, forepaws thrown out with the claws out, mouth wide, hind legs out behind. 118 x 60.
function tigerLeap(f = 0) {
  return inkTiger(118, 60, 6, -1, { pose: 'leap', mouth: 0.9, brows: -1, t: f * 0.3, drip: 0.6 });
}
// Landed over Bramble: a huge paw planted forward (on him), head down low, fangs out, ink running. 104 x 64,
// paws on row 61.
function tigerPin(f = 0) {
  return inkTiger(104, 64, 4, 3, { pose: 'pin', mouth: 0.7, brows: -1, claws: true, drip: 0.6 + f * 0.15, t: f * 0.25 });
}
// A drop of wet ink falling, and the splat it leaves on the boards.
function inkDrop() {
  const g = new Grid(5, 8);
  g.set(2, 1, INK[1]); g.rect(1, 2, 3, 2, INK[0]); g.rect(1, 4, 3, 2, INK[0]); g.set(2, 6, INK[0]); g.set(1, 3, INK[3]);
  return g.rows();
}
function inkSplat() {
  const g = new Grid(16, 10);
  g.oval(8, 6, 4, 2, INK[0]); g.set(6, 5, INK[2]);
  for (const [x, y] of [[2, 6], [13, 5], [4, 3], [12, 8], [14, 7], [3, 8]]) g.set(x, y, INK[1]);
  g.set(9, 4, '#3a3028');
  return g.rows();
}

// =====================================================================================================
// Inside the hall: a paper floor lamp, a wall painting, the far door, the boards' sheen, a paw print.
// =====================================================================================================
function floorLamp(flick = 0) {
  const g = new Grid(14, 30);
  // Four thin black legs, a paper box glowing warm, a little black cap.
  g.rect(3, 20, 1, 10, INK[0]); g.rect(10, 20, 1, 10, INK[0]); g.rect(3, 26, 8, 1, INK[1]);
  g.rect(2, 6, 10, 15, LAMP[1]); g.rect(3, 7, 8, 13, LAMP[2]);
  g.rect(6 + flick, 11, 2, 4, '#ffffff');
  g.rect(2, 6, 10, 1, INK[0]); g.rect(2, 20, 10, 1, INK[0]); g.rect(2, 6, 1, 15, INK[0]); g.rect(11, 6, 1, 15, INK[0]);
  g.rect(6, 6, 1, 15, INK[2]);
  g.rect(3, 4, 8, 2, INK[1]); g.rect(6, 2, 2, 2, INK[0]);
  g.outline(OUT);
  return g.rows();
}
function wallPainting(kind = 0) {
  const g = new Grid(32, 26);
  // A long faded panel in a thin black frame: cranes and a pine (or plum blossom on a branch), nearly gone.
  g.rect(1, 1, 30, 22, '#cfc29e');
  for (let y = 1; y < 23; y++) for (let x = 1; x < 31; x++) if (roll(x * 11 + y * 7 + kind) < 0.1) g.set(x, y, '#bfb08a');
  if (kind === 0) {
    for (const [cx, cy] of [[9, 9], [20, 13]]) {
      g.rect(cx - 3, cy, 6, 2, '#ecebe2'); g.set(cx + 3, cy - 1, '#ecebe2'); g.set(cx + 4, cy - 2, '#3a3028');
      g.set(cx + 4, cy - 3, '#c84a3a'); g.line(cx - 1, cy + 2, cx - 2, cy + 6, '#3a3028'); g.line(cx + 1, cy + 2, cx + 1, cy + 6, '#3a3028');
      g.set(cx - 3, cy + 1, '#3a3028');
    }
    g.line(26, 22, 28, 4, '#5e5040'); for (const y of [6, 10, 14]) g.rect(23, y, 7, 2, '#6e8060');
  } else {
    g.line(2, 18, 28, 6, '#5e4636'); g.line(12, 14, 16, 20, '#5e4636');
    for (const [x, y] of [[8, 15], [14, 12], [20, 10], [25, 8], [15, 19]]) { g.set(x, y - 1, '#e8a0b8'); g.set(x - 1, y, '#e8a0b8'); g.set(x + 1, y, '#f0c0d0'); g.set(x, y + 1, '#e8a0b8'); g.set(x, y, '#c86a84'); }
  }
  g.rect(0, 0, 32, 1, INK[0]); g.rect(0, 23, 32, 1, INK[0]); g.rect(0, 0, 1, 24, INK[0]); g.rect(31, 0, 1, 24, INK[0]);
  g.rect(4, 24, 24, 2, DARKWOOD[2]);
  return g.rows();
}
// (draft, 12 Dec 2026) Redrawn grand: the temple's own great doorway out to the bell (8 tiles wide, 48 high, on the back
// wall's lower row; the door is the two tiles in the middle of it). A curved, cusped hood of grey tiles over it on
// a gold-edged gable board with a gold ornament hanging at its peak; bracket sets on two heavy lacquered posts; a
// lintel with gold caps; the doors slid open on the evening (amber sky, the tops of far trees, the first step);
// a paper lantern on an iron bracket either side, lit (give the prop glows there). Kept in the hall's dim colours.
// (draft, 12 Dec 2026) Redrawn: it looked pasted on (a tiled hood on an indoor wall, poking up into the dark of the
// roof, and a black outline all round it like a cut-out). Now it's built into the wall: two heavy red posts set
// into the plaster, a thick lintel across at the wall's top beam, a carved lattice panel over the opening, the
// sliding leaves pushed back into the wall, and through it the evening: sky, the far ridge, the tops of the
// trees and the head of the steps going down. Warm light comes in round the posts. Nothing above the wall.
function farDoor() {
  const W = 128;
  const H = 48;
  const g = new Grid(W, H);
  const d0 = 40;
  const d1 = 88;
  const top = 23; // the top of the opening, under the lattice
  // The evening through the doorway: sky warm low down, the far ridge, the tree tops, the head of the steps.
  for (let y = top; y < H; y++) {
    const c = y < 27 ? '#f0b880' : y < 31 ? '#f4c890' : y < 34 ? '#f8d6a0' : '#f8d6a0';
    g.rect(d0, y, d1 - d0, 1, c);
  }
  for (let x = d0; x < d1; x++) {
    const r = 33 + Math.round(Math.sin(x * 0.21) * 1.5 + Math.sin(x * 0.5 + 1) * 0.8);
    g.rect(x, r, 1, H - r, x % 4 ? '#b07a8a' : '#a87084');
  }
  for (let x = d0; x < d1; x++) {
    const t = 37 + Math.round(Math.sin(x * 0.9) * 1.2 + roll(x + 70) * 1.6);
    g.rect(x, t, 1, H - t, roll(x + 71) < 0.3 ? '#7a4a5a' : '#6a4252');
    if (roll(x + 72) < 0.25) g.set(x, t, '#f6b0c6');
  }
  // The head of the steps going down, catching the last light.
  g.rect(d0 + 8, 42, d1 - d0 - 16, 6, STONE[2]);
  g.rect(d0 + 8, 42, d1 - d0 - 16, 1, STONE[5]);
  g.rect(d0 + 8, 45, d1 - d0 - 16, 1, STONE[1]);
  g.rect(d0 + 9, 46, d1 - d0 - 18, 1, STONE[4]);
  // The threshold: one long worn stone across the foot of the opening.
  g.rect(d0 - 2, 46, d1 - d0 + 4, 2, STONE[3]); g.rect(d0 - 2, 46, d1 - d0 + 4, 1, STONE[4]);
  // The sliding leaves, pushed back into the wall: their edges show at the sides of the opening.
  for (const x0 of [d0, d1 - 4]) {
    g.rect(x0, top, 4, H - top - 2, DARKWOOD[2]);
    g.rect(x0 + (x0 === d0 ? 3 : 0), top, 1, H - top - 2, DARKWOOD[4]);
    for (const y of [28, 36]) g.set(x0 + 1, y, GOLD[2]);
  }
  // The carved lattice panel over the opening (between lintel and door head): gold-brown fretwork, dark behind.
  g.rect(d0 - 2, 19, d1 - d0 + 4, 4, DARKWOOD[1]);
  for (let x = d0 - 1; x < d1 + 1; x++) {
    const k = (x - d0) % 6;
    if (k === 0 || k === 3) g.rect(x, 19, 1, 4, GOLD[0]);
    else if ((k === 1 || k === 5) && x % 2) g.set(x, 20, GOLD[1]);
    else if (k === 2 || k === 4) g.set(x, 21, GOLD[1]);
  }
  g.rect(d0 - 2, 22, d1 - d0 + 4, 1, DARKWOOD[3]);
  // The door head: a slim beam under the lattice.
  g.rect(d0 - 2, 22, d1 - d0 + 4, 1, VERM[1]);
  // The heavy posts, set into the plaster: lacquer worn dark, lit on the side the evening comes in by.
  for (const [x0, lit] of [[30, 1], [90, -1]]) {
    g.rect(x0, 16, 8, H - 16, VERM[1]);
    g.rect(x0 + 2, 16, 3, H - 16, VERM[2]);
    g.rect(lit > 0 ? x0 + 6 : x0, 16, 2, H - 16, VERM[3]);
    g.set(lit > 0 ? x0 + 7 : x0, 24, VERM[4]); g.rect(lit > 0 ? x0 + 7 : x0, 25, 1, 16, VERM[4]);
    g.rect(lit > 0 ? x0 : x0 + 7, 16, 1, H - 16, VERM[0]);
    for (const y of [26, 27, 40, 41]) g.rect(x0, y, 8, 1, y % 2 ? GOLD[1] : GOLD[3]);
    // Its foot on a stone.
    g.rect(x0 - 1, 45, 10, 3, STONE[2]); g.rect(x0 - 1, 45, 10, 1, STONE[4]);
    // A board of the wall between post and opening, in shade.
    g.rect(lit > 0 ? x0 + 8 : d1, 19, 2, H - 21, DARKWOOD[1]);
  }
  // The lintel: one thick beam across, flush with the wall's top beam, gold caps where it meets the posts.
  g.rect(26, 15, 76, 4, VERM[2]); g.rect(26, 15, 76, 1, VERM[3]); g.rect(26, 18, 76, 1, VERM[0]);
  for (const x0 of [30, 90]) { g.rect(x0, 15, 8, 4, GOLD[1]); g.rect(x0, 15, 8, 1, GOLD[4]); g.set(x0 + 3, 16, GOLD[5]); }
  for (let x = 40; x < 88; x += 8) g.set(x, 16, GOLD[2]);
  // Ends of the lintel cut back into the plaster (a shade line, not an outline).
  g.rect(25, 15, 1, 4, DARKWOOD[1]); g.rect(102, 15, 1, 4, DARKWOOD[1]);
  // The lanterns: paper on an iron bracket out from each post, lit.
  for (const [x, side] of [[13, -1], [114, 1]]) {
    const post = side < 0 ? 30 : 97;
    g.line(post, 17, x, 17, INK[1]); g.set(x, 18, INK[1]);
    g.rect(x - 4, 19, 9, 2, DARKWOOD[1]);
    g.rect(x - 4, 21, 9, 10, LAMP[0]); g.rect(x - 3, 22, 7, 8, LAMP[1]); g.rect(x - 1, 24, 3, 4, LAMP[2]);
    for (const y of [23, 26, 29]) g.rect(x - 4, y, 9, 1, LAMP[3]);
    g.rect(x - 4, 31, 9, 2, DARKWOOD[1]); g.set(x, 33, VERM[2]); g.set(x, 34, VERM[1]);
  }
  return g.rows();
}
function floorSheen() {
  const g = new Grid(32, 16);
  // Long soft streaks where the polished boards catch the lamps.
  for (const [x0, y, len] of [[3, 4, 18], [8, 9, 20], [1, 13, 12], [20, 12, 9]]) {
    for (let x = x0; x < x0 + len && x < 32; x++) if (roll(x * 3 + y) < 0.75) g.set(x, y, x % 4 === 0 ? '#6e5642' : '#5e4838');
  }
  return g.rows();
}
function inkPaw() {
  const g = new Grid(16, 16);
  g.oval(8, 10, 3, 2, INK[0]); g.set(6, 9, INK[1]); g.set(9, 12, '#3a3028');
  for (const [x, y] of [[4, 6], [7, 5], [10, 5], [12, 7]]) { g.rect(x, y, 2, 2, INK[0]); }
  g.set(13, 12, INK[1]); g.set(14, 13, INK[1]);
  return g.rows();
}

// =====================================================================================================
// THE BELL'S PULL ROPE: tied off and coiled on a short post (the caretakers' knot), untied, and pulled taut.
// =====================================================================================================
function ropePost(tied = true) {
  const g = new Grid(16, 26);
  g.rect(5, 6, 6, 18, OLDWOOD[1]); g.rect(5, 6, 2, 18, OLDWOOD[3]); g.rect(10, 6, 1, 18, OLDWOOD[0]);
  g.rect(4, 4, 8, 3, OLDWOOD[2]); g.rect(4, 4, 8, 1, OLDWOOD[3]);
  g.rect(3, 23, 10, 3, STONE[2]); g.rect(3, 23, 10, 1, STONE[4]);
  if (tied) {
    // Round and round the post, a knot, and the rest coiled at its foot.
    for (const y of [9, 11, 13]) { g.rect(4, y, 8, 1, ROPE[1]); g.set(4, y, ROPE[2]); g.set(11, y, ROPE[0]); }
    g.rect(11, 10, 2, 2, ROPE[2]); g.set(13, 11, ROPE[1]);
    g.oval(9, 22, 5, 1, ROPE[1]); g.oval(9, 22, 3, 1, ROPE[0]); g.rect(7, 21, 4, 1, ROPE[2]);
  } else {
    // Untied: only the worn groove the rope has made in the post.
    for (const y of [9, 11, 13]) g.rect(5, y, 6, 1, OLDWOOD[0]);
  }
  g.outline(OUT);
  mossOn(g, 0, 16, 880, 0.4);
  return g.rows();
}
// (draft, 12 Dec 2026) Redrawn: the pulled rope as it really runs. The pullers (five, on the row in front, facing the
// house) hold it at their waists, so from its loose tail behind the last of them it runs level through all their
// hands, then rises a little, taut, over the last two tiles to where it's tied round the log's back end. 7 tiles
// wide, 25 high: the level run is 10 px down from its top, the tie 5. `slack` lets it give a pixel or so.
function ropeTaut(slack = 0) {
  const g = new Grid(112, 25);
  const LEVEL = 10;
  const TIE = 5;
  const yAt = (x) => {
    if (x < 6) return LEVEL + Math.round(((6 - x) / 6) ** 2 * 4); // the tail, drooping behind the last pair of hands
    if (x < 78) return LEVEL + Math.round(Math.sin(((x - 6) / 72) * Math.PI) * slack * 1.5);
    const t = (x - 78) / 30;
    return Math.round(LEVEL - (LEVEL - TIE) * t);
  };
  for (let x = 0; x < 109; x++) {
    const y = yAt(x);
    const prev = x > 0 ? yAt(x - 1) : y;
    for (let yy = Math.min(y, prev); yy <= Math.max(y, prev); yy++) g.set(x, yy, ROPE[1]);
    g.set(x, y + 1, ROPE[0]);
    if ((x + y) % 3 === 0) g.set(x, y, ROPE[2]);
  }
  // The frayed end of the tail, and the knot round the log's end: two turns and the hitch.
  g.set(0, LEVEL + 4, ROPE[2]); g.set(1, LEVEL + 5, ROPE[1]);
  g.rect(105, TIE - 2, 3, 6, ROPE[1]); g.rect(108, TIE - 1, 2, 4, ROPE[0]); g.set(106, TIE - 2, ROPE[2]); g.set(106, TIE + 1, ROPE[2]);
  return g.rows();
}

// (draft, 12 Dec 2026) THE WAY DOWN from the bell: the three of you floating down over the valley on the wind, Ves
// under her open umbrella, you holding her hand (as from the Weathervane Shelf on), and (second pass, 12 Dec) Bramble
// holding your other hand, hanging on the end of the chain with his legs kicking, as in the whole-screen way down
// (petalVisions.js). Built from their own frames (Ves's floatHandA/B, your holdA/B, Bramble's dangle: his raised
// fist round your hand), so they match the rides in play. 'shp_trio_float': four frames, about 0.25 s each.
const HOLD_AT = { x: 16, y: 7 };
const BOOT_FIST = [4, 2];
const DANGLE = {
  a: [
    '.kCCk...........', '.kCCk...........', '.k33k....k.k.kk.', '.kU3k..kk-k-k33k', '.kU3k.k-+k+-+U3k', '.k3Ukk+-+++-+kk.',
    '.kU3k+-++++-+-k.', '.k3Uk++-+-+++-k.', '.kU3k+C+CC+C+Ck.', '.k3UkCCkCCCkCCk.', '.kU3kCCkCCCkCCk.', '.k3Uk*C*CCC*C*k.',
    '.kU3kkCCCUCCCkk.', '..kUU33U33U33k..', '..kk3U33U33UkUk.', '...k3U33U33UkUk.', '...kZUUZUUZUkCk.', '...kUkUkkUkZkCk.',
    '...kDDDDDwDDk...', '...kDwk..kDDk...', '...kDDk..kDDk...', '..k))Lk..k))Lk..',
  ],
  b: [
    '.kCCk...........', '.kCCk...........', '.k33k....k.k.kk.', '.kU3k..kk-k-k33k', '.kU3k.k-+k+-+U3k', '.k3Ukk+-+++-+kk.',
    '.kU3k+-++++-+-k.', '.k3Uk++-+-+++-k.', '.kU3k+C+CC+C+Ck.', '.k3UkCCkCCCkCCk.', '.kU3kCCkCCCkCCk.', '.k3Uk*C*CCC*C*k.',
    '.kU3kkCCCUCCCkk.', '..kUU33U33U33k..', '..kk3U33U33UkUk.', '...k3U33U33UkUk.', '...kZUUZUUZUkCk.', '...kUkUkkUkZkCk.',
    '...kDDDDDwDDk...', '...kDwk..kDDk...', '...kDDk...kDDk..', '..k))Lk...k))Lk.',
  ],
};
// Where Bramble's raised fist goes: round your right hand, the pixel out past your right side (row 14 of your frame).
const KID_AT = { x: HOLD_AT.x + 9, y: HOLD_AT.y + 15 };
export const SHP_TRIO_PARTS = { dangle: DANGLE, holdAt: HOLD_AT, bootFist: BOOT_FIST, kidAt: KID_AT };
function trioFloat(vesFrame, kick) {
  const ves = vesFrame ? VES_FRAMES.floatHandB : VES_FRAMES.floatHandA;
  const hero = vesFrame ? PLAYER_HANG_SPRITES.holdB : PLAYER_HANG_SPRITES.holdA;
  const kid = kick ? DANGLE.b : DANGLE.a;
  const g = new Grid(KID_AT.x + 16, KID_AT.y + kid.length);
  const lay = (rows, pal, ox, oy) => rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.' && pal[c]) g.set(ox + x, oy + y, pal[c]); }));
  lay(ves, VES_PALETTE, 0, 0);
  lay(hero, PLAYER_PALETTE, HOLD_AT.x, HOLD_AT.y);
  // Your right hand out to him, and his fist round it.
  g.set(HOLD_AT.x + 11, HOLD_AT.y + 14, PLAYER_PALETTE.k); g.set(HOLD_AT.x + 11, HOLD_AT.y + 15, PLAYER_PALETTE.s);
  lay(kid, BRAMBLE_PALETTE, KID_AT.x, KID_AT.y - 1 + (vesFrame ? 1 : 0));
  return g.rows();
}

// (draft, 12 Dec 2026) A PETAL GEYSER: warm air coming up the hillside in a column, full of petals, the way the wind
// geysers blow (windGeyser.js) but pink with the valley's blossom. 2 tiles wide, 80 high, its foot down in the drop;
// 'shp_petal_geyser' loops (12 frames, about 0.08 s each).
// (second pass, 12 Dec 2026) Soft, not streaky: a faint glow of warm air (see-through, brightest down its middle,
// widening and fading as it rises), a few pale wisps going straight up it, and petals riding it, each drifting
// gently from side to side and turning over as it goes. Everything moves a whole number of times round in the
// twelve frames, so the loop has no seam.
function petalGeyser(f) {
  const W = 32;
  const H = 80;
  const g = new Grid(W, H);
  const TAU = Math.PI * 2;
  const ph = (f / 12) * TAU;
  // The air: three see-through layers, the widest faintest; its middle sways a little.
  const AIR = ['rgba(255, 214, 228, 0.07)', 'rgba(255, 226, 236, 0.12)', 'rgba(255, 242, 246, 0.17)'];
  // (Its edges and its top thin out in an even scatter of pixels, the scatter riding up with the air.)
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 2; y < H - 2; y++) {
    const up = (H - y) / H;
    const fade = up > 0.45 ? Math.max(0, 1 - (up - 0.45) / 0.55) : 1;
    const cx = 16 + Math.sin(y * 0.07 + ph) * 1.2;
    const half = 2.5 + up * 8;
    for (let k = 0; k < 3; k++) {
      const hw = half * [1, 0.62, 0.3][k];
      for (let x = Math.round(cx - hw - 2); x <= Math.round(cx + hw + 2); x++) {
        const edge = Math.max(0, Math.min(1, (hw - Math.abs(x - cx)) / 2.2 + 0.5));
        const density = edge * (k === 0 ? fade : fade ** (1 + k));
        if (density <= BAYER[(x & 3) + (((y + f * 6) & 3) << 2)] / 16) continue;
        g.set(x, y, AIR[k]);
      }
    }
  }
  // Wisps: short pale lines going straight up the middle of it (each one goes once round the loop).
  for (let k = 0; k < 5; k++) {
    const y0 = H - 6 - ((k * 15 + f * 6) % (H - 10));
    const up = (H - y0) / H;
    const x = Math.round(16 + (roll(k * 7) - 0.5) * (4 + up * 10));
    const len = 4 + Math.round(roll(k * 9) * 4);
    for (let i = 0; i < len; i++) g.set(x, y0 + i, i === 0 ? 'rgba(255, 250, 252, 0.6)' : 'rgba(255, 244, 248, 0.32)');
  }
  // The puff where it comes up out of the drop: a soft swell, turning.
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + ph;
    const x = Math.round(16 + Math.cos(a) * (6 + (i % 3)));
    const y = Math.round(H - 4 + Math.sin(a) * 2);
    g.set(x, y, Math.sin(a) > 0 ? 'rgba(255, 236, 244, 0.55)' : 'rgba(255, 226, 238, 0.3)');
  }
  // Petals riding up it: slow ones once round the loop, quick ones twice; drifting side to side as they go,
  // turning over (a petal flat on, then edge on).
  for (let k = 0; k < 16; k++) {
    const step = k % 3 === 0 ? 12 : 6;
    const y = H - 5 - ((k * 11 + f * step) % (H - 10));
    const up = (H - y) / H;
    const x = Math.round(16 + Math.sin(y * 0.11 + k * 2.3) * (2 + up * 7));
    const turn = (f + k) % 4;
    const c = PETAL[k % 4];
    g.set(x, y, c);
    if (turn === 0) g.set(x + 1, y, PETAL[2]);
    else if (turn === 1) g.set(x, y - 1, PETAL[1]);
    else if (turn === 2) { g.set(x + 1, y, c); g.set(x + 1, y - 1, PETAL[2]); }
  }
  return g.rows();
}

// Nothing to see: collision behind big things.
const BODY = ['................'];

export const SHP_PROP_SPRITES = {
  shp_wish_board: wishBoard(0),
  shp_wish_board_seven: wishBoard(0, true),
  shp_hall_front: hallFront(),
  shp_screen: screen('gap'),
  shp_screen_faint: screen('faint'),
  shp_screen_folded: screenFolded(),
  shp_beam_span: beamSpan(),
  shp_tiger_lying: tigerOnBeam(0),
  shp_tiger: tigerStanding(0),
  shp_tiger_crouch: tigerCrouch(0),
  shp_tiger_crouch_shut: tigerCrouch(0, 'shut'),
  shp_tiger_leap: tigerLeap(0),
  shp_tiger_pin: tigerPin(0),
  shp_ink_drop: inkDrop(),
  shp_ink_splat: inkSplat(),
  shp_floor_lamp: floorLamp(0),
  shp_wall_painting: wallPainting(0),
  shp_wall_painting_b: wallPainting(1),
  shp_far_door: farDoor(),
  shp_floor_sheen: floorSheen(),
  shp_ink_paw: inkPaw(),
  shp_rope_post: ropePost(true),
  shp_rope_post_bare: ropePost(false),
  shp_rope_taut: ropeTaut(0),
  shp_trio_float: trioFloat(0, 0),
  shp_petal_geyser: petalGeyser(0),
  shp_body_3: BODY,
};

// --- Animations (named after the export: SHP_WISH_BOARD_SPRITES is 'shp_wish_board') ---
export const SHP_WISH_BOARD_SPRITES = frames([0, 0, 1, 2, 3, 3, 2, 1].map((t) => wishBoard(t)));
export const SHP_WISH_BOARD_SEVEN_SPRITES = frames([0, 0, 1, 2, 3, 3, 2, 1].map((t) => wishBoard(t, true)));
export const SHP_SCREEN_POSED_SPRITES = frames([screen('posed'), screen('posed')]);
export const SHP_SCREEN_FAINT_SPRITES = frames([screen('faint'), screen('faint')]);
export const SHP_SCREEN_FOLDING_SPRITES = frames([16, 13, 10, 7, 5, 3, 2].map((pw) => screenFolding(pw).rows()));
export const SHP_TIGER_LYING_SPRITES = frames([0, 1, 2, 1, 0, -1, -2, -1].map(tigerOnBeam));
export const SHP_TIGER_WALK_SPRITES = frames([tigerStanding(0), tigerStanding(1)]);
// (draft, 11 Dec 2026) The entrance: eyes open in the dark, the tail lashing; the pounce; pinning Bramble, dripping.
export const SHP_TIGER_CROUCH_SPRITES = frames([0, 1, 2, 1, 0, -1].map((l) => tigerCrouch(l)));
export const SHP_TIGER_CROUCH_SHUT_SPRITES = frames([0, 1, 0, -1].map((l) => tigerCrouch(l, 'shut')));
export const SHP_TIGER_LEAP_SPRITES = frames([tigerLeap(0), tigerLeap(1)]);
export const SHP_TIGER_PIN_SPRITES = frames([0, 1, 2, 3].map(tigerPin));
export const SHP_FLOOR_LAMP_SPRITES = frames([0, 0, 1, 0, -1, 0].map(floorLamp));
// The post once the caretaker's untied it (a two-frame hold, for the scene's stand-in).
export const SHP_ROPE_POST_BARE_SPRITES = frames([ropePost(false), ropePost(false)]);
export const SHP_ROPE_TAUT_SPRITES = frames([0, 0.3, 0.6, 0.3].map(ropeTaut));
// (draft, 12 Dec 2026) The way down: the three of you on the wind; the petal geysers coming up the hill.
export const SHP_TRIO_FLOAT_SPRITES = frames([[0, 0], [1, 0], [0, 1], [1, 1]].map(([v, k]) => trioFloat(v, k)));
export const SHP_PETAL_GEYSER_SPRITES = frames(Array.from({ length: 12 }, (_, f) => petalGeyser(f)));

export const SHP_FOOTPRINTS = {
  shp_wish_board: 3, shp_wish_board_seven: 3, shp_hall_front: 8, shp_screen: 6, shp_screen_faint: 6,
  shp_beam_span: 10, shp_wall_painting: 2, shp_wall_painting_b: 2, shp_far_door: 8, shp_floor_sheen: 2,
  shp_rope_taut: 7, shp_body_3: 3, shp_trio_float: 2, shp_petal_geyser: 2,
};
