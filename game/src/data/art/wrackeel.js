import { Pix, dissolve, flipV, recolour, clip } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, inn, back, lerp } from './animKit.js';

// The WRACKEEL, 48x32, facing left: a long teal eel that crackles. Pale belly,
// a ragged dorsal fin, a mouthful of little teeth and yellow sparks dancing
// along its back. Idle, it weaves; it coils up tight and glows before it
// attacks; it flinches straight when it's hit; belly-up when it's beaten; and
// it loops about, sparks all gone soft, when it's spared. Drawn in code (see
// pixKit.js): every frame is the same drawing with a different pose.
export const WRACKEEL_PALETTE = {
  k: '#0f1b26',
  b: '#2f8fa8',
  B: '#1d5f78',
  l: '#c4ece4',
  L: '#8fcfc8',
  y: '#fff06a',
  Y: '#ffc83a',
  w: '#ffffff',
  c: '#8ff0ff',
  e: '#fff7a0',
  r: '#d0485a',
  t: '#f4f2ea',
  g: '#6ac0c8',
};

const W = 48;
const H = 32;

// pose: ph (where the wave is), amp (how big), freq (how many bends), mouth (0 shut, 1 open, 2 wide),
// eye ('open' | 'shut' | 'x' | 'glad'), sparks (how many), spin (spark seed), dy.
function drawEel(pose) {
  const { ph = 0, amp = 6, freq = 2.1, mouth = 0, eye = 'open', sparks = 4, spin = 0, dy = 0, glow = false } = pose;
  const g = new Pix(W, H);
  const N = 70;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = 10 + t * 34;
    const y = 15 + dy + Math.sin(ph + t * Math.PI * freq) * amp * (0.2 + t * 0.9);
    const r = 4.3 * (1 - t) ** 0.7 + 1.1;
    pts.push({ x, y, r, t });
  }
  // The dorsal fin first (behind), a ragged comb of spikes.
  pts.forEach((p, i) => {
    if (i % 5 === 0 && p.t > 0.12 && p.t < 0.85) g.line(p.x, p.y - p.r, p.x + 1, p.y - p.r - 2 - (i % 10 === 0 ? 1 : 0), 'B');
  });
  for (const p of pts) g.disc(p.x, p.y, p.r, p.r, 'b');
  for (const p of pts) if (p.t < 0.9) g.disc(p.x, p.y + p.r * 0.45, p.r * 0.7, p.r * 0.45, 'l', 'b');
  for (const p of pts) if (p.t > 0.04) g.disc(p.x, p.y - p.r * 0.5, p.r * 0.6, p.r * 0.3, 'B', 'b');
  for (const p of pts) if (Math.round(p.t * N) % 7 === 0 && p.t < 0.8) g.set(p.x, p.y + p.r * 0.5, 'L');
  // The head: a blunt snout pointing left, and a jaw.
  const hy = pts[0].y;
  g.disc(8.5, hy, 6, 4.2, 'b');
  g.disc(8.5, hy + 2, 4.5, 1.8, 'l', 'b');
  g.rect(2, hy - 1, 3, 3, 'b');
  if (mouth > 0) {
    const open = mouth === 2 ? 4 : 2;
    g.rect(2, hy + 1, 9, open, 'r');
    g.rect(2, hy + 1 + open, 9, 1, 'b');
    for (let x = 3; x < 11; x += 2) { g.set(x, hy + 1, 't'); g.set(x + 1, hy + open, 't'); }
  } else {
    g.line(2, hy + 1, 10, hy + 1, 'k');
    for (let x = 3; x < 10; x += 2) g.set(x, hy + 2, 't');
  }
  // The eye.
  const ex = 9;
  const ey = hy - 2;
  if (eye === 'open') { g.rect(ex, ey, 2, 2, 'e'); g.set(ex, ey, 'k'); }
  else if (eye === 'shut') g.line(ex - 1, ey + 1, ex + 2, ey + 1, 'k');
  else if (eye === 'x') { g.set(ex - 1, ey, 'k'); g.set(ex + 1, ey, 'k'); g.set(ex, ey + 1, 'k'); g.set(ex - 1, ey + 2, 'k'); g.set(ex + 1, ey + 2, 'k'); }
  else if (eye === 'glad') { g.set(ex - 1, ey + 1, 'k'); g.set(ex, ey, 'k'); g.set(ex + 1, ey, 'k'); g.set(ex + 2, ey + 1, 'k'); }
  g.outline('k');
  // Sparks along its back, jumping a little each frame.
  for (let i = 0; i < sparks; i++) {
    const p = pts[Math.floor(((i * 0.23 + 0.12 + spin * 0.07) % 0.9) * N)];
    const sx = p.x + ((i * 5 + spin * 3) % 5) - 2;
    const sy = p.y - p.r - 3 - ((i + spin) % 3);
    const c = i % 2 ? 'y' : 'c';
    g.set(sx, sy, c);
    g.set(sx - 1, sy, 'Y');
    g.set(sx + 1, sy, 'Y');
    g.set(sx, sy - 1, c);
    g.set(sx, sy + 1, c);
    if (glow) g.set(sx + 2, sy + 2, 'y');
  }
  return g.rows();
}

const FLASH = { b: 'w', B: 'L', l: 'w', L: 'w', g: 'w' };

export const WRACKEEL_SPRITE = drawEel({ ph: 0.6, amp: 6, mouth: 0, sparks: 4 });

// (draft) How it moves. Idle (10 frames a second): it swims in place, a
// smooth wave running down its whole length from head to tail (two waves a
// loop), the bends growing a little and easing off on a slower breath; the
// sparks crackle along its back, hopping a few times a second; its jaw works
// once and it blinks. Windup: it pulls back into tight bends, slowly, the
// sparks crowding on and the glow coming up, mouth gaping, holds, and lets
// the coil out. Hit: it jolts straight with a flash and wriggles back into
// its wave. Beaten: it goes slack and rolls belly-up, the sparks dying, and
// fades; spared, it loops about lazily, the sparks gone soft.
const spark = (i) => Math.floor(i / 3);
export const WRACKEEL_ANIM = {
  chips: ['#2f8fa8', '#fff06a', '#c4ece4'],
  idle: loop(30, (t, i) => drawEel({
    ph: 0.6 + TAU * 2 * t,
    amp: 6 + 0.8 * swing(t),
    mouth: t > 0.4 && t < 0.52 ? 1 : 0,
    eye: i === 22 ? 'shut' : 'open',
    sparks: 4,
    spin: spark(i),
  }), 10),
  windup: {
    fps: 20,
    frames: [
      ...ease(6, (k, i) => drawEel({ ph: 0.6 + 2 * k, amp: lerp(6, 10, k), freq: lerp(2.1, 3.6, k), mouth: k > 0.5 ? 1 : 0, sparks: Math.round(4 + 6 * k), spin: spark(i), glow: k > 0.6 }), inOut),
      ...[0, 1, 2, 3].map((j) => drawEel({ ph: 2.6 + j * 0.5, amp: 10, freq: 3.6, mouth: 2, sparks: 12, spin: 3 + j, glow: true })),
      ...ease(5, (k, i) => drawEel({ ph: 4.6 + 1.5 * k, amp: lerp(10, 6, k), freq: lerp(3.6, 2.1, k), mouth: k > 0.5 ? 0 : 2, sparks: Math.round(12 - 8 * k), spin: 8 + spark(i), glow: k < 0.4 }), back),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawEel({ ph: 0.3, amp: 1, freq: 1.4, mouth: 2, eye: 'x', sparks: 0 }), FLASH),
      drawEel({ ph: 0.3, amp: 1, freq: 1.4, mouth: 2, eye: 'x', sparks: 0, dy: -1 }),
      drawEel({ ph: 0.8, amp: 2, freq: 1.6, mouth: 2, eye: 'x', sparks: 1, spin: 1 }),
      drawEel({ ph: 1.6, amp: 3.5, freq: 1.8, mouth: 1, eye: 'shut', sparks: 2, spin: 2 }),
      drawEel({ ph: 2.4, amp: 5, freq: 2, mouth: 0, sparks: 3, spin: 3 }),
      drawEel({ ph: 3.2, amp: 6, freq: 2.1, mouth: 0, sparks: 4, spin: 4 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawEel({ ph: 0.6 + k, amp: lerp(6, 3, k), freq: lerp(2.1, 1.5, k), mouth: 1, eye: 'x', sparks: 3, spin: Math.round(k * 2) }), out),
      ...ease(8, (k, i) => {
        const belly = flipV(drawEel({ ph: 1.2 + 0.4 * k, amp: lerp(2.5, 1, k), freq: 1.5, mouth: 1, eye: 'x', sparks: Math.max(0, Math.round(3 - 4 * k)), spin: i, dy: 2 }));
        return k > 0.5 ? dissolve(belly, (k - 0.5) * 1.4, 11) : belly;
      }, inOut),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawEel({ ph: 0.6 + k, amp: lerp(6, 7, k), freq: lerp(2.1, 2.6, k), eye: k > 0.5 ? 'glad' : 'open', sparks: 2 })),
      ...loop(20, (t, i) => drawEel({ ph: 1.6 + TAU * t, amp: 7, freq: 2.6, mouth: 1, eye: 'glad', sparks: 2, spin: Math.floor(i / 5) })).frames,
    ],
  },
};
