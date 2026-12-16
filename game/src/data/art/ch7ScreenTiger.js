import { Canvas, hash, run, bez, settle } from './ch7BossKit.js';
import { loop, ease, held, inOut, out, inn, back, lerp, rise, swing, linear, TAU } from './animKit.js';
import { recolour, dissolve } from './pixKit.js';

// (draft, 28 Nov 2026; final look 11 Dec 2026) THE SCREEN TIGER: chapter 7's act-one boss, the painted hall
// (notes/docs/chapter-7-boss-designs.md, part 2). Battle sprite 96x62, facing left.
//
// A tiger painted in ink on the temple's old gold folding screen, stared at by pilgrims for a hundred years,
// which has stepped out of the paint. Vain, bored and theatrical; it wants to be looked at and can't stand
// being looked at. The funniest boss in the chapter, and it looks like it could eat you.
// THE LOOK (draft, 12 Dec 2026: redrawn as an Edo screen tiger; see the note above the palette. The forms below
// still hold; the black body, calligraphy stripes, gold rim and spine plates of 11 Dec are gone):
//   - LIVING INK: wet ink with an ochre wash, bold black brush stripes, fierce gold eyes, ink dripping
//     into puddles.
//   TWO FORMS (decided 11 Dec 2026). The INK FORM above (phase 1, THE POSE, and the overworld) and, in phase 2
//   (FOLDING), the PAPER FORM (`form: 'paper'`): pressed flat into a torn gold paper puppet, gold leaf laid in
//   squares and lifting off its spine like plates of armour, the screen's panel folds creasing through its body
//   (they flip as it moves), split pins at the joints, the painter's big red seal stamped on its shoulder. Phase 3
//   (OUT OF THE PAINT) rips itself out as ink again, raw, scraps of the paper still stuck to it (`scraps`).
//   Kept restrained, like an old ink painting or a woodblock print: small changes of brow and eye, no mugging.
//   - UNFINISHED: its tail and its near hind leg were never painted. They trail off from dry brush into the
//     painter's grey sketch lines, and the brush is still caught in the curl of its tail.
//   - Flat: side on it is a full tiger; turned to face you it thins to a line like a sheet of paper. In its panel
//     (`panel`) its back half is still flat paint on the gold screen, the front tearing out.
//   - Poses after every attack, held a beat too long: the prowl, the roar with one paw up, the look back over
//     the shoulder, and its favourite, lying down with its chin on its paws (SCREEN_TIGER_POSES).
// Looks: SCREEN_TIGER (out of the paint, posing) and SCREEN_TIGER_CROSS (OUT OF THE PAINT, phase 3: too cross
// to go back in; brows down, tail lashing, ink running off it, the gold coming off). SCREEN_TIGER_SKETCH is the
// first sketch under the paint (the ultimate's last image): smaller, rounder, slightly cross-eyed, in thin grey
// lines, blinking.
// Clips: idle, windup (the crouch before a pounce), hurt (the paper rattles, ink splashes), death (the ink runs
// off it and leaves the sketch, which curls up asleep with one eye a little open), spared (its best pose, held),
// `turn` (thinning to a line into its panel, and out), `intro` (stepping out of its panel). SCREEN_TIGER_PEEK_SPRITES:
// its eyes in a panel of the screen while it hides there.

// THE LOOK (draft, 11 Dec 2026, redrawn after an old screen painting): the tiger of an Edo folding screen. A
// compact, heavy body in one S-curve, a big round head (about a third of the body) seen three-quarters facing
// left (12 Dec 2026: a fierce almond near eye under a heavy brow, the far eye smaller behind the bridge, both
// looking the same way), a broad blunt muzzle with a dark nose pad and a cat's mouth, a pale cheek ruff, bold tapering brush
// stripes, thick legs on big round paws, and a long curling tail. Very few colours: the body, black ink, cream
// and gold eyes. The INK FORM is sumi ink with a little ochre wash; the PAPER FORM is the ochre tiger on gold
// leaf.
export const SCREEN_TIGER_PALETTE = {
  // ink: the outline, the stripes, dry brush grey
  k: '#0b0907', i: '#120d0a', j: '#4a4452',
  // the ink form's body (sumi with an ochre wash), the far side, the cream of the belly and cheeks and its shade
  o: '#a06c34', O: '#704a26', c: '#e8d8b2', C: '#b8a47e',
  // a soft ochre sheen (also the hurt flash)
  y: '#b8844a', W: '#b8844a',
  // teeth and whiskers, the nose pad, the inside of the mouth, the gold eyes and their glint
  e: '#f6eedb', n: '#4e221c', m: '#4e1a12', a: '#f2b632', A: '#fff3b4',
  // the paper form's ochre (lit, in a shaded panel, the dark under it, a lighter leaf square; deeper than the screen's
  // gold so it stands off it), a bright fleck, the painter's red seal, a pale paper edge
  g: '#c27a2c', l: '#a3621f', G: '#6e4418', L: '#d99a48', h: '#fff0a8', r: '#c22a1c', R: '#f2a090', p: '#f2dc9a',
  // the paper form's cream (lit, in a shaded panel) and the dark of a crease
  P: '#f0e4c2', Q: '#d6c6a0', f: '#5a4020',
  // its panel of the screen: gold frame, paper, flecks, painted bamboo and cloud; the flat paint of it still in there
  b: '#a8822a', B: '#dcc488', d: '#c4aa70', t: '#5a7a3a', T: '#3e5a28', x: '#c8d0c0', v: '#3a3442', V: '#b8a478',
  // the brush's handle and its binding
  u: '#7a5430', U: '#4a3018',
  // wet ink dripping, and the sketch (grey lines, a faint wash)
  w: '#1c1612', s: '#8a8680', S: '#bdb8ac', q: 'rgba(239, 232, 214, 0.16)',
};
export const SCREEN_TIGER_CROSS_PALETTE = SCREEN_TIGER_PALETTE;
export const SCREEN_TIGER_SKETCH_PALETTE = SCREEN_TIGER_PALETTE;
export const SCREEN_TIGER_POSES_PALETTE = SCREEN_TIGER_PALETTE;

const W = 96;
const H = 62;
const GROUND = 58;
const BODY = ['o', 'O', 'y'];

// A brush stroke: pressed thick where the brush lands, lifting to a point.
function brush(g, pts, w0, w1 = 0.6, col = 'i', only = BODY) {
  g.curve(pts, col, (q) => Math.max(w1, lerp(w0, w1, q)), 14, only);
}

// The head: big and round, seen three-quarters facing `face` (-1 left, 1 right), its skull's middle at (x, y).
// (12 Dec 2026, redrawn: one clear three-quarter view.) The near eye is a fierce almond under a heavy brow; the far
// eye smaller, half behind the bridge of the nose; both look the same way. A broad blunt muzzle with the dark nose
// pad at its front, the cat's mouth running back from under it. Cream only on the whisker pads, the chin and the
// cheek ruff (pointed tufts at the back of the jaw, a stripe through it); the tiger's pale spot over the eye.
//   brows  -1 cross (down at the middle) .. 1 surprised; eyes 'on' | 'half' | 'shut' | 'cross' | 'side'
//   mouth  0 shut .. 1 roaring
//   ear    0 up .. 1 the near ear flicked back and down (a twitch; -1 pricked forward)
function head(g, x, y, face, { brows = 0.6, eyes = 'on', mouth = 0, look = 0, ear = 0 } = {}) {
  const X = (u) => x + u * face; // u: forward, toward the nose
  g.push();
  g.squash(x, y + 2, 1.24, 1.24);
  // ears: round; the far one smaller and further forward, half behind the skull; pale inside
  g.ell(X(2.6), y - 6.4, 2, 2.1, 'O');
  g.ell(X(2.7), y - 6.2, 0.8, 0.9, 'c');
  g.ell(X(-4.4 - ear * 1), y - 7 + ear * 1.3, 3 - Math.max(0, ear) * 0.5, 3 - Math.abs(ear) * 0.3, 'o');
  g.ell(X(-4 - ear * 1), y - 6.4 + ear * 1.3, 1.4 - Math.max(0, ear) * 0.5, 1.5, 'c');
  // the cheek ruff: pale fur round the back of the jaw, in pointed tufts
  g.poly([[X(-1), y + 2.6], [X(-8.6), y + 0.8], [X(-8), y + 3], [X(-10.8), y + 4.4], [X(-8.4), y + 5.8], [X(-9.8), y + 8.2], [X(-6.4), y + 7.8], [X(-5.6), y + 10.4], [X(-3), y + 8.8], [X(-0.6), y + 10], [X(1.6), y + 7.6]], 'c');
  // the skull, round; the muzzle broad and blunt, standing out under the brow
  g.ell(x, y - 0.5, 8, 7.2, 'o');
  g.ell(X(6.8), y + 3.6, 4.4, 3.9, 'o');
  g.poly([[X(4.4), y - 1], [X(10.8), y + 0.2], [X(11.8), y + 1.6], [X(12.4), y + 4.4], [X(11.4), y + 6.6], [X(5.6), y + 7.4]], 'o');
  // pale whisker pads at the front of the muzzle and the chin under them (the bridge and the jaw stay ochre)
  g.ell(X(9.6), y + 4.7, 2.8, 1.7, 'c', ['o']);
  g.ell(X(7.6), y + 7.6, 2.2, 1.1, 'c');
  // a light sheen down the bridge of the nose
  g.curve([[X(4.6), y - 3.6], [X(6.4), y - 1], [X(9.6), y + 0.6]], 'y', 1.2, 8, ['o']);
  // brush marks: the forehead, round the side of the head, back through the cheek and the ruff
  brush(g, [[X(2.4), y - 7.6], [X(2.2), y - 6.2], [X(2.6), y - 4.8]], 1.4, 0.6);
  brush(g, [[X(-0.8), y - 7.6], [X(-0.2), y - 6.2]], 1.2, 0.6);
  brush(g, [[X(-7.9), y - 1.6], [X(-5.4), y - 0.2], [X(-3.2), y + 1]], 1.6, 0.6);
  brush(g, [[X(-8.3), y + 2], [X(-5.8), y + 3.4], [X(-3.6), y + 4.4]], 1.5, 0.6);
  brush(g, [[X(-9.8), y + 5.6], [X(-7), y + 6.2], [X(-4.8), y + 6]], 1.3, 0.6, 'i', ['c', 'o']);
  // eyes: [centre u, centre y, half width, half height]; the far one smaller and forward, by the bridge
  const look2 = (n) => (eyes === 'side' ? -1 : eyes === 'cross' ? (n === 0 ? 1 : -1) : 1);
  const EY = [[1.2, y - 1.8, 2.6, 2.1], [6.5, y - 1.6, 1.5, 1.5]];
  // the tiger's pale spot over each eye
  g.ell(X(0.4), y - 5.2, 1.4, 0.8, 'c', ['o']);
  g.ell(X(6.4), y - 4.4, 0.7, 0.5, 'c', ['o']);
  const drop = brows < 0.5 ? (0.5 - brows) * 0.9 : 0; // the heavy lid comes down at the inner end when it's cross
  EY.forEach(([u, cy, rx, ry], n) => {
    // the almond, tipped so the inner corner (toward the bridge) sits low and the outer corner high: fierce
    const fr = n === 0 ? 1 : -1; // which way the inner corner lies: forward for the near eye, back for the far
    const inner = [X(u + fr * rx), cy + 0.4];
    const outer = [X(u - fr * rx), cy - 0.6];
    const top = [X(u + fr * rx * 0.1), cy - ry - 0.4];
    if (eyes === 'shut') g.curve([inner, [X(u), cy + 0.4], outer], 'i', 1, 8);
    else {
      g.poly([inner, [X(u + fr * rx * 0.3), cy - ry], outer, [X(u - fr * rx * 0.1), cy + ry]], 'a');
      if (n === 0) g.curve([[inner[0], inner[1] + 0.8], [X(u - fr * rx * 0.1), cy + ry + 0.9], [outer[0], outer[1] + 1.4]], 'c', 1, 8, ['o']); // pale fur under it
      if (eyes === 'half') g.poly([[X(u + fr * (rx + 0.4)), cy + 0.3], [X(u), cy - ry - 0.8], [X(u - fr * (rx + 0.4)), cy - 0.6]], 'o', ['a']);
      // the pupil: both look the same way (toward the party), round as a tiger's
      const px = X(u + look2(n) * rx * 0.4) + look;
      g.dot(px, cy + 0.2, 'k', ['a']);
      if (n === 0) g.dot(px, cy - 0.7, 'k', ['a']);
    }
    // the heavy upper lid and brow in one stroke, past the outer corner; raised and arched when surprised
    const lift = Math.max(0, brows - 0.5) * 1.6;
    const lw = 1;
    g.curve([[inner[0] + fr * face * 0.4, inner[1] - 0.2 - drop * 0.4 + (drop ? 0 : -lift)], [top[0], top[1] + drop - lift], [X(u - fr * (rx + 0.3)), cy - ry * 0.6 - 0.4 - lift * 0.6]], 'k', lw, 8, ['o', 'O', 'c', 'y', 'a', 'i']);
  });
  // the bridge of the nose runs down in front of the far eye's inner corner
  g.line(X(4.5), y - 2.6, X(4.9), y - 0.6, 'o', 1, ['a', 'k', 'A']);
  // the nose pad at the front of the muzzle, under and ahead of the eyes; the mouth runs back from under it
  g.poly([[X(7.9), y + 0.4], [X(12), y + 0.2], [X(11.9), y + 2.2], [X(10.2), y + 3.3], [X(8.6), y + 2.1]], 'n');
  if (mouth > 0.1) {
    // the jaw drops; fangs top and bottom
    const dy = mouth * 5;
    g.poly([[X(4.4), y + 4.8], [X(11.6), y + 4], [X(11.2), y + 4.8 + dy * 0.9], [X(8), y + 5.4 + dy], [X(5), y + 5.4 + dy * 0.5]], 'm');
    g.ell(X(8.2), y + 7.2 + dy, 3.2, 1.4, 'c', ['.', 'o', 'm', 'c']);
    g.line(X(10.6), y + 4.2, X(10.2), y + 6.2, 'e', 1.2);
    g.line(X(6.6), y + 5, X(6.6), y + 6.4, 'e', 1.2);
    g.line(X(9.6), y + 5.4 + dy, X(9.6), y + 4.2 + dy, 'e');
    g.line(X(6.4), y + 5.4 + dy * 0.6, X(6.4), y + 4.4 + dy * 0.6, 'e');
    g.line(X(10.2), y + 3.3, X(10.2), y + 4.2, 'i');
  } else {
    // the cat's "Y": down from the nose, then back along each side of the muzzle
    g.line(X(10.2), y + 3.3, X(10.2), y + 4.8, 'i');
    g.curve([[X(10.2), y + 4.8], [X(8.6), y + 6.2], [X(5.4), y + 5.6]], 'i', 1, 10);
    g.line(X(10.2), y + 4.8, X(11.4), y + 5.4, 'i');
    if (brows < 0) { g.line(X(9.2), y + 5.6, X(9.2), y + 6.9, 'e'); g.line(X(6.4), y + 5.6, X(6.4), y + 6.6, 'e'); } // fangs when it's cross
  }
  g.pop();
}
// Whiskers, after the outline so they stay hairs.
function whiskers(g, x, y, face, wv = 0) {
  const X = (u) => x + u * face * 1.24;
  y += 0.48; // (the head is drawn 1.24x about y + 2)
  g.line(X(11.8), y + 4, X(15.6), y + 3 - wv, 'e', 1, ['.']);
  g.line(X(11.8), y + 5, X(15.4), y + 6 - wv * 0.6, 'e', 1, ['.']);
}

// Its panel of the gold screen, painted bamboo and a cloud (behind it, in screen space: it thins with the tiger).
function panelArt(g) {
  g.rect(62, 1, 34, 61, 'b');
  g.rect(64, 3, 30, 57, 'B');
  for (let y = 3; y < 60; y += 2) for (let x = 64; x < 94; x += 2) if (hash(x, y, 31) < 0.12) g.rect(x, y, 2, 2, 'd');
  g.line(89, 59, 88, 4, 't', 2.2);
  for (const yy of [14, 28, 44]) g.line(87, yy, 90, yy, 'T');
  g.curve([[89, 20], [81, 15], [77, 17]], 't', 1.5, 8);
  g.curve([[88, 36], [93, 31], [94, 33]], 't', 1.3, 8);
  g.ell(72, 8, 5, 1.8, 'x'); g.ell(77, 9, 3.5, 1.3, 'x');
}

// pose:
//   pose    'prowl' | 'roar' | 'lie' | 'crouch' | 'look'
//   t       0..1 time (tail, breath, drips)
//   k       0..1 how far into the pose from the prowl (for easing between)
//   brows, eyes, mouth (the head)
//   flat    1 side on .. 0 a line (turning to face you, like paper)
//   drip    0..1 how wet it is; flakes 0..1 gold leaf coming off; lash 0..1 the tail lashing
//   panel   0..1 its back half still flat paint in its panel of the screen (and how much of the panel shows)
//   sketch  draw the first sketch under the paint instead
// (draft, 12 Dec 2026) motion only, the look unchanged:
//   bt, tt  the breath's and the tail's own phase 0..1 (default t), so a long loop can breathe and swish faster
//   breathe how deep it breathes (default 0.6); flick -1..1 the tail tip curling in or flicking out
//   ear     the near ear twitching back (head); wv whiskers twitching
//   rump    the rump raised for a pounce; wig the haunches wiggling side to side
//   slash   0..1 a paw swipe's three ink strokes through the air in front of it
//   splash  0..1 ink (or, as paper, gold leaf) flying off it when it's hit; steam 0..1 cross, steaming off its back
//   fall    drops falling off the drips (as wet ink does when drip > 0.6)
function tiger(o = {}) {
  const { pose = 'prowl', t = 0, k = 1, brows = 0.6, eyes = 'on', mouth = 0, flat = 1, drip = 0.4, flakes = 0, lash = 0, sketch = 0, look = 0, ruffle = 0, panel = 0, form = 'ink', scraps = 0 } = o;
  const { bt = t, tt = t, breathe = 0.6, flick = 0, ear = 0, wv = 0, rump = 0, wig = 0, slash = 0, splash = 0, steam = 0, fall = 0 } = o;
  const paper = form === 'paper';
  // (the overworld draws the same tiger on its own canvas: `w`, `h`, moved by `dx`, `dy`)
  const CW = o.w ?? W; const CH = o.h ?? H; const OX = o.dx ?? 0; const OY = o.dy ?? 0; const GR = GROUND + OY;
  const sd = o.stride ?? 0; const claw = o.claws ?? false;
  const g = new Canvas(CW, CH);
  const sk = sketch ? 0.82 : 1; // the sketch is smaller and rounder
  const S = o.scale ?? 1;
  const frame = (c) => { c.push(); c.move(OX, OY); c.squash(48, GROUND, flat * sk * S, sk * S); };
  frame(g);
  const breath = rise(bt) * breathe;
  const P = {
    prowl: { tilt: 0, front: 0, low: 0, paw: 0, hx: 22, hy: 31 },
    roar: { tilt: 0.2, front: 0, low: 0, paw: 1, hx: 23, hy: 29 },
    lie: { tilt: 0, front: 0, low: 9, paw: 0, hx: 22, hy: 42 },
    crouch: { tilt: 0, front: 3, low: 3, paw: 0, hx: 21, hy: 36 },
    look: { tilt: 0, front: 0, low: 0, paw: 0, hx: 37, hy: 24 },
    // (the overworld's entrance) low on the beam about to spring; mid-pounce; landed with its head down
    stalk: { tilt: 0, front: 4, low: 7, paw: 0, hx: 19, hy: 41 },
    leap: { tilt: 0, front: 0, low: -2, paw: 0, hx: 20, hy: 30 },
    pin: { tilt: 0, front: 0, low: 0, paw: 0, hx: 17, hy: 42 },
  }[pose];
  const Q = { tilt: 0, front: 0, low: 0, paw: 0, hx: 22, hy: 31 };
  const v = (key) => lerp(Q[key], P[key], k);
  const low = v('low');
  const lying = pose === 'lie' && k > 0.5;
  const facing = pose === 'look' && k > 0.5 ? 1 : -1;
  // THE BODY'S LINE: one S. Shoulders up, a shallow dip, the haunch, the rump rounding off to the tail; a deep
  // chest, the belly lifting a little toward the hips. Lying down it spreads flat on the floor.
  const lieK = Math.min(1, low / 9);
  const G = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
  const topAt = (x) => 28 + low * 0.9 - (4.6 - lieK * 1) * G(x, 37, 6.5) - (3.2 - lieK * 0.2 + rump) * G(x, 69, 7) + (0.8 - lieK * 0.8) * G(x, 54, 6) - breath * G(x, 50, 14);
  const botAt = (x) => { const s = Math.max(0, Math.min(1, (x - 42) / 28)); return lerp(46 + low * 0.6 - 5 * s * s * (3 - 2 * s), GROUND - 2.2, lieK); };
  const BX0 = 30; const BX1 = 78;
  const slice = (f0, f1, xa = BX0, xb = BX1) => {
    const up = []; const dn = [];
    for (let x = xa; x <= xb; x += 1) {
      const d = Math.max(0, (BX0 + 6 - x) / 6, (x - (BX1 - 6)) / 6);
      const cap = Math.sqrt(Math.max(0, 1 - d * d));
      const mid = (topAt(x) + botAt(x)) / 2;
      const half = ((botAt(x) - topAt(x)) / 2) * cap;
      up.push([x, mid - half + f0 * half * 2]);
      dn.push([x, mid - half + f1 * half * 2]);
    }
    return [...up, ...dn.reverse()];
  };
  // The tail (behind): long and curling up, ringed with ink; the brush runs dry and it ends in the painter's
  // sketch lines, the brush still caught in its curl.
  const tl = swing(tt, 1) * (2 + lash * 5);
  const tl2 = swing(tt, 1, 1.2) * (2 + lash * 6);
  const tailPts = (lying
    ? [[78, 50], [90, 54], [94, 46 + tl * 0.4], [88, 40 + tl2 * 0.3]]
    : pose === 'stalk' ? [[78, 37 - rump], [89, 44 - rump], [95, 37 + tl], [91, 30 + tl2]]
      : pose === 'leap' ? [[78, 31], [89, 28], [96, 21 + tl], [97, 12 + tl2]]
        : [[78, 33 + low - rump], [90, 36 + tl * 0.3 - rump], [93 + wig * 0.5, 20 + tl - rump * 0.5], [85, 11 + tl2]]);
  // the tip curling in (-) or flicking out (+)
  if (flick) { tailPts[3] = [tailPts[3][0] + flick * 4, tailPts[3][1] + Math.abs(flick) * 1.6 - Math.max(0, flick) * 2]; tailPts[2] = [tailPts[2][0] + flick * 1.2, tailPts[2][1]]; }
  const tp = (q) => { const p = tailPts; const u = 1 - q; return [u * u * u * p[0][0] + 3 * u * u * q * p[1][0] + 3 * u * q * q * p[2][0] + q * q * q * p[3][0], u * u * u * p[0][1] + 3 * u * u * q * p[1][1] + 3 * u * q * q * p[2][1] + q * q * q * p[3][1]]; };
  for (let n = 0; n <= 36; n++) {
    const q = n / 36 * 0.62;
    const [x, y] = tp(q);
    const r = 2.3 - q * 1.5;
    if (q > 0.44 && hash(n, 3, 21) < (q - 0.44) * 3.5) continue; // dry brush: the ink giving out
    g.ell(x, y, r, r, 'o');
  }
  for (const q of [0.12, 0.24, 0.36, 0.48]) { const [x, y] = tp(q); const [x2, y2] = tp(q + 0.02); const nx = -(y2 - y); const ny = x2 - x; const L = Math.hypot(nx, ny) || 1; g.line(x - (nx / L) * 2.4, y - (ny / L) * 2.4, x + (nx / L) * 2.4, y + (ny / L) * 2.4, 'i', 1.3, ['o']); }

  g.push();
  g.pivot(70, GROUND, v('tilt'));
  const limb = (pts, w0, w1, col) => g.curve(pts, col, (q) => lerp(w0, w1, q), 14);
  // a big round paw, the toes marked with two short lines
  const paw = (px, py, rx, col, toes = true) => {
    g.ell(px, py, rx, 2.7, col);
    if (toes) for (const dx of [-1.6, 0.6]) g.line(px + dx * (rx / 4.6) - 1.2, py - 1, px + dx * (rx / 4.6) - 1.2, py + 1.6, 'i', 1, [col]);
  };
  // claws out: hooked, over the front of the paw
  const claws = (px, py) => { for (let i = 0; i < 3; i++) g.curve([[px - 3.6, py - 1.4 + i * 1.2], [px - 6, py - 1 + i * 1.3], [px - 6.4, py + 0.8 + i * 1.1]], 'e', 1, 6); };
  const legs = (near) => {
    const col = near ? 'o' : 'O';
    if (pose === 'leap' && k > 0.5) {
      // flying: the forelegs thrown out ahead, the hind legs stretched out behind
      if (near) {
        limb([[38, 40], [28, 47], [15, 50]], 9, 6.2, col); paw(12, 50.5, 4.8, col, false); claws(12, 50.5);
        g.ell(70, 38, 7.6, 8.4, col); limb([[71, 44], [77, 50], [85, 55]], 7.2, 5.2, col); paw(88, 56, 4.2, col, false);
      } else {
        limb([[45, 41], [36, 49], [25, 53]], 7.6, 5.6, col); paw(22, 53.5, 4.4, col, false); claws(22, 53.5);
        limb([[64, 43], [68, 50], [74, 55.5]], 6.6, 4.8, col); paw(77, 56.5, 4, col, false);
      }
      return;
    }
    if (lying) {
      if (near) {
        // the haunch folded round, the hind paw tucked forward under it; the forelegs out in front
        g.ell(67, GROUND - 8, 9, 7.4, col); paw(57, GROUND - 2.6, 4.6, col);
        brush(g, [[61, GROUND - 13], [66, GROUND - 14.6], [72, GROUND - 13]], 2, 0.6); brush(g, [[61.5, GROUND - 9], [66, GROUND - 10.4], [71, GROUND - 9]], 1.8, 0.6);
        limb([[37, GROUND - 9], [31, GROUND - 3.6], [20, GROUND - 3.2]], 8, 6, col); paw(17, GROUND - 2.8, 5, col);
      }
      else { limb([[41, GROUND - 9], [37, GROUND - 4], [28, GROUND - 4]], 7, 5.4, col); paw(26, GROUND - 3.4, 4.4, col); paw(57, GROUND - 2.6, 4.4, col); }
      return;
    }
    const fr = v('front');
    if (near && v('paw') > 0.5) {
      // lifted: the upper leg forward, the forearm folded up, the paw hanging open, claws out
      limb([[37, 38 + low], [29, 44], [24.5, 37]], 9, 6.4, col);
      g.ell(21.5, 35, 4.6, 3.4, col);
      for (const ty of [32.6, 35, 37.4]) g.curve([[18, ty], [15.6, ty + 0.4], [15, ty + 1.8]], 'e', 1, 6);
    } else if (near && pose === 'pin' && k > 0.5) {
      // planted far forward, on whatever's under it, claws in
      limb([[37, 39], [29, 47], [22, 54.4]], 9.4, 6.6, col);
      paw(19.5, GROUND - 2.7, 5.4, col); claws(19.5, GROUND - 2.4);
    } else if (near) {
      limb([[37, 38 + low], [35, 47 + low * 0.5], [31.5 - fr - sd, 54.4]], 9.4, 6.6, col);
      paw(29.4 - fr - sd, GROUND - 2.7, 5.2, col);
      if (claw) claws(29.4 - fr - sd, GROUND - 2.4);
    } else {
      // (reared up, the far forefoot still reaches the floor)
      const reach = Math.max(0, Math.sin(v('tilt')) * 27);
      limb([[45, 40 + low], [45, 48 + low * 0.5 + reach * 0.5], [42.5 - fr * 0.4 - reach * 0.3 + sd, 54.4 + reach]], 7.6, 5.8, col);
      paw(40.6 - fr * 0.4 - reach * 0.3 + sd, GROUND - 2.7 + reach, 4.6, col);
    }
    // HIND LEG: a big rounded thigh, the shank back to the hock, the foot down to a big paw
    if (near) {
      g.ell(70 + wig, 39 + low * 0.8 - rump * 0.8, 8.4, 9.2, col);
      limb([[66 + wig, 45 + low * 0.5 - rump * 0.5], [71 + sd * 0.5 + wig * 0.5, 50], [74.5 + sd, 52.6]], 7.6, 5.6, col);
      limb([[74.5 + sd, 52.6], [73.4 + sd, 55]], 5.6, 5.4, col);
      paw(71.4 + sd, GROUND - 2.7, 5, col);
    } else {
      limb([[62 + wig * 0.6, 42 + low - rump * 0.6], [64 - sd * 0.5, 49], [67.5 - sd, 52.6]], 7, 5.2, col);
      limb([[67.5 - sd, 52.6], [66.6 - sd, 55]], 5.2, 5, col);
      paw(64.8 - sd, GROUND - 2.7, 4.6, col);
    }
  };
  legs(false);
  // the body and its pale belly
  g.poly(slice(0, 1), 'o');
  // the neck: thick, off the shoulders to the back of the skull
  {
    const [nx, ny] = [v('hx') - 4 * facing, v('hy') + 2 - breath * 0.5];
    const [ax, ay] = [36, topAt(36) + 8];
    g.curve([[ax, ay], [(ax + nx) / 2, (ay + ny) / 2 + (facing < 0 ? 1.5 : -1)], [nx, ny]], 'o', (q) => lerp(15, 12, q), 12);
  }
  // stripes: bold brush strokes down from the spine, thick at the top, tapering to a point down the flank;
  // different lengths, some forked
  const STRIPES = [[33, 0.55, 0], [38.5, 0.7, 1], [44, 0.84, 0], [49, 0.62, 2], [54, 0.86, 0], [59, 0.7, 1], [64, 0.58, 0], [75.5, 0.62, 2]];
  STRIPES.forEach(([gx0, frac, fork], n) => {
    const gx = gx0 + ruffle * swing(t, 2, n);
    const y0 = topAt(gx) + 0.4;
    const len = (botAt(gx) - topAt(gx)) * frac;
    const bow = (gx - 52) / 14;
    const pts = [[gx, y0], [gx + 0.8 + bow, y0 + len * 0.5], [gx + bow * 1.8 - 0.4, y0 + len]];
    brush(g, pts, 2.8, 0.6);
    if (fork) {
      const s = fork === 1 ? -1 : 1;
      brush(g, [[gx + 0.6 + bow * 0.5, y0 + len * 0.3], [gx + s * 2.2 + bow, y0 + len * 0.55]], 1.4, 0.6);
    }
  });
  legs(true);
  // (paper form) the painter's seal, stamped crooked on its shoulder, clear of the face
  if (paper) {
    const sx = 43; const sy = topAt(43) + 7;
    g.push();
    g.pivot(sx, sy, -0.14);
    g.rect(sx - 2.5, sy - 2.5, 5, 5, 'r');
    g.line(sx - 1, sy - 1.1, sx + 1, sy - 1.1, 'R');
    g.line(sx, sy - 1.1, sx, sy + 1.2, 'R');
    g.pop();
  }
  if (!lying) {
    // round the thigh and the foreleg the strokes run across
    const ry = rump * 0.8;
    brush(g, [[63.5 + wig, 34 + low - ry], [68 + wig, 33.5 + low - ry], [72.5 + wig, 36 + low - ry]], 2, 0.6);
    brush(g, [[63 + wig, 39 + low * 0.8 - ry], [67.5 + wig, 39 + low * 0.8 - ry], [71 + wig, 42 + low * 0.8 - ry]], 1.8, 0.6);
    brush(g, [[64 + wig, 44 + low * 0.6 - ry], [67 + wig, 45 + low * 0.6 - ry]], 1.4, 0.6);
    if (v('paw') <= 0.5) {
      brush(g, [[39.6, 44 + low * 0.6], [36.5, 44.6 + low * 0.6]], 1.6, 0.6);
      brush(g, [[38.6, 48 + low * 0.4], [35.6, 48.6 + low * 0.4]], 1.4, 0.6);
    }
  } else {
    brush(g, [[34, GROUND - 6], [32, GROUND - 3]], 1.6, 0.6);
    brush(g, [[28, GROUND - 6], [27, GROUND - 3.4]], 1.4, 0.6);
  }
  // (cross) torn scraps of the paper form still stuck to the ink
  if (scraps) for (const [cx, cy, n] of [[42, 40 + low, 0], [57, 36 + low, 1], [70, 40 + low, 2]]) {
    const r = (q) => (hash(n, q, 51) - 0.5) * 2;
    g.poly([[cx - 3.4 + r(1), cy - 1.6 + r(2)], [cx + 1, cy - 3.4 + r(3)], [cx + 4 + r(4), cy - 1], [cx + 2.6, cy + 2.6 + r(5)], [cx - 2.6, cy + 1.8 + r(6)]], 'p');
    g.line(cx - 1.6, cy - 0.6, cx + 1.8, cy + 0.8, 'i');
  }
  // gold leaf coming off it in flakes, drifting up
  if (flakes) for (let n = 0; n < 6; n++) {
    const gx = 34 + n * 8 + hash(n, 1, 4) * 3;
    const off = (t * 2 + hash(n, 4, 4)) % 1;
    const [fx, fy] = [gx + off * 8, topAt(gx) - 2 - off * 14];
    g.poly([[fx - 1.4, fy + 0.6], [fx + 1, fy - 1], [fx + 1.8, fy + 0.4], [fx, fy + 1.4]], 'g');
    g.dot(fx, fy, 'h');
  }
  g.pop();

  // the head
  g.push();
  g.pivot(70, GROUND, pose === 'look' ? 0 : v('tilt'));
  head(g, v('hx'), v('hy') - breath * 0.5, facing, { brows, eyes, mouth, look, ear });
  g.pop();
  g.pop();

  if (sketch) {
    // the first sketch: no paint left, only thin grey lines and a faint wash
    g.outline('S');
    const rows = g.rows().map((row) => row.replace(/[^.sSk]/g, 'q'));
    const s2 = new Canvas(CW, CH);
    s2.stamp(rows, 0, 0);
    const face = new Canvas(CW, CH);
    face.push(); face.move(OX, OY); face.squash(48, GROUND, flat * sk, sk);
    head(face, v('hx'), v('hy'), -1, { brows, eyes: eyes === 'on' ? 'cross' : eyes, mouth });
    face.pop();
    face.g.forEach((row, y) => row.forEach((c, x) => { if ('ikanaA'.includes(c)) s2.g[y][x] = 's'; }));
    return s2.rows();
  }
  g.outline('k');
  // whiskers, then the tail's sketch-line end and the brush caught in its curl
  frame(g);
  g.push();
  g.pivot(70, GROUND, pose === 'look' ? 0 : v('tilt'));
  whiskers(g, v('hx'), v('hy') - breath * 0.5, facing, wv);
  g.pop();
  {
    const step = 0.02;
    for (let q = 0.56; q <= 1; q += step) {
      const [x0, y0] = tp(q);
      const [x1, y1] = tp(q + step);
      const nx = -(y1 - y0); const ny = x1 - x0; const L = Math.hypot(nx, ny) || 1;
      const r = 1.5 - (q - 0.56) * 1.4;
      g.dot(x0 + (nx / L) * r, y0 + (ny / L) * r, 's', ['.']);
      if (q < 0.92) g.dot(x0 - (nx / L) * r, y0 - (ny / L) * r, 's', ['.']);
    }
    const [bx, by] = tp(1);
    g.line(bx - 1, by + 2.5, bx + 0.5, by - 0.5, 'k', 2.2);
    g.line(bx + 0.5, by - 0.5, bx + 1.5, by - 2, 'p', 2);
    g.line(bx + 1.5, by - 2, bx + 7, by - 9, 'u', 1.8);
    g.line(bx + 2.5, by - 2.5, bx + 7.5, by - 9, 'U', 1);
    g.dot(bx - 1.5, by + 3.5, 'w');
  }
  g.pop();
  // wet ink: drips hanging under it and running, into puddles on the floor (the ink form only)
  if (!paper) for (let n = 0; n < 8; n++) {
    const dx = 30 + n * 6 + hash(n, 5, 2) * 4;
    let top = -1;
    for (let y = CH - 1; y > 20 + OY; y--) if (g.get(dx + OX, y) === 'k') { top = y; break; }
    if (top < 0 || top >= GR - 3) continue;
    const len = Math.round(drip * (1 + hash(n, 6, 2) * 2.4) * (0.6 + 0.4 * swing(t, 1, n)));
    for (let y = 1; y <= len; y++) g.put(dx + OX, top + y, y === len ? 'w' : 'k', ['.']);
    if (drip > 0.6 || fall) { const fy = top + len + 2 + Math.floor((t * 8 + n * 1.7) % 4); if (fy < GR) g.put(dx + OX, fy, 'w', ['.']); }
  }
  // (draft, 12 Dec 2026) the motion layer: drawn over it, in the frame's own pixels
  const sx = (x) => Math.round(48 + (x - 48) * flat * sk * S + OX);
  // a swipe: three hooked ink strokes torn through the air in front of the paw, thick where they land
  if (slash > 0 && !sketch) {
    // drawn on (0 .. 0.5), then the tail of each stroke lifts off and it thins away (0.5 .. 1)
    const head0 = Math.min(1, slash * 2);
    const tail0 = Math.max(0, (slash - 0.5) * 2);
    for (let i = 0; i < 3; i++) {
      const full = bez([[sx(36 - i * 2), 3 + i * 5], [sx(16 - i * 3), 6 + i * 6], [sx(5 - i), 22 + i * 5]].map(([x, y]) => [x, y + OY]), 24);
      const a0 = Math.floor(tail0 * 24); const a1 = Math.max(a0 + 1, Math.round(head0 * 24));
      const part = full.slice(a0, a1 + 1);
      if (part.length < 2) continue;
      for (let j = 0; j + 1 < part.length; j++) {
        const q = (a0 + j) / 24; // pressed thick in the middle of the stroke, a point at each end
        const w = (0.8 + 2 * Math.sin(Math.PI * q)) * (1 - tail0 * 0.5);
        g.line(part[j][0], part[j][1], part[j + 1][0], part[j + 1][1], q > 0.85 || tail0 > 0.6 ? 'j' : 'k', w, ['.']);
      }
      // a fleck of wet ink thrown off the end
      if (slash > 0.4 && slash < 0.9) g.put(full[24][0] - 2 - i, full[24][1] + 2, 'w', ['.']);
    }
  }
  // hit: blots of ink (or flakes of leaf) flung off it, arcing out and falling
  if (splash > 0 && !sketch) {
    for (let n = 0; n < 12; n++) {
      // off the top of its back and its head, up and out, then falling
      const bxo = 26 + hash(n, 3, 92) * 50;
      const vx = (hash(n, 1, 92) - 0.35) * 22;
      const vy = -(10 + hash(n, 2, 92) * 12);
      const x = sx(bxo) + vx * splash;
      const y = topAt(Math.min(76, Math.max(32, bxo))) + OY - 1 + vy * splash + 30 * splash * splash;
      if (y >= GR - 1 || y < 0 || (splash > 0.85 && hash(n, 4, 92) < 0.5)) continue;
      const c = paper ? (n % 3 ? 'g' : 'h') : n % 3 ? 'k' : 'w';
      // a blot (2x2, the big ones with a tail back toward where it came from)
      g.put(x, y, c, ['.']); g.put(x + 1, y, c, ['.']); g.put(x, y + 1, paper ? 'G' : 'w', ['.']); g.put(x + 1, y + 1, paper ? 'G' : 'w', ['.']);
      if (n % 2) g.put(x - Math.sign(vx), y + 2, paper ? 'L' : 'k', ['.']);
    }
  }
  // cross: ink steaming off its back in curls
  if (steam > 0 && !sketch) {
    for (let n = 0; n < 5; n++) {
      const ph = (t * 2 + hash(n, 1, 93)) % 1;
      if (ph > steam) continue;
      const bx = 36 + n * 8 + hash(n, 2, 93) * 4;
      for (let j = 0; j < 3; j++) {
        const q = ph + j * 0.06;
        const x = sx(bx + Math.sin((q + n) * 9) * 1.6); const y = topAt(bx) + OY - 2 - q * 14;
        if (hash(n, j, 94) < q * 0.9) continue;
        g.put(x, y, q < 0.35 ? 'S' : 's', ['.']);
      }
    }
  }
  if (!lying && !paper && pose !== 'leap') {
    const fw = flat * (0.6 + drip * 0.5);
    for (const [px, rx] of [[33, 8], [68, 8]]) {
      const cx = 48 + (px - 48) * flat + OX;
      for (let x = Math.round(cx - rx * fw); x <= Math.round(cx + rx * fw); x++) { g.put(x, GR + 1, 'w', ['.']); if (Math.abs(x - cx) < rx * fw * 0.6) g.put(x, GR + 2, 'w', ['.']); }
    }
  }
  // its panel: inside it the back half is still flat paint on the paper; the front has torn out of it
  if (panel > 0) {
    const pc = new Canvas(W, H);
    frame(pc); panelArt(pc); pc.pop();
    const flatOf = { k: 'v', i: 'v', o: 'V', O: 'V', y: 'V', W: 'V', w: 'v', j: 'v', c: 'd', C: 'd', e: 'd', p: null, s: 'v', S: 'v' }; // (a faded painted tiger: paint, its stripes in ink)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const pv = pc.g[y][x];
      if (pv === '.' || hash(x, y, 41) > panel) continue;
      const tv = g.g[y][x];
      if (tv === '.') g.g[y][x] = pv;
      else if (pv !== 'b' && tv in flatOf) g.g[y][x] = flatOf[tv] ?? pv;
    }
    const ex = Math.round(48 + (62 - 48) * flat * sk);
    for (let y = 18; y < 58; y++) {
      if (hash(0, y, 43) > panel) continue;
      const flapN = Math.round(hash(0, y >> 1, 8) * 3);
      for (let kk = 1; kk <= flapN; kk++) if (g.g[y][ex - kk] === '.' || kk < 2) g.put(ex - kk, y, kk === flapN ? 'V' : 'B');
    }
  }
  // THE PAPER FORM (phase 2, FOLDING): pressed flat into a gold paper puppet: the ochre tiger on gold leaf, laid
  // in squares; the screen's panel folds crease right through it, every other panel turned from the light (which
  // panels flips with `fold`, so it creases as it moves); split pins at the joints.
  if (paper) {
    const fold = o.fold ?? 0;
    // (the eyes go pale so they read on the ochre; the face is kept clear of the creases and the shade)
    const lit = { o: 'g', O: 'l', y: 'L', W: 'L', c: 'P', C: 'Q', j: 'G', w: '.', a: 'h' };
    const dim = { o: 'l', O: 'G', y: 'g', W: 'g', c: 'Q', C: 'Q', j: 'G', w: '.', a: 'h' };
    const x0 = 48 - 48 * flat;
    const pw = 16 * flat;
    const ta = pose === 'look' ? 0 : v('tilt');
    const [hdx, hdy] = [v('hx') - 70, v('hy') + 2 - GROUND];
    const hcx = OX + 48 + (70 + hdx * Math.cos(ta) - hdy * Math.sin(ta) - 48) * flat * sk * S;
    const hcy = OY + GROUND + (hdx * Math.sin(ta) + hdy * Math.cos(ta)) * sk * S;
    const face = (x, y) => ((x - hcx) / Math.max(1, 13 * flat * S)) ** 2 + ((y - hcy) / (12 * S)) ** 2 < 1;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const val = g.g[y][x];
      const m = !face(x, y) && (Math.floor((x - x0) / pw) + fold) % 2 ? dim : lit;
      if (!(val in m)) continue;
      let c = m[val];
      if (c === 'g' && !face(x, y) && ((x >> 2) + (y >> 2) * 3) % 7 === 0) c = 'L';
      g.g[y][x] = c;
    }
    const body = 'gLlGPQ';
    for (let y = 0; y < CH; y++) for (let n = 1; n < 6; n++) {
      const cx = Math.round(x0 + n * pw);
      if (body.includes(g.get(cx, y)) && !face(cx, y)) g.g[y][cx] = 'f';
    }
    for (const [px, py] of [[37, 39], [70, 37], [45, 41]]) {
      const X = Math.round(48 + (px - 48) * flat);
      const Y = py + Math.round(lerp(0, ({ lie: 9, crouch: 3 })[pose] ?? 0, k));
      if (!body.includes(g.get(X, Y))) continue;
      g.put(X, Y, 'h'); g.put(X + 1, Y, 'L'); g.put(X, Y + 1, 'G'); g.put(X + 1, Y + 1, 'f');
    }
  }
  return g.rows();
}

// The same tiger for the overworld (src/data/art/screenHallProps.js): the ink form on a canvas of its own size,
// moved by (dx, dy). Returns its rows (in SCREEN_TIGER_PALETTE letters).
export function screenTigerPicture(o) { return tiger(o); }

// (draft, 11 Dec 2026) The overworld's tiger lying along the top of the tie beam on its back (64 x 72; the beam's
// top is row 14): belly up, the hind legs loose in the air, one forepaw on its chest and one hanging over the
// beam's face, the head tipped back the wrong way up, eyes half shut; the tail hangs off the end and runs out into
// sketch lines, the brush still caught in it. Drawn smaller than the standing tiger, as it always was.
  // (its paws in the air reach the top row)
export function screenTigerOnBeam(sw = 0) {
  const g = new Canvas(64, 72);
  const B = 40; // the beam's top, in the drawing's own units
  g.push(); g.move(1, 14 - B * 0.6); g.size(0.6);
  const limb = (pts, w0, w1, col) => g.curve(pts, col, (q) => lerp(w0, w1, q), 12);
  // the tail first, behind: off the right end and hanging
  const tpts = [[78, B - 6], [88, B - 3], [90 + sw, B + 8], [88 + sw * 2, B + 20]];
  const tp = (q) => bez(tpts, 40)[Math.round(q * 40)];
  for (let n = 0; n <= 24; n++) { const [x, y] = tp(n / 40); g.ell(x, y, 2.6 - n * 0.04, 2.6 - n * 0.04, 'o'); }
  for (const q of [0.12, 0.3, 0.48]) { const [x, y] = tp(q); g.line(x - 2.6, y, x + 2.6, y, 'i', 1.6, ['o']); }
  // the far legs
  limb([[62, B - 13], [61, B - 19]], 5.6, 4.6, 'O'); g.ell(61, B - 20.6, 4, 2.4, 'O');
  limb([[30, B - 4], [30, B + 6], [31, B + 13]], 6.4, 5, 'O'); g.ell(31.5, B + 15, 4.4, 2.6, 'O');
  // the body, the pale belly up, stripes from the back up the flank
  g.ell(51, B - 8, 26, 8.4, 'o');
  g.ellPart(51, B - 8, 26, 8.4, 0, -1, 2.4, 'c');
  [[34, 6, 0], [40, 7.5, 1], [46, 6, 0], [52, 8, 1], [58, 6, 0], [64, 7, 0], [70, 5, 1]].forEach(([sx, len, fork]) => {
    brush(g, [[sx, B + 0.4], [sx + 0.8, B - len * 0.5], [sx + 1.6, B - len]], 2.6, 0.6, 'i', ['o']);
    if (fork) brush(g, [[sx + 0.6, B - len * 0.4], [sx + 3, B - len * 0.7]], 1.4, 0.6, 'i', ['o']);
  });
  // the near hind leg up, lazy; a forepaw up on its chest
  g.ell(67, B - 9, 7, 7, 'o');
  limb([[68, B - 13], [73, B - 17], [76, B - 19.5]], 6.6, 5, 'o'); g.ell(77, B - 21, 4.6, 2.4, 'o');
  brush(g, [[63, B - 12], [67, B - 14], [71, B - 12]], 2, 0.6);
  limb([[36, B - 11], [40, B - 18], [44, B - 20]], 7, 5.4, 'o'); g.ell(46.5, B - 20.4, 4.6, 2.6, 'o');
  // the head, tipped back over the end, the wrong way up
  g.ell(24, B - 6, 8, 7, 'o');
  g.push(); g.squash(15, B - 4, 1, -1);
  head(g, 15, B - 4, -1, { eyes: 'half', brows: 0.3 });
  g.pop();
  g.pop();
  g.outline('k');
  // the tail's sketch-line end and the brush
  g.push(); g.move(1, 14 - B * 0.6); g.size(0.6);
  for (let n = 25; n <= 40; n++) { const [x, y] = tp(n / 40); g.dot(x - 2, y, 's', ['.']); g.dot(x + 2, y, 's', ['.']); }
  const [bx, by] = tp(1);
  g.line(bx, by, bx + 1, by + 4, 'k', 3); g.line(bx + 1, by + 4, bx + 2, by + 6, 'p', 2.6); g.line(bx + 2, by + 6, bx + 10, by + 18, 'u', 2.4);
  g.pop();
  // wet ink: a drip off the hanging paw
  g.put(20, 26, 'k', ['.']); g.put(20, 27 + (sw > 0 ? 1 : 0), 'w', ['.']);
  return g.rows();
}

// --- the clips ---
const POSES = ['prowl', 'roar', 'look', 'lie'];

function clips(mode) {
  const cross = mode === 'cross';
  const paper = mode === 'paper';
  const base = cross ? { brows: -1, drip: 1, scraps: 1, lash: 1, ruffle: 0.6 } : paper ? { form: 'paper', brows: 0.3, drip: 0 } : { brows: 0.5, drip: 0.6 };
  // (draft, 12 Dec 2026: more life) Idle: out of the paint, it can't help posing. It prowls (weight rolling from
  // paw to paw), then holds the roar, the look back over its shoulder and lying down, each a beat too long, easing
  // in and out of them. Under it all it breathes (three breaths a pose), the tail swishes and its tip flicks, an ear
  // twitches, it blinks; the ink form drips, the paper form rustles and sheds gold flecks.
  const seq = [];
  let idle;
  if (cross) {
    // Too cross to pose: crouched, lashing, snarling, steaming, the ink running off it.
    const n = 32;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      seq.push(tiger({ ...base, t, bt: (t * 4) % 1, tt: (t * 3) % 1, breathe: 1.1, pose: 'crouch', k: 0.4 + 0.3 * rise((t * 2) % 1), mouth: [0, 0, 0.3, 0.6, 0.6, 0.3][i % 16] ?? 0, ear: i % 16 < 6 ? 0.8 : 0.3, flick: swing(t, 4), steam: 1, fall: 1, flakes: 0.6, wig: swing(t, 2) * 0.8 }));
    }
    idle = { fps: 12, frames: seq };
  } else {
    // 16 frames a pose: 4 to ease in, 9 held (breathing), 3 out
    const PER = 16;
    const n = POSES.length * PER;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const which = Math.floor(i / PER);
      const f = i % PER;
      const pose = POSES[which];
      const kk = pose === 'prowl' ? 1 : f < 4 ? inOut((f + 1) / 4) : f >= 13 ? inOut((16 - f) / 4) : 1;
      // a blink now and then; half-lidded lying down; looking back over its shoulder
      const blink = (f === 9 && which !== 3) ? 'half' : (f === 10 && which !== 3) ? 'shut' : null;
      const eyes = pose === 'lie' && f > 5 ? (f === 11 ? 'shut' : 'half') : blink ?? (pose === 'look' && kk > 0.5 ? 'side' : 'on');
      const ear = f === 6 || f === 7 ? [0.9, 0.4][f - 6] : 0; // a twitch
      const roaring = pose === 'roar' && f > 2 && f < 12 ? lerp(0.6, 0.95, rise((f - 3) / 9)) : 0;
      seq.push(tiger({
        ...base, t, bt: (t * 12) % 1, tt: (t * 6) % 1, breathe: 1.1, fold: Math.floor(i / 4) % 2, pose, k: kk, eyes, ear,
        flick: swing(t, 9) * 0.8, wv: i % 8 === 3 ? 1 : 0, stride: pose === 'prowl' ? swing(t, 4) * 1.4 : 0,
        mouth: roaring, ruffle: pose === 'roar' ? 0.4 : 0, brows: pose === 'lie' ? 0.2 : pose === 'roar' && roaring ? -0.3 : base.brows,
        flakes: paper ? 0.5 : 0, flat: paper && i % 6 === 2 ? 0.97 : 1, fall: paper ? 0 : 1,
      }));
    }
    idle = { fps: 10, frames: seq };
  }
  // The windup (draft, 12 Dec 2026, a real cat's pounce): it drops into a crouch, rump up, tail lashing, brows down;
  // the haunches wiggle side to side, a beat of stillness, then it springs (rears into the roar), and settles.
  const W2 = { ...base, lash: 1, brows: -1 };
  const windup = {
    fps: 16,
    frames: [
      ...ease(5, (k) => tiger({ ...base, pose: 'crouch', k, t: k * 0.2, rump: k * 2.4, ear: k * 0.7, brows: lerp(base.brows, -1, k), lash: 1, flick: -k }), out),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => tiger({ ...W2, pose: 'crouch', k: 1, t: 0.2 + i * 0.07, rump: 2.4 + (i % 2) * 0.6, wig: swing(i / 7, 2) * 1.6, ear: 0.7, fold: i % 2, flick: -1 + (i % 2) * 0.6 })),
      ...held(tiger({ ...W2, pose: 'crouch', k: 1, t: 0.7, rump: 3, ear: 0.7, flick: 0.4, stride: -1 }), 2),
      ...ease(3, (k) => tiger({ ...W2, pose: 'roar', k: k * 0.6, t: 0.75 + k * 0.2, mouth: k, rump: 3 * (1 - k), ear: 0.7 * (1 - k), flick: 1 }), out),
      ...ease(4, (k) => tiger({ ...base, pose: 'roar', k: 0.6 * (1 - k), t: 0.95 + k * 0.05, mouth: 1 - k, brows: lerp(-1, base.brows, k), flick: 1 - k }), inOut),
    ],
  };
  // Hurt (draft, 12 Dec 2026): struck, it flutters thin like the paper it is and back, eyes screwed shut, ink (or gold
  // leaf) flung off it; then it shakes itself back to full, ear flicked, brows down, and glares.
  const flash = paper ? { g: 'L', l: 'g', G: 'l' } : { o: 'y', O: 'o' };
  const hurtFrames = [
    recolour(tiger({ ...base, flat: 0.7, brows: 0.3, eyes: 'shut', drip: 1, fold: 1, ear: 1, splash: 0.15 }), flash),
    tiger({ ...base, flat: 0.45, brows: 0.3, eyes: 'shut', drip: 1, ear: 1, splash: 0.35, flick: 1 }),
    tiger({ ...base, flat: 0.82, brows: -0.6, mouth: 0.6, drip: 1, fold: 1, ear: 1, splash: 0.55, flick: 1 }),
    tiger({ ...base, flat: 0.6, brows: -0.6, mouth: 0.6, drip: 1, ear: 0.8, splash: 0.75, flick: 0.6 }),
    tiger({ ...base, flat: 0.92, brows: -0.6, mouth: 0.4, drip: 0.9, fold: 1, ear: 0.8, splash: 0.9, flick: 0.2 }),
    ...ease(5, (k) => tiger({ ...base, flat: 1 - 0.12 * settle(k, 2, 2.5) ** 2, brows: lerp(-0.8, base.brows, k), mouth: 0, drip: lerp(0.9, base.drip, k), fold: Math.floor(k * 4) % 2, ear: 0.8 * (1 - k), splash: k < 0.5 ? 1 : 0, flick: -0.6 * (1 - k), t: k * 0.2 }), linear),
  ];
  const hurt = { fps: 16, frames: hurtFrames };
  // (draft, 12 Dec 2026) Clips for its attacks to play (tigerStage.js playTigerClip):
  //   swipe:     the paw up, claws out, then raked down through the air in front of it, three strokes of ink
  //   roar:      rears, the jaw drops, the stripes shake, the ears flat; then closes it with a snap
  //   pounceOut: low on its belly, wiggles, leaps out, lands pinning the floor, looks up
  const swipe = {
    fps: 16,
    frames: [
      ...ease(4, (k) => tiger({ ...base, pose: 'roar', k, t: k * 0.2, brows: lerp(base.brows, -1, k), mouth: k * 0.4, ear: k * 0.8, lash: 1 }), out),
      ...held(tiger({ ...base, pose: 'roar', k: 1, t: 0.25, brows: -1, mouth: 0.5, ear: 0.8, lash: 1, flick: 0.5 }), 2),
      ...[0.2, 0.45, 0.6, 0.75, 0.9].map((sl, i) => tiger({ ...base, pose: 'pin', k: 1, t: 0.3 + i * 0.05, claws: true, brows: -1, mouth: i < 2 ? 0.6 : 0.2, ear: 0.6, slash: sl, flick: 1, drip: Math.max(base.drip, 0.8) })),
      ...ease(4, (k) => tiger({ ...base, pose: 'pin', k: 1 - k, t: 0.6 + k * 0.2, brows: lerp(-1, base.brows, k), ear: 0.6 * (1 - k), flick: 1 - k })),
    ],
  };
  const roar = {
    fps: 14,
    frames: [
      ...ease(4, (k) => tiger({ ...base, pose: 'roar', k: k * 0.8, t: k * 0.2, mouth: k, brows: lerp(base.brows, -1, k), ear: k })),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => tiger({ ...base, pose: 'roar', k: 0.8 + (i % 2) * 0.08, t: 0.2 + i * 0.05, mouth: 1, brows: -1, ear: 1, ruffle: 1.2, lash: 1, wv: i % 2, flat: 1 - (i % 2) * 0.02, flick: swing(i / 8, 2) })),
      tiger({ ...base, pose: 'roar', k: 0.5, t: 0.65, mouth: 0, brows: -0.4, ear: 0.4 }),
      ...ease(3, (k) => tiger({ ...base, pose: 'roar', k: 0.5 * (1 - k), t: 0.7 + k * 0.2, brows: lerp(-0.4, base.brows, k) })),
    ],
  };
  const pounceOut = {
    fps: 16,
    frames: [
      ...ease(4, (k) => tiger({ ...base, pose: 'stalk', k, t: k * 0.15, brows: lerp(base.brows, -1, k), ear: k * 0.6, lash: 1 }), out),
      ...[0, 1, 2, 3].map((i) => tiger({ ...base, pose: 'stalk', k: 1, t: 0.15 + i * 0.05, rump: 1 + (i % 2), wig: (i % 2 ? 1 : -1) * 1.2, brows: -1, ear: 0.6, lash: 1 })),
      ...ease(3, (k) => tiger({ ...base, pose: 'leap', k: 0.5 + k * 0.5, t: 0.35 + k * 0.1, brows: -1, mouth: k * 0.8, lash: 1 }), out),
      ...held(tiger({ ...base, pose: 'leap', k: 1, t: 0.45, brows: -1, mouth: 0.8, lash: 1 }), 2),
      tiger({ ...base, pose: 'pin', k: 1, t: 0.5, brows: -1, mouth: 0.4, claws: true, flat: 1.04, splash: 0.3, drip: 1 }),
      ...held(tiger({ ...base, pose: 'pin', k: 1, t: 0.55, brows: -0.6, claws: true, drip: 1, flick: 0.6 }), 3),
      ...ease(4, (k) => tiger({ ...base, pose: 'pin', k: 1 - k, t: 0.6 + k * 0.2, brows: lerp(-0.6, base.brows, k), ear: k > 0.5 && k < 0.9 ? 0.8 : 0 })),
    ],
  };
  return { idle, windup, hurt, swipe, roar, pounceOut };
}

// Turning to face you, it thins to a line like a sheet of paper, going back into its panel (the back half
// sinks into the paint first), and out again (the back half tears out of the paint last).
const TURN = {
  fps: 14,
  frames: [
    ...ease(9, (k) => tiger({ flat: 1 - k * 0.94, t: k * 0.3, panel: Math.min(1, k * 2.5), eyes: k > 0.3 && k < 0.6 ? 'side' : 'on', ear: k * 0.6 }), inn),
    ...ease(9, (k) => tiger({ flat: 0.06 + k * 0.94, t: 0.3 + k * 0.3, panel: k < 0.8 ? 1 : (1 - k) * 5, flick: k > 0.7 ? 1 - k : 0, drip: 0.4 + k * 0.4 }), out),
  ],
};

// Beaten: the ink runs off it like rain; what's left is the first sketch, which pads back toward its panel and
// curls up asleep, a grey wash, one eye a little open in case anyone's looking.
const SKETCH = (o) => tiger({ ...o, sketch: 1 });
const over = (a, b) => a.map((row, y) => [...row].map((c, x) => (b[y][x] !== '.' ? b[y][x] : c)).join(''));
const DEATH = {
  fps: 10,
  frames: [
    ...ease(3, (k) => tiger({ brows: 1, eyes: 'shut', drip: 1, flat: 1 - k * 0.1 })),
    ...ease(10, (k) => over(SKETCH({ brows: 1 }), dissolve(run(tiger({ brows: 1, eyes: 'shut', drip: 1 }), k * 14, 5), k * 0.85, 11)), inn),
    // (draft, 12 Dec 2026) the sketch looks itself over: blinks, an ear goes, the tail tip twitches
    ...[0, 1, 2, 3, 4, 5].map((i) => SKETCH({ brows: 1, t: i * 0.08, eyes: i === 2 ? 'shut' : i === 4 ? 'side' : 'on', ear: i === 3 ? 0.8 : 0, flick: i > 3 ? 0.6 : 0 })),
    ...ease(8, (k) => SKETCH({ pose: 'lie', k, t: 0.5 + k * 0.3, brows: lerp(1, 0.3, k), eyes: k > 0.5 ? 'half' : 'on', flick: -k * 0.5 }), inOut),
    // asleep: breathing slow, the tail curling round; one eye opens a crack in case anyone's looking, and shuts
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => SKETCH({ pose: 'lie', k: 1, brows: 0, bt: i / 8, breathe: 1, tt: 0.8, eyes: i === 4 || i === 5 ? 'half' : 'shut', flick: -0.5 - (i % 4 === 1 ? 0.3 : 0) })),
    SKETCH({ pose: 'lie', k: 1, brows: 0, bt: 0, breathe: 1, tt: 0.8, eyes: 'shut', flick: -0.5 }),
  ],
};
// Spared: it takes its best pose, lying with its chin on its paws, and holds it; a slow, satisfied blink.
const SPARED = {
  fps: 8,
  frames: [
    ...ease(8, (k) => tiger({ pose: 'lie', k, t: k * 0.5, brows: lerp(0.7, 0.3, k), ear: k > 0.6 ? 0.5 : 0 }), inOut),
    // (draft, 12 Dec 2026) held, but alive: breathing, the tail swishing lazily, a slow blink, an ear, a whisker
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => tiger({
      pose: 'lie', k: 1, t: 0.5, bt: i / 7, tt: 0.5 + i / 14, breathe: 1, brows: i > 11 ? 0.4 : 0.3,
      eyes: [7, 10].includes(i) ? 'half' : [8, 9].includes(i) ? 'shut' : 'on', ear: i === 3 ? 0.8 : 0, wv: i === 5 ? 1 : 0, flick: swing(i / 14, 1) * 0.6,
    })),
  ],
};
// The intro: it steps out of the paint (thin to full), shakes off the gold, and holds a pose until somebody
// says something.
const INTRO = {
  fps: 10,
  frames: [
    ...ease(6, (k) => tiger({ flat: 0.06 + k * 0.94, eyes: 'side', drip: 1, panel: 1 }), out),
    ...[0, 1, 2, 3].map((i) => tiger({ flat: 1 - (i % 2) * 0.06, flakes: 1, t: i * 0.25, drip: 1, panel: 1 - i * 0.3 })),
    ...ease(3, (k) => tiger({ pose: 'roar', k, mouth: 0, brows: lerp(0.5, -0.4, k) }), inOut),
    // (draft, 12 Dec 2026) holding it, a beat too long: breathing, the tail going, a whisker, then a smug blink
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => tiger({ pose: 'roar', k: 1, brows: -0.4, t: i / 8, bt: i / 8, breathe: 1, flick: swing(i / 8, 1) * 0.7, wv: i === 2 ? 1 : 0, eyes: i === 6 ? 'half' : 'on' })),
  ],
};

// (draft, 12 Dec 2026) Each form's clips are drawn the first time anything asks for them (its battle starting, a
// frame sheet), not as the game loads: there are a lot of frames now.
const BUILT = {};
function lazyAnim(mode, chips, rest) {
  const a = { chips };
  for (const name of ['idle', 'windup', 'hurt', 'swipe', 'roar', 'pounceOut']) {
    Object.defineProperty(a, name, {
      enumerable: true, configurable: true,
      get() { const v = (BUILT[mode] ??= clips(mode))[name]; Object.defineProperty(a, name, { value: v, enumerable: true, writable: true, configurable: true }); return v; },
    });
  }
  return Object.assign(a, rest);
}
export const SCREEN_TIGER_SPRITE = tiger({});
export const SCREEN_TIGER_ANIM = lazyAnim('ink', ['#1b1722', '#eadfc0', '#e0b84c', '#c22a1c'], { death: DEATH, spared: SPARED, turn: TURN, intro: INTRO });
export const SCREEN_TIGER_CROSS_SPRITE = tiger({ brows: -1, drip: 1, scraps: 1, lash: 1, ruffle: 0.6, pose: 'crouch', k: 0.4, ear: 0.8, steam: 1, flakes: 0.6, breathe: 1.1 });
export const SCREEN_TIGER_CROSS_ANIM = lazyAnim('cross', SCREEN_TIGER_ANIM.chips, { death: DEATH, spared: SPARED, turn: TURN });
// THE PAPER FORM (phase 2, FOLDING; draft, 11 Dec 2026): pressed flat into a torn gold paper puppet when the
// screen's panels fold. Its own turn (thinning to a line, the panel creases flipping) and its poses.
const PAPER_TURN = {
  fps: 14,
  frames: [
    ...ease(9, (k) => tiger({ form: 'paper', drip: 0, flat: 1 - k * 0.94, t: k * 0.3, fold: Math.floor(k * 4) % 2, ear: k * 0.6 }), inn),
    ...ease(9, (k) => tiger({ form: 'paper', drip: 0, flat: 0.06 + k * 0.94, t: 0.3 + k * 0.3, fold: Math.floor(k * 4) % 2, flakes: 0.5 }), out),
  ],
};
// Slapped flat: the ink tiger pressed into paper as the panels fold on it (the phase change), and later the
// paper tearing and the ink pouring back out (into phase 3).
const SLAP = {
  fps: 12,
  frames: [
    tiger({ brows: -0.4 }),
    ...ease(3, (k) => tiger({ flat: 1 - k * 0.9, brows: -0.4 }), inn),
    ...ease(3, (k) => tiger({ form: 'paper', drip: 0, flat: 0.1 + k * 0.9, fold: Math.floor(k * 3) % 2 }), out),
    ...held(tiger({ form: 'paper', drip: 0 }), 4),
  ],
};
const TEAR = {
  fps: 12,
  frames: [
    ...held(tiger({ form: 'paper', drip: 0, brows: -1 }), 2),
    ...ease(4, (k) => over(tiger({ brows: -1, drip: 1, scraps: 1 }), dissolve(tiger({ form: 'paper', drip: 0, brows: -1 }), k, 23)), inn),
    ...held(tiger({ brows: -1, drip: 1, scraps: 1, mouth: 0.9 }), 4),
  ],
};
// Phase 3 starts with the paper tearing and the ink pouring out.
SCREEN_TIGER_CROSS_ANIM.intro = TEAR;
export const SCREEN_TIGER_PAPER_SPRITE = tiger({ form: 'paper', brows: 0.3, drip: 0, breathe: 1.1, flakes: 0.5 });
export const SCREEN_TIGER_PAPER_PALETTE = SCREEN_TIGER_PALETTE;
export const SCREEN_TIGER_PAPER_ANIM = lazyAnim('paper', ['#e0b84c', '#5a4020', '#c22a1c', '#f2dc9a'], { death: DEATH, spared: SPARED, turn: PAPER_TURN, intro: SLAP, tear: TEAR });
export const SCREEN_TIGER_PAPER_POSES_SPRITES = Object.fromEntries(POSES.map((p) => [p, tiger({ form: 'paper', drip: 0, pose: p, k: 1, mouth: p === 'roar' ? 0.9 : 0, eyes: p === 'look' ? 'side' : p === 'lie' ? 'half' : 'on' })]));
// (draft, 12 Dec 2026) Its poses as moving clips for the stage (tigerStage.js): `into` eases from standing into
// the pose (6 frames), `hold` loops while it's held (breathing, the tail going, a blink and an ear twitch).
function poseClips(form) {
  const base = form === 'paper' ? { form: 'paper', drip: 0, brows: 0.3 } : { brows: 0.5, drip: 0.6, fall: 1 };
  const face = (p) => ({ mouth: p === 'roar' ? 0.9 : 0, eyes: p === 'look' ? 'side' : p === 'lie' ? 'half' : 'on', brows: p === 'lie' ? 0.2 : base.brows });
  return Object.fromEntries(POSES.map((p) => [p, {
    into: ease(6, (k) => tiger({ ...base, ...face(p), pose: p, k, t: k * 0.2, mouth: p === 'roar' ? k * 0.9 : 0, eyes: p === 'look' && k < 0.5 ? 'on' : face(p).eyes, fold: Math.floor(k * 3) % 2 })),
    hold: Array.from({ length: 12 }, (_, i) => tiger({
      ...base, ...face(p), pose: p, k: 1, t: 0.2 + i / 12, bt: (i / 6) % 1, tt: 0.2 + i / 12, breathe: 1.1, fold: Math.floor(i / 4) % 2,
      mouth: p === 'roar' ? 0.9 - (i % 6 === 3 ? 0.15 : 0) : 0, eyes: i === 8 ? (p === 'lie' ? 'shut' : 'half') : face(p).eyes,
      ear: i === 4 ? 0.8 : i === 5 ? 0.3 : 0, flick: swing(i / 12, 2) * 0.7, wv: i === 10 ? 1 : 0, flakes: form === 'paper' ? 0.5 : 0,
    })),
  }]));
}
const POSE_BUILT = {};
// (built on first use, like the clips) screenTigerPoseClips('ink' | 'paper') -> { prowl|roar|look|lie: { into, hold } }
export const screenTigerPoseClips = (form) => (POSE_BUILT[form] ??= poseClips(form));
// The sketch under the paint, blinking (the ultimate's last image).
export const SCREEN_TIGER_SKETCH_SPRITE = SKETCH({ brows: 1 });
export const SCREEN_TIGER_SKETCH_ANIM = {
  chips: ['#8a8680', '#bdb8ac'],
  idle: { fps: 6, frames: [...held(SKETCH({ brows: 1 }), 6), SKETCH({ brows: 1, eyes: 'shut' }), ...held(SKETCH({ brows: 1 }), 2), SKETCH({ brows: 1, eyes: 'shut' })] },
  windup: { fps: 6, frames: [SKETCH({ brows: 1 })] },
  hurt: { fps: 6, frames: [SKETCH({ brows: 1, eyes: 'shut' })] },
  death: DEATH,
  spared: SPARED,
};
// Its four poses, one picture each, for scenes and the stage.
export const SCREEN_TIGER_POSES_SPRITES = Object.fromEntries(POSES.map((p) => [p, tiger({ pose: p, k: 1, mouth: p === 'roar' ? 0.9 : 0, eyes: p === 'look' ? 'side' : p === 'lie' ? 'half' : 'on' })]));
export const SCREEN_TIGER_DEATH_LAST = DEATH.frames[DEATH.frames.length - 1];

// Hiding in a panel: only its eyes and brows show in the paint (24x12): looking about, a blink, brows up.
export const SCREEN_TIGER_PEEK_PALETTE = SCREEN_TIGER_PALETTE;
function peek(look, eyes = 'on', brows = 0.7) {
  const g = new Canvas(24, 12);
  head(g, 15, 8, 1, { look, eyes, brows });
  // keep only the eyes and brows
  g.g.forEach((row, y) => row.forEach((c, x) => { if (!'aAkrR'.includes(c) || y > 9) row[x] = '.'; }));
  return g.rows();
}
export const SCREEN_TIGER_PEEK_SPRITES = { f0: peek(0), f1: peek(-1), f2: peek(-1), f3: peek(0, 'shut'), f4: peek(0), f5: peek(1), f6: peek(1, 'on', 1.2), f7: peek(0) };

// (draft, 12 Dec 2026) HIDING IN THE PAINT, as an old painting: while it hides, its panel of the screen shows the
// tiger as the painter left it, centuries ago, like a Kano-school screen tiger: seated upright, chest out, the big
// head turned three-quarters to the left (the same head as the living tiger), the tail wrapped round its front paws
// and running dry into sketch lines. Flat sumi brushwork and a dull ochre wash on worn gold leaf: the leaf rubbed
// through to the brown under it at the bottom and the edges, foxed, crackled; faded gold cloud bands across the top
// and behind its back; the painter's small red seal and a few strokes of signature. Faded all over, but the eyes
// are still a little too bright, and they move: they look about, blink, raise the brows (so you can tell which panel
// it is in). Two pictures, laid one on the other in src/battle/tigerStage.js: the panel (the old ground) and the
// tiger (its eye frames), both the size of one panel's gold (45 x 83).
export const SCREEN_TIGER_PAINTED_PALETTE = {
  // the old leaf (four squares' tones and the seams), the brown under it, foxing, crackle
  1: '#c0a86c', 2: '#b8a064', 3: '#c6b074', 4: '#b29a60', 5: '#a68e56', 6: '#9a7044', 7: '#ab8656', 8: '#98784a', 9: '#8a7046',
  // the cloud bands (fill, brushed edge, a lighter top), the seal and its marks, the signature and the ground's grass
  z: '#d6bc74', Z: '#a4884a', Y: '#e2ca8c', r: '#8c3a2a', R: '#b8695a', b: '#4e4234', B: '#6c5e48',
  // the tiger: faded ink (outline, stripes, the brush running dry), the ochre wash (three strokes of it), the far side
  K: '#342b22', I: '#29221b', D: '#5e5242', o: '#957038', p: '#86622f', q: '#a27c44', O: '#6c4e2e',
  // the cream (lit, shade), its eyes (still too bright) and their glint, the nose, the mouth, whiskers, sketch lines
  c: '#dccaa0', C: '#bda880', a: '#d8aa38', A: '#f2e2a0', n: '#5a3a2c', m: '#5a3026', e: '#ddd0ae', s: '#7c7266',
  // crackle and foxing over the paint
  X: '#735c3a', F: '#7e5e36',
};
export const SCREEN_TIGER_PAINTED_PANEL_PALETTE = SCREEN_TIGER_PAINTED_PALETTE;
const PW = 45;
const PH = 83;
// Soft value noise, 0..1, about `sc` pixels across.
const vnoise = (x, y, sc, seed) => {
  const fx = x / sc; const fy = y / sc; const ix = Math.floor(fx); const iy = Math.floor(fy);
  const u = fx - ix; const v = fy - iy; const s = (k) => k * k * (3 - 2 * k);
  const h = (a, b) => hash(a, b, seed);
  return lerp(lerp(h(ix, iy), h(ix + 1, iy), s(u)), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), s(u)), s(v));
};
// The crackle: a few fine cracks wandering across the old paint, the same in both pictures.
const CRACKS = (() => {
  const set = new Set();
  for (let n = 0; n < 7; n++) {
    let x = hash(n, 1, 61) * PW; let y = 10 + hash(n, 2, 61) * (PH - 20); let a = hash(n, 3, 61) * TAU;
    for (let i = 0; i < 16 + hash(n, 4, 61) * 14; i++) {
      set.add(`${Math.round(x)},${Math.round(y)}`);
      a += (hash(n, i, 62) - 0.5) * 1.4;
      x += Math.cos(a); y += Math.sin(a);
    }
  }
  return set;
})();
const cracked = (x, y) => CRACKS.has(`${x},${y}`);
const foxed = (x, y) => vnoise(x, y, 5, 64) > 0.72 && hash(x, y, 65) < 0.45;
// Where the paint has flaked off the tiger and the ground shows through.
const flaked = (x, y) => vnoise(x, y, 3, 66) > 0.86 && hash(x, y, 67) < 0.5;
// The seated tiger, in the living tiger's letters (SCREEN_TIGER_PALETTE).
function seatedTiger({ look = 0, eyes = 'on', brows = 0.6, tip = 0 } = {}) {
  const FL = 76; // the floor line
  const paw = (c, px, py, rx, col) => {
    c.ell(px, py, rx, 2.6, col);
    for (const dx of [-1.6, 0.6]) c.line(px + dx * (rx / 4.6) - 1.2, py - 1, px + dx * (rx / 4.6) - 1.2, py + 1.4, 'i', 1, [col]);
  };
  const limb = (c, pts, w0, w1, col) => c.curve(pts, col, (q) => lerp(w0, w1, q), 14);
  // Each part on its own sheet with its own ink line, laid one over the other, so the legs and the haunch keep their
  // contours against the body (the way the painter drew them).
  const part = (draw) => { const c = new Canvas(PW, PH); draw(c); c.outline('k'); return c.rows(); };
  const g = new Canvas(PW, PH);
  // the body: upright, the back sloping from the shoulders down to the rump; the neck up into the back of the skull
  g.stamp(part((c) => {
    c.push(); c.pivot(27, 50, -0.4); c.ell(27, 50, 10, 17, 'o'); c.pop();
    c.ell(31, 64, 9, 10, 'o');
    c.curve([[30, 40], [26, 33], [22, 27]], 'o', (q) => lerp(14, 12, q), 12);
    // the pale chest under the chin
    c.ell(14.6, 41, 4, 7, 'c', ['o']);
    // stripes: bold strokes from the back toward the chest, tapering; some forked
    [[32, 33, 9, 0], [35, 39.6, 11, 1], [37.4, 46, 12, 0], [38.6, 52.6, 10, 2]].forEach(([sx, sy, len, fork]) => {
      const dx = -0.92; const dy = 0.42;
      brush(c, [[sx, sy], [sx + dx * len * 0.5, sy + dy * len * 0.5 + 1], [sx + dx * len, sy + dy * len + 1.4]], 2.8, 0.6);
      if (fork) brush(c, [[sx + dx * len * 0.3, sy + dy * len * 0.3], [sx + dx * len * 0.5, sy + dy * len * 0.5 + (fork === 1 ? -2 : 2.4)]], 1.4, 0.6);
    });
  }), 0, 0);
  // the haunch: big and round, sitting on the floor, the hind paw forward; the strokes curve round the thigh
  g.stamp(part((c) => {
    c.ell(31.6, 65, 10.4, 10, 'o');
    c.ell(29, FL - 2.2, 7, 2.6, 'o');
    paw(c, 25.4, FL - 1.2, 4.6, 'o');
    brush(c, [[23.6, 60], [30, 56.6], [37, 58]], 2.2, 0.6);
    brush(c, [[22.6, 65], [30, 62], [39, 63.4]], 2, 0.6);
    brush(c, [[23.4, 70], [30, 67.4], [37.6, 68.6]], 1.6, 0.6);
  }), 0, 0);
  // the near foreleg, straight down to a big round paw; strokes across the back of it
  g.stamp(part((c) => {
    limb(c, [[16.4, 44], [14.6, 58], [12.8, FL - 2.4]], 8, 6.2, 'o');
    paw(c, 10.6, FL - 1.2, 5, 'o');
    brush(c, [[19.2, 55], [16.4, 55.6]], 1.6, 0.6);
    brush(c, [[18.6, 60], [15.6, 60.6]], 1.4, 0.6);
    brush(c, [[17.8, 65], [15, 65.4]], 1.2, 0.6);
  }), 0, 0);
  // the tail: out from under the rump and wrapped round the front of the paws, ringed, the ink giving out
  // (tip: the painted tail's end twitching, 0 still .. 1 flicked up and out)
  const tail = [[38, FL - 3], [44, FL + 4], [18, FL + 3.6], [3 - tip * 1, FL + 2 - tip * 1.2], [2 + tip * 4, FL - 6 - tip * 5]];
  const tp = bez(tail, 40);
  g.stamp(part((c) => {
    tp.forEach(([x, y], n) => {
      const q = n / 40;
      if (q > 0.8) return;
      if (q > 0.62 && hash(n, 3, 68) < (q - 0.62) * 4) return;
      const r = 1.9 - q * 1;
      c.ell(x, y, r, r * 0.9, 'o');
    });
    for (const n of [8, 14, 20, 26]) { const [x, y] = tp[n]; c.line(x, y - 2, x - 0.6, y + 2, 'i', 1.3, ['o']); }
  }), 0, 0);
  // the head, the same as the living tiger's
  head(g, 19.4, 22, -1, { brows, eyes, look });
  g.outline('k');
  whiskers(g, 19.4, 22, -1);
  // the tail's end: the painter's grey sketch lines
  for (let n = 33; n <= 40; n++) { const [x, y] = tp[n]; g.dot(x - 1, y, 's', ['.']); if (n < 38) g.dot(x + 1, y - 0.6, 's', ['.']); }
  return g.rows();
}

// Into the old paint: faded colours, dry brush, flaking, crackle and foxing (the same in every frame, so only the
// eyes move).
function agedTiger(rows) {
  const g = rows.map((row) => [...row]);
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const v = g[y][x];
    if (v === '.') continue;
    const eye = v === 'a' || v === 'A' || (v === 'k' && [g[y]?.[x - 1], g[y]?.[x + 1], g[y - 1]?.[x], g[y + 1]?.[x]].some((n) => n === 'a'));
    let c = v;
    if (v === 'k') c = hash(x, y, 70) < 0.07 ? 'D' : 'K';
    else if (v === 'i') c = hash(x, y, 71) < 0.12 ? 'D' : 'I';
    else if (v === 'o' || v === 'y' || v === 'W') {
      // dry-brush streaks, running down and back the way the wash was laid
      const st = vnoise(x * 3 + y * 1.2, y * 0.4, 2.2, 72);
      c = st > 0.72 ? 'q' : st < 0.28 ? 'p' : 'o';
    } else if (v === 'O' || v === 'j') c = 'O';
    else if (v === 'w') c = 'K';
    if (!eye) {
      if (flaked(x, y)) c = '.';
      else if (cracked(x, y)) c = 'X';
      else if (foxed(x, y) && hash(x, y, 69) < 0.4) c = 'F';
    }
    g[y][x] = c;
  }
  return g.map((row) => row.join(''));
}

// The panel's old ground: worn gold leaf in squares, rubbed through at the bottom and edges, a cloud band across the
// top, a few dry strokes of grass at its feet, the signature and the seal.
function paintedPanel() {
  const g = new Canvas(PW, PH);
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const sq = '1234'[Math.floor(hash(Math.floor(x / 11), Math.floor((y + 3) / 11), 74) * 4)];
    let c = x % 11 === 10 || (y + 3) % 11 === 10 ? '5' : sq;
    // rubbed through: most at the bottom and the sides, where hands and years touch it
    const wear = vnoise(x, y, 4, 75) + Math.max(0, (y - PH * 0.72) / (PH * 0.28)) * 0.35 + Math.max(0, 3 - Math.min(x, PW - 1 - x)) * 0.08;
    if (wear > 0.86) c = '6'; else if (wear > 0.76) c = '7';
    if (cracked(x, y)) c = '9';
    else if (foxed(x, y)) c = '8';
    g.put(x, y, c);
  }
  // the cloud band across the top: long, with rounded ends and a brushed lower edge
  const band = (cx, cy, rx, ry) => {
    g.fill(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && !(vnoise(x, y, 3, 76) > 0.8), 'z');
    g.fill(cx - rx, cy - ry, cx + rx, cy, (x, y) => ((x - cx) / (rx * 0.7)) ** 2 + ((y - cy + ry * 0.4) / (ry * 0.4)) ** 2 <= 1, 'Y', ['z']);
    for (let x = Math.round(cx - rx * 0.86); x <= cx + rx * 0.86; x++) {
      const yy = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)));
      if (hash(x, 1, 77) < 0.8) g.put(x, yy + 1, 'Z');
    }
  };
  band(24, 6, 26, 3.4);
  band(6, 12, 12, 2.2);
  band(30, 46, 22, 2.6);
  // dry strokes of grass at its feet
  for (const [gx, lean, h] of [[1, 1, 6], [3, 2, 8], [41, -1, 7], [43, -2, 9], [39, 1, 5]]) {
    for (let i = 0; i < h; i++) if (hash(gx, i, 78) > 0.2) g.put(gx + Math.round((lean * i) / h * 1.4), 80 - i, i < 2 ? 'b' : 'B');
  }
  // the signature, a column of small strokes, and the seal under it
  // (top right, clear of the tiger)
  for (let i = 0; i < 5; i++) { g.put(41, 13 + i * 2, 'b'); if (hash(i, 2, 79) < 0.6) g.put(42, 13 + i * 2 + 1, 'B'); }
  g.rect(39.5, 24.5, 4, 5, 'r');
  for (const [mx, my] of [[40, 25], [42, 25], [41, 27], [40, 28], [42, 28]]) g.put(mx, my, 'R');
  g.put(43, 28, '6');
  return g.rows();
}
export const SCREEN_TIGER_PAINTED_PANEL_SPRITE = paintedPanel();
const painted = (look, eyes = 'on', brows = 0.6, tip = 0) => agedTiger(seatedTiger({ look, eyes, brows, tip }));
// (draft, 12 Dec 2026) sixteen frames (shown three a second): the eyes look about and blink, and twice round the
// loop the painted tail's tip twitches, as a cat's does when it's pretending not to watch you
export const SCREEN_TIGER_PAINTED_SPRITES = {
  f0: painted(0), f1: painted(-1), f2: painted(-1), f3: painted(0, 'shut'), f4: painted(0), f5: painted(0, 'on', 0.6, 0.6), f6: painted(0, 'on', 0.6, 1), f7: painted(0, 'on', 0.6, 0.3),
  f8: painted(1), f9: painted(1, 'on', 1.2), f10: painted(0), f11: painted(0, 'shut'), f12: painted(-1, 'on', 0.6, 0.7), f13: painted(-1), f14: painted(0), f15: painted(0, 'on', 0.6, 0.5),
};
// Inking in as it goes into the paint (and emptying as it comes out): the picture a share of its pixels at a time.
export const SCREEN_TIGER_PAINTED_INKING = [0.85, 0.65, 0.45, 0.25, 0.1].map((k) => dissolve(SCREEN_TIGER_PAINTED_SPRITES.f0, k, 81));

// (draft, 12 Dec 2026) BUILDING IT IN THE BACKGROUND. Drawing every clip of the three forms and the posing clips
// takes a few seconds of work; done on first use, it froze the fight for most of a second when it began and again
// when each new form came in. So soon after the game loads, a worker (screenTigerWorker.js) draws them all off to
// the side and hands the finished rows back. Anything asked for before the worker is done is still drawn on the
// spot, as before.
export function buildTigerPart(kind, mode) { return kind === 'poses' ? poseClips(mode) : clips(mode); }
const TIGER_PARTS = [['form', 'ink'], ['poses', 'ink'], ['form', 'paper'], ['poses', 'paper'], ['form', 'cross']];
let warming = false;
export function warmScreenTiger() {
  if (warming || typeof Worker === 'undefined') return;
  warming = true;
  let worker;
  try { worker = new Worker(new URL('./screenTigerWorker.js', import.meta.url), { type: 'module' }); } catch { return; }
  let left = 0;
  for (const [kind, mode] of TIGER_PARTS) {
    if ((kind === 'poses' ? POSE_BUILT : BUILT)[mode]) continue;
    left++;
    worker.postMessage({ kind, mode });
  }
  if (!left) { worker.terminate(); return; }
  const NL = String.fromCharCode(10);
  const unpack = (v) => (typeof v === 'string' && v.includes(NL) ? v.split(NL)
    : Array.isArray(v) ? v.map(unpack)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unpack(x)])) : v);
  worker.onmessage = ({ data }) => {
    if (data.kind === 'poses') POSE_BUILT[data.mode] ??= unpack(data.built);
    else BUILT[data.mode] ??= unpack(data.built);
    if (--left <= 0) worker.terminate();
  };
  worker.onerror = () => worker.terminate();
}
// In the page (not in the worker itself), a few seconds after loading, out of the way of the game's own start-up.
if (typeof window !== 'undefined' && typeof document !== 'undefined') setTimeout(warmScreenTiger, 4000);

// (draft, 12 Dec 2026) THE ROAR's face (src/battle/attacks/screen_tiger.js), torn through the paper: the living
// tiger's head drawn big and roaring, in the same hand as head() above (ochre wash, bold tapering ink, almond gold
// eyes under a heavy brow, the blunt muzzle with its dark nose pad) but snarling: ears pinned back, the brow driven
// down at the nose, the bridge wrinkled, the ruff flared, and the jaw swinging open on its hinge (`mouth` 0 shut in
// a snarl .. 1 wide) on a red mouth and four fangs. `face` -1 looks left, 1 right. Returns rows in
// SCREEN_TIGER_PALETTE letters, the skull's middle at (`cx`, `cy`).
export function screenTigerRoarFace({ mouth = 0, face = -1 } = {}) {
  const w = 56; const h = 48; const x = 28; const y = 18;
  const g = new Canvas(w, h);
  const P = (u, v) => [x + u * face, y + v];
  // the lower jaw swings about its hinge, under the back of the cheek
  const HU = 3; const HV = 9; const A = mouth * 0.88;
  const J = (u, v) => { const du = u - HU; const dv = v - HV; return P(HU + du * Math.cos(A) - dv * Math.sin(A), HV + du * Math.sin(A) + dv * Math.cos(A)); };
  // ears pinned flat back along the skull
  g.poly([P(-3, -10), P(-14, -15), P(-12.5, -8.5), P(-7, -6)], 'o');
  g.poly([P(-5, -9.5), P(-11.6, -13), P(-10.6, -9.2)], 'c');
  g.poly([P(3, -11), P(-3, -15.5), P(-2.5, -9)], 'O');
  // the ruff, flared in pointed tufts behind the jaw
  g.poly([P(-2, 2), P(-15, -3), P(-13, 1), P(-19, 3), P(-14, 6), P(-18, 10), P(-12, 10), P(-12.5, 15), P(-7, 12), P(-4, 16), P(-1, 12), P(3, 14)], 'c');
  // the skull, and the muzzle standing out under the brow, its top wrinkled up in the snarl
  g.ell(P(0, 0)[0], y - 1, 12, 10.6, 'o');
  g.poly([P(4, -4), P(12, -3.5), P(17.5, -1.5), P(20, 1.5), P(19.6, 5.6), P(12, 7.4), P(4, 9.6), P(1, 4)], 'o');
  // the mouth: red, open between the gum line and the swung jaw
  g.poly([P(3.2, 9.2), P(10, 7.4), P(18.6, 5.8), J(18, 7.2), J(10, 8.6), J(4, 9.2)], 'm');
  // the lower jaw (and the cream of the chin)
  const jaw = [J(4, 8.6), J(17.6, 7.4), J(17, 10.6), J(14, 12.6), J(8, 13.4), J(2.6, 11.6)];
  g.poly(jaw, 'o');
  g.poly([J(7, 10.6), J(16, 9.4), J(14.6, 12.2), J(8.6, 12.8)], 'c', ['o']);
  if (mouth > 0.25) {
    // the tongue, curled in the bottom of it
    const [tx, ty] = J(10.5, 7.6);
    g.ell(tx, ty, 3.6, 1.5 + mouth * 0.6, 'r', ['m']);
    g.line(...J(8, 7.4), ...J(13, 7.2), 'R', 1, ['r']);
  }
  // pale whisker pads under the nose and the spot over the eye
  g.ell(P(14.4, 4.4)[0], y + 4.4, 4.6, 2.2, 'c', ['o']);
  g.ell(P(-1.2, -7.2)[0], y - 7.2, 2, 0.9, 'c', ['o']);
  // a light sheen down the bridge
  g.curve([P(5, -6.4), P(10, -3.6), P(15, -2.4)], 'y', 1.4, 10, ['o']);
  // the nose pad at the front of the muzzle, and the line down from it
  g.poly([P(15.4, -1.6), P(20.2, -0.6), P(20, 2.2), P(17.6, 3.4), P(15.6, 1.4)], 'n');
  g.line(...P(17.6, 3.4), ...P(17.4, 5.8), 'i');
  // the snarl: the bridge wrinkled up in short strokes
  for (const [u, v] of [[9.6, -2.2], [12, -1.4], [14, -0.4]]) brush(g, [P(u - 0.6, v - 1.4), P(u + 0.2, v), P(u, v + 1.4)], 1.3, 0.6);
  // stripes: the forehead's three, round the side of the head, back through the cheek and the ruff
  brush(g, [P(0.6, -11), P(1, -8.6), P(2, -6.8)], 2.2, 0.6);
  brush(g, [P(-3.6, -10.6), P(-2.8, -8.4), P(-2.2, -6.8)], 1.8, 0.6);
  brush(g, [P(4, -10), P(4.4, -8.4), P(5.4, -7.2)], 1.6, 0.6);
  brush(g, [P(-12, -3), P(-8, -1.8), P(-4, -0.8)], 2.4, 0.6);
  brush(g, [P(-12.4, 1.4), P(-8.4, 2.6), P(-4.6, 3)], 2.2, 0.6);
  brush(g, [P(-11.6, 5.4), P(-7.6, 6), P(-4.4, 5.6)], 1.8, 0.6, 'i', ['c', 'o']);
  brush(g, [P(-15.6, 8.4), P(-11, 8.8), P(-8, 8)], 1.6, 0.6, 'i', ['c', 'o']);
  // the eyes: fierce almonds, the inner corner low by the bridge; small hard pupils
  const eye = (u, v, rx, ry, near) => {
    g.poly([P(u + rx, v + 0.8), P(u + rx * 0.2, v - ry), P(u - rx, v - ry * 0.6), P(u - rx * 0.5, v + ry * 0.7)], 'a');
    g.dot(...P(u + rx * 0.3, v - 0.2), 'k', ['a']);
    if (near) { g.dot(...P(u + rx * 0.3, v - 1.2), 'k', ['a']); g.dot(...P(u + rx * 0.3 + 1, v - 0.6), 'k', ['a']); g.dot(...P(u - rx * 0.4, v - 0.6), 'A', ['a']); }
  };
  eye(1.6, -3.2, 3.6, 2.2, true);
  eye(9.6, -3.4, 1.8, 1.3, false);
  // the brows: one heavy stroke each, driven down toward the nose
  g.curve([P(-3.6, -6.2), P(0.8, -6.6), P(5.6, -3.8)], 'k', (q) => lerp(1.4, 2.4, q), 12, ['o', 'O', 'c', 'y', 'a', 'i']);
  g.curve([P(8, -5.6), P(10.4, -5.4), P(12, -3.6)], 'k', 1.6, 8, ['o', 'O', 'c', 'y', 'a', 'i']);
  // the fangs: two hanging from the gum, two up from the jaw, and small teeth between
  g.line(...P(15.6, 5.8), ...P(15.2, 9.6), 'e', 1.6);
  g.line(...P(8.6, 7.6), ...P(8.6, 10.4), 'e', 1.4);
  g.line(...J(15, 7.6), ...J(15.2, 4.8), 'e', 1.4);
  g.line(...J(8, 8.6), ...J(8.2, 6.4), 'e', 1.2);
  for (const u of [11, 12.6]) g.dot(...P(u, 7.4), 'e');
  g.outline('k');
  // whiskers, after the outline so they stay hairs
  for (const [v0, v1] of [[3.4, 1.6], [4.6, 4.6], [5.6, 7.6]]) g.line(...P(20.4, v0), ...P(25.6, v1 + (mouth - 0.5) * 1.2), 'e', 1, ['.']);
  return { rows: g.rows(), cx: x, cy: y };
}
