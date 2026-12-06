import { Pix, dissolve, recolour } from './pixKit.js';
import { loop, ease, held, rise, out, inOut } from './animKit.js';

// (draft, 24 Nov 2026) The CLINKER TOAD, 42x34: a big squat toad of the Slag Rivers that sits in the slag
// like a hot bath. Its back has gone hard in the heat: a crust of clinker, grey-black plates, and between
// the plates it cracks red, the fire showing through. Every time it moves the crust cracks somewhere new,
// and it itches as it cools, so it is always shifting about. Gold eyes on two bumps, a wide flat mouth, a
// pale warm throat that puffs out. It catches sparks out of the air the way other toads catch flies.
// Faces left. Idle, its throat puffs, the cracks pulse brighter and dimmer, it blinks; before an attack
// it crouches and the cracks blaze; hit, a plate of crust pops off; beaten, it goes flat and grey and
// cold; spared, it settles into the slag, eyes half shut, warm and pleased.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const CLINKER_TOAD_PALETTE = {
  k: '#0e0a0a',
  d: '#231e1d',
  D: '#3a3230',
  c: '#554a45',
  C: '#7a6c64',
  b: '#6a3a28',
  B: '#9a5a3a',
  r: '#7a1c10',
  R: '#c83a14',
  o: '#ff7a1a',
  y: '#ffd070',
  w: '#fff0c0',
  e: '#e8b020',
  p: '#1a0e0a',
  s: '#2a1812',
};

const W = 42;
const H = 34;

// Where the plates of crust meet: a fixed scatter of points, one plate round each.
const SEEDS = [];
for (let gy = 0; gy < 5; gy++) {
  for (let gx = 0; gx < 8; gx++) {
    const j = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
    const f = j - Math.floor(j);
    SEEDS.push([2 + gx * 5.2 + f * 3, 11 + gy * 4.4 + ((f * 7) % 1) * 2.4]);
  }
}
// The plate a point is on, and whether it's on a crack between two.
function plate(x, y, ox, oy) {
  let d1 = Infinity;
  let d2 = Infinity;
  let cell = -1;
  for (let i = 0; i < SEEDS.length; i++) {
    const dx = x - (SEEDS[i][0] + ox);
    const dy = y - (SEEDS[i][1] + oy);
    const d = dx * dx + dy * dy;
    if (d < d1) { d2 = d1; d1 = d; cell = i; } else if (d < d2) d2 = d;
  }
  return { cell, crack: Math.sqrt(d2) - Math.sqrt(d1) < 1.05 };
}

// The plate knocked off when it's hit (its fire shows where it was).
const POPPED = 19;

// pose: crouch (0..1 squashed down), jump (0..1 up off the ground), puff (0..1 throat out), glow (0 cold,
// 1 cracks red, 2 blazing), tongue (0..1 mouth open, a lick of fire), eye ('on' | 'shut' | 'half' | 'x' |
// 'wide'), pop (a plate off), flat (0..1 gone flat, beaten), dy (whole toad up or down).
function drawToad(pose) {
  const { crouch = 0, jump = 0, puff = 0, glow = 1, tongue = 0, eye = 'on', pop = 0, flat = 0, dy = 0 } = pose;
  const g = new Pix(W, H);
  const up = jump * 5 - dy;
  const bx = 24;
  const by = 23 + crouch * 2 + flat * 4 - up;
  const rx = 14 * (1 + crouch * 0.08 + flat * 0.16);
  const ry = 7.6 * (1 - crouch * 0.18) * (1 - flat * 0.45) + jump * 0.8;
  // The hind leg, a big haunch behind the body, and its foot.
  g.disc(bx + 9, by + 2, 6.5, 5.4 * (1 - flat * 0.4), 'D');
  if (jump > 0.3) {
    g.line(bx + 12, by + 5, bx + 15, by + 10, 'D', 3);
    g.rect(bx + 13, by + 10, 6, 2, 'D');
  } else {
    g.rect(bx + 7, 31, 10, 2, 'D');
  }
  // The body.
  g.disc(bx, by, rx, ry, 'D');
  // The head, out in front, and the bumps the eyes sit on.
  const hx = bx - 12;
  const hy = by - 3 + flat * 2;
  g.disc(hx, hy, 8, 6 * (1 - flat * 0.3), 'D');
  if (flat < 0.8) {
    g.disc(hx - 1, hy - 5 + flat * 2, 3, 2.6, 'D');
    g.disc(hx + 5, hy - 5.5 + flat * 2, 3, 2.6, 'D');
  }
  // The front leg.
  if (jump > 0.3) g.line(hx + 3, hy + 4, hx + 1, hy + 9, 'D', 3);
  else {
    g.line(hx + 3, hy + 4, hx + 1, 31, 'D', 3);
    g.rect(hx - 2, 31, 6, 2, 'D');
  }
  // The belly underneath, warm brown, and the throat.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g.get(x, y) === 'D' && y > by + ry * 0.42 && x > hx - 4 && x < bx + rx - 2) g.set(x, y, 'b');
  if (puff > 0.05) {
    g.disc(hx - 1, hy + 5, 3.5 + puff * 3, 1.8 + puff * 2.6, 'b');
    g.disc(hx - 2, hy + 4.5 + puff, 2 + puff * 2, 1 + puff * 1.6, 'B');
  }
  // The crust: plates of clinker, lighter on top, and the cracks between them glowing.
  const hot = glow > 1.5 ? 'y' : glow > 0.6 ? 'o' : glow > 0.2 ? 'R' : 'd';
  const warm = glow > 1.5 ? 'o' : glow > 0.6 ? 'R' : glow > 0.2 ? 'r' : 'd';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (g.get(x, y) !== 'D') continue;
      const { cell, crack } = plate(x, y, 0, -up);
      if (pop > 0 && cell === POPPED) { g.set(x, y, crack ? warm : (x + y) % 3 ? 'o' : 'R'); continue; }
      if (crack) { g.set(x, y, (x * 3 + y) % 4 ? warm : hot); continue; }
      const top = y < by - ry * 0.35;
      const shade = cell % 3;
      g.set(x, y, shade === 0 ? (top ? 'C' : 'c') : shade === 1 ? (top ? 'c' : 'D') : 'd');
    }
  }
  // The mouth: a long flat line; open, a lick of fire comes off the lip.
  const my = hy + 2;
  if (tongue > 0.05) {
    g.line(hx - 7, my, hx + 4, my + 1, 'p', 1);
    g.line(hx - 7, my + 1, hx + 2, my + 2, 'r', 1);
    const reach = Math.round(tongue * 5);
    for (let i = 0; i <= reach; i++) {
      g.set(hx - 7 - i, my + (i % 2), i < reach - 1 ? 'o' : 'y');
      if (i > 1) g.set(hx - 7 - i, my - 1 + (i % 2), i % 2 ? 'y' : 'R');
    }
  } else {
    g.line(hx - 7, my, hx + 4, my + 1, 'k', 1);
  }
  g.set(hx - 6, hy - 2, 'k');
  // The eyes, gold, with a flat pupil.
  const eyeAt = (ex, ey) => {
    if (flat > 0.8) return;
    if (eye === 'x') { g.set(ex - 1, ey - 1, 'k'); g.set(ex + 1, ey + 1, 'k'); g.set(ex + 1, ey - 1, 'k'); g.set(ex - 1, ey + 1, 'k'); g.set(ex, ey, 'k'); return; }
    if (eye === 'shut') { g.rect(ex - 1, ey, 3, 1, 'k'); return; }
    g.disc(ex, ey, 1.6, 1.4, eye === 'wide' ? 'y' : 'e');
    if (eye === 'half') g.rect(ex - 1, ey - 1, 3, 1, 'c');
    g.rect(ex - 1, ey + (eye === 'half' ? 1 : 0), 2, 1, 'p');
    if (eye === 'wide') g.set(ex + 1, ey - 1, 'w');
  };
  eyeAt(hx - 1, Math.round(hy - 5.5 + flat * 2));
  eyeAt(hx + 5, Math.round(hy - 6 + flat * 2));
  g.outline('k');
  // Its shadow on the slag.
  for (let x = 6; x < 38; x++) if (g.get(x, 33) === '.') g.set(x, 33, 's');
  return g.rows();
}

const FLASH = { d: 'c', D: 'C', c: 'C', C: 'w', b: 'B', B: 'w' };

export const CLINKER_TOAD_SPRITE = drawToad({});

// (draft) How it moves. Idle (8 a second, 2 s): its throat puffs out twice, the cracks pulse brighter on
// each puff, and it blinks. Windup (about 0.9 s): it crouches lower and lower, the cracks blazing, then
// a little hop. Hurt: a plate of crust pops off and the fire shows. Beaten: the glow goes out crack by
// crack, it sags flat and cold, and crumbles. Spared: it sinks back into the slag, eyes half shut.
export const CLINKER_TOAD_ANIM = {
  chips: ['#554a45', '#ff7a1a', '#231e1d'],
  idle: loop(16, (t, i) => drawToad({
    puff: rise((t * 2) % 1),
    glow: 1 + 0.6 * rise((t * 2) % 1),
    crouch: 0.15 * rise((t * 2) % 1),
    eye: i === 11 ? 'shut' : 'on',
  }), 8),
  windup: {
    fps: 16,
    frames: [
      ...ease(7, (k) => drawToad({ crouch: k, glow: 1 + k, eye: 'wide' }), out),
      ...held(drawToad({ crouch: 1, glow: 2, eye: 'wide' }), 3),
      ...ease(4, (k) => drawToad({ jump: Math.sin(Math.PI * k), glow: 2, eye: 'wide' })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawToad({ crouch: 0.6, eye: 'x', pop: 1, glow: 2 }), FLASH),
      drawToad({ crouch: 0.6, eye: 'x', pop: 1, glow: 2 }),
      drawToad({ crouch: 0.3, eye: 'shut', pop: 1, glow: 1.4 }),
      drawToad({ crouch: 0.1, eye: 'on', pop: 1, glow: 1 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawToad({ crouch: k * 0.5, eye: 'wide', glow: 2 - k })),
      ...ease(5, (k) => drawToad({ flat: k, eye: 'x', glow: 1 - k }), inOut),
      ...held(drawToad({ flat: 1, eye: 'x', glow: 0 }), 3),
      ...ease(4, (k) => dissolve(drawToad({ flat: 1, eye: 'x', glow: 0 }), k * 0.85, 13)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(5, (k) => drawToad({ crouch: k * 0.4, eye: 'half', glow: 1 - k * 0.3 })),
      ...loop(16, (t) => drawToad({ crouch: 0.4, eye: 'half', glow: 0.7 + 0.2 * rise(t), puff: 0.4 * rise(t) })).frames,
    ],
  },
};

