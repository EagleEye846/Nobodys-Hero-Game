import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, out, inOut, lerp } from './animKit.js';

// (draft, 24 Nov 2026) The SLAGHEAP, 44x40: a heap of slag tipped out of the old smelter a hundred years
// ago that one day sat up and has been offended ever since. A big lumpy cone of grey-black slag, glassy in
// spots (blue-grey slag glass catching the light), with glowing seams where it is still hot inside and
// drips of it running out at the bottom. Near the top: two white eyes under raised, put-out eyebrows,
// half-lidded, and a small turned-down mouth; two stubby slag arms folded across its front. Not a
// Slagling (chapter 4's little oozing lump that wants company): this is a big grumpy heap that wants an
// apology. Faces left, a little.
// Idle, it breathes (the heap rises and settles), a seam pulses, a drip runs, it gives a "hmph" (eyes
// shut, nose up). Windup: it sits up tall and glares, the seams blaze. Rolling (its attack) it curls into
// a ball. Hit, a lump knocks off and it looks scandalised. Beaten, it slumps flat into an ordinary heap,
// the glow going out. Spared, arms folded, eyes shut, a very small satisfied smile.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const SLAGHEAP_PALETTE = {
  k: '#0c0a0c',
  d: '#1c181a',
  D: '#2e2829',
  s: '#463d3c',
  S: '#625451',
  h: '#86726a',
  g: '#34465a',
  G: '#7a9cb4',
  r: '#7a1c10',
  R: '#c83a14',
  o: '#ff7a1a',
  y: '#ffd070',
  w: '#f2eadc',
  p: '#1a1012',
  n: '#241c1c',
};

const W = 44;
const H = 40;

// The lumps it's made of: [x offset from the middle, height up it (0 the foot, 1 the top), radius].
const LUMPS = [
  [-13, 0.04, 5.5], [13, 0.04, 5.5], [-7, 0.12, 7], [7, 0.12, 7], [0, 0.1, 8],
  [-8, 0.38, 6.2], [8, 0.38, 6.2], [0, 0.42, 7.5],
  [-4, 0.66, 6], [4, 0.68, 5.8], [0, 0.86, 5.2],
];
// Bits of slag glass that catch the light: [x offset, height up, size].
const GLASS = [[-10, 0.22, 1], [9, 0.5, 1], [-3, 0.3, 0], [5, 0.16, 1], [-6, 0.78, 0]];

// pose: sit (0 slumped flat .. 1 sat up), curl (0..1 rolled into a ball), roll (0..1 turn of the ball),
// glow (0 cold .. 1 .. 2 blazing), eye ('on' | 'half' | 'shut' | 'x' | 'glare' | 'wide'), arms (0 down, 1
// folded), mouth ('frown' | 'o' | 'smile' | 'flat'), drip (0..1 a drip running out), chip (a lump knocked
// off), dy (up or down), nose (0..1 chin up, a hmph).
function drawHeap(pose) {
  const { sit = 1, curl = 0, roll = 0, glow = 1, eye = 'half', arms = 1, mouth = 'frown', drip = 0, chip = 0, dy = 0, nose = 0 } = pose;
  const g = new Pix(W, H);
  const hot = glow > 1.5 ? 'y' : glow > 0.6 ? 'o' : glow > 0.2 ? 'R' : 'd';
  const warm = glow > 1.5 ? 'o' : glow > 0.6 ? 'R' : glow > 0.2 ? 'r' : 'd';
  const cx = 22;
  const foot = 36 + dy;
  if (curl > 0.5) {
    // Rolled up: a ball of slag, the seams running round it as it turns.
    const r = 13.5;
    const by = foot - r;
    g.disc(cx, by, r, r, 'D');
    g.disc(cx - 3, by - 3, r * 0.6, r * 0.6, 's', ['D']);
    g.disc(cx - 5, by - 5, 2.5, 2, 'S', ['s']);
    for (let i = 0; i < 3; i++) {
      const a0 = roll * TAU + (i * TAU) / 3;
      for (let k = 0; k <= 30; k++) {
        const a = a0 + (k / 30) * 1.6;
        const rr = r * (0.35 + 0.6 * (k / 30));
        g.set(cx + Math.cos(a) * rr, by + Math.sin(a) * rr, k % 3 ? warm : hot);
      }
    }
    for (const [ox, , sz] of GLASS) g.set(cx + Math.cos(roll * TAU + ox) * 8, by + Math.sin(roll * TAU + ox) * 8, sz ? 'G' : 'g');
    // Its eyes, peeping out of the ball, cross.
    if (curl < 0.95) {
      g.rect(cx - 9, by - 2, 2, 2, 'w');
      g.rect(cx - 5, by - 2, 2, 2, 'w');
      g.set(cx - 9, by - 1, 'p');
      g.set(cx - 5, by - 1, 'p');
      g.line(cx - 10, by - 4, cx - 7, by - 3, 'k');
      g.line(cx - 6, by - 3, cx - 3, by - 4, 'k');
    }
    g.outline('k');
    for (let x = 10; x < 34; x++) if (g.get(x, 39) === '.') g.set(x, 39, 'n');
    return g.rows();
  }
  // Sat up: a lumpy cone. Slumped, it spreads out and gets low.
  const hgt = lerp(12, 27, sit);
  const spread = 1 + (1 - sit) * 0.35;
  const at = (ox, up) => ({ x: cx + ox * spread, y: foot - up * hgt });
  g.disc(cx, foot, 20 * spread * 0.95, 4.5, 'D');
  LUMPS.forEach(([ox, up, r], i) => {
    if (chip > 0 && i === 6) return;
    const p = at(ox, up);
    const rr = r * lerp(0.85, 1, sit);
    g.disc(p.x, p.y, rr, rr * 0.9, 'D');
    g.disc(p.x - rr * 0.3, p.y - rr * 0.32, rr * 0.55, rr * 0.45, 's', ['D']);
    g.set(p.x - rr * 0.4, p.y - rr * 0.45, 'S');
    // The underside of each lump in shadow.
    for (let x = Math.floor(p.x - rr); x <= p.x + rr; x++) if (g.get(x, p.y + rr * 0.8) === 'D') g.set(x, p.y + rr * 0.8, 'd');
  });
  // Where a lump was knocked off: a hot hollow.
  if (chip > 0) {
    const p = at(8, 0.38);
    g.disc(p.x, p.y, 3.5, 3, 'r');
    g.disc(p.x, p.y, 2, 1.6, 'o');
  }
  // Slag glass glinting here and there.
  for (const [ox, up, sz] of GLASS) {
    const p = at(ox, up);
    g.set(p.x, p.y, 'g');
    if (sz) g.set(p.x + 1, p.y - 1, 'G');
  }
  // The seams, still hot inside: two zigzags from the top down to the foot.
  for (const sx of [-5, 6]) {
    for (let k = 0; k <= 24; k++) {
      const up = 0.85 - (k / 24) * 0.85;
      const p = at(sx + Math.sin(k * 1.3 + sx) * 2, up);
      const ch = g.get(p.x, p.y);
      if (ch !== '.' && ch !== 'w') g.set(p.x, p.y, k % 3 ? warm : hot);
    }
  }
  // A drip of it running out at the foot.
  if (glow > 0.2) {
    for (const [dx0, ph] of [[-9, 0], [7, 0.5]]) {
      const k = (drip + ph) % 1;
      const x = cx + dx0 * spread;
      g.set(x, foot + 1, warm);
      if (k > 0.2) g.set(x, foot + 2, hot);
      if (k > 0.55) g.set(x - 1, foot + 3, warm);
    }
  }
  // The face, near the top.
  const ey = Math.round(foot - hgt * 0.72 - nose);
  const eyes = (ex) => {
    if (sit < 0.35) return;
    if (eye === 'x') { g.set(ex - 1, ey - 1, 'k'); g.set(ex + 1, ey + 1, 'k'); g.set(ex + 1, ey - 1, 'k'); g.set(ex - 1, ey + 1, 'k'); g.set(ex, ey, 'k'); return; }
    if (eye === 'shut') { g.line(ex - 1, ey, ex + 1, ey, 'k'); return; }
    g.disc(ex, ey, 1.6, eye === 'wide' ? 2.2 : 1.9, 'w');
    // The lids come down halfway: it can't believe you.
    if (eye === 'half') g.rect(ex - 2, ey - 2, 5, 2, 's');
    g.rect(ex - 1, ey + (eye === 'half' ? 0 : -1), 1, 2, 'p');
  };
  eyes(cx - 5);
  eyes(cx + 2);
  // The eyebrows: raised and put out; glaring, they come down hard.
  if (sit >= 0.35 && eye !== 'x') {
    if (eye === 'glare') {
      g.line(cx - 8, ey - 4, cx - 4, ey - 2, 'k');
      g.line(cx + 5, ey - 4, cx + 1, ey - 2, 'k');
    } else {
      g.line(cx - 8, ey - 4, cx - 4, ey - 5, 'k');
      g.line(cx, ey - 5, cx + 4, ey - 4, 'k');
    }
  }
  // The mouth.
  if (sit >= 0.35) {
    const my = ey + 5;
    if (mouth === 'o') g.rect(cx - 2, my - 1, 2, 2, 'p');
    else if (mouth === 'smile') { g.set(cx - 3, my - 1, 'k'); g.line(cx - 2, my, cx, my, 'k'); g.set(cx + 1, my - 1, 'k'); }
    else if (mouth === 'flat') g.line(cx - 3, my, cx + 1, my, 'k');
    else { g.set(cx - 3, my + 1, 'k'); g.line(cx - 2, my, cx, my, 'k'); g.set(cx + 1, my + 1, 'k'); }
  }
  // Its arms: two stubby lumps, folded across its front or hanging down.
  if (sit >= 0.35) {
    const ay = ey + 9;
    if (arms > 0.5) {
      g.line(cx - 10, ay, cx + 3, ay + 2, 'D', 4);
      g.line(cx + 8, ay - 1, cx - 5, ay + 2, 's', 4);
      g.line(cx + 7, ay - 2, cx - 3, ay, 'S', 1);
    } else {
      g.disc(cx - 12, ay + 2, 3, 3.5, 's');
      g.disc(cx + 11, ay + 2, 3, 3.5, 'D');
    }
  }
  g.outline('k');
  for (let x = 4; x < 40; x++) if (g.get(x, 39) === '.') g.set(x, 39, 'n');
  return g.rows();
}

const FLASH = { d: 's', D: 'S', s: 'h', S: 'w', g: 'G' };

export const SLAGHEAP_SPRITE = drawHeap({});

// (draft) How it moves. Idle (8 a second, 2 s): it breathes, the heap rising and settling, a drip runs out
// at its foot, a seam pulses, and halfway it gives a hmph (eyes shut, chin up). Windup (about 0.9 s): it
// sits up tall, glaring, the seams blazing, and curls up ready to roll. Hurt: a lump knocks off its side
// and it looks scandalised (eyes wide, mouth an O). Beaten: it slumps flat into a plain heap of slag, the
// glow going out, and crumbles. Spared: arms folded, eyes shut, a very small smile.
export const SLAGHEAP_ANIM = {
  chips: ['#463d3c', '#ff7a1a', '#7a9cb4'],
  idle: loop(16, (t, i) => drawHeap({
    dy: Math.round(-rise(t) * 1),
    drip: t,
    glow: 1 + 0.5 * rise((t * 2) % 1),
    eye: i >= 7 && i <= 9 ? 'shut' : 'half',
    nose: i >= 7 && i <= 9 ? 1 : 0,
    mouth: i >= 7 && i <= 9 ? 'flat' : 'frown',
  }), 8),
  windup: {
    fps: 16,
    frames: [
      ...ease(6, (k) => drawHeap({ dy: -Math.round(k * 2), eye: 'glare', glow: 1 + k, arms: 0 }), out),
      ...held(drawHeap({ dy: -2, eye: 'glare', glow: 2, arms: 0, mouth: 'flat' }), 3),
      ...ease(4, (k) => drawHeap({ curl: k > 0.4 ? 1 : 0, roll: k * 0.5, eye: 'glare', glow: 2 })),
      ...ease(3, (k) => drawHeap({ dy: -2 + Math.round(k * 2), eye: 'glare', glow: 2 - k, arms: k > 0.5 ? 1 : 0 })),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawHeap({ chip: 1, eye: 'wide', mouth: 'o' }), FLASH),
      drawHeap({ chip: 1, eye: 'wide', mouth: 'o', dy: 1 }),
      drawHeap({ chip: 1, eye: 'wide', mouth: 'o' }),
      drawHeap({ chip: 1, eye: 'half', mouth: 'frown' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawHeap({ eye: 'wide', mouth: 'o', glow: 1 + k })),
      ...ease(6, (k) => drawHeap({ sit: 1 - k, eye: 'x', mouth: 'o', arms: 0, glow: 1.5 - k * 1.5 }), inOut),
      ...held(drawHeap({ sit: 0, glow: 0, arms: 0 }), 3),
      ...ease(4, (k) => dissolve(drawHeap({ sit: 0, glow: 0, arms: 0 }), k * 0.85, 17)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawHeap({ eye: 'shut', nose: Math.round(k), mouth: 'flat' })),
      ...loop(16, (t) => drawHeap({ eye: 'shut', mouth: 'smile', glow: 0.8 + 0.2 * rise(t), dy: Math.round(-rise(t)), drip: t })).frames,
    ],
  },
};
