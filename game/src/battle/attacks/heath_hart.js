import { defineBulletArt, Shot } from '../projectiles.js';
import { makeSprite } from '../../engine/sprite.js';
import { music, sfx } from '../../audio/music.js';
import {
  HEATH_HART_PALETTE as PAL, HART_CHARGE_FRAMES, HART_CHARGE_FIRE_FRAMES, HART_BIG_CHARGE_FRAMES, HART_HIND_FRAMES, mirrorRows,
} from '../../data/art/heath_hart.js';

// THE HEATH HART's attacks (draft, 22 November 2026). The old stag of the heath
// above Hearth, his antlers burnt black with embers in the tips. Everything he
// has is the heath and the herd and the fire:
//   hartCharge  he charges down a row of the box (his hoofprints flash along it
//               first); later two rows from both sides, and one that swerves.
//   hartTines   burnt tines snap off his antlers and stake into the floor on
//               marked spots, a fence with gaps; each ember then bursts in an X.
//   hartStamp   a hoofprint trail walks at you, stamp by stamp: each print
//               lands with a shock and throws ash out. Later two trails.
//   hartRake    his rack sweeps across the box like a rake: tines of different
//               lengths hanging in from the top (or up from the floor); you
//               slip past under the short ones.
//   hartHeath   (KINDLED) heather grows over the floor in clumps; embers off
//               his burning antlers land on it (marked) and the fire spreads
//               plant to plant. Bare ash never burns.
//   hartCrown   (KINDLED) he flings burning tines that curve across the box
//               and come back like boomerangs, shedding embers.
//   hartLastStand  his finale, THE HEATH BURNS (see the notes on it below).
// He stands to the right of the box.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`.
// `update` is given dt times `density`, so everything here keeps its own
// real clock (`real += dt / density`) and uses `density` only for how much
// there is. The battle multiplies a new bullet's vx/vy by its speed setting;
// the custom pieces below move by their own clocks, so set speeds here are
// the speeds you see.

const HOT = { e: '#ff8c1a', E: '#ffd25e', y: '#fff4c8', r: '#a8401a', a: '#18120f', A: '#3e322b', B: '#5a4a3e', g: '#8b8782', G: '#b9b4ac', w: '#dcd7ce', s: '#6e6a66', h: '#7a3e82', H: '#b06aae', v: '#3e5a2a', k: '#0e0a0a' };

// A burnt tine snapped off his antler, the ember in its tip (it falls point down).
defineBulletArt('hartTine', {
  frames: [['.A.', 'aBa', '.a.', '.a.', '.a.', '.r.', '.e.'], ['.A.', 'aBa', '.a.', '.a.', '.a.', '.r.', '.E.']],
  palette: HOT,
  hitbox: { w: 3, h: 7 },
  frameSeconds: 0.15,
});
// A spark off an ember.
defineBulletArt('hartSpark', {
  frames: [['.E.', 'EyE', '.e.'], ['.e.', 'eEe', '.r.']],
  palette: HOT,
  radius: 1.6,
  frameSeconds: 0.07,
});
// A flake of ash, thrown up by a stamp (it stings).
defineBulletArt('hartAsh', {
  frames: [['.g.', 'gGg', '.s.'], ['g..', '.Gg', '..g']],
  palette: HOT,
  radius: 1.7,
  frameSeconds: 0.2,
});
// A cloven hoofprint, where he'll come or stamp (harmless).
defineBulletArt('hartPrint', {
  frames: [['r.r', 'r.r', 'e.e', '.r.'], ['e.e', 'e.e', 'E.E', '.e.']],
  palette: HOT,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});
// A burning tine, thrown (it spins).
defineBulletArt('hartFlung', {
  frames: [['..E..', '.eEe.', '.aea.', '.aAa.', 'aa.aa', 'a...a'], ['..y..', '.EyE.', '.aea.', '.aAa.', 'aa.aa', 'a...a']],
  palette: HOT,
  radius: 3,
  spin: 9,
  frameSeconds: 0.08,
});
// Where an ember will land (harmless).
defineBulletArt('hartMark', {
  frames: [['r...r', '..e..', 'r...r'], ['.r.r.', 'r.e.r', '.r.r.']],
  palette: HOT,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});

// Pictures of him running, built from his own art (facing left; mirrored for right).
const sprites = (list) => list.map((rows) => makeSprite(rows, PAL));
const RUN = { left: sprites(HART_CHARGE_FRAMES), right: sprites(HART_CHARGE_FRAMES.map(mirrorRows)) };
const RUN_FIRE = { left: sprites(HART_CHARGE_FIRE_FRAMES), right: sprites(HART_CHARGE_FIRE_FRAMES.map(mirrorRows)) };
const RUN_BIG = { left: sprites(HART_BIG_CHARGE_FRAMES), right: sprites(HART_BIG_CHARGE_FRAMES.map(mirrorRows)) };
const HIND = { left: sprites(HART_HIND_FRAMES), right: sprites(HART_HIND_FRAMES.map(mirrorRows)) };

const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.8);

// Something drawn only (a painted cue): never hurts.
class Deco {
  constructor({ life, paint, under = false }) {
    Object.assign(this, { life, paint, under });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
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

// HIM, CHARGING down a row. For `warn` seconds his hoofprints flash along the
// row from the side he comes in; then he runs it at `speed` (a picture of him
// galloping, head down). `swerve` ({ at, to }): at that x he cuts across to
// row `to` (the prints show the bend). `look`: RUN, RUN_FIRE, RUN_BIG, HIND.
class Charger {
  constructor({ box, y, dir, warn = 0.8, speed = 150, look = RUN, hw = 11, hh = 5, swerve = null, prints = true, dmg = null }) {
    Object.assign(this, { box, y0: y, dir, warn, speed, look, hw, hh, swerve, prints, dmg });
    const f = look.left[0];
    this.w = f.width;
    this.h = f.height;
    this.x0 = dir < 0 ? box.x + box.w + this.w / 2 + 4 : box.x - this.w / 2 - 4;
    this.age = 0;
    this.grazed = false;
    this.vx = 0;
    this.vy = 0;
  }

  // Where he is `t` seconds after the warning ends.
  at(t) {
    const x = this.x0 + this.dir * this.speed * Math.max(0, t);
    let y = this.y0;
    if (this.swerve) {
      const past = this.dir < 0 ? this.swerve.at - x : x - this.swerve.at;
      if (past > 0) y = this.y0 + (this.swerve.to - this.y0) * ease(past / 26);
    }
    return { x, y };
  }

  get active() { return this.age >= this.warn; }

  update(dt) { this.age += dt; }

  isGone() {
    if (this.age < this.warn) return false;
    const { x } = this.at(this.age - this.warn);
    return this.dir < 0 ? x < this.box.x - this.w - 30 : x > this.box.x + this.box.w + this.w + 30;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const p = this.at(this.age - this.warn);
    // (His picture's body sits low in its frame: the hit is on his body and rack.)
    const dx = Math.max(Math.abs(px - p.x) - this.hw, 0);
    const dy = Math.max(Math.abs(py - p.y) - this.hh, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    if (this.age < this.warn && this.prints) {
      // His prints, flashing along the row, nearest first, and the bend if he'll swerve.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#ff8c1a';
      const steps = Math.ceil(b.w / 9);
      for (let i = 0; i < steps; i++) {
        const k = i / steps;
        if (k > (this.age / this.warn) * 1.4) break;
        const x = this.dir < 0 ? b.x + b.w - 4 - i * 9 : b.x + 4 + i * 9;
        const y = this.at(Math.abs(x - this.x0) / this.speed).y + (i % 2 ? 2 : -2);
        ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 1, 2);
        ctx.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 2);
      }
      ctx.restore();
      return;
    }
    const p = this.at(this.age - this.warn);
    const frames = this.dir < 0 ? this.look.left : this.look.right;
    const frame = frames[Math.floor(this.age * 12) % frames.length];
    ctx.drawImage(frame, Math.round(p.x - frame.width / 2), Math.round(p.y - frame.height * 0.62));
    ctx.restore();
  }
}

// A burnt tine dropped onto a marked spot: it falls, stakes into the floor and
// stands there, glowing, for `stand` seconds; then its ember bursts in an X.
class Tine {
  constructor({ x, y, box, warn, stand, burst }) {
    Object.assign(this, { x, y, box, warn, stand, burst });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.fall = 0.22;
    this.art = new Shot({ x: 0, y: 0, art: 'hartTine' }).art;
    this.popped = false;
  }

  get landed() { return this.age >= this.warn + this.fall; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.fall + this.stand + 0.15; }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < this.fall - 0.05 || t > this.fall + this.stand) return Infinity;
    const y = t < this.fall ? this.box.y + (this.y - this.box.y) * (t / this.fall) : this.y;
    const dx = Math.max(Math.abs(px - this.x) - 1.5, 0);
    const dy = Math.max(Math.abs(py - (y - 3)) - 3.5, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const t = this.age - this.warn;
    ctx.save();
    if (t < 0) {
      // Its mark on the floor.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#a8401a';
      ctx.fillRect(Math.round(this.x) - 2, Math.round(this.y), 5, 1);
      ctx.fillStyle = '#ff8c1a';
      ctx.fillRect(Math.round(this.x), Math.round(this.y) - 1, 1, 1);
      ctx.restore();
      return;
    }
    const y = t < this.fall ? this.box.y - 4 + (this.y + 4 - this.box.y) * (t / this.fall) : this.y;
    const frame = this.art.frames[Math.floor(this.age / 0.15) % 2];
    // Staked: upside down in the floor (the ember end up), a little ash round its foot.
    ctx.translate(Math.round(this.x), Math.round(y - 3));
    if (t >= this.fall) {
      ctx.rotate(Math.PI);
      const left = this.fall + this.stand - t;
      if (left < 0.4) ctx.globalAlpha = Math.floor(left * 14) % 2 ? 0.5 : 1;
    }
    ctx.drawImage(frame, -Math.floor(frame.width / 2), -Math.floor(frame.height / 2));
    ctx.restore();
    if (t >= this.fall) {
      ctx.fillStyle = '#8b8782';
      ctx.fillRect(Math.round(this.x) - 2, Math.round(this.y) + 1, 5, 1);
    }
  }
}

// A stamp: a hoofprint lands (marked first), with a shock round it for a
// moment, and throws ash out.
class Stamp {
  constructor({ x, y, warn, r = 8 }) {
    Object.assign(this, { x, y, warn, r });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + 1.2; }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0 || t > 0.16) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    const t = this.age - this.warn;
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    ctx.save();
    if (t < 0) {
      // The print to come, faint and flashing, and its ring.
      ctx.globalAlpha = blink(this.age) * 0.8;
      ctx.strokeStyle = '#a8401a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, this.r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.globalAlpha = Math.max(0, 1 - t / 1.2);
    }
    // The print itself: two halves of a cloven hoof, dewclaws behind.
    ctx.fillStyle = t < 0 ? '#ff8c1a' : '#18120f';
    ctx.fillRect(x - 3, y - 3, 2, 5);
    ctx.fillRect(x + 1, y - 3, 2, 5);
    ctx.fillRect(x - 2, y + 3, 1, 1);
    ctx.fillRect(x + 1, y + 3, 1, 1);
    if (t >= 0 && t < 0.25) {
      ctx.strokeStyle = '#dcd7ce';
      ctx.globalAlpha = 1 - t / 0.25;
      ctx.beginPath();
      ctx.arc(x, y, this.r * (0.6 + t * 3), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// HIS RACK, raked across the box: a beam outside the box (above it, or below
// for `fromFloor`) and tines of different lengths reaching in. It sweeps
// across at `speed`; the safe places are past the ends of the short tines.
// The rack's shape shows dotted at the side it comes in from while it warns.
class Rack {
  constructor({ box, dir, tines, fromFloor = false, warn = 0.8, speed = 70, fire = false }) {
    Object.assign(this, { box, dir, tines, fromFloor, warn, speed, fire });
    this.span = Math.max(...tines.map((t) => t.dx)) + 6;
    this.x0 = dir < 0 ? box.x + box.w + 4 : box.x - this.span - 4;
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  left(t) { return this.x0 + this.dir * this.speed * Math.max(0, t); }

  get active() { return this.age >= this.warn; }

  update(dt) { this.age += dt; }

  isGone() {
    if (this.age < this.warn) return false;
    const x = this.left(this.age - this.warn);
    return this.dir < 0 ? x + this.span < this.box.x - 4 : x > this.box.x + this.box.w + 4;
  }

  // Each tine as a segment: [x, y0, y1].
  segs(x0) {
    const b = this.box;
    return this.tines.map(({ dx, len }) => (this.fromFloor ? [x0 + dx, b.y + b.h - len, b.y + b.h + 4] : [x0 + dx, b.y - 4, b.y + len]));
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let best = Infinity;
    for (const [x, y0, y1] of this.segs(this.left(this.age - this.warn))) {
      const dx = Math.abs(px - x);
      const dy = Math.max(y0 - py, 0, py - y1);
      best = Math.min(best, Math.hypot(dx, dy) - 1.5);
    }
    return best;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
    ctx.clip();
    const warning = this.age < this.warn;
    // While it warns, its shape sits dotted just inside the side it comes from.
    const x0 = warning ? (this.dir < 0 ? b.x + b.w - this.span - 2 : b.x + 2) : this.left(this.age - this.warn);
    if (warning) ctx.globalAlpha = blink(this.age);
    for (const [x, y0, y1] of this.segs(x0)) {
      const rx = Math.round(x);
      if (warning) {
        ctx.fillStyle = '#ff8c1a';
        for (let y = y0; y < y1; y += 3) ctx.fillRect(rx, Math.round(y), 1, 1);
        continue;
      }
      ctx.fillStyle = '#0e0a0a';
      ctx.fillRect(rx - 2, Math.round(y0), 4, Math.round(y1 - y0));
      ctx.fillStyle = '#3e322b';
      ctx.fillRect(rx - 1, Math.round(y0), 2, Math.round(y1 - y0));
      ctx.fillStyle = '#5a4a3e';
      ctx.fillRect(rx - 1, Math.round(y0), 1, Math.round(y1 - y0));
      // The ember at its point (or a flame, kindled).
      const tipY = this.fromFloor ? Math.round(y0) : Math.round(y1);
      const up = this.fromFloor ? -1 : 1;
      ctx.fillStyle = '#ff8c1a';
      ctx.fillRect(rx - 1, tipY - (up > 0 ? 1 : 0), 2, 2);
      ctx.fillStyle = '#ffd25e';
      ctx.fillRect(rx, tipY, 1, 1);
      if (this.fire) {
        const f = (Math.floor(this.age * 14) + rx) % 3;
        ctx.fillStyle = '#ffd25e';
        ctx.fillRect(rx - 1 + (f === 1 ? 1 : 0), tipY + up * 2, 2, 2);
        ctx.fillStyle = '#fff4c8';
        ctx.fillRect(rx, tipY + up * (3 + f), 1, 1);
      }
    }
    if (!warning) {
      // The beam the tines hang off, just over the edge.
      const by = this.fromFloor ? b.y + b.h + 1 : b.y - 3;
      ctx.fillStyle = '#0e0a0a';
      ctx.fillRect(Math.round(x0) - 3, by - 1, this.span + 6, 4);
      ctx.fillStyle = '#3e322b';
      ctx.fillRect(Math.round(x0) - 2, by, this.span + 4, 2);
    }
    ctx.restore();
  }
}

// THE HEATH: heather on a grid of cells over an area of the box. A cell is
// bare ash (0), heather (1), burning (2) or burnt (3). Fire spreads from a
// burning cell to the heather next to it (not corner to corner) after
// `spread` seconds, burns for `burn`, then it's ash. Burning cells hurt you
// within `heat` pixels of their edge. With `trample`, your shadow tramples
// the heather it passes over (its finale's rule: cut a firebreak). With
// `regrow`, burnt cells come back as heather after that long, if no fire is
// next to them (the old green coming back).
class Heath {
  constructor({ area, cell = 8, spread = 0.32, burn = 0.9, heat = 2, trample = 0, regrow = 0, retread = 0 }) {
    Object.assign(this, { area, cell, spread, burn, heat, trample, regrow, retread });
    this.cols = Math.ceil(area.w / cell);
    this.rows = Math.ceil(area.h / cell);
    this.state = new Uint8Array(this.cols * this.rows);
    this.t = new Float32Array(this.cols * this.rows);
    // (Not `grow`: the battle scales a new bullet's `grow` by its speed.)
    this.sprout = new Float32Array(this.cols * this.rows);
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.life = Infinity;
    this.under = true;
  }

  idx(c, r) { return r * this.cols + c; }

  cellAt(x, y) {
    const c = Math.floor((x - this.area.x) / this.cell);
    const r = Math.floor((y - this.area.y) / this.cell);
    return c >= 0 && r >= 0 && c < this.cols && r < this.rows ? [c, r] : null;
  }

  // Heather in a clump round (x, y), radius `rad`, on bare or burnt cells.
  plant(x, y, rad, chance = 1, rand = Math.random) {
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const cx = this.area.x + (c + 0.5) * this.cell;
      const cy = this.area.y + (r + 0.5) * this.cell;
      const i = this.idx(c, r);
      if (Math.hypot(cx - x, cy - y) <= rad && (this.state[i] === 0 || this.state[i] === 3) && rand() < chance) {
        this.state[i] = 1;
        this.sprout[i] = 0;
      }
    }
  }

  fill() {
    this.state.fill(1);
    this.sprout.fill(0);
  }

  ignite(c, r) {
    const i = this.idx(c, r);
    if (this.state[i] !== 1) return false;
    this.state[i] = 2;
    this.t[i] = 0;
    return true;
  }

  igniteAt(x, y) {
    const at = this.cellAt(x, y);
    return at ? this.ignite(...at) : false;
  }

  // The whole edge on one side catches: 'right', 'left', 'top', 'bottom'.
  igniteEdge(side) {
    if (side === 'right' || side === 'left') {
      const c = side === 'right' ? this.cols - 1 : 0;
      for (let r = 0; r < this.rows; r++) this.ignite(c, r);
    } else {
      const r = side === 'bottom' ? this.rows - 1 : 0;
      for (let c = 0; c < this.cols; c++) this.ignite(c, r);
    }
  }

  get burning() { return this.state.some((s) => s === 2); }

  update(dt) {
    this.age += dt;
    const catching = [];
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const i = this.idx(c, r);
      const s = this.state[i];
      if (s === 1) { this.sprout[i] = Math.min(1, this.sprout[i] + dt * 2.5); continue; }
      // (27 Nov 2026) With `retread`, trampled heather springs back after that long (the finale's
      // firebreak has to be kept cut; the ground right under your shadow stays trampled).
      if (s === 0) {
        if (this.retread) { this.t[i] += dt; if (this.t[i] >= this.retread) { this.state[i] = 1; this.sprout[i] = 0; } }
        continue;
      }
      const before = this.t[i];
      this.t[i] += dt;
      if (s === 2) {
        if (before < this.spread && this.t[i] >= this.spread) {
          for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nc = c + dc;
            const nr = r + dr;
            if (nc >= 0 && nr >= 0 && nc < this.cols && nr < this.rows && this.state[this.idx(nc, nr)] === 1) catching.push([nc, nr]);
          }
        }
        if (this.t[i] >= this.burn) { this.state[i] = 3; this.t[i] = 0; }
      } else if (s === 3 && this.regrow && this.t[i] >= this.regrow) {
        this.state[i] = 1;
        this.sprout[i] = 0;
      }
    }
    for (const [c, r] of catching) this.ignite(c, r);
  }

  // Your shadow tramples the heather under and round it (bare ash never burns).
  tread(soul) {
    if (!this.trample) return;
    const rad = this.trample;
    const c0 = Math.floor((soul.x - rad - this.area.x) / this.cell);
    const r0 = Math.floor((soul.y - rad - this.area.y) / this.cell);
    const c1 = Math.floor((soul.x + rad - this.area.x) / this.cell);
    const r1 = Math.floor((soul.y + rad - this.area.y) / this.cell);
    for (let r = Math.max(0, r0); r <= Math.min(this.rows - 1, r1); r++) {
      for (let c = Math.max(0, c0); c <= Math.min(this.cols - 1, c1); c++) {
        const cx = this.area.x + (c + 0.5) * this.cell;
        const cy = this.area.y + (r + 0.5) * this.cell;
        const i = this.idx(c, r);
        if (this.state[i] === 1 && Math.hypot(cx - soul.x, cy - soul.y) <= rad) { this.state[i] = 0; this.t[i] = 0; }
      }
    }
  }

  isGone() { return this.age >= this.life; }

  edgeDistance(px, py) {
    const at = this.cellAt(px, py);
    if (!at) return Infinity;
    let best = Infinity;
    for (let r = Math.max(0, at[1] - 2); r <= Math.min(this.rows - 1, at[1] + 2); r++) {
      for (let c = Math.max(0, at[0] - 2); c <= Math.min(this.cols - 1, at[0] + 2); c++) {
        const i = this.idx(c, r);
        // (It hurts from a moment after it catches, so a spark landing is seen first.)
        if (this.state[i] !== 2 || this.t[i] < 0.12) continue;
        const x0 = this.area.x + c * this.cell;
        const y0 = this.area.y + r * this.cell;
        const dx = Math.max(x0 - px, 0, px - (x0 + this.cell));
        const dy = Math.max(y0 - py, 0, py - (y0 + this.cell));
        best = Math.min(best, Math.hypot(dx, dy) - this.heat);
      }
    }
    return best;
  }

  draw(ctx) {
    const { cell } = this;
    ctx.save();
    if (this.age > this.life - 0.4) ctx.globalAlpha = Math.max(0, (this.life - this.age) / 0.4);
    const base = ctx.globalAlpha;
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const i = this.idx(c, r);
      const s = this.state[i];
      if (!s) continue;
      const x = Math.round(this.area.x + c * cell);
      const y = Math.round(this.area.y + r * cell);
      const seed = (c * 7 + r * 13) % 5;
      if (s === 1) {
        // A clump of heather: dark green stems, purple bells, more as it grows.
        // (A touch see-through over a big field, so what's behind still reads.)
        ctx.globalAlpha = base * (this.cols > 20 ? 0.82 : 1);
        const g = this.sprout[i];
        const h = Math.round(2 + g * (cell - 4));
        ctx.fillStyle = '#2e4422';
        ctx.fillRect(x + 1, y + cell - h, cell - 2, h);
        ctx.fillStyle = '#3e5a2a';
        for (let k = 0; k < 3; k++) ctx.fillRect(x + 1 + ((k * 3 + seed) % (cell - 2)), y + cell - h - 1, 1, h);
        ctx.fillStyle = g > 0.6 ? '#b06aae' : '#7a3e82';
        for (let k = 0; k < 3; k++) ctx.fillRect(x + 1 + ((k * 3 + seed + 1) % (cell - 2)), y + cell - h + ((k + seed) % 3), 1, 1);
        if (g > 0.6) {
          ctx.fillStyle = '#7a3e82';
          ctx.fillRect(x + 2 + seed % 3, y + cell - h + 1, 1, 1);
        }
      } else if (s === 2) {
        ctx.globalAlpha = base;
        // Burning: flames licking up off it.
        const k = this.t[i];
        const lick = Math.floor(this.age * 16 + c * 3 + r) % 3;
        ctx.fillStyle = '#a8401a';
        ctx.fillRect(x, y + 1, cell, cell - 1);
        ctx.fillStyle = '#ff8c1a';
        ctx.fillRect(x + 1, y + 2 - lick, cell - 2, cell - 3 + lick);
        ctx.fillStyle = '#ffd25e';
        ctx.fillRect(x + 2 + lick, y + 3, Math.max(1, cell - 5), cell - 5);
        if (k < 0.2) { ctx.fillStyle = '#fff4c8'; ctx.fillRect(x + cell / 2 - 1, y + cell / 2 - 1, 2, 2); }
      } else if (s === 3) {
        ctx.globalAlpha = base;
        // Burnt: grey ash, a red glow going out.
        ctx.fillStyle = '#45403c';
        ctx.fillRect(x + 1, y + cell - 2, cell - 2, 2);
        if (this.t[i] < 0.8) { ctx.fillStyle = '#a8401a'; ctx.fillRect(x + 2 + seed % 3, y + cell - 2, 2, 1); }
      }
    }
    ctx.restore();
  }
}

// A burning tine flung out in a curve and back (a boomerang), along an arc
// round (cx, cy); its way shows dotted first. It sheds embers as it goes.
class Flung {
  constructor({ cx, cy, rx, ry, a0, sweep, warn, time }) {
    Object.assign(this, { cx, cy, rx, ry, a0, sweep, warn, time });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.art = new Shot({ x: 0, y: 0, art: 'hartFlung' }).art;
    this.shed = 0.2;
  }

  pos(k) {
    const a = this.a0 + this.sweep * k;
    return { x: this.cx + Math.cos(a) * this.rx, y: this.cy + Math.sin(a) * this.ry };
  }

  get k() { return Math.min(1, Math.max(0, (this.age - this.warn) / this.time)); }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.time + 0.1; }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.time) return Infinity;
    const p = this.pos(this.k);
    return Math.hypot(px - p.x, py - p.y) - 3;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age) * 0.8;
      ctx.fillStyle = '#ff8c1a';
      for (let i = 0; i <= 40; i++) {
        const p = this.pos(i / 40);
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      }
      ctx.restore();
      return;
    }
    const p = this.pos(this.k);
    const frame = this.art.frames[Math.floor(this.age / 0.08) % 2];
    ctx.translate(p.x, p.y);
    ctx.rotate(this.age * 11);
    ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
    ctx.restore();
  }
}

// Picks the tine lengths of a rack: mostly long, with `gaps` short ones (the
// safe slots), never two short ones side by side at the ends.
function rackShape(box, rand, { n = 7, gaps = 2, spacing = 11 } = {}) {
  const tines = [];
  const short = new Set();
  while (short.size < gaps) short.add(1 + Math.floor(rand(0, n - 2)));
  for (let i = 0; i < n; i++) {
    const len = short.has(i) ? rand(box.h * 0.22, box.h * 0.32) : rand(box.h * 0.72, box.h * 0.86);
    tines.push({ dx: i * spacing, len });
  }
  return tines;
}

// --- His finale: THE HEATH BURNS ---
// Once, under 30% of his HP (the kindled phase's `finale`). He can't be
// brought below 22% until it has played. It hits harder than the phase.
const FINALE_DMG = 170; // 25 Nov 2026 (Patrick: finale way too easy): was 156.

export const HEATH_HART_ATTACKS = {
  // THE CHARGE: he runs a row of the box. His prints flash along it first, from
  // the side he comes in; get out of the row. Then two rows at once from both
  // sides, and one that swerves into the next row (the prints bend).
  hartCharge(box, density, { rand, clamp }) {
    let real = 0;
    let n = 0;
    const plan = [0.2, 1.6, 2.9, 4.2, 5.5, 6.7, 7.8];
    const kindled = density > 2.02;
    return {
      duration: 9.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n >= plan.length || real < plan[n]) return;
        const k = n++;
        const dir = k % 2 ? 1 : -1;
        const row = (yy) => clamp(yy, box.y + 7, box.y + box.h - 7);
        const look = kindled ? RUN_FIRE : RUN;
        const speed = 140 + k * 6;
        if (k === 3 || k === 6) {
          // A swerve: he starts a row off you and cuts across into yours.
          const off = soul.y < box.y + box.h / 2 ? 22 : -22;
          bullets.push(new Charger({ box, y: row(soul.y + off), dir, speed, look, swerve: { at: box.x + box.w / 2, to: row(soul.y) }, warn: 0.95 }));
        } else if (k >= 4) {
          // Two at once, from both sides, a row apart either way of you.
          bullets.push(new Charger({ box, y: row(soul.y), dir, speed, look }));
          bullets.push(new Charger({ box, y: row(soul.y + (soul.y < box.y + box.h / 2 ? 26 : -26)), dir: -dir, speed: speed - 20, look, warn: 1.0 }));
        } else {
          bullets.push(new Charger({ box, y: row(soul.y + rand(-3, 3)), dir, speed, look }));
        }
        sfx('thud');
      },
    };
  },

  // SHED TINES: burnt tines snap off his antlers and stake into the floor on
  // marked spots: a crooked fence across the box with a gap or two. They
  // stand a while (they hurt to touch), so the box fills up; then each ember
  // bursts into four sparks, corner-ways (an X).
  hartTines(box, density, { rand, clamp }) {
    let real = 0;
    let n = 0;
    const pending = [];
    return {
      duration: 9.0,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < 6 && real >= 0.2 + n * 1.3) {
          // A fence: across the box (or down it, every other one) near you, with a gap.
          const across = n % 2 === 0;
          const count = 5 + (density > 2.02 ? 1 : 0);
          const gap = Math.floor(rand(0, count));
          const line = across ? clamp(soul.y + rand(-10, 10), box.y + 10, box.y + box.h - 6) : clamp(soul.x + rand(-10, 10), box.x + 8, box.x + box.w - 8);
          for (let i = 0; i < count; i++) {
            if (i === gap) continue;
            const s = (i + 0.5) / count;
            const x = across ? box.x + box.w * s : line + rand(-3, 3);
            const y = across ? line + rand(-3, 3) : box.y + 8 + (box.h - 10) * s;
            const tine = new Tine({ x, y, box, warn: 0.75 + i * 0.05, stand: 2.6, burst: true });
            bullets.push(tine);
            pending.push(tine);
          }
          n++;
        }
        for (const t of pending) {
          if (t.popped || t.age < t.warn + t.fall + t.stand) continue;
          t.popped = true;
          for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            bullets.push(new Shot({ x: t.x, y: t.y - 4, vx: dx * 26, vy: dy * 26, art: 'hartSpark', life: 1.4 }));
          }
        }
      },
    };
  },

  // THE STAMP: a trail of hoofprints walks at you, stamp by stamp (each one
  // marked a moment before it lands, with a ring); a stamp hurts where it
  // lands and throws ash out round it. Later two trails at once.
  hartStamp(box, density, { rand, clamp }) {
    let real = 0;
    const walkers = [];
    const flakes = (bullets, x, y) => {
      const a0 = rand(0, Math.PI * 2);
      for (let i = 0; i < 5; i++) {
        const a = a0 + (i / 5) * Math.PI * 2;
        bullets.push(new Shot({ x, y, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, accel: -6, art: 'hartAsh', life: 1.3 }));
      }
    };
    return {
      duration: 9.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        // A walker sets off from a corner of the box; a second at 4.2 s.
        if (walkers.length === 0 && real >= 0.2) walkers.push({ x: box.x + box.w - 6, y: box.y + 6, next: 0, n: 0, side: 1 });
        if (walkers.length === 1 && real >= 4.2) walkers.push({ x: box.x + 6, y: box.y + box.h - 6, next: real, n: 0, side: -1 });
        for (const w of walkers) {
          if (real < w.next || real > 8.6) continue;
          // A stride toward where you are, left and right foot by turns.
          const dx = soul.x - w.x;
          const dy = soul.y - w.y;
          const d = Math.hypot(dx, dy) || 1;
          const stride = Math.min(15, d);
          w.x = clamp(w.x + (dx / d) * stride + (-dy / d) * 3 * w.side, box.x + 5, box.x + box.w - 5);
          w.y = clamp(w.y + (dy / d) * stride + (dx / d) * 3 * w.side, box.y + 5, box.y + box.h - 5);
          w.side = -w.side;
          const st = new Stamp({ x: w.x, y: w.y, warn: 0.5 });
          bullets.push(st);
          w.pending = w.pending ?? [];
          w.pending.push(st);
          w.next = real + 0.52;
        }
        for (const w of walkers) {
          for (const st of w.pending ?? []) {
            if (!st.thrown && st.age >= st.warn) { st.thrown = true; flakes(bullets, st.x, st.y); }
          }
        }
      },
    };
  },

  // THE RAKE: his rack sweeps across the box: a beam just outside it and tines
  // reaching in, long and short. Slip past under the short ones. It warns
  // with its shape dotted at the side it comes from; then from the floor
  // (the rack upside down), then both by turns, faster.
  hartRake(box, density, { rand }) {
    let real = 0;
    let n = 0;
    const kindled = density > 2.02;
    const times = [0.2, 2.2, 4.1, 5.9, 7.5];
    return {
      duration: 10.0,
      update: (dt, bullets) => {
        real += dt / density;
        if (n >= times.length || real < times[n]) return;
        const k = n++;
        const tines = rackShape(box, rand, { n: 7, gaps: k < 2 ? 2 : 1, spacing: 11.5 });
        bullets.push(new Rack({ box, dir: k % 2 ? 1 : -1, tines, fromFloor: k === 1 || k === 3 || k === 4, speed: 58 + k * 6, warn: 0.9, fire: kindled }));
        sfx('whoosh');
      },
    };
  },

  // THE HEATH FIRE (kindled): heather grows up over the floor of the box in
  // clumps, harmless; then embers come off his burning antlers onto it (each
  // lands on a marked spot) and the fire runs plant to plant. Bare ash never
  // burns: stand on it, away from the fire. Mid-way the heather grows back
  // and more embers come.
  hartHeath(box, density, { rand }) {
    let real = 0;
    let heath = null;
    const embers = [];
    let next = 1.4;
    let grown = 0;
    return {
      duration: 11.5,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (!heath) {
          heath = new Heath({ area: { x: box.x, y: box.y, w: box.w, h: box.h }, cell: 8, spread: 0.3, burn: 1.0, heat: 1.5 });
          heath.life = 11.4;
          bullets.push(heath);
        }
        // Clumps of heather, twice: at the start and again at 6 s (some round you).
        if ((grown === 0 && real >= 0.05) || (grown === 1 && real >= 6.0)) {
          grown++;
          for (let i = 0; i < 6; i++) heath.plant(rand(box.x, box.x + box.w), rand(box.y, box.y + box.h), rand(10, 18), 0.85, Math.random);
          heath.plant(soul.x + rand(-14, 14), soul.y + rand(-14, 14), 12, 0.9, Math.random);
        }
        if (real >= next && real < 10.2) {
          // An ember onto heather, near you; it lands after its mark has shown.
          next = real + (real < 6 ? 1.05 : 0.8);
          let x = 0;
          let y = 0;
          for (let tries = 0; tries < 12; tries++) {
            x = soul.x + rand(-26, 26);
            y = soul.y + rand(-26, 26);
            const at = heath.cellAt(x, y);
            if (at && heath.state[heath.idx(...at)] === 1) break;
          }
          x = Math.min(Math.max(x, box.x + 3), box.x + box.w - 3);
          y = Math.min(Math.max(y, box.y + 3), box.y + box.h - 3);
          bullets.push(new Shot({ x, y, harmless: true, art: 'hartMark', life: 0.7 }));
          embers.push({ x, y, at: real + 0.7 });
        }
        for (const e of embers) {
          if (e.done || real < e.at) continue;
          e.done = true;
          heath.igniteAt(e.x, e.y);
          bullets.push(new Shot({ x: e.x, y: e.y, vx: 0, vy: -18, art: 'hartSpark', life: 0.4, harmless: true }));
        }
      },
    };
  },

  // THE BURNING CROWN (kindled): he tosses his head and burning tines fly off,
  // out across the box in a curve and back again like boomerangs (each way
  // dotted first), shedding embers that drift down. One, then two, then three.
  hartCrown(box, density, { rand }) {
    let real = 0;
    let n = 0;
    const live = [];
    const throws = [0.2, 2.3, 4.6, 6.9];
    return {
      duration: 9.8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < throws.length && real >= throws[n]) {
          const k = n++;
          const count = Math.min(3, 1 + k);
          for (let i = 0; i < count; i++) {
            // Out from his side of the box and round: an arc through the box,
            // its far end passing near you.
            const cy = box.y + box.h * (0.2 + 0.6 * ((i + k) % 3) / 2) + rand(-6, 6);
            const rx = box.x + box.w + 6 - Math.min(soul.x - 6, box.x + 20) + rand(-6, 6);
            const ry = rand(16, 28) * (i % 2 ? 1 : -1);
            // (It starts at the box's right edge, swings out left round the
            // arc's far end, near you, and comes back.)
            const f = new Flung({ cx: box.x + box.w + 4, cy, rx: Math.max(40, rx), ry: Math.abs(ry), a0: ry > 0 ? -Math.PI / 2 : Math.PI / 2, sweep: ry > 0 ? -Math.PI : Math.PI, warn: 0.8 + i * 0.15, time: 1.7 });
            f.burns = true; // (draft) a burning tine sets your shadow burning (src/battle/burn.js)
            bullets.push(f);
            live.push(f);
          }
          sfx('whoosh');
        }
        for (const f of live) {
          if (f.age < f.warn || f.age > f.warn + f.time) continue;
          f.shed -= dt / density;
          if (f.shed > 0) continue;
          f.shed = 0.28;
          const p = f.pos(f.k);
          if (p.x > box.x && p.x < box.x + box.w) {
            const spark = new Shot({ x: p.x, y: p.y, vx: rand(-6, 6), vy: 14, gravity: 8, art: 'hartSpark', life: 1.6 });
            // (draft) Every fourth one shed goes out on the floor as a live ember (src/battle/burn.js).
            f.sheds = (f.sheds ?? 0) + 1;
            if (f.sheds % 4 === 0) spark.dropsEmber = true;
            bullets.push(spark);
          }
        }
      },
    };
  },

  // THE HEATH BURNS: his finale. The music cuts; he says his line (`finale
  // foe` in text/enemies/heath_hart.txt) and the song slams back in at its
  // drop; the box tears out to the whole stage, the heath burning behind it.
  // (27 Nov 2026, draft: remade harder, every part climbing and nowhere to stand still.)
  //   1. THE HERD (about 12 s): the herd that burned with the heath, ghosts of
  //      ash, stampede across the stage in rows (their prints flash first).
  //      Ten waves, coming quicker and quicker; the gap always opens at least
  //      two rows from where you are, so you have to cross to it; from the
  //      sixth wave they come from both sides at once, through the same gap.
  //   2. FIREBREAK (about 15 s): heather over the whole stage, and a new rule
  //      for your shadow: it TRAMPLES the heather it goes over, and fire only
  //      burns heather. Fire comes in off the sides, then the top and bottom,
  //      then two sides at once; embers drop out of his antlers round you, and
  //      burning tines drop onto where you stand. Trampled heather grows back
  //      in a few seconds, so a firebreak has to be kept cut, not cut once and
  //      sat in. Late on, two more waves of the herd run through it.
  //   3. THE LAST STAND (about 12 s): the song climbs (G). He charges the
  //      stage himself, ablaze, row after row, faster and faster, the later
  //      ones swerving into your row, a second and third runner with him,
  //      tines raining between and some dropped where you are; then the whole
  //      herd and him at once with one gap, far from you, and straight after,
  //      the herd back the other way through another gap. A white flash, and
  //      he's down on his knees, the fire going out of his antlers in smoke.
  // About 42 s. Everything warns before it can hurt; hits are FINALE_DMG.
  hartLastStand(box, density, { rand }) {
    const HOME = { x: box.x, y: box.y, w: box.w, h: box.h };
    const STAGE = { x: 3, y: 3, w: 314, h: 158 };
    // (draft, 23 Nov 2026: 1.5 before; the box now tears on the downbeat of D's bar 2.)
    const TEAR_AT = 1.67;
    const reshape = (t) => {
      const open = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
      for (const key of ['x', 'y', 'w', 'h']) box[key] = HOME[key] + (STAGE[key] - HOME[key]) * open;
    };
    const SLAM = 0.45;
    const HERD_AT = 2.2;
    const LANES = 7;
    const laneY = (i) => STAGE.y + (STAGE.h / LANES) * (i + 0.5);
    const laneOf = (y) => Math.max(0, Math.min(LANES - 1, Math.floor((y - STAGE.y) / (STAGE.h / LANES))));
    // Ten waves, closer and closer together (1.6 s apart at first, 1.2 s by the end).
    const HERD_WAVES = [0, 1.6, 3.1, 4.5, 5.85, 7.15, 8.4, 9.6, 10.8].map((s, k) => ({ at: HERD_AT + s, k }));
    const BREAK_AT = HERD_AT + 12.2;
    // Fire off one side, the other, the top, the bottom, then two sides at once, then three.
    const FIRES = [
      { at: BREAK_AT + 2.4, sides: ['right'] },
      { at: BREAK_AT + 5.0, sides: ['left'] },
      { at: BREAK_AT + 7.4, sides: ['top'] },
      { at: BREAK_AT + 9.4, sides: ['bottom', 'right'] },
      { at: BREAK_AT + 11.6, sides: ['left', 'top', 'right'] },
    ];
    // And the herd runs through the burning heath twice.
    const BREAK_HERD = [{ at: BREAK_AT + 8.2, k: 20 }, { at: BREAK_AT + 12.4, k: 21 }];
    const DROPS_FROM = BREAK_AT + 3.0;
    const DROPS_TO = BREAK_AT + 14.2;
    const STAND_AT = BREAK_AT + 15.2;
    const CHARGES = [0, 1.15, 2.2, 3.15, 4.0, 4.8, 5.5, 6.15, 6.75].map((s, k) => ({ at: STAND_AT + s, k }));
    // (draft, 23 Nov 2026: STAND_AT + 8.0 before; at 7.87 the white flash lands on the downbeat of G's bar 10.)
    const FINAL_AT = STAND_AT + 7.87;
    const FLASH_AT = FINAL_AT + 1.15 + 1.7;
    const END = FLASH_AT + 1.6;

    // What his stage draws (hartStage.js reads box.tear.hart).
    const st = { t: 0, torn: 0, loom: 0, glow: 0, quake: 0, say: false, burn: 0, flashAt: FLASH_AT, spent: 0, herd: 0 };
    let real = 0;
    let cut = false;
    let slammed = false;
    let climbed = false;
    let heath = null;
    let herdMade = 0;
    let breakHerdMade = 0;
    let chargeMade = 0;
    let finalMade = false;
    let nextDrop = DROPS_FROM;
    let nextTine = BREAK_AT + 4.5;
    let nextRain = STAND_AT + 0.6;
    let nextAimed = STAND_AT + 1.0;
    let lastGap = 3;
    const drops = [];
    const mine = [];
    const push = (bullets, b) => {
      if (b.dmg === null || b.dmg === undefined) b.dmg = FINALE_DMG;
      bullets.push(b);
      mine.push(b);
      return b;
    };
    // A gap at least `away` rows from the row you're in, and not where the last one was.
    const gapFrom = (soulLane, away) => {
      const options = [];
      for (let lane = 0; lane < LANES; lane++) if (Math.abs(lane - soulLane) >= away && lane !== lastGap) options.push(lane);
      const pick = options.length ? options[Math.floor(rand(0, options.length - 0.001))] : (soulLane + 3) % LANES;
      lastGap = pick;
      return pick;
    };
    // A wave of the herd: every lane but the gap streams with ghost hinds; `both`: from the two sides at once.
    const herdWave = (bullets, k, soulLane) => {
      const dir = k % 2 ? 1 : -1;
      const first = k === 0;
      const gaps = new Set();
      const g0 = first ? soulLane : gapFrom(soulLane, 2);
      gaps.add(g0);
      // The first wave is kind: two rows open, one of them yours.
      if (first) gaps.add(soulLane < LANES - 1 ? soulLane + 1 : soulLane - 1);
      const both = (k >= 5 && k < 20) || k === 21;
      const late = k >= 6;
      const speed = 215 + Math.min(k, 9) * 5;
      for (let lane = 0; lane < LANES; lane++) {
        if (gaps.has(lane)) continue;
        for (let j = 0; j < 4; j++) {
          push(bullets, new Charger({
            box: STAGE, y: laneY(lane) + rand(-2, 2), dir, speed, look: HIND, hw: 8, hh: 4,
            warn: (late ? 0.58 : 0.64) + j * 0.2, prints: j === 0,
          }));
        }
        if (both) {
          for (let j = 0; j < 3; j++) {
            push(bullets, new Charger({
              box: STAGE, y: laneY(lane) + rand(-2, 2), dir: -dir, speed: speed - 10, look: HIND, hw: 8, hh: 4,
              warn: 0.7 + j * 0.22, prints: j === 0,
            }));
          }
        }
      }
    };
    return {
      duration: END,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        real += dt / density;
        const t = real;
        reshape(t);
        box.tear = { hart: st };
        st.t = t;
        st.torn = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
        st.say = t > 0.02 && t < 2.2;
        st.loom = ease(t / 0.9) * (1 - ease((t - FLASH_AT) / 1.2));
        st.glow = Math.min(1, t / 0.5) * (1 - 0.7 * ease((t - FLASH_AT) / 1.0));
        st.burn = ease((t - BREAK_AT) / 2) * (1 - ease((t - FLASH_AT) / 1.4)) + 0.35 * ease(t / 1.5);
        st.herd = (t >= HERD_AT && t < BREAK_AT) || BREAK_HERD.some((w) => t >= w.at && t < w.at + 2.4) ? 1 : 0;
        st.spent = ease((t - FLASH_AT) / 0.8);
        st.quake = t < TEAR_AT ? 1 : t >= FINAL_AT && t < FLASH_AT ? 1 : t >= STAND_AT ? 0.55 : 0.3;

        // The song: cut, his line, then the drop (D); the climb (G) for his last stand.
        // (draft) And its sounds (finaleSounds.js): the stinger in the silence (the bellow, the antlers
        // clashed, the heath catching), the box tearing, a swell into the firebreak, a hit on the climb.
        if (!cut) { cut = true; music.play(null); sfx('stingHart'); }
        if (!slammed && t >= SLAM) { slammed = true; music.play('heathHart', null, 'D'); }
        if (!st.tore && t >= TEAR_AT) { st.tore = true; sfx('ultTear'); }
        if (!st.turned && t >= BREAK_AT - 0.33) { st.turned = true; sfx('ultAct'); }
        if (!climbed && t >= STAND_AT - 0.3) { climbed = true; music.play('heathHart', null, 'G'); sfx('boom'); }

        // --- 1. THE HERD ---
        while (herdMade < HERD_WAVES.length && t >= HERD_WAVES[herdMade].at) {
          herdWave(bullets, HERD_WAVES[herdMade].k, laneOf(soul.y));
          herdMade++;
          sfx('thud');
        }
        if (t >= HERD_AT && t < HERD_AT + 3) box.hint = 'The herd that burned.\nFind the gap in it!';
        else if (box.hint && box.hint.startsWith('The herd')) delete box.hint;

        // --- 2. FIREBREAK ---
        if (!heath && t >= BREAK_AT) {
          // Trampled heather grows back after 2.2 s (`retread`): a break has to be kept cut.
          heath = push(bullets, new Heath({ area: STAGE, cell: 9, spread: 0.3, burn: 1.0, heat: 3, trample: 7, regrow: 1.8, retread: 2.2 }));
          heath.fill();
          heath.life = STAND_AT + 0.4 - t;
          box.hint = 'Your shadow TRAMPLES the heather.\nFire only burns heather: cut a FIREBREAK!';
          soul.modeFlash = 0.4;
        }
        if (heath && t < STAND_AT) heath.tread(soul);
        if (heath && box.hint?.startsWith('Your shadow') && t >= BREAK_AT + 4) box.hint = 'It grows back!\nKeep your firebreak cut!';
        if (heath && box.hint?.startsWith('It grows') && t >= BREAK_AT + 7) delete box.hint;
        for (const f of FIRES) {
          if (heath && !f.warned && t >= f.at - 1.0) {
            f.warned = true;
            // The sides about to catch flash red first.
            bullets.push(new Deco({ life: 1.0, paint(ctx, d) {
              ctx.globalAlpha *= blink(d.age);
              ctx.fillStyle = '#ff8c1a';
              for (const side of f.sides) {
                if (side === 'left' || side === 'right') {
                  const x = side === 'right' ? STAGE.x + STAGE.w - 3 : STAGE.x;
                  for (let y = STAGE.y; y < STAGE.y + STAGE.h; y += 4) ctx.fillRect(x, y, 3, 2);
                } else {
                  const y = side === 'bottom' ? STAGE.y + STAGE.h - 3 : STAGE.y;
                  for (let x = STAGE.x; x < STAGE.x + STAGE.w; x += 4) ctx.fillRect(x, y, 2, 3);
                }
              }
            } }));
          }
          if (heath && !f.lit && t >= f.at) { f.lit = true; for (const side of f.sides) heath.igniteEdge(side); sfx('flare'); }
        }
        // Embers out of his antlers round you, each marked first, quicker as it goes on.
        if (heath && t >= nextDrop && t < DROPS_TO) {
          nextDrop = t + (t < BREAK_AT + 8 ? 0.42 : 0.3);
          const x = Math.min(Math.max(soul.x + rand(-40, 40), STAGE.x + 8), STAGE.x + STAGE.w - 8);
          const y = Math.min(Math.max(soul.y + rand(-34, 34), STAGE.y + 8), STAGE.y + STAGE.h - 8);
          if (Math.hypot(x - soul.x, y - soul.y) > 16) {
            bullets.push(new Shot({ x, y, harmless: true, art: 'hartMark', life: 0.9 }));
            drops.push({ x, y, at: t + 0.9 });
          }
        }
        for (const d of drops) {
          if (d.done || t < d.at) continue;
          d.done = true;
          heath?.igniteAt(d.x, d.y);
        }
        // Burning tines dropped onto where you stand (marked first): your break is no shelter.
        if (heath && t >= nextTine && t < DROPS_TO) {
          nextTine = t + (t < BREAK_AT + 9 ? 1.3 : 0.95);
          push(bullets, new Tine({ x: soul.x + rand(-3, 3), y: soul.y + rand(-2, 4), box: STAGE, warn: 0.62, stand: 0.9, burst: false }));
        }
        // The herd through the burning heath.
        while (breakHerdMade < BREAK_HERD.length && t >= BREAK_HERD[breakHerdMade].at) {
          herdWave(bullets, BREAK_HERD[breakHerdMade].k, laneOf(soul.y));
          breakHerdMade++;
          sfx('thud');
        }

        // --- 3. THE LAST STAND ---
        while (chargeMade < CHARGES.length && t >= CHARGES[chargeMade].at) {
          const k = CHARGES[chargeMade].k;
          chargeMade++;
          const dir = k % 2 ? 1 : -1;
          const y = Math.min(Math.max(soul.y + rand(-4, 4), STAGE.y + 16), STAGE.y + STAGE.h - 12);
          const warn = Math.max(0.5, 0.8 - k * 0.04);
          // From the fourth on he comes in a row off yours and swerves into it halfway (his prints bend).
          if (k >= 3) {
            const off = (y < STAGE.y + STAGE.h / 2 ? 1 : -1) * 30;
            const start = Math.min(Math.max(y + off, STAGE.y + 16), STAGE.y + STAGE.h - 12);
            push(bullets, new Charger({ box: STAGE, y: start, dir, speed: 245 + k * 14, look: RUN_BIG, hw: 22, hh: 10, warn, swerve: { at: STAGE.x + STAGE.w / 2, to: y } }));
          } else {
            push(bullets, new Charger({ box: STAGE, y, dir, speed: 240 + k * 14, look: RUN_BIG, hw: 22, hh: 10, warn }));
          }
          if (k >= 4) {
            // And a hind mid-stage, the way he came.
            const y3 = STAGE.y + 16 + rand(0, STAGE.h - 28);
            if (Math.abs(y3 - y) > 26) push(bullets, new Charger({ box: STAGE, y: y3, dir, speed: 225 + k * 10, look: HIND, hw: 8, hh: 4, warn: 0.7 }));
          }
          if (k >= 1) {
            // Two at once: his and another row's, the other way.
            const y2 = Math.min(Math.max(y + (y < STAGE.y + STAGE.h / 2 ? 44 : -44), STAGE.y + 16), STAGE.y + STAGE.h - 12);
            push(bullets, new Charger({ box: STAGE, y: y2, dir: -dir, speed: 228 + k * 12, look: RUN_BIG, hw: 22, hh: 10, warn: 0.72 }));
          }
          sfx('thud');
        }
        // Burning tines raining between the charges, onto marked spots, thicker as he tires...
        if (t >= nextRain && t < FINAL_AT) {
          nextRain = t + (t < STAND_AT + 4 ? 0.2 : 0.15);
          const x = rand(STAGE.x + 10, STAGE.x + STAGE.w - 10);
          const y = rand(STAGE.y + 20, STAGE.y + STAGE.h - 8);
          if (Math.hypot(x - soul.x, y - soul.y) > 10) push(bullets, new Tine({ x, y, box: STAGE, warn: 0.55, stand: 1.4, burst: false }));
        }
        // ...and one dropped where you are, every so often.
        if (t >= nextAimed && t < FINAL_AT - 0.4) {
          nextAimed = t + 0.85;
          push(bullets, new Tine({ x: soul.x + rand(-2, 2), y: soul.y + rand(-1, 3), box: STAGE, warn: 0.58, stand: 1.0, burst: false }));
        }
        // The last: the whole herd and him together, every row but one, far from you; and halfway
        // through, the gap steps to the next row (the herd fills the old one behind you: both rows' prints
        // show which half of the stampede each lets through).
        if (!finalMade && t >= FINAL_AT) {
          finalMade = 1;
          const lane = laneOf(soul.y);
          const gapA = gapFrom(lane, 3);
          const gapB = gapA === 0 ? 1 : gapA === LANES - 1 ? LANES - 2 : gapA + (gapA > lane ? 1 : -1);
          for (let i = 0; i < LANES; i++) {
            const big = i !== gapA && i !== gapB && i === (gapA + 3) % LANES;
            // Row A lets the front of the stampede through and closes behind it; row B the other way round.
            const js = i === gapA ? [5, 6] : i === gapB ? [0, 1] : big ? [0] : [0, 1, 2, 3, 4, 5, 6];
            for (const j of js) {
              push(bullets, new Charger({
                box: STAGE, y: laneY(i), dir: -1, speed: big ? 235 : 220, look: big ? RUN_BIG : HIND, hw: big ? 22 : 8, hh: big ? 9 : 4,
                warn: 0.9 + j * 0.16, prints: j === js[0],
              }));
            }
          }
          box.hint = 'All of them at once.\nFind the gap, and follow it!';
          sfx('flare');
        }
        if (box.hint?.startsWith('All of them') && t >= FINAL_AT + 1.6) delete box.hint;
        if (t >= FLASH_AT && !st.flashed) {
          st.flashed = true;
          sfx('lastHart'); // (draft) antlers cracking, the fire guttering out
          // In the white flash the stampede is gone: nothing lands after it.
          for (const b of mine) b.isGone = () => true;
        }
      },
    };
  },
};
