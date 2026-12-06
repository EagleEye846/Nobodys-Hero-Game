import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, back, lerp } from './animKit.js';

// (draft, 24 Nov 2026) The WOBBLEPOT, 40x42: a big round-bellied pot from the Kilnworks' last firing, glazed
// a deep sea-green that ran in the kiln, and crazed all over with fine cracks. The fire never quite
// went out inside it: it glows through every crack, orange, and its lid rattles. It has no feet, so it
// gets about by wobbling, rocking round and round on its base like a pot left spinning on the wheel.
// Two eyes are just the brightest cracks. Idle, it wobbles round in a slow circle and its lid lifts and
// drops; before an attack it spins faster and the glow flares; hit, it rings and a shard flies; beaten,
// it falls over and the glow goes out; spared, it settles upright, glowing softly, and stops wobbling.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const WOBBLEPOT_PALETTE = {
  k: '#0c1012',
  d: '#163a3a',
  g: '#226058',
  G: '#3a8a7a',
  h: '#6ab4a2',
  H: '#b8e8d8',
  b: '#6a4a2a',
  B: '#9a7048',
  o: '#c84a14',
  O: '#ff8a2a',
  y: '#ffd070',
  w: '#fff0c0',
  c: '#2a1a12',
};

const W = 40;
const H = 42;

// pose: lean (-1..1, how far it's rocked to a side), lift (0..1 lid up), glow (0 out, 1 normal, 2 flaring),
// eye ('on' | 'shut' | 'x' | 'glad' | 'wide'), fall (0..1 toppled), shard (0..1 a shard knocked out), spin (0..1 phase of
// the pattern going round, for the wobble).
function drawWobblepot(pose) {
  const { lean = 0, lift = 0, glow = 1, eye = 'on', fall = 0, shard = 0, spin = 0, dy = 0 } = pose;
  const g = new Pix(W, H);
  const cx = 20 + Math.round(lean * 3 + fall * 6);
  const base = 39 + dy;
  const tiltPx = (y) => Math.round((base - y) * (lean * 0.12 + fall * 0.55));
  // The belly: a round pot, narrower at the foot and the neck.
  const top = base - 30 + Math.round(fall * 8);
  for (let y = top; y <= base; y++) {
    const k = (y - top) / (base - top);
    const half = k < 0.12 ? 7 : Math.round(7 + 9 * Math.sin(Math.min(1, (k - 0.08) / 0.85) * Math.PI) ** 0.8) - (k > 0.92 ? 2 : 0);
    const x0 = cx - half + tiltPx(y);
    for (let x = x0; x <= x0 + half * 2; x++) {
      const side = (x - x0) / (half * 2);
      g.set(x, y, side < 0.18 ? 'h' : side < 0.45 ? 'G' : side < 0.8 ? 'g' : 'd');
    }
  }
  // The glaze ran in the kiln: drips of pale green down from the shoulder.
  for (let i = 0; i < 5; i++) {
    const x = cx - 10 + i * 5 + Math.round(spin * 5) % 5;
    const y0 = top + 6;
    const len = 4 + ((i * 7) % 5);
    for (let y = y0; y < y0 + len; y++) if (g.get(x + tiltPx(y), y) !== '.') g.set(x + tiltPx(y), y, 'H');
  }
  // The crazing: fine cracks all over, glowing.
  const hot = glow <= 0 ? 'c' : glow > 1 ? 'y' : 'O';
  const warm = glow <= 0 ? 'c' : glow > 1 ? 'O' : 'o';
  const cracks = [[-9, 12, 4, 3], [6, 10, -3, 5], [-4, 20, 5, -2], [8, 22, -4, 4], [-11, 24, 3, 4], [2, 28, 4, -3], [-2, 14, 3, 4]];
  cracks.forEach(([ox, oy, ddx, ddy], i) => {
    const sx = cx + ox + Math.round(((spin + i * 0.13) % 1) * 2);
    const sy = top + oy;
    const steps = Math.max(Math.abs(ddx), Math.abs(ddy));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(sx + (ddx * s) / steps);
      const y = Math.round(sy + (ddy * s) / steps);
      if (g.get(x + tiltPx(y), y) !== '.') g.set(x + tiltPx(y), y, s % 2 ? warm : hot);
    }
  });
  // The rim and the neck.
  const rimY = top - 1;
  g.rect(cx - 8 + tiltPx(rimY), rimY, 17, 2, 'g');
  g.rect(cx - 8 + tiltPx(rimY), rimY, 17, 1, 'h');
  // The glow inside, showing at the mouth when the lid lifts.
  const lidY = rimY - 2 - Math.round(lift * 4);
  if (lift > 0.2 && glow > 0) g.rect(cx - 6 + tiltPx(rimY), rimY - 1, 13, 1, glow > 1 ? 'y' : 'O');
  // The lid: a flat cap with a knob, rattling.
  g.rect(cx - 7 + tiltPx(lidY), lidY, 15, 2, 'B');
  g.rect(cx - 7 + tiltPx(lidY), lidY, 15, 1, 'b');
  g.rect(cx - 1 + tiltPx(lidY), lidY - 2, 3, 2, 'B');
  // The eyes: two cracks brighter than the rest, high on the belly.
  const ey = top + 9;
  const eyes = (x) => {
    const px = x + tiltPx(ey);
    if (eye === 'x') { g.set(px, ey, 'k'); g.set(px + 1, ey + 1, 'k'); g.set(px + 1, ey, 'k'); g.set(px, ey + 1, 'k'); return; }
    if (eye === 'shut') { g.rect(px, ey + 1, 3, 1, glow > 0 ? 'O' : 'c'); return; }
    if (eye === 'glad') { g.set(px, ey + 1, 'O'); g.set(px + 1, ey, 'y'); g.set(px + 2, ey + 1, 'O'); return; }
    g.rect(px, ey, 2, eye === 'wide' ? 3 : 2, glow > 0 ? 'y' : 'c');
    if (glow > 1) g.set(px, ey, 'w');
  };
  eyes(cx - 6);
  eyes(cx + 4);
  // A shard knocked out of its side: a dark hole, the fire showing.
  if (shard > 0) {
    g.rect(cx + 9 + tiltPx(top + 16), top + 15, 3, 3, glow > 0 ? 'O' : 'c');
    g.set(cx + 9 + tiltPx(top + 16), top + 15, 'k');
  }
  // Its foot, rocking on the ground.
  g.rect(cx - 5 + tiltPx(base), base, 11, 1, 'd');
  g.outline('k');
  // A shadow on the ground, under the rock.
  for (let x = 12; x < 28; x++) if (g.get(x, 41) === '.') g.set(x, 41, 'c');
  return g.rows();
}

const FLASH = { g: 'h', G: 'H', d: 'G', B: 'w', b: 'B' };

export const WOBBLEPOT_SPRITE = drawWobblepot({});

// (draft) How it moves. Idle (8 a second, 3 s): it rocks round, side to side twice over, and its lid
// lifts and clacks down on each rock. Windup (about 0.8 s): it rocks faster and faster, the glow
// flaring, then stops dead, leaning back. Hit: it rings, a shard goes, it rocks wildly and settles.
// Beaten: it rocks too far, falls over, rolls a little, and the glow goes out crack by crack. Spared:
// it slows, settles upright, and glows softly, eyes shut.
export const WOBBLEPOT_ANIM = {
  chips: ['#3a8a7a', '#ff8a2a', '#163a3a'],
  idle: loop(24, (t) => drawWobblepot({
    lean: Math.sin(TAU * 2 * t),
    lift: Math.max(0, Math.sin(TAU * 4 * t)),
    spin: t,
    glow: 1,
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(8, (k) => drawWobblepot({ lean: Math.sin(TAU * 3 * k), lift: k > 0.5 ? 1 : 0.5, spin: k * 2, glow: k > 0.5 ? 2 : 1, eye: 'wide' })),
      ...held(drawWobblepot({ lean: -1, lift: 1, glow: 2, eye: 'wide', spin: 0.3 }), 4),
      ...ease(3, (k) => drawWobblepot({ lean: -1 + k, lift: 1 - k, glow: 2, eye: 'wide' })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawWobblepot({ lean: 1, eye: 'x', shard: 1 }), FLASH),
      drawWobblepot({ lean: 1, eye: 'x', shard: 1, lift: 1 }),
      drawWobblepot({ lean: -1, eye: 'x', shard: 1, lift: 1 }),
      drawWobblepot({ lean: 0.6, eye: 'shut', shard: 1 }),
      drawWobblepot({ lean: -0.3, eye: 'shut', shard: 1 }),
      drawWobblepot({ lean: 0, eye: 'on', shard: 1 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawWobblepot({ lean: lerp(0, 1, k), eye: 'wide', glow: 1 }), out),
      ...ease(5, (k) => drawWobblepot({ lean: 1, fall: k, eye: 'x', glow: 1, lift: k }), (k) => k * k),
      ...ease(6, (k) => drawWobblepot({ lean: 1, fall: 1, eye: 'x', glow: k < 0.6 ? 1 : 0, lift: 1 }), inOut),
      ...ease(4, (k) => dissolve(drawWobblepot({ lean: 1, fall: 1, eye: 'x', glow: 0, lift: 1 }), k * 0.85, 11)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(5, (k) => drawWobblepot({ lean: Math.sin(TAU * 2 * k) * (1 - k), eye: 'shut', glow: 1 })),
      ...loop(16, (t) => drawWobblepot({ eye: 'glad', glow: 1, lift: rise(t) * 0.4, dy: 0 })).frames,
    ],
  },
};
