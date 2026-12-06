import { defineBulletArt, Shot } from '../projectiles.js';
import { music, sfx } from '../../audio/music.js';
import { Patch } from '../afflictions.js';

// OLD NO. 2, THE CINDERFORD ENGINE's attacks (draft, 24 November 2026). The
// town's horse-drawn fire engine, out at 3.52 with all hands, back alone, and
// still putting out a fire that went out a hundred years ago. Everything it
// has is its kit and its drill, each attack in acts that build (reworked
// 28 Nov 2026, draft; the ALL HOSES phase plays the `...Fired` cut of each):
//   engHose      the hose: its aim chases you, in spurts; a nozzle drags along
//                the top after you; pressure up, and the coupling bursts.
//   engBell      the bell: rings with a gap that walks; ding-ding pairs whose
//                gap jumps across you; the alarm, a ring every beat.
//   engLadder    the ladder: swung like a pendulum, then laid right over the
//                box and hauled about (stay between its rungs) while buckets
//                are emptied over it; fired, a second laid across: a grid.
//   engWheels    the charge: its wheels off and hopping, then the engine
//                itself down a lane (bottom, top backing up and slopping its
//                tank, the middle with its bell going); fired, it doubles back.
//   engBuckets   the bucket chain (the last hand throws them at you), bowled
//                buckets down lanes, then a chain down the box with more bowled.
//   engSteam     (ALL HOSES) the boiler: valves in running orders, every other
//                one at once, quicker; then the whistle across the box.
//   engAllHoses  (ALL HOSES) every hose open and chasing, the bell over it,
//                and both nozzles burst.
//   engAllHands  its finale, ALL HANDS (see the notes on it below).
// It stands to the right of the box.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`.
// `update` is given dt times `density`, so everything here keeps its own
// real clock (`real += dt / density`) and uses `density` only for how much
// there is. The battle multiplies a new bullet's vx/vy by its speed setting;
// the pieces below that move themselves keep their speed in `mx`/`my`, so
// the speeds set here are the speeds you see.

const PAL = {
  k: '#0c0a0a', a: '#1c1716', A: '#2e2724', r: '#6a2018', R: '#9a3424', b: '#86602a', B: '#c09040', Y: '#f0d488',
  w: '#4a3426', h: '#6e6046', H: '#988462', v: '#5f7c86', V: '#a8c4cc', W: '#e4f0f2', g: '#8b8782', G: '#b9b4ac',
  m: '#a8a49c', M: '#e2dfd8', s: '#4c4a4a', S: '#7a7672', e: '#ff9a2a', E: '#fff0b0',
};

// A drop of ash-water: grey-blue, a pale glint.
defineBulletArt('engDrop', {
  frames: [['.V.', 'vWv', '.v.'], ['.v.', 'VWv', '.v.']],
  palette: PAL,
  radius: 1.6,
  frameSeconds: 0.08,
});
// A big slosh of it, out of a bucket.
defineBulletArt('engSlosh', {
  frames: [['.VV.', 'VWvV', 'vvVv', '.vv.'], ['.vV.', 'vWVv', 'VvvV', '.Vv.']],
  palette: PAL,
  radius: 2.2,
  frameSeconds: 0.1,
});
// A ring from the bell: a brass clang mark.
defineBulletArt('engClang', {
  frames: [['.B.', 'BYB', '.B.'], ['.b.', 'bBb', '.b.']],
  palette: PAL,
  radius: 1.6,
  frameSeconds: 0.1,
});
// One of its wheels, off and rolling (it spins).
defineBulletArt('engWheel', {
  frames: [[
    '...aaaaa...', '.aaRRRRRaa.', '.aRrRrRrRa.', 'aRRk.r.kRRa', 'aRr.rbr.rRa', 'aRrrbYbrrRa', 'aRr.rbr.rRa', 'aRRk.r.kRRa', '.aRrRrRrRa.', '.aaRRRRRaa.', '...aaaaa...',
  ]],
  palette: PAL,
  radius: 4.8,
  spin: 9,
});
// A leather fire bucket, full.
defineBulletArt('engBucket', {
  frames: [['.bbbbb.', 'aVWVVVa', 'arRrRra', 'arRrRra', '.aRrRa.', '..aaa..']],
  palette: PAL,
  radius: 3,
});
// A hand in the bucket chain, waiting (harmless): an empty bucket held out.
defineBulletArt('engHand', {
  frames: [['.b.b.', 'arrra', '.aaa.'], ['.b.b.', 'aRrRa', '.aaa.']],
  palette: PAL,
  radius: 1,
  frameSeconds: 0.4,
  rim: false,
});
// Where something's coming (harmless): a flashing brass mark.
defineBulletArt('engMark', {
  frames: [['B...B', '..Y..', 'B...B'], ['.B.B.', 'B.Y.B', '.B.B.']],
  palette: PAL,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});
// A puff of steam.
defineBulletArt('engSteam', {
  frames: [['.mMm.', 'mMMMm', 'MMWMM', 'mMMMm', '.mMm.'], ['..mM.', 'mMMMm', 'mMWMM', '.MMMm', '.mm..']],
  palette: PAL,
  radius: 3,
  frameSeconds: 0.1,
});

const artOf = (name) => new Shot({ x: 0, y: 0, art: name }).art;
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.8);

// Something drawn only (a painted cue): never hurts.
class Deco {
  constructor({ life, paint }) {
    Object.assign(this, { life, paint });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.harmless = true;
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

// A drop that moves itself (its speed kept in mx/my, so the battle's speed
// setting doesn't stretch its arc): falls under `g`, bounces off the box's
// walls (and floor) up to `bounces` times, losing some speed each time,
// then goes on out of the box.
class Drop {
  constructor({ x, y, mx, my, g = 150, box, bounces = 1, art = 'engDrop', life = 3, warn = 0, floorBounce = false, dmg = null }) {
    Object.assign(this, { x, y, mx, my, g, box, bounces, life, warn, floorBounce, dmg });
    this.art = artOf(art);
    this.r = this.art.radius;
    this.age = 0;
    this.grazed = false;
    this.soaks = true;
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.warn) return;
    this.my += this.g * dt;
    this.x += this.mx * dt;
    this.y += this.my * dt;
    const b = this.box;
    if (this.bounces > 0) {
      if (this.x < b.x + this.r && this.mx < 0) { this.x = b.x + this.r; this.mx = -this.mx * 0.55; this.bounces--; }
      else if (this.x > b.x + b.w - this.r && this.mx > 0) { this.x = b.x + b.w - this.r; this.mx = -this.mx * 0.55; this.bounces--; }
      else if (this.floorBounce && this.y > b.y + b.h - this.r && this.my > 0) { this.y = b.y + b.h - this.r; this.my = -this.my * 0.45; this.bounces--; }
    }
  }

  isGone() {
    const b = this.box;
    return this.age > this.warn + this.life || this.y > b.y + b.h + 12 || this.x < b.x - 30 || this.x > b.x + b.w + 30 || this.y < b.y - 60;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    const f = this.art.frames[Math.floor(this.age / this.art.frameSeconds) % this.art.frames.length];
    ctx.save();
    if (this.age < this.warn) ctx.globalAlpha = blink(this.age) * 0.6;
    ctx.drawImage(f, Math.round(this.x - f.width / 2), Math.round(this.y - f.height / 2));
    ctx.restore();
  }
}

// A HOSE: a nozzle at (x, y) on the box's edge (it slides along it), aiming
// at `angle(t)`, spraying drops in spurts: `on` seconds on, `off` seconds off.
// The nozzle itself is drawn (harmless); a spurt's first drops show where
// it's aimed a moment before (the nozzle flashes).
class Hose {
  constructor({ box, at, angle, speed = 100, g = 150, on = 0.9, off = 0.4, from = 0, to = 9, every = 0.045, bounces = 1, dmg = null }) {
    Object.assign(this, { box, at, angle, speed, g, on, off, from, to, every, bounces, dmg });
    this.t = 0;
    this.next = from;
  }

  // Called from the pattern's update with the real time step.
  step(dt, bullets) {
    this.t += dt;
    while (this.t >= this.next && this.next < this.to) {
      const cycle = (this.next - this.from) % (this.on + this.off);
      if (cycle < this.on) {
        const p = this.at(this.next);
        const a = this.angle(this.next);
        bullets.push(new Drop({ x: p.x, y: p.y, mx: Math.cos(a) * this.speed, my: Math.sin(a) * this.speed, g: this.g, box: this.box, bounces: this.bounces, dmg: this.dmg }));
        this.next += this.every;
      } else {
        // On to the start of the next spurt (a whole number of periods on, so
        // rounding can never leave it stuck just short of it).
        const period = this.on + this.off;
        const next = this.from + (Math.floor((this.next - this.from) / period + 1e-9) + 1) * period;
        this.next = Math.max(next, this.next + this.every);
      }
    }
  }

  // The nozzle, painted where it is, pointing where it aims.
  deco(life) {
    const hose = this;
    return new Deco({ life, paint(ctx) {
      const t = hose.t;
      if (t < hose.from - 0.6 || t > hose.to + 0.2) return;
      const p = hose.at(Math.max(t, hose.from));
      const a = hose.angle(Math.max(t, hose.from));
      const cycle = (t - hose.from) % (hose.on + hose.off);
      const due = t < hose.from || cycle > hose.on + hose.off - 0.35;
      ctx.translate(Math.round(p.x), Math.round(p.y));
      ctx.rotate(a);
      ctx.fillStyle = '#0c0a0a';
      ctx.fillRect(-9, -3, 12, 6);
      ctx.fillStyle = due && Math.floor(t * 12) % 2 ? '#f0d488' : '#86602a';
      ctx.fillRect(-8, -2, 9, 4);
      ctx.fillStyle = '#c09040';
      ctx.fillRect(-8, -2, 9, 1);
      ctx.fillStyle = '#6e6046';
      ctx.fillRect(-16, -2, 8, 4);
    } });
  }
}

// THE LADDER, swung like a pendulum from a pivot outside the box: its angle
// `angle(t)` and length `len(t)`; two rails and rungs, `half` px each side of
// its middle line. Before it swings its first position shows dotted.
class Ladder {
  constructor({ box, px, py, angle, len, warn = 0.8, life = 6, half = 3.4 }) {
    Object.assign(this, { box, px, py, angle, len, warn, life, half });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.life; }

  // Where it is now (t from the end of its warning).
  pose() {
    const t = Math.max(0, this.age - this.warn);
    return { a: this.angle(t), l: this.len(t) };
  }

  edgeDistance(qx, qy) {
    if (this.age < this.warn) return Infinity;
    const { a, l } = this.pose();
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const along = Math.max(0, Math.min(l, (qx - this.px) * ux + (qy - this.py) * uy));
    const cx = this.px + ux * along;
    const cy = this.py + uy * along;
    return Math.hypot(qx - cx, qy - cy) - this.half;
  }

  draw(ctx) {
    const b = this.box;
    const warning = this.age < this.warn;
    const { a, l } = this.pose();
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const nx = -uy * this.half;
    const ny = ux * this.half;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
    ctx.clip();
    if (warning) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#c09040';
      for (let d = 0; d < l; d += 4) {
        ctx.fillRect(Math.round(this.px + ux * d + nx), Math.round(this.py + uy * d + ny), 1, 1);
        ctx.fillRect(Math.round(this.px + ux * d - nx), Math.round(this.py + uy * d - ny), 1, 1);
      }
      ctx.restore();
      return;
    }
    const rail = (sx, col, w) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(this.px + sx * nx, this.py + sx * ny);
      ctx.lineTo(this.px + ux * l + sx * nx, this.py + uy * l + sx * ny);
      ctx.stroke();
    };
    // Rungs, then the rails over them.
    ctx.strokeStyle = '#988462';
    ctx.lineWidth = 1.4;
    for (let d = 3; d < l; d += 6) {
      ctx.beginPath();
      ctx.moveTo(this.px + ux * d + nx, this.py + uy * d + ny);
      ctx.lineTo(this.px + ux * d - nx, this.py + uy * d - ny);
      ctx.stroke();
    }
    rail(1, '#0c0a0a', 3.4);
    rail(-1, '#0c0a0a', 3.4);
    rail(1, '#6e5038', 1.8);
    rail(-1, '#6e5038', 1.8);
    // A brass cap on its end.
    ctx.fillStyle = '#c09040';
    ctx.fillRect(Math.round(this.px + ux * l - 2), Math.round(this.py + uy * l - 2), 4, 4);
    ctx.restore();
  }
}

// A WHEEL off the engine: rolls at `mx` along the floor (or, `ceiling`, the
// top of the box, upside down), hopping as it goes: each time it comes down
// it hops `hop()` high. It moves itself.
class Wheel {
  constructor({ box, dir, ceiling = false, hop, warn = 0.5, dmg = null }) {
    Object.assign(this, { box, dir, ceiling, hop, warn, dmg });
    this.art = artOf('engWheel');
    this.r = this.art.radius + 0.5;
    this.x = dir < 0 ? box.x + box.w + 8 : box.x - 8;
    this.floor = ceiling ? box.y + this.r : box.y + box.h - this.r;
    this.y = this.floor;
    this.mx = dir * 74;
    this.my = 0;
    this.g = ceiling ? -340 : 340;
    this.age = 0;
    this.grazed = false;
    this.landed = 0;
    this.spin = 0;
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.warn) return;
    this.x += this.mx * dt;
    this.my += this.g * dt;
    this.y += this.my * dt;
    this.spin += (this.mx / this.r) * dt;
    const down = this.ceiling ? this.y < this.floor : this.y > this.floor;
    if (down) {
      this.y = this.floor;
      const h = this.hop(this);
      this.my = (this.ceiling ? 1 : -1) * Math.sqrt(2 * Math.abs(this.g) * h);
      this.landed++;
    }
  }

  isGone() { return this.age > this.warn && (this.x < this.box.x - 20 || this.x > this.box.x + this.box.w + 20); }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    if (this.age < this.warn) {
      // Its track, flashing along the edge it rolls on.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#c09040';
      const y = this.ceiling ? b.y + 1 : b.y + b.h - 2;
      const x0 = this.dir < 0 ? b.x + b.w - 3 : b.x + 1;
      for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(x0 - this.dir * i * 5), y, 2, 1);
      ctx.restore();
      return;
    }
    const f = this.art.frames[0];
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.rotate(this.spin);
    ctx.drawImage(f, -f.width / 2, -f.height / 2);
    ctx.restore();
  }
}

// A COLUMN OF STEAM from a vent in the floor at x: marked (a hiss of vapour
// and the vent flashing) for `warn`, then it blasts up the whole box for
// `blow` seconds. `w` is its half width.
class SteamJet {
  constructor({ box, x, warn = 0.7, blow = 0.75, w = 5, dmg = null }) {
    Object.assign(this, { box, x, warn, blow, w, dmg });
    this.age = 0;
    this.grazed = false;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.blow + 0.3; }

  top() {
    const t = this.age - this.warn;
    return this.box.y + this.box.h - Math.min(1, t / 0.18) * (this.box.h + 4);
  }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0.05 || t > this.blow) return Infinity;
    const dx = Math.max(0, Math.abs(px - this.x) - this.w);
    const dy = Math.max(0, this.top() - py);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    const t = this.age - this.warn;
    ctx.save();
    if (t < 0) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#c09040';
      ctx.fillRect(Math.round(this.x - this.w), b.y + b.h - 2, this.w * 2, 2);
      ctx.fillStyle = '#e2dfd8';
      for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(this.x - 2 + i * 2), Math.round(b.y + b.h - 4 - ((this.age * 30 + i * 3) % 8)), 1, 1);
      ctx.restore();
      return;
    }
    const fade = t > this.blow ? Math.max(0, 1 - (t - this.blow) / 0.3) : 1;
    ctx.globalAlpha = fade;
    const top = this.top();
    ctx.beginPath();
    ctx.rect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
    ctx.clip();
    for (let y = b.y + b.h; y > top; y -= 3) {
      const wob = Math.sin(y * 0.4 + this.age * 20) * 1.5;
      ctx.fillStyle = (Math.floor(y / 3) % 2) ? '#e2dfd8' : '#a8a49c';
      ctx.fillRect(Math.round(this.x - this.w + wob), Math.round(y - 3), this.w * 2, 3);
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(this.x - 1), Math.round(top), 2, b.y + b.h - top);
    ctx.restore();
  }
}

// --- Its finale: ALL HANDS ---------------------------------------------------

// A bucket thrown by one of the crew from the edge of the stage onto a marked
// spot: it flies in an arc, lands, and splashes out in a ring of sloshes, and
// leaves a puddle (a Patch: it soaks you, never hurts).
class Thrown {
  constructor({ sx, sy, tx, ty, warn, flight = 0.75, ring = 8, box }) {
    Object.assign(this, { sx, sy, tx, ty, warn, flight, ring, box });
    this.art = artOf('engBucket');
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.x = sx;
    this.y = sy;
    this.splashed = false;
  }

  update(dt) {
    this.age += dt;
    const s = Math.min(1, Math.max(0, (this.age - this.warn) / this.flight));
    this.x = this.sx + (this.tx - this.sx) * s;
    this.y = this.sy + (this.ty - this.sy) * s - 4 * 34 * s * (1 - s);
  }

  isGone() { return this.age > this.warn + this.flight + 0.05; }

  // It only hurts as it lands (the bucket itself, right at the end).
  edgeDistance(px, py) {
    const s = (this.age - this.warn) / this.flight;
    if (s < 0.85) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - 4;
  }

  draw(ctx) {
    ctx.save();
    // The mark where it'll land.
    ctx.globalAlpha = blink(this.age) * 0.9;
    ctx.strokeStyle = '#a8c4cc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(Math.round(this.tx), Math.round(this.ty), 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (this.age >= this.warn) {
      const f = this.art.frames[0];
      ctx.translate(Math.round(this.x), Math.round(this.y));
      ctx.rotate((this.age - this.warn) * 9 * (this.tx < this.sx ? -1 : 1));
      ctx.drawImage(f, -f.width / 2, -f.height / 2);
    }
    ctx.restore();
  }
}

// A SHEET of water thrown right across the stage at height y (its band
// flashes across first): `half` px up and down of y, for `blow` seconds.
class Sheet {
  constructor({ box, y, half = 6, warn = 0.85, blow = 0.5, fromLeft = true }) {
    Object.assign(this, { box, y, half, warn, blow, fromLeft });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.soaks = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.blow + 0.25; }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0 || t > this.blow) return Infinity;
    // It sweeps across fast: the front is where it's got to.
    const front = this.fromLeft ? this.box.x + (t / 0.18) * this.box.w : this.box.x + this.box.w - (t / 0.18) * this.box.w;
    if (this.fromLeft ? px > front : px < front) return Infinity;
    return Math.max(0, Math.abs(py - this.y) - this.half);
  }

  draw(ctx) {
    const b = this.box;
    const t = this.age - this.warn;
    ctx.save();
    if (t < 0) {
      ctx.globalAlpha = blink(this.age) * 0.7;
      ctx.fillStyle = '#5f7c86';
      for (let x = b.x; x < b.x + b.w; x += 6) {
        ctx.fillRect(x, Math.round(this.y - this.half), 3, 1);
        ctx.fillRect(x + 3, Math.round(this.y + this.half), 3, 1);
      }
      ctx.restore();
      return;
    }
    const fade = t > this.blow ? Math.max(0, 1 - (t - this.blow) / 0.25) : 1;
    const reach = Math.min(1, t / 0.18) * b.w;
    const x0 = this.fromLeft ? b.x : b.x + b.w - reach;
    ctx.globalAlpha = fade;
    for (let x = x0; x < x0 + reach; x += 2) {
      const wob = Math.sin(x * 0.3 + this.age * 30) * 2;
      ctx.fillStyle = (Math.floor(x / 2) % 3) ? '#a8c4cc' : '#e4f0f2';
      ctx.fillRect(Math.round(x), Math.round(this.y - this.half + 1 + wob * 0.5), 2, this.half * 2 - 2);
      ctx.fillStyle = '#5f7c86';
      ctx.fillRect(Math.round(x), Math.round(this.y + this.half - 1 + wob), 2, 1);
    }
    ctx.restore();
  }
}

// ON THE LADDER (the finale's rule for your shadow): the engine runs its
// ladder up from the stage's floor and you're on it. UP and DOWN climb it;
// LEFT and RIGHT lean out off one side or the other (you swing back to the
// middle when you let go). The ladder sways, and its foot rolls about with
// the engine. `rig` is shared with the pattern: { bx, by, a, len } (its foot,
// its lean from straight up, its length).
const RAIL = 5;
const LEAN = 8;
function ladderPoint(rig, s, l) {
  const ux = Math.sin(rig.a);
  const uy = -Math.cos(rig.a);
  return { x: rig.bx + ux * s + -uy * l * LEAN, y: rig.by + uy * s + ux * l * LEAN };
}
class LadderMover {
  constructor(rig) {
    this.rig = rig;
    this.s = 40;
    this.l = 0;
  }

  update(soul, dt, input) {
    soul.focused = input.isDown('focus');
    const climb = (input.isDown('up') ? 1 : 0) - (input.isDown('down') ? 1 : 0);
    const lean = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    this.s = Math.min(this.rig.len - 8, Math.max(8, this.s + climb * (soul.focused ? 34 : 70) * dt));
    const want = lean;
    this.l += Math.max(-dt * 7, Math.min(dt * 7, want - this.l));
    const p = ladderPoint(this.rig, this.s, this.l);
    soul.x = p.x;
    soul.y = p.y;
  }
}
// The finale's ladder itself, drawn up the stage (it never hurts).
class BigLadder {
  constructor(rig, life) {
    this.rig = rig;
    this.life = life;
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.harmless = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const r = this.rig;
    const len = r.len * Math.min(1, this.age / 0.6);
    const a = ladderPoint(r, 0, 0);
    const ux = Math.sin(r.a);
    const uy = -Math.cos(r.a);
    ctx.save();
    ctx.globalAlpha = Math.min(1, (this.life - this.age) / 0.3);
    ctx.strokeStyle = '#988462';
    ctx.lineWidth = 1.5;
    for (let d = 4; d < len; d += 7) {
      const p = ladderPoint(r, d, -1 * RAIL / LEAN);
      const q = ladderPoint(r, d, RAIL / LEAN);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      const p = ladderPoint(r, 0, side * RAIL / LEAN);
      ctx.strokeStyle = '#0c0a0a';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + ux * len, p.y + uy * len);
      ctx.stroke();
      ctx.strokeStyle = '#6e5038';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.fillStyle = '#c09040';
    ctx.fillRect(Math.round(a.x + ux * len - 3), Math.round(a.y + uy * len - 2), 6, 3);
    ctx.restore();
  }
}
// Water poured down one rail of the ladder (side −1 left, +1 right), the
// rail flashing first: a run of sloshes sliding down it from the top.
class Pour {
  constructor({ rig, side, warn = 0.8, run = 1.4, dmg = null }) {
    Object.assign(this, { rig, side, warn, run, dmg });
    this.age = 0;
    this.grazed = false;
    this.soaks = true;
    this.art = artOf('engSlosh');
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.run + 0.2; }

  // Where its sloshes are on the rail (distances up the ladder).
  heads() {
    const t = this.age - this.warn;
    if (t < 0) return [];
    const out = [];
    for (let i = 0; i < 6; i++) {
      const s = this.rig.len - (t - i * 0.09) * 150;
      if (s > 0 && s <= this.rig.len) out.push(s);
    }
    return out;
  }

  edgeDistance(px, py) {
    let best = Infinity;
    for (const s of this.heads()) {
      const p = ladderPoint(this.rig, s, this.side * RAIL / LEAN);
      best = Math.min(best, Math.hypot(px - p.x, py - p.y) - 3.6);
    }
    return best;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#a8c4cc';
      for (let s = 4; s < this.rig.len; s += 5) {
        const p = ladderPoint(this.rig, s, this.side * RAIL / LEAN);
        ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y), 2, 2);
      }
      ctx.restore();
      return;
    }
    const f = this.art.frames[Math.floor(this.age * 10) % 2];
    for (const s of this.heads()) {
      const p = ladderPoint(this.rig, s, this.side * RAIL / LEAN);
      ctx.drawImage(f, Math.round(p.x - f.width / 2), Math.round(p.y - f.height / 2));
    }
    ctx.restore();
  }
}

// A ring of `n` shots out of (x, y), leaving out `gapN` of them centred on `gap`.
function ring(bullets, x, y, { n = 40, gap = 0, gapN = 4, speed = 36, art = 'engClang', life = 3.2, dmg = null }) {
  const step = (Math.PI * 2) / n;
  for (let i = gapN; i < n; i++) {
    const a = gap - (gapN * step) / 2 + (i + 0.5) * step;
    const s = new Shot({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art, life });
    if (dmg) s.dmg = dmg;
    bullets.push(s);
  }
}

// Its finale's hits are harder than the phase's (148), about 1.2 times.
const FINALE_DMG = 178;

// --- The drill, reworked (draft, 28 Nov 2026) --------------------------------
// Every attack below runs in acts that build on each other, and the ALL HOSES
// phase plays its own harder cut of each (the `...Fired` names). A layered
// attack (the second one on top of a turn) or one played to a calmed engine
// has a little lower `density` and leaves its extras out (`lite`).
const LITE = 1.9;

// Runs `events` ([time, fn]) once each as the clock passes them.
function timeline(events) {
  events.sort((a, b) => a[0] - b[0]);
  let i = 0;
  return (real, ...args) => { while (i < events.length && real >= events[i][0]) events[i++][1](...args); };
}
// A path through keyframes [[t, v], ...], eased between them.
function keys(list) {
  return (t) => {
    if (t <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
      const [t1, v1] = list[i];
      const [t0, v0] = list[i - 1];
      if (t <= t1) return v0 + (v1 - v0) * ease((t - t0) / Math.max(1e-6, t1 - t0));
    }
    return list[list.length - 1][1];
  };
}
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// A hose's aim turns toward you at no more than `rate` radians a second,
// aimed a little high for the fall of its water.
function chase(aim, from, soul, speed, g, rate, dt) {
  const dx = soul.x - from.x;
  const dy = soul.y - from.y;
  const T = Math.hypot(dx, dy) / speed;
  const want = Math.atan2(dy - 0.5 * g * T * T, dx);
  const d = wrapAngle(want - aim.a);
  aim.a += Math.max(-rate * dt, Math.min(rate * dt, d));
}
// A fan of sloshes out of a nozzle that's burst its coupling: from `a0` to
// `a1`, leaving two out where `gap` points.
function burst(bullets, box, x, y, a0, a1, gap, { n = 11, speed = 72, dmg = null } = {}) {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    if (Math.abs(wrapAngle(a - gap)) < ((a1 - a0) / (n - 1)) * 1.05) continue;
    bullets.push(new Drop({ x, y, mx: Math.cos(a) * speed, my: Math.sin(a) * speed, g: 50, box, bounces: 0, art: 'engSlosh', life: 2.2, dmg }));
  }
}
// A flashing brass mark at a spot for `life` seconds (harmless): a nozzle
// about to burst, a bucket about to be thrown.
function markAt(bullets, x, y, life) {
  bullets.push(new Shot({ x, y, art: 'engMark', harmless: true, life }));
}

// A RING FROM THE BELL: a brass band spreading from the bell, with a gap
// (`gap`, `half` radians either side) to stand in as it goes by. While it
// waits (`warn`) a small dotted ring round the bell shows where its gap is.
class BellRing {
  constructor({ box, x, y, gap, half = 0.3, speed = 50, warn = 0.35, thick = 2.2, dmg = null }) {
    Object.assign(this, { box, x, y, gap, half, speed, warn, thick, dmg });
    this.age = 0;
    this.grazed = false;
    this.drives = true;
  }

  update(dt) { this.age += dt; }

  rad() { return 3 + Math.max(0, this.age - this.warn) * this.speed; }

  isGone() { return this.rad() > 125; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const r = this.rad();
    const off = wrapAngle(Math.atan2(py - this.y, px - this.x) - this.gap);
    if (Math.abs(off) < this.half) {
      // In the gap: only its two ends can touch you.
      let best = Infinity;
      for (const s of [-1, 1]) {
        const a = this.gap + s * this.half;
        best = Math.min(best, Math.hypot(px - (this.x + Math.cos(a) * r), py - (this.y + Math.sin(a) * r)) - this.thick);
      }
      return best;
    }
    return Math.abs(Math.hypot(px - this.x, py - this.y) - r) - this.thick;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
    ctx.clip();
    const from = this.gap + this.half;
    const to = this.gap - this.half + Math.PI * 2;
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#f0d488';
      for (let a = from; a < to; a += 0.45) ctx.fillRect(Math.round(this.x + Math.cos(a) * 8), Math.round(this.y + Math.sin(a) * 8), 1, 1);
      ctx.restore();
      return;
    }
    const r = this.rad();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#0c0a0a';
    ctx.lineWidth = this.thick * 2 + 1;
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, from, to);
    ctx.stroke();
    ctx.strokeStyle = '#c09040';
    ctx.lineWidth = this.thick * 2 - 1;
    ctx.stroke();
    // Its clang: bright brass flecks round it, shivering.
    ctx.fillStyle = '#fff0b0';
    const step = 6 / r;
    for (let a = from + ((this.age * 3) % 1) * step; a < to; a += step) {
      ctx.fillRect(Math.round(this.x + Math.cos(a) * r - 0.5), Math.round(this.y + Math.sin(a) * r - 0.5), 1, 1);
    }
    ctx.restore();
  }
}

// THE LADDER LAID OVER THE BOX: its rails just outside it, so its rungs are
// bars right across (top to bottom, or `across`, side to side), `gap` apart,
// slid along by `slide(t)`. Stand between two rungs and go with them.
class LaidLadder {
  constructor({ box, gap = 20, base, slide, warn = 1.0, life = 6, across = false, half = 1.5 }) {
    Object.assign(this, { box, gap, base, slide, warn, life, across, half });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.life + 0.3; }

  offset() { return this.base + this.slide(Math.max(0, this.age - this.warn)); }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.life) return Infinity;
    const q = this.across ? py : px;
    const m = (((q - this.offset()) % this.gap) + this.gap) % this.gap;
    return Math.min(m, this.gap - m) - this.half;
  }

  draw(ctx) {
    const b = this.box;
    const o = this.offset();
    const lo = this.across ? b.y : b.x;
    const hi = this.across ? b.y + b.h : b.x + b.w;
    const first = o - Math.ceil((o - lo) / this.gap) * this.gap;
    const line = (v, col, w) => {
      ctx.fillStyle = col;
      if (this.across) ctx.fillRect(b.x - 3, Math.round(v - w / 2), b.w + 6, w);
      else ctx.fillRect(Math.round(v - w / 2), b.y - 3, w, b.h + 6);
    };
    ctx.save();
    const late = this.age - this.warn - this.life;
    if (late > 0) ctx.globalAlpha = Math.max(0, 1 - late / 0.3);
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#c09040';
      for (let v = first; v <= hi; v += this.gap) {
        for (let s = 0; s < (this.across ? b.w : b.h); s += 4) {
          if (this.across) ctx.fillRect(b.x + s, Math.round(v), 2, 1);
          else ctx.fillRect(Math.round(v), b.y + s, 1, 2);
        }
      }
      ctx.restore();
      return;
    }
    // Its rails, along the box's edges, then the rungs.
    ctx.fillStyle = '#0c0a0a';
    if (this.across) { ctx.fillRect(b.x - 4, b.y - 3, 4, b.h + 6); ctx.fillRect(b.x + b.w, b.y - 3, 4, b.h + 6); }
    else { ctx.fillRect(b.x - 3, b.y - 4, b.w + 6, 4); ctx.fillRect(b.x - 3, b.y + b.h, b.w + 6, 4); }
    ctx.fillStyle = '#6e5038';
    if (this.across) { ctx.fillRect(b.x - 3, b.y - 3, 2, b.h + 6); ctx.fillRect(b.x + b.w + 1, b.y - 3, 2, b.h + 6); }
    else { ctx.fillRect(b.x - 3, b.y - 3, b.w + 6, 2); ctx.fillRect(b.x - 3, b.y + b.h + 1, b.w + 6, 2); }
    for (let v = first; v <= hi + 0.5; v += this.gap) {
      if (v < lo - 2) continue;
      line(v, '#0c0a0a', 4);
      line(v, '#988462', 2);
      line(v - 0.5, '#c8b48a', 1);
    }
    ctx.restore();
  }
}

// THE ENGINE ITSELF, charging across the box along a lane (`top` to
// `bottom`), the way `dir` says, at `speed`: its lamp glares at the wall it
// comes in by and the lane flashes first (`warn`). `len` long.
class Charger {
  constructor({ box, dir = -1, top, bottom, len = 66, speed = 150, warn = 1.0, dmg = null }) {
    Object.assign(this, { box, dir, top, bottom, len, speed, warn, dmg });
    this.age = 0;
    this.grazed = false;
    this.drives = true;
    this.start = dir < 0 ? box.x + box.w + 2 : box.x - 2;
  }

  update(dt) { this.age += dt; }

  front() {
    const t = Math.max(0, this.age - this.warn);
    return this.start + this.dir * this.speed * t;
  }

  isGone() {
    const f = this.front();
    const back = f - this.dir * this.len;
    return this.age > this.warn && (this.dir < 0 ? back < this.box.x - 4 : back > this.box.x + this.box.w + 4);
  }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const f = this.front();
    const x0 = Math.min(f, f - this.dir * this.len);
    const x1 = Math.max(f, f - this.dir * this.len);
    const dx = Math.max(0, x0 - px, px - x1);
    const dy = Math.max(0, this.top - py, py - this.bottom);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    const d = this.dir;
    const H = this.bottom - this.top;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
    ctx.clip();
    if (this.age < this.warn) {
      // The lane, flashing, with chevrons the way it'll come; its lamp at the wall.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#c09040';
      for (let x = b.x; x < b.x + b.w; x += 6) {
        ctx.fillRect(x, Math.round(this.top), 3, 1);
        ctx.fillRect(x + 3, Math.round(this.bottom - 1), 3, 1);
      }
      const my = Math.round((this.top + this.bottom) / 2);
      const wall = d < 0 ? b.x + b.w : b.x;
      for (let i = 0; i < 3; i++) {
        const cx = wall - d * (8 + i * 9 + ((this.age * 20) % 9));
        ctx.fillRect(Math.round(cx), my - 2, 1, 1);
        ctx.fillRect(Math.round(cx + d), my - 1, 1, 1);
        ctx.fillRect(Math.round(cx + d * 2), my, 1, 1);
        ctx.fillRect(Math.round(cx + d), my + 1, 1, 1);
        ctx.fillRect(Math.round(cx), my + 2, 1, 1);
      }
      ctx.globalAlpha = 0.25 + 0.5 * (this.age / this.warn);
      ctx.fillStyle = '#fff0b0';
      ctx.fillRect(d < 0 ? b.x + b.w - 3 : b.x, my - 4, 3, 8);
      ctx.restore();
      return;
    }
    const f = this.front();
    const at = (u) => f - d * u; // a point `u` back along it
    const box = (u0, u1, y0, y1, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(Math.min(at(u0), at(u1))), Math.round(y0), Math.round(Math.abs(u1 - u0)), Math.round(y1 - y0));
    };
    const L = this.len;
    // Its wagon, red, outlined; the brass boiler at the front; a ladder on top.
    box(0, L, this.top + H * 0.22, this.bottom - H * 0.18, '#0c0a0a');
    box(1, L - 1, this.top + H * 0.22 + 1, this.bottom - H * 0.18 - 1, '#9a3424');
    box(1, L - 1, this.bottom - H * 0.18 - 4, this.bottom - H * 0.18 - 1, '#6a2018');
    box(4, 24, this.top, this.bottom - H * 0.2, '#0c0a0a');
    box(5, 23, this.top + 1, this.bottom - H * 0.2 - 1, '#c09040');
    box(5, 23, this.top + 3, this.top + 5, '#f0d488');
    box(11, 15, this.top - 1, this.top + 2, '#2e2724');
    box(26, L - 3, this.top + H * 0.12, this.top + H * 0.12 + 2, '#6e5038');
    ctx.fillStyle = '#988462';
    for (let u = 28; u < L - 3; u += 5) ctx.fillRect(Math.round(at(u)), Math.round(this.top + H * 0.12 - 1), 1, 4);
    // Its lamp, lit.
    box(0, 3, this.top + H * 0.4, this.top + H * 0.4 + 4, '#fff0b0');
    // Two big wheels, spinning.
    const r = Math.max(5, Math.min(10, H * 0.24));
    const spin = (this.front() - this.start) / r;
    for (const u of [14, L - 14]) {
      const cx = at(u);
      const cy = this.bottom - r;
      ctx.fillStyle = '#0c0a0a';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#86602a';
      ctx.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        const a = spin + (k * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * (r - 1.5), cy - Math.sin(a) * (r - 1.5));
        ctx.lineTo(cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5));
        ctx.stroke();
      }
      ctx.strokeStyle = '#9a3424';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f0d488';
      ctx.fillRect(Math.round(cx - 1), Math.round(cy - 1), 2, 2);
    }
    ctx.restore();
  }
}

// A BUCKET BOWLED across the box along a lane (`y`), from the side `dir`
// says, tumbling, sloshing out of both sides as it goes (the pattern does the
// sloshing). Its lane flashes first.
class Bowled {
  constructor({ box, y, dir, speed = 84, warn = 0.6, dmg = null }) {
    Object.assign(this, { box, y, dir, speed, warn, dmg });
    this.art = artOf('engBucket');
    this.r = 3;
    this.age = 0;
    this.grazed = false;
    this.drives = true;
    this.x0 = dir < 0 ? box.x + box.w + 4 : box.x - 4;
    this.x = this.x0;
    this.y0 = y;
  }

  update(dt) {
    this.age += dt;
    const t = Math.max(0, this.age - this.warn);
    this.x = this.x0 + this.dir * this.speed * t;
    this.y = this.y0 + Math.sin(t * 11) * 1.5;
  }

  isGone() { return this.age > this.warn && (this.x < this.box.x - 8 || this.x > this.box.x + this.box.w + 8); }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age) * 0.8;
      ctx.fillStyle = '#a8c4cc';
      for (let x = b.x + 2; x < b.x + b.w - 2; x += 5) ctx.fillRect(x, Math.round(this.y0), 2, 1);
      ctx.restore();
      return;
    }
    const f = this.art.frames[0];
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.rotate((this.age - this.warn) * 10 * this.dir);
    ctx.drawImage(f, -f.width / 2, -f.height / 2);
    ctx.restore();
  }
}

// THE WHISTLE: the boiler's steam whistle, toot after toot of steam blown
// right across the box at a height that slides up and down (`at(t)`); its
// line shows faint between toots. Cross it while it's quiet.
class Whistle {
  constructor({ box, at, on = 0.55, off = 0.5, from = 0, life = 3, half = 4.5, dmg = null }) {
    Object.assign(this, { box, at, on, off, from, life, half, dmg });
    this.age = 0;
    this.grazed = false;
    this.drives = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.from + this.life + 0.2; }

  blowing() {
    const t = this.age - this.from;
    if (t < 0 || t > this.life) return false;
    return t % (this.on + this.off) < this.on;
  }

  edgeDistance(px, py) {
    if (!this.blowing()) return Infinity;
    const t = this.age - this.from;
    const k = t % (this.on + this.off);
    // It blows in from the right wall fast.
    const front = this.box.x + this.box.w - Math.min(1, k / 0.12) * (this.box.w + 4);
    if (px < front) return Infinity;
    return Math.max(0, Math.abs(py - this.at(this.age)) - this.half);
  }

  draw(ctx) {
    const b = this.box;
    const y = this.at(this.age);
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
    ctx.clip();
    const t = this.age - this.from;
    if (!this.blowing()) {
      if (t > this.life) { ctx.restore(); return; }
      ctx.globalAlpha = t < 0 ? blink(this.age) * 0.6 : 0.45;
      ctx.fillStyle = '#e2dfd8';
      for (let x = b.x; x < b.x + b.w; x += 5) {
        ctx.fillRect(x, Math.round(y - this.half), 2, 1);
        ctx.fillRect(x + 2, Math.round(y + this.half), 2, 1);
      }
      ctx.restore();
      return;
    }
    const k = t % (this.on + this.off);
    const reach = Math.min(1, k / 0.12) * (b.w + 4);
    const fade = Math.min(1, (this.on - k) / 0.12);
    ctx.globalAlpha = 0.5 + 0.5 * fade;
    for (let x = b.x + b.w - reach; x < b.x + b.w; x += 3) {
      const wob = Math.sin(x * 0.5 + this.age * 24) * 1.2;
      ctx.fillStyle = (Math.floor(x / 3) % 2) ? '#e2dfd8' : '#a8a49c';
      ctx.fillRect(Math.round(x), Math.round(y - this.half + wob), 3, Math.round(this.half * 2));
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(b.x + b.w - reach), Math.round(y - 0.5), Math.round(reach), 1);
    ctx.restore();
  }
}

// The bell over the box's top right corner (painted, it never hurts): it
// swings as it rings. `state.rung` is when it last rang.
function bellDeco(bx, by, life, state) {
  return new Deco({ life, paint(ctx) {
    const since = state.t - state.rung;
    const sw = Math.sin(state.t * 7.85) * Math.max(0, 1 - since * 2.2) * 0.6;
    ctx.translate(Math.round(bx), Math.round(by));
    ctx.rotate(sw);
    ctx.fillStyle = '#0c0a0a';
    ctx.fillRect(-6, -1, 12, 9);
    ctx.fillStyle = '#86602a';
    ctx.fillRect(-3, 0, 6, 3);
    ctx.fillRect(-5, 3, 10, 4);
    ctx.fillStyle = since < 0.15 ? '#fff0b0' : '#c09040';
    ctx.fillRect(-2, 0, 2, 6);
    ctx.fillStyle = '#f0d488';
    ctx.fillRect(-1, 7, 2, 2);
  } });
}

// Sloshes out of both sides of something carried or rolled along `across`
// (a line going side to side: they go up and down) or down the box.
function sloshSides(bullets, box, x, y, across, rand, { speed = 30, step = 14, n = 2, life = 0.75 } = {}) {
  for (const side of [-1, 1]) {
    for (let j = 0; j < n; j++) {
      const mx = across ? rand(-8, 8) : side * (speed + j * step);
      const my = across ? side * (speed + j * step) : rand(-8, 8);
      bullets.push(new Drop({ x, y, mx, my, g: 0, box, bounces: 0, art: 'engSlosh', life }));
    }
  }
}

// THE HOSE (and, fired, its harder cut). Three acts:
//   1. The nozzle on the right wall sprays at you in spurts, and its aim
//      CHASES you (it turns slower than you run): keep moving, and slip
//      through the arc between spurts. (Fired: a second hose on the left
//      wall sweeps up and down, its spurts between the first's.)
//   2. A second nozzle drags along the top of the box after you, spraying
//      straight down in spurts: outrun it (it's slower) while the first
//      keeps chasing.
//   3. Pressure up: the spurts run longer and harder, then the nozzle
//      flashes and the coupling bursts, a fan of sloshes across the box with
//      one gap near you. (Fired: both side nozzles burst, one after the other.)
function hoseAttack(F) {
  return (box, density, { rand }) => {
    const lite = density < LITE;
    let real = 0;
    const ph = rand(0, Math.PI * 2);
    const G = 120;
    const rAt = (t) => ({ x: box.x + box.w - 4, y: box.y + box.h * (0.5 + 0.3 * Math.sin(ph + t * 0.8)) });
    const lAt = (t) => ({ x: box.x + 4, y: box.y + box.h * (0.55 + 0.28 * Math.sin(ph + 2 + t * 0.7)) });
    const rAim = { a: Math.PI + 0.3 };
    const lAim = { a: -0.3 };
    const top = { x: box.x + box.w * 0.25 };
    const END = 9.9;
    const right = new Hose({ box, at: rAt, angle: () => rAim.a, speed: 110, g: G, on: 0.8, off: 0.42, from: 0.7, to: END, every: 0.04 });
    const left = new Hose({ box, at: lAt, angle: () => lAim.a, speed: 104, g: G, on: 0.5, off: 0.72, from: 2.6, to: END + 0.4, every: 0.05, bounces: 0 });
    const above = new Hose({ box, at: () => ({ x: top.x, y: box.y + 3 }), angle: () => Math.PI / 2, speed: 80, g: 60, on: 0.5, off: 0.65, from: 3.8, to: END, every: 0.045, bounces: 0 });
    const hoses = [right, ...(F ? [left] : []), ...(lite ? [] : [above])];
    let decos = false;
    const events = [
      [7.0, () => { right.on = 1.0; right.off = 0.32; right.speed = 122; left.on = 0.8; left.off = 0.45; }],
    ];
    if (!lite) {
      events.push([END - 0.6, (bullets) => { const p = rAt(END); markAt(bullets, p.x - 3, p.y, 0.6); sfx('creak'); }]);
      events.push([END, (bullets, soul) => {
        const p = rAt(END);
        burst(bullets, box, p.x, p.y, Math.PI - 1.1, Math.PI + 1.1, Math.atan2(soul.y - p.y, soul.x - p.x) + rand(0.2, 0.3) * (Math.random() < 0.5 ? -1 : 1), { n: F ? 13 : 11 });
        sfx('splash');
      }]);
      if (F) {
        events.push([END - 0.2, (bullets) => { const p = lAt(END + 0.4); markAt(bullets, p.x + 3, p.y, 0.6); }]);
        events.push([END + 0.4, (bullets, soul) => {
          const p = lAt(END + 0.4);
          burst(bullets, box, p.x, p.y, -1.1, 1.1, Math.atan2(soul.y - p.y, soul.x - p.x) + rand(-0.3, 0.3), { n: 13 });
          sfx('splash');
        }]);
      }
    }
    const run = timeline(events);
    return {
      duration: 11.2,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        if (!decos) { decos = true; for (const h of hoses) bullets.push(h.deco(11.1)); }
        chase(rAim, rAt(real), soul, right.speed, G, real < 7 ? 0.9 : 1.05, step);
        // (The left one sweeps up and down on its own; only the right one chases.)
        lAim.a = -0.35 - 0.3 * Math.sin(real * 1.5);
        // The top nozzle drags along after you, slower than you run.
        const want = Math.max(box.x + 6, Math.min(box.x + box.w - 6, soul.x));
        top.x += Math.max(-36 * step, Math.min(36 * step, want - top.x));
        for (const h of hoses) h.step(step, bullets);
        run(real, bullets, soul);
      },
    };
  };
}

// THE BELL (and its fired cut). It hangs over the top right corner, and on
// the beat each ring spreads from it across the box: a brass band with a gap
// in it (shown round the bell a moment before). Three acts:
//   1. The gap walks: each ring's gap a step on from the last, one way, then
//      back when it runs out of box. Walk round with it.
//   2. The fire call: ding-ding (fired: ding-ding-ding), rings in quick
//      pairs with the same gap; each pair's gap jumps to the other side of
//      you. Cross between pairs.
//   3. The alarm: a ring on every beat, faster, their gaps winding slowly
//      round: a curved corridor to follow out.
function bellAttack(F) {
  return (box, density, { rand }) => {
    const lite = density < LITE;
    let real = 0;
    const bx = box.x + box.w - 6;
    const by = box.y + 5;
    const SPEED = F ? 52 : 48;
    const HALF = F ? 0.34 : 0.36;
    const LO = Math.PI / 2 + 0.18;
    const HI = Math.PI - 0.12;
    const bell = { t: 0, rung: -9 };
    let gap = null;
    let dir = 1;
    let jumpSide = 1;
    const toYou = (soul) => Math.atan2(soul.y - by, soul.x - bx);
    const clampGap = (g) => Math.max(LO, Math.min(HI, g));
    const ringOut = (bullets, g, warn = 0.35) => {
      bullets.push(new BellRing({ box, x: bx, y: by, gap: g, half: HALF, speed: SPEED, warn }));
      bell.rung = real + warn;
    };
    const events = [];
    // 1. The gap walks.
    for (let k = 0; k < 5; k++) {
      events.push([0.4 + k * 0.8, (bullets, soul) => {
        if (gap === null) { dir = toYou(soul) > (LO + HI) / 2 ? -1 : 1; gap = clampGap(toYou(soul) + dir * 0.3); }
        else {
          gap += dir * (F ? 0.22 : 0.18);
          if (gap > HI || gap < LO) { dir = -dir; gap = clampGap(gap + dir * 0.4); }
        }
        ringOut(bullets, gap);
        sfx('toll');
      }]);
    }
    // 2. The fire call.
    const pairs = lite ? 3 : 4;
    for (let k = 0; k < pairs; k++) {
      events.push([4.6 + k * 0.9, (bullets, soul) => {
        const you = toYou(soul);
        let g = you + jumpSide * 0.45;
        if (g > HI || g < LO) { jumpSide = -jumpSide; g = you + jumpSide * 0.45; }
        g = clampGap(g);
        jumpSide = -jumpSide;
        const n = F ? 3 : 2;
        for (let i = 0; i < n; i++) bullets.push(new BellRing({ box, x: bx, y: by, gap: g, half: HALF, speed: SPEED, warn: 0.4 + i * 0.2 }));
        bell.rung = real + 0.4;
        gap = g;
        sfx('bell');
      }]);
    }
    // 3. The alarm.
    const alarm = lite ? 4 : F ? 8 : 7;
    for (let k = 0; k < alarm; k++) {
      events.push([8.3 + k * 0.48, (bullets, soul) => {
        if (k === 0) { dir = toYou(soul) > (LO + HI) / 2 ? -1 : 1; gap = clampGap(toYou(soul) + dir * 0.25); }
        else {
          gap += dir * 0.1;
          if (gap > HI || gap < LO) { dir = -dir; gap = clampGap(gap + dir * 0.2); }
        }
        ringOut(bullets, gap, 0.3);
        if (k % 2 === 0) sfx('toll');
      }]);
    }
    const run = timeline(events);
    let decoMade = false;
    return {
      duration: 11.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        bell.t = real;
        if (!decoMade) { decoMade = true; bullets.push(bellDeco(bx, by, 11.3, bell)); }
        run(real, bullets, soul);
      },
    };
  };
}

// THE LADDER (and its fired cut). Two acts:
//   1. Swung like a pendulum from over the top right corner (its first
//      sweep dotted in first), running out longer on its second swing.
//      (Fired: a second from the other corner, swinging against it.)
//   2. Laid right over the box: its rungs are bars top to bottom (dotted in
//      first), and it's hauled and shoved along, stopping between: stand
//      between two rungs and go with them. Buckets are emptied over it,
//      sloshes falling into the gaps. (Fired: it's hauled harder, and for its
//      last stretch a second ladder is laid across it: a grid to stay inside.)
function ladderAttack(F) {
  return (box, density, { rand }) => {
    const lite = density < LITE;
    let real = 0;
    const R = { px: box.x + box.w + 8, py: box.y - 10 };
    const L = { px: box.x - 8, py: box.y - 10 };
    const LAY = 4.0;
    const GAP = 20;
    const slide = F
      ? keys([[0, 0], [0.8, 0], [2.1, -36], [2.4, -36], [3.8, 10], [4.1, 10], [4.9, -12], [5.2, -12], [6.1, 14], [6.8, 14]])
      : keys([[0, 0], [1.0, 0], [2.4, -40], [2.9, -40], [4.3, 10], [4.7, 10], [5.7, -10], [6.6, -10]]);
    const layLife = F ? 6.8 : 6.6;
    let sloshAt = LAY + 1.6;
    const events = [
      [0.2, (bullets) => {
        bullets.push(new Ladder({
          box, px: R.px, py: R.py, warn: 0.9, life: 3.4,
          angle: (t) => Math.PI * 0.75 + Math.PI * 0.27 * Math.cos(t * 1.85),
          len: (t) => 80 + 18 * ease((t - 1.5) / 0.9),
        }));
        sfx('creak');
      }],
    ];
    // (Laid over the box, it shuts you in between two rungs: never under
    // another attack, so a layered or calmed one swings it again instead.)
    if (lite) {
      events.push([LAY, (bullets) => {
        bullets.push(new Ladder({
          box, px: L.px, py: L.py, warn: 0.9, life: 3.4,
          angle: (t) => Math.PI * 0.25 - Math.PI * 0.27 * Math.cos(t * 1.85),
          len: () => 86,
        }));
        sfx('creak');
      }]);
    } else {
      events.push([LAY, (bullets) => {
        bullets.push(new LaidLadder({ box, gap: GAP, base: box.x + rand(4, GAP - 4), slide, warn: 1.0, life: layLife }));
        sfx('creak');
      }]);
    }
    if (F) {
      events.push([0.9, (bullets) => {
        bullets.push(new Ladder({
          box, px: L.px, py: L.py, warn: 0.9, life: 2.7,
          angle: (t) => Math.PI * 0.25 - Math.PI * 0.27 * Math.cos(t * 1.85 + 1.6),
          len: () => 82,
        }));
        sfx('creak');
      }]);
      if (!lite) {
        events.push([LAY + 1.0 + 3.9, (bullets) => {
          bullets.push(new LaidLadder({ box, gap: 28, base: box.y + rand(5, 23), slide: keys([[0, 0], [0.8, 0], [1.8, 12], [1.9, 12]]), warn: 1.0, life: 1.9, across: true }));
          sfx('creak');
        }]);
      }
    }
    const run = timeline(events);
    // (Sloshes stop while the grid is down.)
    const sloshEnd = F && !lite ? LAY + 1.0 + 3.9 : LAY + 1.0 + layLife - 0.6;
    return {
      duration: lite ? 8.6 : 11.8,
      update: (dt, bullets) => {
        real += dt / density;
        run(real, bullets);
        if (!lite && real >= sloshAt && real < sloshEnd) {
          sloshAt += 0.34;
          bullets.push(new Drop({ x: box.x + rand(3, box.w - 3), y: box.y - 2, mx: rand(-6, 6), my: 12, g: 130, box, bounces: 0, art: 'engSlosh', life: 2, warn: 0.35 }));
        }
      },
    };
  };
}

// THE CHARGE (engWheels, and its fired cut). Three acts:
//   1. Its wheels come off and go rolling and hopping through the box
//      (high over you when they get near, or low: read the hop).
//   2. The engine itself charges across the box down a lane (it flashes,
//      the lamp glares at the wall first): along the bottom, then backing up
//      along the top, slopping water out of its tank down onto you below,
//      then right down the middle with its bell clanging as it goes.
//   3. (Fired) It doubles back: down one lane and straight back up the
//      other, the strip between them the only way; and wheels off it along
//      the top in between.
function chargeAttack(F) {
  return (box, density, { rand }) => {
    const lite = density < LITE;
    let real = 0;
    let soulRef = null;
    const hop = (w) => {
      w.bounder ??= Math.random() < 0.5;
      const near = soulRef && Math.abs(soulRef.x - (w.x + w.mx * 0.25)) < 22;
      if (near && w.bounder) return rand(44, 52);
      if (near) return rand(4, 8);
      return w.landed % 3 === 2 ? rand(20, 26) : rand(6, 11);
    };
    const sp = F ? 1.15 : 1;
    const tanks = [];
    const bells = [];
    const wheel = (dir, ceiling = false) => (bullets) => bullets.push(new Wheel({ box, dir, ceiling, hop, warn: 0.55 }));
    const charge = (o, extra) => (bullets) => {
      const c = new Charger({ box, ...o, speed: o.speed * sp });
      bullets.push(c);
      if (extra === 'tank') tanks.push({ c, next: 0 });
      if (extra === 'bell') bells.push({ c, rung: false });
      sfx('charge');
    };
    const events = [
      [0.2, wheel(-1)], [1.1, wheel(1)], [2.0, wheel(-1, true)],
      // Along the bottom.
      [3.2, charge({ dir: -1, top: box.y + 32, bottom: box.y + box.h + 2, speed: 150, warn: 1.0 })],
      // Along the top, backing up (slower), slopping its tank down.
      [5.8, charge({ dir: 1, top: box.y - 2, bottom: box.y + 44, speed: 100, warn: 0.9 }, lite ? null : 'tank')],
      // Down the middle, its bell clanging.
      [8.2, charge({ dir: -1, top: box.y + 22, bottom: box.y + 58, speed: 160, warn: 1.0 }, lite ? null : 'bell')],
    ];
    // While it comes through low, a wheel off it skips along the top, where
    // you've gone to get out of its way: keep low enough under it.
    if (!lite) events.push([3.5, (bullets) => bullets.push(new Wheel({ box, dir: 1, ceiling: true, hop: () => rand(5, 8), warn: 0.6 }))]);
    if (F) {
      events.push([5.0, wheel(-1, true)], [7.5, wheel(1)]);
      // It doubles back: the bottom lane, then straight back along the top.
      events.push([10.2, charge({ dir: -1, top: box.y + 46, bottom: box.y + box.h + 2, speed: 165, warn: 1.0 })]);
      events.push([10.9, charge({ dir: 1, top: box.y - 2, bottom: box.y + 34, speed: 150, warn: 1.0 })]);
    }
    const run = timeline(events);
    return {
      duration: F ? 12.8 : 10.8,
      update: (dt, bullets, soul) => {
        soulRef = soul;
        const step = dt / density;
        real += step;
        run(real, bullets);
        for (const k of tanks) {
          const c = k.c;
          if (c.age < c.warn || c.isGone()) continue;
          k.next -= step;
          if (k.next > 0) continue;
          k.next = 0.09;
          const x = c.front() - c.dir * rand(8, c.len - 8);
          if (x < box.x + 2 || x > box.x + box.w - 2) continue;
          bullets.push(new Drop({ x, y: c.bottom, mx: rand(-14, 14), my: rand(16, 46), g: 80, box, bounces: 0, art: 'engDrop', life: 1.6 }));
        }
        for (const k of bells) {
          const c = k.c;
          if (k.rung || c.age < c.warn || c.front() > box.x + box.w * 0.55) continue;
          k.rung = true;
          // Its bell, on its roof, rings as it goes by: the ring spreads from
          // the lane over the strips either side, a gap your way.
          const x = c.front() + 8;
          const y = c.top + 2;
          const you = Math.atan2(soul.y - y, soul.x - x);
          bullets.push(new BellRing({ box, x, y, gap: you + rand(0.2, 0.35) * (Math.random() < 0.5 ? -1 : 1), half: 0.33, speed: 52, warn: 0.15 }));
          sfx('toll');
        }
      },
    };
  };
}

// THE BUCKET CHAIN (and its fired cut). Three acts:
//   1. A line of hands across the box at your height; full buckets passed
//      along it slosh out over both sides at every hand, and the last hand
//      throws each one at you (its landing spot flashes): it splashes.
//   2. Bowled: buckets tipped and bowled across the cobbles from the
//      engine's side, a lane at a time (each lane flashes), sloshing out as
//      they tumble. (Fired: from both sides, quicker.)
//   3. A line down the box at you, buckets passed down it, while more are
//      bowled across it. (Fired: bowled from both sides.)
function bucketAttack(F) {
  return (box, density, { rand, clamp }) => {
    const lite = density < LITE;
    let real = 0;
    const live = [];
    const thrown = [];
    const bowled = [];
    const makeLine = (bullets, soul, across, { buckets = 3, throws = !lite } = {}) => {
      const hands = 6;
      const pos = across ? clamp(soul.y + rand(-6, 6), box.y + 10, box.y + box.h - 10) : clamp(soul.x + rand(-6, 6), box.x + 10, box.x + box.w - 10);
      const stations = [];
      for (let i = 0; i < hands; i++) {
        const s = (i + 0.5) / hands;
        const x = across ? box.x + box.w * (1 - s) : pos;
        const y = across ? pos : box.y + box.h * s;
        stations.push({ x, y });
        bullets.push(new Shot({ x, y: y + (across ? 4 : 0), harmless: true, art: 'engHand', life: 0.7 + 0.24 * hands + 0.62 * buckets }));
      }
      live.push({ across, stations, start: real + 0.7, buckets, hop: 0.24, gapB: 0.62, made: [], throws });
    };
    const bowl = (y, dir) => (bullets) => {
      const b = new Bowled({ box, y: clamp(y, box.y + 5, box.y + box.h - 5), dir, speed: F ? 92 : 84, warn: 0.6 });
      bullets.push(b);
      bowled.push({ b, next: 0.1 });
    };
    // Lanes: the first at you, then stepping away and back.
    let laneY = null;
    const lane = (soul, k) => {
      if (laneY === null) laneY = soul.y;
      else laneY = soul.y + (k % 2 ? 1 : -1) * rand(12, 22);
      return laneY;
    };
    const events = [[0.2, (bullets, soul) => makeLine(bullets, soul, true)]];
    const rolls = lite ? 4 : F ? 7 : 6;
    for (let k = 0; k < rolls; k++) {
      events.push([4.0 + k * (F ? 0.5 : 0.6), (bullets, soul) => bowl(lane(soul, k), F && k % 2 ? 1 : -1)(bullets)]);
    }
    events.push([7.9, (bullets, soul) => {
      // (Layered, it's a line across: one down the box could pen you in
      // between a laid ladder's rungs.)
      makeLine(bullets, soul, lite);
    }]);
    if (!lite) {
      for (let k = 0; k < 3; k++) {
        events.push([8.9 + k * 0.7, (bullets, soul) => bowl(soul.y + (k % 2 ? 14 : -14), k % 2 && F ? 1 : -1)(bullets)]);
      }
    }
    const run = timeline(events);
    return {
      duration: 11.6,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        run(real, bullets, soul);
        for (const Ln of live) {
          for (let b = 0; b < Ln.buckets; b++) {
            const t = real - (Ln.start + b * Ln.gapB);
            if (t < 0) continue;
            const seg = Math.floor(t / Ln.hop);
            if (!Ln.made[b]) {
              Ln.made[b] = { shot: new Shot({ x: Ln.stations[0].x, y: Ln.stations[0].y, art: 'engBucket', life: Ln.hop * Ln.stations.length + 0.1 }), last: -1 };
              bullets.push(Ln.made[b].shot);
            }
            const m = Ln.made[b];
            if (m.done) continue;
            if (seg >= Ln.stations.length - 1) {
              m.done = true;
              m.shot.life = Math.min(m.shot.life, m.shot.age - m.shot.warn);
              // The last hand throws it at you.
              if (Ln.throws) {
                const end = Ln.stations[Ln.stations.length - 1];
                const th = new Thrown({ sx: end.x, sy: end.y, tx: clamp(soul.x, box.x + 4, box.x + box.w - 4), ty: clamp(soul.y, box.y + 4, box.y + box.h - 4), warn: 0.25, flight: 0.65, box });
                bullets.push(th);
                thrown.push(th);
              }
              continue;
            }
            const u = t / Ln.hop - seg;
            const A = Ln.stations[seg];
            const Bp = Ln.stations[seg + 1];
            m.shot.x = A.x + (Bp.x - A.x) * u;
            m.shot.y = A.y + (Bp.y - A.y) * u - Math.sin(u * Math.PI) * 5;
            if (seg !== m.last) { m.last = seg; sloshSides(bullets, box, A.x, A.y, Ln.across, rand); }
          }
        }
        for (const th of thrown) {
          if (th.splashed || th.age < th.warn + th.flight) continue;
          th.splashed = true;
          const a0 = rand(0, Math.PI * 2);
          for (let i = 0; i < 5; i++) {
            const a = a0 + (i / 5) * Math.PI * 2;
            bullets.push(new Drop({ x: th.tx, y: th.ty, mx: Math.cos(a) * 34, my: Math.sin(a) * 34, g: 0, box, bounces: 0, art: 'engSlosh', life: 0.8 }));
          }
          sfx('splash');
        }
        for (const k of bowled) {
          const b = k.b;
          if (b.age < b.warn || b.isGone()) continue;
          k.next -= step;
          if (k.next > 0) continue;
          k.next = 0.32;
          if (b.x > box.x + 2 && b.x < box.x + box.w - 2) sloshSides(bullets, box, b.x, b.y, true, rand, { n: 1, speed: 24, life: 0.7 });
        }
      },
    };
  };
}

export const CINDERFORD_ENGINE_ATTACKS = {
  engHose: hoseAttack(false),
  engHoseFired: hoseAttack(true),
  engBell: bellAttack(false),
  engBellFired: bellAttack(true),
  engLadder: ladderAttack(false),
  engLadderFired: ladderAttack(true),
  engWheels: chargeAttack(false),
  engWheelsFired: chargeAttack(true),
  engBuckets: bucketAttack(false),
  engBucketsFired: bucketAttack(true),

  // THE BOILER (all hoses): it's been fired. Four acts:
  //   1. The steam valves blow up through the floor in a running order, left
  //      to right (each marked by a hiss first; one dud valve stays quiet:
  //      wait in its column as the run goes by),
  //   2. then right to left, faster, another dud.
  //   3. Every other valve at once, then the others, then the first again,
  //      quicker each time: step across each time.
  //   4. THE WHISTLE: toots of steam right across the box at a height that
  //      slides up and down (cross it between toots), while single valves
  //      keep blowing near you.
  engSteam(box, density, { rand, clamp }) {
    const lite = density < LITE;
    let real = 0;
    const vents = 7;
    const vx = (i) => box.x + box.w * ((i + 0.5) / vents);
    const events = [];
    const blow = (list, warn, w = 4.5, b = 0.5) => (bullets) => { for (const i of list) bullets.push(new SteamJet({ box, x: vx(i), warn, blow: b, w })); };
    const dud1 = 1 + Math.floor(Math.random() * (vents - 2));
    const dud2 = 1 + Math.floor(Math.random() * (vents - 2));
    for (let i = 0; i < vents; i++) if (i !== dud1) events.push([0.2 + i * 0.32, blow([i], 0.7)]);
    for (let i = 0; i < vents; i++) if (vents - 1 - i !== dud2) events.push([2.7 + i * 0.25, blow([vents - 1 - i], 0.65)]);
    // 3. Evens, odds, evens... the blows 0.75, 0.7, 0.7, 0.65 s apart.
    const evens = [0, 2, 4, 6];
    const odds = [1, 3, 5];
    const blowsAt = lite ? [5.8, 6.6, 7.35] : [5.8, 6.6, 7.35, 8.05, 8.7];
    let first = null;
    blowsAt.forEach((at, k) => events.push([at - 0.75, (bullets, soul) => {
      if (first === null) {
        // The first set is the one you're standing in: step out of it.
        const near = clamp(Math.round((soul.x - box.x) / (box.w / vents) - 0.5), 0, vents - 1);
        first = near % 2 === 0 ? evens : odds;
      }
      const set = k % 2 === 0 ? first : first === evens ? odds : evens;
      blow(set, 0.75, 4.5, 0.4)(bullets);
      sfx('whoosh');
    }]));
    // 4. The whistle.
    const W0 = lite ? 7.9 : 9.2;
    events.push([W0, (bullets, soul) => {
      const p0 = Math.asin(clamp((soul.y - (box.y + box.h / 2)) / (box.h / 2 - 12), -1, 1)) + 1.6;
      bullets.push(new Whistle({ box, at: (t) => box.y + box.h / 2 + (box.h / 2 - 12) * Math.sin(p0 + (t - 0.6) * 1.9), from: 0.6, life: 2.4, on: 0.5, off: 0.45 }));
      sfx('whoosh');
    }]);
    if (!lite) {
      for (let k = 0; k < 3; k++) {
        events.push([W0 + 0.5 + k * 0.75, (bullets, soul) => {
          const near = clamp(Math.round((soul.x - box.x) / (box.w / vents) - 0.5) + (k % 2 ? 1 : -1), 0, vents - 1);
          blow([near], 0.6)(bullets);
        }]);
      }
    }
    const run = timeline(events);
    return {
      duration: lite ? 10.6 : 11.8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        run(real, bullets, soul);
      },
    };
  },

  // EVERY HOSE OPEN (all hoses). Three acts:
  //   1. Both wall hoses open and chasing you, their spurts at different times.
  //   2. A nozzle sweeps to and fro along the top too, and the bell rings over it all,
  //      every other bar: a ring with a gap to find while the hoses chase.
  //   3. Full pressure (longer spurts), and both wall nozzles burst at the
  //      end, one after the other, a fan each with a gap.
  engAllHoses(box, density, { rand }) {
    const lite = density < LITE;
    let real = 0;
    const ph = rand(0, Math.PI * 2);
    const G = 120;
    const rAt = (t) => ({ x: box.x + box.w - 4, y: box.y + box.h * (0.55 + 0.28 * Math.sin(ph + t * 0.9)) });
    const lAt = (t) => ({ x: box.x + 4, y: box.y + box.h * (0.6 + 0.25 * Math.sin(ph + 1.7 + t * 0.8)) });
    const rAim = { a: Math.PI + 0.3 };
    const lAim = { a: -0.3 };
    const top = { x: box.x + box.w * 0.5 };
    const END = 10.2;
    const right = new Hose({ box, at: rAt, angle: () => rAim.a, speed: 112, g: G, on: 0.7, off: 0.5, from: 0.5, to: END, every: 0.045 });
    const left = new Hose({ box, at: lAt, angle: () => lAim.a, speed: 106, g: G, on: 0.6, off: 0.6, from: 1.1, to: END + 0.5, every: 0.05 });
    const above = new Hose({ box, at: () => ({ x: top.x, y: box.y + 3 }), angle: () => Math.PI / 2, speed: 80, g: 60, on: 0.45, off: 0.8, from: 4.2, to: END, every: 0.055, bounces: 0 });
    const hoses = [right, left, above];
    const bx = box.x + box.w - 6;
    const by = box.y + 5;
    const bell = { t: 0, rung: -9 };
    const events = [[7.6, () => { right.on = 0.85; right.off = 0.4; left.on = 0.7; left.off = 0.5; }]];
    for (let k = 0; k < (lite ? 2 : 3); k++) {
      events.push([4.0 + k * 1.6, (bullets, soul) => {
        const you = Math.atan2(soul.y - by, soul.x - bx);
        const g = Math.max(Math.PI / 2 + 0.18, Math.min(Math.PI - 0.12, you + (k % 2 ? 0.32 : -0.32)));
        bullets.push(new BellRing({ box, x: bx, y: by, gap: g, half: 0.33, speed: 46, warn: 0.4 }));
        bell.rung = real + 0.4;
        sfx('bell');
      }]);
    }
    if (!lite) {
      events.push([END - 0.6, (bullets) => { const p = rAt(END); markAt(bullets, p.x - 3, p.y, 0.6); sfx('creak'); }]);
      events.push([END, (bullets, soul) => {
        const p = rAt(END);
        burst(bullets, box, p.x, p.y, Math.PI - 1.1, Math.PI + 1.1, Math.atan2(soul.y - p.y, soul.x - p.x) + rand(-0.3, 0.3), { n: 12 });
        sfx('splash');
      }]);
      events.push([END - 0.1, (bullets) => { const p = lAt(END + 0.5); markAt(bullets, p.x + 3, p.y, 0.6); }]);
      events.push([END + 0.5, (bullets, soul) => {
        const p = lAt(END + 0.5);
        burst(bullets, box, p.x, p.y, -1.1, 1.1, Math.atan2(soul.y - p.y, soul.x - p.x) + rand(-0.3, 0.3), { n: 12 });
        sfx('splash');
      }]);
    }
    const run = timeline(events);
    let decos = false;
    return {
      duration: 11.8,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        bell.t = real;
        if (!decos) { decos = true; for (const h of hoses) bullets.push(h.deco(11.7)); bullets.push(bellDeco(bx, by, 11.7, bell)); }
        chase(rAim, rAt(real), soul, right.speed, G, 0.65, step);
        chase(lAim, lAt(real), soul, left.speed, G, 0.45, step);
        // (The top one sweeps to and fro across the box.)
        top.x = box.x + box.w * (0.5 + 0.42 * Math.sin(ph + real * 0.75));
        for (const h of hoses) h.step(step, bullets);
        run(real, bullets, soul);
      },
    };
  },


  // ALL HANDS: its finale. The music cuts; it says its line (`finale foe` in
  // text/enemies/cinderford_engine.txt), and the song slams back in at its
  // drop; the box tears out to the whole stage (engineStage.js draws the
  // square at ten to four, the crew, the spray).
  //   1. THE CREW (about 12 s): the whole crew is there round the edges of
  //      the square, faint, and on each call they throw their buckets: every
  //      one onto a marked spot, splashing out in a ring and leaving a
  //      puddle (it soaks you). More of them each call, closer to you.
  //   2. ON THE LADDER (about 14 s): a new rule for your shadow. The engine
  //      runs its ladder up the stage and you're on it: UP and DOWN climb,
  //      LEFT and RIGHT lean out off a side. Sheets of water are thrown
  //      across at heights (their band flashes first: climb out of it), and
  //      water is poured down one rail (it flashes: lean off the other side).
  //   3. LAST CALL (about 12 s): the song climbs (G). Off the ladder: every
  //      hose open from the four corners, the bell ringing on the beat, the
  //      wheels flying, and the engine itself charging the square twice
  //      (draft, 28 Nov 2026), faster and faster; then the whole crew's buckets at
  //      once, every mark on the square but one. A white flash, and the
  //      engine's spent: the pump stops, the steam goes, the nozzle droops
  //      and drips, and the bell rings once.
  // About 43 s. Everything warns before it can hurt; hits are FINALE_DMG.
  engAllHands(box, density, { rand }) {
    const HOME = { x: box.x, y: box.y, w: box.w, h: box.h };
    const STAGE = { x: 3, y: 3, w: 314, h: 158 };
    const SLAM = 0.45;
    // (The box tears on the downbeat of the drop's second bar: a bar is 1.6 s at 150 BPM.)
    const TEAR_AT = SLAM + 1.6;
    const CREW_AT = TEAR_AT + 0.5;
    const CALLS = [0, 1.6, 3.2, 4.8, 6.4, 8.0, 9.4].map((s, k) => ({ at: CREW_AT + s, k }));
    const LADDER_AT = CREW_AT + 11.6;
    const LADDER_END = LADDER_AT + 14.2;
    const SHEETS = [1.2, 2.6, 3.8, 5.0, 6.0, 7.0, 8.0, 8.9, 9.8, 10.7, 11.6].map((s, k) => ({ at: LADDER_AT + s, k }));
    const POURS = [3.2, 5.6, 7.6, 9.3, 10.9, 12.2].map((s, k) => ({ at: LADDER_AT + s, k }));
    const LAST_AT = LADDER_END + 0.6;
    const FINAL_AT = LAST_AT + 9.6;
    const FLASH_AT = FINAL_AT + 1.9;
    const END = FLASH_AT + 1.7;
    const reshape = (t) => {
      const open = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
      for (const key of ['x', 'y', 'w', 'h']) box[key] = HOME[key] + (STAGE[key] - HOME[key]) * open;
    };
    // What its stage draws (engineStage.js reads box.tear.engine).
    const st = { t: 0, torn: 0, loom: 0, glow: 0, quake: 0, say: false, crew: 0, spray: 0, flashAt: FLASH_AT, spent: 0, call: null, callAt: -9 };
    let real = 0;
    let cut = false;
    let slammed = false;
    let climbed = false;
    let calls = 0;
    let sheets = 0;
    let pours = 0;
    let rig = null;
    let mover = null;
    let lastMade = false;
    let finalMade = false;
    let nextRing = LAST_AT + 0.4;
    let nextWheel = LAST_AT + 1.2;
    let charges = 0;
    let lastGap = rand(0, Math.PI * 2);
    let lastHoses = null;
    const push = (bullets, b) => {
      if (b.dmg === null || b.dmg === undefined) b.dmg = FINALE_DMG;
      bullets.push(b);
      return b;
    };
    // The crew stand round the edges: where each one throws from.
    const edgeSpot = (i, n) => {
      const per = 2 * (STAGE.w + STAGE.h);
      let d = ((i + 0.5) / n) * per;
      if (d < STAGE.w) return { x: STAGE.x + d, y: STAGE.y - 4 };
      d -= STAGE.w;
      if (d < STAGE.h) return { x: STAGE.x + STAGE.w + 4, y: STAGE.y + d };
      d -= STAGE.h;
      if (d < STAGE.w) return { x: STAGE.x + STAGE.w - d, y: STAGE.y + STAGE.h + 4 };
      d -= STAGE.w;
      return { x: STAGE.x - 4, y: STAGE.y + STAGE.h - d };
    };
    const throwAt = (bullets, from, tx, ty, warn) => {
      tx = Math.min(Math.max(tx, STAGE.x + 8), STAGE.x + STAGE.w - 8);
      ty = Math.min(Math.max(ty, STAGE.y + 8), STAGE.y + STAGE.h - 8);
      const b = push(bullets, new Thrown({ sx: from.x, sy: from.y, tx, ty, warn, flight: 0.7, box: STAGE }));
      b.onLand = true;
      return b;
    };
    const thrown = [];
    return {
      duration: END,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        const t = real;
        reshape(t);
        box.tear = { engine: st };
        st.t = t;
        st.torn = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
        st.say = t > 0.02 && t < TEAR_AT + 0.1;
        st.loom = ease(t / 0.9) * (1 - ease((t - FLASH_AT) / 1.2));
        st.glow = Math.min(1, t / 0.5) * (1 - 0.7 * ease((t - FLASH_AT) / 1.0));
        st.crew = ease((t - CREW_AT + 0.4) / 0.8) * (1 - ease((t - LADDER_AT) / 0.8)) + ease((t - FINAL_AT + 0.6) / 0.5) * (1 - ease((t - FLASH_AT) / 0.6));
        st.spray = Math.min(1, ease((t - CREW_AT) / 6) * 0.6 + ease((t - LAST_AT) / 8) * 0.4) * (1 - ease((t - FLASH_AT) / 1.4));
        st.spent = ease((t - FLASH_AT) / 0.8);
        st.quake = t < TEAR_AT ? 1 : t >= FINAL_AT && t < FLASH_AT ? 1 : 0.3;
        st.rig = rig && t < LADDER_END + 0.3 ? rig : null;

        // The song: cut, its line, then the drop (D); the climb (G) for the last call.
        if (!cut) { cut = true; music.play(null); sfx('stingEngine'); }
        if (!slammed && t >= SLAM) { slammed = true; music.play('oldNo2', null, 'D'); }
        if (!st.tore && t >= TEAR_AT) { st.tore = true; sfx('ultTear'); }
        if (!st.turned && t >= LADDER_AT - 0.33) { st.turned = true; sfx('ultAct'); }
        if (!climbed && t >= LAST_AT - 0.3) { climbed = true; music.play('oldNo2', null, 'G'); sfx('boom'); }

        // --- 1. THE CREW ---
        while (calls < CALLS.length && t >= CALLS[calls].at) {
          const k = CALLS[calls++].k;
          st.call = ['ONE!', 'TWO!', 'HEAVE!'][k % 3];
          st.callAt = t;
          // More of them each call; the first always at you, the rest round you and about.
          const count = 3 + k;
          const crew = 14;
          for (let i = 0; i < count; i++) {
            const from = edgeSpot((k * 5 + i * 3) % crew, crew);
            const near = i === 0;
            const a = rand(0, Math.PI * 2);
            const d = near ? rand(0, 6) : rand(22, 70);
            thrown.push(throwAt(bullets, from, soul.x + Math.cos(a) * d, soul.y + Math.sin(a) * d, 0.5 + i * 0.05));
          }
          sfx('whoosh');
        }
        if (t >= CREW_AT && t < CREW_AT + 2.6) box.hint = 'The whole crew!\nMind where the buckets land!';
        else if (box.hint?.startsWith('The whole crew')) delete box.hint;
        for (const b of thrown) {
          if (b.splashed || b.age < b.warn + b.flight) continue;
          b.splashed = true;
          const a0 = rand(0, Math.PI * 2);
          const n = b.short ? 5 : 6;
          for (let i = 0; i < n; i++) {
            const a = a0 + (i / n) * Math.PI * 2;
            const v = b.short ? 24 : 46;
            push(bullets, new Drop({ x: b.tx, y: b.ty, mx: Math.cos(a) * v, my: Math.sin(a) * v, g: 0, box: STAGE, bounces: 0, art: 'engSlosh', life: b.short ? 0.35 : 0.9 }));
          }
          bullets.push(new Patch({ kind: 'soaked', x: b.tx, y: b.ty, w: 9, h: 4, life: 3.4 }));
        }

        // --- 2. ON THE LADDER ---
        if (!rig && t >= LADDER_AT) {
          rig = { bx: STAGE.x + STAGE.w * 0.62, by: STAGE.y + STAGE.h - 2, a: -0.22, len: 146 };
          mover = new LadderMover(rig);
          // Onto it from wherever you were: as near as it goes.
          mover.s = Math.min(rig.len - 10, Math.max(20, rig.by - soul.y));
          bullets.push(new BigLadder(rig, LADDER_END - t + 0.3));
          soul.mover = mover;
          soul.modeFlash = 0.4;
          box.hint = 'ON THE LADDER! UP and DOWN to climb,\nLEFT and RIGHT to lean off a side.';
          sfx('creak');
        }
        if (rig && t < LADDER_END) {
          const u = t - LADDER_AT;
          // It sways, and its foot rolls about with the engine.
          rig.a = -0.22 + 0.16 * Math.sin(u * 0.9);
          rig.bx = STAGE.x + STAGE.w * (0.6 + 0.12 * Math.sin(u * 0.55));
          if (box.hint?.startsWith('ON THE LADDER') && u > 4) delete box.hint;
        }
        if (rig && t >= LADDER_END && soul.mover === mover) {
          soul.mover = null;
          rig.done = true;
        }
        while (sheets < SHEETS.length && t >= SHEETS[sheets].at) {
          const k = SHEETS[sheets++].k;
          const fromLeft = k % 2 === 0;
          // Where you are on the ladder, more or less; later two at once, a gap between.
          const at = ladderPoint(rig, mover.s + rand(-6, 6), 0).y;
          push(bullets, new Sheet({ box: STAGE, y: at, half: 7, warn: Math.max(0.6, 0.9 - k * 0.025), fromLeft }));
          if (k >= 5) {
            const other = at + (at < STAGE.y + STAGE.h / 2 ? 1 : -1) * rand(30, 40);
            push(bullets, new Sheet({ box: STAGE, y: other, half: 7, warn: 0.85, fromLeft: !fromLeft }));
          }
          sfx('whoosh');
        }
        while (pours < POURS.length && t >= POURS[pours].at) {
          const k = POURS[pours++].k;
          // Down the side you're leaning to (or either, from the middle).
          const side = mover.l > 0.3 ? 1 : mover.l < -0.3 ? -1 : (k % 2 ? 1 : -1);
          push(bullets, new Pour({ rig, side, warn: 0.85 }));
        }

        // --- 3. LAST CALL ---
        if (!lastHoses && t >= LAST_AT) {
          const corner = (cx, cy, base) => new Hose({
            box: STAGE, at: () => ({ x: cx, y: cy }),
            angle: (tt) => base + 0.5 * Math.sin(tt * 0.9 + base), speed: 120, g: 110, on: 0.7, off: 0.55, from: 0, to: FINAL_AT - LAST_AT, bounces: 1, dmg: FINALE_DMG,
          });
          lastHoses = [
            corner(STAGE.x + STAGE.w - 4, STAGE.y + 24, Math.PI + 0.35),
            corner(STAGE.x + 4, STAGE.y + 24, -0.35),
            corner(STAGE.x + STAGE.w - 4, STAGE.y + STAGE.h - 20, Math.PI - 0.15),
            corner(STAGE.x + 4, STAGE.y + STAGE.h - 20, 0.15),
          ];
          lastHoses.forEach((h, i) => { h.t = -i * 0.32; h.next = 0.6 + i * 0.32; bullets.push(h.deco(FINAL_AT - LAST_AT + 0.3)); });
        }
        if (lastHoses && t < FINAL_AT) {
          // Faster and faster: half way through, the spurts come closer together.
          if (t > LAST_AT + 4.5) for (const h of lastHoses) { h.on = 0.75; h.off = 0.42; }
          for (const h of lastHoses) h.step(step, bullets);
        }
        // The bell, on the beat, from the engine over on the right.
        if (lastHoses && t >= nextRing && t < FINAL_AT - 0.4) {
          nextRing += t < LAST_AT + 5 ? 0.8 : 0.6;
          const bx = STAGE.x + STAGE.w - 30;
          const by = STAGE.y + 20;
          lastGap = Math.atan2(soul.y - by, soul.x - bx) + rand(-0.3, 0.3);
          ring(bullets, bx, by, { n: 64, gap: lastGap, gapN: 5, speed: 58, life: 4.5, dmg: FINALE_DMG });
        }
        // (draft, 28 Nov 2026) And the engine itself charges the square,
        // twice: down the bottom half, then back along the top half (each
        // lane flashes and its lamp glares first). The wheels stop for it.
        for (const [k, at, low] of [[0, LAST_AT + 2.6, true], [1, LAST_AT + 5.8, false]]) {
          if (charges > k || t < at) continue;
          charges = k + 1;
          const mid = STAGE.y + STAGE.h * 0.5;
          push(bullets, new Charger({ box: STAGE, dir: low ? -1 : 1, top: low ? mid + 6 : STAGE.y - 2, bottom: low ? STAGE.y + STAGE.h + 2 : mid - 6, len: 110, speed: 230, warn: 1.1 }));
          nextWheel = Math.max(nextWheel, at + 2.2);
          box.hint = low ? 'It\'s coming through!\nGet up out of its way!' : 'And back again!\nGet down!';
          sfx('charge');
        }
        if (box.hint && (box.hint.startsWith('It\'s coming') || box.hint.startsWith('And back')) && t > LAST_AT + 7.2) delete box.hint;
        if (lastHoses && t >= nextWheel && t < FINAL_AT - 0.6) {
          nextWheel = t + (t < LAST_AT + 5 ? 1.5 : 1.0);
          const w = new Wheel({ box: STAGE, dir: Math.random() < 0.5 ? -1 : 1, ceiling: false, hop: (wh) => (Math.abs(soul.x - wh.x) < 30 ? 60 : wh.landed % 2 ? 26 : 10), warn: 0.6 });
          w.mx *= 1.5;
          push(bullets, w);
        }
        // The last: the whole crew's buckets at once, every spot on the square but one.
        if (!finalMade && t >= FINAL_AT) {
          finalMade = true;
          lastHoses = lastHoses ?? [];
          const cols = 9;
          const rows = 5;
          const cw = STAGE.w / cols;
          const ch = STAGE.h / rows;
          const sc = Math.min(cols - 1, Math.max(0, Math.floor((soul.x - STAGE.x) / cw)));
          const sr = Math.min(rows - 1, Math.max(0, Math.floor((soul.y - STAGE.y) / ch)));
          // The clear spot is a step away from you, not under you.
          const gc = Math.min(cols - 1, Math.max(0, sc + (sc > cols / 2 ? -1 : 1)));
          const gr = sr;
          let i = 0;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (c === gc && r === gr) continue;
              const from = edgeSpot(i++ % 22, 22);
              const b = throwAt(bullets, from, STAGE.x + cw * (c + 0.5), STAGE.y + ch * (r + 0.5), 1.0 + (i % 4) * 0.05);
              // (These splash short, inside their own patch, so the dry spot stays dry.)
              b.short = true;
              thrown.push(b);
            }
          }
          st.call = 'ALL HANDS!';
          st.callAt = t;
          box.hint = 'ALL HANDS!\nFind the one dry spot!';
          sfx('flare');
        }
        if (box.hint?.startsWith('ALL HANDS!') && t >= FINAL_AT + 1.7) delete box.hint;
        if (t >= FLASH_AT && !st.flashed) { st.flashed = true; sfx('lastEngine'); }
        if (t >= END - 0.05 && soul.mover === mover) soul.mover = null;
        lastMade = lastMade || t >= FINAL_AT;
      },
    };
  },
};
