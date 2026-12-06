// Depth for chapter 6's rock (draft, 28 November 2026).
//
// Chapter 6's text is full of slopes, banks, valley sides, rises and hollows, but a rock face one
// tile high under a band of dark rock top reads as a flat stripe. This pass goes over the finished
// picture of a room (after tileBlend.js, before the light) and gives the rock its height:
//
//  - faces: shaded from a lit top to a dark foot, broken into facets (some standing out as
//    buttresses, some under an overhang), a crack or two down them, their top edge broken (it
//    climbs a few pixels into the rock above, by a different height for every facet), a lit lip
//    along it with ash lying on it, and the ends of a wall rounded: lit on the left, in shadow on
//    the right, a heap of ash or scree slid down at the foot;
//  - at the foot: ash (or chalk dust, or cinder) drifted up against the face in lumps and spilling
//    out onto the ground, a contact shadow on the ground below it, now and then a fallen stone;
//  - tops: raised ground, not a flat dark band: ash lying on them in patches (where there is ash),
//    the rock a little lighter or darker in big soft patches, fissures, a lit brow along the lip,
//    ash spilling over the back edge where the ground behind runs up onto them, the outside
//    corners rounded off and the inside corners filled with a slid heap of ash;
//  - ledges (b / B): the riser shaded, a lit lip with ash on it, the ends bevelled, a shadow below.
//
// Only the picture changes: no tile's letter, solidity or height. Which rooms and which colours
// come from the room's tile look (below). A room with `softEdges: false` is left alone.
// Built rooms (Hearth's trenches and houses, Cinderford's streets, the Kilnworks' brick walls)
// are left square on purpose.

import { TILE_SIZE as T } from '../config.js';
import { TILES } from './tileset.js';

// --- The looks ---
// faces / tops: the letters that are rock faces and rock tops in that look.
// dust: what lies on lips and drifts at the foot [body, light, dark]; topAsh: how much of a top
// is under it (0 for none); lip: the lit edge; face: how lit the top of a face is and how dark its
// foot; drift: how high it heaps against a face (px); fringe: turf hanging over the lip (the downs).
const ASH = {
  faces: 'WM', tops: '#m',
  dust: ['#8d8984', '#aba79f', '#6e6a65'], topAsh: 0.36, topAshColor: ['#5f5b56', '#75716b'],
  lip: '#b8b4ab', face: [1.16, 0.58], lift: 6, round: 0.18, drift: 7, rubble: ['#4a4440', '#5e5852', '#2a2523'],
};
const ASHWATER = { ...ASH, waterLine: '#8a857d' };
const EMBER = {
  faces: 'WM', tops: '#m',
  dust: ['#4a4440', '#5e5852', '#2e2927'], topAsh: 0.5, topAshColor: ['#2a2523', '#332d2a'],
  lip: '#5a524d', face: [1.25, 0.6], lift: 6, round: 0.16, drift: 4, rubble: ['#2a2523', '#3e3633', '#141110'], hotRim: '#5a2a18',
};
const GLASS = {
  faces: 'WM', tops: '#m',
  dust: ['#4e5a56', '#6a6560', '#2a3633'], topAsh: 0.4, topAshColor: ['#16262a', '#1a2e2c'],
  lip: '#6a9a8c', face: [1.2, 0.6], lift: 5, round: 0.16, drift: 3, rubble: ['#24423e', '#3c6058', '#10201e'],
};
const DOWNS = {
  faces: 'WM', tops: '#m',
  dust: ['#a39f98', '#bfbbb3', '#8b8780'], topAsh: 0, topTone: 0.1,
  lip: '#e9e5d9', face: [1.04, 0.66], lift: 4, round: 0.1, drift: 6, rubble: ['#cfcabd', '#e6e1d4', '#8a8578'],
  fringe: ['#959a86', '#6f7462', '#5e6252'],
};
const FLINT = {
  faces: 'W', tops: '#',
  dust: ['#a29e93', '#b4b0a4', '#7e7a70'], topAsh: 0, topTone: 0.08,
  lip: '#e6e1d4', face: [1.04, 0.64], lift: 2, round: 0.06, drift: 5, rubble: ['#cfcabd', '#e6e1d4', '#8a8578'],
};
const KILN = {
  faces: 'W', tops: '#',
  dust: ['#8d8984', '#aba79f', '#6e6a65'], topAsh: 0.3, topAshColor: ['#8f8b85', '#a29e97'],
  lip: '#b8b4ab', face: [1.14, 0.6], lift: 5, round: 0.16, drift: 6, rubble: ['#6a3626', '#8a4a34', '#3a1e16'],
};

function depthLook(room) {
  // (globalThis.ch6DepthOff draws the rooms as they were, for before-and-after stills.)
  if (!room || room.indoors || room.area !== 'ashroad' || room.softEdges === false || globalThis.ch6DepthOff) return null;
  const id = room.id ?? '';
  switch (room.tileLook ?? null) {
    case null: return id.startsWith('rv_') ? ASHWATER : ASH;
    case 'ember': return id.startsWith('gh_') ? GLASS : EMBER;
    case 'downs': return DOWNS;
    case 'flint': return FLINT;
    case 'kiln': return KILN;
    default: return null; // Cinderford: built stone, square on purpose
  }
}

// Is this room given depth? (tileBlend.js leaves its own lips and feet to this pass when it is.)
export const ch6DepthOn = (room) => Boolean(depthLook(room));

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
// Lumps along a line: 0 in places, up to `max` px, each lump a few px wide.
const lumps = (X, seed, max) => {
  const v = n1(X, seed, 8) * 0.6 + n1(X, seed + 7, 3.2) * 0.4;
  return Math.max(0, Math.round(((v - 0.3) / 0.7) * max));
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (X, Y) => (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16;

// --- Colours ---
const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const mul = (d, i, f) => { d[i] *= f; d[i + 1] *= f; d[i + 2] *= f; };
const put = (d, i, c) => { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; };
const mix = (d, i, c, a) => { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; };

export function ch6Depth(ctx, room) {
  const look = depthLook(room);
  if (!look) return;
  const W = room.width;
  const H = room.height;
  const PW = W * T;
  const PH = H * T;
  if (!PW || !PH) return;
  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const src = d.slice();
  const C = {
    dust: look.dust.map(rgb), lip: rgb(look.lip), rubble: look.rubble.map(rgb),
    topAsh: (look.topAshColor ?? look.dust).map(rgb), water: look.waterLine ? rgb(look.waterLine) : null,
    fringe: look.fringe?.map(rgb), hot: look.hotRim ? rgb(look.hotRim) : null,
  };

  // What each tile is: F a rock face, P a rock top, G ground (anything you walk on, or a standing
  // thing drawn over floor), L a ledge (b / B), w water, X anything else solid.
  const letter = (tx, ty) => (tx < 0 || ty < 0 || tx >= W || ty >= H ? null : room.tiles[ty][tx]);
  const kind = new Uint8Array(W * H);
  const K = { X: 0, F: 1, P: 2, G: 3, L: 4, w: 5 };
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      const c = room.tiles[ty][tx];
      const tile = TILES[c];
      let k = K.X;
      if (look.faces.includes(c)) k = K.F;
      else if (look.tops.includes(c)) k = K.P;
      else if (tile?.raise) k = K.L;
      else if (c === '~') k = K.w;
      else if (tile && (!tile.solid || tile.standing)) k = K.G;
      kind[ty * W + tx] = k;
    }
  }
  const kindAt = (tx, ty) => (tx < 0 || ty < 0 || tx >= W || ty >= H ? -1 : kind[ty * W + tx]);
  const rockAt = (tx, ty) => { const k = kindAt(tx, ty); return k === K.F || k === K.P || k === -1 || k === K.X; };

  // Pixels a ledge's raised top reaches up over: left to the ledge pass.
  const covered = new Uint8Array(PW * PH);
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      const raise = TILES[room.tiles[ty][tx]]?.raise;
      if (!raise) continue;
      for (let y = Math.max(0, ty * T - raise); y < ty * T + T; y++) covered.fill(1, y * PW + tx * T, y * PW + tx * T + T);
    }
  }
  const ix = (X, Y) => (Y * PW + X) * 4;
  const inPic = (X, Y) => X >= 0 && Y >= 0 && X < PW && Y < PH;
  const kindPx = (X, Y) => (inPic(X, Y) ? kind[Math.floor(Y / T) * W + Math.floor(X / T)] : -1);
  const ground = (X, Y) => inPic(X, Y) && !covered[Y * PW + X] && kindPx(X, Y) === K.G;
  const topPx = (X, Y) => inPic(X, Y) && !covered[Y * PW + X] && kindPx(X, Y) === K.P;
  const dusty = look.topAsh > 0 || look === DOWNS || look === FLINT;
  // Where ash lies on a top: long soft drifts laid by the wind (wider than they're deep).
  const ashOnTop = (X, Y) => n2(X * 0.4, Y, 13, 8) * 0.8 + n2(X, Y, 14, 5) * 0.2 > 1 - look.topAsh;

  // --- 1. Tops: patches, ash lying on them, fissures ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.P) continue;
      for (let ly = 0; ly < T; ly++) {
        for (let lx = 0; lx < T; lx++) {
          const X = tx * T + lx;
          const Y = ty * T + ly;
          if (covered[Y * PW + X]) continue;
          const i = ix(X, Y);
          if (look.topAsh > 0 && ashOnTop(X, Y)) {
            // Ash lying on the rock: a lit edge along its upper side, deeper (paler) inside.
            const edgeUp = !ashOnTop(X, Y - 1);
            const deep = ashOnTop(X, Y - 2) && ashOnTop(X, Y + 2) && ashOnTop(X - 3, Y) && ashOnTop(X + 3, Y);
            put(d, i, edgeUp && deep ? C.dust[1] : deep ? C.topAsh[1] : C.topAsh[0]);
          } else if (look.topAsh > 0 && ashOnTop(X, Y - 1)) {
            mul(d, i, 0.84); // the rock in the ash's shadow, just under it
          } else {
            const v = n2(X, Y, 11, 14) * 0.7 + n2(X, Y, 12, 5) * 0.3;
            const tone = look.topTone ?? 0.12;
            mul(d, i, v < 0.38 ? 1 - tone : v > 0.62 ? 1 + tone * 0.8 : 1);
          }
        }
      }
      // A fissure now and then, its lower lip catching the light.
      if (h2(tx, ty, 31) < 0.3) {
        let fx = tx * T + 2 + Math.floor(h2(tx, ty, 32) * 6);
        let fy = ty * T + 3 + Math.floor(h2(tx, ty, 33) * 9);
        const len = 4 + Math.floor(h2(tx, ty, 34) * 7);
        for (let k = 0; k < len; k++) {
          if (topPx(fx, fy)) mul(d, ix(fx, fy), 0.55);
          if (topPx(fx, fy + 1)) mul(d, ix(fx, fy + 1), 1.18);
          fx += 1;
          const r = h2(fx, fy, 35);
          if (r < 0.25) fy -= 1; else if (r > 0.75) fy += 1;
        }
      }
    }
  }

  // --- 2. Tops: outside corners rounded off (ground on both sides of the corner) ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.P) continue;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        if (kindAt(tx + sx, ty) !== K.G || kindAt(tx, ty + sy) !== K.G || kindAt(tx + sx, ty + sy) !== K.G) continue;
        const r = 6 + Math.floor(h2(tx, ty, 40 + sx + sy * 3) * 4);
        for (let a = 0; a < r; a++) {
          for (let b = 0; b < r; b++) {
            const dist = Math.hypot(r - a - 0.5, r - b - 0.5);
            if (dist <= r) continue;
            const X = sx < 0 ? tx * T + a : tx * T + T - 1 - a;
            const Y = sy < 0 ? ty * T + b : ty * T + T - 1 - b;
            // The ground from just across the edge.
            const MY = sy < 0 ? ty * T - 1 - b : (ty + 1) * T + b;
            if (!ground(X, MY) || covered[Y * PW + X]) continue;
            const j = ix(X, MY);
            const i = ix(X, Y);
            d[i] = d[j]; d[i + 1] = d[j + 1]; d[i + 2] = d[j + 2];
          }
        }
        // The new edge gets the rock's dark rim.
        for (let a = 0; a < r; a++) {
          for (let b = 0; b < r; b++) {
            const dist = Math.hypot(r - a - 0.5, r - b - 0.5);
            if (dist > r || dist <= r - 1) continue;
            const X = sx < 0 ? tx * T + a : tx * T + T - 1 - a;
            const Y = sy < 0 ? ty * T + b : ty * T + T - 1 - b;
            if (topPx(X, Y)) mul(d, ix(X, Y), 0.62);
          }
        }
      }
    }
  }

  // --- 3. Tops: ash from the ground behind lying over the back edge; a bevel down the sides ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.P) continue;
      if (kindAt(tx, ty - 1) === K.G && dusty) {
        for (let lx = 0; lx < T; lx++) {
          const X = tx * T + lx;
          const n = lumps(X, ty * 13 + 3, 5);
          for (let k = 0; k < n; k++) {
            const Y = ty * T + k;
            if (!topPx(X, Y)) continue;
            put(d, ix(X, Y), k === n - 1 ? C.dust[0] : (bayer(X, Y) < 0.3 ? C.dust[1] : C.dust[0]));
          }
          if (topPx(X, ty * T + n)) mul(d, ix(X, ty * T + n), 0.8);
        }
      } else if (kindAt(tx, ty - 1) === K.G) {
        // The brow where the ground behind runs up onto it: a dark break of slope, lit just inside.
        for (let lx = 0; lx < T; lx++) {
          const X = tx * T + lx;
          const n = lumps(X, ty * 13 + 3, 2);
          if (topPx(X, ty * T + n)) mul(d, ix(X, ty * T + n), 0.78);
          if (topPx(X, ty * T + n + 1)) mul(d, ix(X, ty * T + n + 1), 1.12);
        }
      }
      // The sides of a raised top: lit where the ground is on the left, in shadow on the right.
      if (kindAt(tx - 1, ty) === K.G) {
        for (let ly = 0; ly < T; ly++) { const X = tx * T; const Y = ty * T + ly; if (topPx(X, Y)) mul(d, ix(X, Y), 1.2); if (topPx(X + 1, Y)) mul(d, ix(X + 1, Y), 1.08); }
      }
      if (kindAt(tx + 1, ty) === K.G) {
        for (let ly = 0; ly < T; ly++) { const X = tx * T + T - 1; const Y = ty * T + ly; if (topPx(X, Y)) mul(d, ix(X, Y), 0.66); if (topPx(X - 1, Y)) mul(d, ix(X - 1, Y), 0.84); }
      }
    }
  }

  // --- 4. Faces ---
  // Facets along each face row: widths 5 to 13 px, each with its own lit edge, tone, lift (how far
  // the face climbs into the rock above) and sometimes a buttress or an overhang.
  const facetRows = new Map();
  const facetsFor = (row) => {
    let f = facetRows.get(row);
    if (f) return f;
    const start = new Int16Array(PW);
    const end = new Int16Array(PW);
    const id = new Int32Array(PW);
    let X = 0;
    let n = 0;
    while (X < PW) {
      const w = 5 + Math.floor(h2(n, row, 3) * 9);
      for (let k = 0; k < w && X + k < PW; k++) { start[X + k] = X; end[X + k] = Math.min(PW, X + w) - 1; id[X + k] = n; }
      X += w;
      n++;
    }
    f = { start, end, id };
    facetRows.set(row, f);
    return f;
  };

  const shadowBelow = (X, Y0, len, from = 0.56) => {
    for (let k = 0; k < len; k++) {
      const Y = Y0 + k;
      if (!ground(X, Y)) continue;
      mul(d, ix(X, Y), from + (1 - from) * ((k + 1) / (len + 1)));
    }
  };
  const driftPx = (X, Y, top, low) => {
    const i = ix(X, Y);
    put(d, i, top ? C.dust[1] : low ? C.dust[2] : C.dust[0]);
  };

  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.F || kindAt(tx, ty - 1) === K.F) continue;
      // A run of face tiles down from here.
      let r1 = ty;
      while (kindAt(tx, r1 + 1) === K.F) r1++;
      const faceTop = ty * T;
      const foot = (r1 + 1) * T;
      const above = kindAt(tx, ty - 1);
      const below = kindAt(tx, r1 + 1);
      // The run along the row of the foot.
      let runL = tx;
      while (kindAt(runL - 1, r1) === K.F) runL--;
      let runR = tx;
      while (kindAt(runR + 1, r1) === K.F) runR++;
      const sideL = kindAt(runL - 1, r1);
      const sideR = kindAt(runR + 1, r1);
      const endL = sideL === K.G || sideL === K.w;
      const endR = sideR === K.G || sideR === K.w;
      const runLen = runR - runL + 1;
      const fac = facetsFor(r1);
      for (let lx = 0; lx < T; lx++) {
        const X = tx * T + lx;
        const distL = X - runL * T;
        const distR = (runR + 1) * T - 1 - X;
        const fid = fac.id[X];
        const fs = fac.start[X];
        const fe = fac.end[X];
        const fw = fe - fs + 1;
        const roll = h2(fid, r1, 9);
        const buttress = runLen >= 3 && fw >= 7 && roll < 0.16 && distL > 6 && distR > 6;
        const overhang = !buttress && roll > 0.84 && above === K.P;
        // How far the face climbs into the rock above here: its broken top edge.
        let e = 0;
        if (above === K.P) {
          // Mostly a slow wander, with a small step where one facet meets the next.
          e = 1 + Math.round((n1(X, r1 * 3 + 1, 11) * 0.7 + h2(fid, r1, 5) * 0.3) * (look.lift - 1)) + (buttress ? Math.ceil(look.lift / 2) : 0);
          if (overhang) e = 0;
          if (endL && distL < 3) e = Math.min(e, distL + 1);
          if (endR && distR < 3) e = Math.min(e, distR + 1);
          // Never into the rock above's own corner rounding or a ledge's top.
          while (e > 0 && !topPx(X, faceTop - e)) e--;
        }
        const lipY = faceTop - e;
        const rows = foot - lipY;
        const srcRows = foot - faceTop;
        // The face, stretched up to its new top, shaded from lit to dark.
        for (let k = 0; k < rows; k++) {
          const Y = lipY + k;
          if (covered[Y * PW + X]) continue;
          const sy = faceTop + Math.floor((k * srcRows) / rows);
          const i = ix(X, Y);
          const j = ix(X, sy);
          d[i] = src[j]; d[i + 1] = src[j + 1]; d[i + 2] = src[j + 2];
          const t = k / Math.max(1, rows - 1);
          let f = look.face[0] - (look.face[0] - look.face[1]) * Math.pow(t, 1.15);
          f *= 1 + (h2(fid, r1, 7) - 0.5) * 0.16;
          // Each facet rounded: lit on its left, turning into shadow on its right.
          f *= 1 + look.round / 2 - look.round * ((X - fs) / Math.max(1, fw - 1));
          // The facet's edges wander a pixel as they go down, and fade out before the foot.
          const wob = Math.round(n1(Y, fid * 5 + r1, 5) * 2 - 1);
          const edgeOn = t < 0.55 + h2(fid, r1, 8) * 0.45;
          if (edgeOn && X === fs + Math.max(0, wob) && distL > 0) f *= 1.13;
          if (edgeOn && X === fe + Math.min(0, wob) && distR > 0) f *= 0.78;
          if (buttress) {
            if (X >= fe - 1) f *= X === fe ? 0.58 : 0.74;
            else if (X - fs < (fw * 2) / 3) f *= 1.14;
          }
          if (endL && distL < 3) f *= [1.22, 1.14, 1.06][distL];
          if (endR && distR < 3) f *= [0.6, 0.72, 0.86][distR];
          if (!endL && distL < 5) f *= 0.66 + distL * 0.07;
          if (!endR && distR < 5) f *= 0.66 + distR * 0.07;
          const fromFoot = foot - 1 - Y;
          if (fromFoot < 3 && (below === K.G || below === K.w)) f *= [0.74, 0.84, 0.92][fromFoot];
          mul(d, i, f);
        }
        // A crack down the facet.
        if (h2(fid, r1, 21) < 0.4 && fw >= 6) {
          const base = fs + 2 + Math.floor(h2(fid, r1, 22) * (fw - 4));
          const len = 5 + Math.floor(h2(fid, r1, 23) * Math.max(1, rows - 8));
          for (let k = 2; k < 2 + len && k < rows - 2; k++) {
            const Y = lipY + k;
            const cx = base + Math.round(n1(Y, fid * 7 + r1, 4) * 2 - 1);
            if (cx === X) mul(d, ix(X, Y), 0.5);
            else if (cx === X + 1 && X >= fs) mul(d, ix(X, Y), 1.2);
          }
        }
        // An overhang: the rock above comes down over the face, lit along its edge, dark under it.
        if (overhang) {
          const o = 2 + Math.floor(h2(fid, r1, 25) * 3) - (X === fs || X === fe ? 1 : 0);
          for (let k = 0; k < o; k++) {
            const Y = faceTop + k;
            const j = ix(X, faceTop - 1 - (k % 4));
            const i = ix(X, Y);
            if (!topPx(X, faceTop - 1 - (k % 4))) continue;
            d[i] = d[j]; d[i + 1] = d[j + 1]; d[i + 2] = d[j + 2];
          }
          put(d, ix(X, faceTop + o), C.lip);
          mul(d, ix(X, faceTop + o + 1), 0.5);
          mul(d, ix(X, faceTop + o + 2), 0.7);
        }
        // The lit lip, ash lying along it, a lit brow on the top behind it.
        if (above === K.P && !overhang) {
          if (C.fringe) {
            // Turf hanging over the chalk.
            const g = lumps(X, r1 * 5 + 1, 3);
            put(d, ix(X, lipY), C.fringe[0]);
            for (let k = 1; k <= g && k < rows - 4; k++) put(d, ix(X, lipY + k), k === g ? C.fringe[2] : C.fringe[1]);
            if (topPx(X, lipY - 1)) mul(d, ix(X, lipY - 1), 1.1);
          } else {
            put(d, ix(X, lipY), C.lip);
            mix(d, ix(X, lipY + 1), C.lip, 0.35);
            const a = look.topAsh > 0 ? lumps(X, r1 * 7 + 2, 3) : 0;
            for (let k = 1; k <= a; k++) if (topPx(X, lipY - k)) put(d, ix(X, lipY - k), k === a ? C.dust[1] : C.dust[0]);
            for (let k = a + 1; k <= a + 3; k++) if (topPx(X, lipY - k)) mul(d, ix(X, lipY - k), 1.1);
          }
        } else if (above !== K.F && !overhang) {
          put(d, ix(X, lipY), C.lip);
        }
        // A buttress stands out at the top too: its lit cap.
        if (buttress && X < fe && topPx(X, lipY - 1)) mul(d, ix(X, lipY - 1), 0.8);
        // The outer end of a wall: its lit edge comes down the side.
        if (endL && distL === 0) for (let k = 0; k < Math.min(rows, 6); k++) mix(d, ix(X, lipY + k), C.lip, 0.5 - k * 0.07);

        // The foot.
        if (below === K.G) {
          let dh = Math.round(lumps(X, r1 * 11 + 4, look.drift) * 0.7 + lumps(X * 0.5, r1 * 11 + 5, look.drift) * 0.3);
          if (endL && distL < 6) dh = Math.max(dh, Math.round(look.drift + 1 - distL * 1.3));
          if (endR && distR < 6) dh = Math.max(dh, Math.round(look.drift + 1 - distR * 1.3));
          if (buttress) dh = Math.max(0, dh - 2);
          dh = Math.min(dh, rows - 4);
          if (look.hotRim && dh > 0 && h2(X, r1, 61) < 0.4) dh = Math.max(0, dh - 2);
          for (let k = 0; k < dh; k++) driftPx(X, foot - dh + k, k === 0, false);
          if (dh > 0) mul(d, ix(X, foot - dh - 1), 0.74);
          // It runs on out into the ground's own ash (so no shadow where it lies deep).
          const sp = 0;
          // A buttress's foot spreads onto the ground.
          let bs = 0;
          if (buttress) {
            bs = X >= fe - 1 ? 1 : 2;
            for (let k = 0; k < bs; k++) {
              if (!ground(X, foot + sp + k)) continue;
              const j = ix(X, foot - 3);
              const i = ix(X, foot + sp + k);
              d[i] = src[j] * 0.75; d[i + 1] = src[j + 1] * 0.75; d[i + 2] = src[j + 2] * 0.75;
            }
          }
          const L = 3 + Math.floor(n1(X, r1 * 3 + 5, 6) * 4);
          shadowBelow(X, foot + sp + bs, dh > 3 ? 2 : L, dh > 3 ? 0.84 : dh > 1 ? 0.7 : 0.56);
        } else if (below === K.w && C.water) {
          const n = lumps(X, r1 * 17 + 6, 2);
          for (let k = 0; k <= n; k++) if (inPic(X, foot + k)) mix(d, ix(X, foot + k), C.water, k === n ? 0.45 : 0.75);
          for (let k = 1; k <= 2; k++) if (inPic(X, foot + n + k)) mul(d, ix(X, foot + n + k), k === 1 ? 0.8 : 0.9);
        }
      }

      // The heap of ash or scree at the outer end of a wall, out onto the ground beside it.
      if (below === K.G) {
        for (const side of [-1, 1]) {
          if (side < 0 ? !(endL && tx === runL && sideL === K.G) : !(endR && tx === runR && sideR === K.G)) continue;
          const c = 4 + Math.floor(h2(tx, r1, 70 + side) * 3);
          const top = Math.min(look.drift, runLen < 3 ? 3 : 3 + Math.floor(h2(tx, r1, 72 + side) * 3));
          for (let dx = 1; dx <= c; dx++) {
            const X = side < 0 ? runL * T - dx : (runR + 1) * T - 1 + dx;
            const hgt = Math.round(top * Math.sqrt(Math.max(0, 1 - ((dx - 0.5) / (c + 0.5)) ** 2)));
            for (let k = 0; k < hgt; k++) {
              const Y = foot - 1 - k;
              if (!ground(X, Y)) continue;
              if (dusty) driftPx(X, Y, k === hgt - 1, k < 1);
              else put(d, ix(X, Y), C.rubble[k === hgt - 1 ? 1 : (X + Y) % 3 === 0 ? 2 : 0]);
            }
            shadowBelow(X, foot + 1, 2 + Math.floor((c - dx) / 2), 0.66);
            if (side > 0) for (let k = 0; k < 2; k++) { const SX = X + 1; if (ground(SX, foot - k)) mul(d, ix(SX, foot - k), 0.8); }
          }
        }
      }

      // Now and then a stone fallen from the face, lying at its foot.
      if (below === K.G && h2(tx, r1, 80) < 0.22) {
        const bw = 3 + Math.floor(h2(tx, r1, 81) * 4);
        const bh = 2 + Math.floor(h2(tx, r1, 82) * 2);
        const sx = tx * T + 1 + Math.floor(h2(tx, r1, 83) * (T - bw - 2));
        const sy = foot + 3 + Math.floor(h2(tx, r1, 84) * 3);
        let fits = true;
        for (let y = sy - 1; y <= sy + bh + 1 && fits; y++) for (let x = sx - 1; x <= sx + bw + 1; x++) if (!ground(x, y)) { fits = false; break; }
        if (fits) {
          for (let x = sx; x <= sx + bw; x++) mul(d, ix(x, sy + bh), 0.62);
          for (let y = sy; y < sy + bh; y++) {
            for (let x = sx; x < sx + bw; x++) {
              const corner = (x === sx || x === sx + bw - 1) && (y === sy);
              if (corner) continue;
              put(d, ix(x, y), y === sy ? C.rubble[1] : x === sx + bw - 1 || y === sy + bh - 1 ? C.rubble[2] : C.rubble[0]);
            }
          }
          if (dusty && look.topAsh > 0) put(d, ix(sx + 1, sy), C.dust[1]);
        }
      }
    }
  }

  // --- 5. Inside corners: ash (or scree) slid into the angle where a face meets the rock beside it ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.G || kindAt(tx, ty - 1) !== K.F) continue;
      for (const sx of [-1, 1]) {
        if (!rockAt(tx + sx, ty) || !rockAt(tx + sx, ty - 1)) continue;
        const r = 5 + Math.floor(h2(tx, ty, 90 + sx) * 3);
        const cx = sx < 0 ? tx * T : tx * T + T;
        const cy = ty * T;
        for (let a = 0; a < r + 2; a++) {
          for (let b = 0; b < r + 2; b++) {
            const X = sx < 0 ? cx + a : cx - 1 - a;
            const Y = cy + b;
            if (!ground(X, Y)) continue;
            const dist = Math.hypot(a + 0.5, b + 0.5);
            const i = ix(X, Y);
            if (dist < r) {
              if (dusty) driftPx(X, Y, dist > r - 1.3 && b < a, dist > r - 1.5 && b >= a);
              else put(d, i, C.rubble[dist > r - 1.3 ? 2 : (X * 3 + Y) % 4 === 0 ? 1 : 0]);
            } else if (dist < r + 1.6) mul(d, i, 0.74);
          }
        }
      }
    }
  }

  // --- 5b. Other inside corners of the ground (rock on both sides of the corner): the rock rounds into it ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.G) continue;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const v = kindAt(tx, ty + sy);
        const hz = kindAt(tx + sx, ty);
        if (sy < 0 && v === K.F) continue; // under a face: the slid heap (above) fills it
        if (!(v === K.P || v === K.F) || !(hz === K.P || hz === K.F) || !rockAt(tx + sx, ty + sy)) continue;
        const r = 6 + Math.floor(h2(tx, ty, 95 + sx + sy * 3) * 4);
        for (let a = 0; a < r; a++) {
          for (let b = 0; b < r; b++) {
            const dist = Math.hypot(r - a - 0.5, r - b - 0.5);
            if (dist <= r) continue;
            // a, b count in from the corner.
            const X = sx < 0 ? tx * T + a : tx * T + T - 1 - a;
            const Y = sy < 0 ? ty * T + b : ty * T + T - 1 - b;
            if (!ground(X, Y)) continue;
            // The rock from just across the side edge, mirrored.
            const MX = sx < 0 ? tx * T - 1 - a : (tx + 1) * T + a;
            if (!inPic(MX, Y)) continue;
            const j = ix(MX, Y);
            const i = ix(X, Y);
            d[i] = d[j]; d[i + 1] = d[j + 1]; d[i + 2] = d[j + 2];
          }
        }
      }
    }
  }

  // --- 5c. Banks: the ground going down to the water, darker toward it (and steepest where the water is
  // in front, below it) ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.G) continue;
      const wl = kindAt(tx - 1, ty) === K.w;
      const wr = kindAt(tx + 1, ty) === K.w;
      const wd = kindAt(tx, ty + 1) === K.w;
      if (!wl && !wr && !wd) continue;
      for (let ly = 0; ly < T; ly++) {
        for (let lx = 0; lx < T; lx++) {
          const X = tx * T + lx;
          const Y = ty * T + ly;
          if (!ground(X, Y)) continue;
          let f = 1;
          if (wl) f *= 0.76 + 0.24 * Math.min(1, lx / 12);
          if (wr) f *= 0.76 + 0.24 * Math.min(1, (T - 1 - lx) / 12);
          if (wd) f *= 0.7 + 0.3 * Math.min(1, (T - 1 - ly) / 7);
          if (f < 1) mul(d, ix(X, Y), f);
        }
      }
      // The top of the bank: a lit edge where it starts to go down.
      if (wl && kindAt(tx + 1, ty) === K.G) for (let ly = 0; ly < T; ly++) if (ground(tx * T + T - 1, ty * T + ly) && lumps(ty * T + ly, tx * 3 + 1, 2)) mul(d, ix(tx * T + T - 1, ty * T + ly), 1.1);
      if (wr && kindAt(tx - 1, ty) === K.G) for (let ly = 0; ly < T; ly++) if (ground(tx * T, ty * T + ly) && lumps(ty * T + ly, tx * 3 + 2, 2)) mul(d, ix(tx * T, ty * T + ly), 1.1);
    }
  }

  // --- 6. Ledges (b / B): the riser shaded, a lit lip with ash on it, bevelled ends, a shadow below ---
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.L) continue;
      if (kindAt(tx, ty + 1) === K.L) continue;
      const raise = TILES[room.tiles[ty][tx]].raise;
      const y0 = ty * T + T - raise;
      const same = (dx) => kindAt(tx + dx, ty) === K.L && TILES[letter(tx + dx, ty)]?.raise === raise;
      const fac = facetsFor(-1 - ty);
      for (let lx = 0; lx < T; lx++) {
        const X = tx * T + lx;
        const fs = fac.start[X];
        const fw = fac.end[X] - fs + 1;
        for (let k = 0; k < raise; k++) {
          const Y = y0 + k;
          if (!inPic(X, Y)) continue;
          const t = k / (raise - 1);
          let f = look.face[0] - (look.face[0] - look.face[1]) * Math.pow(t, 1.1);
          // Rounded facets, as on the big faces.
          f *= 1 + look.round / 2 - look.round * ((X - fs) / Math.max(1, fw - 1));
          if (X === fs && lx > 1 && t < 0.7) f *= 1.12;
          if (!same(-1) && lx < 2) f *= lx ? 1.08 : 1.2;
          if (!same(1) && lx > T - 3) f *= lx === T - 1 ? 0.6 : 0.78;
          mul(d, ix(X, Y), f);
        }
        if (inPic(X, y0)) put(d, ix(X, y0), C.lip);
        if (look.topAsh > 0 && inPic(X, y0 - 1) && lumps(X, ty * 19 + raise, 2) > 0) put(d, ix(X, y0 - 1), C.dust[1]);
        if (kindAt(tx, ty + 1) === K.G) {
          const L = 3 + Math.floor(n1(X, ty * 5 + 9, 5) * 2);
          for (let k = 0; k < L; k++) {
            const Y = (ty + 1) * T + k;
            if (inPic(X, Y) && !covered[Y * PW + X] && kindPx(X, Y) === K.G) mul(d, ix(X, Y), 0.6 + 0.4 * ((k + 1) / (L + 1)));
          }
        }
      }
    }
  }

  // --- 7. (draft, 29 Nov 2026) The long sides of a ledge running north-south (the Dune Valley's chalk
  // bank): its raised top a flat strip before, with nothing to say it stood up. Now a lit lip and a sunlit
  // bevel down the west side, a darker bevel down the east, the edge broken a pixel in and out, and the
  // bank's shadow thrown out east across the ground beside it (wider for a higher bank), a softer one west.
  for (let ty = 0; ty < H; ty++) {
    for (let tx = 0; tx < W; tx++) {
      if (kind[ty * W + tx] !== K.L) continue;
      const raise = TILES[room.tiles[ty][tx]].raise;
      const top = ty * T - raise; // the top's picture: rows top .. top + T - 1
      for (const side of [-1, 1]) {
        const nk = kindAt(tx + side, ty);
        if (nk === K.L && TILES[letter(tx + side, ty)]?.raise >= raise) continue;
        const edgeX = side < 0 ? tx * T : tx * T + T - 1;
        for (let ly = 0; ly < T; ly++) {
          const Y = top + ly;
          const wob = Math.floor(n1(Y, tx * 7 + side, 4) * 2.2); // 0..2 px in
          // The bevel on the top's edge: lit on the west, shaded on the east.
          for (let k = 0; k < 3 + wob; k++) {
            const X = edgeX - side * k;
            if (!inPic(X, Y)) continue;
            if (side < 0) mul(d, ix(X, Y), k === wob ? 1.28 : k < wob ? 1.12 : 1.06);
            else mul(d, ix(X, Y), k <= wob ? 0.62 : 0.84);
          }
          if (side < 0 && inPic(edgeX + wob, Y)) put(d, ix(edgeX + wob, Y), C.lip);
          // The shadow on the ground beside it (on the ground's own picture, level with the bank's foot).
          if (nk !== K.G && nk !== K.L) continue;
          const reach = side > 0 ? Math.round(raise / 3) + wob : 2 + (wob >> 1);
          const GY = ty * T + ly;
          for (let k = 1; k <= reach; k++) {
            const X = edgeX + side * k;
            if (!inPic(X, GY) || covered[GY * PW + X] || kindPx(X, GY) !== K.G) continue;
            mul(d, ix(X, GY), side > 0 ? 0.5 + 0.5 * (k / (reach + 1)) : 0.8 + 0.2 * (k / (reach + 1)));
          }
        }
      }
    }
  }

  ctx.putImageData(img, 0, 0);
}
