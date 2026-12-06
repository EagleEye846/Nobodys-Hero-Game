import { UI_SCALE as S } from '../config.js';
import { sfx } from '../audio/music.js';
import { SETTINGS } from '../state/settings.js';
import { WORLD_STATE } from '../state/saveGame.js';
import * as hud from './hud.js';
import { drawText, textWidth } from '../ui/text.js';
import { SOUL_RADIUS } from './soul.js';

// AFFLICTIONS (draft): things that cling to your shadow for a few seconds
// after the right kind of hit, the way BURN does (burn.js), but that change
// how it MOVES instead of hurting. None of them does any damage, so none can
// ever knock anyone out, and all of them go with the turn.
//
//   SOAKED   a water hit. The shadow moves slower, heavy with water, for a
//            few seconds. Shake it off by GRAZING: every bullet you skim past
//            flicks some of the water off.
//   CHILLED  a frost hit. Brief ice-skating: the shadow keeps sliding after
//            you let go, and takes a moment to turn. It thaws by itself.
//   STUCK    a net, a sticky tongue, a web. The shadow drags, moving at a
//            crawl, until you WIGGLE free (go back and forth a few times).
//
// Any bullet gets one with a flag: `bullet.soaks`, `bullet.chills` or
// `bullet.sticks` (or the helpers soaking(), chilling(), sticking() below).
// `bullet.stickLook` ('net', 'tongue' or 'web') picks the strands it leaves
// on you. An attack can also leave a PATCH on the floor of the box (push a
// `Patch` into the bullet list, like an Ember): a puddle that soaks you, or
// rime that ices you, when you step in it. Patches never hurt.
//
// battleScene.js calls beforeMove()/afterMove() round the shadow's own move,
// step() every frame of the enemies' turn, afflict() from hurt(), grazed()
// from graze(), drawFloor() under the bullets, drawSoul() over the shadow,
// drawTags() on the party card and clear() when the turn ends.

export const AFFLICTION = {
  soaked: {
    seconds: 3.4, // how long it lasts if you leave it
    speed: 0.72, // moving at this share of your usual speed
    grazeOff: 1.0, // each new bullet you graze takes this many seconds off
    holdOff: 0.8, // and holding a graze dries this many seconds a second
    color: '#5fb8ff',
    tag: 'SOAK',
    popup: 'SOAKED!',
  },
  chilled: {
    seconds: 2.2,
    grip: 5, // how fast the shadow gets its footing back (1/s): low is slippery
    color: '#bfe8ff',
    tag: 'CHILL',
    popup: 'CHILLED!',
  },
  stuck: {
    seconds: 3,
    speed: 0.45,
    wiggles: 4, // back-and-forths it takes to break free
    color: '#e0c890',
    tag: 'STUCK',
    popup: 'STUCK!',
  },
};

// The first time ever for each, the panel says what to do (draft).
export const AFFLICTION_HINTS = {
  soaked: "Your shadow's SOAKED and slow! Graze past bullets to shake the water off.",
  chilled: "Your shadow's CHILLED and slides on the frost! Let go early to stop where you mean to.",
  stuck: "Your shadow's STUCK! Wiggle back and forth to break free.",
};

const KINDS = Object.keys(AFFLICTION);
const FLAG = { soaked: 'soaks', chilled: 'chills', stuck: 'sticks' };
// The strands STUCK leaves on the shadow: [dark, light, knot].
const STRANDS = {
  net: ['#5a4a2c', '#d8c49a', '#a8331e'],
  tongue: ['#8a2a3a', '#f29aa8', '#ffd0d8'],
  web: ['#6a6a80', '#f0f0ff', '#ffffff'],
};

// Makes a bullet a water / frost / sticky one. Each returns it, so it can
// wrap a `new Shot(...)`.
export function soaking(bullet) {
  bullet.soaks = true;
  return bullet;
}
export function chilling(bullet) {
  bullet.chills = true;
  return bullet;
}
export function sticking(bullet, look = 'net') {
  bullet.sticks = true;
  bullet.stickLook = look;
  return bullet;
}

// A patch on the floor of the box: a PUDDLE (kind 'soaked') or RIME (kind
// 'chilled'). It lands (harmless for a moment), lies there (stepping in it
// afflicts you), then fades. Bullet-shaped, so the dodge checker can read it
// like any hazard. `delay`: it isn't there at all until then (it lands when
// whatever drops it does).
export class Patch {
  constructor({ kind = 'soaked', x, y, life = 3.2, w = 7, h = 3, settle = 0.25, delay = 0 }) {
    Object.assign(this, { kind, x, y, life, w, h, settle, delay });
    this.age = -delay;
    this.patch = true;
    this.harmless = true; // (it never hurts as a bullet does)
    this.seed = Math.random() * 6;
  }

  get live() {
    return this.age >= this.settle && this.age < this.life - 0.35;
  }

  get there() {
    return this.age >= 0;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.life;
  }

  // An ellipse: inside it (measured to the soul's centre) counts as standing in it.
  edgeDistance(px, py) {
    if (!this.live) return Infinity;
    const nx = (px - this.x) / this.w;
    const ny = (py - this.y) / this.h;
    const d = Math.hypot(nx, ny);
    return (d - 1) * Math.min(this.w, this.h);
  }

  draw(ctx) {
    if (!this.there) return;
    const steady = SETTINGS.reduceFlash;
    const grow = Math.min(1, this.age / Math.max(0.01, this.settle));
    const fade = Math.min(1, (this.life - this.age) / 0.35);
    const w = Math.max(1, Math.round(this.w * (0.5 + 0.5 * grow)));
    const h = Math.max(1, Math.round(this.h * (0.5 + 0.5 * grow)));
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    ctx.save();
    ctx.globalAlpha = fade;
    if (this.kind === 'soaked') {
      // A puddle: dark water, a lighter rim, a glint, and now and then a ring.
      ctx.fillStyle = '#16304e';
      ellipse(ctx, x, y, w, h);
      ctx.fillStyle = '#2e6aa0';
      ellipse(ctx, x, y - 1, w - 1, Math.max(1, h - 1));
      ctx.fillStyle = '#1d4672';
      ellipse(ctx, x, y, w - 2, Math.max(1, h - 2));
      ctx.fillStyle = '#bfe6ff';
      ctx.fillRect(x - Math.round(w * 0.4), y - 1, 2, 1);
      if (!steady && this.live) {
        const k = ((this.age * 0.9 + this.seed) % 1);
        ctx.globalAlpha = fade * (1 - k) * 0.7;
        ctx.strokeStyle = '#8fd0ff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(x + 0.5, y + 0.5, 1 + k * (w - 1), 0.5 + k * (h - 0.5), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // Rime: a slick of pale ice with a crack across it and a glint.
      ctx.fillStyle = '#6fa6cc';
      ellipse(ctx, x, y, w, h);
      ctx.fillStyle = '#cdeeff';
      ellipse(ctx, x, y - 1, w - 1, Math.max(1, h - 1));
      ctx.fillStyle = '#8fc4e6';
      ctx.fillRect(x - 3, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 1);
      ctx.fillRect(x + 1, y + 1, 3, 1);
      const twinkle = steady ? 1 : 0.5 + 0.5 * Math.sin(this.age * 6 + this.seed);
      ctx.globalAlpha = fade * twinkle;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + Math.round(w * 0.35), y - 1, 1, 1);
      ctx.fillRect(x - Math.round(w * 0.5), y, 1, 1);
    }
    ctx.restore();
  }
}

function ellipse(ctx, x, y, w, h) {
  for (let dy = -h; dy <= h; dy++) {
    const half = Math.round(w * Math.sqrt(Math.max(0, 1 - (dy / (h + 0.5)) ** 2)));
    if (half > 0) ctx.fillRect(x - half, y + dy, half * 2 + 1, 1);
  }
}

// Sets one on the shadow (from a hit, or a patch). Already on, it only lasts longer.
export function afflict(battle, kind, bullet = null) {
  const spec = AFFLICTION[kind];
  battle.afflicted ??= {};
  const soul = battle.soul;
  const on = battle.afflicted[kind];
  if (on) {
    on.left = Math.max(on.left, spec.seconds);
    if (kind === 'stuck') on.need = Math.max(on.need, spec.wiggles);
    return;
  }
  const state = { left: spec.seconds, age: 0, vx: soul.lastVx ?? 0, vy: soul.lastVy ?? 0, need: spec.wiggles, sign: [0, 0], strain: 0, drip: 0 };
  if (kind === 'stuck') state.look = bullet?.stickLook ?? 'net';
  battle.afflicted[kind] = state;
  sfx(`${kind}Catch`);
  battle.addPopup(spec.popup, soul.x, soul.y - 18, spec.color);
  if (kind === 'soaked') splash(battle, 6, '#8fd0ff');
  if (kind === 'chilled') splash(battle, 5, '#ffffff');
  // The first time ever: the panel says what to do.
  const seen = `${kind}HintSeen`;
  if (!WORLD_STATE[seen]) {
    WORLD_STATE[seen] = true;
    battle.dodgeHint = AFFLICTION_HINTS[kind];
  }
}

// From hurt(): a flagged bullet's hit afflicts whoever's shadow it is.
export function onHit(battle, bullet) {
  for (const kind of KINDS) if (bullet[FLAG[kind]]) afflict(battle, kind, bullet);
}

// From graze(): skimming past bullets shakes the water off.
export function grazed(battle, bullet, dt) {
  const wet = battle.afflicted?.soaked;
  if (!wet) return;
  const spec = AFFLICTION.soaked;
  if (!bullet.grazed) {
    wet.left -= spec.grazeOff;
    sfx('soakedShake');
    splash(battle, 3, '#8fd0ff');
  } else wet.left -= spec.holdOff * dt;
  if (wet.left <= 0) end(battle, 'soaked', true);
}

// Before the shadow's own move this frame: where it starts from (or null,
// when nothing slows it, or a turn's own rules move it).
export function beforeMove(battle) {
  const soul = battle.soul;
  return { x: soul.x, y: soul.y, active: Boolean(battle.afflicted && KINDS.some((k) => battle.afflicted[k])) && !soul.mover && !soul.locked };
}

// After it: takes that move and slows it (SOAKED, STUCK), lets it slide
// (CHILLED), and counts the wiggles (STUCK).
export function afterMove(battle, dt, from) {
  const soul = battle.soul;
  if (!from || dt <= 0) return;
  let dx = soul.x - from.x;
  let dy = soul.y - from.y;
  // (What the shadow did on its own, for a chill that starts next frame.)
  soul.lastVx = dx / dt;
  soul.lastVy = dy / dt;
  if (!from.active) return;
  const on = battle.afflicted;
  // A big jump is the box carrying it (a gulp, a wind), not you: let it be.
  if (Math.hypot(dx, dy) > 4) {
    if (on.chilled) on.chilled.vx = on.chilled.vy = 0;
    return;
  }
  // In a falling mode only the walk is slowed: the jump and the fall are its own.
  const sideways = soul.modeName === 'heavy';
  if (on.stuck) countWiggles(battle, on.stuck, dx, dy, dt);
  if (!battle.afflicted) return;
  let k = 1;
  if (on.soaked) k *= AFFLICTION.soaked.speed;
  if (on.stuck) k *= AFFLICTION.stuck.speed;
  dx *= k;
  if (!sideways) dy *= k;
  const ice = on.chilled;
  if (ice) {
    // Ice: the velocity only eases toward the one you're asking for.
    const ease = 1 - Math.exp(-AFFLICTION.chilled.grip * dt);
    ice.vx += (dx / dt - ice.vx) * ease;
    dx = ice.vx * dt;
    if (!sideways) {
      ice.vy += (dy / dt - ice.vy) * ease;
      dy = ice.vy * dt;
    }
  }
  soul.x = from.x + dx;
  if (!sideways) soul.y = from.y + dy;
  const wasX = soul.x;
  const wasY = soul.y;
  soul.clampTo(hud.BOX);
  // Sliding into a wall stops you there.
  if (ice) {
    if (soul.x !== wasX) ice.vx = 0;
    if (soul.y !== wasY) ice.vy = 0;
  }
}

// STUCK: a wiggle is turning back the way you came, on either axis.
function countWiggles(battle, stuck, dx, dy, dt) {
  stuck.strain = Math.max(0, stuck.strain - dt);
  [dx, dy].forEach((d, axis) => {
    const sign = Math.abs(d) < 0.05 ? 0 : Math.sign(d);
    if (!sign) return;
    if (stuck.sign[axis] && sign !== stuck.sign[axis]) {
      stuck.need--;
      stuck.strain = 0.12;
      sfx('stuckStrain');
      if (stuck.need <= 0) end(battle, 'stuck', true);
    }
    stuck.sign[axis] = sign;
  });
}

// Every frame of the enemies' turn, after the bullets move and before the
// spent ones are swept away: patches onto the floor, and the timers.
export function step(battle, dt) {
  const box = hud.BOX;
  battle.patches ??= [];
  if (battle.bullets.some((bullet) => bullet instanceof Patch)) {
    battle.patches.push(...battle.bullets.filter((bullet) => bullet instanceof Patch));
    battle.bullets = battle.bullets.filter((bullet) => !(bullet instanceof Patch));
  }
  for (const patch of battle.patches) patch.update(dt);
  battle.patches = battle.patches.filter((patch) => !patch.isGone(box));

  const soul = battle.soul;
  if (soul.shattered) return;
  // Stepping into a puddle or onto rime (not while flashing from a hit).
  if (soul.iframes <= 0 && soul.untouchable <= 0) {
    for (const patch of battle.patches) if (patch.edgeDistance(soul.x, soul.y) < SOUL_RADIUS) afflict(battle, patch.kind);
  }
  const on = battle.afflicted;
  if (!on) return;
  for (const kind of KINDS) {
    const state = on[kind];
    if (!state) continue;
    state.age += dt;
    state.left -= dt;
    battle.afflictSeconds ??= {};
    battle.afflictSeconds[kind] = (battle.afflictSeconds[kind] ?? 0) + dt; // (counted by tools/dodgeCheck.html)
    if (state.left <= 0) {
      end(battle, kind, kind === 'chilled');
      continue;
    }
    // Water drips off a soaked shadow.
    if (kind === 'soaked') {
      state.drip -= dt;
      if (state.drip <= 0) {
        state.drip = 0.22;
        battle.sparks.push({ x: soul.x + (Math.random() - 0.5) * 6, y: soul.y + 3, vx: (Math.random() - 0.5) * 4, vy: 26 + Math.random() * 14, life: 0.35, color: Math.random() < 0.5 ? '#5fb8ff' : '#bfe6ff' });
      }
    }
    // Frost scrapes off the skates while it slides.
    if (kind === 'chilled' && Math.hypot(state.vx, state.vy) > 30) {
      state.drip -= dt;
      if (state.drip <= 0) {
        state.drip = 0.08;
        battle.sparks.push({ x: soul.x, y: soul.y + 3, vx: -state.vx * 0.3 + (Math.random() - 0.5) * 10, vy: -state.vy * 0.3 - 6, life: 0.3, color: '#e8f6ff' });
      }
    }
  }
}

// It's over: worn off, or shaken / wiggled free (`freed`: a sound and a word).
function end(battle, kind, freed) {
  const soul = battle.soul;
  if (!battle.afflicted?.[kind]) return;
  delete battle.afflicted[kind];
  if (!KINDS.some((k) => battle.afflicted[k])) battle.afflicted = null;
  if (!freed) return;
  sfx(`${kind}Off`);
  if (kind === 'soaked') {
    splash(battle, 8, '#8fd0ff');
    battle.addPopup('SHOOK IT OFF', soul.x, soul.y - 18, hud.COLORS.text);
  } else if (kind === 'stuck') {
    splash(battle, 8, '#d8c49a');
    battle.addPopup('FREE!', soul.x, soul.y - 18, hud.COLORS.text);
  } else {
    splash(battle, 4, '#bfe8ff');
  }
}

function splash(battle, n, color) {
  const soul = battle.soul;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    battle.sparks.push({ x: soul.x, y: soul.y, vx: Math.cos(a) * (25 + Math.random() * 25), vy: Math.sin(a) * 20 - 18, life: 0.4, color });
  }
}

// The turn is over: they all go with it, and the patches too.
export function clear(battle) {
  battle.afflicted = null;
  battle.patches = [];
}

// For tools/dodgeCheck.html: how the shadow moves right now, so the bot can
// plan with the right speed (and the slide).
export function simMotion(battle) {
  const on = battle.afflicted;
  if (!on || battle.soul.mover) return null;
  let speed = 1;
  if (on.soaked) speed *= AFFLICTION.soaked.speed;
  if (on.stuck) speed *= AFFLICTION.stuck.speed;
  return { speed, grip: on.chilled ? AFFLICTION.chilled.grip : 0, vx: on.chilled?.vx ?? 0, vy: on.chilled?.vy ?? 0 };
}

// Under the bullets, in world pixels inside the box's clip.
export function drawFloor(ctx, battle) {
  for (const patch of battle.patches ?? []) patch.draw(ctx);
}

// Over the shadow, in UI space. Steady (no shimmer or twinkle) with REDUCE FLASHING.
export function drawSoul(ctx, battle) {
  const on = battle.afflicted;
  const soul = battle.soul;
  if (!on || soul.shattered) return;
  const x = Math.round(soul.x * S);
  const y = Math.round(soul.y * S);
  const t = battle.time ?? 0;
  const steady = SETTINGS.reduceFlash;
  ctx.save();
  if (on.soaked) drawSoaked(ctx, on.soaked, x, y, t, steady);
  if (on.chilled) drawChilled(ctx, on.chilled, x, y, t, steady);
  if (on.stuck) drawStuck(ctx, on.stuck, x, y, t, steady);
  ctx.restore();
}

// Soaked: a cold blue sheen, water running down the helmet, and drops
// forming on the rim and falling (fewer as it dries).
function drawSoaked(ctx, wet, x, y, t, steady) {
  const wetness = Math.min(1, wet.left / AFFLICTION.soaked.seconds);
  ctx.globalAlpha = steady ? 0.28 : 0.24 + 0.06 * Math.sin(t * 5);
  ctx.fillStyle = '#2e78c8';
  ctx.beginPath();
  ctx.arc(x, y - 2, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // A wet rim round it, and runnels down the helmet and shoulders.
  ctx.strokeStyle = '#5fb8ff';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.arc(x + 0.5, y - 1.5, 11, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#5fb8ff';
  ctx.fillRect(x - 3, y - 7, 1, 4);
  ctx.fillRect(x + 2, y - 6, 1, 3);
  ctx.fillRect(x - 7, y - 1, 1, 3);
  ctx.fillRect(x + 7, y - 1, 1, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 3, y - 8, 1, 1);
  ctx.fillRect(x + 2, y - 7, 1, 1);
  // Drops on the rim: each swells, hangs, lets go.
  const drops = [[-7, 3, 0], [0, 7, 0.33], [7, 3, 0.66]].slice(0, Math.max(1, Math.ceil(wetness * 3)));
  for (const [dx, dy, ph] of drops) {
    const k = (t * 1.4 + ph) % 1;
    const fall = k < 0.6 ? 0 : Math.round(((k - 0.6) / 0.4) * 8);
    const size = k < 0.6 ? 2 + Math.round(k / 0.6) : 3;
    ctx.fillStyle = '#1d4672';
    ctx.fillRect(x + dx - 1, y + dy + fall - 1, size + 1, size + 1);
    ctx.fillStyle = '#5fb8ff';
    ctx.fillRect(x + dx, y + dy + fall - 1, size, size);
    ctx.fillStyle = '#e8f6ff';
    ctx.fillRect(x + dx, y + dy + fall - 1, 1, 1);
  }
}

// Chilled: frost crystals on the helmet and shoulders, a pale cold glow, and
// skate streaks behind it while it slides.
function drawChilled(ctx, ice, x, y, t, steady) {
  const speed = Math.hypot(ice.vx, ice.vy);
  if (speed > 12) {
    const ux = -ice.vx / speed;
    const uy = -ice.vy / speed;
    const len = Math.min(16, speed * 0.18);
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#bfe8ff';
    ctx.lineWidth = 1;
    for (const side of [-4, 4]) {
      ctx.beginPath();
      ctx.moveTo(x + uy * side + ux * 6, y + 4 - ux * side * 0.4 + uy * 6);
      ctx.lineTo(x + uy * side + ux * (6 + len), y + 4 - ux * side * 0.4 + uy * (6 + len));
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#bfe8ff';
  ctx.beginPath();
  ctx.arc(x, y - 2, 12, 0, Math.PI * 2);
  ctx.fill();
  // Crystals: a little six-point star at each spot, twinkling in turn.
  for (const [dx, dy, ph] of [[-4, -10, 0], [-9, -1, 1.7], [9, -1, 3.1], [3, 5, 4.4]]) {
    const glint = steady ? 0.85 : 0.6 + 0.4 * Math.max(0, Math.sin(t * 4 + ph));
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#6fa6cc';
    ctx.fillRect(x + dx - 1, y + dy, 3, 1);
    ctx.fillRect(x + dx, y + dy - 1, 1, 3);
    ctx.globalAlpha = glint;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + dx, y + dy, 1, 1);
    ctx.fillStyle = '#e8f6ff';
    ctx.fillRect(x + dx - 2, y + dy - 2, 1, 1);
    ctx.fillRect(x + dx + 2, y + dy + 2, 1, 1);
    ctx.fillRect(x + dx + 2, y + dy - 2, 1, 1);
    ctx.fillRect(x + dx - 2, y + dy + 2, 1, 1);
  }
}

// Stuck: a little mesh of cords wrapped over it (a net, strings of tongue
// goo, web), one cord fewer for every wiggle, with a knot where they cross;
// they jerk taut when you strain against them.
function drawStuck(ctx, stuck, x, y, t, steady) {
  const [dark, light, knot] = STRANDS[stuck.look] ?? STRANDS.net;
  const jerk = stuck.strain > 0 && !steady ? 1 : 0;
  const cords = Math.max(1, Math.min(4, stuck.need));
  const cy = y - 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, cy, 11 + jerk, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.85; // (the shadow still shows through, so you can see where it is)
  // Two ways across, like a net: cords run corner to corner, sagging a little.
  const offsets = [-6, 0, 6, -3].slice(0, cords);
  for (const dir of [1, -1]) {
    offsets.forEach((o, i) => {
      if (dir < 0 && i >= cords - 1 && cords > 1) return; // (the last wiggle leaves one cord the other way)
      const sag = jerk ? 0 : 2;
      const x0 = x - 14;
      const x1 = x + 14;
      const y0 = cy + o - dir * 14;
      const y1 = cy + o + dir * 14;
      for (const [color, width] of [[dark, 2], [light, 1]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x, cy + o + sag, x1, y1);
        ctx.stroke();
      }
    });
  }
  ctx.restore();
  // The knot, and two loose ends hanging off it.
  ctx.fillStyle = dark;
  ctx.fillRect(x - 2, cy - 1, 5, 4);
  ctx.fillRect(x + 6, cy + 7, 2, 4 - jerk);
  ctx.fillRect(x - 8, cy + 6, 2, 3 - jerk);
  ctx.fillStyle = knot;
  ctx.fillRect(x - 1, cy, 3, 2);
  ctx.fillStyle = light;
  ctx.fillRect(x + 6, cy + 7, 1, 3 - jerk);
  ctx.fillRect(x - 8, cy + 6, 1, 2);
}

// On the party card (UI space), on the enemies' turn: a tag for each one on
// the shadow, to the left of BURN's (which keeps the card's corner).
export function drawTags(ctx, battle, member) {
  const on = battle.afflicted;
  if (!on || battle.phase !== 'dodge' || !member) return;
  const { x, y, w } = hud.PARTY_CARD;
  const th = 20;
  const ty = y - th + 4;
  let right = x + w - 6 - (battle.burn ? 76 : 0);
  const t = battle.time ?? 0;
  const steady = SETTINGS.reduceFlash;
  for (const kind of KINDS) {
    if (!on[kind]) continue;
    const spec = AFFLICTION[kind];
    const tw = 24 + Math.ceil(textWidth(ctx, spec.tag, 20));
    const tx = right - tw;
    right = tx - 6;
    ctx.fillStyle = hud.COLORS.cardFill;
    ctx.fillRect(tx, ty, tw, th);
    ctx.strokeStyle = spec.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(tx + 1, ty + 1, tw - 2, th - 2);
    drawTagIcon(ctx, kind, tx + 10, ty + 10, t, steady, on[kind]);
    drawText(ctx, spec.tag, tx + 19, ty, { size: 20, color: spec.color, align: 'left', outline: hud.COLORS.outline });
  }
}

function drawTagIcon(ctx, kind, cx, cy, t, steady, state) {
  if (kind === 'soaked') {
    // A drop of water.
    const bob = steady ? 0 : Math.round(Math.sin(t * 6));
    ctx.fillStyle = '#2e78c8';
    ctx.fillRect(cx - 3, cy - 1 + bob, 7, 5);
    ctx.fillRect(cx - 2, cy - 3 + bob, 5, 2);
    ctx.fillRect(cx - 1, cy - 5 + bob, 3, 2);
    ctx.fillStyle = '#5fb8ff';
    ctx.fillRect(cx - 2, cy - 1 + bob, 5, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, cy - 1 + bob, 1, 2);
  } else if (kind === 'chilled') {
    // A snowflake.
    ctx.fillStyle = '#bfe8ff';
    ctx.fillRect(cx - 4, cy, 9, 1);
    ctx.fillRect(cx, cy - 4, 1, 9);
    ctx.fillRect(cx - 3, cy - 3, 1, 1);
    ctx.fillRect(cx + 3, cy + 3, 1, 1);
    ctx.fillRect(cx + 3, cy - 3, 1, 1);
    ctx.fillRect(cx - 3, cy + 3, 1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, cy - 1, 3, 3);
  } else {
    // A knot.
    const [dark, light] = STRANDS[state.look] ?? STRANDS.net;
    ctx.fillStyle = dark;
    ctx.fillRect(cx - 4, cy - 4, 2, 2);
    ctx.fillRect(cx + 3, cy - 4, 2, 2);
    ctx.fillRect(cx - 4, cy + 3, 2, 2);
    ctx.fillRect(cx + 3, cy + 3, 2, 2);
    ctx.fillRect(cx - 2, cy - 2, 5, 5);
    ctx.fillStyle = light;
    ctx.fillRect(cx - 1, cy - 1, 3, 3);
  }
}
