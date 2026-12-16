import { TILE_SIZE as T } from '../config.js';

// THE CHERRY TOWN look (chapter 7, Whitewall's festival night and, next, the town by day; draft, 15 Dec 2026).
// A petal-town street in warm earth and wood: a packed-dirt road with wheel ruts, a cedar boardwalk in front of the
// shops, short turf with petals in it, and confetti and fallen blossom over all of it. It is a FLOOR look only: the
// houses, roofs and walls of the room stay the Moat's limewash and slate, so a room opts in with
//
//   tileLook: 'moat', townLook: 'cherry'
//
// and nothing else changes (moatTiles.js is untouched; any room without `townLook` draws exactly as before).
// Pair it with `petalWeather: true` for the drifting petals, and, for the night, `lamplight: { night: 0.5,
// nightTint: '58, 18, 40' }` (lamplight.js) so the dark between the lanterns is a warm plum, not blue.
//
// The letters it redraws (all still walkable, same solidity as ever):
//   X  packed dirt: warm tan-brown earth, lighter where it is worn, pebbles, dry tufts at the edges, and wheel ruts
//      where the road runs left to right between dirt on both sides (a road is 3 or more rows tall)
//   .  cedar boardwalk: horizontal planks, nail heads, staggered joints
//   ,  cherry turf: short green grass, darker blades, pink petals caught in it
// Edges are never ruled: every pixel weighs the floors round it (a soft kernel plus noise), so turf runs into the
// dirt in tongues and the boards' ends are worn. Next to a wall, a house or a prop's tile letter the floor simply
// carries on (nothing bleeds into a wall).
// Confetti (small paper bits in festival colours) and fallen petals are scattered over all three by `confetti`
// (default 1; `townLook: 'cherry'` rooms may say `cherryLook: { confetti: 0 }` for a day street with petals only).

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

export const isCherryTown = (room) => room?.townLook === 'cherry' && !room.indoors;

const DIRT = ['#bf9264', '#c79c6c', '#b78a5c', '#cba273', '#b3855a'];
const DIRT_WORN = '#d2ab7e';
const DIRT_DARK = '#9a7048';
const RUT = '#a07a4e';
const RUT_HI = '#d6b284';
const PEBBLE = ['#d8c4a0', '#8e6c48', '#e6d6b6', '#7a5c3c'];
const TUFT = ['#8aa24a', '#a8b85c', '#77903f'];
const BOARD = ['#c8905a', '#d29a62', '#be8650', '#cd955c'];
const BOARD_GAP = '#7a4c2c';
const BOARD_HI = '#e2b078';
const NAIL = '#6a4228';
const GRASS = ['#8cbc5c', '#80b254', '#98c666', '#a6d072'];
const GRASS_DARK = '#5f9040';
const GRASS_HI = '#c0dc88';
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2', '#fbd3e1'];
const CONFETTI = ['#e8503c', '#f2c84a', '#58a8e0', '#78c868', '#fff4ea', '#f08cae', '#b078d8'];

const MATS = { X: 'dirt', '.': 'board', ',': 'turf', D: 'board', s: 'board' };
const opt = (room) => room?.cherryLook ?? {};

// A soft kernel, so a pixel weighs the 3 x 3 tiles round it.
const KR = 20;
const KW = [];
for (let j = 0; j < T; j++) {
  for (let i = 0; i < T; i++) {
    const w = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const d = Math.hypot(i + 0.5 - (dx * T + T / 2), j + 0.5 - (dy * T + T / 2));
      w.push(d >= KR ? 0 : (1 - (d / KR) ** 2) ** 2);
    }
    KW.push(w);
  }
}

const letterAt = (room, tx, ty) => {
  const w = room.width ?? room.tiles?.[0]?.length ?? 1;
  const h = room.height ?? room.tiles?.length ?? 1;
  if (tx < 0 || ty < 0 || tx >= w || ty >= h) return null;
  return room.tileAt(tx, ty);
};

// Which of the three floors this pixel is.
function matFor(room, tx, ty, i, j, X, Y, own) {
  const k = KW[j * T + i];
  const score = { dirt: 0, board: 0, turf: 0 };
  let n = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const w = k[n++];
      if (!w) continue;
      const m = MATS[letterAt(room, tx + dx, ty + dy)] ?? own; // a wall or a prop's letter: carry on as this tile
      score[m] += w;
    }
  }
  // Wobble the edge: broad noise plus fine grain, so no edge is ruled.
  const wob = smooth(X * 0.9, Y * 1.3, 7, 611) * 0.5 + n2(X, Y, 612) * 0.18;
  score[own] += 0.12 + wob * 0.3;
  let best = own; let bv = -1;
  for (const m of ['dirt', 'turf', 'board']) {
    const v = score[m] + (m === 'turf' ? smooth(X, Y, 5, 613) * 0.16 : 0);
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}

function dirtPx(room, tx, ty, X, Y) {
  // Broad warm and cool drifts, worn pale where feet go.
  const drift = smooth(X, Y, 26, 621);
  let c = DIRT[Math.floor(drift * DIRT.length) % DIRT.length];
  const g = n2(X, Y, 622);
  if (g > 0.93) c = DIRT_DARK;
  else if (g > 0.86) c = pick(DIRT, n2(X, Y, 623));
  if (smooth(X, Y, 14, 624) > 0.72 && n2(X, Y, 625) > 0.55) c = DIRT_WORN;
  // Wheel ruts: only where the road runs left to right (dirt left and right, and dirt two rows each side).
  const isDirt = (a, b) => letterAt(room, a, b) === 'X';
  if (isDirt(tx - 1, ty) && isDirt(tx + 1, ty) && isDirt(tx, ty - 1) && isDirt(tx, ty + 1)) {
    const wy = Y - ty * T;
    const rutRow = (isDirt(tx, ty - 2) && isDirt(tx, ty + 2)) || (isDirt(tx, ty - 2) !== isDirt(tx, ty + 2));
    if (rutRow && n2(Math.floor(X / 9), ty, 626) < 0.82) {
      if (wy === 6 || wy === 7 || wy === 12 || wy === 13) return RUT;
      if (wy === 5 || wy === 11) return n2(X, Y, 627) > 0.5 ? RUT_HI : c;
    }
  }
  // Pebbles and a rare dry tuft.
  const p = n2(X, Y, 628);
  if (p > 0.985) return pick(PEBBLE, n2(X, Y, 629));
  if (p < 0.006) return pick(TUFT, n2(X, Y, 630));
  return c;
}

function boardPx(room, tx, ty, X, Y) {
  const row = Math.floor(Y / 4);
  const ly = Y - row * 4;
  const off = Math.floor(n2(row, 0, 631) * 28);
  const bx = X + off;
  const id = Math.floor(bx / 26);
  const lx = bx - id * 26;
  let c = pick(BOARD, n2(id, row, 632));
  if (ly === 3) return BOARD_GAP;
  if (ly === 0) c = BOARD_HI;
  if (lx === 0) return BOARD_GAP;
  // Grain, a nail near each end, a worn patch now and then.
  if (n2(X, Y, 633) > 0.9) c = BOARD[2];
  if (ly === 1 && (lx === 2 || lx === 23)) return NAIL;
  if (smooth(X, Y, 12, 634) > 0.8 && n2(X, Y, 635) > 0.5) c = BOARD[1];
  return c;
}

function turfPx(X, Y) {
  let c = pick(GRASS, smooth(X, Y, 9, 641) * 0.7 + n2(X, Y, 642) * 0.3);
  const g = n2(X, Y, 643);
  if (g > 0.92) c = GRASS_DARK;
  else if (g < 0.05) c = GRASS_HI;
  return c;
}

// Fallen petals and confetti over whatever floor is there.
function strew(ctx, x, y, X, Y, mat, room) {
  const conf = opt(room).confetti ?? 1;
  const dense = smooth(X, Y, 40, 651);
  const q = n2(X, Y, 652);
  const petalRate = (mat === 'turf' ? 0.03 : 0.016) * (0.4 + dense * 1.4);
  if (q < petalRate) {
    const c = pick(PETAL, n2(X, Y, 653));
    const horiz = n2(X, Y, 654) > 0.5;
    px(ctx, c, x, y, horiz ? 2 : 1, horiz ? 1 : 2);
    return;
  }
  if (conf > 0 && q > 1 - 0.012 * conf * (0.5 + dense)) {
    const c = pick(CONFETTI, n2(X, Y, 655));
    const sq = n2(X, Y, 656);
    px(ctx, c, x, y, sq > 0.6 ? 2 : 1, sq < 0.3 ? 2 : 1);
  }
}

function drawFloor(letter) {
  const own = MATS[letter];
  return (ctx, x, y, tx, ty, room) => {
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        const X = tx * T + i; const Y = ty * T + j;
        const mat = matFor(room, tx, ty, i, j, X, Y, own);
        const c = mat === 'dirt' ? dirtPx(room, tx, ty, X, Y) : mat === 'board' ? boardPx(room, tx, ty, X, Y) : turfPx(X, Y);
        px(ctx, c, x + i, y + j);
        strew(ctx, x + i, y + j, X, Y, mat, room);
      }
    }
  };
}

const LETTERS = { X: drawFloor('X'), '.': drawFloor('.'), ',': drawFloor(',') };

export function installCherryTownTiles(TILES) {
  for (const char of Object.keys(LETTERS)) {
    const tile = TILES[char];
    if (!tile) continue;
    const previous = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => {
      if (isCherryTown(room)) return LETTERS[char](ctx, x, y, tx, ty, room);
      return previous(ctx, x, y, tx, ty, room);
    };
  }
}
