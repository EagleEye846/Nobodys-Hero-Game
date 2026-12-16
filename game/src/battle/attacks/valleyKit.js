import { defineBulletArt } from '../projectiles.js';

// (draft, 5 Dec 2026) Bits shared by chapter 7's valley monsters' attacks (the Clatterclogs, the Knocker,
// Old Brolly and their tag-team, Puddle Stomp): the beat they keep, how hard a turn is pushing, and a few
// bullets of their own shape (a rail, a bamboo shoot, a ring, a splash).
//
// THE BEAT. The valley's fight song ("Hundred Years Young", valleyBlossomBattleTheme.js) runs at 152 to the
// minute, so these monsters stamp, clack and hop on a beat of 60/152 seconds. It keeps the song's tempo,
// not its exact downbeat (the battle doesn't hand the attacks the song's clock).
//
// OWN TIME. Like chapter 6's scorched monsters (scorched.js), these keep their own time: a turn runs the
// same length whatever the monster's `difficulty`, and the difficulty only spaces things a little closer or
// wider (`heat`). So a turn in a group, or the top-up at the end of a turn, comes in lighter.

export const BEAT = 60 / 152;

// How hard this turn is pushing: 1 for one of these fought alone, less in a group or as a top-up.
export const heat = (density) => Math.max(0.6, Math.min(1.2, density / 2));

// The real seconds of a frame (createPattern hands attacks dt times their density).
export const realDt = (dt, density) => dt / Math.max(0.01, density);

// A smooth 0-1 over the first `span` of a step (the teeth jump on the beat, then sit).
export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

const WATER = { b: '#3e8fd0', a: '#7fc6e0', A: '#d8f3fb', w: '#ffffff' };

// A drop of water, falling (drawn pointing right, so it turns to face its way).
defineBulletArt('vkDrop', { frames: [['.aa..', 'aAAab', '.aa..']], palette: WATER, radius: 1.6, rotate: true });
// A splash drop thrown up out of a puddle: rounder, with a glint.
defineBulletArt('vkSplash', { frames: [['.a.', 'aAa', 'bab'], ['.a.', 'aAa', '.b.']], palette: WATER, radius: 1.6, frameSeconds: 0.08 });
// A cherry petal, turning as it goes.
defineBulletArt('vkPetal', {
  frames: [['.pp.', 'pPPp', '.pP.'], ['.p..', 'pPp.', '.pPp'], ['..p.', '.pPp', 'pPp.']],
  palette: { p: '#f7c1d3', P: '#e8809f' },
  radius: 1.7,
  frameSeconds: 0.14,
});

// A RAIL across the box (harmless): what the Clatterclogs' teeth slide along. Drawn as a groove of dark
// wood with a lighter lip, fading in and out.
export class Rail {
  constructor({ x, y, length, vertical = false, life = 4, fadeIn = 0.25 }) {
    Object.assign(this, { x, y, length, vertical, life, fadeIn });
    this.age = 0;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const a = Math.min(1, this.age / this.fadeIn, (this.life - this.age) / 0.3);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, a) * 0.85;
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    ctx.fillStyle = '#5a3a1e';
    if (this.vertical) ctx.fillRect(x - 1, y, 3, this.length);
    else ctx.fillRect(x, y - 1, this.length, 3);
    ctx.fillStyle = '#a8784a';
    if (this.vertical) ctx.fillRect(x - 1, y, 1, this.length);
    else ctx.fillRect(x, y - 1, this.length, 1);
    ctx.restore();
  }
}

// A BAMBOO SHOOT springing up from the floor of the box (or down from the top, `down`): green, with a
// node every few pixels and a pointed tip. It warns as a crack in the floor, shoots up in a blink, stands,
// then sinks back. It hurts along its whole length (a rectangle `w` wide).
export class BambooShoot {
  constructor({ x, base, height, down = false, warn = 0.6, grow = 0.12, stand = 0.9, w = 5 }) {
    Object.assign(this, { x, base, height, down, warn, grow, stand, w });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
  }

  // How tall it is now.
  get reach() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < this.grow) return this.height * (t / this.grow);
    if (t < this.grow + this.stand) return this.height;
    return Math.max(0, this.height * (1 - (t - this.grow - this.stand) / 0.25));
  }

  get active() { return this.age >= this.warn && this.reach > 2; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.grow + this.stand + 0.3; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const r = this.reach;
    const top = this.down ? this.base : this.base - r;
    const bottom = this.down ? this.base + r : this.base;
    const dx = Math.max(Math.abs(px - this.x) - this.w / 2, 0);
    const dy = Math.max(top - py, 0, py - bottom);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const x = Math.round(this.x - this.w / 2);
    ctx.save();
    if (this.age < this.warn) {
      // The crack it'll come out of: a dark split in the floor with a sprout of green, blinking.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.85;
      const y = Math.round(this.base) + (this.down ? 0 : -1);
      ctx.fillStyle = '#2f4020';
      ctx.fillRect(x, y, this.w, 1);
      ctx.fillStyle = '#8fae4e';
      ctx.fillRect(x + Math.floor(this.w / 2), this.down ? y + 1 : y - 1, 1, 1);
      ctx.restore();
      return;
    }
    const r = Math.round(this.reach);
    if (r <= 0) { ctx.restore(); return; }
    const top = this.down ? Math.round(this.base) : Math.round(this.base) - r;
    ctx.fillStyle = '#16200f';
    ctx.fillRect(x - 1, top, this.w + 2, r);
    ctx.fillStyle = '#8fae4e';
    ctx.fillRect(x, top, this.w, r);
    ctx.fillStyle = '#c9dc86';
    ctx.fillRect(x + 1, top, 1, r);
    ctx.fillStyle = '#5d7a36';
    ctx.fillRect(x + this.w - 1, top, 1, r);
    // Its nodes, every 7 pixels from the floor.
    ctx.fillStyle = '#2f4020';
    for (let d = 6; d < r - 2; d += 7) {
      const y = this.down ? top + d : top + r - d;
      ctx.fillRect(x, y, this.w, 1);
    }
    // The pointed tip.
    ctx.fillStyle = '#c9dc86';
    const tip = this.down ? top + r : top - 1;
    ctx.fillRect(x + 1, tip, this.w - 2, 1);
    ctx.fillRect(x + Math.floor(this.w / 2), this.down ? tip + 1 : tip - 1, 1, 1);
    ctx.restore();
  }
}

// A ring of `n` shots flying out from (x, y) at `speed`, leaving `gap` of them out round `gapAt` (radians).
export function ring(Shot, bullets, { x, y, n = 24, speed = 46, art = 'vkDrop', gapAt = null, gap = 3, warn = 0, life = 3.2, spin = 0, make = null }) {
  const holeAt = gapAt === null ? null : Math.round((((gapAt % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * n) % n;
  for (let i = 0; i < n; i++) {
    if (holeAt !== null && Math.min((i - holeAt + n) % n, (holeAt - i + n) % n) < gap / 2) continue;
    const a = (i / n) * Math.PI * 2 + spin;
    const shot = new Shot({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art, warn, life, angle: a });
    bullets.push(make ? make(shot) : shot);
  }
}

// A crown of splash drops thrown up out of a puddle at (x, y): they go up and out, then fall.
export function splashCrown(Shot, bullets, { x, y, n = 8, up = 70, out = 34, art = 'vkSplash', make = null, life = 2.2 }) {
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1)) * 2 - 1;
    const shot = new Shot({ x, y, vx: s * out + (Math.random() - 0.5) * 6, vy: -up * (0.55 + 0.45 * (1 - Math.abs(s))), art, gravity: 120, life });
    bullets.push(make ? make(shot) : shot);
  }
}
