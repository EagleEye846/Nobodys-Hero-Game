import { TILE_SIZE as T } from '../config.js';
// (draft, 7 Dec 2026) Petalford's grounds for the soft edges (petalfordTiles.js).
import { PETALFORD_KINDS, PETALFORD_PATCHES, railUnder } from './petalfordTiles.js';
// (draft, 15 Dec 2026) Cherrywick's festival path blends like trodden earth (cherrywickTiles.js).
import { CHERRYWICK_KINDS } from './cherrywickTiles.js';
// (draft, 7 Dec 2026) The Paddy Steps: their own edges, the terraces' shadows and ice in the corners (paddyTiles.js).
import { PADDY_KINDS, paddyShade, paddyIce } from './paddyTiles.js';
// (draft, 6 Dec 2026) The River: its own banks, the water under the reeds, ice at the reeds' roots (riverTiles.js).
import { RIVER_KINDS, riverAfterTiles, riverIce, isRiverWet } from './riverTiles.js';
// (draft, 8 Dec 2026) The Temple Woods: their own edges, needle hedges, the woods' shade, ice on the spring (templeWoodsTiles.js).
import { TEMPLE_KINDS, PAGODA_KINDS, TEMPLE_HEDGE, templeShade, templeIce, templeCanopyMask } from './templeWoodsTiles.js';

// How Chapter 7's BLOSSOM VALLEY looks (the Petal Road and the valley rooms after it): rooms with
// `tileLook: 'blossom'`. The usual letters keep their solidity and height; this file only draws
// them the valley's way. Spring grass with petals in it, the old stone road, the brook and its
// stepping stones, and walls of cherry trees in flower: pink crowns from above, dark trunks under
// a hanging fringe of blossom from the front. (draft, 5 December 2026)
//
// Letters:
//   ,  spring grass, petals lying in it (floor)       .  trodden earth (floor)
//   :  the old stone road: worn setts, petals in the joints (floor)
//   d  a petal drift: blossom heaped thick on the grass (floor)
//   N  clover and violets (floor)
//   ~  the brook (solid)   j  a stepping stone in the brook (floor)   g  a plank bridge (floor)
//   #  cherry crowns seen from above (solid)   W  the trees' front: trunks under hanging blossom (solid)
//   V  the same, an old gnarled trunk in it (solid)
//   m  a grassy rock top (solid)   M  a rock face, pale granite with moss (solid)
//   b / B  grassy banks, 12 / 24 high
//   T  a big cherry tree   J  a young cherry   I  a weeping cherry   (standing, solid)
//   O  a mossy boulder   Z  a clump of bamboo   F  an azalea bush   f  a bamboo fence   (solid)
//   _  open air: the valley far below, and Mount Tsuki (tsukiVista.js)
//   q  grey ash still lying (floor)   c  the ash thinning: earth and the first shoots through it (floor)
//   X  the old road under ash (floor)   (only at the ash's edge, pr_1: where chapter 6's grey gives out)
//
// Frost (`frost` and `frostEdge` in the room's data) is painted over the finished picture by
// paintBlossomExtras below, so any ground can have it: see that function.
//
// tileset.js calls installBlossomTiles last; tileBlend.js asks blossomBlendLook for the soft
// edges, patches and little things lying about.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = (list, roll) => list[Math.floor(roll * list.length) % list.length];
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

export const isBlossomRoom = (room) => room?.tileLook === 'blossom';

function disc(ctx, color, cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.round(Math.sqrt(r * r - dy * dy + 0.25));
    px(ctx, color, cx - w, cy + dy, w * 2 + 1, 1);
  }
}
function oval(ctx, color, cx, cy, rx, ry) {
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
    px(ctx, color, cx - w, cy + dy, w * 2 + 1, 1);
  }
}

// --- Palettes ---
const GRASS = '#8fcf68';
const GRASS_HI = '#a9e07f';
const GRASS_LO = '#72b356';
const BLADE = ['#6aa94e', '#b6e88c'];
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
const PETAL_DEEP = '#d8709a';
const SETT = ['#cfc7ba', '#d6cec1', '#c8bfb1', '#dbd3c6'];
const SETT_HI = '#ece6db';
const SETT_LO = '#a59b8c';
const JOINT = '#8e8472';
const EARTH = '#cfa97a';
const EARTH_HI = '#e2c296';
const EARTH_LO = '#b08a5c';
const CROWN = ['#f4b2cc', '#f7c2d6', '#ee9fbf', '#fbd3e1'];
const CROWN_DARK = '#c9729a';
const CROWN_DEEP = '#a65a80';
const CROWN_HI = '#fff0f5';
const BARK = ['#4a3036', '#5a3a3e', '#3e282e'];
const BARK_HI = '#7a5458';
const UNDER = '#4c4a5e';
const WATER = '#6cc4e8';
const WATER_HI = '#a8e4f8';
const WATER_LO = '#4ea6d0';
const ROCK = ['#bdb6ae', '#c6bfb6', '#b2aba2'];
const ROCK_HI = '#dcd6cd';
const ROCK_LO = '#8e877f';
const MOSS = ['#7aa856', '#8fbc62'];

// A few petals lying about on a tile.
function petals(ctx, x, y, tx, ty, salt, count) {
  for (let i = 0; i < count; i++) {
    const roll = hash(tx, ty, salt + i);
    const bx = x + rnd(tx, ty, salt + 20 + i, 15);
    const by = y + rnd(tx, ty, salt + 40 + i, 15);
    const c = pick(PETAL, roll);
    if (roll < 0.5) { px(ctx, c, bx, by, 2, 1); px(ctx, PETAL_DEEP, bx + 1, by + 1, 1, 1); }
    else { px(ctx, c, bx, by, 1, 2); px(ctx, PETAL[2], bx, by, 1, 1); }
  }
}

// --- Floors ---
function grass(ctx, x, y, tx, ty, room) {
  px(ctx, GRASS, x, y, T, T);
  for (let i = 0; i < 8; i++) {
    const bx = x + rnd(tx, ty, 10 + i, 15);
    const by = y + rnd(tx, ty, 20 + i, 13);
    px(ctx, BLADE[i % 2], bx, by, 1, i % 2 ? 1 : 2);
  }
  const roll = hash(tx, ty, 30);
  const fx = x + 3 + rnd(tx, ty, 31, 10);
  const fy = y + 3 + rnd(tx, ty, 32, 9);
  if (roll < 0.08) {
    // A dandelion.
    px(ctx, '#ffd84a', fx, fy, 2, 2);
    px(ctx, '#fff2a0', fx, fy, 1, 1);
    px(ctx, '#5f9a44', fx, fy + 2, 1, 1);
  } else if (roll < 0.15) {
    // A violet.
    px(ctx, '#9b7ad8', fx, fy, 2, 1);
    px(ctx, '#7a58c0', fx, fy + 1, 2, 1);
    px(ctx, '#ffe27a', fx, fy, 1, 1);
  }
  petals(ctx, x, y, tx, ty, 50, 1 + rnd(tx, ty, 49, 3));
}

function clover(ctx, x, y, tx, ty, room) {
  grass(ctx, x, y, tx, ty, room);
  for (let i = 0; i < 7; i++) {
    const cx = x + 1 + rnd(tx, ty, 700 + i, 13);
    const cy = y + 1 + rnd(tx, ty, 720 + i, 13);
    px(ctx, '#5e9e44', cx, cy, 3, 2);
    px(ctx, '#7fc05c', cx, cy, 1, 1);
    if (i % 3 === 0) {
      px(ctx, '#a888e8', cx + 1, cy - 1, 2, 1);
      px(ctx, '#7f5ec8', cx + 1, cy, 1, 1);
    } else if (i % 3 === 1) px(ctx, '#fff6f0', cx + 2, cy - 1, 1, 1);
  }
}

function earth(ctx, x, y, tx, ty) {
  px(ctx, EARTH, x, y, T, T);
  for (let i = 0; i < 6; i++) px(ctx, i % 3 ? EARTH_HI : EARTH_LO, x + rnd(tx, ty, 110 + i, 15), y + rnd(tx, ty, 120 + i, 15), i % 3 ? 1 : 2, 1);
  if (hash(tx, ty, 130) < 0.3) {
    const sx = x + 2 + rnd(tx, ty, 131, 11);
    const sy = y + 2 + rnd(tx, ty, 132, 11);
    px(ctx, '#9a7a52', sx, sy + 1, 3, 1);
    px(ctx, '#f2dcb8', sx, sy, 2, 1);
  }
  petals(ctx, x, y, tx, ty, 140, rnd(tx, ty, 139, 3));
}

// The old stone road: setts in a running bond, worn round, petals caught in the joints and
// moss in the shade. Each sett is drawn as its own rounded stone, so the road never reads as a grid.
function road(ctx, x, y, tx, ty) {
  // (draft, 13 Dec 2026, polish A) Laid out over the whole road, not tile by tile: each course of setts is
  // cut at joints that wander a pixel or two (worked out from the joint's own place along the road), now and
  // then two setts are one long stone, so no joint lines up with a tile edge and the courses never read as a
  // brick wall. Stones differ in tone, a few have sunk (darker, worn) or cracked, now and then one is gone and
  // grass and petals grow in the hole, and moss creeps along the joints.
  px(ctx, JOINT, x, y, T, T);
  for (let row = 0; row < 3; row++) {
    const R = ty * 3 + row;
    const ry = y + row * 5 + (row === 2 ? 1 : 0);
    const h = row === 2 ? 5 : 4;
    // Joint k sits near k * 7 along the course, shifted by half a stone on every other course.
    const off = (R % 2) * 3 + rnd(R, 0, 250, 3);
    const jointAt = (k) => k * 7 + off + rnd(k, R, 251, 4) - 1;
    const kept = (k) => hash(k, R, 252) > 0.18;
    const X0 = x;
    const X1 = x + T;
    let k = Math.floor((X0 - off) / 7) - 2;
    // Walk back to a kept joint so the first stone starts where it really starts.
    while (!kept(k)) k--;
    let a = jointAt(k);
    while (a < X1) {
      let k2 = k + 1;
      while (!kept(k2)) k2++;
      const b = jointAt(k2);
      const left = Math.max(X0, a + 1);
      const right = Math.min(X1, b);
      if (right > left) {
        const roll = hash(k, R, 253);
        const full = b - (a + 1);
        const sx = left - x;
        const w = right - left;
        if (roll < 0.05 && full < 10) {
          // A stone gone: earth and grass in the hole, a petal.
          px(ctx, '#9a8a62', left, ry, w, h);
          px(ctx, GRASS_LO, left, ry + 1, w, h - 2);
          if (a + 3 >= left && a + 3 < right) px(ctx, BLADE[1], a + 3, ry + 1, 1, 2);
          if (a + 5 >= left && a + 5 < right) px(ctx, PETAL[1], a + 5, ry + 2, 1, 1);
        } else {
          let c = pick(SETT, hash(k, R, 254));
          const sunk = roll > 0.9;
          if (sunk) c = SETT_LO;
          px(ctx, c, left, ry, w, h);
          // Lit top, shaded foot; the corners worn round (left as joint).
          const topLit = sunk ? SETT[2] : SETT_HI;
          px(ctx, topLit, Math.max(left, a + 2), ry, Math.max(0, Math.min(right, b - 1) - Math.max(left, a + 2)), 1);
          px(ctx, sunk ? '#8e8473' : SETT_LO, left, ry + h - 1, w, 1);
          if (a + 1 >= left) { px(ctx, JOINT, a + 1, ry, 1, 1); px(ctx, JOINT, a + 1, ry + h - 1, 1, 1); }
          if (b - 1 < right && b - 1 >= left) { px(ctx, JOINT, b - 1, ry, 1, 1); px(ctx, SETT_LO, b - 1, ry + 1, 1, h - 2); px(ctx, JOINT, b - 1, ry + h - 1, 1, 1); }
          // A crack across a few of them.
          if (hash(k, R, 255) < 0.1 && full > 5) {
            const cx = a + 2 + rnd(k, R, 256, Math.max(1, full - 3));
            if (cx >= left && cx < right) px(ctx, SETT_LO, cx, ry + 1, 1, h - 2);
          }
          // A worn dip in the middle of an old stone.
          if (hash(k, R, 257) < 0.2 && full > 6) {
            const dx = a + 3 + rnd(k, R, 258, Math.max(1, full - 5));
            if (dx >= left && dx + 2 <= right) px(ctx, SETT[2], dx, ry + 2, 2, 1);
          }
        }
        // Moss in the joint now and then, a petal caught in it.
        if (a >= X0 && a < X1) {
          const m = hash(k, R, 259);
          if (m < 0.2) px(ctx, MOSS[0], a, ry + 1 + rnd(k, R, 260, h - 1), 1, 1);
          else if (m < 0.32) px(ctx, pick(PETAL, hash(k, R, 261)), a, ry + 1, 1, 2);
        }
      }
      k = k2;
      a = b;
    }
  }
  // Petals lying on the stones, a crumb of moss under the courses now and then.
  for (let i = 0; i < 2; i++) {
    if (hash(tx, ty, 210 + i) > 0.55) continue;
    px(ctx, pick(PETAL, hash(tx, ty, 230 + i)), x + rnd(tx, ty, 220 + i, 15), y + 1 + rnd(tx, ty, 225 + i, 14), 2, 1);
  }
  if (hash(tx, ty, 240) < 0.3) px(ctx, MOSS[1], x + rnd(tx, ty, 241, 14), y + 15, 2, 1);
}

// A petal drift: grass under a heap of fallen blossom, thickest in the middle.
function drift(ctx, x, y, tx, ty, room) {
  px(ctx, PETAL[0], x, y, T, T);
  for (let i = 0; i < 26; i++) {
    const bx = x + rnd(tx, ty, 300 + i, 15);
    const by = y + rnd(tx, ty, 330 + i, 15);
    const c = pick(PETAL, hash(tx, ty, 360 + i));
    px(ctx, c, bx, by, 2, 1);
    if (i % 4 === 0) px(ctx, PETAL_DEEP, bx, by + 1, 2, 1);
    if (i % 5 === 0) px(ctx, CROWN_HI, bx + 1, by, 1, 1);
  }
}

// --- The last of the ash (pr_1) ---
const ASH = ['#a19e99', '#a4a19c', '#9e9b96', '#a29f9a'];
const ASH_HI = '#bdbab4';
const ASH_LO = '#86837e';
const ASH_FLAKE = '#d4d1ca';
// Grey ash still lying: soft and smooth, laid in long thin wind lines (never round blobs).
function ash(ctx, x, y, tx, ty) {
  px(ctx, pick(ASH, hash(tx, ty, 900)), x, y, T, T);
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 901 + i) > 0.55) continue;
    const w = 3 + rnd(tx, ty, 905 + i, 6);
    const sx = x + rnd(tx, ty, 908 + i, T - w);
    const sy = y + rnd(tx, ty, 911 + i, 14);
    px(ctx, i % 2 ? '#aaa7a1' : '#97948f', sx, sy, w, 1);
  }
  if (hash(tx, ty, 915) < 0.35) {
    const len = 5 + rnd(tx, ty, 916, 6);
    const rx = x + rnd(tx, ty, 917, T - len);
    const ry = y + 3 + rnd(tx, ty, 918, 10);
    px(ctx, ASH_HI, rx, ry, len, 1);
    px(ctx, ASH_LO, rx + 1, ry + 1, len - 1, 1);
  }
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 920 + i) < 0.45) px(ctx, ASH_FLAKE, x + rnd(tx, ty, 922 + i, 15), y + rnd(tx, ty, 924 + i, 15));
}
// The ash thinning out: earth showing through in patches, now and then a green shoot or a petal.
function thinAsh(ctx, x, y, tx, ty) {
  ash(ctx, x, y, tx, ty);
  // Dark damp earth showing through in two or three small soft holes.
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 930 + i) > 0.6) continue;
    const w = 3 + rnd(tx, ty, 935 + i, 4);
    const sx = x + rnd(tx, ty, 945 + i, T - w + 1);
    const sy = y + rnd(tx, ty, 950 + i, T - 3);
    px(ctx, '#8a7458', sx + 1, sy, w - 2, 1);
    px(ctx, '#8a7458', sx, sy + 1, w, 1);
    px(ctx, ASH_LO, sx + 1, sy + 2, w - 2, 1);
  }
  // The first green shoots, and the odd petal blown up from below.
  for (let i = 0; i < 2; i++) {
    if (hash(tx, ty, 963 + i) > 0.4) continue;
    const sx = x + 2 + rnd(tx, ty, 965 + i, 11);
    const sy = y + 3 + rnd(tx, ty, 967 + i, 9);
    px(ctx, BLADE[0], sx, sy, 1, 3);
    px(ctx, BLADE[1], sx + 1, sy + 1, 1, 2);
  }
  if (hash(tx, ty, 969) < 0.3) px(ctx, PETAL[1], x + rnd(tx, ty, 970, 14), y + rnd(tx, ty, 971, 14), 2, 1);
}
// The old road with ash lying over it: setts showing through where the wind has swept it.
function ashRoad(ctx, x, y, tx, ty) {
  road(ctx, x, y, tx, ty);
  for (let i = 0; i < 3; i++) {
    if (hash(tx, ty, 990 + i) > 0.8) continue;
    const w = 6 + rnd(tx, ty, 973 + i, 8);
    const sx = x + rnd(tx, ty, 976 + i, T - w + 1);
    const sy = y + rnd(tx, ty, 979 + i, 12);
    px(ctx, pick(ASH, hash(tx, ty, 982 + i)), sx + 1, sy, w - 2, 4);
    px(ctx, pick(ASH, hash(tx, ty, 982 + i)), sx, sy + 1, w, 2);
    px(ctx, ASH_HI, sx + 1, sy, w - 2, 1);
  }
}

// --- The brook ---
const isWater = (c) => c === '~' || c === 'j' || c === 'g';
function brook(ctx, x, y, tx, ty, room) {
  px(ctx, WATER, x, y, T, T);
  const shift = (tx * 7 + ty * 3) % 8;
  px(ctx, WATER_HI, x + shift, y + 5, 5, 1);
  px(ctx, WATER_HI, x + ((shift + 7) % 12), y + 11, 4, 1);
  px(ctx, WATER_LO, x + ((shift + 3) % 10), y + 8, 3, 1);
  if (hash(tx, ty, 142) < 0.45) px(ctx, '#ffffff', x + 2 + rnd(tx, ty, 143, 12), y + 2 + rnd(tx, ty, 144, 12), 2, 1);
  // Petals afloat.
  for (let i = 0; i < 2; i++) if (hash(tx, ty, 150 + i) < 0.55) px(ctx, pick(PETAL, hash(tx, ty, 152 + i)), x + rnd(tx, ty, 154 + i, 14), y + rnd(tx, ty, 156 + i, 14), 2, 1);
}
function steppingStone(ctx, x, y, tx, ty, room) {
  brook(ctx, x, y, tx, ty, room);
  const ox = rnd(tx, ty, 160, 3) - 1;
  const oy = rnd(tx, ty, 161, 3) - 1;
  oval(ctx, WATER_HI, x + 8 + ox, y + 10 + oy, 7, 4);
  oval(ctx, '#6e6860', x + 8 + ox, y + 9 + oy, 6, 4);
  oval(ctx, ROCK[0], x + 8 + ox, y + 8 + oy, 6, 4);
  oval(ctx, ROCK_HI, x + 7 + ox, y + 7 + oy, 3, 2);
  px(ctx, MOSS[1], x + 10 + ox, y + 9 + oy, 2, 1);
  px(ctx, MOSS[0], x + 4 + ox, y + 10 + oy, 2, 1);
  if (hash(tx, ty, 162) < 0.6) px(ctx, PETAL[1], x + 6 + ox, y + 6 + oy, 2, 1);
}
// (7 Dec 2026, Patrick: "i want arched bridges".) A plank bridge laid across a drop (the Petal Road's way-back
// bridges) is an arched wooden footbridge: planks across, the crown of the arch catching the light, a handrail
// on each side rising over the crown, and the bridge's curved side beam with the drop showing under the arch.
const ARCH_WOOD = ['#a8784e', '#b4845a', '#9c6e46'];
const ARCH_RAIL = '#7a4e2c';
const ARCH_RAIL_HI = '#b07a4a';
const ARCH_RAIL_LO = '#4a2c18';
function archedFootbridge(ctx, x, y, tx, ty, room) {
  const on = (c) => c === 'g';
  let l = 0; while (on(at(room, tx - l - 1, ty))) l++;
  let r = 0; while (on(at(room, tx + r + 1, ty))) r++;
  const span = (l + r + 1) * T;
  const start = (tx - l) * T;
  const crownAt = (i) => Math.sin(Math.max(0, Math.min(1, (x + i - start) / span)) * Math.PI);
  const lift = (i) => Math.round(crownAt(i) * 6);
  const top = !on(at(room, tx, ty - 1));
  const bottom = !on(at(room, tx, ty + 1));
  // Nothing is painted behind it: the vista (the valley far below) shows above the rail and under the arch.
  // The deck: planks laid across the way you walk, shaded by the arch.
  const deckTop = top ? 3 : 0;
  const deckBottom = bottom ? T - 6 : T;
  for (let k = 0; k < T; k += 4) {
    const c = pick(ARCH_WOOD, hash(tx * 4 + k / 4, ty, 170));
    for (let i = k; i < k + 4 && i < T; i++) {
      const up = lift(i);
      const y0 = y + deckTop - (top ? up : 0);
      const y1 = y + deckBottom - (bottom ? up : 0);
      px(ctx, i === k + 3 ? '#5e3e26' : i === k ? '#d0a274' : c, x + i, y0, 1, y1 - y0);
    }
  }
  for (let i = 0; i < T; i++) {
    const c = crownAt(i);
    const up = lift(i);
    const y0 = y + deckTop - (top ? up : 0);
    const y1 = y + deckBottom - (bottom ? up : 0);
    if (c > 0.8) { ctx.fillStyle = `rgba(255, 240, 210, ${((c - 0.8) * 1.2).toFixed(3)})`; ctx.fillRect(x + i, y0, 1, y1 - y0); }
    else if (c < 0.3) { ctx.fillStyle = `rgba(40, 20, 10, ${((0.3 - c) * 0.6).toFixed(3)})`; ctx.fillRect(x + i, y0, 1, y1 - y0); }
  }
  // The handrails, rising over the crown, and the posts (at the ends and every other tile).
  const railY = (i) => (top ? y + 1 : y + T - 8) - lift(i);
  if (top || bottom) {
    for (let i = 0; i < T; i++) {
      px(ctx, ARCH_RAIL, x + i, railY(i), 1, 2);
      px(ctx, ARCH_RAIL_HI, x + i, railY(i), 1, 1);
      px(ctx, ARCH_RAIL_LO, x + i, railY(i) + 2, 1, 1);
    }
    const ends = l === 0 || r === 0;
    if (ends || l % 2 === 0) {
      const at0 = l === 0 ? 1 : r === 0 ? T - 3 : 7;
      const yTop = railY(at0) - 2;
      px(ctx, ARCH_RAIL_LO, x + at0 - 1, yTop, 4, top ? 6 : 8);
      px(ctx, ARCH_RAIL, x + at0, yTop, 2, top ? 6 : 8);
      px(ctx, ARCH_RAIL_HI, x + at0, yTop, 1, top ? 6 : 8);
    }
  }
  // The near side beam, following the arch, with the shadow of the arch under it.
  if (bottom) {
    for (let i = 0; i < T; i++) {
      const up = lift(i);
      px(ctx, ARCH_RAIL, x + i, y + T - 6 - up, 1, 3);
      px(ctx, ARCH_RAIL_HI, x + i, y + T - 6 - up, 1, 1);
      px(ctx, ARCH_RAIL_LO, x + i, y + T - 4 - up, 1, 1);
      if (up > 0) px(ctx, 'rgba(30, 16, 30, 0.35)', x + i, y + T - 3 - up, 1, up + 3);
    }
  }
  if (hash(tx, ty, 171) < 0.5) px(ctx, PETAL[0], x + 3 + rnd(tx, ty, 172, 10), y + 5 + rnd(tx, ty, 173, 4), 2, 1);
}
function plankBridge(ctx, x, y, tx, ty, room) {
  // Over a ravine (open air either side), the view shows between the boards; over the brook, water.
  const overAir = at(room, tx, ty - 1) === '_' || at(room, tx, ty + 1) === '_';
  // Laid across a drop from side to side: the arched footbridge.
  const acrossAir = (at(room, tx - 1, ty) === 'g' || at(room, tx + 1, ty) === 'g') && [ty - 1, ty + 1].some((yy) => [at(room, tx, yy), at(room, tx, yy === ty - 1 ? yy - 1 : yy + 1)].includes('_'));
  if (acrossAir) return archedFootbridge(ctx, x, y, tx, ty, room);
  if (!overAir) brook(ctx, x, y, tx, ty, room);
  else {
    // Rope rails along both sides.
    px(ctx, '#7a5a3a', x, y, T, 1);
    px(ctx, '#7a5a3a', x, y + T - 1, T, 1);
    if (tx % 3 === 0) { px(ctx, '#5a3a20', x + 7, y, 2, 2); px(ctx, '#5a3a20', x + 7, y + T - 2, 2, 2); }
  }
  const wet = (c) => isWater(c) || c === '_';
  const sides = (wet(at(room, tx - 1, ty)) && wet(at(room, tx + 1, ty))) || !(wet(at(room, tx, ty - 1)) || wet(at(room, tx, ty + 1)));
  const plank = ['#c99a62', '#be8f58', '#d2a46c'];
  if (sides) {
    for (let r = 0; r < 4; r++) {
      px(ctx, '#5a3a20', x + 1, y + r * 4 + 3, T - 2, 1);
      px(ctx, pick(plank, hash(tx, ty * 4 + r, 170)), x + 1, y + r * 4, T - 2, 3);
      px(ctx, '#e6c08a', x + 1, y + r * 4, T - 2, 1);
    }
    px(ctx, '#5a3a20', x, y, 1, T);
    px(ctx, '#5a3a20', x + T - 1, y, 1, T);
  } else {
    for (let r = 0; r < 4; r++) {
      px(ctx, '#5a3a20', x + r * 4 + 3, y + 1, 1, T - 2);
      px(ctx, pick(plank, hash(tx * 4 + r, ty, 170)), x + r * 4, y + 1, 3, T - 2);
      px(ctx, '#e6c08a', x + r * 4, y + 1, 1, T - 2);
    }
    px(ctx, '#5a3a20', x, y, T, 1);
    px(ctx, '#5a3a20', x, y + T - 1, T, 1);
  }
  if (hash(tx, ty, 171) < 0.5) px(ctx, PETAL[0], x + 3 + rnd(tx, ty, 172, 10), y + 3 + rnd(tx, ty, 173, 10), 2, 1);
}

// --- The cherry trees as walls ---
// From above: a mass of crowns in four pinks, darker in the hollows between them.
function crowns(ctx, x, y, tx, ty, room) {
  px(ctx, CROWN_DARK, x, y, T, T);
  for (let i = 0; i < 7; i++) {
    const cx = x + rnd(tx, ty, 400 + i, T);
    const cy = y + rnd(tx, ty, 410 + i, T);
    disc(ctx, CROWN_DEEP, cx + 1, cy + 1, 4);
  }
  for (let i = 0; i < 8; i++) {
    const cx = x + rnd(tx, ty, 420 + i, T);
    const cy = y + rnd(tx, ty, 430 + i, T);
    disc(ctx, pick(CROWN, hash(tx, ty, 440 + i)), cx, cy, 3 + (i % 2));
  }
  for (let i = 0; i < 6; i++) px(ctx, CROWN_HI, x + rnd(tx, ty, 450 + i, 15), y + rnd(tx, ty, 460 + i, 15), 2, 1);
  // Now and then the tip of a dark branch shows through.
  if (hash(tx, ty, 470) < 0.18) {
    const bx = x + 3 + rnd(tx, ty, 471, 9);
    const by = y + 4 + rnd(tx, ty, 472, 8);
    px(ctx, BARK[0], bx, by, 3, 1);
    px(ctx, BARK[0], bx + 2, by - 1, 2, 1);
  }
}

// The front of a wall of trees: blossom hanging over the top in scallops, then the trunks in the
// shade under it, and the ground at their feet strewn with fallen petals.
function treeFront(ctx, x, y, tx, ty, room, gnarled = false) {
  const above = at(room, tx, ty - 1);
  const below = at(room, tx, ty + 1);
  const isFace = (c) => c === 'W' || c === 'V';
  const topFace = isFace(above);
  const bottomFace = isFace(below);
  // The shade under the canopy.
  px(ctx, UNDER, x, y, T, T);
  px(ctx, '#5a5872', x, y + 4, T, 6);
  // Trunks: two or three, of different girths, leaning a pixel.
  const count = gnarled ? 1 : 2 + rnd(tx, ty, 500, 2);
  for (let i = 0; i < count; i++) {
    const w = gnarled ? 6 : 2 + rnd(tx, ty, 501 + i, 3);
    const bx = x + (gnarled ? 5 : Math.floor(((i + 0.5) / count) * T) - Math.floor(w / 2) + rnd(tx, ty, 505 + i, 3) - 1);
    px(ctx, pick(BARK, hash(tx, ty, 510 + i)), bx, y, w, T);
    px(ctx, BARK_HI, bx, y, 1, T);
    // Bands in the bark.
    for (let k = 2; k < T; k += 4 + rnd(tx, ty, 520 + i, 2)) px(ctx, BARK[2], bx + 1, y + k, Math.max(1, w - 1), 1);
    if (gnarled) {
      px(ctx, BARK[2], bx + 2, y + 6, 2, 3);
      px(ctx, BARK_HI, bx + 1, y + 5, 1, 1);
      px(ctx, MOSS[0], bx + w - 2, y + 10, 2, 2);
    }
  }
  // Blossom hanging over the top, in scallops, unless more face is above (then it's all trunk).
  if (!topFace) {
    px(ctx, CROWN_DARK, x, y, T, 3);
    for (let i = 0; i < 4; i++) {
      const cx = x + 2 + i * 4 + rnd(tx, ty, 530 + i, 2);
      const r = 2 + rnd(tx, ty, 540 + i, 2);
      disc(ctx, CROWN_DEEP, cx, y + 2 + r, r);
      disc(ctx, pick(CROWN, hash(tx, ty, 550 + i)), cx, y + 1 + r, r);
      px(ctx, CROWN_HI, cx - 1, y + r - 1, 1, 1);
    }
    // A sprig hanging lower.
    if (hash(tx, ty, 560) < 0.5) {
      const sx = x + 2 + rnd(tx, ty, 561, 12);
      px(ctx, CROWN[2], sx, y + 7, 2, 2);
      px(ctx, CROWN_DEEP, sx, y + 9, 1, 1);
    }
  }
  // At the foot (open ground below): roots, petals heaped against the trunks.
  if (!bottomFace) {
    px(ctx, '#3e3c4e', x, y + T - 3, T, 1);
    for (let i = 0; i < 6; i++) px(ctx, pick(PETAL, hash(tx, ty, 570 + i)), x + rnd(tx, ty, 580 + i, 15), y + T - 2, 2, 1);
    for (let i = 0; i < 3; i++) px(ctx, PETAL[3], x + rnd(tx, ty, 590 + i, 15), y + T - 1, 2, 1);
  }
}

// --- Rock ---
function rockTop(ctx, x, y, tx, ty, room) {
  px(ctx, GRASS_LO, x, y, T, T);
  for (let i = 0; i < 6; i++) px(ctx, i % 2 ? GRASS : GRASS_HI, x + rnd(tx, ty, 600 + i, 14), y + rnd(tx, ty, 610 + i, 14), 2, 1);
  if (hash(tx, ty, 620) < 0.35) {
    const sx = x + 2 + rnd(tx, ty, 621, 9);
    const sy = y + 2 + rnd(tx, ty, 622, 9);
    oval(ctx, ROCK_LO, sx + 2, sy + 2, 3, 2);
    oval(ctx, ROCK[1], sx + 2, sy + 1, 3, 2);
  }
  petals(ctx, x, y, tx, ty, 630, 2);
}
function rockFace(ctx, x, y, tx, ty, room) {
  px(ctx, ROCK[rnd(tx, ty, 640, 3)], x, y, T, T);
  // Strata, a little uneven, and blocks cut by joints.
  for (let r = 0; r < 4; r++) {
    const ry = y + r * 4 + rnd(tx, ty, 650 + r, 2);
    px(ctx, ROCK_LO, x, ry + 3, T, 1);
    px(ctx, ROCK_HI, x, ry, T, 1);
    const j = rnd(tx, ty * 4 + r, 660, 13) + 1;
    px(ctx, ROCK_LO, x + j, ry, 1, 3);
  }
  if (hash(tx, ty, 670) < 0.4) px(ctx, MOSS[rnd(tx, ty, 671, 2)], x + rnd(tx, ty, 672, 12), y + rnd(tx, ty, 673, 12), 4, 2);
  if (at(room, tx, ty - 1) !== 'M') {
    // The grass lip over the top.
    px(ctx, GRASS, x, y, T, 2);
    for (let i = 0; i < T; i += 2) px(ctx, i % 4 ? GRASS_LO : GRASS_HI, x + i, y + 2, 2, 1 + (hash(tx * 5 + i, ty, 674) < 0.4 ? 1 : 0));
  }
  if (at(room, tx, ty + 1) !== 'M') px(ctx, 'rgba(40, 30, 40, 0.35)', x, y + T - 2, T, 2);
}

// --- Banks (b, B): grass on top with petals, earth in front ---
const bank = {
  edge: '#4a6a32',
  lit: '#c2f09a',
  face(ctx, x, y, tx, ty, raise) {
    px(ctx, '#8a6040', x, y, T, raise);
    for (let row = 0; row * 4 < raise; row++) {
      for (let bx = 0; bx < T; bx += 5) {
        const roll = hash(tx * 3 + bx, ty * 5 + row, 31);
        px(ctx, roll < 0.5 ? '#a47450' : '#966a48', x + bx, y + row * 4 + 1, 5, 3);
        if (roll > 0.85) px(ctx, ROCK[0], x + bx + 1, y + row * 4 + 2, 2, 2);
      }
    }
    for (let i = 0; i < T; i += 2) {
      const drop = 1 + (hash(tx * 7 + i, ty, 32) < 0.5 ? 1 : 0) + (hash(tx * 7 + i, ty, 33) < 0.2 ? 1 : 0);
      px(ctx, i % 4 ? GRASS_LO : GRASS, x + i, y, 2, drop);
    }
    if (hash(tx, ty, 34) < 0.5) px(ctx, PETAL[1], x + rnd(tx, ty, 35, 14), y + 3, 2, 1);
    px(ctx, 'rgba(40, 24, 10, 0.3)', x, y + raise - 3, T, 3);
  },
  top(ctx, x, y, tx, ty) {
    grass(ctx, x, y, tx, ty);
  },
};
// (draft, 13 Dec 2026) A bank's outside edges are a ragged lip of grass, not a ruled line: the dark edge wanders
// one or two pixels in, tufts of grass hang out over it, and the outside corners are rounded off (the ground
// that's really there is painted back in the cut corner), so a knoll reads as a mound and not a pasted box.
const CORNER = [3, 2, 1];
function blockOf(raise) {
  return (ctx, x, y, tx, ty, room, floor) => {
    floor(ctx, x, y, tx, ty, room);
    const top = y - raise;
    const raiseAt = (dx, dy) => ({ b: 12, B: 24 }[at(room, tx + dx, ty + dy)] ?? 0);
    const open = { n: raiseAt(0, -1) < raise, s: raiseAt(0, 1) < raise, w: raiseAt(-1, 0) < raise, e: raiseAt(1, 0) < raise };
    bank.face(ctx, x, top + T, tx, ty, raise);
    bank.top(ctx, x, top, tx, ty);
    const h = (i, salt) => hash(tx * 17 + i, ty * 13, salt);
    // Back edge: a broken dark line with tufts poking up past it.
    if (open.n) {
      for (let i = 0; i < T; i++) {
        const deep = h(i, 81) < 0.3 ? 2 : 1;
        if (h(i, 82) > 0.15) px(ctx, bank.edge, x + i, top, 1, deep);
        if (h(i, 83) < 0.22) px(ctx, h(i, 84) < 0.5 ? GRASS : GRASS_LO, x + i, top - 1 - (h(i, 85) < 0.4 ? 1 : 0), 1, 1 + (h(i, 85) < 0.4 ? 1 : 0));
      }
    }
    // Sides: the same ragged edge down the top and the earth face, with tufts leaning out at the top.
    for (const [side, ex, out] of [['w', x, -1], ['e', x + T - 1, 1]]) {
      if (!open[side]) continue;
      for (let j = 0; j < T + raise; j++) {
        const deep = h(j + (out > 0 ? 40 : 0), 86) < 0.3 ? 2 : 1;
        const onFace = j >= T;
        const col = onFace ? '#6a4a30' : bank.edge;
        if (h(j + (out > 0 ? 40 : 0), 87) > 0.12) px(ctx, col, out < 0 ? ex : ex - deep + 1, top + j, deep, 1);
        if (!onFace && h(j + (out > 0 ? 40 : 0), 88) < 0.2) px(ctx, GRASS_LO, ex + out, top + j, 1, 2);
      }
    }
    // Front lip: a lit, uneven rim of grass where the top turns down into the face.
    if (open.s) {
      // (the sunlit band only along the front, uneven, where the top really turns down)
      for (let i = 0; i < T; i++) {
        px(ctx, GRASS_HI, x + i, top + T - 2 - (h(i, 90) < 0.3 ? 1 : 0), 1, 1 + (h(i, 90) < 0.3 ? 1 : 0));
        if (h(i, 89) > 0.3) px(ctx, bank.lit, x + i, top + T - 1, 1, 1);
      }
      // The foot settles into the ground: a soft dark band instead of a hard line.
      ctx.fillStyle = 'rgba(40, 30, 20, 0.22)';
      ctx.fillRect(x, y + T - 2, T, 2);
    }
    // Round the outside corners off, painting back the ground that's really there.
    const cut = (cx, cy, fx, fy, gx, gy, flipX, flipY) => {
      ctx.save();
      ctx.beginPath();
      CORNER.forEach((w, r) => ctx.rect(flipX ? cx + T - w : cx, flipY ? cy + T - 1 - r : cy + r, w, 1));
      ctx.clip();
      floor(ctx, fx, fy, gx, gy, room);
      ctx.restore();
    };
    const up = Math.ceil(raise / T);
    if (open.n && open.w && raiseAt(-1, -1) < raise) cut(x, top, x, y - up * T, tx, ty - up, false, false);
    if (open.n && open.e && raiseAt(1, -1) < raise) cut(x, top, x, y - up * T, tx, ty - up, true, false);
    if (open.s && open.w) cut(x, y, x, y, tx, ty, false, true);
    if (open.s && open.e) cut(x, y, x, y, tx, ty, true, true);
  };
}

// --- Standing trees (drawn upward from the foot of their tile) ---
function groundShadow(ctx, x, y, w, room) {
  if (softShadows(room)) { softShadow(ctx, x + 8, y + 14, w / 2 + 1, 0.25); return; }
  ctx.fillStyle = 'rgba(40, 20, 40, 0.25)';
  ctx.fillRect(x + 8 - Math.floor(w / 2), y + 12, w, 4);
}
// (draft, 13 Dec 2026) On the River Road (riverRoadDepth.js) the shadow at a tree's or a bush's foot is a soft
// oval, darker in the middle, not a box. (To have it everywhere in the valley, drop the area test.)
const softShadows = (room) => room?.area === 'riverroad' && !globalThis.riverRoadDepthOff;
function softShadow(ctx, cx, cy, rx, alpha) {
  for (let dy = -2; dy <= 2; dy++) {
    const half = Math.round(rx * Math.sqrt(1 - (dy / 2.6) ** 2));
    ctx.fillStyle = `rgba(40, 20, 40, ${(alpha * 0.6).toFixed(3)})`;
    ctx.fillRect(Math.round(cx - half), cy + dy, half * 2, 1);
    if (Math.abs(dy) <= 1) {
      const inner = Math.round(half * 0.7);
      ctx.fillStyle = `rgba(40, 20, 40, ${(alpha * 0.55).toFixed(3)})`;
      ctx.fillRect(Math.round(cx - inner), cy + dy, inner * 2, 1);
    }
  }
}
function trunk(ctx, x, y, h, w = 4) {
  const left = x + 8 - Math.floor(w / 2);
  px(ctx, BARK[2], left - 1, y - h + 15, w + 2, h);
  px(ctx, BARK[0], left, y - h + 15, w, h);
  px(ctx, BARK_HI, left, y - h + 15, 1, h);
  // Roots splayed at the foot.
  px(ctx, BARK[0], left - 2, y + 13, 3, 2);
  px(ctx, BARK[0], left + w - 1, y + 13, 3, 2);
}
// A crown of blossom: lumps in the four pinks over a darker underside, petals at the rim.
// (6 Dec 2026) Each tree is its own: `v` leans the crown (flip it, shove a side lump out, leave a top lump off)
// and picks a paler or a deeper pink, so a row of cherries isn't a row of stamps (see treeLook).
const CROWN_PALE = ['#f9c8da', '#fbd6e4', '#f4b6cf', '#fde4ee'];
const CROWN_RICH = ['#ea92b8', '#f2a6c4', '#e27fa8', '#f6b8d0'];
function treeLook(tx, ty, k) {
  const h = hash(tx, ty, 900 + k);
  return {
    flip: hash(tx, ty, 910 + k) < 0.5,
    shove: Math.floor(hash(tx, ty, 920 + k) * 4) - 1,
    drop: hash(tx, ty, 930 + k) < 0.3 ? 4 : -1,
    pal: h < 0.22 ? CROWN_PALE : h < 0.42 ? CROWN_RICH : CROWN,
    grow: Math.floor(hash(tx, ty, 940 + k) * 3) - 1,
    tall: Math.floor(hash(tx, ty, 950 + k) * 5) - 2,
    thick: hash(tx, ty, 960 + k) < 0.3 ? 1 : 0,
  };
}
function blossomCrown(ctx, cx, cy, size, seed, v = null) {
  const pal = v?.pal ?? CROWN;
  let lumps = [[0, 0, size], [-size + 3, 3, size - 3], [size - 3, 3, size - 3], [-4, -5, size - 4], [5, -5, size - 5], [0, 6, size - 4]];
  if (v) {
    lumps[2] = [lumps[2][0] + v.shove, lumps[2][1], lumps[2][2]];
    if (v.flip) lumps = lumps.map(([dx, dy, r]) => [-dx, dy, r]);
    if (v.drop >= 0) lumps = lumps.filter((_, i) => i !== v.drop);
  }
  for (const [dx, dy, r] of lumps) disc(ctx, CROWN_DEEP, cx + dx, cy + dy + 1, r + 1);
  for (const [dx, dy, r] of lumps) disc(ctx, CROWN_DARK, cx + dx, cy + dy, r);
  lumps.forEach(([dx, dy, r], i) => disc(ctx, pal[(i + seed) % 4], cx + dx - 1, cy + dy - 2, Math.max(2, r - 2)));
  for (const [dx, dy, r] of lumps.slice(0, 5)) disc(ctx, pal[3], cx + dx - 2, cy + dy - 4, Math.max(1, r - 6));
  for (const [dx, dy] of [[-6, -8], [2, -10], [7, -4], [-9, 0], [-1, -4], [4, 2]]) px(ctx, CROWN_HI, cx + dx, cy + dy, 2, 1);
}
function bigCherry(ctx, x, y, tx, ty, room) {
  groundShadow(ctx, x, y, 22, room);
  const v = treeLook(tx, ty, 0);
  trunk(ctx, x, y, 24 + v.tall, 5 + v.thick);
  blossomCrown(ctx, x + 8, y - 22 - Math.round(v.tall * 0.5), 13 + v.grow, rnd(tx, ty, 700, 4), v);
  // Petals fallen round the foot.
  for (let i = 0; i < 7; i++) px(ctx, pick(PETAL, hash(tx, ty, 710 + i)), x - 4 + rnd(tx, ty, 720 + i, 24), y + 11 + rnd(tx, ty, 730 + i, 5), 2, 1);
}
function youngCherry(ctx, x, y, tx, ty, room) {
  groundShadow(ctx, x, y, 14, room);
  const v = treeLook(tx, ty, 1);
  trunk(ctx, x, y, 14 + Math.min(1, v.tall), 3 + v.thick);
  blossomCrown(ctx, x + 8, y - 10 - Math.min(1, v.tall), 8 + Math.min(1, v.grow), rnd(tx, ty, 740, 4), v);
}
// A weeping cherry: a dome of blossom with strands of it hanging nearly to the ground.
function weepingCherry(ctx, x, y, tx, ty, room) {
  groundShadow(ctx, x, y, 24, room);
  trunk(ctx, x, y, 22, 5);
  blossomCrown(ctx, x + 8, y - 24, 11, rnd(tx, ty, 750, 4));
  for (let i = 0; i < 9; i++) {
    const sx = x - 4 + i * 3 + (i % 2);
    const len = 14 + rnd(tx, ty, 760 + i, 12);
    const top = y - 22;
    for (let k = 0; k < len; k += 2) {
      const c = k > len - 4 ? PETAL[0] : pick(CROWN, hash(tx * 9 + i, ty + k, 761));
      px(ctx, c, sx + (k > len / 2 ? (i < 4 ? -1 : 1) : 0), top + k, 1, 2);
    }
    px(ctx, CROWN_HI, sx, top + len, 1, 1);
  }
}

// --- Things that sit on the floor ---
function boulder(ctx, x, y, tx, ty, room, floor) {
  floor(ctx, x, y, tx, ty, room);
  if (softShadows(room)) softShadow(ctx, x + 8, y + 13, 8, 0.3);
  else {
    ctx.fillStyle = 'rgba(40, 20, 40, 0.25)';
    ctx.fillRect(x + 1, y + 12, 14, 3);
  }
  oval(ctx, ROCK_LO, x + 8, y + 9, 7, 6);
  oval(ctx, ROCK[0], x + 8, y + 8, 6, 5);
  oval(ctx, ROCK_HI, x + 6, y + 6, 3, 2);
  // Moss over its top, petals on the moss.
  oval(ctx, MOSS[0], x + 9, y + 5, 4, 2);
  px(ctx, MOSS[1], x + 7, y + 4, 4, 1);
  px(ctx, PETAL[0], x + 9, y + 4, 2, 1);
  px(ctx, PETAL[3], x + 11, y + 6, 1, 1);
}
function bamboo(ctx, x, y, tx, ty, room, floor) {
  floor(ctx, x, y, tx, ty, room);
  ctx.fillStyle = 'rgba(30, 40, 20, 0.28)';
  ctx.fillRect(x + 1, y + 11, 14, 4);
  for (let i = 0; i < 5; i++) {
    const sx = x + 1 + i * 3 + rnd(tx, ty, 800 + i, 2);
    const top = y - 10 - rnd(tx, ty, 810 + i, 10);
    px(ctx, '#4e8a3a', sx, top, 2, y + 14 - top);
    px(ctx, '#7cbc5a', sx, top, 1, y + 14 - top);
    for (let k = top + 3; k < y + 13; k += 5) px(ctx, '#3a6a2a', sx, k, 2, 1);
    // Leaves off the top.
    px(ctx, '#5aa040', sx - 2, top, 3, 1);
    px(ctx, '#5aa040', sx + 2, top + 2, 3, 1);
  }
}
function azalea(ctx, x, y, tx, ty, room, floor) {
  floor(ctx, x, y, tx, ty, room);
  if (softShadows(room)) softShadow(ctx, x + 8, y + 13, 8, 0.3);
  else {
    ctx.fillStyle = 'rgba(30, 40, 20, 0.25)';
    ctx.fillRect(x + 1, y + 12, 14, 3);
  }
  disc(ctx, '#2e6a30', x + 8, y + 8, 7);
  disc(ctx, '#3f8a3a', x + 8, y + 7, 6);
  for (let i = 0; i < 12; i++) {
    const bx = x + 2 + rnd(tx, ty, 820 + i, 11);
    const by = y + 1 + rnd(tx, ty, 840 + i, 11);
    px(ctx, hash(tx, ty, 860 + i) < 0.6 ? '#e8508a' : '#f27aa6', bx, by, 2, 2);
    px(ctx, '#ffd0e0', bx, by, 1, 1);
  }
}
function bambooFence(ctx, x, y, tx, ty, room, floor) {
  floor(ctx, x, y, tx, ty, room);
  ctx.fillStyle = 'rgba(30, 40, 20, 0.2)';
  ctx.fillRect(x, y + 13, T, 2);
  const across = at(room, tx - 1, ty) === 'f' || at(room, tx + 1, ty) === 'f';
  const down = at(room, tx, ty - 1) === 'f' || at(room, tx, ty + 1) === 'f';
  if (across || !down) {
    // Posts of thick bamboo, two rails, tied with black cord.
    for (const fx of [1, 13]) {
      px(ctx, '#a89050', x + fx, y + 1, 2, 13);
      px(ctx, '#d4bc78', x + fx, y + 1, 1, 13);
      px(ctx, '#6a5a2a', x + fx, y + 1, 2, 1);
    }
    for (const ry of [5, 10]) {
      px(ctx, '#bca660', x, y + ry, T, 2);
      px(ctx, '#e0cc8c', x, y + ry, T, 1);
      for (let k = 3; k < T; k += 6) px(ctx, '#8a7a40', x + k, y + ry, 1, 2);
      px(ctx, '#2a2420', x + 1, y + ry, 2, 1);
      px(ctx, '#2a2420', x + 13, y + ry, 2, 1);
    }
  } else {
    px(ctx, '#bca660', x + 7, y, 2, T);
    px(ctx, '#e0cc8c', x + 7, y, 1, T);
    for (const fy of [3, 10]) { px(ctx, '#a89050', x + 5, y + fy, 6, 2); px(ctx, '#2a2420', x + 7, y + fy, 2, 1); }
  }
}

const LOOK = {
  ',': grass, '.': earth, ':': road, d: drift, N: clover,
  '~': brook, j: steppingStone, g: plankBridge,
  '#': crowns, W: (ctx, x, y, tx, ty, room) => treeFront(ctx, x, y, tx, ty, room), V: (ctx, x, y, tx, ty, room) => treeFront(ctx, x, y, tx, ty, room, true),
  m: rockTop, M: rockFace,
  b: blockOf(12), B: blockOf(24),
  T: bigCherry, J: youngCherry, I: weepingCherry,
  O: boulder, Z: bamboo, F: azalea, f: bambooFence,
  q: ash, c: thinAsh, X: ashRoad,
};

// `helpers.floorUnder(room, tx, ty)` says what ground a tile stands on (tileset.js).
export function installBlossomTiles(TILES, helpers) {
  const floor = (ctx, x, y, tx, ty, room) => {
    const under = helpers.floorUnder(room, tx, ty);
    const draw = LOOK[under] ?? grass;
    draw(ctx, x, y, tx, ty, room);
  };
  for (const [letter, look] of Object.entries(LOOK)) {
    const tile = TILES[letter];
    if (!tile) continue;
    const original = tile.draw;
    tile.draw = (ctx, x, y, tx, ty, room) => (isBlossomRoom(room) ? look(ctx, x, y, tx, ty, room, floor) : original(ctx, x, y, tx, ty, room));
  }
}

// --- Soft edges, patches and little things (tileBlend.js) ---
const KINDS = { ',': 'turf', N: 'turf', '.': 'path', ':': 'road', d: 'drift', '~': 'water', j: 'water', g: 'water', q: 'ash', c: 'thinash', X: 'ashroad' };
const BLEND_P = {
  turf: [GRASS], turfHi: GRASS_HI, turfLo: GRASS_LO, flowers: ['#ffd84a', '#9b7ad8', PETAL[0]],
  hi: EARTH_HI, lo: EARTH_LO, crack: '#9a7a52', speck: [EARTH_LO, EARTH_HI, PETAL[1]],
  path: [EARTH], ground: [EARTH], driftwood: '#8a6040', weed: ['#6aa94e', '#5e9e44'], weedHi: '#b6e88c',
  water: WATER, wave: WATER_HI, foam: '#ffffff', troughs: WATER_LO, deep: WATER_LO,
};
export function blossomBlendLook(room) {
  if (!isBlossomRoom(room) || room.softEdges === false || room.indoors) return null;
  // (draft, 7 Dec 2026) Petalford's rooms (`town: 'petalford'`) add their flagstones (petalfordTiles.js).
  // (draft, 15 Dec 2026) Cherrywick (`town: 'cherrywick'`) is Petalford's letters plus its festival path, X, blended like the valley's earth (cherrywickTiles.js).
  const town = room.town === 'cherrywick' ? { ...PETALFORD_KINDS, ...CHERRYWICK_KINDS } : room.town === 'petalford' ? PETALFORD_KINDS : room.town === 'paddy' ? PADDY_KINDS : room.town === 'river' ? RIVER_KINDS : room.town === 'temple' ? TEMPLE_KINDS : room.town === 'pagoda' ? PAGODA_KINDS : {};
  return {
    p: BLEND_P,
    kind: (c) => (c in town ? town[c] : KINDS[c] ?? null),
    naturalWall: () => false,
    isLand: (k) => k === 'turf' || k === 'path' || k === 'road' || k === 'drift' || k === 'ash' || k === 'thinash' || k === 'ashroad' || k === 'flag',
    isWater: (k) => k === 'water',
    floorOf: (r, tx, ty) => {
      const c = r.tiles[ty][tx];
      if (c === 'j' || c === 'g') return '~';
      // A Petalford bridge rail over the river: its water gets the river's patches.
      if (c === 'Q' && (r.town === 'petalford' || r.town === 'cherrywick') && railUnder(r, tx, ty) === '~') return '~';
      return undefined;
    },
    brook: { fringe: GRASS_LO, fringeHi: GRASS, earth: '#8a6040', shade: WATER_LO, edge: '#3e94c0' },
    // Big soft patches: lighter and darker grass, worn and weathered road, deeper and paler drifts.
    patches: {
      water: [WATER_HI, 0.3, WATER_LO, 0.3],
      road: [SETT_HI, 0.16, '#9a8f7e', 0.26, true],
      drift: [CROWN_HI, 0.35, PETAL_DEEP, 0.3],
      ash: [ASH_HI, 0.3, ASH_LO, 0.3], thinash: [ASH[0], 0.3, EARTH_LO, 0.25], ashroad: [ASH_HI, 0.2, '#9a8f7e', 0.2, true],
      ...PETALFORD_PATCHES,
    },
    amplitude: (a, b) => ([a, b].includes('drift') || [a, b].includes('ash') ? 5 : [a, b].includes('road') && [a, b].includes('turf') ? 4 : 0),
    // The trees' blossom bulging past the straight edges of the wall, a shadow under it.
    hedge: room.town === 'temple' ? TEMPLE_HEDGE : { dark: CROWN_DEEP, mid: CROWN[0], light: CROWN[3], top: CROWN[1], topHi: CROWN_HI, topLo: CROWN_DARK },
    lists: { turf: ['petals', 'tuft', 'petals', 'clover', 'flowers', 'petals'], drift: ['petals'], road: ['petals', 'tuft', 'crack'], path: ['petals', 'pebble', 'tuft'], thinash: ['tuft', 'pebble'], ash: ['pebble'] },
    chance: { turf: 0.4, drift: 0.5, road: 0.16, path: 0.24, thinash: 0.2, ash: 0.06 },
    stamps: () => ({
      // A little heap of petals, three or four together.
      petals(ctx, x, y, r) {
        const n = 3 + Math.floor(r * 3);
        for (let i = 0; i < n; i++) {
          const a = r * 40 + i * 2.1;
          const bx = Math.round(x + Math.cos(a) * (1 + i));
          const by = Math.round(y + Math.sin(a) * (1 + i * 0.6));
          px(ctx, PETAL[(i + Math.floor(r * 4)) % 4], bx, by, 2, 1);
          if (i % 2) px(ctx, PETAL_DEEP, bx, by + 1, 1, 1);
        }
      },
    }),
  };
}

// --- Frost and drifts painted over the finished picture (Room.renderBackground) ---
//
// `frost`: a list of { x, y, w, h } tile boxes where the cold has got into the shade. Each box's
// edge is ragged (it wanders a tile or so in and out), and its rime fades out at the edge, so it
// reads as a patch, never a rectangle. Grass and road go white-blue with rime, petals in it are
// frozen paler, the brook gets thin ice along its banks and the stepping stones a cap of frost.
//
// `frostEdge: true`: frost also creeps out a tile or two from the foot of every wall of trees and
// rock face that faces north-ish (the side of the room the sun doesn't reach: the ground just
// below a wall's foot in the room's picture), thickest in the corners.
//
// Both are for the shady spots of the valley and for later in the chapter as the cold comes down.
const FROST = [232, 242, 250];
const FROST_DEEP = [200, 220, 238];
const RIME = '#ffffff';
const n2 = (x, y, s) => hash(Math.floor(x), Math.floor(y), s);
function smoothNoise(x, y, scale, salt) {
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

// How frosty a pixel is, 0 to 1.
function frostField(room, frost, edge) {
  const rr = room.area === 'riverroad' && !globalThis.riverRoadDepthOff;
  const PW = room.width * T;
  const PH = room.height * T;
  const field = new Float32Array(PW * PH);
  for (const box of frost) {
    const cx = (box.x + box.w / 2) * T;
    const cy = (box.y + box.h / 2) * T;
    const rx = (box.w / 2) * T + 4;
    const ry = (box.h / 2) * T + 4;
    const x0 = Math.max(0, Math.floor(cx - rx - 24));
    const x1 = Math.min(PW, Math.ceil(cx + rx + 24));
    const y0 = Math.max(0, Math.floor(cy - ry - 24));
    const y1 = Math.min(PH, Math.ceil(cy + ry + 24));
    for (let Y = y0; Y < y1; Y++) {
      for (let X = x0; X < x1; X++) {
        // A rounded box (a superellipse), its rim pushed in and out by noise.
        const dx = Math.abs(X - cx) / rx;
        const dy = Math.abs(Y - cy) / ry;
        // (polish A, 13 Dec 2026) On the River Road a rounder patch (a power of 2.4, not 4), so a box at a room's
        // edge or by a house never shows a straight side.
        const r = rr ? (dx ** 2.4 + dy ** 2.4) ** (1 / 2.4) : (dx ** 4 + dy ** 4) ** 0.25;
        const wob = (smoothNoise(X, Y, 14, 41) - 0.5) * 0.5 + (smoothNoise(X, Y, 5, 43) - 0.5) * 0.18;
        const v = Math.max(0, Math.min(1, (1.08 - r + wob) / 0.3));
        const i = Y * PW + X;
        if (v > field[i]) field[i] = v;
      }
    }
  }
  if (edge) {
    const wall = (c) => c === 'W' || c === 'V' || c === 'M';
    for (let ty = 0; ty < room.height - 1; ty++) {
      for (let tx = 0; tx < room.width; tx++) {
        if (!wall(at(room, tx, ty)) || wall(at(room, tx, ty + 1))) continue;
        const top = (ty + 1) * T;
        for (let X = tx * T - 8; X < tx * T + T + 8; X++) {
          if (X < 0 || X >= PW) continue;
          const reach = 10 + smoothNoise(X, ty, 9, 47) * 18;
          for (let k = 0; k < reach + 6 && top + k < PH; k++) {
            const v = Math.max(0, Math.min(1, (reach - k) / 8)) * (X < tx * T || X >= tx * T + T ? 0.6 : 1);
            const i = (top + k) * PW + X;
            if (v > field[i]) field[i] = v;
          }
        }
      }
    }
  }
  return field;
}

// A box blur, three times over (near enough a Gaussian), in place.
function blurField(field, PW, PH, r) {
  const tmp = new Float32Array(field.length);
  const n = 2 * r + 1;
  for (let pass = 0; pass < 3; pass++) {
    for (let Y = 0; Y < PH; Y++) {
      const row = Y * PW;
      let s = 0;
      for (let k = -r; k <= r; k++) s += field[row + Math.max(0, Math.min(PW - 1, k))];
      for (let X = 0; X < PW; X++) {
        tmp[row + X] = s / n;
        s += field[row + Math.min(PW - 1, X + r + 1)] - field[row + Math.max(0, X - r)];
      }
    }
    for (let X = 0; X < PW; X++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += tmp[Math.max(0, Math.min(PH - 1, k)) * PW + X];
      for (let Y = 0; Y < PH; Y++) {
        field[Y * PW + X] = s / n;
        s += tmp[Math.min(PH - 1, Y + r + 1) * PW + X] - tmp[Math.max(0, Y - r) * PW + X];
      }
    }
  }
}

const RR_BUILT = new Set(['a', 'w', '8', '6', 'D', 'e', '7']);
export function paintBlossomExtras(ctx, room) {
  if (!isBlossomRoom(room)) return;
  raggedDrops(ctx, room);
  paddyShade(ctx, room);
  riverAfterTiles(ctx, room);
  templeShade(ctx, room);
  const frost = room.frost ?? [];
  if (!frost.length && !room.frostEdge) return;
  const PW = room.width * T;
  const PH = room.height * T;
  const field = frostField(room, frost, room.frostEdge);
  // (draft, 13 Dec 2026) On the River Road the frost's field is blurred, so the creep from a wall's foot has no
  // straight top or side (it read as a pale box beside each step of trees), and it keeps off the trunks (W).
  const rrFrost = room.area === 'riverroad' && !globalThis.riverRoadDepthOff;
  if (rrFrost) blurField(field, PW, PH, 5);
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  // (draft, 12 Dec 2026) In the Temple Woods the frost keeps off the canopy pixel by pixel, not tile by tile.
  const canopy = room.town === 'temple' ? templeCanopyMask(room) : null;
  const skipTree = (c, i) => (canopy ? canopy[i] === 1 : c === '#' || (rrFrost && (c === 'W' || c === 'V')));
  for (let Y = 0; Y < PH; Y++) {
    for (let X = 0; X < PW; X++) {
      const i = Y * PW + X;
      let v = field[i];
      if (v <= 0.02) continue;
      const c = room.tileAt(Math.floor(X / T), Math.floor(Y / T));
      if (c === '_' || skipTree(c, i)) continue;
      // (draft, 6 Dec 2026) The river's water gets its ice from riverIce (riverTiles.js).
      if (isRiverWet(room, c)) continue;
      // (draft, 7 Dec 2026) A paddy's water gets its ice from paddyIce (paddyTiles.js), in the corners only.
      const q = i * 4;
      const r = d[q];
      const g = d[q + 1];
      const b = d[q + 2];
      if (c === '$' && room.town === 'paddy' && b > r + 25) continue;
      // (draft, 8 Dec 2026) The Temple Woods' spring gets its ice from templeIce (templeWoodsTiles.js).
      if ((c === '~' || c === 'u') && room.town === 'temple') continue;
      const blueish = b > r + 20 && b > g;
      const pinkish = r > 220 && g < 210 && b > 150;
      // On water: only thin ice near the bank (where it's frostiest); on stones and land: rime.
      if (c === '~' || c === '$') {
        if (v < 0.75) continue;
        v = (v - 0.75) * 3;
      }
      // Mottled in soft little blobs (never pixel noise), so it reads as rime lying on the ground;
      // on the water it's a smooth skin of ice.
      const speck = c === '~' || c === '$' ? 0.6 : smoothNoise(X, Y, 3, 49) * 0.7 + smoothNoise(X, Y, 9, 50) * 0.3;
      // (polish A, 13 Dec 2026) On the River Road a roof or a house front only takes a light rime, so the frost
      // creeping from the trees doesn't lie over the houses like a pale sheet.
      const onHouse = rrFrost && RR_BUILT.has(c) ? 0.35 : 1;
      const amount = Math.min(1, v * (0.45 + speck * 0.55)) * (blueish ? 0.75 : 0.82) * (canopy && canopy[i] === 2 ? 0.3 : 1) * onHouse;
      const target = pinkish ? [238, 220, 232] : speck < 0.3 ? FROST_DEEP : FROST;
      d[q] = r + (target[0] - r) * amount;
      d[q + 1] = g + (target[1] - g) * amount;
      d[q + 2] = b + (target[2] - b) * amount;
    }
  }
  ctx.putImageData(img, 0, 0);
  // Crystals catching the light, thickest where the frost is.
  ctx.fillStyle = RIME;
  for (let Y = 1; Y < PH - 1; Y += 3) {
    for (let X = 1; X < PW - 1; X += 3) {
      const v = field[Y * PW + X];
      if (v < 0.5 || n2(X, Y, 53) > v * 0.07) continue;
      const c = room.tileAt(Math.floor(X / T), Math.floor(Y / T));
      if (c === '_' || skipTree(c, Y * PW + X) || c === '~' || c === '$' || isRiverWet(room, c)) continue;
      ctx.fillRect(X, Y, 1, 1);
      if (n2(X, Y, 54) < 0.3) { ctx.fillRect(X - 1, Y, 3, 1); ctx.fillRect(X, Y - 1, 1, 3); }
    }
  }
  // (draft, 7 Dec 2026) The Paddy Steps: ice in the corners of the paddies and channels, petals frozen in it.
  paddyIce(ctx, room, field);
  riverIce(ctx, room, field);
  templeIce(ctx, room, field);
}

// Where the land ends at open air (a ravine, the overlook), its edge isn't ruled straight: the
// grass gives way a pixel or three here and there (cleared, so the view shows through), with a
// darker lip of turf along the new edge and a crumb of earth under it. drawDrops (tileset.js) then
// adds the rock under the edge and the shadow beside it.
const isAir = (c) => c === '_';
const LIP = '#5e8a44';
const LIP_EARTH = '#8a6040';
function raggedDrops(ctx, room) {
  // (draft, 8 Dec 2026) Not on the pagoda's top floor: its roofs end in eaves (templeWoodsTiles.js).
  if (room.town === 'pagoda') return;
  const bit = (X, Y, w, h) => ctx.clearRect(X, Y, w, h);
  for (let ty = 0; ty < room.height; ty++) {
    for (let tx = 0; tx < room.width; tx++) {
      const c = at(room, tx, ty);
      if (c == null || isAir(c) || c === 'g' || c === '#' || c === 'f') continue;
      const x = tx * T;
      const y = ty * T;
      for (const side of [-1, 1]) {
        if (!isAir(at(room, tx + side, ty))) continue;
        for (let r = 0; r < T; r++) {
          const Y = y + r;
          const inset = Math.round(smoothNoise(Y, tx * 2 + (side > 0 ? 1 : 0), 6, 71) * 3.4);
          const edgeX = side < 0 ? x + inset : x + T - 1 - inset;
          if (inset > 0) bit(side < 0 ? x : x + T - inset, Y, inset, 1);
          px(ctx, LIP, edgeX, Y, 1, 1);
          if (n2(edgeX, Y, 72) < 0.3) px(ctx, LIP_EARTH, edgeX, Y, 1, 1);
        }
      }
      // The far edge (open air above it on the screen): a ragged crest of grass, lit along the top.
      if (isAir(at(room, tx, ty - 1))) {
        // (polish A, 13 Dec 2026) On the River Road the brow is rounded: the grass a shade darker for a few pixels
        // under the crest (it curves away), and blades and tufts stand up against the sky along it, so the land
        // doesn't just stop in a thin lit line.
        const brow = room.area === 'riverroad';
        for (let i = 0; i < T; i++) {
          const X = x + i;
          const dip = Math.round(smoothNoise(X, ty, 5, 73) * 2.6);
          if (dip > 0) bit(X, y, 1, dip);
          if (brow) {
            const deep = 2 + Math.round(smoothNoise(X, ty, 4, 74) * 3);
            ctx.fillStyle = 'rgba(40, 80, 30, 0.22)';
            ctx.fillRect(X, y + dip + 1, 1, deep);
            ctx.fillStyle = 'rgba(40, 80, 30, 0.14)';
            ctx.fillRect(X, y + dip + 1 + deep, 1, 2);
            const tuft = n2(X, ty, 75);
            if (tuft < 0.22) {
              const h = 1 + Math.floor(n2(X, ty, 76) * 3);
              px(ctx, tuft < 0.08 ? BLADE[0] : GRASS_LO, X, y + dip - h, 1, h);
              px(ctx, BLADE[1], X, y + dip - h, 1, 1);
            }
          }
          px(ctx, GRASS_HI, X, y + dip, 1, 1);
        }
      }
    }
  }
}

// The rim of the land where it drops away to open air: drawDrops (tileset.js) gives blossom rooms
// the warm rock and grass lip of the bright regions.
export const blossomDrops = (room) => isBlossomRoom(room);
