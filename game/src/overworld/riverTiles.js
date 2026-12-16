import { TILE_SIZE as T } from '../config.js';
import { skyAt } from './paddyTiles.js';

// How THE RIVER looks (chapter 7, area 4, "The River and the Ferry"): the wide slow river at the top of the
// valley, pink with fallen blossom, its shallows and reeds and mud banks, the jetties and the stilts under the
// tea house. (draft, 6 December 2026)
//
// A river room is a blossom-valley room (`tileLook: 'blossom'`, so the grass, the cherries, the falling
// petals, the gusts, frost and Mount Tsuki all still come from blossomTiles.js) with `town: 'river'`. For
// those rooms only, these letters are drawn the river's way:
//
//   ~  the river (solid): wide, slow and deep, blue-green going teal toward the banks, the sky and the far
//      bank's blossom mirrored in it, long slow streaks along the way it flows, rafts of pink petals riding
//      it (riverLife.js drifts more of them across it as you watch). THE FERRY FLOATS ON THIS:
//      `isRiverWater(letter)` below is what riverFerry.js asks.
//   u  shallows (walkable, you wade): clear water over sand and pebbles, ripples of light on the bottom,
//      petals washed up along the edge. They deepen smoothly into the river where they meet it.
//   t  a mud bank (walkable): wet brown mud at the water's edge, puddles holding the sky, bird prints,
//      petals stuck in it; it frays into the grass at its land edges.
//   "  a reed clump (solid, standing): reeds and bulrushes standing in the shallows or the mud, a petal or two
//      caught in them, a ring of ripple at their foot; where it's frosty, rime on the tips and a skin of ice
//      round their roots.
//   =  jetty planks (walkable): weathered boards laid across the jetty, a beam along any edge over the water.
//      Under a jetty's front edge the water shows its posts.
//   9  stilts (solid): posts standing in the water in the shade of what's above them (the tea house, the end
//      of a jetty), braced, ringed with ripples.
//   j  a stepping stone, and  g  a plank bridge: as the valley's, but over the river's water.
//
// Everything else is the blossom valley's: `,` grass, `.` trodden earth, `#` / `W` / `V` cherry walls,
// `T` / `J` / `I` trees, `O` boulders, `b` / `B` raised banks, `_` open air.
//
// Banks are never ruled lines. Every water tile works out how wet each of its pixels is from the tiles round
// it (a smooth field over the 3 x 3 tiles, nudged by noise), and the bank is where that field crosses over:
// so straight banks wander a pixel or three, every corner rounds off, and a river laid out in steps of tiles
// reads as a curve. The far (north) bank shows its earth face dropping into the water; the near one a lip
// of turf, then mud, then the wet line. A mud bank `t` beside the water takes the mud right down to it.
//
// The way the water flows (for the streaks and the petals): the room's `riverDrift: { dir: 'right', speed: 5 }`
// ('left', 'right', 'up', 'down'; pixels a second), 'right' and 5 if it doesn't say. Where a current (`flow`
// prop) runs, riverLife.js sends its petals along it instead.
//
// After the tiles (blossomTiles.js calls them): `riverAfterTiles` puts the water (or mud) under the reed
// clumps; `riverIce`, when the room has frost, lays ice at the reeds' roots and along the shady banks, petals
// frozen in it (the valley's own frost leaves the river's water alone).
//
// tileset.js calls installRiverTiles after the Paddy Steps'.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;
// The tile there, or the nearest one inside the room (the river runs on off the edge).
function atC(room, tx, ty) {
  if (!room?.tileAt) return null;
  const w = room.width ?? room.tiles?.[0]?.length ?? 1;
  const h = room.height ?? room.tiles?.length ?? 1;
  return room.tileAt(Math.max(0, Math.min(w - 1, tx)), Math.max(0, Math.min(h - 1, ty)));
}
const n2 = (x, y, s) => hash(Math.floor(x), Math.floor(y), s);
function smooth(x, y, scale, salt) {
  const fx = x / scale;
  const fy = y / scale;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const ux = fx - ix;
  const uy = fy - iy;
  const s = (t) => t * t * (3 - 2 * t);
  const a = n2(ix, iy, salt);
  const b = n2(ix + 1, iy, salt);
  const c = n2(ix, iy + 1, salt);
  const d = n2(ix + 1, iy + 1, salt);
  const top = a + (b - a) * s(ux);
  const bottom = c + (d - c) * s(ux);
  return top + (bottom - top) * s(uy);
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// Draw a tile's worth of colours (16 x 16, null = leave) in runs, so it's quick.
function blit(ctx, x, y, cells) {
  for (let j = 0; j < T; j++) {
    let i = 0;
    while (i < T) {
      const c = cells[j * T + i];
      let k = i + 1;
      while (k < T && cells[j * T + k] === c) k++;
      if (c) px(ctx, c, x + i, y + j, k - i, 1);
      i = k;
    }
  }
}

export const isRiverRoom = (room) => room?.town === 'river' && !room.indoors;

// The deep water the ferry floats on (riverFerry.js imports this: keep the name).
export const isRiverWater = (letter) => letter === '~';

// The letters, for anyone who wants them (the build log has the same table).
export const RIVER_LETTERS = {
  '~': 'the river (solid; the ferry floats on it)',
  u: 'shallows (walkable)',
  t: 'a mud bank (walkable)',
  '"': 'a reed clump (solid, standing)',
  '=': 'jetty planks (walkable)',
  9: 'stilts in the water (solid)',
  j: 'a stepping stone (walkable)',
  g: 'a plank bridge (walkable)',
};

// How much water is under each letter (1 all water, 0 dry land), and how deep (1 the river's deep middle).
const WET = { '~': 1, u: 1, '"': 1, '=': 1, 9: 1, j: 1, g: 1 };
const DEEP = { '~': 1, 9: 0.9, '=': 0.55, g: 0.7, j: 0.45, u: 0, '"': 0 };
// Open water (the valley's frost leaves it to riverIce; planks, stones and bridges get its rime as usual).
const OPEN_WATER = new Set(['~', 'u', '"', '9']);
export const isRiverWet = (room, c) => isRiverRoom(room) && OPEN_WATER.has(c);
const MUDDY = { t: 1, '.': 0.7 };
const TREEISH = new Set(['#', 'W', 'V', 'T', 'J', 'I']);

// --- Palettes ---
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
const PETAL_DEEP = '#d8709a';
const GRASS = '#8fcf68';
const GRASS_LO = '#72b356';
// The river, deep to shallow.
const DEEPEST = '#4a8cb4';
const DEEPS = ['#5196bb', '#5a9fc0'];
const MIDS = ['#6aaec6', '#74b6c8'];
const SHOAL = ['#86c2c4', '#8fc8c2'];
const STREAK = '#7cbcd8';
const STREAK_DEEP = '#62a4c6';
const SKY_SOFT = '#94cbe2';
const CLOUD_SOFT = '#92c8e0';
const GLINT = '#e6f6fc';
// Shallows: the bottom seen through the water.
const SAND = ['#a8c8b0', '#9ec2ac', '#b2d0b6'];
const PEBBLE = ['#b8c4b4', '#8eaaa0', '#c6d0c0'];
const CAUSTIC = '#cdeae2';
const SHALLOW_RIPPLE = '#d6eef0';
// Banks and mud.
const MUD = ['#8e6e4e', '#866848', '#967650'];  // (7 Dec: lighter, so a bank by a jetty isn't a dark slab at night)
const MUD_LIGHT = '#a68662';
const MUD_WET = '#74583e';
const WETLINE = '#644a34';
const PUDDLE = '#7fb0c8';
const BANK = ['#9a7650', '#a27e56', '#8e6c48'];
const BANK_LO = '#7a5a3c';
const STONE = ['#b8b2a8', '#c4beb4', '#aca69c'];
const STONE_HI = '#dcd7ce';
const STONE_LO = '#8a847a';
const MOSS = ['#6e9a4c', '#86b25c'];
// The far bank's blossom upside down in the water.
const BLOSSOM_IN_WATER = ['#d9a6c2', '#cc94b4', '#e4b8d0'];
const TRUNK_IN_WATER = '#5e7a92';
// Wood.
const PLANK = ['#a08866', '#94805e', '#ab9370', '#9a8462'];
const PLANK_HI = '#c4ae8a';
const PLANK_GAP = '#4e3e2c';
const BEAM = '#6a543c';
const BEAM_HI = '#8a7050';
const BEAM_LO = '#3e3024';
const POST = ['#5a4632', '#6e5840', '#82684c'];
const POST_WET = '#2e3a40';

// --- The wetness field ---
// Each pixel of a tile is weighed against the centres of the 5 x 5 tiles round it (a soft round kernel, 30
// pixels out), so the field is 0.5 right on a straight edge between water and land and rounds every corner off
// wide, so a river laid out in steps of tiles reads as a curve.
// Worked out once for every pixel of a tile (and six rows above it, for the far bank's face).
const R = 30;
const UP = 6;
const WEIGHTS = [];
const WSUM = [];
for (let j = -UP; j < T; j++) {
  for (let i = 0; i < T; i++) {
    const w = [];
    let sum = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(i + 0.5 - (dx * T + T / 2), j + 0.5 - (dy * T + T / 2));
        const v = d >= R ? 0 : (1 - (d / R) ** 2) ** 2;
        w.push(v);
        sum += v;
      }
    }
    WEIGHTS.push(w);
    WSUM.push(sum);
  }
}
const widx = (i, j) => (j + UP) * T + i;
// The 5 x 5 letters round a tile, and a field over them.
function around(room, tx, ty) {
  const out = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) out.push(atC(room, tx + dx, ty + dy));
  return out;
}
function field(letters, table) {
  const vals = letters.map((c) => table[c] ?? 0);
  return (i, j) => {
    const k = widx(i, j);
    const w = WEIGHTS[k];
    let s = 0;
    for (let n = 0; n < 25; n++) s += vals[n] * w[n];
    return s / WSUM[k];
  };
}
// The bank's line: where the wet field (nudged by noise) crosses this.
const BANK_AT = 0.6;
const FAR_BANK_AT = 0.67;
const wobble = (X, Y) => (smooth(X, Y, 11, 801) - 0.5) * 0.16 + (smooth(X, Y, 4, 802) - 0.5) * 0.05;

// A cloud's reflection at world pixel (X, Y): 2 inside, 1 on its dithered rim, 0 clear water. Two layers of
// noise, the lookup point pushed about by a third, so the shapes come out round and wandering, not boxy.
function riverCloud(X, Y) {
  const wx = X + (smooth(X, Y, 10, 901) - 0.5) * 14;
  const wy = Y + (smooth(X, Y, 10, 902) - 0.5) * 8;
  const n = smooth(wx * 0.5, wy * 1.15, 24, 903) * 0.68 + smooth(wx, wy, 8, 904) * 0.32;
  if (n > 0.7) return 2;
  if (n > 0.665 && (X + Y) % 2 === 0) return 1;
  return 0;
}

function flowOf(room) {
  const dir = room?.riverDrift?.dir ?? 'right';
  return dir === 'up' || dir === 'down' ? 'v' : 'h';
}

// The far bank and whether there are trees on it, straight up from a tile: for the blossom in the water.
function reflectionAbove(room, tx, ty) {
  let k = 0;
  while (k < 6 && (at(room, tx, ty - k - 1) ?? '~') in WET) k++;
  if (k >= 6) return null;
  const bank = at(room, tx, ty - k - 1);
  const beyond = at(room, tx, ty - k - 2);
  if (TREEISH.has(bank) || TREEISH.has(beyond)) return { from: (ty - k) * T, kind: TREEISH.has(bank) ? 2 : 1 };
  return null;
}

// One water tile's worth of pixels (any of the wet letters: what's on top is drawn after). Returns the
// cells and the wet field values, for whatever's laid on top.
function waterCells(room, x, y, tx, ty) {
  const letters = around(room, tx, ty);
  const wet = field(letters, WET);
  const deep = field(letters, DEEP);
  const mud = field(letters, MUDDY);
  const refl = reflectionAbove(room, tx, ty);
  const vert = flowOf(room) === 'v';
  const cells = new Array(T * T);
  const meta = new Float32Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const wob = wobble(X, Y);
      const w = wet(i, j) + wob;
      // The far bank: land above this pixel (the field rises going down).
      const far = wet(i, j - UP) + wob < w - 0.06;
      const th = far ? FAR_BANK_AT : BANK_AT;
      let col;
      if (w < th) {
        const u = (w - 0.5) / (th - 0.5);
        const muddy = mud(i, j) > 0.22;
        if (u > 0.8) col = WETLINE;
        else if (far) {
          // The far bank's face: turf along its top, earth banded with a stone or two, darker to the water.
          if (u < 0.22) col = muddy ? MUD_LIGHT : smooth(X, Y, 3, 811) > 0.5 ? GRASS : GRASS_LO;
          else if (u > 0.62) col = Y % 3 === 0 ? MUD_WET : BANK_LO;
          else col = Y % 3 === 0 ? BANK_LO : pick(BANK, smooth(X, Y, 4, 812));
          if (u > 0.25 && u < 0.7 && smooth(X, Y, 2.5, 813) > 0.8) col = smooth(X, Y - 1, 2.5, 813) > 0.8 ? STONE[n2(X, Y, 814) < 0.5 ? 0 : 1] : STONE_HI;
        } else if (u > 0.42) col = pick(MUD, smooth(X, Y, 3, 815));
        else if (muddy) col = u > 0.15 ? MUD_LIGHT : pick(MUD, smooth(X, Y, 3, 816));
        else col = u < 0.1 ? GRASS : smooth(X, Y, 3, 817) > 0.55 ? GRASS_LO : GRASS;
        // Petals washed up on the near bank, in a line at the water.
        if (!far && u > 0.5 && u < 0.8 && n2(X, Y, 818) < 0.22) col = pick(PETAL, n2(X, Y, 819));
        meta[j * T + i] = w - th;
      } else {
        // How far out from the bank (0 at the bank) and how deep (the deep letters round it).
        const out = clamp01((w - th) / 0.22);
        const depth = clamp01(deep(i, j) * 1.15 + wob * 0.6) * (0.3 + 0.7 * out);
        const along = vert ? Y : X;
        const cross = vert ? X : Y;
        if (depth < 0.28) {
          // Shallow: the sandy bottom shows, pebbles, the light rippling over it.
          const s = smooth(X, Y, 2.2, 821);
          col = s > 0.72 ? pick(PEBBLE, n2(X, Y, 822)) : pick(SAND, smooth(X, Y, 3, 823));
          if (s > 0.8 && smooth(X, Y + 1, 2.2, 821) < 0.72) col = PEBBLE[1];
          const ca = Math.abs(Math.sin((X * 0.55 + Y * 0.3) + Math.sin(Y * 0.7 + X * 0.2) * 1.6));
          if (ca < 0.09) col = CAUSTIC;
          if (depth > 0.2) col = n2(X, Y, 824) < 0.5 ? col : SHOAL[0];
        } else if (depth < 0.5) {
          col = pick(SHOAL.concat(MIDS), smooth(X, Y, 4, 825) * 0.5 + (depth - 0.28) * 2.2);
        } else {
          col = depth > 0.9 ? DEEPEST : depth > 0.7 ? DEEPS[smooth(X, Y, 5, 826) < 0.5 ? 0 : 1] : MIDS[smooth(X, Y, 5, 827) < 0.5 ? 0 : 1];
          // The sky in it: soft drifting clouds (8 Dec: the river's own, round and warped with a dithered rim; the
          // paddies' single-layer noise made flat stepped slabs on wide water, "too cubey") and the paddies' ripples.
          const cloud = riverCloud(X, Y);
          if (cloud === 2) col = depth > 0.75 ? SKY_SOFT : CLOUD_SOFT;
          else if (cloud === 1) col = SKY_SOFT;
          else if (skyAt(X, Y) === '#b4ddf1') col = SKY_SOFT;
        }
        // Long slow streaks the way it flows.
        if (depth >= 0.28) {
          const st = smooth(along * 0.18, cross * 1.6, 4, 828);
          if (st > 0.8) col = depth > 0.7 ? STREAK_DEEP : STREAK;
          if (st > 0.86 && n2(X, Y, 829) < 0.3) col = STREAK;
        }
        // The far bank's blossom hanging upside down in the water, broken by ripples.
        if (refl && depth >= 0.28) {
          const down = Y - refl.from;
          const reach = refl.kind === 2 ? 22 : 12;
          const wb = Math.round(Math.sin(Y * 1.7) * 1);
          const b = smooth(X + wb, Y, 4, 830);
          if (down >= 0 && down < reach && b > 0.32 + (down / reach) * 0.55) col = pick(BLOSSOM_IN_WATER, smooth(X, Y, 3, 831));
          else if (refl.kind === 2 && down >= 0 && down < 7 && smooth(X, 0, 5, 832) > 0.82) col = TRUNK_IN_WATER;
        }
        // Rafts of petals riding it (more of them in the slack water near the banks).
        const raft = smooth(along * 0.3, cross * 0.9, 7, 833);
        const petalChance = raft > 0.86 ? 0.07 : out < 0.3 ? 0.015 : 0.002; // (7 Dec: a light scatter, not a carpet)
        if (n2(X, Y, 834) < petalChance && (X + Y) % 2 === 0) col = pick(PETAL, n2(X, Y, 835));
        if (n2(X, Y, 836) < 0.004 && depth > 0.5) col = GLINT;
        meta[j * T + i] = w - th;
      }
      cells[j * T + i] = col;
    }
  }
  return { cells, meta, wet, deep };
}
function water(ctx, x, y, tx, ty, room) {
  const { cells, meta } = waterCells(room, x, y, tx, ty);
  blit(ctx, x, y, cells);
  // A ring round a petal now and then, and the darker underside of a petal.
  if (hash(tx, ty, 840) < 0.08) {
    const i = 3 + rnd(tx, ty, 841, 10);
    const j = 3 + rnd(tx, ty, 842, 10);
    if (meta[j * T + i] > 0.05) {
      px(ctx, '#a8dcee', x + i - 2, y + j, 1, 1); px(ctx, '#a8dcee', x + i + 3, y + j, 1, 1);
      px(ctx, '#a8dcee', x + i, y + j - 2, 2, 1); px(ctx, '#a8dcee', x + i, y + j + 2, 2, 1);
      px(ctx, pick(PETAL, hash(tx, ty, 843)), x + i, y + j, 2, 1);
      px(ctx, PETAL_DEEP, x + i + 1, y + j + 1, 1, 1);
    }
  }
  // Under the front edge of a jetty (or a bridge, or the stilts): its posts going down, its shadow on the water.
  const above = at(room, tx, ty - 1);
  if (above === '=' || above === '9') {
    ctx.fillStyle = 'rgba(20, 40, 60, 0.28)';
    ctx.fillRect(x, y, T, 4);
    ctx.fillRect(x, y + 4, T, 1);
    if (above === '=') for (const pxl of postSpots(room, tx, ty - 1)) post(ctx, x + pxl, y - 1, 8, tx, ty);
  }
}
// Where a jetty tile's posts stand along its front edge (pixels across the tile).
function postSpots(room, tx, ty) {
  const spots = [];
  if (at(room, tx - 1, ty) !== '=') spots.push(1);
  if (at(room, tx + 1, ty) !== '=') spots.push(T - 4);
  if (!spots.length && tx % 2 === 0) spots.push(6);
  return spots;
}
// A post going down into the water: wood, a dark wet band at the waterline, a ring of ripple.
function post(ctx, x, y, h, tx, ty) {
  px(ctx, POST[1], x, y, 3, h);
  px(ctx, POST[2], x, y, 1, h);
  px(ctx, POST[0], x + 2, y, 1, h);
  px(ctx, POST_WET, x, y + h - 3, 3, 3);
  px(ctx, '#b8e2f0', x - 1, y + h, 5, 1);
  px(ctx, '#a8dcee', x - 2, y + h + 1, 1, 1);
  px(ctx, '#a8dcee', x + 4, y + h + 1, 1, 1);
  if (hash(tx, ty, 850 + x) < 0.4) px(ctx, MOSS[0], x, y + h - 4, 1, 1);
}

// --- u : shallows --- (the same water, shallow because nothing deep is near it; nothing more on top)
// (draft, 8 Dec 2026) A shallows tile at the end of a plank bridge is the bridge's landing: the boards run on over it
// to the bank, with a sill beam across the bank end, so the bridge never stops short of the grass.
function shallows(ctx, x, y, tx, ty, room) {
  water(ctx, x, y, tx, ty, room);
  const g = (dx, dy) => at(room, tx + dx, ty + dy) === 'g';
  const hz = g(-1, 0) || g(1, 0);
  if (!hz) return;
  drawPlanks(ctx, x, y, tx, ty, true);
  // The sill: a heavy beam on the bank side, a shadow where it meets the turf.
  const side = g(-1, 0) ? 1 : -1;
  const bank = at(room, tx + side, ty);
  if (bank != null && bank in WET) return;
  const bx = side > 0 ? x + T - 3 : x;
  px(ctx, BEAM, bx, y + 1, 3, T - 2); px(ctx, BEAM_HI, bx + (side > 0 ? 0 : 2), y + 1, 1, T - 2);
  px(ctx, 'rgba(40, 24, 20, 0.22)', side > 0 ? x + T : x - 1, y + 1, 1, T - 2);
}

// --- t : a mud bank ---
function mudBank(ctx, x, y, tx, ty, room) {
  const letters = around(room, tx, ty);
  // Mud runs on into the water and into other mud; it frays into grass anywhere else.
  const muddy = field(letters, { t: 1, ...WET, '.': 0.5 });
  const wet = field(letters, WET);
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const m = muddy(i, j) + wobble(X, Y) * 2 + (smooth(X, Y, 5, 860) - 0.5) * 0.12;
      const w = wet(i, j);
      let col;
      if (m < 0.64) col = m < 0.57 ? (smooth(X, Y, 3, 861) > 0.55 ? GRASS_LO : GRASS) : smooth(X, Y, 2, 865) > 0.5 ? GRASS_LO : MUD_LIGHT;
      else if (w > 0.42) col = smooth(X, Y, 3, 863) > 0.6 ? WETLINE : MUD_WET;
      else if (m < 0.72) col = MUD_LIGHT;
      else col = pick(MUD, smooth(X, Y, 3, 864));
      cells[j * T + i] = col;
    }
  }
  blit(ctx, x, y, cells);
  // A puddle now and then, holding the sky.
  if (hash(tx, ty, 866) < 0.35) {
    const i = 4 + rnd(tx, ty, 867, 8);
    const j = 4 + rnd(tx, ty, 868, 8);
    const r = 2 + rnd(tx, ty, 869, 2);
    if (cells[j * T + i] !== GRASS && cells[j * T + i] !== GRASS_LO) {
      px(ctx, MUD_WET, x + i - r, y + j, r * 2 + 1, 2);
      px(ctx, PUDDLE, x + i - r + 1, y + j, r * 2 - 1, 2);
      px(ctx, '#a8d4e8', x + i - r + 1, y + j, 2, 1);
    }
  }
  // Bird prints across it now and then, petals stuck in it, a pebble.
  if (hash(tx, ty, 870) < 0.3) {
    const bx = x + 2 + rnd(tx, ty, 871, 8);
    const by = y + 3 + rnd(tx, ty, 872, 6);
    for (let s = 0; s < 3; s++) {
      const fx = bx + s * 3;
      const fy = by + s * 2 + (s % 2);
      px(ctx, WETLINE, fx, fy, 1, 1); px(ctx, WETLINE, fx - 1, fy - 1, 1, 1); px(ctx, WETLINE, fx + 1, fy - 1, 1, 1); px(ctx, WETLINE, fx, fy + 1, 1, 1);
    }
  }
  for (let k = 0; k < 3; k++) {
    if (hash(tx, ty, 873 + k) > 0.6) continue;
    const i = 1 + rnd(tx, ty, 876 + k, 13);
    const j = 1 + rnd(tx, ty, 879 + k, 13);
    px(ctx, pick(PETAL, hash(tx, ty, 882 + k)), x + i, y + j, 2, 1);
    px(ctx, '#8a5a6a', x + i + 1, y + j + 1, 1, 1);
  }
  if (hash(tx, ty, 885) < 0.25) { const i = 2 + rnd(tx, ty, 886, 11); const j = 2 + rnd(tx, ty, 887, 11); px(ctx, STONE[0], x + i, y + j, 2, 1); px(ctx, STONE_LO, x + i, y + j + 1, 2, 1); }
}

// --- " : a reed clump (standing) ---
const REED = ['#4e7a3a', '#5e8c42', '#6e9c4a', '#3e6a32'];
const REED_TIP = '#a8c86a';
const RUSH = ['#5a3a24', '#7a5034', '#3e2618'];
function frostyAt(room, tx, ty) {
  return (room?.frost ?? []).some((b) => tx >= b.x - 1 && tx < b.x + b.w + 1 && ty >= b.y - 1 && ty < b.y + b.h + 1);
}
function reedClump(ctx, x, y, tx, ty, room) {
  const frost = frostyAt(room, tx, ty);
  // The foot: a dark wet base and a ring of ripple round it.
  px(ctx, '#3e5a3a', x + 2, y + 12, 12, 3);
  px(ctx, '#2e4430', x + 4, y + 14, 8, 1);
  px(ctx, '#b4def0', x, y + 15, 3, 1);
  px(ctx, '#b4def0', x + 13, y + 15, 3, 1);
  // Stalks: a dozen or so, leaning out from the middle, some with a bulrush head.
  const stalks = 11 + rnd(tx, ty, 890, 4);
  for (let k = 0; k < stalks; k++) {
    const sx = x + 2 + Math.floor((k * 12) / stalks) + rnd(tx, ty, 891 + k, 2);
    const h = 13 + rnd(tx, ty, 905 + k, 16);
    const lean = (sx - (x + 8)) / 5 + (hash(tx, ty, 920 + k) - 0.5) * 1.5;
    const col = REED[(k + rnd(tx, ty, 935, 4)) % 4];
    for (let s = 0; s < h; s++) {
      const yy = y + 14 - s;
      const xx = Math.round(sx + (lean * s * s) / (h * h) * 3);
      px(ctx, s > h - 3 ? (frost ? '#e4eef0' : REED_TIP) : col, xx, yy, 1, 1);
    }
    if (hash(tx, ty, 950 + k) < 0.3) {
      // A bulrush head: a brown cigar near the top, a spike above it.
      const hx = Math.round(sx + lean * 3);
      const hy = y + 14 - h + 3;
      px(ctx, RUSH[0], hx - 1, hy, 3, 5);
      px(ctx, RUSH[1], hx - 1, hy, 1, 4);
      px(ctx, RUSH[2], hx + 1, hy + 1, 1, 4);
      if (frost) px(ctx, '#f2f8fa', hx - 1, hy, 2, 1);
    }
  }
  // A long leaf or two bent over, and a petal caught in them.
  px(ctx, REED[2], x + 1, y + 4, 5, 1); px(ctx, REED[0], x, y + 5, 2, 1);
  px(ctx, REED[1], x + 10, y + 1 + rnd(tx, ty, 960, 3), 5, 1); px(ctx, REED[0], x + 14, y + 2 + rnd(tx, ty, 960, 3), 2, 1);
  for (let k = 0; k < 2; k++) if (hash(tx, ty, 961 + k) < 0.7) px(ctx, pick(PETAL, hash(tx, ty, 963 + k)), x + 3 + rnd(tx, ty, 965 + k, 9), y + 2 + rnd(tx, ty, 967 + k, 9), 2, 1);
}

// --- = : jetty planks ---
function jetty(ctx, x, y, tx, ty, room) {
  const on = (c) => c === '=';
  const runsDown = on(at(room, tx, ty - 1)) || on(at(room, tx, ty + 1));
  const wetBelow = (at(room, tx, ty + 1) ?? '~') in WET && !on(at(room, tx, ty + 1));
  const sideL = !on(at(room, tx - 1, ty));
  const sideR = !on(at(room, tx + 1, ty));
  // Boards laid across the jetty: along the screen if it runs up it, up the screen if it runs across.
  if (runsDown) {
    for (let r = 0; r < 4; r++) {
      const c = pick(PLANK, hash(tx, ty * 4 + r, 870));
      px(ctx, c, x, y + r * 4, T, 3);
      px(ctx, PLANK_HI, x, y + r * 4, T, 1);
      px(ctx, PLANK_GAP, x, y + r * 4 + 3, T, 1);
      // Weathering: a darker knot, a split.
      if (hash(tx, ty * 4 + r, 871) < 0.4) px(ctx, '#7e6a4e', x + 2 + rnd(tx, ty * 4 + r, 872, 11), y + r * 4 + 1, 2, 1);
      // The nails, over the stringers.
      px(ctx, '#3e3428', x + 3, y + r * 4 + 1, 1, 1); px(ctx, '#3e3428', x + 12, y + r * 4 + 1, 1, 1);
    }
  } else {
    for (let r = 0; r < 4; r++) {
      const c = pick(PLANK, hash(tx * 4 + r, ty, 873));
      px(ctx, c, x + r * 4, y, 3, T);
      px(ctx, PLANK_HI, x + r * 4, y, 1, T);
      px(ctx, PLANK_GAP, x + r * 4 + 3, y, 1, T);
      if (hash(tx * 4 + r, ty, 874) < 0.4) px(ctx, '#7e6a4e', x + r * 4 + 1, y + 2 + rnd(tx * 4 + r, ty, 875, 11), 1, 2);
      px(ctx, '#3e3428', x + r * 4 + 1, y + 3, 1, 1); px(ctx, '#3e3428', x + r * 4 + 1, y + 12, 1, 1);
    }
  }
  // A beam along any side that's over the water, and its front beam where the water's below.
  const wetSide = (c) => c == null || c in WET;
  if (sideL && wetSide(at(room, tx - 1, ty))) { px(ctx, BEAM, x, y, 2, T); px(ctx, BEAM_HI, x, y, 1, T); }
  if (sideR && wetSide(at(room, tx + 1, ty))) { px(ctx, BEAM, x + T - 2, y, 2, T); px(ctx, BEAM_LO, x + T - 1, y, 1, T); }
  if (!on(at(room, tx, ty + 1))) {
    if (wetBelow) { px(ctx, BEAM, x, y + T - 3, T, 3); px(ctx, BEAM_HI, x, y + T - 3, T, 1); px(ctx, BEAM_LO, x, y + T - 1, T, 1); }
    else { ctx.fillStyle = 'rgba(40, 24, 20, 0.3)'; ctx.fillRect(x, y + T - 1, T, 1); }
  }
  // Where it comes off the land: the boards' ends on the bank.
  if (!on(at(room, tx, ty - 1)) && !wetSide(at(room, tx, ty - 1))) { ctx.fillStyle = 'rgba(40, 24, 20, 0.22)'; ctx.fillRect(x, y, T, 2); }
  if (hash(tx, ty, 876) < 0.45) px(ctx, pick(PETAL, hash(tx, ty, 877)), x + 2 + rnd(tx, ty, 878, 11), y + 2 + rnd(tx, ty, 879, 11), 2, 1);
  if (hash(tx, ty, 880) < 0.2) px(ctx, PETAL[0], x + 2 + rnd(tx, ty, 881, 11), y + 2 + rnd(tx, ty, 882, 11), 1, 2);
}

// --- 9 : stilts in the water ---
function stilts(ctx, x, y, tx, ty, room) {
  water(ctx, x, y, tx, ty, room);
  // In the shade of what's above.
  ctx.fillStyle = 'rgba(16, 30, 48, 0.34)';
  ctx.fillRect(x, y, T, T);
  // A brace between the posts.
  for (let k = 0; k < 9; k++) { px(ctx, POST[0], x + 3 + k, y + 2 + k, 1, 1); px(ctx, POST[0], x + 12 - k, y + 2 + k, 1, 1); }
  post(ctx, x + 1, y, 13, tx, ty);
  post(ctx, x + 11, y, 13, tx, ty + 1);
}

// --- j and g : a stepping stone and a plank bridge over the river ---
function steppingStone(ctx, x, y, tx, ty, room) {
  water(ctx, x, y, tx, ty, room);
  const ox = rnd(tx, ty, 160, 3) - 1;
  const oy = rnd(tx, ty, 161, 3) - 1;
  const oval = (color, cx, cy, rx, ry) => {
    for (let dy = -ry; dy <= ry; dy++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
      px(ctx, color, cx - w, cy + dy, w * 2 + 1, 1);
    }
  };
  oval('#b8e2f0', x + 8 + ox, y + 10 + oy, 7, 4);
  oval('#5e5a54', x + 8 + ox, y + 9 + oy, 6, 4);
  oval(STONE[0], x + 8 + ox, y + 8 + oy, 6, 4);
  oval(STONE_HI, x + 7 + ox, y + 7 + oy, 3, 2);
  px(ctx, MOSS[1], x + 10 + ox, y + 9 + oy, 2, 1);
  px(ctx, MOSS[0], x + 4 + ox, y + 10 + oy, 2, 1);
  if (hash(tx, ty, 162) < 0.6) px(ctx, PETAL[1], x + 6 + ox, y + 6 + oy, 2, 1);
}
function plankBridge(ctx, x, y, tx, ty, room) {
  water(ctx, x, y, tx, ty, room);
  const on = (c) => c === 'g';
  const wet = (c) => c == null || (c in WET && c !== 'g');
  const across = on(at(room, tx - 1, ty)) || on(at(room, tx + 1, ty)) || (wet(at(room, tx, ty - 1)) && wet(at(room, tx, ty + 1)));
  drawPlanks(ctx, x, y, tx, ty, across);
  if (hash(tx, ty, 171) < 0.5) px(ctx, PETAL[0], x + 3 + rnd(tx, ty, 172, 10), y + 4 + rnd(tx, ty, 173, 8), 2, 1);
}
function drawPlanks(ctx, x, y, tx, ty, across) {
  const plank = ['#b48a5a', '#a87e50', '#be9464'];
  if (across) {
    // Walked along the screen: boards up the screen, a rope rail on posts each side.
    for (let r = 0; r < 4; r++) {
      px(ctx, pick(plank, hash(tx * 4 + r, ty, 170)), x + r * 4, y + 2, 3, T - 4);
      px(ctx, '#d8b07c', x + r * 4, y + 2, 1, T - 4);
      px(ctx, PLANK_GAP, x + r * 4 + 3, y + 2, 1, T - 4);
    }
    px(ctx, BEAM, x, y + 1, T, 1); px(ctx, BEAM, x, y + T - 2, T, 2); px(ctx, BEAM_LO, x, y + T - 1, T, 1);
  } else {
    for (let r = 0; r < 4; r++) {
      px(ctx, pick(plank, hash(tx, ty * 4 + r, 170)), x + 2, y + r * 4, T - 4, 3);
      px(ctx, '#d8b07c', x + 2, y + r * 4, T - 4, 1);
      px(ctx, PLANK_GAP, x + 2, y + r * 4 + 3, T - 4, 1);
    }
    px(ctx, BEAM, x + 1, y, 1, T); px(ctx, BEAM, x + T - 2, y, 1, T);
  }
}

const LOOK = {
  '~': water,
  u: shallows,
  t: mudBank,
  '"': reedClump,
  '=': jetty,
  9: stilts,
  j: steppingStone,
  g: plankBridge,
};

export function installRiverTiles(TILES) {
  for (const [char, look] of Object.entries(LOOK)) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isRiverRoom(room) ? look(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room));
  }
}

// The soft-edge pass (blossomTiles.js asks): the river draws its own banks, so the valley's brook fringe and
// patches are kept off all of it.
export const RIVER_KINDS = { '~': null, u: null, t: null, '"': null, '=': null, 9: null, j: null, g: null };

// --- After the tiles (blossomTiles.js paintBlossomExtras) ---

// The ground under the reed clumps (a standing tile is drawn on whatever floor is beside it): the river's water.
export function riverAfterTiles(ctx, room) {
  if (!isRiverRoom(room)) return;
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      if (at(room, tx, ty) === '"') water(ctx, tx * T, ty * T, tx, ty, room);
    }
  }
}

// Ice where it's frosty (`field`: blossomTiles.js's frost, 0 to 1 a pixel): a skin round the reeds' roots,
// and a rim along the banks, wider the frostier it is, its edge ragged, cracks across it, petals frozen in it.
const ICE = [228, 242, 250];
export function riverIce(ctx, room, frost) {
  if (!isRiverRoom(room) || !frost) return;
  const PW = room.width * T;
  const PH = room.height * T;
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const iced = new Uint8Array(PW * PH);
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      const ch = at(room, tx, ty);
      if (!(ch in WET) || ch === '=' || ch === 'g') continue;
      const letters = around(room, tx, ty);
      const wet = field(letters, WET);
      // The reed clumps here and round about: their feet.
      const reeds = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (at(room, tx + dx, ty + dy) === '"') reeds.push([(tx + dx) * T + 8, (ty + dy) * T + 13]);
      for (let j = 0; j < T; j++) {
        for (let i = 0; i < T; i++) {
          const X = tx * T + i;
          const Y = ty * T + j;
          const v = frost[Y * PW + X];
          if (v < 0.3) continue;
          const wob = (smooth(X, Y, 4, 901) - 0.5);
          const w = wet(i, j) + wobble(X, Y);
          if (w < BANK_AT) continue;
          let ice = (w - BANK_AT) < 0.03 + v * 0.1 + wob * 0.04;
          for (const [rx, ry] of reeds) {
            const e = Math.hypot((X - rx) / (8 + v * 7), (Y - ry) / (4 + v * 3.5));
            if (e < 1 + wob * 0.5) ice = true;
          }
          if (!ice) continue;
          const k = Y * PW + X;
          const q = k * 4;
          const a = 0.55 + smooth(X, Y, 3, 902) * 0.3;
          d[q] = d[q] + (ICE[0] - d[q]) * a;
          d[q + 1] = d[q + 1] + (ICE[1] - d[q + 1]) * a;
          d[q + 2] = d[q + 2] + (ICE[2] - d[q + 2]) * a;
          iced[k] = 1;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  for (let Y = 1; Y < PH - 1; Y++) {
    for (let X = 1; X < PW - 1; X++) {
      const k = Y * PW + X;
      if (!iced[k]) continue;
      const edge = !iced[k - 1] || !iced[k + 1] || !iced[k - PW] || !iced[k + PW];
      if (edge) { if (n2(X, Y, 910) < 0.7) px(ctx, '#eef8fd', X, Y, 1, 1); continue; }
      if (n2(X, Y, 911) < 0.012) {
        for (let s = 0; s < 4; s++) if (iced[k + s * (PW + 1)]) px(ctx, '#a8c8dc', X + s, Y + s, 1, 1);
      } else if (n2(X, Y, 912) < 0.02 && iced[k + 1] && iced[k + PW]) {
        px(ctx, '#ecc4d6', X, Y, 2, 1);
        px(ctx, '#d8a2bc', X + 1, Y + 1, 1, 1);
        px(ctx, '#ffffff', X, Y, 1, 1);
      }
    }
  }
}

