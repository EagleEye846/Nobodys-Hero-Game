import { defineBulletArt } from '../projectiles.js';
import { sfx } from '../../audio/music.js';

// (draft, 7 Dec 2026) The STRAW DUMMY's "attacks": the Petalford dojo's practice dummies. They aren't
// alive. Nothing here means anything by it: the dojo's practice rig does it to them (a straw post on a
// pivot, a rope through its arm, a basket of pegs and a bucket of sandbags up in the rafters), so the
// patterns are gentle, regular and readable, made for trying your SHIFT timing on: PARRY a peg just as it
// reaches you, REFLECT a sandbag back, BLOCK a run of tufts. Every small thing here can be broken (canBreak);
// only the swinging arm can't.
//
// OWN TIME, like the valley's monsters (valleyKit.js): a turn runs the same length whatever the
// difficulty, and the difficulty only spaces things closer (the dummy course's later bouts).

const STRAW = { y: '#e8c766', Y: '#fff0a8', o: '#b8913a', r: '#9a3a2a' };
const WOOD = { w: '#c89a62', W: '#f0d0a0', d: '#7a5230', k: '#3a2418' };
const SACK = { s: '#b89870', S: '#e0c8a0', d: '#7a6040', r: '#9a3a2a' };

// A tuft of straw, a few stalks bound in the middle with red thread, turning as it flies.
defineBulletArt('sdTuft', {
  frames: [
    ['y...y', '.yYy.', '..r..', '.yYy.', 'y...y'],
    ['..y..', 'y.Y.y', '.yry.', 'y.Y.y', '..y..'],
  ],
  palette: STRAW,
  radius: 2,
  frameSeconds: 0.12,
});
// A practice peg: a short turned dowel, pointing the way it flies.
defineBulletArt('sdPeg', { frames: [['.dd...', 'dwwwwW', '.dd...']], palette: WOOD, radius: 1.6, rotate: true });
// A little sandbag, tied at the neck.
defineBulletArt('sdSandbag', { frames: [['.rr.', 'sSSs', 'sSss', 'dssd', '.dd.']], palette: SACK, radius: 2.4, spin: 0 });

// The real seconds of a frame (createPattern hands attacks dt times their density).
const realDt = (dt, density) => dt / Math.max(0.01, density);
// How much closer things come in a turn pushed harder (the course's later bouts): 1 at density 1.
const press = (density) => Math.max(0.7, Math.min(1.6, density));

// THE ARM: the dummy's wooden crossbar, swung on its rope round a pivot outside the box. A faint ghost of
// it shows where it'll sweep first, then it comes round through `arc` radians. Can't be broken: get out of
// its way. A plank with a straw bundle bound on its end.
class SwingArm {
  constructor({ px, py, length, from, to, warn = 0.7, sweep = 1.1, hold = 0.25 }) {
    Object.assign(this, { px, py, length, from, to, warn, sweep, hold });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.breakable = false;
    this.swung = false;
  }

  get angle() {
    const t = this.age - this.warn;
    if (t <= 0) return this.from;
    const k = Math.min(1, t / this.sweep);
    const e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
    return this.from + (this.to - this.from) * e;
  }

  get active() {
    const t = this.age - this.warn;
    return t > 0 && t < this.sweep + this.hold;
  }

  update(dt) {
    this.age += dt;
    if (!this.swung && this.age >= this.warn) { this.swung = true; sfx('whoosh'); }
  }

  isGone() { return this.age >= this.warn + this.sweep + this.hold + 0.3; }

  edgeDistance(x, y) {
    if (!this.active) return Infinity;
    const a = this.angle;
    const ex = this.px + Math.cos(a) * this.length;
    const ey = this.py + Math.sin(a) * this.length;
    const dx = ex - this.px;
    const dy = ey - this.py;
    const k = Math.max(0, Math.min(1, ((x - this.px) * dx + (y - this.py) * dy) / (dx * dx + dy * dy)));
    return Math.max(0, Math.hypot(x - (this.px + dx * k), y - (this.py + dy * k)) - 2.5);
  }

  drawPlank(ctx, angle, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(this.px, this.py);
    ctx.rotate(angle);
    ctx.fillStyle = WOOD.k;
    ctx.fillRect(0, -3, this.length, 6);
    ctx.fillStyle = WOOD.w;
    ctx.fillRect(0, -2, this.length, 4);
    ctx.fillStyle = WOOD.W;
    ctx.fillRect(0, -2, this.length, 1);
    // Its grain, and the rope wound round it near the pivot.
    ctx.fillStyle = WOOD.d;
    for (let d = 12; d < this.length - 12; d += 9) ctx.fillRect(d, 0, 4, 1);
    ctx.fillStyle = '#d8c8a0';
    for (let d = 3; d < 10; d += 2) ctx.fillRect(d, -3, 1, 6);
    // The straw bundle on its end, bound with red.
    ctx.fillStyle = STRAW.o;
    ctx.fillRect(this.length - 10, -5, 10, 10);
    ctx.fillStyle = STRAW.y;
    ctx.fillRect(this.length - 9, -4, 9, 8);
    ctx.fillStyle = STRAW.Y;
    ctx.fillRect(this.length - 8, -3, 2, 6);
    ctx.fillRect(this.length - 4, -4, 1, 7);
    ctx.fillStyle = STRAW.r;
    ctx.fillRect(this.length - 7, -5, 1, 10);
    ctx.restore();
  }

  draw(ctx) {
    if (this.age < this.warn) {
      // Where it'll come round: a ghost of the plank at each end of its swing, blinking.
      const blink = Math.floor(this.age * 8) % 2 ? 0.18 : 0.32;
      this.drawPlank(ctx, this.from, blink);
      this.drawPlank(ctx, this.to, blink * 0.5);
      return;
    }
    const fade = Math.min(1, (this.warn + this.sweep + this.hold + 0.3 - this.age) / 0.3);
    this.drawPlank(ctx, this.angle, Math.max(0, fade));
  }
}

export const STRAW_DUMMY_ATTACKS = {
  // TUFTS: straw thrown in slow lobs from the dummy's side of the box, at where you are when it's thrown.
  // One at a time, then in twos. Practice: BLOCK them, or PARRY one right as it reaches you.
  sdStrawToss(box, density, { Shot, rand }) {
    let t = 0;
    let next = 0.5;
    let n = 0;
    const gap = 0.75 / press(density);
    return {
      duration: 7.5,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (t >= next && t < 6.6) {
          const pairs = t > 3.6;
          for (let i = 0; i < (pairs ? 2 : 1); i++) {
            const x = box.x + box.w + 2;
            const y = box.y + rand(8, box.h - 8);
            const aimY = soul.y + (pairs ? (i ? 14 : -14) : 0);
            const time = 1.5;
            const vx = (soul.x - x) / time;
            const gravity = 26;
            const vy = (aimY - y) / time - (gravity * time) / 2;
            bullets.push(new Shot({ x, y, vx, vy, gravity, art: 'sdTuft', life: 3.2, warn: 0.12 }));
          }
          n++;
          next += gap * (pairs ? 1.25 : 1);
        }
      },
    };
  },

  // PEGS: practice pegs fired off a rail in a steady beat, tok, tok, tok, rest, each aimed at you. The rail
  // moves to another side every bar. For learning the PARRY: they always come at the same speed.
  sdPegs(box, density, { Shot }) {
    let t = 0;
    const beat = 0.42 / Math.sqrt(press(density));
    const sides = ['right', 'top', 'left', 'bottom'];
    let fired = 0;
    const bars = 3;
    return {
      duration: 0.6 + bars * 4 * beat + 2.4,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        const due = Math.floor((t - 0.6) / beat);
        while (fired <= due && fired < bars * 4) {
          const bar = Math.floor(fired / 4);
          const inBar = fired % 4;
          fired++;
          if (inBar === 3) continue;
          const side = sides[bar % 4];
          const spread = (inBar - 1) * 18;
          const at = {
            right: { x: box.x + box.w + 3, y: box.y + box.h / 2 + spread },
            left: { x: box.x - 3, y: box.y + box.h / 2 + spread },
            top: { x: box.x + box.w / 2 + spread, y: box.y - 3 },
            bottom: { x: box.x + box.w / 2 + spread, y: box.y + box.h + 3 },
          }[side];
          const a = Math.atan2(soul.y - at.y, soul.x - at.x);
          bullets.push(new Shot({ x: at.x, y: at.y, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, art: 'sdPeg', life: 3.5, warn: 0.25, angle: a }));
          sfx('clack');
        }
      },
    };
  },

  // THE ARM: the crossbar comes round on its rope, from one top corner, then the other, then low across;
  // a couple of tufts shaken off it on the way. Not breakable: step out of the sweep (the ghost shows it).
  sdArmSwing(box, density, { Shot, rand }) {
    let t = 0;
    let swung = 0;
    const gap = 1.7 / Math.sqrt(press(density));
    const swings = [
      // Pivot off the top-left, sweeping down through the left of the box.
      () => ({ px: box.x - 14, py: box.y - 14, from: -0.1, to: 1.65, length: box.w * 0.72 }),
      // Off the top-right, through the right.
      () => ({ px: box.x + box.w + 14, py: box.y - 14, from: Math.PI + 0.1, to: Math.PI - 1.65, length: box.w * 0.72 }),
      // Low across from the left: duck over it (keep high).
      () => ({ px: box.x - 18, py: box.y + box.h + 10, from: -0.05, to: -0.75, length: box.w + 20 }),
      // And down from the right once more.
      () => ({ px: box.x + box.w + 14, py: box.y - 14, from: Math.PI + 0.1, to: Math.PI - 1.65, length: box.w * 0.72 }),
    ];
    return {
      duration: 0.4 + swings.length * gap + 1.4,
      update: (dt, bullets) => {
        t += realDt(dt, density);
        while (swung < swings.length && t >= 0.4 + swung * gap) {
          bullets.push(new SwingArm(swings[swung]()));
          // A tuft or two shaken off, drifting down.
          for (let i = 0; i < 2; i++) bullets.push(new Shot({ x: box.x + rand(10, box.w - 10), y: box.y - 2, vx: rand(-8, 8), vy: 34, art: 'sdTuft', life: 3, warn: 0.8 + i * 0.4 }));
          swung++;
        }
      },
    };
  },

  // SANDBAGS: dropped from the rafters in threes, each with its shadow on the floor first; the middle one
  // a moment late. Small enough to REFLECT back at the dummy.
  sdSandbags(box, density, { Shot, rand }) {
    let t = 0;
    let rows = 0;
    const gap = 1.1 / press(density);
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (t >= 0.5 + rows * gap && t < 6.2) {
          const mid = Math.max(box.x + 14, Math.min(box.x + box.w - 14, soul.x + rand(-10, 10)));
          for (const [dx, late] of [[-22, 0], [0, 0.35], [22, 0]]) {
            const x = mid + dx;
            if (x < box.x + 4 || x > box.x + box.w - 4) continue;
            bullets.push(new Shot({ x, y: box.y + 2, vx: 0, vy: 92, art: 'sdSandbag', warn: 0.55 + late, life: 3 }));
          }
          rows++;
        }
      },
    };
  },
};
