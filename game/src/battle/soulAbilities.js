import { UI_SCALE as S } from '../config.js';
import { soulSprite } from './soul.js';
import { starForging } from '../data/fallenStar.js';
import { canBreak } from './projectiles.js';
import * as hud from './hud.js';
import { SOUL_INSET } from './soulModes.js';
import { sfx } from '../audio/music.js';

// Soul abilities come from the equipped weapon and are used with SHIFT while
// dodging. Positions are in world units; draw functions run in UI space.
//
// Every ability has:
//   name      shown under the box
//   hint      shown the first time you dodge with it
//   cooldown  seconds before it can be used again
//   duration  seconds it stays active once used (0 for instant)
// and any of these optional parts:
//   hold                          true if it works while SHIFT is held, instead of on a press
//   charges                       uses per enemy turn
//   activate(battle, input)       runs on use; return false if it fizzled
//   beforeMove(battle, input, dt) runs every frame, before the soul moves
//   update(battle, dt)            runs every frame while active
//   tick(battle, dt)              runs every frame of the enemy's turn
//   bulletTimeScale(battle, b)    while active, how fast bullet b moves (1 = normal)
//   draw(ctx, battle, left)       while active, `left` seconds remaining
//   drawAlways(ctx, battle)       every frame of the enemy's turn
//
// battle.abilityState is an empty object at the start of each enemy turn, for
// an ability to keep its own state in.

const BLOCK_RADIUS = 13;
// After a perfect parry the blade is ready again this quickly.
const PERFECT_PARRY_RECHARGE = 0.6;
const PARRY_RADIUS = 11;
const PERFECT_PARRY_GAP = 5;
const PERFECT_PARRY_SP = 3;
const LUNGE_SPEED = 200;
const ARROW_SPEED = 220;
const QUAKE_RADIUS = 22;
const LIGHT_RADIUS = 24;
const LIGHT_SLOWDOWN = 0.3;
const REFLECT_RANGE = 20;
const REFLECT_DAMAGE = 3;
const RECALL_SP = 20;
const RECALL_HP = 12;
// Starfall: how fast a star falls, how wide a path it burns, how far its
// landing reaches, SP for every bullet it takes, and how far apart the stars
// fall when there's more than one (the sword's forging: src/data/fallenStar.js).
const STAR_SPEED = 260;
const STAR_PATH = 7;
const STAR_BURST = 13;
const STAR_SP = 0.6;
const STAR_SPREAD = 20;
// Cut the String: how far the scissors reach, and the SP for every string cut.
const SNIP_RADIUS = 15;
const SNIP_SP = 2;
// The Rope: how far it reaches, how long it takes to fly out, and how fast it swings you up.
const ROPE_REACH = 80;
const ROPE_THROW = 0.1;
const ROPE_SPEED = 170;

function axis(input, negative, positive) {
  return (input.isDown(positive) ? 1 : 0) - (input.isDown(negative) ? 1 : 0);
}

// Destroys every bullet within `radius` of (x, y). Returns how many, and how close the closest was.
function destroyWithin(battle, x, y, radius) {
  let count = 0;
  let closest = Infinity;
  battle.bullets = battle.bullets.filter((bullet) => {
    // (draft) Only the little things break (canBreak in projectiles.js).
    if (!canBreak(bullet)) return true;
    const gap = bullet.edgeDistance(x, y);
    if (gap > radius) return true;
    closest = Math.min(closest, gap);
    count++;
    battle.onBlocked(bullet);
    return false;
  });
  return { count, closest };
}

function circle(ctx, x, y, radius, { stroke = null, fill = null, width = 3, alpha = 1 } = {}) {
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.arc(x * S, y * S, radius * S, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export const SOUL_ABILITIES = {
  // Old Shield: a barrier around the soul destroys any bullet that touches it.
  block: {
    name: 'BLOCK',
    hint: 'Press SHIFT to raise your shield and block bullets.',
    cooldown: 3,
    duration: 0.6,
    update(battle) {
      destroyWithin(battle, battle.soul.x, battle.soul.y, BLOCK_RADIUS);
    },
    draw(ctx, battle, left) {
      circle(ctx, battle.soul.x, battle.soul.y, BLOCK_RADIUS, {
        stroke: '#4fe3d0',
        fill: 'rgba(79, 227, 208, 0.15)',
        alpha: left / 0.15,
      });
    },
  },

  // Duelist's Blade: a quick slash. Catch a bullet just before it hits to recharge instantly.
  parry: {
    name: 'PARRY',
    hint: 'Press SHIFT to slash. Parry a bullet just before it hits to recharge instantly.',
    cooldown: 2,
    duration: 0.2,
    activate(battle) {
      battle.abilityState.perfect = false;
    },
    update(battle) {
      const { soul, abilityState } = battle;
      const { count, closest } = destroyWithin(battle, soul.x, soul.y, PARRY_RADIUS);
      if (count && closest < PERFECT_PARRY_GAP && !abilityState.perfect) {
        abilityState.perfect = true;
        battle.abilityCooldown = PERFECT_PARRY_RECHARGE;
        battle.gainSp(PERFECT_PARRY_SP);
        battle.addPopup('PARRY!', soul.x, soul.y - 14, '#ffe14d');
      }
    },
    draw(ctx, battle, left) {
      const progress = 1 - left / 0.2;
      const start = Math.PI * 1.1;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(battle.soul.x * S, battle.soul.y * S, PARRY_RADIUS * S, start, start + Math.PI * 0.8 * progress);
      ctx.stroke();
    },
  },

  // Ash Spear: dash in the direction you're moving. Nothing can hurt you mid-dash.
  lunge: {
    name: 'LUNGE',
    hint: "Press SHIFT to dash the way you're moving. You can't be hurt mid-dash.",
    cooldown: 1.8,
    duration: 0.15,
    activate(battle, input) {
      const dx = axis(input, 'left', 'right');
      const dy = axis(input, 'up', 'down');
      const length = Math.hypot(dx, dy);
      battle.abilityState.direction = length ? { x: dx / length, y: dy / length } : { x: 0, y: -1 };
      battle.abilityState.trail = [];
      battle.soul.untouchable = 0.16;
    },
    update(battle, dt) {
      const { soul, abilityState } = battle;
      abilityState.trail.push({ x: soul.x, y: soul.y });
      soul.x += abilityState.direction.x * LUNGE_SPEED * dt;
      soul.y += abilityState.direction.y * LUNGE_SPEED * dt;
      soul.clampTo(battle.box);
    },
    draw(ctx, battle) {
      const sprite = soulSprite(battle.soul.modeName);
      battle.abilityState.trail.forEach((point, i, trail) => {
        ctx.globalAlpha = 0.4 * ((i + 1) / trail.length);
        ctx.drawImage(sprite, Math.round(point.x * S) - 8, Math.round(point.y * S) - 8);
      });
      ctx.globalAlpha = 1;
    },
  },

  // Hunting Bow: fire arrows straight up that break the first bullet they hit.
  shoot: {
    name: 'SHOOT',
    hint: 'Press SHIFT to fire an arrow upward. It breaks the first bullet it hits. 3 arrows per turn.',
    cooldown: 0.35,
    duration: 0,
    charges: 3,
    activate(battle) {
      battle.abilityState.arrows ??= [];
      battle.abilityState.arrows.push({ x: battle.soul.x, y: battle.soul.y - 4 });
    },
    tick(battle, dt) {
      const arrows = battle.abilityState.arrows ?? [];
      battle.abilityState.arrows = arrows.filter((arrow) => {
        arrow.y -= ARROW_SPEED * dt;
        const hit = battle.bullets.find((bullet) => canBreak(bullet) && bullet.edgeDistance(arrow.x, arrow.y) < 2);
        if (hit) {
          battle.bullets = battle.bullets.filter((bullet) => bullet !== hit);
          battle.onBlocked(hit);
          return false;
        }
        return arrow.y > battle.box.y - 6;
      });
    },
    drawAlways(ctx, battle) {
      for (const arrow of battle.abilityState.arrows ?? []) {
        const x = Math.round(arrow.x * S);
        const y = Math.round(arrow.y * S);
        ctx.fillStyle = '#c9a26b';
        ctx.fillRect(x - 1, y, 2, 14);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 2, y - 2, 4, 3);
      }
    },
  },

  // Oak Staff: hold to stand still and channel. Grazing builds SP three times as fast.
  channel: {
    name: 'CHANNEL',
    hint: 'Hold SHIFT to channel: you stand still, but grazing builds SP three times as fast.',
    cooldown: 0,
    duration: 0,
    hold: true,
    beforeMove(battle, input) {
      const channeling = input.isDown('ability');
      battle.soul.locked = channeling;
      battle.grazeMultiplier = channeling ? 3 : 1;
      battle.abilityState.channeling = channeling;
    },
    drawAlways(ctx, battle) {
      if (!battle.abilityState.channeling) return;
      const pulse = 0.5 + 0.5 * Math.sin(battle.time * 10);
      circle(ctx, battle.soul.x, battle.soul.y, 9 + pulse * 2, { stroke: '#b07cff', width: 2, alpha: 0.8 });
    },
  },

  // Stone Hammer: slam the ground, clearing the bullets closest to you.
  quake: {
    name: 'QUAKE',
    hint: 'Press SHIFT to slam the ground and clear the bullets closest to you. Slow to recharge.',
    cooldown: 7,
    duration: 0.35,
    activate(battle) {
      destroyWithin(battle, battle.soul.x, battle.soul.y, QUAKE_RADIUS);
      battle.shake = 0.2;
    },
    draw(ctx, battle, left) {
      const progress = 1 - left / 0.35;
      circle(ctx, battle.soul.x, battle.soul.y, QUAKE_RADIUS * progress, { stroke: '#ffb347', width: 6 * (1 - progress) + 1 });
    },
  },

  // Spare Lantern: leave a pool of light where bullets crawl.
  light: {
    name: 'LIGHT',
    hint: 'Press SHIFT to leave a pool of light. Bullets inside it slow to a crawl.',
    cooldown: 7,
    duration: 3,
    activate(battle) {
      battle.abilityState.light = { x: battle.soul.x, y: battle.soul.y };
    },
    bulletTimeScale(battle, bullet) {
      const { light } = battle.abilityState;
      return Math.hypot(bullet.x - light.x, bullet.y - light.y) < LIGHT_RADIUS ? LIGHT_SLOWDOWN : 1;
    },
    draw(ctx, battle, left) {
      const { light } = battle.abilityState;
      const x = light.x * S;
      const y = light.y * S;
      const radius = LIGHT_RADIUS * S;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, 'rgba(255, 204, 102, 0.35)');
      glow.addColorStop(1, 'rgba(255, 204, 102, 0.08)');
      ctx.globalAlpha = Math.min(1, left / 0.4);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      circle(ctx, light.x, light.y, LIGHT_RADIUS, { stroke: '#ffcc66', width: 2, alpha: Math.min(1, left / 0.4) * 0.7 });
    },
  },

  // Glass Dagger: blink to the opposite side of the box.
  phase: {
    name: 'PHASE',
    hint: 'Press SHIFT to blink to the opposite side of the box.',
    cooldown: 3,
    duration: 0.3,
    activate(battle) {
      const { soul, box } = battle;
      battle.abilityState.from = { x: soul.x, y: soul.y };
      soul.x = 2 * (box.x + box.w / 2) - soul.x;
      soul.y = 2 * (box.y + box.h / 2) - soul.y;
      soul.clampTo(box);
      soul.untouchable = 0.2;
    },
    draw(ctx, battle, left) {
      const fade = left / 0.3;
      const { from } = battle.abilityState;
      circle(ctx, from.x, from.y, 10 * fade, { stroke: '#c9b8ff', width: 2, alpha: fade });
      circle(ctx, battle.soul.x, battle.soul.y, 12 * (1 - fade) + 4, { stroke: '#ffffff', width: 2, alpha: fade });
    },
  },

  // Iron Gauntlets: punch the nearest bullet back at the enemy for damage.
  reflect: {
    name: 'REFLECT',
    hint: 'Press SHIFT to punch the nearest bullet back at the enemy. It has to be close!',
    cooldown: 1.5,
    duration: 0.2,
    activate(battle) {
      const { soul } = battle;
      let nearest = null;
      let nearestGap = REFLECT_RANGE;
      for (const bullet of battle.bullets) {
        if (!canBreak(bullet)) continue;
        const gap = bullet.edgeDistance(soul.x, soul.y);
        if (gap < nearestGap) {
          nearest = bullet;
          nearestGap = gap;
        }
      }
      if (!nearest) return false;
      battle.bullets = battle.bullets.filter((bullet) => bullet !== nearest);
      battle.onBlocked(nearest);
      battle.abilityState.punch = { x: nearest.x, y: nearest.y };
      battle.damageEnemy(REFLECT_DAMAGE);
      return true;
    },
    draw(ctx, battle, left) {
      const { punch } = battle.abilityState;
      ctx.globalAlpha = left / 0.2;
      ctx.strokeStyle = '#ff8c1a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(battle.soul.x * S, battle.soul.y * S);
      ctx.lineTo(punch.x * S, punch.y * S);
      ctx.stroke();
      ctx.globalAlpha = 1;
    },
  },

  // Chapel Bell: one ring freezes every bullet for a moment.
  toll: {
    name: 'TOLL',
    hint: 'Press SHIFT to ring the bell and freeze every bullet for a moment.',
    cooldown: 8,
    duration: 0.4,
    bulletTimeScale() {
      return 0;
    },
    draw(ctx, battle, left) {
      const progress = 1 - left / 0.4;
      for (const offset of [0, 0.3]) {
        const p = Math.min(1, progress + offset);
        circle(ctx, battle.soul.x, battle.soul.y, 6 + p * 40, { stroke: '#ffe14d', width: 2, alpha: 1 - p });
      }
    },
  },

  // Fallen Star: call down stars. Each falls from the top of the box down
  // through your column, burning every bullet in its path, and bursts where
  // it lands. Every bullet it takes gives a little SP. One star at first; one
  // more for every time a smith reforges the sword.
  starfall: {
    name: 'STARFALL',
    hint: 'Press SHIFT to call down a falling star. It burns through every bullet in its path, and each one fills your SP a little.',
    cooldown: 6,
    duration: 0,
    activate(battle) {
      const count = starForging().stars;
      const box = battle.box;
      battle.abilityState.stars ??= [];
      for (let i = 0; i < count; i++) {
        const x = Math.max(box.x + 4, Math.min(box.x + box.w - 4, battle.soul.x + (i - (count - 1) / 2) * STAR_SPREAD));
        // Side stars come a beat later, like a shower.
        battle.abilityState.stars.push({ x, y: box.y - 10 - Math.abs(i - (count - 1) / 2) * 18, landed: 0, trail: [] });
      }
    },
    tick(battle, dt) {
      const box = battle.box;
      const burn = (x, y, radius) => {
        const { count } = destroyWithin(battle, x, y, radius);
        if (count) battle.gainSp(count * STAR_SP * (1 + 0.1 * (starForging().stars - 1))); // (draft) each reforging: +10% SP a bullet (was 2 + 25%: one attack filled the bar)
      };
      battle.abilityState.stars = (battle.abilityState.stars ?? []).filter((star) => {
        if (star.landed) {
          star.landed += dt;
          return star.landed < 0.45;
        }
        star.trail.push(star.y);
        if (star.trail.length > 7) star.trail.shift();
        star.y += STAR_SPEED * dt;
        if (star.y >= box.y) burn(star.x, star.y, STAR_PATH);
        if (star.y >= box.y + box.h - 3) {
          star.y = box.y + box.h - 3;
          star.landed = 0.0001;
          burn(star.x, star.y, STAR_BURST);
          battle.shake = Math.max(battle.shake ?? 0, 0.12);
        }
        return true;
      });
    },
    drawAlways(ctx, battle) {
      for (const star of battle.abilityState.stars ?? []) {
        const x = Math.round(star.x * S);
        const y = Math.round(star.y * S);
        if (star.landed) {
          const p = star.landed / 0.45;
          circle(ctx, star.x, star.y, 4 + p * STAR_BURST, { stroke: '#9ad8ff', width: 5 * (1 - p) + 1, alpha: 1 - p });
          circle(ctx, star.x, star.y, 2 + p * STAR_BURST * 0.6, { stroke: '#ffffff', width: 2, alpha: 1 - p });
          continue;
        }
        // Its tail, fading up behind it.
        star.trail.forEach((ty, i) => {
          ctx.globalAlpha = (i + 1) / star.trail.length * 0.5;
          ctx.fillStyle = '#9ad8ff';
          const w = 2 + Math.round((i / star.trail.length) * 4);
          ctx.fillRect(x - w / 2, Math.round(ty * S), w, 10);
        });
        ctx.globalAlpha = 1;
        // The star: a bright cross with a pale blue glow.
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 18);
        glow.addColorStop(0, 'rgba(154, 216, 255, 0.7)');
        glow.addColorStop(1, 'rgba(154, 216, 255, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x - 18, y - 18, 36, 36);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 2, y - 8, 4, 16);
        ctx.fillRect(x - 8, y - 2, 16, 4);
        ctx.fillStyle = '#e8f6ff';
        ctx.fillRect(x - 4, y - 4, 8, 8);
      }
    },
  },

  // Old Tome: turn spell power into health on the spot.
  recall: {
    name: 'RECALL',
    hint: `Press SHIFT to spend ${RECALL_SP}% SP and heal ${RECALL_HP} HP, right in the middle of an attack.`,
    cooldown: 2,
    duration: 0.4,
    activate(battle) {
      if (battle.sp < RECALL_SP) {
        battle.addPopup(`NEED ${RECALL_SP}% SP`, battle.soul.x, battle.soul.y - 14, '#7d7590');
        return false;
      }
      battle.sp -= RECALL_SP;
      battle.healHero(RECALL_HP);
      return true;
    },
    draw(ctx, battle, left) {
      circle(ctx, battle.soul.x, battle.soul.y, 6 + (1 - left / 0.4) * 10, { stroke: '#5ef08a', width: 2, alpha: left / 0.4 });
    },
  },

  // CUT THE STRING: King Peptup's gift for his duel (the enemy's
  // `soulAbility`, not a weapon's). A pair of silver scissors snaps shut round
  // your shadow and cuts any string within reach: the puppet strings that
  // tug you about, the cords the prop swords hang from. A bullet that can be
  // cut has `cuttable` (true while it still can be), `cutDistance(x, y)` and
  // `cut(battle)`. Every string cut builds a little SP.
  snip: {
    name: 'CUT THE STRING',
    whileHurt: true,
    hint: 'Your shadow finds a pair of SCISSORS!\nPress SHIFT to SNIP any string near you. Cut a puppet string and you are free.',
    cooldown: 0.7,
    duration: 0.3,
    update(battle) {
      const { soul } = battle;
      for (const bullet of battle.bullets) {
        if (!bullet.cuttable || bullet.cutDistance(soul.x, soul.y) > SNIP_RADIUS) continue;
        bullet.cut(battle);
        battle.gainSp(SNIP_SP);
        battle.addPopup('SNIP!', soul.x, soul.y - 14, '#ffe14d');
      }
    },
    draw(ctx, battle, left) {
      // Two blades, snapping shut.
      const progress = 1 - left / 0.3;
      const open = Math.max(0, 0.9 - progress * 1.6);
      const x = battle.soul.x * S;
      const y = battle.soul.y * S;
      ctx.save();
      ctx.translate(x, y - 6 * S);
      ctx.strokeStyle = '#e6eef8';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.rotate(side * open);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(side * 3, -17);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#ffe14d';
      ctx.fillRect(-5, 3, 4, 4);
      ctx.fillRect(1, 3, 4, 4);
      ctx.restore();
      circle(ctx, battle.soul.x, battle.soul.y, SNIP_RADIUS, { stroke: '#e6eef8', width: 1, alpha: 0.4 * (left / 0.3) });
    },
  },

  // THE ROPE (the climb at the end of the Cinderwyrm's ultimate: your shadow is
  // HEAVY, and its scales are the ledges, the box's `platforms`). SHIFT throws
  // it up at the nearest ledge above you: it hooks on, and you swing across
  // and up on it and land there. Nothing above in reach: it falls back, and
  // you can throw again almost at once.
  rope: {
    name: 'ROPE',
    hint: 'A ROPE! Press SHIFT to throw it at the nearest\nscale above you. It swings you up, and nothing can touch you on it.',
    // (Long enough that a ledge you can jump to is quicker jumped.)
    cooldown: 0.9,
    duration: 0,
    activate(battle) {
      const { soul } = battle;
      const state = battle.abilityState;
      if (state.rope?.ledge) return false;
      let best = null;
      let near = ROPE_REACH;
      for (const ledge of hud.BOX.platforms ?? []) {
        if (ledge === soul.platform || ledge.y > soul.y - 8 || ledge.y < hud.BOX.y + 4) continue;
        const hx = Math.min(ledge.x + ledge.w - 5, Math.max(ledge.x + 5, soul.x));
        const d = Math.hypot(hx - soul.x, ledge.y - soul.y);
        if (d < near) { near = d; best = { ledge, dx: hx - ledge.x }; }
      }
      if (!best) {
        // (Thrown straight up at nothing: it drops back.)
        state.rope = { miss: 0.3 };
        return false;
      }
      state.rope = { ...best, t: 0, time: Math.max(0.24, near / ROPE_SPEED), from: { x: soul.x - (best.ledge.x + best.dx), y: soul.y - best.ledge.y } };
      soul.locked = true;
      soul.platform = null;
      soul.vy = 0;
      sfx('whoosh');
      return true;
    },
    tick(battle, dt) {
      const { soul } = battle;
      const rope = battle.abilityState.rope;
      if (!rope) return;
      if (rope.miss !== undefined) {
        rope.miss -= dt;
        if (rope.miss <= 0) battle.abilityState.rope = null;
        return;
      }
      rope.t += dt;
      // (On the rope nothing can touch you: the swing is the safe way through.)
      soul.untouchable = Math.max(soul.untouchable, 0.12);
      const hook = { x: rope.ledge.x + rope.dx, y: rope.ledge.y };
      // (The ledge has gone, off the bottom or crumbled: let go.)
      if (!(hud.BOX.platforms ?? []).includes(rope.ledge)) {
        soul.locked = false;
        battle.abilityState.rope = null;
        return;
      }
      if (rope.t < ROPE_THROW) return;
      // The swing: across first, like a weight on a line, then up onto it.
      const k = Math.min(1, (rope.t - ROPE_THROW) / rope.time);
      const e = k * k * (3 - 2 * k);
      soul.x = hook.x + rope.from.x * (1 - Math.sin((e * Math.PI) / 2));
      soul.y = hook.y - SOUL_INSET * e + rope.from.y * Math.cos((e * Math.PI) / 2);
      soul.vy = 0;
      if (k >= 1) {
        soul.locked = false;
        soul.platform = rope.ledge;
        soul.grounded = true;
        soul.y = rope.ledge.y - SOUL_INSET;
        battle.abilityState.rope = null;
      }
    },
    drawAlways(ctx, battle) {
      const { soul } = battle;
      const rope = battle.abilityState?.rope;
      if (!rope) return;
      let tx;
      let ty;
      if (rope.miss !== undefined) {
        // Up, and back down.
        const u = 1 - Math.abs(rope.miss / 0.3 - 0.5) * 2;
        tx = soul.x + 8 * u;
        ty = soul.y - 34 * u;
      } else {
        const out = Math.min(1, rope.t / ROPE_THROW);
        tx = soul.x + (rope.ledge.x + rope.dx - soul.x) * out;
        ty = soul.y + (rope.ledge.y - soul.y) * out;
      }
      // The rope, in steps (it sags a little while it's slack), and the hook on the end of it.
      const n = Math.max(2, Math.round(Math.hypot(tx - soul.x, ty - soul.y) / 2));
      ctx.fillStyle = '#c8a878';
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const sag = rope.miss !== undefined ? Math.sin(u * Math.PI) * 3 : 0;
        ctx.fillRect(Math.round(soul.x + (tx - soul.x) * u) * S, Math.round(soul.y + (ty - soul.y) * u + sag) * S, S, S);
      }
      ctx.fillStyle = '#e8e2d2';
      ctx.fillRect(Math.round(tx - 1) * S, Math.round(ty - 1) * S, 3 * S, 2 * S);
    },
  },
};
