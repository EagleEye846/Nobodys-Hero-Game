import { Pix, flash, shift } from './ch5Kit.js';
import { TAU, loop, ease, held, rise, out, inOut, back, lerp } from './animKit.js';

// The DUNLIN DANCER, 44x34: not one bird but a flock of five dunlin
// sandpipers that move as one, hop as one, turn as one, and look at you with
// one very quick eye. Rusty backs, pale bellies, black beaks and thin legs.
// Its battle clips (DUNLIN_DANCER_ANIM, see `anim` in src/battle/battleScene.js):
// the flock hops and ripples in a wave; before an attack it spreads its wings
// and lines up; hit, it scatters and flashes; beaten, it takes off, bird by
// bird, until the sand is empty; spared, it bows in time and dances. Drawn
// from a pose (see src/data/art/ch5Kit.js).
export const DUNLIN_DANCER_PALETTE = {
  k: '#1c1a1e',
  b: '#a89478',
  B: '#7c6a54',
  r: '#c0703e',
  R: '#8a4a2a',
  w: '#f4efe4',
  W: '#cfc8b8',
  K: '#3a3436',
  l: '#6a5a4a',
  e: '#ffffff',
  s: '#d8c8a0',
  f: '#eee6d4',
};

// One dunlin facing left, its body centre at (x, y).
function bird(p, x, y, { legs = 0, wing = 0, head = 0, beak = 0, eye = 'open', lift = 0 } = {}) {
  y -= lift;
  // Legs (thin).
  if (lift < 2) {
    p.line(x - 1, y + 3, x - 2 + legs, y + 6, 'l');
    p.line(x + 1, y + 3, x + 2 - legs, y + 6, 'l');
  }
  // Tail.
  p.line(x + 3, y - 0.5, x + 7, y + 1 - wing, 'B', 2);
  // Body.
  p.ellipse(x, y, 4.6, 3.3, 'k');
  p.ellipse(x, y, 3.8, 2.6, 'b');
  p.ellipse(x - 0.5, y + 1.2, 3.2, 1.5, 'w');
  p.ellipse(x + 1.4, y - 1, 2.3, 1.1, 'r');
  p.ellipse(x - 1.2, y + 1.6, 1.4, 0.8, 'K');
  // Wing (raised when `wing` > 0).
  if (wing > 0) {
    p.line(x + 1, y - 1, x + 3, y - 5 - wing * 3, 'k', 3);
    p.line(x + 1, y - 1, x + 3, y - 5 - wing * 3, 'B', 1.5);
    p.line(x + 1, y - 1, x + 4, y - 4 - wing * 3, 'b');
  }
  // Head and beak.
  const hy = y - 2.4 + head;
  p.ellipse(x - 4, hy, 2.5, 2.4, 'k');
  p.ellipse(x - 4, hy, 1.8, 1.7, 'b');
  p.line(x - 6, hy, x - 11, hy + 0.8 + beak, 'k', 2);
  p.line(x - 6, hy - 0.2, x - 10, hy + 0.5 + beak, 'K');
  if (eye === 'closed') p.set(x - 4.5, hy - 0.6, 'k');
  else if (eye === 'dead') { p.set(x - 5, hy - 1, 'k'); p.set(x - 4, hy, 'k'); p.set(x - 4, hy - 1, 'k'); p.set(x - 5, hy, 'k'); }
  else { p.set(x - 5, hy - 0.8, 'e'); p.set(x - 4.6, hy - 0.8, 'k'); }
}

// Where the five stand (x, y of body centre).
const SPOTS = [[15, 10], [28, 7], [37, 14], [12, 22], [27, 23]];

// Poses: hop (phase), wing, scatter (px the birds spread apart), gone (how
// many have flown), eyes, head (bowing px), run (legs phase).
function draw(pose = {}) {
  const { hop = 0, wing = 0, scatter = 0, gone = 0, eye = 'open', head = 0, legs = 0, beak = 0, lift = 0, step = 0, peck = null, crisp = false } = pose;
  const p = new Pix(46, 36);
  // Back birds first.
  const order = [0, 1, 2, 3, 4];
  order.forEach((i) => {
    const [bx, by] = SPOTS[i];
    if (i < gone) return;
    const dx = (i - 2) * scatter;
    const dy = (i % 2 ? -1 : 1) * scatter * 0.5;
    // (`crisp` keeps each bird on whole pixels, so the bodies don't wobble
    // in shape as they hop; `peck` is a phase that dips heads in turn.)
    const raw = Math.abs(Math.sin(hop + i * 0.55)) * 2.4;
    const wave = crisp ? Math.round(raw) : raw;
    const dip = peck === null ? 0 : Math.round(Math.max(0, Math.sin(peck - i * 1.7)) * 2.2);
    const flown = lift > 0 && i < gone + 2 ? lift * 4 : 0;
    bird(p, bx + dx + 1 + step, by + dy + 4, { legs: legs ? (Math.round(hop * 2 + i) % 2 ? 2 : -1) : 0, wing, head: head + dip, beak: beak + dip * 0.5, eye, lift: wave + flown });
  });
  return p.outline('k').rows();
}

// (draft) How they move, at 10 frames a second. The flock ripples: each bird
// hops a beat after the one beside it, so a wave runs through all five, three
// times round a loop; between the hops the front birds dip their heads to
// peck the sand in turn, and one blinks.
const IDLE = loop(30, (t, i) => draw({
  hop: Math.PI * 3 * t,
  peck: TAU * 2 * t,
  eye: i === 21 ? 'closed' : 'open',
  crisp: true,
}), 10);

export const DUNLIN_DANCER_SPRITE = draw({ hop: 0 });

// Windup: they all crouch together (heads down, beaks low), then fling the
// wings up and spread out into a line, hold the pose, quivering, and fold.
const WINDUP = [
  ...ease(3, (k) => draw({ hop: 0, head: Math.round(k), beak: -0.5 * k, crisp: true })),
  ...ease(4, (k) => draw({ hop: 0.6 * k, wing: lerp(0, 1.3, k), scatter: lerp(0, 1.5, k), beak: -0.5, crisp: true }), back),
  ...ease(4, (k) => draw({ hop: 0.6 + Math.sin(k * TAU * 2) * 0.15, wing: 1.3 + Math.sin(k * TAU * 2) * 0.2, scatter: 1.5, beak: -0.5, crisp: true }), inOut),
  ...ease(3, (k) => draw({ hop: lerp(0.6, Math.PI, k), wing: lerp(1.3, 0, k), scatter: lerp(1.5, 0, k), crisp: true })),
];

// Hurt: the flock bursts apart with a flash, wings flapping, and gathers
// back up, hopping, into its spots.
const HURT = [
  flash(shift(draw({ scatter: 2, wing: 0.6, eye: 'closed' }), 2, 0)),
  shift(draw({ scatter: 3, wing: 1, hop: 1, eye: 'closed', crisp: true }), 2, 0),
  shift(draw({ scatter: 3, wing: 0.4, hop: 1.5, crisp: true }), 2, 0),
  shift(draw({ scatter: 2, wing: 0.8, hop: 2, crisp: true }), 1, 0),
  shift(draw({ scatter: 1, wing: 0, hop: 2.5, legs: 1, crisp: true }), 1, 0),
  draw({ scatter: 0.4, hop: 3, legs: 1, crisp: true }),
  draw({ hop: Math.PI, crisp: true }),
];

export const DUNLIN_DANCER_ANIM = {
  chips: ['#f4efe4', '#a89478', '#c0703e', '#cfc8b8'],
  idle: IDLE,
  windup: { fps: 20, frames: WINDUP },
  hurt: { fps: 12, frames: HURT },
  // Beaten: they huddle, then take off bird by bird, each one flapping up
  // and away, until the sand is empty.
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => draw({ scatter: lerp(0, 2, k), wing: k, eye: 'closed', hop: k, crisp: true })),
      ...[1, 2, 3, 4, 5].flatMap((g) => [
        draw({ scatter: 3, wing: 1.2, gone: g - 1, lift: 0.5, hop: g, crisp: true }),
        draw({ scatter: 3, wing: 0.4, gone: g - 1, lift: 1, hop: g + 0.4, crisp: true }),
        draw({ scatter: 3, wing: 1.2, gone: g, lift: 0.5, hop: g + 0.8, crisp: true }),
      ]),
      draw({ scatter: 3, gone: 5 }),
    ],
  },
  // Spared: they bow in time, one after another down the line, then dance
  // a little hopping ripple with wings half up.
  spared: {
    fps: 10,
    frames: [
      ...ease(4, (k) => draw({ hop: 0, peck: lerp(0, Math.PI * 2.2, k), eye: 'closed', crisp: true })),
      ...loop(16, (t) => draw({ hop: Math.PI * 2 * t, wing: 0.7 * rise(t * 2 % 1), beak: 0, crisp: true, legs: 1 })).frames,
      draw({ head: 2, beak: 1, eye: 'closed', crisp: true }),
      draw({ head: 3, beak: 1, eye: 'closed', crisp: true }),
    ],
  },
};
