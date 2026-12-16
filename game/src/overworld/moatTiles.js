import { TILE_SIZE as T } from '../config.js';

// How THE MOAT looks (chapter 7, area 10, rooms `mt_*`): the fishing outskirts outside Whitewall's walls. Salt
// and stone: white limewashed houses, sea-blue doors, slate roofs, wet cobbles and quays, canals and the moat,
// the great sea wall with a white lace of rime in its shade, shingle and mud. Bright and breezy, no blossom.
// (draft, 11 December 2026)
//
// A Moat room has `tileLook: 'moat'` (its own look: nothing here comes from the blossom valley). Options, all in
// one `moatLook: { ... }` on the room (room.js copies it):
//   water: 'canal' (default: sea-blue canal water) or 'moat' (the moat's broad green water)
//   flow: 'down' | 'up' | 'left' | 'right'   which way `$` runs (default 'down')
//   rime: 0 to 1   how much white lace on the shaded stone (sea wall, lock faces, quay lips; default 0.45)
//
// Tile key (each letter keeps its solidity from tileset.js):
// Floors (walkable)
//   X  wet cobbles: calm rounded setts, soft joints, a rare soft-edged puddle, a clump of weed only at a wall's foot (dry in Whitewall: no puddles)
//   .  quay flagstones: big pale dressed slabs. Over water its edge is a coping lip; the quay's face and its
//      dark weed line show at the top of the water below it
//   ,  salt grass: short, wind-combed, white campion and yellow trefoil in it
//   ;  shingle: grey, white and brown pebbles, a wrack line where it meets water
//   %  mud bed (a lock at LOW water, a drained pond): wet grey-brown mud, sheen, worm casts, a lost bottle.
//      Under a quay its tall wet face shows (the water's gone down: you see the whole weedy wall)
//   u  low water: a skin of water over the mud (walkable, you wade): the lock's channel at low water
//   n  lying snow (draft, 15 Dec 2026, the castle walls): soft drifts that blow in over the edges round them
//   z  the frozen moat: glossy dark-blue ice you slide on (player.js), sheen streaks, scratches, hairline cracks
//   s  stone steps (wet, two treads a tile; weedy near the water)
//   g  a stone footbridge's deck: setts between kerbs; the arch's face shows on the water under it
//   =  tarred planks (a jetty, a pontoon, a lock gate's walkway)
//   c  a slate roof you walk on (the roof run): slates in courses, lead along the joins
//   D  an open doorway (dark inside, a worn step)
// Water (solid)
//   ~  still water: the canal (sea blue) or, with `water: 'moat'`, the moat (deep green). HIGH water in a lock
//      (the quay's face is short: the water is up near the top)
//   $  flowing water: streaks and foam running the room's `flow` way (a lock's race, a culvert, a canal's run)
//   E  the open sea: deep blue, swell lines and whitecaps, surf where it meets the wall's foot
// Walls and roofs (solid)
//   5  a limewashed house wall: white, cream or sea-mist by house; a slate plinth, damp at the foot, plaster
//      flaked off here and there to the stone
//   6  the same with a window: blue shutters (open or shut by house), a sill, now and then a window box
//   8  a shut door: sea-blue planks, a brass knocker, a step
//   7  slate roof: above the ridge row it is the BACK pitch (darker, short), below it the FRONT pitch, and its
//      lowest row is the EAVES (gutter, shadow on the wall below). A roof's ends are hipped (cut back on a
//      slant) and its rows never read as boxes. Lichen spots, a slipped slate
//   e  the ridge: a row of rounded ridge tiles along the top of a roof
//   #  the top of a big stone mass seen from above (the sea wall's or the town wall's cap beyond the walk)
//   W  the sea wall's face: big pale granite courses, green and white streaks, rime lace in the lower courses,
//      a coping along its top
//   V  the same, seaward and tidal: wet dark lower courses, weed and barnacles
//   H  Whitewall's own great wall: huge limewashed blocks, brighter than any house, buttress shadows
//   f  a low stone parapet or quay kerb (a capped wall; a run going up the screen shows its cap)
//   O  a granite boulder, barnacled where it's wet       F  a stone planter of herbs and marigolds
//   b  B  jump blocks (granite blocks, 12 and 24 high)
// Indoors (`indoors: true`): h  a limewashed wall with a blue dado   o  scrubbed floorboards
//   (`moatLook: { sooty: true }`, a forge: h smoke-blackened plaster on a tarred dado, o dark boards and ash)
//
// Edges are never ruled lines: every floor pixel weighs the floors round it (a soft kernel plus noise), so grass
// runs into the cobbles in tongues and shingle spills over the quay in drifts; soft ground meets water along a
// wandering wet line with foam; only dressed stone keeps a straight edge, and even that is worn at the corners.
//
// tileset.js calls installMoatTiles last; for any other room every letter looks as it always has.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;
// The tile there, or the nearest one inside the room (the canal runs on off the edge).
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
function blit(ctx, x, y, cells, w = T, h = T) {
  for (let j = 0; j < h; j++) {
    let i = 0;
    while (i < w) {
      const c = cells[j * w + i];
      let k = i + 1;
      while (k < w && cells[j * w + k] === c) k++;
      if (c) px(ctx, c, x + i, y + j, k - i, 1);
      i = k;
    }
  }
}

export const isMoatRoom = (room) => room?.tileLook === 'moat';
const isOut = (room) => isMoatRoom(room) && !room.indoors;
const isIn = (room) => isMoatRoom(room) && room.indoors;
const opt = (room) => room?.moatLook ?? {};
const rimeOf = (room) => opt(room).rime ?? 0.45;

// --- Palettes ---
// Limewash, three tints a house can be (white, cream, sea-mist); its shade is cool blue, never brown.
const LIME = [
  ['#f5f3ec', '#ecE9df', '#e2ded2', '#d2d0cc', '#b4b8c4'],
  ['#f6efdd', '#eee5d0', '#e4dac3', '#d4cdbf', '#b6b5bc'],
  ['#edf3f2', '#e2eae9', '#d6e0e0', '#c8d0d4', '#aab4c2'],
];
const LIME_STAIN = '#d8d0b6';
const LIME_DAMP = '#c7c9c0';
const FLAKE = ['#a9a69e', '#bcb8ae'];
const PLINTH = ['#7b818c', '#868c96', '#717680'];
const PLINTH_HI = '#a2a8b2';
const BLUE = ['#1d4e86', '#2a69ad', '#3c84c6', '#6aa8dc', '#a8d0ee'];
const TEAL = ['#1e5a5e', '#2b7378', '#3d8f92', '#6fb5b4', '#a8dcd6'];
const NAVY = ['#1a2c4e', '#24406a', '#335888', '#5a7eaa', '#90acd0'];
const GLASS = ['#1c2a3a', '#2e4a62', '#7fb0cc', '#cfe8f4'];
const SLATE = ['#3f4858', '#48526a', '#525d74', '#5c6880', '#66738a'];
const SLATE_HI = '#8494ad';
const SLATE_LO = '#2c3240';
const SLATE_EDGE = '#232835';
const LICHEN = ['#c4c07a', '#a9b483', '#d8cf8c'];
const RIDGE = ['#5d6577', '#6c7588', '#7c8699'];
const LEAD = ['#8d96a3', '#a4acb8'];
const GRANITE = ['#b3b0a7', '#bebbb2', '#a8a59c', '#c8c5bc'];
const GRANITE_HI = '#dcd9d0';
const GRANITE_LO = '#8e8b83';
const MORTAR = '#88857d';
const WALLSTONE = ['#bcb9b0', '#b0ada4', '#c7c4bb', '#a6a39b'];
const WALL_SHADE = '#97958f';
const WALL_JOINT = '#83817b';
const STREAK_GREEN = ['#87a072', '#6f8e5f', '#9ab384'];
const STREAK_SALT = '#e6e8e4';
const WHITEWALL = ['#fbfaf6', '#f3f1ea', '#ebe8df'];
const WHITEWALL_JOINT = '#d9d6cc';
const WHITEWALL_SHADE = '#c7cbd6';
const RIME = ['#f4fafe', '#e2eef6', '#cfe2ee'];
const WEED = ['#2c4529', '#3a5a2e', '#4d7134', '#628a3c'];
const SLIME = '#7d9c44';
const BARNACLE = ['#d8d3c4', '#bdb6a4'];
const WET_STONE = ['#6a6f70', '#787d7c', '#5d6264', '#82867f'];
const SETT = ['#8f949b', '#9ca1a6', '#878b90', '#a7a59c', '#959186'];
const SETT_HI = '#c0c6cb';
const SETT_GAP = '#5c6066';
const SETT_MOSS = '#6f8a4e';
const PUDDLE = ['#8fb0c4', '#a9c6d8', '#c4dcea'];
const FLAG = ['#c1bcb1', '#cac5ba', '#b7b2a7', '#c6c1b4'];
const FLAG_HI = '#dcd8ce';
const FLAG_JOINT = '#938e84';
const GRASS = ['#8ab25a', '#7ea851', '#97bd66', '#a3c56f'];
const GRASS_DARK = '#618c41';
const GRASS_HI = '#b6d482';
const FLOWER = ['#f6f6ee', '#f2d24e', '#f6f6ee', '#9fc4ea'];
const PEBBLE = ['#a6a095', '#bbb5a9', '#918c82', '#ccc6b9', '#7e7a72', '#b2a28c', '#d8d4ca'];
const PEBBLE_SHADE = '#6f6b64';
const WRACK = ['#4a5832', '#5d5a2e', '#3a4a2c'];
const SHELL = '#efe8dc';
const MUD = ['#6d6152', '#76695a', '#655a4b', '#7f7262'];
const MUD_WET = '#554a3e';
const MUD_SHEEN = '#a39d92';
const MUD_SKY = '#93a8b4';
const CANAL = { deep: '#2a6a8c', mid: ['#33799c', '#3a82a4'], light: ['#4a93b4', '#58a0be'], streak: '#6cb2cc', sky: '#8cc4da', glint: '#e4f4fa', face: '#24556f' };
const MOAT = { deep: '#2b5f58', mid: ['#336d63', '#3a776b'], light: ['#4a8678', '#568f80'], streak: '#6aa190', sky: '#8bb8ab', glint: '#e2f2ea', face: '#22473f' };
const SEA = { deep: '#1d5690', mid: ['#2463a0', '#2a6ca8'], light: ['#3a80b8', '#4a8ec2'], streak: '#5e9ed0', sky: '#7db6de', glint: '#eef8fc', face: '#183f6a' };
const FOAM = ['#f4fafc', '#dcecf4', '#c4dcea'];
const PLANK = ['#6e5a48', '#7b6552', '#64513f', '#86705a'];
const PLANK_HI = '#a08a70';
const PLANK_GAP = '#3a2e26';
const TAR = '#2e2622';
const DOOR_DARK = '#1c1a22';
const BRASS = ['#b88a2e', '#e2c060'];
const HERB = ['#4f7a3e', '#6a9450', '#86ad62'];
const MARIGOLD = ['#f0a030', '#f6c848'];
const BOARD = ['#c2a27c', '#b8986f', '#cdb08a', '#ae8e66'];
const BOARD_GAP = '#7d6248';

const waterPal = (room, ch) => (ch === 'E' ? SEA : opt(room).water === 'moat' ? MOAT : CANAL);

// --- Kinds ---
const WATERS = new Set(['~', '$', 'E']);
const LOWS = new Set(['%', 'u']);
// (13 Dec 2026) Low ground (`%` mud, `u` shallows) sits below the floor round it, behind a quay face. In the cellars the
// mud is a bank at the walk's own level, shelving into the culvert: there it's floor (no face, no coping lip over it).
const lowAt = (room, c) => LOWS.has(c) && !(c === '%' && room?.area === 'moatcellars');
const SOFT = { ',': 'grass', ';': 'shingle', '%': 'mud', u: 'mud' };
// The floors that blend into each other, and how strongly each pushes over an edge.
// (draft, 15 Dec 2026, the castle walls) `n` lying snow and `z` the frozen moat (you slide on it: player.js) blend in too.
const FLOOR_MAT = { X: 'cobble', '.': 'flag', ',': 'grass', ';': 'shingle', '%': 'mud', D: 'flag', s: 'flag', n: 'snowbank', z: 'frozenice' };
const PUSH = { cobble: 0.9, flag: 1.0, grass: 1.15, shingle: 1.08, mud: 1.05, snowbank: 1.2, frozenice: 0.95 };
const HARD_EDGE = new Set(['.', 'X', 's', 'g', '=', 'f', 'D', '5', '6', '8', 'W', 'V', 'H', '#', 'b', 'B', 'O', 'F', 'c']);
const HOUSE = new Set(['5', '6', '8', 'D']);
const ROOF = new Set(['7', 'e']);
const FACE = new Set(['W', 'V']);

// --- The blend kernel: each pixel weighed against the 3 x 3 tiles round it. ---
const KR = 21;
const KW = [];
for (let j = 0; j < T; j++) {
  for (let i = 0; i < T; i++) {
    const w = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const d = Math.hypot(i + 0.5 - (dx * T + T / 2), j + 0.5 - (dy * T + T / 2));
        w.push(d >= KR ? 0 : (1 - (d / KR) ** 2) ** 2);
      }
    }
    KW.push(w);
  }
}

// --- Floor materials, a pixel at a time (world pixels, so patterns run on across tiles) ---
function settStart(id, row) {
  return id * 6 + Math.floor(n2(id, row, 507) * 2);
}
// (13 Dec 2026, calmer) Rounded setts, 5 to 7 pixels by 5, each a soft lump of stone lit along its top and shaded
// along its foot, the joints only a step darker than the stone so the street sits back under people and props.
// Tones drift in broad patches (warmer here, cooler there) instead of jumping stone to stone. No weed in the joints
// here: a few clumps grow only at the foot of walls (cobbleWeeds). Puddles are rare and soft-edged: a ring of damp
// stone, then the water with the sky in it.
const mixHex = (a, b, t) => {
  const p = (h, k) => parseInt(h.slice(1 + k * 2, 3 + k * 2), 16);
  return `#${[0, 1, 2].map((k) => Math.round(p(a, k) + (p(b, k) - p(a, k)) * t).toString(16).padStart(2, '0')).join('')}`;
};
const SETT_BASE = ['#8f9398', '#94958f', '#989a9a', '#8c9095', '#979288'];
// Each base: [stone, lit top, shaded foot, joint, rounded corner, damp stone].
const SETT_TONES = SETT_BASE.map((b) => [b, mixHex(b, '#c4c8cc', 0.3), mixHex(b, '#5a5e66', 0.22), mixHex(b, '#4e525a', 0.5), mixHex(b, '#4e525a', 0.3), mixHex(b, '#5f7a8c', 0.35)]);
const PUDDLE_SOFT = ['#7c868d', '#84939d', '#91a3ae', '#a4b6c1'];
// Whitewall's streets are dry (no puddles, no wet sheen round them): set per tile by installMoatTiles from the
// room (`area: 'whitewall'`, or `moatLook: { dry: true }`; `dry: false` brings the wet back). 13 Dec 2026.
let dryStreets = false;
const isDryRoom = (room) => opt(room).dry ?? room?.area === 'whitewall';
// Which sett a pixel is in: its course, the pixel's place in it, and whether it's a joint.
function settAt(X, Y) {
  const row = Math.floor(Y / 5);
  const ly = Y - row * 5;
  const xx = X + Math.floor(n2(row, 0, 508) * 6);
  let id = Math.floor(xx / 6);
  if (xx < settStart(id, row)) id--;
  const lx = xx - settStart(id, row);
  const len = settStart(id + 1, row) - settStart(id, row);
  return { row, ly, id, lx, len, joint: ly === 4 || lx === len - 1 };
}
function cobblePx(X, Y) {
  const p = dryStreets ? 0 : smooth(X * 0.8, Y * 1.4, 22, 504) * 0.92 + smooth(X, Y, 8, 506) * 0.08;
  if (p > 0.903) {
    // The water: darker at its rim, the sky lying in it in a soft patch (polish C, 13 Dec 2026: rarer, smaller,
    // nearer the stone's own grey, and no ruled diagonal glints; they read as pasted ice).
    const k = p > 0.922 ? 3 : p > 0.914 ? 2 : p > 0.907 ? 1 : 0;
    return PUDDLE_SOFT[k === 3 && smooth(X, Y, 3, 505) < 0.45 ? 2 : k];
  }
  const { row, ly, id, lx, len, joint } = settAt(X, Y);
  // A tone per sett, from a slow patch field nudged a little per stone, so neighbours agree.
  const patch = smooth(X, Y, 30, 509) * 0.75 + n2(id, row, 501) * 0.25;
  const tone = SETT_TONES[Math.min(SETT_TONES.length - 1, Math.floor(patch * SETT_TONES.length))];
  const damp = p > 0.884; // the damp ring round a puddle
  if (joint) return damp ? mixHex(tone[3], '#3e5664', 0.3) : tone[3];
  const corner = (lx === 0 || lx === len - 2) && (ly === 0 || ly === 3);
  if (corner) return tone[4];
  let c = tone[0];
  if (ly === 0) c = tone[1];
  else if (ly === 3 || lx === len - 2) c = tone[2];
  if (damp) c = ly === 0 ? mixHex(tone[1], '#9fb6c4', 0.4) : tone[5];
  return c;
}

const FLAG_ROWS = [11, 9, 12, 10, 13, 9];
const FLAG_CYCLE = FLAG_ROWS.reduce((a, b) => a + b, 0);
function flagPx(X, Y) {
  // Big slabs in courses of 9 to 13, each cut into lengths that never line up; now and then a slab split
  // across, a bluer stone, a damp one, a crack.
  const base = Math.floor(Y / FLAG_CYCLE);
  let ry = Y - base * FLAG_CYCLE;
  let k = 0;
  while (ry >= FLAG_ROWS[k]) { ry -= FLAG_ROWS[k]; k++; }
  const row = base * FLAG_ROWS.length + k;
  const rh = FLAG_ROWS[k];
  const len = 12 + Math.floor(n2(row, 0, 511) * 12);
  const off = Math.floor(n2(row, 1, 512) * len);
  const sx = Math.floor((X + off) / len);
  const lx = (X + off) - sx * len;
  const s = n2(sx, row, 513);
  const split = s > 0.78 ? Math.floor(len * (0.35 + n2(sx, row, 517) * 0.3)) : -9;
  if (ry === rh - 1 || lx === len - 1 || lx === split) return FLAG_JOINT;
  if (ry === 0 || lx === 0 || lx === split + 1) return FLAG_HI;
  let c = pick(FLAG, s);
  if (s > 0.6 && s < 0.68) c = '#b9bcb8';
  // (13 Dec 2026, calmer) Fewer specks, the damp patches rarer and softer, a bluer slab whole not blotched,
  // half as many cracks: the floor sits back.
  if (smooth(X, Y, 9, 514) > 0.8) c = '#bab5aa';
  if (n2(X, Y, 515) < 0.004) c = FLAG_JOINT;
  if (s > 0.93) c = '#bcbdb8';
  // (polish E, for Job G) In broad patches across a big paved field, some slabs older: darker and duller, a crack
  // more often, so a square's worth of flags isn't one even sheet (ww_3's street). Whole slabs, never specks.
  const mid = { x: sx * len - off + len / 2, y: Y - ry + rh / 2 };
  const old = smooth(mid.x, mid.y, 44, 519);
  const roll = n2(sx, row, 520);
  const worn = old > 0.6 && roll < 0.2 + (old - 0.6) * 1.6;
  if (worn) c = roll < 0.12 ? '#a9a499' : '#b1aca0';
  if (n2(sx, row, 518) < (worn ? 0.2 : 0.05) && Math.abs(lx - (ry * 0.8 + 3)) < 0.6) c = FLAG_JOINT;
  return c;
}
function grassPx(X, Y) {
  const b = smooth(X, Y, 7, 521);
  let c = b > 0.62 ? GRASS[2] : b < 0.35 ? GRASS[1] : GRASS[0];
  // Combed by the wind: short strokes leaning one way.
  const s = n2(X, Y, 522);
  if (s < 0.09) c = GRASS_DARK;
  else if (s > 0.93) c = GRASS_HI;
  if (n2(X - 1, Y + 1, 522) < 0.09 && s > 0.5) c = GRASS[3];
  // Flowers in loose clusters.
  if (smooth(X, Y, 9, 523) > 0.7 && n2(X, Y, 524) < 0.05) c = pick(FLOWER, n2(X, Y, 525));
  return c;
}
function shinglePx(X, Y) {
  // Pebbles: one in each 4 x 4 cell, set off-centre, round or long, lit on top and shaded under.
  const cx0 = Math.floor(X / 4);
  const cy0 = Math.floor(Y / 4);
  let best = 9;
  let bc = null;
  let by = 0;
  for (let cy = cy0 - 1; cy <= cy0 + 1; cy++) {
    for (let cx = cx0 - 1; cx <= cx0 + 1; cx++) {
      if (n2(cx, cy, 531) < 0.1) continue;
      const px0 = cx * 4 + 0.5 + n2(cx, cy, 536) * 3;
      const py0 = cy * 4 + 0.5 + n2(cx, cy, 537) * 3;
      const rx = 1.3 + n2(cx, cy, 538) * 1.6;
      const ry = 1.0 + n2(cx, cy, 539) * 1.1;
      const d = ((X + 0.5 - px0) / rx) ** 2 + ((Y + 0.5 - py0) / ry) ** 2;
      if (d < 1 && d < best) { best = d; bc = [cx, cy]; by = (Y + 0.5 - py0) / ry; }
    }
  }
  if (!bc) return n2(X, Y, 534) < 0.12 ? '#9c968a' : PEBBLE_SHADE;
  let c = pick(PEBBLE, n2(bc[0], bc[1], 532));
  if (by < -0.45 && best < 0.7) c = PEBBLE[6];
  else if (by > 0.5) c = PEBBLE[4];
  if (n2(X, Y, 535) < 0.003) c = SHELL;
  return c;
}
// (polish E, for Job F) The cellars' silt: a flat, pale, wet grey-brown skin with a soft sheen, not lumpy dark
// heaps (it read as spoil). `cellarSilt` is set per tile draw (installMoatTiles), as `dryStreets` is.
let cellarSilt = false;
const SILT = ['#8f877a', '#978f81', '#888073', '#9e968a'];
function siltPx(X, Y) {
  const b = smooth(X, Y, 9, 551);
  let c = pick(SILT, b * 0.7 + smooth(X, Y, 3, 552) * 0.3);
  const sheen = smooth(X * 0.5, Y * 1.4, 6, 553);
  if (sheen > 0.8) c = '#a9a59c';
  else if (sheen > 0.72) c = '#a1998c';
  if (Math.sin(X * 0.35 + smooth(X, Y, 10, 554) * 5) > 0.95 && n2(X, Y, 555) < 0.5) c = '#7d7669';
  return c;
}
function mudPx(X, Y) {
  if (cellarSilt) return siltPx(X, Y);
  const b = smooth(X, Y, 6, 541);
  let c = b > 0.6 ? MUD[3] : b < 0.35 ? MUD[2] : pick(MUD, smooth(X, Y, 3, 542) * 0.5);
  const sheen = smooth(X * 0.6, Y * 1.6, 5, 543);
  if (sheen > 0.84 && (X + Y) % 2 === 0) c = MUD_SKY;
  else if (sheen > 0.76) c = MUD_SHEEN;
  // Ripple ridges left by the water.
  if (Math.sin(X * 0.45 + smooth(X, Y, 8, 544) * 6) > 0.92 && n2(X, Y, 545) < 0.6) c = MUD_WET;
  if (n2(X, Y, 546) < 0.006) c = MUD_WET; // worm casts
  return c;
}
// (draft, 15 Dec 2026, the castle walls, chapter 7 area 13) Lying snow: soft blue-white drifts, wind ripples, a
// sparkle now and then, a dry grass head poking through. Never specks: broad soft fields.
const SNOW = ['#e9eff5', '#dfe7ef', '#f4f8fb', '#d3dde8'];
function snowPx(X, Y) {
  const b = smooth(X, Y, 11, 581) * 0.7 + smooth(X, Y, 4, 582) * 0.3;
  let c = b > 0.66 ? SNOW[2] : b < 0.3 ? SNOW[3] : b < 0.45 ? SNOW[1] : SNOW[0];
  // Wind ripples: long shallow curves, shaded on their lee side.
  const rip = Math.sin(X * 0.32 + Y * 0.9 + smooth(X, Y, 14, 583) * 7);
  if (rip > 0.95) c = '#d0dae5';
  else if (rip > 0.88) c = SNOW[1];
  const s = n2(X, Y, 584);
  if (s < 0.004) c = '#ffffff';
  else if (s > 0.9985 && smooth(X, Y, 20, 585) > 0.55) c = '#8a8466';
  return c;
}
// The frozen moat (redrawn 15 Dec 2026 so it reads apart from the snow at night): glossy dark-blue ice, deepest where
// it's clear, milky where it froze fast, long pale sheen streaks slanting across it, skate scratches, hairline
// cracks, a star of a glint now and then, sometimes a blossom petal caught in it.
const ICE = ['#3f6a8e', '#4a7698', '#355f84', '#5784a5'];
function frozenIcePx(X, Y) {
  const b = smooth(X, Y, 16, 591) * 0.65 + smooth(X, Y, 5, 592) * 0.35;
  let c = b > 0.64 ? ICE[3] : b < 0.32 ? ICE[2] : b < 0.48 ? ICE[0] : ICE[1];
  // Milky frost blooms (soft, few).
  if (smooth(X, Y, 7, 593) > 0.8 && n2(X, Y, 594) < 0.6) c = '#7096b2';
  // Gloss: long streaks slanting down to the right, in stretches, a soft edge and a bright core.
  const sheen = ((X * 0.45 - Y) % 43 + 43) % 43;
  if (smooth(X * 0.4, Y, 12, 599) > 0.58) {
    if (sheen < 0.8) c = '#b9d6e8';
    else if (sheen < 2.4) c = '#86aac4';
  }
  // Scratches where something slid: short straight strokes, slanting the other way.
  if (Math.abs(((X * 0.6 + Y) % 23 + 23) % 23 - 4) < 0.5 && smooth(X, Y, 9, 595) > 0.72) c = '#7ea3be';
  // Hairline cracks: a slow wandering line.
  if (Math.abs(Math.sin(X * 0.05 + smooth(X, Y, 30, 596) * 9) * 18 - ((Y % 36) - 18)) < 0.45 && smooth(X, Y, 18, 597) > 0.55) c = '#86a9c3';
  const s = n2(X, Y, 598);
  if (s < 0.0016) c = '#f2b4c8';
  else if (s > 0.9991) c = '#ffffff';
  // A glint: a small white cross.
  else if (n2(X - 1, Y, 598) > 0.9991 || n2(X + 1, Y, 598) > 0.9991 || n2(X, Y - 1, 598) > 0.9991 || n2(X, Y + 1, 598) > 0.9991) c = '#d8ecf8';
  return c;
}
const MAT_PX = { cobble: cobblePx, flag: flagPx, grass: grassPx, shingle: shinglePx, mud: mudPx, snowbank: snowPx, frozenice: frozenIcePx };

// The material each pixel of a floor tile shows, weighed from the floors round it.
function floorMats(room, tx, ty, self) {
  const mats = [];
  let same = true;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const m = FLOOR_MAT[atC(room, tx + dx, ty + dy)] ?? self;
      mats.push(m);
      if (m !== self) same = false;
    }
  }
  return { mats, same };
}
function matAt(mats, i, j, X, Y) {
  const w = KW[j * T + i];
  const score = {};
  for (let n = 0; n < 9; n++) if (w[n]) score[mats[n]] = (score[mats[n]] ?? 0) + w[n] * PUSH[mats[n]];
  let best = null;
  let bv = -1;
  let total = 0;
  for (const m in score) total += score[m];
  for (const m in score) {
    const v = score[m] / total + (smooth(X, Y, 9, 550 + m.length * 7) - 0.5) * 0.7 + (smooth(X, Y, 3, 556 + m.length) - 0.5) * 0.22 + (n2(X, Y, 560 + m.length) - 0.5) * 0.06;
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}

function drawFloorMix(ctx, x, y, tx, ty, room, self) {
  const { mats, same } = floorMats(room, tx, ty, self);
  const cells = new Array(T * T);
  if (same) {
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) cells[j * T + i] = MAT_PX[self](x + i, y + j);
    blit(ctx, x, y, cells);
    return;
  }
  // An 18 x 18 grid of materials (a pixel's margin) so edges can be found.
  const M = new Array(18 * 18);
  for (let j = -1; j <= T; j++) {
    for (let i = -1; i <= T; i++) {
      const ci = Math.max(0, Math.min(T - 1, i));
      const cj = Math.max(0, Math.min(T - 1, j));
      M[(j + 1) * 18 + (i + 1)] = matAt(mats, ci, cj, x + i, y + j);
    }
  }
  const m = (i, j) => M[(j + 1) * 18 + (i + 1)];
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const me = m(i, j);
      let c = MAT_PX[me](X, Y);
      const up = m(i, j - 1);
      const dn = m(i, j + 1);
      const lf = m(i - 1, j);
      const rt = m(i + 1, j);
      if (me === 'grass') {
        // A grass edge: a darker fringe, blades poking over the next ground.
        if (dn !== 'grass') c = GRASS_DARK;
        else if (up !== 'grass' || lf !== 'grass' || rt !== 'grass') c = n2(X, Y, 571) < 0.5 ? GRASS[1] : GRASS_DARK;
      } else if (up === 'grass' && n2(X, Y, 572) < 0.45) {
        c = n2(X, Y, 573) < 0.5 ? GRASS[1] : GRASS_DARK; // blades over the edge
      } else if (me !== 'shingle' && (up === 'shingle' || lf === 'shingle' || rt === 'shingle' || dn === 'shingle') && n2(X, Y, 574) < 0.35) {
        c = pick(PEBBLE, n2(X, Y, 575)); // pebbles spilt over
      } else if (me === 'mud' && (up !== 'mud' || lf !== 'mud' || rt !== 'mud' || dn !== 'mud')) {
        c = MUD_WET;
      } else if ((me === 'cobble' || me === 'flag') && up === 'mud') {
        c = n2(X, Y, 576) < 0.5 ? MUD[0] : c; // mud trodden onto the stone
      } else if (me === 'snowbank' && dn !== 'snowbank') {
        c = dn === 'frozenice' ? '#a9bccf' : '#c3cfdc'; // a drift's soft lip, shaded underneath
      } else if (me !== 'snowbank' && (up === 'snowbank' || lf === 'snowbank' || rt === 'snowbank') && n2(X, Y, 577) < 0.4) {
        c = SNOW[n2(X, Y, 578) < 0.5 ? 0 : 1]; // snow blown in over the edge
      } else if (me === 'frozenice' && dn !== 'frozenice' && dn !== 'snowbank') {
        c = '#9fc0d6'; // the ice's rim against a bank
      }
      cells[j * T + i] = c;
    }
  }
  blit(ctx, x, y, cells);
}

// Rime that lies in drifts and lace, not specks (13 Dec 2026): true where a slow field, stretched along the wall,
// rises over the line `1 - amount`; a finer field breaks its edge into lace. `amount` 0 to 1 is roughly how much
// of the run it covers.
function rimeLace(X, Y, amount, salt) {
  const v = smooth(X, Y * 2, 7, salt) * 0.78 + smooth(X, Y, 2, salt + 1) * 0.22;
  return v > 1 - amount * 0.75;
}
// The foot of a wall on the floor in front of it: a soft shadow, damp, rime in the shade; on cobbles, now and then
// a clump of weed in the joints hard against the wall (the only weed the street has).
function wallFoot(ctx, x, y, tx, ty, room) {
  const above = at(room, tx, ty - 1);
  if (!(HOUSE.has(above) || FACE.has(above) || above === 'H' || above === 'f' || above === 'F' || above === 'O')) return;
  const cob = at(room, tx, ty) === 'X';
  for (let i = 0; i < T; i++) {
    const X = x + i;
    px(ctx, 'rgba(40,52,72,0.28)', X, y, 1, 1);
    px(ctx, 'rgba(40,52,72,0.16)', X, y + 1, 1, 1);
    px(ctx, 'rgba(40,52,72,0.08)', X, y + 2, 1, 1);
    if (cob) {
      // A clump of weed: a slow field picks a few spots along the wall; inside one the joints go green,
      // thickest at the wall and thinning out over three or four rows.
      const w = smooth(X, y, 9, 586);
      if (w > 0.7) {
        for (let j = 0; j < 6; j++) {
          if (!settAt(X, y + j).joint) continue;
          if (w - j * 0.035 < 0.7 + n2(X, y + j, 587) * 0.06) continue;
          px(ctx, WEED[j < 2 ? 2 : 3 - (n2(X, y + j, 588) < 0.5 ? 1 : 0)], X, y + j);
        }
      }
    }
    if (FACE.has(above)) {
      const r = rimeOf(room);
      if (rimeLace(X, y, r * 1.1, 583)) px(ctx, RIME[1], X, y);
      if (rimeLace(X, y, r * 0.7, 583)) px(ctx, smooth(X, y, 3, 584) > 0.5 ? RIME[0] : RIME[2], X, y + 1);
    }
  }
}

// A hard floor's lip where water (or the drained bed) lies next to it: a coping edge, worn at the corners.
function copingLips(ctx, x, y, tx, ty, room) {
  const wetBelow = (c) => WATERS.has(c) || lowAt(room, c);
  const r = rimeOf(room);
  if (wetBelow(at(room, tx, ty + 1))) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const worn = smooth(X, y, 4, 591) > 0.78;
      px(ctx, GRANITE_HI, X, y + T - 3, 1, 1);
      px(ctx, pick(GRANITE, n2(X, y, 592)), X, y + T - 2, 1, 1);
      px(ctx, GRANITE_LO, X, y + T - 1, 1, 1);
      if (worn) px(ctx, GRANITE_LO, X, y + T - 3, 1, 1);
      if ((X % 9) === 0) px(ctx, MORTAR, X, y + T - 3, 1, 3);
      if (rimeLace(X, y, r * 0.6, 593)) px(ctx, smooth(X, y, 3, 594) > 0.5 ? RIME[0] : RIME[1], X, y + T - 3);
    }
  }
  if (wetBelow(at(room, tx, ty - 1))) {
    // The far lip (the quay's edge seen from above, water beyond it).
    for (let i = 0; i < T; i++) {
      const X = x + i;
      px(ctx, GRANITE_LO, X, y, 1, 1);
      px(ctx, pick(GRANITE, n2(X, y, 595)), X, y + 1, 1, 1);
      if ((X % 9) === 4) px(ctx, MORTAR, X, y, 1, 2);
    }
  }
  for (const side of [-1, 1]) {
    if (!wetBelow(at(room, tx + side, ty))) continue;
    const ex = side < 0 ? x : x + T - 2;
    for (let j = 0; j < T; j++) {
      const Y = y + j;
      px(ctx, side < 0 ? GRANITE_LO : GRANITE_HI, ex, Y, 1, 1);
      px(ctx, pick(GRANITE, n2(ex, Y, 596)), ex + (side < 0 ? 1 : 1), Y, 1, 1);
      if (side > 0) px(ctx, GRANITE_LO, x + T - 1, Y, 1, 1);
      if ((Y % 9) === 2) px(ctx, MORTAR, ex, Y, 2, 1);
    }
  }
}

function drawFloorTile(self) {
  return (ctx, x, y, tx, ty, room) => {
    drawFloorMix(ctx, x, y, tx, ty, room, FLOOR_MAT[self] ?? self);
    if (self === '.' || self === 'X' || self === 'D' || self === 's' || siltAt(room, self)) copingLips(ctx, x, y, tx, ty, room);
    else if (SOFT[self]) softShore(ctx, x, y, tx, ty, room);
    wallFoot(ctx, x, y, tx, ty, room);
  };
}

// --- Water ---
// The shore field: each pixel weighed against the 5 x 5 tiles round it (a soft round kernel 30 pixels out), so
// a shore laid out in steps of tiles reads as a curve. `soft` counts only soft ground (grass, shingle, mud) as
// land, for the water's side; `land` counts all ground, for the soft ground's side.
const SR = 30;
const SW = [];
for (let j = 0; j < T; j++) {
  for (let i = 0; i < T; i++) {
    const w = [];
    let sum = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(i + 0.5 - (dx * T + T / 2), j + 0.5 - (dy * T + T / 2));
        const v = d >= SR ? 0 : (1 - (d / SR) ** 2) ** 2;
        w.push(v);
        sum += v;
      }
    }
    SW.push(w.map((v) => v / sum));
  }
}
const SOFT_LAND = { ',': 1, ';': 1, '%': 1, u: 1 };
const isWaterLetter = (c) => WATERS.has(c) || c === 'O' || c === '=' || c === 'g';
function shoreFields(room, tx, ty) {
  const soft = [];
  const land = [];
  let anySoft = false;
  let anyWater = false;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const c = atC(room, tx + dx, ty + dy);
      const wet = isWaterLetter(c);
      if (wet) anyWater = true;
      const sv = siltAt(room, c) ? 0 : SOFT_LAND[c] ?? 0;
      if (sv) anySoft = true;
      soft.push(sv);
      land.push(wet ? 0 : 1);
    }
  }
  if (!anySoft || !anyWater) return null;
  const f = (vals) => (i, j) => {
    const w = SW[j * T + i];
    let v = 0;
    for (let n = 0; n < 25; n++) v += vals[n] * w[n];
    return v;
  };
  return { soft: f(soft), land: f(land) };
}
const shoreWobble = (X, Y) => (smooth(X, Y, 9, 641) - 0.5) * 0.2 + (smooth(X, Y, 3, 642) - 0.5) * 0.06;
function nearestSoft(room, tx, ty) {
  for (let r = 1; r <= 2; r++) {
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const c = at(room, tx + dx * r, ty + dy * r);
      if (SOFT[c]) return c;
    }
  }
  return ';';
}
// What the ground looks like where it runs down into the water: wet, darker, weed and shells along the line.
function wetGround(land, X, Y, u) {
  const mat = land === 'grass' ? (u < 0.5 ? 'mud' : 'grass') : land;
  let c = MAT_PX[mat](X, Y);
  if (u < 0.35) {
    c = mat === 'shingle' ? (c === PEBBLE[6] ? '#c4c6c2' : c === PEBBLE_SHADE ? '#5a5f60' : pick(['#8a8c88', '#9a9a94', '#7a7d7c'], n2(X, Y, 643))) : MUD_WET;
    if (u < 0.15 && n2(X, Y, 644) < 0.35) c = WRACK[n2(X, Y, 645) < 0.5 ? 0 : 1];
    if (n2(X, Y, 646) < 0.02) c = SHELL;
  }
  return c;
}

function flowDir(room) {
  const d = opt(room).flow ?? 'down';
  return d === 'up' || d === 'down' ? 'v' : 'h';
}
// The open water a pixel at a time. `shallow` 0 deep to 1 right at a soft shore.
function waterPx(room, pal, ch, X, Y, shallow) {
  const vert = flowDir(room) === 'v';
  let c = pal.mid[smooth(X, Y, 10, 601) < 0.55 ? 0 : 1];
  if (smooth(X, Y, 16, 602) > 0.7) c = pal.deep;
  if (ch === 'E') {
    // The sea: long swell lines, whitecaps breaking along some of them.
    const sw = Math.sin(Y * 0.55 + smooth(X, Y, 18, 603) * 5 + X * 0.04);
    if (sw > 0.88) c = pal.streak;
    if (sw > 0.96 && smooth(X, Y, 7, 604) > 0.62) c = FOAM[n2(X, Y, 605) < 0.5 ? 0 : 1];
    if (sw < -0.9) c = pal.deep;
  } else if (ch === '$') {
    // Running water: long faint streaks the way it goes, the odd fleck of foam.
    const along = vert ? Y : X;
    const cross = vert ? X : Y;
    const st = smooth(along * 0.16, cross * 1.3, 4, 606) * 0.8 + smooth(along * 0.6, cross, 3, 608) * 0.2;
    if (st > 0.7) c = pal.mid[1];
    if (st > 0.79 && (along + cross) % 2 === 0) c = pal.streak;
    if (st > 0.85) c = pal.streak;
    if (st > 0.88 && n2(X, Y, 607) < 0.2) c = pal.sky;
  } else {
    // Still: the sky lying in it in long soft bands, little ripples catching the light.
    const band = smooth(X * 0.22, Y, 12, 609) * 0.7 + smooth(X * 0.5, Y * 1.5, 5, 610) * 0.3;
    if (band > 0.7) c = pal.mid[1];
    if (band > 0.76 && (Y % 2 === 0)) c = pal.light[1];
    const rip = smooth(X * 0.35, Y * 2.2, 5, 611);
    if (rip > 0.84 && Y % 3 === 0) c = pal.streak;
  }
  if (shallow > 0) {
    if (shallow > 0.72) c = pal.light[1];
    else if (shallow > 0.45) c = (X + Y) % 2 ? pal.light[0] : pal.light[1];
    else if (shallow > 0.22) c = c === pal.deep ? pal.mid[0] : pal.light[0];
  }
  if (n2(X, Y, 612) < 0.003) c = pal.glint;
  return c;
}

// A quay's face between hard ground above and the water (or mud) below: dressed stone, then the weed line.
function quayFace(room, X, j, faceH, low) {
  const k = faceH - 1 - j; // pixels up from the waterline
  const course = Math.floor((j + 1) / 4);
  const off = course % 2 ? 5 : 0;
  const joint = ((X + off) % 10) === 0 || ((j + 1) % 4) === 0;
  let c = pick(WET_STONE, n2(Math.floor((X + off) / 10), course, 621));
  if (j === 0) c = '#8c9192';
  if (joint) c = '#4f5456';
  // Weed and slime in the lowest pixels (a taller band when the water's gone down).
  const weedTop = low ? 3 + Math.floor(smooth(X, 0, 4, 622) * 3) : 1 + Math.floor(smooth(X, 0, 3, 623) * 2);
  if (k < weedTop) {
    c = k === 0 ? WEED[0] : WEED[1 + Math.floor(smooth(X, j, 2, 624) * 2)];
    if (low && k === weedTop - 1 && n2(X, j, 625) < 0.45) c = SLIME;
    if (low && k < weedTop - 1 && n2(X, j, 626) < 0.1) c = BARNACLE[0];
  } else if (j < 3 && rimeLace(X, j * 3, rimeOf(room) * (0.45 - j * 0.1), 627)) {
    c = RIME[1];
  }
  return c;
}

// The face of a footbridge, seen on the water just south of its deck: a straight
// band of stone (no arch: the canal bridges are flat, 13 Dec 2026), then its
// shadow lying flat on the water.
function bridgeArch(room, tx, ty, i, j, X) {
  if (at(room, tx, ty - 1) !== 'g') return null;
  if (j >= 9) return null;
  if (j === 0) return GRANITE_LO;
  if (j <= 4) {
    if (j === 4) return GRANITE_LO;
    if (X % 7 === 0 && j > 1) return GRANITE_LO;
    // A little weed along the waterline.
    if (j === 3 && n2(X, j, 634) < 0.25) return pick(WEED, n2(X, j, 632));
    return pick(GRANITE, n2(Math.floor(X / 7), 0, 633));
  }
  return j <= 6 ? '#1e3442' : '#2a3a44';
}

// Land that makes a hard edge for the water beside it (a quay wall, a house, the sea wall): not the jetty
// or a rock standing in it, nor the bridge.
const WATER_HARD = new Set(['.', 'X', 's', 'f', 'D', '5', '6', '8', 'W', 'V', 'H', '#', 'b', 'B', 'F', 'c']);
// (13 Dec 2026) The cellars' mud and grit are silt lying on the walk, so the quay's edge runs on under them unbroken.
const CELLAR_SILT = new Set(['%', ';']);
const siltAt = (room, c) => room?.area === 'moatcellars' && CELLAR_SILT.has(c);
const hardAt = (room, c) => WATER_HARD.has(c) || siltAt(room, c);

// (moat polish 12 Dec 2026) A crumbled cellar quay's fringe in the water beside it: how far the fallen stones reach
// out from each hard side wanders along the edge (0 to 9 pixels, sometimes none), stones lit on top, wet and weedy
// at the waterline, dark water in the gaps between them. null where it's open water.
function cellarRubble(X, Y, i, j, faceH, up, left, right, down) {
  const reach = (along, salt) => Math.floor(smooth(along, salt, 7, 941 + salt) * 13) - 3;
  let d = null;
  let depth = 0;
  const tries = [];
  if (left) tries.push([i, reach(Y, 1)]);
  if (right) tries.push([T - 1 - i, reach(Y, 2)]);
  if (down) tries.push([T - 1 - j, reach(X, 3)]);
  if (up) tries.push([j - faceH, reach(X, 4) - 1]);
  for (const [dist, r] of tries) if (dist >= 0 && dist < r && (d === null || dist - r < d - depth)) { d = dist; depth = r; }
  if (d === null) return null;
  const lump = smooth(X, Y, 2.2, 947);
  if (lump < 0.34) return d >= depth - 2 ? null : '#1c2a28';          // a gap between stones: dark water
  const edge = d >= depth - 1;
  if (edge) return n2(X, Y, 948) < 0.5 ? WEED[0] : WET_STONE[2];      // the waterline round each stone
  if (lump > 0.66) return n2(X, Y, 949) < 0.6 ? GRANITE[2] : GRANITE_LO;   // the dry tops, lit
  return n2(X, Y, 950) < 0.5 ? GRANITE_LO : WET_STONE[3];
}

function drawWater(ch) {
  return (ctx, x, y, tx, ty, room) => {
    const pal = waterPal(room, ch);
    const above = at(room, tx, ty - 1);
    const hardAbove = hardAt(room, above);
    const faceH = ch === 'E' || !hardAbove ? 0 : (FACE.has(above) || above === 'H' ? 2 : 5);
    const shore = shoreFields(room, tx, ty);
    const leftHard = hardAt(room, at(room, tx - 1, ty));
    const rightHard = hardAt(room, at(room, tx + 1, ty));
    const belowHard = hardAt(room, at(room, tx, ty + 1));
    const jettyLeft = at(room, tx - 1, ty) === '=';
    const jettyAbove = above === '=';
    const cellar = room.area === 'moatcellars';
    // (polish C, 13 Dec 2026) `moatLook.drains`: a lock's drains (the tiles its tide.low keeps as water) show
    // through the water when the lock is full, a dark cut channel with a pale stone lip, so you can see where a
    // floating crate would come down into one. Only while the water's over the bed round them.
    const drain = (dx, dy) => Boolean(opt(room).drains) && room.tide?.cfg?.low?.[ty + dy]?.[tx + dx] === '~';
    const drainHere = ch === '~' && drain(0, 0)
      && ![[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => LOWS.has(at(room, tx + dx, ty + dy)));
    const dOpen = drainHere ? { l: !drain(-1, 0), r: !drain(1, 0), u: !drain(0, -1), d: !drain(0, 1) } : null;
    // At low water the same drain is a cut channel in the mud: dressed stone lips, dark water running in it (not a
    // soft puddle shore), so it reads as the drain the depth board warns about.
    const dLow = ch === '~' && drain(0, 0) && !drainHere
      ? { l: !drain(-1, 0), r: !drain(1, 0), u: !drain(0, -1), d: !drain(0, 1) } : null;
    if (dLow) {
      const cellsLow = new Array(T * T);
      const vert = dLow.l && dLow.r;
      for (let j = 0; j < T; j++) {
        for (let i = 0; i < T; i++) {
          const X = x + i;
          const Y = y + j;
          let dd = 99;
          let side = '';
          if (dLow.l && i < dd) { dd = i; side = 'l'; }
          if (dLow.r && T - 1 - i < dd) { dd = T - 1 - i; side = 'r'; }
          if (dLow.u && j < dd) { dd = j; side = 'u'; }
          if (dLow.d && T - 1 - j < dd) { dd = T - 1 - j; side = 'd'; }
          let c;
          if (dd < 2) {
            // The lip: wet dressed stone in blocks, lit on the far (north and west) sides' tops.
            const along = side === 'l' || side === 'r' ? Y : X;
            c = pick(WET_STONE, n2(Math.floor(along / 6), side.charCodeAt(0), 671));
            if (along % 6 === 0) c = '#4f5456';
            else if (dd === 0 && (side === 'u' || side === 'l')) c = '#9a9f9f';
            if (dd === 1 && rimeLace(X, Y * 2, rimeOf(room) * 0.6, 672)) c = RIME[1];
          } else if (dd < 3) {
            c = '#1d2c33'; // the lip's shadow on the water
          } else {
            // Dark water, running along the drain, the odd streak of sky.
            const a = vert ? Y : X;
            const b = vert ? X : Y;
            c = smooth(a * 0.3, b, 3, 673) > 0.62 ? pal.mid[0] : pal.deep;
            if (smooth(a * 0.15, b * 1.4, 4, 674) > 0.8) c = pal.streak;
            if (n2(X, Y, 675) < 0.01) c = pal.glint;
          }
          cellsLow[j * T + i] = c;
        }
      }
      blit(ctx, x, y, cellsLow);
      return;
    }
    // (polish C, 13 Dec 2026) Sea beside canal or moat water (E next to ~ or $): the two waters mingle over a few
    // pixels each side instead of meeting in a ruled seam.
    const mingle = [[-1, 0, 'l'], [1, 0, 'r'], [0, -1, 'u'], [0, 1, 'd']]
      .map(([dx, dy, k]) => [k, at(room, tx + dx, ty + dy)])
      .filter(([, c]) => WATERS.has(c) && (c === 'E') !== (ch === 'E'));
    const cells = new Array(T * T);
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const Y = y + j;
        const arch = bridgeArch(room, tx, ty, i, j, X);
        if (arch !== null && arch !== undefined) { cells[j * T + i] = arch; continue; }
        if (j < faceH) { cells[j * T + i] = quayFace(room, X, j, faceH, false); continue; }
        let shallow = 0;
        if (shore) {
          const s = shore.soft(i, j) + shoreWobble(X, Y);
          if (s > 0.5) { cells[j * T + i] = wetGround(SOFT[nearestSoft(room, tx, ty)] ?? 'shingle', X, Y, (s - 0.5) / 0.12); continue; }
          if (s > 0.455) { cells[j * T + i] = FOAM[(X + Math.floor(Y / 2)) % 3 === 0 ? 1 : 0]; continue; }
          if (s > 0.43 && n2(X, Y, 648) < 0.5) { cells[j * T + i] = FOAM[2]; continue; }
          shallow = clamp01((s - 0.22) / 0.23);
        }
        let c = waterPx(room, pal, ch, X, Y, shallow);
        for (const [k, other] of mingle) {
          const d = k === 'l' ? i : k === 'r' ? T - 1 - i : k === 'u' ? j : T - 1 - j;
          const w = 0.5 * (1 - d / 8) + (smooth(X, Y, 4, 680) - 0.5) * 0.5;
          if (d < 8 && n2(X, Y, 681) < w) { c = waterPx(room, waterPal(room, other), other, X, Y, 0); break; }
        }
        if (dOpen) {
          // The drain under the water: its sides a wobbling pale lip, its bed a band darker than the lock round it.
          const wob = smooth(X, Y, 5, 661) * 1.6;
          let dd = 99;
          if (dOpen.l) dd = Math.min(dd, i - wob);
          if (dOpen.r) dd = Math.min(dd, T - 1 - i - wob);
          if (dOpen.u) dd = Math.min(dd, j - wob);
          if (dOpen.d) dd = Math.min(dd, T - 1 - j - wob);
          if (dd < 1.2) c = (n2(X, Y, 664) < 0.7) ? pal.light[1] : pal.light[0];
          else if (dd < 2.4) c = mixHex(pal.deep, '#0e2a3c', 0.7);
          else c = (n2(X, Y, 662) < 0.05) ? pal.mid[0] : mixHex(pal.deep, '#0e2a3c', 0.5);
          if (dd >= 2.4 && smooth(X * 0.4, Y * 0.4, 3, 663) > 0.8) c = mixHex(pal.deep, '#0e2a3c', 0.3);
        }
        // (moat polish 12 Dec 2026) The cellars' quays have crumbled: a ragged fringe of tumbled, half-sunk stones
        // along each hard edge, deeper in some places than others, so the pools aren't ruled boxes.
        if (cellar && ch !== '$') {
          const rub = cellarRubble(X, Y, i, j, faceH, hardAbove, leftHard, rightHard, belowHard);
          if (rub) { cells[j * T + i] = rub; continue; }
        }
        // The walls' shadows on the water, a pale line where the near quay meets it.
        if ((leftHard && i < 2) || (rightHard && i > T - 3)) c = pal.face;
        if (hardAbove && j - faceH < 2 && ch !== 'E') c = pal.face;
        if (belowHard && j === T - 1) c = pal.light[1];
        // Under and beside the jetty: its shadow, its posts.
        if (jettyLeft && i < 4) c = i < 2 ? pal.face : pal.deep;
        if (jettyAbove) {
          if (j < 3) c = pal.face;
          if ((i === 2 || i === 12) && j < 6) c = j < 4 ? '#3a2e26' : '#2a3a40';
        }
        // Surf where the sea meets the wall's foot.
        if (ch === 'E' && (FACE.has(above) || above === '#' || above === 'f')) {
          if (j < 2 + Math.floor(smooth(X, Y, 4, 646) * 3)) c = FOAM[n2(X, Y, 647) < 0.6 ? 0 : 1];
        }
        // (polish C, 13 Dec 2026) The sea against a wall or stair beside it: a lapping line of foam that comes and
        // goes along the stone, a band of the wall's shadow out from it, not a ruled edge.
        if (ch === 'E' && (leftHard || rightHard)) {
          const dEdge = leftHard && rightHard ? Math.min(i, T - 1 - i) : leftHard ? i : T - 1 - i;
          const lap = 1 + smooth(X, Y, 5, 676) * 3.2;
          if (dEdge < lap) c = FOAM[n2(X, Y, 677) < 0.55 ? 0 : smooth(X, Y, 2, 678) > 0.5 ? 1 : 2];
          else if (dEdge < lap + 1.5 && n2(X, Y, 679) < 0.5) c = FOAM[2];
          else if (dEdge < lap + 5) c = c === pal.glint ? c : mixHex(c, pal.deep, 0.45);
        }
        cells[j * T + i] = c;
      }
    }
    blit(ctx, x, y, cells);
  };
}
// Soft ground running down into water: the far side of the same shore field, so both sides agree.
function softShore(ctx, x, y, tx, ty, room) {
  const shore = shoreFields(room, tx, ty);
  if (!shore) return;
  const ch = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, 1], [1, -1], [-1, 1], [0, -2], [0, 2], [-2, 0], [2, 0]]
    .map(([dx, dy]) => atC(room, tx + dx, ty + dy)).find((c) => WATERS.has(c)) ?? '~';
  const pal = waterPal(room, ch);
  const land = SOFT[at(room, tx, ty)] ?? 'shingle';
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const l = shore.land(i, j) + shoreWobble(X, Y);
      if (l < 0.43) px(ctx, waterPx(room, pal, ch, X, Y, clamp01((l - 0.22) / 0.23)), X, Y);
      else if (l < 0.5) px(ctx, l < 0.455 && n2(X, Y, 648) < 0.5 ? FOAM[2] : FOAM[(X + Math.floor(Y / 2)) % 3 === 0 ? 1 : 0], X, Y);
      else if (l < 0.62) px(ctx, wetGround(land, X, Y, (l - 0.5) / 0.12), X, Y);
    }
  }
}

// The drained bed (`%`) and the skin of water left on it (`u`): under a quay, its tall wet face.
function drawLow(ch) {
  return (ctx, x, y, tx, ty, room) => {
    const above = at(room, tx, ty - 1);
    const hardAbove = HARD_EDGE.has(above) && !LOWS.has(above);
    const faceH = hardAbove && lowAt(room, ch) ? 11 : 0;
    const pal = waterPal(room, '~');
    if (ch === '%') {
      drawFloorMix(ctx, x, y, tx, ty, room, 'mud');
      // (13 Dec 2026) Where the bed meets open water (the lock's channel at low water), the mud's side of the
      // same shore curve the water draws, so the mud ends in a rounded bank, not a square. In the cellars the
      // mud lies on the walk instead, so the quay's lip runs on along its edge.
      if (room.area === 'moatcellars') {
        // Floor, not a sunk bed: no face or side shadows; just the lip along any water and a wall's foot.
        copingLips(ctx, x, y, tx, ty, room);
        wallFoot(ctx, x, y, tx, ty, room);
        return;
      }
      // (polish C) Beside a lock's cut drain (`moatLook.drains`) the mud runs straight to the drain's stone lip.
      const nearDrain = opt(room).drains && [[-1, 0], [1, 0], [0, -1], [0, 1]]
        .some(([dx, dy]) => room.tide?.cfg?.low?.[ty + dy]?.[tx + dx] === '~');
      if (!nearDrain) softShore(ctx, x, y, tx, ty, room);
    }
    const cells = new Array(T * T);
    const leftHard = HARD_EDGE.has(at(room, tx - 1, ty));
    const rightHard = HARD_EDGE.has(at(room, tx + 1, ty));
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const Y = y + j;
        let c = null;
        if (j < faceH) c = quayFace(room, X, j, faceH, true, pal);
        else if (ch === 'u') {
          // Shallow water over mud: the mud shows through, ripples, the sky in patches.
          const m = smooth(X, Y, 5, 651);
          c = m > 0.62 ? '#6f7e78' : m > 0.4 ? '#5f8a92' : pal.light[0];
          const sky = smooth(X * 0.5, Y * 1.3, 8, 652);
          if (sky > 0.72) c = pal.sky;
          if (Math.sin(Y * 1.1 + smooth(X, Y, 6, 653) * 5) > 0.93) c = pal.streak;
          // Its edge against the mud: a wet dark line.
          const neigh = [at(room, tx, ty - 1), at(room, tx - 1, ty), at(room, tx + 1, ty), at(room, tx, ty + 1)];
          // (13 Dec 2026) Not a ruled line: the mud comes out into the shallows in soft tongues.
          let d = 99;
          if (neigh[1] === '%') d = Math.min(d, i);
          if (neigh[2] === '%') d = Math.min(d, T - 1 - i);
          if (neigh[0] === '%') d = Math.min(d, j);
          if (neigh[3] === '%') d = Math.min(d, T - 1 - j);
          const reach = 1 + smooth(X, Y, 6, 654) * 6;
          if (d < reach - 1.2) c = mudPx(X, Y);
          else if (d < reach) c = MUD_WET;
        } else if (j < faceH + 2 && hardAbove) {
          c = MUD_WET; // the wet line along the face's foot
        }
        // The shadow of the side walls on the bed.
        if (c === null && ((leftHard && i < 2) || (rightHard && i > T - 3))) c = 'rgba(30,40,50,0.35)';
        if (c) cells[j * T + i] = c;
      }
    }
    blit(ctx, x, y, cells);
  };
}

// --- Walls ---
// Which house a wall tile belongs to (the run's left end), so a house keeps one tint and one shutter colour.
// (draft, 13 Dec 2026) By the whole block of wall the tile is part of (its top-left tile), not the row's left end:
// a tall wall whose rows start at different places was striped in three tints, one band per row.
const HOUSE_BLOCKS = new WeakMap();
function houseKey(room, tx, ty) {
  const rows = room?.tiles;
  if (!rows) return { a: tx, b: ty, roll: hash(tx, ty, 701) };
  let blocks = HOUSE_BLOCKS.get(room);
  if (!blocks || blocks.rows !== rows) {
    // Flood each block of wall once a room, marking every tile with the block's top-left tile.
    const w = rows[0].length;
    const h = rows.length;
    const id = new Int32Array(w * h).fill(-1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (id[y * w + x] >= 0 || !HOUSE.has(rows[y][x])) continue;
      const seed = y * w + x; // scanning in order, the first tile met is the block's top-left
      const stack = [seed];
      id[seed] = seed;
      while (stack.length) {
        const k = stack.pop();
        const kx = k % w;
        const ky = (k - kx) / w;
        for (const [nx, ny] of [[kx - 1, ky], [kx + 1, ky], [kx, ky - 1], [kx, ky + 1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = ny * w + nx;
          if (id[n] < 0 && HOUSE.has(rows[ny][nx])) { id[n] = seed; stack.push(n); }
        }
      }
    }
    blocks = { rows, id, w };
    HOUSE_BLOCKS.set(room, blocks);
  }
  const k = blocks.id[ty * blocks.w + tx];
  if (k < 0) return { a: tx, b: ty, roll: hash(tx, ty, 701) };
  const a = k % blocks.w;
  const b = (k - a) / blocks.w;
  return { a, b, roll: hash(a, b, 701) };
}
function houseLook(room, tx, ty) {
  const k = houseKey(room, tx, ty);
  const tint = LIME[Math.floor(k.roll * 3) % 3];
  const paint = [BLUE, BLUE, TEAL, NAVY, BLUE][Math.floor(hash(k.a, k.b, 702) * 5) % 5];
  return { ...k, tint, paint };
}
function limewashPx(room, look, X, Y, tx, ty, j) {
  const tint = look.tint;
  let c = tint[smooth(X, Y, 6, 711) < 0.33 ? 1 : smooth(X, Y, 6, 711) > 0.7 ? 0 : 0];
  // Rough lime: soft patches of the next shade, a fleck or two.
  if (smooth(X, Y, 3, 712) > 0.72) c = tint[2];
  if (n2(X, Y, 713) < 0.03) c = tint[1];
  // Plaster flaked off to the stone, here and there.
  const fl = smooth(X, Y, 4, 714);
  if (fl > 0.86 && hash(tx, ty, 715) < 0.4) c = (Y % 3 === 0) ? FLAKE[0] : FLAKE[1];
  // Damp rising at the foot, a stain down from the sill.
  return c;
}
// (polish C, 13 Dec 2026) A cottage's walls stand a few pixels in from the ends of its roof, so the eaves
// overhang them: at an end of a wall run that has open ground beside it, the wall tile shows that ground in its
// outer pixels (in the roof's shadow) and the wall's corner is dressed with stone quoins. moatDepth.js asks the
// same question so its corner shading follows the real corner.
const HOUSE_INSET = 3;
const INSET_GROUND = new Set(['X', '.', ',', ';', 's']);
export function houseInset(room, tx, ty) {
  const ch = at(room, tx, ty);
  if (ch !== '5' && ch !== '6' && ch !== '8') return { l: 0, r: 0 };
  const w = room?.width ?? room?.tiles?.[0]?.length ?? 1e9;
  const l = tx > 0 && INSET_GROUND.has(at(room, tx - 1, ty)) ? HOUSE_INSET : 0;
  const r = tx < w - 1 && INSET_GROUND.has(at(room, tx + 1, ty)) ? HOUSE_INSET : 0;
  return { l, r };
}
function eaveShadow(ctx, x, y, tx, ty, room, l = 0, r = 0) {
  // Under a roof's eaves: a shadow band, deeper right under the gutter.
  if (!ROOF.has(at(room, tx, ty - 1))) return;
  const w = T - l - r;
  px(ctx, 'rgba(44,56,86,0.42)', x + l, y, w, 2);
  px(ctx, 'rgba(44,56,86,0.22)', x + l, y + 2, w, 2);
  for (let i = l; i < T - r; i++) if (n2(x + i, y, 721) < 0.4) px(ctx, 'rgba(44,56,86,0.14)', x + i, y + 4);
}
function plinth(ctx, x, y, tx, ty, room, l = 0, r = 0) {
  // The bottom row of a house (nothing of the house below it): a dressed stone plinth, a pixel proud of the wall
  // at a corner, damp above it.
  if (HOUSE.has(at(room, tx, ty + 1))) return;
  const i0 = l ? l - 1 : 0;
  const i1 = r ? T - r + 1 : T;
  for (let i = i0; i < i1; i++) {
    const X = x + i;
    const top = y + T - 4 + (n2(X >> 2, ty, 731) < 0.3 ? -1 : 0);
    if (i >= l && i < T - r) {
      px(ctx, LIME_DAMP, X, top - 2, 1, 2);
      if (n2(X, y, 732) < 0.4) px(ctx, LIME_STAIN, X, top - 3);
    }
    px(ctx, pick(PLINTH, n2(X >> 3, ty, 733)), X, top, 1, y + T - top);
    px(ctx, PLINTH_HI, X, top, 1, 1);
    if ((X & 7) === 0 || (l && i === i0) || (r && i === i1 - 1)) px(ctx, '#5c616b', X, top + 1, 1, y + T - top - 1);
  }
}
function houseEnds(ctx, x, y, tx, ty, room, l = 0, r = 0) {
  // The house's corners: a soft shade down its west edge, a crisp light edge on the east.
  if (!HOUSE.has(at(room, tx - 1, ty))) { px(ctx, 'rgba(60,70,100,0.22)', x + l, y, 2, T); px(ctx, '#9aa0ae', x + l, y, 1, T); }
  if (!HOUSE.has(at(room, tx + 1, ty))) { px(ctx, '#8e94a4', x + T - 1 - r, y, 1, T); px(ctx, 'rgba(60,70,100,0.3)', x + T - 3 - r, y, 2, T); }
}
// Stone quoins up an exposed corner: long and short dressed blocks in turn, lit on the west corner, in shade on
// the east, a mortar line under each. Only on plain wall (a window or door at a corner keeps its frame).
function quoins(ctx, x, y, tx, ty, room, l, r) {
  if (at(room, tx, ty) !== '5') return;
  const bottom = !HOUSE.has(at(room, tx, ty + 1));
  const jEnd = bottom ? T - 4 : T;
  for (const side of [l ? 'l' : null, r ? 'r' : null]) {
    if (!side) continue;
    for (let j = 0; j < jEnd; j++) {
      const Y = y + j;
      const course = Math.floor(Y / 5);
      const inCourse = Y - course * 5;
      const long = course % 2 === 0;
      const w = long ? 5 : 3;
      const edge = side === 'l' ? x + l : x + T - r - w;
      const lit = side === 'l';
      const base = lit ? pick(GRANITE, n2(course, tx, 781) * 0.6 + 0.4) : pick(GRANITE, n2(course, tx, 781) * 0.5);
      for (let k = 0; k < w; k++) {
        const X = edge + k;
        let c = base;
        if (inCourse === 4) c = '#8a8a86';                                   // the mortar line under the block
        else if (inCourse === 0) c = lit ? GRANITE_HI : '#c4c2ba';           // the block's lit top
        else if (lit ? k === w - 1 : k === 0) c = lit ? '#a09e96' : '#9c9a93';  // the block's inner edge
        if (!lit && inCourse !== 4) c = mixHex(c, '#6e7486', 0.22);           // the east corner turned from the light
        if (n2(X, Y, 782) < 0.06 && inCourse > 0 && inCourse < 4) c = GRANITE_LO;
        px(ctx, c, X, Y);
      }
    }
  }
}
function drawLimeWall(ctx, x, y, tx, ty, room) {
  const look = houseLook(room, tx, ty);
  const { l, r } = houseInset(room, tx, ty);
  // Ground showing beside the wall under the overhanging eaves.
  if (l || r) {
    const side = at(room, tx + (l ? -1 : 1), ty);
    drawFloorMix(ctx, x, y, tx, ty, room, FLOOR_MAT[side] ?? 'flag');
    if (l && r) {
      // Both ends open (a one-tile house): the far side's ground too.
      const other = at(room, tx + 1, ty);
      if (other !== side) drawFloorMix(ctx, x, y, tx, ty, room, FLOOR_MAT[other] ?? 'flag');
    }
    // The eaves' shadow on that ground, deepest by the wall and under the roof.
    const roofed = ROOF.has(at(room, tx, ty - 1));
    for (const [i0, i1] of [[0, l], [T - r, T]]) {
      for (let i = i0; i < i1; i++) {
        const byWall = i0 === 0 ? (i - i0) / Math.max(1, l) : 1 - (i - i0) / Math.max(1, r);
        for (let j = 0; j < T; j++) {
          const a = 0.18 + 0.16 * byWall + (roofed ? 0.22 * Math.max(0, 1 - j / 8) : 0);
          px(ctx, `rgba(38,48,70,${a.toFixed(3)})`, x + i, y + j);
        }
      }
    }
  }
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) cells[j * T + i] = (i < l || i >= T - r) ? null : limewashPx(room, look, x + i, y + j, tx, ty, j);
  blit(ctx, x, y, cells);
  // A drainpipe now and then, all the way down from the gutter to the ground (draft, 13 Dec 2026: it was a stray
  // one-tile stick anywhere on the wall), and only down a plain stretch of wall (no window or door in its way).
  let top = ty;
  while (HOUSE.has(at(room, tx, top - 1))) top--;
  let foot = ty;
  while (HOUSE.has(at(room, tx, foot + 1))) foot++;
  let plain = ROOF.has(at(room, tx, top - 1));
  for (let k = top; plain && k <= foot; k++) if (at(room, tx, k) !== '5') plain = false;
  if (plain && !l && !r && hash(tx, top, 741) < 0.12) {
    px(ctx, '#3b4250', x + 12, y, 2, T);
    px(ctx, '#5b6476', x + 12, y, 1, T);
    if (ty === top) px(ctx, '#3b4250', x + 11, y, 4, 2);        // the outlet from the gutter
    if ((ty * T) % 32 === 0) px(ctx, '#2c323e', x + 11, y + 6, 4, 1); // a bracket
    if (ty === foot) px(ctx, '#3b4250', x + 11, y + T - 2, 4, 2);    // the shoe at the foot
  }
  // A crack in the plaster, a rust stain from a nail.
  if (hash(tx, ty, 742) < 0.15) {
    let cx = x + 3 + Math.floor(hash(tx, ty, 743) * 9);
    for (let k = 0; k < 4; k++) { px(ctx, look.tint[4], cx, y + 4 + k); cx += hash(tx, ty, 744 + k) < 0.5 ? 1 : 0; }
  }
  // The top of a tall door in the bottom row, reaching up into this tile: its head, a fanlight, a stone lintel.
  if (at(room, tx, ty) === '5' && at(room, tx, ty + 1) === '8' && !HOUSE.has(at(room, tx, ty + 2))) {
    const P = look.paint;
    const dx = x + 3 + (l ? 2 : 0) - (r ? 2 : 0);
    px(ctx, pick(GRANITE, 0.5), dx - 1, y + T - 9, 12, 2);  // the lintel
    px(ctx, GRANITE_HI, dx - 1, y + T - 9, 12, 1);
    px(ctx, GRANITE_LO, dx - 1, y + T - 7, 12, 1);
    px(ctx, look.tint[4], dx - 1, y + T - 6, 12, 6);         // the reveal
    px(ctx, P[0], dx, y + T - 6, 10, 1);                     // the frame's head
    px(ctx, GLASS[1], dx + 1, y + T - 5, 8, 3);              // the fanlight
    px(ctx, GLASS[2], dx + 2, y + T - 5, 2, 1);
    px(ctx, P[0], dx + 3, y + T - 5, 1, 3);
    px(ctx, P[0], dx + 6, y + T - 5, 1, 3);
    px(ctx, P[0], dx, y + T - 2, 10, 1);                     // the transom
    px(ctx, P[1], dx, y + T - 1, 10, 1);                     // the top of the door leaf
  }
  quoins(ctx, x, y, tx, ty, room, l, r);
  eaveShadow(ctx, x, y, tx, ty, room, l, r);
  plinth(ctx, x, y, tx, ty, room, l, r);
  houseEnds(ctx, x, y, tx, ty, room, l, r);
}
function drawWindowWall(ctx, x, y, tx, ty, room) {
  drawLimeWall(ctx, x, y, tx, ty, room);
  const look = houseLook(room, tx, ty);
  const P = look.paint;
  const open = hash(look.a, look.b, 751) < 0.6 ? hash(tx, ty, 752) < 0.75 : hash(tx, ty, 752) < 0.2;
  const box = hash(tx, ty, 753) < 0.35;
  // (polish C) At a corner the wall stands in under the eaves: the window moves in with it, its outer shutter
  // folded away.
  const { l: il, r: ir } = houseInset(room, tx, ty);
  const wx = x + 5 + (il ? 2 : 0) - (ir ? 2 : 0);
  const wy = y + 3;
  // The reveal (the wall's depth round the window) then the glass and its bars.
  px(ctx, look.tint[3], wx - 1, wy - 1, 8, 10);
  if (open) {
    px(ctx, GLASS[1], wx, wy, 6, 8);
    px(ctx, GLASS[0], wx, wy, 6, 2);
    px(ctx, GLASS[2], wx + 1, wy + 2, 1, 4);
    px(ctx, GLASS[3], wx + 1, wy + 2, 1, 1);
    px(ctx, look.tint[0], wx + 2, wy, 1, 8); // the frame's bars
    px(ctx, look.tint[0], wx, wy + 4, 6, 1);
    // A curtain half drawn in some.
    if (hash(tx, ty, 754) < 0.4) px(ctx, hash(tx, ty, 755) < 0.5 ? '#e8e2d2' : '#d8e4ee', wx + 3, wy, 3, 4);
    // Shutters folded back against the wall either side: slats.
    for (const sx of [wx - 4, wx + 7]) {
      if ((il && sx < x + il + 1) || (ir && sx + 3 > x + T - ir - 1)) continue;
      px(ctx, P[1], sx, wy - 1, 3, 10);
      for (let k = 0; k < 10; k += 2) px(ctx, P[0], sx, wy - 1 + k, 3, 1);
      px(ctx, P[3], sx, wy - 1, 1, 10);
      px(ctx, P[0], sx + 2, wy - 1, 1, 10);
    }
  } else {
    // Shut: two leaves of slats meeting in the middle.
    px(ctx, P[1], wx - 1, wy - 1, 8, 10);
    for (let k = 0; k < 10; k += 2) px(ctx, P[2], wx - 1, wy - 1 + k, 8, 1);
    px(ctx, P[0], wx + 3, wy - 1, 1, 10);
    px(ctx, P[3], wx - 1, wy - 1, 8, 1);
    px(ctx, P[0], wx - 1, wy + 8, 8, 1);
  }
  // The sill, and a box of herbs or marigolds under some.
  px(ctx, '#d6d6d2', wx - 2, wy + 9, 10, 1);
  px(ctx, look.tint[4], wx - 2, wy + 10, 10, 1);
  if (box) {
    px(ctx, '#7a5a40', wx - 1, wy + 10, 8, 2);
    for (let k = 0; k < 8; k++) {
      px(ctx, pick(HERB, hash(tx * 7 + k, ty, 756)), wx - 1 + k, wy + 8 - (k % 2), 1, 2);
      if (hash(tx * 7 + k, ty, 757) < 0.35) px(ctx, MARIGOLD[k % 2], wx - 1 + k, wy + 7 - (k % 2));
    }
  }
  // Rust stain under the sill.
  if (hash(tx, ty, 758) < 0.4) px(ctx, LIME_STAIN, wx + 2, wy + 11, 1, 2);
}
function drawDoorWall(ctx, x, y, tx, ty, room) {
  drawLimeWall(ctx, x, y, tx, ty, room);
  const look = houseLook(room, tx, ty);
  const P = look.paint;
  const bottomRow = !HOUSE.has(at(room, tx, ty + 1));
  // (polish C, 13 Dec 2026) In a wall two rows high the door is a proper height: its head, fanlight and lintel
  // are drawn in the plain wall above (drawLimeWall), and this leaf runs from the tile's top to a stone step.
  const tall = bottomRow && at(room, tx, ty - 1) === '5';
  const { l: il, r: ir } = houseInset(room, tx, ty);
  const x0 = x + (il ? 2 : 0) - (ir ? 2 : 0);
  const dy = tall ? y : bottomRow ? y + 1 : y;
  const dh = tall ? T - 1 : bottomRow ? T - 2 : T;
  px(ctx, look.tint[4], x0 + 2, dy, 12, dh); // the reveal
  px(ctx, P[1], x0 + 3, tall ? dy : dy + 1, 10, tall ? dh : dh - 1);
  for (let k = 0; k < 10; k += 3) px(ctx, P[0], x0 + 3 + k, dy + 1, 1, dh - 1);
  if (!tall) px(ctx, P[3], x0 + 3, dy + 1, 10, 1);
  px(ctx, P[2], x0 + 4, dy + 2, 1, dh - 3);
  px(ctx, P[0], x0 + 12, dy, 1, dh); // the leaf's shaded edge against the reveal
  // Hinges, the knocker.
  px(ctx, '#2a2a30', x0 + 4, dy + 3, 4, 1);
  px(ctx, '#2a2a30', x0 + 4, dy + 10, 4, 1);
  px(ctx, BRASS[0], x0 + 10, dy + (tall ? 5 : 7), 2, 2);
  px(ctx, BRASS[1], x0 + 10, dy + (tall ? 5 : 7), 1, 1);
  if (bottomRow) {
    // The doorstep: a worn granite slab, a little wider than the door, lit on its top.
    px(ctx, pick(GRANITE, 0.3), x0 + 1, y + T - 2, 14, 2);
    px(ctx, GRANITE_HI, x0 + 1, y + T - 2, 14, 1);
    px(ctx, GRANITE_LO, x0 + 1, y + T - 1, 14, 1);
  }
}
function drawDoorway(ctx, x, y, tx, ty, room) {
  // Floor first, then the dark of the open door over its top (the house above it).
  drawFloorMix(ctx, x, y, tx, ty, room, 'flag');
  if (HOUSE.has(at(room, tx, ty - 1)) || at(room, tx, ty - 1) === 'H') {
    px(ctx, DOOR_DARK, x + 3, y, 10, 6);
    px(ctx, '#2c2a34', x + 3, y + 6, 10, 2);
  }
  px(ctx, GRANITE_HI, x + 2, y + 8, 12, 1);
  px(ctx, pick(GRANITE, 0.2), x + 2, y + 9, 12, 2);
  px(ctx, GRANITE_LO, x + 2, y + 11, 12, 1);
}

// --- Roofs ---
// The ridge row of the roof this tile is on (the nearest `e` straight up or down within the roof).
function roofInfo(room, tx, ty) {
  let up = 0;
  while (ROOF.has(at(room, tx, ty - up - 1))) up++;
  let down = 0;
  while (ROOF.has(at(room, tx, ty + down + 1))) down++;
  let ridge = null;
  for (let k = -up; k <= down; k++) if (at(room, tx, ty + k) === 'e') { ridge = ty + k; break; }
  if (ridge === null) ridge = ty - up; // no ridge: the top row stands for it
  return { top: ty - up, bottom: ty + down, ridge };
}
function slatePx(X, Y, back, lit) {
  // Slates in courses, each course 4 high, slates 5 wide, staggered; the lower edge of each course shadowed.
  const course = Math.floor(Y / 4);
  const off = (course % 2) * 3;
  const sx = Math.floor((X + off) / 5);
  const lx = (X + off) - sx * 5;
  const ly = Y - course * 4;
  const s = n2(sx, course, 761);
  let c = pick(SLATE, s * 0.7 + lit * 0.3 + (back ? -0.25 : 0.05));
  if (back) c = pick(SLATE, s * 0.5);
  if (ly === 3) c = SLATE_LO;
  else if (lx === 4) c = back ? SLATE_LO : SLATE[0];
  else if (ly === 0 && !back && n2(X, Y, 762) < 0.6) c = SLATE_HI;
  if (smooth(X, Y, 6, 763) > 0.84 && n2(X, Y, 764) < 0.3) c = pick(LICHEN, n2(X, Y, 765));
  if (s > 0.985 && ly < 3) c = SLATE_EDGE; // a slipped slate
  return c;
}
// (draft, 13 Dec 2026) The roof drawn as one hipped slate roof, not tile by tile: the whole run of roof in this row
// is one mass the full size of the house (no holes), with hip lines from each corner up to a shorter ridge. The left
// hip turned from the light, the right one lit, the back pitch dark and close-coursed, a thin rounded ridge cap, a
// gutter and a dark outline. The old stepped, tile-by-tile roof is `drawRoofOld` below.
function roofSpan(room, tx, ty) {
  let l = tx;
  while (ROOF.has(at(room, l - 1, ty))) l--;
  let r = tx;
  while (ROOF.has(at(room, r + 1, ty))) r++;
  const w = room?.width ?? room?.tiles?.[0]?.length ?? 1e9;
  return { l, r, openL: l > 0, openR: r < w - 1 };
}
function roofSlate(X, Y, face, t) {
  // face: 0 back, 1 front, 2 left hip, 3 right hip. t: 0 at the ridge, 1 at the eaves.
  const ch = face === 0 ? 3 : 4;
  const course = Math.floor(Y / ch);
  const off = (course % 2) * 3;
  const sx = Math.floor((X + off) / 5);
  const lx = (X + off) - sx * 5;
  const ly = Y - course * ch;
  const s = n2(sx, course, 761);
  const base = face === 0 ? 0.12 : face === 2 ? 0.08 : face === 3 ? 0.8 : 0.6 - 0.2 * t;
  let c = pick(SLATE, clamp01(base + (s - 0.5) * 0.3));
  if (ly === ch - 1) c = face === 3 ? SLATE[1] : SLATE_LO;
  else if (lx === 4 && ly < ch - 1 && s > 0.3) c = face === 3 ? SLATE[2] : SLATE[0];
  else if (ly === 0 && face !== 0 && n2(X, Y, 762) < 0.55) c = face === 2 ? SLATE[2] : SLATE_HI;
  // A few soft patches of lichen, not specks; none on the back pitch.
  if (face !== 0 && smooth(X, Y, 7, 763) > 0.86 && n2(X, Y, 764) < 0.5 && ly < ch - 1) c = n2(X, Y, 765) < 0.6 ? '#7f8b70' : '#96a07a';
  if (s > 0.99 && ly < ch - 1) c = SLATE[0]; // a darker, newer slate
  return c;
}
function drawRoof(ctx, x, y, tx, ty, room) {
  if (globalThis.moatRoofOld) return drawRoofOld(ctx, x, y, tx, ty, room);
  const info = roofInfo(room, tx, ty);
  const span = roofSpan(room, tx, ty);
  const Wpx = (span.r - span.l + 1) * T;
  const Hpx = (info.bottom - info.top + 1) * T;
  let ridgeV = (info.ridge - info.top) * T + 5;
  // (polish E, 13 Dec 2026) A roof whose ridge row is its top row (a street or another house right behind it: mt_3's
  // east houses, mt_2's south-east one) had no back pitch at all and read as a lean-to. Its ridge is drawn a third
  // of the way down instead, with a back pitch above it. Not at the room's top edge (that roof runs on off it).
  if (info.ridge === info.top && info.top > 0 && Hpx >= 2 * T) ridgeV = Math.round(Hpx * 0.36);
  const run = Math.max(6, Math.min(22, Math.round(Wpx * 0.2), Math.floor(Wpx / 2) - 6));
  // (polish E, for Job G) A roof cut by the room's bottom edge with hardly any front pitch left showing (ww_2's far
  // bank): its back pitch is drawn in the front pitch's lighter slate, or it's a dark slab with a ridge on it.
  const roomH = room?.height ?? room?.tiles?.length ?? 1e9;
  const frontCut = info.bottom >= roomH - 1 && Hpx - ridgeV < 14;
  const hrL = span.openL ? run : 0;
  const hrR = span.openR ? run : 0;
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const u = (tx - span.l) * T + i;
      const v = (ty - info.top) * T + j;
      const t = v >= ridgeV ? (v - ridgeV) / Math.max(1, Hpx - 1 - ridgeV) : (ridgeV - v) / Math.max(1, ridgeV);
      const hipL = hrL * (1 - t);
      const hipR = Wpx - 1 - hrR * (1 - t);
      let c;
      if (hrL && Math.abs(u - hipL) < 0.8) c = RIDGE[0];                       // the hip lines, capped
      else if (hrR && Math.abs(u - hipR) < 0.8) c = RIDGE[2];
      else if (hrL && Math.abs(u - hipL - 1) < 0.8) c = SLATE[3];              // the capping's lit lip
      else if (hrR && Math.abs(u - hipR + 1) < 0.8) c = SLATE_LO;              // and its shadow
      else if (Math.abs(v - ridgeV) <= 2 && u > hipL && u < hipR) {
        // The ridge cap: a thin rounded roll, lit on top, a shadow under it, a joint now and then.
        const dv = v - ridgeV;
        c = dv === -2 ? RIDGE[2] : dv < 1 ? RIDGE[1] : dv === 1 ? RIDGE[0] : SLATE_EDGE;
        if ((u % 9) === 0 && dv > -2 && dv < 2) c = RIDGE[0];
      } else {
        const face = u < hipL ? 2 : u > hipR ? 3 : v < ridgeV ? 0 : 1;
        c = frontCut && face === 0 ? roofSlate(X, Y, 1, 0.55) : roofSlate(X, Y, face, t);
      }
      // The outline and the gutter.
      if (v === 0) c = SLATE_EDGE;
      if ((span.openL && u === 0) || (span.openR && u === Wpx - 1)) c = SLATE_EDGE;
      if (ty === info.bottom) {
        if (j === T - 3) c = SLATE_EDGE;
        else if (j === T - 2) c = (span.openL && u === 0) || (span.openR && u === Wpx - 1) ? SLATE_EDGE : LEAD[1];
        else if (j === T - 1) c = '#2e3442';
      }
      cells[j * T + i] = c;
    }
  }
  // The back corners rounded off by a pixel: what's beside the roof shows there.
  if (ty === info.top && ((span.openL && tx === span.l) || (span.openR && tx === span.r))) {
    const left = span.openL && tx === span.l;
    const side = at(room, tx + (left ? -1 : 1), ty);
    const under = TILE_LOOKS_FLOOR[side] ?? (FLOOR_MAT[side] ? side : null);
    if (under) drawFloorTile(under)(ctx, x, y, tx, ty, room);
    else if (side && OUTDOOR[side] && !ROOF.has(side)) OUTDOOR[side](ctx, x, y, tx, ty, room);
    if (under || (side && OUTDOOR[side] && !ROOF.has(side))) cells[left ? 0 : T - 1] = null;
  }
  blit(ctx, x, y, cells);
}
function drawRoofOld(ctx, x, y, tx, ty, room) {
  const info = roofInfo(room, tx, ty);
  const isRidge = at(room, tx, ty) === 'e';
  const back = ty < info.ridge;
  const eaves = ty === info.bottom;
  const leftEnd = tx > 0 && !ROOF.has(at(room, tx - 1, ty));
  const rightEnd = tx < (room?.width ?? 1e9) - 1 && !ROOF.has(at(room, tx + 1, ty));
  // What's under the roof's edge at each end (so the hipped corners show the ground, not a hole).
  const cells = new Array(T * T);
  const rows = info.bottom - info.top + 1;
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      // Hipped ends: from the ridge the roof's end slopes out to the eaves.
      const fromRidge = (ty - info.ridge) * T + j; // pixels below the ridge line (negative above)
      const span = fromRidge >= 0 ? (info.bottom - info.ridge + 1) * T : (info.ridge - info.top) * T;
      const inset = Math.round(Math.max(0, 1 - Math.abs(fromRidge) / Math.max(8, span)) * 7);
      if ((leftEnd && i < inset) || (rightEnd && i > T - 1 - inset)) { cells[j * T + i] = null; continue; }
      let c;
      if (isRidge) {
        // Rounded ridge tiles along the top, their joints, lit on top.
        const ry = j - 5;
        if (j < 4) c = slatePx(X, Y, true, 0);
        else if (ry < 0 || ry > 6) c = slatePx(X, Y, false, 0.6);
        else c = ry === 0 ? RIDGE[2] : ry < 3 ? RIDGE[1] : ry < 5 ? RIDGE[0] : SLATE_EDGE;
        if (ry >= 0 && ry <= 5 && (X % 7) === 0) c = SLATE_EDGE;
        if (ry === 1 && (X % 7) === 3) c = '#9aa4b6';
      } else {
        c = slatePx(X, Y, back, back ? 0 : clamp01(1 - (ty - info.ridge) / rows));
      }
      // The hipped edge itself: a lead-lined ridge line down the slant.
      const onHip = (leftEnd && i === inset) || (rightEnd && i === T - 1 - inset);
      if (onHip && inset > 0) c = back ? SLATE_LO : LEAD[0];
      else if ((leftEnd && i === 0) || (rightEnd && i === T - 1)) c = SLATE_EDGE;
      cells[j * T + i] = c;
    }
  }
  // Under the hips: draw whatever's beside the roof first, so no hole shows.
  if (leftEnd || rightEnd) {
    const side = at(room, tx + (leftEnd ? -1 : 1), ty);
    const under = TILE_LOOKS_FLOOR[side] ?? (FLOOR_MAT[side] ? side : null);
    if (under) drawFloorTile(under)(ctx, x, y, tx, ty, room);
    // (draft, 13 Dec 2026) A roof against the sea wall or the canal: the wall or water shows behind the hip, not a
    // black hole.
    else if (side && OUTDOOR[side] && !ROOF.has(side)) OUTDOOR[side](ctx, x, y, tx, ty, room);
  }
  blit(ctx, x, y, cells);
  if (eaves) {
    // The gutter along the bottom, and a soft shadow line above it.
    px(ctx, '#323a4a', x + (leftEnd ? 0 : 0), y + T - 2, T, 1);
    px(ctx, LEAD[1], x, y + T - 1, T, 1);
    if (leftEnd) px(ctx, '#323a4a', x, y + T - 2, 1, 2);
  }
  if (ty === info.top && !isRidge) px(ctx, SLATE_EDGE, x, y, T, 1);
}
const TILE_LOOKS_FLOOR = { X: 'X', '.': '.', ',': ',', ';': ';' };

// --- Stone masses ---
// (polish E, 13 Dec 2026) `moatLook: { wallTop: 'rubble' }`: a garden or yard wall's top (`#` not over Whitewall's own
// face) laid as rough rubble with a mortared coping, not the big wall's coursed granite, which in a garden read as a
// paved strip. Stones of every size and shape (a jittered grid, nearest point wins), each lit along its upper edge
// and shaded along its lower; moss in the joints and on the shady side; the open edges a dark lip with a lit brow
// on the top and left, a shaded one on the right, and ivy spilling over now and then.
const RUBBLE = ['#bab4a5', '#aea898', '#c5bfaf', '#a39d8e', '#b7ac96', '#a9a59b', '#c0b49c'];
const RUBBLE_JOINT = '#7f786b';
const RUBBLE_DEEP = '#676054';
const RUBBLE_HI = '#d8d2c2';
const RUBBLE_LO = '#948d7e';
const MOSS = ['#8a9a64', '#7a8c56', '#9caa72', '#6f8250'];
const IVY = ['#4f7a3c', '#5f8e46', '#3f6630', '#76a253'];
function rubblePoint(cx, cy, cw, ch, salt) {
  return { x: cx * cw + 1 + n2(cx, cy, salt) * (cw - 2), y: cy * ch + 1 + n2(cx, cy, salt + 1) * (ch - 2) };
}
// One pixel of rubble walling: the stone's colour, lit along its upper edge, shaded along its lower, the joints
// dark, moss in soft drifts (more of it where `damp` says).
const RUBBLE_PAL = { stones: null, joint: null, deep: null, hi: null, lo: null, moss: null };
function rubblePx(X, Y, cw, ch, salt, damp = 0, pal = RUBBLE_PAL) {
  const cx = Math.floor(X / cw);
  const cy = Math.floor(Y / ch);
  let d1 = 1e9;
  let d2 = 1e9;
  let p1 = null;
  let p2 = null;
  let id = 0;
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const q = rubblePoint(cx + ox, cy + oy, cw, ch, salt);
      const d = Math.hypot(X + 0.5 - q.x, (Y + 0.5 - q.y) * 1.25);
      if (d < d1) { d2 = d1; p2 = p1; d1 = d; p1 = q; id = (cx + ox) * 7919 + (cy + oy); }
      else if (d < d2) { d2 = d; p2 = q; }
    }
  }
  const edge = d2 - d1;
  let c = pick(pal.stones ?? RUBBLE, n2(id, 0, salt + 2));
  if (edge < 1.1) c = p2 && p2.y > p1.y ? (pal.deep ?? RUBBLE_DEEP) : (pal.joint ?? RUBBLE_JOINT); // the joint (darker on a stone's lower side)
  else if (edge < 2.1 && p2 && p2.y < p1.y - 1) c = pal.hi ?? RUBBLE_HI;         // the stone's upper edge, lit
  else if (edge < 2.1 && p2 && p2.y > p1.y + 1) c = pal.lo ?? RUBBLE_LO;         // its lower edge, shaded
  else if (n2(X, Y, salt + 3) < 0.06) c = pal.lo ?? RUBBLE_LO;                   // grain
  const moss = smooth(X, Y, 7, salt + 4) + damp;
  if ((edge < 1.6 && moss > 0.62) || moss > 0.8) c = pick(pal.moss ?? MOSS, n2(X, Y, salt + 5));
  return c;
}
function drawRubbleTop(ctx, x, y, tx, ty, room) {
  const cells = new Array(T * T);
  const open = (dx, dy) => at(room, tx + dx, ty + dy) !== null && at(room, tx + dx, ty + dy) !== '#';
  const oU = open(0, -1);
  const oD = open(0, 1) && !FACE.has(at(room, tx, ty + 1));
  const oL = open(-1, 0);
  const oR = open(1, 0);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) cells[j * T + i] = rubblePx(x + i, y + j, 8, 6, 831, oR ? (i / T) * 0.12 : 0);
  }
  // The open edges: a dark outline, a lit brow inside it on the top and left, shade on the right and bottom.
  for (let k = 0; k < T; k++) {
    if (oU) { cells[k] = RUBBLE_DEEP; if (cells[T + k] !== null) cells[T + k] = RUBBLE_HI; }
    if (oL) { cells[k * T] = RUBBLE_DEEP; cells[k * T + 1] = RUBBLE_HI; }
    if (oR) { cells[k * T + T - 1] = RUBBLE_DEEP; cells[k * T + T - 2] = RUBBLE_LO; }
    if (oD) { cells[(T - 1) * T + k] = RUBBLE_DEEP; cells[(T - 2) * T + k] = RUBBLE_LO; }
  }
  blit(ctx, x, y, cells);
  // Ivy over an open side now and then: a few leafy strands trailing down (or out) to the edge.
  const ivy = (sx, sy, len, dx, dy, salt) => {
    for (let k = 0; k < len; k++) {
      const X = sx + dx * k;
      const Y = sy + dy * k;
      px(ctx, pick(IVY, n2(X, Y, salt)), X, Y);
      if (n2(X, Y, salt + 1) < 0.5) px(ctx, pick(IVY, n2(X, Y, salt + 2)), X + (dy ? (n2(X, Y, salt + 3) < 0.5 ? -1 : 1) : 0), Y + (dx ? 1 : 0));
    }
  };
  if (oD && n2(tx, ty, 837) < 0.55) {
    const a0 = 2 + Math.floor(n2(tx, ty, 838) * 9);
    const l1 = 4 + Math.floor(n2(tx, ty, 839) * 4);
    const l2 = 3 + Math.floor(n2(tx, ty, 841) * 3);
    ivy(x + a0, y + T - l1, l1, 0, 1, 840);
    ivy(x + a0 + 2, y + T - l2, l2, 0, 1, 842);
  }
  if (oR && n2(tx, ty, 843) < 0.4) { const l = 3 + Math.floor(n2(tx, ty, 845) * 3); ivy(x + T - l, y + 3 + Math.floor(n2(tx, ty, 844) * 8), l, 1, 0, 846); }
  if (oL && n2(tx, ty, 847) < 0.35) ivy(x + 3, y + 3 + Math.floor(n2(tx, ty, 848) * 8), 3, -1, 0, 849);
}
// (polish E, for Job F) Underground (`area: 'moatcellars'`) the `#` is the dark mass of the vault round the room:
// big rough blocks much darker than the flags, damp and slimed, no rime, with a lit brow where it breaks off over
// the floor (the dark fade onto the floor beside it is moatDepth.js's). It was granite in the floor's own tone, so
// the room's edges and its side ways out read as more floor.
const VAULT = { stones: ['#4b463e', '#433f38', '#524c43', '#3d3933', '#48443f'], joint: '#2a2723', deep: '#1e1c19',
  hi: '#655e52', lo: '#36322c', moss: ['#3d4a35', '#46553b', '#34402e', '#4f5c40'] };
function drawVaultTop(ctx, x, y, tx, ty, room) {
  const cells = new Array(T * T);
  const open = (dx, dy) => { const c = at(room, tx + dx, ty + dy); return c !== null && c !== '#'; };
  const oU = open(0, -1) && !FACE.has(at(room, tx, ty - 1));
  const oD = open(0, 1) && !FACE.has(at(room, tx, ty + 1));
  const oL = open(-1, 0);
  const oR = open(1, 0);
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) cells[j * T + i] = rubblePx(x + i, y + j, 11, 8, 861, 0.05, VAULT);
  for (let k = 0; k < T; k++) {
    // The brow: where the mass breaks off over the floor, its worn edge catches the lamplight.
    if (oD) { cells[(T - 1) * T + k] = '#17150f'; cells[(T - 2) * T + k] = '#7a7264'; cells[(T - 3) * T + k] = '#5d574c'; }
    if (oU) { cells[k] = '#17150f'; cells[T + k] = '#6e675a'; }
    if (oL) { cells[k * T] = '#17150f'; cells[k * T + 1] = '#746c5e'; cells[k * T + 2] = '#5a5449'; }
    if (oR) { cells[k * T + T - 1] = '#17150f'; cells[k * T + T - 2] = '#6a6356'; cells[k * T + T - 3] = '#565045'; }
  }
  blit(ctx, x, y, cells);
}
function drawStoneTop(ctx, x, y, tx, ty, room) {
  if (room?.area === 'moatcellars') return drawVaultTop(ctx, x, y, tx, ty, room);
  if (opt(room).wallTop === 'rubble' && at(room, tx, ty + 1) !== 'H' && at(room, tx, ty - 1) !== 'H') return drawRubbleTop(ctx, x, y, tx, ty, room);
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const row = Math.floor(Y / 8);
      const off = (row % 2) * 6;
      const bx = Math.floor((X + off) / 12);
      let c = pick(GRANITE, n2(bx, row, 771));
      if ((X + off) % 12 === 0 || Y % 8 === 0) c = MORTAR;
      else if (Y % 8 === 1) c = GRANITE_HI;
      if (smooth(X, Y, 6, 772) > 0.78) c = '#a9b29c'; // lichen grey-green
      cells[j * T + i] = c;
    }
  }
  blit(ctx, x, y, cells);
  if (at(room, tx, ty - 1) !== '#') for (let i = 0; i < T; i++) if (rimeLace(x + i, y, rimeOf(room) * 1.1, 773)) px(ctx, smooth(x + i, y, 3, 774) > 0.5 ? RIME[0] : RIME[1], x + i, y, 1, rimeLace(x + i, y, rimeOf(room) * 0.6, 773) ? 2 : 1);
  if (!['#', 'W', 'V', 'H'].includes(at(room, tx, ty + 1))) {
    px(ctx, GRANITE_LO, x, y + T - 2, T, 1);
    px(ctx, '#6c6a64', x, y + T - 1, T, 1);
  }
}

// The sea wall's face (`W`, `V` the tidal one): big granite courses, each block bevelled (lit along its top,
// shaded under), broad soft streaks of green where water runs and white where salt dries, darker toward the
// foot; the rime a lace along the lowest joints and the shaded foot, thinning upward.
const FACE_STONE = ['#b5b3ac', '#aba9a2', '#bebcb5', '#a4a29b'];
const FACE_GREEN = ['#9eab93', '#92a187', '#a8b49c'];
const FACE_SALT = ['#d9dbd6', '#e3e4df'];
// (polish E) In a room with rubble wall tops, a garden wall's face (`W`) is rubble too: bigger stones, a coping lip
// along its top, moss thickening and the stone darkening toward a damp green foot.
function drawRubbleFace(ctx, x, y, tx, ty, room) {
  let up = 0;
  while (FACE.has(at(room, tx, ty - up - 1))) up++;
  let down = 0;
  while (FACE.has(at(room, tx, ty + down + 1))) down++;
  const runH = (up + down + 1) * T;
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const fromTop = up * T + j;
      const fromFoot = runH - 1 - fromTop;
      let c = rubblePx(x + i, y + j, 10, 7, 851, clamp01(0.25 - fromFoot / 40));
      if (fromFoot < 3) c = n2(x + i, y + j, 852) < 0.5 ? MOSS[3] : MOSS[1];
      else if (fromFoot < 5 && n2(x + i, y + j, 853) < 0.5) c = MOSS[3];
      cells[j * T + i] = c;
    }
  }
  blit(ctx, x, y, cells);
  if (up === 0) {
    px(ctx, RUBBLE_HI, x, y, T, 1);
    px(ctx, RUBBLE[2], x, y + 1, T, 1);
    px(ctx, RUBBLE_LO, x, y + 2, T, 1);
    px(ctx, RUBBLE_DEEP, x, y + 3, T, 1);
    px(ctx, 'rgba(40,46,40,0.3)', x, y + 4, T, 2);
    for (let i = 0; i < T; i++) if ((x + i) % 11 === 0) px(ctx, RUBBLE_JOINT, x + i, y, 1, 3);
  }
}
function drawSeaFace(tidal) {
  return (ctx, x, y, tx, ty, room) => {
    if (!tidal && opt(room).wallTop === 'rubble') return drawRubbleFace(ctx, x, y, tx, ty, room);
    const cells = new Array(T * T);
    const r = rimeOf(room);
    let up = 0;
    while (FACE.has(at(room, tx, ty - up - 1))) up++;
    let down = 0;
    while (FACE.has(at(room, tx, ty + down + 1))) down++;
    const coping = up === 0;
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const Y = y + j;
        const course = Math.floor(Y / 8);
        const ly = Y - course * 8;
        const off = Math.floor(n2(course, 0, 780) * 20);
        const bw = 18 + Math.floor(n2(course, 1, 781) * 9);
        const bx = Math.floor((X + off) / bw);
        const lx = (X + off) - bx * bw;
        const s = n2(bx, course, 782);
        // Streak zones, soft and broad, running down the face.
        const st = smooth(X * 0.45, Y * 0.05, 4, 783) + (smooth(X, Y, 6, 784) - 0.5) * 0.15;
        let c = st > 0.7 ? pick(FACE_GREEN, s) : st < 0.2 ? pick(FACE_SALT, s) : pick(FACE_STONE, s);
        if (ly === 7 || lx === 0) c = WALL_JOINT;
        else if (ly === 0) c = st > 0.7 ? '#b8c2ac' : '#cbc9c1';
        else if (ly === 6) c = st > 0.7 ? '#8a9a80' : WALL_SHADE;
        else if (lx === 1) c = '#c4c2ba';
        if (st > 0.82 && ly > 0 && ly < 7 && n2(X, Y, 785) < 0.25) c = '#8aa076';
        // Darker toward the foot (the shade of the wall itself), whole tiles from the bottom.
        const fromFoot = down * T + (T - j);
        // (13 Dec 2026: the grey stipple toward the foot is gone; moatDepth.js shades the foot smoothly instead.)
        // The rime: on the lowest joints, and a fringe up from the foot.
        // (13 Dec 2026) A drift, not specks: its height wanders along the wall, it creeps a little higher up the
        // joints, and a fine field frays its top edge into lace.
        if (fromFoot < 30 && r > 0) {
          const rv = (1 - fromFoot / 20) * r * 1.6 * (0.35 + smooth(X, 0, 11, 787) * 1.1)
            + (smooth(X, Y, 2, 789) - 0.5) * 0.3 + ((ly === 7 || lx === 0) ? 0.12 : 0);
          // Holes in the lace where the stone shows through, more of them toward the drift's top.
          const hole = rv < 0.8 && smooth(X, Y, 1.6, 790) < 0.5 - (rv - 0.55);
          if (rv > 0.55 && !hole) c = rv > 0.9 ? RIME[0] : rv > 0.7 ? RIME[1] : RIME[2];
        }
        if (tidal) {
          // The tide's reach: dark wet stone, weed hanging in tatters, barnacles.
          // (polish C, 13 Dec 2026) The tide line wanders slowly along the wall and frays a little, and the stone
          // darkens into it over a few pixels: it was a row of sharp teeth.
          const tide = clamp01(1 - fromFoot / 34 + (smooth(X, 0, 23, 791) - 0.5) * 0.5 + (smooth(X, Y, 3, 801) - 0.5) * 0.12);
          if (tide > 0.34 && tide <= 0.4) c = (ly === 7 || lx === 0) ? c : mixHex(c, WET_STONE[1], (tide - 0.34) / 0.06 * 0.6);
          if (tide > 0.4) {
            c = (ly === 7 || lx === 0) ? '#3e4446' : ly === 0 ? '#8a9090' : pick(WET_STONE, s);
            // Weed hanging in strands from the joints, dark and tattered; barnacles crusting the stone.
            // (polish C, 13 Dec 2026: it was one solid ruled band of dark weed) Each clump hangs its own length,
            // some long, many short, with bare wet stone between them.
            const strand = smooth(X * 1.6, Y * 0.12, 2, 792);
            const hang = 2 + smooth(X, 0, 4, 797) * 16 * (smooth(X, 0, 14, 798) > 0.4 ? 1 : 0.35);
            const inClump = fromFoot < hang && smooth(X * 0.7, 0, 3, 799) > 0.38;
            if (inClump && strand > 0.5) c = WEED[(strand > 0.75 ? 0 : 1) + (n2(X, Y, 793) < 0.2 ? 1 : 0)];
            else if (inClump && fromFoot < hang - 3 && n2(X, Y, 800) < 0.35) c = WEED[2];
            if (inClump && ly === 7 && n2(X, Y, 796) < 0.5) c = WEED[0];
            if (n2(X, Y, 794) < 0.04 && tide > 0.5 && c !== WEED[0]) c = pick(BARNACLE, n2(X, Y, 795));
          }
        }
        cells[j * T + i] = c;
      }
    }
    blit(ctx, x, y, cells);
    if (coping) {
      // The coping along the top: a lip that overhangs, its drip shadow under it.
      px(ctx, GRANITE_HI, x, y, T, 1);
      px(ctx, GRANITE[3], x, y + 1, T, 2);
      px(ctx, GRANITE_LO, x, y + 3, T, 1);
      px(ctx, 'rgba(50,60,80,0.3)', x, y + 4, T, 2);
      for (let i = 0; i < T; i++) if ((x + i) % 13 === 0) px(ctx, MORTAR, x + i, y, 1, 4);
    }
  };
}

// Whitewall's own great wall (`H`): huge limewashed blocks, brighter than any house.
function drawWhitewall(ctx, x, y, tx, ty, room) {
  const cells = new Array(T * T);
  let up = 0;
  while (at(room, tx, ty - up - 1) === 'H') up++;
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const course = Math.floor(Y / 10);
      const off = (course % 2) * 11;
      const bx = Math.floor((X + off) / 22);
      let c = WHITEWALL[Math.floor(n2(bx, course, 801) * 3)];
      if ((X + off) % 22 === 0 || Y % 10 === 0) c = WHITEWALL_JOINT;
      if (smooth(X, Y, 8, 802) > 0.74) c = WHITEWALL[2];
      // Buttresses every so often throw a soft shade.
      const bu = (X + 40) % 96;
      if (bu < 3) c = WHITEWALL_SHADE;
      cells[j * T + i] = c;
    }
  }
  blit(ctx, x, y, cells);
  if (up === 0) {
    // Crenels along its top.
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const merlon = (X % 12) < 7;
      if (!merlon) px(ctx, WHITEWALL_SHADE, X, y, 1, 3);
      px(ctx, merlon ? WHITEWALL[0] : WHITEWALL_SHADE, X, y + (merlon ? 0 : 3), 1, 1);
    }
  }
  if (at(room, tx, ty + 1) !== 'H') {
    // Its foot: damp, green, and the water's rime if it stands in the moat.
    for (let i = 0; i < T; i++) {
      px(ctx, '#c6cbbf', x + i, y + T - 4, 1, 2);
      px(ctx, pick(STREAK_GREEN, n2(x + i, y, 803)), x + i, y + T - 2, 1, 2);
      if (rimeLace(x + i, y, rimeOf(room) * 0.65, 804)) px(ctx, RIME[0], x + i, y + T - 3);
    }
  }
}

// A low stone parapet / quay kerb (`f`).
function drawParapet(ctx, x, y, tx, ty, room) {
  const under = floorBeside(room, tx, ty);
  drawFloorTile(under)(ctx, x, y, tx, ty, room);
  const vertUp = at(room, tx, ty - 1) === 'f';
  const vertDown = at(room, tx, ty + 1) === 'f';
  const left = at(room, tx - 1, ty) === 'f';
  const right = at(room, tx + 1, ty) === 'f';
  if ((vertUp || vertDown) && !left && !right) {
    // A run up the screen: its cap seen from above, a little face at the foot.
    const x0 = x + 4;
    px(ctx, GRANITE_LO, x0 - 1, y, 10, T);
    px(ctx, GRANITE[1], x0, y, 8, T);
    px(ctx, GRANITE_HI, x0, y, 1, T);
    for (let k = 0; k < T; k += 8) px(ctx, MORTAR, x0, y + ((k + ty * 3) % T), 8, 1);
    if (!vertDown) {
      px(ctx, pick(WALLSTONE, 0.4), x0 - 1, y + T - 6, 10, 5);
      px(ctx, WALL_JOINT, x0 - 1, y + T - 3, 10, 1);
      px(ctx, 'rgba(40,52,72,0.3)', x0 - 1, y + T - 1, 10, 1);
    }
    return;
  }
  // A run across: the cap on top, the face below it.
  const capY = y + 3;
  for (let i = 0; i < T; i++) {
    const X = x + i;
    px(ctx, GRANITE_HI, X, capY, 1, 1);
    px(ctx, pick(GRANITE, n2(X >> 3, ty, 811)), X, capY + 1, 1, 3);
    px(ctx, GRANITE_LO, X, capY + 4, 1, 1);
    const block = Math.floor((X + ty * 5) / 7);
    px(ctx, pick(WALLSTONE, n2(block, ty, 812)), X, capY + 5, 1, 6);
    if ((X + ty * 5) % 7 === 0) px(ctx, WALL_JOINT, X, capY + 5, 1, 6);
    px(ctx, WALL_JOINT, X, capY + 8, 1, 1);
    px(ctx, 'rgba(40,52,72,0.3)', X, capY + 11, 1, 1);
    if (rimeLace(X, ty * T, rimeOf(room) * 0.5, 813)) px(ctx, RIME[1], X, capY + 10);
    if ((X + ty * 5) % 7 === 3 && n2(X, ty, 814) < 0.2) px(ctx, SETT_MOSS, X, capY + 9);
  }
  if (!left) { px(ctx, GRANITE_LO, x, capY, 1, 12); }
  if (!right) { px(ctx, GRANITE_LO, x + T - 1, capY, 1, 12); }
}
function floorBeside(room, tx, ty) {
  for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, 1]]) {
    const c = at(room, tx + dx, ty + dy);
    if (FLOOR_MAT[c] && c !== 'D' && c !== 's') return c;
  }
  return 'X';
}

// A granite boulder (`O`): rounded, barnacled and weedy where it stands in water, a ring of foam round it.
function drawBoulder(ctx, x, y, tx, ty, room) {
  const near = [at(room, tx, ty + 1), at(room, tx, ty - 1), at(room, tx - 1, ty), at(room, tx + 1, ty)];
  const wetCh = near.find((c) => WATERS.has(c));
  const wet = Boolean(wetCh);
  if (wet) drawWater(wetCh)(ctx, x, y, tx, ty, room);
  else drawFloorTile(floorBeside(room, tx, ty))(ctx, x, y, tx, ty, room);
  const cells = new Array(T * T);
  const cx = 7.5 + (hash(tx, ty, 821) - 0.5) * 2;
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const dx = (i - cx) / 7.2;
      const dy = (j - 8.5) / 6.4;
      const d = dx * dx + dy * dy + (smooth(X, Y, 3, 822) - 0.5) * 0.3;
      if (d > 1) {
        if (wet && d < 1.35 && dy > -0.2) cells[j * T + i] = FOAM[(X + Y) % 3 === 0 ? 1 : 0];
        continue;
      }
      let c = GRANITE[1];
      if (d > 0.8) c = '#6a6862';
      else if (dy < -0.35 && dx < 0.35) c = GRANITE_HI;
      else if (dy > 0.3 || dx > 0.5) c = GRANITE_LO;
      if (n2(X, Y, 823) < 0.1 && d < 0.8) c = '#9c988e';
      if (wet && dy > 0.25) c = n2(X, Y, 824) < 0.3 ? BARNACLE[0] : pick(WEED, n2(X, Y, 825));
      cells[j * T + i] = c;
    }
  }
  blit(ctx, x, y, cells);
}

// A stone planter of herbs (`F`).
function drawPlanter(ctx, x, y, tx, ty, room) {
  drawFloorTile(floorBeside(room, tx, ty))(ctx, x, y, tx, ty, room);
  px(ctx, '#5c5a56', x + 1, y + 6, 14, 10);
  px(ctx, GRANITE[1], x + 2, y + 7, 12, 8);
  px(ctx, GRANITE_HI, x + 2, y + 7, 12, 1);
  px(ctx, GRANITE_LO, x + 2, y + 13, 12, 2);
  px(ctx, '#4a3a2c', x + 3, y + 7, 10, 2);
  for (let k = 0; k < 14; k++) {
    const hx = x + 2 + Math.floor(hash(tx * 13 + k, ty, 831) * 12);
    const hy = y + 1 + Math.floor(hash(tx * 13 + k, ty, 832) * 7);
    px(ctx, pick(HERB, hash(tx * 13 + k, ty, 833)), hx, hy, 1, 2 + Math.floor(hash(k, ty, 834) * 3));
    if (hash(tx * 13 + k, ty, 835) < 0.3) px(ctx, MARIGOLD[k % 2], hx, hy, 2, 1);
  }
}

// Steps (`s`): two treads a tile, wet stone, weed on the ones that go into the water.
function drawSteps(ctx, x, y, tx, ty, room) {
  let down = 0;
  while (at(room, tx, ty + down + 1) === 's') down++;
  const water = WATERS.has(at(room, tx, ty + down + 1)) || lowAt(room, at(room, tx, ty + down + 1));
  for (let k = 0; k < 2; k++) {
    const ty0 = y + k * 8;
    const wetness = water ? clamp01(1 - (down * 2 + (1 - k)) / 3) : 0;
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const base = wetness > 0.5 ? pick(WET_STONE, n2(X >> 2, ty0, 841)) : pick(GRANITE, n2(X >> 3, ty0, 842));
      px(ctx, wetness > 0.5 ? '#9aa0a0' : GRANITE_HI, X, ty0, 1, 1);
      px(ctx, base, X, ty0 + 1, 1, 4);
      px(ctx, wetness > 0.5 ? '#4f5456' : GRANITE_LO, X, ty0 + 5, 1, 1);
      px(ctx, wetness > 0.3 ? pick(WEED, n2(X, ty0, 843)) : '#6e6b64', X, ty0 + 6, 1, 2);
      if (wetness > 0.3 && n2(X, ty0, 844) < 0.3) px(ctx, SLIME, X, ty0 + 4);
      if (rimeLace(X, ty0, rimeOf(room) * 0.35, 845)) px(ctx, RIME[0], X, ty0 + 1);
    }
  }
  // Side walls of the flight.
  if (at(room, tx - 1, ty) !== 's') px(ctx, 'rgba(40,52,72,0.35)', x, y, 2, T);
  if (at(room, tx + 1, ty) !== 's') px(ctx, 'rgba(255,255,255,0.18)', x + T - 1, y, 1, T);
}

// A footbridge's deck (`g`): setts between kerbs, lighter on its crown.
function drawBridgeDeck(ctx, x, y, tx, ty, room) {
  let a = tx;
  let b = tx;
  while (at(room, a - 1, ty) === 'g') a--;
  while (at(room, b + 1, ty) === 'g') b++;
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const u = (X - a * T + 0.5) / ((b - a + 1) * T);
      const crown = 1 - Math.abs(u - 0.5) * 2;
      let c = cobblePx(X, Y);
      if (c === PUDDLE[0] || c === PUDDLE[1] || c === PUDDLE[2]) c = SETT[1];
      // (polish E, for Job G) The crown worn lighter sett by sett (whole stones, toward the middle), not single
      // random pixels: those read as white static down every footbridge.
      const st = settAt(X, Y);
      if (crown > 0.45 && !st.joint && n2(st.id, st.row, 851) < 0.25 + (crown - 0.45) * 0.6) c = mixHex(c, SETT_HI, st.ly === 0 ? 0.55 : 0.35);
      cells[j * T + i] = c;
    }
  }
  blit(ctx, x, y, cells);
  // Kerbs along its edges where the water is (parapet copings, low enough to see over).
  for (const [dy, ky] of [[-1, 0], [1, T - 4]]) {
    if (!WATERS.has(at(room, tx, ty + dy)) && !lowAt(room, at(room, tx, ty + dy))) continue;
    for (let i = 0; i < T; i++) {
      const X = x + i;
      px(ctx, GRANITE_HI, X, y + ky, 1, 1);
      px(ctx, pick(GRANITE, n2(X >> 2, ty + dy, 852)), X, y + ky + 1, 1, 2);
      px(ctx, GRANITE_LO, X, y + ky + 3, 1, 1);
      if ((X - a * T) % 8 === 0) px(ctx, MORTAR, X, y + ky, 1, 4);
    }
  }
  // Its ends: a newel stone each side where it lands. (check pass 12 Dec 2026) Over water running past its sides
  // (a bridge crossing north-south, mt_10's rill), a full parapet coping down that side instead, with its shadow
  // on the deck, so the bridge reads against the path it carries.
  for (const [end, ex, dx] of [[a, x, -1], [b, x + T - 3, 1]]) {
    if (end !== tx) continue;
    const side = at(room, tx + dx, ty);
    if (WATERS.has(side) || lowAt(room, side)) {
      const kx = dx < 0 ? x : x + T - 4;
      for (let j = 0; j < T; j++) {
        const Y = y + j;
        px(ctx, dx < 0 ? GRANITE_HI : GRANITE_LO, kx + (dx < 0 ? 0 : 3), Y, 1, 1);
        px(ctx, pick(GRANITE, n2(tx, Y >> 2, 853)), kx + (dx < 0 ? 1 : 1), Y, 2, 1);
        px(ctx, dx < 0 ? GRANITE_LO : GRANITE_HI, kx + (dx < 0 ? 3 : 0), Y, 1, 1);
        if ((Y - ty * T) % 8 === 0) px(ctx, MORTAR, kx, Y, 4, 1);
      }
      px(ctx, 'rgba(30,36,48,0.28)', dx < 0 ? x + 4 : x + T - 6, y, 2, T);
      continue;
    }
    px(ctx, GRANITE_LO, ex, y, 3, T);
    px(ctx, GRANITE_HI, ex, y, 3, 1);
  }
}

// Tarred planks (`=`).
function drawPlanks(ctx, x, y, tx, ty, room) {
  const vert = at(room, tx, ty - 1) === '=' || at(room, tx, ty + 1) === '=';
  const across = at(room, tx - 1, ty) === '=' || at(room, tx + 1, ty) === '=';
  const runsDown = vert && !across;
  for (let k = 0; k < 4; k++) {
    const c = pick(PLANK, hash(tx * 4 + k, ty, 861));
    if (runsDown) {
      px(ctx, c, x + k * 4, y, 4, T);
      px(ctx, PLANK_GAP, x + k * 4 + 3, y, 1, T);
      px(ctx, PLANK_HI, x + k * 4, y, 1, T);
      if (hash(tx * 4 + k, ty, 862) < 0.5) px(ctx, TAR, x + k * 4 + 1, y + 7, 1, 1);
    } else {
      px(ctx, c, x, y + k * 4, T, 4);
      px(ctx, PLANK_GAP, x, y + k * 4 + 3, T, 1);
      px(ctx, PLANK_HI, x, y + k * 4, T, 1);
      // Nails, a knot, the odd board shorter than the others.
      px(ctx, TAR, x + 2, y + k * 4 + 1, 1, 1);
      px(ctx, TAR, x + 13, y + k * 4 + 1, 1, 1);
      if (hash(tx, ty * 4 + k, 863) < 0.25) px(ctx, PLANK_GAP, x + Math.floor(hash(tx, ty * 4 + k, 864) * 14), y + k * 4, 1, 3);
    }
  }
  // Over water: a beam along the edge and the water's shadow under it.
  if (WATERS.has(at(room, tx, ty + 1)) || lowAt(room, at(room, tx, ty + 1))) { px(ctx, '#3a2e26', x, y + T - 2, T, 2); }
}

// A walkable slate roof (`c`, the roof run).
function drawRoofWalk(ctx, x, y, tx, ty, room) {
  // (polish C, 13 Dec 2026: was one flat slate field, a block) The whole run of roof walk is one low roof: a lead
  // ridge roll along its middle when it's two or more rows deep, the back pitch darker, the front lighter toward its
  // gutter, and a soft bevel round its edges (lit top and left, shaded bottom and right) so it has a shape.
  let t0 = ty;
  while (at(room, tx, t0 - 1) === 'c') t0--;
  let t1 = ty;
  while (at(room, tx, t1 + 1) === 'c') t1++;
  let l0 = tx;
  while (at(room, l0 - 1, ty) === 'c') l0--;
  let l1 = tx;
  while (at(room, l1 + 1, ty) === 'c') l1++;
  const Hpx = (t1 - t0 + 1) * T;
  const Wpx = (l1 - l0 + 1) * T;
  const ridgeV = Hpx >= 2 * T ? Math.floor(Hpx / 2) : -99;
  const cells = new Array(T * T);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const u = (tx - l0) * T + i;
      const v = (ty - t0) * T + j;
      const back = v < ridgeV - 1;
      const lit = ridgeV > 0 ? clamp01((v - ridgeV) / Math.max(1, Hpx - ridgeV)) * 0.6 + 0.3 : 0.5;
      let c = slatePx(x + i, y + j, back, lit);
      const dv = v - ridgeV;
      if (dv >= -1 && dv <= 1) c = dv === -1 ? LEAD[1] : dv === 0 ? LEAD[0] : '#5b6476';
      else if (dv === 2) c = SLATE_LO;
      // The bevel: a few pixels in from the outer edge, lit top and left, shaded bottom and right.
      const eu = Math.min(u, Wpx - 1 - u);
      const ev = Math.min(v, Hpx - 1 - v);
      if (Math.min(eu, ev) < 3 && c !== LEAD[0] && c !== LEAD[1]) {
        const shadeSide = (Wpx - 1 - u < 3) || (Hpx - 1 - v < 3);
        c = mixHex(c, shadeSide ? '#232835' : '#8494ad', shadeSide ? 0.3 : 0.18);
      }
      cells[j * T + i] = c;
    }
  }
  blit(ctx, x, y, cells);
  if (at(room, tx, ty - 1) !== 'c') { px(ctx, LEAD[1], x, y, T, 1); px(ctx, LEAD[0], x, y + 1, T, 1); }
  if (at(room, tx, ty + 1) !== 'c') { px(ctx, '#323a4a', x, y + T - 2, T, 1); px(ctx, LEAD[1], x, y + T - 1, T, 1); }
  if (at(room, tx - 1, ty) !== 'c') px(ctx, SLATE_EDGE, x, y, 1, T);
  if (at(room, tx + 1, ty) !== 'c') px(ctx, SLATE_EDGE, x + T - 1, y, 1, T);
}

// Jump blocks (`b` 12 high, `B` 24): granite blocks with a weathered top.
const BLOCK_TOP = { stones: GRANITE, joint: MORTAR, deep: '#77746c', hi: GRANITE_HI, lo: GRANITE_LO, moss: ['#a9b29c', '#9ea890'] };
const BLOCK_TOP_CELLAR = { stones: ['#9d9a92', '#a7a49c', '#94918a', '#aeaba3'], joint: '#6e6b64', deep: '#5c5a54',
  hi: '#c2bfb6', lo: '#85827b', moss: ['#7e8a6a', '#717e5e'] };
function drawGraniteBlock(raise) {
  return (ctx, x, y, tx, ty, room) => {
    drawFloorTile(floorBeside(room, tx, ty))(ctx, x, y, tx, ty, room);
    const raiseOf = (c) => (c === 'b' ? 12 : c === 'B' ? 24 : 0);
    const top = y - raise;
    // Front face in courses.
    for (let k = 0; k < raise; k++) {
      const course = Math.floor(k / 6);
      for (let i = 0; i < T; i++) {
        const X = x + i;
        const joint = k % 6 === 5 || (X + course * 5) % 9 === 0;
        let c = joint ? WALL_JOINT : pick(WALLSTONE, n2((X + course * 5) / 9 | 0, ty * 7 + course, 871));
        // (polish C) Weathered: darker toward the foot, green-stained in the lowest course, lit just under the top.
        if (k === 0) c = GRANITE_HI;
        else if (k >= raise - 3 && !joint && n2(X, k, 874) < 0.5) c = pick(STREAK_GREEN, n2(X, k, 875));
        // (polish E) In the cellars the foot stands wet: dark and slimed, a wandering line, not a ruled one.
        if (room?.area === 'moatcellars' && k >= raise - 3 - Math.floor(n2(X >> 1, ty, 876) * 2)) c = n2(X, k, 877) < 0.3 ? SLIME : '#4d5450';
        // (play pass, 15 Dec 2026) A shadow line under the lit lip, and the whole face a step darker than the top, so
        // a stack of blocks reads as steps, not one pale slab (fn_10's pair did).
        if (k === 1) c = '#6a6862';
        px(ctx, c, X, top + T + k, 1, 1);
        const dark = (k === 0 ? 0 : 0.16) + (k / Math.max(1, raise)) * 0.26;
        if (dark > 0.02) px(ctx, `rgba(40,52,72,${dark.toFixed(3)})`, X, top + T + k, 1, 1);
      }
    }
    px(ctx, 'rgba(40,52,72,0.3)', x, y + T - 1, T, 1);
    // The top.
    const r = (dx, dy) => raiseOf(at(room, tx + dx, ty + dy));
    const openU = r(0, -1) < raise;
    const openD = r(0, 1) < raise;
    const openL = r(-1, 0) < raise;
    const openR = r(1, 0) < raise;
    const cells = new Array(T * T);
    // (polish E, for Job F) The top laid as a few big worn blocks of uneven size (it was a grid of 8-pixel squares,
    // one flat pale slab); in the cellars a damper, darker granite.
    const cellar = room?.area === 'moatcellars';
    const pal = cellar ? BLOCK_TOP_CELLAR : BLOCK_TOP;
    for (let j = 0; j < T; j++) {
      for (let i = 0; i < T; i++) {
        let c = rubblePx(x + i, top + j, 13, 9, 872, cellar ? 0.08 : 0, pal);
        if (openD && j === T - 1) c = GRANITE_HI;
        else if (openU && j === 0) c = GRANITE_LO;
        if ((openL && i === 0) || (openR && i === T - 1)) c = '#5d5b56';
        cells[j * T + i] = c;
      }
    }
    // (polish C) The block's back corners worn round (a chipped pixel or two), so it isn't a ruled box.
    if (openU && openL) { cells[0] = null; cells[1] = null; cells[T] = null; }
    if (openU && openR) { cells[T - 1] = null; cells[T - 2] = null; cells[2 * T - 1] = null; }
    blit(ctx, x, top, cells);
    // (play pass, 15 Dec 2026) A taller block behind throws its shade across the back of this one's top.
    if (r(0, -1) > raise) { px(ctx, 'rgba(30,38,54,0.42)', x, top, T, 2); px(ctx, 'rgba(30,38,54,0.22)', x, top + 2, T, 2); }
    if (openL) px(ctx, '#5d5b56', x, top + T, 1, raise);
    if (openR) px(ctx, '#5d5b56', x + T - 1, top + T, 1, raise);
  };
}

// --- Indoors (the lock-man's house) ---
// A sooty room (`moatLook: { sooty: true }`, Billet's forge): smoke-browned plaster going near black up top, soot
// in streaks, a dark tarred-timber dado; the floor boards dark and worn, charcoal dust and ash in drifts.
const SOOT_WALL = ['#2a211d', '#342823', '#3e302a', '#4a3a31'];
const SOOT_BOARD = ['#4a3628', '#55402f', '#3f2e22', '#5c4534'];
const SOOT_GAP = '#1e1612';
const SOOT_DADO = ['#1f1714', '#2e221c', '#433228', '#5a4435'];
function drawSootyWall(ctx, x, y, tx, ty, room) {
  const fromTop = ty - 1;
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      // Lighter (smoke-brown) low down, darker up into the rafters, streaked.
      const low = Math.min(1, (fromTop * T + j) / (T * 3));
      let k = low * 2.2 + smooth(X, Y, 5, 1881) * 1.1 - 0.3;
      if (smooth(X, Y * 0.25, 3, 1882) > 0.72) k -= 1; // a soot streak running up
      let c = SOOT_WALL[Math.max(0, Math.min(3, Math.floor(k)))];
      if (n2(X, Y, 1883) < 0.025) c = '#1a1411';
      px(ctx, c, X, Y);
    }
  }
  if (at(room, tx, ty + 1) !== 'h') {
    // A tarred timber dado, scuffed.
    px(ctx, SOOT_DADO[1], x, y + 8, T, 7);
    for (let i = 0; i < T; i += 5) px(ctx, SOOT_DADO[0], x + i, y + 8, 1, 7);
    px(ctx, SOOT_DADO[3], x, y + 8, T, 1);
    if (hash(tx, ty, 1884) < 0.5) px(ctx, SOOT_DADO[2], x + 2 + Math.floor(hash(tx, ty, 1885) * 9), y + 11, 3, 1);
    px(ctx, '#120d0b', x, y + T - 1, T, 1);
  }
}
function drawSootyFloor(ctx, x, y, tx, ty, room) {
  for (let k = 0; k < 4; k++) {
    const c = pick(SOOT_BOARD, hash(tx, ty * 4 + k, 1891));
    px(ctx, c, x, y + k * 4, T, 4);
    px(ctx, SOOT_GAP, x, y + k * 4 + 3, T, 1);
    const cut = Math.floor(hash(tx, ty * 4 + k, 1892) * 16);
    if (hash(tx, ty * 4 + k, 1893) < 0.4) px(ctx, SOOT_GAP, x + cut, y + k * 4, 1, 3);
    if (hash(tx, ty * 4 + k, 1894) < 0.25) px(ctx, '#6a5240', x + 3, y + k * 4 + 1, 4, 1);
  }
  // Charcoal dust, in broad soft drifts thicker toward the forge end: a few gentle steps of shade laid over the
  // boards (the grain still shows through), no hard blots. (13 Dec 2026: was dark blots with ragged edges.)
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      const d = smooth(X, Y * 1.3, 20, 1895) * 0.8 + smooth(X, Y, 7, 1898) * 0.2 + tx * 0.006 - 0.1;
      const step = d > 0.74 ? 3 : d > 0.68 ? 2 : d > 0.62 ? 1 : 0;
      if (step) px(ctx, `rgba(18,11,8,${0.1 * step})`, X, Y);
      if (step >= 2 && n2(X, Y, 1897) < 0.012) px(ctx, '#6e6660', X, Y); // a fleck of ash
    }
  }
  if (at(room, tx, ty - 1) === 'h') px(ctx, 'rgba(10,6,4,0.4)', x, y, T, 3);
}
function drawInsideWall(ctx, x, y, tx, ty, room) {
  if (opt(room).sooty) return drawSootyWall(ctx, x, y, tx, ty, room);
  for (let j = 0; j < T; j++) {
    for (let i = 0; i < T; i++) {
      const X = x + i;
      const Y = y + j;
      let c = smooth(X, Y, 5, 881) > 0.6 ? '#ece6d8' : '#f2ede2';
      if (n2(X, Y, 882) < 0.02) c = '#dcd4c2';
      px(ctx, c, X, Y);
    }
  }
  if (at(room, tx, ty + 1) !== 'h') {
    // A blue-painted dado along the foot, a skirting.
    px(ctx, BLUE[1], x, y + 8, T, 7);
    for (let i = 0; i < T; i += 4) px(ctx, BLUE[0], x + i, y + 8, 1, 7);
    px(ctx, BLUE[3], x, y + 8, T, 1);
    px(ctx, '#3a2e26', x, y + T - 1, T, 1);
  }
}
function drawInsideFloor(ctx, x, y, tx, ty, room) {
  if (opt(room).sooty) return drawSootyFloor(ctx, x, y, tx, ty, room);
  for (let k = 0; k < 4; k++) {
    const c = pick(BOARD, hash(tx, ty * 4 + k, 891));
    px(ctx, c, x, y + k * 4, T, 4);
    px(ctx, BOARD_GAP, x, y + k * 4 + 3, T, 1);
    const cut = Math.floor(hash(tx, ty * 4 + k, 892) * 16);
    if (hash(tx, ty * 4 + k, 893) < 0.4) px(ctx, BOARD_GAP, x + cut, y + k * 4, 1, 3);
    if (hash(tx, ty * 4 + k, 894) < 0.3) px(ctx, '#d8bc96', x + 3, y + k * 4 + 1, 4, 1);
  }
  if (at(room, tx, ty - 1) === 'h') px(ctx, 'rgba(60,40,30,0.25)', x, y, T, 2);
}

// --- The letters ---
const OUTDOOR = {
  X: drawFloorTile('X'),
  '.': drawFloorTile('.'),
  ',': drawFloorTile(','),
  ';': drawFloorTile(';'),
  '%': drawLow('%'),
  u: drawLow('u'),
  n: drawFloorTile('n'),
  z: drawFloorTile('z'),
  s: drawSteps,
  g: drawBridgeDeck,
  '=': drawPlanks,
  c: drawRoofWalk,
  D: drawDoorway,
  '~': drawWater('~'),
  $: drawWater('$'),
  E: drawWater('E'),
  5: drawLimeWall,
  6: drawWindowWall,
  8: drawDoorWall,
  7: drawRoof,
  e: drawRoof,
  '#': drawStoneTop,
  W: drawSeaFace(false),
  V: drawSeaFace(true),
  H: drawWhitewall,
  f: drawParapet,
  O: drawBoulder,
  F: drawPlanter,
  b: drawGraniteBlock(12),
  B: drawGraniteBlock(24),
};
const INSIDE = { h: drawInsideWall, o: drawInsideFloor };

// For anyone who wants the table (the build note has the same).
export const MOAT_LETTERS = Object.keys(OUTDOOR).concat(Object.keys(INSIDE));

export function installMoatTiles(TILES) {
  for (const char of new Set([...Object.keys(OUTDOOR), ...Object.keys(INSIDE)])) {
    const tile = TILES[char];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => {
      dryStreets = isMoatRoom(room) && isDryRoom(room);
      cellarSilt = room?.area === 'moatcellars';
      if (isOut(room) && OUTDOOR[char]) return OUTDOOR[char](ctx, x, y, tx, ty, room);
      if (isIn(room) && INSIDE[char]) return INSIDE[char](ctx, x, y, tx, ty, room);
      return original(ctx, x, y, tx, ty, room);
    };
  }
}
