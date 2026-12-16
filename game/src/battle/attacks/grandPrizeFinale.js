import { music, sfx } from '../../audio/music.js';
import { SOUL_MODES, SOUL_INSET } from '../soulModes.js';
import { makeSprite } from '../../engine/sprite.js';
import { HOME, PZ, Thing, Lob, Word, Rosette, lid, drawBlock, drawCup, drawWord, wordWidth, clampTo, lerp, ease, cues } from './grand_prize.js';

// (draft, 14 Dec 2026) SUDDEN DEATH (prizeSuddenDeath): THE GRAND PRIZE's ultimate (its BEST OF FIVE phase's
// `finale`, src/data/enemies/grand_prize.js; the plan, notes/docs/chapter-7-area12-festival.md and
// chapter-7-boss-designs.md part 3).
//
// "Best of SEVEN." The judges don't flip the cards. "A tie-break." / "Sudden death." The song stops for half a
// second: "I've just decided." Then it slams into SUDDEN DEATH (the song's D) and the box tears out to the whole
// stage: the stage is the podium, three great steps side by side.
//
// THE SOUL'S NEW RULE: STAY IN FIRST PLACE. The shadow has weight: it stands on the steps and jumps (UP; hold it
// to go higher). The three steps keep swapping heights; each number flips, and the new height is sketched, a
// beat before its step moves.
//   - The top step is safe from the crowd.
//   - The second step only gets flowers, lobbed slowly: side-step them.
//   - The lowest is swept: a stagehand's push broom runs along it.
//   - And it keeps hopping up onto YOUR step: it lands on the half you're standing on (its shadow shows where),
//     takes a bow, and hops off again.
// Three parts:
//   1. BEST OF NINE (7 s). Slow swaps.
//   2. PHOTO FINISH (9 s). Quicker swaps. The photographer's camera comes down on its cord and the flash pops
//      ("SMILE!"), throwing a ring of glints: stand under it. Its lid skims the top step twice: jump it.
//   3. THE ACCEPTANCE SPEECH (10.5 s). The words are the bullets: I'D / LIKE / TO / THANK / MYSELF / AND / ALSO /
//      ME march across at the top step's height, to be jumped (or ducked, down among the flowers). It shoves
//      along the step when it lands. The swaps come faster and faster.
// Last image: all three steps shoot up level. It leaps for the one beside yours, lands out of breath, lid gone,
// and looks down. Its step sinks. Its step says 2.
// Its hits are about 1.2 times the last bar's (242).

const FINALE_DMG = 290;
export const ARENA = { x: 26, y: 22, w: 268, h: 120 };
const FLOOR = ARENA.y + ARENA.h;
const SW = ARENA.w / 3;
const HEIGHT = { 1: 66, 2: 46, 3: 26 };
const TOP1 = FLOOR - HEIGHT[1];
const CUT = 1.4;
const SLAM = 1.9;
const TEAR = 0.45;
const START = SLAM + TEAR;
const NINE_AT = START;
const PHOTO_AT = NINE_AT + 7;
const SPEECH_AT = PHOTO_AT + 9;
// (The song's SUDDEN DEATH, its D, is 24 s and then 6 s of the home cadence before it goes round to round one.
// 15 Dec: the three parts are 7 + 9 + 10.5 = 26.5 s, so the steps shoot up level as the cadence starts and the
// last picture is over, box shut, 29.75 s after the slam: inside the song's 30. It was 8 + 10 + 12, which ran
// 3 s into round one.)
const SPEECH = 10.5;
const SPENT_AT = SPEECH_AT + SPEECH;
const END = SPENT_AT + 2.8;
const AHEAD = 0.75;
const MOVE = 0.5;
const TAU = Math.PI * 2;

const HINTS = {
  nine: 'STAY IN FIRST PLACE!\nUP to jump. The numbers flip before the steps move.',
  photo: 'PHOTO FINISH!\nStand under the flash. Jump the lid.',
  speech: 'THE ACCEPTANCE SPEECH!\nJump the words.',
};

// How the shadow moves on the podium: it walks, falls and jumps; a higher step is a wall.
const WALK = 76;
const GRAVITY = 440;
const JUMP = 205;
const SHORT_HOP = 0.45;
const colOf = (x) => clampTo(Math.floor((x - ARENA.x) / SW), 0, 2);
export const PODIUM_MODE = {
  color: '#ffd25e',
  hint: '',
  update(soul, dt, input, box) {
    const st = box.tear?.prize;
    if (!st?.steps) return;
    soul.focused = false;
    const dir = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const feet = soul.y + SOUL_INSET;
    let nx = clampTo(soul.x + dir * WALK * dt, ARENA.x + 4, ARENA.x + ARENA.w - 4);
    const from = colOf(soul.x);
    const to = colOf(nx + dir * 3);
    if (to !== from && st.steps[to].y < feet - 1.5) {
      const edge = ARENA.x + Math.max(from, to) * SW;
      nx = dir > 0 ? Math.min(nx, edge - 3.01) : Math.max(nx, edge + 3.01);
    }
    soul.x = nx;
    const ground = st.steps[colOf(soul.x)].y - SOUL_INSET;
    // Riding a step as it moves; walking off its edge, you fall.
    if (soul.grounded && soul.vy >= 0) {
      if (ground - soul.y > 4) soul.grounded = false;
      else { soul.y = ground; soul.vy = 0; }
    }
    const jumpPressed = (input.firstPressed?.('up') ?? input.wasPressed('up')) || input.wasPressed('jump');
    const jumpHeld = input.isDown('up') || input.isDown('jump');
    if (soul.grounded && jumpPressed) {
      soul.vy = -JUMP;
      soul.grounded = false;
      sfx('jump');
    }
    if (!jumpHeld && soul.vy < -JUMP * SHORT_HOP) soul.vy = -JUMP * SHORT_HOP;
    if (!soul.grounded) {
      soul.vy += GRAVITY * dt;
      soul.y += soul.vy * dt;
      if (soul.y >= ground && soul.vy >= 0) { soul.y = ground; soul.vy = 0; soul.grounded = true; }
    }
    // (A step coming up under you carries you.)
    if (soul.y > ground) { soul.y = ground; soul.vy = Math.min(soul.vy, 0); soul.grounded = true; }
    if (soul.y < ARENA.y + SOUL_INSET) { soul.y = ARENA.y + SOUL_INSET; soul.vy = Math.max(0, soul.vy); }
  },
};

// The three steps (harmless: they are the floor).
class Podium extends Thing {
  constructor(st) { super({}); this.st = st; this.harmless = true; this.grazed = true; }

  isGone() { return this.done; }

  draw(ctx) {
    const st = this.st;
    for (const s of st.steps) {
      drawBlock(ctx, s.x, s.y, SW, FLOOR + 2, s.rank, { flip: s.flip, scale: 2, sketch: s.next !== null ? s.next : null });
      // gold rope lights along its lip
      ctx.fillStyle = Math.floor(st.t * 4 + s.i) % 2 ? PZ.L : PZ.Y;
      for (let x = s.x + 5; x < s.x + SW - 3; x += 8) ctx.fillRect(Math.round(x), Math.round(s.y) + 5, 2, 1);
    }
    if (st.last) {
      // The last image: beside you, lid gone, out of breath, rocking; it looks down at its step.
      const s = st.last.step;
      const since = st.t - st.last.at;
      const drop = Math.min(1, since / 0.45);
      const rock = Math.sin(since * 7) * 0.12 * Math.max(0, 1 - since / 2.4);
      drawCup(ctx, s.x + SW / 2, lerp(s.y - 60, s.y, drop * drop), { scale: 2, spent: true, lean: rock });
      // its lid, rolling away along the step
      ctx.fillStyle = PZ.k; ctx.fillRect(Math.round(s.x + SW / 2 + 20 + Math.min(14, since * 10)), Math.round(s.y) - 5, 12, 5);
      ctx.fillStyle = PZ.G; ctx.fillRect(Math.round(s.x + SW / 2 + 21 + Math.min(14, since * 10)), Math.round(s.y) - 4, 10, 3);
    } else if (st.cupAt && st.torn > 0.5) {
      // Between hops it stands in the stage box at the side, waving.
      const { x, y } = st.cupAt;
      ctx.fillStyle = PZ.k; ctx.fillRect(x - 20, y + 44, 40, 7);
      ctx.fillStyle = PZ.r; ctx.fillRect(x - 19, y + 45, 38, 5);
      ctx.fillStyle = PZ.G; ctx.fillRect(x - 19, y + 45, 38, 1);
      // (bracketed to the wing)
      ctx.fillStyle = PZ.k; for (let i = 0; i < 9; i++) ctx.fillRect(x + 18 - i * 2, y + 51 + i, 3, 2);
      drawCup(ctx, x, y + 44 - Math.abs(Math.sin(st.t * 5)) * 2, { scale: 2, step: Math.floor(st.t * 6), flip: true });
    }
  }
}

// The cup, hopping up onto a step: its shadow shows where for `warn` seconds; it lands, bows for `stay`
// (and, with `shove`, slides along the step at you), and hops off.
class CupHop extends Thing {
  constructor(o) {
    super({ warn: 0.9, stay: 1.3, leave: 0.6, shove: 0, ...o });
    this.life = this.warn + this.stay + this.leave;
    this.dx = 0;
  }

  get landed() { return this.age >= this.warn && this.age < this.warn + this.stay; }

  get x() { return this.step.x + this.off + this.dx; }

  update(dt) {
    this.age += dt;
    const t = this.age - this.warn;
    if (this.shove && t > 0.55 && t < 0.9) this.dx += this.shove * (dt / 0.35);
  }

  edgeDistance(px, py) {
    if (!this.landed) return Infinity;
    const top = this.step.y;
    return Math.hypot(Math.max(this.x - 12 - px, 0, px - (this.x + 12)), Math.max(top - 40 - py, 0, py - top));
  }

  draw(ctx) {
    const top = this.step.y;
    const t = this.age - this.warn;
    if (t < 0) {
      // its shadow, and the cup coming down
      const u = this.age / this.warn;
      ctx.save();
      ctx.globalAlpha = Math.floor(this.age * 12) % 2 ? 0.75 : 0.4;
      ctx.fillStyle = PZ.r;
      ctx.fillRect(Math.round(this.x - 13), Math.round(top) - 1, 26, 2);
      ctx.fillRect(Math.round(this.x - 13), Math.round(top) - 4, 2, 4);
      ctx.fillRect(Math.round(this.x + 11), Math.round(top) - 4, 2, 4);
      ctx.restore();
      const k = u * u;
      drawCup(ctx, lerp(this.fromX, this.x, u), lerp(this.fromY, top, k) - Math.sin(u * Math.PI) * 30, { scale: 2, lean: (1 - u) * 0.5 * Math.sign(this.x - this.fromX) });
      return;
    }
    if (t < this.stay) {
      const bow = t > 0.2 && t < 0.9 && !this.shove ? Math.sin(((t - 0.2) / 0.7) * Math.PI) * 0.3 : 0;
      const squash = t < 0.12 ? 2 : 0;
      drawCup(ctx, this.x, top + squash, { scale: 2, lean: bow * (this.off < SW / 2 ? 1 : -1), step: Math.floor(this.age * 10) });
      if (this.shove && t > 0.25 && t < 0.6) drawWord(ctx, '!', this.x - 3, top - 58, PZ.y, 2, PZ.k);
      return;
    }
    const u = (t - this.stay) / this.leave;
    drawCup(ctx, lerp(this.x, this.fromX, u), lerp(top, this.fromY, u) - Math.sin(u * Math.PI) * 34, { scale: 2, lean: -u * 0.4 });
  }
}

// (15 Dec 2026) PHOTO FINISH's camera: the stage photographer's box camera let down on its cord from the rig for
// `rise` seconds (harmless; brackets blink where the flash will go off, and a line on the top step shows the safe
// place under it), then the flash pops. The glints it throws are the attack's (gpStar, a ring with a gap straight
// down). It was a firework shell: a plain disc that didn't look like anything off the stage.
const CAMERA = [
  '...kkkkk.....',
  '..kWLLLWk....',
  '..kWLyLWk....',
  '...kWWWk.....',
  '.kkkkskkkkkk.',
  'kDDDkkkkkDDDk',
  'kDDkWsssWkrDk',
  'kDDksBcBskDDk',
  'kDDkWsssWkDDk',
  '.kkkkkkkkkkk.',
];
let cameraArt = null;
class Shell extends Thing {
  constructor(o) { super({ rise: 0.7, ...o }); this.life = this.rise + 0.9; this.harmless = true; this.grazed = true; }

  draw(ctx) {
    cameraArt ??= makeSprite(CAMERA, PZ);
    const x = Math.round(this.x);
    const u = Math.min(1, this.age / this.rise);
    const k = Math.max(0, (this.age - this.rise) / 0.9);
    // Down on its cord, a kick as it goes off, and away up again.
    const y = Math.round(u < 1 ? lerp(ARENA.y - 14, this.y, ease(u)) : this.y - (k < 0.12 ? 2 : 0) - ease((k - 0.45) / 0.55) * 30);
    ctx.fillStyle = PZ.k; ctx.fillRect(x - 1, ARENA.y - 2, 3, Math.max(0, y - ARENA.y + 1));
    ctx.fillStyle = PZ.s; ctx.fillRect(x, ARENA.y - 2, 1, Math.max(0, y - ARENA.y + 1));
    ctx.drawImage(cameraArt, x - 5, y - 2);
    if (u < 1) {
      // where the flash will go off, and the safe place under it
      ctx.save();
      ctx.globalAlpha = Math.floor(this.age * 12) % 2 ? 0.8 : 0.4;
      ctx.fillStyle = PZ.y;
      const fx = x; const fy = Math.round(this.y);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        ctx.fillRect(fx + sx * 11 - (sx > 0 ? 3 : 0), fy + 3 + sy * 10, 4, 1);
        ctx.fillRect(fx + sx * 11, fy + 3 + sy * 10 - (sy > 0 ? 3 : 0), 1, 4);
      }
      ctx.fillStyle = PZ.c;
      ctx.fillRect(x - 12, TOP1 - 1, 24, 1);
      ctx.restore();
      return;
    }
    // The pop: a white star of light off the bulb, gone in a blink, and the word.
    const fy = Math.round(this.y);
    ctx.save();
    if (k < 0.3) {
      // (No fading: it grows thin and goes out, pixel by pixel.)
      const f = k / 0.3;
      const reach = Math.round(8 + 9 * f);
      const core = Math.round(lerp(5, 1, f));
      const thick = f < 0.5 ? 1 : 0;
      ctx.fillStyle = PZ.y;
      ctx.fillRect(x - reach, fy - thick, reach * 2 + 1, thick * 2 + 1);
      ctx.fillRect(x - thick, fy - reach, thick * 2 + 1, reach * 2 + 1);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (let d = core + 1; d <= reach * 0.55; d += 2) ctx.fillRect(x + sx * d - (sx < 0 ? 1 : 0), fy + sy * d - (sy < 0 ? 1 : 0), 2, 2);
      }
      ctx.fillStyle = PZ.L;
      ctx.fillRect(x - core - 1, fy - core + 1, core * 2 + 3, core * 2 - 1);
      ctx.fillRect(x - core + 1, fy - core - 1, core * 2 - 1, core * 2 + 3);
      ctx.fillStyle = PZ.w;
      ctx.fillRect(x - core, fy - core, core * 2 + 1, core * 2 + 1);
      if (f < 0.6) { ctx.fillRect(x - reach + 3, fy, reach * 2 - 5, 1); ctx.fillRect(x, fy - reach + 3, 1, reach * 2 - 5); }
    }
    ctx.globalAlpha = Math.max(0, 1 - k);
    drawWord(ctx, 'SMILE!', this.x - wordWidth('SMILE!') / 2, this.y - 13 - Math.min(1, k * 3) * 2, PZ.y, 1, PZ.k);
    ctx.restore();
  }
}

// A stagehand's push broom run along the lowest step, sweeping the confetti off it: jump it. Its head is the
// hit area. (It was a red paper roll: a plain disc.)
const BROOM = [
  'kk.........',
  'kDk........',
  '.kDk.......',
  '..kDk......',
  '...kDk.....',
  '....kDkkkk.',
  '....kkrRRrk',
  '.....kYGYGk',
  '.....kGYGYk',
  '.....kYGYGk',
];
let broomArt = null;
class Broom extends Thing {
  constructor(o) {
    super({ warn: 0.45, speed: 80, ...o });
    this.from = this.dir > 0 ? this.step.x + 6 : this.step.x + SW - 6;
    this.life = this.warn + (SW - 12) / this.speed;
  }

  get x() { return this.from + this.dir * this.speed * Math.max(0, this.age - this.warn); }

  edgeDistance(px, py) {
    if (this.age < this.warn) return Infinity;
    const top = this.step.y;
    return Math.hypot(Math.max(this.x - 3 - px, 0, px - (this.x + 3)), Math.max(top - 5 - py, 0, py - top));
  }

  draw(ctx) {
    broomArt ??= makeSprite(BROOM, PZ);
    const top = Math.round(this.step.y);
    const x = Math.round(this.x);
    const waiting = this.age < this.warn;
    ctx.save();
    if (waiting) {
      // the way it'll come
      ctx.globalAlpha = Math.floor(this.age * 12) % 2 ? 0.7 : 0.35;
      ctx.fillStyle = PZ.r;
      for (let d = 8; d < SW - 12; d += 6) ctx.fillRect(Math.round(this.from + this.dir * d), top - 2, 3, 1);
    }
    ctx.translate(x, top);
    ctx.scale(this.dir, 1);
    ctx.drawImage(broomArt, -8, -10 - (waiting ? 0 : Math.floor(this.age * 14) % 2));
    if (!waiting) {
      // what it's pushing
      const f = Math.floor(this.age * 12);
      [PZ.p, PZ.c, PZ.y].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(4 + i * 2 + ((f + i) % 2), -2 - ((f + i * 2) % 3), 2, 2);
      });
    }
    ctx.restore();
  }
}

// Its lid, thrown flat along the top step like a plate (the rosette's path and hit area; a short gold shine
// behind it where the ribbon tails would hang). Jump it.
class LidSkim extends Rosette {
  draw(ctx) {
    if (this.age < this.warn) {
      ctx.save();
      ctx.globalAlpha = 0.3 + 0.4 * (this.age / this.warn);
      ctx.fillStyle = PZ.Y;
      for (let i = Math.floor(this.age * 12) % 2; i < this.sketch.length; i += 2) ctx.fillRect(Math.round(this.sketch[i][0]), Math.round(this.sketch[i][1]), 3, 1);
      ctx.restore();
      return;
    }
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1];
      const fade = 1 - (this.age - a.at) / this.hang;
      if ((i + Math.floor(this.age * 20)) % 2) continue;
      ctx.fillStyle = fade > 0.6 ? PZ.L : fade > 0.3 ? PZ.Y : PZ.G;
      ctx.fillRect(Math.round(a.x) - 1, Math.round(a.y) + (i % 4 < 2 ? -1 : 1), 2, 1);
    }
    if (this.age > this.warn + this.time) return;
    const [x, y] = this.path(this.u);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(Math.sin(this.age * 30) * 0.18);
    ctx.drawImage(lid(), -7, -4);
    ctx.restore();
  }
}

export const GRAND_PRIZE_FINALE = {
  prizeSuddenDeath(box, density, { Shot, rand }) {
    const once = cues();
    let t = 0;
    let cut = false;
    let slammed = false;
    const st = {
      t: 0, torn: 0, say: 0, part: 'cut', spent: 0, shake: 0, level: false, cupAt: null, hits: {},
      steps: [0, 1, 2].map((i) => ({ i, x: ARENA.x + i * SW, y: FLOOR, rank: [2, 1, 3][i], next: null, flip: 0, from: FLOOR, moveAt: null })),
    };
    const live = [];
    const shells = [];
    const mine = (b) => { b.dmg = FINALE_DMG; live.push(b); return b; };
    let podium = null;
    let hop = null;
    let nextHop = NINE_AT + 2.2;
    let nextSwap = NINE_AT + 1.5;
    let nextSweep = NINE_AT + 1.2;
    let nextLob = NINE_AT + 1.0;
    let nextShell = PHOTO_AT + 0.8;
    let swaps = 0;
    const PERCH = { x: ARENA.x + ARENA.w - 18, y: ARENA.y + 2 };
    const stepOfRank = (r) => st.steps.find((s) => s.rank === r);
    const moving = () => st.steps.some((s) => s.moveAt !== null);
    const setRanks = (ranks, ahead = AHEAD) => {
      st.steps.forEach((s, i) => {
        if (s.rank === ranks[i] && s.next === null) return;
        s.rank = ranks[i];
        s.next = FLOOR - HEIGHT[ranks[i]];
        s.flip = 0.001;
        s.from = s.y;
        s.moveAt = t + ahead;
      });
      sfx('clack');
    };
    // One swap: two steps trade places (in PHOTO FINISH and after, all three change).
    const swap = (all, soul) => {
      const now = st.steps.map((s) => s.rank);
      let next;
      if (all) next = swaps % 2 ? [now[1], now[2], now[0]] : [now[2], now[0], now[1]];
      else {
        // The top step trades with one of the others: whichever you're not on, if you're on neither the other.
        const top = now.indexOf(1);
        const other = [0, 1, 2].filter((i) => i !== top)[swaps % 2];
        next = [...now];
        [next[top], next[other]] = [next[other], next[top]];
      }
      swaps++;
      setRanks(next);
    };

    return {
      duration: END,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        const step = dt / Math.max(0.01, density);
        t += step;
        st.t = t;
        box.tear = { prize: st };
        const open = ease((t - SLAM) / TEAR) * (1 - ease((t - END + 0.6) / 0.6));
        for (const key of ['x', 'y', 'w', 'h']) box[key] = HOME[key] + (ARENA[key] - HOME[key]) * open;
        st.torn = open;
        st.say = t < 0.05 ? 0 : t < 0.7 ? 1 : t < CUT ? 2 : t < SLAM + 0.3 ? 3 : 0;
        st.spent = ease((t - SPENT_AT) / 0.6);
        st.shake = Math.max(0, st.shake - step);
        // The song: two lines over it, then half a second of nothing, the last line, and the slam.
        if (!cut && t >= CUT) { cut = true; music.play(null); sfx('stingTwins'); }
        if (!slammed && t >= SLAM) {
          slammed = true;
          music.play('grandPrize', null, 'D');
          sfx('ultTear');
          st.shake = 0.5;
          // The podium comes up under you.
          podium = new Podium(st);
          bullets.unshift(podium);
          for (const s of st.steps) { s.next = FLOOR - HEIGHT[s.rank]; s.from = FLOOR; s.moveAt = t + 0.05; }
          soul.mode = PODIUM_MODE;
          soul.modeName = 'heavy';
          soul.modeFlash = 0.4;
          soul.vy = 0;
          soul.grounded = false;
        }
        st.part = t < START ? 'cut' : t < PHOTO_AT ? 'nine' : t < SPEECH_AT ? 'photo' : t < SPENT_AT ? 'speech' : 'end';
        const partAt = { nine: NINE_AT, photo: PHOTO_AT, speech: SPEECH_AT }[st.part];
        const hint = HINTS[st.part];
        if (hint && t - partAt < 3.4) box.hint = hint;
        else if (box.hint && Object.values(HINTS).includes(box.hint)) delete box.hint;

        // The steps, moving.
        for (const s of st.steps) {
          if (s.flip > 0) s.flip = s.flip + step / 0.35 >= 1 ? 0 : s.flip + step / 0.35;
          if (s.moveAt !== null && t >= s.moveAt) {
            const k = ease((t - s.moveAt) / MOVE);
            s.y = lerp(s.from, s.next, k);
            if (k >= 1) { s.y = s.next; s.next = null; s.moveAt = null; sfx('thud'); st.shake = Math.max(st.shake, 0.15); }
          }
        }
        if (!slammed) return;

        const playing = t >= START && t < SPENT_AT - 1.6;
        if (playing) {
          // The swaps: slow, then quicker, then faster and faster.
          if (t >= nextSwap && !moving()) {
            const u = st.part === 'speech' ? clampTo((t - SPEECH_AT) / (SPEECH - 2), 0, 1) : 0;
            nextSwap = t + (st.part === 'nine' ? 3.2 : st.part === 'photo' ? 2.8 : lerp(2.5, 1.7, u));
            swap(st.part !== 'nine', soul);
          }
          const calm = !moving();
          // The lowest step: a push broom run along it.
          if (t >= nextSweep && calm) {
            nextSweep = t + (st.part === 'nine' ? 2.3 : st.part === 'photo' ? 1.9 : 1.6);
            const low = stepOfRank(3);
            const fromLeft = Math.random() < 0.5;
            const n = st.part === 'nine' ? 1 : 2;
            for (let i = 0; i < n; i++) {
              bullets.push(mine(new Broom({ step: low, dir: fromLeft ? 1 : -1, warn: 0.45 + i * 0.3 })));
            }
          }
          // The second step: flowers, lobbed slowly.
          if (t >= nextLob && calm) {
            nextLob = t + (st.part === 'nine' ? 1.5 : st.part === 'photo' ? 1.25 : 1.1);
            const mid = stepOfRank(2);
            const on = colOf(soul.x) === mid.i;
            const x = on ? clampTo(soul.x, mid.x + 8, mid.x + SW - 8) : rand(mid.x + 10, mid.x + SW - 10);
            bullets.push(mine(new Lob({ x, y: mid.y - 4, r: 9, warn: 0.8, from: Math.random() < 0.5 ? 1 : -1 })));
          }
          // It hops up onto your step, onto the half you're standing on.
          if (!hop && t >= nextHop && calm) {
            const s = st.steps[colOf(soul.x)];
            const leftHalf = soul.x < s.x + SW / 2;
            const speech = st.part === 'speech';
            hop = mine(new CupHop({
              step: s, off: leftHalf ? SW * 0.27 : SW * 0.73, fromX: PERCH.x, fromY: PERCH.y + 44,
              warn: speech ? 0.8 : 0.9, stay: speech ? 1.5 : 1.3, shove: speech ? (leftHalf ? 15 : -15) : 0,
            }));
            bullets.push(hop);
            nextHop = t + (st.part === 'nine' ? 4.0 : st.part === 'photo' ? 3.8 : 3.4);
            sfx('whoosh');
          }
          if (hop && hop.isGone()) hop = null;
          if (hop && !hop.thud && hop.landed) { hop.thud = true; sfx('thud'); st.shake = Math.max(st.shake, 0.3); }
        }
        st.cupAt = hop ? null : PERCH;

        // 2. PHOTO FINISH: the camera's flash, and its lid thrown along the top step twice.
        if (st.part === 'photo') {
          if (t >= nextShell && t < SPEECH_AT - 1.5) {
            nextShell = t + 2.3;
            const x = clampTo(soul.x + (Math.random() < 0.5 ? -1 : 1) * rand(20, 34), ARENA.x + 16, ARENA.x + ARENA.w - 16);
            const y = TOP1 - 36;
            const shell = new Shell({ x, y });
            bullets.push(shell);
            live.push(shell);
            shell.burstAt = t + shell.rise;
            shells.push(shell);
            sfx('clack');
          }
          [2.6, 5.5].forEach((at, i) => once(t, `ro${i}`, PHOTO_AT + at, () => {
            const fromRight = i === 0;
            const y = TOP1 - 6;
            bullets.push(mine(new LidSkim({
              time: 3.0, hang: 0.3, warn: 0.8,
              path: (u) => [fromRight ? lerp(ARENA.x + ARENA.w + 6, ARENA.x - 6, u) : lerp(ARENA.x - 6, ARENA.x + ARENA.w + 6, u), y + Math.sin(u * 20) * 1.5],
            })));
            sfx('whoosh');
          }));
        }
        for (const shell of shells) {
          if (shell.burst || t < shell.burstAt) continue;
          shell.burst = true;
          sfx('editShutter');
          sfx('burst');
          st.shake = Math.max(st.shake, 0.25);
          // A ring of glints, with a gap straight down: the safe place is under it.
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * TAU + TAU / 28;
            let down = a - Math.PI / 2;
            down = Math.atan2(Math.sin(down), Math.cos(down));
            if (Math.abs(down) < 0.42) continue;
            bullets.push(mine(new Shot({ x: shell.x, y: shell.y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, gravity: 36, art: 'gpStar', life: 1.7 })));
          }
        }

        // 3. THE ACCEPTANCE SPEECH: the words are the bullets.
        if (st.part === 'speech') {
          const SAID = [[0.45, "I'D"], [1.4, 'LIKE'], [2.55, 'TO'], [3.4, 'THANK'], [5.15, 'MYSELF'], [6.65, 'AND'], [7.6, 'ALSO'], [8.65, 'ME']];
          SAID.forEach(([at, text], i) => once(t, `w${i}`, SPEECH_AT + at, () => {
            const big = text === 'ME';
            bullets.push(mine(new Word({ text, scale: big ? 3 : 2, x: ARENA.x + ARENA.w + 2, y: TOP1 - (big ? 18 : 13), vx: -84, left: ARENA.x, right: ARENA.x + ARENA.w })));
            sfx('ping');
          }));
        }

        // The last note: all three shoot up level...
        once(t, 'level', SPENT_AT - 1.5, () => {
          st.level = true;
          for (const s of st.steps) { s.rank = 1; s.next = TOP1; s.flip = 0.001; s.from = s.y; s.moveAt = t + 0.5; }
          sfx('clack');
        });
        // ...it leaps for the one beside yours, and everything else is gone.
        once(t, 'spent', SPENT_AT, () => {
          sfx('lastTwins');
          st.shake = 0.6;
          for (const b of live) {
            b.done = true;
            b.edgeDistance = () => Infinity;
            if (typeof b.life === 'number') b.life = 0;
            if ('warn' in b && b.constructor === Shot) b.warn = 0;
          }
          hop = null;
          const mineCol = colOf(soul.x);
          const its = st.steps[mineCol === 2 ? 1 : mineCol + 1];
          st.last = { step: its, at: t };
        });
        once(t, 'second', SPENT_AT + 0.9, () => {
          const s = st.last.step;
          s.rank = 2; s.next = FLOOR - HEIGHT[2]; s.flip = 0.001; s.from = s.y; s.moveAt = t + 0.35;
        });
        // The box closes: the shadow is itself again.
        once(t, 'home', END - 0.6, () => {
          soul.mode = SOUL_MODES.normal;
          soul.modeName = 'normal';
          soul.vy = 0;
          if (podium) podium.done = true;
        });
        if (t >= END - 0.6) {
          soul.x = clampTo(soul.x, box.x + 4, box.x + box.w - 4);
          soul.y = clampTo(soul.y, box.y + 4, box.y + box.h - 4);
        }
      },
      turnOver: () => {
        delete box.tear;
        if (box.hint && Object.values(HINTS).includes(box.hint)) delete box.hint;
        Object.assign(box, HOME);
        if (t < END - 0.1) music.play('grandPrize', null, 'A3');
      },
    };
  },
};
