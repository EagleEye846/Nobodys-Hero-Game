import { TILE_SIZE as T } from '../config.js';
import { ashBlendLook } from './ashTiles.js';

// How Chapter 6's KILNWORKS look (area 8, rooms `kw_*`): the town's brick and pottery works on the clay
// flats east of Cinderford. They are Ash Road rooms (`area: 'ashroad'`, so the heaps, the embers, the
// weather and the fights all work as they do there) with `tileLook: 'kiln'`, and for those rooms this file
// draws a few letters instead: the grey ash still lies over everything, but the clay under it is red, and
// wherever the wind has scoured the ash off, brick red and ochre show. (draft, 24 November 2026)
//
// Letters (each keeps the solidity it has everywhere else):
//   .  grey ash over clay, red showing through in scuffs (floor)
//   ,  scoured clay: the ash blown off it, red-brown and ochre, dried into plates (floor)
//   :  the works' brick yard: bricks laid on edge in herringbone, ash in the joints (floor)
//   #  the top of a clay bank, ash on it (solid)   W  a clay bank's face, red in bands (solid)
//   m  the top of a brick wall, coped (solid)       M  a brick wall's face, in courses (solid)
//   Anything else is drawn as on the Ash Road (b / B ledges, O, R, *, T, J...).
//
// tileset.js calls installKilnTiles after the ember lands'; for any other room every letter looks as it
// always has.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

export const isKilnRoom = (room) => room?.tileLook === 'kiln';

// --- Palettes ---
const ASH = ['#8b8782', '#8d8984', '#8a8681', '#8c8883'];
const ASH_HI = '#a6a29b';
const ASH_LO = '#74706b';
const FLAKE = '#c9c5bd';
const CLAY = ['#8a4a34', '#8e4e36', '#864632', '#91513a'];
const CLAY_HI = '#a8624a';
const CLAY_LO = '#6a3626';
const OCHRE = ['#a2743e', '#9a6c3a'];
const BRICK = ['#8a3e2c', '#94442f', '#7e3828', '#9a4a34', '#843a2a'];
const BRICK_HI = '#b05a42';
const MORTAR = '#6e6a64';
const BANK = ['#6e3a2a', '#72402c', '#6a3828'];
const BANK_LO = '#4a2618';
const BANK_HI = '#8a4e36';
const WALL_TOP = ['#5e5a55', '#625e58'];

function mottle(ctx, color, x, y, tx, ty, salt, size = 6) {
  const mx = rnd(tx, ty, salt, T - size);
  const my = rnd(tx, ty, salt + 1, T - size);
  px(ctx, color, x + mx, y + my + 1, size, size - 2);
  px(ctx, color, x + mx + 1, y + my, size - 2, size);
}

// --- Floors ---
// Grey ash, with the red clay showing where boots and wind have scuffed it.
function ashOverClay(ctx, x, y, tx, ty) {
  px(ctx, pick(ASH, hash(tx, ty, 1)), x, y, T, T);
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 2 + i) > 0.5) continue;
    const sx = x + rnd(tx, ty, 12 + i, 10);
    const sy = y + rnd(tx, ty, 15 + i, 14);
    const w = 3 + rnd(tx, ty, 18 + i, 6);
    px(ctx, i % 2 ? '#93908a' : '#83807a', sx, sy, w, 1);
  }
  // A scuff of red, long and thin, the way the wind lays it.
  if (hash(tx, ty, 6) < 0.32) {
    const sx = x + rnd(tx, ty, 7, 8);
    const sy = y + 2 + rnd(tx, ty, 8, 12);
    const w = 4 + rnd(tx, ty, 9, 5);
    px(ctx, CLAY_LO, sx, sy + 1, w, 1);
    px(ctx, pick(CLAY, hash(tx, ty, 10)), sx + 1, sy, w - 1, 1);
  }
  if (hash(tx, ty, 11) < 0.3) {
    const ry = y + 3 + rnd(tx, ty, 12, 10);
    const rx = x + rnd(tx, ty, 13, 6);
    const len = 5 + rnd(tx, ty, 14, 6);
    px(ctx, ASH_HI, rx, ry, len, 1);
    px(ctx, ASH_LO, rx + 1, ry + 1, len - 1, 1);
  }
  // A crumb of brick, a flake.
  for (let i = 0; i < 3; i++) {
    const r = hash(tx, ty, 20 + i);
    if (r < 0.45) px(ctx, r < 0.12 ? BRICK[i] : FLAKE, x + rnd(tx, ty, 30 + i, 15), y + rnd(tx, ty, 40 + i, 15), r < 0.12 ? 2 : 1, 1);
  }
}

// Scoured clay: dried into plates with dark cracks between, ochre in streaks, a little ash in the cracks.
function scouredClay(ctx, x, y, tx, ty) {
  px(ctx, pick(CLAY, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.5) mottle(ctx, pick(OCHRE, hash(tx, ty, 3)), x, y, tx, ty, 4, 6);
  if (hash(tx, ty, 5) < 0.4) mottle(ctx, CLAY_HI, x, y, tx, ty, 6, 4);
  // The cracks of dried clay: a wandering line across, one down.
  let cx = x + 2 + rnd(tx, ty, 7, 12);
  for (let cy = 0; cy < T; cy++) {
    px(ctx, CLAY_LO, cx, y + cy);
    if (hash(tx, ty, 8 + cy) < 0.3) cx += hash(tx, ty, 30 + cy) < 0.5 ? -1 : 1;
    cx = Math.max(x, Math.min(x + T - 1, cx));
  }
  let cy = y + 3 + rnd(tx, ty, 50, 10);
  for (let c = 0; c < T; c++) {
    px(ctx, CLAY_LO, x + c, cy);
    if (hash(tx, ty, 51 + c) < 0.25) cy += hash(tx, ty, 70 + c) < 0.5 ? -1 : 1;
    cy = Math.max(y, Math.min(y + T - 1, cy));
  }
  if (hash(tx, ty, 90) < 0.5) px(ctx, ASH_LO, x + rnd(tx, ty, 91, 14), y + rnd(tx, ty, 92, 14), 2, 1);
  if (hash(tx, ty, 93) < 0.3) px(ctx, FLAKE, x + rnd(tx, ty, 94, 15), y + rnd(tx, ty, 95, 15));
}

// The brick yard: bricks on edge in herringbone, ash lying in the joints and over a corner here and there.
function brickYard(ctx, x, y, tx, ty) {
  px(ctx, MORTAR, x, y, T, T);
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const bx = x + i * 4;
      const by = y + j * 4;
      const c = pick(BRICK, hash(tx * 4 + i, ty * 4 + j, 3));
      // Herringbone: each little square is a brick laid one way or the other.
      if ((i + j + tx + ty) % 2) { px(ctx, c, bx, by, 3, 1); px(ctx, c, bx, by + 2, 3, 1); px(ctx, BRICK_HI, bx, by, 2, 1); }
      else { px(ctx, c, bx, by, 1, 3); px(ctx, c, bx + 2, by, 1, 3); px(ctx, BRICK_HI, bx, by, 1, 1); }
    }
  }
  // Ash lying in long thin drifts across the joints (never square blobs).
  for (let i = 0; i < 2; i++) {
    if (hash(tx, ty, 9 + i) > 0.5) continue;
    const sx = x + rnd(tx, ty, 11 + i, 8);
    const sy = y + rnd(tx, ty, 13 + i, 14);
    const w = 4 + rnd(tx, ty, 15 + i, 7);
    px(ctx, pick(ASH, hash(tx, ty, 17 + i)), sx, sy, w, 1);
    if (w > 6) px(ctx, ASH_HI, sx + 1, sy, w - 4, 1);
  }
}

// --- Banks and walls ---
function bankTop(ctx, x, y, tx, ty, room) {
  px(ctx, pick(BANK, hash(tx, ty, 1)), x, y, T, T);
  // Ash lying over most of it, thinning at the edge.
  px(ctx, pick(ASH, hash(tx, ty, 2)), x, y, T, T - 3);
  for (let i = 0; i < 5; i++) px(ctx, ASH_LO, x + rnd(tx, ty, 3 + i, 14), y + rnd(tx, ty, 10 + i, 12), 2 + rnd(tx, ty, 20 + i, 3), 1);
  if (hash(tx, ty, 30) < 0.4) px(ctx, CLAY_HI, x + rnd(tx, ty, 31, 12), y + rnd(tx, ty, 32, 10), 3, 1);
  const face = at(room, tx, ty + 1);
  if (face === 'W') { px(ctx, BANK_HI, x, y + T - 3, T, 1); px(ctx, pick(BANK, hash(tx, ty, 33)), x, y + T - 2, T, 2); }
}

function bankFace(ctx, x, y, tx, ty, room) {
  px(ctx, pick(BANK, hash(tx, ty, 1)), x, y, T, T);
  // The clay in bands, red and ochre, cut by the old diggers' spades.
  for (let i = 0; i < 3; i++) {
    const sy = y + 2 + i * 5 + rnd(tx, ty, 2 + i, 2);
    px(ctx, i === 1 ? OCHRE[rnd(tx, ty, 5, 2)] : BANK_LO, x, sy, T, 1);
  }
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 8 + i) < 0.5) px(ctx, BANK_LO, x + rnd(tx, ty, 10 + i, 14), y + 1 + rnd(tx, ty, 12 + i, 8), 1, 4 + rnd(tx, ty, 14 + i, 4));
  if (at(room, tx, ty - 1) !== 'W') px(ctx, BANK_HI, x, y, T, 1);
  // Ash drifted against its foot.
  const below = at(room, tx, ty + 1);
  if (below && !'#WMm'.includes(below)) {
    for (let col = 0; col < T; col++) {
      const wx = tx * T + col;
      const hgt = Math.max(0, Math.round(1.5 + Math.sin(wx * 0.37) * 1.6 + Math.sin(wx * 0.11 + 2) * 1.6));
      if (hgt) { px(ctx, ASH[col % 4], x + col, y + T - hgt, 1, hgt); px(ctx, ASH_HI, x + col, y + T - hgt, 1, 1); }
    }
  }
}

function wallTop(ctx, x, y, tx, ty, room) {
  px(ctx, pick(WALL_TOP, hash(tx, ty, 1)), x, y, T, T);
  // Coping bricks laid across, ash along the top.
  for (let i = 0; i < 4; i++) {
    px(ctx, pick(BRICK, hash(tx, ty, 2 + i)), x + i * 4, y + 4, 3, 8);
    px(ctx, BRICK_HI, x + i * 4, y + 4, 3, 1);
  }
  px(ctx, ASH_HI, x + rnd(tx, ty, 9, 8), y + 5, 4 + rnd(tx, ty, 10, 4), 1);
  if (at(room, tx, ty + 1) === 'M') px(ctx, '#3a1c14', x, y + T - 1, T, 1);
}

function wallFace(ctx, x, y, tx, ty, room) {
  px(ctx, MORTAR, x, y, T, T);
  for (let row = 0; row < 4; row++) {
    const off = (row + ty) % 2 ? 4 : 0;
    for (let i = -1; i < 3; i++) {
      const bx = x + i * 8 + off;
      const left = Math.max(x, bx);
      const right = Math.min(x + T, bx + 7);
      if (right <= left) continue;
      px(ctx, pick(BRICK, hash(tx * 3 + i, ty * 4 + row, 7)), left, y + row * 4, right - left, 3);
      px(ctx, BRICK_HI, left, y + row * 4, Math.max(1, right - left - 1), 1);
    }
  }
  // Soot streaks down from the kilns' smoke; ash on the courses.
  if (hash(tx, ty, 20) < 0.4) px(ctx, 'rgba(20, 14, 12, 0.45)', x + rnd(tx, ty, 21, 13), y, 3, 6 + rnd(tx, ty, 22, 9));
  if (hash(tx, ty, 23) < 0.5) px(ctx, ASH_HI, x + rnd(tx, ty, 24, 10), y + 4 * (1 + rnd(tx, ty, 25, 3)) - 1, 4, 1);
  const below = at(room, tx, ty + 1);
  if (below && !'#WMm'.includes(below)) px(ctx, 'rgba(0, 0, 0, 0.25)', x, y + T - 1, T, 1);
}

const LOOKS = { '.': ashOverClay, ',': scouredClay, ':': brickYard, '#': bankTop, W: bankFace, m: wallTop, M: wallFace };

export function installKilnTiles(TILES) {
  for (const [char, look] of Object.entries(LOOKS)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room, ...rest) => (isKilnRoom(room) ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room, ...rest));
  }
}

// --- Soft edges (tileBlend.js): the Ash Road's, in the works' colours. ---
const KILN_P = {
  turf: ['#8a4a34'], turfHi: '#a8624a', turfLo: '#6a3626', flowers: ['#a2743e'],
  deepRock: '#4a2618', deepRock2: '#3a1c12', rockLo: '#4a2618', rim: '#8a4e36', rock: ['#6e3a2a', '#72402c', '#6a3828'], topRock: '#8b8782',
};
const KILN_KINDS = { '.': 'ash', ':': 'road', ',': 'stubble' };

export function kilnBlendLook(room) {
  if (!isKilnRoom(room)) return null;
  const base = ashBlendLook(room);
  if (!base) return null;
  return {
    ...base,
    p: { ...base.p, ...KILN_P },
    kind: (c) => (c == null ? null : KILN_KINDS[c] ?? null),
    // The banks are natural and get soft edges; the brick walls were built straight and stay so.
    naturalWall: (c) => c === '#' || c === 'W',
    patches: { ...(base.patches ?? {}), stubble: ['#9a5a40', 0.28, '#6a3626', 0.34], road: ['#8a8680', 0.22, '#5e3a2c', 0.28] },
    lists: { ash: ['pebble', 'cinder', 'crack', 'pebble'], stubble: ['crack', 'pebble'], road: ['crack', 'cinder'] },
    chance: { ash: 0.2, stubble: 0.18, road: 0.14 },
  };
}
