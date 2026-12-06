import { defineBulletArt, Shot } from '../projectiles.js';
import { art } from '../../data/art/ch5Kit.js';
import { music, sfx } from '../../audio/music.js';
import { textFile } from '../../engine/textLoader.js';

// HIGHFLYER's finale, HIGHER THAN EVER (hfHigher, its panic phase's `finale` in
// src/data/enemies/highflyer.js): once, when it's nearly beaten, it does the one thing it has always wanted
// to: goes higher than it ever has, and makes you watch (draft, 23 November 2026). The box tears away over
// the whole screen for all of it; kiteStage.js draws the kite and the sky from `box.tear.kite`, written
// here every frame.
//
//   THE OPENING: the music cuts (half a second). The kite goes still for the first time in the fight.
//      "Watch! Are you watching?" The music slams into 'higher', the box tears open, and: "I'm going to go
//      higher than EVER!"
//   THE RULE, ON THE STRING: your SHADOW is on the end of the kite's string, held from a point that drifts
//      along the bottom of the screen. LEFT and RIGHT swing you round on the line; UP lets you out (further
//      from the bottom), DOWN reels you in. You can't move freely: you dodge by swinging and reeling.
//   1. UP THROUGH THE SMOKE: the view climbs (everything goes down past you): bands of cinders, and flocks
//      of soot gulls bursting out of the smoke across the stage (a dotted band first). Reel in under them,
//      let out over them.
//   2. ABOVE THE SMOKE: clear sky, the first stars of the chapter. The night the star fell, played again:
//      stars come down past you in the Falling Star's four-note shape, quick, quick, a breath, long, faster
//      each time, while the kite's tail sweeps through the sky like a clock hand.
//   3. THE FUSE: the burnt end of the string catches. An ember runs up the string towards you; keep LETTING
//      OUT, ahead of it, while the gulls, the stars and the tail all come at once. If it catches you, it
//      burns you and drops back. The hardest moment of the fight, and the loudest of the song.
//   THE END OF IT: the ember reaches the top of the string as the song stops dead. The string parts. The
//      kite hangs there, free, with nothing holding it; then lets go of the wind and comes down slowly,
//      rocking like a leaf. "...Was that the highest? ...Did she see?"
//
// About fifty seconds. Everything warns first (dotted, a mark, or a flock's cry before it comes), and hits
// harder than its panic phase (DMG, about 1.1 times its 220). The things here move by their own clocks.

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const rand = (a, b) => a + Math.random() * (b - a);
const ease = (k) => {
  const u = clamp(k, 0, 1);
  return u * u * (3 - 2 * u);
};
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}

// Its panic phase hits for 220; this about 1.1 times that. (3 Dec 2026, Patrick: too much damage: was 320.
// 24 Nov 2026: was 212, far too soft.)
const DMG = 240;
// The box, torn open over the whole stage.
const WIDE = { x: 4, y: 4, w: 312, h: 156 };
const MID = { x: WIDE.x + WIDE.w / 2, y: WIDE.y + WIDE.h / 2 };
const OPEN = 0.45;
// The song: 'higher' is 22.3 seconds and stops dead at its end. Played twice, the second ending as the
// string parts.
const HIGHER = 22.3;
const SLAM = 0.5;
const P1 = SLAM + 0.8;
const P2 = SLAM + 15;
const P3 = SLAM + 29.5;
const PART = SLAM + 2 * HIGHER; // the string parts, the song stops dead
const END = PART + 4.8;
// The string: how long it can be, and how fast you swing and reel.
const L_MIN = 24;
const L_MAX = 150;
const SWING = 1.5;
const REEL = 72;
// The fuse: from the bottom of the string to the top over part 3.
const FUSE_SPEED = L_MAX / (PART - P3);

const HINTS = [
  [SLAM + 0.5, P1 + 3.5, 'finale_string'],
  [P1 + 3.5, P1 + 7, 'finale_smoke'],
  [P2, P2 + 4, 'finale_stars'],
  [P3, P3 + 4, 'finale_fuse'],
];

// ---------------------------------------------------------------------------
// Art: a soot gull, wings up and down; a band of cinders is the plain hfCinder from highflyer.js.
const P = { k: '#140e0c', d: '#2a2420', g: '#4a423c', l: '#6a625a', o: '#ff8a2a', y: '#ffd070' };
const gull = (up) => art(13, 8, (p) => {
  p.ellipse(6, 4, 3, 1.6, 'd');
  p.ellipse(9, 3, 1.4, 1.2, 'g');
  p.set(10, 3, 'o');
  if (up) { p.line(5, 3, 1, 0, 'g'); p.line(7, 3, 11, 0, 'g'); } else { p.line(5, 4, 1, 6, 'g'); p.line(7, 4, 11, 6, 'g'); }
  p.set(6, 3, 'l');
});
defineBulletArt('hfGull', { frames: [gull(true), gull(false)], palette: P, radius: 3.6, frameSeconds: 0.14 });

// ---------------------------------------------------------------------------
// The things on the stage.
class Thing {
  constructor({ warn = 0, life = 1 } = {}) {
    this.age = 0;
    this.warn = warn;
    this.life = life;
    this.dmg = DMG;
    this.grazed = false;
    this.drives = true;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.3;
  }

  edgeDistance() {
    return Infinity;
  }
}

// The string, from where it's held to your shadow, and the fuse burning up it. Harmless itself, but the
// fuse's ember, if it reaches you, burns.
class KiteString extends Thing {
  constructor(state) {
    super({ warn: 0, life: 9999 });
    this.s = state;
    this.drives = false;
  }

  isGone() {
    return this.s.done;
  }

  edgeDistance(px, py) {
    const s = this.s;
    if (!s.fuse || s.burnt || s.fuseAt < s.L - 2) return Infinity;
    return Math.hypot(px - s.soulX, py - s.soulY) - 1;
  }

  draw(ctx) {
    const s = this.s;
    if (s.burnt && s.burntFor > 0.6) return;
    ctx.save();
    ctx.globalAlpha = s.burnt ? 1 - s.burntFor / 0.6 : 1;
    // the string, with a slight sag
    const ax = s.ax;
    const ay = s.ay;
    const bx = s.soulX;
    const by = s.soulY;
    const mx = (ax + bx) / 2 + (by - ay) * 0.04;
    const my = (ay + by) / 2 + Math.abs(bx - ax) * 0.06;
    ctx.strokeStyle = '#d8d0bc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();
    // the reel, where it's held
    ctx.fillStyle = '#8a6a44';
    ctx.fillRect(Math.round(ax - 4), Math.round(ay - 2), 8, 4);
    ctx.fillStyle = '#d8d0bc';
    ctx.fillRect(Math.round(ax - 2), Math.round(ay - 1), 4, 2);
    // the fuse: burnt string below the ember, the ember on it
    if (s.fuse) {
      const k = clamp(s.fuseAt / Math.max(1, s.L), 0, 1);
      ctx.strokeStyle = '#2a2018';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      for (let i = 1; i <= 8; i++) {
        const u = (i / 8) * k;
        const qx = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * mx + u * u * bx;
        const qy = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * my + u * u * by;
        ctx.lineTo(qx, qy);
      }
      ctx.stroke();
      const ex = (1 - k) * (1 - k) * ax + 2 * k * (1 - k) * mx + k * k * bx;
      const ey = (1 - k) * (1 - k) * ay + 2 * k * (1 - k) * my + k * k * by;
      ctx.fillStyle = 'rgba(255, 138, 42, 0.35)';
      ctx.beginPath();
      ctx.arc(ex, ey, 6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = Math.floor(s.t * 14) % 2 ? '#ffd070' : '#ff8a2a';
      ctx.fillRect(Math.round(ex - 2), Math.round(ey - 2), 4, 4);
    }
    ctx.restore();
  }
}

// A flock of soot gulls bursting out of the smoke and across the stage: a chevron of seven, spread up and
// down about its height (the soul's, near enough). Shown first as a dotted band; reel in under it or let
// out over it.
class Flock extends Thing {
  constructor({ y, dir, warn, speed }) {
    super({ warn, life: (WIDE.w + 90) / speed });
    Object.assign(this, { y, dir, speed });
  }

  birds() {
    const t = Math.max(0, this.age - this.warn);
    const head = this.dir > 0 ? WIDE.x - 20 + t * this.speed : WIDE.x + WIDE.w + 20 - t * this.speed;
    const out = [];
    for (let i = -3; i <= 3; i++) out.push([head - this.dir * Math.abs(i) * 12, this.y + i * 9 + Math.sin(this.age * 6 + i) * 1.5]);
    return out;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let best = Infinity;
    for (const [x, y] of this.birds()) best = Math.min(best, Math.hypot(px - x, py - y));
    return best - 3.6;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
      ctx.strokeStyle = '#6a625a';
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      for (const yy of [this.y - 30, this.y + 30]) {
        ctx.moveTo(WIDE.x, yy);
        ctx.lineTo(WIDE.x + WIDE.w, yy);
      }
      ctx.stroke();
      // which way they'll come
      ctx.fillStyle = '#6a625a';
      const ex = this.dir > 0 ? WIDE.x + 6 : WIDE.x + WIDE.w - 10;
      ctx.fillRect(ex, this.y - 1, 4, 3);
      ctx.restore();
      return;
    }
    const a = new Shot({ x: 0, y: 0, art: 'hfGull' }).art;
    const f = a.frames[Math.floor(this.age / a.frameSeconds) % a.frames.length];
    for (const [x, y] of this.birds()) {
      if (this.dir < 0) {
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        ctx.scale(-1, 1);
        ctx.drawImage(f, -f.width / 2, -f.height / 2);
        ctx.restore();
      } else ctx.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height / 2));
    }
    ctx.restore();
  }
}

// The kite's tail sweeping through the sky like a clock hand, from a pivot above the stage. Its reach stops
// short of the bottom, and it shows dotted before it moves.
class Hand extends Thing {
  constructor({ px, py, reach, a0, sweeps, period, warn }) {
    super({ warn, life: sweeps * period });
    Object.assign(this, { px, py, reach, a0, period });
  }

  angle() {
    const t = Math.max(0, this.age - this.warn);
    const k = (t % (2 * this.period)) / this.period;
    const swing = k < 1 ? ease(k) : 1 - ease(k - 1);
    return this.a0 + (Math.PI - 2 * this.a0) * swing;
  }

  tip() {
    const a = this.angle();
    return [this.px + Math.cos(a) * this.reach, this.py + Math.sin(a) * this.reach];
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [tx, ty] = this.tip();
    return segDist(px, py, this.px, this.py, tx, ty) - 4;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
      ctx.strokeStyle = '#f2dc8a';
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(this.px, this.py, this.reach, this.a0, Math.PI - this.a0);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const [tx, ty] = this.tip();
    const a = this.angle();
    ctx.strokeStyle = '#9a9282';
    ctx.beginPath();
    ctx.moveTo(this.px, this.py);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    const n = Math.floor(this.reach / 12);
    const colours = [['#e2c45a', '#b0923a'], ['#c44a3e', '#f6f0e4'], ['#5a7ab8', '#34507e']];
    for (let i = 1; i <= n; i++) {
      const d = (i / n) * this.reach;
      const x = this.px + Math.cos(a) * d;
      const y = this.py + Math.sin(a) * d;
      const [c1, c2] = colours[i % 3];
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y - 4);
      ctx.lineTo(x - 5, y + 4);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 5, y - 4);
      ctx.lineTo(x + 5, y + 4);
      ctx.fill();
    }
    ctx.restore();
  }
}

// The Falling Star's rhythm: quick, quick, a breath, long.
const STAR_RHYTHM = [0, 0.18, 0.36, 0.9];

export function hfHigher(box, density) {
  let real = 0;
  let home = null;
  const fired = new Set();
  const once = (key, at) => {
    if (fired.has(key) || real < at) return false;
    fired.add(key);
    return true;
  };
  const words = (key) => textFile('enemies/highflyer.txt')[key]?.[0] ?? null;
  const tunes = [[0, null], [SLAM, 'higher'], [SLAM + HIGHER, 'higher'], [PART, null], [END - 0.4, 'starfall']];
  let tune = 0;
  // What the stage reads (kiteStage.js: `tear.kite`).
  const fin = { t: 0, still: 1, climb: 0, sky: 0, spent: 0, flash: 0, part: 0, say: null, sayAt: 0, sayKey: null, dark: 0, fall: 0 };
  // The string's state.
  const s = { ax: MID.x, ay: WIDE.y + WIDE.h - 4, theta: 0, L: 70, soulX: MID.x, soulY: MID.y, fuse: false, fuseAt: 0, burnt: false, burntFor: 0, done: false, t: 0, caught: 0 };
  let stringThing = null;
  const stars = [];
  let starsNext = P2 + 0.4;
  let flockNext = P1 + 1.2;
  let cinderNext = P1;
  let handNext = P2 + 2.5;

  const stage = () => {
    fin.t = real;
    fin.still = real < SLAM ? 1 : Math.max(0, 1 - (real - SLAM) / 0.5);
    fin.climb = real < SLAM ? 0 : real < PART ? Math.min(1, (real - SLAM) / 2) : 0;
    fin.sky = real < P2 - 2 ? 0 : real < P2 + 1 ? (real - P2 + 2) / 3 : 1;
    fin.part = real < P2 ? 1 : real < P3 ? 2 : real < PART ? 3 : 4;
    fin.spent = real >= PART ? Math.min(1, (real - PART) / 3) : 0;
    fin.dark = real < PART ? Math.min(1, real / 0.6) : Math.max(0, 1 - (real - PART) / 3);
    let said = null;
    if (real < SLAM + 1.2) said = 'finale foe';
    else if (real < SLAM + 3.6) said = 'finale_go foe';
    else if (real >= PART + 1.4 && real < END - 0.2) said = 'finale_spent foe';
    if (said && fin.sayKey !== said) { fin.sayKey = said; fin.say = words(said); fin.sayAt = real; }
    if (!said) { fin.sayKey = null; fin.say = null; }
    box.tear = { kite: fin };
  };

  // ON THE STRING: the soul's rule while the string holds.
  // (draft, 27 Nov 2026: simState and advance are the same sums, for the dodging bot of
  // tools/dodgeCheck.html and the whole-fight bot, which try their moves ahead with them; until now the
  // bot played this as if it could walk freely, so its numbers here meant nothing.)
  const mover = {
    simState: () => ({ x: 0, y: 0, theta: s.theta, L: s.L, time: real }),
    advance: (st, dir, fresh, dt) => {
      const dx = dir[0] > 0.3 ? 1 : dir[0] < -0.3 ? -1 : 0;
      const dy = dir[1] > 0.3 ? 1 : dir[1] < -0.3 ? -1 : 0;
      st.theta = clamp(st.theta + dx * SWING * dt, -1.25, 1.25);
      st.L = clamp(st.L - dy * REEL * dt, L_MIN, L_MAX);
      st.time += dt;
      const ax = MID.x + Math.sin((st.time - SLAM) * 0.35) * 70;
      st.x = ax + Math.sin(st.theta) * st.L;
      st.y = s.ay - Math.cos(st.theta) * st.L;
    },
    update: (soul, dt, input) => {
      soul.focused = false;
      const dx = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
      const dy = (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0);
      s.theta = clamp(s.theta + dx * SWING * dt, -1.25, 1.25);
      s.L = clamp(s.L - dy * REEL * dt, L_MIN, L_MAX);
      soul.x = s.ax + Math.sin(s.theta) * s.L;
      soul.y = s.ay - Math.cos(s.theta) * s.L;
    },
  };

  return {
    duration: END,
    keepsTime: true,
    // Its turn cut short (a flinch shortens even a finale): the song it stopped still comes back, from the
    // star's section, as it would have at the end.
    turnOver: (alive) => {
      if (!alive || tune >= tunes.length) return;
      tune = tunes.length;
      music.play('kiteBattle', null, 'starfall');
    },
    update: (dt, bullets, soul) => {
      const step = dt / density;
      real += step;
      s.t = real;
      stage();
      fin.flash = Math.max(0, fin.flash - step * 2.2);
      while (tune < tunes.length && real >= tunes[tune][0]) {
        const [, from] = tunes[tune++];
        music.play(from ? 'kiteBattle' : null, null, from);
      }
      // The box tears open at the slam, and closes back at the very end.
      if (!home) home = { x: box.x, y: box.y, w: box.w, h: box.h };
      const open = real < SLAM ? 0 : real < SLAM + OPEN ? ease((real - SLAM) / OPEN) : real > END - 0.6 ? 1 - ease((real - END + 0.6) / 0.6) : 1;
      for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (WIDE[key] - home[key]) * open;
      const hintAt = HINTS.find(([from, to]) => real >= from && real < to);
      if (hintAt) box.hint = words(`deck_hint: ${hintAt[2]}`) ?? undefined;
      else delete box.hint;

      // THE OPENING.
      // (draft, 27 Nov 2026: its own sounds, finaleSounds.js: the string drawn tight and plucked in the
      // silence, the box tearing, a swell into each part, and the string parting at the end; the stage
      // shakes at the slam and when it parts.)
      if (once('cut', 0.02)) sfx('stingKite');
      if (once('slam', SLAM)) { sfx('boom'); sfx('shimmer'); sfx('ultTear'); fin.flash = 1; fin.shake = 0.5; }
      if (once('swell2', P2 - 0.33)) sfx('ultAct');
      if (once('swell3', P3 - 0.33)) sfx('ultAct');
      // On to the string, from where your shadow is.
      if (once('string', SLAM + 0.5)) {
        s.ax = MID.x;
        s.ay = WIDE.y + WIDE.h - 4;
        const dxs = soul.x - s.ax;
        const dys = s.ay - soul.y;
        s.L = clamp(Math.hypot(dxs, dys), 50, 110);
        s.theta = clamp(Math.atan2(dxs, Math.max(1, dys)), -1.0, 1.0);
        soul.mover = mover;
        soul.modeFlash = 0.5;
        stringThing = new KiteString(s);
        bullets.push(stringThing);
      }
      // Where it's held drifts along the bottom, slowly, the whole time.
      if (real >= SLAM + 0.5 && !s.burnt) s.ax = MID.x + Math.sin((real - SLAM) * 0.35) * 70;
      s.soulX = soul.x;
      s.soulY = soul.y;

      // 1. UP THROUGH THE SMOKE (and on, lighter, in part 3).
      const smoke = (real >= P1 && real < P2) || (real >= P3 && real < PART - 1.2);
      if (smoke && real >= cinderNext) {
        cinderNext = real + (real < P2 ? 0.1 : 0.18);
        // a cinder going down past you as you climb (it shows faint first)
        const x = rand(WIDE.x + 6, WIDE.x + WIDE.w - 6);
        bullets.push(new Shot({ x, y: WIDE.y - 4, vy: rand(85, 130), vx: rand(-14, 14), warn: 0.3, life: 3, art: 'hfCinder', dmg: DMG }));
      }
      if (smoke && real >= flockNext) {
        flockNext = real + (real < P2 ? 1.1 : 1.6);
        const y = clamp(soul.y + rand(-10, 10), WIDE.y + 14, WIDE.y + WIDE.h - 30);
        bullets.push(new Flock({ y, dir: Math.random() < 0.5 ? 1 : -1, warn: 1.0, speed: 175 }));
        sfx('whoosh');
      }

      // 2. ABOVE THE SMOKE: the stars in the Falling Star's shape, quicker each time; the tail like a clock hand.
      const sky = real >= P2 && real < PART - 1.0;
      if (sky && real >= starsNext) {
        const quick = real < P3 ? clamp(1 - (real - P2) / 16, 0.5, 0.85) : 0.55;
        starsNext = real + 1.25 * quick + (real >= P3 ? 0.4 : 0);
        const base = clamp(soul.x + rand(-70, 70), WIDE.x + 20, WIDE.x + WIDE.w - 20);
        STAR_RHYTHM.forEach((d, i) => stars.push({ at: real + d * quick, x: clamp(base + (i - 1.5) * 26 + rand(-6, 6), WIDE.x + 8, WIDE.x + WIDE.w - 8), long: i === 3 }));
      }
      while (stars.length && real >= stars[0].at) {
        const st = stars.shift();
        const warn = st.long ? 0.75 : 0.55;
        // a line of light down where it'll fall, then the star, falling straight through
        bullets.push(new Shot({ x: st.x, y: WIDE.y + 6, harmless: true, life: warn, art: 'hfMark' }));
        bullets.push(new Shot({ x: st.x, y: WIDE.y - 8, vy: st.long ? 170 : 210, warn, life: 1.6, art: 'hfStar', dmg: DMG }));
      }
      if (sky && real >= handNext) {
        handNext = real + (real < P3 ? 4.2 : 5);
        bullets.push(new Hand({ px: MID.x, py: WIDE.y - 14, reach: 110, a0: 0.25, sweeps: 2, period: 2.2, warn: 1.0 }));
      }

      // 3. THE FUSE.
      if (once('fuse', P3)) { s.fuse = true; s.fuseAt = 0; sfx('flare'); }
      if (s.fuse && !s.burnt) {
        s.fuseAt += FUSE_SPEED * step;
        // caught: it burns you (String's edgeDistance), and drops back a way
        if (s.fuseAt >= s.L - 2) {
          s.caught += step;
          if (s.caught > 0.15) { s.fuseAt = Math.max(0, s.L - 40); s.caught = 0; }
        } else s.caught = 0;
      }

      // THE END OF IT: the song stops dead, the string parts, the kite lets go.
      if (once('part', PART)) {
        s.burnt = true;
        s.fuse = false;
        soul.mover = null;
        soul.modeFlash = 0.4;
        fin.flash = 1;
        fin.shake = 0.6;
        sfx('shimmer');
        sfx('lastKite');
      }
      if (s.burnt) s.burntFor += step;
      if (real >= END - 0.1) s.done = true;
    },
  };
}
