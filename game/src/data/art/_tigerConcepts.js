import { Canvas, hash } from './ch7BossKit.js';

// (draft, 11 Dec 2026) Four looks for the Screen Tiger to choose between. NOT used by the game: concept stills
// only, drawn by tools/_tigerConcepts.html. Battle size 110x70, facing left; each also shrunk to overworld size.
// All four share one lean, too-long body (painted by someone who never saw a tiger: heavy brows, eyes set too
// close, a cat's skull on a body much too long, huge clawed paws) and each has its own outline hook:
//   A  SUMI-E BRUSH     black ink on paper; its back half was never finished: it trails off into dry brush
//                       and the painter's bare sketch lines, and the brush is still caught in its tail.
//   B  TORN PAPER       a flat cut-out puppet of torn gold and ink paper; the screen's six panel folds hinge
//                       through its body; split pins at the joints; the red seal stamped across its face.
//   C  GOLD-LEAF SCREEN the classic folding-screen tiger: gold leaf, bold ink, ochre wash; an over-long,
//                       half-dragon snake of a neck; gold leaf peeling off its back like armour; cloud wisps.
//   D  LIVING INK       a dripping wet-ink shadow whose stripes are lines of calligraphy (paper showing
//                       through); its back half is still flat in its gold screen panel, the front tearing out.

const W = 110;
const H = 70;
const G = 64; // the ground

// The head, facing left, centred at (x, y). c = colour keys; eyeR the eye size.
function head(g, x, y, c, { eyeR = 1.5, grin = 0, round = false } = {}) {
  g.poly([[x + 1, y - 6], [x + 3, y - 16], [x + 7, y - 7]], c.B);
  g.poly([[x + 6, y - 6], [x + 11, y - 15], [x + 12, y - 4]], c.S);
  g.line(x + 3, y - 13, x + 4, y - 8, c.T);
  g.poly([[x - 14, y + 1], [x - 11, y - 4], [x - 4, y - 8], [x + 6, y - 8], [x + 11, y - 3], [x + 11, y + 4], [x + 5, y + 9], [x - 6, y + 9], [x - 14, y + 5]], c.B);
  g.poly([[x - 13, y + 3], [x - 3, y + 3], [x + 2, y + 9], [x - 10, y + 9]], c.L);
  g.poly([[x + 6, y], [x + 16, y - 2], [x + 11, y + 3], [x + 17, y + 6], [x + 10, y + 7], [x + 13, y + 12], [x + 3, y + 8]], c.L);
  g.line(x + 1, y - 8, x + 2, y - 4, c.T, 1.8);
  g.line(x + 5, y - 8, x + 5.5, y - 5, c.T, 1.5);
  g.line(x + 11, y - 2, x + 6, y + 1, c.T, 2);
  g.line(x + 10, y + 3, x + 6, y + 4, c.T, 1.4);
  // eyes: round and wide (round) or slanted slits, set too close; pinprick pupils
  [x - 8, x - 2.5].forEach((ex, n) => {
    if (round) { g.ell(ex, y - 2.5, eyeR, eyeR * 0.8, c.E); g.dot(ex - 0.6, y - 2.4, c.P); return; }
    const s = n === 0 ? 1 : -1;
    g.line(ex - 1.9, y - 2.6 - 0.8 * s, ex + 1.9, y - 2.6 + 0.8 * s, c.E, 1.7);
    g.dot(ex - 0.4 * s, y - 2.5, c.P);
  });
  // heavy brows, scowling down toward the middle
  g.line(x - 11, y - 6.5, x - 6.5, y - 4.4, c.O, 2.4);
  g.line(x - 4.5, y - 4.6, x + 1, y - 7, c.O, 2.4);
  g.poly([[x - 15, y - 1], [x - 11.5, y - 1], [x - 13, y + 1.6]], c.N);
  // the snarl: a dark wedge back to a turned-up corner, pointed fangs top and bottom
  g.poly([[x - 14.5, y + 3.2], [x - 1 + grin, y + 4], [x + 2 + grin, y + 1], [x + 0 + grin, y + 6.5], [x - 12, y + 7]], c.M);
  for (const fx of [x - 12.5, x - 8, x - 4]) g.poly([[fx - 1.1, y + 3], [fx + 1.1, y + 3], [fx, y + 6.4]], c.F);
  for (const fx of [x - 10.5, x - 6]) g.poly([[fx - 1, y + 7.2], [fx + 1, y + 7.2], [fx, y + 4.8]], c.F);
  g.line(x - 12, y + 2, x - 18, y + 0.5, c.T);
  g.line(x - 12, y + 3, x - 18, y + 4.5, c.T);
}

function paw(g, px, c, col, claws) {
  g.ell(px, G - 2.6, 6, 2.8, col);
  if (!claws) return;
  for (let i = 0; i < 3; i++) g.curve([[px - 5, G - 4 + i * 1.4], [px - 8, G - 4 + i * 1.6], [px - 9, G - 1.5 + i * 1.2]], c.F, 1);
}

// The shared body. o.neck: control points from the chest to the head; o.hx, o.hy: the head.
function tiger(g, c, o = {}) {
  const { hx = 18, hy = 30, neck = null, neckW = 12, len = 0, stripes = true, hind = true, tail = true, eyeR, grin, round } = o;
  if (tail) g.curve([[90 + len, 34], [101 + len, 28], [106, 15], [97, 7]], c.B, (q) => 4.5 - q * 2.6, 24);
  // far legs
  g.line(41, 40, 39, G - 3, c.S, 4.6); paw(g, 37, c, c.S, false);
  if (hind) { g.line(84 + len, 42, 88 + len, G - 3, c.S, 4.6); paw(g, 86 + len, c, c.S, false); }
  // the body: much too long
  g.ell(62 + len / 2, 38, 30 + len / 2, 9.5, c.B);
  g.ell(37, 38, 10, 11, c.B);
  g.ellPart(62 + len / 2, 38, 30 + len / 2, 9.5, 0, 1, 4, c.L, [c.B]);
  g.ellPart(37, 38, 10, 11, -0.3, 1, 5, c.L, [c.B]);
  if (stripes) {
    [[30, 1], [37, 0.8], [44, 1.1], [51, 0.8], [58, 1.1], [65, 0.9], [72, 1.1], [79, 0.8], [86, 1]].forEach(([sx, k], n) => {
      if (sx > 85 + len) return;
      g.curve([[sx + len * (sx - 30) / 60, 29 + (n % 2)], [sx + 2 + len * (sx - 30) / 60, 34 * k + 6 * (1 - k) + 1], [sx + 5 + len * (sx - 30) / 60, 29 + 13 * k]], c.T, (q) => Math.max(0.8, 4 * (1 - q * 0.8)), 14, [c.B, c.S, c.L]);
    });
  }
  // near legs: big lean limbs, huge clawed paws
  g.line(34, 40, 30, G - 3, c.B, 5.4); paw(g, 28, c, c.B, true);
  if (hind) {
    g.poly([[72 + len, 33], [88 + len, 32], [86 + len, 48], [76 + len, 48]], c.B);
    g.line(82 + len, 46, 79 + len, G - 3, c.B, 5);
    paw(g, 77 + len, c, c.B, true);
    g.line(80 + len, 35, 83 + len, 43, c.T, 2, [c.B]);
  }
  const np = neck ?? [[38, 36], [30, 33], [hx + 6, hy + 2]];
  g.curve(np, c.B, (q) => neckW - q * neckW * 0.25, 20);
  if (neck) for (let q = 0.2; q < 0.9; q += 0.22) {
    const p = np; const u = 1 - q;
    const x = u * u * p[0][0] + 2 * u * q * p[1][0] + q * q * p[2][0];
    const y = u * u * p[0][1] + 2 * u * q * p[1][1] + q * q * p[2][1];
    g.line(x - 3, y - 4, x + 1, y + 1, c.T, 2, [c.B]);
  }
  head(g, hx, hy, c, { eyeR, grin, round });
}

// ---------- A: sumi-e brush, the back half never finished ----------
export const PAL_A = {
  k: '#0f0d0c', i: '#2d2925', w: '#b4ada0', W: '#7d776e', p: '#ebe2c9', P: '#d2c6a6',
  a: '#f0bc2c', r: '#b8281e', s: '#8e887e', b: '#8a5a2c', B: '#5c3a1c', x: '#4a4540',
};
function conceptA() {
  const g = new Canvas(W, H);
  const c = { B: 'w', S: 'W', L: 'p', T: 'k', O: 'k', E: 'a', P: 'k', F: 'p', M: 'k', N: 'k' };
  tiger(g, c, { hind: false, tail: false });
  // a black wet line where the brush ran along its back and chest
  g.curve([[22, 21], [38, 24], [52, 27], [66, 27]], 'k', (q) => 2.6 - q * 1.6, 20);
  g.curve([[29, 44], [33, 47], [45, 48], [62, 48]], 'i', (q) => 2 - q, 16);
  // the brush ran dry: from x 62 on the wash breaks into streaks and stops
  for (let y = 0; y < H; y++) for (let x = 58; x < W; x++) {
    const v = g.g[y][x]; if (v === '.') continue;
    const fade = (x - 58) / 22;
    const streak = hash(0, y, 11) * 0.8 + hash(x >> 2, y, 12) * 0.3;
    if (streak < fade) g.g[y][x] = '.'; else if (fade > 0.4 && v !== 'k') g.g[y][x] = 'x';
  }
  // the rest is only the painter's sketch lines: the haunch, a hind leg, the paw, the tail
  const sk = 's';
  g.curve([[62, 29], [78, 26], [90, 31], [89, 44]], sk, 1, 30);
  g.curve([[89, 44], [88, 52], [85, 60], [86, 61]], sk, 1, 20);
  g.curve([[70, 47], [77, 50], [78, 58], [76, 61]], sk, 1, 20);
  g.ring(81, G - 2.5, 6, 2.6, sk);
  g.curve([[62, 47], [70, 48], [74, 47]], sk, 1, 10);
  g.curve([[89, 33], [99, 30], [104, 20], [99, 11]], sk, 1, 24);
  g.curve([[90, 36], [101, 33], [107, 21], [101, 9]], sk, 1, 24);
  for (const [x0, y0] of [[95, 29], [101, 24], [103, 16]]) g.line(x0, y0, x0 + 2, y0 + 2, sk);
  // the brush itself, still caught in the curl of the tail
  g.line(93, 3, 104, 12, 'b', 2); g.line(93, 3, 104, 12, 'B', 1); g.line(103, 11, 106, 14, 'p', 2.2); g.line(104, 12, 107.5, 15.5, 'k', 2.8);
  // ink outline, broken where the brush skipped
  g.outline('k', 's');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g.g[y][x] === 'k' && x > 50 && hash(x, y, 5) < 0.3) g.g[y][x] = 'i';
  // splashes flicked off the brush, the red seal on its flank, gold eyes kept
  for (let n = 0; n < 9; n++) g.dot(60 + hash(n, 1, 9) * 40, 50 + hash(n, 2, 9) * 14, hash(n, 3, 9) < 0.5 ? 'k' : 'W');
  g.rect(48, 40, 4, 4, 'r'); g.dot(49, 41, 'p'); g.dot(50, 42, 'p');
  return g.rows();
}

// ---------- B: torn paper puppet, folding through six panels, seal on its face ----------
export const PAL_B = {
  k: '#15100b', g: '#d4a23e', G: '#9e7426', h: '#f2cf72', H: '#7a571c', p: '#f2e8cc', P: '#c8b892',
  a: '#ffe14a', r: '#c22a1c', m: '#4a1410', f: '#5a4020', n: '#24140c', s: '#b8b0a0',
};
function conceptB() {
  const g = new Canvas(W, H);
  const c = { B: 'g', S: 'G', L: 'p', T: 'k', O: 'k', E: 'a', P: 'k', F: 'p', M: 'm', N: 'n' };
  tiger(g, c, { grin: 3, eyeR: 1.7 });
  // ink stripes as torn flat pieces stuck on (jagged, not brushed)
  for (let n = 0; n < 7; n++) {
    const sx = 30 + n * 8.5;
    g.poly([[sx, 28], [sx + 3, 28.5], [sx + 4.5, 34 + hash(n, 1, 2) * 2], [sx + 6.5, 41], [sx + 4, 39], [sx + 2, 34]], 'k', ['g', 'p', 'G']);
  }
  // torn edges: a ragged rim of bare paper fibre, then the ink line
  const rim = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (g.g[y][x] !== '.') continue;
    const near = [g.g[y][x - 1], g.g[y][x + 1], g.g[y - 1][x], g.g[y + 1][x]].some((v) => v !== '.');
    if (near && hash(x, y, 4) < 0.75) rim.push([x, y]);
  }
  for (const [x, y] of rim) g.g[y][x] = 'p';
  g.outline('k');
  // the six panel folds: every panel a slightly different light, a crease at each hinge
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const panel = Math.floor(x / 18.4);
    const v = g.g[y][x];
    if (v === '.') continue;
    if (panel % 2 === 1) g.g[y][x] = { g: 'G', G: 'H', p: 'P' }[v] ?? v;
    else if (v === 'g' && (x % 18.4) < 2) g.g[y][x] = 'h';
    if (Math.abs((x % 18.4) - 18.4) < 0.8 || x % 18.4 < 0.6) if (v !== '.') g.g[y][x] = 'f';
  }
  // a torn corner curling up off its back
  g.poly([[60, 27], [66, 25], [63, 30]], 'P'); g.line(60, 27, 66, 25, 'k');
  // split pins at the joints, like a shadow puppet
  for (const [x, y] of [[36, 40], [80, 38], [26, 34], [91, 34]]) { g.ell(x, y, 1.2, 1.2, 'h'); g.dot(x, y, 'H'); }
  // puppet rods running down out of the picture
  g.line(36, 41, 40, 69, 's'); g.line(80, 39, 84, 69, 's');
  // the painter's red seal, stamped right across its face
  g.rect(14, 23, 7, 7, 'r'); g.rect(15.5, 24.5, 4, 4, 'p', ['r']); g.line(16, 26, 18.5, 26, 'r'); g.line(17, 25, 17, 28, 'r');
  // eyes on top of the seal: the gold must still glare out
  g.line(13.6, 28.3, 17.4, 26.7, 'a', 1.7); g.dot(15.9, 27.5, 'k');
  return g.rows();
}

// ---------- C: gold-leaf screen, half-dragon neck, leaf peeling like armour ----------
export const PAL_C = {
  k: '#120c06', g: '#e2b544', G: '#b08024', o: '#c47a2c', O: '#8a4a1c', h: '#fff1a0', p: '#f4e6c0',
  a: '#ffd23a', e: '#fffbe8', m: '#5a1008', n: '#2a1408', c: '#f2e4b8', C: '#c8b27a', d: '#6a3e18', r: '#c0281c',
};
function conceptC() {
  const g = new Canvas(W, H);
  const c = { B: 'g', S: 'o', L: 'p', T: 'k', O: 'k', E: 'e', P: 'k', F: 'p', M: 'm', N: 'n' };
  // long snake of a neck, rearing up and swinging back down: half a dragon
  tiger(g, c, { hx: 15, hy: 15, neck: [[38, 38], [50, 2], [22, 17]], neckW: 8, eyeR: 2, grin: 2, round: true });
  // fierce wide eyes: gold rings round small pupils
  for (const ex of [7, 12.5]) { g.ring(ex, 12.5, 2, 1.6, 'a'); g.dot(ex, 12.5, 'k'); }
  // ochre wash underneath, a bright edge of leaf on top
  g.edge('g', 'o', 0, 1, 'gok', 2);
  g.edge('g', 'h', 0, -1);
  // gold leaf peeling off its back like plates of armour, dark ground showing where they lifted
  for (let n = 0; n < 6; n++) {
    const x = 44 + n * 8; const y = 28 + (n % 2);
    g.rect(x, y, 4, 3, 'd', ['g', 'o', 'h', 'k']);
    g.poly([[x - 1, y - 1], [x + 4, y - 3 - (n % 2)], [x + 5, y], [x, y + 1]], 'h');
    g.line(x - 1, y - 1, x + 4, y - 3 - (n % 2), 'G');
  }
  g.outline('k');
  // stylised clouds curling round its legs, each a spiral with a tail
  const cloud = (cx, cy, s) => {
    g.ell(cx, cy, 4 * s, 2.2 * s, 'c'); g.ell(cx + 4 * s, cy + 0.5, 3 * s, 1.8 * s, 'c'); g.ell(cx - 4 * s, cy + 0.8, 2.6 * s, 1.5 * s, 'c');
    g.arc(cx, cy, 2 * s, 1.1 * s, 0, 5.5, 'C'); g.arc(cx + 4 * s, cy + 0.5, 1.4 * s, 0.9 * s, 3, 8, 'C');
    g.curve([[cx + 6 * s, cy + 1.5], [cx + 11 * s, cy + 2], [cx + 14 * s, cy - 1]], 'c', 1.4, 10);
  };
  cloud(22, 62, 1.1); cloud(60, 63, 1); cloud(93, 60, 0.9); cloud(90, 5, 0.7);
  // a few flakes of leaf drifting off
  for (const [x, y] of [[54, 21], [62, 18], [70, 22], [48, 16]]) { g.rect(x, y, 2, 2, 'h'); g.dot(x + 1, y + 1, 'G'); }
  g.rect(70, 41, 3, 3, 'r');
  return g.rows();
}

// ---------- D: living ink, calligraphy stripes, back half still in its panel ----------
export const PAL_D = {
  k: '#07060a', i: '#1c1820', j: '#34303a', p: '#e8dcbc', a: '#ffc83a', A: '#fff0a0', e: '#f8e6b0',
  g: '#c89a3c', G: '#8a6420', q: '#dcc488', Q: '#b89a5c', s: '#5a7a3a', S: '#3e5a28', t: '#a8b8a8',
};
function conceptD() {
  const g = new Canvas(W, H);
  // the panel it's coming out of: gold frame, paper inside, painted bamboo and a cloud
  g.rect(70, 2, 38, 64, 'G'); g.rect(72, 4, 34, 60, 'q');
  for (let y = 4; y < 64; y++) for (let x = 72; x < 106; x++) if (hash(x >> 1, y >> 1, 3) < 0.12) g.put(x, y, 'Q');
  g.line(100, 64, 99, 5, 's', 2.2); for (const y of [16, 30, 46]) g.line(98, y, 101, y, 'S');
  g.curve([[100, 22], [92, 17], [88, 19]], 's', 1.6, 8); g.curve([[99, 38], [106, 33], [107, 35]], 's', 1.4, 8);
  g.ell(82, 10, 6, 2, 't'); g.ell(87, 11, 4, 1.5, 't');
  const back = g.rows();
  // the tiger, all ink
  const t = new Canvas(W, H);
  const c = { B: 'k', S: 'i', L: 'k', T: 'j', O: 'k', E: 'a', P: 'A', F: 'e', M: 'k', N: 'k' };
  tiger(t, c, { stripes: false, eyeR: 1.7 });
  // calligraphy for stripes: little brush characters showing the paper through the ink
  const glyph = (x, y, n) => {
    t.line(x, y, x + 3, y - 0.5, 'p', 1, ['k', 'i']);
    t.line(x + 1.5, y - 2, x + 1.5, y + 4, 'p', 1, ['k', 'i']);
    if (n % 2) t.line(x - 0.5, y + 2, x + 3.5, y + 2.5, 'p', 1, ['k', 'i']);
    else { t.line(x, y + 1, x - 1, y + 3, 'p', 1, ['k', 'i']); t.line(x + 3, y + 1, x + 4, y + 3, 'p', 1, ['k', 'i']); }
    if (n % 3 === 0) t.dot(x + 3.5, y - 2, 'p', ['k', 'i']);
  };
  [[28, 33], [35, 31], [42, 34], [49, 31], [56, 34], [63, 31], [31, 41], [45, 40], [59, 40]].forEach(([x, y], n) => glyph(x, y, n));
  glyph(18, 22, 1); glyph(78, 36, 2);
  // a wet sheen down its back
  t.edge('k', 'i', 0, -1);
  // glowing eyes and teeth
  for (const ex of [10, 15.5]) { t.dot(ex - 1, 27.5, 'A'); }
  // ink running off it: drips off the belly, chin and paws into puddles
  for (const [x, len] of [[21, 5], [44, 7], [52, 4], [58, 9], [67, 5]]) {
    const y0 = x < 30 ? 38 : 47; t.line(x, y0, x, y0 + len, 'k'); t.line(x - 0.5, y0 + len + 1, x + 0.5, y0 + len + 1, 'k');
  }
  for (const [x, y] of [[48, 60], [58, 62], [24, 50], [70, 59]]) t.line(x, y, x, y + 1, 'k');
  t.ell(30, 66, 14, 2, 'k'); t.ell(62, 67, 10, 1.6, 'k'); t.ell(30, 66, 8, 0.8, 'j');
  // compose: inside the panel the tiger is still flat paint on the paper; outside it's tearing free
  const out = new Canvas(W, H);
  out.stamp(back, 0, 0);
  t.rows().forEach((row, y) => [...row].forEach((v, x) => {
    if (v === '.') return;
    const inPanel = x >= 72 && x < 106 && y >= 4 && y < 64;
    out.g[y][x] = inPanel ? (v === 'k' ? 'j' : v === 'i' ? 'j' : v === 'p' ? 'q' : v) : v;
  }));
  // the torn paper where it broke out of the panel: ragged flaps along the panel's left edge
  for (let y = 18; y < 58; y++) {
    const flap = Math.round(hash(0, y >> 1, 8) * 4);
    for (let k = 0; k < flap; k++) if (out.g[y][71 - k] !== '.' || k < 2) out.put(70 - k, y, k === flap - 1 ? 'Q' : 'q');
    out.put(72, y, 'k');
  }
  return out.rows();
}

// Shrink to overworld size: each small pixel takes the commonest colour under it, eyes always win.
export function shrink(rows, w, h, keep = 'aA') {
  const sw = rows[0].length; const sh = rows.length;
  const out = [];
  for (let y = 0; y < h; y++) {
    let line = '';
    for (let x = 0; x < w; x++) {
      const x0 = Math.floor((x * sw) / w); const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * sw) / w));
      const y0 = Math.floor((y * sh) / h); const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * sh) / h));
      const n = {}; let tot = 0; let solid = 0; let eye = null;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        const v = rows[yy][xx]; tot++;
        if (v === '.') continue;
        solid++; n[v] = (n[v] || 0) + 1; if (keep.includes(v)) eye = v;
      }
      if (solid / tot < 0.4) { line += '.'; continue; }
      line += eye ?? Object.entries(n).sort((p, q) => q[1] - p[1])[0][0];
    }
    out.push(line);
  }
  return out;
}

export const CONCEPTS = [
  { id: 'A', name: 'Sumi-e brush: the unfinished back half, brush in its tail', rows: conceptA(), pal: PAL_A },
  { id: 'B', name: 'Torn paper puppet: six panel folds, seal on its face', rows: conceptB(), pal: PAL_B },
  { id: 'C', name: 'Gold-leaf screen: dragon neck, peeling leaf armour, clouds', rows: conceptC(), pal: PAL_C },
  { id: 'D', name: 'Living ink: calligraphy stripes, back half still in its panel', rows: conceptD(), pal: PAL_D },
];
