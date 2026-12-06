import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, back, lerp } from './animKit.js';

// (draft) The FURZEPIG, 44x30, facing left: a hedgehog of the burnt heath (furze is
// gorse, and "furze-pig" is the old heath name for a hedgehog). Its spines are
// stems of burnt gorse, black and woody, and here and there one has kept its
// flower, yellow as an ember. A brown snub face, a black nose that never stops
// working, two beady eyes. Idle, it snuffles at the ash and its spines breathe;
// before an attack it ducks its head and bristles, the flowers flaring; hit, it
// half curls up and comes out again; beaten, it curls into a ball for good and
// the flowers go out one by one; spared, it uncurls and snuffles at you.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const FURZEPIG_PALETTE = {
  k: '#0e0b0c',
  c: '#231d1d',
  C: '#3e3434',
  s: '#625650',
  f: '#6e5040',
  F: '#9a7458',
  h: '#c49a76',
  n: '#141012',
  w: '#fff4e0',
  y: '#ffc83a',
  Y: '#ffeb94',
  o: '#d8701a',
  e: '#ff8c1a',
  g: '#8d8781',
  G: '#b4aea6',
};

const W = 44;
const H = 30;

// pose: bristle (spine length, 1 normal), curl (0 out walking, 1 a tight ball),
// sniff (nose up/down, -1..1), dy (bob), headDy (head ducked down), eye ('on' |
// 'shut' | 'wide' | 'x' | 'glad'), bloom (0 flowers out, 1 lit, 2 flaring),
// sway (phase of the flowers nodding), step (0..1 leg phase), gone (0..1 of the
// flowers gone out, for its death).
function drawFurzepig(pose) {
  const {
    bristle = 1, curl = 0, sniff = 0, dy = 0, headDy = 0, eye = 'on', bloom = 1, sway = 0, step = 0, gone = 0,
  } = pose;
  const g = new Pix(W, H);
  const bx = lerp(25, 23, curl);
  const by = lerp(19, 18.5, curl) + dy;
  const rx = lerp(13.5, 10.5, curl);
  const ry = lerp(8.5, 10, curl);
  // Legs: four little dark stubs (tucked away as it curls).
  if (curl < 0.7) {
    const lift = (i) => Math.round(Math.max(0, Math.sin(TAU * (step + i * 0.5))) * 1.4);
    for (const [i, lx] of [[0, 15], [1, 20], [1, 29], [0, 34]]) {
      g.rect(lx + curl * 4, by + ry - 2 - lift(i), 2, Math.max(1, 3 - curl * 2), 'n');
    }
  }
  // The spines: burnt gorse stems, swept back, over the top of it (all round when curled).
  const from = lerp(-172, -180, curl) * (Math.PI / 180);
  const to = lerp(28, 180, curl) * (Math.PI / 180);
  const N = Math.round(lerp(22, 30, curl));
  const sweep = lerp(0.55, 0.25, Math.min(1, Math.max(0, (bristle - 1) * 3))) * (1 - curl * 0.6);
  const tips = [];
  for (let i = 0; i < N; i++) {
    const a = from + ((to - from) * (i + 0.5)) / N;
    const len = (6 + (i % 3) * 1.6) * bristle * (curl > 0.5 ? 0.8 : 1);
    const x0 = bx + Math.cos(a) * rx * 0.8;
    const y0 = by + Math.sin(a) * ry * 0.8;
    const d = a + sweep;
    const x1 = x0 + Math.cos(d) * (len + rx * 0.25);
    const y1 = y0 + Math.sin(d) * (len + ry * 0.25);
    // (Not into the ground.)
    if (y1 > by + ry + 1 && curl < 0.5) continue;
    g.line(x0, y0, x1, y1, i % 2 ? 'c' : 'C', 1);
    g.line(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, 'c', 2);
    // A side thorn partway up some of them.
    if (i % 3 === 1) g.set((x0 + x1 * 2) / 3 + Math.cos(d - 1.2) * 1.4, (y0 + y1 * 2) / 3 + Math.sin(d - 1.2) * 1.4, 'C');
    g.set(x1, y1, 's');
    if (i % 4 === 2) tips.push({ x: x1, y: y1, i });
  }
  // The body under the spines: the dark mass, with brown showing low down.
  g.disc(bx, by, rx, ry, 'c');
  g.disc(bx + 1, by - 2, rx - 2, ry - 3, 'C', ['c']);
  if (curl < 0.6) g.disc(bx - 2, by + ry * 0.55, rx * 0.8, ry * 0.4, 'f', ['c', 'C']);
  // Ash settled on its back.
  for (const [ax, ay] of [[-4, -6], [2, -7], [6, -5], [-1, -4], [8, -2]]) {
    if (g.get(bx + ax, by + ay) !== '.') g.set(bx + ax, by + ay, ax % 4 ? 'g' : 'G');
  }
  // The face (it tucks it in as it curls).
  if (curl < 0.65) {
    const hx = 12 + curl * 9;
    const hy = 20 + dy + headDy + curl * 3;
    g.disc(hx, hy, 6.2, 5, 'f');
    g.disc(hx - 1, hy - 1.5, 4, 2.6, 'F', ['f']);
    // The snout, tapering to the nose.
    const nx = hx - 8 + curl * 4;
    const ny = hy + 2 + sniff;
    g.line(hx - 3, hy + 1, nx + 1, ny, 'f', 3);
    g.line(hx - 3, hy, nx + 1, ny - 1, 'F', 1);
    g.rect(nx - 1, ny - 1, 2, 2, 'n');
    g.set(nx - 1, ny - 1, 's');
    // A round ear.
    g.disc(hx + 3, hy - 4.5, 1.4, 1.2, 'F');
    g.set(hx + 3, hy - 4.5, 'f');
    // The eye.
    const ex = hx - 2;
    const ey = hy - 1;
    if (eye === 'on') { g.rect(ex, ey, 2, 2, 'n'); g.set(ex, ey, 'w'); }
    else if (eye === 'wide') { g.rect(ex - 1, ey - 1, 3, 3, 'n'); g.set(ex - 1, ey - 1, 'w'); g.set(ex + 1, ey + 1, 'e'); }
    else if (eye === 'shut') g.line(ex - 1, ey + 1, ex + 1, ey + 1, 'n');
    else if (eye === 'glad') { g.set(ex - 1, ey + 1, 'n'); g.set(ex, ey, 'n'); g.set(ex + 1, ey + 1, 'n'); }
    else { g.set(ex - 1, ey - 1, 'n'); g.set(ex + 1, ey + 1, 'n'); g.set(ex + 1, ey - 1, 'n'); g.set(ex - 1, ey + 1, 'n'); g.set(ex, ey, 'n'); }
    // Pale cheek fur.
    g.set(hx + 1, hy + 2, 'h');
    g.set(hx - 1, hy + 3, 'F');
  } else {
    // Only the tip of its nose shows out of the ball.
    g.rect(bx - rx + 1, by + ry * 0.5, 2, 2, 'f');
    g.set(bx - rx, by + ry * 0.5 + 1, 'n');
  }
  g.outline('k');
  // The gorse flowers still on it, nodding (going out one by one at the end).
  tips.forEach(({ x, y, i }, n) => {
    if (gone > 0 && ((n * 5) % tips.length) / tips.length < gone) { g.set(x, y, 'g'); return; }
    const nod = Math.round(Math.sin(sway + i) * 0.8);
    const fx = x + nod;
    const fy = y - 1;
    if (bloom <= 0) { g.set(fx, fy, 'o'); return; }
    g.rect(fx, fy, 2, 2, 'y');
    g.set(fx, fy + 1, 'o');
    g.set(fx + 1, fy, bloom > 1 ? 'w' : 'Y');
    if (bloom > 1) { g.set(fx - 1, fy, 'e'); g.set(fx + 2, fy + 1, 'e'); g.set(fx, fy - 1, 'Y'); }
  });
  return g.rows();
}

const FLASH = { c: 'G', C: 'G', f: 'h', F: 'w', s: 'w' };

export const FURZEPIG_SPRITE = drawFurzepig({});

// (draft) How it moves. Idle (8 a second, 3 s): its nose works up and down
// all the time, twice as fast as it breathes; the spines lift a little on each
// breath and the gorse flowers nod; it shuffles a foot and blinks. Windup
// (about 0.8 s): head down, a snort, then it bristles out past full with a
// snap, the flowers flaring, and holds there glaring. Hit: it flinches into
// half a ball, then peeps back out. Beaten: it curls up tight, rocks once, and
// the flowers go out one by one. Spared: it uncurls, the flowers come out,
// and it snuffles at you, eyes shut, pleased.
export const FURZEPIG_ANIM = {
  chips: ['#231d1d', '#ffc83a', '#6e5040'],
  idle: loop(24, (t, i) => drawFurzepig({
    bristle: 1 + 0.06 * rise(t),
    sniff: Math.round(swing(t, 4)),
    sway: TAU * 2 * t,
    dy: -Math.round(rise(t) * 0.8),
    step: i >= 8 && i < 14 ? (i - 8) / 6 : 0,
    eye: i === 19 || i === 20 ? 'shut' : 'on',
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(4, (k) => drawFurzepig({ headDy: Math.round(2 * k), bristle: lerp(1, 0.9, k), sniff: 1, eye: 'wide', dy: Math.round(k) })),
      ...ease(5, (k) => drawFurzepig({ headDy: 2, bristle: lerp(0.9, 1.4, k), bloom: k > 0.4 ? 2 : 1, sway: k * 2, sniff: -1, eye: 'wide', dy: -Math.round(k) }), back),
      ...held(drawFurzepig({ headDy: 2, bristle: 1.4, bloom: 2, sway: 2, eye: 'wide', dy: -1 }), 4),
      ...ease(3, (k) => drawFurzepig({ headDy: Math.round(2 - k), bristle: lerp(1.4, 1.15, k), bloom: 2, sway: 2 + k, eye: 'wide', dy: -Math.round(1 - k) })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawFurzepig({ curl: 0.6, bristle: 1.2, eye: 'x' }), FLASH),
      drawFurzepig({ curl: 0.6, bristle: 1.2, eye: 'x', dy: 1 }),
      drawFurzepig({ curl: 0.5, bristle: 1.15, eye: 'x', dy: 1 }),
      drawFurzepig({ curl: 0.35, bristle: 1.1, eye: 'shut' }),
      drawFurzepig({ curl: 0.15, bristle: 1.05, eye: 'shut' }),
      drawFurzepig({ curl: 0, bristle: 1, eye: 'on', sniff: 1 }),
      drawFurzepig({ curl: 0, bristle: 1, eye: 'on' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(5, (k) => drawFurzepig({ curl: k, bristle: lerp(1, 1.1, k), eye: 'x', bloom: 1 }), out),
      ...ease(4, (k) => drawFurzepig({ curl: 1, bristle: 1.1, dy: Math.round(Math.sin(k * Math.PI)), bloom: 1 }), inOut),
      ...ease(8, (k) => drawFurzepig({ curl: 1, bristle: lerp(1.1, 0.95, k), bloom: 1, gone: k, dy: 1 }), (k) => k),
      ...ease(4, (k) => dissolve(drawFurzepig({ curl: 1, bristle: 0.95, bloom: 0, gone: 1, dy: 1 }), k * 0.85, 9)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawFurzepig({ curl: 0.5 * (1 - k), eye: 'shut', bloom: 1 })),
      ...loop(16, (t) => drawFurzepig({ eye: 'glad', bloom: 2, sniff: Math.round(swing(t, 4)), sway: TAU * t, dy: -Math.round(rise(t)), bristle: 0.92 })).frames,
    ],
  },
};
