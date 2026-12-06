import { Pix, flash, shift } from './ch5Kit.js';
import { TAU, loop, ease, held, out, inOut, inn, linear, lerp } from './animKit.js';

// The MOONJELLY, 34x38: a big, soft, drifting jellyfish the blue-white of
// moonlight on water, with a four-leaf ring glowing in its bell, long
// trailing tendrils and a sleepy, faintly pleased face. It drifts and pulses
// without hurry. Its battle clips (MOONJELLY_ANIM, see `anim` in
// src/battle/battleScene.js): the bell breathes in and out while the
// tendrils sway; before an attack it squeezes hard and the tendrils flare;
// hit, it flinches and flashes; beaten, the bell sags, swells up tight and
// pops; spared, it glows warm and its eyes close happily.
// Drawn from a pose (see src/data/art/ch5Kit.js).
export const MOONJELLY_PALETTE = {
  k: '#1f2750',
  b: '#b4cdf5',
  B: '#86a4e6',
  d: '#5f7ccc',
  w: '#f2f8ff',
  p: '#e0c4f6',
  P: '#b890e4',
  e: '#232a5a',
  t: '#a4c0f0',
  T: '#7694dc',
  g: '#fff4c4',
  m: '#f6a8c8',
};

// Poses: pulse (0..1 how squeezed the bell is), sway (tendril phase), eyes
// ('open' | 'blink' | 'happy' | 'dead'), flare (tendrils spread), sink (px
// the whole thing has sagged), glow (sparkle), sag (bell flattened).
function draw(pose = {}) {
  const { pulse = 0, sway = 0, eyes = 'open', flare = 0, sink = 0, glow = 0, sag = 0 } = pose;
  const p = new Pix(34, 38);
  const cx = 17;
  const bellTop = 3 + sink;
  const ry = 10 - pulse * 2.5 - sag * 3;
  const rx = 13 + pulse * 1.2 + sag * 2;
  const cy = bellTop + ry;
  const rimY = Math.round(cy + ry * 0.3);

  // Tendrils first, behind the bell.
  const roots = [[7, 0], [12, 0.8], [22, 2.1], [27, 3]];
  roots.forEach(([rx0, ph], i) => {
    const out = (i < 2 ? -1 : 1) * flare * 3;
    const len = 36 - sink * 0.2 - (i % 2) * 5 - sag * 5;
    for (let y = rimY; y < len; y++) {
      const k = (y - rimY) / (len - rimY);
      const x = rx0 + Math.sin(sway + ph + y * 0.38) * (1.4 + k * 1.9) + out * k;
      p.set(x, y, k > 0.6 ? 'T' : 't');
      p.set(x + 1, y, 'T');
    }
  });
  // Oral arms: thicker, frilly, pink-lilac.
  for (const [rx0, ph] of [[14, 0.4], [20, 2.4]]) {
    for (let y = rimY; y < 31 - sag * 5; y++) {
      const k = (y - rimY) / 16;
      const x = rx0 + Math.sin(sway * 1.1 + ph + y * 0.5) * (1 + k * 1.4) + (rx0 < 17 ? -1 : 1) * flare * 2 * k;
      p.set(x, y, 'p');
      p.set(x + 1, y, y % 3 === 0 ? 'P' : 'p');
      p.set(x - 1, y, y % 4 === 0 ? 'P' : '.');
    }
  }

  // The bell: a dome with a scalloped rim.
  const bell = new Pix(34, 38);
  bell.ellipse(cx, cy, rx + 1, ry + 1, 'k');
  bell.ellipse(cx, cy, rx, ry, 'b');
  bell.ellipse(cx + 1, cy + 2, rx - 2, ry - 3, 'B', ['b']);
  bell.ellipse(cx - 1, cy - 1.5, rx - 4, ry - 5, 'b');
  bell.rect(0, rimY + 1, 34, 12, '.');
  p.stamp(bell.rows(), 0, 0);
  p.rect(cx - rx - 1, rimY + 1, 2 * rx + 3, 1, 'k');
  for (let i = 0; i < 7; i++) {
    const sx = cx - rx + 2 + (i * (2 * rx - 4)) / 6;
    p.ellipse(sx, rimY + 0.5, 2, 1.2, 'k');
    p.ellipse(sx, rimY, 1.6, 0.8, 'd');
  }
  // The moon-ring in its bell: four little loops.
  const gy = cy - 1;
  for (const [ox, oy] of [[-3.2, -1.6], [3.2, -1.6], [-2.4, 2], [2.4, 2]]) {
    p.ellipse(cx + ox, gy + oy, 1.9, 1.5, 'P');
    p.ellipse(cx + ox, gy + oy - 0.3, 1.2, 0.8, 'p');
  }
  // A shine.
  p.ellipse(cx - 7, cy - ry + 3.4, 3, 1.2, 'w');
  p.set(cx - 9, cy - ry + 5, 'w');
  p.set(cx - 10, cy - ry + 6, 'w');
  // The face.
  const ey = Math.round(cy + ry * 0.45);
  for (const ex of [cx - 5, cx + 5]) {
    if (eyes === 'blink') p.rect(ex - 1, ey, 3, 1, 'e');
    else if (eyes === 'happy') { p.set(ex - 1, ey, 'e'); p.set(ex, ey - 1, 'e'); p.set(ex + 1, ey, 'e'); }
    else if (eyes === 'dead') { p.set(ex - 1, ey - 1, 'e'); p.set(ex + 1, ey + 1, 'e'); p.set(ex + 1, ey - 1, 'e'); p.set(ex - 1, ey + 1, 'e'); }
    else { p.rect(ex - 1, ey - 1, 3, 3, 'e'); p.set(ex - 1, ey - 1, 'w'); }
    if (eyes !== 'dead') p.set(ex + 2, ey + 1, 'm');
  }
  p.rect(cx - 1, ey + 2, 3, 1, 'e');
  if (eyes === 'happy') { p.set(cx - 2, ey + 1, 'e'); p.set(cx + 2, ey + 1, 'e'); }
  // Moon sparkles.
  const sparks = [[3, 5], [30, 8], [32, 22], [2, 20]];
  sparks.forEach(([sx, sy], i) => {
    if ((glow + i) % 2) return;
    p.set(sx, sy, 'g');
    p.set(sx - 1, sy, 'g');
    p.set(sx + 1, sy, 'g');
    p.set(sx, sy - 1, 'g');
    p.set(sx, sy + 1, 'g');
  });
  return p.outline('k').rows();
}

// The outline pass above also rims the tendrils; that's the look.
// (draft) How it moves, at 8 frames a second. A jellyfish swims in beats: the
// bell squeezes quickly, rises a pixel on the push, then opens out slowly and
// sinks back while the tendrils trail behind on their own slower wave. The
// sparkles twinkle in turn and it blinks once, sleepily, near the end.
const beat = (t) => (t < 0.25 ? inOut(t / 0.25) : 1 - inOut((t - 0.25) / 0.75));
const IDLE = loop(24, (t, i) => draw({
  pulse: beat(t),
  sink: -Math.round(beat((t + 0.92) % 1)),
  sway: TAU * t,
  glow: Math.floor(t * 6) % 2,
  eyes: i === 17 || i === 18 ? 'blink' : 'open',
}), 8);

export const MOONJELLY_SPRITE = draw({ pulse: 0, sway: 0, glow: 0 });

// Windup: it opens wide and slow (a breath in, the tendrils drifting in),
// then squeezes hard all at once, rising, and the tendrils flare out and
// hold there, crackling with sparkle, before it eases off.
const WINDUP = [
  ...ease(3, (k) => draw({ pulse: lerp(0, -0.4, k), sway: 0.3 * k, sink: Math.round(k), glow: 0 })),
  ...ease(3, (k) => draw({ pulse: lerp(-0.4, 1, k), sway: 0.3 + 0.8 * k, flare: 1.4 * k, sink: Math.round(lerp(1, -1, k)), glow: 1 }), out),
  ...ease(4, (k) => draw({ pulse: 1, sway: 1.1 + 1.2 * k, flare: 1.4, sink: -1, glow: Math.floor(k * 4) % 2 }), linear),
  ...ease(4, (k) => draw({ pulse: lerp(1, 0, k), sway: 2.3 + 1 * k, flare: lerp(1.4, 0, k), sink: Math.round(lerp(-1, 0, k)), glow: 0 })),
];

// Hurt: knocked aside with a flash, the bell squashed, the tendrils still
// going the old way and swinging after it, then it rocks back into place.
const HURT = [
  flash(shift(draw({ pulse: 1, flare: 1 }), 2, 0)),
  shift(draw({ pulse: 1, flare: 0.6, eyes: 'blink', sway: 1 }), 2, 1),
  shift(draw({ pulse: 0.8, flare: 0.3, eyes: 'blink', sway: 1.8 }), 2, 1),
  shift(draw({ pulse: 0.5, flare: 0.1, sway: 2.4 }), 1, 0),
  shift(draw({ pulse: 0.2, sway: 2.9 }), 1, 0),
  draw({ pulse: 0, sway: 3.3 }),
];

export const MOONJELLY_ANIM = {
  chips: ['#b4cdf5', '#e0c4f6', '#f2f8ff', '#86a4e6'],
  idle: IDLE,
  windup: { fps: 20, frames: WINDUP },
  hurt: { fps: 12, frames: HURT },
  // Beaten, it sags and sinks, the tendrils going limp, then swells up round
  // and tight, trembling, flashes, and pops (the burst of rings and slime is
  // its `feel` in src/data/enemies/moonjelly.js).
  death: {
    fps: 10,
    frames: [
      ...ease(5, (k) => draw({ pulse: lerp(1, 0, k), sag: lerp(0.2, 0.7, k), eyes: 'dead', sink: Math.round(lerp(0, 3, k)), sway: 1 + k * 1.2 }), out),
      ...held(draw({ pulse: 0, sag: 0.7, eyes: 'dead', sink: 3, sway: 2.3 }), 2),
      ...ease(5, (k) => draw({ pulse: lerp(0, -1.4, k), sag: lerp(0.7, 0.05, k), eyes: 'dead', sink: Math.round(lerp(3, 0, k)), sway: 2.4 + k * 0.8, glow: Math.floor(k * 3) % 2 }), inn),
      draw({ pulse: -1.4, sag: 0, eyes: 'dead', sink: 0, sway: 3.2, glow: 1 }),
      shift(draw({ pulse: -1.45, sag: 0, eyes: 'dead', sink: 0, sway: 3.2 }), 1, 0),
      draw({ pulse: -1.5, sag: 0, eyes: 'dead', sink: 0, sway: 3.2, glow: 1 }),
      flash(draw({ pulse: -1.5, sag: 0, eyes: 'dead', sink: 0, sway: 3.2 })),
      flash(draw({ pulse: -1.6, sag: 0, eyes: 'dead', sink: 0, sway: 3.2 })),
    ],
  },
  // Spared: it closes its eyes happily and floats in slow, warm beats, the
  // sparkles all coming on round it.
  spared: {
    fps: 8,
    frames: [
      ...ease(3, (k) => draw({ eyes: k > 0.4 ? 'happy' : 'open', pulse: 0, sway: k, glow: 0 })),
      ...loop(14, (t) => draw({ eyes: 'happy', pulse: beat(t) * 0.8, sink: -Math.round(beat((t + 0.9) % 1)), sway: 1 + TAU * t, glow: Math.floor(t * 7) % 2 })).frames,
    ],
  },
};
