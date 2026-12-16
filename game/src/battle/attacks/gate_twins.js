import { defineBulletArt, Shot as BaseShot } from '../projectiles.js';
import { sfx } from '../../audio/music.js';
import { heat, realDt, ring } from './valleyKit.js';
import { withSnipes } from './snipes.js';

// (draft, 6 Dec 2026) THE GATE TWINS' attacks (src/data/enemies/gate_twin_loud.js, gate_twin_quiet.js; the plan
// is notes/docs/chapter-7-boss-designs.md part 1). Two stone lion-dogs at the temple gate. Everything they throw
// is theirs: carved stone curls off the loud one's mane (its roar), stone paws with carved toes, grit chipped off
// the steps, moss tufts and a sparrow's worth of quiet off the quiet one, their pierced stone balls (a smaller
// ball rattling inside), the gate's red posts and crossbeam, and blossom knocked off the gate.
//
//   THE LOUD ONE   twinRoar   bands of stone curls roll across from its mouth, one gap each; petals knocked
//                             off the gate drift back the other way
//                  twinPaws   (both use it) cracks, then a stone paw stamps on that half; grit ripples along
//                             the floor; quicker; the last three come two paws at once, one clear column
//                  twinBalls  the two stone balls bouncing round in heavy arcs (first bounce shown dotted);
//                             when they meet they clack and throw a ring of grit
//   THE QUIET ONE  twinCrush  no sound, no crack: only its shadow, following you, then it SITS on it; moss
//                             tufts bounce off; from the third its ball's shadow comes too
//                  twinRoll   its ball rolls round the edge of the box, shedding moss inward; twice it cuts
//                             straight across, its way shown first
//   TOGETHER (the loud one's `team`, one sets up and the other follows through):
//                  twinToss   the loud one bats its ball up; its landing shows as the quiet one's shadow, and
//                             the quiet one comes down on it as it lands: CRACK, a ring of grit with a gap
//                  twinPosts  the gate's red posts drop in as walls (the quiet one), a crossbeam shuts the bay
//                             you were in, and the loud one roars down through the bays that are left
//                  twinAsOne  (AS ONE) bands of curls with no gaps at all, except in the quiet one's patch of
//                             quiet; live in it, and leave it the moment it goes dark (it sits there)
//                  twinPairStamp  (AS ONE) paws stamping in mirrored pairs, outside then inside
//   (8 Dec 2026, the second set)
//   THE LOUD ONE   twinBell   its collar bell rung: rings of gold bells from the right-hand corners, each gap to
//                             one side of you; red tassels drifting down; later, some rings ring twice
//   THE QUIET ONE  twinCreep  its lintel slides silently down/up the box with one gap, while little stone heads
//                             step toward you only while you move
//   TOGETHER       twinAUn    A AND UN: roar bands on the beat while the stone heads creep; AS ONE some come from
//                             the left
//   Roar, balls and the quiet one's sitting tighten as their bars go down (`tier`).
//   (second pass, 8 Dec) twinCrush: two shadows a drop (one on you, one where you're heading) and the ball's;
//   twinRoll: balls rolled at you from the edges, off the walls and back, later in crossing pairs;
//   twinSitRoll (together): the loud one's ball rolled in from the right while the quiet one's shadow follows you.
//   THE GATE SHUTS twinOneGate, the ultimate (gateTwinsFinale.js).
//
// OWN TIME (as valleyKit.js): each runs its own length, 10 to 12 s, whatever its density; density (`heat`) only
// spaces things a little closer or wider, so the lighter twin in a turn (MANNERS) comes in lighter.
// The song is "No Blades, No Shouting" at 138 to the minute: things land on its beat (BEAT).

export const BEAT = 60 / 138;
const BAR = BEAT * 4;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const clampTo = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const STONE = {
  k: '#17171d', 1: '#33343d', 2: '#555864', 3: '#7b7f8a', 4: '#a3a7ae', 5: '#cdcfcf',
  m: '#3c6430', M: '#6a963c', n: '#a6c45c',
  r: '#7a1c18', R: '#c0392b', o: '#e86a4a',
};

// A carved stone curl off the loud one's mane: a raised round with a spiral cut in it.
defineBulletArt('twCurl', {
  frames: [['.444.', '45534', '43234', '43344', '.443.']],
  palette: STONE,
  radius: 2.4,
});
// The same curl where the quiet one has made it quiet: faint, harmless.
defineBulletArt('twCurlFaint', { frames: [['.3.3.', '3...3', '.....', '3...3', '.3.3.']], palette: STONE, radius: 1, rim: false });
// A chip of grit off the steps.
defineBulletArt('twGrit', { frames: [['34', '23']], palette: STONE, radius: 1.3, spin: 8 });
// A tuft of the quiet one's moss.
defineBulletArt('twMoss', { frames: [['.nM.', 'MMnM', '.mM.']], palette: STONE, radius: 1.7, frameSeconds: 0.2 });
// Where a ball will go (harmless): a dot of the dotted path.
defineBulletArt('twDot', { frames: [['5']], palette: STONE, radius: 0.5, rim: false });
// A petal knocked off the gate (the valley's, pink).
defineBulletArt('twPetal', {
  frames: [['.pp.', 'pPPp', '.pP.'], ['.p..', 'pPp.', '.pPp'], ['..p.', '.pPp', 'pPp.']],
  palette: { p: '#f7c1d3', P: '#e8809f' },
  radius: 1.6,
  frameSeconds: 0.16,
});

// Faint curl's look, to swap onto a curl inside the quiet (Shot keeps its art as `art`).
let FAINT = null;
const faintArt = () => (FAINT ??= new BaseShot({ x: 0, y: 0, art: 'twCurlFaint' }).art);
let CURL = null;
const curlArt = () => (CURL ??= new BaseShot({ x: 0, y: 0, art: 'twCurl' }).art);

// ---------------------------------------------------------------- hazards of their own

// A pierced stone ball, the smaller one rattling inside, drawn at radius r.
export function drawBall(ctx, x, y, r, spin = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.fillStyle = STONE.k;
  ctx.beginPath(); ctx.arc(0, 0, r + 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = STONE[3];
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = STONE[4];
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.55, 0, Math.PI * 2); ctx.fill();
  // The piercings, turning as it rolls, and the little ball showing through one.
  for (let i = 0; i < 4; i++) {
    const a = spin + (i * Math.PI) / 2;
    ctx.fillStyle = STONE[1];
    ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, Math.max(1, r * 0.22), 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = STONE[5];
  ctx.fillRect(Math.round(Math.cos(spin) * r * 0.55) - 1, Math.round(Math.sin(spin) * r * 0.55) - 1, 1, 1);
  ctx.restore();
}

// A stone ball that bounces in heavy arcs: off the floor to the same height each time, off the walls.
class Ball {
  constructor({ x, y, vx, bounceV, r = 5.5, warn = 0.8, life = 9, gravity = 150, box }) {
    Object.assign(this, { x, y, vx, vy: 0, bounceV, r, warn, life, gravity, box });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.spin = 0;
    this.walls = true;
    this.path = [];
    // Its way through the first bounce, worked out now (shown dotted while it waits).
    const b = box;
    let px = x; let py = y; let pvx = vx; let pvy = 0; let bounced = 0;
    for (let s = 0; s < 120 && bounced < 2; s++) {
      const dt = 1 / 30;
      pvy += gravity * dt; px += pvx * dt; py += pvy * dt;
      if (px < b.x + r || px > b.x + b.w - r) pvx = -pvx;
      if (py > b.y + b.h - r) { py = b.y + b.h - r; pvy = -bounceV; bounced++; }
      if (s % 3 === 0) this.path.push([px, py]);
    }
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.life; }

  update(dt, box) {
    this.age += dt;
    if (this.age < this.warn) return;
    const b = this.box;
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.spin += (this.vx / Math.max(1, this.r)) * dt;
    if (this.walls) {
      if (this.x < b.x + this.r) { this.x = b.x + this.r; this.vx = Math.abs(this.vx); }
      if (this.x > b.x + b.w - this.r) { this.x = b.x + b.w - this.r; this.vx = -Math.abs(this.vx); }
    }
    if (this.y > b.y + b.h - this.r) {
      this.y = b.y + b.h - this.r;
      this.vy = -this.bounceV;
      this.onBounce?.(this);
    }
    if (this.y < b.y + this.r && this.vy < 0) { this.y = b.y + this.r; this.vy = -this.vy * 0.5; }
  }

  isGone() {
    if (this.age > this.warn + this.life + 0.3) return true;
    const b = this.box;
    return !this.walls && (this.x < b.x - 20 || this.x > b.x + b.w + 20);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    if (this.age < this.warn) {
      ctx.save();
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.8;
      ctx.fillStyle = STONE[5];
      for (const [px, py] of this.path) ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      ctx.restore();
      drawBall(ctx, this.x, this.y, this.r, 0, Math.floor(this.age * 10) % 2 ? 0.5 : 0.9);
      return;
    }
    const over = this.age - this.warn - this.life;
    drawBall(ctx, this.x, this.y, this.r, this.spin, over > 0 ? Math.max(0, 1 - over / 0.3) : 1);
  }
}

// A stone paw stamping down on a column of the box (x to x + w): first the cracks on the floor where it will
// land (warn), then it comes down from above and stands (stay), then lifts (harmless).
export class Paw {
  constructor({ x, w, box, warn = 0.75, stay = 0.4, onSlam = null }) {
    Object.assign(this, { x, w, box, warn, stay, onSlam });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.slammed = false;
    this.seed = Math.random() * 100;
  }

  get down() {
    const t = this.age - this.warn;
    if (t < -0.12) return 0;
    if (t < 0) return ease((t + 0.12) / 0.12);
    if (t < this.stay) return 1;
    return Math.max(0, 1 - (t - this.stay) / 0.25);
  }

  update(dt) {
    this.age += dt;
    if (!this.slammed && this.age >= this.warn) {
      this.slammed = true;
      this.onSlam?.(this);
    }
  }

  isGone() { return this.age > this.warn + this.stay + 0.3; }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0 || t > this.stay) return Infinity;
    const b = this.box;
    const dx = Math.max(this.x - px, 0, px - (this.x + this.w));
    const dy = Math.max(b.y - py, 0, py - (b.y + b.h));
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    const x = Math.round(this.x);
    const floor = b.y + b.h;
    // The cracks: a split in the floor spreading out under where it will land.
    if (this.age < this.warn + this.stay) {
      const k = Math.min(1, this.age / (this.warn * 0.7));
      ctx.save();
      ctx.globalAlpha = this.age < this.warn ? (Math.floor(this.age * 10) % 2 ? 0.55 : 0.95) : 0.6;
      ctx.fillStyle = STONE[2];
      const n = 5;
      for (let i = 0; i < n; i++) {
        const cx = x + ((i + 0.5) / n) * this.w;
        const len = Math.round((4 + ((i * 7 + this.seed) % 5)) * k);
        for (let j = 0; j < len; j++) ctx.fillRect(Math.round(cx + Math.sin(j * 1.7 + i) * 1.5), floor - 1 - j, 1, 1);
      }
      ctx.fillRect(x, floor - 1, Math.round(this.w * k), 1);
      // The faint outline of where it'll come down.
      if (this.age < this.warn) {
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = STONE[4];
        ctx.fillRect(x, b.y, Math.round(this.w), b.h);
      }
      ctx.restore();
    }
    const d = this.down;
    if (d <= 0) return;
    // The leg and paw, from above: it comes down to the floor.
    const bottom = Math.round(b.y - 10 + (b.h + 10) * d);
    const top = b.y - 30;
    ctx.save();
    ctx.fillStyle = STONE.k;
    ctx.fillRect(x - 1, top, Math.round(this.w) + 2, bottom - top + 1);
    ctx.fillStyle = STONE[3];
    ctx.fillRect(x, top, Math.round(this.w), bottom - top);
    ctx.fillStyle = STONE[4];
    ctx.fillRect(x + 2, top, 3, bottom - top - 6);
    // Carved curls of fur down the leg.
    ctx.fillStyle = STONE[2];
    for (let yy = top + 6; yy < bottom - 12; yy += 9) {
      ctx.fillRect(x + Math.round(this.w / 2) - 2, yy, 4, 1);
      ctx.fillRect(x + Math.round(this.w / 2) + 2, yy + 1, 1, 2);
    }
    // The toes, along the bottom.
    const toes = Math.max(3, Math.round(this.w / 9));
    for (let i = 0; i < toes; i++) {
      const tx = x + ((i + 0.5) / toes) * this.w;
      ctx.fillStyle = STONE.k;
      ctx.fillRect(Math.round(tx - 4), bottom - 6, 8, 6);
      ctx.fillStyle = STONE[4];
      ctx.fillRect(Math.round(tx - 3), bottom - 6, 6, 5);
      ctx.fillStyle = STONE[2];
      ctx.fillRect(Math.round(tx + 3), bottom - 6, 1, 5);
    }
    ctx.restore();
  }
}

// Grit chips running out along the floor from a paw's edge (dir -1 left, 1 right): hop over them.
function ripple(Shot, bullets, box, x, dir, n = 3, speed = 72) {
  for (let i = 0; i < n; i++) {
    bullets.push(new Shot({ x: x + dir * (2 + i * 6), y: box.y + box.h - 3, vx: dir * speed, art: 'twGrit', life: 2.2 }));
  }
  bullets.push(new Shot({ x: x + dir * 3, y: box.y + box.h - 8, vx: dir * speed * 0.9, art: 'twGrit', life: 2.2 }));
}

// THE QUIET ONE, sitting: first only a shadow, following (drift) then still and darkening (warn), then the whole
// of it comes down there, a block `size` wide, and stays a beat as a wall (stay), then lifts. With `ball`, it's
// its stone ball that comes down instead, a round one.
export class Crush {
  constructor({ x, y, size = 26, follow = 1.3, settle = 0.3, warn = 0.55, stay = 0.55, speed = 44, ball = false, lag = 0, onLand = null, box }) {
    Object.assign(this, { x, y, size, follow, settle, warn, stay, speed, ball, lag, onLand, box });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.landed = false;
  }

  get landAt() { return this.follow + this.settle + this.warn; }

  steer(dt, soul) {
    if (this.age > this.follow + this.settle) return;
    const slow = this.age < this.follow ? 1 : 1 - (this.age - this.follow) / this.settle;
    const dx = soul.x - this.x;
    const dy = soul.y - this.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.5) {
      const step = Math.min(d, this.speed * slow * dt);
      this.x += (dx / d) * step;
      this.y += (dy / d) * step;
    }
    const half = this.size / 2;
    const b = this.box;
    this.x = clampTo(this.x, b.x + half, b.x + b.w - half);
    this.y = clampTo(this.y, b.y + half, b.y + b.h - half);
  }

  update(dt) {
    this.age += dt;
    if (!this.landed && this.age >= this.landAt) {
      this.landed = true;
      this.onLand?.(this);
    }
  }

  isGone() { return this.age > this.landAt + this.stay + 0.35; }

  edgeDistance(px, py) {
    const t = this.age - this.landAt;
    if (t < 0 || t > this.stay) return Infinity;
    if (this.ball) return Math.hypot(px - this.x, py - this.y) - this.size / 2;
    const dx = Math.max(Math.abs(px - this.x) - this.size / 2, 0);
    const dy = Math.max(Math.abs(py - this.y) - this.size / 2, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const t = this.age - this.landAt;
    const half = this.size / 2;
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    ctx.save();
    if (t < 0) {
      // The shadow: soft while it follows, darker and darker as it waits.
      const dark = this.age < this.follow + this.settle ? 0.22 : 0.22 + 0.5 * ((this.age - this.follow - this.settle) / this.warn);
      const grow = 0.7 + 0.3 * Math.min(1, this.age / 0.4);
      ctx.fillStyle = `rgba(10, 10, 16, ${dark.toFixed(3)})`;
      ctx.beginPath();
      if (this.ball) ctx.arc(x, y, half * grow, 0, Math.PI * 2);
      else ctx.ellipse(x, y, half * grow, half * grow * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const lift = t > this.stay ? ease((t - this.stay) / 0.3) : 0;
    const drop = t < 0.06 ? 1 - t / 0.06 : 0;
    ctx.globalAlpha = 1 - lift;
    const yy = y - Math.round((drop + lift) * 12);
    if (this.ball) {
      drawBall(ctx, x, yy, half, this.age * 2);
      ctx.restore();
      return;
    }
    // Seen from above: grey stone, a ring of carved mane curls, moss on its back, the nest with the sparrow.
    ctx.fillStyle = STONE.k;
    ctx.fillRect(x - half - 1, yy - half - 1, this.size + 2, this.size + 2);
    ctx.fillStyle = STONE[3];
    ctx.fillRect(x - half, yy - half, this.size, this.size);
    ctx.fillStyle = STONE[2];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillRect(Math.round(x + Math.cos(a) * half * 0.62) - 2, Math.round(yy + Math.sin(a) * half * 0.62) - 2, 4, 4);
    }
    ctx.fillStyle = STONE[4];
    ctx.fillRect(x - half + 2, yy - half + 2, this.size - 4, 2);
    ctx.fillStyle = STONE.M;
    ctx.fillRect(x - 4, yy - 2, 9, 5);
    ctx.fillStyle = STONE.n;
    ctx.fillRect(x - 3, yy - 2, 4, 2);
    ctx.fillStyle = '#5c3e22';
    ctx.fillRect(x - 2, yy - half + 3, 5, 3);
    ctx.fillStyle = '#c48a4c';
    ctx.fillRect(x - 1, yy - half + 2, 2, 2);
    ctx.restore();
  }
}

// Moss tufts shaken off where it lands, bouncing away off the box's walls.
function mossBurst(Shot, bullets, x, y, n = 4) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * 2.4;
    bullets.push(new Shot({ x, y, vx: Math.cos(a) * 44, vy: Math.sin(a) * 52, gravity: 150, art: 'twMoss', life: 1.6, bounce: true }));
  }
}

// The gate's red post, dropped in: its shadow on the floor first, then it stands as a wall, then lifts.
export class Post {
  constructor({ x, w = 6, box, warn = 0.9, stay = 2.4 }) {
    Object.assign(this, { x, w, box, warn, stay });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.stay + 0.35; }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0 || t > this.stay) return Infinity;
    const b = this.box;
    const dx = Math.max(Math.abs(px - this.x) - this.w / 2, 0);
    const dy = Math.max(b.y - py, 0, py - (b.y + b.h));
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    const x = Math.round(this.x - this.w / 2);
    const t = this.age - this.warn;
    ctx.save();
    if (t < 0) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.6;
      ctx.fillStyle = '#1a0c0c';
      ctx.fillRect(x - 1, b.y + b.h - 3, this.w + 2, 3);
      ctx.fillRect(x, b.y, this.w, 2);
      ctx.restore();
      return;
    }
    const lift = t > this.stay ? ease((t - this.stay) / 0.3) : 0;
    const drop = t < 0.08 ? 1 - t / 0.08 : 0;
    const top = b.y - 6 - Math.round((drop + lift) * (b.h + 6));
    ctx.fillStyle = '#2a0c0a';
    ctx.fillRect(x - 1, top, this.w + 2, b.y + b.h - top);
    ctx.fillStyle = STONE.R;
    ctx.fillRect(x, top, this.w, b.y + b.h - top);
    ctx.fillStyle = STONE.o;
    ctx.fillRect(x + 1, top, 1, b.y + b.h - top);
    ctx.fillStyle = STONE.r;
    ctx.fillRect(x + this.w - 2, top, 1, b.y + b.h - top);
    // The black foot of the post.
    ctx.fillStyle = STONE.k;
    ctx.fillRect(x - 1, b.y + b.h - 5, this.w + 2, 5);
    ctx.restore();
  }
}

// The crossbeam, sliding down between two posts and shutting that bay from the top.
class Beam {
  constructor({ x0, x1, box, warn = 0.9, slide = 0.6, stay = 1.8 }) {
    Object.assign(this, { x0, x1, box, warn, slide, stay });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  get depth() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    const b = this.box;
    const k = t < this.slide ? ease(t / this.slide) : t < this.slide + this.stay ? 1 : 1 - ease((t - this.slide - this.stay) / 0.3);
    return b.h * k;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.slide + this.stay + 0.35; }

  edgeDistance(px, py) {
    const d = this.depth;
    if (d < 3 || this.age - this.warn > this.slide + this.stay) return Infinity;
    const b = this.box;
    const dx = Math.max(this.x0 - px, 0, px - this.x1);
    const dy = Math.max(b.y - py, 0, py - (b.y + d));
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    const x = Math.round(this.x0);
    const w = Math.round(this.x1 - this.x0);
    ctx.save();
    if (this.age < this.warn) {
      // Its shadow across the bay, blinking: get out of this one.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.2 : 0.45;
      ctx.fillStyle = '#3a0c0c';
      ctx.fillRect(x, b.y, w, b.h);
      ctx.restore();
      return;
    }
    const d = Math.round(this.depth);
    // The shade it pushes down, and the beam itself at its foot.
    ctx.fillStyle = 'rgba(40, 10, 10, 0.75)';
    ctx.fillRect(x, b.y, w, Math.max(0, d - 6));
    ctx.fillStyle = '#2a0c0a';
    ctx.fillRect(x - 1, b.y + d - 7, w + 2, 7);
    ctx.fillStyle = STONE.R;
    ctx.fillRect(x, b.y + d - 6, w, 5);
    ctx.fillStyle = STONE.o;
    ctx.fillRect(x, b.y + d - 6, w, 1);
    ctx.restore();
  }
}

// A row of curls falling from the top, one gap in each bay given ([from, to] pairs); or a band across.
function curlRow(Shot, bullets, box, { y, gaps, gap = 12, vy = 50, life = 3 }) {
  for (let x = box.x + 3; x < box.x + box.w; x += 7) {
    if (gaps.some((g) => Math.abs(x - g) < gap / 2)) continue;
    bullets.push(new Shot({ x, y, vy, art: 'twCurl', life }));
  }
}

// A band of curls rolling across from the right (the loud one's roar), with one gap (or none: gapY null).
function band(Shot, bullets, box, { gapY, gap = 20, speed = 48, out = [] }) {
  const x = box.x + box.w + 4;
  const life = (box.w + 16) / speed;
  for (let y = box.y + 3; y < box.y + box.h; y += 7) {
    if (gapY !== null && Math.abs(y - gapY) < gap / 2) continue;
    const shot = new Shot({ x, y, vx: -speed, art: 'twCurl', life });
    bullets.push(shot);
    out.push(shot);
  }
  sfx('whoosh');
}

// ---------------------------------------------------------------- (draft, 8 Dec 2026) the second set
// Patrick: "stone guys pretty boring and easy attacks". The loud one is loud and quick (its collar bell, its
// roar, its ball); the quiet one is slow and silent (a lintel sweeping down without a sound, little stone heads
// that only move while you do); and the two together get harder as their bars go down (`tier`, read off the
// density each phase hands them: about 0.7 in MANNERS (the lighter twin about 0.45), 0.85 in BAD MANNERS, 1 AS ONE).
// (8 Dec 2026, second pass: "way too easy") MANNERS' lead twin now starts about halfway up. (draft)
export const tier = (density) => clampTo((density - 1.4) / 1.9, 0, 1);
const TAU = Math.PI * 2;

// The loud one's collar bell, rung: gold with a dark slit.
defineBulletArt('twBell', {
  frames: [['.oo.', 'oGOo', 'oOOo', 'OOOO', '.rr.'], ['.oo.', 'oOGo', 'oOOo', 'OOOO', '..rr']],
  palette: { o: '#7c5214', O: '#c8962e', G: '#f4dc84', r: '#3a2410' },
  radius: 2,
  frameSeconds: 0.1,
});
// A red tassel off its rope collar, swinging down.
defineBulletArt('twTassel', {
  frames: [['.O.', 'RRR', 'RrR', 'RrR', '.r.']],
  palette: { O: '#c8962e', R: '#b4342c', r: '#6e1a1c' },
  radius: 1.6,
});
// One of the quiet one's little stone heads: a lion-dog's face, mouth shut, one gold eye. It only moves while you
// do.
defineBulletArt('twHead', {
  frames: [['.3333.', '344443', '4e4443', '444443', '24..43', '.2222.']],
  palette: { ...STONE, e: '#e6bf52' },
  radius: 2.6,
});
// The same head sat still and gone to plain stone (harmless, crumbling).
defineBulletArt('twHeadStill', {
  frames: [['.2222.', '233332', '343332', '333332', '23..32', '.2222.']],
  palette: STONE,
  radius: 2,
  rim: false,
});

// The quiet one's lintel: a carved stone beam hung with its red rope, sliding silently down (or up) the box with
// one gap in it, gold bells at the gap's edges. Its way is shown first: a faint beam where it starts.
class Lintel {
  constructor({ box, gapX, gap = 24, from = 'top', time = 3.2, warn = 0.7 }) {
    Object.assign(this, { box, gapX, gap, from, time, warn });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.half = 3.5;
  }

  get y() {
    const b = this.box;
    const k = clampTo((this.age - this.warn) / this.time, 0, 1);
    const top = b.y - this.half;
    const bottom = b.y + b.h + this.half;
    return this.from === 'top' ? top + (bottom - top) * k : bottom - (bottom - top) * k;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.time + 0.1; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    if (Math.abs(px - this.gapX) < this.gap / 2) return Infinity;
    return Math.max(0, Math.abs(py - this.y) - this.half);
  }

  draw(ctx) {
    const b = this.box;
    const y = Math.round(this.y);
    const g0 = Math.round(this.gapX - this.gap / 2);
    const g1 = Math.round(this.gapX + this.gap / 2);
    ctx.save();
    if (this.age < this.warn) ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.55;
    const piece = (x0, x1) => {
      if (x1 <= x0) return;
      ctx.fillStyle = STONE.k;
      ctx.fillRect(x0, y - 4, x1 - x0, 8);
      ctx.fillStyle = STONE[3];
      ctx.fillRect(x0, y - 3, x1 - x0, 6);
      ctx.fillStyle = STONE[4];
      ctx.fillRect(x0, y - 3, x1 - x0, 1);
      // the red rope along it, twisted
      ctx.fillStyle = '#b4342c';
      ctx.fillRect(x0, y, x1 - x0, 2);
      ctx.fillStyle = '#6e1a1c';
      for (let x = x0 + ((y + 400) % 3); x < x1; x += 3) ctx.fillRect(x, y + 1, 1, 1);
    };
    piece(b.x, g0);
    piece(g1, b.x + b.w);
    // gold bells at the gap's edges, so the way through is easy to read
    ctx.fillStyle = '#c8962e';
    if (g0 > b.x) ctx.fillRect(g0 - 2, y + 3, 2, 3);
    if (g1 < b.x + b.w) ctx.fillRect(g1, y + 3, 2, 3);
    ctx.restore();
  }
}

// The little stone heads: each one sits at the box's edge, faint, then steps toward you only while you're moving
// (as far as you move, a share of it), and stands still while you do. After its time it sits for good and crumbles.
function creepHeads(Shot) {
  const heads = [];
  let last = null;
  return {
    heads,
    add(bullets, x, y, life, warn = 0.6) {
      const shot = new Shot({ x, y, art: 'twHead', warn, life });
      shot.creep = true;
      heads.push(shot);
      bullets.push(shot);
      return shot;
    },
    // `share` of each step you take, they take toward you.
    step(soul, share) {
      const moved = last ? Math.hypot(soul.x - last.x, soul.y - last.y) : 0;
      last = { x: soul.x, y: soul.y };
      for (const h of heads) {
        if (h.age < h.warn || h.age > h.warn + h.life) continue;
        const dx = soul.x - h.x;
        const dy = soul.y - h.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.5 || moved <= 0) continue;
        const s = Math.min(d, moved * share);
        h.x += (dx / d) * s;
        h.y += (dy / d) * s;
      }
      for (let i = heads.length - 1; i >= 0; i--) if (heads[i].age > heads[i].warn + heads[i].life) heads.splice(i, 1);
    },
  };
}
// A head somewhere on the box's edge, not right beside you.
function edgeSpot(box, soul, rand) {
  for (let tries = 0; tries < 8; tries++) {
    const side = Math.floor(Math.random() * 4);
    const along = rand(0.1, 0.9);
    const x = side === 0 ? box.x + 4 : side === 1 ? box.x + box.w - 4 : box.x + box.w * along;
    const y = side === 2 ? box.y + 4 : side === 3 ? box.y + box.h - 4 : box.y + box.h * along;
    if (Math.hypot(x - soul.x, y - soul.y) > 34) return { x, y };
  }
  return { x: soul.x > box.x + box.w / 2 ? box.x + 4 : box.x + box.w - 4, y: soul.y > box.y + box.h / 2 ? box.y + 4 : box.y + box.h - 4 };
}
// A ring of the loud one's bells from just outside a corner of the box, with a gap set to one side of you.
function bellRing(Shot, bullets, box, soul, rand, { top, speed, n = 64, gap = 10, shift = 0 }) {
  const ox = box.x + box.w + 6;
  const oy = top ? box.y - 6 : box.y + box.h + 6;
  const toSoul = Math.atan2(soul.y - oy, soul.x - ox);
  const off = (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 0.55) + shift;
  ring(Shot, bullets, { x: ox, y: oy, n, speed, art: 'twBell', gapAt: toSoul + off, gap, life: 3.4 });
  return toSoul + off;
}

// (draft, 8 Dec 2026) The quiet one's ball rolled straight at you from an edge (twinRoll, twinSitRoll): its way
// dotted first (warn), then it rolls, bounces off the walls `bounces` times, and rolls out. Moss off behind it.
class RollBall {
  constructor({ box, soul, side, speed, bounces = 1, warn = 0.7, r = 5, rand }) {
    Object.assign(this, { box, speed, bounces, warn, r });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.spin = 0;
    this.out = false;
    const b = box;
    const along = rand(0.15, 0.85);
    this.x = side === 0 ? b.x + r : side === 1 ? b.x + b.w - r : b.x + b.w * along;
    this.y = side === 2 ? b.y + r : side === 3 ? b.y + b.h - r : b.y + b.h * along;
    const tx = soul.x + rand(-6, 6);
    const ty = soul.y + rand(-6, 6);
    let a = Math.atan2(ty - this.y, tx - this.x);
    if (Math.hypot(tx - this.x, ty - this.y) < 12) a = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2;
    this.vx = Math.cos(a) * speed;
    this.vy = Math.sin(a) * speed;
    this.left = bounces;
    this.mossAt = 0.25;
    // Its way, worked out now and shown dotted while it waits.
    this.path = [];
    let px = this.x; let py = this.y; let vx = this.vx; let vy = this.vy; let left = bounces;
    for (let s = 0; s < 240; s++) {
      px += vx / 60; py += vy / 60;
      const hitX = px < b.x + r || px > b.x + b.w - r;
      const hitY = py < b.y + r || py > b.y + b.h - r;
      if ((hitX || hitY) && left > 0) { if (hitX) vx = -vx; if (hitY) vy = -vy; left--; }
      else if (hitX || hitY) break;
      if (s % 4 === 0) this.path.push([px, py]);
    }
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.warn) return;
    const b = this.box;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.spin += (this.speed / this.r) * dt;
    const hitX = this.x < b.x + this.r || this.x > b.x + b.w - this.r;
    const hitY = this.y < b.y + this.r || this.y > b.y + b.h - this.r;
    if ((hitX || hitY) && this.left > 0) {
      if (hitX) { this.vx = -this.vx; this.x = clampTo(this.x, b.x + this.r, b.x + b.w - this.r); }
      if (hitY) { this.vy = -this.vy; this.y = clampTo(this.y, b.y + this.r, b.y + b.h - this.r); }
      this.left--;
    }
    if (this.x < b.x - 12 || this.x > b.x + b.w + 12 || this.y < b.y - 12 || this.y > b.y + b.h + 12) this.out = true;
  }

  isGone() { return this.out || this.age > this.warn + 6; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    if (this.age < this.warn) {
      ctx.save();
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.8;
      ctx.fillStyle = STONE[5];
      for (const [px, py] of this.path) ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      ctx.restore();
      drawBall(ctx, this.x, this.y, this.r, 0, Math.floor(this.age * 10) % 2 ? 0.5 : 0.9);
      return;
    }
    drawBall(ctx, this.x, this.y, this.r, this.spin, 1);
  }
}

// Moss off behind each real ball, drifting slowly out to the sides of its way (done here, by the attack, never in
// the ball's own step: the dodging bot steps copies of the bullets ahead to look).
function shedMoss(Shot, bullets, balls) {
  for (const b of balls) {
    if (b.out || b.age < b.warn || b.age - b.warn < b.mossAt) continue;
    b.mossAt += 0.42;
    const n = Math.hypot(b.vx, b.vy) || 1;
    const side = Math.random() < 0.5 ? -1 : 1;
    bullets.push(new Shot({ x: b.x, y: b.y, vx: (-b.vy / n) * 16 * side, vy: (b.vx / n) * 16 * side, art: 'twMoss', life: 2.4 }));
  }
  for (let i = balls.length - 1; i >= 0; i--) if (balls[i].isGone()) balls.splice(i, 1);
}

export const GATE_TWINS_ATTACKS = {
  // (draft, 8 Dec 2026) THE BELL ON ITS COLLAR (the loud one): it shakes its head and the bell rings, again and
  // again, quicker each bar: rings of gold bells from the top-right and bottom-right corners in turn, each with
  // its gap a little to one side of you, so you always have to step. Its red tassels swing loose and drift down.
  // Higher up the fight, some rings ring twice (a second ring right behind, its gap nudged along).
  twinBell(box, density, { Shot, rand }) {
    const k = tier(density);
    const END = 10.4;
    const speed = 46 + 16 * k;
    let t = 0;
    let next = 0.5;
    let i = 0;
    let echo = null;
    let tassel = 1.2;
    return {
      duration: END + 2.4,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (t >= next && next < END) {
          const top = i % 2 === 0;
          const gapAt = bellRing(Shot, bullets, box, soul, rand, { top, speed });
          sfx('bell');
          if (k > 0.4 && i % 3 === 2) echo = { at: t + 0.32, top, gapAt };
          i++;
          next += Math.max(BEAT * 1.6, BEAT * (3 - 1.2 * k) - i * 0.03);
        }
        if (echo && t >= echo.at) {
          const ox = box.x + box.w + 6;
          const oy = echo.top ? box.y - 6 : box.y + box.h + 6;
          ring(Shot, bullets, { x: ox, y: oy, n: 64, speed, art: 'twBell', gapAt: echo.gapAt + (Math.random() < 0.5 ? -0.2 : 0.2), gap: 10, life: 3.4 });
          echo = null;
        }
        while (t >= tassel && tassel < END) {
          const x = rand(box.x + 6, box.x + box.w - 6);
          bullets.push(new Shot({ x, y: box.y - 4, vy: 20 + 8 * k, art: 'twTassel', life: 5, wobble: { amplitude: 4, frequency: rand(2.5, 3.5) } }));
          tassel += 1.4 - 0.4 * k;
        }
      },
    };
  },

  // (draft, 8 Dec 2026) NOT WHILE YOU'RE LOOKING (the quiet one): not a sound. Little stone heads come up at the
  // edges of the box and step toward you only while you move; stand still and so do they. But its lintel slides
  // down the box (then up, then down) with one gap, so you have to move to get through it, and every step you
  // take, they take some of. Each head sits for good after a while and crumbles; new ones come.
  twinCreep(box, density, { Shot, rand }) {
    const k = tier(density);
    const creep = creepHeads(Shot);
    const SWEEPS = 3;
    const SWEEP = 3.4 - 0.5 * k;
    const share = 0.42 + 0.2 * k;
    const most = 3 + Math.round(2 * k);
    let t = 0;
    let made = 0;
    let headAt = 0.3;
    let lastGap = box.x + box.w / 2;
    const end = 0.4 + SWEEPS * SWEEP + 0.4;
    return {
      duration: end + 0.6,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < SWEEPS && t >= 0.4 + made * SWEEP) {
          // The gap well away from the last one, so you cross the box for it.
          let gapX = rand(box.x + 16, box.x + box.w - 16);
          if (Math.abs(gapX - lastGap) < 26) gapX = lastGap < box.x + box.w / 2 ? box.x + box.w - 16 - rand(0, 10) : box.x + 16 + rand(0, 10);
          lastGap = gapX;
          bullets.push(new Lintel({ box, gapX, gap: 24 - 3 * k, from: made % 2 ? 'bottom' : 'top', time: SWEEP - 0.7, warn: 0.7 }));
          made++;
        }
        while (t >= headAt && headAt < end - 1.2) {
          if (creep.heads.length < most) {
            const p = edgeSpot(box, soul, rand);
            creep.add(bullets, p.x, p.y, rand(4.2, 5.2));
          }
          headAt += 1.1 - 0.3 * k;
        }
        const before = creep.heads.slice();
        creep.step(soul, share);
        // Sat for good: it goes to plain stone a moment and crumbles to moss, which rolls a little away from you.
        for (const h of before) {
          if (creep.heads.includes(h)) continue;
          bullets.push(new Shot({ x: h.x, y: h.y, art: 'twHeadStill', life: 0.5, harmless: true }));
          sfx('crumble');
        }
      },
    };
  },

  // (draft, 8 Dec 2026) A AND UN (together, at once: the loud one's `team`). Call and answer: on the beat the loud
  // one roars a band of curls across from the right (one gap), and between the roars the quiet one's stone heads
  // creep in, moving only while you move. The roar makes you move; every move feeds the heads. Higher up the
  // fight: quicker roars, narrower gaps, more heads, and AS ONE the band comes from the left too, now and then.
  twinAUn(box, density, { Shot, rand }) {
    const k = tier(density);
    const creep = creepHeads(Shot);
    const ROARS = 6 + Math.round(k);
    const EVERY = BAR * (0.62 - 0.1 * k);
    const speed = 54 + 14 * k;
    const gap = 22 - 4 * k;
    const share = 0.35 + 0.2 * k;
    const most = 2 + Math.round(2 * k);
    let t = 0;
    let made = 0;
    let headAt = 0.5;
    let gy = box.y + box.h / 2;
    const end = 0.6 + ROARS * EVERY;
    return {
      duration: end + (box.w + 16) / speed + 0.3,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < ROARS && t >= 0.6 + made * EVERY) {
          gy = clampTo(gy + (Math.random() < 0.5 ? -1 : 1) * rand(16, 28), box.y + gap / 2 + 4, box.y + box.h - gap / 2 - 4);
          const fromLeft = k > 0.8 && made % 3 === 2;
          const out = [];
          band(Shot, bullets, box, { gapY: gy, gap, speed, out });
          if (fromLeft) for (const s of out) { s.x = box.x - 4; s.vx = speed; }
          made++;
        }
        while (t >= headAt && headAt < end) {
          if (creep.heads.length < most) {
            const p = edgeSpot(box, soul, rand);
            creep.add(bullets, p.x, p.y, rand(3.6, 4.6));
          }
          headAt += 1.3 - 0.3 * k;
        }
        const before = creep.heads.slice();
        creep.step(soul, share);
        for (const h of before) if (!creep.heads.includes(h)) bullets.push(new Shot({ x: h.x, y: h.y, art: 'twHeadStill', life: 0.5, harmless: true }));
      },
    };
  },

  // ROAR (the loud one): five bands of curls with a gap each, stepping up and down; the last two as a pair with
  // their gaps apart. Each knocks blossom off the gate, which drifts back the other way.
  twinRoar(box, density, { Shot, rand }) {
    const h = heat(density);
    // (8 Dec 2026) Tighter and quicker as their bars go down (tier). (draft)
    const k = tier(density);
    const gap = 21 - 4 * h - 1.5 * k;
    const speed = 50 + 10 * h + 6 * k;
    const times = [0.5, 2.2, 3.9, 5.6, 7.3, 9.0, 9.0 + BAR * 0.42];
    const gaps = [];
    let gy = box.y + box.h / 2 + rand(-12, 12);
    for (let i = 0; i < times.length; i++) {
      if (i === times.length - 1) gy = gaps[i - 1] + (gaps[i - 1] > box.y + box.h / 2 ? -32 : 32);
      else if (i > 0) gy += (Math.random() < 0.5 ? -1 : 1) * rand(14, 26);
      gy = clampTo(gy, box.y + gap / 2 + 4, box.y + box.h - gap / 2 - 4);
      gaps.push(gy);
    }
    let t = 0;
    let made = 0;
    const bands = [];
    return {
      duration: times[times.length - 1] + (box.w + 16) / speed + 0.3,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < times.length && t >= times[made]) {
          const out = [];
          band(Shot, bullets, box, { gapY: gaps[made], gap, speed, out });
          bands.push({ out, petals: false, at: t });
          made++;
        }
        // Halfway across, each band knocks the blossom loose: petals drifting back to the right.
        for (const b of bands) {
          if (b.petals || t - b.at < 0.9) continue;
          b.petals = true;
          const x = b.out[0]?.x ?? box.x + box.w / 2;
          const n = 2 + Math.round(h * 1.5);
          for (let i = 0; i < n; i++) {
            let y = rand(box.y + 6, box.y + box.h - 6);
            if (Math.abs(y - soul.y) < 10) y = clampTo(y + 20 * Math.sign(y - soul.y || 1), box.y + 6, box.y + box.h - 6);
            bullets.push(new Shot({ x: x + 5, y, vx: rand(14, 22), vy: rand(-4, 4), art: 'twPetal', life: 5, wobble: { amplitude: 3, frequency: rand(3, 5) } }));
          }
        }
      },
    };
  },

  // PAWS IN TURN (either): cracks where a paw will land, left half, right half, on the beat; it stamps down and
  // grit runs out along the floor. Quicker in the middle; the last three come two at a time, one clear column.
  twinPaws(box, density, { Shot }) {
    const h = heat(density);
    const half = box.w / 2;
    const third = box.w / 3;
    const plan = [];
    let at = 0.4;
    let side = Math.random() < 0.5 ? 0 : 1;
    for (let i = 0; i < 3; i++) { plan.push({ at, cols: [[box.x + side * half, half]], warn: 0.72, stay: 0.4 }); side = 1 - side; at += BAR * 0.75; }
    for (let i = 0; i < 4; i++) { plan.push({ at, cols: [[box.x + side * half, half]], warn: 0.74 - 0.08 * h, stay: 0.3 }); side = 1 - side; at += BEAT * 2; }
    let clear = Math.floor(Math.random() * 3);
    for (let i = 0; i < 3; i++) {
      at += 0.15;
      plan.push({ at, cols: [0, 1, 2].filter((c) => c !== clear).map((c) => [box.x + c * third, third]), warn: 0.85, stay: 0.35 });
      clear = (clear + 1 + Math.floor(Math.random() * 2)) % 3;
      at += BAR * 0.75;
    }
    let t = 0;
    let made = 0;
    return {
      duration: at + 0.4,
      update: (dt, bullets) => {
        t += realDt(dt, density);
        while (made < plan.length && t >= plan[made].at) {
          const step = plan[made++];
          for (const [x, w] of step.cols) {
            bullets.push(new Paw({
              x, w, box, warn: step.warn, stay: step.stay,
              onSlam: (paw) => {
                sfx('thud');
                if (paw.x > box.x + 2) ripple(Shot, bullets, box, paw.x, -1, 2 + Math.round(h));
                if (paw.x + paw.w < box.x + box.w - 2) ripple(Shot, bullets, box, paw.x + paw.w, 1, 2 + Math.round(h));
              },
            }));
          }
        }
      },
    };
  },

  // THE STONE BALLS (the loud one): both balls bouncing round in heavy arcs, their first bounce shown dotted
  // while they wait. When they meet: CLACK, a ring of grit with a gap.
  twinBalls(box, density, { Shot, rand }) {
    const h = heat(density);
    let t = 0;
    const balls = [];
    let clackAt = -9;
    const ROLL_OUT = 9.6;
    const add = (fromRight) => {
      const ball = new Ball({
        x: fromRight ? box.x + box.w - 8 : box.x + 8,
        y: box.y + 8,
        vx: (fromRight ? -1 : 1) * (32 + 10 * h + 14 * tier(density)),
        bounceV: rand(112, 126),
        warn: 0.85,
        life: ROLL_OUT + 3,
        box,
      });
      ball.onBounce = () => sfx('thud');
      balls.push(ball);
      return ball;
    };
    // (8 Dec 2026) From BAD MANNERS on, the quiet one's ball rolls in too, late. (draft)
    const plan = [[0.4, true], [3.2, false], [6.2, true], ...(tier(density) > 0.5 ? [[7.6, false]] : [])];
    let made = 0;
    return {
      duration: ROLL_OUT + 1.6,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < plan.length && t >= plan[made][0]) bullets.push(add(plan[made++][1]));
        if (t >= ROLL_OUT) for (const b of balls) b.walls = false;
        const pair = balls.filter((b) => b.active).slice(-2);
        if (pair.length === 2 && t - clackAt > 0.7) {
          const [a, b] = pair;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < a.r + b.r) {
            clackAt = t;
            [a.vx, b.vx] = [b.vx, a.vx];
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const toSoul = Math.atan2(soul.y - my, soul.x - mx) + rand(-0.6, 0.6);
            ring(Shot, bullets, { x: mx, y: my, n: 12 + Math.round(h * 2), speed: 52, art: 'twGrit', gapAt: toSoul, gap: 4, life: 2.6 });
            sfx('clack');
          }
        }
      },
    };
  },

  // IT SITS (the quiet one), (draft, 8 Dec 2026) made harder (Patrick: "way too easy"): no sound, no crack, only
  // shadows. Each drop is two: one following you, one sliding to where you're heading (it reads which way you're
  // going), and its ball's shadow comes too from the second drop on. They slow, stop and darken (the warning),
  // then the quiet one comes down, whole, and stays a beat as a wall; moss bounces off. Quicker as the bars go down.
  twinCrush(box, density, { Shot }) {
    const h = heat(density);
    const k = tier(density);
    const EVERY = 1.75 - 0.35 * k;
    const DROPS = 6 + Math.round(k);
    let t = 0;
    let made = 0;
    const live = [];
    let prev = null;
    let vel = { x: 0, y: 0 };
    return {
      duration: 0.3 + DROPS * EVERY + 1.1,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        // A landing's moss and grit, read off the real shadows here (never from inside their own step: the dodging
        // bot steps copies of them ahead to look, and those copies land too).
        for (const c of live) {
          if (!c.landed || c.burst || c.ball) continue;
          c.burst = true;
          sfx('thud');
          mossBurst(Shot, bullets, c.x, c.y - c.size / 2, 2 + Math.round(h));
          if (c.target === 'soul') ring(Shot, bullets, { x: c.x, y: c.y, n: 20 + Math.round(4 * k), speed: 44 + 10 * k, art: 'twGrit', gapAt: Math.random() * TAU, gap: 6, life: 2.4 });
        }
        // Which way you're going (smoothed), so the second shadow can get there first.
        if (prev && real > 0) {
          vel.x += ((soul.x - prev.x) / real - vel.x) * Math.min(1, real * 6);
          vel.y += ((soul.y - prev.y) / real - vel.y) * Math.min(1, real * 6);
        }
        prev = { x: soul.x, y: soul.y };
        while (made < DROPS && t >= 0.3 + made * EVERY) {
          // The one that follows you also knocks a ring of grit off the stone as it lands (a gap in it).
          const near = new Crush({ x: soul.x, y: soul.y, box, size: 30 + 4 * k, speed: 62 + 12 * k, follow: 1.0, settle: 0.2, warn: 0.42 - 0.06 * k });
          near.target = 'soul';
          const ahead = new Crush({ x: soul.x, y: soul.y, box, size: 26 + 4 * k, speed: 70 + 12 * k, follow: 0.9, settle: 0.25, warn: 0.5 - 0.06 * k, stay: 0.45 });
          ahead.target = 'lead';
          bullets.push(near, ahead);
          live.push(near, ahead);
          if (made >= 1) {
            const ball = new Crush({
              x: clampTo(soul.x + (soul.x > box.x + box.w / 2 ? -30 : 30), box.x + 8, box.x + box.w - 8), y: soul.y, box,
              size: 14, ball: true, speed: 34 + 8 * k, follow: 1.3, settle: 0.2, warn: 0.45,
              onLand: () => sfx('clack'),
            });
            ball.target = 'soul';
            bullets.push(ball);
            live.push(ball);
          }
          made++;
        }
        // The leading shadow aims 0.7 s ahead of you, kept off the follower's spot so they're two places.
        const lead = { x: clampTo(soul.x + vel.x * 0.7, box.x, box.x + box.w), y: clampTo(soul.y + vel.y * 0.7, box.y, box.y + box.h) };
        for (const c of live) c.steer(real, c.target === 'lead' ? lead : soul);
        for (let i = live.length - 1; i >= 0; i--) if (live[i].isGone()) live.splice(i, 1);
      },
    };
  },

  // ITS BALL, ROLLING (the quiet one), (draft, 8 Dec 2026) reworked: no more lap round the edge. Its stone ball
  // rolls in from an edge, aimed where you are, its way dotted first; it bounces off the walls and comes back, and
  // leaves when its bounces are spent. From the third, they come in pairs from opposite sides, crossing. Moss
  // drops off behind each one. Quicker and more bounces as the bars go down.
  twinRoll(box, density, { Shot, rand }) {
    const k = tier(density);
    const ROLLS = 7;
    const EVERY = 1.45 - 0.25 * k;
    const speed = 74 + 18 * k;
    let t = 0;
    let made = 0;
    const balls = [];
    return {
      duration: 0.3 + ROLLS * EVERY + 2.2,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < ROLLS && t >= 0.3 + made * EVERY) {
          const pair = made >= 2 && made % 2 === 0;
          const side = Math.floor(Math.random() * 4);
          for (const s of pair ? [side, (side + 2) % 4] : [side]) {
            const ball = new RollBall({ box, soul, side: s, speed, bounces: 1 + Math.round(k), warn: 0.7, rand });
            bullets.push(ball);
            balls.push(ball);
          }
          sfx('creak');
          made++;
        }
        shedMoss(Shot, bullets, balls);
      },
    };
  },

  // (draft, 8 Dec 2026) SIT AND ROLL (together, at once: the loud one's `team`). The loud one bats its pierced
  // ball in from its side (the right), dotted first, off the walls and back; the quiet one's shadow follows you
  // the whole time and sits where it catches you. Dodge the ball and you walk into the shadow's reach.
  twinSitRoll(box, density, { Shot, rand }) {
    const k = tier(density);
    const ROLLS = 7 + Math.round(k);
    const EVERY = 1.3 - 0.25 * k;
    const SITS = 5 + Math.round(k);
    const SIT_EVERY = 1.9 - 0.3 * k;
    let t = 0;
    let rolled = 0;
    let sat = 0;
    const balls = [];
    const shadows = [];
    return {
      duration: Math.max(0.6 + ROLLS * EVERY + 1.6, 0.4 + SITS * SIT_EVERY + 1.4),
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        while (rolled < ROLLS && t >= 0.6 + rolled * EVERY) {
          const side = rolled % 3 === 2 ? (Math.random() < 0.5 ? 2 : 3) : 1;
          // AS ONE, every other roll comes as two: one from its side, one from the floor or the top.
          const sides = k > 0.95 && rolled % 2 === 1 ? [1, Math.random() < 0.5 ? 2 : 3] : [side];
          for (const sd of sides) {
            const ball = new RollBall({ box, soul, side: sd, speed: 84 + 14 * k, bounces: 1 + Math.round(k), warn: 0.65, rand });
            bullets.push(ball);
            balls.push(ball);
          }
          sfx('clack');
          rolled++;
        }
        while (sat < SITS && t >= 0.4 + sat * SIT_EVERY) {
          const c = new Crush({ x: soul.x, y: soul.y, box, size: 26 + 4 * k, speed: 56 + 10 * k, follow: 1.1, settle: 0.25, warn: 0.48, });
          bullets.push(c);
          shadows.push(c);
          sat++;
        }
        for (const c of shadows) c.steer(real, soul);
        for (const c of shadows) {
          if (!c.landed || c.burst) continue;
          c.burst = true;
          sfx('thud');
          mossBurst(Shot, bullets, c.x, c.y - c.size / 2, 3);
          ring(Shot, bullets, { x: c.x, y: c.y, n: 18 + Math.round(4 * k), speed: 44 + 10 * k, art: 'twGrit', gapAt: Math.random() * TAU, gap: 6, life: 2.4 });
        }
        shedMoss(Shot, bullets, balls);
      },
    };
  },

  // TOGETHER: THE LOUD ONE BATS ITS BALL UP, THE QUIET ONE COMES DOWN ON IT. Where it'll land shows as the quiet
  // one's shadow the moment it's batted; it lands, the quiet one sits on it: CRACK, a ring of grit with a gap.
  // The last time, both balls.
  twinToss(box, density, { Shot, rand }) {
    const h = heat(density);
    const EVERY = 2.2;
    const TOSSES = 5;
    const FLIGHT = 1.15;
    let t = 0;
    let made = 0;
    const toss = (bullets, soul, from) => {
      const lx = clampTo(soul.x + rand(-18, 18), box.x + 14, box.x + box.w - 14);
      const ly = clampTo(soul.y + rand(-14, 14), box.y + 16, box.y + box.h - 14);
      const sx = from > 0 ? box.x + box.w + 4 : box.x - 4;
      const sy = box.y + 10;
      const g = 160;
      const vx = (lx - sx) / FLIGHT;
      const vy = (ly - sy - 0.5 * g * FLIGHT * FLIGHT) / FLIGHT;
      const ball = new Shot({ x: sx, y: sy, vx, vy, gravity: g, art: 'twGrit', life: FLIGHT, harmless: true });
      ball.draw = function draw(ctx) { if (this.age < this.warn + this.life) drawBall(ctx, this.x, this.y, 5, this.age * 6); };
      bullets.push(ball);
      const crush = new Crush({
        x: lx, y: ly, box, size: 24, follow: 0, settle: 0, warn: FLIGHT, stay: 0.45, speed: 0,
        onLand: (c) => {
          sfx('clack');
          const toSoul = Math.atan2(soul.y - c.y, soul.x - c.x) + rand(-1.0, 1.0);
          ring(Shot, bullets, { x: c.x, y: c.y, n: 18 + Math.round(h * 4), speed: 56 + 10 * h, art: 'twGrit', gapAt: toSoul, gap: 3, life: 2.6 });
          mossBurst(Shot, bullets, c.x, c.y - 12, 2);
        },
      });
      bullets.push(crush);
      sfx('whoosh');
    };
    return {
      duration: 0.4 + TOSSES * EVERY + 1.4,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < TOSSES && t >= 0.4 + made * EVERY) {
          toss(bullets, soul, made % 2 ? -1 : 1);
          if (made === TOSSES - 1) toss(bullets, { x: box.x + box.w - (soul.x - box.x), y: soul.y }, made % 2 ? 1 : -1);
          made++;
        }
      },
    };
  },

  // TOGETHER: THE GATE POSTS. The quiet one drops the gate's red posts in as walls (three bays), and a crossbeam
  // shuts the bay you were in; then the loud one roars down through the bays that are left, or rolls its ball
  // down one. Posts lift and drop somewhere else, three times.
  twinPosts(box, density, { Shot, rand }) {
    const h = heat(density);
    const CYCLE = 3.6;
    const ROUNDS = 3;
    let t = 0;
    let made = 0;
    let rows = 0;
    const cycles = [];
    return {
      duration: 0.3 + ROUNDS * CYCLE + 0.5,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < ROUNDS && t >= 0.3 + made * CYCLE) {
          const p1 = box.x + box.w / 3 + rand(-5, 5);
          const p2 = box.x + (box.w * 2) / 3 + rand(-5, 5);
          const bays = [[box.x, p1 - 3], [p1 + 3, p2 - 3], [p2 + 3, box.x + box.w]];
          const shut = soul.x < p1 ? 0 : soul.x < p2 ? 1 : 2;
          bullets.push(new Post({ x: p1, box, warn: 0.9, stay: 2.4 }), new Post({ x: p2, box, warn: 0.9, stay: 2.4 }));
          bullets.push(new Beam({ x0: bays[shut][0], x1: bays[shut][1], box, warn: 0.9, slide: 0.55, stay: 1.75 }));
          cycles.push({ at: t, bays, shut, done: false, n: made });
          made++;
        }
        for (const c of cycles) {
          if (!c.thud && t - c.at >= 0.9) { c.thud = true; sfx('thud'); }
          if (c.done || t - c.at < 1.6) continue;
          c.done = true;
          const open = c.bays.filter((_, i) => i !== c.shut);
          if (c.n % 2 === 0 || h < 0.7) {
            // The roar comes down through the open bays: a row of curls with a gap in each.
            const gaps = open.map(([a, b]) => rand(a + 7, b - 7));
            curlRow(Shot, bullets, box, { y: box.y - 4, gaps, gap: 12 - 2 * h, vy: 52 + 8 * h, life: 2.4 });
            // And a second row behind it, its gaps moved over.
            curlRow(Shot, bullets, box, { y: box.y - 40, gaps: open.map(([a, b]) => rand(a + 7, b - 7)), gap: 12 - 2 * h, vy: 52 + 8 * h, life: 3.1 });
            rows++;
            sfx('whoosh');
          } else {
            // Its ball down the bay furthest from you, bouncing.
            const [a, b] = open.sort((x, y) => Math.abs((y[0] + y[1]) / 2 - soul.x) - Math.abs((x[0] + x[1]) / 2 - soul.x))[0];
            const ball = new Ball({ x: (a + b) / 2, y: box.y + 6, vx: 0, bounceV: 105, warn: 0.5, life: 1.6, box: { x: a, y: box.y, w: b - a, h: box.h } });
            bullets.push(ball);
          }
        }
      },
    };
  },

  // AS ONE: the loud one's roar in bands with no gap at all; the quiet one makes a patch of quiet where the
  // curls fade out, drifting slowly. Live in it. Then it goes dark (the quiet one is about to sit in it) and a
  // new patch opens on the other side; the roar takes a breath for you to cross.
  twinAsOne(box, density, { Shot, rand }) {
    const h = heat(density);
    const R = 19;
    const LIVE = 2.4;
    const DARK = 0.6;
    const CYCLES = 3;
    const CYCLE = LIVE + DARK + 0.4;
    const speed = 52 + 6 * h;
    const curls = [];
    const patches = [];
    let t = 0;
    let nextBand = 0.9;
    let made = 0;
    let marker = null;
    const patchAt = (x, y) => ({ x, y, vx: rand(-1, 1) * 14, vy: rand(-1, 1) * 10, born: t, dark: false, sat: false });
    return {
      duration: 0.4 + CYCLES * CYCLE + 1.2,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        if (!marker) {
          marker = { dmg: null, grazed: true, harmless: true, update() {}, isGone: () => t > 0.4 + CYCLES * CYCLE + 1, edgeDistance: () => Infinity, draw: (ctx) => drawQuietPatches(ctx, patches) };
          bullets.push(marker);
        }
        while (made < CYCLES && t >= 0.4 + made * CYCLE) {
          const prev = patches.at(-1);
          let x = soul.x;
          let y = soul.y;
          if (prev) {
            x = prev.x < box.x + box.w / 2 ? box.x + box.w - R - 4 : box.x + R + 4;
            y = clampTo(prev.y + rand(-16, 16), box.y + R, box.y + box.h - R);
          }
          patches.push(patchAt(clampTo(x, box.x + R, box.x + box.w - R), clampTo(y, box.y + R, box.y + box.h - R)));
          made++;
        }
        // The patches drift, then go dark, then the quiet one sits there.
        for (const p of patches) {
          const age = t - p.born;
          if (age < LIVE) {
            p.x += p.vx * real;
            p.y += p.vy * real;
            if (p.x < box.x + R || p.x > box.x + box.w - R) p.vx = -p.vx;
            if (p.y < box.y + R || p.y > box.y + box.h - R) p.vy = -p.vy;
            p.x = clampTo(p.x, box.x + R, box.x + box.w - R);
            p.y = clampTo(p.y, box.y + R, box.y + box.h - R);
          } else if (!p.dark) {
            p.dark = true;
            bullets.push(new Crush({ x: p.x, y: p.y, box, size: 30, follow: 0, settle: 0, warn: DARK, stay: 0.5, speed: 0, onLand: (c) => { sfx('thud'); mossBurst(Shot, bullets, c.x, c.y - 14, 3); } }));
          }
        }
        // The roar: a band every so often, none while a patch is going dark (its breath).
        const breathing = patches.some((p) => t - p.born >= LIVE - 0.5 && t - p.born < LIVE + DARK + 0.3);
        if (t >= nextBand && t < 0.4 + CYCLES * CYCLE - 0.3) {
          nextBand = t + 0.62 - 0.06 * h;
          if (!breathing) band(Shot, bullets, box, { gapY: null, speed, out: curls });
        }
        // Inside a live patch, a curl is quiet: faint, and it can't hurt.
        for (const c of curls) {
          const quiet = patches.some((p) => t - p.born < LIVE + DARK && Math.hypot(c.x - p.x, c.y - p.y) < R);
          if (quiet !== Boolean(c.quiet)) {
            c.quiet = quiet;
            c.harmless = quiet;
            c.art = quiet ? faintArt() : curlArt();
          }
        }
        for (let i = curls.length - 1; i >= 0; i--) if (curls[i].x < box.x - 30) curls.splice(i, 1);
      },
    };
  },

  // AS ONE: their paws stamping in mirrored pairs, the outside two (the middle's clear) then the inside two
  // (the edges are clear); the grit from both meets in the middle and clacks.
  twinPairStamp(box, density, { Shot }) {
    const h = heat(density);
    // (8 Dec 2026, second pass) More stamps, quicker, and more grit off each. (draft)
    const k = tier(density);
    const STAMPS = 9 + Math.round(2 * k);
    const EVERY = BAR * (0.75 - 0.15 * k);
    let t = 0;
    let made = 0;
    return {
      duration: 0.4 + STAMPS * EVERY + 0.6,
      update: (dt, bullets) => {
        t += realDt(dt, density);
        while (made < STAMPS && t >= 0.4 + made * EVERY) {
          const outer = made % 2 === 0;
          const w = outer ? 22 : 22;
          const xs = outer ? [box.x, box.x + box.w - w] : [box.x + 15, box.x + box.w - 15 - w];
          for (const x of xs) {
            bullets.push(new Paw({
              x, w, box, warn: 0.74 - 0.08 * h, stay: 0.35,
              onSlam: (paw) => {
                sfx('thud');
                const mid = box.x + box.w / 2;
                ripple(Shot, bullets, box, paw.x + paw.w / 2 < mid ? paw.x + paw.w : paw.x, paw.x + paw.w / 2 < mid ? 1 : -1, 2 + Math.round(h + k));
              },
            }));
          }
          made++;
        }
      },
    };
  },
};

// Aimed grit and moss on top of the steadier ones (snipes.js), so standing in a safe spot by habit never quite
// works. (Their clock runs at the attack's density, about 2.4: these numbers are about twice real seconds.)
GATE_TWINS_ATTACKS.twinBalls = withSnipes(GATE_TWINS_ATTACKS.twinBalls, { art: 'twGrit', count: 4, first: 3, every: 4.2, until: 22, lead: ['mean', 0.9, 0.4, 'mean'] });
GATE_TWINS_ATTACKS.twinCrush = withSnipes(GATE_TWINS_ATTACKS.twinCrush, { art: 'twGrit', count: 4, first: 3.5, every: 5, until: 24, lead: [0.9, 'mean', 0.4, 'mean'] });
// (draft, 8 Dec 2026, second pass: "way too easy") Their gold and grit thrown at you on top of the duets and the
// bell too: the loud one flicks gold bells off its collar, the quiet one drops grit. Each warns first (snipes.js).
GATE_TWINS_ATTACKS.twinBell = withSnipes(GATE_TWINS_ATTACKS.twinBell, { art: 'twGrit', count: 3, first: 4, every: 6, until: 24, lead: ['mean', 0.9, 'mean'] });
GATE_TWINS_ATTACKS.twinSitRoll = withSnipes(GATE_TWINS_ATTACKS.twinSitRoll, { art: 'twBell', count: 5, first: 3, every: 4, until: 30, lead: ['mean', 0.9, 0.4, 'mean', 0.9] });
GATE_TWINS_ATTACKS.twinToss = withSnipes(GATE_TWINS_ATTACKS.twinToss, { art: 'twGrit', count: 5, first: 2.5, every: 3.8, until: 26, lead: [0.9, 'mean', 0.4, 'mean', 0.9] });
GATE_TWINS_ATTACKS.twinPosts = withSnipes(GATE_TWINS_ATTACKS.twinPosts, { art: 'twBell', count: 4, first: 3, every: 4.5, until: 26, lead: ['mean', 0.9, 'mean', 0.4] });
GATE_TWINS_ATTACKS.twinPairStamp = withSnipes(GATE_TWINS_ATTACKS.twinPairStamp, { art: 'twGrit', count: 3, first: 2.5, every: 3.8, until: 30, lead: ['mean', 0.9, 0.4, 'mean', 0.9] });
GATE_TWINS_ATTACKS.twinRoll = withSnipes(GATE_TWINS_ATTACKS.twinRoll, { art: 'twMoss', count: 5, first: 3, every: 4, until: 24, lead: ['mean', 0.9, 'mean', 0.4, 'mean'] });

// The quiet patches drawn in the box (a harmless marker in the bullet list, under the curls).
function drawQuietPatches(ctx, patches) {
  for (const p of patches ?? []) {
    if (p.dark) continue;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#d8ecc8';
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.arc(Math.round(p.x), Math.round(p.y), 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#d8ecc8';
    ctx.fill();
    ctx.restore();
  }
}
