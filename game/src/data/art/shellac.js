import { Pix, flash, shift } from './ch5Kit.js';
import { TAU, loop, ease, held, rise, out, inOut, back, lerp } from './animKit.js';

// The SHELLAC, 36x32: a hermit crab who has moved into a teapot. Cream china
// with a blue willow pattern, a lid with a knob, a spout and a handle, and a
// very put-upon orange crab in the front door, one big claw ready. It is
// house-proud and extremely snappish about it. Its battle clips (SHELLAC_ANIM,
// see `anim` in src/battle/battleScene.js): the claw clacks and steam curls
// off the spout; it raises the claw wide before an attack; hit, it flinches
// into the pot; beaten, the lid pops off and it flops out on its back, then
// rights itself and scuttles off, pot and all;
// spared, it puts the lid on like a hat and clacks happily. The shapes are
// drawn from a pose (see src/data/art/ch5Kit.js).
export const SHELLAC_PALETTE = {
  k: '#1c1a24',
  c: '#f4eedb',
  C: '#cfc7ac',
  w: '#ffffff',
  b: '#4f7fc8',
  B: '#2f4f94',
  r: '#e0673a',
  R: '#a8432a',
  o: '#f5a070',
  e: '#fff8e0',
  s: '#dff2f0',
};

function blob(p, cx, cy, rx, ry, c) {
  p.ellipse(cx, cy, rx + 1, ry + 1, 'k');
  p.ellipse(cx, cy, rx, ry, c);
}

// Poses: bob (px the crab bobs), claw (0 shut .. 1 wide), raise (px the claw
// lifts), steam (how far the puffs have risen, a whole number a full puff), eyes ('open' | 'blink' | 'squint' | 'happy' | 'dead'),
// lid ({ dx, dy } the lid's offset, and `tilt`), sx (whole pot shifts),
// flop (death: crab lies on its back), tilt (pot leans).
function draw(pose = {}) {
  const { bob = 0, claw = 0.3, raise = 0, steam = 0, eyes = 'open', lid = null, sx = 0, flop = 0, tilt = 0 } = pose;
  const p = new Pix(36, 32);
  const px = 23 + sx;
  const py = 20 + flop * 3;

  // Handle and spout first (behind the body).
  p.ring(px + 9, py - 3, 3, 5, 'C', 1.6);
  p.line(px - 7, py - 2, px - 13 - tilt, py - 9, 'C', 4);
  p.line(px - 7, py - 3, px - 13 - tilt, py - 10, 'c', 2);
  // The pot.
  p.ellipse(px, py, 11, 8, 'k');
  p.ellipse(px, py, 10, 7.4, 'C');
  p.ellipse(px - 1, py - 1.4, 8.6, 5.8, 'c');
  p.ellipse(px - 4, py - 3.5, 2.5, 1.5, 'w');
  // Willow pattern: a blue band and little flowers.
  p.rect(px - 9, py + 1, 19, 1, 'b', ['c', 'C']);
  for (const [fx, fy] of [[px - 3, py - 3], [px + 3, py - 3], [px + 6, py - 1]]) {
    p.set(fx, fy, 'B');
    p.set(fx - 1, fy, 'b');
    p.set(fx + 1, fy, 'b');
    p.set(fx, fy - 1, 'b');
    p.set(fx, fy + 1, 'b');
  }
  p.rect(px - 7, py + 4, 14, 1, 'b', ['c', 'C']);
  // The lid and its knob (it can lift off).
  const l = lid ?? { dx: 0, dy: 0 };
  const lx = px + l.dx;
  const ly = py - 8 + l.dy;
  p.ellipse(lx, ly, 7, 2.6, 'k');
  p.ellipse(lx, ly, 6.2, 2, 'c');
  p.rect(lx - 5, ly + 1, 11, 1, 'b');
  p.ellipse(lx, ly - 3.4, 2.1, 1.7, 'k');
  p.ellipse(lx, ly - 3.4, 1.4, 1.1, 'c');
  p.set(lx, ly - 4, 'b');

  // Steam from the spout: three puffs curling up and thinning out. `steam`
  // is how far along they've risen (a whole number brings them round again).
  const sx0 = px - 14 - tilt;
  const sy0 = py - 11;
  for (let i = 0; i < 3; i++) {
    const u = (((i / 3 + steam / 3) % 1) + 1) % 1;
    if (u > 0.94) continue;
    const x = sx0 + Math.round(Math.sin(u * TAU * 0.9 + 0.6) * 1.3);
    const y = sy0 - 1 - Math.round(u * 9);
    p.set(x, y, 's');
    if (u < 0.62) p.set(x + 1, y, 's');
  }

  // The crab.
  const cy = 25 + bob + flop * 2;
  // Legs.
  for (const [lx0, lx1] of [[4, 2], [8, 7], [12, 14], [15, 18]]) p.line(lx0 + 1, cy + 3, lx1 + 1, 31, 'R');
  blob(p, 10, cy, 7, 4.5, 'r');
  p.ellipse(10, cy + 2, 6, 2, 'R', ['r']);
  p.ellipse(8, cy - 2, 4, 1.5, 'o', ['r']);
  // Eye stalks.
  const ey = cy - 5 - (flop ? -2 : 0);
  p.line(7, cy - 3, 6, ey + 1, 'r');
  p.line(12, cy - 3, 13, ey + 1, 'r');
  for (const ex of [6, 13]) {
    p.ellipse(ex, ey - 1, 2.2, 2.2, 'k');
    if (eyes === 'dead') {
      p.ellipse(ex, ey - 1, 1.5, 1.5, 'e');
      p.set(ex - 1, ey - 2, 'k'); p.set(ex + 1, ey, 'k'); p.set(ex + 1, ey - 2, 'k'); p.set(ex - 1, ey, 'k');
    } else if (eyes === 'blink' || eyes === 'happy') {
      p.rect(ex - 1, ey - 1, 3, 1, eyes === 'happy' ? 'e' : 'R');
      if (eyes === 'happy') p.set(ex, ey - 2, 'k');
    } else {
      p.ellipse(ex, ey - 1, 1.5, 1.5, 'e');
      p.set(ex - 1, ey - 1, 'k');
      if (eyes === 'squint') p.rect(ex - 1, ey - 2, 3, 1, 'k');
    }
  }
  // Brow: cross.
  if (eyes === 'open' || eyes === 'squint') { p.set(7, ey - 3, 'k'); p.set(12, ey - 3, 'k'); }
  // The big claw.
  const kx = 3;
  const ky = cy - 3 - raise;
  p.line(7, cy, kx + 1, ky + 3, 'k', 4);
  p.line(7, cy, kx + 1, ky + 3, 'r', 2);
  p.ellipse(kx, ky, 4, 3.4, 'k');
  p.ellipse(kx, ky, 3.3, 2.7, 'r');
  p.ellipse(kx - 1, ky - 1, 1.6, 1, 'o');
  // The gap between the pincers.
  const gap = Math.round(claw * 3);
  for (let g = 0; g <= gap; g++) p.line(kx - 4, ky - g * 0.4, kx, ky - g * 0.2, 'k');
  if (gap) p.rect(kx - 4, ky - 1, 3, 1, '.');
  p.outline('k');
  // The small claw.
  blob(p, 15, 28 + bob, 2.4, 1.8, 'r');
  return p.rows();
}

// (draft) How it moves, at 8 frames a second: in its idle the steam curls up
// without stopping, the crab breathes a pixel up and down, and the claw
// opens slowly, fussily, and snaps shut twice (clack-clack), then it blinks.
// The pot leans a hair as it snaps.
const clackOpen = (t) => (t < 0.38 ? lerp(0.2, 0.9, inOut(t / 0.38)) : t < 0.44 ? 0 : t < 0.5 ? 0.7 : t < 0.56 ? 0 : lerp(0, 0.2, inOut(Math.min(1, (t - 0.56) / 0.3))));
const IDLE = loop(20, (t, i) => draw({
  bob: Math.round(rise(t)),
  claw: clackOpen(t),
  raise: t >= 0.38 && t < 0.56 ? 1 : 0,
  tilt: t >= 0.38 && t < 0.56 ? 1 : 0,
  steam: 3 * t * 2,
  eyes: i === 15 ? 'blink' : 'open',
}), 8);

export const SHELLAC_SPRITE = draw({ bob: 0, claw: 0.2, steam: 0 });

// Windup: it draws back into the pot a pixel (the claw tucked), then flings
// the claw up wide with a little overshoot, squints, and holds it there.
const WINDUP = [
  ...ease(3, (k) => draw({ claw: lerp(0.2, 0, k), raise: Math.round(lerp(0, -1, k)), bob: Math.round(k), sx: 0, steam: k })),
  ...ease(4, (k) => draw({ claw: lerp(0, 1, k), raise: Math.round(lerp(-1, 7, k)), bob: 0, eyes: 'squint', sx: Math.round(k), steam: 1 + k }), back),
  ...held(draw({ claw: 1, raise: 7, eyes: 'squint', sx: 1, steam: 2 }), 2),
  draw({ claw: 0.85, raise: 6, eyes: 'squint', sx: 1, steam: 2.5 }),
  ...ease(3, (k) => draw({ claw: lerp(0.85, 0.2, k), raise: Math.round(lerp(6, 0, k)), sx: Math.round(1 - k), steam: 3 + k })),
];

// Hurt: knocked back two pixels into the pot with the claw shut, the pot
// tipping, then easing back out and peeking.
const HURT = [
  flash(shift(draw({ eyes: 'squint', claw: 0 }), 2, 0)),
  shift(draw({ eyes: 'squint', claw: 0, bob: 2, tilt: -1, raise: -1 }), 2, 0),
  shift(draw({ eyes: 'squint', claw: 0, bob: 2, tilt: -1, raise: -1, steam: 0.5 }), 2, 0),
  shift(draw({ eyes: 'squint', claw: 0, bob: 1, tilt: 0, steam: 1 }), 1, 0),
  shift(draw({ eyes: 'blink', claw: 0.1, bob: 1, steam: 1.5 }), 1, 0),
  draw({ eyes: 'open', claw: 0.2, bob: 0, steam: 2 }),
];

export const SHELLAC_ANIM = {
  chips: ['#f4eedb', '#cfc7ac', '#4f7fc8', '#e0673a'],
  idle: IDLE,
  windup: { fps: 20, frames: WINDUP },
  hurt: { fps: 12, frames: HURT },
  // Beaten: the lid pops up and off in an arc, the crab flops out on its
  // back, legs going, then rights itself and scuttles off pot and all (its
  // `feel.exit`), the last frame held.
  death: {
    fps: 8,
    frames: [
      draw({ eyes: 'squint', claw: 0, bob: 1, raise: -1, steam: 0 }),
      draw({ eyes: 'squint', claw: 0, bob: 2, lid: { dx: 0, dy: -2 }, raise: -2, steam: 0.4 }),
      ...ease(4, (k) => draw({ eyes: 'dead', claw: lerp(0.3, 1, k), bob: 3, lid: { dx: Math.round(lerp(1, 8, k)), dy: Math.round(-2 - 6 * Math.sin(Math.PI * k * 0.8)) }, raise: Math.round(lerp(-2, -3, k)), flop: Math.min(1, k * 1.5), steam: 0.6 + k }), out),
      ...ease(3, (k) => draw({ eyes: 'dead', claw: 1 - 0.5 * (k > 0.4), bob: Math.round(lerp(3, 4, k)), lid: { dx: Math.round(lerp(9, 14, k)), dy: Math.round(lerp(-3, 4, k)) }, raise: -4, flop: 1, steam: 1.6 + k }), inOut),
      ...held(draw({ eyes: 'dead', claw: 0.5, bob: 4, lid: { dx: 14, dy: 4 }, raise: -4, flop: 1, steam: 2.6 }), 2),
      draw({ eyes: 'dead', claw: 1, bob: 4, lid: { dx: 40, dy: 0 }, raise: -4, flop: 1, steam: 2.8 }),
      ...ease(4, (k) => draw({ eyes: k > 0.3 ? 'squint' : 'dead', claw: lerp(1, 0.6, k), bob: Math.round(lerp(4, 2, k)), lid: { dx: 40, dy: 0 }, raise: Math.round(lerp(-4, 0, k)), flop: lerp(1, 0.4, k), steam: 3 + k }), out),
      draw({ eyes: 'squint', claw: 1, bob: 0, lid: { dx: 40, dy: 0 }, raise: 2, sx: 1, steam: 4.2 }),
      draw({ eyes: 'squint', claw: 0.4, bob: 1, lid: { dx: 40, dy: 0 }, raise: 1, sx: 1, steam: 4.5 }),
    ],
  },
  // Spared: it takes its lid off the pot and puts it on its own head like a
  // hat, bobbing, eyes happy, and clacks in time.
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => draw({ eyes: k > 0.5 ? 'happy' : 'open', claw: lerp(0.2, 1, k), raise: Math.round(lerp(0, 4, k)), lid: { dx: 0, dy: Math.round(lerp(0, -3, k)) }, bob: Math.round(k), steam: k })),
      ...loop(8, (t) => draw({ eyes: 'happy', claw: t < 0.5 ? 1 : 0, raise: 4 + Math.round(rise(t)), lid: { dx: Math.round(Math.sin(TAU * t)), dy: -1 - Math.round(2 * rise(t)) }, bob: Math.round(1 - rise(t)), steam: 1 + 2 * t })).frames,
      ...loop(8, (t) => draw({ eyes: 'happy', claw: t < 0.5 ? 1 : 0, raise: 4 + Math.round(rise(t)), lid: { dx: Math.round(Math.sin(TAU * t)), dy: -1 - Math.round(2 * rise(t)) }, bob: Math.round(1 - rise(t)), steam: 3 + 2 * t })).frames,
      draw({ eyes: 'happy', claw: 1, raise: 5, lid: { dx: 0, dy: -1 }, bob: 1, steam: 5 }),
    ],
  },
};
