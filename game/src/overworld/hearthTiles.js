import { TILE_SIZE as T } from '../config.js';

// How Hearth looks (area `hearth`, Chapter 6): the old town at the end of the Ash Road,
// buried to its eaves. The ash came down and never went away, so the folk dug their
// streets out like trenches and live in them. The floors are the Ash Road's (ashTiles.js:
// ash, swept cobbles, the old road); this file draws the town's walls. (draft, 22 Nov 2026)
//
// Out of doors (letters keep the solidity they have everywhere else):
//   #  the drift: the ash lying level with the roofs, smooth and pale (solid)
//   W  a dug face: the trench wall, ash cut away by spades in layers, with the one black
//      band of the fire in it a little above your head, and planks shoring it here and there
//   e  the eaves: the bottom of a roof showing under the drift, slates with ash heaped on them
//   a  a house front, limewash gone grey, dark timbers, swept clean at the foot
//   w  the same with a window: warm light, and a pot of something green on the sill
//   D  a house door (you can walk into it: put a door there), painted, a step swept in front
//   8  the same door, shut (solid): a house you can't go into
// Indoors (`indoors: true`):
//   #  the dark under the rafters        h  a wall, sooty plaster and beams
//   o  old boards, ash swept into the corners
//
// tileset.js calls installHearthTiles straight after installAshTiles, so for a Hearth room
// these are drawn instead; anywhere else the letters look as they always have.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

// --- Palettes ---
const DRIFT = ['#a39f97', '#a5a199', '#a19d95'];
const DRIFT_HI = '#bdb9b0';
const DRIFT_LO = '#8e8a83';
const FACE = ['#7e7a74', '#7a7670', '#827e78'];
const FACE_HI = '#9a968f';
const FACE_LO = '#5e5a55';
const BAND = '#24201e';
const BAND_GLOW = '#5a2a14';
const PLANK = ['#4a3a2c', '#5e4a36', '#3a2c22'];
const LIME = ['#b2aa9c', '#aea698', '#b6ae9f'];
const LIME_LO = '#958d80';
const SOOT = '#5e5850';
const TIMBER = '#3a2c22';
const TIMBER_HI = '#54402e';
const SLATE = ['#3e3c44', '#44424a', '#3a3840'];
const SLATE_HI = '#56545e';
const GLASS = '#e8b060';
const GLASS_HI = '#ffd890';
const GLASS_LO = '#b07838';
const POT = ['#8a4a2c', '#a85c36'];
const LEAF = ['#4a7a3a', '#6a9a48', '#3a5e2e'];
const DOORS = [['#6a2a22', '#8a3a2c'], ['#3a4a5a', '#4e6070'], ['#5a4a22', '#7a6430'], ['#3e5234', '#526a44']];

// The drift: level ash, smooth, with long soft ripples where the wind has laid it.
function drift(ctx, x, y, tx, ty, room) {
  px(ctx, DRIFT[rnd(tx, ty, 1, 3)], x, y, T, T);
  for (let i = 0; i < 2; i++) {
    if (hash(tx, ty, 3 + i) > 0.5) continue;
    const ry = y + 2 + rnd(tx, ty, 5 + i, 12);
    const rx = x + rnd(tx, ty, 7 + i, 6);
    const len = 6 + rnd(tx, ty, 9 + i, 8);
    px(ctx, DRIFT_HI, rx, ry, len, 1);
    px(ctx, DRIFT_LO, rx + 1, ry + 1, len - 2, 1);
  }
  if (hash(tx, ty, 11) < 0.12) px(ctx, '#c9c5bd', x + rnd(tx, ty, 12, 14), y + rnd(tx, ty, 13, 14), 1, 1);
  // Where the drift breaks off over a cut, a lip of fresh ash hangs a little over the edge.
  const below = at(room, tx, ty + 1);
  if (below && below !== '#' && below !== 'e') {
    px(ctx, DRIFT_HI, x, y + T - 3, T, 1);
    for (let i = 0; i < T; i += 2) if (hash(tx * 16 + i, ty, 14) < 0.6) px(ctx, '#c4c0b7', x + i, y + T - 2, 2, 1 + rnd(tx * 16 + i, ty, 15, 2));
  }
}

// A dug face: the trench wall. Ash cut in shelves by the spades, darker as it goes down,
// and in it, at the same height all through the town, the black band where the fire was.
function face(ctx, x, y, tx, ty, room) {
  px(ctx, FACE[rnd(tx, ty, 21, 3)], x, y, T, T);
  // How far up the face this tile is (0 at the foot).
  let up = 0;
  while (up < 4 && at(room, tx, ty + up + 1) === 'W') up++;
  // Layers: thin lines, a shade off, each a little wavy.
  for (let row = 2; row < T; row += 4) {
    const wob = rnd(tx, ty + row, 22, 2);
    px(ctx, row % 8 ? '#74706b' : '#86827c', x, y + row + wob, T, 1);
  }
  // The black band of the fire, a third of the way up a tall face.
  if (up === 1 || (up === 0 && at(room, tx, ty - 1) !== 'W')) {
    const by = y + 5 + (tx % 3 === 0 ? 1 : 0);
    px(ctx, BAND, x, by, T, 2);
    if (hash(tx, ty, 23) < 0.3) px(ctx, BAND_GLOW, x + rnd(tx, ty, 24, 13), by + 1, 2, 1);
  }
  // Spade cuts: short slanted strokes where a blade bit.
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 25 + i) > 0.55) continue;
    const sx = x + 2 + rnd(tx, ty, 28 + i, 11);
    const sy = y + 2 + rnd(tx, ty, 31 + i, 9);
    px(ctx, FACE_LO, sx, sy, 1, 3);
    px(ctx, FACE_HI, sx + 1, sy, 1, 2);
  }
  // A plank of shoring now and then, pegged into the face.
  if (tx % 5 === 2 && hash(tx, 0, 34) < 0.7) {
    px(ctx, PLANK[0], x + 6, y, 4, T);
    px(ctx, PLANK[1], x + 6, y, 1, T);
    if (up === 0) { px(ctx, PLANK[2], x + 5, y + T - 3, 6, 3); px(ctx, '#2a201a', x + 5, y + T - 1, 6, 1); }
    px(ctx, '#2a201a', x + 7, y + 4, 1, 1);
  }
  // The top of the face: the drift's edge, rounded over.
  if (at(room, tx, ty - 1) === '#') px(ctx, FACE_HI, x, y, T, 1);
  // The foot: shadow where it meets the floor, and ash crumbled down onto it.
  if (up === 0) {
    px(ctx, FACE_LO, x, y + T - 2, T, 2);
    for (let i = 0; i < T; i += 3) if (hash(tx * 16 + i, ty, 35) < 0.5) px(ctx, '#9a968f', x + i, y + T - 3, 2, 1);
  }
  const side = (dx) => { const c = at(room, tx + dx, ty); return c && c !== 'W' && c !== '#'; };
  if (side(-1)) px(ctx, FACE_HI, x, y, 1, T);
  if (side(1)) px(ctx, FACE_LO, x + T - 1, y, 1, T);
}

// The eaves: the lowest courses of a roof, the drift heaped on top of them.
function eaves(ctx, x, y, tx, ty, room) {
  px(ctx, SLATE[0], x, y, T, T);
  for (let row = 0; row < 3; row++) {
    const off = (row + tx) % 2 ? 3 : 0;
    for (let bx = -off; bx < T; bx += 6) {
      const left = Math.max(0, bx);
      const w = Math.min(bx + 5, T) - left;
      if (w <= 0) continue;
      px(ctx, SLATE[rnd(tx * 3 + bx, ty + row, 41, 3)], x + left, y + 5 + row * 3, w, 2);
      px(ctx, SLATE_HI, x + left, y + 6 + row * 3, w, 1);
    }
  }
  // Ash lying on the slates, thicker at the top where the drift comes down onto the roof.
  for (let i = 0; i < T; i++) {
    const depth = 4 + Math.round(Math.sin((tx * 16 + i) * 0.35) * 1.5 + hash(tx * 16 + i, ty, 42) * 2);
    px(ctx, DRIFT[0], x + i, y, 1, depth);
    px(ctx, DRIFT_HI, x + i, y + depth - 1, 1, 1);
  }
  // The drip edge, and its shadow on the wall below.
  px(ctx, '#2a2830', x, y + T - 2, T, 1);
  px(ctx, '#1e1c22', x, y + T - 1, T, 1);
  if (hash(tx, ty, 43) < 0.25) px(ctx, '#c9c5bd', x + rnd(tx, ty, 44, 12), y + T - 2, 2, 1);
}

// A house front: limewash gone grey with a hundred years of ash, dark timbers, soot.
function front(ctx, x, y, tx, ty, room, { window = false, door = false } = {}) {
  px(ctx, LIME[rnd(tx, ty, 51, 3)], x, y, T, T);
  px(ctx, LIME_LO, x, y + T - 4, T, 4);
  // Timber frame: posts at the ends of a house, a rail at the sill.
  const prev = at(room, tx - 1, ty);
  const next = at(room, tx + 1, ty);
  const wall = (c) => c === 'a' || c === 'w' || c === 'D' || c === '8';
  if (!wall(prev) || tx % 4 === 0) { px(ctx, TIMBER, x, y, 2, T); px(ctx, TIMBER_HI, x, y, 1, T); }
  if (!wall(next)) px(ctx, TIMBER, x + T - 2, y, 2, T);
  px(ctx, TIMBER, x, y + 10, T, 1);
  // Soot and ash stains running down from the eaves.
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 52 + i) > 0.5) continue;
    const sx = x + 2 + rnd(tx, ty, 55 + i, 12);
    px(ctx, SOOT, sx, y, 1, 2 + rnd(tx, ty, 58 + i, 5));
  }
  // The foot of the wall, swept clean: a dark damp line, a little ash in the corner.
  px(ctx, '#6a645c', x, y + T - 1, T, 1);
  if (!wall(prev)) px(ctx, '#a6a29b', x + 2, y + T - 2, 3, 1);
  if (window) {
    // The window: four warm panes in a dark frame.
    px(ctx, TIMBER, x + 3, y + 1, 10, 9);
    px(ctx, GLASS, x + 4, y + 2, 8, 7);
    px(ctx, GLASS_HI, x + 4, y + 2, 3, 2);
    px(ctx, GLASS_LO, x + 4, y + 7, 8, 2);
    px(ctx, TIMBER, x + 8, y + 2, 1, 7);
    px(ctx, TIMBER, x + 4, y + 5, 8, 1);
    // The sill, and on it a pot of something green: every sill in Hearth has one.
    px(ctx, TIMBER_HI, x + 2, y + 10, 12, 1);
    const p = rnd(tx, ty, 61, 2);
    px(ctx, POT[p], x + 5, y + 11, 5, 3);
    px(ctx, POT[1 - p], x + 5, y + 11, 5, 1);
    px(ctx, '#5a2e1a', x + 6, y + 13, 3, 1);
    const kind = rnd(tx, ty, 62, 3);
    if (kind === 0) { px(ctx, LEAF[0], x + 6, y + 8, 3, 3); px(ctx, LEAF[1], x + 7, y + 7, 1, 2); }
    else if (kind === 1) { px(ctx, LEAF[2], x + 7, y + 7, 1, 4); px(ctx, LEAF[1], x + 5, y + 9, 2, 1); px(ctx, LEAF[0], x + 8, y + 8, 2, 1); }
    else { px(ctx, LEAF[0], x + 5, y + 9, 5, 2); px(ctx, '#d8c040', x + 7, y + 8, 1, 1); }
  }
  if (door) {
    const [dark, light] = DOORS[rnd(tx, 0, 63, DOORS.length)];
    px(ctx, TIMBER, x + 3, y, 10, T);
    px(ctx, dark, x + 4, y + 1, 8, T - 1);
    px(ctx, light, x + 4, y + 1, 8, 1);
    for (const dx of [6, 9]) px(ctx, '#00000033', x + dx, y + 2, 1, T - 3);
    px(ctx, '#c8a050', x + 10, y + 8, 1, 2);
    px(ctx, '#2a201a', x + 3, y + T - 1, 10, 1);
  }
}

// Indoors: the dark under the rafters, a beam's edge showing.
function rafters(ctx, x, y, tx, ty, room) {
  px(ctx, '#1a1412', x, y, T, T);
  if (tx % 3 === 0) px(ctx, '#2a1e18', x + 5, y, 6, T);
  const below = at(room, tx, ty + 1);
  if (below && below !== '#') { px(ctx, '#3a2a20', x, y + T - 3, T, 3); px(ctx, '#4e3a2a', x, y + T - 3, T, 1); }
}

// Indoors: a wall of sooty plaster between dark beams.
function wallIn(ctx, x, y, tx, ty, room) {
  px(ctx, '#6e6458', x, y, T, T);
  px(ctx, '#5e5448', x, y + T - 5, T, 5);
  for (let i = 0; i < 3; i++) if (hash(tx, ty, 71 + i) < 0.4) px(ctx, '#544a40', x + rnd(tx, ty, 74 + i, 12), y + rnd(tx, ty, 77 + i, 8), 3, 2);
  if (tx % 4 === 0) { px(ctx, '#2e2218', x + 6, y, 3, T); px(ctx, '#43321f', x + 6, y, 1, T); }
  if (at(room, tx, ty - 1) === '#') { px(ctx, '#2e2218', x, y, T, 3); px(ctx, '#43321f', x, y + 2, T, 1); }
  if (at(room, tx, ty + 1) !== 'h') { px(ctx, '#2a2018', x, y + T - 2, T, 2); px(ctx, '#3e3024', x, y + T - 3, T, 1); }
}

// Indoors: old boards, ash swept into the corners and the cracks.
function boards(ctx, x, y, tx, ty, room) {
  const rowTone = ['#6a5036', '#664c33', '#6e533a'];
  for (let r = 0; r < 4; r++) {
    px(ctx, rowTone[rnd(tx, ty * 4 + r, 81, 3)], x, y + r * 4, T, 4);
    px(ctx, '#4a3624', x, y + r * 4 + 3, T, 1);
    const join = (rnd(tx, ty * 4 + r, 82, 3) * 5 + r * 3) % T;
    px(ctx, '#4a3624', x + join, y + r * 4, 1, 3);
  }
  if (hash(tx, ty, 83) < 0.3) px(ctx, '#7c6a58', x + rnd(tx, ty, 84, 12), y + rnd(tx, ty, 85, 13), 3, 1);
  // Ash swept against the walls.
  const solid = (c) => c === 'h' || c === '#';
  if (solid(at(room, tx, ty - 1))) for (let i = 0; i < T; i += 2) if (hash(tx * 16 + i, ty, 86) < 0.5) px(ctx, '#8a847c', x + i, y, 2, 1 + rnd(tx * 16 + i, ty, 87, 2));
  if (solid(at(room, tx - 1, ty))) px(ctx, '#7e786f', x, y + 2, 1, T - 4);
  if (solid(at(room, tx + 1, ty))) px(ctx, '#7e786f', x + T - 1, y + 2, 1, T - 4);
}

const OUTSIDE = {
  '#': drift,
  W: face,
  e: eaves,
  a: (ctx, x, y, tx, ty, room) => front(ctx, x, y, tx, ty, room),
  w: (ctx, x, y, tx, ty, room) => front(ctx, x, y, tx, ty, room, { window: true }),
  D: (ctx, x, y, tx, ty, room) => front(ctx, x, y, tx, ty, room, { door: true }),
  // A shut door (solid): somebody's house, its step swept like the rest.
  8: (ctx, x, y, tx, ty, room) => front(ctx, x, y, tx, ty, room, { door: true }),
};
const INSIDE = { '#': rafters, h: wallIn, o: boards };

export function installHearthTiles(TILES) {
  for (const char of new Set([...Object.keys(OUTSIDE), ...Object.keys(INSIDE)])) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => {
      if (room?.area !== 'hearth') return original(ctx, x, y, tx, ty, room);
      const look = room.indoors ? INSIDE[char] : OUTSIDE[char];
      return look ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room);
    };
  }
}
