import { Pix, dissolve, recolour, clip, shiftRows, flipV } from './pixKit.js';
import { lean, press, petal, ring, eye } from './ch7Kit.js';

// Chapter 7, act one: the five monsters of the valley (draft). Old household
// things that woke at a hundred, and a fish. Each has the same clips the other
// monsters have: idle, windup, hurt, death, spared. Out in a room a monster is
// its battle picture, shrunk to fit if it is big. Drawn in code (see pixKit.js).

const PINK = { p: '#f7c1d3', P: '#e8809f' };

// ---------------------------------------------------------------------------
// OLD BROLLY, 36x40: an oiled-paper umbrella a hundred years in a stand, with
// one eye, hopping on its handle, which wears a clog. Proud and stiff: it
// stands half-shut and very upright and glares, as if you were holding
// yourself wrong. The paper is vermilion with a cream ring round it, a patch
// pasted on, and a petal that it has not noticed. Idle, it hops on the spot;
// before an attack it throws itself open and spins; hit, it snaps shut;
// beaten, it folds and keels over; spared, it opens wide and twirls.
export const OLD_BROLLY_PALETTE = {
  k: '#1a1218',
  r: '#d8452f',
  R: '#f2714f',
  d: '#9c2a26',
  w: '#f4e8cc',
  W: '#d6c39c',
  b: '#c2a55c',
  B: '#8a6f34',
  e: '#fffdf2',
  i: '#e8b83a',
  ...PINK,
};

// pose: open (0 shut to 1 wide), hop (pixels off the ground; below 0 it
// crouches), look ('on' | 'glare' | 'x' | 'glad' | 'shut'), spin (0-3, the
// ribs going round).
function drawBrolly(pose) {
  const { open = 0.3, hop = 0, look = 'on', spin = 0 } = pose;
  const g = new Pix(36, 40);
  const cx = 18;
  const apex = 5 - hop;
  const tall = Math.round(21 - open * 10);
  const wide = 7 + open * 9;
  const power = 0.75 - open * 0.3;
  const half = (t) => Math.max(0.6, wide * Math.pow(t, power));
  // The handle, which is its leg, and the clog on the end of it.
  const footY = 35 - Math.max(0, hop);
  const from = apex + tall + 1;
  g.rect(cx - 1, from, 2, footY - from, 'b');
  for (let y = from + 2; y < footY; y += 4) g.rect(cx - 1, y, 2, 1, 'B');
  g.rect(cx - 6, footY, 11, 2, 'b');
  g.rect(cx - 6, footY, 11, 1, 'w');
  g.rect(cx - 4, footY + 2, 2, 2, 'B');
  g.rect(cx + 1, footY + 2, 2, 2, 'B');
  g.set(cx - 3, footY - 1, 'r');
  g.set(cx + 2, footY - 1, 'r');
  // The paper.
  for (let y = 0; y <= tall; y++) {
    const t = y / tall;
    const h = half(t);
    for (let x = Math.round(cx - h); x <= Math.round(cx + h); x++) {
      const u = (x - cx) / Math.max(h, 1);
      const band = t > 0.66 && t < 0.86;
      g.set(x, apex + y, band ? (u > 0.35 ? 'W' : 'w') : u < -0.4 ? 'R' : u > 0.45 ? 'd' : 'r');
    }
  }
  // The ribs under the paper, going round when it spins.
  for (const f0 of [-0.7, -0.35, 0, 0.35, 0.7]) {
    const f = f0 + spin * 0.085;
    for (let y = 2; y <= tall; y++) {
      const x = cx + f * half(y / tall);
      g.set(x, apex + y, g.get(x, apex + y) === 'w' || g.get(x, apex + y) === 'W' ? 'W' : 'd');
    }
  }
  // The scalloped rim, in its own shadow.
  const rim = Math.round(half(1));
  for (let x = cx - rim + 1; x <= cx + rim - 1; x++) if ((((x - cx + spin) % 4) + 4) % 4 !== 0) g.set(x, apex + tall + 1, 'd');
  // The knob on top.
  g.rect(cx, apex - 2, 1, 2, 'B');
  g.set(cx, apex - 3, 'b');
  // A patch pasted on, long ago.
  const patchY = apex + Math.round(tall * 0.12);
  if (open > 0.5) { g.rect(cx + 6, apex + Math.round(tall * 0.5), 3, 3, 'w'); g.set(cx + 7, apex + Math.round(tall * 0.5) + 1, 'W'); }
  else { g.rect(cx, patchY + 1, 2, 2, 'w'); g.set(cx + 1, patchY + 2, 'W'); }
  // The one eye.
  const ey = apex + Math.round(tall * 0.46);
  const er = Math.min(4, half(0.4) - 0.6);
  if (look === 'x') {
    g.line(cx - 3, ey - 2, cx + 2, ey + 3, 'k');
    g.line(cx + 2, ey - 2, cx - 3, ey + 3, 'k');
  } else if (look === 'glad') {
    g.line(cx - 3, ey + 1, cx - 1, ey - 1, 'k');
    g.line(cx, ey - 1, cx + 2, ey + 1, 'k');
    g.set(cx - 4, ey + 2, 'k');
    g.set(cx + 3, ey + 2, 'k');
  } else if (look === 'shut') {
    g.line(cx - 3, ey, cx + 2, ey, 'k');
  } else {
    g.disc(cx - 0.5, ey, er + 0.8, er + 0.3, 'k');
    g.disc(cx - 0.5, ey, er, er - 0.4, 'e');
    g.disc(cx - 1, ey + 0.5, 1.7, 1.7, 'i', ['e']);
    g.rect(cx - 2, ey, 2, 2, 'k');
    g.set(cx - 2, ey, 'e');
    if (look === 'glare') {
      // A heavy lid, slanted: it does not approve.
      g.line(cx - er - 1, ey - er, cx + er, ey - 1, 'd', 2);
      g.line(cx - er - 1, ey - er - 1, cx + er, ey - 2, 'k');
    }
  }
  // A petal it hasn't noticed.
  petal(g, cx - Math.round(half(0.3)) + 1, apex + Math.round(tall * 0.3) - 1, spin);
  g.outline('k');
  return g.rows();
}

const BROLLY_FLASH = { r: 'w', R: 'e', d: 'R' };

export const OLD_BROLLY_SPRITE = drawBrolly({});

export const OLD_BROLLY_ANIM = {
  chips: ['#d8452f', '#f4e8cc', '#c2a55c'],
  idle: clip(4, [0, 1, 2, 3], (i) => lean(drawBrolly({ hop: [0, 2, 0, -1][i], open: [0.3, 0.25, 0.3, 0.38][i], look: i === 3 ? 'glare' : 'on' }), [0, 1, 0, -1][i])),
  windup: clip(8, [0, 1, 2, 3], (i) => drawBrolly({ open: [0.6, 0.85, 1, 1][i], spin: i, look: 'glare', hop: [-1, 0, 1, 1][i] })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = lean(drawBrolly({ open: 0, look: 'x', hop: i < 2 ? 1 : 0 }), [3, 4, 2, 1][i]);
    return i === 0 ? recolour(rows, BROLLY_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => {
    const shut = drawBrolly({ open: 0, look: i < 1 ? 'x' : 'shut' });
    const fallen = press(lean(shut, [-3, -9, -14, -16, -16, -16][i]), [0, 0, 0.25, 0.5, 0.6, 0.6][i]);
    return dissolve(fallen, [0, 0, 0, 0.2, 0.5, 0.8][i], 17);
  }),
  spared: clip(5, [0, 1, 2, 3], (i) => drawBrolly({ open: 1, look: 'glad', spin: i, hop: i % 2 })),
};

// ---------------------------------------------------------------------------
// CLATTERCLOGS, 36x30: a pair of wooden sandals out walking with nobody in
// them. Brisk and self-important, forever marking time; each has a small
// cross face on the side of its board. Idle, they step on the spot, left,
// right; before an attack the near one rears up to stamp; hit, one is knocked
// clean over; beaten, both lie on their backs; spared, they stand neatly side
// by side and tap.
export const CLATTERCLOGS_PALETTE = {
  k: '#1a1218',
  w: '#c99a5e',
  W: '#e6c088',
  d: '#8a5f36',
  r: '#d8452f',
  R: '#f2826a',
  e: '#fffdf2',
  u: '#d9cdb8',
  ...PINK,
};

// One clog, its board's top-left at (x, y): `tilt` tips it (toe up when above
// 0), `flip` lays it on its back, teeth in the air.
function clog(g, x, y, { tilt = 0, look = 'on', flip = 0 } = {}) {
  const at = (i) => y + Math.round((i - 8) * -tilt);
  for (let i = 0; i < 17; i++) {
    const yy = at(i);
    const end = i === 0 || i === 16;
    if (!end) g.set(x + i, yy, flip ? 'd' : 'W');
    g.set(x + i, yy + 1, 'w');
    g.set(x + i, yy + 2, 'w');
    if (!end) g.set(x + i, yy + 3, flip ? 'W' : 'd');
    // The two teeth it stands on.
    if ((i >= 3 && i <= 5) || (i >= 11 && i <= 13)) {
      for (let j = 1; j <= 4; j++) g.set(x + i, flip ? yy - j : yy + 3 + j, i === 5 || i === 13 ? 'd' : 'w');
    }
  }
  // The red thong, an arch over the board (under it, on its back).
  const side = flip ? 1 : -1;
  const base = (i) => at(i) + (flip ? 4 : -1);
  for (let i = 3; i <= 12; i++) g.set(x + i, base(i), 'r');
  for (let i = 4; i <= 11; i++) g.set(x + i, base(i) + side, i < 7 ? 'R' : 'r');
  for (let i = 5; i <= 8; i++) g.set(x + i, base(i) + side * 2, 'R');
  // The face on the side of the board.
  const fy = at(2) + 1;
  if (look === 'x') {
    eye(g, x + 2, fy, 'x', { dark: 'k' });
  } else {
    eye(g, x + 2, fy, look === 'glare' ? 'on' : look, { dark: 'k' });
    eye(g, x + 6, at(6) + 1, look === 'glare' ? 'on' : look, { dark: 'k' });
    if (look === 'glare' && !flip) { g.set(x + 3, at(3), 'd'); g.set(x + 4, at(4), 'd'); g.set(x + 5, at(5), 'd'); g.set(x + 6, at(6), 'd'); }
  }
}

// pose: a and b (how high the near and far clog are lifted), ta and tb (their
// tilt), look, flipA and flipB (on their backs), dust (0-2 puffs at the feet).
function drawClogs(pose) {
  const { a = 0, b = 0, ta = 0, tb = 0, look = 'on', flipA = 0, flipB = 0, dust = 0, together = 0 } = pose;
  const g = new Pix(36, 30);
  clog(g, together ? 17 : 16, (together ? 19 : 16) - b + (flipB ? 3 : 0), { tilt: tb, look, flip: flipB });
  clog(g, together ? 1 : 3, 20 - a + (flipA ? 3 : 0), { tilt: ta, look, flip: flipA });
  g.outline('k');
  for (let i = 0; i < dust; i++) {
    g.set(2 + i * 3, 27 - i, 'u');
    g.set(21 + i * 2, 28 - i, 'u');
    g.set(13 - i, 28, 'u');
  }
  return g.rows();
}

const CLOG_FLASH = { w: 'e', W: 'e', d: 'W' };

export const CLATTERCLOGS_SPRITE = drawClogs({});

export const CLATTERCLOGS_ANIM = {
  chips: ['#c99a5e', '#8a5f36', '#d8452f'],
  idle: clip(5, [0, 1, 2, 3], (i) => drawClogs({ a: [0, 3, 0, 0][i], ta: i === 1 ? 0.15 : 0, b: [0, 0, 0, 3][i], tb: i === 3 ? 0.15 : 0, dust: i % 2 ? 0 : 1 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawClogs({ a: [4, 7, 9, 9][i], ta: [0.2, 0.3, 0.38, 0.38][i], b: i === 3 ? 1 : 0, look: 'glare', dust: i < 2 ? 2 : 0 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawClogs({ a: i < 2 ? 3 : 1, ta: -0.3, b: 4 - i, flipB: 1, look: 'x' }), i < 2 ? 1 : 0, 0);
    return i === 0 ? recolour(rows, CLOG_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => (i < 2
    ? drawClogs({ a: 2 - i * 2, ta: -0.35, flipB: 1, look: 'x' })
    : dissolve(drawClogs({ flipA: 1, flipB: 1, look: 'x' }), (i - 2) * 0.25, 23))),
  spared: clip(5, [0, 1, 2, 3], (i) => drawClogs({ together: 1, look: 'glad', a: i === 1 ? 2 : 0, b: i === 3 ? 2 : 0 })),
};

// ---------------------------------------------------------------------------
// KETTLE BADGER, 42x34, facing left: an iron tea kettle that is half a
// badger, out of the lucky kettle tale: a masked brown face out of one side, a
// ringed tail out of the other, four short legs underneath. A show-off, jolly
// and a bit too pleased with itself; the lid rattles when it laughs. Idle, it
// simmers, tail going; before an attack its cheeks fill and the lid lifts on
// the steam; hit, the lid jumps and its eyes cross; beaten, it pulls
// everything in and is only a kettle; spared, it sits back, lid tipped like
// a hat.
export const KETTLE_BADGER_PALETTE = {
  k: '#16121a',
  i: '#40444d',
  I: '#5f6671',
  h: '#8b939e',
  j: '#272a31',
  y: '#d9a441',
  Y: '#f6d77a',
  n: '#a06c3a',
  N: '#5c3b22',
  c: '#f1dfb8',
  e: '#fffdf2',
  w: '#f3f6f8',
  s: '#b9c6cf',
  ...PINK,
};

// pose: dy (bob), lid (pixels the lid is lifted), tip (the lid slid over, like
// a hat), steam (0-3, the puff off the spout), tail (-1 | 0 | 1), look, puff
// (cheeks full), step (0 | 1, which feet are up), hide (only a kettle).
function drawKettle(pose) {
  const { dy = 0, lid = 0, tip = 0, steam = 0, tail = 0, look = 'on', puff = 0, step = -1, hide = 0 } = pose;
  const g = new Pix(42, 34);
  const bx = 24;
  const by = 19 + dy + (hide ? 2 : 0);
  // The handle, an arch of iron over the lid.
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI + (i / 40) * Math.PI;
    g.set(bx + Math.cos(a) * 9, by - 8 + Math.sin(a) * 8, 'j');
    g.set(bx + Math.cos(a) * 8, by - 8 + Math.sin(a) * 7, 'i');
  }
  // The tail, ringed.
  if (!hide) {
    const ty = by + 2 - tail * 2;
    g.line(33, by + 5, 38, ty + 1, 'n', 5);
    g.disc(38, ty, 3, 3, 'n');
    g.line(35, by + 1, 37, by + 6, 'N');
    g.line(37, ty - 2, 40, ty + 2, 'N');
    g.disc(39, ty - 2, 1.5, 1.5, 'c');
  }
  // The spout.
  g.line(33, by - 3, 38, by - 9, 'i', 3);
  g.set(38, by - 10, 'j');
  g.set(39, by - 9, 'j');
  // The legs (or the kettle's own foot, when it is only a kettle).
  if (hide) g.rect(17, by + 9, 15, 1, 'j');
  else [[15, 0], [19, 1], [28, 1], [32, 0]].forEach(([x, s]) => g.rect(x, by + 8, 3, step === s ? 3 : 4, 'N'));
  // The pot.
  g.disc(bx, by, 12, 9, 'i');
  g.disc(bx - 3, by - 3, 8, 5, 'I', ['i']);
  g.disc(bx - 5, by - 5, 3, 1.5, 'h', ['I']);
  g.disc(bx + 2, by + 7, 10, 2.5, 'j', ['i']);
  // The hobnail pattern cast into it.
  for (let yy = -4; yy <= 5; yy += 3) {
    for (let xx = -10; xx <= 10; xx += 3) {
      const px = bx + xx + (yy % 2 ? 1 : 0);
      const here = g.get(px, by + yy);
      if (here === 'i') g.set(px, by + yy, 'I');
      else if (here === 'I') g.set(px, by + yy, 'h');
    }
  }
  // The lid and its brass knob; steam in the gap when it lifts.
  const ly = by - 9 - lid;
  const lx = bx + tip * 3;
  for (let j = 0; j < lid; j++) for (let x = bx - 5; x <= bx + 5; x++) g.set(x, ly + 2 + j, (x + j) % 2 ? 'w' : 's');
  g.disc(lx, ly, 7, 2, 'I');
  g.rect(lx - 6, ly + 1 + (tip ? 1 : 0), 13, 1, 'j');
  g.rect(lx - 1 + tip, ly - 3, 2, 2, 'y');
  g.set(lx - 1 + tip, ly - 3, 'Y');
  petal(g, lx + 3, ly - 1, 1);
  // The badger's head.
  if (!hide) {
    const hx = 9;
    const hy = by + 1;
    g.disc(hx - 2, hy - 6, 2, 2, 'n');
    g.disc(hx + 4, hy - 6, 2, 2, 'n');
    g.set(hx - 2, hy - 6, 'N');
    g.set(hx + 4, hy - 6, 'N');
    g.disc(hx, hy, 6.5 + puff, 5.5, 'n');
    g.disc(hx - 2, hy - 1.5, 2.6, 2.2, 'N', ['n']);
    g.disc(hx + 4, hy - 1.5, 2.2, 2.2, 'N', ['n']);
    g.disc(hx - 3, hy + 2.5, 3.6 + puff, 2.4 + puff * 0.5, 'c');
    g.rect(hx - 7, hy + 1, 2, 1, 'k');
    if (look === 'glad') { g.set(hx - 5, hy + 4, 'N'); g.set(hx - 4, hy + 4, 'N'); g.set(hx - 3, hy + 3, 'N'); }
    else if (puff) g.set(hx - 6, hy + 3, 'N');
    else g.rect(hx - 5, hy + 4, 2, 1, 'N');
    const face = { dark: 'k', white: 'e' };
    if (look === 'glad' || look === 'shut') {
      eye(g, hx - 3, hy - 3, look, { dark: 'c' });
      eye(g, hx + 3, hy - 3, look, { dark: 'c' });
    } else if (look === 'x') {
      eye(g, hx - 3, hy - 2, 'x', { dark: 'c' });
      eye(g, hx + 3, hy - 2, 'x', { dark: 'c' });
    } else {
      eye(g, hx - 3, hy - 2, look, face);
      eye(g, hx + 3, hy - 2, look, face);
    }
  }
  g.outline('k');
  // Steam off the spout.
  for (let i = 0; i < steam; i++) {
    g.set(39 + (i % 2), by - 13 - i * 2, 'w');
    g.set(38 + ((i + 1) % 2) * 2, by - 14 - i * 2, 's');
  }
  return g.rows();
}

const KETTLE_FLASH = { i: 'h', I: 'w', j: 'I', n: 'c', N: 'n' };

export const KETTLE_BADGER_SPRITE = drawKettle({});

export const KETTLE_BADGER_ANIM = {
  chips: ['#40444d', '#a06c3a', '#f3f6f8'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawKettle({ tail: [0, 1, 0, -1][i], steam: [1, 2, 3, 0][i], lid: i === 2 ? 1 : 0, dy: i === 2 ? -1 : 0 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawKettle({ puff: 1, lid: [1, 2, 3, 2][i], steam: 3, look: 'glare', tail: 1, step: i % 2 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawKettle({ lid: [5, 4, 2, 1][i], look: 'x', tail: -1 }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, KETTLE_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => (i < 1
    ? drawKettle({ look: 'x', lid: 2, tail: -1 })
    : dissolve(drawKettle({ hide: 1, steam: i < 3 ? 1 : 0 }), i > 1 ? (i - 1) * 0.2 : 0, 29))),
  spared: clip(5, [0, 1, 2, 3], (i) => drawKettle({ tip: 1, look: 'glad', tail: i % 2 ? 1 : -1, steam: i % 2 ? 2 : 1 })),
};

// ---------------------------------------------------------------------------
// RIVER KOI, 44x30, facing left: a fat old carp, white with orange and red on
// its back and one gold scale it is vain about, whiskers, heavy eyelids and a
// white eyebrow. It has seen everything in this river and thought little of
// it. It hangs over a ring of water it has just come out of. Idle, it
// mouths the air slowly, fins going; before an attack it swells and its eye
// opens wide; hit, it gapes; beaten, it rolls belly-up; spared, it blows a
// bubble and looks away, pleased.
export const RIVER_KOI_PALETTE = {
  k: '#1a1420',
  w: '#f7f1e3',
  W: '#d3c9b6',
  o: '#f28a2e',
  O: '#d4451f',
  y: '#f2c230',
  Y: '#fff0a8',
  l: '#f2aaa0',
  L: '#c9736c',
  e: '#fffdf2',
  a: '#7fc6e0',
  A: '#d8f3fb',
};

// pose: dy (bob), mouth (0 shut, 1, 2 wide), fin (-1 | 0 | 1), tail (-1 | 0 |
// 1), look ('on' | 'wide' | 'x' | 'glad'), puff (0 | 1 swollen), water (the
// ring below), bubble (0-3, a bubble rising from its mouth).
function drawKoi(pose) {
  const { dy = 0, mouth = 0, fin = 0, tail = 0, look = 'on', puff = 0, water = 1, bubble = 0 } = pose;
  const g = new Pix(44, 30);
  const cy = 13 + dy;
  // The tail, a fan.
  g.line(31, cy, 40, cy - 6 + tail, 'o', 4);
  g.line(31, cy, 40, cy + 6 + tail, 'o', 4);
  g.line(33, cy, 40, cy + tail, 'O', 3);
  g.line(36, cy - 3 + tail, 41, cy - 7 + tail, 'O');
  g.line(36, cy + 3 + tail, 41, cy + 7 + tail, 'O');
  g.set(41, cy - 5 + tail, 'w');
  g.set(41, cy + 5 + tail, 'w');
  // The fin along its back.
  g.disc(21, cy - 8 - puff, 6, 2, 'o');
  g.line(17, cy - 9 - puff, 25, cy - 9 - puff, 'O');
  // The body.
  g.disc(19, cy, 14 + puff, 8.5 + puff, 'w');
  g.disc(20, cy + 5 + puff, 12, 3.4, 'W', ['w']);
  g.disc(9, cy - 5, 5.5, 3.4, 'o', ['w']);
  g.disc(22, cy - 6 - puff, 7, 3.4, 'O', ['w']);
  g.disc(30, cy - 1, 3.4, 4, 'o', ['w', 'W']);
  g.disc(15, cy + 2, 2, 1.4, 'o', ['w']);
  // Scales: a scatter of small arcs.
  for (let yy = -3; yy <= 4; yy += 3) {
    for (let xx = 13; xx <= 30; xx += 4) {
      const px = xx + (yy % 2 ? 2 : 0);
      const here = g.get(px, cy + yy);
      if (here === 'w') g.set(px, cy + yy, 'W');
      else if (here === 'O') g.set(px, cy + yy, 'o');
    }
  }
  // The gold scale.
  g.rect(20, cy + 1, 2, 2, 'y');
  g.set(20, cy + 1, 'Y');
  // The side fin.
  g.disc(14, cy + 6 + fin, 3, 1.8, 'o');
  g.set(12, cy + 6 + fin, 'O');
  // The lips, and the whiskers.
  g.disc(5, cy + 1, 2.4, 2.6 + mouth * 0.6, 'l');
  if (mouth) g.disc(4.4, cy + 1, 1.1, mouth * 0.9, 'k');
  else g.set(4, cy + 1, 'L');
  g.line(7, cy + 4, 5, cy + 7, 'W');
  g.line(9, cy + 6, 9, cy + 9, 'W');
  // The eye under its heavy lid, and the eyebrow.
  const ex = 9;
  const ey = cy - 3;
  if (look === 'x') eye(g, ex, ey + 1, 'x', { dark: 'k' });
  else if (look === 'glad') eye(g, ex, ey, 'glad', { dark: 'k' });
  else {
    g.rect(ex - 1, ey, 4, 4, 'e');
    g.rect(ex - 1, ey + 1, 2, 2, 'k');
    if (look === 'on') g.rect(ex - 1, ey, 4, 1, 'L');
    else g.set(ex - 1, ey + 1, 'e');
  }
  g.line(ex - 1, ey - 2, ex + 3, ey - 2 + (look === 'wide' ? -1 : 0), 'w');
  g.outline('k');
  // The ring of water under it, and a drip or two.
  if (water) {
    ring(g, 21, 27, 15, 1.6, 'a');
    g.line(12, 27, 18, 27, 'A');
    g.set(26, 26, 'A');
    g.set(17, 23 + (fin + 1), 'a');
    g.set(25, 24 - fin, 'a');
  }
  // A bubble.
  if (bubble > 0) {
    const bxp = 3 - (bubble > 2 ? 1 : 0);
    const byp = cy - 2 - bubble * 3;
    ring(g, bxp, byp, 1.4, 1.4, 'A');
  }
  return g.rows();
}

const KOI_FLASH = { o: 'Y', O: 'y', W: 'w' };

export const RIVER_KOI_SPRITE = drawKoi({});

export const RIVER_KOI_ANIM = {
  chips: ['#f7f1e3', '#f28a2e', '#7fc6e0'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawKoi({ mouth: [0, 1, 0, 0][i], fin: [0, 1, 0, -1][i], tail: [0, 1, 0, -1][i], dy: i === 2 ? 1 : 0, bubble: [0, 1, 2, 3][i] })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawKoi({ puff: i > 0 ? 1 : 0, look: 'wide', mouth: i > 1 ? 2 : 1, dy: [0, -1, -2, -2][i], tail: i % 2 ? 1 : -1, fin: 1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawKoi({ look: 'x', mouth: 2, tail: -1, fin: -1, dy: i < 2 ? -1 : 0 }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, KOI_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => (i < 1
    ? drawKoi({ look: 'x', mouth: 1, tail: -1 })
    : dissolve(shiftRows(flipV(drawKoi({ look: 'x', mouth: 1, water: 0, tail: 0 })), 0, Math.min(i, 3)), i > 1 ? (i - 1) * 0.2 : 0, 31))),
  spared: clip(5, [0, 1, 2, 3], (i) => drawKoi({ look: 'glad', mouth: i === 1 ? 1 : 0, bubble: i, fin: i % 2 ? 1 : 0, tail: i % 2 ? 1 : 0 })),
};

// ---------------------------------------------------------------------------
// KNOCKER, 38x38: a bamboo water-knocker from a garden, the tipping kind that
// fills, pours and falls back with a clack. It has clacked on time for a
// hundred years and holds everyone else to it: a fusspot with a small stern
// face at the pouring end of its tube, standing on its two posts. Idle, it
// fills, tips, pours and clacks; before an attack it tips right over and
// glares; hit, it swings wildly; beaten, the tube drops off its pin; spared,
// it rocks gently, content.
export const KNOCKER_PALETTE = {
  k: '#161a14',
  g: '#8fae4e',
  G: '#c9dc86',
  h: '#5d7a36',
  H: '#2f4020',
  s: '#8a8f96',
  S: '#b8bdc2',
  n: '#5a4630',
  N: '#8a7350',
  a: '#7fc6e0',
  A: '#d8f3fb',
  e: '#fffdf2',
  w: '#ffffff',
  ...PINK,
};

// The tipping tube, pivoted at (px, py): `a` is its angle (below 0 the
// pouring end, on the left, is up).
function knockerTube(g, px, py, a, look) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const L = [px - 17 * c, py + 17 * s];
  const R = [px + 12 * c, py - 12 * s];
  g.line(L[0], L[1], R[0], R[1], 'g', 6);
  g.line(L[0] - s * 2, L[1] - c * 2, R[0] - s * 2, R[1] - c * 2, 'G');
  g.line(L[0] + s * 2, L[1] + c * 2, R[0] + s * 2, R[1] + c * 2, 'h');
  for (const t of [0.36, 0.68, 0.96]) {
    const x = L[0] + (R[0] - L[0]) * t;
    const y = L[1] + (R[1] - L[1]) * t;
    g.line(x - s * 2.4, y - c * 2.4, x + s * 2.4, y + c * 2.4, 'h');
  }
  // The cut end it pours from: its mouth.
  g.disc(L[0] + c * 0.5, L[1] - s * 0.5, 1.3, 2, 'H');
  // Its face.
  [0.14, 0.26].forEach((t) => {
    const x = Math.round(L[0] + (R[0] - L[0]) * t) - 1;
    const y = Math.round(L[1] + (R[1] - L[1]) * t) - 1;
    eye(g, x, y, look === 'glare' ? 'on' : look, { dark: 'k' });
    if (look === 'glare') { g.set(x, y - 1, 'H'); g.set(x + 1, y - 1, 'H'); }
  });
  return L;
}

// pose: a (the tube's angle), drop (0-3, a drop falling from the feed pipe),
// pour (water running out), look, clack (0 | 1, it has just struck the
// stone), off (the tube lying on the ground), hop (the whole frame off the
// ground).
function drawKnocker(pose) {
  const { a = -0.4, drop = 0, pour = 0, look = 'on', clack = 0, off = 0, hop = 0 } = pose;
  const g = new Pix(38, 38);
  const px = 19;
  const py = 21 - hop;
  // The feed pipe.
  g.rect(2, 7, 2, 30, 'h');
  g.rect(2, 7, 1, 30, 'g');
  g.rect(2, 20, 2, 1, 'H');
  g.rect(1, 36, 4, 1, 'h');
  g.line(0, 5, 8, 7, 'g', 3);
  g.line(0, 4, 8, 6, 'G');
  g.set(9, 8, 'H');
  // The stone it strikes.
  g.disc(31, 33, 5, 3, 's');
  g.disc(30, 32, 3, 1.3, 'S', ['s']);
  g.set(34, 31, 'h');
  // The far post.
  g.line(23, py - 1, 26, 35 - hop, 'h', 3);
  let L = null;
  if (off) L = knockerTube(g, 17, 33, 0.04, look);
  else L = knockerTube(g, px, py, a, look);
  // The near post, with its joints, and the rope that binds the two.
  g.line(17, py - 2, 13, 35 - hop, 'g', 3);
  g.line(16, py - 2, 12, 35 - hop, 'G');
  g.line(14, py + 5, 16, py + 5, 'h');
  g.rect(16, py - 3, 8, 2, 'n');
  g.set(17, py - 3, 'N');
  g.set(20, py - 3, 'N');
  g.set(23, py - 2, 'N');
  // Its two flat feet.
  g.rect(11, 35 - hop, 5, 2, 'h');
  g.rect(24, 35 - hop, 5, 2, 'h');
  petal(g, 29, 29, 2);
  g.outline('k');
  // The drop, the pour, the clack.
  if (drop > 0) { g.set(9, 8 + drop * 2, 'a'); g.set(9, 9 + drop * 2, 'A'); }
  if (pour && !off) {
    g.line(L[0] - 1, L[1] + 3, L[0] - 2, 35, 'a', 2);
    g.line(L[0] - 1, L[1] + 4, L[0] - 1, 33, 'A');
    g.set(L[0] - 4, 35, 'a');
    g.set(L[0] + 1, 36, 'a');
  }
  if (clack) {
    g.set(35, 27, 'w'); g.set(36, 25, 'w'); g.set(33, 25, 'w'); g.set(36, 29, 'w');
  }
  return g.rows();
}

const KNOCKER_FLASH = { g: 'G', G: 'w', h: 'g' };

export const KNOCKER_SPRITE = drawKnocker({});

export const KNOCKER_ANIM = {
  chips: ['#8fae4e', '#5d7a36', '#7fc6e0'],
  idle: clip(3, [0, 1, 2, 3], (i) => drawKnocker([{ a: -0.4, drop: 1 }, { a: -0.32, drop: 3 }, { a: 0.3, pour: 1 }, { a: -0.42, clack: 1 }][i])),
  windup: clip(8, [0, 1, 2, 3], (i) => drawKnocker({ a: [0.1, 0.35, 0.48, 0.48][i], pour: i > 1 ? 1 : 0, look: 'glare', hop: i % 2 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = drawKnocker({ a: [0.8, -0.8, 0.5, -0.2][i], look: 'x' });
    return i === 0 ? recolour(rows, KNOCKER_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => (i < 1
    ? drawKnocker({ a: 0.7, look: 'x' })
    : dissolve(drawKnocker({ off: 1, look: 'x' }), i > 1 ? (i - 1) * 0.2 : 0, 37))),
  spared: clip(4, [0, 1, 2, 3], (i) => drawKnocker({ a: [-0.4, -0.3, -0.4, -0.5][i], look: 'glad', drop: i, clack: i === 3 ? 1 : 0 })),
};
