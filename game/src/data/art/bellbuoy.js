import { Pix, flash, shift, crumble } from './ch5Kit.js';
import { TAU, loop, ease, held, rise, swing as wave, out, inOut, inn, back, lerp } from './animKit.js';

// The BELLBUOY, 36x44: a haunted bell buoy. A red-and-white float with weed
// and barnacles round the waterline, a rusty lattice tower, and in the cage
// at the top a green bronze bell that rings by itself, with two pale lights
// for eyes in its mouth. Nobody has ever seen who rings it. Its battle clips
// (BELLBUOY_ANIM, see `anim` in src/battle/battleScene.js): it rocks on the
// swell and the bell swings; before an attack the bell swings wide and the
// eyes flare; hit, it lurches and flashes; beaten, it tips over and slides
// under, the bell going last; spared, the bell rings one soft, clear note and
// the lamp on top comes on. Drawn from a pose (see src/data/art/ch5Kit.js).
export const BELLBUOY_PALETTE = {
  k: '#1a1c22',
  r: '#c8402e',
  R: '#8a2a22',
  w: '#e8e4d8',
  W: '#b4b0a4',
  i: '#7a5a46',
  I: '#4e382c',
  v: '#4fa882',
  V: '#2e6a58',
  o: '#7ac8a0',
  y: '#e8ffb0',
  Y: '#a8d860',
  g: '#4a7a3a',
  G: '#2e5a2a',
  b: '#d8d0b8',
  l: '#ffe48a',
  L: '#c89a40',
  n: '#6a6e76',
  N: '#40444c',
};

// Poses: rock (px the top leans), swing (bell angle in radians), eyes
// ('glow' | 'flare' | 'dim' | 'dead' | 'happy'), lamp (lit), sink (px the
// whole thing has gone under), tilt (degrees the buoy has tipped, drawn as
// a shear), ring (a little ring-lines flare each side of the bell), weed
// (phase of the weed swaying under the float).
function draw(pose = {}) {
  const { rock = 0, swing = 0, eyes = 'glow', lamp = false, sink = 0, tilt = 0, ring = 0, weed = 0 } = pose;
  const p = new Pix(38, 46);
  const cx = 19;
  const wl = 36 + sink;
  const top = (y) => cx + rock * ((wl - y) / 30) + tilt * ((wl - y) / 30);
  const S = 1.45;

  // The float: a squat red barrel with a white band.
  p.ellipse(cx, wl, 13, 5.6, 'k');
  p.ellipse(cx, wl, 12, 4.8, 'r');
  p.rect(cx - 12, wl - 1, 25, 2, 'w', ['r']);
  p.ellipse(cx + 3, wl + 2, 9, 2, 'R', ['r']);
  p.ellipse(cx - 5, wl - 2.4, 4, 1, 'w', ['r']);
  // The mast and lattice (four struts and cross braces).
  for (const [a, b] of [[-9, -5], [9, 5]]) {
    p.line(cx + a, wl - 2, top(20) + b, 20, 'k', 3);
    p.line(cx + a, wl - 2, top(20) + b, 20, 'i', 1);
  }
  for (const y of [31, 25]) {
    const half = 5 + ((y - 20) / 16) * 4;
    p.line(top(y) - half, y, top(y) + half, y, 'I');
  }
  p.line(top(31) - 8, 31, top(25) + 6, 25, 'I');
  p.line(top(31) + 8, 31, top(25) - 6, 25, 'I');
  // The platform and the bell cage.
  p.rect(top(20) - 9, 19, 19, 2, 'k');
  p.rect(top(20) - 8, 19, 17, 1, 'n');
  p.line(top(20) - 8, 19, top(8) - 2, 3, 'n', 1);
  p.line(top(20) + 8, 19, top(8) + 2, 3, 'n', 1);
  p.line(top(8) - 3, 3, top(8) + 3, 3, 'n');
  // The lamp on top.
  p.ellipse(top(2), 2, 2.2, 2, 'k');
  p.ellipse(top(2), 2, 1.5, 1.3, lamp ? 'l' : 'N');
  if (lamp) { p.set(top(2) - 4, 2, 'l'); p.set(top(2) + 4, 2, 'l'); p.set(top(2), -1, 'l'); }
  // The bell, swinging from its pivot.
  const px = top(14) + 0;
  const py = 4;
  const rot = (x, y) => [px + S * (x * Math.cos(swing) - y * Math.sin(swing)), py + S * (x * Math.sin(swing) + y * Math.cos(swing))];
  const pts = [[-2.5, 0], [2.5, 0], [4.5, 5], [7.5, 9], [-7.5, 9], [-4.5, 5]].map(([x, y]) => rot(x, y));
  const outer = [[-3.5, -1], [3.5, -1], [5.5, 5], [8.8, 10.3], [-8.8, 10.3], [-5.5, 5]].map(([x, y]) => rot(x, y));
  p.poly(outer, 'k');
  p.poly(pts, 'v');
  p.poly([rot(1, 0), rot(2.5, 0), rot(4.5, 5), rot(7.5, 9), rot(3, 9)].map((a) => a), 'V', ['v']);
  const [hx, hy] = rot(-3.5, 3);
  p.line(hx, hy, rot(-5.5, 7)[0], rot(-5.5, 7)[1], 'o');
  // The mouth, the eyes, the clapper.
  const [mx, my] = rot(0, 8.4);
  p.ellipse(mx, my, 6, 1.7, 'k');
  for (const ex of [-3, 3]) {
    const [exx, eyy] = rot(ex, 8.3);
    if (eyes === 'dead') { p.set(exx - 1, eyy - 1, 'W'); p.set(exx + 1, eyy, 'W'); }
    else if (eyes === 'happy') { p.set(exx - 1, eyy, 'y'); p.set(exx, eyy - 1, 'y'); p.set(exx + 1, eyy, 'y'); }
    else if (eyes === 'dim') p.set(exx, eyy, 'Y');
    else {
      p.set(exx, eyy, 'y');
      p.set(exx + 1, eyy, 'y');
      if (eyes === 'flare') { p.set(exx, eyy - 1, 'y'); p.set(exx + 1, eyy - 1, 'Y'); p.set(exx - 1, eyy, 'Y'); p.set(exx + 2, eyy, 'Y'); p.set(exx, eyy + 1, 'Y'); }
    }
  }
  const [cx2, cy2] = rot(0, 12.4);
  p.ellipse(cx2, cy2, 1.6, 1.6, 'k');
  p.ellipse(cx2, cy2, 1, 1, 'L');
  // Ring lines.
  if (ring) {
    for (const s of [-1, 1]) {
      p.line(px + s * 13, 8, px + s * 15, 6, 'y');
      p.line(px + s * 14, 12, px + s * 17, 12, 'y');
      p.line(px + s * 13, 16, px + s * 15, 18, 'y');
    }
  }
  // Weed and barnacles around the waterline.
  for (const [wx, ph] of [[7, 0], [12, 1.3], [24, 0.6], [30, 2]]) {
    p.line(wx, wl + 2, wx + Math.sin(ph + wl + weed) * 1.5, wl + 8 + (wx % 3), 'g', 2);
    p.set(wx, wl + 6, 'G');
  }
  for (const [bx, by] of [[10, wl - 1], [27, wl], [20, wl + 3]]) {
    p.ellipse(bx, by, 1.4, 1, 'b');
    p.set(bx, by, 'W');
  }
  // The water covers what's sunk.
  if (sink) p.rect(0, wl + 3, 38, 12, '.');
  return p.outline('k').rows();
}

// (draft) How it moves, at 8 frames a second. It rides the swell: the float
// lifts and drops a pixel, the whole mast rocks slowly side to side, and the
// bell swings on its pivot a beat behind the rock, like a real pendulum,
// overshooting a little. The weed trails, and its eyes dim once, drowsy.
const IDLE = loop(24, (t, i) => draw({
  rock: wave(t) * 1.2,
  swing: wave(t, 1, -0.9) * 0.24,
  sink: Math.round(wave(t, 1, Math.PI / 2) * 0.6),
  weed: TAU * t,
  eyes: i >= 17 && i <= 19 ? 'dim' : 'glow',
}), 8);

export const BELLBUOY_SPRITE = draw({ rock: -1, swing: -0.18 });

// Windup: it leans way back, the bell swinging up behind, eyes flaring; then
// the swell throws it over and the bell clangs hard to each side, ringing,
// before it settles back to its rocking.
const WINDUP = [
  ...ease(4, (k) => draw({ rock: lerp(0, -2.5, k), swing: lerp(0, -0.6, k), sink: Math.round(k), eyes: k > 0.5 ? 'flare' : 'glow', weed: k }), inOut),
  draw({ rock: -2.5, swing: -0.65, sink: 1, eyes: 'flare', weed: 1.2 }),
  ...ease(3, (k) => draw({ rock: lerp(-2.5, 2, k), swing: lerp(-0.65, 0.75, k), eyes: 'flare', ring: k > 0.6 ? 1 : 0, weed: 1.4 + k }), inn),
  draw({ rock: 2, swing: 0.75, eyes: 'flare', ring: 1, weed: 2.6 }),
  ...ease(3, (k) => draw({ rock: lerp(2, -1.5, k), swing: lerp(0.75, -0.6, k), eyes: 'flare', ring: k > 0.6 ? 1 : 0, weed: 2.8 + k }), inOut),
  draw({ rock: -1.5, swing: -0.6, eyes: 'flare', ring: 1, weed: 4 }),
  ...ease(4, (k) => draw({ rock: lerp(-1.5, 0, k), swing: lerp(-0.6, 0.1, k), eyes: 'glow', weed: 4.2 + k })),
];

// Hurt: knocked over with a flash and a clang, the bell flung the other
// way, then the buoy rights itself in two smaller rocks.
const HURT = [
  flash(shift(draw({ rock: 3, swing: 0.6, eyes: 'dim' }), 2, 0)),
  shift(draw({ rock: 3, swing: -0.2, eyes: 'dim' }), 2, 0),
  shift(draw({ rock: 2, swing: -0.5, eyes: 'dim' }), 2, 0),
  shift(draw({ rock: 0, swing: -0.2 }), 1, 0),
  draw({ rock: -1, swing: 0.25 }),
  draw({ rock: -0.5, swing: 0.15 }),
  draw({ rock: 0, swing: -0.05 }),
];

export const BELLBUOY_ANIM = {
  chips: ['#4fa882', '#c8402e', '#e8e4d8', '#7a5a46'],
  idle: IDLE,
  windup: { fps: 22, frames: WINDUP },
  hurt: { fps: 12, frames: HURT },
  // Beaten: it lists over, the bell swinging loose with one last dull swing,
  // and slides slowly under the water, breaking up as it goes.
  death: {
    fps: 8,
    frames: [
      ...ease(5, (k) => draw({ rock: lerp(0, 4, k), swing: lerp(0, 0.8, k), eyes: 'dead', tilt: lerp(0, 2, k), weed: k }), out),
      ...ease(3, (k) => draw({ rock: 4, swing: lerp(0.8, 0.3, k), eyes: 'dead', tilt: 2, weed: 1 + k })),
      ...ease(3, (k) => draw({ rock: lerp(4, 6, k), swing: lerp(0.3, 1.1, k), eyes: 'dead', tilt: lerp(2, 3.5, k), sink: Math.round(lerp(0, 2, k)), weed: 2 + k })),
      ...ease(6, (k) => draw({ rock: lerp(6, 9, k), swing: lerp(1.1, 1.3, k), eyes: 'dead', tilt: lerp(3.5, 6, k), sink: Math.round(lerp(2, 12, k)), weed: 3 + k }), inn),
      crumble(draw({ rock: 9, swing: 1.3, eyes: 'dead', tilt: 6, sink: 14 }), 0.25),
      crumble(draw({ rock: 9, swing: 1.3, eyes: 'dead', tilt: 6, sink: 15 }), 0.4),
    ],
  },
  // Spared: its lamp comes on, its eyes go happy, and it rings itself softly
  // in long easy swings, a chime at each end.
  spared: {
    fps: 8,
    frames: [
      ...ease(3, (k) => draw({ swing: 0, eyes: k > 0.5 ? 'happy' : 'glow', lamp: k > 0.3 })),
      ...loop(20, (t) => draw({ swing: wave(t) * 0.5, rock: wave(t, 1, -0.6) * 0.8, eyes: 'happy', lamp: true, ring: Math.abs(wave(t)) > 0.92 ? 1 : 0, weed: TAU * t })).frames,
    ],
  },
};
