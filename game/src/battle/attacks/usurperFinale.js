import { defineBulletArt, Shot } from '../projectiles.js';
import { clamp, rand } from '../patternTools.js';
import { music, sfx } from '../../audio/music.js';
import { textFile } from '../../engine/textLoader.js';

// THE USURPER's finale (22 November 2026 (draft); reworked the same day so
// it reads as his last, desperate all-out attack, not one more pattern):
// `usurperFinale`, played once when he's low in the LIT phase (the phase's
// `finale` in src/data/enemies/usurper.js). The light is eating him, and he
// throws everything he ever pretended to be at you at once.
//
//   THE OPENING: half a breath of quiet; the summit goes dark; then "Who
//      Would Be Hero" slams in at its climax, a white-gold flash, the box
//      tears open to the whole stage, edge to edge (see-through: he shows
//      through it),
//      and he rears up over it, cracks of light running through him. He
//      says it ([finale foe] in text/enemies/usurper.txt).
//   1. THE ONLY HERO: ranks of shadow heroes (all him: his crown, his
//      cracked mask) march across the box from every side, each swinging
//      the stolen blade through its own lane. In every rank one carries a
//      lantern instead (its lane glows dotted ahead): that lane is the only
//      safe one. Then quicker: two deep, the flame handed along the rank,
//      two ranks from opposite sides at once, two from two sides at once;
//      last, four ranks from all four sides together, the four lanterns
//      meeting where you stand.
//   2. YOUR SOUL IS THE FLAME: the four lanterns' flames go into your
//      shadow. You ARE her mother's flame now, the last light on the
//      mountain, and the whole stage goes dark but for your own glow. It
//      burns down as you go: touch a candle to blaze back up, or gutter out
//      and the dark bites. First just a candle near you (learn it); then his
//      black fingers pinch at you, a thumb and a forefinger closing on where
//      you are, one at a time and quicker; his breath gusts across in bands,
//      pushing you along and burning you down faster; two fingers at once;
//      last his whole hand, two huge pinches crossing on you right across
//      the stage. Your flame flares up through it and lights the stage again.
//   3. THE CROWN IS TOO BIG: the crown he made himself drops over the whole
//      box, a ring of icicles, and shrinks. Three blade-shaped gaps turn
//      round it: get out through one. Icicles snap off it and fall in at
//      you; once you're out, it flings them off its rim at you. It closes
//      over the middle, cracks, and THE LAST OF HIM: it shatters outward in
//      four volleys along the rays it shows, the last with a great flash.
//   SPENT: the dark falls off the stage, the box closes back, and he
//      staggers, smaller than he was, his light guttering, and says one
//      last thing ([finale_spent foe]). The song plays on.
//
// About 35 seconds. Every piece shows itself first (a blinking rank, a
// dotted pinch line, the crown's band blinking, a blinking icicle, the
// shards' dotted rays). Everything, the dark's bite too, hits harder than
// his normal attacks (FINALE_DAMAGE, about 1.2 times his 21), and every hazard works out where it is from its
// own age (`drives`), so tools/dodgeCheck.html's bot can read it ahead the
// way a player does. The stage (src/battle/usurperStage.js, the LIT phase's
// `stage`) draws what this writes to `box.tear.usurper` each frame (the
// battle clears `tear` when the turn's over). Its timeline runs in real
// seconds: the phase's finale `difficulty` pins density and speed at 1.

// His LIT attacks hit for 21; this, about 1.2 times that (22 November 2026, draft).
const FINALE_DAMAGE = 25;
const TAU = Math.PI * 2;

// The box, torn open for it (from 80 x 80) to the whole battle stage, edge
// to edge: nineteen lanes across, nine down. The summit, the party and his
// body all show through it (usurperStage.js).
const WIDE = { x: 3, y: 3, w: 314, h: 158 };
const OPEN = 0.45;

const P = {
  k: '#120c1c', s: '#2a1f43', S: '#4a3b84', v: '#9b87e8', V: '#d8ccff',
  w: '#efeaea', m: '#b8b0c8', e: '#ff2838', g: '#a57033', G: '#fbc954',
  i: '#aae0ff', I: '#f2fbff', b: '#5a8acc',
  y: '#ffb02e', Y: '#ffe07a', W: '#fffbe8', o: '#ff7a1a',
};

// --- Art ---

// A shadow hero: him, small, in his crown and cracked mask, cloak and all.
defineBulletArt('usShadowHero', {
  frames: [
    ['.v.v.v.', '.kvkvk.', '.kwwwk.', '.kwkek.', '..kmk..', '.sSSSs.', 'sSSvSSs', 'sSSSSSs', '.sSSSs.', '.s...s.'],
    ['.v.v.v.', '.kvkvk.', '.kwwwk.', '.kwkek.', '..kmk..', '.sSSSs.', 'sSSvSSs', 'sSSSSSs', '.sSSSs.', '..s.s..'],
  ],
  palette: P,
  radius: 2.5,
});

// The one with the flame: the same shade, lit gold down one side, the eye gone warm.
defineBulletArt('usLampHero', {
  frames: [
    ['.Y.Y.Y.', '.kYkYk.', '.kwwwk.', '.kwkyk.', '..kmk..', '.sSSYs.', 'sSSSYYs', 'sSSSSYs', '.sSSYs.', '.s...s.'],
    ['.Y.Y.Y.', '.kYkYk.', '.kwwwk.', '.kwkyk.', '..kmk..', '.sSSYs.', 'sSSSYYs', 'sSSSSYs', '.sSSYs.', '..s.s..'],
  ],
  palette: P,
  radius: 2.5,
});

// Her mother's lantern flame (harmless: the thing he wants to pinch out).
defineBulletArt('usWickFlame', {
  frames: [
    ['..y..', '..Y..', '.yYy.', '.YWY.', 'yYWYy', '.yWy.', '..o..'],
    ['...y.', '..Y..', '.yYy.', '.YWY.', 'yYWYy', '.yWy.', '..o..'],
    ['.y...', '..Y..', '.yYy.', '.YWY.', 'yYWYy', '.yWy.', '..o..'],
  ],
  palette: P,
  radius: 2,
  frameSeconds: 0.1,
});

// A shard of the shattered crown: an icicle, pointing the way it flies.
defineBulletArt('usIcicle', {
  frames: [['.bi....', 'biiIIIW', '.bi....']],
  palette: P,
  radius: 1.5,
  rotate: true,
});

const look = (art) => new Shot({ x: 0, y: 0, art }).art;
const SHADOW_HERO = look('usShadowHero');
const LAMP_HERO = look('usLampHero');
const WICK = look('usWickFlame');

const blink = (age, slow = 10) => (Math.floor(age * slow) % 2 ? 0.3 : 0.75);
const ease = (k) => {
  const u = clamp(k, 0, 1);
  return u * u * (3 - 2 * u);
};

// Distance from (px, py) to the segment a-b.
function segDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

// --- Act 1: THE ONLY HERO ---

const LANE = 16;
const BLADE = 7.5; // the swung blade's reach: it fills its lane but not the next

// One shadow hero, marching straight across the box in its lane at `march`
// pixels a second, swinging the blade back and forth in front of it through
// the whole lane. Blinks where it stands for `warn` first. It carries the
// flame from `lit[0]` to `lit[1]` (its age): harmless then, no blade. A
// flame handed over (`passFrom`: where the one handing it over walks, from
// here) arcs across to it. Where it is comes from its age.
class ShadowHero {
  constructor({ x, y, dx, dy, warn, travel, march, lit, passFrom = null, phase }) {
    Object.assign(this, { x0: x, y0: y, dx, dy, warn, travel, march, lit, passFrom, phase });
    this.x = x;
    this.y = y;
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = false;
    this.drives = true;
  }

  get flame() { return this.age >= this.lit[0] && this.age < this.lit[1]; }

  get walked() { return clamp((this.age - this.warn) * this.march, 0, this.travel); }

  update(dt) {
    this.age += dt;
    const w = this.walked;
    this.x = this.x0 + this.dx * w;
    this.y = this.y0 + this.dy * w;
  }

  isGone() { return this.walked >= this.travel; }

  bladeAngle() {
    return Math.atan2(this.dy, this.dx) + Math.sin(this.age * 11.4 + this.phase) * 1.45;
  }

  edgeDistance(px, py) {
    if (this.flame || this.age < this.warn) return Infinity;
    const body = Math.hypot(px - this.x, py - this.y) - 2.5;
    const a = this.bladeAngle();
    const c = Math.cos(a);
    const s = Math.sin(a);
    const blade = segDistance(px, py, this.x + c * 1.5, this.y + s * 1.5, this.x + c * BLADE, this.y + s * BLADE) - 1;
    return Math.min(body, blade);
  }

  draw(ctx) {
    const art = this.flame ? LAMP_HERO : SHADOW_HERO;
    const frame = art.frames[Math.floor(this.walked / 5) % art.frames.length];
    ctx.save();
    // The flame-bearer's lane, dotted warm ahead of it the whole way.
    if (this.flame) {
      ctx.globalAlpha = this.age < this.warn ? blink(this.age) * 0.8 : 0.35;
      ctx.strokeStyle = '#ffe07a';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x0 + this.dx * this.travel, this.y0 + this.dy * this.travel);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#ffb02e';
      ctx.beginPath();
      ctx.arc(this.x, this.y - 2, 9, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = this.age < this.warn ? blink(this.age) : 1;
    ctx.drawImage(frame, Math.round(this.x - frame.width / 2), Math.round(this.y - frame.height / 2));
    // The flame handed over: it arcs across from its neighbour.
    const handed = this.passFrom ? this.age - this.lit[0] : -1;
    if (handed >= 0 && handed < 0.35) {
      const k = ease(handed / 0.35);
      const fx = this.x + this.passFrom.x * (1 - k);
      const fy = this.y + this.passFrom.y * (1 - k) - Math.sin(k * Math.PI) * 7 - 4;
      ctx.drawImage(WICK.frames[0], Math.round(fx - 3), Math.round(fy - 4));
    }
    if (this.flame) {
      // The lantern held up beside it: an iron cage, the flame inside.
      const lx = Math.round(this.x + 4);
      const ly = Math.round(this.y - 6);
      ctx.fillStyle = '#120c1c';
      ctx.fillRect(lx, ly, 3, 1);
      ctx.fillRect(lx, ly + 4, 3, 1);
      ctx.fillStyle = Math.floor(this.age * 8) % 2 ? '#ffe07a' : '#fffbe8';
      ctx.fillRect(lx + 1, ly + 1, 1, 3);
      ctx.fillStyle = '#ffb02e';
      ctx.fillRect(lx, ly + 2, 1, 2);
      ctx.fillRect(lx + 2, ly + 2, 1, 2);
    } else if (this.age >= this.warn) {
      // The stolen blade, swung through its lane.
      const a = this.bladeAngle();
      const c = Math.cos(a);
      const s = Math.sin(a);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#efeaea';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.x + c * 1.5, this.y + s * 1.5);
      ctx.lineTo(this.x + c * BLADE, this.y + s * BLADE);
      ctx.stroke();
      ctx.fillStyle = '#fbc954';
      ctx.fillRect(Math.round(this.x + c * 2) - 1, Math.round(this.y + s * 2) - 1, 2, 2);
    }
    ctx.restore();
  }
}

const vertical = (from) => from === 'top' || from === 'bottom';
// How many lanes a rank from `from` has, and where the first one's middle is.
const laneCount = (box, from) => Math.floor((vertical(from) ? box.w : box.h) / LANE);
const laneStart = (box, from) => (vertical(from) ? box.x + (box.w - laneCount(box, from) * LANE) / 2 : box.y + (box.h - laneCount(box, from) * LANE) / 2) + LANE / 2;

// A rank, coming in from `from` ('top', 'bottom', 'left' or 'right'), the
// one in lane `flameLane` carrying the flame. `back` starts it that far
// further out (a second rank behind the first). With `pass`, a little way
// across, the flame is handed to a neighbour: the old bearer's blade comes
// back out half a second later.
function rank(push, box, { from, flameLane, warn, march, back = 0, pass = false }) {
  const count = laneCount(box, from);
  const start = laneStart(box, from);
  const to = !pass ? null : flameLane === 0 ? 1 : flameLane === count - 1 ? count - 2 : flameLane + (Math.random() < 0.5 ? -1 : 1);
  const passAt = warn + (back + 30) / march;
  for (let i = 0; i < count; i++) {
    const across = start + i * LANE;
    let hero;
    if (from === 'top') {
      const y = box.y + 4 - back;
      hero = { x: across, y, dx: 0, dy: 1, travel: box.y + box.h + 8 - y };
    } else if (from === 'bottom') {
      const y = box.y + box.h - 4 + back;
      hero = { x: across, y, dx: 0, dy: -1, travel: y - (box.y - 8) };
    } else if (from === 'left') {
      const x = box.x + 4 - back;
      hero = { x, y: across, dx: 1, dy: 0, travel: box.x + box.w + 8 - x };
    } else {
      const x = box.x + box.w - 4 + back;
      hero = { x, y: across, dx: -1, dy: 0, travel: x - (box.x - 8) };
    }
    let lit = [Infinity, Infinity];
    let passFrom = null;
    if (i === flameLane) lit = [0, pass ? passAt + 0.5 : Infinity];
    if (i === to) {
      lit = [passAt, Infinity];
      const along = (flameLane - i) * LANE;
      passFrom = vertical(from) ? { x: along, y: 0 } : { x: 0, y: along };
    }
    push(new ShadowHero({ ...hero, warn, march, lit, passFrom, phase: i * 0.9 + back * 0.05 }));
  }
}

// The lane the soul is in, across a rank coming from `from`.
const laneOf = (box, soul, from) => clamp(Math.round(((vertical(from) ? soul.x : soul.y) - laneStart(box, from)) / LANE), 0, laneCount(box, from) - 1);
const laneMiddle = (box, from, lane) => laneStart(box, from) + lane * LANE;

// A lane one to `far` away from `lane` (never the same: standing still won't do).
function laneNear(lane, count, far = 3) {
  const options = [];
  for (let l = 0; l < count; l++) if (l !== lane && Math.abs(l - lane) <= far) options.push(l);
  return options[Math.floor(Math.random() * options.length)];
}
const neighbour = (lane, count) => (lane === 0 ? 1 : lane === count - 1 ? count - 2 : lane + (Math.random() < 0.5 ? -1 : 1));

// --- His fingers (act 2) ---

// Where the chord through `s` with normal `n` (so running along (-n.y, n.x))
// meets the edges of the box, a little outside.
function chord(box, s, n) {
  const ux = -n.y;
  const uy = n.x;
  let lo = -Infinity;
  let hi = Infinity;
  const slab = (p, u, min, max) => {
    if (Math.abs(u) < 1e-6) return;
    const a = (min - p) / u;
    const b = (max - p) / u;
    lo = Math.max(lo, Math.min(a, b));
    hi = Math.min(hi, Math.max(a, b));
  };
  slab(s.x, ux, box.x - 2, box.x + box.w + 2);
  slab(s.y, uy, box.y - 2, box.y + box.h + 2);
  if (!(hi > lo)) return null;
  return { a: { x: s.x + ux * lo, y: s.y + uy * lo }, b: { x: s.x + ux * hi, y: s.y + uy * hi } };
}

// A PINCH: two black fingers, a thumb and a forefinger, closing in from both
// edges of the box along one line and snapping shut at `s`. The line shows
// dotted, and where they'll meet, for `warn`; then they close (everything
// they've slid over is under them), hold, and draw back (harmless). `thick`
// is how far either side of the line they reach (his whole hand's are huge).
class Pinch {
  constructor({ a, b, s, warn, wick = false, close = 0.3, hold = 0.16, back = 0.28, thick = 2.5 }) {
    Object.assign(this, { a, b, s, warn, wick, close, hold, back, thick });
    this.x = s.x;
    this.y = s.y;
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = false;
    this.drives = true;
  }

  get k() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < this.close) return ease(t / this.close);
    if (t < this.close + this.hold) return 1;
    return Math.max(0, 1 - (t - this.close - this.hold) / this.back);
  }

  get active() { const t = this.age - this.warn; return t >= 0 && t < this.close + this.hold; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.close + this.hold + this.back; }

  tips() {
    const k = this.k;
    return [
      { x: this.a.x + (this.s.x - this.a.x) * k, y: this.a.y + (this.s.y - this.a.y) * k },
      { x: this.b.x + (this.s.x - this.b.x) * k, y: this.b.y + (this.s.y - this.b.y) * k },
    ];
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [t1, t2] = this.tips();
    return Math.min(segDistance(px, py, this.a.x, this.a.y, t1.x, t1.y), segDistance(px, py, this.b.x, this.b.y, t2.x, t2.y)) - this.thick;
  }

  draw(ctx) {
    ctx.save();
    const big = this.thick > 3;
    if (this.age < this.warn) {
      ctx.globalAlpha = blink(this.age);
      ctx.strokeStyle = this.wick ? '#fbc954' : '#9b87e8';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      // (A huge one shows how wide it is: two dotted lines, its edges.)
      const nx = -(this.b.y - this.a.y);
      const ny = this.b.x - this.a.x;
      const nl = Math.hypot(nx, ny) || 1;
      for (const side of big ? [-1, 1] : [0]) {
        const ox = (nx / nl) * this.thick * side;
        const oy = (ny / nl) * this.thick * side;
        ctx.beginPath();
        ctx.moveTo(this.a.x + ox, this.a.y + oy);
        ctx.lineTo(this.b.x + ox, this.b.y + oy);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      // Where they'll meet: a ring (gold round the wick itself).
      ctx.strokeStyle = this.wick ? '#fbc954' : '#efeaea';
      ctx.beginPath();
      ctx.arc(this.s.x, this.s.y, this.wick ? 5 : 2.5, 0, TAU);
      ctx.stroke();
      ctx.restore();
      return;
    }
    const t = this.age - this.warn;
    if (t > this.close + this.hold) ctx.globalAlpha = Math.max(0, this.k);
    const [t1, t2] = this.tips();
    ctx.lineCap = 'round';
    const w = this.thick * 2;
    for (const [from, tip] of [[this.a, t1], [this.b, t2]]) {
      // A long black finger, its pale shadow edge, its knuckles and its nail.
      ctx.strokeStyle = '#9b87e8';
      ctx.lineWidth = w + 1;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();
      ctx.strokeStyle = '#120c1c';
      ctx.lineWidth = w - 1;
      ctx.stroke();
      const len = Math.hypot(tip.x - from.x, tip.y - from.y);
      if (len > 8) {
        const ux = (tip.x - from.x) / len;
        const uy = (tip.y - from.y) / len;
        ctx.fillStyle = '#4a3b84';
        for (const back of big ? [8, 18, 30] : [5, 11]) {
          if (back < len) {
            for (let k = -1; k <= 1; k += big ? 1 : 2) ctx.fillRect(Math.round(tip.x - ux * back - uy * k * (big ? 2 : 1)), Math.round(tip.y - uy * back + ux * k * (big ? 2 : 1)), 1, 1);
          }
        }
        ctx.fillStyle = '#b8b0c8';
        const n = big ? 4 : 2;
        ctx.fillRect(Math.round(tip.x - ux * (n - 0.5)) - n / 2, Math.round(tip.y - uy * (n - 0.5)) - n / 2, n, n);
      }
    }
    // Snapped shut: a puff of black smoke where they met.
    if (t >= this.close && t < this.close + this.hold + 0.1) {
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#2a1f43';
      ctx.beginPath();
      ctx.arc(this.s.x, this.s.y, (big ? 7 : 3) + (t - this.close) * 14, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

// --- Act 2: YOUR SOUL IS THE FLAME ---

// The four lanterns' flames go into your shadow: YOU are the last flame,
// her mother's, and everything else goes dark. Your light (`light.r`, the
// radius of what you can see by) burns down all the while; touch a candle
// and it blazes back up. Let it gutter right down and the dark takes a bite
// (a hit), and you sputter back, small. His fingers pinch at you; his
// breath gusts across in bands, pushing you and burning you down quicker.
const LIGHT = { max: 48, start: 44, min: 9, burn: 4.2, gust: 6, after: 24 };

// Your light: the whole stage dark but for a ring round you. Drawn under
// everything else of this act (the candles, his fingers, his breath all
// glow on their own). Harmless, until it's guttered right down: then the
// dark bites (and the act puts you back at `after`).
class TheDark {
  constructor({ light, box }) {
    Object.assign(this, { light, box });
    this.x = box.x;
    this.y = box.y;
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = true;
    this.drives = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.light.done; }

  edgeDistance() { return this.light.r <= LIGHT.min && !this.light.done ? 0 : Infinity; }

  draw(ctx) {
    const { x, y, r, fade } = this.light;
    const b = this.box;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.age / 0.6) * fade;
    const g = ctx.createRadialGradient(x, y, r * 0.45, x, y, r);
    g.addColorStop(0, 'rgba(4, 2, 8, 0)');
    g.addColorStop(0.7, 'rgba(4, 2, 8, 0.7)');
    g.addColorStop(1, 'rgba(4, 2, 8, 0.97)');
    ctx.fillStyle = g;
    ctx.fillRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
    // A warm rim to it, flickering.
    ctx.globalAlpha *= 0.35 + 0.1 * Math.sin(this.age * 13);
    ctx.strokeStyle = '#ffb02e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.82, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

// A CANDLE, stuck in the snow with a ring of her light round it: touch it
// and your flame blazes back up, and it gutters out. It glows from the
// first, so you can find it in the dark.
defineBulletArt('usCandle', {
  frames: [
    ['..y..', '.yYy.', '.YWY.', '..o..', '.www.', '.wIw.', '.wIw.', '.www.', 'mwwwm'],
    ['...y.', '.yYy.', '.YWY.', '..o..', '.www.', '.wIw.', '.wIw.', '.www.', 'mwwwm'],
  ],
  palette: P,
  radius: 3,
  frameSeconds: 0.12,
});
const CANDLE = look('usCandle');

class Candle {
  constructor({ x, y }) {
    Object.assign(this, { x, y });
    this.age = 0;
    this.used = -1;
    this.harmless = true;
    this.grazed = true;
    this.dmg = 0;
    this.drives = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.used >= 0 && this.age > this.used + 0.6; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    ctx.save();
    const out = this.used >= 0 ? Math.max(0, 1 - (this.age - this.used) / 0.6) : 1;
    // Her light round it.
    ctx.globalAlpha = (0.28 + 0.06 * Math.sin(this.age * 5)) * out;
    ctx.fillStyle = '#ffb02e';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 11, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.6 * out;
    ctx.strokeStyle = '#ffe07a';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.arc(this.x, this.y, 13 + Math.sin(this.age * 3), 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = out;
    const f = CANDLE.frames[Math.floor(this.age / 0.12) % 2];
    ctx.drawImage(f, Math.round(this.x - f.width / 2), Math.round(this.y - f.height / 2));
    ctx.restore();
  }
}

// HIS BREATH, gusting across a band of the stage (`axis` 'x': a band of rows
// blowing left or right; 'y': a band of columns blowing up or down). Pale
// streaks show the band for `warn`, then it blows for `blow`, pushing you
// along at `push` and burning your light down quicker. Harmless itself.
class Gust {
  constructor({ box, axis, at, half, way, warn, blow, push }) {
    Object.assign(this, { box, axis, at, half, way, warn, blow, push });
    this.x = axis === 'x' ? box.x + box.w / 2 : at;
    this.y = axis === 'x' ? at : box.y + box.h / 2;
    this.age = 0;
    this.harmless = true;
    this.grazed = true;
    this.dmg = 0;
    this.drives = true;
  }

  get blowing() { return this.age >= this.warn && this.age < this.warn + this.blow; }

  inside(p) { return Math.abs((this.axis === 'x' ? p.y : p.x) - this.at) < this.half; }

  update(dt) { this.age += dt; }

  isGone() { return this.age > this.warn + this.blow + 0.3; }

  edgeDistance() { return Infinity; }

  // How it moves a step of yours ending at `p` (the bot reads ahead with it).
  carry(p, dx, dy, dt) {
    if (!this.blowing || !this.inside(p)) return;
    if (this.axis === 'x') p.x += this.way * this.push * dt;
    else p.y += this.way * this.push * dt;
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    const on = this.blowing;
    const fade = this.age > this.warn + this.blow ? Math.max(0, 1 - (this.age - this.warn - this.blow) / 0.3) : 1;
    ctx.globalAlpha = (on ? 0.55 : blink(this.age) * 0.45) * fade;
    ctx.strokeStyle = on ? '#d8ccff' : '#9b87e8';
    ctx.lineWidth = 1;
    // Its edges, dotted.
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    for (const side of [-1, 1]) {
      const e = this.at + side * this.half;
      if (this.axis === 'x') { ctx.moveTo(b.x, e); ctx.lineTo(b.x + b.w, e); } else { ctx.moveTo(e, b.y); ctx.lineTo(e, b.y + b.h); }
    }
    ctx.stroke();
    ctx.setLineDash([]);
    // Streaks of cold breath, racing along it.
    const len = this.axis === 'x' ? b.w : b.h;
    const speed = on ? 240 : 60;
    for (let i = 0; i < 16; i++) {
      const along = (((i * 53.7 + this.age * speed) % len) + len) % len;
      const across = this.at + (((i * 37) % 100) / 100 - 0.5) * this.half * 1.8;
      const s = this.way > 0 ? along : len - along;
      const tail = on ? 14 : 6;
      ctx.beginPath();
      if (this.axis === 'x') { ctx.moveTo(b.x + s, across); ctx.lineTo(b.x + s - this.way * tail, across); } else { ctx.moveTo(across, b.y + s); ctx.lineTo(across, b.y + s - this.way * tail); }
      ctx.stroke();
    }
    ctx.restore();
  }
}

// His fingers, pinching at YOU: a thumb and a forefinger either side of
// where you are, `reach` out along `angle`, that close on the spot (a
// Pinch with a short reach; its ring shows where they'll meet).
function pinchAt(s, angle, { warn, reach = 34, thick = 3, close = 0.2, wick = false }) {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  return new Pinch({
    a: { x: s.x - ux * reach, y: s.y - uy * reach }, b: { x: s.x + ux * reach, y: s.y + uy * reach },
    s: { x: s.x, y: s.y }, warn, close, hold: 0.16, thick, wick,
  });
}

// --- Act 3: THE CROWN IS TOO BIG ---

// (draft, 23 Nov 2026: warn 0.9 and crack 0.6 before, so the crown now closes on the first beat
// of 'turn', his motif crawling back, and the last volley shatters on that section's bar 2.)
const CROWN = { from: 178, to: 4, shrink: 16, warn: 1.15, crack: 0.57, spin: 1.7 };
const GAPS = 3;
// Each gap is about a blade long (GAP_WIDTH pixels across) whatever the
// crown's size, so it stays one to slip through as it shrinks (but never
// more than GAP_MOST radians either side, so the middle still closes).
const GAP_WIDTH = 13;
const GAP_MOST = 0.75;
const ICE_IN = 5; // its icicles hang this far in from the band
const ICE_OUT = 1.5;

// THE CROWN: a ring of icicles round the middle of the box, shrinking from
// CROWN.from to CROWN.to, with GAPS blade-shaped gaps turning round it.
// Blinks where it lands for `warn`; holds closed for `crack` (cracking, the
// shards' rays showing), then it shatters (the pattern throws the shards)
// and only its last rays are left.
class Crown {
  constructor({ x, y, spin, turn, rays }) {
    Object.assign(this, { x, y, spin, turn, rays });
    this.warn = CROWN.warn;
    this.crack = CROWN.crack;
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = false;
    this.drives = true;
  }

  get shrinkTime() { return (CROWN.from - CROWN.to) / CROWN.shrink; }

  get r() { return Math.max(CROWN.to, CROWN.from - Math.max(0, this.age - this.warn) * CROWN.shrink); }

  get gapHalf() { return Math.min(GAP_MOST, Math.asin(Math.min(1, GAP_WIDTH / 2 / Math.max(1, this.r)))); }

  gapAt(j) { return this.turn + (j * TAU) / GAPS + this.spin * this.age; }

  // How far angle `a` is from the middle of the nearest gap (and which).
  nearestGap(a) {
    let best = Infinity;
    let at = 0;
    for (let j = 0; j < GAPS; j++) {
      const g = this.gapAt(j);
      const d = Math.abs(((((a - g + Math.PI) % TAU) + TAU) % TAU) - Math.PI);
      if (d < best) { best = d; at = g; }
    }
    return { d: best, at };
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.shrinkTime + this.crack; }

  update(dt) { this.age += dt; }

  // (Gone once its last rays have shown; it stops hurting when it shatters.)
  isGone() { return this.age > Math.max(this.warn + this.shrinkTime + this.crack, ...this.rays.map((r) => r.until)); }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const r = this.r;
    const dx = px - this.x;
    const dy = py - this.y;
    const rho = Math.hypot(dx, dy);
    const inner = Math.max(0, r - ICE_IN);
    const outer = r + ICE_OUT;
    const half = this.gapHalf;
    const gap = this.nearestGap(Math.atan2(dy, dx));
    if (gap.d < half && rho > 0.5) {
      // In a gap: only its two edges, the last icicles either side, are there.
      let best = Infinity;
      for (const e of [gap.at - half, gap.at + half]) {
        const c = Math.cos(e);
        const s = Math.sin(e);
        best = Math.min(best, segDistance(px, py, this.x + c * inner, this.y + s * inner, this.x + c * outer, this.y + s * outer) - 1);
      }
      return best;
    }
    if (rho < inner) return inner - rho;
    if (rho > outer) return rho - outer;
    return 0;
  }

  draw(ctx) {
    const r = this.r;
    const cracking = this.age >= this.warn + this.shrinkTime;
    const shattered = this.age >= this.warn + this.shrinkTime + this.crack;
    ctx.save();
    if (shattered) {
      this.drawRays(ctx);
      ctx.restore();
      return;
    }
    ctx.globalAlpha = this.age < this.warn ? blink(this.age) : 1;
    const flash = cracking && Math.floor(this.age * 16) % 2;
    const half = this.gapHalf;
    // The icicles, hanging in from the band.
    const count = Math.max(10, Math.floor((TAU * r) / 5));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU;
      if (this.nearestGap(a).d < half) continue;
      const w = Math.PI / count;
      const tip = Math.max(0, r - ICE_IN - (i % 3 === 0 ? 1 : 0));
      ctx.fillStyle = flash ? '#f2fbff' : i % 2 ? '#aae0ff' : '#f2fbff';
      ctx.beginPath();
      ctx.moveTo(this.x + Math.cos(a - w) * r, this.y + Math.sin(a - w) * r);
      ctx.lineTo(this.x + Math.cos(a) * tip, this.y + Math.sin(a) * tip);
      ctx.lineTo(this.x + Math.cos(a + w) * r, this.y + Math.sin(a + w) * r);
      ctx.closePath();
      ctx.fill();
    }
    // The band of the crown, iron, broken at each gap, with a spike of his
    // crown standing up off it every so often.
    for (let j = 0; j < GAPS; j++) {
      const from = this.gapAt(j) + half;
      const to = this.gapAt(j + 1) - half;
      ctx.strokeStyle = '#2a1f43';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, r + 0.5, from, to);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#ffffff' : '#9b87e8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(this.x, this.y, r + 1.5, from, to);
      ctx.stroke();
      if (r > 20) {
        ctx.fillStyle = '#4a3b84';
        for (let a = from + 0.2; a < to - 0.1; a += 0.5) {
          ctx.beginPath();
          ctx.moveTo(this.x + Math.cos(a - 0.04) * (r + 1), this.y + Math.sin(a - 0.04) * (r + 1));
          ctx.lineTo(this.x + Math.cos(a) * (r + 5), this.y + Math.sin(a) * (r + 5));
          ctx.lineTo(this.x + Math.cos(a + 0.04) * (r + 1), this.y + Math.sin(a + 0.04) * (r + 1));
          ctx.fill();
        }
      }
    }
    // Each gap is the shape of the stolen blade: its ghost lies across it.
    if (!cracking) {
      for (let j = 0; j < GAPS; j++) {
        const g = this.gapAt(j);
        const rr = r - 1.5;
        const p1 = { x: this.x + Math.cos(g - half * 0.8) * rr, y: this.y + Math.sin(g - half * 0.8) * rr };
        const p2 = { x: this.x + Math.cos(g + half * 0.8) * rr, y: this.y + Math.sin(g + half * 0.8) * rr };
        ctx.globalAlpha = (this.age < this.warn ? blink(this.age) : 1) * 0.55;
        ctx.strokeStyle = '#efeaea';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        const len = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
        const ux = (p2.x - p1.x) / len;
        const uy = (p2.y - p1.y) / len;
        ctx.strokeStyle = '#fbc954';
        ctx.beginPath();
        ctx.moveTo(p1.x + ux * 2 - uy * 2, p1.y + uy * 2 + ux * 2);
        ctx.lineTo(p1.x + ux * 2 + uy * 2, p1.y + uy * 2 - ux * 2);
        ctx.stroke();
      }
    }
    if (cracking) this.drawRays(ctx);
    ctx.restore();
  }

  // The lines its shards will fly along, dotted, until each volley goes.
  drawRays(ctx) {
    ctx.save();
    ctx.globalAlpha = blink(this.age, 12) * 0.8;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    for (const { angles, from, until, color } of this.rays) {
      if (this.age > until || this.age < from) continue;
      ctx.strokeStyle = color;
      for (const a of angles) {
        ctx.beginPath();
        ctx.moveTo(this.x + Math.cos(a) * 6, this.y + Math.sin(a) * 6);
        ctx.lineTo(this.x + Math.cos(a) * 110, this.y + Math.sin(a) * 110);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }
}

// --- The finale ---

// When each part starts, in seconds.
const SLAM = 0.45; // the song slams in, the flash, the box tears open
const A1 = 1.0;
const SAY = [0.6, 2.8];
// Act 1's ranks (`at` from A1): from where, how long they blink first, how
// quick they march; `deep`, a second rank behind; `pass`, the flame handed
// along; `with`, more ranks at once from other sides (sharing the first's
// flame lane where they come from opposite sides; `meet`: all four
// lanterns meeting on one spot, where you are).
const RANKS = [
  { at: 0, from: 'top', warn: 1.1, march: 72 },
  { at: 1.3, from: 'left', warn: 0.8, march: 76, pass: true },
  { at: 2.6, from: 'bottom', warn: 0.8, march: 78, deep: true },
  { at: 3.9, from: 'right', warn: 0.75, march: 80, pass: true },
  { at: 5.1, from: 'top', warn: 0.9, march: 80, with: ['bottom'] },
  { at: 6.5, from: 'left', warn: 0.75, march: 84, deep: true, pass: true },
  { at: 7.8, from: 'top', warn: 0.9, march: 82, with: ['left'] },
  { at: 9.4, from: 'top', warn: 1.1, march: 80, meet: true },
];
// Act 2: the flame comes together where the four lanterns met.
const A2 = A1 + 11.6;
// Act 2, YOUR SOUL IS THE FLAME: how long; when his whole hand comes.
const FLAME = { length: 14.2, hand: 12.2 };
const HAND = { warn: 1.0, close: 0.3, hold: 0.2, thick: 6 }; // his whole hand, last
const A3 = A2 + FLAME.length;
const SHARDS = 20;
const VOLLEYS = [0, 0.36, 0.72, 1.08]; // after the crown's crack
const SPENT = 2.6; // after the last volley's gone

export function usurperFinale(box) {
  let real = 0;
  let live = null;
  const push = (bullet) => live.push(bullet);
  const events = [];
  const at = (t, fn) => events.push({ t, fn });
  const words = (key) => textFile('enemies/usurper.txt')[key]?.[0] ?? null;

  // What the stage reads (usurperStage.js, `box.tear.usurper`).
  const fin = {
    t: 0, dark: 0, loom: 1, crack: 0, shake: 0, spent: 0, flash: null, say: null, sayAt: 0, act: 0,
  };
  const flash = (rgb, alpha, fade) => { fin.flash = { at: real, rgb, alpha, fade }; };

  // --- THE OPENING ---
  at(0, () => {
    music.play(null);
    // (draft) His stinger in the silence: the stolen blade drawn (finaleSounds.js).
    sfx('stingUsurper');
  });
  at(SLAM, () => {
    music.play('usurperHero', null, 'climax');
    sfx('boom');
    flash('255, 236, 170', 0.85, 0.7);
  });

  // --- ACT 1: THE ONLY HERO ---
  for (const r of RANKS) {
    at(A1 + r.at, (soul) => {
      sfx('thud');
      const W = { ...WIDE };
      const count = laneCount(W, r.from);
      if (r.meet) {
        // All four sides at once, the four lanterns meeting near you.
        const col = laneNear(laneOf(W, soul, 'top'), laneCount(W, 'top'), 2);
        const row = laneNear(laneOf(W, soul, 'left'), laneCount(W, 'left'), 2);
        for (const from of ['top', 'bottom']) rank(push, W, { from, flameLane: col, warn: r.warn, march: r.march });
        for (const from of ['left', 'right']) rank(push, W, { from, flameLane: row, warn: r.warn, march: r.march * (W.w / W.h) });
        return;
      }
      // (Ranks across the long way march quicker, so each crosses in about
      // the same time.)
      const march = vertical(r.from) ? r.march : r.march * 1.6;
      const first = laneNear(laneOf(W, soul, r.from), count);
      rank(push, W, { from: r.from, flameLane: first, warn: r.warn, march, pass: r.pass && !r.deep });
      // (The rank behind's flame is one lane over: a quarter second's step.)
      if (r.deep) rank(push, W, { from: r.from, flameLane: neighbour(first, count), warn: r.warn, march, back: 26, pass: r.pass });
      for (const other of r.with ?? []) {
        // Opposite: meet one in its lane, then cross to the other's.
        // Across: the spot where both their flame lanes cross.
        const n = laneCount(W, other);
        const lane = vertical(other) === vertical(r.from) ? laneNear(first, n, 2) : laneNear(laneOf(W, soul, other), n, 2);
        rank(push, W, { from: other, flameLane: lane, warn: r.warn, march: vertical(other) ? r.march : r.march * 1.6 });
      }
    });
  }

  // --- ACT 2: YOUR SOUL IS THE FLAME ---
  // The four lanterns' flames come into your shadow, and the stage goes
  // dark. First only a candle near you (the gentle first beat: learn to
  // relight); then his fingers, one at a time and quicker; his breath; two
  // fingers at once; last his whole hand. It ends as your flame flares up
  // and lights the stage again.
  const light = { x: 0, y: 0, r: LIGHT.start, fade: 1, done: false, on: false, flare: false, at: A2 };
  const candles = [];
  const gusts = [];
  let lastCandle = -10;
  const handAt = A2 + FLAME.hand;
  const candleNear = (soul, near, far) => {
    for (let tries = 0; tries < 40; tries++) {
      const a = rand(0, TAU);
      const d = rand(near, far);
      const p = { x: soul.x + Math.cos(a) * d, y: soul.y + Math.sin(a) * d };
      if (p.x > WIDE.x + 16 && p.x < WIDE.x + WIDE.w - 16 && p.y > WIDE.y + 16 && p.y < WIDE.y + WIDE.h - 16) return p;
    }
    return { x: WIDE.x + WIDE.w / 2, y: WIDE.y + WIDE.h / 2 };
  };
  const newCandle = (soul, near, far) => {
    const c = new Candle(candleNear(soul, near, far));
    candles.push(c);
    push(c);
  };
  at(A2, (soul) => {
    light.on = true;
    light.x = soul.x;
    light.y = soul.y;
    sfx('flare');
    flash('255, 200, 90', 0.55, 0.6);
    push(new TheDark({ light, box: WIDE }));
    newCandle(soul, 48, 70);
  });
  // His fingers: [when, how many at once, warning].
  const PINCHES = [
    [3.0, 1, 0.8], [4.1, 1, 0.75], [5.0, 1, 0.72], [5.8, 1, 0.7], [6.6, 2, 0.75], [7.4, 1, 0.65],
    [8.1, 2, 0.7], [8.8, 1, 0.6], [9.4, 2, 0.65], [10.0, 1, 0.58], [10.6, 2, 0.62], [11.2, 2, 0.6],
  ];
  for (const [t, count, warn] of PINCHES) {
    at(A2 + t, (soul) => {
      const tilt = rand(0, Math.PI);
      push(pinchAt({ x: soul.x, y: soul.y }, tilt, { warn }));
      // (A second, crossways, a step off to one side: don't dodge into it.)
      if (count > 1) {
        const side = rand(0, TAU);
        const s = { x: clamp(soul.x + Math.cos(side) * 20, WIDE.x + 8, WIDE.x + WIDE.w - 8), y: clamp(soul.y + Math.sin(side) * 20, WIDE.y + 8, WIDE.y + WIDE.h - 8) };
        push(pinchAt(s, tilt + Math.PI / 2, { warn: warn + 0.1 }));
      }
    });
    at(A2 + t + warn + 0.2, () => sfx('clack'));
  }
  // His breath: [when, how hard it pushes].
  const BREATHS = [[4.4, 48], [6.9, 54], [9.0, 58], [11.0, 62]];
  BREATHS.forEach(([t, pushing], i) => {
    at(A2 + t, (soul) => {
      const axis = i % 2 ? 'y' : 'x';
      const g = new Gust({
        box: WIDE, axis, at: axis === 'x' ? soul.y + rand(-8, 8) : soul.x + rand(-8, 8), half: 22,
        way: Math.random() < 0.5 ? -1 : 1, warn: 0.75, blow: 1.6, push: pushing,
      });
      gusts.push(g);
      push(g);
    });
    at(A2 + t + 0.75, () => sfx('whoosh'));
  });
  // His whole hand: two huge pinches crossing on you, right across the stage.
  at(handAt, (soul) => {
    const tilt = rand(0, Math.PI / 2);
    for (const a of [tilt, tilt + Math.PI / 2]) {
      push(pinchAt({ x: soul.x, y: soul.y }, a, { warn: HAND.warn, reach: 340, thick: HAND.thick, close: HAND.close, wick: true }));
    }
  });
  at(handAt + HAND.warn + HAND.close, () => {
    sfx('crumble');
    flash('40, 20, 60', 0.5, 0.5);
  });
  // Your flame flares, and lights the stage again.
  at(A3 - 0.5, () => {
    light.flare = true;
    sfx('flare');
    flash('255, 236, 170', 0.75, 0.9);
  });
  at(A3 + 0.15, () => { light.done = true; });
  // What the panel says while you learn it.
  const HINTS = [
    [A2 + 0.3, A2 + 3.6, 'You ARE the flame now! Your light burns down: touch a CANDLE to blaze back up.'],
    [A2 + 4.4, A2 + 6.2, 'His breath! It pushes you along, and burns your light down faster.'],
  ];
  // Every frame of it: your light follows you and burns down; candles
  // relight it; his breath pushes you; guttered out, the dark bites.
  const flameFrame = (dt, soul) => {
    if (!light.on || light.done) return;
    light.x = soul.x;
    light.y = soul.y;
    const hint = HINTS.find(([from, to]) => real >= from && real < to);
    if (hint) box.hint = hint[2];
    else if (HINTS.some(([, to]) => Math.abs(real - to) < 0.1)) delete box.hint;
    if (light.flare) {
      light.r += 260 * dt;
      light.fade = Math.max(0, light.fade - dt * 1.6);
      return;
    }
    let burn = real > A2 + 0.8 ? LIGHT.burn : 0;
    for (const g of gusts) {
      if (!g.blowing || !g.inside(soul)) continue;
      burn += LIGHT.gust;
      if (g.axis === 'x') soul.x += g.way * g.push * dt;
      else soul.y += g.way * g.push * dt;
    }
    light.r = Math.max(LIGHT.min, light.r - burn * dt);
    for (const c of candles) {
      if (c.used >= 0 || Math.hypot(soul.x - c.x, soul.y - c.y) > 9) continue;
      c.used = c.age;
      light.r = LIGHT.max;
      lastCandle = real;
      sfx('flare');
    }
    // A new candle once the last is used: further off as it goes on.
    if (!candles.some((c) => c.used < 0) && real - lastCandle > 0.7) {
      const k = clamp((real - A2) / FLAME.length, 0, 1);
      newCandle(soul, 60 + 40 * k, 90 + 50 * k);
    }
    // Guttered right out: the dark bites (TheDark), then you sputter back.
    if (light.r <= LIGHT.min && soul.iframes > 0) {
      light.r = LIGHT.after;
      sfx('crumble');
    }
  };

  // --- ACT 3: THE CROWN IS TOO BIG ---
  const turn = rand(0, TAU);
  const volley = (offset) => [...Array(SHARDS).keys()].map((i) => turn + offset + (i * TAU) / SHARDS);
  const volleys = VOLLEYS.map((_, i) => volley((i % 2) * (Math.PI / SHARDS) + (i >= 2 ? Math.PI / SHARDS / 2 : 0)));
  const closedAt = A3 + CROWN.warn + (CROWN.from - CROWN.to) / CROWN.shrink;
  const shatterAt = closedAt + CROWN.crack;
  const centre = { x: WIDE.x + WIDE.w / 2, y: WIDE.y + WIDE.h / 2 };
  let crown = null;
  at(A3, () => {
    sfx('boom');
    push(crown = new Crown({
      ...centre, spin: (Math.random() < 0.5 ? -1 : 1) * CROWN.spin, turn,
      rays: volleys.map((angles, i) => ({ angles, from: closedAt - A3 + (i ? VOLLEYS[i - 1] + CROWN.crack : 0), until: shatterAt - A3 + VOLLEYS[i], color: ['#f2fbff', '#9b87e8', '#aae0ff', '#ffe07a'][i] })),
    }));
  });
  // While it shrinks, icicles snap off it and fall in at you (only inside
  // it: they melt away before they'd reach past the middle), each blinking
  // on the band first. Get out early.
  for (let t = A3 + CROWN.warn + 0.5; t < closedAt - 1.0; t += 0.19) {
    at(t, (soul) => {
      const r = crown.r;
      const rho = Math.hypot(soul.x - centre.x, soul.y - centre.y);
      if (rho > r - 6) return;
      let a = Math.atan2(soul.y - centre.y, soul.x - centre.x) + rand(0.5, 1.4) * (Math.random() < 0.5 ? -1 : 1);
      if (crown.nearestGap(a).d < crown.gapHalf + 0.1) a += crown.gapHalf * 2 + 0.2;
      const from = { x: centre.x + Math.cos(a) * (r - 4), y: centre.y + Math.sin(a) * (r - 4) };
      const aim = Math.atan2(soul.y - from.y, soul.x - from.x);
      push(new Shot({
        x: from.x, y: from.y, vx: Math.cos(aim) * 72, vy: Math.sin(aim) * 72, warn: 0.42, life: (r + 4) / 72,
        art: 'usIcicle', dmg: FINALE_DAMAGE,
      }));
    });
  }
  // And outside it, it flings icicles off its rim at you, three at a time,
  // quicker as it closes.
  for (let t = A3 + CROWN.warn + 0.7; t < closedAt - 0.3; t += t < closedAt - 3 ? 0.3 : 0.22) {
    at(t, (soul) => {
      const r = crown.r;
      const rho = Math.hypot(soul.x - centre.x, soul.y - centre.y);
      if (rho < r + 6) return;
      let a = Math.atan2(soul.y - centre.y, soul.x - centre.x) + rand(-0.6, 0.6);
      if (crown.nearestGap(a).d < crown.gapHalf + 0.1) a += crown.gapHalf * 2 + 0.2;
      const from = { x: centre.x + Math.cos(a) * (r + 1), y: centre.y + Math.sin(a) * (r + 1) };
      // (Three at a time, fanned: one at you, one either side.)
      const aim = Math.atan2(soul.y - from.y, soul.x - from.x);
      for (const fan of [-0.2, 0, 0.2]) {
        push(new Shot({
          x: from.x, y: from.y, vx: Math.cos(aim + fan) * 76, vy: Math.sin(aim + fan) * 76, warn: 0.42,
          art: 'usIcicle', dmg: FINALE_DAMAGE,
        }));
      }
    });
  }
  // THE LAST OF HIM: it shatters outward, four volleys along its rays.
  at(closedAt, () => {
    sfx('crumble');
    volleys.forEach((angles, i) => {
      for (const a of angles) {
        push(new Shot({
          x: centre.x + Math.cos(a) * 4, y: centre.y + Math.sin(a) * 4, vx: Math.cos(a) * 42, vy: Math.sin(a) * 42,
          accel: 130, warn: CROWN.crack + VOLLEYS[i], art: 'usIcicle', dmg: FINALE_DAMAGE,
        }));
      }
    });
  });
  VOLLEYS.forEach((v, i) => at(shatterAt + v, () => {
    sfx(i === VOLLEYS.length - 1 ? 'shatter' : 'clack');
    if (i === VOLLEYS.length - 1) sfx('lastUsurper'); // (draft)
    if (i === VOLLEYS.length - 1) flash('255, 255, 255', 1, 1.4);
    else flash('200, 230, 255', 0.3, 0.3);
  }));
  const lastVolley = shatterAt + VOLLEYS[VOLLEYS.length - 1];
  const spentAt = lastVolley + 0.15;
  const end = lastVolley + 1.0 + SPENT;

  events.sort((a, b) => a.t - b.t);
  let next = 0;
  let home = null;
  const stage = () => {
    fin.t = real;
    // The dark: down over the first moment, off as he's spent.
    fin.dark = real < spentAt ? ease(real / 0.5) : 1 - ease((real - spentAt) / 1.2);
    // Him: rearing up over the box at the slam, bigger for the crown; then,
    // spent, smaller than he was, and slowly back.
    if (real < spentAt) {
      fin.loom = 1 + 0.32 * ease((real - SLAM) / 0.6) + 0.12 * ease((real - A3) / 4) + 0.012 * Math.sin(real * 2.6);
      fin.spent = 0;
    } else {
      const k = real - spentAt;
      fin.loom = 1.44 + (0.86 - 1.44) * ease(k / 0.5) + 0.14 * ease((k - 1.2) / 1.4);
      fin.spent = 1 - ease((k - 1.6) / 1.4);
    }
    // The light cracking through him, more with every act.
    fin.crack = real < spentAt ? clamp(0.25 * ease((real - SLAM) / 0.5) + 0.25 * ease((real - A2) / 2) + 0.5 * ease((real - A3) / (closedAt - A3)), 0, 1) : 1;
    fin.act = real < A2 ? 1 : real < A3 ? 2 : real < spentAt ? 3 : 4;
    // You, the flame, in the second act (the stage draws you as one).
    fin.flame = light.on && !light.done ? light : null;
    // The box shakes as the rank of four meets, under his whole hand, and
    // from the crown's crack to the last volley.
    const meetT = A1 + RANKS[RANKS.length - 1].at + RANKS[RANKS.length - 1].warn;
    fin.shake = (real > meetT && real < meetT + 1.4) || (real > handAt + HAND.warn && real < handAt + HAND.warn + 0.6) ? 0.6
      : real > closedAt && real < lastVolley + 0.3 ? 1 : real > SLAM && real < SLAM + 0.5 ? 1.2 : 0;
    // His words: as it starts, and once he's spent.
    const said = real >= SAY[0] && real < SAY[1] ? 'finale foe' : real >= spentAt + 0.6 && real < end - 0.1 ? 'finale_spent foe' : null;
    if (said && fin.sayKey !== said) { fin.sayKey = said; fin.say = words(said); fin.sayAt = real; }
    if (!said) { fin.sayKey = null; fin.say = null; }
    box.tear = { usurper: fin };
  };
  return {
    duration: end,
    // (Grazing doesn't cut this turn short: it always plays in full.)
    keepsTime: true,
    update: (dt, bullets, soul) => {
      live = bullets;
      real += dt;
      stage();
      // The box tears open wide at the slam, and closes back once he's spent.
      if (!home) home = { x: box.x, y: box.y, w: box.w, h: box.h };
      const open = real < SLAM ? 0 : real < SLAM + OPEN ? ease((real - SLAM) / OPEN) : real > end - 1.2 ? 1 - ease((real - end + 1.2) / 0.8) : 1;
      for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (WIDE[key] - home[key]) * open;
      while (next < events.length && events[next].t <= real) events[next++].fn(soul);
      flameFrame(dt, soul);
    },
  };
}
