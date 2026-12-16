import { Pix, dissolve, recolour, clip, shiftRows } from './pixKit.js';
import { lean, press, petal, ring, eye } from './ch7Kit.js';

// Chapter 7, act two: the eight monsters of the castle town (draft). Festival
// things and house things that woke at a hundred. Each has the same clips the
// other monsters have: idle, windup, hurt, death, spared. Out in a room a
// monster is its battle picture, shrunk to fit if it is big. Drawn in code
// (see pixKit.js).

const PINK = { p: '#f7c1d3', P: '#e8809f' };

// ---------------------------------------------------------------------------
// STREAMER CARP, 44x32, facing left: a cloth carp windsock that slipped its
// pole, flying on its own wind with the snapped cord still on its hoop. All
// mouth and no thoughts: a big printed eye that never blinks, and it gulps at
// everything. Idle, it ripples; before an attack its hoop gapes and it fills
// with air; hit, it goes limp; beaten, it droops and flutters down; spared,
// it ripples along happily. It comes in three sizes: the same picture in the
// black, red and blue palettes below.
export const STREAMER_CARP_PALETTE = {
  k: '#14121c',
  b: '#2f4f9e',
  B: '#5f86d6',
  w: '#f6f1e3',
  r: '#d8452f',
  y: '#d9b25a',
  e: '#fffdf2',
  n: '#8a7350',
  ...PINK,
};
// The big one (black) and the middle one (red); the small one is the blue above.
export const STREAMER_CARP_BLACK_PALETTE = { ...STREAMER_CARP_PALETTE, b: '#2a2832', B: '#55525f' };
export const STREAMER_CARP_RED_PALETTE = { ...STREAMER_CARP_PALETTE, b: '#c43a2c', B: '#ee7558', r: '#2f4f9e' };

// pose: phase (0-3, the ripple down its length), gape (0-2, the hoop
// opening), puff (0 | 1 full of air), limp (0 to 1, hanging down), look ('on'
// | 'x' | 'glad'), dy, gust (0-3, streaks of wind going in at the mouth).
function drawStreamer(pose) {
  const { phase = 0, gape = 0, puff = 0, limp = 0, look = 'on', dy = 0, gust = 0 } = pose;
  const g = new Pix(44, 32);
  const cy = 13 + dy;
  const yAt = (x) => cy + (limp
    ? Math.pow(Math.max(0, x - 8) / 33, 1.6) * 13 * limp
    : Math.sin(x / 5.5 - phase * 1.57) * 2.6 * Math.min(1, (x - 4) / 20));
  const halfAt = (x) => (x < 34 ? 6.5 + puff * 1.5 - (x - 6) * 0.1 : 3.7 + (x - 34) * 0.7);
  // The snapped cord, hanging off the hoop.
  g.line(6, cy + 6, 4, cy + 11, 'n');
  g.line(4, cy + 11, 6, cy + 14, 'n');
  g.set(5, cy + 15, 'n');
  g.set(7, cy + 15, 'n');
  // The cloth.
  for (let x = 6; x <= 41; x++) {
    const c = yAt(x);
    const h = halfAt(x);
    for (let y = Math.round(c - h); y <= Math.round(c + h); y++) {
      const v = (y - c) / h;
      const row = Math.round(y - c) + 9;
      let col = v < -0.5 ? 'B' : v > 0.55 ? 'w' : 'b';
      if (x < 15) col = v > 0.6 ? 'B' : 'w';
      else if (x < 17) col = 'r';
      else if (x >= 34) {
        // The forked tail, striped.
        if (Math.abs(v) < (x - 36) * 0.09) continue;
        col = x % 3 === 0 ? 'r' : v < 0 ? 'B' : 'b';
      } else if (v > -0.55 && v < 0.5) {
        // Printed scales.
        const m = (((x + (Math.floor(row / 3) % 2) * 2) % 5) + 5) % 5;
        if ((row % 3 === 0 && m >= 1 && m <= 3) || (row % 3 === 1 && (m === 0 || m === 4))) col = 'w';
      }
      g.set(x, y, col);
    }
  }
  // A fin printed on its back.
  g.line(21, yAt(21) - halfAt(21) - 1, 27, yAt(27) - halfAt(27) - 1, 'r');
  g.line(23, yAt(23) - halfAt(23) - 2, 26, yAt(26) - halfAt(26) - 2, 'r');
  // The hoop that holds its mouth open.
  const hr = halfAt(6) + 1 + gape;
  g.disc(5.5, cy, 2 + gape * 0.5, hr, 'y');
  g.disc(5.5, cy, 1 + gape * 0.5, hr - 1.2, 'k');
  // The printed eye.
  const ex = 11;
  const ey = Math.round(yAt(11)) - 1;
  if (look === 'x') {
    g.line(ex - 2, ey - 2, ex + 2, ey + 2, 'k');
    g.line(ex + 2, ey - 2, ex - 2, ey + 2, 'k');
  } else if (look === 'glad') {
    g.line(ex - 2, ey + 1, ex, ey - 1, 'k');
    g.line(ex, ey - 1, ex + 2, ey + 1, 'k');
  } else {
    g.disc(ex, ey, 3, 3, 'k');
    g.disc(ex, ey, 2, 2, 'e');
    g.rect(ex - 1, ey, 2, 2, 'k');
  }
  g.outline('k');
  // Wind going in.
  for (let i = 0; i < gust; i++) g.line(0, cy - 4 + i * 4, 2 - (i % 2), cy - 4 + i * 4, 'e');
  return g.rows();
}

const STREAMER_FLASH = { b: 'B', B: 'w', r: 'w' };

export const STREAMER_CARP_SPRITE = drawStreamer({});

export const STREAMER_CARP_ANIM = {
  chips: ['#2f4f9e', '#f6f1e3', '#d8452f'],
  idle: clip(5, [0, 1, 2, 3], (i) => drawStreamer({ phase: i, dy: i === 2 ? 1 : 0 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawStreamer({ phase: i, gape: [1, 2, 2, 2][i], puff: i > 0 ? 1 : 0, gust: [1, 2, 3, 3][i] })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawStreamer({ limp: [0.5, 0.7, 0.6, 0.4][i], look: 'x' }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, STREAMER_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(shiftRows(drawStreamer({ limp: Math.min(1, 0.5 + i * 0.2), look: 'x' }), 0, Math.min(i, 4)), i > 1 ? (i - 1) * 0.2 : 0, 41)),
  spared: clip(6, [0, 1, 2, 3], (i) => drawStreamer({ phase: i, look: 'glad', dy: [0, -1, 0, 1][i] })),
};

// ---------------------------------------------------------------------------
// GRIN MASK, 32x40: an old festival mask on a stick, in a little festival
// coat, from a stall that never sold it. Our own face: round, cream, a
// painted grin, pink cheeks. It can only wear the face it has on, so it turns
// the mask over for another: a grin, a scowl, a round-mouthed shock. It
// thinks it is the funniest thing at the festival. Idle, it bobs and its
// tassels swing; before an attack it flips to the scowl and its sleeves go
// up; hit, the shocked face, knocked askew; beaten, the mask slides off the
// stick; spared, it bows, grinning.
export const GRIN_MASK_PALETTE = {
  k: '#1a1218',
  w: '#f6efe0',
  W: '#d9cdb6',
  r: '#d8452f',
  R: '#f2826a',
  e: '#ffffff',
  b: '#2e3f86',
  B: '#5773c4',
  n: '#b08a52',
  N: '#7a5a30',
  ...PINK,
};

// pose: face ('grin' | 'scowl' | 'shock' | 'flat'), dy (bob), drop (how far
// the mask has slid down the stick), arms (0 down, 1 up), swing (-1 | 0 | 1,
// the tassels), bow (0 | 1).
function drawMask(pose) {
  const { face = 'grin', dy = 0, drop = 0, arms = 0, swing = 0, bow = 0 } = pose;
  const g = new Pix(32, 40);
  const cx = 16;
  const my = 12 + dy + drop + bow * 3;
  const sy = 25 + bow;
  // The stick and its little stand.
  g.rect(cx - 1, 12, 2, 26, 'n');
  g.rect(cx - 4, 37, 8, 2, 'N');
  // The coat on its cross-stick: sleeves, body, a white collar and a hem band.
  const hand = arms ? [cx - 12, sy - 7] : [cx - 10, sy + 7];
  g.line(cx - 5, sy + 1, hand[0], hand[1], 'b', 4);
  g.line(cx + 5, sy + 1, 2 * cx - hand[0], hand[1], 'b', 4);
  g.set(hand[0], hand[1] + (arms ? -1 : 1), 'w');
  g.set(2 * cx - hand[0], hand[1] + (arms ? -1 : 1), 'w');
  g.rect(hand[0], hand[1] + (arms ? -3 : 2), 1, 2, 'n');
  g.rect(2 * cx - hand[0], hand[1] + (arms ? -3 : 2), 1, 2, 'n');
  for (let y = 0; y < 11; y++) {
    const half = Math.round(5 + y * 0.3);
    g.rect(cx - half, sy + y, half * 2, 1, y === 8 ? 'w' : 'b');
    g.set(cx - half, sy + y, 'B');
  }
  g.line(cx - 3, sy, cx, sy + 5, 'w');
  g.line(cx + 2, sy, cx, sy + 5, 'w');
  g.set(cx - 3, sy + 8, 'r');
  g.set(cx, sy + 8, 'r');
  g.set(cx + 3, sy + 8, 'r');
  // The cord and its tassels.
  for (const side of [-1, 1]) {
    g.line(cx + side * 9, my + 3, cx + side * 11 + swing, my + 11, 'r');
    g.rect(cx + side * 11 + swing - (side < 0 ? 1 : 0), my + 11, 2, 3, 'r');
    g.set(cx + side * 11 + swing, my + 11, 'R');
  }
  // The mask.
  g.disc(cx, my, 9.5, 10.5, 'W');
  g.disc(cx - 1, my - 1, 8.4, 9.4, 'w', ['W']);
  // Painted on: a blossom on the brow, round cheeks.
  g.set(cx, my - 8, 'r');
  g.set(cx - 1, my - 7, 'r');
  g.set(cx + 1, my - 7, 'r');
  g.set(cx, my - 6, 'P');
  g.disc(cx - 6, my + 3, 1.6, 1.4, 'P');
  g.disc(cx + 6, my + 3, 1.6, 1.4, 'P');
  if (face === 'grin') {
    for (const s of [-1, 1]) {
      g.line(cx + s * 6, my - 1, cx + s * 4, my - 3, 'k');
      g.line(cx + s * 4, my - 3, cx + s * 2, my - 1, 'k');
      g.line(cx + s * 6, my - 5, cx + s * 3, my - 6, 'k');
    }
    for (let dx = -6; dx <= 6; dx++) {
      const depth = Math.round(4 * Math.sqrt(1 - (dx / 6.6) ** 2));
      for (let j = 0; j <= depth; j++) g.set(cx + dx, my + 3 + j, j === 0 || j === depth || Math.abs(dx) === 6 ? 'k' : j === 1 ? (dx % 3 === 0 ? 'k' : 'e') : j >= 3 ? 'r' : 'k');
    }
  } else if (face === 'scowl') {
    for (const s of [-1, 1]) {
      g.line(cx + s * 6, my - 5, cx + s * 2, my - 2, 'k', 2);
      g.rect(cx + s * 4 - (s > 0 ? 1 : 0), my - 1, 2, 2, 'k');
      g.set(cx + s * 4, my - 1, 'r');
    }
    for (let dx = -6; dx <= 6; dx++) {
      const depth = Math.round(3 * Math.sqrt(1 - (dx / 6.6) ** 2));
      for (let j = 0; j <= depth; j++) g.set(cx + dx, my + 8 - j, j === 0 || j === depth || Math.abs(dx) === 6 ? 'k' : j === 1 ? (dx % 3 === 0 ? 'k' : 'e') : 'k');
    }
  } else if (face === 'shock') {
    for (const s of [-1, 1]) {
      ring(g, cx + s * 4, my - 2, 2, 2, 'k');
      g.set(cx + s * 4, my - 2, 'k');
      g.line(cx + s * 6, my - 7, cx + s * 3, my - 7, 'k');
    }
    g.disc(cx, my + 5, 2.4, 3, 'k');
    g.disc(cx, my + 5.5, 1.2, 1.6, 'r');
  } else {
    for (const s of [-1, 1]) g.line(cx + s * 6, my - 2, cx + s * 2, my - 2, 'k');
    g.line(cx - 3, my + 5, cx + 3, my + 5, 'k');
  }
  petal(g, cx + 5, my - 9, 1);
  g.outline('k');
  return g.rows();
}

const MASK_FLASH = { W: 'w', b: 'B', B: 'w', n: 'w' };

export const GRIN_MASK_SPRITE = drawMask({});

export const GRIN_MASK_ANIM = {
  chips: ['#f6efe0', '#d8452f', '#2e3f86'],
  idle: clip(4, [0, 1, 2, 3], (i) => lean(drawMask({ dy: [0, -1, 0, 1][i], swing: [0, 1, 0, -1][i] }), [0, 1, 0, -1][i])),
  windup: clip(8, [0, 1, 2, 3], (i) => drawMask({ face: i < 1 ? 'flat' : 'scowl', arms: i > 0 ? 1 : 0, dy: [0, -1, -2, -1][i], swing: i % 2 ? 1 : -1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = lean(drawMask({ face: 'shock', swing: 1, dy: 1 }), [3, 4, 2, 1][i]);
    return i === 0 ? recolour(rows, MASK_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(drawMask({ face: i < 2 ? 'shock' : 'flat', drop: [0, 5, 11, 15, 15, 15][i], swing: 0 }), i > 2 ? (i - 2) * 0.26 : 0, 43)),
  spared: clip(5, [0, 1, 2, 3], (i) => drawMask({ face: 'grin', bow: i === 1 || i === 2 ? 1 : 0, swing: i % 2 ? 1 : 0, arms: i === 3 ? 1 : 0 })),
};

// ---------------------------------------------------------------------------
// DUD SHELL, 30x38: a firework that never went off, a hundred years in its
// box: a ball of pasted brown paper with a red label, a damp fuse that droops
// over one eye and two small feet. It wants one thing, and sulks about it.
// Idle, it sighs and its fuse sputters and dies; before an attack it screws
// its eyes shut and strains, going red, the fuse spitting; hit, the spark
// goes out; beaten, it finally goes off, a small flower of sparks, and looks
// delighted; spared, the fuse burns quietly, like a candle on a cake.
export const DUD_SHELL_PALETTE = {
  k: '#1a1218',
  n: '#a8845a',
  m: '#c9a678',
  M: '#e6cc9c',
  N: '#6e5234',
  r: '#d8452f',
  y: '#f2c230',
  Y: '#fff0a8',
  f: '#cdbf9a',
  e: '#fffdf2',
  s: '#b9b3c4',
  c: '#8fe0e8',
  ...PINK,
};

// pose: dy, swell (0-2), look ('sulk' | 'strain' | 'x' | 'glad' | 'wide'),
// fuse (0 drooping, 1 up), spark (0 out, 1 a sputter, 2 bright), smoke
// (0-2), arms (0 down, 1 fists up).
function drawShell(pose) {
  const { dy = 0, swell = 0, look = 'sulk', fuse = 0, spark = 0, smoke = 0, arms = 0 } = pose;
  const g = new Pix(30, 38);
  const cx = 15;
  const r = 10 + swell * 0.7;
  const cy = 23 + dy - swell * 0.5;
  // Feet, and string arms.
  g.rect(cx - 7, 33, 5, 2, 'N');
  g.rect(cx + 2, 33, 5, 2, 'N');
  if (arms) {
    g.line(cx - r, cy, cx - r - 2, cy - 5, 'N');
    g.line(cx + r, cy, cx + r + 2, cy - 5, 'N');
    g.rect(cx - r - 3, cy - 7, 2, 2, 'm');
    g.rect(cx + r + 2, cy - 7, 2, 2, 'm');
  } else {
    g.line(cx - r, cy + 1, cx - r - 1, cy + 6, 'N');
    g.line(cx + r, cy + 1, cx + r + 1, cy + 6, 'N');
  }
  // The ball of pasted paper.
  g.disc(cx, cy, r, r, 'n');
  g.disc(cx - 1.5, cy - 1.5, r - 2.2, r - 2.2, 'm', ['n']);
  g.disc(cx - 4, cy - 5.5, 3, 1.8, 'M', ['m']);
  // Seams where the strips overlap.
  for (let x = cx - 10; x <= cx + 10; x++) if (g.get(x, cy + 6) !== '.' && x % 2) g.set(x, cy + 6, 'N');
  g.line(cx + 5, cy - 8, cx + 8, cy - 2, 'n');
  g.line(cx - 8, cy + 2, cx - 6, cy + 8, 'N');
  // The maker's label, long faded.
  for (let y = 2; y <= 6; y++) for (let x = 3; x <= 7; x++) if (g.get(cx + x, cy + y) !== '.') g.set(cx + x, cy + y, 'r');
  g.set(cx + 5, cy + 3, 'y');
  g.set(cx + 5, cy + 5, 'y');
  g.set(cx + 4, cy + 4, 'y');
  g.set(cx + 6, cy + 4, 'y');
  // The cap and the fuse.
  const top = Math.round(cy - r);
  g.rect(cx - 2, top - 1, 4, 2, 'N');
  let tip;
  if (fuse) {
    g.line(cx, top - 1, cx + 1, top - 4, 'f');
    g.line(cx + 1, top - 4, cx, top - 7, 'f');
    tip = [cx, top - 8];
  } else {
    g.line(cx, top - 1, cx - 1, top - 4, 'f');
    g.line(cx - 1, top - 4, cx - 5, top - 4, 'f');
    g.line(cx - 5, top - 4, cx - 7, top - 1, 'f');
    tip = [cx - 7, top];
  }
  g.set(tip[0], tip[1], spark ? 'r' : 'N');
  // The face.
  const ey = Math.round(cy) - 2;
  if (look === 'strain') {
    for (const s of [-1, 1]) {
      g.line(cx + s * 6, ey - 1, cx + s * 3, ey, 'k');
      g.line(cx + s * 6, ey + 1, cx + s * 3, ey, 'k');
      g.rect(cx + s * 7 - (s > 0 ? 1 : 0), ey + 3, 2, 1, 'r');
    }
    g.rect(cx - 2, ey + 4, 5, 2, 'e');
    g.set(cx - 1, ey + 5, 'k');
    g.set(cx + 1, ey + 5, 'k');
    g.rect(cx - 3, ey + 4, 1, 2, 'k');
    g.rect(cx + 3, ey + 4, 1, 2, 'k');
  } else {
    const kind = look === 'sulk' ? 'on' : look;
    eye(g, cx - 5, ey, kind, { dark: 'k' });
    eye(g, cx + 2, ey, kind, { dark: 'k', side: -1 });
    if (look === 'sulk') {
      // Heavy lids, and a wobble of a mouth.
      g.rect(cx - 6, ey - 1, 4, 1, 'N');
      g.rect(cx + 1, ey - 1, 4, 1, 'N');
      g.set(cx - 2, ey + 5, 'k'); g.set(cx - 1, ey + 4, 'k'); g.set(cx, ey + 5, 'k'); g.set(cx + 1, ey + 4, 'k');
    } else if (look === 'glad') {
      g.set(cx - 2, ey + 4, 'k'); g.set(cx - 1, ey + 5, 'k'); g.set(cx, ey + 5, 'k'); g.set(cx + 1, ey + 4, 'k');
    } else {
      g.disc(cx - 0.5, ey + 5, 1.2, 1.4, 'k');
    }
  }
  g.outline('k');
  // The spark, and what smoke the fuse gives.
  if (spark > 0) {
    g.set(tip[0], tip[1] - 1, 'y');
    g.set(tip[0] - 1, tip[1], 'Y');
    if (spark > 1) {
      g.set(tip[0], tip[1] - 1, 'Y');
      g.set(tip[0] - 2, tip[1] - 2, 'y'); g.set(tip[0] + 2, tip[1] - 2, 'y'); g.set(tip[0] + 2, tip[1] + 1, 'c'); g.set(tip[0], tip[1] - 3, 'e');
    }
  }
  for (let i = 0; i < smoke; i++) g.set(tip[0] + (i % 2 ? 1 : -1), tip[1] - 2 - i * 2, 's');
  return g.rows();
}

// It goes off at last: a small flower of sparks, opening and thinning.
function drawBurst(step) {
  const g = new Pix(30, 38);
  const cx = 15;
  const cy = 20;
  const rad = 3 + step * 3;
  const cols = ['y', 'P', 'c', 'r', 'Y', 'p'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + step * 0.2;
    for (let d = Math.max(1, rad - 4); d <= rad; d += 1) {
      if ((d + i + step) % (step > 1 ? 2 : 1)) continue;
      g.set(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.95 + step * 0.6, d === rad ? 'e' : cols[i % cols.length]);
    }
  }
  if (step < 2) g.disc(cx, cy, 2 - step, 2 - step, 'Y');
  return g.rows();
}

const SHELL_FLASH = { n: 'M', m: 'e', M: 'e', N: 'm' };

export const DUD_SHELL_SPRITE = drawShell({});

export const DUD_SHELL_ANIM = {
  chips: ['#a8845a', '#d8452f', '#f2c230'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawShell({ spark: [0, 1, 0, 0][i], smoke: [0, 0, 1, 2][i], dy: i === 3 ? 1 : 0 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawShell({ look: 'strain', swell: [0, 1, 2, 1][i], fuse: 1, spark: i % 2 ? 2 : 1, arms: 1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = lean(drawShell({ look: 'x', smoke: 2, dy: i < 2 ? -1 : 0 }), [2, 3, 2, 1][i]);
    return i === 0 ? recolour(rows, SHELL_FLASH) : rows;
  }),
  death: clip(5, [0, 1, 2, 3, 4, 5], (i) => (i < 2
    ? drawShell({ look: i ? 'glad' : 'wide', swell: 1 + i, fuse: 1, spark: 2, arms: 1 })
    : dissolve(drawBurst(i - 2), (i - 2) * 0.12, 47))),
  spared: clip(5, [0, 1, 2, 3], (i) => drawShell({ look: 'glad', fuse: 1, spark: i % 2 ? 2 : 1, dy: i % 2 ? -1 : 0 })),
};

// ---------------------------------------------------------------------------
// BOWL GOLDFISH, 36x36, facing left: a fat festival goldfish that got out of
// its stall and took the water with it: it swims in a ball of water that
// floats along and drips. A prize, and it knows it: half-closed eyes, a red
// cap, a great veil of a tail. Idle, it drifts in its ball, tail waving;
// before an attack the ball sloshes and bulges; hit, the ball flattens and
// splashes; beaten, the ball runs out and it is left in a drip; spared, it
// blows a ring of bubbles and turns its back.
export const BOWL_GOLDFISH_PALETTE = {
  k: '#1a1420',
  a: '#8fd3ea',
  A: '#bfe9f5',
  h: '#f4fdff',
  b: '#3f8fb8',
  o: '#f47a2a',
  O: '#b8451c',
  y: '#f8c24a',
  Y: '#ffe9a0',
  r: '#e2402a',
  e: '#fffdf2',
};

// pose: dy, squash (-2 to 2: below 0 tall, above 0 flat), fx and fy (where
// the fish is in its ball), tail (-1 | 0 | 1), look ('on' | 'wide' | 'x' |
// 'glad'), small (pixels off the ball's size), drip (0-3), bubble (0-3),
// tilt (-1 | 0 | 1, which way the water has slopped).
function drawBowl(pose) {
  const { dy = 0, squash = 0, fx = 0, fy = 0, tail = 0, look = 'on', small = 0, drip = 0, bubble = 0, tilt = 0 } = pose;
  const g = new Pix(36, 36);
  const cx = 18 + tilt;
  const cy = 16 + dy;
  const rx = Math.max(3, 14 + squash - small);
  const ry = Math.max(2.5, 13 - squash - small);
  const water = ['a', 'A', 'h'];
  // The ball of water.
  g.disc(cx, cy, rx, ry, 'a');
  g.disc(cx - 1 - tilt, cy - 1, rx - 2, ry - 2, 'A', ['a']);
  if (rx > 8) {
    g.line(cx - rx * 0.62, cy - ry * 0.4, cx - rx * 0.3, cy - ry * 0.72, 'h', 2);
    g.set(cx + rx * 0.55, cy + ry * 0.55, 'h');
    g.set(cx + rx * 0.45, cy + ry * 0.66, 'h');
  }
  // Drips off the bottom.
  for (let i = 0; i < drip; i++) g.rect(cx - 3 + i * 3, cy + ry + 2 + i * 2, 1, 2, 'a');
  g.outline('b');
  // The fish.
  const x0 = cx - 1 + fx;
  const y0 = cy + 1 + fy;
  for (const [tx, ty] of [[9, -4], [11, -2], [9, 3], [11, 1], [12, 5], [12, -6]]) g.disc(x0 + tx, y0 + ty + tail, 2.2, 2.2, 'o', small > 4 ? null : water);
  g.disc(x0 + 12, y0 - 6 + tail, 1, 1, 'Y', ['o']);
  g.disc(x0 + 12, y0 + 5 + tail, 1, 1, 'Y', ['o']);
  g.disc(x0, y0, 7.6, 5.8, 'O');
  g.disc(x0, y0, 6.8, 5, 'o');
  g.disc(x0 - 1, y0 + 2.6, 5, 2.2, 'y', ['o']);
  g.disc(x0 - 1, y0 + 3.6, 3, 1, 'Y', ['y']);
  g.disc(x0 - 3, y0 - 3.4, 3.6, 2.2, 'r', ['o', 'O']);
  g.disc(x0 + 2, y0 - 5.6, 2.4, 1.4, 'o');
  g.disc(x0 + 1, y0 + 5 + (tail ? 1 : 0), 1.6, 1.2, 'Y');
  // The eye, half shut, and a small proud mouth.
  const ex = x0 - 5;
  const ey = y0 - 1;
  if (look === 'x') eye(g, ex - 1, ey, 'x', { dark: 'k' });
  else if (look === 'glad') eye(g, ex - 1, ey - 1, 'glad', { dark: 'k' });
  else {
    g.disc(ex, ey, 2, 2, 'e');
    g.rect(ex - 1, ey, 2, 2, 'k');
    if (look === 'on') g.rect(ex - 2, ey - 2, 5, 2, 'O');
  }
  g.set(x0 - 7, y0 + 2, 'O');
  g.set(x0 - 8, y0 + 2, 'O');
  // Bubbles.
  for (let i = 0; i < bubble; i++) ring(g, x0 - 9 - (i % 2), y0 - 1 - i * 3, 1, 1, 'h');
  return g.rows();
}

const BOWL_FLASH = { o: 'Y', O: 'y', a: 'h', A: 'h' };

export const BOWL_GOLDFISH_SPRITE = drawBowl({});

export const BOWL_GOLDFISH_ANIM = {
  chips: ['#8fd3ea', '#f47a2a', '#f4fdff'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawBowl({ dy: [0, -1, 0, 1][i], squash: [0, -1, 0, 1][i], tail: [0, 1, 0, -1][i], fx: i > 1 ? 1 : 0, drip: [1, 2, 3, 0][i], bubble: i === 2 ? 1 : 0 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawBowl({ tilt: [-1, 1, -1, 1][i], squash: [1, -1, 2, -2][i], look: 'wide', tail: i % 2 ? 1 : -1, drip: 3, fy: i % 2 ? -1 : 1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = drawBowl({ squash: [3, 2, 1, 0][i], dy: [3, 2, 1, 0][i], look: 'x', drip: 3, fx: 1 });
    return i === 0 ? recolour(rows, BOWL_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(drawBowl({ small: [1, 4, 7, 9, 9, 9][i], dy: [1, 5, 9, 12, 12, 12][i], squash: [0, 1, 2, 2, 2, 2][i], look: 'x', drip: i < 3 ? 3 : 0 }), i > 2 ? (i - 2) * 0.27 : 0, 53)),
  spared: clip(5, [0, 1, 2, 3], (i) => drawBowl({ look: 'glad', bubble: i, tail: i % 2 ? 1 : -1, dy: i % 2 ? -1 : 0, drip: 1 })),
};

// ---------------------------------------------------------------------------
// RIDGE TILE, 38x34: the face-tile off the end of a roof ridge, put there to
// scowl at bad luck and still at it: grey clay, two stub horns, a brow like a
// shelf, tusks. Our own face. Grumpy about the weather, the blossom, and you.
// It sits on a short run of round ridge tiles. Idle, it scowls, its brow
// twitching at a petal on its head; before an attack its mouth drops open;
// hit, a chip flies and its eyes go wide; beaten, it cracks down the middle
// and the halves part; spared, the mouth goes flat, which is as far as it
// smiles.
export const RIDGE_TILE_PALETTE = {
  k: '#15151b',
  t: '#7b828c',
  T: '#a3aab3',
  S: '#4f555e',
  e: '#fffdf2',
  m: '#7da04e',
  M: '#a9c86e',
  r: '#c9736c',
  a: '#8fd3ea',
  ...PINK,
};

// pose: dy, brow (0 scowl, 1 right down, -1 lifted), mouth (0 grim, 1 open, 2
// wide, -1 flat), look ('on' | 'wide' | 'x' | 'shut'), crack (0 | 1), chip
// (0-3, a chip flying off), petalAt (0-2, the petal sliding down its brow),
// blush, spit (0-2 drops at the mouth).
function drawTile(pose) {
  const { dy = 0, brow = 0, mouth = 0, look = 'on', crack = 0, chip = 0, petalAt = 0, blush = 0, spit = 0 } = pose;
  const g = new Pix(38, 34);
  const cx = 19;
  const cy = 15 + dy;
  // The run of ridge tiles it sits on.
  g.rect(5, 28, 28, 4, 'S');
  g.rect(5, 28, 28, 1, 't');
  for (const x of [9, 19, 29]) {
    g.disc(x, 30, 3, 2.6, 't');
    g.disc(x, 30, 1.4, 1.2, 'S');
  }
  // The horns.
  for (const s of [-1, 1]) {
    g.line(cx + s * 9, cy - 8, cx + s * 13, cy - 13, 't', 3);
    g.set(cx + s * 13, cy - 14, 'T');
  }
  // The plate of the face.
  g.disc(cx, cy, 14, 11, 't');
  g.rect(cx - 12, cy + 2, 25, 9, 't');
  g.rect(cx - 10, cy + 11, 21, 1, 't');
  g.disc(cx - 3, cy - 4, 9, 5, 'T', ['t']);
  g.disc(cx + 4, cy + 9, 9, 3, 'S', ['t']);
  // Cheek swirls.
  for (const s of [-1, 1]) {
    ring(g, cx + s * 9, cy + 4, 2, 2, 'S');
    if (blush) g.set(cx + s * 9, cy + 4, 'r');
  }
  // The nose.
  g.disc(cx, cy + 3, 3, 2, 'T');
  g.set(cx - 2, cy + 4, 'S');
  g.set(cx + 2, cy + 4, 'S');
  // Eyes, deep under the brow.
  for (const s of [-1, 1]) {
    const ex = cx + s * 6 - 1;
    const ey = cy - 1;
    g.rect(ex - 1, ey - 1, 4, 4, 'S');
    if (look === 'x') eye(g, ex, ey + 1, 'x', { dark: 'k', side: s < 0 ? 1 : 1 });
    else if (look === 'shut') g.rect(ex - 1, ey + 1, 4, 1, 'k');
    else {
      g.rect(ex - 1, ey, 4, look === 'wide' ? 3 : 2, 'e');
      g.rect(ex + (s < 0 ? 1 : 0), ey + (look === 'wide' ? 1 : 0), 2, 2, 'k');
    }
    // The brow: a shelf of clay.
    const inner = cy - 2 + (brow > 0 ? 1 : brow < 0 ? -3 : 0);
    const outer = cy - 6 + (brow < 0 ? 1 : 0);
    g.line(cx + s * 11, outer, cx + s * 2, inner, 'S', 3);
    g.line(cx + s * 11, outer - 1, cx + s * 2, inner - 1, 'T');
  }
  // The mouth and the tusks.
  const my = cy + 7;
  if (mouth > 0) {
    g.rect(cx - 6, my, 13, 1 + mouth * 2, 'k');
    for (let x = cx - 5; x <= cx + 5; x += 2) g.set(x, my, 'e');
    for (let x = cx - 4; x <= cx + 4; x += 2) g.set(x, my + mouth * 2, 'e');
  } else if (mouth < 0) {
    g.line(cx - 5, my + 1, cx + 5, my + 1, 'k');
    g.set(cx - 6, my, 'k');
    g.set(cx + 6, my, 'k');
  } else {
    g.line(cx - 6, my + 2, cx - 3, my, 'k');
    g.line(cx - 3, my, cx + 3, my, 'k');
    g.line(cx + 3, my, cx + 6, my + 2, 'k');
  }
  for (const s of [-1, 1]) {
    g.rect(cx + s * 5 - (s > 0 ? 1 : 0), my - 2, 2, 2, 'e');
    g.set(cx + s * 5 - (s > 0 ? 1 : 0) + (s > 0 ? 1 : 0), my - 3, 'e');
  }
  // Moss, a petal, a crack.
  g.disc(cx + 8, cy - 9, 3, 1.4, 'm', ['t', 'T']);
  g.set(cx + 7, cy - 10, 'M');
  g.set(cx + 10, cy - 8, 'm');
  petal(g, cx - 4 + petalAt, cy - 10 + petalAt * 2, petalAt);
  if (crack) {
    g.line(cx, cy - 11, cx - 1, cy - 6, 'k');
    g.line(cx - 1, cy - 6, cx + 1, cy - 2, 'k');
    g.line(cx + 1, cy + 5, cx, cy + 11, 'k');
  }
  g.outline('k');
  if (chip > 0) { g.set(cx + 12 + chip * 2, cy - 10 - chip, 't'); g.set(cx + 13 + chip * 2, cy - 9 - chip, 'S'); g.set(cx - 12 - chip, cy - 12 + chip, 'T'); }
  for (let i = 0; i < spit; i++) g.rect(cx - 3 + i * 5, my + 6 + i, 1, 2, 'a');
  return g.rows();
}

// The picture parted down the middle, each half moved `gap` pixels out and the left one dropped.
function partRows(rows, gap) {
  const mid = Math.floor(rows[0].length / 2);
  const w = rows[0].length;
  return rows.map((row, y) => {
    let out = '';
    for (let x = 0; x < w; x++) {
      if (x < mid) out += x + gap < mid ? (rows[y - Math.round(gap / 2)]?.[x + gap] ?? '.') : '.';
      else out += x - gap >= mid ? row[x - gap] : '.';
    }
    return out;
  });
}

const TILE_FLASH = { t: 'T', T: 'e', S: 't' };

export const RIDGE_TILE_SPRITE = drawTile({});

export const RIDGE_TILE_ANIM = {
  chips: ['#7b828c', '#4f555e', '#a3aab3'],
  idle: clip(3, [0, 1, 2, 3], (i) => drawTile({ brow: [0, 0, 1, 0][i], petalAt: [0, 0, 1, 2][i], dy: i === 2 ? 1 : 0 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawTile({ brow: 1, mouth: [1, 2, 2, 2][i], dy: [0, -1, -2, -1][i], spit: [0, 0, 1, 2][i], petalAt: 2 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawTile({ brow: -1, look: 'wide', mouth: 1, chip: i, petalAt: 2 }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, TILE_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(partRows(drawTile({ look: i < 1 ? 'wide' : 'x', brow: -1, crack: 1, mouth: -1, petalAt: 2 }), [0, 0, 1, 2, 3, 4][i]), i > 2 ? (i - 2) * 0.26 : 0, 59)),
  spared: clip(4, [0, 1, 2, 3], (i) => drawTile({ mouth: -1, brow: i % 2 ? -1 : 0, blush: 1, look: i === 2 ? 'shut' : 'on', petalAt: 0 })),
};

// ---------------------------------------------------------------------------
// SPINNING TOP, 32x36: a painted wooden top with its string, wound up a
// hundred years ago and never let go. It cannot stop and it is very dizzy:
// its eyes roll round and round, and it apologises as it goes into things.
// Idle, it spins and wobbles, the string trailing; before an attack it winds
// its string tight and leans back; hit, it wobbles badly; beaten, it topples
// and lies; spared, it settles into a slow steady spin, eyes level at last.
export const SPINNING_TOP_PALETTE = {
  k: '#1a1218',
  n: '#c99a5e',
  N: '#8a5f36',
  r: '#d8452f',
  R: '#9c2a26',
  y: '#f2c230',
  Y: '#c28f1c',
  g: '#5fa052',
  G: '#3c6e38',
  w: '#f4e8cc',
  W: '#d6c39c',
  i: '#6a7078',
  s: '#e9dcc0',
  h: '#ffffff',
  ...PINK,
};

// pose: phase (0-3, the spin), look ('dizzy' | 'glare' | 'x' | 'glad'), dy,
// string (0 trailing, 1 whipping overhead, 2 wound on the stem).
function drawTop(pose) {
  const { phase = 0, look = 'dizzy', dy = 0, string = 0 } = pose;
  const g = new Pix(32, 36);
  const cx = 16;
  const top = 10 + dy;
  // The string.
  if (string === 0) {
    g.line(cx + 1, top - 4, cx + 11, top - 1 + (phase % 2), 's');
    g.line(cx + 11, top - 1 + (phase % 2), cx + 13, top + 12, 's');
    g.line(cx + 13, top + 12, cx + 10 + (phase % 2) * 2, 33, 's');
  } else if (string === 1) {
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * (1.05 + (i / 24) * 0.9) + phase * 0.3;
      g.set(cx + Math.cos(a) * 14, top - 2 + Math.sin(a) * 8, 's');
    }
  }
  // The stem and its knob.
  g.rect(cx - 1, top - 6, 3, 6, 'n');
  g.rect(cx + 1, top - 6, 1, 6, 'N');
  g.rect(cx - 2, top - 8, 5, 2, 'N');
  g.set(cx - 1, top - 8, 'n');
  if (string === 2) for (let y = top - 5; y < top; y += 2) g.rect(cx - 1, y, 3, 1, 's');
  // The body: a shoulder, the wide painted bands, a cream face, down to the iron point.
  const halfAt = (y) => (y < 4 ? 9 + y * 1.2 : y <= 8 ? 13.5 : 13.5 * Math.pow(Math.max(0, 1 - (y - 8) / 13.5), 0.8));
  const bands = ['n', 'n', 'n', 'r', 'r', 'y', 'y', 'g', 'g', 'w', 'w', 'w', 'w', 'w', 'w', 'r', 'r', 'n', 'n', 'i', 'i', 'i'];
  const dark = { n: 'N', r: 'R', y: 'Y', g: 'G', w: 'W', i: 'k' };
  const glint = -0.75 + phase * 0.22;
  for (let y = 0; y <= 21; y++) {
    const h = Math.max(0.5, halfAt(y));
    for (let x = Math.round(cx - h); x <= Math.round(cx + h); x++) {
      const u = (x - cx) / Math.max(h, 1);
      const c = bands[y];
      const painted = y >= 3 && y <= 8;
      g.set(x, top + y, painted && u > glint && u < glint + 0.14 ? 'h' : u > 0.5 ? dark[c] : c);
    }
  }
  // The face on the cream band: eyes that roll.
  const ey = top + 10;
  const roll = [[0, 0], [1, 0], [1, 1], [0, 1]][phase % 4];
  for (const s of [-1, 1]) {
    const ex = cx + s * 4 - 1;
    if (look === 'x') eye(g, ex, ey + 1, 'x', { dark: 'k' });
    else if (look === 'glad') eye(g, ex, ey, 'glad', { dark: 'k' });
    else {
      g.rect(ex - 1, ey - 1, 4, 4, 'k');
      g.rect(ex, ey, 2, 2, 'h');
      if (look === 'glare') g.rect(ex, ey, 2, 1, 'k');
      else g.set(ex + roll[0], ey + roll[1], 'k');
    }
  }
  if (look === 'glad') { g.set(cx - 1, ey + 4, 'k'); g.set(cx, ey + 5, 'k'); g.set(cx + 1, ey + 4, 'k'); }
  else { g.set(cx - 2, ey + 4, 'k'); g.set(cx - 1, ey + 5, 'k'); g.set(cx, ey + 4, 'k'); g.set(cx + 1, ey + 5, 'k'); }
  petal(g, cx - 7, top + 1, phase);
  g.outline('k');
  // The blur of it going round.
  if (look !== 'x') {
    const side = phase % 2 ? 1 : -1;
    g.line(cx + side * 15, top + 5, cx + side * 15, top + 6, 'h');
    g.set(cx - side * 15, top + 8, 'h');
    g.set(cx + side * 3, 33, 's');
  }
  return g.rows();
}

const TOP_FLASH = { n: 'w', r: 'y', R: 'r', g: 'y', G: 'g', N: 'n' };

export const SPINNING_TOP_SPRITE = drawTop({});

export const SPINNING_TOP_ANIM = {
  chips: ['#d8452f', '#f2c230', '#5fa052'],
  idle: clip(8, [0, 1, 2, 3], (i) => lean(drawTop({ phase: i }), [1, 0, -1, 0][i])),
  windup: clip(8, [0, 1, 2, 3], (i) => lean(drawTop({ phase: i, look: 'glare', string: i < 2 ? 1 : 2, dy: i > 1 ? -1 : 0 }), [0, 2, 3, 3][i])),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = lean(drawTop({ phase: i, look: 'x' }), [5, -5, 4, -2][i]);
    return i === 0 ? recolour(rows, TOP_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(press(lean(drawTop({ phase: 0, look: 'x' }), [4, 9, 13, 14, 14, 14][i]), [0, 0.15, 0.4, 0.5, 0.5, 0.5][i]), i > 2 ? (i - 2) * 0.26 : 0, 61)),
  spared: clip(4, [0, 1, 2, 3], (i) => drawTop({ phase: i, look: 'glad' })),
};

// ---------------------------------------------------------------------------
// LATTICE SPIDER, 40x36: a spider that lives in the paper doors, and has
// lived there so long it carries a panel of one about with it: a square of
// wooden lattice and paper on eight thin legs, four eyes peeping through a
// tear. Shy and nosy at once. Idle, it peeps and its legs tap; before an
// attack two legs poke out through fresh holes; hit, the tear rips wider;
// beaten, the panel drops flat; spared, it pastes a paper blossom over the
// hole, the way doors are mended, and waves a leg from behind it.
export const LATTICE_SPIDER_PALETTE = {
  k: '#17131c',
  n: '#9a6f42',
  N: '#6b4a2a',
  w: '#f6efe0',
  W: '#e2d6bd',
  d: '#2a2036',
  l: '#5a4a70',
  L: '#9a8ab0',
  e: '#fffdf2',
  r: '#e2402a',
  ...PINK,
};

// pose: dy, legs (0-3, the tapping), look ('peep' | 'left' | 'glare' | 'x' |
// 'none'), torn (1 one pane, 2 two, 3 three), poke (0 | 1 | 2, legs through
// the paper), patch (0 | 1, the hole mended), wave (0 | 1), curl (legs
// drawn in).
function drawLattice(pose) {
  const { dy = 0, legs = 0, look = 'peep', torn = 1, poke = 0, patch = 0, wave = 0, curl = 0 } = pose;
  const g = new Pix(40, 36);
  const px = 9;
  const py = 4 + dy;
  // Eight legs out of the sides: up to a knee, down to a foot.
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const rootX = s < 0 ? px + 1 : px + 20;
      const rootY = py + 8 + i * 4;
      const lift = (legs + i + (s > 0 ? 2 : 0)) % 4 === 0 ? 2 : 0;
      const kneeX = rootX + s * (curl ? 3 : 6 - (i % 2));
      const kneeY = rootY - (curl ? -2 : 5 - i);
      const footX = rootX + s * (curl ? 2 : 8 - i * 1.5);
      const footY = curl ? rootY + 5 : 33 - lift;
      if (wave && s > 0 && i === 0) {
        g.line(rootX, rootY, rootX + 6, rootY - 6, 'l');
        g.line(rootX + 6, rootY - 6, rootX + 8 + (wave > 1 ? 1 : -1), rootY - 11, 'l');
        continue;
      }
      g.line(rootX, rootY, kneeX, kneeY, 'l');
      g.line(kneeX, kneeY, footX, footY, 'l');
      g.set(kneeX, kneeY, 'L');
    }
  }
  // The panel: a wooden frame, nine panes of paper.
  g.rect(px, py, 22, 22, 'n');
  g.rect(px, py + 21, 22, 1, 'N');
  g.rect(px + 21, py, 1, 22, 'N');
  const pane = (c, r) => [px + 1 + c * 7, py + 1 + r * 7];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const [x, y] = pane(c, r);
      g.rect(x, y, 6, 6, 'w');
      g.rect(x, y + 5, 6, 1, 'W');
      g.set(x + 5, y + 4, 'W');
    }
  }
  // A tear: dark behind, a rag of paper left in two corners.
  const tear = (c, r) => {
    const [x, y] = pane(c, r);
    g.rect(x, y, 6, 6, 'd');
    g.set(x, y, 'w'); g.set(x + 1, y, 'w'); g.set(x, y + 1, 'w');
    g.set(x + 5, y + 5, 'W'); g.set(x + 4, y + 5, 'W'); g.set(x + 5, y + 4, 'W');
    return [x, y];
  };
  const [hx, hy] = tear(1, 1);
  if (look === 'x') {
    eye(g, hx + 1, hy + 2, 'x', { dark: 'e' });
  } else if (look === 'glad') {
    eye(g, hx, hy + 2, 'glad', { dark: 'e' });
    eye(g, hx + 3, hy + 2, 'glad', { dark: 'e' });
  } else if (look !== 'none') {
    const shift = look === 'left' ? 0 : 1;
    g.rect(hx + shift - 0, hy + 2, 2, 2, 'e');
    g.rect(hx + shift + 3, hy + 2, 2, 2, 'e');
    g.set(hx + shift, hy + 3, look === 'glare' ? 'r' : 'k');
    g.set(hx + shift + 3, hy + 3, look === 'glare' ? 'r' : 'k');
    g.set(hx + 1, hy + 5, 'e');
    g.set(hx + 4, hy, 'e');
  }
  if (torn > 1) { const [x, y] = tear(0, 2); g.set(x + 2, y + 2, 'e'); g.set(x + 3, y + 2, look === 'glare' ? 'r' : 'e'); }
  if (torn > 2) { const [x, y] = tear(2, 0); g.set(x + 2, y + 3, 'e'); }
  // The hole mended with a paper blossom.
  if (patch) {
    const cxp = hx + 2.5;
    const cyp = hy + 2.5;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      g.disc(cxp + Math.cos(a) * 2.6, cyp + Math.sin(a) * 2.6, 1.5, 1.5, 'p');
    }
    g.disc(cxp, cyp, 1.6, 1.6, 'p');
    g.set(cxp, cyp, 'P');
    g.set(cxp + 1, cyp, 'P');
  }
  // Legs poked out through the paper, like fingers.
  const finger = (c, r, len) => {
    const [x, y] = pane(c, r);
    g.rect(x + 2, y + 2, 2, 2, 'd');
    g.line(x + 2, y + 3, x + 2 - len, y + 3 + len, 'l', 2);
    g.set(x + 2 - len, y + 4 + len, 'L');
  };
  if (poke > 0) finger(0, 0, 3);
  if (poke > 1) finger(2, 1, 4);
  petal(g, px + 15, py + 16, 2);
  g.outline('k');
  return g.rows();
}

const LATTICE_FLASH = { n: 'w', N: 'n', W: 'w', l: 'L' };

export const LATTICE_SPIDER_SPRITE = drawLattice({});

export const LATTICE_SPIDER_ANIM = {
  chips: ['#f6efe0', '#9a6f42', '#3a2f46'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawLattice({ legs: i, look: ['peep', 'peep', 'left', 'none'][i], dy: i === 1 ? -1 : 0 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawLattice({ legs: i, look: 'glare', poke: [0, 1, 2, 2][i], torn: i > 1 ? 2 : 1, dy: i % 2 ? -1 : 0 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = lean(drawLattice({ look: 'x', torn: 3, legs: i }), [3, 4, 2, 1][i]);
    return i === 0 ? recolour(rows, LATTICE_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(press(drawLattice({ look: i < 1 ? 'x' : 'none', torn: 3, curl: i > 0 ? 1 : 0 }), [0, 0.2, 0.45, 0.65, 0.7, 0.7][i]), i > 2 ? (i - 2) * 0.26 : 0, 67)),
  spared: clip(4, [0, 1, 2, 3], (i) => drawLattice({ patch: 1, look: 'none', wave: 1 + (i % 2), legs: i })),
};

// ---------------------------------------------------------------------------
// LUCKY CAT, 34x38: a beckoning cat from a shop window, a hundred years of
// waving people in: white glaze, a red collar and a gold bell, an orange
// patch and a black one, one paw up, an old oval coin held to its belly, and
// a price tag on a string. All smiles until you try to leave without buying;
// then the eyes open. Idle, it beckons, eyes shut in a smile; before an
// attack its eyes snap open with a gleam and the coin shines; hit, the glaze
// cracks; beaten, it tips over stiff, still smiling; spared, both paws go up.
export const LUCKY_CAT_PALETTE = {
  k: '#1a1218',
  w: '#fbf6ea',
  W: '#d9d0c0',
  r: '#d8352a',
  y: '#f2c230',
  Y: '#fff0a8',
  G: '#b8861c',
  o: '#f28a2e',
  j: '#2a2430',
  e: '#ffffff',
  S: '#8d8794',
  c: '#8fd3ea',
  ...PINK,
};

// pose: paw (0 up, 1 curled over, beckoning, 2 down), both (0 | 1, the other
// paw up too), look ('glad' | 'open' | 'gleam' | 'x'), dy, coin (0 dull, 1 a
// glint, 2 shining), crack (0 | 1), tag (-1 | 0 | 1, the price tag swinging),
// sweat (0 | 1).
function drawCat(pose) {
  const { paw = 0, both = 0, look = 'glad', dy = 0, coin = 1, crack = 0, tag = 0, sweat = 0 } = pose;
  const g = new Pix(34, 38);
  const cx = 17;
  const hy = 12 + dy;
  // The stub of a tail.
  g.disc(cx + 11, 31, 2.2, 2.2, 'w');
  g.set(cx + 12, 30, 'o');
  g.set(cx + 12, 31, 'o');
  // The body, sitting.
  g.disc(cx, 27, 10, 9, 'W');
  g.disc(cx - 7, 32, 4, 4, 'W');
  g.disc(cx + 7, 32, 4, 4, 'W');
  g.disc(cx - 1, 26, 9, 8, 'w', ['W']);
  g.disc(cx - 8, 31, 3, 3, 'w', ['W']);
  g.disc(cx - 5, 35, 3.4, 1.6, 'w');
  g.disc(cx + 5, 35, 3.4, 1.6, 'w');
  g.disc(cx + 9, 33, 2.6, 2.4, 'j', ['w', 'W']);
  // The ears.
  for (const s of [-1, 1]) {
    g.line(cx + s * 6, hy - 5, cx + s * 8, hy - 10, s > 0 ? 'o' : 'w', 4);
    g.set(cx + s * 7, hy - 7, 'r');
    g.set(cx + s * 7, hy - 6, 'r');
    g.set(cx + s * 6, hy - 6, 'r');
  }
  // The head.
  g.disc(cx, hy, 10, 8, 'W');
  g.disc(cx - 1, hy - 0.6, 9.2, 7.4, 'w', ['W']);
  g.disc(cx + 6, hy - 6, 3.6, 2.6, 'o', ['w', 'W']);
  // The collar and the bell.
  g.rect(cx - 7, hy + 7, 15, 2, 'r');
  g.disc(cx, hy + 9.5, 2, 2, 'y');
  g.set(cx - 1, hy + 9, 'Y');
  g.set(cx, hy + 11, 'G');
  g.set(cx, hy + 10, 'G');
  // The price tag on its string.
  g.line(cx - 5, hy + 9, cx - 6 + tag, hy + 12, 'S');
  g.rect(cx - 8 + tag, hy + 12, 4, 5, 'e');
  g.set(cx - 7 + tag, hy + 14, 'r');
  g.set(cx - 6 + tag, hy + 15, 'r');
  g.set(cx - 6 + tag, hy + 13, 'S');
  // The coin, held to its belly, and the paw that holds it (or waves, spared).
  if (both) {
    g.line(cx + 8, 23, cx + 11, hy + 1, 'w', 5);
    g.disc(cx + 11, hy - 1, 3, 3, 'w');
    g.set(cx + 10, hy - 1, 'P'); g.set(cx + 12, hy - 1, 'P'); g.set(cx + 11, hy, 'P');
  }
  g.disc(cx + 3, 28, 3.6, 5, 'y');
  g.disc(cx + 2.4, 27.4, 2.4, 3.8, 'Y', ['y']);
  g.disc(cx + 3, 28, 1.6, 3, 'y', ['Y']);
  g.rect(cx + 2, 26, 3, 1, 'G');
  g.rect(cx + 2, 29, 3, 1, 'G');
  g.set(cx + 3, 31, 'G');
  if (!both) g.disc(cx + 7, 28, 2.4, 2, 'w');
  // The raised paw.
  if (paw === 2) {
    g.line(cx - 9, 22, cx - 10, 29, 'w', 5);
  } else {
    g.line(cx - 8, 23, cx - 11, hy + 1, 'w', 5);
    const py = paw === 1 ? hy + 1 : hy - 3;
    const pxp = paw === 1 ? cx - 13 : cx - 12;
    g.disc(pxp + 1, py + 1, 3, 3, 'W');
    g.disc(pxp, py, 3, 3, 'w');
    if (paw === 1) { g.set(pxp - 1, py + 1, 'P'); g.set(pxp + 1, py + 1, 'P'); g.set(pxp, py + 2, 'P'); }
    else { g.set(pxp - 1, py - 1, 'P'); g.set(pxp + 1, py - 1, 'P'); g.set(pxp, py, 'P'); }
  }
  // The face.
  for (const s of [-1, 1]) {
    const ex = cx + s * 5;
    if (look === 'glad') {
      g.line(ex - 2, hy, ex, hy - 2, 'k');
      g.line(ex, hy - 2, ex + 2, hy, 'k');
    } else if (look === 'x') {
      eye(g, ex - 1, hy - 1, 'x', { dark: 'k' });
    } else {
      g.disc(ex, hy - 0.5, 1.6, 2.2, 'k');
      g.set(ex - 1, hy - 2, 'e');
      if (look === 'gleam') { g.set(ex, hy, 'y'); g.set(ex, hy - 1, 'y'); }
    }
    g.set(cx + s * 7, hy + 3, 'p');
    g.set(cx + s * 8, hy + 3, 'p');
  }
  g.set(cx, hy + 2, 'P');
  g.set(cx - 2, hy + 3, 'k'); g.set(cx - 1, hy + 4, 'k'); g.set(cx, hy + 3, 'k'); g.set(cx + 1, hy + 4, 'k'); g.set(cx + 2, hy + 3, 'k');
  if (crack) {
    g.line(cx - 2, hy - 8, cx - 3, hy - 4, 'S');
    g.line(cx - 3, hy - 4, cx - 1, hy - 2, 'S');
    g.line(cx + 6, 20, cx + 8, 24, 'S');
  }
  g.outline('k');
  // Whiskers, a shine on the coin, a bead of sweat.
  for (const s of [-1, 1]) {
    g.line(cx + s * 10, hy + 1, cx + s * 13, hy, 'k');
    g.line(cx + s * 10, hy + 3, cx + s * 13, hy + 4, 'k');
  }
  if (coin > 0) g.set(cx + 1, 25, 'e');
  if (coin > 1) {
    g.set(cx + 7, 23, 'e'); g.set(cx + 7, 22, 'Y'); g.set(cx + 7, 24, 'Y'); g.set(cx + 6, 23, 'Y'); g.set(cx + 8, 23, 'Y');
  }
  if (sweat) { g.set(cx + 9, hy - 5, 'c'); g.set(cx + 9, hy - 4, 'c'); }
  return g.rows();
}

const CAT_FLASH = { W: 'e', j: 'S', o: 'Y' };

export const LUCKY_CAT_SPRITE = drawCat({});

export const LUCKY_CAT_ANIM = {
  chips: ['#fbf6ea', '#d8352a', '#f2c230'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawCat({ paw: i % 2, tag: [0, 1, 0, -1][i], coin: i === 2 ? 2 : 1 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawCat({ paw: i % 2, look: i < 1 ? 'open' : 'gleam', coin: 2, dy: i > 1 ? -1 : 0, tag: i % 2 ? 1 : -1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = lean(drawCat({ paw: 2, look: 'x', crack: 1, sweat: 1, coin: 0, tag: 1 }), [3, 4, 2, 1][i]);
    return i === 0 ? recolour(rows, CAT_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(press(lean(drawCat({ paw: 0, look: 'glad', crack: 1, coin: 0 }), [2, 7, 12, 14, 14, 14][i]), [0, 0.1, 0.35, 0.5, 0.5, 0.5][i]), i > 2 ? (i - 2) * 0.26 : 0, 71)),
  spared: clip(5, [0, 1, 2, 3], (i) => drawCat({ paw: i % 2, both: 1, look: 'glad', coin: i % 2 ? 2 : 1, dy: i % 2 ? -1 : 0 })),
};
