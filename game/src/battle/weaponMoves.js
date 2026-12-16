// (draft, 13 Dec 2026) Each weapon family's FIGHT in battle: how it's held,
// how it waits on the strike bar, the swing on each slash, the big last blow
// as the damage lands, and what that blow looks like on the enemy.
//
//   blade   (partyMoves.js as before) down and across, then back up; a crescent.
//   spear   held low, couched; a thrust on each slash; a long lunge; a spike through them.
//   hammer  on the shoulder; raised overhead, then SLAMMED down: dust off the floor,
//           the ground shakes; up on the toes and a huge slam to finish; a crater burst on them.
//   axe     an overhead chop every time (Bramble's way); wood chips; a cleave across them.
//   bow     the string drawn back with an arrow on it; each slash looses one at them;
//           a charged arrow to finish, left sticking in them.
//   staff   planted; twirled about the hand and a bonk on each slash; spun overhead
//           and brought down to finish; stars round their head.
//   shield  held in front; a bash on each slash; a charge to finish; a WHAM on them.
// (round two, 13 Dec 2026)
//   fists   guard up; a jab each slash; an uppercut to finish; stars thrown up off them.
//   lantern a lantern hung from a pole, swinging on its ring and glowing; a flare of light.
//   bell    a hand bell rung on PERFECT slashes (rings of sound); a big BONG to finish.
//   tome    smacked down (a page or two shaken out); flung open, pages flying round them.
//   trumpet a bonk each slash; up to his lips for a TOOT; notes burst out of them.
//   oar     (Bramble) wide sweeps throwing water; a wave swept across them.
//   Ves     a CANOPY spins open (a gale round them), a HANDLE hooks and pulls (vesFinish).
// (round four, 13 Dec 2026)
//   Ves     each part its own slash too (vesSwing): canopy snapped open, ribs a double tap,
//           handle a rising hook, a whole umbrella a flourish and thrust.
//   team-ups (teamHold, teamRun, teamSwing) and spell casts (castPose): each family's own hold and blow.
//
// The weapon look (which family, what colours) is weaponLook.js. Only how it
// looks: nothing here touches damage, timing or turns.

import { weaponArt } from './weaponLook.js';
import { ARROW, LANTERN_HANG } from '../data/art/battleWeapons.js';
import { makeSprite } from '../engine/sprite.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp01(t)) ** 3;
const easeIn = (t) => clamp01(t) ** 2.2;
const easeInOut = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
const span = (t, a, b) => clamp01((t - a) / (b - a));
function rand(seed, i, salt = 0) {
  const x = Math.sin(seed * 12.9898 + i * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}
function dot(c, x, y, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), 1, 1);
}
function line(x0, y0, x1, y1, put) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 400; guard++) {
    put(x0, y0);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// The families with swings of their own here (blade, star and umbrella stay in partyMoves.js).
export const OWN_STYLES = new Set(['spear', 'hammer', 'bow', 'staff', 'shield', 'fists', 'lantern', 'bell', 'tome', 'trumpet', 'oar']);

// The timings partyMoves.js uses (seconds).
const SWING = 0.12;
const SWING_HOLD = 0.2;
const SWING_BACK = 0.16;

// How long each family's last blow takes, and how long into it the blow
// actually lands (the hit on the enemy and the shake wait for that).
export const FINISH = {
  spear: { life: 0.85, impact: 0.1 },
  hammer: { life: 0.95, impact: 0.22 },
  axe: { life: 0.85, impact: 0.14 },
  bow: { life: 0.8, impact: 0.12 },
  staff: { life: 0.95, impact: 0.36 },
  shield: { life: 0.85, impact: 0.14 },
  // (round two, 13 Dec 2026)
  fists: { life: 0.8, impact: 0.18 },
  lantern: { life: 0.9, impact: 0.22 },
  bell: { life: 0.95, impact: 0.22 },
  tome: { life: 0.95, impact: 0.18 },
  trumpet: { life: 1.0, impact: 0.16 },
  oar: { life: 0.9, impact: 0.22 },
  ves_canopy: { life: 0.8, impact: 0.3 },
  ves_handle: { life: 0.85, impact: 0.32 },
};

// (round two) A light sound for each kind's last blow as it lands (the usual hit sound plays as well).
export const HIT_SOUND = {
  spear: 'thunk', axe: 'chopHit', bow: 'notch', staff: 'clack', shield: 'clink', hammer: 'thud',
  fists: 'thunk', lantern: 'equipLantern', bell: 'bell', tome: 'equipBook', trumpet: 'equipHorn', oar: 'splash',
  ves_canopy: 'twirl', ves_handle: 'hook',
};

// ---- the held poses (angle 0 points the weapon straight up, more turns it
// forward; `arm` the same for the arm; `reach` how far out the hand is) ----

const REST = {
  spear: { angle: 0.1, arm: 1.9, reach: 1.5 },
  hammer: { angle: -1.2, arm: 2.4, reach: 0.6, behind: true },
  bow: { angle: 0.45, arm: 2.2, reach: 1.45 },
  staff: { angle: 0.06, arm: 2.15, reach: 0.8 },
  shield: { angle: 0.05, arm: 2.25, reach: 0.9 },
  fists: { angle: 2.7, arm: 2.7, reach: 0.9 },
  lantern: { angle: 1.15, arm: 1.9, reach: 0.9 },
  bell: { angle: 2.9, arm: 2.6, reach: 0.9 },
  tome: { angle: 0.15, arm: 2.5, reach: 0.85 },
  trumpet: { angle: 2.7, arm: 2.6, reach: 0.9 },
  oar: { angle: -1.1, arm: 2.4, reach: 0.6, behind: true },
};
const READY = {
  spear: { angle: Math.PI / 2, arm: 2.15, reach: 0.35 },
  hammer: { angle: -0.3, arm: -0.2, reach: 1.1 },
  bow: { angle: 0, arm: 1.35, reach: 1.6 },
  staff: { angle: 1.1, arm: 1.7, reach: 0.9 },
  shield: { angle: 0.12, arm: 1.85, reach: 0.8 },
  fists: { angle: 1.15, arm: 1.15, reach: 0.95 },
  lantern: { angle: -1.3, arm: 2.2, reach: 0.9, behind: true },
  bell: { angle: 0.25, arm: 0.7, reach: 1.0 },
  tome: { angle: -0.4, arm: 0.2, reach: 1.0 },
  trumpet: { angle: -0.5, arm: 0.3, reach: 1.0 },
  oar: { angle: -1.7, arm: 2.5, reach: 0.9, behind: true },
};
// Where each of these ends a slash.
const STRUCK = {
  lantern: { angle: 1.5, arm: 1.6, reach: 1.1 },
  bell: { angle: 1.75, arm: 1.75, reach: 1.1 },
  tome: { angle: 1.8, arm: 1.6, reach: 1.0 },
  trumpet: { angle: 1.9, arm: 1.7, reach: 1.0 },
  oar: { angle: 1.7, arm: 1.4, reach: 1.1 },
};
// The hammer's head on the floor in front.
const SLAMMED = { angle: 2.12, arm: 2.05, reach: 1.1 };

const blend = (a, b, t, extra = {}) => ({
  angle: lerp(a.angle, b.angle, t), arm: lerp(a.arm, b.arm, t), reach: lerp(a.reach, b.reach, t), ...extra,
});
const held = (kind, p, extra = {}) => ({ kind, angle: p.angle, arm: p.arm, reach: p.reach, behind: p.behind, ...extra });

// Standing about.
export function idle(style, kind, t) {
  const r = REST[style];
  if (!r) return null;
  const sway = style === 'hammer' || style === 'oar' ? 0.03 : 0.05;
  return { weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 2.5) * sway }, style === 'lantern' ? { sway: Math.sin(t * 2.5 - 0.8) * 0.2 } : {}) };
}

// Low on HP: the weapon hanging.
export function tired(style, kind) {
  if (style === 'shield') return held(kind, { angle: 0.35, arm: 2.85, reach: 0.9 });
  if (style === 'hammer') return held(kind, { angle: 2.6, arm: 2.7, reach: 0.9 });
  if (style === 'staff') return held(kind, { angle: 0.35, arm: 2.5, reach: 0.8 });
  return null;
}

// DEFEND.
export function guard(style, kind, glint) {
  if (style === 'shield') return { crouch: 1, weapon: held(kind, { angle: 0, arm: 1.6, reach: 0.95 }, { glint }) };
  if (style === 'staff') return { crouch: 1, weapon: held(kind, { angle: 1.45, arm: 1.6, reach: 0.8 }, { glint }) };
  if (style === 'hammer') return { crouch: 1, weapon: held(kind, { angle: 0.35, arm: 1.7, reach: 0.8 }, { glint }) };
  if (style === 'fists') return { crouch: 1, weapon: held(kind, { angle: 0.5, arm: 0.5, reach: 0.6 }, { glint }) };
  return null;
}

// Waiting on the strike bar.
export function ready(style, kind, t) {
  const r = READY[style];
  if (!r) return null;
  if (style === 'spear') return { dx: -1, weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 8) * 0.03 }) };
  if (style === 'hammer') return { dy: -Math.round(Math.max(0, Math.sin(t * 5))), weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 5) * 0.06 }) };
  if (style === 'bow') return { dy: Math.sin(t * 3) > 0.6 ? -1 : 0, weapon: held(kind, r, { bow: { draw: 1, arrow: true, glow: false } }) };
  if (style === 'staff') return { weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 3) * 0.18 }) };
  if (style === 'shield') return { crouch: 1, weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 6) * 0.03 }) };
  // Fists up, bouncing on the toes.
  if (style === 'fists') return { dy: -Math.round(Math.max(0, Math.sin(t * 9))), weapon: held(kind, { ...r, arm: r.arm + Math.sin(t * 9) * 0.08 }) };
  if (style === 'bell') return { weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 14) * 0.06 }) };
  if (style === 'lantern') return { weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 3) * 0.08 }, { sway: Math.sin(t * 3 - 1) * 0.3 }) };
  return { weapon: held(kind, { ...r, angle: r.angle + Math.sin(t * 4) * 0.06 }) };
}

// One slash of the strike bar: `n` counts them, `whiff` a miss, `fighting`
// whether the bar is still going (then it goes back to ready for the next).
export function swing(style, kind, n, age, whiff, fighting, smear, t) {
  const back = (from, to, extraFrom = {}) => {
    // After the blow and a moment's hold, back to ready for the next one.
    const q = easeInOut((age - (SWING + SWING_HOLD * 0.5)) / SWING_BACK);
    if (!fighting || q <= 0) return null;
    return { q, weapon: held(kind, blend(from, to, q), extraFrom) };
  };
  switch (style) {
    case 'spear': {
      // Straight out (kept square to the pixel grid), high then low.
      const p = easeOut(age / (whiff ? 0.16 : 0.1));
      const to = { angle: Math.PI / 2, arm: n % 2 ? 1.75 : 1.5, reach: whiff ? 0.9 : 1.35 };
      const pose = {
        dx: Math.round(3 * p) - 1, lean: p > 0.3 ? 1 : 0, trail: age < 0.1 && !whiff ? 0.8 : 0,
        weapon: held(kind, blend(READY.spear, to, p)),
        fam: !whiff && age < 0.2 ? { kind: 'thrust', age, colors: smear } : null,
      };
      if (whiff) pose.lean = 2;
      const b = back(to, READY.spear);
      if (b) { pose.weapon = b.weapon; pose.dx = Math.round(2 * (1 - b.q)) - 1; }
      return pose;
    }
    case 'hammer': {
      const T = whiff ? 0.2 : 0.13;
      const to = whiff ? { angle: 1.4, arm: 1.7, reach: 1 } : SLAMMED;
      if (age < T) {
        const p = easeIn(age / T);
        const angle = lerp(READY.hammer.angle, to.angle, p);
        return {
          dx: Math.round(2 * p), lean: p > 0.5 ? 1 : 0,
          weapon: held(kind, blend(READY.hammer, to, p)),
          smear: !whiff && p > 0.15 ? { from: READY.hammer.angle, to: angle, colors: smear, alpha: 1, big: true } : null,
        };
      }
      const after = age - T;
      const bounce = whiff ? 0 : Math.sin(clamp01(after / 0.12) * Math.PI) * 0.18;
      const pose = {
        dx: 2, lean: whiff ? 2 : 1, crouch: !whiff && after < 0.12 ? 1 : 0,
        weapon: held(kind, { ...to, angle: to.angle - bounce }),
        smear: !whiff && after < 0.06 ? { from: READY.hammer.angle, to: to.angle, colors: smear, alpha: 1 - after / 0.06, big: true } : null,
        fam: whiff ? null : { kind: 'slam', age: after, seed: n * 31 + 7 },
      };
      if (fighting && after > 0.16) {
        const q = easeInOut((after - 0.16) / 0.2);
        pose.weapon = held(kind, blend(to, READY.hammer, q));
        pose.dx = Math.round(2 * (1 - q));
        pose.lean = q < 0.5 ? 1 : 0;
      }
      return pose;
    }
    case 'bow': {
      // Loosed: the string snaps forward and shivers, the bow kicks back a touch.
      const shiver = Math.sin(age * 70) * 0.35 * clamp01(1 - age / 0.22);
      const pose = {
        dx: age < 0.08 ? -1 : 0,
        weapon: held(kind, { ...READY.bow, angle: -0.16 * clamp01(1 - age / 0.14) }, { bow: { draw: whiff ? 0.2 : shiver, arrow: false } }),
      };
      // Another arrow on the string, and drawn back.
      if (fighting && age > SWING + SWING_HOLD * 0.3) {
        const q = easeInOut((age - SWING - SWING_HOLD * 0.3) / (SWING_BACK + 0.04));
        pose.weapon = held(kind, READY.bow, { bow: { draw: q, arrow: true } });
      }
      return pose;
    }
    case 'staff': {
      const T = whiff ? 0.2 : 0.16;
      const from = READY.staff;
      const end = { angle: 1.4, arm: 1.35, reach: 1.1 };
      if (age < T) {
        const p = easeOut(age / T);
        const angle = from.angle + p * (TAU + (end.angle - from.angle));
        return {
          dx: Math.round(2 * p), lean: p > 0.5 ? 1 : 0,
          weapon: held(kind, { angle, arm: lerp(from.arm, end.arm, p), reach: lerp(from.reach, end.reach, p) }),
          smear: !whiff && p > 0.1 ? { from: angle - 2.4, to: angle, colors: smear, alpha: 0.9 } : null,
        };
      }
      const after = age - T;
      const pose = {
        dx: 2, lean: 1, crouch: !whiff && after < 0.08 ? 1 : 0,
        weapon: held(kind, { ...end, angle: end.angle + (whiff ? 0.5 : 0) }),
        fam: whiff ? null : { kind: 'bonk', age: after },
      };
      if (fighting && after > 0.12) {
        const q = easeInOut((after - 0.12) / 0.18);
        pose.weapon = held(kind, blend(end, from, q));
        pose.dx = Math.round(2 * (1 - q));
      }
      return pose;
    }
    case 'shield': {
      const p = easeOut(age / (whiff ? 0.16 : 0.1));
      const to = { angle: 0.3, arm: 1.55, reach: whiff ? 1.0 : 1.35 };
      const pose = {
        dx: Math.round(4 * p), lean: 1, crouch: 1, trail: age < 0.1 && !whiff ? 0.8 : 0,
        weapon: held(kind, blend(READY.shield, to, p)),
        fam: !whiff && age > 0.06 ? { kind: 'bash', age: age - 0.06 } : null,
      };
      if (whiff) pose.lean = 2;
      const b = back(to, READY.shield);
      if (b) { pose.weapon = b.weapon; pose.dx = Math.round(4 * (1 - b.q)); }
      return pose;
    }
    case 'fists': {
      // A jab, high then low; the other fist stays up.
      const p = easeOut(age / (whiff ? 0.14 : 0.08));
      const to = { arm: n % 2 ? 1.45 : 1.7, reach: whiff ? 1.2 : 1.75 };
      to.angle = to.arm;
      const pose = {
        dx: Math.round(2 * p), lean: 1, trail: !whiff && age < 0.08 ? 0.7 : 0,
        weapon: held(kind, blend(READY.fists, to, p)),
        fam: !whiff && age > 0.05 && age < 0.25 ? { kind: 'punch', age: age - 0.05 } : null,
      };
      const b = back(to, READY.fists);
      if (b) { pose.weapon = b.weapon; pose.dx = Math.round(2 * (1 - b.q)); }
      return pose;
    }
    case 'lantern':
    case 'bell':
    case 'tome':
    case 'trumpet':
    case 'oar': {
      // Swung from ready to struck; then what each does as it lands.
      const T = whiff ? 0.18 : style === 'oar' ? 0.14 : 0.12;
      const from = READY[style];
      const to = whiff ? blend(from, STRUCK[style], 0.6) : STRUCK[style];
      const p = easeOut(age / T);
      const angle = lerp(from.angle, to.angle, p);
      const pose = {
        dx: Math.round((style === 'oar' ? 3 : 2) * p), lean: p > 0.3 ? 1 : 0, crouch: style === 'oar' && p > 0.6 ? 1 : 0,
        weapon: held(kind, blend(from, to, p), { behind: from.behind && p < 0.3 }),
        smear: !whiff && age < T + 0.08 && style !== 'tome' ? { from: from.angle, to: angle, colors: smear, alpha: 1 - span(age, T, T + 0.08), big: style === 'oar' } : null,
      };
      // The lantern trails behind the swing, then swings on past.
      if (style === 'lantern') pose.weapon.sway = age < T ? -1.1 * p : Math.sin((age - T) * 18) * 0.9 * Math.exp(-(age - T) * 6);
      const after = age - T;
      if (!whiff && after > 0) {
        if (style === 'bell') pose.fam = { kind: 'ring', age: after };
        else if (style === 'tome') pose.fam = { kind: 'flutter', age: after, seed: n * 13 + 5 };
        else if (style === 'trumpet') pose.fam = { kind: 'bonk', age: after };
        else if (style === 'oar') pose.fam = { kind: 'spray', age: after, seed: n * 7 + 3 };
        else if (style === 'lantern') pose.fam = { kind: 'glow', age: after };
      }
      if (style === 'bell' && after > 0) pose.weapon.angle += Math.sin(after * 40) * 0.08 * clamp01(1 - after / 0.3);
      const b = back(to, from, from.behind ? { behind: true } : {});
      if (b) {
        const sway = pose.weapon.sway;
        pose.weapon = b.weapon;
        if (from.behind) pose.weapon.behind = b.q > 0.6;
        if (sway !== undefined) pose.weapon.sway = sway;
        pose.dx = Math.round(2 * (1 - b.q));
      }
      return pose;
    }
    default:
      return null;
  }
}

// The last blow, as the damage lands.
export function finish(style, kind, age, smear) {
  const f = FINISH[style];
  const home = (from, extra = {}) => {
    const b = easeInOut(span(age, f.life - 0.32, f.life));
    return { b, weapon: held(kind, blend(from, REST[style], b), { ...extra, behind: b > 0.6 && REST[style].behind }) };
  };
  switch (style) {
    case 'spear': {
      const p = easeOut(age / 0.12);
      const out = { angle: Math.PI / 2, arm: 1.6, reach: 1.45 };
      const h = home(out);
      return {
        dx: Math.round(7 * p * (1 - h.b)), lean: h.b < 0.5 ? 1 : 0, crouch: p > 0.5 && h.b < 0.3 ? 1 : 0,
        trail: age < 0.14 ? 1 : 0,
        weapon: h.b > 0 ? h.weapon : held(kind, blend(READY.spear, out, p)),
        fam: age < 0.3 ? { kind: 'thrust', age, colors: smear, big: true } : null,
      };
    }
    case 'hammer': {
      const up = { angle: -1.05, arm: -0.5, reach: 1.15 };
      if (age < 0.1) {
        // Up on the toes, the hammer further back.
        const p = easeOut(age / 0.1);
        return { dy: -Math.round(2 * p), lean: -1, weapon: held(kind, blend(READY.hammer, up, p), { behind: p > 0.5 }) };
      }
      if (age < f.impact) {
        const p = easeIn((age - 0.1) / (f.impact - 0.1));
        const angle = lerp(up.angle, SLAMMED.angle, p);
        return {
          dy: -Math.round(2 * (1 - p)), lean: 1, dx: Math.round(3 * p), trail: 1,
          weapon: held(kind, blend(up, SLAMMED, p), { behind: p < 0.2 }),
          smear: p > 0.1 ? { from: up.angle, to: angle, colors: smear, alpha: 1, big: true } : null,
        };
      }
      const after = age - f.impact;
      const bounce = Math.sin(clamp01(after / 0.14) * Math.PI) * 0.22;
      const h = home({ ...SLAMMED, angle: SLAMMED.angle - bounce });
      return {
        dx: Math.round(3 * (1 - h.b)), lean: h.b < 0.5 ? 1 : 0, crouch: after < 0.12 ? 2 : after < 0.3 ? 1 : 0,
        weapon: h.weapon,
        smear: after < 0.08 ? { from: up.angle, to: SLAMMED.angle, colors: smear, alpha: 1 - after / 0.08, big: true } : null,
        fam: { kind: 'slam', age: after, big: true, seed: 5 },
      };
    }
    case 'bow': {
      // Pulled further than ever, a light gathering on the arrow, and loosed.
      if (age < 0.12) {
        const p = easeOut(age / 0.12);
        return { lean: -1, weapon: held(kind, READY.bow, { bow: { draw: 1 + 0.35 * p, arrow: true, glow: true } }) };
      }
      const after = age - 0.12;
      const shiver = Math.sin(after * 70) * 0.4 * clamp01(1 - after / 0.3);
      const h = home({ ...READY.bow, angle: -0.22 * clamp01(1 - after / 0.2) }, { bow: { draw: shiver, arrow: false } });
      return { dx: after < 0.12 ? -2 : -Math.round(2 * (1 - h.b)), weapon: h.weapon };
    }
    case 'staff': {
      const from = READY.staff;
      const over = { arm: -0.25, reach: 1.1 };
      const end = { angle: 1.75, arm: 1.5, reach: 1.15 };
      if (age < 0.28) {
        // Spun overhead, faster and faster (a whole one and three quarters, ending pointing back).
        const p = age / 0.28;
        const angle = from.angle + (-0.5 + 2 * TAU - from.angle) * easeInOut(p);
        return {
          dy: -Math.round(Math.sin(p * Math.PI) * 2),
          weapon: held(kind, { angle, arm: lerp(from.arm, over.arm, easeOut(p * 2)), reach: lerp(from.reach, over.reach, p) }),
          smear: p > 0.2 ? { from: angle - 2.6, to: angle, colors: smear, alpha: 0.8 } : null,
        };
      }
      if (age < f.impact) {
        const p = easeIn((age - 0.28) / (f.impact - 0.28));
        const angle = lerp(-0.5, end.angle, p);
        return {
          lean: 1, dx: Math.round(3 * p), trail: 1,
          weapon: held(kind, { angle, arm: lerp(over.arm, end.arm, p), reach: lerp(over.reach, end.reach, p) }),
          smear: { from: -0.5, to: angle, colors: smear, alpha: 1, big: true },
        };
      }
      const after = age - f.impact;
      const h = home(end);
      return { lean: h.b < 0.5 ? 1 : 0, dx: Math.round(3 * (1 - h.b)), crouch: after < 0.14 ? 1 : 0, weapon: h.weapon, fam: { kind: 'bonk', age: after, big: true } };
    }
    case 'shield': {
      const charge = easeOut(age / f.impact);
      const out = { angle: 0.32, arm: 1.5, reach: 1.4 };
      const after = age - f.impact;
      const h = home(out);
      const dx = age < f.impact ? 10 * charge : lerp(10, 7, easeOut(after / 0.12)) * (1 - h.b);
      return {
        dx: Math.round(dx), lean: h.b < 0.5 ? 1 : 0, crouch: h.b < 0.5 ? 1 : 0, trail: age < f.impact + 0.05 ? 1 : 0,
        weapon: h.b > 0 ? h.weapon : held(kind, blend(READY.shield, out, charge)),
        fam: after > 0 ? { kind: 'bash', age: after, big: true } : null,
      };
    }
    case 'fists': {
      // Down low, then an uppercut with everything in it, up off the floor.
      const low = { angle: 2.7, arm: 2.7, reach: 0.8 };
      const top = { angle: 0.15, arm: 0.15, reach: 1.7 };
      if (age < 0.1) return { crouch: 2, lean: 1, weapon: held(kind, blend(READY.fists, low, easeOut(age / 0.1))) };
      if (age < f.impact) {
        const p = easeOut((age - 0.1) / (f.impact - 0.1));
        return {
          dy: -Math.round(3 * p), dx: Math.round(2 * p), lean: 1, trail: 1,
          weapon: held(kind, blend(low, top, p)),
          smear: { from: 2.7, to: lerp(2.7, 0.15, p), colors: smear, alpha: 1, big: true },
        };
      }
      const after = age - f.impact;
      const h = home(top);
      return {
        dy: -Math.round(3 * clamp01(1 - after / 0.15)), dx: Math.round(2 * (1 - h.b)), lean: h.b < 0.5 ? 1 : 0,
        weapon: h.weapon,
        smear: after < 0.08 ? { from: 2.7, to: 0.15, colors: smear, alpha: 1 - after / 0.08, big: true } : null,
        fam: { kind: 'punch', age: after, big: true },
      };
    }
    case 'lantern':
    case 'bell':
    case 'oar': {
      // Further back than ever, then all the way through.
      const wound = {
        lantern: { angle: -1.6, arm: -0.3, reach: 1.1, behind: true },
        bell: { angle: -0.4, arm: -0.25, reach: 1.15 },
        oar: { angle: -2.0, arm: 2.6, reach: 1.0, behind: true },
      }[style];
      const through = {
        lantern: { angle: 1.5, arm: 1.55, reach: 1.2 },
        bell: { angle: 1.8, arm: 1.75, reach: 1.15 },
        oar: { angle: 1.95, arm: 1.5, reach: 1.2 },
      }[style];
      if (age < 0.1) {
        const p = easeOut(age / 0.1);
        const pose = { lean: -1, dy: style === 'bell' ? -1 : 0, weapon: held(kind, blend(READY[style], wound, p), { behind: wound.behind && p > 0.4 }) };
        if (style === 'bell') pose.weapon.angle += Math.sin(age * 60) * 0.1;
        if (style === 'lantern') pose.weapon.sway = 0.6 * p;
        return pose;
      }
      if (age < f.impact) {
        const p = easeIn((age - 0.1) / (f.impact - 0.1));
        const angle = lerp(wound.angle, through.angle, p);
        const pose = {
          lean: 1, dx: Math.round((style === 'oar' ? 5 : 3) * p), trail: 1,
          weapon: held(kind, blend(wound, through, p), { behind: wound.behind && p < 0.25 }),
          smear: p > 0.1 ? { from: wound.angle, to: angle, colors: smear, alpha: 1, big: true } : null,
        };
        if (style === 'lantern') pose.weapon.sway = -1.3 * p;
        return pose;
      }
      const after = age - f.impact;
      const h = home(through);
      const pose = {
        lean: h.b < 0.5 ? 1 : 0, dx: Math.round((style === 'oar' ? 5 : 3) * (1 - h.b)), crouch: after < 0.15 ? 1 : 0,
        weapon: h.weapon,
        smear: after < 0.08 ? { from: wound.angle, to: through.angle, colors: smear, alpha: 1 - after / 0.08, big: true } : null,
        fam: style === 'bell' ? { kind: 'ring', age: after, big: true } : style === 'oar' ? { kind: 'spray', age: after, big: true, seed: 9 } : { kind: 'glow', age: after, big: true },
      };
      if (style === 'lantern') pose.weapon.sway = Math.sin(after * 16) * 1.0 * Math.exp(-after * 5);
      if (style === 'bell') pose.weapon.angle += Math.sin(after * 40) * 0.12 * clamp01(1 - after / 0.4);
      return pose;
    }
    case 'tome': {
      // Pulled in shut, then flung open at them, the pages going.
      const shut = { angle: 0, arm: 1.9, reach: 0.5 };
      const out = { angle: 0, arm: 1.45, reach: 1.45 };
      if (age < 0.1) return { lean: -1, weapon: held(kind, blend(READY.tome, shut, easeOut(age / 0.1))) };
      const open = `${kind}:open`;
      const p = easeOut((age - 0.1) / 0.08);
      const h = home(out);
      if (h.b > 0.3) return { weapon: h.weapon };
      return {
        dx: Math.round(3 * p * (1 - h.b)), lean: 1,
        weapon: held(open, blend(shut, out, p)),
        fam: { kind: 'pages', age: age - 0.1, seed: 4 },
      };
    }
    case 'trumpet': {
      // Up to his lips, and a TOOT out of it.
      const lips = { angle: Math.PI / 2, arm: 0.75, reach: 0.75 };
      if (age < 0.12) return { weapon: held(kind, blend(READY.trumpet, lips, easeOut(age / 0.12))) };
      const after = age - 0.12;
      const h = home(lips);
      return {
        dy: after < 0.35 && Math.floor(after * 30) % 2 ? -1 : 0, lean: after < 0.4 ? -1 : 0,
        weapon: h.weapon,
        fam: { kind: 'toot', age: after },
      };
    }
    default:
      return null;
  }
}

// (round two) Ves's last blow by the part she has on: a CANOPY spins her open umbrella round
// (wind whirling about her), a HANDLE hooks out at them and pulls. (The poses name 'umbrella'
// and 'umbrellaOpen'; partyMoves.js turns those into hers.) Null for the rest (her usual lunge).
export function vesFinish(part, age, color) {
  if (part === 'canopy') {
    const open = age > 0.08;
    const spinning = age > 0.1 && age < 0.6;
    const out = easeInOut(span(age, 0.6, 0.8));
    return {
      flip: spinning && Math.floor((age - 0.1) / 0.06) % 2 === 1,
      dy: spinning ? -1 : 0, dx: Math.round(2 * (1 - out)),
      weapon: held(open ? 'umbrellaOpen' : 'umbrella', { angle: open ? Math.sin(age * 26) * 0.18 * (1 - out) : 0.6, arm: lerp(0.05, 1.2, out), reach: 1 }),
      whirl: spinning || age < 0.75 ? { age: Math.min(age, 0.9), color, seed: 3 } : null,
    };
  }
  if (part === 'handle') {
    // Out with the hook (the handle end first), a beat, then yanked back.
    const reachOut = easeOut(age / 0.12);
    const yank = easeOut(span(age, 0.3, 0.4));
    const out = easeInOut(span(age, 0.6, 0.85));
    return {
      dx: Math.round(lerp(4 * reachOut, -2, yank) * (1 - out)), lean: yank > 0.5 && out < 0.5 ? -1 : 1, trail: age < 0.12 || (age > 0.3 && age < 0.4) ? 1 : 0,
      weapon: held('umbrella', { angle: lerp(Math.PI / 2, 1.1, yank) - out * 0.6, arm: lerp(1.55, 1.2, yank), reach: lerp(lerp(0.2, 1.5, reachOut), 0.8, yank) }, { glint: age > 0.14 && age < 0.26 ? '#ffffff' : null }),
    };
  }
  return null;
}

// ---- (round four, 13 Dec 2026) Ves's own slash for each part she has on ----
//
// Neat and quick, never wild (she's proud of her form):
//   canopy    held couched; out at them and SNAPPED open in their face (a puff of wind), shut again.
//   ribs      en garde; a fencer's double tap, high then low, the tip glinting on the second.
//   handle    held low; the crook brought up through them in one rising hook, and a little tug back.
//   umbrella  (a whole one) a flourish (a turn in the fingers) and a thrust; then her old sweep.
// No part (nothing on): her old jab and sweep (partyMoves.js).
const VES_READY = {
  canopy: { angle: 1.2, arm: 1.4, reach: 0.55 },
  ribs: { angle: 1.5, arm: 1.5, reach: 0.25 },
  handle: { angle: 2.35, arm: 2.3, reach: 0.75 },
  umbrella: { angle: 1.45, arm: 1.5, reach: 0.2 },
};

export function vesReady(part, t) {
  const r = VES_READY[part];
  if (!r) return null;
  if (part === 'ribs') return { dx: -1, weapon: held('umbrella', { ...r, angle: r.angle + Math.sin(t * 11) * 0.03 }) };
  if (part === 'handle') return { weapon: held('umbrella', { ...r, angle: r.angle + Math.sin(t * 4) * 0.05 }) };
  return { weapon: held('umbrella', { ...r, angle: r.angle + Math.sin(t * 6) * 0.04 }) };
}

export function vesSwing(part, n, age, whiff, fighting, smear) {
  const from = VES_READY[part];
  if (!from) return null;
  // Back to ready for the next slash, after the blow and a moment's hold (a whole umbrella's
  // next is her old sweep, which starts wound up over her shoulder).
  const next = part === 'umbrella' && n % 2 === 0 ? { angle: -0.8, arm: -0.3, reach: 1 } : from;
  const back = (to) => {
    const q = easeInOut((age - (SWING + SWING_HOLD * 0.5)) / SWING_BACK);
    if (!fighting || q <= 0) return null;
    return { q, weapon: held('umbrella', blend(to, next, q)) };
  };
  switch (part) {
    case 'canopy': {
      const to = { angle: n % 2 ? 1.05 : 1.3, arm: n % 2 ? 1.2 : 1.4, reach: whiff ? 0.8 : 1.05 };
      const p = easeOut(age / (whiff ? 0.16 : 0.07));
      const open = !whiff && age > 0.06 && age < 0.24;
      const w = held(open ? 'umbrellaOpen' : 'umbrella', blend(from, to, p));
      // It snaps open with a little kick, then settles.
      if (open) w.angle += Math.sin((age - 0.06) * 50) * 0.12 * Math.exp(-(age - 0.06) * 14);
      const pose = {
        dx: Math.round(2 * p), lean: p > 0.3 ? 1 : 0, trail: !whiff && age < 0.07 ? 0.6 : 0,
        weapon: w,
        fam: !whiff && age > 0.06 ? { kind: 'puff', age: age - 0.06, colors: smear } : null,
      };
      const b = back(to);
      if (b) { pose.weapon = b.weapon; pose.dx = Math.round(2 * (1 - b.q)); }
      return pose;
    }
    case 'ribs': {
      // Two taps: out, half back, out again (a touch lower, or higher on the odd ones).
      const a1 = n % 2 ? 1.62 : 1.42;
      const a2 = a1 + (n % 2 ? -0.14 : 0.14);
      let ext;
      let angle = a1;
      if (whiff) ext = easeOut(age / 0.16) * 0.7;
      else if (age < 0.05) ext = easeOut(age / 0.05);
      else if (age < 0.085) ext = lerp(1, 0.4, easeInOut((age - 0.05) / 0.035));
      else { ext = lerp(0.4, 1.08, easeOut((age - 0.085) / 0.035)); angle = a2; }
      const out = { angle, arm: angle, reach: lerp(0.25, 1.3, ext) };
      const jabbing = !whiff && (age < 0.05 || (age > 0.085 && age < 0.15));
      const pose = {
        dx: whiff ? 1 : age < 0.085 ? 1 : 2, lean: 1,
        weapon: held('umbrella', out, { glint: !whiff && age > 0.12 && age < 0.2 ? '#ffffff' : null }),
        smear: jabbing ? { jab: true, from: angle, to: angle, colors: smear, alpha: 1 - span(age, 0.12, 0.15) } : null,
      };
      if (whiff) pose.lean = 2;
      const b = back(out);
      if (b) { pose.weapon = b.weapon; pose.dx = Math.round(1 + (1 - b.q)) - 1; }
      return pose;
    }
    case 'handle': {
      // The crook brought up through them, then a tug back.
      const to = { angle: n % 2 ? 0.35 : 0.6, arm: n % 2 ? 0.6 : 0.85, reach: whiff ? 0.8 : 1 };
      const T = whiff ? 0.18 : 0.11;
      const p = easeOut(age / T);
      const w = held('umbrella', blend(from, whiff ? blend(from, to, 0.6) : to, p));
      const tug = !whiff ? Math.sin(span(age, T, T + 0.12) * Math.PI) : 0;
      w.angle += tug * 0.22;
      const pose = {
        dx: Math.round(2 * p - tug * 2), lean: tug > 0.3 ? -1 : p > 0.3 ? 1 : 0, trail: !whiff && age < T ? 0.6 : 0,
        weapon: w,
        smear: !whiff && age < T + 0.08 ? { from: from.angle, to: w.angle, colors: smear, alpha: 1 - span(age, T, T + 0.08) } : null,
        fam: !whiff && age > T ? { kind: 'tug', age: age - T, colors: smear } : null,
      };
      const b = back(to);
      if (b) { pose.weapon = b.weapon; pose.dx = Math.round(2 * (1 - b.q)); }
      return pose;
    }
    case 'umbrella': {
      if (n % 2) return null; // the odd ones: her old sweep
      // A turn in the fingers, then straight out at them.
      const spin = easeInOut(age / 0.08);
      const p = easeOut(span(age, 0.08, whiff ? 0.2 : 0.13));
      const out = { angle: 1.5, arm: 1.5, reach: whiff ? 0.8 : 1.15 };
      const pose = {
        dx: Math.round(2 * p), lean: p > 0.3 ? 1 : 0, trail: !whiff && age > 0.08 && age < 0.13 ? 0.6 : 0,
        weapon: age < 0.08
          ? held('umbrella', { angle: from.angle - TAU * (1 - spin), arm: lerp(from.arm, 1.2, Math.sin(spin * Math.PI)), reach: 0.45 })
          : held('umbrella', blend({ angle: from.angle, arm: from.arm, reach: 0.45 }, out, p), { glint: !whiff && age > 0.13 && age < 0.2 ? '#ffffff' : null }),
        smear: !whiff && age > 0.08 && age < 0.18 ? { jab: true, from: 1.5, to: 1.5, colors: smear, alpha: 1 - span(age, 0.13, 0.18) } : null,
      };
      if (whiff) pose.lean = p > 0.6 ? 2 : 1;
      const b = back(out);
      if (b) { pose.weapon = b.weapon; pose.dx = Math.round(2 * (1 - b.q)); }
      return pose;
    }
    default:
      return null;
  }
}

// ---- (round four) team-ups: the hero's own weapon in the team-up moves ----
//
// The team-ups (teamUpFx.js) were made for a sword: angles that aim the blade, and swings
// that cut. These turn those into what each family does, in the same time: a hammer comes
// down where the sword cuts, a spear thrusts, a shield bashes, fists punch, a bow draws and
// looses. A shield stays upright in front of him whatever angle the sword would be at; a bow
// stays upright (tipped up or down a little); a gauntlet points the way the arm does.

// A sword's hold (angle, arm, reach) as this family holds it.
export function teamHold(style, w) {
  if (!w) return w;
  if (style === 'shield') return { ...w, angle: Math.max(-0.25, Math.min(0.4, w.angle * 0.15)) };
  if (style === 'bow') return { ...w, angle: Math.max(-0.5, Math.min(0.35, (w.angle - Math.PI / 2) * 0.35)), bow: w.bow ?? { draw: 0, arrow: false } };
  if (style === 'fists') return { ...w, angle: w.arm ?? w.angle };
  return w;
}

// Running, in a team-up: the weapon as he carries it about.
export function teamRun(style, kind) {
  const r = REST[style];
  if (!r) return null;
  return held(kind, r);
}

// A team-up's swing, `p` of the way through (0 wound up, 1 followed through). Null: the sword's arc suits it.
export function teamSwing(style, kind, p, colors, big = true) {
  const q = clamp01(p);
  switch (style) {
    case 'hammer': {
      const k = easeIn(q);
      const angle = lerp(-2.3, SLAMMED.angle, k);
      return {
        lean: q > 0.2 ? 1 : 0, crouch: q > 0.85 ? 1 : 0,
        weapon: held(kind, { angle, arm: lerp(-0.4, SLAMMED.arm, k), reach: lerp(1, SLAMMED.reach, k) }, { behind: q < 0.25 }),
        smear: q > 0.15 && q < 0.98 ? { from: -2.3, to: angle, colors, alpha: 1 - span(q, 0.8, 1), big } : null,
        fam: q > 0.9 && q < 1 ? { kind: 'slam', age: (q - 0.9) * 4, seed: 11 } : null,
      };
    }
    case 'spear': {
      const k = easeOut(span(q, 0.15, 0.6));
      return {
        dx: Math.round(3 * k), lean: k > 0.3 ? 1 : 0, trail: q > 0.15 && q < 0.6 ? 0.8 : 0,
        weapon: held(kind, { angle: Math.PI / 2, arm: lerp(2.15, 1.6, k), reach: lerp(0.35, 1.45, k) }),
        fam: q > 0.3 && q < 1 ? { kind: 'thrust', age: (q - 0.3) * 0.45, colors, big } : null,
      };
    }
    case 'shield': {
      const k = easeOut(span(q, 0.1, 0.55));
      return {
        dx: Math.round(4 * k), lean: 1, crouch: 1, trail: q > 0.1 && q < 0.55 ? 0.8 : 0,
        weapon: held(kind, { angle: lerp(0.1, 0.3, k), arm: lerp(1.85, 1.5, k), reach: lerp(0.8, 1.4, k) }),
        fam: q > 0.5 && q < 1 ? { kind: 'bash', age: (q - 0.5) * 0.75, big } : null,
      };
    }
    case 'fists': {
      // Fist drawn back low, then a hook into them.
      const wind = easeOut(span(q, 0, 0.3));
      const k = easeOut(span(q, 0.3, 0.65));
      const arm = q < 0.3 ? lerp(READY.fists.arm, 2.6, wind) : lerp(2.6, 1.5, k);
      return {
        dx: Math.round(2 * k), lean: q < 0.3 ? 0 : 1, trail: q > 0.3 && q < 0.65 ? 0.8 : 0,
        weapon: held(kind, { angle: arm, arm, reach: q < 0.3 ? lerp(0.95, 0.7, wind) : lerp(0.7, 1.75, k) }),
        smear: q > 0.32 && q < 0.8 ? { from: 2.6, to: arm, colors, alpha: 1 - span(q, 0.65, 0.8), big } : null,
        fam: q > 0.6 && q < 1 ? { kind: 'punch', age: (q - 0.6) * 0.8, big } : null,
      };
    }
    case 'bow': {
      // Drawn back, then loosed: the arrow goes off in front of him.
      if (q < 0.55) {
        const k = easeOut(q / 0.55);
        return { lean: -1, weapon: held(kind, READY.bow, { bow: { draw: 1.25 * k, arrow: true, glow: k > 0.6 } }) };
      }
      const after = (q - 0.55) * 0.5;
      const shiver = Math.sin(after * 70) * 0.35 * clamp01(1 - after / 0.22);
      return {
        dx: after < 0.06 ? -1 : 0,
        weapon: held(kind, { ...READY.bow, angle: -0.16 * clamp01(1 - after / 0.14) }, { bow: { draw: shiver, arrow: false } }),
        fam: q < 1 ? { kind: 'loose', age: after, colors } : null,
      };
    }
    default:
      return null;
  }
}

// ---- (round four) casting a spell, each family its own way ----
//
// The spells' cast styles (partyMoves.js HERO_CASTS) say how he moves; these say how each
// family is held while he does. raise: held up high (a bow lifted, a bell rung over his head,
// a tome read open overhead); point: aimed at them (a spear couched, a bow drawn with the
// spell on the arrow, a shield thrust out, a fist out, the tome shown open to them); calm:
// lowered (the trumpet to his lips, a hammer's head down on the floor); ward: guarded (the
// shield up, a staff across him, fists up). The quick ones (hurl, slash, sweep) become the
// family's own blow for a hammer, spear, bow, shield and fists; for the rest the sword's arc suits.
const CAST_HOLDS = {
  spear: { raise: { angle: 0, arm: -0.1, reach: 1 }, point: { angle: Math.PI / 2, arm: 1.55, reach: 1.2 }, calm: { angle: 2.8, arm: 2.75, reach: 0.85 }, ward: { angle: 0.05, arm: 1.6, reach: 0.85 } },
  hammer: { raise: { angle: -0.05, arm: -0.15, reach: 1 }, point: { angle: 1.45, arm: 1.4, reach: 1 }, calm: { angle: 2.6, arm: 2.7, reach: 0.9 }, ward: { angle: 0.35, arm: 1.7, reach: 0.8 } },
  bow: {
    raise: { angle: -0.15, arm: 0.75, reach: 1.6 },
    point: { angle: 0, arm: 1.35, reach: 1.6, bow: { draw: 1.2, arrow: true, glow: true } },
    calm: { angle: 0.45, arm: 2.5, reach: 1.2 },
    ward: { angle: 0.05, arm: 1.6, reach: 1.0 },
  },
  staff: { raise: { angle: 0, arm: -0.1, reach: 1 }, point: { angle: 1.35, arm: 1.4, reach: 1 }, calm: { angle: 0.06, arm: 2.15, reach: 0.8 }, ward: { angle: 1.45, arm: 1.6, reach: 0.8 } },
  shield: { raise: { angle: 0, arm: 0.45, reach: 1.15 }, point: { angle: 0.1, arm: 1.55, reach: 1.3 }, calm: { angle: 0.3, arm: 2.85, reach: 0.9 }, ward: { angle: 0, arm: 1.6, reach: 0.95 } },
  fists: { raise: { angle: 0.05, arm: 0.05, reach: 1.6 }, point: { angle: 1.55, arm: 1.55, reach: 1.75 }, calm: { angle: 2.7, arm: 2.7, reach: 0.9 }, ward: { angle: 0.5, arm: 0.5, reach: 0.6 } },
  lantern: { raise: { angle: 0.15, arm: 0.05, reach: 1 }, point: { angle: 1.2, arm: 1.3, reach: 1 }, calm: { angle: 1.15, arm: 1.9, reach: 0.9 }, ward: { angle: 0.6, arm: 1.5, reach: 0.85 } },
  bell: { raise: { angle: 0.05, arm: -0.05, reach: 1 }, point: { angle: 1.3, arm: 1.3, reach: 1.1 }, calm: { angle: 2.9, arm: 2.6, reach: 0.9 }, ward: { angle: 0.25, arm: 0.7, reach: 1 } },
  tome: { raise: { angle: 0, arm: 0.25, reach: 1.1, open: true }, point: { angle: 0, arm: 1.45, reach: 1.4, open: true }, calm: { angle: 0.15, arm: 2.5, reach: 0.85 }, ward: { angle: 0, arm: 1.6, reach: 0.9 } },
  trumpet: { raise: { angle: -0.3, arm: 0.1, reach: 1 }, point: { angle: 1.3, arm: 1.3, reach: 1 }, calm: { angle: Math.PI / 2, arm: 0.75, reach: 0.75, toot: true }, ward: { angle: 0.6, arm: 1.4, reach: 0.85 } },
};
const CAST_KEY = { raise: 'raise', point: 'point', calm: 'calm', ward: 'ward', hone: 'ward', nova: 'raise' };
const CAST_BLOWS = new Set(['hammer', 'spear', 'bow', 'shield', 'fists']);

// The weapon in a held hold, with what goes with it (a bell shaking, a lantern swinging, the tome open).
function castWeapon(style, kind, hold, age, glow) {
  const extra = {};
  if (hold.bow) extra.bow = { ...hold.bow, glow: hold.bow.glow ? (glow?.color ?? true) : false };
  if (style === 'lantern') extra.sway = Math.sin(age * 3 - 0.8) * 0.3;
  const w = held(hold.open ? `${kind}:open` : kind, hold, extra);
  if (style === 'bell' && hold !== REST.bell) w.angle += Math.sin(age * 40) * 0.08;
  // A bow's light is on its arrow (drawBowString), not up its top limb.
  if (glow && !hold.bow) w.glow = glow;
  return w;
}

// `sword` is the sword's pose for this cast (partyMoves.js castPose); returns the family's, or null (the sword's will do).
export function castPose(style, kind, cast, age, life, sword) {
  const holds = CAST_HOLDS[style];
  if (!holds || !sword) return null;
  const into = easeOut(age / 0.14);
  const out = easeInOut(span(age, life - 0.25, life));
  const rest = REST[style];
  const glow = sword.weapon?.glow ?? null;
  const settle = (hold) => blend(blend(rest, hold, into), rest, out, { bow: hold.bow, open: hold.open && out < 0.5, behind: rest.behind && (into < 0.3 || out > 0.6) });
  const key = CAST_KEY[cast];
  if (key) {
    let hold = holds[key];
    if (cast === 'nova') {
      // Down on one knee, held up while the light gathers, then at them.
      const rise = easeOut(span(age, 0.9, 1.15));
      hold = blend(holds.raise, holds.point, rise, { bow: rise > 0.5 ? holds.point.bow : holds.raise.bow, open: holds.raise.open });
    }
    const w = castWeapon(style, kind, settle(hold), age, glow);
    // Hone: the weapon worked over, a gleam running along it now and then.
    if (cast === 'hone') w.angle += Math.sin(age * 16) * 0.06 * (1 - out);
    const pose = { ...sword, weapon: w };
    if (key === 'calm' && hold.toot && age > 0.14 && out < 0.5) pose.fam = { kind: 'toot', age: (age - 0.14) % 0.6 };
    if (style === 'bell' && (key === 'raise' || key === 'point') && age > 0.14 && out < 0.5) pose.fam = { kind: 'ring', age: (age - 0.14) % 0.35 };
    return pose;
  }
  if (cast === 'step') return { ...sword, weapon: castWeapon(style, kind, rest, age, null) };
  if (cast === 'hurl' || cast === 'slash' || cast === 'sweep') {
    if (!CAST_BLOWS.has(style)) return null;
    // Wound up (held high for a hurl, back for a slash), then the family's own blow.
    const windAt = cast === 'hurl' ? 0.2 : cast === 'slash' ? 0.08 : 0.1;
    const hitFrom = cast === 'hurl' ? 0.32 : windAt;
    const hitTo = cast === 'hurl' ? 0.44 : cast === 'slash' ? 0.2 : 0.3;
    const color = glow?.color ?? sword.smear?.colors?.[1] ?? '#ffffff';
    const colors = ['#ffffff', color, color];
    // Wound up to where the family's blow starts (a bow drawn, the light on the arrow).
    const start = teamSwing(style, kind, style === 'bow' ? 0.55 : 0, colors).weapon;
    if (age < hitFrom) {
      const k = easeOut(age / windAt);
      const hold = blend(rest, start, k, { bow: style === 'bow' ? { draw: 1.25 * k, arrow: true, glow: true } : undefined, behind: start.behind && k > 0.5 });
      return { ...sword, smear: null, trail: 0, fam: null, weapon: castWeapon(style, kind, hold, age, glow), dx: sword.dx ?? 0 };
    }
    const p = clamp01((age - hitFrom) / (hitTo - hitFrom));
    const blow = teamSwing(style, kind, style === 'bow' ? 0.55 + 0.45 * p : p, colors, cast !== 'sweep');
    // What the blow throws off (dust, speed lines, a shock, a star, the arrow), in real time from as it lands.
    const lands = hitTo - 0.03;
    blow.fam = age > lands ? { kind: BLOW_BITS[style], age: age - lands, colors, big: true, seed: 11 } : null;
    // Home again after.
    if (out > 0) blow.weapon = held(kind, blend(blow.weapon, rest, out), { bow: blow.weapon.bow, behind: rest.behind && out > 0.6 });
    return { ...sword, ...blow, crouch: cast === 'sweep' ? sword.crouch : blow.crouch ?? 0, smear: blow.smear ?? null, trail: blow.trail ?? 0 };
  }
  return null;
}
const BLOW_BITS = { hammer: 'slam', spear: 'thrust', shield: 'bash', fists: 'punch', bow: 'loose' };

// The quick release as a spell goes off, and the victory and spare poses: the family's point, raise and calm holds.
export function holdFor(style, kind, key) {
  const hold = CAST_HOLDS[style]?.[key];
  return hold ? held(hold.open ? `${kind}:open` : kind, hold, hold.bow ? { bow: { ...hold.bow, glow: false } } : {}) : null;
}
export function restFor(style, kind) {
  return REST[style] ? held(kind, REST[style]) : null;
}

// ---- drawn with the weapon, on the member's own little canvas ----

// The bowstring (pulled back by `draw`, 0 to about 1.35), the arrow on it, and
// the drawing hand. In the bow's own turned space, the grip at 0, 0.
export function drawBowString(c, weapon, art, hand) {
  const bow = weapon.bow ?? { draw: 0, arrow: false };
  const top = { x: art.string.top.x - art.grip.x + 0.5, y: art.string.top.y - art.grip.y + 0.5 };
  const bottom = { x: art.string.bottom.x - art.grip.x + 0.5, y: art.string.bottom.y - art.grip.y + 0.5 };
  const pull = bow.draw * 5;
  const nock = { x: top.x - pull, y: (top.y + bottom.y) / 2 };
  const color = art.palette.s ?? '#ece4d4';
  line(top.x, top.y, nock.x, nock.y, (x, y) => dot(c, x, y, color));
  line(nock.x, nock.y, bottom.x, bottom.y, (x, y) => dot(c, x, y, color));
  if (bow.arrow) {
    const sprite = arrowSprite();
    c.drawImage(sprite, Math.round(nock.x) - 1, Math.round(nock.y) - 1);
    if (bow.glow) {
      // (round four) A spell's own colour on the arrow's tip, when it's cast off it.
      const glow = typeof bow.glow === 'string' ? bow.glow : '#fff2a0';
      const tipX = Math.round(nock.x) - 1 + sprite.width;
      dot(c, tipX, Math.round(nock.y), '#ffffff');
      dot(c, tipX + 1, Math.round(nock.y), glow);
      dot(c, tipX, Math.round(nock.y) - 1, glow);
      dot(c, tipX, Math.round(nock.y) + 1, glow);
    }
  }
  // The hand on the string, when it's pulled.
  if (bow.draw > 0.3 && hand) {
    c.fillStyle = '#120c1c';
    c.fillRect(Math.round(nock.x) - 1, Math.round(nock.y) - 1, 3, 3);
    c.fillStyle = hand;
    c.fillRect(Math.round(nock.x), Math.round(nock.y), 1, 1);
  }
}

// The lantern hanging from the lantern pole's tip, upright, swung `weapon.sway`
// (radians off straight down) on its ring, glowing. On the member's canvas.
const hangSprites = new Map();
export function drawHanging(c, weapon, art, hand, t = 0) {
  const key = JSON.stringify(art.palette);
  if (!hangSprites.has(key)) hangSprites.set(key, makeSprite(LANTERN_HANG.rows, art.palette));
  const sprite = hangSprites.get(key);
  const tip = { x: hand.x + Math.sin(weapon.angle) * art.grip.y, y: hand.y - Math.cos(weapon.angle) * art.grip.y };
  const sway = weapon.sway ?? 0;
  const ring = { x: Math.round(tip.x + Math.sin(sway) * 2), y: Math.round(tip.y + Math.cos(sway) * 1) };
  line(tip.x, tip.y, ring.x, ring.y, (x, y) => dot(c, x, y, '#34364a'));
  const x = Math.round(ring.x - LANTERN_HANG.ring.x + Math.sin(sway) * 3);
  const y = ring.y;
  // A soft glow round it.
  const cx = x + 2;
  const cy = y + 4;
  const pulse = 5 + Math.round(Math.sin(t * 5) * 0.6);
  c.globalAlpha = 0.16;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    dot(c, cx + Math.cos(a) * pulse, cy + Math.sin(a) * pulse, art.palette.y);
  }
  c.globalAlpha = 0.18;
  c.fillStyle = art.palette.y;
  c.fillRect(cx - 3, cy - 3, 7, 7);
  c.globalAlpha = 1;
  c.drawImage(sprite, x, y);
}

let arrowCanvas = null;
function arrowSprite() {
  if (!arrowCanvas) arrowCanvas = makeSprite(ARROW.rows, ARROW.palette);
  return arrowCanvas;
}

// Dust, sparks and shock lines that go with a pose (`pose.fam`), on the
// member's canvas: `tip` is the weapon's tip, `footY` the floor.
export function drawPoseBits(c, fam, tip, footY) {
  if (!fam || !tip) return;
  const { kind, age, big } = fam;
  if (kind === 'thrust') {
    // Speed lines either side of the spearhead, trailing back along the shaft.
    const life = big ? 0.3 : 0.2;
    if (age > life) return;
    c.globalAlpha = 1 - age / life;
    const length = big ? 12 : 8;
    for (const [dy, color] of [[-3, fam.colors[2]], [3, fam.colors[2]], [-2, fam.colors[0]], [2, fam.colors[0]]]) {
      if (!big && Math.abs(dy) === 2) continue;
      line(tip.x - length - 2, tip.y + dy, tip.x - 3 - (Math.abs(dy) === 2 ? 4 : 0), tip.y + dy, (x, y) => dot(c, x, y, color));
    }
    c.globalAlpha = 1;
  } else if (kind === 'punch') {
    // A little white star where the knuckles land.
    const life = big ? 0.3 : 0.16;
    if (age > life) return;
    c.globalAlpha = 1 - age / life;
    const r = 1 + Math.round(age * (big ? 30 : 20));
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(c, tip.x + dx * r, tip.y + dy * r, '#ffffff');
    for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) dot(c, tip.x + dx * r * 0.7, tip.y + dy * r * 0.7, '#fff2a0');
    if (age < 0.06) dot(c, tip.x, tip.y, '#ffffff');
    c.globalAlpha = 1;
  } else if (kind === 'ring') {
    // Rings of sound off the bell's mouth.
    const life = big ? 0.6 : 0.35;
    if (age > life) return;
    for (let j = 0; j < (big ? 3 : 2); j++) {
      const a = age - j * 0.08;
      if (a < 0) continue;
      const r = 3 + a * (big ? 45 : 35);
      c.globalAlpha = (1 - age / life) * (j ? 0.7 : 1);
      for (let i = -3; i <= 3; i++) {
        const ang = i * 0.28;
        dot(c, tip.x + Math.cos(ang) * r, tip.y + Math.sin(ang) * r, j % 2 ? '#fff2a0' : '#ffffff');
      }
    }
    c.globalAlpha = 1;
  } else if (kind === 'flutter' || kind === 'pages') {
    // Loose pages: a couple shaken out by a smack, a flurry when it's flung open.
    const many = kind === 'pages';
    const life = many ? 0.55 : 0.35;
    if (age > life) return;
    c.globalAlpha = 1 - age / life;
    for (let i = 0; i < (many ? 6 : 2); i++) {
      const vx = (many ? 40 : 10) + rand(fam.seed ?? 1, i) * (many ? 50 : 20);
      const vy = -10 - rand(fam.seed ?? 1, i, 1) * 25;
      const x = tip.x + vx * age;
      const y = tip.y + vy * age + 40 * age * age + Math.sin(age * 20 + i) * 1.5;
      const flat = Math.floor(age * 14 + i) % 2;
      dot(c, x, y, '#f4ecd8');
      dot(c, x + 1, y, flat ? '#f4ecd8' : '#a89a80');
      if (flat) dot(c, x, y + 1, '#d8ccb0');
    }
    c.globalAlpha = 1;
  } else if (kind === 'spray') {
    // Water thrown off the oar's blade.
    const life = big ? 0.55 : 0.35;
    if (age > life) return;
    c.globalAlpha = 1 - age / life;
    for (let i = 0; i < (big ? 12 : 6); i++) {
      const a = -0.2 - rand(fam.seed ?? 2, i) * 1.6;
      const v = 25 + rand(fam.seed ?? 2, i, 1) * (big ? 45 : 30);
      dot(c, tip.x + Math.cos(a) * v * age, tip.y + Math.sin(a) * v * age + 80 * age * age, i % 3 ? '#7fd0ff' : '#ffffff');
    }
    c.globalAlpha = 1;
  } else if (kind === 'glow') {
    // The lantern flaring as it lands: a ring of warm light and sparks.
    const life = big ? 0.5 : 0.3;
    if (age > life) return;
    const x = tip.x;
    const y = tip.y + 5;
    c.globalAlpha = 1 - age / life;
    const r = 3 + age * (big ? 40 : 26);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, i % 2 ? '#ffd25e' : '#fff2a0');
    }
    for (let i = 0; i < 4; i++) dot(c, x - 3 + i * 2, y - 2 - age * 30 * (1 + (i % 2)), '#ff8c1a');
    c.globalAlpha = 1;
  } else if (kind === 'toot') {
    // Sound lines and two notes out of the trumpet's bell.
    if (age > 0.6) return;
    c.globalAlpha = 1 - span(age, 0.4, 0.6);
    for (let j = 0; j < 3; j++) {
      const a = (age * 3 + j / 3) % 1;
      const x = tip.x + 2 + a * 16;
      for (let i = -1; i <= 1; i++) dot(c, x - Math.abs(i), tip.y + i * (2 + a * 3), j % 2 ? '#fff2a0' : '#ffffff');
    }
    for (let k = 0; k < 2; k++) {
      const a = age - k * 0.15;
      if (a < 0) continue;
      const x = tip.x + 4 + a * 26;
      const y = tip.y - 3 - a * 14 + Math.sin(a * 14) * 1.5;
      dot(c, x, y, '#ffe14d'); dot(c, x + 1, y, '#ffe14d'); dot(c, x + 1, y - 1, '#ffe14d'); dot(c, x + 1, y - 2, '#ffe14d'); dot(c, x + 2, y - 2, '#ffe14d');
    }
    c.globalAlpha = 1;
  } else if (kind === 'slam') {
    // The head hits the floor: a puff each way, grit kicked up, a crack.
    const life = big ? 0.6 : 0.4;
    if (age > life) return;
    const k = age / life;
    const x = tip.x;
    const y = footY - 1;
    c.globalAlpha = 1 - k;
    const puffs = big ? 7 : 4;
    for (let i = 0; i < puffs; i++) {
      for (const side of [-1, 1]) {
        const d = 2 + age * (big ? 55 : 40) * (0.5 + i / puffs) ;
        const lift = Math.round((i % 3) * k * 3);
        dot(c, x + side * d, y - lift, i % 2 ? '#d8c8b0' : '#f0e6d4');
        if (big && i % 2 === 0) dot(c, x + side * d, y - lift - 1, '#d8c8b0');
      }
    }
    for (let i = 0; i < (big ? 9 : 5); i++) {
      const a = -Math.PI * (0.15 + 0.7 * rand(fam.seed ?? 3, i));
      const v = 20 + rand(fam.seed ?? 3, i, 1) * (big ? 40 : 24);
      dot(c, x + Math.cos(a) * v * age, y + Math.sin(a) * v * age + 90 * age * age, i % 3 ? '#8e8a84' : '#c8c4bc');
    }
    if (big && age < 0.3) {
      // The floor cracked under it.
      c.globalAlpha = 1 - age / 0.3;
      line(x - 1, y + 1, x - 6, y + 1, (px, py) => dot(c, px, py + ((px % 3) === 0 ? 1 : 0), '#120c1c'));
      line(x + 1, y + 1, x + 7, y + 1, (px, py) => dot(c, px, py + ((px % 4) === 0 ? 1 : 0), '#120c1c'));
    }
    c.globalAlpha = 1;
  } else if (kind === 'bonk') {
    // A little white pop off the end of the staff.
    const life = big ? 0.35 : 0.22;
    if (age > life) return;
    const r = 1 + age * (big ? 40 : 28);
    c.globalAlpha = 1 - age / life;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2;
      dot(c, tip.x + Math.cos(a) * r, tip.y + Math.sin(a) * r, i % 2 ? '#fff2a0' : '#ffffff');
    }
    if (age < 0.08) {
      dot(c, tip.x, tip.y, '#ffffff');
      dot(c, tip.x + 1, tip.y, '#ffffff');
      dot(c, tip.x, tip.y + 1, '#ffffff');
    }
    c.globalAlpha = 1;
  } else if (kind === 'puff') {
    // (round four) Ves's canopy snapped open: a puff of wind off its dome, out ahead.
    const life = 0.24;
    if (age > life) return;
    c.globalAlpha = 1 - age / life;
    const r = 2 + age * 46;
    for (let i = 0; i < 7; i++) {
      const a = -1.0 + i * 0.33;
      dot(c, tip.x + Math.cos(a) * r, tip.y + Math.sin(a) * r * 1.3, i % 2 ? fam.colors[2] : '#ffffff');
    }
    for (const dy of [-4, 4]) line(tip.x + 2 + r * 0.6, tip.y + dy, tip.x + 5 + r * 0.6, tip.y + dy, (x, y) => dot(c, x, y, fam.colors[1]));
    c.globalAlpha = 1;
  } else if (kind === 'tug') {
    // (round four) Ves's crook catching on them and pulled: two little hook marks off its tip, and a jerk line.
    const life = 0.2;
    if (age > life) return;
    c.globalAlpha = 1 - age / life;
    const x = tip.x + 2;
    const y = tip.y;
    dot(c, x, y, '#ffffff'); dot(c, x + 1, y - 1, '#ffffff'); dot(c, x + 2, y, fam.colors[2]);
    line(x - 2 - age * 20, y + 3, x - 6 - age * 30, y + 3, (px, py) => dot(c, px, py, fam.colors[1]));
    line(x - 1 - age * 20, y - 3, x - 4 - age * 30, y - 3, (px, py) => dot(c, px, py, fam.colors[2]));
    c.globalAlpha = 1;
  } else if (kind === 'loose') {
    // (round four) An arrow just loosed, off ahead of him with speed lines (team-ups and spells).
    if (age > 0.22) return;
    const sprite = arrowSprite();
    const x = Math.round(tip.x + 2 + age * 220);
    const y = Math.round(tip.y + 6);
    c.drawImage(sprite, x, y - 1);
    c.globalAlpha = 0.8;
    line(x - 10, y - 2, x - 3, y - 2, (px, py) => dot(c, px, py, fam.colors?.[1] ?? '#ffffff'));
    line(x - 12, y + 2, x - 4, y + 2, (px, py) => dot(c, px, py, '#ffffff'));
    c.globalAlpha = 1;
  } else if (kind === 'bash') {
    // Shock lines off the shield's face, out ahead of it.
    const life = big ? 0.35 : 0.22;
    if (age > life) return;
    c.globalAlpha = 1 - age / life;
    const x = tip.x + 4 + age * (big ? 40 : 30);
    for (let i = -2; i <= 2; i++) {
      const bow = Math.round(Math.abs(i) * 0.6);
      line(x - bow, tip.y + 5 + i * 3, x - bow + (big ? 5 : 3), tip.y + 5 + i * 3, (px, py) => dot(c, px, py, i === 0 ? '#ffffff' : '#bfe8ff'));
    }
    c.globalAlpha = 1;
  }
}

// ---- over the stage, in UI space: arrows in the air, and each family's hit ----

const P = 4; // one sprite pixel, in UI pixels (sprites are drawn x2 on a x2 stage)
const ARROW_FLIGHT = 0.13;
const HIT_LIFE = {
  spear: 0.4, hammer: 0.6, axe: 0.45, bow: 0.7, staff: 1.0, shield: 0.45,
  fists: 0.6, lantern: 0.8, bell: 0.8, tome: 0.9, trumpet: 0.9, oar: 0.6, ves_canopy: 0.8, ves_handle: 0.6,
};
// A music note (a head and a stem with a flag), in blocks.
function note(ctx, x, y, color) {
  block(ctx, x, y, color);
  block(ctx, x + P, y, color);
  for (let i = 1; i <= 3; i++) block(ctx, x + P, y - i * P, color);
  block(ctx, x + P * 2, y - 3 * P, color);
}

function block(ctx, x, y, color, size = P) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x / 2) * 2 - size / 2, Math.round(y / 2) * 2 - size / 2, size, size);
}
function blockLine(ctx, x0, y0, x1, y1, color, size = P) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (size * 0.75)));
  for (let i = 0; i <= n; i++) block(ctx, lerp(x0, x1, i / n), lerp(y0, y1, i / n), color, size);
}
function star(ctx, x, y, color, arm = 1) {
  block(ctx, x, y, '#ffffff');
  for (let k = 1; k <= arm; k++) {
    block(ctx, x - k * P, y, color);
    block(ctx, x + k * P, y, color);
    block(ctx, x, y - k * P, color);
    block(ctx, x, y + k * P, color);
  }
}

// Arrows flying from the bow to the enemy; a puff where each one lands.
// `shots` are { at, from, to, big } in stage space; `now` the battle's time; `S` the UI scale.
export function drawShots(ctx, shots, now, S) {
  const sprite = arrowSprite();
  for (const shot of shots) {
    const t = (now - shot.at) / ARROW_FLIGHT;
    if (t < 0) continue;
    const fx = shot.from.x * S;
    const fy = shot.from.y * S;
    const tx = shot.to.x * S;
    const ty = shot.to.y * S;
    if (t < 1) {
      const x = lerp(fx, tx, t);
      const y = lerp(fy, ty, t) - Math.sin(t * Math.PI) * 10;
      const angle = Math.atan2(ty - fy - Math.cos(t * Math.PI) * 10 * Math.PI, tx - fx);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(angle * 0.6);
      // A streak behind it.
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = shot.big ? '#fff2a0' : '#ffffff';
      ctx.fillRect(-sprite.width * P - 24, -1, 24, 2);
      ctx.globalAlpha = 1;
      ctx.drawImage(sprite, -sprite.width * P, -sprite.height * P / 2, sprite.width * P, sprite.height * P);
      if (shot.big) star(ctx, 0, 0, '#fff2a0', 1);
      ctx.restore();
    } else if (!shot.big && t < 1 + 0.25 / ARROW_FLIGHT) {
      // A small burst where it went in.
      const q = (t - 1) * ARROW_FLIGHT / 0.25;
      ctx.globalAlpha = 1 - q;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.3;
        block(ctx, tx + Math.cos(a) * (4 + q * 26), ty + Math.sin(a) * (4 + q * 20), k % 2 ? '#ffffff' : '#ffe9a0');
      }
      ctx.globalAlpha = 1;
    }
  }
}

// The big blow on the enemy, for a family with its own (`hit.style`). Returns
// whether it drew one (if not, battleScene.js draws its usual crescent).
// `hit` is { style, at, delay, foe, color }; foe.center is in stage space.
export function drawHit(ctx, hit, now, S) {
  if (!hit || !HIT_LIFE[hit.style]) return false;
  const age = now - hit.at - (hit.delay ?? 0);
  if (age < 0) return true;
  const life = HIT_LIFE[hit.style];
  if (age > life) return false;
  const k = age / life;
  const foe = hit.foe;
  const cx = foe.center.x * S;
  const cy = foe.center.y * S;
  const w = (foe.sprite?.width ?? 32) * 2 * S;
  const h = (foe.sprite?.height ?? 32) * 2 * S;
  const color = hit.color ?? '#4fe3d0';
  ctx.save();
  switch (hit.style) {
    case 'spear': {
      // A spike driven in from the left, right through, and a burst at the middle.
      const reach = easeOut(age / 0.07);
      ctx.globalAlpha = 1 - span(age, 0.12, life);
      const x0 = cx - w * 0.75;
      const x1 = lerp(x0, cx + w * 0.35, reach);
      blockLine(ctx, x0, cy, x1, cy, color, P * 2);
      blockLine(ctx, x0 + P * 3, cy, x1, cy, '#ffffff', P);
      for (const side of [-1, 1]) blockLine(ctx, x0 + w * 0.3, cy + side * P * 2, x1 - P * 2, cy + side * P, color, P);
      if (age > 0.05) {
        const r = 6 + (age - 0.05) * 160;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          block(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, i % 2 ? color : '#ffffff');
        }
      }
      break;
    }
    case 'hammer': {
      // Crushed from above: down-lines, a flat white blast, a ring along the
      // floor under it and rocks thrown up.
      const base = cy + h * 0.38;
      ctx.globalAlpha = 1 - k;
      if (age < 0.12) {
        for (let i = -2; i <= 2; i++) blockLine(ctx, cx + i * P * 3, cy - h * 0.7, cx + i * P * 3, cy - h * 0.7 + (1 - age / 0.12) * h * 0.3 + 8, '#ffffff', P);
        const r = 10 + age * 200;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          const len = i % 2 ? 0.55 : 1;
          blockLine(ctx, cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.12, cx + Math.cos(a) * r * len, cy + Math.sin(a) * r * 0.5 * len, i % 2 ? '#fff2a0' : '#ffffff', P);
        }
      }
      for (const [d, c] of [[0, '#ffffff'], [0.08, '#d8c8b0']]) {
        const a = age - d;
        if (a < 0) continue;
        const rx = 12 + a * 260;
        for (let i = 0; i < 28; i++) {
          const t = (i / 28) * TAU;
          if (Math.sin(t) < -0.2) continue;
          block(ctx, cx + Math.cos(t) * rx, base + Math.sin(t) * rx * 0.18, c);
        }
      }
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI * (0.12 + 0.76 * rand(41, i));
        const v = 140 + rand(41, i, 1) * 160;
        block(ctx, cx + Math.cos(a) * v * age, base + Math.sin(a) * v * age + 700 * age * age, i % 3 ? '#8e8a84' : '#c8c4bc', i % 4 ? P : P * 2);
      }
      break;
    }
    case 'axe': {
      // One heavy cleave from top right to bottom left, and chips.
      const cut = easeOut(age / 0.06);
      ctx.globalAlpha = 1 - span(age, 0.1, life);
      const x0 = cx + w * 0.4;
      const y0 = cy - h * 0.55;
      const x1 = lerp(x0, cx - w * 0.35, cut);
      const y1 = lerp(y0, cy + h * 0.5, cut);
      // Thick in the middle, tapering to points at both ends.
      const steps = 24;
      for (let i = 0; i <= steps * cut; i++) {
        const u = i / steps;
        const x = lerp(x0, cx - w * 0.35, u);
        const y = lerp(y0, cy + h * 0.5, u);
        const fat = Math.sin(u * Math.PI) * (1 - k * 0.7);
        block(ctx, x, y, color, P * (1 + Math.round(fat * 3)));
        if (fat > 0.3) block(ctx, x, y, '#ffffff', P * (1 + Math.round(fat)));
      }
      void x1; void y1;
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI * (0.1 + 0.8 * rand(17, i)) + (i % 2 ? Math.PI * 0.6 : 0);
        const v = 120 + rand(17, i, 1) * 120;
        block(ctx, cx + Math.cos(a) * v * age, cy + Math.sin(a) * v * age + 500 * age * age, i % 3 ? '#c08a4e' : '#ffffff');
      }
      break;
    }
    case 'bow': {
      // The charged arrow, stuck in them and shivering, a ring of light, feathers.
      const sprite = arrowSprite();
      const shiver = Math.sin(age * 60) * 0.06 * clamp01(1 - age / 0.3);
      ctx.globalAlpha = 1 - span(age, life * 0.7, life);
      ctx.save();
      ctx.translate(Math.round(cx - w * 0.05), Math.round(cy));
      ctx.rotate(0.12 + shiver);
      ctx.drawImage(sprite, -sprite.width * P + P * 3, -sprite.height * P / 2, sprite.width * P, sprite.height * P);
      ctx.restore();
      if (age < 0.3) {
        const r = 6 + age * 150;
        ctx.globalAlpha = 1 - age / 0.3;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          block(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, i % 2 ? '#fff2a0' : '#ffffff');
        }
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * (0.6 + 0.8 * rand(23, i));
          const v = 60 + rand(23, i, 1) * 80;
          block(ctx, cx - w * 0.15 + Math.cos(a) * v * age, cy + Math.sin(a) * v * age + 200 * age * age, i % 2 ? '#d84a4a' : '#f4ecd8');
        }
      }
      break;
    }
    case 'staff': {
      // BONK: a pop on top of them, and three little stars going round their head.
      const top = cy - h * 0.42;
      if (age < 0.25) {
        ctx.globalAlpha = 1 - age / 0.25;
        const r = 8 + age * 180;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU;
          block(ctx, cx + Math.cos(a) * r, top + Math.sin(a) * r * 0.6, i % 2 ? '#fff2a0' : '#ffffff');
        }
        if (age < 0.1) star(ctx, cx, top, '#fff2a0', 2);
      }
      ctx.globalAlpha = 1 - span(age, life * 0.7, life);
      for (let i = 0; i < 3; i++) {
        const a = age * 7 + (i / 3) * TAU;
        const x = cx + Math.cos(a) * w * 0.28;
        const y = top - P * 3 + Math.sin(a) * P * 2;
        ctx.globalAlpha *= Math.sin(a) > -0.3 ? 1 : 0.5;
        star(ctx, x, y, i === 1 ? '#ffffff' : '#ffe14d', 1);
        ctx.globalAlpha = 1 - span(age, life * 0.7, life);
      }
      break;
    }
    case 'shield': {
      // WHAM: a flash on the side it hit, and shock arcs going through them.
      const left = cx - w * 0.38;
      ctx.globalAlpha = 1 - k;
      if (age < 0.08) blockLine(ctx, left, cy - h * 0.3, left, cy + h * 0.3, '#ffffff', P * 3);
      for (let j = 0; j < 3; j++) {
        const a = age - j * 0.05;
        if (a < 0) continue;
        const x = left + a * 420;
        for (let i = -5; i <= 5; i++) {
          const y = cy + i * P * 2;
          block(ctx, x - Math.abs(i) ** 1.6 * 1.4, y, j === 0 ? '#ffffff' : color);
        }
      }
      break;
    }
    case 'fists': {
      // An uppercut: a star where it caught them, lines shooting up past them, stars thrown up.
      const chin = cy + h * 0.1;
      ctx.globalAlpha = 1 - k;
      if (age < 0.12) star(ctx, cx - w * 0.15, chin, '#fff2a0', 3);
      for (let i = -2; i <= 2; i++) {
        const x = cx + i * P * 3;
        const y0 = chin - age * 500 - Math.abs(i) * P * 2;
        blockLine(ctx, x, y0, x, y0 + h * 0.3, i % 2 ? color : '#ffffff', P);
      }
      for (let i = 0; i < 3; i++) {
        const y = chin - age * (200 + i * 60) + 300 * age * age;
        star(ctx, cx - w * 0.2 + i * w * 0.2, y, '#ffe14d', 1);
      }
      break;
    }
    case 'lantern': {
      // A warm flash, a ring of light, embers rising off them.
      ctx.globalAlpha = 0.35 * (1 - span(age, 0, 0.25));
      ctx.fillStyle = '#ffd25e';
      ctx.beginPath();
      ctx.arc(cx, cy, 20 + age * 120, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1 - k;
      const r = 10 + age * 220;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        block(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, i % 2 ? '#ffd25e' : '#fff2a0');
      }
      for (let i = 0; i < 10; i++) {
        const x = cx - w * 0.4 + rand(31, i) * w * 0.8 + Math.sin(age * 8 + i) * 6;
        const y = cy + h * 0.3 - age * (80 + rand(31, i, 1) * 120);
        block(ctx, x, y, i % 3 ? '#ff8c1a' : '#fff2a0');
      }
      break;
    }
    case 'bell': {
      // BONG: rings of sound going out through them, and shiver lines either side.
      for (let j = 0; j < 3; j++) {
        const a = age - j * 0.12;
        if (a < 0) continue;
        ctx.globalAlpha = (1 - k) * (1 - j * 0.25);
        const r = 10 + a * 260;
        for (let i = 0; i < 24; i++) {
          const t = (i / 24) * TAU;
          block(ctx, cx + Math.cos(t) * r, cy + Math.sin(t) * r * 0.75, j === 1 ? '#fff2a0' : '#ffffff');
        }
      }
      ctx.globalAlpha = 1 - k;
      const jig = Math.sin(age * 60) * P;
      for (const side of [-1, 1]) {
        for (let i = -1; i <= 1; i++) blockLine(ctx, cx + side * (w * 0.45 + jig), cy + i * P * 4, cx + side * (w * 0.45 + P * 3 + jig), cy + i * P * 4 - P, color, P);
      }
      break;
    }
    case 'tome': {
      // The pages flying round them, and a slap mark.
      ctx.globalAlpha = 1 - span(age, life * 0.6, life);
      for (let i = 0; i < 9; i++) {
        const a = age * (5 + rand(51, i) * 3) + (i / 9) * TAU;
        const rr = (0.3 + 0.25 * rand(51, i, 1)) * w + Math.max(0, 0.3 - age) * 200;
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * 0.6 - age * 30;
        const flat = Math.floor(age * 12 + i) % 2;
        ctx.fillStyle = '#f4ecd8';
        ctx.fillRect(Math.round(x), Math.round(y), flat ? P * 3 : P, P * 2);
        ctx.fillStyle = '#a89a80';
        if (flat) ctx.fillRect(Math.round(x), Math.round(y) + P, P * 3, 2);
      }
      if (age < 0.15) star(ctx, cx, cy, '#ffffff', 2);
      break;
    }
    case 'trumpet': {
      // TOOT: a blast of sound lines across them and notes bursting out.
      ctx.globalAlpha = 1 - k;
      for (let j = 0; j < 3; j++) {
        const a = (age * 2.5 + j / 3) % 1;
        const x = cx - w * 0.5 + a * w;
        for (let i = -3; i <= 3; i++) block(ctx, x - Math.abs(i) * 3, cy + i * P * 2, j % 2 ? '#fff2a0' : '#ffffff');
      }
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * (0.15 + 0.7 * (i / 5));
        const v = 90 + rand(61, i) * 60;
        note(ctx, cx + Math.cos(a) * v * age, cy + Math.sin(a) * v * age + 60 * age * age, i % 2 ? '#ffe14d' : '#ffffff');
      }
      break;
    }
    case 'oar': {
      // A wave swept across them, and the water off it.
      const sweep = easeOut(age / 0.2);
      ctx.globalAlpha = 1 - span(age, 0.2, life);
      const x0 = cx - w * 0.7;
      const x1 = lerp(x0, cx + w * 0.7, sweep);
      for (let i = 0; i <= 20 * sweep; i++) {
        const u = i / 20;
        const x = lerp(x0, cx + w * 0.7, u);
        const y = cy + h * 0.15 - Math.sin(u * Math.PI) * h * 0.35;
        block(ctx, x, y, '#7fd0ff', P * 2);
        block(ctx, x, y - P, '#ffffff', P);
      }
      void x1;
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI * (0.1 + 0.8 * rand(71, i));
        const v = 80 + rand(71, i, 1) * 120;
        block(ctx, cx + Math.cos(a) * v * age, cy + Math.sin(a) * v * age + 500 * age * age, i % 3 ? '#7fd0ff' : '#ffffff');
      }
      break;
    }
    case 'ves_canopy': {
      // A little gale whirling round them.
      ctx.globalAlpha = 1 - span(age, life * 0.6, life);
      for (let i = 0; i < 18; i++) {
        const a = age * 14 + (i / 18) * TAU;
        const rr = w * (0.35 + 0.1 * (i % 3)) * (0.6 + 0.4 * Math.min(1, age * 5));
        block(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.45 - (i % 4) * P, i % 3 ? color : '#ffffff');
      }
      break;
    }
    case 'ves_handle': {
      // Hooked: a curve caught round them, pulled towards her, and tug lines.
      ctx.globalAlpha = 1 - k;
      const pull = easeOut(span(age, 0.05, 0.2));
      const hx = cx - w * 0.1 - pull * P * 4;
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.5 + (i / 10) * Math.PI;
        block(ctx, hx + Math.cos(a) * P * 6 + P * 6, cy + Math.sin(a) * P * 6, i % 3 ? color : '#ffffff', P * 2);
      }
      blockLine(ctx, hx + P * 6, cy + P * 6, hx - w * 0.6, cy + P * 6, '#ffffff', P);
      for (let i = -1; i <= 1; i++) blockLine(ctx, cx + w * 0.4, cy + i * P * 4, cx + w * 0.4 + P * 4 * (1 - pull), cy + i * P * 4, color, P);
      break;
    }
    default:
      break;
  }
  ctx.restore();
  return true;
}
