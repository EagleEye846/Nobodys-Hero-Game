import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, lerp, out, inOut } from './animKit.js';

// (draft, 24 Nov 2026) The GUSTLING, 34x36: a little whirlwind of ash off the High Downs, about knee
// high, spinning on a point. Somewhere in the middle of it, two round eyes and a grin, which go round
// with it and keep coming back to the front. It giggles. It never stops turning: idle it leans and
// wanders; before an attack it winds itself up tight and tall; hit, it puffs out into a cloud and pulls
// itself back together; beaten, it unwinds and falls as a little heap of ash with the eyes on top, which
// blink and go out; spared, it spins slowly and happily, flinging a few harebell petals it picked up.
export const GUSTLING_PALETTE = {
  k: '#1a1816',
  c: '#4a4642',
  C: '#6e6a64',
  g: '#8b8782',
  G: '#a6a29b',
  w: '#d6d2ca',
  W: '#f2eee6',
  e: '#141210',
  y: '#ffd070',
  b: '#6a8ac8',
  B: '#3e5a9a',
};

const W = 34;
const H = 36;

// pose: spin (0..1 round), lean (-1..1, the top swaying), tall (1 normal, 1.3 wound up), puff (0..1 blown
// apart), eye ('on' | 'shut' | 'x' | 'glad'), grin (0 shut, 1 open), fall (0..1 slumped into a heap),
// petals (0..1, for the spared turn).
function drawGustling(pose) {
  const { spin = 0, lean = 0, tall = 1, puff = 0, eye = 'on', grin = 1, fall = 0, petals = 0 } = pose;
  const g = new Pix(W, H);
  const baseY = H - 3;
  const top = baseY - Math.round(28 * tall * (1 - fall * 0.85));
  const rows = baseY - top;
  // Rings of streaming ash, narrow at the point and wide at the top, each turning.
  for (let i = 0; i <= rows; i++) {
    const k = i / Math.max(1, rows);
    const y = baseY - i;
    const r = lerp(1.5, 11 + puff * 5, Math.pow(k, 0.8)) * (1 + fall * 1.2 * (1 - k));
    const cx = W / 2 + lean * 5 * k * k + Math.sin(spin * TAU + k * 5) * (1 + puff * 2);
    const phase = spin * TAU * 2 + k * 9;
    for (let s = 0; s < 3; s++) {
      const a = phase + (s * TAU) / 3;
      const x0 = cx + Math.cos(a) * r;
      const x1 = cx + Math.cos(a + 0.9) * r;
      const front = Math.sin(a + 0.45) > 0;
      g.line(Math.min(x0, x1), y, Math.max(x0, x1), y, front ? (i % 3 === 0 ? 'G' : 'g') : 'C');
    }
    if (i % 4 === 1 && puff < 0.6) g.set(cx + Math.cos(phase) * r * 0.6, y, 'w');
    if (puff > 0 && i % 2 === 0) g.set(cx + Math.cos(phase * 3) * (r + 3 * puff), y - 1, 'G');
  }
  // Grit flung out of the rim.
  for (let n = 0; n < 5; n++) {
    const a = spin * TAU * 3 + n * 1.3;
    const y = top + 3 + n * 3;
    g.set(W / 2 + lean * 4 + Math.cos(a) * (13 + puff * 6), y, n % 2 ? 'C' : 'g');
  }
  // The face, riding round on the front of it near the top.
  const fy = Math.round(top + rows * 0.32 + fall * 6);
  const fx = Math.round(W / 2 + lean * 3 + Math.sin(spin * TAU) * 2);
  if (puff < 0.7) {
    for (const s of [-1, 1]) {
      const ex = fx + s * 3;
      if (eye === 'on') { g.rect(ex - 1, fy - 1, 2, 3, 'e'); g.set(ex - 1, fy - 1, 'W'); }
      else if (eye === 'shut') g.line(ex - 1, fy, ex + 1, fy, 'e');
      else if (eye === 'glad') { g.set(ex - 1, fy, 'e'); g.set(ex, fy - 1, 'e'); g.set(ex + 1, fy, 'e'); }
      else { g.set(ex - 1, fy - 1, 'e'); g.set(ex + 1, fy + 1, 'e'); g.set(ex + 1, fy - 1, 'e'); g.set(ex - 1, fy + 1, 'e'); }
    }
    if (grin > 0) { g.line(fx - 3, fy + 3, fx + 3, fy + 3, 'e'); g.set(fx - 4, fy + 2, 'e'); g.set(fx + 4, fy + 2, 'e'); if (grin > 0.5) g.rect(fx - 2, fy + 4, 5, 1, 'c'); }
    else g.line(fx - 1, fy + 3, fx + 1, fy + 3, 'e');
  }
  if (petals > 0) {
    for (let n = 0; n < 4; n++) {
      const a = petals * TAU + n * 1.6;
      g.set(W / 2 + Math.cos(a) * 14, top + 6 + n * 4 + Math.sin(a) * 2, n % 2 ? 'b' : 'B');
    }
  }
  g.outline('k');
  return g.rows();
}

const FLASH = { c: 'G', C: 'w', g: 'W', G: 'W' };

export const GUSTLING_SPRITE = drawGustling({});

export const GUSTLING_ANIM = {
  chips: ['#8b8782', '#d6d2ca', '#4a4642'],
  idle: loop(16, (t, i) => drawGustling({ spin: t * 2, lean: swing(t, 1) * 0.6, tall: 1 + rise(t * 2) * 0.04, eye: i === 11 ? 'shut' : 'on', grin: i % 8 < 5 ? 1 : 0.6 }), 12),
  windup: {
    fps: 18,
    frames: [
      ...ease(6, (k) => drawGustling({ spin: k * 2, tall: lerp(1, 1.3, k), lean: -k * 0.5, eye: 'on', grin: 1 })),
      ...held(drawGustling({ spin: 0.25, tall: 1.3, lean: -0.5, eye: 'on', grin: 1 }), 2),
      ...ease(4, (k) => drawGustling({ spin: 0.25 + k * 2, tall: lerp(1.3, 1.1, k), lean: lerp(-0.5, 0.6, k), eye: 'on', grin: 1 }), out),
    ],
  },
  hurt: {
    fps: 14,
    frames: [
      recolour(drawGustling({ puff: 0.8, eye: 'x' }), FLASH),
      drawGustling({ puff: 0.9, spin: 0.3, eye: 'x' }),
      drawGustling({ puff: 0.6, spin: 0.6, eye: 'x' }),
      drawGustling({ puff: 0.3, spin: 0.9, eye: 'shut' }),
      drawGustling({ puff: 0.1, spin: 1.2, eye: 'on', grin: 0 }),
      drawGustling({ spin: 1.5, eye: 'on' }),
    ],
  },
  death: {
    fps: 9,
    frames: [
      ...ease(8, (k) => drawGustling({ spin: k * 1.5, fall: k, tall: lerp(1, 0.9, k), eye: 'x', grin: 0 }), out),
      ...ease(4, (k) => drawGustling({ spin: 1.5, fall: 1, eye: k < 0.5 ? 'on' : 'shut', grin: 0 }), inOut),
      ...ease(5, (k) => dissolve(drawGustling({ spin: 1.5, fall: 1, eye: 'shut', grin: 0 }), k * 0.85, 13)),
    ],
  },
  spared: {
    fps: 9,
    frames: loop(16, (t) => drawGustling({ spin: t, tall: 0.95, eye: 'glad', grin: 1, petals: t, lean: swing(t) * 0.3 })).frames,
  },
};
