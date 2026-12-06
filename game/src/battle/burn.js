import { UI_SCALE as S } from '../config.js';
import { sfx } from '../audio/music.js';
import { SETTINGS } from '../state/settings.js';
import { WORLD_STATE } from '../state/saveGame.js';
import * as hud from './hud.js';
import { drawText } from '../ui/text.js';
import { SOUL_RADIUS } from './soul.js';

// BURN (draft, chapter 6: the ash plains). Fire that stays on you.
//
// Any bullet can be made a fire bullet with `bullet.burns = true` (or
// burning(bullet) below): a hit from it sets the shadow BURNING as well as
// hurting. An attack can also leave EMBERS on the floor of the box: push an
// `Ember` into the bullet list (the battle moves it off the bullet list onto
// the floor, so shields and the falling star don't count it as a bullet), or
// mark a bullet `dropsEmber = true` and it leaves one where it goes out inside
// the box. Stepping onto a glowing ember sets you burning too, without a hit.
//
// While it burns, a little damage ticks off whoever the turn is aimed at, a
// few times over a couple of seconds. It never knocks anyone out (it stops at
// 1 HP), and it goes out with the turn. There's nothing to do about it but
// keep dodging: it fades on its own after a short while (23 Nov 2026: no more
// standing still to pat it out). Another hit or ember while it burns only
// keeps it going longer.
//
// battleScene.js calls step() every frame of the enemies' turn, ignite() from
// hurt(), drawFloor() under the bullets, drawSoul() over the shadow, drawTag()
// on the party card and clear() when the turn ends.

export const BURN = {
  seconds: 2.2, // how long a fire lasts before it fades on its own
  firstTick: 0.4, // the first bite, soon after it catches
  tickEvery: 0.75, // then one every this often (3 ticks before it fades)
  share: 0.1, // each tick: this share of the damage of the enemy that lit it
};

// The first time you ever burn, the panel says what to do (draft).
export const BURN_HINT = "Your shadow's BURNING! It stings for a moment, then dies down on its own. Keep dodging.";

const COAL = ['#2a1410', '#5a2412', '#a8401a', '#ff8c1a', '#ffd25e'];

// A live ember lying on the floor of the box. It settles for a moment
// (dull, harmless), glows (lights you if you step on it), then dims to grey
// ash and goes (harmless again). Bullet-shaped, so the dodge checker can
// read it like any hazard.
export class Ember {
  constructor({ x, y, life = 3.4, r = 2.6, settle = 0.3 }) {
    this.x = x;
    this.y = y;
    this.life = life;
    this.r = r;
    this.settle = settle;
    this.age = 0;
    this.ember = true;
    this.harmless = true; // (it never hurts as a bullet does: it only lights you)
    // Its own little scatter of coals, the same every frame.
    this.coals = [];
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const d = i === 0 ? 0 : 1 + Math.random() * (r - 0.6);
      this.coals.push({ dx: Math.round(Math.cos(a) * d * 1.3), dy: Math.round(Math.sin(a) * d * 0.8), phase: Math.random() * 6 });
    }
  }

  get hot() {
    return this.age >= this.settle && this.age < this.life - 0.45;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.life;
  }

  edgeDistance(px, py) {
    return this.hot ? Math.hypot(px - this.x, py - this.y) - this.r : Infinity;
  }

  draw(ctx) {
    const steady = SETTINGS.reduceFlash;
    // 0 settling or dying, 1 at full glow.
    const glow = Math.min(1, this.age / Math.max(0.01, this.settle), Math.max(0, (this.life - this.age) / 0.45));
    ctx.save();
    // A scorch under it, so the patch reads as a place, not a thing.
    ctx.globalAlpha = 0.55 * Math.min(1, this.age / 0.15) * Math.min(1, (this.life - this.age) / 0.3);
    ctx.fillStyle = '#140a08';
    ctx.fillRect(Math.round(this.x - 4), Math.round(this.y - 1), 9, 3);
    ctx.fillRect(Math.round(this.x - 3), Math.round(this.y - 2), 7, 5);
    for (const c of this.coals) {
      const flick = steady ? 0.5 : 0.5 + 0.5 * Math.sin(this.age * 9 + c.phase);
      const heat = glow * (0.55 + 0.45 * flick);
      const shade = glow <= 0.05 ? '#5e5856' : COAL[Math.min(4, 1 + Math.floor(heat * 3.99))];
      ctx.globalAlpha = 1;
      ctx.fillStyle = shade;
      ctx.fillRect(Math.round(this.x + c.dx), Math.round(this.y + c.dy), 1, 1);
    }
    // A soft warm haze over it while it's hot, so it shows from across the box,
    // and two little flames licking up off the coals: it reads as fire, not a stain.
    if (glow > 0.05) {
      ctx.globalAlpha = 0.18 * glow;
      ctx.fillStyle = '#ff8c1a';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = Math.min(1, glow * 1.4);
      for (const [dx, ph] of [[-1, 0], [2, 2.4]]) {
        const lick = steady ? 0.6 : 0.5 + 0.5 * Math.abs(Math.sin(this.age * 8 + ph + this.coals[0].phase));
        const h = Math.max(1, Math.round((dx < 0 ? 4 : 3) * lick * glow));
        const fx = Math.round(this.x + dx);
        const fy = Math.round(this.y - 1);
        ctx.fillStyle = '#ff8c1a';
        ctx.fillRect(fx, fy - h, 1, h);
        ctx.fillStyle = '#fff4c8';
        ctx.fillRect(fx, fy - 1, 1, 1);
      }
    }
    ctx.restore();
  }
}

// Makes a bullet a fire bullet (and, with `ember`, one that leaves an ember
// where it goes out inside the box). Returns it, so it can wrap a `new Shot`.
export function burning(bullet, { ember = false } = {}) {
  bullet.burns = true;
  if (ember) bullet.dropsEmber = true;
  return bullet;
}

// Every frame of the enemies' turn, after the bullets move and before the
// spent ones are swept away.
export function step(battle, dt) {
  const box = hud.BOX;
  battle.embers ??= [];
  // Embers an attack pushed this frame go onto the floor; bullets marked
  // `dropsEmber` that go out inside the box leave one behind.
  const kept = [];
  for (const bullet of battle.bullets) {
    if (bullet instanceof Ember) {
      battle.embers.push(bullet);
      continue;
    }
    if (bullet.dropsEmber && !bullet.droppedEmber && (bullet.spent || bullet.isGone(box))) {
      bullet.droppedEmber = true;
      const inside = bullet.x > box.x + 2 && bullet.x < box.x + box.w - 2 && bullet.y > box.y + 2 && bullet.y < box.y + box.h - 2;
      if (inside) battle.embers.push(new Ember({ x: bullet.x, y: bullet.y }));
    }
    kept.push(bullet);
  }
  if (kept.length !== battle.bullets.length) battle.bullets = kept;
  for (const ember of battle.embers) ember.update(dt);
  battle.embers = battle.embers.filter((ember) => !ember.isGone());

  const soul = battle.soul;
  if (soul.shattered) return;
  const onEmber = battle.embers.some((ember) => ember.edgeDistance(soul.x, soul.y) < SOUL_RADIUS);
  // Stepping onto a glowing ember (not while flashing from a hit).
  if (onEmber && soul.iframes <= 0 && soul.untouchable <= 0) ignite(battle, null);

  const fire = battle.burn;
  if (!fire) return;
  fire.age += dt;
  fire.left -= dt;
  if (fire.age >= fire.nextTick) {
    fire.nextTick += BURN.tickEvery;
    tick(battle, fire);
  }
  if (fire.left <= 0) putOut(battle);
  // A spark off it now and then.
  fire.spark -= dt;
  if (fire.spark <= 0 && battle.burn) {
    fire.spark = 0.12;
    battle.sparks.push({ x: soul.x + (Math.random() - 0.5) * 6, y: soul.y - 4, vx: (Math.random() - 0.5) * 16, vy: -30 - Math.random() * 20, life: 0.4, color: Math.random() < 0.5 ? hud.COLORS.orange : hud.COLORS.yellow });
  }
}

// Sets the shadow burning (from a fire bullet's hit, or an ember). Already
// burning, it only burns on longer.
export function ignite(battle, bullet, member = null) {
  const victim = member?.hp > 0 ? member : battle.victim?.hp > 0 ? battle.victim : battle.party.find((m) => m.hp > 0);
  if (!victim) return;
  const foe = battle.attacks?.[0]?.foe ?? battle.foes[0];
  const hit = bullet?.dmg ?? battle.bossPhase(foe)?.damage ?? foe?.data.damage ?? 20;
  const damage = Math.max(1, Math.round(hit * BURN.share));
  const soul = battle.soul;
  if (battle.burn) {
    battle.burn.left = BURN.seconds;
    battle.burn.damage = Math.max(battle.burn.damage, damage);
    return;
  }
  battle.burn = { member: victim, damage, left: BURN.seconds, age: 0, nextTick: BURN.firstTick, spark: 0 };
  sfx('burnCatch');
  battle.addPopup('BURNING!', soul.x, soul.y - 18, hud.COLORS.orange);
  // The first time ever: the panel says what to do.
  if (!WORLD_STATE.burnHintSeen) {
    WORLD_STATE.burnHintSeen = true;
    battle.dodgeHint = BURN_HINT;
  }
}

function tick(battle, fire) {
  const member = fire.member;
  if (member.hp <= 0) {
    battle.burn = null;
    return;
  }
  let damage = fire.damage;
  if (battle.defending) damage = Math.ceil(damage / 2);
  // It can bring you low but never knock you out.
  damage = Math.min(damage, member.hp - 1);
  if (damage <= 0) return;
  member.hp -= damage;
  battle.burnDamage = (battle.burnDamage ?? 0) + damage; // (counted by tools/dodgeCheck.html)
  sfx('burnTick');
  const feet = battle.memberFeet(member);
  battle.addPopup(`${damage}`, feet.x, feet.y - 46, hud.COLORS.orange);
}

// It has burnt itself out: a soft hiss and a little grey smoke off the shadow.
function putOut(battle) {
  const soul = battle.soul;
  battle.burn = null;
  sfx('burnOut');
  for (let i = 0; i < 6; i++) {
    battle.sparks.push({ x: soul.x + (Math.random() - 0.5) * 8, y: soul.y + (Math.random() - 0.5) * 4, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 20, life: 0.5, color: '#8d8781' });
  }
}

// The turn is over: the fire and the embers go with it.
export function clear(battle) {
  battle.burn = null;
  battle.embers = [];
}

// Under the bullets, in world pixels inside the box's clip.
export function drawFloor(ctx, battle) {
  for (const ember of battle.embers ?? []) ember.draw(ctx);
}

// Over the shadow, in UI space: small flames licking up off it, dying down
// as the fire fades, and a warm flicker round it (steady with REDUCE FLASHING).
export function drawSoul(ctx, battle) {
  const fire = battle.burn;
  const soul = battle.soul;
  if (!fire || soul.shattered) return;
  const x = Math.round(soul.x * S);
  const y = Math.round(soul.y * S);
  const t = battle.time ?? 0;
  const steady = SETTINGS.reduceFlash;
  // Full flames when it catches, down to small ones as it fades.
  const left = 0.35 + 0.65 * Math.max(0, Math.min(1, fire.left / BURN.seconds));
  ctx.save();
  ctx.globalAlpha = steady ? 0.22 : 0.16 + 0.14 * (0.5 + 0.5 * Math.sin(t * 23));
  ctx.fillStyle = hud.COLORS.orange;
  ctx.beginPath();
  ctx.arc(x, y - 2, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Three tongues of flame over the helmet and shoulders.
  for (const [dx, base, ph] of [[-6, 0, 0], [0, -6, 2.1], [6, 0, 4.2]]) {
    const lick = steady ? 0.7 : 0.6 + 0.4 * Math.abs(Math.sin(t * 11 + ph));
    const h = Math.max(1, Math.round((dx ? 6 : 8) * lick * left));
    const fx = x + dx + (steady ? 0 : Math.round(Math.sin(t * 7 + ph)));
    const fy = y + base - 2;
    ctx.fillStyle = '#a8401a';
    ctx.fillRect(fx - 2, fy - h + 2, 4, h);
    ctx.fillStyle = hud.COLORS.orange;
    ctx.fillRect(fx - 1, fy - h, 3, h);
    ctx.fillStyle = hud.COLORS.yellow;
    ctx.fillRect(fx, fy - Math.ceil(h * 0.6), 1, Math.ceil(h * 0.6));
  }
  ctx.restore();
}

// On the party card (UI space), when the one it shows is burning: a little
// BURN tag with a flame, sitting on the card's top edge (clear of the name
// and the level, however long the name).
export function drawTag(ctx, battle, member) {
  const fire = battle.burn;
  if (!fire || fire.member !== member || battle.phase !== 'dodge') return;
  const { x, y, w } = hud.PARTY_CARD;
  const tw = 70;
  const th = 20;
  const tx = x + w - tw - 6;
  const ty = y - th + 4;
  const t = battle.time ?? 0;
  const lick = SETTINGS.reduceFlash ? 0 : Math.round(Math.sin(t * 12));
  ctx.fillStyle = hud.COLORS.cardFill;
  ctx.fillRect(tx, ty, tw, th);
  ctx.strokeStyle = hud.COLORS.orange;
  ctx.lineWidth = 2;
  ctx.strokeRect(tx + 1, ty + 1, tw - 2, th - 2);
  // The flame.
  ctx.fillStyle = '#a8401a';
  ctx.fillRect(tx + 6, ty + 9, 8, 7);
  ctx.fillStyle = hud.COLORS.orange;
  ctx.fillRect(tx + 7, ty + 7, 6, 8);
  ctx.fillRect(tx + 8, ty + 4 + lick, 4, 4);
  ctx.fillStyle = hud.COLORS.yellow;
  ctx.fillRect(tx + 9, ty + 10, 2, 5);
  drawText(ctx, 'BURN', tx + 19, ty, { size: 20, color: hud.COLORS.orange, align: 'left', outline: hud.COLORS.outline });
}
