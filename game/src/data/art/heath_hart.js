import { Pix, flash } from './ch5Kit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, inn, lerp } from './animKit.js';

// THE HEATH HART (draft, 22 November 2026): the Ash Road's mini-boss, the old
// stag of the heath above Hearth. Before the fire his herd grazed the heather
// between the road and the town, and the town said that while the Hart stood
// on the heath, Hearth was safe. The fire took the herd. He came out of it
// alone, his antlers burnt to black branches with the embers still caught in
// their tips, and he has stood across the road ever since: he lets the
// stubborn folk be, but no stranger goes up. Proud, very old, few words.
//
// He faces left (toward you). Charcoal-dark, with the ash lying along his back
// and neck like snow and his old red coat showing through on the chest where
// it has fallen off; a shaggy ruff; antlers like the burnt trees along the
// road, ember-tipped, a thread of smoke off each tip. A sprig of heather at his
// feet, the old green coming back. Battle clips (HEATH_HART_ANIM): he breathes,
// the embers flicker, an ear turns; before an attack he drops his head, antlers
// forward, and paws the ash; hit, he jerks back and ash puffs off; KINDLED (his
// second phase, HEATH_HART_KINDLED_ANIM), his antlers catch and burn like a
// crown, the embers glowing through cracks in his coat; beaten, he folds down
// onto his knees, the fire going out of the tines; spared, he lifts his head
// high and the heather at his feet flowers.
//
// His overworld self is the same drawing, smaller: lying in the ash by the road
// with the ash heaped over him (only his antlers show, like a burnt thicket),
// getting up, standing, and walking (HEATH_HART_OW_*_SPRITES, the animations
// heath_hart_ow_lying, _rise, _stand, _walk, _walk_r, _kneel). Drawn from a
// pose on an 88x84 plan (see ch5Kit.js). (draft)
export const HEATH_HART_PALETTE = {
  k: '#0e0a0a',
  c: '#2c2420',
  C: '#40352f',
  m: '#1e1816',
  D: '#6a2a1a',
  d: '#8a3a22',
  g: '#8b8782',
  G: '#b9b4ac',
  w: '#dcd7ce',
  a: '#18120f',
  A: '#3e322b',
  B: '#5a4a3e',
  e: '#ff8c1a',
  E: '#ffd25e',
  y: '#fff4c8',
  r: '#a8401a',
  f: '#120d0c',
  n: '#0a0808',
  h: '#7a3e82',
  H: '#b06aae',
  v: '#3e5a2a',
  s: '#6e6a66',
};

const PAD_X = 8;
const PAD_Y = 12;
class Plan {
  constructor(w, h, fit) {
    this.fit = fit;
    this.p = new Pix(Math.round(w * fit), Math.round(h * fit));
  }

  // (Everything is drawn PAD_X right and PAD_Y down of the plan, for the antlers' headroom.)
  px(x) { return (x + PAD_X) * this.fit; }
  py(y) { return (y + PAD_Y) * this.fit; }
  set(x, y, c) { this.p.set(this.px(x), this.py(y), c); }
  ellipse(cx, cy, rx, ry, c, only = null) { this.p.ellipse(this.px(cx), this.py(cy), rx * this.fit, ry * this.fit, c, only); }
  line(x0, y0, x1, y1, c, thick = 1) { this.p.line(this.px(x0), this.py(y0), this.px(x1), this.py(y1), c, Math.max(1, Math.round(thick * this.fit))); }
  poly(points, c, only = null) { this.p.poly(points.map(([x, y]) => [this.px(x), this.py(y)]), c, only); }
}

const BODY = ['c', 'C', 'D', 'd', 'm'];
// A tidy hash, so specks of ash sit in the same place every frame.
const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

// One antler, from its base (bx, by), in head space (rotated by `rot`): the
// beam sweeps up and back, the tines reach forward and up. Returns its tips.
const BEAM = [[0, 0], [2, -7], [6, -14], [12, -20], [19, -24], [24, -30]];
const TINES = [
  [[1, -3], [-7, -7]],
  [[3, -9], [-4, -16]],
  [[7, -15], [3, -24]],
  [[12, -20], [11, -30]],
  [[17, -23], [19, -33]],
  [[19, -24], [28, -24]],
];

// pose:
//   nod     head turn (radians; minus drops the head, antlers forward)
//   drop    how far the head and neck come down (0..1), with the nod
//   breath  0..1 the chest swells
//   flick   0..1 an ear turns back
//   eye     'glow' | 'blaze' | 'soft' | 'shut' | 'dim'
//   ember   0..3 flicker phase of the tips
//   fire    0 (embers) / 1 (antlers alight: KINDLED)
//   paw     0..1 the near forefoot lifted (pawing the ash)
//   down    0..1 folded down onto his knees (lying / beaten)
//   bury    0..1 ash heaped over him (lying in the road)
//   walk    null, or 0..1 phase of a step
//   heather 0..1 the sprig at his feet, 1 in flower
//   recoil  px he jerks back (hurt)
//   puff    0..1 ash puffing off (hurt / shaking it off)
//   smoke   0/1 threads of smoke off the tips
function draw(pose = {}, fit = 0.72) {
  const {
    nod = 0, drop = 0, breath = 0, flick = 0, eye = 'glow', ember = 0, fire = 0, paw = 0, down = 0, bury = 0,
    walk = null, heather = 0.35, recoil = 0, puff = 0, smoke = 1, antlers = true,
  } = pose;
  const p = new Plan(96, 96, fit);
  const ox = recoil;
  const sink = down * 15;
  const X = (x) => x + ox;

  // Legs: hip, knee, foot; standing, walking, pawing, or folded under him.
  const leg = (hip, kneeS, footS, kneeF, footF, c, phase = null, lift = 0) => {
    let knee = [lerp(kneeS[0], kneeF[0], down), lerp(kneeS[1], kneeF[1], down)];
    let foot = [lerp(footS[0], footF[0], down), lerp(footS[1], footF[1], down)];
    if (phase !== null) {
      const sw = Math.sin(TAU * phase);
      const up = Math.max(0, Math.cos(TAU * phase));
      foot = [foot[0] + sw * 5, foot[1] - up * 3];
      knee = [knee[0] + sw * 3, knee[1] - up * 2];
    }
    if (lift) {
      knee = [knee[0] - 4 * lift, knee[1] - 4 * lift];
      foot = [foot[0] - 2 * lift, foot[1] - 7 * lift];
    }
    const h = [X(hip[0]), hip[1] + sink];
    p.line(h[0], h[1], X(knee[0]), knee[1], c, 4.2);
    p.line(X(knee[0]), knee[1], X(foot[0]), foot[1] - 1, c, 3.2);
    if (down < 0.6) p.line(X(foot[0]) - 2, foot[1], X(foot[0]) + 1.5, foot[1], 'f', 2.4);
  };
  const wp = walk === null ? null : walk;
  // Far legs first (darker), then the body, then the near legs.
  leg([42, 60], [43, 71], [44, 81], [36, 76], [28, 79], 'm', wp === null ? null : wp + 0.5);
  leg([63, 58], [67, 69], [64, 81], [72, 76], [60, 79], 'm', wp === null ? null : wp);

  const by = 52 + sink;
  const swell = breath * 0.8;
  // The body: barrel, chest and haunch.
  p.ellipse(X(54), by, 21, 11 + swell, 'c');
  p.ellipse(X(70), by - 1, 9.5, 10.5, 'c');
  p.ellipse(X(36), by + 1, 10.5 + swell, 11.5 + swell, 'c');
  // Lighter coat along the flank, the old red on the chest and belly.
  p.ellipse(X(56), by + 1, 15, 6, 'C', 'c');
  p.ellipse(X(34), by + 5, 6, 6, 'D', ['c', 'C']);
  p.ellipse(X(33), by + 6, 3.5, 3.5, 'd', 'D');
  p.ellipse(X(56), by + 9, 11, 2.2, 'D', ['c', 'C']);
  // The haunch's muscle line.
  p.line(X(64), by - 6, X(66), by + 6, 'm', 1);
  // A short tail.
  p.line(X(78), by - 5, X(81), by - 1, 'C', 2.5);

  // The neck, up and forward to the head, with its shaggy ruff.
  const pivot = [X(30 - drop * 6), 31 + drop * 10 + sink * 0.7];
  p.line(X(37), by - 5, pivot[0] + 2, pivot[1] + 3, 'c', 10);
  p.line(X(36), by - 3, pivot[0] + 3, pivot[1] + 5, 'C', 3);
  for (let i = 0; i < 6; i++) {
    const k = i / 5;
    const sx = lerp(pivot[0] - 2, X(30), k);
    const sy = lerp(pivot[1] + 5, by + 2, k);
    p.line(sx, sy, sx - 2.5, sy + 4 + (i % 2) * 2, 'm', 2.2);
  }

  // The head, turned by `nod` round the top of the neck.
  const cos = Math.cos(nod);
  const sin = Math.sin(nod);
  const H = ([x, y]) => [pivot[0] + x * cos - y * sin, pivot[1] + x * sin + y * cos];
  const [sx, sy] = H([-6, -2]);
  p.ellipse(sx, sy, 7, 5.2, 'c');
  const m0 = H([-8, 0]);
  const m1 = H([-15, 4]);
  p.line(m0[0], m0[1], m1[0], m1[1], 'c', 6.5);
  p.line(m0[0], m0[1] + 2, m1[0], m1[1] + 1.5, 'C', 2.5);
  const nose = H([-17, 4]);
  p.ellipse(nose[0], nose[1], 2.2, 2, 'n');
  // The ear, laid back when it flicks.
  const e0 = H([-1, -5]);
  const e1 = H([6 + flick * 3, -10 + flick * 5]);
  p.line(e0[0], e0[1], e1[0], e1[1], 'C', 3.4);

  // Ash lying along the top of him like snow: the highest two pixels of
  // every column of coat, and specks over his back.
  const g = p.p;
  for (let x = 0; x < g.w; x++) {
    for (let y = 0; y < g.h; y++) {
      const v = g.get(x, y);
      if (v === '.') continue;
      if (!BODY.includes(v)) break;
      g.set(x, y, 'G');
      if (BODY.includes(g.get(x, y + 1))) g.set(x, y + 1, puff > 0.5 ? 'C' : 'g');
      break;
    }
  }
  if (puff < 0.5) {
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (g.get(x, y) === 'c' && y < p.py(by - 2) && hash(x, y) < 0.1) g.set(x, y, 'g');
    }
  }

  // The eye.
  const ey = H([-9, -3]);
  const eyeC = { glow: 'r', blaze: 'E', soft: 'e', shut: 'm', dim: 'D' }[eye] ?? 'r';
  p.set(ey[0], ey[1], eyeC);
  if (eye === 'blaze') g.set(p.px(ey[0]) - 1, p.py(ey[1]), 'e');

  // KINDLED: embers glowing through cracks in his coat.
  if (fire) {
    for (const [x0, y0, x1, y1] of [[46, -6, 50, 2], [58, -8, 55, -1], [68, -5, 71, 3], [36, -2, 33, 5]]) {
      p.line(X(x0), by + y0, X(x1), by + y1, 'r', 1);
    }
    for (const [x, y] of [[48, -2], [57, -5], [70, -1], [34, 2]]) p.set(X(x), by + y, (ember + x) % 3 ? 'e' : 'E');
  }

  // Near legs.
  leg([36, 61], [35, 71], [34, 81], [30, 75], [22, 79], 'c', wp, paw);
  leg([70, 58], [75, 69], [71, 81], [78, 76], [66, 79], 'c', wp === null ? null : wp + 0.5);
  // Shade down the back of the near legs.
  g.outline('k');

  // Lying in the road: the ash heaped over him, only antlers and head clear.
  if (bury > 0) {
    // Lumpy, drifted against him like the heaps on the road.
    p.ellipse(X(58), 78 - bury * 2, 30, 3 + bury * 10, 'g');
    p.ellipse(X(36), 78 - bury * 3, 16, 2 + bury * 12, 'g');
    p.ellipse(X(72), 79 - bury, 14, 2 + bury * 7, 'g');
    p.ellipse(X(50), 74 - bury * 7, 18, 1 + bury * 4, 'G', 'g');
    p.ellipse(X(32), 74 - bury * 8, 8, 1 + bury * 3, 'G', 'g');
    p.ellipse(X(62), 81, 36, 2.5, 's');
    for (let x = 0; x < g.w; x++) for (let y = 0; y < g.h; y++) if (g.get(x, y) === 'g' && hash(x, y) < 0.18) g.set(x, y, 's');
  }

  // The antlers, burnt black, after the outline so they stay fine.
  const tips = [];
  const antler = (base, cMain, cHi, shiftX, dir = 1) => {
    const pts = BEAM.map(([x, y]) => H([base[0] + x * dir + shiftX, base[1] + y]));
    for (let i = 1; i < pts.length; i++) p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], cMain, i < 3 ? 4 : 3);
    for (const [[ax, ay], [bx, by2]] of TINES) {
      const a = H([base[0] + ax * dir + shiftX, base[1] + ay]);
      const b = H([base[0] + bx * dir + shiftX, base[1] + by2]);
      p.line(a[0], a[1], b[0], b[1], cMain, 2.2);
      tips.push(b);
    }
    if (cHi) for (let i = 1; i < 3; i++) p.line(pts[i - 1][0] + 0.6, pts[i - 1][1], pts[i][0] + 0.6, pts[i][1], cHi, 1);
    tips.push(pts[pts.length - 1]);
  };
  // The far antler sweeps forward over his face, the near one back over his
  // shoulders: a wide crown, like a burnt tree.
  if (antlers) {
    antler([-2, -8], 'a', null, -1, -0.8);
    antler([-3, -7], 'A', 'B', 1, 1);
  }

  if (fire) {
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const v = g.get(x, y);
      if ((v === 'A' || v === 'a' || v === 'B') && hash(x + ember, y) < 0.22) g.set(x, y, hash(x, y + ember) < 0.4 ? 'e' : 'r');
    }
  }
  // The ember in each tip, and a thread of smoke; or, KINDLED, flames.
  tips.forEach(([tx, ty], i) => {
    const x = Math.round(p.px(tx));
    const y = Math.round(p.py(ty));
    if (fire) {
      const h = 3 + ((i * 2 + ember) % 3);
      for (let k = 0; k < h; k++) {
        const wob = (((k + i + ember) % 3) - 1) * (k > 1 ? 1 : 0);
        g.set(x + wob, y - k, k < 2 ? 'e' : k < h - 1 ? 'E' : 'y');
        if (k < h - 2) { g.set(x + wob - 1, y - k, 'r'); g.set(x + wob + 1, y - k, k === 0 ? 'r' : 'e'); }
      }
      g.set(x, y + 1, 'r');
    } else {
      const lit = (i + ember) % 4;
      if (eye === 'dim' || eye === 'shut') g.set(x, y, lit ? 'a' : 'r');
      else g.set(x, y, lit === 0 ? 'E' : lit === 3 ? 'r' : 'e');
      if (smoke && i % 3 === ember % 3 && y > 2) {
        g.set(x + (ember % 2), y - 2, 'g');
        g.set(x + 1 - (ember % 2), y - 3, 's');
      }
    }
  });

  // The heather at his feet (the old green coming back), flowering when spared.
  if (heather > 0 && down < 0.6) {
    const hx = p.px(20);
    const hy = p.py(81);
    const tall = Math.round(1 + heather * 3);
    for (let i = -2; i <= 2; i++) {
      for (let k = 0; k < tall - Math.abs(i) * 0.5; k++) g.set(hx + i * 1.2, hy - k, k === 0 ? 'v' : heather > 0.7 && k > 0 ? (k % 2 ? 'H' : 'h') : 'v');
    }
    if (heather > 0.3) g.set(hx, hy - tall, 'h');
  }

  return g.rows();
}

// The battle picture: 69x69, drawn at twice its size.
const B = (pose) => draw(pose, 0.72);
const FLASH = (rows) => flash(rows, 'w', 'k');

const idle = (fire) => loop(12, (t, i) => B({
  breath: rise(t), ember: i % 4, fire, flick: i === 7 || i === 8 ? 1 : 0, nod: 0.03 * swing(t), eye: fire ? 'blaze' : 'glow',
}), fire ? 8 : 6);

const windup = (fire) => ({
  fps: 9,
  frames: [
    ...ease(4, (k, i) => B({ nod: -0.55 * k, drop: 0.7 * k, ember: i % 4, fire, eye: 'blaze' }), out),
    ...[0, 1, 2, 3].map((i) => B({ nod: -0.55, drop: 0.7, paw: [1, 0.3, 1, 0][i], ember: i, fire, eye: 'blaze' })),
  ],
});

const hurt = (fire) => ({
  fps: 12,
  frames: [
    FLASH(B({ recoil: 3, nod: 0.25, puff: 1, fire, eye: 'shut' })),
    B({ recoil: 3, nod: 0.25, puff: 1, fire, eye: 'shut' }),
    B({ recoil: 2, nod: 0.15, puff: 0.6, fire, ember: 1 }),
    B({ recoil: 1, nod: 0.05, fire, ember: 2 }),
  ],
});

const deathFrames = [
  ...ease(5, (k, i) => B({ down: 0.55 * k, nod: -0.2 * k, drop: 0.3 * k, fire: i < 2 ? 1 : 0, ember: i, eye: 'glow' }), inn),
  ...ease(5, (k, i) => B({ down: 0.55 + 0.45 * k, nod: -0.2 - 0.15 * k, drop: 0.3 + 0.3 * k, ember: i, eye: k > 0.6 ? 'dim' : 'glow' }), out),
];
export const HEATH_HART_DEATH_LAST = deathFrames[deathFrames.length - 1];

export const HEATH_HART_SPRITE = B({ ember: 0 });
export const HEATH_HART_KINDLED_SPRITE = B({ ember: 0, fire: 1, eye: 'blaze' });

export const HEATH_HART_ANIM = {
  chips: ['#8b8782', '#b9b4ac', '#2c2420', '#ff8c1a'],
  idle: idle(0),
  windup: windup(0),
  hurt: hurt(0),
  death: { fps: 6, frames: [...deathFrames, ...held(HEATH_HART_DEATH_LAST, 3)] },
  spared: {
    fps: 5,
    frames: [
      ...ease(5, (k, i) => B({ nod: 0.3 * k, eye: 'soft', ember: i % 4, heather: 0.35 + 0.65 * k }), inOut),
      ...held(B({ nod: 0.3, eye: 'soft', ember: 1, heather: 1 }), 3),
    ],
  },
};

export const HEATH_HART_KINDLED_ANIM = {
  chips: ['#ff8c1a', '#ffd25e', '#2c2420', '#b9b4ac'],
  idle: idle(1),
  windup: windup(1),
  hurt: hurt(1),
  death: HEATH_HART_ANIM.death,
  spared: HEATH_HART_ANIM.spared,
  // (draft) Moved here from HEATH_HART_ANIM so it plays as KINDLED starts, not at his entrance.
  // His antlers catch (played as KINDLED starts): he throws his head up, and the tines flare.
  intro: {
    fps: 9,
    frames: [
      B({ nod: 0.35, eye: 'blaze', ember: 0 }),
      FLASH(B({ nod: 0.4, eye: 'blaze', fire: 1, ember: 1 })),
      B({ nod: 0.4, eye: 'blaze', fire: 1, ember: 2, breath: 1 }),
      B({ nod: 0.2, eye: 'blaze', fire: 1, ember: 3, breath: 1 }),
      B({ nod: 0, eye: 'blaze', fire: 1, ember: 0 }),
    ],
  },
};

// --- His overworld self (54x54): the animations rooms and scenes play. ---
const O = (pose) => draw(pose, 0.56);
const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i}`, rows]));

// Lying in the road under the ash, breathing slowly (only the antlers show).
export const HEATH_HART_OW_LYING_SPRITES = frames(loop(8, (t, i) => O({ down: 1, bury: 1, breath: rise(t), ember: i % 4, nod: -0.35, drop: 0.7, eye: 'shut', heather: 0 })).frames);
// Getting up (played once): the ash slides off, the head comes up, he stands.
const riseFrames = [
  ...ease(6, (k, i) => O({ down: 1, bury: 1 - k, ember: i % 4, nod: -0.35 + 0.4 * k, drop: 0.7 - 0.7 * k, eye: k > 0.5 ? 'glow' : 'shut', puff: k > 0.3 ? 1 : 0, heather: 0 }), inOut),
  ...ease(6, (k, i) => O({ down: 1 - k, ember: (i + 2) % 4, nod: 0.05, eye: 'glow', puff: 1, heather: 0 }), inOut),
  ...[0, 1, 2].map((i) => O({ ember: i, nod: [0.15, -0.05, 0.05][i], puff: i < 2 ? 1 : 0, heather: 0 })),
  ...held(O({ ember: 3, heather: 0 }), 2),
];
export const HEATH_HART_OW_RISE_SPRITES = frames(riseFrames);
// Standing: breathing, an ear turning.
export const HEATH_HART_OW_STAND_SPRITES = frames(loop(8, (t, i) => O({ breath: rise(t), ember: i % 4, flick: i === 5 ? 1 : 0, heather: 0 })).frames);
// Head down, antlers forward (as he comes at you).
export const HEATH_HART_OW_LOWER_SPRITES = frames(loop(4, (t, i) => O({ nod: -0.55, drop: 0.7, paw: i % 2, ember: i, eye: 'blaze', heather: 0 })).frames);
// Walking, facing left, and facing right.
const walkLeft = loop(8, (t, i) => O({ walk: t, ember: i % 4, nod: 0.04 * swing(t, 2), heather: 0 })).frames;
export const HEATH_HART_OW_WALK_SPRITES = frames(walkLeft);
export const HEATH_HART_OW_WALK_R_SPRITES = frames(walkLeft.map(mirror));
export const HEATH_HART_OW_STAND_R_SPRITES = frames(loop(8, (t, i) => mirror(O({ breath: rise(t), ember: i % 4, heather: 0 }))).frames);
// Beaten, or tired: down on his knees, the tips gone to a red glow.
export const HEATH_HART_OW_KNEEL_SPRITES = frames(loop(6, (t, i) => O({ down: 1, nod: -0.25, drop: 0.45, breath: rise(t), ember: i % 4, eye: 'dim', heather: 0 })).frames);

// For his room prop (ashProps.js turns these into a prop sprite): his first lying frame.
export const HEATH_HART_OW_LYING_FIRST = HEATH_HART_OW_LYING_SPRITES.f0;

// --- For his attacks (src/battle/attacks/heath_hart.js): small pictures of him. ---
// Charging, head down and antlers first, at a gallop (facing left, the way he runs at you).
const gallop = (fit, fire) => [0, 0.25, 0.5, 0.75].map((t, i) => draw({ walk: t, nod: -0.5, drop: 0.65, ember: i, fire, eye: 'blaze', heather: 0, smoke: 0 }, fit));
export const HART_CHARGE_FRAMES = gallop(0.3, 0);
export const HART_CHARGE_FIRE_FRAMES = gallop(0.3, 1);
// Bigger, ablaze, for his finale.
export const HART_BIG_CHARGE_FRAMES = gallop(0.52, 1);
// The herd that burned: hinds with no antlers, all in ash greys (a ghost of each).
const GHOST = { c: 'g', C: 'G', D: 'g', d: 'G', m: 's', f: 's', n: 's', r: 'g', e: 'G', E: 'w', a: 's', A: 'g' };
export const HART_HIND_FRAMES = [0, 0.25, 0.5, 0.75].map((t) => draw({ walk: t, nod: 0.05, antlers: false, eye: 'shut', heather: 0, smoke: 0 }, 0.26))
  .map((rows) => rows.map((row) => [...row].map((ch) => GHOST[ch] ?? ch).join('')));
export const mirrorRows = (rows) => rows.map((row) => [...row].reverse().join(''));
