import { Pix, flash } from './ch5Kit.js';
import { loop, ease, held, rise, swing, out, inOut, inn, lerp } from './animKit.js';

// (draft) OLD NO. 2, THE CINDERFORD ENGINE: the town's horse-drawn fire engine.
// A brass pump wagon, its red paint gone black under the ash with the red
// showing through where it rubs: big spoked wheels, a tall brass boiler and
// chimney at the back, the brass air vessel like an onion in the middle, the
// ladders laid along the top, the box seat at the front (empty), the shafts
// down on the cobbles (no horses now), a carriage lamp, and the bell on its
// bracket. One hose has come up off the ground by itself like a neck, the
// brass nozzle on the end of it pointing at whatever it thinks is the fire.
// It went out at 3.52 with all hands and came back alone, and it has been
// trying to put the fire out ever since. Brave, loud, dutiful, a bit deaf.
//
// It faces left (toward you). Battle clips (CINDERFORD_ENGINE_ANIM): the pump
// heaves, the nozzle sways looking for the fire, the bell swings now and then,
// a breath of steam; before an attack the nozzle rears back and the bell
// rings; hit, it rocks back on its springs and ash puffs off; ALL HOSES (its
// second phase, CINDERFORD_ENGINE_FIRED_ANIM), the boiler is fired: the
// firebox glows under it, steam pours out of the chimney, the ash shaken off
// and the red showing; beaten, the pump stops, the steam goes, the nozzle
// droops to the ground and drips; spared, it lets the nozzle down gently and
// the bell gives one soft ring.
//
// Its overworld self is the same drawing, smaller (64x41): standing cold in
// the square with the hoses run out, waking, rolling, and stopped
// (CINDERFORD_ENGINE_OW_*_SPRITES). Drawn on a 100x66 plan.
export const CINDERFORD_ENGINE_PALETTE = {
  k: '#0c0a0a',
  a: '#1c1716',
  A: '#2e2724',
  r: '#6a2018',
  R: '#9a3424',
  Q: '#c4553a',
  b: '#86602a',
  B: '#c09040',
  Y: '#f0d488',
  w: '#4a3426',
  s: '#4c4a4a',
  S: '#7a7672',
  g: '#8b8782',
  G: '#b9b4ac',
  W: '#dcd7ce',
  h: '#6e6046',
  H: '#988462',
  v: '#7a8a8e',
  V: '#b8c4c4',
  e: '#ff9a2a',
  E: '#fff0b0',
  f: '#ff5a1a',
  m: '#a8a49c',
  M: '#e2dfd8',
};

class Plan {
  constructor(fit) {
    this.fit = fit;
    this.p = new Pix(Math.round(100 * fit), Math.round(66 * fit));
  }

  X(x) { return x * this.fit; }
  Yy(y) { return y * this.fit; }
  set(x, y, c) { this.p.set(this.X(x), this.Yy(y), c); }
  put(x, y, c, only) { this.p.put(this.X(x), this.Yy(y), c, only); }
  ellipse(cx, cy, rx, ry, c, only = null) { this.p.ellipse(this.X(cx), this.Yy(cy), rx * this.fit, ry * this.fit, c, only); }
  line(x0, y0, x1, y1, c, thick = 1) { this.p.line(this.X(x0), this.Yy(y0), this.X(x1), this.Yy(y1), c, Math.max(1, Math.round(thick * this.fit))); }
  poly(points, c, only = null) { this.p.poly(points.map(([x, y]) => [this.X(x), this.Yy(y)]), c, only); }
  rect(x, y, w, h, c, only = null) { this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, only); }
}

// A tidy hash, so ash specks sit in the same place every frame.
const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

// A spoked wheel at (cx, cy), radius r, turned by `turn` radians.
function wheel(P, cx, cy, r, turn) {
  P.ellipse(cx, cy, r, r, 'a');
  P.ellipse(cx, cy, r - 1.6, r - 1.6, 'R');
  P.ellipse(cx, cy, r - 3, r - 3, 'k');
  for (let i = 0; i < 10; i++) {
    const t = turn + (i / 10) * Math.PI * 2;
    P.line(cx, cy, cx + Math.cos(t) * (r - 2.2), cy + Math.sin(t) * (r - 2.2), i % 2 ? 'r' : 'R', 1.2);
  }
  P.ellipse(cx, cy, 2.6, 2.6, 'b');
  P.ellipse(cx - 0.6, cy - 0.6, 1.2, 1.2, 'Y');
  // The iron tyre's shine on top.
  for (let a = -2.4; a < -0.8; a += 0.12) P.put(cx + Math.cos(a) * (r - 0.4), cy + Math.sin(a) * (r - 0.4), 'S', ['a']);
}

// pose:
//   pump    0..1 the pump's stroke (the beam rocks, the air vessel swells)
//   bell    -1..1 the bell swung over (a ring when it's far over)
//   turn    radians the wheels have turned
//   bob     px the body bounces on its springs (+ down)
//   rock    -1..1 rocked back (−, hurt) or forward (+, a lurch)
//   steam   0..1 a breath of steam from the chimney
//   fired   0/1 the boiler fired (ALL HOSES): the firebox glows, more red shows
//   lamp    'on' | 'bright' | 'dim' | 'out'
//   ash     0..1 how much ash lies on it
//   neck    0..1 the hose reared up (1) or lying down (0)
//   aim     -1..1 the nozzle's aim, down (−) to up (+)
//   sway    -1..1 the nozzle looking from side to side
//   recoil  0..1 the nozzle kicked back (spraying)
//   spray   0..1 water coming out of the nozzle
//   drip    0..1 a drip at the nozzle (spent)
//   hoses   0/1 the hoses laid out on the ground ahead of it (the square)
function draw(pose = {}, fit = 0.72) {
  const {
    pump = 0, bell = 0, turn = 0, bob = 0, rock = 0, steam = 0, fired = 0, lamp = 'on', ash = 1, neck = 1, aim = 0, sway = 0, recoil = 0, spray = 0, drip = 0, hoses = 0, sift = -1,
  } = pose;
  const P = new Plan(fit);
  const GROUND = 64;
  // The body (everything on the springs) moves together: bob and rock.
  const lift = (x) => bob + rock * (x - 55) * 0.05;
  const by = (x, y) => y + lift(x);

  // Hoses laid out across the ground ahead of it (overworld, in the square).
  if (hoses) {
    P.line(0, 63, 30, 62, 'h', 2.4);
    P.line(0, 65, 18, 64.5, 'h', 2.2);
    for (let x = 2; x < 30; x += 5) P.put(x, 62.2, 'H', ['h']);
  }
  // The shafts, down on the cobbles: no horses now.
  P.line(26, by(26, 44), 3, 61, 'w', 2.2);
  P.line(26, by(26, 43), 4, 60, 'b', 1);
  P.line(1, 62, 8, 62, 'a', 1.6);

  // The bed: a red chassis, dark below.
  P.poly([[20, by(20, 37)], [94, by(94, 37)], [94, by(94, 46)], [22, by(22, 46)]], 'r');
  P.poly([[20, by(20, 37)], [94, by(94, 37)], [94, by(94, 39)], [20, by(20, 39)]], 'R');
  P.line(22, by(22, 45), 94, by(94, 45), 'a', 1.4);
  // A brass rail along the bed and the number plate (No. 2).
  P.line(24, by(24, 41.5), 92, by(92, 41.5), 'b', 1);

  // The boiler at the back: a tall brass drum with a dome and the chimney.
  const bx = 86;
  P.poly([[79, by(79, 37)], [79, by(79, 16)], [93, by(93, 16)], [93, by(93, 37)]], 'b');
  P.poly([[80, by(80, 37)], [80, by(80, 16)], [83, by(83, 16)], [83, by(83, 37)]], 'B');
  P.line(81, by(81, 17), 81, by(81, 36), 'Y', 1);
  for (const y of [21, 28, 34]) P.line(79, by(79, y), 93, by(93, y), 'w', 1);
  P.ellipse(bx, by(bx, 16), 7, 3, 'b');
  P.ellipse(bx - 2, by(bx, 15), 3, 1.4, 'Y');
  // The chimney, flared at the top.
  P.poly([[84, by(84, 15)], [84, by(84, 5)], [88, by(88, 5)], [88, by(88, 15)]], 'A');
  P.poly([[82, by(82, 5)], [83, by(83, 2)], [89, by(89, 2)], [90, by(90, 5)]], 'a');
  P.line(83, by(83, 3), 89, by(89, 3), 'B', 1);
  // The firebox under it, glowing when fired.
  P.poly([[80, by(80, 38)], [92, by(92, 38)], [92, by(92, 44)], [80, by(80, 44)]], 'A');
  if (fired) {
    P.poly([[82, by(82, 39)], [90, by(90, 39)], [90, by(90, 43)], [82, by(82, 43)]], 'f');
    P.line(83, by(83, 40), 89, by(89, 40), 'e', 1);
    P.line(84, by(84, 41), 88, by(88, 41), 'E', 1);
  } else {
    P.line(83, by(83, 41), 89, by(89, 41), 'r', 1);
  }

  // The pump in the middle: two cylinders and the beam over them, and the
  // brass air vessel (the onion) that swells as it pumps.
  const beam = (pump - 0.5) * 5;
  P.poly([[46, by(46, 37)], [46, by(46, 28)], [51, by(51, 28)], [51, by(51, 37)]], 'S');
  P.poly([[68, by(68, 37)], [68, by(68, 28)], [73, by(73, 28)], [73, by(73, 37)]], 'S');
  P.line(47, by(47, 29), 47, by(47, 36), 'g', 1);
  P.line(69, by(69, 29), 69, by(69, 36), 'g', 1);
  P.line(59.5, by(59.5, 21), 59.5, by(59.5, 37), 'A', 2);
  P.line(44, by(44, 24 + beam), 75, by(75, 24 - beam), 'w', 2);
  P.line(44, by(44, 23.5 + beam), 75, by(75, 23.5 - beam), 'b', 1);
  // The piston rods, down from the beam's ends.
  P.line(48.5, by(48.5, 24 + beam), 48.5, by(48.5, 28), 'S', 1);
  P.line(70.5, by(70.5, 24 - beam), 70.5, by(70.5, 28), 'S', 1);
  const swell = pump * 0.8;
  P.ellipse(60, by(60, 31), 6 + swell, 6.5 + swell, 'b');
  P.ellipse(60, by(60, 25), 3.6 + swell * 0.5, 4, 'b');
  P.ellipse(60, by(60, 20.5), 1.4, 1.6, 'b');
  P.ellipse(58, by(58, 30), 2.6, 4, 'B');
  P.ellipse(57.5, by(57.5, 28.5), 1, 2, 'Y');

  // The ladders, laid along the top on their brackets.
  const ly = 11;
  P.line(28, by(28, ly + 1), 28, by(28, 37), 'w', 1.4);
  P.line(28, by(28, ly), 97, by(97, ly), 'w', 1.4);
  P.line(28, by(28, ly + 3), 97, by(97, ly + 3), 'w', 1.4);
  for (let x = 30; x < 97; x += 4) P.line(x, by(x, ly), x, by(x, ly + 3), 'H', 1);
  P.line(28, by(28, ly - 0.6), 97, by(97, ly - 0.6), 'H', 1);

  // The box seat at the front, empty, and its lamp.
  P.poly([[26, by(26, 37)], [26, by(26, 30)], [38, by(38, 30)], [38, by(38, 37)]], 'R');
  P.poly([[36, by(36, 30)], [36, by(36, 24)], [39, by(39, 24)], [39, by(39, 37)]], 'r');
  P.line(26, by(26, 30), 38, by(38, 30), 'Q', 1);
  P.line(27, by(27, 31), 35, by(35, 31), 'a', 1);
  // The lamp on the front of the seat: its light is its look.
  P.poly([[21, by(21, 29)], [21, by(21, 35)], [26, by(26, 35)], [26, by(26, 29)]], 'A');
  P.poly([[21, by(21, 28)], [23.5, by(23.5, 26.5)], [26, by(26, 28)]], 'b');
  const glass = lamp === 'out' ? 'A' : lamp === 'dim' ? 'r' : lamp === 'bright' ? 'E' : 'e';
  P.poly([[22, by(22, 30)], [22, by(22, 34)], [25, by(25, 34)], [25, by(25, 30)]], glass);
  if (lamp === 'bright' || lamp === 'on') P.put(22.6, by(22.6, 30.6), 'E');

  // The bell on its bracket over the front, swinging from its pivot.
  const pvx = 18;
  const pvy = by(18, 15);
  P.line(28, by(28, 30), 28, by(28, 13), 'a', 1.6);
  P.line(28, by(28, 13), 18, by(18, 13), 'a', 1.6);
  P.line(18, by(18, 13), 18, by(18, 15), 'a', 1);
  const ba = bell * 0.55;
  const bellAt = (u, v) => [pvx + Math.sin(ba) * u + Math.cos(ba) * v, pvy + Math.cos(ba) * u - Math.sin(ba) * v];
  const bellPoly = [[0, -1.6], [2, -2.2], [5, -2.8], [7, -4.4], [7.6, -4.4], [7.6, 4.4], [7, 4.4], [5, 2.8], [2, 2.2], [0, 1.6]].map(([u, v]) => bellAt(u, v));
  P.poly(bellPoly, 'b');
  P.poly([[1, -1], [5, -1.8], [7, -3], [7, -1.6], [1, -0.2]].map(([u, v]) => bellAt(u, v)), 'Y');
  const [clx, cly] = bellAt(8.6, -Math.sin(ba * 2) * 1.4);
  P.ellipse(clx, cly, 1, 1, 'B');

  // The wheels: big ones at the back, smaller at the front.
  wheel(P, 78, 51, 13, turn);
  wheel(P, 34, 54, 10, turn * 1.3);
  // The axles' leaf springs.
  P.line(70, by(70, 46), 86, by(86, 46), 'a', 1.4);
  P.line(27, by(27, 46), 41, by(41, 46), 'a', 1.4);

  // The hose that has come up off the ground by itself, like a neck, from
  // the pump's outlet down past the front wheel and up to the brass nozzle.
  const o = { x: 46, y: by(46, 38) };
  const tip = {
    x: lerp(6, 12, 1 - neck) + recoil * 4 + sway * 2,
    y: lerp(60, 30 - aim * 7, neck) + recoil * 1.5,
  };
  const c1 = { x: 40, y: 60 };
  const c2 = { x: lerp(10, 22, neck) + sway * 3, y: lerp(62, 50 - aim * 3, neck) };
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const u = 1 - t;
    pts.push({
      x: u * u * u * o.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * tip.x,
      y: u * u * u * o.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * tip.y,
    });
  }
  for (const p of pts) P.ellipse(p.x, p.y, 1.7, 1.7, 'h');
  for (const [i, p] of pts.entries()) if (i % 3 === 0) P.put(p.x - 0.6, p.y - 0.8, 'H', ['h']);
  // The nozzle: a tapered brass cone pointing the way the hose ends.
  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 4];
  const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const nz = (d, side) => [last.x + ux * d - uy * side, last.y + uy * d + ux * side];
  P.poly([nz(-1, -2.2), nz(7, -0.9), nz(7, 0.9), nz(-1, 2.2)], 'b');
  P.poly([nz(0, -1.2), nz(6, -0.5), nz(6, 0), nz(0, -0.2)], 'Y');
  P.poly([nz(-2.4, -2.6), nz(-0.6, -2.6), nz(-0.6, 2.6), nz(-2.4, 2.6)], 'B');

  // Ash lying on it: on the ladders, the boiler's shoulders, the bed, the seat.
  if (ash > 0) {
    const tops = [[30, 97, ly - 1], [79, 93, 14], [20, 94, 36.4], [26, 38, 29.4], [80, 93, 20]];
    for (const [x0, x1, y] of tops) {
      for (let x = x0; x <= x1; x += 1.2) {
        if (hash(Math.round(x * 3), y) > ash * 0.85) continue;
        P.put(x, by(x, y), hash(x, y + 1) > 0.5 ? 'g' : 'G', ['w', 'H', 'b', 'B', 'R', 'r', 'Q', 'Y']);
      }
    }
    // Ash grey dulling the red, more of it the more ash there is (the red shows where it rubs).
    for (let x = 22; x < 92; x += 1.3) {
      for (let y = 38; y < 46; y += 1.3) {
        if (hash(x, y) < ash * (fired ? 0.15 : 0.45)) P.put(x, by(x, y), 'A', ['r', 'R']);
      }
    }
  }
  P.p.outline('k');

  // Steam from the chimney.
  if (steam > 0) {
    const puffs = fired ? 4 : 2;
    for (let i = 0; i < puffs; i++) {
      const k = steam;
      const x = 86 - i * 3 * k + (i % 2) * 2;
      const y = by(86, 1) - 2 - i * 4 * k;
      P.ellipse(x, y, (2 + i * 1.2) * (0.5 + k * 0.6), (1.6 + i) * (0.5 + k * 0.6), i % 2 ? 'm' : 'M');
    }
  }
  // Ash sifting off the ladders' ends and the boiler's shoulder (0..1 down the fall).
  if (sift >= 0) {
    for (const [x, y0, d] of [[96, 15, 0], [93, 18, 0.45], [30, 15, 0.7]]) {
      const k = (sift + d) % 1;
      P.set(x + Math.sin(k * 6) * 0.8, by(x, y0) + k * 22, k < 0.5 ? 'G' : 'g');
    }
  }
  // Water out of the nozzle.
  if (spray > 0) {
    for (let d = 8; d < 8 + spray * 12; d += 1.5) {
      const [x, y] = nz(d, Math.sin(d * 1.7) * 0.8);
      P.set(x, y, d % 3 < 1.5 ? 'V' : 'v');
    }
  }
  if (drip > 0) {
    const [x, y] = nz(7.5, 0);
    P.set(x, y + 1 + drip * 2, 'V');
  }
  return P.p.rows();
}

// --- The battle picture (72x48, drawn at twice its size) -----------------
const B = (pose) => draw(pose, 0.72);
const FL = (rows) => flash(rows, 'W', 'k');

const idle = (fired) => loop(16, (t, i) => B({
  pump: rise(t * 2 % 1),
  bob: Math.round(rise(t * 2 % 1) * 0.6),
  turn: 0,
  aim: 0.2 + swing(t, 1) * 0.3,
  sway: swing(t, 1, 1) * 0.6,
  bell: i >= 10 && i <= 13 ? swing((i - 10) / 4, 1) * 0.7 : 0,
  steam: fired ? rise(t * 2 % 1) : (i % 8 < 3 ? (i % 8) / 3 : 0),
  fired,
  ash: fired ? 0.3 : 1,
  lamp: fired ? 'bright' : 'on',
}), fired ? 10 : 8);

const windup = (fired) => ({
  fps: 14,
  frames: [
    ...ease(4, (k) => B({ aim: lerp(0.2, 1, k), recoil: k, bell: k, fired, ash: fired ? 0.3 : 1, lamp: 'bright', steam: k * 0.5 }), out),
    ...[-1, 1, -1, 1].map((b, i) => B({ aim: 1, recoil: 1, bell: b, fired, ash: fired ? 0.3 : 1, lamp: i % 2 ? 'bright' : 'on', steam: 0.6, bob: i % 2 })),
    ...ease(3, (k) => B({ aim: lerp(1, 0, k), recoil: 1 - k, bell: lerp(-1, 0, k), fired, ash: fired ? 0.3 : 1, lamp: 'bright', steam: 1, rock: k * 0.6 }), inOut),
  ],
});

const hurt = (fired) => ({
  fps: 12,
  frames: [
    FL(B({ rock: -1, bob: 1, aim: 0.6, bell: 1, fired, ash: fired ? 0.3 : 0.7, lamp: 'dim' })),
    B({ rock: -1, bob: 1, aim: 0.6, bell: 1, fired, ash: fired ? 0.3 : 0.7, lamp: 'dim' }),
    B({ rock: -0.5, bob: 0, aim: 0.4, bell: -0.6, fired, ash: fired ? 0.3 : 0.8, lamp: 'on' }),
    B({ rock: 0.3, aim: 0.3, bell: 0.3, fired, ash: fired ? 0.3 : 0.9, lamp: 'on' }),
    B({ rock: 0, aim: 0.2, fired, ash: fired ? 0.3 : 1, lamp: 'on' }),
  ],
});

const deathFrames = [
  ...ease(4, (k) => B({ rock: -0.6 * k, aim: lerp(0.6, 0.2, k), steam: 1 - k, fired: 1, ash: 0.3, lamp: 'bright', bell: swing(k, 1) * 0.8 }), out),
  ...ease(6, (k) => B({ rock: lerp(-0.6, 0.2, k), neck: lerp(1, 0.1, k), aim: -k, steam: 0, ash: lerp(0.3, 0.8, k), lamp: k > 0.5 ? 'dim' : 'on', bob: Math.round(k) }), inOut),
  ...ease(4, (k, i) => B({ rock: 0.2, neck: 0.1, aim: -1, ash: 0.8, lamp: 'dim', bob: 1, drip: (i % 2) * 1 })),
];
export const CINDERFORD_ENGINE_DEATH_LAST = deathFrames[deathFrames.length - 1];

export const CINDERFORD_ENGINE_SPRITE = B({ aim: 0.2, lamp: 'on' });
export const CINDERFORD_ENGINE_FIRED_SPRITE = B({ aim: 0.2, lamp: 'bright', fired: 1, ash: 0.3, steam: 0.6 });

export const CINDERFORD_ENGINE_ANIM = {
  chips: ['#8b8782', '#b9b4ac', '#c09040', '#9a3424'],
  idle: idle(0),
  windup: windup(0),
  hurt: hurt(0),
  death: { fps: 6, frames: [...deathFrames, ...held(CINDERFORD_ENGINE_DEATH_LAST, 3)] },
  spared: {
    fps: 5,
    frames: [
      ...ease(5, (k) => B({ neck: lerp(1, 0.25, k), aim: lerp(0.2, -0.4, k), ash: 0.8, lamp: 'on' }), inOut),
      ...[0.8, -0.6, 0.4, -0.2, 0].map((b) => B({ neck: 0.25, aim: -0.4, bell: b, ash: 0.8, lamp: 'on' })),
      ...held(B({ neck: 0.25, aim: -0.4, ash: 0.8, lamp: 'dim' }), 3),
    ],
  },
};

export const CINDERFORD_ENGINE_FIRED_ANIM = {
  chips: ['#ff9a2a', '#e2dfd8', '#c09040', '#c4553a'],
  idle: idle(1),
  windup: windup(1),
  hurt: hurt(1),
  death: CINDERFORD_ENGINE_ANIM.death,
  spared: CINDERFORD_ENGINE_ANIM.spared,
  // ALL HOSES (played as its second phase starts): the boiler catches with a
  // whump, the ash jumps off it, steam bursts out, the bell rings hard.
  intro: {
    fps: 10,
    frames: [
      B({ aim: 0.2, ash: 1, lamp: 'on', bell: 0.5 }),
      FL(B({ aim: 0.6, ash: 0.6, lamp: 'bright', fired: 1, steam: 0.4, bob: -1, bell: -1 })),
      B({ aim: 0.8, ash: 0.4, lamp: 'bright', fired: 1, steam: 0.8, bob: -1, bell: 1 }),
      B({ aim: 0.6, ash: 0.3, lamp: 'bright', fired: 1, steam: 1, bell: -0.8 }),
      B({ aim: 0.4, ash: 0.3, lamp: 'bright', fired: 1, steam: 0.8, bell: 0.5 }),
      B({ aim: 0.2, ash: 0.3, lamp: 'bright', fired: 1, steam: 0.6, bell: 0 }),
    ],
  },
};

// The rolling-in clip for its entrance: wheels turning, the bell ringing.
export const CINDERFORD_ENGINE_ROLL_FRAMES = loop(8, (t) => B({ turn: -t * Math.PI * 2 / 5, bell: swing(t, 2) * 0.9, aim: 0.3, bob: Math.round(rise(t * 4 % 1)), lamp: 'bright', steam: rise(t) })).frames;

// --- Its overworld self (64x41): the animations rooms and scenes play. ---
const O = (pose) => draw(pose, 0.64);
const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i}`, rows]));

// Standing cold in the square, the hoses run out and the nozzle lying on the
// cobbles, ash on everything; now and then a little ash sifts off the ladders
// and the lamp gutters (a slow loop).
const stillFrames = loop(8, (t, i) => O({ neck: 0, ash: 1, hoses: 1, lamp: i === 5 ? 'dim' : 'out', steam: 0, bob: 0, sift: t })).frames;
export const CINDERFORD_ENGINE_OW_STILL_SPRITES = frames(stillFrames);
// Waking (played once): the lamp lights, the bell swings, the pump heaves,
// the hose rears up off the cobbles and the ash is shaken off.
const wakeFrames = [
  ...ease(3, (k) => O({ neck: 0, ash: 1, hoses: 1, lamp: k > 0.5 ? 'dim' : 'out' })),
  ...ease(4, (k, i) => O({ neck: 0, ash: 1 - k * 0.2, hoses: 1, lamp: 'on', bell: [0.6, -0.8, 1, -0.6][i], pump: i % 2, bob: i % 2 })),
  ...ease(6, (k, i) => O({ neck: k, aim: lerp(-1, 0.3, k), ash: 0.8 - k * 0.5, hoses: 1, lamp: 'bright', bell: swing(i / 6, 1) * (1 - k), pump: i % 2, bob: i % 2, steam: k })),
  ...held(O({ neck: 1, aim: 0.3, ash: 0.3, hoses: 1, lamp: 'bright', steam: 0.6 }), 2),
];
export const CINDERFORD_ENGINE_OW_WAKE_SPRITES = frames(wakeFrames);
// Rolling, facing left, and facing right: wheels turning, the bell ringing softly.
const rollLeft = loop(8, (t) => O({ turn: -t * Math.PI * 2 / 5, bell: swing(t, 1) * 0.5, aim: 0.3, ash: 0.3, lamp: 'on', bob: Math.round(rise(t * 2 % 1)), steam: rise(t) * 0.5 })).frames;
export const CINDERFORD_ENGINE_OW_ROLL_L_SPRITES = frames(rollLeft);
export const CINDERFORD_ENGINE_OW_ROLL_R_SPRITES = frames(rollLeft.map(mirror));
// Stopped: the steam settling, the pump still, the bell still, the nozzle let down.
export const CINDERFORD_ENGINE_OW_REST_SPRITES = frames(loop(8, (t, i) => O({ neck: 0.25, aim: -0.4, ash: 0.5, lamp: 'dim', steam: i < 4 ? 1 - i / 4 : 0, drip: i % 4 === 1 ? 1 : 0 })).frames);

// For its room prop (a prop sprite made from it, like ar_heath_hart in ashProps.js).
export const CINDERFORD_ENGINE_OW_FIRST = CINDERFORD_ENGINE_OW_STILL_SPRITES.f0;
