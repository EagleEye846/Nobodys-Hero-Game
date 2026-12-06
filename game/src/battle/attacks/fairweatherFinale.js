import { defineBulletArt, Shot } from '../projectiles.js';
import { makeSprite } from '../../engine/sprite.js';
import { art } from '../../data/art/ch5Kit.js';
import { music, sfx } from '../../audio/music.js';
import { textFile } from '../../engine/textLoader.js';
import { FAIRWEATHER_ARM, FAIRWEATHER_PALETTE } from '../../data/art/fairweather.js';
import { Deck, songClock } from '../fairweatherDeck.js';

// MADAM FAIRWEATHER's finale, THE LAST DANCE (fwLastDance, her chaos phase's `finale` in
// src/data/enemies/fairweather.js): once, when she's nearly beaten, she throws the whole party
// at you at once, one last time, and it is the hardest minute of the fight (22 November 2026,
// draft). The box tears open over the whole stage for all of it; fairweatherStage.js draws her
// and the stage from `box.tear.fairweather`, written here every frame.
//
//   THE OPENING: the music stops for half a second. She takes hold of her own open arm (the
//      one she tore off the bowsprit to catch her tiara) and pulls it off at the shoulder peg.
//      The song slams back in at its biggest part ('chaos'), the box tears open, and she says
//      it ([finale foe]).
//   1. LAST DANCE (bars 2-16 of 'chaos'): her arm is the hand of a clock, pivoting from the
//      middle of the stage, and it beats time: on each bar's ONE it ticks round (its next place
//      shows dotted first), later on every beat, and once it turns back the other way. The
//      ballroom goes round as a carousel round it: a ring of gilt chairs, roses and streamers
//      with two gaps, turning; later quicker and tighter, and the ring throws roses inward.
//   2. THE WALTZ (bars 16-29): SHE LEADS. YOUR SHADOW IS HER DANCE PARTNER: it only steps on
//      her beat, ONE two three, one step a beat the way you hold (fairweatherDeck.js, the Deck's
//      dance rule, as her old waltz). Taught gently: two bars with only chalk footprints and her
//      counting, then slow rows of gilt chairs with a gap, then rows of masked dancers from both
//      sides, then ring-a-roses closing round you (step out through the gap).
//   3. THE CROWN (bars 29-44): the star-tiara blazes and she throws it like a discus. It flies
//      at you, bounces off the walls and comes back to her like a boomerang, with hoops of
//      starlight flying the same path behind it (its whole path shows dotted first). Then
//      MIDNIGHT: first the clock face's rim closes in from the walls (be inside it); then, on
//      the song's own clock (bars 36-40, a stroke a beat), twelve ship's-bell
//      strikes, each a ring of light out from the middle with one gap, the gaps climbing the
//      clock face twenty minutes a stroke, from VIII up to XII (or from IIII). Walk up
//      the clock with them (near the middle it's an easy walk; out at the walls, too far).
//   4. ONE MORE SONG (the song starts over, 'chaos' again): the whole party congas through in
//      one long snaking line, wall to wall (ghost deckhands, coins, bunting and glasses), down
//      the stage and back up it, with ONE gap (a deckhand with a lantern either side of it).
//      On the very last beat her arm slams down where you stand (its shadow shows first).
//   THE END OF IT: the music stops; she sags, spent, the tiara slipping, and says one more
//      thing ([finale_spent foe]); the song comes back quietly (her star's calm, 'spin').
//
// About a minute. Everything warns before it can hurt (dotted, blinking or fading in), hits
// harder than her chaos phase (DMG, about 1.2 times its 158), and moves itself as a pure
// function of its own age (`drives`), so tools/dodgeCheck.html's bot can read it ahead as a
// player does (in the waltz, through the Deck's simState/advance). The big set pieces (the
// arm, the tiara, the rings, the lines) are Things, not Shots, so nothing can parry them away.

const TAU = Math.PI * 2;
const BEAT = 1 / 3;
const ease = (k) => {
  const u = Math.min(1, Math.max(0, k));
  return u * u * (3 - 2 * u);
};
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}

// Her chaos phase hits for 158; this about 1.2 times that.
const DMG = 192;
// The box, torn open over the whole stage.
const WIDE = { x: 4, y: 4, w: 312, h: 156 };
const MID = { x: WIDE.x + WIDE.w / 2, y: WIDE.y + WIDE.h / 2 };
const OPEN = 0.45;
// The music: stopped for half a second, then 'chaos' (bar 1 starts here, a bar a second).
const SLAM = 0.45;
const bar = (n) => SLAM + n;
// The parts, in bars of 'chaos'.
const P1 = bar(2);
const P1_END = bar(16);
const P2 = bar(16);
const P2_END = bar(29);
const P3 = bar(29);
const MIDNIGHT = bar(36);
const P4 = bar(44); // 'chaos' again from its start: one more song
const SLAMDOWN = P4 + 11; // the last beat
// (draft, 23 Nov 2026: 0.55 before, which stopped the song between beats; now on the bar's third beat.)
const CRASH = SLAMDOWN + 2 * BEAT;
const END = CRASH + 4.8;

// The panel's lines, part by part ([deck_hint: finale_...] in her text).
const HINTS = [
  [P1, P1 + 4, 'finale_carousel'],
  [P2, P2_END, 'finale_waltz'],
  [P3 + 0.2, P3 + 3, 'finale_crown'],
  [MIDNIGHT - 3.0, MIDNIGHT + 3.4, 'finale_midnight'],
  [P4, P4 + 3, 'finale_conga'],
];

// ---------------------------------------------------------------------------
// Art

const P = {
  k: '#140c10', d: '#2c1a14', h: '#8a5a34', H: '#5a3624', l: '#c8905a', L: '#ecc690',
  g: '#e8c060', G: '#9a7220', s: '#bff4ff', S: '#4ab8e0', w: '#ffffff', m: '#ff9ae0', M: '#b04a98',
  r: '#c03a48', R: '#7a1c28', y: '#fff0a8', c: '#f2ead8', C: '#c8b890', f: '#e8f6f4', F: '#9ccac8',
  b: '#3a7a98', B: '#1e4a66', e: '#5a9a7a', E: '#2e6a54', v: '#d8f0ff', V: '#8ab0c8',
};
// A gilt ballroom chair, its seat red velvet.
defineBulletArt('fwFinChair', {
  frames: [art(11, 13, (p) => {
    p.rect(2, 0, 7, 1, 'g'); p.rect(2, 0, 1, 7, 'G'); p.rect(8, 0, 1, 7, 'G');
    p.rect(3, 1, 5, 5, 'r'); p.rect(3, 1, 5, 1, 'R');
    p.rect(1, 7, 9, 2, 'r'); p.rect(1, 7, 9, 1, 'g');
    p.rect(1, 9, 1, 4, 'G'); p.rect(9, 9, 1, 4, 'G'); p.rect(3, 9, 1, 3, 'G'); p.rect(7, 9, 1, 3, 'G');
    p.set(5, 3, 'm');
  })],
  palette: P,
  radius: 5,
});
// A rose, thrown: a red bloom, two leaves.
defineBulletArt('fwFinRose', {
  frames: [
    art(9, 9, (p) => { p.ellipse(4, 3.5, 3, 2.6, 'r'); p.set(4, 3, 'R'); p.set(3, 2, 'm'); p.line(4, 6, 4, 8, 'E'); p.set(3, 7, 'e'); p.set(5, 6, 'e'); }),
    art(9, 9, (p) => { p.ellipse(4, 3.5, 3, 2.6, 'r'); p.set(5, 3, 'R'); p.set(4, 2, 'm'); p.line(4, 6, 3, 8, 'E'); p.set(5, 7, 'e'); p.set(2, 6, 'e'); }),
  ],
  palette: P,
  radius: 3.4,
  frameSeconds: 0.2,
  spin: 3,
});
// A loop of party streamer, pink and gold.
defineBulletArt('fwFinStreamer', {
  frames: [
    art(9, 11, (p) => { p.line(4, 0, 6, 3, 'm'); p.line(6, 3, 2, 6, 'g'); p.line(2, 6, 6, 9, 'm'); p.set(5, 10, 'M'); }),
    art(9, 11, (p) => { p.line(5, 0, 2, 3, 'm'); p.line(2, 3, 6, 6, 'g'); p.line(6, 6, 2, 9, 'm'); p.set(3, 10, 'M'); }),
  ],
  palette: P,
  radius: 4,
  frameSeconds: 0.16,
});
// A ghost deckhand dancing the conga: pale, a striped shirt, hands on the shoulders in front.
const deckhand = (k, lamp) => art(11, 14, (p) => {
  p.ellipse(5, 3, 3, 3, 'v'); p.set(4, 3, 'B'); p.set(6, 3, 'B'); p.set(5, 5, 'V');
  p.rect(2, 6, 7, 5, 'v');
  for (const y of [7, 9]) p.rect(2, y, 7, 1, 'b');
  p.line(1, 7, 0, 8 + k, 'v'); p.line(9, 7, 10, 6 + k, 'v');
  p.line(3, 11, 2 + k, 13, 'V'); p.line(7, 11, 8 - k, 13, 'V');
  if (lamp) { p.rect(9, 1, 2, 3, 'y'); p.set(10, 0, 'G'); p.set(9, 4, 'G'); }
});
defineBulletArt('fwFinDeckhand', { frames: [deckhand(0, false), deckhand(1, false)], palette: P, radius: 5, frameSeconds: 0.17 });
defineBulletArt('fwFinLamp', { frames: [deckhand(0, true), deckhand(1, true)], palette: P, radius: 5, frameSeconds: 0.17 });
// A champagne glass, fizzing.
defineBulletArt('fwFinGlass', {
  frames: [
    art(7, 11, (p) => { p.poly([[0, 0], [6, 0], [4, 4], [2, 4]], 's'); p.set(2, 1, 'w'); p.set(3, 2, 'y'); p.line(3, 5, 3, 8, 'F'); p.rect(1, 9, 5, 1, 'F'); }),
    art(7, 11, (p) => { p.poly([[0, 0], [6, 0], [4, 4], [2, 4]], 's'); p.set(4, 1, 'w'); p.set(3, 1, 'y'); p.line(3, 5, 3, 8, 'F'); p.rect(1, 9, 5, 1, 'F'); }),
  ],
  palette: P,
  radius: 4,
  frameSeconds: 0.2,
});
// A pennant off a string of bunting.
defineBulletArt('fwFinBunting', {
  frames: [art(9, 9, (p) => { p.poly([[0, 0], [8, 0], [4, 8]], 'm'); p.line(1, 0, 7, 0, 'g'); p.set(4, 2, 'y'); })],
  palette: P,
  radius: 4,
  spin: 1.5,
});
// Her tiara, thrown: big, gilt, the star blazing at its front.
defineBulletArt('fwFinTiara', {
  frames: [
    art(17, 13, (p) => {
      p.line(1, 9, 4, 6, 'g'); p.line(4, 6, 12, 6, 'y'); p.line(12, 6, 15, 9, 'g'); p.line(1, 10, 15, 10, 'G'); p.line(2, 11, 14, 11, 'G');
      p.set(4, 4, 'g'); p.set(12, 4, 'g'); p.set(6, 3, 'y'); p.set(10, 3, 'y');
      p.line(8, 0, 8, 6, 's'); p.line(5, 3, 11, 3, 's'); p.set(8, 3, 'w'); p.set(8, 2, 'w'); p.set(7, 3, 'w'); p.set(9, 3, 'w');
    }),
    art(17, 13, (p) => {
      p.line(1, 9, 4, 6, 'g'); p.line(4, 6, 12, 6, 'g'); p.line(12, 6, 15, 9, 'y'); p.line(1, 10, 15, 10, 'G'); p.line(2, 11, 14, 11, 'G');
      p.set(4, 4, 'y'); p.set(12, 4, 'g'); p.set(6, 3, 'g'); p.set(10, 3, 'y');
      p.line(8, 1, 8, 5, 's'); p.line(6, 3, 10, 3, 's'); p.set(8, 3, 'w');
    }),
  ],
  palette: P,
  radius: 6,
  frameSeconds: 0.1,
  spin: 9,
});

// The art of a bullet, for the things here that draw several at once.
const looks = new Map();
const look = (name) => {
  if (!looks.has(name)) looks.set(name, new Shot({ x: 0, y: 0, art: name }).art);
  return looks.get(name);
};
function sprite(ctx, name, x, y, age, alpha = 1, turn = 0) {
  const a = look(name);
  const f = a.frames[Math.floor(age / a.frameSeconds) % a.frames.length];
  ctx.globalAlpha = alpha;
  if (turn) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(turn);
    ctx.drawImage(f, -Math.round(f.width / 2), -Math.round(f.height / 2));
    ctx.restore();
  } else ctx.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height / 2));
  ctx.globalAlpha = 1;
}
let ARM = null;
const armSprite = () => (ARM ??= makeSprite(FAIRWEATHER_ARM, FAIRWEATHER_PALETTE));
const ARM_SCALE = 2;
const ARM_REACH = (FAIRWEATHER_ARM[0].length - 3) * ARM_SCALE; // from the peg to the hand's tip
const ARM_HALF = 7; // half its thickness, in the box
// Her arm, the peg at (x, y), lying along `angle`.
function drawArm(ctx, x, y, angle, alpha = 1) {
  const s = armSprite();
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(s, -3 * ARM_SCALE, -6 * ARM_SCALE, s.width * ARM_SCALE, s.height * ARM_SCALE);
  ctx.restore();
}
// A dotted line (a warning: where something will go).
function dotted(ctx, pts, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const n = Math.max(1, Math.floor(Math.hypot(bx - ax, by - ay) / 4));
    for (let j = 0; j < n; j += 2) ctx.fillRect(Math.round(ax + ((bx - ax) * j) / n), Math.round(ay + ((by - ay) * j) / n), 2, 2);
  }
  ctx.restore();
}
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.7);

// ---------------------------------------------------------------------------
// The things in the box. Each keeps its own clock (`age`) and works out where it is from that
// alone (data fixed when it's made, never changed), so the dodging bot's copies are true.
class Piece {
  constructor(life) {
    this.age = 0;
    this.life = life;
    this.dmg = DMG;
    this.grazed = false;
    this.drives = true;
    this.breakable = false;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.life;
  }

  edgeDistance() {
    return Infinity;
  }
}

// A harmless picture: `paint(ctx, age)` for `life` seconds.
class Deco extends Piece {
  constructor(life, paint) {
    super(life);
    this.paint = paint;
    this.dmg = null;
    this.grazed = true;
  }

  draw(ctx) {
    ctx.save();
    this.paint(ctx, this.age);
    ctx.restore();
  }
}

// --- 1. LAST DANCE -----------------------------------------------------------------

// Her arm as the hand of a clock, the peg at the middle of the stage. `ticks`: [age, radians]
// (each a quick swing, SWING long, then held); its angle at any age is the sum of them.
// Harmless while it fades in (`warn`); the place of the next tick shows dotted before it.
const SWING = 0.26;
class ClockArm extends Piece {
  constructor({ angle, ticks, warn, life }) {
    super(life);
    Object.assign(this, { angle0: angle, ticks, warn });
  }

  angleAt(age) {
    let a = this.angle0;
    for (const [at, d] of this.ticks) {
      if (age <= at) break;
      a += d * ease((age - at) / SWING);
    }
    return a;
  }

  // The next tick to come, within `ahead` seconds: [age, radians] or null.
  next(ahead) {
    return this.ticks.find(([at]) => at > this.age && at - this.age < ahead) ?? null;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.life - 0.3) return Infinity;
    const a = this.angleAt(this.age);
    return segDist(px, py, MID.x, MID.y, MID.x + Math.cos(a) * ARM_REACH, MID.y + Math.sin(a) * ARM_REACH) - ARM_HALF;
  }

  draw(ctx) {
    const a = this.angleAt(this.age);
    const fade = this.age > this.life - 0.3 ? Math.max(0, (this.life - this.age) / 0.3) : 1;
    // Where it ticks to next, dotted, for the half second before.
    const n = this.next(0.55);
    if (n && this.age >= this.warn) {
      const to = this.angleAt(n[0] + SWING + 0.01);
      dotted(ctx, [[MID.x, MID.y], [MID.x + Math.cos(to) * ARM_REACH, MID.y + Math.sin(to) * ARM_REACH]], '#fff0a8', 0.75);
      // and the slice of the floor it sweeps
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = '#ff9ae0';
      ctx.beginPath();
      ctx.moveTo(MID.x, MID.y);
      ctx.arc(MID.x, MID.y, ARM_REACH, Math.min(a, to), Math.max(a, to));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // The brass plate at the middle it turns on.
    ctx.fillStyle = '#9a7220';
    ctx.fillRect(MID.x - 5, MID.y - 5, 10, 10);
    ctx.fillStyle = '#e8c060';
    ctx.fillRect(MID.x - 4, MID.y - 4, 8, 8);
    drawArm(ctx, MID.x, MID.y, a, this.age < this.warn ? blink(this.age) : fade);
  }
}

// The carousel: chairs, roses and streamers on an ellipse round the middle, turning, with two
// gaps. `spin`(age) radians; `rx`, `ry` its size (they ease to rx2, ry2 from `tighten`).
class Carousel extends Piece {
  constructor({ phase, speed, speed2, at2, rx, ry, rx2, ry2, n, gaps, warn, life, throwsFrom }) {
    super(life);
    Object.assign(this, { phase, speed, speed2, at2, rx, ry, rx2, ry2, n, gaps, warn, throwsFrom });
  }

  spin(age) {
    return this.phase + this.speed * Math.min(age, this.at2) + this.speed2 * Math.max(0, age - this.at2);
  }

  size(age) {
    const k = ease((age - this.at2) / 2);
    return [this.rx + (this.rx2 - this.rx) * k, this.ry + (this.ry2 - this.ry) * k];
  }

  // Where slot i is (or null: a gap).
  slot(i, age) {
    if (this.gaps.includes(i)) return null;
    const a = this.spin(age) + (i / this.n) * TAU;
    const [rx, ry] = this.size(age);
    return [MID.x + Math.cos(a) * rx, MID.y + Math.sin(a) * ry];
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.life - 0.3) return Infinity;
    let d = Infinity;
    for (let i = 0; i < this.n; i++) {
      const s = this.slot(i, this.age);
      if (s) d = Math.min(d, Math.hypot(px - s[0], py - s[1]) - 5);
    }
    return d;
  }

  draw(ctx) {
    const kinds = ['fwFinChair', 'fwFinRose', 'fwFinStreamer'];
    const fade = this.age > this.life - 0.3 ? Math.max(0, (this.life - this.age) / 0.3) : 1;
    for (let i = 0; i < this.n; i++) {
      const s = this.slot(i, this.age);
      if (!s) continue;
      sprite(ctx, kinds[i % 3], s[0], s[1], this.age + i * 0.05, this.age < this.warn ? blink(this.age) : fade);
    }
  }
}

// --- 2. THE WALTZ --------------------------------------------------------------------

// A row of things standing up the stage, sliding across it (`vx`), with one gap (`gap`, its
// middle, `gapH` tall). Shows first as a dotted column at the edge it comes in from. At `bow`
// (when the waltz ends) it bows out: harmless at once, fading.
class Row extends Piece {
  constructor({ x0, vx, gap, gapH, art: artName, warn, life, bow, step = 12 }) {
    super(Math.min(life, bow + 0.4));
    Object.assign(this, { x0, vx, gap, gapH, artName, warn, step, bow });
  }

  x(age) {
    return this.x0 + this.vx * Math.max(0, age - this.warn);
  }

  inGap(y) {
    return Math.abs(y - this.gap) < this.gapH / 2;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age >= this.bow) return Infinity;
    if (this.inGap(py)) {
      // (the two at the gap's edges)
      const top = this.gap - this.gapH / 2;
      const bot = this.gap + this.gapH / 2;
      return Math.min(Math.hypot(px - this.x(this.age), py - top), Math.hypot(px - this.x(this.age), py - bot)) - 5;
    }
    return Math.abs(px - this.x(this.age)) - 5;
  }

  draw(ctx) {
    const x = this.x(this.age);
    if (this.age < this.warn) {
      dotted(ctx, [[x, WIDE.y], [x, this.gap - this.gapH / 2]], '#fff0a8', blink(this.age));
      dotted(ctx, [[x, this.gap + this.gapH / 2], [x, WIDE.y + WIDE.h]], '#fff0a8', blink(this.age));
      return;
    }
    const fade = this.age >= this.bow ? Math.max(0, 1 - (this.age - this.bow) / 0.4) : 1;
    for (let y = WIDE.y + 2; y < WIDE.y + WIDE.h + 6; y += this.step) {
      if (this.inGap(y)) continue;
      sprite(ctx, this.artName, x, y, this.age + y * 0.01, fade);
    }
    // the gap, marked in gilt at its two ends
    ctx.fillStyle = '#e8c060';
    ctx.fillRect(Math.round(x - 4), Math.round(this.gap - this.gapH / 2), 8, 1);
    ctx.fillRect(Math.round(x - 4), Math.round(this.gap + this.gapH / 2), 8, 1);
  }
}

// Ring-a-roses: a ring of dancers round (cx, cy) closing in from r0 to r1 over `close` seconds
// (after `warn`), one gap (`gapAt`, radians, `gapW` wide), then they all fall down (harmless).
class RoseRing extends Piece {
  constructor({ cx, cy, r0, r1, n, gapAt, gapW, warn, close, spin }) {
    super(warn + close + 0.6);
    Object.assign(this, { cx, cy, r0, r1, n, gapAt, gapW, warn, close, spin });
  }

  radius(age) {
    return this.r0 + (this.r1 - this.r0) * ease((age - this.warn) / this.close);
  }

  turn(age) {
    return this.spin * Math.max(0, age - this.warn);
  }

  // The dancers hold hands: the ring is solid all round but the gap. (Dancer i stands at
  // dancerAt(i); the first and last at the gap's two edges.)
  dancerAt(i, age) {
    const a = this.gapAt + this.turn(age) + this.gapW / 2 + ((TAU - this.gapW) * i) / (this.n - 1);
    const r = this.radius(age);
    return [this.cx + Math.cos(a) * r, this.cy + Math.sin(a) * r];
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.close) return Infinity;
    const r = this.radius(this.age);
    const d = Math.hypot(px - this.cx, py - this.cy);
    const off = wrap(Math.atan2(py - this.cy, px - this.cx) - this.gapAt - this.turn(this.age));
    if (Math.abs(off) < this.gapW / 2) {
      const [ax, ay] = this.dancerAt(0, this.age);
      const [bx, by] = this.dancerAt(this.n - 1, this.age);
      return Math.min(Math.hypot(px - ax, py - ay), Math.hypot(px - bx, py - by)) - 5;
    }
    return Math.abs(d - r) - 5;
  }

  draw(ctx) {
    const fallen = this.age > this.warn + this.close;
    for (let i = 0; i < this.n; i++) {
      const [x, y] = this.dancerAt(i, this.age);
      if (this.age < this.warn) {
        ctx.fillStyle = '#ff9ae0';
        ctx.globalAlpha = blink(this.age);
        ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        ctx.globalAlpha = 1;
      } else sprite(ctx, 'fwRose', x, y + (fallen ? 3 : 0), this.age + i * 0.07, fallen ? Math.max(0, 1 - (this.age - this.warn - this.close) / 0.6) : 1, fallen ? Math.PI / 2 : 0);
    }
  }
}

// --- 3. THE CROWN --------------------------------------------------------------------

// Her tiara's flight: from her hand at you, off the walls (`bounces`), and back to her hand.
// Worked out once, as a list of points; `at(s)` is the point s along it.
function flight(from, toward, bounces) {
  const pts = [[from.x, from.y]];
  let [x, y] = [from.x, from.y];
  let a = Math.atan2(toward.y - from.y, toward.x - from.x);
  const lo = { x: WIDE.x + 8, y: WIDE.y + 8 };
  const hi = { x: WIDE.x + WIDE.w - 8, y: WIDE.y + WIDE.h - 8 };
  for (let b = 0; b <= bounces; b++) {
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const tx = dx > 0 ? (hi.x - x) / dx : dx < 0 ? (lo.x - x) / dx : Infinity;
    const ty = dy > 0 ? (hi.y - y) / dy : dy < 0 ? (lo.y - y) / dy : Infinity;
    const t = Math.min(tx, ty);
    x += dx * t;
    y += dy * t;
    pts.push([x, y]);
    a = tx < ty ? Math.PI - a : -a;
  }
  pts.push([from.x, from.y]);
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, lens, length: lens.at(-1) };
}
function along(path, s) {
  const { pts, lens } = path;
  if (s <= 0) return pts[0];
  for (let i = 1; i < pts.length; i++) {
    if (s <= lens[i]) {
      const k = (s - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    }
  }
  return pts.at(-1);
}

// The tiara, or a hoop of starlight, flying the path `delay` seconds behind it.
class Thrown extends Piece {
  constructor({ path, speed, warn, delay, hoop }) {
    super(warn + delay + path.length / speed + 0.1);
    Object.assign(this, { path, speed, warn, delay, hoop });
  }

  pos(age) {
    return along(this.path, (age - this.warn - this.delay) * this.speed);
  }

  edgeDistance(px, py) {
    const t = this.age - this.warn - this.delay;
    if (t < 0 || t * this.speed > this.path.length - 4) return Infinity;
    const [x, y] = this.pos(this.age);
    const d = Math.hypot(px - x, py - y);
    return this.hoop ? Math.abs(d - 10) - 2 : d - 7;
  }

  draw(ctx) {
    const t = this.age - this.warn - this.delay;
    if (this.age < this.warn && !this.hoop) {
      // the whole path, dotted, before she throws
      dotted(ctx, this.path.pts, '#fff0a8', blink(this.age));
      return;
    }
    if (t < 0 || t * this.speed > this.path.length) return;
    const [x, y] = this.pos(this.age);
    if (this.hoop) {
      ctx.save();
      ctx.strokeStyle = '#08070d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#bff4ff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    } else {
      sprite(ctx, 'fwFinTiara', x, y, this.age, 1, this.age * 9);
    }
  }
}

// One stroke of midnight: a ring of light out from the middle (`speed`), with one gap (`gapAt`,
// radians; GAP_ARC wide at any size) at the hour it strikes. Shows as a faint dotted ring at the
// middle, the gap lit, for `warn` before.
const GAP_ARC = 38;
// The clock face's rim: the strokes ring out to it and no further.
const RIM_R = 96;
class Stroke extends Piece {
  constructor({ gapAt, warn, speed, hour, arc = GAP_ARC }) {
    super(warn + (RIM_R - 6) / speed);
    Object.assign(this, { gapAt, warn, speed, hour, arc });
  }

  radius(age) {
    return 6 + this.speed * Math.max(0, age - this.warn);
  }

  inGap(px, py) {
    const d = Math.hypot(px - MID.x, py - MID.y);
    const a = Math.atan2(py - MID.y, px - MID.x);
    return Math.abs(wrap(a - this.gapAt)) * d < this.arc / 2;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.life - 0.05) return Infinity;
    const r = this.radius(this.age);
    const d = Math.hypot(px - MID.x, py - MID.y);
    const off = Math.abs(d - r) - 3;
    if (off > 4) return off;
    if (this.inGap(px, py)) {
      const a = Math.atan2(py - MID.y, px - MID.x);
      return Math.max(off, this.arc / 2 - Math.abs(wrap(a - this.gapAt)) * d);
    }
    return off;
  }

  draw(ctx) {
    const r = this.radius(this.age);
    const half = this.arc / 2 / Math.max(r, 1);
    // Before it strikes: a dotted minute hand out from the middle to the rim, pointing at its gap.
    if (this.age < this.warn) {
      dotted(ctx, [[MID.x, MID.y], [MID.x + Math.cos(this.gapAt) * RIM_R, MID.y + Math.sin(this.gapAt) * RIM_R]], '#fff0a8', blink(this.age));
    }
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age) * 0.6;
      ctx.strokeStyle = '#fff0a8';
      ctx.lineWidth = 1;
    } else {
      ctx.strokeStyle = '#08070d';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(MID.x, MID.y, r, this.gapAt + half, this.gapAt - half + TAU);
      ctx.stroke();
      ctx.strokeStyle = '#e8c060';
      ctx.lineWidth = 5;
    }
    ctx.beginPath();
    ctx.arc(MID.x, MID.y, r, this.gapAt + half, this.gapAt - half + TAU);
    ctx.stroke();
    if (this.age >= this.warn) {
      ctx.strokeStyle = '#fff0a8';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Before midnight the clock's rim closes in from the walls to the clock face (no gap: be inside
// it by then; it shows dotted first, out at the walls), and stands there while the twelve strike.
class Rim extends Piece {
  constructor({ warn, close, hold }) {
    super(warn + close + hold + 0.5);
    Object.assign(this, { warn, close, hold });
  }

  radius(age) {
    const k = ease((age - this.warn) / this.close);
    return 186 + (RIM_R + 3 - 186) * k + Math.max(0, age - this.warn - this.close - this.hold) * 80;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.close + this.hold) return Infinity;
    return Math.abs(Math.hypot(px - MID.x, py - MID.y) - this.radius(this.age)) - 4;
  }

  draw(ctx) {
    const r = this.radius(this.age);
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.strokeStyle = '#fff0a8';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(MID.x, MID.y, RIM_R + 3, 0, TAU);
      ctx.stroke();
    } else {
      ctx.globalAlpha = this.age > this.warn + this.close + this.hold ? Math.max(0, 1 - (this.age - this.warn - this.close - this.hold) / 0.5) : 1;
      ctx.strokeStyle = '#08070d';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(MID.x, MID.y, r, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#c8b890';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = '#f2ead8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}

// --- 4. ONE MORE SONG --------------------------------------------------------------

// The conga line: N in a row, SP apart, wall to wall, each one riding a wave; the line's middle
// sweeps down the stage and back up it, and the whole line steps along to the right (`v`) on the
// way down and back to the left on the way up, so its one gap (`gap`: the index of its first
// missing dancer, GAP_N long, a lamp-bearer each side) comes back past where it went down.
const SP = 11;
const GAP_N = 3;
class Conga extends Piece {
  constructor({ x0, v, n, gap, warn, down, up }) {
    super(warn + down + up + 0.4);
    Object.assign(this, { x0, v, n, gap, warn, down, up });
  }

  // The line's middle, and how far along it has moved.
  middle(age) {
    const t = age - this.warn;
    const top = WIDE.y - 2;
    const bot = WIDE.y + WIDE.h + 2;
    if (t < this.down) return top + (bot - top) * ease(t / this.down);
    return bot - (bot - top) * ease((t - this.down) / this.up);
  }

  shift(age) {
    const t = Math.max(0, age - this.warn);
    return this.v * (t < this.down ? t : Math.max(0, this.down - ((t - this.down) * this.down) / this.up));
  }

  at(i, age) {
    const t = Math.max(0, age - this.warn);
    const x = this.x0 + this.shift(age) - i * SP;
    const y = this.middle(age) + 10 * Math.sin((i * SP) / 17 + t * 1.6);
    return [x, y];
  }

  missing(i) {
    return i >= this.gap && i < this.gap + GAP_N;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.life - 0.4) return Infinity;
    // (only the dancers near you)
    const i0 = Math.floor((this.x0 + this.shift(this.age) - px) / SP);
    let d = Infinity;
    for (let i = Math.max(0, i0 - 3); i <= Math.min(this.n - 1, i0 + 3); i++) {
      if (this.missing(i)) continue;
      const [x, y] = this.at(i, this.age);
      d = Math.min(d, Math.hypot(px - x, py - y) - 5);
    }
    return d;
  }

  draw(ctx) {
    const kinds = ['fwFinDeckhand', 'fwCoinSpin', 'fwFinBunting', 'fwFinGlass'];
    for (let i = 0; i < this.n; i++) {
      if (this.missing(i)) continue;
      const [x, y] = this.at(i, this.age);
      if (x < WIDE.x - 8 || x > WIDE.x + WIDE.w + 8) continue;
      const lamp = i === this.gap - 1 || i === this.gap + GAP_N;
      if (this.age < this.warn) {
        ctx.fillStyle = lamp ? '#fff0a8' : '#ff9ae0';
        ctx.globalAlpha = blink(this.age);
        ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        ctx.globalAlpha = 1;
      } else sprite(ctx, lamp ? 'fwFinLamp' : kinds[i % 4], x, y, this.age + i * 0.04);
    }
    // The gap's lamps: a soft glow either side.
    if (this.age >= this.warn) {
      for (const i of [this.gap - 1, this.gap + GAP_N]) {
        const [x, y] = this.at(i, this.age);
        const g = ctx.createRadialGradient(x, y, 1, x, y, 16);
        g.addColorStop(0, 'rgba(255, 240, 168, 0.35)');
        g.addColorStop(1, 'rgba(255, 240, 168, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 16, y - 16, 32, 32);
      }
    }
  }
}

// The last beat: her arm slams down flat across the stage, the hand end where you were
// standing, its shadow on the floor first (`warn`), and holds a moment.
class Slam extends Piece {
  constructor({ x, warn, hold }) {
    super(warn + hold + 0.4);
    Object.assign(this, { x, warn, hold });
  }

  edgeDistance(px) {
    if (this.age < this.warn || this.age > this.warn + this.hold) return Infinity;
    return Math.abs(px - this.x) - 9;
  }

  draw(ctx) {
    const k = this.age / this.warn;
    if (this.age < this.warn) {
      // its shadow, a column, darkening as it comes
      ctx.fillStyle = `rgba(20, 6, 20, ${(0.25 + 0.35 * k).toFixed(3)})`;
      ctx.fillRect(Math.round(this.x - 9), WIDE.y, 18, WIDE.h);
      dotted(ctx, [[this.x - 9, WIDE.y], [this.x - 9, WIDE.y + WIDE.h]], '#ff9ae0', blink(this.age));
      dotted(ctx, [[this.x + 9, WIDE.y], [this.x + 9, WIDE.y + WIDE.h]], '#ff9ae0', blink(this.age));
      return;
    }
    const fade = this.age > this.warn + this.hold ? Math.max(0, 1 - (this.age - this.warn - this.hold) / 0.4) : 1;
    // down the stage, the hand at the bottom
    drawArm(ctx, this.x, WIDE.y - 4, Math.PI / 2, fade);
  }
}

// ---------------------------------------------------------------------------

export function lastDance(box, density) {
  let real = 0;
  let home = null;
  const fired = new Set();
  const once = (key, at) => {
    if (fired.has(key) || real < at) return false;
    fired.add(key);
    return true;
  };
  let deck = null;
  const words = (key) => textFile('enemies/fairweather.txt')[key]?.[0] ?? null;
  const tunes = [[0, null], [SLAM, 'chaos'], [P4, 'chaos'], [CRASH, null], [END - 0.35, 'spin']];
  let tune = 0;
  // What the stage reads (fairweatherStage.js: `tear.fairweather`).
  const fin = { t: 0, pull: 0, spent: 0, flash: 0, part: 0, crown: 0, clock: 0, say: null, sayAt: 0, sayKey: null, dark: 0, hour: null };
  const stage = () => {
    fin.t = real;
    fin.pull = Math.min(1, real / SLAM);
    fin.dark = real < CRASH ? Math.min(1, real / 0.8) : Math.max(0, 1 - (real - CRASH) / 2);
    fin.part = real < P2 ? 1 : real < P3 ? 2 : real < P4 ? 3 : 4;
    fin.crown = real >= P3 - 0.5 && real < MIDNIGHT ? 1 : 0;
    fin.clock = real >= MIDNIGHT - 3.0 && real < P4 ? 1 : 0;
    // (the hour the last stroke's gap stands at; `dir` which way round the clock goes)
    const struck = Math.min(12, Math.floor((real - MIDNIGHT) / BEAT) + 1);
    fin.hour = real >= MIDNIGHT ? (dir > 0 ? 8 + struck / 3 : 4 - struck / 3) : null;
    fin.spent = real >= CRASH ? Math.min(1, (real - CRASH) / 1.6) : 0;
    const said = real >= SLAM + 0.05 && real < P1 + 0.8 ? 'finale foe' : real >= CRASH + 0.7 && real < END - 0.3 ? 'finale_spent foe' : null;
    if (said && fin.sayKey !== said) { fin.sayKey = said; fin.say = words(said); fin.sayAt = real; }
    if (!said) { fin.sayKey = null; fin.say = null; }
    box.tear = { fairweather: fin };
  };
  // Which way her arm goes round (and the carousel the other way).
  const dir = Math.random() < 0.5 ? 1 : -1;
  return {
    duration: END,
    // (Grazing doesn't cut this turn short: it always plays in full, the quiet after it too.)
    keepsTime: true,
    update: (dt, bullets, soul) => {
      const step = dt / density;
      real += step;
      stage();
      fin.flash = Math.max(0, fin.flash - step * 2.2);
      while (tune < tunes.length && real >= tunes[tune][0]) {
        const [, from] = tunes[tune++];
        music.play(from ? 'figureheadBattle' : null, null, from);
      }
      // The box tears open at the slam, and at the very end closes back.
      if (!home) home = { x: box.x, y: box.y, w: box.w, h: box.h };
      const open = real < SLAM ? 0 : real < SLAM + OPEN ? ease((real - SLAM) / OPEN) : real > END - 0.6 ? 1 - ease((real - END + 0.6) / 0.6) : 1;
      for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (WIDE[key] - home[key]) * open;
      const hintAt = HINTS.find(([from, to]) => real >= from && real < to);
      if (hintAt) box.hint = words(`deck_hint: ${hintAt[2]}`) ?? undefined;
      else delete box.hint;

      // THE OPENING: the arm pulled off at the peg, and the slam.
      if (once('creak', 0.02)) { sfx('creak'); sfx('stingFairweather'); } // (draft) her stinger: the music box wound, the clock (finaleSounds.js)
      if (once('slam', SLAM)) { sfx('splinters'); sfx('boom'); fin.flash = 1; }

      // 1. LAST DANCE.
      if (once('p1', SLAM + 0.3)) {
        // The arm: ticks on each bar's ONE; from bar 9 on every beat, ONE two three; at bar 12 it turns back.
        const born = real;
        const ticks = [];
        for (let b = 2; b < 16; b++) {
          const sign = b >= 12 ? -dir : dir;
          if (b < 9) ticks.push([bar(b) - born, sign * (TAU / 12)]);
          else for (let q = 0; q < 3; q++) ticks.push([bar(b) + q * BEAT - born, sign * (TAU / 20)]);
        }
        const away = Math.atan2(soul.y - MID.y, soul.x - MID.x) + Math.PI;
        bullets.push(new ClockArm({ angle: away, ticks, warn: P1 - born, life: P1_END - born }));
        bullets.push(new Carousel({
          phase: Math.random() * TAU, speed: -dir * 0.3, speed2: -dir * 0.5, at2: bar(9) - born,
          rx: 120, ry: 62, rx2: 98, ry2: 50, n: 27, gaps: [0, 1, 13, 14], warn: P1 - born, life: P1_END - born,
        }));
      }
      if (real >= P1 && real < P1_END) {
        // the arm's tick, heard
        for (let b = 2; b < 16; b++) if (once(`tick${b}`, bar(b))) sfx('clack');
        // From bar 9 the ring throws roses in at the middle on each bar's two.
        for (let b = 9; b < 16; b++) {
          if (!once(`roses${b}`, bar(b) + BEAT - 0.3)) continue;
          for (let j = 0; j < 3; j++) {
            const a = Math.random() * TAU;
            const x = MID.x + Math.cos(a) * 110;
            const y = MID.y + Math.sin(a) * 58;
            const to = Math.atan2(MID.y - y, MID.x - x) + (Math.random() - 0.5) * 0.5;
            bullets.push(new Shot({ x, y, vx: Math.cos(to) * 55, vy: Math.sin(to) * 55, warn: 0.35, life: 2.6, art: 'fwFinRose', dmg: DMG }));
          }
        }
      }

      // 2. THE WALTZ: she leads.
      if (once('p2', P2)) {
        deck = new Deck('shower', { clock: songClock() ?? real - SLAM });
        soul.deckState = null;
        soul.mover = {
          update: (s, d, input, b) => deck.update(s, d, input, b),
          simState: (s) => deck.simState(s),
          advance: (...args) => deck.advance(...args),
        };
        soul.modeFlash = 0.5;
        sfx('shimmer');
        // Chalk footprints round you, one lit a beat: right, back, left, forward (a box step).
        const fx = soul.x;
        const fy = soul.y;
        bullets.push(new Deco(3, (ctx, age) => {
          const steps = [[14, 0], [14, 14], [0, 14], [0, 0]];
          const lit = Math.floor(age / BEAT) % 4;
          steps.forEach(([dx, dy], i) => {
            ctx.globalAlpha = i === lit ? 0.9 : 0.3;
            ctx.fillStyle = '#f2ead8';
            ctx.fillRect(Math.round(fx + dx - 7), Math.round(fy + dy - 9), 3, 5);
            ctx.fillRect(Math.round(fx + dx - 3), Math.round(fy + dy - 8), 3, 5);
          });
          ctx.globalAlpha = 1;
        }));
      }
      if (deck) deck.tick(step);
      if (real >= P2 && real < P2_END && deck?.beatTick) {
        // her count, in gilt over the stage: 1, 2, 3
        const n = ((deck.beatIx % 3) + 3) % 3;
        if (real < P2 + 3) bullets.push(new Shot({ x: MID.x - 12 + n * 12, y: WIDE.y + 10, vy: -8, harmless: true, life: 0.3, art: `fwSay${n + 1}` }));
      }
      // The rows: gilt chairs, slow, then dancers from both sides.
      const ROWS = [
        [P2 + 3, 1, 'fwFinChair', 26, 46], [P2 + 5, -1, 'fwFinChair', 28, 44],
        [P2 + 7, 1, 'fwDancer', 30, 46], [P2 + 8.3, -1, 'fwDancer', 30, 46],
      ];
      ROWS.forEach(([at, side, artName, v, gapH], i) => {
        if (!once(`row${i}`, at)) return;
        const x0 = side > 0 ? WIDE.x + WIDE.w + 4 : WIDE.x - 4;
        // the gap 20-50 up or down from where you are
        let gap = soul.y + (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 30);
        if (gap < WIDE.y + 24 || gap > WIDE.y + WIDE.h - 24) gap = soul.y - (gap - soul.y);
        gap = clamp(gap, WIDE.y + 24, WIDE.y + WIDE.h - 24);
        const across = WIDE.w + 12;
        bullets.push(new Row({ x0, vx: -side * v, gap, gapH, art: artName, warn: 0.9, life: 0.9 + across / v, bow: P2_END - real }));
      });
      // Ring-a-roses, twice, round you: out through the gap before they all fall down.
      [[P2 + 9.0, 3.6], [P2 + 11.0, 3.2]].forEach(([at, close], i) => {
        if (!once(`ring${i}`, at)) return;
        const cx = clamp(soul.x, WIDE.x + 50, WIDE.x + WIDE.w - 50);
        const cy = clamp(soul.y, WIDE.y + 40, WIDE.y + WIDE.h - 40);
        // the gap toward the most room
        const gapAt = Math.atan2(MID.y - cy, MID.x - cx) + (Math.random() - 0.5) * 1.2;
        bullets.push(new RoseRing({ cx, cy, r0: 62, r1: 6, n: 18, gapAt, gapW: 0.95, warn: 0.8, close, spin: (i ? -1 : 1) * 0.25 }));
      });
      if (deck && real >= P2_END) {
        deck = null;
        soul.mover = null;
        soul.deckState = null;
        soul.modeFlash = 0.4;
      }

      // 3. THE CROWN: the tiara thrown at you, off the walls, and back, hoops behind it.
      const hand = { x: 236, y: 44 };
      [[P3 + 0.3, 2, 3, 155], [bar(31) - 0.2, 2, 4, 170]].forEach(([at, bounces, hoops, speed], i) => {
        if (!once(`throw${i}`, at)) return;
        const aim = { x: soul.x + (Math.random() - 0.5) * 30, y: soul.y + (Math.random() - 0.5) * 30 };
        const path = flight(hand, aim, bounces);
        bullets.push(new Thrown({ path, speed, warn: 0.8, delay: 0, hoop: false }));
        for (let h = 1; h <= hoops; h++) bullets.push(new Thrown({ path, speed, warn: 0.8, delay: h * 0.32, hoop: true }));
      });
      for (let i = 0; i < 2; i++) if (once(`whirr${i}`, [P3 + 1.1, bar(31) + 0.6][i])) sfx('whoosh');
      // The clock's rim closes in from the walls (no gap), and stands while the twelve strike.
      if (once('rim', MIDNIGHT - 3.0)) bullets.push(new Rim({ warn: 1.1, close: 1.9, hold: 12 * BEAT + (RIM_R - 6) / 40 }));
      // MIDNIGHT: twelve strokes, a beat apart, on the song's own clock.
      for (let k = 0; k < 12; k++) {
        if (!once(`stroke${k}`, MIDNIGHT + k * BEAT - 0.9)) continue;
        // (twenty minutes a stroke, from eight up to twelve by the left side of the clock, or from four by the right)
        const hour = dir > 0 ? 8 + (k + 1) / 3 : 4 - (k + 1) / 3;
        // (the first three gaps wider, while you find your way on to the path)
        bullets.push(new Stroke({ gapAt: -Math.PI / 2 + hour * (TAU / 12), warn: 0.9, speed: 40, hour, arc: k < 3 ? 70 - k * 10 : GAP_ARC }));
      }
      for (let k = 0; k < 12; k++) if (once(`bell${k}`, MIDNIGHT + k * BEAT)) sfx(k === 11 ? 'dong' : 'toll');

      // 4. ONE MORE SONG: the conga, down the stage and back up, one gap.
      if (once('conga', P4 - 0.6)) {
        const warn = 1.0;
        const down = 5.0;
        const up = 4.8;
        const v = 20;
        // The line's head starts just off the right wall, and it's long enough that its tail is
        // still off the left wall when it has stepped furthest right.
        const x0 = WIDE.x + WIDE.w + 6;
        const n = Math.ceil((WIDE.w + 12 + v * down) / SP) + 1;
        // The gap: where you are as the line first comes down past you.
        const frac = clamp((soul.y - WIDE.y) / WIDE.h, 0.1, 0.9);
        const tMeet = warn + down * (Math.acos(1 - 2 * frac) / Math.PI);
        const want = clamp(soul.x - 30, WIDE.x + 30, WIDE.x + 170);
        const gap = clamp(Math.round((x0 + v * (tMeet - warn) - want) / SP), 2, n - GAP_N - 2);
        bullets.push(new Conga({ x0, v, n, gap, warn, down, up }));
      }
      // The last beat: the arm slams down where you are.
      if (once('slamWarn', SLAMDOWN - 1.0)) bullets.push(new Slam({ x: clamp(soul.x, WIDE.x + 16, WIDE.x + WIDE.w - 16), warn: 1.0, hold: 0.35 }));
      if (once('slamDown', SLAMDOWN)) { sfx('boom'); sfx('splinters'); fin.flash = 0.8; }

      // THE END OF IT.
      if (once('crash', CRASH)) { sfx('shimmer'); sfx('lastFairweather'); fin.flash = 1; } // (draft) one last stroke of the clock, into the silence
    },
  };
}
