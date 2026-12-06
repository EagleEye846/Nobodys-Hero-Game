import { defineBulletArt, Shot } from '../projectiles.js';
import { music, sfx } from '../../audio/music.js';
import { withSnipes } from './snipes.js';

// (draft, 24 Nov 2026) SHELLBACK's attacks: the huge old hermit crab in the hermit's pool (sr_hermits_pool),
// living in a shed scale as big as a door, in a pool of slag. Very rude about visitors. Everything it has is
// its claws, its scale and its pool:
//   shbClaws    clinker claws thrust in from both sides of the box, snap, and pull back, flicking clinker
//               chips off as they snap; later from both sides at once at your height, a gap between.
//   shbSpin     the scale-shell spinning: its scale goes skidding and spinning round the box off the walls,
//               throwing off glossy flakes as it turns; a second one halfway (it's that cross).
//   shbBubbles  bubbling slag: bubbles rise off the floor of the box (marked first), swell, and burst into
//               rings of hot drops, each ring with a gap.
//   shbPincer   a pincer trap round your shadow: its claw tips stand round you in a ring in two halves,
//               a gap at each side, then the halves close and snap; get out through a gap.
//   shbTuck     (its own) NOT IN: it pulls into its scale and the scale comes down on the box from the
//               top, flat, where you are (its shadow first), and clinker skids out both ways.
//   shbBoil     (ALL CLAWS, its second phase) the pool boils over: rows of slag come up the box from the
//               floor, each with a gap, and its claws come in from the sides between them.
//   shbNoVisitors  its finale, NO VISITORS (see the notes on it below).
// It stands to the right of the box. Ordinary attacks run about 9 to 11 seconds (a boss's).
//
// Each attack is a factory `(box, density, tools) => ({ duration, update })`; `update` gets dt times the
// monster's `density`, and the battle speeds up each new bullet by its `speed`.

const SHB = {
  k: '#0a0a10', n: '#121218', N: '#1e1e28', v: '#2c2a38', m: '#3e3e52', M: '#6e6e8a', W: '#d0d0e6', q: '#3e7a5a',
  a: '#4a2218', A: '#7a3420', b: '#a8502a', B: '#d27a44', c: '#383030', C: '#5a4e48', f: '#eadcc4',
  r: '#7a1c10', R: '#c83a14', o: '#ff7a1a', y: '#ffd070', w: '#fff8e0',
};
// (Its finale's hits: about 1.2 times its second phase's 152, notes/docs/ch6-boss-climb-2026-11-24.md.)
const FINALE_DMG = 238; // 29 Nov 2026: was 184 (its phase now hits 198)
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };

// Lobbed things keep their path at any speed (as in slagheap.js): the battle speeds up each new bullet's
// vx and vy after the attack makes it, so next frame its gravity goes up by the square and its time down.
const lob = (shot) => { shot.v0 = Math.hypot(shot.vx, shot.vy); return shot; };
function fixArcs(bullets) {
  for (const b of bullets) {
    if (!b.v0 || b.arcFixed) continue;
    b.arcFixed = true;
    const k = Math.hypot(b.vx, b.vy) / b.v0;
    if (!(k > 0) || !Number.isFinite(k)) continue;
    b.gravity *= k * k;
    if (Number.isFinite(b.life)) b.life /= k;
  }
}

// A clinker claw, pincer open, pointing the way it comes (drawn pointing left, then turned for the others).
const CLAW_LEFT = [
  'f.AAA.....',
  '.fAbbAA...',
  '...bBbAAaa',
  '..AbCbAAaa',
  '.fAbbAA...',
  'f.AAA.....',
];
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));
const transpose = (rows) => [...rows[0]].map((_, x) => rows.map((r) => r[x]).join(''));
defineBulletArt('shbClawL', { frames: [CLAW_LEFT], palette: SHB, radius: 3, hitbox: { w: 10, h: 6 } });
defineBulletArt('shbClawR', { frames: [mirror(CLAW_LEFT)], palette: SHB, radius: 3, hitbox: { w: 10, h: 6 } });
defineBulletArt('shbClawU', { frames: [transpose(CLAW_LEFT)], palette: SHB, radius: 3, hitbox: { w: 6, h: 10 } });
defineBulletArt('shbClawD', { frames: [transpose(CLAW_LEFT).reverse()], palette: SHB, radius: 3, hitbox: { w: 6, h: 10 } });

// A chip of clinker flicked off a claw.
defineBulletArt('shbChip', { frames: [['Cc', 'cR']], palette: SHB, radius: 1.2, spin: 9 });

// Its scale, spinning: black and glossy, bright round the rim, a green sheen in it.
defineBulletArt('shbScale', {
  frames: [[
    '...MWM...',
    '..MmnmM..',
    '.MmnvnmM.',
    'MmnvqvnmM',
    'MnvqnqvnM',
    'MnvnqnvnM',
    'MmnvqvnmM',
    '.MmnvnmM.',
    '..MmnmM..',
    '...MmM...',
    '....M....',
  ]],
  palette: SHB,
  radius: 4.4,
  spin: 6,
});

// A flake of gloss off the scale.
defineBulletArt('shbFlake', { frames: [['WM.', 'mqM'], ['.MW', 'Mqm']], palette: SHB, radius: 1.4, frameSeconds: 0.08 });

// A bubble of slag rising, swelling.
defineBulletArt('shbBubble', {
  frames: [['.RoR.', 'RoyoR', 'oywyo', 'RoyoR', '.RoR.'], ['.RRR.', 'RoooR', 'RoywR', 'RoyoR', '.RRR.']],
  palette: SHB,
  radius: 2.4,
  frameSeconds: 0.16,
});
// A drop of slag thrown out as one bursts.
defineBulletArt('shbDrop', { frames: [['.R.', 'RyR', '.o.']], palette: SHB, radius: 1.5 });
// Where a bubble will come up (harmless): a ring of crust breaking on the floor.
defineBulletArt('shbMark', { frames: [['R...R', '.r.r.'], ['.R.R.', 'r...r']], palette: SHB, radius: 1, rim: false, frameSeconds: 0.12 });

// A claw tip of the pincer trap: pale, pointing in at you.
defineBulletArt('shbTip', { frames: [['.Af', 'AAf', '.Af']], palette: SHB, radius: 1.6, rotate: true });

// The scale coming down flat (NOT IN), and its shadow on the floor first.
defineBulletArt('shbSlab', {
  frames: [[
    '.MMMMMMMMMMMM.',
    'MmnnnnvnnnnnmM',
    'MnvvvnqnvvvnnM',
    'MnnnvqnqvnnnnM',
    '.MmnnnvnnnnmM.',
  ]],
  palette: SHB,
  radius: 2.5,
  hitbox: { w: 14, h: 5 },
});
defineBulletArt('shbShadow', { frames: [['.vvvvvvvvvvvv.', 'vvvvvvvvvvvvvv']], palette: SHB, radius: 1, rim: false });

const CLAW_ART = { left: 'shbClawR', right: 'shbClawL', top: 'shbClawD', bottom: 'shbClawU' };

// The turning scale, for the checks (draft, 27 Nov 2026): nothing to see and nothing to hit; it only says
// how the stage carries your shadow round (`carry`, which tools/dodgeCheck.html's bot allows for, as a
// player does). The finale itself turns the real shadow, by the same sum (turnAbout).
function turnAbout(p, mid, omega, dt) {
  const dx = p.x - mid.x;
  const dy = p.y - mid.y;
  // (Carried at most about 45 px a second, half your own speed, however far out you stand.)
  const a = omega * dt * Math.min(1, 45 / Math.max(1, Math.hypot(dx, dy)));
  p.x = mid.x + dx * Math.cos(a) - dy * Math.sin(a);
  p.y = mid.y + dx * Math.sin(a) + dy * Math.cos(a);
}
class Turning {
  constructor(mid) {
    Object.assign(this, { mid, omega: 0, age: 0, dmg: null, grazed: false, done: false, harmless: true, vx: 0, vy: 0 });
  }

  update(dt) { this.age += dt; }

  isGone() { return this.done; }

  edgeDistance() { return Infinity; }

  carry(p, mx, my, dt) { turnAbout(p, this.mid, this.omega, dt); }

  draw() {}
}

// A claw thrust in from a side of `area`, at `along` (a y for the sides, an x for the top and bottom):
// it comes in fast, holds a moment, snaps, and pulls back the way it came.
function makeClaw(area, side, along, { speed = 150, reach = 0.32, warn = 0.5, dmg = null } = {}) {
  const horiz = side === 'left' || side === 'right';
  const x = side === 'left' ? area.x - 6 : side === 'right' ? area.x + area.w + 6 : along;
  const y = side === 'top' ? area.y - 6 : side === 'bottom' ? area.y + area.h + 6 : along;
  const dir = side === 'left' || side === 'top' ? 1 : -1;
  const shot = new Shot({ x, y, vx: horiz ? dir * speed : 0, vy: horiz ? 0 : dir * speed, warn, art: CLAW_ART[side], life: 2, dmg });
  shot.claw = { reach, out: 0, back: false };
  return shot;
}
// Moves the claws on: pulls each back once it has reached, and flicks chips off it as it snaps.
// (`dt` is the attack's own time; its reach is in that time too.)
function stepClaws(claws, dt, bullets, rand, dmg = null) {
  for (const c of claws) {
    if (c.age < c.warn || c.claw.back) continue;
    c.claw.out += dt;
    if (c.claw.out < c.claw.reach) continue;
    c.claw.back = true;
    c.vx *= -0.75;
    c.vy *= -0.75;
    for (let i = 0; i < 3; i++) {
      const a = rand(0, Math.PI * 2);
      const chip = new Shot({ x: c.x, y: c.y, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, art: 'shbChip', life: 1.4, dmg });
      bullets.push(chip);
    }
  }
}

// A pincer trap: claw tips in a ring round (cx, cy), in two halves with a gap at each side.
function makeTrap(cx, cy, { r = 40, tips = 14, warn = 0.6, close = 2.2, turn = 0.7, rot = 0, dmg = null }) {
  const list = [];
  for (let i = 0; i < tips; i++) {
    const half = i < tips / 2 ? 0 : 1;
    const k = (i % (tips / 2)) / (tips / 2 - 1);
    const a = half === 0 ? Math.PI + 0.4 + k * (Math.PI - 0.8) : 0.4 + k * (Math.PI - 0.8);
    list.push({ a, shot: new Shot({ x: cx + Math.cos(a + rot) * r, y: cy + Math.sin(a + rot) * r, warn, art: 'shbTip', life: 9, angle: a + rot + Math.PI, dmg }) });
  }
  return { cx, cy, r, close, turn, rot, list, t: 0, live: false, done: false };
}
function stepTrap(trap, dt, bullets, dmg = null) {
  if (trap.done) return;
  const first = trap.list[0].shot;
  if (first.age >= first.warn) trap.live = true;
  if (trap.live) trap.t += dt;
  const p = ease(trap.t / trap.close);
  const r = trap.r + (3 - trap.r) * p;
  const rot = trap.rot + trap.turn * p;
  for (const { a, shot } of trap.list) {
    shot.x = trap.cx + Math.cos(a + rot) * r;
    shot.y = trap.cy + Math.sin(a + rot) * r;
    shot.vx = 0;
    shot.vy = 0;
    shot.angle = a + rot + Math.PI;
  }
  if (trap.t < trap.close) return;
  // Snap: the tips go, and a burst of clinker goes out where they met.
  trap.done = true;
  for (const { shot } of trap.list) shot.life = Math.max(0, shot.age - shot.warn);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + trap.rot;
    bullets.push(new Shot({ x: trap.cx, y: trap.cy, vx: Math.cos(a) * 52, vy: Math.sin(a) * 52, art: 'shbChip', life: 1.6, dmg }));
  }
}

export const SHELLBACK_ATTACKS = {
  // Claws: its claws thrust in from the sides of the box, one at a time, at your height or near it, snap,
  // and pull back, flicking clinker off as they snap; every fourth, one from each side at once, a gap
  // between them.
  shbClaws(box, density, { rand, clamp }) {
    let t = 0;
    let n = 0;
    const claws = [];
    return {
      duration: 10.0,
      update: (dt, bullets, soul) => {
        t += dt;
        stepClaws(claws, dt, bullets, rand);
        if (n >= 14 || t < 0.3 + n * 0.68) return;
        const both = n % 4 === 3;
        const y = clamp(soul.y + rand(-6, 6), box.y + 5, box.y + box.h - 5);
        const add = (side, at) => { const c = makeClaw(box, side, at); claws.push(c); bullets.push(c); };
        if (both) {
          add('left', clamp(y - 11, box.y + 5, box.y + box.h - 5));
          add('right', clamp(y + 11, box.y + 5, box.y + box.h - 5));
        } else {
          add(n % 2 ? 'left' : 'right', y);
        }
        n++;
      },
    };
  },

  // Spin: its scale goes spinning and skidding round the box, off the walls, throwing off flakes of gloss
  // both ways as it turns; halfway a second one comes in from the other corner.
  shbSpin(box, density, { Shot: S, rand }) {
    let t = 0;
    const scales = [];
    let nextFlake = 0.8;
    let turn = 0;
    return {
      duration: 9.6,
      update: (dt, bullets) => {
        t += dt;
        turn += dt * 5;
        const launch = (x, y, vx, vy) => {
          const s = new S({ x, y, vx, vy, bounce: true, warn: 0.6, art: 'shbScale', life: 4.2 });
          scales.push(s);
          bullets.push(s);
        };
        if (scales.length === 0 && t >= 0.2) launch(box.x + box.w - 8, box.y + 10, -46, 34);
        if (scales.length === 1 && t >= 4.6) launch(box.x + 8, box.y + box.h - 10, 42, -38);
        if (t < nextFlake || t > 9) return;
        nextFlake = t + 0.42;
        for (const s of scales) {
          if (s.age < s.warn || s.age > s.warn + s.life) continue;
          for (const side of [0, Math.PI]) {
            const a = turn + side + rand(-0.2, 0.2);
            bullets.push(new S({ x: s.x, y: s.y, vx: Math.cos(a) * 52, vy: Math.sin(a) * 52, art: 'shbFlake', life: 2.4 }));
          }
        }
      },
    };
  },

  // Bubbles: the floor of the box bubbles: rings of breaking crust show where, then bubbles of slag come up,
  // swelling, and burst into rings of hot drops, each ring with a gap on the side away from you; two at a
  // time, then three.
  shbBubbles(box, density, { Shot: S, rand, clamp }) {
    let t = 0;
    let waves = 0;
    const bubbles = [];
    return {
      duration: 10.2,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const b of bubbles) {
          if (b.burst || b.age < b.warn) continue;
          b.risen = (b.risen ?? 0) + dt;
          if (b.risen < b.fuse) continue;
          b.burst = true;
          b.life = Math.max(0, b.age - b.warn);
          const n = 10;
          const gap = Math.atan2(soul.y - b.y, soul.x - b.x) + Math.PI + rand(-0.5, 0.5);
          for (let i = 0; i < n; i++) {
            const a = gap + ((i + 1) / (n + 1)) * Math.PI * 2;
            bullets.push(new S({ x: b.x, y: b.y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, art: 'shbDrop', life: 2.2 }));
          }
        }
        if (waves >= 9 || t < 0.3 + waves * 0.95) return;
        const count = waves < 4 ? 2 : 3;
        for (let i = 0; i < count; i++) {
          const x = i === 0 ? clamp(soul.x + rand(-12, 12), box.x + 6, box.x + box.w - 6) : rand(box.x + 6, box.x + box.w - 6);
          bullets.push(new S({ x, y: box.y + box.h - 2, harmless: true, life: 0.55, art: 'shbMark' }));
          const b = new S({ x, y: box.y + box.h - 3, vy: -34, warn: 0.55, art: 'shbBubble', life: 6, wobble: { frequency: 5, amplitude: 1.2 } });
          b.fuse = rand(1.1, 1.6);
          bubbles.push(b);
          bullets.push(b);
        }
        waves++;
      },
    };
  },

  // Pincer: its claw tips stand round you in a ring, in two halves with a gap at each side, then the halves
  // close and snap shut, turning as they come; slip out through a gap before they meet.
  shbPincer(box, density, { rand }) {
    let t = 0;
    let made = 0;
    const traps = [];
    return {
      duration: 9.8,
      update: (dt, bullets, soul) => {
        t += dt;
        for (const trap of traps) stepTrap(trap, dt, bullets);
        if (made >= 6 || t < 0.3 + made * 1.5) return;
        const trap = makeTrap(soul.x, soul.y, { r: 38, tips: 14, warn: 0.6, close: 2.3, turn: made % 2 ? 0.8 : -0.8, rot: rand(-0.6, 0.6) });
        for (const { shot } of trap.list) bullets.push(shot);
        traps.push(trap);
        made++;
      },
    };
  },

  // NOT IN (its own): it pulls into its scale, and the scale comes down flat on the box from the top, where
  // you are (its shadow on the floor first), and the clinker it lands on skids out both ways along the
  // floor; the next one beside it, then on you again, faster.
  shbTuck(box, density, { Shot: S, rand, clamp }) {
    let t = 0;
    let n = 0;
    const slabs = [];
    const floor = box.y + box.h - 4;
    return {
      duration: 9.8,
      update: (dt, bullets, soul) => {
        t += dt;
        fixArcs(bullets);
        for (const s of slabs) {
          if (s.landed || s.age < s.warn || s.y < floor) continue;
          s.landed = true;
          s.y = floor;
          s.vy = 0;
          s.accel = 0;
          s.life = Math.max(0, s.age - s.warn) + 0.35;
          for (const dir of [-1, 1]) {
            for (let i = 0; i < 3; i++) {
              bullets.push(lob(new S({ x: s.x + dir * 6, y: floor - 1, vx: dir * rand(55, 90), vy: -rand(12, 34), gravity: 180, art: 'shbChip', life: 1.2 })));
            }
          }
        }
        if (n >= 8 || t < 0.3 + n * 1.15) return;
        const x = clamp(n % 3 === 1 ? soul.x + (soul.x > box.x + box.w / 2 ? -26 : 26) : soul.x, box.x + 8, box.x + box.w - 8);
        const warn = n < 4 ? 0.7 : 0.55;
        bullets.push(new S({ x, y: floor + 3, harmless: true, life: warn, art: 'shbShadow' }));
        const slab = new S({ x, y: box.y - 6, vy: 40, accel: 420, warn, art: 'shbSlab', life: 3 });
        slabs.push(slab);
        bullets.push(slab);
        n++;
      },
    };
  },

  // Boil (ALL CLAWS): the pool boils over: rows of slag come up the box from the floor, each with a gap
  // a little way from you, and between the rows its claws come in from the sides.
  shbBoil(box, density, { Shot: S, rand, clamp }) {
    let t = 0;
    let rows = 0;
    const claws = [];
    const COLS = 9;
    return {
      duration: 10.4,
      update: (dt, bullets, soul) => {
        t += dt;
        stepClaws(claws, dt, bullets, rand);
        if (rows >= 11 || t < 0.3 + rows * 0.85) return;
        const want = clamp(Math.floor(((soul.x - box.x) / box.w) * COLS), 0, COLS - 1);
        const gap = clamp(want + [2, -2, 1, -1, 3, -3][rows % 6], 0, COLS - 2);
        for (let c = 0; c < COLS; c++) {
          if (c === gap || c === gap + 1) continue;
          const x = box.x + (box.w * (c + 0.5)) / COLS;
          bullets.push(new S({ x, y: box.y + box.h + 4, vy: -rand(40, 48), warn: 0.5, art: 'shbDrop', life: 3, wobble: { frequency: 6, amplitude: 1.5 } }));
        }
        if (rows % 3 === 1) {
          const side = rows % 2 ? 'left' : 'right';
          const c = makeClaw(box, side, clamp(soul.y + rand(-5, 5), box.y + 5, box.y + box.h - 5));
          claws.push(c);
          bullets.push(c);
        }
        rows++;
      },
    };
  },

  // NO VISITORS: its finale. The music cuts; it says its line (`finale foe` in text/enemies/shellback.txt)
  // and the song slams back in at its temper (shellbackBattle's G); the box tears out to the whole stage, the
  // whole pool (shellStage.js draws the slag glowing, the bubbles, it looming, and its scale turning).
  //   1. THE WHOLE POOL (about 10 s): the pool comes up through the stage: bubbles everywhere, swelling and
  //      bursting into rings; its claws thrust in off both edges at your height, faster and faster.
  //   2. ON THE SCALE (about 12 s): a new rule for your shadow. You're standing on its scale and it SPINS:
  //      your shadow is carried round the middle of the stage, so you walk against it. Flakes
  //      of gloss fly off the middle in arms; the pincers close round you twice. Halfway the song comes in
  //      again and the spin turns round the other way.
  //   3. EVICTION (about 10 s; it was 6 until 27 Nov 2026, draft): claws
  //      in off every edge at once, quicker and quicker, the bubbles too; halfway its scale comes skidding
  //      right across the stage, twice, throwing flakes (its way shows dotted first); then the last
  //      pincer, the whole edge of the stage closing in on you with one gap. A white flash, and it's
  //      spent: it pulls right into its scale, and only its eyes show.
  // About 37 s. Everything warns before it can hurt; hits are FINALE_DMG.
  shbNoVisitors(box, density, { rand, clamp }) {
    const HOME = { x: box.x, y: box.y, w: box.w, h: box.h };
    const STAGE = { x: 3, y: 3, w: 314, h: 158 };
    const SLAM = 0.45;
    // (The box tears on the downbeat of G's second bar: a bar is 1.25 s at 144 BPM in 3/4.)
    const TEAR_AT = SLAM + 1.25;
    const POOL_AT = TEAR_AT + 0.3;
    const SCALE_AT = POOL_AT + 10.4;
    const TURN_AT = SCALE_AT + 7.5;
    const EVICT_AT = SCALE_AT + 12.2;
    // (5.0 before. At 7.8 the white flash lands on a downbeat, twelve bars of its temper after the turn.)
    const FINAL_AT = EVICT_AT + 7.8;
    const FLASH_AT = FINAL_AT + 2.5;
    const END = FLASH_AT + 1.6;
    const MID = { x: STAGE.x + STAGE.w / 2, y: STAGE.y + STAGE.h / 2 };
    const reshape = (t) => {
      const open = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
      for (const key of ['x', 'y', 'w', 'h']) box[key] = HOME[key] + (STAGE[key] - HOME[key]) * open;
    };
    // What its stage draws (shellStage.js reads box.tear.shell).
    const st = { t: 0, torn: 0, loom: 0, glow: 0, quake: 0, say: false, pool: 0, spin: 0, turning: 0, flashAt: FLASH_AT, spent: 0 };
    let real = 0;
    let cut = false;
    let slammed = false;
    let again = false;
    let evicted = false;
    let finalMade = false;
    let skidsMade = 0;
    let turning = null;
    const SKIDS = [EVICT_AT + 3.0, EVICT_AT + 5.0];
    const skids = [];
    let nextBubble = POOL_AT + 0.4;
    let nextClaw = POOL_AT + 1.0;
    let nextFlake = SCALE_AT + 1.0;
    let nextCross = EVICT_AT + 0.4;
    let crosses = 0;
    const TRAPS = [SCALE_AT + 2.6, SCALE_AT + 7.2, SCALE_AT + 10.6];
    let trapsMade = 0;
    let arm = 0;
    let omega = 0;
    const claws = [];
    const traps = [];
    const bubbles = [];
    const push = (bullets, b) => {
      if (b.dmg === null || b.dmg === undefined) b.dmg = FINALE_DMG;
      bullets.push(b);
      return b;
    };
    const bubbleAt = (bullets, x) => {
      push(bullets, new Shot({ x, y: STAGE.y + STAGE.h - 3, harmless: true, life: 0.6, art: 'shbMark' }));
      const b = push(bullets, new Shot({ x, y: STAGE.y + STAGE.h - 4, vy: -rand(40, 52), warn: 0.6, art: 'shbBubble', life: 8, wobble: { frequency: 5, amplitude: 1.5 } }));
      b.fuse = rand(1.2, 2.0);
      bubbles.push(b);
    };
    return {
      duration: END,
      keepsTime: true,
      update: (dt, bullets, soul) => {
        const step = dt / density;
        real += step;
        const t = real;
        reshape(t);
        box.tear = { shell: st };
        st.t = t;
        st.torn = ease((t - TEAR_AT) / 0.45) * (1 - ease((t - END + 0.6) / 0.6));
        st.say = t > 0.02 && t < TEAR_AT + 0.3;
        st.loom = ease(t / 0.9) * (1 - ease((t - FLASH_AT) / 1.2));
        st.glow = Math.min(1, t / 0.5) * (1 - 0.7 * ease((t - FLASH_AT) / 1.0));
        st.pool = ease((t - POOL_AT + 0.5) / 1.5) * (1 - 0.6 * ease((t - FLASH_AT) / 1.4));
        st.spent = ease((t - FLASH_AT) / 0.8);
        st.quake = t < TEAR_AT ? 1 : t >= FINAL_AT && t < FLASH_AT ? 1 : 0.25;

        // The song: cut, its line, then its temper (G); in again as the spin turns round.
        if (!cut) { cut = true; music.play(null); sfx('stingShell'); }
        if (!slammed && t >= SLAM) { slammed = true; music.play('shellbackBattle', null, 'G'); }
        if (!st.tore && t >= TEAR_AT) { st.tore = true; sfx('ultTear'); st.shake = 0.5; }
        if (!st.turned && t >= SCALE_AT - 0.33) { st.turned = true; sfx('ultAct'); }
        if (!again && t >= TURN_AT) { again = true; music.play('shellbackBattle', null, 'G'); sfx('clack'); }
        if (!st.turned2 && t >= EVICT_AT - 0.33) { st.turned2 = true; sfx('ultAct'); }
        if (!evicted && t >= EVICT_AT - 0.2) { evicted = true; sfx('boom'); st.shake = 0.4; }
        if (!st.snapped && t >= FLASH_AT) { st.snapped = true; sfx('lastShell'); st.shake = 0.7; }
        // What to do, said once for each part.
        if (t >= POOL_AT && t < POOL_AT + 3) box.hint = 'The whole pool comes up.\nMind the claws at your height!';
        else if (box.hint?.startsWith('The whole pool')) delete box.hint;
        if (t >= SCALE_AT && t < SCALE_AT + 4) box.hint = "You're on its scale, and it SPINS.\nWalk against it!";
        else if (box.hint?.startsWith("You're on")) delete box.hint;
        if (t >= EVICT_AT && t < EVICT_AT + 3) box.hint = 'OUT. Claws from every side!';
        else if (box.hint?.startsWith('OUT.')) delete box.hint;
        if (t >= FINAL_AT && t < FLASH_AT - 0.2) box.hint = 'The last pincer.\nFind the gap!';
        else if (box.hint?.startsWith('The last pincer')) delete box.hint;

        // Claws and traps move on in the finale's own time.
        stepClaws(claws, step, bullets, rand, FINALE_DMG);
        for (const trap of traps) stepTrap(trap, step, bullets, FINALE_DMG);
        // Bubbles rise, swell and burst into rings with a gap away from you.
        for (const b of bubbles) {
          if (b.burst || b.age < b.warn) continue;
          b.risen = (b.risen ?? 0) + step;
          if (b.risen < b.fuse && b.y > STAGE.y + 8) continue;
          b.burst = true;
          b.life = Math.max(0, b.age - b.warn);
          const n = 10;
          const gap = Math.atan2(soul.y - b.y, soul.x - b.x) + Math.PI + rand(-0.4, 0.4);
          for (let i = 0; i < n; i++) {
            const a = gap + ((i + 1) / (n + 1)) * Math.PI * 2;
            push(bullets, new Shot({ x: b.x, y: b.y, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, art: 'shbDrop', life: 3 }));
          }
        }

        // --- 1. THE WHOLE POOL (and the bubbles carry on to the end, thinner while it spins) ---
        if (t >= nextBubble && t < FINAL_AT) {
          const spinning = t >= SCALE_AT && t < EVICT_AT;
          nextBubble = t + (spinning ? 1.3 : Math.max(0.42, 0.7 - (t - POOL_AT) * 0.025));
          bubbleAt(bullets, clamp(soul.x + rand(-30, 30), STAGE.x + 8, STAGE.x + STAGE.w - 8));
          if (!spinning) bubbleAt(bullets, rand(STAGE.x + 8, STAGE.x + STAGE.w - 8));
        }
        if (t >= nextClaw && t < SCALE_AT - 0.6) {
          nextClaw = t + Math.max(0.75, 1.15 - (t - POOL_AT) * 0.04);
          const side = Math.floor(t * 7) % 2 ? 'left' : 'right';
          const y = clamp(soul.y + rand(-8, 8), STAGE.y + 6, STAGE.y + STAGE.h - 6);
          claws.push(push(bullets, makeClaw(STAGE, side, y, { speed: 260, reach: 0.42, warn: 0.55, dmg: FINALE_DMG })));
        }

        // --- 2. ON THE SCALE: the whole stage turns, you with it ---
        const want = t < SCALE_AT || t >= EVICT_AT ? 0 : t < TURN_AT - 0.4 ? 0.95 : t < TURN_AT + 0.4 ? 0.95 * (TURN_AT - t) / 0.4 : -1.1;
        omega += (want - omega) * Math.min(1, step * 2.5);
        st.turning = Math.min(1, Math.abs(omega));
        st.spin += omega * step;
        if (Math.abs(omega) > 0.01) turnAbout(soul, MID, omega, step);
        if (!turning && t >= SCALE_AT) { turning = new Turning(MID); bullets.push(turning); }
        if (turning) { turning.omega = omega; turning.done = t >= EVICT_AT + 1.5; }
        if (t >= nextFlake && t < EVICT_AT - 0.4) {
          nextFlake = t + 0.2;
          arm += 0.42 * Math.sign(omega || 1);
          for (let k = 0; k < 3; k++) {
            const a = arm + (k * Math.PI * 2) / 3;
            push(bullets, new Shot({ x: MID.x, y: MID.y, vx: Math.cos(a) * 72, vy: Math.sin(a) * 72, warn: 0.25, art: 'shbFlake', life: 3 }));
          }
        }
        while (trapsMade < TRAPS.length && t >= TRAPS[trapsMade]) {
          const trap = makeTrap(soul.x, soul.y, { r: 46, tips: 16, warn: 0.7, close: 1.6, turn: trapsMade % 2 ? 0.9 : -0.9, rot: rand(-0.8, 0.8), dmg: FINALE_DMG });
          for (const { shot } of trap.list) push(bullets, shot);
          traps.push(trap);
          trapsMade++;
        }

        // --- 3. EVICTION: claws off every edge at once ---
        if (t >= nextCross && t < FINAL_AT - 0.4) {
          // (Quicker and quicker: 0.85 s apart down to 0.6.)
          nextCross = t + 0.85 - 0.25 * Math.min(1, (t - EVICT_AT) / 7);
          crosses++;
          const sides = crosses % 2 ? ['left', 'right'] : ['top', 'bottom'];
          for (const side of sides) {
            const horiz = side === 'left' || side === 'right';
            const along = horiz
              ? clamp(soul.y + (side === 'left' ? -12 : 12), STAGE.y + 6, STAGE.y + STAGE.h - 6)
              : clamp(soul.x + (side === 'top' ? -16 : 16), STAGE.x + 6, STAGE.x + STAGE.w - 6);
            claws.push(push(bullets, makeClaw(STAGE, side, along, { speed: 280, reach: horiz ? 0.5 : 0.3, warn: 0.5, dmg: FINALE_DMG })));
          }
        }
        // Its scale, skidding right across the stage at your height, throwing flakes off both faces
        // (its way shows dotted for 0.8 s first).
        while (skidsMade < SKIDS.length && t >= SKIDS[skidsMade]) {
          const dir = skidsMade % 2 ? -1 : 1;
          skidsMade++;
          const y = clamp(soul.y, STAGE.y + 14, STAGE.y + STAGE.h - 14);
          const x = dir > 0 ? STAGE.x - 8 : STAGE.x + STAGE.w + 8;
          for (let d = 10; d < STAGE.w; d += 12) push(bullets, new Shot({ x: x + dir * (d + 8), y, harmless: true, art: 'shbMark', life: 0.8 }));
          const scale = push(bullets, new Shot({ x, y, vx: dir * 235, vy: 0, warn: 0.8, art: 'shbScale', life: 2.2 }));
          skids.push({ scale, next: 0.12 });
          sfx('whoosh');
        }
        for (const k of skids) {
          if (k.scale.age < k.scale.warn || k.scale.age > k.scale.warn + 1.35) continue;
          k.next -= step;
          if (k.next > 0) continue;
          k.next = 0.2;
          for (const up of [-1, 1]) push(bullets, new Shot({ x: k.scale.x, y: k.scale.y, vx: rand(-12, 12), vy: up * 46, warn: 0.2, art: 'shbFlake', life: 2.4 }));
        }
        // The last pincer: the whole edge of the stage closing in on you, one gap.
        if (!finalMade && t >= FINAL_AT) {
          finalMade = true;
          const trap = makeTrap(soul.x, soul.y, { r: 150, tips: 40, warn: 0.9, close: 1.5, turn: 0.5, rot: rand(0, Math.PI * 2), dmg: FINALE_DMG });
          // One gap, not two: the second half's gap is filled.
          for (let i = 0; i < 3; i++) {
            const a = -0.25 + i * 0.25;
            trap.list.push({ a, shot: new Shot({ x: soul.x + Math.cos(a) * 150, y: soul.y + Math.sin(a) * 150, warn: 0.9, art: 'shbTip', life: 9, dmg: FINALE_DMG }) });
          }
          for (const { shot } of trap.list) push(bullets, shot);
          traps.push(trap);
        }
        soul.x = clamp(soul.x, box.x + 3, box.x + box.w - 3);
        soul.y = clamp(soul.y, box.y + 3, box.y + box.h - 3);
      },
    };
  },
};

// Aimed chips on top of the steadier patterns (snipes.js), so standing in a gap by habit never quite works.
SHELLBACK_ATTACKS.shbBubbles = withSnipes(SHELLBACK_ATTACKS.shbBubbles, { art: 'shbChip', count: 5, first: 1.2, every: 1.6, lead: ['mean', 0.9, 0.4, 'mean', 0.9], until: 9.0 });
SHELLBACK_ATTACKS.shbSpin = withSnipes(SHELLBACK_ATTACKS.shbSpin, { art: 'shbChip', count: 4, first: 1.4, every: 1.8, lead: [0.9, 'mean', 0.4, 'mean'], until: 9.0 });
