import { TILE_SIZE as T } from '../config.js';
import { ashBlendLook } from './ashTiles.js';

// How Chapter 6's EMBER LANDS look (area 5, rooms `el_*`). They are Ash Road rooms
// (`area: 'ashroad'`, so the heaps, the embers, the weather and the fights all work as
// they do there) with `tileLook: 'ember'`, and for those rooms this file draws the
// letters instead: the grey ash has burnt off here, and what's left is black. Cracked
// black ground, clinker, the old road's slabs gone dark, basalt that stands in columns,
// and the ground that is still hot. (draft, 23 November 2026)
//
// Letters (each keeps the solidity it has everywhere else; `+`, `-` and `/` are new):
//   .  black ground: burnt-out ash, packed hard (floor)
//   ,  clinker: lumps of fused cinder (floor)
//   :  the old road, its slabs blackened (floor)
//   q  grey ash still lying (floor): where the Ash Road gives out
//   +  HOT GROUND (floor, NEW): a crust over fire, glowing between its plates. You can
//      walk on it, not stand on it (emberLands.js): run across, or don't.
//   -  a cool stone (floor, NEW): a flat slab of old grey rock the heat never got into
//   /  a chasm (solid, NEW): the ground fallen away to a glow far down
//   =  a bridge of fitted stone (floor; elsewhere it's the marsh's duckboards. Not `g`, which is the
//      rope bridge that sags, nor `_`, which is the mountain's open sky)
//   #  basalt top (solid)  W  basalt face, in columns (solid)  m / M  the same, inner ridges
//   O  a basalt boulder (solid)  R  rubble (solid)  b / B  basalt ledges (12 / 24 high)
//   *  a hot crack (solid until ash smothers it, as on the Ash Road)
//   T  a burnt tree, J  a stump or post (standing: drawn as on the Ash Road)
//
// tileset.js calls installEmberTiles after the Ash Road's and Hearth's; for any other
// room every letter looks as it always has.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

export const isEmberRoom = (room) => room?.tileLook === 'ember';

// --- Palettes ---
const GROUND = ['#463f3b', '#48413d', '#443d39', '#47403c'];
const GROUND_HI = '#58504b';
const GROUND_LO = '#3a3431';
const ASHFLECK = '#6a6560';
const CLINK = ['#3e342f', '#3a302b', '#41362f'];
const CLINK_LUMP = ['#564640', '#4a3c34', '#60504a'];
const SLAB = ['#4a4440', '#47413d', '#4d4743'];
const SLAB_HI = '#5c5550';
const JOINT = '#1c1816';
const GREY = ['#8b8782', '#8d8984', '#8a8681'];
const GREY_HI = '#a6a29b';
const GREY_LO = '#74706b';
const CRUST = ['#26140f', '#2a1610', '#22120d'];
const CRUST_HI = '#4a2a1e';
const VEIN = ['#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070'];
const COOL = ['#6a6660', '#6e6a63', '#66625c'];
const COOL_HI = '#86827a';
const COOL_LO = '#4a4642';
const BASALT = ['#121010', '#141111', '#100e0e'];
const BASALT_HI = '#2e2826';
const BASALT_LO = '#0e0c0b';
const COLUMN = ['#2a2523', '#2f2927', '#262120', '#322c29'];
const RIM = '#5a2a18';

// A soft lumpy patch of another tone (never a plain square).
function mottle(ctx, color, x, y, tx, ty, salt, size = 6) {
  const mx = rnd(tx, ty, salt, T - size);
  const my = rnd(tx, ty, salt + 1, T - size);
  px(ctx, color, x + mx, y + my + 1, size, size - 2);
  px(ctx, color, x + mx + 1, y + my, size - 2, size);
}

// Is anything hot next to this tile (for the red light on its edges)?
function nearHeat(room, tx, ty) {
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const c = at(room, tx + dx, ty + dy);
    if (c === '+' || c === '*' || c === '/') return true;
  }
  return false;
}

// --- Floors ---
function blackGround(ctx, x, y, tx, ty, room) {
  px(ctx, pick(GROUND, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.18) mottle(ctx, GROUND_LO, x, y, tx, ty, 3, 5);
  // Hairline cracks in the baked crust, running across tiles.
  for (let i = 0; i < 2; i++) {
    if (hash(tx, ty, 5 + i) > 0.45) continue;
    let cx = x + rnd(tx, ty, 7 + i, 14);
    let cy = y + rnd(tx, ty, 9 + i, 14);
    const len = 4 + rnd(tx, ty, 11 + i, 7);
    for (let k = 0; k < len; k++) {
      px(ctx, GROUND_LO, cx, cy);
      cx += hash(tx, ty, 20 + k + i * 9) < 0.6 ? 1 : 0;
      cy += hash(tx, ty, 40 + k + i * 9) < 0.5 ? 1 : -1;
      if (cx >= x + T || cy < y || cy >= y + T) break;
    }
  }
  // Pale flecks of ash that didn't burn, and a crumb of something brighter.
  for (let i = 0; i < 3; i++) if (hash(tx, ty, 60 + i) < 0.4) px(ctx, ASHFLECK, x + rnd(tx, ty, 63 + i, 15), y + rnd(tx, ty, 66 + i, 15));
  if (hash(tx, ty, 70) < 0.25) px(ctx, GROUND_HI, x + rnd(tx, ty, 71, 12), y + rnd(tx, ty, 72, 15), 3, 1);
  if (hash(tx, ty, 73) < 0.07) px(ctx, VEIN[0], x + rnd(tx, ty, 74, 15), y + rnd(tx, ty, 75, 15));
  // The red of the heat beside it, catching the edge of the ground.
  if (room && nearHeat(room, tx, ty) && hash(tx, ty, 76) < 0.6) px(ctx, RIM, x + rnd(tx, ty, 77, 12), y + rnd(tx, ty, 78, 14), 2, 1);
}

function clinkerFloor(ctx, x, y, tx, ty, room) {
  px(ctx, pick(CLINK, hash(tx, ty, 1)), x, y, T, T);
  // Lumps of fused cinder, each with a lit top and a black shadow under.
  const n = 4 + rnd(tx, ty, 2, 4);
  for (let i = 0; i < n; i++) {
    const lx = x + rnd(tx, ty, 10 + i, 13);
    const ly = y + rnd(tx, ty, 20 + i, 13);
    const w = 2 + rnd(tx, ty, 30 + i, 2);
    px(ctx, JOINT, lx, ly + 2, w, 1);
    px(ctx, pick(CLINK_LUMP, hash(tx, ty, 40 + i)), lx, ly, w, 2);
    px(ctx, '#6a564a', lx, ly, 1, 1);
  }
  if (hash(tx, ty, 50) < 0.14) px(ctx, VEIN[1], x + rnd(tx, ty, 51, 14), y + rnd(tx, ty, 52, 14));
  if (hash(tx, ty, 53) < 0.3) px(ctx, ASHFLECK, x + rnd(tx, ty, 54, 15), y + rnd(tx, ty, 55, 15));
}

function roadFloor(ctx, x, y, tx, ty, room) {
  blackGround(ctx, x, y, tx, ty, room);
  // The old road's flagstones, baked dark; one or two showing whole, the cinders in their joints.
  const stones = 1 + rnd(tx, ty, 80, 2);
  for (let i = 0; i < stones; i++) {
    const w = 7 + rnd(tx, ty, 81 + i, 5);
    const h = 5 + rnd(tx, ty, 85 + i, 3);
    const sx = x + rnd(tx, ty, 90 + i, T - w);
    const sy = y + rnd(tx, ty, 95 + i, T - h);
    px(ctx, JOINT, sx, sy + h, w, 1);
    px(ctx, pick(SLAB, hash(tx, ty, 100 + i)), sx, sy, w, h);
    px(ctx, SLAB_HI, sx, sy, w - 1, 1);
    if (hash(tx, ty, 105 + i) < 0.35) px(ctx, JOINT, sx + rnd(tx, ty, 106 + i, w), sy + 1, 1, h - 2);
  }
}

function greyAsh(ctx, x, y, tx, ty) {
  px(ctx, pick(GREY, hash(tx, ty, 1)), x, y, T, T);
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 2 + i) > 0.55) continue;
    const sx = x + rnd(tx, ty, 12 + i, 10);
    const sy = y + rnd(tx, ty, 15 + i, 14);
    px(ctx, i % 2 ? '#93908a' : '#83807a', sx, sy, 3 + rnd(tx, ty, 18 + i, 6), 1);
  }
  if (hash(tx, ty, 8) < 0.35) {
    const ry = y + 3 + rnd(tx, ty, 9, 10);
    const rx = x + rnd(tx, ty, 10, 6);
    const len = 5 + rnd(tx, ty, 11, 6);
    px(ctx, GREY_HI, rx, ry, len, 1);
    px(ctx, GREY_LO, rx + 1, ry + 1, len - 1, 1);
  }
  // Already thinning: a black crumb or two showing through.
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 20 + i) < 0.4) px(ctx, GROUND[0], x + rnd(tx, ty, 30 + i, 15), y + rnd(tx, ty, 40 + i, 15), 2, 1);
}

// Hot ground: a crust of dark plates over fire, the fire showing in the joints between them. The
// plates are cells round points scattered in world space (so the joints run on from tile to tile and
// never line up into a grid): a pixel nearly as close to its second-nearest point as its nearest is in
// a joint, and glows; the nearer the middle of a plate, the darker and cooler. The glow breathes, drawn
// live by emberLands.js over this.
const PLATE = 11;
function platePoint(cx, cy) {
  return [cx * PLATE + 1 + hash(cx, cy, 31) * (PLATE - 2), cy * PLATE + 1 + hash(cx, cy, 37) * (PLATE - 2)];
}
function hotGround(ctx, x, y, tx, ty, room) {
  for (let py = 0; py < T; py++) {
    for (let pxl = 0; pxl < T; pxl++) {
      const wx = tx * T + pxl + 0.5;
      const wy = ty * T + py + 0.5;
      const cx0 = Math.floor(wx / PLATE);
      const cy0 = Math.floor(wy / PLATE);
      let d1 = 1e9;
      let d2 = 1e9;
      let near = 0;
      for (let cy = cy0 - 1; cy <= cy0 + 1; cy++) {
        for (let cx = cx0 - 1; cx <= cx0 + 1; cx++) {
          const [fx, fy] = platePoint(cx, cy);
          const d = Math.hypot(fx - wx, fy - wy);
          if (d < d1) { d2 = d1; d1 = d; near = cx * 7 + cy * 13; } else if (d < d2) d2 = d;
        }
      }
      const edge = d2 - d1;
      let c;
      if (edge < 0.8) c = hash(Math.floor(wx), Math.floor(wy), 3) < 0.25 ? VEIN[3] : VEIN[2];
      else if (edge < 1.5) c = VEIN[1];
      else if (edge < 2.3) c = VEIN[0];
      else c = d1 < 1.6 ? CRUST_HI : CRUST[Math.floor(hash(near, 1, 9) * CRUST.length) % CRUST.length];
      ctx.fillStyle = c;
      ctx.fillRect(x + pxl, y + py, 1, 1);
    }
  }
}

// A cool stone: a flat slab of old grey rock, worn smooth, a ring of soot round its foot.
function coolStone(ctx, x, y, tx, ty, room) {
  // What it sits in (hot ground, mostly): drawn first, so the stone's round edge shows it.
  const under = ['+', '.', ','].find((c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(room, tx + dx, ty + dy) === c)) ?? '.';
  (under === '+' ? hotGround : under === ',' ? clinkerFloor : blackGround)(ctx, x, y, tx, ty, room);
  const same = (dx, dy) => at(room, tx + dx, ty + dy) === '-';
  // The slab: square where it joins another, rounded where it doesn't.
  const l = same(-1, 0) ? 0 : 1;
  const r = same(1, 0) ? T : T - 1;
  const t = same(0, -1) ? 0 : 1;
  const b = same(0, 1) ? T : T - 2;
  px(ctx, JOINT, x + l, y + t, r - l, b - t + 1);
  px(ctx, pick(COOL, hash(tx, ty, 1)), x + l + (same(-1, 0) ? 0 : 1), y + t, r - l - (same(-1, 0) ? 0 : 1) - (same(1, 0) ? 0 : 1), b - t);
  px(ctx, pick(COOL, hash(tx, ty, 2)), x + l, y + t + (same(0, -1) ? 0 : 1), r - l, b - t - (same(0, -1) ? 0 : 1) - (same(0, 1) ? 0 : 1));
  if (!same(0, -1)) px(ctx, COOL_HI, x + l + 2, y + t, r - l - 4, 1);
  if (!same(0, 1)) px(ctx, COOL_LO, x + l + 1, y + b - 1, r - l - 2, 1);
  // Its own grain: a few pale streaks and pits.
  for (let i = 0; i < 3; i++) if (hash(tx, ty, 10 + i) < 0.6) px(ctx, i % 2 ? COOL_HI : COOL_LO, x + 3 + rnd(tx, ty, 13 + i, 9), y + 3 + rnd(tx, ty, 16 + i, 9), 2 + rnd(tx, ty, 19 + i, 3), 1);
  if (hash(tx, ty, 22) < 0.4) px(ctx, '#5a5650', x + 4 + rnd(tx, ty, 23, 8), y + 5 + rnd(tx, ty, 24, 6), 1, 1);
}

// A chasm: the ground broken away. Its north side shows as a cliff going down (in columns,
// like the basalt), the rest is dark, with a red glow coming up from far below.
function chasm(ctx, x, y, tx, ty, room) {
  // One tile across (a split in the floor, not a gorge): a deep black fissure, its lips ragged, the fire
  // a thread at the bottom.
  const up = at(room, tx, ty - 1) === '/';
  const down = at(room, tx, ty + 1) === '/';
  const side = at(room, tx - 1, ty) === '/' || at(room, tx + 1, ty) === '/';
  if (!up && !down && side) {
    floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
    for (let col = 0; col < T; col++) {
      const wx = tx * T + col;
      const top = 3 + Math.round(Math.sin(wx * 0.6) * 1.2 + hash(wx, ty, 3) * 1.5);
      const bot = T - 3 - Math.round(Math.sin(wx * 0.45 + 2) * 1.2 + hash(wx, ty, 5) * 1.5);
      px(ctx, '#0a0707', x + col, y + top, 1, bot - top);
      px(ctx, BASALT_HI, x + col, y + top, 1, 1);
      const mid = Math.round((top + bot) / 2 + Math.sin(wx * 0.3) * 1.5);
      px(ctx, hash(wx, ty, 7) < 0.3 ? VEIN[2] : VEIN[0], x + col, y + mid, 1, 1);
    }
    return;
  }
  if (!side) {
    // One tile wide, running up and down: the same, turned.
    floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
    for (let row = 0; row < T; row++) {
      const wy = ty * T + row;
      const l = 3 + Math.round(Math.sin(wy * 0.6) * 1.2 + hash(tx, wy, 3) * 1.5);
      const r = T - 3 - Math.round(Math.sin(wy * 0.45 + 2) * 1.2 + hash(tx, wy, 5) * 1.5);
      px(ctx, '#0a0707', x + l, y + row, r - l, 1);
      px(ctx, BASALT_HI, x + l, y + row, 1, 1);
      const mid = Math.round((l + r) / 2 + Math.sin(wy * 0.3) * 1.5);
      px(ctx, hash(tx, wy, 7) < 0.3 ? VEIN[2] : VEIN[0], x + mid, y + row, 1, 1);
    }
    return;
  }
  const depth = (() => { let d = 0; while (d < 6 && at(room, tx, ty - d - 1) === '/') d++; return d; })();
  if (depth === 0) {
    // The far wall going down, in columns, lit red from beneath.
    for (let col = 0; col < T; col += 3) {
      px(ctx, pick(COLUMN, hash(tx * 6 + col, ty, 1)), x + col, y, 3, T);
      px(ctx, BASALT_LO, x + col + 2, y, 1, T);
    }
    for (let row = 0; row < T; row += 4) px(ctx, BASALT_LO, x, y + row + rnd(tx, ty, row, 2), T, 1);
    px(ctx, 'rgba(10, 6, 5, 0.45)', x, y + 8, T, 8);
    px(ctx, GROUND_HI, x, y, T, 1);
  } else {
    // Darkest just under the far wall, warming to a dull red glow further down, row by row.
    for (let row = 0; row < T; row += 2) {
      const k = Math.min(1, (depth * T + row) / (5 * T));
      px(ctx, `rgb(${Math.round(16 + 50 * k)}, ${Math.round(10 + 10 * k)}, ${Math.round(9 + 4 * k)})`, x, y + row, T, 2);
    }
    const k = Math.min(1, depth / 5);
    // Smoke drifting across the depth in long thin streaks, and now and then the glint of the fire far down.
    for (let i = 0; i < 2; i++) if (hash(tx, ty, 3 + i) < 0.5) px(ctx, `rgba(${120 + Math.round(60 * k)}, 60, 40, 0.25)`, x + rnd(tx, ty, 4 + i, 8), y + rnd(tx, ty, 6 + i, 15), 6 + rnd(tx, ty, 8 + i, 8), 1);
    if (hash(tx, ty, 10) < 0.2 * k) px(ctx, VEIN[2], x + rnd(tx, ty, 11, 14), y + rnd(tx, ty, 12, 14), 1, 1);
  }
  // The near lip (ground to the south): a dark rim and a crumb of fallen stone.
  if (at(room, tx, ty + 1) !== '/' && at(room, tx, ty + 1) != null) px(ctx, BASALT_LO, x, y + T - 2, T, 2);
  // Sides against ground: a ragged dark edge.
  for (const [dx, side] of [[-1, 0], [1, T - 2]]) {
    const c = at(room, tx + dx, ty);
    if (c && c !== '/') for (let row = 0; row < T; row += 2) px(ctx, BASALT_LO, x + side + (hash(tx, ty + row, dx + 9) < 0.5 ? 0 : (dx < 0 ? 1 : -1)), y + row, 2, 2);
  }
}

// A bridge of fitted stone (or an arch the rock made itself): blocks laid crosswise, worn in
// the middle, with a low kerb wherever the chasm is beside it.
function bridgeDeck(ctx, x, y, tx, ty, room) {
  px(ctx, JOINT, x, y, T, T);
  const across = at(room, tx - 1, ty) === '/' || at(room, tx + 1, ty) === '/';
  for (let i = 0; i < 4; i++) {
    const c = pick(SLAB, hash(tx, ty, 10 + i));
    if (across) px(ctx, c, x + 1, y + i * 4, T - 2, 3);
    else px(ctx, c, x + i * 4, y + 1, 3, T - 2);
  }
  // Worn pale down the middle where feet have gone.
  if (across) px(ctx, '#4a4541', x + 5, y, 6, T);
  else px(ctx, '#4a4541', x, y + 5, T, 6);
  for (let i = 0; i < 3; i++) if (hash(tx, ty, 20 + i) < 0.4) px(ctx, ASHFLECK, x + rnd(tx, ty, 23 + i, 14), y + rnd(tx, ty, 26 + i, 14));
  // Kerbs, where it's the edge of the drop.
  const kerb = (dx, dy) => at(room, tx + dx, ty + dy) === '/';
  if (kerb(-1, 0)) { px(ctx, BASALT_HI, x, y, 2, T); px(ctx, BASALT_LO, x + 2, y, 1, T); }
  if (kerb(1, 0)) { px(ctx, BASALT_HI, x + T - 2, y, 2, T); px(ctx, BASALT_LO, x + T - 3, y, 1, T); }
  if (kerb(0, -1)) { px(ctx, BASALT_HI, x, y, T, 2); px(ctx, BASALT_LO, x, y + 2, T, 1); }
  if (kerb(0, 1)) { px(ctx, BASALT_LO, x, y + T - 1, T, 1); px(ctx, BASALT_HI, x, y + T - 3, T, 2); }
}

// --- Rock ---
function basaltTop(ctx, x, y, tx, ty, room) {
  px(ctx, pick(BASALT, hash(tx, ty, 1)), x, y, T, T);
  // The flat ends of the columns, very dark, a joint here and there, dust on them.
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 10 + i) < 0.5) px(ctx, '#1c1817', x + rnd(tx, ty, 12 + i, 12), y + rnd(tx, ty, 20 + i, 14), 4, 1);
  if (hash(tx, ty, 33) < 0.3) px(ctx, '#3a3431', x + rnd(tx, ty, 34, 14), y + rnd(tx, ty, 35, 14), 2, 1);
  const face = at(room, tx, ty + 1);
  if (face === 'W' || face === 'M') px(ctx, BASALT_HI, x, y + T - 1, T, 1);
}

// The face: basalt standing in columns, each a little different, joints across them, red light
// from the hot ground licking up the foot.
function basaltFace(ctx, x, y, tx, ty, room) {
  const wx = tx * T;
  for (let col = 0; col < T; col++) {
    const c = Math.floor((wx + col) / 5);
    const shade = pick(COLUMN, hash(c, 3, 1));
    px(ctx, shade, x + col, y, 1, T);
    if ((wx + col) % 5 === 0) px(ctx, BASALT_LO, x + col, y, 1, T);
    if ((wx + col) % 5 === 1) px(ctx, BASALT_HI, x + col, y, 1, T);
  }
  // Joints across each column at its own height.
  for (let col = 0; col < T; col += 5) {
    const c = Math.floor((wx + col) / 5);
    const jy = (Math.floor(hash(c, ty, 4) * 12) + ty * 7) % T;
    px(ctx, BASALT_LO, x + col, y + jy, Math.min(5, T - col), 1);
  }
  const above = at(room, tx, ty - 1);
  if (above !== 'W' && above !== 'M') px(ctx, BASALT_HI, x, y, T, 1);
  const below = at(room, tx, ty + 1);
  if (below && !'#WMm'.includes(below)) {
    px(ctx, 'rgba(0, 0, 0, 0.35)', x, y + T - 3, T, 3);
    if (below === '+' || below === '*') for (let col = 0; col < T; col++) if (hash(tx * T + col, ty, 9) < 0.5) px(ctx, RIM, x + col, y + T - 1 - rnd(tx * T + col, ty, 10, 4), 1, 1);
  }
}

function boulder(ctx, x, y, tx, ty, room) {
  floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(0, 0, 0, 0.35)', x + 2, y + 12, 13, 3);
  px(ctx, '#1a1615', x + 2, y + 4, 12, 10);
  px(ctx, '#1a1615', x + 1, y + 6, 14, 6);
  px(ctx, '#2a2422', x + 3, y + 4, 9, 6);
  px(ctx, '#36302d', x + 4, y + 4, 5, 2);
  px(ctx, '#4a4240', x + 5, y + 3, 4, 1);
  px(ctx, '#0e0c0b', x + 8, y + 9, 4, 1);
  if (nearHeat(room, tx, ty)) px(ctx, RIM, x + 2, y + 12, 10, 1);
}

function rubble(ctx, x, y, tx, ty, room) {
  floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
  px(ctx, 'rgba(0, 0, 0, 0.3)', x + 1, y + 12, 14, 3);
  [[1, 8, 6, 5], [6, 5, 7, 8], [10, 9, 5, 4], [3, 3, 5, 4]].forEach(([bx, by, w, h], i) => {
    if (i === 3 && hash(tx, ty, 1) < 0.5) return;
    px(ctx, i % 2 ? '#2a2422' : '#1e1a18', x + bx, y + by, w, h);
    px(ctx, i % 2 ? '#423a36' : '#36302d', x + bx, y + by, w - 1, 1);
  });
}

function ledge(raise) {
  return (ctx, x, y, tx, ty, room) => {
    floorFor(room, tx, ty)(ctx, x, y, tx, ty, room);
    const top = y - raise;
    const same = (dx, dy) => at(room, tx + dx, ty + dy) === at(room, tx, ty);
    // The face: short columns of basalt.
    for (let col = 0; col < T; col++) {
      const c = Math.floor((tx * T + col) / 4);
      px(ctx, pick(COLUMN, hash(c, raise, 1)), x + col, y + T - raise, 1, raise);
      if ((tx * T + col) % 4 === 0) px(ctx, BASALT_LO, x + col, y + T - raise, 1, raise);
    }
    if (!same(0, 1)) px(ctx, 'rgba(0, 0, 0, 0.35)', x, y + T, T, 2);
    // The top: the flat ends of the columns, dusted.
    px(ctx, '#342e2b', x, top, T, T);
    for (let i = 0; i < 3; i++) px(ctx, BASALT_LO, x + rnd(tx, ty, 41 + i, 12), top + rnd(tx, ty, 46 + i, 14), 4, 1);
    for (let i = 0; i < 2; i++) if (hash(tx, ty, 50 + i) < 0.6) px(ctx, ASHFLECK, x + rnd(tx, ty, 52 + i, 12), top + rnd(tx, ty, 54 + i, 14), 2, 1);
    if (!same(0, -1)) px(ctx, '#4a4240', x, top, T, 1);
    if (!same(-1, 0)) px(ctx, BASALT_LO, x, top, 1, T);
    if (!same(1, 0)) px(ctx, BASALT_LO, x + T - 1, top, 1, T);
  };
}

// A hot crack, on black ground.
function hotCrack(ctx, x, y, tx, ty, room) {
  blackGround(ctx, x, y, tx, ty, room);
  const hot = (dx, dy) => at(room, tx + dx, ty + dy) === '*';
  const seam = (x0, y0, x1, y1, salt) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const wob = Math.round(Math.sin((i + salt) * 0.9 + tx * 1.7 + ty * 2.3) * 1.5);
      const sx = Math.round(x0 + ((x1 - x0) * i) / n) + (y1 !== y0 ? wob : 0);
      const sy = Math.round(y0 + ((y1 - y0) * i) / n) + (x1 !== x0 ? wob : 0);
      px(ctx, '#120c0a', x + sx - 1, y + sy - 1, 3, 3);
      px(ctx, VEIN[0], x + sx - 1, y + sy, 3, 1);
      px(ctx, VEIN[2], x + sx, y + sy, 1, 1);
      if (hash(tx * 31 + i, ty, salt) < 0.3) px(ctx, VEIN[4], x + sx, y + sy, 1, 1);
    }
  };
  const cx = 7 + rnd(tx, ty, 90, 3);
  const cy = 7 + rnd(tx, ty, 91, 3);
  let arms = 0;
  if (hot(0, -1)) { seam(cx, cy, 8, 0, 1); arms++; }
  if (hot(0, 1)) { seam(cx, cy, 8, 15, 2); arms++; }
  if (hot(-1, 0)) { seam(cx, cy, 0, 8, 3); arms++; }
  if (hot(1, 0)) { seam(cx, cy, 15, 8, 4); arms++; }
  if (arms < 2) { seam(cx, cy, 3 + rnd(tx, ty, 92, 3), 2, 5); seam(cx, cy, 10 + rnd(tx, ty, 93, 3), 13, 6); }
}

const FLOOR_LOOKS = { '.': blackGround, ',': clinkerFloor, ':': roadFloor, q: greyAsh, '+': hotGround, '-': coolStone, '=': bridgeDeck };
// What's under a boulder, ledge or rubble: the floor most of its neighbours are.
function floorFor(room, tx, ty) {
  for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
    const c = at(room, tx + dx, ty + dy);
    if (FLOOR_LOOKS[c] && c !== '-' && c !== '=') return FLOOR_LOOKS[c];
  }
  return blackGround;
}

const LOOKS = {
  ...FLOOR_LOOKS,
  '/': chasm,
  '#': basaltTop, m: basaltTop, W: basaltFace, M: basaltFace,
  O: boulder, R: rubble, b: ledge(12), B: ledge(24),
  '*': hotCrack,
};

export function installEmberTiles(TILES) {
  // The new letters (drawn plainly anywhere else, which they never should be).
  TILES['+'] ??= { solid: false, draw: (ctx, x, y, tx, ty, room) => hotGround(ctx, x, y, tx, ty, room) };
  TILES['-'] ??= { solid: false, draw: (ctx, x, y, tx, ty, room) => coolStone(ctx, x, y, tx, ty, room) };
  TILES['/'] ??= { solid: true, draw: (ctx, x, y, tx, ty, room) => chasm(ctx, x, y, tx, ty, room) };
  for (const [char, look] of Object.entries(LOOKS)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isEmberRoom(room) ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room));
  }
}

// --- Soft edges (tileBlend.js): the Ash Road's, in the ember lands' colours. ---
const EMBER_P = {
  ground: ['#463f3b'], hi: '#58504b', lo: '#1e1a18', crack: '#120c0a', speck: ['#5a5550', '#141110', '#6a2a14'],
  turf: ['#3e342f'], turfHi: '#564640', turfLo: '#2a2421', flowers: ['#5a5550'],
  deepRock: '#141110', deepRock2: '#0e0b0a', rockLo: '#141110', rim: '#36302e', rock: ['#171413', '#191615', '#151211'], topRock: '#171413',
  rubbleHi: '#423a36', rubble: '#2a2422', rubbleLo: '#141110',
};
const EMBER_KINDS = { '.': 'ash', ':': 'road', ',': 'stubble', q: 'grey', '+': 'hot', '-': 'slab' };
const EMBER_AMP = { 'ash|road': 4, 'ash|stubble': 5, 'road|stubble': 4, 'ash|grey': 7, 'grey|stubble': 6, 'grey|road': 5, 'ash|hot': 4, 'hot|stubble': 4, 'hot|slab': 3, 'ash|slab': 3 };

export function emberBlendLook(room) {
  if (!isEmberRoom(room)) return null;
  const base = ashBlendLook(room);
  if (!base) return null;
  return {
    ...base,
    p: { ...base.p, ...EMBER_P },
    kind: (c) => (c == null ? null : EMBER_KINDS[c] ?? null),
    isLand: (k) => ['ash', 'road', 'stubble', 'grey', 'hot', 'slab'].includes(k),
    patches: { ash: ['#463e3a', 0.3, '#2a2421', 0.36], stubble: ['#4a3e36', 0.28, '#2a2421', 0.34], road: ['#4a4440', 0.22, '#2a2421', 0.28], grey: ['#9a968f', 0.3, '#6a6661', 0.34] },
    lists: { ash: ['cinder', 'crack', 'pebble', 'cinder'], stubble: ['cinder', 'pebble'], road: ['crack', 'cinder'], grey: ['pebble', 'cinder'], hot: [], slab: [] },
    chance: { ash: 0.22, stubble: 0.22, road: 0.18, grey: 0.2, hot: 0, slab: 0 },
    edgeScatter: [{ on: 'ash', from: 'grey', colors: ['#8b8782', '#5a5550', '#a6a29b'], chance: [0.2, 0.12, 0.07, 0.03, 0.015] }],
    amplitude: (a, b) => EMBER_AMP[[a, b].sort().join('|')] ?? 0,
  };
}
