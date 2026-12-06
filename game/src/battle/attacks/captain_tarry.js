import { defineBulletArt, Line } from '../projectiles.js';
import { art } from '../../data/art/ch5Kit.js';
import { withSnipes } from './snipes.js';
import { music, sfx } from '../../audio/music.js';
import { textFile } from '../../engine/textLoader.js';
import { makeSprite } from '../../engine/sprite.js';
import { SOUL_MODES } from '../soulModes.js';

// Captain Tarry's attacks. The master of the brig Fair Return, who has not
// admitted that the ship went down, and keeps giving the orders he gave that
// night. Each attack is an order, and the crew carries it out, a hundred years
// late and exactly as told.
//
// ORDERS (his first phase): he draws the cutlass he doesn't want to use (a
//   blade that sweeps a wedge of the box, and thrown crescents); "Run out the
//   guns!" (a broadside from ports along his side, the matches blinking
//   first; every second one ripples down the row, port after port); "Hard
//   a-port!" through the speaking-trumpet (arcs of sound aimed at you, in
//   threes, and he calls each three from a different spot along the rail);
//   and the last of the rum, thrown (bottles that break into green glass and a flame that catches on the spill).
// MUTINY (the second): the crew has stopped answering and he can't see why.
//   "Boarders!": ghosts of his own crew walk in over the rail in lines, each
//   with a letter held out, getting quicker, and the last two lines come over
//   from both sides at once; "Throw lines!": grappling ropes fan across the
//   box, haul taut, and drag sideways as they are pulled in.
// HEAVE TO (the third): the hat comes off. The deck tips and loose cargo rolls
//   downhill (the box itself leans, and everything in it slides), and "Make
//   port": the ship's bell tolls from the middle of the box, ring after ring
//   with two gaps in it (every other toll comes as a double, the second ring
//   close behind with its gaps turned), and little lights lift off the deck
//   and go up.
// THE LAST ORDERS (his finale, once, when he's nearly done; the HEAVE TO
//   phase's `finale`): the night she went down, every order at once. The
//   broadside down chalked lanes, the log turning over them; all hands
//   throwing; the bar (your SHADOW turns HEAVY: jump the barrels, under the
//   swinging mast); and his face over the box, bellowing MAKE PORT through
//   the trumpet. See tarryLastOrders below, and src/battle/tarryStage.js.
// He stands to the right of the box, so most things come from that side.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`;
// see dummy.js for the shape. The attack's own clock (`t`) runs `density`
// times faster than the seconds on the wall, hence the `T` below. A hazard
// moves itself on the real clock; a hand-carried bullet is placed by hand so
// the enemy's `speed` doesn't change its timing.

const P = {
  k: '#101a1c', c: '#5a7a6c', C: '#86aa9a', b: '#c8a040', B: '#80601c', s: '#d8e2e4', S: '#7a8c94', w: '#f4f8f4',
  r: '#b49c68', R: '#7a6234', e: '#9ae0c8', E: '#4a9c88', n: '#7a2a26', m: '#c8442a', o: '#ff9a2a', O: '#ffe070',
  q: '#303034', Q: '#6a6a74', g: '#a8bcb4', G: '#6c8680', v: '#7ac060', V: '#3a6a34', h: '#4a3a30', H: '#7a6048', d: '#33483f',
  f: '#c8d8d0', F: '#8ea49e', l: '#e8c890',
};

// A crescent of steel flung off the cutlass's swing.
const crescent = (flip) => art(13, 9, (p) => {
  p.ellipse(6, 8, 6, 7.4, 's');
  p.ellipse(6, 10, 5, 7, '.');
  p.line(1, 5, 6, 1, 'w');
  if (flip) p.set(11, 4, 'S');
});
defineBulletArt('tarrySlash', { frames: [crescent(0), crescent(1)], palette: P, radius: 4.4, frameSeconds: 0.12, rotate: true });

// A belaying pin, thrown (the snipes): a turned wooden club.
defineBulletArt('tarryPin', {
  frames: [art(11, 5, (p) => { p.rect(0, 1, 3, 3, 'H'); p.rect(3, 2, 6, 1, 'H'); p.rect(8, 1, 3, 3, 'H'); p.line(1, 1, 2, 1, 'l'); p.set(9, 1, 'l'); })],
  palette: P,
  radius: 3,
  rotate: true,
  spin: 7,
});

// A broadside's round shot, with a smoking tail.
defineBulletArt('tarryBall', {
  frames: [
    art(15, 13, (p) => { p.ellipse(9, 6, 5.4, 5.4, 'q'); p.ellipse(8, 5, 2.4, 2, 'Q'); p.set(7, 4, 'S'); p.ellipse(3, 6, 2.6, 1.4, 'G'); p.ellipse(1, 6, 1.2, 1, 'g'); }),
    art(15, 13, (p) => { p.ellipse(9, 6, 5.4, 5.4, 'q'); p.ellipse(8, 5, 2.4, 2, 'Q'); p.set(7, 4, 'S'); p.ellipse(3, 5, 2.6, 1.6, 'g'); p.ellipse(1, 7, 1.2, 1, 'G'); }),
  ],
  palette: P,
  radius: 5.2,
  frameSeconds: 0.12,
});

// A gun-port's match and its flash (harmless: the warning).
defineBulletArt('tarryMatch', {
  frames: [
    art(7, 7, (p) => { p.set(3, 3, 'w'); p.set(2, 3, 'O'); p.set(4, 3, 'O'); p.set(3, 2, 'o'); p.set(3, 4, 'o'); }),
    art(7, 7, (p) => { p.set(3, 3, 'O'); p.set(1, 3, 'o'); p.set(5, 3, 'o'); p.set(3, 1, 'm'); p.set(3, 5, 'm'); }),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.08,
});
defineBulletArt('tarryFlash', {
  frames: [art(17, 15, (p) => { p.poly([[0, 7], [8, 1], [16, 4], [10, 7], [16, 10], [8, 13]], 'O'); p.poly([[4, 7], [9, 4], [12, 7], [9, 10]], 'w'); })],
  palette: P,
  radius: 1,
  rim: false,
});
defineBulletArt('tarrySmoke', {
  frames: [art(17, 11, (p) => { p.ellipse(8, 5, 7, 4, 'g'); p.ellipse(6, 4, 3.4, 2.4, 'f'); p.ellipse(11, 7, 3.4, 2.4, 'G'); }, false)],
  palette: P,
  radius: 1,
  rim: false,
});

// A bottle of rum: green glass, a cork, a scrap of label. It tumbles.
defineBulletArt('tarryBottle', {
  frames: [art(9, 15, (p) => {
    p.rect(3, 0, 3, 2, 'H');
    p.rect(3, 2, 3, 3, 'v');
    p.poly([[1, 6], [7, 6], [8, 14], [0, 14]], 'v');
    p.rect(1, 9, 7, 3, 'l');
    p.line(2, 6, 1, 13, 'w');
    p.rect(1, 13, 7, 1, 'V');
    p.set(4, 10, 'n');
  })],
  palette: P,
  radius: 4.8,
  spin: 5,
});
defineBulletArt('tarryShard', {
  frames: [
    art(9, 7, (p) => { p.poly([[0, 3], [5, 0], [8, 4], [4, 6]], 'v'); p.line(1, 3, 5, 1, 'w'); }),
    art(9, 7, (p) => { p.poly([[1, 1], [8, 3], [4, 6], [0, 5]], 'V'); p.line(2, 2, 6, 3, 'v'); }),
  ],
  palette: P,
  radius: 3,
  frameSeconds: 0.14,
  spin: 6,
});
// Spilled rum, alight.
defineBulletArt('tarryFlame', {
  frames: [
    art(11, 13, (p) => { p.poly([[5, 0], [9, 6], [8, 11], [2, 11], [1, 6]], 'm'); p.poly([[5, 3], [7, 7], [6, 10], [3, 10], [3, 7]], 'o'); p.set(5, 8, 'O'); }),
    art(11, 13, (p) => { p.poly([[4, 1], [9, 7], [8, 11], [2, 11], [2, 6]], 'm'); p.poly([[5, 4], [7, 8], [6, 10], [3, 10], [3, 7]], 'o'); p.set(4, 8, 'O'); }),
  ],
  palette: P,
  radius: 4.2,
  frameSeconds: 0.1,
});

// One of the crew coming over the rail: a pale sailor in a striped jersey,
// walking, a letter held out in front. They are not meaning anything by it.
const crew = (step) => art(15, 21, (p) => {
  // Mist for legs.
  p.rect(5, 15, 5, 4, 'F');
  p.set(4 + step, 19, 'g');
  p.set(9 - step, 19, 'g');
  // Jersey with stripes.
  p.rect(4, 8, 7, 8, 'f');
  p.rect(4, 10, 7, 1, 'c');
  p.rect(4, 13, 7, 1, 'c');
  // Arms out, the letter in the near hand.
  p.line(4, 9, 0, 11 + step, 'f');
  p.line(11, 9, 14, 11 - step, 'f');
  p.rect(-0, 9 + step, 3, 3, 'l');
  p.set(1, 10 + step, 'n');
  // Head, blank, two pale lights.
  p.ellipse(7.5, 4.5, 3.6, 3.8, 'f');
  p.set(6, 4, 'e');
  p.set(9, 4, 'e');
  p.rect(4, 1, 7, 2, 'n');
});
defineBulletArt('tarryCrew', { frames: [crew(0), crew(1)], palette: P, radius: 5.2, frameSeconds: 0.35 });

// A grapnel on its rope, thrown (harmless: the hook at the end of the line).
defineBulletArt('tarryHook', {
  frames: [art(11, 11, (p) => { p.line(5, 0, 5, 7, 'S', 2); p.line(5, 8, 1, 6, 'S', 2); p.line(5, 8, 9, 6, 'S', 2); p.set(0, 5, 's'); p.set(10, 5, 's'); p.set(5, 0, 'w'); })],
  palette: P,
  radius: 1,
  rotate: true,
});

// A cask that's come loose, rolling: oak staves, two iron hoops.
defineBulletArt('tarryBarrel', {
  frames: [art(15, 15, (p) => {
    p.ellipse(7, 7, 6.6, 6.6, 'H');
    p.ellipse(7, 7, 5, 5, 'h');
    p.ring(7, 7, 6.2, 6.2, 'q', 1);
    p.line(7, 1, 7, 13, 'R');
    p.line(3, 3, 3, 11, 'R');
    p.line(11, 3, 11, 11, 'R');
    p.set(5, 3, 'l');
  })],
  palette: P,
  radius: 6,
  spin: 3.4,
});

// The mate's round shot rolling (loose shot, smaller).
defineBulletArt('tarryRolling', {
  frames: [art(9, 9, (p) => { p.ellipse(4, 4, 3.8, 3.8, 'q'); p.ellipse(3, 3, 1.6, 1.4, 'Q'); })],
  palette: P,
  radius: 3.8,
  spin: 6,
});

// A little light lifting off the deck as the bell tolls (harmless).
defineBulletArt('tarryMote', {
  frames: [
    art(5, 5, (p) => { p.set(2, 2, 'w'); p.set(1, 2, 'e'); p.set(3, 2, 'e'); p.set(2, 1, 'e'); p.set(2, 3, 'e'); }),
    art(5, 5, (p) => { p.set(2, 2, 'e'); p.set(1, 1, 'E'); p.set(3, 3, 'E'); }),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.3,
  rim: false,
});

// ---------------------------------------------------------------------------
// Cutlass: the blade sweeps from a pivot off the right of the box through a
// wedge with you in it (the wedge follows you while it warns, then locks), and
// then draws back. The blade shakes a little in his hand: he doesn't want to.
class Cutlass {
  constructor({ box, px, py, len = 104, spread = 0.62, warn = 0.95, down = true, follow = null }) {
    Object.assign(this, { box, px, py, len, spread, warn, down, follow });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.swing = 0.28;
    this.hold = 0.2;
    this.back = 0.34;
    this.centre = follow ? Math.atan2(follow.y - py, follow.x - px) : Math.PI;
    this.flung = false;
  }

  get end() {
    return this.warn + this.swing + this.hold + this.back;
  }

  get a0() {
    return this.centre + (this.down ? -1 : 1) * this.spread / 2;
  }

  get a1() {
    return this.centre + (this.down ? 1 : -1) * this.spread / 2;
  }

  angle() {
    const t = this.age - this.warn;
    if (t < 0 || t > this.swing + this.hold + this.back) return null;
    const ease = (u) => u * u * (3 - 2 * u);
    if (t < this.swing) return this.a0 + (this.a1 - this.a0) * ease(t / this.swing);
    if (t < this.swing + this.hold) return this.a1;
    return this.a1 + (this.a0 - this.a1) * ease((t - this.swing - this.hold) / this.back);
  }

  update(dt) {
    this.age += dt;
    if (this.follow && this.age < this.warn - 0.5) {
      const goal = Math.atan2(this.follow.y - this.py, this.follow.x - this.px);
      const d = ((goal - this.centre + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      this.centre += Math.max(-1.1 * dt, Math.min(1.1 * dt, d));
    }
  }

  isGone() {
    return this.age >= this.end + 0.05;
  }

  edgeDistance(px, py) {
    const a = this.angle();
    if (a === null) return Infinity;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const along = Math.max(0, Math.min(this.len, (px - this.px) * dx + (py - this.py) * dy));
    const cx = this.px + dx * along;
    const cy = this.py + dy * along;
    return Math.hypot(px - cx, py - cy) - (3.4 - (along / this.len) * 1.2);
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
      ctx.strokeStyle = '#d8e2e4';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      for (const a of [this.a0, this.a1]) {
        ctx.beginPath();
        ctx.moveTo(this.px, this.py);
        ctx.lineTo(this.px + Math.cos(a) * this.len, this.py + Math.sin(a) * this.len);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalAlpha *= 0.3;
      ctx.fillStyle = '#9ae0c8';
      ctx.beginPath();
      ctx.moveTo(this.px, this.py);
      ctx.arc(this.px, this.py, this.len, Math.min(this.a0, this.a1), Math.max(this.a0, this.a1));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }
    const a = this.angle();
    if (a === null) { ctx.restore(); return; }
    // A pale smear of where the blade has just been.
    const t = this.age - this.warn;
    if (t < this.swing + this.hold) {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#d8e2e4';
      ctx.beginPath();
      ctx.moveTo(this.px, this.py);
      ctx.arc(this.px, this.py, this.len * 0.96, this.a0, a, this.a1 < this.a0);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.translate(this.px, this.py);
    ctx.rotate(a);
    // The blade: curved, widest near the tip (a cutlass), a brass guard at the hilt.
    const L = this.len;
    ctx.fillStyle = '#101a1c';
    ctx.beginPath();
    ctx.moveTo(10, -2.6);
    ctx.quadraticCurveTo(L * 0.6, -5.4, L, 0.8);
    ctx.lineTo(L - 2, 3);
    ctx.quadraticCurveTo(L * 0.6, -1.4, 10, 2.6);
    ctx.fill();
    ctx.fillStyle = '#d8e2e4';
    ctx.beginPath();
    ctx.moveTo(11, -1.6);
    ctx.quadraticCurveTo(L * 0.6, -4.2, L - 1, 0.6);
    ctx.quadraticCurveTo(L * 0.6, -2.4, 11, 0.2);
    ctx.fill();
    ctx.fillStyle = '#7a8c94';
    ctx.beginPath();
    ctx.moveTo(11, 0.2);
    ctx.quadraticCurveTo(L * 0.6, -2.4, L - 1, 0.6);
    ctx.quadraticCurveTo(L * 0.6, -1.2, 11, 1.6);
    ctx.fill();
    ctx.fillStyle = '#c8a040';
    ctx.fillRect(4, -5, 3, 10);
    ctx.fillStyle = '#80601c';
    ctx.fillRect(-4, -2, 9, 4);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Toll: a ring of sound going out from a point, with any number of gaps in it.
class Toll {
  constructor({ x, y, r = 2, grow = 34, thick = 3, life = 3.6, warn = 0.5, gaps = [], color = '#f2d88a', glow = '#c8a040' }) {
    Object.assign(this, { x, y, r, grow, thick, life, warn, gaps, color, glow });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
    if (this.age >= this.warn) this.r += this.grow * dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.25;
  }

  inGap(a) {
    return this.gaps.some((g) => Math.abs((((a - g.angle) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) < g.width / 2);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const dx = px - this.x;
    const dy = py - this.y;
    if (this.inGap(Math.atan2(dy, dx))) return Infinity;
    return Math.abs(Math.hypot(dx, dy) - this.r) - this.thick / 2;
  }

  draw(ctx) {
    ctx.save();
    const over = this.age - (this.warn + this.life);
    if (this.age < this.warn) {
      // The gaps, shown as little ticks on a faint circle.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.2 : 0.5;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, 8 + this.age * 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.25);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.thick;
    ctx.shadowColor = this.glow;
    ctx.shadowBlur = 4;
    // Draw the ring in the arcs between its gaps.
    const edges = this.gaps.map((g) => [g.angle - g.width / 2, g.angle + g.width / 2]).sort((a, b) => ((a[0] % 6.2832) + 6.2832) % 6.2832 - (((b[0] % 6.2832) + 6.2832) % 6.2832));
    if (!edges.length) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(0.1, this.r), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      for (let i = 0; i < edges.length; i++) {
        const from = edges[i][1];
        let to = edges[(i + 1) % edges.length][0];
        while (to < from) to += Math.PI * 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(0.1, this.r), from, to);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

const TAU = Math.PI * 2;
const wrapPi = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

export const CAPTAIN_TARRY_ATTACKS = {
  // "Draw!": the cutlass sweeps its wedge (it follows you while it warns, then
  // locks), draws back, and sweeps again from the other side; a pair of
  // crescents of steel go flying off the end of each stroke.
  tarryCutlass(box, density, { Shot, rand, clamp }) {
    const T = (s) => s * density;
    let t = 0;
    let n = 0;
    const blades = [];
    const px = box.x + box.w + 16;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (n < 5 && t >= T(0.2 + n * 1.5)) {
          const down = n % 2 === 0;
          const py = clamp(soul.y + (down ? -1 : 1) * rand(12, 26), box.y - 10, box.y + box.h + 10);
          const blade = new Cutlass({ box, px, py, down, follow: soul, spread: rand(0.58, 0.7), warn: 0.95 });
          bullets.push(blade);
          blades.push(blade);
          if (n === 4) {
            const other = new Cutlass({ box, px, py: py < box.y + box.h / 2 ? box.y + box.h + 8 : box.y - 8, down: !down, follow: soul, spread: 0.5, warn: 1.15 });
            bullets.push(other);
            blades.push(other);
          }
          n++;
        }
        for (const blade of blades) {
          if (blade.flung || blade.age < blade.warn + blade.swing) continue;
          blade.flung = true;
          // (A crescent only comes off every other stroke.)
          if (blades.indexOf(blade) % 2) continue;
          const a = blade.a1;
          const tx = blade.px + Math.cos(a) * blade.len * 0.9;
          const ty = blade.py + Math.sin(a) * blade.len * 0.9;
          for (let k = 0; k < 1; k++) {
            const ang = a + (blade.down ? 1 : -1) * (Math.PI / 2) * 1.1 + rand(-0.2, 0.2);
            bullets.push(new Shot({ x: tx, y: ty, vx: Math.cos(ang) * 28, vy: Math.sin(ang) * 28, art: 'tarrySlash', life: 1.1 }));
          }
        }
      },
    };
  },

  // "Run out the guns!": six gun-ports down the right of the box; the matches
  // blink at the ports, then a broadside, all but a pair of ports (never
  // yours); smoke rolls off the muzzles. Five broadsides, each a lane shifted;
  // every second one ripples down the row instead of firing all at once.
  tarryCannon(box, density, { Shot, rand, clamp }) {
    const T = (s) => s * density;
    let t = 0;
    let next = T(0.25);
    let broadsides = 0;
    const lanes = [];
    for (let i = 0; i < 6; i++) lanes.push(box.y + 8 + i * ((box.h - 16) / 5));
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        t += dt;
        if (t >= next && broadsides < 5 && t < T(5.8)) {
          broadsides++;
          next = t + T(1.15);
          const mine = lanes.reduce((a, y, i) => (Math.abs(y - soul.y) < Math.abs(lanes[a] - soul.y) ? i : a), 0);
          // The silent pair: two neighbouring ports a step or two from yours.
          const dir = broadsides % 2 ? 1 : -1;
          let clear = clamp(mine + dir * (1 + Math.floor(rand(0, 2))), 0, 4);
          if (clear === mine || clear + 1 === mine) clear = mine > 2 ? Math.max(0, mine - 2) : Math.min(4, mine + 1);
          // Every other broadside is a ripple: the ports fire one after another down the
          // side (the matches go down the row in the same order, so it can be read).
          const ripple = broadsides % 2 === 0;
          const down = broadsides % 4 === 0;
          lanes.forEach((y, i) => {
            if (i === clear || i === clear + 1) return;
            const w = 0.85 + (ripple ? (down ? i : 5 - i) * 0.13 : 0);
            // The match at the port, blinking; then the ball and its smoke.
            bullets.push(new Shot({ x: box.x + box.w - 4, y, harmless: true, warn: w, life: 0, art: 'tarryMatch' }));
            bullets.push(new Shot({ x: box.x + box.w + 8, y, vx: -76, warn: w, life: 4, art: 'tarryBall' }));
            bullets.push(new Shot({ x: box.x + box.w - 6, y, vx: -7, harmless: true, warn: w, life: 1.3, art: 'tarrySmoke' }));
            bullets.push(new Shot({ x: box.x + box.w - 3, y, harmless: true, warn: w, life: 0.12, art: 'tarryFlash' }));
          });
        }
      },
    };
  },

  // "Hard a-port!": he shouts the order through the speaking-trumpet; arcs of
  // sound come out of it, aimed at you, in threes (the cadence of an order:
  // quick, quick, quick, rest). Each is a narrow arc of an expanding ring, so
  // the way out is sideways, and the three never come on quite the same line.
  tarryOrders(box, density, { rand, clamp }) {
    const T = (s) => s * density;
    let t = 0;
    const cues = [0.35, 0.85, 1.35, 2.9, 3.4, 3.9, 5.3, 5.8];
    let done = 0;
    const mid = box.y + box.h / 2 + rand(-14, 14);
    let ty = mid;
    const tx = box.x + box.w + 10;
    const heading = { x: 0, y: 0 };
    const seen = { x: null, y: null };
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (seen.x !== null && dt > 0) {
          heading.x = heading.x * 0.85 + ((soul.x - seen.x) / (dt / density)) * 0.15;
          heading.y = heading.y * 0.85 + ((soul.y - seen.y) / (dt / density)) * 0.15;
        }
        seen.x = soul.x;
        seen.y = soul.y;
        while (done < cues.length && t >= T(cues[done])) {
          // He calls from a different spot along the rail for each three.
          ty = clamp(mid + [0, -1, 1][Math.floor(done / 3) % 3] * rand(22, 34), box.y + 10, box.y + box.h - 10);
          const lead = done % 3 === 0 ? 0 : done % 3 === 1 ? 0.8 : -0.6;
          const aimY = clamp(soul.y + heading.y * lead, box.y + 4, box.y + box.h - 4);
          const aimX = clamp(soul.x + heading.x * lead, box.x + 4, box.x + box.w - 4);
          const a = Math.atan2(aimY - ty, aimX - tx);
          const width = 0.62;
          bullets.push(new Toll({ x: tx, y: ty, grow: 66, thick: 3.6, life: 2.2, warn: 0.62, gaps: [{ angle: a + Math.PI, width: TAU - width * 2 }], color: '#f6e29a', glow: '#c8a040' }));
          // The gap is the whole circle but the arc (`a` ± width), so the Toll's gap sits opposite.
          done++;
        }
      },
    };
  },

  // The last of the rum: he throws his bottles over, in arcs; each shatters
  // into green glass all round and the spill catches fire where it lands (the
  // fire waits a moment, blinking, and then burns for a couple of seconds).
  tarryRum(box, density, { Shot, rand, clamp }) {
    const T = (s) => s * density;
    let t = 0;
    let next = T(0.3);
    let thrown = 0;
    const flying = [];
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        t += dt;
        if (t >= next && thrown < 6 && t < T(5.2)) {
          thrown++;
          next = t + T(0.85);
          // (at least 28 px off you, in a random direction, then kept inside the box)
          const away = rand(0, TAU);
          const gap = rand(28, 42);
          const lx = clamp(soul.x + Math.cos(away) * gap, box.x + 9, box.x + box.w - 9);
          const ly = clamp(soul.y + Math.sin(away) * gap, box.y + 9, box.y + box.h - 9);
          const fromX = box.x + box.w + 8;
          const fromY = box.y + rand(4, box.h - 4);
          const flight = 1.0;
          for (const dx of [-6, 6]) bullets.push(new Shot({ x: lx + dx, y: ly, harmless: true, warn: flight, life: 0, art: 'tarryMatch' }));
          const b = new Shot({ x: fromX, y: fromY, harmless: true, life: 99, art: 'tarryBottle' });
          flying.push({ t0: t, at: t + T(flight), x: lx, y: ly, fromX, fromY, b });
          bullets.push(b);
        }
        for (const f of flying) {
          if (f.done) continue;
          if (t < f.at) {
            const k = (t - f.t0) / (f.at - f.t0);
            f.b.x = f.fromX + (f.x - f.fromX) * k;
            f.b.y = f.fromY + (f.y - f.fromY) * k - Math.sin(k * Math.PI) * 20;
            continue;
          }
          f.done = true;
          f.b.life = 0;
          f.b.age = 99;
          const spin = Math.random() * Math.PI;
          for (let i = 0; i < 5; i++) {
            const a = spin + (i / 5) * TAU;
            bullets.push(new Shot({ x: f.x, y: f.y, vx: Math.cos(a) * 36, vy: Math.sin(a) * 36, life: 1.3, art: 'tarryShard' }));
          }
          // The spill, alight: it blinks (harmless) for 0.7 s, then burns.
          bullets.push(new Shot({ x: f.x, y: f.y, warn: 0.7, life: 2.0, art: 'tarryFlame' }));
        }
      },
    };
  },

  // "Boarders!": his own crew come over the rail in lines, each with a letter
  // held out, walking slowly. A line has two neighbouring gaps, which are
  // never at your place, and the next line comes from another side.
  tarryBoard(box, density, { Shot, rand, clamp }) {
    const T = (s) => s * density;
    let t = 0;
    let next = T(0.3);
    let waves = 0;
    const sides = ['right', 'left', 'top', 'bottom'];
    let order = 0;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (t >= next && waves < 5 && t < T(5.4)) {
          const first = sides[order++ % 4];
          waves++;
          next = t + T(1.35);
          // The last two lines come over from both sides of the deck at once.
          const opposite = { right: 'left', left: 'right', top: 'bottom', bottom: 'top' }[first];
          for (const side of waves >= 4 ? [first, opposite] : [first]) {
          const horizontal = side === 'right' || side === 'left';
          const span = horizontal ? box.h : box.w;
          const origin = horizontal ? box.y : box.x;
          const slots = 6;
          const step = (span - 12) / (slots - 1);
          const at = horizontal ? soul.y : soul.x;
          const mine = Math.max(0, Math.min(slots - 1, Math.round((at - origin - 6) / step)));
          // Gap: two slots next to each other, one or two over from yours.
          let g = clamp(mine + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(rand(0, 2))), 0, slots - 2);
          if (g === mine || g + 1 === mine) g = mine > 2 ? mine - 2 : mine + 1;
          const speed = 27 + waves * 2.5;
          for (let i = 0; i < slots; i++) {
            if (i === g || i === g + 1) continue;
            const pos = origin + 6 + i * step;
            const o = { right: { x: box.x + box.w + 9, y: pos, vx: -speed, vy: 0 }, left: { x: box.x - 9, y: pos, vx: speed, vy: 0 }, top: { x: pos, y: box.y - 9, vx: 0, vy: speed }, bottom: { x: pos, y: box.y + box.h + 9, vx: 0, vy: -speed } }[side];
            bullets.push(new Shot({ ...o, warn: 0.85, life: 5, art: 'tarryCrew' }));
            // The warning: the ghost's outline blinking just inside the edge it's coming over.
            bullets.push(new Shot({ x: horizontal ? (side === 'right' ? box.x + box.w - 7 : box.x + 7) : o.x, y: horizontal ? o.y : (side === 'bottom' ? box.y + box.h - 8 : box.y + 8), harmless: true, warn: 0.85, life: 0, art: 'tarryCrew' }));
          }
          }
        }
      },
    };
  },

  // "Throw lines!": grappling ropes are flung across the box from one side, in
  // a fan with you somewhere in it; each runs out, pulls taut, holds, and is
  // hauled in. A rope is thin, so the way out is between two of them.
  tarryRope(box, density, { Shot, rand, clamp }) {
    const T = (s) => s * density;
    let t = 0;
    let next = T(0.25);
    let throws = 0;
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (t >= next && throws < 4 && t < T(5.4)) {
          const fromRight = throws % 2 === 0;
          throws++;
          next = t + T(1.4);
          const ox = fromRight ? box.x + box.w + 6 : box.x - 6;
          const oy = clamp(soul.y + rand(-16, 16), box.y + 6, box.y + box.h - 6);
          const toSoul = Math.atan2(soul.y - oy, soul.x - ox);
          // A fan of three: one a good way off you, two either side (the lane between is wide).
          const spread = 0.34;
          const lean = Math.random() < 0.5 ? 1 : -1;
          [-1, 0, 1].forEach((k, i) => {
            if (i === 1 && throws % 2 === 0 && Math.random() < 0.4) return;
            bullets.push(new Line({ x: ox, y: oy, angle: toSoul + k * spread + lean * 0.12, length: 128, thickness: 3, warn: 0.85, life: 1.0, grow: 320, vy: lean * 24, color: '#b49c68', glow: '#7a6234' }));
          });
          bullets.push(new Shot({ x: ox + (fromRight ? -6 : 6), y: oy, harmless: true, warn: 0.85, life: 0, art: 'tarryHook' }));
        }
      },
    };
  },

  // "All hands, brace!": the deck lists. The whole box leans (the picture tips
  // and everything in it slides downhill: you too, a little), loose casks and
  // shot roll off the high side, and when the ship comes back the other way
  // they roll back. The list comes and goes about every three seconds.
  tarryList(box, density, { Shot, rand, clamp }) {
    const T = (s) => s * density;
    const MAX = 0.1;
    let t = 0;
    let next = T(0.5);
    let loose = 0;
    const rolling = [];
    const angleAt = (real) => {
      // Ease in over the first second, then swing: starboard, port, starboard.
      const ease = Math.min(1, real / 1.0);
      return MAX * ease * Math.sin((real / 3.4) * TAU);
    };
    return {
      duration: 8.2,
      update: (dt, bullets, soul) => {
        const real = dt / density;
        t += dt;
        const now = t / density;
        const a = angleAt(now);
        box.tilt = a;
        // The slope carries you: about 12 px a second at the full list, downhill (the side that's down).
        soul.x = clamp(soul.x + (a / MAX) * 12 * real, box.x + 3, box.x + box.w - 3);
        if (t >= next && loose < 7 && t < T(6.3)) {
          loose++;
          next = t + T(0.85);
          // Loose cargo off the high side: every other one in your own lane, the rest a way off it.
          const downhill = a >= 0 ? 1 : -1;
          const y = clamp(loose % 2 ? soul.y + rand(-3, 3) : soul.y + (Math.random() < 0.5 ? -1 : 1) * rand(16, 30), box.y + 7, box.y + box.h - 7);
          const kind = loose % 3 === 0 ? 'tarryRolling' : 'tarryBarrel';
          const warn = 0.75;
          // It blinks (harmless) where it starts, on the high edge, then lets go.
          const shot = new Shot({ x: downhill > 0 ? box.x + 7 : box.x + box.w - 7, y, vx: 0, vy: 0, warn, life: 6, art: kind });
          rolling.push({ shot, birth: now + warn });
          bullets.push(shot);
        }
        // Loose cargo rolls to whichever side is down: harder the more the ship leans.
        for (const r of rolling) {
          if (now < r.birth) continue;
          r.shot.vx += (a / MAX) * 62 * real;
          r.shot.vx = clamp(r.shot.vx, -78, 78);
        }
      },
    };
  },

  // "Make port": the ship's bell, tolling from the middle of the box. Each
  // toll is a ring with two gaps in it, at your sides, so the way out is round
  // the ring, not through it; little lights lift off the deck and go up. It is
  // the slowest, the saddest and the easiest thing he has.
  tarryPort(box, density, { Shot, rand, clamp, every }) {
    const T = (s) => s * density;
    let t = 0;
    let next = T(0.3);
    let tolls = 0;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const motes = every(0.18, 0.3, (bullets) => {
      bullets.push(new Shot({ x: rand(box.x + 4, box.x + box.w - 4), y: box.y + box.h + 3, vy: -rand(10, 18), harmless: true, life: 5.5, art: 'tarryMote' }));
    });
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (t < T(6.6)) motes(dt, bullets, soul);
        if (t >= next && tolls < 5 && t < T(5.6)) {
          tolls++;
          next = t + T(1.3);
          const toSoul = Math.atan2(soul.y - cy, soul.x - cx);
          const jitter = rand(-0.35, 0.35);
          // Every other toll is a double: a second, a little behind and with its
          // gaps turned a quarter, so the way through changes between the two.
          for (let k = 0; k < (tolls % 2 === 0 ? 2 : 1); k++) {
            const turn = k ? 0.5 : 0;
            bullets.push(new Toll({
              x: cx, y: cy, r: 2, grow: 36, thick: 3.2, life: 3.4, warn: 0.6 + k * 0.42,
              gaps: [{ angle: toSoul + Math.PI / 2 + jitter + turn, width: 0.95 }, { angle: toSoul - Math.PI / 2 + jitter - turn, width: 0.95 }],
              color: '#f6e29a', glow: '#c8a040',
            }));
          }
        }
      },
    };
  },
};

// Belaying pins thrown at you, aimed a little ahead (see snipes.js).
for (const name of Object.keys(CAPTAIN_TARRY_ATTACKS)) {
  if (name === 'tarryList') continue;
  CAPTAIN_TARRY_ATTACKS[name] = withSnipes(CAPTAIN_TARRY_ATTACKS[name], { art: 'tarryPin', count: name === 'tarryPort' ? 2 : 3, first: 1.3, every: 1.5, lead: [0.9, 'mean', 0.5] });
}
void wrapPi;

// ===========================================================================
// THE LAST ORDERS: his finale (draft, 22 November 2026; reworked the same day
// as a true last stand). Played once, when he's nearly done (the HEAVE TO
// phase's `finale`, see the enemy file). The night she went down, all over
// again, every order at once, and him putting everything he has left into it.
// The whole stage goes with it (src/battle/tarryStage.js reads `tear.tarry`
// off the box): the cabin goes dark, its back wall tears open on the storm
// and the far lighthouse, he rises up over the box in his own cold light.
//   OPENING: the song stops dead for a breath; he roars "ALL HANDS! We make
//      port TONIGHT!", lightning, the wall tears, the box tears out to the
//      whole stage, edge to edge, and the stage is the storm itself (his ghost
//      huge over it); and the song slams into MAKE PORT, its climax.
//   Three parts, each 8-13 s, then the end (about 37 s in all):
//   1. PORT TOMORROW: the guns run out down the side of the box and fire
//      broadside after broadside, port after port in a ripple, down lanes
//      chalked on the deck. The log hangs open over the box ("DAY 41"); each
//      time its page turns the chalk changes, and only one lane is left clear
//      (two on the first page), never yours. The pages turn faster and faster.
//   2. ALL HANDS: his drowned crew line the torn wall, and line after line of
//      them come in along the box's edges and answer "Aye, Captain" together,
//      each throwing his own thing straight across (belaying pin, coil of
//      rope, marlinspike). One of each line never throws: the way through.
//      Soon two lines throw at once from two sides; the way through is where
//      their gaps cross.
//   3. SHE'S ON THE BAR, and MAKE PORT: she strikes. The deck heaves up and your SHADOW
//      turns HEAVY (it falls, and UP jumps), and the list carries you
//      downhill. Barrels break loose and roll along the deck at you: jump
//      them (the first comes alone, slowly). Her mainmast, sprung from its
//      step, hangs from the stays and swings over the deck like a pendulum:
//      jump when it's not overhead. She grinds over the other way; then
//      the mast comes down through her deck, leaving a hole to the sea, and
//      a rope from her rigging swings over it. Your SHADOW's new rule: jump
//      into the rope's end and you hang on and swing with it; UP again lets
//      go, flung the way it swings. Seas start breaking over her deck, one
//      side then the other (swing across to the dry side, or hang on over
//      the hole), quicker, and last both sides at once.
//      ...and straight on into MAKE PORT (the crescendo): the song turns for home and his face comes
//      up over the side of the box, huge, the speaking-trumpet at his mouth,
//      and he bellows the order: blasts of sound out of the trumpet's bell,
//      in threes, each an arc with you in it (get out sideways); then, as the
//      song lands on its gong, the last order, MAKE... PORT!, two great rings
//      out of the trumpet across the whole box, each with one gap in it.
//   END: a white flash; the face cracks with light and is gone; out there,
//      the lighthouse goes out; he sags, faint, spent. "...Port... tomorrow."
// Every piece is warned before it can hurt, and it hits at least as hard as
// his ordinary hits (124). Timings are wall seconds (dt / density); a lower density (his
// MERCY rising) drops a line or two and spaces the barrels out.

// (At least as hard as his ordinary hits in this phase, 122: it's his last stand.)
const LAST_DAMAGE = 124;
const LAST_LANES = 14;
const ease01 = (u) => {
  const k = Math.max(0, Math.min(1, u));
  return k * k * (3 - 2 * k);
};

// A gun run out at its port (harmless: the broadside's ports).
defineBulletArt('tarryGun', {
  frames: [art(12, 7, (p) => {
    p.rect(2, 1, 9, 5, 'q');
    p.rect(0, 2, 3, 3, 'q');
    p.line(3, 2, 10, 2, 'Q');
    p.rect(7, 1, 1, 5, 'b');
    p.set(0, 3, 'k');
    p.rect(10, 0, 2, 7, 'h');
  })],
  palette: P,
  radius: 1,
});

// A member of the crew, his arm up to throw (harmless: he stands at the rail
// while his thing blinks in his hand). Second frame: "Aye".
const thrower = (aye) => art(13, 19, (p) => {
  p.rect(4, 13, 5, 4, 'F');
  p.set(4, 17, 'g');
  p.set(8, 17, 'g');
  p.rect(3, 7, 7, 7, 'f');
  p.rect(3, 9, 7, 1, 'c');
  p.rect(3, 12, 7, 1, 'c');
  p.line(3, 8, 1, 12, 'f');
  p.line(9, 8, 11, aye ? 2 : 3, 'f');
  p.ellipse(6.5, 4, 3.2, 3.4, 'f');
  p.set(5, 4, 'e');
  p.set(8, 4, 'e');
  if (aye) p.set(6, 6, 'd');
  p.rect(3, 0, 7, 2, 'n');
});
defineBulletArt('tarryHand', { frames: [thrower(0), thrower(1)], palette: P, radius: 1, frameSeconds: 0.3 });

// What the crew throw: a belaying pin (end over end), a coil of rope (big and
// slow-turning) and a marlinspike (point first).
defineBulletArt('tarryHandPin', {
  frames: [art(11, 5, (p) => { p.rect(0, 1, 3, 3, 'H'); p.rect(3, 2, 6, 1, 'H'); p.rect(8, 1, 3, 3, 'H'); p.line(1, 1, 2, 1, 'l'); p.set(9, 1, 'l'); })],
  palette: P,
  radius: 4,
  spin: 9,
});
defineBulletArt('tarryCoil', {
  frames: [art(13, 13, (p) => {
    p.ring(6, 6, 5.4, 5.4, 'r', 2);
    p.ring(6, 6, 2.6, 2.6, 'R', 1.2);
    p.line(9, 9, 12, 12, 'r');
    p.set(3, 2, 'l');
    p.set(9, 3, 'l');
  })],
  palette: P,
  radius: 5.5,
  spin: 3,
});
defineBulletArt('tarrySpike', {
  frames: [art(14, 7, (p) => {
    p.poly([[13, 3], [4, 1], [4, 5]], 'S');
    p.line(5, 2, 12, 3, 's');
    p.ellipse(2.5, 3, 2.2, 2.2, 'S');
    p.set(2, 3, 'k');
  })],
  palette: P,
  radius: 3.5,
  rotate: true,
});
const THROWN = ['tarryHandPin', 'tarryCoil', 'tarrySpike'];

// A barrel loose on the bar, lighter than the cabin's (it has to read over the dark deck).
defineBulletArt('tarryCask', {
  frames: [art(15, 15, (p) => {
    p.ellipse(7, 7, 6.6, 6.6, 'R');
    p.ellipse(7, 7, 5, 5, 'r');
    p.ring(7, 7, 6.2, 6.2, 'Q', 1);
    p.line(7, 1, 7, 13, 'R');
    p.line(3, 3, 3, 11, 'R');
    p.line(11, 3, 11, 11, 'R');
    p.set(5, 3, 'l');
    p.set(4, 4, 'l');
  })],
  palette: P,
  radius: 6,
  spin: 5,
});

// His face, risen up over the side of the box at the end: huge, pale and
// fading at the edges, hair lifting as if in water, the brows dragged down,
// the eyes blazing, the beard streaming, and the brass speaking-trumpet at
// his mouth, its bell toward you. Drawn at twice its size. (Harmless art: the
// GiantFace below is what hurts.)
const face = (k) => art(48, 52, (p) => {
  const cx = 28;
  const cy = 24;
  // Hair, lifting.
  for (let i = -11; i <= 11; i += 2) {
    for (let y = 0; y < 9; y++) p.set(cx + i + Math.sin(k * 2 + i + y * 0.7) * 1.2, cy - 15 - y, y % 2 ? 'g' : 'w');
  }
  p.ellipse(cx, cy, 15, 17, 'f');
  p.ellipse(cx + 3, cy + 3, 11, 12, 'F', ['f']);
  // Hollows under the cheekbones, a long jaw.
  p.line(cx - 11, cy + 4, cx - 8, cy + 9, 'G');
  p.line(cx + 12, cy + 3, cx + 10, cy + 10, 'G');
  // The brows, dragged down hard.
  p.line(cx - 11, cy - 8, cx - 3, cy - 4, 'D', 2);
  p.line(cx + 11, cy - 8, cx + 3, cy - 4, 'D', 2);
  // The eyes, blazing.
  for (const ex of [cx - 10, cx + 3]) {
    p.rect(ex - 1, cy - 4, 9, 6, 'E');
    p.rect(ex, cy - 3, 7, 4, 'e');
    p.rect(ex + 2 + k, cy - 2, 3, 2, 'w');
  }
  // Tears, still.
  p.line(cx - 8, cy + 3, cx - 8, cy + 7, 'E');
  p.line(cx + 7, cy + 3, cx + 7, cy + 7, 'E');
  // The beard, streaming down.
  for (let i = -6; i <= 6; i++) {
    const len = 7 + (6 - Math.abs(i));
    for (let y = 0; y < len; y++) p.set(cx + i + Math.sin(k * 3 + y * 0.5 + i) * 0.9, cy + 13 + y, y % 2 ? 'g' : 'w');
  }
  // The trumpet at his mouth: a brass cone, its bell out to the left.
  p.poly([[cx - 2, cy + 7], [cx - 2, cy + 12], [3, cy + 22], [3, cy - 2]], 'k');
  p.poly([[cx - 3, cy + 8], [cx - 3, cy + 11], [4, cy + 20], [4, cy]], 'b');
  p.line(cx - 3, cy + 8, 4, cy, 'O');
  p.line(cx - 3, cy + 11, 4, cy + 20, 'B');
  p.ellipse(3, cy + 10, 3, 12, 'k');
  p.ellipse(3, cy + 10, 2, 11, 'B');
  p.ellipse(2, cy + 10, 1, 8, 'k');
  p.rect(10, cy + 3, 2, 13, 'B');
  // His hand round it.
  p.ellipse(cx - 6, cy + 11, 3, 3, 'f');
  p.line(cx - 8, cy + 9, cx - 8, cy + 13, 'F');
});
const FACE_ROWS = [face(0), face(1)];
let FACE_SPRITES = null;
const faceSprites = () => (FACE_SPRITES ??= FACE_ROWS.map((rows) => makeSprite(rows, P)));

// The face itself, as a thing in the box. It comes up over the right side
// (harmless and flickering while it does: the warning), then stands there,
// edging in, and hurts to touch: the head and the trumpet. All from its own
// clock, so a copy stepped ahead knows where it'll be. `bell` is the
// trumpet's mouth, where his blasts come from.
const FACE_SCALE = 3;
class GiantFace {
  constructor({ box, warn = 1.1, life, creep = 12 }) {
    this.right = box.x + box.w;
    this.cy = box.y + box.h / 2 + 2;
    Object.assign(this, { warn, life, creep });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.breakable = false;
  }

  // The left edge of the drawn face (it comes in from further right, and edges in).
  get left() {
    const rise = ease01(this.age / this.warn);
    const after = Math.max(0, this.age - this.warn);
    return this.right - 40 - 28 * FACE_SCALE + (1 - rise) * 70 - Math.min(this.creep, after * (this.creep / Math.max(0.1, this.life)));
  }

  get top() {
    return this.cy - 26 * FACE_SCALE;
  }

  get bell() {
    return { x: this.left + 3 * FACE_SCALE, y: this.top + 34 * FACE_SCALE };
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.9;
  }

  edgeDistance(x, y) {
    if (!this.active) return Infinity;
    const L = this.left;
    const T = this.top;
    const head = Math.hypot(x - (L + 28 * FACE_SCALE), y - (T + 24 * FACE_SCALE)) - 15 * FACE_SCALE;
    // The trumpet: a cone from his mouth to its bell.
    const ax = L + 26 * FACE_SCALE;
    const ay = T + 34 * FACE_SCALE;
    const bx = L + 3 * FACE_SCALE;
    const by = ay;
    const u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    const r = (2.5 + u * 9) * FACE_SCALE;
    const cone = Math.hypot(x - (ax + (bx - ax) * u), y - (ay + (by - ay) * u)) - r;
    return Math.min(head, cone);
  }

  draw(ctx) {
    const frames = faceSprites();
    const frame = frames[Math.floor(this.age / 0.22) % frames.length];
    const over = this.age - (this.warn + this.life);
    ctx.save();
    if (this.age < this.warn) ctx.globalAlpha = (Math.floor(this.age * 10) % 2 ? 0.35 : 0.65) * ease01(this.age / 0.4);
    else if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.9);
    ctx.imageSmoothingEnabled = false;
    const shake = this.age > this.warn ? Math.round(Math.sin(this.age * 50) * 0.8) : 0;
    ctx.drawImage(frame, Math.round(this.left) + shake, Math.round(this.top), frame.width * FACE_SCALE, frame.height * FACE_SCALE);
    // Spent: light cracks out through it.
    if (over > 0) {
      ctx.globalAlpha = Math.max(0, 1 - over / 0.9);
      ctx.strokeStyle = '#f4fff0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const L = this.left;
      const T = this.top;
      for (let i = 0; i < 7; i++) {
        let px = L + 28 * FACE_SCALE;
        let py = T + 24 * FACE_SCALE;
        ctx.moveTo(px, py);
        for (let j = 0; j < 4; j++) {
          const a = (i / 7) * TAU + j * 0.4;
          px += Math.cos(a) * (9 + over * 50);
          py += Math.sin(a) * (9 + over * 50);
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

// The chalk on the deck: a dashed line down each lane the guns will fire on.
class Chalk {
  constructor({ box, ys, life }) {
    this.x0 = box.x;
    this.x1 = box.x + box.w;
    this.ys = ys;
    this.life = life;
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.life + 0.3;
  }

  edgeDistance() {
    return Infinity;
  }

  draw(ctx) {
    const fade = Math.max(0, Math.min(1, this.age / 0.2, (this.life + 0.3 - this.age) / 0.3));
    ctx.save();
    ctx.globalAlpha = fade * (Math.floor(this.age * 6) % 2 ? 0.3 : 0.45);
    ctx.strokeStyle = '#e8f0e8';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    for (const y of this.ys) {
      ctx.beginPath();
      ctx.moveTo(this.x0 + 9, y + 0.5);
      ctx.lineTo(this.x1 - 12, y + 0.5);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // A chalk cross at the far end of each.
    for (const y of this.ys) {
      ctx.beginPath();
      ctx.moveTo(this.x0 + 3, y - 2);
      ctx.lineTo(this.x0 + 7, y + 2);
      ctx.moveTo(this.x0 + 7, y - 2);
      ctx.lineTo(this.x0 + 3, y + 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Her mainmast on the bar, sprung from its step: it hangs from the stays
// above the box and swings over the deck like a pendulum, its heel (iron-
// banded, the broken tenon still on it) passing a little above the deck. You
// stand under it safely; jump into it and it hurts. It warns first (faint,
// its swing dotted), and works out where it is from its own clock.
class HangingMast {
  constructor({ px, py, length, period, start, warn, swing }) {
    Object.assign(this, { px, py, length, period, start, warn, swing });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.breakable = false;
  }

  // Its swing from hanging straight down (radians, + to the right).
  lean(age = this.age) {
    const t = Math.max(0, age - this.warn);
    return this.start * Math.cos((t / this.period) * TAU);
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.swing;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.swing + 0.35;
  }

  edgeDistance(x, y) {
    if (!this.active) return Infinity;
    const a = this.lean();
    const dx = -Math.sin(a);
    const dy = Math.cos(a);
    const along = Math.max(0, Math.min(this.length, (x - this.px) * dx + (y - this.py) * dy));
    return Math.hypot(x - (this.px + dx * along), y - (this.py + dy * along)) - 3.2;
  }

  drawMast(ctx, a) {
    ctx.save();
    ctx.translate(this.px, this.py);
    ctx.rotate(a);
    const L = this.length;
    // The stays it hangs from, up out of sight.
    ctx.strokeStyle = '#7a6234';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(-26, -40);
    ctx.moveTo(1, 0);
    ctx.lineTo(26, -40);
    ctx.stroke();
    // The pole.
    ctx.fillStyle = '#101a1c';
    ctx.fillRect(-4, 0, 8, L);
    ctx.fillStyle = '#7a6048';
    ctx.fillRect(-3, 0, 6, L - 1);
    ctx.fillStyle = '#a8865a';
    ctx.fillRect(-3, 0, 2, L - 1);
    ctx.fillStyle = '#303034';
    for (let d = 14; d < L - 4; d += 16) ctx.fillRect(-4, d, 8, 1);
    // The heel: a heavy iron band, and the broken tenon.
    ctx.fillStyle = '#303034';
    ctx.fillRect(-5, L - 7, 10, 4);
    ctx.fillStyle = '#6a6a74';
    ctx.fillRect(-5, L - 7, 10, 1);
    ctx.fillStyle = '#4a3a30';
    ctx.fillRect(-2, L - 2, 4, 3);
    ctx.fillStyle = '#c8d8d0';
    ctx.fillRect(-1, L + 1, 1, 1);
    ctx.fillRect(1, L, 1, 2);
    // A torn rope end, trailing.
    ctx.strokeStyle = '#b49c68';
    ctx.beginPath();
    ctx.moveTo(3, L - 12);
    ctx.quadraticCurveTo(10, L - 6, 6 + Math.sin(this.age * 6) * 2, L + 2);
    ctx.stroke();
    ctx.restore();
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.55;
      ctx.strokeStyle = '#d8e2e4';
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(this.px, this.py, this.length, Math.PI / 2 - Math.abs(this.start) - 0.1, Math.PI / 2 + Math.abs(this.start) + 0.1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha *= 0.7;
      this.drawMast(ctx, this.lean(0));
      ctx.restore();
      return;
    }
    const over = this.age - (this.warn + this.swing);
    if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.35);
    this.drawMast(ctx, this.lean());
    ctx.restore();
  }
}

// THE BAR: her deck (soul.mover while it lasts), and the rigging over it.
// Your SHADOW is HEAVY: it falls to the deck, walks left and right, and UP
// jumps (let go early for a hop); the list carries it downhill. When the
// mast comes down through her deck, the hole it leaves goes down to the sea,
// and a rope from her rigging swings over it: jump into its end and you hang
// on and swing with it (the waves breaking over her deck can't reach you
// there); press UP again to let go, flung the way it was swinging. Fall in
// the hole and the sea throws you back up (and hurts). It moves by the same
// rules for the dodging bot's copies (simState, advance), as Madam
// Fairweather's deck does.
const DECK_WALK = 72;
const DECK_JUMP = 168;
const DECK_GRAVITY = 430;
const DECK_SLIDE = 16;
// Her deck stands this far above the box's bottom (the sea is under it).
const DECK_ABOVE = 14;
const SEA_THROW = 250;
const ROPE_GRAB = 11;

// A rope from her rigging, swinging over a hole in the deck. It swings on
// the deck's clock (`t`), so the deck and the dodging bot's copies agree
// where its end is.
class Rope {
  constructor({ deck, px, py, length, amp, period, from, warn = 0.9 }) {
    Object.assign(this, { deck, px, py, length, amp, period, from, warn });
    this.dmg = null;
    this.grazed = false;
    this.breakable = false;
  }

  angleAt(t) {
    return this.amp * Math.sin(((t - this.from) / this.period) * TAU);
  }

  live(t) {
    return t >= this.from;
  }

  tip(t) {
    const a = this.angleAt(t);
    return { x: this.px + Math.sin(a) * this.length, y: this.py + Math.cos(a) * this.length };
  }

  // How fast its end is going (px a second).
  speed(t) {
    const a = this.angleAt(t);
    const w = this.amp * Math.cos(((t - this.from) / this.period) * TAU) * (TAU / this.period);
    return { x: Math.cos(a) * this.length * w, y: -Math.sin(a) * this.length * w };
  }

  update() {}

  isGone() {
    return this.deck.done;
  }

  edgeDistance() {
    return Infinity;
  }

  draw(ctx) {
    const t = this.deck.t;
    if (t < this.from - this.warn) return;
    ctx.save();
    if (t < this.from) {
      // Coming down out of the rigging: its swing dotted.
      ctx.globalAlpha = Math.floor(t * 10) % 2 ? 0.3 : 0.6;
      ctx.strokeStyle = '#e8d8a8';
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(this.px, this.py, this.length, Math.PI / 2 - this.amp, Math.PI / 2 + this.amp);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // The yard it hangs from, caught across the stays, the stays running up out of sight.
    ctx.strokeStyle = '#7a6234';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.px - 26, this.py - 2);
    ctx.lineTo(this.px - 60, this.py - 140);
    ctx.moveTo(this.px + 26, this.py + 2);
    ctx.lineTo(this.px + 60, this.py - 140);
    ctx.stroke();
    ctx.save();
    ctx.translate(this.px, this.py);
    ctx.rotate(0.06);
    ctx.fillStyle = '#101a1c';
    ctx.fillRect(-30, -3, 60, 6);
    ctx.fillStyle = '#7a6048';
    ctx.fillRect(-29, -2, 58, 4);
    ctx.fillStyle = '#a8865a';
    ctx.fillRect(-29, -2, 58, 1);
    ctx.fillStyle = '#c8d8d0';
    ctx.fillRect(-24, 2, 18, 2);
    ctx.fillRect(8, 2, 14, 3);
    ctx.restore();
    const end = this.tip(Math.max(t, this.from));
    ctx.strokeStyle = '#101a1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.px, this.py);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.strokeStyle = '#c8a870';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // The knot at its end, the thing to catch.
    ctx.fillStyle = '#101a1c';
    ctx.fillRect(Math.round(end.x) - 3, Math.round(end.y) - 3, 6, 7);
    ctx.fillStyle = '#e8d8a8';
    ctx.fillRect(Math.round(end.x) - 2, Math.round(end.y) - 2, 4, 5);
    ctx.fillStyle = '#7a6234';
    ctx.fillRect(Math.round(end.x) - 2, Math.round(end.y), 4, 1);
    // A ring round it while you could catch it.
    if (t >= this.from) {
      ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 9);
      ctx.strokeStyle = '#f4fff0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(end.x, end.y - 0.5, ROPE_GRAB - 2, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
}

class HeavyDeck {
  constructor({ box, slopeAt }) {
    this.slopeAt = slopeAt;
    this.t = 0;
    this.done = false;
    this.deckY = box.y + box.h - DECK_ABOVE;
    // Holes in her deck: { x0, x1, from } (from: when it opens, on the deck's clock).
    this.holes = [];
    this.ropes = [];
  }

  holeAt(x, t) {
    return this.holes.find((h) => t >= h.from && x > h.x0 && x < h.x1) ?? null;
  }

  stateFor(soul) {
    return {
      x: soul.x, y: soul.y, vy: soul.deckVy ?? 0, vx: soul.deckVx ?? 0, t: this.t,
      rope: soul.deckRope ?? null, up: soul.deckUp ?? false, cool: soul.deckCool ?? 0,
    };
  }

  advance(st, dir, focus, dt, box) {
    st.t += dt;
    st.cool = Math.max(0, st.cool - dt);
    const up = dir[1] < -0.3;
    const fresh = up && !st.up;
    st.up = up;
    const stand = this.deckY - 5;
    // Hanging on a rope: you go where its end goes, till you let go.
    if (st.rope) {
      const end = st.rope.tip(st.t);
      st.x = end.x;
      st.y = end.y - 1;
      if (fresh) {
        const v = st.rope.speed(st.t);
        st.vx = v.x;
        st.vy = Math.min(v.y, 0) - 70;
        st.rope = null;
        st.cool = 0.35;
      }
      return st;
    }
    st.x += (dir[0] * DECK_WALK + st.vx) * dt + this.slopeAt(st.t) * DECK_SLIDE * dt;
    st.vx *= Math.max(0, 1 - 1.6 * dt);
    const was = st.y;
    const overHole = this.holeAt(st.x, st.t);
    if (!overHole && st.y >= stand - 0.5 && up) st.vy = -DECK_JUMP;
    if (!up && st.vy < -DECK_JUMP * 0.45 && !(st.vx && st.cool > 0)) st.vy = -DECK_JUMP * 0.45;
    st.vy += DECK_GRAVITY * dt;
    st.y += st.vy * dt;
    if (!overHole && st.y >= stand && was <= stand + 2) {
      st.y = stand;
      st.vy = 0;
      st.vx = 0;
    }
    // Down in a hole: the deck's edges are walls, and the sea throws you back up.
    if (st.y > stand + 2) {
      const hole = this.holes.find((h) => st.t >= h.from && st.x > h.x0 - 6 && st.x < h.x1 + 6);
      if (hole) st.x = Math.min(Math.max(st.x, hole.x0 + 3), hole.x1 - 3);
      else st.y = stand;
    }
    const sea = box.y + box.h - 5;
    if (st.y >= sea) {
      st.y = sea;
      st.vy = -SEA_THROW;
    }
    if (st.y < box.y + 5) {
      st.y = box.y + 5;
      st.vy = 0;
    }
    st.x = Math.min(Math.max(st.x, box.x + 5), box.x + box.w - 5);
    // Catch a rope's end as you go past it.
    if (st.cool <= 0) {
      for (const rope of this.ropes) {
        if (!rope.live(st.t)) continue;
        const end = rope.tip(st.t);
        if (Math.hypot(st.x - end.x, st.y - (end.y - 1)) < ROPE_GRAB) {
          st.rope = rope;
          st.vx = 0;
          st.vy = 0;
          break;
        }
      }
    }
    return st;
  }

  update(soul, dt, input, box) {
    const ax = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const up = input.isDown('up') || input.isDown('jump');
    soul.focused = false;
    const st = this.stateFor(soul);
    this.t += dt;
    this.advance(st, [ax, up ? -1 : 0], false, dt, box);
    soul.x = st.x;
    soul.y = st.y;
    soul.deckVy = st.vy;
    soul.deckVx = st.vx;
    soul.deckRope = st.rope;
    soul.deckUp = st.up;
    soul.deckCool = st.cool;
  }

  simState(soul) {
    return this.stateFor(soul);
  }
}

// Her deck itself, drawn under everything: planks, and through each hole the
// sea heaving below. Down in a hole, the sea hurts (`edgeDistance`), and the
// deck throws you back up (above).
class DeckPlanks {
  constructor({ deck, box, dmg }) {
    this.deck = deck;
    this.x0 = box.x;
    this.x1 = box.x + box.w;
    this.bottom = box.y + box.h;
    this.dmg = dmg;
    this.grazed = false;
    this.breakable = false;
    // (Its own clock, kept with the deck's, so a copy stepped ahead knows when a hole opens.)
    this.age = deck.t;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.deck.done;
  }

  edgeDistance(x, y) {
    const t = this.age;
    if (y < this.bottom - 7) return Infinity;
    return this.deck.holes.some((h) => t >= h.from && x > h.x0 && x < h.x1) ? 0 : Infinity;
  }

  draw(ctx) {
    const { deck } = this;
    const t = deck.t;
    const y = deck.deckY;
    ctx.save();
    // The sea under her.
    ctx.fillStyle = '#0e3a34';
    ctx.fillRect(this.x0, y + 2, this.x1 - this.x0, this.bottom - y);
    ctx.fillStyle = '#d8f4ec';
    for (let x = this.x0; x < this.x1; x += 3) if (Math.sin(x * 0.2 + t * 5) > 0.7) ctx.fillRect(x, this.bottom - 6 + Math.round(Math.sin(x * 0.1 + t * 3) * 2), 2, 1);
    // The planks, broken off round each hole.
    const solid = (x) => !deck.holes.some((h) => t >= h.from && x >= h.x0 && x < h.x1);
    for (let x = this.x0; x < this.x1; x += 2) {
      if (!solid(x)) continue;
      ctx.fillStyle = '#101a1c';
      ctx.fillRect(x, y - 1, 2, 5);
      ctx.fillStyle = (Math.floor((x - this.x0) / 22) % 2) ? '#6a5236' : '#7a6044';
      ctx.fillRect(x, y, 2, 3);
      if ((x - this.x0) % 22 === 0) {
        ctx.fillStyle = '#3a2a1c';
        ctx.fillRect(x, y, 1, 3);
      }
    }
    // A hole about to open: its planks cracking and blinking.
    for (const h of deck.holes) {
      if (t >= h.from || t < h.from - h.warn) continue;
      ctx.globalAlpha = Math.floor(t * 10) % 2 ? 0.35 : 0.85;
      ctx.fillStyle = '#f4fff0';
      for (let x = h.x0; x < h.x1; x += 6) ctx.fillRect(x + ((x * 7) % 4), y + ((x * 3) % 3), 3, 1);
      ctx.strokeStyle = '#f4fff0';
      ctx.setLineDash([2, 2]);
      ctx.strokeRect(h.x0 + 0.5, y - 2.5, h.x1 - h.x0 - 1, 6);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}

// A sea breaking over one side of her deck: the foam blinks along the planks
// first (the warning), then green water stands up over that side, a little
// higher than you can stand, and runs off. Hanging on the rope over the hole,
// you're above it.
class DeckWave {
  constructor({ x0, x1, deckY, warn = 1.1, life = 0.85, height = 22 }) {
    Object.assign(this, { x0, x1, deckY, warn, life, height });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.breakable = false;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  // How high it stands now (it surges up, then falls).
  rise() {
    const k = (this.age - this.warn) / this.life;
    if (k < 0 || k > 1) return 0;
    return this.height * Math.min(1, k * 5, (1 - k) * 2.5);
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.2;
  }

  edgeDistance(x, y) {
    if (!this.active) return Infinity;
    const top = this.deckY - this.rise();
    const dx = Math.max(this.x0 - x, x - this.x1, 0);
    const dy = Math.max(top - y, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const t = this.age;
    ctx.save();
    if (t < this.warn) {
      // Foam running along the planks, and a dotted line where it will stand.
      ctx.globalAlpha = Math.floor(t * 10) % 2 ? 0.35 : 0.8;
      ctx.fillStyle = '#d8f4ec';
      for (let x = this.x0; x < this.x1; x += 4) ctx.fillRect(x, this.deckY - 2 - ((x * 5) % 3), 2, 1);
      ctx.strokeStyle = '#9ae0c8';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(this.x0, this.deckY - this.height + 0.5);
      ctx.lineTo(this.x1, this.deckY - this.height + 0.5);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const top = this.deckY - this.rise();
    ctx.fillStyle = 'rgba(24, 92, 80, 0.85)';
    ctx.beginPath();
    ctx.moveTo(this.x0, this.deckY + 2);
    for (let x = this.x0; x <= this.x1; x += 3) ctx.lineTo(x, top + Math.sin(x * 0.15 + t * 14) * 1.5);
    ctx.lineTo(this.x1, this.deckY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8fff8';
    for (let x = this.x0; x <= this.x1; x += 3) ctx.fillRect(x, Math.round(top + Math.sin(x * 0.15 + t * 14) * 1.5) - 1, 2, 2);
    ctx.restore();
  }
}

// The timetable, in wall seconds. The song slams into MAKE PORT (F) at SLAM,
// and turns for home (R) at CRESC, fourteen of its bars later, so its gong
// lands on the last order (R's gong is five bars in).
const BAR_SECONDS = (60 / 144) * 4;
const LAST = {
  slam: 0.45,
  // (From the second page on, only one lane is left clear; they turn faster.)
  // (Trimmed 22 November 2026 (draft), 47 s to about 37: four pages not eight, three waves of
  // hands not six, and the song's MAKE PORT plays through once, not once and a half.)
  pages: [2.0, 3.5, 4.9, 6.2],
  fireAfter: [1.1, 1.0, 1.0, 0.9],
  ripple: 0.07,
  ball: 124,
  hands: 8.2,
  // (Two lines at once, from two sides: the way through is where their gaps cross.)
  waves: [[0.3, ['top']], [1.7, ['right']], [3.2, ['top', 'right']]],
  handWarn: 0.75,
  throw: 88,
  throwSide: 110,
  bar: 14.4,
  flip: 3.4,
  // (When the mast comes down through her deck, seconds into THE BAR. Draft, 23 Nov 2026: 4.3
  // before; at 4.38 it lands on the downbeat of bar 12 of MAKE PORT.)
  crash: 4.38,
};
// The song: MAKE PORT (16 bars) from the slam, once, and then home (R) at its end, so R's gong is the last order.
LAST.again = LAST.slam + BAR_SECONDS * 16;
LAST.cresc = LAST.again;
LAST.gong = LAST.cresc + BAR_SECONDS * 5;
LAST.close = LAST.gong + 0.7;
LAST.end = LAST.gong + 2.0;

// The box tears out to the whole stage, edge to edge (it was 80 square).
const WIDE = { x: 3, y: 3, w: 314, h: 158 };

function lastOrders(box, density, { Shot, rand, clamp }) {
  const home = { x: box.x, y: box.y, w: box.w, h: box.h };
  // His MERCY rising thins it a little: a line or two fewer, the barrels further apart.
  const gentler = density < 0.8;
  const words = (key, i = 0) => textFile('enemies/captain_tarry.txt')[key]?.[i] ?? null;
  let now = 0;
  let live = null;
  const hurts = (bullet) => {
    bullet.dmg = LAST_DAMAGE;
    live.push(bullet);
    return bullet;
  };
  const shows = (bullet) => {
    live.push(bullet);
    return bullet;
  };
  const laneY = (i) => box.y + 5 + i * (box.h - 10) / (LAST_LANES - 1);
  const plan = [];
  const at = (time, fn) => plan.push({ time, fn });
  let lastGap = -1;

  // What the stage reads (tarryStage.js).
  const fin = {
    t: 0, dark: 0, tear: 0, loom: 1, glow: 0, shake: 0, flash: 0, bolt: 0, boltAt: 0, lamp: 1,
    crew: 0, ayeAt: -9, sea: 0, arena: 0, ghost: 1, sag: 0, spent: 0, cracks: 0, say: null, sayAt: 0, card: null, cardAt: 0, page: null,
  };
  const kick = (shake, flash = 0, rgb = null) => {
    fin.shake = Math.max(fin.shake, shake);
    if (flash) {
      fin.flash = Math.max(fin.flash, flash);
      fin.flashRgb = rgb;
    }
  };
  const bolt = () => {
    fin.bolt = 1;
    fin.boltAt = now;
  };
  const card = (i) => {
    fin.card = words('finale_cards', i);
    fin.cardAt = now;
  };
  let hintUntil = 0;
  const hint = (i) => {
    const line = words('finale_hints', i);
    if (line) box.hint = line;
    hintUntil = now + 3.2;
  };
  // The music: stopped dead for a breath, then slammed into its climax; and turned for home for the last order.
  // (draft) His stinger in the silence: a cannon fired close, two bells (finaleSounds.js).
  at(0, () => { music.play(null); sfx('stingTarry'); });
  at(LAST.slam, () => music.play('ghostCaptainBattle', null, 'F'));
  at(LAST.cresc, () => music.play('ghostCaptainBattle', null, 'R'));

  // --- OPENING ---
  at(0.05, () => {
    fin.say = words('finale foe');
    fin.sayAt = now;
    sfx('creak');
  });
  at(LAST.slam, () => {
    bolt();
    kick(3, 0.85);
    sfx('boom');
    sfx('crumble');
  });

  // --- 1. PORT TOMORROW ---
  at(1.6, () => {
    fin.say = null;
    card(0);
    hint(0);
  });
  at(1.7, () => {
    for (let i = 0; i < LAST_LANES; i++) {
      shows(new Shot({ x: box.x + box.w - 5, y: laneY(i), harmless: true, warn: 0.3, life: LAST.hands - 1.1, art: 'tarryGun' }));
    }
  });
  LAST.pages.forEach((page, k) => {
    at(page, (soul) => {
      const mine = clamp(Math.round((soul.y - laneY(0)) / (laneY(1) - laneY(0))), 0, LAST_LANES - 1);
      // Lanes left clear: two on the first page, one after; two or three lanes off yours.
      const wide = k < 1 ? 1 : 0;
      const off = (g) => (mine < g ? g - mine : mine > g + wide ? mine - g - wide : 0);
      const options = [];
      for (let g = 0; g <= LAST_LANES - 1 - wide; g++) if (off(g) >= 2 && off(g) <= 5 && g !== lastGap) options.push(g);
      if (!options.length) for (let g = 0; g <= LAST_LANES - 1 - wide; g++) if (off(g) >= 1) options.push(g);
      const gap = options[Math.min(options.length - 1, Math.floor(rand(0, options.length)))];
      lastGap = gap;
      const fires = [];
      for (let i = 0; i < LAST_LANES; i++) fires.push(i < gap || i > gap + wide);
      fin.page = { at: now, rows: fires, last: fin.page?.rows ?? null, alpha: 1 };
      sfx('whoosh');
      const firing = fires.map((f, i) => (f ? i : -1)).filter((i) => i >= 0);
      const after = LAST.fireAfter[k];
      shows(new Chalk({ box, ys: firing.map(laneY), life: after + firing.length * LAST.ripple + 0.3 }));
      // The ripple: down the side on one page, up it on the next.
      const order = k % 2 ? [...firing].reverse() : firing;
      order.forEach((i, n) => {
        const w = after + n * LAST.ripple;
        const y = laneY(i);
        shows(new Shot({ x: box.x + box.w - 12, y, harmless: true, warn: w, life: 0, art: 'tarryMatch' }));
        hurts(new Shot({ x: box.x + box.w + 8, y, vx: -LAST.ball, warn: w, life: 2.4, art: 'tarryBall' }));
        shows(new Shot({ x: box.x + box.w - 14, y, vx: -7, harmless: true, warn: w, life: 1.1, art: 'tarrySmoke' }));
        shows(new Shot({ x: box.x + box.w - 12, y, harmless: true, warn: w, life: 0.12, art: 'tarryFlash' }));
      });
    });
    at(page + LAST.fireAfter[k], () => {
      sfx('boom');
      kick(1.6, 0.12, '255, 214, 140');
    });
  });

  // --- 2. ALL HANDS ---
  at(LAST.hands - 0.4, () => {
    card(1);
    hint(1);
    sfx('creak');
  });
  // A line of the crew (or two at once) along the box's edges, throwing.
  const throwLines = (sides, wave, soul, maxX = Infinity) => sides.forEach((side) => {
      const sideways = side === 'right' || side === 'left';
      const slots = sideways ? 12 : 24;
      const span = sideways ? box.h : box.w;
      const origin = sideways ? box.y : box.x;
      const step = span / slots;
      const mine = clamp(Math.floor(((sideways ? soul.y : soul.x) - origin) / step), 0, slots - 1);
      // The one who doesn't throw: one to three places off yours (one or two
      // when two lines throw at once: the way through is where their two gaps cross).
      const far = sides.length > 1 ? 3 : 4;
      const options = [];
      // (Never a gap you can't get to: under his face, in MAKE PORT.)
      const open = (s) => sideways || origin + step * (s + 0.5) < maxX;
      for (let s = 0; s < slots; s++) if (Math.abs(s - mine) >= 1 && Math.abs(s - mine) <= far && open(s)) options.push(s);
      if (!options.length) for (let s = 0; s < slots; s++) if (s !== mine && open(s)) options.push(s);
      const gap = options[Math.min(options.length - 1, Math.floor(rand(0, options.length)))];
      const v = sideways ? LAST.throwSide : LAST.throw;
      for (let i = 0; i < slots; i++) {
        if (i === gap) continue;
        const pos = origin + step * (i + 0.5);
        const where = {
          top: { cx: pos, cy: box.y + 8, x: pos, y: box.y + 4, vx: 0, vy: v },
          bottom: { cx: pos, cy: box.y + box.h - 9, x: pos, y: box.y + box.h - 4, vx: 0, vy: -v },
          right: { cx: box.x + box.w - 6, cy: pos, x: box.x + box.w - 4, y: pos, vx: -v, vy: 0 },
          left: { cx: box.x + 6, cy: pos, x: box.x + 4, y: pos, vx: v, vy: 0 },
        }[side];
        shows(new Shot({ x: where.cx, y: where.cy, harmless: true, warn: LAST.handWarn, life: 0.4, art: 'tarryHand' }));
        hurts(new Shot({ x: where.x, y: where.y, vx: where.vx, vy: where.vy, warn: LAST.handWarn, life: 3.4, art: THROWN[(i + wave) % 3] }));
      }
  });
  LAST.waves.forEach(([when, sides], wave) => {
    if (gentler && (wave === 2 || wave === LAST.waves.length - 1)) return;
    at(LAST.hands + when, (soul) => throwLines(sides, wave, soul));
    // "Aye, Captain!": the crew on the wall salute as they throw.
    at(LAST.hands + when + LAST.handWarn, () => {
      fin.ayeAt = now;
      sfx('whoosh');
      kick(0.8);
    });
  });

  // --- 3. SHE'S ON THE BAR ---
  // Her deck heaves and your SHADOW turns HEAVY: jump the barrels, under the
  // swinging mast. Then the mast comes down through her deck, a rope from the
  // rigging swings over the hole it leaves, and the seas start breaking over
  // her, one side then the other: swing across to the dry side (or hang on
  // over the hole), and at the last, both sides at once.
  const B = LAST.bar;
  const barLength = LAST.cresc - 0.25 - B;
  // The deck's list (radians, + is down to the right): the lurch onto the bar,
  // the grind over the other way, and level again at the end; a shudder after
  // each lurch and a slow roll on top.
  const listAt = (s) => {
    if (s < 0 || s > barLength) return 0;
    let a;
    if (s < 0.35) a = 0.14 * ease01(s / 0.35);
    else if (s < LAST.flip) a = 0.14 - 0.04 * ease01((s - 0.35) / 0.55);
    else if (s < LAST.flip + 0.5) a = 0.1 - 0.23 * ease01((s - LAST.flip) / 0.5);
    else a = -0.13 + 0.03 * ease01((s - LAST.flip - 0.5) / 0.5);
    // (Once she's broken her back on the bar, she lies nearly level.)
    a *= 1 - 0.6 * ease01((s - LAST.crash) / 0.8);
    a *= 1 - ease01((s - (barLength - 0.5)) / 0.45);
    const since = s < LAST.flip ? s : s < LAST.crash ? s - LAST.flip : s - LAST.crash;
    return a + 0.018 * Math.sin(since * 38) * Math.exp(-since * 4) + 0.012 * Math.sin(s * 2.1);
  };
  let deck = null;
  const casks = [];
  const cx = WIDE.x + WIDE.w / 2;
  const HOLE_HALF = 38;
  at(B - 0.2, () => {
    card(2);
    hint(2);
  });
  at(B, (soul) => {
    sfx('crumble');
    sfx('boom');
    kick(3.2, 0.3, '200, 240, 230');
    bolt();
    // Your SHADOW turns HEAVY, on her deck.
    deck = new HeavyDeck({ box, slopeAt: (t) => listAt(t) / 0.1 });
    live.unshift(new DeckPlanks({ deck, box, dmg: LAST_DAMAGE }));
    soul.mover = deck;
    soul.deckVy = 0;
    soul.deckVx = 0;
    soul.deckRope = null;
    soul.deckCool = 0;
    soul.mode = SOUL_MODES.heavy;
    soul.modeName = 'heavy';
    soul.modeFlash = 0.4;
  });
  at(B + LAST.flip, () => {
    sfx('crumble');
    kick(2.6);
  });
  at(B + 0.6, (soul) => {
    // It starts out on the far side from you, and comes over.
    hurts(new HangingMast({ px: cx, py: box.y - 70, length: box.h + 70 - DECK_ABOVE - 5 - 19, period: 2.8, start: soul.x < cx ? 0.56 : -0.56, warn: 1.0, swing: LAST.crash - 1.6 }));
    sfx('creak');
  });
  // The barrels: the first alone and slow, to learn the jump on; then more,
  // quicker, now and then two close together, or a little round shot (a hop clears it).
  const rollCask = (x, dir, speed, small = false) => {
    const y = deck.deckY - (small ? 4 : 6.5);
    casks.push(hurts(new Shot({ x, y, vx: dir * speed, warn: 0.8, life: 5.5, art: small ? 'tarryRolling' : 'tarryCask' })));
  };
  const rolls = [{ s: 0.9, speed: 62 }, { s: 2.0, speed: 92 }, { s: 2.65, speed: 96 }, { s: 3.3, speed: 100 }, { s: 3.95, speed: 104 }];
  rolls.forEach(({ s, speed }, n) => {
    if (gentler && n === 3) return;
    at(B + s, () => {
      if (!deck) return;
      // Downhill is the way the deck lies when it lets go.
      const down = listAt(s + 0.8) >= 0 ? 1 : -1;
      const x = down > 0 ? box.x + 7 : box.x + box.w - 7;
      rollCask(x, down, speed, n === 3);
      // Now and then a second, close behind (a long jump clears both).
      if (n === 2 || n === 4) rollCask(x - down * 14, down, speed);
      sfx('thud');
    });
  });
  // The mast comes down through her deck: the hole it leaves (cracking first),
  // and a rope from her rigging over it.
  at(B + LAST.crash, () => {
    if (!deck) return;
    sfx('crumble');
    sfx('boom');
    kick(3.4, 0.45, '240, 255, 248');
    deck.holes.push({ x0: cx - HOLE_HALF, x1: cx + HOLE_HALF, from: LAST.crash + 1.0, warn: 1.0 });
    // (It hangs from her mainyard, come down with the mast and caught in the stays above the hole.)
    const py = deck.deckY - 112;
    deck.ropes.push(live[live.push(new Rope({ deck, px: cx, py, length: 100, amp: 0.6, period: 2.1, from: LAST.crash + 1.3 })) - 1]);
    hint(4);
  });
  // The seas breaking over her: your side first (time to learn the rope), then
  // the other, then yours again, quicker; and last both at once.
  const seas = [
    { s: LAST.crash + 1.4, warn: 1.8, side: 'mine' },
    { s: LAST.crash + 3.6, warn: 1.4, side: 'other' },
    { s: LAST.crash + 5.2, warn: 1.3, side: 'mine' },
    { s: LAST.crash + 5.8, warn: 1.5, side: 'both' },
  ];
  let lastSide = 1;
  seas.forEach(({ s, warn, side }, n) => {
    if (gentler && n === 2) return;
    at(B + s, (soul) => {
      if (!deck) return;
      const mine = soul.x < cx ? -1 : 1;
      const sides = side === 'both' ? [-1, 1] : side === 'mine' ? [mine] : [-lastSide];
      lastSide = sides[0];
      for (const dir of sides) {
        const x0 = dir < 0 ? box.x : cx + HOLE_HALF;
        const x1 = dir < 0 ? cx - HOLE_HALF : box.x + box.w;
        hurts(new DeckWave({ x0, x1, deckY: deck.deckY, warn, height: 13, life: 1.15 }));
      }
      sfx('splash');
      kick(1.4);
    });
    at(B + s + warn, () => {
      sfx('boom');
      kick(2.2, 0.15, '200, 240, 230');
    });
  });
  // Casks still breaking loose off the far walls between seas, rolling for the hole.
  for (const s of [LAST.crash + 2.2, LAST.crash + 4.2, LAST.crash + 5.6]) {
    at(B + s, (soul) => {
      if (!deck) return;
      const fromLeft = soul.x < cx;
      rollCask(fromLeft ? box.x + 7 : box.x + box.w - 7, fromLeft ? 1 : -1, 88);
      sfx('thud');
    });
  }
  at(B + barLength, (soul) => {
    // Off the bar: your own SHADOW again.
    if (soul.mover === deck) soul.mover = null;
    soul.deckRope = null;
    soul.mode = SOUL_MODES.normal;
    soul.modeName = 'normal';
    soul.modeFlash = 0.4;
    if (deck) deck.done = true;
    deck = null;
  });

  // --- 4. MAKE PORT ---
  const C = LAST.cresc;
  let giant = null;
  at(C - 0.1, () => {
    card(3);
    hint(3);
    bolt();
    kick(3, 0.5);
    sfx('boom');
  });
  at(C, () => {
    giant = shows(new GiantFace({ box, warn: 1.1, life: LAST.gong - C - 1.1 + 0.15, creep: 26 }));
    giant.dmg = LAST_DAMAGE;
  });
  // Every order at once: between his blasts the crew throw once more, from above and below.
  for (const [b, side] of [[2.8, 'top'], [4.5, 'bottom']]) {
    if (gentler && side === 'bottom') continue;
    at(C + b, (soul) => throwLines([side], 7, soul, giant ? giant.left + 6 : Infinity));
    at(C + b + LAST.handWarn, () => sfx('whoosh'));
  }
  // The blasts: arcs out of the trumpet's bell, aimed at you, in threes (quick, quick, quick, rest).
  const blasts = [1.5, 1.95, 2.4, 3.5, 3.9, 4.3, 4.95, 5.3];
  for (const b of blasts) {
    at(C + b, (soul) => {
      if (!giant) return;
      const { x, y } = giant.bell;
      const a = Math.atan2(soul.y - y, soul.x - x);
      const width = 0.6;
      hurts(new Toll({ x, y, r: 3, grow: 112, thick: 4, life: 2.6, warn: 0.55, gaps: [{ angle: a + Math.PI, width: TAU - width * 2 }], color: '#f6e29a', glow: '#c8a040' }));
      kick(1.2);
      sfx('whoosh');
    });
  }
  // The last order: MAKE... PORT! Two great rings across the whole box, each
  // with one gap: the first a way off you, the second a little further on
  // the same way (so you run along the ring after it).
  let firstGap = null;
  for (const b of [6.0, 6.6]) {
    at(C + b, (soul) => {
      if (!giant) return;
      const { x, y } = giant.bell;
      const toSoul = Math.atan2(soul.y - y, soul.x - x);
      let angle;
      if (firstGap === null) {
        // (Toward the middle of the box, so the second has room to go on.)
        const side = soul.y < y ? -1 : 1;
        angle = toSoul + side * 0.4;
        firstGap = { angle, side };
      } else angle = firstGap.angle + firstGap.side * 0.3;
      hurts(new Toll({ x, y, r: 3, grow: 88, thick: 5, life: 3.2, warn: 0.95, gaps: [{ angle, width: 0.42 }], color: '#fff2b8', glow: '#ffe070' }));
      kick(2.4, 0.2, '255, 242, 184');
      sfx('boom');
    });
  }

  // --- THE END: the flash; the face cracks and is gone; the lighthouse goes out; he's spent. ---
  at(LAST.gong, () => {
    kick(3.5, 1);
    bolt();
    sfx('boom');
    sfx('crumble');
    sfx('lastTarry'); // (draft) the ship's bell, once more, on the gong
    delete box.hint;
  });
  at(LAST.gong + 0.35, () => {
    fin.say = words('finale_spent foe');
    fin.sayAt = now;
  });

  plan.sort((a, b) => a.time - b.time);
  let next = 0;
  return {
    duration: LAST.end,
    // (Grazing doesn't cut this turn short: it always plays in full, the last order and the quiet after it too.)
    keepsTime: true,
    update(dt, bullets, soul) {
      live = bullets;
      const real = dt / density;
      now += real;
      // The box: torn out to the whole stage at the slam, back once it's spent.
      const k = ease01((now - LAST.slam) / 0.45) - ease01((now - LAST.close) / 0.5);
      fin.arena = k;
      for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (WIDE[key] - home[key]) * k;
      // The deck's list (only how it looks; the HEAVY deck carries you by it).
      if (now >= B && now < B + barLength) box.tilt = listAt(now - B);
      else delete box.tilt;
      while (next < plan.length && now >= plan[next].time) plan[next++].fn(soul);
      if (box.hint && now > hintUntil) delete box.hint;
      // Casks that roll over the hole in her deck drop into the sea.
      for (const c of casks) {
        if (!deck || c.sunk || c.age < c.warn || !deck.holeAt(c.x, deck.t)) continue;
        c.sunk = true;
        c.gravity = 520;
      }
      // The stage.
      fin.t = now;
      fin.dark = Math.min(1, now / 0.4);
      fin.tear = ease01((now - LAST.slam) / 0.5);
      const spent = ease01((now - LAST.gong) / 0.8);
      fin.spent = spent;
      fin.loom = (1 + 0.28 * ease01((now - 0.1) / 0.8) + 0.12 * ease01((now - C) / 1.0)) * (1 - 0.32 * spent) + 0.012 * Math.sin(now * 2.3);
      fin.glow = Math.min(1, 0.6 + 0.4 * ease01((now - C) / 1)) * (1 - spent);
      fin.cracks = now > LAST.gong - 1.6 ? Math.min(1, (now - (LAST.gong - 1.6)) / 1.2) * (1 - spent) : 0;
      fin.sag = spent;
      fin.lamp = 1 - ease01((now - LAST.gong - 0.3) / 0.5);
      fin.crew = ease01((now - (LAST.hands - 0.6)) / 0.6) * (1 - ease01((now - (B + 0.4)) / 0.6));
      fin.sea = ease01((now - B) / 0.8) * (1 - ease01((now - (C + 0.5)) / 1.0));
      // His ghost over the storm, behind it all; it goes as his face comes up over the box.
      fin.ghost = 1 - ease01((now - C) / 1.0);
      if (fin.page) fin.page.alpha = 1 - ease01((now - (LAST.hands - 0.6)) / 0.5);
      fin.shake = Math.max(0, fin.shake - real * 6);
      if (now > LAST.gong + 0.2 && now < LAST.gong + 1.2) fin.shake = 0;
      fin.flash = Math.max(0, fin.flash - real * (now > LAST.gong ? 1.4 : 3.2));
      fin.bolt = Math.max(0, fin.bolt - real * 3);
      box.tear = { tarry: fin };
      if (now >= LAST.end - 0.05) {
        delete box.tilt;
        delete box.hint;
      }
    },
  };
}

CAPTAIN_TARRY_ATTACKS.tarryLastOrders = lastOrders;
