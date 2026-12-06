import { defineBulletArt } from '../projectiles.js';
import { makeSprite } from '../../engine/sprite.js';
import { music, sfx } from '../../audio/music.js';
import { SOUL_INSET } from '../soulModes.js';
import { LONG_MARE_OW_SPRITES, LONG_MARE_OW_PALETTE } from '../../data/art/long_mare.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) THE LONG MARE's attacks: the chalk horse off the hillside facing the Watch. She is
// only lines, so most of what she does is draw: white chalk lines cut across the box (a bullet that is a
// line being drawn), the gallop (hoof-strikes stamping across the box on the beat, side to side), flint
// struck out from under her hooves, and the turf peeling up in strips. In THE WHOLE HILL (her second
// phase) the ash streams off her in bands and the lines come faster. Her finale, THE WHOLE HILL
// (mareWholeHill; remade 27 Nov 2026, draft): the song cuts and slams back in, the box tears out to the
// whole stage, the hillside, and she gallops round its rim; then your shadow has to gallop with her (it
// can't stop); then all of her comes up out of the hill, line by line, as big as the hill.
//
// Everything warns before it can hurt. Ordinary attacks run about 9 to 11 seconds (a boss's), the finale
// about 48 (42 until 29 Nov 2026) (its hits 181, about 1.2 times her second phase's).

const MARE = {
  k: '#1a1c16', t: '#3e5a32', T: '#5a7a42', u: '#7a9a56', c: '#a8a397', C: '#c8c4b8', w: '#e8e4d8', W: '#fbf8ee',
  f: '#22222a', F: '#4a4a55', a: '#8b8782', A: '#b8b4ad', e: '#ffe8a0',
};
const CHALK = '#ece8dc';
const CHALK_GLOW = '#fbf8ee';

// A hoof-strike: a crescent of chalk punched into the turf.
defineBulletArt('mareHoof', { frames: [['.wWw.', 'wW.Ww', 'W...W', 'w...w']], palette: MARE, radius: 2.4, hitbox: { w: 5, h: 4 } });
// Where a hoof will come down (harmless): a faint ring in the turf.
defineBulletArt('mareMark', { frames: [['.u.u.', 'u...u', '.u.u.'], ['..u..', 'u...u', '..u..']], palette: MARE, radius: 1, rim: false, frameSeconds: 0.1 });
// A flake of flint struck off: black, sharp, with its white rind.
defineBulletArt('mareFlint', { frames: [['.fF', 'fFW', 'Ff.']], palette: MARE, radius: 1.6, rotate: true });
// A strip of turf peeling up: green on top, white chalk under it, curling.
defineBulletArt('mareTurf', {
  frames: [['TTTTTTTTT', 'tTuTTuTTt', 'wCwwCwwCw'], ['tTTTTTTTt', 'TTuTTTuTT', 'CwwCwwCww']],
  palette: MARE,
  radius: 1.5,
  hitbox: { w: 9, h: 3 },
  frameSeconds: 0.14,
});
// Ash streaming off her (THE WHOLE HILL).
defineBulletArt('mareAsh', { frames: [['.aAA', 'aAwA', '.aa.'], ['aAA.', 'AwAa', '.aa.']], palette: MARE, radius: 1.6, frameSeconds: 0.1 });

// --- Her finale, THE WHOLE HILL (mareWholeHill, at the bottom of the attacks) ---
// (Its hits: about 1.2 times her second phase's 151, notes/docs/ch6-boss-climb-2026-11-24.md.)
const FINALE_DMG = 181;
// The whole stage, the hillside (the box tears out over it).
const STAGE = { x: 6, y: 6, w: 308, h: 152 };
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

// A point on the rim of the stage, `u` laps round it (clockwise from the top left), `inset` in from
// the edge; `edge`: 0 along the top (going right), 1 down the right, 2 back along the bottom, 3 up the left.
function rimAt(u, inset) {
  const w = STAGE.w - inset * 2;
  const h = STAGE.h - inset * 2;
  let d = (((u % 1) + 1) % 1) * 2 * (w + h);
  if (d < w) return { x: STAGE.x + inset + d, y: STAGE.y + inset, edge: 0 };
  d -= w;
  if (d < h) return { x: STAGE.x + STAGE.w - inset, y: STAGE.y + inset + d, edge: 1 };
  d -= h;
  if (d < w) return { x: STAGE.x + STAGE.w - inset - d, y: STAGE.y + STAGE.h - inset, edge: 2 };
  d -= w;
  return { x: STAGE.x + inset, y: STAGE.y + STAGE.h - inset - d, edge: 3 };
}

// HER, galloping round the rim (her own galloping frames, the ones her scenes use). `tiers`: [seconds,
// laps a second] one after another, so where she is depends only on her age (the dodging bot reads her
// ahead). She fades in and out over half a second and can't hurt while she does.
let RUN_FRAMES = null;
const runFrames = () => (RUN_FRAMES ??= [0, 1, 2, 3, 4, 5].map((i) => makeSprite(LONG_MARE_OW_SPRITES[`f${i}`], LONG_MARE_OW_PALETTE)));
const RUNNER_INSET = 18;
class Runner {
  constructor({ tiers, life }) {
    Object.assign(this, { tiers, life });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.vx = 0;
    this.vy = 0;
  }

  lapsAt(age) {
    let u = 0;
    let left = age;
    for (const [seconds, speed] of this.tiers) {
      const d = Math.min(left, seconds);
      u += d * speed;
      left -= d;
      if (left <= 0) break;
    }
    return u;
  }

  at() { return rimAt(this.lapsAt(this.age), RUNNER_INSET); }

  get shown() { return Math.min(1, this.age / 0.5, (this.life - this.age) / 0.5); }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.life; }

  edgeDistance(px, py) {
    if (this.shown < 1) return Infinity;
    const p = this.at();
    const flat = p.edge % 2 === 0;
    const dx = Math.max(Math.abs(px - p.x) - (flat ? 20 : 9), 0);
    const dy = Math.max(Math.abs(py - p.y) - (flat ? 8 : 18), 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const p = this.at();
    const frames = runFrames();
    const frame = frames[Math.floor(this.age * 14) % frames.length];
    ctx.save();
    ctx.globalAlpha *= Math.max(0, this.shown);
    ctx.translate(Math.round(p.x), Math.round(p.y));
    // (She's drawn facing left. Along the top she runs right; down the right side, nose down; up the
    // left side, nose up.)
    if (p.edge % 2) ctx.rotate(0.9);
    if (p.edge < 2) ctx.scale(-1, 1);
    ctx.shadowColor = CHALK_GLOW;
    ctx.shadowBlur = 5;
    ctx.drawImage(frame, -Math.round(frame.width / 2), -Math.round(frame.height / 2));
    ctx.restore();
  }
}

// RUN WITH HER (the finale's rule for your SHADOW, soul.mover while it lasts): it gallops, and can't
// stop. An arrow turns it that way; with none held it keeps on, and turns back off the rim. The dodging
// bot tries its moves with simState and advance, by the same sums.
const GALLOP = 74;
class GallopMover {
  constructor(hx, hy) {
    this.hx = hx;
    this.hy = hy;
  }

  simState(soul) { return { x: soul.x, y: soul.y, hx: this.hx, hy: this.hy }; }

  advance(st, dir, fresh, dt, box) {
    const n = Math.hypot(dir[0], dir[1]);
    if (n > 0.3) { st.hx = dir[0] / n; st.hy = dir[1] / n; }
    st.x += st.hx * GALLOP * dt;
    st.y += st.hy * GALLOP * dt;
    const x0 = box.x + SOUL_INSET;
    const x1 = box.x + box.w - SOUL_INSET;
    const y0 = box.y + SOUL_INSET;
    const y1 = box.y + box.h - SOUL_INSET;
    if (st.x < x0) { st.x = x0; st.hx = Math.abs(st.hx); } else if (st.x > x1) { st.x = x1; st.hx = -Math.abs(st.hx); }
    if (st.y < y0) { st.y = y0; st.hy = Math.abs(st.hy); } else if (st.y > y1) { st.y = y1; st.hy = -Math.abs(st.hy); }
  }

  update(soul, dt, input, box) {
    soul.focused = false;
    const dx = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const dy = (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0);
    const st = this.simState(soul);
    this.advance(st, [dx, dy], false, dt, box);
    soul.x = st.x;
    soul.y = st.y;
    this.hx = st.hx;
    this.hy = st.hy;
  }
}

// Her lines at a point `t` of her stride, as big as the hill: the same strokes her picture is drawn
// with (src/data/art/long_mare.js), in the stage's pixels. Each { x0, y0, x1, y1, part }.
const FIG = { x: 12, y: 6, sx: 2.4, sy: 2.1 };
function mareFigure(t) {
  const TAU = Math.PI * 2;
  const out = [];
  const seg = (x0, y0, x1, y1, part) => out.push({ x0: FIG.x + x0 * FIG.sx, y0: FIG.y + y0 * FIG.sy, x1: FIG.x + x1 * FIG.sx, y1: FIG.y + y1 * FIG.sy, part });
  // The tail, flung out behind; the back, rump to withers; the neck; the beaked head.
  seg(120, 26, 110, 22, 'tail');
  seg(110, 22, 98, 30, 'tail');
  const back = [0, 1 / 3, 2 / 3, 1].map((k) => [98 + (34 - 98) * k, 30 - Math.sin(k * Math.PI) * 7]);
  for (let i = 0; i < 3; i++) seg(back[i][0], back[i][1], back[i + 1][0], back[i + 1][1], 'back');
  seg(34, 30, 24, 14, 'neck');
  seg(26, 12, 10, 15, 'head');
  seg(10, 15, 6, 19, 'head');
  // Her legs: four separate strokes, each a thigh and a shank, swinging through the stride.
  const leg = (hx, hy, phase, len, fore) => {
    const a = Math.sin((t + phase) * TAU) * 0.55;
    const kx = hx + Math.sin(a) * len * 0.55;
    const ky = hy + Math.cos(a) * len * 0.5;
    const fx = kx + Math.sin(a * 1.6 + (fore ? 0.6 : -0.4)) * len * 0.5;
    const fy = ky + Math.cos(a * 0.8) * len * 0.5;
    seg(hx, hy, kx, ky, 'leg');
    seg(kx, ky, fx, fy, 'hoof');
  };
  leg(38, 34, 0, 26, true);
  leg(46, 34, 0.5, 26, true);
  leg(86, 34, 0.25, 26, false);
  leg(94, 32, 0.75, 24, false);
  return out;
}

export const LONG_MARE_ATTACKS = {
  // Lines: she draws herself across the box, one stroke at a time: long chalk lines cut in from one wall
  // to the other, at slants, each one warning as a thin scratch first. They come in pairs with a gap
  // between them, then in threes, and the last stroke is drawn straight at you.
  mareLines(box, density, { Line, rand }) {
    let t = 0;
    let n = 0;
    return {
      duration: 9.6,
      update: (dt, bullets, soul) => {
        t += dt;
        if (n >= 9 || t < 0.3 + n * 0.98) return;
        const count = n < 3 ? 2 : 3;
        const slant = rand(-0.5, 0.5);
        const vertical = n % 3 === 1;
        for (let k = 0; k < count; k++) {
          const off = (k - (count - 1) / 2) * (count === 2 ? 34 : 26) + rand(-3, 3);
          let x;
          let y;
          let angle;
          if (vertical) {
            x = box.x + box.w / 2 + off;
            y = box.y - 6;
            angle = Math.PI / 2 + slant * 0.5;
          } else {
            x = box.x - 6;
            y = box.y + box.h / 2 + off;
            angle = slant * 0.5;
          }
          bullets.push(new Line({ x, y, angle, length: box.w + box.h, thickness: 4, warn: 0.62, life: 0.55, grow: 340, color: CHALK, glow: CHALK_GLOW }));
        }
        // Every third stroke: one more, aimed through where you are.
        if (n % 3 === 2) {
          const x = box.x + box.w + 6;
          const y = box.y + rand(4, box.h - 4);
          const angle = Math.atan2(soul.y - y, soul.x - x);
          bullets.push(new Line({ x, y, angle, length: box.w * 1.8, thickness: 3, warn: 0.7, life: 0.45, grow: 380, color: CHALK, glow: CHALK_GLOW }));
        }
        n++;
      },
    };
  },

  // Gallop: hoof-strikes come down in a column that marches across the box on the beat, four beats a
  // bar (da-da-da-DUM), left to right and back, and the column always has a gap a hoof wide. You run
  // with the gallop or slip through it.
  mareGallop(box, density, { Shot, clamp }) {
    let t = 0;
    let beat = 0;
    const BEAT = 0.3;
    const ROWS = 6;
    let gap = 2;
    return {
      duration: 10.2,
      update: (dt, bullets, soul) => {
        t += dt;
        if (beat >= 30 || t < 0.4 + beat * BEAT) return;
        const pass = Math.floor(beat / 10);
        const step = beat % 10;
        const right = pass % 2 === 0;
        const x = right ? box.x + 4 + step * ((box.w - 8) / 9) : box.x + box.w - 4 - step * ((box.w - 8) / 9);
        // The gap wanders a row at a time, towards where you are, never jumping.
        const want = clamp(Math.floor(((soul.y - box.y) / box.h) * ROWS), 0, ROWS - 1);
        if (step % 2 === 0) gap = clamp(gap + Math.sign(want - gap) * (step % 4 === 0 ? 1 : 0) + (want === gap ? (beat % 3) - 1 : 0), 0, ROWS - 1);
        const accent = step % 4 === 3;
        for (let r = 0; r < ROWS; r++) {
          if (r === gap) continue;
          const y = box.y + (box.h * (r + 0.5)) / ROWS;
          bullets.push(new Shot({ x, y, harmless: true, life: 0.42, art: 'mareMark' }));
          bullets.push(new Shot({ x, y, warn: 0.42, art: 'mareHoof', life: accent ? 0.6 : 0.4 }));
        }
        beat++;
      },
    };
  },

  // Flint: where her hooves strike the chalk the flint in it shatters, and the shards fly: from points
  // along the floor of the box, fans of flint flakes, each fan marked by a hoof-strike first; the last
  // three strike all at once.
  mareFlint(box, density, { Shot, rand }) {
    let t = 0;
    let strikes = 0;
    const spots = [0.3, 0.7, 0.5, 0.2, 0.8, 0.4, 0.6, [0.2, 0.5, 0.8]];
    return {
      duration: 9.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (strikes >= spots.length || t < 0.3 + strikes * 1.05) return;
        const list = Array.isArray(spots[strikes]) ? spots[strikes] : [spots[strikes]];
        for (const s of list) {
          const x = box.x + box.w * s;
          const y = strikes % 2 ? box.y + 3 : box.y + box.h - 3;
          const up = strikes % 2 ? 1 : -1;
          bullets.push(new Shot({ x, y, harmless: true, life: 0.55, art: 'mareHoof' }));
          const aim = Math.atan2(soul.y - y, soul.x - x);
          const n = list.length > 1 ? 5 : 7;
          for (let i = 0; i < n; i++) {
            const a = (list.length > 1 ? (up < 0 ? -Math.PI / 2 : Math.PI / 2) : aim) + (i - (n - 1) / 2) * 0.22;
            const v = rand(68, 84);
            bullets.push(new Shot({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, warn: 0.55, art: 'mareFlint', life: 2.2 }));
          }
        }
        strikes++;
      },
    };
  },

  // Turf: the turf peels up off the hill in strips and goes up past you, row by row, from the bottom of
  // the box to the top, each row with a gap where the chalk shows; then down again from the top.
  mareTurf(box, density, { Shot, rand, clamp }) {
    let t = 0;
    let rows = 0;
    const COLS = 7;
    return {
      duration: 9.8,
      update: (dt, bullets, soul) => {
        t += dt;
        if (rows >= 10 || t < 0.3 + rows * 0.85) return;
        const down = rows >= 5;
        const want = clamp(Math.floor(((soul.x - box.x) / box.w) * COLS), 0, COLS - 1);
        const gap = clamp(want + (rows % 2 ? 2 : -2) * (rows % 3 === 0 ? 0 : 1), 0, COLS - 1);
        const y = down ? box.y - 4 : box.y + box.h + 4;
        for (let c = 0; c < COLS; c++) {
          if (c === gap) continue;
          const x = box.x + (box.w * (c + 0.5)) / COLS;
          bullets.push(new Shot({ x, y, vx: 0, vy: (down ? 1 : -1) * rand(46, 54), warn: 0.5, art: 'mareTurf', life: 3, wobble: { frequency: 5, amplitude: 1.5 } }));
        }
        rows++;
      },
    };
  },

  // Streaming (THE WHOLE HILL): the ash she was buried under streams off her across the box in bands, now
  // from the right, now the left, each band with a hole in it, and a chalk line drawn through the middle
  // of every other band.
  mareStream(box, density, { Shot, Line, rand, clamp }) {
    let t = 0;
    let bands = 0;
    return {
      duration: 10.4,
      update: (dt, bullets, soul) => {
        t += dt;
        if (bands >= 8 || t < 0.3 + bands * 1.2) return;
        const fromRight = bands % 2 === 0;
        const rows = 7;
        const hole = clamp(Math.floor(((soul.y - box.y) / box.h) * rows) + (bands % 3) - 1, 0, rows - 1);
        for (let r = 0; r < rows; r++) {
          if (r === hole || r === hole + 1) continue;
          const y = box.y + (box.h * (r + 0.5)) / rows;
          for (let j = 0; j < 3; j++) {
            bullets.push(new Shot({ x: fromRight ? box.x + box.w + 6 + j * 9 : box.x - 6 - j * 9, y, vx: (fromRight ? -1 : 1) * rand(78, 88), vy: 0, warn: 0.45, art: 'mareAsh', life: 2.6 }));
          }
        }
        if (bands % 2 === 1) {
          const x = box.x + rand(10, box.w - 10);
          bullets.push(new Line({ x, y: box.y - 6, angle: Math.PI / 2 + rand(-0.3, 0.3), length: box.h + 20, thickness: 4, warn: 0.7, life: 0.5, grow: 320, color: CHALK, glow: CHALK_GLOW }));
        }
        bands++;
      },
    };
  },

  // THE WHOLE HILL: her finale (never picked at random). The music cuts; she rears and says her line
  // (`finale foe` in text/enemies/long_mare.txt); the song slams back in at its drop (E) and the box tears
  // out to the whole stage, the hillside (mareStage.js draws the dusk, the hill, the ash going off it and
  // the great figure of her cut in it).
  //   1. THE WHOLE HILL (about 12 s): she leaves her place and gallops round the rim of the stage, faster
  //      each lap (she's there to see, and she hurts). Hoof-strikes come down along the rim under her and
  //      throw flint in, the turf peels in behind her, and she cuts chalk lines across the hill at you.
  //   2. RUN WITH HER (about 15 s, the song's reel): a new rule for your shadow. It GALLOPS: it can't stop.
  //      The arrows only turn it; let go and it keeps on the way it was going, and turns back off the
  //      rim. She still runs the rim, quicker than you. Strikes come down ahead of you to head you off,
  //      or right under you; chalk fences are cut across your way.
  //   3. ALL OF HER (about 10 s): the song drops again. Your shadow is its own again. Her whole figure
  //      comes up out of the hill, stroke by stroke, as big as the hill: every line of her is a chalk line
  //      across the stage, so stand between her lines (under her belly, over her back). Then she strides:
  //      the legs swing to a new place, twice, quicker, flint flying off her hooves. Last, the whole rim
  //      strikes at once, twice, with one gap each. A white flash, and she lies back down in the hill,
  //      clean.
  // About 42 s. Everything warns before it can hurt; hits are FINALE_DMG.
  mareWholeHill(box, density, { Shot, Line, rand, clamp }) {
    const HOME = { x: box.x, y: box.y, w: box.w, h: box.h };
    const SLAM = 0.45;
    // (A bar of "Every Seven Years": 12/8 at 126, 1.9 s. The box tears on the second bar of the drop,
    // the running starts with the reel, and the last act on the drop come round again.)
    const BAR = (60 / 126) * 4;
    const TEAR_AT = SLAM + BAR;
    const RIM_AT = TEAR_AT + 0.5;
    const RUN_AT = SLAM + BAR * 8;
    const LAST_AT = SLAM + BAR * 16;
    const RUN_END = LAST_AT - 0.5;
    // (29 Nov 2026, Patrick: "way too short and way easy") Two more strides in the last act, three rings, the
    // flash three bars later; every act quicker. The clock no longer runs on `density` (that sped it up and cut it short).
    const RINGS = [LAST_AT + 11.6, LAST_AT + 12.3, LAST_AT + 13.0];
    const FLASH_AT = LAST_AT + BAR * 8;
    const END = FLASH_AT + 1.7;
    const MID = { x: STAGE.x + STAGE.w / 2, y: STAGE.y + STAGE.h / 2 };
    const reshape = (t) => {
      const open = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
      for (const key of ['x', 'y', 'w', 'h']) box[key] = HOME[key] + (STAGE[key] - HOME[key]) * open;
    };
    // What her stage draws (mareStage.js reads box.tear.mare).
    const wide = (lines) => lines.map((s) => ({ ...s, wide: s.part === 'back' || s.part === 'neck' }));
    const st = { t: 0, torn: 0, loom: 0, glow: 0, quake: 0, say: false, rear: 0, out: 0, ash: 0, figure: wide(mareFigure(0)), lit: mareFigure(0).map(() => 0), flashAt: FLASH_AT, spent: 0 };
    let real = 0;
    let cut = false;
    let slammed = false;
    let dropped = false;
    let runner = null;
    let mover = null;
    let nextHoof = RIM_AT + 0.6;
    let nextLine = RIM_AT + 1.4;
    let nextTurf = RIM_AT + 1.8;
    let nextHead = RUN_AT + 2.2;
    let nextFence = RUN_AT + 4.5;
    let nextPrint = RUN_AT;
    let nextStamp = LAST_AT + 1.4;
    let hoofs = 0;
    let heads = 0;
    let ringsMade = 0;
    // The last act's poses: her lines at a stride, each stroke warned, then solid until `until`.
    const POSES = [
      { at: LAST_AT + 0.1, stride: 0, warn: 0.95, until: LAST_AT + 3.5, stagger: 0.09 },
      { at: LAST_AT + 3.3, stride: 0.25, warn: 0.9, until: LAST_AT + 5.9, stagger: 0 },
      { at: LAST_AT + 5.6, stride: 0.5, warn: 0.8, until: LAST_AT + 7.6, stagger: 0 },
      { at: LAST_AT + 7.4, stride: 0.75, warn: 0.75, until: LAST_AT + 9.6, stagger: 0 },
      { at: LAST_AT + 9.4, stride: 0, warn: 0.7, until: LAST_AT + 11.4, stagger: 0 },
    ];
    const strokes = [];
    const flints = [];
    for (const [n, pose] of POSES.entries()) {
      const lines = mareFigure(pose.stride);
      for (const [i, s] of lines.entries()) strokes.push({ at: pose.at + i * pose.stagger, i, s, pose, lines });
      if (n > 0) for (const s of lines) if (s.part === 'hoof') flints.push({ at: pose.at + pose.warn, x: s.x1, y: s.y1 });
    }
    const push = (bullets, b) => {
      if (b.dmg === null || b.dmg === undefined) b.dmg = FINALE_DMG;
      // (Nothing outlives the white flash.)
      if (Number.isFinite(b.life)) b.life = Math.max(0.05, Math.min(b.life, FLASH_AT - real - (b.warn ?? 0)));
      bullets.push(b);
      return b;
    };
    const nearestU = (soul) => {
      let best = 0;
      let bd = Infinity;
      for (let i = 0; i < 80; i++) {
        const p = rimAt(i / 80, 7);
        const d = Math.hypot(p.x - soul.x, p.y - soul.y);
        if (d < bd) { bd = d; best = i / 80; }
      }
      return best;
    };
    return {
      duration: END,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        real += dt;
        const t = real;
        reshape(t);
        box.tear = { mare: st };
        st.t = t;
        st.torn = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
        st.say = t > 0.02 && t < TEAR_AT + 0.3;
        st.rear = t < TEAR_AT ? ease(t / 0.5) : 1 - ease((t - TEAR_AT) / 0.3);
        st.loom = ease(t / 0.9) * (1 - ease((t - FLASH_AT) / 1.2));
        st.glow = Math.min(1, t / 0.5) * (1 - 0.6 * ease((t - FLASH_AT) / 1.0));
        st.out = ease((t - TEAR_AT) / 0.5);
        st.ash = ease((t - TEAR_AT) / 1.5);
        st.spent = ease((t - FLASH_AT) / 0.8);
        st.quake = t < TEAR_AT ? 1 : 0;

        // The song: cut, her line, then the drop (E); the reel follows by itself (E1); the drop again
        // for the last act. Its sounds (finaleSounds.js): her scream in the silence, the box tearing,
        // a swell into each act.
        if (!cut) { cut = true; music.play(null); sfx('stingMare'); }
        if (!slammed && t >= SLAM) { slammed = true; music.play('longMare', null, 'E'); }
        if (!st.tore && t >= TEAR_AT) { st.tore = true; sfx('ultTear'); st.shake = 0.5; }
        if (!st.turned && t >= RUN_AT - 0.33) { st.turned = true; sfx('ultAct'); }
        if (!st.turned2 && t >= LAST_AT - 0.33) { st.turned2 = true; sfx('ultAct'); }
        if (!dropped && t >= LAST_AT) { dropped = true; music.play('longMare', null, 'E'); sfx('boom'); }

        // --- 1. THE WHOLE HILL: she runs the rim (on into the second act, quicker) ---
        if (!runner && t >= RIM_AT) {
          runner = new Runner({ tiers: [[4, 0.11], [4, 0.135], [RUN_AT - RIM_AT - 8, 0.16], [99, 0.17]], life: LAST_AT - 0.2 - t });
          runner.dmg = FINALE_DMG;
          bullets.push(runner);
          box.hint = 'She runs the whole hill.\nKeep off the rim!';
          sfx('charge');
        }
        if (box.hint?.startsWith('She runs') && t >= RIM_AT + 3) delete box.hint;
        const first = t < RUN_AT - 1.0;
        const tier = Math.max(0, Math.min(2, Math.floor((t - RIM_AT) / 4)));
        if (runner && t >= nextHoof && t < RUN_END - 0.3) {
          nextHoof = t + (first ? [0.22, 0.18, 0.15][tier] : 0.2);
          hoofs++;
          const p = rimAt(runner.lapsAt(runner.age), 7);
          push(bullets, new Shot({ x: p.x, y: p.y, warn: 0.32, art: 'mareHoof', life: 1.4 }));
          // Flint flung inward off the strikes (every one at first; one in three while you run).
          if (first || hoofs % 2 === 0) {
            const a = Math.atan2(MID.y - p.y, MID.x - p.x) + rand(-0.5, 0.5);
            push(bullets, new Shot({ x: p.x, y: p.y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, warn: 0.32, art: 'mareFlint', life: 2.4 }));
          }
        }
        // Chalk lines cut across the hill: from where she is, through where you are; later a second
        // stroke to cross it.
        if (runner && first && t >= nextLine) {
          nextLine = t + [1.3, 1.0, 0.8][tier];
          const p = runner.at();
          const angle = Math.atan2(soul.y - p.y, soul.x - p.x) + rand(-0.12, 0.12);
          push(bullets, new Line({ x: p.x, y: p.y, angle, length: 380, thickness: 4, warn: 0.75, life: 0.55, grow: 520, color: CHALK, glow: CHALK_GLOW }));
          if (tier >= 2) {
            const q = rimAt(runner.lapsAt(runner.age) + 0.5, 7);
            push(bullets, new Line({ x: q.x, y: q.y, angle: Math.atan2(soul.y - q.y, soul.x - q.x) + rand(0.5, 0.8), length: 380, thickness: 3, warn: 0.85, life: 0.5, grow: 520, color: CHALK, glow: CHALK_GLOW }));
          }
        }
        // The turf peeling up behind her: strips that roll in from the rim she has passed.
        if (runner && first && t >= nextTurf) {
          nextTurf = t + [1.1, 0.9, 0.75][tier];
          const p = rimAt(runner.lapsAt(runner.age) - 0.06, 7);
          const a = Math.atan2(MID.y - p.y, MID.x - p.x);
          for (let k = -1; k <= 1; k++) {
            push(bullets, new Shot({ x: p.x + Math.cos(a + Math.PI / 2) * k * 12, y: p.y + Math.sin(a + Math.PI / 2) * k * 12, vx: Math.cos(a) * 52, vy: Math.sin(a) * 52, warn: 0.5, art: 'mareTurf', life: 3.2 }));
          }
        }

        // --- 2. RUN WITH HER: your shadow gallops ---
        if (!mover && t >= RUN_AT) {
          mover = new GallopMover(soul.x < MID.x ? 1 : -1, 0);
          soul.mover = mover;
          soul.modeFlash = 0.4;
          box.hint = "Your SHADOW GALLOPS: it can't stop!\nArrows turn it. Keep off the rim.";
          sfx('charge');
        }
        if (box.hint?.startsWith('Your SHADOW') && t >= RUN_AT + 4.5) delete box.hint;
        const running = mover && soul.mover === mover;
        if (running && t >= RUN_END) {
          soul.mover = null;
          soul.modeFlash = 0.3;
        }
        if (running && t < RUN_END) {
          const k = (t - RUN_AT) / (RUN_END - RUN_AT);
          // Its hoofprints behind it.
          if (t >= nextPrint) {
            nextPrint = t + 0.16;
            bullets.push(new Shot({ x: soul.x, y: soul.y, harmless: true, art: 'mareMark', life: 0.4 }));
          }
          // Strikes to head you off (a row across your way, where you'll be) or right under you.
          if (t >= nextHead && t < RUN_END - 0.9) {
            nextHead = t + 0.9 - 0.35 * k;
            const off = heads % 2 === 0;
            const ahead = off ? GALLOP * 0.8 : 8;
            const cx = clamp(soul.x + mover.hx * ahead, STAGE.x + 8, STAGE.x + STAGE.w - 8);
            const cy = clamp(soul.y + mover.hy * ahead, STAGE.y + 8, STAGE.y + STAGE.h - 8);
            for (const j of off ? [-1, 0, 1] : [0]) {
              push(bullets, new Shot({ x: cx - mover.hy * j * 11, y: cy + mover.hx * j * 11, warn: off ? 0.8 : 0.65, art: 'mareHoof', life: 0.5 }));
            }
            heads++;
          }
          // Chalk fences, cut from where she is across the way you're going.
          if (runner && t >= nextFence && t < RUN_END - 1.2) {
            nextFence = t + 1.9 - 0.6 * k;
            const p = runner.at();
            const tx = soul.x + mover.hx * GALLOP * 0.6;
            const ty = soul.y + mover.hy * GALLOP * 0.6;
            push(bullets, new Line({ x: p.x, y: p.y, angle: Math.atan2(ty - p.y, tx - p.x), length: 380, thickness: 4, warn: 0.95, life: 0.45, grow: 560, color: CHALK, glow: CHALK_GLOW }));
            sfx('whoosh');
          }
        }

        // --- 3. ALL OF HER: her lines come up out of the hill ---
        if (t >= LAST_AT && t < LAST_AT + 3) box.hint = 'ALL OF HER.\nStand between her lines!';
        else if (box.hint?.startsWith('ALL OF')) delete box.hint;
        for (const k of strokes) {
          if (k.made || t < k.at) continue;
          k.made = true;
          if (k.i === 0) { st.figure = wide(k.lines); st.lit = k.lines.map(() => 0); st.pose = k.pose; sfx('whoosh'); }
          const { s, pose } = k;
          k.solidAt = k.at + pose.warn;
          push(bullets, new Line({
            x: s.x0, y: s.y0, angle: Math.atan2(s.y1 - s.y0, s.x1 - s.x0), length: Math.hypot(s.x1 - s.x0, s.y1 - s.y0),
            thickness: s.part === 'back' || s.part === 'neck' ? 5 : 4, warn: pose.warn, life: pose.until - k.solidAt, grow: 700, color: CHALK, glow: CHALK_GLOW,
          }));
        }
        // (Her figure on the hill lights where her lines are solid; the last pose stays lit to the end.)
        for (const k of strokes) {
          if (!k.made || k.pose !== st.pose) continue;
          st.lit[k.i] = Math.max(st.lit[k.i], ease((t - k.solidAt) / 0.2));
        }
        for (const [n, pose] of POSES.entries()) {
          if (pose.landed || t < pose.at + pose.warn) continue;
          pose.landed = true;
          sfx(n === 0 ? 'thud' : 'boom');
          st.shake = 0.35;
        }
        // Flint off her hooves as she strides.
        for (const f of flints) {
          if (f.made || t < f.at) continue;
          f.made = true;
          const a = Math.atan2(soul.y - f.y, soul.x - f.x);
          for (const off of [-0.32, 0.32]) {
            push(bullets, new Shot({ x: f.x, y: f.y, vx: Math.cos(a + off) * 78, vy: Math.sin(a + off) * 78, art: 'mareFlint', life: 3 }));
          }
        }
        // A hoof down where you stand, so standing still is never the answer.
        if (t >= nextStamp && t < LAST_AT + 11.2) {
          nextStamp = t + 0.62 - 0.2 * Math.min(1, (t - LAST_AT) / 10);
          push(bullets, new Shot({ x: soul.x, y: soul.y, warn: 0.6, art: 'mareHoof', life: 0.4 }));
        }
        // The last: the whole rim strikes at once, twice, each time with one gap, and every strike
        // throws its flint straight in.
        while (ringsMade < RINGS.length && t >= RINGS[ringsMade]) {
          const gapU = nearestU(soul) + [0.3, -0.25, 0.18][ringsMade];
          ringsMade++;
          const n = 40;
          for (let i = 0; i < n; i++) {
            const u = i / n;
            if (Math.abs(((u - gapU + 1.5) % 1) - 0.5) < 0.045) continue;
            const p = rimAt(u, 7);
            push(bullets, new Shot({ x: p.x, y: p.y, warn: 0.9, art: 'mareHoof', life: 1.2 }));
            const a = Math.atan2(MID.y - p.y, MID.x - p.x);
            push(bullets, new Shot({ x: p.x, y: p.y, vx: Math.cos(a) * 58, vy: Math.sin(a) * 58, warn: 0.9, art: 'mareFlint', life: 2.6 }));
          }
          if (ringsMade === 1) box.hint = 'The whole rim at once.\nFind the gap!';
          sfx('thud');
        }
        if (box.hint?.startsWith('The whole rim') && t >= FLASH_AT - 0.2) delete box.hint;
        // The white flash: everything of hers is gone, and she lies back down.
        if (t >= FLASH_AT && !st.flashed) {
          st.flashed = true;
          st.shake = 0.7;
          sfx('lastMare');
          for (const b of bullets) b.spent = true;
          if (box.hint) delete box.hint;
        }
        if (t >= END - 0.05 && soul.mover === mover) soul.mover = null;
        if (!soul.mover) {
          soul.x = clamp(soul.x, box.x + 3, box.x + box.w - 3);
          soul.y = clamp(soul.y, box.y + 3, box.y + box.h - 3);
        }
      },
    };
  },
};

// Aimed flint on top of the steadier patterns (snipes.js), so standing in a gap by habit never quite works.
LONG_MARE_ATTACKS.mareGallop = withSnipes(LONG_MARE_ATTACKS.mareGallop, { art: 'mareFlint', count: 5, first: 1.2, every: 1.6, lead: ['mean', 0.9, 0.4, 'mean', 0.9], until: 9.0 });
LONG_MARE_ATTACKS.mareTurf = withSnipes(LONG_MARE_ATTACKS.mareTurf, { art: 'mareFlint', count: 5, first: 1.0, every: 1.6, lead: [0.9, 'mean', 0.4, 'mean', 0.9], until: 9.0 });
