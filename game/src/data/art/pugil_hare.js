import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, lerp, out, inOut, back } from './animKit.js';

// (draft, 24 Nov 2026) The PUGIL HARE, 40x44, facing left: an ash-grey hare of the High Downs, up on its
// long hind legs with its front paws up like a boxer's, ears straight up, a scar across its nose, a
// rag of red bound round each paw. Hares box in the spring; this one has been boxing for a hundred
// springs and has never once lost, mostly because nothing else is left up here. Idle it bobs on its toes
// and jabs at nothing; before an attack it drops its guard, rolls its shoulders and hops; hit, it rocks
// back and shakes its head; beaten, it sits down hard, ears flat, and lies down; spared, it touches
// paws with you, gravely, and hops off.
export const PUGIL_HARE_PALETTE = {
  k: '#141110',
  c: '#3a3634',
  C: '#5a5550',
  g: '#7e7870',
  G: '#a49d93',
  w: '#d8d2c6',
  W: '#f2ece0',
  p: '#c08a80',
  e: '#1c1410',
  a: '#c8a050',
  r: '#8a2a20',
  R: '#b0402c',
};

const W = 40;
const H = 44;

// pose: bob (0..1 up), jab (0..1, the near paw out), guard (1 up, 0 dropped), ears (0 up, 1 flat back),
// lean (-1 back .. 1 forward), sit (0 standing, 1 sat down), eye ('on' | 'shut' | 'x' | 'glad'), hop (px off
// the ground), down (0..1 lying down).
function drawHare(pose) {
  const { bob = 0, jab = 0, guard = 1, ears = 0, lean = 0, sit = 0, eye = 'on', hop = 0, down = 0 } = pose;
  const g = new Pix(W, H);
  const floor = H - 2 - Math.round(hop);
  const hip = floor - Math.round(lerp(13, 6, sit) * (1 - down * 0.6)) - Math.round(bob);
  const lx = lean * 3 + down * 6;
  // Hind legs: long, folded, the big feet flat.
  g.line(22 + lx * 0.3, hip, 26, floor - 3, 'C', 4);
  g.line(26, floor - 3, 22, floor, 'C', 3);
  g.rect(14, floor - 1, 10, 2, 'g');
  g.rect(14, floor - 1, 3, 1, 'w');
  // Body: tall and lean, leaning in; pale belly.
  const sx = 19 + lx;
  const sy = hip - Math.round(lerp(14, 11, sit) * (1 - down * 0.7));
  g.line(22 + lx * 0.3, hip, sx, sy, 'g', 9);
  g.line(21 + lx * 0.3, hip - 1, sx - 1, sy + 2, 'G', 5);
  g.line(19 + lx * 0.3, hip - 1, sx - 2, sy + 3, 'w', 2);
  // Scut.
  g.disc(27 + lx * 0.2, hip - 1, 2, 2, 'W');
  // Head.
  const hx = sx - 3 - lean;
  const hy = sy - 4 + down * 6;
  g.disc(hx, hy, 5, 4, 'g');
  g.disc(hx - 3, hy + 1, 3, 2.5, 'G');
  g.set(hx - 6, hy + 1, 'p');
  // The scar across its nose.
  g.line(hx - 5, hy - 1, hx - 3, hy + 2, 'w');
  // Ears: long, black-tipped, up (or laid flat back).
  for (const s of [0, 1]) {
    const ex = hx + 1 + s * 3;
    const tipX = ex + lerp(1 + s, 12 + s, ears);
    const tipY = hy - lerp(16 - s * 2, 3 - s, ears);
    g.line(ex, hy - 3, tipX, tipY, s ? 'C' : 'g', 3);
    g.line(ex, hy - 3, (ex + tipX) / 2, (hy - 3 + tipY) / 2, 'p');
    g.set(tipX, tipY, 'k');
  }
  // Eye: amber, with a hard little look.
  const ex = hx - 2;
  const ey = hy - 1;
  if (eye === 'on') { g.rect(ex, ey, 2, 2, 'a'); g.set(ex, ey + 1, 'e'); }
  else if (eye === 'shut') g.line(ex - 1, ey + 1, ex + 1, ey + 1, 'e');
  else if (eye === 'glad') { g.set(ex - 1, ey + 1, 'e'); g.set(ex, ey, 'e'); g.set(ex + 1, ey + 1, 'e'); }
  else { g.set(ex - 1, ey - 1, 'e'); g.set(ex + 1, ey + 1, 'e'); g.set(ex + 1, ey - 1, 'e'); g.set(ex - 1, ey + 1, 'e'); }
  // The fists: forepaws wrapped in red rag. The far one held up by the chin, the near one jabbing.
  if (down < 0.5) {
    const shX = sx - 1;
    const shY = sy + 3;
    const farX = lerp(shX + 1, shX - 1, 1 - guard);
    const farY = lerp(hy + 3, shY + 7, 1 - guard);
    g.line(shX + 1, shY, farX - 3, farY, 'C', 2);
    g.disc(farX - 4, farY, 2, 2, 'r');
    const nearX = lerp(shX - 5, shX - 15, jab);
    const nearY = lerp(hy + 5, hy + 2, jab) + (1 - guard) * 5;
    g.line(shX, shY + 1, nearX + 2, nearY, 'g', 2);
    g.disc(nearX, nearY, 2.3, 2.3, 'R');
    g.set(nearX - 1, nearY - 1, 'W');
  }
  g.outline('k');
  return g.rows();
}

const FLASH = { c: 'G', C: 'w', g: 'W', G: 'W', r: 'W', R: 'W' };

export const PUGIL_HARE_SPRITE = drawHare({});

export const PUGIL_HARE_ANIM = {
  chips: ['#7e7870', '#b0402c', '#d8d2c6'],
  // On its toes: bob, bob, a jab at nothing, an ear flick.
  idle: loop(16, (t, i) => drawHare({ bob: rise(t * 2) * 1.5, jab: i === 9 || i === 10 ? 1 : i === 11 ? 0.4 : 0, eye: i === 14 ? 'shut' : 'on', ears: i === 4 ? 0.15 : 0 }), 10),
  windup: {
    fps: 18,
    frames: [
      ...ease(4, (k) => drawHare({ guard: 1 - k, lean: -k * 0.6, bob: 0 })),
      ...ease(4, (k) => drawHare({ guard: 0, lean: lerp(-0.6, 0.8, k), hop: Math.sin(k * Math.PI) * 5 }), back),
      ...held(drawHare({ guard: 1, lean: 0.8, jab: 0.3 }), 3),
    ],
  },
  hurt: {
    fps: 14,
    frames: [
      recolour(drawHare({ lean: -1, ears: 0.6, eye: 'x' }), FLASH),
      drawHare({ lean: -1, ears: 0.6, eye: 'x', guard: 0.4 }),
      drawHare({ lean: -0.6, ears: 0.3, eye: 'shut', guard: 0.6 }),
      drawHare({ lean: -0.2, ears: 0.1, eye: 'on', guard: 0.9 }),
      drawHare({ lean: 0, eye: 'on' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(5, (k) => drawHare({ sit: k, ears: k, guard: 1 - k, eye: 'x' }), out),
      ...held(drawHare({ sit: 1, ears: 1, guard: 0, eye: 'shut' }), 3),
      ...ease(5, (k) => drawHare({ sit: 1, ears: 1, guard: 0, eye: 'shut', down: k }), inOut),
      ...ease(5, (k) => dissolve(drawHare({ sit: 1, ears: 1, guard: 0, eye: 'shut', down: 1 }), k * 0.85, 21)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawHare({ jab: k * 0.6, guard: 1, eye: 'on' })),
      ...held(drawHare({ jab: 0.6, guard: 1, eye: 'glad' }), 4),
      ...loop(12, (t) => drawHare({ hop: Math.abs(Math.sin(t * TAU)) * 4, eye: 'glad', guard: 0.5, ears: 0.1 })).frames,
    ],
  },
};
