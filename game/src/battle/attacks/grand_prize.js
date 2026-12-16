import { defineBulletArt } from '../projectiles.js';
import { sfx } from '../../audio/music.js';
import { realDt } from './valleyKit.js';
import { makeSprite } from '../../engine/sprite.js';

// (draft, 14 Dec 2026) THE GRAND PRIZE's attacks (src/data/enemies/grand_prize.js; the plan is
// notes/docs/chapter-7-area12-festival.md, "The Grand Prize"). The blossom contest's gold cup, a ham. Everything
// it throws is off the cup or its stage: paper confetti from the wing cannons, the rosettes off its own chest
// with their ribbon tails, white-gloved clapping hands, its lid, bouquets from the crowd, the stage spotlights,
// the podium's three blocks and the medals, the judges' score cards, the brass name plates off its plinth, and
// the gold letters of its speech. Gold, ribbon red and blue, white, and pastel paper.
//
// One name can play differently in each bar (PRIZE.bar, set by src/battle/grandPrize.js from its phase):
//   prizeConfetti   CONFETTI CANNONS. A fuse spark, then a fan of strips drifting down in swaying lanes: left,
//                   right, left. Twist: the fourth is both at once, the two sets swaying against each other, so
//                   the gap you're in shuts and the next one opens beside it.
//                   Bar three, THE FINALE: the streamers come down off the poles as slow curtains with one gap
//                   each, the cannons firing between them.
//   prizeRosettes   ROSETTES. Plucked off its chest and thrown spinning; each trails two ribbon tails that hang
//                   in the air, and each curves back to it, so it crosses twice. Twist: the last three go
//                   together and come home one after another.
//                   Bar two, PINNED: they stick in the walls and their tails stay strung across for two seconds:
//                   lanes that come and go.
//   prizeApplause   APPLAUSE. White-gloved hands reach in from both sides at one height and clap shut on the
//                   beat; a ring flies off the clap. A slow clap at three heights. Twist: an ovation, row
//                   after row, each one step along from the last, there and back.
//   prizeBow        A BOW. It doffs its lid, which skims along your row and back like a thrown plate, and a
//                   bouquet arcs in from the crowd to where you stood. Twist: the fourth is the deep one: out
//                   along one row and home along another.
//   prizeSpotlight  SPOTLIGHTS (bar two; leads). Lights sweep the box and one follows you. They don't hurt, but
//                   stand in one and you're UPSTAGED: the crowd pelts whoever is in the light. Twist: at the end
//                   they close together over one half of the stage and everything is thrown at once.
//   prizePodium     THE PODIUM (bar two; leads). Three blocks, 1, 2 and 3, push up out of the floor to three
//                   heights. The numbers flip a beat ahead (and the new height is sketched), then the blocks
//                   swap. A medal swings across on its ribbon over the top of the tallest: get low. Twist: the
//                   last swap is a cheat: number 1 goes up twice.
//                   Bar three, WITH THE SPEECH: gold letters march across at the height of the top block.
//   prizeCards      THE JUDGES' CARDS (bar two; leads). Three score cards hang over the three thirds of the box
//                   and stamp down, lowest first. The highest never falls. Twist: it reaches over and flips one
//                   at the last moment; the card it's going to flip is the one that wiggles.
//   prizeLap        LAP OF HONOUR (bar three; leads). It rolls right round the edge of the box on its plinth,
//                   waving: its body is the hazard. It flicks name plates inward and doffs its lid across the
//                   box at every corner. Twist: on the second lap it stops dead, remembers someone to thank,
//                   and goes back the other way.
//   prizeSuddenDeath  the ultimate (grandPrizeFinale.js).
//
// OWN TIME (as valleyKit.js): each runs its own length whatever its density. Layered as the lighter second
// attack (density under 2) it comes in thinned (`lite`). The song is "I'd Like to Thank Myself" at 160.

export const BEAT = 60 / 160;
export const BAR = BEAT * 4;
export const HOME = { x: 120, y: 44, w: 80, h: 80 };
export const WIDE = { x: 100, y: 44, w: 120, h: 80 };
// What the fight tells the attacks (bar) and the attacks tell the stage (cues; lap: the cup is in the box).
export const PRIZE = { bar: 0, cues: [], lap: false };
export function cue(clip, seconds = 0.9, shake = 0) {
  if (PRIZE.cues.length < 8) PRIZE.cues.push({ clip, seconds, shake });
}

export const PZ = {
  k: '#1c1208', g: '#b8862a', G: '#e2b444', Y: '#f8de86', L: '#fffbe2',
  w: '#ffffff', W: '#d6d6e6', s: '#8a8aa8',
  r: '#d03a3a', R: '#f08a7a', b: '#3a64d0', B: '#8aaef2', v: '#8a4ac8', V: '#c09af0', n: '#2f9a52', N: '#7ad08a',
  p: '#f7a8c4', c: '#7ae0f0', y: '#fff07a',
  d: '#42281a', D: '#64422a', m: '#22140c',
};
const TAU = Math.PI * 2;
export const clampTo = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
export const cues = () => {
  const done = new Set();
  return (t, key, at, fn) => { if (t >= at && !done.has(key)) { done.add(key); fn(); } };
};

// Something in the box that isn't a plain shot.
export class Thing {
  constructor(o = {}) {
    this.life = Infinity;
    Object.assign(this, o);
    this.age = 0;
    this.dmg = o.dmg ?? null;
    this.grazed = false;
    this.done = false;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.done || this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw() {}
}
const rectGap = (px, py, x, y, w, h) => Math.hypot(Math.max(x - px, 0, px - (x + w)), Math.max(y - py, 0, py - (y + h)));
const segGap = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1; const dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  const u = clampTo(((px - x1) * dx + (py - y1) * dy) / len2, 0, 1);
  return Math.hypot(px - (x1 + dx * u), py - (y1 + dy * u));
};
function dotted(ctx, x1, y1, x2, y2, color, alpha = 0.6, every = 4) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let s = 0; s <= len; s += every) ctx.fillRect(Math.round(x1 + ((x2 - x1) * s) / len), Math.round(y1 + ((y2 - y1) * s) / len), 2, 1);
  ctx.restore();
}

// ---------------------------------------------------------------- small letters (the plates, the cards, the speech)

const GLYPHS = {
  A: ['.###.', '#...#', '#####', '#...#', '#...#'], B: ['####.', '#...#', '####.', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '.####'], D: ['####.', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '####.', '#....', '#####'], F: ['#####', '#....', '####.', '#....', '#....'],
  G: ['.####', '#....', '#.###', '#...#', '.###.'], H: ['#...#', '#...#', '#####', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '#####'], K: ['#..#.', '#.#..', '##...', '#.#..', '#..#.'],
  L: ['#....', '#....', '#....', '#....', '#####'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'], O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '####.', '#....', '#....'], R: ['####.', '#...#', '####.', '#.#..', '#..##'],
  S: ['.####', '#....', '.###.', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'],
  "'": ['..#..', '..#..', '.....', '.....', '.....'], '!': ['..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '....#', '..##.', '.....', '..#..'],
  0: ['.###.', '#..##', '#.#.#', '##..#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '.###.'],
  2: ['####.', '....#', '.###.', '#....', '#####'], 3: ['####.', '....#', '.###.', '....#', '####.'],
  4: ['#..#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '####.'],
  6: ['.###.', '#....', '####.', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '..#..'],
  8: ['.###.', '#...#', '.###.', '#...#', '.###.'], 9: ['.###.', '#...#', '.####', '....#', '.###.'],
};
export const wordWidth = (text, scale = 1) => text.length * 6 * scale - scale;
// `x`, `y`: its top-left. With `rim`, a dark edge round every letter.
export function drawWord(ctx, text, x, y, color, scale = 1, rim = null) {
  const put = (ox, oy, fill) => {
    ctx.fillStyle = fill;
    [...String(text)].forEach((ch, i) => {
      const g = GLYPHS[ch];
      if (!g) return;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '#') ctx.fillRect(Math.round(x + ox + (i * 6 + c) * scale), Math.round(y + oy + r * scale), scale, scale);
    });
  };
  if (rim) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(ox, oy, rim);
  put(0, 0, color);
}

// ---------------------------------------------------------------- the cup, small (the lap, and the ultimate)

const CUP_ROWS = [
  '.......GG.......',
  '......GYYG......',
  '....kGGGGGGk....',
  '...kGYYYGGGGk...',
  '..kkkkkkkkkkkk..',
  '.GkGYYGGGGGGgkG.',
  'G.kGYkGGGkGGgk.G',
  'G.kGYGGGGGGGgk.G',
  '.GkGYkGGGGkGgkG.',
  '..kGGYkkkkGggk..',
  '...kGGYGGGggk...',
  '....kGrGbGgk....',
  '.....krRbBk.....',
  '......kGgk......',
  '.....kGGGgk.....',
  '..kkkkkkkkkkkk..',
  '..kDDDDDDDDDDk..',
  '..kdGGdGGdGGdk..',
  '..kddddddddddk..',
  '..kdGdGGdGdGdk..',
  '..kkkkkkkkkkkk..',
  '...GG......GG...',
];
const CUP_STEP = [...CUP_ROWS.slice(0, 21), '..GG......GG....'];
// Out of breath: the lid gone, eyes shut, mouth round.
const CUP_SPENT = [
  '................', '................', '................', '................',
  '..kkkkkkkkkkkk..',
  '.GkGYYGGGGGGgkG.',
  'G.kGYGGGGGGGgk.G',
  'G.kGkkGGGkkGgk.G',
  '.GkGYGGkkGGGgkG.',
  '..kGGYGkkGGggk..',
  ...CUP_ROWS.slice(10),
];
export const CUP_W = 16;
export const CUP_H = 22;
let cupArt = null;
export function cupSprites() {
  cupArt ??= { roll: [makeSprite(CUP_ROWS, PZ), makeSprite(CUP_STEP, PZ)], spent: makeSprite(CUP_SPENT, PZ) };
  return cupArt;
}
// Its feet at (x, y). `scale` 1 in the box, 2 on the podium.
export function drawCup(ctx, x, y, { scale = 1, step = 0, spent = false, flip = false, lean = 0 } = {}) {
  const art = cupSprites();
  const img = spent ? art.spent : art.roll[step % 2];
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (lean) ctx.rotate(lean);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -(CUP_W / 2) * scale, -CUP_H * scale, CUP_W * scale, CUP_H * scale);
  ctx.restore();
}

// ---------------------------------------------------------------- bullet art

// A brass name plate off the plinth, spinning: wide, then edge-on.
defineBulletArt('gpPlate', {
  frames: [['GGGGGGG', 'GkYkYkG', 'GGGGGGG'], ['.GGGGG.', '.GkYkG.', '.GGGGG.'], ['..GYG..', '..GYG..', '..GYG..'], ['.GGGGG.', '.GkYkG.', '.GGGGG.']],
  palette: PZ, radius: 2.6, frameSeconds: 0.09,
});
// A bouquet off the crowd: three flowers in a paper cone (drawn heading right).
defineBulletArt('gpBouquet', {
  frames: [['..wwpp.', 'wwwprp.', 'wnwpYpp', 'wwwprp.', '..wwpp.']],
  palette: PZ, radius: 2.8, rotate: true,
});
// One flower shaken loose.
defineBulletArt('gpFlower', { frames: [['.p.', 'pYp', '.p.'], ['p.p', '.Y.', 'p.p']], palette: PZ, radius: 1.7, frameSeconds: 0.14 });
// What flies off a clap: a white dash of noise.
defineBulletArt('gpClapBit', { frames: [['.w.', 'wLw', '.w.'], ['w.w', '.L.', 'w.w']], palette: PZ, radius: 1.7, frameSeconds: 0.08 });
// A firework star (the ultimate).
defineBulletArt('gpStar', { frames: [['.y.', 'yLy', '.y.'], ['.c.', 'cLc', '.c.'], ['.p.', 'pLp', '.p.']], palette: PZ, radius: 1.8, frameSeconds: 0.1 });
// A torn corner of a score card, knocked loose by the stamp.
defineBulletArt('gpScrap', { frames: [['ww.', 'wrw', '.ww'], ['.ww', 'wrw', 'ww.']], palette: PZ, radius: 1.7, frameSeconds: 0.09 });
// A fuse spark (harmless).
defineBulletArt('gpSpark', { frames: [['y.y', '.L.', 'y.y'], ['.y.', 'yLy', '.y.']], palette: PZ, radius: 1, rim: false, frameSeconds: 0.06 });
const PAPER = [PZ.p, PZ.c, PZ.y, PZ.w, PZ.R, PZ.N];
const RIBBONS = [[PZ.r, PZ.R], [PZ.b, PZ.B], [PZ.v, PZ.V], [PZ.n, PZ.N]];

// ---------------------------------------------------------------- confetti

// One paper strip, drifting down a lane that sways. Every strip of a burst shares the burst's sway.
export class Strip extends Thing {
  constructor(o) {
    super(o);
    this.x = o.lane;
    this.color = PAPER[Math.floor(Math.random() * PAPER.length)];
    this.spin = Math.random() * 4;
  }

  update(dt) {
    this.age += dt;
    this.y += this.vy * dt;
    this.x = this.lane + this.sway.amp * Math.sin(this.sway.at);
  }

  isGone() { return this.y > this.floor + 6; }

  edgeDistance(px, py) { return rectGap(px, py, this.x - 1.5, this.y - 2.5, 3, 5); }

  draw(ctx) {
    const f = Math.floor(this.age * 7 + this.spin) % 4;
    const x = Math.round(this.x); const y = Math.round(this.y);
    const [w, h] = f === 0 ? [2, 6] : f === 2 ? [2, 4] : [4, 4];
    ctx.fillStyle = PZ.k;
    ctx.fillRect(x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2);
    ctx.fillStyle = this.color;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(x - w / 2, y - h / 2, 1, f === 1 ? 2 : h);
  }
}

// A cannon in the wing: a brass barrel on a red carriage, pointing up and in. Its fuse sparks, then it goes.
const CANNON = [
  '.........kkk.',
  '........kYGGk',
  '.......kYGGgk',
  '......kYGGgk.',
  '.....kYGGgk..',
  '....kYGGgk...',
  '..kkYGGgk....',
  '.kGGGGgk.....',
  'kkkgggkkk....',
  'krRRRRRrk....',
  'kkkGkkGkk....',
  '..kGk.kGk....',
];
let cannonArt = null;
export class Cannon extends Thing {
  constructor(o) { super({ fuse: 0.55, life: 1.5, ...o }); }

  draw(ctx) {
    const a = Math.min(1, this.age / 0.15, (this.life - this.age) / 0.25);
    if (a <= 0) return;
    cannonArt ??= makeSprite(CANNON, PZ);
    const kick = this.age > this.fuse ? Math.max(0, 3 - (this.age - this.fuse) * 14) : 0;
    ctx.save();
    ctx.globalAlpha = a;
    // (`side` 1: in the left wing, pointing right.)
    ctx.translate(Math.round(this.x), Math.round(this.y + kick));
    ctx.scale(this.side, 1);
    ctx.drawImage(cannonArt, Math.round(-kick), 0);
    if (this.age < this.fuse) {
      // the fuse at its breech, burning down
      ctx.fillStyle = Math.floor(this.age * 20) % 2 ? PZ.L : PZ.y;
      ctx.fillRect(0, 4, 3, 3);
      ctx.fillStyle = PZ.r; ctx.fillRect(1, 5, 1, 1);
    } else if (this.age < this.fuse + 0.16) {
      // the bang
      ctx.fillStyle = PZ.L; ctx.fillRect(10, -4, 6, 6);
      ctx.fillStyle = PZ.y; ctx.fillRect(13, -7, 5, 5); ctx.fillRect(15, -2, 3, 3);
    }
    ctx.restore();
  }
}

// A curtain of streamers let down off the poles: the whole width, one gap.
export class Curtain extends Thing {
  update(dt) { this.age += dt; this.y += this.vy * dt; }

  isGone() { return this.y > this.floor + 12; }

  edgeDistance(px, py) {
    if (Math.abs(px - this.gap) < this.half) return Infinity;
    return rectGap(px, py, this.x, this.y - 8, this.w, 9);
  }

  draw(ctx) {
    for (let x = this.x, i = 0; x < this.x + this.w; x += 4, i++) {
      if (Math.abs(x + 2 - this.gap) < this.half + 1) continue;
      const wave = Math.round(Math.sin(this.age * 5 + i * 0.9) * 1.5);
      const [dark, light] = RIBBONS[i % RIBBONS.length];
      ctx.fillStyle = PZ.k; ctx.fillRect(x, Math.round(this.y - 9 + wave), 4, 11);
      ctx.fillStyle = dark; ctx.fillRect(x + 1, Math.round(this.y - 8 + wave), 2, 9);
      ctx.fillStyle = light; ctx.fillRect(x + 1, Math.round(this.y - 8 + wave), 1, 9);
    }
    // the cord they hang from, and the gap's two gold tassels
    ctx.fillStyle = PZ.g; ctx.fillRect(this.x, Math.round(this.y - 10), this.w, 1);
    ctx.fillStyle = PZ.Y;
    ctx.fillRect(Math.round(this.gap - this.half - 1), Math.round(this.y - 10), 2, 4);
    ctx.fillRect(Math.round(this.gap + this.half - 1), Math.round(this.y - 10), 2, 4);
  }
}

// ---------------------------------------------------------------- rosettes

function drawRosette(ctx, x, y, turn, [dark, light], r = 5) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.fillStyle = PZ.k;
  ctx.beginPath(); ctx.arc(0, 0, r + 1, 0, TAU); ctx.fill();
  // the pleats
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * TAU;
    ctx.fillStyle = i % 2 ? dark : light;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a, a + TAU / 8 + 0.02); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = PZ.k; ctx.fillRect(-2, -2, 4, 4);
  ctx.fillStyle = PZ.Y; ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

// A rosette thrown along `path(u)` (0 to 1) in `time` seconds after `warn` (its way sketched first). Its two
// ribbon tails hang in the air behind it for `hang` seconds.
export class Rosette extends Thing {
  constructor(o) {
    super({ warn: 0.55, time: 2.6, hang: 0.6, colors: RIBBONS[0], ...o });
    this.trail = [];
    this.sketch = [];
    for (let i = 0; i <= 40; i++) this.sketch.push(this.path(i / 40));
  }

  get u() { return clampTo((this.age - this.warn) / this.time, 0, 1); }

  update(dt) {
    this.age += dt;
    if (this.age >= this.warn && this.age <= this.warn + this.time) {
      const [x, y] = this.path(this.u);
      this.trail.push({ x, y, at: this.age });
    }
    while (this.trail.length && this.age - this.trail[0].at > this.hang) this.trail.shift();
  }

  isGone() { return this.age >= this.warn + this.time + this.hang; }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    let best = Infinity;
    if (this.age <= this.warn + this.time) {
      const [x, y] = this.path(this.u);
      best = Math.hypot(px - x, py - y) - 4.5;
    }
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1]; const b = this.trail[i];
      best = Math.min(best, segGap(px, py, a.x, a.y, b.x, b.y) - 1.6);
    }
    return best;
  }

  draw(ctx) {
    const [dark, light] = this.colors;
    if (this.age < this.warn) {
      ctx.save();
      ctx.globalAlpha = 0.3 + 0.4 * (this.age / this.warn);
      ctx.fillStyle = light;
      for (let i = Math.floor(this.age * 12) % 2; i < this.sketch.length; i += 2) ctx.fillRect(Math.round(this.sketch[i][0]), Math.round(this.sketch[i][1]), 2, 1);
      ctx.restore();
      drawRosette(ctx, this.sketch[0][0], this.sketch[0][1], this.age * 14, this.colors, 4);
      return;
    }
    // the tails: two ribbons side by side, hanging in the air behind it
    for (const pass of [0, 1]) {
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.trail[i - 1]; const b = this.trail[i];
        const fade = 1 - (this.age - a.at) / this.hang;
        ctx.globalAlpha = fade < 0.25 && Math.floor(this.age * 18) % 2 ? 0.45 : 1;
        const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)));
        for (let s = 0; s < steps; s++) {
          const x = Math.round(lerp(a.x, b.x, s / steps)); const y = Math.round(lerp(a.y, b.y, s / steps));
          if (!pass) { ctx.fillStyle = PZ.k; ctx.fillRect(x - 2, y - 2, 5, 5); continue; }
          ctx.fillStyle = dark; ctx.fillRect(x - 1, y - 1, 3, 3);
          ctx.fillStyle = light; ctx.fillRect(x - 1, y - 1, 3, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
    if (this.age <= this.warn + this.time) {
      const [x, y] = this.path(this.u);
      drawRosette(ctx, x, y, this.age * 14, this.colors);
    }
  }
}

// A rosette thrown straight from (x1, y1) into the wall at (x2, y2), where it sticks; its tail stays strung
// across behind it for `strung` seconds.
export class PinRibbon extends Thing {
  constructor(o) { super({ warn: 0.6, fly: 0.3, strung: 2, colors: RIBBONS[0], ...o }); }

  get reach() { return clampTo((this.age - this.warn) / this.fly, 0, 1); }

  isGone() { return this.age >= this.warn + this.fly + this.strung + 0.2; }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.fly + this.strung) return Infinity;
    const k = this.reach;
    const hx = lerp(this.x1, this.x2, k); const hy = lerp(this.y1, this.y2, k);
    return Math.min(segGap(px, py, this.x1, this.y1, hx, hy) - 1.8, Math.hypot(px - hx, py - hy) - 4.5);
  }

  draw(ctx) {
    const [dark, light] = this.colors;
    if (this.age < this.warn) {
      dotted(ctx, this.x1, this.y1, this.x2, this.y2, light, 0.3 + 0.45 * (this.age / this.warn));
      drawRosette(ctx, this.x1, this.y1, this.age * 14, this.colors, 4);
      return;
    }
    const k = this.reach;
    const hx = lerp(this.x1, this.x2, k); const hy = lerp(this.y1, this.y2, k);
    const left = this.warn + this.fly + this.strung - this.age;
    ctx.save();
    // (About to let go: it flickers.)
    ctx.globalAlpha = left < 0 ? Math.max(0, 1 + left / 0.2) : left < 0.4 && Math.floor(this.age * 16) % 2 ? 0.45 : 1;
    const len = Math.hypot(hx - this.x1, hy - this.y1) || 1;
    for (let s = 0; s <= len; s += 1) {
      const sag = Math.sin((s / len) * Math.PI) * (k >= 1 ? 1.5 : 0);
      const x = Math.round(lerp(this.x1, hx, s / len)); const y = Math.round(lerp(this.y1, hy, s / len) + sag);
      ctx.fillStyle = PZ.k; ctx.fillRect(x - 2, y - 2, 4, 4);
    }
    for (let s = 0; s <= len; s += 1) {
      const sag = Math.sin((s / len) * Math.PI) * (k >= 1 ? 1.5 : 0);
      const x = Math.round(lerp(this.x1, hx, s / len)); const y = Math.round(lerp(this.y1, hy, s / len) + sag);
      ctx.fillStyle = dark; ctx.fillRect(x - 1, y - 1, 2, 2);
      if (Math.floor(s / 3) % 2) { ctx.fillStyle = light; ctx.fillRect(x - 1, y - 1, 1, 1); }
    }
    drawRosette(ctx, hx, hy, k < 1 ? this.age * 14 : 0.3, this.colors);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- applause

const GLOVE = [
  '....kkkk..',
  '...kwwwwk.',
  '..kwwwwwwk',
  '..kwwwwwwk',
  '.kwwwwwwwk',
  'kwwwwwwwwk',
  'kwwkwwwwwk',
  '.kkkwwwwWk',
  '...kwwwWWk',
  '...kbBbbk.',
  '...kkkkkk.',
];
let gloveArt = null;
const glove = () => (gloveArt ??= makeSprite(GLOVE, PZ));

// A pair of white-gloved hands at one height. They reach in at the edges for `warn` seconds, then clap shut at
// `cx`: the whole row hurts for that blink.
export class Clap extends Thing {
  constructor(o) { super({ warn: 0.75, half: 6, life: 1.15, ...o }); this.life = this.warn + 0.4; }

  get shut() { return this.age >= this.warn - 0.07 && this.age < this.warn + 0.13; }

  edgeDistance(px, py) {
    if (!this.shut) return Infinity;
    return rectGap(px, py, this.x, this.y - this.half, this.w, this.half * 2);
  }

  draw(ctx) {
    const img = glove();
    const u = this.age / this.warn;
    const reach = u < 0.85 ? 13 * ease(u / 0.4) + Math.sin(this.age * 26) * (u > 0.5 ? 1 : 0) : 13 + (Math.min(1, (u - 0.85) / 0.15)) * (this.w / 2 - 19);
    const after = this.age - this.warn;
    const a = after > 0.13 ? Math.max(0, 1 - (after - 0.13) / 0.25) : 1;
    ctx.save();
    // the row they'll shut along
    if (after < 0.13) {
      ctx.globalAlpha = this.shut ? 0.5 : 0.1 + 0.16 * Math.min(1, u);
      ctx.fillStyle = PZ.w;
      ctx.fillRect(this.x, Math.round(this.y - this.half), this.w, this.half * 2);
      ctx.globalAlpha = 0.5;
      ctx.fillRect(this.x, Math.round(this.y - this.half), this.w, 1);
      ctx.fillRect(this.x, Math.round(this.y + this.half - 1), this.w, 1);
    }
    ctx.globalAlpha = a;
    const lx = this.x - 6 + reach;
    const rx = this.x + this.w + 6 - reach;
    ctx.drawImage(img, Math.round(lx - 5), Math.round(this.y - 6));
    ctx.save();
    ctx.translate(Math.round(rx + 5), Math.round(this.y - 6));
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
    if (after >= 0 && after < 0.2) {
      // the clap itself
      ctx.fillStyle = PZ.L;
      for (let i = 0; i < 8; i++) {
        const an = (i / 8) * TAU + 0.2;
        const d = 7 + after * 50;
        ctx.fillRect(Math.round(this.cx + Math.cos(an) * d), Math.round(this.y + Math.sin(an) * d * 0.7), 2, 1);
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the lid, and bouquets

const LID = [
  '......GG......',
  '.....GYYG.....',
  '...kkGGGGkk...',
  '.kkGYYYGGGGkk.',
  'kGGYYGGGGGGGgk',
  'kkkkkkkkkkkkkk',
];
let lidArt = null;
export const lid = () => (lidArt ??= makeSprite(LID, PZ));

// Its lid, doffed: skims from (x1, y1) to (x2, y2) like a thrown plate, hangs a moment, and comes home to
// (x3, y3). Both ways are sketched first.
export class Skim extends Thing {
  constructor(o) {
    super({ warn: 0.6, out: 0.5, hang: 0.18, back: 0.5, ...o });
    this.x3 ??= this.x1;
    this.y3 ??= this.y1;
    this.life = this.warn + this.out + this.hang + this.back;
  }

  at() {
    const t = this.age - this.warn;
    if (t < 0) return null;
    if (t < this.out) { const k = ease(t / this.out); return [lerp(this.x1, this.x2, k), lerp(this.y1, this.y2, k)]; }
    if (t < this.out + this.hang) return [this.x2, this.y2];
    const k = ease((t - this.out - this.hang) / this.back);
    return [lerp(this.x2, this.x3, k), lerp(this.y2, this.y3, k)];
  }

  edgeDistance(px, py) {
    const p = this.at();
    if (!p) return Infinity;
    return rectGap(px, py, p[0] - 6, p[1] - 2.5, 12, 5);
  }

  draw(ctx) {
    const p = this.at();
    const t = this.age - this.warn;
    if (t < this.out) dotted(ctx, this.x1, this.y1, this.x2, this.y2, PZ.Y, p ? 0.3 : 0.3 + 0.4 * (this.age / this.warn));
    if (t < this.out + this.hang + this.back && (this.x3 !== this.x1 || this.y3 !== this.y1 || p)) dotted(ctx, this.x2, this.y2, this.x3, this.y3, PZ.Y, p ? 0.55 : 0.25, 5);
    const [x, y] = p ?? [this.x1, this.y1];
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(p ? Math.sin(this.age * 30) * 0.18 : Math.sin(this.age * 18) * 0.1);
    ctx.drawImage(lid(), -7, -4);
    ctx.restore();
  }
}

const FLOWERS = [
  '.p.p.',
  'pYpYp',
  '.pwp.',
  'npwpn',
  '.nwn.',
  '..w..',
];
let bunchArt = null;
const bunch = () => (bunchArt ??= makeSprite(FLOWERS, PZ));

// A bouquet lobbed from the crowd to (x, y): a ring on the floor shows where, it arcs in over `warn` seconds,
// and it hurts only where it lands.
export class Lob extends Thing {
  constructor(o) { super({ warn: 0.85, r: 7, from: 1, ...o }); this.life = this.warn + 0.3; }

  get landed() { return this.age >= this.warn && this.age < this.warn + 0.22; }

  edgeDistance(px, py) { return this.landed ? Math.hypot(px - this.x, py - this.y) - this.r : Infinity; }

  draw(ctx) {
    const u = Math.min(1, this.age / this.warn);
    ctx.save();
    // where it's coming down
    ctx.globalAlpha = this.landed ? 0.85 : 0.3 + 0.4 * u;
    ctx.strokeStyle = this.landed ? PZ.L : PZ.p;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(Math.round(this.x), Math.round(this.y), this.r * (this.landed ? 1 : 1.3 - 0.3 * u), this.r * (this.landed ? 1 : 1.3 - 0.3 * u) * 0.8, 0, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
    if (!this.landed && u < 1) {
      const x = lerp(this.x + this.from * 26, this.x, u);
      const y = lerp(this.y + 50, this.y, u) - 46 * 4 * u * (1 - u) * 0.5;
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(this.age * 9 * this.from);
      ctx.drawImage(bunch(), -3, -3);
    } else {
      // burst: petals
      const k = (this.age - this.warn) / 0.3;
      ctx.fillStyle = PZ.p;
      for (let i = 0; i < 7; i++) {
        const an = (i / 7) * TAU;
        ctx.fillRect(Math.round(this.x + Math.cos(an) * this.r * (0.3 + k)), Math.round(this.y + Math.sin(an) * this.r * (0.3 + k) * 0.8), 2, 2);
      }
      ctx.fillStyle = PZ.Y; ctx.fillRect(Math.round(this.x) - 1, Math.round(this.y) - 1, 3, 3);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- spotlights

// A stage light on the floor of the box (harmless). `hot`: someone is standing in it.
export class Light extends Thing {
  constructor(o) { super({ r: 15, ...o }); this.harmless = true; this.grazed = true; this.hot = 0; }

  holds(px, py) { return Math.hypot(px - this.x, py - this.y) < this.r - 1; }

  draw(ctx) {
    const a = Math.min(1, this.age / 0.4) * (this.fade ?? 1);
    if (a <= 0) return;
    const x = Math.round(this.x); const y = Math.round(this.y);
    ctx.save();
    // the beam down from the rig
    ctx.globalAlpha = 0.1 * a;
    ctx.fillStyle = PZ.Y;
    ctx.beginPath(); ctx.moveTo(this.rigX, this.rigY); ctx.lineTo(x - this.r, y); ctx.lineTo(x + this.r, y); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = (this.hot > 0 ? 0.5 + 0.2 * Math.sin(this.age * 40) : 0.3) * a;
    ctx.fillStyle = this.hot > 0 ? PZ.L : PZ.Y;
    ctx.beginPath(); ctx.ellipse(x, y, this.r, this.r, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.8 * a;
    ctx.strokeStyle = this.hot > 0 ? PZ.w : PZ.G;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y, this.r, this.r, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}

// Everything the crowd has, thrown at once into one half of the box (x, y, w, h): flowers falling for `warn`
// seconds (harmless), then the lot lands.
export class Shower extends Thing {
  constructor(o) {
    super({ warn: 1.3, ...o });
    this.life = this.warn + 0.45;
    this.bits = Array.from({ length: 16 }, (_, i) => ({ x: this.x + 4 + ((i * 37) % Math.max(1, this.w - 8)), y: this.y + 4 + ((i * 53) % Math.max(1, this.h - 8)), d: (i % 5) * 0.06 }));
  }

  get landed() { return this.age >= this.warn && this.age < this.warn + 0.3; }

  edgeDistance(px, py) { return this.landed ? rectGap(px, py, this.x + 1, this.y + 1, this.w - 2, this.h - 2) : Infinity; }

  draw(ctx) {
    const u = Math.min(1, this.age / this.warn);
    ctx.save();
    ctx.globalAlpha = this.landed ? 0.4 : 0.08 + 0.14 * u * (Math.floor(this.age * 8) % 2 ? 1 : 0.6);
    ctx.fillStyle = this.landed ? PZ.L : PZ.p;
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.globalAlpha = 1;
    for (const b of this.bits) {
      const k = clampTo((this.age - b.d) / (this.warn - b.d), 0, 1);
      if (k < 1) {
        ctx.save();
        ctx.translate(Math.round(b.x), Math.round(b.y - (1 - k) * (1 - k) * 90));
        ctx.rotate(this.age * 7 + b.x);
        ctx.drawImage(bunch(), -3, -3);
        ctx.restore();
      } else {
        ctx.fillStyle = PZ.p; ctx.fillRect(Math.round(b.x) - 2, Math.round(b.y) - 1, 5, 3);
        ctx.fillStyle = PZ.Y; ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1);
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the podium

const RANK_FACE = { 1: [PZ.G, PZ.Y, PZ.g], 2: ['#b9bccb', '#eceef6', '#7d8194'], 3: ['#c07a44', '#e6a878', '#84502a'] };
// One block of the podium (drawn from its top at `top` down to `floor`).
export function drawBlock(ctx, x, top, w, floor, rank, { flip = 0, scale = 1, sketch = null } = {}) {
  const [face, lip, shade] = RANK_FACE[rank] ?? RANK_FACE[3];
  const h = Math.max(0, floor - top);
  const X = Math.round(x); const T = Math.round(top);
  if (sketch !== null && Math.abs(sketch - top) > 2) {
    // where it's about to be
    ctx.save();
    ctx.globalAlpha = Math.floor(performance.now() / 90) % 2 ? 0.8 : 0.4;
    ctx.fillStyle = PZ.L;
    const S = Math.round(sketch);
    for (let i = 0; i < w; i += 4) ctx.fillRect(X + i, S, 2, 1);
    for (let yy = Math.min(S, T); yy < Math.max(S, T); yy += 4) { ctx.fillRect(X, yy, 1, 2); ctx.fillRect(X + Math.round(w) - 1, yy, 1, 2); }
    ctx.restore();
  }
  if (h <= 0) return;
  ctx.fillStyle = PZ.k; ctx.fillRect(X, T, Math.round(w), Math.round(h));
  ctx.fillStyle = face; ctx.fillRect(X + 1, T + 1, Math.round(w) - 2, Math.round(h) - 1);
  ctx.fillStyle = lip; ctx.fillRect(X + 1, T + 1, Math.round(w) - 2, 2 * scale);
  ctx.fillStyle = shade; ctx.fillRect(X + Math.round(w) - 1 - 2 * scale, T + 1 + 2 * scale, 2 * scale, Math.max(0, Math.round(h) - 1 - 2 * scale));
  // its number (flipping: squashed flat and back)
  // (A low block has a small one.)
  const sc = h >= 10 * scale + 4 ? 2 * scale : scale;
  if (h >= 5 * sc + 4) {
    const squash = flip > 0 ? Math.abs(Math.cos(flip * Math.PI)) : 1;
    ctx.save();
    ctx.translate(X + Math.round(w / 2), T + 2 * scale + 2 + (5 * sc) / 2);
    ctx.scale(1, Math.max(0.12, squash));
    drawWord(ctx, String(rank), -(5 * sc) / 2, -(5 * sc) / 2, flip > 0 ? PZ.L : PZ.k, sc, flip > 0 ? PZ.k : null);
    ctx.restore();
  }
}

class Blocks extends Thing {
  constructor(o) { super(o); this.cols = o.cols; }

  isGone() { return this.done; }

  edgeDistance(px, py) {
    let best = Infinity;
    for (const c of this.cols) if (c.h > 1.5) best = Math.min(best, rectGap(px, py, c.x + 0.5, this.floor - c.h + 1, c.w - 1, c.h));
    return best;
  }

  draw(ctx) {
    for (const c of this.cols) drawBlock(ctx, c.x, this.floor - c.h, c.w, this.floor, c.rank, { flip: c.flip, sketch: c.next !== null ? this.floor - c.next : null });
  }
}

// A medal on its ribbon, hung from (px, py): it swings once from one side to the other.
export class Medal extends Thing {
  constructor(o) { super({ warn: 0.65, swing: 0.95, span: 1.12, ...o }); this.life = this.warn + this.swing + 0.25; }

  get angle() {
    const k = ease(clampTo((this.age - this.warn) / this.swing, 0, 1));
    return this.dir * lerp(-this.span, this.span, k);
  }

  bob(a = this.angle) { return [this.px + Math.sin(a) * this.len, this.py + Math.cos(a) * this.len]; }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age > this.warn + this.swing) return Infinity;
    const [x, y] = this.bob();
    return Math.min(Math.hypot(px - x, py - y) - 4.5, segGap(px, py, this.px, this.py, x, y) - 1.2);
  }

  draw(ctx) {
    const going = this.age >= this.warn;
    if (this.age < this.warn + this.swing) {
      // the arc it'll take
      ctx.save();
      ctx.globalAlpha = going ? 0.3 : 0.3 + 0.4 * (this.age / this.warn);
      ctx.fillStyle = PZ.Y;
      for (let i = 0; i <= 22; i++) {
        const [ax, ay] = this.bob(this.dir * lerp(-this.span, this.span, i / 22));
        ctx.fillRect(Math.round(ax), Math.round(ay + 5), 2, 1);
      }
      ctx.restore();
    }
    const [x, y] = this.bob();
    const a = this.age > this.warn + this.swing ? Math.max(0, 1 - (this.age - this.warn - this.swing) / 0.25) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    const len = Math.hypot(x - this.px, y - this.py);
    for (let s = 0; s < len; s += 1) {
      const rx = Math.round(lerp(this.px, x, s / len)); const ry = Math.round(lerp(this.py, y, s / len));
      ctx.fillStyle = PZ.k; ctx.fillRect(rx - 1, ry - 1, 3, 3);
    }
    for (let s = 0; s < len; s += 1) {
      const rx = Math.round(lerp(this.px, x, s / len)); const ry = Math.round(lerp(this.py, y, s / len));
      ctx.fillStyle = Math.floor(s / 3) % 2 ? PZ.b : PZ.B; ctx.fillRect(rx, ry, 1, 1);
    }
    ctx.fillStyle = PZ.k; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), 5.5, 0, TAU); ctx.fill();
    ctx.fillStyle = PZ.G; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), 4.5, 0, TAU); ctx.fill();
    ctx.fillStyle = PZ.Y; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 3, 2, 2);
    drawWord(ctx, '1', Math.round(x) - 2, Math.round(y) - 2, PZ.g, 1);
    ctx.restore();
  }
}

// Gold letters marching across: a word whose letters are the bullets. `x`: its left edge; `y`: its top.
export class Word extends Thing {
  constructor(o) { super({ scale: 1, warn: 0, ...o }); this.width = wordWidth(this.text, this.scale); }

  update(dt) { this.age += dt; if (this.age >= this.warn) this.x += this.vx * dt; }

  isGone() { return this.done || (this.vx < 0 ? this.x + this.width < this.left - 4 : this.x > this.right + 4); }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const h = 5 * this.scale;
    if (py < this.y - 6 || py > this.y + h + 6) return Infinity;
    let best = Infinity;
    for (let i = 0; i < this.text.length; i++) {
      if (this.text[i] === ' ') continue;
      best = Math.min(best, rectGap(px, py, this.x + i * 6 * this.scale, this.y, 5 * this.scale, h));
    }
    return best;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.65;
    // (Cut thick, like the plates: every stroke twice.)
    drawWord(ctx, this.text, this.x, this.y, PZ.G, this.scale, PZ.k);
    drawWord(ctx, this.text, this.x + 1, this.y, Math.floor(this.age * 6) % 2 ? PZ.L : PZ.Y, this.scale);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the judges' cards

// A score card hung over one third of the box. `stampAt`: when (in its own age) it comes down the whole height
// of its third. `wiggleAt`, `flipAt`, `flipTo`: the one it reaches over and flips.
export class Card extends Thing {
  constructor(o) { super({ stampAt: null, wiggleAt: null, flipAt: null, flipTo: null, turnAt: null, bestFirst: false, bestLast: false, ...o }); this.shown = this.score; this.best = this.bestFirst; }

  update(dt) {
    this.age += dt;
    if (this.flipAt !== null && this.age >= this.flipAt && this.shown !== this.flipTo) { this.shown = this.flipTo; sfx('clack'); }
    // (The red number is whichever card reads highest right now: it changes hands when one is flipped.)
    if (this.turnAt !== null && this.age >= this.turnAt) this.best = this.bestLast;
  }

  get down() { return this.stampAt !== null && this.age >= this.stampAt && this.age < this.stampAt + 0.24; }

  // How far down the card is (0 hung, 1 on the floor).
  get drop() {
    if (this.stampAt === null) return 0;
    const t = this.age - this.stampAt;
    if (t < -0.12) return 0;
    if (t < 0) return -0.06 * (1 + t / 0.12);
    if (t < 0.07) return t / 0.07;
    if (t < 0.24) return 1;
    return Math.max(0, 1 - (t - 0.24) / 0.3);
  }

  edgeDistance(px, py) { return this.down ? rectGap(px, py, this.x + 1, this.y, this.w - 2, this.h) : Infinity; }

  draw(ctx) {
    const a = Math.min(1, this.age / 0.2, (this.life - this.age) / 0.2);
    if (a <= 0) return;
    const cw = Math.min(20, this.w - 4);
    const ch = 16;
    const wig = this.wiggleAt !== null && this.age >= this.wiggleAt && this.age < this.flipAt ? Math.sin(this.age * 46) * 2 : 0;
    const cx = Math.round(this.x + this.w / 2 + wig);
    const top = Math.round(this.y + 3 + this.drop * (this.h - ch - 4));
    const flipU = this.flipAt !== null ? (this.age - this.flipAt) / 0.18 : -1;
    const squash = flipU > -0.5 && flipU < 0.5 ? Math.max(0.1, Math.abs(flipU) * 2) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    const warned = this.stampAt !== null && this.age < this.stampAt && this.age > this.stampAt - 0.75;
    if (warned || this.down) {
      // the third it's coming down on
      ctx.globalAlpha = this.down ? 0.5 * a : (0.1 + 0.2 * (1 - (this.stampAt - this.age) / 0.75)) * a;
      ctx.fillStyle = this.down ? PZ.L : PZ.R;
      ctx.fillRect(Math.round(this.x + 1), this.y, Math.round(this.w - 2), this.h);
      ctx.globalAlpha = a;
    }
    // its two strings, and the streak as it falls
    ctx.fillStyle = PZ.s;
    ctx.fillRect(cx - 6, this.y, 1, top - this.y + 2);
    ctx.fillRect(cx + 5, this.y, 1, top - this.y + 2);
    if (this.drop > 0.05) {
      ctx.globalAlpha = 0.35 * a;
      ctx.fillStyle = PZ.w;
      ctx.fillRect(Math.round(cx - cw / 2), this.y + 3, cw, top - this.y - 3);
      ctx.globalAlpha = a;
    }
    ctx.translate(cx, top + ch / 2);
    ctx.scale(squash, 1);
    ctx.fillStyle = PZ.k; ctx.fillRect(-cw / 2 - 1, -ch / 2 - 1, cw + 2, ch + 2);
    ctx.fillStyle = PZ.w; ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    ctx.fillStyle = PZ.W; ctx.fillRect(-cw / 2, ch / 2 - 2, cw, 2);
    const text = String(this.shown);
    drawWord(ctx, text, -wordWidth(text, 2) / 2, -5, this.best ? PZ.r : PZ.m, 2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the lap of honour

// The cup itself, rolling round a track just inside the box's edge. `s`: how far round it is (pixels).
export class Lapper extends Thing {
  constructor(o) {
    super(o);
    const r = this.track;
    this.per = 2 * (r.w + r.h);
    this.s = this.start;
    this.speed = 0;
    this.shock = 0;
  }

  // Clockwise from the track's top-left corner.
  spot(s = this.s) {
    const r = this.track;
    let d = ((s % this.per) + this.per) % this.per;
    if (d < r.w) return [r.x + d, r.y];
    d -= r.w;
    if (d < r.h) return [r.x + r.w, r.y + d];
    d -= r.h;
    if (d < r.w) return [r.x + r.w - d, r.y + r.h];
    d -= r.w;
    return [r.x, r.y + r.h - d];
  }

  update(dt) { this.age += dt; this.s += this.speed * dt; this.shock = Math.max(0, this.shock - dt); }

  isGone() { return this.done; }

  edgeDistance(px, py) {
    if (this.ghost) return Infinity;
    const [x, y] = this.spot();
    return rectGap(px, py, x - 6, y - 9, 12, 19);
  }

  draw(ctx) {
    const [x, y] = this.spot();
    const r = this.track;
    // the track: scuffed boards
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = PZ.G;
    ctx.setLineDash([3, 4]);
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h);
    ctx.restore();
    ctx.save();
    if (this.ghost) ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.7;
    const going = Math.abs(this.speed) > 1;
    drawCup(ctx, x, y + 11 - (going ? Math.abs(Math.sin(this.age * 16)) * 1.5 : 0), { step: Math.floor(this.age * 12), flip: this.speed < 0, lean: going ? Math.sign(this.speed) * 0.08 * (x < r.x + r.w / 2 ? -1 : 1) : 0 });
    if (this.shock > 0) {
      ctx.fillStyle = PZ.k; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 22, 5, 9);
      drawWord(ctx, '!', Math.round(x) - 2, Math.round(y) - 20, PZ.y, 1);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the attacks

export const GRAND_PRIZE_ATTACKS = {
  // CONFETTI CANNONS (bars one and two), and THE FINALE (bar three).
  prizeConfetti(box, density) {
    const lite = density < 2;
    const finale = PRIZE.bar >= 2 && !lite;
    const once = cues();
    const queue = [];
    let t = 0;
    const LANE = 24;
    // A cannon's fan: lanes across the whole box, strips coming down each for a while.
    const fire = (bullets, side, { offset = 8, amp = 0, phase = 0, strips = 8, rate = 0.19, vy = 36, lane = 20, shared = true }) => {
      const b = box;
      bullets.push(new Cannon({ x: side < 0 ? b.x + 1 : b.x + b.w - 1, y: b.y + 2, side: -side }));
      sfx('shimmer');
      // (Every single burst falls in the same lanes, on one sway, so two bursts never close a gap between them:
      // only the twist's two sets do that.)
      const sway = shared ? common : { amp, at: phase, speed: 2.2 };
      if (!shared) sways.push(sway);
      queue.push({ at: t + 0.55, run: () => { sfx('burst'); cue(null, 0, 0.12); } });
      for (let x = b.x + offset; x < b.x + b.w - 1; x += lane) {
        for (let i = 0; i < strips; i++) {
          queue.push({ at: t + 0.75 + i * rate + Math.abs(x - (side < 0 ? b.x : b.x + b.w)) * 0.004, run: (list) => list.push(new Strip({ lane: x, y: b.y - 4, vy, sway, floor: b.y + b.h })) });
        }
      }
    };
    const common = { amp: 9, at: 0, speed: 2.2 };
    const sways = [common];
    // (All in seconds; a burst every bar and a half.)
    const PLAN = finale
      ? [[2.2, -1, { strips: 5, vy: 44 }], [5.0, 1, { strips: 5, vy: 44 }], [7.6, 0, null]]
      : lite
        ? [[0.4, -1, { strips: 6 }], [3.2, 1, { strips: 6 }], [6.0, -1, { strips: 6 }]]
        : [[0.3, -1, { strips: 6, rate: 0.17, vy: 44 }], [2.5, 1, { strips: 6, rate: 0.17, vy: 44 }], [4.7, -1, { strips: 6, rate: 0.17, vy: 44 }], [7.0, 0, null]];
    const CURTAINS = finale ? [[0.6, 0.22], [3.5, 0.78], [6.4, 0.4]] : [];
    return {
      duration: finale ? 11.8 : lite ? 9.2 : 11.2,
      update: (dt, bullets) => {
        const step = realDt(dt, density);
        t += step;
        for (const s of sways) s.at += s.speed * step;
        PLAN.forEach(([at, side, o], i) => once(t, `f${i}`, at, () => {
          if (side) { fire(bullets, side, o); return; }
          // The twist: both at once, two sets of lanes half a lane apart, swaying against each other.
          fire(bullets, -1, { offset: 6, amp: 7, phase: 0, strips: finale ? 7 : 9, rate: 0.2, vy: 42, lane: LANE, shared: false });
          fire(bullets, 1, { offset: 18, amp: -7, phase: 0, strips: finale ? 7 : 9, rate: 0.2, vy: 42, lane: LANE, shared: false });
          cue('windup', 1.2, 0);
        }));
        CURTAINS.forEach(([at, where], i) => once(t, `c${i}`, at, () => {
          bullets.push(new Curtain({ x: box.x, w: box.w, y: box.y - 2, vy: 21, gap: box.x + box.w * where, half: 11, floor: box.y + box.h }));
          sfx('rustle');
        }));
        while (queue.length && queue[0].at <= t) queue.shift().run(bullets);
        queue.sort((a, b) => a.at - b.at);
      },
    };
  },

  // ROSETTES (bar one), and PINNED (bar two on).
  prizeRosettes(box, density, { rand }) {
    const lite = density < 2;
    const pinned = PRIZE.bar >= 1 && !lite;
    const once = cues();
    let t = 0;
    let n = 0;
    const throwLoop = (bullets, yc, o = {}) => {
      const b = box;
      const sx = b.x + b.w + 5;
      const dir = n % 2 ? -1 : 1;
      const amp = o.amp ?? 15;
      const y0 = clampTo(yc, b.y + amp + 6, b.y + b.h - amp - 6);
      bullets.push(new Rosette({
        colors: RIBBONS[n % RIBBONS.length],
        path: (u) => [sx - (b.w + 2) * Math.sin(Math.PI * u), y0 + dir * amp * Math.sin(TAU * u)],
        ...o,
      }));
      n++;
      sfx('whoosh');
    };
    const throwPin = (bullets, soul, aimed) => {
      const b = box;
      const y1 = rand(b.y + 14, b.y + b.h - 14);
      const x1 = b.x + b.w;
      // Through you (or just past you), on to whichever wall is behind.
      const tx = soul.x + (aimed ? 0 : rand(-16, 16));
      const ty = soul.y + (aimed ? 0 : (Math.random() < 0.5 ? -14 : 14));
      const ang = Math.atan2(ty - y1, Math.min(tx, x1 - 12) - x1);
      const ux = Math.cos(ang); const uy = Math.sin(ang);
      let far = (b.x - x1) / ux;
      if (uy > 0.01) far = Math.min(far, (b.y + b.h - y1) / uy);
      if (uy < -0.01) far = Math.min(far, (b.y - y1) / uy);
      bullets.push(new PinRibbon({ x1, y1, x2: x1 + ux * far, y2: y1 + uy * far, colors: RIBBONS[n % RIBBONS.length], strung: 2 }));
      n++;
      sfx('whoosh');
    };
    const SINGLES = lite ? 4 : 5;
    const GAP = lite ? 2.0 : 1.5;
    const LAST = 0.5 + SINGLES * GAP + 0.2;
    const PINS = 10;
    return {
      duration: pinned ? 0.6 + PINS * 0.9 + 2.6 : lite ? LAST + 2.4 : LAST + 3.6,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        if (pinned) {
          for (let i = 0; i < PINS; i++) once(t, `p${i}`, 0.6 + i * 0.9, () => { throwPin(bullets, soul, i % 2 === 0); if (i % 3 === 0) cue('windup', 0.7, 0); });
          return;
        }
        for (let i = 0; i < SINGLES; i++) once(t, `r${i}`, 0.5 + i * GAP, () => { throwLoop(bullets, soul.y + rand(-6, 6)); if (i % 2 === 0) cue('windup', 0.7, 0); });
        if (!lite) {
          // The twist: three together, high, middle and low; they come home one after another.
          once(t, 'three', LAST, () => {
            const b = box;
            [0.2, 0.5, 0.8].forEach((k, i) => throwLoop(bullets, b.y + b.h * k, { amp: 9, time: 2.2 + i * 0.45, warn: 0.7 }));
            cue('windup', 1.2, 0.15);
          });
        }
      },
    };
  },

  // APPLAUSE.
  prizeApplause(box, density, { Shot }) {
    const lite = density < 2;
    const once = cues();
    let t = 0;
    const ROWS = 5;
    const rowY = (r) => box.y + 8 + r * ((box.h - 16) / (ROWS - 1));
    const clap = (bullets, row, ringed, warn = 0.75) => {
      const b = box;
      const c = new Clap({ x: b.x, w: b.w, y: rowY(row), cx: b.x + b.w / 2, warn });
      bullets.push(c);
      return { c, ringed, at: t + warn, row };
    };
    const pending = [];
    // The slow clap: three, at the height you're standing at each time. Then the ovation: row after row.
    const SLOW = lite ? [0.5, 2.3, 4.1, 5.9] : [0.5, 2.0, 3.5];
    const OVATION_AT = 5.0;
    const EVERY = BEAT * 1.5;
    const WAVE = [0, 1, 2, 3, 4, 3, 2, 1, 0];
    let start = 0;
    return {
      duration: lite ? 8.4 : OVATION_AT + WAVE.length * EVERY + 1.4,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        SLOW.forEach((at, i) => once(t, `s${i}`, at, () => {
          const row = clampTo(Math.round((soul.y - box.y - 8) / ((box.h - 16) / (ROWS - 1))), 0, ROWS - 1);
          pending.push(clap(bullets, row, !lite || i % 2 === 0, 0.9));
        }));
        if (!lite) {
          once(t, 'ov', OVATION_AT - 0.4, () => { start = soul.y < box.y + box.h / 2 ? 0 : 1; cue('windup', 1.2, 0); });
          WAVE.forEach((r, i) => once(t, `o${i}`, OVATION_AT + i * EVERY, () => pending.push(clap(bullets, start ? ROWS - 1 - r : r, i % 3 === 2))));
        }
        for (const p of pending) {
          if (p.fired || t < p.at) continue;
          p.fired = true;
          sfx('clack2');
          cue(null, 0, 0.1);
          if (!p.ringed) continue;
          // What flies off the clap: a small ring, up and down the box (never along the row it came from).
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU + TAU / 16;
            bullets.push(new Shot({ x: p.c.cx, y: p.c.y, vx: Math.cos(a) * 36, vy: Math.sin(a) * 36, art: 'gpClapBit', life: 2.2 }));
          }
        }
      },
    };
  },

  // A BOW.
  prizeBow(box, density, { Shot, rand }) {
    const lite = density < 2;
    const once = cues();
    let t = 0;
    const BOWS = lite ? 3 : 4;
    const EVERY = lite ? 2.6 : 2.1;
    const lobs = [];
    return {
      duration: 0.5 + (BOWS - 1) * EVERY + (lite ? 2.4 : 3.0),
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        const b = box;
        for (let i = 0; i < BOWS; i++) {
          once(t, `b${i}`, 0.5 + i * EVERY, () => {
            const deep = !lite && i === BOWS - 1;
            const y = clampTo(soul.y, b.y + 6, b.y + b.h - 6);
            const x1 = b.x + b.w + 2; const x2 = b.x + 8;
            // The deep one comes home along another row: the far half of the box from the one it went out on.
            const y3 = deep ? (y < b.y + b.h / 2 ? b.y + b.h * 0.72 : b.y + b.h * 0.28) + rand(-6, 6) : y;
            bullets.push(new Skim({ x1, y1: y, x2, y2: deep ? lerp(y, y3, 0.5) : y, x3: x1, y3, warn: deep ? 0.75 : 0.6, out: deep ? 0.55 : 0.5, back: deep ? 0.6 : 0.5 }));
            cue('windup', 1.1, 0);
            sfx('whoosh');
            // And a bouquet from the crowd, to where you're standing as the lid goes.
            lobs.push({ at: t + (deep ? 0.75 : 0.6), from: i % 2 ? 1 : -1, deep });
          });
        }
        for (const l of lobs) {
          if (l.done || t < l.at) continue;
          l.done = true;
          const x = clampTo(soul.x, b.x + 8, b.x + b.w - 8); const y = clampTo(soul.y, b.y + 8, b.y + b.h - 8);
          bullets.push(new Lob({ x, y, from: l.from, warn: 0.9, r: 8 }));
          l.burst = { at: t + 0.9, x, y };
        }
        for (const l of lobs) {
          if (!l.burst || l.burstDone || t < l.burst.at) continue;
          l.burstDone = true;
          sfx('thud');
          if (lite) continue;
          // Flowers shaken loose where it lands.
          const n = l.deep ? 8 : 5;
          const turn = rand(0, TAU);
          for (let i = 0; i < n; i++) {
            const a = turn + (i / n) * TAU;
            bullets.push(new Shot({ x: l.burst.x, y: l.burst.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, art: 'gpFlower', life: 1.8 }));
          }
        }
      },
    };
  },

  // SPOTLIGHTS (leads).
  prizeSpotlight(box, density, { Shot, rand }) {
    const once = cues();
    let t = 0;
    const hard = PRIZE.bar >= 2;
    const lights = [];
    let pelt = 0.4;
    let stray = 1.6;
    let upstaged = 0;
    let half = null;
    let other = null;
    let aim = null;
    // (15 Dec: tightened. The light that follows you is quicker, the strays come oftener and a little faster, and
    // the twist is thrown twice: at the half you're in, then at the half you ran to. Half the box is free throughout.)
    const SWEEP_END = 8.0;
    const CLOSE = 1.3;
    const AGAIN = SWEEP_END + CLOSE + 0.75;
    const SECOND = 1.25;
    return {
      duration: 12,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        const b = box;
        const cx = b.x + b.w / 2; const cy = b.y + b.h / 2;
        once(t, 'rig', 0.2, () => {
          for (let i = 0; i < 3; i++) {
            const l = new Light({ x: cx, y: cy, rigX: b.x + b.w * (0.2 + 0.3 * i), rigY: b.y - 2, r: hard ? 16 : 15 });
            l.i = i;
            // (The first follows you. The others cross the box on loops of their own.)
            if (i === 0) { l.x = soul.x < cx ? b.x + b.w - 16 : b.x + 16; l.y = soul.y < cy ? b.y + b.h - 16 : b.y + 16; }
            lights.push(l);
            bullets.unshift(l);
          }
          sfx('clack');
        });
        if (!lights.length) return;
        if (t < SWEEP_END) {
          const [follow, a, c] = lights;
          const d = Math.hypot(soul.x - follow.x, soul.y - follow.y) || 1;
          const sp = (hard ? 44 : 38) * Math.min(1, t / 1.2);
          follow.x += ((soul.x - follow.x) / d) * Math.min(d, sp * step);
          follow.y += ((soul.y - follow.y) / d) * Math.min(d, sp * step);
          const w = hard ? 1.25 : 1.05;
          a.x = cx + (b.w / 2 - 14) * Math.sin(t * w + 0.6); a.y = cy + (b.h / 2 - 14) * Math.sin(t * w * 2 + 0.6) * 0.8;
          c.x = cx + (b.w / 2 - 14) * Math.sin(t * w * 0.7 + 3.6) * 0.9; c.y = cy + (b.h / 2 - 14) * Math.cos(t * w * 1.3 + 1.2);
          // UPSTAGED: in a light, the crowd pelts whoever's in it.
          const lit = lights.find((l) => l.holds(soul.x, soul.y));
          for (const l of lights) l.hot = l === lit ? 0.2 : Math.max(0, l.hot - step);
          if (lit && t > 1.2) {
            upstaged += step;
            pelt -= step;
            box.hint = 'UPSTAGED!\nGet out of the light.';
            if (pelt <= 0) {
              pelt = hard ? 0.3 : 0.36;
              bullets.push(new Lob({ x: soul.x + rand(-3, 3), y: soul.y + rand(-3, 3), warn: 0.5, r: 7, from: Math.random() < 0.5 ? 1 : -1 }));
              sfx('whoosh');
            }
          } else {
            pelt = Math.min(pelt, 0.12);
            if (box.hint?.startsWith('UPSTAGED')) delete box.hint;
          }
          // And now and then somebody throws one anyway, straight across.
          stray -= step;
          if (stray <= 0 && t > 1.5 && t < SWEEP_END - 0.6) {
            stray = hard ? 0.8 : 1.0;
            const fromLeft = Math.random() < 0.5;
            const x = fromLeft ? b.x - 3 : b.x + b.w + 3; const y = b.y + b.h + 3;
            const at = Math.atan2(soul.y - y, soul.x - x);
            bullets.push(new Shot({ x, y, vx: Math.cos(at) * 60, vy: Math.sin(at) * 60, art: 'gpBouquet', life: 3 }));
          }
          return;
        }
        // The twist: the three close together over one half of the box, and everything is thrown at once.
        once(t, 'close', SWEEP_END, () => {
          if (box.hint?.startsWith('UPSTAGED')) delete box.hint;
          // The half you're in.
          const horizontal = Math.random() < 0.5;
          const first = horizontal ? soul.x < cx : soul.y < cy;
          const halves = horizontal
            ? [{ x: b.x, y: b.y, w: b.w / 2, h: b.h }, { x: cx, y: b.y, w: b.w / 2, h: b.h }]
            : [{ x: b.x, y: b.y, w: b.w, h: b.h / 2 }, { x: b.x, y: cy, w: b.w, h: b.h / 2 }];
          half = halves[first ? 0 : 1];
          other = halves[first ? 1 : 0];
          aim = (h) => lights.forEach((l, i) => {
            l.from = { x: l.x, y: l.y, r: l.r };
            l.to = horizontal
              ? { x: h.x + h.w / 2, y: b.y + b.h * (0.18 + 0.32 * i), r: 21 }
              : { x: b.x + b.w * (0.18 + 0.32 * i), y: h.y + h.h / 2, r: 21 };
            l.hot = 0;
          });
          aim(half);
          bullets.push(new Shower({ ...half, warn: CLOSE + 0.5 }));
          cue('windup', 1.4, 0);
          sfx('clack');
        });
        // ...and then the lights swing over to the other half, and the rest of it follows.
        once(t, 'again', AGAIN, () => {
          aim(other);
          bullets.push(new Shower({ ...other, warn: SECOND }));
          sfx('clack');
        });
        const k = t < AGAIN ? ease((t - SWEEP_END) / CLOSE) : ease((t - AGAIN) / (SECOND * 0.7));
        for (const l of lights) {
          if (!l.to) continue;
          l.x = lerp(l.from.x, l.to.x, k); l.y = lerp(l.from.y, l.to.y, k); l.r = lerp(l.from.r, l.to.r, k);
          l.fade = 1 - ease((t - AGAIN - SECOND - 0.5) / 0.5);
          if (t > AGAIN + SECOND + 1.1) l.done = true;
        }
        once(t, 'land', SWEEP_END + CLOSE + 0.5, () => { sfx('boom'); cue(null, 0, 0.3); });
        once(t, 'land2', AGAIN + SECOND, () => { sfx('boom'); cue(null, 0, 0.3); });
      },
      turnOver: () => { if (box.hint?.startsWith('UPSTAGED')) delete box.hint; },
    };
  },

  // THE PODIUM (leads), and WITH THE SPEECH (bar three).
  prizePodium(box, density) {
    const once = cues();
    let t = 0;
    const speech = PRIZE.bar >= 2;
    const HEIGHT = { 1: 46, 2: 28, 3: 12 };
    const MOVE = 0.32;
    const AHEAD = BEAT * 2;
    const cols = [0, 1, 2].map((i) => ({ i, x: 0, w: 0, h: 0, rank: 0, next: null, flip: 0, from: 0, moveAt: null }));
    let blocks = null;
    // Each swap: the new order of ranks, left to right. (The last is the cheat.)
    const ORDERS = [[2, 1, 3], [3, 2, 1], [1, 3, 2], [3, 1, 2], [2, 3, 1], [1, 2, 3]];
    const pickOrder = (not) => { let o; do { o = ORDERS[Math.floor(Math.random() * ORDERS.length)]; } while (not && o.every((r, i) => r === not[i])); return o; };
    const SWAPS = speech ? [0.4, 2.3, 3.9, 5.5, 7.1] : [0.4, 2.6, 4.5, 6.4];
    const CHEAT = SWAPS[SWAPS.length - 1] + AHEAD + MOVE + 0.75;
    const MEDALS = speech ? [1.6, 4.6, 7.9] : [1.7, 3.6, 5.5, 7.4];
    const WORDS = speech ? [[2.6, "I'D LIKE"], [5.9, 'TO THANK']] : [];
    let last = null;
    let medals = 0;
    return {
      duration: CHEAT + 2.2,
      update: (dt, bullets) => {
        const step = realDt(dt, density);
        t += step;
        const b = box;
        const floor = b.y + b.h;
        cols.forEach((c, i) => { c.x = b.x + (i * b.w) / 3; c.w = b.w / 3; });
        if (!blocks) { blocks = new Blocks({ cols, floor }); bullets.unshift(blocks); }
        blocks.floor = floor;
        SWAPS.forEach((at, n) => once(t, `s${n}`, at, () => {
          const order = pickOrder(last);
          last = order;
          cols.forEach((c, i) => { c.rank = order[i]; c.next = HEIGHT[order[i]]; c.flip = 0.001; c.moveAt = t + AHEAD; c.from = c.h; });
          sfx('clack');
        }));
        // The cheat: number 1 goes up again.
        once(t, 'cheat', CHEAT, () => {
          const top = cols.find((c) => c.rank === 1);
          top.next = HEIGHT[1] + 17; top.flip = 0.001; top.moveAt = t + AHEAD * 0.9; top.from = top.h;
          cue('windup', 1.2, 0);
          sfx('clack');
        });
        for (const c of cols) {
          if (c.flip > 0) c.flip = c.flip + step / 0.3 >= 1 ? 0 : c.flip + step / 0.3;
          if (c.moveAt !== null && t >= c.moveAt) {
            const k = ease((t - c.moveAt) / MOVE);
            c.h = lerp(c.from, c.next, k);
            if (k >= 1) { c.h = c.next; c.next = null; c.moveAt = null; sfx('thud'); cue(null, 0, 0.14); }
          }
        }
        // A medal swung across over the top of the tallest.
        MEDALS.forEach((at, n) => once(t, `m${n}`, at, () => {
          const py = b.y - 3;
          // (15 Dec: hung over the tallest block, not the middle of the box, so the corner above number 1 is no
          // place to sit the attack out. Over a low block is still clear.)
          const top = cols.find((c) => c.rank === 1);
          const px = clampTo(top ? top.x + top.w / 2 : b.x + b.w / 2, b.x + 20, b.x + b.w - 20);
          bullets.push(new Medal({ px, py, len: floor - HEIGHT[1] - 7 - py, dir: medals++ % 2 ? -1 : 1 }));
          sfx('whoosh');
        }));
        WORDS.forEach(([at, text], n) => once(t, `w${n}`, at, () => {
          bullets.push(new Word({ text, x: b.x + b.w + 2, y: floor - HEIGHT[1] - 13, vx: -44, left: b.x, right: b.x + b.w, warn: 0.3 }));
          sfx('ping');
        }));
        if (t > CHEAT + 1.5) for (const c of cols) c.h = Math.max(0, c.h - step * 90);
      },
    };
  },

  // THE JUDGES' CARDS (leads).
  prizeCards(box, density, { Shot }) {
    const once = cues();
    let t = 0;
    const hard = PRIZE.bar >= 2;
    const ROUND = BEAT * 6;
    const ROUNDS = hard ? 5 : 4; // (14 Dec: a fifth round in bar three; the bot never took a hit from four)
    const stamps = [];
    const SCORES = [[2, 6, 9], [3, 5, 10], [1, 7, 8], [4, 6, 9], [2, 8, 10]];
    return {
      duration: 0.4 + ROUNDS * ROUND + 0.7,
      update: (dt, bullets) => {
        const step = realDt(dt, density);
        t += step;
        const b = box;
        for (let r = 0; r < ROUNDS; r++) {
          once(t, `r${r}`, 0.4 + r * ROUND, () => {
            const scores = [...SCORES[Math.floor(Math.random() * SCORES.length)]].sort(() => Math.random() - 0.5);
            // The last two rounds (and every round but the first, in bar three) it flips one: the best becomes a 1.
            const cheat = hard ? r >= 1 : r >= 2;
            const order = [0, 1, 2].sort((i, j) => scores[i] - scores[j]);
            const finalScores = [...scores];
            let flipped = -1;
            if (cheat) { flipped = order[2]; finalScores[flipped] = 0; }
            const finalOrder = [0, 1, 2].sort((i, j) => finalScores[i] - finalScores[j]);
            const first = cheat ? 1.2 : 1.0;
            const gap = hard ? 0.42 : 0.5;
            finalOrder.forEach((col, k) => {
              const card = new Card({
                x: b.x + (col * b.w) / 3, w: b.w / 3, y: b.y, h: b.h, score: scores[col], life: ROUND - 0.05,
                stampAt: k < 2 ? first + k * gap : null,
                wiggleAt: col === flipped ? 0.2 : null, flipAt: col === flipped ? 0.5 : null, flipTo: col === flipped ? 0 : null,
                bestFirst: col === order[2], bestLast: k === 2, turnAt: cheat ? 0.5 : null,
              });
              bullets.push(card);
              if (k < 2) stamps.push({ at: t + first + k * gap, col });
            });
            if (cheat) cue('windup', 0.9, 0);
            sfx('clack');
          });
        }
        stamps.sort((a, c) => a.at - c.at);
        while (stamps.length && t >= stamps[0].at) {
          const { col } = stamps.shift();
          sfx('thud'); cue(null, 0, 0.22);
          // (15 Dec) Torn corners fly off each stamp along the floor, one each way: don't wait beside it on the boards.
          const x0 = b.x + (col * b.w) / 3; const x1 = x0 + b.w / 3;
          for (const [x, dir] of [[x0 + 2, -1], [x1 - 2, 1]]) {
            if (x < b.x + 4 || x > b.x + b.w - 4) continue;
            bullets.push(new Shot({ x, y: b.y + b.h - 5, vx: dir * 46, vy: -16, gravity: 60, art: 'gpScrap', life: 0.62 }));
          }
        }
      },
    };
  },

  // LAP OF HONOUR (leads).
  prizeLap(box, density, { Shot, rand }) {
    const once = cues();
    let t = 0;
    let cup = null;
    let plate = 1.4;
    let lastCorner = -1;
    const END = 11.6;
    const track = { x: WIDE.x + 9, y: WIDE.y + 11, w: WIDE.w - 18, h: WIDE.h - 24 };
    const PER = 2 * (track.w + track.h);
    // It comes on halfway down the right-hand side (where it's standing), heading clockwise.
    const START = track.w + track.h / 2;
    const STOP_AT = START + PER + PER * 0.62;
    let state = 'wait';
    let stoppedAt = 0;
    const corners = [0, track.w, track.w + track.h, track.w * 2 + track.h];
    return {
      duration: END + 0.5,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        // The box opens out to give it room, and closes again as it leaves.
        const want = t < END - 0.2 ? WIDE : HOME;
        for (const key of ['x', 'y', 'w', 'h']) box[key] += (want[key] - box[key]) * Math.min(1, step * 9);
        PRIZE.lap = t > 0.5 && t < END;
        once(t, 'on', 0.3, () => {
          cup = new Lapper({ track, start: START, ghost: true });
          bullets.unshift(cup);
          sfx('whoosh');
        });
        if (!cup) return;
        if (state === 'wait' && t >= 1.0) { state = 'lap'; cup.ghost = false; cup.speed = 62; sfx('ping'); }
        if (state === 'lap') {
          cup.speed = Math.min(74, cup.speed + step * 8);
          // The twist: it stops dead on the second lap...
          if (cup.s >= STOP_AT) { state = 'stop'; stoppedAt = t; cup.speed = 0; cup.shock = 0.7; sfx('clack'); cue(null, 0, 0.2); }
        } else if (state === 'stop' && t - stoppedAt > 0.7) {
          // ...remembers someone to thank, and goes back the other way.
          state = 'back';
          cup.speed = -88;
        } else if (state === 'back' && t >= END - 0.5) {
          state = 'off';
          cup.done = true;
        }
        if (state === 'lap' || state === 'back') {
          // A name plate flicked inward, every so often: at you, then just past you.
          plate -= step;
          if (plate <= 0) {
            plate = state === 'back' ? 0.45 : 0.6;
            const [x, y] = cup.spot();
            // (14 Dec: two at a time, one at you and one a little to one side; one alone left the whole middle free.)
            const at = Math.atan2(soul.y - y, soul.x - x);
            const side = (Math.random() < 0.5 ? -1 : 1) * rand(0.32, 0.5);
            for (const a of [at, at + side]) bullets.push(new Shot({ x, y, vx: Math.cos(a) * 56, vy: Math.sin(a) * 56, art: 'gpPlate', life: 3 }));
            sfx('clack');
          }
          // At every corner it doffs its lid right across the box, and catches it again.
          const d = ((cup.s % PER) + PER) % PER;
          const near = corners.findIndex((c) => Math.abs(d - c) < 3 || Math.abs(d - c - PER) < 3);
          if (near >= 0 && near !== lastCorner) {
            lastCorner = near;
            const [x, y] = cup.spot(corners[near]);
            const ox = x < WIDE.x + WIDE.w / 2 ? WIDE.x + WIDE.w - 14 : WIDE.x + 14;
            const oy = clampTo(soul.y, WIDE.y + 14, WIDE.y + WIDE.h - 14);
            // (It's moved on by the time the lid comes home: the lid goes to where it will be.)
            const ahead = cup.spot(cup.s + cup.speed * 1.55);
            bullets.push(new Skim({ x1: x, y1: y, x2: ox, y2: oy, x3: ahead[0], y3: ahead[1], warn: 0.5, out: 0.5, hang: 0.1, back: 0.45 }));
            sfx('whoosh');
          } else if (near < 0) lastCorner = -1;
        }
      },
      turnOver: () => { PRIZE.lap = false; Object.assign(box, HOME); },
    };
  },
};
