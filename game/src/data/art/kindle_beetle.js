import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, back, lerp } from './animKit.js';

// (draft) The KINDLE BEETLE, 46x30, facing left: a dor beetle of the heath,
// black with a blue sheen under its coat of ash, with fanned orange feelers,
// and its pride and joy beside it: a ball of cinders it has rolled up itself,
// bigger than it is, warm all through, embers winking in it. It rests its
// front feet on the ball the way you'd rest a hand on a gate you built. (Dor
// beetles climb on top of their balls to look at the stars and find their
// way, which is true.) Idle, it pats the ball, the ball turns a little, its
// feelers fan; before an attack it rears up, feelers spread, and the ball
// flares; hit, it is knocked back off the ball; beaten, it tips over on its
// back, legs up, and the ball goes dark; spared, it hugs the ball, pleased.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const KINDLE_BEETLE_PALETTE = {
  k: '#0a0a10',
  c: '#1e1e2a',
  C: '#343648',
  b: '#55628e',
  B: '#8a9ad0',
  g: '#8d8781',
  G: '#b4aea6',
  a: '#3c3637',
  A: '#5e5856',
  o: '#d8701a',
  O: '#ffb04a',
  e: '#ff8c1a',
  E: '#ffd25e',
  r: '#a8401a',
  y: '#fff4c8',
};

const W = 48;
const H = 30;
const GROUND = 28;

// A fixed scatter of embers in the ball, by angle and distance (0..1 of its radius).
const EMBERS = [[0.2, 0.5], [1.3, 0.7], [2.2, 0.35], [3.1, 0.8], [4.0, 0.55], [4.9, 0.25], [5.6, 0.75], [0.8, 0.85], [2.8, 0.15], [3.7, 0.4]];

// pose: rear (0 resting, 1 reared right up), spin (radians the ball has turned),
// ballX (the ball's centre, pixels), glow (0 dark, 1 warm, 2 flaring), fan (0
// feelers folded, 1 fanned wide), pat (0..1 its front feet lifted off the ball),
// eye ('on' | 'flare' | 'x' | 'glad'), dy (bob), back (0..1 knocked back off it),
// hug (its feet round the ball), step (0..1 the middle legs).
function drawBeetle(pose) {
  const {
    rear = 0, spin = 0, ballX = 11, glow = 1, fan = 0.6, pat = 0, eye = 'on', dy = 0, back = 0, hug = false, step = 0,
  } = pose;
  const g = new Pix(W, H);
  // The ball of cinders.
  const R = 8.5;
  const bcx = ballX;
  const bcy = GROUND - R - 0.5;
  g.disc(bcx, bcy, R, R, 'a');
  g.disc(bcx - 2, bcy - 2.5, R * 0.62, R * 0.55, 'A', ['a']);
  g.disc(bcx - 3.5, bcy - 4.5, 2, 1.2, 'G', ['A']);
  // Layers it was rolled up in: arcs going round with it.
  for (let ring = 0; ring < 3; ring++) {
    const a = spin + ring * 2.1;
    const r = R * (0.45 + ring * 0.18);
    for (let s = -0.5; s <= 0.5; s += 0.25) g.set(bcx + Math.cos(a + s) * r, bcy + Math.sin(a + s) * r, 'k');
  }
  for (const [a0, d] of EMBERS) {
    const a = a0 + spin;
    const x = bcx + Math.cos(a) * d * (R - 1);
    const y = bcy + Math.sin(a) * d * (R - 1);
    if (glow <= 0) { g.set(x, y, 'r'); continue; }
    g.set(x, y, glow > 1 ? 'E' : d > 0.6 ? 'e' : 'o');
    if (glow > 1 && d < 0.5) g.set(x + 1, y, 'y');
  }
  // The beetle: body tipped up at the front as it rears.
  const kx = 34 + back * 5;
  const ky = 19 + dy - rear * 1.5;
  const tilt = -0.35 * rear - 0.05;
  const along = (d) => ({ x: kx + Math.cos(Math.PI + tilt) * d, y: ky + Math.sin(Math.PI + tilt) * d });
  // Legs first, under the body.
  const legs = [];
  const mid = Math.round(Math.sin(TAU * step) * 1);
  legs.push([kx + 5, ky + 4, kx + 9, GROUND - 1, kx + 11, GROUND]);
  legs.push([kx + 1, ky + 5, kx + 1 + mid, GROUND - 1, kx + 3 + mid, GROUND]);
  legs.push([kx - 3, ky + 5, kx - 5 - mid, GROUND - 1, kx - 7 - mid, GROUND]);
  const th = along(8);
  // The front legs reach for the ball (or wrap it).
  const reachY = hug ? bcy : bcy - 3 - pat * 4 - rear * 3;
  const reachX = bcx + R - 1 + (hug ? -3 : pat * 2) + back * 4;
  legs.push([th.x, th.y + 2, (th.x + reachX) / 2, Math.min(th.y, reachY) - 1, reachX, reachY]);
  legs.push([th.x + 1, th.y + 3, (th.x + reachX) / 2 + 1, (th.y + reachY) / 2 + 2, reachX + 1, reachY + 4]);
  for (const [x0, y0, x1, y1, x2, y2] of legs) {
    g.line(x0, y0, x1, y1, 'c');
    g.line(x1, y1, x2, y2, 'c');
    g.set(x1, y1 - 1, 'C');
  }
  // Wing cases.
  g.disc(kx, ky, 8.6, 6.6, 'c');
  g.disc(kx - 1, ky - 2, 6.4, 3.6, 'C', ['c']);
  g.line(kx - 5, ky - 3, kx + 5, ky - 4, 'b');
  g.set(kx - 2, ky - 4, 'B');
  g.line(kx - 6, ky, kx + 7, ky - 1, 'k');
  // Ash dust on its back.
  for (const [ax, ay] of [[-3, -5], [2, -5], [5, -3], [-5, -2]]) if (g.get(kx + ax, ky + ay) !== '.') g.set(kx + ax, ky + ay, 'g');
  // The thorax and the head.
  const hd = along(13);
  g.disc(th.x, th.y, 4.6, 4.2, 'c');
  g.disc(th.x - 0.5, th.y - 1.5, 2.8, 1.6, 'C', ['c']);
  g.set(th.x - 1, th.y - 2, 'b');
  g.disc(hd.x, hd.y, 2.8, 2.3, 'c');
  g.set(hd.x - 2.6, hd.y + 1, 'C');
  g.outline('k');
  // Its fanned feelers, orange, up from the head.
  const fanA = -2.2 - rear * 0.3;
  for (let n = 0; n < 3; n++) {
    const a = fanA + (n - 1) * (0.25 + fan * 0.3);
    const x0 = hd.x - 1;
    const y0 = hd.y - 2;
    g.line(x0, y0, x0 + Math.cos(-2.0) * 2, y0 + Math.sin(-2.0) * 2, 'c');
    const bx = x0 + Math.cos(-2.0) * 2;
    const by = y0 + Math.sin(-2.0) * 2;
    g.line(bx, by, bx + Math.cos(a) * 4.2, by + Math.sin(a) * 4.2, n === 1 ? 'O' : 'o');
    g.set(bx + Math.cos(a) * 4.6, by + Math.sin(a) * 4.6, 'O');
  }
  // The eye.
  const ex = hd.x - 1;
  const ey = hd.y - 0.5;
  if (eye === 'on') g.set(ex, ey, 'e');
  else if (eye === 'flare') { g.set(ex, ey, 'E'); g.set(ex - 1, ey, 'e'); }
  else if (eye === 'glad') { g.set(ex - 1, ey, 'e'); g.set(ex, ey - 1, 'e'); g.set(ex + 1, ey, 'e'); }
  else { g.set(ex, ey, 'y'); g.set(ex - 1, ey - 1, 'y'); g.set(ex + 1, ey + 1, 'y'); }
  return g.rows();
}

// The beetle on its back, legs waving (its death), drawn as its own picture.
function drawUpended({ legs = 0, glow = 1, spin = 0, ballX = 9 }) {
  const g = new Pix(W, H);
  const R = 8.5;
  const bcy = GROUND - R - 0.5;
  g.disc(ballX, bcy, R, R, 'a');
  g.disc(ballX - 2, bcy - 2.5, R * 0.62, R * 0.55, 'A', ['a']);
  for (const [a0, d] of EMBERS) {
    const a = a0 + spin;
    g.set(ballX + Math.cos(a) * d * (R - 1), bcy + Math.sin(a) * d * (R - 1), glow > 0 ? 'e' : 'r');
  }
  const kx = 33;
  const ky = 23;
  for (let i = 0; i < 6; i++) {
    const lx = kx - 7 + i * 2.8;
    const wave = Math.round(Math.sin(legs * TAU + i) * 1.5);
    g.line(lx, ky - 3, lx - 1 + wave, ky - 7, 'c');
    g.line(lx - 1 + wave, ky - 7, lx + wave, ky - 9, 'c');
  }
  g.disc(kx, ky, 9, 5, 'c');
  g.disc(kx + 1, ky + 1.5, 6.5, 2.4, 'C', ['c']);
  g.line(kx - 5, ky + 2, kx + 5, ky + 3, 'b');
  g.disc(kx - 11, ky - 0.5, 3.8, 3.2, 'c');
  g.disc(kx - 15, ky, 2.4, 2, 'c');
  g.outline('k');
  return g.rows();
}

const FLASH = { c: 'C', C: 'B', b: 'y', a: 'A', A: 'G' };

export const KINDLE_BEETLE_SPRITE = drawBeetle({});

// (draft) How it moves. Idle (8 a second, 3 s): it pats its ball twice, and
// the ball turns a notch under its feet; its feelers fan open and shut; the
// embers in the ball wink round as it turns; its middle legs shift. Windup
// (about 0.8 s): it rears right up on its back legs, feelers spread wide, and
// the ball flares, embers going white; it holds that, then drops back with a
// shove that rolls the ball an inch. Hit: it's knocked back off the ball, eye
// crossed, and scrambles back to it. Beaten: it tips over on its back with its
// legs going, slower and slower, and the ball goes dark. Spared: it hugs the
// ball, feelers fanned, and the ball glows warm.
export const KINDLE_BEETLE_ANIM = {
  chips: ['#1e1e2a', '#ff8c1a', '#55628e'],
  idle: loop(24, (t, i) => drawBeetle({
    spin: 0.35 * t,
    pat: i % 12 < 3 ? [0.6, 1, 0.5][i % 12] : 0,
    fan: 0.5 + 0.4 * rise(t * 2 % 1),
    dy: i % 12 === 1 ? -1 : 0,
    step: t,
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(4, (k) => drawBeetle({ rear: 0.4 * k, dy: Math.round(k), fan: lerp(0.6, 0.3, k), eye: 'flare', glow: 1 })),
      ...ease(5, (k) => drawBeetle({ rear: lerp(0.4, 1, k), fan: lerp(0.3, 1.2, k), eye: 'flare', glow: k > 0.4 ? 2 : 1, dy: -Math.round(k) }), back),
      ...held(drawBeetle({ rear: 1, fan: 1.2, eye: 'flare', glow: 2, dy: -1 }), 4),
      ...ease(3, (k) => drawBeetle({ rear: lerp(1, 0, k), fan: lerp(1.2, 0.7, k), eye: 'flare', glow: 2, spin: 0.4 * k, ballX: 11 - Math.round(k) })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawBeetle({ back: 1, eye: 'x', pat: 1, fan: 0.1 }), FLASH),
      drawBeetle({ back: 1, eye: 'x', pat: 1, fan: 0.1, dy: -1 }),
      drawBeetle({ back: 0.8, eye: 'x', pat: 1, fan: 0.2 }),
      drawBeetle({ back: 0.5, eye: 'on', pat: 0.8, fan: 0.3, step: 0.25 }),
      drawBeetle({ back: 0.2, eye: 'on', pat: 0.4, fan: 0.5, step: 0.5 }),
      drawBeetle({ back: 0, eye: 'on', pat: 0, fan: 0.6 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawBeetle({ back: k, rear: 0.6 * k, eye: 'x', fan: 0.1 }), out),
      ...ease(10, (k) => drawUpended({ legs: k * 2.5, glow: 1, spin: k * 1.2, ballX: Math.round(lerp(9, 6, k)) }), out),
      ...ease(4, (k) => drawUpended({ legs: 2.5, glow: 0, spin: 1.2, ballX: 6 })),
      ...ease(4, (k) => dissolve(drawUpended({ legs: 2.5, glow: 0, spin: 1.2, ballX: 6 }), k * 0.85, 17)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawBeetle({ pat: k, eye: 'glad', fan: 0.8 })),
      ...loop(16, (t) => drawBeetle({ hug: true, eye: 'glad', fan: 0.8 + 0.3 * rise(t), glow: 1, spin: 0.2 * swing(t, 1), dy: -Math.round(rise(t)) })).frames,
    ],
  },
};
