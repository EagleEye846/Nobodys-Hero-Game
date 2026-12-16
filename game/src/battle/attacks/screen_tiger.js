import { defineBulletArt } from '../projectiles.js';
import { sfx } from '../../audio/music.js';
import { realDt } from './valleyKit.js';
import { makeSprite } from '../../engine/sprite.js';
import { SCREEN_TIGER_PAINTED_SPRITES, SCREEN_TIGER_PAINTED_PALETTE, SCREEN_TIGER_PALETTE, screenTigerRoarFace } from '../../data/art/ch7ScreenTiger.js';

// (draft, 11 Dec 2026) THE SCREEN TIGER's attacks (src/data/enemies/screen_tiger.js; the plan is
// notes/docs/chapter-7-boss-designs.md part 2). An ink tiger off the temple's old gold folding screen. Everything
// it throws is paint or screen: a great brush's strokes (sketched first, then painted, wet for a while), its own
// round eyes opening in a panel before it springs, ink blots and drips, quick ink bamboo and its leaves, flat
// gold-leaf clouds, paw prints that walk, the screen's own panels swinging shut, its tail, and once the painter's
// red seal. Ink black, wet grey, gold leaf, one red.
//
// (Second pass, 12 Dec 2026: the first set read as dull. Every big hit lands on a beat or a bar of its song.)
//   tigerStrokes  BRUSHSTROKES and THE CAGE: strokes of the great brush (sketched, then painted, wet a while,
//                 a dry tail with gaps), and between them the brush paints a ring round you with one dry gap.
//                 Get out through the gap: on the bar the painter's round red seal comes down and fills it.
//   tigerPounce   EYES IN THE PAINT: eyes open in a panel, the leap is sketched, and it springs flat as paper
//                 to another; ink splashes where it lands, and every other landing it turns and rakes three
//                 claws at you (the paper tears). One is a feint (no eyebrows). The last is the whole length of
//                 the screen, as big as it can make itself: get under it. Dodge all of this and it comes out of
//                 the paint (src/battle/screenTiger.js).
//   tigerBamboo   QUICK BAMBOO: stalks in three strokes stand as posts; their leaves flick off along two rows;
//                 then its tail lashes along the row you're in and cuts the lot down. Last round a painted
//                 sparrow flies the tops and the leaves go as it passes.
//   tigerRoar     THE ROAR: its face comes through the paper and it roars in writing: rings of brush characters,
//                 one to a beat, each with a gap that walks round. The first gap is sketched as it breathes in.
//   tigerLeaf     GOLD LEAF (FOLDING): squares of leaf flutter down and hang; each turns edge-on, its line
//                 sketched, and on the beat they all go as blades. Stand where no line crosses.
//   tigerPrints   PAW PRINTS (from FOLDING): prints follow you, a step to the half-beat, turning after you but
//                 not sharply; where a trail ends it stamps both feet on the beat and ink flies off its toes.
//   tigerFold     THE FOLD (FOLDING): panels turn over to show other paintings (pine: leave the panel; wave:
//                 get off the floor; birds: get down; the tiger: it springs out at you), then the ends of the
//                 screen swing shut one after the other and its tail lashes through.
//   tigerBite     TEETH (OUT OF THE PAINT): jaws of raw ink shut across half the box on the beat, from top and
//                 bottom or from the sides; a run of quick ones; and a last mouth as wide as the screen with
//                 one gap in its teeth.
//   tigerMany     PAPER TIGERS (only while it's in the paint): the painting splits into a copy in every panel;
//                 they all spring at once on the bar, into half the panels. One is alive: that one's the tiger.
//   tigerHundred  the ultimate, A HUNDRED TIGERS (screenTigerFinale.js).
//
// THE BOX IS THE SCREEN: six panels of 20 wide (PANEL), fold lines between (tigerStage.js draws it). How many are
// open is SCREEN.panels (set by screenTiger.js from its phase: six, four in FOLDING, six again with no frame);
// THE FOLD shuts one more at either end for a while (SCREEN.shutL / shutR). Every attack here calls shape() each
// frame, which eases the box to that.
// OWN TIME (as valleyKit.js): each runs its own length whatever its density; density (`push`) only thins or
// thickens it, so the second attack layered on a turn comes in lighter. The song is "Chase It Out First" at 144.

export const BEAT = 60 / 144;
export const BAR = BEAT * 4;
export const PANEL = 20;
export const FULL = { x: 100, y: 44, w: 120, h: 80 };
export const SCREEN = { panels: 6, shutL: 0, shutR: 0, cues: [] };
// (draft, 12 Dec 2026) A big moment for the stage: a shake and, if there is one, a clip of the tiger itself
// (swipe / roar / pounceOut). src/battle/screenTiger.js reads these every frame of the dodge.
export function cue(clip, seconds = 0.6, shake = 0) {
  if (SCREEN.cues.length < 8) SCREEN.cues.push({ clip, seconds, shake });
}
export const INK = {
  k: '#15110d', g: '#4a4540', G: '#8d877c', c: '#f6e7c6',
  y: '#e8c24a', Y: '#f8e59a', o: '#8a6a1e', r: '#c0392b', R: '#8a2018', t: '#e3922c',
};
const TAU = Math.PI * 2;
const clampTo = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
// How hard this one is pushing: about 0.2 layered second, 0.65 in THE POSE, 0.9 out of the paint.
export const push = (density) => clampTo((density - 1.2) / 1.8, 0, 1);

// Where the box should be now.
export function screenRect() {
  const base = (6 - SCREEN.panels) / 2;
  const left = base + SCREEN.shutL;
  const right = base + SCREEN.shutR;
  return { x: FULL.x + left * PANEL, y: FULL.y, w: FULL.w - (left + right) * PANEL, h: FULL.h };
}
export function shape(box, step) {
  const want = screenRect();
  const k = Math.min(1, step * 9);
  for (const key of ['x', 'y', 'w', 'h']) box[key] += (want[key] - box[key]) * k;
}
// The middles of the panels that are open.
const panelXs = () => {
  const r = screenRect();
  const n = Math.max(1, Math.round(r.w / PANEL));
  return Array.from({ length: n }, (_, i) => r.x + (i + 0.5) * PANEL);
};

// An ink blot, wet.
defineBulletArt('tgBlot', {
  frames: [['.kk..', 'kkkk.', 'kkgkk', '.kkkk', '..kk.'], ['..kk.', '.kkkk', 'kkgkk', 'kkkk.', '.kk..']],
  palette: INK,
  radius: 2.3,
  frameSeconds: 0.2,
});
// A drip of ink (drawn pointing right, so it turns to face its way).
defineBulletArt('tgDrop', { frames: [['..kk.', 'gkkkk', '..kk.']], palette: INK, radius: 1.6, rotate: true });
// A bamboo leaf: one flick of the brush, a blade.
defineBulletArt('tgLeaf', { frames: [['..kkk..', 'gkkkkkk', '..kkk..']], palette: INK, radius: 1.9, rotate: true });
// A painted sparrow (harmless: it only shows which way the leaves will go).
defineBulletArt('tgSparrow', {
  frames: [['..kk...', '.kGGk.y', 'cGGGGk.', '.ccGk..', '..k.k..'], ['..kk...', 'kkGGk.y', '.cGGGk.', '.ccGk..', '..k.k..']],
  palette: INK,
  radius: 1,
  rim: false,
  frameSeconds: 0.1,
});
// A flake of gold leaf (harmless).
defineBulletArt('tgFlake', { frames: [['yY', 'oy'], ['Yy', 'yo']], palette: INK, radius: 1, rim: false, frameSeconds: 0.18 });

// A dotted dry-brush sketch from (x1, y1) along `pts`.
function sketch(ctx, pts, alpha = 0.6) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = INK.g;
  for (let i = 0; i < pts.length; i += 2) ctx.fillRect(Math.round(pts[i][0]), Math.round(pts[i][1]), 2, 1);
  ctx.restore();
}

// ---------------------------------------------------------------- the tiger, small and flat

// Its two round eyes (too round, too close) and, when it means it, its heavy surprised eyebrows.
export function drawEyes(ctx, x, y, { brows = true, open = 1, look = 0, size = 1 } = {}) {
  const r = 3 * size;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  for (const s of [-1, 1]) {
    const ex = s * (r + 0.5);
    ctx.fillStyle = INK.k;
    ctx.beginPath(); ctx.ellipse(ex, 0, r + 1, (r + 1) * Math.max(0.2, open), 0, 0, TAU); ctx.fill();
    ctx.fillStyle = INK.c;
    ctx.beginPath(); ctx.ellipse(ex, 0, r, r * Math.max(0.12, open), 0, 0, TAU); ctx.fill();
    if (open > 0.4) {
      ctx.fillStyle = INK.k;
      ctx.fillRect(Math.round(ex - size + look * size), Math.round(-size), Math.ceil(2 * size), Math.ceil(2 * size));
    }
    if (brows) {
      ctx.fillStyle = INK.k;
      ctx.save();
      ctx.translate(ex, -r - 2.5 * size);
      ctx.rotate(s * -0.3);
      ctx.fillRect(-r, -size, r * 2, Math.ceil(2 * size));
      ctx.restore();
    }
  }
  ctx.restore();
}

// The tiger in a leap, heading along `angle` (redrawn 12 Dec 2026, draft: it was a round cartoon cat with googly
// eyes; Patrick: "too chibi"). Now a pixel sprite of the real thing in a flying gallop, in the approved Tiger's
// ochre and ink (SCREEN_TIGER_PALETTE): long low body, brush stripes, round ears pinned back, heavy brow over a gold
// eye, jaw open on a fang, the painter's red seal on the haunch. Frame 0 stretched out (front legs reaching, back
// legs kicked out), frame 1 gathered (`pose` 1). `size` 1 is still about 37 long; the hit is unchanged.
// `squash` under 0.6 flattens it (the finale's burst). (`P`: PAPER for a copy that's only paper: no eyes.)
const LEAP_ROWS = [
  [
    '..kk............................................',
    '.kook............................kk..kkk........',
    '.kook...........................kookkoook.......',
    'kookk......kkkk.................koOoooOok.......',
    'koook....kkkyokkkkkkkkkkkkkkkkkkkooookoook......',
    '.kokokkkkkokookykyykyykykoykokykooookoooook.....',
    '.koooooookkoookokookookokookokokoookookkkkkkk...',
    '..kookookokoooOoookoookkyokyoyokoooooooaaAoook..',
    '...kkoookoOoooooookooookooOooooOoookooooooooonk.',
    '.kkkkkkoooooooooooOooooOooooooooookokooooooccck.',
    'kOOOOOOkooooorrooooocccccooooooooooooocccccmmk..',
    'OOOOOOOOkooooooooccccccccccooooooooocccckkckk...',
    'kOCCOOOOOkooooookkkkkkkkkccccccoookkkkkkOOkOk...',
    '.kkkkkkkkooooook.........kkcccccccokkOOOOOOOOk..',
    '......kkooookok............kkkoookoookkOOOOCCk..',
    '.....kooooookk................kkoookoookkkkkk...',
    '...kkooooook....................kkkooooook......',
    '..kooooookk........................kkooook......',
    '..koocckk............................kkcck......',
    '...kkkk................................kk.......',
    '................................................',
    '................................................',
  ],
  [
    '....kk..........................................',
    '...kook..........................kk..kkk........',
    '..koook.........................kookkoook.......',
    '.koook.....kkkk.................koOoooOok.......',
    '.kokk....kkkyokkkkkkkkkkkkkkkkkkkooookoook......',
    '.koook..kkokookykyykyykykoykokykooookoooook.....',
    '.kokookkokkoookokookookokookokokoookookkkkkkk...',
    '..koooookokoooOoookoookkyokyoyokoooooooaaAoook..',
    '...kokookoOoooooookooookooOooooOoookooooooooonk.',
    '....kkooooooooooooOooooOooooooooookokooooooccck.',
    '......kkooooorrooooocccccooooooooooooocccccmmk..',
    '........kooooooooccccccccccoooooocoocccckkckk...',
    '.........kkoooookkkkkkkkkccccccookkkkkkk..k.....',
    '...........kkooookOOk....kkcccccckOk............',
    '............kookokOOOk.....kkookookk............',
    '.............kooookOOk.......kooookOk...........',
    '..............kokookCCk.......koookOk...........',
    '...............kooookk........koooCCk...........',
    '................koook.........kookkk............',
    '.................kocck........kcck..............',
    '..................kkk..........kk...............',
    '................................................',
  ],
];
const LEAP_SCALE = 0.8;
const leapSprites = new Map();
function leapSprite(pose, P) {
  const key = `${pose ? 1 : 0}${P === INK ? 'i' : 'p'}`;
  if (!leapSprites.has(key)) {
    const T = SCREEN_TIGER_PALETTE;
    const pal = P === INK
      ? { k: T.k, o: T.o, O: T.O, c: T.c, C: T.C, y: T.y, a: T.a, A: T.A, n: T.n, m: T.m, e: T.e, r: T.r }
      : { k: P.k, o: P.c, O: P.G, c: '#fffdf2', C: P.c, y: P.c, a: P.c, A: P.c, n: P.G, m: P.G, e: P.c, r: P.G };
    leapSprites.set(key, makeSprite(LEAP_ROWS[pose ? 1 : 0], pal));
  }
  return leapSprites.get(key);
}
export function drawLeapTiger(ctx, x, y, angle, size = 1, squash = 0.6, pose = 0, P = INK) {
  const img = leapSprite(pose, P);
  const sc = size * LEAP_SCALE;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (Math.cos(angle) < 0) ctx.scale(1, -1);
  ctx.scale(sc, sc * Math.min(1, squash / 0.6));
  // (Its middle, the barrel, on the point it's travelling along.)
  ctx.drawImage(img, -24, -10);
  ctx.restore();
}

// A spring from one place to another in a long arc. First its eyes open at `from` (0.7 s: `warn`) and the leap
// is sketched in dry brush; then it goes. A feint (`real: false`) has no eyebrows and never comes.
export class Leap {
  constructor({ from, to, peak = 26, warn = 0.7, time = 0.7, real = true, size = 0.85, eyes = true, slowPose = false, trail = false, paper = false }) {
    Object.assign(this, { from, to, peak, warn, time, real, size, eyes, slowPose, trail, paper });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.landed = false;
    this.splashed = false;
    this.path = [];
    for (let i = 0; i <= 28; i++) this.path.push(this.at(i / 28));
  }

  at(u) {
    return [lerp(this.from.x, this.to.x, u), lerp(this.from.y, this.to.y, u) - this.peak * 4 * u * (1 - u)];
  }

  get u() { return clampTo((this.age - this.warn) / this.time, 0, 1); }

  get active() { return this.real && this.age >= this.warn && this.age < this.warn + this.time; }

  update(dt) {
    this.age += dt;
    if (this.real && !this.landed && this.age >= this.warn + this.time) this.landed = true;
  }

  isGone() { return this.age >= (this.real ? this.warn + this.time + 0.12 : this.warn + 0.2); }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [x, y] = this.at(this.u);
    const [ax, ay] = this.at(Math.max(0, this.u - 0.02));
    const [bx, by] = this.at(Math.min(1, this.u + 0.02));
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len; const uy = (by - ay) / len;
    const half = 12 * this.size;
    const s = clampTo((px - x) * ux + (py - y) * uy, -half, half);
    return Math.hypot(px - (x + ux * s), py - (y + uy * s)) - 4 * this.size;
  }

  draw(ctx) {
    if (this.age < this.warn) {
      const k = this.age / this.warn;
      sketch(ctx, this.path, this.real ? 0.35 + 0.4 * k : 0.35);
      if (this.eyes) drawEyes(ctx, this.from.x, this.from.y, { brows: this.real, open: ease(k * 3), look: Math.sign(this.to.x - this.from.x), size: this.trail ? 1.5 : 1 });
      return;
    }
    if (!this.real || this.age >= this.warn + this.time + 0.12) return;
    const u = this.u;
    const [x, y] = this.at(u);
    const [bx, by] = this.at(Math.min(1, u + 0.03));
    const [ax, ay] = this.at(Math.max(0, u - 0.03));
    if (this.trail) {
      // The ink it drags behind it: its own shape, smeared.
      ctx.save();
      ctx.fillStyle = INK.k;
      for (let i = 1; i <= 5; i++) {
        const [tx, ty] = this.at(Math.max(0, u - i * 0.045));
        ctx.globalAlpha = 0.34 - i * 0.055;
        ctx.beginPath(); ctx.ellipse(tx, ty, 15 * this.size, (7 - i) * this.size, Math.atan2(by - ay, bx - ax), 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
    if (this.paper) { drawPaperTiger(ctx, x, y, Math.atan2(by - ay, bx - ax), this.size); return; }
    drawLeapTiger(ctx, x, y, Math.atan2(by - ay, bx - ax), this.size, this.slowPose ? 0.85 : 0.6, this.slowPose ? 1 : 0);
  }
}

// Ink thrown up where it lands: a crown of blots, up and out, then down.
export function splash(Shot, bullets, x, y, n = 6, make = null) {
  for (let i = 0; i < n; i++) {
    const s = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    const shot = new Shot({ x, y: y - 2, vx: s * 42 + (Math.random() - 0.5) * 8, vy: -(34 + 30 * (1 - Math.abs(s))), gravity: 110, art: i % 2 ? 'tgDrop' : 'tgBlot', life: 1.5 });
    bullets.push(make ? make(shot) : shot);
  }
  sfx('splash');
}

// ---------------------------------------------------------------- the brush

// One stroke of the great brush from (x1, y1) to (x2, y2). Sketched first (dry, dotted), then painted in a
// blink: the first `wall` of it thick and black, wet (it hurts) for `wet` seconds; the rest a dry tail of
// streaks with gaps you can slip through.
export class Stroke {
  constructor({ x1, y1, x2, y2, warn = 0.75, paint = 0.3, wet = 1.5, thick = 8, wall = 0.64 }) {
    Object.assign(this, { x1, y1, x2, y2, warn, paint, wet, thick });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.len = Math.hypot(x2 - x1, y2 - y1) || 1;
    this.ux = (x2 - x1) / this.len;
    this.uy = (y2 - y1) / this.len;
    this.wallLen = this.len * wall;
    this.dashes = [];
    for (let s = this.wallLen + 12; s < this.len - 3; s += 19) this.dashes.push([s, Math.min(this.len, s + 6)]);
    this.pts = [];
    for (let s = 0; s <= this.len; s += 3) this.pts.push([x1 + this.ux * s, y1 + this.uy * s]);
  }

  get done() { return clampTo((this.age - this.warn) / this.paint, 0, 1) * this.len; }

  get active() { return this.age >= this.warn && this.age < this.warn + this.paint + this.wet; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.paint + this.wet + 0.5; }

  seg(px, py, s0, s1) {
    const s = clampTo((px - this.x1) * this.ux + (py - this.y1) * this.uy, s0, s1);
    return Math.hypot(px - (this.x1 + this.ux * s), py - (this.y1 + this.uy * s));
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const done = this.done;
    let d = this.seg(px, py, 0, Math.min(done, this.wallLen)) - this.thick / 2;
    for (const [s0, s1] of this.dashes) if (done >= s1) d = Math.min(d, this.seg(px, py, s0, s1) - 1.5);
    return d;
  }

  draw(ctx) {
    const { x1, y1, ux, uy } = this;
    if (this.age < this.warn) { sketch(ctx, this.pts, 0.3 + 0.4 * (this.age / this.warn)); return; }
    const done = this.done;
    const after = this.age - this.warn - this.paint - this.wet;
    ctx.save();
    if (after > 0) ctx.globalAlpha = Math.max(0, 0.5 * (1 - after / 0.5));
    const nx = -uy; const ny = ux;
    const w0 = this.thick / 2 + 0.5;
    const end = Math.min(done, this.wallLen);
    // The wall: pressed down hard, lifting a little toward the tail.
    ctx.fillStyle = after > 0 ? INK.g : INK.k;
    ctx.beginPath();
    ctx.arc(x1, y1, w0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    const w1 = w0 * (1 - 0.35 * (end / this.wallLen));
    ctx.moveTo(x1 + nx * w0, y1 + ny * w0);
    ctx.lineTo(x1 + ux * end + nx * w1, y1 + uy * end + ny * w1);
    ctx.lineTo(x1 + ux * end - nx * w1, y1 + uy * end - ny * w1);
    ctx.lineTo(x1 - nx * w0, y1 - ny * w0);
    ctx.fill();
    // Wet: a grey shine along it.
    if (after <= 0) {
      ctx.strokeStyle = INK.G; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1 + nx * 1.5 + ux * 2, y1 + ny * 1.5 + uy * 2); ctx.lineTo(x1 + ux * end * 0.8 + nx * 1.5, y1 + uy * end * 0.8 + ny * 1.5); ctx.stroke();
    }
    // The dry tail: streaks.
    ctx.strokeStyle = after > 0 ? INK.G : INK.k; ctx.lineWidth = 3; ctx.lineCap = 'butt';
    for (const [s0, s1] of this.dashes) {
      if (done < s1) continue;
      ctx.beginPath(); ctx.moveTo(x1 + ux * s0, y1 + uy * s0); ctx.lineTo(x1 + ux * s1, y1 + uy * s1); ctx.stroke();
      ctx.fillStyle = INK.g; ctx.fillRect(Math.round(x1 + ux * (s1 + 3)), Math.round(y1 + uy * (s1 + 3)), 2, 1);
    }
    // The brush itself, while it paints: a bamboo handle and a fat wet tuft.
    if (this.age < this.warn + this.paint + 0.08) {
      const bx = x1 + ux * done; const by = y1 + uy * done;
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx - ux * 2 + 3, by - uy * 2 - 4); ctx.lineTo(bx + 12, by - 20); ctx.stroke();
      ctx.fillStyle = INK.k;
      ctx.beginPath(); ctx.ellipse(bx + 1, by - 2, 4, 5, 0.5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}

// The painter's small red seal, stamped down where you were standing: "Signed."
export class Seal {
  constructor({ x, y, size = 18, warn = 0.85, life = 0.4, round = false, big = false }) {
    Object.assign(this, { x, y, size, warn, life, round, big });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.rang = false;
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.life; }

  update(dt) {
    this.age += dt;
    if (!this.rang && this.age >= this.warn) { this.rang = true; sfx(this.big ? 'boom' : 'thud'); cue('swipe', 0.5, this.big ? 0.4 : 0.2); }
  }

  isGone() { return this.age >= this.warn + this.life + 0.7; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const h = this.size / 2;
    if (this.round) return Math.hypot(px - this.x, py - this.y) - h;
    return Math.hypot(Math.max(Math.abs(px - this.x) - h, 0), Math.max(Math.abs(py - this.y) - h, 0));
  }

  draw(ctx) {
    const h = this.size / 2;
    const x = Math.round(this.x - h); const y = Math.round(this.y - h);
    ctx.save();
    if (this.round) {
      // The round seal: it fills the cage.
      if (this.age < this.warn) {
        const k = this.age / this.warn;
        ctx.globalAlpha = Math.floor(this.age * (8 + 10 * k)) % 2 ? 0.95 : 0.5;
        ctx.strokeStyle = INK.r; ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(this.x, this.y, h - 1, i * (TAU / 8) + 0.1, i * (TAU / 8) + 0.5); ctx.stroke(); }
        // (It comes down from above: a shadow that tightens.)
        ctx.globalAlpha = 0.1 + 0.16 * k;
        ctx.fillStyle = INK.R;
        ctx.beginPath(); ctx.arc(this.x, this.y, h * (0.35 + 0.65 * k), 0, TAU); ctx.fill();
      } else {
        const after = this.age - this.warn - this.life;
        ctx.globalAlpha = after > 0 ? Math.max(0, 0.6 * (1 - after / 0.7)) : 1;
        ctx.fillStyle = INK.R; ctx.beginPath(); ctx.arc(this.x, this.y, h, 0, TAU); ctx.fill();
        ctx.fillStyle = INK.r; ctx.beginPath(); ctx.arc(this.x, this.y, h - 1.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = INK.y; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(this.x, this.y, h * 0.72, 0, TAU); ctx.stroke();
        // Carved marks: gold showing through.
        ctx.fillStyle = INK.y;
        const q = Math.max(3, Math.round(h * 0.26));
        for (const [gx, gy] of [[-1, -1], [0.15, -1], [-1, 0.15], [0.15, 0.15]]) {
          const cx = Math.round(this.x + gx * q * 1.25); const cy = Math.round(this.y + gy * q * 1.25);
          ctx.fillRect(cx, cy, q, 1.5); ctx.fillRect(cx, cy, 1.5, q + 1); ctx.fillRect(cx + q - 1.5, cy + 2, 1.5, q - 1); ctx.fillRect(cx + 1, cy + q, q - 1, 1.5);
        }
      }
      ctx.restore();
      return;
    }
    if (this.age < this.warn) {
      // Where it will come down: its corners, blinking.
      ctx.globalAlpha = Math.floor(this.age * 12) % 2 ? 0.9 : 0.45;
      ctx.fillStyle = INK.r;
      for (const [cx, cy] of [[x, y], [x + this.size - 4, y], [x, y + this.size - 1], [x + this.size - 4, y + this.size - 1]]) ctx.fillRect(cx, cy, 4, 1);
      for (const [cx, cy] of [[x, y], [x + this.size - 1, y], [x, y + this.size - 4], [x + this.size - 1, y + this.size - 4]]) ctx.fillRect(cx, cy, 1, 4);
    } else {
      const after = this.age - this.warn - this.life;
      ctx.globalAlpha = after > 0 ? Math.max(0, 0.6 * (1 - after / 0.7)) : 1;
      ctx.fillStyle = INK.R; ctx.fillRect(x, y, this.size, this.size);
      ctx.fillStyle = INK.r; ctx.fillRect(x + 1, y + 1, this.size - 2, this.size - 2);
      // Four carved marks, gold showing through.
      ctx.fillStyle = INK.y;
      const q = Math.floor(this.size / 4);
      for (const [gx, gy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const cx = x + 3 + gx * (q * 2); const cy = y + 3 + gy * (q * 2);
        ctx.fillRect(cx, cy, q, 1); ctx.fillRect(cx, cy, 1, q + 1); ctx.fillRect(cx + q - 1, cy + 2, 1, q - 1);
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- bamboo

// A stalk of ink bamboo. A dab of the brush on the floor, then three quick strokes: joint, joint, leaf. It stands
// as a post from the floor to the top of the box, its leaves showing on the `rows` they'll flick off along.
export class Stalk {
  constructor({ x, box, rows, warn = 0.6, grow = 0.36, stand = 1.6, w = 4 }) {
    Object.assign(this, { x, box, rows, warn, grow, stand, w });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.flicked = false;
    this.cut = 0;
  }

  get reach() {
    const u = (this.age - this.warn) / this.grow;
    if (u < 0) return 0;
    return (this.box.h - 2) * Math.min(1, Math.ceil(u * 3 + 0.001) / 3);
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.grow + this.stand; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.grow + this.stand + 0.35; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const floor = this.box.y + this.box.h;
    const dx = Math.max(Math.abs(px - this.x) - this.w / 2, 0);
    const dy = Math.max(floor - this.reach - py, 0, py - floor);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const floor = this.box.y + this.box.h;
    const x = Math.round(this.x - this.w / 2);
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.5 : 0.95;
      ctx.fillStyle = INK.k;
      ctx.fillRect(x - 2, floor - 2, this.w + 4, 2);
      ctx.fillRect(x, floor - 3, this.w, 1);
      ctx.fillStyle = INK.g;
      ctx.fillRect(x + 1, floor - 6, 1, 3);
      ctx.restore();
      return;
    }
    const after = this.age - this.warn - this.grow - this.stand;
    if (after > 0) ctx.globalAlpha = Math.max(0, 0.6 * (1 - after / 0.35));
    const r = Math.round(this.reach);
    if (after > 0 && this.cut) {
      // Cut through by the tail: the stump stays, the top slides off and drops.
      const cutY = Math.round(this.cut);
      ctx.fillStyle = INK.k;
      ctx.fillRect(x, cutY, this.w, floor - cutY);
      ctx.save();
      ctx.translate(this.x + after * 26, cutY + after * after * 260);
      ctx.rotate(after * 2.2);
      ctx.fillRect(-this.w / 2, -(cutY - (floor - r)), this.w, cutY - (floor - r));
      ctx.restore();
      ctx.fillStyle = INK.c;
      ctx.fillRect(x, cutY, this.w, 1);
      ctx.restore();
      return;
    }
    ctx.fillStyle = INK.k;
    ctx.fillRect(x, floor - r, this.w, r);
    ctx.fillStyle = '#3c4a34';
    ctx.fillRect(x + 1, floor - r, 1, r);
    // Joints: a pale ring every so often.
    ctx.fillStyle = INK.G;
    for (let y = floor - 12; y > floor - r; y -= 14) ctx.fillRect(x - 1, Math.round(y), this.w + 2, 1);
    // Its leaves, waiting on their rows.
    if (!this.flicked && r >= this.box.h - 3) {
      ctx.fillStyle = INK.k;
      for (const [y, dir] of this.rows) {
        for (const s of dir ? [dir] : [-1, 1]) {
          const lx = Math.round(this.x + s * (this.w / 2));
          ctx.fillRect(s > 0 ? lx : lx - 6, Math.round(y), 6, 1);
          ctx.fillRect(s > 0 ? lx + 1 : lx - 5, Math.round(y) - 1, 4, 1);
          ctx.fillRect(s > 0 ? lx + 1 : lx - 5, Math.round(y) + 1, 4, 1);
        }
      }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- paw prints

// One paw print stamping down: an outline first (`warn`), then ink (it hurts), then a dry grey mark.
export class Print {
  constructor({ x, y, angle = 0, warn = 0.42, life = 0.5, r = 4.6, blot = false }) {
    Object.assign(this, { x, y, angle, warn, life, r, blot });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.life; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.life + 0.8; }

  edgeDistance(px, py) { return this.active ? Math.hypot(px - this.x, py - this.y) - this.r : Infinity; }

  draw(ctx) {
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y));
    const after = this.age - this.warn - this.life;
    if (this.age < this.warn) ctx.globalAlpha = 0.25 + 0.45 * (this.age / this.warn);
    else if (after > 0) ctx.globalAlpha = Math.max(0, 0.45 * (1 - after / 0.8));
    ctx.fillStyle = this.age < this.warn || after > 0 ? INK.g : INK.k;
    if (this.blot) {
      // The blot it all starts from: a splat.
      ctx.beginPath(); ctx.arc(0, 0, this.r, 0, TAU); ctx.fill();
      for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(Math.cos(i * 1.05 + 0.4) * (this.r + 2)), Math.round(Math.sin(i * 1.05 + 0.4) * (this.r + 2)), 2, 2);
    } else {
      ctx.rotate(this.angle + Math.PI / 2);
      ctx.scale(this.r / 4.6, this.r / 4.6);
      // The pad, and four toes ahead of it.
      ctx.beginPath(); ctx.ellipse(0, 1.5, 3.2, 2.6, 0, 0, TAU); ctx.fill();
      for (const [tx, ty] of [[-3.4, -1.6], [-1.2, -3.4], [1.2, -3.4], [3.4, -1.6]]) { ctx.beginPath(); ctx.arc(tx, ty, 1.25, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the fold

// An end panel of the screen swinging shut like a door. Its fold line glows first (`warn`); then the panel
// swings (`swing` seconds) and what's painted on it, rocks and a pine branch, is solid until it's shut.
export class FoldPanel {
  constructor({ x, y, w, h, hinge = 'left', warn = 0.9, swing = 0.42 }) {
    Object.assign(this, { x, y, w, h, hinge, warn, swing });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
  }

  get active() { return this.age >= this.warn && this.age < this.warn + this.swing; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.swing; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    return Math.hypot(Math.max(this.x - px, 0, px - (this.x + this.w)), Math.max(this.y - py, 0, py - (this.y + this.h)));
  }

  draw(ctx) {
    const foldX = this.hinge === 'left' ? this.x + this.w : this.x;
    ctx.save();
    if (this.age < this.warn) {
      // The fold line, glowing, and the panel that's about to go: a wash over it, blinking faster.
      const k = this.age / this.warn;
      const on = Math.floor(this.age * (6 + 10 * k)) % 2 === 0;
      ctx.fillStyle = `rgba(255, 244, 190, ${on ? 0.95 : 0.5})`;
      ctx.fillRect(Math.round(foldX) - 1, this.y, 2, this.h);
      ctx.fillStyle = `rgba(21, 17, 13, ${(0.12 + 0.2 * k).toFixed(3)})`;
      ctx.fillRect(this.x, this.y, this.w, this.h);
    } else {
      // Swinging: it narrows toward the edge of the box as it turns edge-on.
      const k = ease((this.age - this.warn) / this.swing);
      const w = this.w * (1 - k);
      const x = this.hinge === 'left' ? this.x : this.x + this.w - w;
      ctx.fillStyle = '#7a5a1c';
      ctx.fillRect(x, this.y, w, this.h);
      ctx.fillStyle = '#a8822e';
      ctx.fillRect(x + 1, this.y + 1, Math.max(0, w - 2), this.h - 2);
    }
    // What's painted on it: rocks at the foot, a pine branch leaning in from the top.
    const k = this.age < this.warn ? 0 : ease((this.age - this.warn) / this.swing);
    const sx = 1 - k;
    const ox = this.hinge === 'left' ? this.x : this.x + this.w * k;
    const px = (u) => Math.round(ox + u * this.w * sx);
    ctx.fillStyle = INK.k;
    const fy = this.y + this.h;
    ctx.fillRect(px(0.1), fy - 9, Math.ceil(9 * sx), 9);
    ctx.fillRect(px(0.45), fy - 14, Math.ceil(8 * sx), 14);
    ctx.fillStyle = INK.g;
    ctx.fillRect(px(0.15), fy - 8, Math.ceil(3 * sx), 3);
    ctx.fillRect(px(0.5), fy - 12, Math.ceil(3 * sx), 4);
    ctx.fillStyle = INK.k;
    for (let i = 0; i < 5; i++) {
      const u = 0.1 + i * 0.18;
      const y = this.y + 6 + i * 4;
      ctx.fillRect(px(u), y, Math.ceil(5 * sx), 2);
      ctx.fillRect(px(u + 0.05), y - 3, 1, 3);
      ctx.fillRect(px(u + 0.12), y + 2, 1, 3);
    }
    ctx.restore();
  }
}

// Its tail, lashing across the box along a row (sketched first): orange and striped, the only colour it has.
export class Tail {
  constructor({ y, box, dir = 1, warn = 0.7, time = 0.32, stay = 0.22, half = 4 }) {
    Object.assign(this, { y, box, dir, warn, time, stay, half });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.x0 = box.x;
    this.x1 = box.x + box.w;
    this.cracked = false;
  }

  get tip() { return clampTo((this.age - this.warn) / this.time, 0, 1); }

  get active() { return this.age >= this.warn && this.age < this.warn + this.time + this.stay; }

  update(dt) {
    this.age += dt;
    if (!this.cracked && this.age >= this.warn) { this.cracked = true; sfx('whoosh'); }
  }

  isGone() { return this.age >= this.warn + this.time + this.stay + 0.1; }

  span() {
    const reach = (this.x1 - this.x0) * this.tip;
    return this.dir > 0 ? [this.x0, this.x0 + reach] : [this.x1 - reach, this.x1];
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [a, b] = this.span();
    return Math.hypot(Math.max(a - px, 0, px - b), Math.max(Math.abs(py - this.y) - this.half, 0));
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      const pts = [];
      for (let x = this.x0; x < this.x1; x += 3) pts.push([x, this.y]);
      sketch(ctx, pts, 0.35 + 0.45 * (this.age / this.warn));
      ctx.restore();
      return;
    }
    const [a, b] = this.span();
    const wave = (x) => Math.sin(x * 0.16 + this.age * 30) * 1.5;
    for (let x = Math.round(a); x < b; x += 2) {
      const y = Math.round(this.y + wave(x));
      ctx.fillStyle = INK.k;
      ctx.fillRect(x, y - this.half, 2, this.half * 2);
      ctx.fillStyle = Math.floor(x / 8) % 2 ? INK.t : INK.k;
      ctx.fillRect(x, y - this.half + 1, 2, this.half * 2 - 2);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- claws, the cage, the roar, gold leaf, teeth
// (draft, 12 Dec 2026: the second pass, to make the fight punchier.)

// Three claws raked across the paper from (x1, y1) to (x2, y2). Sketched dry first; then the cut, quick as a
// blink: the paper tears and the black behind it shows, and for a moment the tear is sharp. It leaves a scar.
export class ClawRake {
  constructor({ x1, y1, x2, y2, warn = 0.42, cut = 0.1, stay = 0.3, spread = 7, n = 3, quiet = false }) {
    Object.assign(this, { x1, y1, x2, y2, warn, cut, stay, spread, n, quiet });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.len = Math.hypot(x2 - x1, y2 - y1) || 1;
    this.ux = (x2 - x1) / this.len;
    this.uy = (y2 - y1) / this.len;
    this.rang = false;
  }

  get cutLen() { return clampTo((this.age - this.warn) / this.cut, 0, 1) * this.len; }

  get active() { return this.age >= this.warn && this.age < this.warn + this.cut + this.stay; }

  update(dt) {
    this.age += dt;
    if (!this.rang && this.age >= this.warn) { this.rang = true; if (!this.quiet) sfx('slash'); }
  }

  isGone() { return this.age >= this.warn + this.cut + this.stay + 0.8; }

  start(i) {
    const o = (i - (this.n - 1) / 2) * this.spread;
    // (The middle claw reaches a little further.)
    const back = Math.abs(o) * 0.35;
    return [this.x1 - this.uy * o + this.ux * back, this.y1 + this.ux * o + this.uy * back, this.len - back * 2];
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    let d = Infinity;
    for (let i = 0; i < this.n; i++) {
      const [sx, sy, len] = this.start(i);
      const s = clampTo((px - sx) * this.ux + (py - sy) * this.uy, 0, Math.min(this.cutLen, len));
      d = Math.min(d, Math.hypot(px - (sx + this.ux * s), py - (sy + this.uy * s)) - 1.9);
    }
    return d;
  }

  draw(ctx) {
    const { ux, uy } = this;
    const nx = -uy; const ny = ux;
    ctx.save();
    for (let i = 0; i < this.n; i++) {
      const [sx, sy, len] = this.start(i);
      if (this.age < this.warn) {
        const pts = [];
        for (let s = 0; s <= len; s += 3) pts.push([sx + ux * s, sy + uy * s]);
        sketch(ctx, pts, 0.35 + 0.5 * (this.age / this.warn));
        continue;
      }
      const after = this.age - this.warn - this.cut - this.stay;
      const reach = Math.min(this.cutLen, len);
      if (reach < 2) continue;
      const ex = sx + ux * reach; const ey = sy + uy * reach;
      const mx = sx + ux * reach * 0.45; const my = sy + uy * reach * 0.45;
      const spindle = (w, ox, oy) => {
        ctx.beginPath();
        ctx.moveTo(sx + ox, sy + oy);
        ctx.quadraticCurveTo(mx + nx * w + ox, my + ny * w + oy, ex + ox, ey + oy);
        ctx.quadraticCurveTo(mx - nx * w + ox, my - ny * w + oy, sx + ox, sy + oy);
        ctx.fill();
      };
      ctx.globalAlpha = after > 0 ? Math.max(0, 0.55 * (1 - after / 0.8)) : 1;
      // The torn edge of the paper curling up (pale), and the black behind it.
      ctx.fillStyle = INK.c;
      spindle(4.2, nx * 0.8, ny * 0.8);
      ctx.fillStyle = after > 0 ? INK.g : INK.k;
      spindle(3.2, 0, 0);
    }
    ctx.restore();
  }
}

// THE CAGE: the brush paints a ring round you, both ways at once from the back of it, and leaves one dry gap.
// Sketched first (the gap shows as the stretch with no dots). The ring is wet (it hurts) until the seal is down.
export class Cage {
  constructor({ x, y, r = 24, gapAt = 0, gap = 0.42, warn = 0.45, paint = BEAT, wet = 2, thick = 5 }) {
    Object.assign(this, { x, y, r, gapAt, gap, warn, paint, wet, thick });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.back = gapAt + Math.PI;
  }

  // How far round from the back the ink has got (each way).
  get swept() { return clampTo((this.age - this.warn) / this.paint, 0, 1) * (Math.PI - this.gap); }

  get active() { return this.age >= this.warn && this.age < this.warn + this.paint + this.wet; }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.warn + this.paint + this.wet + 0.45; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const a = this.swept;
    const at = Math.atan2(py - this.y, px - this.x) - this.back;
    const da = Math.abs(Math.atan2(Math.sin(at), Math.cos(at)));
    if (da <= a) return Math.abs(Math.hypot(px - this.x, py - this.y) - this.r) - this.thick / 2;
    let d = Infinity;
    for (const s of [-1, 1]) d = Math.min(d, Math.hypot(px - (this.x + Math.cos(this.back + s * a) * this.r), py - (this.y + Math.sin(this.back + s * a) * this.r)));
    return d - this.thick / 2;
  }

  draw(ctx) {
    const { x, y, r, back } = this;
    const full = Math.PI - this.gap;
    ctx.save();
    if (this.age < this.warn) {
      const pts = [];
      for (let a = -full; a <= full; a += 0.085) pts.push([x + Math.cos(back + a) * r, y + Math.sin(back + a) * r]);
      sketch(ctx, pts, 0.4 + 0.5 * (this.age / this.warn));
      ctx.restore();
      return;
    }
    const a = this.swept;
    const after = this.age - this.warn - this.paint - this.wet;
    if (after > 0) ctx.globalAlpha = Math.max(0, 0.5 * (1 - after / 0.45));
    ctx.lineCap = 'round';
    ctx.strokeStyle = after > 0 ? INK.g : INK.k; ctx.lineWidth = this.thick;
    ctx.beginPath(); ctx.arc(x, y, r, back - a, back + a); ctx.stroke();
    if (after <= 0) {
      // Wet: a grey shine on the inside of it.
      ctx.strokeStyle = INK.G; ctx.lineWidth = 1; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.arc(x, y, r - 1, back - a * 0.9, back + a * 0.9); ctx.stroke();
    }
    if (a >= full - 0.01) {
      // Where the brush ran dry, at each side of the gap: streaks that don't hurt.
      ctx.strokeStyle = INK.g; ctx.lineWidth = 1; ctx.lineCap = 'butt';
      for (const s of [-1, 1]) for (const [dr, reach] of [[-1.5, 0.2], [0.5, 0.13], [2, 0.07]]) {
        ctx.beginPath();
        if (s > 0) ctx.arc(x, y, r + dr, back + full, back + full + reach);
        else ctx.arc(x, y, r + dr, back - full - reach, back - full);
        ctx.stroke();
      }
    } else {
      // The two brushes, while they paint.
      ctx.fillStyle = INK.k;
      for (const s of [-1, 1]) {
        const bx = x + Math.cos(back + s * a) * r; const by = y + Math.sin(back + s * a) * r;
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx + 2, by - 3); ctx.lineTo(bx + 8, by - 14); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(bx, by, 4, 4.6, 0.5, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
}

// (12 Dec 2026, redrawn) What a roar looks like written down: a ring of big sumi brush strokes, each pressed hard
// and lifted to a dry tail, bowed outward like a shockwave. Drawn travelling right (they turn to face their way);
// the hit stays the same small round 3.
const GLYPHS = [
  // pressed at the top, swept down and back to a point
  ['..kkk.', '.kkkkk', '..kkkk', '...kkk', '...kkk', '...kk.', '..kk..', '..k...', '.k....'],
  // pressed at the bottom
  ['.k....', '..k...', '..kk..', '...kk.', '...kkk', '...kkk', '..kkkk', '.kkkkk', '..kkk.'],
  // fat in the middle, thin at both ends
  ['...k..', '...kk.', '....kk', '...kkk', '..kkkk', '...kkk', '....kk', '...kk.', '...k..'],
];
GLYPHS.forEach((rows, i) => defineBulletArt(`tgGlyph${i}`, { frames: [rows], palette: INK, radius: 3, rotate: true }));
// A painted bird off a panel (this one's beak is real).
defineBulletArt('tgBird', {
  frames: [['..kk...', '.kkkk.r', 'ckkkkk.', '.cckk..', '..k.k..'], ['..kk...', 'kkkkk.r', '.ckkkk.', '.cckk..', '..k.k..']],
  palette: INK,
  radius: 2.4,
  frameSeconds: 0.1,
});

// (12 Dec 2026, redrawn) THE ROAR's pictures, made once: its own head (the battle sprite's, bigger: see
// screenTigerRoarFace) looking either way, shut with the brows down, the jaw half down, and roaring; and the hole it
// tears in the screen, opening in three steps (ink behind, the torn edge's white fibres, paper flaps curling back).
const rhash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const HOLE_PAL = { k: '#1a120c', w: '#3a2a1c', c: '#f4e6c4', C: '#c8ae7c', o: '#9a7426', Y: '#fff4c8', s: 'rgba(40, 26, 10, 0.5)' };
const HOLE_R = 27;
function holeRows(R, curl) {
  const S = Math.ceil(HOLE_R * 2 + 22);
  const c = S / 2;
  const N = 22;
  const edge = (a) => {
    const f = ((((a / TAU) % 1) + 1) % 1) * N;
    const i = Math.floor(f);
    // a ragged tear: long ragged runs with sharp notches and splinters
    return R * (0.8 + 0.28 * lerp(rhash(i % N, 3), rhash((i + 1) % N, 3), f - i)) + (rhash(Math.floor(f * 3), 9) - 0.5) * 2.2;
  };
  // the flaps of paper: where, how wide (radians), how long, which way the tip bends
  const FLAPS = [[-2.3, 0.34, 9, 0.5], [-1.45, 0.3, 7, -0.4], [-0.55, 0.36, 10, 0.4], [0.35, 0.3, 8, -0.5], [1.2, 0.38, 11, 0.3], [2.05, 0.3, 8, -0.4], [2.85, 0.34, 10, 0.5]];
  const rows = [];
  for (let y = 0; y < S; y++) {
    let row = '';
    for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - c; const dy = y + 0.5 - c;
      const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx);
      const e = edge(a);
      let ch = '.';
      if (d < e - 1.2) ch = d < e - 4 ? 'w' : 'k';
      else if (d < e + 0.6) ch = rhash(x, y) < 0.55 ? 'Y' : 'k';
      for (const [fa, hw, len, bend] of FLAPS) {
        const L = len * curl;
        const t = (d - e + 1) / L;
        if (t < 0 || t > 1) continue;
        let da = a - fa - bend * t * t;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        const wide = hw * (1 - t) * (0.85 + 0.3 * rhash(Math.round(d), fa * 10));
        if (Math.abs(da) < wide) ch = t < 0.16 ? 'o' : da * bend > 0 ? 'C' : 'c';
        else if (Math.abs(da) < wide + 0.09 && ch === '.' && da * bend < 0) ch = 's';
      }
      row += ch;
    }
    rows.push(row);
  }
  return rows;
}
let ROAR_ART = null;
function roarArt() {
  if (ROAR_ART) return ROAR_ART;
  const faces = {};
  for (const face of [-1, 1]) {
    faces[face] = [0, 0.45, 1].map((mouth) => {
      const { rows, cx, cy } = screenTigerRoarFace({ mouth, face });
      return { img: makeSprite(rows, SCREEN_TIGER_PALETTE), cx, cy };
    });
  }
  const holes = [[0.45, 0.4], [0.75, 0.75], [1, 1]].map(([r, curl]) => makeSprite(holeRows(HOLE_R * r, curl), HOLE_PAL));
  ROAR_ART = { faces, holes };
  return ROAR_ART;
}

// Its face, torn through the paper to roar. Harmless itself; `open` is how wide the mouth is; `burst` (its age at
// the last roar) throws ink off it.
export class RoarHead {
  constructor({ x, y, life = 3, face = -1, box = null }) {
    Object.assign(this, { x, y, life, face, box });
    this.age = 0;
    this.open = 0;
    this.shown = 0;
    this.burst = -9;
    this.line = null;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) {
    this.age += dt;
    this.shown += (this.open - this.shown) * Math.min(1, dt * 22);
  }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const art = roarArt();
    const k = Math.min(1, this.age / 0.25, (this.life - this.age) / 0.25);
    if (k <= 0) return;
    const o = this.shown;
    const roaring = this.age - this.burst < 0.35;
    const shake = roaring ? Math.round(Math.sin(this.age * 90) * 1.5) : 0;
    const x = Math.round(this.x) + shake;
    const y = Math.round(this.y);
    // The quiet line: where its first roar won't reach.
    if (this.line !== null && this.open < 0.5) {
      const pts = [];
      for (let s = 18; s < 150; s += 4) pts.push([x + Math.cos(this.line) * s, y + Math.sin(this.line) * s]);
      sketch(ctx, pts, 0.75);
    }
    ctx.save();
    if (this.box) { const bx = this.box; ctx.beginPath(); ctx.rect(bx.x, bx.y, bx.w, bx.h); ctx.clip(); }
    // The hole, tearing open; then the head pushes through it (a breath in: it rises a pixel, brows down).
    const hole = art.holes[k < 0.4 ? 0 : k < 0.8 ? 1 : 2];
    // (its skull kept a little in from the box's ends, so the face isn't cut in half by the frame)
    const b = this.box;
    const sx = Math.round(b ? clampTo(x - this.face * 10, b.x + 15, b.x + b.w - 15) : x - this.face * 10);
    const hx = sx + this.face * 4; const hy = y;
    ctx.drawImage(hole, Math.round(hx - hole.width / 2), Math.round(hy - hole.height / 2));
    const frame = art.faces[this.face][o > 0.75 ? 2 : o > 0.2 ? 1 : 0];
    const inhale = this.line !== null && this.open < 0.5 && this.age > BEAT ? -1 : 0;
    ctx.globalAlpha = Math.min(1, k * 1.3);
    const rise = Math.round((1 - k) * 6); // still coming forward out of the dark
    ctx.drawImage(frame.img, sx - frame.cx, y - 1 + inhale + rise - frame.cy);
    ctx.globalAlpha = 1;
    // Ink thrown off it as it roars.
    const sp = this.age - this.burst;
    if (sp >= 0 && sp < 0.32) {
      const mx = sx + this.face * 14; const my = y + 8;
      ctx.fillStyle = INK.k;
      for (let i = 0; i < 12; i++) {
        const a = 0.15 + rhash(i, Math.floor(this.burst * 10)) * (Math.PI - 0.3);
        const r = 10 + sp * (70 + rhash(i, 7) * 60);
        const sz = rhash(i, 4) < 0.35 ? 2 : 1;
        ctx.globalAlpha = 1 - sp / 0.32;
        ctx.fillRect(Math.round(mx + Math.cos(a) * r), Math.round(my + Math.sin(a) * r), sz, sz);
      }
    }
    ctx.restore();
  }
}

// A flake of gold leaf that turns into a blade. It flutters down to where it will hang (harmless), stops and
// turns edge-on (its line sketched: `aim` seconds), then goes, fast. `target`: it turns to face that, as it stops.
export class LeafBlade {
  constructor({ x0, y0, x, y, drift = 1.3, aim = 0.62, angle = 0, target = null, speed = 150, box }) {
    Object.assign(this, { x0, y0, drift, aim, angle, target, speed, box });
    this.rest = { x, y };
    this.x = x0;
    this.y = y0;
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.aimed = false;
    this.sway = Math.random() * TAU;
  }

  get active() { return this.age >= this.drift + this.aim; }

  update(dt) {
    this.age += dt;
    if (this.age < this.drift) {
      const u = ease(this.age / this.drift);
      this.x = lerp(this.x0, this.rest.x, u) + Math.sin(this.age * 7 + this.sway) * 5 * (1 - u);
      this.y = lerp(this.y0, this.rest.y, u);
      return;
    }
    if (!this.aimed) {
      this.aimed = true;
      this.x = this.rest.x; this.y = this.rest.y;
      if (this.target) this.angle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
    }
    if (!this.active) return;
    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;
  }

  isGone() {
    const b = this.box;
    return this.active && (this.x < b.x - 14 || this.x > b.x + b.w + 14 || this.y < b.y - 14 || this.y > b.y + b.h + 14);
  }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const ux = Math.cos(this.angle); const uy = Math.sin(this.angle);
    const s = clampTo((px - this.x) * ux + (py - this.y) * uy, -5, 5);
    return Math.hypot(px - (this.x + ux * s), py - (this.y + uy * s)) - 1.7;
  }

  draw(ctx) {
    const x = this.x; const y = this.y;
    if (this.age < this.drift) {
      // A square of leaf, turning over as it falls.
      const w = Math.abs(Math.cos(this.age * 6 + this.sway)) * 3 + 1;
      ctx.fillStyle = INK.k; ctx.fillRect(Math.round(x - w - 1), Math.round(y - 4), Math.round(w * 2 + 2), 8);
      ctx.fillStyle = INK.Y; ctx.fillRect(Math.round(x - w), Math.round(y - 3), Math.round(w * 2), 6);
      ctx.fillStyle = '#fffbe6'; ctx.fillRect(Math.round(x - w), Math.round(y - 3), 1, 2);
      return;
    }
    const ux = Math.cos(this.angle); const uy = Math.sin(this.angle);
    if (!this.active) {
      const k = (this.age - this.drift) / this.aim;
      const pts = [];
      for (let s = 8; s < 170; s += 3) {
        const qx = x + ux * s; const qy = y + uy * s;
        if (qx < this.box.x || qx > this.box.x + this.box.w || qy < this.box.y || qy > this.box.y + this.box.h) break;
        pts.push([qx, qy]);
      }
      sketch(ctx, pts, 0.4 + 0.5 * k);
    } else {
      // Flakes off it as it flies.
      ctx.fillStyle = INK.Y;
      for (const s of [9, 15]) ctx.fillRect(Math.round(x - ux * s + Math.sin(this.age * 40 + s) * 1.5), Math.round(y - uy * s), 1, 1);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.angle);
    const blink = !this.active && Math.floor(this.age * 14) % 2;
    // The blade: a long sliver of leaf, dark-edged, a hard light down the middle.
    ctx.fillStyle = INK.k;
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(0, -3.2); ctx.lineTo(-7, 0); ctx.lineTo(0, 3.2); ctx.fill();
    ctx.fillStyle = blink ? '#fffbe6' : INK.Y;
    ctx.beginPath(); ctx.moveTo(6.5, 0); ctx.lineTo(0, -2); ctx.lineTo(-5.5, 0); ctx.lineTo(0, 2); ctx.fill();
    ctx.fillStyle = '#fffbe6';
    ctx.fillRect(-3, -0.5, 8, 1);
    ctx.restore();
  }
}

// TEETH. Jaws of raw ink that shut across a stretch of the box: from the top and bottom (`axis: 'x'`, between
// x = lo and hi) or from the two sides (`axis: 'y'`, between y = lo and hi). The fangs show at the edges first.
export class Jaw {
  constructor({ axis = 'x', lo, hi, box, warn = BEAT * 2, hold = 0.3, quiet = false }) {
    Object.assign(this, { axis, lo, hi, box: { ...box }, warn, hold, quiet });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.rang = false;
  }

  // (It stops hurting a moment before it opens.)
  get active() { return this.age >= this.warn && this.age < this.warn + this.hold - 0.08; }

  update(dt) {
    this.age += dt;
    if (!this.rang && this.age >= this.warn) { this.rang = true; if (!this.quiet) { sfx('clack'); cue('roar', 0.4, 0.22); } }
  }

  isGone() { return this.age >= this.warn + this.hold + 0.3; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const v = this.axis === 'x' ? px : py;
    return Math.max(this.lo - v, 0, v - this.hi);
  }

  draw(ctx) {
    const b = this.box;
    const L = this.hi - this.lo;
    const D = (this.axis === 'x' ? b.h : b.w) / 2;
    // (s along the stretch, d in from the edge, which side.)
    const P = (s, d, side) => (this.axis === 'x'
      ? [this.lo + s, side ? b.y + b.h - d : b.y + d]
      : [side ? b.x + b.w - d : b.x + d, this.lo + s]);
    const n = Math.max(2, Math.round(L / 8));
    const tw = L / n;
    let shut;
    let alpha = 1;
    if (this.age < this.warn) {
      const k = this.age / this.warn;
      shut = 0.07 + 0.05 * k + (k > 0.75 ? 0.04 * Math.sin(this.age * 60) : 0);
      alpha = Math.floor(this.age * (6 + 10 * k)) % 2 ? 0.95 : 0.6;
      ctx.fillStyle = `rgba(21, 17, 13, ${(0.08 + 0.2 * k).toFixed(3)})`;
      if (this.axis === 'x') ctx.fillRect(this.lo, b.y, L, b.h); else ctx.fillRect(b.x, this.lo, b.w, L);
    } else {
      const since = this.age - this.warn;
      shut = since < this.hold ? Math.min(1, since / 0.07) : 1;
      if (since > this.hold) { alpha = Math.max(0, 1 - (since - this.hold) / 0.3); shut = 1 - 0.5 * ease((since - this.hold) / 0.3); }
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const side of [0, 1]) {
      const edge = shut * D;
      // The gum: black to the edge of the box.
      ctx.fillStyle = INK.k;
      ctx.beginPath();
      ctx.moveTo(...P(0, 0, side)); ctx.lineTo(...P(L, 0, side));
      for (let i = n; i >= 0; i--) {
        const tip = (i + side) % 2 === 0;
        ctx.lineTo(...P(i * tw, tip ? edge + 3.5 : Math.max(0, edge - 3.5), side));
      }
      ctx.fill();
      // The fangs: cream, one on each point.
      ctx.fillStyle = INK.c;
      for (let i = 0; i <= n; i++) {
        if ((i + side) % 2) continue;
        ctx.beginPath();
        ctx.moveTo(...P(i * tw, edge + 3, side));
        ctx.lineTo(...P(Math.max(0, i * tw - tw * 0.55), Math.max(0, edge - 3), side));
        ctx.lineTo(...P(Math.min(L, i * tw + tw * 0.55), Math.max(0, edge - 3), side));
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

// A panel of the screen turned over to show another painting. Its fold lines glow and what's coming shows faint
// (`warn`); it flips; the painting is out for `show` seconds, and then it turns back.
//   pine   needles come down the whole panel: get out of it.
//   wave   the foot of the panel floods (and the attack sends the surge along the floor).
//   birds  the top of the panel (and the attack sends the flock out along the top).
//   tiger  nothing in the panel itself: it's looking out of it (the attack springs it).
export class PaintPanel {
  constructor({ x, y, w, h, kind, warn = BEAT * 2.5, show = BEAT * 2.5 }) {
    Object.assign(this, { x, y, w, h, kind, warn, show });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.rang = false;
  }

  get active() { return this.kind !== 'tiger' && this.age >= this.warn + 0.12 && this.age < this.warn + this.show; }

  zone() {
    if (this.kind === 'pine') return [this.y, this.y + this.h];
    if (this.kind === 'wave') return [this.y + this.h - 30, this.y + this.h];
    if (this.kind === 'birds') return [this.y, this.y + 24];
    return null;
  }

  update(dt) {
    this.age += dt;
    if (!this.rang && this.age >= this.warn) { this.rang = true; sfx('clack'); }
  }

  isGone() { return this.age >= this.warn + this.show + 0.25; }

  edgeDistance(px, py) {
    if (!this.active) return Infinity;
    const [y0, y1] = this.zone();
    return Math.hypot(Math.max(this.x + 1 - px, 0, px - (this.x + this.w - 1)), Math.max(y0 - py, 0, py - y1));
  }

  // The picture, in ink. (`t`: null while it's only showing through.)
  paint(ctx, t) {
    const { x, y, w, h } = this;
    ctx.fillStyle = INK.k;
    if (this.kind === 'pine') {
      // A bough across the top, and its needles coming down.
      ctx.fillRect(x, y + 5, w, 3); ctx.fillRect(x + 4, y + 2, 3, 4); ctx.fillRect(x + w - 8, y + 7, 3, 4);
      for (let i = 0; i < 4; i++) for (const d of [-3, 0, 3]) ctx.fillRect(x + 3 + i * 5 + d, y + 8 + Math.abs(d) / 3, 1, 4);
      if (t !== null) {
        for (let i = 0; i < 16; i++) {
          const nx = x + 2 + ((i * 7) % (w - 4));
          const ny = y + 10 + ((t * 150 + i * 23) % (h - 12));
          ctx.fillRect(nx, Math.round(ny), 1, 6);
          if (i % 3 === 0) ctx.fillRect(nx + 1, Math.round(ny) + 2, 1, 3);
        }
      }
    } else if (this.kind === 'wave') {
      // A wave with a curl on it.
      const top = y + h - 30 + (t !== null ? Math.sin(t * 9) * 1.5 : 0);
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, top + 8);
      ctx.quadraticCurveTo(x + w * 0.3, top - 4, x + w * 0.55, top + 2);
      ctx.quadraticCurveTo(x + w * 0.85, top - 6, x + w, top + 6);
      ctx.lineTo(x + w, y + h);
      ctx.fill();
      ctx.fillStyle = INK.c;
      for (const [cx, cy] of [[0.3, 2], [0.8, 1]]) { ctx.fillRect(Math.round(x + w * cx) - 2, Math.round(top + cy), 4, 1); ctx.fillRect(Math.round(x + w * cx) + 2, Math.round(top + cy + 1), 2, 1); }
      ctx.fillStyle = INK.g;
      for (let i = 0; i < 3; i++) ctx.fillRect(x + 3 + i * 6, Math.round(top + 13 + i * 5), 6, 1);
    } else if (this.kind === 'birds') {
      // Three birds going up off a branch.
      ctx.fillRect(x, y + 22, w, 2);
      for (const [bx, by] of [[4, 6], [11, 12], [6, 17]]) {
        const flap = t !== null && Math.floor(t * 12 + bx) % 2;
        ctx.fillRect(x + bx, y + by, 4, 2);
        ctx.fillRect(x + bx - 2, y + by - (flap ? 2 : 0), 2, 1);
        ctx.fillRect(x + bx + 4, y + by - (flap ? 2 : 0), 2, 1);
        ctx.fillStyle = INK.r; ctx.fillRect(x + bx + 4, y + by + 1, 1, 1); ctx.fillStyle = INK.k;
      }
    } else {
      // The tiger, looking out: stripes, and its eyes.
      for (let i = 0; i < 4; i++) { ctx.fillRect(x + 3 + i * 4, y + 28 + (i % 2) * 2, 2, 9); ctx.fillRect(x + 3 + i * 4, y + 37 + (i % 2) * 2, 1, 4); }
      drawEyes(ctx, x + w / 2, y + 20, { size: 0.8, brows: true });
    }
  }

  draw(ctx) {
    const { x, y, w, h } = this;
    ctx.save();
    if (this.age < this.warn) {
      const k = this.age / this.warn;
      const on = Math.floor(this.age * (6 + 10 * k)) % 2 === 0;
      ctx.fillStyle = `rgba(255, 244, 190, ${on ? 0.95 : 0.5})`;
      ctx.fillRect(x - 1, y, 2, h); ctx.fillRect(x + w - 1, y, 2, h);
      // Where it will hurt, washed in; and the picture, faint.
      const z = this.zone();
      if (z) { ctx.fillStyle = `rgba(21, 17, 13, ${(0.1 + 0.16 * k).toFixed(3)})`; ctx.fillRect(x, z[0], w, z[1] - z[0]); }
      ctx.globalAlpha = 0.3 + 0.35 * k;
      this.paint(ctx, null);
      ctx.restore();
      return;
    }
    const since = this.age - this.warn;
    const left = this.warn + this.show - this.age;
    // Turning over: edge-on for a moment, then the new face.
    const turn = since < 0.12 ? since / 0.12 : left < 0 ? 1 + left / 0.25 : 1;
    const ww = Math.max(1, w * Math.abs(turn));
    const ox = x + (w - ww) / 2;
    ctx.fillStyle = '#7a5a1c';
    ctx.fillRect(ox, y, ww, h);
    ctx.fillStyle = '#ecd9a0';
    ctx.fillRect(ox + 1, y + 1, Math.max(0, ww - 2), h - 2);
    if (turn > 0.6) {
      ctx.beginPath(); ctx.rect(ox, y, ww, h); ctx.clip();
      this.paint(ctx, this.age);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the attacks

// Things that happen once, on the attack's own clock.
const cues = () => {
  const done = new Set();
  return (t, key, at, fn) => { if (t >= at && !done.has(key)) { done.add(key); fn(); } };
};

export const SCREEN_TIGER_ATTACKS = {
  // BRUSHSTROKES, and THE CAGE. (All timed in beats of its song.)
  tigerStrokes(box, density, { rand }) {
    const k = push(density);
    const full = k >= 0.6;
    // Which beats get a stroke, and which a cage (a cage takes a bar: sketch, paint, and the seal on the next bar).
    // (No stroke is still wet across a cage's gap for long: they come well before it.)
    const STROKES = full ? [0.5, 1.5, 9, 10, 17, 18] : [0.5, 3.5, 6.5, 9.5, 12.5, 15];
    const CAGES = full ? [4.5, 12.5, 20.5] : [18.5];
    const END = (CAGES[CAGES.length - 1] + 4) * BEAT;
    const once = cues();
    let t = 0;
    let n = 0;
    let last = null;
    return {
      duration: 0.3 + END + 1.3,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        STROKES.forEach((beat, i) => once(t, `s${i}`, 0.3 + beat * BEAT, () => {
          // Across, then down, then across: each one crosses the last. The thick end starts on a different
          // side each time.
          let s;
          if (n % 2 === 0) {
            const y1 = clampTo(soul.y + rand(-14, 14), b.y + 8, b.y + b.h - 8);
            const y2 = clampTo(y1 + rand(-26, 26), b.y + 6, b.y + b.h - 6);
            s = { x1: b.x - 2, y1, x2: b.x + b.w + 2, y2 };
          } else {
            // Through the wet part of the last one, so they cross.
            const cx = last ? clampTo(lerp(last.x1, last.x2, rand(0.25, 0.75)), b.x + 10, b.x + b.w - 10) : rand(b.x + 12, b.x + b.w - 12);
            const lean = rand(-22, 22);
            s = { x1: cx - lean, y1: b.y - 2, x2: cx + lean, y2: b.y + b.h + 2 };
          }
          if (Math.random() < 0.5) s = { x1: s.x2, y1: s.y2, x2: s.x1, y2: s.y1 };
          last = s;
          n++;
          bullets.push(new Stroke({ ...s, wet: full ? 0.9 : 1.6, warn: 0.7 - 0.15 * k }));
          sfx('whoosh');
        }));
        CAGES.forEach((beat, i) => once(t, `c${i}`, 0.3 + beat * BEAT, () => {
          // Round where you're standing. The gap opens on room to run into.
          const lastOne = i === CAGES.length - 1;
          const r = Math.min(lastOne && full ? 27 : 24, b.w / 2 - 6);
          const x = clampTo(soul.x, b.x + r + 1, b.x + b.w - r - 1);
          const y = clampTo(soul.y, b.y + r + 1, b.y + b.h - r - 1);
          // (And never behind a stalk of bamboo or a stroke that's still wet: the way to it is clear.)
          const posts = bullets.filter((o) => o instanceof Stalk && !o.isGone());
          const wet = bullets.filter((o) => o instanceof Stroke && o.age < o.warn + o.paint + o.wet - 0.6);
          const clear = (at) => {
            const gx = x + Math.cos(at) * (r + 12); const gy = y + Math.sin(at) * (r + 12);
            if (gx < b.x + 6 || gx > b.x + b.w - 6 || gy < b.y + 6 || gy > b.y + b.h - 6) return false;
            for (let u = 0; u <= 1; u += 0.125) {
              const qx = lerp(soul.x, gx, u); const qy = lerp(soul.y, gy, u);
              if (posts.some((o) => Math.abs(qx - o.x) < o.w / 2 + 6)) return false;
              if (wet.some((o) => o.seg(qx, qy, 0, o.len) < o.thick / 2 + 5)) return false;
            }
            return true;
          };
          let gapAt = rand(0, TAU);
          for (let tries = 0; tries < 24 && !clear(gapAt); tries++) gapAt = rand(0, TAU);
          const warn = 0.5 - 0.08 * k;
          const paint = BEAT * 1.1;
          const sealAt = BEAT * 4;
          bullets.push(new Cage({ x, y, r, gapAt, gap: lastOne && full ? 0.52 : 0.62, warn, paint, wet: sealAt - warn - paint + 0.35 }));
          // "Signed." The seal comes down on the bar and fills it.
          bullets.push(new Seal({ x, y, size: (r - 4) * 2, round: true, warn: sealAt, life: 0.3, big: lastOne }));
          sfx('whoosh');
        }));
      },
    };
  },

  // EYES IN THE PAINT.
  tigerPounce(box, density, { Shot, rand }) {
    const k = push(density);
    const N = k < 0.3 ? 3 : k > 0.8 ? 5 : 4;
    const EVERY = BAR;
    const FEINT = N - 2;
    const WARN = 0.7 - 0.1 * k;
    const BIG_AT = 0.5 + N * EVERY;
    const once = cues();
    let t = 0;
    let made = 0;
    let lastPanel = -1;
    const leaps = [];
    return {
      duration: BIG_AT + BEAT * 2 + 0.8 + 1.3,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        const xs = panelXs();
        const floor = b.y + b.h - 7;
        while (made < N && t >= 0.5 + made * EVERY) {
          // From a panel you're not in (so its eyes can be read), to one at least two along; mostly it comes down
          // where you are.
          const mine = xs.reduce((best, x, i) => (Math.abs(x - soul.x) < Math.abs(xs[best] - soul.x) ? i : best), 0);
          let a = Math.floor(rand(0, xs.length));
          for (let tries = 0; tries < 8 && (a === mine || a === lastPanel); tries++) a = Math.floor(rand(0, xs.length));
          let to = Math.random() < 0.7 ? mine : Math.floor(rand(0, xs.length));
          if (Math.abs(to - a) < 2) to = a < xs.length / 2 ? Math.min(xs.length - 1, a + 2) : Math.max(0, a - 2);
          lastPanel = to;
          const leap = new Leap({ from: { x: xs[a], y: b.y + 20 }, to: { x: xs[to], y: floor }, peak: 24, warn: WARN, time: 0.55, size: 1 });
          // Every other landing it turns and rakes at you instead of splashing.
          leap.rake = made % 2 === 1;
          bullets.push(leap);
          leaps.push(leap);
          if (made === FEINT) {
            // The feint: a second pair of eyes, no eyebrows, in another panel. It never comes.
            let f = (a + Math.ceil(xs.length / 2)) % xs.length;
            if (f === to) f = (f + 1) % xs.length;
            bullets.push(new Leap({ from: { x: xs[f], y: b.y + 20 }, to: { x: xs[(f + 2) % xs.length], y: floor }, peak: 24, warn: WARN, real: false }));
          }
          sfx('pounce');
          made++;
        }
        // The last: the whole length of the screen, the biggest it can make itself.
        once(t, 'big', BIG_AT, () => {
          const fromLeft = soul.x > b.x + b.w / 2;
          const from = { x: fromLeft ? b.x + 12 : b.x + b.w - 12, y: b.y + b.h - 12 };
          const to = { x: fromLeft ? b.x + b.w - 14 : b.x + 14, y: b.y + b.h - 10 };
          const leap = new Leap({ from, to, peak: Math.min(44, b.w * 0.42), warn: BEAT * 2, time: 0.8, size: b.w < 100 ? 1.4 : 1.75, trail: true });
          leap.big = true;
          bullets.push(leap);
          leaps.push(leap);
          sfx('pounce');
          cue('pounceOut', 1.2, 0);
        });
        for (const leap of leaps) {
          if (!leap.landed || leap.splashed) continue;
          leap.splashed = true;
          if (leap.big) {
            splash(Shot, bullets, leap.to.x, leap.to.y, 7 + Math.round(3 * k));
            cue(null, 0, 0.4);
          } else if (leap.rake) {
            const d = Math.hypot(soul.x - leap.to.x, soul.y - leap.to.y) || 1;
            const ux = (soul.x - leap.to.x) / d; const uy = (soul.y - leap.to.y) / d;
            bullets.push(new ClawRake({ x1: leap.to.x + ux * 6, y1: leap.to.y + uy * 6 - 3, x2: leap.to.x + ux * 58, y2: leap.to.y + uy * 58 - 3, warn: 0.4 - 0.06 * k }));
            splash(Shot, bullets, leap.to.x, leap.to.y, 2);
            cue('swipe', 0.5, 0.15);
          } else {
            splash(Shot, bullets, leap.to.x, leap.to.y, 5 + Math.round(3 * k));
            cue(null, 0, 0.15);
          }
        }
      },
    };
  },

  // QUICK BAMBOO, and the tail that cuts it down.
  tigerBamboo(box, density, { Shot, rand }) {
    const k = push(density);
    const ROUNDS = k < 0.3 ? 3 : 4;
    const EVERY = BEAT * 6;
    const COUNTS = [3, 3, 4, 4];
    let t = 0;
    let made = 0;
    const rounds = [];
    return {
      duration: 0.4 + ROUNDS * EVERY + 0.9,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        while (made < ROUNDS && t >= 0.4 + made * EVERY) {
          const n = Math.min(COUNTS[made], Math.max(2, Math.round(b.w / 26)));
          const last = made === ROUNDS - 1 && ROUNDS === 4;
          // Two of the four rows get leaves; the other two stay clear.
          const bandH = b.h / 4;
          const picks = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 2);
          const ys = picks.map((i) => b.y + bandH * (i + 0.5));
          const stalks = [];
          for (let i = 0; i < n; i++) {
            const x = b.x + (b.w * (i + 0.5)) / n + rand(-4, 4);
            const rows = ys.map((y) => [y, last ? 1 : 0]);
            const warn = 0.5 + i * 0.07;
            // (They all stand until the tail comes through, at the end of the round.)
            // (Never up through a cage the brush has painted round you: that would shut its gap.)
            if (bullets.some((o) => o instanceof Cage && !o.isGone() && Math.abs(x - o.x) < o.r + 8)) continue;
            const stalk = new Stalk({ x, box: { ...b }, rows, warn, stand: EVERY - warn - 0.36 + 0.05 });
            bullets.push(stalk);
            stalks.push(stalk);
          }
          sfx('creak');
          rounds.push({ at: t, stalks, ys, last, flicked: false, bird: null, tail: false, w: b.w, x0: b.x, top: b.y + 5, n: made });
          made++;
        }
        for (const r of rounds) {
          const since = t - r.at;
          if (r.last) {
            // The sparrow goes along the tops, and each stalk's leaves go after it as it passes.
            if (!r.bird && since >= 1.2) {
              r.bird = new Shot({ x: r.x0 - 4, y: r.top, vx: r.w / 1.3, art: 'tgSparrow', harmless: true, life: 1.4 });
              bullets.push(r.bird);
              sfx('rustle');
            }
            if (r.bird) {
              for (const stalk of r.stalks) {
                if (stalk.flicked || r.bird.x < stalk.x) continue;
                stalk.flicked = true;
                for (const y of r.ys) bullets.push(new Shot({ x: stalk.x + 4, y, vx: 76 + 8 * k, art: 'tgLeaf', life: (r.w + 10) / 76 }));
              }
            }
          } else if (!r.flicked && since >= BEAT * 3.5) {
            r.flicked = true;
            for (const stalk of r.stalks) {
              stalk.flicked = true;
              for (const y of r.ys) for (const s of [-1, 1]) bullets.push(new Shot({ x: stalk.x + s * 4, y, vx: s * (68 + 8 * k), art: 'tgLeaf', life: (r.w + 10) / 68 }));
            }
            sfx('rustle');
          }
          // Its tail, along your row: it lashes as the round ends, and every stalk it goes through comes down.
          const wantsTail = k >= 0.3 || r.n === ROUNDS - 1;
          if (wantsTail && !r.tail && since >= EVERY - BEAT * 2) {
            r.tail = true;
            const y = clampTo(soul.y, b.y + 6, b.y + b.h - 6);
            bullets.push(new Tail({ y, box: { ...b }, dir: r.n % 2 ? -1 : 1, warn: BEAT * 2 }));
            for (const stalk of r.stalks) stalk.cut = y;
            cue('swipe', 0.5, 0);
          }
        }
      },
    };
  },

  // THE ROAR (draft, 12 Dec 2026). Its face comes through the paper and it roars, in writing: rings of brush
  // characters, one to a beat, each with a gap that walks round. The first gap is sketched while it breathes in.
  tigerRoar(box, density, { Shot, rand }) {
    const k = push(density);
    const ROARS = 3;
    const EVERY = BEAT * 7;
    const WAVES = k < 0.45 ? [3, 5] : [3, 4, 5];
    const SPEED = 56 + 6 * k;
    const once = cues();
    let t = 0;
    let lastSpot = -1;
    const heads = [];
    return {
      duration: 0.3 + ROARS * EVERY + 1.9,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        for (let r = 0; r < ROARS; r++) {
          const at = 0.3 + r * EVERY;
          once(t, `h${r}`, at, () => {
            // Through the paper at the top, as far from you as it can get (never the same place twice running).
            const spots = [[b.x + 17, b.y + 18], [b.x + b.w / 2, b.y + 18], [b.x + b.w - 17, b.y + 18]];
            let best = 0; let far = -1;
            spots.forEach(([x, y], i) => { const d = i === lastSpot ? 0 : Math.hypot(x - soul.x, y - soul.y) + rand(0, 14); if (d > far) { far = d; best = i; } });
            lastSpot = best;
            const head = new RoarHead({ x: spots[best][0], y: spots[best][1], life: BEAT * 6.3, face: soul.x >= spots[best][0] ? 1 : -1, box: b });
            head.turn = Math.random() < 0.5 ? 1 : -1;
            bullets.push(head);
            heads[r] = head;
            sfx('rustle');
          });
          once(t, `l${r}`, at + BEAT, () => {
            const head = heads[r];
            // The quiet line: near you, not on you.
            head.line = clampTo(Math.atan2(soul.y + rand(-16, 16) - head.y, soul.x + rand(-22, 22) - head.x), 0.12, Math.PI - 0.12);
          });
          WAVES.forEach((beat, w) => once(t, `w${r}_${w}`, at + beat * BEAT, () => {
            const head = heads[r];
            head.open = 1;
            head.burst = head.age;
            const d = Math.max(30, Math.hypot(soul.x - head.x, soul.y - head.y));
            const half = clampTo(15 / d, 0.2, 0.5) + (k < 0.45 ? 0.06 : 0);
            const gapAt = head.line + head.turn * w * (0.2 + 0.08 * k);
            let i = 0;
            for (let a = -0.1; a <= Math.PI + 0.1; a += 0.17) {
              let da = a - gapAt;
              da = Math.atan2(Math.sin(da), Math.cos(da));
              if (Math.abs(da) < half) continue;
              bullets.push(new Shot({ x: head.x + Math.cos(a) * 9, y: head.y + 5 + Math.sin(a) * 9, vx: Math.cos(a) * SPEED, vy: Math.sin(a) * SPEED, art: `tgGlyph${(i++ + w) % 3}`, life: 150 / SPEED }));
            }
            sfx(w === 0 ? 'boom' : 'thud');
            cue(w === 0 ? 'roar' : null, BEAT * 3, w === 0 ? 0.35 : 0.15);
          }));
          once(t, `c${r}`, at + BEAT * 5.6, () => { heads[r].open = 0; });
        }
      },
    };
  },

  // GOLD LEAF (draft, 12 Dec 2026; from FOLDING, while it's paper). Squares of leaf flutter down off the screen
  // and hang. Then each turns edge-on, its line sketched, and they all go at once, as blades. Find the place
  // none of the lines cross.
  tigerLeaf(box, density, { rand }) {
    const k = push(density);
    const VOLLEYS = 4;
    const EVERY = BEAT * 6;
    const PER = k < 0.45 ? 4 : 6 + Math.round(2 * k);
    const DRIFT = BEAT * 3.5;
    const AIM = BEAT * 1.5;
    let t = 0;
    let made = 0;
    return {
      duration: 0.3 + (VOLLEYS - 1) * EVERY + DRIFT + AIM + 1.2,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        while (made < VOLLEYS && t >= 0.3 + made * EVERY) {
          const fast = made === VOLLEYS - 1;
          for (let i = 0; i < PER + (fast ? 1 : 0); i++) {
            // Hung round the edges of the screen, so every line has the whole box to cross.
            const side = (i + made) % 4;
            const u = rand(0.08, 0.92);
            const x = side === 0 ? b.x + 7 : side === 1 ? b.x + b.w - 7 : b.x + u * b.w;
            const y = side === 2 ? b.y + 7 : side === 3 ? b.y + b.h - 7 : b.y + u * b.h;
            // One in three turns to face you; the rest cut across to somewhere on the far side.
            const v = rand(0.1, 0.9);
            const far = side === 0 ? [b.x + b.w, b.y + v * b.h] : side === 1 ? [b.x, b.y + v * b.h] : side === 2 ? [b.x + v * b.w, b.y + b.h] : [b.x + v * b.w, b.y];
            bullets.push(new LeafBlade({
              x0: clampTo(x + rand(-10, 10), b.x + 3, b.x + b.w - 3), y0: b.y - 6 - i * 4, x, y,
              drift: DRIFT + i * 0.03, aim: AIM - i * 0.03 - (fast ? BEAT * 0.3 : 0),
              angle: Math.atan2(far[1] - y, far[0] - x), target: i % 3 === 0 ? soul : null, speed: 150 + 20 * k, box: { ...b },
            }));
          }
          sfx('shimmer');
          made++;
        }
        for (let v = 0; v < made; v++) {
          // (They go on the beat.)
          const at = 0.3 + v * EVERY + DRIFT + AIM - (v === VOLLEYS - 1 ? BEAT * 0.3 : 0);
          if (t >= at && t - step < at) { sfx('blade'); cue('swipe', 0.4, 0.12); }
        }
      },
    };
  },

  // PAW PRINTS: they follow you, a step to the half-beat, and where the trail ends it STAMPS.
  tigerPrints(box, density, { Shot, rand }) {
    const k = push(density);
    const SETS = 3;
    const EVERY = BEAT * 7;
    const PER = k < 0.3 ? 1 : 2;
    const STEPS = 8;
    const PACE = BEAT / 2;
    let t = 0;
    let made = 0;
    const trails = [];
    return {
      duration: 0.5 + (SETS - 1) * EVERY + 0.6 + PER * 0.35 + STEPS * PACE + BEAT * 2 + 1.5,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        while (made < SETS && t >= 0.5 + made * EVERY) {
          for (let i = 0; i < PER; i++) {
            // A blot lands near the edge, away from you.
            let x = 0; let y = 0;
            for (let tries = 0; tries < 12; tries++) {
              const a = rand(0, TAU);
              x = clampTo(b.x + b.w / 2 + Math.cos(a) * b.w, b.x + 7, b.x + b.w - 7);
              y = clampTo(b.y + b.h / 2 + Math.sin(a) * b.h, b.y + 7, b.y + b.h - 7);
              if (Math.hypot(x - soul.x, y - soul.y) > 34) break;
            }
            bullets.push(new Print({ x, y, warn: 0.6 + i * 0.35, life: 0.3, r: 5, blot: true }));
            trails.push({ x, y, lands: t + 0.6 + i * 0.35, at: null, n: 0, next: 0 });
          }
          sfx('splash');
          made++;
        }
        for (const tr of trails) {
          if (tr.done || t < tr.lands) continue;
          if (tr.at === null) {
            tr.at = Math.atan2(soul.y - tr.y, soul.x - tr.x);
            tr.next = t + PACE;
          }
          while (!tr.done && t >= tr.next) {
            tr.n++;
            // It turns after you as it comes, but not sharply: cut across behind it.
            let turn = Math.atan2(soul.y - tr.y, soul.x - tr.x) - tr.at;
            turn = Math.atan2(Math.sin(turn), Math.cos(turn));
            tr.at += clampTo(turn, -0.3, 0.3);
            const ux = Math.cos(tr.at); const uy = Math.sin(tr.at);
            tr.x = clampTo(tr.x + ux * 10, b.x + 5, b.x + b.w - 5);
            tr.y = clampTo(tr.y + uy * 10, b.y + 5, b.y + b.h - 5);
            const side = tr.n % 2 ? 1 : -1;
            if (tr.n <= STEPS) {
              bullets.push(new Print({ x: tr.x - uy * side * 2.5, y: tr.y + ux * side * 2.5, angle: tr.at, warn: 0.42 - 0.05 * k, life: 0.4 }));
              if (tr.n % 2) sfx('thud');
              tr.next += PACE;
            } else {
              // The trail's end: both feet, hard, on the beat. Ink flies off its toes.
              tr.done = true;
              const sx = clampTo(tr.x + ux * 8, b.x + 12, b.x + b.w - 12);
              const sy = clampTo(tr.y + uy * 8, b.y + 12, b.y + b.h - 12);
              bullets.push(new Print({ x: sx, y: sy, angle: tr.at, warn: BEAT * 2, life: 0.35, r: b.w < 100 ? 11 : 13 }));
              tr.stomp = { x: sx, y: sy, at: t + BEAT * 2, a: tr.at };
            }
          }
        }
        for (const tr of trails) {
          if (!tr.stomp || t < tr.stomp.at) continue;
          const { x, y, a } = tr.stomp;
          tr.stomp = null;
          const n = b.w < 100 ? 4 : 5 + Math.round(k);
          for (let i = 0; i < n; i++) {
            const at = a + ((i + 0.5) / n) * TAU;
            bullets.push(new Shot({ x: x + Math.cos(at) * 12, y: y + Math.sin(at) * 12, vx: Math.cos(at) * 52, vy: Math.sin(at) * 52, art: 'tgDrop', life: 2.4 }));
          }
          sfx('boom');
          cue('swipe', 0.5, 0.3);
        }
      },
    };
  },

  // THE FOLD: the panels turn over to show other paintings, and then the ends of the screen swing shut.
  tigerFold(box, density, { Shot, rand }) {
    const k = push(density);
    const ROUND = BEAT * 6;
    const WARN = BEAT * 2.5;
    const SHOW = BEAT * 2.5;
    const ROUNDS = [1, 2, 2];
    const FOLD_AT = 0.3 + ROUNDS.length * ROUND;
    const [A, B] = Math.random() < 0.5 ? ['shutR', 'shutL'] : ['shutL', 'shutR'];
    const once = cues();
    let t = 0;
    const flips = [];
    const leaps = [];
    SCREEN.shutL = 0;
    SCREEN.shutR = 0;
    return {
      duration: FOLD_AT + 4.9,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const r = screenRect();
        ROUNDS.forEach((count, i) => once(t, `r${i}`, 0.3 + i * ROUND, () => {
          const n = Math.max(1, Math.round(r.w / PANEL));
          const mine = clampTo(Math.floor((soul.x - r.x) / PANEL), 0, n - 1);
          // Yours, most times; and never the same picture twice in a round.
          const panels = [Math.random() < 0.75 ? mine : Math.floor(rand(0, n))];
          while (panels.length < Math.min(count, n - 1)) { const p = Math.floor(rand(0, n)); if (!panels.includes(p)) panels.push(p); }
          const kinds = ['pine', 'wave', 'birds'].sort(() => Math.random() - 0.5);
          // (The last round, one of them is the tiger itself.)
          if (i === ROUNDS.length - 1) kinds[1] = 'tiger';
          panels.forEach((p, j) => {
            const kind = kinds[j % kinds.length];
            const panel = new PaintPanel({ x: r.x + p * PANEL, y: r.y, w: PANEL, h: r.h, kind, warn: WARN, show: SHOW });
            bullets.push(panel);
            flips.push({ panel, kind, at: t + WARN, done: false });
          });
          sfx('creak');
        }));
        for (const f of flips) {
          if (f.done || t < f.at) continue;
          f.done = true;
          const mid = f.panel.x + PANEL / 2;
          if (f.kind === 'wave') {
            // The surge, along the floor, both ways.
            for (const s of [-1, 1]) for (let j = 0; j < 3; j++) bullets.push(new Shot({ x: mid + s * (PANEL / 2 - 2), y: r.y + r.h - 5 - j * 8, vx: s * (62 - j * 9), art: j ? 'tgDrop' : 'tgBlot', warn: 0.12, life: 2.2 }));
            sfx('splash');
          } else if (f.kind === 'birds') {
            // The flock, along the top, both ways.
            for (const s of [-1, 1]) for (let j = 0; j < 3; j++) bullets.push(new Shot({ x: mid + s * (PANEL / 2 - 2), y: r.y + 6 + j * 7, vx: s * (70 - j * 10), art: 'tgBird', warn: 0.12, life: 2, wobble: { frequency: 9, amplitude: 1.5 } }));
            sfx('rustle');
          } else if (f.kind === 'tiger') {
            // Out of its panel and onto you.
            const leap = new Leap({ from: { x: mid, y: r.y + 20 }, to: { x: clampTo(soul.x, r.x + 8, r.x + r.w - 8), y: r.y + r.h - 7 }, peak: 20, warn: 0.5, time: 0.55, size: 1, eyes: false });
            bullets.push(leap);
            leaps.push(leap);
            sfx('pounce');
            cue('pounceOut', 1, 0);
          } else sfx('rustle');
        }
        for (const leap of leaps) {
          if (!leap.landed || leap.splashed) continue;
          leap.splashed = true;
          splash(Shot, bullets, leap.to.x, leap.to.y, 4 + Math.round(2 * k));
          cue(null, 0, 0.2);
        }
        // Then the ends: one swings shut, then the other as the first opens, and its tail through as both open.
        const end = (side) => (side === 'shutL' ? { x: r.x, y: r.y, w: PANEL, h: r.h, hinge: 'left' } : { x: r.x + r.w - PANEL, y: r.y, w: PANEL, h: r.h, hinge: 'right' });
        once(t, 'a', FOLD_AT, () => { bullets.push(new FoldPanel(end(A))); sfx('creak'); });
        once(t, 'as', FOLD_AT + 0.9, () => { SCREEN[A] = 1; sfx('clack'); cue(null, 0, 0.2); });
        once(t, 'b', FOLD_AT + 1.6, () => { bullets.push(new FoldPanel(end(B))); sfx('creak'); });
        once(t, 'bs', FOLD_AT + 2.5, () => { SCREEN[B] = 1; SCREEN[A] = 0; sfx('clack'); cue(null, 0, 0.2); });
        once(t, 't', FOLD_AT + 2.9, () => {
          // Its tail, along your row, from the end that's about to open.
          const full = { x: r.x - (B === 'shutL' ? PANEL : 0), y: r.y, w: r.w + PANEL, h: r.h };
          bullets.push(new Tail({ y: clampTo(soul.y, r.y + 6, r.y + r.h - 6), box: full, dir: B === 'shutL' ? 1 : -1, warn: 0.7 }));
          cue('swipe', 0.5, 0);
        });
        once(t, 'o', FOLD_AT + 4.1, () => { SCREEN[B] = 0; sfx('clack'); });
      },
      turnOver: () => { SCREEN.shutL = 0; SCREEN.shutR = 0; },
    };
  },

  // TEETH (draft, 12 Dec 2026; OUT OF THE PAINT: "FINE. TEETH, then."). Jaws of raw ink shut across the box, on
  // the beat: big slow bites first, then a run of quick ones, top-and-bottom and side-to-side, and at the last
  // a mouth as wide as the screen with one gap in its teeth.
  tigerBite(box, density, { Shot, rand }) {
    const k = push(density);
    // [the beat it shuts on, how big, which way]. Each shows its fangs two beats ahead.
    const BITES = [
      [3, 'big', 'x'], [6, 'big', 'y'], [9, 'big', 'x'],
      [12, 'small', 'x'], [13, 'small', 'y'], [14, 'small', 'x'], [15, 'small', 'y'],
      [18, 'big', 'y'],
      [20, 'small', 'y'], [21, 'small', 'x'], [22, 'small', 'y'], [23, 'small', 'x'],
      [26.5, 'last', 'x'],
    ].filter(([, size], i) => k >= 0.45 || size !== 'small' || i % 2 === 1);
    const once = cues();
    let t = 0;
    return {
      duration: 0.3 + 26.5 * BEAT + 1.2,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        BITES.forEach(([beat, size, axis], i) => {
          const warn = size === 'last' ? BEAT * 3 : BEAT * 2;
          once(t, `b${i}`, 0.3 + beat * BEAT - warn, () => {
            const lo0 = axis === 'x' ? b.x : b.y;
            const span = axis === 'x' ? b.w : b.h;
            const at = axis === 'x' ? soul.x : soul.y;
            if (size === 'last') {
              // The whole screen but one gap, a short run from where you are.
              const gap = 26;
              const side = at > lo0 + span / 2 ? -1 : 1;
              const g = clampTo(at + side * rand(24, 34), lo0 + gap / 2 + 2, lo0 + span - gap / 2 - 2);
              bullets.push(new Jaw({ axis, lo: lo0, hi: g - gap / 2, box: b, warn, hold: 0.4 }));
              bullets.push(new Jaw({ axis, lo: g + gap / 2, hi: lo0 + span, box: b, warn, hold: 0.4, quiet: true }));
              return;
            }
            // On you: half the box for a big one, a third for a quick one.
            // (Cut off at the wall, never slid along it: the way out is never more than half its width off.)
            const len = span * (size === 'big' ? 0.5 : 0.34);
            const mid = at + rand(-5, 5);
            bullets.push(new Jaw({ axis, lo: Math.max(lo0, mid - len / 2), hi: Math.min(lo0 + span, mid + len / 2), box: b, warn, hold: size === 'big' ? 0.36 : 0.28 }));
          });
          // Spit, off a big bite.
          if (size !== 'small') once(t, `s${i}`, 0.3 + beat * BEAT, () => {
            const n = size === 'last' ? 4 : 2 + Math.round(k);
            for (let j = 0; j < n; j++) {
              bullets.push(new Shot({ x: rand(b.x + 10, b.x + b.w - 10), y: b.y + 2, vx: rand(-14, 14), vy: 46, gravity: 60, art: 'tgDrop', warn: 0.3, life: 1.6, angle: Math.PI / 2 }));
            }
            if (size === 'last') { sfx('boom'); cue('roar', 0.8, 0.45); }
          });
        });
      },
    };
  },
};

// ---------------------------------------------------------------- paper tigers (while it's in the paint)
// (draft, 12 Dec 2026)

// A scrap of torn paper (harmless): what a copy comes down as.
defineBulletArt('tgScrap', { frames: [['cc.', 'ccG', '.cc'], ['.cc', 'Gcc', 'cc.']], palette: INK, radius: 1, rim: false, frameSeconds: 0.12 });

let PAINTED = null;
const painted = () => (PAINTED ??= Object.values(SCREEN_TIGER_PAINTED_SPRITES).map((rows) => makeSprite(rows, SCREEN_TIGER_PAINTED_PALETTE)));
const COPY_SCALE = 0.4;

// The old painting of it, sat in a panel of the box: one of the copies. They don't hurt sitting there. The real
// one is the one that's alive (its eyes move, it blinks, its ink is dark) and signed (the small red seal by its
// foot); the others are flat and a shade pale.
export class PaperCopy {
  constructor({ x, y, from, real = false, slide = 0.4 }) {
    Object.assign(this, { x, y, from, real, slide });
    this.age = 0;
    this.crouch = 0;
    this.gone = false;
    this.left = 0;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) {
    this.age += dt;
    if (this.left) this.left += dt;
  }

  isGone() { return this.gone; }

  edgeDistance() { return Infinity; }

  // It springs: a torn hole is all that's left on the panel, for a moment.
  leave() { if (!this.left) this.left = 0.001; }

  draw(ctx) {
    if (this.left > 0.3) { this.gone = true; return; }
    const frames = painted();
    const sprite = this.real ? frames[Math.floor(this.age * 5) % frames.length] : frames[0];
    const u = ease(this.age / this.slide);
    const w = sprite.width * COPY_SCALE; const h = sprite.height * COPY_SCALE;
    // All of them shuffle their haunches together before they go.
    const wig = this.crouch ? Math.round(Math.sin(this.age * 26)) : 0;
    const squash = 1 - 0.16 * this.crouch;
    const x = lerp(this.from, this.x, u) + wig;
    ctx.save();
    ctx.globalAlpha = (this.real ? 1 : 0.72) * Math.min(1, this.age / 0.2) * (this.left ? Math.max(0, 1 - this.left / 0.12) : 1);
    ctx.drawImage(sprite, Math.round(x - w / 2), Math.round(this.y + h * (1 - squash)), w, h * squash);
    // The painter's seal, by its foot: only the real one is signed.
    if (this.real && u >= 1) { ctx.fillStyle = INK.R; ctx.fillRect(Math.round(x + 5), Math.round(this.y + h - 5), 3, 3); ctx.fillStyle = INK.r; ctx.fillRect(Math.round(x + 5), Math.round(this.y + h - 5), 2, 2); }
    ctx.restore();
  }
}

// One of them in the air: the same shape cut from cream paper, grey at the edges, its stripes only pencil, no eyes.
const PAPER = { k: INK.g, g: INK.G, G: INK.G, c: '#fff8e2', y: INK.c, Y: INK.c, o: INK.G, r: INK.G, R: INK.G, t: INK.c };
export function drawPaperTiger(ctx, x, y, angle, size = 1) {
  drawLeapTiger(ctx, x, y, angle, size, 0.6, 0, PAPER);
}

export const SCREEN_TIGER_MANY = {
  // PAPER TIGERS (draft, 12 Dec 2026): what it does from inside the paint. The painting of it in its panel
  // splits: a copy slides out into every panel of the box. They shuffle their haunches together, each one's
  // spring is sketched, and on the bar they all go at once, landing in half the panels. The copies are paper
  // and come down as scraps. One is the tiger: it's the one that's alive (it blinks, its ink is dark), it lands
  // in ink and rakes at you. Three times, and they change places between. Dodge all of it and it's out of the
  // paint (as a clean pounce: src/battle/screenTiger.js).
  tigerMany(box, density, { Shot, rand }) {
    const k = push(density);
    const VOLLEYS = 3;
    const once = cues();
    let t = 0;
    let copies = [];
    const leaps = [];
    const SPRING = (v) => 0.3 + BAR * 2 * (v + 1);
    const WARNS = [BEAT * 3, BEAT * 2.5, BEAT * 2];
    // (The copies' sprites are made once, here, never in a frame.)
    if (typeof document !== 'undefined') painted();
    return {
      duration: SPRING(VOLLEYS - 1) + 0.6 + 1.3,
      update: (dt, bullets, soul) => {
        const step = realDt(dt, density);
        t += step;
        shape(box, step);
        const b = screenRect();
        const xs = panelXs();
        const n = xs.length;
        const floor = b.y + b.h - 7;
        const sit = (v) => {
          // One in every panel, out of the one it's hiding in; which is the tiger changes each time.
          const real = Math.floor(rand(0, n));
          const from = v === 0 ? xs[Math.min(n - 1, Math.floor(n / 2))] : null;
          copies = xs.map((x, i) => new PaperCopy({ x, y: b.y + 2, from: from ?? x, real: i === real }));
          for (const c of copies) bullets.push(c);
          sfx(v === 0 ? 'rustle' : 'shimmer');
        };
        for (let v = 0; v < VOLLEYS; v++) {
          const at = SPRING(v);
          once(t, `sit${v}`, v === 0 ? 0.3 : SPRING(v - 1) + BEAT * 2, () => sit(v));
          once(t, `aim${v}`, at - WARNS[v], () => {
            // Half the panels get landed in (yours, most times); the floor of the others is clear.
            const mine = xs.reduce((best, x, i) => (Math.abs(x - soul.x) < Math.abs(xs[best] - soul.x) ? i : best), 0);
            const order = xs.map((_, i) => i).sort(() => Math.random() - 0.5);
            if (Math.random() < 0.7) { order.splice(order.indexOf(mine), 1); order.unshift(mine); }
            const lands = order.slice(0, Math.max(1, Math.floor(n / 2)));
            copies.forEach((c, i) => {
              c.crouch = 1;
              let to = lands[i % lands.length];
              if (to === i) to = lands[(i + 1) % lands.length];
              if (to === i) return;
              const leap = new Leap({
                from: { x: c.x, y: b.y + 20 }, to: { x: xs[to] + rand(-3, 3), y: floor }, peak: 12 + rand(0, 10),
                warn: WARNS[v], time: 0.6, size: c.real ? 1.1 : 0.9, eyes: false, trail: c.real, paper: !c.real,
              });
              leap.copy = c;
              leap.isReal = c.real;
              bullets.push(leap);
              leaps.push(leap);
            });
            sfx('creak');
          });
          once(t, `go${v}`, at, () => { sfx('pounce'); cue(null, 0, 0.3); });
        }
        for (const leap of leaps) {
          if (leap.age >= leap.warn) leap.copy.leave();
          if (!leap.landed || leap.splashed) continue;
          leap.splashed = true;
          if (leap.isReal) {
            // The real one: ink, and its claws.
            splash(Shot, bullets, leap.to.x, leap.to.y, 4 + Math.round(2 * k));
            const d = Math.hypot(soul.x - leap.to.x, soul.y - leap.to.y) || 1;
            const ux = (soul.x - leap.to.x) / d; const uy = (soul.y - leap.to.y) / d;
            bullets.push(new ClawRake({ x1: leap.to.x + ux * 6, y1: leap.to.y + uy * 6 - 3, x2: leap.to.x + ux * 54, y2: leap.to.y + uy * 54 - 3, warn: 0.42 - 0.06 * k }));
          } else {
            // Paper: it comes apart.
            for (let i = 0; i < 5; i++) bullets.push(new Shot({ x: leap.to.x + rand(-5, 5), y: leap.to.y - 2, vx: rand(-34, 34), vy: -rand(20, 55), gravity: 120, art: 'tgScrap', harmless: true, life: 1.1 }));
          }
        }
        // (Any that had nowhere to go fold up with the rest.)
        for (let v = 0; v < VOLLEYS; v++) once(t, `clear${v}`, SPRING(v) + 0.05, () => { for (const c of copies) c.leave(); });
      },
    };
  },
};
Object.assign(SCREEN_TIGER_ATTACKS, SCREEN_TIGER_MANY);
