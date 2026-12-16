import { inUiSpace } from '../engine/screen.js';
import { sfx } from '../audio/music.js';
import { defineBulletArt, Shot } from '../battle/projectiles.js';
import { Soul } from '../battle/soul.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { memberFrames, inParty } from '../characters/party.js';
import { hasGear } from '../data/gear.js';
import { drawText } from '../ui/text.js';
import { MiniGame, gameRecord, rand, clamp, drawBig, VES } from './moatGameKit.js';

// (draft, 12 Dec 2026) FISHING IN THE DODGE BOX (the Moat: the peg in mt_3, and the bollard on the sea wall, mt_7).
// Hake keeps the book. Z at the peg, pay the bait (10 G), and the float sits on the water. When it dips (ping), Z.
// The battle box opens over the water: no enemy, no menu. Your soul is the hook, the fish is the pattern, and a LINE
// meter stands in for HP: three touches and the line goes slack (fish off, bait gone, nothing else lost). Last out
// the fish's time and it's landed.
//   MASTERY: a GOLD FLECK darts through every fish's pattern once. Touch it and the fish is a PRIZE CATCH (double
//   weight, a star in the book). Landing it without a touch adds half again.
//   THE BOOK: any 3 fish, the Peg-Bell Charm. All six common fish (the boot counts): 180 G and free bait for good. A
//   prize-catch Moon Bream (it only bites the Silver Sprat): the Moon-Scale Cape. Hake buys what you land (8 to 30 G)
//   but no more than 10 a visit.
//   THE WHISKERED THING (once, only cast castle-side from the sea wall): two whiskers sweep the box, then the line goes
//   slack by itself and the float comes up bitten in half. It has no name.
// Every fish is drawn as itself: the bullets are sprats, mackerel, a flatfish, an eel's coils, spines, a boot, scales.

export const BAIT_PRICE = 10;
export const BUY_CAP = 10;
const BOX = { x: 120, y: 66, w: 80, h: 80 };
const LINE = 3;
const IFRAMES = 1.0;

// `odds` is how often it bites on paste; `gold` what Hake pays; `lb` its weight range.
export const FISH = {
  sprat: { name: 'Sprat', seconds: 5, odds: 30, gold: 8, lb: [0.1, 0.3] },
  mackerel: { name: 'Mackerel', seconds: 6, odds: 22, gold: 14, lb: [0.8, 1.6] },
  dab: { name: 'Flat Dab', seconds: 6, odds: 18, gold: 16, lb: [0.6, 1.4] },
  eel: { name: 'Harbour Eel', seconds: 7, odds: 13, gold: 22, lb: [1.5, 3.2] },
  puffer: { name: 'Pufferling', seconds: 7, odds: 8, gold: 26, lb: [0.4, 0.9] },
  boot: { name: 'Old Boot', seconds: 4, odds: 9, gold: 5, lb: [1.1, 1.1] },
  bream: { name: 'Moon Bream', seconds: 8, odds: 0, gold: 30, lb: [2.4, 4.1], rare: true },
  whiskered: { name: '???', seconds: 3, odds: 0, gold: 0, lb: [0, 0] },
};
export const COMMON = ['sprat', 'mackerel', 'dab', 'eel', 'puffer', 'boot'];
const PRIZE_THREE = 'peg_bell_charm';
const PRIZE_BREAM = 'moon_scale_cape';
const ALL_SIX_GOLD = 180;

// How many Hake has bought this visit (a visit: one time in the room).
const soldThisVisit = new WeakMap();

// --- Bullet art: the fish themselves ----------------------------------------------------------------------------------
const P = { k: '#141a22', s: '#c8d6e0', S: '#eef6fa', b: '#3a6ea8', B: '#6aa0d0', g: '#3f7a5a', G: '#7ab890', y: '#f2c94c', Y: '#ffe9a0', d: '#a08058', D: '#6a5238', w: '#ffffff', r: '#c8402f', o: '#e88a3a', p: '#d8c8a0', n: '#5a3a2a', N: '#8a5a3a', l: '#e8dcc0', m: '#b8c0d8', M: '#e6ecff', e: '#4a5a3a', E: '#7a8a52' };
defineBulletArt('mgSprat', { palette: P, radius: 2, rotate: true, frames: [
  ['..s....', 'sSSSSbk', '..s....'],
  ['.s.....', 'sSSSSbk', '.s.....'],
] });
defineBulletArt('mgMackerel', { palette: P, radius: 2.5, rotate: true, frames: [
  ['b.........', 'bbGbGbGbSk', 'sSSSSSSSSs', 'b.........'],
  ['.b........', 'bbGbGbGbSk', 'sSSSSSSSSs', '.b........'],
] });
defineBulletArt('mgDab', { palette: P, radius: 3.5, frames: [
  ['..ddd...', '.dDdDdk.', 'ddddddDd', '.dDdDdd.', '..ddd...'],
] });
defineBulletArt('mgDabUp', { palette: P, radius: 3.5, spin: 5, frames: [
  ['..ppp...', '.pdpdpk.', 'pppppppp', '.pdpdpp.', '..ppp...'],
] });
defineBulletArt('mgSand', { palette: P, radius: 1.2, rim: false, frames: [['.p.', 'ppp', '.p.'], ['p.p', '.p.', 'p.p']] });
defineBulletArt('mgEel', { palette: P, radius: 2.5, frames: [['.eee.', 'eEEEe', 'eEEEe', '.eee.']] });
defineBulletArt('mgEelHead', { palette: P, radius: 3, rotate: true, frames: [['.eeee..', 'eEEEEkE', 'eEEEEEe', '.eeee..']] });
defineBulletArt('mgSpine', { palette: P, radius: 1.3, rotate: true, frames: [['yyyyY']] });
defineBulletArt('mgPufferSmall', { palette: P, radius: 3, frames: [['.y.y.', 'yYYYy', 'YYkYY', 'yYYYy', '.y.y.']] });
defineBulletArt('mgBoot', { palette: P, radius: 3.5, frames: [
  ['.nnn....', '.nNn....', '.nNn....', '.nNn.l..', '.nNnnn..', 'nNNNNNn.', 'nnnnnnnn'],
] });
defineBulletArt('mgLace', { palette: P, radius: 1, rim: false, frames: [['l', 'l', 'l'], ['.l', 'l.', 'l']] });
defineBulletArt('mgScale', { palette: P, radius: 1.8, rotate: true, frames: [['.MM', 'M..', 'M..', '.MM']] });
defineBulletArt('mgBream', { palette: P, radius: 4, rotate: true, frames: [
  ['...mmm.....', '.mmMMMmm..m', 'mMMMMMMkmmm', '.mmMMMmm..m', '...mmm.....'],
] });

// A long whisker: a curved line swung from a pivot outside the box. Its tip end hurts; the root stays out of reach.
class Whisker {
  constructor({ px, py, from, to, sweep, length, delay }) {
    Object.assign(this, { px, py, from, to, sweep, length, delay, age: 0 });
  }
  get angle() { return this.from + (this.to - this.from) * clamp((this.age - this.delay) / this.sweep, 0, 1); }
  points() {
    const out = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const a = this.angle + Math.sin(u * 3) * 0.12;
      out.push({ x: this.px + Math.cos(a) * this.length * u, y: this.py + Math.sin(a) * this.length * u });
    }
    return out;
  }
  update(dt) { this.age += dt; }
  isGone() { return this.age > this.delay + this.sweep + 0.4; }
  edgeDistance(x, y) {
    if (this.age < this.delay) return Infinity;
    return Math.min(...this.points().map((p) => Math.hypot(p.x - x, p.y - y))) - 1.5;
  }
  draw(ctx) {
    ctx.globalAlpha = this.age < this.delay ? 0.25 : 1;
    for (const [i, p] of this.points().entries()) {
      ctx.fillStyle = i % 5 === 0 ? '#5a5248' : '#ddd6c4';
      const s = i < 12 ? 3 : i < 20 ? 2 : 1;
      ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
    }
    ctx.globalAlpha = 1;
  }
}

// The puffer: a spot that swells to fill a third of the box, then lets its spines go in a ring.
class Puffer {
  constructor({ x, y, max, at, add }) {
    Object.assign(this, { x, y, max, at, add, age: 0, fired: false });
  }
  get r() {
    const t = this.age;
    if (t < 0.6) return 3;
    if (t < 1.5) return 3 + (this.max - 3) * ((t - 0.6) / 0.9);
    if (t < 2.2) return this.max;
    return Math.max(3, this.max - (t - 2.2) * 30);
  }
  update(dt) {
    this.age += dt;
    if (!this.fired && this.age >= 2.0) {
      this.fired = true;
      sfx('burst');
      const n = 14;
      const gap = Math.floor(rand(0, n));
      for (let i = 0; i < n; i++) {
        if (i === gap || i === (gap + 1) % n) continue;
        const a = (i / n) * Math.PI * 2;
        this.add(new Shot({ x: this.x + Math.cos(a) * this.max, y: this.y + Math.sin(a) * this.max, vx: Math.cos(a) * 42, vy: Math.sin(a) * 42, art: 'mgSpine' }));
      }
    }
  }
  isGone() { return this.age > 2.9; }
  edgeDistance(x, y) { return this.age < 0.6 ? Infinity : Math.hypot(x - this.x, y - this.y) - this.r; }
  draw(ctx) {
    const r = this.r;
    ctx.globalAlpha = this.age < 0.6 ? 0.5 : 1;
    // A pixel disc, rows at a time, a darker belly band and two eyes.
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)));
      ctx.fillStyle = '#141a22';
      ctx.fillRect(Math.round(this.x - half - 1), Math.round(this.y + dy), half * 2 + 3, 1);
      ctx.fillStyle = dy > r * 0.3 ? '#f2e6b8' : '#f2c94c';
      ctx.fillRect(Math.round(this.x - half), Math.round(this.y + dy), half * 2 + 1, 1);
    }
    ctx.fillStyle = '#c89a2a';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      ctx.fillRect(Math.round(this.x + Math.cos(a) * (r + 1)), Math.round(this.y + Math.sin(a) * (r + 1)), 1, 1);
    }
    ctx.fillStyle = '#141a22';
    ctx.fillRect(Math.round(this.x + r * 0.35), Math.round(this.y - r * 0.3), 1, 1);
    ctx.fillRect(Math.round(this.x + r * 0.6), Math.round(this.y - r * 0.3), 1, 1);
    ctx.globalAlpha = 1;
  }
}

// A Shot that follows a path, as a function of its age (the eel's segments, the bream circling).
class PathShot extends Shot {
  constructor(opts, path) { super(opts); this.path = path; }
  update(dt) {
    this.age += dt;
    const p = this.path(this.age);
    const q = this.path(this.age + 0.02);
    this.x = p.x;
    this.y = p.y;
    this.angle = Math.atan2(q.y - p.y, q.x - p.x);
  }
  isGone() { return this.age > this.life; }
}

// --- The patterns --------------------------------------------------------------------------------------------------
// Each: (box, add, soul) => update(t, dt). `add` puts a bullet in the box.
const PATTERNS = {
  // A shoal in loose rows, left to right, with small gaps that drift.
  sprat(box, add) {
    let next = 0.2;
    let n = 0;
    return (t) => {
      while (t >= next && next < 4.2) {
        const gap = Math.round(3.5 + Math.sin(n * 0.9) * 3);
        for (let row = 0; row < 9; row++) {
          if (row === gap || row === gap + 1) continue;
          if ((row + n) % 4 === 0) continue;
          add(new Shot({ x: box.x - 6 - (row % 2) * 4, y: box.y + 5 + row * 9, vx: 34, vy: Math.sin(n + row) * 4, art: 'mgSprat' }));
        }
        if (n % 2 === 0) sfx('bubbles');
        n++;
        next += 0.6;
      }
    };
  },
  // Fast diagonal stripes in the rhythm of its markings: stripe, stripe, rest.
  mackerel(box, add) {
    let next = 0.25;
    let n = 0;
    return (t) => {
      while (t >= next && next < 5.2) {
        const dir = n % 2 ? -1 : 1;
        const gap = Math.floor(rand(1, 5));
        for (let i = 0; i < 7; i++) {
          if (i === gap || i === gap + 1) continue;
          const x0 = dir > 0 ? box.x - 10 - i * 7 : box.x + box.w + 10 + i * 7;
          add(new Shot({ x: x0, y: box.y - 6 + i * 12, vx: dir * 62, vy: 26, art: 'mgMackerel' }));
        }
        sfx('whoosh');
        n++;
        next += n % 3 === 0 ? 1.0 : 0.55;
      }
    };
  },
  // It lies on the box floor (you see it settle), then flips up in a slow arc, sand puffing off it.
  dab(box, add, soul) {
    let next = 0.2;
    return (t) => {
      while (t >= next && next < 4.9) {
        const x = clamp(soul.x + rand(-14, 14), box.x + 6, box.x + box.w - 6);
        const side = x < box.x + box.w / 2 ? 1 : -1;
        add(new Shot({ x, y: box.y + box.h - 3, art: 'mgDab', life: 0.55, warn: 0.15 }));
        add(new Shot({ x, y: box.y + box.h - 3, vx: side * 22, vy: -88, gravity: 82, art: 'mgDabUp', warn: 0.7, life: 3 }));
        for (let i = 0; i < 3; i++) add(new Shot({ x: x + (i - 1) * 4, y: box.y + box.h - 2, vx: (i - 1) * 16, vy: -30, gravity: 60, art: 'mgSand', warn: 0.7, life: 1.2 }));
        next += 0.95;
      }
    };
  },
  // One long body threading the box; the gap follows its coils.
  eel(box, add) {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const path = (s) => ({ x: cx + Math.sin(s * 0.95) * 44, y: cy + Math.sin(s * 1.9 + 0.6) * 30 });
    for (let i = 0; i < 20; i++) {
      const lag = i * 0.075;
      add(new PathShot({ x: 0, y: 0, art: i === 0 ? 'mgEelHead' : 'mgEel', warn: 0.5, life: 6.6 }, (age) => path(Math.max(0, age - 0.5) - lag - 0.9)));
    }
    let hiss = 1;
    return (t) => { if (t > hiss) { sfx('rustle'); hiss += 2.2; } };
  },
  // It swells to fill a third of the box, spines out in a ring, and deflates. Three times, somewhere new each time.
  puffer(box, add, soul) {
    let next = 0.2;
    return (t) => {
      while (t >= next && next < 6) {
        const x = soul.x < box.x + box.w / 2 ? box.x + box.w * rand(0.55, 0.75) : box.x + box.w * rand(0.25, 0.45);
        const y = box.y + box.h * rand(0.3, 0.7);
        add(new Puffer({ x, y, max: 15, add }));
        next += 2.1;
      }
    };
  },
  // Boots fall straight down, laces trailing.
  boot(box, add) {
    let next = 0.15;
    let n = 0;
    return (t) => {
      while (t >= next && next < 3.4) {
        const x = box.x + 8 + ((n * 37) % 64);
        add(new Shot({ x, y: box.y - 8, vy: 64, art: 'mgBoot', warn: 0.3 }));
        add(new Shot({ x: x + 2, y: box.y - 16, vy: 64, art: 'mgLace', warn: 0.3 }));
        n++;
        next += 0.42;
      }
    };
  },
  // A calm circling fish. Its scales shed as slow crescents drifting out; then all of them turn inward together.
  bream(box, add) {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const at = (s) => ({ x: cx + Math.cos(s * 1.1) * 30, y: cy + Math.sin(s * 1.1) * 30 });
    add(new PathShot({ x: 0, y: 0, art: 'mgBream', warn: 0.5, life: 7.8 }, (age) => at(age)));
    const scales = [];
    let next = 0.8;
    const turns = [3.6, 6.8];
    let turned = 0;
    return (t) => {
      while (t >= next && next < 7) {
        const p = at(next);
        const a = Math.atan2(p.y - cy, p.x - cx);
        const s = new Shot({ x: p.x, y: p.y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, art: 'mgScale', life: 5 });
        scales.push(s);
        add(s);
        next += 0.22;
      }
      if (turned < turns.length && t >= turns[turned]) {
        turned++;
        sfx('shimmer');
        for (const s of scales.splice(0)) {
          const a = Math.atan2(cy - s.y, cx - s.x);
          s.vx = Math.cos(a) * 34;
          s.vy = Math.sin(a) * 34;
        }
      }
    };
  },
  // Two enormous whiskers sweep the box, once each.
  whiskered(box, add) {
    add(new Whisker({ px: box.x - 50, py: box.y - 30, from: -0.2, to: 1.25, sweep: 1.1, length: 150, delay: 0.3 }));
    add(new Whisker({ px: box.x + box.w + 50, py: box.y + box.h + 20, from: Math.PI + 0.35, to: Math.PI - 1.1, sweep: 1.0, length: 150, delay: 1.6 }));
    let rumble = 0;
    return (t) => { if (t > rumble) { sfx('thud'); rumble += 1.3; } };
  },
};

// The gold fleck: it darts through once, on a wavy line, about 40% of the way into the fish's time.
class Fleck {
  constructor(box, seconds) {
    this.box = box;
    this.from = Math.random() < 0.5 ? -1 : 1;
    this.at = seconds * 0.38;
    this.len = 2.4;
    this.y0 = box.y + box.h * rand(0.25, 0.75);
    this.taken = false;
  }
  pos(t) {
    const u = (t - this.at) / this.len;
    if (u < 0 || u > 1) return null;
    const x = this.from < 0 ? this.box.x - 4 + u * (this.box.w + 8) : this.box.x + this.box.w + 4 - u * (this.box.w + 8);
    return { x, y: this.y0 + Math.sin(u * 9) * 14 };
  }
}

export class FishingGame extends MiniGame {
  // `castle`: the sea wall bollard (mt_7), where the cast can go castle-side.
  constructor(onExit, { bot = null, castle = false, overworld = null, quick = false, god = false } = {}) {
    super(onExit, { bot });
    this.castle = castle;
    this.quick = quick;
    this.god = god;
    this.visitKey = overworld ?? this;
    this.rec = gameRecord('fishing', () => ({ caught: {}, prize: {}, best: {}, total: 0, sold: 0, whiskered: false }));
    // (polish C, 13 Dec 2026) A record saved before one of these existed: fill it in, so the book and a landing
    // never read a missing list.
    this.rec.caught ??= {};
    this.rec.prize ??= {};
    this.rec.best ??= {};
    this.rec.total ??= 0;
    this.rec.sold ??= 0;
    this.mode = 'menu';
    this.box = BOX;
    this.bullets = [];
    this.soul = new Soul();
    this.float = { dip: 0 };
    this.stats = { casts: 0, landed: 0, lost: 0, prize: 0 };
    this.chat(this.rec.total ? (castle ? 'fish_wall_again' : 'fish_again') : castle ? 'fish_wall_hello' : 'fish_hello', () => this.menu());
  }

  menu() {
    this.mode = 'menu';
    const bait = this.rec.freeBait ? 'CAST (bait free)' : `CAST (bait ${BAIT_PRICE} G)`;
    const opts = this.castle ? [bait, 'CAST CASTLE-SIDE', 'HAKE\'S BOOK', 'LEAVE'] : [bait, 'HAKE\'S BOOK', 'LEAVE'];
    this.choose(opts, (i) => {
      const pick = opts[i];
      if (pick === 'LEAVE') this.say('fish_bye', null, () => this.leave());
      else if (pick === 'HAKE\'S BOOK') this.readBook();
      else this.cast(pick === 'CAST CASTLE-SIDE');
    });
  }

  readBook() {
    const lines = COMMON.map((id) => {
      const n = this.rec.caught[id] ?? 0;
      return n ? `${FISH[id].name}: ${n}${this.rec.prize[id] ? ' (star)' : ''}, best ${(this.rec.best[id] ?? 0).toFixed(1)} lb` : `${FISH[id].name}: none yet`;
    });
    if (this.rec.caught.bream) lines.push(`Moon Bream: ${this.rec.caught.bream}${this.rec.prize.bream ? ' (star)' : ''}`);
    this.note([`HAKE'S BOOK. ${lines.slice(0, 3).join('. ')}.`, `${lines.slice(3).join('. ')}.`], () => this.menu());
  }

  cast(castleSide) {
    if (!this.rec.freeBait && !this.pay(BAIT_PRICE)) { this.say('fish_skint', null, () => this.menu()); return; }
    this.stats.casts++;
    sfx('whoosh');
    this.castleSide = castleSide;
    this.mode = 'wait';
    this.wait = this.quick ? 0.6 : rand(1.6, 4.2);
    this.modeTime = 0;
  }

  pickFish() {
    if (this.castleSide && !this.rec.whiskered) return 'whiskered';
    if (hasGear('silver_sprat') && Math.random() < 0.3) return 'bream';
    const pool = COMMON.map((id) => [id, FISH[id].odds]);
    let roll = rand(0, pool.reduce((s, [, w]) => s + w, 0));
    for (const [id, w] of pool) { roll -= w; if (roll <= 0) return id; }
    return 'sprat';
  }

  startReel(id) {
    this.fish = id;
    this.mode = 'reel';
    this.modeTime = 0;
    this.line = LINE;
    this.hits = 0;
    this.bullets = [];
    this.soul.reset(this.box.x + this.box.w / 2, this.box.y + this.box.h / 2, 'normal');
    this.fleck = id === 'whiskered' ? null : new Fleck(this.box, FISH[id].seconds);
    this.pattern = PATTERNS[id](this.box, (b) => this.bullets.push(b), this.soul);
    sfx('soul');
  }

  play(dt, input) {
    this.modeTime += dt;
    if (this.mode === 'wait') {
      this.float.dip = Math.sin(this.time * 3) * 0.3;
      if (this.modeTime >= this.wait) { this.mode = 'bite'; this.modeTime = 0; sfx('ping'); }
      else if (input.wasPressed('confirm')) this.say('fish_too_soon', null, () => this.menu());
      return;
    }
    if (this.mode === 'bite') {
      this.float.dip = 1;
      if (input.wasPressed('confirm')) { sfx('hook'); this.startReel(this.forceFish ?? this.pickFish()); }
      else if (this.modeTime > 1.3) { this.stats.lost++; this.say('fish_missed', null, () => this.menu()); }
      return;
    }
    if (this.mode === 'reel') return this.updateReel(dt, input);
    if (this.mode === 'slack' && this.modeTime > 0.9) this.afterSlack();
  }

  updateReel(dt, input) {
    const fish = FISH[this.fish];
    const t = this.modeTime;
    this.soul.update(dt, input, this.box);
    this.pattern(t, dt);
    for (const b of this.bullets) b.update(dt, this.box);
    this.bullets = this.bullets.filter((b) => !b.isGone(this.box));
    // The fleck.
    const fp = this.fleck?.pos(t);
    if (fp && !this.fleck.taken && Math.hypot(fp.x - this.soul.x, fp.y - this.soul.y) < 5) {
      this.fleck.taken = true;
      sfx('shimmer');
    }
    // Touches.
    if (this.soul.iframes <= 0 && this.bullets.some((b) => b.edgeDistance(this.soul.x, this.soul.y) < 2)) {
      this.hits++;
      if (!this.god) this.line--;
      this.soul.iframes = IFRAMES;
      this.soul.hurtGlow = 0.3;
      sfx('ropeSlip');
      if (this.line <= 0) { this.slack('snapped'); return; }
    }
    if (t >= fish.seconds) {
      if (this.fish === 'whiskered') this.slack('whiskered');
      else this.landed();
    }
  }

  slack(why) {
    this.mode = 'slack';
    this.modeTime = 0;
    this.slackWhy = why;
    this.bullets = [];
    sfx(why === 'whiskered' ? 'plunge' : 'splash');
  }

  afterSlack() {
    this.mode = 'gone';
    if (this.slackWhy === 'whiskered') {
      this.rec.whiskered = true;
      this.say('fish_whiskered', null, () => this.say('fish_whiskered_hake', null, () => this.menu()));
      return;
    }
    this.stats.lost++;
    this.say(`fish_lost_${this.fish}`, null, () => this.say('fish_lost', null, () => this.menu()));
  }

  landed() {
    const id = this.fish;
    const fish = FISH[id];
    const prize = Boolean(this.fleck?.taken);
    let lb = rand(...fish.lb);
    if (prize) lb *= 2;
    if (!this.hits) lb *= 1.5;
    lb = Math.round(lb * 10) / 10;
    this.stats.landed++;
    if (prize) this.stats.prize++;
    const rec = this.rec;
    rec.caught[id] = (rec.caught[id] ?? 0) + 1;
    rec.total++;
    rec.best[id] = Math.max(rec.best[id] ?? 0, lb);
    if (prize) rec.prize[id] = true;
    this.mode = 'landedShow';
    this.shown = { id, lb, prize, clean: !this.hits };
    sfx('splashes');
    const after = [];
    // Hake buys it, up to his cap.
    const sold = soldThisVisit.get(this.visitKey) ?? 0;
    const price = fish.gold * (prize ? 2 : 1);
    after.push(() => {
      if (sold < BUY_CAP) {
        soldThisVisit.set(this.visitKey, sold + 1);
        rec.sold++;
        this.earn(price);
        this.say(`fish_sold_${id}`, null, null);
        this.note(`Hake pays ${price} G for it.`);
      } else this.say('fish_cap');
    });
    // The book's prizes.
    after.push(() => {
      if (rec.total >= 3 && !this.owns(PRIZE_THREE) && !rec.gotThree) {
        rec.gotThree = true;
        this.say('fish_three');
        this.note(this.prize(PRIZE_THREE));
      }
      if (!rec.allSix && COMMON.every((f) => rec.caught[f])) {
        rec.allSix = true;
        rec.freeBait = true;
        this.say('fish_all_six');
        this.earn(ALL_SIX_GOLD);
        this.note(`Hake pays ${ALL_SIX_GOLD} G. Bait is free from now on.`);
      }
      if (id === 'bream' && prize && !this.owns(PRIZE_BREAM)) {
        this.say('fish_bream_prize');
        this.note(this.prize(PRIZE_BREAM));
      }
      this.queue.push({ then: () => this.menu() });
      if (!this.talking) this.nextLine();
    });
    const words = `${prize ? 'A PRIZE CATCH! ' : ''}${fish.name}, ${lb.toFixed(1)} lb${!this.hits ? ', not a touch on the line' : ''}.`;
    this.note(words, () => { for (const step of after) step(); });
    if (inParty(VES) && prize) this.say('fish_prize_ves', VES);
  }

  // --- Drawing ---------------------------------------------------------------------------------------------------
  paint(ctx) {
    // Sky, the far wall (or the castle, castle-side), the water.
    const sky = ctx.createLinearGradient(0, 0, 0, 130);
    sky.addColorStop(0, '#9fd0ec');
    sky.addColorStop(1, '#e6f2f0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 130);
    ctx.fillStyle = '#e8e4d8';
    ctx.fillRect(0, 78, 640, 52);
    ctx.fillStyle = '#c9c2b0';
    for (let x = 0; x < 640; x += 32) ctx.fillRect(x, 78, 2, 52);
    if (this.castleSide || this.castle) {
      ctx.fillStyle = '#d8d2c2';
      ctx.fillRect(420, 22, 60, 60);
      ctx.fillRect(500, 36, 40, 46);
      for (let x = 420; x < 480; x += 12) ctx.fillRect(x, 16, 7, 8);
    }
    const sea = ctx.createLinearGradient(0, 130, 0, 480);
    sea.addColorStop(0, '#3f8a86');
    sea.addColorStop(1, '#1d4a5a');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 130, 640, 350);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let i = 0; i < 40; i++) {
      const y = 140 + ((i * 53) % 330);
      const x = ((i * 97 + this.time * (10 + (i % 3) * 6)) % 700) - 30;
      ctx.fillRect(Math.round(x), y, 14 + (i % 4) * 6, 2);
    }
    // The quay edge with you (and Ves) on it, bottom left.
    ctx.fillStyle = '#8a8478';
    ctx.fillRect(0, 410, 200, 70);
    ctx.fillStyle = '#6a645a';
    ctx.fillRect(0, 410, 200, 6);
    drawBig(ctx, HERO_ANIMATIONS.right?.[0], 120, 416, 3);
    if (inParty(VES)) drawBig(ctx, memberFrames(VES)?.rightIdle, 60, 416, 3);
    // The line and the float.
    if (this.mode === 'wait' || this.mode === 'bite') {
      const fx = 330;
      const fy = 300 + this.float.dip * 6;
      ctx.strokeStyle = 'rgba(240,240,240,0.8)';
      ctx.beginPath(); ctx.moveTo(140, 360); ctx.quadraticCurveTo(240, 250, fx, fy - 6); ctx.stroke();
      ctx.fillStyle = '#c8402f';
      ctx.fillRect(fx - 4, fy - 8, 8, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx - 4, fy - 2, 8, 4);
      if (this.mode === 'bite') {
        drawText(ctx, '!', fx, fy - 54, { size: 40, align: 'center', color: '#ffe14d', outline: '#08070d' });
      }
    }
    if (this.mode === 'reel' || this.mode === 'slack') this.drawRules(ctx, [
      'ARROWS steer the hook. Keep it off the fish till its time runs out.',
      'Touch the GOLD FLECK for a prize catch. Three touches and the line goes.',
    ]);
    else if (this.mode === 'wait' || this.mode === 'bite') this.drawRules(ctx, ['Wait for the float to dip. Then Z, quick.']);
    if (this.mode === 'reel') this.drawLineMeter(ctx);
    if (this.mode === 'landedShow' && this.shown) {
      this.drawBanner(ctx, this.shown.prize ? 'PRIZE CATCH!' : 'LANDED!', `${FISH[this.shown.id].name}  ${this.shown.lb.toFixed(1)} lb`);
    }
    this.drawGold(ctx);
  }

  drawLineMeter(ctx) {
    const fish = FISH[this.fish];
    drawText(ctx, 'LINE', 236, 312, { size: 22, color: '#ffffff', outline: '#08070d' });
    for (let i = 0; i < LINE; i++) {
      ctx.fillStyle = '#08070d';
      ctx.fillRect(290 + i * 26, 314, 22, 18);
      ctx.fillStyle = i < this.line ? '#e8dcc0' : '#5a3a3a';
      ctx.fillRect(292 + i * 26, 316, 18, 14);
    }
    const left = Math.max(0, fish.seconds - this.modeTime);
    drawText(ctx, fish.rare ? `${left.toFixed(1)}  (something heavy)` : left.toFixed(1), 400, 312, { size: 22, color: '#ffe14d', outline: '#08070d' });
  }

  draw(ctx) {
    inUiSpace(ctx, () => this.paint(ctx));
    if (this.mode === 'reel' || this.mode === 'slack') {
      // The box, in world pixels, over the water.
      const b = this.box;
      ctx.fillStyle = 'rgba(6, 18, 28, 0.86)';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x - 2, b.y - 2, b.w + 4, 2);
      ctx.fillRect(b.x - 2, b.y + b.h, b.w + 4, 2);
      ctx.fillRect(b.x - 2, b.y, 2, b.h);
      ctx.fillRect(b.x + b.w, b.y, 2, b.h);
      ctx.save();
      ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
      for (const bullet of this.bullets) bullet.draw(ctx);
      const fp = this.fleck?.pos(this.modeTime);
      if (fp && !this.fleck.taken) {
        ctx.fillStyle = '#ffe14d';
        ctx.fillRect(Math.round(fp.x) - 1, Math.round(fp.y) - 1, 3, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(fp.x), Math.round(fp.y) - 3 + (Math.floor(this.time * 10) % 2) * 6, 1, 1);
      }
      ctx.restore();
      if (this.mode === 'reel') {
        inUiSpace(ctx, () => this.soul.draw(ctx));
        if (this.fleck?.taken) inUiSpace(ctx, () => drawText(ctx, 'STAR!', 410, 140, { size: 24, color: '#ffe14d', outline: '#08070d' }));
      }
    }
    if (this.choice && !this.talking) inUiSpace(ctx, () => this.drawChoice(ctx));
    this.textbox.draw(ctx);
  }
}

// The test page's bots. 'dodge' runs from the nearest fish and goes for the fleck; 'lose' swims into them.
export function fishingBot(style, casts = 3, { castle = false } = {}) {
  return (game, keys) => {
    if (game.choice) {
      const want = game.stats.casts >= casts ? 'LEAVE' : castle && !game.rec.whiskered ? 'CAST CASTLE-SIDE' : game.choice.options[0];
      game.choice.cursor = Math.max(0, game.choice.options.indexOf(want));
      keys.pressed.add('confirm');
      return;
    }
    if (game.mode === 'bite') { keys.pressed.add('confirm'); return; }
    if (game.mode !== 'reel') return;
    const { soul, box } = game;
    let fx = 0;
    let fy = 0;
    for (const b of game.bullets) {
      const d = b.edgeDistance(soul.x, soul.y);
      if (!Number.isFinite(d) || d > 18) continue;
      const bx = b.x ?? soul.x;
      const by = b.y ?? soul.y;
      const w = 1 / Math.max(1, d);
      fx += (soul.x - bx) * w;
      fy += (soul.y - by) * w;
    }
    if (style === 'lose') { fx = -fx; fy = -fy; if (!fx && !fy) { const near = game.bullets.find((b) => b.x !== undefined); if (near) { fx = near.x - soul.x; fy = near.y - soul.y; } } }
    // Pull back toward the middle a little, and go for the fleck when it's near.
    fx += (box.x + box.w / 2 - soul.x) * 0.02;
    fy += (box.y + box.h / 2 - soul.y) * 0.02;
    const fp = game.fleck?.pos(game.modeTime);
    if (style !== 'lose' && fp && !game.fleck.taken && Math.hypot(fp.x - soul.x, fp.y - soul.y) < 22) { fx += (fp.x - soul.x) * 0.2; fy += (fp.y - soul.y) * 0.2; }
    if (fx < -0.05) keys.down.add('left');
    if (fx > 0.05) keys.down.add('right');
    if (fy < -0.05) keys.down.add('up');
    if (fy > 0.05) keys.down.add('down');
  };
}
