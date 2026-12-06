import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, lerp } from './animKit.js';

// (draft, 24 Nov 2026) The PUFFSCALE, 46x34, facing left: a squat black lizard of the Breathing Hills,
// scaled like a pine cone, with a big loose throat-sac of rusty orange under its chin. It fills the sac
// the way a smith works a bellows and lets the air out hot. Idle, it sits low on four stubby legs, the
// sac slowly filling and emptying, its tail curling; before an attack it gulps itself up round as a ball,
// spines up, sac glowing; hit, it squeaks out a puff and goes flat for a moment; beaten, it lets all its
// air out at once and spins off like a let-go balloon, into a heap of loose scales; spared, it settles
// and puffs one small happy ring.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const PUFFSCALE_PALETTE = {
  k: '#120d0c',
  d: '#231c1a',
  s: '#352d2a',
  S: '#4c413c',
  h: '#6e605a',
  r: '#6a2410',
  o: '#b4481a',
  O: '#e8803a',
  y: '#ffd070',
  w: '#fff0c0',
  e: '#1a0e0a',
  g: '#8b8782',
};

const W = 46;
const H = 34;

// pose: puff (0..1, how full it is), sac (0..1, the throat-sac alone), dy (bob), mouth (0..1 open),
// eye ('on' | 'shut' | 'x' | 'glad' | 'wide'), tail (-1..1 curl), squash (0..1, flattened),
// shed (0..1, scales knocked loose), spin (radians, only for the death).
function drawPuffscale(pose) {
  const { puff = 0, sac = puff, dy = 0, mouth = 0, eye = 'on', tail = 0, squash = 0, shed = 0 } = pose;
  const g = new Pix(W, H);
  const ground = 31;
  const by = Math.round(21 - puff * 3 + dy + squash * 3);
  const bx = 26;
  const rx = 11 + puff * 4 + squash * 3;
  const ry = Math.max(3, 6 + puff * 5 - squash * 3);
  // The tail, behind: a thick curl from the rump up and over.
  const tx = bx + rx - 2;
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    const x = tx + k * 8;
    const y = by + 2 - Math.sin(k * Math.PI * (0.9 + tail * 0.3)) * (5 + tail * 2) - k * 3;
    g.disc(x, y, 2.4 - k * 1.4, 2.4 - k * 1.4, k < 0.5 ? 's' : 'd');
  }
  // Legs: four stubs with splayed toes.
  if (squash < 0.8) {
    for (const [lx, back] of [[bx - 8, 0], [bx - 3, 1], [bx + 5, 0], [bx + 10, 1]]) {
      const top = by + Math.round(ry * 0.6);
      g.rect(Math.round(lx), top, 3, ground - top, back ? 'd' : 's');
      g.rect(Math.round(lx) - 1, ground - 1, 5, 1, back ? 'd' : 'S');
    }
  }
  // The body: a round of scales, darker underneath.
  g.disc(bx, by, rx, ry, 's');
  g.disc(bx + 1, by + ry * 0.45, rx - 1, ry * 0.55, 'd', ['s']);
  g.disc(bx - 1, by - ry * 0.35, rx - 3, ry * 0.45, 'S', ['s']);
  // Scales like a pine cone: little arcs in rows, lighter at their tips.
  for (let row = -2; row <= 2; row++) {
    for (let col = -4; col <= 4; col++) {
      const x = bx + col * 3 + (row % 2 ? 1.5 : 0);
      const y = by + row * 2.6;
      if (((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 > 0.75) continue;
      if (shed > 0 && ((col * 7 + row * 3 + 20) % 5) / 5 < shed) { g.set(x, y, 'k'); continue; }
      g.set(x, y, 'h');
      g.set(x + 1, y + 1, 'd');
    }
  }
  // Spines along its back, standing up as it fills.
  const spines = 7;
  for (let i = 0; i < spines; i++) {
    const a = Math.PI * (1.15 + (i / (spines - 1)) * 0.7);
    const sx = bx + Math.cos(a) * rx;
    const sy = by + Math.sin(a) * ry;
    const len = 1 + Math.round(puff * 3);
    g.line(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len - 1, 'h');
  }
  // The head, low and wide, on the left.
  const hx = bx - rx + 1;
  const hy = by + 1 - Math.round(puff * 1);
  g.disc(hx, hy, 6, 4.4, 's');
  g.disc(hx - 1, hy - 1.5, 5, 2.4, 'S', ['s']);
  g.disc(hx - 5, hy + 0.5, 2.6, 2.6, 's');
  // The throat-sac, under its chin: the bellows.
  const sr = 3 + sac * 6;
  const sy = hy + 3 + sac * 3;
  g.disc(hx + 2, sy, sr, 2 + sac * 4.5, 'o');
  g.disc(hx + 1, sy - (1 + sac * 1.5), sr * 0.7, 1 + sac * 1.8, 'O', ['o']);
  g.disc(hx + 3, sy + 1 + sac * 2.5, sr * 0.8, 1 + sac * 1.4, 'r', ['o']);
  if (sac > 0.55) {
    // Full, it glows: a hot heart in it, and the skin stretched thin.
    g.disc(hx + 2, sy, sr * 0.35, 1.4 + sac, 'y', ['o', 'O']);
    for (const [ax, ay] of [[-3, -1], [3, 1], [0, 3]]) g.set(hx + 2 + ax * sac, sy + ay * sac, 'O');
  }
  // Its mouth: a long line from the snout; open, a dark gap with heat in it.
  const mx = hx - 7;
  const my = hy + 1;
  if (mouth > 0.2) {
    const open = Math.round(1 + mouth * 2);
    g.rect(mx, my, 6, open, 'e');
    g.rect(mx + 1, my + open - 1, 3, 1, mouth > 0.6 ? 'O' : 'r');
  } else g.line(mx, my, mx + 5, my + 1, 'e');
  // Nostril.
  g.set(mx + 1, my - 2, 'e');
  // The eye: ember-yellow, up on the side of the head.
  const ex = hx - 2;
  const ey = hy - 2;
  if (eye === 'x') { g.set(ex, ey, 'e'); g.set(ex + 1, ey + 1, 'e'); g.set(ex + 1, ey, 'e'); g.set(ex, ey + 1, 'e'); }
  else if (eye === 'shut') g.rect(ex, ey + 1, 3, 1, 'e');
  else if (eye === 'glad') { g.rect(ex, ey, 3, 1, 'e'); g.set(ex - 1, ey + 1, 'e'); g.set(ex + 3, ey + 1, 'e'); }
  else {
    g.rect(ex, ey, 3, 2, 'y');
    g.set(ex + (eye === 'wide' ? 1 : 0), ey + (eye === 'wide' ? 0 : 1), 'e');
    if (eye === 'wide') g.set(ex + 1, ey - 1, 'y');
    g.rect(ex - 1, ey - 1, 5, 1, 'S');
  }
  g.outline('k');
  return g.rows();
}

// A few loose scales lying where it was (the end of the death).
function scaleHeap(k) {
  const g = new Pix(W, H);
  for (let i = 0; i < 14; i++) {
    const x = 10 + ((i * 17) % 26) + Math.round(Math.sin(i) * 2);
    const y = 29 + (i % 3);
    g.rect(x, y, 2, 1, i % 3 ? 's' : 'h');
  }
  g.outline('k');
  return dissolve(g.rows(), k, 5);
}

const FLASH = { s: 'h', d: 'S', S: 'h', o: 'O', r: 'o', e: 'w' };

export const PUFFSCALE_SPRITE = drawPuffscale({ puff: 0.2, sac: 0.35 });

// (draft) How it moves. Idle (8 a second, 4 s): the sac slowly fills and empties like a bellows, the
// body rising a little with it; its tail curls; it blinks once. Windup (about 0.9 s): one huge gulp, round
// as a ball, spines up, the sac glowing, then mouth open. Hit: a squeak of air out, flat for a moment.
// Beaten: it lets everything out at once and spins about, then lies as a heap of loose scales.
// Spared: it settles low, eyes shut, and puffs out one little happy breath.
export const PUFFSCALE_ANIM = {
  chips: ['#4c413c', '#e8803a', '#8b8782'],
  idle: loop(32, (t, i) => drawPuffscale({
    puff: 0.15 + 0.15 * rise(t),
    sac: 0.2 + 0.45 * rise(t),
    dy: -Math.round(rise(t)),
    tail: swing(t, 2) * 0.6,
    eye: i === 22 || i === 23 ? 'shut' : 'on',
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(6, (k) => drawPuffscale({ puff: lerp(0.2, 1, k), sac: lerp(0.3, 1, k), dy: -Math.round(k * 2), eye: 'wide', tail: -k })),
      ...held(drawPuffscale({ puff: 1, sac: 1, dy: -2, eye: 'wide', tail: -1 }), 5),
      ...ease(4, (k) => drawPuffscale({ puff: 1 - k * 0.3, sac: 1 - k * 0.4, dy: -2 + Math.round(k * 2), mouth: k, eye: 'on', tail: -1 + k }), out),
      ...held(drawPuffscale({ puff: 0.7, sac: 0.6, mouth: 1, eye: 'on' }), 3),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawPuffscale({ puff: 0.3, sac: 0.2, mouth: 1, eye: 'x' }), FLASH),
      drawPuffscale({ puff: 0, sac: 0, squash: 0.6, mouth: 1, eye: 'x' }),
      drawPuffscale({ puff: 0, sac: 0, squash: 0.8, mouth: 0.5, eye: 'shut' }),
      drawPuffscale({ puff: 0, sac: 0.1, squash: 0.4, eye: 'shut' }),
      drawPuffscale({ puff: 0.1, sac: 0.2, squash: 0.1, eye: 'on' }),
      drawPuffscale({ puff: 0.2, sac: 0.35, eye: 'on' }),
    ],
  },
  death: {
    fps: 10,
    frames: [
      ...ease(4, (k) => drawPuffscale({ puff: 0.3 + k * 0.7, sac: 0.4 + k * 0.6, eye: 'wide', dy: -Math.round(k * 2) })),
      ...ease(8, (k) => drawPuffscale({ puff: 1 - k, sac: 1 - k, mouth: 1, eye: 'x', dy: -Math.round(swing(k, 3) * 3) - 2, tail: swing(k, 4), shed: k * 0.6 }), (k) => k),
      ...ease(4, (k) => drawPuffscale({ puff: 0, sac: 0, squash: 0.5 + k * 0.5, eye: 'x', shed: 0.6 + k * 0.4 })),
      ...ease(5, (k) => scaleHeap(k * 0.9)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawPuffscale({ puff: 0.2 - k * 0.1, sac: 0.35 - k * 0.2, eye: 'shut', squash: k * 0.2 })),
      ...loop(16, (t) => drawPuffscale({ puff: 0.1 + 0.1 * rise(t), sac: 0.15 + 0.3 * rise(t), mouth: t > 0.45 && t < 0.65 ? 0.4 : 0, eye: 'glad', squash: 0.2, tail: swing(t) * 0.4 })).frames,
    ],
  },
};
