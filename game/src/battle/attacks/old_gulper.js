import { defineBulletArt, Shot as ShotClass } from '../projectiles.js';
import { art } from '../../data/art/ch5Kit.js';
import { Ring } from './underShapes.js';
import { music, sfx } from '../../audio/music.js';

// Old Gulper's attacks. A giant, very old moray eel who nests in the fallen
// great bell of Merrow's bell tower, with toothache. His nest is his arsenal:
// he lunges through the box (a long mottled body sliding along a wavy path,
// with gaps where it dips under), blows clouds of bubbles out of his gills
// that pop into spray, whips his tail across the box in a sweep, sucks the
// water (and you, and his nest's spoons, bones and buttons) toward his open
// mouth, and bumps the great bell so its rings go round the tower and come
// back off the far wall. Wide awake (his second phase) he adds a chomp: his
// jaws shut on the whole box, and the only safe place is the little pocket
// his crooked tooth props open. He lies to the right of the box, so most
// things come from that side.
// (21 November 2026 (draft): the bubbles and the pull were rebuilt as the
// holes and his breathing; see each for its rule.)
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`.
// `update` is given dt times `density`; a hazard's own clock is real time.
// The hazards drawn here (Eel, Tail, Maw, Jaws) move themselves in their own
// update and carry no x/y of their own, so a bot (or a player) can read them;
// telegraphs come first and anything aimed follows you until about a third
// of a second before it goes, then locks.

const P = {
  k: '#1b1a22', w: '#ffffff', W: '#f4f0dc', g: '#7a8a2a', G: '#4a5a1c', y: '#c8c050', Y: '#e8e090',
  e: '#2a2230', E: '#eef2d4', r: '#c84a3a', R: '#6a2226', c: '#9fd8e4', C: '#d4f2fa', b: '#b08a3a',
  B: '#6a5020', v: '#5aa890', V: '#3a7a68', s: '#c8c8c0', S: '#8a8a84', o: '#d88a4a', n: '#e8d8b8',
};


// The head, pointing RIGHT (it is turned to face where it is going): an open
// mouth of needle teeth, the big pale eye, the crooked tooth out at the front.
const head = (open) => art(17, 13, (p) => {
  p.ellipse(6, 6, 6, 4.6, 'g');
  p.ellipse(5, 4, 4, 2, 'y', ['g']);
  p.poly([[8, 2 - open * 0.5], [16, 3 - open], [16, 5 - open * 0.3], [8, 6]], 'g');
  p.poly([[8, 7], [16, 8 + open * 0.3], [15, 10 + open], [8, 10]], 'G');
  p.poly([[9, 5], [16, 5 - open * 0.3], [16, 8 + open * 0.3], [9, 7]], 'R');
  for (let x = 10; x <= 15; x += 2) { p.set(x, 5 - open * 0.3 + 0.4, 'W'); p.set(x + 1, 8 + open * 0.3 - 0.4, 'W'); }
  // The crooked tooth, sticking out and up.
  p.set(16, 2 - open, 'W');
  p.set(15, 3 - open, 'W');
  p.ellipse(6, 4, 1.8, 1.8, 'E');
  p.set(7, 4, 'e');
  p.set(3, 7, 'G');
  p.set(5, 8, 'y');
});
defineBulletArt('gulpHead', { frames: [head(0), head(1)], palette: P, radius: 5.4, rotate: true, frameSeconds: 0.12 });

// A gill bubble: a thick wobbly ring with a shine; it swells and blinks
// before it pops (gulpBubbleSwell).
const bubble = (k) => art(13, 13, (p) => {
  p.ellipse(6, 6, 5.4, 5.4 - k * 0.5, 'c');
  p.ellipse(6, 6, 4.2, 4.2 - k * 0.5, 'C');
  p.ellipse(6, 6, 3, 3 - k * 0.5, 'c', ['C']);
  p.ellipse(6, 6, 2, 2 - k * 0.5, 'C');
  p.rect(3, 3, 2, 1, 'w');
  p.set(3, 4, 'w');
  p.set(8, 9 - k, 'v');
});
defineBulletArt('gulpBubble', { frames: [bubble(0), bubble(1)], palette: P, radius: 4.6, frameSeconds: 0.3 });
const swell = (k) => art(15, 15, (p) => {
  p.ellipse(7, 7, 6.4, 6.4, k ? 'w' : 'c');
  p.ellipse(7, 7, 5, 5, 'C');
  p.ellipse(7, 7, 3.4, 3.4, k ? 'c' : 'w', ['C']);
  p.ellipse(7, 7, 2.2, 2.2, 'C');
  p.rect(3, 3, 3, 1, 'w');
});
defineBulletArt('gulpBubbleSwell', { frames: [swell(0), swell(1)], palette: P, radius: 5.4, frameSeconds: 0.07 });

// Spray from a popped bubble or a whipped tail: a little green-blue drop.
defineBulletArt('gulpSpray', {
  frames: [art(5, 6, (p) => { p.set(2, 0, 'v'); p.rect(1, 1, 3, 4, 'c'); p.set(2, 2, 'w'); p.set(2, 4, 'v'); })],
  palette: P,
  radius: 1.9,
});

// Nest junk sucked toward his mouth: a spoon, a fish bone, a button.
defineBulletArt('gulpSpoon', {
  frames: [art(13, 7, (p) => { p.ellipse(3, 3, 2.6, 2, 's'); p.ellipse(3, 2.6, 1.4, 1, 'w', ['s']); p.line(5, 3, 12, 3, 's'); p.line(7, 4, 12, 4, 'S'); })],
  palette: P,
  radius: 3.2,
  spin: 5,
});
defineBulletArt('gulpBone', {
  frames: [art(13, 9, (p) => {
    p.line(1, 4, 11, 4, 'n');
    for (let x = 3; x <= 9; x += 2) { p.line(x, 1, x + 1, 4, 'n'); p.line(x, 7, x + 1, 4, 'n'); }
    p.poly([[9, 1], [12, 4], [9, 7]], 'n');
    p.set(10, 4, 'S');
  })],
  palette: P,
  radius: 3.4,
  spin: -3,
});
defineBulletArt('gulpButton', {
  frames: [art(8, 8, (p) => { p.ellipse(3.5, 3.5, 3.2, 3.2, 'o'); p.ellipse(3.5, 3.5, 2, 2, 'b', ['o']); for (const [x, y] of [[3, 3], [4, 3], [3, 4], [4, 4]]) p.set(x, y, 'e'); })],
  palette: P,
  radius: 2.8,
  spin: 6,
});

// A streak in the current (harmless): shows which way the water is going.
defineBulletArt('gulpStreak', {
  frames: [art(9, 3, (p) => { p.line(0, 1, 7, 1, 'C'); })],
  palette: P,
  radius: 1,
  rotate: true,
});

// A flake of green bronze shaken off the bell and the beams by a ring.
defineBulletArt('gulpFlake', {
  frames: [
    art(7, 5, (p) => { p.poly([[0, 2], [3, 0], [6, 1], [5, 3], [2, 4]], 'v'); p.line(1, 2, 4, 1, 'V'); }),
    art(7, 5, (p) => { p.poly([[1, 1], [5, 0], [6, 3], [2, 4]], 'V'); p.set(3, 2, 'v'); }),
  ],
  palette: P,
  radius: 2.6,
  frameSeconds: 0.18,
});

// The bell's mark where a ring starts (harmless): the great bell's lip.
defineBulletArt('gulpBell', {
  frames: [
    art(13, 10, (p) => { p.ellipse(6, 5, 5, 4, 'b'); p.rect(1, 6, 11, 2, 'B'); p.line(3, 2, 3, 6, 'Y'); p.set(6, 9, 'B'); }),
    art(13, 10, (p) => { p.ellipse(6, 4, 5, 4, 'b'); p.rect(1, 5, 11, 2, 'B'); p.line(4, 1, 4, 5, 'Y'); p.set(7, 8, 'B'); }),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.12,
});

// The crooked tooth that props his jaws open (harmless: the safe spot).
defineBulletArt('gulpTooth', {
  frames: [
    art(7, 11, (p) => { p.poly([[2, 0], [5, 3], [5, 10], [1, 10]], 'W'); p.line(2, 2, 2, 9, 'w'); p.set(4, 9, 'n'); }),
    art(7, 11, (p) => { p.poly([[2, 0], [5, 3], [5, 10], [1, 10]], 'w'); p.line(3, 2, 3, 9, 'Y'); }),
  ],
  palette: P,
  radius: 1,
  frameSeconds: 0.12,
});

// The bits of art the hand-drawn hazards stamp (a Shot made once to fetch it).
const artOf = (name) => new ShotClass({ x: 0, y: 0, art: name }).art;
let HEAD = null;

// The colours of his body, in the order the mottles go.
const BODY = ['#7a8a2a', '#8a9a32', '#6e7e26'];
const MOTTLE = ['#c8c050', '#4a5a1c', '#e8e090'];

// ---------------------------------------------------------------------------
// Eel: Old Gulper's body, lunging through the box along a wavy path. The path
// is fixed once it locks; the head runs along it and the body follows it like
// a train, so wherever the path goes the whole length of him passes. Some
// segments are missing (where he dips under), so you can slip through. While
// it warns, the path follows you (it runs right through where you are) until
// a third of a second before he comes.
class Eel {
  constructor({ box, ox, oy, dir, amp = 10, wl = 64, vx = 150, segs = 24, gaps = [], warn = 0.9, follow = null, offset = 0 }) {
    Object.assign(this, { box, ox, oy, dir, amp, wl, vx, segs, warn, follow, offset });
    this.gaps = new Set(gaps);
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.ph = Math.random() * Math.PI * 2;
    this.space = 5;
    // Long enough to cross the box whichever way it comes.
    this.pathLen = Math.hypot(box.w, box.h) + 40;
    this.nx = -Math.sin(dir);
    this.ny = Math.cos(dir);
  }

  point(s) {
    const off = this.amp * Math.sin((s / this.wl) * Math.PI * 2 + this.ph);
    return { x: this.ox + Math.cos(this.dir) * s + this.nx * off, y: this.oy + Math.sin(this.dir) * s + this.ny * off };
  }

  get headS() {
    return (this.age - this.warn) * this.vx;
  }

  update(dt) {
    this.age += dt;
    if (this.follow && dt > 0) {
      // Which way you're going, smoothed, so it can lead you a little.
      if (this.seen) {
        this.hx = (this.hx ?? 0) * 0.85 + ((this.follow.x - this.seen.x) / dt) * 0.15;
        this.hy = (this.hy ?? 0) * 0.85 + ((this.follow.y - this.seen.y) / dt) * 0.15;
      }
      this.seen = { x: this.follow.x, y: this.follow.y };
    }
    if (this.follow && this.age < this.warn - 0.33) {
      // Slide the path sideways so it runs through you (at the wave where you
      // are, a little ahead of where you're heading), or `offset` to one side
      // of you (the second of a pair).
      const lead = 0.25;
      const b = this.box;
      const rx = Math.min(b.x + b.w - 5, Math.max(b.x + 5, this.follow.x + (this.hx ?? 0) * lead)) - this.ox;
      const ry = Math.min(b.y + b.h - 5, Math.max(b.y + 5, this.follow.y + (this.hy ?? 0) * lead)) - this.oy;
      const along = rx * Math.cos(this.dir) + ry * Math.sin(this.dir);
      const across = rx * this.nx + ry * this.ny;
      const wave = this.amp * Math.sin((along / this.wl) * Math.PI * 2 + this.ph);
      const goal = across - wave - this.offset;
      const step = Math.max(-150 * dt, Math.min(150 * dt, goal));
      this.ox += this.nx * step;
      this.oy += this.ny * step;
    }
  }

  isGone() {
    return this.age > this.warn && this.headS - this.segs * this.space > this.pathLen;
  }

  // Each live segment: { x, y, r, i } from the head back.
  parts() {
    const out = [];
    const h = this.headS;
    if (h < 0) return out;
    for (let i = 0; i < this.segs; i++) {
      if (this.gaps.has(i)) continue;
      const s = h - i * this.space;
      if (s < 0 || s > this.pathLen) continue;
      const p = this.point(s);
      const r = i === 0 ? 5.4 : i > this.segs - 5 ? 4.6 - (i - (this.segs - 5)) * 0.6 : 4.4;
      out.push({ ...p, r, i, s });
    }
    return out;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    let best = Infinity;
    for (const q of this.parts()) best = Math.min(best, Math.hypot(px - q.x, py - q.y) - q.r);
    return best;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // The path he will come along: a dashed wavy line, blinking.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
      ctx.fillStyle = '#c8c050';
      for (let s = 0; s < this.pathLen; s += 4) {
        if (Math.floor(s / 4) % 2) continue;
        const p = this.point(s);
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 1);
      }
      ctx.restore();
      return;
    }
    const parts = this.parts();
    // Tail first, so the head is on top.
    for (let k = parts.length - 1; k >= 0; k--) {
      const q = parts[k];
      if (q.i === 0) continue;
      ctx.fillStyle = '#1b1a22';
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let k = parts.length - 1; k >= 0; k--) {
      const q = parts[k];
      if (q.i === 0) continue;
      ctx.fillStyle = BODY[q.i % 3];
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = MOTTLE[(q.i * 7) % 3];
      ctx.fillRect(Math.round(q.x - 1 + ((q.i * 3) % 3) - 1), Math.round(q.y - 2 + (q.i % 2) * 2), 2, 2);
      // A ripple where he dips under (next to a gap).
      if (this.gaps.has(q.i + 1) || this.gaps.has(q.i - 1)) {
        ctx.strokeStyle = 'rgba(212, 242, 250, 0.7)';
        ctx.strokeRect(Math.round(q.x - 5), Math.round(q.y + 4), 10, 1);
      }
    }
    const lead = parts.find((q) => q.i === 0);
    if (lead) {
      HEAD ??= artOf('gulpHead');
      const frame = HEAD.frames[Math.floor(this.age / 0.12) % 2];
      const ahead = this.point(lead.s + 2);
      ctx.translate(lead.x, lead.y);
      ctx.rotate(Math.atan2(ahead.y - lead.y, ahead.x - lead.x));
      ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Tail: his tail, swung from a pivot off the right of the box like a scythe,
// through a wedge with you in it (the wedge follows you while it warns), and
// then back again. Get out of the wedge, either side; being behind it as it
// passes is no good, because it comes back.
class Tail {
  constructor({ box, px, py, len = 108, spread = 0.62, warn = 0.85, down = true, follow = null }) {
    Object.assign(this, { box, px, py, len, spread, warn, down, follow });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.swing = 0.28;
    this.hold = 0.22;
    this.back = 0.32;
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

  // The tail's angle now (null while it warns or once it's done).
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
    // It stops following you half a second (his time) before the swing, so there is a moment to step out.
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
    const thick = 3.6 - (along / this.len) * 1.6;
    return Math.hypot(px - cx, py - cy) - thick;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // The wedge he'll sweep: its two edges, blinking.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
      ctx.strokeStyle = '#e8e090';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      for (const a of [this.a0, this.a1]) {
        ctx.beginPath();
        ctx.moveTo(this.px, this.py);
        ctx.lineTo(this.px + Math.cos(a) * this.len, this.py + Math.sin(a) * this.len);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalAlpha *= 0.35;
      ctx.fillStyle = '#c8c050';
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
    ctx.translate(this.px, this.py);
    ctx.rotate(a);
    // A tapering mottled tail with a fin along it, the tip flicking.
    ctx.fillStyle = '#1b1a22';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(this.len, -2.2);
    ctx.lineTo(this.len + 3, 0);
    ctx.lineTo(this.len, 2.2);
    ctx.lineTo(0, 5);
    ctx.fill();
    ctx.fillStyle = '#7a8a2a';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(this.len, -1.2);
    ctx.lineTo(this.len + 1.5, 0);
    ctx.lineTo(this.len, 1.2);
    ctx.lineTo(0, 4);
    ctx.fill();
    ctx.fillStyle = '#c8c050';
    for (let s = 6; s < this.len - 4; s += 9) ctx.fillRect(s, -1 + ((s / 9) % 2), 3, 2);
    ctx.fillStyle = '#4a5a1c';
    for (let s = 10; s < this.len - 4; s += 13) ctx.fillRect(s, 1, 2, 2);
    // The fin.
    ctx.fillStyle = '#e8e090';
    const flick = Math.sin(this.age * 40) * 1.2;
    for (let s = 4; s < this.len; s += 3) ctx.fillRect(s, -5 + (s / this.len) * 2.4 + (s > this.len - 12 ? flick : 0), 2, 1);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Maw: his open mouth at the right edge of the box, a half ring of needle
// teeth, drifting up and down a little. Touch it and it bites.
class Maw {
  constructor({ box, oy, life = 6, warn = 0.6 }) {
    Object.assign(this, { box, oy, life, warn });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.r = 13;
    this.base = oy;
    this.sway = Math.random() * Math.PI * 2;
  }

  get mouth() {
    return { mx: this.box.x + this.box.w + 2, my: this.base + Math.sin(this.age * 1.1 + this.sway) * 22 };
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.25;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.life) return Infinity;
    const { mx, my } = this.mouth;
    return Math.hypot(px - mx, py - my) - this.r;
  }

  draw(ctx) {
    const { mx, my } = this.mouth;
    ctx.save();
    const over = this.age - this.warn - this.life;
    if (this.age < this.warn) ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.7;
    else if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.25);
    // The dark throat, the lips, a fringe of needle teeth pointing in.
    ctx.fillStyle = '#1b1a22';
    ctx.beginPath();
    ctx.arc(mx, my, this.r + 2, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
    ctx.fillStyle = '#6a2226';
    ctx.beginPath();
    ctx.arc(mx, my, this.r, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
    ctx.fillStyle = '#c84a3a';
    ctx.beginPath();
    ctx.arc(mx, my, this.r - 4, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
    ctx.fillStyle = '#f4f0dc';
    for (let k = 0; k < 9; k++) {
      const a = Math.PI / 2 + ((k + 0.5) / 9) * Math.PI;
      const x = mx + Math.cos(a) * (this.r - 1);
      const y = my + Math.sin(a) * (this.r - 1);
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
      ctx.fillRect(Math.round(x - Math.cos(a) * 2), Math.round(y - Math.sin(a) * 2), 1, 1);
    }
    // The crooked one.
    ctx.fillRect(Math.round(mx - this.r - 2), Math.round(my - 4), 3, 2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Jaws (wide awake): his jaws come down and up over the whole box and shut.
// The only safe spot is the pocket his crooked tooth props open (shown while
// it warns, with the tooth blinking in it), and it's never where you are.
// The jaws' colours: his hide (dark to pale), the gums, the teeth, his throat.
const GULP_JAW = {
  k: '#1b1a22', G: '#3e4c18', h: '#5e6e22', g: '#7a8a2a', y: '#a4ae3c', Y: '#c8c050',
  R: '#6a2226', r: '#a83c34', a: '#d8574a', W: '#f4f0dc', S: '#c4bc9a', w: '#ffffff',
  c: '#8a6a3a', n: '#d8c890', d: '#2a0e12',
};

class Jaws {
  constructor({ box, cx, cy, warn = 1.05, pw = 10, ph = 9 }) {
    Object.assign(this, { box, cx, cy, warn, pw, ph });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.close = 0.3;
    this.hold = 0.42;
    this.open = 0.32;
  }

  get end() {
    return this.warn + this.close + this.hold + this.open;
  }

  // How shut they are, 0 to 1.
  shut() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < this.close) return t / this.close;
    if (t < this.close + this.hold) return 1;
    return Math.max(0, 1 - (t - this.close - this.hold) / this.open);
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.end + 0.05;
  }

  // Where the edges of the two jaws are just now (top jaw's lower edge, bottom jaw's upper edge).
  edges() {
    const b = this.box;
    const k = this.shut();
    return { top: b.y - 6 + (this.cy - (b.y - 6)) * k, bottom: b.y + b.h + 6 - (b.y + b.h + 6 - this.cy) * k };
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.shut() <= 0.02) return Infinity;
    const { top, bottom } = this.edges();
    const inPocket = Math.abs(px - this.cx) <= this.pw;
    const t = inPocket ? Math.min(top, this.cy - this.ph) : top;
    const u = inPocket ? Math.max(bottom, this.cy + this.ph) : bottom;
    let d = Math.min(py - t, u - py);
    // Inside the pocket's column but where the jaws would be: the pocket's side walls.
    if (inPocket && (py < top || py > bottom)) d = Math.min(d, this.pw - Math.abs(px - this.cx));
    return d;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    if (this.age < this.warn) {
      // Where they'll meet, and the pocket, with the crooked tooth blinking in it.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.7;
      ctx.strokeStyle = '#f4f0dc';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(b.x, Math.round(this.cy) + 0.5);
      ctx.lineTo(Math.round(this.cx - this.pw), Math.round(this.cy) + 0.5);
      ctx.moveTo(Math.round(this.cx + this.pw), Math.round(this.cy) + 0.5);
      ctx.lineTo(b.x + b.w, Math.round(this.cy) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#e8e090';
      ctx.strokeRect(Math.round(this.cx - this.pw) + 0.5, Math.round(this.cy - this.ph) + 0.5, this.pw * 2, this.ph * 2);
      ctx.restore();
      return;
    }
    const over = this.age - this.end;
    if (over > 0) ctx.globalAlpha = Math.max(0, 1 - over / 0.05);
    const k = this.shut();
    const L = Math.round(this.cx - this.pw);
    const R = Math.round(this.cx + this.pw);
    const x0 = b.x - 2;
    const x1 = b.x + b.w + 2;
    const fill = (c, x, y, w, h) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    // One jaw: the mottled olive hide, darker toward the back of the jaw; a
    // pale lip, then the gum line, scalloped between the teeth. The bands and
    // the mottles are laid out from the lip, so they ride with it as he bites.
    // (Only the look: where they hurt is edges() and edgeDistance().)
    // `hide` is the lip the hide's shading is laid out from (the pocket's
    // column keeps the outer jaw's, so the hide runs on unbroken over it).
    const wob = (x) => Math.round(Math.sin(x * 0.7) * 0.8 + Math.sin(x * 0.23 + 1.3) * 1.2);
    const jaw = (y0, y1, lip, up, hide = lip) => {
      const yA = Math.round(Math.min(y0, y1));
      const yB = Math.round(Math.max(y0, y1));
      if (yB <= yA) return;
      const ly = Math.round(lip);
      const hy = Math.round(hide);
      const dir = up ? 1 : -1; // from the lip into the jaw
      fill(GULP_JAW.k, x0, yA - 1, x1 - x0, yB - yA + 2);
      fill(GULP_JAW.g, x0, yA, x1 - x0, yB - yA);
      // Bands, a column at a time, their edges wavy so it reads as hide.
      const band = (from, to, c, base) => {
        for (let x = x0; x < x1; x++) {
          const w = wob(x + (up ? 17 : 0));
          const a = base + dir * (from + w);
          const z = base + dir * (to + w);
          const top = Math.max(yA, Math.min(a, z));
          const bot = Math.min(yB, Math.max(a, z));
          if (bot > top) fill(c, x, top, 1, bot - top);
        }
      };
      band(15, 25, GULP_JAW.h, hy);
      band(25, 999, GULP_JAW.G, hy);
      // Mottles and specks.
      for (let i = 0; i < 30; i++) {
        const mx = x0 + ((i * 29 + 7) % (x1 - x0 - 3));
        const d = 8 + ((i * 41) % 36);
        const my = hy + dir * d;
        if (my < yA + 1 || my > yB - 2) continue;
        const c = d > 26 ? GULP_JAW.h : d > 15 ? (i % 3 ? GULP_JAW.G : GULP_JAW.g) : i % 3 ? GULP_JAW.h : GULP_JAW.y;
        fill(c, mx, my, i % 2 ? 3 : 2, i % 4 ? 1 : 2);
      }
      // The pale lip.
      band(3, 6, GULP_JAW.y, ly);
      for (let x = x0; x < x1; x++) if ((x * 7) % 5 === 0) fill(GULP_JAW.Y, x, ly + dir * 4, 1, 1);
      // The gum: dark red, a sore lighter edge, little bumps between teeth.
      const gA = up ? ly : ly - 3;
      fill(GULP_JAW.R, x0, Math.max(yA, gA), x1 - x0, 3);
      fill(GULP_JAW.r, x0, up ? ly : ly - 1, x1 - x0, 1);
      for (let x = b.x + 2; x < x1 - 1; x += 4) fill(GULP_JAW.R, x, up ? ly + 3 : ly - 4, 2, 1);
    };
    // Needle teeth along a lip: long and short in turn, pale, shaded on one
    // side; the bottom row sits between the top row's, so they lock.
    const teeth = (y, up, from, to) => {
      const ly = Math.round(y);
      const dir = up ? -1 : 1; // the way they point
      for (let x = from + (up ? 2 : 0), i = 0; x < to - 1; x += 4, i++) {
        const len = i % 2 ? 3 : 4;
        // Dark edge, then the tooth tapering to a point.
        for (let j = 0; j <= len; j++) {
          const w = j < len - 1 ? 2 : 1;
          const yy = dir > 0 ? ly + j : ly - 1 - j;
          fill(GULP_JAW.k, x - 1, yy, w + 2, 1);
        }
        for (let j = 0; j < len; j++) {
          const yy = dir > 0 ? ly + j : ly - 1 - j;
          if (j < len - 1) {
            fill(GULP_JAW.W, x, yy, 1, 1);
            fill(GULP_JAW.S, x + 1, yy, 1, 1);
          } else fill(GULP_JAW.w, x, yy, 1, 1);
        }
      }
    };
    const { top, bottom } = this.edges();
    const pocketTop = Math.min(top, this.cy - this.ph);
    const pocketBottom = Math.max(bottom, this.cy + this.ph);
    // Inside his mouth: the gap between the jaws (and the pocket) goes the
    // dark red of his throat as they shut.
    if (k > 0.2) {
      ctx.save();
      ctx.globalAlpha *= Math.min(1, (k - 0.2) * 2) * 0.55;
      ctx.fillStyle = GULP_JAW.d;
      ctx.beginPath();
      if (bottom > top) ctx.rect(b.x, Math.round(top), b.w, Math.round(bottom - top));
      ctx.rect(L, Math.round(pocketTop), R - L, Math.round(pocketBottom - pocketTop));
      ctx.fill();
      ctx.restore();
    }
    // Both jaws, with the pocket notched out of them.
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 4, b.y - 8, L - (b.x - 4), b.h + 16);
    ctx.rect(R, b.y - 8, b.x + b.w + 4 - R, b.h + 16);
    ctx.clip();
    jaw(b.y - 8, top, top, false);
    jaw(bottom, b.y + b.h + 8, bottom, true);
    teeth(top, false, b.x, b.x + b.w);
    teeth(bottom, true, b.x, b.x + b.w);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(L, b.y - 8, R - L, b.h + 16);
    ctx.clip();
    jaw(b.y - 8, pocketTop, pocketTop, false, top);
    jaw(pocketBottom, b.y + b.h + 8, pocketBottom, true, bottom);
    // (No teeth on the pocket's lips: worn away round the sore one, so the
    // pocket looks exactly as big as it is.)
    ctx.restore();
    // The crooked tooth, propping the pocket open once they're nearly shut:
    // a big old fang, leaning, cracked, its gum swollen red round the root.
    if (k > 0.6) {
      const y0 = Math.round(this.cy - this.ph);
      const h = Math.round(this.ph * 2);
      const at = (j) => R - 2 - Math.round((j / h) * 3);
      // Swollen gum at the root, throbbing.
      const throb = Math.floor(this.age * 6) % 2;
      fill(GULP_JAW.k, R - 5, y0 - 4, 8, 4);
      fill(GULP_JAW.a, R - 4, y0 - 3, 6, 3);
      fill(GULP_JAW.r, R - 3, y0 - 3, 3, 1);
      if (throb) {
        fill(GULP_JAW.a, R + 3, y0 - 6, 1, 2);
        fill(GULP_JAW.a, R - 7, y0 - 6, 1, 2);
      }
      for (let j = -1; j <= h; j++) {
        const x = at(Math.max(0, j));
        const w = j < h * 0.7 ? 4 : 3;
        fill(GULP_JAW.k, x - 1, y0 + j, w + 2, 1);
      }
      for (let j = 0; j < h; j++) {
        const x = at(j);
        const w = j < h * 0.7 ? 4 : 3;
        fill(GULP_JAW.W, x, y0 + j, w, 1);
        fill(GULP_JAW.w, x, y0 + j, 1, 1);
        fill(GULP_JAW.S, x + w - 1, y0 + j, 1, 1);
      }
      // A brown crack down it, and a stain at the root.
      fill(GULP_JAW.c, at(2) + 2, y0 + 2, 1, 3);
      fill(GULP_JAW.c, at(5) + 1, y0 + 5, 1, 2);
      fill(GULP_JAW.n, at(0) + 1, y0, 2, 1);
    }
    ctx.restore();
  }
}

// A heading tracker, so aimed things can lead you a little.
function tracker() {
  const heading = { x: 0, y: 0 };
  const seen = { x: null, y: null };
  return {
    heading,
    see(soul, dt) {
      if (seen.x !== null && dt > 0) {
        heading.x = heading.x * 0.85 + ((soul.x - seen.x) / dt) * 0.15;
        heading.y = heading.y * 0.85 + ((soul.y - seen.y) / dt) * 0.15;
      }
      seen.x = soul.x;
      seen.y = soul.y;
    },
  };
}

// A pocket for the jaws: a spot 26-44 px from you, inside the box.
function pocketAway(box, soul, rand, clamp) {
  let best = null;
  for (let tries = 0; tries < 16; tries++) {
    const a = rand(0, Math.PI * 2);
    const d = rand(26, 44);
    const x = clamp(soul.x + Math.cos(a) * d, box.x + 14, box.x + box.w - 14);
    const y = clamp(soul.y + Math.sin(a) * d, box.y + 14, box.y + box.h - 14);
    const dist = Math.hypot(x - soul.x, y - soul.y);
    if (dist >= 24 && dist <= 48) return { x, y };
    if (!best || dist > Math.hypot(best.x - soul.x, best.y - soul.y)) best = { x, y };
  }
  return best;
}

// Bubbles from his gills: shared by the bubbles attack and the chomp.
function gillBubble(box, soul, bullets, pops, { Shot, rand, clamp }) {
  const y = clamp(soul.y + rand(-18, 18), box.y + 8, box.y + box.h - 8);
  const shot = new Shot({ x: box.x + box.w + 8, y, vx: -rand(34, 44), vy: -rand(2, 8), warn: 0.3, life: 6, art: 'gulpBubble', wobble: { frequency: rand(3.5, 5), amplitude: 4 } });
  bullets.push(shot);
  pops.push({ shot, atX: clamp(soul.x + rand(10, 22) * (Math.random() < 0.5 ? -1 : 1), box.x + 14, box.x + box.w - 12), swelled: false, done: false });
}

function updatePops(pops, bullets, { Shot }) {
  for (const pop of pops) {
    const s = pop.shot;
    if (pop.done || s.age < s.warn) continue;
    // About a third of a second out, it swells and blinks.
    if (!pop.swelled && s.x <= pop.atX + Math.abs(s.vx) * 0.38) {
      pop.swelled = true;
      SWELL ??= artOf('gulpBubbleSwell');
      s.art = SWELL;
      s.r = SWELL.radius;
    }
    if (s.x > pop.atX) continue;
    pop.done = true;
    s.life = 0;
    s.age = s.warn + 0.01;
    const turn = Math.random() * Math.PI;
    for (let k = 0; k < 6; k++) {
      const a = turn + (k / 6) * Math.PI * 2;
      bullets.push(new Shot({ x: s.x, y: s.y, vx: Math.cos(a) * 31, vy: Math.sin(a) * 31, art: 'gulpSpray', life: 1.4 }));
    }
  }
}
let SWELL = null;

// ---------------------------------------------------------------------------
// The holes and the breathing (21 November 2026 (draft)).

// HoleEel: holes in the walls of the box (his tower's broken stonework), in
// pairs facing each other across it. He slips his tail into one (it blinks
// going in, and the line across shows dotted), then bursts out of the hole
// OPPOSITE, straight across along that line, and back into the first hole.
// (Where he is comes from his age, so it can be read ahead.)
class HoleEel {
  constructor({ box, across, at, fromLow, warn, speed = 175, length = 64 }) {
    // across: he goes left-right along y = at; otherwise up-down along x = at.
    // fromLow: he bursts out of the left (or top) hole.
    Object.assign(this, { box, across, at, fromLow, warn, speed, length });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.half = 4.5;
  }

  get span() { return (this.across ? this.box.w : this.box.h) + this.length + 16; }

  // How far his head has come from the hole he bursts out of.
  headIn() { return Math.max(0, this.age - this.warn) * this.speed; }

  // The stretch of him in the box, as [from, to] along his line (from his exit wall).
  body() {
    const h = this.headIn();
    return [Math.max(0, h - this.length), h];
  }

  get active() { const [a] = this.body(); return this.age >= this.warn && a < (this.across ? this.box.w : this.box.h); }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.span / this.speed + 0.1; }

  // A distance along his line from the exit wall, as a point.
  point(d) {
    const b = this.box;
    if (this.across) return { x: this.fromLow ? b.x + d : b.x + b.w - d, y: this.at };
    return { x: this.at, y: this.fromLow ? b.y + d : b.y + b.h - d };
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [a, c] = this.body();
    const b = this.box;
    const along = this.across ? (this.fromLow ? px - b.x : b.x + b.w - px) : (this.fromLow ? py - b.y : b.y + b.h - py);
    const off = Math.abs(this.across ? py - this.at : px - this.at);
    const dx = Math.max(a - along, along - c);
    const dy = off - this.half;
    return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    // The two holes on his line: dark mouths in the stone.
    const holes = this.across ? [[b.x + 1, this.at], [b.x + b.w - 1, this.at]] : [[this.at, b.y + 1], [this.at, b.y + b.h - 1]];
    for (const [x, y] of holes) {
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(Math.round(x) - 4, Math.round(y) - 4, 8, 8);
      ctx.fillStyle = '#0c0c12';
      ctx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6);
    }
    if (this.age < this.warn) {
      // His tail, slipping into the hole he'll come back to (the far one from where he bursts out).
      const [ex, ey] = this.fromLow ? holes[1] : holes[0];
      const k = Math.min(1, this.age / (this.warn * 0.7));
      const dir = this.fromLow ? 1 : -1;
      ctx.fillStyle = '#7a8a2a';
      for (let i = 0; i < 5; i++) {
        const d = (1 - k) * 14 - i * 3;
        if (d < 0) continue;
        if (this.across) ctx.fillRect(Math.round(ex - dir * d) - 1, Math.round(ey + Math.sin(this.age * 12 + i) * 1.5) - 1, 3, 3);
        else ctx.fillRect(Math.round(ex + Math.sin(this.age * 12 + i) * 1.5) - 1, Math.round(ey - dir * d) - 1, 3, 3);
      }
      // The line he'll come along.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
      ctx.strokeStyle = '#c8c050';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      if (this.across) ctx.strokeRect(b.x + 0.5, this.at - this.half + 0.5, b.w - 1, this.half * 2 - 1);
      else ctx.strokeRect(this.at - this.half + 0.5, b.y + 0.5, this.half * 2 - 1, b.h - 1);
      ctx.restore();
      return;
    }
    const [a, c] = this.body();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    for (let d = a, i = 0; d <= c; d += 3, i++) {
      const p = this.point(d);
      ctx.fillStyle = BODY[i % 3];
      ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 4, 8, 8);
      if (i % 4 === 1) { ctx.fillStyle = MOTTLE[i % 3]; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 2, 2, 2); }
    }
    HEAD = HEAD ?? artOf('gulpHead');
    const p = this.point(c);
    const f = HEAD.frames[Math.floor(this.age * 8) % HEAD.frames.length];
    const angle = this.across ? (this.fromLow ? 0 : Math.PI) : (this.fromLow ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    ctx.drawImage(f, -f.width / 2, -f.height / 2);
    ctx.restore();
  }
}

// Breath: he breathes IN (the water, and you, pulled toward his mouth at
// the right of the box) and OUT (blown back toward the left, where his
// nest's junk is piled against the wall). Streaks in the water show which
// way it's going, and they turn grey and stall before it turns. His teeth
// at the right and the junk at the left both hurt.
class Breath {
  constructor({ box, cycle, warn, life }) {
    Object.assign(this, { box, cycle, warn, life });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.push = 30;
    this.depth = 9;
  }

  // +1 breathing in (toward the right), -1 out, 0 the hush between, at `t`.
  way(t = this.age) {
    if (t < this.warn || t > this.warn + this.life) return 0;
    const k = (t - this.warn) % (this.cycle * 2);
    const turn = 0.35;
    if (k < this.cycle - turn) return 1;
    if (k < this.cycle) return 0;
    if (k < this.cycle * 2 - turn) return -1;
    return 0;
  }

  // Which way it'll go next (for its warning streaks).
  nextWay() {
    for (let d = 0.02; d < 1; d += 0.02) {
      const w = this.way(this.age + d);
      if (w) return w;
    }
    return 0;
  }

  carry(p, dx, dy, dt) {
    p.x += this.way() * this.push * dt;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.life + 0.3; }

  get active() { return this.age >= this.warn && this.age < this.warn + this.life; }

  edgeDistance(px) {
    if (!this.active) return Infinity;
    const b = this.box;
    // The teeth along the right, the junk along the left.
    return Math.min(px - (b.x + this.depth), b.x + b.w - this.depth - px);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    const on = this.active;
    ctx.globalAlpha = on ? 1 : Math.floor(this.age * 10) % 2 ? 0.3 : 0.7;
    // The junk heap: spoons, bones, buttons, against the left wall.
    const junkCols = ['#c8c8c0', '#e8d8b8', '#d88a4a', '#8a8a84'];
    for (let y = b.y + 2, i = 0; y < b.y + b.h; y += 4, i++) {
      ctx.fillStyle = junkCols[i % 4];
      ctx.fillRect(b.x + 1 + (i * 3) % 5, y, 4, 2);
      ctx.fillStyle = junkCols[(i + 2) % 4];
      ctx.fillRect(b.x + 3 + (i * 5) % 4, y + 2, 2, 2);
    }
    // His teeth along the right: needles pointing in.
    for (let y = b.y + 2; y < b.y + b.h; y += 5) {
      ctx.fillStyle = '#6a2226';
      ctx.fillRect(b.x + b.w - this.depth + 4, y, this.depth - 4, 5);
      ctx.fillStyle = '#f4f0dc';
      ctx.fillRect(b.x + b.w - this.depth, y + 1, 5, 1);
      ctx.fillRect(b.x + b.w - this.depth + 2, y + 2, 3, 1);
    }
    // Streaks in the water.
    const w = this.way();
    const shown = w || this.nextWay();
    ctx.globalAlpha = w ? 0.8 : 0.35;
    ctx.fillStyle = w ? '#d4f2fa' : '#8a8a84';
    for (let i = 0; i < 14; i++) {
      const y = b.y + 5 + ((i * 29) % (b.h - 10));
      const x = b.x + this.depth + (((i * 41) + (w ? this.age * 60 * w : 0)) % (b.w - this.depth * 2) + (b.w - this.depth * 2)) % (b.w - this.depth * 2);
      ctx.fillRect(Math.round(x), Math.round(y), 4, 1);
      ctx.fillRect(Math.round(x + (shown > 0 ? 4 : -1)), Math.round(y) - 1, 1, 3);
    }
    ctx.restore();
  }
}

export const OLD_GULPER_ATTACKS = {
  // Lunge: he comes through the box, jaws first, the whole long length of him
  // following along a wavy path that runs through you (it shows first, and
  // follows you until just before he comes). Gaps where he dips under. From
  // the right, then slanting down or up from the corners, a little quicker
  // each time; late in the turn two at once from different sides.
  gulpLunge(box, density, { rand }) {
    let t = 0;
    let n = 0;
    let next = 0.2;
    const track = tracker();
    const R = box.x + box.w + 12;
    const gapsFor = () => {
      const a = Math.floor(rand(5, 9));
      const b = Math.floor(rand(13, 17));
      return [a, a + 1, a + 2, b, b + 1, b + 2];
    };
    return {
      // (Its last lunge is done by 5.5 s: 6.6, was 7.6, so the next attack isn't long in coming.)
      duration: 6.6,
      update: (dt, bullets, soul) => {
        t += dt;
        track.see(soul, dt / density);
        if (n < 5 && t >= next) {
          next = t + rand(1.3, 1.8);
          const kinds = [
            { ox: R, oy: soul.y, dir: Math.PI },
            { ox: R, oy: box.y - 12, dir: Math.PI - 0.62 },
            { ox: R, oy: box.y + box.h + 12, dir: Math.PI + 0.62 },
          ];
          const k = kinds[n === 0 ? 0 : 1 + ((n + Math.floor(rand(0, 2))) % 2)];
          bullets.push(new Eel({ box, ...k, amp: rand(7, 11), wl: rand(56, 72), vx: 140 + n * 6, gaps: gapsFor(), warn: 0.95, follow: soul }));
          // From the second lunge on, another of him (his coils are long) a
          // step to the side you're heading, so you can't just keep going.
          if (n >= 1 && n <= 3) {
            const across = track.heading.x * -Math.sin(k.dir) + track.heading.y * Math.cos(k.dir);
            const side = Math.abs(across) > 15 ? Math.sign(across) : Math.random() < 0.5 ? -1 : 1;
            bullets.push(new Eel({ box, ...k, amp: rand(6, 9), wl: rand(56, 72), vx: 150 + n * 6, gaps: gapsFor(), warn: 1.1, follow: soul, offset: side * rand(24, 30) }));
          }
          if (n === 4) {
            const other = k.dir === Math.PI ? kinds[1] : kinds[0];
            bullets.push(new Eel({ box, ...other, oy: other.dir === Math.PI ? soul.y : other.oy, amp: 8, wl: 64, vx: 150, gaps: gapsFor(), warn: 1.15, follow: soul }));
          }
          n++;
        }
      },
    };
  },

  // Holes (21 November 2026 (draft); this was clouds of bubbles popping
  // into spray, with spray going past between, which was most of his
  // hits). The broken stonework of his tower has holes in it, in pairs
  // facing each other across the box. He slips his tail into one, and the
  // rule is: he comes out of the hole OPPOSITE, straight across the box and
  // back into the one he went in by. So watch which hole the tail goes
  // into, and get off that line (it shows dotted too). One hole is always
  // in line with you; late in the turn he's quick enough to use two.
  gulpHoles(box, density, { rand, clamp }) {
    let real = 0;
    let next = 0.2;
    let count = 0;
    const slip = (bullets, soul, lineUp, warn) => {
      const across = Math.random() < 0.55;
      const lo = across ? box.y : box.x;
      const size = across ? box.h : box.w;
      const mine = across ? soul.y : soul.x;
      const at = clamp(lineUp ? mine + rand(-3, 3) : mine + (Math.random() < 0.5 ? -1 : 1) * rand(16, 28), lo + 6, lo + size - 6);
      bullets.push(new HoleEel({ box, across, at, fromLow: Math.random() < 0.5, warn }));
    };
    return {
      duration: 12,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real < next || real > 10.6) return;
        count++;
        const two = count >= 5 && count % 2 === 1;
        next = real + (two ? 1.5 : 1.15);
        slip(bullets, soul, true, 0.8);
        if (two) slip(bullets, soul, false, 0.95);
      },
    };
  },

  // Tail: he whips his tail in from the right like a scythe, through a wedge
  // with you in it (it shows first and follows you), and back. Down, then up,
  // and at the end two at once from either end of the wall. Spray flies off
  // the tip at the end of each swing.
  gulpTail(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let n = 0;
    const tails = [];
    const px = box.x + box.w + 16;
    return {
      duration: 7.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (n < 5 && t >= 0.2 + n * 1.5) {
          const down = n % 2 === 0;
          const py = clamp(soul.y + (down ? -1 : 1) * rand(12, 26), box.y - 10, box.y + box.h + 10);
          const tail = new Tail({ box, px, py, down, follow: soul, spread: rand(0.58, 0.7), warn: 0.95 });
          bullets.push(tail);
          tails.push(tail);
          if (n === 4) {
            const other = new Tail({ box, px, py: py < box.y + box.h / 2 ? box.y + box.h + 8 : box.y - 8, down: !down, follow: soul, spread: 0.5, warn: 1.15 });
            bullets.push(other);
            tails.push(other);
          }
          n++;
        }
        for (const tail of tails) {
          if (tail.flung || tail.age < tail.warn + tail.swing) continue;
          tail.flung = true;
          const a = tail.a1;
          const tx = tail.px + Math.cos(a) * tail.len * 0.9;
          const ty = tail.py + Math.sin(a) * tail.len * 0.9;
          for (let k = 0; k < 3; k++) {
            const ang = a + (tail.down ? 1 : -1) * (Math.PI / 2) + rand(-0.6, 0.6);
            bullets.push(new Shot({ x: tx, y: ty, vx: Math.cos(ang) * 36, vy: Math.sin(ang) * 36, art: 'gulpSpray', life: 1.3 }));
          }
        }
      },
    };
  },

  // Breathing (21 November 2026 (draft); this was the pull, with the junk
  // of his nest flying at you on the current, too much of it to read). He
  // lies by the box breathing: IN, and the water (and you) drifts toward
  // his teeth at the right; OUT, and it all drifts back toward the junk
  // heaped against the left wall. Both hurt. The streaks in the water show
  // which way it's going, and they stall grey just before it turns. The
  // rule: breathe with him, leaning against the water. Between breaths a
  // fish bone or two rides the current through, the way the water goes.
  gulpBreath(box, density, { Shot, rand }) {
    let real = 0;
    let breath = null;
    let next = 1.0;
    return {
      duration: 12,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        if (!breath) {
          breath = new Breath({ box, cycle: 1.55, warn: 0.7, life: 10.8 });
          bullets.push(breath);
        }
        breath.carry(soul, 0, 0, step);
        if (real < next || real > 10.6) return;
        next = real + rand(1.0, 1.3);
        // A bone, on the current, along your row or near it.
        const w = breath.way() || breath.nextWay() || 1;
        const y = soul.y + rand(-10, 10);
        bullets.push(new Shot({ x: w > 0 ? box.x + 10 : box.x + box.w - 10, y, vx: w * 46, warn: 0.45, life: 1.7, art: 'gulpBone' }));
      },
    };
  },

  // The bell: he bumps the great bell and it rings, a ring of sound with a
  // gap in it spreading from the bell (the bottom right), and then its echo
  // coming back off the far wall (the left), with its own gap. Green flakes
  // of bronze come down from the beams with each ring.
  gulpBell(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let rings = 0;
    let flakes = 0;
    let nextFlake = 0.5;
    const gapFor = (ox, oy, soul) => {
      // A way through that isn't where you stand: 22-34 px to one side of you.
      const room = soul.y - (box.y + 8) > box.y + box.h - 8 - soul.y ? -1 : 1;
      const side = Math.random() < 0.3 ? -room : room;
      const ty = clamp(soul.y + side * rand(22, 34), box.y + 8, box.y + box.h - 8);
      const tx = clamp(soul.x + rand(-6, 6), box.x + 6, box.x + box.w - 6);
      const reach = Math.hypot(tx - ox, ty - oy);
      return { angle: Math.atan2(ty - oy, tx - ox), width: 2 * Math.atan2(13, reach) };
    };
    return {
      duration: 8,
      update: (dt, bullets, soul) => {
        t += dt;
        if (rings < 6 && t >= 0.2 + rings * 1.3) {
          const echo = rings % 2 === 1;
          rings++;
          const ox = echo ? box.x - 10 : box.x + box.w + 10;
          const oy = echo ? clamp(soul.y + rand(-20, 20), box.y + 6, box.y + box.h - 6) : box.y + box.h - rand(4, 16);
          if (!echo) bullets.push(new Shot({ x: ox, y: oy, harmless: true, life: 0.9, art: 'gulpBell' }));
          bullets.push(new Ring({ x: ox, y: oy, r: 3, grow: echo ? 46 : 52, thick: echo ? 2.6 : 3.2, warn: 0.5, life: 3.4, gap: gapFor(ox, oy, soul), color: echo ? '#cfe8d0' : '#e8d890', glow: '#b08a3a' }));
        }
        if (t >= nextFlake && flakes < 12) {
          flakes++;
          nextFlake = t + rand(0.55, 0.75);
          const x = clamp(soul.x + rand(-22, 22), box.x + 5, box.x + box.w - 5);
          bullets.push(new Shot({ x, y: box.y - 4, vx: rand(-6, 6), vy: 44, warn: 0.4, life: 3, art: 'gulpFlake' }));
        }
      },
    };
  },

  // Chomp (wide awake): his jaws close over the whole box, down from the top
  // and up from the bottom. His crooked tooth props a little pocket open, and
  // that's the only place to be: it shows first, never where you are. Three
  // chomps, with gill bubbles drifting in between.
  gulpChomp(box, density, tools) {
    const { rand, clamp } = tools;
    let t = 0;
    let n = 0;
    let clouds = 0;
    let jaws = null;
    return {
      duration: 7.8,
      update: (dt, bullets, soul) => {
        t += dt;
        // (2026-11-10: 3.9 apart, was 3.4. Closer, the next pocket was shown
        // while you were still shut in the last one, with too little time
        // left to cross to it once the jaws let go.)
        if (n < 3 && t >= 0.25 + n * 3.9) {
          n++;
          const spot = pocketAway(box, soul, rand, clamp);
          jaws = new Jaws({ box, cx: spot.x, cy: spot.y, warn: 1.35 });
          bullets.push(jaws);
        }
        // Between chomps, a few gill bubbles drift straight through (they
        // don't pop: there's enough to think about).
        if (clouds < 6 && t >= 2.3 + clouds * 1.5) {
          clouds++;
          let y = clamp(soul.y + rand(-14, 14), box.y + 8, box.y + box.h - 8);
          // (Never along the pocket's row while the jaws are coming or shut: a
          // bubble drifting into the only safe spot left no way out. 2026-11-10.)
          if (jaws && !jaws.isGone() && Math.abs(y - jaws.cy) < 20) {
            const up = jaws.cy - 20;
            const down = jaws.cy + 20;
            y = up >= box.y + 8 && (down > box.y + box.h - 8 || Math.random() < 0.5) ? up : down;
          }
          bullets.push(new tools.Shot({ x: box.x + box.w + 8, y, vx: -40, vy: -4, warn: 0.3, life: 5, art: 'gulpBubble', wobble: { frequency: 4, amplitude: 4 } }));
        }
      },
    };
  },
};

// ---------------------------------------------------------------------------
// THE LAST GULP (22 November 2026 (draft); remade the same day as a true
// last attack): his finale, played once when he's low (the awake phase's
// `finale` in src/data/enemies/old_gulper.js). Three parts, run straight
// together (about 44 s in all), and the whole battle changes with it: the
// box tears out over the whole stage, edge to edge, and his stage
// (src/battle/gulperStage.js) reads `box.tear.gulper`, set here every frame:
// he rears up huge and shaking out of the bell, the tower goes dark and
// floods, and his bellow and the title card show.
//   OPENING: he rears right up, roaring (his line, the title card), the
//      tower floods, and he slams the box so it tears out over the stage.
//   1. THE WOBBLY TOOTH: his fangs stab into the stage at you, from above
//      and from below (a short one you can slip under or over; top and
//      bottom together close the whole column), more and more of them at
//      once. Then he bites down so hard the wobbly tooth tears loose at last
//      and ricochets round the stage, huge, chipping off every wall, while
//      he keeps snapping.
//   2. BELL TOLL: he thrashes his great bell (behind him, huge) and it peals,
//      quicker and quicker. Each toll rings out across the stage in rings,
//      and the place to be is BETWEEN them; each toll's rings sit a third of
//      a step from the last toll's, so no one spot is safe for long; then its
//      echo comes back off the far wall too, and the rings cross. Last, one
//      great BONG sweeps the whole stage, and its echo, each with a gap.
//   3. DEEP SUCK, and SWALLOWED: his mouth opens in the middle of the stage,
//      one huge eye over it on you, and he breathes it all in: the water
//      drags you toward his throat, eight arms of bubbles spiral in, the junk
//      of his nest flies in off the wall behind you. Then he GULPS you down,
//      and your SHADOW SWIMS (its own rule, only here): up his scrolling
//      gullet, floaty, the water running back toward his stomach's acid,
//      past his swallowed junk and the red throbs of his toothache, and out
//      through his gills into the light. He coughs up everything else after
//      you, harder and harder, and last of all one enormous wave with a
//      single gap.
//   END: a white flash, and he sags, spent, the tooth gone. It sinks.
// It's all he has: a hit of it lands a little harder than his usual (119).
const FINALE_DAMAGE = 143;

// How far a point is from a rectangle (negative inside it).
const rectGap = (px, py, x, y, w, h) => {
  const dx = Math.max(x - px, px - (x + w));
  const dy = Math.max(y - py, py - (y + h));
  return dx > 0 || dy > 0 ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) : Math.max(dx, dy);
};

// The tooth itself, knocked loose: a big old fang, cracked, blood on the root.
defineBulletArt('gulpLooseTooth', {
  frames: [
    art(9, 13, (p) => {
      p.poly([[1, 1], [7, 1], [7, 6], [5, 12], [3, 12], [1, 6]], 'W');
      p.line(2, 2, 2, 8, 'w');
      p.line(6, 3, 6, 7, 'S');
      p.line(4, 4, 5, 7, 'B');
      p.rect(1, 0, 7, 2, 'r');
      p.set(3, 2, 'R');
      p.set(6, 2, 'R');
    }),
  ],
  palette: P,
  radius: 3.4,
});

// A chip of it, knocked off against a wall.
defineBulletArt('gulpChip', {
  frames: [
    art(5, 5, (p) => { p.poly([[0, 1], [3, 0], [4, 3], [1, 4]], 'W'); p.set(1, 1, 'w'); }),
    art(5, 5, (p) => { p.poly([[1, 0], [4, 1], [3, 4], [0, 3]], 'W'); p.set(3, 1, 'w'); }),
  ],
  palette: P,
  radius: 1.8,
  frameSeconds: 0.1,
});

// One of his jaws, as a slab: `lip` is its biting edge ('top', 'bottom',
// 'left' or 'right'), with needle teeth along it, their tips on the edge (so
// it looks exactly as far as it hurts).
function drawJawSlab(ctx, x, y, w, h, lip) {
  if (w <= 0 || h <= 0) return;
  const fill = (c, X, Y, W, H) => {
    if (W <= 0 || H <= 0) return;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H));
  };
  const vert = lip === 'top' || lip === 'bottom';
  const T = 4;
  // The body, short of the teeth.
  const bx = lip === 'left' ? x + T : x;
  const by = lip === 'top' ? y + T : y;
  const bw = vert ? w : w - T;
  const bh = vert ? h - T : h;
  fill(GULP_JAW.k, bx - 1, by - 1, bw + 2, bh + 2);
  fill(GULP_JAW.g, bx, by, bw, bh);
  // A strip `a` to `b` px back from the lip.
  const strip = (a, b, c) => {
    const len = vert ? bh : bw;
    const A = Math.min(a, len);
    const B = Math.min(b, len);
    if (B <= A) return;
    if (lip === 'bottom') fill(c, bx, by + bh - B, bw, B - A);
    else if (lip === 'top') fill(c, bx, by + A, bw, B - A);
    else if (lip === 'right') fill(c, bx + bw - B, by, B - A, bh);
    else fill(c, bx + A, by, B - A, bh);
  };
  strip(13, 22, GULP_JAW.h);
  strip(22, 999, GULP_JAW.G);
  // Mottles, fixed to the jaw.
  for (let i = 0; i < 10; i++) {
    const u = ((i * 37 + 11) % 97) / 97;
    const v = ((i * 53 + 29) % 89) / 89;
    const mx = bx + u * (bw - 2);
    const my = by + v * (bh - 2);
    fill(i % 3 ? GULP_JAW.h : GULP_JAW.y, mx, my, i % 2 ? 2 : 3, 1);
  }
  strip(2, 5, GULP_JAW.y);
  strip(0, 2, GULP_JAW.R);
  strip(0, 1, GULP_JAW.r);
  // The teeth, long and short in turn, pointing out of the lip.
  const along = vert ? w : h;
  for (let s = 1, i = 0; s < along - 1; s += 4, i++) {
    const len = i % 2 ? 3 : 4;
    for (let j = 0; j < len; j++) {
      const wd = j < len - 1 ? 2 : 1;
      const c = j < len - 1 ? GULP_JAW.W : GULP_JAW.w;
      if (lip === 'bottom') fill(c, x + s, by + bh + j, wd, 1);
      else if (lip === 'top') fill(c, x + s, by - 1 - j, wd, 1);
      else if (lip === 'right') fill(c, bx + bw + j, y + s, 1, wd);
      else fill(c, bx - 1 - j, y + s, 1, wd);
    }
  }
}

// LooseTooth: the tooth, out at last. It wobbles where it is while it warns
// (the line it will fly along shown dotted, aimed at you and following you
// until a third of a second before), then flies and ricochets round the box,
// a little quicker off each wall, with the next stretch of its path always
// dotted ahead of it. At the end it sinks away. (`free`: torn out of his
// lower jaw, it can fly any way; otherwise it's spat from his mouth at the
// right wall, and flies left.)
class LooseTooth {
  constructor({ box, x = box.x + box.w - 6, y, warn, follow = null, heading = null, speed = 88, top = 112, life = 3.5, free = false, scale = 1 }) {
    Object.assign(this, { box, x, y, warn, follow, heading, life, top, free, scale });
    this.spd = speed;
    this.dir = Math.PI;
    this.r = 3.4 * scale;
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.spin = 0;
    this.bounces = 0;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  // One step along, off the walls; returns how many walls it hit.
  static step(s, b, d) {
    let hit = 0;
    s.x += Math.cos(s.dir) * d;
    s.y += Math.sin(s.dir) * d;
    const r = s.r;
    if (s.x < b.x + r) { s.x = 2 * (b.x + r) - s.x; s.dir = Math.PI - s.dir; hit++; }
    if (s.x > b.x + b.w - r) { s.x = 2 * (b.x + b.w - r) - s.x; s.dir = Math.PI - s.dir; hit++; }
    if (s.y < b.y + r) { s.y = 2 * (b.y + r) - s.y; s.dir = -s.dir; hit++; }
    if (s.y > b.y + b.h - r) { s.y = 2 * (b.y + b.h - r) - s.y; s.dir = -s.dir; hit++; }
    return hit;
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.warn) {
      if (this.follow && this.age < this.warn - 0.33) {
        const tx = this.follow.x + (this.heading?.x ?? 0) * 0.3;
        const ty = this.follow.y + (this.heading?.y ?? 0) * 0.3;
        let a = Math.atan2(ty - this.y, tx - this.x);
        // (Never flat along the wall it starts on.)
        if (!this.free) {
          const off = ((a - Math.PI + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          a = Math.PI + Math.max(-1.15, Math.min(1.15, off));
        }
        this.dir = a;
      }
      return;
    }
    if (!this.active) {
      // Sinking, done.
      this.y += 22 * dt;
      this.spin += dt * 2;
      return;
    }
    if (LooseTooth.step(this, this.box, this.spd * dt)) {
      this.bounces++;
      this.spd = Math.min(this.top, this.spd + 5);
      this.rang = this.age;
    }
    this.spin += dt * 9;
  }

  isGone() {
    return this.age > this.warn + this.life + 1.4;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  // Where it goes over the next `len` px.
  path(len) {
    const s = { x: this.x, y: this.y, dir: this.dir, r: this.r };
    const out = [];
    for (let d = 0; d < len; d += 3) {
      LooseTooth.step(s, this.box, 3);
      out.push([s.x, s.y]);
    }
    return out;
  }

  draw(ctx) {
    TOOTH ??= artOf('gulpLooseTooth');
    const frame = TOOTH.frames[0];
    const b = this.box;
    ctx.save();
    if (this.age < this.warn && !this.free) {
      // His mouth at the wall, the tooth wobbling in it.
      const my = this.y;
      const mx = b.x + b.w + 3;
      ctx.fillStyle = '#1b1a22';
      ctx.beginPath();
      ctx.arc(mx, my, 13, Math.PI / 2, Math.PI * 1.5);
      ctx.fill();
      ctx.fillStyle = '#6a2226';
      ctx.beginPath();
      ctx.arc(mx, my, 11, Math.PI / 2, Math.PI * 1.5);
      ctx.fill();
      ctx.fillStyle = '#f4f0dc';
      for (let k = 0; k < 7; k++) {
        const a = Math.PI / 2 + ((k + 0.5) / 7) * Math.PI;
        ctx.fillRect(Math.round(mx + Math.cos(a) * 10), Math.round(my + Math.sin(a) * 10), 2, 2);
      }
    }
    if (this.age < this.warn) {
      // The line it will fly along.
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.75;
      ctx.fillStyle = '#f4f0dc';
      for (const [i, [x, y]] of this.path(66).entries()) if (i % 2 === 0) ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      ctx.globalAlpha = 1;
      const wob = Math.sin(this.age * 38) * 0.35;
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.PI / 2 + wob);
      ctx.scale(this.scale, this.scale);
      ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
      ctx.restore();
      return;
    }
    if (this.active) {
      // Where it goes next, a short way ahead.
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#e8e090';
      for (const [i, [x, y]] of this.path(30).entries()) if (i % 2 === 1) ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      // A flash where it last struck a wall.
      if (this.rang !== undefined && this.age - this.rang < 0.15) {
        ctx.globalAlpha = 1 - (this.age - this.rang) / 0.15;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = Math.max(0, 1 - (this.age - this.warn - this.life) / 1.2) * 0.6;
    }
    ctx.translate(this.x, this.y);
    ctx.rotate(this.spin);
    ctx.scale(this.scale, this.scale);
    ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
    ctx.restore();
  }
}
let TOOTH = null;

// Peal: one toll of the great bell, rung out as rings round it at set
// radii. While it warns the rings bloom out from the bell, dotted; then they
// ring (and hurt) for a moment. Between the rings is safe.
class Peal {
  constructor({ box, cx, cy, radii, warn, life = 0.42, thick = 5, tone = 0, bell = true }) {
    Object.assign(this, { box, cx, cy, radii, warn, life, thick, tone, bell });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.3;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const d = Math.hypot(px - this.cx, py - this.cy);
    let g = Infinity;
    for (const R of this.radii) g = Math.min(g, Math.abs(d - R) - this.thick / 2);
    return g;
  }

  draw(ctx) {
    ctx.save();
    // The great bell, huge in the corner, its bronze lip and dark mouth
    // showing, shaking as he thrashes it.
    const shake = this.age < this.warn + this.life ? Math.sin(this.age * 50) * 1.5 : 0;
    const bx = this.cx + shake;
    // (An echo off the wall has no bell: just a shiver where the rings come from.)
    if (!this.bell) {
      ctx.fillStyle = '#cfe8d0';
      ctx.fillRect(Math.round(bx) - 1, Math.round(this.cy) - 12, 2, 24);
    }
    if (this.bell) for (const [r, c] of [[25, '#1b1a22'], [24, '#b08a3a'], [21, '#e8c870'], [18, '#6a5020'], [14, '#1b1a22']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(bx, this.cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Verdigris on the lip.
    ctx.fillStyle = '#5aa890';
    for (let k = 0; k < (this.bell ? 10 : 0); k++) {
      const a = k * 0.63;
      ctx.fillRect(Math.round(bx + Math.cos(a) * 22), Math.round(this.cy + Math.sin(a) * 22), 2, 1);
    }
    // Brighter as the peal rises.
    const colour = ['#c8a850', '#d8b860', '#e8c870', '#f0d884', '#f8e49a', '#fff0b4'][Math.min(5, this.tone)];
    if (this.age < this.warn) {
      const bloom = Math.min(1, this.age / (this.warn * 0.45));
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.65;
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      for (const R of this.radii) {
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, Math.max(1, R * bloom), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    const over = this.age - this.warn - this.life;
    // (22 Nov 2026, draft: the spent rings that fade out are fainter, so they don't read as live ones.)
    ctx.globalAlpha = over > 0 ? Math.max(0, 1 - over / 0.3) * 0.22 : 1;
    ctx.shadowColor = '#b08a3a';
    ctx.shadowBlur = 5;
    for (const R of this.radii) {
      // A ring of sound: thick, trembling, a pale line along its middle.
      const r = R + (over > 0 ? over * 24 : 0);
      // (A dark edge under each live ring, so the gaps between the rings read as dark, safe water.)
      if (over <= 0) {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(6, 18, 16, 0.7)';
        ctx.lineWidth = this.thick + 4;
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = over > 0 ? 1.5 : this.thick + Math.sin(this.age * 60) * 0.6;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, r, 0, Math.PI * 2);
      ctx.stroke();
      if (over <= 0) {
        ctx.strokeStyle = '#fffbe8';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, r, this.age * 3, this.age * 3 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  }
}

// Whirl: his breath, drawing the whole box in. The water whirls in toward
// his throat in the middle (and carries you with it: `carry`), and then,
// after a hush, out again. His throat hurts. Where his bubbles will spiral
// in is shown dotted while it warns, and faintly all through.
class Whirl {
  constructor({ box, warn, inhale, hush, blow, arms = 3, rho0 = 60, vr = 22, spin = 1.15, turn = 0.7, theta0 = 0, r = 6, face = false, cx = box.x + box.w / 2, cy = box.y + box.h / 2 }) {
    Object.assign(this, { box, warn, inhale, hush, blow, arms, rho0, vr, spin, turn, theta0, r, face, cx, cy });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
  }

  get inAt() { return this.warn; }
  get hushAt() { return this.warn + this.inhale; }
  get outAt() { return this.warn + this.inhale + this.hush; }
  get endAt() { return this.outAt + this.blow; }

  // +1 breathing in, -1 out, 0 neither.
  way(t = this.age) {
    if (t >= this.inAt && t < this.hushAt) return 1;
    if (t >= this.outAt && t < this.endAt) return -1;
    return 0;
  }

  // How hard it draws you, rising through the breath in.
  strength(t = this.age) {
    const w = this.way(t);
    if (w > 0) return 34 + 20 * Math.min(1, (t - this.inAt) / this.inhale);
    if (w < 0) return 36;
    return 0;
  }

  carry(p, dx, dy, dt) {
    const w = this.way();
    if (!w) return;
    const ex = this.cx - p.x;
    const ey = this.cy - p.y;
    const d = Math.hypot(ex, ey);
    if (d < 0.5) return;
    const s = this.strength() * w * dt;
    p.x += (ex / d) * s;
    p.y += (ey / d) * s;
  }

  // Where arm `k` crosses radius `rho` now.
  armAngle(k, rho, t = this.age) {
    return this.theta0 + (k * Math.PI * 2) / this.arms + this.turn * (t - this.inAt) + (this.spin - this.turn) * (this.rho0 - rho) / this.vr;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age > this.endAt + 0.3;
  }

  edgeDistance(px, py) {
    if (this.age < this.inAt || this.age >= this.endAt) return Infinity;
    return Math.hypot(px - this.cx, py - this.cy) - this.r;
  }

  draw(ctx) {
    const { cx, cy } = this;
    const t = this.age;
    const w = this.way();
    ctx.save();
    if (t < this.inAt) ctx.globalAlpha = Math.floor(t * 10) % 2 ? 0.35 : 0.8;
    else if (t >= this.endAt) ctx.globalAlpha = Math.max(0, 1 - (t - this.endAt) / 0.3);
    // The arms the bubbles will come in along (dotted; faint once they're coming).
    if (t < this.hushAt) {
      const a0 = ctx.globalAlpha;
      ctx.globalAlpha = a0 * (t < this.inAt ? 0.9 : 0.3);
      ctx.fillStyle = '#d4f2fa';
      for (let k = 0; k < this.arms; k++) {
        for (let rho = this.r + 4; rho < this.rho0 - 2; rho += 4) {
          const a = this.armAngle(k, rho, Math.max(t, this.inAt));
          ctx.fillRect(Math.round(cx + Math.cos(a) * rho), Math.round(cy + Math.sin(a) * rho), 1, 1);
        }
      }
      ctx.globalAlpha = a0;
    }
    // Streaks in the water, whirling in (or blown out; grey and still in the hush).
    const dir = this.spin > 0 ? 1 : -1;
    ctx.fillStyle = w ? '#d4f2fa' : '#8a8a84';
    const a1 = ctx.globalAlpha;
    ctx.globalAlpha = a1 * (w ? 0.6 : 0.3);
    for (let i = 0; i < 18; i++) {
      const base = (i * 23) % 50;
      const moved = w > 0 ? -(t - this.inAt) * 30 : w < 0 ? (t - this.outAt) * 40 : 0;
      const rho = 10 + ((((base + moved) % 50) + 50) % 50);
      const a = i * 2.39996 + dir * (w > 0 ? (t - this.inAt) * 0.9 : 0) + dir * (60 - rho) * 0.03;
      const x = cx + Math.cos(a) * rho;
      const y = cy + Math.sin(a) * rho;
      ctx.fillRect(Math.round(x), Math.round(y), 3, 1);
    }
    ctx.globalAlpha = a1;
    // (`face`: his mouth, wide open in the middle of the box: hide, lips and
    // a ring of big needle teeth pointing in round his throat.)
    if (this.face) {
      const sw = t >= this.hushAt && t < this.outAt ? 1 + 0.3 * Math.sin(((t - this.hushAt) / this.hush) * Math.PI) : 1;
      const L = (this.r + 8) * sw;
      for (const [d, c] of [[4, '#1b1a22'], [3, '#4a5a1c'], [1, '#7a8a2a'], [-1, '#c8c050'], [-3, '#6a2226']]) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.ellipse(cx, cy, L + d, (L + d) * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2 + t * dir * 0.25;
        const len = k % 2 ? 4 : 6;
        const x0 = cx + Math.cos(a) * (L - 3);
        const y0 = cy + Math.sin(a) * (L - 3) * 0.9;
        const x1 = cx + Math.cos(a) * (L - 3 - len);
        const y1 = cy + Math.sin(a) * (L - 3 - len) * 0.9;
        for (const [c, lw] of [['#1b1a22', 3], ['#f4f0dc', 1.5]]) {
          ctx.strokeStyle = c;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }
    }
    // His throat: dark, a ring of needle teeth round it, swelling before he blows.
    const swell = t >= this.hushAt && t < this.outAt ? 1 + 0.25 * Math.sin(((t - this.hushAt) / this.hush) * Math.PI) : 1;
    const R = (this.r + 3) * swell;
    ctx.fillStyle = '#1b1a22';
    ctx.beginPath();
    ctx.arc(cx, cy, R + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a2226';
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a0e12';
    ctx.beginPath();
    ctx.arc(cx, cy, R - 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4f0dc';
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + t * dir * 0.6;
      ctx.fillRect(Math.round(cx + Math.cos(a) * (R - 1)), Math.round(cy + Math.sin(a) * (R - 1)), 1, 1);
      ctx.fillRect(Math.round(cx + Math.cos(a) * (R - 2.5)), Math.round(cy + Math.sin(a) * (R - 2.5)), 1, 1);
    }
    ctx.restore();
  }
}

// SwirlBubble: a bubble riding the whirl in, along its arm: in by `vr` a
// second, round by `spin`. (Where it is comes from its age.) In the hush it
// pops (`popAt`), harmless.
class SwirlBubble {
  constructor({ cx, cy, rho, theta, vr, spin, age = 0, grace = 0 }) {
    Object.assign(this, { cx, cy, rho, theta, vr, spin, age });
    // (`grace`: harmless, blinking, for this long after it appears.)
    this.safeUntil = age + grace;
    this.r = 4.2;
    this.dmg = null;
    // (Only one bubble in four can be grazed: there are so many, packed in
    // walls, that grazing them all was SP for free.)
    this.grazed = Math.random() < 0.75;
    this.drives = true;
    this.popAt = Infinity;
    this.update(0);
  }

  get rhoNow() {
    return this.rho - this.vr * this.age;
  }

  update(dt) {
    this.age += dt;
    const rho = this.rhoNow;
    const th = this.theta + this.spin * this.age;
    this.x = this.cx + Math.cos(th) * rho;
    this.y = this.cy + Math.sin(th) * rho;
  }

  isGone() {
    return this.rhoNow < 5 || this.age > this.popAt + 0.2;
  }

  edgeDistance(px, py) {
    if (this.age >= this.popAt || this.age < this.safeUntil || this.rhoNow < 7) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - this.r;
  }

  draw(ctx) {
    BUBBLE ??= artOf('gulpBubble');
    ctx.save();
    if (this.age >= this.popAt) {
      // Popped: a ring of froth, gone.
      const k = (this.age - this.popAt) / 0.2;
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.strokeStyle = '#d4f2fa';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3 + k * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (this.age < this.safeUntil) ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.75;
    // (Shrinking as it nears his throat.)
    const frame = BUBBLE.frames[Math.floor(this.age / 0.3) % 2];
    const s = this.rhoNow < 12 ? Math.max(0.4, this.rhoNow / 12) : 1;
    ctx.translate(this.x, this.y);
    ctx.scale(s, s);
    ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
    ctx.restore();
  }
}
let BUBBLE = null;

// ---------------------------------------------------------------------------
// Fang: one of his fangs stabbing into the stage, a column of him: an upper
// one down from the top, or a lower one up from the bottom, `depth` of the
// way across (you can slip under or over a short one; two at once at the
// same place, top and bottom, close the whole column). It shows first,
// dotted, its tip glinting at the edge, and follows you until 0.4 s
// before it comes.
class Fang {
  constructor({ box, x, warn, up = false, depth = 0.62, follow = null, half = 12 }) {
    Object.assign(this, { box, x, warn, up, depth, follow, half });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.down = 0.16;
    this.hold = 0.25;
    this.up2 = 0.2;
    this.thudded = false;
  }

  get end() {
    return this.warn + this.down + this.hold + this.up2;
  }

  reach() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    const full = this.box.h * this.depth;
    if (t < this.down) return full * (t / this.down);
    if (t < this.down + this.hold) return full;
    return full * Math.max(0, 1 - (t - this.down - this.hold) / this.up2);
  }

  update(dt) {
    this.age += dt;
    if (this.follow && this.age < this.warn - 0.4) {
      const b = this.box;
      const goal = Math.min(b.x + b.w - this.half + 2, Math.max(b.x + this.half - 2, this.follow.x));
      this.x += Math.max(-150 * dt, Math.min(150 * dt, goal - this.x));
    }
  }

  isGone() {
    return this.age >= this.end + 0.05;
  }

  // Its rectangle at reach `r`: [x, y, w, h].
  rect(r) {
    const b = this.box;
    return this.up ? [this.x - this.half, b.y + b.h - r, this.half * 2, r + 2] : [this.x - this.half, b.y - 2, this.half * 2, r + 2];
  }

  edgeDistance(px, py) {
    const r = this.reach();
    if (r <= 0.5) return Infinity;
    const [x, y, w, h] = this.rect(r);
    return rectGap(px, py, x, y, w, h);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    if (this.age < this.warn) {
      const [x, y, w, h] = this.rect(b.h * this.depth);
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.75;
      ctx.strokeStyle = '#f4f0dc';
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, w - 1, h - 1);
      ctx.setLineDash([]);
      // The fang's tip, glinting at the edge it comes from.
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      const k = Math.min(1, this.age / this.warn);
      const len = Math.round(2 + k * 6);
      ctx.fillRect(Math.round(this.x - 2), this.up ? b.y + b.h - len : b.y, 4, len);
      ctx.restore();
      return;
    }
    const r = this.reach();
    if (r > 0.5) {
      const [x, y, w, h] = this.rect(r);
      drawJawSlab(ctx, x, y, w, h, this.up ? 'top' : 'bottom');
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SWALLOWED. He gulps you down, and you're inside him, in his gullet: the
// SHADOW SWIMS (the only time it does): hold a way to kick, and it glides on
// and slows, floaty, the water always running back down his throat behind
// you (toward the acid of his stomach, at the left). His gullet scrolls past
// as you swim up it, winding and narrowing as you go; its walls hurt (and
// you slide off them). From the start you're taught it gently: wide and
// straight, and the acid harmless till it blinks; then his swallowed junk
// comes down the throat at you, bubbles, and his toothache: red throbs down
// the nerve from the sore root of his tooth. At the end it opens out into
// his gills, and the light.
// Gullet is the whole of it, and also the rules the SHADOW moves by in
// there (`mover()`, which the dodging bot tries its moves with too).
// `t` is seconds since he swallowed you.
const SWIM_KICK = 230;
const SWIM_DRAG = 2.6;
const SWIM_FLOW = 26;

class Gullet {
  constructor({ box, length, scroll = 40, teach = 2.2 }) {
    Object.assign(this, { box, length, scroll, teach });
    this.t = 0;
    this.age = 0;
    this.dmg = null;
    this.grazed = true;
    this.drives = true;
    this.acid = box.x + 14;
  }

  // How far in (0 at the start, 1 once it's at its narrowest and windiest),
  // and how far open toward the gills at the end.
  wind(t) { return Math.min(1, Math.max(0, (t - this.teach) / 5)); }
  opening(t) { return Math.min(1, Math.max(0, (t - (this.length - 1.6)) / 1.1)); }

  // The middle of the gullet at screen x (at time t), and its half-height.
  centre(x, t = this.t) {
    const b = this.box;
    const s = this.scroll * t + (x - b.x);
    const k = this.wind(t) * (1 - this.opening(t));
    return b.y + b.h / 2 + k * 34 * Math.sin(s * 0.017) + k * 9 * Math.sin(s * 0.043 + 1);
  }

  half(x, t = this.t) {
    const b = this.box;
    const s = this.scroll * t + (x - b.x);
    const k = this.wind(t);
    return 64 - k * 33 + k * 5 * Math.sin(s * 0.031) + this.opening(t) * 80;
  }

  // For the bot: a copy of the SHADOW's state to try moves with.
  simState(soul) {
    return { x: soul.x, y: soul.y, vx: soul.swimVx ?? 0, vy: soul.swimVy ?? 0, t: this.t };
  }

  // Moves a state on by `dt` with `dir` held ([dx, dy]).
  advance(st, dir, focus, dt, box) {
    st.t += dt;
    st.vx += dir[0] * SWIM_KICK * dt;
    st.vy += dir[1] * SWIM_KICK * dt;
    const drag = Math.exp(-SWIM_DRAG * dt);
    st.vx *= drag;
    st.vy *= drag;
    st.x += (st.vx - SWIM_FLOW) * dt;
    st.y += st.vy * dt;
    st.x = Math.min(Math.max(st.x, box.x + 5), box.x + box.w - 5);
    // His slick walls: you slide off them (and, touching, they hurt).
    const c = this.centre(st.x, st.t);
    const h = this.half(st.x, st.t) - 1;
    if (st.y < c - h) { st.y = c - h; st.vy = Math.abs(st.vy) * 0.5 + 10; }
    if (st.y > c + h) { st.y = c + h; st.vy = -Math.abs(st.vy) * 0.5 - 10; }
    st.y = Math.min(Math.max(st.y, box.y + 5), box.y + box.h - 5);
    return st;
  }

  // The rules the SHADOW moves by in here (soul.mover).
  mover() {
    return {
      update: (soul, dt, input) => {
        const dir = [(input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0), (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0)];
        const st = this.simState(soul);
        this.advance(st, dir, false, dt, this.box);
        soul.x = st.x;
        soul.y = st.y;
        soul.swimVx = st.vx;
        soul.swimVy = st.vy;
        soul.focused = false;
      },
      simState: (soul) => this.simState(soul),
      advance: (st, dir, focus, dt, box) => this.advance(st, dir, focus, dt, box),
    };
  }

  update(dt) {
    this.age += dt;
    this.t += dt;
  }

  isGone() {
    return this.t > this.length + 0.4;
  }

  edgeDistance(px, py) {
    if (this.t >= this.length) return Infinity;
    // The walls (from the start: they're why it's a throat), and the acid
    // (once you've had the gentle start).
    let d = this.half(px) - Math.abs(py - this.centre(px));
    if (this.t >= this.teach) d = Math.min(d, px - this.acid);
    return d;
  }

  draw(ctx) {
    const b = this.box;
    const t = this.t;
    const fade = Math.min(1, t / 0.3) * (t > this.length ? Math.max(0, 1 - (t - this.length) / 0.4) : 1);
    if (fade <= 0) return;
    ctx.save();
    ctx.globalAlpha = fade;
    // The flesh round it all, dark.
    ctx.fillStyle = '#1e0609';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    // The gullet itself, column by column: its lining, lighter down the
    // middle, the walls edged with a darker, glistening rim.
    for (let x = b.x; x < b.x + b.w; x += 2) {
      const c = this.centre(x + 1);
      const h = this.half(x + 1);
      ctx.fillStyle = '#5a1a20';
      ctx.fillRect(x, Math.round(c - h), 2, Math.round(h * 2));
      ctx.fillStyle = '#7a2a2c';
      ctx.fillRect(x, Math.round(c - h * 0.55), 2, Math.round(h * 1.1));
      ctx.fillStyle = '#c84a3a';
      ctx.fillRect(x, Math.round(c - h) - 1, 2, 2);
      ctx.fillRect(x, Math.round(c + h) - 1, 2, 2);
      ctx.fillStyle = '#e8897a';
      if ((x + Math.round(this.scroll * t)) % 8 < 2) {
        ctx.fillRect(x, Math.round(c - h) + 1, 2, 1);
        ctx.fillRect(x, Math.round(c + h) - 2, 2, 1);
      }
    }
    // Rings of muscle down his throat, sliding past as you swim.
    ctx.fillStyle = 'rgba(30, 6, 10, 0.45)';
    const off = (this.scroll * t) % 22;
    for (let x = b.x + 22 - off; x < b.x + b.w; x += 22) {
      const c = this.centre(x);
      const h = this.half(x);
      ctx.fillRect(Math.round(x), Math.round(c - h), 2, Math.round(h * 2));
    }
    // The acid of his stomach behind you, bubbling green (blinking until
    // it hurts).
    const acidOn = t >= this.teach;
    ctx.globalAlpha = fade * (acidOn ? 1 : Math.floor(t * 6) % 2 ? 0.35 : 0.75);
    ctx.fillStyle = '#4a7a2a';
    ctx.fillRect(b.x, b.y, this.acid - b.x, b.h);
    ctx.fillStyle = '#a8d84a';
    for (let y = b.y + 2; y < b.y + b.h; y += 5) ctx.fillRect(Math.round(this.acid - 2 + Math.sin(y * 0.7 + t * 9) * 2), y, 2, 2);
    ctx.globalAlpha = fade;
    // His gills at the end: the light through the slits.
    const open = this.opening(t);
    if (open > 0) {
      const gx = b.x + b.w - 26;
      for (let i = 0; i < 3; i++) {
        const y = b.y + b.h / 2 + (i - 1) * 30;
        const g = ctx.createRadialGradient(gx + 12, y, 0, gx + 12, y, 34);
        g.addColorStop(0, `rgba(230, 250, 255, ${0.8 * open})`);
        g.addColorStop(1, 'rgba(230, 250, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - 24, y - 34, 70, 68);
        ctx.fillStyle = `rgba(255, 255, 255, ${open})`;
        ctx.fillRect(gx + 10, y - 12, 4, 24);
      }
    }
    ctx.restore();
  }
}

// GiantEye: his great pale eye, as big as your whole self, watching you
// from the top of the box while he breathes you in (harmless; it follows
// you).
class GiantEye {
  constructor({ x, y, r = 13, follow, from, until }) {
    Object.assign(this, { x, y, r, follow, from, until });
    this.age = 0;
    this.dmg = null;
    this.grazed = true;
    this.harmless = true;
  }

  update(dt) { this.age += dt; }
  isGone() { return this.age > this.until + 0.4; }
  edgeDistance() { return Infinity; }

  draw(ctx) {
    const t = this.age;
    if (t < this.from) return;
    const open = Math.min(1, (t - this.from) / 0.4) * (t > this.until ? Math.max(0, 1 - (t - this.until) / 0.4) : 1);
    // (A slow blink now and then: it's worse when it opens again.)
    const blink = (t % 3.1) < 0.12 ? 0.15 : 1;
    const { x, y, r } = this;
    ctx.save();
    // The hide round it, mottled.
    ctx.fillStyle = '#4a5a1c';
    ctx.beginPath();
    ctx.ellipse(x, y, r + 6, (r + 5) * open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a8a2a';
    ctx.beginPath();
    ctx.ellipse(x, y, r + 4, (r + 3) * open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8c050';
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3;
      ctx.fillRect(Math.round(x + Math.cos(a) * (r + 3)), Math.round(y + Math.sin(a) * (r + 2) * open), 2, 1);
    }
    // The eye: sick pale yellow, a red rim, a slot of a pupil on you.
    const h = r * open * blink;
    if (h > 0.8) {
      ctx.fillStyle = '#c84a3a';
      ctx.beginPath();
      ctx.ellipse(x, y, r + 1, h + 1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eef2d4';
      ctx.beginPath();
      ctx.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8e090';
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.75, h * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      const a = Math.atan2(this.follow.y - y, this.follow.x - x);
      const px = x + Math.cos(a) * r * 0.45;
      const py = y + Math.sin(a) * h * 0.45;
      ctx.fillStyle = '#1b1a22';
      ctx.fillRect(Math.round(px - 1.5), Math.round(py - h * 0.6), 3, Math.max(1, Math.round(h * 1.2)));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(x - r * 0.45), Math.round(y - h * 0.5), 2, 2);
      // Red veins.
      ctx.fillStyle = '#c84a3a';
      ctx.fillRect(Math.round(x + r * 0.55), Math.round(y - 1), 3, 1);
      ctx.fillRect(Math.round(x - r * 0.8), Math.round(y + 2), 3, 1);
    }
    ctx.restore();
  }
}


// When things happen in it (seconds of the finale), and how the stage looks.
const LG = {
  // The opening: he rears, roars, slams; the box tears out over the whole stage.
  slam: 0.95,
  widen: 0.5,
  // Part 1, THE WOBBLY TOOTH (2.2-12): his fangs, then the tooth flies loose.
  // `up`: a lower fang, up from the bottom; `pair`: both at once, top and
  // bottom, the whole column; `more`: other fangs as well, well away from you.
  fangs: [
    { at: 2.2, warn: 1.0 },
    { at: 2.95, warn: 0.85, up: true },
    { at: 3.7, warn: 0.85, pair: true },
    { at: 4.45, warn: 0.8, more: 2 },
    { at: 5.2, warn: 0.8, up: true, more: 2 },
    { at: 5.95, warn: 0.8, pair: true, more: 2 },
    { at: 6.7, warn: 0.75, more: 3 },
    { at: 7.4, warn: 0.75, up: true, more: 3 },
    { at: 9.7, warn: 0.8, pair: true },
    { at: 10.7, warn: 0.8, pair: true, more: 1 },
  ],
  tooth: 8.1,
  toothWarn: 0.85,
  // Part 2, BELL TOLL (12-21.5): the bell, and from the fifth toll its echo
  // off the far wall too; then the BONG.
  tolls: [
    { at: 12.3, warn: 0.8 }, { at: 13.2, warn: 0.7 }, { at: 14.0, warn: 0.65 }, { at: 14.8, warn: 0.65 },
    { at: 15.55, warn: 0.6 }, { at: 16.25, warn: 0.55 }, { at: 16.9, warn: 0.55 }, { at: 17.55, warn: 0.5 },
  ],
  doubleFrom: 4,
  // (draft, 23 Nov 2026: 18.25 before; its BONG, 0.6 s after, now rings on a beat of the song.)
  bong: 18.35,
  // Part 3, DEEP SUCK and SWALLOWED (21.4-39.6): he breathes it all in, then
  // gulps you down; you swim up his gullet and out of his gills; he coughs
  // up everything else after you.
  whirl: 21.4,
  breath: { warn: 0.8, inhale: 3.6, hush: 0.15, blow: 0, arms: 8 },
  emit: 0.24,
  swallow: 25.95,
  swim: 11.2,
  cough: 37.3,
  coughBreath: { warn: 0.6, inhale: 0, hush: 0, blow: 3.6, arms: 0 },
  bursts: [0, 0.45, 0.9, 1.35, 1.8, 2.25],
  wave: 2.95,
  // The end: a flash, and he sags. (draft, 23 Nov 2026: 41.9 before; now on a beat.)
  flash: 41.75,
  end: 43.6,
};
// The whole stage, edge to edge (the box tears out over it).
const STAGE = { x: 3, y: 3, w: 314, h: 158 };

// How his stage looks at time `t` of it (gulperStage.js draws it).
function stageAt(t, hint) {
  const ease = (k) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
  const slamK = t - LG.slam;
  const flashK = t - LG.flash;
  const spent = ease((t - LG.flash) / 0.5);
  let shake = 0;
  if (slamK > 0 && slamK < 0.5) shake = 3 * (1 - slamK / 0.5);
  // (He shudders with each toll, as he gulps you down, as he coughs, and all
  // through the coughing.)
  for (const toll of LG.tolls) { const k = t - toll.at - toll.warn; if (k > 0 && k < 0.25) shake = Math.max(shake, 1.5); }
  for (const at of [LG.swallow, LG.cough]) { const k = t - at; if (k > 0 && k < 0.5) shake = Math.max(shake, 3 * (1 - k / 0.5)); }
  if (t > LG.cough && t < LG.flash) shake = Math.max(shake, 1);
  if (flashK > 0 && flashK < 0.6) shake = 3;
  let flash = 0;
  if (slamK > 0 && slamK < 0.25) flash = 0.7 * (1 - slamK / 0.25);
  for (const at of [LG.swallow, LG.cough]) { const k = t - at; if (k > 0 && k < 0.3) flash = Math.max(flash, 0.6 * (1 - k / 0.3)); }
  if (flashK > 0 && flashK < 0.7) flash = 1 - flashK / 0.7;
  return {
    t,
    loom: (1 + 0.3 * ease(t / 0.7)) * (1 - 0.27 * spent),
    dark: ease(t / 0.9) * (1 - 0.6 * spent),
    water: ease((t - LG.slam) / 1.5) * (1 - 0.5 * spent),
    shake,
    flash,
    spent,
    say: t > 0.1 && t < 2.6,
    title: t < 0.4 ? 0 : t < 2.4 ? 1 : Math.max(0, 1 - (t - 2.4) / 0.4),
    hint,
  };
}

OLD_GULPER_ATTACKS.gulpLastGulp = (box, density, { Shot, rand, clamp }) => {
  let real = 0;
  const home = { x: box.x, y: box.y, w: box.w, h: box.h };
  const fired = new Set();
  const once = (key, at) => {
    if (fired.has(key) || real < at) return false;
    fired.add(key);
    return true;
  };
  let tooth = null;
  let toothRang;
  let whirl = null;
  let gullet = null;
  let cough = null;
  let emitted = 0;
  const swirls = [];
  let hint = null;
  const dir = Math.random() < 0.5 ? 1 : -1;
  const theta0 = rand(0, Math.PI * 2);
  // Which radii each toll rings at: three sets a third of a step apart, gone
  // round and round in a shuffled order, so any three tolls in a row leave
  // no spot of the stage safe.
  const STEP = 22;
  const order = [0, 7, 14].sort(() => Math.random() - 0.5);
  const offsets = LG.tolls.map((_, i) => order[i % 3]);
  const junk = ['gulpBubble', 'gulpSpoon', 'gulpBubble', 'gulpBone', 'gulpBubble', 'gulpButton'];
  return {
    duration: LG.end,
    // (Grazing doesn't cut this turn short, as it does others: the end
    // always plays.)
    keepsTime: true,
    update(dt, bullets, soul) {
      const step = dt / density;
      real += step;
      const before = bullets.length;
      if (real >= LG.slam && real < LG.slam + LG.widen + 0.1) {
        const k = Math.min(1, (real - LG.slam) / LG.widen);
        const e = k * k * (3 - 2 * k);
        for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (STAGE[key] - home[key]) * e;
      }
      const { x: X, y: Y, w: W, h: H } = box;

      // THE OPENING: he slams, and the box tears out over the whole stage.
      // (draft, 23 Nov 2026) The song stopped dead and his stinger in the silence (the great
      // gulp: finaleSounds.js), then ALL AT ONCE (G) on his slam. It used to start with the
      // taunt (the phase's `finale.music`), so it was somewhere else each time.
      if (once('cut', 0)) { music.play(null); sfx('stingGulper'); }
      if (once('slam', LG.slam)) { sfx('boom'); music.play('oldGulperBattle', null, 'G'); }

      // PART 1: THE WOBBLY TOOTH. His fangs stab into the stage at you.
      LG.fangs.forEach((f, i) => {
        if (!once('fang' + i, f.at)) return;
        sfx('creak');
        if (f.pair) {
          bullets.push(new Fang({ box, x: soul.x, warn: f.warn, follow: soul }));
          bullets.push(new Fang({ box, x: soul.x, warn: f.warn, follow: soul, up: true }));
        } else bullets.push(new Fang({ box, x: soul.x, warn: f.warn, follow: soul, up: Boolean(f.up) }));
        // (Others as well: whole columns, well away from you and from each
        // other, so there's always room either side of yours.)
        const taken = [soul.x];
        for (let n = 0; n < (f.more ?? 0); n++) {
          for (let tries = 0; tries < 20; tries++) {
            const x = rand(X + 14, X + W - 14);
            if (taken.some((o) => Math.abs(o - x) < (o === soul.x ? 64 : 40))) continue;
            taken.push(x);
            bullets.push(new Fang({ box, x, warn: f.warn + 0.1, depth: 1 }));
            break;
          }
        }
      });
      for (const b of bullets) if (b instanceof Fang && !b.thudded && b.age >= b.warn + b.down) { b.thudded = true; sfx('thud'); }
      // He bites down so hard on nothing that the wobbly tooth tears loose
      // at last, and ricochets round the stage, chipping off every wall.
      if (once('tooth', LG.tooth)) {
        sfx('clack');
        tooth = new LooseTooth({ box, x: X + W * 0.7, y: Y + 10, warn: LG.toothWarn, follow: soul, free: true, speed: 96, top: 124, life: 3.0, scale: 2.2 });
        bullets.push(tooth);
      }
      if (once('toothOut', LG.tooth + LG.toothWarn)) sfx('ping');
      if (tooth?.active && tooth.rang !== undefined && tooth.rang !== toothRang) {
        toothRang = tooth.rang;
        sfx('ping');
        for (const side of [-1, -0.5, 0, 0.5, 1]) {
          const a = tooth.dir + side * rand(0.6, 0.9);
          bullets.push(new Shot({ x: tooth.x, y: tooth.y, vx: Math.cos(a) * 50, vy: Math.sin(a) * 50, warn: 0.18, life: 2.4, art: 'gulpChip' }));
        }
      }

      // PART 2: BELL TOLL. His great bell (behind him, on the right of the
      // stage) peals; later its echo comes back off the far wall too.
      const bell = { x: X + W - 44, y: Y + H - 44 };
      const echo = { x: X - 14, y: Y + H / 2 };
      LG.tolls.forEach(({ at, warn }, i) => {
        if (once('toll' + i, at)) {
          const radii = [];
          for (let R = 14 + offsets[i]; R < Math.hypot(W, H) + 30; R += STEP) radii.push(R);
          const two = i >= LG.doubleFrom;
          bullets.push(new Peal({ box, cx: bell.x, cy: bell.y, radii, warn, thick: two ? 7 : 6, tone: Math.min(5, i), bell: true }));
          if (two) bullets.push(new Peal({ box, cx: echo.x, cy: echo.y, radii, warn, thick: 7, tone: Math.min(5, i), bell: false }));
        }
        if (once('ring' + i, at + warn)) sfx(i < LG.tolls.length - 1 ? 'toll' : 'dong');
      });
      // The BONG, and its echo back off the far wall: each a ring with a gap,
      // a way through 20-32 px to one side of you.
      const gapFrom = (ox, oy) => {
        const room = soul.y - (Y + 8) > Y + H - 8 - soul.y ? -1 : 1;
        const ty = clamp(soul.y + room * rand(20, 32), Y + 8, Y + H - 8);
        const tx = clamp(soul.x + rand(-6, 6), X + 6, X + W - 6);
        const reach = Math.hypot(tx - ox, ty - oy);
        return { angle: Math.atan2(ty - oy, tx - ox), width: 2 * Math.atan2(15, reach) };
      };
      if (once('bong', LG.bong)) {
        bullets.push(new Ring({ x: bell.x, y: bell.y, r: 4, grow: 110, thick: 4, warn: 0.6, life: 3.0, gap: gapFrom(bell.x, bell.y), color: '#fff0b4', glow: '#b08a3a' }));
      }
      if (once('bongSound', LG.bong + 0.6)) sfx('drownedBell');
      if (once('echo', LG.bong + 1.0)) {
        const oy = clamp(soul.y + rand(-20, 20), Y + 6, Y + H - 6);
        bullets.push(new Ring({ x: echo.x, y: oy, r: 3, grow: 100, thick: 3.4, warn: 0.5, life: 3.2, gap: gapFrom(echo.x, oy), color: '#cfe8d0', glow: '#b08a3a' }));
      }

      // PART 3: DEEP SUCK. His mouth opens on the middle of the stage, one
      // huge eye over it on you, and he breathes it all in.
      const B = LG.breath;
      if (once('whirl', LG.whirl)) {
        whirl = new Whirl({ box, ...B, cx: X + W * 0.56, cy: Y + H * 0.52, rho0: 175, vr: 36, spin: 0.7 * dir, turn: 0.42 * dir, theta0, r: 12, face: true });
        bullets.push(whirl);
        bullets.push(new GiantEye({ x: whirl.cx + 46, y: whirl.cy - 42, r: 14, follow: soul, from: 0, until: B.warn + B.inhale }));
        sfx('breath');
      }
      if (whirl && real < LG.swallow) {
        const t = real - LG.whirl;
        const inFrom = B.warn;
        const inTo = B.warn + B.inhale - 0.1;
        // (The arms are there all at once as he starts to breathe: bubbles
        // already strung along them, as if they'd been coming a while; they
        // blink a moment before they hurt, in case one is on you.)
        const pre = (whirl.rho0 - 20) / whirl.vr;
        const first = !emitted;
        while (t >= inFrom && inFrom - pre + emitted * LG.emit <= Math.min(t, inTo)) {
          const due = inFrom - pre + emitted * LG.emit;
          emitted++;
          for (let k = 0; k < whirl.arms; k++) {
            const bubble = new SwirlBubble({ cx: whirl.cx, cy: whirl.cy, rho: whirl.rho0, theta: whirl.armAngle(k, whirl.rho0, due), vr: whirl.vr, spin: whirl.spin, age: t - due, grace: first ? 0.6 : 0 });
            if (bubble.isGone()) continue;
            bullets.push(bubble);
            swirls.push(bubble);
          }
        }
        // The junk of his nest, sucked in off the wall behind you: from the
        // wall at your back, straight in at his throat through where you are
        // (it blinks at the wall first).
        const junkIn = Math.floor((t - B.warn - 0.3) / 0.34);
        if (t < B.warn + B.inhale - 0.6 && junkIn >= 0 && once('junkIn' + junkIn, 0)) {
          const a = Math.atan2(soul.y - whirl.cy, soul.x - whirl.cx) + rand(-0.12, 0.12);
          const ux = Math.cos(a);
          const uy = Math.sin(a);
          const reach = Math.min(ux ? (ux > 0 ? X + W - 3 - whirl.cx : X + 3 - whirl.cx) / ux : Infinity, uy ? (uy > 0 ? Y + H - 3 - whirl.cy : Y + 3 - whirl.cy) / uy : Infinity);
          bullets.push(new Shot({ x: whirl.cx + ux * reach, y: whirl.cy + uy * reach, vx: -ux * 96, vy: -uy * 96, warn: 0.45, life: Math.max(0.2, (reach - 14) / 96), art: ['gulpSpoon', 'gulpBone', 'gulpButton'][junkIn % 3] }));
        }
        whirl.carry(soul, 0, 0, step);
      }

      // SWALLOWED. He gulps you down: everything in the stage goes down with
      // you, and you're in his gullet, swimming.
      if (once('swallow', LG.swallow)) {
        sfx('plunge');
        for (const b of bullets) {
          if (b === whirl) continue;
          b.popAt = b.age;
          if (b instanceof Shot) b.life = Math.min(b.life, Math.max(0, b.age - b.warn));
        }
        whirl.age = Math.max(whirl.age, whirl.endAt);
        gullet = new Gullet({ box, length: LG.swim });
        bullets.push(gullet);
        soul.x = X + 70;
        soul.y = Y + H / 2;
        soul.swimVx = 0;
        soul.swimVy = 0;
        soul.mover = gullet.mover();
        hint = 'swallowed';
      }
      if (gullet && real < LG.cough) {
        const u = real - LG.swallow;
        const far = X + W - 4;
        // His swallowed junk, coming down his throat on the water at you
        // (blinking where it comes in), and bubbles with it.
        const k = Math.floor((u - 2.4) / 0.38);
        if (u > 2.4 && u < LG.swim - 1.6 && once('down' + k, 0)) {
          const c = gullet.centre(far);
          const h = gullet.half(far) - 6;
          const y = clamp(c + rand(-0.85, 0.85) * h, Y + 6, Y + H - 6);
          bullets.push(new Shot({ x: far, y, vx: -(gullet.scroll + rand(18, 40)), vy: rand(-6, 6), warn: 0.45, life: 9, art: junk[k % junk.length], wobble: k % 2 ? { frequency: 3, amplitude: 3 } : null }));
        }
        // His toothache: red throbs down the nerve from the sore root of
        // his tooth, up in the roof of his throat, each with a gap.
        const throb = Math.floor((u - 4.2) / 1.25);
        if (u > 4.2 && u < LG.swim - 1.8 && once('throb' + throb, 0)) {
          sfx('heartbeat');
          const ox = X + W * (0.45 + 0.2 * (throb % 2));
          const oy = gullet.centre(ox) - gullet.half(ox);
          const reach = Math.hypot(soul.x - ox, soul.y - oy);
          const side = rand(-1, 1) < 0 ? -1 : 1;
          const tx = soul.x + side * rand(18, 26);
          const gap = { angle: Math.atan2(soul.y - oy, tx - ox), width: 2 * Math.atan2(15, Math.max(reach, 20)) };
          bullets.push(new Ring({ x: ox, y: oy, r: 4, grow: 70, thick: 4, warn: 0.6, life: 2.6, gap, color: '#ff6a5a', glow: '#c84a3a' }));
        }
      }
      // Out through his gills, into the light: he coughs, and up comes
      // everything else after you.
      if (once('cough', LG.cough)) {
        // (Everything inside him stays inside him: his throat's throbs and
        // junk are gone as you come out.)
        for (const b of bullets) {
          if (b instanceof Ring) b.age = Math.max(b.age, b.warn + b.life);
          else if (b instanceof Shot) b.life = Math.min(b.life, Math.max(0, b.age - b.warn));
        }
        soul.mover = null;
        soul.vy = 0;
        soul.x = X + W - 26;
        soul.y = Y + H / 2;
        hint = 'none';
        sfx('cough');
        cough = new Whirl({ box, ...LG.coughBreath, cx: X + W * 0.48, cy: Y + H * 0.52, rho0: 175, vr: 36, spin: 0.7 * dir, turn: 0.42 * dir, theta0, r: 12, face: true });
        bullets.push(cough);
        bullets.push(new GiantEye({ x: cough.cx + 46, y: cough.cy - 42, r: 14, follow: soul, from: 0, until: cough.endAt }));
      }
      if (cough) {
        // Bursts of bubbles and junk out of his throat, packed too close to
        // slip between, each with two missing side by side (the gap), never
        // far round from where you are; then the biggest of all.
        const burst = (n, speed, holes, key, spread) => {
          const mine = Math.atan2(soul.y - cough.cy, soul.x - cough.cx);
          const turn = theta0 + (key / 4) * ((Math.PI * 2) / n);
          const want = mine + rand(-spread, spread);
          const gap = ((Math.round(((want - turn) / (Math.PI * 2)) * n - (holes - 1) / 2) % n) + n) % n;
          for (let j = 0; j < n; j++) {
            if ((j - gap + n) % n < holes) continue;
            const a = turn + (j / n) * Math.PI * 2;
            bullets.push(new Shot({ x: cough.cx + Math.cos(a) * 12, y: cough.cy + Math.sin(a) * 12, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, warn: 0.3, life: 3.6, art: junk[(j + key) % junk.length] }));
          }
        };
        LG.bursts.forEach((at, i) => {
          if (!once('burst' + i, LG.cough + cough.outAt + at)) return;
          if (i === 0) sfx('whoosh');
          burst(40, 64 + i * 4, 2, i, 0.9);
        });
        if (once('wave', LG.cough + cough.outAt + LG.wave)) {
          sfx('splashes');
          burst(56, 70, 4, 0, 0.5);
          burst(56, 60, 4, 2, 0.5);
          burst(56, 50, 4, 1, 0.5);
        }
        cough.carry(soul, 0, 0, step);
      }

      // THE END: he's spent. A flash, and the tooth sinks.
      if (once('flash', LG.flash)) {
        sfx('drownedBell');
        sfx('lastGulper'); // (draft) his last breath let out
        bullets.push(new Shot({ x: X + W * 0.45, y: Y + 6, vx: 4, vy: 22, harmless: true, life: 1.6, art: 'gulpLooseTooth' }));
      }

      // What his stage shows (gulperStage.js).
      box.tear = { gulper: stageAt(real, hint) };
      // Every piece of it hits a little harder than his usual (it's all he has).
      for (let i = before; i < bullets.length; i++) bullets[i].dmg = FINALE_DAMAGE;
    },
  };
};
