import { defineBulletArt, Shot } from '../projectiles.js';
import { SOUL_INSET } from '../soulModes.js';
import { music, sfx } from '../../audio/music.js';

// THE BARROW TORTOISE's attacks (draft, 22 November 2026). The farm's old
// tortoise with a kitchen garden growing on its back, buried a hundred years
// in the ash. Everything it has is its garden, the ash it carries, and its
// slowness:
//   btSow        it sows a furrow across the box, seed by seed; a moment
//                later each seed comes up as a thorny shoot. Get off the row,
//                or into the one place nothing was sown.
//   btBeans      runner beans climb up out of the floor, then reach across
//                the box along strings, leaving holes; then the pods ripen
//                and drop.
//   btWindfall   apples come off its little tree: each hangs a moment on the
//                edge, drops, bounces, and splits in two on the second bounce,
//                the halves rolling away along the ground.
//   btAshShake   it shakes the ash off its shell: waves of it roll across the
//                box with one gap in each (shown at the edge first).
//   btShell      it pulls into its shell and slides about the box like a
//                curling stone, bouncing off the walls (the way ahead dotted),
//                and comes down with a stamp each time it stops.
//   btSunflowers (IN FLOWER) sunflowers come up round the box and turn their
//                faces, slowly, toward your light; then spit their seeds.
//   btClocks     (IN FLOWER) dandelion clocks come up in the box; it breathes
//                out, long and slow, and their seeds come apart and drift.
//   btLastSpring its finale, STILL GROWING (see the notes on it below).
// It stands to the right of the box.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`.
// `update` is given dt times `density`, so everything here keeps its own real
// clock (`real += dt / density`) and uses `density` only for how much there
// is. The battle multiplies a new bullet's vx/vy by its speed setting; the
// garden's own pieces below move by their own clocks (and keep vx/vy at 0),
// so the speeds set on them are the speeds you see.

const C = {
  k: '#0e0a0a', m: '#1c1714', S: '#3b3125', s: '#574735', T: '#76614a', U: '#94805f',
  g: '#8b8782', G: '#b9b4ac', W: '#d9d4cb', d: '#3a2a1e', D: '#56402c', t: '#4a3424', n: '#8a7448',
  h: '#2c461d', l: '#4e7a2e', L: '#7eab40', c: '#b0d478', r: '#b8321f', R: '#ec6a4c', f: '#e2452a',
  p: '#6f9e3c', y: '#f6e9c0', o: '#f09a28', Y: '#f2c230', w: '#f2ece0', v: '#3d5a2b', V: '#5f7d36',
};

// A sunflower seed: black with a white stripe, point first.
defineBulletArt('btSeed', {
  frames: [['.mm.', 'mwmm', 'mmw.', '.m..']],
  palette: C,
  radius: 1.7,
  rotate: true,
});
// An apple half, white side up, rolling (it spins).
defineBulletArt('btHalf', {
  frames: [['.rr.', 'rwwr', 'rwyr', '.rr.'], ['.rR.', 'rwwr', 'rywr', '.rr.']],
  palette: C,
  radius: 2,
  spin: 10,
  frameSeconds: 0.1,
});
// A pip out of a split apple.
defineBulletArt('btPip', {
  frames: [['.t.', 'tDt', '.t.']],
  palette: C,
  radius: 1.3,
});
// A ripe bean pod, dropping.
defineBulletArt('btPod', {
  frames: [['.p', 'pL', 'pp', 'pL', 'p.']],
  palette: C,
  hitbox: { w: 2, h: 5 },
});
// A dandelion seed on its little parachute.
defineBulletArt('btFluff', {
  frames: [['w.w.w', '.www.', '..G..', '..t..'], ['.w.w.', 'wwwww', '..G..', '..t..']],
  palette: C,
  radius: 1.6,
  frameSeconds: 0.22,
});
// A clod of ash shaken off its shell.
defineBulletArt('btClod', {
  frames: [['.GG.', 'GWgG', 'gGgg', '.gg.'], ['.Gg.', 'GgWG', 'gGGg', '.gg.']],
  palette: C,
  radius: 2.2,
  frameSeconds: 0.16,
});
// A flake of ash, drifting.
defineBulletArt('btFlake', {
  frames: [['.G.', 'GWg', '.g.'], ['G..', '.Wg', '..g']],
  palette: C,
  radius: 1.4,
  frameSeconds: 0.25,
});

const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.8);
const px = (ctx, color, x, y, w = 1, h = 1) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// The distance from (x, y) to the segment a-b.
function segDist(x, y, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const k = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
  return Math.hypot(x - (ax + dx * k), y - (ay + dy * k));
}

// Every piece of the garden below moves by its own clock: it is born with
// vx/vy 0 (so the battle's speed setting leaves it alone) and `drives` (so
// the dodging bot runs its own update on its copies, as a player reads it).
class Piece {
  constructor() {
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.vx = 0;
    this.vy = 0;
    this.drives = true;
  }

  update(dt) { this.age += dt; }
}

// Something drawn only (a painted cue): never hurts.
class Deco extends Piece {
  constructor({ life, paint }) {
    super();
    this.life = life;
    this.paint = paint;
  }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    ctx.save();
    const left = this.life - this.age;
    if (left < 0.2) ctx.globalAlpha *= Math.max(0, left / 0.2);
    this.paint(ctx, this);
    ctx.restore();
  }
}

// A furrow dug across the box from (x0, y0) to (x1, y1): two dark lines and
// turned earth between, there the whole time its seeds are in it (harmless).
function furrow(x0, y0, x1, y1, life) {
  return new Deco({ life, paint(ctx, d) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2);
    const k0 = Math.min(1, d.age / 0.35);
    for (let i = 0; i <= n * k0; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      px(ctx, i % 3 ? C.d : C.D, x, y + 1, 2, 1);
      if (i % 2) px(ctx, C.m, x, y + 2);
    }
  } });
}

// A SEED in a furrow that comes up as a THORNY SHOOT. It drops into place
// from just above (`warn` seconds from its birth it has landed), sits a
// moment showing green, then shoots `tall` px up (the way it grows: `dir`,
// [0, -1] for up) and stands, thorns out, for `stand` seconds, then withers.
class Sprout extends Piece {
  constructor({ x, y, warn, sit = 0.55, tall = 13, stand = 1.6, dir = [0, -1] }) {
    super();
    Object.assign(this, { x, y, warn, sit, tall, stand, dir });
    // (Not `grow`: the battle scales a new bullet's `grow` by its speed.)
    this.rise = 0.18;
  }

  get up() { return this.age - this.warn - this.sit; }

  // How far it has grown, 0..1.
  get k() { return Math.min(1, Math.max(0, this.up / this.rise)); }

  isGone() { return this.up > this.rise + this.stand + 0.4; }

  edgeDistance(x, y) {
    const u = this.up;
    if (u < 0.04 || u > this.rise + this.stand) return Infinity;
    const len = this.tall * this.k;
    return segDist(x, y, this.x, this.y, this.x + this.dir[0] * len, this.y + this.dir[1] * len) - 1.6;
  }

  draw(ctx) {
    const t = this.age - this.warn;
    ctx.save();
    if (t < 0) {
      // Falling into the furrow.
      const fall = Math.min(1, this.age / Math.max(0.01, this.warn));
      ctx.globalAlpha = 0.5 + 0.5 * fall;
      px(ctx, C.t, this.x - 1, this.y - 6 * (1 - fall), 2, 1);
      ctx.restore();
      return;
    }
    const u = this.up;
    if (u < 0) {
      // Sown: the seed, and a green tip showing, flashing.
      px(ctx, C.D, this.x - 1, this.y, 2, 1);
      ctx.globalAlpha = blink(this.age);
      px(ctx, C.L, this.x, this.y - 1);
      px(ctx, C.c, this.x - 1, this.y - 2 - (t > this.sit * 0.6 ? 1 : 0));
      ctx.restore();
      return;
    }
    const dead = u > this.rise + this.stand;
    if (dead) ctx.globalAlpha = Math.max(0, 1 - (u - this.rise - this.stand) / 0.4);
    const len = this.tall * this.k;
    const [dx, dy] = this.dir;
    const stem = dead ? C.D : C.h;
    for (let i = 0; i <= len; i++) {
      const x = this.x + dx * i;
      const y = this.y + dy * i;
      px(ctx, stem, x, y);
      if (!dead) px(ctx, C.l, x + (dy ? 1 : 0), y + (dx ? 1 : 0));
      // Thorns, out either side by turns.
      if (i % 3 === 1 && i < len - 1) {
        const side = i % 2 ? 1 : -1;
        px(ctx, dead ? C.D : C.r, x + (dy ? side * (side > 0 ? 2 : 1) : 0), y + (dx ? side * (side > 0 ? 2 : 1) : 0));
      }
    }
    if (this.k >= 1 && !dead) {
      // Two leaves at the tip.
      const tx = this.x + dx * len;
      const ty = this.y + dy * len;
      px(ctx, C.L, tx - 2 + (dx ? 2 : 0), ty - (dx ? 2 : 0), dy ? 2 : 1, dy ? 1 : 2);
      px(ctx, C.L, tx + 1 - (dx ? 1 : 0), ty + (dx ? 1 : 0), dy ? 2 : 1, dy ? 1 : 2);
    }
    ctx.restore();
  }
}

// A runner bean VINE growing along a path (points [x, y]) at `speed` px a
// second after `warn` (its path shows dotted pale green while it warns). The
// grown part is thorny (it hurts); it puts out leaves and scarlet flowers as
// it goes, stands, then withers. `until` is how long after birth it starts
// to wither.
class Vine extends Piece {
  constructor({ path, warn = 0.7, speed = 50, until = 6, thick = 1.6 }) {
    super();
    Object.assign(this, { path, warn, speed, until, thick });
    this.lens = [0];
    for (let i = 1; i < path.length; i++) this.lens.push(this.lens[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    this.total = this.lens[this.lens.length - 1];
  }

  get grown() { return Math.min(this.total, Math.max(0, (this.age - this.warn) * this.speed)); }

  // Where its growing tip is (what a graze skips off).
  get x() { return this.at(this.grown)[0]; }

  get y() { return this.at(this.grown)[1]; }

  get withering() { return this.age >= this.until; }

  // The point `d` along it.
  at(d) {
    let i = 1;
    while (i < this.path.length - 1 && this.lens[i] < d) i++;
    const a = this.path[i - 1];
    const b = this.path[i];
    const seg = this.lens[i] - this.lens[i - 1] || 1;
    const k = Math.max(0, Math.min(1, (d - this.lens[i - 1]) / seg));
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }

  isGone() { return this.age >= this.until + 0.5; }

  edgeDistance(x, y) {
    if (this.withering || this.age < this.warn + 0.05) return Infinity;
    const g = this.grown;
    let best = Infinity;
    for (let i = 1; i < this.path.length; i++) {
      if (this.lens[i - 1] >= g) break;
      const a = this.path[i - 1];
      const b = this.lens[i] <= g ? this.path[i] : this.at(g);
      best = Math.min(best, segDist(x, y, a[0], a[1], b[0], b[1]));
    }
    return best - this.thick;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age) * 0.7;
      for (let d = 0; d < this.total; d += 3) {
        const [x, y] = this.at(d);
        px(ctx, C.c, x, y);
      }
      ctx.restore();
      return;
    }
    const wither = this.withering ? Math.min(1, (this.age - this.until) / 0.5) : 0;
    ctx.globalAlpha = 1 - wither;
    const g = this.grown;
    for (let d = 0; d <= g; d += 1) {
      const [x, y] = this.at(d);
      px(ctx, wither > 0 ? C.D : C.h, x - 1, y - 1, 2, 2);
      px(ctx, wither > 0 ? C.n : C.l, x - 1, y - 1);
    }
    // Leaves, thorns, flowers along it.
    for (let d = 3; d < g - 2; d += 5) {
      const [x, y] = this.at(d);
      const i = Math.round(d / 5);
      const side = i % 2 ? 1 : -1;
      if (i % 3 === 0) px(ctx, wither > 0 ? C.D : C.f, x + side * 2, y - 1);
      else {
        px(ctx, wither > 0 ? C.D : C.L, x + side * 2, y - 2, 2, 2);
        px(ctx, C.r, x - side * 2, y + 1);
      }
    }
    if (g < this.total && !wither) {
      // The curling tip.
      const [x, y] = this.at(g);
      px(ctx, C.c, x, y - 1);
      px(ctx, C.c, x + 1, y - 2);
    }
    ctx.restore();
  }
}

// An APPLE off its tree. It hangs at (x, top) wobbling for `hang` seconds,
// then drops, bounces on the floor, and on the second bounce splits: two
// halves rolling away along the ground and a pip or two (spillApples).
class Apple extends Piece {
  constructor({ x, top, floor, hang = 0.6, g = 230, vx = 0, r = 3, bounce = 0.55, splitAt = 2, walls = null }) {
    super();
    Object.assign(this, { x0: x, top, floor, hang, g, vx0: vx, r, bounce, splitAt, walls });
    this.x = x;
    this.y = top;
    this.yv = 0;
    this.bounces = 0;
    this.split = false;
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.hang || this.split) return;
    this.yv += this.g * dt;
    this.y += this.yv * dt;
    this.x += this.vx0 * dt;
    // (Off the box's walls, if it has them.)
    if (this.walls && (this.x < this.walls[0] + this.r || this.x > this.walls[1] - this.r)) {
      this.x = Math.min(Math.max(this.x, this.walls[0] + this.r), this.walls[1] - this.r);
      this.vx0 = -this.vx0;
    }
    if (this.y > this.floor - this.r) {
      this.y = this.floor - this.r;
      this.bounces++;
      this.yv = -Math.abs(this.yv) * this.bounce;
      // (The attack sees it has split and lets the halves go: see spillApples.)
      if (this.bounces >= this.splitAt) this.split = true;
    }
  }

  isGone() { return this.split; }

  edgeDistance(x, y) {
    if (this.age < this.hang || this.split) return Infinity;
    return Math.hypot(x - this.x, y - this.y) - this.r;
  }

  draw(ctx) {
    ctx.save();
    let x = this.x;
    if (this.age < this.hang) {
      // Hanging off the edge, trembling; its stalk up into the leaves.
      x += Math.sin(this.age * 40) * 0.8;
      px(ctx, C.t, x, this.y - 5, 1, 3);
      px(ctx, C.l, x + 1, this.y - 5, 2, 1);
      ctx.globalAlpha = blink(this.age) * 0.4 + 0.6;
    }
    const X = Math.round(x);
    const Y = Math.round(this.y);
    px(ctx, C.k, X - 3, Y - 2, 6, 5);
    px(ctx, C.k, X - 2, Y - 3, 4, 7);
    px(ctx, C.r, X - 2, Y - 2, 4, 5);
    px(ctx, C.r, X - 3, Y - 1, 6, 3);
    px(ctx, C.R, X - 2, Y - 1, 1, 2);
    px(ctx, C.t, X, Y - 3);
    ctx.restore();
  }
}

// A WAVE OF ASH rolling across the box: a band `thick` px deep, moving at
// `speed` along `axis` ('x': it rolls left or right; 'y': it falls), with a
// gap `gap` px wide whose middle is gapAt(t). Before it comes in, its gap
// shows at the edge it comes from, flashing, with the band dotted.
class AshWave extends Piece {
  constructor({ box, axis = 'x', dir = -1, speed = 46, thick = 12, gap = 18, gapAt, warn = 0.9 }) {
    super();
    Object.assign(this, { box, axis, dir, speed, thick, gap, gapAt, warn });
    const span = axis === 'x' ? box.w : box.h;
    const start = axis === 'x' ? (dir < 0 ? box.x + box.w : box.x) : (dir < 0 ? box.y + box.h : box.y);
    this.start = start + dir * -(thick / 2 + 1);
    this.span = span;
  }

  // Where its middle is (along its axis), and its gap's middle (across).
  front(t = this.age - this.warn) { return this.start + this.dir * this.speed * Math.max(0, t); }

  gapMid(t = this.age - this.warn) { return this.gapAt(Math.max(0, t)); }

  // The middle of its gap, on its front (what a graze skips off).
  get x() { return this.axis === 'x' ? this.front() : this.gapMid(); }

  get y() { return this.axis === 'x' ? this.gapMid() : this.front(); }

  isGone() {
    if (this.age < this.warn) return false;
    const f = this.front();
    const b = this.box;
    return this.axis === 'x' ? (this.dir < 0 ? f < b.x - this.thick : f > b.x + b.w + this.thick) : (this.dir < 0 ? f < b.y - this.thick : f > b.y + b.h + this.thick);
  }

  edgeDistance(x, y) {
    if (this.age < this.warn) return Infinity;
    const f = this.front();
    const along = this.axis === 'x' ? x : y;
    const across = this.axis === 'x' ? y : x;
    // The nearest point of the band, less its gap.
    const dAlong = Math.max(Math.abs(along - f) - this.thick / 2, 0);
    const dAcross = Math.max(this.gap / 2 - Math.abs(across - this.gapMid()), 0);
    return Math.hypot(dAlong, dAcross);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
    ctx.clip();
    const lo = this.axis === 'x' ? b.y : b.x;
    const hi = this.axis === 'x' ? b.y + b.h : b.x + b.w;
    if (this.age < this.warn) {
      // The gap, flashing at the edge it'll come in from, the band dotted.
      ctx.globalAlpha = blink(this.age);
      const edge = this.axis === 'x' ? (this.dir < 0 ? b.x + b.w - 3 : b.x + 1) : (this.dir < 0 ? b.y + b.h - 3 : b.y + 1);
      const gm = this.gapMid(0);
      for (let a = lo; a < hi; a += 3) {
        const inGap = Math.abs(a - gm) < this.gap / 2;
        if (inGap) continue;
        if (this.axis === 'x') px(ctx, C.G, edge, a, 2, 1);
        else px(ctx, C.G, a, edge, 1, 2);
      }
      for (const s of [-1, 1]) {
        const a = gm + s * (this.gap / 2);
        if (this.axis === 'x') px(ctx, C.W, edge - 1, a, 4, 1);
        else px(ctx, C.W, a, edge - 1, 1, 4);
      }
      ctx.restore();
      return;
    }
    const f = this.front();
    const gm = this.gapMid();
    const t = this.age;
    for (let a = lo; a < hi; a += 1) {
      if (Math.abs(a - gm) < this.gap / 2) continue;
      // A billowing band: thicker in lumps, its leading edge a pale crest.
      const lump = 1.5 * Math.sin(a * 0.45 + t * 7) + 1.2 * Math.sin(a * 0.17 - t * 3);
      const half = this.thick / 2 + lump * 0.5;
      const lead = f + this.dir * half;
      const tail = f - this.dir * half;
      const p0 = Math.min(lead, tail);
      const len = Math.abs(lead - tail);
      if (this.axis === 'x') {
        px(ctx, C.g, p0, a, len, 1);
        px(ctx, C.G, (this.dir < 0 ? p0 : p0 + len - 3), a, 3, 1);
        if ((a + Math.floor(t * 20)) % 5 === 0) px(ctx, C.W, (this.dir < 0 ? p0 - 1 : p0 + len), a);
      } else {
        px(ctx, C.g, a, p0, 1, len);
        px(ctx, C.G, a, (this.dir < 0 ? p0 : p0 + len - 3), 1, 3);
        if ((a + Math.floor(t * 20)) % 5 === 0) px(ctx, C.W, a, (this.dir < 0 ? p0 - 1 : p0 + len));
      }
    }
    ctx.restore();
  }
}

// ITS SHELL, pulled in, sliding about the box like a curling stone: from
// (x, y) it goes off at `angle`, bouncing off the walls, for `dist` px at
// `speed`, its way ahead dotted (all the first leg while it warns, then the
// next `ahead` seconds). Then it stops and stamps (a ring goes out), and sits
// there (it hurts to touch) until `sit` runs out. Seen from above: the dome,
// its plates, and the garden on top, turning as it goes.
class ShellSlide extends Piece {
  constructor({ box, x, y, angle, dist = 220, speed = 95, warn = 0.9, ahead = 0.7, r = 11, sit = 1.4, ring = 40 }) {
    super();
    Object.assign(this, { box, warn, speed, ahead, r, sit, ring });
    // Work out the bounces now: a list of points.
    const pts = [[x, y]];
    let cx = x;
    let cy = y;
    let ax = Math.cos(angle);
    let ay = Math.sin(angle);
    let left = dist;
    const x0 = box.x + r;
    const x1 = box.x + box.w - r;
    const y0 = box.y + r;
    const y1 = box.y + box.h - r;
    for (let n = 0; n < 8 && left > 0.5; n++) {
      const tx = ax > 0 ? (x1 - cx) / ax : ax < 0 ? (x0 - cx) / ax : Infinity;
      const ty = ay > 0 ? (y1 - cy) / ay : ay < 0 ? (y0 - cy) / ay : Infinity;
      const step = Math.min(tx, ty, left);
      cx += ax * step;
      cy += ay * step;
      left -= step;
      pts.push([cx, cy]);
      if (step === tx) ax = -ax;
      if (step === ty) ay = -ay;
    }
    this.pts = pts;
    this.lens = [0];
    for (let i = 1; i < pts.length; i++) this.lens.push(this.lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.total = this.lens[this.lens.length - 1];
    this.slide = this.total / speed;
  }

  at(d) {
    d = Math.max(0, Math.min(this.total, d));
    let i = 1;
    while (i < this.pts.length - 1 && this.lens[i] < d) i++;
    const a = this.pts[i - 1];
    const b = this.pts[i];
    const k = (d - this.lens[i - 1]) / (this.lens[i] - this.lens[i - 1] || 1);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }

  get t() { return this.age - this.warn; }

  get pos() { return this.at(this.t * this.speed); }

  get x() { return (this.t < 0 ? this.pts[0] : this.pos)[0]; }

  get y() { return (this.t < 0 ? this.pts[0] : this.pos)[1]; }

  get end() { return this.pts[this.pts.length - 1]; }

  // (Stopped: the attack sees it and shakes the clods off: see stamped.)
  get stopped() { return this.t >= this.slide; }

  isGone() { return this.t > this.slide + this.sit + 0.3; }

  edgeDistance(x, y) {
    const t = this.t;
    let best = Infinity;
    if (t > -0.25 && t < this.slide + this.sit) {
      const [sx, sy] = t < 0 ? this.pts[0] : this.pos;
      best = Math.hypot(x - sx, y - sy) - this.r + 1;
    }
    // The stamp's ring, going out, as it stops.
    const s = t - this.slide;
    if (s > 0 && s < 0.5) {
      const [ex, ey] = this.end;
      const rad = this.r + (this.ring - this.r) * (s / 0.5);
      best = Math.min(best, Math.abs(Math.hypot(x - ex, y - ey) - rad) - 1.6);
    }
    return best;
  }

  draw(ctx) {
    const t = this.t;
    ctx.save();
    // Its way ahead, dotted.
    const from = Math.max(0, t) * this.speed;
    const to = t < 0 ? this.lens[Math.min(1, this.lens.length - 1)] : from + this.ahead * this.speed;
    ctx.globalAlpha = blink(this.age) * 0.75;
    for (let d = from; d < Math.min(to, this.total); d += 4) {
      const [x, y] = this.at(d);
      px(ctx, C.U, x, y);
    }
    ctx.globalAlpha = 1;
    const s = t - this.slide;
    if (s > this.sit) ctx.globalAlpha = Math.max(0, 1 - (s - this.sit) / 0.3);
    if (t < -0.25) {
      // Sinking into place where it'll go from: its shadow, growing.
      const [x, y] = this.pts[0];
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = C.m;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, this.r * Math.min(1, this.age / 0.4), this.r * 0.6 * Math.min(1, this.age / 0.4), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const [x, y] = t < 0 ? this.pts[0] : this.pos;
    const spin = Math.max(0, Math.min(t, this.slide)) * 5;
    drawShellTop(ctx, x, y, this.r, spin);
    if (s > 0 && s < 0.5) {
      const [ex, ey] = this.end;
      ctx.globalAlpha = 1 - s / 0.5;
      ctx.strokeStyle = C.W;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, ey, this.r + (this.ring - this.r) * (s / 0.5), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Its shell from above, radius `r`, turned by `spin`: the dome's plates, moss,
// and the garden on the top of it (the tree's canopy, the bean tepee).
function drawShellTop(ctx, x, y, r, spin) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.fillStyle = C.k;
  ctx.beginPath();
  ctx.arc(0, 0, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.s;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.T;
  ctx.beginPath();
  ctx.arc(-r * 0.2, -r * 0.2, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(spin);
  // The plates' seams: a ring and spokes.
  ctx.strokeStyle = C.m;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.stroke();
  // Moss on one side, and the garden: the canopy with its apples, the bean tepee.
  ctx.fillStyle = C.v;
  ctx.fillRect(-r * 0.8, r * 0.1, 3, 2);
  ctx.fillStyle = C.h;
  ctx.beginPath();
  ctx.arc(-2, -1, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.l;
  ctx.beginPath();
  ctx.arc(-3, -2, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.r;
  ctx.fillRect(-4, 0, 1, 1);
  ctx.fillRect(0, -3, 1, 1);
  ctx.fillRect(-1, 1, 1, 1);
  ctx.fillStyle = C.n;
  ctx.fillRect(3, 1, 3, 1);
  ctx.fillRect(4, 0, 1, 3);
  ctx.fillStyle = C.f;
  ctx.fillRect(5, 2, 1, 1);
  ctx.restore();
}

// A SUNFLOWER come up at (x, y) on a stem from (sx, sy) at the box's edge.
// Its face turns toward the soul, slowly (at most `turn` radians a second).
// For `tell` seconds before each time in `fires` (seconds after its birth) it
// lights up and holds its aim, shown dotted; then the attack has it spit
// `count` seeds, one after another, straight along its face (see spitSeeds).
// Its head hurts to touch.
class Sunflower extends Piece {
  constructor({ x, y, sx, sy, face, turn = 1.3, fires = [], tell = 0.45, count = 4, spread = 0, life = 9, soul }) {
    super();
    Object.assign(this, { x, y, sx, sy, face, turn, fires, tell, count, spread, life, target: soul });
    this.bud = 0.5;
  }

  // The next time it spits (or undefined), from its age alone.
  get firing() { return this.fires.find((f) => f + 0.09 * this.count > this.age); }

  get telling() {
    const f = this.firing;
    return f !== undefined && this.age >= f - this.tell && this.age >= this.bud;
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.bud || this.telling || !this.target) return;
    // Turning toward your light, slowly (its aim is set while it's about to spit).
    const want = Math.atan2(this.target.y - this.y, this.target.x - this.x);
    const diff = ((want - this.face + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    this.face += Math.max(-this.turn * dt, Math.min(this.turn * dt, diff));
  }

  isGone() { return this.age >= this.life + 0.4; }

  edgeDistance(x, y) {
    if (this.age < this.bud || this.age > this.life) return Infinity;
    return Math.hypot(x - this.x, y - this.y) - 4;
  }

  draw(ctx) {
    ctx.save();
    if (this.age > this.life) ctx.globalAlpha = Math.max(0, 1 - (this.age - this.life) / 0.4);
    const g = Math.min(1, this.age / this.bud);
    const hx = this.sx + (this.x - this.sx) * g;
    const hy = this.sy + (this.y - this.sy) * g;
    // The stem, and a leaf.
    const n = Math.ceil(Math.hypot(hx - this.sx, hy - this.sy));
    for (let i = 0; i <= n; i++) px(ctx, i % 4 === 2 ? C.L : C.l, this.sx + ((hx - this.sx) * i) / Math.max(1, n), this.sy + ((hy - this.sy) * i) / Math.max(1, n));
    const telling = this.telling && this.age < this.life;
    if (telling) {
      // Its aim, dotted, and its face lit.
      const before = ctx.globalAlpha;
      ctx.globalAlpha = before * 0.8;
      for (let d = 7; d < 140; d += 4) px(ctx, Math.floor(this.age * 12) % 2 ? C.Y : C.o, hx + Math.cos(this.face) * d, hy + Math.sin(this.face) * d);
      ctx.globalAlpha = before;
    }
    // The face: petals round, a dark middle, set toward where it's looking.
    const r = 4 * g;
    ctx.fillStyle = C.k;
    ctx.beginPath();
    ctx.arc(hx, hy, r + 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = telling ? C.w : C.Y;
    ctx.beginPath();
    ctx.arc(hx, hy, r, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + this.age * 0.4;
      px(ctx, C.o, hx + Math.cos(a) * r, hy + Math.sin(a) * r);
    }
    ctx.fillStyle = C.d;
    ctx.beginPath();
    ctx.arc(hx + Math.cos(this.face) * 1.3 * g, hy + Math.sin(this.face) * 1.3 * g, 2.1 * g, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, C.D, hx + Math.cos(this.face) * 1.3 * g - 1, hy + Math.sin(this.face) * 1.3 * g - 1);
    ctx.restore();
  }
}

// The seeds its sunflowers spit (called from an attack's update, so the
// bot's copies never spit real ones): each sunflower in `flowers`, at each
// of its `fires`, spits its seeds one after another along its face.
function spitSeeds(bullets, flowers, speed, done) {
  for (const f of flowers) {
    if (f.age > f.life) continue;
    f.fires.forEach((at, j) => {
      for (let i = 0; i < f.count; i++) {
        const key = j * 100 + i;
        if (f.age < at + i * 0.09 || done.get(f)?.has(key)) continue;
        if (!done.has(f)) done.set(f, new Set());
        done.get(f).add(key);
        // (Each seed a little off the last, a narrow fan, with `spread`.)
        const a = f.face + (i - (f.count - 1) / 2) * (f.spread ?? 0);
        bullets.push(new Shot({ x: f.x + Math.cos(a) * 5, y: f.y + Math.sin(a) * 5, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art: 'btSeed', life: 3.4 }));
        if (i === 0) sfx('click');
      }
    });
  }
}

// A DANDELION CLOCK come up at (x, y): a bud, then the white ball. It hurts
// to touch. At `blowAt` (seconds after its birth) the breath takes it: the
// attack lets its seeds go (see blowClocks) and the stalk is left.
class Clock extends Piece {
  constructor({ x, y, bud = 0.7, blowAt, wind, seeds = 9 }) {
    super();
    Object.assign(this, { x, y, bud, blowAt, wind, seeds });
  }

  get blown() { return this.age >= this.blowAt; }

  isGone() { return this.blown && this.age > this.blowAt + 0.6; }

  edgeDistance(x, y) {
    if (this.age < this.bud || this.blown) return Infinity;
    return Math.hypot(x - this.x, y - this.y) - 3.4;
  }

  draw(ctx) {
    ctx.save();
    const g = Math.min(1, this.age / this.bud);
    px(ctx, C.l, this.x, this.y + 3, 1, 4);
    if (this.blown) {
      ctx.globalAlpha = Math.max(0, 1 - (this.age - this.blowAt) / 0.6);
      px(ctx, C.D, this.x - 1, this.y + 1, 3, 2);
      ctx.restore();
      return;
    }
    if (g < 1) {
      ctx.globalAlpha = blink(this.age) * 0.5 + 0.5;
      px(ctx, C.l, this.x - 1, this.y + 1, 3, 3);
      px(ctx, C.w, this.x, this.y + 1 - Math.round(g * 2), 1, 1);
      ctx.restore();
      return;
    }
    ctx.fillStyle = C.k;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.G;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      px(ctx, C.w, this.x + Math.cos(a) * 3, this.y + Math.sin(a) * 3);
    }
    px(ctx, C.w, this.x - 1, this.y - 1, 2, 2);
    ctx.restore();
  }
}

// Clocks the breath has taken let their seeds go (from an attack's update).
function blowClocks(bullets, clocks, done) {
  for (const c of clocks) {
    if (!c.blown || done.has(c)) continue;
    done.add(c);
    for (let i = 0; i < c.seeds; i++) {
      const a = (i / c.seeds) * Math.PI * 2;
      bullets.push(new Fluff({ x: c.x + Math.cos(a) * 3, y: c.y + Math.sin(a) * 3, wind: c.wind, spin: a, delay: i * 0.03 }));
    }
  }
}

// Split apples let their halves go, and pips (from an attack's update).
function spillApples(bullets, apples, done, rollSpeed, halfLife = 2.2) {
  for (const a of apples) {
    if (!a.split || done.has(a)) continue;
    done.add(a);
    bullets.push(new Shot({ x: a.x - 2, y: a.floor - 3, vx: -rollSpeed, art: 'btHalf', life: halfLife }));
    bullets.push(new Shot({ x: a.x + 2, y: a.floor - 3, vx: rollSpeed, art: 'btHalf', life: halfLife }));
    for (const k of [-1.5, -0.5, 0.5, 1.5]) bullets.push(new Shot({ x: a.x, y: a.floor - 5, vx: k * 9, vy: -44 + Math.abs(k) * 4, gravity: 50, art: 'btPip', life: 2 }));
    sfx('squish');
  }
}

// A shell that has stopped shakes clods of ash off (from an attack's update).
function stamped(bullets, shells, done, n, speed) {
  for (const s of shells) {
    if (!s.stopped || done.has(s)) continue;
    done.add(s);
    const [ex, ey] = s.end;
    const a0 = (s.lens.length * 0.37) % 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n + a0) * Math.PI * 2;
      bullets.push(new Shot({ x: ex, y: ey, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, accel: -speed * 0.45, art: 'btClod', life: 1.6 }));
    }
    sfx('thud');
  }
}

// A dandelion seed, blown: it goes the way of the breath (`wind`, {x, y} px a
// second), slowing down and floating, rocking as it goes, then settles.
class Fluff extends Piece {
  constructor({ x, y, wind, spin = 0, delay = 0, life = 4.2 }) {
    super();
    Object.assign(this, { x0: x, y0: y, wind, spin, delay, life });
    this.x = x;
    this.y = y;
    this.art = new Shot({ x: 0, y: 0, art: 'btFluff' }).art;
  }

  // Its place `t` seconds after it lets go: fast at first, then drifting.
  place(t) {
    const k = 1.6 * (1 - Math.exp(-t / 1.6));
    const spread = 9 * (1 - Math.exp(-t * 2));
    return [
      this.x0 + this.wind.x * k + Math.cos(this.spin) * spread + Math.sin(t * 2.3 + this.spin * 3) * 3,
      this.y0 + this.wind.y * k + Math.sin(this.spin) * spread + t * 5,
    ];
  }

  update(dt) {
    this.age += dt;
    const t = Math.max(0, this.age - this.delay);
    [this.x, this.y] = this.place(t);
  }

  isGone() { return this.age > this.delay + this.life; }

  edgeDistance(x, y) {
    if (this.age < this.delay) return Infinity;
    return Math.hypot(x - this.x, y - this.y) - 1.6;
  }

  draw(ctx) {
    const left = this.delay + this.life - this.age;
    ctx.save();
    if (left < 0.4) ctx.globalAlpha = Math.max(0, left / 0.4);
    const frame = this.art.frames[Math.floor(this.age / 0.22) % 2];
    ctx.drawImage(frame, Math.round(this.x - frame.width / 2), Math.round(this.y - frame.height / 2));
    ctx.restore();
  }
}

// Wind lines across the box (its breath coming): harmless streaks.
function breathLines(box, dir, life = 0.8) {
  return new Deco({ life, paint(ctx, d) {
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 9; i++) {
      const y = box.y + 6 + ((i * 37) % (box.h - 10));
      const run = ((d.age * 140 + i * 29) % (box.w + 30));
      const x = dir < 0 ? box.x + box.w - run : box.x + run - 20;
      px(ctx, C.W, x, y, 10, 1);
    }
  } });
}

// --- Its finale: STILL GROWING ---
// Once, under 30% of its HP (the flower phase's `finale`). It can't be
// brought below 22% until it has played. It hits harder than the phase
// (about 1.2 times the flower phase's 147).
const FINALE_DMG = 176;

// THE SEED (the finale's rule for your SHADOW, soul.mover while it lasts):
// you can only GROW, up. LEFT and RIGHT lean the shoot; UP grows faster,
// DOWN slower; never down. The dodging bot tries its moves with simState
// and advance, by the same sums.
const GROW = 30;
const GROW_FAST = 46;
const GROW_SLOW = 14;
const LEAN = 62;
class SeedMover {
  constructor(stalk) {
    this.stalk = stalk;
  }

  simState(soul) { return { x: soul.x, y: soul.y }; }

  advance(st, dir, fresh, dt, box) {
    const up = dir[1] < -0.3 ? GROW_FAST : dir[1] > 0.3 ? GROW_SLOW : GROW;
    st.x = Math.min(Math.max(st.x + dir[0] * LEAN * dt, box.x + SOUL_INSET), box.x + box.w - SOUL_INSET);
    st.y = Math.max(st.y - up * dt, box.y + SOUL_INSET);
  }

  update(soul, dt, input, box) {
    soul.focused = false;
    const dx = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const dy = (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0);
    const st = { x: soul.x, y: soul.y };
    this.advance(st, [dx, dy], false, dt, box);
    soul.x = st.x;
    soul.y = st.y;
    this.stalk?.extend(soul.x, soul.y);
  }
}

// The stalks your seed has grown (drawn under everything), and the flowers
// they opened at the top. Harmless.
class Stalks extends Piece {
  constructor() {
    super();
    this.lines = [];
    this.blooms = [];
    this.life = Infinity;
  }

  plant(x, y) { this.lines.push([[x, y]]); }

  // (Not `grow`: the battle scales a new bullet's `grow` by its speed.)
  extend(x, y) {
    const line = this.lines[this.lines.length - 1];
    if (!line) return;
    const [lx, ly] = line[line.length - 1];
    if (Math.hypot(x - lx, y - ly) >= 1) line.push([x, y]);
  }

  bloom(x, y) { this.blooms.push({ x, y, at: this.age }); }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    ctx.save();
    if (this.age > this.life - 0.6) ctx.globalAlpha = Math.max(0, (this.life - this.age) / 0.6);
    for (const line of this.lines) {
      line.forEach(([x, y], i) => {
        px(ctx, C.h, x - 1, y, 2, 1);
        px(ctx, C.L, x, y);
        // A leaf every so often, either side by turns.
        if (i % 9 === 4) px(ctx, C.L, x + ((i / 9) % 2 < 1 ? 1 : -3), y - 1, 2, 1);
      });
      // The seed it came from, in the ground.
      const [sx, sy] = line[0];
      px(ctx, C.D, sx - 1, sy + 1, 3, 2);
    }
    for (const b of this.blooms) {
      const k = Math.min(1, (this.age - b.at) / 0.35);
      const r = 1 + 3 * k;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        px(ctx, i % 2 ? C.o : C.Y, b.x + Math.cos(a) * r - 1, b.y + Math.sin(a) * r - 1, 2, 2);
      }
      px(ctx, C.d, b.x - 1, b.y - 1, 2, 2);
    }
    ctx.restore();
  }
}

export const BARROW_TORTOISE_ATTACKS = {
  // THE FURROWS: it sows a furrow across the box, seed by seed from its end
  // of the box (right to left); each seed sits a moment, then comes up as a
  // thorny shoot. One place in every row was missed (no seed): that's the
  // way through, or get off the row. Then two rows stacked a shoot's height
  // apart, each missed in a different place; and down ones.
  btSow(box, density, { rand, clamp }) {
    let real = 0;
    let n = 0;
    const times = [0.2, 1.5, 2.8, 4.0, 5.2, 6.4, 7.6, 8.7];
    return {
      duration: 10.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n >= times.length || real < times[n]) return;
        const k = n++;
        const rows = k >= 2 && k % 2 ? 2 : 1;
        for (let j = 0; j < rows; j++) {
          // Across the box (the shoots come up), or down it (they reach left).
          const across = !(k === 3 || k === 6) || j === 1;
          const spacing = 7;
          if (across) {
            // (Rows stacked a shoot's height apart, round you: the first just below you.)
            const y = clamp(soul.y + 7 + [0, -16][j] + rand(-1, 1), box.y + 16, box.y + box.h - 2);
            const count = Math.floor((box.w - 4) / spacing) + 1;
            const skip = Math.floor(rand(1, count - 2));
            bullets.push(furrow(box.x + 1, y, box.x + box.w - 2, y, 0.7 + count * 0.07 + 2.6));
            for (let i = 0; i < count; i++) {
              if (i === skip || i === skip + 1) continue;
              const x = box.x + box.w - 4 - i * spacing;
              bullets.push(new Sprout({ x, y, warn: 0.25 + i * 0.05, sit: 0.5, tall: 16, stand: 1.8 }));
            }
          } else {
            const x = clamp(soul.x + 7 + rand(-2, 2), box.x + 16, box.x + box.w - 2);
            const count = Math.floor((box.h - 4) / spacing) + 1;
            const skip = Math.floor(rand(1, count - 2));
            bullets.push(furrow(x, box.y + 1, x, box.y + box.h - 2, 0.7 + count * 0.07 + 2.6));
            for (let i = 0; i < count; i++) {
              if (i === skip || i === skip + 1) continue;
              const y = box.y + 4 + i * spacing;
              bullets.push(new Sprout({ x, y, warn: 0.25 + i * 0.05, sit: 0.5, tall: 16, stand: 1.8, dir: [-1, 0] }));
            }
          }
        }
        sfx('rustle');
      },
    };
  },

  // RUNNER BEANS: beans climb up out of the floor, wavering, then reach across
  // the box from the walls along a string (each way shown dotted first),
  // leaving a hole where they don't quite meet. Then the pods ripen and
  // drop off the climbers. Everything stands till the end, then withers.
  btBeans(box, density, { rand, clamp }) {
    let real = 0;
    const flower = density > 2.02;
    const climbers = [];
    const plan = [
      { at: 0.2, kind: 'climb' },
      { at: 2.2, kind: 'reach' },
      { at: 3.6, kind: 'reach' },
      { at: 5.0, kind: 'reach' },
      { at: 6.3, kind: 'reach' },
      { at: 7.5, kind: 'reach' },
      { at: 8.5, kind: 'reach' },
    ];
    let n = 0;
    let nextPod = 3.2;
    const END = 9.6;
    return {
      duration: 10.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        while (n < plan.length && real >= plan[n].at) {
          const step = plan[n++];
          if (step.kind === 'climb') {
            // Three climbers (four in flower) up from the floor, spread out, wavering.
            const count = flower ? 4 : 3;
            for (let i = 0; i < count; i++) {
              const x0 = box.x + box.w * ((i + 0.5) / count) + rand(-4, 4);
              const top = box.y + rand(4, 12);
              const path = [];
              for (let y = box.y + box.h + 2; y >= top; y -= 4) path.push([clamp(x0 + Math.sin(y * 0.22 + i) * 4, box.x + 3, box.x + box.w - 3), y]);
              const v = new Vine({ path, warn: 0.75 + i * 0.1, speed: 52, until: END - step.at });
              climbers.push(v);
              bullets.push(v);
            }
          } else {
            // Reaching across along a string at about your height, from both
            // walls, leaving a hole to one side of you.
            // (Two strings: one at your height, one a little off it, their holes apart.)
            for (const [dy, side] of (n >= 4 ? [[0, 1], [n % 2 ? 14 : -14, -1]] : [[0, 1]])) {
              const y = clamp(soul.y + dy + rand(-3, 3), box.y + 8, box.y + box.h - 8);
              const gx = clamp(soul.x + side * (Math.random() < 0.5 ? -1 : 1) * rand(12, 26), box.x + 12, box.x + box.w - 12);
              const hole = flower ? 7.5 : 8.5;
              const wave = (x) => y + Math.sin(x * 0.3) * 1.5;
              const left = [];
              for (let x = box.x - 2; x <= gx - hole; x += 3) left.push([x, wave(x)]);
              const right = [];
              for (let x = box.x + box.w + 2; x >= gx + hole; x -= 3) right.push([x, wave(x)]);
              const until = END - step.at;
              if (left.length > 1) bullets.push(new Vine({ path: left, warn: 0.8, speed: 60, until }));
              if (right.length > 1) bullets.push(new Vine({ path: right, warn: 0.8, speed: 60, until }));
            }
          }
          sfx('rustle');
        }
        // Ripe pods dropping off the climbers, near you.
        if (real >= nextPod && real < END - 0.6 && climbers.length) {
          nextPod = real + (flower ? 0.2 : 0.26);
          const near = climbers.reduce((a, b) => (Math.abs(a.path[0][0] - soul.x) < Math.abs(b.path[0][0] - soul.x) ? a : b));
          const c = Math.random() < 0.6 ? near : climbers[Math.floor(Math.random() * climbers.length)];
          const [x, y] = c.at(rand(0, c.grown * 0.7));
          bullets.push(new Shot({ x: x + rand(-2, 2), y, vy: 14, gravity: 60, art: 'btPod', life: 2.6 }));
        }
      },
    };
  },

  // WINDFALLS: apples come off the little tree on its back. Each hangs a
  // moment on the top edge, trembling, then drops and bounces about the box
  // (off the walls too), lower each time, and on its third bounce splits: two
  // halves rolling off along the ground, the pips flying up. Three times it
  // shakes the whole tree: a row of them at once, one gap.
  btWindfall(box, density, { rand, clamp }) {
    let real = 0;
    let next = 0.2;
    const flower = density > 2.02;
    const shakes = [3.0, 5.8, 8.2];
    let shook = 0;
    const floor = box.y + box.h;
    const apples = [];
    const done = new Set();
    return {
      duration: 10.2,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real >= next && real < 8.8) {
          next = real + (real < 3 ? 0.44 : 0.34) * (flower ? 0.85 : 1);
          // (Right over you, most of them; they bounce nearly as high as they fell.)
          const x = clamp(soul.x + rand(-10, 10), box.x + 5, box.x + box.w - 5);
          const a = new Apple({ x, top: box.y + 1, floor, hang: 0.6, vx: (Math.random() < 0.5 ? -1 : 1) * rand(10, 26), bounce: rand(0.76, 0.9), splitAt: 3, walls: [box.x, box.x + box.w] });
          apples.push(a);
          bullets.push(a);
        }
        if (shook < shakes.length && real >= shakes[shook]) {
          shook++;
          const count = 7;
          const gap = Math.max(0, Math.min(count - 1, Math.floor((soul.x - box.x) / (box.w / count)) + (Math.random() < 0.5 ? 1 : -1)));
          for (let i = 0; i < count; i++) {
            if (i === gap) continue;
            const x = box.x + (box.w / count) * (i + 0.5);
            const a = new Apple({ x, top: box.y + 1, floor, hang: 0.75 + (i % 2) * 0.08, bounce: 0.7, walls: [box.x, box.x + box.w] });
            apples.push(a);
            bullets.push(a);
          }
          sfx('rustle');
        }
        spillApples(bullets, apples, done, flower ? 30 : 27);
      },
    };
  },

  // ASH SHAKE: it shakes its shell and the ash comes off in waves rolling
  // across the box, each with one gap (shown flashing at the edge it comes
  // from); the gaps wander as they come. From its side, then the other,
  // then both at once, then one falling from above.
  btAshShake(box, density, { rand }) {
    let real = 0;
    let n = 0;
    const flower = density > 2.02;
    const waves = [
      { at: 0.2, axis: 'x', dir: -1 },
      { at: 1.9, axis: 'x', dir: -1 },
      { at: 3.5, axis: 'x', dir: 1 },
      { at: 5.1, axis: 'x', dir: -1, twin: true },
      { at: 6.6, axis: 'y', dir: 1 },
      { at: 7.6, axis: 'x', dir: 1 },
      { at: 8.6, axis: 'y', dir: 1, twin: true },
    ];
    let nextFlake = 1;
    return {
      duration: 10.8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        while (n < waves.length && real >= waves[n].at) {
          const w = waves[n++];
          const across = w.axis === 'x' ? soul.y : soul.x;
          const lo = w.axis === 'x' ? box.y : box.x;
          const span = w.axis === 'x' ? box.h : box.w;
          const mid = Math.min(Math.max(across + rand(-16, 16), lo + 14), lo + span - 14);
          const amp = rand(6, 12) * (Math.random() < 0.5 ? -1 : 1);
          const freq = rand(1.4, 2.2);
          const gapAt = (t) => Math.min(Math.max(mid + Math.sin(t * freq) * amp, lo + 11), lo + span - 11);
          const speed = (flower ? 52 : 48) + n * 1.5;
          bullets.push(new AshWave({ box, axis: w.axis, dir: w.dir, speed, gap: flower ? 16 : 17, gapAt }));
          if (w.twin) {
            const mid2 = lo + span - (mid - lo);
            bullets.push(new AshWave({ box, axis: w.axis, dir: -w.dir, speed: speed - 6, gap: 19, gapAt: (t) => Math.min(Math.max(mid2 - Math.sin(t * freq) * amp, lo + 11), lo + span - 11), warn: 1.1 }));
          }
          sfx('shake');
        }
        // Loose flakes drifting down between the waves.
        if (real >= nextFlake && real < 9.4) {
          nextFlake = real + (flower ? 0.32 : 0.42);
          bullets.push(new Shot({ x: rand(box.x + 3, box.x + box.w - 3), y: box.y - 2, vx: rand(-3, 3), vy: 8, art: 'btFlake', life: 6 }));
        }
      },
    };
  },

  // INTO THE SHELL: it pulls its head and legs in and the shell slides about
  // the box like a curling stone, aimed at you, bouncing off the walls (the
  // way ahead dotted); where it stops it comes down with a stamp (a ring
  // goes out), shaking clods of ash off, and sits a while. Three slides, the
  // last one faster.
  btShell(box, density, { rand }) {
    let real = 0;
    const flower = density > 2.02;
    let shell = null;
    const shells = [];
    const done = new Set();
    let slides = 0;
    let nextAt = 0.3;
    const plan = [{ speed: 104, dist: 170 }, { speed: 118, dist: 200 }, { speed: 132, dist: 240 }, { speed: 150, dist: 260 }];
    return {
      duration: 11.0,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (slides < plan.length && real >= nextAt) {
          const { speed, dist } = plan[slides++];
          const r = 11;
          // From where it stopped (or its side of the box, the first time), aimed at you.
          const x = shell ? shell.end[0] : box.x + box.w - r - 1;
          const y = shell ? shell.end[1] : Math.min(Math.max(soul.y + rand(-10, 10), box.y + r + 1), box.y + box.h - r - 1);
          const angle = Math.atan2(soul.y - y, soul.x - x) + rand(-0.12, 0.12);
          shell = new ShellSlide({ box, x, y, angle, dist, speed: speed * (flower ? 1.08 : 1), r, warn: shells.length ? 0.65 : 0.95, sit: 0.75, ring: 52, ahead: 0.55 });
          shells.push(shell);
          bullets.push(shell);
          nextAt = real + shell.warn + shell.slide + shell.sit - 0.05;
          sfx('whoosh');
        }
        stamped(bullets, shells, done, flower ? 12 : 10, 24);
      },
    };
  },

  // SUNFLOWERS (in flower): sunflowers come up on stems from the edges of the
  // box and turn their faces toward your light, slowly. Each lights up and
  // shows its aim before it spits its seeds, one after another, straight
  // along its face. Keep moving across their faces: they can't turn fast.
  btSunflowers(box, density, { rand }) {
    let real = 0;
    let n = 0;
    const flowers = [];
    const done = new Map();
    const spots = [
      { at: 0.2, edge: 'bottom', k: 0.22 },
      { at: 0.5, edge: 'top', k: 0.7 },
      { at: 0.8, edge: 'left', k: 0.5 },
      { at: 2.4, edge: 'right', k: 0.75 },
      { at: 4.0, edge: 'right', k: 0.25 },
      { at: 4.3, edge: 'bottom', k: 0.8 },
      { at: 6.0, edge: 'top', k: 0.25 },
    ];
    const END = 9.8;
    return {
      duration: 10.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        while (n < spots.length && real >= spots[n].at) {
          const s = spots[n++];
          const inset = 9;
          const horiz = s.edge === 'bottom' || s.edge === 'top';
          const x = horiz ? box.x + box.w * s.k : (s.edge === 'left' ? box.x + inset : box.x + box.w - inset);
          const y = horiz ? (s.edge === 'bottom' ? box.y + box.h - inset : box.y + inset) : box.y + box.h * s.k;
          const sx = horiz ? x : (s.edge === 'left' ? box.x : box.x + box.w);
          const sy = horiz ? (s.edge === 'bottom' ? box.y + box.h : box.y) : y;
          const born = real;
          // When it spits (from its birth): staggered, a little quicker as it goes.
          const fires = [];
          for (let t = 1.2 + (n % 3) * 0.45 + rand(0, 0.2); born + t < END - 0.4; t += Math.max(1.0, 1.5 - t * 0.05)) fires.push(t);
          const f = new Sunflower({ x, y, sx, sy, face: Math.atan2(soul.y - y, soul.x - x), turn: 1.55, fires, count: 5, spread: 0.06, life: END - born, soul });
          flowers.push(f);
          bullets.push(f);
          sfx('rustle');
        }
        spitSeeds(bullets, flowers, 44, done);
      },
    };
  },

  // DANDELION CLOCKS (in flower): white clocks come up about the box (they
  // hurt to touch). It breathes out, long and slow (wind lines show it
  // coming), and every clock comes apart: the seeds go with its breath, fast,
  // then float, rocking. New clocks; another breath, the other way round the
  // yard; then from above.
  btClocks(box, density, { rand }) {
    let real = 0;
    let n = 0;
    const clocks = [];
    const done = new Set();
    const breaths = [
      { grow: 0.2, blow: 2.4, wind: { x: -54, y: -4 }, dir: -1 },
      { grow: 3.0, blow: 5.4, wind: { x: 54, y: -6 }, dir: 1 },
      { grow: 6.0, blow: 8.4, wind: { x: -46, y: 18 }, dir: -1 },
    ];
    let lined = 0;
    return {
      duration: 11.0,
      update: (dt, bullets, soul) => {
        real += dt / density;
        while (n < breaths.length && real >= breaths[n].grow) {
          const b = breaths[n++];
          const count = 5 + (n > 1 ? 1 : 0);
          for (let i = 0; i < count; i++) {
            let x = 0;
            let y = 0;
            // Spread about, never right on top of you.
            for (let tries = 0; tries < 10; tries++) {
              x = rand(box.x + 8, box.x + box.w - 8);
              y = rand(box.y + 8, box.y + box.h - 10);
              if (Math.hypot(x - soul.x, y - soul.y) > 18) break;
            }
            const c = new Clock({ x, y, bud: 0.7 + i * 0.08, blowAt: b.blow - b.grow + i * 0.04, wind: b.wind, seeds: 13 });
            clocks.push(c);
            bullets.push(c);
          }
          sfx('rustle');
        }
        if (lined < breaths.length && real >= breaths[lined].blow - 0.8) {
          bullets.push(breathLines(box, breaths[lined].dir));
          sfx('whoosh');
          lined++;
        }
        blowClocks(bullets, clocks, done);
      },
    };
  },

  // STILL GROWING: its finale. The music cuts; it says its line (`finale foe`
  // in text/enemies/barrow_tortoise.txt) and the song comes back in at its
  // drop; the box tears out to the whole stage, its garden over the sky.
  //   1. EVERY SEED AT ONCE (about 12 s): the whole stage is its garden.
  //      Furrows sown across it, row after row, coming up in thorns; beans
  //      climbing up out of the ground between; windfalls dropping and
  //      splitting along the bottom.
  //   2. THE SEED (about 16 s): its soul rule. Your SHADOW is a SEED planted
  //      at the foot of the stage, and it can only GROW: up, never down;
  //      LEFT and RIGHT lean it, UP grows faster, DOWN slower. Ash falls off
  //      its shell, bramble hedges grow across ahead of you with a gap, ash
  //      waves come down with a gap in them. Reach the top and you flower, and
  //      a new seed is planted at the foot; your stalks stay, a garden of
  //      your own.
  //   3. THE SHELL (about 12 s): the song climbs (G). It pulls in and its
  //      shell slides across the whole stage, faster and faster, every stop
  //      a stamp; sunflowers come up all round the edge and turn to you; then
  //      windfalls raining as well, everything it has. Then it's spent: its
  //      garden goes to seed and drifts away, the last apple falls, and it
  //      pulls its head in (tortoiseStage.js).
  // About 46 s. Everything warns before it can hurt; hits are FINALE_DMG.
  btLastSpring(box, density, { rand }) {
    const HOME = { x: box.x, y: box.y, w: box.w, h: box.h };
    const STAGE = { x: 3, y: 3, w: 314, h: 158 };
    const TEAR_AT = 1.5;
    const SLAM = 0.45;
    const SOW_AT = 2.3;
    const SEED_AT = SOW_AT + 12.4;
    const SHELL_AT = SEED_AT + 16.6;
    const ALL_AT = SHELL_AT + 8.4;
    const SPENT_AT = ALL_AT + 3.4;
    const END = SPENT_AT + 3.2;
    const reshape = (t) => {
      const open = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
      for (const key of ['x', 'y', 'w', 'h']) box[key] = HOME[key] + (STAGE[key] - HOME[key]) * open;
    };
    // What its stage draws (tortoiseStage.js reads box.tear.tortoise).
    const st = { t: 0, torn: 0, loom: 0, glow: 0, quake: 0, say: false, grow: 0, seed: 0, spent: 0, spentAt: SPENT_AT, sun: 0, away: 0 };
    let real = 0;
    let cut = false;
    let slammed = false;
    let climbed = false;
    const push = (bullets, b) => {
      if (b.dmg === null || b.dmg === undefined) b.dmg = FINALE_DMG;
      bullets.push(b);
      return b;
    };
    // Everything in the air goes harmless, and fades out where it is.
    const calm = (bullets) => {
      for (const b of bullets) {
        if (b.__calm) continue;
        b.__calm = true;
        b.harmless = true;
        b.edgeDistance = () => Infinity;
        const draw = b.draw.bind(b);
        const from = b.age ?? 0;
        const gone = () => ((b.age ?? from) - from) / 0.5;
        b.draw = (ctx) => {
          ctx.save();
          ctx.globalAlpha *= Math.max(0, 1 - gone());
          draw(ctx);
          ctx.restore();
        };
        b.isGone = () => gone() >= 1 || (b.age === undefined);
      }
    };
    const floor = STAGE.y + STAGE.h;
    const apples = [];
    const spilled = new Set();
    const shells = [];
    const stampedSet = new Set();
    const flowers = [];
    const spat = new Map();
    // Everything it lets go of comes out through `push`, at its finale's strength.
    const out = (bullets) => ({ push: (b) => push(bullets, b) });

    // Part 1: the rows to sow, down the stage and back, each from its own side.
    const ROWS = [];
    for (let i = 0; i < 9; i++) ROWS.push({ at: 0.3 + i * 1.15, y: STAGE.y + 30 + ((i * 3) % 8) * 16, dir: i % 2 ? 1 : -1 });
    let rowMade = 0;
    let climbMade = 0;
    const CLIMBS = [1.2, 4.6, 8.0];
    let nextApple = SOW_AT + 2.0;

    // Part 2: the seed.
    let stalks = null;
    let mover = null;
    let planted = false;
    let nextHedge = 0;
    let nextClod = 0;
    let nextWave = 0;
    let replantAt = -1;

    // Part 3: the shell and the sunflowers.
    let shell = null;
    let slides = 0;
    let nextSlide = SHELL_AT + 0.6;
    const SLIDES = [{ speed: 150, dist: 520 }, { speed: 175, dist: 600 }, { speed: 205, dist: 680 }, { speed: 230, dist: 500 }];
    let flowersMade = false;
    let allMade = false;
    let nextRain = ALL_AT;
    let spentDone = false;

    return {
      duration: END,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        real += dt / density;
        const t = real;
        reshape(t);
        box.tear = { tortoise: st };
        st.t = t;
        st.torn = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
        st.say = t > 0.02 && t < 2.3;
        st.loom = ease(t / 0.9) * (1 - ease((t - SPENT_AT) / 1.4));
        st.glow = Math.min(1, t / 0.5) * (1 - 0.8 * ease((t - SPENT_AT) / 1.2));
        st.grow = ease((t - SOW_AT) / 3) * (1 - 0.6 * ease((t - SPENT_AT) / 1.5));
        st.seed = t >= SEED_AT && t < SHELL_AT ? 1 : 0;
        st.sun = ease((t - SEED_AT) / 1.5) * (1 - ease((t - SHELL_AT) / 1));
        // (While its shell is sliding about the box, it isn't on its spot: it's in there.)
        st.away = ease((t - SHELL_AT - 0.3) / 0.4) * (1 - ease((t - SPENT_AT + 0.4) / 0.6));
        st.spent = ease((t - SPENT_AT) / 1.6);
        st.quake = t < TEAR_AT ? 1 : t >= ALL_AT && t < SPENT_AT ? 1 : 0.25;

        // The song: cut, its line, then the drop (D); the climb (G) for the shell.
        // (draft) And its sounds (finaleSounds.js): the stinger in the silence (the shell grinding round,
        // an earth drum, the flowers), the box tearing, a swell into the seeds, a hit on the climb, the
        // shell settling as it's spent. (Timed to its own song, A Hundred Springs.)
        if (!cut) { cut = true; music.play(null); sfx('stingTortoise'); }
        if (!slammed && t >= SLAM) { slammed = true; music.play('barrowTortoise', null, 'D'); }
        if (!st.tore && t >= TEAR_AT) { st.tore = true; sfx('ultTear'); }
        if (!st.turned && t >= SEED_AT - 0.33) { st.turned = true; sfx('ultAct'); }
        if (!climbed && t >= SHELL_AT - 0.3) { climbed = true; music.play('barrowTortoise', null, 'G'); sfx('boom'); }
        if (!st.settled && t >= SPENT_AT) { st.settled = true; sfx('lastTortoise'); }

        // --- 1. EVERY SEED AT ONCE ---
        while (rowMade < ROWS.length && t >= SOW_AT + ROWS[rowMade].at) {
          const row = ROWS[rowMade++];
          // (Later rows come at you: a little below you, so the shoots reach up at you.)
          const y = Math.min(Math.max(rowMade > 5 ? soul.y + 8 : row.y, STAGE.y + 20), floor - 4);
          const spacing = 8;
          const count = Math.floor((STAGE.w - 8) / spacing);
          const skipAt = Math.max(2, Math.min(count - 4, Math.floor((soul.x - STAGE.x) / spacing) + Math.floor(rand(-6, 6))));
          push(bullets, furrow(STAGE.x + 2, y, STAGE.x + STAGE.w - 2, y, 0.5 + count * 0.025 + 2.6));
          for (let i = 0; i < count; i++) {
            const x = row.dir < 0 ? STAGE.x + STAGE.w - 5 - i * spacing : STAGE.x + 5 + i * spacing;
            const slot = Math.floor((x - STAGE.x - 5) / spacing);
            if (slot >= skipAt && slot <= skipAt + 2) continue;
            push(bullets, new Sprout({ x, y, warn: 0.3 + i * 0.022, sit: 0.6, tall: 16, stand: 1.3 }));
          }
          sfx('rustle');
        }
        while (climbMade < CLIMBS.length && t >= SOW_AT + CLIMBS[climbMade]) {
          climbMade++;
          for (let i = 0; i < 3; i++) {
            const x0 = STAGE.x + STAGE.w * ((i + 0.5 + (climbMade % 2) * 0.5) / 3.5) + rand(-6, 6);
            const path = [];
            for (let y = floor + 2; y >= STAGE.y + 6; y -= 4) path.push([x0 + Math.sin(y * 0.15 + i) * 6, y]);
            push(bullets, new Vine({ path, warn: 0.8, speed: 70, until: 4.2 }));
          }
        }
        if (t >= nextApple && t < SEED_AT - 2.2) {
          nextApple = t + 0.55;
          const x = Math.min(Math.max(soul.x + rand(-60, 60), STAGE.x + 6), STAGE.x + STAGE.w - 6);
          apples.push(push(bullets, new Apple({ x, top: STAGE.y + 4, floor, hang: 0.65, g: 260, vx: rand(-14, 14) })));
        }
        if (t >= SOW_AT && t < SOW_AT + 3) box.hint = 'Its whole garden at once.\nKeep off the rows!';
        else if (box.hint?.startsWith('Its whole')) delete box.hint;

        // --- 2. THE SEED ---
        if (!planted && t >= SEED_AT) {
          planted = true;
          // A breath of quiet: what's left of the rows goes harmless and fades.
          calm(bullets);
          stalks = new Stalks();
          stalks.life = SHELL_AT + 1.2 - t;
          stalks.dmg = 0;
          bullets.push(stalks);
          mover = new SeedMover(stalks);
          soul.x = STAGE.x + STAGE.w / 2;
          soul.y = floor - SOUL_INSET;
          stalks.plant(soul.x, soul.y);
          soul.mover = mover;
          soul.modeFlash = 0.4;
          nextHedge = t + 1.2;
          nextClod = t + 1.0;
          nextWave = t + 4.5;
          box.hint = 'Your SHADOW is a SEED. It only GROWS UP.\nLEFT, RIGHT lean it. DOWN: grow slowly.';
          sfx('shimmer');
        }
        if (planted && t < SHELL_AT) {
          if (box.hint?.startsWith('Your SHADOW') && t >= SEED_AT + 4.5) delete box.hint;
          const k = (t - SEED_AT) / (SHELL_AT - SEED_AT);
          // At the top: it flowers, and a new seed goes in at the foot.
          if (replantAt < 0 && soul.y <= STAGE.y + SOUL_INSET + 1) {
            stalks.bloom(soul.x, soul.y);
            replantAt = t + 0.45;
            soul.iframes = Math.max(soul.iframes, 0.6);
            sfx('shimmer');
          }
          if (replantAt >= 0 && t >= replantAt) {
            replantAt = -1;
            soul.x = Math.min(Math.max(soul.x + (soul.x > STAGE.x + STAGE.w / 2 ? -70 : 70), STAGE.x + 20), STAGE.x + STAGE.w - 20);
            soul.y = floor - SOUL_INSET;
            soul.iframes = Math.max(soul.iframes, 0.5);
            stalks.plant(soul.x, soul.y);
            soul.modeFlash = 0.3;
          }
          // Bramble hedges grow in across the way ahead, from both sides, a gap left.
          if (t >= nextHedge && t < SHELL_AT - 1.2) {
            nextHedge = t + 1.75 - k * 0.5;
            const y = soul.y - 46 - rand(0, 10);
            if (y > STAGE.y + 12) {
              const gx = Math.min(Math.max(soul.x + rand(-46, 46), STAGE.x + 20), STAGE.x + STAGE.w - 20);
              const hole = 12 - k * 2;
              const left = [];
              for (let x = STAGE.x - 2; x <= gx - hole; x += 4) left.push([x, y + Math.sin(x * 0.2) * 2]);
              const right = [];
              for (let x = STAGE.x + STAGE.w + 2; x >= gx + hole; x -= 4) right.push([x, y + Math.sin(x * 0.2) * 2]);
              if (left.length > 1) push(bullets, new Vine({ path: left, warn: 0.5, speed: 260, until: 3.4 }));
              if (right.length > 1) push(bullets, new Vine({ path: right, warn: 0.5, speed: 260, until: 3.4 }));
              sfx('rustle');
            }
          }
          // Ash falling off its shell, onto your way.
          if (t >= nextClod && t < SHELL_AT - 0.8) {
            nextClod = t + 0.42 - k * 0.14;
            const x = Math.min(Math.max(soul.x + rand(-50, 50), STAGE.x + 4), STAGE.x + STAGE.w - 4);
            push(bullets, new Shot({ x, y: STAGE.y - 3, vy: 54, art: 'btClod', life: 4 }));
          }
          // A wave of ash coming down, its gap swinging along it, ahead of you.
          if (t >= nextWave && t < SHELL_AT - 2) {
            nextWave = t + 3.6 - k;
            if (soul.y - 30 > STAGE.y + 14) {
              const dir = Math.random() < 0.5 ? -1 : 1;
              const mid = Math.min(Math.max(soul.x + rand(-40, 40), STAGE.x + 30), STAGE.x + STAGE.w - 30);
              push(bullets, new AshWave({ box: STAGE, axis: 'y', dir: 1, speed: 28, thick: 10, gap: 30, warn: 1.1, gapAt: (u) => mid + dir * Math.sin(u * 1.1) * 24 }));
              sfx('shake');
            }
          }
        }
        if (planted && t >= SHELL_AT && soul.mover === mover) {
          soul.mover = null;
          soul.modeFlash = 0.3;
        }

        // --- 3. THE SHELL ---
        if (slides < SLIDES.length && t >= nextSlide && t < SPENT_AT - 1.5) {
          const { speed, dist } = SLIDES[slides++];
          const r = 18;
          const x = shell ? shell.end[0] : STAGE.x + STAGE.w - r - 2;
          const y = shell ? shell.end[1] : STAGE.y + STAGE.h / 2;
          const angle = Math.atan2(soul.y - y, soul.x - x) + rand(-0.1, 0.1);
          shell = push(bullets, new ShellSlide({ box: STAGE, x, y, angle, dist, speed, r, warn: shells.length ? 0.6 : 0.9, sit: 0.5, ring: 70, ahead: 0.55 }));
          shells.push(shell);
          nextSlide = t + shell.warn + shell.slide + shell.sit;
          sfx('whoosh');
        }
        if (!flowersMade && t >= SHELL_AT + 1.4) {
          flowersMade = true;
          // Sunflowers all round the edge, turning to your light.
          const ring = [[0.15, 'bottom'], [0.5, 'bottom'], [0.85, 'bottom'], [0.3, 'top'], [0.7, 'top'], [0.5, 'left']];
          ring.forEach(([k, edge], i) => {
            const horiz = edge === 'bottom' || edge === 'top';
            const x = horiz ? STAGE.x + STAGE.w * k : STAGE.x + 10;
            const y = horiz ? (edge === 'bottom' ? floor - 10 : STAGE.y + 10) : STAGE.y + STAGE.h * k;
            const sx = horiz ? x : STAGE.x;
            const sy = horiz ? (edge === 'bottom' ? floor : STAGE.y) : y;
            const fires = [];
            for (let f = 1.6 + i * 0.35; SHELL_AT + 1.4 + f < SPENT_AT - 0.4; f += Math.max(0.9, 1.6 - f * 0.08)) fires.push(f);
            flowers.push(push(bullets, new Sunflower({ x, y, sx, sy, face: Math.atan2(soul.y - y, soul.x - x), turn: 1.15, fires, count: 3, life: SPENT_AT - (SHELL_AT + 1.4), soul })));
          });
          box.hint = 'Every flower on its back turns to your light.';
        }
        if (box.hint?.startsWith('Every flower') && t >= SHELL_AT + 4.5) delete box.hint;
        // Everything at once: windfalls raining down as well.
        if (!allMade && t >= ALL_AT) {
          allMade = true;
          box.hint = 'Everything it has left!';
          sfx('flare');
        }
        if (allMade && t >= nextRain && t < SPENT_AT - 0.6) {
          nextRain = t + 0.26;
          const x = Math.min(Math.max(soul.x + rand(-90, 90), STAGE.x + 6), STAGE.x + STAGE.w - 6);
          if (Math.abs(x - soul.x) > 10) apples.push(push(bullets, new Apple({ x, top: STAGE.y + 4, floor, hang: 0.5, g: 300, vx: rand(-20, 20) })));
        }
        if (box.hint?.startsWith('Everything') && t >= ALL_AT + 2) delete box.hint;

        // What its pieces let go of (always from here, never from inside them).
        if (t < SPENT_AT) {
          spillApples(out(bullets), apples, spilled, 40, 1.6);
          stamped(out(bullets), shells, stampedSet, 10, 44);
          spitSeeds(out(bullets), flowers, 62, spat);
        }
        // Spent: nothing more comes; what's in the air is harmless, and fades.
        if (t >= SPENT_AT && !spentDone) {
          spentDone = true;
          calm(bullets);
          if (box.hint) delete box.hint;
        }
      },
    };
  },
};
