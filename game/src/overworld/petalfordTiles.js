import { TILE_SIZE as T } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';

// How PETALFORD looks (chapter 7, area 2): the valley town, its streets, river and shrine steps, and
// inside the dojo hall. (draft, 7 December 2026)
//
// Out of doors a Petalford room is a blossom-valley room (`tileLook: 'blossom'`, so the grass, the
// cherries, the falling petals, the gusts and Mount Tsuki all come from blossomTiles.js and its
// friends) with `town: 'petalford'`. For those rooms this file draws a few letters the town's way:
//
//   .  the packed-earth street, swept (broom marks in it)        n  flagstones (the square, the dojo paths)
//   s  the shrine steps, grey stone, two treads a tile            i  the washing steps down to the river
//   l  raked gravel (the dojo garden): fine grey, raked in long waves
//   z  the arched bridge's deck (planks across the way you walk, lighter on the crown of the arch)
//   ~  the river: deeper than the valley's brook, flowing, petals riding it (solid)
//   E  the stone embankment: dressed grey blocks, a coping on top, wet and weedy at the waterline (solid)
//   A  a low stone wall: a capped wall of rounded stones; a run of them going up the screen shows its cap (solid)
//   Q  the bridge's rail: posts with bronze caps; along the downstream side the arch's face below it (solid)
//   e  a tiled roof, grey-blue clay tiles     7  the same in warm brown tiles    (solid)
//      A roof's top row is its ridge, its bottom row its eaves (round tile ends), and its ends are hipped
//      (cut back on a slant), so a row of houses never reads as boxes.
//   a  a house front: white plaster between dark timbers, board wainscot, a stone footing (solid)
//   w  the same with a window: a slatted or a paper lattice, warm behind it (solid)
//   8  a shut sliding door, latticed (solid)     6  an open shop front: a short curtain, shelves, a counter (solid)
//   D  a doorway you go in by: dark inside, a split curtain (noren) over its top half, a stone step
//
// Each house picks its plaster and its curtain colour from where it stands, so the street varies.
//
// Indoors (`indoors: true`) with `town: 'dojo'` (the dojo hall: red-lacquered posts and beams) or
// `town: 'house'` (the same in dark timber, for the shops and the inn):
//   #  the dark under the rafters          h  a wall: plaster, posts, a beam, board wainscot at the foot
//   o  the polished floor (long boards with a sheen across them)
//   r  tatami (straw mats with black borders)
//   I  a pillar, standing: red lacquer on a stone base (dark timber in a house)
//   D  the way out: a paper door slid open on the daylight
//
// tileset.js calls installPetalfordTiles after the blossom valley's, so for these rooms these are
// drawn instead; everywhere else the letters look as they always have.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

// (draft, 15 Dec 2026) Cherrywick, the festival town (`town: 'cherrywick'`), shares Petalford's letters (cherrywickTiles.js).
export const isPetalfordTown = (room) => (room?.town === 'petalford' || room?.town === 'cherrywick') && !room.indoors;
export const isPetalfordHall = (room) => Boolean(room?.indoors && (room.town === 'dojo' || room.town === 'house'));

// --- Palettes ---
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
const PETAL_DEEP = '#d8709a';
const EARTH = '#cbb08c';
const EARTH_HI = '#dcc4a2';
const EARTH_LO = '#b2966f';
const FLAG = ['#b8b2a6', '#c2bcb0', '#aea89c', '#bcb6aa'];
const FLAG_HI = '#d6d0c4';
const FLAG_LO = '#8a8478';
const MOSS = ['#6e9a4c', '#86b25c'];
const STEP = ['#c6c0b4', '#cec8bc', '#bfb9ad'];
const STEP_HI = '#e0dbd0';
const RISER = '#8a847a';
const RISER_LO = '#6e695f';
const GRAVEL = '#d4d1c9';
const GRAVEL_GROOVE = '#b6b2a8';
const GRAVEL_HI = '#e8e6e0';
const RIVER = '#4a94ba';
const RIVER_HI = '#7cc0de';
const RIVER_LO = '#377ba2';
const RIVER_DEEP = '#2c6688';
const BANK = ['#a29c92', '#968f86', '#aaa49a', '#9c968c'];
const BANK_HI = '#bdb7ad';
const BANK_LO = '#6e6962';
const BANK_JOINT = '#5e5a54';
const COPING = '#c6c0b6';
const WALLSTONE = ['#a8a298', '#b4aea4', '#9c968c', '#bab4a8'];
const MORTAR = '#6a655e';
const DECK = ['#a8784e', '#b4845a', '#9c6e46'];
const DECK_HI = '#d0a274';
const DECK_SEAM = '#5e3e26';
// (Patrick, 7 Dec) The bridges are bright vermilion: red rails, posts and side beams, bronze caps.
const RAIL = '#d8452e';
const RAIL_HI = '#f0704e';
const RAIL_LO = '#9a2a1c';
const BRONZE = '#c8a050';
const BRONZE_LO = '#8a6a2a';
const ROOF = {
  e: { base: '#5c6372', conv: '#78808e', hi: '#9ca4b2', trough: '#464c5a', course: '#3c414e', ridge: '#3a3f4a', ridgeHi: '#8a92a0', end: '#8890a0' },
  7: { base: '#8a5a44', conv: '#a6705a', hi: '#c88e70', trough: '#6c4230', course: '#5a3424', ridge: '#4e2e20', ridgeHi: '#b88468', end: '#b07c62' },
};
const PLASTER = ['#f1e8d6', '#ece5d8', '#efe0c6', '#e9e2d6'];
const PLASTER_LO = '#d4c8b2';
const TIMBER = '#4a3428';
const TIMBER_HI = '#6a4c3a';
const TIMBER_LO = '#33231b';
const BOARD = ['#5e4232', '#563c2c', '#664836'];
const FOOTING = ['#9a948a', '#a8a298', '#8e887e'];
const PAPER = '#f4ead0';
const GLOW = '#fbe2a8';
const DARK = '#2a1e1a';
// Curtain (noren) colours: indigo, madder red, green, brown, plum.
const NOREN = [['#33427a', '#24305a'], ['#b42e36', '#8a1e24'], ['#3e6a44', '#2c4e32'], ['#7a5a3a', '#5a4028'], ['#6a3a62', '#4c2846']];

// A few petals lying about on a tile.
function petals(ctx, x, y, tx, ty, salt, count) {
  for (let i = 0; i < count; i++) {
    const roll = hash(tx, ty, salt + i);
    const bx = x + rnd(tx, ty, salt + 20 + i, 15);
    const by = y + rnd(tx, ty, salt + 40 + i, 15);
    const c = pick(PETAL, roll);
    if (roll < 0.5) { px(ctx, c, bx, by, 2, 1); px(ctx, PETAL_DEEP, bx + 1, by + 1, 1, 1); } else { px(ctx, c, bx, by, 1, 2); px(ctx, PETAL[2], bx, by, 1, 1); }
  }
}

// =====================================================================
// OUT OF DOORS
// =====================================================================

// The street: packed earth, swept smooth, broom marks in it, a pebble, a petal or two.
function street(ctx, x, y, tx, ty) {
  px(ctx, EARTH, x, y, T, T);
  for (let i = 0; i < 7; i++) px(ctx, i % 3 ? EARTH_HI : EARTH_LO, x + rnd(tx, ty, 10 + i, 15), y + rnd(tx, ty, 20 + i, 15), i % 3 ? 1 : 2, 1);
  // Broom marks: a few short sweeps, curved, lighter where the twigs dragged.
  if (hash(tx, ty, 30) < 0.4) {
    const bx = x + 2 + rnd(tx, ty, 31, 8);
    const by = y + 3 + rnd(tx, ty, 32, 9);
    for (let k = 0; k < 3; k++) {
      px(ctx, EARTH_HI, bx + k * 2, by + k, 3, 1);
      px(ctx, EARTH_LO, bx + k * 2 + 1, by + k + 2, 3, 1);
    }
  }
  if (hash(tx, ty, 34) < 0.22) {
    const sx = x + 2 + rnd(tx, ty, 35, 11);
    const sy = y + 2 + rnd(tx, ty, 36, 11);
    px(ctx, '#9a8a72', sx, sy + 1, 3, 1);
    px(ctx, '#e6dccb', sx, sy, 2, 1);
  }
  petals(ctx, x, y, tx, ty, 40, rnd(tx, ty, 39, 3));
}

// Flagstones: big granite slabs of all lengths laid in courses that run on across the tiles (so the
// joints never line up with the tile grid), a few split, moss in some joints, petals.
// Where along course `c` its joints fall: slab k runs from joint(k) to joint(k + 1), 6 to 22 px long.
const joint = (k, c, salt, step) => k * step + Math.floor(hash(k, c, salt) * (step - 4)) - Math.floor((step - 4) / 2);
function coursed(ctx, x, y, tx, ty, { course, step, salt, colors, hi, lo, gap }) {
  px(ctx, gap, x, y, T, T);
  for (let Y = y; Y < y + T; Y += 0) {
    const c = Math.floor(Y / course);
    const top = c * course;
    const y0 = Math.max(Y, top);
    const y1 = Math.min(y + T, top + course);
    const shift = Math.floor(hash(c, 0, salt + 1) * step);
    let k = Math.floor((x - shift) / step) - 1;
    for (; ; k++) {
      const a = joint(k, c, salt, step) + shift;
      const b = joint(k + 1, c, salt, step) + shift;
      if (a >= x + T) break;
      if (b <= x) continue;
      const l = Math.max(a + 1, x);
      const r = Math.min(b, x + T);
      if (r <= l) continue;
      const col = pick(colors, hash(k, c, salt + 2));
      px(ctx, col, l, y0, r - l, y1 - y0);
      // Lit along the slab's top edge, shaded along its foot; the corners worn round.
      if (top + 1 >= y0 && top + 1 < y1) px(ctx, hi, Math.max(l, a + 2), top + 1, Math.max(0, Math.min(r, b - 1) - Math.max(l, a + 2)), 1);
      if (top + course - 1 >= y0 && top + course - 1 < y1) px(ctx, lo, l, top + course - 1, r - l, 1);
      if (a + 1 >= x && a + 1 < x + T) { if (top + 1 >= y0 && top + 1 < y1) px(ctx, gap, a + 1, top + 1); }
    }
    Y = y1;
  }
}
function flags(ctx, x, y, tx, ty) {
  coursed(ctx, x, y, tx, ty, { course: 8, step: 14, salt: 50, colors: FLAG, hi: FLAG_HI, lo: '#9e988c', gap: FLAG_LO });
  // A crack across a slab, moss in a joint.
  if (hash(tx, ty, 52) < 0.2) { const cx = x + 3 + rnd(tx, ty, 53, 9); const cy = y + 2 + rnd(tx, ty, 54, 9); px(ctx, FLAG_LO, cx, cy, 2, 1); px(ctx, FLAG_LO, cx + 2, cy + 1, 2, 1); }
  if (hash(tx, ty, 55) < 0.3) px(ctx, MOSS[rnd(tx, ty, 56, 2)], x + rnd(tx, ty, 57, 15), y + (hash(tx, ty, 58) < 0.5 ? 7 : 15), 2, 1);
  petals(ctx, x, y, tx, ty, 60, rnd(tx, ty, 59, 2));
}

// Stone steps: two treads to a tile, each with its riser in shadow below, worn paler in the middle
// where feet go; stone cheeks at the sides of the flight; moss in the corners; petals on the treads.
function steps(ctx, x, y, tx, ty, room, wet = false) {
  const tread = wet ? ['#a8a49c', '#b0aca4', '#a29e96'] : STEP;
  const hi = wet ? '#c8c4bc' : STEP_HI;
  const riser = wet ? '#6e6a64' : RISER;
  const riserLo = wet ? '#555149' : RISER_LO;
  const same = (c) => c === (wet ? 'i' : 's');
  for (let k = 0; k < 2; k++) {
    const sy = y + k * 8;
    px(ctx, pick(tread, hash(tx, ty * 2 + k, 70)), x, sy, T, 5);
    px(ctx, hi, x, sy, T, 1);
    // Worn paler in the middle of the flight.
    if (same(at(room, tx - 1, ty)) && same(at(room, tx + 1, ty))) px(ctx, hi, x + 3, sy + 2, 10, 1);
    px(ctx, riser, x, sy + 5, T, 2);
    px(ctx, riserLo, x, sy + 7, T, 1);
    // Joints between the stones of a tread.
    const j = 4 + rnd(tx, ty * 2 + k, 71, 8);
    px(ctx, riserLo, x + j, sy + 1, 1, 4);
  }
  // Stone cheeks where the flight ends at the sides.
  for (const side of [-1, 1]) {
    if (same(at(room, tx + side, ty))) continue;
    const cx = side < 0 ? x : x + T - 3;
    px(ctx, '#a29c90', cx, y, 3, T);
    px(ctx, '#bcb6aa', cx + (side < 0 ? 0 : 1), y, 2, T);
    px(ctx, '#7e786e', side < 0 ? cx + 2 : cx, y, 1, T);
    if (hash(tx, ty, 72 + side) < 0.5) px(ctx, MOSS[1], cx, y + 4 + rnd(tx, ty, 74, 8), 2, 2);
  }
  if (wet) {
    // Wet sheen; and where the steps go into the river, the water over the last tread.
    px(ctx, 'rgba(180, 220, 240, 0.25)', x + 2, y + 2, 8, 1);
    if (at(room, tx, ty + 1) === '~') {
      px(ctx, RIVER, x, y + 11, T, 5);
      px(ctx, RIVER_HI, x + 2 + rnd(tx, ty, 75, 6), y + 12, 5, 1);
      px(ctx, '#ffffff', x + rnd(tx, ty, 76, 12), y + 11, 3, 1);
    }
  } else {
    for (let i = 0; i < 2; i++) if (hash(tx, ty, 77 + i) < 0.6) px(ctx, pick(PETAL, hash(tx, ty, 79 + i)), x + 2 + rnd(tx, ty, 81 + i, 12), y + i * 8 + 1 + rnd(tx, ty, 83 + i, 3), 2, 1);
  }
}

// Raked gravel: fine grey, raked into long gentle waves that run on across the tiles; a petal or two
// lying on it, and a kerb of small dark stones where it meets anything else.
function gravel(ctx, x, y, tx, ty, room) {
  px(ctx, GRAVEL, x, y, T, T);
  for (let i = 0; i < T; i++) {
    const X = x + i;
    const wave = Math.round(Math.sin(X / 9) * 1.3);
    for (let j = 0; j < T; j++) {
      const v = (((y + j + wave) % 4) + 4) % 4;
      if (v === 0) px(ctx, GRAVEL_GROOVE, X, y + j);
      else if (v === 1) px(ctx, GRAVEL_HI, X, y + j);
    }
  }
  for (let i = 0; i < 5; i++) px(ctx, i % 2 ? '#c4c0b6' : '#f2f0ea', x + rnd(tx, ty, 90 + i, 16), y + rnd(tx, ty, 95 + i, 16));
  if (hash(tx, ty, 100) < 0.3) px(ctx, pick(PETAL, hash(tx, ty, 101)), x + rnd(tx, ty, 102, 14), y + rnd(tx, ty, 103, 14), 2, 1);
  // The kerb.
  const other = (c) => c !== 'l' && c !== null;
  if (other(at(room, tx, ty - 1))) { px(ctx, '#8a857c', x, y, T, 1); px(ctx, '#a6a196', x, y + 1, T, 1); }
  if (other(at(room, tx, ty + 1))) { px(ctx, '#a6a196', x, y + T - 2, T, 1); px(ctx, '#8a857c', x, y + T - 1, T, 1); }
  if (other(at(room, tx - 1, ty))) { px(ctx, '#8a857c', x, y, 1, T); px(ctx, '#a6a196', x + 1, y, 1, T); }
  if (other(at(room, tx + 1, ty))) { px(ctx, '#a6a196', x + T - 2, y, 1, T); px(ctx, '#8a857c', x + T - 1, y, 1, T); }
}

// --- The river ---
const isRiverish = (c) => c === '~' || c === 'Q' || c === 'z';
function riverFlowsAcross(room, tx, ty) {
  let across = 0;
  let down = 0;
  for (let k = 1; k <= 3; k++) {
    if (isRiverish(at(room, tx - k, ty))) across++;
    if (isRiverish(at(room, tx + k, ty))) across++;
    if (isRiverish(at(room, tx, ty - k))) down++;
    if (isRiverish(at(room, tx, ty + k))) down++;
  }
  return across >= down;
}
const riverPink = () => (WORLD_STATE.seenScenes ?? []).includes('pf_party_over');
function river(ctx, x, y, tx, ty, room) {
  px(ctx, RIVER, x, y, T, T);
  const across = riverFlowsAcross(room, tx, ty);
  // Long flowing streaks, running with the current and on from tile to tile.
  for (let k = 0; k < 4; k++) {
    if (hash(tx, ty, 109 + k) < (across ? 0.25 : 0.55)) continue;
    const lane = k * 4 + 1 + rnd(tx, ty, 105 + k, 2);
    const len = (across ? 4 : 2) + rnd(tx, ty, 110 + k, across ? 7 : 4);
    const start = rnd(tx, ty, 115 + k, T - 2);
    const col = k % 2 ? RIVER_HI : RIVER_LO;
    if (across) px(ctx, col, x + start, y + lane, Math.min(len, T - start), 1);
    else { px(ctx, col, x + lane, y + start, 1, Math.min(len, T - start)); if (k % 2) px(ctx, RIVER_HI, x + lane + 1, y + start + 1, 1, 1); }
  }
  if (hash(tx, ty, 120) < 0.35) px(ctx, '#ffffff', x + 2 + rnd(tx, ty, 121, 11), y + 2 + rnd(tx, ty, 122, 11), across ? 2 : 1, across ? 1 : 2);
  // Petals riding the current.
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 125 + i) < 0.5) px(ctx, pick(PETAL, hash(tx, ty, 127 + i)), x + rnd(tx, ty, 129 + i, 14), y + rnd(tx, ty, 131 + i, 14), 2, 1);
  // (draft, 11 Dec 2026) After the bell every tree in the valley let go at once: from the morning after the party
  // (pf_party_over) the river is pink from bank to bank, all of it going one way (scene 1.45).
  if (riverPink()) {
    px(ctx, 'rgba(246, 160, 196, 0.72)', x, y, T, T);
    for (let i = 0; i < 16; i++) {
      const lx = x + rnd(tx, ty, 300 + i, 15);
      const ly = y + rnd(tx, ty, 340 + i, 15);
      px(ctx, pick(PETAL, hash(tx, ty, 380 + i)), lx, ly, across ? 2 : 1, across ? 1 : 2);
      if (i % 4 === 0) px(ctx, PETAL_DEEP, lx + (across ? 2 : 0), ly + (across ? 0 : 2), 1, 1);
    }
    if (hash(tx, ty, 420) < 0.5) px(ctx, '#fff4f8', x + rnd(tx, ty, 421, 12), y + rnd(tx, ty, 422, 13), 3, 1);
  }
  // Deep shade under a bank or wall on the near (upper) side, and under the bridge.
  const above = at(room, tx, ty - 1);
  if (above === 'E' || above === 'A') { px(ctx, RIVER_DEEP, x, y, T, 3); px(ctx, RIVER_LO, x, y + 3, T, 1); }
  if (above === 'Q' || above === 'z') px(ctx, 'rgba(20, 50, 70, 0.35)', x, y, T, 5);
}

// The stone embankment: dressed blocks in courses, a coping on the top course, weed and a wet line
// at the waterline, now and then an iron mooring ring.
function embankment(ctx, x, y, tx, ty, room) {
  coursed(ctx, x, y, tx, ty, { course: 6, step: 13, salt: 140, colors: BANK, hi: BANK_HI, lo: BANK_LO, gap: BANK_JOINT });
  const above = at(room, tx, ty - 1);
  const below = at(room, tx, ty + 1);
  if (above !== 'E') {
    // The coping: a flat lip of paler stone with the street's petals blown on to it.
    px(ctx, COPING, x, y, T, 3);
    px(ctx, '#ddd8ce', x, y, T, 1);
    px(ctx, BANK_LO, x, y + 3, T, 1);
    for (let i = 0; i < 3; i++) if (hash(tx, ty, 145 + i) < 0.5) px(ctx, pick(PETAL, hash(tx, ty, 148 + i)), x + rnd(tx, ty, 151 + i, 14), y + 1, 2, 1);
  }
  if (below === '~' || below === 'Q') {
    px(ctx, '#5e6a66', x, y + T - 3, T, 3);
    for (let i = 0; i < 5; i++) px(ctx, MOSS[i % 2], x + rnd(tx, ty, 155 + i, 15), y + T - 3 - (i % 2), 1, 2);
  }
  if (hash(tx, ty, 160) < 0.25) px(ctx, MOSS[1], x + rnd(tx, ty, 161, 13), y + 5 + rnd(tx, ty, 162, 6), 2, 1);
  if (hash(tx, ty, 163) < 0.06 && above !== 'E') {
    const rx = x + 5 + rnd(tx, ty, 164, 5);
    px(ctx, '#3a3634', rx, y + 6, 4, 1); px(ctx, '#3a3634', rx, y + 9, 4, 1); px(ctx, '#3a3634', rx, y + 6, 1, 4); px(ctx, '#3a3634', rx + 3, y + 6, 1, 4);
    px(ctx, '#6e6662', rx + 1, y + 6, 2, 1);
  }
}

// A low stone wall: rounded field stones in mortar under a flat cap. A wall running up the screen
// (more wall below) shows only its cap from above.
function lowWall(ctx, x, y, tx, ty, room, floor) {
  floor(ctx, x, y, tx, ty, room);
  const isW = (c) => c === 'A';
  const capOnly = isW(at(room, tx, ty + 1));
  const lEnd = !isW(at(room, tx - 1, ty)) && !isW(at(room, tx, ty - 1)) && !capOnly;
  const rEnd = !isW(at(room, tx + 1, ty)) && !isW(at(room, tx, ty - 1)) && !capOnly;
  const faceTop = capOnly ? T : 5;
  const faceBottom = capOnly ? T : 13;
  // The face of stones.
  if (!capOnly) {
    px(ctx, MORTAR, x, y + faceTop, T, faceBottom - faceTop);
    for (let row = 0; row < 2; row++) {
      const ry = y + faceTop + row * 4;
      const shift = (row + tx) % 2 ? 2 : 0;
      for (let sx = -shift; sx < T; sx += 5) {
        const l = Math.max(0, sx);
        const r = Math.min(T, sx + 4);
        if (r - l < 1) continue;
        const c = pick(WALLSTONE, hash(tx * 4 + Math.floor((sx + 5) / 5), ty * 2 + row, 170));
        px(ctx, c, x + l, ry + 1, r - l, 2);
        px(ctx, c, x + l + (l > 0 ? 1 : 0), ry, Math.max(1, r - l - 1), 1);
        px(ctx, '#d0cac0', x + l + 1, ry, 1, 1);
      }
    }
    px(ctx, 'rgba(30, 24, 30, 0.3)', x, y + faceBottom, T, 2);
  }
  // The cap: flat stones, joints, a lit front edge.
  const capH = capOnly ? T : faceTop;
  px(ctx, '#aaa49a', x, y, T, capH);
  px(ctx, '#c4beb4', x + 1, y + 1, T - 2, capH - 2);
  for (let k = 3 + rnd(tx, ty, 172, 3); k < T; k += 6) px(ctx, '#8e887e', x + k, y, 1, capH);
  if (!capOnly) px(ctx, '#dcd6cc', x, y + capH - 1, T, 1);
  if (capOnly) { px(ctx, '#8e887e', x, y, 1, T); px(ctx, '#8e887e', x + T - 1, y, 1, T); }
  if (hash(tx, ty, 174) < 0.3) px(ctx, MOSS[rnd(tx, ty, 175, 2)], x + rnd(tx, ty, 176, 12), y + 1, 3, 1);
  if (hash(tx, ty, 177) < 0.4) px(ctx, pick(PETAL, hash(tx, ty, 178)), x + 2 + rnd(tx, ty, 179, 11), y + 2, 2, 1);
  // Rounded off at a free end (the ground shows in the corner).
  if (lEnd) { floorBit(ctx, floor, x, y, tx, ty, room, 0, 0, 2, 2); floorBit(ctx, floor, x, y, tx, ty, room, 0, 2, 1, 1); }
  if (rEnd) { floorBit(ctx, floor, x, y, tx, ty, room, T - 2, 0, 2, 2); floorBit(ctx, floor, x, y, tx, ty, room, T - 1, 2, 1, 1); }
}
// Paint the floor back over a little rectangle of a tile (to round a corner off).
function floorBit(ctx, floor, x, y, tx, ty, room, dx, dy, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + dx, y + dy, w, h);
  ctx.clip();
  floor(ctx, x, y, tx, ty, room);
  ctx.restore();
}

// --- The arched bridge ---
// Which way you cross it, and how far along the span this tile is (0..1 at each pixel).
function deckRun(room, tx, ty, letters) {
  const on = (c) => letters.includes(c);
  let l = 0; while (on(at(room, tx - l - 1, ty))) l++;
  let r = 0; while (on(at(room, tx + r + 1, ty))) r++;
  let u = 0; while (on(at(room, tx, ty - u - 1))) u++;
  let d = 0; while (on(at(room, tx, ty + d + 1))) d++;
  return { l, r, u, d };
}
const crown = (t) => Math.sin(Math.max(0, Math.min(1, t)) * Math.PI);
function deck(ctx, x, y, tx, ty, room) {
  const { l, r, u, d } = deckRun(room, tx, ty, 'zQ');
  const across = l + r >= u + d;
  const span = across ? (l + r + 1) * T : (u + d + 1) * T;
  const start = across ? (tx - l) * T : (ty - u) * T;
  // Planks laid across the way you walk, each its own shade, darker seams; the crown of the arch
  // catches the light.
  for (let k = 0; k < T; k += 4) {
    const c = pick(DECK, hash(across ? tx * 4 + k / 4 : tx, across ? ty : ty * 4 + k / 4, 180));
    if (across) { px(ctx, c, x + k, y, 3, T); px(ctx, DECK_SEAM, x + k + 3, y, 1, T); px(ctx, DECK_HI, x + k, y, 1, T); }
    else { px(ctx, c, x, y + k, T, 3); px(ctx, DECK_SEAM, x, y + k + 3, T, 1); px(ctx, DECK_HI, x, y + k, T, 1); }
  }
  for (let i = 0; i < T; i++) {
    const t = ((across ? x : y) + i - start) / span;
    const lift = crown(t);
    if (lift > 0.75) {
      ctx.fillStyle = `rgba(255, 240, 210, ${((lift - 0.75) * 0.9).toFixed(3)})`;
      if (across) ctx.fillRect(x + i, y, 1, T); else ctx.fillRect(x, y + i, T, 1);
    } else if (lift < 0.35) {
      ctx.fillStyle = `rgba(40, 20, 10, ${((0.35 - lift) * 0.5).toFixed(3)})`;
      if (across) ctx.fillRect(x + i, y, 1, T); else ctx.fillRect(x, y + i, T, 1);
    }
  }
  // Nail heads, a petal.
  if (hash(tx, ty, 182) < 0.5) px(ctx, '#3a2a1e', x + 1 + rnd(tx, ty, 183, 3) * 4, y + 3 + rnd(tx, ty, 184, 9));
  if (hash(tx, ty, 185) < 0.6) px(ctx, pick(PETAL, hash(tx, ty, 186)), x + rnd(tx, ty, 187, 14), y + rnd(tx, ty, 188, 14), 2, 1);
  // Where the deck meets the land at its ends, a stone sill.
  if (across) {
    if (l === 0 && !isRiverish(at(room, tx - 1, ty))) { px(ctx, '#a8a296', x, y, 2, T); px(ctx, '#c8c2b6', x, y, 1, T); }
    if (r === 0 && !isRiverish(at(room, tx + 1, ty))) { px(ctx, '#a8a296', x + T - 2, y, 2, T); px(ctx, '#7e786e', x + T - 1, y, 1, T); }
  } else {
    if (u === 0 && !isRiverish(at(room, tx, ty - 1))) { px(ctx, '#c8c2b6', x, y, T, 1); px(ctx, '#a8a296', x, y + 1, T, 1); }
    if (d === 0 && !isRiverish(at(room, tx, ty + 1))) { px(ctx, '#a8a296', x, y + T - 2, T, 1); px(ctx, '#7e786e', x, y + T - 1, T, 1); }
  }
}
// A bronze-capped post (giboshi): the cap an onion of bronze.
function post(ctx, x, top, bottom, capped) {
  px(ctx, RAIL_LO, x - 1, top, 4, bottom - top);
  px(ctx, RAIL, x, top, 2, bottom - top);
  px(ctx, RAIL_HI, x, top, 1, bottom - top);
  if (capped) {
    px(ctx, BRONZE_LO, x - 1, top - 3, 4, 3);
    px(ctx, BRONZE, x, top - 3, 2, 2);
    px(ctx, BRONZE_LO, x, top - 4, 2, 1);
    px(ctx, '#f0d080', x, top - 3, 1, 1);
  }
}
// What a rail tile stands on, from the side away from the deck: 'E' (the embankment), '~' (the river)
// or null (the ground). Also tells the soft-edge pass (blossomTiles.js floorOf) to give the rail's
// water the same patches as the river round it.
export function railUnder(room, tx, ty) {
  const deckSide = at(room, tx - 1, ty) === 'z' ? -1 : at(room, tx + 1, ty) === 'z' ? 1 : 0;
  let outside;
  if (deckSide) outside = at(room, tx - deckSide, ty);
  else if (at(room, tx, ty + 1) === 'z') outside = at(room, tx, ty - 1);
  else if (at(room, tx, ty - 1) === 'z') outside = at(room, tx, ty + 1);
  else outside = at(room, tx - 1, ty) === '~' || at(room, tx + 1, ty) === '~' ? '~' : null;
  if (outside === 'E') return 'E';
  if (outside === '~') return '~';
  // Along a bridge that crosses the screen, the rail's ends sit over the water beside the run.
  if (!deckSide && (at(room, tx - 1, ty) === '~' || at(room, tx + 1, ty) === '~')) return '~';
  return null;
}
function rail(ctx, x, y, tx, ty, room, floor) {
  const deckBelow = at(room, tx, ty + 1) === 'z';
  const deckAbove = at(room, tx, ty - 1) === 'z';
  const deckSide = at(room, tx - 1, ty) === 'z' ? -1 : at(room, tx + 1, ty) === 'z' ? 1 : 0;
  // What's under it: the embankment where the bridge crosses it, else the water, else the ground.
  const under = railUnder(room, tx, ty);
  if (under === 'E') embankment(ctx, x, y, tx, ty, room);
  else if (under === '~') river(ctx, x, y, tx, ty, room);
  else floor(ctx, x, y, tx, ty, room);
  if (deckBelow || deckAbove) {
    // A rail along the bridge, rising over the crown of the arch.
    const { l, r } = deckRun(room, tx, ty, 'Q');
    const span = (l + r + 1) * T;
    const start = (tx - l) * T;
    const liftAt = (i) => Math.round(crown((x + i - start) / span) * 4);
    if (deckAbove) {
      // The downstream face: the bridge's side beam following the arch, the shadow of the arch under
      // it, and the stone feet where it meets the banks.
      for (let i = 0; i < T; i++) {
        const lift = liftAt(i);
        px(ctx, RAIL, x + i, y + 5 - lift, 1, 3);
        px(ctx, RAIL_HI, x + i, y + 5 - lift, 1, 1);
        px(ctx, RAIL_LO, x + i, y + 7 - lift, 1, 1);
        const t = (x + i - start) / span;
        if (t > 0.14 && t < 0.86) px(ctx, 'rgba(16, 40, 56, 0.45)', x + i, y + 8 - lift, 1, 8 + lift);
        else { px(ctx, '#9c968c', x + i, y + 8 - lift, 1, 8 + lift); if ((x + i) % 5 === 0) px(ctx, BANK_JOINT, x + i, y + 9, 1, 6); }
      }
    }
    // The handrail and its lower rail.
    const railTop = deckBelow ? 7 : 0;
    for (let i = 0; i < T; i++) {
      const lift = liftAt(i);
      px(ctx, RAIL_LO, x + i, y + railTop - lift + 2, 1, 1);
      px(ctx, RAIL, x + i, y + railTop - lift, 1, 2);
      px(ctx, RAIL_HI, x + i, y + railTop - lift, 1, 1);
      if (deckBelow) px(ctx, RAIL, x + i, y + railTop - lift + 5, 1, 1);
    }
    // Posts: at the ends (with bronze caps) and every other tile.
    const ends = l === 0 || r === 0;
    if (ends || (tx - (tx - l)) % 2 === 0) {
      const pxAt = l === 0 ? 1 : r === 0 ? T - 3 : 7;
      const lift = liftAt(pxAt);
      post(ctx, x + pxAt, y + railTop - lift - 1, y + (deckBelow ? T : 6) - lift, ends);
    }
    return;
  }
  // A rail beside a bridge you cross up the screen: its top bar running along, posts on it.
  const bx = deckSide < 0 ? x + 2 : x + T - 5;
  const { u, d } = deckRun(room, tx, ty, 'Q');
  // (A thin shadow of the rail on the water, not a dark band: the water round it carries on.)
  if (under === '~') px(ctx, 'rgba(16, 40, 56, 0.3)', deckSide < 0 ? x + 5 : bx - 2, y, 2, T);
  px(ctx, RAIL_LO, bx, y, 3, T);
  px(ctx, RAIL, bx, y, 2, T);
  px(ctx, RAIL_HI, bx, y, 1, T);
  const ends = u === 0 || d === 0;
  post(ctx, bx, y + 6, y + 12, ends);
}

// --- Roofs ---
const ROOF_LETTERS = 'e7';
function roof(kind) {
  const P = ROOF[kind];
  return (ctx, x, y, tx, ty, room, floor) => {
    const isR = (c) => ROOF_LETTERS.includes(c);
    let up = 0; while (isR(at(room, tx, ty - up - 1))) up++;
    let down = 0; while (isR(at(room, tx, ty + down + 1))) down++;
    let l = 0; while (isR(at(room, tx - l - 1, ty))) l++;
    let r = 0; while (isR(at(room, tx + r + 1, ty))) r++;
    const rows = up + down + 1;
    const H = rows * T;
    const hipL = l === 0;
    const hipR = r === 0;
    if (hipL || hipR || up === 0) floor(ctx, x, y, tx, ty, room);
    // The building this roof is on, so each house's tiles are a shade of its own.
    const seed = hash(tx - l, ty - up, 190);
    const shade = seed < 0.33 ? 'rgba(255, 255, 255, 0.06)' : seed < 0.66 ? null : 'rgba(0, 0, 0, 0.07)';
    for (let j = 0; j < T; j++) {
      const Y = up * T + j;
      // Hipped ends: the roof cut back on a slant, more at the top. The eaves' corners turn up.
      const slope = Math.round((1 - Y / H) * 11);
      const turn = down === 0 && j >= T - 3 ? T - 1 - j : 0;
      const x0 = hipL ? Math.max(slope, turn) : 0;
      const x1 = hipR ? T - Math.max(slope, turn) : T;
      if (x1 <= x0) continue;
      const Yg = y + j;
      for (let i = x0; i < x1; i++) {
        const X = x + i;
        const ch = ((X % 5) + 5) % 5;
        let c = ch < 2 ? P.conv : ch === 2 ? P.base : P.trough;
        if (ch === 0) c = P.hi;
        if (((Yg % 5) + 5) % 5 === 0) c = ch < 2 ? P.end : P.course;
        px(ctx, c, X, Yg);
      }
      // The hip's own ridge along the cut.
      if (hipL && x0 > 0 && x0 < T) { px(ctx, P.ridge, x + x0, Yg, 2, 1); px(ctx, P.ridgeHi, x + x0, Yg, 1, 1); }
      if (hipR && x1 < T && x1 > 0) px(ctx, P.ridge, x + x1 - 2, Yg, 2, 1);
    }
    if (shade) { ctx.fillStyle = shade; ctx.fillRect(x, y, T, T); }
    if (hipR) { ctx.fillStyle = 'rgba(20, 16, 30, 0.12)'; ctx.fillRect(x + 6, y, T - 6, T); }
    // The ridge along the top: a thick capped roll, a raised block (onigawara) at each end.
    if (up === 0) {
      const a = hipL ? 10 : 0;
      const b = hipR ? T - 10 : T;
      if (b > a) {
        px(ctx, P.ridge, x + a, y, b - a, 5);
        px(ctx, P.ridgeHi, x + a, y + 1, b - a, 1);
        px(ctx, P.course, x + a, y + 5, b - a, 1);
        for (let k = a + 1; k < b; k += 4) px(ctx, P.trough, x + k, y + 3, 1, 1);
      }
      if (hipL) { px(ctx, P.ridge, x + 8, y, 4, 6); px(ctx, P.ridgeHi, x + 9, y, 2, 1); px(ctx, P.end, x + 9, y + 2, 2, 2); }
      if (hipR) { px(ctx, P.ridge, x + T - 12, y, 4, 6); px(ctx, P.ridgeHi, x + T - 11, y, 2, 1); px(ctx, P.end, x + T - 11, y + 2, 2, 2); }
    }
    // The eaves: a row of round tile ends, and the dark under them.
    if (down === 0) {
      const a = hipL ? 2 : 0;
      const b = hipR ? T - 2 : T;
      px(ctx, P.ridge, x + a, y + T - 4, b - a, 4);
      for (let i = a; i < b; i++) {
        const ch = (((x + i) % 5) + 5) % 5;
        if (ch < 3) px(ctx, ch === 1 ? P.ridgeHi : P.end, x + i, y + T - 4 + (ch === 1 ? 0 : 1), 1, ch === 1 ? 3 : 2);
      }
      px(ctx, '#1e1a22', x + a, y + T - 1, b - a, 1);
    }
    // Petals blown on to the tiles, a cushion of moss on the old ones.
    for (let i = 0; i < 4; i++) if (hash(tx, ty, 200 + i) < 0.55) {
      const bx = x + 2 + rnd(tx, ty, 205 + i, 12);
      const by = y + 2 + rnd(tx, ty, 210 + i, 10);
      if (hipL && bx - x < 10 && up === 0) continue;
      if (hipR && bx - x > 6 && up === 0) continue;
      px(ctx, pick(PETAL, hash(tx, ty, 215 + i)), bx, by, 2, 1);
    }
    if (hash(tx, ty, 220) < 0.1 && up > 0) px(ctx, MOSS[0], x + 4 + rnd(tx, ty, 221, 8), y + 6, 3, 2);
  };
}

// --- House fronts ---
const WALL_LETTERS = 'aw86D';
const isWallish = (c) => WALL_LETTERS.includes(c ?? ' ');
// The house a wall tile belongs to (for its colours), and where in its front this tile is.
function houseOf(room, tx, ty) {
  let l = 0; while (isWallish(at(room, tx - l - 1, ty))) l++;
  let r = 0; while (isWallish(at(room, tx + r + 1, ty))) r++;
  let bottom = ty; while (isWallish(at(room, tx, bottom + 1))) bottom++;
  const seed = hash(tx - l, bottom, 230);
  return { l, r, seed, upper: bottom > ty, underRoof: ROOF_LETTERS.includes(at(room, tx, ty - 1) ?? ' ') };
}
function wallBase(ctx, x, y, tx, ty, room) {
  const h = houseOf(room, tx, ty);
  const plaster = PLASTER[Math.floor(h.seed * PLASTER.length)];
  px(ctx, plaster, x, y, T, T);
  // Weathering: a soft darker bloom low on the plaster.
  if (hash(tx, ty, 231) < 0.4) px(ctx, PLASTER_LO, x + 3 + rnd(tx, ty, 232, 8), y + 7, 3, 1);
  // Beam under the eaves (or the floor beam of the storey above).
  px(ctx, TIMBER, x, y, T, 3);
  px(ctx, TIMBER_HI, x, y, T, 1);
  if (!h.upper) {
    // Wainscot of boards, and the stone footing.
    for (let k = 0; k < T; k += 3) {
      px(ctx, pick(BOARD, hash(tx * 6 + k, ty, 233)), x + k, y + 9, 3, 5);
      px(ctx, TIMBER_LO, x + k + 2, y + 9, 1, 5);
    }
    px(ctx, TIMBER, x, y + 8, T, 1);
    for (let k = 0; k < T; k += 5) px(ctx, pick(FOOTING, hash(tx * 4 + k, ty, 234)), x + k, y + 14, 5, 2);
    px(ctx, '#6e695f', x, y + T - 1, T, 1);
    for (let i = 0; i < 2; i++) if (hash(tx, ty, 235 + i) < 0.5) px(ctx, pick(PETAL, hash(tx, ty, 237 + i)), x + rnd(tx, ty, 239 + i, 14), y + 14, 2, 1);
  } else {
    // An upper storey: plaster with a beam along its foot too.
    px(ctx, TIMBER, x, y + 13, T, 3);
    px(ctx, TIMBER_HI, x, y + 13, T, 1);
  }
  // Posts: at the house's ends and every other tile.
  const postAt = (dx) => { px(ctx, TIMBER, x + dx, y, 2, T); px(ctx, TIMBER_HI, x + dx, y, 1, T); };
  if (h.l === 0 || h.l % 2 === 0) postAt(0);
  if (h.r === 0) postAt(T - 2);
  // The eaves' shadow along the top.
  if (h.underRoof) { ctx.fillStyle = 'rgba(30, 20, 30, 0.35)'; ctx.fillRect(x, y, T, 4); }
  return h;
}
function wall(ctx, x, y, tx, ty, room) { wallBase(ctx, x, y, tx, ty, room); }
function windowWall(ctx, x, y, tx, ty, room) {
  const h = wallBase(ctx, x, y, tx, ty, room);
  const slatted = h.seed > 0.5;
  const wy = h.upper ? y + 4 : y + 3;
  const wh = h.upper ? 8 : 5;
  px(ctx, TIMBER, x + 2, wy - 1, 12, wh + 2);
  px(ctx, PAPER, x + 3, wy, 10, wh);
  px(ctx, GLOW, x + 4, wy + 1, 8, wh - 2);
  if (slatted) for (let k = 3; k < 13; k += 2) px(ctx, TIMBER_LO, x + k, wy, 1, wh);
  else {
    for (let k = 3; k < 13; k += 3) px(ctx, '#8a6a4a', x + k, wy, 1, wh);
    for (let k = wy; k < wy + wh; k += 3) px(ctx, '#8a6a4a', x + 3, k, 10, 1);
  }
  px(ctx, TIMBER_HI, x + 2, wy + wh, 12, 1);
  // A pot on the sill now and then.
  if (!h.upper && hash(tx, ty, 240) < 0.35) {
    px(ctx, '#a85c36', x + 10, wy + wh - 1, 3, 2);
    px(ctx, '#6a9a48', x + 10, wy + wh - 3, 3, 2);
    px(ctx, '#f4b2cc', x + 11, wy + wh - 3, 1, 1);
  }
}
function shutDoor(ctx, x, y, tx, ty, room) {
  wallBase(ctx, x, y, tx, ty, room);
  px(ctx, TIMBER_LO, x + 2, y + 3, 12, 11);
  for (const dx of [3, 8]) {
    px(ctx, '#7a5a3e', x + dx, y + 4, 5, 10);
    for (let k = 0; k < 5; k += 2) px(ctx, '#5a3e2a', x + dx + k, y + 4, 1, 10);
    px(ctx, '#9a7656', x + dx, y + 4, 5, 1);
    px(ctx, '#5a3e2a', x + dx, y + 9, 5, 1);
  }
  px(ctx, '#c8a050', x + 7, y + 9, 1, 1);
}
function shopFront(ctx, x, y, tx, ty, room) {
  const h = wallBase(ctx, x, y, tx, ty, room);
  const [cloth, clothLo] = NOREN[Math.floor(h.seed * 7) % NOREN.length];
  // Dark inside, shelves of wares.
  px(ctx, DARK, x + 1, y + 3, 14, 11);
  for (const sy of [6, 9]) {
    px(ctx, '#5a4030', x + 1, y + sy, 14, 1);
    for (let k = 2; k < 14; k += 3) if (hash(tx * 5 + k, ty + sy, 241) < 0.7) px(ctx, pick(['#d8b878', '#b4442e', '#e8e0c8', '#6a8a4a', '#4a6a9a'], hash(tx + k, ty + sy, 242)), x + k, y + sy - 2, 2, 2);
  }
  // The counter.
  px(ctx, '#8a6444', x, y + 11, T, 3);
  px(ctx, '#b48a60', x, y + 11, T, 1);
  for (let k = 1; k < T; k += 4) if (hash(tx * 4 + k, ty, 243) < 0.6) px(ctx, pick(['#f0e8d0', '#d85a4a', '#f4c060', '#8ac06a'], hash(tx + k, ty, 244)), x + k, y + 9, 2, 2);
  // A short curtain across the top.
  px(ctx, cloth, x, y + 3, T, 3);
  px(ctx, clothLo, x, y + 5, T, 1);
  if (h.l % 2 === 1) px(ctx, clothLo, x, y + 3, 1, 3);
}
function doorway(ctx, x, y, tx, ty, room) {
  const h = wallBase(ctx, x, y, tx, ty, room);
  const [cloth, clothLo] = NOREN[Math.floor(h.seed * 7 + 3) % NOREN.length];
  px(ctx, TIMBER, x + 1, y + 2, 14, 13);
  px(ctx, DARK, x + 3, y + 3, 10, 11);
  px(ctx, '#3a2a22', x + 3, y + 11, 10, 3);
  // The noren: two panels, a slit between, a white crest.
  px(ctx, cloth, x + 2, y + 3, 5, 6);
  px(ctx, cloth, x + 9, y + 3, 5, 6);
  px(ctx, clothLo, x + 2, y + 8, 5, 1);
  px(ctx, clothLo, x + 9, y + 8, 5, 1);
  px(ctx, '#f0eadc', x + 6, y + 5, 1, 2);
  px(ctx, '#f0eadc', x + 9, y + 5, 1, 2);
  px(ctx, '#3a2a1e', x + 1, y + 3, 14, 1);
  // The stone step in front.
  px(ctx, '#bcb6aa', x + 2, y + 14, 12, 2);
  px(ctx, '#dcd6cc', x + 2, y + 14, 12, 1);
}

const OUT = {
  '.': street, n: flags, s: (ctx, x, y, tx, ty, room) => steps(ctx, x, y, tx, ty, room, false),
  i: (ctx, x, y, tx, ty, room) => steps(ctx, x, y, tx, ty, room, true), l: gravel, z: deck,
  '~': river, E: embankment, A: lowWall, Q: rail,
  e: roof('e'), 7: roof('7'),
  a: wall, w: windowWall, 8: shutDoor, 6: shopFront, D: doorway,
};

// =====================================================================
// INDOORS: the dojo hall (and the town's houses)
// =====================================================================
const HALL = {
  dojo: { post: '#b8322a', postHi: '#e05a4a', postLo: '#7a1c18', floor: ['#b47a48', '#ac7244', '#bc824e'], floorHi: '#dca070', seam: '#6a4024' },
  house: { post: '#4a3428', postHi: '#6a4c3a', postLo: '#2e2018', floor: ['#c09062', '#b8885a', '#c8986a'], floorHi: '#e0b484', seam: '#7a5434' },
};
const hallOf = (room) => HALL[room.town] ?? HALL.house;

function rafters(ctx, x, y, tx, ty) {
  px(ctx, '#1e1614', x, y, T, T);
  if (ty % 3 === 0) { px(ctx, '#3a2a24', x, y + 6, T, 3); px(ctx, '#4e3a30', x, y + 6, T, 1); }
  if (tx % 4 === 0) px(ctx, '#2a201c', x + 6, y, 3, T);
}
function hallWall(ctx, x, y, tx, ty, room) {
  const P = hallOf(room);
  const lower = at(room, tx, ty + 1) !== 'h';
  const upper = at(room, tx, ty - 1) !== 'h';
  px(ctx, '#efe6d6', x, y, T, T);
  if (hash(tx, ty, 250) < 0.3) px(ctx, '#e2d8c4', x + rnd(tx, ty, 251, 12), y + 4 + rnd(tx, ty, 252, 8), 4, 2);
  if (upper) { px(ctx, P.post, x, y, T, 3); px(ctx, P.postHi, x, y, T, 1); px(ctx, P.postLo, x, y + 3, T, 1); }
  if (!lower) { px(ctx, P.post, x, y + 11, T, 2); px(ctx, P.postHi, x, y + 11, T, 1); }
  if (lower) {
    for (let k = 0; k < T; k += 4) { px(ctx, pick(BOARD, hash(tx * 4 + k, ty, 253)), x + k, y + 8, 4, 7); px(ctx, TIMBER_LO, x + k + 3, y + 8, 1, 7); }
    px(ctx, P.post, x, y + 7, T, 1);
    px(ctx, '#1e1614', x, y + T - 1, T, 1);
  }
  // A post every third tile, lacquered, catching the light down one side.
  if (((tx % 3) + 3) % 3 === 0) { px(ctx, P.postLo, x, y, 4, T); px(ctx, P.post, x, y, 3, T); px(ctx, P.postHi, x, y, 1, T); }
}
function hallFloor(ctx, x, y, tx, ty, room) {
  const P = hallOf(room);
  for (let k = 0; k < 4; k++) {
    const by = y + k * 4;
    const board = ty * 4 + k;
    px(ctx, pick(P.floor, hash(tx >> 1, board, 260)), x, by, T, 3);
    px(ctx, P.seam, x, by + 3, T, 1);
    // A board's end, staggered.
    const jx = (board * 7) % 32;
    if (jx >= (tx % 2) * 16 && jx < (tx % 2) * 16 + 16) px(ctx, P.seam, x + (jx % 16), by, 1, 3);
  }
  // The polish: a long soft sheen running across the floor on the slant.
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i += 1) {
    const d = (((x + i) + (y + j) * 2) % 96 + 96) % 96;
    if (d < 7 && (y + j) % 4 !== 3) px(ctx, d < 3 ? P.floorHi : 'rgba(255, 230, 190, 0.25)', x + i, y + j);
  }
}
function tatami(ctx, x, y, tx, ty) {
  px(ctx, '#c4bc78', x, y, T, T);
  for (let j = 1; j < T; j += 2) px(ctx, '#b2aa66', x, y + j, T, 1);
  if (hash(tx, ty, 270) < 0.4) px(ctx, '#d4cc8a', x + rnd(tx, ty, 271, 12), y + 2 + rnd(tx, ty, 272, 10), 4, 1);
  // Mats two tiles long, laid across; black cloth borders along their long sides and a seam at the ends.
  px(ctx, '#2a2626', x, y, T, 2);
  px(ctx, '#4a4444', x, y, T, 1);
  if (tx % 2 === 0) px(ctx, '#8a8250', x, y, 1, T);
}
// A pillar standing up out of the floor, drawn up from the foot of its tile.
function pillar(ctx, x, y, tx, ty, room) {
  const P = hallOf(room);
  ctx.fillStyle = 'rgba(20, 10, 10, 0.3)';
  ctx.fillRect(x + 1, y + 12, 14, 4);
  // The stone base.
  px(ctx, '#7a746a', x + 1, y + 9, 14, 6);
  px(ctx, '#a8a296', x + 2, y + 9, 12, 2);
  px(ctx, '#5e5950', x + 1, y + 14, 14, 1);
  // The column, lacquered, a black band and a brass fitting at its foot.
  px(ctx, '#120c0e', x + 3, y - 32, 10, 42);
  px(ctx, P.post, x + 4, y - 32, 8, 41);
  px(ctx, P.postHi, x + 5, y - 32, 1, 41);
  px(ctx, P.postLo, x + 10, y - 32, 2, 41);
  px(ctx, '#1e1618', x + 4, y + 4, 8, 4);
  px(ctx, '#c8a050', x + 4, y + 3, 8, 1);
  px(ctx, '#c8a050', x + 4, y - 20, 8, 1);
}
function hallDoor(ctx, x, y, tx, ty) {
  // A paper door slid open on the day: a bright opening, the frame, the garden's green at the foot.
  px(ctx, '#3a2a22', x, y, T, T);
  px(ctx, '#f8f0dc', x + 2, y, 12, T);
  px(ctx, '#e8f4d8', x + 2, y + 10, 12, 6);
  px(ctx, '#9ac47a', x + 2, y + 13, 12, 3);
  px(ctx, '#d8d0bc', x + 2, y, 12, 1);
}

const IN = { '#': rafters, h: hallWall, o: hallFloor, r: tatami, I: pillar, D: hallDoor };

// `helpers.floorUnder(room, tx, ty)` says what ground a tile stands on (tileset.js).
export function installPetalfordTiles(TILES, helpers) {
  const floor = (ctx, x, y, tx, ty, room) => {
    const under = helpers.floorUnder(room, tx, ty);
    TILES[under]?.draw(ctx, x, y, tx, ty, room);
  };
  for (const char of new Set([...Object.keys(OUT), ...Object.keys(IN)])) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => {
      if (isPetalfordTown(room) && OUT[char]) return OUT[char](ctx, x, y, tx, ty, room, floor);
      if (isPetalfordHall(room) && IN[char]) return IN[char](ctx, x, y, tx, ty, room, floor);
      return original(ctx, x, y, tx, ty, room);
    };
  }
}

// The town's grounds for the soft-edge pass (blossomTiles.js asks): the flagstones are ground like
// the road, so their edge with the grass wanders; the steps, gravel and bridge keep their clean lines.
export const PETALFORD_KINDS = { n: 'flag' };
export const PETALFORD_PATCHES = { flag: [FLAG_HI, 0.16, '#9a948a', 0.22, true] };
