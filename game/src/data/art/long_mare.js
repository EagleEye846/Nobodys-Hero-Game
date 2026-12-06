import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, lerp, out, inOut, back } from './animKit.js';

// (draft, 24 Nov 2026) THE LONG MARE: the great white horse cut into the turf of the hillside facing the
// Watch, long before the town, and scoured clean by the folk every few years so she could be seen for
// miles. The ash buried her and nobody came. Uncovered, she gets up out of the hill: no body at all, only
// the lines, white chalk cut through green turf, the way she was drawn: a long sweep of a back, a beaked
// head with one round eye, legs that are four separate strokes, a tail flung out behind. Where she
// gallops, the turf comes with her. Proud, lonely, furious.
//
// Battle sprite 82x47 (124x70 until 29 Nov 2026) (her lines on a patch of the hill). THE WHOLE HILL (her second phase): the turf
// behind her darkens to storm-green, ash streams off her, the eye burns white. Overworld frames for her
// scenes (rising out of the hill, galloping off) are LONG_MARE_OW_*_SPRITES, 72x40.
export const LONG_MARE_PALETTE = {
  k: '#1a1c16',
  d: '#2e3a26',
  t: '#3e5a32',
  T: '#5a7a42',
  u: '#7a9a56',
  c: '#a8a397',
  C: '#c8c4b8',
  w: '#e8e4d8',
  W: '#fbf8ee',
  a: '#8b8782',
  A: '#b8b4ad',
  e: '#141210',
  f: '#ffe8a0',
};
export const LONG_MARE_OW_PALETTE = LONG_MARE_PALETTE;
export const LONG_MARE_OW_RISE_PALETTE = LONG_MARE_PALETTE;
export const LONG_MARE_OW_LIE_PALETTE = LONG_MARE_PALETTE;

// pose: t (0..1 through a stride), rise (0 lying flat in the hill, 1 up), rear (0..1 head and forelegs up),
// turf (0 none .. 1 a full patch of hill behind her), storm (0..1: THE WHOLE HILL), eye ('on' | 'shut' |
// 'x' | 'glow'), ash (0..1 drift still on her lines), gone (0..1 lines fading back into the hill).
function drawMare(pose, size = 'battle') {
  const { t = 0, rise: up = 1, rear = 0, turf = 0, storm = 0, eye = 'on', ash = 0, gone = 0 } = pose;
  const big = size === 'battle';
  // (29 Nov 2026, Patrick: "wtf is that") In battle she was 124x70, twice that on the stage: off the side of it.
  // Now two thirds of that (82x47).
  const Wd = big ? 82 : 72;
  const Ht = big ? 47 : 40;
  const s = big ? 0.66 : 0.58;
  const g = new Pix(Wd, Ht);
  const X = (x) => x * s + (big ? 2 : 1);
  // Lying in the hill, her lines are pressed flat towards the ground (y 56); up, as drawn.
  const Y = (y) => (56 + (y - 56) * lerp(0.25, 1, up)) * s + (big ? 2 : 1);
  const th = big ? 3 : 2.6;
  // The hill behind: a rounded patch of turf.
  if (turf > 0) {
    const rx = (big ? 40 : 35) * turf;
    const ry = (big ? 20 : 17) * turf * lerp(0.5, 1, up);
    const cy = Ht - ry - 1;
    g.disc(Wd / 2, cy, rx, ry, storm > 0.5 ? 'd' : 't');
    g.disc(Wd / 2, cy - ry * 0.15, rx * 0.92, ry * 0.8, storm > 0.5 ? 't' : 'T', [storm > 0.5 ? 'd' : 't']);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU;
      g.set(Wd / 2 + Math.cos(a) * rx * 0.8, cy + Math.sin(a) * ry * 0.7, storm > 0.5 ? 'T' : 'u');
    }
  }
  const line = (x0, y0, x1, y1, c = 'w', w = th) => g.line(X(x0), Y(y0), X(x1), Y(y1), c, w);
  const bob = Math.sin(t * TAU * 2) * 1.5;
  const ry = -rear * 10;
  // Legs first (behind the body line): four separate strokes, swinging through the stride.
  const leg = (hx, hy, phase, len, fore) => {
    const a = Math.sin((t + phase) * TAU) * 0.55 + (fore ? -rear * 0.9 : 0);
    const kx = hx + Math.sin(a) * len * 0.55;
    const ky = hy + Math.cos(a) * len * 0.5;
    const fx = kx + Math.sin(a * 1.6 + (fore ? 0.6 : -0.4)) * len * 0.5;
    const fy = ky + Math.cos(a * 0.8) * len * 0.5;
    line(hx, hy, kx, ky);
    line(kx, ky, fx, fy, 'w', th - 1);
  };
  leg(38, 34 + bob + ry * 0.6, 0, 26, true);
  leg(46, 34 + bob + ry * 0.4, 0.5, 26, true);
  leg(86, 34 + bob, 0.25, 26, false);
  leg(94, 32 + bob, 0.75, 24, false);
  // The back: one long sweep, rump to withers.
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    pts.push([lerp(98, 34, k), 30 + bob - Math.sin(k * Math.PI) * 7 + ry * k * k]);
  }
  for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'w', th + 1);
  // The belly line under it, thinner, not quite meeting.
  for (let i = 2; i < 20; i++) {
    const k = i / 24;
    const k2 = (i + 1) / 24;
    line(lerp(94, 38, k), 35 + bob - Math.sin(k * Math.PI) * 3 + ry * k * k, lerp(94, 38, k2), 35 + bob - Math.sin(k2 * Math.PI) * 3 + ry * k2 * k2, 'C', th - 1);
  }
  // Neck up to the head, and the beaked head, long and flat.
  const nx = 34;
  const ny = 26 + bob + ry;
  const hx = 18 - rear * 2;
  const hy = 12 + bob + ry * 1.3;
  line(nx, ny, hx + 6, hy + 2, 'w', th + 1);
  line(hx + 8, hy, hx - 8, hy + 3, 'w', th);
  line(hx - 8, hy + 3, hx - 12, hy + 7, 'w', th - 1);
  // The mane: three short strokes off the neck.
  for (let m = 0; m < 3; m++) line(nx - 4 - m * 4, ny - 4 - m * 4, nx - m * 4 + 2, ny - 10 - m * 4, 'C', 2);
  // Ears.
  line(hx + 6, hy - 1, hx + 9, hy - 7, 'w', 2);
  // The eye: a round ring of chalk with turf in the middle.
  const ex = X(hx + 1);
  const ey = Y(hy + 1);
  if (eye === 'shut') g.line(ex - 2, ey, ex + 2, ey, 'e');
  else if (eye === 'x') { g.line(ex - 2, ey - 2, ex + 2, ey + 2, 'e'); g.line(ex - 2, ey + 2, ex + 2, ey - 2, 'e'); }
  else {
    g.disc(ex, ey, big ? 2.4 : 2, big ? 2.4 : 2, 'W');
    g.disc(ex, ey, big ? 1.2 : 0.9, big ? 1.2 : 0.9, eye === 'glow' || storm > 0.5 ? 'f' : 't');
  }
  // The tail, flung out behind in two strokes.
  const tw = Math.sin(t * TAU) * 4;
  line(98, 30 + bob, 110, 22 + bob + tw * 0.5, 'w', th);
  line(110, 22 + bob + tw * 0.5, 120, 26 + bob + tw, 'C', th - 1);
  // Ash still lying on her lines (before she's scoured), and streaming off her in the storm.
  if (ash > 0 || storm > 0) {
    const n = Math.round((big ? 42 : 30) * Math.max(ash, storm * 0.6));
    for (let i = 0; i < n; i++) {
      const x = Math.floor(((i * 37) % 97) * (Wd / 97));
      const y = Math.floor(((i * 53) % 61) * (Ht / 61));
      const here = g.get(x, y);
      if (here === 'w' || here === 'C' || here === 'W') g.set(x, y, i % 3 ? 'a' : 'A');
      else if (storm > 0.3 && here !== '.' && i % 4 === 0) g.set(x + Math.round(storm * 3), y - 1, 'A');
    }
  }
  if (gone > 0) return dissolve(g.outline('k').rows(), gone, 31);
  g.outline('k');
  return g.rows();
}

const FLASH = { t: 'u', T: 'u', d: 'T', C: 'W', w: 'W' };

export const LONG_MARE_SPRITE = drawMare({});
export const LONG_MARE_STORM_SPRITE = drawMare({ storm: 1, eye: 'glow' });
// (29 Nov 2026, Patrick: "i dont like the green blob") No patch of turf behind her in battle: only her lines.
export const LONG_MARE_SPARED_LAST = drawMare({ rise: 0.2, eye: 'shut' });

const anim = (storm) => ({
  chips: ['#e8e4d8', storm ? '#2e3a26' : '#5a7a42', '#a8a397'],
  // A gallop that goes nowhere: the hill comes with her.
  idle: loop(16, (t) => drawMare({ t, storm: storm ? 1 : 0, eye: storm ? 'glow' : 'on' }), 12),
  windup: {
    fps: 16,
    frames: [
      ...ease(5, (k) => drawMare({ t: k * 0.3, rear: k, storm: storm ? 1 : 0, eye: storm ? 'glow' : 'on' }), back),
      ...held(drawMare({ t: 0.3, rear: 1, storm: storm ? 1 : 0, eye: 'glow' }), 3),
      ...ease(4, (k) => drawMare({ t: 0.3 + k * 0.4, rear: 1 - k, storm: storm ? 1 : 0, eye: storm ? 'glow' : 'on' }), out),
    ],
  },
  hurt: {
    fps: 14,
    frames: [
      recolour(drawMare({ t: 0.1, rear: 0.4, eye: 'x', storm: storm ? 1 : 0 }), FLASH),
      drawMare({ t: 0.12, rear: 0.5, eye: 'x', storm: storm ? 1 : 0, ash: 0.3 }),
      drawMare({ t: 0.15, rear: 0.3, eye: 'shut', storm: storm ? 1 : 0, ash: 0.15 }),
      drawMare({ t: 0.2, eye: 'on', storm: storm ? 1 : 0 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(6, (k) => drawMare({ t: 0.2, rise: 1 - k * 0.8, eye: 'shut', storm: storm ? 1 - k : 0 }), inOut),
      ...held(drawMare({ rise: 0.2, eye: 'shut' }), 4),
      ...ease(5, (k) => drawMare({ rise: 0.2, eye: 'shut', gone: k * 0.6 })),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(6, (k) => drawMare({ t: 0.2, rise: 1 - k * 0.8, eye: 'on', storm: 0 }), inOut),
      ...held(drawMare({ rise: 0.2, eye: 'shut' }), 6),
    ],
  },
});

export const LONG_MARE_ANIM = anim(false);
export const LONG_MARE_STORM_ANIM = anim(true);

// Overworld: galloping across the hill (her scenes), lying in it (the moment she lies back down), and
// getting up out of it, frame by frame.
export const LONG_MARE_OW_SPRITES = Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`f${i}`, drawMare({ t: i / 6, turf: 0 }, 'ow')]));
export const LONG_MARE_OW_RISE_SPRITES = Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`f${i}`, drawMare({ t: 0, rise: i / 7, turf: 0, ash: Math.max(0, 0.6 - i / 7), eye: i < 3 ? 'shut' : 'on' }, 'ow')]));
export const LONG_MARE_OW_LIE_SPRITES = { f0: drawMare({ rise: 0, turf: 0, eye: 'shut' }, 'ow'), f1: drawMare({ rise: 0.04, turf: 0, eye: 'shut' }, 'ow') };
