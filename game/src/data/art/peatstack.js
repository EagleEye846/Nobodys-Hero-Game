import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, inn, back, lerp } from './animKit.js';

// (draft) The PEATSTACK, 36x40: a round stack of cut peat turfs, built up in
// courses like the turf stack by a cottage door, that caught when the heath
// burned and has been smouldering inside ever since. Peat does that: it can
// burn under the ground for years. A low dark doorway at the bottom with two
// ember eyes in it, the cracks between the turfs glowing, smoke going up from
// the top. Idle, it smoulders, the glow breathing in the cracks and smoke
// curling off; before an attack its top turf lifts like a lid and the fire
// shows; hit, it jolts and a crack flares; beaten, the courses slump and slide
// and the glow goes out; spared, it settles and sends up one thin, tidy
// thread of smoke, the way a fire does when it is properly banked.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const PEATSTACK_PALETTE = {
  k: '#100b09',
  d: '#2a1c14',
  p: '#46301f',
  P: '#664831',
  h: '#85633f',
  e: '#ff8c1a',
  E: '#ffd25e',
  r: '#a8401a',
  y: '#fff4c8',
  g: '#8d8781',
  G: '#b4aea6',
  w: '#d8d2c8',
};

const W = 36;
const H = 40;
const CX = 18;
const BASE = 35;
const WIDTHS = [27, 25, 22, 18, 12];

// pose: lean (the top leaning over, + to the left), squash (0..1), glow (0 out,
// 1 smouldering, 2 blazing), breath (0..1, the glow in the cracks swelling),
// eye ('on' | 'flare' | 'x' | 'soft' | 'out'), lid (0 shut, 1 the top turf lifted
// right up), smoke (0..1, where the smoke curls are on their way up), thread
// (smoke as one thin straight line, banked), slump (0..1 its courses sliding
// down for its death), step (-1, 0, 1: which foot is up).
function drawStack(pose) {
  const {
    lean = 0, squash = 0, glow = 1, breath = 0, eye = 'on', lid = 0, smoke = 0, thread = false, slump = 0, step = 0,
  } = pose;
  const g = new Pix(W, H);
  const crack = glow <= 0 ? 'd' : breath > 0.6 || glow > 1 ? 'e' : 'r';
  const hot = glow > 1 ? 'E' : 'e';
  // Two turf feet.
  if (slump < 0.5) {
    g.rect(CX - 9, BASE + 1 - (step < 0 ? 1 : 0), 6, 3, 'p');
    g.rect(CX - 9, BASE + 1 - (step < 0 ? 1 : 0), 6, 1, 'P');
    g.rect(CX + 3, BASE + 1 - (step > 0 ? 1 : 0), 6, 3, 'p');
    g.rect(CX + 3, BASE + 1 - (step > 0 ? 1 : 0), 6, 1, 'P');
  }
  const courseH = 5 - squash;
  const tops = [];
  WIDTHS.forEach((w0, L) => {
    const w = w0 + squash * 2 + slump * L * 1.5;
    const off = lean * L * 0.5 + slump * (L % 2 ? 1 : -1) * L * 1.4;
    let top = BASE - (L + 1) * courseH + slump * L * 3.2;
    if (L === WIDTHS.length - 1) top -= lid * 5;
    const left = Math.round(CX - w / 2 + off);
    const right = Math.round(CX + w / 2 + off);
    const y = Math.round(top);
    // The course of turfs, laid like brickwork.
    g.rect(left, y, right - left, Math.round(courseH), 'p');
    g.line(left, y, right - 1, y, 'P');
    g.line(left + 1, y + Math.round(courseH) - 1, right - 1, y + Math.round(courseH) - 1, 'd');
    for (let x = left + 3 + (L % 2) * 3; x < right - 2; x += 6) {
      for (let j = 1; j < Math.round(courseH); j++) g.set(x, y + j, j === 2 ? crack : 'd');
      g.set(x + 1, y, 'h');
    }
    // A little ash lying along each course.
    g.set(left + 2 + ((L * 5) % 7), y, 'g');
    g.set(right - 3 - ((L * 3) % 5), y, 'G');
    tops.push({ y, left, right, off });
  });
  // Under the lid, when it lifts: the fire.
  if (lid > 0.2) {
    const t = tops[tops.length - 2];
    const lidY = tops[tops.length - 1].y + Math.round(courseH);
    for (let x = t.left + 3; x < t.right - 3; x++) for (let y = lidY; y < t.y; y++) g.set(x, y, (x + y) % 3 ? hot : 'y');
  }
  // The doorway at the bottom, and the eyes in the dark of it.
  const b = tops[0];
  const dx = Math.round(CX + b.off - 1 - lean);
  const dy = b.y + 1;
  g.rect(dx - 4, dy, 9, 4 + Math.round(courseH), 'k');
  g.rect(dx - 3, dy - 1, 7, 1, 'k');
  if (glow > 0) g.line(dx - 3, dy + 3 + Math.round(courseH), dx + 3, dy + 3 + Math.round(courseH), breath > 0.5 ? 'r' : 'd');
  for (const ex of [dx - 2, dx + 2]) {
    const ey = dy + 2;
    if (eye === 'on') { g.set(ex, ey, 'e'); g.set(ex, ey - 1, 'E'); }
    else if (eye === 'flare') { g.set(ex, ey, 'E'); g.set(ex, ey - 1, 'y'); g.set(ex - 1, ey, 'e'); g.set(ex + 1, ey, 'e'); }
    else if (eye === 'soft') { g.set(ex - 1, ey, 'e'); g.set(ex, ey - 1, 'e'); g.set(ex + 1, ey, 'e'); }
    else if (eye === 'x') { g.set(ex - 1, ey - 1, 'e'); g.set(ex + 1, ey + 1, 'e'); g.set(ex, ey, 'e'); g.set(ex + 1, ey - 1, 'e'); g.set(ex - 1, ey + 1, 'e'); }
    else g.set(ex, ey, 'd');
  }
  g.outline('k');
  // Smoke going up from the top.
  const top = tops[tops.length - 1];
  const sx = CX + top.off;
  if (glow > 0 || slump < 0.9) {
    if (thread) {
      for (let y = top.y - 2; y > 1; y--) g.set(sx + Math.round(Math.sin(y * 0.35 + smoke * TAU) * 0.6), y, y % 3 ? 'g' : 'G');
    } else {
      for (let n = 0; n < 3; n++) {
        const k = (smoke + n / 3) % 1;
        const py = top.y - 2 - k * (top.y - 2);
        const px = sx + Math.sin(k * TAU + n) * (1 + k * 3) - lean * k * 2;
        const r = 1 + k * 1.6;
        g.disc(px, py, r, r * 0.8, k > 0.6 ? 'g' : 'G');
        if (k < 0.5) g.set(px - 1, py - 1, 'w');
      }
    }
  }
  return g.rows();
}

const FLASH = { p: 'h', P: 'w', d: 'P', h: 'w' };

export const PEATSTACK_SPRITE = drawStack({ smoke: 0.3 });

// (draft) How it moves. Idle (8 a second, 3 s): the glow in the cracks swells
// and dims on a slow breath, the stack leans a pixel over and back, and smoke
// curls up off the top in three puffs that never stop rising; it shifts its
// weight from foot to foot once. Windup (about 0.85 s): it crouches, then the
// top turf lifts right up like a lid and the fire shows under it, eyes flaring,
// and holds; then the lid drops back. Hit: it jolts, the courses knocked
// sideways, and settles. Beaten: its courses slump and slide off one another
// and the glow and the smoke go out. Spared: it settles, eyes soft, and sends
// up one thin straight thread of smoke.
export const PEATSTACK_ANIM = {
  chips: ['#46301f', '#ff8c1a', '#8d8781'],
  idle: loop(24, (t, i) => drawStack({
    breath: rise(t),
    lean: Math.round(swing(t, 1) * 1.2),
    smoke: t,
    step: i === 10 || i === 11 ? -1 : i === 14 || i === 15 ? 1 : 0,
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(4, (k) => drawStack({ squash: k, breath: 1, eye: 'flare', smoke: 0.1 * k })),
      ...ease(5, (k) => drawStack({ squash: lerp(1, 0, k), lid: k, glow: 2, breath: 1, eye: 'flare', smoke: 0.1 + 0.2 * k }), back),
      ...held(drawStack({ lid: 1, glow: 2, breath: 1, eye: 'flare', smoke: 0.35 }), 5),
      ...ease(3, (k) => drawStack({ lid: 1 - k, glow: 2, breath: 1, eye: 'flare', smoke: 0.4 + 0.1 * k, squash: 0.3 * k })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawStack({ lean: -3, eye: 'x', glow: 2, smoke: 0.2 }), FLASH),
      drawStack({ lean: -3, eye: 'x', glow: 2, smoke: 0.25 }),
      drawStack({ lean: 2, eye: 'x', glow: 1, breath: 1, smoke: 0.3 }),
      drawStack({ lean: -1, eye: 'on', glow: 1, smoke: 0.35 }),
      drawStack({ lean: 1, eye: 'on', glow: 1, smoke: 0.4 }),
      drawStack({ lean: 0, eye: 'on', glow: 1, smoke: 0.45 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawStack({ lean: -2 * k, eye: 'x', glow: 2, smoke: 0.3 + k * 0.1 })),
      ...ease(8, (k) => drawStack({ slump: k, lean: -2, eye: 'x', glow: 1, smoke: 0.4 + k * 0.4 }), inn),
      ...ease(5, (k) => drawStack({ slump: 1, lean: -2, eye: 'out', glow: k > 0.5 ? 0 : 1, smoke: 0.8 }), (k) => k),
      ...ease(4, (k) => dissolve(drawStack({ slump: 1, lean: -2, eye: 'out', glow: 0, smoke: 0.9 }), k * 0.85, 13)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawStack({ squash: 0.5 * k, eye: 'soft', smoke: k * 0.5 })),
      ...loop(16, (t) => drawStack({ squash: 0.5, eye: 'soft', thread: true, smoke: t, breath: rise(t) * 0.5 })).frames,
    ],
  },
};
