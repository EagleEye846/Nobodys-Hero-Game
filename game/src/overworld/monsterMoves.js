// MONSTER MOVES: how a monster out in a room walks and what it does when it
// stops, so it looks like a creature and not a sliding cut-out. A dog trots on
// a bendy line, stops to sniff, chases its tail, pounces on a leaf and rolls
// over; a snail creeps and rests; a gull waddles and pecks; a ghost drifts and
// bobs. Each monster's manner (its `style` of walking, the things it gets up to,
// how it startles) is in src/data/monsterMoves.js.
//
// Gameplay stays as it was. A patroller keeps its row and its two ends, and goes
// round its beat in the same time on average: it walks a little quicker between
// its stops to make up for them. A wanderer picks its spots in the same box as
// before (a curve between points inside the box stays inside it). Hiders,
// chasers, the lunge before a fight and the ghost ship's lantern crew are left
// alone. Everything else (the weave, the hops, the leaf) is drawn, not moved:
// it never shifts where the monster really is.

import { TILE_SIZE as T } from '../config.js';
import { MOVE_PROFILES } from '../data/monsterMoves.js';

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const frac = (v) => v - Math.floor(v);
const smooth = (k) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
// 0 to 1 over the first `a` of an action and back down over the last `b` of it (k from 0 to 1).
const inOut = (k, a = 0.15, b = 0.15) => Math.min(smooth(k / a), smooth((1 - k) / b));
const NONE = { dx: 0, dy: 0, lift: 0, angle: 0, sx: 1, sy: 1, turn: false, pivot: null };
const P = (bits) => ({ ...NONE, ...bits });
const px = (ctx, color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

// The wanderer's box: as far up and down as before (npc.js WANDER_RANGE_Y).
const WANDER_RANGE_Y = 1.5;
const WANDER_PAUSE = [0.8, 2.2];
const STUCK_SECONDS = 0.4;
// Startled when you come this close (pixels), and ready to be startled again once you've gone this far.
const STARTLE_NEAR = 46;
const STARTLE_REARM = 90;

// --- How it walks. ---
// weave: pixels it sways off its line as it goes (drawn only), once every `weaveLen` pixels walked.
// bend: how far a wanderer's path curves (0 straight, 0.6 a big arc).
// rest: the share of its time a patroller spends stopped (it walks 1 / (1 - rest) times as fast between).
// pose(w, f, t): the body as it goes, w = pixels walked, f = facing (1 right, -1 left), t = seconds.
export const STYLES = {
  // A dog's brisk two-beat trot, leaning into it.
  trot: { weave: 2, weaveLen: 44, bend: 0.5, rest: 0.25, pose: (w) => P({ lift: Math.abs(Math.sin(w * 0.55)) * 1.6, sy: 1 - Math.abs(Math.cos(w * 0.55)) * 0.04 }) },
  // Springy and light on its feet (sheep, deer, lions).
  prance: { weave: 1.5, weaveLen: 50, bend: 0.45, rest: 0.25, pose: (w) => { const s = Math.abs(Math.sin(w * 0.35)); return P({ lift: s * 3, sy: 1 + s * 0.05, sx: 1 - s * 0.03 }); } },
  // Small and quick, stop and go (rats, mice, hares, moles).
  scamper: { weave: 2, weaveLen: 26, bend: 0.4, rest: 0.3, pose: (w) => P({ lift: Math.abs(Math.sin(w * 0.9)) * 1.2, sx: 1 + Math.abs(Math.sin(w * 0.9)) * 0.04 }) },
  // Slow inching, stretching out and drawing in (snails, slugs, heaps of snow).
  creep: { weave: 0.8, weaveLen: 60, bend: 0.3, rest: 0.3, pose: (w) => { const s = Math.sin(w * 0.45); return P({ sx: 1 + s * 0.07, sy: 1 - s * 0.05 }); } },
  // Lots of little legs, side to side (crabs, beetles, crickets).
  scuttle: { weave: 2.5, weaveLen: 18, bend: 0.25, rest: 0.3, pose: (w) => P({ dx: Math.sin(w * 1.6) * 0.7, angle: Math.sin(w * 0.8) * 0.05 }) },
  // An S-bend down its length (snakes, eels, worms).
  slither: { weave: 3, weaveLen: 34, bend: 0.6, rest: 0.2, pose: (w) => P({ angle: Math.cos((w / 34) * TAU) * 0.12, sx: 1 + Math.sin((w / 17) * TAU) * 0.04 }) },
  // Rocking from foot to foot (birds on the ground, toads, pots).
  waddle: { weave: 1, weaveLen: 30, bend: 0.35, rest: 0.25, pose: (w) => P({ angle: Math.sin(w * 0.5) * 0.1, lift: Math.abs(Math.sin(w * 0.5)) * 1 }) },
  // Wings going, never in a straight line (moths, bats, bees, imps).
  flutter: { weave: 4, weaveLen: 24, bend: 0.6, rest: 0.15, pose: (w, f, t) => P({ lift: Math.sin(w * 0.31) * 3 + Math.sin(t * 13) * 0.8, angle: Math.sin(w * 0.2) * 0.1 }) },
  // Soaring and banking (gulls on the wing).
  glide: { weave: 3, weaveLen: 70, bend: 0.5, rest: 0.15, pose: (w) => P({ angle: Math.sin((w / 70) * TAU) * 0.14, lift: Math.sin((w / 35) * TAU) * 2 }) },
  // Drifting like smoke or a ghost, swaying as it goes.
  drift: { weave: 3, weaveLen: 80, bend: 0.5, rest: 0.2, pose: (w, f, t) => P({ angle: Math.sin(t * 1.4) * 0.08, dx: Math.sin(t * 0.9) * 1, lift: Math.sin(t * 2.1) * 1.5 }) },
  // Bobbing on the water, tipping a little.
  bob: { weave: 2, weaveLen: 60, bend: 0.45, rest: 0.2, pose: (w, f, t) => P({ lift: Math.sin(t * 2.2) * 2, angle: Math.sin(t * 1.3) * 0.1 }) },
  // Heavy steps, a sway from side to side (stones, stacks, heaps).
  lumber: { weave: 0.6, weaveLen: 40, bend: 0.25, rest: 0.25, pose: (w) => P({ angle: Math.sin(w * 0.28) * 0.06, sy: 1 - Math.abs(Math.cos(w * 0.28)) * 0.04 }) },
  // Rolling along (its gait turns it over already): a bounce over the bumps.
  tumble: { weave: 1, weaveLen: 40, bend: 0.4, rest: 0.2, pose: (w) => P({ lift: Math.abs(Math.sin(w * 0.2)) * 1.5 }) },
  // Stiff and upright, rocking on one leg or a post (scarecrows, dummies).
  sway: { weave: 0.5, weaveLen: 40, bend: 0.25, rest: 0.25, pose: (w) => P({ angle: Math.sin(w * 0.3) * 0.1 }) },
  // Spinning round as it goes (whirlwinds).
  whirl: { weave: 3, weaveLen: 30, bend: 0.6, rest: 0.1, pose: (w, f, t) => P({ angle: Math.sin(t * 9) * 0.08, dx: Math.sin(t * 7) * 1.2, sx: 1 + Math.sin(t * 14) * 0.05 }) },
};

// --- What it gets up to when it stops. ---
// len: [shortest, longest] seconds. long: only for wanderers and those standing about (a patroller
// keeps its stops short). mid: can be done part way along a walk.
// pose(k, t, f, a): k from 0 to 1 through it, t seconds in, f facing, a the action (a.opts: profile bits).
// fx(ctx, o, a): pixels drawn round it; o = { x, feet, top, mid, w, h, f, t, k, lift }.
export const ACTIONS = {
  // Nose down, sniffing along the ground: little quick dips.
  sniff: {
    len: [1.4, 2.4], mid: true,
    pose: (k, t, f) => { const dip = frac(t * 2.2) < 0.55 ? Math.abs(Math.sin(t * 22)) : 0; return P({ angle: f * (0.08 + dip * 0.06) * inOut(k, 0.12, 0.12), sy: 1 - 0.04 * inOut(k), dx: f * 1 * inOut(k) }); },
    fx: (c, o) => { if (frac(o.t * 2.2) < 0.55 && frac(o.t * 6) < 0.5) px(c, '#e8e4d8', o.x + o.f * (o.w / 2 + 2), o.feet - 4 - frac(o.t * 6) * 4); },
  },
  // Looking one way, then the other, then back.
  look: {
    len: [1.8, 2.8], mid: true,
    pose: (k, t, f, a) => {
      const away = k > 0.3 && k < 0.68;
      // A sprite that can't turn round leans and peers instead.
      if (!a.canTurn) return P({ dx: (away ? -1.5 : 1.5) * f * inOut(k), angle: (away ? -0.05 : 0.05) * f * inOut(k), lift: Math.abs(Math.sin(k * Math.PI)) * 1 });
      return P({ turn: away, lift: frac(k * 3.33) < 0.08 ? 1 : 0 });
    },
  },
  // A few hops on the spot, squashing as it lands.
  hop: {
    len: [1.2, 1.8],
    pose: (k, t) => { const s = Math.sin(t * Math.PI * 2.6); const up = Math.max(0, s); return P({ lift: up * 5, sy: s < -0.85 ? 0.88 : 1 + up * 0.06, sx: s < -0.85 ? 1.1 : 1 - up * 0.03 }); },
  },
  // Round and round after its own tail, then a dizzy wobble.
  tail: {
    len: [2.4, 3.2], long: true,
    pose: (k, t) => {
      if (k < 0.75) { const a = t * 9; return P({ dx: Math.cos(a) * 3, dy: Math.sin(a) * 1.5, turn: Math.sin(a) < 0, lift: Math.abs(Math.sin(a * 2)) * 1.5, angle: Math.cos(a) * 0.1 }); }
      const d = (1 - k) / 0.25;
      return P({ angle: Math.sin(t * 11) * 0.14 * d, dx: Math.sin(t * 7) * 1 * d });
    },
    fx: (c, o, a) => { if (o.k < 0.75) for (let i = 0; i < 3; i++) { const ph = frac(o.t * 2 + i / 3); c.globalAlpha = 0.6 * (1 - ph); px(c, a.opts.dust ?? '#c8b898', o.x + Math.cos(o.t * 9 - i) * 6, o.feet - 2 - ph * 3, 2, 1); } c.globalAlpha = 1; },
  },
  // Down low, wiggling, then a leap onto a leaf, which flies up.
  pounce: {
    len: [2.2, 2.6], long: true,
    pose: (k, t, f) => {
      if (k < 0.4) { const c = smooth(k / 0.12); return P({ sy: 1 - 0.14 * c, sx: 1 + 0.1 * c, dx: Math.sin(t * 30) * 0.6 * c, angle: f * 0.08 * c }); }
      if (k < 0.58) { const j = (k - 0.4) / 0.18; return P({ dx: f * 7 * j, lift: Math.sin(j * Math.PI) * 7, sy: 1.12, sx: 0.92, angle: -f * 0.15 * (1 - j) }); }
      const back = smooth((k - 0.8) / 0.2);
      return P({ dx: f * 7 * (1 - back), sy: k < 0.64 ? 0.86 : 1, sx: k < 0.64 ? 1.12 : 1, lift: back > 0 && back < 1 ? Math.abs(Math.sin(back * Math.PI * 2)) * 1.5 : 0 });
    },
    fx: (c, o, a) => {
      const color = a.opts.leaf ?? '#c8602c';
      const lx = o.x0 + o.f * (o.w / 2 + 9);
      if (o.k < 0.58) { px(c, color, lx, o.feet - 3, 3, 1); px(c, color, lx + 1, o.feet - 4, 1, 1); return; }
      const ph = Math.min(1, (o.k - 0.58) / 0.42);
      const ly = o.feet - 4 - Math.sin(ph * Math.PI) * 14 + ph * 2;
      c.globalAlpha = ph > 0.85 ? (1 - ph) / 0.15 : 1;
      px(c, color, lx + o.f * ph * 6 + Math.sin(ph * 14) * 2, ly, 2, 1);
      if (Math.sin(ph * 20) > 0) px(c, color, lx + o.f * ph * 6 + Math.sin(ph * 14) * 2 + 1, ly + 1);
      c.globalAlpha = 1;
    },
  },
  // Over on its back, legs going, and up again.
  rollover: {
    len: [2.4, 3], long: true,
    pose: (k, t, f) => {
      const over = smooth(k / 0.25) * (1 - smooth((k - 0.75) / 0.25));
      return P({ pivot: 'middle', angle: -f * Math.PI * over + (over > 0.95 ? Math.sin(t * 16) * 0.12 : 0), sy: 1 - 0.12 * Math.sin(over * Math.PI), lift: -1 * over });
    },
  },
  // Sitting down for a while, breathing, a wag now and then.
  sit: {
    len: [3, 5.5], long: true,
    pose: (k, t) => { const s = inOut(k, 0.08, 0.08); const wag = frac(t * 0.4) < 0.3 ? Math.sin(t * 16) * 0.03 : 0; return P({ sy: 1 - 0.1 * s + Math.sin(t * 2.4) * 0.01, sx: 1 + 0.05 * s, angle: wag }); },
  },
  // Sat down, scratching an itch: quick bursts of it.
  scratch: {
    len: [1.8, 2.6],
    pose: (k, t, f) => { const s = inOut(k, 0.12, 0.12); const go = frac(t * 1.3) < 0.6; return P({ sy: 1 - 0.08 * s, sx: 1 + 0.04 * s, angle: -f * 0.1 * s + (go ? Math.sin(t * 46) * 0.05 : 0), dx: go ? Math.sin(t * 46) * 0.5 : 0 }); },
    fx: (c, o, a) => { if (frac(o.t * 1.3) < 0.6 && frac(o.t * 5) < 0.4) px(c, a.opts.dust ?? '#d8d0c0', o.x - o.f * (o.w / 2 + 1) + Math.sin(o.t * 30) * 2, o.top + 3 + frac(o.t * 5) * 6); },
  },
  // Lying down asleep, little z's going up.
  nap: {
    len: [5, 8], long: true,
    pose: (k, t) => { const s = inOut(k, 0.08, 0.06); return P({ sy: 1 - 0.16 * s + Math.sin(t * 1.8) * 0.025 * s, sx: 1 + 0.08 * s }); },
    fx: (c, o) => { if (o.k > 0.12 && o.k < 0.92) zzz(c, o.x + o.f * 2, o.top + 3, o.t); },
  },
  // Pecking at the ground three or four times, bits flying.
  peck: {
    len: [1.4, 2.2], mid: true,
    pose: (k, t, f) => { const s = Math.max(0, Math.sin(t * 13)); return P({ angle: f * (0.1 + 0.3 * s * s) * inOut(k, 0.1, 0.1), dx: f * 1.5 * s }); },
    fx: (c, o, a) => { if (Math.sin(o.t * 13) > 0.8) { px(c, a.opts.crumb ?? '#d2ac66', o.x + o.f * (o.w / 2 + 2), o.feet - 3); px(c, a.opts.crumb ?? '#d2ac66', o.x + o.f * (o.w / 2 + 4), o.feet - 5); } },
  },
  // Tidying its feathers or its fur: head round, little tugs.
  preen: {
    len: [1.6, 2.4],
    pose: (k, t, f) => P({ angle: -f * 0.14 * inOut(k) + (frac(t * 2) < 0.4 ? Math.sin(t * 40) * 0.03 : 0), sy: 1 - 0.03 * inOut(k) }),
    fx: (c, o, a) => { const ph = frac(o.t * 0.8); if (ph < 0.6) { c.globalAlpha = 1 - ph / 0.6; px(c, a.opts.feather ?? '#e8e4dc', o.x - o.f * 4 + Math.sin(ph * 9) * 3, o.mid + ph * 12, 2, 1); c.globalAlpha = 1; } },
  },
  // A good flap of the wings, lifting off a little.
  flap: {
    len: [1, 1.5], mid: true,
    pose: (k, t) => { const s = Math.sin(t * 30); return P({ sx: 1 + s * 0.1, sy: 1 - s * 0.05, lift: Math.sin(k * Math.PI) * 4 }); },
  },
  // Spinning round on the spot, for joy.
  spin: {
    len: [1.2, 1.6],
    pose: (k, t) => P({ turn: frac(t * 4) < 0.5, lift: Math.sin(k * Math.PI) * 2, sx: 0.85 + 0.15 * Math.abs(Math.cos(t * Math.PI * 4)) }),
  },
  // Flat out in the warm, hardly moving.
  bask: {
    len: [4, 7], long: true,
    pose: (k, t) => { const s = inOut(k, 0.1, 0.1); return P({ sy: 1 - 0.1 * s + Math.sin(t * 1.2) * 0.015, sx: 1 + 0.06 * s }); },
  },
  // Digging: head down, dirt flying out behind.
  dig: {
    len: [1.6, 2.4],
    pose: (k, t, f) => P({ angle: f * 0.16 * inOut(k), dx: Math.sin(t * 34) * 0.6, sy: 1 - 0.05 * inOut(k) }),
    fx: (c, o, a) => { for (let i = 0; i < 4; i++) { const ph = frac(o.t * 2.5 + i / 4); c.globalAlpha = 1 - ph; px(c, a.opts.dust ?? '#8a6a48', o.x - o.f * (4 + ph * 10), o.feet - 3 - Math.sin(ph * Math.PI) * 7, 1, 1); } c.globalAlpha = 1; },
  },
  // Front down, back end up: a long stretch, or a bow that says "play?"
  stretch: {
    len: [1.6, 2.2],
    pose: (k, t, f) => { const s = inOut(k, 0.25, 0.25); return P({ angle: f * 0.18 * s, sx: 1 + 0.1 * s, sy: 1 - 0.08 * s, dx: f * 1.5 * s }); },
  },
  // Bobbing down and up, deep and slow.
  bob: {
    len: [2, 3],
    pose: (k, t) => P({ lift: Math.sin(t * 3.2) * 3 * inOut(k), sy: 1 + Math.cos(t * 3.2) * 0.04 * inOut(k) }),
  },
  // A loop-the-loop in the air.
  loop: {
    len: [1.4, 1.8], mid: true,
    pose: (k, t, f) => { const a = smooth(k) * TAU; return P({ pivot: 'middle', dx: f * Math.sin(a) * 6, lift: (1 - Math.cos(a)) * 5, angle: -f * a }); },
  },
  // A little circle round the spot it's on.
  circle: {
    len: [2.4, 3.4],
    pose: (k, t) => { const a = k * TAU; return P({ dx: Math.sin(a) * 6 * inOut(k, 0.1, 0.1), dy: (Math.cos(a) - 1) * -1.5 * inOut(k, 0.1, 0.1), turn: Math.cos(a) < 0 }); },
  },
  // Curled up tight, rocking.
  curl: {
    len: [2.5, 4], long: true,
    pose: (k, t) => { const s = inOut(k, 0.12, 0.12); return P({ sx: 1 - 0.12 * s, sy: 1 - 0.2 * s, angle: Math.sin(t * 3) * 0.08 * s }); },
  },
  // Puffing itself up big, and down.
  puff: {
    len: [1.2, 1.8],
    pose: (k) => { const s = Math.sin(k * Math.PI); return P({ sx: 1 + 0.16 * s, sy: 1 + 0.1 * s }); },
  },
  // A jelly wobble that dies away.
  wobble: {
    len: [1.6, 2.2],
    pose: (k, t) => { const d = 1 - k; return P({ sx: 1 + Math.sin(t * 12) * 0.1 * d, sy: 1 - Math.sin(t * 12) * 0.08 * d }); },
  },
  // A shiver from head to foot.
  shiver: {
    len: [0.9, 1.3], mid: true,
    pose: (k, t) => P({ dx: Math.sin(t * 60) * 0.7 * inOut(k, 0.1, 0.3), angle: Math.sin(t * 50) * 0.03 }),
  },
  // A happy wiggle all over.
  wag: {
    len: [1.6, 2.4],
    pose: (k, t) => P({ angle: Math.sin(t * 15) * 0.06 * inOut(k), lift: Math.abs(Math.sin(t * 7.5)) * 1.2 * inOut(k) }),
  },
};

// --- Up in the air (a profile's `fly`): things with wings, and things that float. ---
// height: pixels up off the floor it keeps to; rise: how far that drifts up and down; rate: how fast.
// The monster is still where its shadow is: that's what touches you and what a cutscene walk clears.
export const FLIGHT = {
  // Wings: wheeling, gliding and banking, a burst of flapping every few seconds.
  wing: { height: 15, rise: 4, rate: 0.55, flapEvery: 3.2 },
  // Floating: ghosts, wisps, smoke. Lower and steadier, no flapping.
  hover: { height: 8, rise: 2.5, rate: 0.8, flapEvery: 0 },
};
// The swoop when it catches you (instead of the ground lunge, over the same short time):
// up this much higher first, then down on a curve, coming in faster than it falls, onto you.
const SWOOP_CLIMB = 7;

// Flying only.
Object.assign(ACTIONS, {
  // Holding still in the air, wings a blur.
  hover: {
    len: [1.4, 2.2], mid: true,
    pose: (k, t) => P({ sx: 1 + Math.sin(t * 38) * 0.06, lift: Math.sin(t * 6) * 1 }),
  },
  // A wide wheel round, banking into the turn.
  wheel: {
    len: [2.6, 3.6],
    pose: (k, t, f) => { const a = k * TAU; const s = inOut(k, 0.1, 0.1); return P({ dx: f * Math.sin(a) * 7 * s, dy: (1 - Math.cos(a)) * 2 * s, angle: f * Math.cos(a) * 0.2 * s, turn: Math.cos(a) < 0, lift: Math.sin(a) * 3 * s }); },
  },
  // Down to the ground for a peck about, and up again.
  perch: {
    len: [2.6, 3.4],
    pose: (k, t, f) => { const g = inOut(k, 0.22, 0.22); const peck = g > 0.95 ? Math.max(0, Math.sin(t * 11)) : 0; return P({ ground: g, angle: f * 0.3 * peck * peck, sx: g < 0.95 ? 1 + Math.sin(t * 34) * 0.1 : 1 }); },
    fx: (c, o, a) => { if (o.k > 0.3 && o.k < 0.7 && Math.sin(o.t * 11) > 0.8) { px(c, a.opts.crumb ?? '#d2ac66', o.x + o.f * (o.w / 2 + 2), o.feet - 3); px(c, a.opts.crumb ?? '#d2ac66', o.x + o.f * (o.w / 2 + 4), o.feet - 5); } },
  },
});

// --- Startled: you've come close and it hadn't noticed you. It turns to you. ---
export const STARTLES = {
  // Up in the air with a jolt.
  jump: { len: 0.8, pose: (k) => { const j = k < 0.45 ? Math.sin((k / 0.45) * Math.PI) : 0; return P({ lift: j * 7, sy: k < 0.45 ? 1 + j * 0.12 : (k < 0.55 ? 0.88 : 1), sx: k < 0.45 ? 1 - j * 0.06 : (k < 0.55 ? 1.1 : 1) }); } },
  // Stock still, stiff as a board, a shiver first.
  freeze: { len: 1, pose: (k, t) => P({ sy: 1.05, sx: 0.97, dx: k < 0.3 ? Math.sin(t * 70) * 0.6 : 0 }) },
  // Puffed up big to look scary.
  puff: { len: 1.1, pose: (k) => { const s = Math.min(1, k / 0.15) * (k > 0.8 ? (1 - k) / 0.2 : 1); return P({ sx: 1 + 0.18 * s, sy: 1 + 0.12 * s }); } },
  // A flinch back from you.
  flinch: { len: 0.8, pose: (k, t, f) => { const s = Math.sin(Math.min(1, k / 0.6) * Math.PI); return P({ dx: -f * 2.5 * s, angle: -f * 0.12 * s, sx: 1 - 0.05 * s }); } },
  // Down low, hoping you didn't see.
  duck: { len: 1.1, pose: (k) => { const s = Math.min(1, k / 0.12) * (k > 0.8 ? (1 - k) / 0.2 : 1); return P({ sy: 1 - 0.22 * s, sx: 1 + 0.1 * s }); } },
};

function zzz(ctx, x, top, t) {
  for (let i = 0; i < 2; i++) {
    const ph = frac(t * 0.45 + i / 2);
    const zx = Math.round(x + 3 + ph * 6 + Math.sin(ph * 6) * 1.5);
    const zy = Math.round(top - 2 - ph * 13);
    ctx.globalAlpha = Math.min(1, (1 - ph) * 1.6);
    for (const [color, o] of [['#1a1420', 1], ['#eaf0fa', 0]]) {
      px(ctx, color, zx + o, zy + o, 3, 1);
      px(ctx, color, zx + 1 + o, zy + 1 + o, 1, 1);
      px(ctx, color, zx + o, zy + 2 + o, 3, 1);
    }
  }
  ctx.globalAlpha = 1;
}

// Two little jolt marks over its head.
function jolt(ctx, x, top, k) {
  if (k > 0.6) return;
  ctx.globalAlpha = 1 - k / 0.6;
  for (const side of [-1, 1]) {
    px(ctx, '#fff', x + side * 5, top - 3, 1, 2);
    px(ctx, '#fff', x + side * 7, top - 1, 1, 1);
    px(ctx, '#fff', x + side * 3, top - 5, 1, 2);
  }
  ctx.globalAlpha = 1;
}

// Monsters whose moves are worked by something else (the ghost ship's lantern crew, a tide-pool lurker,
// one that comes to look at noises, one a scene wakes, a named one) keep the plain walk.
export function makeMoves(npc, data) {
  const profile = MOVE_PROFILES[npc.enemy];
  if (!profile) return null;
  if (data.lantern || data.tide || data.hears || data.dormant || data.chaseSpeed || data.sight || data.name) return null;
  if (npc.behaviour === 'chase') return null;
  return new MonsterMoves(npc, profile);
}

export class MonsterMoves {
  constructor(npc, profile) {
    this.npc = npc;
    this.profile = profile;
    this.style = STYLES[profile.style] ?? STYLES.trot;
    // Each kind of thing it does, as many times over as it's likely (a list of names, repeats welcome).
    this.acts = (profile.acts ?? 'look').split(/\s+/).filter((n) => ACTIONS[n]);
    this.opts = profile;
    this.canTurn = Boolean(profile.faces);
    // Up in the air (FLIGHT), or on its feet.
    this.flight = FLIGHT[profile.fly] ?? null;
    this.flapAt = Math.random() * 3;
    this.lastAir = this.flight?.height ?? 0;
    // Which way it faces: 1 right, -1 left.
    this.facing = npc.direction ?? 1;
    this.act = null;
    this.walked = Math.random() * 100;
    this.untilStop = rand(1, 5);
    this.startleArmed = true;
    // A wanderer's curve: from, bend, to, how far along (0 to 1) and its length.
    this.path = null;
    this.pause = rand(...WANDER_PAUSE);
  }

  get busy() {
    return Boolean(this.act);
  }

  // What it's doing, in a word (for the move sheet).
  get label() {
    return this.act ? this.act.name : (this.npc.moving ? 'walk' : '');
  }

  // Start a particular action now (the move sheet's &act=).
  force(name) {
    this.begin(name, 'act');
  }

  // Out of whatever it was doing: it's seen you, it's hiding, a fight's starting.
  reset() {
    this.act = null;
  }

  // Free to potter about: nothing else has hold of it.
  idle() {
    const n = this.npc;
    return !(n.lurking || n.chasing || n.alert > 0 || n.leap || n.lunge || n.cooldown > 0 || n.frozen || n.stunned > 0
      || n.dormant || n.submerged || n.heard);
  }

  begin(name, kind = 'act') {
    const def = kind === 'startle' ? STARTLES[name] : ACTIONS[name];
    if (!def) return false;
    const len = Array.isArray(def.len) ? rand(...def.len) : def.len;
    this.act = { name, kind, def, t: 0, len, opts: this.opts, canTurn: this.canTurn };
    return true;
  }

  // One of its actions, by its odds (only short ones on a patrol's beat, only `mid` ones part way along).
  pick(filter) {
    const choices = this.acts.filter((n) => filter(ACTIONS[n]));
    return choices.length ? choices[Math.floor(Math.random() * choices.length)] : null;
  }

  // Every frame, before it moves: runs the action, and notices you.
  update(dt, player) {
    if (!this.idle()) {
      this.act = null;
      if (this.npc.lunge) this.facing = Math.sign(player.x - this.npc.x) || this.facing;
      return;
    }
    if (this.act) {
      this.act.t += dt;
      if (this.act.t >= this.act.len) this.end();
    }
    // Startled by you, the first time you come close (and not again till you've gone off).
    const d = Math.hypot(player.x - this.npc.x, player.y - this.npc.y);
    if (d > STARTLE_REARM) this.startleArmed = true;
    if (this.startleArmed && d < STARTLE_NEAR && this.profile.startle && STARTLES[this.profile.startle]) {
      this.startleArmed = false;
      if (this.canTurn) this.facing = Math.sign(player.x - this.npc.x) || this.facing;
      this.begin(this.profile.startle, 'startle');
    }
  }

  end() {
    const a = this.act;
    this.act = null;
    if (!a) return;
    // Walks on for long enough that, on the whole, it's stopped `rest` of the time.
    const rest = this.style.rest;
    this.untilStop = a.kind === 'startle' ? Math.max(this.untilStop, 1) : Math.max(0.8, a.len * (1 - rest) / rest * rand(0.6, 1.4));
    // A wanderer that's done what it stopped for picks somewhere new soon after.
    if (!this.path) this.pause = Math.min(this.pause, rand(0.2, 0.8));
  }

  // A patroller: how fast to go this frame, as a multiple of its usual speed (0 while it's stopped).
  walkFactor(dt) {
    if (this.act) return 0;
    this.untilStop -= dt;
    if (this.untilStop <= 0) {
      const name = this.pick((def) => !def.long);
      if (name && this.begin(name)) return 0;
      this.untilStop = rand(2, 4);
    }
    return 1 / (1 - this.style.rest);
  }

  // A wanderer: off along a curve to somewhere in its box, then a stop to do something.
  stroll(dt, room) {
    const npc = this.npc;
    if (this.act) return;
    if (!this.path) {
      this.pause -= dt;
      if (this.pause > 0) return;
      this.path = this.plan();
    }
    const p = this.path;
    // (A touch quicker than the plain walk, to make up for the stops: it covers its box about as much as ever.)
    const speed = 18 * npc.pace(dt) * 1.2;
    if (speed > 0) {
      p.u = Math.min(1, p.u + (speed * dt) / p.length);
      const to = bezier(p, p.u);
      const dx = to.x - npc.x;
      const dy = to.y - npc.y;
      const moved = npc.step(room, dx, dy);
      p.blocked = !moved && Math.hypot(dx, dy) > 0.01 ? (p.blocked ?? 0) + dt : 0;
    }
    if (p.u >= 1 || p.blocked > STUCK_SECONDS) {
      this.path = null;
      this.pause = rand(...WANDER_PAUSE);
      // Usually there's something to do when it gets there.
      if (Math.random() < 0.6) { const name = this.pick(() => true); if (name) this.begin(name); }
      return;
    }
    // Now and then it stops part way for a sniff or a look round.
    this.untilStop -= dt;
    if (this.untilStop <= 0) {
      this.untilStop = rand(2.5, 6);
      const name = this.pick((def) => def.mid);
      if (name) this.begin(name);
    }
  }

  // A curve from here to a spot in the box, bending to one side (all three points in the box, so all of it is).
  plan() {
    const npc = this.npc;
    const top = npc.homeY - WANDER_RANGE_Y * T;
    const bottom = npc.homeY + WANDER_RANGE_Y * T;
    const to = { x: rand(npc.minX, npc.maxX), y: rand(top, bottom) };
    const from = { x: npc.x, y: npc.y };
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const d = Math.hypot(dx, dy) || 1;
    const bend = this.style.bend * rand(-1, 1) * d;
    const clampX = (x) => Math.max(Math.min(npc.minX, from.x), Math.min(Math.max(npc.maxX, from.x), x));
    const clampY = (y) => Math.max(Math.min(top, from.y), Math.min(Math.max(bottom, from.y), y));
    const via = { x: clampX((from.x + to.x) / 2 - (dy / d) * bend), y: clampY((from.y + to.y) / 2 + (dx / d) * bend) };
    const length = Math.max(4, (Math.hypot(via.x - from.x, via.y - from.y) + Math.hypot(to.x - via.x, to.y - via.y) + d) / 2);
    return { from, via, to, u: 0, length };
  }

  // Standing about (behaviour 'still'): now and then it does something where it stands.
  stand(dt) {
    if (this.act) return;
    this.untilStop -= dt;
    if (this.untilStop <= 0) {
      this.untilStop = rand(2, 5);
      const name = this.pick(() => true);
      if (name) this.begin(name);
    }
  }

  // After it's moved: which way it's facing, and how far it's walked.
  moved(dx, dist) {
    if (Math.abs(dx) > 0.02) this.facing = Math.sign(dx);
    this.walked += dist;
  }

  // Whether to draw it the other way round (its art faces `faces`, it's facing the other way).
  get mirrored() {
    if (!this.canTurn) return false;
    let f = this.facing;
    if (this.act && this.idle()) {
      const pose = this.currentPose();
      if (pose?.turn) f = -f;
    }
    return (this.profile.faces === 'left') !== (f < 0);
  }

  currentPose() {
    const a = this.act;
    if (!a) return null;
    const k = Math.min(1, a.t / a.len);
    return a.def.pose(k, a.t, this.facing, a);
  }

  // The body's shape this frame: the walk's sway and weave, or the action. Null when something else has hold of it.
  pose() {
    if (!this.idle()) return null;
    const npc = this.npc;
    const weave = Math.sin((this.walked / this.style.weaveLen) * TAU) * this.style.weave;
    if (this.act) {
      const p = this.currentPose();
      return { ...p, dy: p.dy + weave };
    }
    let p = npc.moving ? this.style.pose(this.walked, this.facing, npc.time) : P({});
    // Wings: a burst of flapping every few seconds (rising with it), gliding and banking between.
    const f = this.flight;
    if (f?.flapEvery) {
      const ph = frac(npc.time / f.flapEvery + this.flapAt);
      if (ph < 0.22) {
        const b = Math.sin((ph / 0.22) * Math.PI);
        p = { ...p, sx: p.sx * (1 + Math.sin(npc.time * 32) * 0.12 * b), lift: p.lift + b * 3 };
      } else if (npc.moving) {
        p = { ...p, angle: p.angle + Math.cos((this.walked / this.style.weaveLen) * TAU) * 0.08 };
      }
    }
    return { ...p, dy: p.dy + weave };
  }

  get flies() {
    return Boolean(this.flight);
  }

  // How high up it is drawn (pixels), or null to leave it to its gait (on its feet, hiding, mid-leap).
  air() {
    const f = this.flight;
    const n = this.npc;
    if (!f || n.lurking || n.leap) return null;
    const t = n.time;
    let h = f.height + Math.sin(t * f.rate) * f.rise + Math.sin(t * f.rate * 2.7 + 1) * f.rise * 0.35;
    if (this.act && this.idle()) {
      const p = this.currentPose();
      if (p?.ground) h *= 1 - p.ground;
    }
    this.lastAir = h;
    return h;
  }

  // The swoop at you: k from 0 to 1 through the lunge. Up a little, then a curving dive down onto you.
  swoopAir(k) {
    const h0 = this.lastAir ?? this.flight.height;
    if (k < 0.3) return h0 + SWOOP_CLIMB * smooth(k / 0.3);
    const j = Math.min(1, (k - 0.3) / 0.45);
    return (h0 + SWOOP_CLIMB) * (1 - j) * (1 - j);
  }

  // The swoop's pose: tipped back on the climb, nose down in the dive, wings tucked.
  swoopPose(k) {
    if (k < 0.3) { const c = smooth(k / 0.3); return P({ angle: -this.facing * 0.25 * c, sx: 1 + Math.sin(k * 60) * 0.12 }); }
    const j = Math.min(1, (k - 0.3) / 0.45);
    return P({ angle: this.facing * 0.35 * (1 - j * 0.6), sx: 0.88, sy: 1.08 });
  }

  // Anything drawn round it (a leaf, z's, dust): (x, y) the spot under it as drawn, top the top of its sprite.
  drawFx(ctx, x, y, top, x0, lift) {
    const a = this.act;
    if (!a || !this.idle()) return;
    const npc = this.npc;
    const k = Math.min(1, a.t / a.len);
    const h = npc.sprite.height;
    const o = { x, x0, feet: y, top, mid: top + h / 2, w: npc.sprite.width, h, f: this.facing, t: a.t, k, lift };
    if (a.kind === 'startle') jolt(ctx, x, top, k);
    else a.def.fx?.(ctx, o, a);
  }
}

function bezier(p, u) {
  const v = 1 - u;
  return {
    x: v * v * p.from.x + 2 * v * u * p.via.x + u * u * p.to.x,
    y: v * v * p.from.y + 2 * v * u * p.via.y + u * u * p.to.y,
  };
}
