import { Pix, flash } from './ch5Kit.js';
import { TAU, loop, ease, held, rise, swing, out, inOut, inn, lerp } from './animKit.js';

// THE BARROW TORTOISE (draft, 22 November 2026): chapter 6's midboss in the
// buried woods and fields. A very old tortoise that belonged to the farm whose
// house is buried to its roof. A hundred years ago the farm children kept it
// and planted a kitchen garden on its back: cress at the front, runner beans
// up a tepee of canes, a little apple tree, a sunflower, a few flowers. When
// the fire came it pulled in its head and the ash buried it. It never came
// out. The garden on its back kept growing in the warm ash, the only green for
// miles, so from the yard it looks like a garden mound. It is waiting for the
// children. The children painted its name on its water dish: PARSNIP. Slow,
// very few words, not wicked; frightened of fire and of strangers.
//
// It faces left (toward you). A huge domed shell, its plates mossed on the
// front and scorched on the back, the seams dark, a growth ring in every
// plate; a strip of garden soil along the top; ash lying on the shell's
// shoulders and the garden's leaves like snow. A wrinkled old head on a thick
// neck, a hooked beak, slow eyes with heavy lids; heavy feet like an
// elephant's, three blunt nails each. Battle clips (BARROW_TORTOISE_ANIM): it
// breathes (the shell lifts a pixel), blinks slowly, the beans and the tree
// sway; before an attack it lifts a front foot and stamps; hit, its head jerks
// half in and ash puffs off; IN FLOWER (its second phase, _BLOOM_ANIM) it has
// shaken the ash off and the garden is open: blossom on the tree, the beans in
// scarlet flower, marigolds, cornflowers and the sunflower's face; beaten, it
// pulls its head and legs in and lies down, the garden still standing;
// spared, its head comes all the way out and lifts, its eyes soft.
//
// Its overworld self is the same drawing (BARROW_TORTOISE_OW_*_SPRITES, all
// 85x64): asleep under the ash as a garden mound, waking, standing, settling
// down, walking right. One pose function draws everything. (draft)
export const BARROW_TORTOISE_PALETTE = {
  k: '#0e0a0a',
  m: '#1c1714',
  S: '#3b3125',
  s: '#574735',
  T: '#76614a',
  U: '#94805f',
  z: '#251c17',
  v: '#3d5a2b',
  V: '#5f7d36',
  q: '#3a3430',
  K: '#5a524b',
  j: '#7c7369',
  J: '#9c9286',
  b: '#2b2520',
  B: '#b3a487',
  e: '#120e0c',
  w: '#f2ece0',
  g: '#8b8782',
  G: '#b9b4ac',
  W: '#d9d4cb',
  d: '#3a2a1e',
  D: '#56402c',
  P: '#6e5f42',
  t: '#4a3424',
  n: '#8a7448',
  h: '#2c461d',
  l: '#4e7a2e',
  L: '#7eab40',
  c: '#b0d478',
  r: '#b8321f',
  R: '#ec6a4c',
  f: '#e2452a',
  p: '#6f9e3c',
  y: '#f6e9c0',
  o: '#f09a28',
  Y: '#f2c230',
  u: '#5a7ad8',
};

// The plan everything is drawn on (plan units; `fit` pixels to a unit).
const PW = 112;
const PH = 84;
const GROUND = 78;
// The shell: centre x, rim line, half width and height of the dome.
const CX = 62;
const RIM = 56;
const RX = 35;
const RY = 25;

// A tidy hash and a smooth noise, so moss, scorch and ash sit still from frame to frame.
const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
function noise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

// The plates of the shell (plan units, relative to the shell's centre and rim):
// the row along the spine, the rows down its sides. Seams run where two plates meet.
const SCUTES = [
  [-17, -20], [-4, -24], [9, -23], [21, -18],
  [-27, -11], [-14, -13], [0, -14], [13, -13], [25, -9],
  [-31, -4], [-21, -4], [-8, -5], [5, -5], [17, -4], [29, -3],
];

// pose:
//   breath  0..1 the shell lifts a little (a slow breath)
//   blink   0..1 the lids close (1 shut)
//   lids    0..1 the lids heavy anyway (sleepy, soft)
//   head    0..1 how far the head is out (0: in the shell)
//   lift    radians the head is raised (minus lowers it)
//   sink    0..1 the shell let down to the ground
//   legsIn  0..1 the legs drawn in under the shell
//   bury    0..1 ash heaped over it (the garden mound)
//   ash     0..1 ash lying on the shell and the leaves
//   bloom   0..1 the garden in flower
//   sway    -1..1 the beans and the tree leaning
//   walk    null, or 0..1 phase of a slow step
//   stamp   0..1 the near front foot lifted
//   recoil  plan units it jerks back
//   shake   plan units it's shaken sideways (shaking off the ash)
//   puff    0..1 ash flying off it
//   pour    0..1 ash pouring off in sheets (waking)
//   apples  how many apples are on the tree
function draw(pose = {}, fit = 0.62) {
  const {
    breath = 0, blink = 0, lids = 0, head = 1, lift = 0, sink = 0, legsIn = 0, bury = 0, ash = 1, bloom = 0,
    sway = 0, walk = null, stamp = 0, recoil = 0, shake = 0, puff = 0, pour = 0, apples = 6,
  } = pose;
  const w = Math.round(PW * fit);
  const h = Math.round(PH * fit);
  const p = new Pix(w, h);
  const ox = recoil + shake;
  // Plan to pixels.
  const px = (u) => (u + ox) * fit;
  const py = (v) => v * fit;
  const set = (u, v, c) => p.set(px(u), py(v), c);
  const ell = (u, v, rx, ry, c, only = null) => p.ellipse(px(u), py(v), rx * fit, ry * fit, c, only);
  const ln = (u0, v0, u1, v1, c, thick = 1) => p.line(px(u0), py(v0), px(u1), py(v1), c, Math.max(1, thick * fit));
  // (Walking, the shell rides up and down a little with each step.)
  const bob = walk === null ? 0 : 0.8 * Math.abs(Math.sin(TAU * walk));
  const rim = RIM + sink * 16 - breath * 0.9 - bob;
  const top = (u) => {
    const k = (u - CX) / RX;
    return Math.abs(k) >= 1 ? rim : rim - RY * Math.sqrt(1 - k * k);
  };

  // --- Legs: hip, foot. Far ones first (darker), near ones after the shell. ---
  const leg = (hu, fu, c, phase, lifted = 0) => {
    if (legsIn >= 0.98) return;
    const hip = [hu, rim + 1];
    let foot = [fu + (hu < CX ? -1 : 1) * sink * 3, GROUND];
    if (phase !== null) {
      const up = Math.max(0, Math.sin(TAU * phase));
      foot = [foot[0] - Math.cos(TAU * phase) * 2.2, foot[1] - up * 2.4];
    }
    if (lifted) foot = [foot[0] - lifted * 1.5, foot[1] - lifted * 5];
    foot = [lerp(foot[0], hip[0], legsIn), lerp(foot[1], hip[1] + 2, legsIn)];
    const long = foot[1] - hip[1];
    if (long > 1.5) {
      ln(hip[0], hip[1], foot[0], foot[1] - 1.5, c, 9 - sink * 2);
      if (c === 'K') {
        // The front edge catches the light; old scales on the rest.
        ln(hip[0] - 3.4, hip[1] + 1, foot[0] - 3.6, foot[1] - 2.5, 'j', 1.2);
        for (let k = 0; k < 4; k++) {
          const v = lerp(hip[1] + 2, foot[1] - 3, k / 3);
          set(lerp(hip[0], foot[0], k / 3) + (k % 2 ? 1.5 : -1), v, 'q');
        }
      }
    }
    // The foot: wide and flat, three blunt nails at the front.
    ell(foot[0], foot[1] - 1, 5.6 - legsIn * 2, 2.3, c);
    if (c === 'K' && legsIn < 0.5) {
      for (const [du, dv] of [[-4.2, 0.4], [-1.8, 1.1], [0.6, 1.2]]) set(foot[0] + du, foot[1] + dv - 0.4, 'B');
    }
  };
  const wp = walk;
  leg(45, 46, 'q', wp === null ? null : wp + 0.5);
  leg(93, 95, 'q', wp === null ? null : wp);

  // --- The neck and head, out from under the front of the shell. ---
  let eyeAt = null;
  if (head > 0.04) {
    const base = [29, rim - 1.5];
    const len = 3 + 15 * head;
    const dir = [-Math.cos(lift), -Math.sin(lift)];
    const hc = [base[0] + dir[0] * len, base[1] + dir[1] * len + 1.5];
    ln(base[0], base[1], hc[0] + 2, hc[1] + 0.5, 'K', 8.5);
    ln(base[0], base[1] + 3, hc[0] + 3, hc[1] + 3, 'j', 1.6);
    // Deep wrinkles round the neck.
    for (const k of [0.25, 0.45, 0.65]) {
      const cu = lerp(base[0], hc[0], k);
      const cv = lerp(base[1], hc[1], k);
      ln(cu - 0.6, cv - 3.4, cu + 0.8, cv + 3, 'q', 1);
    }
    ell(hc[0], hc[1], 7.8, 6, 'K');
    ell(hc[0] + 1, hc[1] - 2.6, 4.6, 2.2, 'j', 'K');
    // The hooked beak.
    p.poly([[px(hc[0] - 4.6), py(hc[1] - 1)], [px(hc[0] - 8.6), py(hc[1] + 1.6)], [px(hc[0] - 7.4), py(hc[1] + 3.6)], [px(hc[0] - 3.4), py(hc[1] + 4.4)]], 'b');
    set(hc[0] - 8.2, hc[1] + 2, 'B');
    ln(hc[0] - 7.4, hc[1] + 2.6, hc[0] - 2.6, hc[1] + 2.2, 'm', 1);
    set(hc[0] - 6.4, hc[1] + 0.2, 'm');
    // An old cheek fold.
    ln(hc[0] + 0.5, hc[1] + 1.2, hc[0] + 3.5, hc[1] + 3.2, 'q', 1);
    eyeAt = [hc[0] - 2.2, hc[1] - 1.4];
  }

  // --- The shell, pixel by pixel. ---
  for (let Yp = 0; Yp < h; Yp++) {
    for (let Xp = 0; Xp < w; Xp++) {
      const u = Xp / fit - ox;
      const v = Yp / fit;
      const du = u - CX;
      const dv = v - rim;
      const inDome = (du / RX) ** 2 + (dv / RY) ** 2 <= 1 && v <= rim;
      // The marginal plates: a flared band round the bottom, scalloped.
      const scal = ((((u + 400) % 6.5) / 6.5) - 0.5) ** 2 * 3;
      const inRim = v > rim - 3.6 && v <= rim + 2 - scal && Math.abs(du) <= RX + 1.4 - Math.max(0, v - rim) * 0.6;
      if (!inDome && !inRim) continue;
      let c;
      if (!inDome || v > rim - 3.4) {
        // The marginal band: plates side by side, a light top edge, a dark foot.
        const seam = ((u + 400) % 6.5) < 1 / fit;
        c = seam ? 'm' : v < rim - 2.4 ? 'T' : v > rim + 0.6 ? 'S' : 's';
        if (!seam && hash(Math.floor((u + 400) / 6.5), 3) < 0.35 && v > rim - 1) c = 'z';
      } else {
        // Nearest two plates: the seam between them, the shade on them.
        let d1 = Infinity;
        let d2 = Infinity;
        let near = 0;
        SCUTES.forEach(([su, sv], i) => {
          const d = Math.hypot(u - (CX + su), (v - (rim + sv)) * 1.15);
          if (d < d1) { d2 = d1; d1 = d; near = i; } else if (d < d2) d2 = d;
        });
        const light = (v - (rim - RY)) / RY * 0.75 + (du / RX) * 0.35 + (hash(near, 1) - 0.5) * 0.25;
        c = light < 0.24 ? 'U' : light < 0.52 ? 'T' : light < 0.84 ? 's' : 'S';
        if (Math.abs(d1 - 4.6) < 0.45 / fit && light > 0.15) c = light < 0.6 ? 's' : 'S';
        if (d2 - d1 < 1.05 / fit) c = 'm';
        else {
          // Moss on the front, scorch on the back.
          const mo = noise(u * 0.22, v * 0.3);
          if (du < 8 && mo > 0.64 && v < rim - 5) c = mo > 0.74 ? 'V' : 'v';
          const sc = noise(u * 0.18 + 40, v * 0.25);
          if (du > -4 && sc > 0.72) c = 'z';
        }
      }
      // Ash lying on the shoulders of the dome like snow, deeper on the slopes.
      const depth = v - top(u);
      const slope = Math.min(1, Math.abs(du) / RX * 1.6);
      const ashDepth = ash * (1.2 + 3.4 * noise(u * 0.35, 7) * slope + 2.2 * slope * slope);
      if (inDome && depth < ashDepth) c = depth < ashDepth * 0.45 ? 'W' : 'G';
      // Drifts of it lying further down the plates, thinning out toward the rim.
      else if (inDome && ash > 0.2 && noise(u * 0.21, v * 0.36 + 3) * 0.8 + Math.max(0, 1 - depth / 13) * 0.55 > 1.2 - 0.42 * ash) c = noise(u * 0.5, v * 0.5) > 0.55 ? 'W' : 'G';
      else if (inDome && v < rim - 4 && hash(Xp, Yp + 20) < ash * 0.09) c = 'g';
      // The garden's soil along the top of the back.
      if (inDome && u > 39 && u < 90 && depth < 2.6 - Math.abs(u - 64) / 30) c = depth < 1 ? 'D' : 'd';
      p.set(Xp, Yp, c);
    }
  }
  // The plastron's edge under the rim, between the legs.
  if (sink < 0.9) ln(36, rim + 3, 88, rim + 3, 'P', 1.6);
  // A tail, short and blunt.
  if (legsIn < 0.9) ln(97, rim + 1, 101, rim + 3, 'K', 2.6);

  // The near legs, in front of the shell.
  leg(34, 31, 'K', wp, stamp);
  leg(88, 90, 'K', wp === null ? null : wp + 0.5);

  // Head in: the dark of the shell's front opening, and the eye in it.
  if (head <= 0.04 && bury < 0.5) {
    ell(28, rim - 1, 3.4, 2.2, 'm');
    if (blink < 0.5 && lids < 0.9) set(27, rim - 1.4, 'J');
  }

  // --- The ash mound over it, asleep (only the garden shows). ---
  if (bury > 0) {
    const ry = 4 + bury * 30 + breath * 0.8;
    for (let Yp = 0; Yp < h; Yp++) {
      for (let Xp = 0; Xp < w; Xp++) {
        const u = Xp / fit - ox;
        const v = Yp / fit;
        if (v > GROUND + 1) continue;
        const lump = 1 + 0.06 * Math.sin(u * 0.31) + 0.05 * Math.sin(u * 0.83 + 1);
        const k = ((u - CX) / (RX + 12)) ** 2 + ((v - (GROUND + 1)) / (ry * lump)) ** 2;
        if (k > 1) continue;
        const edge = 1 - k;
        let c = 'g';
        if (edge < 0.12 && v < GROUND - 3) c = hash(Xp, Yp) < 0.4 ? 'W' : 'G';
        else if (edge < 0.28) c = 'G';
        if (c === 'G' && hash(Xp + 7, Yp) < 0.08) c = 'g';
        if (v > GROUND - 2 && hash(Xp, 1) < 0.5) c = 'g';
        p.set(Xp, Yp, c);
      }
    }
  }

  p.outline('k');

  // --- The garden on its back (after the outline, so it stays fine). ---
  const at = top;
  const sx = sway * 0.9;
  // Cress along the front slope.
  for (let u = 38; u < 47; u += 2.2) {
    const b = at(u);
    const tall = 1.2 + hash(u, 4) * 1.6 + bloom * 0.4;
    ln(u, b - 0.2, u + sx * 0.3, b - tall, 'L', 1);
    set(u + sx * 0.3, b - tall - 0.4, 'c');
  }
  // The little apple tree, bent over toward the front.
  const tb = at(58);
  const trunk = [[58, tb], [57.4, tb - 6], [54, tb - 11], [50 + sx * 0.4, tb - 14]];
  for (let i = 1; i < trunk.length; i++) ln(trunk[i - 1][0], trunk[i - 1][1], trunk[i][0], trunk[i][1], 't', i === 1 ? 2.6 : 2);
  ln(57.4, tb - 6, 61 + sx * 0.4, tb - 12, 't', 1.4);
  const cu = 48 + sx * 0.6;
  const cv = tb - 17.5;
  const blobs = [[0, 0, 9, 5], [7, -2, 6, 4.2], [-6, 1.5, 5, 3.5], [12, -4, 3.6, 2.8]];
  for (const [a, b, rx, ry] of blobs) ell(cu + a, cv + b, rx, ry, 'h');
  for (const [a, b, rx, ry] of blobs) ell(cu + a - 0.8, cv + b - 0.9, rx - 1.4, ry - 1.3, 'l', 'h');
  for (const [a, b, rx, ry] of blobs) ell(cu + a - 1.8, cv + b - 1.8, rx * 0.45, ry * 0.4, 'L', 'l');
  // Apple blossom, in flower.
  if (bloom > 0.3) {
    for (const [a, b] of [[-3, -2], [4, -3.5], [9, -5], [-7, 0], [1, 1.5], [6, 0]]) if (hash(a, b) < bloom) set(cu + a, cv + b, 'y');
  }
  // Apples hanging under the leaves.
  const APPLES = [[-3, 3.8], [3, 4.2], [8, 1.6], [-8, 2.6], [12, -1], [0, 1.2], [-5, 5.2]];
  APPLES.slice(0, apples).forEach(([a, b]) => {
    ell(cu + a, cv + b, 1.5, 1.4, 'r');
    set(cu + a - 0.5, cv + b - 0.6, 'R');
  });
  // The runner beans up a tepee of three canes, tied at the top.
  const apex = [76 + sx * 1.4, at(76) - 27];
  for (const base of [69, 76, 83]) {
    const b = [base, at(base)];
    ln(b[0], b[1], apex[0], apex[1], 'n', 1);
    // The vine twining up it, leaves off each side, scarlet flowers and pods.
    const n = 7;
    for (let i = 1; i < n; i++) {
      const k = i / n;
      const vu = lerp(b[0], apex[0], k);
      const vv = lerp(b[1], apex[1], k);
      const side = i % 2 ? -1 : 1;
      set(vu + side * 0.8, vv, 'l');
      set(vu + side * 0.8, vv + 1.4, 'l');
      if (i % 2 === 0 || base === 76) ell(vu + side * 2.2, vv + 0.4, 1.4, 1, i % 3 ? 'l' : 'L');
      const flower = (i + base) % 3 === 0 || (bloom > 0.5 && (i + base) % 2 === 0);
      if (flower && i > 1) set(vu - side * 1.6, vv - 0.6, 'f');
      if (!flower && i > 2 && i < 6 && (i + base) % 2) ln(vu - side * 1.5, vv, vu - side * 1.5, vv + 3, 'p', 1);
    }
  }
  set(apex[0], apex[1] - 0.6, 'n');
  // A sunflower at the back: in bud, nodding; in flower, its face toward you.
  const sb = [89, at(89)];
  const sh = [87.5 + sx * 1.2, sb[1] - 19];
  ln(sb[0], sb[1], sh[0] + 0.5, sh[1] + 2, 'l', 1.2);
  ell(sb[0] - 1.6, sb[1] - 7, 1.8, 1, 'l');
  ell(sb[0] + 1.6, sb[1] - 11, 1.8, 1, 'L');
  if (bloom > 0.5) {
    ell(sh[0], sh[1], 3.6, 3.4, 'Y');
    ell(sh[0] - 0.4, sh[1], 1.9, 1.9, 'd');
    set(sh[0] - 1, sh[1] - 0.6, 'D');
  } else {
    // The bud, hanging its head.
    ell(sh[0] - 1, sh[1] + 1.2, 1.9 + bloom, 1.7 + bloom, 'l');
    set(sh[0] - 1.8, sh[1] + 2.2, bloom > 0.2 ? 'Y' : 'L');
  }
  // Little flowers: marigolds, cornflowers, a daisy, between the beans and the tree and at the back.
  for (const [u, c, tall] of [[64, 'o', 3.6], [66.4, 'u', 2.6], [92.5, 'w', 3], [95, 'o', 2.2], [42.5, 'u', 2]]) {
    const b = at(u);
    ln(u, b, u + sx * 0.3, b - tall, 'l', 1);
    const fu = u + sx * 0.3;
    const fv = b - tall - 0.6;
    if (bloom > 0.5) {
      set(fu, fv, c === 'w' ? 'Y' : c);
      set(fu - 1, fv, c);
      set(fu + 1, fv, c);
      set(fu, fv - 1, c);
    } else set(fu, fv, 'L');
  }

  // Ash on the leaves: the top of every leaf and petal catches it.
  if (ash > 0.05) {
    const garden = new Set(['h', 'l', 'L', 'c', 'n', 'f', 'p', 'r', 'R', 'y', 'o', 'u', 'w', 'Y', 'd', 't']);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        const c0 = p.get(x, y);
        if (c0 === '.' || c0 === 'k') continue;
        if (garden.has(c0) && p.get(x, y - 1) === '.' && hash(x, y + 50) < ash * 0.75) p.set(x, y, hash(x, y) < 0.5 ? 'G' : 'W');
        break;
      }
    }
  }

  // The eye, last, so nothing paints over it.
  if (eyeAt) {
    const shut = Math.max(blink, lids);
    if (shut > 0.7) ln(eyeAt[0] - 1, eyeAt[1] + 0.4, eyeAt[0] + 1.4, eyeAt[1] + 0.4, 'm', 1);
    else {
      // The heavy upper lid, then the eye under it, and its shine.
      ln(eyeAt[0] - 1.6, eyeAt[1] - 1.7 + shut * 1.2, eyeAt[0] + 1.8, eyeAt[1] - 1.7 + shut * 1.2, 'J', 1);
      ell(eyeAt[0], eyeAt[1] + 0.2, 1.3, 1.1, 'e');
      if (shut < 0.3) set(eyeAt[0] - 0.3, eyeAt[1] - 0.2, 'w');
    }
  }

  // Ash pouring off in sheets (waking): streams down the flanks, clouds at the feet.
  if (pour > 0.02) {
    for (let i = 0; i < 12; i++) {
      const u = i < 6 ? 28 + i * 2.3 : 82 + (i - 6) * 2.6;
      const t0 = top(u);
      const run = (hash(i, 9) * 0.7 + pour * 1.3) % 1;
      const v0 = lerp(t0, GROUND - 2, run * 0.8);
      ln(u + (i < 6 ? -1 : 1) * run * 3, v0, u + (i < 6 ? -1 : 1) * run * 4, v0 + 3 + pour * 3, hash(i, 2) < 0.5 ? 'G' : 'W', 1);
    }
    for (const [u, dir] of [[26, -1], [98, 1]]) {
      ell(u + dir * pour * 4, GROUND - 1, 3 + pour * 6, 1.6 + pour * 2.2, 'g');
      ell(u + dir * pour * 4 - 1, GROUND - 2.2, 2 + pour * 4, 1 + pour * 1.2, 'G', 'g');
    }
  }
  // Ash flying off it (hit, or shaking it off).
  if (puff > 0.02) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI - Math.PI;
      const r = 6 + puff * 10 + hash(i, 5) * 6;
      const u = CX + Math.cos(a) * (RX * 0.7 + r * 0.6);
      const v = top(CX) + 8 + Math.sin(a) * r * 0.8;
      set(u, v, i % 3 ? 'G' : 'W');
    }
  }
  return p.rows();
}

// --- The battle picture: 69x52, drawn at twice its size. ---
const B = (pose) => draw(pose, 0.62);
const FLASH = (rows) => flash(rows, 'w', 'k');
// A slow blink across frames i (of a loop of n): half, shut, half.
const blinkAt = (i, at) => (i === at || i === at + 2 ? 0.5 : i === at + 1 ? 1 : 0);

const idle = (look) => loop(12, (t, i) => B({ ...look, breath: rise(t), sway: swing(t), blink: blinkAt(i, 7) }), 5);
const windup = (look) => ({
  fps: 7,
  frames: [
    ...ease(4, (k, i) => B({ ...look, stamp: k, lift: -0.08 * k, sway: 0.3 * k }), out),
    B({ ...look, stamp: 0, shake: 0.6, sway: -0.6, puff: look.ash > 0.5 ? 0.4 : 0 }),
    B({ ...look, stamp: 0, shake: -0.4, sway: 0.4 }),
    B({ ...look, stamp: 0, sway: -0.2 }),
  ],
});
const hurt = (look) => ({
  fps: 12,
  frames: [
    FLASH(B({ ...look, recoil: 2, head: 0.45, blink: 1, puff: 1 })),
    B({ ...look, recoil: 2, head: 0.45, blink: 1, puff: 0.8 }),
    B({ ...look, recoil: 1, head: 0.7, blink: 0.5, puff: 0.4 }),
    B({ ...look, recoil: 0.4, head: 0.9 }),
  ],
});
const BURIED = { ash: 1, bloom: 0 };
const BLOOMED = { ash: 0.1, bloom: 1 };

// Beaten: its head comes in slowly, the legs fold under, it lies down. The garden stands.
const deathFrames = [
  ...ease(5, (k) => B({ ...BLOOMED, head: 1 - 0.7 * k, lift: -0.15 * k, lids: 0.6 * k, sway: 0.3 * k }), inOut),
  ...ease(6, (k) => B({ ...BLOOMED, head: 0.3 - 0.3 * k, lids: 0.6 + 0.4 * k, sink: k, legsIn: k, sway: 0.3 - 0.5 * k }), inn),
  B({ ...BLOOMED, head: 0, sink: 1, legsIn: 1, blink: 1, sway: 0.1 }),
];
export const BARROW_TORTOISE_DEATH_LAST = deathFrames[deathFrames.length - 1];

export const BARROW_TORTOISE_SPRITE = B({ ...BURIED });
export const BARROW_TORTOISE_BLOOM_SPRITE = B({ ...BLOOMED });

export const BARROW_TORTOISE_ANIM = {
  chips: ['#b9b4ac', '#76614a', '#4e7a2e', '#b8321f'],
  idle: idle(BURIED),
  windup: windup(BURIED),
  hurt: hurt(BURIED),
  death: { fps: 6, frames: [...deathFrames, ...held(BARROW_TORTOISE_DEATH_LAST, 3)] },
  // Spared: the head comes all the way out and lifts; slow, soft eyes.
  spared: {
    fps: 5,
    frames: [
      ...ease(6, (k, i) => B({ ...BLOOMED, head: 1, lift: 0.22 * k, lids: 0.4 * k, sway: swing(i / 6) * 0.5 }), inOut),
      B({ ...BLOOMED, head: 1, lift: 0.22, lids: 0.4, blink: 1 }),
      ...held(B({ ...BLOOMED, head: 1, lift: 0.22, lids: 0.4 }), 3),
    ],
  },
  // As it arrives (its entrance): up out of the ash it lay under, the ash
  // pouring off, legs unfolding, and last of all its head coming out.
  intro: {
    fps: 8,
    frames: [
      ...ease(5, (k) => B({ ...BURIED, sink: 1 - 0.5 * k, legsIn: 1 - k, head: 0, pour: 0.4 + 0.6 * k, blink: 1 }), out),
      ...ease(5, (k) => B({ ...BURIED, sink: 0.5 - 0.5 * k, head: k, lids: 0.6 - 0.6 * k, pour: 1 - 0.8 * k, sway: 0.5 * (1 - k) }), inOut),
      ...held(B({ ...BURIED }), 2),
    ],
  },
};

export const BARROW_TORTOISE_BLOOM_ANIM = {
  chips: ['#f2c230', '#e2452a', '#4e7a2e', '#b8321f'],
  idle: idle(BLOOMED),
  windup: windup(BLOOMED),
  hurt: hurt(BLOOMED),
  death: BARROW_TORTOISE_ANIM.death,
  spared: BARROW_TORTOISE_ANIM.spared,
  // IN FLOWER starts: it shakes the ash off, side to side, and the garden opens.
  intro: {
    fps: 9,
    frames: [
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => B({
        ash: lerp(1, 0.1, i / 7), bloom: i < 4 ? 0 : (i - 3) / 4, shake: [1.2, -1.2, 1.4, -1.4, 1, -0.8, 0.5, 0][i], puff: i < 6 ? 1 - i / 8 : 0, blink: i < 3 ? 1 : 0, sway: [1, -1, 1, -1, 0.6, -0.4, 0.2, 0][i],
      })),
      ...held(B({ ...BLOOMED }), 2),
    ],
  },
};

// --- Its overworld self (85x64), every clip the same canvas. ---
const O = (pose) => draw(pose, 0.76);
const mirror = (rows) => rows.map((row) => [...row].reverse().join(''));
const frames = (list) => Object.fromEntries(list.map((rows, i) => [`f${i + 1}`, rows]));
const MOUND = { sink: 1, legsIn: 1, head: 0, bury: 1, ash: 1, bloom: 0, blink: 1 };

// Asleep under the ash as a garden mound: the beans stir, a slow breath lifts the ash.
export const BARROW_TORTOISE_OW_MOUND_SPRITES = frames(loop(4, (t) => O({ ...MOUND, breath: rise(t), sway: 0.45 * swing(t) })).frames);

// Waking (played once): the mound heaves, the ash pours off in sheets, the
// head comes out from under the front, and the shell rises on its legs.
const riseFrames = [
  ...ease(4, (k, i) => O({ ...MOUND, breath: [0, 1, 0.3, 1.6][i], sway: [0, 0.6, -0.4, 0.8][i], pour: k * 0.3 }), inOut),
  ...ease(6, (k) => O({ ...MOUND, bury: 1 - k, pour: 0.3 + 0.7 * k, head: 0.35 * k, blink: k > 0.6 ? 0 : 1, lids: 0.6, sway: 0.5 - k }), inOut),
  ...ease(7, (k) => O({ sink: 1 - k, legsIn: Math.max(0, 1 - k * 1.8), head: 0.35 + 0.65 * k, lift: 0.1 * Math.sin(Math.PI * k), ash: 1, pour: 1 - k * 0.9, lids: 0.5 - 0.4 * k, sway: -0.5 + 0.5 * k }), inOut),
  O({ ash: 0.95, pour: 0.05, lids: 0.1, sway: 0.2 }),
  ...held(O({ ash: 0.95, sway: 0 }), 2),
];
export const BARROW_TORTOISE_OW_RISE_SPRITES = frames(riseFrames);

// Standing: a slow blink, the garden swaying.
export const BARROW_TORTOISE_OW_STAND_SPRITES = frames(loop(4, (t, i) => O({ ash: 0.95, breath: rise(t), sway: 0.5 * swing(t), blink: i === 2 ? 1 : 0 })).frames);

// Beaten or calmed: it lowers itself, pulls its head half in, and lies down.
const settleFrames = [
  ...ease(5, (k) => O({ ash: 0.95, head: 1 - 0.35 * k, lift: -0.12 * k, lids: 0.5 * k, sink: 0.35 * k }), inOut),
  ...ease(5, (k) => O({ ash: 0.95, head: 0.65 - 0.25 * k, lids: 0.5 + 0.3 * k, sink: 0.35 + 0.65 * k, legsIn: 0.8 * k }), out),
  ...held(O({ ash: 0.95, head: 0.4, lids: 0.8, sink: 1, legsIn: 0.8 }), 2),
];
export const BARROW_TORTOISE_OW_SETTLE_SPRITES = frames(settleFrames);

// A slow plod to the right.
export const BARROW_TORTOISE_OW_WALK_R_SPRITES = frames(loop(6, (t) => mirror(O({ ash: 0.95, walk: t, sway: 0.4 * swing(t, 2), lift: 0.04 * swing(t, 2) }))).frames);

// --- Room props (props.js spreads these in): the mound, and its water dish. ---
const colors = new Map();
const propPalette = {};
// (Characters in their own block of the prop palette, so nothing else's clash.)
function char(hex) {
  if (!colors.has(hex)) {
    const c = String.fromCharCode(0x9200 + colors.size);
    colors.set(hex, c);
    propPalette[c] = hex;
  }
  return colors.get(hex);
}
const toProp = (rows, pal) => rows.map((row) => [...row].map((ch) => (ch === '.' ? '.' : char(pal[ch]))).join(''));

// The children's water dish: a chipped enamel dish, its rim painted with a name you
// can't read from here (PARSNIP, close to). A drop of grey water in the bottom.
function dish() {
  const pal = { k: '#120c1c', a: '#e8e4da', A: '#c8c2b4', b: '#3a5aa8', x: '#2a2622', r: '#b8321f', g: '#8b8782', G: '#6e7a80' };
  const p = new Pix(14, 7);
  p.ellipse(6.5, 3.5, 6, 2.6, 'b');
  p.ellipse(6.5, 3.4, 5, 1.8, 'a', 'b');
  p.ellipse(6.5, 3.8, 3.4, 1, 'G', 'a');
  // The painted name along the front of the rim.
  for (const x of [3, 4, 6, 7, 9, 10]) p.set(x, 5, 'r');
  // Chips knocked out of the enamel, and a little ash.
  p.set(1, 3, 'x');
  p.set(11, 2, 'x');
  p.set(12, 4, 'x');
  p.set(8, 2, 'g');
  p.set(4, 2, 'A');
  p.outline('k');
  return toProp(p.rows(), pal);
}

export const BT_PALETTE_EXTRA = propPalette;
export const BT_PROP_SPRITES = {
  // The first frame of barrow_tortoise_ow_mound, so the scene's actor takes over from it seamlessly.
  bt_mound: toProp(BARROW_TORTOISE_OW_MOUND_SPRITES.f1, BARROW_TORTOISE_PALETTE),
  bt_dish: dish(),
};
export const BT_FOOTPRINTS = { bt_mound: 5, bt_dish: 1 };
