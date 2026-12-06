import { TILE_SIZE as T } from '../config.js';

// How Chapter 6's CINDERFORD looks (area 7, rooms `fd_*`): the land's old market town on the
// ford, still standing, black and roofless, and empty. They are Ash Road rooms (`area:
// 'ashroad'`, so the heaps, the embers, the digging, the weather and the fights all work as
// they do there) with `tileLook: 'cinder'`, and for those rooms this file draws the town's
// stone instead of the Ash Road's rock. The floors (ash, the old road, stubble) stay the Ash
// Road's: the wind has swept most of the ash out of the streets, so the cobbles show.
// (draft, 25 November 2026)
//
// Letters (each keeps the solidity it has everywhere else):
//   #  the tops of the walls (solid): seen from above, roofless houses, their coping stones
//      dusted with ash, and inside them the black shells, beams fallen across the rubble
//   W  a house front (solid): black stone in courses, soot streaked up from every opening
//   w  the same with an empty window: no glass, no frame, the soot flaring up over it
//   a  a shopfront (solid): the wide dark opening of a shop, its painted board still over it
//   8  a doorway choked with rubble (solid)
//   D  an open doorway (floor): a worn step and the dark beyond it
//   X  cobbles (floor): black setts, ash in the joints
//   R  a heap of fallen masonry (solid)   O  a fallen ashlar block (solid)
//   ~  the river, grey with ash (solid)
// Indoors (`indoors: true`): h  a scorched plaster wall (solid)   o  old boards (floor)
//
// tileset.js calls installCinderTiles after the other chapter 6 looks; for any other room
// every letter looks as it always has.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

export const isCinderRoom = (room) => room?.tileLook === 'cinder';

// --- Palettes ---
const SHELL = ['#262220', '#282422', '#24201e'];
const SHELL_ASH = ['#4a4642', '#55514c', '#3e3a37'];
const COPING = ['#57514d', '#5c5652', '#534d49'];
const COPING_HI = '#6e6862';
const COPING_LO = '#2e2a28';
const ASHFLECK = ['#8b8782', '#a6a29b'];
const BEAM = '#1a1412';
const BEAM_HI = '#3a2e26';
const STONE = ['#34302e', '#3a3533', '#2f2b29', '#403a37'];
const MORTAR = '#1e1a19';
const SOOT = '#161312';
const HOLE = '#0b0909';
const SILL = '#5a5450';
const DRIFT = ['#7a766f', '#8b8782'];
const BOARDS = [['#4a3a2a', '#5a3428'], ['#3e4a52', '#56606a'], ['#4a4a2c', '#6a6038'], ['#4a2e36', '#683e48']];
const SETT = ['#3e3a38', '#433f3c', '#3a3634'];
const SETT_HI = '#57524e';
const SETT_GAP = '#242120';
const PLASTER = ['#5e5650', '#625a54', '#5a524c'];
const WOOD = ['#3a2c22', '#45362a', '#33271e'];
const WATER = ['#5c5a56', '#5f5d58', '#59574f'];

// A soft lumpy patch of another tone (never a plain square).
function mottle(ctx, color, x, y, tx, ty, salt, size = 6) {
  const mx = rnd(tx, ty, salt, T - size);
  const my = rnd(tx, ty, salt + 1, T - size);
  px(ctx, color, x + mx, y + my + 1, size, size - 2);
  px(ctx, color, x + mx + 1, y + my, size - 2, size);
}

const isTop = (c) => c === '#';
const isFace = (c) => c === 'W' || c === 'w' || c === 'a' || c === '8';

// --- # : the wall heads and the roofless shells inside them ---
function wallTop(ctx, x, y, tx, ty, room) {
  if (room?.indoors) { px(ctx, '#0e0c0b', x, y, T, T); return; }
  px(ctx, pick(SHELL, hash(tx, ty, 1)), x, y, T, T);
  // Ash fallen in, rubble, now and then a beam lying across.
  if (hash(tx, ty, 2) < 0.55) mottle(ctx, pick(SHELL_ASH, hash(tx, ty, 3)), x, y, tx, ty, 4, 7);
  for (let i = 0; i < 4; i++) if (hash(tx, ty, 10 + i) < 0.5) px(ctx, pick(COPING, hash(tx, ty, 14 + i)), x + rnd(tx, ty, 18 + i, 14), y + rnd(tx, ty, 22 + i, 14), 2, 1);
  if (hash(tx, ty, 30) < 0.16) {
    const down = hash(tx, ty, 31) < 0.5;
    for (let k = 0; k < 13; k++) {
      const bx = x + 1 + k;
      const by = y + (down ? 2 + Math.floor(k * 0.8) : 13 - Math.floor(k * 0.8));
      px(ctx, BEAM, bx, by, 1, 2);
      px(ctx, BEAM_HI, bx, by, 1, 1);
    }
  }
  // The wall heads: wherever the shell meets a street or a front, and the party walls between houses.
  const edge = (dx, dy) => {
    const c = at(room, tx + dx, ty + dy);
    return c !== null && !isTop(c);
  };
  const band = (bx, by, w, h) => {
    px(ctx, pick(COPING, hash(tx, ty, 40 + bx + by)), bx, by, w, h);
    px(ctx, COPING_HI, bx, by, w, 1);
    px(ctx, COPING_LO, bx, by + h - 1, w, 1);
    for (let i = 0; i < 3; i++) if (hash(tx, ty, 50 + i + bx) < 0.5) px(ctx, pick(ASHFLECK, hash(tx, ty, 54 + i)), bx + rnd(tx, ty, 57 + i, Math.max(1, w)), by + rnd(tx, ty, 60 + i, Math.max(1, h - 1)));
  };
  if (edge(0, 1)) band(x, y + T - 4, T, 4);
  if (edge(0, -1)) band(x, y, T, 4);
  if (edge(-1, 0)) band(x, y, 4, T);
  if (edge(1, 0)) band(x + T - 4, y, 4, T);
  const party = (tx * 7 + Math.floor(ty / 6) * 3) % 6 === 0;
  if (party && isTop(at(room, tx, ty - 1)) && isTop(at(room, tx, ty + 1))) band(x + 6, y, 4, T);
  if (ty % 5 === 0 && isTop(at(room, tx - 1, ty)) && isTop(at(room, tx + 1, ty)) && hash(Math.floor(tx / 5), ty, 70) < 0.6) band(x, y + 6, T, 4);
}

// --- W, w, a, 8 : house fronts ---
function stoneCourses(ctx, x, y, tx, ty) {
  for (let row = 0; row < 4; row++) {
    const by = y + row * 4;
    const shift = (row + ty) % 2 ? 0 : 4;
    for (let bx = -shift; bx < T; bx += 8) {
      const w = Math.min(8, T - Math.max(0, bx));
      px(ctx, pick(STONE, hash(tx * 3 + bx, ty * 5 + row, 2)), x + Math.max(0, bx), by, w, 4);
      px(ctx, MORTAR, x + Math.max(0, bx), by + 3, w, 1);
      if (bx >= 0) px(ctx, MORTAR, x + bx, by, 1, 3);
    }
  }
}

function frontBase(ctx, x, y, tx, ty, room) {
  stoneCourses(ctx, x, y, tx, ty);
  // Soot streaked up the face, heaviest at the top.
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 80 + i) > 0.55) continue;
    const sx = x + rnd(tx, ty, 83 + i, 14);
    const len = 4 + rnd(tx, ty, 86 + i, 9);
    px(ctx, SOOT, sx, y, 2, len);
  }
  // The coping at the top of the front, if the wall head is above it.
  const above = at(room, tx, ty - 1);
  if (above === null || isTop(above)) { px(ctx, COPING[1], x, y, T, 2); px(ctx, COPING_HI, x, y, T, 1); }
  // Ash drifted at its foot.
  const below = at(room, tx, ty + 1);
  if (below !== null && !isFace(below) && !isTop(below)) {
    for (let i = 0; i < T; i++) {
      const h = 1 + Math.round(hash(tx * 16 + i, ty, 90) * 1.6);
      px(ctx, DRIFT[0], x + i, y + T - h, 1, h);
    }
    px(ctx, DRIFT[1], x + rnd(tx, ty, 91, 12), y + T - 2, 3, 1);
  }
}

function windowHole(ctx, x, y, tx, ty) {
  const wx = x + 5;
  const wy = y + 4;
  // Soot flaring up out of it.
  px(ctx, SOOT, wx - 1, y + 1, 8, 3);
  px(ctx, SOOT, wx, y, 6, 1);
  px(ctx, HOLE, wx, wy, 6, 7);
  px(ctx, '#1c1816', wx, wy, 6, 1);
  // A charred stub of a shutter on one side, now and then.
  if (hash(tx, ty, 95) < 0.5) px(ctx, WOOD[0], wx - 2, wy + 1, 2, 5);
  px(ctx, SILL, wx - 1, wy + 7, 8, 1);
}

function front(ctx, x, y, tx, ty, room) {
  frontBase(ctx, x, y, tx, ty, room);
  // An empty window, where the wall head is just above (the upper storey's gone).
  if (hash(tx, ty, 92) < 0.22 && isTop(at(room, tx, ty - 1))) windowHole(ctx, x, y, tx, ty);
}

function frontWindow(ctx, x, y, tx, ty, room) {
  frontBase(ctx, x, y, tx, ty, room);
  windowHole(ctx, x, y, tx, ty);
}

function shopfront(ctx, x, y, tx, ty, room) {
  frontBase(ctx, x, y, tx, ty, room);
  // The painted board, faded: each shop its own colour, and the ghost of its letters.
  const [board, hi] = BOARDS[rnd(tx, ty, 100, BOARDS.length)];
  px(ctx, '#141110', x + 1, y + 2, 14, 5);
  px(ctx, board, x + 1, y + 2, 14, 4);
  px(ctx, hi, x + 1, y + 2, 14, 1);
  for (let i = 0; i < 4; i++) px(ctx, '#a39b8e', x + 3 + i * 3, y + 4, 2, 1);
  // The wide opening under it, black, a burnt sill board.
  px(ctx, HOLE, x + 1, y + 8, 14, 8);
  px(ctx, '#1c1816', x + 1, y + 8, 14, 1);
  px(ctx, WOOD[1], x + 1, y + 13, 14, 2);
  px(ctx, WOOD[0], x + 1, y + 15, 14, 1);
}

function chokedDoor(ctx, x, y, tx, ty, room) {
  frontBase(ctx, x, y, tx, ty, room);
  px(ctx, SOOT, x + 3, y + 1, 10, 3);
  px(ctx, HOLE, x + 4, y + 3, 8, 13);
  px(ctx, SILL, x + 3, y + 2, 10, 1);
  // Rubble heaped up in it.
  for (let i = 0; i < 7; i++) {
    const rx = x + 4 + rnd(tx, ty, 110 + i, 6);
    const ry = y + 9 + rnd(tx, ty, 120 + i, 5);
    px(ctx, pick(STONE, hash(tx, ty, 130 + i)), rx, ry, 3, 2);
    px(ctx, COPING[0], rx, ry, 2, 1);
  }
}

// --- D : an open doorway (floor) ---
function doorway(ctx, x, y, tx, ty) {
  px(ctx, HOLE, x, y, T, T);
  for (let i = 0; i < 6; i++) px(ctx, `rgba(70, 64, 60, ${0.08 + i * 0.05})`, x, y + 10 + i, T, 1);
  px(ctx, '#57514d', x, y + T - 2, T, 2);
  px(ctx, '#6e6862', x, y + T - 2, T, 1);
  if (hash(tx, ty, 140) < 0.5) px(ctx, DRIFT[0], x + 2 + rnd(tx, ty, 141, 8), y + T - 3, 4, 1);
}

// --- X : cobbles ---
function cobbles(ctx, x, y, tx, ty) {
  px(ctx, SETT_GAP, x, y, T, T);
  for (let row = 0; row < 4; row++) {
    const shift = (row + ty) % 2 ? 2 : 0;
    for (let col = -1; col < 4; col++) {
      const sx = x + col * 4 + shift;
      const sy = y + row * 4;
      const cx = Math.max(x, sx);
      const w = Math.min(sx + 3, x + T) - cx;
      if (w <= 0) continue;
      // Now and then a sett is gone, sunk or scorched darker.
      const r = hash(tx * 5 + col, ty * 7 + row, 4);
      if (r < 0.05) continue;
      px(ctx, r < 0.14 ? '#2e2a28' : r > 0.92 ? '#4a4542' : pick(SETT, hash(tx * 5 + col, ty * 7 + row, 3)), cx, sy, w, 3);
      px(ctx, SETT_HI, cx, sy, Math.min(2, w), 1);
    }
  }
  // Ash still in the joints, and a little drift here and there.
  for (let i = 0; i < 4; i++) if (hash(tx, ty, 150 + i) < 0.5) px(ctx, '#6a6660', x + rnd(tx, ty, 154 + i, 15), y + rnd(tx, ty, 158 + i, 4) * 4 + 3, 3, 1);
  if (hash(tx, ty, 162) < 0.2) mottle(ctx, '#7e7a74', x, y, tx, ty, 163, 5);
}

// --- R, O : fallen masonry ---
function rubbleUnder(ctx, x, y, tx, ty, room) {
  // The ground it lies on: cobbles if the street's cobbled, else ash.
  const near = [at(room, tx, ty + 1), at(room, tx - 1, ty), at(room, tx + 1, ty)];
  if (near.includes('X')) cobbles(ctx, x, y, tx, ty);
  else { px(ctx, '#8b8782', x, y, T, T); mottle(ctx, '#74706b', x, y, tx, ty, 170, 6); }
}

function rubble(ctx, x, y, tx, ty, room) {
  rubbleUnder(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(0, 0, 0, 0.3)', x + 1, y + 12, 14, 3);
  for (let i = 0; i < 6; i++) {
    const bx = x + 1 + rnd(tx, ty, 180 + i, 10);
    const by = y + 3 + rnd(tx, ty, 190 + i, 9);
    const w = 3 + rnd(tx, ty, 200 + i, 3);
    px(ctx, pick(STONE, hash(tx, ty, 210 + i)), bx, by, w, 3);
    px(ctx, COPING[0], bx, by, w, 1);
    px(ctx, MORTAR, bx, by + 3, w, 1);
  }
  if (hash(tx, ty, 220) < 0.5) { px(ctx, BEAM, x + 2, y + 6, 11, 2); px(ctx, BEAM_HI, x + 2, y + 6, 11, 1); }
}

function block(ctx, x, y, tx, ty, room) {
  rubbleUnder(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(0, 0, 0, 0.35)', x + 2, y + 13, 13, 2);
  px(ctx, STONE[1], x + 2, y + 6, 12, 8);
  px(ctx, COPING[1], x + 2, y + 3, 12, 4);
  px(ctx, COPING_HI, x + 2, y + 3, 12, 1);
  px(ctx, MORTAR, x + 2, y + 7, 12, 1);
  // A carved edge: it was a lintel or a sill.
  px(ctx, '#4a4440', x + 4, y + 9, 8, 1);
  if (hash(tx, ty, 230) < 0.5) px(ctx, SOOT, x + 9, y + 3, 4, 3);
}

// --- ~ : the river, grey ---
function river(ctx, x, y, tx, ty, room, time = 0) {
  px(ctx, pick(WATER, hash(tx, ty, 240)), x, y, T, T);
  for (let i = 0; i < 3; i++) {
    const ry = y + 2 + i * 5 + rnd(tx, ty, 241 + i, 2);
    const rx = x + rnd(tx, ty, 244 + i, 8);
    px(ctx, '#6e6c66', rx, ry, 5 + rnd(tx, ty, 247 + i, 4), 1);
  }
  if (hash(tx, ty, 250) < 0.3) px(ctx, '#4a4844', x + rnd(tx, ty, 251, 10), y + rnd(tx, ty, 252, 14), 4, 1);
}

// --- Indoors ---
function plasterWall(ctx, x, y, tx, ty, room) {
  px(ctx, pick(PLASTER, hash(tx, ty, 260)), x, y, T, T);
  // The plaster gone in patches, the stone behind it.
  if (hash(tx, ty, 261) < 0.4) { const bx = x + rnd(tx, ty, 262, 8); const by = y + 4 + rnd(tx, ty, 263, 6); px(ctx, STONE[1], bx, by, 6, 5); px(ctx, MORTAR, bx, by + 2, 6, 1); }
  // Soot along the top, a dado rail low down.
  px(ctx, SOOT, x, y, T, 3);
  px(ctx, '#2a2422', x, y + 3, T, 1);
  const below = at(room, tx, ty + 1);
  if (below !== null && below !== 'h') { px(ctx, WOOD[1], x, y + 11, T, 2); px(ctx, WOOD[0], x, y + 13, T, 3); }
}

function boards(ctx, x, y, tx, ty) {
  for (let i = 0; i < 4; i++) {
    px(ctx, pick(WOOD, hash(tx, ty * 4 + i, 270)), x, y + i * 4, T, 4);
    px(ctx, '#1e1814', x, y + i * 4 + 3, T, 1);
    px(ctx, '#1e1814', x + rnd(tx, ty * 4 + i, 271, 14), y + i * 4, 1, 3);
  }
  if (hash(tx, ty, 272) < 0.35) mottle(ctx, '#5a5650', x, y, tx, ty, 273, 5);
}

const OUTSIDE = {
  '#': wallTop, W: front, w: frontWindow, a: shopfront, 8: chokedDoor, D: doorway, X: cobbles, R: rubble, O: block, '~': river,
};
const INSIDE = { '#': wallTop, h: plasterWall, o: boards, D: doorway, X: cobbles, W: front, w: frontWindow, R: rubble };

export function installCinderTiles(TILES) {
  for (const char of new Set([...Object.keys(OUTSIDE), ...Object.keys(INSIDE)])) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room, ...rest) => {
      if (!isCinderRoom(room)) return original(ctx, x, y, tx, ty, room, ...rest);
      const look = room.indoors ? INSIDE[char] ?? OUTSIDE[char] : OUTSIDE[char];
      return look ? look(ctx, x, y, tx, ty, room, ...rest) : original(ctx, x, y, tx, ty, room, ...rest);
    };
  }
}
