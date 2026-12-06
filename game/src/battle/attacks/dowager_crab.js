import { defineBulletArt, Shot } from '../projectiles.js';
import { art } from '../../data/art/ch5Kit.js';
import { Ring } from './underShapes.js';
import { PathShot, Deco, Zone, Tether, shove } from './coastKit.js';
import { music, sfx } from '../../audio/music.js';

// The Dowager Crab's attacks. A very old, very polite hermit crab who lives in
// a bathtub with a ship's bell on it, and who has been trespassed upon. Every
// attack is her manners, turned on you:
//   - Wipe your feet: be on the doormat when she inspects your feet.
//   - Her pearls: the string snaps, the pearls scatter and stop, and then
//     come back exactly the way they rolled when she pulls the string.
//   - The minuet: four of her claws dance round you in three time, stepping
//     on the ONE, curtseying into the middle every fourth bar.
//   - The duck: her rubber duck sails in straight lines and bounces off the
//     sides like a billiard ball (21 November 2026 (draft), for the monocle).
//   - How very forward: her claws snip shut across the way you are going.
//   - The tap (riled): it drips in threes, drip, drip, DROP, stepping along
//     one place a drip (21 November 2026 (draft), for the bath water).
//   - THE LAST BATH (her finale, once, when she's nearly beaten): she loses
//     her composure. The tub tips (ride the floating doormat), she pulls
//     the plug (you're AFLOAT on a rubber duck, paddling against the drain)
//     and flails it on its chain, then pours the whole bath out
//     (22 November 2026 (draft); her stage is src/battle/crabStage.js).
// She stands to the right of the box.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`.
// `update` is given dt times `density`; a bullet's own clock is real time.
// Anything that flies by a set rule (arcs, stopping barnacles) has its speed
// set when it is let go, because the difficulty's speed scales a bullet on
// the frame it is made. Hazards that move themselves (Snip, Tide) have their
// own update so a bot or a player can read them.

const P = {
  k: '#1b1a22', w: '#ffffff', c: '#d4f2fa', C: '#74c0de', p: '#f2b4e0', y: '#ffd84a', Y: '#fff0a0',
  o: '#e8742e', O: '#a8431f', q: '#f6a868', s: '#d8c070', S: '#8a7a38', g: '#e0b84a', G: '#8a6a22',
  W: '#f4f6f4', b: '#9ab0c8', B: '#5a7090', e: '#2a2230',
};


// A soap bubble: a thin ring with a pink and blue sheen and a bright dot.
const bubble = (shift) => art(15, 15, (p) => {
  p.ellipse(7, 7, 6.2, 6.2, 'C');
  p.ellipse(7, 7, 5, 5, 'c');
  p.ellipse(7, 7, 3.6, 3.6, shift ? 'p' : 'w', ['c']);
  p.ellipse(7, 7, 2.4, 2.4, 'c');
  p.rect(3, 3, 2, 2, 'w');
  p.set(shift ? 10 : 9, shift ? 10 : 11, 'p');
});
defineBulletArt('crabBubble', { frames: [bubble(0), bubble(1)], palette: P, radius: 5.8, frameSeconds: 0.35 });

// A droplet from a popped bubble.
defineBulletArt('crabDrop', {
  frames: [art(5, 6, (p) => { p.set(2, 0, 'C'); p.rect(1, 1, 3, 4, 'C'); p.set(0, 3, 'C'); p.set(4, 3, 'C'); p.set(2, 2, 'w'); p.set(2, 4, 'c'); })],
  palette: P,
  radius: 1.9,
});

// The bell's mark: where a toll starts (harmless).
defineBulletArt('crabBell', {
  frames: [
    art(11, 12, (p) => { p.poly([[5, 1], [1, 9], [9, 9]], 'g'); p.ellipse(5, 3, 3, 3, 'g'); p.rect(1, 8, 9, 2, 'G'); p.rect(3, 2, 1, 6, 'Y'); p.set(5, 11, 'G'); p.set(5, 0, 'G'); }),
    art(11, 12, (p) => { p.poly([[6, 1], [2, 9], [10, 9]], 'g'); p.ellipse(6, 3, 3, 3, 'g'); p.rect(2, 8, 9, 2, 'G'); p.rect(4, 2, 1, 6, 'Y'); p.set(6, 11, 'G'); p.set(6, 0, 'G'); }),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.15,
});

// A rubber duck, beak to the left (it is lobbed in from the right).
defineBulletArt('crabDuck', {
  frames: [art(13, 11, (p) => {
    p.ellipse(7, 7, 5, 3.4, 'y');
    p.poly([[10, 6], [12, 3], [12, 8]], 'y');
    p.ellipse(4, 3.6, 2.6, 2.6, 'y');
    p.rect(0, 4, 2, 1, 'o');
    p.set(4, 3, 'e');
    p.ellipse(7, 8, 3, 1.4, 'Y');
    p.line(6, 5, 9, 6, 'q');
    p.set(2, 2, 'Y');
  })],
  palette: P,
  radius: 4.6,
});

// A bath sponge: yellow, full of holes.
defineBulletArt('crabSponge', {
  frames: [art(11, 9, (p) => {
    p.rect(1, 1, 9, 7, 's');
    p.rect(1, 1, 9, 1, 'Y');
    for (const [x, y] of [[3, 3], [6, 3], [8, 5], [4, 6], [2, 5]]) p.set(x, y, 'S');
    p.rect(1, 7, 9, 1, 'S');
  })],
  palette: P,
  radius: 4.2,
  spin: 3,
});

// A barnacle: a pale little volcano, a dark mouth, a few more behind.
defineBulletArt('crabBarnacle', {
  frames: [
    art(11, 10, (p) => { p.poly([[1, 8], [3, 3], [6, 3], [8, 8]], 'W'); p.poly([[6, 8], [7, 5], [9, 5], [10, 8]], 'b'); p.rect(3, 3, 3, 1, 'B'); p.line(2, 7, 3, 4, 'w'); p.rect(1, 8, 9, 1, 'b'); }),
    art(11, 10, (p) => { p.poly([[1, 8], [3, 3], [6, 3], [8, 8]], 'W'); p.poly([[6, 8], [7, 5], [9, 5], [10, 8]], 'b'); p.rect(3, 3, 3, 2, 'B'); p.line(2, 7, 3, 4, 'w'); p.rect(1, 8, 9, 1, 'b'); }),
  ],
  palette: P,
  radius: 3.8,
  frameSeconds: 0.4,
});

// A pincer, for the telegraphs of the snips (harmless markers).
defineBulletArt('crabSnapMark', {
  frames: [art(7, 7, (p) => { p.set(3, 3, 'O'); p.set(1, 1, 'o'); p.set(5, 1, 'o'); p.set(1, 5, 'o'); p.set(5, 5, 'o'); })],
  palette: P,
  radius: 1,
});

const EDGE = 5;

// A pair of claws that close on a column (from the top and bottom) or a row
// (from the left and right). It follows you while it flickers, then locks a
// third of a second before it shuts, shuts in 0.22 s, holds and opens.
class Snip {
  constructor({ box, vertical, at, warn = 1, follow = null, width = 14 }) {
    Object.assign(this, { box, vertical, at, warn, follow, width });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.close = 0.22;
    this.hold = 0.38;
    this.open = 0.3;
  }

  get end() {
    return this.warn + this.close + this.hold + this.open;
  }

  // How far in from each side the claws are (0 to the half-length).
  reach() {
    const half = (this.vertical ? this.box.h : this.box.w) / 2 + 2;
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < this.close) return half * (t / this.close);
    if (t < this.close + this.hold) return half;
    const o = (t - this.close - this.hold) / this.open;
    return half * Math.max(0, 1 - o);
  }

  update(dt) {
    this.age += dt;
    // (Stops following 0.4 s before it shuts, was 0.33: in her riled phase
    // three or four are out at once. 2026-11-10.)
    if (this.follow && this.age < this.warn - 0.4) {
      const target = this.vertical ? this.follow.x : this.follow.y;
      const lo = this.vertical ? this.box.x + 5 : this.box.y + 5;
      const hi = this.vertical ? this.box.x + this.box.w - 5 : this.box.y + this.box.h - 5;
      const goal = Math.min(hi, Math.max(lo, target + (this.offset ?? 0)));
      const step = 70 * dt;
      this.at += Math.max(-step, Math.min(step, goal - this.at));
    }
  }

  isGone() {
    return this.age >= this.end + 0.05;
  }

  get active() {
    return this.age >= this.warn && this.reach() > 1;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const r = this.reach();
    const b = this.box;
    const hw = this.width / 2;
    const rects = this.vertical
      ? [{ x: this.at - hw, y: b.y - 4, w: this.width, h: r + 4 }, { x: this.at - hw, y: b.y + b.h - r, w: this.width, h: r + 4 }]
      : [{ x: b.x - 4, y: this.at - hw, w: r + 4, h: this.width }, { x: b.x + b.w - r, y: this.at - hw, w: r + 4, h: this.width }];
    let best = Infinity;
    for (const q of rects) {
      const dx = Math.max(q.x - px, 0, px - (q.x + q.w));
      const dy = Math.max(q.y - py, 0, py - (q.y + q.h));
      best = Math.min(best, Math.hypot(dx, dy));
    }
    return best;
  }

  draw(ctx) {
    const b = this.box;
    const hw = this.width / 2;
    ctx.save();
    if (this.age < this.warn) {
      // Two claws held open at the edges, and a flickering guide between.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.65;
      ctx.strokeStyle = '#f6a868';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      if (this.vertical) {
        ctx.strokeRect(Math.round(this.at - hw) + 0.5, b.y + 0.5, this.width, b.h);
      } else {
        ctx.strokeRect(b.x + 0.5, Math.round(this.at - hw) + 0.5, b.w, this.width);
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.9;
      this.drawClaw(ctx, 0, 6);
      this.drawClaw(ctx, 1, 6);
      ctx.restore();
      return;
    }
    const over = this.age - this.end;
    if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.05);
    const r = this.reach();
    this.drawClaw(ctx, 0, r);
    this.drawClaw(ctx, 1, r);
    ctx.restore();
  }

  // One claw, `r` pixels in from its side: a shaft with a notched, pale tip.
  drawClaw(ctx, side, r) {
    const b = this.box;
    const hw = this.width / 2;
    ctx.save();
    if (this.vertical) {
      ctx.translate(Math.round(this.at), side ? b.y + b.h + 4 : b.y - 4);
      ctx.rotate(side ? -Math.PI / 2 : Math.PI / 2);
    } else {
      ctx.translate(side ? b.x + b.w + 4 : b.x - 4, Math.round(this.at));
      ctx.rotate(side ? Math.PI : 0);
    }
    // Drawn pointing right along +x, length r + 4, width this.width.
    const len = r + 4;
    ctx.fillStyle = '#1b1a22';
    ctx.fillRect(-1, -hw - 1, len + 2, this.width + 2);
    ctx.fillStyle = '#a8431f';
    ctx.fillRect(0, -hw, len, this.width);
    ctx.fillStyle = '#e8742e';
    ctx.fillRect(0, -hw, len, this.width - 3);
    ctx.fillStyle = '#f6a868';
    ctx.fillRect(0, -hw + 1, len, 1);
    // The notch in the tip.
    ctx.fillStyle = '#1b1a22';
    ctx.fillRect(len - 5, -1, 5, 2);
    ctx.fillStyle = '#f4f6f4';
    ctx.fillRect(len - 3, -hw, 3, 3);
    ctx.fillRect(len - 3, hw - 3, 3, 3);
    ctx.restore();
  }
}

// The bath water: slops down from the taps (the top) or up out of the plug
// (the bottom), covers half the box or a little more, holds, drains. A dashed
// line shows the level first, and it is always the half you are standing in.
class Tide {
  constructor({ box, fromTop, depth, warn = 0.85 }) {
    Object.assign(this, { box, fromTop, depth, warn });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.rise = 0.35;
    this.hold = 1.05;
    this.drain = 0.5;
  }

  get end() {
    return this.warn + this.rise + this.hold + this.drain;
  }

  level() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < this.rise) return this.depth * (t / this.rise);
    if (t < this.rise + this.hold) return this.depth;
    return this.depth * Math.max(0, 1 - (t - this.rise - this.hold) / this.drain);
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.end + 0.05;
  }

  get active() {
    return this.age >= this.warn && this.level() > 1;
  }

  // Distance past the surface: negative or zero inside the water.
  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const b = this.box;
    const d = this.level();
    return this.fromTop ? py - (b.y + d) : (b.y + b.h - d) - py;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    if (this.age < this.warn) {
      const y = this.fromTop ? b.y + this.depth : b.y + b.h - this.depth;
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.7;
      ctx.strokeStyle = '#bfeaf5';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(b.x, Math.round(y) + 0.5);
      ctx.lineTo(b.x + b.w, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      // Drips from the taps, or a bubbling from the plug.
      ctx.fillStyle = '#74c0de';
      const spot = this.fromTop ? b.y : b.y + b.h - 2;
      for (let i = 0; i < 6; i++) {
        const x = b.x + 8 + i * 13;
        const dy = ((this.age * 40 + i * 7) % 10) * (this.fromTop ? 1 : -1);
        ctx.fillRect(Math.round(x), Math.round(spot + dy), 1, 2);
      }
      ctx.restore();
      return;
    }
    const d = this.level();
    const over = this.age - this.end;
    if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.05);
    const top = this.fromTop ? b.y : b.y + b.h - d;
    ctx.fillStyle = 'rgba(80, 170, 214, 0.78)';
    ctx.fillRect(b.x, Math.round(top), b.w, Math.round(d));
    ctx.fillStyle = 'rgba(160, 220, 240, 0.8)';
    const wave = (x) => Math.sin(x * 0.28 + this.age * 7) * 1.4;
    const surface = this.fromTop ? b.y + d : b.y + b.h - d;
    ctx.fillStyle = '#d4f2fa';
    for (let x = b.x; x < b.x + b.w; x += 2) ctx.fillRect(x, Math.round(surface + wave(x)) - 1, 2, 2);
    // Soap bubbles caught in it.
    ctx.fillStyle = 'rgba(244, 246, 248, 0.75)';
    for (let i = 0; i < 9; i++) {
      const bx = b.x + 5 + ((i * 29) % (b.w - 8));
      const by = this.fromTop ? b.y + 4 + ((i * 17 + this.age * 18) % Math.max(4, d - 6)) : b.y + b.h - 4 - ((i * 17 + this.age * 18) % Math.max(4, d - 6));
      ctx.fillRect(Math.round(bx), Math.round(by), 2, 2);
    }
    ctx.restore();
  }
}

// A pearl off her necklace: round, white, with a pink sheen.
defineBulletArt('crabPearl', { frames: [art(7, 7, (p) => { p.ellipse(3, 3, 2.6, 2.6, 'W'); p.set(2, 2, 'w'); p.set(4, 4, 'p'); })], palette: P, radius: 2.6 });
// One of her claws, out on the floor for the minuet (pincers up).
defineBulletArt('crabDancer', {
  frames: [
    art(11, 11, (p) => { p.ellipse(5, 7, 3.6, 3, 'o'); p.poly([[2, 5], [3, 0], [5, 4]], 'o'); p.poly([[6, 4], [8, 0], [9, 5]], 'q'); p.set(5, 7, 'O'); p.set(4, 8, 'q'); }),
    art(11, 11, (p) => { p.ellipse(5, 7, 3.6, 3, 'o'); p.poly([[2, 5], [2, 1], [5, 4]], 'o'); p.poly([[6, 4], [9, 1], [9, 5]], 'q'); p.set(5, 7, 'O'); p.set(4, 8, 'q'); }),
  ],
  palette: P,
  radius: 4,
  frameSeconds: 0.19,
});
// A grain of sand shaken out of the mat.
defineBulletArt('crabGrit', { frames: [['.s.', 'sSs', '.s.']], palette: P, radius: 1.7, spin: 4 });

// Everything but the doormat, for a moment: where her look falls hard when
// she inspects your feet. Hurts anywhere off the mat while it lasts.
class OffMat {
  constructor({ box, mat, warn, life = 0.22 }) {
    Object.assign(this, { box, mat, warn, life });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.2;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const m = this.mat;
    // Inside the mat (with the soul's own size to spare) is safe.
    const inside = Math.min(px - m.x, m.x + m.w - px, py - m.y, m.y + m.h - py);
    return inside > 2.5 ? Infinity : 0;
  }

  draw(ctx) {
    const b = this.box;
    const m = this.mat;
    ctx.save();
    if (this.age < this.warn) {
      // Her monocle glints: a pale flicker round the edge of the box.
      if (this.warn - this.age < 0.35) {
        ctx.globalAlpha = Math.floor(this.age * 20) % 2 ? 0.25 : 0.5;
        ctx.strokeStyle = '#fff0a0';
        ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
      }
      ctx.restore();
      return;
    }
    const over = this.age - this.warn - this.life;
    ctx.globalAlpha = over > 0 ? Math.max(0, 0.45 * (1 - over / 0.2)) : 0.45;
    ctx.fillStyle = '#e8742e';
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.rect(m.x + m.w, m.y, -m.w, m.h);
    ctx.fill('evenodd');
    ctx.restore();
  }
}

// A doormat: coir bristles, a border, WIPE on it.
const drawMat = (ctx, m, alpha = 1) => {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = '#8a6a22';
  ctx.fillRect(Math.round(m.x), Math.round(m.y), m.w, m.h);
  ctx.fillStyle = '#d8c070';
  ctx.fillRect(Math.round(m.x) + 2, Math.round(m.y) + 2, m.w - 4, m.h - 4);
  ctx.fillStyle = '#8a7a38';
  for (let x = 4; x < m.w - 3; x += 3) ctx.fillRect(Math.round(m.x) + x, Math.round(m.y) + 3, 1, m.h - 6);
  ctx.restore();
};

// ---------------------------------------------------------------------------
// The duck and the tap (21 November 2026 (draft)).

// Duck: her rubber duck, set sailing round the bath. It goes in dead
// straight lines and bounces off the sides like a ball on a billiard table,
// never slowing. Its next two legs show dotted ahead of it. (Where it is
// comes from its age, so it can be read ahead.)
class Duck {
  constructor({ box, x, y, angle, speed, warn, life }) {
    Object.assign(this, { box, warn, life, speed });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.r = 4.6;
    // Its whole course, worked out once: the corners where it bounces.
    const lo = { x: box.x + this.r, y: box.y + this.r };
    const hi = { x: box.x + box.w - this.r, y: box.y + box.h - this.r };
    let p = { x, y };
    let vx = Math.cos(angle);
    let vy = Math.sin(angle);
    this.legs = [];
    let t = 0;
    while (t < life + 2) {
      const tx = vx > 0 ? (hi.x - p.x) / vx : vx < 0 ? (lo.x - p.x) / vx : Infinity;
      const ty = vy > 0 ? (hi.y - p.y) / vy : vy < 0 ? (lo.y - p.y) / vy : Infinity;
      const d = Math.max(0.5, Math.min(tx, ty));
      const q = { x: p.x + vx * d, y: p.y + vy * d };
      this.legs.push({ a: p, b: q, t0: t, t1: t + d / speed });
      t += d / speed;
      if (tx <= ty) vx = -vx;
      if (ty <= tx) vy = -vy;
      p = q;
    }
    this.look = new Shot({ x: 0, y: 0, art: 'crabDuck' }).art;
  }

  at(t) {
    const leg = this.legs.find((l) => t <= l.t1) ?? this.legs[this.legs.length - 1];
    const k = Math.min(1, Math.max(0, (t - leg.t0) / (leg.t1 - leg.t0 || 1)));
    return { x: leg.a.x + (leg.b.x - leg.a.x) * k, y: leg.a.y + (leg.b.y - leg.a.y) * k, leg };
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.life; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.life + 0.3; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const p = this.at(this.age - this.warn);
    return Math.hypot(px - p.x, py - p.y) - this.r;
  }

  draw(ctx) {
    const t = Math.max(0, this.age - this.warn);
    const p = this.at(t);
    ctx.save();
    // The way it's going: the rest of this leg and the next, dotted.
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = '#fff0a0';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    const i = this.legs.indexOf(p.leg);
    ctx.lineTo(p.leg.b.x, p.leg.b.y);
    const next = this.legs[i + 1];
    if (next && this.age < this.warn + this.life - 0.3) ctx.lineTo(next.b.x, next.b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const over = this.age - this.warn - this.life;
    ctx.globalAlpha = this.age < this.warn ? (Math.floor(this.age * 10) % 2 ? 0.3 : 0.75) : over > 0 ? Math.max(0, 1 - over / 0.3) : 1;
    const f = this.look.frames[0];
    // (Facing the way it's going.)
    ctx.translate(Math.round(p.x), Math.round(p.y));
    if (p.leg.b.x > p.leg.a.x) ctx.scale(-1, 1);
    ctx.drawImage(f, -Math.round(f.width / 2), -Math.round(f.height / 2));
    ctx.restore();
  }
}

// The tap: her bath's brass tap, along the top of the box. It drips in
// threes, drip, drip, DROP, and steps along one place after each drip,
// turning back at the ends. Harmless itself: it draws the tap and where
// the next drip will fall.
class Tap {
  constructor({ box, life }) {
    Object.assign(this, { box, life });
    this.age = 0;
    this.grazed = true;
    this.x = box.x + box.w / 2;
    this.big = false;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const b = this.box;
    const x = Math.round(this.x);
    ctx.save();
    ctx.fillStyle = '#8a6a22';
    ctx.fillRect(x - 5, b.y - 1, 10, 3);
    ctx.fillStyle = '#e0b84a';
    ctx.fillRect(x - 4, b.y - 1, 8, 2);
    ctx.fillRect(x - 1, b.y + 1, 3, 3);
    ctx.fillStyle = '#fff0a0';
    ctx.fillRect(x - 3, b.y - 1, 2, 1);
    // A drip gathering at the spout (fatter when the next is the big one).
    ctx.fillStyle = '#d4f2fa';
    const s = this.big ? 3 : 2;
    ctx.fillRect(x - (s > 2 ? 1 : 0), b.y + 4, s, s);
    // Where it'll land: straight down, faintly.
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#74c0de';
    for (let y = b.y + 8; y < b.y + b.h; y += 6) ctx.fillRect(x, y, 1, 2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Her finale, THE LAST BATH (22 November 2026 (draft)): played once, when she
// is nearly beaten (the riled phase's `finale` in src/data/enemies/
// dowager_crab.js). She loses her composure at last. The box becomes her
// bath and she tips it (the doormat floats), she pulls the plug and flails it
// round on its chain while her pearls go down the drain, and then she picks
// up the whole tub and pours it out on you. Her stage (src/battle/
// crabStage.js) draws her looming, the sky, the flash; it reads `box.tear.crab`.

// Her finale's hits land harder than her riled ones (114): about 1.2 times.
const LAST_BATH_DAMAGE = 137;

// Her rubber duck, the big one (the one she keeps for best): it floats in the
// bath while she pours, and the water breaks round it.
defineBulletArt('crabBigDuck', {
  frames: [art(25, 21, (p) => {
    p.ellipse(13, 14, 10, 6, 'y');
    p.poly([[20, 12], [24, 6], [24, 15]], 'y');
    p.ellipse(7, 7, 5, 5, 'y');
    p.rect(0, 7, 4, 2, 'o');
    p.rect(1, 9, 3, 1, 'O');
    p.set(6, 5, 'e');
    p.set(7, 5, 'e');
    p.ellipse(13, 16, 7, 2.6, 'Y');
    p.line(10, 11, 17, 13, 'q');
    p.set(5, 3, 'Y');
    p.set(6, 3, 'Y');
  })],
  palette: P,
  radius: 9,
});

// The bath plug: black rubber, a brass ring on top for the chain.
defineBulletArt('crabPlug', {
  frames: [art(15, 13, (p) => {
    p.ellipse(7, 8, 6, 4, 'B');
    p.rect(2, 5, 11, 4, 'B');
    p.rect(3, 5, 9, 1, 'b');
    p.ellipse(7, 5, 5.5, 1.6, 'b');
    p.ellipse(7, 2, 2, 2, 'g');
    p.set(7, 2, 'e');
    p.set(4, 8, 'e');
  })],
  palette: P,
  radius: 6.2,
});

// The tub tide: the bath water sweeping through the box from one side
// (`from`: +1 from the right, her side, -1 from the left), all but the
// island (`mat`: her doormat, floating). It laps at that side first (warn),
// sweeps across, holds, and runs back out the way it came. While it holds,
// the island drifts on it `drift` pixels a second (with the water: ride it).
// `prev` is where the island was, to slide it in from; `next` where it goes
// after (shown as an outline while it holds). `look`: 'mat' (the doormat)
// or 'lee' (the still water behind her big duck: an outline only). With
// `bell` her ship's bell rings it in. Where all of it is comes from its age.
class Flood {
  constructor({ box, from, mat, warn, sweep = 0.55, hold, drain = 0.45, drift = 0, prev = null, next = null, look = 'mat', bell = false }) {
    Object.assign(this, { box, from, mat, warn, sweep, hold, drain, drift, prev, next, look, bell });
    this.age = 0;
    this.dmg = LAST_BATH_DAMAGE;
    this.grazed = false;
    this.bellArt = new Shot({ x: 0, y: 0, art: 'crabBell' }).art;
  }

  get end() {
    return this.warn + this.sweep + this.hold + this.drain;
  }

  // How much of the box is under water, 0 to 1.
  cover() {
    const k = this.age - this.warn;
    if (k < 0) return 0;
    if (k < this.sweep) return k / this.sweep;
    if (k < this.sweep + this.hold) return 1;
    return Math.max(0, 1 - (k - this.sweep - this.hold) / this.drain);
  }

  // Where the island is at `age` (sliding in from `prev` first, drifting
  // with the water once it's in).
  island(age = this.age) {
    const m = this.mat;
    const b = this.box;
    if (age < 0.45 && this.prev) {
      const u = age / 0.45;
      const e = u * u * (3 - 2 * u);
      return { x: this.prev.x + (m.x - this.prev.x) * e, y: this.prev.y + (m.y - this.prev.y) * e, w: m.w, h: m.h };
    }
    const k = Math.min(Math.max(0, age - this.warn - this.sweep), this.hold + this.drain);
    const x = Math.min(Math.max(m.x + this.drift * k, b.x + 1), b.x + b.w - m.w - 1);
    return { x, y: m.y, w: m.w, h: m.h };
  }

  // The x of the water's front edge.
  front() {
    const b = this.box;
    const c = this.cover() * (b.w + 2);
    return this.from > 0 ? b.x + b.w - c : b.x + c;
  }

  get active() {
    return this.age >= this.warn && this.cover() > 0.01;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.end + 0.05; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const f = this.front();
    const dry = this.from > 0 ? f - px : px - f;
    const m = this.island();
    const inside = Math.min(px - m.x, m.x + m.w - px, py - m.y, m.y + m.h - py);
    // (On the island you're safe, wet or dry; off it, the water's edge.)
    if (inside > 0) return Math.max(inside, dry);
    return Math.max(0, dry);
  }

  draw(ctx) {
    const b = this.box;
    const m = this.island();
    ctx.save();
    if (this.look === 'mat') drawMat(ctx, m);
    if (this.age < this.warn) {
      // The water lapping in at its side, and arrows the way it'll come.
      const blink = Math.floor(this.age * 10) % 2;
      ctx.globalAlpha = blink ? 0.35 : 0.75;
      ctx.fillStyle = '#74c0de';
      const lap = 3 + Math.sin(this.age * 12) * 2;
      ctx.fillRect(this.from > 0 ? b.x + b.w - lap : b.x, b.y, lap, b.h);
      ctx.fillStyle = '#d4f2fa';
      for (let i = 0; i < 4; i++) {
        const y = b.y + 10 + i * Math.floor(b.h / 4);
        const x = this.from > 0 ? b.x + b.w - 10 : b.x + 10;
        for (let j = 0; j < 3; j++) ctx.fillRect(x - this.from * j, y - 2 + j, 1, 5 - j * 2);
      }
      // The island blinks: stand here.
      ctx.globalAlpha = blink ? 0.45 : 0.95;
      ctx.strokeStyle = '#fff0a0';
      ctx.setLineDash(this.look === 'lee' ? [2, 2] : []);
      ctx.strokeRect(Math.round(m.x) - 0.5, Math.round(m.y) - 0.5, m.w + 1, m.h + 1);
      ctx.setLineDash([]);
      // Her bell, ringing the wave in, at the side it comes from.
      if (this.bell) {
        ctx.globalAlpha = 1;
        const f = this.bellArt.frames[Math.floor(this.age / 0.12) % this.bellArt.frames.length];
        ctx.drawImage(f, Math.round(this.from > 0 ? b.x + b.w - 16 : b.x + 4), b.y + 3);
      }
      ctx.restore();
      return;
    }
    const f = this.front();
    const x0 = this.from > 0 ? f : b.x;
    const x1 = this.from > 0 ? b.x + b.w : f;
    if (x1 > x0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, b.y, x1 - x0, b.h);
      ctx.clip();
      ctx.beginPath();
      ctx.rect(x0, b.y, x1 - x0, b.h);
      // (A hole where the island is: it shows through.)
      ctx.rect(m.x + m.w, m.y, -m.w, m.h);
      ctx.fillStyle = 'rgba(80, 170, 214, 0.62)';
      ctx.fill('evenodd');
      ctx.restore();
      // Suds riding on it.
      ctx.fillStyle = 'rgba(244, 246, 248, 0.7)';
      const span = b.w - 6;
      for (let i = 0; i < 18; i++) {
        const sx = b.x + 3 + (((i * 23 - this.age * 20 * this.from) % span) + span) % span;
        const sy = b.y + 3 + ((i * 37) % (b.h - 6));
        if (sx < x0 || sx > x1) continue;
        if (sx > m.x - 1 && sx < m.x + m.w + 1 && sy > m.y - 1 && sy < m.y + m.h + 1) continue;
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
      // The foaming front, curling over.
      ctx.fillStyle = '#d4f2fa';
      for (let y = b.y; y < b.y + b.h; y += 2) {
        const w = Math.sin(y * 0.35 + this.age * 9) * 1.5;
        ctx.fillRect(Math.round(f + w) - 1, y, 2, 2);
        if ((y / 2) % 3 === 0) ctx.fillRect(Math.round(f + w + this.from * 3), y, 1, 1);
      }
      // Foam along the island's edge, where the water has reached it.
      const l = Math.max(m.x - 1, x0);
      const r = Math.min(m.x + m.w + 1, x1);
      if (r > l) {
        ctx.fillStyle = 'rgba(212, 242, 250, 0.9)';
        ctx.fillRect(Math.round(l), Math.round(m.y) - 1, Math.round(r - l), 1);
        ctx.fillRect(Math.round(l), Math.round(m.y + m.h), Math.round(r - l), 1);
      }
      if (this.look === 'lee') {
        ctx.strokeStyle = 'rgba(255, 240, 160, 0.5)';
        ctx.setLineDash([2, 2]);
        ctx.strokeRect(Math.round(m.x) + 0.5, Math.round(m.y) + 0.5, m.w - 1, m.h - 1);
        ctx.setLineDash([]);
      }
    }
    // Where the doormat washes up next, while this one holds.
    const k = this.age - this.warn;
    if (this.next && k > this.sweep) {
      ctx.globalAlpha = Math.floor(this.age * 8) % 2 ? 0.45 : 0.9;
      ctx.strokeStyle = '#d8c070';
      ctx.setLineDash([2, 2]);
      const n = this.next;
      ctx.strokeRect(Math.round(n.x) + 0.5, Math.round(n.y) + 0.5, n.w - 1, n.h - 1);
      ctx.setLineDash([]);
    }
    // Anything riding on top of the water (her big duck).
    if (this.over && !this.over.isGone(b)) this.over.draw(ctx);
    ctx.restore();
  }
}

// Plug pulled: the drain, and the whirlpool round it. It swirls first
// (warn, faint), then pulls you in, round and down, harder as it goes
// (`pull` to `pullEnd`). The plughole itself hurts. It moves the soul
// (`drift`): the attack moves the real soul by it, and `carry` is the same
// pull for anything that looks ahead (the dodge bot).
class Whirlpool {
  constructor({ box, x, y, warn, life, pull = 30, pullEnd = pull, swirl = 18 }) {
    Object.assign(this, { box, x, y, warn, life, pull, pullEnd, swirl });
    this.age = 0;
    this.dmg = LAST_BATH_DAMAGE;
    this.grazed = false;
    this.r = 6;
  }

  // How hard it pulls now, 0 to 1.
  strength() {
    const k = this.age - this.warn;
    if (k < 0 || k > this.life) return 0;
    return Math.min(1, k / 0.6, (this.life - k) / 0.4);
  }

  // How far (dx, dy) it moves something at (px, py) over dt.
  drift(px, py, dt) {
    const s = this.strength();
    if (!s) return [0, 0];
    const k = Math.max(0, this.age - this.warn) / this.life;
    const pull = this.pull + (this.pullEnd - this.pull) * k;
    const dx = this.x - px;
    const dy = this.y - py;
    const d = Math.hypot(dx, dy) || 1;
    const near = Math.min(1, d / 8);
    const ux = dx / d;
    const uy = dy / d;
    // In toward the plughole, and round it (the way the water spins).
    return [(ux * pull + uy * this.swirl) * s * near * dt, (uy * pull - ux * this.swirl) * s * near * dt];
  }

  carry(p, dx, dy, dt) {
    const [mx, my] = this.drift(p.x, p.y, dt);
    p.x += mx;
    p.y += my;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.life + 0.3; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    const warm = this.age < this.warn;
    const over = this.age - this.warn - this.life;
    const fade = over > 0 ? Math.max(0, 1 - over / 0.3) : 1;
    // The water going down: a pale wash, and four arms of suds spiralling in.
    ctx.globalAlpha = fade * (warm ? 0.12 : 0.22);
    ctx.fillStyle = '#50aad6';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.globalAlpha = fade * (warm ? (Math.floor(this.age * 10) % 2 ? 0.3 : 0.65) : 0.85);
    const spin = this.age * (warm ? 1.2 : 2.6);
    for (let arm = 0; arm < 4; arm++) {
      for (let i = 0; i < 40; i++) {
        const r = 8 + i * 2.8;
        const a = spin + arm * (Math.PI / 2) + i * 0.24;
        const x = this.x + Math.cos(a) * r;
        const y = this.y + Math.sin(a) * r;
        if (x < b.x + 1 || x > b.x + b.w - 2 || y < b.y + 1 || y > b.y + b.h - 2) continue;
        ctx.fillStyle = i % 3 ? '#74c0de' : '#d4f2fa';
        const s = i % 4 ? 1 : 2;
        ctx.fillRect(Math.round(x), Math.round(y), s, s);
      }
    }
    // The plughole: a brass rim, dark inside, a cross grate.
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#8a6a22';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r + 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1a22';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r - 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0b84a';
    ctx.fillRect(Math.round(this.x) - 4, Math.round(this.y), 9, 1);
    ctx.fillRect(Math.round(this.x), Math.round(this.y) - 4, 1, 9);
    ctx.restore();
  }
}

// The plug on its chain, swung round the plughole like a flail. Its chain
// winds in and pays out (`reach(k)`), and it goes round (`turn(k)`, radians
// from where it starts), both fixed when it's made, so where it is can be
// read. Only the plug hurts: the chain is light and you can step over it.
// While it warns, the plug blinks at the hole and its circle shows dotted;
// later, an arrow flashes before it turns back the other way.
class PlugFlail {
  constructor({ box, x, y, warn, life, reach, turn, flips = [], flings = [] }) {
    Object.assign(this, { box, x, y, warn, life, reach, turn, flips, flings });
    this.age = 0;
    this.dmg = LAST_BATH_DAMAGE;
    this.grazed = false;
    this.drives = true;
    this.r = 6.2;
    this.look = new Shot({ x: 0, y: 0, art: 'crabPlug' }).art.frames[0];
  }

  // Where the plug is, k seconds after its warning.
  at(k) {
    const r = this.reach(Math.max(0, k));
    const a = this.turn(Math.max(0, k));
    return { x: this.x + Math.cos(a) * r, y: this.y + Math.sin(a) * r };
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.life; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.life + 0.3; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const p = this.at(this.age - this.warn);
    return Math.hypot(px - p.x, py - p.y) - this.r;
  }

  draw(ctx) {
    const k = this.age - this.warn;
    ctx.save();
    const over = k - this.life;
    if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.3);
    if (k < 0) {
      // Its circle, dotted; the plug blinking in the hole.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.8;
      ctx.strokeStyle = '#e0b84a';
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.reach(0), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.drawImage(this.look, Math.round(this.x - 7), Math.round(this.y - 7));
      ctx.restore();
      return;
    }
    const p = this.at(k);
    // A fling coming (`flings`: { at, len, r }): how far it'll reach shows as
    // a blinking dotted ring first.
    for (const f of this.flings) {
      if (k < f.at - 0.9 || k > f.at + f.len * 0.5) continue;
      ctx.save();
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.75;
      ctx.strokeStyle = '#e0b84a';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, f.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Where it's going: a dotted arc a little ahead.
    ctx.strokeStyle = 'rgba(224, 184, 74, 0.55)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    for (let j = 0; j <= 8; j++) {
      const q = this.at(k + j * 0.06);
      if (j === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    // The chain: brass links from the hole to the plug.
    const d = Math.hypot(p.x - this.x, p.y - this.y);
    const n = Math.max(1, Math.floor(d / 3));
    for (let j = 1; j < n; j++) {
      const x = this.x + ((p.x - this.x) * j) / n;
      const y = this.y + ((p.y - this.y) * j) / n;
      ctx.fillStyle = j % 2 ? '#e0e0d8' : '#a8a8a0';
      ctx.fillRect(Math.round(x), Math.round(y), j % 2 ? 2 : 1, j % 2 ? 2 : 1);
    }
    // A flip coming: the plug's ring flashes white.
    const flip = this.flips.some((f) => k > f - 0.6 && k < f);
    ctx.translate(Math.round(p.x), Math.round(p.y));
    ctx.rotate(Math.atan2(p.y - this.y, p.x - this.x) + Math.PI / 2);
    ctx.drawImage(this.look, -7, -7);
    if (flip && Math.floor(this.age * 12) % 2) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -7, 4, 3);
    }
    ctx.restore();
  }
}

// As she pulls the plug: her bell clangs and the plug is yanked up out of
// its hole on its chain. Harmless; it shows where the plughole is.
const drawBellAndPlug = (ctx, box, age, plug, bell) => {
  const swing = Math.sin(age * 14) * Math.max(0, 1 - age / 1.2);
  ctx.save();
  ctx.translate(box.x + box.w - 9, box.y + 3);
  ctx.rotate(swing * 0.5);
  const f = bell.frames[Math.floor(age / 0.15) % bell.frames.length];
  ctx.drawImage(f, -Math.round(f.width / 2), 0);
  ctx.restore();
  // The plughole, and the plug drawn up out of it on its chain.
  ctx.fillStyle = '#8a6a22';
  ctx.beginPath();
  ctx.arc(plug.x, plug.y, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1a22';
  ctx.beginPath();
  ctx.arc(plug.x, plug.y, 5.5, 0, Math.PI * 2);
  ctx.fill();
  const up = Math.min(1, Math.max(0, (age - 0.35) / 0.8)) ** 2;
  const px = Math.round(plug.x);
  const py = Math.round(plug.y - up * (plug.y - box.y - 6));
  for (let y = box.y; y < py - 3; y += 3) {
    const big = (y - box.y) % 6 === 0;
    ctx.fillStyle = big ? '#e0e0d8' : '#a8a8a0';
    ctx.fillRect(px - (big ? 1 : 0), y, big ? 3 : 1, 2);
  }
  ctx.fillStyle = '#1b1a22';
  ctx.fillRect(px - 5, py - 3, 10, 6);
  ctx.fillStyle = '#5a7090';
  ctx.fillRect(px - 4, py - 2, 8, 4);
  ctx.fillStyle = '#9ab0c8';
  ctx.fillRect(px - 4, py - 2, 8, 1);
  ctx.fillStyle = '#e0b84a';
  ctx.fillRect(px - 1, py - 4, 2, 2);
};

// AFLOAT: the soul's own rule for the plug-pulled part of her finale. You
// sit on a rubber duck in the bath, and you don't walk: you paddle. Holding
// a way pushes the duck that way (`PADDLE`), the water drags it back to the
// water's own speed (`DRAG`), so it keeps going a little when you let go and
// takes a moment to turn. And the water moves: `flow(x, y, t)` is the
// current at a place and time (the plughole pulling in and round, swells
// rolling across), fixed when it's made so it can be read ahead. It's the
// soul's `mover` (soul.js), and it does the same sums for the dodging bot
// (`simState`, `advance`), the way Madam Fairweather's deck does.
const PADDLE = 190;
const DRAG = 2.2;
class Afloat {
  constructor({ flow, burp = null }) {
    this.flow = flow;
    // `burp` ({ x, y, r, kick }): bump into the plughole and it burps you
    // back out, hard (it still hurts), so you're never stuck in it.
    this.burp = burp;
    this.tt = 0;
    this.vx = 0;
    this.vy = 0;
  }

  simState(soul) {
    return { x: soul.x, y: soul.y, vx: this.vx, vy: this.vy, tt: this.tt };
  }

  // Moves a state on by dt with `dir` ([dx, dy]) held.
  advance(st, dir, focus, dt, box) {
    const len = Math.hypot(dir[0], dir[1]) || 1;
    const [ux, uy] = this.flow(st.x, st.y, st.tt);
    st.vx += ((dir[0] / len) * PADDLE + DRAG * (ux - st.vx)) * dt;
    st.vy += ((dir[1] / len) * PADDLE + DRAG * (uy - st.vy)) * dt;
    st.x += st.vx * dt;
    st.y += st.vy * dt;
    st.tt += dt;
    const b = this.burp;
    if (b) {
      const dx = st.x - b.x;
      const dy = st.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d < b.r) {
        const a = d > 0.5 ? Math.atan2(dy, dx) : -Math.PI / 2;
        st.vx = Math.cos(a) * b.kick;
        st.vy = Math.sin(a) * b.kick;
      }
    }
    // Bumping the side of the bath stops you that way.
    const lo = { x: box.x + 5, y: box.y + 5 };
    const hi = { x: box.x + box.w - 5, y: box.y + box.h - 5 };
    if (st.x < lo.x || st.x > hi.x) { st.x = Math.min(Math.max(st.x, lo.x), hi.x); st.vx = 0; }
    if (st.y < lo.y || st.y > hi.y) { st.y = Math.min(Math.max(st.y, lo.y), hi.y); st.vy = 0; }
    return st;
  }

  update(soul, dt, input, box) {
    const dir = [(input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0), (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0)];
    soul.focused = false;
    const st = this.advance(this.simState(soul), dir, false, dt, box);
    soul.x = st.x;
    soul.y = st.y;
    this.vx = st.vx;
    this.vy = st.vy;
  }
}

// A rubber duck bobbing along on the bath water (a PathShot), facing the way
// it's going.
class BobDuck extends PathShot {
  draw(ctx) {
    if (!this.flip) return super.draw(ctx);
    ctx.save();
    ctx.translate(Math.round(this.x) * 2, 0);
    ctx.scale(-1, 1);
    super.draw(ctx);
    ctx.restore();
  }
}

export const DOWAGER_CRAB_ATTACKS = {
  // Wipe your feet: a doormat lies in the box, and every so often she
  // inspects your feet (her monocle glints round the box first). Anywhere
  // off the mat at that moment, her look lands hard. Then she has the mat
  // moved (its next place shows as an outline well before) and the old one
  // is shaken out, in a puff of sand. Be on the mat when she looks.
  crabMat(box, density, { Shot, rand }) {
    const EVERY = 2.4;
    const MW = 38;
    const MH = 27;
    let real = 0;
    let n = 0;
    let mat = null;
    let next = null;
    let shown = null;
    let pending = null;
    let inspecting = false;
    const place = (avoid) => {
      let m;
      let tries = 0;
      do {
        m = { x: rand(box.x + 2, box.x + box.w - MW - 2), y: rand(box.y + 2, box.y + box.h - MH - 2), w: MW, h: MH };
        tries++;
      } while (tries < 30 && avoid && Math.hypot(m.x - avoid.x, m.y - avoid.y) < 30);
      return m;
    };
    return {
      duration: 11.5,
      update: (dt, bullets) => {
        real += dt / density;
        if (!mat) {
          mat = place(null);
          next = place(mat);
          shown = { m: mat };
          bullets.push(new Deco({ life: 11.5, paint(ctx) { drawMat(ctx, shown.m); } }));
          bullets.push(new Deco({ life: 11.5, paint(ctx, d) {
            // The outline of where the mat goes next.
            if (!next) return;
            ctx.strokeStyle = '#d8c070';
            ctx.setLineDash([2, 2]);
            ctx.globalAlpha *= Math.floor(d.age * 8) % 2 ? 0.4 : 0.8;
            ctx.strokeRect(Math.round(next.x) + 0.5, Math.round(next.y) + 0.5, next.w - 1, next.h - 1);
          } }));
        }
        // An inspection every EVERY seconds, the first after a good look at the
        // mat. Each is set going as soon as the mat it checks is down, so its
        // hard look is known (and can be read) well ahead.
        if (!inspecting) {
          inspecting = true;
          bullets.push(new OffMat({ box, mat: { ...mat }, warn: 1.4 - real }));
        }
        if (real >= 1.4 + n * EVERY && n < 4) {
          n++;
          pending = { at: real + 0.6, old: mat, to: next };
        }
        const p = pending;
        if (p && real >= p.at) {
          pending = null;
          mat = p.to;
          shown.m = mat;
          next = place(mat);
          if (n < 4) bullets.push(new OffMat({ box, mat: { ...mat }, warn: 1.4 + n * EVERY - real }));
          const cx = p.old.x + MW / 2;
          const cy = p.old.y + MH / 2;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            bullets.push(new Shot({ x: cx, y: cy, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, art: 'crabGrit', warn: 0.4, life: 1.4 }));
          }
        }
      },
    };
  },

  // Her pearls: the string snaps, and the pearls scatter from beside you in
  // a burst, roll to a stop, and sit. Then she pulls the string: every pearl
  // comes back exactly the way it went, to where it broke, and the whole
  // string is drawn home to her. Three times. Remember where they rolled from.
  crabPearls(box, density, { rand }) {
    const OUT = 0.7;
    const SIT = 0.7;
    const BACK = 0.55;
    const HOME = 0.5;
    let real = 0;
    let n = 0;
    return {
      duration: 11,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real < 0.3 + n * 3.3 || n >= 3) return;
        n++;
        const a0 = rand(0, Math.PI * 2);
        const sx = Math.min(Math.max(soul.x + Math.cos(a0) * 14, box.x + 8), box.x + box.w - 8);
        const sy = Math.min(Math.max(soul.y + Math.sin(a0) * 14, box.y + 8), box.y + box.h - 8);
        const home = { x: box.x + box.w + 10, y: box.y + 14 };
        const COUNT = 11;
        for (let i = 0; i < COUNT; i++) {
          const a = (i / COUNT) * Math.PI * 2 + rand(-0.12, 0.12);
          const d = rand(26, 46);
          const ex = Math.min(Math.max(sx + Math.cos(a) * d, box.x + 4), box.x + box.w - 4);
          const ey = Math.min(Math.max(sy + Math.sin(a) * d, box.y + 4), box.y + box.h - 4);
          bullets.push(new PathShot({
            art: 'crabPearl', warn: 0.45, life: OUT + SIT + BACK + HOME,
            path: (k) => {
              if (k < OUT) { const u = 1 - (1 - k / OUT) ** 2; return { x: sx + (ex - sx) * u, y: sy + (ey - sy) * u }; }
              if (k < OUT + SIT) return { x: ex, y: ey };
              if (k < OUT + SIT + BACK) { const u = ((k - OUT - SIT) / BACK) ** 2; return { x: ex + (sx - ex) * u, y: ey + (sy - ey) * u }; }
              const u = Math.min(1, (k - OUT - SIT - BACK) / HOME);
              return { x: sx + (home.x - sx) * u, y: sy + (home.y - sy) * u };
            },
          }));
        }
        // The string itself, drawn home at the end (a thread from the knot to her).
        bullets.push(new Tether({ warn: 0.45 + OUT + SIT + BACK, life: HOME, thick: 2, color: '#f4f6f4', dark: '#5a7090', ends: (k) => {
          const u = Math.min(1, k / HOME);
          return [sx + (home.x - sx) * u, sy + (home.y - sy) * u, home.x, home.y];
        } }));
      },
    };
  },

  // The minuet: four of her claws take the floor round you, at the corners
  // of a square, and dance to her minuet, which is in three: on the ONE of
  // every bar they all step round to the next corner, and on the two and
  // three they hold. Every fourth bar they curtsey: all four step into the
  // middle and back. The square is set round where you were as each phrase
  // begins. Move on the two and three.
  crabMinuet(box, density) {
    const BEAT = 0.4;
    const BAR = BEAT * 3;
    const STEP = 0.3;
    const PHRASES = 2;
    let real = 0;
    let phrase = 0;
    return {
      duration: 11,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (phrase >= PHRASES || real < 0.2 + phrase * BAR * 4) return;
        phrase++;
        const H = phrase % 2 ? 22 : 28;
        const cx = Math.min(Math.max(soul.x, box.x + H - 4), box.x + box.w - H + 4);
        const cy = Math.min(Math.max(soul.y, box.y + H - 4), box.y + box.h - H + 4);
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ({ x: cx + x * H, y: cy + y * H }));
        const WARN = 0.6;
        // The bell on her tub ticks the ONE.
        bullets.push(new Deco({ life: WARN + BAR * 4, paint(ctx, d) {
          const k = d.age - WARN;
          const one = k >= 0 && k % BAR < 0.12;
          ctx.fillStyle = one ? '#fff0a0' : '#8a6a22';
          ctx.fillRect(box.x + box.w - 8, box.y + 3, 5, 5);
        } }));
        for (let i = 0; i < 4; i++) {
          const at = (j) => corners[(i + j) % 4];
          bullets.push(new PathShot({
            art: 'crabDancer', warn: WARN, life: BAR * 4,
            path: (k) => {
              const bar = Math.floor(k / BAR);
              const f = Math.min(1, (k - bar * BAR) / STEP);
              if (bar === 3) {
                // The curtsey: in to the middle and back out within the bar.
                const c = at(3);
                const g = Math.sin(Math.PI * Math.min(1, (k - bar * BAR) / (BAR * 0.8)));
                return { x: c.x + (cx - c.x) * g, y: c.y + (cy - c.y) * g };
              }
              const from = at(bar);
              const to = at(bar + 1);
              return { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f };
            },
          }));
        }
      },
    };
  },

  // The duck (21 November 2026 (draft); this was the monocle, a lens that
  // drifted after you and burnt where it settled, which you could beat by
  // walking in circles). She sets her rubber duck sailing round the bath.
  // The rule: it goes in dead straight lines and bounces off the sides like
  // a billiard ball, never slowing, and the way it's going (this leg and the
  // next) shows dotted ahead of it. Read the bounce. A second duck joins it
  // partway through, and later a third.
  crabDuck(box, density, { rand, clamp }) {
    let real = 0;
    let made = 0;
    const launch = (bullets, soul, life) => {
      // From a corner well away from you, sent off at a slant that'll cross near you.
      const left = soul.x > box.x + box.w / 2;
      const top = soul.y > box.y + box.h / 2;
      const x = left ? box.x + 8 : box.x + box.w - 8;
      const y = top ? box.y + 8 : box.y + box.h - 8;
      const aim = Math.atan2(soul.y - y, soul.x - x) + rand(-0.25, 0.25);
      // (Never too flat or too steep, so it really goes round.)
      const a = Math.atan2(clamp(Math.sin(aim), -0.85, 0.85) || 0.4, clamp(Math.cos(aim), -0.85, 0.85) || 0.4);
      bullets.push(new Duck({ box, x, y, angle: a, speed: 52, warn: 0.8, life }));
    };
    return {
      duration: 12,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (made === 0 && real > 0.1) { made++; launch(bullets, soul, 11); }
        if (made === 1 && real > 3.4) { made++; launch(bullets, soul, 7.7); }
        if (made === 2 && real > 7.0) { made++; launch(bullets, soul, 4.1); }
      },
    };
  },

  // How very forward: her claws snip shut across the way you are going.
  // Walk sideways and a column shuts ahead of you; walk up or down and a
  // row shuts ahead of you; stand still and both come at you. Each pair of
  // claws shows where it will shut before it does.
  crabSnips(box, density) {
    let real = 0;
    let n = 0;
    let last = null;
    let vx = 0;
    let vy = 0;
    return {
      duration: 10,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        if (last && step > 0) {
          vx = vx * 0.8 + ((soul.x - last.x) / step) * 0.2;
          vy = vy * 0.8 + ((soul.y - last.y) / step) * 0.2;
        }
        last = { x: soul.x, y: soul.y };
        if (n >= 8 || real < 0.3 + n * 1.1) return;
        n++;
        const warn = 0.95;
        const moving = Math.hypot(vx, vy) > 15;
        const across = Math.abs(vx) >= Math.abs(vy);
        if (!moving || across) {
          // A column ahead of you (or on you, standing still).
          const ahead = moving ? Math.sign(vx) * 16 : 0;
          const s = new Snip({ box, vertical: true, at: Math.min(Math.max(soul.x + ahead, box.x + 6), box.x + box.w - 6), warn });
          bullets.push(s);
        }
        if (!moving || !across) {
          const ahead = moving ? Math.sign(vy) * 16 : 0;
          const s = new Snip({ box, vertical: false, at: Math.min(Math.max(soul.y + ahead, box.y + 6), box.y + box.h - 6), warn: warn + (moving ? 0 : 0.2) });
          bullets.push(s);
        }
      },
    };
  },

  // The tap (riled only) (21 November 2026 (draft); this was the bath water
  // slopping over half the box, with soap bubbles drifting in on it: move
  // to the other half and that was all). Her bath's brass tap runs along
  // the top of the box. The rule: it drips in threes, drip, drip, DROP,
  // and after every drip it steps one place along, turning back at the
  // ends. Drips fall straight down; the DROP splashes when it lands, and
  // the splash runs along the floor both ways. So keep out from under the
  // tap, and off the floor when the big one's coming. Later it drips faster.
  crabTap(box, density, { Shot, rand }) {
    let real = 0;
    let tap = null;
    let next = 0.6;
    let count = 0;
    let way = Math.random() < 0.5 ? 1 : -1;
    const STEP = 12;
    const drops = [];
    return {
      duration: 12,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (!tap) {
          tap = new Tap({ box, life: 11.8 });
          // It starts above you, give or take.
          tap.x = Math.min(Math.max(soul.x + rand(-6, 6), box.x + 6), box.x + box.w - 6);
          bullets.push(tap);
        }
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          if (d.y < box.y + box.h - 4) continue;
          drops.splice(i, 1);
          d.life = 0;
          for (const s of [-1, 1]) bullets.push(new Shot({ x: d.x, y: box.y + box.h - 3, vx: s * 70, life: 1.2, art: 'crabDrop' }));
        }
        tap.big = count % 3 === 2;
        if (real < next || real > 10.8) return;
        const big = count % 3 === 2;
        count++;
        const drip = new Shot({ x: tap.x, y: box.y + 5, vy: 30, gravity: 160, art: 'crabDrop', life: 2 });
        bullets.push(drip);
        if (big) drops.push(drip);
        // One place along, turning back at the ends.
        if (tap.x + way * STEP > box.x + box.w - 5 || tap.x + way * STEP < box.x + 5) way = -way;
        tap.x += way * STEP;
        next = real + (real > 6 ? 0.36 : 0.44);
      },
    };
  },

  // THE LAST BATH (her finale, 22 November 2026 (draft)): once, when she is
  // nearly beaten, she loses her composure at last ("That is QUITE ENOUGH!":
  // her monocle pops off, she swells and goes red, and the box bursts out
  // to the whole stage, edge to edge, rimmed like her bath). Her song slams
  // into its temper (G) and is slammed in again as that runs out. Three
  // parts, with no let-up between them:
  //   1. TUB TIDE (about 9 s): she rocks her bath, and the whole stage tips
  //      with it. The water sweeps through from her side, then back from
  //      the other. Only her doormat stays dry, and it
  //      FLOATS: once the water's in, it drifts away on it, and you ride it.
  //      Rubber ducks bob up and sail at you along your row (some on the
  //      backwash), three, then four: step up or down the mat.
  //      The mat washes up a short walk away each time (its next place
  //      shows as an outline while you wait).
  //   2. PLUG PULLED, AFLOAT (about 13 s): she yanks the plug out on its
  //      chain, and your shadow is sitting on a rubber duck in the bath. You
  //      don't walk now: you PADDLE (see Afloat). The duck keeps drifting
  //      when you let go, and the water carries it: the plughole in the
  //      middle of the stage pulls in and round, gently at first while you
  //      get the feel of it (a hint says so), then harder and harder, and
  //      swells roll across that shove you along (arrows show where they'll
  //      come from). Bump into the plughole and it burps you out. She swings the plug round the plughole like a
  //      flail, its chain winding in and paying out (its way shows dotted
  //      ahead of it; before it turns back, its ring flashes), and twice she
  //      flings it out full length, right round the stage (a dotted ring
  //      shows how far first: step in toward the drain). Her pearls snap in
  //      her temper and go down the drain in strings, and her claws snip
  //      shut right across the stage where you are (later a row and a
  //      column together).
  //   3. THE LAST OF IT (about 12 s): she picks up the whole tub and pours it
  //      out at you, the bell ringing each wave in. Her best rubber duck
  //      floats in the middle, and the water breaks round it: the only still
  //      water is the patch behind it (outlined), away from the wave; the
  //      next patch shows while you wait. Three waves, side to side, the duck
  //      bobbing up and down between them, and her ducklings sail through
  //      the still patch on the backwash. The last is the whole bath at once,
  //      from both ends, and the only calm patch is just above the duck:
  //      a white flash, and she staggers.
  // About 36 s (it was 47: the third slosh and the fourth wave went). Everything warns before it can hurt, and it hits harder
  // than her riled attacks (LAST_BATH_DAMAGE, about 1.2 times). It keeps its own time
  // (`keepsTime`: grazing doesn't cut it short).
  crabLastBath(box, density, { rand }) {
    const HOME = { x: box.x, y: box.y, w: box.w, h: box.h };
    // The whole stage, edge to edge: her bath.
    const STAGE = { x: 3, y: 3, w: 314, h: 158 };
    const plug = { x: STAGE.x + STAGE.w / 2, y: STAGE.y + STAGE.h / 2 };
    const TEAR_AT = 1.7;
    const reshape = (t) => {
      const u = Math.min(1, Math.max(0, (t - TEAR_AT) / 0.45));
      const e = u * u * (3 - 2 * u);
      for (const key of ['x', 'y', 'w', 'h']) box[key] = HOME[key] + (STAGE[key] - HOME[key]) * e;
    };
    const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
    const inStage = (m) => ({
      ...m,
      x: Math.min(Math.max(m.x, STAGE.x + 3), STAGE.x + STAGE.w - m.w - 3),
      y: Math.min(Math.max(m.y, STAGE.y + 3), STAGE.y + STAGE.h - m.h - 3),
    });

    // Part 1: two sloshes, from her side, then the far side.
    const MW = 38;
    const MH = 32;
    const WARN = 0.9;
    const SWEEP = 0.9;
    const DRAIN_S = 0.5;
    const DUCK_SPEED = 130;
    const DRIFT = 30;
    const sloshes = [];
    let at = 2.4;
    // (Trimmed to two sloshes, one duck fewer each, for about 36 s in all. Draft, 22 November 2026.)
    for (let k = 0; k < 2; k++) {
      const ducks = k + 3;
      const hold = 0.6 + 0.42 * ducks;
      const from = k % 2 ? -1 : 1;
      sloshes.push({ at, from, ducks, hold, drift: -from * DRIFT, made: false, duckMade: 0 });
      at += WARN + SWEEP + hold + DRAIN_S;
    }
    const PART1_END = at;
    // Part 2.
    const POOL_AT = PART1_END;
    const POOL_WARN = 0.8;
    const POOL_LIFE = 12;
    const POOL_END = POOL_AT + POOL_WARN + POOL_LIFE;
    const FLAIL_AT = POOL_AT + 2.2;
    const FLAIL_WARN = 0.8;
    const FLIPS = [4.2, 7.6];
    const SPEEDS = [2.3, -2.5, 2.6];
    const FLINGS = [{ at: 5.4, len: 1.8 }, { at: 9.0, len: 1.8 }];
    const turnAt = (a0) => (k) => {
      let a = a0;
      let last = 0;
      for (let i = 0; i < SPEEDS.length; i++) {
        const until = i < FLIPS.length ? FLIPS[i] : Infinity;
        a += SPEEDS[i] * (Math.min(k, until) - last);
        if (k <= until) break;
        last = until;
      }
      return a;
    };
    const FLING_REACH = 150;
    const reach = (k) => {
      const base = 50 + 25 * Math.cos(k * 0.8);
      let fling = 0;
      for (const f of FLINGS) if (k > f.at && k < f.at + f.len) fling = Math.sin((Math.PI * (k - f.at)) / f.len);
      return base + (FLING_REACH - base) * fling;
    };
    // AFLOAT: the current, from the moment the water starts going down
    // (gentle at first, while you get the feel of the duck; then harder),
    // and the swells she sends across (from her side, then the other).
    const FLOW_AT = POOL_AT + POOL_WARN;
    const SWELLS = [5.0, 7.2, 9.0, 10.4].map((at, i) => ({ at: FLOW_AT + at, from: i % 2 ? -1 : 1 }));
    const SWELL_SPEED = 130;
    const SWELL_W = 22;
    const SWELL_PUSH = 75;
    const swellX = (sw, t) => (sw.from > 0 ? STAGE.x + STAGE.w + 10 - SWELL_SPEED * (t - sw.at) : STAGE.x - 10 + SWELL_SPEED * (t - sw.at));
    const flow = (x, y, t) => {
      const k = t - FLOW_AT;
      if (k < 0 || t > POOL_END) return [0, 0];
      const pull = Math.min(1, k / 2.5) * (14 + 38 * Math.min(1, k / POOL_LIFE));
      const dx = plug.x - x;
      const dy = plug.y - y;
      const d = Math.hypot(dx, dy) || 1;
      const near = Math.min(1, d / 8);
      let ux = ((dx / d) * pull + (dy / d) * pull * 0.55) * near;
      const uy = ((dy / d) * pull - (dx / d) * pull * 0.55) * near;
      for (const sw of SWELLS) {
        const q = t - sw.at;
        if (q < 0 || q > 3) continue;
        const off = Math.abs(x - swellX(sw, t));
        if (off < SWELL_W) ux += -sw.from * SWELL_PUSH * (1 - off / SWELL_W);
      }
      return [ux, uy];
    };
    const afloat = new Afloat({ flow, burp: { x: plug.x, y: plug.y, r: 9, kick: 170 } });
    let afloatOn = false;
    const PEARLS_FROM = POOL_AT + 4.2;
    const PEARLS_TO = POOL_END - 3.4;
    // Her temper (G) slammed in again as the first time round runs out. (Draft, 23 Nov 2026: G
    // now comes in at SLAM, so it runs out at SLAM + 16 bars of 1.25 s; 19.8 before.)
    const SLAM = 0.45;
    const SLAM_AGAIN = SLAM + 20;
    // Part 3: the pour.
    const POUR_AT = POOL_END;
    const DUCK_AT = POUR_AT + 0.1;
    // (The last is the whole bath at once, from both ends: `both`.)
    const WAVES = [1.6, 4.95, 8.3].map((s, k, all) => ({ at: POUR_AT + s, from: k % 2 ? -1 : 1, both: k === all.length - 1, hold: k === all.length - 1 ? 2.57 : 1.45, made: false })); // (draft, 23 Nov 2026: the last held 2.3; at 2.57 her flash lands on the downbeat of G's bar 14)
    const W_WARN = 0.9;
    const W_SWEEP = 0.6;
    const W_DRAIN = 0.4;
    // (The still patch: room to step aside from a duckling in it.)
    const LEE = 26;
    const LEE_H = 36;
    const last = WAVES[WAVES.length - 1];
    // (The flash comes once the water has gone, so it is never drawn over the still patch while it matters. Draft, 22 Nov 2026.)
    const FLASH_AT = last.at + W_WARN + W_SWEEP + last.hold + W_DRAIN;
    const POUR_END = last.at + W_WARN + W_SWEEP + last.hold + W_DRAIN;
    const END = POUR_END + 1.3;

    // What her stage draws (crabStage.js reads box.tear.crab).
    const st = { t: 0, swell: 0, glow: 0, tip: 0, quake: 0, say: false, monocle: 0.25, dark: 0, water: 0, spiral: 0, lift: 0, flashAt: FLASH_AT, stagger: 0, torn: 0 };
    const yankArt = new Shot({ x: 0, y: 0, art: 'crabBell' }).art;
    let real = 0;
    let mats = null;
    let pool = null;
    let flail = null;
    let yank = false;
    let slammed = false;
    let nextPearls = PEARLS_FROM;
    let pearlN = 0;
    let nextSnip = POOL_AT + 6.0;
    let snipN = 0;
    let bigDuck = null;
    let duckSpots = null;
    const push = (bullets, b) => {
      if (b.dmg === null || b.dmg === undefined) b.dmg = LAST_BATH_DAMAGE;
      bullets.push(b);
      return b;
    };
    return {
      duration: END,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        const t = real;
        reshape(t);
        box.tear = { crab: st };
        // (draft, 23 Nov 2026) The opening: the song stopped dead, her stinger in the silence (the
        // maid's bell, a claw, the bath slopping over: finaleSounds.js), then her temper (G) on the
        // slam. It used to start with the taunt (the phase's `finale.music`), so where it was when
        // the box opened depended on how long the taunt was read for.
        if (!st.cut) { st.cut = true; music.play(null); sfx('stingDowager'); }
        if (!st.slam && t >= SLAM) { st.slam = true; music.play('crabBattle', null, 'G'); }
        // (draft, 27 Nov 2026: the stage shakes as it tears, as each slosh and wave comes over and at the
        // flash; her claws clack as they show; a swell before the song comes in again.)
        if (!st.tore && t >= TEAR_AT) { st.tore = true; sfx('ultTear'); st.shake = 0.5; }
        if (!st.swelled && t >= SLAM_AGAIN - 0.33) { st.swelled = true; sfx('ultAct'); }

        // --- Her stage: how she looks, and the sky behind her. ---
        st.t = t;
        st.torn = ease((t - TEAR_AT) / 0.45);
        st.say = t > 0.1 && t < 2.3;
        st.swell = ease(t / 0.8) * (1 - ease((t - POUR_END) / 1.0));
        st.glow = Math.min(1, t / 0.6) * (1 - 0.6 * ease((t - POUR_END) / 1.0));
        st.dark = ease(t / 1.2) * (1 - 0.5 * ease((t - POUR_END) / 1.2));
        st.water = t < PART1_END ? ease((t - 2.4) / 2) : 1 - ease((t - PART1_END) / 3);
        st.spiral = t >= POOL_AT && t < POOL_END + 0.5 ? ease((t - POOL_AT) / 1) * (1 - ease((t - POOL_END) / 0.5)) : 0;
        st.lift = t >= POUR_AT ? ease((t - POUR_AT) / 0.8) * (1 - ease((t - POUR_END) / 0.6)) : 0;
        st.stagger = ease((t - FLASH_AT - 0.1) / 0.7);
        if (!st.boomed && t >= FLASH_AT) { st.boomed = true; sfx('boom'); st.shake = 0.7; } // (draft) the white flash: she's spent
        st.quake = t < TEAR_AT ? 1 : t >= POUR_AT && t < POUR_END ? 0.8 : 0.35;

        // --- The box: how it tips (only how it looks). ---
        let tilt = 0;
        if (t < TEAR_AT + 0.45) tilt = Math.sin(t * 40) * 0.015 * ease(t / 0.3);
        for (const s of sloshes) {
          const k = t - s.at;
          const len = WARN + SWEEP + s.hold + DRAIN_S;
          if (k < 0 || k > len) continue;
          tilt = -s.from * 0.045 * ease(k / WARN) * (1 - ease((k - len + DRAIN_S) / DRAIN_S));
        }
        if (t >= POOL_AT + POOL_WARN && t < POOL_END) tilt = Math.sin(t * 23) * 0.008;
        for (const w of WAVES) {
          const k = t - w.at;
          const len = W_WARN + W_SWEEP + w.hold + W_DRAIN;
          if (k < 0 || k > len) continue;
          tilt = -w.from * (w === last ? 0.07 : 0.05) * ease(k / W_WARN) * (1 - ease((k - len + W_DRAIN) / W_DRAIN));
        }
        box.tilt = tilt;
        st.tip = tilt * 2.4;

        // --- Part 1: TUB TIDE. ---
        if (!mats && t >= 2.0) {
          // The doormat's places, worked out at once: each a short walk up or
          // down from where the last one drifted to (never over it, so the
          // old place is under water).
          mats = [];
          let m = inStage({ x: soul.x - MW / 2 + rand(-8, 8), y: soul.y + (soul.y > plug.y ? -40 : 8), w: MW, h: MH });
          sloshes.forEach((s) => {
            mats.push(m);
            const endX = Math.min(Math.max(m.x + s.drift * (s.hold + DRAIN_S), STAGE.x + 1), STAGE.x + STAGE.w - MW - 1);
            s.endX = endX;
            const down = m.y + MH / 2 < plug.y;
            m = inStage({ x: endX + rand(-10, 10), y: m.y + (down ? 1 : -1) * (MH + 8), w: MW, h: MH });
          });
        }
        sloshes.forEach((s, k) => {
          if (s.made && !s.rushed && t >= s.at + WARN) { s.rushed = true; sfx('tideRush'); st.shake = 0.3; } // (draft) the bath sloshing over
          if (!s.made && t >= s.at) {
            s.made = true;
            const prevS = sloshes[k - 1];
            s.flood = push(bullets, new Flood({
              box, from: s.from, mat: mats[k], warn: WARN - (t - s.at), sweep: SWEEP, hold: s.hold, drain: DRAIN_S, drift: s.drift,
              prev: prevS ? { ...mats[k - 1], x: prevS.endX } : { x: mats[k].x, y: soul.y - MH / 2, w: MW, h: MH },
              next: mats[k + 1] ?? null,
            }));
          }
          // The ducks: each reaches the mat a set time into the hold, along
          // your row as it bobs up; every other one on the backwash.
          const holdAt = s.at + WARN + SWEEP;
          while (s.made && s.duckMade < s.ducks) {
            const j = s.duckMade;
            // (Never two on the mat at once.)
            const arrive = holdAt + 0.15 + 0.42 * j;
            const lead = 34;
            const DUCK_WARN = 0.35;
            const born = arrive - (lead - 4.6) / DUCK_SPEED - DUCK_WARN;
            if (t < born) break;
            s.duckMade++;
            const m = s.flood.island(s.flood.age + (arrive - t));
            const ly = Math.min(Math.max(soul.y, m.y + 5), m.y + m.h - 5);
            const way = j % 2 ? -s.from : s.from;
            const x0 = way > 0 ? m.x + m.w + lead : m.x - lead;
            const vx = -way * DUCK_SPEED;
            const duck = push(bullets, new BobDuck({
              art: 'crabDuck', warn: DUCK_WARN - (t - born), life: Math.max(0.3, holdAt + s.hold - born - DUCK_WARN),
              path: (q) => ({ x: x0 + vx * q, y: ly + Math.sin(q * 9) * 1.5 }),
            }));
            duck.flip = vx > 0;
          }
        });

        // --- Part 2: PLUG PULLED. ---
        if (!yank && t >= POOL_AT) {
          yank = true;
          sfx('bell'); // (draft) her bell clanging,
          sfx('lastDowager'); // and the plug out, the water gurgling away
          // The plug yanked out on its chain (and her bell clangs).
          bullets.push(new Deco({ life: 0.75, paint(ctx, d) { drawBellAndPlug(ctx, box, 0.35 + d.age * 1.6, plug, yankArt); } }));
        }
        if (!pool && t >= POOL_AT) {
          pool = push(bullets, new Whirlpool({ box, x: plug.x, y: plug.y, warn: POOL_WARN - (t - POOL_AT), life: POOL_LIFE, pull: 0, swirl: 0 }));
        }
        // AFLOAT: your shadow on a rubber duck, paddling (taught first, with
        // the water only just moving), until the bath has gone down.
        afloat.tt = t;
        if (!afloatOn && t >= POOL_AT + 0.3 && t < POOL_END) {
          afloatOn = true;
          afloat.vx = 0;
          afloat.vy = 0;
          soul.mover = afloat;
          soul.modeFlash = 0.4;
          box.hint = 'AFLOAT on a rubber duck!\nPADDLE! The water carries you.';
          const duckArt = new Shot({ x: 0, y: 0, art: 'crabBigDuck' }).art.frames[0];
          bullets.push(new Deco({ life: POOL_END - t, paint(ctx) {
            // The duck under your shadow, leaning the way it's going.
            ctx.translate(Math.round(soul.x), Math.round(soul.y + 3));
            ctx.rotate(Math.max(-0.3, Math.min(0.3, afloat.vx * 0.004)));
            if (afloat.vx > 5) ctx.scale(-1, 1);
            ctx.drawImage(duckArt, -10, -8, 20, 17);
          } }));
          // The swells: arrows at the side they'll come from, then the crest.
          for (const sw of SWELLS) {
            bullets.push(new Deco({ life: sw.at - t + 3, paint(ctx, d) {
              const now = t + d.age;
              const b = box;
              if (now < sw.at - 0.9) return;
              if (now < sw.at) {
                ctx.globalAlpha *= Math.floor(now * 10) % 2 ? 0.35 : 0.85;
                ctx.fillStyle = '#d4f2fa';
                const x = sw.from > 0 ? b.x + b.w - 12 : b.x + 12;
                for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) ctx.fillRect(x - sw.from * j * 2, b.y + 14 + i * 26 - 3 + j, 2, 7 - j * 2);
                return;
              }
              const cx = swellX(sw, now);
              ctx.fillStyle = 'rgba(120, 200, 235, 0.35)';
              ctx.fillRect(Math.round(cx - SWELL_W), b.y, SWELL_W * 2, b.h);
              ctx.fillStyle = '#d4f2fa';
              for (let y = b.y; y < b.y + b.h; y += 2) ctx.fillRect(Math.round(cx + Math.sin(y * 0.3 + now * 8) * 2 - sw.from * 4), y, 2, 2);
            } }));
          }
        }
        if (afloatOn && t >= POOL_AT + 3.8) delete box.hint;
        if (afloatOn && t >= POOL_END && soul.mover === afloat) {
          soul.mover = null;
          soul.modeFlash = 0.4;
        }
        if (!flail && t >= FLAIL_AT) {
          const a0 = Math.atan2(soul.y - plug.y, soul.x - plug.x) + Math.PI;
          flail = push(bullets, new PlugFlail({
            box, x: plug.x, y: plug.y, warn: FLAIL_WARN - (t - FLAIL_AT), life: POOL_END - FLAIL_AT - FLAIL_WARN,
            reach, turn: turnAt(a0), flips: FLIPS, flings: FLINGS.map((f) => ({ ...f, r: FLING_REACH })),
          }));
        }
        // Her pearls, in strings of five, spiralling down the drain from the edges.
        if (t >= nextPearls && t < PEARLS_TO) {
          nextPearls += 0.4 / Math.max(0.5, density);
          const a0 = pearlN * 2.2 + rand(-0.3, 0.3);
          pearlN++;
          const R0 = Math.min((STAGE.w / 2) / Math.abs(Math.cos(a0) || 1e-6), (STAGE.h / 2) / Math.abs(Math.sin(a0) || 1e-6)) - 6;
          const TAKES = 2.7;
          const IN = (R0 - 7) / TAKES;
          const SPIN = 0.9;
          for (let i = 0; i < 5; i++) {
            push(bullets, new PathShot({
              art: 'crabPearl', warn: 0.45 + i * 0.11, life: TAKES,
              path: (q) => {
                const r = R0 - IN * q;
                const a = a0 + SPIN * q;
                return { x: plug.x + Math.cos(a) * r, y: plug.y + Math.sin(a) * r };
              },
            }));
          }
        }
        // Her own claws, snipping shut right across the stage where you are
        // (each pair shows where it'll shut, following you, then locks).
        if (t >= nextSnip && t < POOL_END - 1.4) {
          const pair = t > POOL_AT + 9;
          nextSnip = t + (pair ? 1.8 : 1.5);
          const first = snipN % 2 === 0;
          snipN++;
          const across = (vertical, extra) => {
            const s = new Snip({ box, vertical, at: vertical ? soul.x : soul.y, warn: 1.0 + extra, follow: soul, width: 16 });
            push(bullets, s);
          };
          across(first, 0);
          if (pair) across(!first, 0.25);
          sfx('clack');
        }
        if (!slammed && t >= SLAM_AGAIN) {
          slammed = true;
          music.play('crabBattle', null, 'G');
        }

        // --- Part 3: THE LAST OF IT. ---
        if (!duckSpots && t >= POUR_AT) {
          // Where her big duck floats for each wave: bobbed up or down, and a
          // little back the way the wave came (never into the still water
          // where you were sheltering).
          duckSpots = [];
          // (It comes down just beside you, so the first still patch is close.)
          let p = {
            x: Math.min(Math.max(soul.x + 11 + LEE / 2, STAGE.x + 70), STAGE.x + STAGE.w - 70),
            y: Math.min(Math.max(soul.y, STAGE.y + 40), STAGE.y + STAGE.h - 40),
          };
          WAVES.forEach((w, k) => {
            duckSpots.push(p);
            // (Before the last, it stays put: the calm patch is just above it.)
            if (WAVES[k + 1]?.both) return;
            // It bobs up or down a little between waves, and stays where it is
            // across: you go round it.
            p = { x: p.x, y: Math.min(Math.max(p.y + (k % 2 ? -12 : 12), STAGE.y + 40), STAGE.y + STAGE.h - 40) };
          });
        }
        if (!bigDuck && t >= DUCK_AT) {
          const spots = duckSpots;
          // Bobbed along in the moment after each wave's crest has passed.
          const where = (q) => {
            const abs = DUCK_AT + 0.8 + q;
            let p = spots[0];
            for (let k = 1; k < spots.length; k++) {
              const moveAt = WAVES[k - 1].at + W_WARN + W_SWEEP + WAVES[k - 1].hold;
              if (abs < moveAt) break;
              const u = ease((abs - moveAt) / 0.6);
              p = { x: spots[k - 1].x + (spots[k].x - spots[k - 1].x) * u, y: spots[k - 1].y + (spots[k].y - spots[k - 1].y) * u };
            }
            return { x: p.x, y: p.y + Math.sin(q * 4) * 0.8 };
          };
          bigDuck = push(bullets, new PathShot({ art: 'crabBigDuck', warn: 0.8, life: POUR_END - DUCK_AT - 0.8, path: where }));
          bigDuck.breakable = false;
        }
        // The still water behind the duck, away from the wave.
        const leeOf = (j) => {
          const d = duckSpots[j];
          // (From both ends at once: only the patch just above it, where it bobs.)
          if (WAVES[j].both) return { x: d.x - LEE_H / 2, y: d.y - 11 - LEE_H, w: LEE_H, h: LEE_H };
          return WAVES[j].from > 0 ? { x: d.x - 11 - LEE, y: d.y - LEE_H / 2, w: LEE, h: LEE_H } : { x: d.x + 11, y: d.y - LEE_H / 2, w: LEE, h: LEE_H };
        };
        WAVES.forEach((w, k) => {
          if (w.made && !w.rushed && t >= w.at + W_WARN) { w.rushed = true; sfx('tideRush'); st.shake = 0.4; } // (draft) each wave coming over
          if (w.made || t < w.at) return;
          w.made = true;
          const flood = push(bullets, new Flood({ box, from: w.from, mat: leeOf(k), warn: W_WARN - (t - w.at), sweep: W_SWEEP, hold: w.hold, drain: W_DRAIN, look: 'lee', bell: true, next: WAVES[k + 1] ? leeOf(k + 1) : null }));
          // (The duck rides on top of the water.)
          flood.over = bigDuck;
          if (w.both) push(bullets, new Flood({ box, from: -w.from, mat: leeOf(k), warn: W_WARN - (t - w.at), sweep: W_SWEEP, hold: w.hold, drain: W_DRAIN, look: 'lee', bell: true })).over = bigDuck;
          w.lee = leeOf(k);
          w.ducklings = w.both ? 6 : 3;
        });
        // Her ducklings, on the backwash, sailing through the calm patch along
        // your row while a wave holds (from the far side; at the last, one
        // from each end).
        WAVES.forEach((w) => {
          while (w.made && (w.duckMade ?? 0) < w.ducklings) {
            const j = w.duckMade ?? 0;
            const holdAt = w.at + W_WARN + W_SWEEP;
            const arrive = holdAt + 0.1 + (w.both ? 0.36 : 0.4) * j;
            const lead = 30;
            const DUCK_WARN = 0.35;
            const SPEED = w.both ? 140 : 125;
            const born = arrive - (lead - 4.6) / SPEED - DUCK_WARN;
            if (t < born) break;
            w.duckMade = j + 1;
            const m = w.lee;
            const ly = Math.min(Math.max(soul.y, m.y + 5), m.y + m.h - 5);
            const way = j % 2 ? w.from : -w.from;
            const x0 = way > 0 ? m.x + m.w + lead : m.x - lead;
            const vx = -way * SPEED;
            const duck = push(bullets, new BobDuck({
              art: 'crabDuck', warn: DUCK_WARN - (t - born), life: Math.max(0.3, holdAt + w.hold - born - DUCK_WARN),
              path: (q) => ({ x: x0 + vx * q, y: ly + Math.sin(q * 9) * 1.5 }),
            }));
            duck.flip = vx > 0;
          }
        });
      },
    };
  },
};
