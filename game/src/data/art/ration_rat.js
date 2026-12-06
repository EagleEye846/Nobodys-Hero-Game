import { Pix, flash, crumble } from './ch5Kit.js';
import { loop, ease, held, rise, swing, out, inOut, back, lerp } from './animKit.js';

// (draft) The RATION RAT, 50x38, facing left: a big grey rat sitting up on its
// haunches like a sentry, ash in its fur, wearing an army ration tin for a
// helmet. The lid has been peeled half back and bent up into a peak, and one
// ear pokes out through a hole punched in the side. It holds a bent fork like
// a pike. It guards Cinderford's stores, which nobody will ever eat, and it
// takes the job very seriously. Idle, it sits up straight, sniffs, its tail
// curls and uncurls, and now and then it straightens its tin; before an
// attack it drops low, fork forward, tail lashing; hit, the tin rings and
// slips over its eyes; beaten, it sags and the tin falls off; spared, it sits
// back, takes the tin off and holds it in its paws.
// Drawn in code (see ch5Kit.js), timed with animKit.js.
export const RATION_RAT_PALETTE = {
  k: '#0e0b0a',
  f: '#3a3430',
  F: '#5a504a',
  u: '#8a7e74',
  b: '#b0a496',
  g: '#a9a49c',
  p: '#b87a7a',
  P: '#e0a4a0',
  n: '#e86a7a',
  e: '#16100e',
  y: '#f6f0e4',
  o: '#4e5a30',
  O: '#76864a',
  i: '#b8b6a6',
  I: '#e4e2d4',
  l: '#9a3a26',
  m: '#7a7468',
  M: '#c8c2b4',
};

const W = 50;
const H = 38;

// pose:
//   crouch   0..1 dropped low, ready to spring (windup)
//   sniff    0..1 nose twitched up
//   tail     -1..1 the tail curled in (−) or flicked out (+)
//   tilt     px the tin has slipped forward over its eyes (0..3)
//   fork     radians the fork leans forward from upright
//   eye      'on' | 'squint' | 'x' | 'soft' | 'shut'
//   breathe  0..1 the chest swells
//   recoil   px thrown back (hurt)
//   tin      false once the tin is off its head (beaten / spared)
//   held     the tin is held in its paws instead (spared)
//   slump    0..1 sagged forward (beaten)
function drawRat(pose = {}) {
  const {
    crouch = 0, sniff = 0, tail = 0, tilt = 0, fork = 0.12, eye = 'on', breathe = 0, recoil = 0, tin = true, held: inPaws = false, slump = 0,
  } = pose;
  const g = new Pix(W, H);
  const dx = recoil;
  const dy = Math.round(crouch * 4 + slump * 5);
  // The tail first (behind everything): a curve from the rump out to the right.
  const t0 = { x: 38 + dx, y: 33 };
  const t1 = { x: 47 + dx + tail * 1.5, y: 30 - tail * 3 };
  const t2 = { x: 45 + dx - tail * 2, y: 20 - tail * 4 + crouch * 6 };
  for (let i = 0; i <= 24; i++) {
    const s = i / 24;
    const x = (1 - s) * (1 - s) * t0.x + 2 * s * (1 - s) * t1.x + s * s * t2.x;
    const y = (1 - s) * (1 - s) * t0.y + 2 * s * (1 - s) * t1.y + s * s * t2.y;
    const th = lerp(2.6, 1, s);
    g.ellipse(x, y, th / 2, th / 2, s > 0.6 ? 'P' : 'p');
  }
  // Haunches and body, sitting up (or down low).
  const by = 25 + dy;
  g.ellipse(33 + dx, 31 + Math.round(crouch * 2), 9, 6, 'f');
  g.ellipse(29 + dx - crouch * 2, by, 10 + breathe * 0.5, 9.5 - crouch * 1.5, 'f');
  g.ellipse(28 + dx - crouch * 2, by - 1, 8, 8 - crouch * 1.5, 'F');
  // The pale belly.
  g.ellipse(24 + dx - crouch * 2, by + 2, 4.5 + breathe * 0.5, 6 - crouch, 'u');
  g.ellipse(23 + dx - crouch * 2, by + 3, 3, 4, 'b');
  // Feet: a back foot flat on the ground, pink toes.
  g.ellipse(27 + dx, 36, 5, 1.4, 'F');
  g.rect(22 + dx, 36, 3, 1, 'p');
  g.rect(38 + dx, 36, 3, 1, 'p');
  g.ellipse(39 + dx, 35.5, 3, 1.2, 'F');
  // The head: round at the back, a long snout to the left.
  const hx = 18 + dx - crouch * 4 - slump * 2;
  const hy = 14 + dy + Math.round(crouch * 2);
  // The fork, held like a sentry's pike: upright behind its head, the paws
  // round the shaft at its chest; lowered forward (a charge) it's in front.
  const px = hx + 9;
  const py = by;
  const paintFork = () => {
    const len = 26;
    const fx = px + Math.sin(-fork) * 6;
    const fy = py + 8;
    const tx = fx + Math.sin(-fork) * len;
    const ty = fy - Math.cos(fork) * len;
    g.line(fx, fy, tx, ty, 'm');
    g.line(fx + 1, fy, tx + 1, ty, 'M');
    // The tines, one bent.
    const ux = Math.sin(-fork);
    const uy = -Math.cos(fork);
    const nx = -uy;
    const ny = ux;
    for (const off of [-1.6, 0, 1.6]) {
      const bx = tx + nx * off;
      const byy = ty + ny * off;
      const bend = off > 1 ? 1.2 : 0;
      g.line(bx, byy, bx + ux * 4 + nx * bend, byy + uy * 4 + ny * bend, 'M');
    }
    g.line(tx - nx * 1.6, ty - ny * 1.6, tx + nx * 1.6, ty + ny * 1.6, 'm');
  };
  const forkInFront = fork > 0.5;
  if (!inPaws && !forkInFront) paintFork();
  g.ellipse(hx + 2, hy + 1, 7, 6, 'f');
  g.ellipse(hx + 2, hy, 6, 5, 'F');
  g.poly([[hx - 2, hy - 2], [hx - 9, hy + 3 - sniff], [hx - 8, hy + 5 - sniff], [hx - 1, hy + 5]], 'F');
  g.poly([[hx - 4, hy + 3], [hx - 8, hy + 4 - sniff], [hx - 7, hy + 5 - sniff], [hx - 2, hy + 5]], 'u');
  // Cheek and the dark under the jaw.
  g.ellipse(hx + 1, hy + 4, 3, 1.5, 'u');
  g.set(hx + 3, hy + 6, 'f');
  // The ear that pokes out through the hole in the tin (or both ears, the tin off).
  const earY = hy - 5;
  g.ellipse(hx + 5, earY, 2.6, 3, 'F');
  g.ellipse(hx + 5, earY + 0.5, 1.4, 2, 'p');
  if (!tin) {
    g.ellipse(hx + 1, earY + 0.5, 2.4, 2.6, 'F');
    g.ellipse(hx + 1, earY + 1, 1.2, 1.6, 'p');
  }
  // Ash lying on its fur.
  for (const [ax, ay] of [[31, by - 7], [35, by - 3], [27, by - 6], [36, 29], [33, by - 8]]) if (g.get(Math.round(ax + dx), Math.round(ay)) === 'F' || g.get(Math.round(ax + dx), Math.round(ay)) === 'f') g.set(ax + dx, ay, 'g');
  // The forepaws and the fork.
  if (!inPaws) {
    if (forkInFront) paintFork();
    // The paws round the shaft.
    g.ellipse(px - 1 + Math.sin(-fork) * 8, py + 1, 1.6, 1.3, 'P');
    g.ellipse(px + Math.sin(-fork) * 7, py + 4, 1.6, 1.3, 'P');
  } else {
    // Spared: the tin in both paws, held to its chest.
    const cx = hx + 4;
    const cy = by + 1;
    g.rect(cx - 4, cy - 3, 8, 7, 'o');
    g.rect(cx - 4, cy - 3, 8, 1, 'i');
    g.rect(cx - 4, cy + 3, 8, 1, 'i');
    g.rect(cx - 3, cy, 6, 1, 'l');
    g.rect(cx - 3, cy - 2, 1, 5, 'O');
    g.ellipse(cx - 4, cy + 1, 1.5, 1.3, 'P');
    g.ellipse(cx + 4, cy + 1, 1.5, 1.3, 'P');
  }
  // The tin helmet: a squat can on its head, the lid peeled back into a peak,
  // a dent, the old red band of the label, the ear through its hole.
  if (tin) {
    const cx = hx + 1 - Math.round(tilt * 0.6);
    const top = hy - 8 + Math.round(tilt * 0.7);
    g.rect(cx - 5, top, 11, 7, 'o');
    g.rect(cx - 5, top, 11, 1, 'i');
    g.rect(cx - 5, top + 6, 11, 1, 'i');
    g.rect(cx - 4, top + 3, 9, 1, 'l');
    g.rect(cx - 4, top + 1, 1, 5, 'O');
    g.rect(cx - 3, top + 1, 1, 2, 'O');
    g.set(cx + 2, top + 2, 'f');
    g.set(cx + 3, top + 2, 'o');
    // The dent.
    g.set(cx + 1, top + 1, 'O');
    g.set(cx + 2, top + 1, 'k');
    // The peeled lid, bent up and forward like a peak.
    g.line(cx - 5, top, cx - 10, top - 2 + Math.round(tilt * 0.4), 'I');
    g.line(cx - 5, top + 1, cx - 9, top - 1 + Math.round(tilt * 0.4), 'i');
    // Its hole, with the ear coming through (drawn over the tin).
    g.ellipse(hx + 5, earY - 1 + Math.round(tilt * 0.5), 2.2, 2.4, 'F');
    g.ellipse(hx + 5, earY - 0.5 + Math.round(tilt * 0.5), 1.1, 1.5, 'p');
  }
  g.outline('k');
  // The nose (over the outline, pink), and whiskers.
  const nx0 = hx - 9;
  const ny0 = hy + 3 - sniff;
  g.set(nx0, ny0, 'n');
  g.set(nx0, ny0 + 1, 'n');
  g.set(nx0 - 1, ny0, 'n');
  for (const [wx, wy] of [[-3, -1], [-4, 1], [-3, 2]]) g.line(hx - 6, hy + 4 - sniff, hx - 6 + wx, hy + 4 - sniff + wy, 'g');
  // The eye: small, black and shiny, under the tin's rim.
  const ex = hx - 2;
  const ey = hy + 1 + (tin ? Math.max(0, tilt - 2) : 0);
  if (eye === 'on') { g.set(ex, ey, 'e'); g.set(ex + 1, ey, 'e'); g.set(ex, ey - 1, 'y'); }
  else if (eye === 'squint') { g.set(ex - 1, ey, 'e'); g.set(ex, ey, 'e'); g.set(ex + 1, ey, 'e'); }
  else if (eye === 'soft') { g.set(ex, ey + 1, 'e'); g.set(ex + 1, ey, 'e'); g.set(ex - 1, ey, 'e'); }
  else if (eye === 'shut') { g.set(ex, ey, 'f'); g.set(ex + 1, ey, 'f'); }
  else { g.set(ex - 1, ey - 1, 'y'); g.set(ex + 1, ey + 1, 'y'); g.set(ex, ey, 'y'); g.set(ex + 1, ey - 1, 'y'); g.set(ex - 1, ey + 1, 'y'); }
  // Tin over its eyes: the rim covers the eye.
  if (tin && tilt >= 3) { g.rect(hx - 4, hy, 5, 1, 'i'); g.rect(hx - 4, hy + 1, 5, 1, 'o'); }
  return g.rows();
}

export const RATION_RAT_SPRITE = drawRat({});

// (draft) How it moves. Idle (8 a second, 3 s): it sits up straight and
// breathes, its nose twitches twice, its tail curls and uncurls, and halfway
// round it gives its tin a nudge straight. Windup (about 0.8 s): it drops low,
// fork forward, the tail lashes, eyes narrow, then it springs up. Hit: the tin
// rings and slips down over its eyes, and it shoves it back. Beaten: it sags,
// the fork goes down, the tin falls off and rolls away. Spared: it sits back,
// takes off its tin and holds it to its chest.
export const RATION_RAT_ANIM = {
  chips: ['#5a504a', '#76864a', '#b8b6a6', '#e0a4a0'],
  idle: loop(24, (t, i) => drawRat({
    breathe: rise(t),
    sniff: i === 4 || i === 6 || i === 15 ? 1 : 0,
    tail: swing(t, 1) * 0.8,
    fork: 0.12 + swing(t, 1, 1) * 0.04,
    tilt: i >= 10 && i <= 11 ? 1 : 0,
    eye: i === 19 ? 'shut' : 'on',
  }), 8),
  windup: {
    fps: 18,
    frames: [
      ...ease(5, (k) => drawRat({ crouch: k, fork: lerp(0.12, 0.85, k), tail: lerp(0, 1, k), eye: 'squint' }), out),
      ...[1, -1, 1, -1].map((tl) => drawRat({ crouch: 1, fork: 0.85, tail: tl, eye: 'squint', sniff: 1 })),
      ...ease(4, (k) => drawRat({ crouch: lerp(1, 0, k), fork: lerp(0.85, 0.3, k), tail: lerp(1, 0, k), eye: 'on' }), back),
    ],
  },
  hurt: {
    fps: 12,
    frames: [
      flash(drawRat({ recoil: 2, tilt: 3, eye: 'x', fork: -0.1 }), 'y'),
      drawRat({ recoil: 2, tilt: 3, eye: 'x', fork: -0.1 }),
      drawRat({ recoil: 1, tilt: 3, eye: 'x', fork: 0 }),
      drawRat({ recoil: 1, tilt: 2, eye: 'squint', fork: 0.05 }),
      drawRat({ tilt: 1, eye: 'squint', fork: 0.1 }),
      drawRat({ tilt: 0, eye: 'on', fork: 0.12 }),
    ],
  },
  death: {
    fps: 8,
    frames: [
      ...ease(3, (k) => drawRat({ recoil: 2, tilt: 3, eye: 'x', fork: lerp(0.1, -0.3, k) }), out),
      ...ease(5, (k) => drawRat({ slump: k, tilt: 3, eye: 'x', fork: lerp(-0.3, -1.1, k), tail: -k }), inOut),
      ...ease(4, (k) => drawRat({ slump: 1, tin: false, eye: 'shut', fork: -1.1, tail: -1 })),
      ...ease(5, (k) => crumble(drawRat({ slump: 1, tin: false, eye: 'shut', fork: -1.1, tail: -1 }), k * 0.9, false)),
    ],
  },
  spared: {
    fps: 6,
    frames: [
      ...ease(3, (k) => drawRat({ tilt: Math.round(k * 2), eye: 'on', fork: lerp(0.12, -0.2, k) })),
      drawRat({ tin: false, held: true, eye: 'on' }),
      ...loop(12, (t, i) => drawRat({ tin: false, held: true, eye: i % 6 === 5 ? 'shut' : 'soft', breathe: rise(t), tail: swing(t, 1) * 0.5 })).frames,
    ],
  },
};

// For its attacks (src/battle/attacks/ration_rat.js): a little one of it
// running, for the scuttle line (14x8, facing left; two frames).
function smallRat(step) {
  const p = new Pix(14, 8);
  p.ellipse(7, 5, 4.5, 2.4, 'F');
  p.ellipse(3, 4.5, 2.6, 2, 'F');
  p.poly([[1, 3], [-1, 5], [2, 6]], 'F');
  p.ellipse(4, 2.2, 1.2, 1.2, 'p');
  p.line(11, 5, 13, 3 + step, 'p');
  p.set(2 + step, 7, 'P');
  p.set(9 - step, 7, 'P');
  // Its own little tin.
  p.rect(2, 1, 4, 2, 'o');
  p.set(2, 1, 'i');
  p.outline('k');
  p.set(0, 5, 'n');
  p.set(2, 4, 'e');
  return p.rows();
}
export const RATION_RAT_RUN_FRAMES = [smallRat(0), smallRat(1)];
