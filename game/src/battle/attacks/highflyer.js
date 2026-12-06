import { defineBulletArt, Shot } from '../projectiles.js';
import { defineGuardianStar } from './guardianStar.js';
import { art } from '../../data/art/ch5Kit.js';
import { hfHigher } from './highflyerFinale.js';

// HIGHFLYER's attacks (src/data/enemies/highflyer.js): the kite that never came down, over the glass
// hollow (draft, 23 November 2026). It's a show-off, so every attack is one of its TRICKS, and every trick
// has one rule you learn (as with Jevil and Spamton), and the rule is the dodge:
//
// LOOK AT ME (phase 1): tricks, for an audience.
//   hfTail       TAIL WHIP. Its tail of bows lashes across the box from above or a side. The dotted fan is
//                where it sweeps; its reach stops short, so be past the end of it. The last bow flicks off
//                the tip like the crack of a whip. The tail gets longer as it goes.
//   hfLoop       LOOP THE LOOP. The ember-tipped string draws loops in the box (faint as it draws), and a
//                beat later each loop burns. Stand where no loop has been drawn yet.
//   hfSwoop      SWOOP. Its shadow passes over the box along a line (the warning), then it dives along the
//                line, pulls up, and sheds a fan of patches in its wind. Every third comes straight back.
//   hfLost       LOST PROPERTY. A hundred years of things it caught come tumbling down, each its own way:
//                feathers drift side to side, pages glide in long slants and turn at the walls, teaspoons drop
//                straight and fast, a hat spins round as it falls, a boot bounces. Read them by their shape.
// THE HIGH WIND (phase 2): the star wakes, and the sky joins in.
//   hfCrosswind  CROSSWIND. Bands of wind cross the box (streaks of ash first) and push your shadow along;
//                bows ride the lanes. Lean against it.
//   hfKnots      KNOTS. The string ties itself round the box in loops that tighten. Every knot has one loose
//                end: that's the way out. The last knot is round you.
//   hfPicture    THE PICTURE. It draws you a picture the way Linnet drew on it: a sun, a hill, a house, a
//                girl. The crayon lines burn as they're drawn. Then it colours in, everywhere but inside the
//                house: get in through the door. (In the panic it draws it again, in smoke.)
//   hfStarlight  STARLIGHT ON THE STICKS. The star at its cross flares and the two sticks become two beams of
//                star-light in an X, turning slowly; falling stars (the guardians' shared star) shake off in
//                the Falling Star's rhythm: quick, quick, a breath, long.
// DON'T TAKE ME DOWN (phase 3): it panics.
//   hfPanic      two of the tricks at once, the second a little lighter and a moment late.
//   hfSmoke      the picture again, drawn in smoke.
// And once, at the very end: HIGHER THAN EVER (hfHigher, highflyerFinale.js).
//
// Fair to dodge: everything warns first (dotted, faint, or a shadow), nothing moves faster than you can
// read, and nowhere is safe for a whole turn. Each attack is a factory (box, density, tools) => ({ duration,
// update }) (see dummy.js). Times are wall seconds (dt / density): calmed by TALK its density drops and its
// warnings get longer (`kindly`).

const P = {
  k: '#1c1612', g: '#86a46a', G: '#5c7848', y: '#e2c45a', Y: '#b0923a', u: '#f2dc8a',
  r: '#c44a3e', R: '#8a2e28', w: '#f6f0e4', b: '#5a7ab8', B: '#34507e', n: '#d8d0bc', N: '#9a9282',
  p: '#e8e0c6', q: '#8a806c', f: '#f4f4ee', F: '#9aa2a6', s: '#c8ccd4', S: '#7a8090', h: '#4a3a2a',
  H: '#2a2018', o: '#ff8a2a', O: '#ffd070', a: '#8e8a84', A: '#5e5a55', c: '#f0a0a8', e: '#221a1a',
};

// ---------------------------------------------------------------------------
// Bullet art

// A bow off its tail: two little triangles and a knot, in Linnet's colours.
const bow = (c1, c2) => art(11, 9, (p) => {
  p.poly([[5, 4], [0, 0], [0, 8]], c1);
  p.poly([[5, 4], [10, 0], [10, 8]], c2);
  p.set(5, 4, 'k');
  p.set(1, 2, 'w');
});
defineBulletArt('hfBowY', { frames: [bow('y', 'Y')], palette: P, radius: 3.6, spin: 2 });
defineBulletArt('hfBowR', { frames: [bow('r', 'w')], palette: P, radius: 3.6, spin: 2 });
defineBulletArt('hfBowB', { frames: [bow('b', 'B')], palette: P, radius: 3.6, spin: 2 });
const BOWS = ['hfBowY', 'hfBowR', 'hfBowB'];
// A patch, shed in its wind: a scrap of linen, the tablecloth, the hymn page.
defineBulletArt('hfPatchG', { frames: [art(8, 7, (p) => { p.poly([[0, 1], [7, 0], [6, 6], [1, 5]], 'g'); p.line(1, 2, 5, 2, 'G'); })], palette: P, radius: 3, spin: 4 });
defineBulletArt('hfPatchR', { frames: [art(8, 8, (p) => { p.rect(0, 0, 8, 8, 'w'); for (let i = 0; i < 8; i += 2) for (let j = 0; j < 8; j += 2) if ((i + j) % 4 === 0) p.rect(i, j, 2, 2, 'r'); })], palette: P, radius: 3, spin: 3 });
// Lost property: a gull feather, a hymn-book page, a teaspoon, a hat, a boot.
defineBulletArt('hfFeather', { frames: [art(5, 13, (p) => { p.line(2, 0, 2, 12, 'F'); p.ellipse(2, 5, 1.6, 4.5, 'f'); p.line(2, 1, 2, 9, 'F'); })], palette: P, radius: 2.6 });
defineBulletArt('hfPage', { frames: [art(12, 9, (p) => { p.rect(0, 0, 12, 9, 'p'); for (let y = 2; y < 8; y += 2) p.line(1, y, 10, y, 'q'); p.rect(0, 0, 12, 1, 'q'); })], palette: P, radius: 4, rotate: true });
defineBulletArt('hfSpoon', { frames: [art(5, 13, (p) => { p.ellipse(2, 10, 2, 2.6, 's'); p.line(2, 0, 2, 8, 'S'); p.set(1, 9, 'w'); })], palette: P, radius: 2.4 });
defineBulletArt('hfHat', { frames: [art(14, 9, (p) => { p.ellipse(7, 7, 6.6, 1.6, 'h'); p.rect(3, 1, 8, 6, 'h'); p.rect(3, 5, 8, 1, 'r'); p.rect(4, 1, 6, 1, 'H'); })], palette: P, radius: 4.6, spin: 5 });
defineBulletArt('hfBoot', { frames: [art(11, 12, (p) => { p.rect(2, 0, 5, 8, 'h'); p.rect(2, 8, 9, 3, 'h'); p.rect(2, 11, 9, 1, 'H'); p.line(3, 2, 6, 2, 'H'); })], palette: P, radius: 4.4 });
// Ash and a cinder (the crosswind's streaks, the smoke).
defineBulletArt('hfCinder', { frames: [art(4, 4, (p) => { p.rect(1, 1, 2, 2, 'o'); p.set(1, 1, 'O'); }, false), art(4, 4, (p) => { p.rect(1, 1, 2, 2, 'O'); }, false)], palette: P, radius: 1.6, frameSeconds: 0.1 });
// The guardians' shared Falling Star.
defineGuardianStar('hfStar', { radius: 4.5 });
// Where a star will land: a ring on the floor.
defineBulletArt('hfMark', { frames: [art(11, 5, (p) => p.ring(5, 2, 4.6, 1.6, 'O', 1), false)], palette: P, radius: 1, rim: false });

const TAU = Math.PI * 2;
const LONG = 11.5;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.25 : 0.65);
// Warnings: longer when TALK has calmed it (density under 1), shorter as it heats up phase by phase (over 1).
const kindly = (density) => (density >= 1 ? 1 / (1 + (Math.min(density, 1.5) - 1) * 0.9) : 1 + (1 - Math.max(density, 0.6)) * 0.8);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}
const look = (name) => new Shot({ x: 0, y: 0, art: name }).art;
function sprite(ctx, a, x, y, age, angle = 0) {
  const f = a.frames[Math.floor(age / a.frameSeconds) % a.frames.length];
  if (angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(f, -f.width / 2, -f.height / 2);
    ctx.restore();
    return;
  }
  ctx.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height / 2));
}
// A clock that only counts (its tricks aren't tied to the beat; the song is too quick to dance to).
function clock(density) {
  let t = 0;
  return (dt) => (t += dt / density);
}
// Where you're heading: watches the shadow and guesses where it'll be `ahead` seconds on (kept in the box).
// (3 Dec 2026) The tricks aim there, so running in a straight line isn't enough; stopping or turning is.
function tracker(box) {
  let px = null;
  let py = null;
  let vx = 0;
  let vy = 0;
  return {
    watch(soul, dt) {
      if (px !== null && dt > 0) {
        const k = Math.min(1, dt * 8);
        vx += ((soul.x - px) / dt - vx) * k;
        vy += ((soul.y - py) / dt - vy) * k;
      }
      px = soul.x;
      py = soul.y;
    },
    at(soul, ahead) {
      return [clamp(soul.x + vx * ahead, box.x + 4, box.x + box.w - 4), clamp(soul.y + vy * ahead, box.y + 4, box.y + box.h - 4)];
    },
  };
}

// A timetable: gives back the indexes of the times that have come.
function timetable(times) {
  let i = 0;
  return (t) => {
    const due = [];
    while (i < times.length && t >= times[i]) due.push(i++);
    return due;
  };
}
const every = (a, b, gap) => Array.from({ length: Math.floor((b - a) / gap) + 1 }, (_, i) => a + i * gap);

// ---------------------------------------------------------------------------
// The things in the box that aren't plain shots. Each keeps its own clock (`age`): warned (harmless,
// dotted or faint) for `warn` seconds, then solid for `life`.
class Thing {
  constructor({ warn = 0, life = 1 } = {}) {
    this.age = 0;
    this.warn = warn;
    this.life = life;
    this.dmg = null;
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
    return this.age >= this.warn + this.life + 0.25;
  }

  edgeDistance() {
    return Infinity;
  }

  fade() {
    const over = this.age - (this.warn + this.life);
    return over > 0 ? Math.max(0, 1 - over / 0.25) : 1;
  }
}

// TAIL WHIP: the tail, hanging from `anchor` (off the box), swings from angle a0 to a1 over `life` seconds.
// Its `reach` stops short of the far side. Warned as the dotted fan it will sweep.
class Tail extends Thing {
  constructor({ ax, ay, a0, a1, reach, warn, life }) {
    super({ warn, life });
    Object.assign(this, { ax, ay, a0, a1, reach });
    this.cracked = false;
  }

  angleNow() {
    const k = clamp((this.age - this.warn) / this.life, 0, 1);
    // a whip: slow, then very fast through the middle, then slow
    const e = 0.5 - Math.cos(k * Math.PI) / 2;
    return this.a0 + (this.a1 - this.a0) * e;
  }

  tip() {
    const a = this.angleNow();
    return [this.ax + Math.cos(a) * this.reach, this.ay + Math.sin(a) * this.reach];
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [tx, ty] = this.tip();
    return segDist(px, py, this.ax, this.ay, tx, ty) - 4;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // the fan it will sweep, dotted
      ctx.globalAlpha = blink(this.age);
      ctx.strokeStyle = '#f2dc8a';
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.ax, this.ay);
      ctx.arc(this.ax, this.ay, this.reach, Math.min(this.a0, this.a1), Math.max(this.a0, this.a1));
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.globalAlpha = this.fade();
    const a = this.angleNow();
    const n = Math.floor(this.reach / 11);
    // the string of the tail, then its bows along it
    ctx.strokeStyle = '#9a9282';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.ax, this.ay);
    const [tx, ty] = this.tip();
    ctx.lineTo(tx, ty);
    ctx.stroke();
    for (let i = 1; i <= n; i++) {
      const d = (i / n) * this.reach;
      sprite(ctx, look(BOWS[i % 3]), this.ax + Math.cos(a) * d, this.ay + Math.sin(a) * d, this.age, a + Math.PI / 2);
    }
    ctx.restore();
  }
}

// LOOP THE LOOP: a loop of burning string. The pen draws it (faint, harmless) over `draw` seconds, it
// waits, then burns for `life`.
class Loop extends Thing {
  constructor({ cx, cy, r, draw: drawT, warn, life, smoke = false }) {
    super({ warn, life });
    Object.assign(this, { cx, cy, r, drawT, smoke });
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.abs(Math.hypot(px - this.cx, py - this.cy) - this.r) - 2;
  }

  draw(ctx) {
    ctx.save();
    const drawn = clamp(this.age / this.drawT, 0, 1);
    if (this.age < this.warn) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = this.smoke ? '#9a968e' : '#d8d0bc';
      ctx.setLineDash([2, 2]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, this.r, -Math.PI / 2, -Math.PI / 2 + drawn * TAU);
      ctx.stroke();
      // the pen: the string's ember tip
      if (drawn < 1) {
        const a = -Math.PI / 2 + drawn * TAU;
        ctx.fillStyle = '#ffd070';
        ctx.fillRect(Math.round(this.cx + Math.cos(a) * this.r - 1), Math.round(this.cy + Math.sin(a) * this.r - 1), 3, 3);
      }
      ctx.restore();
      return;
    }
    ctx.globalAlpha = this.fade();
    ctx.strokeStyle = this.smoke ? '#c8c4bb' : '#ff8a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, this.r, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = this.smoke ? '#ffffff' : '#ffd070';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

// SWOOP: the kite's shadow crosses first along the line (harmless), then the kite dives down it.
class Dive extends Thing {
  constructor({ x0, y0, x1, y1, warn, life }) {
    super({ warn, life });
    Object.assign(this, { x0, y0, x1, y1 });
  }

  at(k) {
    return [this.x0 + (this.x1 - this.x0) * k, this.y0 + (this.y1 - this.y0) * k];
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const k = (this.age - this.warn) / this.life;
    const [x, y] = this.at(k);
    return Math.hypot(px - x, py - y) - 9;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // its shadow, gliding along the line, and the line dotted
      const k = clamp(this.age / this.warn, 0, 1);
      const [x, y] = this.at(k);
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x + 8, y - 2);
      ctx.lineTo(x, y + 14);
      ctx.lineTo(x - 8, y - 2);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = blink(this.age) * 0.7;
      ctx.strokeStyle = '#f2dc8a';
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(this.x0, this.y0);
      ctx.lineTo(this.x1, this.y1);
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.globalAlpha = this.fade();
    const k = clamp((this.age - this.warn) / this.life, 0, 1);
    const [x, y] = this.at(k);
    const ang = Math.atan2(this.y1 - this.y0, this.x1 - this.x0) - Math.PI / 2;
    ctx.translate(x, y);
    ctx.rotate(ang);
    // the kite itself, diving nose first: a diamond of green and yellow
    const quad = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fill(); };
    quad([[0, 13], [-9, 2], [0, 2]], '#e2c45a');
    quad([[0, 13], [9, 2], [0, 2]], '#86a46a');
    quad([[0, -7], [-9, 2], [0, 2]], '#86a46a');
    quad([[0, -7], [9, 2], [0, 2]], '#e2c45a');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, 1, 3, 3);
    ctx.restore();
  }
}

// LOST PROPERTY: a thing falling its own way. `move(t)` gives where it is t seconds after it comes in.
class Faller extends Thing {
  constructor({ artName, move, warn, life, angle = null }) {
    super({ warn, life });
    Object.assign(this, { a: look(artName), move, angleOf: angle });
    this.r = this.a.radius;
  }

  pos() {
    return this.move(Math.max(0, this.age - this.warn));
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [x, y] = this.pos();
    return Math.hypot(px - x, py - y) - this.r;
  }

  draw(ctx) {
    const [x, y] = this.pos();
    ctx.save();
    ctx.globalAlpha = this.age < this.warn ? 0.4 + 0.3 * blink(this.age) : this.fade();
    sprite(ctx, this.a, x, y, this.age, this.angleOf ? this.angleOf(Math.max(0, this.age - this.warn)) : 0);
    ctx.restore();
  }
}

// CROSSWIND: a lane of wind across the box, pushing whoever's in it. Streaks first, then the push.
class Lane extends Thing {
  constructor({ box, y, h, dir, warn, life, push }) {
    super({ warn, life });
    Object.assign(this, { box, y, h, dir, push });
    this.drives = false;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, this.y, b.w, this.h);
    ctx.clip();
    const on = this.active;
    ctx.globalAlpha = on ? 0.5 * this.fade() : 0.25 * blink(this.age) + 0.1;
    ctx.fillStyle = 'rgba(180, 176, 168, 0.12)';
    ctx.fillRect(b.x, this.y, b.w, this.h);
    ctx.fillStyle = '#b4b0a8';
    for (let i = 0; i < this.h; i += 4) {
      const off = ((this.age * (on ? 120 : 40) * this.dir + i * 37) % (b.w + 30) + b.w + 30) % (b.w + 30);
      ctx.fillRect(Math.round(b.x - 15 + off), Math.round(this.y + i), on ? 12 : 6, 1);
    }
    ctx.restore();
  }
}

// KNOTS: a loop of string round a point, tightening, with one loose end (a gap) to get out by.
class Knot extends Thing {
  constructor({ cx, cy, r0, r1, gapAt, gapW, warn, life, smoke = false }) {
    super({ warn, life });
    Object.assign(this, { cx, cy, r0, r1, gapAt, gapW, smoke });
  }

  radius() {
    const k = clamp((this.age - this.warn) / this.life, 0, 1);
    return this.r0 + (this.r1 - this.r0) * k * k;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const d = Math.hypot(px - this.cx, py - this.cy);
    const a = Math.atan2(py - this.cy, px - this.cx);
    const off = Math.abs(Math.atan2(Math.sin(a - this.gapAt), Math.cos(a - this.gapAt)));
    // in the gap there's no string (at its ends there is)
    if (off < this.gapW / 2 && d > 3) {
      const r = this.radius();
      const ex = this.cx + Math.cos(this.gapAt + this.gapW / 2) * r;
      const ey = this.cy + Math.sin(this.gapAt + this.gapW / 2) * r;
      const fx = this.cx + Math.cos(this.gapAt - this.gapW / 2) * r;
      const fy = this.cy + Math.sin(this.gapAt - this.gapW / 2) * r;
      return Math.min(Math.hypot(px - ex, py - ey), Math.hypot(px - fx, py - fy)) - 2;
    }
    return Math.abs(d - this.radius()) - 2;
  }

  draw(ctx) {
    const r = this.radius();
    ctx.save();
    ctx.globalAlpha = this.age < this.warn ? blink(this.age) : this.fade();
    ctx.strokeStyle = this.smoke ? '#c8c4bb' : '#d8d0bc';
    ctx.lineWidth = this.age < this.warn ? 1 : 2;
    if (this.age < this.warn) ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, r, this.gapAt + this.gapW / 2, this.gapAt - this.gapW / 2 + TAU);
    ctx.stroke();
    // the loose end, flicking out of the gap
    const ex = this.cx + Math.cos(this.gapAt + this.gapW / 2) * r;
    const ey = this.cy + Math.sin(this.gapAt + this.gapW / 2) * r;
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + Math.cos(this.gapAt) * 7 + Math.sin(this.age * 9) * 2, ey + Math.sin(this.gapAt) * 7);
    ctx.stroke();
    ctx.fillStyle = '#ffd070';
    ctx.fillRect(Math.round(ex - 1), Math.round(ey - 1), 2, 2);
    ctx.restore();
  }
}

// THE PICTURE: one crayon stroke (a polyline), drawn bit by bit (harmless as it's drawn), then solid.
class Stroke extends Thing {
  constructor({ pts, draw: drawT, warn, life, color, linger = 0 }) {
    super({ warn, life });
    Object.assign(this, { pts, drawT, color, linger });
    this.lens = [0];
    for (let i = 1; i < pts.length; i++) this.lens.push(this.lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let best = Infinity;
    for (let i = 1; i < this.pts.length; i++) best = Math.min(best, segDist(px, py, ...this.pts[i - 1], ...this.pts[i]));
    return best - 2;
  }

  path(ctx, upto) {
    ctx.beginPath();
    ctx.moveTo(...this.pts[0]);
    for (let i = 1; i < this.pts.length; i++) {
      if (this.lens[i] <= upto) ctx.lineTo(...this.pts[i]);
      else {
        const k = (upto - this.lens[i - 1]) / (this.lens[i] - this.lens[i - 1]);
        ctx.lineTo(this.pts[i - 1][0] + (this.pts[i][0] - this.pts[i - 1][0]) * k, this.pts[i - 1][1] + (this.pts[i][1] - this.pts[i - 1][1]) * k);
        break;
      }
    }
  }

  // (3 Dec 2026) Once it has burnt, it stays as a faint crayon mark (harmless) until `linger` runs out.
  isGone() {
    return this.age >= Math.max(this.warn + this.life + 0.25, this.linger);
  }

  draw(ctx) {
    ctx.save();
    const total = this.lens.at(-1);
    if (this.age >= this.warn + this.life + 0.25) {
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      this.path(ctx, total);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (this.age < this.warn) {
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = this.color;
      ctx.setLineDash([2, 2]);
      ctx.lineWidth = 1;
      this.path(ctx, total * clamp(this.age / this.drawT, 0, 1));
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.globalAlpha = this.fade();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    this.path(ctx, total);
    ctx.stroke();
    ctx.restore();
  }
}

// THE PICTURE, coloured in: crayon scribble over the whole box but a hole (the house's inside).
class Colouring extends Thing {
  constructor({ box, hole, warn, life, smoke }) {
    super({ warn, life });
    Object.assign(this, { box, hole, smoke });
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const h = this.hole;
    const inside = px > h.x && px < h.x + h.w && py > h.y && py < h.y + h.h;
    if (!inside) return -1;
    return Math.min(px - h.x, h.x + h.w - px, py - h.y, h.y + h.h - py) - 0.5;
  }

  draw(ctx) {
    const b = this.box;
    const h = this.hole;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.rect(h.x + h.w, h.y, -h.w, h.h);
    ctx.clip('evenodd');
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age) * 0.5;
      ctx.fillStyle = this.smoke ? 'rgba(200, 196, 187, 0.25)' : 'rgba(226, 196, 90, 0.22)';
      ctx.fillRect(b.x, b.y, b.w, b.h);
    } else {
      ctx.globalAlpha = 0.75 * this.fade();
      ctx.strokeStyle = this.smoke ? '#c8c4bb' : pick(['#e2c45a', '#86a46a']);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = -b.h; i < b.w; i += 5) {
        ctx.moveTo(b.x + i, b.y + b.h);
        ctx.lineTo(b.x + i + b.h, b.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

// STARLIGHT: two beams of star-light crossing at (cx, cy), turning.
class Beams extends Thing {
  constructor({ cx, cy, a0, spin, warn, life, box }) {
    super({ warn, life });
    Object.assign(this, { cx, cy, a0, spin, box });
  }

  angle() {
    return this.a0 + this.spin * Math.max(0, this.age - this.warn);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const a = this.angle();
    let best = Infinity;
    for (const b of [a, a + Math.PI / 2]) {
      const dx = Math.cos(b);
      const dy = Math.sin(b);
      best = Math.min(best, Math.abs((px - this.cx) * dy - (py - this.cy) * dx));
    }
    return best - 3;
  }

  draw(ctx) {
    const b = this.box;
    const a = this.angle();
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const warn = this.age < this.warn;
    ctx.globalAlpha = warn ? blink(this.age) : this.fade();
    for (const ang of [a, a + Math.PI / 2]) {
      const dx = Math.cos(ang) * 300;
      const dy = Math.sin(ang) * 300;
      if (warn) {
        ctx.strokeStyle = '#bff4ff';
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = 'rgba(191, 244, 255, 0.55)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(this.cx - dx, this.cy - dy);
        ctx.lineTo(this.cx + dx, this.cy + dy);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
      }
      ctx.beginPath();
      ctx.moveTo(this.cx - dx, this.cy - dy);
      ctx.lineTo(this.cx + dx, this.cy + dy);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// The Falling Star's rhythm: quick, quick, a breath, long (in seconds from the first).
const STAR_RHYTHM = [0, 0.22, 0.44, 1.0];

// ---------------------------------------------------------------------------
// (3 Dec 2026, Patrick: 'they fill up the entire box and are unavoidable'.) Redone from the ground up:
// ONE trick at a time (no second attack layered on top, in any phase), and every trick leaves at least
// half the box safe at any moment, with warnings long enough to cross the box (the shadow moves 80 px a
// second; the box is 80 wide). The 23-24 Nov versions are in notes/attack-backup-2026-12-03/.
// Times are wall seconds; `spread` widens the gaps when TALK calms it, and `kindly` lengthens warnings.
const spread = (density) => 1 / clamp(density, 0.5, 1.5);

export const HIGHFLYER_ATTACKS = {
  // TAIL WHIP. One whip at a time, from above or a side in turn. Its reach stops at the middle of the box
  // (from above, a little past it): the dotted fan shows the half it sweeps; be in the other half. The last
  // bow cracks off the tip and flies on, slowly.
  hfTail(box, density, { second = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    // 3 Dec 2026 (Patrick: too fast, and two at once covered the whole box): was 0.85 apart, swinging in
    // 0.42 s, with the answer from the far wall landing on top of the first. Now one swing at a time.
    const gap = (second ? 2.0 : 1.9) * spread(density);
    const SWING_T = 0.8;
    const due = timetable(every(0.5, 10.2, gap));
    const aim = tracker(box);
    const answers = [];
    return {
      duration: second ? 10 : LONG,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        aim.watch(soul, dt / density);
        // the answer: the other wall whips back once the first has swept (its own fan warns as the first swings)
        while (answers.length && t >= answers[0].at) {
          const a = answers.shift();
          const ay = clamp(aim.at(soul, 0.5)[1] + rand(-6, 6), Y + 18, Y + H - 18);
          const tail = new Tail({ ax: a.ax, ay, a0: a.a0, a1: a.a1, reach: a.reach, warn: a.warn, life: SWING_T });
          bullets.push(tail);
          bullets.push(new Crack(tail, kind));
        }
        for (const k of due(t)) {
          const grow = Math.min(1, k / 6);
          const side = ['top', 'left', 'right', 'top', 'right', 'left'][k % 6];
          const warn = 0.8 * kind;
          let tail;
          if (side === 'top') {
            // a pendulum from above the middle; reaches 40-50% down the box
            const ax = X + W / 2 + rand(-8, 8);
            const ay = Y - 18;
            const reach = 18 + H * (0.38 + 0.06 * grow);
            const l2r = Math.random() < 0.5;
            tail = new Tail({ ax, ay, a0: l2r ? Math.PI * 0.85 : Math.PI * 0.15, a1: l2r ? Math.PI * 0.15 : Math.PI * 0.85, reach, warn, life: SWING_T });
          } else {
            // from a side wall, sweeping across its own half; reaches 40-50% across
            const fromLeft = side === 'left';
            const ax = fromLeft ? X - 14 : X + W + 14;
            const ay = clamp(aim.at(soul, 0.6)[1] + rand(-6, 6), Y + 18, Y + H - 18);
            const reach = 14 + W * (0.38 + 0.05 * grow);
            const down = Math.random() < 0.5;
            const base = fromLeft ? 0 : Math.PI;
            const s = fromLeft ? 1 : -1;
            tail = new Tail({ ax, ay, a0: base - s * (down ? 1.1 : -1.1), a1: base + s * (down ? 1.1 : -1.1), reach, warn, life: SWING_T });
            if (!second && k >= 3) {
              const b0 = fromLeft ? Math.PI : 0;
              // starts warning as the first begins to swing, and only swings once the first has finished
              answers.push({ at: t + warn, ax: fromLeft ? X + W + 14 : X - 14, a0: b0 + s * (down ? 1.1 : -1.1), a1: b0 - s * (down ? 1.1 : -1.1), reach, warn: SWING_T + 0.1 });
            }
          }
          bullets.push(tail);
          bullets.push(new Crack(tail, kind));
        }
      },
    };
  },

  // LOOP THE LOOP. One small loop at a time, drawn round where you stand (every third through you); it
  // burns a beat after it's drawn. Step out while the pen is still drawing.
  hfLoop(box, density, { second = false, smoke = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const due = timetable(every(0.4, 10.6, Math.max(second ? 1.2 : 0.46, (second ? 1.5 : 0.55) * spread(density))));
    const aim = tracker(box);
    return {
      duration: second ? 10.5 : LONG,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        aim.watch(soul, dt / density);
        for (const k of due(t)) {
          const r = rand(10, 17);
          const [sx, sy] = aim.at(soul, 0.55);
          const through = k % 3 === 1;
          const off = through ? r : rand(0, r * 0.4);
          const a = rand(0, TAU);
          const cx = clamp(sx + Math.cos(a) * off, X + r * 0.5, X + W - r * 0.5);
          const cy = clamp(sy + Math.sin(a) * off, Y + r * 0.5, Y + H - r * 0.5);
          bullets.push(new Loop({ cx, cy, r, draw: 0.35, warn: 0.6 * kind, life: 0.6, smoke }));
        }
      },
    };
  },

  // SWOOP. Its shadow glides the line first; then the dive. As it pulls up a few patches blow on ahead of
  // it, along the way it was going (never back at you). Every third one comes straight back.
  hfSwoop(box, density, { second = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const due = timetable(every(0.5, 10.2, (second ? 2.2 : 0.78) * spread(density)));
    let last = null;
    const aim = tracker(box);
    return {
      duration: second ? 10 : LONG,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        aim.watch(soul, dt / density);
        for (const k of due(t)) {
          let line;
          const [sx, sy] = aim.at(soul, 0.6);
          if (k % 3 === 2 && last) {
            line = { x0: last.x1, y0: last.y1, x1: last.x0, y1: last.y0 };
          } else {
            const a = rand(0.35, 1.2) * (Math.random() < 0.5 ? 1 : -1) + Math.PI / 2;
            const dx = Math.cos(a) * 140;
            const dy = Math.sin(a) * 140;
            line = { x0: sx - dx, y0: sy - dy, x1: sx + dx, y1: sy + dy };
          }
          last = line;
          const warn = 0.62 * kind;
          const life = 0.33;
          bullets.push(new Dive({ ...line, warn, life }));
          // patches off its wind, from a little past where you were, on ahead along its line
          const along = Math.atan2(line.y1 - line.y0, line.x1 - line.x0);
          const mx = clamp((line.x0 + line.x1) / 2 + Math.cos(along) * 22, X + 6, X + W - 6);
          const my = clamp((line.y0 + line.y1) / 2 + Math.sin(along) * 22, Y + 6, Y + H - 6);
          const patches = second ? 3 : 6;
          for (let i = 0; i < patches; i++) {
            const ang = along + (i - (patches - 1) / 2) * 0.45;
            bullets.push(new Shot({ x: mx, y: my, vx: Math.cos(ang) * 75, vy: Math.sin(ang) * 75, warn: warn + life * 0.6, life: 1.8, art: i % 2 ? 'hfPatchG' : 'hfPatchR' }));
          }
        }
      },
    };
  },

  // LOST PROPERTY. Things fall, each its own way: feathers sway, pages glide and turn at the walls, spoons
  // drop fast and straight, a hat spins, a boot bounces once. A steady trickle, never a wall.
  hfLost(box, density, { second = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const due = timetable(every(0.3, 10.6, (second ? 0.5 : 0.13) * spread(density)));
    const aim = tracker(box);
    const KINDS = ['feather', 'page', 'spoon', 'hat', 'boot', 'feather', 'spoon', 'page'];
    return {
      duration: second ? 10.5 : LONG,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        aim.watch(soul, dt / density);
        for (const k of due(t)) {
          const kindOf = KINDS[(k * 5 + Math.floor(Math.random() * 3)) % KINDS.length];
          const x0 = clamp(aim.at(soul, 1.0)[0] + rand(-W * 0.38, W * 0.38), X + 8, X + W - 8);
          const y0 = Y - 8;
          const warn = 0.5 * kind;
          let move;
          let artName;
          let angle = null;
          let life;
          if (kindOf === 'feather') {
            artName = 'hfFeather';
            const ph = rand(0, TAU);
            move = (s) => [clamp(x0 + Math.sin(s * 2.6 + ph) * 14, X + 3, X + W - 3), y0 + 29 * s];
            angle = (s) => Math.cos(s * 2.2 + ph) * 0.8;
            life = (H + 16) / 29;
          } else if (kindOf === 'page') {
            artName = 'hfPage';
            const dir = Math.random() < 0.5 ? 1 : -1;
            move = (s) => {
              const span = W - 12;
              let u = ((x0 - X - 6) + dir * 43 * s) % (2 * span);
              if (u < 0) u += 2 * span;
              const x = X + 6 + (u < span ? u : 2 * span - u);
              return [x, y0 + 31 * s];
            };
            angle = (s) => Math.sin(s * 3) * 0.3;
            life = (H + 16) / 31;
          } else if (kindOf === 'spoon') {
            artName = 'hfSpoon';
            move = (s) => [x0, y0 + 36 * s + 85 * s * s];
            life = 1.5;
          } else if (kindOf === 'hat') {
            artName = 'hfHat';
            const ph = rand(0, TAU);
            move = (s) => [clamp(x0 + Math.cos(s * 3 + ph) * 12, X + 6, X + W - 6), y0 + 27 * s + Math.sin(s * 3 + ph) * 6];
            life = (H + 20) / 27;
          } else {
            artName = 'hfBoot';
            const vx = rand(20, 34) * (Math.random() < 0.5 ? 1 : -1);
            const floor = Y + H - 6;
            const g = 300;
            const tHit = Math.sqrt((2 * (floor - y0)) / g);
            move = (s) => {
              const x = clamp(x0 + vx * s, X + 5, X + W - 5);
              if (s < tHit) return [x, y0 + 0.5 * g * s * s];
              const u = s - tHit;
              const v = g * tHit * 0.55;
              return [x, floor - v * u + 0.5 * g * u * u];
            };
            life = tHit * 2.5;
          }
          bullets.push(new Faller({ artName, move, warn, life, angle }));
        }
      },
    };
  },

  // CROSSWIND. One lane of wind at a time crosses the box (streaks first), pushing you along it; a few bows
  // ride it. Step out of the lane, or lean against it.
  hfCrosswind(box, density, { second = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const due = timetable(every(0.2, 9.8, (second ? 2.6 : 1.2) * spread(density)));
    const lanes = [];
    const bowsDue = timetable(every(0.9, 11, second ? 0.5 : 0.16));
    const aim = tracker(box);
    return {
      duration: second ? 10.5 : LONG,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        aim.watch(soul, dt / density);
        for (const k of due(t)) {
          // three narrow lanes, turn and turn about (13 px each: half the box stays still air), one where
          // you're heading; the gaps between them move each time
          const h = 13;
          const y1 = clamp(aim.at(soul, 0.6)[1] - h / 2, Y, Y + H - h);
          const free = [];
          for (let y = Y; y + h <= Y + H; y += 1) if (Math.abs(y - y1) >= h + 9) free.push(y);
          const ys = [y1];
          while (ys.length < 3 && free.length) {
            const y = pick(free);
            ys.push(y);
            for (let i = free.length - 1; i >= 0; i--) if (Math.abs(free[i] - y) < h + 9) free.splice(i, 1);
          }
          const dir = k % 2 ? 1 : -1;
          for (const [y, d] of (second ? ys.slice(0, 1) : ys).map((y, i) => [y, i % 2 ? -dir : dir])) {
            const lane = new Lane({ box, y, h, dir: d, warn: 0.75 * kind, life: 1.7, push: 66 });
            lanes.push(lane);
            bullets.push(lane);
          }
        }
        for (const lane of lanes) {
          if (!lane.active) continue;
          if (soul.y > lane.y && soul.y < lane.y + lane.h) soul.x = clamp(soul.x + lane.dir * lane.push * dt, X + 3, X + W - 3);
        }
        for (const _ of bowsDue(t)) {
          const live = lanes.filter((l) => l.active);
          if (!live.length) continue;
          const lane = pick(live.slice(-3));
          const x = lane.dir > 0 ? X - 6 : X + W + 6;
          bullets.push(new Shot({ x, y: lane.y + lane.h / 2 + rand(-3, 3), vx: lane.dir * rand(95, 115), vy: 0, life: 2.4, art: pick(BOWS) }));
        }
      },
    };
  },

  // KNOTS. One loop of string at a time, tightening, with a wide loose end to get out by; every other one
  // round you, the others somewhere else in the box. Walk out before it tightens, or out through the gap.
  hfKnots(box, density, { second = false, smoke = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const s = spread(density);
    const due = timetable((second ? [0.5, 3.8, 7.1] : [0.3, 2.0, 3.7, 5.4, 7.1, 8.8]).map((v) => v * s));
    return {
      duration: second ? 10.5 : LONG,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        for (const k of due(t)) {
          const round = k % 2 === 0;
          const cx = round ? clamp(soul.x, X + 18, X + W - 18) : rand(X + 18, X + W - 18);
          const cy = round ? clamp(soul.y, Y + 18, Y + H - 18) : rand(Y + 18, Y + H - 18);
          const r0 = rand(24, 30);
          const gapAt = Math.atan2(Y + H / 2 - cy, X + W / 2 - cx) + rand(-0.8, 0.8);
          bullets.push(new Knot({ cx, cy, r0, r1: 3, gapAt, gapW: 1.15, warn: 0.8 * kind, life: 1.7, smoke }));
        }
      },
    };
  },

  // THE PICTURE. A sun, a hill, a house, a girl, stroke by stroke; each line burns for a moment once it's
  // down, then stays as a faint crayon mark. Then it colours in everywhere but inside the house: get in
  // (the dotted fill warns for nearly two seconds; the house is big).
  hfPicture(box, density, { second = false, smoke = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    const strokes = [];
    let plan = null;
    let at = 0;
    const colour = (c) => (smoke ? '#c8c4bb' : c);
    const end = second ? 11 : LONG;
    return {
      duration: end,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        if (!plan) {
          const hw = 34;
          const hh = 26;
          // the house on the far side from you; the sun and the girl on your side
          const left = soul.x >= X + W / 2;
          const hx = left ? X + 4 : X + W - hw - 4;
          const hy = Y + H * 0.38;
          const door = { x: hx + hw / 2 - 7, w: 14 };
          const sunX = left ? X + W - 14 : X + 14;
          const sunY = Y + 14;
          const circle = (cx, cy, r, n = 14) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos((i / n) * TAU) * r, cy + Math.sin((i / n) * TAU) * r]);
          const gx = left ? X + W - 16 : X + 16;
          const gy = Y + H - 14;
          plan = [
            { at: 0.3, pts: circle(sunX, sunY, 7), c: '#e2c45a' },
            { at: 1.0, pts: [[sunX - 14, sunY], [sunX - 9, sunY]], c: '#e2c45a' },
            { at: 1.1, pts: [[sunX, sunY + 10], [sunX, sunY + 15]], c: '#e2c45a' },
            // the hill, low across the bottom
            { at: 1.7, pts: Array.from({ length: 13 }, (_, i) => [X + W * (0.12 + (i / 12) * 0.76), Y + H - 3 - Math.sin((i / 12) * Math.PI) * 5]), c: '#86a46a' },
            // the house: walls, the roof, the door left open
            { at: 2.9, pts: [[door.x, hy + hh], [hx, hy + hh], [hx, hy], [hx + hw, hy], [hx + hw, hy + hh], [door.x + door.w, hy + hh]], c: '#c44a3e' },
            { at: 3.9, pts: [[hx - 3, hy], [hx + hw / 2, hy - 12], [hx + hw + 3, hy]], c: '#c44a3e' },
            // the girl, with a kite on a string
            { at: 4.7, pts: circle(gx, gy - 12, 3, 8), c: '#221a1a' },
            { at: 5.1, pts: [[gx, gy - 9], [gx, gy - 1], [gx - 4, gy + 4], [gx, gy - 1], [gx + 4, gy + 4]], c: '#221a1a' },
            { at: 5.6, pts: [[gx - 5, gy - 7], [gx + 5, gy - 7], [gx + (left ? -10 : 10), gy - 26]], c: '#d8d0bc' },
          ];
          at = { hole: { x: hx + 2, y: hy + 2, w: hw - 4, h: hh - 4 }, fill: 6.6 };
        }
        while (strokes.length < plan.length && t >= plan[strokes.length].at) {
          const s = plan[strokes.length];
          const stroke = new Stroke({ pts: s.pts, draw: 0.5, warn: 0.8 * kind, life: 1.1, color: colour(s.c), linger: end });
          strokes.push(stroke);
          bullets.push(stroke);
          // as it catches, the pen spits embers at you (from the stroke's end); not the girl's strokes, which
          // come just before the colouring in, when you need to be getting into the house
          const [ex, ey] = s.pts.at(-1);
          const toYou = Math.atan2(soul.y - ey, soul.x - ex);
          for (const off of s.at < 4.5 ? [-0.22, 0, 0.22] : []) {
            bullets.push(new Shot({ x: ex, y: ey, vx: Math.cos(toYou + off) * 80, vy: Math.sin(toYou + off) * 80, warn: 0.8 * kind, life: 1.6, art: 'hfCinder' }));
          }
        }
        if (at.fill && t >= at.fill) {
          bullets.push(new Colouring({ box, hole: at.hole, warn: 1.35 * kind, life: 1.4, smoke }));
          at.fill = null;
        }
      },
    };
  },

  // STARLIGHT ON THE STICKS. The X of beams turns slowly through the middle; stars fall in the Falling
  // Star's rhythm, each where a ring shows first, and break into a few slow sparks.
  hfStarlight(box, density, { second = false } = {}) {
    const now = clock(density);
    const kind = kindly(density);
    const { x: X, y: Y, w: W, h: H } = box;
    let beams = null;
    const groups = timetable(every(1.3, 10, (second ? 2.6 : 1.4) * spread(density)));
    const drops = [];
    const aim = tracker(box);
    const end = second ? 10.5 : LONG;
    return {
      duration: end,
      update: (dt, bullets, soul) => {
        const t = now(dt);
        aim.watch(soul, dt / density);
        if (!beams) {
          const spin = (Math.random() < 0.5 ? 1 : -1) * (second ? 0.34 : 0.55) * Math.min(1.25, density);
          beams = new Beams({ cx: X + W / 2, cy: Y + H / 2, a0: Math.atan2(soul.y - Y - H / 2, soul.x - X - W / 2) + Math.PI / 4, spin, warn: 1.2 * kind, life: end - 1.3, box });
          bullets.push(beams);
        }
        for (const g of groups(t)) {
          const cols = [0, 1, 2, 3].map((i) => clamp(aim.at(soul, 0.8)[0] + (i === 3 ? rand(-4, 4) : rand(-W * 0.35, W * 0.35)), X + 6, X + W - 6));
          STAR_RHYTHM.forEach((dtS, i) => drops.push({ at: t + dtS, x: cols[i], long: i === 3, g }));
        }
        while (drops.length && t >= drops[0].at) {
          const d = drops.shift();
          // the long one lands right where you're heading
          const y = d.long ? clamp(aim.at(soul, 0.8)[1], Y + H * 0.3, Y + H - 8) : rand(Y + H * 0.35, Y + H - 8);
          const warn = (d.long ? 1.0 : 0.75) * kind;
          bullets.push(new Shot({ x: d.x, y, harmless: true, life: warn, art: 'hfMark' }));
          bullets.push(new Shot({ x: d.x, y: Y - 6, vy: (y - Y + 6) / warn, warn: 0, life: warn, art: 'hfStar', harmless: true }));
          // the long one lands as a ring of star-fire round where it fell (drawn as it comes down)
          if (d.long) bullets.push(new Loop({ cx: d.x, cy: y, r: rand(11, 14), draw: warn * 0.8, warn, life: 0.6 }));
          // and where any lands: a little burst
          const n = d.long ? 7 : 4;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + rand(0, 0.6);
            bullets.push(new Shot({ x: d.x, y, vx: Math.cos(a) * 58, vy: Math.sin(a) * 58, warn, life: 1.3, art: 'hfCinder' }));
          }
        }
      },
    };
  },
};

// The crack of the whip: the last bow flicking off the tail's tip at the bottom of its swing.
class Crack extends Thing {
  constructor(tail, kind) {
    super({ warn: tail.warn + tail.life * 0.55, life: 0 });
    this.tail = tail;
    this.kind = kind;
    this.fired = false;
    this.child = null;
  }

  update(dt) {
    super.update(dt);
    if (!this.fired && this.age >= this.warn) {
      this.fired = true;
      const [tx, ty] = this.tail.tip();
      const a = this.tail.angleNow() + Math.sign(this.tail.a1 - this.tail.a0) * Math.PI / 2;
      this.child = new Shot({ x: tx, y: ty, vx: Math.cos(a) * 75, vy: Math.sin(a) * 75, life: 1.8, art: pick(BOWS) });
      // (3 Dec 2026) and a second bow, a little behind and wider
      this.child2 = new Shot({ x: tx, y: ty, vx: Math.cos(a + 0.35) * 62, vy: Math.sin(a + 0.35) * 62, life: 1.8, art: pick(BOWS) });
    }
    if (this.child) this.child.update(dt);
    if (this.child2) this.child2.update(dt);
  }

  isGone(box) {
    return this.fired && (!this.child || this.child.isGone(box)) && (!this.child2 || this.child2.isGone(box));
  }

  edgeDistance(px, py) {
    return Math.min(this.child ? this.child.edgeDistance(px, py) : Infinity, this.child2 ? this.child2.edgeDistance(px, py) : Infinity);
  }

  draw(ctx) {
    if (this.child) this.child.draw(ctx);
    if (this.child2) this.child2.draw(ctx);
  }
}

// DON'T TAKE ME DOWN: two tricks at once, the second a little lighter and a moment late. (Pairs that
// read together; never two that both push you about.)
// (3 Dec 2026) Only pairs that leave room: the second is its light `second` form, from 2.5 s in.
const MIXES = [
  ['hfTail', 'hfLost'],
  ['hfLoop', 'hfSwoop'],
  ['hfCrosswind', 'hfLost'],
  ['hfKnots', 'hfLost'],
  ['hfSwoop', 'hfLoop'],
  ['hfTail', 'hfLoop'],
  ['hfStarlight', 'hfLost'],
];
HIGHFLYER_ATTACKS.hfPanic = (box, density, tools) => {
  const [a, b] = pick(MIXES);
  const first = HIGHFLYER_ATTACKS[a](box, density, tools);
  const second = HIGHFLYER_ATTACKS[b](box, density, { ...tools, second: true });
  let t = 0;
  const delay = 2.5;
  return {
    duration: Math.min(12.5, Math.max(first.duration, second.duration + delay)),
    update: (dt, bullets, soul) => {
      t += dt / density;
      first.update(dt, bullets, soul);
      if (t >= delay) second.update(dt, bullets, soul);
    },
  };
};
// In the panic it draws the picture again, in smoke (hfSmoke).
HIGHFLYER_ATTACKS.hfSmoke = (box, density, tools = {}) => HIGHFLYER_ATTACKS.hfPicture(box, density, { ...tools, smoke: true });
// Its finale (the panic phase's `finale`), never picked at random.
HIGHFLYER_ATTACKS.hfHigher = (box, density, tools) => hfHigher(box, density, tools);
