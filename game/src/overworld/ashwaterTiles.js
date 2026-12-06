import { TILE_SIZE as T } from '../config.js';
import { ashBlendLook } from './ashTiles.js';

// How chapter 6's ASHWATER looks (area 6, rooms `rv_*`). (draft, 24 November 2026)
// The road drops off the camps' high ground into a broad river valley, and the river still runs, but it's
// grey: a slow slurry of ash and water, thick as porridge at the edges. These rooms are Ash Road rooms
// (`area: 'ashroad'`, so the heaps, the embers, the digging, the weather and the fights all work as there),
// and for those (every id starts `rv_`) this file draws a few letters its own way:
//
//   ~  the slurry (solid): grey water, thick at the banks, a skin of ash on it. The sail raft rides it
//      (ashwater.js); the ripples that move on it are drawn live there, over this.
//   q  shingle (floor): grey river pebbles, ash in the gaps (on the Ash Road `q` is the bare seabed)
//   =  planks (floor): a landing stage, a jetty, the boards of a lock gate's walk
//   -  a stepping stone (floor): a flat stone worn into a cup by a thousand years of feet; the river's
//      surges come up over it (ashwater.js)
//   /  the drop (solid): off the side of the viaduct, the gorge far below, grey water and spray
// Everything else is drawn by the Ash Road as before. tileset.js calls installAshwaterTiles last; for any
// other room nothing changes.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

// (Every Ashwater room's id starts rv_, and that is what says it's the river: the Room keeps no other flag.)
export const isAshwaterRoom = (room) => Boolean(room?.id?.startsWith?.('rv_') && !room?.tileLook);

// --- Palettes ---
export const SLURRY = ['#55514b', '#58544e', '#524e48', '#5a5650'];
export const SLURRY_HI = '#76716a';
export const SLURRY_LO = '#423e39';
export const SLURRY_SKIN = '#8a857d';
const SLURRY_THICK = ['#6c675f', '#706b63', '#69645c'];
const PEBBLE = ['#6e6964', '#7c7670', '#8e8882', '#5e5954', '#a19b93'];
const PEBBLE_LO = '#4a4541';
const SHINGLE_BASE = ['#6a655f', '#6c6761', '#68635d'];
const PLANK = ['#4a3c30', '#4e4033', '#47392d'];
const PLANK_HI = '#6a5844';
const PLANK_LO = '#2a221c';
const NAIL = '#8a8078';
const STEP = ['#7a756e', '#7e7972', '#77726b'];
const STEP_HI = '#9a958d';
const STEP_LO = '#4e4a45';
const DROP = ['#2c2a28', '#302d2a'];

function mottle(ctx, color, x, y, tx, ty, salt, size = 6) {
  const mx = rnd(tx, ty, salt, T - size);
  const my = rnd(tx, ty, salt + 1, T - size);
  px(ctx, color, x + mx, y + my + 1, size, size - 2);
  px(ctx, color, x + mx + 1, y + my, size - 2, size);
}

const isWet = (c) => c === '~';
const isLand = (c) => c != null && c !== '~' && c !== '/';

// The slurry: the base colour, a thicker crust where it meets a bank, and a skin of ash in drifts.
function slurry(ctx, x, y, tx, ty, room) {
  px(ctx, pick(SLURRY, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 2) < 0.45) mottle(ctx, SLURRY_LO, x, y, tx, ty, 3, 7);
  // Long low swells, running with the river (west to east), worked out from the world position.
  for (let row = 2; row < T; row += 5) {
    const wy = ty * T + row;
    for (let col = 0; col < T; col++) {
      const wx = tx * T + col;
      if (Math.sin(wx * 0.11 + wy * 0.7) > 0.72) px(ctx, SLURRY_HI, x + col, y + row, 1, 1);
    }
  }
  // Skins of ash floating, in flat drifts.
  if (hash(tx, ty, 4) < 0.3) {
    const sx = x + rnd(tx, ty, 5, 9);
    const sy = y + rnd(tx, ty, 6, 13);
    px(ctx, SLURRY_SKIN, sx, sy, 4 + rnd(tx, ty, 7, 4), 1);
    px(ctx, '#7e7972', sx + 1, sy + 1, 2 + rnd(tx, ty, 8, 3), 1);
  }
  // Thick as porridge at the edges: a crust along any bank, with a dark wet line under it.
  const sides = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (const [dx, dy] of sides) {
    if (!isLand(at(room, tx + dx, ty + dy))) continue;
    const w = 3 + rnd(tx, ty, 20 + dx * 3 + dy, 2);
    const c = pick(SLURRY_THICK, hash(tx, ty, 30 + dx + dy * 2));
    if (dy === -1) { px(ctx, c, x, y, T, w); px(ctx, SLURRY_LO, x, y + w, T, 1); for (let i = 0; i < T; i += 3) if (hash(tx + i, ty, 40) < 0.5) px(ctx, c, x + i, y + w, 2, 1); }
    if (dy === 1) { px(ctx, c, x, y + T - w, T, w); px(ctx, SLURRY_HI, x, y + T - w - 1, T, 1); }
    if (dx === -1) { px(ctx, c, x, y, w, T); px(ctx, SLURRY_LO, x + w, y, 1, T); }
    if (dx === 1) { px(ctx, c, x + T - w, y, w, T); px(ctx, SLURRY_LO, x + T - w - 1, y, 1, T); }
  }
}

// Shingle: rounded river pebbles packed close, ash settled in the gaps.
function shingle(ctx, x, y, tx, ty) {
  px(ctx, pick(SHINGLE_BASE, hash(tx, ty, 1)), x, y, T, T);
  const n = 11 + rnd(tx, ty, 2, 6);
  for (let i = 0; i < n; i++) {
    const sx = x + rnd(tx, ty, 10 + i, 14);
    const sy = y + rnd(tx, ty, 30 + i, 14);
    const w = 2 + rnd(tx, ty, 50 + i, 2);
    const c = pick(PEBBLE, hash(tx, ty, 70 + i));
    px(ctx, PEBBLE_LO, sx, sy + 1, w, 1);
    px(ctx, c, sx, sy, w, 1);
    if (w > 2) px(ctx, '#b4aea6', sx, sy, 1, 1);
  }
  if (hash(tx, ty, 90) < 0.35) mottle(ctx, '#8b8782', x, y, tx, ty, 91, 4);
}

// A plank landing: boards running across, nail heads, a gap between two of them.
function planks(ctx, x, y, tx, ty, room) {
  const across = !(isWet(at(room, tx - 1, ty)) && isWet(at(room, tx + 1, ty)));
  px(ctx, PLANK_LO, x, y, T, T);
  for (let i = 0; i < 4; i++) {
    const c = pick(PLANK, hash(tx, ty, 2 + i));
    if (across) {
      px(ctx, c, x, y + i * 4, T, 3);
      px(ctx, PLANK_HI, x, y + i * 4, T, 1);
      px(ctx, NAIL, x + 2, y + i * 4 + 1, 1, 1);
      px(ctx, NAIL, x + 13, y + i * 4 + 1, 1, 1);
      if (hash(tx, ty, 9 + i) < 0.3) px(ctx, PLANK_LO, x + rnd(tx, ty, 12 + i, 12), y + i * 4 + 1, 3, 1);
    } else {
      px(ctx, c, x + i * 4, y, 3, T);
      px(ctx, PLANK_HI, x + i * 4, y, 1, T);
      px(ctx, NAIL, x + i * 4 + 1, y + 2, 1, 1);
      px(ctx, NAIL, x + i * 4 + 1, y + 13, 1, 1);
    }
  }
  // Ash in the cracks.
  if (hash(tx, ty, 20) < 0.5) px(ctx, '#8b8782', x + rnd(tx, ty, 21, 13), y + rnd(tx, ty, 22, 13), 3, 1);
}

// A stepping stone worn into a cup, the slurry round it (the surge comes up over it: ashwater.js).
function steppingStone(ctx, x, y, tx, ty, room) {
  slurry(ctx, x, y, tx, ty, room);
  const r = 6 + rnd(tx, ty, 3, 2);
  const cx = x + 8;
  const cy = y + 8;
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (dy * dy) / (r * r + 0.5))));
    px(ctx, pick(STEP, hash(tx, ty + dy, 5)), cx - w, cy + dy, w * 2, 1);
  }
  // The rim catching the light, the dark under-edge, and the cup worn into it.
  px(ctx, STEP_HI, cx - r + 2, cy - r + 1, r * 2 - 4, 1);
  px(ctx, STEP_LO, cx - r + 2, cy + r, r * 2 - 4, 1);
  px(ctx, STEP_LO, cx - 3, cy - 1, 6, 3);
  px(ctx, '#5e5a55', cx - 2, cy, 4, 1);
  px(ctx, SLURRY_LO, cx - r + 1, cy + r + 1, r * 2 - 2, 1);
}

// Off the viaduct's side: a long drop to the gorge, grey water far down with white at the rocks.
function drop(ctx, x, y, tx, ty, room) {
  px(ctx, pick(DROP, hash(tx, ty, 1)), x, y, T, T);
  for (let i = 0; i < 3; i++) if (hash(tx, ty, 2 + i) < 0.5) px(ctx, '#3c3936', x + rnd(tx, ty, 5 + i, 12), y + rnd(tx, ty, 8 + i, 15), 4, 1);
  if (hash(tx, ty, 12) < 0.25) px(ctx, '#7e7972', x + rnd(tx, ty, 13, 12), y + rnd(tx, ty, 14, 14), 2, 1);
  // The lip of the deck above: a lit edge where the stone stops.
  if (isLand(at(room, tx, ty - 1))) { px(ctx, '#1a1816', x, y, T, 3); px(ctx, '#4a4541', x, y, T, 1); }
}

const LOOKS = { '~': slurry, q: shingle, '=': planks, '-': steppingStone, '/': drop };

export function installAshwaterTiles(TILES) {
  for (const [char, look] of Object.entries(LOOKS)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isAshwaterRoom(room) ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room));
  }
}

// --- Soft edges (tileBlend.js): the Ash Road's, with the water the colour of the slurry and the shingle grey. ---
const RV_P = {
  water: '#55514b', wave: '#5a5650', foam: '#8a857d', lip: '#2a2624', deep: '#423e39', troughs: '#423e39',
  shallow: '#6c675f', shallowHi: '#7e7972', glint: '#9a958d', wetLine: '#4a4541', underHi: '#76716a',
  weed: ['#3e3a34', '#4a4640'], weedHi: '#5e5a55', fleck: '#9a958d', driftwood: '#3a2e26',
};

export function ashwaterBlendLook(room) {
  if (!isAshwaterRoom(room)) return null;
  const base = ashBlendLook(room);
  if (!base) return null;
  return {
    ...base,
    p: { ...base.p, ...RV_P },
    patches: { ...base.patches, sand: ['#7c7670', 0.3, '#5e5954', 0.36] },
    lists: { ...base.lists, sand: ['pebble', 'pebble', 'twig'] },
  };
}
