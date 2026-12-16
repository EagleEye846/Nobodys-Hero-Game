// Depth for the River Road (chapter 7, area 9: rr_1 to rr_6) (draft, 13 December 2026).
//
// The River Road is drawn in tiles: cherry crowns, banks, the old stone road, a pond, houses, all square at the
// tile corners, so the edges went down the rooms in little stairs and a knoll read as a pasted plus sign. Like
// chapter 6's rock (ch6Depth.js), this pass goes over the finished picture of a room once (after tileBlend.js and
// the blossom extras, before the light). It knows the tile letters, and it works by moving and shading the pixels
// the tiles already drew, so the blossom, the grass and the setts keep their own look:
//
//  - the wall of cherries: the square corners where the crowns meet the grass are rounded off (the grass painted
//    back into an outside corner, blossom filled into an inside one), so a stair of tiles reads as one curving
//    edge; where a row of trunks (W) ends beside open ground, the blossom hangs down over its end and the box of
//    shade under it is rounded off; a soft shadow lies on the grass under and beside the trees;
//  - banks and knolls (b / B): drawn again as one mound: the outline rounded, its top lit on the side toward
//    the sun (top left) and shaded away from it, a broken dark edge at the back, a lit lip at the front, an earth
//    riser in soil and roots (not bricks) that turns lit or dark as the edge curves round, grass hanging over it,
//    and a shadow at its foot and off its east side;
//  - the road, the paths and the flagstones: the stair-step corners where they meet the grass rounded off too;
//  - water (the tea stall's pond): its corners rounded, a shore line drawn all round again, the water shaded
//    under the bank and the grass darkening toward it;
//  - houses and walls: a contact shadow along the foot of a house and down its east side;
//  - props: a small soft shadow where each standing thing touches the ground (a crate, a post, a bench), so
//    nothing looks pasted on. (Folk, things that come and go with the story, and decor are left alone.)
//
// Only the picture changes: no tile's letter, solidity or height moves, and no prop.
// `globalThis.riverRoadDepthOff = true` paints the rooms as they were (tools/_roomStill.html?rrold=1).

import { TILE_SIZE as T } from '../config.js';
import { TILES, floorUnder } from './tileset.js';

export const riverRoadDepthOn = (room) => Boolean(room && !room.indoors && room.area === 'riverroad'
  && room.tileLook === 'blossom' && room.softEdges !== false && !globalThis.riverRoadDepthOff);

// --- Noise ---
function h2(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = (t) => t * t * (3 - 2 * t);
function n1(v, s, scale) {
  const f = v / scale;
  const i = Math.floor(f);
  const u = smooth(f - i);
  return h2(i, 0, s) * (1 - u) + h2(i + 1, 0, s) * u;
}
function n2(X, Y, s, scale) {
  const fx = X / scale;
  const fy = Y / scale;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const ux = smooth(fx - ix);
  const uy = smooth(fy - iy);
  const a = h2(ix, iy, s) + (h2(ix + 1, iy, s) - h2(ix, iy, s)) * ux;
  const b = h2(ix, iy + 1, s) + (h2(ix + 1, iy + 1, s) - h2(ix, iy + 1, s)) * ux;
  return a + (b - a) * uy;
}

// The normal curve's running total (for the soft brush below).
function phi(z) {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
  return 0.5 * (1 + (z < 0 ? -e : e));
}

// --- Colours (the blossom look's own, blossomTiles.js) ---
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const CROWN = ['#f4b2cc', '#f7c2d6', '#ee9fbf', '#fbd3e1'].map(rgb);
const CROWN_DARK = rgb('#c9729a');
const CROWN_DEEP = rgb('#a65a80');
const CROWN_HI = rgb('#fff0f5');
const GRASS = rgb('#8fcf68');
const GRASS_HI = rgb('#a9e07f');
const BLADE = [rgb('#6aa94e'), rgb('#b6e88c')];
const GRASS_LO = rgb('#72b356');
const GRASS_DEEP = rgb('#5e9e44');
const BANK_EDGE = rgb('#4a6a32');
const BANK_LIT = rgb('#c2f09a');
const EARTH = ['#6e4a30', '#86603f', '#9a6e48', '#ab7f55'].map(rgb);
const PEBBLE = [rgb('#c6bfb6'), rgb('#8e877f')];
const ROOT = rgb('#4e3424');
const SHORE = rgb('#3e94c0');
const WATER_LO = rgb('#4ea6d0');
const MUD = rgb('#7a5638');
const FROST = [232, 242, 250];
const FROST_DEEP = [200, 220, 238];
const PETALS = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'].map(rgb);
// The hedge clumps tileBlend.js hangs off the crowns, by their exact colours.
const pack = (c) => (c[0] << 16) | (c[1] << 8) | c[2];
const CROWN_SET = new Set([...CROWN, CROWN_DARK, CROWN_DEEP, CROWN_HI].map(pack));

const mul = (d, i, f) => { d[i] *= f; d[i + 1] *= f; d[i + 2] *= f; };
const put = (d, i, c) => { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
const mix = (d, i, c, a) => { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; };

// What a tile is, for this pass.
const K = { AIR: 0, CAN: 1, FRONT: 2, TURF: 3, ROAD: 4, PATH: 5, FLAG: 6, WATER: 7, BANK: 8, X: 9 };
const groundKind = (c) => (c === ',' || c === 'N' || c === 'd' ? K.TURF : c === ':' ? K.ROAD : c === '.' ? K.PATH : c === 'n' ? K.FLAG : -1);
const isGround = (k) => k === K.TURF || k === K.ROAD || k === K.PATH || k === K.FLAG;
// Houses and walls that get a contact shadow at their foot (not fences, bushes or boulders: they draw their own).
const BUILT = new Set(['a', 'w', '8', '6', 'D', 'e', '7']);

// Tiles round a tile, nearest first (for borrowing a clean picture of the same ground).
const OFFS = [];
for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (dx || dy) OFFS.push([dx, dy]);
OFFS.sort((a, b) => a[0] * a[0] + a[1] * a[1] - (b[0] * b[0] + b[1] * b[1]));

// Where a prop's picture touches the ground: the columns with something in its bottom two rows.
const FEET = new WeakMap();
function feetOf(sprite) {
  let feet = FEET.get(sprite);
  if (feet) return feet;
  const w = sprite.width;
  const h = sprite.height;
  feet = new Uint8Array(w);
  try {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = Math.min(2, h);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(sprite, 0, Math.min(2, h) - h);
    const a = x.getImageData(0, 0, w, c.height).data;
    for (let i = 0; i < w; i++) for (let r = 0; r < c.height; r++) if (a[(r * w + i) * 4 + 3] > 96) feet[i] = 1;
  } catch { /* a picture we can't read: no shadow */ }
  FEET.set(sprite, feet);
  return feet;
}

export function riverRoadDepth(ctx, room) {
  if (!riverRoadDepthOn(room)) return;
  const W = room.width;
  const H = room.height;
  const PW = W * T;
  const PH = H * T;
  if (!PW || !PH) return;
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const src = d.slice();
  const ix = (X, Y) => (Y * PW + X) * 4;
  const inPic = (X, Y) => X >= 0 && Y >= 0 && X < PW && Y < PH;
  const inside = (tx, ty) => tx >= 0 && ty >= 0 && tx < W && ty < H;

  // --- What each tile is, and what ground is painted on it ---
  const kind = new Uint8Array(W * H);
  const ground = new Array(W * H);
  const raiseOf = new Uint8Array(W * H);
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      const c = room.tiles[ty][tx];
      const tile = TILES[c];
      let k = K.X;
      let g = c;
      if (c === '_') k = K.AIR;
      else if (c === '#') k = K.CAN;
      else if (c === 'W' || c === 'V') k = K.FRONT;
      else if (c === '~') k = K.WATER;
      else if (tile?.raise) { k = K.BANK; g = floorUnder(room, tx, ty); raiseOf[ty * W + tx] = tile.raise; }
      else {
        if (tile?.standing) g = floorUnder(room, tx, ty);
        const gk = groundKind(g);
        if (gk >= 0) k = gk;
      }
      kind[ty * W + tx] = k;
      ground[ty * W + tx] = g;
    }
  }
  // (Off the edge of the room, the nearest tile goes on.)
  const kc = (tx, ty) => kind[Math.max(0, Math.min(H - 1, ty)) * W + Math.max(0, Math.min(W - 1, tx))];
  const letterAt = (tx, ty) => room.tiles[Math.max(0, Math.min(H - 1, ty))][Math.max(0, Math.min(W - 1, tx))];
  const tileKind = (X, Y) => kind[Math.floor(Y / T) * W + Math.floor(X / T)];

  // The pixels a bank's raised top and its front cover, as the tiles drew it.
  const banked = new Uint8Array(PW * PH);
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      const R = raiseOf[ty * W + tx];
      if (!R) continue;
      for (let Y = Math.max(0, ty * T - R); Y < ty * T + T; Y++) banked.fill(1, Y * PW + tx * T, Y * PW + tx * T + T);
    }
  }
  const isCrownPx = (arr, i) => CROWN_SET.has((arr[i] << 16) | (arr[i + 1] << 8) | arr[i + 2]);

  // A clean picture of a ground: the same spot in a nearby tile of the same letter (whole tiles away, so the
  // pattern lines up), from one with the same ground all round it if there is one (no edges copied in).
  const interior = (tx, ty) => {
    const k = kind[ty * W + tx];
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => inside(tx + a, ty + b) && kind[(ty + b) * W + tx + a] === k);
  };
  const sample = (X, Y, ok) => {
    const tx = Math.floor(X / T);
    const ty = Math.floor(Y / T);
    let fallback = -1;
    for (const [dx, dy] of OFFS) {
      const sx = tx + dx;
      const sy = ty + dy;
      if (!inside(sx, sy) || !ok(sx, sy)) continue;
      const SX = X + dx * T;
      const SY = Y + dy * T;
      if (banked[SY * PW + SX]) continue;
      const j = ix(SX, SY);
      if (interior(sx, sy)) return j;
      if (fallback < 0) fallback = j;
    }
    return fallback;
  };
  const sameGround = (g) => (sx, sy) => ground[sy * W + sx] === g && kind[sy * W + sx] !== K.BANK && isGround(kind[sy * W + sx]);
  const copyFrom = (i, j) => { d[i] = src[j]; d[i + 1] = src[j + 1]; d[i + 2] = src[j + 2]; d[i + 3] = src[j + 3]; };
  const groundBack = (X, Y, g) => {
    const j = sample(X, Y, sameGround(g));
    if (j >= 0) copyFrom(ix(X, Y), j);
    return j >= 0;
  };

  // How much of the ground round a pixel is in a region (0 to 1): its 0.5 line is the region's outline with the
  // corners rounded off.
  // The same with a soft round brush (a Gaussian of width `sigma`, worked out exactly over the tiles, so the
  // outline it gives is a smooth curve, not steps): rounder corners than the box.
  const gaussIn = (X, Y, sigma, weight) => {
    const cx = X + 0.5;
    const cy = Y + 0.5;
    const tx0 = Math.floor((cx - 3 * sigma) / T);
    const tx1 = Math.floor((cx + 3 * sigma) / T);
    const ty0 = Math.floor((cy - 3 * sigma) / T);
    const ty1 = Math.floor((cy + 3 * sigma) / T);
    let s = 0;
    const gx = [];
    let prev = phi((tx0 * T - cx) / sigma);
    for (let tx = tx0; tx <= tx1; tx++) { const next = phi(((tx + 1) * T - cx) / sigma); gx.push(next - prev); prev = next; }
    let py = phi((ty0 * T - cy) / sigma);
    for (let ty = ty0; ty <= ty1; ty++) {
      const ny = phi(((ty + 1) * T - cy) / sigma);
      const gy = ny - py;
      py = ny;
      if (gy < 1e-4) continue;
      for (let tx = tx0; tx <= tx1; tx++) {
        const w = weight(tx, ty);
        if (w) s += w * gy * gx[tx - tx0];
      }
    }
    return s;
  };

  // Round the square corners of a region of tiles. Outside corners (the region's tile with `cutTo` ground on
  // both sides and across the corner) are cut back; inside corners (a tile that `growsInto`, with the region on
  // both sides of the corner) are filled. Calls back for each pixel that changes; returns the masks.
  const roundCorners = ({ isIn, cutTo, growsInto, weight, sigma, amp, seed, scale = 3.5, onCut, onGrow, skip }) => {
    const cut = new Uint8Array(PW * PH);
    const grown = new Uint8Array(PW * PH);
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const me = isIn(tx, ty);
        const canGrow = !me && growsInto(tx, ty);
        if (!me && !canGrow) continue;
        for (const [qx, qy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          let mode = 0;
          if (me && cutTo(tx + qx, ty) && cutTo(tx, ty + qy) && cutTo(tx + qx, ty + qy)) mode = 1;
          else if (canGrow && isIn(tx + qx, ty) && isIn(tx, ty + qy)) mode = 2;
          if (!mode) continue;
          const lx0 = qx < 0 ? 0 : T / 2;
          const ly0 = qy < 0 ? 0 : T / 2;
          for (let ly = ly0; ly < ly0 + T / 2; ly++) {
            for (let lx = lx0; lx < lx0 + T / 2; lx++) {
              const X = tx * T + lx;
              const Y = ty * T + ly;
              const p = Y * PW + X;
              if (skip?.(p)) continue;
              const v = gaussIn(X, Y, sigma, weight) + (n2(X, Y, seed, scale) * 0.65 + n2(X, Y, seed + 1, scale / 2) * 0.35 - 0.5) * amp;
              if (mode === 1 && v < 0.5) { cut[p] = 1; onCut?.(X, Y, tx, ty, qx, qy); }
              if (mode === 2 && v >= 0.5) { grown[p] = 1; onGrow?.(X, Y, tx, ty, qx, qy); }
            }
          }
        }
      }
    }
    return { cut, grown };
  };

  // Clean grass for a mound's top, in the blossom grass's colours: big soft lighter and darker patches, blades
  // and a few fallen petals (copying tiles in would bring their seams and edges with them).
  const grassAt = (i, X, Y) => {
    put(d, i, GRASS);
    const v = n2(X, Y, 301, 11) * 0.7 + n2(X, Y, 302, 5) * 0.3;
    if (v > 0.66) mix(d, i, GRASS_HI, 0.35);
    else if (v < 0.34) mix(d, i, GRASS_LO, 0.35);
    // Blades: a dark one two pixels tall, a light one a pixel.
    if (h2(X, Y, 303) < 0.026 || h2(X, Y - 1, 303) < 0.026) put(d, i, BLADE[0]);
    else if (h2(X, Y, 305) < 0.022) put(d, i, BLADE[1]);
    else if (h2(X, Y, 306) < 0.008) put(d, i, PETALS[Math.floor(h2(X, Y, 304) * 4)]);
  };

  // ================= 1. The wall of cherries: rounded corners =================
  const canMap = new Uint8Array(PW * PH); // the trees, as finally painted (crowns, fronts, blossom added)
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
    const k = kind[ty * W + tx];
    if (k === K.CAN || k === K.FRONT) for (let Y = ty * T; Y < ty * T + T; Y++) canMap.fill(1, Y * PW + tx * T, Y * PW + tx * T + T);
  }
  const canopy = roundCorners({
    isIn: (tx, ty) => kc(tx, ty) === K.CAN,
    cutTo: (tx, ty) => isGround(kc(tx, ty)),
    growsInto: (tx, ty) => inside(tx, ty) && isGround(kind[ty * W + tx]),
    weight: (tx, ty) => { const k = kc(tx, ty); return k === K.CAN || k === K.FRONT || k === K.AIR ? 1 : k === K.X ? 0.5 : 0; },
    sigma: 7, amp: 0.34, seed: 101,
    skip: (p) => banked[p] === 1,
    onCut: (X, Y, tx, ty, qx) => {
      // The grass (or road) from beside the corner.
      if (groundBack(X, Y, ground[ty * W + tx + qx])) canMap[Y * PW + X] = 0;
    },
    onGrow: (X, Y) => {
      const j = sample(X, Y, (sx, sy) => kind[sy * W + sx] === K.CAN);
      if (j >= 0) { copyFrom(ix(X, Y), j); canMap[Y * PW + X] = 1; }
    },
  });
  // The new edges get the crowns' dark rim (deepest underneath), and stray clumps of blossom left hanging off
  // a cut corner go.
  {
    const { cut, grown } = canopy;
    for (let Y = 1; Y < PH - 1; Y++) {
      for (let X = 1; X < PW - 1; X++) {
        const p = Y * PW + X;
        if (canMap[p] && (grown[p] || cut[p + PW] || cut[p - 1] || cut[p + 1] || grown[p - PW] || grown[p - 1] || grown[p + 1])) {
          if (!canMap[p + PW]) put(d, p * 4, CROWN_DEEP);
          else if (!canMap[p - 1] || !canMap[p + 1]) put(d, p * 4, CROWN_DARK);
          else if (!canMap[p - PW] && grown[p]) put(d, p * 4, CROWN[3]);
        }
      }
    }
    // (Within four pixels of a cut: the cut pixels' neighbourhoods marked once.)
    const nearCut = new Uint8Array(PW * PH);
    for (let p = 0; p < PW * PH; p++) {
      if (!cut[p]) continue;
      const X = p % PW;
      const Y = (p - X) / PW;
      for (let k = Math.max(0, Y - 4); k <= Math.min(PH - 1, Y + 4); k++) nearCut.fill(1, k * PW + Math.max(0, X - 4), k * PW + Math.min(PW, X + 5));
    }
    for (let p = 0; p < PW * PH; p++) {
      if (!nearCut[p] || canMap[p] || banked[p]) continue;
      const X = p % PW;
      const Y = (p - X) / PW;
      if (!isGround(tileKind(X, Y)) || !isCrownPx(d, p * 4)) continue;
      groundBack(X, Y, ground[Math.floor(Y / T) * W + Math.floor(X / T)]);
    }
  }

  // ================= 2. Where a row of trunks ends: the blossom hangs down over its end =================
  const disc = (cx, cy, r, colour, ok) => {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + r * 0.6) continue;
        const X = cx + x;
        const Y = cy + y;
        if (!inPic(X, Y) || !ok(X, Y)) continue;
        put(d, ix(X, Y), colour);
        canMap[Y * PW + X] = 1;
      }
    }
  };
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.FRONT) continue;
      const openBelow = isGround(kc(tx, ty + 1));
      for (const side of [-1, 1]) {
        const nk = kc(tx + side, ty);
        if (!isGround(nk)) continue;
        const g = ground[ty * W + Math.max(0, Math.min(W - 1, tx + side))];
        const edgeX = side < 0 ? tx * T : tx * T + T - 1;
        // The bottom corner of the shade rounded off, the ground from beside it painted back.
        if (openBelow) {
          const rc = 7;
          for (let a = 0; a < rc; a++) {
            for (let b = 0; b < rc; b++) {
              if (Math.hypot(rc - a - 0.5, rc - b - 0.5) <= rc + (h2(a, b, tx * 7 + ty) - 0.5) * 1.2) continue;
              const X = edgeX - side * a;
              const Y = ty * T + T - 1 - b;
              if (banked[Y * PW + X]) continue;
              if (groundBack(X, Y, g)) canMap[Y * PW + X] = 0;
            }
          }
        }
        // Clumps of blossom down the end, the lowest smallest, each with its dark underside and a lit speck.
        const ok = (X, Y) => !banked[Y * PW + X] && (tileKind(X, Y) !== K.X);
        const clumps = 2 + (h2(tx, ty, 201 + side) < 0.5 ? 1 : 0);
        for (let i = 0; i < clumps; i++) {
          const cy = ty * T + 2 + i * 4 + Math.floor(h2(tx, ty, 210 + i) * 2);
          const cx = edgeX + side * (i === clumps - 1 ? 0 : 1) - side * Math.floor(h2(tx, ty, 220 + i) * 2);
          const r = i === clumps - 1 ? 2 : 3;
          disc(cx, cy + 1, r + 1, CROWN_DEEP, ok);
          disc(cx, cy, r, CROWN[(tx + i) % 4], ok);
          disc(cx - 1, cy - 1, Math.max(1, r - 2), CROWN[3], ok);
          if (inPic(cx - 1, cy - 2) && ok(cx - 1, cy - 2)) put(d, ix(cx - 1, cy - 2), CROWN_HI);
        }
      }
    }
  }

  // ================= 2b. Long rows of trunks: no ruler-straight lines =================
  // (13 Dec 2026, leftovers) A run of W tiles drew the same scallops and the same foot on every tile, so a long row
  // of trees read as a ruled band: a straight seam under the crowns and a straight foot on the grass. Along every
  // front with open ground below: clumps of blossom hang down over the seam at uneven spacing, a few sprays hang
  // lower than the foot (their shade follows in step 6), and in places the grass grows up a little over the foot.
  const frontOk = (X, Y) => { const k = tileKind(X, Y); return !banked[Y * PW + X] && (k === K.FRONT || k === K.CAN); };
  const sprayOk = (X, Y) => { const k = tileKind(X, Y); return !banked[Y * PW + X] && k !== K.X && k !== K.AIR && k !== K.WATER; };
  const clump = (cx, cy, r, shade, ok) => {
    disc(cx, cy + 1, r + 1, CROWN_DEEP, ok);
    disc(cx, cy, r, CROWN[shade % 4], ok);
    disc(cx - 1, cy - 1, Math.max(1, r - 2), CROWN[3], ok);
    if (inPic(cx - 1, cy - 2) && ok(cx - 1, cy - 2)) put(d, ix(cx - 1, cy - 2), CROWN_HI);
  };
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.FRONT || !isGround(kc(tx, ty + 1)) || ty + 1 >= H) continue;
      const foot = ty * T + T;
      // Over the seam under the crowns: two or three clumps, placed unevenly.
      const tops = 2 + (h2(tx, ty, 241) < 0.45 ? 1 : 0);
      for (let i = 0; i < tops; i++) {
        const cx = tx * T + Math.floor(((i + h2(tx, ty, 242 + i) * 0.9) / tops) * T);
        const cy = ty * T + Math.floor(h2(tx, ty, 246 + i) * 5);
        clump(cx, cy, 2 + (h2(tx, ty, 250 + i) < 0.45 ? 1 : 0), tx + i, frontOk);
      }
      // The grass growing up over the foot in places, a ragged edge of blades.
      const g = ground[(ty + 1) * W + tx];
      for (let lx = 0; lx < T; lx++) {
        const X = tx * T + lx;
        const up = Math.round((n1(X, ty * 13 + 5, 6) - 0.5) * 7 + (h2(X, ty, 255) - 0.5) * 1.6);
        // Where it does, the hedge of blossom tileBlend.js hung along the foot (a ruled line of clumps on the
        // grass) is cleared back too, so the foot comes and goes.
        if (up > 0) {
          for (let Y = foot; Y < foot + 6; Y++) {
            if (!inPic(X, Y) || banked[Y * PW + X] || !isCrownPx(d, ix(X, Y))) continue;
            if (groundBack(X, Y, g)) canMap[Y * PW + X] = 0;
          }
        }
        for (let k = 0; k < up && k < 3; k++) {
          const Y = foot - 1 - k;
          if (!inPic(X, Y) || banked[Y * PW + X]) continue;
          if (groundBack(X, Y, g)) {
            canMap[Y * PW + X] = 0;
            if (k === Math.min(up, 3) - 1 && h2(X, Y, 256) < 0.5) put(d, ix(X, Y), BLADE[h2(X, Y, 257) < 0.7 ? 0 : 1]);
          }
        }
      }
      // Sprays hanging lower than the foot, where the grass hasn't come up.
      const sprays = 1 + (h2(tx, ty, 260) < 0.5 ? 1 : 0);
      for (let i = 0; i < sprays; i++) {
        const cx = tx * T + 2 + Math.floor(h2(tx, ty, 262 + i) * 12);
        if (n1(cx, ty * 13 + 5, 6) > 0.5) continue;
        const cy = foot + 1 + Math.floor(h2(tx, ty, 266 + i) * 4);
        clump(cx, cy, 2 + (h2(tx, ty, 270 + i) < 0.35 ? 1 : 0), tx + i + 1, sprayOk);
      }
    }
  }

  // ================= 3. The road, paths and flagstones: rounded corners against the grass =================
  const step3 = new Uint8Array(PW * PH); // (polish A: which pixels this step changed, for 3b)
  for (const [k, seed] of [[K.ROAD, 131], [K.PATH, 137], [K.FLAG, 139]]) {
    const changed = [];
    roundCorners({
      isIn: (tx, ty) => kc(tx, ty) === k,
      cutTo: (tx, ty) => kc(tx, ty) === K.TURF,
      growsInto: (tx, ty) => inside(tx, ty) && kind[ty * W + tx] === K.TURF,
      weight: (tx, ty) => (kc(tx, ty) === k ? 1 : 0),
      sigma: 6, amp: 0.3, seed, scale: 3,
      skip: (p) => banked[p] === 1,
      onCut: (X, Y, tx, ty, qx) => { if (groundBack(X, Y, ground[ty * W + tx + qx])) { changed.push(Y * PW + X); step3[Y * PW + X] = 1; } },
      onGrow: (X, Y, tx, ty, qx) => { if (groundBack(X, Y, ground[ty * W + tx + qx])) { changed.push(Y * PW + X); step3[Y * PW + X] = 1; } },
    });
    // The new edge: the turf's lip a little dark against the stones, the stones sunk a little at the edge.
    const kindNow = new Map();
    for (const p of changed) kindNow.set(p, true);
    for (const p of changed) {
      const X = p % PW;
      const Y = (p - X) / PW;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!inPic(X + a, Y + b)) continue;
        const q = (Y + b) * PW + X + a;
        if (kindNow.has(q) || banked[q]) continue;
        // Its neighbour across the new edge (on a different ground from the pixel that changed)?
        const mine = d[p * 4] + d[p * 4 + 1] * 2 + d[p * 4 + 2];
        const theirs = d[q * 4] + d[q * 4 + 1] * 2 + d[q * 4 + 2];
        if (Math.abs(mine - theirs) > 60) mul(d, q * 4, 0.93);
      }
    }
  }

  // ================= 3b. Stair-step roads and paths: one smooth edge (draft, 13 Dec 2026, polish A) =================
  // A road or path that runs across the room on the slant is laid in tiles as a stair: a course of setts, then
  // a square step, then the next. Round its corners alone and it still reads as a row of bricks. Here every tile
  // within a tile of such a step is worked out afresh with a wider soft brush over the road's tiles, so each
  // stair melts into one wandering edge, ragged a pixel or two: road painted into the grass where the edge
  // swings out, grass painted back over the setts where it swings in. Only against grass, never into a house,
  // a tree or a bank; straight edges are left alone.
  const stepNear = new Uint8Array(W * H);
  for (const [k, seed, sigma] of [[K.ROAD, 141, 10], [K.PATH, 143, 8]]) {
    stepNear.fill(0);
    let any = false;
    for (let cy = 1; cy < H; cy++) {
      for (let cx = 1; cx < W; cx++) {
        // The 2 x 2 tiles round this tile corner: one or three of them this ground, the rest grass.
        const q = [kc(cx - 1, cy - 1), kc(cx, cy - 1), kc(cx - 1, cy), kc(cx, cy)];
        const n = q.filter((v) => v === k).length;
        if ((n !== 1 && n !== 3) || !q.every((v) => v === k || v === K.TURF)) continue;
        any = true;
        for (let ty = cy - 2; ty <= cy + 1; ty++) for (let tx = cx - 2; tx <= cx + 1; tx++) if (inside(tx, ty)) stepNear[ty * W + tx] = 1;
      }
    }
    if (!any) continue;
    // The road's own setts, laid fresh under every tile here (they run on across tile edges, so a pixel of road
    // painted into the grass must come from the same place on the road, not from a tile over).
    let fresh = null;
    if (k === K.ROAD && TILES[':']?.draw) {
      const c = document.createElement('canvas');
      c.width = PW; c.height = PH;
      const o = c.getContext('2d');
      for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (stepNear[ty * W + tx]) TILES[':'].draw(o, tx * T, ty * T, tx, ty, room);
      fresh = o.getImageData(0, 0, PW, PH).data;
    }
    const changed = [];
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const me = kind[ty * W + tx];
        if (!stepNear[ty * W + tx] || (me !== k && me !== K.TURF)) continue;
        // Anything else round about counts as whatever this tile is, so it pulls neither way.
        const weight = (sx, sy) => { const v = kc(sx, sy); return v === k ? 1 : v === K.TURF ? 0 : me === k ? 1 : 0; };
        // The grass to paint back: this tile's, or the nearest grass tile's.
        let turfG = me === K.TURF ? ground[ty * W + tx] : null;
        if (!turfG) for (const [dx, dy] of OFFS) { if (inside(tx + dx, ty + dy) && kind[(ty + dy) * W + tx + dx] === K.TURF) { turfG = ground[(ty + dy) * W + tx + dx]; break; } }
        const myG = me === k ? ground[ty * W + tx] : (k === K.ROAD ? ':' : '.');
        for (let Y = ty * T; Y < ty * T + T; Y++) {
          for (let X = tx * T; X < tx * T + T; X++) {
            const p = Y * PW + X;
            if (banked[p] || canMap[p]) continue;
            const v = gaussIn(X, Y, sigma, weight) + (n2(X, Y, seed, 4) * 0.6 + n2(X, Y, seed + 1, 2) * 0.4 - 0.5) * 0.12;
            const want = v >= 0.5 ? k : K.TURF;
            if (want === me) {
              // Step 3 rounded this corner its own way: put the tile's own picture back.
              if (step3[p]) copyFrom(p * 4, p * 4);
              continue;
            }
            if (want === k && fresh) {
              const i = p * 4;
              d[i] = fresh[i]; d[i + 1] = fresh[i + 1]; d[i + 2] = fresh[i + 2]; d[i + 3] = 255;
              changed.push(p);
            } else if (groundBack(X, Y, want === k ? myG : turfG)) changed.push(p);
          }
        }
      }
    }
    // The new edge: the turf's lip darker against the stones, as in 3.
    const set = new Set(changed);
    for (const p of changed) {
      const X = p % PW;
      const Y = (p - X) / PW;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!inPic(X + a, Y + b)) continue;
        const q = (Y + b) * PW + X + a;
        if (set.has(q) || banked[q]) continue;
        const mine = d[p * 4] + d[p * 4 + 1] * 2 + d[p * 4 + 2];
        const theirs = d[q * 4] + d[q * 4 + 1] * 2 + d[q * 4 + 2];
        if (Math.abs(mine - theirs) > 60) mul(d, (theirs < mine ? q : p) * 4, 0.9);
      }
    }
  }

  // ================= 3c. Petal drifts (d): soft heaps, no tile edges (draft, 13 Dec 2026, polish A) =================
  // A drift tile drew a pink square that the soft edges then frayed, so it read as a pink stain with a straight
  // side. Here the pink round every drift is taken off again (the grass put back from a clean tile), and the
  // drift is laid afresh as one low heap over all the drift tiles together: an uneven rounded outline, lit along
  // its top, deeper pink on its lower slope, a soft shade on the grass at its foot, loose petals blown round it.
  {
    const dTiles = [];
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (room.tiles[ty][tx] === 'd') dTiles.push([tx, ty]);
    if (dTiles.length) {
      const near = new Uint8Array(W * H);
      for (const [tx, ty] of dTiles) for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) if (inside(x, y)) near[y * W + x] = 1;
      const isD = (sx, sy) => (letterAt(sx, sy) === 'd' ? 1 : 0);
      const fieldAt = (X, Y) => gaussIn(X, Y, 5.5, isD) + (n2(X, Y, 171, 3.5) * 0.6 + n2(X, Y, 172, 1.7) * 0.4 - 0.5) * 0.3;
      const DEEP = rgb('#d8709a');
      for (let ty = 0; ty < H; ty++) {
        for (let tx = 0; tx < W; tx++) {
          if (!near[ty * W + tx] || kind[ty * W + tx] !== K.TURF) continue;
          for (let Y = ty * T; Y < ty * T + T; Y++) {
            for (let X = tx * T; X < tx * T + T; X++) {
              const p = Y * PW + X;
              if (banked[p] || canMap[p]) continue;
              const i = p * 4;
              // The old pink off (grass back from a clean grass tile).
              if (d[i] > 190 && d[i] > d[i + 1] + 25) {
                const j = sample(X, Y, (sx, sy) => kind[sy * W + sx] === K.TURF && room.tiles[sy][sx] !== 'd' && !near[sy * W + sx]);
                if (j >= 0) copyFrom(i, j); else grassAt(i, X, Y);
              }
              const v = fieldAt(X, Y);
              if (v >= 0.4) {
                const up = fieldAt(X, Y - 2);
                const down = fieldAt(X, Y + 2);
                // Every pixel its own petal (so it lies flat, not a ball); the rim thin, the grass showing through.
                // Petals lie thick only in the middle; toward the rim more and more grass shows between them, so
                // it lies flat on the lawn as a scatter, not a ball.
                const r = h2(X, Y, 173);
                if (h2(X, Y, 180) > Math.min(0.8, 0.22 + (v - 0.4) * 1.6)) continue;
                let c = r < 0.3 ? PETALS[2] : r < 0.62 ? PETALS[0] : r < 0.9 ? PETALS[1] : PETALS[3];
                if (down < 0.4) c = r < 0.6 ? DEEP : PETALS[3];
                else if (up < 0.4 && r < 0.5) c = CROWN_HI;
                put(d, i, c);
              } else if (v >= 0.26) {
                // The grass at its foot a little shaded; loose petals round it.
                if (fieldAt(X, Y - 3) > v) mul(d, i, 0.88);
                if (h2(X, Y, 176) < 0.07) put(d, i, PETALS[Math.floor(h2(X, Y, 177) * 4)]);
              } else if (v >= 0.12 && h2(X, Y, 178) < 0.025) put(d, i, PETALS[Math.floor(h2(X, Y, 179) * 4)]);
            }
          }
        }
      }
    }
  }

  // ================= 4. Water: rounded corners, the shore drawn round again =================
  if (kind.includes(K.WATER)) {
    const wet = new Uint8Array(PW * PH);
    for (let Y = 0; Y < PH; Y++) for (let X = 0; X < PW; X++) if (tileKind(X, Y) === K.WATER) wet[Y * PW + X] = 1;
    const wetChange = roundCorners({
      isIn: (tx, ty) => kc(tx, ty) === K.WATER,
      cutTo: (tx, ty) => isGround(kc(tx, ty)),
      growsInto: (tx, ty) => inside(tx, ty) && isGround(kind[ty * W + tx]),
      weight: (tx, ty) => (kc(tx, ty) === K.WATER ? 1 : 0),
      sigma: 6, amp: 0.03, seed: 151, scale: 6,
      skip: (p) => banked[p] === 1,
      onCut: (X, Y, tx, ty, qx) => { if (groundBack(X, Y, ground[ty * W + tx + qx])) wet[Y * PW + X] = 0; },
      onGrow: (X, Y) => {
        const j = sample(X, Y, (sx, sy) => kind[sy * W + sx] === K.WATER);
        if (j >= 0) { copyFrom(ix(X, Y), j); wet[Y * PW + X] = 1; }
      },
    });
    // Near the corners that changed: the shore drawn again (the rest keeps tileBlend's own).
    const nearChange = new Uint8Array(PW * PH);
    for (let p = 0; p < PW * PH; p++) {
      if (!wetChange.cut[p] && !wetChange.grown[p]) continue;
      const X = p % PW;
      const Y = (p - X) / PW;
      for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (inPic(X + a, Y + b)) nearChange[(Y + b) * PW + X + a] = 1;
    }
    // How far each wet pixel is from the shore (up to 4), and which shore it's under.
    const dist = (X, Y, dx, dy) => { for (let k = 1; k <= 4; k++) { const x = X + dx * k; const y = Y + dy * k; if (!inPic(x, y) || !wet[y * PW + x]) return k; } return 9; };
    for (let Y = 0; Y < PH; Y++) {
      for (let X = 0; X < PW; X++) {
        const p = Y * PW + X;
        const i = p * 4;
        if (!nearChange[p]) continue;
        if (wet[p]) {
          const up = dist(X, Y, 0, -1);
          const side = Math.min(dist(X, Y, -1, 0), dist(X, Y, 1, 0));
          const down = dist(X, Y, 0, 1);
          const near = Math.min(up, side, down);
          if (near === 1) put(d, i, SHORE);
          else if (up <= 3) mix(d, i, WATER_LO, [0, 0, 0.5, 0.25][up]); // in the bank's shade, under the far shore
        } else if (isGround(tileKind(X, Y)) && !banked[p]) {
          // The land going down to the water: a muddy lip at the edge, the grass darker toward it.
          let k = 9;
          for (let r = 1; r <= 5 && k === 9; r++) {
            for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
              const x = X + a * r;
              const y = Y + b * r;
              if (inPic(x, y) && wet[y * PW + x]) { k = r; break; }
            }
          }
          if (k === 1) {
            const below = inPic(X, Y + 1) && wet[p + PW];
            put(d, i, below ? MUD : GRASS_DEEP);
            if (below && inPic(X, Y - 1) && !wet[p - PW]) mix(d, i - PW * 4, MUD, 0.4);
          } else if (k <= 3) mul(d, i, 0.86 + 0.04 * k);
        }
      }
    }
  }

  // ================= 5. Banks and knolls (b / B): drawn again as one mound =================
  if (raiseOf.some((r) => r)) {
    const isBank = (tx, ty) => kc(tx, ty) === K.BANK && inside(tx, ty);
    const bankW = (tx, ty) => (inside(tx, ty) && kind[ty * W + tx] === K.BANK ? 1 : 0);
    const raisePx = new Uint8Array(PW * PH);
    const plane = new Uint8Array(PW * PH);
    for (let Y = 0; Y < PH; Y++) for (let X = 0; X < PW; X++) { const t = Math.floor(Y / T) * W + Math.floor(X / T); if (kind[t] === K.BANK) { plane[Y * PW + X] = 1; raisePx[Y * PW + X] = raiseOf[t]; } }
    roundCorners({
      isIn: isBank,
      cutTo: (tx, ty) => !isBank(tx, ty),
      growsInto: (tx, ty) => inside(tx, ty) && kind[ty * W + tx] === K.TURF,
      weight: bankW,
      // (polish A, 13 Dec 2026) amp 0.05 -> 0.34 (finer noise): a less even rim, so a small bank isn't an octagon.
      sigma: 13, amp: 0.34, seed: 171, scale: 5,
      onCut: (X, Y) => { plane[Y * PW + X] = 0; },
      onGrow: (X, Y, tx, ty, qx) => { plane[Y * PW + X] = 1; raisePx[Y * PW + X] = raiseOf[ty * W + tx + qx]; },
    });
    const inPlane = (X, Y) => inPic(X, Y) && plane[Y * PW + X] === 1;
    // (Only round the banks: their tiles' box, two tiles wider and a tile and a half taller above.)
    let bx0 = W, bx1 = -1, by0 = H, by1 = -1;
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (raiseOf[ty * W + tx]) { bx0 = Math.min(bx0, tx); bx1 = Math.max(bx1, tx); by0 = Math.min(by0, ty); by1 = Math.max(by1, ty); }
    const X0 = Math.max(0, (bx0 - 2) * T);
    const X1 = Math.min(PW, (bx1 + 3) * T);
    const Y0 = Math.max(0, (by0 - 2) * T);
    const Y1 = Math.min(PH, (by1 + 3) * T);
    // Put back the ground the old blocks were painted over.
    for (let Y = Y0; Y < Y1; Y++) {
      for (let X = X0; X < X1; X++) {
        const p = Y * PW + X;
        if (!banked[p]) continue;
        const t = Math.floor(Y / T) * W + Math.floor(X / T);
        if (kind[t] === K.AIR) { const i = p * 4; d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; continue; }
        const g = kind[t] === K.BANK ? ground[t] : ground[t];
        if (!groundBack(X, Y, g)) groundBack(X, Y, ',');
      }
    }
    // How frosted the old picture was round a pixel (grass is far greener than it is blue; rime is pale blue).
    const frosted = Boolean(room.frost?.length || room.frostEdge);
    const frostNear = (X, Y) => {
      let sum = 0;
      let n = 0;
      for (let b = -3; b <= 3; b++) {
        for (let a = -3; a <= 3; a++) {
          if (!inPic(X + a, Y + b)) continue;
          const j = ix(X + a, Y + b);
          if (src[j + 3] < 128 || src[j + 1] < src[j]) continue; // (not the old earth, petals or blossom)
          sum += src[j + 2] - src[j + 1];
          n++;
        }
      }
      return n ? Math.max(0, Math.min(1, (sum / n + 95) / 100)) : 0;
    };
    // The mound, back to front.
    const shadeAt = new Float32Array(PW * PH).fill(-1);
    const shade = (X, Y) => {
      if (!inPic(X, Y)) return 0;
      const p = Y * PW + X;
      if (shadeAt[p] < 0) shadeAt[p] = gaussIn(X, Y, 8, bankW);
      return shadeAt[p];
    };
    const painted = new Uint8Array(PW * PH);
    const frontY = (X, Y) => {
      // The front edge of the mound in this column, near plane row Y (or null past its ends).
      for (let k = -10; k <= 10; k++) if (inPlane(X, Y + k) && !inPlane(X, Y + k + 1)) return Y + k;
      return null;
    };
    for (let Y = Y0; Y < Y1; Y++) {
      for (let X = X0; X < X1; X++) {
        if (!inPlane(X, Y)) continue;
        const R = raisePx[Y * PW + X];
        const S = Y - R;
        if (S < 0) continue;
        const i = ix(X, S);
        // The top: clean grass, lit toward the sun, shaded away from it, a little brighter on the crown.
        grassAt(i, X, Y);
        const v = shade(X, Y);
        const gx = shade(X + 3, Y) - shade(X - 3, Y);
        const gy = shade(X, Y + 3) - shade(X, Y - 3);
        mul(d, i, Math.max(0.84, Math.min(1.14, 1.01 + (gx * 0.55 + gy * 0.45) * 0.6 + (v - 0.75) * 0.06)));
        // (polish A, 13 Dec 2026) Broad soft light and shade across the top (clumps of taller and shorter grass),
        // so it isn't one flat plate.
        mul(d, i, 0.93 + n2(X, Y, 196, 9) * 0.1 + n2(X, Y, 197, 4) * 0.04);
        // Frost lying here before (the room's `frost`): it lies on the new top too, as much as it did round about.
        const frosty = frosted ? frostNear(X, S) : 0;
        if (frosty > 0.05) mix(d, i, h2(X, Y, 190) < 0.3 ? FROST_DEEP : FROST, frosty * 0.8);
        const back = !inPlane(X, Y - 1);
        const front = !inPlane(X, Y + 1);
        const left = !inPlane(X - 1, Y);
        const right = !inPlane(X + 1, Y);
        if (back) {
          // (polish A) The rim broken in places and doubled in others, not a ruled line.
          const rim = n1(X, Y * 7 + 3, 4);
          if (rim > 0.22 && h2(X, Y, 181) > 0.12) put(d, i, BANK_EDGE);
          else mix(d, i, BANK_EDGE, 0.45);
          if (rim > 0.7 && inPlane(X, Y + 1)) mix(d, ix(X, S + 1), BANK_EDGE, 0.5);
          // A tuft poking up past the back edge now and then.
          if (h2(X, Y, 182) < 0.2 && S > 1) { put(d, ix(X, S - 1), GRASS_LO); if (h2(X, Y, 183) < 0.4) put(d, ix(X, S - 2), GRASS_HI); }
        } else if (left) mix(d, i, BANK_LIT, 0.25);
        else if (right) mul(d, i, 0.8);
        if (front && !back) {
          put(d, i, h2(X, Y, 184) < 0.7 ? BANK_LIT : GRASS_HI);
          if (S > 0 && inPlane(X, Y - 1) && h2(X, Y, 185) < 0.35) mix(d, ix(X, S - 1), GRASS_HI, 0.6);
        }
        painted[S * PW + X] = 1;
        if (!front) continue;
        // The riser: soil and roots, lit at the top, dark at the foot, lit or shaded as the edge turns.
        const fl = frontY(X - 3, Y);
        const fr = frontY(X + 3, Y);
        const slope = fl == null ? 1 : fr == null ? -1 : (fr - fl) / 6;
        const turn = 1 + Math.max(-1, Math.min(1, slope * 1.6)) * 0.2;
        const drip = 1 + Math.round(n1(X, Y * 3 + 7, 3) * 2.4);
        for (let k = 1; k <= R; k++) {
          const Ys = S + k;
          if (!inPic(X, Ys)) break;
          const q = ix(X, Ys);
          const t = (k - 1) / Math.max(1, R - 1);
          if (k <= drip) {
            put(d, q, k === drip ? GRASS_DEEP : GRASS_LO);
          } else {
            const band = Math.floor((k + n1(X, Y * 5 + 11, 6) * 4) / 3) % 3;
            put(d, q, EARTH[band === 0 ? 2 : band === 1 ? 3 : 2]);
            if (band === 2 && (k + Math.floor(n1(X, Y, 5) * 3)) % 3 === 0) put(d, q, EARTH[1]);
            const roll = h2(X, Ys, 186);
            if (roll < 0.035) put(d, q, PEBBLE[0]);
            else if (roll < 0.05) put(d, q, PEBBLE[1]);
            // A root wandering across now and then.
            if (n2(X, Ys * 3, 187, 5) > 0.83 && k > drip + 1) put(d, q, ROOT);
          }
          let f = (1.12 - 0.5 * Math.pow(t, 1.2)) * turn;
          if (left) f *= 1.15;
          if (right) f *= 0.72;
          mul(d, q, f);
          painted[Ys * PW + X] = 1;
        }
      }
    }
    // The ground round the mound's foot: a shadow under the front, thrown off the east side too, a few petals
    // drifted against it.
    for (let Y = Y0; Y < Y1; Y++) {
      for (let X = X0; X < X1; X++) {
        const p = Y * PW + X;
        if (painted[p] || plane[p] || !isGround(tileKind(X, Y))) continue;
        let f = 1;
        for (let k = 1; k <= 4; k++) if (inPlane(X, Y - k)) { f = Math.min(f, 0.6 + 0.1 * (k - 1)); break; }
        for (let k = 1; k <= 4; k++) if (inPlane(X - k, Y) || inPlane(X - k, Y - 2)) { f = Math.min(f, 0.72 + 0.07 * (k - 1)); break; }
        for (let k = 1; k <= 2; k++) if (inPlane(X + k, Y)) { f = Math.min(f, 0.9); break; }
        if (f < 1) mul(d, p * 4, f);
        if (inPlane(X, Y - 1) && h2(X, Y, 188) < 0.16) put(d, p * 4, PETALS[Math.floor(h2(X, Y, 189) * 4)]);
      }
    }
  }

  // ================= 6. Shade under and beside the trees =================
  // (Only the ground tiles with trees next to them: the rest is out of reach.)
  const treeNear = (tx, ty) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = kc(tx + a, ty + b); if (k === K.CAN || k === K.FRONT) return true; } return false; };
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
    if (!isGround(kind[ty * W + tx]) || !treeNear(tx, ty)) continue;
    for (let Y = ty * T; Y < ty * T + T; Y++) for (let X = tx * T; X < tx * T + T; X++) {
      const p = Y * PW + X;
      if (canMap[p] || banked[p]) continue;
      const i = p * 4;
      if (isCrownPx(d, i)) continue;
      let f = 1;
      // Under: from the trees' foot (or the blossom hanging off it) down.
      for (let k = 1; k <= 8; k++) {
        if (!inPic(X, Y - k)) break;
        const q = p - k * PW;
        if (canMap[q] || isCrownPx(d, q * 4)) { f = 0.8 + 0.2 * ((k - 1) / 8); break; }
      }
      // East of the trees (the sun is in the west by morning, high in the south): a softer shade.
      for (let k = 1; k <= 4; k++) {
        if (!inPic(X - k, Y)) break;
        const q = p - k;
        if (canMap[q]) { f = Math.min(f, 0.86 + 0.035 * (k - 1)); break; }
      }
      if (f < 1) mul(d, i, f);
    }
  }

  // ================= 7. Houses: a contact shadow at the foot and down the east side =================
  // A hipped roof's slanted ends leave a corner of its tile as ground, but that ground was flat grass under the
  // roof's own tint (a pale or dark box round every house): the real ground from beside it is painted back, with
  // a little shade down the east slope. (The slant is petalfordTiles.js's own, worked out the same way.)
  const isRoof = (tx, ty) => inside(tx, ty) && (room.tiles[ty][tx] === 'e' || room.tiles[ty][tx] === '7');
  // (13 Dec 2026, leftovers) The cause of the lighter band beside every house: tileBlend.js lays a shadow on the
  // ground along every wall, four pixels deep from the tile's edge. A hipped roof's tile counts as a wall, but the
  // roof itself is cut back on a slant up to 11 pixels inside its tile, so that shadow stood out in the open grass
  // as a dark stripe, with the brighter ground of the roof's corner between it and the roof. Taken off again here
  // beside a roof's slanted ends (the house's straight walls keep theirs).
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (!isRoof(tx, ty)) continue;
      for (const side of [-1, 1]) {
        const n = tx + side;
        if (isRoof(n, ty) || !inside(n, ty) || !isGround(kind[ty * W + n])) continue;
        for (let k = 0; k < 4; k++) {
          const X = side < 0 ? tx * T - 1 - k : tx * T + T + k;
          const f = 1 - (4 - k) * 0.055;
          for (let Y = ty * T; Y < ty * T + T; Y++) {
            if (banked[Y * PW + X]) continue;
            const i = ix(X, Y);
            for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, d[i + c] / f);
          }
        }
      }
    }
  }
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (!isRoof(tx, ty)) continue;
      const hipL = !isRoof(tx - 1, ty);
      const hipR = !isRoof(tx + 1, ty);
      if (!hipL && !hipR) continue;
      let up = 0; while (isRoof(tx, ty - up - 1)) up++;
      let down = 0; while (isRoof(tx, ty + down + 1)) down++;
      const HH = (up + down + 1) * T;
      // (13 Dec 2026, leftovers) The ground copied in came from a whole tile or more away, so its broad light and
      // dark (the grass's big soft patches, the frost's creep, the trees' shade) didn't match the grass right
      // beside it: in play every house showed a faint lighter band a few pixels out from its sides. Each side's
      // copied ground is now brought to the tone of the three pixels just outside the tile, row by row (smoothed
      // over a few rows so a blade or a petal doesn't swing it), before the shade down the east slope goes on.
      const rows = { [-1]: [], [1]: [] };
      for (let j = 0; j < T; j++) {
        const slope = Math.round((1 - (up * T + j) / HH) * 11);
        const turn = down === 0 && j >= T - 3 ? T - 1 - j : 0;
        const x0 = hipL ? Math.max(slope, turn) : 0;
        const x1 = hipR ? T - Math.max(slope, turn) : T;
        const Y = ty * T + j;
        const got = { [-1]: [], [1]: [] };
        for (let i = 0; i < T; i++) {
          const inRoof = i >= x0 && i < x1;
          if (inRoof) continue;
          const side = i < x0 ? -1 : 1;
          const n = side < 0 ? tx - 1 : tx + 1;
          const nk = kc(n, ty);
          const X = tx * T + i;
          if (banked[Y * PW + X]) continue;
          const g = isGround(nk) && inside(n, ty) ? ground[ty * W + n] : ',';
          if (groundBack(X, Y, g)) got[side].push(X);
        }
        for (const side of [-1, 1]) {
          // The pixels just outside the tile on this side, if they're open ground.
          const ref = [];
          for (let k = 1; k <= 3; k++) {
            const X = side < 0 ? tx * T - k : tx * T + T - 1 + k;
            if (inPic(X, Y) && !banked[Y * PW + X] && isGround(tileKind(X, Y))) ref.push(X);
          }
          rows[side].push({ Y, got: got[side], ref, x1 });
        }
      }
      for (const side of [-1, 1]) {
        const list = rows[side];
        const sums = list.map(({ Y, got, ref }) => {
          const s = [0, 0, 0, 0, 0, 0];
          for (const X of got) { const i = ix(X, Y); s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; }
          for (const X of ref) { const i = ix(X, Y); s[3] += d[i]; s[4] += d[i + 1]; s[5] += d[i + 2]; }
          return { s, ng: got.length, nr: ref.length };
        });
        list.forEach(({ Y, got }, r) => {
          if (!got.length) return;
          const a = [0, 0, 0, 0, 0, 0];
          let ng = 0;
          let nr = 0;
          for (let q = Math.max(0, r - 3); q <= Math.min(list.length - 1, r + 3); q++) {
            for (let c = 0; c < 6; c++) a[c] += sums[q].s[c];
            ng += sums[q].ng;
            nr += sums[q].nr;
          }
          if (!ng || nr < 4) return;
          const dl = [0, 1, 2].map((c) => Math.max(-90, Math.min(90, a[c + 3] / nr - a[c] / ng)));
          for (const X of got) {
            const i = ix(X, Y);
            for (let c = 0; c < 3; c++) d[i + c] = Math.max(0, Math.min(255, d[i + c] + dl[c]));
          }
        });
        if (side > 0) {
          for (const { Y, got, x1 } of list) for (const X of got) {
            const i0 = X - tx * T - x1;
            if (i0 < 3) mul(d, ix(X, Y), [0.74, 0.85, 0.93][i0]);
          }
        }
      }
    }
  }
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.X || !BUILT.has(room.tiles[ty][tx])) continue;
      if (isRoof(tx, ty)) continue;
      if (isGround(kc(tx, ty + 1)) && ty + 1 < H) {
        for (let lx = 0; lx < T; lx++) {
          const X = tx * T + lx;
          const L = 4 + Math.round(n1(X, ty * 3 + 1, 5) * 3);
          for (let k = 0; k < L; k++) {
            const Y = (ty + 1) * T + k;
            if (!inPic(X, Y) || banked[Y * PW + X]) continue;
            mul(d, ix(X, Y), 0.66 + 0.34 * (k / L));
          }
        }
      }
      if (isGround(kc(tx + 1, ty)) && tx + 1 < W) {
        for (let ly = 0; ly < T; ly++) {
          const Y = ty * T + ly;
          for (let k = 0; k < 3; k++) {
            const X = (tx + 1) * T + k;
            if (inPic(X, Y) && !banked[Y * PW + X]) mul(d, ix(X, Y), [0.78, 0.87, 0.94][k]);
          }
        }
      }
    }
  }

  // ================= 8. Props: a soft shadow where each one touches the ground =================
  for (const prop of room.allProps ?? []) {
    const spr = prop.sprite;
    if (!spr?.width || prop.npc || prop.shop || prop.cast || prop.stroll || prop.save || prop.decor || prop.walkable || prop.lift) continue;
    const s = prop.showsUp;
    if (s && Object.values(s).some((v) => v != null)) continue;
    const feet = feetOf(spr);
    if (!feet.some((f) => f)) continue;
    const x0 = prop.x + Math.floor((prop.width - spr.width) / 2);
    const foot = prop.y + T - (prop.raise ?? 0);
    for (let X = x0 - 3; X < x0 + spr.width + 3; X++) {
      let dx = 9;
      for (let c = Math.max(0, X - x0 - 4); c <= Math.min(spr.width - 1, X - x0 + 4); c++) if (feet[c]) dx = Math.min(dx, Math.abs(c - (X - x0)));
      if (dx > 3) continue;
      for (let Y = foot - 2; Y <= foot + 2; Y++) {
        if (!inPic(X, Y) || banked[Y * PW + X] && !prop.raise) continue;
        const k = tileKind(X, Y);
        if (!isGround(k) && k !== K.BANK) continue;
        const a = Math.max(0, 1 - dx / 3.5) * Math.max(0, 1 - Math.abs(Y - (foot - 0.5)) / 2.8);
        if (a > 0) mul(d, ix(X, Y), 1 - 0.4 * a);
      }
    }
  }

  ctx.putImageData(img, 0, 0);
}
