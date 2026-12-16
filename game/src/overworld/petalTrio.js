import { PLAYER_PALETTE, PLAYER_SPRITES } from '../data/art/player.js';
import { VES_FRAMES, VES_PALETTE } from '../data/art/vesper.js';
import { BRAMBLE_FRAMES, BRAMBLE_PALETTE } from '../data/art/bramble.js';

// (draft, 12 Dec 2026) THE THREE OF YOU, BIG, for the way down from the bell (the 'petalDrift' vision,
// petalVisions.js). Drawn at the painted backgrounds' own pixel size, twice the height of the walking sprites:
// Ves under her umbrella, holding it up with one hand; you holding her other hand; Bramble holding yours, swinging
// on the end of the chain. Friends hanging on to each other, nothing more.
//
// Built from the real sprites, not redrawn: their heads and bodies are the walking frames (PLAYER_SPRITES.downIdle,
// VES_FRAMES.downIdle, BRAMBLE_FRAMES.downIdle, minus the umbrella, the hatchet and the arms) doubled with the
// smoothing pixel-artists use (EPX: a staircase becomes a curve, nothing gets new colours), and their outlines
// thinned back to one pixel so they sit in the same pixels as the hills and the town. Everything that moves is
// drawn fresh each moment from the time, so it never steps between a few frames: arms and legs (Bramble kicking),
// hair (the hero's tufts, Ves's locks, Bramble's spikes), both scarves and her ribbon streaming up in the wind,
// her coat's hem, and the umbrella itself (its ribs spreading as it opens, the cloth going from loose folds to a
// tight dome, its hem fluttering). Each part gets its own one-pixel outline, so arms read over bodies.

const OUT = '#120c1c';
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const pack = (r, g, b) => (255 << 24) | (b << 16) | (g << 8) | r;
const C = (h) => pack(...hexRgb(h));
const OUTC = C(OUT);

// --- A small pixel buffer, painted a pixel at a time (no smoothing anywhere) ---------------------------------
class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  clear() { this.d.fill(0); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) this.set(x, y, c);
    }
  }
  // A polygon, filled where pixel centres fall inside it.
  poly(pts, c) {
    let y0 = Infinity; let y1 = -Infinity;
    for (const [, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const yc = y + 0.5;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.set(x, y, c);
    }
  }
  // A one-pixel line.
  line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  }
  // A thick line along points (round ends): `w` its width.
  limb(pts, w, c) {
    for (let s = 0; s + 1 < pts.length; s++) {
      const [ax, ay] = pts[s];
      const [bx, by] = pts[s + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let i = 0; i <= n; i++) this.disc(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n, w / 2 - 0.25, c);
    }
  }
  // A one-pixel outline round everything in it (outside its edge).
  outline(c = OUTC) {
    const { w, h, d } = this;
    const add = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[y * w + x]) continue;
        if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push(y * w + x);
      }
    }
    for (const i of add) d[i] = c;
    return this;
  }
  // Lays another buffer over this one.
  over(b) { for (let i = 0; i < this.d.length; i++) if (b.d[i]) this.d[i] = b.d[i]; }
}

// --- The real sprites, doubled ---------------------------------------------------------------------------------
// EPX (Scale2x): each pixel becomes four, and a corner of the four takes its neighbours' colour where two
// neighbours agree, so steps become curves and no new colours appear.
function epx(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : rows[y][x]);
  const out = Array.from({ length: h * 2 }, () => new Array(w * 2));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const P = at(x, y);
      const A = at(x, y - 1);
      const B = at(x + 1, y);
      const D = at(x - 1, y);
      const E = at(x, y + 1);
      out[y * 2][x * 2] = D === A && D !== E && A !== B ? A : P;
      out[y * 2][x * 2 + 1] = A === B && A !== D && B !== E ? B : P;
      out[y * 2 + 1][x * 2] = E === D && E !== B && D !== A ? D : P;
      out[y * 2 + 1][x * 2 + 1] = B === E && B !== A && E !== D ? E : P;
    }
  }
  return out;
}
// Doubling makes the outline two pixels thick: take the inner one away (it takes the colour of what's inside it),
// so the outline is one pixel, like everything else in the picture. Lines inside (eyes, the neck) are left alone.
function thin(g) {
  const h = g.length;
  const w = g[0].length;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : g[y][x]);
  const outer = (x, y) => {
    if (at(x, y) !== 'k') return false;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (at(x + i, y + j) === '.') return true;
    return false;
  };
  const fix = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (g[y][x] !== 'k' || outer(x, y)) continue;
      const n4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];
      if (!n4.some(([i, j]) => outer(x + i, y + j))) continue;
      // The colour inside: the neighbour on the far side from the outline, or any that isn't outline.
      let fill = null;
      for (const [i, j] of n4) {
        if (!outer(x - i, y - j)) continue;
        const c = at(x + i, y + j);
        if (c !== 'k' && c !== '.') fill = c;
      }
      if (!fill) for (const [i, j] of n4) { const c = at(x + i, y + j); if (c !== 'k' && c !== '.') { fill = c; break; } }
      if (fill) fix.push([x, y, fill]);
    }
  }
  for (const [x, y, c] of fix) g[y][x] = c;
  return g;
}
function bake(rows, pal, glints = []) {
  const g = thin(epx(rows));
  const cols = {};
  for (const [ch, hx] of Object.entries(pal)) if (typeof hx === 'string' && hx[0] === '#') cols[ch] = C(hx);
  const out = { w: g[0].length, h: g.length, px: [] };
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) { const c = cols[g[y][x]]; if (c) out.px.push([x, y, c]); }
  // A catch-light in each eye (the top corner of the doubled pixel, toward the light).
  for (const [x, y] of glints) out.px.push([x, y, C('#fff8f0')]);
  return out;
}

// The hero: the walking frame's head and body (downIdle), arms taken off (they're drawn reaching); his legs drawn.
const HERO_ROWS = [
  ...PLAYER_SPRITES.downIdle.slice(0, 9),
  '..kffffffk..',
  '.kcffffffck.',
  '.kcccccccck.',
  '.kcccccccck.',
  '.kcccccccck.',
  '.kppppppppk.',
];
// Ves: her walking frame's head and coat (downIdle, the umbrella, its shaft and her mitten taken off); the coat's
// hem is drawn (it flutters).
// (Rows 6 to 21 of it, columns 2 to 13: the umbrella's shaft and the mitten on it are the last column.)
const VES_ROWS = VES_FRAMES.downIdle.slice(6, 22).map((row, y) => {
  const r = row.slice(2, 14).replace(/[d4]/g, '.');
  return y >= 9 && y <= 11 ? `${r.slice(0, 11)}.` : r;
});
// Bramble: his walking frame (downIdle) without the hatchet over his shoulder or his arms; the leaf in his hair
// stays. (He has no hat in chapter 7.)
const BRAMBLE_ROWS = [
  '......k.k.kk.',
  '....kk-k-k33k',
  '...k-+k+-+U3k',
  '..k+-+++-+kk.',
  '.k+-++++-+-k.',
  '.k++-+-+++-k.',
  '.k+C+CC+C+Ck.',
  '.kCCkCCCkCCk.',
  '.kCCkCCCkCCk.',
  '.k*C*CCC*C*k.',
  '.kkCCCUCCCkk.',
  '..k33UC3U3k..',
  '..k33U33U3k..',
  '.kZUUZUUZUUk.',
  '.kU33U33U33k.',
  '.k3U33U33U3k.',
  '.kZUUZUUZUUk.',
  '.kDDDDDwDDDk.',
];
let baked = null;
function art() {
  if (baked) return baked;
  // Eyes: the hero's are row 6, columns 3 and 8 (doubled: 6 and 16); Ves's row 5 of her rows, columns 4 and 7;
  // Bramble's rows 7-8, columns 4 and 8.
  baked = {
    hero: bake(HERO_ROWS, PLAYER_PALETTE, [[6, 12], [16, 12]]),
    ves: bake(VES_ROWS, VES_PALETTE, [[8, 10], [14, 10]]),
    kid: bake(BRAMBLE_ROWS, BRAMBLE_PALETTE, [[8, 14], [16, 14]]),
  };
  return baked;
}

// --- Colours ----------------------------------------------------------------------------------------------------
const P = PLAYER_PALETTE;
const V = VES_PALETTE;
const B = BRAMBLE_PALETTE;
const COL = {
  heroHair: C(P.h), heroHairLit: C('#7a5038'), heroSkin: C(P.s), heroScarf: C(P.f), heroScarfDark: C('#b8522a'),
  heroScarfLit: C('#ff9a5c'), heroShirt: C(P.c), heroShirtDark: C('#2c5aa8'), heroPants: C(P.p), heroShoe: C(P.b), heroShoeLit: C('#8a5638'),
  vesHair: C(V.L), vesHairLit: C(V.l), vesSkin: C(V.C), vesCoat: C(V.G), vesCoatDark: C(V.J), vesCoatLit: C('#6a94cc'),
  vesScarf: C(V.E), vesScarfDark: C('#c8bcb0'), vesRibbon: C(V.T), vesMitten: C(V['4']), vesMittenDark: C('#c89830'),
  vesStocking: C(V.Z), vesBoot: C('#1c1820'), vesBootLit: C('#4a4250'),
  kidHair: C(B['+']), kidHairLit: C(B['-']), kidHairDark: C(B['/']), kidSkin: C(B.C), kidShirt: C(B['3']), kidStripe: C(B.U),
  kidStripeDark: C(B.Z), kidTrousers: C(B.D), kidPatch: C(B.w), kidBoot: C(B[')']), kidSole: C(B.L),
  steel: C(B.M), steelLit: C(B.S), steelDark: C(B.O), handle: C(B.l),
  umb: C(V.q), umbRib: C(V.Q), umbLit: C('#9e547c'), umbShade: C('#5e2c4a'), umbDeep: C('#46203c'), umbPatch: C(V['4']),
  shaft: C(V.d), shaftLit: C('#a0703e'),
};

// --- Layout (pixels on the trio's own canvas) -------------------------------------------------------------------
export const TRIO_W = 122;
export const TRIO_H = 138;
const VX = 22; // Ves's doubled sprite, top-left (her head's top)
const VY = 42;
// The middle of her: where callers put the point they give.
export const TRIO_ANCHOR = { x: VX + 12, y: VY + 16 };

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// A strand of something light in the wind (hair, a scarf's end, a ribbon): from `x, y`, heading `angle` (0 is to
// the right, -PI/2 straight up), `len` long, `w0` wide at the root narrowing to `w1`, a wave running down it.
function strand(b, x, y, angle, len, w0, w1, t, o) {
  const pts = [];
  let px = x;
  let py = y;
  for (let i = 0; i <= len; i++) {
    const s = i / Math.max(1, len);
    const a = angle + Math.sin(t * (o.speed ?? 8) - i * (o.waves ?? 0.55) + (o.phase ?? 0)) * (o.amp ?? 0.35) * s + (o.curl ?? 0) * s;
    pts.push([px, py, s]);
    px += Math.cos(a);
    py += Math.sin(a);
  }
  for (const [sx, sy, s] of pts) {
    const w = lerp(w0, w1, s);
    const c = o.band && s > o.band[0] && s < o.band[1] ? o.bandColour : s < 0.5 || !o.tip ? o.colour : o.tip;
    if (w <= 1.2) b.set(sx, sy, c);
    else b.disc(sx, sy, w / 2 - 0.25, c);
  }
  if (o.lit) for (const [sx, sy, s] of pts) if (s > 0.15 && s < 0.85 && Math.round(sx + sy) % 3 === 0) b.set(sx, sy - 1, o.lit);
  return pts[pts.length - 1];
}

// Her umbrella, its tip at `tx, ty`, its shaft leaning `tilt` (radians, the top to the right). `open`: 0 furled
// (the ribs down along the shaft, the cloth in loose folds), 1 full, a little over 1 as it snaps open. The ribs are
// drawn from the tip; the cloth between each pair is a panel, lit on the left, in shade on the right; the hem
// between ribs pulls up in a scallop when taut and bellies out when furled; it flutters when open.
function umbrella(b, tx, ty, tilt, open, t) {
  const R = 24;
  const a = lerp(0.14, 1.08, clamp(open)) + (open > 1 ? (open - 1) * 0.6 : 0);
  const N = 8;
  const ends = [];
  for (let i = 0; i <= N / 2; i++) {
    // From her left (phi = PI) round the front to her right (phi = 0).
    const phi = Math.PI - (i / (N / 2)) * Math.PI;
    const r = R * Math.sin(a) * (1 + (open > 0.7 ? Math.sin(t * 12 + i * 1.9) * 0.025 : 0));
    const down = R * Math.cos(a) * 0.9 + r * Math.sin(phi) * 0.3;
    ends.push({ phi, p: rot([r * Math.cos(phi), down], tilt) });
  }
  const tip = [0, 0];
  // A rib's curve from the tip out to its end: open, it runs out nearly flat from the tip and curves down to its
  // end (a dome); furled, it runs straight down beside the shaft.
  const ribPts = (e) => {
    const out = [];
    const k = clamp(open);
    const [ex, ey] = e.p;
    for (let j = 0; j <= 10; j++) {
      const s = j / 10;
      out.push([ex * lerp(s, Math.sin((s * Math.PI) / 2), k * 0.55), ey * lerp(s, s ** 2.1, k)]);
    }
    return out;
  };
  // The hem between two rib ends: pulled up (taut) or bellied out (furled), fluttering.
  const hem = (e0, e1, i) => {
    const out = [];
    const sag = 1.5 * clamp(open) - 2.2 * (1 - clamp(open)) + (open > 0.7 ? Math.sin(t * 14 + i * 2.3) * 0.45 : 0);
    const [x0, y0] = e0.p;
    const [x1, y1] = e1.p;
    for (let k = 1; k < 6; k++) {
      const s = k / 6;
      const lift = Math.sin(s * Math.PI) * sag;
      const out2 = open < 0.6 ? Math.sin(s * Math.PI) * (1 - open) * 2.2 * Math.sign(lerp(x0, x1, s) || 1) : 0;
      out.push([lerp(x0, x1, s) + out2, lerp(y0, y1, s) - lift]);
    }
    return out;
  };
  const place = (pts) => pts.map(([x, y]) => [tx + x, ty + y]);
  // Each panel: the tip, down one rib, along the hem, back up the next.
  const tones = [COL.umbLit, COL.umbLit, COL.umb, COL.umbShade];
  for (let i = 0; i < N / 2; i++) {
    const e0 = ends[i];
    const e1 = ends[i + 1];
    const pts = [tip, ...ribPts(e0).slice(1), ...hem(e0, e1, i), ...ribPts(e1).reverse().slice(0, -1)];
    b.poly(place(pts), tones[i]);
    // Loose cloth, furled or half open: dark creases down the middle of each panel.
    if (open < 0.85) {
      const mid = [(e0.p[0] + e1.p[0]) / 2, (e0.p[1] + e1.p[1]) / 2];
      const fold = rot([0, 0], 0);
      for (let k = 2; k < 9; k++) {
        const s = k / 9;
        b.set(tx + mid[0] * s + fold[0], ty + mid[1] * s - Math.sin(s * Math.PI) * 1.2, COL.umbDeep);
      }
    }
  }
  // Light along the top of the dome on the left; the patch, sewn on long ago (mustard, as on her umbrella).
  if (open > 0.6) {
    const e = ends[1].p;
    for (let k = 2; k < 7; k++) { const s = k / 9; b.set(tx + e[0] * s * 0.8 - 1, ty + e[1] * s - 2.2 * Math.sin(s * Math.PI), C('#c07a9e')); }
    const pe = ends[3].p;
    const px = Math.round(tx + pe[0] * 0.55 - 2);
    const py = Math.round(ty + pe[1] * 0.55 - 1);
    b.rect(px, py, 3, 3, COL.umbPatch); b.set(px, py, C('#f8dc80')); b.set(px + 2, py + 2, COL.vesMittenDark);
  }
  // The ribs, and their little tips.
  for (const e of ends) {
    const pts = place(ribPts(e));
    for (let k = 0; k + 1 < pts.length; k++) b.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], COL.umbRib);
    const [ex, ey] = pts[pts.length - 1];
    b.set(ex, ey + 1, COL.umbRib);
  }
  // The finial on top.
  const [fx, fy] = rot([0, -2], tilt);
  b.rect(tx + fx - 1, ty + fy - 1, 2, 3, COL.shaft); b.set(tx + fx - 1, ty + fy - 1, COL.shaftLit);
}

// --- Composing them ---------------------------------------------------------------------------------------------
let buf = null;
let layer = null;
let canvas = null;
let small = null;
const blit = (b, sprite, x, y, shear = null) => {
  for (const [px, py, c] of sprite.px) b.set(x + px + (shear ? shear(y + py) : 0), y + py, c);
};
// Paints the layer onto the picture with its own outline, then clears it for the next.
const flush = () => { layer.outline(); buf.over(layer); layer.clear(); };

// `o`: open (the umbrella, as above), swing (-1 to 1: Bramble out to one side on the end of the chain), warm /
// cool (the evening's last light on their left, the night on their right), dim, under (the town's light from below).
export function composeBigTrio(t, o = {}) {
  const a = art();
  buf ??= new Buf(TRIO_W, TRIO_H);
  layer ??= new Buf(TRIO_W, TRIO_H);
  buf.clear();
  layer.clear();
  const open = o.open ?? 1;
  const calm = clamp(open);

  // Ves's raised arm and the umbrella she holds up by it. Her hand is above her head, to her right (your left);
  // the shaft goes up from it, leaning a little over the other two.
  const hand = [VX + 1 + Math.sin(t * 1.3) * 0.6, VY - 6];
  const tilt = 0.24 + Math.sin(t * 1.3 + 0.4) * 0.035;
  const tipX = hand[0] + Math.sin(tilt) * 27;
  const tipY = hand[1] - Math.cos(tilt) * 27;
  // The shaft, from just under her hand (its crook curls round under her fist) up into the canopy.
  layer.line(hand[0], hand[1] + 2, tipX, tipY, COL.shaft);
  layer.line(hand[0] + 1, hand[1] + 2, tipX + 1, tipY, COL.shaftLit);
  layer.set(hand[0] + 1, hand[1] + 4, COL.shaft); layer.set(hand[0] + 2, hand[1] + 5, COL.shaft); layer.set(hand[0] + 3, hand[1] + 4, COL.shaft);
  flush();
  umbrella(layer, tipX, tipY, tilt, open, t);
  flush();

  // Her hair, behind her: the long locks past her shoulders, lifted by the air coming up.
  strand(layer, VX + 4, VY + 13, Math.PI * 0.62, 9, 3, 1.5, t, { colour: COL.vesHair, tip: COL.vesHair, lit: COL.vesHairLit, amp: 0.45, speed: 5.5, curl: -1.1, phase: 0 });
  strand(layer, VX + 20, VY + 13, Math.PI * 0.38, 9, 3, 1.5, t, { colour: COL.vesHair, tip: COL.vesHair, lit: COL.vesHairLit, amp: 0.45, speed: 5.1, curl: 1.0, phase: 1.3 });
  strand(layer, VX + 6, VY + 15, Math.PI * 0.7, 6, 2, 1, t, { colour: COL.vesHair, amp: 0.5, speed: 6.3, curl: -1.3, phase: 2.2 });
  // Her scarf's end, from behind her shoulder, streaming up and out (white, the pink stripe near its end).
  strand(layer, VX + 19, VY + 19, -0.25, 10, 4, 2.5, t, { colour: COL.vesScarf, band: [0.6, 0.76], bandColour: COL.vesRibbon, tip: COL.vesScarfDark, amp: 0.45, speed: 7.5, curl: -0.6 });
  flush();

  // Her legs, dangling together, swaying a little; her boots.
  const vesSway = Math.sin(t * 1.9) * 0.12;
  for (const [i, hx] of [[0, VX + 9], [1, VX + 15]]) {
    const ang = Math.PI / 2 + vesSway + Math.sin(t * 3.1 + i * Math.PI) * 0.06;
    const fx = hx + Math.cos(ang) * 7;
    const fy = VY + 33 + Math.sin(ang) * 7;
    layer.limb([[hx, VY + 32], [fx, fy]], 3, COL.vesStocking);
    layer.rect(fx - 2 + i, fy, 4, 3, COL.vesBoot); layer.set(fx - 1 + i, fy, COL.vesBootLit);
  }
  flush();
  // Her coat's hem, below the sprite's coat: flaring out a little and fluttering.
  {
    const pts = [[VX + 2, VY + 29]];
    for (let x = VX + 1; x <= VX + 23; x++) {
      const u = (x - VX - 1) / 22;
      pts.push([x + (u - 0.5) * 2.4 * calm, VY + 34 + Math.sin(t * 8.5 - x * 0.55) * 1.1 + Math.sin(u * Math.PI) * 0.5]);
    }
    pts.push([VX + 22, VY + 29]);
    layer.poly(pts, COL.vesCoat);
    for (const x of [VX + 5, VX + 18]) for (let y = VY + 29; y < VY + 35; y++) layer.set(x + Math.round((y - VY - 29) * (x < VX + 12 ? -0.3 : 0.3)), y, COL.vesCoatDark);
  }
  blit(layer, a.ves, VX, VY);
  // The ribbon in her hair: two short tails off the bow, flicking.
  strand(layer, VX + 23, VY + 6, -0.5, 5, 2, 1, t, { colour: COL.vesRibbon, amp: 0.7, speed: 11, phase: 0.5 });
  strand(layer, VX + 23, VY + 8, 0.2, 4, 2, 1, t, { colour: COL.vesRibbon, amp: 0.7, speed: 10, phase: 2.1 });
  flush();
  // Her arm up to the umbrella (a sleeve of her coat, her mitten round the shaft).
  layer.limb([[VX + 4, VY + 20], [VX - 3, VY + 7 + Math.sin(t * 1.3) * 0.5], [hand[0], hand[1] + 1]], 5, COL.vesCoat);
  layer.line(VX + 2, VY + 19, VX - 3, VY + 9, COL.vesCoatLit);
  layer.disc(hand[0], hand[1], 2.6, COL.vesMitten); layer.set(hand[0] - 1, hand[1] - 1, C('#f8dc80')); layer.set(hand[0] + 1, hand[1] + 1, COL.vesMittenDark);
  flush();

  // The hero: hanging from her hand, a little lower and to her left (your right).
  const HX = VX + 34;
  const HY = VY + 19;
  const hold = [VX + 30 + Math.sin(t * 1.7) * 0.5, VY + 27];
  // Legs dangling, loose, one swinging a little behind the other.
  for (const [i, hx] of [[0, HX + 8], [1, HX + 15]]) {
    const ang = Math.PI / 2 + Math.sin(t * 2.4 + i * 2.6) * 0.28 + Math.sin(t * 1.9) * 0.08;
    const fx = hx + Math.cos(ang) * 7;
    const fy = HY + 30 + Math.sin(ang) * 7;
    layer.limb([[hx, HY + 29], [fx, fy]], 4, COL.heroPants);
    layer.rect(fx - 2, fy, 5, 3, COL.heroShoe); layer.rect(fx - 1, fy, 2, 1, COL.heroShoeLit);
  }
  flush();
  blit(layer, a.hero, HX, HY);
  // His hair: three tufts on top, lifting and flicking in the wind coming up.
  for (const [k, x] of [[0, HX + 8], [1, HX + 12], [2, HX + 16]]) {
    strand(layer, x, HY + 2, -Math.PI / 2 - 0.5 + k * 0.45, 3 + (k === 1 ? 1 : 0), 2, 1, t, { colour: COL.heroHair, tip: COL.heroHairLit, amp: 0.6, speed: 9 + k, phase: k * 1.7, waves: 1 });
  }
  flush();
  // His scarf's end, out behind him and up.
  strand(layer, HX + 17, HY + 19, -0.35, 13, 4, 2, t, { colour: COL.heroScarf, tip: COL.heroScarfLit, lit: COL.heroScarfLit, amp: 0.55, speed: 8, curl: -0.6, phase: 1 });
  flush();
  // Their hands: her free arm out to you, your left arm up to her; held.
  layer.limb([[VX + 20, VY + 20], [VX + 26, VY + 23], hold], 5, COL.vesCoat);
  flush();
  layer.limb([[HX + 4, HY + 21], [HX + 0, HY + 13], [hold[0] + 1, hold[1] + 2]], 4, COL.heroShirt);
  layer.line(HX + 3, HY + 20, HX, HY + 14, COL.heroShirtDark);
  layer.disc(hold[0] + 1, hold[1] + 2, 1.8, COL.heroSkin);
  layer.disc(hold[0] - 1, hold[1], 2.4, COL.vesMitten); layer.set(hold[0] - 2, hold[1] - 1, C('#f8dc80'));
  flush();

  // Bramble, on the end: holding your other hand, swinging from it like a bell rope, kicking, his free fist up.
  const grip = [HX + 28, HY + 29 + Math.sin(t * 2.7) * 0.6];
  const swing = (o.swing ?? 0) * 0.35;
  const BX = HX + 25;
  const BY = HY + 20;
  // (All of him moves out together, so his face stays whole; his arm and legs take up the swing.)
  const out = Math.round(Math.sin(swing) * 12);
  const shear = () => out;
  // His legs: kicking, a knee coming up and the boot flicking out, one then the other.
  for (const [i, hx] of [[0, BX + 9], [1, BX + 17]]) {
    const ph = t * 5.5 + i * Math.PI;
    const thigh = Math.PI / 2 + Math.sin(ph) * 0.45 * (o.kicking ?? 1) + swing * 0.6;
    const knee = [hx + shear(BY + 35) + Math.cos(thigh) * 5, BY + 35 + Math.sin(thigh) * 5];
    const bend = (0.2 + 0.55 * (0.5 + 0.5 * Math.sin(ph + 1.2))) * (o.kicking ?? 1);
    const shin = thigh - (i ? -1 : 1) * 0 + bend * (i ? -1 : 1) * 0.6 - bend * 0.3;
    const foot = [knee[0] + Math.cos(shin) * 5, knee[1] + Math.sin(shin) * 5];
    layer.limb([[hx + shear(BY + 34), BY + 34], knee, foot], 4, COL.kidTrousers);
    if (i === 0) layer.rect(knee[0] - 1, knee[1] - 1, 2, 2, COL.kidPatch);
    layer.rect(foot[0] - 2, foot[1], 6, 3, COL.kidBoot); layer.rect(foot[0] - 2, foot[1] + 3, 6, 1, COL.kidSole);
  }
  flush();
  blit(layer, a.kid, BX + shear(BY + 18), BY);
  // His hair: the spikes bobbing (a few more pixels on their tips, catching the light).
  for (const [k, x, y] of [[0, BX + 12, BY + 1], [1, BX + 16, BY + 1], [2, BX + 21, BY + 2], [3, BX + 7, BY + 5]]) {
    strand(layer, x + shear(y), y, -Math.PI / 2 + (k - 1.5) * 0.4, 2 + (k % 2), 2, 1, t, { colour: COL.kidHair, tip: COL.kidHairLit, amp: 0.7, speed: 10 + k * 1.3, phase: k * 2, waves: 1 });
  }
  flush();
  // His grandad's hatchet, through his belt.
  {
    const hx = BX + 19 + shear(BY + 34);
    layer.line(hx, BY + 31, hx + 3, BY + 40, COL.handle);
    layer.rect(hx - 3, BY + 30, 5, 3, COL.steel); layer.set(hx - 3, BY + 30, COL.steelLit); layer.set(hx - 3, BY + 31, COL.steelLit); layer.set(hx + 1, BY + 32, COL.steelDark);
  }
  flush();
  // His free arm, flung up, the fist going round.
  {
    const sh = [BX + 21 + shear(BY + 24), BY + 24];
    const wave = Math.sin(t * 6.2);
    layer.limb([sh, [sh[0] + 4, sh[1] - 5 + wave], [sh[0] + 4 + wave * 2, sh[1] - 11]], 4, COL.kidShirt);
    layer.line(sh[0] + 1, sh[1] - 1, sh[0] + 4, sh[1] - 5 + wave, COL.kidStripe);
    layer.disc(sh[0] + 4 + wave * 2, sh[1] - 12.5, 2, COL.kidSkin);
  }
  flush();
  // Your right arm down to him, and his left up to you: held.
  layer.limb([[HX + 20, HY + 21], [HX + 24, HY + 25], grip], 4, COL.heroShirt);
  flush();
  {
    const sh = [BX + 5 + shear(BY + 24), BY + 24];
    layer.limb([sh, [sh[0] - 2, sh[1] - 6], [grip[0] + 1, grip[1] + 2]], 4, COL.kidShirt);
    layer.line(sh[0] - 1, sh[1] - 1, sh[0] - 2, sh[1] - 6, COL.kidStripe);
    layer.disc(grip[0] + 1, grip[1] + 2, 2, COL.kidSkin);
    layer.disc(grip[0] - 0.5, grip[1], 1.6, COL.heroSkin);
  }
  flush();

  // The last of the evening along their left edges: a pixel of warm light inside the outline.
  const warm = o.warm ?? 0.25;
  if (warm > 0.05) {
    const k = clamp(warm * 1.6, 0, 0.6);
    const { d, w, h } = buf;
    for (let y = 0; y < h; y++) {
      for (let x = 1; x < w; x++) {
        const c = d[y * w + x];
        if (!c || c === OUTC || d[y * w + x - 1] !== OUTC || (x > 1 && d[y * w + x - 2])) continue;
        const r = c & 255; const g = (c >> 8) & 255; const bb = (c >> 16) & 255;
        d[y * w + x] = pack(Math.round(lerp(r, 255, k)), Math.round(lerp(g, 206, k)), Math.round(lerp(bb, 150, k)));
      }
    }
  }

  canvas ??= Object.assign(document.createElement('canvas'), { width: TRIO_W, height: TRIO_H });
  const g = canvas.getContext('2d');
  const img = g.createImageData(TRIO_W, TRIO_H);
  new Uint32Array(img.data.buffer).set(buf.d);
  g.putImageData(img, 0, 0);
  // The light on them: the evening down one side, the night on the other, the town's from below.
  g.globalCompositeOperation = 'source-atop';
  const side = g.createLinearGradient(0, 0, TRIO_W, 0);
  side.addColorStop(0, `rgba(255, 168, 96, ${(warm * 0.8).toFixed(3)})`);
  side.addColorStop(0.5, 'rgba(255, 168, 96, 0)');
  side.addColorStop(0.55, 'rgba(30, 40, 110, 0)');
  side.addColorStop(1, `rgba(30, 40, 110, ${(o.cool ?? 0.3).toFixed(3)})`);
  g.fillStyle = side;
  g.fillRect(0, 0, TRIO_W, TRIO_H);
  if (o.dim) { g.fillStyle = `rgba(24, 28, 84, ${o.dim.toFixed(3)})`; g.fillRect(0, 0, TRIO_W, TRIO_H); }
  if (o.under) {
    const up = g.createLinearGradient(0, TRIO_H, 0, TRIO_H * 0.3);
    up.addColorStop(0, `rgba(255, 196, 110, ${o.under.toFixed(3)})`);
    up.addColorStop(1, 'rgba(255, 196, 110, 0)');
    g.fillStyle = up;
    g.fillRect(0, 0, TRIO_W, TRIO_H);
  }
  g.globalCompositeOperation = 'source-over';
  return canvas;
}

// Draws them with Ves's middle at (x, y). `far`: half size, for when they're small out over the valley (the big
// picture shrunk, each pixel the average of four, then its edge made hard again so it still sits in the pixels).
export function drawBigTrio(g, x, y, t, o = {}, far = false) {
  const c = composeBigTrio(t, o);
  g.imageSmoothingEnabled = false;
  if (!far) {
    g.drawImage(c, Math.round(x - TRIO_ANCHOR.x), Math.round(y - TRIO_ANCHOR.y));
    return;
  }
  const sw = TRIO_W / 2;
  const sh = TRIO_H / 2;
  small ??= Object.assign(document.createElement('canvas'), { width: sw, height: sh });
  const sg = small.getContext('2d', { willReadFrequently: true });
  sg.clearRect(0, 0, sw, sh);
  sg.imageSmoothingEnabled = true;
  sg.imageSmoothingQuality = 'high';
  sg.drawImage(c, 0, 0, sw, sh);
  const img = sg.getImageData(0, 0, sw, sh);
  const d = img.data;
  for (let i = 3; i < d.length; i += 4) {
    const a = d[i];
    d[i] = a > 96 ? 255 : 0;
  }
  sg.putImageData(img, 0, 0);
  g.drawImage(small, Math.round(x - TRIO_ANCHOR.x / 2), Math.round(y - TRIO_ANCHOR.y / 2));
}
