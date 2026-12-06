import { TILE_SIZE as T } from '../config.js';

// How Chapter 6's SLAG RIVERS look (area 11, rooms `sr_*`, and Slagside's `ss_*`). They are ember-lands rooms
// (`tileLook: 'ember'`, emberTiles.js draws the black ground, basalt and hot ground); this file draws one
// letter more for them: `~`, the slag. (draft, 24 November 2026)
//
//   ~  SLAG (solid): a slow river of glowing slag, not fire and not water. It crusts dark on top in plates
//      that drift and crack, and glows orange in every seam. Crust floes ride on it, and Ves can cool a
//      narrow channel of it over for a few seconds (slagRivers.js draws those, and the moving glow).
//
// Everywhere else `~` looks as it always has (water). tileset.js calls installSlagTiles after the others.

function hash(tx, ty, salt = 0) {
  let h = (tx * 374761393 + ty * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
const rnd = (tx, ty, salt, n) => Math.floor(hash(tx, ty, salt) * n);
const at = (room, tx, ty) => room?.tileAt?.(tx, ty) ?? null;

export const isSlagRoom = (room) => Boolean((room?.id?.startsWith?.('sr_') || room?.id?.startsWith?.('ss_')) && room?.tileLook === 'ember');

export const SLAG = ['#8a2a0c', '#962e0e', '#80260a', '#9a320f'];
export const SLAG_HI = ['#c84a14', '#e0601a', '#ffa040'];
export const CRUST = ['#2e1a14', '#341e16', '#2a1712', '#3a2219'];
export const CRUST_HI = '#4e2e22';
const BANK = '#1a1210';
const BANK_LIT = '#6a2a18';

// A tile of slag: a bed of dull orange, two or three dark crust plates on it, glowing seams between, and a
// dark lip where it meets a bank (the bank's edge lit red from below).
function slag(ctx, x, y, tx, ty, room) {
  px(ctx, SLAG[rnd(tx, ty, 1, SLAG.length)], x, y, T, T);
  // The crust plates: lumpy dark rafts, never square.
  const plates = 2 + rnd(tx, ty, 2, 2);
  for (let i = 0; i < plates; i++) {
    const w = 5 + rnd(tx, ty, 10 + i, 6);
    const h = 4 + rnd(tx, ty, 20 + i, 4);
    const ox = rnd(tx, ty, 30 + i, T - w + 1);
    const oy = rnd(tx, ty, 40 + i, T - h + 1);
    const c = CRUST[rnd(tx, ty, 50 + i, CRUST.length)];
    px(ctx, c, x + ox + 1, y + oy, w - 2, h);
    px(ctx, c, x + ox, y + oy + 1, w, h - 2);
    px(ctx, CRUST_HI, x + ox + 1, y + oy, w - 3, 1);
  }
  // Bright seams: a few hot specks where the crust has split.
  for (let i = 0; i < 4; i++) {
    if (hash(tx, ty, 60 + i) < 0.4) continue;
    px(ctx, SLAG_HI[rnd(tx, ty, 70 + i, SLAG_HI.length)], x + rnd(tx, ty, 80 + i, T - 2), y + rnd(tx, ty, 90 + i, T - 1), 2, 1);
  }
  // Banks: a dark lip on the slag's side, lit red.
  const land = (c) => c != null && c !== '~';
  if (land(at(room, tx, ty - 1))) { px(ctx, BANK, x, y, T, 2); px(ctx, BANK_LIT, x, y + 2, T, 1); }
  if (land(at(room, tx, ty + 1))) { px(ctx, BANK_LIT, x, y + T - 2, T, 1); px(ctx, BANK, x, y + T - 1, T, 1); }
  if (land(at(room, tx - 1, ty))) { px(ctx, BANK, x, y, 1, T); px(ctx, BANK_LIT, x + 1, y, 1, T); }
  if (land(at(room, tx + 1, ty))) { px(ctx, BANK_LIT, x + T - 2, y, 1, T); px(ctx, BANK, x + T - 1, y, 1, T); }
}

// --- The whole river, drawn over the baked room (3 Dec 2026) ---
// The tile above is only the base. Once the room is baked, slagRiverPass repaints every slag pixel so the
// river reads as one flow, not a grid: crust plates (a Voronoi pattern stretched along the current) that run
// across tile edges with glowing seams between them, ragged banks that bite into the slag with a hot rim
// where rock meets melt, and a warm glow spilling a few pixels onto the ground beside it.

function vnoise(x, y, salt) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, salt);
  const b = hash(xi + 1, yi, salt);
  const c = hash(xi, yi + 1, salt);
  const d = hash(xi + 1, yi + 1, salt);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const P = {
  white: hex('#ffd890'), hot: hex('#ffa040'), orange: hex('#e0601a'), red: hex('#a83810'), deep: hex('#7a260c'),
  warm: hex('#4e2418'), lip: hex('#9a4218'), crust: ['#2e1a14', '#341e16', '#2a1712', '#3a2219', '#30201a'].map(hex),
  crustHi: hex('#4a2c20'), crustLo: hex('#1e110d'), glow: [255, 110, 40],
};

export function slagRiverPass(ctx, room) {
  if (!isSlagRoom(room)) return;
  const TW = room.width;
  const TH = room.height;
  const PW = TW * T;
  const PH = TH * T;
  if (!PW || !PH) return;
  const isSlag = (tx, ty) => (tx < 0 || ty < 0 || tx >= TW || ty >= TH ? true : room.tiles[ty][tx] === '~');
  // Which way the slag runs here, on the whole: plates stretch along it.
  let vert = 0;
  let horiz = 0;
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
    if (room.tiles[ty][tx] !== '~') continue;
    if (ty + 1 < TH && room.tiles[ty + 1][tx] === '~') vert++;
    if (tx + 1 < TW && room.tiles[ty][tx + 1] === '~') horiz++;
  }
  const along = vert >= horiz ? 'y' : 'x';
  const S = 15; // plate size across the flow, in pixels
  const STRETCH = 1.9; // and this much longer along it

  const img = ctx.getImageData(0, 0, PW, PH);
  const d = img.data;
  const src = d.slice();
  const put = (i, c) => { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; };
  const mixIn = (i, c, a) => { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; };

  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
    if (room.tiles[ty][tx] !== '~') continue;
    // The land tiles round this one (out of the room counts as more slag: the river runs on off the edge).
    const lands = [];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && !isSlag(tx + i, ty + j)) lands.push([tx + i, ty + j]);
    for (let py = 0; py < T; py++) for (let pxl = 0; pxl < T; pxl++) {
      const wx = tx * T + pxl;
      const wy = ty * T + py;
      const i = (wy * PW + wx) * 4;
      // How far this pixel is from dry ground, and the nearest dry pixel (to borrow its colour for the bank).
      let dist = 99;
      let near = null;
      for (const [lx, ly] of lands) {
        const cx = Math.max(lx * T, Math.min(lx * T + T - 1, wx));
        const cy = Math.max(ly * T, Math.min(ly * T + T - 1, wy));
        const dd = Math.hypot(wx - cx, wy - cy);
        if (dd < dist) { dist = dd; near = [cx, cy]; }
      }
      // The bank: a ragged line 1 to 6 pixels into the slag.
      const wob = 1.2 + vnoise(wx / 9, wy / 9, 3) * 5 + vnoise(wx / 2.5, wy / 2.5, 4) * 1.4;
      if (dist < wob) {
        // Mirror the ground across the edge so its texture carries on, not smeared.
        const mx = Math.max(Math.floor(near[0] / T) * T, Math.min(Math.floor(near[0] / T) * T + T - 1, 2 * near[0] - wx));
        const my = Math.max(Math.floor(near[1] / T) * T, Math.min(Math.floor(near[1] / T) * T + T - 1, 2 * near[1] - wy));
        const j = (my * PW + mx) * 4;
        d[i] = src[j]; d[i + 1] = src[j + 1]; d[i + 2] = src[j + 2];
        const edge = wob - dist;
        if (edge < 1) put(i, P.lip);
        else if (edge < 2.2) mixIn(i, P.warm, 0.7);
        else mixIn(i, P.glow, 0.12);
        continue;
      }
      const k = dist - wob; // pixels out into the melt
      // Against the bank the crust has pulled away: open, bright slag.
      if (k < 1.2) { put(i, P.hot); continue; }
      if (k < 2.4) { put(i, P.orange); continue; }
      // The crust plates, wobbled a little so their edges are lumpy.
      const warpX = (vnoise(wx / 6, wy / 6, 5) - 0.5) * 4;
      const warpY = (vnoise(wx / 6, wy / 6, 6) - 0.5) * 4;
      let u = (wx + warpX) / S;
      let v = (wy + warpY) / S;
      if (along === 'y') v /= STRETCH; else u /= STRETCH;
      const iu = Math.floor(u);
      const iv = Math.floor(v);
      let f1 = 9;
      let f2 = 9;
      let id = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const cu = iu + a;
        const cv = iv + b;
        const pu = cu + 0.12 + 0.76 * hash(cu, cv, 7);
        const pv = cv + 0.12 + 0.76 * hash(cu, cv, 8);
        const dd = Math.hypot(u - pu, v - pv);
        if (dd < f1) { f2 = f1; f1 = dd; id = hash(cu, cv, 9); } else if (dd < f2) f2 = dd;
      }
      const seam = (f2 - f1) * S * (0.75 + 0.5 * vnoise(wx / 9, wy / 9, 10)) - (k < 5 ? (5 - k) * 0.5 : 0);
      const grain = hash(wx, wy, 11);
      if (seam < 0.6) put(i, grain > 0.6 ? P.white : P.hot);
      else if (seam < 1.3) put(i, P.orange);
      else if (seam < 2.0) put(i, P.red);
      else if (id < 0.1) {
        // A plate that's sunk: a pool of dull melt with a skin forming.
        put(i, grain > 0.93 ? P.orange : grain > 0.5 ? P.deep : P.red);
      } else if (seam < 2.8) put(i, P.warm);
      else {
        put(i, P.crust[Math.floor(id * P.crust.length) % P.crust.length]);
        if (grain > 0.9) put(i, P.crustHi);
        else if (grain < 0.06) put(i, P.crustLo);
        else if (grain > 0.985) put(i, P.orange);
      }
    }
  }

  // The glow on the ground beside it, fading over 8 pixels.
  const R = 8;
  for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
    if (room.tiles[ty][tx] === '~') continue;
    const slags = [];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const sx = tx + i;
      const sy = ty + j;
      if ((i || j) && sx >= 0 && sy >= 0 && sx < TW && sy < TH && room.tiles[sy][sx] === '~') slags.push([sx, sy]);
    }
    if (!slags.length) continue;
    for (let py = 0; py < T; py++) for (let pxl = 0; pxl < T; pxl++) {
      const wx = tx * T + pxl;
      const wy = ty * T + py;
      let dist = 99;
      for (const [sx, sy] of slags) {
        const cx = Math.max(sx * T, Math.min(sx * T + T - 1, wx));
        const cy = Math.max(sy * T, Math.min(sy * T + T - 1, wy));
        dist = Math.min(dist, Math.hypot(wx - cx, wy - cy));
      }
      if (dist >= R) continue;
      const a = 0.26 * (1 - dist / R) ** 2;
      mixIn((wy * PW + wx) * 4, P.glow, a);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function installSlagTiles(TILES) {
  const tile = TILES['~'];
  if (!tile) return;
  const original = tile.draw;
  tile.draw = (ctx, x, y, tx, ty, room) => (isSlagRoom(room) ? slag(ctx, x, y, tx, ty, room) : original(ctx, x, y, tx, ty, room));
}
