import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, back, lerp } from './animKit.js';

// (draft, 24 Nov 2026) The TINDERWOLF, 56x36, facing left: a lean grey wolf made of packed ash, as if
// the burnt land had stood up on four legs. Its eyes are two live embers, and where its hide has
// cracked (shoulder, flank, along the spine) the cracks glow the same red. Smoke trails off its tail.
// It runs in packs, low and quiet. Idle, it stands with its head low, ribs moving, smoke curling off
// the tail; before an attack it drops into a crouch and its cracks brighten; hit, ash bursts off it and
// it shies; beaten, it slumps and falls apart into a drift of ash with two embers going out in it;
// spared, it sits, lowers its head, and the glow in its cracks goes soft.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const TINDERWOLF_PALETTE = {
  k: '#131012',
  d: '#34302e',
  a: '#55504b',
  A: '#7a756f',
  l: '#a6a19a',
  c: '#a8380e',
  C: '#f07a2a',
  y: '#ffd070',
  e: '#2a0a04',
  m: '#5e5a58',
  w: '#fff0c0',
};

const W = 56;
const H = 36;

// pose: stride (0..1 through a step), crouch (0..1), lunge (0..1, stretched forward), howl (0..1,
// head up, mouth open), glow (0..1, how hot its cracks are), eye ('on' | 'shut' | 'x' | 'glad' | 'wide'),
// slump (0..1, falling apart), sit (0..1).
function drawTinderwolf(pose) {
  const { stride = 0, crouch = 0, lunge = 0, howl = 0, glow = 0.5, eye = 'on', slump = 0, sit = 0 } = pose;
  const g = new Pix(W, H);
  const ground = 33;
  const drop = Math.round(crouch * 4 + slump * 8);
  const reach = Math.round(lunge * 5);
  // The spine: shoulders (left) to hips (right).
  const sx = 20 - reach;
  const sy = 15 + drop;
  const hx = 38 - Math.round(reach * 0.3);
  const hy = 16 + drop + Math.round(sit * 6);
  // The tail, behind: a brush of ash trailing up and back, smoke off its tip.
  const tailLift = 1 - crouch * 0.6 - slump;
  for (let i = 0; i <= 12; i++) {
    const k = i / 12;
    const x = hx + 2 + k * 13;
    const y = hy - 1 - k * (6 * tailLift) + Math.sin(k * 3 + stride * TAU) * 1.2 + (sit * k * 8);
    g.disc(x, y, 2.6 - k * 0.8, 2.2 - k * 0.6, k > 0.75 ? 'A' : 'a');
  }
  // Legs, far pair first (darker), then near. A walking cycle swings them.
  const legs = [
    [sx + 1, 0.5, 'd'], [hx - 1, 0, 'd'],
    [sx + 3, 0, 'a'], [hx + 1, 0.5, 'a'],
  ];
  for (const [lx, phase, c] of legs) {
    const swingX = Math.round(Math.sin((stride + phase) * TAU) * 3 * (1 - crouch) * (1 - sit));
    const top = (lx < 30 ? sy : hy) + 4;
    const kneeY = Math.round(lerp(top, ground, 0.5));
    const footX = lx + swingX - Math.round(lunge * 3);
    const kneeX = lx + Math.round(swingX * 0.4) + (lx > 30 ? 2 : -1);
    if (sit > 0.5 && lx > 30) {
      g.line(lx, top, lx - 3, ground - 1, c, 2.6);
    } else {
      g.line(lx, top, kneeX, kneeY, c, 2.6);
      g.line(kneeX, kneeY, footX, ground - 1, c, 2);
    }
    g.rect(footX - 2, ground - 1, 3, 1, c === 'd' ? 'd' : 'A');
  }
  // The body: a lean barrel, deep at the chest, tucked at the belly.
  g.line(sx, sy, hx, hy, 'a', 9);
  g.disc(sx + 1, sy + 2, 6, 5.5, 'a');
  g.disc(hx, hy, 5, 4.5, 'a');
  // Ribs showing, and the belly tucked up.
  g.line(sx + 6, sy + 5, hx - 4, hy + 3, 'd', 2);
  for (let i = 0; i < 4; i++) g.line(sx + 5 + i * 2, sy - 1, sx + 6 + i * 2, sy + 3, 'm');
  // Its back, lit along the top, ash lying in a ruff over the shoulders.
  g.line(sx - 1, sy - 4, hx, hy - 4, 'A', 2);
  for (let i = 0; i < 6; i++) g.set(sx - 2 + i * 2, sy - 6 + (i % 2), 'l');
  // The cracks in its hide, glowing.
  const crack = glow > 0.6 ? 'C' : 'c';
  g.line(sx + 2, sy - 2, sx + 5, sy + 2, crack);
  g.line(sx + 5, sy + 2, sx + 4, sy + 4, 'c');
  g.line(hx - 6, hy - 2, hx - 3, hy + 1, crack);
  g.line(hx - 3, hy + 1, hx - 1, hy, 'c');
  g.line(sx + 9, sy - 3, sx + 13, sy - 3, 'c');
  if (glow > 0.85) { g.set(sx + 3, sy, 'y'); g.set(hx - 4, hy, 'y'); }
  // Neck and head: low and forward, or thrown up for the howl.
  const headX = sx - 7 - reach + Math.round(howl * 3);
  const headY = sy - 1 + Math.round(crouch * 2) - Math.round(howl * 9) + Math.round(slump * 3);
  g.line(sx, sy, headX + 4, headY + 1, 'a', 6);
  g.disc(headX + 2, headY, 4.5, 3.6, 'a');
  // The long snout, pointing left (up and left in the howl).
  const snX = headX - 7 + Math.round(howl * 3);
  const snY = headY + 1 - Math.round(howl * 4);
  g.line(headX, headY, snX, snY, 'a', 3.4);
  g.set(snX - 1, snY, 'k');
  // Jaw: open in the howl (and a little in the lunge).
  const jaw = Math.max(howl, lunge * 0.6);
  if (jaw > 0.2) {
    g.line(headX, headY + 2, snX + 1, snY + 1 + Math.round(jaw * 3), 'd', 2);
    g.line(headX - 1, headY + 1, snX + 2, snY + 1 + Math.round(jaw * 1.5), 'e');
    if (jaw > 0.6) g.set(headX - 2, headY + 1, 'C');
  } else g.line(headX, headY + 1, snX + 1, snY + 1, 'd');
  // Ears: two sharp points, laid back in the crouch.
  const earBack = Math.round(crouch * 2 + slump * 2);
  for (const off of [0, 3]) {
    g.line(headX + 2 + off, headY - 3, headX + 3 + off + earBack, headY - 7 + earBack, 'A', 2);
    g.set(headX + 3 + off + earBack, headY - 7 + earBack, 'l');
  }
  // The eye: an ember.
  const ex = headX - 1;
  const ey = headY - 1;
  if (eye === 'x') { g.set(ex, ey, 'e'); g.set(ex + 1, ey + 1, 'e'); g.set(ex + 1, ey, 'e'); g.set(ex, ey + 1, 'e'); }
  else if (eye === 'shut') g.rect(ex, ey + 1, 2, 1, 'e');
  else if (eye === 'glad') { g.rect(ex, ey, 2, 1, 'c'); }
  else {
    g.rect(ex, ey, 2, 1, eye === 'wide' ? 'w' : 'y');
    g.set(ex, ey + 1, 'C');
  }
  g.outline('k');
  // Smoke off the tail tip (outside the outline).
  return g.rows();
}

// The ash it leaves: a low drift, two embers dimming in it.
function ashDrift(k) {
  const g = new Pix(W, H);
  g.disc(28, 32, 15, 2.5, 'a');
  g.disc(27, 31, 11, 1.6, 'A', ['a']);
  for (let i = 0; i < 8; i++) g.set(16 + i * 3, 30 + (i % 2), 'l');
  if (k < 0.6) { g.set(18, 31, k < 0.3 ? 'y' : 'C'); g.set(21, 31, k < 0.3 ? 'y' : 'c'); }
  g.outline('k');
  return dissolve(g.rows(), Math.max(0, k - 0.2), 11);
}

const FLASH = { a: 'A', d: 'a', A: 'l', c: 'C', C: 'y', e: 'w' };

export const TINDERWOLF_SPRITE = drawTinderwolf({ stride: 0.25, glow: 0.5 });

// (draft) How it moves. Idle (8 a second, 3 s): it paces on the spot, head low, the glow in its cracks
// slowly rising and falling; it blinks once. Windup (about 0.8 s): it drops into a crouch, the cracks go
// white-hot, then it stretches forward, jaw open. Hit: ash bursts off it and it shies back. Beaten: its
// legs go, it slumps, and it falls apart into a drift of ash, two embers going out in it. Spared: it
// sits, lowers its head, and the glow goes soft.
export const TINDERWOLF_ANIM = {
  chips: ['#7a756f', '#a6a19a', '#f07a2a'],
  idle: loop(24, (t, i) => drawTinderwolf({
    stride: (t * 2) % 1,
    glow: 0.35 + 0.4 * rise(t),
    eye: i === 17 ? 'shut' : 'on',
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(5, (k) => drawTinderwolf({ crouch: k, glow: 0.5 + k * 0.5, eye: 'on' })),
      ...held(drawTinderwolf({ crouch: 1, glow: 1, eye: 'wide' }), 4),
      ...ease(4, (k) => drawTinderwolf({ crouch: 1 - k, lunge: k, glow: 1, eye: 'wide' }), back),
      ...held(drawTinderwolf({ lunge: 1, glow: 0.9, eye: 'on' }), 3),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawTinderwolf({ crouch: 0.4, eye: 'x', glow: 1 }), FLASH),
      drawTinderwolf({ crouch: 0.6, eye: 'x', glow: 0.9 }),
      drawTinderwolf({ crouch: 0.5, eye: 'shut', glow: 0.7 }),
      drawTinderwolf({ crouch: 0.2, eye: 'on', glow: 0.6 }),
      drawTinderwolf({ eye: 'on', glow: 0.5 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawTinderwolf({ howl: k * 0.6, glow: 1, eye: 'wide' }), out),
      ...ease(6, (k) => drawTinderwolf({ howl: 0.6 - k * 0.6, slump: k, glow: 1 - k * 0.6, eye: 'x' })),
      ...ease(6, (k) => ashDrift(k)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(5, (k) => drawTinderwolf({ sit: k, glow: 0.5 - k * 0.3, eye: 'on' })),
      ...loop(16, (t) => drawTinderwolf({ sit: 1, glow: 0.2 + 0.1 * rise(t), eye: t > 0.5 && t < 0.6 ? 'shut' : 'glad', stride: 0 })).frames,
    ],
  },
};
