import { Canvas, hash } from './ch7BossKit.js';
import { loop, ease, held, inOut, out, inn, back, lerp, rise, TAU } from './animKit.js';
import { recolour, dissolve } from './pixKit.js';

// (draft, 28 Nov 2026) THE GATE TWINS: chapter 7's first midboss, the temple gate (notes/docs/
// chapter-7-boss-designs.md, part 1). Two stone lion-dogs with no names: THE LOUD ONE and THE QUIET ONE.
// Battle sprites facing left (two bodies, two bars); see the 8 Dec note below for the size.
//
// For a hundred years they have kept the gate's five manners. Dutiful, proud, a little stiff; they care
// about feet. Carved grey stone, taller than the hero, manes cut in tight stone curls, a curled tail like a
// flame. They move like heavy things that have practised: no wasted step, so every motion here is small.
//   THE LOUD ONE  keeps itself spotless: not a scrap of moss, one chipped ear it holds turned away, chest out,
//                 mouth open (it says everything, for both of them), a paw resting on its pierced stone ball
//                 with a smaller ball loose inside that rattles. It stands like a head waiter.
//   THE QUIET ONE has let the moss stay on its back, and a bird has nested in its mane. Mouth shut. It
//                 moves so as not to tip the nest (the bird is its secondary motion: it looks about, hops,
//                 flies up when the stone moves and comes back down).
// Looks: LOUD/QUIET (manners), LOUD_CROSS/QUIET_CROSS (it has taken offence: the bars are not level; brows
// down, mane bristling, leaning in). Clips: idle, windup, hurt, death (they crack, go grey and still: plain
// statues; the bird comes back to the quiet one's mane), spared (the loud one shuts its mouth for the first
// time in a hundred years, then has to open it again; the quiet one bows slowly and lifts its head), and
// `sit` (back on its plinth at a sliver, stone-still, while the other fights on). AS ONE is the same two
// drawings side by side; the stage mirrors them.

// (draft, 8 Dec 2026) Redrawn smaller and statelier (Patrick: "too big, don't seem royal/regal enough"). They
// sit upright now, as temple guardians do: chest out, head high, front legs straight, each on its own carved
// plinth with a gold-trimmed lip. A red rope collar with a gold bell round each neck, gold-leaf eyes, the mane
// cut in tidy spiral curls. The loud one ("a") sits with its mouth open and a paw on the pierced stone ball;
// the quiet one ("un") sits with its mouth shut, moss kept to a little on its back, the sparrow in its mane.
// Battle sprites 44x60 each (was 64x72), the plinth the bottom nine rows.
const STONE = {
  k: '#17171d',
  1: '#33343d', 2: '#555864', 3: '#7b7f8a', 4: '#a3a7ae', 5: '#cdcfcf',
  // gold-leaf eyes and the pupil
  e: '#e6bf52', d: '#121216',
  q: '#2a1418', Q: '#5a2a2e', u: '#8a4a4a',
  // moss
  m: '#3c6430', M: '#6a963c', n: '#a6c45c',
  // the nest and the bird (a sparrow)
  b: '#5c3e22', B: '#8c6638', y: '#c48a4c', Y: '#6e4426', w: '#efe6d0',
  // petals
  p: '#f7c1d3', P: '#e8809f',
  // the red rope collar, and gold leaf (bell, plinth trim)
  r: '#6e1a1c', R: '#b4342c', o: '#7c5214', O: '#c8962e', G: '#f4dc84',
};
// The statue look: everything drained a step toward plain grey, the eyes gone to stone (the rope and the
// gold stay: they were put there by people).
const GREY = { 5: '4', 4: '3', e: '4', d: '2', M: '3', n: '4', u: 'Q' };

export const LOUD_ONE_PALETTE = STONE;
export const LOUD_ONE_CROSS_PALETTE = STONE;
export const QUIET_ONE_PALETTE = STONE;
export const QUIET_ONE_CROSS_PALETTE = STONE;

const W = 44;
const H = 60;
// Where the plinth's top is (the body sits on it).
const SEAT = 51;
// How a drawing is made: the battle's (with its plinth), or the overworld's (bigger, no plinth: templeGateProps
// halves it and stands it on a plinth of its own). Set by the clip makers below.
let VIEW = { s: 1, plinth: true };

// One carved curl: a raised round with a spiral cut in it.
function curl(g, x, y, r, turn = 0, dark = false) {
  g.ell(x, y, r, r, dark ? '2' : '3');
  g.ellPart(x, y, r, r, -1, -1, 0.5, dark ? '3' : '4', [dark ? '2' : '3']);
  g.arc(x, y, r * 0.55, r * 0.55, turn + 0.3, turn + 0.3 + Math.PI * 1.5, dark ? '1' : '2');
}

// The plinth: a stepped block, gold along its lip, a carved cloud panel on its face. Never moves.
function plinth(g, loud) {
  g.rect(1, 57, 42, 3, '2');
  g.rect(1, 57, 42, 1, '3');
  g.rect(4, 53, 36, 4, '3');
  g.rect(10, 54, 24, 2, '2');
  // the cloud carved in the panel
  g.arc(16, 55, 2, 1, Math.PI, Math.PI * 2, '4');
  g.arc(22, 55, 2.4, 1, Math.PI, Math.PI * 2, '4');
  g.arc(28, 55, 2, 1, Math.PI, Math.PI * 2, '4');
  g.rect(2, 51, 40, 2, '4');
  g.rect(2, 51, 40, 1, '5');
  // the gold lip under the top slab
  g.rect(3, 53, 38, 1, 'O');
  for (let x = 5; x < 40; x += 6) g.dot(x, 53, 'G');
  if (!loud) { g.dot(36, 56, 'm'); g.dot(37, 56, 'M'); g.dot(6, 58, 'm'); }
}

// pose:
//   who      'loud' | 'quiet'
//   breath   0..1 (the chest lifts a pixel)
//   rise     pixels the body lifts off its plinth (the quiet one getting up to come down on you)
//   squat    0..1 sunk low before a lift
//   tilt     the head's turn about the neck (radians; - back, + forward and down)
//   lift     pixels the head comes up (spared: heads up)
//   jaw      0 shut .. 1 roaring wide (the loud one's mouth is never quite shut: 0.25 at rest)
//   eye      'on' | 'glare' | 'shut' | 'stone'
//   bristle  0..1 the mane standing out (offence)
//   rattle   0..1 where the little ball sits inside the big one
//   bird     { x, y, look (-1 left, 1 right), wing (0 folded, 1 up), gone } the sparrow, relative to its nest
//   cracks   0..1 the stone cracking (beaten)
function twin(o = {}) {
  const { who = 'loud', breath = 0, rise: up = 0, squat = 0, tilt = 0, lift = 0, jaw = who === 'loud' ? 0.4 : 0,
    eye = 'on', bristle = 0, rattle = 0, bird = {}, cracks = 0 } = o;
  const loud = who === 'loud';
  const { s, plinth: withPlinth } = VIEW;
  const g = new Canvas(Math.ceil(W * s), Math.ceil(H * s));
  g.size(s);
  if (withPlinth) plinth(g, loud);
  const by = -up * 0.6 + squat * 2; // body shift (a rise is kept small so the head stays in the picture)
  const chest = breath;

  g.push();
  g.move(0, by);
  // the tail: a tidy flame of curls up behind the back
  const sway = bristle * 1.2;
  curl(g, 37, 42, 3.4);
  curl(g, 39.5, 35 - sway * 0.5, 3.2, 1);
  curl(g, 37, 29 - sway, 2.9, 2);
  curl(g, 39.5, 23.5 - sway * 1.5, 2.5, 3);
  curl(g, 37.5, 19 - sway * 2, 2, 1);
  // the haunch, sat square, and the far hind paw
  g.ell(29, 43 + squat, 9.5, 7.5 - squat * 0.5, '3');
  g.ell(21, 49.5, 4.5, 1.6, '3');
  for (const tx of [18, 20, 22]) g.dot(tx, 50, '2');
  g.pop();

  // the far front leg (straight, behind)
  g.rect(21, 34 + by, 4.5, 16.5 - by, '2');
  g.ell(22, 49.6, 3.4, 1.5, '2');
  // the body, upright, and the chest pushed out
  g.push();
  g.move(0, by);
  g.ell(21, 35 - chest * 0.6, 8, 11 + chest * 0.4, '3');
  g.ell(17, 33 - chest, 5, 6.5, '4', ['3']);
  g.pop();

  // the near front leg: on the ball (loud), or straight (quiet)
  if (loud) {
    // the pierced stone ball, the small one loose inside
    g.ell(7.5, 45.5, 4.8, 4.8, '3');
    g.ellPart(7.5, 45.5, 4.8, 4.8, 1, 1, 2, '2');
    for (const [hx, hy] of [[6, 44], [10, 43.5], [6.5, 48], [10, 47]]) g.ell(hx, hy, 0.9, 0.9, '1');
    g.dot(6 + lerp(-0.5, 0.5, rattle), 44, '4');
    g.arc(7.5, 45.5, 4.8, 4.8, Math.PI * 1.1, Math.PI * 1.45, '5');
    // the leg down onto it, the paw with carved toes resting on top
    g.line(16, 35 + by, 10, 39.5 + by * 0.4, '4', 5);
    g.ell(8.5, 40.5 + by * 0.4, 4, 2, '4');
    for (const tx of [6, 8.5, 11]) g.line(tx, 40 + by * 0.4, tx, 42 + by * 0.4, '2');
  } else {
    g.rect(13, 36 + by, 4.5, 14.5 - by, '4');
    g.ell(14, 49.6, 3.8, 1.6, '4');
    for (const tx of [11.5, 14, 16.5]) g.line(tx, 49, tx, 50.5, '2');
  }

  // the head, turned about the neck, held high
  g.push();
  g.move(0, by - lift).pivot(20, 24, tilt);
  // the mane behind the head: a neat ring of curls, standing out when it bristles
  const R = 9.5 + bristle * 1.2;
  for (let i = 0; i < 6; i++) {
    const a = -1.9 + i * 0.56;
    curl(g, 17.5 + Math.cos(a) * R, 14 + Math.sin(a) * R * 0.95, 3.1, i);
  }
  // the bib of curls down the chest, in a row
  for (const [cx, cy, r] of [[14, 25, 2.6], [19.5, 26.5, 2.8], [25, 25, 2.6]]) curl(g, cx, cy, r, cx);
  // the ear, small and laid back (the loud one's chipped)
  g.poly([[19, 6], [24, 5.5], [26, 10], [22, 11]], '4');
  g.line(21, 7, 24, 10, '3');
  if (loud) g.poly([[24, 7], [26, 8.5], [25, 10]], '.');
  // the head itself, and the square muzzle
  g.ell(14.5, 13.5, 8, 7, '4');
  g.ell(7.5, 17, 5, 4, '4');
  // the brow: a carved ridge curled at its end
  const bdy = eye === 'glare' ? 1 : 0;
  g.curve([[5, 11 + bdy * 0.6], [9, 8 + bdy], [15, 9.5]], '3', 2);
  curl(g, 16.5, 9.5, 1.7, 2);
  // the eye, gold leaf
  if (eye === 'shut') g.line(8, 13, 12, 13, '2');
  else if (eye === 'stone') { g.ell(10, 12.8, 2.1, 1.8, '4'); g.arc(10, 12.8, 2.1, 1.8, 0.2, 2.6, '2'); }
  else {
    g.ell(10, 12.8, 2.1, 1.8, 'e');
    g.dot(9, 13 + (eye === 'glare' ? 0.4 : 0), 'd');
    if (eye === 'glare') g.line(7.5, 11, 12.5, 11.8, '3');
  }
  // the cheek curl
  curl(g, 15.5, 17.5, 2.1, 1);
  // the nose
  g.ell(3.5, 15.5, 1.9, 1.5, '2');
  g.dot(2.8, 15, '1');
  // the mouth
  if (jaw > 0.05) {
    const open = jaw * 7;
    g.poly([[2, 19], [12, 19.5], [11.5, 19.5 + open * 0.7], [3.5, 19.5 + open]], 'Q');
    g.poly([[3.5, 20], [11, 20], [10.5, 19.5 + open * 0.6], [5, 19.5 + open * 0.9]], 'q');
    if (open > 1.6) g.ell(6.5, 19 + open * 0.75, 2, 0.8, 'u');
    // the lower jaw dropping
    g.ell(7, 21 + open, 4.5, 1.6, '4');
    // teeth and fangs
    g.line(2.5, 19.2, 11.5, 19.7, '5');
    g.dot(4, 20, '5');
    g.dot(9.5, 20.3, '5');
    g.dot(4, 20 + open, '5');
  } else {
    g.curve([[2, 19.3], [7, 20.6], [12.5, 19.6]], '2');
    g.dot(5, 20.5, '5');
    g.dot(5, 21.2, '5');
    g.ell(7, 22, 4.2, 1.4, '4');
  }
  // the quiet one's little moss on its crown
  if (!loud) g.ell(20, 5, 2.4, 1.3, 'm', ['3', '4']);
  g.pop();

  // the quiet one's moss: a patch on its back, no more
  if (!loud) {
    g.push(); g.move(0, by);
    g.ell(31, 37, 4.5, 2.4, 'm', ['3']);
    for (let i = 0; i < 8; i++) g.dot(28 + hash(i, 1, 4) * 7, 36 + hash(i, 2, 4) * 3, hash(i, 3, 4) < 0.5 ? 'M' : 'n', ['m']);
    g.pop();
  }

  // shade: light from the top left
  g.edge(['3', '4'], '2', 1, 1, null, 1);
  g.edge(['4'], '5', -1, -1, null, 1);
  g.edge(['3'], '4', -1, -1, null, 1);

  // the red rope collar over the bib, its knot and tassel at the front, a gold bell on it
  g.push();
  g.move(0, by - lift).pivot(20, 24, tilt * 0.5);
  g.curve([[10, 22.5], [17, 25], [26, 22]], 'R', 2);
  g.curve([[10, 23.5], [17, 26], [26, 23]], 'r', 1, 24, ['R']);
  for (let x = 12; x < 26; x += 3) g.dot(x, 23.6 + (x - 17) * (x - 17) * -0.012 + 0.8, 'r');
  g.ell(12, 24, 1.3, 1.1, 'R');
  g.line(11.5, 25, 11, 28.5, 'R');
  g.line(12.5, 25, 12.5, 28, 'r');
  g.ell(14.5, 27.3, 1.7, 1.6, 'O');
  g.dot(14, 26.7, 'G');
  g.line(13.6, 28.4, 15.4, 28.4, 'o');
  g.pop();

  // cracks spreading through it (beaten)
  if (cracks > 0) {
    const lines = [[[14, 6], [16, 11], [13, 16], [15, 21]], [[29, 37], [32, 42], [30, 48]], [[20, 28], [22, 34], [20, 40], [23, 46]], [[7, 16], [6, 20]], [[37, 20], [35, 25]]];
    lines.forEach((pts, i) => {
      const n = Math.max(0, Math.min(pts.length, Math.round((cracks * 1.4 - i * 0.12) * pts.length)));
      for (let j = 0; j + 1 < n; j++) g.line(pts[j][0], pts[j][1] + by, pts[j + 1][0], pts[j + 1][1] + by, '1', 1, ['2', '3', '4', '5', 'm', 'M']);
    });
  }
  g.outline('k');

  // the nest and the bird, on top of the mane (drawn after the outline so it sits on it)
  if (!loud) {
    g.push();
    g.move(0, by - lift).pivot(20, 24, tilt);
    g.ell(24, 4.5, 3.8, 1.5, 'b');
    for (let i = 0; i < 4; i++) g.line(20.5 + i * 2, 3.5 + (i % 2), 22 + i * 2, 5.5 - (i % 2), 'B');
    g.ell(24, 3.8, 2.4, 0.7, 'Y', ['b', 'B']);
    const { x = 0, y = 0, look = -1, wing = 0, gone = 0 } = bird;
    if (!gone) {
      const bx = 24 + x;
      const byy = 2.2 + y;
      g.ell(bx, byy, 1.9, 1.4, 'y');
      g.ell(bx + look * 1.6, byy - 1.3, 1.1, 1.1, 'Y');
      g.dot(bx + look * 1.9, byy - 1.6, 'd');
      g.dot(bx + look * 2.9, byy - 1.2, 'B');
      g.line(bx - look * 1.6, byy, bx - look * 3, byy - 0.8, 'Y');
      if (wing > 0) {
        g.line(bx - 0.4, byy - 0.8, bx - 2.2, byy - 1.5 - wing * 2.2, 'Y');
        g.line(bx + 0.4, byy - 0.8, bx + 2.2, byy - 1.5 - wing * 2.2, 'y');
      }
    }
    g.pop();
    g.outline('k', 'bByYwd');
  }
  return g.rows();
}

// --- clips ---
const FLASH = { 1: '3', 2: '4', 3: '5', 4: '5', m: 'n', M: 'n' };

function anims(who, cross) {
  const loud = who === 'loud';
  const base = { who, eye: cross ? 'glare' : 'on', bristle: cross ? 1 : 0, tilt: cross ? 0.06 : 0 };
  const birdIdle = (t) => {
    // looks about, a little hop, settles
    const look = t < 0.3 ? -1 : t < 0.55 ? 1 : -1;
    const hop = t > 0.7 && t < 0.82 ? Math.sin(((t - 0.7) / 0.12) * Math.PI) * 2 : 0;
    return { look, y: -hop, x: t > 0.76 ? -1 : 0 };
  };
  const idle = loop(16, (t, i) => twin({
    ...base,
    breath: rise(t),
    jaw: loud ? (cross ? 0.5 + 0.25 * (i % 4 < 2 ? 1 : 0) : 0.35 + 0.12 * rise(t * 2 % 1)) : 0,
    rattle: rise(t),
    eye: !loud && i === 11 ? 'shut' : base.eye,
    bird: birdIdle(t),
  }), cross ? 10 : 7);

  // The windup. Loud: rears its head back, mouth wide, and throws the roar forward. Quiet: crouches, then
  // lifts itself off the ground to come down on you (the bird goes up first).
  const windup = loud
    ? {
      fps: 14,
      frames: [
        ...ease(5, (k) => twin({ ...base, tilt: lerp(base.tilt, -0.2, k), lift: k * 2, jaw: lerp(0.3, 0.8, k), breath: k }), out),
        ...held(twin({ ...base, tilt: -0.2, lift: 2, jaw: 0.85, breath: 1 }), 2),
        ...ease(4, (k) => twin({ ...base, tilt: lerp(-0.2, 0.12, k), lift: 2 - k * 2, jaw: 1, breath: 1 - k, bristle: 1 }), back),
        ...ease(4, (k) => twin({ ...base, tilt: lerp(0.12, base.tilt, k), jaw: lerp(1, 0.4, k), bristle: lerp(1, base.bristle, k) }), inOut),
      ],
    }
    : {
      fps: 12,
      frames: [
        ...ease(4, (k) => twin({ ...base, squat: k, bird: { wing: k, y: -k * 3 } }), inOut),
        ...ease(4, (k) => twin({ ...base, squat: 1 - k, rise: k * 6, bird: { wing: 1 - (k * 2 % 1), y: -3 - k * 4, x: k * 2 } }), out),
        ...held(twin({ ...base, rise: 6, eye: 'shut', bird: { wing: 1, y: -8, x: 2 } }), 2),
        ...ease(4, (k) => twin({ ...base, rise: 6 * (1 - k), bird: { wing: k < 0.5 ? 0 : 1, y: -8 + k * 8, x: 2 - k * 2 } }), inn),
        ...ease(2, (k) => twin({ ...base, squat: 0.6 * (1 - k), bird: {} })),
      ],
    };
  const hurt = {
    fps: 14,
    frames: [
      recolour(twin({ ...base, tilt: 0.08, eye: 'shut', bird: { wing: 1, y: -3 } }), FLASH),
      twin({ ...base, tilt: 0.1, rise: -1, eye: 'shut', jaw: loud ? 0.6 : 0, bird: { wing: 1, y: -6 } }),
      twin({ ...base, tilt: 0.04, eye: 'glare', jaw: loud ? 0.5 : 0, bird: { wing: 0, y: -5 } }),
      twin({ ...base, tilt: 0.02, bird: { wing: 1, y: -2 } }),
      twin({ ...base, bird: {} }),
    ],
  };
  return { idle, windup, hurt };
}

// Beaten: they don't break. They crack, go grey and still, and settle as plain statues. The loud one's last
// bubble, very small ("...Feet."). The bird flies off at the cracking and comes back to the quiet one's mane.
function deathClip(who) {
  const loud = who === 'loud';
  const f = (k, extra = {}) => {
    const rows = twin({ who, cracks: k, eye: k > 0.6 ? 'stone' : 'shut', jaw: loud ? lerp(0.4, 0.15, k) : 0, rise: -k, tilt: k * 0.05, ...extra });
    return k > 0.5 ? recolour(rows, GREY) : rows;
  };
  return {
    fps: 8,
    frames: [
      ...ease(4, (k) => f(k * 0.3, { bird: { wing: 1, y: -3 - k * 8, x: k * 6 } }), out),
      ...ease(6, (k) => f(0.3 + k * 0.7, { bird: { gone: k > 0.2, wing: 1, y: -12, x: 8 } }), inOut),
      ...held(f(1, { bird: { gone: 1 } }), 4),
      ...(loud ? held(f(1, { jaw: 0.3 }), 3) : ease(5, (k) => f(1, { bird: { wing: 1 - k, y: -8 * (1 - k), x: 6 * (1 - k) } }), inOut)),
      ...held(f(1, { bird: {} }), 4),
    ],
  };
}
// Spared. Loud: the mouth shuts for the first time in a hundred years, holds, opens again (it has to; it's
// carved that way), and the head comes up. Quiet: a slow bow, stone grinding, and the head up again.
function sparedClip(who) {
  if (who === 'loud') {
    return {
      fps: 8,
      frames: [
        ...ease(5, (k) => twin({ who, jaw: lerp(0.3, 0, k), eye: k > 0.6 ? 'shut' : 'on' }), inOut),
        ...held(twin({ who, jaw: 0, eye: 'shut' }), 6),
        ...ease(4, (k) => twin({ who, jaw: k * 0.25, eye: 'on', lift: k * 2, tilt: -k * 0.08 }), out),
        ...held(twin({ who, jaw: 0.25, lift: 2, tilt: -0.08 }), 4),
      ],
    };
  }
  return {
    fps: 8,
    frames: [
      ...ease(8, (k) => twin({ who, tilt: k * 0.3, squat: k * 0.5, eye: 'shut' }), inOut),
      ...held(twin({ who, tilt: 0.3, squat: 0.5, eye: 'shut' }), 4),
      ...ease(7, (k) => twin({ who, tilt: lerp(0.3, -0.06, k), squat: 0.5 * (1 - k), lift: k * 2, eye: k > 0.5 ? 'on' : 'shut' }), inOut),
      ...held(twin({ who, tilt: -0.06, lift: 2, bird: { look: 1 } }), 4),
    ],
  };
}
// Back on its plinth at a sliver (neither can fall alone): stone-still and greyed; only the bird moves.
const sitClip = (who) => loop(8, (t) => recolour(twin({ who, eye: 'stone', jaw: who === 'loud' ? 0.15 : 0, rise: -1, bird: { look: t < 0.5 ? -1 : 1 } }), GREY), 3);

function make(who, cross) {
  const a = anims(who, cross);
  return {
    chips: ['#7b7f8a', '#a3a7ae', '#cdcfcf', ...(who === 'quiet' ? ['#6a963c'] : [])],
    ...a,
    death: deathClip(who),
    spared: sparedClip(who),
    sit: sitClip(who),
  };
}

export const LOUD_ONE_SPRITE = twin({ who: 'loud' });
export const LOUD_ONE_ANIM = make('loud', false);
export const LOUD_ONE_CROSS_SPRITE = twin({ who: 'loud', eye: 'glare', bristle: 1 });
export const LOUD_ONE_CROSS_ANIM = make('loud', true);
export const QUIET_ONE_SPRITE = twin({ who: 'quiet' });
export const QUIET_ONE_ANIM = make('quiet', false);
export const QUIET_ONE_CROSS_SPRITE = twin({ who: 'quiet', eye: 'glare', bristle: 1 });
export const QUIET_ONE_CROSS_ANIM = make('quiet', true);
// (draft, 8 Dec 2026) The overworld's drawings (templeGateProps.js halves these and stands them on its own
// plinth): the same poses drawn bigger and without the battle plinth, so the statues by the gate keep their size.
function worldAnim(who) {
  VIEW = { s: 1.45, plinth: false };
  const a = anims(who, false);
  const out = { idle: a.idle, spared: sparedClip(who), sit: sitClip(who) };
  VIEW = { s: 1, plinth: true };
  return out;
}
export const LOUD_ONE_WORLD_ANIM = worldAnim('loud');
export const QUIET_ONE_WORLD_ANIM = worldAnim('quiet');
export const LOUD_ONE_DEATH_LAST = LOUD_ONE_ANIM.death.frames[LOUD_ONE_ANIM.death.frames.length - 1];
export const QUIET_ONE_DEATH_LAST = QUIET_ONE_ANIM.death.frames[QUIET_ONE_ANIM.death.frames.length - 1];
