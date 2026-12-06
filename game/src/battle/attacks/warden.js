import { defineBulletArt } from '../projectiles.js';
import { clamp, shuffleBag } from '../patternTools.js';
import { FONT as HERALD_FONT } from './heralds_echo.js';
import { music, sfx } from '../../audio/music.js';
import { textFile } from '../../engine/textLoader.js';
import { makeSprite } from '../../engine/sprite.js';
import { WARDEN_CRUMBLING_SPRITE, WARDEN_PALETTE } from '../../data/art/warden.js';
import { loomPoint, EYE, drawLightBlade } from '../wardenStage.js';

// The Warden of the Gate's attacks. It's a colossal stone statue of the
// Hero, built by the old city to greet him, so everything it throws is part
// of itself or of the Gate it stands before: its great stone sword, the
// carved garland on its chest and its stone petals, its open hand, the
// prophecy carved into its plinth, and in the end its own falling stone and
// the Gate's.
//
// Its fight has three phases as it breaks (see `phases` in
// src/data/enemies/warden.js):
//   WELCOME    it greets you the way it was built to: the sword, the
//              garland, the open hand, and the prophecy, carved letter by
//              letter and let fall
//   JUDGEMENT  it measures you: lines scan the box with one gap your size
//              (be in it), the box fills with stone round a hero-shaped gap
//              (stand in it), its own outline shelters you from falling
//              stone (stay inside it as it shrinks), and its verdict comes
//              down in great carved letters
//   RUIN       it's coming apart: masonry falls, the Gate's doors topple
//              in, cracks race across the box, and at the last everything
//              at once; and once, near the end, its finale, FINAL
//              JUDGEMENT (wardenFinalJudgement, at the bottom of this file)
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`;
// see dummy.js for the shape. `density` speeds up an attack's own clock, so
// the ones here keep `real` time (time / density) to know when to stop. The
// bullets themselves move in real time.

const WD = {
  k: '#120c1c', // outline
  w: '#c8bce8', // stone, a lit edge
  T: '#9284c0', // stone, lit
  t: '#6e60a2', // stone
  S: '#5a4890', // stone in shadow
  s: '#4a3a7a', // deep shadow
  P: '#e8b4c4', // the garland's flowers (painted, once)
  p: '#c07890',
  G: '#8ab870', // its leaves, and moss
  g: '#4f7a4a',
  Y: '#f0d890', // old gilding
  y: '#c8a050',
};
const STONE = '#6e60a2';
const STONE_LIT = '#9284c0';
const STONE_EDGE = '#c8bce8';
const STONE_DARK = '#4a3a7a';
const OUTLINE = '#120c1c';
const GOLD = '#f0d890';

// --- Its letters ---

// The Herald's Echo's blocky alphabet, and the few more the prophecy needs.
const FONT = {
  ...HERALD_FONT,
  B: ['####.', '#...#', '####.', '#...#', '####.'],
  F: ['#####', '#....', '####.', '#....', '#....'],
  K: ['#...#', '#..#.', '###..', '#..#.', '#...#'],
  P: ['####.', '#...#', '####.', '#....', '#....'],
  U: ['#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'],
};

// A glyph as carved stone: the letter lit, an outline round it, and a
// shadow on its lower right where it's cut deep. `size` scales it up.
function carved(glyph, size = 1) {
  const big = glyph.flatMap((row) => Array(size).fill([...row].flatMap((c) => Array(size).fill(c)).join('')));
  const w = big[0].length + 2;
  const h = big.length + 2;
  const filled = (x, y) => big[y - 1]?.[x - 1] === '#';
  const rows = [];
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      if (filled(x, y)) row += filled(x + 1, y) && filled(x, y + 1) ? 'w' : 'T';
      else if ([[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].some(([dx, dy]) => filled(x + dx, y + dy))) row += 'k';
      else row += '.';
    }
    rows.push(row);
  }
  return rows;
}

for (const [char, glyph] of Object.entries(FONT)) {
  if (char === '!') continue;
  defineBulletArt(`wdLetter${char}`, { frames: [carved(glyph)], palette: WD, radius: 2.6 });
  // Crumbling (the Ruin's): the same, darker, and a chip knocked off.
  const worn = carved(glyph).map((row, y) => (y === 1 ? row.replace(/w/, 'S') : row));
  defineBulletArt(`wdWorn${char}`, { frames: [worn], palette: { ...WD, w: STONE_LIT, T: STONE }, radius: 2.4 });
  // Twice the size, for the verdict.
  defineBulletArt(`wdBig${char}`, { frames: [carved(glyph, 2)], palette: WD, hitbox: { w: 10, h: 10 } });
}
const letterArt = (char, kind = 'Letter') => `wd${kind}${char}`;

// The lines of the prophecy, the way the city carved them. Each comes down
// as a row; the spaces are where you get through.
const PROPHECY = ['WHEN THE', 'LANTERNS BURN', 'A HERO WILL', 'COME DOWN', 'WE WILL KNOW', 'YOUR FACE', 'WELCOME HOME'];
// What it decides about you.
const VERDICTS = ['NO', 'NOT HIM', 'NO NAME', 'NOBODY'];

// --- Art ---

// A stone petal from its garland, tumbling.
defineBulletArt('wdPetal', {
  frames: [['.PP.', 'PPpk', '.pk.'], ['.P..', 'PPp.', 'kpp.'], ['..P.', '.pPP', '.kp.']],
  palette: WD,
  radius: 1.5,
  frameSeconds: 0.14,
});

// A carved flower of the garland, a gold boss in its middle.
defineBulletArt('wdFlower', {
  frames: [['.kPk.', 'kPpPk', 'PpYpP', 'kPpPk', '.kpk.']],
  palette: WD,
  radius: 2.2,
});

// A carved leaf between the flowers.
defineBulletArt('wdLeaf', {
  frames: [['.kk..', 'kGGgk', '.kggk', '..kk.']],
  palette: WD,
  radius: 1.5,
  rotate: true,
});

// A chip of stone, spinning.
defineBulletArt('wdChip', {
  frames: [['.Tk', 'TtS', 'kS.']],
  palette: WD,
  radius: 1.3,
  spin: 7,
});

// Blocks of masonry, small to large, with a carved line or two (the Gate's
// and its own).
defineBulletArt('wdBlockS', {
  frames: [['kkkkkkkk', 'kwTTTTSk', 'kTttttSk', 'kTtsttSk', 'kSSSSSSk', 'kkkkkkkk']],
  palette: WD,
  hitbox: { w: 8, h: 6 },
});
defineBulletArt('wdBlockM', {
  frames: [[
    'kkkkkkkkkkkk',
    'kwTTTTTTTTSk',
    'kTttttttttSk',
    'kTtsssssttSk',
    'kTttttttttSk',
    'kTtttsstttSk',
    'kSSSSSSSSSSk',
    'kkkkkkkkkkkk',
  ]],
  palette: WD,
  hitbox: { w: 12, h: 8 },
});
defineBulletArt('wdBlockL', {
  frames: [[
    'kkkkkkkkkkkkkkkk',
    'kwTTTTTTTTTTTTSk',
    'kTttttttyttttgSk',
    'kTtttttyYytttgSk',
    'kTttttttyttttgSk',
    'kTsssssssssssssk',
    'kTtttttStttttttk',
    'kTtttttStttttttk',
    'kSSSSSSSSSSSSSSk',
    'kkkkkkkkkkkkkkkk',
  ]],
  palette: WD,
  hitbox: { w: 16, h: 10 },
});

// --- Bullets of its own ---

// THE GREAT SWORD, point down. First the column it'll come down blinks,
// then it plunges from above, sticks in the floor of the box (`landed`
// is set as it hits; the attack throws its chips from there), and draws
// back up. The blade hurts all the way
// along while it's moving or stuck.
function plungingSword({ x, box, warn = 0.65, speed = 280, stick = 0.45, length = 64 }) {
  const floor = box.y + box.h - 1;
  return {
    x, y: box.y - 4, vx: 0, vy: 0, dmg: null, grazed: false, age: 0, tip: box.y - 4, landed: 0, rising: false,
    update(dt) {
      this.age += dt;
      if (this.age < warn) return;
      // (vy only says how fast it's going, for anything reading it; it
      // moves by its tip.)
      this.vy = 0;
      if (!this.landed) {
        this.tip = Math.min(floor, this.tip + speed * dt);
        this.vy = speed;
        if (this.tip >= floor) {
          this.landed = this.age;
          this.vy = 0;
        }
      } else if (this.age > this.landed + stick) {
        this.rising = true;
        this.tip -= 150 * dt;
        this.vy = -150;
      }
      this.y = this.tip;
    },
    isGone() { return this.rising && this.tip < box.y - 6; },
    edgeDistance(px, py) {
      if (this.age < warn) return Infinity;
      const dx = Math.max(Math.abs(px - this.x) - 3, 0);
      const dy = Math.max(this.tip - length - py, 0, py - this.tip);
      return Math.hypot(dx, dy);
    },
    draw(ctx) {
      ctx.save();
      if (this.age < warn) {
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.12 : 0.3;
        ctx.fillStyle = STONE_LIT;
        ctx.fillRect(Math.round(this.x) - 4, box.y, 9, box.h);
        ctx.restore();
        return;
      }
      const x = Math.round(this.x);
      const tip = Math.round(this.tip);
      const top = tip - length;
      // The blade: outline, stone, a lit edge down its left, a point.
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(x - 4, top, 9, length - 3);
      ctx.fillRect(x - 3, tip - 4, 7, 3);
      ctx.fillRect(x - 1, tip - 1, 3, 2);
      ctx.fillStyle = STONE;
      ctx.fillRect(x - 3, top, 7, length - 4);
      ctx.fillRect(x - 2, tip - 4, 5, 2);
      ctx.fillRect(x, tip - 2, 1, 2);
      ctx.fillStyle = STONE_EDGE;
      ctx.fillRect(x - 2, top, 1, length - 5);
      ctx.fillStyle = STONE_DARK;
      ctx.fillRect(x + 2, top, 1, length - 5);
      ctx.fillRect(x, top, 1, length - 8);
      // The crossguard, way up at its top.
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(x - 11, top - 4, 23, 5);
      ctx.fillStyle = STONE_LIT;
      ctx.fillRect(x - 10, top - 3, 21, 3);
      // Dust, where it's stuck.
      if (this.landed && !this.rising) {
        const puff = this.age - this.landed;
        ctx.globalAlpha = Math.max(0, 0.6 - puff);
        ctx.fillStyle = STONE_EDGE;
        ctx.fillRect(x - 8 - puff * 20, tip - 3, 4, 2);
        ctx.fillRect(x + 5 + puff * 20, tip - 3, 4, 2);
      }
      ctx.restore();
    },
  };
}

// Its OPEN HAND, held out in welcome: a band across the box blinks, then the
// great stone palm sweeps through it, fingers first. The whole hand hurts.
function sweepingHand({ y, box, from, warn = 0.6, speed = 150, h = 16 }) {
  const way = from === 'left' ? 1 : -1;
  const w = 34;
  const start = way > 0 ? box.x - w : box.x + box.w;
  return {
    x: start, y, dmg: null, grazed: false, age: 0,
    update(dt) {
      this.age += dt;
      if (this.age >= warn) this.x += way * speed * dt;
    },
    isGone() { return this.age > warn && (way > 0 ? this.x > box.x + box.w + 4 : this.x + w < box.x - 4); },
    edgeDistance(px, py) {
      if (this.age < warn) return Infinity;
      const dx = Math.max(this.x - px, 0, px - (this.x + w));
      const dy = Math.max(this.y - h / 2 - py, 0, py - (this.y + h / 2));
      return Math.hypot(dx, dy);
    },
    draw(ctx) {
      ctx.save();
      if (this.age < warn) {
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.12 : 0.3;
        ctx.fillStyle = STONE_LIT;
        ctx.fillRect(box.x, Math.round(this.y - h / 2), box.w, h);
        ctx.restore();
        return;
      }
      const x = Math.round(this.x);
      const top = Math.round(this.y - h / 2);
      // The palm (the wrist trailing), then four fingers reaching ahead,
      // and the thumb along the top.
      const palm = way > 0 ? x : x + 12;
      const fingers = way > 0 ? x + 22 : x;
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(palm - 1, top - 1, 24, h + 2);
      for (let i = 0; i < 4; i++) ctx.fillRect(fingers - 1, top + 2 + i * 3, 14, 4);
      ctx.fillStyle = STONE;
      ctx.fillRect(palm, top, 22, h);
      ctx.fillStyle = STONE_LIT;
      ctx.fillRect(palm, top, 22, 2);
      ctx.fillStyle = STONE;
      for (let i = 0; i < 4; i++) ctx.fillRect(fingers + (way > 0 ? 0 : 1), top + 3 + i * 3, 12 - i, 2);
      ctx.fillStyle = STONE_EDGE;
      for (let i = 0; i < 4; i++) ctx.fillRect(fingers + (way > 0 ? 0 : 1), top + 3 + i * 3, 12 - i, 1);
      // The lines of the palm.
      ctx.fillStyle = STONE_DARK;
      ctx.fillRect(palm + 4, top + 6, 14, 1);
      ctx.fillRect(palm + 6, top + 10, 10, 1);
      ctx.restore();
    },
  };
}

// The GARLAND, swinging like a pendulum from a pin above the box: a chain
// of carved flowers and leaves, `links` of them, each `gap` apart. Only the
// flowers and leaves hurt, not the space between.
// Where it hangs is worked out from its age alone (not from where it was
// last frame), so it swings the same however it's stepped. It blinks for
// `warn` seconds as it's let down before it can hurt.
function swingingGarland({ pivot, length, swing, period, phase, Shot, links = 12, gap = 6, warn = 0.7 }) {
  const parts = Array.from({ length: links }, (_, i) => new Shot({ x: pivot.x, y: pivot.y, art: i % 2 ? 'wdLeaf' : 'wdFlower', harmless: true }));
  const radii = parts.map((_, i) => length - (links - 1 - i) * gap);
  const angleAt = (age) => Math.PI / 2 + Math.sin((age / period) * Math.PI * 2 + phase) * swing;
  let fade = 0;
  return {
    x: pivot.x, y: pivot.y, vx: 0, vy: 0, dmg: null, grazed: false, age: 0, ending: false,
    update(dt) {
      this.age += dt;
      if (this.ending) fade += dt;
      const a = angleAt(this.age);
      parts.forEach((part, i) => {
        part.x = pivot.x + Math.cos(a) * radii[i];
        part.y = pivot.y + Math.sin(a) * radii[i];
        part.angle = a + Math.PI / 2;
        part.age = this.age;
      });
      this.x = pivot.x + Math.cos(a) * length;
      this.y = pivot.y + Math.sin(a) * length;
      // How fast its tip is going (it isn't moved by this, it's only said).
      const turn = Math.cos((this.age / period) * Math.PI * 2 + phase) * swing * (Math.PI * 2 / period);
      this.vx = -Math.sin(a) * length * turn;
      this.vy = Math.cos(a) * length * turn;
    },
    isGone() { return fade > 0.3; },
    edgeDistance(px, py) {
      if (this.ending || this.age < warn) return Infinity;
      const a = angleAt(this.age);
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      let d = Infinity;
      for (let i = 0; i < parts.length; i++) {
        d = Math.min(d, Math.hypot(px - (pivot.x + cx * radii[i]), py - (pivot.y + cy * radii[i])) - parts[i].r);
      }
      return d;
    },
    draw(ctx) {
      ctx.save();
      // Blinks as it's let down, fades once it's done.
      if (this.age < warn) ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.6;
      if (this.ending) ctx.globalAlpha = Math.max(0, 1 - fade / 0.3);
      for (const part of parts) part.draw(ctx);
      ctx.restore();
    },
  };
}

// A HERO-SHAPED GAP: the box fills with stone, all but a figure the shape
// it was carved to greet. First the figure shows in gold and the stone
// blinks where it's coming; then it's solid for `hold`; then it crumbles.
// The figure, in 5-pixel cells: sword up on the left, head, shoulders,
// body, legs.
const HERO_SHAPE = [
  '#.....',
  '#.....',
  '#..##.',
  '#..##.',
  '######',
  '.####.',
  '.####.',
  '.####.',
  '.#..#.',
  '.#..#.',
];
const CELL = 5;
function heroMould({ box, col, row, warn = 1.2, hold = 0.8 }) {
  const cols = box.w / CELL;
  const rows = box.h / CELL;
  const gap = (cx, cy) => HERO_SHAPE[cy - row]?.[cx - col] === '#';
  const solid = [];
  for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) if (!gap(cx, cy)) solid.push({ x: box.x + cx * CELL, y: box.y + cy * CELL });
  return {
    x: box.x + (col + 3) * CELL, y: box.y + (row + 5) * CELL, dmg: null, grazed: false, age: 0,
    update(dt) { this.age += dt; },
    isGone() { return this.age > warn + hold + 0.35; },
    edgeDistance(px, py) {
      if (this.age < warn || this.age > warn + hold) return Infinity;
      // Only the cells near you matter.
      const cx = Math.floor((px - box.x) / CELL);
      const cy = Math.floor((py - box.y) / CELL);
      let best = Infinity;
      for (let y = cy - 2; y <= cy + 2; y++) {
        for (let x = cx - 2; x <= cx + 2; x++) {
          if (x < 0 || y < 0 || x >= cols || y >= rows || gap(x, y)) continue;
          const left = box.x + x * CELL;
          const top = box.y + y * CELL;
          best = Math.min(best, Math.hypot(Math.max(left - px, 0, px - (left + CELL)), Math.max(top - py, 0, py - (top + CELL))));
        }
      }
      return best;
    },
    draw(ctx) {
      ctx.save();
      if (this.age < warn) {
        // Where the stone's coming, blinking; the figure, picked out in gold.
        ctx.globalAlpha = Math.floor(this.age * 8) % 2 ? 0.1 : 0.22;
        ctx.fillStyle = STONE_LIT;
        for (const cell of solid) ctx.fillRect(cell.x, cell.y, CELL, CELL);
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(this.age * 12);
        ctx.fillStyle = GOLD;
        HERO_SHAPE.forEach((line, y) => [...line].forEach((c, x) => {
          if (c !== '#') return;
          const left = box.x + (col + x) * CELL;
          const top = box.y + (row + y) * CELL;
          if (!gap(col + x - 1, row + y)) ctx.fillRect(left, top, 1, CELL);
          if (!gap(col + x + 1, row + y)) ctx.fillRect(left + CELL - 1, top, 1, CELL);
          if (!gap(col + x, row + y - 1)) ctx.fillRect(left, top, CELL, 1);
          if (!gap(col + x, row + y + 1)) ctx.fillRect(left, top + CELL - 1, CELL, 1);
        }));
        ctx.restore();
        return;
      }
      // Solid stone, in courses, then crumbling away.
      const crumble = Math.max(0, this.age - warn - hold) / 0.35;
      ctx.globalAlpha = 1 - crumble;
      for (const cell of solid) {
        const drop = crumble * 10 * (((cell.x * 7 + cell.y * 13) % 5) / 5 + 0.5);
        ctx.fillStyle = STONE;
        ctx.fillRect(cell.x, cell.y + drop, CELL, CELL);
        ctx.fillStyle = (cell.x / CELL + cell.y / CELL) % 2 ? STONE_LIT : STONE_DARK;
        ctx.fillRect(cell.x, cell.y + drop, CELL, 1);
        ctx.fillStyle = OUTLINE;
        ctx.fillRect(cell.x + CELL - 1, cell.y + drop, 1, CELL);
      }
      ctx.restore();
    },
  };
}

// Its OWN OUTLINE: the shape of the Hero it was carved as, drawn in a
// chiselled line that hurts. Inside it, falling stone can't reach you (the
// pattern clears any that falls in). It drifts, and shrinks as it goes.
// Points are round its middle, sword up on the left.
const OUTLINE_SHAPE = [
  [-6, -30], [-2, -30], [-2, -15], [2, -18], [8, -18], [10, -12], [9, -7], [15, -5], [16, 7], [10, 7],
  [10, 26], [3, 26], [3, 13], [-2, 13], [-2, 26], [-9, 26], [-9, 7], [-15, 7], [-15, -5], [-6, -8],
];
function heroOutline({ box, start, swing = 14, period = 3.2, from = 1.15, to = 0.82, seconds = 6.4 }) {
  const middle = { x: box.x + box.w / 2, y: box.y + box.h / 2 - 2 };
  return {
    x: middle.x, y: middle.y, dmg: null, grazed: false, age: 0, scale: from,
    points: [],
    update(dt) {
      this.age += dt;
      this.scale = from + (to - from) * clamp(this.age / seconds, 0, 1);
      this.x = middle.x + Math.sin((this.age / period) * Math.PI * 2 + start) * swing;
      this.y = middle.y;
      this.points = OUTLINE_SHAPE.map(([x, y]) => ({ x: this.x + x * this.scale, y: this.y + y * this.scale }));
    },
    isGone() { return this.age > seconds + 0.5; },
    inside(px, py) {
      let hit = false;
      const pts = this.points;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        if ((pts[i].y > py) !== (pts[j].y > py) && px < ((pts[j].x - pts[i].x) * (py - pts[i].y)) / (pts[j].y - pts[i].y) + pts[i].x) hit = !hit;
      }
      return hit;
    },
    edgeDistance(px, py) {
      if (this.age < 0.6 || this.age > seconds) return Infinity;
      let best = Infinity;
      const pts = this.points;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        const lx = b.x - a.x;
        const ly = b.y - a.y;
        const u = clamp(((px - a.x) * lx + (py - a.y) * ly) / (lx * lx + ly * ly), 0, 1);
        best = Math.min(best, Math.hypot(px - (a.x + lx * u), py - (a.y + ly * u)) - 1);
      }
      return best;
    },
    draw(ctx) {
      if (!this.points.length) return;
      ctx.save();
      if (this.age < 0.6) ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.7;
      if (this.age > seconds) ctx.globalAlpha = Math.max(0, 1 - (this.age - seconds) / 0.5);
      ctx.beginPath();
      this.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(240, 216, 144, 0.08)';
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = STONE_EDGE;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    },
  };
}

// One of the GATE'S DOORS, toppling in. It stands up at one side of the
// box, its hinge at the bottom corner; first the quarter-circle it'll fall
// across blinks, then it tips over and comes down flat along the floor,
// lies there a moment, and breaks up. The whole slab hurts while it falls
// and lies.
function topplingDoor({ box, side, length = 58, thick = 9, warn = 0.8, seconds = 0.55, lie = 0.5 }) {
  // Which side of its hinge line the slab's thickness is on (so it lands
  // lying on the floor, not under it).
  const across = side === 'left' ? -1 : 1;
  const pivot = { x: side === 'left' ? box.x : box.x + box.w, y: box.y + box.h };
  // Angles: standing straight up, then flat along the floor into the box.
  const up = -Math.PI / 2;
  const down = side === 'left' ? 0 : -Math.PI;
  return {
    x: pivot.x, y: pivot.y, dmg: null, grazed: false, age: 0, landed: false,
    angle() {
      const t = clamp((this.age - warn) / seconds, 0, 1);
      // Slow to start, then crashing down.
      return up + (down - up) * t * t;
    },
    update(dt) {
      this.age += dt;
      if (!this.landed && this.age >= warn + seconds) {
        this.landed = true;
      }
    },
    isGone() { return this.age > warn + seconds + lie + 0.3; },
    // The slab is a thick line from the hinge out to `length`, `thick` wide,
    // lying on the inside of the swing.
    edgeDistance(px, py) {
      if (this.age < warn || this.age > warn + seconds + lie) return Infinity;
      const a = this.angle();
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      // The middle line of the slab: off the hinge line by half its
      // thickness, on the side that ends up on top.
      const ox = pivot.x - Math.sin(a) * across * (thick / 2);
      const oy = pivot.y + Math.cos(a) * across * (thick / 2);
      const along = clamp((px - ox) * dx + (py - oy) * dy, 0, length);
      return Math.hypot(px - (ox + dx * along), py - (oy + dy * along)) - thick / 2;
    },
    draw(ctx) {
      ctx.save();
      if (this.age < warn) {
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.1 : 0.25;
        ctx.fillStyle = STONE_LIT;
        ctx.beginPath();
        ctx.moveTo(pivot.x, pivot.y);
        ctx.arc(pivot.x, pivot.y, length, Math.min(up, down), Math.max(up, down));
        ctx.closePath();
        ctx.fill();
        // The door itself, standing, just showing at the edge.
        ctx.globalAlpha = 0.8;
      }
      const a = this.age < warn ? up : this.angle();
      const fade = this.age > warn + seconds + lie ? Math.max(0, 1 - (this.age - warn - seconds - lie) / 0.3) : 1;
      ctx.globalAlpha *= fade;
      ctx.translate(pivot.x, pivot.y);
      ctx.rotate(a);
      // Drawn lying along +x, its thickness to the side that ends up on top.
      const y0 = across < 0 ? -thick : 0;
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, y0 - 1, length + 1, thick + 2);
      ctx.fillStyle = STONE;
      ctx.fillRect(0, y0, length, thick);
      ctx.fillStyle = STONE_LIT;
      ctx.fillRect(0, y0, length, 1);
      // Its carved panels: the figure walking toward the light, worn down
      // to a line of panels and a sun at the top.
      ctx.fillStyle = STONE_DARK;
      for (let x = 4; x < length - 6; x += 12) ctx.fillRect(x, y0 + 2, 9, thick - 4);
      ctx.fillStyle = GOLD;
      ctx.fillRect(length - 5, y0 + Math.floor(thick / 2) - 1, 2, 2);
      ctx.restore();
    },
  };
}

// A CRACK racing across the box: a line from `from`, in `steps` jagged
// legs, each one starting as the last one ends, a hairline first, then
// splitting open. It forks once on the way. Each leg is a Line.
function racingCrack(bullets, Line, rand, { from, angle, legs = 5, leg = 18, delay = 0, warn = 0.45 }) {
  let at = { ...from };
  let a = angle;
  let when = delay;
  const joints = [];
  for (let i = 0; i < legs; i++) {
    a += rand(-0.6, 0.6);
    const length = leg * rand(0.8, 1.2);
    bullets.push(new Line({
      x: at.x, y: at.y, angle: a, length, thickness: 3, warn: warn + when, life: 0.7, grow: 220,
      color: STONE_EDGE, glow: STONE_LIT,
    }));
    when += length / 220;
    at = { x: at.x + Math.cos(a) * length, y: at.y + Math.sin(a) * length };
    joints.push({ ...at, when: warn + when });
    // A fork, off the middle of it.
    if (i === Math.floor(legs / 2)) {
      const fork = a + (Math.random() < 0.5 ? -1 : 1) * rand(0.7, 1.1);
      bullets.push(new Line({
        x: at.x, y: at.y, angle: fork, length: leg * 1.3, thickness: 2, warn: warn + when, life: 0.6, grow: 200,
        color: STONE_EDGE, glow: STONE_LIT,
      }));
    }
  }
  return joints;
}

// A burst of chips off something landing: they fly up and out, and fall.
function chips(bullets, Shot, rand, { x, y, count = 4, spread = 60, up = 60 }) {
  for (let i = 0; i < count; i++) {
    const vx = (i / Math.max(1, count - 1) - 0.5) * 2 * spread + rand(-10, 10);
    bullets.push(new Shot({ x, y, vx, vy: -up * rand(0.6, 1.1), gravity: 160, art: 'wdChip', life: 1.4 }));
  }
}

// Letters laid along a row, starting at x, each `gap` apart. Spaces make no
// bullet. Returns the shots, left to right.
function carve(Shot, text, x, y, gap, extra = {}, kind = 'Letter') {
  const shots = [];
  [...text].forEach((char, i) => {
    if (char === ' ' || !FONT[char]) return;
    shots.push(new Shot({ x: x + i * gap, y, art: letterArt(char, kind), ...extra }));
  });
  return shots;
}

// Lets a carved row fall, one letter after another, left to right (the
// way it's read). Each letter blinks where it is, then drops.
function letFall(shots, { start = 0.7, step = 0.09, speed = 30, gravity = 110 }) {
  shots.forEach((shot, i) => {
    shot.warn = start + i * step;
    shot.vy = speed;
    shot.gravity = gravity;
  });
  return shots;
}

export const WARDEN_ATTACKS = {
  // --- WELCOME ---

  // THE SWORD RAISED IN WELCOME, brought down. Its great stone sword
  // plunges point-first into the box down the column you're in (it blinks
  // first: step aside), sticks in the floor, and sends chips skidding out
  // both ways along it. Then again, and in pairs.
  wardenSword(box, density, { Shot, every, rand }) {
    let real = 0;
    let count = 0;
    // The blades down, waiting to land. (The chips go in from here, as each
    // lands, into the bullets as they are that frame: a list handed to a
    // blade when it was thrown is gone by the time it lands.)
    let swords = [];
    const plunge = every(1.2, 1.35, (bullets, soul) => {
      count++;
      const x = clamp(soul.x + rand(-4, 4), box.x + 6, box.x + box.w - 6);
      const thrown = [plungingSword({ x, box })];
      // Every third, a second blade a little apart: get between, or out.
      if (count % 3 === 0) {
        const other = x < box.x + box.w / 2 ? x + rand(26, 34) : x - rand(26, 34);
        thrown.push(plungingSword({ x: clamp(other, box.x + 6, box.x + box.w - 6), box, warn: 0.85 }));
      }
      swords.push(...thrown);
      bullets.push(...thrown);
    }, { first: 0.15 });
    const landings = (bullets) => {
      for (const sword of swords) {
        if (!sword.landed || sword.chipped) continue;
        sword.chipped = true;
        // Two chips, skidding low along the floor, one each way.
        chips(bullets, Shot, rand, { x: sword.x, y: box.y + box.h - 3, count: 2, spread: 55, up: 30 });
      }
      swords = swords.filter((sword) => !sword.chipped);
    };
    // Stone petals, shaken off the garland every time it moves.
    const petals = every(0.3, 0.42, (bullets) => {
      bullets.push(new Shot({ x: rand(box.x + 4, box.x + box.w - 4), y: box.y - 2, vx: rand(-12, 12), vy: rand(26, 36), art: 'wdPetal' }));
    }, { first: 0.6 });
    return {
      duration: 7.5,
      update: (dt, bullets, soul) => {
        real += dt / density;
        landings(bullets);
        if (real > 6.3) return;
        plunge(dt, bullets, soul);
        petals(dt, bullets);
      },
    };
  },

  // THE GARLAND. The carved garland off its chest comes down into the box
  // in two strands, swinging like bells from pins above it, one against
  // the other. They don't reach the floor: keep low, under them, where the
  // stone petals they shake off come down. (Hung any lower they swept the
  // whole box, with nowhere to be as they crossed.)
  wardenGarland(box, density, { Shot, every, rand }) {
    let real = 0;
    let strands = [];
    const left = Math.random() < 0.5;
    const hang = (bullets) => {
      strands = [
        swingingGarland({ pivot: { x: box.x + box.w * 0.3, y: box.y - 26 }, length: 82, swing: 0.62, period: 2.3, phase: left ? 0 : Math.PI, Shot, links: 12 }),
        swingingGarland({ pivot: { x: box.x + box.w * 0.7, y: box.y - 26 }, length: 74, swing: 0.7, period: 2.3, phase: left ? Math.PI : 0, Shot, links: 10 }),
      ];
      bullets.push(...strands);
    };
    const petals = every(0.22, 0.32, (bullets) => {
      const strand = strands[Math.floor(rand(0, strands.length))];
      if (!strand || strand.ending) return;
      bullets.push(new Shot({ x: strand.x, y: strand.y, vx: rand(-20, 20), vy: rand(20, 34), art: 'wdPetal', gravity: 20 }));
    }, { first: 0.8 });
    return {
      duration: 7.2,
      update: (dt, bullets) => {
        real += dt / density;
        if (!strands.length) hang(bullets);
        if (real > 6.6) {
          for (const strand of strands) strand.ending = true;
          return;
        }
        petals(dt, bullets);
      },
    };
  },

  // THE PROPHECY, carved on its plinth: it reads it out to you, and each
  // line is carved across the top of the box, letter by letter, then let
  // fall in the order it's read. The spaces between the words, and the
  // ends of the shorter lines, are where you get through.
  wardenProphecy(box, density, { Shot, every, rand }) {
    let real = 0;
    let line = Math.floor(rand(0, PROPHECY.length));
    const gap = 6;
    const row = every(1.25, 1.35, (bullets) => {
      const text = PROPHECY[line++ % PROPHECY.length];
      const width = (text.length - 1) * gap;
      const start = box.x + 4 + rand(0, Math.max(0, box.w - 8 - width));
      bullets.push(...letFall(carve(Shot, text, start, box.y + 4, gap), { start: 0.6, step: 0.07, speed: 34, gravity: 90 }));
    }, { first: 0.1 });
    return {
      duration: 7.4,
      update: (dt, bullets) => {
        real += dt / density;
        if (real < 6) row(dt, bullets);
      },
    };
  },

  // THE OPEN HAND. It holds out its great stone hand to welcome you in, and
  // the palm sweeps across the box at your height (the band blinks first:
  // get above it or below it), from one side, then the other. Each pass
  // knocks a few petals loose from its sleeve.
  wardenHand(box, density, { Shot, every, rand }) {
    let real = 0;
    let from = Math.random() < 0.5 ? 'left' : 'right';
    const sweep = every(1.05, 1.2, (bullets, soul) => {
      from = from === 'left' ? 'right' : 'left';
      const y = clamp(soul.y + rand(-3, 3), box.y + 9, box.y + box.h - 9);
      bullets.push(sweepingHand({ y, box, from }));
      for (let i = 0; i < 3; i++) {
        bullets.push(new Shot({
          x: from === 'left' ? box.x + 3 : box.x + box.w - 3, y: y + rand(-6, 6),
          vx: (from === 'left' ? 1 : -1) * rand(36, 50), vy: rand(-18, 18), warn: 0.6 + i * 0.12, art: 'wdPetal',
        }));
      }
    }, { first: 0.15 });
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real < 6.2) sweep(dt, bullets, soul);
      },
    };
  },

  // --- JUDGEMENT ---

  // MEASURED. It measures you: a carved rule scans down the box, then
  // across it, then down again, faster each time, and each has one notch
  // in it the width of the Hero. Be in the notch when it passes. It
  // dashes where it'll be first.
  wardenMeasure(box, density, { Line, every, rand }) {
    let real = 0;
    let scans = 0;
    const rule = (bullets, soul) => {
      const across = scans % 2 === 1;
      const speed = 48 + scans * 3;
      scans++;
      const notch = 14;
      // The notch, near where you are (it measures YOU), but not on you.
      const span = across ? box.h : box.w;
      const you = across ? soul.y - box.y : soul.x - box.x;
      const at = clamp(you + rand(-24, 24), notch / 2 + 4, span - notch / 2 - 4);
      const pieces = [[0, at - notch / 2], [at + notch / 2, span]];
      const life = (across ? box.w : box.h) / speed + 0.1;
      // It starts outside the box, so its blinking warning slides in ahead of it
      // and it's solid as it crosses the edge (about: the attack's speed
      // scales it a little).
      const back = 0.45 * speed * 1.2;
      for (const [a, b] of pieces) {
        if (b - a < 1) continue;
        bullets.push(new Line(across
          ? { x: box.x - back, y: box.y + a, angle: Math.PI / 2, length: b - a, vx: speed, warn: 0.45, life, thickness: 3, color: GOLD, glow: '#c8a050' }
          : { x: box.x + a, y: box.y - back, angle: 0, length: b - a, vy: speed, warn: 0.45, life, thickness: 3, color: GOLD, glow: '#c8a050' }));
      }
    };
    const scan = every(1.3, 1.4, rule, { first: 0.1 });
    return {
      duration: 7.2,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real < 5.6) scan(dt, bullets, soul);
      },
    };
  },

  // THE HERO-SHAPED GAP. The box fills with stone, all but a figure the
  // shape of the Hero (sword up, head, shoulders, legs), picked out in gold
  // first: get in it before the stone comes down. Then it crumbles, and
  // the next figure is somewhere else. Chips skitter in through the gap's
  // edges between times.
  wardenMould(box, density, { Shot, every, rand }) {
    let real = 0;
    let last = -1;
    const cols = box.w / CELL;
    const rows = box.h / CELL;
    // One figure at a time (two at once would leave nowhere to stand), so
    // these go by the clock, not the attack's speed.
    let nextAt = 0.1;
    const place = (bullets, soul) => {
      // Somewhere you'll have to move to, but can reach.
      let col;
      let row;
      for (let tries = 0; tries < 10; tries++) {
        col = Math.floor(rand(1, cols - HERO_SHAPE[0].length - 1));
        row = Math.floor(rand(1, rows - HERO_SHAPE.length - 1));
        const mx = box.x + (col + 3) * CELL;
        const my = box.y + (row + 5) * CELL;
        const far = Math.hypot(mx - soul.x, my - soul.y);
        if (far > 16 && far < 48 && col !== last) break;
      }
      last = col;
      bullets.push(heroMould({ box, col, row, warn: 1.1, hold: 0.75 }));
    };
    const skitter = every(0.55, 0.7, (bullets, soul) => {
      const fromLeft = Math.random() < 0.5;
      bullets.push(new Shot({
        x: fromLeft ? box.x - 2 : box.x + box.w + 2, y: clamp(soul.y + rand(-20, 20), box.y + 4, box.y + box.h - 4),
        vx: fromLeft ? 48 : -48, vy: 0, art: 'wdChip', warn: 0.2,
      }));
    }, { first: 1.6 });
    return {
      duration: 6.8,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real >= nextAt && real < 4.5) {
          nextAt += 2.05;
          place(bullets, soul);
        }
        if (real < 6.2) skitter(dt, bullets, soul);
      },
    };
  },

  // COMPARED. It holds you up against its own shape: the outline of the
  // Hero it was carved as, chiselled into the box. Stone falls everywhere
  // but inside it, so stay in, without touching its edge, as it drifts
  // side to side, and shrinks. (You don't fit. Try anyway.)
  wardenCompare(box, density, { Shot, every, rand }) {
    let real = 0;
    let shape = null;
    const rain = every(0.075, 0.1, (bullets) => {
      const x = rand(box.x + 2, box.x + box.w - 2);
      if (shape?.inside(x, box.y + 2)) return;
      const chip = new Shot({ x, y: box.y - 2, vy: rand(50, 62), art: Math.random() < 0.3 ? 'wdPetal' : 'wdChip' });
      // Anything falling into the outline is gone: it's the Hero's place.
      const move = chip.update.bind(chip);
      chip.update = (step, area) => {
        move(step, area);
        if (shape && shape.age < shape.seconds && shape.inside(chip.x, chip.y)) chip.spent = true;
      };
      bullets.push(chip);
    }, { first: 0.9 });
    return {
      duration: 7.4,
      update: (dt, bullets) => {
        real += dt / density;
        if (!shape) {
          shape = heroOutline({ box, start: Math.random() < 0.5 ? 0 : Math.PI });
          shape.seconds = 6.4;
          bullets.push(shape);
        }
        if (real < 6.2) rain(dt, bullets);
      },
    };
  },

  // THE VERDICT. It tells you what it's decided, in great carved letters
  // (NO. NOT HIM. NO NAME. NOBODY.): each word blinks across the top of
  // the box, then its letters slam down one after another and burst into
  // chips along the floor. Get between them.
  wardenVerdict(box, density, { Shot, every, rand }) {
    let real = 0;
    let word = 0;
    const falling = [];
    const say = every(1.6, 1.75, (bullets) => {
      const text = VERDICTS[word++ % VERDICTS.length];
      const gap = 11;
      const width = (text.length - 1) * gap;
      const start = box.x + 7 + rand(0, Math.max(0, box.w - 14 - width));
      const shots = carve(Shot, text, start, box.y + 7, gap, {}, 'Big');
      letFall(shots, { start: 0.7, step: 0.16, speed: 60, gravity: 260 });
      bullets.push(...shots);
      falling.push(...shots);
    }, { first: 0.1 });
    return {
      duration: 7.4,
      update: (dt, bullets) => {
        real += dt / density;
        if (real < 6.3) say(dt, bullets);
        // A letter that hits the floor breaks.
        for (const letter of falling) {
          if (letter.spent || letter.y < box.y + box.h - 6) continue;
          letter.spent = true;
          chips(bullets, Shot, rand, { x: letter.x, y: box.y + box.h - 4, count: 3, spread: 50, up: 40 });
        }
        for (let i = falling.length - 1; i >= 0; i--) if (falling[i].spent) falling.splice(i, 1);
      },
    };
  },

  // --- RUIN ---

  // FALLING MASONRY. It's coming apart: blocks of it, small and great, shake
  // loose from above (they blink at the top of the box first), fall, and
  // break into chips where they land.
  wardenMasonry(box, density, { Shot, every, rand, spreadAcross }) {
    let real = 0;
    const falling = [];
    const nextX = spreadAcross(box.x + 8, box.x + box.w - 8, 5);
    const drop = every(0.42, 0.55, (bullets, soul) => {
      const size = Math.random();
      const art = size < 0.45 ? 'wdBlockS' : size < 0.85 ? 'wdBlockM' : 'wdBlockL';
      // Now and then one right over you.
      const x = Math.random() < 0.3 ? clamp(soul.x, box.x + 8, box.x + box.w - 8) : nextX();
      const block = new Shot({ x, y: box.y + 4, vy: 10, gravity: 190, warn: 0.5, art });
      bullets.push(block);
      falling.push(block);
    }, { first: 0.1 });
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        if (real < 6.4) drop(dt, bullets, soul);
        for (const block of falling) {
          if (block.spent || block.y < box.y + box.h - 5) continue;
          block.spent = true;
          chips(bullets, Shot, rand, { x: block.x, y: box.y + box.h - 4, count: block.artName === 'wdBlockL' ? 5 : 3, spread: 45, up: 55 });
        }
        for (let i = falling.length - 1; i >= 0; i--) if (falling[i].spent) falling.splice(i, 1);
      },
    };
  },

  // THE GATE COMES DOWN. The Gate's great doors topple in, one from each
  // side, hinged at the floor's corners: the quarter of the box each will
  // fall across blinks first (be further off than it's tall), then it
  // crashes down flat and breaks up. Between doors, stones of the arch
  // fall in the middle.
  wardenGate(box, density, { Shot, every, rand }) {
    let real = 0;
    const side = shuffleBag(['left', 'right']);
    let count = 0;
    // The doors down, waiting to land: their chips go in from update, into
    // the bullets as they are that frame.
    let doors = [];
    const landings = (bullets) => {
      for (const door of doors) {
        if (!door.landed || door.chipped) continue;
        door.chipped = true;
        for (let i = 0; i < 3; i++) chips(bullets, Shot, rand, { x: door.x + (door.x < box.x + box.w / 2 ? 1 : -1) * (12 + i * 18), y: box.y + box.h - 5, count: 2, spread: 30, up: 50 });
      }
      doors = doors.filter((door) => !door.chipped);
    };
    const topple = every(1.7, 1.85, (bullets) => {
      count++;
      const thrown = count % 3 === 0
        // Both at once, shorter: the middle top is the only safe place.
        ? [topplingDoor({ box, side: 'left', length: 46 }), topplingDoor({ box, side: 'right', length: 46 })]
        : [topplingDoor({ box, side: side(), length: 60 })];
      doors.push(...thrown);
      bullets.push(...thrown);
    }, { first: 0.1 });
    const arch = every(0.7, 0.85, (bullets) => {
      bullets.push(new Shot({ x: rand(box.x + 24, box.x + box.w - 24), y: box.y + 4, vy: 10, gravity: 170, warn: 0.45, art: 'wdBlockS' }));
    }, { first: 1.0 });
    return {
      duration: 7.6,
      update: (dt, bullets) => {
        real += dt / density;
        landings(bullets);
        if (real < 6.2) topple(dt, bullets);
        if (real < 6.4) arch(dt, bullets);
      },
    };
  },

  // CRACKS. Cracks race across the box from its edges, splitting as they
  // go: each shows as a hairline first, then splits open behind its tip.
  // Where a crack turns, a chip jumps out of it.
  wardenCracks(box, density, { Shot, Line, every, rand, edgePoint }) {
    let real = 0;
    let joints = [];
    let t = 0;
    const sides = shuffleBag(['top', 'left', 'right', 'bottom']);
    const crack = every(0.8, 0.95, (bullets, soul) => {
      const start = edgePoint(box, sides(), -1);
      const angle = Math.atan2(soul.y - start.y, soul.x - start.x) + rand(-0.35, 0.35);
      const found = racingCrack(bullets, Line, rand, { from: start, angle, legs: 5, leg: 17 });
      joints.push(...found.map((joint) => ({ ...joint, when: t + joint.when * density })));
    }, { first: 0.1 });
    return {
      duration: 7.4,
      update: (dt, bullets, soul) => {
        t += dt;
        real += dt / density;
        if (real < 6.2) crack(dt, bullets, soul);
        for (const joint of joints) {
          if (t < joint.when) continue;
          joint.done = true;
          if (joint.x < box.x || joint.x > box.x + box.w || joint.y < box.y || joint.y > box.y + box.h) continue;
          if (Math.hypot(joint.x - soul.x, joint.y - soul.y) < 10) continue;
          const a = rand(0, Math.PI * 2);
          bullets.push(new Shot({ x: joint.x, y: joint.y, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, art: 'wdChip', life: 1.6 }));
        }
        joints = joints.filter((joint) => !joint.done);
      },
    };
  },

  // THE LAST WELCOME. Everything it has left, at once, each thinned so
  // there's always a way: the snapped blade still comes down, the stone
  // falls, cracks run, and the prophecy, worn now, falls apart a line at
  // a time.
  wardenLastWelcome(box, density, { Shot, Line, every, rand, edgePoint }) {
    let real = 0;
    let line = Math.floor(rand(0, PROPHECY.length));
    const falling = [];
    // The blade's chips go in from update as it lands, into the bullets as
    // they are that frame.
    let swords = [];
    const plunge = every(2.0, 2.2, (bullets, soul) => {
      const sword = plungingSword({ x: clamp(soul.x, box.x + 6, box.x + box.w - 6), box, length: 34 });
      swords.push(sword);
      bullets.push(sword);
    }, { first: 0.2 });
    const words = every(2.1, 2.3, (bullets) => {
      const text = PROPHECY[line++ % PROPHECY.length];
      const width = (text.length - 1) * 6;
      const start = box.x + 4 + rand(0, Math.max(0, box.w - 8 - width));
      bullets.push(...letFall(carve(Shot, text, start, box.y + 4, 6, {}, 'Worn'), { start: 0.6, step: 0.06, speed: 30, gravity: 100 }));
    }, { first: 1.0 });
    const drop = every(0.9, 1.05, (bullets) => {
      const block = new Shot({ x: rand(box.x + 8, box.x + box.w - 8), y: box.y + 4, vy: 10, gravity: 180, warn: 0.5, art: Math.random() < 0.6 ? 'wdBlockS' : 'wdBlockM' });
      bullets.push(block);
      falling.push(block);
    }, { first: 0.6 });
    const crack = every(2.4, 2.6, (bullets, soul) => {
      const start = edgePoint(box, Math.random() < 0.5 ? 'left' : 'right', -1);
      racingCrack(bullets, Line, rand, { from: start, angle: Math.atan2(soul.y - start.y, soul.x - start.x), legs: 4, leg: 17 });
    }, { first: 1.6 });
    return {
      duration: 8.4,
      update: (dt, bullets, soul) => {
        real += dt / density;
        for (const sword of swords) {
          if (!sword.landed || sword.chipped) continue;
          sword.chipped = true;
          chips(bullets, Shot, rand, { x: sword.x, y: box.y + box.h - 3, count: 2, spread: 50, up: 30 });
        }
        swords = swords.filter((sword) => !sword.chipped);
        if (real < 7.4) {
          plunge(dt, bullets, soul);
          words(dt, bullets);
          drop(dt, bullets);
          crack(dt, bullets, soul);
        }
        for (const block of falling) {
          if (block.spent || block.y < box.y + box.h - 5) continue;
          block.spent = true;
          chips(bullets, Shot, rand, { x: block.x, y: box.y + box.h - 4, count: 3, spread: 40, up: 50 });
        }
        for (let i = falling.length - 1; i >= 0; i--) if (falling[i].spent) falling.splice(i, 1);
      },
    };
  },
};

// --- FINAL JUDGEMENT (its finale, once, near the end of the Ruin) ---
// (draft, 22 November 2026; reworked the same day so it plays as the end)
//
// The Ruin phase's `finale` in src/data/enemies/warden.js: once, when it's
// nearly broken, it gives everything it was made for in one go. Its stage
// (src/battle/wardenStage.js) follows `box.tear.warden`, written every frame
// here: the room goes dark, the statue looms over the box with gold light in
// every crack, and a blade of light grows out of its snapped hilt.
//
//   THE OPENING   its song cuts out for a breath; it looms up and says it
//                 ([finale foe]); then the song slams back in at RUIN (E,
//                 the whole band), a gold flash, FINAL JUDGEMENT across the
//                 stage, and the box breaks out wide and see-through.
//   I.  THE SWORD its blade of light comes down on you, column after
//                 column, then in pairs and threes; it swings it flat across
//                 the box; and then, at the box's heart (the middle blinks
//                 gold), it PLANTS it, point in the floor. Chips ring out.
//   II. WALK THE WORDS the sword goes down through the floor and the floor
//                 falls away into the dark. All that's left is the prophecy,
//                 carved in great gilded letters on carved rules, cracks
//                 joining one line to the next, and your SHADOW can only walk
//                 along the carving, turning where strokes meet. WHEN THE,
//                 then A HERO below it (cracks down to it), and the line you
//                 came from crumbles away in the order it's read; from then
//                 on every stone you step off crumbles behind you, and one
//                 you stand on too long gives way. COME DOWN where WHEN THE
//                 was; its eye's light down the rule you're on; and at the
//                 last NOBODY above and HERO below, NOBODY crumbling as fast
//                 as you can read it, HERO the last word left. Stones come
//                 down your column all the while. Fall, and you're hurt and
//                 caught on the nearest stone still standing.
//   III. THE FALL the floor is rubble again; the Gate comes down in courses of stone,
//                 each with one gap; twice its great open HAND, the one it
//                 held out in welcome for a hundred years, comes down flat on
//                 the box, fingers spread (the gaps between them are the only
//                 room); and then the statue falls on you face first: its
//                 great stone face fills the box, the crack down it glowing,
//                 and it splits along that crack. Be in it.
//   THE LAST JUDGEMENT the blade of light, all it has left: three great
//                 strokes at you, each ringing out in chips, the last
//                 shattering into shards of light. A white flash; the light
//                 goes out of it; its eye goes dark, and it staggers.
//
// About 44 seconds. Every piece warns before it can hurt, and hits harder
// than its usual 34 (FJ_DAMAGE, about 1.2 times). It keeps its own time (`keepsTime`):
// grazing doesn't cut it short.
const FJ_DAMAGE = 41;
// The box, torn out to the whole stage, edge to edge (from 80 x 80), the
// statue and the room showing through it (wardenStage.js).
const FJ_WIDE = { x: 3, y: 3, w: 314, h: 158 };
const FJ = {
  slam: 0.45,
  plunges: [
    { at: 2.4 }, { at: 2.95 }, { at: 3.5 }, { at: 4.05, n: 2 }, { at: 4.7, n: 3 }, { at: 5.3, n: 2 },
    { at: 6.9 }, { at: 7.5, n: 3 }, { at: 8.3, n: 3 }, { at: 9.7, n: 3 },
  ],
  sweeps: [{ at: 5.8 }, { at: 6.6 }, { at: 8.6, n: 2 }],
  plant: 10.3,
  // WALK THE WORDS: the floor falls away at `at`; the carving's back to
  // floor at `end`. (Its own script, in seconds from `at`, is in WALK.)
  // (draft, 23 Nov 2026: from here on everything is 0.65 s later than it was, so the floor
  // falls away on bar 9 of RUIN, its second phrase, and the walk ends as the ladder (F) begins.)
  walk: { at: 13.25, end: 26.05 },
  // (Nothing falls while its hand lies on the box: the stone is all done
  // landing before each hand comes down.)
  courses: [{ at: 26.45, gap: 26 }, { at: 27.65, gap: 24, twice: true }, { at: 31.55, gap: 22 }],
  big: [27.05, 32.15],
  palms: [{ at: 29.25, warn: 1.1 }, { at: 32.65, warn: 1.0 }],
  face: { at: 34.65, warn: 1.35, hold: 0.55 },
  // (The last shatters on the downbeat of bar 3 of A3, the tune come home.)
  strokes: [{ at: 37.55, warn: 1.15 }, { at: 39.25, warn: 1.0 }, { at: 40.62, warn: 1.1, last: true }],
  end: 44.65,
};
// The walk, step by step (seconds from the floor falling away). `carve`
// a line of the prophecy into a slot (it's solid half a second later),
// `join` two carved lines with cracks, `fall` a line away in the order it's
// read (`step` apart), `beam` its eye's light down a line's rule.
const WALK = [
  { at: 0, carve: 'WHEN THE', slot: 'mid' },
  { at: 2.4, carve: 'A HERO', slot: 'low', join: ['mid', 'low'] },
  // From here, every stone you step off crumbles behind you.
  { at: 2.9, behind: true },
  { at: 3.8, fall: 'mid', step: 0.25 },
  { at: 5.0, beam: 'low' },
  { at: 6.0, carve: 'COME DOWN', slot: 'mid', join: ['mid', 'low'] },
  { at: 6.9, beam: 'eye' },
  { at: 8.6, beam: 'mid' },
  { at: 7.8, fall: 'low', step: 0.22 },
  { at: 9.2, carve: 'NOBODY', slot: 'top', join: ['top', 'mid'] },
  { at: 9.2, carve: 'HERO', slot: 'low', join: ['mid', 'low'] },
  { at: 10.4, fall: 'mid', step: 0.2 },
  { at: 11.0, beam: 'eye' },
  // NOBODY falls; HERO is the last word standing.
  { at: 11.6, fall: 'top', step: 0.15 },
  { at: 12.0, beam: 'low' },
];
// Stones dropped down your column while you walk: from `at`, `every`.
const WALK_STONES = [{ at: 1.2, every: 1.1 }, { at: 5.6, every: 0.8 }, { at: 9.2, every: 0.6 }];


// A shard of its blade of light.
defineBulletArt('wdShard', {
  frames: [['..k..', '.kwk.', 'kwYyk', '.kyk.', '..k..']],
  palette: { k: '#6a4a10', w: '#fff8e0', Y: '#f0d890', y: '#c8a050' },
  radius: 1.8,
  spin: 6,
});

// --- Its blade of light, in the box ---
// Point down, from above the box: its column blinks gold, then it comes down
// to `target` (the floor, or the box's heart for the plant), sticks there
// `stick` seconds (forever, for the plant, till `snapped`), and draws back
// up. Only the blade hurts, from its point up. It moves itself (`drives`),
// as a function of its own age, so the check bot can read it ahead.
function lightBlade({ box, x, half = 3, warn = 0.6, speed = 320, target = null, stick = 0.4, snapWarn = Infinity }) {
  const floor = box.y + box.h - 1;
  return {
    x, y: box.y - 4, vx: 0, vy: 0, dmg: null, grazed: false, age: 0, drives: true,
    tip: box.y - 4, target: target ?? floor, landed: 0, rising: false, snapped: false,
    half, warn, speed, stick, snapWarn, top: box.y,
    update(dt) {
      this.age += dt;
      if (this.age < this.warn) return;
      if (!this.landed) {
        this.tip = Math.min(this.target, this.tip + this.speed * dt);
        if (this.tip >= this.target) this.landed = this.age;
      } else if (this.age > this.landed + this.stick) {
        this.rising = true;
        this.tip -= 240 * dt;
      }
      this.y = this.tip;
    },
    isGone() { return this.snapped || (this.rising && this.tip < this.top - 6); },
    edgeDistance(px, py) {
      if (this.age < this.warn || this.snapped) return Infinity;
      const dx = Math.max(Math.abs(px - this.x) - this.half, 0);
      const dy = Math.max(this.tip - 240 - py, 0, py - this.tip);
      return Math.hypot(dx, dy);
    },
    draw(ctx) {
      ctx.save();
      if (this.age < this.warn) {
        // Where it'll come down: its column, blinking gold, to its point.
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.14 : 0.36;
        ctx.fillStyle = GOLD;
        ctx.fillRect(Math.round(this.x - this.half - 1), this.top, Math.round(this.half * 2 + 3), Math.round(this.target - this.top + 1));
        ctx.restore();
        return;
      }
      const shaking = this.age >= this.snapWarn;
      if (shaking) {
        // About to snap: it trembles, and the floor under its point blinks.
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.14 : 0.36;
        ctx.fillStyle = STONE_LIT;
        ctx.fillRect(Math.round(this.x - this.half - 1), Math.round(this.tip), Math.round(this.half * 2 + 3), Math.round(floor - this.tip + 1));
        ctx.globalAlpha = 1;
      }
      const x = this.x + (shaking ? Math.sin(this.age * 70) : 0);
      drawLightBlade(ctx, x, this.top - 20, this.tip, this.half, 0.85 + 0.15 * Math.sin(this.age * 30));
      if (this.landed && !this.rising) {
        // Its point in the floor: a starburst of cracks.
        const k = this.age - this.landed;
        ctx.globalAlpha = Math.max(0.35, 1 - k * 2);
        ctx.fillStyle = OUTLINE;
        ctx.fillRect(Math.round(x - this.half - 6), Math.round(this.tip), this.half * 2 + 13, 1);
        ctx.fillStyle = GOLD;
        ctx.fillRect(Math.round(x - this.half - 4), Math.round(this.tip) - 1, this.half * 2 + 9, 1);
      }
      ctx.restore();
    },
  };
}

// Its blade of light swung flat: it comes in point first from the statue's
// side (the right) along a band of the box (which blinks first) and goes
// right across it.
function flatBlade({ box, y, warn = 0.7, speed = 290, half = 3, length = 96 }) {
  return {
    x: box.x + box.w + 4, y, vx: 0, vy: 0, dmg: null, grazed: false, age: 0, drives: true,
    warn, speed, half, length, left: box.x, right: box.x + box.w,
    get tipX() { return this.right + 4 - Math.max(0, this.age - this.warn) * this.speed; },
    update(dt) { this.age += dt; this.x = this.tipX; },
    isGone() { return this.age > this.warn && this.tipX + this.length < this.left - 4; },
    edgeDistance(px, py) {
      if (this.age < this.warn) return Infinity;
      const tip = this.tipX;
      const dx = Math.max(tip - px, 0, px - (tip + this.length));
      const dy = Math.max(Math.abs(py - this.y) - this.half, 0);
      return Math.hypot(dx, dy);
    },
    draw(ctx) {
      ctx.save();
      if (this.age < this.warn) {
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.14 : 0.36;
        ctx.fillStyle = GOLD;
        ctx.fillRect(this.left, Math.round(this.y - this.half - 1), this.right - this.left, this.half * 2 + 3);
        ctx.restore();
        return;
      }
      // (The blade, turned on its side: drawn point down, rotated.)
      const tip = this.tipX;
      ctx.translate(Math.round(tip), Math.round(this.y));
      ctx.rotate(Math.PI / 2);
      drawLightBlade(ctx, 0, -this.length, 0, this.half);
      ctx.restore();
    },
  };
}

// --- WALK THE WORDS ---
// The floor of the box falls away into the dark, and all that's left to
// stand on is the prophecy, carved in great letters, each line on its own
// carved rule, and cracks joining one line to the next. Your SHADOW can only
// walk along the carving: along the strokes of the letters, the rules and
// the cracks, turning where they meet (hold the way you want to go, and it
// turns at the next place it can). Lines are carved ahead of you and crumble
// away in the order they're read; once it starts, every stone you step off
// crumbles behind you, and a stone you stand on too long gives way. Fall,
// and you're hurt and caught on the nearest stone still standing.
//
// All on a grid of WALK_CELL-pixel stones over the whole stage. Each stone:
// { born, crumbleAt, kind ('letter', 'rule' or 'crack') }. It's solid from
// `born`, shakes from `crumbleAt` for WALK_CRUMBLE, then it's gone.
const WALK_CELL = 6;
const WALK_CRUMBLE = 0.7;
const WALK_SPEED = 72;
// The three places a line can be carved: its letters' top row (5 rows of
// letters, then its rule under them).
const WALK_SLOTS = { top: 1, mid: 9, low: 17 };

function makeWalk(box) {
  const cols = Math.floor(box.w / WALK_CELL);
  const rows = Math.floor(box.h / WALK_CELL);
  const ox = box.x + Math.floor((box.w - cols * WALK_CELL) / 2);
  const oy = box.y + Math.floor((box.h - rows * WALK_CELL) / 2);
  const stones = new Map();
  const key = (c, r) => `${c},${r}`;
  const walk = {
    cols, rows, ox, oy, stones, t: 0, lines: [],
    centre: (c, r) => ({ x: ox + (c + 0.5) * WALK_CELL, y: oy + (r + 0.5) * WALK_CELL }),
    cellOf: (x, y) => ({ c: Math.floor((x - ox) / WALK_CELL), r: Math.floor((y - oy) / WALK_CELL) }),
    solid(c, r, t = walk.t) {
      const s = stones.get(key(c, r));
      return Boolean(s) && t >= s.born && (s.crumbleAt === undefined || t < s.crumbleAt + WALK_CRUMBLE);
    },
    lay(c, r, born, kind) {
      if (c < 1 || r < 0 || c >= cols - 1 || r >= rows) return;
      const s = stones.get(key(c, r));
      // (A stone carved again while it's still there is mended, and stays
      // as it is, so nobody on it falls; one that has fallen is new stone.)
      if (s && walk.solid(c, r)) {
        if (s.crumbleAt !== undefined) delete s.crumbleAt;
        if (kind === 'letter') s.kind = kind;
        return;
      }
      if (s && s.crumbleAt === undefined) return;
      stones.set(key(c, r), { c, r, born, kind });
    },
    crumble(c, r, at) {
      const s = stones.get(key(c, r));
      if (s && (s.crumbleAt === undefined || s.crumbleAt > at)) s.crumbleAt = at;
    },
    // A line of the prophecy, carved centred in a slot: its letters (and
    // two stones' width for a space), its rule under them, and which
    // columns are free between its letters, for cracks to come up through.
    carve(text, slot, born) {
      const top = WALK_SLOTS[slot];
      const width = [...text].reduce((w, ch) => w + (ch === ' ' ? 2 : 6), 0) - 1;
      const start = Math.floor((cols - width) / 2);
      const line = { text, slot, top, rule: top + 5, from: start - 1, to: start + width, letters: [], gaps: [] };
      let c = start;
      for (const ch of text) {
        if (ch === ' ') { line.gaps.push(c, c + 1); c += 2; continue; }
        const cells = [];
        FONT[ch].forEach((row, dy) => [...row].forEach((f, dx) => {
          if (f !== '#') return;
          walk.lay(c + dx, top + dy, born, 'letter');
          cells.push([c + dx, top + dy]);
        }));
        line.letters.push(cells);
        line.gaps.push(c + 5);
        c += 6;
      }
      line.gaps.pop();
      for (let x = line.from; x <= line.to; x++) walk.lay(x, line.rule, born, 'rule');
      walk.lines.push(line);
      return line;
    },
    // Cracks joining an upper line's rule to a lower line's rule, straight
    // down, through the gaps between the lower line's letters.
    join(upper, lower, born, count = 2) {
      const ok = lower.gaps.filter((x) => x >= upper.from && x <= upper.to);
      const pick = [];
      for (let i = 0; i < count && ok.length; i++) pick.push(ok[Math.floor(((i + 0.5) / count) * ok.length)]);
      for (const x of pick) for (let y = upper.rule + 1; y < lower.rule; y++) walk.lay(x, y, born, 'crack');
      return pick;
    },
    // A line crumbling away, letter by letter in the order it's read, then
    // its rule; and the cracks under it.
    fall(line, at, step = 0.25) {
      line.letters.forEach((cells, i) => { for (const [c, r] of cells) walk.crumble(c, r, at + i * step); });
      const end = at + line.letters.length * step;
      for (let x = line.from; x <= line.to; x++) walk.crumble(x, line.rule, end);
      return end;
    },
    nearest(x, y, t = walk.t) {
      let best = null;
      let d = Infinity;
      for (const s of stones.values()) {
        if (!walk.solid(s.c, s.r, t)) continue;
        // (Not one about to go.)
        if (s.crumbleAt !== undefined && s.crumbleAt < t + 0.5) continue;
        const p = walk.centre(s.c, s.r);
        const dd = Math.hypot(p.x - x, p.y - y);
        if (dd < d) { d = dd; best = p; }
      }
      return best;
    },
  };
  return walk;
}

// Moving along the carving. Like the way through a maze: you go along a
// stroke; at a stone where another stroke meets it you can turn; holding a
// way you can't go yet carries you on to the next place you can.
const sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
function walkStep(walk, st, dir, dt) {
  const ix = sign(dir[0]);
  const iy = sign(dir[1]);
  if (!ix && !iy) return;
  let left = WALK_SPEED * dt;
  for (let guard = 0; guard < 3 && left > 0.001; guard++) {
    const { c, r } = walk.cellOf(st.x, st.y);
    const mid = walk.centre(c, r);
    const offX = st.x - mid.x;
    const offY = st.y - mid.y;
    const atMid = Math.abs(offX) < 0.01 && Math.abs(offY) < 0.01;
    // The ways it could go, the one across the way it's heading first (so
    // holding a diagonal turns at each corner).
    const ways = [];
    if (ix) ways.push([ix, 0]);
    if (iy) ways.push([0, iy]);
    if (ways.length === 2 && st.hx) ways.reverse();
    let moved = false;
    for (const [dx, dy] of ways) {
      const along = dx ? offX : offY;
      const across = dx ? offY : offX;
      if (Math.abs(across) > 0.01) continue;
      const beyond = along * (dx || dy) >= -0.001;
      const open = walk.solid(c + dx, r + dy);
      if (beyond && !open) continue;
      // Up to the middle of this stone, or on into the next; but it stops
      // in the middle of a stone where the other way held is open, to turn.
      const turn = dx ? (iy && walk.solid(c, r + iy)) : (ix && walk.solid(c + ix, r));
      const before = along * (dx || dy) < -0.001;
      let room = open ? left : Math.min(left, Math.abs(along));
      if (turn && before) room = Math.min(room, Math.abs(along));
      if (room <= 0.001) continue;
      st.x += dx * room;
      st.y += dy * room;
      st.hx = dx;
      st.hy = dy;
      left -= room;
      moved = true;
      break;
    }
    if (moved) continue;
    // Can't go that way from here: slide on to the middle of this stone,
    // the way it's heading, where it might turn.
    if (atMid) return;
    const along = Math.abs(offX) > 0.01 ? offX : offY;
    const horizontal = Math.abs(offX) > 0.01;
    // (Only toward a stone it can turn at, the way that's held.)
    const turnOpen = horizontal ? (iy && walk.solid(c, r + iy)) : (ix && walk.solid(c + ix, r));
    if (!turnOpen) return;
    const room = Math.min(left, Math.abs(along));
    if (horizontal) st.x -= sign(offX) * room;
    else st.y -= sign(offY) * room;
    left -= room;
  }
}
function walkMover(walk) {
  return {
    update(soul, dt, input) {
      const dir = [(input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0), (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0)];
      const st = soul.walkState ?? (soul.walkState = { x: soul.x, y: soul.y, hx: 0, hy: 0 });
      st.x = soul.x;
      st.y = soul.y;
      walkStep(walk, st, dir, dt);
      soul.x = st.x;
      soul.y = st.y;
    },
    // For tools/dodgeCheck.html's bot: a copy of the SHADOW's state to try
    // moves with, and moving it by the same rule.
    simState(soul) {
      return { x: soul.x, y: soul.y, hx: soul.walkState?.hx ?? 0, hy: soul.walkState?.hy ?? 0 };
    },
    advance(st, dir, focus, dt) {
      walkStep(walk, st, dir, dt);
    },
  };
}

// The carving itself, drawn over the dark the floor fell into; and, while
// you're falling off it, what hurts you (`hurtUntil`).
function walkFloor(walk) {
  return {
    x: walk.ox, y: walk.oy, vx: 0, vy: 0, dmg: null, grazed: true, age: 0, seenAge: 0, done: false, hurtUntil: -1, fade: 0, drives: true,
    update(dt) { this.age += dt; },
    isGone() { return this.done; },
    edgeDistance(px, py) {
      if (walk.t < this.hurtUntil) return 0;
      // (For tools/dodgeCheck.html's bot, looking ahead with a copy of this:
      // a stone that will have crumbled by then is no place to be, the way
      // a player reads the shaking. `seenAge` is set each frame by the
      // finale, so for the real thing this is always nothing.)
      const ahead = this.age - this.seenAge;
      if (!(ahead > 0.05)) return Infinity;
      const { c, r } = walk.cellOf(px, py);
      return walk.solid(c, r, walk.t + ahead) ? Infinity : 0;
    },
    draw(ctx) {
      const t = walk.t;
      const G = WALK_CELL;
      ctx.save();
      // The dark it fell into, a long way down.
      ctx.globalAlpha = 0.82 * this.fade;
      ctx.fillStyle = '#05020c';
      ctx.fillRect(walk.ox - 4, walk.oy - 4, walk.cols * G + 8, walk.rows * G + 8);
      ctx.globalAlpha = 1;
      for (const s of walk.stones.values()) {
        const p = { x: walk.ox + s.c * G, y: walk.oy + s.r * G };
        if (t < s.born - 0.5) continue;
        if (t < s.born) {
          // Being carved: its outline in gold, coming up.
          ctx.globalAlpha = (t - (s.born - 0.5)) / 0.5;
          ctx.strokeStyle = GOLD;
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x + 0.5, p.y + 0.5, G - 1, G - 1);
          ctx.globalAlpha = 1;
          continue;
        }
        let dy = 0;
        let dx = 0;
        let alpha = 1;
        if (s.crumbleAt !== undefined && t >= s.crumbleAt) {
          const k = t - s.crumbleAt;
          if (k < WALK_CRUMBLE) {
            dx = Math.round(Math.sin(t * 60 + s.c) * 1);
          } else {
            // Gone: falling away into the dark.
            const f = k - WALK_CRUMBLE;
            if (f > 0.5) continue;
            dy = f * f * 260;
            alpha = 1 - f / 0.5;
          }
        }
        ctx.globalAlpha = alpha;
        const x = p.x + dx;
        const y = p.y + dy;
        const shaking = s.crumbleAt !== undefined && t >= s.crumbleAt && t < s.crumbleAt + WALK_CRUMBLE;
        ctx.fillStyle = OUTLINE;
        ctx.fillRect(x, y, G, G);
        ctx.fillStyle = shaking ? STONE_DARK : STONE;
        ctx.fillRect(x, y, G - 1, G - 1);
        ctx.fillStyle = shaking ? STONE : STONE_LIT;
        ctx.fillRect(x, y, G - 1, 1);
        ctx.fillRect(x, y, 1, G - 1);
        if (s.kind === 'letter') {
          // The letters carved deep and gilded, the way the city made them.
          ctx.fillStyle = shaking ? '#c8a050' : GOLD;
          ctx.fillRect(x + 2, y + 2, G - 4, G - 4);
        } else if (s.kind === 'crack') {
          ctx.fillStyle = STONE_DARK;
          ctx.fillRect(x + 2, y + 1, 1, G - 2);
        }
        if (shaking) {
          ctx.fillStyle = OUTLINE;
          ctx.fillRect(x + 1, y + 3, G - 2, 1);
        }
      }
      ctx.restore();
    },
  };
}

// --- Its open hand ---
// The hand it held out in welcome for a hundred years, palm down, fingers
// spread, as a stone grid in its own palette: built here from a mask, the
// way the statue is shaded (lit on the left, shadow on the right, an
// outline round it all, the knuckle creases).
const PALM_W = 30;
const PALM_H = 27;
const PALM_CELL = 5;
// Each finger: [first column, last column, last row]. The thumb is lower
// on the left. Between them, three cells of nothing.
const FINGERS = [[5, 8, 23], [12, 15, 26], [19, 22, 25], [26, 29, 21]];
function palmMask() {
  const m = Array.from({ length: PALM_H }, () => Array(PALM_W).fill(false));
  for (let y = 0; y <= 11; y++) for (let x = 4; x < PALM_W; x++) m[y][x] = true;
  for (let y = 6; y <= 15; y++) for (let x = 0; x <= 3; x++) if (x >= Math.floor((y - 6) / 3)) m[y][x] = true;
  for (const [a, b, last] of FINGERS) for (let y = 11; y <= last; y++) for (let x = a; x <= b; x++) {
    // (Rounded tips.)
    if (y === last && (x === a || x === b)) continue;
    m[y][x] = true;
  }
  return m;
}
const PALM_MASK = palmMask();
function palmRows() {
  const m = PALM_MASK;
  const on = (x, y) => m[y]?.[x] === true;
  const finger = (x) => FINGERS.find(([a, b]) => x >= a && x <= b);
  // Moss in the old cracks of its palm.
  const moss = new Set(['8,3', '9,3', '9,4', '21,6', '22,6', '22,7', '15,8', '27,2']);
  return m.map((row, y) => row.map((f, x) => {
    if (!f) return '.';
    if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) return 'k';
    const fg = y > 11 ? finger(x) : null;
    // Its fingernails, worn smooth.
    if (fg && y >= fg[2] - 3 && y <= fg[2] - 1 && x > fg[0] && x < fg[1]) return y === fg[2] - 3 ? 'k' : 'w';
    // The knuckles: a crease across each finger, lit just under it.
    if (fg && (y === 15 || y === 20)) return 's';
    if (fg && (y === 16 || y === 21) && x > fg[0] && x < fg[1]) return 'T';
    if (moss.has(`${x},${y}`)) return (x + y) % 2 ? 'G' : 'g';
    if (!on(x - 2, y)) return 'w';
    if (!on(x + 2, y)) return 'S';
    // The heel of the hand, in shadow where the fingers start.
    if (y === 10 || y === 11) return x % 7 === 0 ? 'k' : 'S';
    if (!on(x - 3, y)) return 'T';
    return 't';
  }).join(''));
}
let palmSprite = null;
let palmGold = null;
const palmArt = () => {
  palmSprite ??= makeSprite(palmRows(), WD);
  palmGold ??= makeSprite(PALM_MASK.map((row) => row.map((f) => (f ? 'Y' : '.')).join('')), { Y: GOLD });
  return palmSprite;
};

// The hand coming down flat on the box: first where it'll land shows in
// gold, blinking, and the hand itself comes down out of the dark above
// (harmless, faint); then it slams, lies there `hold`, and lifts. While it
// lies there, all of it hurts: its palm, its fingers, but not the gaps
// between them.
function slammingPalm({ box, left, top, warn = 1.1, hold = 0.6 }) {
  palmArt();
  return {
    x: left + (PALM_W * PALM_CELL) / 2, y: top + (PALM_H * PALM_CELL) / 2, vx: 0, vy: 0, dmg: null, grazed: false, age: 0, drives: true,
    left, top, warn, hold, landedOnce: false,
    update(dt) { this.age += dt; },
    isGone() { return this.age > this.warn + this.hold + 0.5; },
    edgeDistance(px, py) {
      if (this.age < this.warn || this.age > this.warn + this.hold) return Infinity;
      const cx = Math.floor((px - this.left) / PALM_CELL);
      const cy = Math.floor((py - this.top) / PALM_CELL);
      if (cx < -3 || cy < -3 || cx > PALM_W + 2 || cy > PALM_H + 2) return 9;
      let best = Infinity;
      for (let y = cy - 2; y <= cy + 2; y++) {
        for (let x = cx - 2; x <= cx + 2; x++) {
          if (!PALM_MASK[y]?.[x]) continue;
          const l = this.left + x * PALM_CELL;
          const t = this.top + y * PALM_CELL;
          best = Math.min(best, Math.hypot(Math.max(l - px, 0, px - (l + PALM_CELL)), Math.max(t - py, 0, py - (t + PALM_CELL))));
        }
      }
      return best;
    },
    draw(ctx) {
      const w = PALM_W * PALM_CELL;
      const h = PALM_H * PALM_CELL;
      ctx.save();
      if (this.age < this.warn) {
        // Where it'll land, blinking gold; the hand above, coming down.
        ctx.globalAlpha = Math.floor(this.age * 9) % 2 ? 0.16 : 0.34;
        ctx.drawImage(palmGold, Math.round(this.left), Math.round(this.top), w, h);
        const k = this.age / this.warn;
        ctx.globalAlpha = 0.18 + 0.3 * k;
        ctx.drawImage(palmSprite, Math.round(this.left), Math.round(this.top - 70 * (1 - k * k)), w, h);
        ctx.restore();
        return;
      }
      const lift = Math.max(0, this.age - this.warn - this.hold);
      ctx.globalAlpha = Math.max(0, 1 - lift / 0.5);
      ctx.drawImage(palmSprite, Math.round(this.left), Math.round(this.top - lift * 160), w, h);
      ctx.restore();
    },
  };
}

// --- Its face ---
// Its head, out of the statue's own sprite (the broken helm, the dark eye
// and the living one), and the light in its cracks.
let faceArt = null;
const FACE_ROWS = WARDEN_CRUMBLING_SPRITE.slice(28, 45).map((row) => row.slice(19, 37));
function faceSprites() {
  faceArt ??= {
    stone: makeSprite(FACE_ROWS, WARDEN_PALETTE),
    cracks: makeSprite(FACE_ROWS.map((row) => row.replace(/[^c]/g, '.').replace(/c/g, 'Y')), { Y: '#ffd870' }),
  };
  return faceArt;
}
// The statue falling on you face first. Its face comes down out of the dark,
// filling the box, and the crack down it (at `gap`) glows; then it slams
// into the floor, all of it hurting but the crack, and splits apart along
// it, the halves falling away to either side.
function fallingFace({ box, gap, warn = 1.35, hold = 0.55 }) {
  faceSprites();
  const half = 8;
  return {
    x: gap, y: box.y + box.h / 2, vx: 0, vy: 0, dmg: null, grazed: false, age: 0, drives: true,
    gap, half, warn, hold, box: { x: box.x, y: box.y, w: box.w, h: box.h },
    update(dt) { this.age += dt; },
    isGone() { return this.age > this.warn + this.hold + 0.7; },
    edgeDistance(px, py) {
      if (this.age < this.warn || this.age > this.warn + this.hold) return Infinity;
      // Everything but the crack.
      return Math.max(0, this.half - Math.abs(px - this.gap));
    },
    draw(ctx) {
      const { box: b } = this;
      const fw = FACE_ROWS[0].length;
      const fh = FACE_ROWS.length;
      // Big enough to fill the box, centred on its crack.
      const scale = 9;
      const k = Math.min(1, this.age / this.warn);
      ctx.save();
      if (this.age < this.warn) {
        // Coming down out of the dark: small and faint, then filling the box.
        const s = scale * (0.45 + 0.55 * k * k);
        ctx.globalAlpha = 0.2 + 0.45 * k;
        const dw = fw * s;
        const dh = fh * s;
        ctx.drawImage(faceArt.stone, Math.round(this.gap - dw / 2), Math.round(b.y + b.h / 2 - dh / 2), Math.round(dw), Math.round(dh));
        // The crack down it, glowing brighter: the way through.
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.5 : 0.9;
        ctx.fillStyle = GOLD;
        ctx.fillRect(Math.round(this.gap - this.half), b.y, this.half * 2, b.h);
        ctx.restore();
        return;
      }
      const split = Math.max(0, this.age - this.warn - this.hold);
      const apart = this.half + split * split * 160;
      const dw = fw * scale;
      const dh = fh * scale;
      const fx = Math.round(this.gap - dw / 2);
      const fy = Math.round(b.y + b.h / 2 - dh / 2);
      ctx.globalAlpha = Math.max(0, 1 - split / 0.7);
      // Stone all round it (it's the whole statue, coming down).
      ctx.fillStyle = STONE_DARK;
      ctx.fillRect(b.x, b.y, Math.round(this.gap - apart - b.x), b.h);
      ctx.fillRect(Math.round(this.gap + apart), b.y, Math.round(b.x + b.w - this.gap - apart), b.h);
      // Its two halves, either side of the crack.
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.beginPath();
        if (side < 0) ctx.rect(b.x, b.y, this.gap - b.x, b.h);
        else ctx.rect(this.gap, b.y, b.x + b.w - this.gap, b.h);
        ctx.clip();
        const off = side * apart;
        ctx.drawImage(faceArt.stone, fx + Math.round(off), fy + Math.round(split * split * 90), dw, dh);
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(faceArt.cracks, fx + Math.round(off), fy + Math.round(split * split * 90), dw, dh);
        ctx.restore();
      }
      // The light pouring out of the crack.
      ctx.globalAlpha = 0.5 * Math.max(0, 1 - split / 0.5);
      ctx.fillStyle = '#fff4c8';
      ctx.fillRect(Math.round(this.gap - apart + 3), b.y, Math.max(0, Math.round(apart * 2 - 6)), b.h);
      // (22 Nov 2026, draft: while it can hurt, the crack is a plain gold column with dark edges drawn over the
      // stone, so the one safe place always reads, however pale the face is behind it.)
      if (split === 0) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#0a0612';
        ctx.fillRect(Math.round(this.gap - this.half) - 1, b.y, 1, b.h);
        ctx.fillRect(Math.round(this.gap + this.half), b.y, 1, b.h);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = GOLD;
        ctx.fillRect(Math.round(this.gap - this.half), b.y, this.half * 2, b.h);
      }
      ctx.restore();
    },
  };
}

// FINAL JUDGEMENT itself.
function finalJudgement(box, density, { Shot, Line, rand }) {
  let real = 0;
  let home = null;
  const W = FJ_WIDE;
  const ease = (k) => { const e = clamp(k, 0, 1); return e * e * (3 - 2 * e); };
  let live = null;
  const push = (...things) => {
    for (const thing of things) {
      thing.dmg = FJ_DAMAGE;
      live.push(thing);
    }
  };
  const words = (key) => textFile('enemies/warden.txt')[key]?.[0] ?? null;
  // What the stage reads (wardenStage.js).
  const fin = {
    t: 0, dark: 0, loom: 1, glow: 0, blade: 0, spent: 0, spentAt: 0, shake: 0,
    flashes: [], say: null, sayAt: 0, card: null,
  };
  const flash = (rgb, alpha, fade) => fin.flashes.push({ at: real, rgb, alpha, fade });
  let quake = 0;
  const thump = (size, sound = 'thud') => {
    quake = Math.max(quake, size);
    if (sound) sfx(sound);
  };
  // Chips off something landing, each still for a blink before it flies.
  const burst = ({ x, y, count, spread = 50, up = 40, warn = 0.15, art = 'wdChip' }) => {
    for (let i = 0; i < count; i++) {
      const vx = (i / Math.max(1, count - 1) - 0.5) * 2 * spread + rand(-8, 8);
      push(new Shot({ x, y, vx, vy: -up * rand(0.6, 1.1), gravity: 160, art, life: 1.4, warn }));
    }
  };
  // A ring out from a point, with `skip` of its places left out (the gap).
  const ring = ({ x, y, n, speed, art = 'wdChip', warn = 0.3, skip = 0, upper = false }) => {
    const off = rand(0, Math.PI * 2);
    const missing = Math.floor(rand(0, n));
    for (let i = 0; i < n; i++) {
      if (skip && ((i - missing + n) % n) < skip) continue;
      const a = upper ? -Math.PI + 0.2 + (i / (n - 1)) * (Math.PI - 0.4) : off + (i / n) * Math.PI * 2;
      push(new Shot({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, art, warn, life: 2 }));
    }
  };
  const inX = (x, pad) => clamp(x, box.x + pad, box.x + box.w - pad);
  const inY = (y, pad) => clamp(y, box.y + pad, box.y + box.h - pad);
  // Away from you, but in reach: `near` to `far` either side, in the box.
  const awayFrom = (at, near, far, lo, hi) => {
    const side = Math.random() < 0.5 ? -1 : 1;
    let x = at + side * rand(near, far);
    if (x < lo || x > hi) x = at - side * rand(near, far);
    return clamp(x, lo, hi);
  };

  // I. The sword.
  let plunge = 0;
  let sweep = 0;
  let blades = [];
  let planted = null;
  let ringDone = false;
  // II. Walk the words.
  const beams = (soul) => {
    const eye = loomPoint(EYE.x, EYE.y, fin.loom);
    const aim = Math.atan2(soul.y - eye.y, soul.x - eye.x);
    for (const a of [aim, aim + (Math.random() < 0.5 ? -0.2 : 0.2)]) {
      live.push(new Line({ x: eye.x, y: eye.y, angle: a, length: 420, thickness: 4, warn: 0.75, life: 0.45, color: '#fff4c8', glow: GOLD, dmg: FJ_DAMAGE }));
    }
    flash('255, 220, 140', 0.18, 0.4);
    sfx('zap');
  };
  let walk = null;
  let floor = null;
  let mover = null;
  let walkStep_ = 0;
  let behindOn = false;
  let onCell = null;
  let onSince = 0;
  let nextStone = Infinity;
  const slots = {};
  // III. The fall.
  let course = 0;
  let behind = null;
  let big = 0;
  let palm = 0;
  const palms = FJ.palms.map((p) => ({ ...p }));
  let face = null;
  let nextGrit = FJ.walk.end + 0.6;
  const falling = [];
  const layCourse = (from, gap) => {
    const half = gap / 2;
    const gx = awayFrom(from.x, 26, 52, box.x + half + 2, box.x + box.w - half - 2);
    const blocks = [];
    for (let bx = box.x + 7; bx <= box.x + box.w - 6; bx += 14) {
      if (Math.abs(bx - gx) < half + 6) continue;
      blocks.push(new Shot({ x: bx, y: box.y + 4, vy: 10, gravity: 230, warn: 0.75, art: 'wdBlockM' }));
    }
    push(...blocks);
    blocks.sort((a, b) => Math.abs(b.x - gx) - Math.abs(a.x - gx));
    blocks.forEach((block, i) => falling.push({ block, chips: i < 4 ? 2 : 0 }));
    sfx('crumble');
    return { x: gx };
  };
  // The last judgement.
  let stroke = 0;
  let strokes = [];
  let shattered = false;

  return {
    duration: FJ.end,
    // (Grazing doesn't cut this turn short, as it does others.)
    keepsTime: true,
    update: (dt, bullets, soul) => {
      live = bullets;
      const before = real;
      real += dt / density;
      const passed = (at) => before < at && real >= at;
      fin.t = real;
      fin.flashes = fin.flashes.filter((f) => real - f.at < f.fade);

      // --- The music, and the opening ---
      if (passed(0.0001)) {
        music.play(null);
        // (draft) Its stinger in the silence: the gong and the choir (finaleSounds.js).
        sfx('stingWarden');
        fin.say = words('finale foe');
        fin.sayAt = real;
      }
      if (passed(FJ.slam)) {
        music.play('wardenBattle', null, 'E');
        flash('255, 236, 180', 0.85, 0.8);
        thump(1, 'thunderclap');
        fin.card = { text: words('finale card') ?? 'FINAL JUDGEMENT', from: real + 0.05, to: real + 2.1 };
      }
      if (fin.say && real > 2.3) fin.say = null;
      // (draft) A swell into the floor falling away (it lands on the act).
      if (passed(FJ.walk.at - 0.33)) sfx('ultAct');
      // The room darkening, the statue looming, its light, its blade of light.
      const spentK = shattered ? ease((real - fin.spentAt) / 0.8) : 0;
      fin.spent = spentK;
      fin.dark = ease(real / 0.5) * (1 - 0.6 * spentK);
      const rise = 1 + 0.28 * ease(real / 1.6) + 0.12 * ease((real - (FJ.strokes[0].at - 0.6)) / 1.2);
      fin.loom = shattered ? rise + (1 - rise) * spentK : rise;
      fin.glow = ease(real / 1.2) * (real > FJ.strokes[0].at - 0.6 ? 1.3 : 1);
      fin.blade = shattered ? 0 : ease((real - 0.3) / 1.4);
      fin.shake = (real > FJ.face.at && real < FJ.face.at + FJ.face.warn) || (real > FJ.strokes[0].at - 0.6 && !shattered) ? 1 : 0;
      box.tear = { warden: fin };
      // The box breaking out wide, and back as it ends.
      if (!home) home = { x: box.x, y: box.y, w: box.w, h: box.h };
      const open = real < FJ.slam ? 0 : real < FJ.end - 0.6 ? ease((real - FJ.slam) / 0.4) : 1 - ease((real - FJ.end + 0.6) / 0.6);
      for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (W[key] - home[key]) * open;
      quake = Math.max(0, quake - dt * 1.6);
      box.tilt = quake > 0 ? Math.sin(real * 55) * 0.025 * quake : 0;
      // What the panel says, act by act.
      const hint = real >= FJ.walk.at && real < FJ.walk.at + 3.4 ? 'finale hint: walk'
        : real >= FJ.walk.at + 2.9 && real < FJ.walk.at + 5.4 ? 'finale hint: behind'
          : real >= FJ.palms[0].at && real < FJ.palms[0].at + 2.2 ? 'finale hint: hand'
        : real >= FJ.face.at && real < FJ.face.at + 2 ? 'finale hint: face'
          : real >= FJ.strokes[0].at - 0.5 && real < FJ.strokes[0].at + 1.6 ? 'finale hint: last' : null;
      if (hint) box.hint = words(hint) ?? undefined;
      else delete box.hint;

      // --- I. THE SWORD ---
      while (plunge < FJ.plunges.length && real >= FJ.plunges[plunge].at) {
        const p = FJ.plunges[plunge++];
        const x = inX(soul.x + rand(-3, 3), 6);
        const thrown = [lightBlade({ box, x, warn: 0.55 })];
        if (p.n >= 2) thrown.push(lightBlade({ box, x: inX(x < box.x + box.w / 2 ? x + rand(30, 38) : x - rand(30, 38), 6), warn: 0.85 }));
        if (p.n === 3) thrown.push(lightBlade({ box, x: inX(thrown[1].x < x ? x + rand(30, 38) : x - rand(30, 38), 6), warn: 0.95 }));
        blades.push(...thrown);
        push(...thrown);
        sfx('whoosh');
      }
      while (sweep < FJ.sweeps.length && real >= FJ.sweeps[sweep].at) {
        const sw = FJ.sweeps[sweep++];
        const y = inY(soul.y + rand(-3, 3), 6);
        push(flatBlade({ box, y }));
        // Two at once: the second a little above or below, and a beat behind.
        if (sw.n === 2) push(flatBlade({ box, y: inY(y < box.y + box.h / 2 ? y + 34 : y - 34, 6), warn: 0.95 }));
        sfx('whoosh');
      }
      for (const b of blades) {
        if (!b.landed || b.chipped) continue;
        b.chipped = true;
        thump(0.3);
        burst({ x: b.x, y: box.y + box.h - 3, count: 4, spread: 60, up: 70 });
      }
      blades = blades.filter((b) => !b.chipped);
      if (!planted && real >= FJ.plant) {
        planted = lightBlade({ box, x: W.x + W.w / 2, half: 4, warn: 1.1, speed: 300, target: W.y + W.h / 2, stick: Infinity });
        push(planted);
        sfx('flare');
      }
      if (planted && planted.landed && !ringDone) {
        ringDone = true;
        thump(0.9, 'boom');
        flash('255, 230, 160', 0.5, 0.5);
        ring({ x: planted.x, y: planted.target, n: 14, speed: 40 });
      }
      if (real >= 2.6 && real < FJ.plant - 0.4 && Math.floor(real / 0.24) !== Math.floor(before / 0.24)) {
        push(new Shot({ x: rand(box.x + 4, box.x + box.w - 4), y: box.y - 2, vx: rand(-12, 12), vy: rand(28, 38), art: 'wdPetal' }));
      }

      // --- II. WALK THE WORDS ---
      const W0 = FJ.walk.at;
      // The first line glows up on the floor just before it goes.
      if (!walk && real >= W0 - 0.5) {
        walk = makeWalk(box);
        walk.t = real;
        floor = walkFloor(walk);
        floor.dmg = FJ_DAMAGE;
        bullets.unshift(floor);
      }
      if (walk) {
        walk.t = real;
        floor.seenAge = floor.age;
        floor.fade = real < FJ.walk.end ? ease((real - W0 + 0.1) / 0.3) : 1 - ease((real - FJ.walk.end) / 0.4);
        if (real >= FJ.walk.end + 0.5) floor.done = true;
        while (walkStep_ < WALK.length && real >= W0 - 0.5 + (walkStep_ === 0 ? 0 : WALK[walkStep_].at + 0.5)) {
          const w = WALK[walkStep_++];
          // (Each line after the first is carved over half a second, then solid.)
          const born = w.at === 0 ? W0 : W0 + w.at + 0.5;
          if (w.carve) {
            slots[w.slot] = walk.carve(w.carve, w.slot, born);
            if (w.join) walk.join(slots[w.join[0]], slots[w.join[1]], born);
            if (w.at > 0) sfx('crumble');
          }
          if (w.behind) behindOn = true;
          if (w.fall) walk.fall(slots[w.fall], real, w.step);
          if (w.beam === 'eye') beams(soul);
          else if (w.beam) {
            const y = walk.centre(0, slots[w.beam].rule).y;
            live.push(new Line({ x: box.x - 4, y, angle: 0, length: box.w + 8, thickness: 5, warn: 0.9, life: 0.5, color: '#fff4c8', glow: GOLD, dmg: FJ_DAMAGE }));
            sfx('zap');
          }
        }
      }
      // The floor falls away: you're on the carving now.
      if (walk && !mover && real >= W0 && real < FJ.walk.end) {
        mover = walkMover(walk);
        soul.mover = mover;
        soul.walkState = null;
        const p = walk.nearest(soul.x, soul.y);
        if (p) { soul.x = p.x; soul.y = p.y; }
        onCell = walk.cellOf(soul.x, soul.y);
        onSince = real;
        nextStone = W0 + WALK_STONES[0].at;
        if (planted) planted.snapped = true;
        thump(1.2, 'crumble');
        sfx('boom');
        flash('255, 236, 180', 0.5, 0.6);
      }
      if (mover && real < FJ.walk.end) {
        const here = walk.cellOf(soul.x, soul.y);
        // Off the carving (it crumbled under you): you fall, and you're
        // caught on the nearest stone still standing.
        if (!walk.solid(here.c, here.r)) {
          const p = walk.nearest(soul.x, soul.y);
          floor.hurtUntil = real + 0.05;
          if (p) { soul.x = p.x; soul.y = p.y; }
          soul.walkState = null;
          sfx('crumble');
          onCell = walk.cellOf(soul.x, soul.y);
          onSince = real;
        } else if (here.c !== onCell.c || here.r !== onCell.r) {
          // Every stone you step off crumbles behind you.
          if (behindOn) walk.crumble(onCell.c, onCell.r, real + 0.6);
          onCell = here;
          onSince = real;
        } else if (behindOn && real - onSince > 1.3) {
          // And one you stand on too long gives way.
          walk.crumble(here.c, here.r, real);
          onSince = Infinity;
        }
        // Stones dropped down your column.
        if (real >= nextStone && real < FJ.walk.end - 1.2) {
          const k = WALK_STONES.filter((st) => real >= W0 + st.at).length - 1;
          nextStone = real + WALK_STONES[Math.max(0, k)].every;
          push(new Shot({ x: inX(soul.x + rand(-4, 4), 6), y: box.y + 4, vy: 10, gravity: 170, warn: 0.8, art: Math.random() < 0.5 ? 'wdBlockS' : 'wdBlockM' }));
        }
      }
      if (mover && real >= FJ.walk.end) {
        if (soul.mover === mover) soul.mover = null;
        soul.walkState = null;
        mover = null;
        flash('255, 236, 180', 0.3, 0.4);
        thump(0.6, 'thud');
      }

      // --- III. THE FALL ---
      while (course < FJ.courses.length && real >= FJ.courses[course].at) {
        const c = FJ.courses[course++];
        const gap = layCourse(soul, c.gap);
        if (c.twice) behind = { at: real + 0.6, gap: c.gap, from: gap };
      }
      if (behind && real >= behind.at) {
        layCourse(behind.from, behind.gap);
        behind = null;
      }
      while (big < FJ.big.length && real >= FJ.big[big]) {
        big++;
        const block = new Shot({ x: inX(soul.x, 9), y: box.y + 5, vy: 10, gravity: 190, warn: 0.65, art: 'wdBlockL' });
        push(block);
        falling.push({ block, chips: 3 });
      }
      const handDown = palms.some((p) => real >= p.at && real < p.at + p.warn + 0.7);
      if (handDown) nextGrit = real + 0.2;
      if (real >= nextGrit && real < FJ.face.at - 0.2 && !handDown) {
        nextGrit += rand(0.18, 0.26);
        push(new Shot({ x: rand(box.x + 3, box.x + box.w - 3), y: box.y - 2, vx: rand(-8, 8), vy: rand(44, 56), art: Math.random() < 0.3 ? 'wdPetal' : 'wdChip' }));
      }
      // Its open hand, down flat on the box. Placed so you're under a finger
      // (never in a gap already): get into a gap, or out past its edge.
      while (palm < palms.length && real >= palms[palm].at) {
        const p = palms[palm++];
        const w = PALM_W * PALM_CELL;
        const finger = FINGERS[Math.floor(rand(0, FINGERS.length))];
        const fx = ((finger[0] + finger[1] + 1) / 2) * PALM_CELL;
        const left = clamp(soul.x - fx, box.x - 12, box.x + box.w - w + 12);
        push(slammingPalm({ box, left, top: box.y - 6, warn: p.warn }));
        sfx('whoosh');
        p.slamAt = real + p.warn;
        p.left = left;
      }
      for (const p of palms) {
        if (p.slamAt === undefined || p.slammed || real < p.slamAt) continue;
        p.slammed = true;
        thump(1, 'boom');
        flash('200, 180, 255', 0.3, 0.35);
        // Grit off its fingertips, and the stone it shook loose rolling away
        // along the floor from both sides of it.
        for (const [a, b, last] of FINGERS) burst({ x: p.left + ((a + b + 1) / 2) * PALM_CELL, y: Math.min(box.y + box.h - 3, box.y - 6 + (last + 1) * PALM_CELL), count: 2, spread: 30, up: 40, warn: 0.2 });
        const pw = PALM_W * PALM_CELL;
        for (const side of [-1, 1]) {
          const x = side < 0 ? p.left - 4 : p.left + pw + 4;
          for (let i = 0; i < 4; i++) push(new Shot({ x, y: box.y + box.h - 4 - i * 9, vx: side * (85 - i * 8), art: i % 2 ? 'wdChip' : 'wdBlockS', warn: 0.25, life: 3 }));
        }
      }
      // And the statue itself, face first.
      if (!face && real >= FJ.face.at) {
        const gap = awayFrom(soul.x, 24, 48, box.x + 14, box.x + box.w - 14);
        face = fallingFace({ box, gap, warn: FJ.face.warn, hold: FJ.face.hold });
        push(face);
        sfx('whoosh');
      }
      if (face && !face.slammed && face.age >= face.warn) {
        face.slammed = true;
        thump(1.5, 'boom');
        sfx('crumble');
        flash('255, 255, 255', 0.6, 0.6);
      }
      if (face && !face.split && face.age >= face.warn + face.hold) {
        face.split = true;
        sfx('shatter');
        // Stone spilling out of the crack as it splits, up and out.
        for (const side of [-1, 1]) burst({ x: face.gap + side * 10, y: box.y + box.h - 4, count: 3, spread: 45, up: 70, warn: 0.2 });
      }
      for (const f of falling) {
        if (f.block.spent || f.block.age < f.block.warn || f.block.y < box.y + box.h - 5) continue;
        f.block.spent = true;
        if (f.chips) {
          thump(0.2, null);
          burst({ x: f.block.x, y: box.y + box.h - 4, count: f.chips, spread: 40, up: 35 });
        }
      }
      for (let i = falling.length - 1; i >= 0; i--) if (falling[i].block.spent) falling.splice(i, 1);

      // --- THE LAST JUDGEMENT ---
      // Shards of its light and grit, coming down all through it.
      if (real >= FJ.strokes[0].at && !shattered && Math.floor(real / 0.13) !== Math.floor(before / 0.13)) {
        push(new Shot({ x: rand(box.x + 3, box.x + box.w - 3), y: box.y - 2, vx: rand(-10, 10), vy: rand(46, 58), art: Math.random() < 0.5 ? 'wdShard' : 'wdChip' }));
      }
      while (stroke < FJ.strokes.length && real >= FJ.strokes[stroke].at) {
        const s = FJ.strokes[stroke++];
        const b = lightBlade({ box, x: inX(soul.x, 16), half: 12, warn: s.warn, speed: 460, stick: 0.45 });
        b.last = s.last;
        strokes.push(b);
        push(b);
        sfx('flare');
        // Its eye burns at you while it raises the blade.
        if (stroke >= 2) beams(soul);
      }
      for (const b of strokes) {
        if (!b.landed || b.rang) continue;
        b.rang = true;
        if (!b.last) {
          thump(1.2, 'boom');
          flash('255, 236, 180', 0.45, 0.4);
          // The floor buckles both ways from it, and stone flies up.
          for (const side of [-1, 1]) {
            for (let i = 0; i < 3; i++) push(new Shot({ x: b.x + side * (16 + i * 9), y: box.y + box.h - 4 - i * 3, vx: side * 75, art: 'wdChip', warn: 0.2, life: 2 }));
          }
          ring({ x: b.x, y: box.y + box.h - 6, n: 9, speed: 52, upper: true, warn: 0.25 });
        } else {
          // The last: the blade shatters into light.
          b.snapped = true;
          shattered = true;
          fin.spentAt = real;
          thump(2, 'thunderclap');
          sfx('shatter');
          sfx('lastWarden'); // (draft) the choir broken off, the stone giving
          flash('255, 255, 255', 1, 1.4);
          ring({ x: b.x, y: box.y + box.h - 30, n: 22, speed: 52, art: 'wdShard', warn: 0.35, skip: 2 });
        }
      }
      strokes = strokes.filter((b) => !b.rang);
    },
  };
}

WARDEN_ATTACKS.wardenFinalJudgement = (box, density, tools) => finalJudgement(box, density, tools);
