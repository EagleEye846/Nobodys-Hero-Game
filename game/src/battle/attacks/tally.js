import { defineGuardianStar } from './guardianStar.js';
import { defineBulletArt, Shot } from '../projectiles.js';
import { art } from '../../data/art/ch5Kit.js';
import { clamp, shuffleBag } from '../patternTools.js';
import { textFile } from '../../engine/textLoader.js';
import { music, sfx } from '../../audio/music.js';

// QUIRE's attacks: the Dead City's Welcome Register, a ledger woken by the splinter of the Fallen
// Star in its binding. It wished the count would come out right, so it counts forever, and it
// tries to add you to the count so the sum fits. Every attack is one of its CLERK'S GAMES, and
// each has one rule you learn (as with Madam Fairweather's party games), and the rule is the dodge:
//
// ROLL CALL (phase 1): it takes the register.
//   qRollCall  ROLL CALL. The box is the register: nine names in a grid. The Falling Star drops
//              onto the name it calls, and a moment later every other name is stamped ABSENT.
//              Stand on the called name. Later it calls a second name straight after the first.
//   qCount     THE COUNT. Tally strokes in fives: four come down one after another and stand
//              (one of them where you are: step aside), then the fifth is drawn slantwise across
//              them (its line shows dotted first): get above or below it in your gap. From the
//              fourth five it crosses back again, an X.
//   qError     SPOT THE ERROR. A page of sums, in rows or in ledger columns, and one of them is
//              wrong. The CHECKED stamp comes down on every sum but the wrong one: stand on it.
//              The stamps only show once the reading time's up, so it pays to read the sums.
// LATE FEES (phase 2): it charges.
//   qLateFees  LATE FEES. Everywhere you stand it writes a fee in red ink (wet for a moment,
//              then it hurts), and the fees stay longer as the total climbs. Keep moving, and
//              don't go back over your own tracks.
//   qSign      SIGN HERE. It holds out the quill and signs, in loops, across the box (the line
//              it will take shows dotted ahead). Stay near the pen but off the nib and the wet
//              ink: every so often the blotter comes down on everything not near the pen.
//   qPageTurn  PAGE TURN. Wet ink blots land on the far page, a blot in every square but one,
//              and the page turns over onto yours: the blots print there, big, the mirror image
//              across the spine. Be at the mirror of the clean square (the prints only show
//              dotted as the page turns), and the far page is stamped FILED as they land. Later
//              your own page is wet too, and the book turns either way up.
// THE MARGINS (phase 3): it runs out of room.
//   qMargins   THE MARGINS. It writes the page full, a line at a time, top to bottom, but never
//              past the red margin line: be in the margin. The margin swaps sides every page,
//              and on the last pages it writes a note down the margin too (the lines clear first).
//   qAlpha     ALPHABETICAL. Index cards fall, lettered. Catch them in order, A, B, C...: the one
//              it wants (gold) is safe and files itself when you touch it; the others hurt, and
//              any that lands unfiled spills its ink.
//   qEveryone  two of the games at once, the second a little lighter and a moment late.
// AND ONCE, AT THE END (the margins' `finale`):
//   qFinalTally THE FINAL TALLY. It counts the lanes of the box aloud and strikes through every one
//              it counted: stand in the number it skipped. Three acts (see it, at the bottom).
//
// Fair to dodge: everything is warned (blinks, or shows dotted where it will be), nothing moves
// faster than you can read, and nowhere is safe for a whole turn. The things in the box carry their
// own timetables (the pen's whole signature, a page's lines), so the dodging bot's copies, stepped
// ahead, know where they will be, as a player who has learnt the game does.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`; see dummy.js for
// the shape. Timings here are wall seconds (dt / density): its `density` only eases it when it's
// calmed (MERCY), and then the warnings get longer (`kindly`).
//
// 21 November 2026 (draft): all of these replace its old set (tally strokes, ink, pages, stamps,
// the falling star, quill, abacus, bookcase, roll call, margins), which was mostly a lot of
// things at once: backed up in notes/attack-backup-2026-11-21/tally.attacks.js.

const TP = {
  k: '#13101c', // outline
  p: '#eadfbb', // parchment
  P: '#bfae84', // parchment, shade
  q: '#8a7a56',
  i: '#2a3470', // ink, lit enough to read on the black box
  I: '#6a7cd0', // ink, brighter
  j: '#9aaaf0',
  l: '#a04a5e', // leather
  L: '#c8647c',
  r: '#e04a5a', // red
  R: '#9a2434',
  g: '#e8c060', // gold
  G: '#9a7220',
  s: '#c4f6ff', // star
  S: '#4ab8e0',
  w: '#ffffff',
};

// ---------------------------------------------------------------------------
// Bullet art

// The Falling Star: the guardians' shared four-pointed star (guardianStar.js). Here it only shows
// which name is called (harmless).
defineGuardianStar('qStar', { radius: 0.1 });
// A quill, nib to the right.
defineBulletArt('qQuill', {
  frames: [art(17, 7, (p) => { p.poly([[0, 3], [5, 1], [16, 1], [16, 5], [5, 5]], 'p'); p.line(5, 3, 15, 3, 'P'); for (const x of [8, 11, 14]) p.set(x, 1, 'w'); p.poly([[0, 3], [4, 2], [4, 4]], 'I'); p.set(0, 3, 'j'); })],
  palette: TP, radius: 2.5, rotate: true,
});
// An ink blot, wet and shining: two sizes (the big one is a blot once it's printed, spread).
const blot = (s, seed) => art(s, s, (p) => {
  const c = (s - 1) / 2;
  p.ellipse(c, c, c * 0.82, c * 0.82, 'I');
  for (let k = 0; k < 5; k++) {
    const a = seed + k * 1.3;
    p.ellipse(c + Math.cos(a) * c * 0.6, c + Math.sin(a) * c * 0.6, c * 0.34, c * 0.34, 'I');
  }
  p.ellipse(c, c, c * 0.5, c * 0.5, 'i');
  p.set(Math.round(c - c * 0.4), Math.round(c - c * 0.4), 'j');
});
defineBulletArt('qBlot', { frames: [blot(13, 0.3), blot(13, 0.9)], palette: TP, radius: 5, frameSeconds: 0.3 });
defineBulletArt('qBlotBig', { frames: [blot(27, 1.7), blot(27, 2.2)], palette: TP, radius: 13, frameSeconds: 0.3 });
// A drop of ink, spilt (an index card that landed unfiled).
defineBulletArt('qDrop', { frames: [art(5, 7, (p) => { p.poly([[2, 0], [4, 4], [2, 6], [0, 4]], 'I'); p.ellipse(2, 4, 1.6, 1.6, 'I'); p.set(1, 3, 'j'); })], palette: TP, radius: 2.2, rotate: true });
// A mote of star-light (a card filed, a name called).
defineBulletArt('qMote', { frames: [['.s.', 'sws', '.s.'], ['...', '.s.', '...']], palette: TP, radius: 0.1, frameSeconds: 0.18, rim: false });

// ---------------------------------------------------------------------------
// Little clerk's letters, 3 by 5, for the names, sums, fees and cards (drawn straight on).

const GLYPH = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'], '+': ['...', '.#.', '###', '.#.', '...'], '=': ['...', '###', '...', '###', '...'],
  '-': ['...', '...', '###', '...', '...'], A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'], G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'], M: ['#.#', '###', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'], Q: ['.#.', '#.#', '#.#', '###', '.##'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'], S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#.#', '#.#', '###', '###', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], ' ': ['...', '...', '...', '...', '...'],
};
const textWidth = (s, k = 1) => s.length * 4 * k - k;
function drawText(ctx, s, x, y, color, k = 1) {
  ctx.fillStyle = color;
  let cx = Math.round(x);
  const cy = Math.round(y);
  for (const ch of s) {
    const g = GLYPH[ch];
    if (g) g.forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '#') ctx.fillRect(cx + i * k, cy + j * k, k, k); });
    cx += 4 * k;
  }
}
const drawTextMid = (ctx, s, x, y, color, k = 1) => drawText(ctx, s, x - textWidth(s, k) / 2, y - (5 * k) / 2, color, k);

// ---------------------------------------------------------------------------

const TAU = Math.PI * 2;
const LONG = 11.2;
const rand = (a, b) => a + Math.random() * (b - a);
const look = (name) => new Shot({ x: 0, y: 0, art: name }).art;
function sprite(ctx, a, x, y, age, alpha = 1, angle = 0) {
  const f = a.frames[Math.floor(age / a.frameSeconds) % a.frames.length];
  ctx.globalAlpha = alpha;
  if (angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(f, -f.width / 2, -f.height / 2);
    ctx.restore();
  } else ctx.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height / 2));
}
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.75);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}
// Inside a rectangle it's negative (how deep in); outside, how far away.
function rectGap(px, py, x, y, w, h) {
  const dx = Math.max(x - px, px - (x + w));
  const dy = Math.max(y - py, py - (y + h));
  return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
}
// Its clock, in wall seconds.
const wallClock = (density) => { let t = 0; return (dt) => (t += dt / density); };
// Things to do at given seconds: gives back the ones now due, by their place in the list.
function timetable(times) {
  let i = 0;
  return (t) => {
    const due = [];
    while (i < times.length && t >= times[i]) due.push(i++);
    return due;
  };
}
// How kindly it's counting: calmed by TALK its `density` drops, and warnings get longer.
const kindly = (density) => 1 + (1 - clamp(density, 0.6, 1)) * 0.8;

// ---------------------------------------------------------------------------
// The things in the box that aren't plain shots. Each keeps its own clock (`age`): warned
// (harmless, drawn dotted or blinking) for `warn` seconds, then solid for `life`.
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

// A RUBBER STAMP coming down on a block of the box (x, y is its top left). It shows dotted for
// the last `show` seconds before it lands, closing on the spot, then it slams (red, the word cut
// into it) and hurts for `life`, and leaves its print behind, fading (harmless).
class Stamp extends Thing {
  constructor({ x, y, w, h, warn, life = 0.3, show = 1, word = '' }) {
    super({ warn, life });
    Object.assign(this, { x, y, w, h, show, word });
    this.grazed = true;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.6;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return rectGap(px, py, this.x, this.y, this.w, this.h);
  }

  draw(ctx) {
    const lead = this.warn - this.age;
    if (lead > this.show) return;
    ctx.save();
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    const w = Math.round(this.w);
    const h = Math.round(this.h);
    const k = Math.max(1, Math.floor(Math.min(w / Math.max(1, textWidth(this.word) + 3), h / 8)));
    const word = textWidth(this.word, Math.min(k, 2)) <= w - 2 ? this.word : '';
    const wk = Math.min(k, 2);
    if (lead > 0) {
      const c = 1 - lead / this.show;
      const grow = (1 - c) * 5;
      ctx.fillStyle = `rgba(224, 74, 90, ${(0.06 + 0.12 * c).toFixed(3)})`;
      ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = blink(this.age) * (0.5 + 0.5 * c);
      ctx.strokeStyle = '#e04a5a';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(x - grow + 0.5, y - grow + 0.5, w + grow * 2 - 1, h + grow * 2 - 1);
    } else if (this.age < this.warn + this.life) {
      ctx.fillStyle = '#e04a5a';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#9a2434';
      ctx.fillRect(x, y + h - 2, w, 2);
      ctx.fillRect(x, y, 1, h);
      ctx.fillRect(x + w - 1, y, 1, h);
      ctx.fillStyle = '#ffd0d4';
      ctx.fillRect(x + 1, y, w - 2, 1);
      if (word) drawTextMid(ctx, word, x + w / 2, y + h / 2, '#eadfbb', wk);
    } else {
      const over = this.age - this.warn - this.life;
      ctx.globalAlpha = Math.max(0, 0.55 * (1 - over / 0.6));
      ctx.strokeStyle = '#e04a5a';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
      if (word) drawTextMid(ctx, word, x + w / 2, y + h / 2, '#e04a5a', wk);
    }
    ctx.restore();
  }
}

// A thin dotted line showing where something will go (harmless).
class Guide extends Thing {
  constructor({ x1, y1, x2, y2, warn = 0.8, color = '#eadfbb' }) {
    super({ warn, life: 0 });
    Object.assign(this, { x1, y1, x2, y2, color });
    this.grazed = true;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = blink(this.age);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();
    ctx.restore();
  }
}

// A stroke of a tally, as a bar between two points: it shows dotted for `warn`, then is drawn
// from the first end to the second over `draw` seconds (only the drawn part hurts), and stands
// for the rest of `life`.
class Stroke extends Thing {
  constructor({ x1, y1, x2, y2, warn, life, drawn = 0.12, width = 3, color = '#eadfbb' }) {
    super({ warn, life });
    Object.assign(this, { x1, y1, x2, y2, drawn, width, color });
  }

  reach() {
    return clamp((this.age - this.warn) / this.drawn, 0, 1);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const k = this.reach();
    return segDist(px, py, this.x1, this.y1, this.x1 + (this.x2 - this.x1) * k, this.y1 + (this.y2 - this.y1) * k) - this.width / 2;
  }

  draw(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(this.x1, this.y1);
      ctx.lineTo(this.x2, this.y2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const k = this.reach();
    const ex = this.x1 + (this.x2 - this.x1) * k;
    const ey = this.y1 + (this.y2 - this.y1) * k;
    ctx.globalAlpha = this.fade();
    ctx.strokeStyle = '#13101c';
    ctx.lineWidth = this.width + 2;
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.width;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5 * this.fade();
    ctx.stroke();
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Roll call: the register, nine names in a grid, and the one called lit gold.
class Register extends Thing {
  constructor({ box, names, life }) {
    super({ warn: 0, life });
    Object.assign(this, { box, names });
    this.grazed = true;
    this.calls = [];
  }

  draw(ctx) {
    const b = this.box;
    const cw = b.w / 3;
    const ch = b.h / 3;
    ctx.save();
    ctx.globalAlpha = 0.5 * this.fade();
    ctx.strokeStyle = '#8a7a56';
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.round(b.x + i * cw) + 0.5, b.y);
      ctx.lineTo(Math.round(b.x + i * cw) + 0.5, b.y + b.h);
      ctx.moveTo(b.x, Math.round(b.y + i * ch) + 0.5);
      ctx.lineTo(b.x + b.w, Math.round(b.y + i * ch) + 0.5);
      ctx.stroke();
    }
    for (const c of this.calls) {
      if (this.age < c.from || this.age > c.until) continue;
      const x = b.x + (c.i % 3) * cw;
      const y = b.y + Math.floor(c.i / 3) * ch;
      ctx.globalAlpha = (0.16 + 0.08 * Math.sin(this.age * 12)) * this.fade();
      ctx.fillStyle = '#e8c060';
      ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
      ctx.globalAlpha = 0.9 * this.fade();
      ctx.strokeStyle = '#e8c060';
      ctx.strokeRect(Math.round(x) + 1.5, Math.round(y) + 1.5, Math.round(cw) - 3, Math.round(ch) - 3);
    }
    this.names.forEach((name, i) => {
      const x = b.x + (i % 3) * cw + cw / 2;
      const y = b.y + Math.floor(i / 3) * ch + 6;
      const lit = this.calls.some((c) => c.i === i && this.age >= c.from && this.age <= c.until);
      ctx.globalAlpha = (lit ? 1 : 0.6) * this.fade();
      drawTextMid(ctx, name, x, y, lit ? '#fff3b0' : '#bfae84');
      ctx.fillStyle = lit ? '#e8c060' : '#8a7a56';
      ctx.fillRect(Math.round(x - 7), Math.round(y + 4), 14, 1);
    });
    ctx.restore();
  }
}

// Spot the error: a page of sums, in rows or ledger columns; once the stamps have landed, the
// wrong one is ringed in red.
class Sums extends Thing {
  constructor({ box, cols, sums, wrong, life, ringAt }) {
    super({ warn: 0, life });
    Object.assign(this, { box, cols, sums, wrong, ringAt });
    this.grazed = true;
  }

  draw(ctx) {
    const b = this.box;
    const n = this.sums.length;
    ctx.save();
    ctx.globalAlpha = this.fade();
    for (let i = 0; i < n; i++) {
      const [a, c, s] = this.sums[i];
      const ink = '#c8d0ff';
      if (!this.cols) {
        const h = b.h / n;
        const cy = b.y + h * (i + 0.5);
        drawTextMid(ctx, `${a}+${c}=${s}`, b.x + b.w / 2, cy, ink, 2);
        ctx.fillStyle = '#8a7a56';
        ctx.globalAlpha = 0.45 * this.fade();
        if (i) ctx.fillRect(b.x + 2, Math.round(b.y + h * i), b.w - 4, 1);
        ctx.globalAlpha = this.fade();
      } else {
        const w = b.w / n;
        const cx = b.x + w * (i + 0.5);
        const top = b.y + b.h / 2 - 22;
        drawText(ctx, `${a}`, cx - 1, top, ink, 2);
        drawText(ctx, `+${c}`, cx - 9, top + 12, ink, 2);
        ctx.fillStyle = ink;
        ctx.fillRect(Math.round(cx - 9), Math.round(top + 25), 15, 1);
        drawText(ctx, `${s}`, cx - 1, top + 29, ink, 2);
        ctx.fillStyle = '#8a7a56';
        ctx.globalAlpha = 0.45 * this.fade();
        if (i) ctx.fillRect(Math.round(b.x + w * i), b.y + 2, 1, b.h - 4);
        ctx.globalAlpha = this.fade();
      }
    }
    if (this.age >= this.ringAt) {
      const i = this.wrong;
      ctx.strokeStyle = '#e04a5a';
      ctx.lineWidth = 1;
      ctx.globalAlpha = blink(this.age) * this.fade();
      ctx.beginPath();
      if (!this.cols) ctx.ellipse(b.x + b.w / 2, b.y + (b.h / n) * (i + 0.5), 24, 8, 0, 0, TAU);
      else ctx.ellipse(b.x + (b.w / n) * (i + 0.5), b.y + b.h / 2, 9, 26, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Late fees: a fee written where you stood, in red ink: the running total so far, so from ten
// on they're two figures wide. Wet (pale, harmless) for `warn`, then it hurts for `life`.
class Fee extends Thing {
  constructor({ x, y, digit, warn, life }) {
    super({ warn, life });
    Object.assign(this, { x, y, digit });
    this.w = textWidth(`${digit}`, 2);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return rectGap(px, py, this.x - this.w / 2 + 0.5, this.y - 4.5, this.w - 1, 9);
  }

  draw(ctx) {
    ctx.save();
    const wet = this.age < this.warn;
    ctx.globalAlpha = wet ? 0.25 + 0.5 * (this.age / this.warn) : this.fade();
    if (!wet) {
      ctx.fillStyle = '#13101c';
      ctx.fillRect(Math.round(this.x - this.w / 2 - 1), Math.round(this.y - 6), this.w + 2, 12);
    }
    drawTextMid(ctx, `${this.digit}`, this.x, this.y, wet ? '#ffb0b8' : '#e04a5a', 2);
    ctx.restore();
  }
}
// The running total, along the top of the box (only for show).
class Total extends Thing {
  constructor({ box, life, count }) {
    super({ warn: 0, life });
    Object.assign(this, { box, count });
    this.grazed = true;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.55 * this.fade();
    const s = `FEES ${String(this.count()).padStart(3, '0')}`;
    drawText(ctx, s, this.box.x + this.box.w - textWidth(s) - 3, this.box.y + 3, '#e04a5a');
    ctx.restore();
  }
}

// Sign here: the quill writing a signature, on a timetable worked out ahead (`track`: where the
// nib is every 1/60 of a second, and whether it's on the paper). The nib hurts, and so does the
// ink for WET seconds behind it. The blotter comes down at `blots` (seconds after it starts) on
// everything more than BLOT_R from the nib, warned for BLOT_WARN.
const WET = 0.75;
const BLOT_R = 18;
const BLOT_WARN = 0.7;
const BLOT_LIFE = 0.25;
class Pen extends Thing {
  constructor({ box, track, blots, warn, life }) {
    super({ warn, life });
    Object.assign(this, { box, track, blots });
    this.quill = look('qQuill');
  }

  at(c) {
    return this.track[clamp(Math.floor(c * 60), 0, this.track.length - 1)];
  }

  blotting(c) {
    return this.blots.some((b) => c >= b && c < b + BLOT_LIFE);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const c = this.age - this.warn;
    const i = Math.min(Math.floor(c * 60), this.track.length - 1);
    const nib = this.at(c);
    let d = Math.hypot(px - nib.x, py - nib.y) - 2.5;
    // The wet ink behind it (not the last tenth of a second: that's the nib).
    for (let j = i - 6; j > i - WET * 60 && j > 0; j -= 2) {
      const a = this.track[j];
      const b = this.track[j - 2] ?? a;
      if (!a.down || !b.down) continue;
      d = Math.min(d, segDist(px, py, a.x, a.y, b.x, b.y) - 1);
    }
    if (this.blotting(c)) d = Math.min(d, BLOT_R - Math.hypot(px - nib.x, py - nib.y));
    return d;
  }

  draw(ctx) {
    const b = this.box;
    const c = this.age - this.warn;
    const i = clamp(Math.floor(c * 60), 0, this.track.length - 1);
    const nib = this.at(Math.max(0, c));
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    ctx.globalAlpha = this.fade();
    // The ink so far: dry (dark), and wet (bright) just behind the nib.
    ctx.lineCap = 'round';
    for (let j = 2; j <= i; j += 2) {
      const p = this.track[j];
      const q = this.track[j - 2];
      if (!p.down || !q.down) continue;
      const wet = j > i - WET * 60;
      ctx.strokeStyle = wet ? '#9aaaf0' : '#2a3470';
      ctx.lineWidth = wet ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    // Where it will go: dotted, the next second or so.
    ctx.fillStyle = '#eadfbb';
    for (let j = Math.max(0, i) + 4; j < Math.min(this.track.length, i + 60); j += 4) {
      ctx.globalAlpha = (0.65 - (j - i) / 120) * this.fade();
      ctx.fillRect(Math.round(this.track[j].x), Math.round(this.track[j].y), 1, 1);
    }
    // The blotter: warned as a ring round the pen and a shadow over the rest, then pressed down.
    for (const t0 of this.blots) {
      const lead = t0 - c;
      const on = c >= t0 && c < t0 + BLOT_LIFE;
      if (!on && !(lead > 0 && lead < BLOT_WARN)) continue;
      ctx.beginPath();
      ctx.rect(b.x, b.y, b.w, b.h);
      ctx.moveTo(nib.x + BLOT_R, nib.y);
      ctx.arc(nib.x, nib.y, BLOT_R, 0, TAU, true);
      ctx.globalAlpha = (on ? 0.75 : 0.12 + 0.18 * (1 - lead / BLOT_WARN)) * this.fade();
      ctx.fillStyle = on ? '#d8b8c0' : '#c8647c';
      ctx.fill('evenodd');
      ctx.globalAlpha = (on ? 1 : blink(this.age)) * this.fade();
      ctx.strokeStyle = '#e8c060';
      ctx.lineWidth = 1;
      ctx.setLineDash(on ? [] : [2, 2]);
      ctx.beginPath();
      ctx.arc(nib.x, nib.y, BLOT_R, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // The quill, leaning back from its nib the way it's going.
    const ahead = this.track[Math.min(this.track.length - 1, i + 3)];
    const back = this.track[Math.max(0, i - 3)];
    const ang = Math.atan2(ahead.y - back.y, ahead.x - back.x);
    const lean = Math.PI + 0.6 * Math.sign(Math.cos(ang) || 1);
    const alpha = c < 0 ? blink(this.age) : this.fade();
    sprite(ctx, this.quill, nib.x - Math.cos(lean) * 7, nib.y - Math.sin(lean) * 7 - (nib.down ? 0 : 2), this.age, alpha, lean + Math.PI);
    ctx.restore();
  }
}

// Page turn: the page going over, from one half of the box to the other (only for show).
class Leaf extends Thing {
  constructor({ box, axis, from, warn, life }) {
    super({ warn, life });
    Object.assign(this, { box, axis, from });
    this.grazed = true;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    // The spine, all the while.
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#a04a5e';
    if (this.axis === 'x') ctx.fillRect(Math.round(b.x + b.w / 2) - 1, b.y, 2, b.h);
    else ctx.fillRect(b.x, Math.round(b.y + b.h / 2) - 1, b.w, 2);
    if (this.age >= this.warn && this.age < this.warn + this.life) {
      const k = (this.age - this.warn) / this.life;
      const e = -Math.cos(Math.PI * k); // -1 over the source, 1 over the other side
      const half = (this.axis === 'x' ? b.w : b.h) / 2;
      const reach = e * half * this.from;
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#eadfbb';
      if (this.axis === 'x') {
        const mid = b.x + b.w / 2;
        const edge = mid - reach;
        ctx.fillRect(Math.min(mid, edge), b.y, Math.abs(edge - mid), b.h);
        ctx.globalAlpha = 0.9;
        ctx.fillRect(Math.round(edge), b.y, 1, b.h);
      } else {
        const mid = b.y + b.h / 2;
        const edge = mid - reach;
        ctx.fillRect(b.x, Math.min(mid, edge), b.w, Math.abs(edge - mid));
        ctx.globalAlpha = 0.9;
        ctx.fillRect(b.x, Math.round(edge), b.w, 1);
      }
    }
    ctx.restore();
  }
}
// A blot of ink: wet on its page (`warn` blinking as it lands, then it hurts for `life`), or a
// print of one (`print`: shown dotted for `warn`, then it hurts for `life`).
class Blot extends Thing {
  constructor({ x, y, warn, life, print = false }) {
    super({ warn, life });
    Object.assign(this, { x, y, print });
    this.art = look(print ? 'qBlotBig' : 'qBlot');
    this.r = print ? 13 : 5;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      if (this.print) {
        {
          ctx.globalAlpha = blink(this.age);
          ctx.strokeStyle = '#9aaaf0';
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.r, 0, TAU);
          ctx.stroke();
        }
      } else sprite(ctx, this.art, this.x, this.y, this.age, blink(this.age) * 0.8);
    } else sprite(ctx, this.art, this.x, this.y, this.age, this.fade());
    ctx.restore();
  }
}

// The margins: a page written full, a line at a time, top to bottom, all but the margin (the
// strip behind the red line). `rows` are when each line starts being written (seconds after the
// page's warning), `write` how long a line takes. A `note` page then clears its lines from the
// top (`clear`, a line every CLEAR_STEP) and writes a note down the margin (`noteAt`, over
// NOTE_SECONDS).
const ROWS = 6;
const MARGIN = 17;
const CLEAR_STEP = 0.14;
const NOTE_SECONDS = 1.1;
// (22 November 2026, draft) A page can also have `jots`: it jots its sums down in the margin,
// over half of it at a time ({ at, top: true or false, for: seconds, word }), so the margin isn't
// all yours: the half shows dotted for JOT_WARN first, then reads FEE (or DUE) in wet ink.
const JOT_WARN = 0.75;
const JOT = { lasts: 0.4 };
// THE MARGINS on its own: each line, once written, drips `drips` drops of wet ink down onto the
// lines below (blinking a moment first, then falling slowly); and it leaves itself a narrower
// `margin` than in EVERYONE PRESENT.
const DRIP = { drips: 3, vy: 40, gravity: 60, warn: 0.3, margin: 14 };
// And while a jot has you penned in half the margin, the quill flicks a fan of ink at you from the
// far side of the page, right across it (`spread` radians between the drops).
const FLICK = { speed: 54, warn: 0.35, spread: 0.2 };
class Page extends Thing {
  constructor({ box, side, rows, write, hold, note = null, jots = [], margin = MARGIN, warn, life }) {
    super({ warn, life });
    Object.assign(this, { box, side, rows, write, hold, note, jots, margin });
    this.seed = Math.random() * 100;
  }

  // The margin's strip, and the half of it a jot covers.
  jotRect(j) {
    const b = this.box;
    const { line } = this.geometry();
    const mx = this.side === 'left' ? b.x : line;
    const half = b.h / 2;
    return { x: mx + 1, y: j.top ? b.y : b.y + half, w: this.margin - 2, h: half };
  }

  // The margin line's x, and the written part of the page (x0 to x1).
  geometry() {
    const b = this.box;
    const line = this.side === 'left' ? b.x + this.margin : b.x + b.w - this.margin;
    return this.side === 'left' ? { line, x0: line, x1: b.x + b.w } : { line, x0: b.x, x1: line };
  }

  // How much of row k is written now (0 to 1), or -1 once it's cleared.
  rowInk(k, c) {
    if (this.note && c >= this.note.clear + k * CLEAR_STEP) return -1;
    return clamp((c - this.rows[k]) / this.write, 0, 1);
  }

  noteInk(c) {
    return this.note ? clamp((c - this.note.at) / NOTE_SECONDS, 0, 1) : 0;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const b = this.box;
    const c = this.age - this.warn;
    const { x0, x1, line } = this.geometry();
    const h = b.h / ROWS;
    let d = Infinity;
    for (let k = 0; k < ROWS; k++) {
      const ink = this.rowInk(k, c);
      if (ink <= 0) continue;
      d = Math.min(d, rectGap(px, py, x0, b.y + k * h + 1, (x1 - x0) * ink, h - 2));
    }
    const n = this.noteInk(c);
    if (n > 0) {
      const mx = this.side === 'left' ? b.x : line;
      d = Math.min(d, rectGap(px, py, mx + 2, b.y, this.margin - 4, b.h * n));
    }
    for (const j of this.jots) {
      if (c < j.at || c >= j.at + j.for) continue;
      const r = this.jotRect(j);
      d = Math.min(d, rectGap(px, py, r.x, r.y, r.w, r.h));
    }
    return d;
  }

  draw(ctx) {
    const b = this.box;
    const c = this.age - this.warn;
    const { x0, x1, line } = this.geometry();
    const h = b.h / ROWS;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    const fade = this.fade();
    // The red margin line, from the start.
    ctx.globalAlpha = (this.age < this.warn ? blink(this.age) : 0.9) * fade;
    ctx.fillStyle = '#e04a5a';
    ctx.fillRect(Math.round(line) - 1, b.y, 2, b.h);
    for (let k = 0; k < ROWS; k++) {
      const y = b.y + k * h;
      const ink = this.rowInk(k, c);
      // Its ruled line, blinking just before it's written.
      if (ink === 0 && c > this.rows[k] - 0.55) {
        ctx.globalAlpha = blink(this.age) * fade;
        ctx.fillStyle = '#9aaaf0';
        for (let x = x0 + 1; x < x1 - 1; x += 3) ctx.fillRect(Math.round(x), Math.round(y + h - 2), 2, 1);
        ctx.globalAlpha = 0.1 * fade;
        ctx.fillRect(x0, y + 1, x1 - x0, h - 2);
      } else if (ink > 0) {
        // The writing: a band of wet ink with words scrawled on it.
        const w = (x1 - x0) * ink;
        ctx.globalAlpha = 0.45 * fade;
        ctx.fillStyle = '#2a3470';
        ctx.fillRect(x0, y + 1, w, h - 2);
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#9aaaf0';
        for (let x = x0 + 2; x < x0 + w - 1; x += 1) {
          const n = Math.sin(x * 1.7 + k * 3.1 + this.seed) + Math.sin(x * 0.61 + this.seed * 2);
          if (Math.sin(x * 0.23 + k + this.seed) > 0.75) continue; // a space between words
          ctx.fillRect(Math.round(x), Math.round(y + h / 2 - 1 + n * 1.6), 1, 2);
        }
        if (ink < 1) sprite(ctx, look('qQuill'), x0 + w + 6, y + h / 2 - 3, this.age, fade, Math.PI + 0.6);
      }
    }
    if (this.note) {
      const mx = this.side === 'left' ? b.x : line;
      const n = this.noteInk(c);
      if (n === 0 && c > this.note.at - 0.65) {
        ctx.globalAlpha = blink(this.age) * fade;
        ctx.strokeStyle = '#9aaaf0';
        ctx.setLineDash([2, 2]);
        ctx.strokeRect(mx + 2.5, b.y + 0.5, this.margin - 5, b.h - 1);
        ctx.setLineDash([]);
      } else if (n > 0) {
        ctx.globalAlpha = 0.5 * fade;
        ctx.fillStyle = '#2a3470';
        ctx.fillRect(mx + 2, b.y, this.margin - 4, b.h * n);
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#9aaaf0';
        for (let y = b.y + 2; y < b.y + b.h * n; y += 1) ctx.fillRect(Math.round(mx + this.margin / 2 + Math.sin(y * 1.3 + this.seed) * 3), Math.round(y), 2, 1);
      }
    }
    // The fees jotted in the margin: dotted first, then wet ink with FEE on it.
    for (const j of this.jots) {
      const r = this.jotRect(j);
      if (c >= j.at - JOT_WARN && c < j.at) {
        ctx.globalAlpha = blink(this.age) * fade;
        ctx.strokeStyle = '#e04a5a';
        ctx.setLineDash([2, 2]);
        ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
        ctx.setLineDash([]);
      } else if (c >= j.at && c < j.at + j.for + 0.2) {
        const gone = c >= j.at + j.for ? 1 - (c - j.at - j.for) / 0.2 : 1;
        ctx.globalAlpha = 0.55 * fade * gone;
        ctx.fillStyle = '#2a3470';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.globalAlpha = fade * gone;
        drawTextMid(ctx, j.word ?? 'FEE', r.x + r.w / 2, r.y + r.h / 2, '#e04a5a');
      }
    }
    ctx.restore();
  }
}

// Alphabetical: an index card with a letter on it, falling. The one it wants (`wanted`) is
// gold and harmless; the rest hurt.
class Card extends Thing {
  constructor({ x, y, vy, ch, warn }) {
    super({ warn, life: Infinity });
    Object.assign(this, { x, y, vy, ch });
    this.wanted = false;
    this.gone = false;
  }

  update(dt) {
    this.age += dt;
    if (this.age >= this.warn) this.y += this.vy * dt;
  }

  isGone() {
    return this.gone;
  }

  edgeDistance(px, py) {
    if (!this.active || this.wanted || this.gone) return Infinity;
    return rectGap(px, py, this.x - 4.5, this.y - 5.5, 9, 11);
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.age < this.warn ? blink(this.age) : 1;
    const x = Math.round(this.x - 5);
    const y = Math.round(this.y - 6);
    ctx.fillStyle = this.wanted ? '#e8c060' : '#13101c';
    ctx.fillRect(x - 1, y - 1, 12, 14);
    ctx.fillStyle = this.wanted ? '#fff3b0' : '#eadfbb';
    ctx.fillRect(x, y, 10, 12);
    ctx.fillStyle = this.wanted ? '#e8c060' : '#bfae84';
    ctx.fillRect(x, y + 11, 10, 1);
    ctx.fillRect(x + 6, y - 2, 4, 2); // the card's tab
    drawText(ctx, this.ch, x + 2, y + 1, this.wanted ? '#9a7220' : '#9a2434', 2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------

const NAMES = ['ADA', 'BEN', 'COL', 'DOT', 'EDY', 'FAY', 'GIL', 'HAL', 'IVY', 'JON', 'KIT', 'LEN', 'MAE', 'NED', 'OLA', 'RON', 'SAM', 'UNA', 'VAL', 'WYN'];
const shuffled = (list) => [...list].sort(() => Math.random() - 0.5);

export const TALLY_ATTACKS = {
  // ROLL CALL. The box is the register: nine names in a grid of three by three. It calls one: the
  // Falling Star drops onto that name, the name lights gold, and a moment later every other name
  // gets an ABSENT stamp. Stand on the called name. It never calls the one you're on, and from
  // the fourth call it calls a second straight after the first ("...and you").
  qRollCall(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    const cw = box.w / 3;
    const ch = box.h / 3;
    // [when, warning, a second call straight after]
    const CALLS = second
      ? [[0.6, 1.6, false], [4.4, 1.5, false], [7.6, 1.45, false]]
      : [[0.4, 1.2, false], [2.0, 1.0, false], [3.5, 0.95, false], [4.9, 0.9, true], [7.0, 0.85, false], [8.4, 0.85, true]];
    const due = timetable(CALLS.map((c) => c[0]));
    const register = new Register({ box, names: shuffled(NAMES).slice(0, 9), life: second ? 10 : LONG - 0.3 });
    let started = false;
    let last = -1;
    const later = [];
    const cellOf = (x, y) => clamp(Math.floor((x - box.x) / cw), 0, 2) + 3 * clamp(Math.floor((y - box.y) / ch), 0, 2);
    const call = (bullets, now, warn, from, far) => {
      // A name near enough to reach in time (and not the one you're on, nor the last called).
      const [sx, sy] = [from % 3, Math.floor(from / 3)];
      const options = [...Array(9).keys()].filter((i) => i !== from && i !== last && Math.max(Math.abs(i % 3 - sx), Math.abs(Math.floor(i / 3) - sy)) <= far);
      // (With time to get there, mostly one two squares off, not straight across the corner.)
      const longer = options.filter((j) => { const d = Math.hypot(j % 3 - sx, Math.floor(j / 3) - sy); return d > 1.9 && d < 2.3; });
      const pool = far > 1 && longer.length && Math.random() < 0.6 ? longer : options;
      const i = pool[Math.floor(Math.random() * pool.length)];
      last = i;
      const cx = box.x + (i % 3) * cw + cw / 2;
      const cy = box.y + Math.floor(i / 3) * ch + ch / 2 + 2;
      register.calls.push({ i, from: register.age, until: register.age + warn + 0.3 });
      // The star, dropping onto the name (harmless), and sitting there till the stamps are done.
      const drop = 0.4;
      bullets.push(new Shot({ x: cx, y: box.y - 8, vy: (cy - box.y + 8) / drop, harmless: true, life: drop, art: 'qStar' }));
      later.push({ at: now + drop, run: (b) => b.push(new Shot({ x: cx, y: cy, harmless: true, life: warn - drop + 0.3, art: 'qStar' })) });
      for (let j = 0; j < 9; j++) {
        if (j === i) continue;
        bullets.push(new Stamp({ x: box.x + (j % 3) * cw - 0.5, y: box.y + Math.floor(j / 3) * ch - 0.5, w: cw + 1, h: ch + 1, warn, show: Math.min(0.9, warn), word: 'ABSENT' }));
      }
      return i;
    };
    return {
      duration: second ? 10 : LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        if (!started) {
          started = true;
          bullets.push(register);
        }
        for (let k = later.length - 1; k >= 0; k--) if (now >= later[k].at) later.splice(k, 1)[0].run(bullets);
        for (const k of due(now)) {
          const [, w, twice] = CALLS[k];
          const warn = w * kind;
          const i = call(bullets, now, warn, cellOf(soul.x, soul.y), warn >= 0.95 ? 2 : 1);
          // "...and you": a second name called the moment the first is stamped, next to it.
          if (twice) later.push({ at: now + warn + 0.1, run: (b) => call(b, now + warn + 0.1, 0.8 * kind, i, 1) });
        }
      },
    };
  },

  // THE COUNT. It marks a tally in fives. Four strokes come down one after another, each showing
  // dotted where it will fall first (one of them where you are), and stand there, upright, from
  // the top of the box to the bottom. Then the fifth is drawn slantwise across all four (dotted
  // first): it crosses your gap too, so get above it or below it. Then they're rubbed out, and
  // the next five come somewhere new. Later the strokes come quicker, the fifth is steeper, and
  // it crosses back (an X).
  qCount(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    const GROUPS = second ? [0.5, 4.6] : [0.3, 2.3, 4.2, 6.0, 7.75, 9.45];
    const due = timetable(GROUPS);
    const SPACE = 17;
    // (draft, 26 November 2026: the quick fives stand a little closer together, 15 apart.)
    const CLOSE = 15;
    const plans = [];
    return {
      duration: second ? 8.5 : LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        for (const g of due(now)) {
          // (draft, 26 November 2026: quick from the second five, not the third, and the X a five
          // sooner, so the roll call phase asks a little more.)
          const quick = !second && g >= 1;
          const step = quick ? 0.2 : 0.28;
          const warn = (quick ? 0.4 : 0.5) * kind;
          const space = quick ? CLOSE : SPACE;
          // The four, laid so one of them comes down right where you are: step aside into a gap.
          const span = space * 3;
          const x0 = clamp(soul.x - Math.floor(Math.random() * 4) * space, box.x + 7, box.x + box.w - 7 - span);
          const slashAt = 3 * step + warn + 0.15;
          const slashWarn = (quick ? 0.38 : 0.5) * kind;
          const stand = slashAt + slashWarn + (!second && g >= 2 ? 0.8 : 0.3);
          for (let i = 0; i < 4; i++) {
            const x = x0 + i * space;
            bullets.push(new Stroke({ x1: x, y1: box.y - 2, x2: x, y2: box.y + box.h + 2, warn: warn + i * step, life: stand - i * step - warn, drawn: 0.16 }));
          }
          const sign = Math.random() < 0.5 ? 1 : -1;
          plans.push({ at: now + slashAt, x0, x1: x0 + span, warn: slashWarn, steep: quick ? rand(50, 62) : rand(40, 50), sign });
          // From the fourth five on, the fifth crosses back again (an X), aimed a moment later.
          if (!second && g >= 2) plans.push({ at: now + slashAt + slashWarn - 0.05, x0, x1: x0 + span, warn: 0.5 * kind, steep: rand(50, 62), sign: -sign });
        }
        for (let i = plans.length - 1; i >= 0; i--) {
          const p = plans[i];
          if (now < p.at) continue;
          plans.splice(i, 1);
          // The fifth: through about where you are now, rising or falling.
          const ax = p.x0 - 9;
          const bx = p.x1 + 9;
          const f = (soul.x - ax) / (bx - ax);
          const yAt = clamp(soul.y + rand(-3, 3), box.y + 10, box.y + box.h - 10);
          let dy = p.steep * p.sign;
          let ya = yAt - dy * f;
          let yb = ya + dy;
          if (Math.min(ya, yb) < box.y + 2 || Math.max(ya, yb) > box.y + box.h - 2) {
            dy = -dy;
            ya = yAt - dy * f;
            yb = ya + dy;
          }
          ya = clamp(ya, box.y + 2, box.y + box.h - 2);
          yb = clamp(yb, box.y + 2, box.y + box.h - 2);
          bullets.push(new Stroke({ x1: ax, y1: ya, x2: bx, y2: yb, warn: p.warn, life: 0.32, drawn: 0.12, width: 4, color: '#fff3b0' }));
        }
      },
    };
  },

  // SPOT THE ERROR. A page of sums, one in each row of the box (or, every other page, one in
  // each ledger column: the figures stacked, a line under them, the answer below). One of them is
  // wrong. Once the reading time's up, the CHECKED stamps show dotted on every sum but that one,
  // then slam (so it pays to have read them). Stand on the wrong one: it gets ringed in red, and the next page comes.
  qError(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    // [when, ledger columns?, how many sums, seconds to read]
    const PAGES = second
      ? [[0.6, false, 4, 1.7], [4.6, true, 4, 1.7]]
      : [[0.3, false, 4, 1.3], [2.55, true, 4, 1.15], [4.65, false, 5, 1.0], [6.6, true, 5, 0.9], [8.45, false, 5, 0.75]];
    const due = timetable(PAGES.map((p) => p[0]));
    let lastWrong = -1;
    const later = [];
    return {
      duration: second ? 8 : LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        for (let i = later.length - 1; i >= 0; i--) if (now >= later[i].at) later.splice(i, 1)[0].run(bullets);
        for (const k of due(now)) {
          const [, cols, n, read] = PAGES[k];
          const show = 0.75 * kind;
          const warn = read * kind + show;
          // The wrong one is never the sum you're on, and mostly a couple along.
          const mine = clamp(Math.floor(cols ? (soul.x - box.x) / (box.w / n) : (soul.y - box.y) / (box.h / n)), 0, n - 1);
          const options = [...Array(n).keys()].filter((i) => i !== mine && i !== lastWrong);
          const far = options.filter((i) => Math.abs(i - mine) >= 2);
          const pool = far.length && Math.random() < 0.7 ? far : options;
          const wrong = pool[Math.floor(Math.random() * pool.length)];
          lastWrong = wrong;
          const sums = Array.from({ length: n }, (_, i) => {
            const a = 1 + Math.floor(Math.random() * 5);
            const b = 1 + Math.floor(Math.random() * 4);
            let s = a + b;
            if (i === wrong) s += Math.random() < 0.5 && s > 2 ? -1 : 1;
            return [a, b, s];
          });
          bullets.push(new Sums({ box, cols, sums, wrong, life: warn + 0.4, ringAt: warn }));
          for (let i = 0; i < n; i++) {
            if (i === wrong) continue;
            const stamp = cols
              ? { x: box.x + (box.w / n) * i - 0.5, y: box.y - 0.5, w: box.w / n + 1, h: box.h + 1, word: 'OK' }
              : { x: box.x - 0.5, y: box.y + (box.h / n) * i - 0.5, w: box.w + 1, h: box.h / n + 1, word: 'CHECKED' };
            // (The stamps only show once the reading time's up: the sums tell you sooner.)
            later.push({ at: now + read * kind, run: (b) => b.push(new Stamp({ ...stamp, warn: show, show, life: 0.3 })) });
          }
        }
      },
    };
  },

  // LATE FEES. It charges you for everywhere you stand. Every few steps it writes a fee where you
  // are, in red ink, the running total so far (so from ten on they're twice as wide): wet (pale,
  // harmless) for a moment, then it hurts, and it stays a while. The longer it goes on the longer
  // the fees stay. Keep moving, and
  // don't go back over your own tracks; stand still and the fee is written on you.
  qLateFees(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    // A fee every STEP pixels you go, or every WAIT seconds you don't.
    // (draft, 26 November 2026: a fee every 7 px, not 8, and wet for 0.6 s, not 0.7, on its own;
    // as one of two games it's as it was.)
    const STEP = second ? 8 : 7;
    const WAIT = 0.35;
    const WETS = (second ? 0.7 : 0.6) * kind;
    // How long a fee stays, by the time it was written.
    // (draft, 26 November 2026: 2 + t * 1.2 before; they bite sooner now, the first ones staying
    // nearly a second longer.)
    const stays = (t) => (second ? 1.3 : 2.8 + t * 1.2);
    let count = 0;
    let last = null;
    let started = false;
    return {
      duration: second ? 9 : LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        if (!started) {
          started = true;
          if (!second) bullets.push(new Total({ box, life: LONG - 0.3, count: () => count }));
        }
        if (now < 0.5 || now > (second ? 8.4 : LONG - 0.9)) return;
        if (last && Math.hypot(soul.x - last.x, soul.y - last.y) < (count < 9 ? STEP : STEP + 3) && now - last.t < WAIT) return;
        last = { x: soul.x, y: soul.y, t: now };
        count++;
        bullets.push(new Fee({ x: soul.x, y: soul.y, digit: count % 100, warn: WETS, life: stays(now) }));
      },
    };
  },

  // SIGN HERE. It holds out the quill and signs, in loops, across the box, a line at a time (the
  // way it will go shows dotted ahead of the nib). The nib hurts, and so does the ink while it's
  // wet. Every so often the blotter comes down (a ring round the pen blinks first): on everything
  // that isn't near the pen. Then a flourish underneath, quick.
  qSign(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    const L = box.x + 12;
    const R = box.x + box.w - 12;
    const lines = second
      ? [{ y: box.y + 40, dir: 1, A: 8, w: 3.6, secs: 3.4 }]
      : [
        { y: box.y + 20, dir: 1, A: 8, w: 3.4, secs: 2.9 },
        { y: box.y + 42, dir: -1, A: 6, w: 4.4, secs: 2.7 },
        { y: box.y + 62, dir: 1, A: 9, w: 3.8, secs: 2.7 },
      ];
    // Work the whole signature out first: where the nib is every 1/60 s.
    const track = [];
    let here = null;
    const travel = (to, secs, down) => {
      const from = here ?? to;
      const n = Math.max(1, Math.round(secs * 60));
      for (let f = 1; f <= n; f++) {
        const k = f / n;
        const e = k * k * (3 - 2 * k);
        track.push({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, down });
      }
      here = to;
    };
    for (const [n, ln] of lines.entries()) {
      const x0 = ln.dir > 0 ? L : R;
      const x1 = ln.dir > 0 ? R : L;
      const start = { x: x0 + ln.A, y: ln.y };
      if (n === 0) { track.push({ ...start, down: false }); here = start; } else travel(start, 0.6, false);
      const frames = Math.round(ln.secs * 60);
      const phase = Math.random() * TAU;
      for (let f = 0; f < frames; f++) {
        const t = f / 60;
        const k = f / frames;
        const x = x0 + (x1 - x0) * k + ln.A * Math.cos(ln.w * t * ln.dir + phase) * ln.dir;
        const y = ln.y + ln.A * 0.9 * Math.sin(ln.w * t + phase);
        track.push({ x: clamp(x, box.x + 5, box.x + box.w - 5), y: clamp(y, box.y + 5, box.y + box.h - 5), down: true });
      }
      here = track[track.length - 1];
    }
    if (!second) {
      // The flourish: a quick line underneath, back the other way.
      const end = here;
      travel({ x: end.x, y: box.y + 74 }, 0.4, false);
      travel({ x: end.x > box.x + box.w / 2 ? L - 4 : R + 4, y: box.y + 72 }, 0.75, true);
    }
    const length = track.length / 60;
    const warn = 0.8 * kind;
    const blots = [];
    // (Never while the pen's lifted and moving to its next line, nor just after: it only blots
    // what's written, and you need a moment to catch the pen up.)
    const lifted = (c) => { for (let f = Math.floor((c - 0.45) * 60); f <= (c + BLOT_LIFE) * 60; f++) if (track[f] && !track[f].down) return true; return false; };
    // (draft, 26 November 2026: every 1.35 s, not 1.55.)
    for (let b = 1.5; b < length - 0.2; b += second ? 2.2 : 1.35) {
      let at = b;
      while (lifted(at) && at < length) at += 0.1;
      if (at < length - 0.2 && at - (blots[blots.length - 1] ?? -9) > 1.0) blots.push(at);
    }
    if (!second) blots.push(length - 0.05);
    let started = false;
    return {
      duration: Math.min(second ? 9 : 12.5, warn + length + 0.4),
      update: (dt, bullets) => {
        clock(dt);
        if (started) return;
        started = true;
        bullets.push(new Pen({ box, track, blots, warn, life: length + 0.15 }));
      },
    };
  },

  // PAGE TURN. The box is an open book, the spine down the middle. Wet blots of ink land on the
  // far page from you, one in every square of it but one, and then the page turns over onto
  // yours: every blot prints there, spread big, the mirror image across the spine (dotted as the
  // page goes over), and the far page is stamped FILED. Be at the mirror of the clean square.
  // Every other time the book's turned
  // the other way up (the spine across), and later your own page has a few wet blots on it too.
  qPageTurn(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    // [when, the spine's axis, both pages wet?]
    const ROUNDS = second
      ? [[0.6, 'x', false], [4.8, 'y', false]]
      : [[0.3, 'x', false], [2.4, 'y', false], [4.5, 'x', true], [6.6, 'y', true], [8.7, 'x', true]];
    const due = timetable(ROUNDS.map((r) => r[0]));
    const later = [];
    return {
      duration: second ? 8.5 : LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        for (let i = later.length - 1; i >= 0; i--) if (now >= later[i].at) later.splice(i, 1)[0].run(bullets);
        for (const k of due(now)) {
          const [, axis, both] = ROUNDS[k];
          const mid = axis === 'x' ? box.x + box.w / 2 : box.y + box.h / 2;
          const mine = (axis === 'x' ? soul.x : soul.y) < mid ? -1 : 1;
          const land = 0.4 * kind;
          const turnAt = land + 0.75 * kind;
          const TURN = 0.5;
          const mirror = (p) => (axis === 'x' ? { x: 2 * mid - p.x, y: p.y } : { x: p.x, y: 2 * mid - p.y });
          // The far page is eight squares (two by four), and every square gets a blot but one
          // (two, the first time): the clean spot. Its mirror is the place to be, mostly some
          // way from where you are.
          const cells = [];
          for (let a = 0; a < 2; a++) {
            for (let c = 0; c < 4; c++) {
              const u = 10 + a * 20;
              const v = 10 + c * 20;
              const along = -mine < 0 ? mid - u : mid + u;
              cells.push(axis === 'x' ? { x: along, y: box.y + v } : { x: box.x + v, y: along });
            }
          }
          const dist = (p) => Math.hypot(mirror(p).x - soul.x, mirror(p).y - soul.y);
          const order = shuffled([...cells.keys()]);
          const farOnes = order.filter((i) => dist(cells[i]) > 28);
          const holes = new Set([(farOnes.length && Math.random() < 0.6 ? farOnes : order)[0]]);
          if (k === 0 || second) holes.add(order.find((i) => !holes.has(i)));
          const stay = turnAt + TURN;
          for (const [i, c] of cells.entries()) {
            if (holes.has(i)) continue;
            const p = { x: c.x + rand(-2, 2), y: c.y + rand(-2, 2) };
            bullets.push(new Blot({ ...p, warn: land, life: stay - land }));
            // Its print only shows (dotted) as the page turns; a reader of the rule knows sooner.
            later.push({ at: now + turnAt, run: (b) => b.push(new Blot({ ...mirror(p), warn: TURN + 0.25, life: 0.4, print: true })) });
          }
          if (both) {
            // Your own page is wet too (a few blots, never in the clean spot): mind them till it turns.
            const hole = mirror(cells[[...holes][0]]);
            let n = 0;
            for (let tries = 0; n < 3 && tries < 40; tries++) {
              const u = rand(6, 36);
              const v = rand(6, 74);
              const along = mine < 0 ? mid - u : mid + u;
              const p = axis === 'x' ? { x: along, y: box.y + v } : { x: box.x + v, y: along };
              if (Math.hypot(p.x - hole.x, p.y - hole.y) < 16 || Math.hypot(p.x - soul.x, p.y - soul.y) < 12) continue;
              n++;
              bullets.push(new Blot({ ...p, warn: land, life: stay - land }));
            }
          }
          bullets.push(new Leaf({ box, axis, from: -mine, warn: turnAt, life: TURN }));
          // And the page left behind on the far side is stamped FILED as the prints land: stay on
          // your own side.
          const farHalf = axis === 'x'
            ? { x: mine < 0 ? mid : box.x - 0.5, y: box.y - 0.5, w: box.w / 2 + 0.5, h: box.h + 1 }
            : { x: box.x - 0.5, y: mine < 0 ? mid : box.y - 0.5, w: box.w + 1, h: box.h / 2 + 0.5 };
          later.push({ at: now + turnAt, run: (b) => b.push(new Stamp({ ...farHalf, warn: TURN + 0.25, show: TURN + 0.25, life: 0.4, word: 'FILED' })) });
        }
      },
    };
  },

  // THE MARGINS. It writes the page full, a line at a time, from the top down (each line's rule
  // blinks just before), but never past the red margin line: get into the margin before your
  // line is written. Each page the margin's on the other side. On the later pages it runs out of
  // room and writes a note down the margin as well: the lines clear first, from the top, so slip
  // out of the margin behind them.
  // (22 November 2026, draft: it never caught anyone. Now, while it writes, it jots the FEE in
  // the top half of the margin (dotted first, then wet ink): step down the margin, or wait below
  // in the lines not yet written. Once the page is written it puts what's DUE in the bottom half:
  // step back up. The bottom one only comes once every line is written, so nobody waiting in an
  // unwritten line gets shut out of the margin. And each line, once written, drips its wet ink
  // down onto the lines below, where you'd wait. The lighter one it plays in EVERYONE PRESENT is
  // as it was.)
  qMargins(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    // [when, margin side, seconds between lines, a note down the margin?, jots (0, 1 FEE, 2 FEE
    // and DUE)]
    const first = Math.random() < 0.5 ? 'left' : 'right';
    const other = first === 'left' ? 'right' : 'left';
    const PAGES = second
      ? [[0.5, first, 0.4, false], [4.2, other, 0.4, false]]
      : [[0.2, first, 0.22, false, 2], [2.7, other, 0.2, false, 2], [5.15, first, 0.2, true, 1], [8.9, other, 0.18, false, 2]];
    const due = timetable(PAGES.map((p) => p[0]));
    // (The drips still to come: { at, x, y }.)
    const drips = [];
    return {
      duration: second ? 8 : LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        while (drips.length && now >= drips[0].at) {
          const d = drips.shift();
          if (d.flick) {
            const aim = Math.atan2(soul.y - d.y, soul.x - d.x);
            for (const off of [-FLICK.spread, 0, FLICK.spread]) bullets.push(new Shot({ x: d.x, y: d.y, vx: Math.cos(aim + off) * FLICK.speed, vy: Math.sin(aim + off) * FLICK.speed, warn: FLICK.warn, life: 2.2, art: 'qDrop' }));
          } else bullets.push(new Shot({ x: d.x, y: d.y, vy: DRIP.vy, gravity: DRIP.gravity, warn: DRIP.warn, life: 2.4, art: 'qDrop' }));
        }
        for (const k of due(now)) {
          const [, side, gap, withNote, jotting = 0] = PAGES[k];
          const warn = 0.35 * kind;
          const rows = Array.from({ length: ROWS }, (_, i) => 0.25 * kind + i * gap);
          const write = 0.3;
          const done = rows[ROWS - 1] + write;
          const note = withNote ? { clear: done + 0.35, at: done + 0.35 + 0.3 * kind } : null;
          const jots = [
            // (FEE early, while the top lines are still being written, so there's a good half
            // second after it to step back up before DUE.)
            { at: rows[1] + 0.1, top: true, for: JOT.lasts, word: 'FEE' },
            { at: done, top: false, for: JOT.lasts, word: 'DUE' },
          ].slice(0, jotting);
          // (The page stays till the last jot's dried.)
          const life = withNote ? note.at + NOTE_SECONDS + 0.3 : done + 0.15 + (jotting > 1 ? JOT.lasts : 0);
          bullets.push(new Page({ box, side, rows, write, hold: 0.5, note, jots, margin: second ? MARGIN : DRIP.margin, warn, life }));
          if (!second) {
            // (Only off the written part, never over the margin; none off the last line.)
            const x0 = side === 'left' ? box.x + DRIP.margin + 4 : box.x + 4;
            const x1 = side === 'left' ? box.x + box.w - 4 : box.x + box.w - DRIP.margin - 4;
            for (let r = 0; r < ROWS - 1; r++) {
              for (let i = 0; i < DRIP.drips; i++) drips.push({ at: now + warn + rows[r] + write + i * 0.12, x: rand(x0, x1), y: box.y + ((r + 1) * box.h) / ROWS + 1 });
            }
            // (The flicks: from the far side, at the height of the half of the margin left free.)
            const far = side === 'left' ? box.x + box.w - 3 : box.x + 3;
            for (const j of jots) drips.push({ at: now + warn + j.at, x: far, y: j.top ? box.y + box.h * 0.75 : box.y + box.h * 0.25, flick: true });
            drips.sort((a, b) => a.at - b.at);
          }
        }
      },
    };
  },

  // ALPHABETICAL. Index cards fall, each with a letter on, a few at a time and all jumbled.
  // It wants them filed in order: A, then B, then C... The one it wants next is gold and safe;
  // touch it and it's filed. The others hurt. Any card that reaches the bottom unfiled spills its
  // ink up off the floor (and if that was the one it wanted, it wants the next).
  qAlpha(box, density, { second = false }) {
    const clock = wallClock(density);
    const kind = kindly(density);
    const WAVES = second ? [[0.6, 3, 24], [4.4, 3, 24]] : [[0.3, 5, 32], [2.5, 5, 34], [4.6, 5, 36], [6.7, 6, 38], [8.8, 5, 40]];
    const due = timetable(WAVES.map((w) => w[0]));
    const cards = [];
    const order = [];
    let letter = 0;
    let next = 0;
    const lane = shuffleBag([0, 1, 2, 3, 4]);
    const want = () => {
      while (next < order.length && order[next].gone) next++;
      order.forEach((c, i) => { c.wanted = i === next; });
    };
    return {
      duration: second ? 8.5 : LONG,
      update: (dt, bullets, soul) => {
        const now = clock(dt);
        for (const k of due(now)) {
          const [, n, speed] = WAVES[k];
          const heights = shuffled([...Array(n).keys()]);
          for (let i = 0; i < n; i++) {
            const card = new Card({
              x: box.x + 9 + lane() * ((box.w - 18) / 4) + rand(-2, 2), y: box.y - 6 - heights[i] * 9,
              vy: speed, ch: String.fromCharCode(65 + (letter++ % 26)), warn: 0.45 * kind,
            });
            cards.push(card);
            order.push(card);
            bullets.push(card);
          }
          want();
        }
        for (const c of cards) {
          if (c.gone) continue;
          if (c.wanted && c.age >= c.warn && Math.hypot(soul.x - c.x, soul.y - c.y) < 8) {
            // Filed: a twinkle, and it wants the next one.
            c.gone = true;
            for (let i = 0; i < 4; i++) bullets.push(new Shot({ x: c.x, y: c.y, vx: Math.cos(i * 1.57 + 0.78) * 30, vy: Math.sin(i * 1.57 + 0.78) * 30, harmless: true, life: 0.4, art: 'qMote' }));
            want();
          } else if (c.y > box.y + box.h - 5) {
            // Landed unfiled: the ink spills up off the floor. The one it wanted spills the whole
            // pot, in a wide fan.
            c.gone = true;
            const fan = c.wanted ? [-60, -44, -28, -12, 4, 20, 36, 52] : [-30, 0, 30];
            const off = c.wanted ? rand(-6, 6) : 0;
            for (const vx of fan) bullets.push(new Shot({ x: c.x, y: box.y + box.h - 4, vx: vx + off, vy: c.wanted ? -96 : -78, gravity: 110, warn: 0.15, life: 1.5, art: 'qDrop' }));
            want();
          }
        }
      },
    };
  },
};

// EVERYONE PRESENT (the margins): two of its games at once, the second a little lighter (its
// `second` version) and a moment late. Only pairs that can be read together.
const MIXES = [
  ['qRollCall', 'qLateFees'],
  ['qPageTurn', 'qCount'],
  ['qCount', 'qLateFees'],
  ['qMargins', 'qAlpha'],
  ['qAlpha', 'qPageTurn'],
];
TALLY_ATTACKS.qEveryone = (box, density, tools) => {
  const [a, b] = MIXES[Math.floor(Math.random() * MIXES.length)];
  const first = TALLY_ATTACKS[a](box, density, tools);
  const second = TALLY_ATTACKS[b](box, density, { ...tools, second: true });
  let t = 0;
  const delay = 1.8;
  return {
    duration: Math.min(12, Math.max(first.duration, second.duration + delay)),
    update: (dt, bullets, soul) => {
      t += dt / density;
      first.update(dt, bullets, soul);
      if (t >= delay) second.update(dt, bullets, soul);
    },
  };
};

// ---------------------------------------------------------------------------
// THE FINAL TALLY (draft, 22 November 2026; made a true last stand the same day): its finale,
// played once when it is nearly done (the margins phase's `finale` in src/data/enemies/tally.js).
// Its song cuts straight to the Margins, the count at full tilt, and it doesn't let up. Everything
// in it is the ledger's own: its count, its quill, its pages, its register of names, its star.
//
//   OPENING     Its star blazes, the screen goes white for a blink, and it says its last line (in
//               the panel). The box tears out to the whole stage, edge to edge: a ledger's open spread, the
//               stage behind is ruled like a page, and QUIRE looms bigger, glowing, shaking (drawn
//               by its stage, tallyStage.js, from `box.tear.quire`). THE FINAL TALLY is stamped
//               across it.
//   The rule, from the start: the box is ruled into five lanes and it counts them aloud: each
//   lane it counts gets its number and one of the four strokes; the one it skips gets nothing.
//   Then the fifth stroke comes across the four (its quill, giant, slashing), and every lane it
//   counted is struck through. Stand in the number it skipped. (The struck lanes show hatched,
//   dotted, from the moment the skip is plain: once it says the next number, or once it stops.)
//   As a strike lifts, the struck-out figures come loose and spill down their lanes, and from the
//   second five on the quill flicks five blots of ink at you, fanned.
//   I.   COUNTING UP: three fives in order, columns, rows, columns, quicker each time.
//   II.  THE PAGE TURNS: it loses count and turns the page to start again. The page comes over
//        from one side, and every counted lane is struck as the page goes over it, a lane at a
//        time: run ahead of it to the lane it skipped. Three turns, quicker, the numbers landing
//        anywhere after the first, the last two crossing (a column, then a row).
//   III. ENTERED IN THE LEDGER: it writes you in. The shadow is a pen entry now: it moves on the
//        ledger's grid a square a step (a step a press, and on while held), and every square it
//        leaves is inked, a wall till it dries: don't box yourself in. Then the count again,
//        rows, columns, and the lost count, the ink taking longer to dry each time.
//   THE LAST COUNT: the Falling Star drops into a row and it counts the other four: the fifth is
//        you. The star falls row by row in its four notes, and only its row is spared, the rows
//        beside it splashing ink across it. Then it spends everything it has: the star settles on
//        one square, and it strikes every column AND every row at once, a great X of gold across
//        the whole box, a flash, and all its figures fly out of it. It staggers. PRESENT. The box
//        comes home.
// Its last stand hits harder than its games: 77 a hit, about 1.2 times the margins' 64. Grazing
// doesn't shorten this turn (`keepsTime`), so it always plays in full.
const LANES = 5;
const FINAL_DAMAGE = 77;
const STRIKE_LIFE = 0.4;
// The box, torn open over the whole stage, edge to edge (QUIRE looms through it at the right).
const BIG = { x: 3, y: 3, w: 314, h: 158 };
// A turning page goes over a lane in this many seconds: a little quicker than the shadow (80 a
// second), so get going as soon as you can tell.
const perLane = (box, axis) => ((axis === 'x' ? box.w : box.h) / LANES) / 112;
// The figures it struck out come loose as the strike lifts (they blink at their lane's head while
// it's down) and spill along their lanes: falling down a column, or flicked along a row.
for (const d of [1, 2, 3, 4, 5]) {
  defineBulletArt(`qNum${d}`, {
    frames: [art(8, 12, (p) => {
      GLYPH[d].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '#') for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) p.set(1 + i * 2 + ox, 1 + j * 2 + oy, 'r'); });
      p.set(1, 1, 'L');
    })],
    palette: TP, radius: 3.5,
  });
}
const SPILL = { fall: 40, gravity: 140, flick: 95, drift: 22, spread: 28, stagger: 0.16 };
// A five with `bars`: its four strokes standing in their lanes, this far short of each end of the
// box, and the extra seconds it takes to get round them. (Not in the finale as it stands.)
const BAR_END = 26;
const BAR_DETOUR = 0.4;
// The star's rows splashing (the last count): drops from each row beside it.
const STAR_SPLASH = { drops: 6, speed: 72 };
// The quill's flick: five blots at you, fanned, as a strike lifts.
const FINAL_FLICK = 70;
const FLICK_FAN = 0.24;
// How far you can get between seeing the skip and the strike (lanes), allowing a quarter of a
// second to see it. (The shadow moves 80 a second.)
const reachIn = (box, axis, seconds) => clamp(Math.floor(((seconds - 0.25) * 80) / ((axis === 'x' ? box.w : box.h) / LANES)), 1, LANES - 1);
// Lane `i` of the box: `axis` 'x' is columns, 'y' rows.
const laneRect = (box, axis, i) => (axis === 'x'
  ? { x: box.x + (box.w / LANES) * i, y: box.y, w: box.w / LANES, h: box.h }
  : { x: box.x, y: box.y + (box.h / LANES) * i, w: box.w, h: box.h / LANES });
const laneOf = (box, axis, p) => clamp(Math.floor(axis === 'x' ? (p.x - box.x) / (box.w / LANES) : (p.y - box.y) / (box.h / LANES)), 0, LANES - 1);

// A lane struck through: hatched dotted (ink, blinking) for `warn`, then the hatching is inked in
// hard and hurts for STRIKE_LIFE, and leaves a pale print.
class Struck extends Thing {
  constructor({ x, y, w, h, warn }) {
    super({ warn, life: STRIKE_LIFE });
    Object.assign(this, { x, y, w, h });
    this.dmg = FINAL_DAMAGE;
    this.grazed = true;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.5;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return rectGap(px, py, this.x, this.y, this.w, this.h);
  }

  draw(ctx) {
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    const w = Math.round(this.x + this.w) - x;
    const h = Math.round(this.y + this.h) - y;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const hatch = (gap, color, width, dash) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      for (let d = -h; d < w + h; d += gap) {
        ctx.moveTo(x + d, y + h);
        ctx.lineTo(x + d + h, y);
      }
      ctx.stroke();
    };
    const lead = this.warn - this.age;
    if (lead > 0) {
      const c = clamp(1 - lead / 1.2, 0, 1);
      ctx.fillStyle = `rgba(106, 124, 208, ${(0.06 + 0.16 * c).toFixed(3)})`;
      ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = blink(this.age) * (0.55 + 0.45 * c);
      hatch(6, '#9aaaf0', 1, [2, 2]);
    } else if (this.active) {
      ctx.fillStyle = '#2a3470';
      ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = 0.95;
      hatch(6, '#eadfbb', 2, []);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#13101c';
      ctx.lineWidth = 1;
      ctx.setLineDash([]);
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    } else {
      const over = this.age - this.warn - this.life;
      ctx.globalAlpha = Math.max(0, 0.45 * (1 - over / 0.5));
      hatch(6, '#6a7cd0', 1, []);
    }
    ctx.restore();
  }
}

// Its giant quill, drawn along a stroke (only for show): `path` [ax, ay, bx, by], drawn over
// `draw` seconds from `at` (seconds of its own clock), then lifting away.
const QUILL = look('qQuill');
function drawQuill(ctx, age, at, path, scale = 3) {
  const over = age - at;
  if (over < -0.05 || over > 0.45) return;
  const [ax, ay, bx, by] = path;
  const k = clamp(over / 0.12, 0, 1);
  const lift = Math.max(0, over - 0.12) * 60;
  const a = Math.atan2(by - ay, bx - ax);
  const f = QUILL.frames[0];
  ctx.save();
  ctx.globalAlpha = over < 0.3 ? 1 : Math.max(0, 1 - (over - 0.3) / 0.15);
  ctx.translate(ax + (bx - ax) * k, ay + (by - ay) * k - lift);
  // (The nib, at the quill's left end, is where the ink goes.)
  ctx.rotate(a + Math.PI);
  ctx.scale(scale, scale);
  ctx.drawImage(f, 0, -f.height / 2);
  ctx.restore();
}

// One five being counted (only for show): the four strokes ruled in as it counts (or all at once,
// `ruled`), each lane's number as it's said (popping gold, then settling), the skipped lane ringed
// gold once the skip is plain, and the fifth stroke across the lot as it strikes, the quill lifted
// over the skipped lane. `fifth`: the skipped lane's number is said at the strike (the star's "5").
class Tally extends Thing {
  constructor({ box, axis, calls, skip, revealAt, strikeAt, small = false, ruled = false, fifth = null, turned = false }) {
    super({ warn: 0, life: strikeAt + (turned ? LANES * perLane(box, axis) : 0) + 0.6 });
    Object.assign(this, { box, axis, calls, skip, revealAt, strikeAt, small, ruled, fifth, turned });
    this.grazed = true;
  }

  head(i) {
    const r = laneRect(this.box, this.axis, i);
    if (this.axis === 'x') return [r.x + r.w / 2, r.y + (this.small ? 7 : 10)];
    return [r.x + (this.small ? 6 : 9), r.y + r.h / 2];
  }

  slash() {
    const b = this.box;
    return this.axis === 'x'
      ? [b.x - 2, b.y + b.h * 0.8, b.x + b.w + 2, b.y + b.h * 0.2]
      : [b.x + b.w * 0.2, b.y + b.h + 2, b.x + b.w * 0.8, b.y - 2];
  }

  draw(ctx) {
    const b = this.box;
    const fade = this.fade();
    ctx.save();
    // The four strokes.
    const said = this.calls.filter((c) => this.age >= c.at);
    const strokes = this.ruled ? LANES - 1 : said.length;
    ctx.lineWidth = 1;
    for (let j = 0; j < strokes; j++) {
      const k = this.ruled ? 1 : clamp((this.age - said[j].at) / 0.12, 0, 1);
      const p = Math.round(this.axis === 'x' ? b.x + (b.w / LANES) * (j + 1) : b.y + (b.h / LANES) * (j + 1)) + 0.5;
      ctx.globalAlpha = 0.6 * fade;
      ctx.strokeStyle = '#bfae84';
      ctx.beginPath();
      if (this.axis === 'x') {
        ctx.moveTo(p, b.y);
        ctx.lineTo(p, b.y + b.h * k);
      } else {
        ctx.moveTo(b.x, p);
        ctx.lineTo(b.x + b.w * k, p);
      }
      ctx.stroke();
    }
    // The skipped lane, once it's plain.
    if (this.skip >= 0 && this.age >= this.revealAt && this.age < this.strikeAt + STRIKE_LIFE + (this.turned ? LANES * perLane(b, this.axis) : 0)) {
      const r = laneRect(b, this.axis, this.skip);
      ctx.globalAlpha = blink(this.age) * 0.8 * fade;
      ctx.strokeStyle = '#e8c060';
      ctx.setLineDash([2, 2]);
      ctx.strokeRect(Math.round(r.x) + 1.5, Math.round(r.y) + 1.5, Math.round(r.w) - 3, Math.round(r.h) - 3);
      ctx.setLineDash([]);
    }
    // The numbers.
    const k = this.small ? 2 : 3;
    const number = (i, label, at, gold) => {
      const [hx, hy] = this.head(i);
      const pop = this.age - at < 0.18;
      const s = pop ? k + 1 : k;
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#13101c';
      ctx.fillRect(Math.round(hx - textWidth(label, s) / 2 - 1), Math.round(hy - (5 * s) / 2 - 1), textWidth(label, s) + 2, 5 * s + 2);
      drawTextMid(ctx, label, hx, hy, pop || gold ? '#fff3b0' : '#eadfbb', s);
    };
    for (const c of said) number(c.lane, c.label, c.at, false);
    if (this.fifth && this.age >= this.strikeAt) number(this.skip, this.fifth, this.strikeAt, true);
    // The fifth stroke, across the four (lifted over the skipped lane), and the quill drawing it.
    const over = this.age - this.strikeAt;
    if (over >= 0 && over < 0.5 && this.skip >= 0 && !this.turned) {
      const reach = clamp(over / 0.12, 0, 1);
      const [ax, ay, bx, by] = this.slash();
      const skip = laneRect(b, this.axis, this.skip);
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.x - 3, b.y - 3, b.w + 6, b.h + 6);
      ctx.rect(skip.x + skip.w, skip.y, -skip.w, skip.h);
      ctx.clip('evenodd');
      ctx.globalAlpha = (over < 0.3 ? 1 : 1 - (over - 0.3) / 0.2) * fade;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + (bx - ax) * reach, ay + (by - ay) * reach);
      ctx.strokeStyle = '#13101c';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    if (this.skip >= 0 && !this.turned) drawQuill(ctx, this.age, this.strikeAt, this.slash());
  }
}

// A page of the ledger turning over the box (only for show): from lane `from`'s side its edge
// sweeps across the lanes of `axis`, over a lane every perLane seconds from `at` (when lane `from`
// is struck), the turned page pale behind it, its curl bright ahead. Its corner lifts first.
class PageTurn extends Thing {
  constructor({ box, axis, from, at }) {
    super({ warn: 0, life: at + LANES * perLane(box, axis) + 0.2 });
    Object.assign(this, { box, axis, from, at, per: perLane(box, axis) });
    this.grazed = true;
  }

  draw(ctx) {
    const b = this.box;
    const span = this.axis === 'x' ? b.w : b.h;
    const lane = span / LANES;
    const lead = this.at - this.per - this.age;
    const reach = clamp(((this.age - this.at) / this.per + 1) * lane, 0, span);
    const back = this.from > 0; // from the far side
    // Where the edge is, along the axis, and which way it's going.
    const edge = back ? span - reach : reach;
    const dir = back ? -1 : 1;
    ctx.save();
    const fill = (a0, a1, color, alpha) => {
      const lo = Math.min(a0, a1);
      const hi = Math.max(a0, a1);
      ctx.globalAlpha = alpha * this.fade();
      ctx.fillStyle = color;
      if (this.axis === 'x') ctx.fillRect(b.x + lo, b.y, hi - lo, b.h);
      else ctx.fillRect(b.x, b.y + lo, b.w, hi - lo);
    };
    if (lead > 0) {
      // The corner lifting, at its side, before it goes.
      const lift = clamp(1 - lead / 0.6, 0, 1) * 10;
      const o = back ? span : 0;
      fill(o, o - dir * lift, '#eadfbb', 0.35 * blink(this.age));
    } else if (reach < span) {
      const start = back ? span : 0;
      fill(start, edge, '#eadfbb', 0.16);
      // The curl ahead of the edge, and its shadow.
      fill(edge, clamp(edge + dir * 9, 0, span), '#fff3b0', 0.45);
      fill(edge - dir * 2, edge, '#13101c', 0.6);
      fill(clamp(edge + dir * 9, 0, span), clamp(edge + dir * 11, 0, span), '#eadfbb', 0.9);
    } else {
      fill(0, span, '#eadfbb', 0.16 * clamp(1 - (this.age - this.at - LANES * this.per) / 0.2, 0, 1));
    }
    ctx.restore();
  }
}

// ENTERED IN THE LEDGER (part III): the shadow is a pen entry now. It moves on the ledger's grid
// (PEN.cols by PEN.rows squares over the box), one ruled square a step: a step as you press, and
// another every PEN.repeat seconds while you hold it (only one way at a time, across first). Each
// square it leaves is inked, and wet ink is a wall (`inkLife` seconds, blinking as it dries): you
// can't step back into it, so don't box yourself in. It's the shadow's mover (soul.mover, as
// Madam Fairweather's deck is), with a copy for the dodging bot to try moves with (simState).
const PEN = { cols: 10, rows: 5, repeat: 0.3, glide: 0.08 };
class LedgerPen {
  constructor(box, inkLife) {
    Object.assign(this, { box, inkLife });
    // Wet squares: 'c,r' -> when it's dry (its clock, `t`).
    this.ink = new Map();
    this.t = 0;
    this.state = null;
  }

  get cw() {
    return this.box.w / PEN.cols;
  }

  get ch() {
    return this.box.h / PEN.rows;
  }

  cellOf(x, y) {
    return [clamp(Math.floor((x - this.box.x) / this.cw), 0, PEN.cols - 1), clamp(Math.floor((y - this.box.y) / this.ch), 0, PEN.rows - 1)];
  }

  centre(c, r) {
    return [this.box.x + (c + 0.5) * this.cw, this.box.y + (r + 0.5) * this.ch];
  }

  wet(c, r, t, marks = null) {
    const key = `${c},${r}`;
    return (this.ink.get(key) ?? -1) > t || Boolean(marks?.includes(key));
  }

  stateFor(x, y) {
    const [c, r] = this.cellOf(x, y);
    return { x, y, c, r, held: null, rep: 0, t: this.t, marks: null };
  }

  // Moves a pen state on by `dt` with `dir` held ([dx, dy], each -1..1). `real`: ink it for true
  // (the dodging bot's tries, in dodgeCheck.html, call it as advance(st, dir, focus, dt, box)).
  advance(st, dir, focus, dt, box, real = false) {
    st.t += dt;
    // (Across first; and a lean under 0.3 isn't a press: the bot's tries come as angles.)
    const d = Math.abs(dir[0]) > 0.3 ? [Math.sign(dir[0]), 0] : Math.abs(dir[1]) > 0.3 ? [0, Math.sign(dir[1])] : null;
    const step = () => {
      const c = st.c + d[0];
      const r = st.r + d[1];
      if (c < 0 || r < 0 || c >= PEN.cols || r >= PEN.rows || this.wet(c, r, st.t, st.marks)) return;
      const key = `${st.c},${st.r}`;
      if (real) {
        this.ink.set(key, st.t + this.inkLife);
        sfx('click');
      } else (st.marks ??= []).push(key);
      st.c = c;
      st.r = r;
    };
    if (!d) {
      st.held = null;
    } else if (!st.held || st.held[0] !== d[0] || st.held[1] !== d[1]) {
      st.held = d;
      st.rep = PEN.repeat;
      step();
    } else if ((st.rep -= dt) <= 0) {
      st.rep += PEN.repeat;
      step();
    }
    // A quick glide into the square.
    const [tx, ty] = this.centre(st.c, st.r);
    const k = Math.min(1, dt / PEN.glide * 2.2);
    st.x += (tx - st.x) * k;
    st.y += (ty - st.y) * k;
    return st;
  }

  update(soul, dt, input) {
    this.t += dt;
    const dir = [(input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0), (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0)];
    const st = this.state ?? this.stateFor(soul.x, soul.y);
    st.x = soul.x;
    st.y = soul.y;
    st.t = this.t - dt;
    this.advance(st, dir, false, dt, this.box, true);
    soul.x = st.x;
    soul.y = st.y;
    this.state = st;
  }

  // For the dodging bot: a copy of the pen's state to try moves with (its moves never ink).
  simState(soul) {
    const st = this.state ? { ...this.state, held: this.state.held, marks: null } : this.stateFor(soul.x, soul.y);
    st.x = soul.x;
    st.y = soul.y;
    st.t = this.t;
    return st;
  }
}
// The ledger's grid, while you're a pen entry (only for show): its ruled squares, and the wet ink
// you've left, blinking as it dries.
class LedgerGrid extends Thing {
  constructor({ pen, life }) {
    super({ warn: 0, life });
    this.pen = pen;
    this.grazed = true;
  }

  draw(ctx) {
    const p = this.pen;
    const b = p.box;
    const fade = this.fade() * clamp(this.age / 0.4, 0, 1);
    ctx.save();
    ctx.globalAlpha = 0.5 * fade;
    ctx.fillStyle = '#44559a';
    for (let c = 1; c < PEN.cols; c++) ctx.fillRect(Math.round(b.x + c * p.cw), b.y, 1, b.h);
    for (let r = 1; r < PEN.rows; r++) ctx.fillRect(b.x, Math.round(b.y + r * p.ch), b.w, 1);
    for (const [key, until] of p.ink) {
      const left = until - p.t;
      if (left <= 0) continue;
      const [c, r] = key.split(',').map(Number);
      const x = Math.round(b.x + c * p.cw) + 2;
      const y = Math.round(b.y + r * p.ch) + 2;
      const w = Math.round(p.cw) - 3;
      const h = Math.round(p.ch) - 3;
      ctx.globalAlpha = (left < 0.6 ? blink(left) : 0.9) * fade;
      ctx.fillStyle = '#2a3470';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#6a7cd0';
      ctx.fillRect(x, y, w, 2);
      ctx.fillRect(x + 3, y + 5, w - 8, 1);
      ctx.fillRect(x + 3, y + 9, w - 12, 1);
      ctx.fillStyle = '#9aaaf0';
      ctx.fillRect(x + 2, y + 2, 2, 2);
    }
    ctx.restore();
  }
}

// A word stamped big across the box (only for show): THE FINAL TALLY at the start, PRESENT at the
// end. It slams in (big, then its size), holds, and fades.
class Stamped extends Thing {
  constructor({ box, lines, life, color = '#e04a5a', ink = '#eadfbb' }) {
    super({ warn: 0, life });
    Object.assign(this, { box, lines, color, ink });
    this.grazed = true;
  }

  draw(ctx) {
    const b = this.box;
    const slam = clamp(this.age / 0.12, 0, 1);
    const k = 3;
    const w = Math.max(...this.lines.map((s) => textWidth(s, k))) + 12;
    const h = this.lines.length * 20 + 10;
    const grow = (1 - slam) * 0.6 + 1;
    ctx.save();
    ctx.globalAlpha = this.fade();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.scale(grow, grow);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#13101c';
    ctx.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
    ctx.fillStyle = this.color;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#13101c';
    ctx.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
    this.lines.forEach((s, i) => drawTextMid(ctx, s, 0, -h / 2 + 15 + i * 20, i ? this.ink : '#fff3b0', k));
    ctx.restore();
  }
}

// THE LAST STRIKE (only for show): a great X of gold across the whole box, but for the square the
// star is on, and the quill drawing both strokes.
class LastX extends Thing {
  constructor({ box, cell, life }) {
    super({ warn: 0, life });
    Object.assign(this, { box, cell });
    this.grazed = true;
  }

  draw(ctx) {
    const b = this.box;
    const c = this.cell;
    const strokes = [[b.x - 4, b.y - 4, b.x + b.w + 4, b.y + b.h + 4], [b.x + b.w + 4, b.y - 4, b.x - 4, b.y + b.h + 4]];
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
    ctx.rect(c.x + c.w, c.y, -c.w, c.h);
    ctx.clip('evenodd');
    ctx.lineCap = 'round';
    strokes.forEach(([ax, ay, bx, by], i) => {
      const over = this.age - i * 0.1;
      if (over < 0) return;
      const k = clamp(over / 0.14, 0, 1);
      ctx.globalAlpha = this.fade();
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k);
      for (const [color, width] of [['#13101c', 14], ['#e8c060', 11], ['#fff3b0', 7], ['#ffffff', 3]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    });
    ctx.restore();
    strokes.forEach((s, i) => drawQuill(ctx, this.age, i * 0.1, s, 4));
  }
}

// When things happen in the finale (seconds of its own clock).
const OPEN = { flash: 0.05, tear: 0.25, open: 0.95, title: 0.7 };
const RULE_AT = 2.1;
// (When the shadow stops being a pen entry, before the last count.)
// (Draft, 23 Nov 2026: the song now slams into the Margins at 0.45, so the shard (the star's
// section) begins 34.65 s in. The last count is 0.55 s later than it was (37.4 and 37.5 before),
// so its first three strikes land on the shard's downbeats, and the last strike waits for the
// downbeat of its bar 11 (0.3 s more to get to the square than before: 43.8, 44.15, 45.4, 45.9).)
const PEN_OUT = 37.95;
const LAST = { star: 38.05, strike: 44.65, stagger: 45.0, home: 46.25, done: 46.75 };

TALLY_ATTACKS.qFinalTally = (box, density) => {
  const clock = wallClock(density);
  const home = { x: box.x, y: box.y, w: box.w, h: box.h };
  // What its stage draws from (tallyStage.js): how far it looms, when it flashes, shakes and
  // staggers. (`box.tear` is cleared when the turn ends, with the box put back.)
  const quire = { t: 0, loom: 0, flashAt: -9, shakeAt: -9, shake: 0, pulseAt: -9, staggerAt: -9, open: 0 };
  box.tear = { quire };
  const say = (key) => {
    const line = textFile('enemies/tally.txt')[`deck_hint: qFinalTally ${key}`]?.[0];
    if (line) box.hint = line;
  };
  const jolt = (shake) => {
    quire.shakeAt = quire.t;
    quire.shake = shake;
    quire.pulseAt = quire.t;
  };
  const events = [];
  const at = (t, run) => events.push({ t, run });
  const lastSkip = { x: -1, y: -1 };
  const strikes = (bullets, axis, skip, warn) => {
    for (let i = 0; i < LANES; i++) if (i !== skip) bullets.push(new Struck({ ...laneRect(box, axis, i), warn }));
  };
  // The figures struck out come loose: in the order they were counted, each at its own speed, so
  // they never come down the box as one wall; a figure, and drops of its ink fanned out beside it.
  // (Only the figures can be grazed.) `harmless`: all flying off at the end, only for show.
  const spill = (b, axis, calls, small, harmless = false) => calls.forEach((c, n) => {
    const [hx, hy] = Tally.prototype.head.call({ box, axis, small }, c.lane);
    const side = Math.random() < 0.5 ? -1 : 1;
    const f = rand(0.85, 1.2);
    const warn = STRIKE_LIFE + 0.15 + n * SPILL.stagger + rand(0, 0.06);
    for (const [k, a] of harmless ? [[0, 'num']] : [[0, 'num'], [-1, 'qDrop'], [1, 'qDrop'], [-2, 'qDrop'], [2, 'qDrop']]) {
      const fly = axis === 'x'
        ? { vx: side * SPILL.drift + k * SPILL.spread, vy: SPILL.fall * f, gravity: SPILL.gravity * f }
        : { vx: SPILL.flick * f, vy: side * SPILL.drift * 0.5 + k * SPILL.spread, gravity: 0 };
      const shot = new Shot({ x: hx, y: hy, ...fly, warn: harmless ? 0.1 : warn, life: 2.2, dmg: FINAL_DAMAGE, harmless, art: a === 'num' ? `qNum${c.label}` : a });
      if (a !== 'num') shot.grazed = true;
      b.push(shot);
    }
  });
  // Which lanes it could skip, from where you are now: never the one you're in, and near enough
  // to reach in the time from seeing it to the strike (`lead(s)`), getting round the strokes too.
  // Not the last it skipped that way, if it can help it.
  const skippable = (axis, mine, lanes, lead, detour) => {
    const ok = lanes.filter((s) => s !== mine && Math.abs(s - mine) <= reachIn(box, axis, lead(s) - detour));
    const fresh = ok.filter((s) => s !== lastSkip[axis]);
    return fresh.length ? fresh : ok;
  };
  // One five. In order: a number every `step` seconds, lane by lane, but the skipped one's turn
  // passes in silence; it strikes `lead` seconds after the last turn. Jumbled (`lost`): four
  // numbers, 1 to 4, said into lanes anyhow; it strikes `lead` after the fourth. With `bars`, each
  // number brings its tally stroke, down the middle of its lane (shown dotted first, one where you
  // are: step aside), standing till the strike, with room at both ends to get round them.
  // (Which lane it skips is settled as the count goes, from where you are then, so it's always one
  // you can reach from where you are when you can first tell.) With `turn`, no slash: the page
  // turns over from the side away from the skipped lane, striking each counted lane as it goes
  // over it, a lane every perLane seconds from `strikeAt` (run ahead of it).
  const five = (t0, axis, step, lead, { lost = false, small = false, bars = false, flick = false, turn = false } = {}) => at(t0, (bullets) => {
    const strikeAt = lost ? t0 + 3 * step + lead : t0 + 5 * step + lead;
    const detour = bars ? BAR_DETOUR : 0;
    const calls = [];
    const tally = new Tally({ box, axis, calls, skip: -1, revealAt: Infinity, strikeAt: strikeAt - t0, small, turned: turn });
    bullets.push(tally);
    const all = [...Array(LANES).keys()];
    const midFrom = Math.random() < 0.5 ? 0 : LANES - 1;
    const fromFor = (s) => (s > 2 ? 0 : s < 2 ? LANES - 1 : midFrom);
    // (A turning page gives you the lanes it has to cross before it gets to yours.)
    const per = perLane(box, axis);
    const extra = (s) => (turn ? Math.max(0, Math.abs(s - fromFor(s)) - 1) * per : 0);
    const settle = (b, skip, now) => {
      tally.skip = skip;
      tally.revealAt = now - t0;
      lastSkip[axis] = skip;
      if (!turn) {
        strikes(b, axis, skip, strikeAt - now);
        return;
      }
      const from = fromFor(skip);
      b.push(new PageTurn({ box, axis, from, at: strikeAt - now }));
      for (let i = 0; i < LANES; i++) if (i !== skip) b.push(new Struck({ ...laneRect(box, axis, i), warn: strikeAt + Math.abs(i - from) * per - now }));
      at(strikeAt - per, () => sfx('whoosh'));
    };
    const call = (b, lane, label, k) => {
      calls.push({ lane, label, at: k * step });
      sfx('click');
      if (!bars) return;
      const r = laneRect(box, axis, lane);
      const [x1, y1, x2, y2] = axis === 'x'
        ? [r.x + r.w / 2, box.y + BAR_END, r.x + r.w / 2, box.y + box.h - BAR_END]
        : [box.x + BAR_END, r.y + r.h / 2, box.x + box.w - BAR_END, r.y + r.h / 2];
      const warn = 0.45;
      const bar = new Stroke({ x1, y1, x2, y2, warn, life: strikeAt + STRIKE_LIFE - (t0 + k * step) - warn, drawn: 0.12, width: 4 });
      bar.grazed = true;
      b.push(bar);
    };
    if (lost) {
      // The first three numbers anywhere (yours among the first, if it can); the fourth goes in
      // one of the last two lanes, and the other is the one it skipped.
      const left = shuffled(all);
      for (let k = 0; k < 4; k++) {
        at(t0 + k * step, (b, soul) => {
          const mine = laneOf(box, axis, soul);
          let lane;
          if (k < 3) {
            lane = left.includes(mine) && Math.random() < 0.6 ? mine : left[0];
          } else {
            const ok = skippable(axis, mine, left, (sk) => lead + extra(sk), detour);
            const skip = ok.length ? ok[Math.floor(Math.random() * ok.length)] : left.find((s) => s !== mine) ?? left[0];
            lane = left.find((s) => s !== skip);
          }
          left.splice(left.indexOf(lane), 1);
          call(b, lane, `${k + 1}`, k);
          if (k === 3) settle(b, left[0], t0 + k * step);
        });
      }
    } else {
      // Lane by lane: at each one's turn it may pass it over (and you can tell at the next
      // number); if no lane after it would do, it must.
      let skip = -1;
      const revealOf = (s) => t0 + (s + 1) * step;
      for (let i = 0; i < LANES; i++) {
        at(t0 + i * step, (b, soul) => {
          if (skip < 0) {
            const mine = laneOf(box, axis, soul);
            const ok = skippable(axis, mine, all.slice(i), (sk) => strikeAt - revealOf(sk) + extra(sk), detour);
            const later = ok.filter((s) => s > i);
            if (ok.includes(i) && (!later.length || Math.random() < 1 / (later.length + 1))) skip = i;
            else if (!ok.length && i === LANES - 1) skip = i;
            else if (!ok.length && mine !== i) skip = i;
            if (skip === i) {
              at(revealOf(i), (bb) => settle(bb, i, revealOf(i)));
              return;
            }
          }
          call(b, i, `${i + 1}`, i);
        });
      }
    }
    at(strikeAt, (b, soul) => {
      sfx('clack');
      jolt(1.5);
      // The quill flicks its ink as it lifts: blots at where you are, from the stroke's far end
      // (blinking there a moment first).
      if (flick) {
        const [fx, fy] = axis === 'x' ? [box.x + box.w - 6, box.y + box.h * 0.2] : [box.x + box.w * 0.8, box.y + 6];
        const aim = Math.atan2(soul.y - fy, soul.x - fx);
        for (let k = -2; k <= 2; k++) {
          const a = aim + k * FLICK_FAN;
          const blob = new Shot({ x: fx, y: fy, vx: Math.cos(a) * FINAL_FLICK, vy: Math.sin(a) * FINAL_FLICK, warn: 0.2, life: 2.6, dmg: FINAL_DAMAGE, art: 'qBlot' });
          blob.grazed = true;
          b.push(blob);
        }
      }
      spill(b, axis, calls, small);
    });
  });

  // THE LAST COUNT: the star's four notes, falling row by row (or rising, from low down): the
  // first two rows from you at most, then a row at a time; then the last strike, both ways at once.
  at(LAST.star, (bullets, soul) => {
    const mine = laneOf(box, 'y', soul);
    const down = mine <= 2;
    const first = clamp(mine + (down ? -2 : 2), 0, LANES - 1) === mine ? mine + (down ? 1 : -1) : clamp(mine + (down ? -2 : 2), 0, LANES - 1);
    const rows = [first];
    for (let k = 1; k < 4; k++) {
      const next = rows[k - 1] + (down ? 1 : -1);
      rows.push(next === mine && k === 1 ? next + (down ? 1 : -1) : clamp(next, 0, LANES - 1));
    }
    // quick, quick, a breath, long
    const t0 = LAST.star;
    const hits = [t0 + 1.6, t0 + 2.6, t0 + 3.6, t0 + 4.9];
    const step = 0.22;
    const cx = box.x + box.w / 2;
    const rowY = (row) => { const r = laneRect(box, 'y', row); return r.y + r.h / 2; };
    rows.forEach((row, k) => {
      const from = k ? hits[k - 1] : t0;
      at(from, (b) => {
        const cy = rowY(row);
        const drop = 0.3;
        const y0 = k ? rowY(rows[k - 1]) : box.y - 8;
        b.push(new Shot({ x: cx, y: y0, vy: (cy - y0) / drop, harmless: true, life: drop, art: 'qStar' }));
        at(from + drop, (bb) => bb.push(new Shot({ x: cx, y: cy, harmless: true, life: hits[k] - from - drop + STRIKE_LIFE, art: 'qStar' })));
        // The first time it counts the other four; after that the lanes are ruled already.
        const calls = k ? [] : [...Array(LANES).keys()].filter((i) => i !== row).map((lane, n) => ({ lane, label: `${n + 1}`, at: 0.2 + n * step }));
        b.push(new Tally({ box, axis: 'y', calls, skip: row, revealAt: 0, strikeAt: hits[k] - from, ruled: k > 0, fifth: '5' }));
        for (const c of calls) at(from + c.at, () => sfx('click'));
        strikes(b, 'y', row, hits[k] - from);
        sfx('ping');
      });
      at(hits[k], (b) => {
        sfx('clack');
        jolt(2);
        // The rows either side of the star's splash it: drops of ink across the star's row
        // (blinking where they start while the strike is down).
        for (const n of [row - 1, row + 1]) {
          if (n < 0 || n >= LANES) continue;
          const r = laneRect(box, 'y', n);
          const vy = n < row ? STAR_SPLASH.speed : -STAR_SPLASH.speed;
          for (let i = 0; i < STAR_SPLASH.drops; i++) {
            const x = box.x + (box.w / STAR_SPLASH.drops) * (i + rand(0.2, 0.8));
            const drop = new Shot({ x, y: r.y + r.h / 2, vx: rand(-10, 10), vy, warn: STRIKE_LIFE + 0.2, life: 1.6, dmg: FINAL_DAMAGE, art: 'qDrop' });
            drop.grazed = true;
            b.push(drop);
          }
        }
      });
    });
    // The last strike: the star slides along its row to one square, and it strikes every other
    // column and every other row at once.
    const lastRow = rows[3];
    at(hits[3], (b, now) => {
      const mine = laneOf(box, 'x', now);
      const lead = LAST.strike - hits[3];
      const ok = [...Array(LANES).keys()].filter((c) => c !== mine && Math.abs(c - mine) <= reachIn(box, 'x', lead));
      const col = ok[Math.floor(Math.random() * ok.length)];
      const cell = { ...laneRect(box, 'x', col), ...{ y: laneRect(box, 'y', lastRow).y, h: laneRect(box, 'y', lastRow).h } };
      const sx = cell.x + cell.w / 2;
      const sy = cell.y + cell.h / 2;
      const slide = 0.35;
      b.push(new Shot({ x: cx, y: sy, vx: (sx - cx) / slide, harmless: true, life: slide, art: 'qStar' }));
      at(hits[3] + slide, (bb) => bb.push(new Shot({ x: sx, y: sy, harmless: true, life: LAST.strike - hits[3] - slide + STRIKE_LIFE + 0.3, art: 'qStar' })));
      const calls = [...Array(LANES).keys()].filter((i) => i !== col).map((lane, n) => ({ lane, label: `${n + 1}`, at: 0.15 + n * 0.14 }));
      b.push(new Tally({ box, axis: 'x', calls, skip: col, revealAt: 0, strikeAt: LAST.strike - hits[3], small: true, fifth: '5' }));
      for (const c of calls) at(hits[3] + c.at, () => sfx('click'));
      strikes(b, 'x', col, lead);
      strikes(b, 'y', lastRow, lead);
      at(LAST.strike, (bb) => {
        sfx('boom');
        sfx('lastQuire'); // (draft) the book slammed shut
        quire.flashAt = quire.t;
        jolt(5);
        bb.push(new LastX({ box, cell, life: 1.1 }));
        // All its figures fly out of it.
        spill(bb, 'x', calls, true, true);
        spill(bb, 'y', [...Array(LANES).keys()].filter((i) => i !== lastRow).map((lane, n) => ({ lane, label: `${n + 1}` })), true, true);
      });
    });
  });

  // OPENING
  // (draft) The song stopped dead, its stinger in the silence (four strokes and the fifth across
  // them, the stamp, the counting bell: finaleSounds.js), and the Margins on the slam. It used to
  // start with the taunt (the phase's `finale.music`), so it was somewhere else each time.
  at(0, () => { music.play(null); sfx('stingQuire'); });
  at(0.45, () => music.play('tallyBattle', null, 'margins'));
  at(OPEN.flash, () => {
    quire.flashAt = quire.t;
    jolt(3);
    sfx('flare');
  });
  at(OPEN.title, (b) => {
    sfx('thud');
    b.push(new Stamped({ box, lines: ['THE FINAL', 'TALLY'], life: 1.3 }));
  });
  at(RULE_AT, () => say('count'));
  // I. THE COUNT (to about 15 s): three fives, columns, rows, columns, quicker; then columns and
  // rows a second apart, where both counts must miss you.
  five(2.8, 'x', 0.32, 1.3);
  five(6.3, 'y', 0.3, 1.2, { flick: true });
  five(9.6, 'x', 0.26, 1.15, { flick: true });
  five(12.0, 'x', 0.22, 1.05, { small: true });
  five(13.1, 'y', 0.22, 1.0, { small: true, flick: true });
  // II. THE PAGE TURNS (to about 26 s)
  at(15.5, () => say('turn'));
  five(15.9, 'y', 0.26, 1.0, { turn: true, flick: true });
  five(19.6, 'x', 0.24, 1.0, { turn: true, lost: true, flick: true });
  five(22.9, 'y', 0.22, 0.9, { turn: true, lost: true, flick: true });
  // III. ENTERED IN THE LEDGER (to about 37 s): the shadow a pen entry on the grid, its ink a wall.
  const pen = new LedgerPen(box, 2.2);
  at(25.9, (b, soul) => {
    say('ledger');
    sfx('thud');
    soul.mover = pen;
    b.push(new LedgerGrid({ pen, life: PEN_OUT - 25.9 }));
  });
  five(27.0, 'y', 0.36, 1.6);
  five(30.6, 'x', 0.32, 1.5, { flick: true });
  at(32.5, () => { pen.inkLife = 2.4; });
  five(33.3, 'y', 0.28, 1.45, { lost: true });
  five(35.0, 'x', 0.26, 1.35, { lost: true });
  at(PEN_OUT, (b, soul) => {
    if (soul.mover === pen) soul.mover = null;
  });
  // THE LAST COUNT
  at(LAST.star - 0.3, () => say('right'));
  at(LAST.strike - 1.2, () => say('last'));
  at(LAST.stagger, (b) => {
    quire.staggerAt = quire.t;
    sfx('bell');
    b.push(new Stamped({ box, lines: ['PRESENT'], life: 1.5, color: '#e8c060' }));
  });

  const ease = (k) => k * k * (3 - 2 * k);
  return {
    duration: LAST.done,
    // (Grazing doesn't cut this turn short, as it does others: see graze in battleScene.js.)
    keepsTime: true,
    update(dt, bullets, soul) {
      const t = clock(dt);
      quire.t = t;
      // It looms up as the box tears open, and sinks back as it comes home.
      quire.loom = t < LAST.stagger ? clamp(t / OPEN.open, 0, 1) : clamp(1 - (t - LAST.stagger) / 1.2, 0, 1);
      // The box tears open over the stage, and comes home at the end.
      const k = t < LAST.home ? ease(clamp((t - OPEN.tear) / (OPEN.open - OPEN.tear), 0, 1)) : 1 - ease(clamp((t - LAST.home) / (LAST.done - 0.1 - LAST.home), 0, 1));
      quire.open = k;
      for (const p of ['x', 'y', 'w', 'h']) box[p] = home[p] + (BIG[p] - home[p]) * k;
      for (let i = 0; i < events.length; i++) {
        const e = events[i];
        if (e.done || t < e.t) continue;
        e.done = true;
        e.run(bullets, soul);
      }
    },
  };
};
