import { TILE_SIZE as T } from '../config.js';
import { ashBlendLook } from './ashTiles.js';

// How Chapter 6's FLINT PITS look (area 10, rooms `fp_*`): the old flint mines under the High Downs. They
// are Ash Road rooms (`area: 'ashroad'`, so the heaps, the embers and the fights all work as they do there)
// with `tileLook: 'flint'`, and for those rooms this file draws the letters instead. Galleries cut through
// white chalk, black flint in the walls in bands like rows of eyes, the floors trodden grey and littered with
// the flakes the knappers left, old timber props holding the roof. Down here it's dark (flintPits.js lays the
// dark over all of it); what you see is what Bramble's ember shows you. (draft, 24 November 2026)
//
// Letters (each keeps the solidity it has everywhere else):
//   .  the gallery floor: chalk trodden grey, dust in the hollows (floor)
//   ,  a floor of knapped flakes: black flint chips, sharp, glinting (floor)
//   :  the old way: worn smooth by a hundred years of baskets and boots before the fire (floor)
//   =  a timber walkway (floor)
//   !  a sagging floor over a lower gallery (crumble.js makes it give way)
//   #  the rock overhead (solid)   W  a chalk face, flint in bands (solid)
//   O  a great flint nodule, black, with a white rind (solid)   R  chalk fallen from the roof (solid)
//   b / B  chalk ledges, 12 / 24 high (the jump steps)
//   /  a drop: a shaft or a sump, black, no bottom you can see (solid)
//
// tileset.js calls installFlintTiles after everything else; for any other room every letter looks as it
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

export const isFlintRoom = (room) => room?.tileLook === 'flint';

// --- Palettes ---
const FLOOR = ['#8e8a80', '#918d83', '#8b877d', '#8f8b81'];
const FLOOR_HI = '#a8a498';
const FLOOR_LO = '#77736a';
const DUST = '#9d998e';
const WAY = ['#7e7a71', '#817d74', '#7b776e'];
const WAY_HI = '#959186';
const WAY_LO = '#686459';
const FLINT = ['#1c1c22', '#2c2c34', '#44444e', '#6a6a78'];
const GLINT = '#c8d0e0';
const RIND = '#e4e0d4';
const CHALK = ['#cfcabd', '#d3cec1', '#cbc6b9'];
const CHALK_LO = '#a6a195';
const CHALK_HI = '#e6e1d4';
const ROOF = ['#3a3834', '#3d3b37', '#383632'];
const ROOF_LO = '#2a2825';
const ROOF_HI = '#4c4a45';
const TIMBER = ['#3a2c20', '#4a3828', '#5c4632', '#6e563e'];

function mottle(ctx, color, x, y, tx, ty, salt, size = 6) {
  const mx = rnd(tx, ty, salt, T - size);
  const my = rnd(tx, ty, salt + 1, T - size);
  px(ctx, color, x + mx, y + my + 1, size, size - 2);
  px(ctx, color, x + mx + 1, y + my, size - 2, size);
}

// A flake of knapped flint lying on the floor: black, a pale scar where it came off, a glint.
function flake(ctx, x, y, tx, ty, salt) {
  const fx = x + 1 + rnd(tx, ty, salt, 12);
  const fy = y + 1 + rnd(tx, ty, salt + 1, 13);
  const big = hash(tx, ty, salt + 2) < 0.35;
  px(ctx, FLINT[rnd(tx, ty, salt + 3, 2)], fx, fy, big ? 3 : 2, big ? 2 : 1);
  if (big) px(ctx, FLINT[2], fx + 1, fy, 1, 1);
  if (hash(tx, ty, salt + 4) < 0.3) px(ctx, GLINT, fx, fy, 1, 1);
}

// --- Floors ---
function floor(ctx, x, y, tx, ty) {
  px(ctx, pick(FLOOR, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.4) mottle(ctx, FLOOR_LO, x, y, tx, ty, 3, 6);
  if (hash(tx, ty, 4) < 0.3) mottle(ctx, DUST, x, y, tx, ty, 5, 5);
  // Chalk crumbs and the odd flake that got away.
  for (let i = 0; i < 3; i++) if (hash(tx, ty, 10 + i) < 0.4) px(ctx, FLOOR_HI, x + rnd(tx, ty, 13 + i, 15), y + rnd(tx, ty, 16 + i, 15), 1, 1);
  if (hash(tx, ty, 20) < 0.22) flake(ctx, x, y, tx, ty, 21);
  // Pick marks, where the floor was dressed level.
  if (hash(tx, ty, 30) < 0.18) {
    const mx = x + 2 + rnd(tx, ty, 31, 10);
    const my = y + 3 + rnd(tx, ty, 32, 10);
    px(ctx, FLOOR_LO, mx, my, 3, 1);
    px(ctx, FLOOR_LO, mx + 1, my + 1, 2, 1);
  }
}

function flakes(ctx, x, y, tx, ty) {
  px(ctx, pick(FLOOR, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.5) mottle(ctx, FLOOR_LO, x, y, tx, ty, 3, 7);
  for (let i = 0; i < 7; i++) flake(ctx, x, y, tx, ty, 40 + i * 5);
  // A white scar of chalk dust where a nodule was worked.
  if (hash(tx, ty, 90) < 0.25) px(ctx, RIND, x + rnd(tx, ty, 91, 12), y + rnd(tx, ty, 92, 14), 3, 1);
}

function oldWay(ctx, x, y, tx, ty, room) {
  px(ctx, pick(WAY, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.35) mottle(ctx, WAY_LO, x, y, tx, ty, 3, 5);
  // Worn smooth along the way it runs: a paler lane down the middle.
  const along = at(room, tx - 1, ty) === ':' || at(room, tx + 1, ty) === ':';
  const cross = at(room, tx, ty - 1) === ':' || at(room, tx, ty + 1) === ':';
  if (along || !cross) px(ctx, WAY_HI, x, y + 6 + (hash(tx, 0, 3) < 0.5 ? 0 : 1), T, 3);
  if (cross && !along) px(ctx, WAY_HI, x + 6, y, 3, T);
  if (hash(tx, ty, 20) < 0.3) flake(ctx, x, y, tx, ty, 21);
  if (hash(tx, ty, 25) < 0.25) px(ctx, FLOOR_HI, x + rnd(tx, ty, 26, 14), y + rnd(tx, ty, 27, 14), 2, 1);
}

function walkway(ctx, x, y, tx, ty, room) {
  // A floor of old timbers laid side by side, each its own shade, nails dark.
  const across = at(room, tx - 1, ty) === '=' || at(room, tx + 1, ty) === '=';
  px(ctx, TIMBER[0], x, y, T, T);
  for (let i = 0; i < 4; i++) {
    const c = TIMBER[1 + rnd(tx * 4 + i, ty, 3, 3)];
    if (across) {
      px(ctx, c, x + i * 4, y, 3, T);
      px(ctx, '#1a140e', x + i * 4 + 1, y + 2, 1, 1);
      px(ctx, '#1a140e', x + i * 4 + 1, y + T - 3, 1, 1);
    } else {
      px(ctx, c, x, y + i * 4, T, 3);
      px(ctx, '#1a140e', x + 2, y + i * 4 + 1, 1, 1);
      px(ctx, '#1a140e', x + T - 3, y + i * 4 + 1, 1, 1);
    }
  }
  if (hash(tx, ty, 9) < 0.4) px(ctx, DUST, x + rnd(tx, ty, 10, 12), y + rnd(tx, ty, 11, 12), 3, 1);
}

// A floor that sags over a lower gallery: the chalk cracked across, a split timber under it showing.
function sagging(ctx, x, y, tx, ty) {
  floor(ctx, x, y, tx, ty);
  px(ctx, 'rgba(30, 28, 24, 0.25)', x + 1, y + 1, T - 2, T - 2);
  const ox = 4 + rnd(tx, ty, 900, 8);
  const oy = 4 + rnd(tx, ty, 901, 8);
  for (const [ax, ay] of [[1, 1], [-1, 0], [0, -1], [1, -1]]) {
    let cx = ox;
    let cy = oy;
    for (let k = 0; k < 6; k++) {
      if (cx < 1 || cy < 1 || cx > T - 2 || cy > T - 2) break;
      px(ctx, '#3a3630', x + cx, y + cy);
      const w = hash(tx * 7 + k, ty * 3 + ax, 905);
      cx += ax || (w < 0.5 ? -1 : 1);
      cy += ay || (w > 0.5 ? 1 : 0);
    }
  }
  // The split timber under it, glimpsed through the widest crack.
  px(ctx, TIMBER[1], x + ox - 2, y + oy, 5, 1);
}

const FLOOR_LOOKS = { '.': floor, ',': flakes, ':': oldWay, '=': walkway, '!': sagging };
function floorFor(room, tx, ty) {
  for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
    const c = at(room, tx + dx, ty + dy);
    if (FLOOR_LOOKS[c] && c !== '!' && c !== '=') return FLOOR_LOOKS[c];
  }
  return floor;
}

// --- Rock and chalk ---
// The rock overhead, seen from above: dark, the roof of the gallery, chalk and flint under a century's soot.
function roof(ctx, x, y, tx, ty, room) {
  px(ctx, pick(ROOF, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.4) mottle(ctx, ROOF_LO, x, y, tx, ty, 3, 7);
  if (hash(tx, ty, 4) < 0.3) mottle(ctx, ROOF_HI, x, y, tx, ty, 5, 4);
  if (hash(tx, ty, 6) < 0.3) px(ctx, FLINT[0], x + rnd(tx, ty, 7, 12), y + rnd(tx, ty, 8, 13), 3, 2);
  // Where it meets a face below, the chalk shows white at its edge.
  const below = at(room, tx, ty + 1);
  if (below === 'W') { px(ctx, CHALK_LO, x, y + T - 2, T, 1); px(ctx, CHALK_HI, x, y + T - 1, T, 1); }
}

// A chalk face: white, in rough beds, a band of black flints like a row of eyes; pick marks where it was cut.
function chalkFace(ctx, x, y, tx, ty, room) {
  px(ctx, pick(CHALK, hash(tx, ty, 1)), x, y, T, T);
  for (let i = 0; i < 3; i++) {
    const sy = y + 2 + i * 5 + rnd(tx, ty, 2 + i, 2);
    px(ctx, CHALK_LO, x, sy, T, 1);
    if (hash(tx, ty, 6 + i) < 0.5) px(ctx, CHALK_HI, x + rnd(tx, ty, 9 + i, 8), sy - 1, 4 + rnd(tx, ty, 12 + i, 5), 1);
  }
  // The flint band, at the same height all along a face: knobbly nodules, each with a pale rind.
  const band = 6 + (ty % 2) * 3;
  for (let col = 0; col < T; col += 5) {
    const fx = x + col + rnd(tx * T + col, ty, 20, 2);
    const w = 3 + rnd(tx * T + col, ty, 21, 2);
    px(ctx, RIND, fx - 1, y + band - 1, w + 2, 4);
    px(ctx, FLINT[0], fx, y + band, w, 2);
    px(ctx, FLINT[2], fx, y + band, 1, 1);
  }
  // Pick marks: short slanting cuts where the miners worked the face.
  if (hash(tx, ty, 30) < 0.5) {
    const mx = x + 2 + rnd(tx, ty, 31, 10);
    const my = y + 11 + rnd(tx, ty, 32, 2);
    px(ctx, CHALK_LO, mx, my, 1, 1);
    px(ctx, CHALK_LO, mx + 1, my + 1, 1, 1);
    px(ctx, CHALK_LO, mx + 2, my + 2, 1, 1);
  }
  const above = at(room, tx, ty - 1);
  if (above !== 'W') { px(ctx, ROOF_LO, x, y, T, 1); px(ctx, CHALK_HI, x, y + 1, T, 1); }
  // Dust and chips banked at the foot.
  const below = at(room, tx, ty + 1);
  if (below && !'#W'.includes(below)) {
    px(ctx, 'rgba(40, 36, 30, 0.3)', x, y + T - 3, T, 3);
    for (let col = 0; col < T; col++) {
      const wx = tx * T + col;
      const h = Math.max(0, Math.round(1 + Math.sin(wx * 0.41) * 1.2 + Math.sin(wx * 0.13 + 1) * 1.3));
      if (h) { px(ctx, DUST, x + col, y + T - h, 1, h); if (hash(wx, ty, 40) < 0.2) px(ctx, FLINT[1], x + col, y + T - 1, 1, 1); }
    }
  }
}

// A great flint nodule: black and knobbly, a thick white rind, a chipped face glinting.
function nodule(ctx, x, y, tx, ty, room) {
  floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(30, 28, 24, 0.3)', x + 2, y + 12, 13, 3);
  px(ctx, RIND, x + 2, y + 3, 12, 11);
  px(ctx, RIND, x + 1, y + 5, 14, 7);
  px(ctx, CHALK_LO, x + 3, y + 12, 10, 2);
  px(ctx, FLINT[0], x + 4, y + 4, 8, 8);
  px(ctx, FLINT[0], x + 3, y + 6, 10, 4);
  px(ctx, FLINT[1], x + 5, y + 5, 5, 3);
  px(ctx, FLINT[3], x + 6, y + 5, 2, 1);
  px(ctx, GLINT, x + 6 + rnd(tx, ty, 3, 3), y + 6, 1, 1);
}

// Chalk fallen from the roof: white blocks, a black flint or two in them.
function rubble(ctx, x, y, tx, ty, room) {
  floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(30, 28, 24, 0.28)', x + 1, y + 12, 14, 3);
  [[1, 8, 6, 5], [6, 4, 6, 7], [11, 8, 4, 5], [3, 2, 4, 4]].forEach(([bx, by, w, h], i) => {
    if (i === 3 && hash(tx, ty, 1) < 0.5) return;
    px(ctx, CHALK[i % 3], x + bx, y + by, w, h);
    px(ctx, CHALK_HI, x + bx, y + by, w - 1, 1);
    px(ctx, CHALK_LO, x + bx, y + by + h - 1, w, 1);
    if (hash(tx, ty, 5 + i) < 0.5) px(ctx, FLINT[0], x + bx + 1, y + by + 2, 2, 1);
  });
}

function ledge(raise) {
  return (ctx, x, y, tx, ty, room) => {
    floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
    const top = y - raise;
    const same = (dx, dy) => at(room, tx + dx, ty + dy) === at(room, tx, ty);
    // The face: chalk in beds, flint in a band if it's tall.
    px(ctx, CHALK[rnd(tx, ty, 1, 3)], x, y + T - raise, T, raise);
    for (let r = 4; r < raise; r += 5) px(ctx, CHALK_LO, x, y + T - raise + r, T, 1);
    if (raise > 14) for (let col = 1; col < T; col += 5) px(ctx, FLINT[0], x + col, y + T - raise + 9, 3, 2);
    if (!same(0, 1)) px(ctx, 'rgba(30, 28, 24, 0.32)', x, y + T, T, 2);
    // The top: trodden chalk, a little darker than the floor below.
    px(ctx, pick(WAY, hash(tx, ty, 2)), x, top, T, T);
    if (hash(tx, ty, 3) < 0.4) flake(ctx, x, top, tx, ty, 4);
    if (!same(0, -1)) px(ctx, CHALK_HI, x, top, T, 1);
    if (!same(-1, 0)) px(ctx, WAY_LO, x, top, 1, T);
    if (!same(1, 0)) px(ctx, WAY_LO, x + T - 1, top, 1, T);
    if (!same(0, 1)) px(ctx, CHALK_HI, x, top + T - 1, T, 1);
  };
}

// A drop: a shaft or a sump. Black, its lip chalk, the walls going down in rings of shadow.
function drop(ctx, x, y, tx, ty, room) {
  const land = (dx, dy) => { const c = at(room, tx + dx, ty + dy); return c !== null && c !== '/'; };
  px(ctx, '#0c0b0a', x, y, T, T);
  if (hash(tx, ty, 1) < 0.3) px(ctx, '#161412', x + rnd(tx, ty, 2, 10), y + rnd(tx, ty, 3, 12), 5, 2);
  if (land(0, -1)) {
    px(ctx, CHALK[0], x, y, T, 3);
    px(ctx, CHALK_LO, x, y + 3, T, 2);
    px(ctx, '#3a3630', x, y + 5, T, 2);
    px(ctx, '#1a1816', x, y + 7, T, 2);
    for (let col = 0; col < T; col++) if (hash(tx * T + col, ty, 4) < 0.15) px(ctx, FLINT[0], x + col, y + 1, 1, 1);
  }
  if (land(-1, 0)) { px(ctx, CHALK_LO, x, y, 2, T); px(ctx, '#2a2622', x + 2, y, 1, T); }
  if (land(1, 0)) { px(ctx, CHALK_LO, x + T - 2, y, 2, T); px(ctx, '#2a2622', x + T - 3, y, 1, T); }
  if (land(0, 1)) px(ctx, CHALK_HI, x, y + T - 1, T, 1);
}

const LOOKS = {
  ...FLOOR_LOOKS,
  '#': roof, W: chalkFace,
  O: nodule, R: rubble,
  b: ledge(12), B: ledge(24),
  '/': drop,
};

export function installFlintTiles(TILES) {
  for (const [char, look] of Object.entries(LOOKS)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isFlintRoom(room) ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room));
  }
}

// --- Soft edges (tileBlend.js): the Ash Road's, in the pits' chalk and soot. ---
const FLINT_P = {
  ground: ['#8e8a80'], hi: '#a8a498', lo: '#77736a', crack: '#5a564e', speck: ['#e4e0d4', '#1c1c22', '#a8a498'],
  turf: ['#8e8a80'], turfHi: '#a8a498', turfLo: '#77736a', flowers: ['#e4e0d4'],
  deepRock: '#2a2825', deepRock2: '#1a1816', rockLo: '#a6a195', rim: '#e6e1d4', rock: ['#3a3834', '#3d3b37', '#383632'], topRock: '#3a3834',
  rubbleHi: '#e6e1d4', rubble: '#2c2c34', rubbleLo: '#1c1c22',
};
const FLINT_KINDS = { '.': 'chalk', ',': 'flakes', ':': 'way' };
const FLINT_AMP = { 'chalk|flakes': 5, 'chalk|way': 4, 'flakes|way': 4 };

export function flintBlendLook(room) {
  if (!isFlintRoom(room)) return null;
  const base = ashBlendLook(room);
  if (!base) return null;
  return {
    ...base,
    p: { ...base.p, ...FLINT_P },
    kind: (c) => (c == null ? null : FLINT_KINDS[c] ?? null),
    isLand: (k) => ['chalk', 'flakes', 'way'].includes(k),
    isWater: () => false,
    patches: { chalk: ['#a09c90', 0.26, '#77736a', 0.32], flakes: ['#8e8a80', 0.2, '#2c2c34', 0.3], way: ['#959186', 0.24, '#686459', 0.3] },
    lists: { chalk: ['pebble', 'crack', 'pebble'], flakes: ['pebble'], way: ['crack', 'pebble'] },
    chance: { chalk: 0.16, flakes: 0.1, way: 0.14 },
    edgeScatter: [{ on: 'way', from: 'chalk', colors: ['#a8a498', '#77736a', '#2c2c34'], chance: [0.16, 0.1, 0.06, 0.03, 0.015] }],
    amplitude: (a, b) => FLINT_AMP[[a, b].sort().join('|')] ?? 0,
  };
}
