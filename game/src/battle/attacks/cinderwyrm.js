import { defineBulletArt, Shot, Line } from '../projectiles.js';
import { makeSprite } from '../../engine/sprite.js';
import { sfx } from '../../audio/music.js';
import { wyrmBox, wyrmPulse, WYRM_MOUTH } from '../wyrmStage.js';

// THE CINDERWYRM's attacks in its first three phases (rebuilt 5 Dec 2026 for the new dragon). The black
// dragon at its cave mouth: very old, very tired, still on fire. Everything it has is its fire, its old
// body and what it burned, and each comes from where that part of it is on the stage
// (src/battle/wyrmStage.js): its head hangs over the box's top left corner, the fire in its ribs is to
// the right, its wings stand up behind, its hand is planted by the box.
//   wyrmBreath   CINDERBREATH: the fire climbs its throat, its head thrusts down, and a jet of fire
//                comes in from the top left corner aimed at you and sweeps toward the nearer edge
//                (the warning's arrows show which way). A second gout closes in from the far side:
//                a wedge is left between them. Wings open, the first sweeps back again.
//   wyrmScales   SHED SCALES: its wings shake and its old scales fall in rows, rocking like leaves,
//                and crack into shards that skid along the floor.
//   wyrmRings    SMOKE RINGS: rings of smoke out of its nostrils across the box, each with a gap,
//                sparks thrown out of them; later one off the fire in its ribs as well.
//   wyrmTail     THE TAIL: its spined tail comes through the box in a long wave; spines flick off it.
//   wyrmWings    WINGBEAT (wings open): the wings go up, then come down: a gale that shoves your
//                shadow, full of ash and embers; between beats, nothing.
//   wyrmClaws    CLAW RAKE (wings open): its hand goes up over the box and comes down: three gouges
//                scratched across the floor, then split open with fire; later two rakes crossing.
//   wyrmRoof     CINDER FALL (wings open): its wings shake burning cinders down onto marked spots;
//                each splash rings out.
//   wyrmHeart    THE FIRE INSIDE (the old fire): its heartbeat, a ring of fire out of its ribs with
//                a gap on every beat; quicker, then stumbling.
//   wyrmBurned   WHAT BURNED (the old fire): the shapes of what it burned stand up out of the ash,
//                glowing at the edges, and crumble outward.
// Its last phase has its own attacks and its ultimate: cinderwyrmMega.js.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`.
// `update` is given dt times `density`, so everything keeps its own real clock
// (`real += dt / density`) and uses `density` only for how much there is. The
// battle multiplies a new Shot's vx/vy by its speed setting; the custom pieces
// below move by their own clocks (`drives`: the battle bot runs their own
// update ahead to read them).

const FIRE = { S: '#8e8573', b: '#3a1208', g: '#8a2a0c', G: '#de5a16', y: '#fff0b4', k: '#0b0a10', c: '#17161d', C: '#25242c', D: '#3d3c43', s: '#463f38', p: '#6a6560', f: '#9a9690', F: '#c8c4bc', h: '#2e2924', H: '#5e564c' };

// One of its old scales, falling (dark, edged lighter, a glint of ember).
defineBulletArt('wyrmScale', {
  frames: [['.SDS.', 'DsSsD', 'sDsDs', '.sGs.', '..g..'], ['.DSD.', 'SsDsS', 'sssss', '.sGs.', '..g..']],
  palette: FIRE,
  radius: 2.6,
  frameSeconds: 0.18,
});
// A shard of a scale, skidding.
defineBulletArt('wyrmShard', {
  frames: [['.D.', 'SsS', '.G.'], ['S..', '.sD', '..G']],
  palette: FIRE,
  radius: 1.5,
  frameSeconds: 0.1,
});
// An ember of its fire.
defineBulletArt('wyrmCinder', {
  frames: [['.G.', 'GyG', '.g.'], ['.g.', 'gGg', '.b.']],
  palette: FIRE,
  radius: 1.6,
  frameSeconds: 0.08,
});
// A flake of ash in the gale.
defineBulletArt('wyrmAsh', {
  frames: [['f.', 'Ff'], ['.f', 'fF']],
  palette: FIRE,
  radius: 1.3,
  frameSeconds: 0.15,
});
// A spine flicked off its tail.
defineBulletArt('wyrmSpine', {
  frames: [['.H.', 'hHh', '.h.', '.h.']],
  palette: FIRE,
  hitbox: { w: 2, h: 4 },
  rotate: true,
});
// A burning cinder shaken off its wings.
defineBulletArt('wyrmDrop', {
  frames: [['.G.', 'GyG', 'GGG', '.g.'], ['.G.', 'GGG', 'GyG', '.g.']],
  palette: FIRE,
  radius: 1.8,
  frameSeconds: 0.1,
});
// Where something will land (harmless).
defineBulletArt('wyrmMark', {
  frames: [['g...g', '..G..', 'g...g'], ['.g.g.', 'g.G.g', '.g.g.']],
  palette: FIRE,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});
// Its breath, a gout of fire (the ultimate's torrent).
defineBulletArt('wyrmFire', {
  frames: [['..gg..', '.gGGg.', 'gGyyGg', '.gGGg.', '..gg..'], ['..g...', '.gGGg.', 'gGyyGg', 'gGGGg.', '.g..g.']],
  palette: FIRE,
  radius: 2.6,
  frameSeconds: 0.06,
});

const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.85);
const segDist = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax;
  const dy = by - ay;
  const L = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
};

// Something drawn only (a painted cue): never hurts.
class Deco {
  constructor({ life, paint, under = false }) {
    Object.assign(this, { life, paint, under });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
  }

  update(dt) { this.age += dt; }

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

// CINDERBREATH: a jet of fire from (ox, oy), at angle `a0` (a dotted line
// shows its aim and an arrow its sweep for `warn` seconds), then it pours for
// `pour` seconds while it turns to `a1`, and goes out.
class Jet {
  constructor({ ox, oy, a0, a1, warn = 1.0, pour = 1.5, width = 11, length = 260, dmg = null }) {
    Object.assign(this, { ox, oy, a0, a1, warn, pour, width, length, dmg });
    this.age = 0;
    this.grazed = false;
    this.drives = true;
    this.x = ox;
    this.y = oy;
  }

  angle() {
    const t = this.age - this.warn;
    return this.a0 + (this.a1 - this.a0) * ease(t / this.pour);
  }

  get active() { return this.age >= this.warn + 0.08 && this.age < this.warn + this.pour; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.pour + 0.3; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const a = this.angle();
    // It widens a little as it goes, like a real gout of fire.
    const d = segDist(px, py, this.ox, this.oy, this.ox + Math.cos(a) * this.length, this.oy + Math.sin(a) * this.length);
    const along = Math.max(0, (px - this.ox) * Math.cos(a) + (py - this.oy) * Math.sin(a));
    return d - (this.width / 2) * (0.6 + 0.4 * Math.min(1, along / 90));
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // Its aim, dotted, and an arrow at the far end showing which way it will turn.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#de5a16';
      const a = this.a0;
      for (let d = 4; d < this.length; d += 6) ctx.fillRect(Math.round(this.ox + Math.cos(a) * d), Math.round(this.oy + Math.sin(a) * d), 2, 1);
      const dir = Math.sign(this.a1 - this.a0);
      for (let d = 30; d < 160; d += 40) {
        const x = this.ox + Math.cos(a) * d;
        const y = this.oy + Math.sin(a) * d;
        const nx = -Math.sin(a) * dir;
        const ny = Math.cos(a) * dir;
        for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(x + nx * (4 + k * 2) - Math.cos(a) * k), Math.round(y + ny * (4 + k * 2) - Math.sin(a) * k), 1, 1);
        for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(x + nx * (4 + k * 2) + Math.cos(a) * k), Math.round(y + ny * (4 + k * 2) + Math.sin(a) * k), 1, 1);
      }
      ctx.restore();
      return;
    }
    const t = this.age - this.warn;
    const fade = t < 0.08 ? t / 0.08 : t > this.pour ? Math.max(0, 1 - (t - this.pour) / 0.3) : 1;
    const a = this.angle();
    ctx.translate(this.ox, this.oy);
    ctx.rotate(a);
    ctx.globalAlpha = fade;
    // Layers: a dark red sheath, the ember body, a white-hot core, flickering.
    const w = this.width;
    for (const [col, k] of [['#8a2a0c', 1], ['#de5a16', 0.68], ['#fff0b4', 0.28]]) {
      ctx.fillStyle = col;
      for (let x = 0; x < this.length; x += 3) {
        const grow = 0.6 + 0.4 * Math.min(1, x / 90);
        const flick = 1 + 0.18 * Math.sin(x * 0.4 - this.age * 40);
        const h = Math.max(1, w * k * grow * flick);
        ctx.fillRect(x, Math.round(-h / 2), 3, Math.round(h));
      }
    }
    ctx.restore();
  }
}

// A ring going out from (cx, cy) at `speed`, with a gap `gapW` wide (radians)
// at angle `gap`. `look`: 'smoke' (grey, slow, sparks turning in it) or 'fire'.
class Ring {
  constructor({ cx, cy, speed, gap, gapW = 0.7, thick = 4, look = 'smoke', life = 6, warn = 0 }) {
    Object.assign(this, { cx, cy, speed, gap, gapW, thick, look, life, warn });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.x = cx;
    this.y = cy;
  }

  get r() { return Math.max(0, (this.age - this.warn) * this.speed); }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.life; }

  inGap(px, py) {
    const a = Math.atan2(py - this.cy, px - this.cx);
    const off = Math.abs(((a - this.gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    return off < this.gapW / 2;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn + 0.05) return Infinity;
    if (this.inGap(px, py)) return Infinity;
    return Math.abs(Math.hypot(px - this.cx, py - this.cy) - this.r) - this.thick / 2;
  }

  draw(ctx) {
    ctx.save();
    const left = this.warn + this.life - this.age;
    if (left < 0.3) ctx.globalAlpha = Math.max(0, left / 0.3);
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = this.look === 'fire' ? '#de5a16' : '#c8c4bc';
      ctx.fillRect(Math.round(this.cx) - 1, Math.round(this.cy) - 1, 3, 3);
      ctx.restore();
      return;
    }
    const r = this.r;
    const n = Math.max(16, Math.floor(r * 1.4));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const off = Math.abs(((a - this.gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (off < this.gapW / 2) continue;
      const x = this.cx + Math.cos(a) * r;
      const y = this.cy + Math.sin(a) * r;
      if (this.look === 'fire') {
        ctx.fillStyle = i % 3 ? '#de5a16' : '#fff0b4';
        ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
      } else {
        ctx.fillStyle = i % 2 ? '#9a9690' : '#6a6560';
        ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
        if (i % 5 === 0) { ctx.fillStyle = '#de5a16'; ctx.fillRect(Math.round(x + Math.sin(this.age * 6 + i) * 2), Math.round(y), 1, 1); }
      }
    }
    ctx.restore();
  }
}

// One of its old scales, falling like a leaf: it rocks side to side as it
// drops, and cracks into shards on the floor (the attack makes the shards).
class Leaf {
  constructor({ x, y, floor, fall = 30, rock = 14, rate = 2.6, warn = 0.5, drift = 0 }) {
    Object.assign(this, { x0: x, y0: y, floor, fall, rock, rate, warn, drift });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.x = x;
    this.y = y;
    this.landed = false;
    this.art = new Shot({ x: 0, y: 0, art: 'wyrmScale' }).art;
  }

  pos(age) {
    const t = Math.max(0, age - this.warn);
    return { x: this.x0 + Math.sin(t * this.rate) * this.rock + this.drift * t, y: Math.min(this.floor, this.y0 + this.fall * t) };
  }

  update(dt) {
    this.age += dt;
    const p = this.pos(this.age);
    this.x = p.x;
    this.y = p.y;
    if (this.y >= this.floor) this.landed = true;
  }

  isGone() { return this.landed; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - 2.8;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // Where it will come in: a dot at the top, blinking.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#696154';
      ctx.fillRect(Math.round(this.x0) - 2, Math.round(this.y0) + 3, 5, 1);
      ctx.restore();
      return;
    }
    const frame = this.art.frames[Math.floor(this.age / 0.18) % this.art.frames.length];
    const tilt = Math.cos((this.age - this.warn) * this.rate) * 0.6;
    ctx.translate(this.x, this.y);
    ctx.rotate(tilt);
    ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
    ctx.restore();
  }
}

// THE TAIL: a chain of `n` segments running along a wave through the box at
// `speed` (dir -1 from the right, 1 from the left), around row `yc`, `amp` up
// and down, so its troughs and crests leave room. The tail is thickest at its
// root and thins to the spade at the tip, which comes first.
class Tail {
  constructor({ box, yc, dir, speed = 70, amp = 18, wave = 0.07, n = 26, gap = 4.2, warn = 0.9 }) {
    Object.assign(this, { box, yc, dir, speed, amp, wave, n, gap, warn });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.x0 = dir < 0 ? box.x + box.w + 8 : box.x - 8;
    this.x = this.x0;
    this.y = yc;
  }

  seg(i) {
    // The tip is i = 0, out in front; the root trails behind.
    const t = Math.max(0, this.age - this.warn);
    const x = this.x0 + this.dir * (this.speed * t - i * this.gap);
    const y = this.yc + Math.sin(x * this.wave + this.age * 1.4) * this.amp;
    return { x, y, r: 1.6 + (i / this.n) * 3.2 };
  }

  update(dt) {
    this.age += dt;
    const p = this.seg(0);
    this.x = p.x;
    this.y = p.y;
  }

  isGone() {
    if (this.age < this.warn) return false;
    const last = this.seg(this.n - 1).x;
    return this.dir < 0 ? last < this.box.x - 20 : last > this.box.x + this.box.w + 20;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    let best = Infinity;
    for (let i = 0; i < this.n; i++) {
      const s = this.seg(i);
      if (Math.abs(s.x - px) > 12) continue;
      best = Math.min(best, Math.hypot(px - s.x, py - s.y) - s.r);
    }
    return best;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // The path it will take, dotted, from the side it comes in.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#696154';
      for (let x = this.box.x; x < this.box.x + this.box.w; x += 4) {
        ctx.fillRect(x, Math.round(this.yc + Math.sin(x * this.wave + this.age * 1.4) * this.amp), 2, 1);
      }
      ctx.restore();
      return;
    }
    for (let i = this.n - 1; i >= 0; i--) {
      const s = this.seg(i);
      ctx.fillStyle = '#0b0a10';
      ctx.fillRect(Math.round(s.x - s.r - 1), Math.round(s.y - s.r - 1), Math.round(s.r * 2 + 2), Math.round(s.r * 2 + 2));
      ctx.fillStyle = i % 3 === 0 ? '#696154' : '#463f38';
      ctx.fillRect(Math.round(s.x - s.r), Math.round(s.y - s.r), Math.round(s.r * 2), Math.round(s.r * 2));
      ctx.fillStyle = '#8e8573';
      ctx.fillRect(Math.round(s.x - s.r), Math.round(s.y - s.r), Math.round(s.r * 2), 1);
      if (i % 4 === 2) { ctx.fillStyle = '#de5a16'; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
      if (i % 3 === 1) { ctx.fillStyle = '#857a6c'; ctx.fillRect(Math.round(s.x), Math.round(s.y - s.r - 2), 1, 2); }
    }
    const tip = this.seg(0);
    ctx.fillStyle = '#5e564c';
    ctx.fillRect(Math.round(tip.x - 3 * this.dir), Math.round(tip.y - 1), 3, 3);
    ctx.restore();
  }
}

// WHAT BURNED: a shape of something it burned stands up out of the ash at (x, y)
// (its feet): a tree, a cottage, a cart, a scarecrow. It shows as a glowing
// outline for `warn`, stands solid (and burning at the edges) for `stand`, then
// crumbles (the attack throws the ash).
const SHAPES = {
  tree: ['....kk.k....', '.k..kkk..k..', '..kkkkkkk...', 'k..kkkkk..k.', '.kk.kkk.kk..', '...kkkkk....', '.....kk.....', '.....kk.....', '.....kk.....', '....kkkk....'],
  cottage: ['.....kk.....', '....kkkk.k..', '...kkkkkkk..', '..kkkkkkkkk.', '.kkkkkkkkkkk', '..kk.kkk.kk.', '..kk.kkk.kk.', '..kkkkkkkkk.', '..kkkk.kkkk.', '..kkkk.kkkk.'],
  cart: ['............', '............', '.k........k.', '.kkkkkkkkkk.', '.kkkkkkkkkk.', '..kkkkkkkk..', '..k......k..', '.kkk....kkk.', 'k.k.k..k.k.k', '.kkk....kkk.'],
  scarecrow: ['.....kk.....', '....kkkk....', '.....kk.....', 'kkkkkkkkkkkk', 'k...kkkk...k', '....kkkk....', '....kkkk....', '.....kk.....', '.....kk.....', '.....kk.....'],
};
const SHAPE_SPRITES = {};
for (const [name, rows] of Object.entries(SHAPES)) {
  SHAPE_SPRITES[name] = makeSprite(rows.map((r) => r.replace(/k/g, 'k')), { k: '#0b0a10' });
}
class Burned {
  constructor({ x, y, shape, warn = 1.0, stand = 1.1, scale = 1 }) {
    Object.assign(this, { x, y, shape, warn, stand, scale });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.rows = SHAPES[shape];
    this.w = this.rows[0].length * scale;
    this.h = this.rows.length * scale;
  }

  get burst() { return this.age >= this.warn + this.stand; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.stand + 0.25; }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0.12 || t > this.stand) return Infinity;
    const dx = Math.max(Math.abs(px - this.x) - this.w * 0.36, 0);
    const dy = Math.max(Math.abs(py - (this.y - this.h / 2)) - this.h * 0.45, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    ctx.save();
    const t = this.age - this.warn;
    const x0 = Math.round(this.x - this.w / 2);
    const y0 = Math.round(this.y - this.h);
    const s = this.scale;
    if (t < 0) {
      // Its outline, glowing up out of the ash.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#8a2a0c';
      this.rows.forEach((row, j) => [...row].forEach((c, i) => {
        if (c === '.') return;
        const edge = this.rows[j - 1]?.[i] !== 'k' || row[i - 1] !== 'k' || row[i + 1] !== 'k';
        if (edge) ctx.fillRect(x0 + i * s, y0 + j * s, s, s);
      }));
      ctx.restore();
      return;
    }
    // Rising out of the floor, then standing, black, burning at its edges.
    const up = Math.min(1, t / 0.12);
    const shown = Math.round(this.rows.length * up);
    this.rows.forEach((row, j) => {
      if (j < this.rows.length - shown) return;
      [...row].forEach((c, i) => {
        if (c === '.') return;
        const edge = this.rows[j - 1]?.[i] !== 'k' || row[i - 1] !== 'k' || row[i + 1] !== 'k';
        const flick = Math.sin(this.age * 20 + i * 1.7 + j) > 0.2;
        ctx.fillStyle = edge ? (flick ? '#de5a16' : '#8a2a0c') : '#0b0a10';
        ctx.fillRect(x0 + i * s, y0 + j * s, s, s);
      });
    });
    ctx.restore();
  }
}

// --- How hard (26 November 2026: made harder; the first draft is in notes/backup-2026-11-26/job8/) ---
// The enemy file sets each phase's density: watching 2.64, wings open 2.8, the old fire 2.96 (above the Barrow
// Tortoise's 2.35 / 2.55). RISEN and OLD are the lines between them: an attack reads its phase off them.
const RISEN = 2.68;
const OLD = 2.82;
// What the density does here: `pace` is how many times as often an attack's waves come (its timetable is
// squeezed by it, then run on to the end of the turn, so the turn keeps its length); `quick` is how much
// faster the pieces that keep their own clocks go (rings, falling scales, the tail), half as strongly.
// Warnings are never shortened. Plain shots get the phase's speed from the battle, as always.
const PACE_BASE = 1.85;
const pace = (density) => density / PACE_BASE;
const quick = (density) => 1 + (density / PACE_BASE - 1) * 0.5;
// A timetable squeezed by `p`, then carried on to `until` by repeating its last `cycle` gaps.
function squeeze(times, p, until, cycle = 1) {
  const out = times.map((t) => t / p);
  const gaps = [];
  for (let i = out.length - cycle; i < out.length; i++) gaps.push(out[i] - out[i - 1]);
  for (let i = 0; out[out.length - 1] + gaps[i % cycle] <= until; i++) out.push(out[out.length - 1] + gaps[i % cycle]);
  return out;
}

// --- Shared moves ---

// Ash bursting off a crumbled shape, or a splash of fire: `n` shots out from (x, y).
function burst(bullets, x, y, n, speed, art, a0 = 0, life = 1.3, dmg = null) {
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * Math.PI * 2;
    bullets.push(new Shot({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art, life, accel: -speed * 0.35, dmg }));
  }
}

// A breath at the soul, from its mouth over the box's top left corner. It turns `sweep` radians toward
// whichever edge of the box is nearer its aim, so the way out is always the bigger side.
function breathAt(area, soul, rand, { sweep = 0.5, warn = 1.0, pour = 1.4, width = 11, dmg = null } = {}) {
  const ox = WYRM_MOUTH.x;
  const oy = WYRM_MOUTH.y;
  const a0 = Math.atan2(soul.y - oy, soul.x - ox);
  const dir = a0 < Math.PI / 4 ? -1 : 1;
  return new Jet({ ox, oy, a0, a1: a0 + dir * sweep, warn, pour, width, length: 190, dmg });
}

// A wingbeat's gale: the soul pushed toward -x (or `dir`), and ash streaming with it.
function gale(bullets, area, soul, rand, { flakes = 7, speed = 125, embers = 2, dmg = null, dir = -1 } = {}) {
  for (let i = 0; i < flakes + embers; i++) {
    const y = rand(area.y + 3, area.y + area.h - 3);
    const x = dir < 0 ? area.x + area.w + rand(4, 30) : area.x - rand(4, 30);
    bullets.push(new Shot({ x, y, vx: dir * (speed + rand(-15, 15)), vy: rand(-8, 8), art: i < flakes ? 'wyrmAsh' : 'wyrmCinder', life: 4, dmg }));
  }
}

// The wind lines that come just before a beat (harmless).
function galeCue(bullets, area, dir = -1) {
  bullets.push(new Deco({ life: 0.45, paint(ctx, d) {
    ctx.globalAlpha *= 0.55;
    ctx.fillStyle = '#c8c4bc';
    for (let i = 0; i < 7; i++) {
      const y = area.y + 6 + (i / 7) * (area.h - 12);
      const k = (d.age / 0.45 + i * 0.13) % 1;
      const x = dir < 0 ? area.x + area.w - k * area.w : area.x + k * area.w;
      ctx.fillRect(Math.round(x), Math.round(y), 10, 1);
    }
  } }));
}

// FERRIS'S SHIELD (its soul rule): round, too big, a blue tower on it. It goes
// with your shadow on the side you are moving toward (it stays turned that way
// when you stop), and it stops the breath's fire.
const SHIELD = (() => {
  const rows = ['..kkkkk..', '.kHHHHHk.', 'kHbBBBbHk', 'kHbBWBbHk', 'kHbBWBbHk', 'kHbWWWbHk', 'kHbBBBbHk', '.kHbbbHk.', '..kkkkk..'];
  return makeSprite(rows, { k: '#1a1418', H: '#b8bcc4', b: '#2a4a8a', B: '#3a6ac0', W: '#e8e4dc' });
})();
const SHIELD_HOT = (() => {
  const rows = ['..kkkkk..', '.kHHHHHk.', 'kHbBBBbHk', 'kHbBWBbHk', 'kHbBWBbHk', 'kHbWWWbHk', 'kHbBBBbHk', '.kHbbbHk.', '..kkkkk..'];
  return makeSprite(rows, { k: '#1a1418', H: '#ffffff', b: '#ffd070', B: '#fff0b4', W: '#ffffff' });
})();
class ShieldBearer {
  constructor() {
    this.dir = { x: 1, y: 0 };
    this.last = null;
    this.heat = 0;
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.on = false;
    this.x = 0;
    this.y = 0;
  }

  // Follows the soul: turns to face the way it moves (8 ways, eased).
  follow(soul, dt) {
    if (this.last) {
      const dx = soul.x - this.last.x;
      const dy = soul.y - this.last.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.25) {
        const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
        const want = { x: Math.cos(a), y: Math.sin(a) };
        const k = Math.min(1, dt * 18);
        const nx = this.dir.x + (want.x - this.dir.x) * k;
        const ny = this.dir.y + (want.y - this.dir.y) * k;
        const n = Math.hypot(nx, ny) || 1;
        this.dir = { x: nx / n, y: ny / n };
      }
    }
    this.last = { x: soul.x, y: soul.y };
    this.x = soul.x + this.dir.x * 6;
    this.y = soul.y + this.dir.y * 6;
    this.heat = Math.max(0, this.heat - dt * 1.5);
  }

  // Does it catch fire coming from (fx, fy) moving (vx, vy)? Fire touching it from in front.
  blocks(fx, fy, vx, vy) {
    if (!this.on) return false;
    if (Math.hypot(fx - this.x, fy - this.y) > 6.5) return false;
    const v = Math.hypot(vx, vy) || 1;
    return (-vx / v) * this.dir.x + (-vy / v) * this.dir.y > 0.1;
  }

  update(dt) { this.age += dt; }

  isGone() { return false; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    if (!this.on) return;
    ctx.save();
    const img = this.heat > 0.5 ? SHIELD_HOT : SHIELD;
    ctx.globalAlpha = 1;
    if (this.heat > 0.05) {
      ctx.fillStyle = `rgba(255, 240, 180, ${(0.35 * Math.min(1, this.heat)).toFixed(3)})`;
      ctx.fillRect(Math.round(this.x) - 7, Math.round(this.y) - 7, 15, 15);
    }
    ctx.drawImage(img, Math.round(this.x - 4.5), Math.round(this.y - 4.5));
    ctx.restore();
  }
}

export const CINDERWYRM_ATTACKS = {
  // CINDERBREATH: three breaths (four in the old fire), each aimed at you and
  // turning one way; risen, each turns back again the other way after.
  wyrmBreath(box, density, { rand }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    const risen = density > RISEN;
    const old = density > OLD;
    const times = squeeze(risen ? [0.2, 2.6, 5.0, 7.4] : [0.2, 2.1, 4.0, 5.9, 7.8], pace(density), risen ? 7.5 : 7.9);
    const cinders = [];
    return {
      duration: 10.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < times.length && real >= times[n]) {
          n++;
          const k = n - 1;
          const j = bullets.push(breathAt(box, soul, rand, { sweep: risen ? 0.74 : 0.8, warn: 0.9, pour: risen ? 1.15 : 1.05, width: old ? 14 : 15 }));
          const jet = bullets[j - 1];
          const dir = Math.sign(jet.a1 - jet.a0) || 1;
          // A second gout from the far side of you, closing toward the first: a wedge is left between them.
          // Watching, with every breath; wings open, with every other one (it also sweeps back); the old
          // fire, with every one again.
          if (!risen || old || k % 2 === 1) {
            bullets.push(new Jet({ ox: jet.ox, oy: jet.oy, a0: jet.a0 - dir * 1.05, a1: jet.a0 - dir * 0.46, warn: 1.0, pour: 1.15, width: 12, length: 190 }));
          }
          cinders.push({ jet, at: real + jet.warn + jet.pour * 0.6 });
          sfx('whoosh');
          if (risen) {
            // And back again the other way, after a breath.
            const back = new Jet({ ox: jet.ox, oy: jet.oy, a0: jet.a1, a1: jet.a1 - (jet.a1 - jet.a0) * 1.2, warn: jet.warn + jet.pour + 0.4, pour: 0.95, width: 11, length: 190 });
            bullets.push(back);
          }
        }
        // While each pours, it sheds cinders off its sides, drifting outward.
        for (const c of cinders) {
          const jt = c.jet;
          const tt = jt.age - jt.warn;
          if (tt < 0.1 || tt > jt.pour) continue;
          c.shed = (c.shed ?? 0) - dt / density;
          if (c.shed > 0) continue;
          c.shed = risen ? 0.05 : 0.035;
          const a = jt.angle();
          const d = rand(20, 150);
          const x = jt.ox + Math.cos(a) * d;
          const y = jt.oy + Math.sin(a) * d;
          if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) continue;
          const side = rand(0, 1) < 0.5 ? -1 : 1;
          bullets.push(new Shot({ x: x - Math.sin(a) * side * 7, y: y + Math.cos(a) * side * 7, vx: -Math.sin(a) * side * 32, vy: Math.cos(a) * side * 32, art: 'wyrmCinder', life: 1.8, accel: -6 }));
        }
        // Green cinders left along the jet's path, drifting up and fading.
        for (const c of cinders) {
          if (c.done || real < c.at) continue;
          c.done = true;
          const a = c.jet.angle();
          for (let d = 24; d < 150; d += old ? 16 : 20) {
            const x = c.jet.ox + Math.cos(a) * d;
            const y = c.jet.oy + Math.sin(a) * d;
            if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) continue;
            if (Math.hypot(x - soul.x, y - soul.y) < 10) continue;
            bullets.push(new Shot({ x, y, vx: rand(-10, 10), vy: -18, art: 'wyrmCinder', life: 1.8, warn: 0.15 }));
          }
        }
      },
    };
  },

  // SHED SCALES: its wings shake and its old scales come loose in
  // sheets, a row at a time, rocking side to side together like leaves; the
  // gap in each row rocks with it. On the floor each cracks into shards.
  wyrmScales(box, density, { rand }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    const leaves = [];
    const hard = density > RISEN;
    const q = quick(density);
    const rows = squeeze(hard ? [0.2, 1.15, 2.1, 3.05, 4.0, 4.95, 5.9, 6.85, 7.8, 8.7] : [0.2, 1.2, 2.2, 3.2, 4.2, 5.2, 6.2, 7.2, 8.2], pace(density), hard ? 8.9 : 8.6);
    return {
      duration: 10.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < rows.length && real >= rows[n]) {
          const k = n++;
          wyrmPulse('shiver', 0.45);
          const spacing = 9;
          const count = Math.floor((box.w - 4) / spacing);
          // The gap: near you, but never where you are: a step or two over, left or right by turns.
          const here = Math.floor((soul.x - box.x) / spacing);
          let at = here + (k % 2 ? 3 : -3) + Math.floor(rand(0, 2));
          // (Near a wall, it goes the other way: the gap is never over you.)
          if (at < 0 || at > count - 2) at = here - (k % 2 ? 3 : -3) - Math.floor(rand(0, 2));
          const gap = Math.max(0, Math.min(count - 2, at));
          const rock = 13 + (k % 3) * 2;
          const rate = 2.8 + (k % 2) * 0.55;
          for (let i = 0; i < count; i++) {
            if (i === gap || i === gap + 1) continue;
            const leaf = new Leaf({ x: box.x + 6 + i * spacing, y: box.y + 2, floor: box.y + box.h - 4, fall: (hard ? 50 : 40) * q, rock, rate, warn: 0.6 });
            bullets.push(leaf);
            leaves.push(leaf);
          }
          sfx('whoosh');
        }
        for (const l of leaves) {
          if (!l.landed || l.cracked) continue;
          l.cracked = true;
          // It cracks on the floor: a shard skids off each way, and one jumps up (thrown at you).
          for (const vx of [-42, 42]) bullets.push(new Shot({ x: l.x, y: l.y - 1, vx, vy: 0, art: 'wyrmShard', life: 0.9, accel: -14 }));
          l.n = (leaves.indexOf(l) % 2);
          if (Math.abs(l.x - soul.x) < (hard ? 34 : 26)) {
            const a = Math.atan2(soul.y - l.y, soul.x - l.x);
            bullets.push(new Shot({ x: l.x, y: l.y - 2, vx: Math.cos(a) * 44, vy: Math.sin(a) * 44, art: 'wyrmShard', life: 1.6 }));
          }
        }
      },
    };
  },

  // SMOKE RINGS: it breathes out in its sleep; rings drift out across the box
  // from its mouth, a gap in each, toward or away from where you are.
  wyrmRings(box, density, { rand }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    const times = squeeze([0.2, 1.2, 2.2, 3.2, 4.2, 5.1, 6.0, 6.9, 7.8, 8.6], pace(density), 8.7);
    const q = quick(density);
    let gapAt = 0;
    return {
      duration: 10.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n >= times.length || real < times[n]) return;
        const k = n++;
        // (Out of its nostrils, over the box's top left corner; each from a little further along its snout.)
        const cy = WYRM_MOUTH.y - 8 + 10 * ((k * 0.37) % 1);
        const cx = WYRM_MOUTH.x - 6 - 12 * ((k * 0.61) % 1);
        // The gap: toward you first, then a step off it, so you move to it.
        const toYou = Math.atan2(soul.y - cy, soul.x - cx);
        gapAt = k === 0 ? toYou : toYou + rand(-0.45, 0.45);
        bullets.push(new Ring({ cx, cy, speed: (30 + Math.min(k, 9)) * q, gap: gapAt, gapW: 0.42, thick: 5, look: 'smoke', life: 6, warn: 0.45 }));
        // Sparks thrown out of the smoke as it goes, toward where you are.
        for (let i = 0; i < 8; i++) {
          const a = toYou + rand(-0.6, 0.6);
          bullets.push(new Shot({ x: cx, y: cy, vx: Math.cos(a) * rand(42, 54), vy: Math.sin(a) * rand(42, 54), art: 'wyrmCinder', warn: 0.45 + i * 0.12, life: 4 }));
        }
        if (k >= 3 && k % 2 === 1) {
          // And one off the fire in its ribs, from the other side.
          const cx2 = box.x + box.w + 26;
          const cy2 = box.y + box.h * 0.35;
          bullets.push(new Ring({ cx: cx2, cy: cy2, speed: 26 * q, gap: Math.atan2(soul.y - cy2, soul.x - cx2) + rand(-0.4, 0.4), gapW: 0.6, thick: 5, look: 'smoke', life: 7, warn: 0.7 }));
        }
        sfx('whoosh');
      },
    };
  },

  // THE TAIL: its tail comes through the box in a wave, near your row; spines
  // flick off it now and then. Four passes, both ways.
  wyrmTail(box, density, { rand, clamp }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    const times = squeeze([0.2, 1.9, 3.6, 5.3, 7.0, 8.6], pace(density), 8.7);
    const q = quick(density);
    const tails = [];
    return {
      duration: 10.8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < times.length && real >= times[n]) {
          const k = n++;
          const yc = clamp(soul.y + rand(-8, 8), box.y + 16, box.y + box.h - 16);
          const t = new Tail({ box, yc, dir: k % 2 ? 1 : -1, speed: (80 + Math.min(k, 5) * 6) * q, amp: 21 + Math.min(k, 5), wave: 0.08 });
          t.flick = 0.6;
          bullets.push(t);
          tails.push(t);
          if (k >= 3) {
            // And another, through the other half of the box, the other way.
            const y2 = yc < box.y + box.h / 2 ? yc + box.h * 0.42 : yc - box.h * 0.42;
            const t2 = new Tail({ box, yc: clamp(y2, box.y + 12, box.y + box.h - 12), dir: k % 2 ? -1 : 1, speed: 70 * q, amp: 14, wave: 0.09, warn: 1.1 });
            t2.flick = 99;
            bullets.push(t2);
          }
          sfx('whoosh');
        }
        for (const t of tails) {
          if (t.age < t.warn) continue;
          t.flick -= dt / density;
          if (t.flick > 0) continue;
          t.flick = 0.13;
          const s = t.seg(Math.floor(rand(4, t.n - 4)));
          if (s.x < box.x || s.x > box.x + box.w) continue;
          const a = Math.atan2(soul.y - s.y, soul.x - s.x) + rand(-0.25, 0.25);
          bullets.push(new Shot({ x: s.x, y: s.y, vx: Math.cos(a) * 48, vy: Math.sin(a) * 48, art: 'wyrmSpine', life: 2.6 }));
        }
      },
    };
  },

  // WINGBEAT (risen): each beat blows a gale that shoves your shadow toward the
  // far side, full of ash and embers; between beats it's still.
  wyrmWings(box, density, { rand, clamp }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    const beats = squeeze([0.5, 1.75, 3.0, 4.2, 5.4, 6.6, 7.8, 9.0], pace(density), 9.1);
    let push = 0;
    return {
      duration: 10.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < beats.length && real >= beats[n] - 0.45 && !beats[`c${n}`]) {
          beats[`c${n}`] = true;
          galeCue(bullets, box);
          wyrmPulse('beat', 0.45);
        }
        if (n < beats.length && real >= beats[n]) {
          n++;
          gale(bullets, box, soul, rand, { flakes: 8, embers: 2, speed: 110 });
          push = 0.6;
          sfx('whoosh');
        }
        if (push > 0) {
          push -= dt / density;
          soul.x = clamp(soul.x - 56 * (dt / density), box.x + 3, box.x + box.w - 3);
        }
      },
    };
  },

  // CLAW RAKE (risen): three gouges scratched across the floor (dotted first),
  // then they split open with fire. Later two rakes crossing.
  wyrmClaws(box, density, { rand }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    // (The gouges cross and stay lit 0.7 s: squeezed less than the others, or the floor is never clear.)
    const times = squeeze([0.2, 1.5, 2.8, 4.1, 5.4, 6.7, 8.0, 9.2], Math.min(pace(density), density > OLD ? 1.08 : 1.14), 9.3);
    const old = density > OLD;
    const rake = (bullets, soul, angle, offset, warn) => {
      const cx = soul.x + offset;
      const cy = soul.y;
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);
      for (let i = -1.5; i <= 1.5; i++) {
        const px = cx + nx * i * 13;
        const py = cy + ny * i * 13;
        bullets.push(new Line({
          x: px - Math.cos(angle) * 90, y: py - Math.sin(angle) * 90, angle, length: 180, thickness: 5,
          warn, life: 0.7, color: '#de5a16', glow: '#8a2a0c',
        }));
        // Sparks spit out of each gouge as it splits.
        for (const side of [-1, 1]) {
          for (const d of [rand(-40, -10), rand(10, 40)]) bullets.push(new Shot({ x: px + Math.cos(angle) * d, y: py + Math.sin(angle) * d, vx: nx * side * 36, vy: ny * side * 36, art: 'wyrmCinder', warn, life: 1.6 }));
        }
      }
    };
    return {
      duration: 10.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n >= times.length || real < times[n]) return;
        const k = n++;
        const angle = rand(0.35, 1.2) * (k % 2 ? 1 : -1);
        // The middle gouge runs through you, or a little off: step between them.
        rake(bullets, soul, angle, rand(-4, 4), 0.85);
        wyrmPulse('claw', 0.85);
        if (k >= 1 || old) rake(bullets, soul, angle + (Math.PI / 2) * (k % 2 ? -1 : 1) * 0.8, rand(-6, 6), 1.05);
        sfx('whoosh');
      },
    };
  },

  // CINDER FALL (wings open): its wings shake burning cinders down onto
  // marked spots; each splash throws a ring of sparks.
  wyrmRoof(box, density, { rand, clamp }) {
    wyrmBox(box);
    wyrmPulse('shiver', 9);
    let real = 0;
    let next = 0.2;
    const drops = [];
    return {
      duration: 10.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real >= next && real < 9.0) {
          next = real + 0.5 / pace(density);
          const x = clamp(soul.x + rand(-26, 26), box.x + 4, box.x + box.w - 4);
          const y = clamp(soul.y + rand(-22, 22), box.y + 10, box.y + box.h - 4);
          const fall = 0.9;
          bullets.push(new Shot({ x, y, harmless: true, art: 'wyrmMark', life: fall }));
          drops.push({ x, y, at: real + fall });
          // The cinder itself, falling to the mark.
          bullets.push(new Shot({ x, y: box.y - 4, vx: 0, vy: (y - box.y + 4) / fall, art: 'wyrmDrop', life: fall }));
        }
        for (const d of drops) {
          if (d.done || real < d.at) continue;
          d.done = true;
          burst(bullets, d.x, d.y, 5, 26, 'wyrmCinder', rand(0, 1), 1.1);
        }
      },
    };
  },

  // THE FIRE INSIDE (the old fire): its heartbeat. On every beat a ring of
  // fire goes out from its side with a gap; the beats quicken, then stumble.
  wyrmHeart(box, density, { rand }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    // lub-dub pairs, quicker each time, then a stumble (a long gap and one hard beat).
    const beats = squeeze([0.3, 0.55, 1.5, 1.75, 2.6, 2.83, 3.6, 3.82, 4.5, 4.7, 5.35, 5.55, 7.0, 7.9, 8.12, 8.9, 9.1, 9.8], pace(density), 9.9, 2);
    const q = quick(density);
    const cx = box.x + box.w + 30;
    const cy = box.y + box.h / 2;
    let gap = Math.PI;
    return {
      duration: 11.0,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n >= beats.length || real < beats[n]) return;
        const k = n++;
        wyrmPulse('heart');
        const toYou = Math.atan2(soul.y - cy, soul.x - cx);
        // The dub of each pair keeps the lub's gap, a little turned: the gap walks.
        gap = k % 2 === 0 ? toYou + rand(-0.3, 0.3) : gap + rand(-0.22, 0.22);
        const hard = k === 12 || k === 15;
        bullets.push(new Ring({ cx, cy, speed: (hard ? 82 : 68) * q, gap, gapW: hard ? 0.3 : 0.34, thick: hard ? 6 : 5.5, look: 'fire', life: 3.2, warn: 0.25 }));
        // Every lub throws a spray of embers out of the cracks, a fan at you.
        if (true) {
          for (let i = 0; i < (hard ? 9 : 7); i++) {
            const a = toYou + (i - (hard ? 4 : 3)) * 0.14;
            bullets.push(new Shot({ x: cx - 10, y: cy, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, art: 'wyrmCinder', warn: 0.35, life: 4.5 }));
          }
        }
        sfx('thud');
      },
    };
  },

  // WHAT BURNED (the old fire): the shapes of what it burned stand up out of
  // the ash, glowing at their edges, then crumble outward.
  wyrmBurned(box, density, { rand, clamp }) {
    wyrmBox(box);
    let real = 0;
    let n = 0;
    const waves = squeeze([0.2, 2.1, 4.0, 5.9, 7.8], pace(density), 7.9);
    const names = ['tree', 'cottage', 'cart', 'scarecrow'];
    const live = [];
    return {
      duration: 10.8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < waves.length && real >= waves[n]) {
          const k = n++;
          const count = k < 1 ? 3 : 4;
          for (let i = 0; i < count; i++) {
            const x = i === 0 ? clamp(soul.x + rand(-6, 6), box.x + 10, box.x + box.w - 10) : rand(box.x + 10, box.x + box.w - 10);
            const y = clamp(i === 0 ? soul.y + 10 : rand(box.y + 22, box.y + box.h - 2), box.y + 22, box.y + box.h - 2);
            const b = new Burned({ x, y, shape: names[(k + i) % 4], warn: 1.0 + i * 0.15, stand: 1.0, scale: 2 });
            bullets.push(b);
            live.push(b);
          }
        }
        for (const b of live) {
          if (b.crumbled || !b.burst) continue;
          b.crumbled = true;
          burst(bullets, b.x, b.y - b.h / 2, 9, 42, 'wyrmAsh', rand(0, 1), 1.4);
          sfx('thud');
        }
      },
    };
  },
};

// Its last phase's attacks (cinderwyrmMega.js) are built from the same pieces.
export { Deco, Jet, Leaf, Burned, ShieldBearer, burst };
