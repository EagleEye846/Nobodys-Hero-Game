import { Pix, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, back, lerp } from './animKit.js';

// (draft, 24 Nov 2026) SHELLBACK: a huge old hermit crab in the Slag Rivers' hermit's pool (sr_hermits_pool),
// living in a shed scale for a shell: black, glossy, as big as a door, with growth ridges like a
// fingernail's and a faint green sheen in the black where the light catches it. It sits in a round pool
// of slag up to its knees and is very rude about visitors. Rust-red claws gone crusty with clinker, pale
// tips; two eyes on stalks, each with a cross little brow over it; one claw much bigger than the other.
// Faces left.
//
// Battle sprite 60x52 (SHELLBACK_SPRITE; ALL CLAWS, its second phase, SHELLBACK_CLAWS_SPRITE: right out of
// its scale, both claws up, the pool boiling). Beaten, it pulls right in and only its eyes show
// (SHELLBACK_BEATEN_LAST).
// Overworld, 48x42 (the same drawing, smaller), for the room and its scenes:
//   shellback_ow_idle    tucked in its scale in the slag, eyes peeping, breathing, eyestalks turning
//   shellback_ow_rise    it heaves up out of the slag, claws up (play once)
//   shellback_ow_stand   out of its scale, claws up, cross (after the rise)
//   shellback_ow_settle  it lowers its claws and backs into its scale (play once; then _idle)
// and its room prop, `sr_shellback` (the first frame of shellback_ow_idle: SHB_PROP_SPRITES, spread into
// props.js). Drawn in code (see pixKit.js), timed with animKit.js.
export const SHELLBACK_PALETTE = {
  k: '#0a0a10',
  n: '#121218',
  N: '#1e1e28',
  v: '#2c2a38',
  m: '#3e3e52',
  M: '#6e6e8a',
  W: '#d0d0e6',
  q: '#2e5a44',
  a: '#4a2218',
  A: '#7a3420',
  b: '#a8502a',
  B: '#d27a44',
  c: '#383030',
  C: '#5a4e48',
  f: '#eadcc4',
  e: '#141010',
  w: '#fff8e0',
  r: '#7a1c10',
  R: '#c83a14',
  o: '#ff7a1a',
  y: '#ffd070',
};

// pose: out (0 tucked in, only eyes and a claw tip at the mouth .. 1 right out), claws (0 down .. 1 up),
// snap (0 shut .. 1 pincers wide), spin (0..1 the gloss going round the scale), eye ('on' | 'glare' |
// 'shut' | 'x' | 'wide' | 'half'), look (-1 left .. 1 right, the eyestalks turning), boil (0..1 phase
// of the pool's bubbles), glow (0..2 how hot the pool is), sink (0 sitting .. 1 down under the slag), dy.
function drawShell(pose, size = 'battle') {
  const { out: o = 1, claws = 0, snap = 0, spin = 0, eye = 'on', look = 0, boil = 0, glow = 1, sink = 0, dy = 0 } = pose;
  const big = size === 'battle';
  const Wd = big ? 60 : 48;
  const Ht = big ? 52 : 42;
  const s = big ? 1 : 0.8;
  const g = new Pix(Wd, Ht);
  const lift = sink * 16 + dy;
  const P = (x, y) => [x * s, (y + lift) * s];
  const disc = (x, y, rx, ry, c, only) => { const [px, py] = P(x, y); g.disc(px, py, rx * s, ry * s, c, only); };
  const line = (x0, y0, x1, y1, c, t = 1) => { const [a, b] = P(x0, y0); const [d, e] = P(x1, y1); g.line(a, b, d, e, c, Math.max(1, Math.round(t * s))); };
  const set = (x, y, c) => { const [px, py] = P(x, y); g.set(px, py, c); };
  // A filled, turned ellipse; fn(u, v) picks each pixel's colour (u, v from -1 to 1 across it).
  const blob = (cx, cy, rx, ry, ang, fn) => {
    const [pcx, pcy] = P(cx, cy);
    const Rx = rx * s;
    const Ry = ry * s;
    const R = Math.max(Rx, Ry) + 1;
    const co = Math.cos(ang);
    const si = Math.sin(ang);
    for (let y = Math.floor(pcy - R); y <= pcy + R; y++) {
      for (let x = Math.floor(pcx - R); x <= pcx + R; x++) {
        const dx = x - pcx;
        const dy2 = y - pcy;
        const u = (dx * co + dy2 * si) / Rx;
        const v = (-dx * si + dy2 * co) / Ry;
        if (u * u + v * v > 1) continue;
        const c = fn(u, v);
        if (c) g.set(x, y, c);
      }
    }
  };
  const hot = glow > 1.5 ? 'y' : glow > 0.5 ? 'o' : 'R';

  // The scale: a long rounded shield of black, propped up in the pool, its mouth to the left and down.
  const SX = 39;
  const SY = 25;
  blob(SX, SY, 17.5, 21, -0.32, (u, v) => {
    const r = Math.sqrt(u * u + v * v);
    // Growth ridges, round and round like a fingernail's.
    if (Math.abs(r - 0.78) < 0.045 || Math.abs(r - 0.56) < 0.045 || Math.abs(r - 0.34) < 0.05) return 'v';
    // The gloss: a bright crescent at the top left, and a band that goes round when it spins.
    const sa = spin * TAU;
    const band = u * Math.cos(sa) + v * Math.sin(sa);
    if (r > 0.6 && r < 0.9 && band < -0.55 && band > -0.75) return 'M';
    if (r > 0.5 && band < -0.45 && band > -0.85) return 'm';
    // A green sheen deep in the black, low on the right.
    if (r > 0.7 && u > 0.35 && v > 0.1) return (Math.round((u + v) * 9) % 2 ? 'q' : 'N');
    return r > 0.9 ? 'N' : 'n';
  });
  // The bright spot of the gloss.
  const sa = spin * TAU;
  set(SX - Math.cos(sa) * 9 - 1, SY - Math.sin(sa) * 11 - 2, 'W');
  set(SX - Math.cos(sa) * 9, SY - Math.sin(sa) * 11 - 2, 'M');
  // Its mouth: the dark inside of the scale, where the crab lives.
  blob(26, 36, 9.5, 6.5, -0.3, () => 'k');

  // The crab: how far out it is moves its head from inside the mouth out to the left.
  const hx = lerp(28, 19, o);
  const hy = lerp(37, 32, o);
  // Walking legs, stepping down into the pool.
  if (o > 0.35) {
    for (let i = 0; i < 3; i++) {
      const kx = hx - 4 + i * 3;
      line(hx - 1 + i * 2, hy + 3, kx - 3, hy + 6 - i, 'A', 1.6);
      line(kx - 3, hy + 6 - i, kx - 4 + i, 47, 'a', 1.4);
      set(kx - 3, hy + 6 - i, 'b');
    }
  }
  // The body, rust-red, its front plates paler.
  disc(hx, hy, 7 * lerp(0.7, 1, o), 5 * lerp(0.7, 1, o), 'A');
  disc(hx - 1.5, hy - 1.5, 4.2, 2.6, 'b', ['A']);
  set(hx - 3, hy - 2, 'B');
  // The eyes on their stalks: they peep out even when it's tucked in.
  const peep = Math.max(0.55, o);
  const stalk = (bx, by, len, side) => {
    const tx = bx + look * 2.5 - side * 1.2;
    const ty = by - len * peep;
    line(bx, by, tx, ty, 'A', 1.6);
    if (eye === 'x') { set(tx - 1, ty - 1, 'k'); set(tx + 1, ty + 1, 'k'); set(tx + 1, ty - 1, 'k'); set(tx - 1, ty + 1, 'k'); set(tx, ty, 'k'); return; }
    if (eye === 'shut') { line(tx - 1.5, ty, tx + 1.5, ty, 'k'); return; }
    disc(tx, ty, eye === 'wide' ? 2.4 : 2, eye === 'wide' ? 2.4 : 2, 'e');
    set(tx - 0.8 + look * 0.5, ty - 0.8, 'w');
    // A cross little brow over each eye; glaring, it comes right down.
    const lowBrow = eye === 'glare' ? 1 : eye === 'half' ? 0.6 : 0;
    line(tx - 2.4, ty - 3 + lowBrow * (side > 0 ? 1.6 : 0), tx + 2.4, ty - 3 + lowBrow * (side < 0 ? 1.6 : 0), 'k');
    if (eye === 'half') line(tx - 1.5, ty - 1, tx + 1.5, ty - 1, 'A');
  };
  stalk(hx - 2, hy - 3, 11, -1);
  stalk(hx + 2.5, hy - 3.5, 13, 1);
  // A claw: an arm out to its pincer; `size` 1 for the big one.
  const claw = (bx, by, size, lift2, open, tucked) => {
    const ex = tucked ? 24 : bx - 6 * size;
    const ey = tucked ? 35 : by + 3 - lift2 * 9 * size;
    const cx = tucked ? 21 : bx - 11 * size;
    const cy = tucked ? 35 : by + 1 - lift2 * 15 * size;
    if (!tucked) {
      line(bx, by, ex, ey, 'A', 2.6 * size);
      line(ex, ey, cx + 2, cy, 'A', 2.6 * size);
      set(ex, ey, 'b');
    }
    // The palm of the claw, crusted with clinker.
    disc(cx, cy, 5.6 * size, 4.2 * size, 'A');
    disc(cx - 1, cy - 1.2, 3.6 * size, 2.2 * size, 'b', ['A']);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.39;
      const r = (1.5 + (i % 3)) * size;
      set(cx + Math.cos(a) * r + 1, cy + Math.sin(a) * r * 0.8, i % 2 ? 'c' : 'C');
    }
    // The two fingers of the pincer, pale at the tips.
    const gap = open * 3.2 * size;
    const fx = cx - 7.5 * size;
    line(cx - 3 * size, cy - 1, fx, cy - 1.5 - gap, 'A', 2.2 * size);
    line(cx - 3 * size, cy + 1.5, fx + 0.5, cy + 2 + gap, 'a', 1.8 * size);
    set(fx, cy - 1.5 - gap, 'f');
    set(fx - 1, cy - 1.5 - gap, 'f');
    set(fx + 0.5, cy + 2 + gap, 'f');
  };
  const tucked = o < 0.3;
  if (!tucked) claw(hx + 1, hy + 2, 0.6, claws * 0.9, snap, false);
  claw(hx - 2, hy + 3, 1, claws, snap, tucked);

  // The pool, the slag it sits in, all round the front: everything below its surface is under it.
  const PY = 45.5;
  blob(30, PY + 1.5 - lift, 29, 5.2, 0, (u, v) => {
    const r = Math.sqrt(u * u + v * v);
    if (r > 0.86) return 'r';
    if (v < -0.55) return 'R';
    const ph = Math.sin(u * 9 + boil * TAU) + Math.cos(v * 5 - boil * TAU * 2);
    return ph > 1.1 ? hot : ph > 0.2 ? 'R' : 'o';
  });
  // Bubbles on the surface of the slag, swelling and bursting.
  for (const [bx, ph] of [[10, 0], [33, 0.33], [50, 0.66]]) {
    const k = (boil + ph) % 1;
    if (k < 0.7) disc(bx, PY - k * 1.5 - lift, 0.6 + k * 1.6, 0.6 + k * 1.4, k > 0.5 ? 'y' : 'o');
    else set(bx, PY - 2.5 - lift, 'y');
  }
  // A crust or two of cooled slag floating.
  line(15, PY + 2 - lift, 19, PY + 2 - lift, 'C');
  line(41, PY + 3 - lift, 44, PY + 3 - lift, 'c');
  g.outline('k');
  return g.rows();
}

const FLASH = { n: 'm', N: 'M', A: 'B', a: 'b', b: 'f', m: 'W' };

export const SHELLBACK_SPRITE = drawShell({ out: 0.85, claws: 0.25 });
export const SHELLBACK_CLAWS_SPRITE = drawShell({ out: 1, claws: 1, snap: 1, eye: 'glare', glow: 2 });
export const SHELLBACK_BEATEN_LAST = drawShell({ out: 0, eye: 'half', glow: 0.6 });

const anim = (allClaws) => {
  const base = allClaws ? { out: 1, claws: 0.9, eye: 'glare', glow: 2 } : { out: 0.85, claws: 0.25, eye: 'on', glow: 1 };
  return {
    chips: ['#121218', '#a8502a', '#ff7a1a'],
    // It sits in its pool and glowers: the eyestalks turn to look about, a claw flexes, the slag bubbles.
    idle: loop(16, (t) => drawShell({
      ...base,
      look: swing(t, 1) * 0.8,
      snap: Math.max(0, swing(t, 2)) * (allClaws ? 0.8 : 0.4),
      claws: base.claws + 0.08 * rise(t),
      boil: t,
      dy: -Math.round(rise(t)),
      spin: 0.05 * swing(t),
    }), 8),
    windup: {
      fps: 16,
      frames: [
        ...ease(5, (k) => drawShell({ ...base, claws: lerp(base.claws, 1, k), snap: k, eye: 'glare', boil: k * 0.5 }), back),
        ...held(drawShell({ ...base, claws: 1, snap: 1, eye: 'glare', boil: 0.5 }), 2),
        ...ease(4, (k) => drawShell({ ...base, claws: 1, snap: 1 - k, eye: 'glare', boil: 0.5 + k * 0.3 }), out),
      ],
    },
    hurt: {
      fps: 14,
      frames: [
        recolour(drawShell({ ...base, out: 0.55, eye: 'x' }), FLASH),
        drawShell({ ...base, out: 0.45, eye: 'x', claws: 0 }),
        drawShell({ ...base, out: 0.6, eye: 'shut', claws: 0.2 }),
        drawShell({ ...base, eye: 'glare' }),
      ],
    },
    // Beaten: it pulls right in, slowly, and only its eyes show, drooping.
    death: {
      fps: 8,
      frames: [
        ...ease(3, (k) => drawShell({ ...base, eye: 'wide', claws: base.claws * (1 - k) })),
        ...ease(7, (k) => drawShell({ out: lerp(base.out, 0, k), claws: 0, eye: k > 0.5 ? 'half' : 'wide', glow: lerp(base.glow, 0.6, k), boil: k }), inOut),
        ...held(drawShell({ out: 0, eye: 'half', glow: 0.6 }), 4),
      ],
    },
    // Spared: it lowers its claws, settles back into its scale, and looks at you a long time.
    spared: {
      fps: 8,
      frames: [
        ...ease(6, (k) => drawShell({ out: lerp(base.out, 0.5, k), claws: lerp(base.claws, 0, k), eye: 'on', glow: lerp(base.glow, 1, k), boil: k }), inOut),
        ...loop(16, (t) => drawShell({ out: 0.5, eye: 'half', look: swing(t) * 0.3, glow: 1, boil: t })).frames,
      ],
    },
  };
};

export const SHELLBACK_ANIM = anim(false);
export const SHELLBACK_CLAWS_ANIM = anim(true);

// --- The overworld: the same drawing at 48x42. ---
const ow = (pose) => drawShell(pose, 'ow');
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i}`, rows]));

// Tucked in its scale in the slag, eyes peeping: it breathes, its eyestalks turn one way and the other.
export const SHELLBACK_OW_IDLE_SPRITES = frames(loop(8, (t) => ow({ out: 0.15, eye: 'on', look: swing(t) * 0.9, boil: t, dy: -Math.round(rise(t) * 0.6) })).frames);
// It heaves up out of the slag: from under it, out of its scale, claws up. (Once.)
const riseFrames = [
  ...ease(3, (k) => ow({ out: 0.15, eye: 'wide', look: 0, boil: k, glow: 1 + k })),
  ...ease(5, (k) => ow({ out: lerp(0.15, 1, k), claws: k * 0.6, eye: 'glare', boil: 0.3 + k, dy: -Math.round(Math.sin(Math.PI * k) * 3), glow: 2 }), out),
  ...ease(3, (k) => ow({ out: 1, claws: lerp(0.6, 1, k), snap: k, eye: 'glare', boil: 0.8 + k, glow: 2 - k }), back),
  ...held(ow({ out: 1, claws: 1, snap: 1, eye: 'glare', glow: 1 }), 2),
];
export const SHELLBACK_OW_RISE_SPRITES = frames(riseFrames);
// Out of its scale, claws up and snapping, cross.
export const SHELLBACK_OW_STAND_SPRITES = frames(loop(8, (t) => ow({ out: 1, claws: 0.85 + 0.15 * rise(t), snap: Math.max(0, swing(t, 2)), eye: 'glare', look: swing(t) * 0.4, boil: t })).frames);
// It lowers its claws and backs into its scale. (Once; then shellback_ow_idle.)
export const SHELLBACK_OW_SETTLE_SPRITES = frames([
  ...ease(6, (k) => ow({ out: lerp(1, 0.15, k), claws: lerp(0.8, 0, k), eye: k > 0.6 ? 'half' : 'on', boil: k }), inOut),
  ...held(ow({ out: 0.15, eye: 'half', boil: 1 }), 2),
]);

// --- Its room prop (props.js spreads these in): the first frame of shellback_ow_idle, so its scenes'
// actor takes over from it seamlessly. ---
const colors = new Map();
const propPalette = {};
// (Characters in their own block of the prop palette, so nothing else's clash.)
function char(hex) {
  if (!colors.has(hex)) {
    const c = String.fromCharCode(0xaf00 + colors.size);
    colors.set(hex, c);
    propPalette[c] = hex;
  }
  return colors.get(hex);
}
const toProp = (rows, pal) => rows.map((row) => [...row].map((ch) => (ch === '.' ? '.' : char(pal[ch]))).join(''));

export const SHB_PALETTE_EXTRA = propPalette;
export const SHB_PROP_SPRITES = {
  sr_shellback: toProp(SHELLBACK_OW_IDLE_SPRITES.f0, SHELLBACK_PALETTE),
};
export const SHB_FOOTPRINTS = { sr_shellback: 3 };
