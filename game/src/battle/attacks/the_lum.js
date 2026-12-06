import { defineBulletArt } from '../projectiles.js';
import { withSnipes } from './snipes.js';

// The Lum's attacks. The last standing chimney of a burnt farmhouse, its fire
// never out. Everything it has is the house: loose bricks falling off the
// stack (each hangs over you, blinking, then drops and breaks in two along the
// floor), smoke rings blown across the box (the only safe place is the hole in
// the middle, and the hole is never quite where you are), sparks going up the
// flue in columns out of the floor (a glow shows where), and coals shovelled
// in high arcs that lie on the floor glowing and then pop. Once its hearth has
// caught (its second phase) it adds the blaze (fire across half the floor of
// the box, flickering first) and its own chimney pot, jumping off and banging
// round the box puffing smoke. It stands to the right of the box.
// (21 November 2026 (draft): the smoke rings and the flue sparks were rebuilt
// as the kettle and the kindling; see each for its rule.)
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`.
// `update` is given dt times `density`; a bullet's own clock is real time, so
// anything that waits on a warning goes by the bullet's own age. Anything
// that flies a set path (an arc onto a marked spot) is given its speed a frame
// after it's made, so the battle's speed setting doesn't bend it.

const LUM = {
  k: '#120c0c', b: '#7a3a2a', B: '#9a5038', n: '#5a2a20', m: '#3a2420', c: '#24201f', C: '#3e3633',
  s: '#6e6a66', S: '#8e8a84', p: '#b0683a', P: '#d08a54', o: '#7a4424',
  e: '#ff8c1a', E: '#ffd25e', y: '#fff4c8', r: '#a8401a', R: '#3a120a', g: '#8d8781', G: '#b4aea6',
};

// A brick, with a little mortar still on it.
defineBulletArt('lumBrick', {
  frames: [['mBBBBBBm', 'bBbbbbbn', 'bbbnbbbn', 'mnnnnnnm']],
  palette: LUM,
  hitbox: { w: 8, h: 4 },
});

// Half a brick, skidding.
defineBulletArt('lumHalf', {
  frames: [['BBBm', 'bbbn', 'nnnm']],
  palette: LUM,
  hitbox: { w: 4, h: 3 },
});

// A spark going up the flue.
defineBulletArt('lumSpark', {
  frames: [['.E.', 'EyE', '.e.', '.r.'], ['.e.', 'EyE', '.E.', '...']],
  palette: LUM,
  radius: 1.6,
  frameSeconds: 0.06,
});

// The glow on the floor where sparks are coming (harmless).
defineBulletArt('lumGlow', {
  frames: [['.r.r.r.', 'rerErer', '.r.r.r.'], ['..r.r..', '.rEyEr.', '..r.r..']],
  palette: LUM,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});

// A coal, glowing.
defineBulletArt('lumCoal', {
  frames: [['.CcC.', 'CrerC', 'ceEec', '.CrC.'], ['.CcC.', 'CeEeC', 'crerc', '.CrC.']],
  palette: LUM,
  radius: 2.4,
  frameSeconds: 0.2,
});

// Where a coal will land (harmless).
defineBulletArt('lumMark', {
  frames: [['r...r', '..e..', 'r...r'], ['.r.r.', 'r.e.r', '.r.r.']],
  palette: LUM,
  radius: 1,
  frameSeconds: 0.12,
  rim: false,
});

// The chimney pot, tumbling.
defineBulletArt('lumPot', {
  frames: [[
    'PPPPPPPPP',
    'RRRRRRRRo',
    '.pPpppoo.',
    '.pPpppoo.',
    '.pPpppoo.',
    '.pppppoo.',
    'PPPPPPPPo',
  ]],
  palette: LUM,
  radius: 4.2,
  spin: 4,
});

// A puff of soot (it stings).
defineBulletArt('lumPuff', {
  frames: [['.cCc.', 'cCgCc', 'CgGgC', '.cCc.'], ['..c..', '.cCc.', 'cCgCc', '.cCc.']],
  palette: LUM,
  radius: 2.4,
  frameSeconds: 0.18,
});

function tracker() {
  const heading = { x: 0, y: 0 };
  let seen = null;
  return {
    heading,
    see(soul, dt) {
      if (seen && dt > 0) {
        heading.x = heading.x * 0.85 + ((soul.x - seen.x) / dt) * 0.15;
        heading.y = heading.y * 0.85 + ((soul.y - seen.y) / dt) * 0.15;
      }
      seen = { x: soul.x, y: soul.y };
    },
  };
}

// A smoke ring blown across the box: a ring of soot puffs that grows as it
// drifts left. It hurts along the ring itself; the hole in the middle is safe.
// It blinks at the right edge for `warn` seconds first.
class SmokeRing {
  constructor({ x, y, vx, r0, grow, warn = 0.6, life = 2.4, puffs = 14 }) {
    Object.assign(this, { x, y, vx, r0, grow, warn, life, puffs });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.spin = Math.random() * 6;
  }

  get r() {
    return this.r0 + this.grow * Math.max(0, this.age - this.warn);
  }

  get active() {
    return this.age >= this.warn && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
    if (this.age >= this.warn) this.x += this.vx * dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.25;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.abs(Math.hypot(px - this.x, py - this.y) - this.r) - 2.6;
  }

  draw(ctx) {
    let alpha = 1;
    if (this.age < this.warn) alpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.6;
    const over = this.age - (this.warn + this.life);
    if (over > 0) alpha = Math.max(0, 1 - over / 0.25);
    ctx.save();
    ctx.globalAlpha = alpha;
    const r = this.r;
    const n = Math.max(this.puffs, Math.round(r * 0.9));
    for (let i = 0; i < n; i++) {
      const a = this.spin + (i / n) * Math.PI * 2 + this.age * 0.8;
      const x = Math.round(this.x + Math.cos(a) * r);
      const y = Math.round(this.y + Math.sin(a) * r);
      ctx.fillStyle = '#120c0c';
      ctx.fillRect(x - 3, y - 2, 6, 5);
      ctx.fillRect(x - 2, y - 3, 4, 7);
      ctx.fillStyle = i % 3 ? '#3e3633' : '#5e5856';
      ctx.fillRect(x - 2, y - 2, 4, 4);
      ctx.fillStyle = '#8d8781';
      ctx.fillRect(x - 1, y - 2, 2, 1);
    }
    ctx.restore();
  }
}

// The blaze: fire across part of the floor of the box. It flickers (a thin
// outline and a few flames) for `warn` seconds, then burns for `life`.
class Blaze {
  constructor({ box, x0, x1, height, warn = 0.85, life = 1.7 }) {
    Object.assign(this, { box, x0, x1, height, warn, life });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  get top() {
    const t = this.age - this.warn;
    const rise = t < 0 ? 0 : Math.min(1, t / 0.2);
    const fall = Math.max(0, Math.min(1, (this.age - this.warn - this.life) / 0.25));
    return this.box.y + this.box.h - this.height * rise * (1 - fall);
  }

  get active() {
    return this.age >= this.warn + 0.1 && this.age < this.warn + this.life;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.3;
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const dx = Math.max(this.x0 - px, 0, px - this.x1);
    const dy = Math.max(this.top + 3 - py, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const floor = this.box.y + this.box.h;
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.7;
      ctx.fillStyle = '#ff8c1a';
      const y = floor - this.height;
      for (let x = this.x0; x < this.x1; x += 4) ctx.fillRect(Math.round(x), Math.round(y), 2, 1);
      for (let x = this.x0 + 2; x < this.x1; x += 7) ctx.fillRect(Math.round(x), floor - 3 - ((x * 3) % 4), 1, 3);
      ctx.restore();
      return;
    }
    const top = this.top;
    const h = floor - top;
    if (h > 0.5) {
      for (let x = this.x0; x < this.x1; x += 2) {
        const lick = Math.sin(x * 0.7 + this.age * 14) * 3 + Math.sin(x * 0.31 - this.age * 9) * 2;
        const col = Math.max(0, h + lick);
        ctx.fillStyle = '#a8401a';
        ctx.fillRect(Math.round(x), Math.round(floor - col), 2, Math.round(col));
        ctx.fillStyle = '#ff8c1a';
        ctx.fillRect(Math.round(x), Math.round(floor - col * 0.75), 2, Math.round(col * 0.75));
        ctx.fillStyle = '#ffd25e';
        ctx.fillRect(Math.round(x), Math.round(floor - col * 0.4), 2, Math.round(col * 0.4));
      }
    }
    ctx.restore();
  }
}

// --- The kindling and the kettle (21 November 2026 (draft)) ---

// Along a broken line of points: where you are `s` pixels from its start.
function lumAlong(points, s) {
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const len = Math.hypot(bx - ax, by - ay);
    if (s <= len) return { x: ax + ((bx - ax) * s) / len, y: ay + ((by - ay) * s) / len };
    s -= len;
  }
  const [x, y] = points[points.length - 1];
  return { x, y };
}
function lumSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}

// KINDLING: sticks laid end to end across the floor of the box (harmless,
// brown), and the fire, once it catches at the first stick's end, runs
// along them one after another at a walking pace; each bit it's run over
// burns a moment behind it, then goes to ash. (Where the fire is comes from
// its age, so it can be read ahead.)
class Kindling {
  constructor({ points, warn, speed = 62, burn = 0.45 }) {
    Object.assign(this, { points, warn, speed, burn });
    this.len = points.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - points[i][0], y - points[i][1]), 0);
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
  }

  // How far along the fire has run, and how far behind it is still burning.
  front() { return Math.max(0, this.age - this.warn) * this.speed; }

  get active() { return this.age >= this.warn && this.front() - this.burn * this.speed < this.len; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.len / this.speed + this.burn + 0.6; }

  // The burning stretch: from (front - burn) to front, along the sticks.
  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const head = Math.min(this.front(), this.len);
    const tail = Math.max(0, this.front() - this.burn * this.speed);
    let best = Infinity;
    let s = 0;
    for (let i = 1; i < this.points.length; i++) {
      const [ax, ay] = this.points[i - 1];
      const [bx, by] = this.points[i];
      const len = Math.hypot(bx - ax, by - ay);
      const a = Math.max(tail, s);
      const b = Math.min(head, s + len);
      if (b > a) {
        const p = lumAlong(this.points, a);
        const q = lumAlong(this.points, b);
        best = Math.min(best, lumSegDist(px, py, p.x, p.y, q.x, q.y));
      }
      s += len;
    }
    return best - 3;
  }

  draw(ctx) {
    ctx.save();
    const head = Math.min(this.front(), this.len);
    const tail = Math.max(0, this.front() - this.burn * this.speed);
    // The sticks: brown where they're still whole, ash grey where the fire's been.
    let s = 0;
    for (let i = 1; i < this.points.length; i++) {
      const [ax, ay] = this.points[i - 1];
      const [bx, by] = this.points[i];
      const len = Math.hypot(bx - ax, by - ay);
      const done = Math.min(1, Math.max(0, (tail - s) / len));
      ctx.lineCap = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#3e3633';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * done, ay + (by - ay) * done); ctx.stroke();
      ctx.strokeStyle = '#7a4424';
      ctx.beginPath(); ctx.moveTo(ax + (bx - ax) * done, ay + (by - ay) * done); ctx.lineTo(bx, by); ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#b0683a';
      ctx.beginPath(); ctx.moveTo(ax + (bx - ax) * done, ay + (by - ay) * done - 1); ctx.lineTo(bx, by - 1); ctx.stroke();
      s += len;
    }
    if (this.age < this.warn) {
      // The match, at the end it'll catch from, blinking.
      const [x, y] = this.points[0];
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 1;
      ctx.fillStyle = '#ffd25e';
      ctx.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3);
      ctx.restore();
      return;
    }
    // The fire, licking along the burning stretch.
    if (head > tail) {
      for (let d = tail; d <= head; d += 3) {
        const p = lumAlong(this.points, d);
        const k = (d - tail) / Math.max(1, head - tail);
        const h = 2 + k * 4 + Math.sin(d + this.age * 20) * 1.5;
        ctx.fillStyle = '#a8401a';
        ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y - h), 4, Math.round(h));
        ctx.fillStyle = k > 0.6 ? '#ffd25e' : '#ff8c1a';
        ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y - h * 0.7), 2, Math.round(h * 0.7));
      }
    }
    ctx.restore();
  }
}

// THE KETTLE, on its hook over the hearth, hanging into the top of the box
// and swinging on its chain. When it whistles, a jet of steam shoots out of
// its spout, which points down and out the way it's swinging, for as long
// as the whistle lasts: the wedge the jet will sweep shows dotted while it
// sings up to the whistle. (A pendulum: read ahead from its age.)
class Kettle {
  constructor({ box, life }) {
    this.box = box;
    this.life = life;
    this.pivot = { x: box.x + box.w / 2, y: box.y - 6 };
    this.chain = 16;
    this.swing = 0.55;
    this.period = 2.2;
    this.age = 0;
    this.blows = [];
    this.grazed = false;
    this.dmg = null;
    this.drives = true;
  }

  angle(t) { return this.swing * Math.sin((t / this.period) * Math.PI * 2); }

  kettleAt(t) {
    const a = this.angle(t);
    return { x: this.pivot.x + Math.sin(a) * this.chain, y: this.pivot.y + Math.cos(a) * this.chain };
  }

  // Which way the jet goes at `t`: down, and tipped twice as far as the swing.
  jetAngle(t) { return Math.PI / 2 - this.angle(t) * 2; }

  blowing() { return this.blows.find((b) => this.age >= b.at && this.age < b.at + b.len); }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.life; }

  get active() { return Boolean(this.blowing()); }

  edgeDistance(px, py) {
    if (!this.blowing()) return Infinity;
    const k = this.kettleAt(this.age);
    const a = this.jetAngle(this.age);
    return lumSegDist(px, py, k.x, k.y, k.x + Math.cos(a) * 120, k.y + Math.sin(a) * 120) - 3.5;
  }

  draw(ctx) {
    const b = this.box;
    const k = this.kettleAt(this.age);
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x, b.y, b.w, b.h);
    ctx.clip();
    // The wedge the next jet will sweep, while it sings up.
    const next = this.blows.find((w) => this.age < w.at && this.age > w.at - w.warn);
    if (next) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.25 : 0.55;
      ctx.strokeStyle = '#e8e4de';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      for (let t = next.at; t <= next.at + next.len + 0.001; t += next.len / 4) {
        const p = this.kettleAt(t);
        const a = this.jetAngle(t);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * 120, p.y + Math.sin(a) * 120); ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    // The jet itself.
    if (this.blowing()) {
      const a = this.jetAngle(this.age);
      ctx.globalAlpha = 0.9;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#8e8a84';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(k.x, k.y); ctx.lineTo(k.x + Math.cos(a) * 120, k.y + Math.sin(a) * 120); ctx.stroke();
      ctx.strokeStyle = '#f4f2ee';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.save();
    // The chain, and the kettle: black iron, a spout, a lid knob.
    ctx.strokeStyle = '#3e3633';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(this.pivot.x, this.pivot.y); ctx.lineTo(k.x, k.y - 4); ctx.stroke();
    ctx.translate(Math.round(k.x), Math.round(k.y));
    ctx.rotate(this.angle(this.age));
    ctx.fillStyle = '#120c0c';
    ctx.fillRect(-6, -4, 12, 8);
    ctx.fillStyle = '#3e3633';
    ctx.fillRect(-5, -3, 10, 6);
    ctx.fillStyle = '#6e6a66';
    ctx.fillRect(-4, -3, 3, 2);
    ctx.fillRect(-1, -6, 2, 2);
    ctx.fillStyle = '#3e3633';
    ctx.fillRect(5, 0, 4, 2);
    // Singing up: a wisp at the spout.
    if (next) {
      ctx.fillStyle = '#e8e4de';
      ctx.fillRect(9 + (Math.floor(this.age * 12) % 3), -1 - (Math.floor(this.age * 12) % 3), 1, 1);
    }
    ctx.restore();
  }
}

export const THE_LUM_ATTACKS = {
  // Bricks: rows of three loose bricks, one over you and one a hand either
  // side; each hangs at the top blinking (following you a moment), drops, and
  // breaks in two on the floor, the halves skidding off both ways.
  lumBricks(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let rows = 0;
    const track = tracker();
    const falling = [];
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        t += dt;
        track.see(soul, dt);
        if (rows < 5 && t >= 0.2 + rows * 1.1) {
          const gap = rand(22, 30);
          const set = [];
          for (const off of [0, -gap, gap]) {
            const brick = new Shot({ x: soul.x + off, y: box.y + 5, warn: 0.7, art: 'lumBrick', life: 2 });
            set.push({ brick, off });
            bullets.push(brick);
          }
          falling.push({ set, lead: rows % 2 ? 0.4 : 0 });
          rows++;
        }
        for (const f of falling) {
          for (const { brick, off } of f.set) {
            if (brick.age < brick.warn - 0.3) brick.x = clamp(soul.x + track.heading.x * f.lead + off, box.x + 4, box.x + box.w - 4);
            else if (!brick.dropped && brick.age >= brick.warn - 0.02) { brick.dropped = true; brick.vy = 175; }
            if (brick.dropped && !brick.landed && brick.y >= box.y + box.h - 3) {
              brick.landed = true;
              brick.life = brick.age - brick.warn;
              brick.vy = 0;
              for (const side of [-1, 1]) bullets.push(new Shot({ x: brick.x + side * 2, y: box.y + box.h - 3, vx: side * 62, art: 'lumHalf', life: 1.6 }));
            }
          }
        }
      },
    };
  },

  // The kettle (21 November 2026 (draft); this was smoke rings with aimed
  // coals on top, which hit nearly every turn). Its old kettle hangs on the
  // hook over the hearth, into the top of the box, swinging on its chain.
  // It sings up, then WHISTLES, and while it whistles a jet of steam shoots
  // out of its spout, which points down and out the way it's swinging, so
  // the jet sweeps as the kettle swings. The rule: read the swing. The wedge
  // the jet will cover shows dotted while it sings; be outside it.
  lumKettle(box, density, { rand }) {
    let real = 0;
    let kettle = null;
    let next = 0.9;
    let count = 0;
    return {
      duration: 11.5,
      update: (dt, bullets) => {
        real += dt / density;
        if (!kettle) {
          kettle = new Kettle({ box, life: 11.4 });
          bullets.push(kettle);
        }
        if (real < next || real > 10) return;
        count++;
        // Its whistles: longer later on (the jet sweeps further).
        const len = count > 3 ? rand(0.45, 0.6) : rand(0.3, 0.4);
        const warn = 0.85;
        kettle.blows.push({ at: kettle.age + warn, len, warn });
        next = real + warn + len + rand(0.55, 0.8);
      },
    };
  },

  // Kindling (21 November 2026 (draft); this was sparks shooting up the flue
  // in columns, too quick to see and the most hits of anything it had). It
  // lays kindling across the floor of the box, sticks end to end in a
  // crooked line (they're harmless, just wood), and strikes a match at one
  // end. The rule: the fire runs along the sticks, one after another, at a
  // walking pace, and burns a moment behind itself before it's ash. Read
  // the sticks and keep off the stretch that's burning. Later it lays two
  // lines at once, lit from opposite ends.
  lumKindling(box, density, { rand, clamp }) {
    let real = 0;
    let next = 0.2;
    let count = 0;
    // Sticks end to end, about 22 long, wandering across the box from one side,
    // with one stick passing close by you.
    const lay = (soul, fromLeft) => {
      const pts = [];
      let x = fromLeft ? box.x + 3 : box.x + box.w - 3;
      let y = clamp(soul.y + rand(-26, 26), box.y + 6, box.y + box.h - 6);
      pts.push([x, y]);
      for (let i = 0; i < 7; i++) {
        // Toward you on the way across, then on past.
        const aimY = Math.abs(x - soul.x) > 12 ? soul.y + rand(-6, 6) : rand(box.y + 6, box.y + box.h - 6);
        const step = rand(16, 22);
        x += (fromLeft ? 1 : -1) * step * 0.75;
        y = clamp(y + clamp(aimY - y, -step * 0.8, step * 0.8), box.y + 5, box.y + box.h - 5);
        pts.push([clamp(x, box.x + 3, box.x + box.w - 3), y]);
        if (x < box.x + 3 || x > box.x + box.w - 3) break;
      }
      return pts;
    };
    return {
      duration: 11.5,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real < next || real > 9.4) return;
        count++;
        const fromLeft = count % 2 === 1;
        const two = count >= 3;
        next = real + (two ? 2.6 : 2.2);
        bullets.push(new Kindling({ points: lay(soul, fromLeft), warn: 0.9 }));
        if (two) {
          const other = lay({ x: soul.x, y: clamp(soul.y + (soul.y < box.y + box.h / 2 ? 30 : -30), box.y + 8, box.y + box.h - 8) }, !fromLeft);
          bullets.push(new Kindling({ points: other, warn: 1.1 }));
        }
      },
    };
  },

  // Coals: it shovels coals out of the hearth in high arcs; each lands on the
  // floor on a marked spot (near where you are), lies there glowing, and then
  // pops into three sparks.
  lumCoals(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let coals = 0;
    const track = tracker();
    const pending = [];
    const live = [];
    const GRAV = 220;
    const FLIGHT = 0.8;
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        track.see(soul, dt);
        for (const p of pending.splice(0)) { p.shot.vx = p.vx; p.shot.vy = p.vy; }
        if (coals < 8 && t >= 0.2 + coals * 0.62) {
          const lead = coals % 3 === 1 ? 0.6 : 0.15;
          const tx = clamp(soul.x + track.heading.x * lead + rand(-5, 5), box.x + 5, box.x + box.w - 5);
          // It lands at your height or on the floor, turn about.
          const ty = coals % 2 ? box.y + box.h - 3 : clamp(soul.y + track.heading.y * lead, box.y + 8, box.y + box.h - 3);
          const warn = 0.55;
          bullets.push(new Shot({ x: tx, y: ty, harmless: true, art: 'lumMark', life: warn + FLIGHT }));
          const x0 = box.x + box.w + 8;
          const y0 = box.y + 10;
          const coal = new Shot({ x: x0, y: y0, warn, art: 'lumCoal', life: FLIGHT, gravity: GRAV });
          pending.push({ shot: coal, vx: (tx - x0) / FLIGHT, vy: (ty - y0 - 0.5 * GRAV * FLIGHT * FLIGHT) / FLIGHT });
          live.push({ coal, tx, ty });
          bullets.push(coal);
          coals++;
        }
        for (const c of live) {
          if (!c.landed && c.coal.age >= c.coal.warn + FLIGHT) {
            c.landed = true;
            c.rest = new Shot({ x: c.tx, y: c.ty, art: 'lumCoal', life: 0.9 });
            bullets.push(c.rest);
          }
          if (c.rest && !c.popped && c.rest.age >= 0.9) {
            c.popped = true;
            for (const a of [-Math.PI / 2, -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.9]) {
              bullets.push(new Shot({ x: c.tx, y: c.ty, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, gravity: 40, art: 'lumSpark', life: 1.4 }));
            }
          }
        }
      },
    };
  },

  // Blaze (once its hearth has caught): fire runs across the floor of the box,
  // over one half and then the other, rising high; it flickers first. Sparks
  // come down from above meanwhile, the odd one over you.
  lumBlaze(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let fires = 0;
    let next = 0.3;
    let count = 0;
    let real = 0;
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        t += dt;
        real += dt / density;
        if (fires < 3 && real >= 0.15 + fires * 2.05) {
          const side = soul.x < box.x + box.w / 2 ? 0 : 1;
          const half = box.w * 0.55;
          const x0 = side === 0 ? box.x - 2 : box.x + box.w - half;
          bullets.push(new Blaze({ box, x0, x1: x0 + half + 2, height: box.h * 0.62, warn: 0.85, life: 1.6 }));
          fires++;
        }
        if (t < next || t > 6.2) return;
        next = t + 0.3;
        const aimed = count % 3 === 0;
        const x = aimed ? clamp(soul.x, box.x + 4, box.x + box.w - 4) : rand(box.x + 3, box.x + box.w - 3);
        bullets.push(new Shot({ x, y: box.y - 3, vy: 72, vx: rand(-6, 6), warn: aimed ? 0.4 : 0, art: 'lumSpark', life: 2.2 }));
        count++;
      },
    };
  },

  // Pot (once its hearth has caught): the chimney pot jumps off the stack and
  // bangs round the box off the walls, puffing soot as it goes; then a second.
  lumPot(box, density, { Shot, rand }) {
    let t = 0;
    let pots = 0;
    const live = [];
    return {
      duration: 7.0,
      update: (dt, bullets, soul) => {
        t += dt;
        if (pots < 2 && t >= 0.2 + pots * 2.4) {
          const x = box.x + box.w - 7;
          const y = box.y + rand(12, box.h - 12);
          const a = Math.atan2(soul.y - y, soul.x - x) + rand(-0.3, 0.3);
          const pot = new Shot({ x, y, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, bounce: true, warn: 0.6, art: 'lumPot', life: 5.4 - pots * 1.6 });
          live.push({ pot, puff: 0.3 });
          bullets.push(pot);
          pots++;
        }
        for (const p of live) {
          if (p.pot.age < p.pot.warn || p.pot.age > p.pot.warn + p.pot.life) continue;
          p.puff -= dt;
          if (p.puff > 0) continue;
          p.puff = 0.45;
          // A puff out of its mouth, back the way it came, slowing.
          const sp = Math.hypot(p.pot.vx, p.pot.vy) || 1;
          bullets.push(new Shot({ x: p.pot.x, y: p.pot.y, vx: (-p.pot.vx / sp) * 24 + rand(-10, 10), vy: (-p.pot.vy / sp) * 24 + rand(-10, 10), accel: -10, art: 'lumPuff', life: 1.6 }));
        }
      },
    };
  },
};

// Aimed shots on top (see snipes.js), with its own bricks, coals and sparks.
// (The kettle has no aimed shots on top: its jet is enough.)
THE_LUM_ATTACKS.lumBricks = withSnipes(THE_LUM_ATTACKS.lumBricks, { art: 'lumHalf', count: 4, first: 1.0, every: 1.2, lead: [0.9, 'mean', 0.4, 'mean'], until: 5.6 });
THE_LUM_ATTACKS.lumPot = withSnipes(THE_LUM_ATTACKS.lumPot, { art: 'lumCoal', count: 5, first: 0.9, every: 1.0, lead: ['mean', 0.9, 'mean', 0.4, 0.9], until: 6 });
