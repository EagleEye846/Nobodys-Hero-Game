import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, lerp, out, inOut } from './animKit.js';

// (draft, 24 Nov 2026) The FUG, 36x34: a creature of trapped smoke from the Flint Pits. It drifted down a
// shaft a hundred years ago and never found the way out. A slow, lumpy cloud the size of a sheep, grey
// going black at the edges, curling over and over itself; two embers for eyes, deep in it, and somewhere
// under them a mouth that only shows when it coughs. Which is often. Idle, it rolls slowly and its edges
// curl; before an attack it draws in, and in, going small and dark; hit, it blows apart in tatters and
// slowly comes back together; beaten, it coughs once more and thins away to nothing, the two embers last;
// spared, it drifts up and up, thin and pale and pleased, like smoke that's found a chimney.
export const FUG_PALETTE = {
  k: '#0c0a0a',
  d: '#24201e',
  D: '#3a3532',
  g: '#5a5450',
  G: '#7e7770',
  w: '#a8a29a',
  W: '#c9c4bc',
  e: '#ff9a40',
  E: '#ffd070',
  r: '#c84a14',
};

const W = 36;
const H = 34;

// pose: curl (0..1 round, the lobes turning), puff (0..1 swollen), draw (0..1 drawn in small and dark),
// burst (0..1 blown apart), cough (0..1 the mouth open and soot out), thin (0..1 fading to wisps), rise
// (0..1 drifting up, pale), eye ('on' | 'shut' | 'x' | 'glad').
function drawFug(pose) {
  const { curl = 0, puff = 0, draw = 0, burst = 0, cough = 0, thin = 0, rise: up = 0, eye = 'on' } = pose;
  const g = new Pix(W, H);
  const cx = W / 2;
  const cy = 19 - Math.round(up * 6);
  const size = (1 + puff * 0.15) * (1 - draw * 0.3) * (1 - thin * 0.35);
  const pale = up > 0.3;
  const shade = (c) => (pale ? { d: 'g', D: 'G', g: 'w', G: 'W', w: 'W' }[c] ?? c : draw > 0.5 ? { g: 'D', G: 'g', w: 'G' }[c] ?? c : c);
  // Lobes of smoke round a middle, each turning, the ones behind darker.
  const lobes = 7;
  for (let i = 0; i < lobes; i++) {
    const a = curl * TAU + (i / lobes) * TAU;
    const spread = (9 + burst * 6) * size;
    const lx = cx + Math.cos(a) * spread;
    const ly = cy + Math.sin(a) * spread * 0.62;
    const r = (6 + (i % 3)) * size * (1 - burst * 0.35);
    if (thin > 0.6 && i % 2) continue;
    const back = Math.sin(a) < -0.2;
    g.disc(lx, ly, r, r * 0.85, shade(back ? 'd' : 'D'));
    g.disc(lx - 1, ly - 1, r * 0.7, r * 0.6, shade(back ? 'D' : 'g'));
    if (!back) g.disc(lx - 2, ly - 2, r * 0.35, r * 0.3, shade('G'));
  }
  if (burst < 0.6) {
    g.disc(cx, cy, 8 * size, 6.5 * size, shade('D'));
    g.disc(cx - 1, cy - 1, 6 * size, 4.5 * size, shade('g'));
    g.disc(cx - 3, cy - 3, 2.5 * size, 1.5 * size, shade('w'));
  }
  // Tatters, if it's blown apart, and wisps rising when it's thinning or going up.
  if (burst > 0) for (let i = 0; i < 6; i++) g.set(cx + Math.cos(i * 1.7) * (16 * burst + 4), cy + Math.sin(i * 1.7) * (10 * burst + 2), shade('g'));
  if (thin > 0 || up > 0) for (let i = 0; i < 4; i++) g.set(cx - 6 + i * 4 + Math.round(Math.sin(curl * TAU + i) * 2), cy - 12 - i % 2 * 2, shade('G'));
  // The eyes: two embers, deep in it.
  const ey = cy - 2;
  for (const s of [-1, 1]) {
    const ex = cx + s * 3;
    if (eye === 'on') { g.rect(ex - 1, ey - 1, 2, 2, 'e'); g.set(ex - 1, ey - 1, 'E'); }
    else if (eye === 'glad') { g.set(ex - 1, ey, 'e'); g.set(ex, ey - 1, 'E'); g.set(ex + 1, ey, 'e'); }
    else if (eye === 'x') { g.set(ex - 1, ey - 1, 'r'); g.set(ex, ey, 'r'); g.set(ex - 1, ey, 'k'); }
    else g.line(ex - 1, ey, ex + 1, ey, 'r');
  }
  // The mouth, only when it coughs, and the soot coming out of it.
  if (cough > 0) {
    const m = Math.round(cough * 3);
    g.disc(cx, cy + 4, 2 + m * 0.6, 1 + m * 0.5, 'k');
    for (let i = 0; i < 4; i++) g.set(cx - 4 - i * 3 * cough, cy + 4 + (i % 2 ? 1 : -1), i % 2 ? 'd' : 'k');
  }
  g.outline('k');
  return g.rows();
}

const FLASH = { d: 'g', D: 'G', g: 'w', G: 'W' };

export const FUG_SPRITE = drawFug({});

export const FUG_ANIM = {
  chips: ['#3a3532', '#7e7770', '#ff9a40'],
  idle: loop(16, (t, i) => drawFug({ curl: t * 0.5, puff: rise(t) * 0.6, eye: i === 10 ? 'shut' : 'on', cough: i === 14 ? 0.8 : i === 15 ? 0.4 : 0 }), 8),
  windup: {
    fps: 14,
    frames: [
      ...ease(6, (k) => drawFug({ curl: k * 0.3, draw: k, eye: 'on' })),
      ...held(drawFug({ curl: 0.3, draw: 1, eye: 'shut' }), 2),
      ...ease(4, (k) => drawFug({ curl: 0.3 + k * 0.2, draw: lerp(1, 0, k), puff: k, cough: k, eye: 'on' }), out),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawFug({ burst: 0.6, eye: 'x' }), FLASH),
      drawFug({ burst: 0.9, curl: 0.1, eye: 'x' }),
      drawFug({ burst: 0.6, curl: 0.2, eye: 'x' }),
      drawFug({ burst: 0.3, curl: 0.3, eye: 'shut', cough: 0.6 }),
      drawFug({ burst: 0.1, curl: 0.4, eye: 'shut' }),
      drawFug({ curl: 0.5, eye: 'on' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawFug({ cough: k, puff: k * 0.5, eye: 'x' })),
      ...ease(6, (k) => drawFug({ curl: k * 0.5, thin: k, eye: 'x' }), out),
      ...ease(6, (k) => dissolve(drawFug({ curl: 0.5, thin: 1, eye: 'shut' }), k * 0.9, 21), inOut),
    ],
  },
  spared: {
    fps: 8,
    frames: loop(12, (t) => drawFug({ curl: t, rise: 0.4 + rise(t) * 0.2, thin: 0.3, eye: 'glad', puff: swing(t) * 0.2 })).frames,
  },
};
