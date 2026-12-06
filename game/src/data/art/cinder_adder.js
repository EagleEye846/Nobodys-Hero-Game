import { Pix, dissolve, recolour } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, back, lerp } from './animKit.js';

// (draft) The CINDER ADDER, 48x30, facing left: a heath adder lying coiled on
// the warm ash, black and grey, with the zigzag down its back made of embers.
// Its head is up off the coil, flat and wide, with the V on its crown and red
// eyes slit down the middle; its tongue keeps tasting the air. It basks: all
// it wants is to be warm and left alone. Idle, a glow runs down the zigzag
// and its head sways, the tongue flicking; before an attack it draws its head
// back into an S and the zigzag blazes; hit, it recoils; beaten, its head
// sinks to the ash and the zigzag goes out from the tail up; spared, it lays
// its chin on its coils and half shuts its eyes, basking.
// Drawn in code (see pixKit.js), timed with animKit.js.
export const CINDER_ADDER_PALETTE = {
  k: '#0c0a0b',
  c: '#2e2828',
  C: '#4a4240',
  s: '#6a605a',
  b: '#8a7a68',
  e: '#ff8c1a',
  E: '#ffd25e',
  r: '#a8401a',
  y: '#fff4c8',
  t: '#e0485a',
  g: '#8d8781',
};

const W = 48;
const H = 30;
const CX = 31;
const CY = 21;

// pose: lift (how high the head is held), reach (head forward, + to the left),
// sway (the neck's S, -1..1), tongue (0 in, 1 out, 2 forked wide), eye ('on' |
// 'slit' | 'x' | 'soft' | 'out'), glow (0 out, 1 warm, 2 blazing), pulse (0..1,
// where a brighter glow is running along the zigzag), dark (0..1 of the zigzag
// gone out from the tail), breathe (the coil swelling, 0..1).
function drawAdder(pose) {
  const {
    lift = 11, reach = 0, sway = 0, tongue = 0, eye = 'on', glow = 1, pulse = -1, dark = 0, breathe = 0,
  } = pose;
  const g = new Pix(W, H);
  const hx = 9 - reach;
  const hy = CY - lift;
  // The body, tail to head, as points with a thickness. The coil is piled up:
  // the inner turns lie on top of the outer ones, a little higher.
  const pts = [];
  const N = 84;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    let x;
    let y;
    let th;
    if (s <= 0.72) {
      const u = s / 0.72;
      const a = u * 3 * Math.PI;
      const r = lerp(4, 12.5 + breathe * 0.6, u);
      x = CX + Math.cos(a) * r;
      y = CY + Math.sin(a) * r * 0.42 - (1 - u) * 3;
      th = lerp(2.4, 5.4 + breathe * 0.3, Math.min(1, u * 1.6));
    } else {
      const u = (s - 0.72) / 0.28;
      const x0 = CX - 12.5;
      const y0 = CY;
      const x1 = lerp(x0, hx, 0.35) + sway * 4;
      const y1 = CY - 1;
      x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * x1 + u * u * (hx + 3);
      y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * y1 + u * u * (hy + 1);
      x += Math.sin(u * Math.PI * 2) * sway * 1.5 * (1 - u);
      th = lerp(5.2, 3.6, u);
    }
    pts.push({ x, y, th, s });
  }
  // Which way is "up" across the body at each point (for the lit top and the zigzag).
  pts.forEach((p, i) => {
    const q = pts[Math.max(0, i - 1)];
    const n = pts[Math.min(pts.length - 1, i + 1)];
    const dx = n.x - q.x;
    const dy = n.y - q.y;
    const len = Math.hypot(dx, dy) || 1;
    p.nx = -dy / len;
    p.ny = dx / len;
    if (p.ny > 0) { p.nx = -p.nx; p.ny = -p.ny; }
  });
  // Painted outer coil first, then inward to the tail (on top), then the neck
  // last; each pixel remembers which point painted it last.
  const order = [];
  for (let i = pts.length - 1; i >= 0; i--) if (pts[i].s <= 0.72) order.push(i);
  for (let i = 0; i < pts.length; i++) if (pts[i].s > 0.72) order.push(i);
  const owner = Array.from({ length: H }, () => Array(W).fill(-1));
  order.forEach((i, rank) => {
    const p = pts[i];
    p.rank = rank;
    const r = p.th / 2;
    for (let y = Math.floor(p.y - r); y <= Math.ceil(p.y + r); y++) {
      for (let x = Math.floor(p.x - r); x <= Math.ceil(p.x + r); x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        if ((x - p.x) ** 2 + (y - p.y) ** 2 > r * r + 0.01) continue;
        owner[y][x] = rank;
        g.set(x, y, 'c');
      }
    }
  });
  const mine = (x, y, rank, slack = 3) => {
    const o = owner[Math.round(y)]?.[Math.round(x)];
    return o !== undefined && o >= 0 && Math.abs(o - rank) <= slack;
  };
  // The paler underside and lit top, where that point shows.
  for (const p of pts) {
    if (p.th <= 3) continue;
    const ux = p.x - p.nx * (p.th / 2 - 0.6);
    const uy = p.y - p.ny * (p.th / 2 - 0.6);
    if (mine(ux, uy, p.rank)) g.set(ux, uy, 'b');
    const tx = p.x + p.nx * (p.th / 2 - 0.8);
    const ty = p.y + p.ny * (p.th / 2 - 0.8);
    if (mine(tx, ty, p.rank)) g.set(tx, ty, 'C');
  }
  // A dark seam where one turn of the coil lies over another.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const o = owner[y][x];
      if (o < 0) continue;
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = owner[y + ay]?.[x + ax];
        if (q !== undefined && q > o + 10) { g.set(x, y, 'k'); break; }
      }
    }
  }
  // The head: flat, wide at the back, with the snout to the left.
  g.disc(hx + 1, hy, 4.6, 3, 'c');
  g.disc(hx - 2, hy + 0.5, 2.6, 2, 'c');
  g.disc(hx + 1, hy - 1, 3, 1.4, 'C', ['c']);
  g.set(hx - 4, hy + 1, 'C');
  g.outline('k');
  // The zigzag of embers down its back, a joined-up line, only where that bit
  // of the body shows (going out from the tail when it dies).
  const lit = glow <= 0 ? 'r' : glow > 1 ? 'E' : 'e';
  let prev = null;
  for (let i = 3; i < pts.length - 3; i++) {
    const p = pts[i];
    if (p.th < 3) { prev = null; continue; }
    const zig = ((i % 6) < 3 ? 1 : -1) * Math.min(1.4, p.th / 2 - 1);
    const at = { x: p.x + p.nx * zig, y: p.y + p.ny * zig, p };
    if (prev && i % 3 === 0) {
      const n = 4;
      for (let k = 0; k <= n; k++) {
        const x = lerp(prev.x, at.x, k / n);
        const y = lerp(prev.y, at.y, k / n);
        const pp = k < n / 2 ? prev.p : p;
        if (!mine(x, y, pp.rank, 4)) continue;
        if (pp.s < dark) { if (k === 0) g.set(x, y, 's'); continue; }
        const hot = pulse >= 0 && Math.abs(pp.s - pulse) < 0.07;
        g.set(x, y, hot ? (glow > 1 ? 'y' : 'E') : lit);
      }
    }
    if (i % 3 === 0) prev = at;
  }
  // The V on its crown.
  if (dark < 0.98) {
    g.set(hx + 4, hy - 2, lit);
    g.set(hx + 3, hy - 1, lit);
    g.set(hx + 2, hy - 2, lit);
    g.set(hx + 5, hy - 1, lit);
  }
  // Ash on its coils.
  for (const [ax, ay] of [[-6, -4], [3, -5], [8, -3], [-1, -5]]) if (g.get(CX + ax, CY + ay) === 'c') g.set(CX + ax, CY + ay, 'g');
  // The eye: red, with a slit.
  const ex = hx - 1;
  const ey = hy - 1;
  if (eye === 'on') { g.set(ex, ey, 'E'); g.set(ex + 1, ey, 'r'); g.set(ex, ey + 1, 'k'); }
  else if (eye === 'slit') { g.set(ex - 1, ey, 'e'); g.set(ex, ey, 'k'); g.set(ex + 1, ey, 'e'); g.set(ex, ey - 1, 'E'); }
  else if (eye === 'soft') { g.set(ex, ey + 1, 'r'); g.set(ex + 1, ey + 1, 'r'); }
  else if (eye === 'out') g.set(ex, ey, 's');
  else { g.set(ex - 1, ey - 1, 'y'); g.set(ex + 1, ey + 1, 'y'); g.set(ex, ey, 'y'); g.set(ex + 1, ey - 1, 'y'); g.set(ex - 1, ey + 1, 'y'); }
  // The tongue, tasting the air.
  if (tongue > 0) {
    const tx = hx - 5;
    const ty = hy + 1;
    g.line(tx, ty, tx - 2, ty, 't');
    if (tongue > 1) { g.set(tx - 3, ty - 1, 't'); g.set(tx - 3, ty + 1, 't'); g.set(tx - 4, ty - 1, 't'); g.set(tx - 4, ty + 1, 't'); }
    else { g.set(tx - 3, ty - 1, 't'); g.set(tx - 3, ty + 1, 't'); }
  }
  return g.rows();
}

const FLASH = { c: 's', C: 'y', b: 'y', s: 'y' };

export const CINDER_ADDER_SPRITE = drawAdder({});

// (draft) How it moves. Idle (8 a second, 3 s): its neck sways in a slow S
// and the head bobs with it; a brighter glow runs down the zigzag from the
// head to the tail once a loop; the coils breathe; the tongue flicks twice.
// Windup (about 0.8 s): the head draws back and up into a tight S, the
// tongue forks wide, the eye slits and the zigzag blazes, and it holds,
// then eases forward. Hit: it recoils, head thrown back and down. Beaten:
// its head sinks to the ash and the zigzag goes out from the tail up.
// Spared: it lays its chin on its coils, half shuts its eyes, and basks, a
// slow warm glow going down it.
export const CINDER_ADDER_ANIM = {
  chips: ['#2e2828', '#ff8c1a', '#8a7a68'],
  idle: loop(24, (t, i) => drawAdder({
    lift: 11 + Math.round(swing(t, 1) * 0.8),
    sway: swing(t, 1) * 0.6,
    reach: Math.round(swing(t, 1, 1) * 0.8),
    pulse: 1 - t,
    breathe: rise(t),
    tongue: i === 6 || i === 16 ? 1 : i === 7 || i === 17 ? 2 : 0,
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(5, (k) => drawAdder({ lift: lerp(11, 14, k), reach: Math.round(lerp(0, -4, k)), sway: lerp(0, -1, k), eye: 'slit', glow: k > 0.5 ? 2 : 1, tongue: 1 }), out),
      ...held(drawAdder({ lift: 14, reach: -4, sway: -1, eye: 'slit', glow: 2, tongue: 2, pulse: 0.8 }), 2),
      ...ease(4, (k) => drawAdder({ lift: 14, reach: -4, sway: -1, eye: 'slit', glow: 2, tongue: 2, pulse: 0.8 - k * 0.6 })),
      ...held(drawAdder({ lift: 14, reach: -4, sway: -1, eye: 'slit', glow: 2, tongue: 0, pulse: 0.2 }), 2),
      ...ease(3, (k) => drawAdder({ lift: lerp(14, 12, k), reach: Math.round(lerp(-4, 1, k)), sway: lerp(-1, 0.2, k), eye: 'slit', glow: 2 }), back),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawAdder({ lift: 13, reach: -5, sway: -0.8, eye: 'x' }), FLASH),
      drawAdder({ lift: 13, reach: -5, sway: -0.8, eye: 'x' }),
      drawAdder({ lift: 9, reach: -4, sway: -0.5, eye: 'x' }),
      drawAdder({ lift: 8, reach: -3, sway: -0.3, eye: 'slit' }),
      drawAdder({ lift: 9, reach: -1, sway: 0, eye: 'slit', tongue: 1 }),
      drawAdder({ lift: 10, reach: 0, sway: 0, eye: 'on' }),
      drawAdder({ lift: 11, reach: 0, sway: 0, eye: 'on' }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawAdder({ lift: lerp(11, 13, k), reach: Math.round(-2 * k), sway: -0.6 * k, eye: 'x', glow: 2 }), out),
      ...ease(6, (k) => drawAdder({ lift: lerp(13, 3, k), reach: Math.round(lerp(-2, 2, k)), sway: lerp(-0.6, 0.3, k), eye: 'x', glow: 1 }), inOut),
      ...ease(8, (k) => drawAdder({ lift: 3, reach: 2, sway: 0.3, eye: 'out', glow: 1, dark: lerp(0, 1, k) }), (k) => k),
      ...ease(4, (k) => dissolve(drawAdder({ lift: 3, reach: 2, sway: 0.3, eye: 'out', glow: 0, dark: 1 }), k * 0.85, 11)),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawAdder({ lift: lerp(11, 5, k), reach: Math.round(lerp(0, -1, k)), eye: 'soft' })),
      ...loop(16, (t) => drawAdder({ lift: 5, reach: -1, eye: 'soft', pulse: 1 - t, breathe: rise(t), tongue: 0 })).frames,
    ],
  },
};
