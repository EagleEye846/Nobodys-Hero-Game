// Depth for the salt-and-stone look (draft, 13 December 2026).
//
// The Moat, its cellars and Whitewall (`tileLook: 'moat'`) are built stone: quays, sea walls, canal walls,
// limewashed houses, the town's great white wall. Each tile drew itself well enough, but side by side they
// read flat: a quay sat on the water like a cut-out, the sea wall's face was as bright as the walk on top of
// it, a house stood on the cobbles with no weight. This pass goes over the finished picture of a room once,
// when it is painted (after tileBlend.js, before the light), knows the tile letters, and shades the pixels
// the tiles already drew (so every colour stays the look's own). The light comes from the top left.
//
//  - Floors (cobbles, flags, steps, grass, shingle): a soft contact shadow under every wall, house, kerb,
//    boulder or block, longer under tall things (a house, the sea wall) than low ones (a kerb), cast to the
//    right of a wall's east end and a little on its west side; the edge wanders, never a ruled line.
//  - Streets: cobbles and flags worn lighter and smoother down the middle, a touch of grime toward the walls.
//  - Water by stone: the quay's face lit along its top and darkening to the wet foot, a pale salt line just
//    above the weed; the water in the stone's shadow below and to the right of a quay, deepest at the wall;
//    a thin dark line on the far side. A drained lock's mud bed is shaded by its quays the same way.
//  - Banks: grass and shingle darken a little toward open water.
//  - Sea wall and canal wall faces (W, V) and Whitewall's own wall (H): lit under the coping, darker toward
//    the foot, wet and darker still where the foot stands in water with a salt tide line a hand above it;
//    each block of each course a little its own tone (weathered courses), big soft patches of weathering;
//    the ends of a run rounded (lit on the left, in shade on the right).
//  - Houses: the limewash shaded a little under the eaves and at the corners; roofs graded (the front pitch
//    lighter toward the eaves, a line of shadow under the ridge, the back pitch darker).
//  - Stone tops (#): a lit brow along the edge over a face, a soft bevel on the other edges.
//  - Indoors: only the floor, darkening toward the walls (the forge is left to its own lighting).
//
// Only the picture changes: no tile's letter, solidity or prop. The canal footbridges (g) are left flat on
// purpose. `globalThis.moatDepthOff = true` draws the rooms as they were, for before-and-after stills
// (tools/_roomStill.html takes `&moatoff=1`).

import { TILE_SIZE as T } from '../config.js';
import { houseInset } from './moatTiles.js';

// --- Noise (the same hash as ch6Depth.js and moatTiles.js) ---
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
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
// Smooth weights across a tile, for noise and fields kept at the tile corners.
const WT = Array.from({ length: T }, (_, i) => smooth((i + 0.5) / T));

// --- The letters ---
// What casts a shadow onto the floor, and how tall it stands (1 = a house or the sea wall).
const TALL = {
  5: 1, 6: 1, 8: 1, 7: 1, e: 1, W: 1, V: 1, H: 1.25, '#': 1,
  B: 0.7, b: 0.45, f: 0.4, F: 0.45, O: 0.5,
};
const TALL_IN = { h: 0.8, '#': 0.8 }; // indoors: the walls
// Floors that take the shadows (the bridge deck, jetty planks and the roof walk are left alone).
const FLOOR = new Set(['X', '.', ',', ';', 's', 'D', 'o']);
// A drained lock's bed: shaded by its quays like the water is (its face as tall as moatTiles.js draws it).
const LOWS = new Set(['%', 'u']);
const LOW_EDGE = new Set(['.', 'X', 's', 'g', '=', 'f', 'D', '5', '6', '8', 'W', 'V', 'H', '#', 'b', 'B', 'O', 'F', 'c']);
const STREET = new Set(['X', '.', 'D']);
const SOFT = new Set([',', ';']);
const WATER = new Set(['~', '$', 'E']);
// Stone that makes a hard edge for the water beside it (as moatTiles.js's WATER_HARD; not the jetty or bridge).
const WATER_HARD = new Set(['.', 'X', 's', 'f', 'D', '5', '6', '8', 'W', 'V', 'H', '#', 'b', 'B', 'F', 'c']);
const FACES = new Set(['W', 'V', 'H']);
const HOUSE = new Set(['5', '6', '8']);
const ROOF = new Set(['7', 'e']);

// The shadow's colour: cool blue-grey, never brown.
const SHADE = [38, 48, 70];
const WATER_SHADE = [14, 34, 48];
const BANK_SHADE = [40, 56, 50];
const WET_FOOT = [30, 46, 40];
const SALT = [226, 230, 226];

// Is this room given depth?
function depthOn(room) {
  if (!room || room.tileLook !== 'moat' || globalThis.moatDepthOff) return false;
  const id = room.id ?? '';
  if (/_(kit|test)/.test(id)) return false; // the kit and test rooms
  if (id === 'ww_2_forge') return false;    // the forge has its own lighting
  return true;
}

export function moatDepth(ctx, room) {
  if (!depthOn(room)) return;
  const W = room.width;
  const H = room.height;
  const PW = W * T;
  const PH = H * T;
  if (!PW || !PH) return;
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const N = PW * PH;
  const indoors = Boolean(room.indoors);
  const rows = room.tiles;
  // (13 Dec 2026) The cellars' mud is a bank at floor level, not a sunk bed (as moatTiles.js lowAt).
  const lows = room.area === 'moatcellars' ? new Set(['u']) : LOWS;
  const hardHere = (c) => WATER_HARD.has(c) || (room.area === 'moatcellars' && (c === '%' || c === ';'));
  const letter = (tx, ty) => (tx < 0 || ty < 0 || tx >= W || ty >= H ? null : rows[ty][tx]);
  // The nearest tile inside the room (water runs on off the edge).
  const letterC = (tx, ty) => rows[Math.max(0, Math.min(H - 1, ty))][Math.max(0, Math.min(W - 1, tx))];

  // --- Pixel helpers ---
  const shade = (p, a, col, tint) => {
    const i = p << 2;
    const k = 1 - a;
    const m = a * tint;
    d[i] = d[i] * k + col[0] * m;
    d[i + 1] = d[i + 1] * k + col[1] * m;
    d[i + 2] = d[i + 2] * k + col[2] * m;
  };
  const lift = (p, f, add = 0) => {
    const i = p << 2;
    d[i] = d[i] * f + add;
    d[i + 1] = d[i + 1] * f + add;
    d[i + 2] = d[i + 2] * f + add;
  };
  const mixTo = (p, c, a) => {
    const i = p << 2;
    d[i] += (c[0] - d[i]) * a;
    d[i + 1] += (c[1] - d[i + 1]) * a;
    d[i + 2] += (c[2] - d[i + 2]) * a;
  };
  // Noise that wanders along a column / along a row (precomputed: it's asked for at every pixel).
  const colNoise = (seed, scale) => Float32Array.from({ length: PW }, (_, X) => n1(X, seed, scale));
  const rowNoise = (seed, scale) => Float32Array.from({ length: PH }, (_, Y) => n1(Y, seed, scale));
  // Soft 2D noise kept at the tile corners: value at (X, Y) by smooth weights inside the tile.
  const cornerNoise = (seed) => {
    const g = new Float32Array((W + 1) * (H + 1));
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) g[y * (W + 1) + x] = h2(x, y, seed);
    return (tx, ty, i, j) => {
      const a = g[ty * (W + 1) + tx];
      const b = g[ty * (W + 1) + tx + 1];
      const c = g[(ty + 1) * (W + 1) + tx];
      const e = g[(ty + 1) * (W + 1) + tx + 1];
      const top = a + (b - a) * WT[i];
      return top + (c + (e - c) * WT[i] - top) * WT[j];
    };
  };

  // How tall the quay's face is at the top of a water (or drained) tile, as moatTiles.js draws it.
  const faceH = (tx, ty) => {
    const ch = rows[ty][tx];
    const above = letterC(tx, ty - 1);
    if (lows.has(ch)) return LOW_EDGE.has(above) && !lows.has(above) ? 11 : 0;
    if (ch === 'E' || !hardHere(above)) return 0;
    return FACES.has(above) ? 2 : 5;
  };

  // --- Masks, one byte a pixel ---
  // tall: how tall the thing standing there is (x40), 0 for open ground.
  // hard: stone beside water (and the quay face drawn at the top of a water or drained tile).
  const tall = new Uint8Array(N);
  const hard = new Uint8Array(N);
  let anyWater = false;
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      const ch = rows[ty][tx];
      const t = (indoors ? TALL_IN[ch] : TALL[ch]) ?? 0;
      const isHard = !indoors && hardHere(ch);
      const wet = !indoors && (WATER.has(ch) || lows.has(ch));
      if (wet) anyWater = true;
      const fh = wet ? faceH(tx, ty) : 0;
      if (!t && !isHard && !fh) continue;
      const tv = Math.round(t * 40);
      // (polish C) A house's corner stands a few pixels in under its eaves (moatTiles.js houseInset).
      const ins = HOUSE.has(ch) ? houseInset(room, tx, ty) : null;
      for (let j = 0; j < T; j++) {
        const row = (ty * T + j) * PW + tx * T;
        if (t) tall.fill(tv, row + (ins ? ins.l : 0), row + T - (ins ? ins.r : 0));
        if (isHard || j < fh) hard.fill(1, row, row + T);
      }
    }
  }

  // Distances (pixels, capped) from each pixel up / from the left / from the right to the nearest pixel of a
  // mask, and the mask's value there (how tall the thing is). Row by row, so it runs along memory.
  const CAP = 30;
  const scan = (mask, wantBy) => {
    const up = new Uint8Array(N);
    const upBy = wantBy ? new Uint8Array(N) : null;
    const left = new Uint8Array(N);
    const leftBy = wantBy ? new Uint8Array(N) : null;
    const right = new Uint8Array(N);
    const kUp = new Uint8Array(PW).fill(CAP);
    const wUp = new Uint8Array(PW);
    for (let Y = 0; Y < PH; Y++) {
      const base = Y * PW;
      let k = CAP;
      let who = 0;
      for (let X = 0; X < PW; X++) {
        const p = base + X;
        const m = mask[p];
        if (m) {
          k = 0; who = m; kUp[X] = 0; wUp[X] = m;
          up[p] = 0; left[p] = 0; right[p] = 0;
          continue;
        }
        if (k < CAP) k++;
        left[p] = k;
        if (kUp[X] < CAP) kUp[X]++;
        up[p] = kUp[X];
        if (wantBy) { leftBy[p] = who; upBy[p] = wUp[X]; }
      }
      k = CAP;
      for (let X = PW - 1; X >= 0; X--) {
        const p = base + X;
        if (mask[p]) { k = 0; continue; }
        if (k < CAP) k++;
        right[p] = k;
      }
    }
    return { up, upBy, left, leftBy, right };
  };

  // --- Street wear: how far each floor tile is from anything that isn't open floor (by tiles) ---
  const far = new Float32Array(W * H);
  {
    const q = [];
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const ch = rows[ty][tx];
        if (FLOOR.has(ch) || ch === 'g') far[ty * W + tx] = 99;
        else q.push(ty * W + tx);
      }
    }
    for (let h = 0; h < q.length; h++) {
      const k = q[h];
      const tx = k % W;
      const ty = (k / W) | 0;
      if (tx > 0 && far[k - 1] > far[k] + 1) { far[k - 1] = far[k] + 1; q.push(k - 1); }
      if (tx < W - 1 && far[k + 1] > far[k] + 1) { far[k + 1] = far[k] + 1; q.push(k + 1); }
      if (ty > 0 && far[k - W] > far[k] + 1) { far[k - W] = far[k] + 1; q.push(k - W); }
      if (ty < H - 1 && far[k + W] > far[k] + 1) { far[k + W] = far[k] + 1; q.push(k + W); }
    }
    for (let k = 0; k < W * H; k++) if (far[k] === 99) far[k] = 8; // a room of nothing but floor
  }
  // The field at the tile corners (each corner the mean of the tiles round it), smooth in between.
  const farC = new Float32Array((W + 1) * (H + 1));
  for (let y = 0; y <= H; y++) {
    for (let x = 0; x <= W; x++) {
      let s = 0;
      let n = 0;
      for (const [dx, dy] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) {
        const tx = x + dx;
        const ty = y + dy;
        if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
        s += far[ty * W + tx]; n++;
      }
      farC[y * (W + 1) + x] = n ? s / n : 0;
    }
  }

  // --- 1. Floors: contact shadows and street wear ---
  {
    const S = scan(tall, true);
    const nU = colNoise(11, 9);
    const nL = rowNoise(12, 7);
    const wearNoise = cornerNoise(21);
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const ch = rows[ty][tx];
        // The ground under a house's overhanging eaves, beside its corner, takes the shadows too.
        const ins = !indoors && HOUSE.has(ch) ? houseInset(room, tx, ty) : null;
        if (!FLOOR.has(ch) && !(ins && (ins.l || ins.r))) continue;
        const street = !indoors && STREET.has(ch);
        const f00 = farC[ty * (W + 1) + tx];
        const f10 = farC[ty * (W + 1) + tx + 1];
        const f01 = farC[(ty + 1) * (W + 1) + tx];
        const f11 = farC[(ty + 1) * (W + 1) + tx + 1];
        const wearK = ch === 'X' ? 0.07 : 0.035;
        for (let j = 0; j < T; j++) {
          const Y = ty * T + j;
          for (let i = 0; i < T; i++) {
            if (ins && i >= ins.l && i < T - ins.r) continue;
            const X = tx * T + i;
            const p = Y * PW + X;
            let a = 0;
            // Below a thing: a long soft shadow, its edge wandering.
            const du = S.up[p];
            if (du < CAP) {
              const t = S.upBy[p] / 40;
              const R = (indoors ? 9 : 4 + 8 * t) * (0.75 + nU[X] * 0.5);
              if (du <= R) {
                const v = 1 - du / (R + 1);
                a = (indoors ? 0.32 : 0.22 + 0.16 * t) * v * Math.sqrt(v) * v;
              }
            }
            // To the right of a thing: its shadow cast east.
            const dl = S.left[p];
            if (dl < CAP) {
              const t = S.leftBy[p] / 40;
              const R = (indoors ? 4 : 2 + 7 * t) * (0.7 + nL[Y] * 0.6);
              if (dl <= R) {
                const v = 1 - dl / (R + 1);
                a = 1 - (1 - a) * (1 - (indoors ? 0.2 : 0.12 + 0.16 * t) * v * Math.sqrt(v));
              }
            }
            // To the left of a thing: only a little occlusion.
            const dr = S.right[p];
            if (dr < 4) a = 1 - (1 - a) * (1 - 0.1 * (1 - dr / 4));
            if (a > 0) shade(p, a, SHADE, 0.3);
            // Streets: worn lighter and smoother down the middle, a little grime toward the walls.
            if (street) {
              const top = f00 + (f10 - f00) * WT[i];
              const f = top + (f01 + (f11 - f01) * WT[i] - top) * WT[j];
              const w = clamp01((f - 1.1) / 2.4) * (0.55 + 0.45 * wearNoise(tx, ty, i, j));
              if (w > 0) {
                const q = p << 2;
                const m = (d[q] + d[q + 1] + d[q + 2]) / 3;
                const k = 0.08 * w;
                d[q] += (m - d[q]) * k;
                d[q + 1] += (m - d[q + 1]) * k;
                d[q + 2] += (m - d[q + 2]) * k;
                lift(p, 1 + wearK * w, 2 * w);
              } else if (f < 1.1) {
                shade(p, 0.05 * (1 - f / 1.1), SHADE, 0.2);
              }
            }
          }
        }
      }
    }
  }
  if (indoors) { ctx.putImageData(img, 0, 0); return; }

  // --- 2. Water (and a drained lock's bed) by stone: the quay face and the shadow on the water ---
  if (anyWater) {
    const S = scan(hard, false);
    const nU = colNoise(33, 8);
    const nL = rowNoise(34, 8);
    const nSalt = colNoise(31, 6);
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        const ch = rows[ty][tx];
        const low = lows.has(ch);
        if (!WATER.has(ch) && !low) continue;
        const fh = faceH(tx, ty);
        const bridge = !low && letterC(tx, ty - 1) === 'g';
        for (let j = 0; j < T; j++) {
          const Y = ty * T + j;
          for (let i = 0; i < T; i++) {
            const X = tx * T + i;
            const p = Y * PW + X;
            if (j < fh) {
              // The quay's face: lit along its top, darkening to the wet foot; a salt line just above the weed.
              const k = fh - 1 - j;
              if (j === 0) lift(p, 1.1, 4);
              else if (fh > 2) shade(p, 0.06 + 0.12 * (j / fh), SHADE, 0.15);
              if (fh > 2 && k === (low ? 6 : 2) + Math.round(nSalt[X]) && h2(X, Y, 32) < 0.55) mixTo(p, SALT, 0.35);
              continue;
            }
            if (bridge && j < 9) continue; // the flat bridge's own face and shadow (kept flat)
            let a = 0;
            const du = S.up[p];
            if (du < CAP && ch !== 'E') {
              const R = 6 + nU[X] * 7;
              if (du <= R) a = 0.5 * Math.pow(1 - du / (R + 1), 1.2);
            }
            const dl = S.left[p];
            if (dl < CAP) {
              const R = 7 + nL[Y] * 7;
              if (dl <= R) a = 1 - (1 - a) * (1 - 0.55 * Math.pow(1 - dl / (R + 1), 1.2));
            }
            const dr = S.right[p];
            if (dr < 3) a = 1 - (1 - a) * (1 - 0.14 * (1 - dr / 3));
            if (a > 0) shade(p, low ? a * 0.8 : a, low ? SHADE : WATER_SHADE, 0.35);
          }
        }
      }
    }
  }

  // --- 3. Banks: grass and shingle darken a little toward open water ---
  // (Only soft tiles with water within a tile of them; distance to water by a small search.)
  if (anyWater) {
    const bankNoise = cornerNoise(41);
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        if (!SOFT.has(rows[ty][tx])) continue;
        // The water tiles round it, as pixel boxes.
        const boxes = [];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (WATER.has(letter(tx + dx, ty + dy) ?? '')) boxes.push([(tx + dx) * T, (ty + dy) * T]);
        }
        if (!boxes.length) continue;
        for (let j = 0; j < T; j++) {
          const Y = ty * T + j;
          for (let i = 0; i < T; i++) {
            const X = tx * T + i;
            let dd = 99;
            for (const [bx, by] of boxes) {
              const ex = X < bx ? bx - X : X >= bx + T ? X - (bx + T - 1) : 0;
              const ey = Y < by ? by - Y : Y >= by + T ? Y - (by + T - 1) : 0;
              const e = Math.max(ex, ey) + Math.min(ex, ey) * 0.4;
              if (e < dd) dd = e;
            }
            const R = 7 + bankNoise(tx, ty, i, j) * 5;
            if (dd < R) {
              const v = 1 - dd / R;
              shade(Y * PW + X, 0.16 * v * v, BANK_SHADE, 0.3);
            }
          }
        }
      }
    }
  }

  // --- 4. Wall faces: sea wall, canal wall (W, V), Whitewall (H) ---
  {
    const patch = cornerNoise(51);
    const nWet = colNoise(52, 7);
    const nTide = colNoise(53, 11);
    for (let tx = 0; tx < W; tx++) {
      let ty = 0;
      while (ty < H) {
        if (!FACES.has(rows[ty][tx])) { ty++; continue; }
        const top = ty;
        while (ty < H && FACES.has(rows[ty][tx])) ty++;
        const bottom = ty; // the first row past the run
        const footCh = letterC(tx, bottom);
        const footWet = WATER.has(footCh) || lows.has(footCh);
        const runTop = top * T;
        const runH = (bottom - top) * T;
        const isH = rows[top][tx] === 'H';
        const rubbleFace = !isH && rows[top][tx] === 'W' && room.moatLook?.wallTop === 'rubble';
        for (let Y = runTop; Y < runTop + runH; Y++) {
          const fromTop = Y - runTop;
          const fromFoot = runTop + runH - 1 - Y;
          const tyY = (Y / T) | 0;
          const jj = Y - tyY * T;
          const lEnd = !FACES.has(letter(tx - 1, tyY) ?? '');
          const rEnd = !FACES.has(letter(tx + 1, tyY) ?? '');
          // The course this row is in, and how its blocks fall (as moatTiles.js lays them).
          const course = isH ? Math.floor(Y / 10) : Math.floor(Y / 8);
          const off = isH ? (course % 2) * 11 : Math.floor(h2(course, 0, 780) * 20);
          const bw = isH ? 22 : 18 + Math.floor(h2(course, 1, 781) * 9);
          // The body darker than the walk on top, darker again toward the foot.
          let base = isH ? 0.03 : 0.1;
          const footR = isH ? 22 : 34;
          if (fromFoot < footR) base += (isH ? 0.14 : 0.22) * smooth(1 - fromFoot / footR);
          let lastBx = -1;
          let roll = 0;
          for (let i = 0; i < T; i++) {
            const X = tx * T + i;
            const p = Y * PW + X;
            // Lit just under the coping (the coping itself is the tile's: start under its drip shadow).
            if (fromTop >= 6 && fromTop < 18 && !isH) lift(p, 1 + 0.08 * (1 - (fromTop - 6) / 12));
            let a = base + (patch(tx, tyY, i, jj) - 0.5) * 0.12;
            // Course by course, each block a little its own tone; now and then a stained one.
            const bx = Math.floor((X + off) / bw);
            if (bx !== lastBx) { lastBx = bx; roll = h2(bx, course, isH ? 55 : 56); }
            // (polish E) Not on a rubble garden wall's face (moatTiles.js drawRubbleFace): no courses to follow there.
            if (!rubbleFace) a += isH ? (roll - 0.5) * 0.05 : (roll - 0.5) * 0.1 + (roll > 0.93 ? 0.08 : 0);
            // The ends of a run: lit on the left, turning into shade on the right.
            if (lEnd && i < 3) a -= 0.08 * (3 - i) / 3;
            if (rEnd && i > T - 7) a += 0.22 * (i - (T - 7)) / 6;
            if (a > 0) shade(p, a, SHADE, 0.2); else lift(p, 1 - a * 0.8);
            // Where it stands in water: wet and dark at the foot, a salt tide line above.
            if (footWet) {
              const wetH = 5 + Math.round(nWet[X] * 4);
              if (fromFoot < wetH) shade(p, 0.22 * (1 - fromFoot / (wetH + 2)), WET_FOOT, 0.4);
              else if (fromFoot === wetH + 2 + Math.round(nTide[X] * 2) && h2(X, Y, 54) < 0.6) mixTo(p, SALT, 0.4);
            }
          }
        }
      }
    }
  }

  // --- 4b. (polish E, 13 Dec 2026) What stands forward of Whitewall's face: a gate tower (a run of H under a slate
  // cap, mt_12) and a buttress or pier (H below the wall's foot with the wall's neighbours ending above it, mt_11's
  // channel). Each was the same flat white as the wall behind it: now a lit left edge, its right side turned into
  // shade, a shadow thrown onto the wall (or water) to its right, a sloped weathering on a buttress's top and the
  // eaves' shadow under a tower's cap.
  {
    const isFace = (c) => FACES.has(c ?? '');
    const towerCol = (tx, ty) => {
      let k = ty - 1;
      while (k >= 0 && rows[k][tx] === 'H') k--;
      return k >= 0 && ROOF.has(rows[k][tx]);
    };
    // A side column whose face ended a little above this row (the wall the buttress stands out from).
    const wallAbove = (sx, ty) => {
      if (sx < 0 || sx >= W) return false;
      for (let k = ty; k >= Math.max(0, ty - 4); k--) {
        const c = rows[k][sx];
        if (c === 'H') return true;
        if (isFace(c) || ROOF.has(c)) return false;
      }
      return false;
    };
    const pier = (tx, ty) => rows[ty]?.[tx] === 'H' && letter(tx, ty - 1) === 'H'
      && ((!isFace(letter(tx - 1, ty)) && wallAbove(tx - 1, ty - 1)) || (!isFace(letter(tx + 1, ty)) && wallAbove(tx + 1, ty - 1)));
    const memo = new Map();
    const fwd = (tx, ty) => {
      if (tx < 0 || ty < 0 || tx >= W || ty >= H || rows[ty][tx] !== 'H') return false;
      const key = ty * W + tx;
      if (!memo.has(key)) {
        // A pier runs on sideways through H beside it on the same row (a buttress two tiles wide).
        let v = towerCol(tx, ty) || pier(tx, ty);
        for (let dx = -3; !v && dx <= 3; dx++) if (dx && pier(tx + dx, ty)) {
          let ok = true;
          for (let s = Math.sign(dx), k = s; k !== dx + s; k += s) if (rows[ty][tx + k] !== 'H') ok = false;
          if (ok && letter(tx, ty - 1) === 'H') v = true;
        }
        memo.set(key, v);
      }
      return memo.get(key);
    };
    for (let ty = 0; ty < H; ty++) {
      for (let tx = 0; tx < W; tx++) {
        if (!fwd(tx, ty)) continue;
        const lEdge = !fwd(tx - 1, ty);
        const rEdge = !fwd(tx + 1, ty);
        const tower = towerCol(tx, ty);
        const underCap = tower && ROOF.has(letter(tx, ty - 1) ?? '');
        const capTop = !tower && !fwd(tx, ty - 1);
        for (let j = 0; j < T; j++) {
          for (let i = 0; i < T; i++) {
            const p = (ty * T + j) * PW + tx * T + i;
            if (lEdge && i < 2) lift(p, i === 0 ? 1.1 : 1.05);
            if (rEdge && i > T - 7) shade(p, 0.1 + 0.2 * (i - (T - 7)) / 6, SHADE, 0.25);
            if (underCap && j < 5) shade(p, 0.24 * (1 - j / 5), SHADE, 0.25);
            if (capTop) {
              // The buttress's sloped weathering: a lit band, then the drip's shadow line.
              if (j < 3) lift(p, 1.12);
              else if (j === 3) shade(p, 0.3, SHADE, 0.25);
              else if (j === 4) shade(p, 0.12, SHADE, 0.25);
            }
          }
        }
        // Its shadow thrown to the right: on the wall behind, or on the water.
        if (rEdge && tx + 1 < W) {
          const next = rows[ty][tx + 1];
          const onWall = next === 'H';
          const onWater = WATER.has(next);
          if (!onWall && !onWater) continue;
          for (let j = 0; j < T; j++) {
            for (let i = 0; i < 8; i++) {
              const p = (ty * T + j) * PW + (tx + 1) * T + i;
              const a = (onWall ? 0.2 : 0.28) * (1 - i / 8);
              shade(p, a, onWater ? WATER_SHADE : SHADE, onWater ? 0.5 : 0.25);
            }
          }
        }
      }
    }
  }

  // --- 5. Houses and roofs ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      const ch = rows[ty][tx];
      if (HOUSE.has(ch)) {
        // How far down the wall this tile is, and whether the house's corner is here.
        let up = 0;
        while (HOUSE.has(letter(tx, ty - up - 1) ?? '')) up++;
        if (up > 0) continue; // only the top row of wall is under the eaves' shade
        const lEnd = !HOUSE.has(letter(tx - 1, ty) ?? '');
        const rEnd = !HOUSE.has(letter(tx + 1, ty) ?? '');
        // (polish C) Each row's corner where it really stands (in from the eaves at an open end).
        const sideShade = (k) => {
          const ins = houseInset(room, tx, k);
          for (let j = 0; j < T; j++) {
            for (let i = ins.l; i < T - ins.r; i++) {
              const ii = i - ins.l;
              const w = T - ins.l - ins.r;
              let a = k === ty && j < 12 ? 0.1 * (1 - j / 12) : 0;
              if (lEnd && ii < 4) a += 0.05 * (4 - ii) / 4;
              if (rEnd && ii > w - 7) a += 0.12 * (ii - (w - 7)) / 6;
              if (a > 0) shade((k * T + j) * PW + tx * T + i, a, SHADE, 0.35);
            }
          }
        };
        sideShade(ty);
        // The corners further down: the same side shade.
        for (let k = ty + 1; HOUSE.has(letter(tx, k) ?? ''); k++) sideShade(k);
      } else if (ROOF.has(ch)) {
        // The ridge ('e') in this column of roof, if it has one, and the eaves row.
        let r0 = ty;
        while (ROOF.has(letter(tx, r0 - 1) ?? '')) r0--;
        let r1 = ty;
        while (ROOF.has(letter(tx, r1 + 1) ?? '')) r1++;
        let ridge = -1;
        for (let k = r0; k <= r1; k++) if (rows[k][tx] === 'e') { ridge = k; break; }
        if (ridge < 0 || ty === ridge) continue;
        const span = Math.max(T, (r1 - ridge) * T);
        for (let j = 0; j < T; j++) {
          for (let i = 0; i < T; i++) {
            const p = (ty * T + j) * PW + tx * T + i;
            if (!d[(p << 2) + 3]) continue;
            if (ty < ridge) shade(p, 0.08, SHADE, 0.2); // the back pitch, turned from the light
            else {
              // The front pitch: in the ridge's shadow just under it, lighter toward the eaves.
              const fromRidge = (ty - ridge - 1) * T + j;
              if (fromRidge < 3) shade(p, 0.14 * (1 - fromRidge / 3), SHADE, 0.2);
              else lift(p, 1 + 0.07 * (fromRidge / span));
            }
          }
        }
      }
    }
  }

  // --- 6. Stone tops (#): a lit brow over a face, a soft bevel along the other edges ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (rows[ty][tx] !== '#') continue;
      const overFace = FACES.has(letter(tx, ty + 1) ?? '');
      const openUp = letter(tx, ty - 1) !== '#';
      const openR = letter(tx + 1, ty) !== '#';
      const openL = letter(tx - 1, ty) !== '#';
      if (!overFace && !openUp && !openR && !openL) continue;
      for (let j = 0; j < T; j++) {
        for (let i = 0; i < T; i++) {
          const p = (ty * T + j) * PW + tx * T + i;
          if (overFace && j >= T - 3) lift(p, 1.06 + (j - (T - 3)) * 0.02, 3);
          if (openUp && j < 3) shade(p, 0.06 * (3 - j) / 3, SHADE, 0.3);
          if (openR && i > T - 4) shade(p, 0.08 * (i - (T - 4)) / 3, SHADE, 0.3);
          if (openL && i < 2) lift(p, 1.04);
        }
      }
    }
  }

  ctx.putImageData(img, 0, 0);
}
