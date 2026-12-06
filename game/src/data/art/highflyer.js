import { Pix, flash } from './ch5Kit.js';

// HIGHFLYER, the kite that never came down (chapter 6's star guardian, src/data/enemies/highflyer.js).
// (draft, 23 November 2026)
//
// A child's kite about the size of a door, much loved and much mended: a diamond sail of patched linen,
// quartered in faded green and buttercup yellow (the colours of the fields as they were), greyed with a
// hundred years of ash everywhere but the patches, which are things it caught up there: a page of a hymn
// book, a gull feather, a square of somebody's red-check tablecloth. Its face was painted on by a little
// girl, Linnet, so it is the one face in the game drawn the way a child draws: two big round eyes that
// don't match, a wobbly grin with a gap in it, pink circles for cheeks. The star sits like a brooch where
// the two sticks cross, and light has cracked along the sticks from it. A long tail of bows, each a scrap
// of Linnet's things; three are missing (the quest). Its own string, burnt through long ago, dangles from
// the cross, its end a little ember that never goes out.
// Never still: it bobs and swings on the updraft, the tail always moving; slack and fluttering when it's
// upset, snapped taut when it's showing off. No cartoon silliness and nothing creepy: a real toy.
//
// `kite(opts)` draws one frame (as rows, one character a pixel), at any `size` (1 for the battle, about
// 0.55 in the overworld). Each phase of the fight has its own clips (HIGHFLYER_*_ANIM), and the overworld
// clips are the GH_KITE_* animations at the bottom (scenes in the glass spire and in Hearth).

export const HIGHFLYER_PALETTE = {
  k: '#1c1612',
  // the sail's linen: faded field green, buttercup yellow, each with a shade and a light
  g: '#86a46a', G: '#5c7848', h: '#a8c48a',
  y: '#e2c45a', Y: '#b0923a', u: '#f2dc8a',
  // the ash on it
  a: '#8e8a84', A: '#66625c', q: '#b4b0a8',
  // the patches: a hymn-book page (and its lines), a gull feather, red-check tablecloth
  p: '#e8e0c6', P: '#8a806c', f: '#f4f4ee', F: '#9aa2a6', r: '#c44a3e', R: '#8a2e28', w: '#f6f0e4',
  // the sticks, and the light cracked along them
  s: '#9a7a50', S: '#5e4830', l: '#fff0a8', L: '#ffd060',
  // the face, painted by a child: black eyes, white glints, pink cheeks, red grin
  e: '#221a1a', c: '#f0a0a8', m: '#b83440', M: '#7a1e28',
  // the star (the Kite Star Shard)
  x: '#ffffff', z: '#bff4ff', Z: '#4ab8e0',
  // the tail's bows: a sock's stripes, a pinafore's blue check, a yellow ribbon; the string; the ember
  b: '#5a7ab8', B: '#34507e', o: '#ff8a2a', O: '#ffd070', n: '#d8d0bc', N: '#9a9282',
};

const hash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Moods: how the child's painting looks. The paint never moves on its own: the "mood" is the sail
// creasing and the light catching it differently.
//   grin    the painted grin, wide and wobbly, gap tooth
//   wobble  the grin creased into a wobble by the slack sail
//   scared  the sail pulled so the mouth reads as an O, the eyes look small
//   calm    the cloth settled: a soft smile
//   shut    the eyes creased shut (the cloth folded over them), a flat line
export function kite({
  size = 1, tilt = 0, bob = 0, slack = 0, phase = 0, mood = 'grin', glow = 1, cracks = 0,
  tail = 0, torn = 0, fl = false, string = true, starOut = false, w: cw = null, h: ch = null,
} = {}) {
  const W = cw ?? Math.round(64 * size);
  const H = ch ?? Math.round(76 * size);
  const px = new Pix(W, H);
  const k = size;
  // The diamond: top, the cross (the widest), the bottom. In the kite's own frame (u across, v down).
  const TOP = 20 * k;
  const BOT = 36 * k;
  const HALF = 23 * k;
  const cx = W * 0.47;
  const cy = 21 * k + 2 + bob;
  const ca = Math.cos(tilt);
  const sa = Math.sin(tilt);
  const toWorld = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
  const toLocal = (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    return [dx * ca + dy * sa, -dx * sa + dy * ca];
  };
  // How far in from the edge (negative outside). Slack: the edges flutter in.
  const inside = (u, v) => {
    if (v < -TOP || v > BOT) return -1;
    const flutter = slack * (1.2 + Math.sin((v * 0.55) / k + phase * 2.1 + (u > 0 ? 1.7 : 0)) * 1.2) * k;
    const lim = v < 0 ? HALF * (1 + v / TOP) : HALF * (1 - v / BOT);
    // a torn kite has a rip down from the right shoulder
    if (torn && u > 3 * k && u < 6 * k + v * 0.2 && v > -6 * k && v < 16 * k) return -1;
    return lim - Math.abs(u) - flutter;
  };
  // The face, in the kite's frame (a child's painting).
  const eyeL = { u: -8 * k, v: -4 * k, r: 4.2 * k };
  const eyeR = { u: 7.5 * k, v: -3.2 * k, r: 3.3 * k };
  const faceAt = (u, v) => {
    const shut = mood === 'shut';
    const pupil = mood === 'scared' ? 0.45 : 0.62;
    for (const [i, eye] of [eyeL, eyeR].entries()) {
      const d = Math.hypot(u - eye.u, v - eye.v);
      if (shut) {
        if (Math.abs(v - eye.v - Math.sin(((u - eye.u) / eye.r) * 1.4) * k) < 0.7 * k && Math.abs(u - eye.u) < eye.r) return 'e';
        continue;
      }
      if (d <= eye.r) {
        // white with a big black middle and a glint, as a child does it (one looking a bit off)
        const pu = eye.u + (i ? 0.6 : 0.9) * k;
        const pv = eye.v + (i ? -0.3 : 0.4) * k;
        if (Math.hypot(u - pu, v - pv) <= eye.r * pupil) return Math.hypot(u - pu + 1.1 * k, v - pv + 1.1 * k) < 0.9 * k ? 'x' : 'e';
        return d > eye.r - 0.9 ? 'e' : 'w';
      }
    }
    // cheeks: round pink dabs
    if (Math.hypot(u + 12 * k, v - 3 * k) < 2.6 * k || Math.hypot(u - 11.5 * k, v - 4 * k) < 2.4 * k) return 'c';
    // the mouth
    const mu = u / k;
    const mv = v / k;
    if (mood === 'scared') {
      const d = Math.hypot(mu - 0.5, (mv - 9.5) * 1.15);
      if (d < 3.2 && d > 1.8) return 'm';
      if (d <= 1.8) return 'M';
      return null;
    }
    if (mood === 'calm') {
      if (Math.abs(mu) < 6 && Math.abs(mv - (7.5 + (mu * mu) / 18)) < 0.75) return 'm';
      return null;
    }
    if (mood === 'shut') {
      if (Math.abs(mu) < 4.5 && Math.abs(mv - 8.5) < 0.6) return 'm';
      return null;
    }
    // the grin: wide, its bottom lip a wobbly curve, a gap tooth near the middle
    const wob = mood === 'wobble' ? Math.sin(mu * 1.3 + phase * 3) * 1.1 : Math.sin(mu * 0.9) * 0.4;
    const top = 6.4 + wob * 0.4;
    const bottom = 8.2 + (1 - (mu * mu) / 90) * 3.2 + wob;
    if (Math.abs(mu) < 9.5 && mv >= top && mv <= bottom) {
      if (mv < top + 1.6 && !(mu > 0.6 && mu < 2.6)) return 'w';
      return 'm';
    }
    if (Math.abs(mu) < 10 && Math.abs(mv - top + 0.6) < 0.6) return 'M';
    return null;
  };
  // A patch: a page (top right), a feather (low left), the tablecloth (low right). Patches keep their colour.
  const patchAt = (u, v) => {
    const mu = u / k;
    const mv = v / k;
    if (mu > 4 && mu < 13 && mv > -15 && mv < -9) return Math.round(mv) % 2 === 0 && mu > 4 && mu < 10 ? 'P' : 'p';
    if (mu > -14 && mu < -6 && mv > 14 && mv < 24) {
      const along = mu + 14 - (mv - 14) * 0.7;
      if (Math.abs(along) < 1.1) return 'F';
      if (Math.abs(along) < 3.2) return 'f';
    }
    if (mu > 3 && mu < 11 && mv > 19 && mv < 26) return (Math.floor(mu / 2) + Math.floor(mv / 2)) % 2 ? 'r' : 'w';
    return null;
  };
  // The sail, pixel by pixel.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const [u, v] = toLocal(x + 0.5, y + 0.5);
      const d = inside(u, v);
      if (d < 0) continue;
      const yellow = (u < 0) === (v < 0);
      let c = yellow ? 'y' : 'g';
      // light from the top left, the hem darker
      if (d < 1.1) c = yellow ? 'Y' : 'G';
      else if (u < -HALF * 0.35 && v < -TOP * 0.2) c = yellow ? 'u' : 'h';
      // the creases of a slack sail
      if (slack > 0.3 && Math.sin((u * 0.8 - v * 0.6) / k + phase * 4) > 0.86) c = yellow ? 'Y' : 'G';
      const patch = patchAt(u, v);
      if (patch) c = patch;
      else {
        // a hundred years of ash, thick at the bottom, thin on top
        const ash = hash(Math.round((u / k) * 1.3), Math.round((v / k) * 1.3));
        const thick = 0.18 + Math.max(0, v / BOT) * 0.32;
        if (ash < thick) c = ash < thick * 0.35 ? 'A' : 'a';
        else if (ash > 0.985) c = 'q';
      }
      const face = faceAt(u, v);
      if (face) c = face;
      px.set(x, y, c);
    }
  }
  // The sticks: the spine, and the cross-stick at the cross.
  const stick = (u0, v0, u1, v1) => {
    const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 2);
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * i) / n;
      const v = v0 + ((v1 - v0) * i) / n;
      if (faceAt(u, v)) continue;
      const [x, y] = toWorld(u, v);
      // light cracked along the stick, out from the star, further with `cracks`
      const lit = Math.hypot(u, v) < (2 + cracks * 7) * k && hash(Math.round(u), Math.round(v)) < 0.75;
      px.set(x, y, lit ? (hash(Math.round(v), Math.round(u)) < 0.4 ? 'l' : 'L') : (Math.abs(Math.round(u)) + Math.abs(Math.round(v))) % 5 < 1 ? 'S' : 's');
    }
  };
  stick(0, -TOP + 1, 0, BOT - 1);
  stick(-HALF + 1, 0, HALF - 1, 0);
  // The tail: a string off the bottom corner, curving away, bows along it (gaps where three are lost).
  const [bx, by] = toWorld(0, BOT);
  const tailPts = [];
  for (let i = 0; i < 46; i++) {
    const s = i / 45;
    const tx = bx + s * 22 * k + Math.sin(s * 5.4 + tail * 2 + phase) * (2 + s * 5) * k - slack * s * 4 * k;
    const ty = by + s * Math.max(4, H - by - 3) * 0.98;
    tailPts.push([tx, ty]);
    px.set(tx, ty, 'N');
  }
  // the bows: ribbon (yellow), a sock's stripes, the pinafore's check; the gaps are the lost ones
  const BOWS = [[0.16, 'y', 'Y'], [0.3, null], [0.43, 'r', 'w'], [0.56, null], [0.7, 'b', 'B'], [0.83, null], [0.95, 'y', 'u']];
  for (const [s, c1, c2] of BOWS) {
    if (!c1) continue;
    const [tx, ty] = tailPts[Math.round(s * 45)];
    const r = Math.max(1, Math.round(2.2 * k));
    const flap = Math.round(Math.sin(tail * 3 + s * 9) * k);
    px.poly([[tx, ty], [tx - r - 1, ty - r + flap], [tx - r - 1, ty + r + flap]], c1);
    px.poly([[tx, ty], [tx + r + 1, ty - r - flap], [tx + r + 1, ty + r - flap]], c2 ?? c1);
    px.set(tx, ty, 'k');
  }
  // Its own string, burnt through long ago: from the cross, hanging and blowing, an ember at the end.
  if (string) {
    let last = null;
    for (let i = 0; i <= 30; i++) {
      const s = i / 30;
      const sx = cx - s * 20 * k + Math.sin(s * 3 + phase * 1.5) * 3 * k;
      const sy = cy + s * 30 * k + s * s * 6 * k;
      if (sy >= H - 1) break;
      px.set(sx, sy, 'n');
      last = [sx, sy];
    }
    px.set(last[0], last[1], 'o');
    px.set(last[0] - 1, last[1], hash(phase * 7, 3) > 0.5 ? 'O' : 'o');
  }
  px.outline('k');
  // The star at the cross, like a brooch (after the outline, so its points shine over the edge of the sticks).
  const [sx, sy] = toWorld(0, 0);
  if (!starOut) {
    const R = Math.round((1.5 + glow * 0.9) * Math.max(0.6, k));
    px.ellipse(sx, sy, R * 0.6, R * 0.6, 'z');
    px.line(sx - R - 1, sy, sx + R + 1, sy, 'z');
    px.line(sx, sy - R - 1, sx, sy + R + 1, 'z');
    px.set(sx, sy, 'x');
    if (glow > 1.5) {
      px.set(sx + 1, sy, 'x');
      px.set(sx, sy + 1, 'x');
      px.set(sx - R - 2, sy, 'Z');
      px.set(sx + R + 2, sy, 'Z');
    }
  } else {
    px.ellipse(sx, sy, 1.2, 1.2, 'S');
  }
  const rows = px.rows();
  return fl ? flash(rows, 'w', 'k') : rows;
}

// Every frame's bob and swing: up and down on the updraft, the tail always going.
const SWING = [[0, 0], [-1, 0.05], [-2, 0.08], [-1, 0.04], [0, -0.02], [1, -0.06], [1, -0.03], [0, 0.02]];
const clip = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// LOOK AT ME (phase 1): showing off. Sail taut, the grin wide, swinging.
const LOOK = clip(8, (i) => kite({ bob: SWING[i][0], tilt: SWING[i][1] * 1.6, phase: i * 0.8, tail: i * 0.8, mood: 'grin', glow: 1 }));
// THE HIGH WIND (phase 2): the star wakes; the light runs down the sticks; it leans into the wind.
const WIND = clip(8, (i) => kite({ bob: SWING[i][0] * 2, tilt: -0.18 + SWING[i][1] * 2.4, phase: i * 0.8, tail: i * 1.1, mood: i % 4 === 2 ? 'wobble' : 'grin', glow: 2, cracks: 1.4, slack: 0.15 }));
// DON'T TAKE ME DOWN (phase 3): it panics. The sail goes slack and flutters, the painted grin wobbles,
// it tumbles and climbs and tumbles.
const PANIC = clip(8, (i) => kite({ bob: [0, 3, 5, 2, -2, -3, 0, 2][i], tilt: [0.25, 0.5, 0.2, -0.3, -0.55, -0.2, 0.15, 0.4][i], phase: i * 1.3, tail: i * 1.6, mood: i % 3 === 1 ? 'scared' : 'wobble', glow: 2.5, cracks: 2.2, slack: 1 }));

const windup = (base) => ({
  fps: 9,
  frames: [
    kite({ ...base, bob: -2, tilt: -0.25 }),
    kite({ ...base, bob: -4, tilt: -0.4, glow: (base.glow ?? 1) + 1 }),
    kite({ ...base, bob: 1, tilt: 0.3, glow: (base.glow ?? 1) + 1 }),
  ],
});
const hurt = (base) => ({
  fps: 10,
  frames: [
    kite({ ...base, bob: 2, tilt: 0.3, slack: 1, mood: 'scared', fl: true }),
    kite({ ...base, bob: 3, tilt: 0.35, slack: 1.2, mood: 'scared' }),
    kite({ ...base, bob: 1, tilt: 0.12, slack: 0.6 }),
  ],
});
// Beaten: the string burns through and it comes down, rocking, flat; the star out. Spared: it settles,
// calm, glowing softly.
const DEATH = [
  kite({ bob: 3, tilt: 0.4, slack: 1, mood: 'scared', glow: 1 }),
  kite({ bob: 7, tilt: -0.3, slack: 1.4, mood: 'shut', glow: 0.5, torn: 1 }),
  kite({ bob: 10, tilt: 0.12, slack: 1.6, mood: 'shut', glow: 0, starOut: true, torn: 1, string: false }),
];
const SPARED = [
  kite({ bob: 1, tilt: 0.05, mood: 'calm', glow: 1.5 }),
  kite({ bob: 2, tilt: 0, mood: 'calm', glow: 1 }),
  kite({ bob: 3, tilt: -0.04, mood: 'shut', glow: 0.5 }),
];

export const HIGHFLYER_SPRITE = LOOK[0];
export const HIGHFLYER_ANIM = {
  chips: ['#86a46a', '#e2c45a', '#8e8a84', '#fff0a8'],
  idle: { fps: 6, frames: LOOK },
  windup: windup({ mood: 'grin', glow: 1 }),
  hurt: hurt({ glow: 1 }),
  death: { fps: 3, frames: DEATH, holds: [2, 2, 5] },
  spared: { fps: 3, frames: SPARED, holds: [2, 2, 5] },
  intro: { fps: 6, frames: [kite({ bob: -6, tilt: -0.5, fl: true }), kite({ bob: -3, tilt: 0.3, glow: 2 }), kite({ bob: 0, tilt: 0 })] },
};
export const HIGHFLYER_WIND_SPRITE = WIND[0];
export const HIGHFLYER_WIND_ANIM = {
  chips: HIGHFLYER_ANIM.chips,
  idle: { fps: 7, frames: WIND },
  windup: windup({ mood: 'grin', glow: 2, cracks: 1.4 }),
  hurt: hurt({ glow: 2, cracks: 1.4 }),
  death: HIGHFLYER_ANIM.death,
  spared: HIGHFLYER_ANIM.spared,
  intro: { fps: 7, frames: [kite({ glow: 3, cracks: 1.4, fl: true }), kite({ glow: 3, cracks: 1.4, tilt: -0.3 }), WIND[0]] },
};
export const HIGHFLYER_PANIC_SPRITE = PANIC[0];
export const HIGHFLYER_PANIC_ANIM = {
  chips: ['#86a46a', '#e2c45a', '#8e8a84', '#fff0a8', '#ff8a2a'],
  idle: { fps: 9, frames: PANIC },
  windup: windup({ mood: 'scared', glow: 2.5, cracks: 2.2, slack: 1 }),
  hurt: hurt({ glow: 2.5, cracks: 2.2 }),
  death: HIGHFLYER_ANIM.death,
  spared: HIGHFLYER_ANIM.spared,
  intro: { fps: 8, frames: [kite({ mood: 'scared', slack: 1.4, tilt: 0.6, fl: true }), kite({ mood: 'scared', slack: 1.2, tilt: -0.5, bob: 4 }), PANIC[0]] },
};
export const HIGHFLYER_DEATH_LAST = DEATH[2];

// Its finale (HIGHER THAN EVER, attacks/highflyerFinale.js): still for the first time, then climbing,
// tilted hard, glowing; spent at the end, falling like a leaf.
export const HIGHFLYER_FINALE = {
  still: [kite({ mood: 'grin', glow: 2.5, cracks: 2, tilt: 0 })],
  climb: clip(4, (i) => kite({ mood: i % 2 ? 'grin' : 'wobble', glow: 3, cracks: 2.6, tilt: -0.45 + (i % 2) * 0.08, bob: -(i % 2), tail: i * 1.7, phase: i, slack: 0.2 })),
  spent: [
    kite({ mood: 'calm', glow: 1, tilt: 0.35, slack: 0.8, string: false }),
    kite({ mood: 'shut', glow: 0.6, tilt: -0.3, slack: 1, string: false }),
    kite({ mood: 'shut', glow: 0.4, tilt: 0.2, slack: 1.1, string: false }),
  ],
};

// --- The overworld: smaller (scenes at the spire's lip and in Hearth). ---
const OW = { size: 0.55, w: 40, h: 46 };
const frames = (n, f) => Object.fromEntries(clip(n, (i) => [`f${i}`, f(i)]));
export const GH_KITE_PALETTE = HIGHFLYER_PALETTE;
// Up on the wind, showing off.
export const GH_KITE_FLY_SPRITES = frames(6, (i) => kite({ ...OW, bob: [0, -1, -2, -1, 0, 1][i], tilt: [0, -0.08, -0.12, -0.06, 0.04, 0.06][i], tail: i, phase: i * 0.9 }));
// Snatching the string: hauled down, flustered.
export const GH_KITE_HAUL_SPRITES = frames(4, (i) => kite({ ...OW, bob: [0, 2, 1, 3][i], tilt: [0.3, -0.25, 0.2, -0.15][i], slack: 0.8, mood: i % 2 ? 'grin' : 'wobble', tail: i * 2, phase: i }));
// Scared of the ground (as it's hauled down to the lip).
export const GH_KITE_SCARED_SPRITES = frames(4, (i) => kite({ ...OW, bob: [0, 1, 0, -1][i], tilt: [0.2, -0.2, 0.25, -0.15][i], slack: 1.1, mood: 'scared', tail: i * 2, phase: i * 1.3 }));
// Calm, held (spared).
export const GH_KITE_CALM_SPRITES = frames(4, (i) => kite({ ...OW, bob: [0, 1, 1, 0][i], tilt: 0.03 * (i % 2 ? 1 : -1), mood: 'calm', tail: i * 0.6, phase: i * 0.6, glow: 1 }));
// Calm, the star given up (spared, after; and at home in Hearth).
export const GH_KITE_DARK_SPRITES = frames(4, (i) => kite({ ...OW, bob: [0, 1, 1, 0][i], tilt: 0.03 * (i % 2 ? 1 : -1), mood: 'calm', tail: i * 0.6, phase: i * 0.6, starOut: true, string: false }));
// Torn on the warm glass (beaten).
export const GH_KITE_TORN_SPRITES = frames(4, (i) => kite({ ...OW, bob: 2, tilt: 1.2 + (i % 2) * 0.04, mood: 'shut', torn: 1, slack: 1.2, starOut: i > 1, string: false, tail: i * 0.3 }));
// Further off, through the quiet bulb's pane.
export const GH_KITE_FAR_SPRITES = frames(6, (i) => kite({ size: 0.32, w: 24, h: 28, bob: [0, -1, -1, 0, 1, 1][i], tilt: [0, -0.1, -0.14, -0.05, 0.05, 0.08][i], tail: i, phase: i, string: false }));
// A tiny glint high in the smoke, now and then (the open-sky rooms' hint, and the hollow's).
export const GH_KITE_GLINT_SPRITES = frames(6, (i) => kite({ size: 0.16, w: 12, h: 14, tilt: [0, 0.1, 0.15, 0.1, 0, -0.08][i], bob: 0, string: false, glow: 0.4 }));
