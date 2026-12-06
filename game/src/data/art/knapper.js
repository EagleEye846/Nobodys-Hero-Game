import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, lerp, out, inOut } from './animKit.js';

// (draft, 24 Nov 2026) The KNAPPER, 40x30: a stone beetle from the Flint Pits, about the size of a cat. Its
// back is a great flint nodule, black and glassy, with a crust of white chalk rind round the rim like a pie;
// six short legs; and a pair of heavy jaws in front, which it uses to chip flints, all day, every day, for no
// reason anyone knows. It holds one in its jaws now. Idle, it chips (tick, tick: a flake flies off);
// before an attack it rears up with its jaws wide; hit, it pulls in its legs and rocks on its back like a
// stone; beaten, it rolls over, legs up, and its shell splits along a seam and goes still; spared, it sets
// the flint down at your feet, nicely shaped, and waits to see if you like it.
export const KNAPPER_PALETTE = {
  k: '#0e0e12',
  f: '#1c1c22',
  F: '#2c2c34',
  g: '#44444e',
  G: '#6a6a78',
  s: '#c8d0e0',
  c: '#a6a195',
  C: '#cbc6b9',
  w: '#e4e0d4',
  l: '#3a2c20',
  L: '#5c4632',
  e: '#ffd070',
  E: '#fff6d0',
  r: '#e0601a',
};

const W = 40;
const H = 30;

// pose: rear (0..1, the front up), jaw (0 shut .. 1 wide), step (0..1 the legs' walk), flake (0..1 a flake
// flying off), tuck (0..1 legs in, rocking), roll (0..1 over on its back), split (0..1 the shell cracking),
// eye ('on' | 'shut' | 'x' | 'glad'), gift (0..1 the flint set down in front).
function drawKnapper(pose) {
  const { rear = 0, jaw = 0, step = 0, flake = 0, tuck = 0, roll = 0, split = 0, eye = 'on', gift = 0, rock = 0 } = pose;
  const g = new Pix(W, H);
  const ground = H - 3;
  const cx = 19 + Math.round(rock * 2);
  const lift = Math.round(rear * 5);
  const upside = roll > 0.5;
  // The shadow.
  g.disc(cx, ground + 1, 15, 2, 'f');
  // Legs (six, short, jointed), unless tucked or over.
  if (!upside) {
    for (let i = 0; i < 3; i++) {
      const lx = cx - 9 + i * 8;
      const phase = (step + i * 0.33) % 1;
      const reach = Math.round(Math.sin(phase * TAU) * 2 * (1 - tuck));
      const len = Math.round(4 * (1 - tuck));
      if (len <= 0) continue;
      g.line(lx, ground - 6, lx - 2 + reach, ground - 1, 'k', 2);
      g.set(lx - 2 + reach, ground, 'F');
    }
  }
  // The body: a great nodule, the white rind round its rim.
  const by = ground - 8 - lift + (upside ? 3 : 0);
  g.disc(cx, by, 14, 8, 'w');
  g.disc(cx, by - 1, 12.5, 7, 'C');
  g.disc(cx, by - 2, 11, 6, 'f');
  g.disc(cx - 2, by - 4, 6, 2.5, 'F');
  g.disc(cx - 4, by - 5, 2, 1, 'G');
  g.set(cx - 5, by - 5, 's');
  g.set(cx + 4, by - 3, 'g');
  // The rind's lumps along the rim.
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    g.set(cx + Math.cos(a) * 13, by + 3 + Math.sin(a) * -1, i % 2 ? 'w' : 'c');
  }
  if (split > 0) {
    // A seam down the middle of the shell, opening.
    const gap = Math.round(split * 2);
    g.rect(cx - gap, by - 7, gap * 2 + 1, 13, 'k');
    g.line(cx, by - 7, cx, by + 5, 'G');
  }
  if (upside) {
    // On its back: legs in the air.
    for (let i = 0; i < 3; i++) {
      const lx = cx - 8 + i * 8;
      g.line(lx, by - 6, lx - 1, by - 11, 'k', 2);
    }
    g.outline('k');
    return g.rows();
  }
  // The head, at the front (left), and the jaws.
  const hx = cx - 15;
  const hy = by + 1 - Math.round(rear * 2);
  g.disc(hx + 2, hy, 4, 3.5, 'F');
  g.disc(hx + 2, hy - 1, 3, 2, 'g');
  // Eyes: two small pale chips.
  if (eye === 'on') { g.set(hx + 1, hy - 2, 's'); g.set(hx + 3, hy - 2, 's'); }
  else if (eye === 'glad') { g.set(hx, hy - 2, 's'); g.set(hx + 1, hy - 3, 's'); g.set(hx + 3, hy - 3, 's'); g.set(hx + 4, hy - 2, 's'); }
  else if (eye === 'x') { g.set(hx + 1, hy - 2, 'r'); g.set(hx + 3, hy - 2, 'r'); }
  else { g.line(hx, hy - 2, hx + 4, hy - 2, 'k'); }
  // The jaws: two heavy hooked mandibles, open by `jaw`.
  const open = Math.round(jaw * 4);
  g.line(hx - 1, hy - 1, hx - 5, hy - 2 - open, 'L', 2);
  g.set(hx - 6, hy - 1 - open, 'l');
  g.line(hx - 1, hy + 2, hx - 5, hy + 3 + open, 'L', 2);
  g.set(hx - 6, hy + 2 + open, 'l');
  // The flint it's holding, in its jaws (when they're not wide).
  if (jaw < 0.6 && gift === 0) {
    g.disc(hx - 5, hy + 0.5, 2, 1.5, 'w');
    g.disc(hx - 5, hy + 0.5, 1.2, 1, 'f');
    g.set(hx - 5, hy, 's');
  }
  // A flake flying off it, and a spark.
  if (flake > 0 && flake < 1) {
    g.set(hx - 7 - flake * 6, hy - 2 - flake * 6, 'F');
    g.set(hx - 8 - flake * 6, hy - 3 - flake * 6, 's');
    if (flake < 0.4) g.set(hx - 7, hy - 1, 'e');
  }
  // The gift: the flint set down in front, nicely shaped.
  if (gift > 0) {
    const gx = hx - 8 + Math.round((1 - gift) * 3);
    g.disc(gx, ground - 1, 2.5, 1.5, 'f');
    g.set(gx - 1, ground - 2, 's');
    g.set(gx + 1, ground - 2, 'G');
  }
  g.outline('k');
  return g.rows();
}

const FLASH = { f: 'G', F: 's', g: 'w', C: 'w', c: 'w' };

export const KNAPPER_SPRITE = drawKnapper({});

export const KNAPPER_ANIM = {
  chips: ['#1c1c22', '#e4e0d4', '#6a6a78'],
  idle: loop(16, (t, i) => drawKnapper({ step: t * 2, jaw: i % 8 === 3 ? 0.5 : 0, flake: i % 8 >= 3 && i % 8 <= 6 ? (i % 8 - 3) / 4 : 0, eye: i === 13 ? 'shut' : 'on', rock: swing(t) * 0.3 }), 10),
  windup: {
    fps: 16,
    frames: [
      ...ease(6, (k) => drawKnapper({ rear: k, jaw: k, eye: 'on' })),
      ...held(drawKnapper({ rear: 1, jaw: 1, eye: 'on' }), 3),
      ...ease(4, (k) => drawKnapper({ rear: lerp(1, 0.2, k), jaw: lerp(1, 0.3, k), flake: k * 0.9 }), out),
    ],
  },
  hurt: {
    fps: 14,
    frames: [
      recolour(drawKnapper({ tuck: 1, eye: 'x' }), FLASH),
      drawKnapper({ tuck: 1, rock: -1, eye: 'x' }),
      drawKnapper({ tuck: 1, rock: 1, eye: 'x' }),
      drawKnapper({ tuck: 0.8, rock: -0.6, eye: 'shut' }),
      drawKnapper({ tuck: 0.4, rock: 0.3, eye: 'shut' }),
      drawKnapper({ eye: 'on' }),
    ],
  },
  death: {
    fps: 9,
    frames: [
      ...ease(5, (k) => drawKnapper({ tuck: k, rock: Math.sin(k * 6) * 1.5, eye: 'x' })),
      ...ease(3, (k) => drawKnapper({ roll: 0.5 + k * 0.5, eye: 'x' }), out),
      ...ease(4, (k) => drawKnapper({ roll: 1, split: k }), inOut),
      ...ease(5, (k) => dissolve(drawKnapper({ roll: 1, split: 1 }), k * 0.85, 17)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(5, (k) => drawKnapper({ jaw: k * 0.5, gift: k, eye: 'on' })),
      ...loop(8, (t) => drawKnapper({ gift: 1, eye: 'glad', rock: swing(t) * 0.5 })).frames,
    ],
  },
};
