import { TILE_SIZE as T } from '../config.js';

// How CHERRYWICK looks (chapter 7: the festival town; the day rooms ww_* and the night rooms fn_* as they are
// rebuilt). (draft, 15 Dec 2026)
//
// A Cherrywick room is a blossom-valley room in town clothes:
//
//   tileLook: 'blossom', town: 'cherrywick'
//
// so the valley's grass, cherries, falling petals and gusts come from blossomTiles.js, and every Petalford letter
// (petalfordTiles.js: flagstones `n`, the canal `~` and its embankment `E`, the red bridge `z` / `Q`, roofs `e` / `7`,
// house fronts `a`, doorways `D`, stone steps `s`, low walls `A`...) draws the Petalford way, so the two towns sit in
// the same valley. The buildings themselves are props (cherrywickProps.js, `cwp_`), standing on a solid row of `a`
// with a `D` under each door you can go in by.
//
// This file adds the one letter the town needs of its own:
//
//   X  THE FESTIVAL PATH (16 Dec 2026, after the chosen concepts): a natural trodden-earth path, warm and sandy, worn
//      paler down the middle where the feet go, darker and pebbly towards its sides, petals blown into it. It has no
//      kerb: the valley's soft-edge pass (blossomTiles.js, kind 'path') lets the spring grass grow in over its edges
//      in tufts and curves, so it reads as a path through the town's green, never a floor. Run it 3 or 4 rows tall,
//      left to right, and let it wander: a row of `,` with an `X` or two in it at a doorway or a stall is a worn
//      spur. It is walkable.
//
// For the night (the fn_ rooms) leave the tiles alone: say `blossomNight: false` and give the room `lamplight`
// (see fnGamesRowEast.js); the lanterns are props and light themselves (CHW_GLOWS, CHWK_GLOWS, in lamplight.js).
// The sky over the roofs and its fireworks: `cherrySky` and `fireworks` (src/overworld/cherrySky.js).

function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const px = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const n2 = (x, y, s) => hash(Math.floor(x), Math.floor(y), s);
function smooth(x, y, scale, salt) {
  const fx = x / scale; const fy = y / scale;
  const ix = Math.floor(fx); const iy = Math.floor(fy);
  const ux = fx - ix; const uy = fy - iy;
  const s = (t) => t * t * (3 - 2 * t);
  const a = n2(ix, iy, salt); const b = n2(ix + 1, iy, salt); const c = n2(ix, iy + 1, salt); const d = n2(ix + 1, iy + 1, salt);
  const top = a + (b - a) * s(ux); const bot = c + (d - c) * s(ux);
  return top + (bot - top) * s(uy);
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];

export const isCherrywick = (room) => room?.town === 'cherrywick' && !room.indoors;

// --- Palette (the valley's trodden earth, blossomTiles.js, so the soft edges match) ---
const EARTH = ['#cfa97a', '#c89f70', '#d4b083', '#c6a072'];
const EARTH_HI = '#e2c296';
const EARTH_WORN = '#dcbb8c';
const EARTH_LO = '#b08a5c';
const EARTH_DARK = '#9a7a52';
const PEBBLE = ['#efe2c6', '#8a6a48', '#d8c8a8', '#6e5038'];
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2', '#fbd3e1'];
const PETAL_DEEP = '#d8709a';

const at = (room, tx, ty) => {
  const w = room.width ?? room.tiles?.[0]?.length ?? 1;
  const h = room.height ?? room.tiles?.length ?? 1;
  if (tx < 0 || tx >= w || ty < 0 || ty >= h) return 'X'; // the path runs on off the edge of the room
  return room.tileAt(tx, ty);
};
const isPath = (room, tx, ty) => at(room, tx, ty) === 'X';

// How far the path runs up and down from this tile (its band), cached per room and column.
const bandCache = new WeakMap();
function band(room, tx, ty) {
  let m = bandCache.get(room);
  if (!m) { m = new Map(); bandCache.set(room, m); }
  const key = tx * 1000 + ty;
  if (m.has(key)) return m.get(key);
  let a = ty; while (a > 0 && room.tileAt(tx, a - 1) === 'X') a--;
  let b = ty; const h = room.height ?? room.tiles.length; while (b < h - 1 && room.tileAt(tx, b + 1) === 'X') b++;
  const v = [a, b];
  m.set(key, v);
  return v;
}

function path(ctx, x, y, tx, ty, room) {
  const [a, b] = band(room, tx, ty);
  const top = a * T; const bot = (b + 1) * T;
  const mid = (top + bot) / 2; const half = Math.max(8, (bot - top) / 2);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = tx * T + i; const Y = ty * T + j;
      // Soft drifts of lighter and darker earth, never pixel noise.
      const drift = smooth(X, Y, 22, 801);
      let c = EARTH[Math.floor(drift * EARTH.length) % EARTH.length];
      // Worn paler down the middle (the line wanders), darker towards the sides.
      const wob = (smooth(X, 0, 40, 802) - 0.5) * 10;
      const d = Math.abs(Y - mid - wob) / half;
      const worn = smooth(X, Y, 9, 803);
      if (d < 0.42 && worn > 0.42) c = worn > 0.62 ? EARTH_HI : EARTH_WORN;
      else if (d > 0.78 && smooth(X, Y, 7, 804) > 0.5) c = EARTH_LO;
      // Grit and the odd pebble, thicker towards the sides.
      const g = n2(X, Y, 805);
      if (g > 0.985 - (d > 0.7 ? 0.02 : 0)) c = pick(PEBBLE, n2(X, Y, 806));
      else if (g > 0.955) c = n2(X, Y, 807) > 0.5 ? EARTH_LO : EARTH_HI;
      // Faint footprints and wheel-scuffs: short dark dashes along the worn line.
      if (d < 0.5 && n2(Math.floor(X / 3), Math.floor(Y / 2), 808) < 0.035 && (X % 3) < 2) c = EARTH_DARK;
      // Fallen petals in drifts, thickest where the path meets the grass.
      const rate = 0.006 + (d > 0.7 ? 0.03 * (d - 0.7) / 0.3 : 0) + smooth(X, Y, 30, 809) * 0.012;
      if (n2(X, Y, 810) < rate) c = n2(X, Y, 811) < 0.2 ? PETAL_DEEP : pick(PETAL, n2(X, Y, 812));
      px(ctx, c, x + i, y + j);
    }
  }
  // A shallow dip with a pebble rim, now and then out in the middle.
  if (hash(tx, ty, 820) < 0.05 && ty > a && ty < b) {
    const cx = x + 4 + Math.floor(hash(tx, ty, 821) * 8); const cy = y + 5 + Math.floor(hash(tx, ty, 822) * 6);
    px(ctx, EARTH_LO, cx, cy, 5, 2); px(ctx, EARTH_DARK, cx + 1, cy + 1, 3, 1); px(ctx, PEBBLE[0], cx + 5, cy, 1, 1); px(ctx, PEBBLE[2], cx - 1, cy + 1, 1, 1);
  }
}

const OWN = { X: path };

export function installCherrywickTiles(TILES) {
  for (const char of Object.keys(OWN)) {
    const tile = TILES[char];
    if (!tile) continue;
    const previous = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => {
      if (isCherrywick(room)) return OWN[char](ctx, x, y, tx, ty, room);
      return previous(ctx, x, y, tx, ty, room);
    };
  }
}

// For the soft-edge pass (blossomTiles.js): the path is the valley's trodden earth, so the grass grows in over its edges.
export const CHERRYWICK_KINDS = { X: 'path' };
