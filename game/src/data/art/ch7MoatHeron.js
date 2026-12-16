import { Pix, dissolve, recolour, clip, shiftRows } from './pixKit.js';
import { press } from './ch7Kit.js';

// (draft, 13 Dec 2026) The SLUICE HERON's pictures, for its enemy file (src/data/enemies/sluice_heron.js) and its
// attacks (src/battle/attacks/moatHeron.js). Chapter 7, act two, the Moat (area 10). It took the Tangled Net Ghost's
// place. Drawn in code (pixKit.js). Out in a room it's its battle picture, shrunk to 30 px.
//
// SLUICE HERON, 46x60, facing left: a tall grey heron, white neck with a black stripe down it, a black crest with a
// long plume, a yellow eye and a long yellow dagger of a beak. Its legs are two old lock-gate leaves, oak planks with
// iron straps and an iron hinge for a knee, a paddle hole in each with water trickling out, standing in a puddle. It
// is very patient and very pleased with itself. Idle, its head bobs and the plume lifts; before an attack it draws
// its neck back into an S, beak up; hit, feathers fly and its eye goes to an x; beaten, it folds up and sinks; spared,
// it holds out a fish for you.
//
// At the bottom: the little heron on a climb's swing rings (src/overworld/climbFace.js draws it):
// MOAT_WALL_HERON_SPRITES, with MOAT_WALL_HERON_PALETTE (also the animation 'moat_wall_heron').
export const SLUICE_HERON_PALETTE = {
  k: '#141a20',
  g: '#8a96a4',
  G: '#b9c4ce',
  d: '#5a6472',
  w: '#f2f4f2',
  W: '#ffffff',
  n: '#22262e',
  y: '#e8b23a',
  Y: '#f8d878',
  o: '#b07a22',
  t: '#5e4128',
  T: '#8e6a42',
  u: '#a8845a',
  i: '#4a525c',
  I: '#7c8792',
  a: '#8fd3ea',
  A: '#cdeef8',
  v: '#4f7a4a',
  s: '#a9b6c2',
  S: '#eef3f6',
};

// pose: dy (body up or down), neck ('up' | 'back' | 'low', back = drawn into an S to strike), bob (-1 to 1, the head
// nodding), plume (0 to 2, how far the plume lifts), look ('on' | 'x' | 'glad' | 'shut'), gape (0 | 1), fish (true: a
// fish held out in the beak), ruffle (true: feathers standing up), sink (0 to 1, folding down).
function drawHeron(pose) {
  const { dy = 0, neck = 'up', bob = 0, plume = 0, look = 'on', gape = 0, fish = false, ruffle = false, sink = 0 } = pose;
  const g = new Pix(46, 60);
  const lift = Math.round(sink * 14);
  const by = 27 + dy + lift;
  // Its legs: two lock-gate leaves, the far one behind and darker. Hinge knees bend back (to the right).
  const legTop = by + 5;
  const floor = 56;
  const leg = (lx, far) => {
    const knee = Math.round(legTop + (floor - legTop) * 0.45);
    const kx = lx + 2;
    const plank = far ? 't' : 'T';
    // Thigh: from the body down to the knee, leaning back.
    for (let y = legTop; y <= knee; y++) {
      const x = Math.round(lx + ((y - legTop) / Math.max(1, knee - legTop)) * 2);
      g.rect(x, y, 4, 1, plank);
      g.set(x + 1, y, far ? 't' : 'u');
    }
    // Shin: the main gate leaf, straight down to its iron shoe.
    for (let y = knee; y <= floor; y++) {
      g.rect(kx, y, 4, 1, plank);
      g.set(kx + 2, y, 't');
    }
    // Iron straps across the leaf, and the hinge knee.
    for (const sy of [knee + 4, floor - 4]) g.rect(kx, sy, 4, 1, 'i');
    g.disc(kx + 1, knee, 1.8, 1.6, far ? 'i' : 'I');
    // The paddle hole in the shin, water dribbling out of it.
    const hy = knee + 7;
    g.rect(kx + 1, hy, 2, 2, 'n');
    if (!far) {
      g.set(kx - 1, hy + 2, 'a');
      g.set(kx - 1, hy + 3, 'A');
      g.set(kx - 2, hy + 5, 'a');
    }
    // The iron shoe.
    g.rect(kx - 1, floor + 1, 6, 2, 'i');
  };
  if (sink < 0.9) {
    leg(27, true);
    leg(18, false);
  }
  // The body: grey, a white breast under the neck, the folded wing with black flight feathers, the tail behind.
  g.disc(27, by, 11, 6.5, 'g');
  g.disc(20, by + 1, 5, 4.5, 'w');
  g.disc(29, by - 1.5, 9, 4.2, 'G', ['g']);
  for (let x = 32; x <= 39; x++) {
    const y = Math.round(by + 1 + (x - 32) * 0.5);
    g.set(x, y, 'n');
    g.set(x, y + 1, 'd');
  }
  g.line(36, by + 3, 41, by + 6, 'd', 2);
  if (ruffle) {
    for (const [fx, fy] of [[24, by - 6], [29, by - 7], [34, by - 6]]) {
      g.set(fx, fy, 'G');
      g.set(fx + 1, fy - 1, 'w');
    }
  }
  // Breast plumes hanging off the front.
  g.set(17, by + 4, 'w');
  g.set(16, by + 5, 'G');
  g.set(18, by + 6, 'w');
  // Neck and head: up and alert, drawn back into an S, or low (offering).
  let hx;
  let hy;
  if (neck === 'back') {
    hx = 17;
    hy = by - 17 + bob;
    g.line(19, by - 3, 14, by - 8, 'w', 4);
    g.line(14, by - 8, 18, by - 13, 'w', 4);
    g.line(18, by - 13, hx + 1, hy + 2, 'w', 4);
  } else if (neck === 'low') {
    hx = 11;
    hy = by - 7 + bob;
    g.line(19, by - 3, 15, by - 8, 'w', 4);
    g.line(15, by - 8, hx + 2, hy + 1, 'w', 4);
  } else {
    hx = 13;
    hy = by - 19 + bob;
    g.line(19, by - 3, 16, by - 9, 'w', 4);
    g.line(16, by - 9, 13, by - 14, 'w', 4);
    g.line(13, by - 14, hx + 1, hy + 2, 'w', 4);
  }
  g.disc(hx + 1, hy, 4.2, 3.2, 'w');
  // The beak: a long yellow dagger, up for a strike, level otherwise (open a little to squawk).
  if (neck === 'back') {
    g.line(hx - 3, hy - 1, hx - 9, hy - 6, 'y', 2);
    g.line(hx - 9, hy - 6, hx - 12, hy - 9, 'y');
    g.line(hx - 3, hy - 2, hx - 9, hy - 7, 'Y');
  } else {
    g.line(hx - 3, hy, hx - 11, hy + 1, 'y', 2);
    g.set(hx - 12, hy + 1, 'y');
    g.line(hx - 3, hy - 1, hx - 10, hy, 'Y');
    if (gape) {
      g.line(hx - 4, hy + 2, hx - 10, hy + 4, 'y');
      g.line(hx - 4, hy + 1, hx - 9, hy + 2, 'k');
    }
  }
  if (fish) {
    // A silver fish held crosswise in the beak's tip, tail down, very generously.
    g.disc(hx - 9, hy + 3, 1.8, 3, 's');
    g.set(hx - 9, hy + 1, 'S');
    g.set(hx - 10, hy + 6, 'd');
    g.set(hx - 8, hy + 6, 'd');
  }
  // The puddle it stands in (no outline round the water).
  g.outline('k');
  if (sink < 0.9) {
    for (let x = 12; x <= 38; x++) {
      if (g.get(x, 58) === '.') g.set(x, 58, (x * 3) % 7 === 0 ? 'A' : 'a');
    }
    g.set(10, 58, 'a');
    g.set(40, 58, 'a');
    g.set(15, 57, 'A');
    g.set(36, 57, 'A');
  }
  // The black stripe down the front of its neck.
  if (neck === 'up') {
    g.line(16, by - 8, 14, by - 13, 'n');
    g.set(18, by - 5, 'n');
  } else if (neck === 'back') {
    g.line(15, by - 8, 17, by - 12, 'n');
  }
  // The crest: a black band over the eye and the long plume streaming back.
  g.line(hx - 1, hy - 2, hx + 4, hy - 2, 'n');
  g.line(hx + 4, hy - 2, hx + 9, hy - 1 - plume, 'n');
  g.set(hx + 10, hy - 1 - plume - (plume > 1 ? 1 : 0), 'n');
  g.line(hx + 4, hy - 1, hx + 7, hy + 1 - plume, 'n');
  // The eye.
  const ex = hx - 1;
  const ey = hy - 1;
  if (look === 'x') {
    g.set(ex - 1, ey - 1, 'k'); g.set(ex + 1, ey + 1, 'k'); g.set(ex, ey, 'k'); g.set(ex + 1, ey - 1, 'k'); g.set(ex - 1, ey + 1, 'k');
  } else if (look === 'glad') {
    g.set(ex - 1, ey, 'k'); g.set(ex, ey - 1, 'k'); g.set(ex + 1, ey, 'k');
  } else if (look === 'shut') {
    g.line(ex - 1, ey, ex + 1, ey, 'k');
  } else {
    g.set(ex, ey, 'Y');
    g.set(ex + 1, ey, 'y');
    g.set(ex, ey + 1, 'k');
  }
  return g.rows();
}

const HERON_FLASH = { g: 'G', G: 'W', d: 'g', T: 'u', t: 'T', w: 'W' };

export const SLUICE_HERON_SPRITE = drawHeron({});

export const SLUICE_HERON_ANIM = {
  chips: ['#b9c4ce', '#f2f4f2', '#e8b23a'],
  idle: clip(4, [0, 1, 2, 3], (i) => drawHeron({ bob: [0, 1, 0, 0][i], plume: [0, 1, 2, 1][i], dy: [0, 0, 0, -1][i], look: i === 2 ? 'shut' : 'on' })),
  windup: clip(8, [0, 1, 2, 3], (i) => drawHeron({ neck: i === 0 ? 'up' : 'back', bob: [0, 0, -1, 0][i], plume: 2, dy: [0, 1, 1, 0][i] })),
  hurt: clip(12, [0, 1, 2, 3], (i) => {
    const rows = shiftRows(drawHeron({ look: 'x', gape: 1, ruffle: true, plume: 2, bob: 1 }), i < 2 ? 2 : 1, 0);
    return i === 0 ? recolour(rows, HERON_FLASH) : rows;
  }),
  death: clip(4, [0, 1, 2, 3, 4, 5], (i) => dissolve(press(drawHeron({ look: 'x', neck: 'low', ruffle: true, sink: Math.min(1, i * 0.18) }), Math.min(0.3, i * 0.06)), i > 1 ? (i - 1) * 0.2 : 0, 47)),
  spared: clip(4, [0, 1, 2, 3], (i) => drawHeron({ neck: 'low', fish: true, look: 'glad', bob: [0, 1, 0, 1][i], plume: i % 2 })),
};

// ---------------------------------------------------------------------------
// The little heron on a climb's swing ring, 18x20, facing left: perched with its lock-gate legs folded on the ring,
// head bobbing (a, b), or flapping across to its other ring (fly, wings out, legs trailing).
export const MOAT_WALL_HERON_PALETTE = SLUICE_HERON_PALETTE;
function wallHeron(frame) {
  const g = new Pix(18, 20);
  const fly = frame === 'fly';
  const bob = frame === 'b' ? 1 : 0;
  const by = fly ? 9 : 11;
  if (fly) {
    // Wings out, legs trailing behind.
    g.line(8, by - 1, 4, by - 7, 'G', 3);
    g.line(11, by - 1, 15, by - 7, 'g', 3);
    g.set(3, by - 8, 'n');
    g.set(16, by - 8, 'n');
    g.line(13, by + 2, 17, by + 4, 'T', 2);
  } else {
    // Legs: two short gate leaves, folded, the shoes on the ring.
    g.rect(8, by + 3, 2, 5, 'T');
    g.rect(11, by + 3, 2, 5, 't');
    g.rect(7, by + 8, 7, 1, 'i');
  }
  g.disc(10, by, 5, 3.2, 'g');
  g.disc(8, by + 1, 2.5, 2, 'w');
  g.line(12, by + 1, 15, by + 2, 'n');
  // Neck and head.
  const hx = fly ? 4 : 6;
  const hy = fly ? by - 1 : by - 6 + bob;
  if (!fly) g.line(8, by - 2, hx + 1, hy + 1, 'w', 2);
  g.disc(hx, hy, 2.2, 1.8, 'w');
  g.line(hx - 2, hy, hx - 5, hy + 1, 'y');
  g.outline('k');
  g.set(hx - 1, hy - 1, 'Y');
  g.line(hx, hy - 2, hx + 3, hy - 2, 'n');
  g.set(hx + 4, hy - 1 - bob, 'n');
  return g.rows();
}
export const MOAT_WALL_HERON_SPRITES = { a: wallHeron('a'), b: wallHeron('b'), fly: wallHeron('fly') };
