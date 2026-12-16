import { Pix, dissolve, recolour, clip, shiftRows } from './pixKit.js';
import { lean, press, ring } from './ch7Kit.js';

// Chapter 7, act two, the Moat (area 10, `mt_`) (draft, 12 Dec 2026): the pictures of its five monsters, for their
// enemy files (src/data/enemies/bowl_goldfish.js, gull_bandit.js, net_ghost.js, lantern_squid.js,
// barnacle_crab.js) and the Moat's attack file (src/battle/attacks/moatMonsters.js). Salt and stone: sea blue,
// slate, white, net brown, lantern red. Each has the clips every monster has: idle, windup, hurt, death, spared.
// Out in a room a monster is its battle picture, shrunk to 30 px if bigger. Drawn in code (pixKit.js).
//
// The BOWL GOLDFISH was drawn with the rest of act two's monsters (ch7TownMonsters.js, 27 Nov) and is handed on
// from there unchanged.
//
// At the bottom: the three little WALL HAZARDS for the climbs (a gull, a crab, a net ghost on a swing-ring face;
// src/overworld/climbFace.js draws them): MOAT_WALL_GULL_SPRITES, MOAT_WALL_CRAB_SPRITES and
// MOAT_WALL_NET_GHOST_SPRITES, each with its _PALETTE. They are also animations ('moat_wall_gull',
// 'moat_wall_crab', 'moat_wall_net_ghost') for any room prop or actor.
export { BOWL_GOLDFISH_PALETTE, BOWL_GOLDFISH_SPRITE, BOWL_GOLDFISH_ANIM } from './ch7TownMonsters.js';

// ---------------------------------------------------------------------------
// GULL BANDIT, 40x38, facing left: a big herring gull with a strip of black net tied over its eyes as a mask, a
// yellow eye through the hole, and one foot always holding something that isn't its own (a spoon). It never looks
// at you; it looks at your pockets. Idle, it struts on the spot, head bobbing; before an attack its wings go up;
// hit, feathers and a squawk; beaten, it flops and fades; spared, it holds the spoon out to you.
export const GULL_BANDIT_PALETTE = {
  k: '#16181e',
  w: '#f4f6f6',
  W: '#ffffff',
  c: '#c6d0d8',
  g: '#8a9aab',
  G: '#b6c3cf',
  n: '#2a2e38',
  y: '#f2c94c',
  Y: '#ffe58a',
  r: '#d8452f',
  m: '#22242c',
  M: '#555b68',
  p: '#e8946e',
  P: '#b8603e',
  s: '#b9c3ce',
  S: '#f2f6fa',
};

// pose: dy, head (-1 | 0 | 1, pecked forward or back), wings ('fold' | 'half' | 'up'), look ('pocket' | 'side' |
// 'x' | 'glad'), gape (0 | 1), hold ('spoon' | 'give' | 'none'), tails (0-2, the mask's knot-ends blowing), step
// (0 | 1, which foot is down).
function drawGull(pose) {
  const { dy = 0, head = 0, wings = 'fold', look = 'pocket', gape = 0, hold = 'spoon', tails = 0, step = 0 } = pose;
  const g = new Pix(40, 38);
  const by = 21 + dy;
  // The tail, behind: grey, tipped black.
  for (let x = 30; x <= 37; x++) {
    const half = 3 - (x - 30) * 0.25;
    const cy = by - 2 - (x - 30) * 0.45;
    for (let y = Math.round(cy - half); y <= Math.round(cy + half); y++) g.set(x, y, x >= 35 ? 'n' : 'g');
  }
  // Wings raised (behind the body).
  if (wings === 'up') {
    g.line(21, by - 4, 27, by - 17, 'g', 5);
    g.line(26, by - 16, 29, by - 21, 'n', 3);
    g.line(25, by - 3, 34, by - 15, 'G', 5);
    g.line(33, by - 14, 37, by - 19, 'n', 3);
    g.set(36, by - 18, 'w');
  } else if (wings === 'half') {
    g.line(24, by - 3, 36, by - 9, 'g', 5);
    g.line(35, by - 9, 39, by - 11, 'n', 3);
    g.line(26, by - 4, 34, by - 8, 'G', 2);
  }
  // The body: white, a grey shade under it.
  g.disc(23, by, 10, 7.5, 'w');
  g.disc(24, by + 3.5, 8, 3.5, 'c', ['w']);
  // The folded wing along its back.
  if (wings === 'fold') {
    g.disc(26, by - 1, 9, 4.5, 'g');
    g.disc(25, by - 2.6, 7, 2, 'G', ['g']);
    g.line(31, by - 1, 37, by + 1, 'n', 2);
    g.set(35, by, 'w');
    g.set(33, by + 1, 'w');
  } else {
    g.disc(26, by - 1, 7, 3, 'G', ['w']);
  }
  // Neck and head.
  const hx = 12 + head;
  const hy = 11 + dy + (head > 0 ? 1 : 0);
  g.line(17, by - 4, hx + 2, hy + 3, 'w', 6);
  g.disc(hx, hy, 6, 5.5, 'w');
  g.disc(hx + 1, hy + 3.5, 4, 1.8, 'c', ['w']);
  // The beak: yellow, hooked, the red spot on the lower half.
  g.line(hx - 5, hy + 1, hx - 10, hy + 1, 'y', 2);
  g.set(hx - 11, hy + 2, 'y');
  g.set(hx - 10, hy + 3, 'y');
  if (gape) {
    g.line(hx - 5, hy + 4, hx - 9, hy + 5, 'y');
    g.line(hx - 5, hy + 3, hx - 9, hy + 3, 'k');
    g.set(hx - 8, hy + 5, 'r');
  } else {
    g.set(hx - 8, hy + 2, 'r');
  }
  // Legs: one stood on, the other carrying its loot.
  const lx = 24 + (step ? 1 : 0);
  g.line(lx, by + 7, lx, 34, 'p');
  g.line(lx + 1, by + 7, lx + 1, 34, 'P');
  g.line(lx - 3, 35, lx + 2, 35, 'p');
  g.set(lx - 4, 35, 'P');
  if (hold === 'give') {
    // The spoon held out in front, bowl up, as if it were a present.
    g.line(19, by + 6, 13, by + 7, 'p', 2);
    g.line(5, by + 5, 12, by + 7, 's');
    g.disc(4, by + 4, 2, 1.5, 's');
    g.set(3, by + 4, 'S');
  } else if (hold === 'spoon') {
    g.line(19, by + 6, 16, by + 10, 'p', 2);
    g.line(9, by + 14, 15, by + 10, 's');
    g.disc(8, by + 15, 2, 1.5, 's');
    g.set(7, by + 14, 'S');
  } else {
    g.line(19, by + 6, 17, by + 11, 'p', 2);
  }
  g.outline('k');
  // The mask: a strip of black net tied round its head, knots showing, the ends blowing out behind.
  for (let x = hx - 5; x <= hx + 6; x++) {
    g.set(x, hy - 2, 'm');
    g.set(x, hy - 1, (x + 1) % 3 === 0 ? 'M' : 'm');
  }
  g.line(hx + 6, hy - 2, hx + 10, hy - 3 + tails, 'm');
  g.line(hx + 6, hy - 1, hx + 9, hy + 2 - tails, 'm');
  g.set(hx + 10, hy - 2 + tails, 'M');
  // The eye, through the hole in the mask.
  const ex = hx - 3;
  const ey = hy - 2;
  if (look === 'x') {
    g.set(ex - 1, ey - 1, 'k'); g.set(ex + 1, ey + 1, 'k'); g.set(ex, ey, 'k'); g.set(ex + 1, ey - 1, 'k'); g.set(ex - 1, ey + 1, 'k');
  } else if (look === 'glad') {
    g.set(ex - 1, ey, 'Y'); g.set(ex, ey - 1, 'Y'); g.set(ex + 1, ey, 'Y');
  } else {
    g.rect(ex - 1, ey, 3, 2, 'Y');
    // 'pocket': looking down at your bag; 'side': off to one side.
    g.set(look === 'side' ? ex - 1 : ex, ey + 1, 'k');
    if (look === 'side') g.set(ex - 1, ey, 'k');
  }
  return g.rows();
}

const GULL_FLASH = { g: 'w', G: 'W', c: 'W', n: 'g' };

export const GULL_BANDIT_SPRITE = drawGull({});

export const GULL_BANDIT_ANIM = {
  chips: ['#f4f6f6', '#8a9aab', '#f2c94c'],
  idle: clip(5, [0, 1, 2, 3], (i) => drawGull({ head: [0, -1, 0, 1][i], dy: [0, 0, -1, 0][i], step: i > 1 ? 1 : 0, tails: [0, 1, 2, 1][i], look: i === 3 ? 'side' : 'pocket' })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawGull({ wings: i === 0 ? 'half' : 'up', gape: i > 0 ? 1 : 0, dy: [0, -1, -2, -1][i], tails: 2, head: -1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawGull({ wings: 'half', look: 'x', gape: 1, head: 1, tails: 2 }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, GULL_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(press(drawGull({ wings: 'half', look: 'x', hold: 'none', gape: 1 }), Math.min(0.35, i * 0.08)), i > 1 ? (i - 1) * 0.2 : 0, 37)),
  spared: clip(5, [0, 1, 2, 3], (i) => drawGull({ hold: 'give', look: 'glad', head: [0, -1, 0, -1][i], tails: i % 2 })),
};

// ---------------------------------------------------------------------------
// TANGLED NET GHOST, 38x42: an old fishing net that has pulled itself up into a hunched, hooded shape. Two glass
// floats for eyes, lit green from inside; cork floats down its front like buttons; weed trailing; one lost boot
// caught in its hem. Not grim: it's a bit sorry for itself and keeps catching on things. The mesh is see-through.
// Idle, it sways and its hem drifts; before an attack it spreads its sleeves wide; hit, its eyes go out and it
// shudders; beaten, it slumps into a heap of net; spared, its eyes crinkle and it settles, folded.
export const NET_GHOST_PALETTE = {
  k: '#141a20',
  n: '#8a6a44',
  N: '#c09a6a',
  h: 'rgba(150, 196, 204, 0.30)',
  d: '#0f1a22',
  G: '#6fe0a8',
  E: '#e6fff4',
  g: '#2f8a68',
  c: '#c4884a',
  C: '#e8b47a',
  v: '#3f7a4a',
  V: '#6aa860',
  b: '#3a2c24',
  B: '#6a5444',
};

// pose: sway (-2 to 2, the hem swinging), spread (0 to 1, sleeves out), look ('on' | 'dim' | 'glad' | 'x'),
// slump (0 to 1, collapsing into a heap), dy.
function drawNetGhost(pose) {
  const { sway = 0, spread = 0, look = 'on', slump = 0, dy = 0 } = pose;
  const g = new Pix(38, 42);
  const top = 3 + Math.round(slump * 14) + dy;
  const hem = 37;
  const height = hem - top;
  // Where the middle of it is at row y: hunched forward (left) at the top, swinging at the hem.
  const midAt = (y) => 19 - 3 * (1 - (y - top) / height) + sway * ((y - top) / height) ** 2;
  const halfAt = (y) => {
    const u = (y - top) / height;
    const hood = u < 0.32 ? Math.sqrt(Math.max(0, 1 - ((u - 0.32) / 0.32) ** 2)) * 10.5 : 10.5 + (u - 0.32) * 7;
    const sleeve = spread * Math.max(0, Math.sin(Math.min(1, Math.max(0, (u - 0.35) / 0.4)) * Math.PI)) * 6;
    return hood + sleeve + slump * u * 5;
  };
  for (let y = top; y <= hem + 2; y++) {
    const m = midAt(Math.min(y, hem));
    const h = halfAt(Math.min(y, hem));
    for (let x = Math.round(m - h); x <= Math.round(m + h); x++) {
      // A ragged hem: knotted points hanging lower here and there.
      if (y > hem - 1 && ((x * 5 + Math.round(sway)) % 7) > (y - hem + 3)) continue;
      const mesh = (x + y) % 4 === 0 || (((x - y) % 4) + 4) % 4 === 0;
      g.set(x, y, mesh ? ((x * 3 + y) % 11 === 0 ? 'N' : 'n') : 'h');
    }
  }
  g.outline('k');
  // The hood's rim: a thick cord round the face, and the dark inside.
  const fx = Math.round(midAt(top + height * 0.3)) - 1;
  const fy = top + Math.round(height * 0.3);
  g.disc(fx, fy, 7.5, 6.5, 'n');
  g.disc(fx, fy, 6.5, 5.5, 'd');
  g.set(fx - 3, fy - 6, 'N'); g.set(fx + 2, fy - 7, 'N'); g.set(fx + 6, fy - 4, 'N');
  // The eyes: two glass floats, lit from inside.
  for (const ex of [fx - 3, fx + 2]) {
    if (look === 'x') {
      g.set(ex - 1, fy - 1, 'g'); g.set(ex + 1, fy + 1, 'g'); g.set(ex, fy, 'G'); g.set(ex + 1, fy - 1, 'g'); g.set(ex - 1, fy + 1, 'g');
    } else if (look === 'glad') {
      g.set(ex - 1, fy + 1, 'G'); g.set(ex, fy, 'G'); g.set(ex + 1, fy + 1, 'G');
    } else {
      g.disc(ex, fy, 1.8, 1.8, look === 'dim' ? 'g' : 'G');
      if (look !== 'dim') g.set(ex - 1, fy - 1, 'E');
    }
  }
  // Cork floats down its front, like buttons.
  for (let i = 0; i < 3; i++) {
    const cy = fy + 9 + i * 4;
    if (cy > hem - 2) break;
    const cx = Math.round(midAt(cy)) + 1;
    g.disc(cx, cy, 1.6, 1.1, 'c');
    g.set(cx - 1, cy - 1, 'C');
  }
  // Weed trailing off the hem.
  for (const [wx, len] of [[-6, 4], [-1, 3], [5, 5]]) {
    const x0 = Math.round(midAt(hem)) + wx;
    for (let j = 0; j < len; j++) g.set(x0 + Math.round(Math.sin(j * 0.9 + sway) * 0.8), hem + j - 1, j % 2 ? 'V' : 'v');
  }
  // The lost boot, caught in its hem on the right.
  const bx = Math.round(midAt(hem) + halfAt(hem)) - 4;
  g.rect(bx, hem - 4, 3, 4, 'b');
  g.rect(bx - 1, hem - 1, 5, 2, 'b');
  g.set(bx, hem - 4, 'B');
  g.line(bx - 1, hem + 1, bx + 3, hem + 1, 'B');
  return g.rows();
}

const NET_FLASH = { n: 'N', h: 'E', d: 'n' };

export const NET_GHOST_SPRITE = drawNetGhost({});

export const NET_GHOST_ANIM = {
  chips: ['#8a6a44', '#6fe0a8', '#c4884a'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawNetGhost({ sway: [0, 1.5, 0, -1.5][i], dy: [0, -1, 0, 0][i] })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawNetGhost({ spread: [0.4, 0.8, 1, 1][i], sway: [0, -1, 1, 0][i], dy: -1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawNetGhost({ look: 'x', sway: [2, -2, 1, -1][i] }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, NET_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(drawNetGhost({ look: i < 2 ? 'x' : 'dim', slump: Math.min(1, i * 0.22), sway: 0 }), i > 2 ? (i - 2) * 0.25 : 0, 43)),
  spared: clip(4, [0, 1, 2, 3], (i) => drawNetGhost({ look: 'glad', sway: [0, 0.8, 0, -0.8][i], slump: 0.12 })),
};

// ---------------------------------------------------------------------------
// PAPER LANTERN SQUID, 36x46: a round white paper festival lantern that never got lit, with a squid living in it.
// The lantern is its mantle (a blue wave painted round it, the paper patched), ten paper-strip arms with red
// tassel ends hang from the frame, two big ink-dot eyes on the paper, and a candle glow inside that brightens
// before each attack. Idle, it bobs and its arms sway; before an attack it lights up; hit, the paper dents and the
// glow gutters; beaten, the arms fall and the paper goes dark and crumples; spared, it glows warm, eyes happy.
export const LANTERN_SQUID_PALETTE = {
  k: '#1a1418',
  l: '#2e2428',
  L: '#6a5458',
  w: '#f3ecdc',
  W: '#fffaf0',
  e: '#d6c9ae',
  y: '#fbe3a6',
  Y: '#ffd36e',
  b: '#3a6ea8',
  B: '#86b6e0',
  p: '#e3d3ae',
  r: '#c8402f',
  R: '#ee7558',
  s: '#ece2cc',
};

// pose: dy, phase (0-3, the arms swaying), lit (0 to 1, the glow inside), look ('on' | 'wide' | 'x' | 'glad'),
// dent (0 | 1, squashed in on one side), droop (0 to 1, arms hanging dead and the paper sagging).
function drawSquid(pose) {
  const { dy = 0, phase = 0, lit = 0, look = 'on', dent = 0, droop = 0 } = pose;
  const g = new Pix(36, 46);
  const cx = 18;
  const cy = 17 + dy + Math.round(droop * 3);
  const rx = 12 - dent;
  const ry = 12.5 - droop * 2;
  // The arms: ten paper strips from the bottom ring, two of them long; red tassels on the ends.
  const base = Math.round(cy + ry) + 2;
  for (let i = 0; i < 10; i++) {
    const x0 = 12.5 + i * 1.25;
    const long = i === 2 || i === 7;
    const len = (long ? 13 : 8 + (i % 3)) - Math.round(droop * 2);
    let x = x0;
    for (let j = 0; j <= len; j++) {
      x = x0 + Math.sin(phase * 1.57 + i * 0.8 + j * 0.35) * (j / len) * (2.2 * (1 - droop)) + (i - 4.5) * j * 0.06;
      g.set(x, base + j, j % 3 === 2 ? 'e' : 's');
    }
    const ty = base + len + 1;
    g.rect(Math.round(x), ty, 1, 2, 'r');
    g.set(Math.round(x) + (i < 5 ? -1 : 1), ty + 1, 'R');
    if (long) g.rect(Math.round(x) - 1, ty + 2, 3, 1, 'r');
  }
  // The lantern: paper over hoops.
  g.disc(cx, cy, rx, ry, 'w');
  for (let y = Math.round(cy - ry) + 1; y < cy + ry; y++) {
    if ((y - Math.round(cy - ry)) % 3 !== 0) continue;
    for (let x = cx - rx; x <= cx + rx; x++) if (g.get(x, y) === 'w') g.set(x, y, 'e');
  }
  // Light at the left edge, shade at the right.
  g.disc(cx - 5, cy - 4, 4, 5, 'W', ['w']);
  // The candle inside, through the paper.
  if (lit > 0) {
    g.disc(cx, cy + 2, 4 + lit * 6, 4 + lit * 6, 'y', ['w', 'W', 'e']);
    g.disc(cx, cy + 3, 1 + lit * 3, 1 + lit * 3.5, 'Y', ['y']);
  }
  // The blue wave painted round it.
  for (let x = Math.round(cx - rx); x <= cx + rx; x++) {
    const wy = Math.round(cy + ry * 0.45 + Math.sin(x * 0.7) * 1.4);
    if ('wWeyY'.includes(g.get(x, wy))) g.set(x, wy, 'b');
    if ('wWeyY'.includes(g.get(x, wy + 1))) g.set(x, wy + 1, 'b');
    if (Math.sin(x * 0.7) < -0.7 && 'wWeyY'.includes(g.get(x, wy - 1))) g.set(x, wy - 1, 'B');
  }
  // A patch on the paper, stitched.
  g.rect(cx + 4, cy - 7, 4, 4, 'p');
  g.set(cx + 4, cy - 7, 'e'); g.set(cx + 7, cy - 4, 'e'); g.set(cx + 6, cy - 7, 'e');
  // The black lacquer rings top and bottom, and the hanging loop.
  const topY = Math.round(cy - ry) - 1;
  g.rect(cx - 6, topY, 13, 2, 'l');
  g.rect(cx - 5, topY, 11, 1, 'L');
  ring(g, cx, topY - 2, 1.5, 1.5, 'l');
  g.rect(cx - 5, base - 2, 11, 2, 'l');
  g.rect(cx - 4, base - 2, 9, 1, 'L');
  if (dent) {
    for (let y = cy - 3; y <= cy + 3; y++) g.set(cx + rx, y, '.');
  }
  g.outline('k');
  // The eyes: two big ink dots painted on.
  for (const ex of [cx - 5, cx + 3]) {
    const ey = cy - 1;
    if (look === 'x') {
      g.line(ex - 1, ey - 1, ex + 2, ey + 2, 'k');
      g.line(ex + 2, ey - 1, ex - 1, ey + 2, 'k');
    } else if (look === 'glad') {
      g.set(ex - 1, ey + 1, 'k'); g.set(ex, ey, 'k'); g.set(ex + 1, ey, 'k'); g.set(ex + 2, ey + 1, 'k');
    } else {
      const r = look === 'wide' ? 2.6 : 2.1;
      g.disc(ex + 0.5, ey + 0.5, r, r, 'k');
      g.set(ex, ey - (look === 'wide' ? 1 : 0), 'W');
    }
  }
  return g.rows();
}

const SQUID_FLASH = { w: 'W', e: 'w', s: 'W', l: 'L' };

export const LANTERN_SQUID_SPRITE = drawSquid({});

export const LANTERN_SQUID_ANIM = {
  chips: ['#f3ecdc', '#3a6ea8', '#c8402f'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawSquid({ phase: i, dy: [0, -1, -1, 0][i], lit: i === 2 ? 0.15 : 0 })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawSquid({ phase: i, lit: [0.35, 0.65, 0.9, 1][i], look: 'wide', dy: -1 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawSquid({ dent: 1, look: 'x', phase: i, lit: i % 2 ? 0.2 : 0 }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, SQUID_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(press(drawSquid({ look: 'x', droop: Math.min(1, i * 0.25), dent: i > 1 ? 1 : 0 }), Math.min(0.3, i * 0.06)), i > 2 ? (i - 2) * 0.25 : 0, 47)),
  spared: clip(5, [0, 1, 2, 3], (i) => drawSquid({ phase: i, lit: 0.6 + (i % 2) * 0.15, look: 'glad', dy: [0, -1, -1, 0][i] })),
};

// ---------------------------------------------------------------------------
// BARNACLE CRAB, 48x32: a broad slate-blue shore crab so crusted with barnacles it looks like a piece of the sea
// wall got up. White barnacle cones all over its back (they open and shut like little mouths), one huge claw, one
// small neat one, eyes on stalks looking two ways at once. Wet-stone shine; it drips. Idle, it shifts sideways and
// its barnacles open and shut in turn; before an attack the big claw goes up, open; hit, it clamps everything shut;
// beaten, it settles flat and still like a stone; spared, it waves the small claw.
export const BARNACLE_CRAB_PALETTE = {
  k: '#121a22',
  s: '#4d6a84',
  S: '#7a98b2',
  d: '#2f4458',
  D: '#22323f',
  w: '#e6ecec',
  g: '#a5b2b6',
  o: '#2a3036',
  e: '#fffdf2',
  a: '#8fc6d8',
  W: '#ffffff',
  v: '#3f7a4a',
  r: '#c8402f',
};

const BARNACLES = [[15, 13], [20, 11], [26, 11], [31, 13], [35, 16], [18, 17], [24, 15], [29, 18], [13, 18]];

// pose: dx, dy, open (0 | 1 | 2: no barnacles, every other one, all open), claw ('down' | 'up' | 'snap'), small
// ('down' | 'wave'), eyes ('two' | 'x' | 'glad' | 'in'), step (0 | 1, legs), drip (0-2), flat (0 to 1).
function drawCrab(pose) {
  const { dx = 0, dy = 0, open = 1, claw = 'down', small = 'down', eyes = 'two', step = 0, drip = 0, flat = 0 } = pose;
  const g = new Pix(48, 32);
  const cx = 24 + dx;
  const cy = 18 + dy + Math.round(flat * 4);
  const ry = 8.5 - flat * 2.5;
  // Legs, four a side, sprawled out sideways.
  for (let i = 0; i < 4; i++) {
    const lift = (i + step) % 2 ? 1 : 0;
    // Each leg goes up and out to a knee, then down to a sharp tip.
    for (const side of [-1, 1]) {
      const up = side < 0 ? lift : 1 - lift;
      const kx = cx + side * (14 + i * 2.5);
      const ky = cy - 1 + i * 1.5 - up + flat * 3;
      g.line(cx + side * 9, cy + 2 + i, kx, ky, 'd', 2);
      g.line(kx, ky, kx + side * 2, cy + 11 - up - flat * 2, 'd');
    }
  }
  // Eyestalks (behind the shell's front edge).
  if (flat < 0.5) {
    g.line(cx - 3, cy - 6, cx - 4, cy - 11, 'd', 2);
    g.line(cx + 3, cy - 6, cx + 4, cy - 11, 'd', 2);
  }
  // The shell: broad, slate blue, darker underneath, a wet shine on top.
  g.disc(cx, cy, 14, ry, 's');
  g.disc(cx, cy + ry * 0.55, 13, ry * 0.5, 'd', ['s']);
  g.disc(cx - 3, cy - ry * 0.45, 8, 2.6, 'S', ['s']);
  // Its front edge, notched.
  for (const nx of [-9, -5, 5, 9]) g.set(cx + nx, Math.round(cy - ry), '.');
  // The big claw, in front on its left: a heavy arm, a crusted palm, two fingers (open, or shut tight).
  const lift = claw === 'up' || claw === 'snap' ? 7 : 0;
  const px = cx - 14;
  const py = cy - 3 - lift;
  g.line(cx - 8, cy + 2, px + 2, py + 2, 'd', 3);
  g.line(px - 3, py - 2, px - 7, py - 9, 's', 3);
  g.line(px - 5, py + 1, px - 10, py - 4 + (claw === 'snap' ? -4 : 0), 's', 2.4);
  g.set(px - 8, py - 10, 'S');
  g.disc(px, py, 5.5, 4.5, 's');
  g.disc(px - 1, py - 1.5, 3.5, 1.8, 'S', ['s']);
  g.disc(px + 1, py + 2, 4, 1.6, 'd', ['s']);
  // A barnacle on the big claw too.
  g.disc(px + 2, py - 2, 1.5, 1.3, 'w');
  g.set(px + 2, py - 3, 'o');
  // The small neat claw, in front on its right.
  const sx = cx + 14;
  const sy = small === 'wave' ? cy - 9 : cy - 3;
  g.line(cx + 8, cy + 2, sx - 1, sy + 1, 'd', 2);
  g.disc(sx, sy, 2.8, 2.3, 's');
  g.line(sx + 2, sy - 1, sx + 4, sy - 4, 's');
  g.line(sx + 3, sy + 1, sx + 5, sy - 2, 's');
  g.set(sx - 1, sy - 1, 'S');
  // The barnacles, on its back.
  BARNACLES.forEach(([bx, by], i) => {
    const x = bx + dx;
    const y = by + dy + Math.round(flat * 4);
    if (g.get(x, y) === '.') return;
    g.disc(x, y, 2, 1.7, 'w');
    g.set(x + 1, y + 1, 'g');
    g.set(x - 1, y + 1, 'g');
    const isOpen = open === 2 || (open === 1 && i % 2 === 0);
    g.set(x, y - 1, isOpen ? 'o' : 'g');
    if (isOpen && open === 2) g.set(x, y - 2, 'w');
  });
  // A little weed caught on the shell.
  g.line(cx + 12, cy + 2, cx + 13, cy + 5, 'v');
  g.set(cx - 12, cy + 3, 'v');
  g.outline('k');
  // The eyes on their stalks, looking two ways at once.
  if (flat < 0.5) {
    for (const [ex, side] of [[cx - 4, -1], [cx + 4, 1]]) {
      const ey = cy - 12;
      g.disc(ex, ey, 1.6, 1.6, 'e');
      if (eyes === 'x') { g.set(ex, ey, 'k'); g.set(ex - 1, ey - 1, 'k'); g.set(ex + 1, ey + 1, 'k'); g.set(ex - 1, ey + 1, 'k'); g.set(ex + 1, ey - 1, 'k'); }
      else if (eyes === 'glad') { g.set(ex - 1, ey, 'k'); g.set(ex, ey - 1, 'k'); g.set(ex + 1, ey, 'k'); }
      else if (eyes === 'in') g.set(ex - side, ey, 'k');
      else g.set(ex + side, ey - (side < 0 ? 1 : 0), 'k');
    }
  }
  // Shine and drips.
  g.set(cx - 6, cy - 6, 'W');
  g.set(cx - 5, cy - 6, 'W');
  for (let i = 0; i < drip; i++) g.rect(cx - 6 + i * 9, cy + Math.round(ry) + 2 + i, 1, 2, 'a');
  return g.rows();
}

const CRAB_FLASH = { s: 'S', d: 's', w: 'W', g: 'w' };

export const BARNACLE_CRAB_SPRITE = drawCrab({});

export const BARNACLE_CRAB_ANIM = {
  chips: ['#4d6a84', '#e6ecec', '#8fc6d8'],
  idle: clip(5, [0, 1, 2, 3], (i) => drawCrab({ dx: [0, -1, 0, 1][i], step: i % 2, open: i % 2 ? 1 : 0, drip: [0, 1, 2, 1][i] })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawCrab({ claw: i === 0 ? 'down' : 'up', open: 2, dy: i ? -1 : 0, step: i % 2 })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawCrab({ open: 0, claw: 'snap', eyes: 'x' }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, CRAB_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(drawCrab({ open: 0, claw: 'snap', eyes: 'x', flat: Math.min(1, i * 0.25) }), i > 2 ? (i - 2) * 0.25 : 0, 49)),
  spared: clip(5, [0, 1, 2, 3], (i) => drawCrab({ small: i % 2 ? 'wave' : 'down', eyes: 'glad', open: 1, drip: 1 })),
};

// ---------------------------------------------------------------------------
// THE WALL HAZARDS: the same three, small, for a swing-ring climb's face (climbFace.js). Each is drawn centred on
// the hazard's point. Two frames each (a wingbeat, a scuttle, a sway).

// A gull bandit flying, side on, facing left: 17x12, mask and all. Frames: wings up, wings down.
export const MOAT_WALL_GULL_PALETTE = GULL_BANDIT_PALETTE;
function wallGull(up) {
  const g = new Pix(17, 12);
  g.disc(9, 6, 4.5, 2.5, 'w');
  g.disc(10, 7, 3.5, 1.2, 'c', ['w']);
  g.line(13, 5, 15, 4, 'g', 2);
  g.set(16, 4, 'n');
  g.disc(4, 5, 2.5, 2.2, 'w');
  g.line(0, 5, 1, 5, 'y');
  g.set(0, 6, 'y');
  if (up) {
    g.line(8, 5, 11, 0, 'g', 2);
    g.set(12, 0, 'n');
    g.line(9, 5, 7, 1, 'G');
  } else {
    g.line(8, 7, 12, 10, 'g', 2);
    g.set(13, 11, 'n');
  }
  g.set(9, 9, 'p');
  g.set(8, 9, 's');
  g.outline('k');
  g.line(2, 4, 6, 4, 'm');
  g.set(3, 4, 'Y');
  return g.rows();
}
export const MOAT_WALL_GULL_SPRITES = { up: wallGull(true), down: wallGull(false) };

// A barnacle crab on the stones, from above-front: 17x11. Frames: legs one way, then the other.
export const MOAT_WALL_CRAB_PALETTE = BARNACLE_CRAB_PALETTE;
function wallCrab(step) {
  const g = new Pix(17, 11);
  for (let i = 0; i < 3; i++) {
    const l = (i + step) % 2;
    g.line(5 - i, 6, 3 - i, 9 - l, 'd');
    g.line(11 + i, 6, 13 + i, 9 - (1 - l), 'd');
  }
  g.line(6, 4, 6, 2, 'd');
  g.line(10, 4, 10, 2, 'd');
  g.disc(8, 6, 5.5, 3, 's');
  g.disc(8, 7.5, 5, 1.2, 'd', ['s']);
  g.disc(2, 3, 2.2, 2, 's');
  g.set(1, 2, '.');
  g.disc(14.5, 4, 1.4, 1.3, 's');
  for (const [bx, by] of [[6, 5], [9, 4], [11, 6]]) {
    g.set(bx, by, 'w');
    g.set(bx + 1, by, 'g');
  }
  g.outline('k');
  g.set(6, 1, 'e');
  g.set(10, 1, 'e');
  g.set(5, 1, 'k');
  g.set(11, 1, 'k');
  return g.rows();
}
export const MOAT_WALL_CRAB_SPRITES = { a: wallCrab(0), b: wallCrab(1) };

// A net ghost clinging: a hooded tangle of net, 16x17, glass-float eyes, a cork, weed below. Frames: a sway.
export const MOAT_WALL_NET_GHOST_PALETTE = NET_GHOST_PALETTE;
function wallNetGhost(sway) {
  const g = new Pix(16, 17);
  for (let y = 1; y <= 14; y++) {
    const u = (y - 1) / 13;
    const half = u < 0.35 ? Math.sqrt(Math.max(0, 1 - ((u - 0.35) / 0.35) ** 2)) * 5.5 : 5.5 + (u - 0.35) * 3;
    const mid = 8 - 1.2 * (1 - u) + sway * u * u;
    for (let x = Math.round(mid - half); x <= Math.round(mid + half); x++) {
      if (y === 14 && (x + sway) % 3 === 0) continue;
      g.set(x, y, (x + y) % 3 === 0 || (((x - y) % 3) + 3) % 3 === 0 ? 'n' : 'h');
    }
  }
  g.outline('k');
  g.disc(7, 5, 3.5, 2.5, 'd');
  g.set(6, 5, 'G');
  g.set(9, 5, 'G');
  g.set(8, 10, 'c');
  g.set(8, 15, 'v');
  g.set(6 + sway, 16, 'v');
  g.set(11, 15, 'v');
  return g.rows();
}
export const MOAT_WALL_NET_GHOST_SPRITES = { a: wallNetGhost(0), b: wallNetGhost(1) };
