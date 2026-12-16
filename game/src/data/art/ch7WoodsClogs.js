import { Pix, dissolve, recolour, clip, shiftRows } from './pixKit.js';
import { eye, lean } from './ch7Kit.js';

// (draft, 14 Dec 2026) The CLATTERCLOGS' picture, redrawn (the old one, in ch7ValleyMonsters.js until 14 Dec, read
// as two red mushrooms: backup in notes/art-backup-2026-12-14/). Its enemy file is src/data/enemies/clatterclogs.js,
// its attacks src/battle/attacks/woodsClogs.js; ch7ValleyMonsters.js passes these on, so the Petal Road's little clogs
// prop (petalRoadProps.js) uses them too.
//
// CLATTERCLOGS, 36x30: a pair of wooden geta out walking with nobody in them, stood up on their heel ends with the
// tops of the boards towards you. Each one's red thong runs from the knot at the toe down to both sides like a pair of
// raised eyebrows, an eye under each and a short disapproving mouth: they look down their noses at everyone. The two
// wooden teeth stick out behind. Brisk and self-important, forever marking time. Idle, they hop on the spot, left,
// right; before an attack the near one leans back to stamp; hit, the far one is knocked flat on its back; beaten, both
// lie teeth up; spared, they stand neatly side by side and smile.
export const CLATTERCLOGS_PALETTE = {
  k: '#1a1218',
  X: '#f3dcae',
  W: '#e6c088',
  w: '#c99a5e',
  g: '#a47744',
  d: '#7a5230',
  r: '#d8452f',
  R: '#f2826a',
  q: '#962a22',
  e: '#fffdf2',
  u: '#d9cdb8',
  p: '#f7c1d3',
  P: '#e8809f',
};

// One clog standing up on its heel end, the top of the board towards you, into its own picture (so each gets its
// own outline). Its board's top-left at (x, y), `w` x `h`. The thong's two straps run from the knot at the toe down
// to either side like a pair of raised eyebrows, with an eye under each: it looks down its nose at everyone.
// `lean` tips the top sideways (pixels); `look` is 'on', 'glare', 'x', 'glad' or 'shut'.
function standing(x, y, { w = 12, h = 22, lean: tip = 0, look = 'on' } = {}) {
  const g = new Pix(36, 30);
  const cx = x + (w - 1) / 2;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      // Rounded corners, the toe end (top) rounder than the heel.
      const top = j < 2 ? 2 - j : 0;
      const bot = j >= h - 1 ? 1 : 0;
      const cut = Math.max(top, bot);
      if (i < cut || i > w - 1 - cut) continue;
      let c = 'W';
      if (i === 0 || (i === 1 && j < 2)) c = 'X';
      else if ((i === 3 && j % 7 > 2) || (i === w - 4 && (j + 3) % 6 > 2)) c = 'g';
      g.set(x + i, y + j, c);
    }
    // The board's thickness down its right side, and its underside shade.
    if (j >= 1) {
      g.set(x + w, y + j, j < 2 ? 'w' : 'w');
      g.set(x + w + 1, y + j + 1, 'd');
    }
  }
  // The two teeth under it, sticking out behind (to the right) as slabs.
  for (const ty of [y + 3, y + h - 7]) {
    for (let k = 0; k < 4; k++) {
      g.set(x + w + 1 + (k > 1 ? 1 : 0), ty + k, 'w');
      g.set(x + w + 2, ty + k, k === 3 ? 'd' : 'w');
      g.set(x + w + 3, ty + k, 'd');
    }
  }
  // The thong: a knot on the toe peg, and two straps down to either side, lifted a hair off the wood (a shadow under).
  const peg = { x: Math.round(cx), y: y + 4 };
  for (const side of [-1, 1]) {
    const ex = side < 0 ? x + 1 : x + w - 2;
    const ey = y + 10;
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const sx = Math.round(peg.x + (ex - peg.x) * u);
      const sy = Math.round(peg.y + (ey - peg.y) * u - Math.sin(Math.PI * u) * 1.2);
      g.set(sx, sy + 1, 'g');
      g.set(sx, sy, u < 0.45 && side < 0 ? 'R' : 'r');
      g.set(sx, sy - 1, side < 0 ? 'r' : 'q');
    }
  }
  g.rect(peg.x - 1, peg.y - 2, 2, 2, 'q');
  g.set(peg.x - 1, peg.y - 2, 'r');
  g.outline('k');
  // The face: an eye under each strap, and a short disapproving mouth.
  const ey = y + 11;
  const lx = x + 2;
  const rx = x + w - 4;
  if (look === 'x' || look === 'glad' || look === 'shut') {
    eye(g, lx, ey, look, { dark: 'k' });
    eye(g, rx, ey, look, { dark: 'k' });
  } else {
    for (const ex of [lx, rx]) {
      g.rect(ex, ey, 2, 2, 'e');
      g.set(ex + (look === 'glare' ? 1 : 0), ey + 1, 'k');
      // Half-shut, haughty lids.
      g.set(ex, ey, look === 'glare' ? 'k' : 'e');
      g.set(ex + 1, ey, 'k');
    }
  }
  const my = y + 16;
  if (look === 'glad') {
    g.set(cx - 1, my, 'k'); g.set(cx, my + 1, 'k'); g.set(cx + 1, my, 'k');
  } else if (look === 'x') {
    g.rect(Math.round(cx) - 1, my, 2, 2, 'k');
  } else {
    g.set(cx - 1, my + 1, 'k'); g.set(cx, my, 'k'); g.set(cx + 1, my, 'k'); g.set(cx + 2, my + 1, 'k');
  }
  return tip ? lean(g.rows(), tip) : g.rows();
}

// A clog lying on its back, seen from the side (hurt, beaten): the board, its teeth in the air, the thong hanging.
function lying(x, y, { look = 'x' } = {}) {
  const g = new Pix(36, 30);
  for (let i = 0; i < 17; i++) {
    g.set(x + i, y, 'w');
    g.set(x + i, y + 1, i > 0 && i < 16 ? 'W' : 'w');
    g.set(x + i, y + 2, 'd');
    if ((i >= 3 && i <= 4) || (i >= 12 && i <= 13)) for (let j = 1; j <= 4; j++) g.set(x + i, y - j, i % 2 ? 'd' : 'w');
  }
  for (let i = 5; i <= 11; i++) g.set(x + i, y + 3 + (i > 6 && i < 10 ? 1 : 0), 'r');
  g.outline('k');
  eye(g, x + 1, y + 1, look, { dark: 'k' });
  return g.rows();
}

// pose: a and b (how high the near and far clog are hopped up), la and lb (their lean), look, flipA and flipB
// (lying on their backs), dust (0-2 puffs at the feet), together (side by side, spared).
function drawClogs(pose) {
  const { a = 0, b = 0, la = 0, lb = 0, look = 'on', flipA = 0, flipB = 0, dust = 0, together = 0 } = pose;
  const g = new Pix(36, 30);
  if (flipB) g.stamp(lying(18, 22 - b), 0, 0);
  else g.stamp(standing(together ? 17 : 18, (together ? 7 : 4) - b, { w: 11, h: 21, lean: lb, look }), 0, 0);
  if (flipA) g.stamp(lying(1, 24 - a), 0, 0);
  else g.stamp(standing(together ? 2 : 3, 6 - a, { w: 12, h: 22, lean: la, look }), 0, 0);
  for (let i = 0; i < dust; i++) {
    g.set(1 + i * 3, 29 - i, 'u');
    g.set(25 + i * 2, 27 - i, 'u');
    g.set(16 - i, 29, 'u');
  }
  // A fallen petal by the near clog's heel (they've been out on the road).
  g.set(18, 29, 'p');
  g.set(19, 29, 'P');
  return g.rows();
}

const CLOG_FLASH = { w: 'e', W: 'e', X: 'e', g: 'W', d: 'w' };

export const CLATTERCLOGS_SPRITE = drawClogs({});

export const CLATTERCLOGS_ANIM = {
  chips: ['#c99a5e', '#7a5230', '#d8452f'],
  idle: clip(5, [0, 1, 2, 3], (i) => drawClogs({ a: [0, 2, 0, 0][i], b: [0, 0, 0, 2][i], la: i === 1 ? -1 : 0, lb: i === 3 ? 1 : 0, dust: i % 2 ? 0 : 1, look: i === 2 ? 'shut' : 'on' })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawClogs({ a: [2, 4, 5, 5][i], la: [1, 2, 3, 3][i], b: i === 3 ? 1 : 0, look: 'glare', dust: i < 2 ? 2 : 0 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawClogs({ a: i < 2 ? 2 : 0, la: -2, b: 2 - Math.min(2, i), flipB: 1, look: 'x' }), i < 2 ? 1 : 0, 0);
    return i === 0 ? recolour(rows, CLOG_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => (i < 2
    ? drawClogs({ a: 1 - i, la: -3, flipB: 1, look: 'x' })
    : dissolve(drawClogs({ flipA: 1, flipB: 1, look: 'x' }), (i - 2) * 0.25, 23))),
  spared: clip(5, [0, 1, 2, 3], (i) => drawClogs({ together: 1, look: 'glad', a: i === 1 ? 2 : 0, b: i === 3 ? 2 : 0 })),
};
