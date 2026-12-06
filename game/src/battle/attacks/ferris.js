import { defineBulletArt, Shot, Line } from '../projectiles.js';
import { music, sfx } from '../../audio/music.js';
import { FERRIS_BITS, FERRIS_BATTLE_PALETTE as PAL } from '../../data/art/ferrisBattle.js';

// FERRIS's attacks (draft, 4 Dec 2026): "the Seventh Hero", the young fox in six heroes' worth of other
// people's armour, at the mouth of the dragon's cave (src/data/enemies/ferris.js). He has decided this
// is the last fight of the story. Everything he throws is his own stuff, or stuff he picked up on the way:
//   ferrisShield    BORROWED SHIELD: he skims his great round shield (the one with somebody else's
//                   tower on it) into the box. Its path is dotted first; it comes off three walls and
//                   back out to him, and every wall it hits knocks brass buttons off his coat.
//   ferrisFinders   FINDERS KEEPERS: he turns his pack out at you, one thing at a time. The scholar's
//                   tea tin comes over in a lob (a chalk cross where it will land) and bursts into tea
//                   leaves with a gap in the ring; a roof slate comes flat across at your height; and a
//                   stick of chalk rules a line across the box that you have to be off.
//   ferrisFlourish  THE FLOURISH: seven strokes of his mended sword, each ruled through where you are
//                   standing a moment before it lands. Six singles, quicker as they go, and the seventh
//                   three at once, like a star; then he bows, and feathers come down off his plume.
//   ferrisSeventh   THE SEVENTH FLOURISH, his finishing move, and the one he never finishes: see the
//                   notes on it below. (The dragon takes him in the middle of it.)
// He stands to the right of the box. He is dramatic, not dangerous: one thing at a time, everything
// shown before it can hurt, and always half the box free. Ordinary attacks run 8 to 9 seconds.
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`. `update` is given dt times
// `density`, so each keeps its own real clock (`real += dt / density`).

const art = (name, frames, opts = {}) => defineBulletArt(name, { frames, palette: PAL, ...opts });
art('ferrisShield', FERRIS_BITS.shield, { radius: 6.5, frameSeconds: 0.07 });
art('ferrisTin', FERRIS_BITS.tin, { radius: 3, frameSeconds: 0.08 });
art('ferrisButton', FERRIS_BITS.button, { radius: 1.8, frameSeconds: 0.14 });
art('ferrisChalk', FERRIS_BITS.chalk, { radius: 1.6, rotate: true });
art('ferrisDust', FERRIS_BITS.dust, { radius: 1, frameSeconds: 0.12 });
art('ferrisLeaf', FERRIS_BITS.leaf, { radius: 1.3, frameSeconds: 0.16 });
art('ferrisSlate', FERRIS_BITS.slate, { hitbox: { w: 7, h: 5 }, radius: 3 });
art('ferrisFeather', FERRIS_BITS.feather, { radius: 1.6, frameSeconds: 0.3 });

const TAU = Math.PI * 2;
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const blink = (age) => (Math.floor(age * 10) % 2 ? 0.3 : 0.8);

// Something drawn only (a chalk cross, a dotted path): never hurts.
class Deco {
  constructor({ life, paint }) {
    Object.assign(this, { life, paint });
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
    this.paint(ctx, this);
    ctx.restore();
  }
}

// His shield, skimmed into the box: it waits at the wall while its path is dotted out (`warn`), then
// flies in a straight line, comes off `bounces` walls, and goes back out the way it came in.
class Skimmer extends Shot {
  constructor({ x, y, angle, speed, warn, bounces, box, onHit }) {
    super({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, art: 'ferrisShield', warn });
    Object.assign(this, { left: bounces, onHit, home: { x: box.x, y: box.y, w: box.w, h: box.h } });
    this.drives = true;
  }

  // Where it will go: its legs, wall to wall.
  path() {
    const b = this.home;
    const pts = [{ x: this.x, y: this.y }];
    let { x, y, vx, vy } = this;
    for (let leg = 0; leg <= this.left; leg++) {
      const tx = vx > 0 ? (b.x + b.w - this.r - x) / vx : vx < 0 ? (b.x + this.r - x) / vx : Infinity;
      const ty = vy > 0 ? (b.y + b.h - this.r - y) / vy : vy < 0 ? (b.y + this.r - y) / vy : Infinity;
      const t = Math.min(tx, ty);
      x += vx * t;
      y += vy * t;
      pts.push({ x, y });
      if (tx < ty) vx = -vx; else vy = -vy;
    }
    return pts;
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.warn) return;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.left <= 0) return;
    const b = this.home;
    let wall = null;
    if (this.x < b.x + this.r && this.vx < 0) { this.x = b.x + this.r; this.vx = -this.vx; wall = { x: 1, y: 0 }; }
    else if (this.x > b.x + b.w - this.r && this.vx > 0) { this.x = b.x + b.w - this.r; this.vx = -this.vx; wall = { x: -1, y: 0 }; }
    else if (this.y < b.y + this.r && this.vy < 0) { this.y = b.y + this.r; this.vy = -this.vy; wall = { x: 0, y: 1 }; }
    else if (this.y > b.y + b.h - this.r && this.vy > 0) { this.y = b.y + b.h - this.r; this.vy = -this.vy; wall = { x: 0, y: -1 }; }
    if (wall) {
      this.left--;
      this.onHit?.(this, wall);
    }
  }

  isGone(box) {
    if (this.age < this.warn || this.left > 0) return false;
    return this.x < box.x - 20 || this.x > box.x + box.w + 20 || this.y < box.y - 20 || this.y > box.y + box.h + 20;
  }

  draw(ctx) {
    if (this.age < this.warn) {
      // Its path, dotted, wall to wall.
      const pts = this.path();
      ctx.save();
      ctx.globalAlpha = blink(this.age);
      ctx.strokeStyle = '#e0d8c0';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }
    super.draw(ctx);
  }
}

// One stroke of his mended sword: a Line with a crossguard where it starts.
class Stroke extends Line {
  draw(ctx) {
    super.draw(ctx);
    if (!this.active) return;
    const dx = Math.cos(this.angle);
    const dy = Math.sin(this.angle);
    ctx.save();
    ctx.strokeStyle = '#a87a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x + dx * 5 - dy * 4, this.y + dy * 5 + dx * 4);
    ctx.lineTo(this.x + dx * 5 + dy * 4, this.y + dy * 5 - dx * 4);
    ctx.stroke();
    ctx.restore();
  }
}
// A stroke ruled right across the box through (px, py) at `angle`.
function strokeThrough(box, px, py, angle, { warn = 0.6, life = 0.2 } = {}) {
  const reach = box.w * 1.3;
  return new Stroke({
    x: px - Math.cos(angle) * reach, y: py - Math.sin(angle) * reach, angle, length: reach * 2, thickness: 4,
    warn, life, color: '#eef0f6', glow: '#ffe08a',
  });
}

// A chalk cross on the floor of the box: where something is about to land.
const chalkCross = (x, y, life) => new Deco({
  life,
  paint: (ctx, d) => {
    ctx.globalAlpha = blink(d.age);
    ctx.strokeStyle = '#f4f0e6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4);
    ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4);
    ctx.stroke();
  },
});

// The times of the snatch, in seconds from the moment the song's 'crack' starts (`c`): shared with the
// stage, which draws it (src/battle/ferrisStage.js). The song's own clock (ferrisBattleTheme.js, a bar is
// 1.5 s): the whole band on his call at 0, the band gone from under the trumpet at about 2.2, the fog in
// at 3, a far trumpet trying again at 6, the bassoon falling downstairs at 9, a gong at 10.5, then a
// heartbeat, and nothing.
export const SNATCH = {
  // The band falls away: the green opens behind him, and his blades go out.
  GREEN: 2.2,
  // What he says (text/enemies/ferris.txt, [snatch says]), each from its time.
  SAYS: [3.0, 5.0, 7.0, 9.7],
  // He turns round to look, the shield coming up.
  TURN: 8.5,
  // The head comes out of the dark...
  LUNGE: 10.12,
  // ...the snout knocks the shield off his arm...
  SHIELD: 10.3,
  // ...and the jaws shut on him, on the gong.
  SNAP: 10.5,
  // It goes back in.
  BACK: 11.1,
  GONE: 12.1,
  // The fight is over (the stage ends it).
  END: 13.3,
};
// Which way the fight came to this (set by the stage as the phase starts): fought down to half his HP, or
// talked half way round. Talked round, he only means to do "one small flourish, so it counts".
export const FERRIS_WAY = { talked: false };

export const FERRIS_ATTACKS = {
  // BORROWED SHIELD: three throws, each from his side of the box, off three walls and back out.
  ferrisShield(box, density, { rand }) {
    let real = 0;
    let n = 0;
    const throws = [0.2, 3.0, 5.6];
    return {
      duration: 8.8,
      update: (dt, bullets) => {
        real += dt / density;
        if (n < throws.length && real >= throws[n]) {
          const k = n++;
          // From the right wall, high or low by turns, angled across (never straight at you: you can read its path).
          const y = k % 2 ? box.y + box.h - 14 : box.y + 14;
          const angle = Math.PI + (k % 2 ? 1 : -1) * (0.42 + rand(0, 0.25));
          bullets.push(new Skimmer({
            x: box.x + box.w - 7, y, angle, speed: 78 + k * 6, warn: 0.85, bounces: 3, box,
            onHit: (disc, wall) => {
              sfx('clink');
              // Buttons knocked off, fanning away from the wall, slow.
              const base = Math.atan2(wall.y, wall.x);
              for (const off of [-0.6, 0, 0.6]) {
                const a = base + off;
                bullets.push(new Shot({ x: disc.x - wall.x * 4, y: disc.y - wall.y * 4, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, art: 'ferrisButton', life: 1.5 }));
              }
            },
          }));
          sfx('whoosh');
        }
      },
    };
  },

  // FINDERS KEEPERS: his pack, one thing at a time: tin, slate, chalk, round again.
  ferrisFinders(box, density, { rand, clamp }) {
    let real = 0;
    let n = 0;
    const every = 0.92;
    const tins = [];
    const G = 240;
    return {
      duration: 8.6,
      update: (dt, bullets, soul) => {
        real += dt / density;
        while (n < 8 && real >= 0.25 + n * every) {
          const kind = ['tin', 'slate', 'chalk', 'tin', 'chalk', 'slate', 'tin', 'chalk'][n++];
          if (kind === 'tin') {
            // Lobbed over from his side to a chalk cross near you.
            const T = 1.05;
            const tx = clamp(soul.x + rand(-10, 10), box.x + 10, box.x + box.w - 10);
            const ty = clamp(soul.y + rand(-8, 8), box.y + 12, box.y + box.h - 8);
            const x0 = box.x + box.w + 4;
            const y0 = box.y + 12;
            const tin = new Shot({ x: x0, y: y0, vx: (tx - x0) / T, vy: (ty - y0) / T - 0.5 * G * T, gravity: G, art: 'ferrisTin', harmless: true });
            tin.landAt = T;
            tin.to = { x: tx, y: ty };
            tins.push(tin);
            bullets.push(chalkCross(tx, ty, T));
            bullets.push(tin);
            sfx('whoosh');
          } else if (kind === 'slate') {
            // Flat across at your height, shown at the wall first.
            bullets.push(new Shot({ x: box.x + box.w - 5, y: clamp(soul.y, box.y + 5, box.y + box.h - 5), vx: -96, vy: 0, art: 'ferrisSlate', warn: 0.6 }));
          } else {
            // A line ruled across the box where you are; the chalk goes along it, and its dust falls.
            const y = clamp(soul.y + rand(-3, 3), box.y + 6, box.y + box.h - 6);
            bullets.push(new Line({ x: box.x + box.w, y, angle: Math.PI, length: box.w, thickness: 2, warn: 0.7, life: 0.5, grow: 260, color: '#f4f0e6', dash: [5, 2] }));
            bullets.push(new Shot({ x: box.x + box.w, y, vx: -260, vy: 0, art: 'ferrisChalk', warn: 0.7, harmless: true }));
            for (let i = 0; i < 4; i++) bullets.push(new Shot({ x: box.x + 10 + i * 20 + rand(-4, 4), y, vx: 0, vy: 16 + rand(0, 8), art: 'ferrisDust', warn: 0.95, life: 0.9 }));
          }
        }
        for (const tin of tins) {
          if (tin.spent || tin.age < tin.landAt) continue;
          tin.spent = true;
          sfx('clink');
          // The lid comes off: a ring of tea leaves, with a gap in it (toward the middle of the box).
          const gap = Math.atan2(box.y + box.h / 2 - tin.to.y, box.x + box.w / 2 - tin.to.x);
          for (let i = 0; i < 10; i++) {
            const a = gap + Math.PI * 0.3 + (i / 9) * (TAU - Math.PI * 0.6);
            bullets.push(new Shot({ x: tin.to.x, y: tin.to.y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, art: 'ferrisLeaf', life: 1.3 }));
          }
        }
      },
    };
  },

  // THE FLOURISH: seven strokes through where you stand; the seventh is three at once.
  ferrisFlourish(box, density, { rand }) {
    let real = 0;
    let n = 0;
    const times = [0.3, 1.4, 2.45, 3.4, 4.3, 5.1, 6.1];
    let turn = rand(0, TAU);
    let bowed = false;
    return {
      duration: 9.0,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (n < times.length && real >= times[n]) {
          const k = n++;
          turn += 1.1 + rand(0, 0.5);
          if (k < 6) bullets.push(strokeThrough(box, soul.x, soul.y, turn));
          else for (let i = 0; i < 3; i++) bullets.push(strokeThrough(box, soul.x, soul.y, turn + (i * Math.PI) / 3, { warn: 0.8, life: 0.25 }));
          sfx('slash');
        }
        if (!bowed && real >= 7.1) {
          // He bows. Feathers off his plume, drifting down, well apart.
          bowed = true;
          const start = rand(0, 14);
          for (let i = 0; i < 5; i++) {
            bullets.push(new Shot({ x: box.x + 8 + start + i * 15, y: box.y - 2 - (i % 2) * 8, vx: 0, vy: 40, art: 'ferrisFeather', wobble: { amplitude: 3, frequency: 5 }, life: 2.4 }));
          }
        }
      },
    };
  },

  // THE SEVENTH FLOURISH: his finishing move, and how the fight ends. He counts six strokes out loud,
  // each a real one (ruled through you, then it lands). On SEVEN the song goes to its 'crack': the whole
  // band on his call, his sword right up, seven blades of light standing round the box pointing in...
  // and the band isn't there. The blades go out. Behind him, the dark has gone green. Everything after
  // that is the stage's (ferrisStage.js): he says the wrong thing, turns round, and the jaws come out of
  // the dark, shut on him on the gong, and take him back in. The shield is knocked off his arm and goes
  // spinning away over your heads; his helm goes straight up. Nothing can hurt you once the song cracks.
  // (Talked half way round instead, he only does "one small flourish": no strokes, straight to SEVEN.)
  ferrisSeventh(box, density) {
    const talked = FERRIS_WAY.talked;
    const counts = talked ? [] : [0.5, 1.3, 2.05, 2.75, 3.4, 4.0];
    const C0 = talked ? 1.6 : 5.0;
    const st = { t: 0, c: -C0, c0: C0, count: 0, talked, taken: false, done: false };
    // (4 Dec 2026) The stage keeps hold of it, so if the turn is ever cut short the fight still ends (ferrisStage.js).
    FERRIS_WAY.st = st;
    let real = 0;
    let n = 0;
    let cracked = false;
    let out = false;
    let turn = 0.4;
    const blades = [];
    return {
      duration: C0 + SNATCH.END + 0.3,
      keepsTime: true,
      // (If the turn is cut short some other way, the music is left as it is: the fight is ending.)
      update: (dt, bullets, soul) => {
        real += dt / density;
        st.t = real;
        st.c = real - C0;
        box.tear = { ferris: st };
        if (n < counts.length && real >= counts[n]) {
          n++;
          st.count = n;
          st.countAt = real;
          turn += 2.2;
          bullets.push(strokeThrough(box, soul.x, soul.y, turn, { warn: 0.5, life: 0.16 }));
          sfx('slash');
        }
        if (!cracked && st.c >= 0) {
          cracked = true;
          st.count = 7;
          st.countAt = real;
          music.play('ferrisBattle', null, 'crack');
          // Seven blades of light round the box, pointing in. They never land.
          const cx = box.x + box.w / 2;
          const cy = box.y + box.h / 2;
          for (let i = 0; i < 7; i++) {
            const a = -Math.PI / 2 + (i / 7) * TAU;
            const blade = new Stroke({ x: cx + Math.cos(a) * 62, y: cy + Math.sin(a) * 62, angle: a + Math.PI, length: 40, warn: 99, life: 0.1, color: '#ffe08a' });
            blades.push(blade);
            bullets.push(blade);
          }
        }
        if (!out && st.c >= SNATCH.GREEN) {
          out = true;
          for (const blade of blades) blade.spent = true;
        }
        if (!st.lunged && st.c >= SNATCH.LUNGE) { st.lunged = true; sfx('whoosh'); }
        if (!st.knocked && st.c >= SNATCH.SHIELD) { st.knocked = true; sfx('clink'); }
        if (!st.snapped && st.c >= SNATCH.SNAP) { st.snapped = true; sfx('boom'); sfx('thunk'); }
      },
    };
  },
};
