import { Pix, flash, crumble } from './ch5Kit.js';
import { loop, ease, held, rise, swing, out, inOut, lerp } from './animKit.js';

// (draft) The BELL MOTH, 52x42, seen from the front: a big moth from
// Cinderford's bell tower, its wings shaped like bells, the crowns at its
// body and the mouths flaring out, old bronze under a dusting of soot. Under
// the mouth of each forewing hangs a little bead, like a clapper. It has
// lived in the belfry since the bells stopped, and it rings without a sound.
// Idle, it hovers, wings beating slow and wide, soot sifting off; before an
// attack it draws its wings right up and swings them down hard, a silent
// chime; hit, it tumbles and soot puffs off; beaten, its wings fold and it
// sinks; spared, it settles, wings half open, and its clappers sway.
// Drawn in code (see ch5Kit.js), timed with animKit.js.
export const BELL_MOTH_PALETTE = {
  k: '#0d0b0c',
  z: '#6e5432',
  Z: '#a07c48',
  q: '#c9a468',
  c: '#2c2826',
  C: '#4a4440',
  s: '#7a746c',
  S: '#a9a49c',
  f: '#8c8478',
  F: '#c8c0b0',
  e: '#1a1416',
  y: '#f4ecd8',
  r: '#5a3e24',
};

const W = 52;
const H = 42;
const CX = 26;

// A bell, crown at (0, 0), mouth along +u: [u, v] down one side; mirrored.
const BELL = [[0, 2.4], [1, 4], [3, 4.8], [6.5, 5.2], [9.5, 6.4], [11.5, 8], [12.6, 8.8], [13.2, 7.6]];
const HIND = BELL.map(([u, v]) => [u * 0.62, v * 0.6]);

// Paints one wing: a bell at the shoulder (sx, sy), its axis at angle `a`.
// `side` is -1 (left) or 1 (right). Returns where its clapper hangs.
function wing(g, sx, sy, a, side, shape, { soot = true, scale = 1 } = {}) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const to = (u, v) => [sx + side * (u * ca - v * sa) * scale, sy + (u * sa + v * ca) * scale];
  const outline = [...shape.map(([u, v]) => to(u, v)), ...[...shape].reverse().map(([u, v]) => to(u, -v))];
  g.poly(outline, 'z');
  // The lit band down the middle and the brighter lip at the mouth.
  const len = shape[shape.length - 2][0];
  for (let u = 1; u < len; u += 0.5) {
    const [x, y] = to(u, -1);
    g.put(x, y, 'Z', 'z');
    const [x2, y2] = to(u, -2);
    if (u > 6) g.put(x2, y2, 'Z', 'z');
  }
  for (let v = -shape[shape.length - 2][1] + 1; v < shape[shape.length - 2][1]; v += 0.5) {
    const [x, y] = to(len - 0.4, v);
    g.put(x, y, 'q', ['z', 'Z']);
  }
  // A dark ring round the waist, like a bell's moulding.
  for (let v = -3; v <= 3; v += 0.5) {
    const [x, y] = to(len * 0.5, v);
    g.put(x, y, 'r', ['z', 'Z']);
  }
  // Soot, lying on the upper side of the wing.
  if (soot) {
    for (const [u, v] of [[4, 2], [8, 3], [11, 5], [6, -2], [12, -4], [10, 1]]) {
      const [x, y] = to(u * (len / 15), v * 0.8);
      g.put(x, y, 'C', ['z', 'Z']);
    }
  }
  return to(len + 1.6, 0);
}

// pose:
//   flap   0..1 wingbeat: 0 up, 1 down
//   lift   px bob up
//   eye    'on' | 'x' | 'shut' | 'soft'
//   fold   0..1 wings folded together over its back (dying, resting)
//   tumble px knocked sideways (hurt)
//   sway   the clappers swinging (-1..1)
//   sink   px sunk down (beaten)
function drawMoth(pose = {}) {
  const { flap = 0.5, lift = 0, eye = 'on', fold = 0, tumble = 0, sway = 0, sink = 0 } = pose;
  const g = new Pix(W, H);
  const cx = CX + tumble;
  const cy = 14 - lift + sink;
  // Wing angles: up (−) to down (+), folded toward straight up.
  const fa = lerp(lerp(-0.15, 0.85, flap), -1.3, fold);
  const ha = lerp(lerp(1.15, 1.4, flap), 0.3, fold);
  const claps = [];
  for (const side of [-1, 1]) {
    wing(g, cx + side * 2, cy + 7, ha, side, HIND, { soot: false });
    claps.push(wing(g, cx + side * 3, cy, fa, side, BELL, { scale: 1.12 }));
  }
  // The body: furry thorax, a banded abdomen, the head.
  g.ellipse(cx, cy + 13, 2.6, 6, 'C');
  for (let y = cy + 9; y <= cy + 18; y += 3) g.rect(cx - 2, y, 5, 1, 'c');
  g.ellipse(cx, cy + 4, 4, 4.6, 'f');
  g.ellipse(cx, cy + 3, 3, 3.2, 'F');
  g.ellipse(cx, cy - 3, 3.4, 3, 'C');
  // Feathery antennae, curling out.
  for (const side of [-1, 1]) {
    let px = cx + side;
    let py = cy - 5;
    for (let i = 0; i < 7; i++) {
      const nx = px + side * (0.6 + i * 0.12);
      const ny = py - 1 + i * 0.1;
      g.set(nx, ny, 's');
      if (i > 1 && i % 2 === 0) { g.set(nx, ny - 1, 'S'); g.set(nx - side, ny - 1, 'S'); }
      px = nx;
      py = ny;
    }
  }
  g.outline('k');
  // The clappers: a bead on a thread under each forewing's mouth.
  for (const [x, y] of claps) {
    const bx = x + sway * 1.5;
    g.set(x, y, 'r');
    g.set(bx, y + 1, 'r');
    g.ellipse(bx, y + 2.5, 1, 1, 'q');
    g.set(bx, y + 2, 'y');
  }
  // Its eyes: big, round and dark, with a glint.
  for (const side of [-1, 1]) {
    const ex = cx + side * 2;
    const ey = cy - 3;
    if (eye === 'on') { g.set(ex, ey, 'e'); g.set(ex, ey + 1, 'e'); g.set(ex + side, ey, 'e'); g.set(ex + side, ey + 1, 'e'); g.set(ex, ey, 'y'); }
    else if (eye === 'soft') { g.set(ex, ey + 1, 'e'); g.set(ex + side, ey + 1, 'e'); }
    else if (eye === 'shut') { g.set(ex, ey + 1, 'c'); g.set(ex + side, ey + 1, 'c'); }
    else { g.set(ex, ey, 'y'); g.set(ex + side, ey + 1, 'y'); g.set(ex + side, ey, 'y'); g.set(ex, ey + 1, 'y'); }
  }
  // Soot on its fur.
  for (const [ax, ay] of [[-1, 2], [2, 5], [0, 7]]) g.put(cx + ax, cy + ay, 'S', ['f', 'F']);
  return g.rows();
}

export const BELL_MOTH_SPRITE = drawMoth({});

// (draft) How it moves. Idle (10 a second, 1.6 s): a slow, wide wingbeat, the
// body bobbing up on each downstroke, the clappers swinging behind the beat.
// Windup (about 0.9 s): the wings lift right up and hold, then swing down
// hard together, a silent chime, the clappers flung out. Hit: knocked aside,
// wings up, soot shaken off. Beaten: the wings fold up over its back and it
// sinks, crumbling to soot from the wingtips. Spared: it settles, wings half
// open, the clappers swaying gently.
const beat = (t) => (1 - Math.cos(Math.PI * 2 * t)) / 2;
export const BELL_MOTH_ANIM = {
  chips: ['#a07c48', '#4a4440', '#c9a468', '#a9a49c'],
  idle: loop(16, (t) => drawMoth({
    flap: beat(t),
    lift: Math.round(beat(t - 0.15) * 2),
    sway: swing(t, 1, -1.2),
  }), 10),
  windup: {
    fps: 14,
    frames: [
      ...ease(4, (k) => drawMoth({ flap: lerp(0.5, 0, k), lift: Math.round(k * 2), sway: -k }), out),
      ...held(drawMoth({ flap: 0, lift: 2, sway: -1, eye: 'on' }), 3),
      ...ease(3, (k) => drawMoth({ flap: k, lift: Math.round(2 - k * 3), sway: lerp(-1, 1, k) }), inOut),
      drawMoth({ flap: 1, lift: -1, sway: 1 }),
      ...ease(3, (k) => drawMoth({ flap: lerp(1, 0.5, k), lift: Math.round(-1 + k), sway: lerp(1, 0, k) })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      flash(drawMoth({ tumble: 3, flap: 0, eye: 'x' }), 'y'),
      drawMoth({ tumble: 3, flap: 0, eye: 'x', sway: 1 }),
      drawMoth({ tumble: 2, flap: 0.3, eye: 'x', sway: -1 }),
      drawMoth({ tumble: 1, flap: 0.6, eye: 'shut', sway: 0.5 }),
      drawMoth({ tumble: 0, flap: 0.5, eye: 'on' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawMoth({ flap: lerp(0.5, 0, k), eye: 'x', tumble: Math.round(k * 2) }), out),
      ...ease(6, (k) => drawMoth({ fold: k, sink: Math.round(k * 8), eye: 'shut', tumble: 2 }), inOut),
      ...ease(6, (k) => crumble(drawMoth({ fold: 1, sink: 8, eye: 'shut', tumble: 2 }), k * 0.95)),
    ],
  },
  spared: {
    fps: 6,
    frames: [
      ...ease(3, (k) => drawMoth({ flap: lerp(0.5, 0.15, k), fold: k * 0.35, sink: Math.round(k * 4), eye: 'soft' })),
      ...loop(12, (t) => drawMoth({ flap: 0.15 + 0.08 * beat(t), fold: 0.35, sink: 4, eye: 'soft', sway: swing(t, 1) })).frames,
    ],
  },
};
