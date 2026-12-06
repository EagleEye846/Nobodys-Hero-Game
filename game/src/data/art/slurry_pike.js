import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, back, lerp } from './animKit.js';

// (draft, 24 Nov 2026) The SLURRY PIKE, 50x32, facing left: a pike made of the grey river itself, rearing up
// out of a pool of slurry, long and lean, a darker back, a pale belly, the duck-bill jaw full of needle teeth,
// and two eyes like wet pebbles. It is always dripping: grey runs down it and plops back into the pool. Idle,
// it sways in the pool like a weed in a current, gills working, drips falling; before an attack it sinks low,
// coils, and the jaw drops open; hit, it splashes apart and pulls itself together; beaten, it slumps into the
// pool, which goes still and flat; spared, it sinks to its eyes and blows one slow bubble.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const SLURRY_PIKE_PALETTE = {
  k: '#14120f',
  d: '#2e2b27',
  b: '#423e39',
  g: '#55514b',
  G: '#6c675f',
  l: '#8a857d',
  L: '#b4aea6',
  w: '#d8d4cc',
  e: '#c8ccc8',
  E: '#f0f4f0',
  t: '#e8e4dc',
  r: '#6a3a2a',
};

const W = 50;
const H = 32;
const POOL_Y = 27;

// pose: rise (0 sunk, 1 normal, 1.3 reared), sway (-1..1 sideways lean), jaw (0 shut, 1 wide), gill (0..1),
// eye ('on' | 'x' | 'glad' | 'shut'), drip (0..1 phase of the drips), apart (0..1 splashed apart),
// flat (0..1 slumped into the pool), coil (0..1 drawn back to strike), bubble (0..1).
function drawPike(pose = {}) {
  const { rise: up = 1, sway = 0, jaw = 0, gill = 0, eye = 'on', drip = 0, apart = 0, flat = 0, coil = 0, bubble = 0 } = pose;
  const g = new Pix(W, H);
  // The pool it rises out of: a wide flat oval, ripples on it.
  g.disc(25, POOL_Y + 1, 22, 3.2, 'b');
  g.disc(25, POOL_Y + 0.6, 19, 2.2, 'g');
  for (let x = 8; x < 44; x += 5) g.set(x + Math.round(swing(drip, 1, x) * 1), POOL_Y, 'G');
  if (flat >= 1) { g.outline('k'); return g.rows(); }
  // The body: a curve from the pool up to the head, leaning left, thick in the middle.
  const height = (18 * up - 6 * coil) * (1 - flat);
  const segs = 16;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const k = i / segs;
    const x = 31 - k * 14 + sway * 3 * k + coil * 4 * k + Math.round(apart * 4 * Math.sin(i * 2.3));
    const y = POOL_Y - 1 - k * height + Math.round(apart * 3 * Math.cos(i * 1.7));
    pts.push([x, y, 3.6 - Math.abs(k - 0.45) * 3.2]);
  }
  for (const [x, y, r] of pts) g.disc(x, y, r + 0.4, r, 'g');
  // The dark back along the top-right edge, the pale belly on the left.
  for (const [x, y, r] of pts) { g.set(x + r * 0.6, y - r * 0.5, 'b'); g.set(x + r * 0.8, y, 'b'); g.set(x - r * 0.7, y + 0.5, 'G'); }
  // Fins: a dorsal near the tail, a pair of pectorals low down.
  const tail = pts[2];
  g.line(tail[0] + 3, tail[1] - 1, tail[0] + 6, tail[1] - 4, 'b');
  g.line(tail[0] + 4, tail[1], tail[0] + 7, tail[1] - 3, 'd');
  const mid = pts[8];
  g.line(mid[0] - 3, mid[1] + 2, mid[0] - 6, mid[1] + 4 + Math.round(swing(gill, 1)), 'G');
  // The head: long, flat, the duck-bill jaw.
  const [hx, hy] = pts[segs];
  g.disc(hx - 1, hy, 4.2, 3.2, 'g');
  g.disc(hx, hy - 1, 3, 1.6, 'b', ['g']);
  const open = Math.round(jaw * 4);
  // Upper jaw.
  g.line(hx - 3, hy - 1, hx - 10, hy - 1 - Math.round(jaw), 'g', 2);
  g.line(hx - 3, hy - 2, hx - 10, hy - 2 - Math.round(jaw), 'b');
  // Lower jaw, dropping open.
  g.line(hx - 3, hy + 2, hx - 9, hy + 2 + open, 'G', 2);
  // Teeth, needles, along both jaws when open.
  if (jaw > 0.2) {
    for (let i = 0; i < 4; i++) {
      g.set(hx - 4 - i * 2, hy + 0 - Math.round(jaw * i * 0.25), 't');
      g.set(hx - 4 - i * 2, hy + 1 + Math.round(open * (i + 1) / 5), 't');
    }
    g.disc(hx - 7, hy + open / 2, 2.2, open / 2, 'k', ['.']);
  } else {
    for (let i = 0; i < 3; i++) g.set(hx - 5 - i * 2, hy + 1, 't');
  }
  // Gill slit, working.
  g.line(hx + 1, hy - 1, hx + 1 + Math.round(gill), hy + 2, 'd');
  g.outline('k');
  // The eye: a wet pebble, a white glint.
  const ex = hx - 2;
  const ey = hy - 2;
  if (eye === 'on') { g.set(ex, ey, 'e'); g.set(ex - 1, ey, 'e'); g.set(ex - 1, ey - 1, 'E'); g.set(ex, ey + 1, 'l'); }
  else if (eye === 'glad') { g.set(ex - 1, ey, 'e'); g.set(ex, ey - 1, 'e'); g.set(ex + 1, ey, 'e'); }
  else if (eye === 'shut') { g.set(ex - 1, ey, 'l'); g.set(ex, ey, 'l'); }
  else { g.set(ex, ey, 'w'); g.set(ex - 1, ey - 1, 'w'); g.set(ex + 1, ey + 1, 'w'); g.set(ex + 1, ey - 1, 'w'); g.set(ex - 1, ey + 1, 'w'); }
  // Drips running down and falling back into the pool.
  for (let i = 0; i < 4; i++) {
    const p = pts[3 + i * 3];
    const fall = (drip + i * 0.27) % 1;
    const y = p[1] + p[2] + fall * (POOL_Y - p[1] - p[2]);
    g.set(p[0] - 1 + (i % 2), y, fall < 0.5 ? 'l' : 'G');
  }
  // A bubble, blown slowly.
  if (bubble > 0) { const r = 1 + bubble * 2; g.disc(hx - 10, hy - 2 - bubble * 4, r, r, 'l'); g.set(hx - 11, hy - 3 - bubble * 4, 'L'); }
  return g.rows();
}

const FLASH = { b: 'G', g: 'l', G: 'L', d: 'g' };

export const SLURRY_PIKE_SPRITE = drawPike({});

// (draft) How it moves. Idle (8 a second, 3 s): it sways in its pool like weed in a current, gills working,
// grey dripping off it and plopping back. Windup (about 0.9 s): it sinks low and draws back, coiling, then
// rears and the jaw drops right open. Hit: it splashes half apart and pulls itself back together, eyes crossed.
// Beaten: it slumps down into the pool, and the pool goes flat. Spared: it sinks to the eyes and blows a bubble.
export const SLURRY_PIKE_ANIM = {
  chips: ['#55514b', '#8a857d', '#d8d4cc'],
  idle: loop(24, (t) => drawPike({ sway: swing(t, 1) * 0.8, gill: rise(t * 2 % 1), drip: t * 2 % 1, jaw: 0.15 * rise(t) })),
  windup: {
    fps: 20,
    frames: [
      ...ease(5, (k) => drawPike({ rise: lerp(1, 0.75, k), coil: k, sway: 0.4 * k, jaw: 0.2 })),
      ...held(drawPike({ rise: 0.75, coil: 1, sway: 0.4, jaw: 0.3, drip: 0.5 }), 3),
      ...ease(5, (k) => drawPike({ rise: lerp(0.75, 1.3, k), coil: lerp(1, 0, k), sway: lerp(0.4, -0.6, k), jaw: k }), back),
      ...held(drawPike({ rise: 1.3, sway: -0.6, jaw: 1, drip: 0.2 }), 4),
      ...ease(3, (k) => drawPike({ rise: lerp(1.3, 1, k), sway: lerp(-0.6, 0, k), jaw: lerp(1, 0.2, k) })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawPike({ apart: 1, eye: 'x', jaw: 0.6 }), FLASH),
      drawPike({ apart: 0.8, eye: 'x', jaw: 0.5, rise: 0.9 }),
      drawPike({ apart: 0.55, eye: 'x', jaw: 0.4, rise: 0.9 }),
      drawPike({ apart: 0.3, eye: 'on', jaw: 0.3 }),
      drawPike({ apart: 0.1, eye: 'on', jaw: 0.2 }),
      drawPike({}),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawPike({ apart: 0.4 * k, eye: 'x', jaw: 0.7 }), out),
      ...ease(8, (k) => drawPike({ flat: k * 0.95, apart: 0.4, eye: 'x', jaw: 0.4, rise: 1 - k * 0.6 }), out),
      ...ease(3, () => drawPike({ flat: 1 })),
      ...ease(4, (k) => dissolve(drawPike({ flat: 1 }), k * 0.85, 19)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawPike({ rise: lerp(1, 0.45, k), eye: 'glad' })),
      ...loop(16, (t) => drawPike({ rise: 0.45, eye: t < 0.5 ? 'glad' : 'shut', bubble: rise(t), sway: swing(t, 1) * 0.3, drip: t })).frames,
    ],
  },
};
