import { Pix, dissolve, recolour } from './pixKit.js';
import { loop, ease, held, rise, out, back } from './animKit.js';

// (draft, 29 Nov 2026) The CULLET, 44x30, facing left: a heap of broken glass that crawls. When
// the star came down the glass it made cracked as it cooled, and some of the pieces never settled:
// they hold together in a heap of bottle green, amber and smoky clear shards, every edge catching
// the light, and creep about on slivers of themselves like a crab on too many legs. It is always
// rebuilding itself, always trying to get the pieces to fit, and they never quite do. It is fussy
// about it. At the front, a big curved piece like the bottom of a bowl makes a brow, and two amber
// glints look out from the dark gap under it. Idle, it creeps on the spot, its slivers stepping,
// a piece or two shifting and settling, a glint running over the edges; before an attack the
// pieces lift and stand up on end, all edges, and glint all at once; hit, the heap jumps apart and
// clatters back together, one piece late; beaten, it slumps flat into a spill of glass and the
// eyes go out; spared, it pulls itself into one neat tidy pile, very pleased. Drawn in code (see
// pixKit.js), timed with animKit.js.
export const CULLET_PALETTE = {
  k: '#050908',
  d: '#0f1e1c',
  g: '#1c3632',
  G: '#2c4e47',
  h: '#6a9e8e',
  w: '#e0f8ee',
  a: '#6a4018',
  A: '#a86a2a',
  E: '#e0a050',
  q: '#34504b',
  Q: '#6c9288',
  e: '#f0b45a',
  y: '#fff0c0',
};

const W = 44;
const H = 30;
const GROUND = 28;

// A tidy random, so the heap is the same heap every load.
function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The pieces of the heap: each a triangle round its own middle, in green, amber or smoky clear,
// laid in a dome from the back of the heap to the front.
const GREEN = ['g', 'G', 'h'];
const AMBER = ['a', 'A', 'E'];
const CLEAR = ['q', 'Q', 'h'];
const SHARDS = (() => {
  const r = lcg(41);
  const list = [];
  for (let i = 0; i < 26; i++) {
    const u = r();
    const v = r();
    // A dome: wide at the foot, narrow at the top.
    const ox = (u - 0.5) * 27 * (1 - v * 0.55);
    const oy = -v * 15 - 1;
    const size = 3.2 + r() * 3.2;
    const turn = r() * Math.PI * 2;
    const pts = [0, 1, 2].map((k) => {
      const a = turn + (k * Math.PI * 2) / 3 + (r() - 0.5) * 0.9;
      const d = size * (0.6 + r() * 0.6);
      return [Math.cos(a) * d, Math.sin(a) * d * 0.8];
    });
    const kind = i % 5 === 2 ? AMBER : i % 4 === 3 ? CLEAR : GREEN;
    // Which way it flies when the heap jumps apart.
    const fly = Math.atan2(oy - 2, ox) + (r() - 0.5) * 0.8;
    list.push({ ox, oy, pts, kind, fly, spin: (r() - 0.5) * 1.2, late: i === 7 });
  }
  return list.sort((s1, s2) => s1.oy - s2.oy || s2.ox - s1.ox);
})();

function tri(g, [ax, ay], [bx, by], [cx, cy], c) {
  const minX = Math.floor(Math.min(ax, bx, cx));
  const maxX = Math.ceil(Math.max(ax, bx, cx));
  const minY = Math.floor(Math.min(ay, by, cy));
  const maxY = Math.ceil(Math.max(ay, by, cy));
  const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  if (Math.abs(area) < 0.01) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const w0 = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / area;
      const w1 = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 >= -0.02 && w1 >= -0.02 && w2 >= -0.02) g.set(x, y, c);
    }
  }
}

// pose: step (0..1 through a crawl), rise (0..1 pieces standing up on end), scatter (0..1 the heap
// jumped apart), flat (0..1 slumped to a spill), glint (0..1 where a glint runs over the heap, or
// -1 for none, 2 for all at once), eye ('on' | 'flare' | 'x' | 'glad' | 'out'), dx (pixels it
// shifts), tidy (0..1 pulled into one neat pile).
function drawCullet(pose) {
  const { step = 0, rise: up = 0, scatter = 0, flat = 0, glint = -1, eye = 'on', dx = 0, tidy = 0 } = pose;
  const g = new Pix(W, H);
  const hx = 23 + dx;
  const hy = GROUND - 2 + flat * 1;
  // Its slivers of legs, stepping by turns (under the heap, so drawn first).
  if (flat < 0.5 && scatter < 0.6) {
    for (let i = 0; i < 5; i++) {
      const lx = hx - 12 + i * 6;
      const phase = Math.sin((step + i * 0.5) * Math.PI * 2);
      const lift = Math.max(0, phase) * 1.5;
      const reach = phase * 1.2;
      g.line(lx, hy - 3, lx - 2 + reach, GROUND - lift, i % 2 ? 'Q' : 'h');
      g.set(lx - 2 + reach, GROUND - lift, 'w');
    }
  }
  // The pieces, back to front.
  SHARDS.forEach((s, i) => {
    const scat = s.late ? Math.max(0, scatter * 1.4 - 0.2) : scatter;
    const lift = up * (0.3 + 0.7 * (-s.oy / 16));
    let x = hx + s.ox * (1 - tidy * 0.25) + Math.cos(s.fly) * scat * 9;
    let y = hy + s.oy * (1 + lift * 0.35 - flat * 0.75) * (1 - tidy * 0.1) + Math.sin(s.fly) * scat * 8 - lift * 2;
    x += flat * s.ox * 0.12;
    // A shuffle as it crawls: the top pieces settle a little behind the bottom ones.
    x += Math.sin((step + i * 0.13) * Math.PI * 2) * 0.6 * (-s.oy / 16);
    const turn = s.spin * scat * 2 + (up > 0 ? (i % 2 ? 1 : -1) * up * 0.5 : 0);
    const pts = s.pts.map(([px, py]) => {
      const c = Math.cos(turn);
      const sn = Math.sin(turn);
      let qx = px * c - py * sn;
      let qy = px * sn + py * c;
      // Standing up on end: taller, thinner.
      qx *= 1 - up * 0.3;
      qy *= 1 + up * 0.5;
      return [x + qx, y + qy];
    });
    const [base, mid, edge] = s.kind;
    tri(g, pts[0], pts[1], pts[2], base);
    // Light through the middle of it, and its top edge catching the light.
    const m = pts.reduce((acc, p) => [acc[0] + p[0] / 3, acc[1] + p[1] / 3], [0, 0]);
    tri(g, pts[0], pts[1], m, mid);
    // Dark edges between the pieces, so each reads as its own, and its top edge catching the light.
    for (let k = 0; k < 3; k++) g.line(pts[k][0], pts[k][1], pts[(k + 1) % 3][0], pts[(k + 1) % 3][1], 'd');
    const top = [...pts].sort((p1, p2) => p1[1] - p2[1]);
    g.line(top[0][0], top[0][1], top[1][0], top[1][1], edge);
    const lit = glint === 2 ? i % 3 === 0 : glint >= 0 && Math.abs(i / SHARDS.length - glint) < 0.025;
    if (lit) {
      const [gx, gy] = top[0];
      g.set(gx, gy, 'w');
      g.set(gx - 1, gy, 'w');
      g.set(gx + 1, gy, 'w');
      g.set(gx, gy - 1, 'w');
      g.set(gx, gy + 1, 'w');
    }
  });
  // The brow at the front, a curved piece like the foot of a bowl, and the dark gap under it.
  if (scatter < 0.5) {
    const bx = hx - 12 + flat * 2 - tidy * 1;
    const by = hy - 7 + flat * 4 - up * 2;
    g.disc(bx + 1, by + 3, 4.6, 2.4, 'd');
    for (let a = Math.PI * 1.05; a < Math.PI * 1.95; a += 0.06) {
      g.set(bx + Math.cos(a) * 6, by + 3 + Math.sin(a) * 4, 'G');
      g.set(bx + Math.cos(a) * 6, by + 2 + Math.sin(a) * 4, 'h');
    }
    // The eyes, two amber glints in the gap.
    const ey = Math.round(by + 3);
    for (const ex of [Math.round(bx - 1), Math.round(bx + 3)]) {
      if (eye === 'on') { g.set(ex, ey, 'e'); g.set(ex, ey - 1, 'y'); }
      else if (eye === 'flare') { g.rect(ex - 1, ey - 1, 2, 2, 'e'); g.set(ex - 1, ey - 1, 'y'); }
      else if (eye === 'glad') { g.set(ex - 1, ey, 'e'); g.set(ex, ey - 1, 'e'); g.set(ex + 1, ey, 'e'); }
      else if (eye === 'x') { g.set(ex - 1, ey - 1, 'A'); g.set(ex + 1, ey + 1, 'A'); g.set(ex, ey, 'A'); g.set(ex + 1, ey - 1, 'A'); g.set(ex - 1, ey + 1, 'A'); }
      else if (eye === 'dim') g.set(ex, ey, 'a');
    }
  }
  g.outline('k');
  // Tidy: a satisfied sparkle on the top of the pile.
  if (tidy > 0.8) { g.set(hx + 2, hy - 20, 'w'); g.set(hx + 1, hy - 20, 'h'); g.set(hx + 3, hy - 20, 'h'); g.set(hx + 2, hy - 21, 'h'); }
  return g.rows();
}

const FLASH = { g: 'h', G: 'w', q: 'Q', Q: 'w', a: 'E', A: 'y', d: 'G' };

export const CULLET_SPRITE = drawCullet({});

// (draft) How it moves. Idle (8 a second, 2 s): it creeps on the spot, its slivers stepping by
// turns, the heap shuffling a piece's width and settling, and a glint running over it from back
// to front. Windup (about 0.9 s): the pieces lift and stand up on end, all edges, the eyes flare,
// and every edge glints at once; then it drops back down. Hit: it flashes, jumps apart, and
// clatters back together, one piece arriving late. Beaten: it slumps flat into a spill of glass,
// the eyes go out, and the spill fades. Spared: it pulls itself into one tidy pile and glints.
export const CULLET_ANIM = {
  chips: ['#3c6058', '#a86a2a', '#9ac4b8'],
  idle: loop(16, (t) => drawCullet({ step: t * 2, glint: t, dx: Math.round(Math.sin(t * Math.PI * 2) * 0.6) }), 8),
  windup: {
    fps: 14,
    frames: [
      ...ease(5, (k) => drawCullet({ rise: k, eye: 'flare', glint: k > 0.6 ? 2 : -1 }), back),
      ...held(drawCullet({ rise: 1, eye: 'flare', glint: 2 }), 4),
      ...ease(4, (k) => drawCullet({ rise: 1 - k, eye: 'flare', glint: k < 0.5 ? 2 : -1, dx: -Math.round(k) })),
    ],
  },
  hurt: {
    fps: 14,
    frames: [
      recolour(drawCullet({ scatter: 0.4, eye: 'x' }), FLASH),
      drawCullet({ scatter: 0.8, eye: 'x' }),
      drawCullet({ scatter: 0.55, eye: 'x' }),
      drawCullet({ scatter: 0.25, eye: 'x' }),
      drawCullet({ scatter: 0.1, eye: 'on' }),
      drawCullet({ scatter: 0, eye: 'on', glint: 0.3 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawCullet({ scatter: 0.3 * k, eye: 'x' })),
      ...ease(6, (k) => drawCullet({ flat: k, scatter: 0.3 * (1 - k), eye: k < 0.5 ? 'x' : 'dim' }), out),
      ...held(drawCullet({ flat: 1, eye: 'out', glint: 0.5 }), 3),
      ...ease(5, (k) => dissolve(drawCullet({ flat: 1, eye: 'out' }), k * 0.85, 23)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawCullet({ scatter: 0.3 * Math.sin(Math.PI * k), tidy: k, eye: 'glad' })),
      ...loop(12, (t) => drawCullet({ tidy: 1, eye: 'glad', glint: t, step: rise(t) * 0.1 })).frames,
    ],
  },
};
