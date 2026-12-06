import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, back, lerp } from './animKit.js';

// (draft, 24 Nov 2026) The BRICKBAT, 44x34, facing left: a living brick off the Kilnworks' drying
// stacks, fired a fine even red, with two stubby wings of thin clay like a bat's and a frog stamp
// in its top (every good brick has one: its is the shape of a crown). Very proud. Its eyes sit
// in its front face, half shut with importance, and it has a small stern mouth. Idle, it hangs
// in the air on its little wings, flapping hard to stay up (it is a brick); before an attack it
// puffs itself up and points its nose at you; hit, it chips and spins; beaten, it drops like a
// brick and cracks in two; spared, it does a slow lap of honour.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const BRICKBAT_PALETTE = {
  k: '#140c0a',
  d: '#4a1e14',
  r: '#7e3426',
  R: '#a2462f',
  h: '#c4644a',
  H: '#e08a6a',
  m: '#6e6a64',
  w: '#fff4e0',
  e: '#1e1410',
  c: '#8a5a40',
  C: '#b4805c',
  g: '#a6a29b',
  y: '#ffc83a',
};

const W = 44;
const H = 34;

// pose: flap (-1 wings up .. 1 down), dy (bob), tilt (-1..1 nose down/up), puff (0..1, puffed up),
// eye ('on' | 'proud' | 'shut' | 'x' | 'glad' | 'wide'), chip (0..1 chips knocked off), split (0..1 cracked in two).
function drawBrickbat(pose) {
  const { flap = 0, dy = 0, tilt = 0, puff = 0, eye = 'proud', chip = 0, split = 0 } = pose;
  const g = new Pix(W, H);
  const bx = 11;
  const by = Math.round(13 + dy);
  const bw = 22 + Math.round(puff * 2);
  const bh = 11 + Math.round(puff * 1);
  const lean = Math.round(tilt * 2);
  // Wings, behind: thin clay webbing on three finger-bones, flapping.
  const wingY = by + 3 - Math.round(flap * 7);
  for (const [sx, dir] of [[bx + 4, -1], [bx + bw - 4, 1]]) {
    const tipX = sx + dir * 10;
    const tipY = wingY - 4;
    g.line(sx, by + 3, tipX, tipY, 'd', 2);
    for (let f = 0; f < 3; f++) {
      const fx = sx + dir * (4 + f * 3);
      const fy = Math.round(wingY + 3 + f * 1.5);
      g.line(tipX, tipY, fx, fy + 3, 'c');
      g.line(sx, by + 4, fx, fy + 3, 'C');
    }
    g.set(tipX, tipY - 1, 'C');
  }
  // The brick: a block in three faces, top lighter, front the main red.
  for (let x = 0; x < bw; x++) {
    const yOff = Math.round((x / bw - 0.5) * lean);
    for (let y = 0; y < bh; y++) {
      const top = y < 3;
      g.set(bx + x, by + y + yOff, top ? (x < 2 ? 'h' : 'H') : x < 2 ? 'R' : y > bh - 3 ? 'r' : 'R');
    }
    g.set(bx + x, by + bh + yOff, 'd');
  }
  // The frog in its top: a crown stamped in.
  for (const [x, y] of [[8, 1], [10, 0], [12, 1], [14, 0], [16, 1]]) g.set(bx + x, by + y + Math.round(((x / bw) - 0.5) * lean), 'r');
  g.rect(bx + 8, by + 2, 9, 1, 'r');
  // Speckles of firing.
  for (const [x, y] of [[5, 6], [17, 8], [12, 9], [3, 9], [20, 5]]) if (x < bw) g.set(bx + x, by + y, 'r');
  // The face: on the left end of the front, eyes half shut with importance.
  const fy = by + 4 + Math.round(-0.5 * lean);
  const ex = bx + 3;
  const eyes = (x) => {
    if (eye === 'x') { g.set(x, fy, 'e'); g.set(x + 1, fy + 1, 'e'); g.set(x + 1, fy, 'e'); g.set(x, fy + 1, 'e'); return; }
    if (eye === 'shut' || eye === 'glad') { g.rect(x, fy + (eye === 'glad' ? 0 : 1), 2, 1, 'e'); if (eye === 'glad') { g.set(x - 1, fy + 1, 'e'); g.set(x + 2, fy + 1, 'e'); } return; }
    g.rect(x, fy, 2, 2, 'w');
    g.set(x, fy + 1, 'e');
    g.set(x + 1, fy + 1, 'e');
    if (eye === 'proud') g.rect(x - 1, fy, 4, 1, 'r');
    if (eye === 'wide') { g.set(x, fy, 'e'); g.set(x + 1, fy + 1, 'w'); }
  };
  eyes(ex);
  eyes(ex + 6);
  // A small stern mouth (open a little when puffed).
  g.rect(ex + 2, fy + 4, 4, 1, 'e');
  if (puff > 0.5) g.rect(ex + 3, fy + 5, 2, 1, 'd');
  // Chips knocked off its corners.
  if (chip > 0) {
    g.rect(bx, by, Math.round(2 * chip + 1), 2, '.');
    g.rect(bx + bw - 3, by + bh - 2, Math.round(3 * chip), 2, '.');
    g.set(bx + bw - 1, by + 3, 'k');
  }
  // Cracked in two: a split down the middle, the halves apart.
  if (split > 0) {
    const gap = Math.round(split * 3);
    const mid = bx + Math.floor(bw / 2);
    for (let y = by - 1; y <= by + bh + 1; y++) for (let x = mid - gap; x <= mid + gap; x++) g.set(x, y, '.');
    for (let y = by; y < by + bh; y++) g.set(mid - gap - 1 + ((y % 3) === 0 ? 1 : 0), y, 'k');
  }
  g.outline('k');
  return g.rows();
}

const FLASH = { R: 'H', r: 'h', d: 'R', c: 'C', e: 'w' };

export const BRICKBAT_SPRITE = drawBrickbat({});

// (draft) How it moves. Idle (8 a second, 3 s): it flaps hard and bobs a little each beat, as a brick
// in the air must; now and then it lifts its nose. Windup (about 0.8 s): it puffs up, nose up, then
// points down at you. Hit: it chips and wobbles. Beaten: it stops flapping, falls, and cracks in two.
// Spared: a slow, dignified flap, eyes shut, pleased.
export const BRICKBAT_ANIM = {
  chips: ['#a2462f', '#e08a6a', '#4a1e14'],
  idle: loop(24, (t, i) => drawBrickbat({
    flap: Math.sin(TAU * 4 * t),
    dy: -Math.round(1.5 * Math.cos(TAU * 4 * t)),
    tilt: i >= 14 && i < 19 ? 1 : 0,
    eye: i === 20 || i === 21 ? 'shut' : 'proud',
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(5, (k) => drawBrickbat({ puff: k, tilt: k, flap: -k, dy: -Math.round(k * 2), eye: 'proud' })),
      ...ease(4, (k) => drawBrickbat({ puff: 1, tilt: lerp(1, -1, k), flap: lerp(-1, 1, k), dy: -2 + Math.round(k * 2), eye: 'wide' }), back),
      ...held(drawBrickbat({ puff: 1, tilt: -1, flap: 1, eye: 'wide' }), 4),
      ...ease(3, (k) => drawBrickbat({ puff: 1 - k * 0.5, tilt: -1 + k, flap: 1 - k, eye: 'proud' })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawBrickbat({ chip: 1, eye: 'x', tilt: 1 }), FLASH),
      drawBrickbat({ chip: 1, eye: 'x', tilt: 1, dy: 2 }),
      drawBrickbat({ chip: 1, eye: 'x', tilt: -1, dy: 2 }),
      drawBrickbat({ chip: 1, eye: 'shut', tilt: 0.5, dy: 1 }),
      drawBrickbat({ chip: 0.5, eye: 'shut', flap: -1 }),
      drawBrickbat({ chip: 0, eye: 'proud', flap: 1 }),
      drawBrickbat({ chip: 0, eye: 'proud' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawBrickbat({ flap: -1 + k * 0.5, eye: 'wide', dy: Math.round(k * 2) }), out),
      ...ease(5, (k) => drawBrickbat({ flap: -0.5, eye: 'x', dy: 2 + Math.round(k * k * 12), tilt: -k }), (k) => k),
      ...ease(6, (k) => drawBrickbat({ flap: 0, eye: 'x', dy: 14, tilt: -1, split: k }), out),
      ...ease(4, (k) => dissolve(drawBrickbat({ flap: 0, eye: 'x', dy: 14, tilt: -1, split: 1 }), k * 0.85, 9)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawBrickbat({ eye: 'shut', flap: -k })),
      ...loop(16, (t) => drawBrickbat({ eye: 'glad', flap: Math.sin(TAU * 2 * t), dy: -Math.round(rise(t) * 2), tilt: 0.5 * swing(t) })).frames,
    ],
  },
};
