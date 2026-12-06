import { steps, easeInOut, easeOut, lerp, moved, rippled, recolour, withBits, edgePixels, seeded } from './leaveKit.js';
// THE TATTERWIGHT, 38x41: what the Torn Clearing remembers. The wind that
// came through the Pinefall the night Ves fell has stayed in the clearing,
// going round and round, and it's picked up everything that was left there:
// scarlet leaves, snapped twigs, and three scraps of the blue wool of her
// coat. It's taken the shape of the thing that tore the trees, near enough,
// with two pale knot-holes for eyes and claws of twig. It isn't the beast.
// It's the clearing, still upset about it.
export const TATTERWIGHT_PALETTE = {
  k: '#1e0a0c', // outline
  l: '#d8402a', // scarlet leaves
  L: '#962418', // leaves in shadow
  g: '#ff8a5a', // a leaf catching the light
  h: '#2a0e10', // the hollow inside the whirl
  y: '#ffe9a0', // its eyes
  Y: '#f0c050', // their rims
  b: '#5a3a22', // twig claws
  B: '#8a5a32', // twigs, lit
  G: '#4a74b0', // the blue wool of Ves's coat
  J: '#30508a', // its folds
};

export const TATTERWIGHT_SPRITE = [
  '......................................',
  '...............kkgllgkk...............',
  '..............klLlLLlLlk..............',
  '.............klLgLllLgLlk.............',
  '............klLlLLllLLlLlk............',
  '...........kgLlkkkkkkkklLgk...........',
  '...........klLkhhhhhhhhkLlk...........',
  '..........klLkhhhhhhhhhhkLlk..........',
  '..........klLkhhyYhhYyhhkLlk..........',
  '..........klLkhhYYhhYYhhkLlk..........',
  '..........kgLkhhhhhhhhhhkLgk..........',
  '...........klLkhhhhhhhhkLlk...........',
  '...........kLlLkkhhhhkkLlLk...........',
  '..........klLlLlkkkkkklLlLlk..........',
  '....k....klLgLlLlLllLlLlLgLlk....k....',
  '...kbk..klLlLGGlLlLLlLlLlLlLlk..kbk...',
  '..kbBbkklLlLGJGlLgllgLllLlLlLlkkbBbk..',
  '.kbkbBblLLlLGGJlLlLLlLlLlLLlLLlbBbkbk.',
  '.bkbkBbLlgLlLGlLlLllLlLlLLlLglLbBkbkb.',
  '.kbkbkbBLlLlLlLgLlLLlLgLlLlLlLBbkbkbk.',
  '..k.k.kbBlLgLlLlLlgglLlGGLgLlBbk.k.k..',
  '.......klLlLlLlLlLllLlLJGGLlLlk.......',
  '.......kgLlLlgLlLlLLlLlLglLlLgk.......',
  '........klLlLlLlLgllgLlLlLlLlk........',
  '........kLlLgLlLlLllLlLlLgLlLk........',
  '.........klLlLlLlLllLlLlLlLlk.........',
  '.........kgLlLlLGJLLlgLlLlLgk.........',
  '..........klLlLlLGLLlLlLlLlk..........',
  '...........klLglLlLLlLlgLlk...........',
  '...........kklLlLgllgLlLlkk...........',
  '..........kgkklLlLllLlLlkkgk..........',
  '...........kkkLlLlLLlLlLkkk...........',
  '...........klkklLgllgLlkklk...........',
  '............kkklLlLLlLlkkk............',
  '............kgkklLllLlkkgk............',
  '.............k.klLllLlk.k.............',
  '..............klkkLLkklk..............',
  '..............kkklLLlkkk..............',
  '.............kgk.kllk.kgk.............',
  '..............k.klkklk.k..............',
  '......................................',
];

// (draft) How it ends in battle, made from the sprite above (leaveKit.js).
//   death   the last blow tears through it: the whirl lurches, ripples hard
//           and spins (its leaves turning over), loose leaves and twigs fly
//           off and fall; it slows, its eyes go out and it sags, then it
//           pulls itself together one last time, eyes dim, the whirl barely
//           turning. tatterwight_scattered picks it up there and lets it go.
//   spared  it slows down: the ripple eases, the leaves turn slower and
//           slower, a few drift off; its eyes close a moment, open, and it
//           hangs there, quiet (tatterwight_spared picks it up as it is).

const T = TATTERWIGHT_SPRITE;
const TURN = { l: 'L', L: 'l' };
const DIM_EYES = { y: 'Y', Y: 'h' };
const NO_EYES = { y: 'h', Y: 'h' };
// Eyes shut: the top row of each eye dark, the lower row left as a lid.
const shutEyes = (rows) => rows.map((row, y) => (y === 9 ? row.replace(/[yY]/g, 'h') : row));
function tatter({ amp = 0, phase = 0, turn = 0, eyes = 'open', sink = 0 } = {}) {
  let rows = rippled(T, amp, phase, 1, 38);
  if (turn % 2) rows = recolour(rows, TURN);
  if (eyes === 'dim') rows = recolour(rows, DIM_EYES);
  if (eyes === 'out') rows = recolour(rows, NO_EYES);
  if (eyes === 'shut') rows = shutEyes(rows);
  if (sink) rows = moved(rows, 0, sink);
  return rows;
}
// What comes off it: leaves (and a twig or two) from its edge, flung out and falling.
function looseBits(count, seed, from, spread) {
  const rand = seeded(seed);
  return edgePixels(T, ['l', 'L', 'g', 'b', 'B'], count, seed).map((p) => ({
    ...p,
    vx: (p.x < 19 ? -1 : 1) * (0.4 + rand() * 0.9),
    vy: -0.6 - rand() * 0.5,
    sway: 0.6,
    at: from + Math.floor(rand() * spread),
    w: rand() < 0.6 ? 2 : 1,
  }));
}
const DEATH_BITS = looseBits(54, 7, 0, 26);
const death = [];
// Torn: hard ripples, spinning, eyes flaring dim and back.
steps(16).forEach((k, i) => death.push(tatter({ amp: lerp(3, 2, k), phase: i * 1.3, turn: i, eyes: i % 4 === 1 ? 'dim' : 'open' })));
// Slowing, the eyes going.
steps(10).forEach((k, i) => death.push(tatter({ amp: lerp(2, 0.6, easeOut(k)), phase: 21 + i * lerp(1.1, 0.4, k), turn: Math.floor(i / 2), eyes: k < 0.5 ? 'dim' : 'out', sink: Math.round(lerp(0, 2, k)) })));
// Sagging, dark.
for (let i = 0; i < 5; i++) death.push(tatter({ amp: 0.4, phase: 18 + i * 0.3, eyes: 'out', sink: 2 }));
// One last pull together: eyes dim, then on, the whirl barely turning.
steps(6).forEach((k, i) => death.push(tatter({ amp: lerp(0.4, 0, k), phase: 20 + i * 0.3, eyes: k < 0.7 ? 'dim' : 'open', sink: Math.round(lerp(2, 0, easeInOut(k))) })));
const deathFrames = death.map((rows, i) => withBits(rows, DEATH_BITS, i, 0.14));
deathFrames.push(T, T);

const SPARED_BITS = looseBits(10, 3, 2, 18).map((b) => ({ ...b, vx: b.vx * 0.4, vy: -0.1, sway: 1 }));
const spared = [];
steps(16).forEach((k, i) => spared.push(tatter({ amp: lerp(1.5, 0, easeOut(k)), phase: i * lerp(1, 0.25, k), turn: Math.floor(i / lerp(1, 4, k)), eyes: 'open' })));
for (let i = 0; i < 3; i++) spared.push(tatter({ eyes: 'dim' }));
for (let i = 0; i < 6; i++) spared.push(tatter({ eyes: 'shut' }));
spared.push(tatter({ eyes: 'dim' }), tatter({ eyes: 'dim' }));
const sparedFrames = spared.map((rows, i) => withBits(rows, SPARED_BITS, i, 0.03));
sparedFrames.push(T, T);

export const TATTERWIGHT_ANIM = {
  death: { fps: 10, frames: deathFrames },
  spared: { fps: 8, frames: sparedFrames },
};
