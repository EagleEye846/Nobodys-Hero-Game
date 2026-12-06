import { Pix, dissolve, recolour } from './pixKit.js';
import { loop, ease, held, rise, out, back, lerp } from './animKit.js';

// (draft, 29 Nov 2026) The TEKTITE, 28x28, facing left: a drop of black star-glass the size of a
// cat, flung out of the Glass Hollow when the star came down and cooled in the air as it flew, so
// it set in the shape of a splash: a round bottom and a tip flicked back over its head like a
// quiff. It is black right through, with a bottle-green sheen where the light catches it, little
// pits all over it (real tektites are pitted), and deep inside, where it never quite cooled, a
// warm amber core that shows through. Two amber eyes in the glass. It has been hopping ever since:
// it wants to get back up to the sky it came out of, and every hop is a try. Idle, it bounces
// on the spot, squashing down and stretching up; before an attack it squashes right down flat,
// its core flaring, and springs; hit, a chip flies off it and it wobbles like jelly that has set;
// beaten, it cracks and falls apart into three little drops that roll away and go dull; spared,
// it does one enormous hop and stays looking up. Drawn in code (see pixKit.js), timed with animKit.js.
export const TEKTITE_PALETTE = {
  k: '#050808',
  c: '#0e1615',
  C: '#1c2a28',
  p: '#0a100f',
  g: '#2f5a50',
  G: '#6fae98',
  w: '#d8f4ea',
  a: '#7a4a1c',
  A: '#c88a3a',
  e: '#f0b45a',
  y: '#fff0c0',
};

const W = 28;
const H = 28;
const GROUND = 26;

// Pits in the glass, by where they sit on the round of it (x, y in -1..1 of the body).
const PITS = [[-0.5, 0.1], [0.35, -0.25], [0.55, 0.35], [-0.15, 0.55], [0.1, 0.05], [-0.7, 0.45], [0.7, -0.05]];

// pose: squash (-1 stretched tall, 0 resting, 1 squashed flat), dy (lifted off the ground),
// tip (-1 bent forward .. 1 flicked right back), glow (0 dull, 1 warm, 2 flaring), eye ('on' |
// 'flare' | 'x' | 'glad' | 'up' | 'dull'), crack (0 none, 1 cracked), chip (0..1 a chip flying
// off), lean (pixels it leans, + is back).
function drawTektite(pose) {
  const { squash = 0, dy = 0, tip = 0.3, glow = 1, eye = 'on', crack = 0, chip = 0, lean = 0 } = pose;
  const g = new Pix(W, H);
  const sx = 1 + squash * 0.22;
  const sy = 1 - squash * 0.3;
  const rx = 8.4 * sx;
  const ry = 7.4 * sy;
  const cx = 13 + lean * 0.5;
  const cy = GROUND - ry - dy;
  // The tip: a run of shrinking blobs up from the top of the round, curling back.
  const tipLen = 9 * (1 - squash * 0.4);
  let tx = cx;
  let ty = cy - ry * 0.55;
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const r = lerp(4.6 * sx, 0.6, u);
    g.disc(tx, ty, r, r, 'c');
    const bend = -Math.PI / 2 + (0.15 + tip * 0.55) * u * 1.8 + lean * 0.04;
    tx += Math.cos(bend) * (tipLen / steps);
    ty += Math.sin(bend) * (tipLen / steps);
  }
  // The round of it: glass, so light comes through the far edge (lower right) and the near side is darkest.
  g.disc(cx, cy, rx, ry, 'C');
  g.disc(cx - 0.8, cy - 0.8, rx - 1.2, ry - 1.2, 'c', ['C']);
  for (let a = 0.1; a < 1.5; a += 0.08) g.set(cx + Math.cos(a) * (rx - 0.6), cy + Math.sin(a) * (ry - 0.6), 'g');
  // The amber core, showing through low in the glass, warm in the middle.
  if (glow > 0) {
    const kx = cx + 0.8;
    const ky = cy + ry * 0.3;
    g.disc(kx, ky, rx * 0.42, ry * 0.32, 'a', ['c', 'C']);
    g.disc(kx, ky, rx * 0.24, ry * 0.18, 'A', ['a']);
    if (glow > 1) { g.disc(kx, ky, rx * 0.3, ry * 0.22, 'A', ['a']); g.disc(kx, ky, rx * 0.14, ry * 0.1, 'e', ['A']); g.set(kx, ky, 'y'); }
  }
  // The green sheen: a curved streak high on the near side, and a glint at the end of it.
  for (let a = 3.3; a < 4.35; a += 0.07) g.set(cx + Math.cos(a) * (rx - 2.2), cy + Math.sin(a) * (ry - 2), 'g');
  for (let a = 3.6; a < 4.2; a += 0.07) g.set(cx + Math.cos(a) * (rx - 2.2), cy + Math.sin(a) * (ry - 2), 'G');
  g.set(cx + Math.cos(4.3) * (rx - 2.2), cy + Math.sin(4.3) * (ry - 2), 'w');
  // The sheen runs up the tip too.
  g.set(cx - 1, cy - ry - 1, 'g');
  g.set(cx - 1, cy - ry - 2, 'G');
  g.set(cx - 0.5, cy - ry - 3.5, 'g');
  // Pits.
  for (const [px, py] of PITS) {
    const x = cx + px * rx * 0.85;
    const y = cy + py * ry * 0.8;
    if (g.get(x, y) === 'c' || g.get(x, y) === 'C') g.set(x, y, 'p');
  }
  // A crack across it, the core showing through.
  if (crack > 0) {
    g.line(cx - rx * 0.2, cy - ry * 0.9, cx + 1, cy - 1, 'k');
    g.line(cx + 1, cy - 1, cx - 1, cy + ry * 0.4, 'k');
    g.line(cx + 1, cy - 1, cx + rx * 0.6, cy + 1, 'k');
    g.set(cx, cy - 2, 'A');
  }
  // The eyes, set into the glass toward the front (left).
  const ey = Math.round(cy - ry * 0.12);
  const eyes = [Math.round(cx - rx * 0.42), Math.round(cx + rx * 0.08)];
  for (const x of eyes) {
    if (eye === 'on') { g.set(x, ey, 'e'); g.set(x, ey - 1, 'y'); }
    else if (eye === 'flare') { g.rect(x, ey - 1, 2, 2, 'e'); g.set(x, ey - 1, 'y'); }
    else if (eye === 'up') { g.set(x, ey - 1, 'e'); g.set(x, ey - 2, 'y'); }
    else if (eye === 'glad') { g.set(x - 1, ey, 'e'); g.set(x, ey - 1, 'e'); g.set(x + 1, ey, 'e'); }
    else if (eye === 'dull') { g.set(x, ey, 'a'); }
    else { g.set(x - 1, ey - 1, 'A'); g.set(x + 1, ey + 1, 'A'); g.set(x, ey, 'A'); g.set(x - 1, ey + 1, 'A'); g.set(x + 1, ey - 1, 'A'); }
  }
  // A little mouth: an O when it springs, a curve when it's glad.
  const my = ey + 3;
  const mx = Math.round(cx - rx * 0.2);
  if (eye === 'flare') { g.set(mx, my, 'k'); g.set(mx + 1, my, 'k'); }
  else if (eye === 'glad' || eye === 'up') { g.set(mx - 1, my - 1, 'k'); g.set(mx, my, 'k'); g.set(mx + 1, my - 1, 'k'); }
  else if (eye !== 'dull') g.set(mx, my, 'k');
  g.outline('k');
  // A chip of it flying off (hurt), up and back.
  if (chip > 0) {
    const fx = cx + rx * 0.6 + chip * 6;
    const fy = cy - ry * 0.4 - chip * 7;
    g.set(fx, fy, 'G');
    g.set(fx + 1, fy, 'c');
    g.set(fx, fy + 1, 'c');
  }
  return g.rows();
}

// Beaten: it has broken into three little drops, rolling apart (k 0..1), going dull.
function drawBroken(k, dull) {
  const g = new Pix(W, H);
  const drops = [[-1, 4.2], [0.15, 3.6], [1, 3.2]];
  drops.forEach(([dir, r], i) => {
    const x = 13 + dir * (2 + k * 8);
    const y = GROUND - r - (i === 1 ? Math.round(Math.sin(Math.PI * Math.min(1, k * 1.5)) * 3) : 0);
    g.disc(x, y, r, r * 0.9, 'c');
    g.disc(x - r * 0.35, y - r * 0.35, r * 0.4, r * 0.3, dull ? 'C' : 'g', ['c']);
    if (!dull) g.set(x - r * 0.5, y - r * 0.5, 'G');
    if (!dull && i === 1) g.set(x, y + 1, 'a');
  });
  g.outline('k');
  return g.rows();
}

const FLASH = { c: 'g', C: 'G', p: 'g', g: 'w', G: 'w', a: 'e', A: 'y' };

export const TEKTITE_SPRITE = drawTektite({});

// (draft) How it moves. Idle (10 a second, 1.6 s): two little bounces on the spot, squashing as it
// lands and stretching as it goes up, its tip flicking after it, the core pulsing warm. Windup
// (about 0.9 s): it squashes right down flat, core flaring, eyes bright, mouth open, then springs up
// tall. Hit: it flashes, a chip flies off its back, and it wobbles squash-stretch-squash back to
// shape. Beaten: a crack runs across it, it shudders, and it falls apart into three little drops
// that roll away, the glow going out of them. Spared: one enormous hop, and it comes down looking up.
export const TEKTITE_ANIM = {
  chips: ['#1c2a28', '#6fae98', '#c88a3a'],
  idle: loop(16, (t) => {
    const h = t * 2 % 1;
    const air = h < 0.6 ? Math.sin(Math.PI * (h / 0.6)) : 0;
    const land = h >= 0.6 ? Math.sin(Math.PI * ((h - 0.6) / 0.4)) : 0;
    return drawTektite({ dy: Math.round(air * 4), squash: land * 0.6 - air * 0.35, tip: 0.3 + air * 0.5 - land * 0.2, glow: 1 });
  }, 10),
  windup: {
    fps: 16,
    frames: [
      ...ease(5, (k) => drawTektite({ squash: k * 1, tip: lerp(0.3, -0.2, k), glow: k > 0.5 ? 2 : 1, eye: 'flare' })),
      ...held(drawTektite({ squash: 1, tip: -0.2, glow: 2, eye: 'flare' }), 3),
      ...ease(4, (k) => drawTektite({ squash: lerp(1, -0.8, k), dy: Math.round(k * 3), tip: lerp(-0.2, 1, k), glow: 2, eye: 'flare' }), back),
      ...ease(3, (k) => drawTektite({ squash: lerp(-0.8, 0, k), dy: Math.round(lerp(3, 0, k)), tip: lerp(1, 0.3, k), glow: 2, eye: 'on' })),
    ],
  },
  hurt: {
    fps: 14,
    frames: [
      recolour(drawTektite({ squash: 0.6, eye: 'x', lean: 2, chip: 0.2 }), FLASH),
      drawTektite({ squash: 0.6, eye: 'x', lean: 2, chip: 0.5 }),
      drawTektite({ squash: -0.4, eye: 'x', lean: 1, chip: 0.8 }),
      drawTektite({ squash: 0.3, eye: 'x', lean: 0, chip: 1 }),
      drawTektite({ squash: -0.15, eye: 'on' }),
      drawTektite({ squash: 0, eye: 'on' }),
    ],
  },
  death: {
    fps: 10,
    frames: [
      ...ease(3, (k) => drawTektite({ squash: 0.3 * k, eye: 'x', crack: 1, glow: 2 })),
      ...ease(4, (k, i) => drawTektite({ squash: 0.3, eye: 'x', crack: 1, glow: 1, lean: i % 2 ? 1 : -1 })),
      ...ease(8, (k) => drawBroken(k, k > 0.6), out),
      ...held(drawBroken(1, true), 3),
      ...ease(4, (k) => dissolve(drawBroken(1, true), k * 0.85, 13)),
    ],
  },
  spared: {
    fps: 10,
    frames: [
      ...ease(3, (k) => drawTektite({ squash: 0.8 * k, eye: 'glad', glow: 1 })),
      ...ease(5, (k) => drawTektite({ squash: -0.7 * (1 - k), dy: Math.round(Math.sin(Math.PI * k) * 9), tip: 1, eye: 'up', glow: 1 }), out),
      ...ease(2, (k) => drawTektite({ squash: 0.5 * (1 - k), eye: 'up', glow: 1 })),
      ...loop(12, (t) => drawTektite({ eye: 'up', glow: 1, tip: 0.3 + 0.3 * rise(t), dy: Math.round(rise(t)) })).frames,
    ],
  },
};
