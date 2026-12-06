import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, back, lerp } from './animKit.js';

// (draft, 24 Nov 2026) The SOOTY OTTERS, 54x32: two black otters, sleek with soot, never one without the
// other. The near one stands up on its hind legs, chest out, whiskers bristling; the far one lies on its
// back on the bank, a hot pebble on its belly, tossing it from paw to paw (otters really do juggle stones).
// Idle, the pebble goes up and down and the stander sways; before an attack both rear up and the pebble
// flares red; hit, they tumble into each other; beaten, they slide off together into the ash and are gone;
// spared, they curl up nose to tail, the pebble between them.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const SMUT_OTTER_PALETTE = {
  k: '#0c0a09',
  c: '#1c1816',
  C: '#2c2622',
  b: '#3e3630',
  B: '#5a4e44',
  s: '#7a6e62',
  w: '#c8bcae',
  a: '#8b8782',
  A: '#a6a29b',
  e: '#e8e0d0',
  o: '#c84a14',
  O: '#ffa040',
  y: '#ffe0a0',
};

const W = 54;
const H = 32;
const GROUND = 30;

// pose: rear (0..1 the stander reared up), toss (0..1 the pebble's height), glow (0 cool, 1 hot, 2 flaring),
// tumble (0..1 knocked together), slide (0..1 sliding away), curl (true: curled up together),
// eye ('on' | 'x' | 'glad'), sway (-1..1).
function drawOtters(pose = {}) {
  const { rear = 0, toss = 0, glow = 1, tumble = 0, slide = 0, curl = false, eye = 'on', sway = 0 } = pose;
  const g = new Pix(W, H);
  // A little bank of ash under them.
  g.disc(27, GROUND + 1, 24, 2.4, 'a');
  g.disc(27, GROUND, 20, 1.4, 'A');
  const sx = Math.round(slide * 30);
  if (curl) {
    // Curled up together, nose to tail, a ring of two black otters with the pebble glowing in the middle.
    g.disc(22, GROUND - 5, 11, 5, 'C');
    g.disc(22, GROUND - 6, 8, 3, 'b', ['C']);
    g.disc(34, GROUND - 5, 10, 5, 'C');
    g.disc(34, GROUND - 6, 7, 3, 'b', ['C']);
    g.disc(28, GROUND - 4, 2, 2, 'o');
    g.set(28, GROUND - 5, 'O');
    g.outline('k');
    g.set(14, GROUND - 7, eye === 'glad' ? 'B' : 'e');
    g.set(41, GROUND - 7, eye === 'glad' ? 'B' : 'e');
    return g.rows();
  }
  // The far one, on its back, feet up, juggling.
  const fx = 34 + sx + Math.round(tumble * -4);
  const fy = GROUND - 5;
  g.disc(fx, fy, 10, 4, 'C');
  g.disc(fx, fy - 2, 7, 2, 's', ['C']);
  g.line(fx + 9, fy, fx + 14, fy + 3, 'C', 2);
  g.disc(fx - 10, fy - 1, 4, 3.4, 'C');
  g.disc(fx - 11, fy, 2, 1.4, 'w', ['C']);
  // Little feet up in the air, paws ready for the pebble.
  g.line(fx - 4, fy - 4, fx - 5, fy - 8, 'C');
  g.line(fx + 1, fy - 4, fx + 1, fy - 8, 'C');
  g.line(fx + 5, fy - 3, fx + 7, fy - 6, 'C');
  // The near one, standing up, front paws folded.
  const nx = 16 + sx + Math.round(tumble * 5) + Math.round(sway);
  const lift = Math.round(rear * 3);
  const ny = GROUND - 1;
  g.disc(nx + 4, ny, 4, 1.6, 'C');
  g.line(nx + 6, ny, nx + 12, ny - 1, 'C', 2);
  g.disc(nx, ny - 7 - lift, 4.6, 7 + lift * 0.5, 'C');
  g.disc(nx - 1, ny - 7 - lift, 2.4, 5, 's', ['C']);
  g.disc(nx, ny - 16 - lift * 2, 3.6, 3, 'C');
  g.disc(nx - 1, ny - 15 - lift * 2, 2.2, 1.4, 'w', ['C']);
  g.set(nx - 3, ny - 19 - lift * 2, 'C');
  g.set(nx + 2, ny - 19 - lift * 2, 'C');
  g.line(nx - 3, ny - 10 - lift, nx + 2, ny - 10 - lift - rear * 2, 'b');
  g.outline('k');
  // Soot shine along their backs.
  for (let i = 0; i < 4; i++) g.set(nx + 3, ny - 12 + i * 2 - lift, 'B');
  for (let i = 0; i < 5; i++) g.set(fx - 4 + i * 3, fy + 3, 'B');
  // Eyes.
  const eyes = [[nx - 2, ny - 17 - lift * 2], [fx - 11, fy - 2]];
  for (const [ex, ey] of eyes) {
    if (eye === 'on') g.set(ex, ey, 'e');
    else if (eye === 'glad') { g.set(ex - 1, ey, 'e'); g.set(ex, ey - 1, 'e'); g.set(ex + 1, ey, 'e'); }
    else { g.set(ex, ey, 'e'); g.set(ex - 1, ey - 1, 'e'); g.set(ex + 1, ey + 1, 'e'); }
  }
  // Whiskers.
  g.line(nx - 5, ny - 15 - lift * 2, nx - 8, ny - 16 - lift * 2, 'a');
  g.line(fx - 14, fy, fx - 17, fy - 1, 'a');
  // The pebble, tossed.
  const px = fx - 2;
  const py = fy - 9 - Math.round(toss * 9);
  g.disc(px, py, 1.4, 1.4, glow > 1 ? 'O' : glow > 0 ? 'o' : 'b');
  g.set(px, py - 1, glow > 1 ? 'y' : glow > 0 ? 'O' : 'B');
  return g.rows();
}

const FLASH = { C: 'b', c: 'C', b: 's', s: 'w' };

export const SMUT_OTTER_SPRITE = drawOtters({});

// (draft) How they move. Idle (8 a second, 3 s): the pebble goes up and comes down, twice, paw to paw; the
// stander sways and watches you. Windup (about 0.9 s): the stander rears right up, chest out; the pebble is
// tossed high and flares. Hit: they tumble into each other and sort themselves out. Beaten: they slide off
// together across the ash and out of sight. Spared: they curl up nose to tail with the pebble between them.
export const SMUT_OTTER_ANIM = {
  chips: ['#1c1816', '#c84a14', '#c8bcae'],
  idle: loop(24, (t) => drawOtters({ toss: rise(t * 2 % 1), sway: swing(t, 1) * 0.8, glow: 1 })),
  windup: {
    fps: 20,
    frames: [
      ...ease(5, (k) => drawOtters({ rear: k, toss: k * 0.5, glow: 1 })),
      ...ease(5, (k) => drawOtters({ rear: 1, toss: lerp(0.5, 1.2, k), glow: k > 0.5 ? 2 : 1 }), back),
      ...held(drawOtters({ rear: 1, toss: 1.2, glow: 2 }), 4),
      ...ease(3, (k) => drawOtters({ rear: lerp(1, 0.3, k), toss: lerp(1.2, 0, k), glow: 2 })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawOtters({ tumble: 1, eye: 'x' }), FLASH),
      drawOtters({ tumble: 1, eye: 'x', toss: 0.1 }),
      drawOtters({ tumble: 0.7, eye: 'x' }),
      drawOtters({ tumble: 0.4, eye: 'on' }),
      drawOtters({ tumble: 0.1, eye: 'on' }),
      drawOtters({}),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawOtters({ tumble: k, eye: 'x', glow: 0 }), out),
      ...ease(10, (k) => drawOtters({ tumble: 1, slide: k, eye: 'x', glow: 0 }), out),
      ...ease(4, (k) => dissolve(drawOtters({ tumble: 1, slide: 1, eye: 'x', glow: 0 }), k * 0.9, 13)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawOtters({ rear: 0.3 * k, eye: 'glad' })),
      ...loop(16, (t) => drawOtters({ curl: true, eye: t < 0.6 ? 'on' : 'glad' })).frames,
    ],
  },
};
