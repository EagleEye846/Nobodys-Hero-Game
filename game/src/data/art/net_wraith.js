import { Pix, recolour, clip } from './pixKit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, inn, back, lerp } from './animKit.js';

// The NET WRAITH, 40x42: a fishing net that drowned with its boat and still
// hangs in the air as if it were in the water. A ghost cut out of rope
// mesh, you can see the sea through it, hollow eyes where a few knots
// are gone, cork floats bobbing along its top edge and a fringe of loose
// strands (and one hook) trailing below. Idle, it sways and the floats bob;
// before an attack it draws tight, the mesh closing; hit, it tangles; beaten,
// it comes undone; spared, it hangs slack and calm. Drawn in code (see pixKit.js).
export const NET_WRAITH_PALETTE = {
  k: '#1c2a2a',
  n: '#c8b48a',
  N: '#8a7650',
  f: 'rgba(130,200,190,0.22)',
  F: 'rgba(130,200,190,0.38)',
  e: '#0e1c1c',
  g: '#9af0c8',
  o: '#e0583a',
  O: '#a83a28',
  W: '#f4ece0',
  i: '#cfd8dc',
  w: '#ffffff',
  m: '#324a46',
};

const W = 40;
const H = 42;

// pose: sway (the bottom swings), tight (0-1, mesh drawn narrower), eye ('glow' | 'narrow' | 'x' | 'happy'),
// bob (floats up/down 0/1), hook (hook line length), dy, empty (0-1: the ghost has left it, the
// sea-glow inside thins out and the face goes; 1 is a plain empty net), drift (phase of the
// loose strands swinging). `bob` can run between whole numbers: the floats ripple through.
function drawNet(pose) {
  const { sway = 0, tight = 0, eye = 'glow', bob = 0, hook = 6, dy = 0, droop = 0, empty = 0, drift = 0 } = pose;
  const g = new Pix(W, H);
  const cx = 20;
  const cy = 15 + dy;
  const rx = 15 - tight * 3;
  const ry = 12;
  const lowEnd = 33 + dy + droop * 3;
  const inside = (x, y) => {
    if (y < cy) {
      const dx = (x - cx) / rx;
      const dyy = (y - cy) / ry;
      return dx * dx + dyy * dyy <= 1;
    }
    const f = Math.min(1, (y - cy) / (lowEnd - cy));
    const half = rx * (1 - f * 0.5) + 0.5;
    const shift = sway * f * f * 3;
    // A ragged hem.
    if (y > lowEnd - 3 && ((x * 7 + y * 3) % 5 < 2)) return false;
    return y <= lowEnd && Math.abs(x - cx - shift) <= half;
  };
  const mesh = (x, y) => (x + y) % 5 === 0 || (x - y + 100) % 5 === 0;
  const knot = (x, y) => (x + y) % 5 === 0 && (x - y + 100) % 5 === 0;
  const edge = (x, y) => inside(x, y) && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1));
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!inside(x, y)) continue;
      if (edge(x, y)) g.set(x, y, 'N');
      else if (knot(x, y)) g.set(x, y, 'N');
      else if (mesh(x, y)) g.set(x, y, 'n');
      else if (!empty || ((x * 13 + y * 7) % 10) / 10 >= empty) g.set(x, y, y > cy ? 'F' : 'f');
    }
  }
  // Loose strands hanging from the hem.
  const strands = [-11, -7, -3, 2, 6, 10];
  strands.forEach((sx, i) => {
    const len = 4 + ((i * 5) % 4) + droop * 2;
    const swing = Math.round(Math.sin(i + sway * 1.5 + drift) * 1.2);
    g.line(cx + sx + sway * 2, lowEnd - 2, cx + sx + sway * 2 + swing, lowEnd + len, 'n');
    g.set(cx + sx + sway * 2 + swing, lowEnd + len, 'N');
  });
  // The hook and its line, off the right-hand side.
  const hx = cx + 12 + sway * 2;
  g.line(hx, lowEnd - 3, hx, lowEnd - 3 + hook, 'i');
  g.line(hx, lowEnd - 3 + hook, hx + 2, lowEnd - 3 + hook + 2, 'i');
  g.set(hx + 3, lowEnd - 3 + hook + 1, 'i');
  g.set(hx + 3, lowEnd - 3 + hook, 'i');
  // Cork floats along the top edge, bobbing.
  const fy = (i) => cy - ry + 1 + Math.round(Math.abs(Math.sin(i * 1.7)) * 1.5) + Math.round((1 - Math.cos((i + bob) * Math.PI)) / 2);
  [-10, -5, 0, 5, 10].forEach((fx, i) => {
    const x = cx + fx;
    const y = fy(i) + Math.round(Math.abs(fx) * 0.18);
    g.disc(x, y - 1, 2.2, 2.2, i % 2 ? 'W' : 'o');
    g.set(x + 1, y, 'O');
    g.set(x, y - 2, 'w');
  });
  // The eyes: two holes where a few knots are gone, and a glow in each
  // (nothing there once it's empty).
  const ey = cy - 1;
  if (empty >= 1) {
    g.outline('k');
    return g.rows();
  }
  const eyeAt = (x) => {
    g.disc(x, ey, 3.2, 3.8, 'e');
    if (eye === 'glow') { g.rect(x - 1, ey - 1, 2, 3, 'g'); }
    else if (eye === 'narrow') { g.rect(x - 2, ey, 4, 1, 'g'); g.set(x - 2, ey - 1, 'e'); }
    else if (eye === 'x') { g.set(x - 1, ey - 1, 'g'); g.set(x + 1, ey - 1, 'g'); g.set(x, ey, 'g'); g.set(x - 1, ey + 1, 'g'); g.set(x + 1, ey + 1, 'g'); }
    else { g.set(x - 2, ey + 1, 'g'); g.set(x - 1, ey, 'g'); g.set(x, ey, 'g'); g.set(x + 1, ey + 1, 'g'); }
  };
  eyeAt(cx - 6);
  eyeAt(cx + 5);
  // A mouth: a torn gap in the mesh.
  g.disc(cx - 0.5, ey + 8, 3.6, 2.2, 'e');
  if (eye === 'glow') { g.set(cx - 2, ey + 8, 'g'); g.set(cx + 1, ey + 8, 'g'); }
  if (eye === 'happy') g.line(cx - 3, ey + 7, cx + 2, ey + 7, 'g');
  g.outline('k');
  return g.rows();
}

const FLASH = { n: 'w', N: 'i', f: 'W', F: 'W' };

// The empty net coming down in a heap: squashed toward its bottom row, `k` of
// its height left (the rows it keeps are spread over the lower part).
function heap(rows, k) {
  const h = rows.length;
  return rows.map((_, y) => {
    const from = Math.round(h - 1 - (h - 1 - y) / k);
    return from >= 0 ? rows[from] : '.'.repeat(rows[0].length);
  });
}

export const NET_WRAITH_SPRITE = drawNet({});

// (draft) How it moves. Idle (8 frames a second): it hangs as if under
// water. The hem swings slowly side to side, eased at each end; the corks
// ripple along the top edge one after another; the loose strands and the
// hook line trail behind the swing; the whole net rises and sinks a pixel on
// a slower swell; and its glow narrows once, like a slow blink. Windup: it
// draws in tight, the mesh closing and the corks jostling, hook line pulled
// up, holds, then slackens. Hit: it twists and tangles, swinging, and
// settles. Beaten: the ghost goes out of it and the empty net drops in a
// heap; spared, it hangs slack and calm, drifting.
const hem = (t) => swing(t, 1) * 0.6;
export const NET_WRAITH_ANIM = {
  chips: ['#c8b48a', '#e0583a', '#9af0c8'],
  idle: loop(32, (t, i) => drawNet({
    sway: hem(t),
    bob: 4 * t * 2,
    drift: TAU * t * 2,
    hook: Math.round(6 + swing(t, 1, -1)),
    dy: -Math.round(rise(t)),
    eye: i >= 23 && i <= 24 ? 'narrow' : 'glow',
  }), 8),
  windup: {
    fps: 20,
    frames: [
      ...ease(5, (k) => drawNet({ sway: lerp(0, -0.4, k), tight: k, eye: 'narrow', bob: 3 * k, hook: Math.round(lerp(6, 3, k)), drift: k * 2, dy: -Math.round(k) }), inOut),
      ...loop(5, (t) => drawNet({ sway: -0.4 + 0.8 * rise(t), tight: 1, eye: 'narrow', bob: 3 + 4 * t, hook: 3, drift: 2 + TAU * t, dy: -1 })).frames,
      ...ease(4, (k) => drawNet({ sway: lerp(-0.4, 0, k), tight: 1 - k, eye: k > 0.5 ? 'glow' : 'narrow', bob: 7 + k, hook: Math.round(lerp(3, 7, k)), drift: 8 + k, dy: -Math.round(1 - k) }), back),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      recolour(drawNet({ sway: 1, tight: 0.6, eye: 'x', hook: 3 }), FLASH),
      drawNet({ sway: 1, tight: 0.6, eye: 'x', hook: 3, dy: 1, drift: 1 }),
      drawNet({ sway: -0.8, tight: 0.5, eye: 'x', hook: 4, dy: 1, drift: 2 }),
      drawNet({ sway: 0.5, tight: 0.3, eye: 'narrow', hook: 5, drift: 3 }),
      drawNet({ sway: -0.25, tight: 0.1, eye: 'glow', hook: 6, drift: 4 }),
      drawNet({ sway: 0, eye: 'glow', hook: 6, drift: 5 }),
    ],
  },
  // Beaten, the ghost goes out of it (the glow thins, the face goes), and the
  // net, empty, drops in a heap with its corks on top.
  death: {
    fps: 10,
    frames: [
      ...ease(4, (k) => drawNet({ sway: 0.3 * k, eye: 'x', hook: Math.round(lerp(6, 3, k)), drift: k })),
      ...ease(6, (k) => drawNet({ sway: lerp(0.3, 0, k), eye: 'x', droop: 0.6 * k, dy: Math.round(k), hook: 2, empty: k, drift: 1 + k })),
      ...ease(7, (k) => heap(drawNet({ sway: 0, eye: 'x', droop: lerp(0.6, 1, k), dy: Math.round(lerp(1, 3, k)), hook: 2, empty: 1, bob: k }), lerp(1, 0.36, k)), inn),
      heap(drawNet({ eye: 'x', droop: 1, dy: 3, hook: 2, empty: 1, bob: 1 }), 0.4),
      heap(drawNet({ eye: 'x', droop: 1, dy: 3, hook: 2, empty: 1, bob: 1 }), 0.36),
    ],
  },
  spared: {
    fps: 8,
    frames: [
      ...ease(4, (k) => drawNet({ eye: k > 0.5 ? 'happy' : 'glow', droop: 0.6 * k, hook: Math.round(lerp(6, 4, k)) })),
      ...loop(24, (t) => drawNet({ sway: swing(t) * 0.4, eye: 'happy', droop: 0.6, bob: 4 * t, hook: 4, drift: TAU * t, dy: -Math.round(rise(t)) })).frames,
    ],
  },
};
