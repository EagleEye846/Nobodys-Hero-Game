import { defineBulletArt, Shot, Line } from '../projectiles.js';
import { music, sfx } from '../../audio/music.js';
import { megaBox, megaCue, MEGA_BOX } from '../wyrmStage.js';
import { SOUL_MODES, SOUL_INSET } from '../soulModes.js';
import { wyrmArt } from '../wyrmArt.js';
import { Deco, Jet, Leaf, Burned, ShieldBearer, burst } from './cinderwyrm.js';

// THE CINDERWYRM's last phase, IN ITS WINGS: the attacks it has once it has
// flown up far back and wrapped its wings round the box (the stage is
// src/battle/wyrmStage.js, the art src/data/art/cinderwyrmBattle.js).
// Everything comes from where the bit of it that does it is: its wings are
// the box's two sides, its head hangs over the top.
//   wyrmMegaWings   WINGBEAT: a wing rears back off the box and beats: the
//                   gale shoves your shadow across (embers come down where
//                   it shoves you to), and its old scales come
//                   through in rows (the rows blink on the wall first), then
//                   one more down each row that was clear. Left, right, left,
//                   right, then both.
//   wyrmMegaShed    SHED SKIN: its wings shiver and the old scales peel off
//                   them and drift in from both sides, rocking; rags of dead
//                   skin come down from its arms, swaying.
//   wyrmMegaBreath  FROM ABOVE: the fire climbs its throat, its jaw opens over
//                   the top of the box and it pours fire down across one half,
//                   then the other, then two thirds; between breaths it shakes
//                   embers out of its teeth.
//   wyrmMegaGrip    THE GRIP: its wings close and the box is squeezed thin; its
//                   talons jab in through the walls, one side then the other.
//   wyrmMegaFinale  its ultimate, I AM WHAT BURNED (see the notes on it below).
//
// Each is a factory `(box, density, tools) => ({ duration, update })` like the
// rest of its attacks (src/battle/attacks/cinderwyrm.js). They keep their own
// real clock (`real += dt / density`), so the phase's density only sets how
// much there is. The battle multiplies a new Shot's vx/vy by the phase's speed
// (about 2.2), so the speeds written here are small (not in the ultimate, which
// runs at speed 1); the custom pieces move by their own clocks (`drives`). Every one starts by moving the box down to
// where this phase keeps it (megaBox), under its head.

const FIRE = { S: '#8e8573', b: '#3a1208', g: '#8a2a0c', G: '#de5a16', y: '#fff0b4', k: '#0b0a10', c: '#17161d', C: '#25242c', D: '#3d3c43', s: '#463f38', p: '#6a6560', f: '#9a9690', F: '#c8c4bc', h: '#2e2924', H: '#5e564c' };

// One of its scales, "none smaller than your hand": a black plate, a grey edge, fire still in its root.
defineBulletArt('megaScale', {
  frames: [
    ['..DSD..', '.DsSsD.', 'DsCSCsD', 'DsCCCsD', '.DsGsD.', '..DgD..', '...g...'],
    ['..DSD..', '.DSsCD.', 'DSsCCsD', 'DsCCCsD', '.DsGsD.', '..DGD..', '...g...'],
  ],
  palette: FIRE,
  radius: 3.1,
  frameSeconds: 0.16,
});
// An ember out of its teeth, falling, a tail of fire behind it.
defineBulletArt('megaEmber', {
  frames: [['.g.', '.G.', 'GyG', 'GyG', '.G.'], ['.b.', '.g.', 'GyG', 'GyG', '.g.']],
  palette: FIRE,
  radius: 1.7,
  frameSeconds: 0.08,
});
// Where a row of scales will come through the wall (harmless).
defineBulletArt('megaLane', {
  frames: [['G..', '.G.', '..G', '.G.', 'G..'], ['g..', '.g.', '..g', '.g.', 'g..']],
  palette: FIRE,
  radius: 1,
  frameSeconds: 0.1,
  rim: false,
});

const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.85);
const HORN = ['#14110e', '#2e2924', '#5e564c', '#857a6c', '#b4a894', '#ddd4c0'];

// One of its talons, jabbed in through a wall of the box (`side`: -1 the left
// wall, 1 the right) along row `y`, `reach` pixels in. It shows where it will
// come for `warn` seconds (a claw-tip at the wall, a dotted line as far as it
// reaches), strikes, holds, and draws back. It follows the wall as the box moves.
class Talon {
  constructor({ box, side, y, reach, warn = 0.75, hold = 0.35, dmg = null }) {
    Object.assign(this, { box, side, y, reach, warn, hold, dmg });
    this.age = 0;
    this.grazed = false;
    this.drives = true;
    this.x = side < 0 ? box.x : box.x + box.w;
  }

  get out() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < 0.1) return ease(t / 0.1);
    if (t < 0.1 + this.hold) return 1;
    return 1 - ease((t - 0.1 - this.hold) / 0.3);
  }

  get wall() { return this.side < 0 ? this.box.x : this.box.x + this.box.w; }

  update(dt) { this.age += dt; this.x = this.wall; }

  isGone() { return this.age >= this.warn + 0.1 + this.hold + 0.32; }

  edgeDistance(px, py) {
    const ext = this.out * this.reach;
    if (ext < 3) return Infinity;
    const along = (px - this.wall) * -this.side;
    const t = Math.max(0, Math.min(ext, along));
    // It tapers to its point.
    return Math.hypot(along - t, py - this.y) - (3.1 - 2.4 * (t / ext));
  }

  draw(ctx) {
    ctx.save();
    const wall = this.wall;
    const dir = -this.side;
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#de5a16';
      for (let d = 6; d < this.reach; d += 5) ctx.fillRect(Math.round(wall + dir * d), Math.round(this.y), 2, 1);
      // The tip of it, already through the wall.
      ctx.globalAlpha = 1;
      ctx.fillStyle = HORN[4];
      ctx.fillRect(Math.round(wall + (dir > 0 ? 0 : -3)), Math.round(this.y) - 1, 3, 3);
      ctx.fillStyle = HORN[5];
      ctx.fillRect(Math.round(wall + (dir > 0 ? 3 : -4)), Math.round(this.y), 1, 1);
      ctx.restore();
      return;
    }
    const ext = this.out * this.reach;
    for (let d = 0; d < ext; d++) {
      const k = d / Math.max(1, ext);
      const half = 3.4 - 2.7 * k;
      // (A talon's curve: it hooks down a little toward its point.)
      const y = this.y + Math.sin(k * Math.PI * 0.5) * 1.5 - 0.75;
      const x = Math.round(wall + dir * d + (dir > 0 ? 0 : -1));
      ctx.fillStyle = '#07060a';
      ctx.fillRect(x, Math.round(y - half - 1), 1, Math.round(half * 2 + 2));
      ctx.fillStyle = HORN[k > 0.8 ? 5 : k > 0.55 ? 4 : 3];
      ctx.fillRect(x, Math.round(y - half), 1, Math.max(1, Math.round(half * 2)));
      ctx.fillStyle = HORN[k > 0.7 ? 5 : 4];
      ctx.fillRect(x, Math.round(y - half), 1, 1);
      ctx.fillStyle = HORN[k > 0.8 ? 3 : 1];
      ctx.fillRect(x, Math.round(y + half - 1), 1, 1);
      if (d % 6 === 5 && k < 0.7) { ctx.fillStyle = HORN[1]; ctx.fillRect(x, Math.round(y - half + 1), 1, Math.max(1, Math.round(half * 2 - 2))); }
    }
    ctx.restore();
  }
}

// One of its old scales, shed off a wing and drifting in across the box from a
// wall (`side`: -1 from the left, 1 from the right), rocking up and down like
// a leaf on its side, turning as it goes.
class Drifter {
  constructor({ box, side, y, speed = 26, rock = 10, rate = 2.4, warn = 0.55, dmg = null }) {
    Object.assign(this, { box, side, y0: y, speed, rock, rate, warn, dmg });
    this.age = 0;
    this.grazed = false;
    this.drives = true;
    this.x0 = side < 0 ? box.x - 5 : box.x + box.w + 5;
    this.x = this.x0;
    this.y = y;
    this.art = new Shot({ x: 0, y: 0, art: 'megaScale' }).art;
    this.phase = Math.random() * 6;
  }

  update(dt) {
    this.age += dt;
    const t = Math.max(0, this.age - this.warn);
    this.x = this.x0 - this.side * this.speed * t;
    this.y = Math.min(this.box.y + this.box.h - 4, Math.max(this.box.y + 4, this.y0 + Math.sin(t * this.rate + this.phase) * this.rock - Math.sin(this.phase) * this.rock));
  }

  isGone() { return this.side < 0 ? this.x > this.box.x + this.box.w + 8 : this.x < this.box.x - 8; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    return Math.hypot(px - this.x, py - this.y) - 3.1;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      // Where it comes off the wing: a chevron on the wall, blinking.
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#8e8573';
      const x = this.side < 0 ? this.box.x + 1 : this.box.x + this.box.w - 2;
      for (let k = -2; k <= 2; k++) ctx.fillRect(x - this.side * (2 - Math.abs(k)), Math.round(this.y0) + k, 1, 1);
      ctx.restore();
      return;
    }
    const frame = this.art.frames[Math.floor(this.age / 0.16) % this.art.frames.length];
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.rotate(Math.sin((this.age - this.warn) * this.rate + this.phase) * 0.7 + this.side * 0.4);
    ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
    ctx.restore();
  }
}

// A rag of its dead skin, come loose from an arm: it comes down through the
// box from the top at column `x`, `len` long, swaying. Pale; thin, but it
// still burns where it touches.
class Rag {
  constructor({ box, x, len = 24, fall = 26, sway = 5, warn = 0.8, dmg = null }) {
    Object.assign(this, { box, x0: x, len, fall, sway, warn, dmg });
    this.age = 0;
    this.grazed = false;
    this.drives = true;
    this.x = x;
    this.y = box.y - len;
    this.seed = Math.random() * 10;
  }

  at(i) {
    const t = Math.max(0, this.age - this.warn);
    const top = this.box.y - this.len + this.fall * t;
    return { x: this.x0 + Math.sin(t * 2.1 + this.seed + i * 0.16) * this.sway * (0.4 + 0.6 * (i / this.len)), y: top + i };
  }

  update(dt) {
    this.age += dt;
    const p = this.at(this.len - 1);
    this.x = p.x;
    this.y = p.y;
  }

  isGone() { return this.at(0).y > this.box.y + this.box.h + 2; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    let best = Infinity;
    for (let i = 0; i < this.len; i += 2) {
      const p = this.at(i);
      best = Math.min(best, Math.hypot(px - p.x, py - p.y) - 1.7);
    }
    return best;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.fillStyle = '#c8c4bc';
      ctx.fillRect(Math.round(this.x0) - 2, this.box.y + 1, 5, 1);
      ctx.fillRect(Math.round(this.x0) - 1, this.box.y + 2, 3, 1);
      ctx.fillRect(Math.round(this.x0), this.box.y + 3, 1, 1);
      ctx.restore();
      return;
    }
    for (let i = 0; i < this.len; i++) {
      const p = this.at(i);
      const wide = i < 3 || i > this.len - 4 ? 2 : 3 + ((i * 7 + Math.floor(this.seed * 9)) % 5 === 0 ? 1 : 0);
      const x = Math.round(p.x - wide / 2);
      const y = Math.round(p.y);
      ctx.fillStyle = '#2e2924';
      ctx.fillRect(x - 1, y, wide + 2, 1);
      ctx.fillStyle = i % 6 === 2 ? '#6a6560' : '#9a9690';
      ctx.fillRect(x, y, wide, 1);
      ctx.fillStyle = '#c8c4bc';
      ctx.fillRect(x, y, 1, 1);
      // (Its hem still alight.)
      if (i === this.len - 1) { ctx.fillStyle = '#de5a16'; ctx.fillRect(x, y, wide, 1); }
    }
    ctx.restore();
  }
}

// --- Shared moves ---

// The wind lines that run across the box just before a wing comes down (harmless).
function gustCue(bullets, box, dir, life = 0.55) {
  bullets.push(new Deco({ life, paint(ctx, d) {
    ctx.globalAlpha *= 0.5;
    ctx.fillStyle = '#c8c4bc';
    for (let i = 0; i < 8; i++) {
      const y = box.y + 5 + (i / 8) * (box.h - 10);
      const k = (d.age / life + i * 0.17) % 1;
      const x = dir > 0 ? box.x + k * box.w : box.x + box.w - k * box.w;
      ctx.fillRect(Math.round(x), Math.round(y), 9, 1);
    }
  } }));
}

// The rows a wingbeat's scales will come along: `rows` of `of`, never all of them.
function pickRows(rand, of, count, mustHit = -1) {
  const all = Array.from({ length: of }, (_, i) => i);
  const out = [];
  if (mustHit >= 0) out.push(all.splice(mustHit, 1)[0]);
  while (out.length < count && all.length) out.push(all.splice(Math.floor(rand(0, all.length - 0.001)), 1)[0]);
  return out;
}

// A wingbeat from `side` (-1 the left wing, 1 the right): scales along the
// marked rows, ash and embers in the gale between them.
function wingbeat(bullets, box, rand, side, rows, of, { train = 3, speed = 52, ash = 4, dmg = null } = {}) {
  const rowH = box.h / of;
  const x0 = side < 0 ? box.x - 6 : box.x + box.w + 6;
  for (const row of rows) {
    const y = box.y + rowH * (row + 0.5);
    for (let i = 0; i < train; i++) {
      bullets.push(new Shot({ x: x0 + side * i * 17, y: y + (i % 2 ? 1.5 : -1.5), vx: -side * speed, vy: 0, art: 'megaScale', life: 6, dmg, wobble: { amplitude: 1.5, frequency: 2 } }));
    }
  }
  for (let i = 0; i < ash; i++) {
    bullets.push(new Shot({ x: x0 + side * rand(0, 30), y: rand(box.y + 3, box.y + box.h - 3), vx: -side * (speed * 1.25 + rand(-6, 6)), vy: rand(-4, 4), art: i % 3 ? 'wyrmAsh' : 'wyrmCinder', life: 5, dmg }));
  }
}

// Where the rows will come through: chevrons on that wall, for `life` seconds.
function markRows(bullets, box, side, rows, of, life) {
  const rowH = box.h / of;
  for (const row of rows) {
    const x = side < 0 ? box.x + 3 : box.x + box.w - 3;
    bullets.push(new Shot({ x, y: box.y + rowH * (row + 0.5), art: 'megaLane', harmless: true, life, angle: side < 0 ? 0 : Math.PI }));
  }
}

// --- THE CLIMB (the last act of its ultimate) ---
// The box becomes a tall strip of its body, and your shadow, HEAVY, climbs it: from its flank up to
// its breastbone, CLIMB_TOP pixels. The ledges are its scales and, higher, the ends of its ribs. Some
// are a jump apart; some are too far, and want the ROPE (SHIFT: soulAbilities.js). The picture scrolls
// down as you go up (it never scrolls back). It fights you: it shakes (the ledges sway), embers come
// down where you are, loose scales rock down the strip, and in the cage a talon comes through the
// wall. Never more than two things at once. While you're on the rope (or carried by the wind)
// nothing can touch you.
// Fair: falling off the bottom only puts you back on the last ledge you stood on. And you can't be
// stuck: stand still too long and Ves's wind carries you up to the next ledge (once the first time,
// then every few seconds for as long as you need it).
export const CLIMB_COLUMN = { x: 110, y: 6, w: 100, h: 140 };
const CLIMB_TOP = 590;
const CLIMB_FLOOR = CLIMB_COLUMN.y + CLIMB_COLUMN.h - 14;
export const CLIMB_HINT = 'CLIMB IT! Your SHADOW turns HEAVY: UP to jump.\nSHIFT throws your ROPE at the scale above.';

// Its body going by behind the ledges, and the ledges (harmless: it's only the picture).
class ClimbWall {
  constructor(state) {
    this.state = state;
    this.age = 0;
    this.done = false;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
    this.under = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.done; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const { x, y, w, h } = CLIMB_COLUMN;
    const wall = wyrmArt().climb;
    const st = this.state;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.age / 0.5);
    ctx.imageSmoothingEnabled = false;
    // The strip is CLIMB_TOP and a bit tall, bottom to top: the part of it level with the box.
    const bottom = wall.h * 2 - st.cam;
    const sy = (bottom - h) / 2;
    ctx.drawImage(wall.c, 0, Math.max(0, sy), wall.w, h / 2, x + st.sway, y + Math.max(0, -sy) * 2, w, h);
    // (Darkened, so your shadow and what falls read against the fire.)
    ctx.fillStyle = 'rgba(7, 6, 10, 0.5)';
    ctx.fillRect(x, y, w, h);
    for (const l of st.ledges) {
      if (l.y < y - 6 || l.y > y + h + 6) continue;
      const lx = Math.round(l.x);
      const ly = Math.round(l.y);
      // A scale, or the end of a rib: bone, lit along the top, its ends rounded off.
      ctx.fillStyle = '#0b0a10';
      ctx.fillRect(lx - 1, ly - 1, l.w + 2, 7);
      ctx.fillStyle = l.top ? '#cfc7b4' : '#aea590';
      ctx.fillRect(lx + 1, ly, l.w - 2, 1);
      ctx.fillStyle = '#8e8573';
      ctx.fillRect(lx, ly + 1, l.w, 2);
      ctx.fillStyle = '#463f38';
      ctx.fillRect(lx + 1, ly + 3, l.w - 2, 2);
      if (l.rope) { ctx.fillStyle = '#de5a16'; ctx.fillRect(lx + Math.round(l.w / 2) - 1, ly + 3, 2, 2); }
    }
    // Ves's wind, carrying you.
    if (st.gust) {
      ctx.fillStyle = '#e8e2d2';
      for (let i = 0; i < 7; i++) {
        const u = (st.gust.t * 2.4 + i / 7) % 1;
        ctx.globalAlpha = 0.7 * (1 - u);
        ctx.fillRect(Math.round(st.gust.x - 10 + (i % 3) * 9 + Math.sin(u * 8 + i) * 4), Math.round(st.gust.y + 14 - u * 34 - (i % 4) * 5), 1, 7);
      }
    }
    ctx.restore();
  }
}

export function wyrmClimb({ rand, clamp }) {
  const state = { cam: 0, ledges: [], sway: 0, gust: null, t: 0, top: 0, falls: 0, gusts: 0 };
  const C = CLIMB_COLUMN;
  let wall = null;
  let last = null;
  let best = 0;
  let stuck = 0;
  let nextEmber = 2.2;
  let nextScale = 5;
  let nextTalon = 4;
  let nextShake = 6;
  let shaking = 0;
  const alt = (l) => l.alt;
  // The way up: a jump (26-28), a jump, then one too far to jump (46-50, marked: the rope), and so on;
  // never further across than a jump or a throw can go.
  const build = () => {
    const first = { x: C.x, w: C.w, alt: 0 };
    state.ledges.push(first);
    let a = 0;
    let x = C.x + C.w / 2 - 15;
    let n = 0;
    while (a < CLIMB_TOP - 60) {
      const far = n % 3 === 2;
      a += far ? 46 + (n % 2) * 4 : 26 + (n % 2) * 2;
      const reach = far ? 52 : 34;
      const dir = x > C.x + C.w / 2 ? -1 : 1;
      x = clamp(x + dir * rand(reach * 0.45, reach) * (rand(0, 1) < 0.8 ? 1 : -1), C.x + 4, C.x + C.w - 34);
      state.ledges.push({ x, w: 30, alt: a, rope: far });
      n++;
    }
    state.ledges.push({ x: C.x, w: C.w, alt: CLIMB_TOP, top: true });
  };
  const place = () => {
    for (const l of state.ledges) {
      l.y = CLIMB_FLOOR - (l.alt - state.cam);
      if (l.w < C.w) l.x += state.swayStep ?? 0;
    }
  };
  const visible = () => state.ledges.filter((l) => l.y > C.y - 2 && l.y < C.y + C.h + 4);
  // Ves's wind: up to the next ledge above `from`, carried.
  const gustTo = (soul, from) => {
    const next = state.ledges.find((l) => l.alt > (from?.alt ?? -1) + 1);
    if (!next) return;
    state.gust = { ledge: next, t: 0, x: soul.x, y: soul.y, sx: soul.x, sy: soul.y };
    state.gusts++;
    soul.locked = true;
    soul.platform = null;
    soul.vy = 0;
    sfx('whoosh');
  };

  return {
    state,
    done: false,
    start(bullets, box, soul) {
      Object.assign(box, C);
      build();
      place();
      wall = new ClimbWall(state);
      bullets.unshift(wall);
      box.platforms = state.ledges;
      soul.mode = SOUL_MODES.heavy;
      soul.modeName = 'heavy';
      soul.modeFlash = 0.4;
      soul.vy = 0;
      soul.locked = false;
      soul.x = C.x + C.w / 2;
      soul.y = state.ledges[0].y - SOUL_INSET;
      soul.platform = state.ledges[0];
      last = state.ledges[0];
      box.hint = CLIMB_HINT;
      sfx('boom');
      megaCue({ shake: 0.5, shakeSize: 4, flash: 0.4 });
    },

    update(dt, bullets, box, soul) {
      state.t += dt;
      const t = state.t;
      Object.assign(box, C);
      if (t > 5) delete box.hint;
      megaCue({ wingL: 0.9, wingR: 0.9, jaw: 0.3, eye: 1, glow: 1.2, headX: clamp((soul.x - 160) * 0.3, -14, 14) });

      // It shakes: the ledges sway under you.
      if (t >= nextShake) { nextShake = t + 6.5; shaking = 1.7; sfx('boom'); }
      const before = state.sway;
      if (shaking > 0) {
        shaking -= dt;
        state.sway = Math.round(Math.sin(t * 9) * 3 * Math.min(1, shaking / 0.4));
        megaCue({ shake: 0.1, shakeSize: 3, jaw: 0.9, wingL: 0.55 + 0.4 * Math.sin(t * 9), wingR: 0.55 - 0.4 * Math.sin(t * 9) });
      } else state.sway = 0;
      state.swayStep = state.sway - before;

      // The picture follows you up (never back down).
      const was = state.cam;
      const high = C.y + 62;
      if (soul.y < high) state.cam += (high - soul.y) * Math.min(1, dt * 7);
      state.cam = Math.min(state.cam, CLIMB_TOP - 70);
      const moved = state.cam - was;
      if (moved > 0) {
        if (!soul.platform) soul.y += moved;
        for (const b of bullets) if (b !== wall && typeof b.y === 'number' && !b.pinned) { b.y += moved; if (b.y0 !== undefined) b.y0 += moved; if (b.floor !== undefined) b.floor += moved; }
      }
      place();
      box.platforms = visible();
      if (soul.platform && !box.platforms.includes(soul.platform)) soul.platform = null;

      // Where you've got to.
      if (soul.platform) last = soul.platform;
      const here = soul.platform?.alt ?? -1;
      if (here > best + 1) { best = here; stuck = 0; if (state.gusts > 0 && !state.gust) state.helped = false; } else stuck += dt;
      state.top = best;
      if (soul.platform?.top) { this.done = true; return; }

      // Carried by the wind.
      if (state.gust) {
        const g = state.gust;
        g.t += dt;
        soul.untouchable = Math.max(soul.untouchable, 0.12);
        const k = Math.min(1, g.t / 0.55);
        const e = k * k * (3 - 2 * k);
        const tx = clamp(g.sx, g.ledge.x + 5, g.ledge.x + g.ledge.w - 5);
        soul.x = g.sx + (tx - g.sx) * e;
        soul.y = g.sy + (g.ledge.y - SOUL_INSET - g.sy) * e;
        g.x = soul.x;
        g.y = soul.y;
        if (k >= 1) { soul.locked = false; soul.platform = g.ledge; soul.vy = 0; state.gust = null; stuck = 0; }
        return;
      }
      // Off the bottom: back on the last ledge you stood on (or the lowest still in sight), no worse off.
      if (!soul.platform && soul.y >= C.y + C.h - SOUL_INSET - 0.5) {
        state.falls++;
        const back = box.platforms.includes(last) ? last : box.platforms.reduce((low, l) => (!low || l.y > low.y ? l : low), null);
        if (back) {
          soul.x = clamp(soul.x, back.x + 5, back.x + back.w - 5);
          soul.y = back.y - SOUL_INSET;
          soul.platform = back;
          soul.vy = 0;
          soul.iframes = Math.max(soul.iframes, 0.6);
          last = back;
          sfx('thud');
        }
      }
      // Stuck: Ves's wind (after a long wait the first time; sooner after that, till you move on by yourself).
      if (stuck > (state.helped ? 3.5 : 8) && soul.platform && !soul.locked) {
        state.helped = true;
        state.vesWind = (state.vesWind ?? 0) + 1;
        gustTo(soul, soul.platform);
      }

      // What it drops on you. In the cage (the top two fifths) it comes quicker, and its talons come through.
      const cage = best > CLIMB_TOP * 0.55;
      const busy = bullets.filter((b) => b !== wall && b.dmg !== undefined && !b.harmless && b.edgeDistance !== undefined && b.constructor !== ClimbWall).length;
      if (t >= nextEmber && busy < 7) {
        nextEmber = t + (cage ? 1.3 : 1.7);
        for (const off of cage ? [-9, 9] : [0]) {
          bullets.push(new Shot({ x: clamp(soul.x + off + rand(-5, 5), C.x + 5, C.x + C.w - 5), y: C.y + 3, vx: 0, vy: 66, art: 'megaEmber', warn: 0.7, life: 4 }));
        }
      }
      if (t >= nextScale && busy < 7) {
        nextScale = t + (cage ? 2.8 : 3.4);
        // (Away from where you are: it's the one you have to see coming.)
        const x = soul.x < C.x + C.w / 2 ? rand(C.x + C.w / 2 + 6, C.x + C.w - 10) : rand(C.x + 10, C.x + C.w / 2 - 6);
        bullets.push(new Leaf({ x, y: C.y + 2, floor: C.y + C.h + 20, fall: 52, rock: rand(10, 16), rate: rand(2.2, 3), warn: 0.6, drift: rand(-6, 6) }));
      }
      if (cage && t >= nextTalon && shaking <= 0) {
        nextTalon = t + 3.8;
        const side = soul.x < C.x + C.w / 2 ? -1 : 1;
        bullets.push(new Talon({ box, side, y: clamp(soul.y - 2, C.y + 10, C.y + C.h - 24), reach: C.w * 0.5, warn: 1.0, hold: 0.3 }));
      }
    },

    // Out of it: your own shadow again, the strip gone.
    finish(bullets, box, soul) {
      wall.done = true;
      for (const b of bullets) if (b !== wall) b.spent = true;
      delete box.platforms;
      delete box.hint;
      soul.mode = SOUL_MODES.normal;
      soul.modeName = 'normal';
      soul.platform = null;
      soul.locked = false;
      soul.vy = 0;
    },
  };
}

export const CINDERWYRM_MEGA_ATTACKS = {
  // WINGBEAT: left, right, left, right, then both, one straight after the other.
  wyrmMegaWings(box, density, { rand, clamp }) {
    megaBox(box);
    let real = 0;
    const OF = 5;
    // [when the wing rears, which wing]
    const beats = [[0.3, -1], [2.1, 1], [3.8, -1], [5.4, 1], [6.9, -1], [8.2, 1], [9.2, -1], [9.9, 1]];
    const REAR = 0.85;
    const state = beats.map(() => ({}));
    let push = 0;
    let pushDir = 0;
    return {
      duration: 11.6,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        let wingL = null;
        let wingR = null;
        beats.forEach(([at, side], i) => {
          const s = state[i];
          const t = real - at;
          if (t < 0) return;
          if (!s.cued) {
            s.cued = true;
            // Two rows always stay empty; one of the three is the row you're in.
            const mine = clamp(Math.floor(((soul.y - box.y) / box.h) * OF), 0, OF - 1);
            s.rows = pickRows(rand, OF, 3, mine);
            markRows(bullets, box, side, s.rows, OF, REAR);
            gustCue(bullets, box, -side, REAR);
          }
          // It rears back off the box, then comes down.
          if (t < REAR) { if (side < 0) wingL = 0.3 - 0.1 * ease(t / REAR); else wingR = 0.3 - 0.1 * ease(t / REAR); }
          else if (t < REAR + 0.3) { if (side < 0) wingL = 1.14; else wingR = 1.14; }
          // Then the tail of the gale, through the rows that were clear (one scale each, marked as the first lot go by).
          if (s.beaten && !s.marked && t >= REAR + 0.1) {
            s.marked = true;
            s.rest = Array.from({ length: OF }, (_, r) => r).filter((r) => !s.rows.includes(r));
            markRows(bullets, box, side, s.rest, OF, 0.6);
          }
          if (s.marked && !s.tailed && t >= REAR + 0.7) {
            s.tailed = true;
            wingbeat(bullets, box, rand, side, s.rest, OF, { train: 2, ash: 2, speed: 60 });
          }
          if (!s.beaten && t >= REAR) {
            s.beaten = true;
            wingbeat(bullets, box, rand, side, s.rows, OF, { train: i >= 6 ? 2 : 3, speed: 60, ash: 5 });
            // And embers shaken down out of its teeth, where the gale is about to put you.
            for (const off of [-9, 2, 13]) {
              const x = clamp(soul.x - side * 22 + off + rand(-2, 2), box.x + 4, box.x + box.w - 4);
              bullets.push(new Shot({ x, y: box.y + 3, vx: 0, vy: 27, art: 'megaEmber', warn: 0.45, life: 4 }));
            }
            push = 0.55;
            pushDir = -side;
            megaCue({ shake: 0.22, shakeSize: 3 });
            sfx('whoosh');
            sfx('thud');
          }
        });
        megaCue({ wingL, wingR });
        // The gale shoves you across.
        if (push > 0) {
          push -= step;
          soul.x = clamp(soul.x + pushDir * 44 * step, box.x + 3, box.x + box.w - 3);
        }
      },
    };
  },

  // SHED SKIN: scales drifting in off both wings, rags of skin coming down.
  wyrmMegaShed(box, density, { rand, clamp }) {
    megaBox(box);
    let real = 0;
    let nextScale = 0.3;
    let nextRag = 1.6;
    let n = 0;
    let rags = 0;
    return {
      duration: 11.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        // Its wings shiver as the scales come off them.
        const shiver = real < 9.6 ? 0.03 * Math.sin(real * 26) : 0;
        megaCue({ wingL: 0.96 + (n % 2 ? shiver : 0), wingR: 0.96 + (n % 2 ? 0 : shiver) });
        if (real >= nextScale && real < 9.4) {
          const side = n % 2 ? 1 : -1;
          // They come quicker as it goes on; every third one is level with you.
          nextScale = real + Math.max(0.22, 0.38 - real * 0.02);
          const y = n % 2 === 1 ? soul.y + rand(-4, 4) : rand(box.y + 8, box.y + box.h - 8);
          bullets.push(new Drifter({ box, side, y: clamp(y, box.y + 8, box.y + box.h - 8), speed: rand(40, 54), rock: rand(8, 14), rate: rand(2, 2.9) }));
          // From the other wing at the same moment, in the other half of the box.
          const other = y < box.y + box.h / 2 ? rand(box.y + box.h / 2 + 4, box.y + box.h - 8) : rand(box.y + 8, box.y + box.h / 2 - 4);
          bullets.push(new Drifter({ box, side: -side, y: other, speed: rand(36, 46), rock: rand(6, 10), rate: rand(2, 2.9), warn: 0.75 }));
          n++;
        }
        if (real >= nextRag && real < 8.8) {
          nextRag = real + 1.2;
          // One near you, one somewhere else: never both sides of you at once.
          const a = clamp(soul.x + rand(-7, 7), box.x + 8, box.x + box.w - 8);
          bullets.push(new Rag({ box, x: a, len: 24 + (rags % 2) * 8 }));
          const far = a < box.x + box.w / 2 ? rand(a + 26, box.x + box.w - 8) : rand(box.x + 8, a - 26);
          bullets.push(new Rag({ box, x: far, len: 18, warn: 1.1 }));
          rags++;
          sfx('whoosh');
        }
      },
    };
  },

  // FROM ABOVE: three breaths down into the box from its jaw over the top
  // (one half, the other half, then two thirds), embers shaken out between.
  wyrmMegaBreath(box, density, { rand, clamp }) {
    megaBox(box);
    let real = 0;
    const mouth = { x: box.x + box.w / 2, y: box.y - 5 };
    const DOWN = Math.PI / 2;
    // [the fire starts climbing, from angle, to angle, how long it pours]
    const first = rand(0, 1) < 0.5 ? 1 : -1;
    const breaths = [
      { at: 0.3, a0: DOWN + first * 0.86, a1: DOWN + first * 0.04, pour: 1.6 },
      { at: 3.5, a0: DOWN - first * 0.86, a1: DOWN - first * 0.04, pour: 1.6 },
      { at: 8.3, a0: DOWN + first * 0.9, a1: DOWN - first * 0.3, pour: 2.2 },
    ];
    const CLIMB = 1.0;
    const rains = [5.9, 6.7, 7.5];
    let rained = 0;
    let nextSpark = 0;
    return {
      duration: 12.0,
      update: (dt, bullets, soul) => {
        real += dt / density;
        let jaw = 0;
        let throat = 0;
        let tilt = 0;
        let glow = null;
        for (const b of breaths) {
          const t = real - b.at;
          if (t < 0 || t > CLIMB + b.pour + 0.4) continue;
          if (!b.jet) {
            b.jet = new Jet({ ox: mouth.x, oy: mouth.y, a0: b.a0, a1: b.a1, warn: CLIMB, pour: b.pour, width: 24, length: 150 });
            bullets.push(b.jet);
            sfx('flare');
            // Embers shaken loose over the half the fire leaves alone: you can't just stand there.
            const safe = Math.cos(b.a0) > 0 ? -1 : 1;
            for (let i = 0; i < 9; i++) {
              const x = box.x + box.w / 2 + safe * (5 + ((i * 3) % 7) * 5 + rand(-2, 2));
              bullets.push(new Shot({ x: clamp(x, box.x + 4, box.x + box.w - 4), y: box.y + 3, vx: 0, vy: 24 + rand(-2, 2), art: 'megaEmber', warn: CLIMB - 0.2 + i * 0.3, life: 4 }));
            }
          }
          throat = t < CLIMB ? ease(t / CLIMB) : 1;
          jaw = t < CLIMB ? 0.25 * ease((t - CLIMB + 0.3) / 0.3) : t < CLIMB + b.pour ? 1 : 0;
          const ang = t < CLIMB ? b.a0 : b.jet.angle();
          tilt = (DOWN - ang) * -0.42;
          if (t >= CLIMB && t < CLIMB + b.pour) {
            glow = 1.25;
            megaCue({ shake: 0.08, shakeSize: 1 });
            // Where the fire meets the floor it spits cinders back up.
            if (real >= nextSpark) {
              nextSpark = real + 0.11;
              const fx = clamp(mouth.x + Math.cos(ang) * (box.h + 5) / Math.max(0.3, Math.sin(ang)), box.x + 3, box.x + box.w - 3);
              const away = Math.sign(b.a1 - b.a0) || 1;
              bullets.push(new Shot({ x: fx, y: box.y + box.h - 3, vx: away * rand(4, 20), vy: -rand(22, 40), gravity: 70, art: 'wyrmCinder', life: 1.6 }));
            }
          }
        }
        // Between breaths it shakes the embers out of its teeth: a row of them, a gap where you can stand.
        if (rained < rains.length && real >= rains[rained]) {
          const k = rained++;
          const gap = clamp(soul.x + rand(-18, 18), box.x + 12, box.x + box.w - 12);
          for (let x = box.x + 4 + (k % 2) * 4; x < box.x + box.w - 2; x += 8) {
            if (Math.abs(x - gap) < 11) continue;
            bullets.push(new Shot({ x, y: box.y + 3, vx: 0, vy: 26 + rand(-2, 2), art: 'megaEmber', warn: 0.7, life: 4 }));
          }
          sfx('thud');
        }
        for (const at of rains) {
          const t = real - at;
          if (t > -0.1 && t < 0.8) { jaw = 0.35; tilt = Math.sin(t * 26) * 0.09; }
        }
        megaCue({ jaw, throat, tilt, glow });
      },
    };
  },

  // THE GRIP: the wings close, the box is squeezed thin, and its talons come
  // in through the walls: one side, then the other, now and then both.
  wyrmMegaGrip(box, density, { rand, clamp }) {
    megaBox(box);
    let real = 0;
    const HOME = { ...MEGA_BOX };
    const cx = HOME.x + HOME.w / 2;
    // How wide the box is at each moment: squeezed, a breath, squeezed harder, let go.
    const width = (t) => {
      const squeeze = ease((t - 0.3) / 1.1) * 26 + ease((t - 5.6) / 0.8) * 8 - ease((t - 7.6) / 0.8) * 6;
      return HOME.w - squeeze * (1 - ease((t - 10.6) / 0.9));
    };
    const jabs = [1.8, 2.4, 3.0, 3.6, 4.2, 4.8, 5.4, 6.3, 6.85, 7.4, 7.95, 8.5, 9.05, 9.6, 10.1];
    let n = 0;
    let nextEmber = 2.6;
    let groaned = false;
    return {
      duration: 12.2,
      update: (dt, bullets, soul) => {
        real += dt / density;
        const w = width(real);
        box.w = w;
        box.x = cx - w / 2;
        megaCue({ glow: 1 + 0.25 * ease((real - 0.3) / 1.1) * (1 - ease((real - 10.6) / 0.9)), wingL: 1.02, wingR: 1.02, jaw: real > 2.2 && real < 10.6 && (nextEmber - real < 0.4 || nextEmber - real > 0.85) ? 0.5 : 0 });
        if (!groaned && real >= 0.3) { groaned = true; megaCue({ shake: 0.5, shakeSize: 2 }); sfx('boom'); }
        if (n < jabs.length && real >= jabs[n] - 0.75) {
          const k = n++;
          const side = k % 2 ? 1 : -1;
          const reach = box.w * 0.7;
          const y = clamp(soul.y + rand(-3, 3), box.y + 6, box.y + box.h - 6);
          bullets.push(new Talon({ box, side, y, reach }));
          // And a second from the other wall, a step above or below; later a third, the other way.
          if (k > 0) {
            const off = soul.y < box.y + box.h / 2 ? 19 : -19;
            bullets.push(new Talon({ box, side: -side, y: clamp(y + off, box.y + 6, box.y + box.h - 6), reach: box.w * 0.6, warn: 0.9 }));
            if (k > 3) bullets.push(new Talon({ box, side, y: clamp(y - off * 1.9, box.y + 6, box.y + box.h - 6), reach: box.w * 0.5, warn: 1.0 }));
          }
          sfx('whoosh');
        }
        // All the while embers drop out of its teeth down the middle, near where you are.
        if (real >= nextEmber && real < 10.4) {
          nextEmber = real + 1.15;
          for (const off of [-8, 8]) bullets.push(new Shot({ x: clamp(soul.x + off + rand(-3, 3), box.x + 4, box.x + box.w - 4), y: box.y + 3, vx: 0, vy: 26, art: 'megaEmber', warn: 0.6, life: 4 }));
        }
      },
    };
  },

  // I AM WHAT BURNED: its ultimate, once, near the very end. The music cuts;
  // both wings rear right back off the box, its eyes go wide, and it
  // says its line (`finale foe` in text/enemies/cinderwyrm.txt). The song slams
  // back in at its drop (D); the wings come down (a flash, the stage shakes) and
  // the box is torn out wide in their grip.
  //   1. THE SKY CLOSES (about 10 s): wingbeat after wingbeat, left and right,
  //      rows of scales in each gale, more of them falling from above, and
  //      curtains of embers out of its teeth with a gap.
  //   2. FERRIS'S SHIELD (about 13 s), its soul rule: Ferris's shield goes with
  //      your shadow on the side you move toward. Its head pours fire down on
  //      you from over the box, following you along the top: keep pushing UP
  //      into it so the shield is between you and the fire. All the while the
  //      wings squeeze the box narrower; each time it stops for breath a talon
  //      comes through the wall at you: step aside, then face the fire again.
  //   3. WHAT BURNED (about 7 s): the song cut to its F (it getting up again). The wings rear and slam
  //      again; the shapes of what it burned stand up across the floor and
  //      burst, and fire comes down in columns.
  //   4. THE LAST BREATH (about 5 s): the wings crush the box to a strip, and
  //      the longest breath of all comes straight down it, the shield glowing
  //      white. A white flash; the wings fall open, the fire sinks in its seams.
  //   5. THE CLIMB (wyrmClimb, below): the song's own climb (G). Your shadow turns HEAVY, the box
  //      becomes its body, and you go up it: jumping scale to scale, and throwing the ROPE (SHIFT) at
  //      the ones too far to jump. It scrolls as you climb: its burnt hide, then the cage, rib after
  //      rib with the fire between. It shakes, and drops embers and loose scales. At the top, its
  //      breastbone.
  //   6. THE LAST BLOW: not an attack, the stage's (src/battle/wyrmStage.js, the dive): hold Z to
  //      wrench its ribs apart, go in, mash Z to push through the fire, and Nova goes off inside it.
  //      Neither can be failed. The fight ends there.
  // Everything warns before it can hurt.
  wyrmMegaFinale(box, density, { rand, clamp }) {
    megaBox(box);
    const HOME = { ...MEGA_BOX };
    const WIDE = { x: 80, y: 66, w: 160, h: 92 };
    const BAR = 1.6;
    const SLAM = 0.45;
    const TEAR_AT = SLAM + BAR;
    const SKY_AT = TEAR_AT + 0.5;
    // (Each act starts on a bar of the song: the drop at the slam; the shield seven bars on; what
    // burned eight after that, where the song is cut to its F, eight bars that run straight into its
    // G, THE CLIMB, as the climb starts.)
    const SHIELD_AT = SLAM + 7 * BAR;
    const BURNED_AT = SLAM + 15 * BAR;
    const LAST_AT = BURNED_AT + 6.6;
    const LAST_FOR = 4.6;
    const FLASH_AT = LAST_AT + LAST_FOR + 0.3;
    const END = BURNED_AT + 8 * BAR;
    // (Room for the climb and the last blow, however long they take: the stage ends the turn itself.)
    const DIVE_ROOM = 240;
    const climb = wyrmClimb({ rand, clamp });
    const cx = 160;
    // How wide the box is: torn out wide; squeezed through the shield act; let
    // out again as the wings rear for what burned; crushed for the last breath.
    const widthAt = (t) => {
      let w = WIDE.w;
      w -= 52 * ease((t - SHIELD_AT - 1) / (BURNED_AT - SHIELD_AT - 3));
      w += 36 * ease((t - BURNED_AT + 0.4) / 0.5);
      w -= 70 * ease((t - LAST_AT + 0.9) / 1.1);
      return w;
    };
    const reshape = (t) => {
      const open = ease((t - TEAR_AT) / 0.4) * (1 - ease((t - END + 0.7) / 0.6));
      const w = HOME.w + (widthAt(t) - HOME.w) * open;
      box.w = w;
      box.x = cx - w / 2;
      box.y = HOME.y + (WIDE.y - HOME.y) * open;
      box.h = HOME.h + (WIDE.h - HOME.h) * open;
    };
    const st = { t: 0, say: false, flash: 0, spent: 0, eye: 0 };
    let real = 0;
    const done = {};
    const once = (key, when, fn) => { if (!done[key] && real >= when) { done[key] = true; fn(); } };
    const shield = new ShieldBearer();
    let shown = false;
    const fire = [];
    let nextFire = 0;
    let beatN = 0;
    let nextBeat = SKY_AT + 0.3;
    let nextLeaf = SKY_AT + 1.2;
    let curtainN = 0;
    let push = 0;
    let pushDir = 0;
    let jabN = 0;
    let burnedN = 0;
    let nextCol = BURNED_AT + 1.2;
    let lastJab = LAST_AT + 1.5;
    let headX = 0;
    const leaves = [];
    const burnedLive = [];
    const beatRows = [];
    const OF = 6;
    const REAR = 0.8;
    // The torrent: gouts of fire from its mouth down at the soul.
    const pour = (bullets, soul, from, rate, step, spread, speed) => {
      nextFire -= step;
      while (nextFire <= 0) {
        nextFire += 1 / rate;
        const a = Math.atan2(soul.y - from.y, soul.x - from.x) + rand(-spread, spread);
        const b = new Shot({ x: from.x + Math.cos(a) * 4, y: from.y + Math.sin(a) * 4, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art: 'wyrmFire', life: 3.2 });
        bullets.push(b);
        fire.push(b);
      }
    };
    return {
      // (Its own length, then THE LAST BLOW, which the stage plays and ends when it's done: wyrmStage.js.)
      duration: END + DIVE_ROOM,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        // (draft, 5 Dec 2026) The quick test start (tools/battleSim.html?lastblow=1): straight to THE LAST BLOW.
        if (globalThis.WYRM_LAST_BLOW_TEST && !done.testJump) { done.testJump = true; done.cut = done.slam = done.tear = done.turn = done.climb = true; real = END; climb.done = true; music.play('cinderwyrm', null, 'G'); }
        const t = real;
        if (t >= END) {
          st.say = false;
          st.flash = 0;
          st.spent = 0;
          shield.on = false;
          box.tear = { wyrmMega: st };
          // 5. THE CLIMB, till you're on its breastbone.
          if (!climb.done) {
            if (!st.climb) {
              st.climb = climb.state;
              for (const b of bullets) if (b !== shield) b.spent = true;
              climb.start(bullets, box, soul);
            }
            climb.update(step, bullets, box, soul);
            if (climb.done) climb.finish(bullets, box, soul);
            return;
          }
          // THE LAST BLOW: nothing in the box any more (it and your shadow are put away off the stage);
          // the stage takes it from here: the cage, and Nova.
          st.climb = null;
          st.dive = true;
          delete box.hint;
          Object.assign(box, { x: -60, y: -60, w: 8, h: 8 });
          soul.x = -56;
          soul.y = -56;
          return;
        }
        reshape(t);
        box.tear = { wyrmMega: st };
        st.t = t;
        st.say = t > 0.02 && t < 2.4;
        if (!shown) { shown = true; bullets.push(shield); }
        const cue = { wingL: null, wingR: null, jaw: 0, throat: 0, headX: 0, tilt: 0, eye: 0, glow: 1.15 };

        // The song: cut, its line, the drop (D); the climb (G) for what burned.
        once('cut', 0, () => { music.play(null); sfx('stingWyrm'); });
        once('slam', SLAM, () => { music.play('cinderwyrm', null, 'D'); });
        once('tear', TEAR_AT, () => { sfx('ultTear'); sfx('boom'); megaCue({ shake: 0.7, shakeSize: 6, flash: 0.85 }); });
        once('turn', SHIELD_AT - 0.33, () => { sfx('ultAct'); megaCue({ shake: 0.3, shakeSize: 3 }); });
        once('climb', BURNED_AT - 0.05, () => { music.play('cinderwyrm', null, 'F'); sfx('boom'); megaCue({ shake: 0.6, shakeSize: 5, flash: 0.6 }); });

        // Before the slam: both wings right back, its eye lit, everything shaking.
        if (t < TEAR_AT) {
          cue.wingL = cue.wingR = t < TEAR_AT - 0.12 ? 0.02 : 1.16;
          cue.eye = 1;
          cue.glow = 1.3;
          cue.throat = ease(t / 1.2);
          megaCue({ shake: 0.1, shakeSize: 1 + 2 * ease(t / TEAR_AT) });
        } else if (t < TEAR_AT + 0.35) cue.wingL = cue.wingR = 1.16;

        // --- 1. THE SKY CLOSES ---
        if (t >= SKY_AT && t < SHIELD_AT - 0.7) {
          const side = beatN % 2 ? 1 : -1;
          const bt = t - nextBeat;
          if (bt >= 0 && !beatRows[beatN]) {
            const mine = clamp(Math.floor(((soul.y - box.y) / box.h) * OF), 0, OF - 1);
            beatRows[beatN] = pickRows(rand, OF, 3 + (beatN > 3 ? 1 : 0), mine);
            markRows(bullets, box, side, beatRows[beatN], OF, REAR);
            gustCue(bullets, box, -side, REAR);
          }
          if (bt >= 0 && bt < REAR) { if (side < 0) cue.wingL = 0.3; else cue.wingR = 0.3; }
          if (bt >= REAR) {
            wingbeat(bullets, box, rand, side, beatRows[beatN], OF, { train: 4, speed: 128, ash: 7 });
            push = 0.6;
            pushDir = -side;
            megaCue({ shake: 0.25, shakeSize: 4 });
            sfx('whoosh');
            sfx('thud');
            beatN++;
            nextBeat = t + Math.max(0.5, 0.85 - beatN * 0.07);
          }
          // Scales off its wings, falling from above.
          if (t >= nextLeaf) {
            nextLeaf = t + 0.62;
            const l = new Leaf({ x: rand(box.x + 8, box.x + box.w - 8), y: box.y + 2, floor: box.y + box.h - 3, fall: 40, rock: rand(8, 15), rate: rand(2.2, 3), warn: 0.5, drift: rand(-10, 10) });
            bullets.push(l);
            leaves.push(l);
          }
          // Curtains of embers out of its teeth, with a gap.
          if (t >= SKY_AT + 2.0 + curtainN * 3.1) {
            curtainN++;
            st.curtainAt = t;
            const gapX = clamp(soul.x + rand(-34, 34), box.x + 18, box.x + box.w - 18);
            for (let x = box.x + 5; x < box.x + box.w - 2; x += 8) {
              if (Math.abs(x - gapX) < 15) continue;
              bullets.push(new Shot({ x, y: box.y + 3, vx: 0, vy: 60, art: 'megaEmber', warn: 0.8, life: 4 }));
            }
          }
          if (st.curtainAt !== undefined && t - st.curtainAt < 0.9) { cue.jaw = 0.4; cue.tilt = Math.sin((t - st.curtainAt) * 26) * 0.08; }
        }
        if (push > 0) {
          push -= step;
          soul.x = clamp(soul.x + pushDir * 52 * step, box.x + 3, box.x + box.w - 3);
        }
        for (const l of leaves) {
          if (!l.landed || l.cracked) continue;
          l.cracked = true;
          for (const [vx, vy] of [[-46, -6], [46, -6]]) bullets.push(new Shot({ x: l.x, y: l.y - 1, vx, vy, art: 'wyrmShard', life: 1.1, accel: -12 }));
        }
        if (t >= SKY_AT && t < SKY_AT + 3) box.hint = 'Its wings are the walls.\nWatch which rows light up!';
        else if (box.hint?.startsWith('Its wings')) delete box.hint;

        // --- 2. FERRIS'S SHIELD ---
        shield.follow(soul, step);
        shield.on = t >= SHIELD_AT - 0.8 && t < FLASH_AT;
        once('shieldHint', SHIELD_AT - 0.8, () => {
          box.hint = "FERRIS'S SHIELD goes the way you move.\nKeep pushing UP into the fire!";
          soul.modeFlash = 0.4;
        });
        if (box.hint?.startsWith("FERRIS'S") && t >= SHIELD_AT + 4.5) delete box.hint;
        const inShield = t >= SHIELD_AT && t < BURNED_AT - 0.5;
        const inLast = t >= LAST_AT && t < LAST_AT + LAST_FOR;
        const CYCLE = 3.4;
        if (t >= SHIELD_AT - 0.8 && t < SHIELD_AT) cue.throat = ease((t - SHIELD_AT + 0.8) / 0.8);
        if (inShield) {
          // Its head follows you along the top of the box, slowly.
          const want = clamp(soul.x - cx, -box.w / 2 + 14, box.w / 2 - 14);
          headX += (want - headX) * Math.min(1, step * 1.6);
          cue.headX = headX;
          const from = { x: cx + headX, y: box.y - 4 };
          // It stops for breath a moment in every few (the fire comes in long gouts).
          const breathing = ((t - SHIELD_AT) % CYCLE) < 2.85;
          cue.jaw = breathing ? 1 : 0.3;
          cue.throat = 1;
          cue.glow = 1.25;
          cue.tilt = clamp((soul.x - from.x) * -0.006, -0.25, 0.25);
          if (breathing) {
            pour(bullets, soul, from, 30, step, 0.2, 124);
            megaCue({ shake: 0.08, shakeSize: 1 });
            // The breath shoves you down the box.
            soul.y = clamp(soul.y + 26 * step, box.y + 3, box.y + box.h - 3);
          }
          // A talon through the wall, timed to land as it stops for breath.
          const jabAt = SHIELD_AT + jabN * CYCLE + 2.95;
          if (t >= jabAt - 1.0 && jabAt < BURNED_AT - 1.5) {
            const side = jabN % 2 ? 1 : -1;
            jabN++;
            bullets.push(new Talon({ box, side, y: clamp(soul.y + rand(-3, 3), box.y + 8, box.y + box.h - 6), reach: box.w * 0.6, warn: 1.0, hold: 0.3 }));
            sfx('whoosh');
          }
        }

        // --- 3. WHAT BURNED ---
        if (t >= BURNED_AT - 0.6 && t < BURNED_AT + 0.3) cue.wingL = cue.wingR = t < BURNED_AT - 0.08 ? 0.25 : 1.16;
        if (t >= BURNED_AT && t < LAST_AT) {
          cue.eye = 1;
          const waves = [0.25, 1.8, 3.35, 4.9];
          if (burnedN < waves.length && t >= BURNED_AT + waves[burnedN]) {
            const k = burnedN++;
            const names = ['tree', 'cottage', 'cart', 'scarecrow'];
            for (let i = 0; i < 4; i++) {
              const x = box.x + 18 + ((i + k * 0.5) % 4) * ((box.w - 36) / 3.5) + rand(-5, 5);
              const y = box.y + 34 + ((i * 2 + k) % 3) * 26 + rand(-3, 3);
              if (Math.hypot(x - soul.x, y - 10 - soul.y) < 20) continue;
              const b = new Burned({ x: clamp(x, box.x + 12, box.x + box.w - 12), y, shape: names[(i + k) % 4], warn: 1.0, stand: 0.9, scale: 2 });
              bullets.push(b);
              burnedLive.push(b);
            }
            // And one right under you.
            const b = new Burned({ x: soul.x, y: Math.min(box.y + box.h - 2, soul.y + 10), shape: names[k % 4], warn: 1.1, stand: 0.8, scale: 2 });
            bullets.push(b);
            burnedLive.push(b);
          }
          if (t >= nextCol && t < LAST_AT - 0.9) {
            nextCol = t + 0.85;
            const x = clamp(soul.x + rand(-34, 34), box.x + 6, box.x + box.w - 6);
            bullets.push(new Line({ x, y: box.y, angle: Math.PI / 2, length: box.h, thickness: 7, warn: 0.9, life: 0.5, color: '#de5a16', glow: '#fff0b4' }));
          }
        }
        for (const b of burnedLive) {
          if (b.crumbled || !b.burst) continue;
          b.crumbled = true;
          burst(bullets, b.x, b.y - b.h / 2, 5, 36, 'wyrmAsh', rand(0, 1), 1.2);
        }
        if (t >= BURNED_AT && t < BURNED_AT + 2.6) box.hint = 'Everything it burned.';
        else if (box.hint === 'Everything it burned.') delete box.hint;

        // --- 4. THE LAST BREATH ---
        if (t >= LAST_AT - 1.0 && t < LAST_AT) { cue.throat = 1; cue.jaw = 0.3 * ease((t - LAST_AT + 0.4) / 0.4); cue.eye = 1; cue.glow = 1.3; }
        if (inLast) {
          const from = { x: cx, y: box.y - 4 };
          cue.jaw = 1;
          cue.throat = 1;
          cue.eye = 1;
          cue.glow = 1.3;
          megaCue({ shake: 0.1, shakeSize: 2 + 2 * ease((t - LAST_AT) / LAST_FOR) });
          pour(bullets, soul, from, 40, step, 0.24, 132);
          soul.y = clamp(soul.y + 30 * step, box.y + 3, box.y + box.h - 3);
          once('lastHint', LAST_AT, () => { box.hint = 'Hold it.'; });
          // A talon now and then, short of the middle: lean away from it, still pushing up.
          if (t >= lastJab && t < LAST_AT + LAST_FOR - 1.2) {
            lastJab = t + 1.5;
            bullets.push(new Talon({ box, side: soul.x < cx ? -1 : 1, y: clamp(soul.y + 1, box.y + 8, box.y + box.h - 6), reach: box.w * 0.42, warn: 0.9, hold: 0.25 }));
          }
        } else if (box.hint === 'Hold it.') delete box.hint;

        // The shield stops the fire that comes at it from in front.
        for (const f of fire) {
          if (f.spent) continue;
          if (shield.blocks(f.x, f.y, f.vx, f.vy)) {
            f.spent = true;
            shield.heat = Math.min(2, shield.heat + 0.35);
          }
        }

        // The flash: the breath breaks, the wings fall open, the fire sinks in its seams.
        once('flash', FLASH_AT, () => {
          sfx('lastWyrm');
          for (const f of fire) f.spent = true;
          megaCue({ shake: 0.5, shakeSize: 5 });
        });
        if (t >= FLASH_AT) {
          st.flash = Math.max(0, 1 - (t - FLASH_AT) / 1.1) ** 2;
          st.spent = 0.5 * ease((t - FLASH_AT) / 0.9) * (1 - ease((t - END + 0.5) / 0.5));
          cue.wingL = cue.wingR = 0.3;
          cue.glow = 0.6;
        }
        megaCue(cue);
      },
    };
  },
};
