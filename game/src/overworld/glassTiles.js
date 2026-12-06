import { TILE_SIZE as T } from '../config.js';

// How chapter 6's STAR DETOUR looks (the glass hollow and the glass spire, rooms `gh_*`). (draft, 23 Nov 2026)
// Those rooms are ember-lands rooms (`area: 'ashroad'`, `tileLook: 'ember'`, so the heaps, the embers, the
// digging, the weather and the fights all work as there), and for those (every id starts `gh_`) this file draws the
// ground and the walls as GLASS instead: where the star came down a hundred years ago the sand ran to glass,
// smoky bottle-green, with amber in it where the heat was worst, cracked like ice, warm underfoot.
//
//   .  glass ground: green-black, a sheen, hairline cracks, flecks of ash on it (floor)
//   ,  glass with ash drifted in its hollows (floor)
//   #  glass, thick (solid)   W  a face of fused glass, ringed where it ran (solid)
//   b / B  glass shelves (12 / 24 high), the jump steps up the inside of the spire
//   O  a lump of glass (solid)
// Every other letter is drawn by the ember lands as before. tileset.js calls installGlassTiles after
// installEmberTiles; for any other room nothing changes.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

// (Every star-detour room's id starts gh_, and that is what says it's glass: the Room keeps no other flag.)
export const isGlassRoom = (room) => Boolean(room?.tileLook === 'ember' && room?.id?.startsWith?.('gh_'));

const FLOOR = ['#1f3431', '#213733', '#1d322f', '#22392f'];
const FLOOR_HI = '#3c6058';
const FLOOR_LO = '#142422';
const SHEEN = '#5e8e80';
const AMBER = ['#6a4018', '#a86a2a', '#e0a050'];
const ASHF = '#6a6560';
const WALL_TOP = ['#0e1918', '#101c1a', '#0c1615'];
const FACE = ['#24423e', '#2a4a45', '#203c38', '#2e504a'];
const FACE_HI = '#5a8a7c';
const FACE_LO = '#10201e';

function glassGround(ctx, x, y, tx, ty) {
  px(ctx, pick(FLOOR, hash(tx, ty, 1)), x, y, T, T);
  // a slow sheen across the glass, the same slant on every tile, so it reads as one sheet
  const s = (tx * 7 + ty * 5) % 11;
  if (s < 3) for (let i = 0; i < T; i++) px(ctx, s === 1 ? SHEEN : FLOOR_HI, x + i, y + ((i + s * 3) % T), 1, 1);
  // hairline cracks, like ice, with amber where the heat ran under them
  for (let k = 0; k < 2; k++) {
    if (hash(tx, ty, 5 + k) > 0.5) continue;
    let cx = x + rnd(tx, ty, 7 + k, 14);
    let cy = y + rnd(tx, ty, 9 + k, 14);
    const len = 4 + rnd(tx, ty, 11 + k, 8);
    const warm = hash(tx, ty, 13 + k) < 0.1;
    for (let i = 0; i < len; i++) {
      px(ctx, warm ? AMBER[i % 3 === 0 ? 2 : 1] : FLOOR_LO, cx, cy);
      cx += hash(tx, ty, 20 + i + k * 9) < 0.6 ? 1 : 0;
      cy += hash(tx, ty, 40 + i + k * 9) < 0.5 ? 1 : -1;
      if (cx >= x + T || cy < y || cy >= y + T) break;
    }
  }
  // a glint, and a fleck or two of the ash that blew in
  if (hash(tx, ty, 60) < 0.2) { const gx = x + rnd(tx, ty, 61, 14); const gy = y + rnd(tx, ty, 62, 14); px(ctx, '#bfe6d8', gx, gy); px(ctx, SHEEN, gx + 1, gy); }
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 63 + i) < 0.3) px(ctx, ASHF, x + rnd(tx, ty, 65 + i, 15), y + rnd(tx, ty, 67 + i, 15));
}

function ashyGlass(ctx, x, y, tx, ty) {
  glassGround(ctx, x, y, tx, ty);
  // ash lying in the hollows of the glass, soft-edged
  for (let i = 0; i < 4; i++) {
    const ax = x + rnd(tx, ty, 80 + i, 11);
    const ay = y + rnd(tx, ty, 84 + i, 12);
    px(ctx, i % 2 ? '#5e5a55' : '#74706b', ax, ay + 1, 5, 2);
    px(ctx, i % 2 ? '#5e5a55' : '#74706b', ax + 1, ay, 3, 4);
  }
}

function glassTop(ctx, x, y, tx, ty, room) {
  px(ctx, pick(WALL_TOP, hash(tx, ty, 1)), x, y, T, T);
  if (hash(tx, ty, 10) < 0.4) px(ctx, '#1a2c2a', x + rnd(tx, ty, 12, 10), y + rnd(tx, ty, 13, 14), 5, 1);
  if (hash(tx, ty, 14) < 0.15) px(ctx, AMBER[0], x + rnd(tx, ty, 15, 14), y + rnd(tx, ty, 16, 14), 2, 1);
  const face = at(room, tx, ty + 1);
  if (face === 'W' || face === 'M') px(ctx, FACE_HI, x, y + T - 1, T, 1);
}

// A face of glass that ran: wavy rings across it, a long shine down it, amber low down.
function glassFace(ctx, x, y, tx, ty, room) {
  const wx = tx * T;
  for (let col = 0; col < T; col++) {
    const c = Math.floor((wx + col) / 6);
    px(ctx, pick(FACE, hash(c, 3, 1)), x + col, y, 1, T);
    if ((wx + col) % 13 === 2) px(ctx, FACE_HI, x + col, y, 1, T);
    if ((wx + col) % 13 === 3) px(ctx, '#3c6a60', x + col, y, 1, T);
    if ((wx + col) % 6 === 0) px(ctx, FACE_LO, x + col, y, 1, T);
  }
  // the rings where it ran, wavy
  for (let col = 0; col < T; col++) {
    const ry = (ty * 5 + Math.round(Math.sin((wx + col) * 0.35) * 1.5) + 6) % T;
    px(ctx, '#18302c', x + col, y + ry, 1, 1);
  }
  if (hash(tx, ty, 21) < 0.35) px(ctx, AMBER[1], x + rnd(tx, ty, 22, 14), y + 8 + rnd(tx, ty, 23, 7), 1, 2);
  const above = at(room, tx, ty - 1);
  if (above !== 'W' && above !== 'M') px(ctx, '#7ab0a0', x, y, T, 1);
  const below = at(room, tx, ty + 1);
  if (below && !'#WMm'.includes(below)) px(ctx, 'rgba(0, 0, 0, 0.35)', x, y + T - 3, T, 3);
}

function shelf(raise) {
  return (ctx, x, y, tx, ty, room) => {
    glassGround(ctx, x, y, tx, ty);
    const top = y - raise;
    const same = (dx, dy) => at(room, tx + dx, ty + dy) === at(room, tx, ty);
    for (let col = 0; col < T; col++) {
      px(ctx, pick(FACE, hash(Math.floor((tx * T + col) / 5), raise, 1)), x + col, y + T - raise, 1, raise);
      if ((tx * T + col) % 7 === 1) px(ctx, FACE_HI, x + col, y + T - raise, 1, raise);
    }
    if (!same(0, 1)) px(ctx, 'rgba(0, 0, 0, 0.35)', x, y + T, T, 2);
    px(ctx, '#2a4844', x, top, T, T);
    for (let i = 0; i < 3; i++) px(ctx, '#355a54', x + rnd(tx, ty, 41 + i, 12), top + rnd(tx, ty, 46 + i, 14), 4, 1);
    if (!same(0, -1)) px(ctx, '#8ac0b0', x, top, T, 1);
    if (!same(-1, 0)) px(ctx, FACE_LO, x, top, 1, T);
    if (!same(1, 0)) px(ctx, FACE_LO, x + T - 1, top, 1, T);
  };
}

function lump(ctx, x, y, tx, ty) {
  glassGround(ctx, x, y, tx, ty);
  px(ctx, 'rgba(0, 0, 0, 0.35)', x + 2, y + 12, 13, 3);
  px(ctx, '#24423e', x + 2, y + 4, 12, 10);
  px(ctx, '#24423e', x + 4, y + 2, 8, 13);
  px(ctx, '#3c6a60', x + 4, y + 4, 5, 3);
  px(ctx, '#bfe6d8', x + 5, y + 4, 2, 1);
  px(ctx, AMBER[1], x + 9, y + 10, 2, 1);
}

// (29 Nov 2026, Patrick: "bad visual") A hot crack in the glass: drawn on the green glass itself (it used to be
// drawn on the ember lands' black ground, so every crack sat in a brown tile-shaped strip), the split wandering
// through the middle of the tile and on into whichever neighbours are cracks too, amber at its lips.
const VEIN = ['#8a2a0c', '#c84a14', '#e0601a', '#ffa040', '#ffd070'];
function glassCrack(ctx, x, y, tx, ty, room) {
  glassGround(ctx, x, y, tx, ty);
  const hot = (dx, dy) => room?.tileAt?.(tx + dx, ty + dy) === '*';
  const seam = (x0, y0, x1, y1, salt) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const wob = Math.round(Math.sin((i + salt) * 0.8 + tx * 1.7 + ty * 2.3) * 1.5);
      const sx = Math.round(x0 + ((x1 - x0) * i) / n) + (y1 !== y0 ? wob : 0);
      const sy = Math.round(y0 + ((y1 - y0) * i) / n) + (x1 !== x0 ? wob : 0);
      px(ctx, AMBER[0], x + sx - 1, y + sy - 1, 3, 3);
      px(ctx, VEIN[1], x + sx - 1, y + sy, 3, 1);
      px(ctx, VEIN[3], x + sx, y + sy, 1, 1);
      if (hash(tx * 31 + i, ty, salt) < 0.25) px(ctx, VEIN[4], x + sx, y + sy, 1, 1);
    }
  };
  const cx = 6 + rnd(tx, ty, 90, 4);
  const cy = 6 + rnd(tx, ty, 91, 4);
  let arms = 0;
  if (hot(0, -1)) { seam(cx, cy, 7 + rnd(tx, ty - 1, 95, 2), 0, 1); arms++; }
  if (hot(0, 1)) { seam(cx, cy, 7 + rnd(tx, ty, 95, 2), 15, 2); arms++; }
  if (hot(-1, 0)) { seam(cx, cy, 0, 7 + rnd(tx - 1, ty, 96, 2), 3); arms++; }
  if (hot(1, 0)) { seam(cx, cy, 15, 7 + rnd(tx, ty, 96, 2), 4); arms++; }
  if (arms < 2) seam(cx, cy, 3 + rnd(tx, ty, 92, 3), 2, 5);
  // little hairline splits running off it into the glass
  for (let k = 0; k < 2; k++) {
    if (hash(tx, ty, 97 + k) > 0.5) continue;
    let hx = x + cx;
    let hy = y + cy;
    const dy = hash(tx, ty, 99 + k) < 0.5 ? -1 : 1;
    for (let i = 0; i < 4 + rnd(tx, ty, 101 + k, 4); i++) {
      hx += hash(tx, ty, 103 + i + k * 7) < 0.5 ? 1 : -1;
      hy += dy;
      if (hx < x || hx >= x + T || hy < y || hy >= y + T) break;
      px(ctx, i < 2 ? AMBER[1] : FLOOR_LO, hx, hy);
    }
  }
}

// (29 Nov 2026) Molten glass (`+`) and cool stones (`-`) keep the ember lands' own look (the glowing crust and
// the grey stones of the Glowing Flats), so the First Tube's ledges read at once as fire and as safe footing.
const LOOKS = {
  '.': glassGround, ',': ashyGlass, '*': glassCrack,
  '#': glassTop, m: glassTop, W: glassFace, M: glassFace,
  b: shelf(12), B: shelf(24), O: lump,
};

export function installGlassTiles(TILES) {
  for (const [char, look] of Object.entries(LOOKS)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isGlassRoom(room) ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room));
  }
}
