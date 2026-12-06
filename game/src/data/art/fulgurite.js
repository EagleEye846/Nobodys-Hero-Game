import { Pix, flash, crumble } from './ch5Kit.js';
import { loop, ease, held, swing, out, inOut, lerp } from './animKit.js';

// (draft, 29 Nov 2026) The FULGURITE, 44x46, seen from the front: lightning, caught. When the star came
// down on the Glass Hollow a hundred years ago it threw a bolt into the sand, and the bolt ran to glass in
// the shape it was in: a forking tangle of fused tubes, bottle-green and hollow, crusted with sand on the
// outside, with amber up top where the heat was worst. Lightning forks downward, so it stands on the tips of
// its own forks like a chandelier set down on the floor. It has stood that way ever since and never got over
// the fright. It is highly strung (all of it, every fork) and anything at all sets it ringing. Where the
// bolt split is a knot with two wide eyes in it. Idle, a bead of light runs down the forks and they quiver;
// before an attack a crackle runs through it, knot to tips, and the open ends go white-hot; hit, it rings:
// the whole tangle shudders; beaten, cracks run through it and it falls apart in pieces;
// spared, the light in it slows to a warm glow and its eyes close. Drawn in code (see ch5Kit.js), timed
// with animKit.js.
export const FULGURITE_PALETTE = {
  k: '#0b1413',
  d: '#12201f',
  g: '#2e5250',
  m: '#467a72',
  G: '#7ab0a0',
  w: '#c4ecdc',
  c: '#7a6c52',
  C: '#a8966e',
  a: '#a86a2a',
  A: '#e0a050',
  y: '#fcd890',
  h: '#070d0c',
  E: '#fff8e0',
  x: '#5a2e14',
};

const W = 44;
const H = 46;

// The tangle, as paths out from the knot at the top (each a list of points) and how thick each is drawn.
// Lightning forks DOWNWARD, so it stands on the tips of its own forks like a chandelier set down on the
// floor: the spike on top is where the bolt came in, and the knot under it is where it split (its face).
const KNOT = [22, 10];
const PATHS = [
  { pts: [[22, 8], [21, 5], [23, 3], [22, 0]], t: 3, trunk: true },
  { pts: [[19, 11], [14, 14], [16, 19], [9, 24], [12, 30], [5, 37], [7, 44]], t: 3 },
  { pts: [[9, 24], [4, 25], [2, 31]], t: 2 },
  { pts: [[12, 30], [16, 34], [13, 40]], t: 2 },
  { pts: [[25, 11], [30, 14], [28, 19], [35, 24], [32, 30], [39, 37], [37, 44]], t: 3 },
  { pts: [[35, 24], [40, 26], [42, 31]], t: 2 },
  { pts: [[32, 30], [28, 34], [31, 40]], t: 2 },
  { pts: [[22, 13], [24, 19], [20, 25], [24, 31], [20, 37], [22, 44]], t: 3 },
  { pts: [[20, 25], [16, 28]], t: 2 },
  { pts: [[16, 19], [20, 20]], t: 2 },
];

// A point a share `u` (0..1) of the way along a path.
function along(pts, u) {
  const lens = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(l);
    total += l;
  }
  let d = Math.max(0, Math.min(1, u)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] ? Math.min(1, d / lens[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}

// pose: hum (0..1 where the light running up it is), quiver (-1..1 the tips' tremble),
// crackle (0 none .. 1 lit knot to tips), hot (tips white-hot), eye ('wide' | 'flare' | 'x' | 'shut' | 'calm'),
// cracks (0..1 broken through), glow (0..1 a soft warm light all over: spared), dx (a whole-body shove).
function drawFulgurite(pose) {
  const { hum = 0, quiver = 0, crackle = 0, hot = false, eye = 'wide', cracks = 0, glow = 0, dx = 0, sink = 0 } = pose;
  const g = new Pix(W, H);
  // Each path bent a little along its middle by the quiver (its tips stay on the floor).
  const bent = PATHS.map((p) => ({
    ...p,
    pts: p.pts.map(([x, y], i) => {
      const far = i / (p.pts.length - 1);
      const bow = p.trunk ? far : Math.sin(Math.PI * far) * (p.t >= 3 ? 1 : 0.5);
      return [x + dx * (1 - far * 0.7) + Math.round(quiver * bow), y + sink * (1 - far)];
    }),
  }));
  const GLASS = ['g', 'm', 'G', 'w', 'c', 'C'];
  // Shadows on the glass floor under the three feet.
  for (const fx of [7, 22, 37]) g.ellipse(fx, 45, 3.2, 0.8, 'd');
  // The glass, thick, then its shade side and the shine.
  for (const p of bent) for (let i = 1; i < p.pts.length; i++) g.line(p.pts[i - 1][0], p.pts[i - 1][1], p.pts[i][0], p.pts[i][1], 'g', p.t);
  for (const p of bent) for (let i = 1; i < p.pts.length; i++) g.line(p.pts[i - 1][0], p.pts[i - 1][1], p.pts[i][0], p.pts[i][1], 'm', Math.max(1, p.t - 1.6));
  g.ellipse(KNOT[0] + dx, KNOT[1] + sink, 5.6, 4.4, 'g');
  g.ellipse(KNOT[0] + dx - 0.5, KNOT[1] + sink - 0.5, 4.4, 3.2, 'm');
  for (const p of bent) {
    for (let i = 1; i < p.pts.length; i++) {
      const [x0, y0] = p.pts[i - 1];
      const [x1, y1] = p.pts[i];
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
      for (let s = 0; s <= n; s++) {
        const x = x0 + ((x1 - x0) * s) / n;
        const y = y0 + ((y1 - y0) * s) / n;
        const rx = Math.round(x);
        const ry = Math.round(y);
        // The shine down the left of the glass, brightest in streaks.
        g.put(x - 1, y, (rx + ry * 2) % 5 === 0 ? 'w' : 'G', ['m']);
        // The sand crust, in flecks on the shade side.
        if ((rx * 5 + ry * 3) % 7 === 0) g.put(x + 1, y, 'c', ['g', 'm']);
        if ((rx * 7 + ry * 11) % 13 === 0) g.put(x + 1, y + 1, 'C', ['g', 'm']);
      }
    }
  }
  // Amber up the spike and through the knot, where the bolt came in hottest.
  const spike = bent[0].pts;
  for (let u = 0; u <= 1; u += 0.12) {
    const [x, y] = along(spike, u);
    g.put(x, y, Math.round(u * 10) % 3 === 0 ? 'A' : 'a', GLASS);
  }
  g.put(KNOT[0] + dx - 3, KNOT[1] + sink + 2, 'a', GLASS);
  g.put(KNOT[0] + dx + 4, KNOT[1] + sink - 1, 'a', GLASS);
  // The crackle going through it (a windup): lit from the knot out to `crackle` along every path.
  if (crackle > 0) {
    for (const p of bent) {
      const reach = p.trunk ? Math.min(1, crackle * 2) : Math.max(0, crackle * 1.3 - 0.3);
      for (let u = 0; u <= reach; u += 0.035) {
        const [x, y] = along(p.pts, u);
        g.put(x + (Math.round(u * 25) % 2 ? 1 : 0), y, u > reach - 0.1 ? 'E' : 'y');
      }
    }
  }
  if (glow <= 0) {
    // The hum: a bead of light running out from the knot down every fork at once.
    for (const p of bent) {
      if (p.trunk) continue;
      const [x, y] = along(p.pts, hum);
      g.put(x, y, 'E', GLASS);
      g.put(x + 1, y, 'w', GLASS);
      const [x2, y2] = along(p.pts, hum - 0.07);
      g.put(x2, y2, 'w', GLASS);
    }
  } else {
    // Spared: a warm light all through the glass, slowly breathing.
    for (const p of bent) for (let u = 0; u <= 1; u += 0.05) {
      const [x, y] = along(p.pts, u);
      if ((Math.round(u * 20) + Math.round(glow * 6)) % 4 === 0) g.put(x, y, 'A', GLASS);
      else g.put(x, y, 'y', ['m', 'G']);
    }
  }
  // The open ends of the tubes: hollow, a dark mouth in a ring of glass.
  for (const p of bent) {
    const [x, y] = p.pts[p.pts.length - 1];
    if (y >= 43) continue; // (a foot, on the floor)
    g.set(x, y, hot ? 'E' : 'h');
    if (hot) g.put(x, y + (p.trunk ? 1 : -1), 'y');
  }
  // Cracks running through it (its death).
  if (cracks > 0) {
    for (const p of bent) {
      for (let u = 0.15; u < cracks; u += 0.22) {
        const [x, y] = along(p.pts, u);
        g.put(x - 1, y, 'x', [...GLASS, 'a', 'A']);
        g.put(x, y, 'k', [...GLASS, 'a', 'A']);
        g.put(x + 1, y + 1, 'x', [...GLASS, 'a', 'A']);
      }
    }
  }
  // The face in the knot: two wide eyes, and a crack of a mouth.
  const fx = KNOT[0] + dx;
  const fy = KNOT[1] + sink;
  g.rect(fx - 3, fy - 1, 7, 3, 'd');
  if (eye === 'wide' || eye === 'flare') {
    const c = eye === 'flare' ? 'E' : 'y';
    g.rect(fx - 3, fy - 1, 2, 2, c);
    g.rect(fx + 2, fy - 1, 2, 2, c);
    g.set(fx - 2, fy, 'h');
    g.set(fx + 2, fy, 'h');
  } else if (eye === 'x') {
    g.set(fx - 3, fy - 1, 'y'); g.set(fx - 2, fy, 'y');
    g.set(fx + 3, fy - 1, 'y'); g.set(fx + 2, fy, 'y');
  } else if (eye === 'calm') {
    g.line(fx - 3, fy, fx - 2, fy - 1, 'A');
    g.line(fx + 2, fy - 1, fx + 3, fy, 'A');
  } else {
    g.line(fx - 3, fy, fx - 2, fy, 'a');
    g.line(fx + 2, fy, fx + 3, fy, 'a');
  }
  // The mouth: a hairline crack, zigzag (it's nervous).
  if (eye !== 'calm') { g.set(fx - 1, fy + 2, 'h'); g.set(fx, fy + 3, 'h'); g.set(fx + 1, fy + 2, 'h'); }
  else { g.set(fx - 1, fy + 2, 'a'); g.set(fx, fy + 3, 'a'); g.set(fx + 1, fy + 2, 'a'); }
  g.outline('k');
  return g.rows();
}

// The pieces of it, fallen (the end of its death): the knot lying on the floor, eyes out, and broken
// lengths of tube scattered round it; `k` 0..1 as they come down and settle.
function drawBroken({ k = 0 }) {
  const g = new Pix(W, H);
  const up = Math.round((1 - k) * 3);
  const BITS = [[5, 43, 10, 41], [33, 42, 39, 44], [12, 45, 16, 44], [27, 45, 31, 45], [2, 45, 4, 44], [38, 40, 41, 39]];
  for (const [x0, y0, x1, y1] of BITS) {
    g.line(x0, y0 - up, x1, y1 - up, 'g', 2);
    g.put(x0, y0 - up, 'G', 'g');
    g.put(x1, y1 - up, 'h', 'g');
  }
  g.ellipse(22, 41 - up, 4.6, 3.6, 'g');
  g.ellipse(21.5, 40.5 - up, 3.6, 2.6, 'm');
  g.put(19, 39 - up, 'G', 'm');
  g.line(18, 41 - up, 19, 41 - up, 'a');
  g.line(24, 41 - up, 25, 41 - up, 'a');
  g.line(22, 37 - up, 21, 34 - up, 'g', 2);
  g.put(21, 35 - up, 'a', 'g');
  g.outline('k');
  return g.rows();
}

export const FULGURITE_SPRITE = drawFulgurite({ hum: 0.4 });

// (draft) How it moves. Idle (10 a second, 2 s): a bead of light runs down every fork from the knot to
// the floor, and as it gets there the forks quiver (a highly strung thing, still ringing faintly from
// something). Windup (about 0.9 s): it goes rigid, a crackle of white light runs through it knot to tips, the
// open ends go white-hot and it holds there, eyes flaring. Hit: it RINGS: the whole tangle shudders left
// and right, a flash of white, its eyes screwed shut. Beaten: cracks run through it, it shudders, and it falls
// to pieces on the floor. Spared: the light slows to a warm glow all through, and its eyes close.
const SHUDDER = [2, -2, 1, -1, 1, 0];
export const FULGURITE_ANIM = {
  chips: ['#7ab0a0', '#2e5250', '#e0a050', '#a8966e'],
  idle: loop(20, (t, i) => drawFulgurite({
    hum: (t * 1.25) % 1,
    quiver: t > 0.62 && t < 0.86 ? (i % 2 ? 1 : -1) : 0,
    eye: i % 20 === 13 ? 'shut' : 'wide',
  }), 10),
  windup: {
    fps: 16,
    frames: [
      ...held(drawFulgurite({ hum: 0, eye: 'flare' }), 2),
      ...ease(7, (k) => drawFulgurite({ crackle: k, eye: 'flare', quiver: Math.round(swing(k, 3)) }), inOut),
      ...held(drawFulgurite({ crackle: 1, hot: true, eye: 'flare', quiver: 1 }), 2),
      ...held(drawFulgurite({ crackle: 1, hot: true, eye: 'flare', quiver: -1 }), 2),
      ...ease(2, (k) => drawFulgurite({ crackle: lerp(1, 0.3, k), hot: k < 0.5, eye: 'wide' })),
    ],
  },
  hurt: {
    fps: 18,
    frames: [
      flash(drawFulgurite({ eye: 'x', quiver: 1 }), 'w'),
      ...SHUDDER.map((d, i) => drawFulgurite({ eye: i < 4 ? 'x' : 'wide', dx: d, quiver: i % 2 ? 1 : -1, hum: 0.1 * i })),
    ],
  },
  death: {
    fps: 9,
    frames: [
      ...ease(5, (k) => drawFulgurite({ cracks: k, eye: 'x', quiver: k > 0.4 ? (Math.round(k * 10) % 2 ? 1 : -1) : 0 }), out),
      ...SHUDDER.slice(0, 4).map((d) => drawFulgurite({ cracks: 1, eye: 'x', dx: d, quiver: d > 0 ? 1 : -1 })),
      ...ease(3, (k) => crumble(drawFulgurite({ cracks: 1, eye: 'shut', sink: Math.round(k * 2) }), k * 0.7)),
      ...ease(4, (k) => drawBroken({ k })),
      ...held(drawBroken({ k: 1 }), 4),
    ],
  },
  spared: {
    fps: 6,
    frames: [
      ...ease(3, (k) => drawFulgurite({ hum: k * 0.5, eye: 'shut' })),
      ...loop(12, (t) => drawFulgurite({ glow: t, eye: 'calm', quiver: 0 })).frames,
    ],
  },
};
