import { Pix, flash, crumble } from './ch5Kit.js';
import { loop, ease, held, swing, out, inOut, lerp } from './animKit.js';

// (draft, 29 Nov 2026) The GLASSWING, 56x40, seen from above with its wings spread: a slender moth of the
// Glass Hollow whose wings are clear as window glass, only their dark veins and an amber rim showing, so
// what you mostly see is a thin dark body hanging in the air with long feathered feelers. It is shy. Being
// see-through suits it down to the ground, and the one thing it can't stand is the fire catching its wings
// and giving it away (it always does, and the light goes everywhere). Nothing like the Bell Moth's heavy
// bronze bells or the Prismoth's coloured panes: long narrow forewings, little round hindwings, and you see
// the floor through them. Idle, it hovers on quick shallow beats while a glint of firelight slides across
// the glass; before an attack it tilts its wings flat to the fire and they blaze amber, edge to edge; hit,
// it tumbles and its wings flash white; beaten, its wings crack like a dropped pane and it falls; spared,
// it folds its wings up over its back, nearly invisible, and peeps out from behind them.
// The panes are see-through colours (the backdrop shows through). Drawn in code (see ch5Kit.js).
export const GLASSWING_PALETTE = {
  k: '#0e0c0b',
  p: '#bfe8dc38',
  P: '#e8fff456',
  f: '#ffc070a8',
  F: '#fff0c8d0',
  v: '#3a2a1c',
  r: '#a86a2a',
  R: '#e0a050',
  b: '#24201e',
  B: '#4a423c',
  u: '#c8bca8',
  U: '#ece2cc',
  e: '#141010',
  E: '#e0a050',
  w: '#ffffff',
  x: '#5a2e14',
};

const W = 56;
const H = 40;
const CX = 28;

// One wing: an ellipse out from the shoulder (sx, sy) at angle `a` (0 straight out, negative up), `len`
// long and `wid` across, squeezed by `span` (1 open flat, 0 edge on as it beats). `side` -1 left, 1 right.
// `glint` (0..1, or null) is where the firelight lies across it; `blaze` lights the whole pane.
function wing(g, sx, sy, a, len, wid, side, span, { glint = null, blaze = 0, cracked = false, veins = 4 } = {}) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const to = (u, v) => [sx + side * (u * ca - v * sa) * span, sy + (u * sa + v * ca)];
  const rim = [];
  for (let i = 0; i < 28; i++) {
    const th = (i / 28) * Math.PI * 2;
    rim.push(to(len / 2 + Math.cos(th) * (len / 2), Math.sin(th) * (wid / 2)));
  }
  const pane = blaze > 0.6 ? 'f' : 'p';
  g.poly(rim, pane);
  // The firelight lying across the glass: a slanting band of warm shine.
  if (glint !== null || blaze > 0) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (g.get(x, y) !== 'p' && g.get(x, y) !== 'f') continue;
      // (Only this wing's own glass.)
      const lx = (x - sx) / (side * Math.max(span, 0.05));
      const ly = y - sy;
      const wu = lx * ca + ly * sa;
      const wv = -lx * sa + ly * ca;
      if (((wu - len / 2) / (len / 2)) ** 2 + (wv / (wid / 2)) ** 2 > 1.15) continue;
      const u = wu / len;
      const band = glint === null ? 9 : Math.abs(u + (y - sy) / 30 - glint);
      if (blaze > 0 && blaze <= 0.6) { if ((x + y) % 2 === 0) g.set(x, y, 'f'); continue; }
      if (band < 0.06) g.set(x, y, 'F');
      else if (band < 0.15) g.set(x, y, 'f');
      else if (band < 0.22) g.set(x, y, 'P');
    }
  }
  // Its veins out from the shoulder, dark, and the cross vein.
  for (let i = 0; i < veins; i++) {
    const v = ((i + 0.5) / veins - 0.5) * wid * 0.8;
    const [x1, y1] = to(len * 0.9, v * 0.85);
    const [x0, y0] = to(len * 0.12, v * 0.2);
    // (Fine veins: every other pixel, only over the glass, so the panes stay clear.)
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let j = 0; j <= n; j += 2) g.put(x0 + ((x1 - x0) * j) / n, y0 + ((y1 - y0) * j) / n, 'v', ['p', 'P', 'f', 'F']);
  }
  const [cx0, cy0] = to(len * 0.4, -wid * 0.12);
  const [cx1, cy1] = to(len * 0.4, wid * 0.12);
  g.line(cx0, cy0, cx1, cy1, 'v');
  // The rim: dark, with amber on the outer edge where the fire catches it.
  for (let i = 0; i < rim.length; i++) {
    const [ax, ay] = rim[i];
    const [bx, by] = rim[(i + 1) % rim.length];
    const outer = Math.cos((i / rim.length) * Math.PI * 2) > 0.25;
    g.line(ax, ay, bx, by, outer ? (blaze > 0.6 ? 'R' : 'r') : 'v');
  }
  // A white spot near the tip (real glasswings have one).
  const [sx2, sy2] = to(len * 0.78, -wid * 0.12);
  g.set(sx2, sy2, 'U');
  if (cracked) {
    const [a0, b0] = to(len * 0.2, wid * 0.3);
    const [a1, b1] = to(len * 0.55, -wid * 0.1);
    const [a2, b2] = to(len * 0.9, wid * 0.2);
    g.line(a0, b0, a1, b1, 'w');
    g.line(a1, b1, a2, b2, 'w');
    const [a3, b3] = to(len * 0.7, -wid * 0.45);
    g.line(a1, b1, a3, b3, 'w');
  }
}

// pose: beat (0 wings flat out .. 1 swept up), dy (bob), tilt (-1..1 rolled one way), glint (0..1 the
// firelight's band, or null), blaze (0..1 wings lit through), eye ('on' | 'flare' | 'x' | 'shut' | 'peep'),
// cracked, fold (0..1 wings folded up over its back: spared), feel (0..1 the feelers' sweep).
function drawGlasswing(pose) {
  const { beat = 0.2, dy = 0, tilt = 0, glint = null, blaze = 0, eye = 'on', cracked = false, fold = 0, feel = 0.5, drop = 0 } = pose;
  const g = new Pix(W, H);
  const sy = 17 + dy + drop;
  const lift = beat * 0.75 + fold * 0.55;
  const span = lerp(1, 0.55, beat) * lerp(1, 0.25, fold);
  // Hindwings first (behind), small and round, then the long forewings.
  for (const side of [-1, 1]) {
    const tl = 1 + side * tilt * 0.12;
    wing(g, CX + side * 1, sy + 3, 0.7 - lift * 0.6, 13 * tl, 10, side, span, { glint, blaze, cracked: cracked && side === 1, veins: 1 });
  }
  for (const side of [-1, 1]) {
    const tl = 1 + side * tilt * 0.12;
    wing(g, CX + side * 1, sy - 1, -0.3 - lift, 26 * tl, 14, side, span, { glint: glint === null ? null : glint + 0.12, blaze, cracked: cracked && side === -1, veins: 2 });
  }
  // The body: a slim dark abdomen with pale rings, a furry thorax, a small head with big eyes.
  g.ellipse(CX, sy + 9, 1.6, 7, 'b');
  for (let i = 0; i < 4; i++) g.line(CX - 1, sy + 5 + i * 3, CX + 1, sy + 5 + i * 3, 'B');
  g.ellipse(CX, sy, 2.8, 3, 'b');
  g.ellipse(CX - 0.6, sy - 0.8, 1.6, 1.6, 'B');
  g.line(CX - 2, sy - 3, CX + 2, sy - 3, 'u');
  g.ellipse(CX, sy - 5, 2.2, 1.8, 'b');
  // Its feelers: long and feathered, sweeping.
  for (const side of [-1, 1]) {
    const reach = 9;
    const a = -Math.PI / 2 + side * (0.35 + feel * 0.3);
    let x = CX + side * 1;
    let y = sy - 6;
    for (let s = 0; s < reach; s++) {
      const bend = a + side * s * 0.04;
      x += Math.cos(bend);
      y += Math.sin(bend);
      g.set(x, y, 'B');
      if (s > 2 && s % 2 === 0) { g.set(x + side, y, 'v'); g.set(x - side * 0.2, y - 1, 'v'); }
    }
    g.set(x, y, 'u');
  }
  // Eyes: big and dark, with a catch of the fire.
  for (const side of [-1, 1]) {
    const ex = CX + side * 2;
    const ey = sy - 5;
    if (eye === 'x') { g.set(ex, ey, 'w'); continue; }
    if (eye === 'shut') { g.set(ex, ey, 'B'); continue; }
    g.set(ex, ey, 'e');
    g.set(ex + side, ey, 'e');
    if (eye === 'flare') g.set(ex, ey, 'F');
    else if (eye === 'peep') g.set(ex + side, ey, 'E');
    else g.set(ex, ey - 0, side < 0 ? 'E' : 'e');
  }
  g.outline('k');
  return g.rows();
}

export const GLASSWING_SPRITE = drawGlasswing({ beat: 0.15, glint: 0.45 });

// (draft) How it moves. Idle (12 a second, about 1.3 s): quick shallow wingbeats, the body bobbing a pixel,
// its feelers sweeping, and a band of firelight sliding slowly across the clear glass and off the far edge.
// Windup (about 0.9 s): it rolls its wings flat to the fire, the glass going amber edge to edge, holds it
// (eyes flaring), then flicks them up. Hit: it tumbles, wings flashing white. Beaten: a crack runs across a
// wing like a dropped pane, it flutters and falls, the glass breaking up as it goes. Spared: it folds its
// wings up over its back, so you can hardly see it, and peeps out.
const beat = (t) => (1 - Math.cos(Math.PI * 2 * t)) / 2;
export const GLASSWING_ANIM = {
  chips: ['#e0a050', '#bfe8dc', '#4a423c', '#ffffff'],
  idle: loop(16, (t) => drawGlasswing({
    beat: 0.1 + beat(t * 2) * 0.35,
    dy: Math.round(beat(t * 2 - 0.2)),
    glint: lerp(-0.3, 1.3, t),
    feel: 0.5 + 0.4 * swing(t, 1),
  }), 12),
  windup: {
    fps: 14,
    frames: [
      ...ease(4, (k) => drawGlasswing({ beat: lerp(0.3, 0, k), blaze: k * 0.5, glint: lerp(0, 0.8, k), eye: 'on', tilt: k * 0.6 }), out),
      ...held(drawGlasswing({ beat: 0, blaze: 1, eye: 'flare', tilt: 0.6, feel: 1 }), 4),
      ...ease(3, (k) => drawGlasswing({ beat: lerp(0, 0.9, k), blaze: lerp(1, 0.3, k), eye: 'flare', tilt: lerp(0.6, 0, k), dy: -Math.round(k * 2) }), inOut),
      ...ease(2, (k) => drawGlasswing({ beat: lerp(0.9, 0.3, k), dy: -Math.round(2 - k * 2) })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      flash(drawGlasswing({ beat: 0.8, tilt: -1, eye: 'x', dy: 2 }), 'w'),
      drawGlasswing({ beat: 0.8, tilt: -1, eye: 'x', dy: 3 }),
      drawGlasswing({ beat: 0.5, tilt: 0.8, eye: 'x', dy: 2 }),
      drawGlasswing({ beat: 0.3, tilt: -0.4, eye: 'shut', dy: 1 }),
      drawGlasswing({ beat: 0.2, tilt: 0, eye: 'on' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawGlasswing({ beat: lerp(0.2, 0.7, k), tilt: -k, eye: 'x', cracked: k > 0.3 }), out),
      ...held(flash(drawGlasswing({ beat: 0.7, tilt: -1, eye: 'x', cracked: true }), 'w'), 1),
      ...ease(6, (k) => drawGlasswing({ beat: lerp(0.7, 1, k), tilt: swing(k, 1.5), eye: 'x', cracked: true, drop: Math.round(k * 10) }), inOut),
      ...ease(6, (k) => crumble(drawGlasswing({ beat: 1, eye: 'shut', cracked: true, drop: 10 }), k * 0.95)),
    ],
  },
  spared: {
    fps: 6,
    frames: [
      ...ease(4, (k) => drawGlasswing({ beat: 0.2, fold: k, eye: 'on', dy: Math.round(k * 2) })),
      ...loop(12, (t) => drawGlasswing({ fold: 1, dy: 2, eye: t > 0.3 && t < 0.7 ? 'peep' : 'shut', feel: 0.4 + 0.3 * swing(t, 1) })).frames,
    ],
  },
};
