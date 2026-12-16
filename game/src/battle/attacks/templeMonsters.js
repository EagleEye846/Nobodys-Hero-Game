import { defineBulletArt, Shot as ShotClass } from '../projectiles.js';
import { sfx } from '../../audio/music.js';
import { heat, realDt, ease, ring } from './valleyKit.js';

// (draft, 9 Dec 2026) The attacks of the Temple Woods' three new monsters (chapter 7, area 6): the CHIMELING (a
// small bronze bell off the bell house), the MOSS MONK (a moss-grown roadside stone figure) and the LANTERN FOX (a
// shrine fox with a cold lantern on its tail). Rebuilt 9 Dec 2026: the first set's warnings were drawn outside the
// box (so never seen), the clappers had no visible cords, and too much of it was plain dots. Each attack now has
// one idea you can feel:
//   CHIMELING  chimeToll      THE PEAL: rings of sound roll in from the bell on the beat, each with a gap; the gaps
//                             climb and fall like a tune, so you slide along a staircase of them.
//              chimeClappers  THE CLAPPER: its iron tongue swings across the box like a metronome; every strike on
//                             the wall shakes frost notes down into the space under it.
//              chimeFrost     ICICLE SCALE: a row of icicles hangs from the bell's lip; on each toll the ones that
//                             shake drop (odds, then evens, a run along the row, a last chord).
//   MOSS MONK  mossToss       OVERGROWN: clods of moss lobbed at marked spots; each takes root as a mound that stays,
//                             so the box fills up and the last volley is dodged among them.
//              monkStaff      THE STAFF: its ringed staff comes down beside you and stands; its rings hop off it
//                             along the floor both ways. The last drive is a pair with you between them.
//              monkBeads      COUNTING BEADS: a string of prayer beads round you closes one click a beat (it is
//                             counting) and turns; get out through the gap before it shuts.
//   LANTERN FOX foxFoxfire    FOXFIRE CLOCK: wisps settle in a ring and dart at you one after another round the
//                             clock, each showing its line first.
//              foxPaws        POUNCE: the fox leaps at a print that lights where you stand; the print burns. At the
//                             end it splits into five foxes.
//              foxSwing       LANTERN SPIRAL: it whirls the lantern on its cord, letting it out in a spiral of cold
//                             fire, holding, reeling in, then the cord snaps.
// They keep the Temple Woods fight song's beat ("Frost on the Steps", 132 to the minute) and their own time
// (valleyKit.js): `heat` only thins or tightens things. Each stands to the right of the box.

const TBEAT = 60 / 132;
const TAU = Math.PI * 2;
const wrap = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const blinkAlpha = (age) => (Math.floor(age * 8) % 2 ? 0.3 : 0.85);

const BELL = { k: '#14201c', y: '#c9a24a', Y: '#ecd078', c: '#a8823a', d: '#6e5424', b: '#4d8b6e', l: '#98d6b0', w: '#e8f4f8', a: '#cfe9ff', W: '#ffffff' };
const MOSS = { k: '#17181a', m: '#4f7a38', M: '#86b04e', n: '#2e4a25', s: '#8a9096', S: '#b8bec2', d: '#5a6066', y: '#c9a24a', Y: '#ecd078', r: '#c8402f', g: '#cfe9a8', H: '#8a6a30', h: '#c8a45c' };
const FOX = { k: '#1c1416', f: '#bfe8ff', F: '#ffffff', c: '#6fb4e6', b: '#3a7fc0', p: '#efe6d0', P: '#c9bd9c', r: '#c8402f', R: '#e86a52', y: '#c9a24a', o: '#d4692f', O: '#f0a456', w: '#f6e8cc' };

// ---- Chimeling's bullets ----
// A little bronze bell: where the peal will come from (harmless, it blinks at the edge of the box).
defineBulletArt('chimeBellMark', { frames: [['...y...', '..yYy..', '.yYYYy.', '.yYcYy.', 'yyYYYyy', 'ycccccy', '...c...']], palette: BELL, radius: 1 });
// A frost note shaken off the bell: a little eighth note of ice.
defineBulletArt('chimeNote', { frames: [['...aW.', '...a.W', '...a..', '.aaa..', 'aWWa..', '.aa...'], ['...aW.', '...aW.', '...a..', '.aaa..', 'aWWa..', '.aa...']], palette: BELL, radius: 2.2, frameSeconds: 0.16 });
// A falling icicle (point down).
defineBulletArt('chimeIcicle', { frames: [['aWWWa', 'aWWWa', '.aWa.', '.aWa.', '.aWa.', '..a..', '..W..']], palette: BELL, hitbox: { w: 5, h: 7 } });
// A splinter of ice off a shattered icicle, skidding along the floor.
defineBulletArt('chimeShard', { frames: [['.aW.', 'aWWa', '.aa.']], palette: BELL, radius: 1.6 });
// The clapper's ball: heavy bronze, lit from the top left.
defineBulletArt('chimeClapper', {
  frames: [['...yyy...', '.yyYYYyy.', '.yYWYYcy.', 'yYWYYYccy', 'yYYYYccdy', 'yYYYccddy', '.yccccdy.', '.yyddddy.', '...yyy...']],
  palette: BELL,
  radius: 4.2,
});

// ---- Moss Monk's bullets ----
// A clod of moss with a stone in it, lobbed.
defineBulletArt('mossClump', { frames: [['.mMm.', 'mMMmM', 'MmsSm', 'mMSsM', '.nmn.'], ['.mMM.', 'MMmmM', 'mMSsm', 'MmsSM', '.nmn.']], palette: MOSS, radius: 2.8, frameSeconds: 0.18 });
// Where a clod will come down (harmless): a dashed ring of moss green, blinking.
defineBulletArt('mossShadow', { frames: [['.MmMmM.', 'm.....M', '.MmMmM.']], palette: MOSS, radius: 1, rim: false });
// The mound a clod leaves: it takes root and stays.
defineBulletArt('mossMound', { frames: [['..mMm..', '.mMMMm.', 'mMsSMmm', 'nmmmmmn'], ['..mMm..', '.mMMMm.', 'mMsSMmm', 'nmmgmmn']], palette: MOSS, radius: 3, frameSeconds: 0.5 });
// A spore of pale green, puffed up off a landing clod.
defineBulletArt('mossSpore', { frames: [['.g.', 'gMg', '.g.']], palette: MOSS, radius: 1.5, rim: false });
// One of the staff's rings, hopping.
defineBulletArt('monkRing', { frames: [['.yYy.', 'yY.Yy', 'y...y', 'yy.yy', '.yyy.']], palette: MOSS, radius: 2.6, spin: 5 });
// A bead off its prayer-string: a round stone with the red cord through it.
defineBulletArt('monkBead', { frames: [['.sSs.', 'sSrds', 'srrrd', 'sdrdd', '.ddd.']], palette: MOSS, radius: 2.6 });

// ---- Lantern Fox's bullets ----
// A wisp of foxfire (pointing right; it turns to face its way).
defineBulletArt('foxWisp', { frames: [['..cf..', 'cffFFf', '..cf..'], ['..cc..', 'cffFfc', '.cffcc']], palette: FOX, radius: 2.8, rotate: true, frameSeconds: 0.1 });
// A paw print in cold fire.
defineBulletArt('foxPaw', { frames: [['f.f.f.f', '.......', '..fFFf.', '.fFFFFf', '.fFFFFf', '..ffff.']], palette: FOX, radius: 4.4, frameSeconds: 0.2 });
// The lantern itself: red bands, paper, a cold flame within.
defineBulletArt('foxLantern', { frames: [['.yy.', 'rrrr', 'pfFp', 'pFFp', 'pfFp', 'pFFp', 'rrrr', '.yy.'], ['.yy.', 'rrrr', 'pFfp', 'pFFp', 'pFfp', 'pfFp', 'rrrr', '.yy.']], palette: FOX, hitbox: { w: 7, h: 9 }, frameSeconds: 0.15 });
// A spark thrown off the lantern.
defineBulletArt('foxSpark', { frames: [['.f.', 'fFf', '.f.']], palette: FOX, radius: 1.6, rim: false });
// A lick of cold flame the whirling lantern leaves behind it.
defineBulletArt('foxTrail', { frames: [['.f.', 'fFf', 'cfc', '.c.'], ['.f.', 'fFf', '.fc', '..c']], palette: FOX, radius: 1.5, frameSeconds: 0.1 });
// The knot the cord is whirled from (harmless): a red tassel.
defineBulletArt('foxKnot', { frames: [['rRr', 'RyR', 'rRr']], palette: FOX, radius: 1 });
// The fox in mid-leap, small: tail up with its lantern, ears back, legs out. Facing right, and a mirror.
const FOX_LEAP = [
  ['.f.......o.o', 'fFf......ooo', '.yoo.oooooOk', '..oOOOOOOwO.', '...ooooowO..', '...k.....k..'],
  ['.f.......o.o', 'fFf......ooo', '.yoo.oooooOk', '..oOOOOOOwO.', '...ooooowO..', '..k.......k.'],
];
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));
defineBulletArt('foxLeapR', { frames: FOX_LEAP, palette: FOX, radius: 3.4, frameSeconds: 0.12 });
defineBulletArt('foxLeapL', { frames: FOX_LEAP.map(mirror), palette: FOX, radius: 3.4, frameSeconds: 0.12 });

// ---------------------------------------------------------------------------
// Set pieces (draft, 9 Dec 2026)

// A RING OF SOUND off the bell: a bronze band spreading from (x, y), with a gap round `gapAt` that is always
// `gapArc` pixels wide however big the ring has grown (so the way through is the same size all across the box).
class SoundRing {
  constructor({ x, y, gapAt, speed = 50, r0 = 6, gapArc = 20, thick = 2 }) {
    Object.assign(this, { x, y, gapAt, speed, r0, gapArc, thick });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
  }

  update(dt) { this.age += dt; }

  rad() { return this.r0 + this.age * this.speed; }

  half() { return Math.min(1.2, this.gapArc / 2 / Math.max(4, this.rad())); }

  isGone() { return this.rad() > 150; }

  edgeDistance(px, py) {
    const r = this.rad();
    const h = this.half();
    const off = wrap(Math.atan2(py - this.y, px - this.x) - this.gapAt);
    if (Math.abs(off) < h) {
      let best = Infinity;
      for (const s of [-1, 1]) {
        const a = this.gapAt + s * h;
        best = Math.min(best, Math.hypot(px - (this.x + Math.cos(a) * r), py - (this.y + Math.sin(a) * r)) - this.thick);
      }
      return best;
    }
    return Math.abs(Math.hypot(px - this.x, py - this.y) - r) - this.thick;
  }

  draw(ctx) {
    const r = this.rad();
    const h = this.half();
    const from = this.gapAt + h;
    const to = this.gapAt - h + TAU;
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, from, to);
    ctx.strokeStyle = '#14201c';
    ctx.lineWidth = this.thick * 2 + 2;
    ctx.stroke();
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = this.thick * 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(this.x, this.y, r - 1, from, to);
    ctx.strokeStyle = '#ecd078';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Frost shivering on it, and bright ends either side of the gap so the way through reads at a glance.
    ctx.fillStyle = '#e8f4f8';
    const step = 7 / r;
    for (let a = from + ((this.age * 2) % 1) * step; a < to; a += step) ctx.fillRect(Math.round(this.x + Math.cos(a) * r), Math.round(this.y + Math.sin(a) * r), 1, 1);
    ctx.fillStyle = '#ffffff';
    for (const a of [from, to]) ctx.fillRect(Math.round(this.x + Math.cos(a) * r) - 1, Math.round(this.y + Math.sin(a) * r) - 1, 2, 2);
    ctx.restore();
  }
}

// THE CLAPPER: an iron tongue from a pivot above the box to a heavy ball. It swings by its own clock (so it moves
// the same however the frame falls): drawn back over `raise` seconds (blinking, harmless), then a half-swing of
// each of `halves` seconds in turn, to `amp` radians either side. It hurts along the rod and at the ball (the
// ball's picture is a harmless Shot the attack keeps on the end). Also draws the bell's lip along the top.
class ClapperRod {
  constructor({ box, px, py, len, amp, raise, halves, from, ball = 4.2 }) {
    Object.assign(this, { box, px, py, len, amp, raise, halves, from, ball });
    this.life = raise + halves.reduce((s, h) => s + h, 0) + 0.2;
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
    this.place();
  }

  // Which half-swing it's in at `t` (-1 drawing back, halves.length when done) and its angle.
  at(t) {
    if (t < this.raise) return { k: -1, a: this.from * this.amp * ease(t / this.raise) };
    let s = this.raise;
    for (let k = 0; k < this.halves.length; k++) {
      if (t < s + this.halves[k]) {
        const sign = k % 2 ? -this.from : this.from;
        return { k, a: sign * this.amp * Math.cos((Math.PI * (t - s)) / this.halves[k]) };
      }
      s += this.halves[k];
    }
    return { k: this.halves.length, a: 0 };
  }

  get on() { const k = this.at(this.age).k; return k >= 0 && k < this.halves.length; }

  place() {
    const { a } = this.at(this.age);
    this.bx = this.px + Math.sin(a) * this.len;
    this.by = this.py + Math.cos(a) * this.len;
  }

  update(dt) { this.age += dt; this.place(); }

  isGone() { return this.age >= this.life; }

  edgeDistance(x, y) {
    if (!this.on) return Infinity;
    const dx = this.bx - this.px;
    const dy = this.by - this.py;
    const len2 = dx * dx + dy * dy || 1;
    const u = clampN(((x - this.px) * dx + (y - this.py) * dy) / len2, 0, 1);
    const rod = Math.hypot(x - (this.px + dx * u), y - (this.py + dy * u)) - 1.5;
    return Math.min(rod, Math.hypot(x - this.bx, y - this.by) - this.ball);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    // The bell's lip: a green-bronze band along the top of the box.
    ctx.fillStyle = '#2f5c4a';
    ctx.fillRect(b.x, b.y, b.w, 3);
    ctx.fillStyle = '#98d6b0';
    ctx.fillRect(b.x, b.y + 1, b.w, 1);
    if (!this.on) ctx.globalAlpha = blinkAlpha(this.age);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.px, this.py);
    ctx.lineTo(this.bx, this.by);
    ctx.strokeStyle = '#14201c';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#6e5424';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

// THE ROW OF ICICLES hanging off the bell's lip (harmless while they hang; the attack drops them as Shots). Each
// lane has `grow` (0 to 1) and `shake` (seconds left shaking). Draws the lip too.
class IcicleRow {
  constructor({ box, lanes, life }) {
    Object.assign(this, { box, life });
    this.lanes = lanes.map((x) => ({ x, grow: 0, shake: 0 }));
    this.age = 0;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) {
    this.age += dt;
    for (const l of this.lanes) l.shake = Math.max(0, l.shake - dt);
  }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.fillStyle = '#2f5c4a';
    ctx.fillRect(b.x, b.y, b.w, 3);
    ctx.fillStyle = '#98d6b0';
    ctx.fillRect(b.x, b.y + 1, b.w, 1);
    const WIDE = [5, 5, 3, 3, 3, 1, 1];
    for (const l of this.lanes) {
      const n = Math.round(WIDE.length * l.grow);
      const shaking = l.shake > 0;
      if (n <= 0 && !shaking) continue;
      const jig = shaking ? (Math.floor(this.age * 28) % 2 ? 1 : -1) : 0;
      const x0 = Math.round(l.x) + jig;
      for (let j = 0; j < n; j++) {
        const w = WIDE[j];
        const y = b.y + 3 + j;
        ctx.fillStyle = '#1f3d55';
        ctx.fillRect(x0 - Math.floor(w / 2) - 1, y, w + 2, 1);
        ctx.fillStyle = shaking && Math.floor(this.age * 10) % 2 ? '#ffffff' : '#cfe9ff';
        ctx.fillRect(x0 - Math.floor(w / 2), y, w, 1);
        if (w > 1) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y, 1, 1); }
      }
      if (shaking) {
        // A glint under the tip, blinking: this one is about to fall.
        ctx.globalAlpha = blinkAlpha(this.age);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x0 - 1, b.y + 12, 3, 1);
        ctx.fillRect(x0, b.y + 11, 1, 3);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }
}

// THE MONK'S STAFF driven down through the box: first a dotted line and its ringed head peeking in at the top,
// blinking; then it comes down and stands (it hurts along its length), then lifts away.
class MonkStaff {
  constructor({ box, x, warn = 0.75, stand = 1.0 }) {
    Object.assign(this, { box, x, warn, stand });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.stand + 0.3; }

  // How far down the box it reaches now (0 to 1).
  reach() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < 0.07) return t / 0.07;
    if (t < this.stand) return 1;
    return Math.max(0, 1 - (t - this.stand) / 0.25);
  }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0 || t >= this.stand) return Infinity;
    const bottom = this.box.y + this.box.h * this.reach();
    const dx = Math.max(Math.abs(px - this.x) - 2, 0);
    const dy = Math.max(py - bottom, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    const x = Math.round(this.x);
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blinkAlpha(this.age);
      ctx.fillStyle = '#e9cf8a';
      for (let y = b.y + 2; y < b.y + b.h; y += 4) ctx.fillRect(x, y, 1, 2);
      // Its head, peeking in at the top.
      ctx.fillStyle = '#c9a24a';
      ctx.fillRect(x - 3, b.y, 7, 1);
      ctx.fillRect(x - 3, b.y + 1, 1, 2);
      ctx.fillRect(x + 3, b.y + 1, 1, 2);
      ctx.restore();
      return;
    }
    const r = this.reach();
    if (r <= 0) { ctx.restore(); return; }
    const bottom = Math.round(b.y + b.h * r);
    const top = bottom - b.h - 10;
    // The shaft: dark outline, wood, a light edge.
    ctx.fillStyle = '#17181a';
    ctx.fillRect(x - 2, top, 5, bottom - top);
    ctx.fillStyle = '#8a6a30';
    ctx.fillRect(x - 1, top, 3, bottom - top);
    ctx.fillStyle = '#c8a45c';
    ctx.fillRect(x - 1, top, 1, bottom - top);
    // Its head: a loop of gold with rings on it, near the top of the box once it's down.
    const hy = top + 10;
    ctx.fillStyle = '#17181a';
    ctx.fillRect(x - 5, hy - 1, 11, 9);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(x - 4, hy, 9, 1);
    ctx.fillRect(x - 4, hy, 1, 7);
    ctx.fillRect(x + 4, hy, 1, 7);
    ctx.fillStyle = '#ecd078';
    ctx.fillRect(x - 3, hy + 2, 2, 2);
    ctx.fillRect(x + 2, hy + 2, 2, 2);
    // Where it bit into the floor: a crack.
    if (r >= 1) {
      ctx.fillStyle = '#5a6066';
      ctx.fillRect(x - 5, b.y + b.h - 1, 11, 1);
    }
    ctx.restore();
  }
}

// A CORD (harmless): a line from one thing to another, drawn behind them. `points()` gives the run of points;
// `gapAfter` leaves the stretch after that index out (a string of beads with a gap in it).
class Cord {
  constructor({ points, life, color = '#c8402f', under = '#3a1a14', width = 1 }) {
    Object.assign(this, { points, life, color, under, width });
    this.age = 0;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const runs = this.points();
    if (!runs.length) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (const [w, c] of [[this.width + 2, this.under], [this.width, this.color]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      for (const run of runs) {
        if (run.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(run[0].x, run[0].y);
        for (const p of run.slice(1)) ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

// A DOTTED AIM LINE (harmless): where a wisp is about to dart.
class AimLine {
  constructor({ x, y, angle, length = 90, life = 0.45 }) {
    Object.assign(this, { x, y, angle, length, life });
    this.age = 0;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = blinkAlpha(this.age);
    ctx.fillStyle = '#bfe8ff';
    const c = Math.cos(this.angle);
    const s = Math.sin(this.angle);
    for (let d = 5; d < this.length; d += 4) ctx.fillRect(Math.round(this.x + c * d), Math.round(this.y + s * d), 1, 1);
    ctx.restore();
  }
}

export const TEMPLE_MONSTER_ATTACKS = {
  // ---- THE CHIMELING ----

  // THE PEAL. The bell (a little bronze bell blinks at the right edge of the box where it'll come from) rings a
  // phrase on the beat: a ring of sound per beat, rolling across the box, each with a gap. Within a phrase the gaps
  // step along like a tune (up, down, up in thirds), so the gaps of the coming rings line up into a staircase you
  // can see and slide along. Three phrases, from the middle, the top and the bottom of the right side.
  chimeToll(box, density, { Shot, rand }) {
    const h = heat(density);
    const SPEED = h >= 0.95 ? 48 : 44;
    // How far the gap moves a note, in pixels where you are (so the tune is the same stride near the bell or far).
    const STRIDE = h >= 0.95 ? 13 : 10;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const ox = box.x + box.w + 24;
    const order = Math.random() < 0.5 ? [cy, box.y - 12, box.y + box.h + 12] : [cy, box.y + box.h + 12, box.y - 12];
    const TUNES = h >= 0.95 ? [[0, 1, 2, 3], [0, -1, -2, -1], [0, 2, 1, 3, 2]] : [[0, 1, 2, 3], [0, -1, -2, -1], [0, 1, 2, 1]];
    const STARTS = [0.75, 3.0, 5.25];
    let t = 0;
    let marked = 0;
    const phrases = [];
    return {
      duration: 9.0,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        // The bell shows itself at the edge of the box, blinking, before each phrase.
        if (marked < STARTS.length && t >= STARTS[marked] - 0.7) {
          const oy = order[marked];
          bullets.push(new Shot({ x: box.x + box.w - 5, y: clampN(oy, box.y + 6, box.y + box.h - 6), art: 'chimeBellMark', harmless: true, warn: 0.7, life: 0.01 }));
          sfx('toll');
          marked++;
        }
        for (let k = 0; k < STARTS.length; k++) {
          const tune = TUNES[k];
          const p = (phrases[k] ??= { n: 0, base: null, step: 0.15 });
          while (p.n < tune.length && t >= STARTS[k] + p.n * TBEAT) {
            const oy = order[k];
            const toC = Math.atan2(cy - oy, cx - ox);
            if (p.base === null) {
              // The span of the box (kept 10 in from its edges) as seen from the bell, and the first gap as near
              // you as the whole tune allows.
              const rel = (x, y) => wrap(Math.atan2(y - oy, x - ox) - toC);
              const corners = [[box.x + 10, box.y + 10], [box.x + box.w - 10, box.y + 10], [box.x + 10, box.y + box.h - 10], [box.x + box.w - 10, box.y + box.h - 10]].map(([x, y]) => rel(x, y));
              const lo = Math.min(...corners);
              const hi = Math.max(...corners);
              p.step = STRIDE / Math.max(30, Math.hypot(soul.x - ox, soul.y - oy));
              const tLo = Math.min(...tune) * p.step;
              const tHi = Math.max(...tune) * p.step;
              const want = rel(soul.x, soul.y) + (Math.random() < 0.5 ? -1 : 1) * 0.08;
              const a = lo - tLo;
              const b = hi - tHi;
              p.base = a <= b ? clampN(want, a, b) : (a + b) / 2;
            }
            bullets.push(new SoundRing({ x: ox, y: oy, gapAt: toC + p.base + tune[p.n] * p.step, speed: SPEED, gapArc: 24 }));
            sfx(p.n === 0 ? 'bell' : 'ping');
            p.n++;
          }
        }
      },
    };
  },

  // THE CLAPPER. Its iron tongue (a rod and a heavy bronze ball) is drawn back, blinking, then swings across the
  // box like a metronome, a swing every two beats (the last few quicker). It sweeps all but a low strip along the
  // floor: be on the side it isn't, and when it comes your way, duck under it into the strip as it passes over.
  // Every time it strikes a wall, frost notes shake down off that side onto the floor, so you come up out of the
  // strip again (on the side it has just left).
  chimeClappers(box, density, { Shot, rand }) {
    const h = heat(density);
    const cx = box.x + box.w / 2;
    const py = box.y - 8;
    const LEN = 70;
    const AMP = 1.35;
    const RAISE = 0.9;
    const halves = (h >= 0.95 ? [2, 2, 2, 2, 2, 2, 1.5, 1.5] : [2, 2, 2, 2, 2, 2, 2]).map((b) => b * TBEAT);
    const NOTES = h >= 0.95 ? 3 : 2;
    const notes = [];
    const from = Math.random() < 0.5 ? -1 : 1;
    let rod = null;
    let ball = null;
    let struck = 0;
    return {
      duration: RAISE + halves.reduce((s, b) => s + b, 0) + 1.2,
      update: (dt, bullets) => {
        if (!rod) {
          rod = new ClapperRod({ box, px: cx, py, len: LEN, amp: AMP, raise: RAISE, halves, from });
          // The ball's picture (the rod does the hurting, ball and all).
          ball = new Shot({ x: rod.bx, y: rod.by, art: 'chimeClapper', harmless: true, life: rod.life });
          bullets.push(rod, ball);
          sfx('creak');
        }
        ball.x = rod.bx;
        ball.y = rod.by;
        // Each time it reaches a wall: a clang, and frost notes shaken down off that side.
        const k = rod.at(rod.age).k;
        while (struck < Math.min(k, halves.length)) {
          struck++;
          const side = struck % 2 ? -from : from;
          const wx = side > 0 ? box.x + box.w - 4 : box.x + 4;
          for (let i = 0; i < NOTES; i++) {
            const note = new Shot({ x: wx - side * rand(0, 6), y: box.y + 6 + i * 5, vx: -side * (4 + (i / Math.max(1, NOTES - 1)) * 44 + rand(-3, 3)), vy: rand(4, 20), gravity: 110, art: 'chimeNote', life: 2.6 });
            note.bounced = false;
            notes.push(note);
            bullets.push(note);
          }
          sfx('bell');
        }
        // A note that reaches the floor bounces once, a little hop along it.
        for (let i = notes.length - 1; i >= 0; i--) {
          const nt = notes[i];
          if (nt.y < box.y + box.h - 3 || nt.vy <= 0) continue;
          if (nt.bounced) { notes.splice(i, 1); continue; }
          nt.bounced = true;
          nt.y = box.y + box.h - 3;
          nt.vy = -nt.vy * 0.45;
        }
      },
    };
  },

  // ICICLE SCALE. A row of eight icicles hangs off the bell's lip along the top of the box. On the beat the ones
  // that shake (they jiggle, and a glint blinks under them) drop and shatter on the floor into splinters that skid
  // a little way. First the odd ones, then the even ones, back and forth (step across on the beat); then a run
  // along the row, one a half-beat, with one left hanging (stand under that one); then a chord: all but two. They
  // grow back between.
  chimeFrost(box, density, { Shot, rand }) {
    const h = heat(density);
    const LANES = 8;
    const lw = box.w / LANES;
    const xs = Array.from({ length: LANES }, (_, i) => box.x + lw * (i + 0.5));
    const T0 = 0.5;
    const SHAKE = 0.85 * TBEAT;
    const odd = [1, 3, 5, 7];
    const even = [0, 2, 4, 6];
    const events = [
      { b: 2, lanes: even },
      { b: 4, lanes: odd },
      { b: 6, lanes: even },
      { b: 7, lanes: odd },
      { b: 9, run: true },
      { b: 14.5, chord: true },
    ];
    const END = T0 + 14.5 * TBEAT + 1.3;
    let t = 0;
    let row = null;
    let next = 0;
    const drops = [];
    const falling = [];
    const laneOf = (x) => clampN(Math.floor((x - box.x) / lw), 0, LANES - 1);
    return {
      duration: END,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        if (!row) {
          row = new IcicleRow({ box, lanes: xs, life: END });
          bullets.push(row);
          sfx('shimmer');
        }
        // They grow (at the start, and back after falling).
        for (const l of row.lanes) if (!l.down) l.grow = Math.min(1, l.grow + real / (TBEAT * 1.2));
        // Turn the next event into single drops when it's near enough to start shaking.
        while (next < events.length && t >= T0 + events[next].b * TBEAT - SHAKE - (events[next].chord ? 0.3 : 0)) {
          const e = events[next++];
          const at = T0 + e.b * TBEAT;
          if (e.run) {
            // The one left hanging: two or three lanes from where you are.
            const here = laneOf(soul.x);
            const keep = clampN(here + (Math.random() < 0.5 ? -1 : 1) * (2 + Math.floor(rand(0, 2))), 1, LANES - 2);
            const leftToRight = Math.random() < 0.5;
            for (let i = 0; i < LANES; i++) {
              const lane = leftToRight ? i : LANES - 1 - i;
              if (lane !== keep) drops.push({ lane, at: at + i * TBEAT * 0.5, shook: false });
            }
          } else if (e.chord) {
            const here = laneOf(soul.x);
            const width = 2;
            let k = clampN(here + (here < LANES / 2 ? 2 : -3), 0, LANES - width);
            const keep = new Set(Array.from({ length: width }, (_, i) => k + i));
            for (let i = 0; i < LANES; i++) if (!keep.has(i)) drops.push({ lane: i, at, shook: false, long: true });
          } else {
            for (const lane of e.lanes) drops.push({ lane, at, shook: false });
          }
        }
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          const l = row.lanes[d.lane];
          const shakeFor = SHAKE + (d.long ? 0.3 : 0);
          if (!d.shook && t >= d.at - shakeFor) {
            // It comes loose: the icicle itself blinks where it hangs (with a glint under it) until it drops.
            d.shook = true;
            l.shake = d.at - t;
            l.grow = 0;
            l.down = true;
            const ice = new Shot({ x: l.x, y: box.y + 6, vy: 30, gravity: 380, art: 'chimeIcicle', warn: d.at - t, life: 2 });
            falling.push({ ice, lane: l });
            bullets.push(ice);
          }
          if (t < d.at) continue;
          drops.splice(i, 1);
          sfx('clink');
        }
        for (let i = falling.length - 1; i >= 0; i--) {
          const f = falling[i];
          // It's grown back a moment after it's let go.
          if (f.ice.age > f.ice.warn + 0.25) f.lane.down = false;
          if (f.ice.age < f.ice.warn || f.ice.y < box.y + box.h - 5) continue;
          falling.splice(i, 1);
          f.lane.down = false;
          f.ice.life = f.ice.age;
          for (const s of [-1, 1]) bullets.push(new Shot({ x: f.ice.x + s * 2, y: box.y + box.h - 3, vx: s * 50, art: 'chimeShard', life: 0.55 }));
        }
      },
    };
  },

  // ---- THE MOSS MONK ----

  // OVERGROWN. It lobs clods of moss from its sleeves in volleys of three, four and five; where each will come down
  // a dashed ring of moss blinks first. Each clod takes root as a mound that stays for the rest of the turn (and
  // puffs a few spores up as it lands), so the box slowly fills and the last, biggest volley is dodged among them.
  mossToss(box, density, { Shot, rand }) {
    const h = heat(density);
    const VOLLEYS = h >= 0.95 ? [3, 4, 5] : [3, 3, 4];
    const EVERY = 2.0;
    const AIR = 1.0;
    const G = 160;
    const END = 0.5 + (VOLLEYS.length - 1) * EVERY + 0.15 * VOLLEYS[VOLLEYS.length - 1] + AIR + 1.6;
    let t = 0;
    let n = 0;
    const throws = [];
    const lands = [];
    const spots = [];
    const inset = (x, y) => ({ x: clampN(x, box.x + 6, box.x + box.w - 6), y: clampN(y, box.y + 8, box.y + box.h - 6) });
    return {
      duration: END,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        if (n < VOLLEYS.length && t >= 0.5 + n * EVERY) {
          const count = VOLLEYS[n];
          for (let i = 0; i < count; i++) {
            // The first right at you, the rest round about you, never on top of a mound already there.
            let p = inset(soul.x, soul.y);
            for (let tries = 0; tries < 12; tries++) {
              if (i > 0 || tries > 0) {
                const a = rand(0, TAU);
                const d = rand(14, 28);
                p = inset(soul.x + Math.cos(a) * d, soul.y + Math.sin(a) * d);
              }
              if (spots.every((s) => Math.hypot(s.x - p.x, s.y - p.y) > 11)) break;
            }
            spots.push(p);
            const at = t + i * 0.15;
            throws.push({ at, ...p });
            bullets.push(new Shot({ x: p.x, y: p.y, art: 'mossShadow', harmless: true, warn: i * 0.15 + AIR, life: 0.01 }));
          }
          sfx('rustle');
          n++;
        }
        for (let i = throws.length - 1; i >= 0; i--) {
          const th = throws[i];
          if (t < th.at) continue;
          throws.splice(i, 1);
          const sx = box.x + box.w + 10;
          const sy = box.y - 6;
          bullets.push(new Shot({ x: sx, y: sy, vx: (th.x - sx) / AIR, vy: (th.y - sy - 0.5 * G * AIR * AIR) / AIR, gravity: G, art: 'mossClump', life: AIR }));
          lands.push({ at: th.at + AIR, x: th.x, y: th.y });
        }
        for (let i = lands.length - 1; i >= 0; i--) {
          const l = lands[i];
          if (t < l.at) continue;
          lands.splice(i, 1);
          bullets.push(new Shot({ x: l.x, y: l.y, art: 'mossMound', life: Math.max(0.5, END - t - 0.3) }));
          for (const s of [-1, 1]) bullets.push(new Shot({ x: l.x + s * 3, y: l.y - 2, vx: s * rand(14, 26), vy: -rand(28, 40), gravity: 60, art: 'mossSpore', life: 1.0 }));
          sfx('thud');
        }
      },
    };
  },

  // THE STAFF. It drives its ringed staff down through the box beside you (a dotted line and the staff's head
  // blink first), and the staff stands there a moment, a wall. As it bites the floor, its rings jump off and hop
  // away along the floor both ways, bouncing. Slow and heavy, three beats apart; the last drive is two staffs, one
  // either side of you, and their rings hop in over your head.
  monkStaff(box, density, { Shot, rand }) {
    const h = heat(density);
    const DRIVES = h >= 0.95 ? 5 : 4;
    const EVERY = 3 * TBEAT;
    const WARN = 0.75;
    const RINGS = h >= 0.95 ? 4 : 3;
    const floor = box.y + box.h - 3;
    let t = 0;
    let n = 0;
    const strikes = [];
    const rings = [];
    return {
      duration: 0.4 + (DRIVES - 1) * EVERY + WARN + 2.0,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        if (n < DRIVES && t >= 0.4 + n * EVERY) {
          const last = n === DRIVES - 1 && h >= 0.95;
          const xs = last
            ? [-1, 1].map((s) => clampN(soul.x + s * 17, box.x + 6, box.x + box.w - 6))
            : [clampN(soul.x + (n % 2 ? -1 : 1) * rand(11, 17), box.x + 6, box.x + box.w - 6)];
          for (const x of xs) {
            bullets.push(new MonkStaff({ box, x, warn: WARN, stand: last ? 1.3 : 0.9 }));
            strikes.push({ at: t + WARN, x });
          }
          n++;
        }
        for (let i = strikes.length - 1; i >= 0; i--) {
          const s = strikes[i];
          if (t < s.at) continue;
          strikes.splice(i, 1);
          for (const side of [-1, 1]) {
            for (let k = 0; k < RINGS; k++) {
              const r = new Shot({ x: s.x + side * 4, y: floor - 2, vx: side * (20 + k * 13), vy: -(134 - k * 16), gravity: 260, art: 'monkRing', life: 2.6 });
              r.bounces = 0;
              rings.push(r);
              bullets.push(r);
            }
          }
          sfx('thud');
          sfx('clink');
        }
        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i];
          if (r.y < floor - 2 || r.vy <= 0) continue;
          r.y = floor - 2;
          r.bounces++;
          if (r.bounces > 2) { rings.splice(i, 1); r.life = r.age; continue; }
          r.vy = -r.vy * 0.55;
        }
      },
    };
  },

  // COUNTING BEADS. Its string of prayer beads goes round you, a red cord through them and a gap in it, and on
  // every beat it clicks one bead tighter and one bead round, the monk counting its prayers. Get out through the
  // gap before it shuts. A second string, centred on wherever you went, comes round the other way.
  monkBeads(box, density, { Shot }) {
    const h = heat(density);
    const N = 30;
    const GAPN = h >= 0.95 ? 4 : 5;
    const R0 = 52;
    const STEPR = 6;
    const BEATS = Math.ceil((R0 - 4) / STEPR);
    const WARN = 0.6;
    const STARTS = [0.4, 0.4 + WARN + 5 * TBEAT];
    const dA = TAU / N;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const END = STARTS[1] + WARN + BEATS * TBEAT + 0.4;
    let t = 0;
    let lastClick = -1;
    const strings = [];
    return {
      duration: END,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        STARTS.forEach((s, k) => {
          if (strings[k] || t < s) return;
          const c = k === 0 ? { x: cx, y: cy } : { x: clampN(soul.x, box.x + 18, box.x + box.w - 18), y: clampN(soul.y, box.y + 18, box.y + box.h - 18) };
          const dir = k === 0 ? 1 : -1;
          // The gap starts where you can see it coming in: the first toward the middle-ish of a random side, the
          // second toward the middle of the box, set back so it turns to face it half way through.
          const face = k === 0 ? Math.random() * TAU : Math.atan2(cy - c.y, cx - c.x) || Math.random() * TAU;
          const a0 = face - dir * (BEATS / 2) * dA - ((GAPN - 1) / 2) * dA;
          const beads = [];
          for (let i = GAPN; i < N; i++) {
            const b = new Shot({ x: c.x + Math.cos(a0 + i * dA) * R0, y: c.y + Math.sin(a0 + i * dA) * R0, art: 'monkBead', warn: WARN, life: BEATS * TBEAT });
            beads.push({ b, i });
          }
          const str = { c, dir, a0, beads, start: s + WARN, r: R0, turn: a0 };
          // The cord first, so the beads sit on it.
          bullets.push(new Cord({ life: WARN + BEATS * TBEAT, points: () => (str.r > 4 ? [beads.map(({ b }) => b)] : []) }));
          for (const { b } of beads) bullets.push(b);
          strings[k] = str;
        });
        for (const s of strings) {
          if (!s) continue;
          const u = Math.max(0, (t - s.start) / TBEAT);
          const k = Math.floor(u);
          const click = 0.5 * u + 0.5 * (k + ease(Math.min(1, (u - k) / 0.3)));
          s.r = Math.max(0, R0 - STEPR * click);
          s.turn = s.a0 + s.dir * dA * click;
          for (const { b, i } of s.beads) {
            const a = s.turn + i * dA;
            const nx = s.c.x + Math.cos(a) * s.r;
            const ny = s.c.y + Math.sin(a) * s.r;
            if (b.age >= b.warn && real > 0) { b.vx = (nx - b.x) / real; b.vy = (ny - b.y) / real; }
            b.x = nx;
            b.y = ny;
            if (s.r < 4) b.life = Math.min(b.life, b.age - b.warn);
          }
        }
        const beat = Math.floor((t - STARTS[0] - WARN) / TBEAT);
        if (t > STARTS[0] + WARN && beat !== lastClick) { lastClick = beat; sfx('clink'); }
      },
    };
  },

  // ---- THE LANTERN FOX ----

  // FOXFIRE CLOCK. Wisps of foxfire settle in a ring round the middle of the box (blinking in), then dart at you
  // one after another going round the ring like a clock hand, half a beat apart; each shows a dotted line to where
  // you are first, so it's a step aside each time. The second ring goes the other way round; the last darts in
  // pairs from opposite sides.
  foxFoxfire(box, density, { Shot, rand }) {
    const h = heat(density);
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const RAD = 32;
    const AIM = 0.4;
    const rounds = h >= 0.95
      ? [{ at: 0.4, n: 6, dir: 1, every: 0.5 }, { at: 3.1, n: 8, dir: -1, every: 0.5 }, { at: 6.0, n: 6, dir: 1, every: 2, pairs: true }]
      : [{ at: 0.4, n: 5, dir: 1, every: 0.6 }, { at: 3.1, n: 6, dir: -1, every: 0.6 }, { at: 6.0, n: 4, dir: 1, every: 2, pairs: true }];
    let t = 0;
    const live = [];
    let made = 0;
    return {
      duration: 8.8,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        if (made < rounds.length && t >= rounds[made].at) {
          const r = rounds[made++];
          const a0 = rand(0, TAU);
          for (let i = 0; i < r.n; i++) {
            const a = a0 + r.dir * (i / r.n) * TAU;
            const x = cx + Math.cos(a) * RAD;
            const y = cy + Math.sin(a) * RAD;
            const w = new Shot({ x, y, art: 'foxWisp', warn: 0.6, life: 6, angle: Math.atan2(soul.y - y, soul.x - x) });
            bullets.push(w);
            // When it goes: in order round the ring (or opposite pairs together, a beat apart).
            const slot = r.pairs ? i % (r.n / 2) : i;
            live.push({ w, aimAt: r.at + 0.8 + slot * r.every * TBEAT, aimed: false, goAt: 0 });
          }
          sfx('flare');
        }
        for (let i = live.length - 1; i >= 0; i--) {
          const L = live[i];
          if (!L.aimed && t >= L.aimAt) {
            L.aimed = true;
            L.angle = Math.atan2(soul.y - L.w.y, soul.x - L.w.x);
            L.goAt = t + AIM;
            L.w.angle = L.angle;
            bullets.push(new AimLine({ x: L.w.x, y: L.w.y, angle: L.angle, life: AIM }));
          }
          if (L.aimed && t >= L.goAt) {
            live.splice(i, 1);
            L.w.vx = Math.cos(L.angle) * 140;
            L.w.vy = Math.sin(L.angle) * 140;
            L.w.life = L.w.age - L.w.warn + 1.6;
            sfx('whoosh');
          }
        }
      },
    };
  },

  // POUNCE. The fox itself comes into the box and pounces: a paw print lights (blinking) where you are standing, and
  // a moment later it leaps there in an arc and lands; the print burns a while and throws off a few sparks. Each
  // pounce comes a little quicker. Last, it splits into five foxes of foxfire, pouncing on five prints at once, a
  // cross round you: the corners between them are the way out.
  foxPaws(box, density, { Shot, rand }) {
    const h = heat(density);
    const POUNCES = h >= 0.95 ? 6 : 5;
    const MARK = 0.68;
    const FLY = 0.36;
    const marks = Array.from({ length: POUNCES }, (_, i) => 0.5 + i * (1.05 - i * 0.03));
    const SPLIT = h >= 0.95;
    const splitAt = marks[POUNCES - 1] + 1.1;
    const END = (SPLIT ? splitAt : marks[POUNCES - 1]) + MARK + 1.6;
    const inset = (x, y) => ({ x: clampN(x, box.x + 7, box.x + box.w - 7), y: clampN(y, box.y + 7, box.y + box.h - 7) });
    let t = 0;
    let m = 0;
    let fox = null;
    let artR = null;
    let artL = null;
    const leaps = [];
    let split = false;
    return {
      duration: END,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        if (!fox) {
          fox = new Shot({ x: box.x + box.w + 10, y: box.y + box.h - 12, art: 'foxLeapL', life: END });
          fox.breakable = false;
          artL = fox.art;
          artR = new ShotClass({ x: 0, y: 0, art: 'foxLeapR' }).art;
          bullets.push(fox);
        }
        if (m < POUNCES && t >= marks[m]) {
          const to = inset(soul.x, soul.y);
          bullets.push(new Shot({ x: to.x, y: to.y, art: 'foxPaw', harmless: true, warn: MARK, life: 0.01 }));
          leaps.push({ f: fox, to, start: marks[m] + MARK - FLY, done: false, from: null });
          m++;
        }
        if (SPLIT && !split && t >= splitAt) {
          split = true;
          const c = inset(soul.x, soul.y);
          const spots = [[0, 0], [-19, 0], [19, 0], [0, -19], [0, 19]].map(([dx, dy]) => inset(c.x + dx, c.y + dy));
          sfx('flare');
          for (const [i, p] of spots.entries()) {
            bullets.push(new Shot({ x: p.x, y: p.y, art: 'foxPaw', harmless: true, warn: MARK, life: 0.01 }));
            const f = i === 0 ? fox : new Shot({ x: fox.x, y: fox.y, art: 'foxLeapL', warn: 0.3, life: MARK + 1.2 });
            if (i > 0) { f.breakable = false; bullets.push(f); }
            leaps.push({ f, to: p, start: t + MARK - FLY, done: false, from: null, split: true });
          }
        }
        for (const L of leaps) {
          if (L.done || t < L.start) continue;
          if (!L.from) {
            L.from = { x: L.f.x, y: L.f.y };
            L.f.art = L.to.x >= L.f.x ? artR : artL;
            sfx('pounce');
          }
          const u = Math.min(1, (t - L.start) / FLY);
          L.f.x = L.from.x + (L.to.x - L.from.x) * u;
          L.f.y = L.from.y + (L.to.y - L.from.y) * u - Math.sin(u * Math.PI) * 16;
          if (u >= 1) {
            L.done = true;
            bullets.push(new Shot({ x: L.to.x, y: L.to.y, art: 'foxPaw', life: 1.1 }));
            // A few sparks off a single pounce (not off the five at once: the corners between them are the way out).
            if (!L.split) {
              for (let k = 0; k < 4; k++) {
                const a = (k / 4) * TAU + Math.PI / 4;
                bullets.push(new Shot({ x: L.to.x, y: L.to.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, art: 'foxSpark', life: 0.55 }));
              }
            }
            // After the last of it the fox (and any foxfire copies) goes out like a snuffed flame.
            const last = L.split || (!SPLIT && L.f === fox && m >= POUNCES && leaps.every((o) => o.done));
            if (L.f !== fox || last) L.f.life = Math.min(L.f.life, L.f.age - L.f.warn + 0.15);
          }
        }
      },
    };
  },

  // LANTERN SPIRAL. The lantern comes off its tail on a cord and the fox whirls it round the middle of the box,
  // letting the cord out: the lantern spirals outward leaving a trail of cold fire behind it (slip across the
  // trail where it has burnt out). Then one wide lap out through the corners, throwing sparks off outward on the
  // beat (step in toward the middle, through a gap in the trail), then it reels all the way back in to the knot
  // (step out again), and the cord snaps: a ring of sparks bursts from the knot with one gap.
  foxSwing(box, density, { Shot, rand }) {
    const h = heat(density);
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const W = h >= 0.95 ? 3.5 : 2.9;
    const APPEAR = 0.7;
    const OUT = 2.6;
    const HOLD = 1.8;
    const IN = 2.2;
    const SNAP = APPEAR + OUT + HOLD + IN;
    const RMIN = 3;
    const RMAX = 34;
    const RWIDE = 52;
    let t = 0;
    let lantern = null;
    let theta = Math.random() * TAU;
    let lastTrail = 0;
    let lastBeat = -1;
    let snapped = false;
    const radius = (tt) => {
      const u = tt - APPEAR;
      if (u < 0) return RMIN;
      if (u < OUT) return RMIN + (RMAX - RMIN) * ease(u / OUT);
      // Held out, it flings one lap wide, out through the corners of the box, and back.
      if (u < OUT + HOLD) return RMAX + (RWIDE - RMAX) * Math.sin((Math.PI * (u - OUT)) / HOLD);
      if (u < OUT + HOLD + IN) return RMAX - (RMAX - RMIN) * ease((u - OUT - HOLD) / IN);
      return RMIN;
    };
    return {
      duration: SNAP + 2.2,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        if (!lantern) {
          bullets.push(new Shot({ x: cx, y: cy, art: 'foxKnot', harmless: true, life: SNAP }));
          lantern = new Shot({ x: cx + RMIN, y: cy, art: 'foxLantern', warn: APPEAR, life: SNAP - APPEAR + 1.5 });
          lantern.breakable = false;
          bullets.push(new Cord({ life: SNAP, color: '#c9a24a', under: '#3a2a26', points: () => [[{ x: cx, y: cy }, { x: lantern.x, y: lantern.y }]] }));
          bullets.push(lantern);
          sfx('flare');
        }
        if (snapped) return;
        if (t >= SNAP) {
          // The cord snaps: the lantern flies off the way it was going, and a ring of sparks bursts from the knot.
          snapped = true;
          const sp = W * radius(t);
          lantern.vx = -Math.sin(theta) * sp;
          lantern.vy = Math.cos(theta) * sp;
          ring(Shot, bullets, { x: cx, y: cy, n: 16, speed: 40, art: 'foxSpark', gapAt: Math.atan2(soul.y - cy, soul.x - cx) + rand(-0.6, 0.6), gap: 4, life: 2.2, warn: 0.3 });
          sfx('whoosh');
          return;
        }
        if (t < APPEAR) return;
        theta += W * real;
        const r = radius(t);
        lantern.x = cx + Math.cos(theta) * r;
        lantern.y = cy + Math.sin(theta) * r;
        if (t - lastTrail >= 0.06) {
          lastTrail = t;
          bullets.push(new Shot({ x: lantern.x, y: lantern.y, art: 'foxTrail', life: 0.8 }));
        }
        // On the beat while it's held out: two sparks flung outward off it.
        const beat = Math.floor((t - APPEAR) / TBEAT);
        if (beat !== lastBeat) {
          lastBeat = beat;
          const holding = t - APPEAR >= OUT - 0.3 && t - APPEAR < OUT + HOLD + 0.3;
          if (holding) {
            for (const s of h >= 0.95 ? [-0.45, 0, 0.45] : [-0.35, 0.35]) {
              const a = theta + s;
              bullets.push(new Shot({ x: lantern.x, y: lantern.y, vx: Math.cos(a) * 44, vy: Math.sin(a) * 44, art: 'foxSpark', life: 1.4 }));
            }
            sfx('clink');
          }
        }
      },
    };
  },
};
