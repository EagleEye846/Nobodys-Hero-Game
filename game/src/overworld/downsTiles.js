import { TILE_SIZE as T } from '../config.js';
import { ashBlendLook } from './ashTiles.js';

// How Chapter 6's HIGH DOWNS look (area 9, rooms `dn_*`, and the Watch's yard and garden, `wt_*`). They
// are Ash Road rooms (`area: 'ashroad'`, so the heaps, the embers, the weather and the fights all work as
// they do there) with `tileLook: 'downs'`, and for those rooms this file draws the letters instead. Up
// here the wind never stops: it has blown the ash off the tops, so the old pale turf and the white chalk
// show on every ridge, and dumped it in the hollows as drifts. (draft, 24 November 2026)
//
// Letters (each keeps the solidity it has everywhere else):
//   .  old turf: short, pale, grey-green, the colour of a hundred dry summers (floor)
//   ,  ash drift: soft grey, rippled by the wind (floor)
//   :  the chalk track: white, rutted, a flint here and there (floor)
//   q  deep drift: smooth, soft, no ripples (floor; in a whiteout it swallows you, downs.js)
//   X  the chalk horse's lines, under the drift (floor; downs.js draws them white once scoured)
//   ~  the dew pond (solid): clean grey-blue water in a round hollow
//   #  the top of a down (solid)  W  a chalk face, flint in bands (solid)  m / M  the same
//   O  a sarsen stone (solid)  R  fallen flints (solid)  f  a flint wall (solid)
//   b / B  chalk banks (12 / 24 high)
//   /  the scarp: the land drops away (solid)
//
// tileset.js calls installDownsTiles after everything else; for any other room every letter looks as it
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

export const isDownsRoom = (room) => room?.tileLook === 'downs';

// --- Palettes ---
const TURF = ['#7d8270', '#7a7f6d', '#808572', '#7b8070'];
const TURF_HI = '#959a86';
const TURF_LO = '#666a5a';
const BLADE = ['#8f9580', '#6e7362', '#a3a892'];
const DRIFT = ['#a39f98', '#a6a29b', '#a19d96'];
const DRIFT_HI = '#bfbbb3';
const DRIFT_LO = '#8b8780';
const DEEP = ['#b3afa8', '#b6b2ab', '#b1ada6'];
const DEEP_LO = '#9e9a93';
const CHALK = ['#d8d4c8', '#dcd8cc', '#d5d1c5'];
const CHALK_HI = '#ece8dc';
const CHALK_LO = '#bdb9ad';
const RUT = '#a9a598';
const FLINT = ['#2a2a30', '#3a3a42', '#55555e'];
const DOWN = ['#6f7462', '#6c715f', '#727765'];
const DOWN_HI = '#878c78';
const FACE = ['#cfcabd', '#d3cec1', '#cbc6b9'];
const FACE_LO = '#a8a397';
const FACE_HI = '#e6e1d4';
const POND = ['#5a6e74', '#5c7076', '#586c72'];
const POND_HI = '#8aa2a6';
const POND_LO = '#46585c';

// A soft lumpy patch of another tone (never a plain square).
function mottle(ctx, color, x, y, tx, ty, salt, size = 6) {
  const mx = rnd(tx, ty, salt, T - size);
  const my = rnd(tx, ty, salt + 1, T - size);
  px(ctx, color, x + mx, y + my + 1, size, size - 2);
  px(ctx, color, x + mx + 1, y + my, size - 2, size);
}

// A knapped flint lying in the chalk: black, with a pale rind.
function flintBit(ctx, x, y, tx, ty, salt) {
  const fx = x + 1 + rnd(tx, ty, salt, 12);
  const fy = y + 1 + rnd(tx, ty, salt + 1, 12);
  px(ctx, FLINT[0], fx, fy, 3, 2);
  px(ctx, FLINT[2], fx, fy, 1, 1);
  px(ctx, '#e8e4d8', fx + 2, fy + 1, 1, 1);
}

// --- Floors ---
function turf(ctx, x, y, tx, ty) {
  px(ctx, pick(TURF, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.3) mottle(ctx, TURF_LO, x, y, tx, ty, 3, 5);
  if (hash(tx, ty, 4) < 0.25) mottle(ctx, TURF_HI, x, y, tx, ty, 5, 4);
  // Short blades, all leaning the same way: the wind's way.
  for (let i = 0; i < 7; i++) {
    if (hash(tx, ty, 10 + i) < 0.35) continue;
    const bx = x + rnd(tx, ty, 20 + i, 15);
    const by = y + 2 + rnd(tx, ty, 30 + i, 13);
    px(ctx, pick(BLADE, hash(tx, ty, 40 + i)), bx, by, 1, 2);
    px(ctx, BLADE[2], bx + 1, by - 1, 1, 1);
  }
  // A little grey ash caught low in it, and a chalk crumb.
  if (hash(tx, ty, 50) < 0.35) px(ctx, DRIFT[0], x + rnd(tx, ty, 51, 12), y + rnd(tx, ty, 52, 14), 3, 1);
  if (hash(tx, ty, 53) < 0.12) px(ctx, CHALK_HI, x + rnd(tx, ty, 54, 15), y + rnd(tx, ty, 55, 15), 1, 1);
}

function drift(ctx, x, y, tx, ty) {
  px(ctx, pick(DRIFT, hash(tx, ty, 1)), x, y, T, T);
  // Ripples blown into it, running across tiles in long shallow waves.
  for (let row = 2; row < T; row += 5) {
    const wy = ty * T + row;
    for (let col = 0; col < T; col++) {
      const wx = tx * T + col;
      const k = Math.sin(wx * 0.32 + wy * 0.9) + Math.sin(wx * 0.07 + wy * 0.3);
      if (k > 1.1) px(ctx, DRIFT_HI, x + col, y + row, 1, 1);
      else if (k < -1.2) px(ctx, DRIFT_LO, x + col, y + row + 1, 1, 1);
    }
  }
  if (hash(tx, ty, 5) < 0.15) px(ctx, '#c9c5bd', x + rnd(tx, ty, 6, 14), y + rnd(tx, ty, 7, 14), 2, 1);
}

function deepDrift(ctx, x, y, tx, ty) {
  px(ctx, pick(DEEP, hash(tx, ty, 1)), x, y, T, T);
  // Smooth: no ripples, only a faint hollow here and there where it has settled.
  if (hash(tx, ty, 2) < 0.4) mottle(ctx, DEEP_LO, x, y, tx, ty, 3, 7);
  if (hash(tx, ty, 4) < 0.3) px(ctx, '#c6c2ba', x + rnd(tx, ty, 5, 12), y + rnd(tx, ty, 6, 14), 4, 1);
}

function chalkTrack(ctx, x, y, tx, ty, room) {
  px(ctx, pick(CHALK, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.3) mottle(ctx, CHALK_LO, x, y, tx, ty, 3, 5);
  // Two cart ruts, along the way the track runs.
  const along = at(room, tx - 1, ty) === ':' || at(room, tx + 1, ty) === ':';
  const cross = at(room, tx, ty - 1) === ':' || at(room, tx, ty + 1) === ':';
  if (along || !cross) for (const ry of [4, 11]) px(ctx, RUT, x, y + ry + (hash(tx, ry, 3) < 0.5 ? 0 : 1), T, 1);
  if (cross && !along) for (const rx of [4, 11]) px(ctx, RUT, x + rx, y, 1, T);
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 10 + i) < 0.3) flintBit(ctx, x, y, tx, ty, 12 + i * 3);
  if (hash(tx, ty, 20) < 0.3) px(ctx, CHALK_HI, x + rnd(tx, ty, 21, 12), y + rnd(tx, ty, 22, 14), 3, 1);
  // Ash drifted along its edges.
  if (hash(tx, ty, 30) < 0.4) px(ctx, DRIFT[1], x + rnd(tx, ty, 31, 10), y + (hash(tx, ty, 32) < 0.5 ? 0 : T - 2), 5, 2);
}

// The horse's lines under the drift: the drift lies a little flatter over them (downs.js draws the chalk
// once Ves has scoured them clear).
function horseBuried(ctx, x, y, tx, ty) {
  drift(ctx, x, y, tx, ty);
  if (hash(tx, ty, 9) < 0.4) px(ctx, '#b0aca4', x + 2 + rnd(tx, ty, 10, 8), y + 3 + rnd(tx, ty, 11, 10), 5, 1);
}

const FLOOR_LOOKS = { '.': turf, ',': drift, ':': chalkTrack, q: deepDrift, X: horseBuried };
// What's under a stone, a wall or a bank: the floor most of its neighbours are.
function floorFor(room, tx, ty) {
  for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
    const c = at(room, tx + dx, ty + dy);
    if (FLOOR_LOOKS[c] && c !== 'X' && c !== 'q') return FLOOR_LOOKS[c];
  }
  return turf;
}

// --- Water ---
function pond(ctx, x, y, tx, ty, room) {
  px(ctx, pick(POND, hash(tx, ty, 1)), x, y, T, T);
  // The sky in it: pale streaks, and the odd ring where something touched it.
  if (hash(tx, ty, 2) < 0.5) px(ctx, POND_HI, x + rnd(tx, ty, 3, 10), y + rnd(tx, ty, 4, 14), 5, 1);
  if (hash(tx, ty, 5) < 0.25) px(ctx, '#a8bcbe', x + rnd(tx, ty, 6, 12), y + rnd(tx, ty, 7, 14), 2, 1);
  // A chalky rim where it meets the bank.
  const edge = (dx, dy) => at(room, tx + dx, ty + dy) !== '~';
  if (edge(0, -1)) { px(ctx, POND_LO, x, y, T, 2); px(ctx, CHALK_LO, x, y, T, 1); }
  if (edge(0, 1)) px(ctx, CHALK[1], x, y + T - 1, T, 1);
  if (edge(-1, 0)) px(ctx, CHALK_LO, x, y, 1, T);
  if (edge(1, 0)) px(ctx, CHALK_LO, x + T - 1, y, 1, T);
}

// --- The downs themselves ---
// The top of a down: the same turf, a shade darker, rounded off where it meets the face.
function downTop(ctx, x, y, tx, ty, room) {
  px(ctx, pick(DOWN, hash(tx, ty, 1)), x, y, T, T);
  for (let i = 0; i < 6; i++) {
    if (hash(tx, ty, 10 + i) < 0.4) continue;
    px(ctx, pick(BLADE, hash(tx, ty, 20 + i)), x + rnd(tx, ty, 30 + i, 15), y + rnd(tx, ty, 40 + i, 14), 1, 2);
  }
  if (hash(tx, ty, 50) < 0.2) mottle(ctx, '#5e6252', x, y, tx, ty, 51, 5);
  const face = at(room, tx, ty + 1);
  if (face === 'W' || face === 'M') { px(ctx, DOWN_HI, x, y + T - 2, T, 1); px(ctx, FACE_HI, x, y + T - 1, T, 1); }
}

// A chalk face: white, in rough beds, with a band of black flints like a row of eyes.
function chalkFace(ctx, x, y, tx, ty, room) {
  px(ctx, pick(FACE, hash(tx, ty, 1)), x, y, T, T);
  for (let i = 0; i < 3; i++) {
    const sy = y + 3 + i * 5 + rnd(tx, ty, 2 + i, 2);
    px(ctx, FACE_LO, x, sy, T, 1);
    if (hash(tx, ty, 6 + i) < 0.5) px(ctx, FACE_HI, x + rnd(tx, ty, 9 + i, 8), sy - 1, 4 + rnd(tx, ty, 12 + i, 5), 1);
  }
  // The flint band, at the same height all along a face.
  const band = 7 + (ty % 2) * 2;
  for (let col = 1; col < T; col += 4) {
    const fx = x + col + rnd(tx * T + col, ty, 20, 2);
    px(ctx, FLINT[0], fx, y + band, 2 + rnd(tx * T + col, ty, 21, 2), 2);
    px(ctx, FLINT[1], fx, y + band, 1, 1);
  }
  const above = at(room, tx, ty - 1);
  if (above !== 'W' && above !== 'M') { px(ctx, TURF_LO, x, y, T, 1); px(ctx, FACE_HI, x, y + 1, T, 1); }
  // Ash drifted up against the foot, ragged.
  const below = at(room, tx, ty + 1);
  if (below && !'#WMm'.includes(below)) {
    px(ctx, 'rgba(60, 60, 50, 0.25)', x, y + T - 3, T, 3);
    for (let col = 0; col < T; col++) {
      const wx = tx * T + col;
      const hgt = Math.max(0, Math.round(1 + Math.sin(wx * 0.37) * 1.4 + Math.sin(wx * 0.11 + 2) * 1.6));
      if (hgt) { px(ctx, DRIFT[col % 3], x + col, y + T - hgt, 1, hgt); px(ctx, DRIFT_HI, x + col, y + T - hgt, 1, 1); }
    }
  }
}

// A sarsen: a big grey stone lying on the down, lichen on its back.
function sarsen(ctx, x, y, tx, ty, room) {
  floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(40, 40, 30, 0.28)', x + 2, y + 12, 13, 3);
  px(ctx, '#6e6a62', x + 2, y + 4, 12, 10);
  px(ctx, '#6e6a62', x + 1, y + 6, 14, 6);
  px(ctx, '#86827a', x + 3, y + 4, 9, 6);
  px(ctx, '#9a968c', x + 4, y + 4, 5, 2);
  px(ctx, '#55524b', x + 8, y + 10, 5, 1);
  // Lichen, pale yellow-green.
  if (hash(tx, ty, 3) < 0.7) px(ctx, '#b8b884', x + 4 + rnd(tx, ty, 4, 5), y + 5, 2, 1);
  if (hash(tx, ty, 5) < 0.5) px(ctx, '#c8c49a', x + 9, y + 6 + rnd(tx, ty, 6, 3), 1, 1);
}

// Flints fallen in a heap off a wall or out of a face.
function flintHeap(ctx, x, y, tx, ty, room) {
  floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(40, 40, 30, 0.25)', x + 1, y + 12, 14, 3);
  [[1, 8, 5, 4], [5, 5, 6, 6], [10, 9, 5, 4], [3, 3, 4, 3], [9, 3, 4, 4]].forEach(([bx, by, w, h], i) => {
    if (i === 4 && hash(tx, ty, 1) < 0.5) return;
    px(ctx, i % 2 ? FLINT[1] : FLINT[0], x + bx, y + by, w, h);
    px(ctx, '#d8d4c8', x + bx, y + by, w - 1, 1);
    px(ctx, FLINT[2], x + bx + 1, y + by + 1, 1, 1);
  });
}

// A flint wall: knapped flints set in chalk mortar, capped with turf where it's whole.
function flintWall(ctx, x, y, tx, ty, room) {
  floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
  const same = (dx, dy) => at(room, tx + dx, ty + dy) === 'f';
  px(ctx, 'rgba(40, 40, 30, 0.3)', x, y + 13, T, 3);
  const top = 2;
  px(ctx, '#c4c0b4', x + (same(-1, 0) ? 0 : 1), y + top, T - (same(-1, 0) ? 0 : 1) - (same(1, 0) ? 0 : 1), 12);
  for (let row = 0; row < 4; row++) {
    for (let k = 0; k < 4; k++) {
      const fx = x + 1 + k * 4 + ((row % 2) * 2) + rnd(tx * 4 + k, ty * 4 + row, 3, 1);
      if (fx > x + T - 3) continue;
      px(ctx, pick(FLINT, hash(tx * 4 + k, ty * 4 + row, 4)), fx, y + top + 1 + row * 3, 3, 2);
    }
  }
  // Turf cap.
  px(ctx, DOWN[0], x, y + top - 1, T, 2);
  if (hash(tx, ty, 9) < 0.5) px(ctx, BLADE[2], x + rnd(tx, ty, 10, 14), y + top - 2, 1, 1);
  if (!same(0, 1)) px(ctx, '#8a8678', x, y + 13, T, 1);
}

function bank(raise) {
  return (ctx, x, y, tx, ty, room) => {
    floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
    const top = y - raise;
    const same = (dx, dy) => at(room, tx + dx, ty + dy) === at(room, tx, ty);
    // The face: chalk, the turf rolled over its lip.
    px(ctx, FACE[rnd(tx, ty, 1, 3)], x, y + T - raise, T, raise);
    for (let r = 4; r < raise; r += 5) px(ctx, FACE_LO, x, y + T - raise + r, T, 1);
    if (raise > 14) for (let col = 1; col < T; col += 5) px(ctx, FLINT[0], x + col, y + T - raise + 9, 2, 1);
    if (!same(0, 1)) px(ctx, 'rgba(40, 40, 30, 0.3)', x, y + T, T, 2);
    // The top: turf.
    px(ctx, pick(DOWN, hash(tx, ty, 2)), x, top, T, T);
    for (let i = 0; i < 4; i++) if (hash(tx, ty, 10 + i) < 0.6) px(ctx, pick(BLADE, hash(tx, ty, 14 + i)), x + rnd(tx, ty, 20 + i, 15), top + rnd(tx, ty, 30 + i, 14), 1, 2);
    if (!same(0, -1)) px(ctx, DOWN_HI, x, top, T, 1);
    // (draft, 29 Nov 2026) The long sides: the turf worn off the bank's shoulders down to white chalk, with
    // flints in it, so a bank running north-south reads as a bank and not a flat stripe (the shading and
    // the shadow beside it are ch6Depth.js's). Sunlit on the west shoulder, in shade on the east.
    for (const side of [-1, 1]) {
      if (same(side, 0)) continue;
      for (let ly = 0; ly < T; ly++) {
        const w = 2 + rnd(tx, ty * T + ly >> 2, 40 + side, 3); // 2-4 px, changing every few pixels
        const sx = side < 0 ? x : x + T - w;
        px(ctx, side < 0 ? pick(CHALK, hash(tx, ty * T + ly, 41)) : FACE_LO, sx, top + ly, w, 1);
        px(ctx, side < 0 ? CHALK_LO : '#8f8a7e', side < 0 ? sx + w : sx - 1, top + ly, 1, 1);
        if (hash(tx * 3 + side, ty * T + ly, 42) < 0.1) px(ctx, FLINT[rnd(tx, ty * T + ly, 43, 3)], sx + (side < 0 ? 0 : w - 2), top + ly, 2, 1);
      }
    }
    // A sheep track worn along the top, chalk showing through the turf in scuffs.
    if (same(0, -1) || same(0, 1)) for (let i = 0; i < 3; i++) if (hash(tx, ty, 50 + i) < 0.55) px(ctx, CHALK_LO, x + 6 + rnd(tx, ty, 53 + i, 4), top + rnd(tx, ty, 56 + i, 13), 2, 2);
    if (!same(0, 1)) px(ctx, FACE_HI, x, top + T - 1, T, 1);
  };
}

// The scarp: the edge of the downs, and the red country far below.
function scarp(ctx, x, y, tx, ty, room) {
  const land = (dx, dy) => { const c = at(room, tx + dx, ty + dy); return c !== null && c !== '/'; };
  // Far below: dark ground, the glow of the red country in threads, haze over it.
  px(ctx, '#2a2422', x, y, T, T);
  for (let row = 0; row < T; row += 3) {
    const wy = ty * T + row;
    for (let col = 0; col < T; col += 2) {
      const wx = tx * T + col;
      const k = Math.sin(wx * 0.05 + wy * 0.21) + Math.sin(wx * 0.013 - wy * 0.07);
      if (k > 1.3) px(ctx, '#8a2a0c', x + col, y + row, 2, 1);
      else if (k > 0.9) px(ctx, '#4a2218', x + col, y + row, 2, 1);
    }
  }
  px(ctx, 'rgba(120, 110, 100, 0.25)', x, y, T, T);
  // The lip, where the turf breaks off into white chalk.
  if (land(0, -1)) {
    px(ctx, FACE[0], x, y, T, 6);
    for (let col = 0; col < T; col++) {
      const d = 5 + Math.round(Math.sin((tx * T + col) * 0.5) * 1.5 + hash(tx * T + col, ty, 3) * 2);
      px(ctx, FACE_LO, x + col, y + d, 1, 1);
      if (hash(tx * T + col, ty, 4) < 0.15) px(ctx, FLINT[0], x + col, y + 2 + rnd(tx * T + col, ty, 5, 3), 1, 1);
    }
  }
  if (land(-1, 0)) px(ctx, FACE[1], x, y, 3, T);
  if (land(1, 0)) px(ctx, FACE[1], x + T - 3, y, 3, T);
}

const LOOKS = {
  ...FLOOR_LOOKS,
  '~': pond,
  '#': downTop, m: downTop, W: chalkFace, M: chalkFace,
  O: sarsen, R: flintHeap, f: flintWall,
  b: bank(12), B: bank(24),
  '/': scarp,
};

export function installDownsTiles(TILES) {
  for (const [char, look] of Object.entries(LOOKS)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isDownsRoom(room) ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room));
  }
}

// --- Soft edges (tileBlend.js): the Ash Road's, in the downs' colours. ---
const DOWNS_P = {
  ground: ['#7d8270'], hi: '#959a86', lo: '#5e6252', crack: '#55594a', speck: ['#d8d4c8', '#2a2a30', '#8f9580'],
  turf: ['#7d8270'], turfHi: '#959a86', turfLo: '#666a5a', flowers: ['#d8d4c8', '#c8c49a'],
  deepRock: '#5e6252', deepRock2: '#4e5244', rockLo: '#a8a397', rim: '#e6e1d4', rock: ['#6f7462', '#6c715f', '#727765'], topRock: '#6f7462',
  rubbleHi: '#d8d4c8', rubble: '#3a3a42', rubbleLo: '#2a2a30',
  water: '#5a6e74', wave: '#8aa2a6', foam: '#d8d4c8', lip: '#bdb9ad', deep: '#46585c', troughs: '#46585c',
  shallow: '#6a7e84', shallowHi: '#8aa2a6', glint: '#c8d8d8', wetLine: '#a8a397', underHi: '#8aa2a6',
};
const DOWNS_KINDS = { '.': 'turf', ',': 'drift', ':': 'chalk', q: 'deep', X: 'drift', '~': 'water' };
const DOWNS_AMP = { 'drift|turf': 6, 'chalk|turf': 4, 'chalk|drift': 5, 'deep|drift': 3, 'deep|turf': 6, 'chalk|deep': 5 };

export function downsBlendLook(room) {
  if (!isDownsRoom(room)) return null;
  const base = ashBlendLook(room);
  if (!base) return null;
  return {
    ...base,
    p: { ...base.p, ...DOWNS_P },
    kind: (c) => (c == null ? null : DOWNS_KINDS[c] ?? null),
    isLand: (k) => ['turf', 'drift', 'chalk', 'deep'].includes(k),
    isWater: (k) => k === 'water',
    patches: { turf: ['#8a8f7a', 0.3, '#5e6252', 0.34], drift: ['#b6b2ab', 0.28, '#8b8780', 0.32], chalk: ['#e2ded2', 0.24, '#bdb9ad', 0.3], deep: ['#bcb8b1', 0.2, '#a39f98', 0.26] },
    lists: { turf: ['pebble', 'twig', 'pebble'], drift: ['pebble'], chalk: ['crack', 'pebble'], deep: [] },
    chance: { turf: 0.2, drift: 0.12, chalk: 0.16, deep: 0 },
    edgeScatter: [{ on: 'turf', from: 'drift', colors: ['#a39f98', '#bfbbb3', '#8b8780'], chance: [0.22, 0.14, 0.08, 0.04, 0.02] }],
    amplitude: (a, b) => DOWNS_AMP[[a, b].sort().join('|')] ?? 0,
  };
}
