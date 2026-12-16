// Things that sit in the bullet box during an enemy turn (draft, 6 Dec 2026; chunk C): Paper Swallow, DRAW FIRE,
// BLOSSOM VEIL, LOG WALL, SNOW GLOBE, and Parasol Parry's canopy (a team-up, chunk A, built on these). They are set
// in enemyTurnStart, move and catch bullets in dodgeUpdate (mark a bullet `spent` to remove it) and draw in drawBox.
// Hooks battleScene.js calls (draft, 6 Dec 2026). The whole list, with each one's arguments, is in
// notes/docs/skills-ch7-wave2.md, "Chunk 0 done". Export a function with a hook's name to use it:
//   a notify hook is called as  name(scene, info)
//   an adjust hook is called as name(scene, value, info) and returns the new value (or undefined to keep it).
// Keep state on the scene (scene.<something>), set up in battleStart. Nothing here may change how a fight plays
// until a learned skill (or a cast) asks for it.
//
// A spell queues a thing for the NEXT enemy turn (queueBox); when that turn starts it goes in the box, and it's gone
// when the turn ends. The kinds (opts in brackets):
//   swallow    Paper Swallow { seconds }: a paper bird circles the shadow; a bullet it touches is gone
//   thin       Fox Mask / SAWDUST { share, sneeze }: that share of the attack's bullets never fire (every 1/share-th,
//              or by chance with `sneeze`, with a puff of sawdust where it would have been)
//   trace      TEA LEAVES { seconds }: each new bullet waits that long, blinking, its path drawn ahead of it
//   straighten CURTAIN OF RAIN: homing bullets stop homing; one aimed straight at the shadow veers off a little
//   veil       BLOSSOM VEIL { patches }: strings of petals hanging from a twig across the top; bullets in them go at half
//   rod        DRAW FIRE { cap }: her umbrella planted in the box; bullets near it bend into it, until it's taken `cap`
//   freeze     SUDDEN FROST { seconds }: nothing moves for the first that-many seconds
//   globe      SNOW GLOBE { shrink, slow }: the box that much the size, every bullet that much the speed
//   logs       LOG WALL { count }: short logs standing in the box; bullets stop on them (you don't)
//   slow       Bell Note { seconds, scale }: every bullet slowed for the first few seconds
// Only ordinary bullets (Shots) are touched: walls, pillars, embers and a boss's own stage pieces are left alone, and
// nothing goes in on a special soul-mode attack or a finale that keeps its own time.

import { Shot } from './projectiles.js';
import * as hud from './hud.js';
import { sfx } from '../audio/music.js';
import { drawSwallow, drawLog, umbrellaSprites, rand } from './spellEffects7.js';

// Queues `kind` for the next enemy turn (a second of the same kind replaces the first).
export function queueBox(scene, kind, opts = {}) {
  scene.boxQueue ??= {};
  scene.boxQueue[kind] = { ...opts };
}

// What's in the box this turn ({ kind: state }), for a team-up that wants to look.
export function boxThings(scene) {
  return scene.boxOn ?? {};
}

// A bullet these may touch.
export function plainBullet(bullet) {
  return bullet instanceof Shot && !bullet.harmless && !bullet.heals && !bullet.snuffs;
}

// Every plain bullet in the box gone at once (Skyrocket's burst), with a spark where each one was.
export function clearBullets(scene) {
  let n = 0;
  for (const b of scene.bullets ?? []) {
    if (!plainBullet(b) || b.spent) continue;
    b.spent = true;
    n++;
    for (let i = 0; i < 2; i++) scene.sparks?.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, life: 0.3, color: '#ffd25e' });
  }
  return n;
}

export function battleStart(scene) {
  scene.boxQueue = {};
  scene.boxOn = {};
  scene.boxSeen = new WeakSet();
}

const special = (scene) => (scene.attacks ?? []).some((a) => a.pattern?.mode !== 'normal' || (a.finale && a.pattern?.keepsTime));

export function enemyTurnStart(scene) {
  scene.boxOn = {};
  scene.boxSeen = new WeakSet();
  const queue = scene.boxQueue ?? {};
  if (!Object.keys(queue).length || special(scene)) return;
  scene.boxQueue = {};
  const box = hud.BOX;
  const soul = scene.soul;
  for (const [kind, opts] of Object.entries(queue)) {
    const on = { ...opts, t: 0, seed: Math.floor(Math.random() * 1e6) };
    if (kind === 'swallow') Object.assign(on, { angle: 0, caught: 0 });
    if (kind === 'thin') on.carry = 0;
    if (kind === 'veil') {
      const n = Math.max(1, opts.patches ?? 3);
      on.list = Array.from({ length: n }, (_, i) => ({ x: box.x + 6 + ((box.w - 22) * (i + 0.5)) / n + (Math.random() - 0.5) * 6, w: 12, h: 30 + Math.round(Math.random() * 20) }));
    }
    if (kind === 'rod') {
      const left = soul.x > box.x + box.w / 2;
      on.x = left ? box.x + 16 + Math.random() * 12 : box.x + box.w - 28 + Math.random() * 12;
      on.y = box.y + box.h - 18;
      on.taken = 0;
      on.cap = opts.cap ?? 12;
    }
    if (kind === 'logs') {
      const n = Math.max(1, opts.count ?? 3);
      on.list = [];
      for (let i = 0; i < n; i++) {
        // Spread across the box in rows, never on top of the shadow.
        for (let tries = 0; tries < 20; tries++) {
          const x = box.x + 4 + Math.random() * (box.w - 24);
          const y = box.y + 8 + ((box.h - 22) * (i + Math.random() * 0.6)) / n;
          if (Math.abs(x + 8 - soul.x) < 14 && Math.abs(y + 2 - soul.y) < 10) continue;
          on.list.push({ x, y, w: 16, h: 4 });
          break;
        }
      }
    }
    if (kind === 'globe') {
      const shrink = opts.shrink ?? 0.82;
      const w = Math.round(box.w * shrink);
      const h = Math.round(box.h * shrink);
      box.x += Math.round((box.w - w) / 2);
      box.y += Math.round((box.h - h) / 2);
      box.w = w;
      box.h = h;
      soul.x = Math.max(box.x + 4, Math.min(box.x + box.w - 4, soul.x));
      soul.y = Math.max(box.y + 4, Math.min(box.y + box.h - 4, soul.y));
    }
    scene.boxOn[kind] = on;
  }
}

export function enemyTurnEnd(scene) {
  scene.boxOn = {};
}

// Bell Note, BLOSSOM VEIL, SUDDEN FROST and SNOW GLOBE slow the bullets.
export function bulletSpeed(scene, value, { bullet }) {
  const on = scene.boxOn;
  if (!on || scene.phase !== 'dodge') return value;
  let scale = value;
  if (on.freeze && scene.dodgeTime < (on.freeze.seconds ?? 1) && plainBullet(bullet)) return 0;
  if (on.slow && scene.dodgeTime < (on.slow.seconds ?? 2)) scale *= on.slow.scale ?? 0.5;
  if (on.globe) scale *= on.globe.slow ?? 0.7;
  if (on.veil && plainBullet(bullet) && on.veil.list.some((p) => bullet.x > p.x - 1 && bullet.x < p.x + p.w + 1 && bullet.y < hud.BOX.y + p.h + 2)) scale *= 0.5;
  return scale;
}

export function dodgeUpdate(scene, { dt }) {
  const on = scene.boxOn;
  if (!on || !Object.keys(on).length) return;
  const soul = scene.soul;
  const fresh = [];
  for (const b of scene.bullets) {
    if (!plainBullet(b) || scene.boxSeen.has(b)) continue;
    scene.boxSeen.add(b);
    fresh.push(b);
  }
  for (const thing of Object.values(on)) thing.t += dt;
  // Fox Mask, SAWDUST: some never fire.
  if (on.thin) {
    for (const b of fresh) {
      if (on.thin.sneeze) {
        if (Math.random() >= (on.thin.share ?? 0.25)) continue;
        b.spent = true;
        const box = hud.BOX;
        if (b.x > box.x && b.x < box.x + box.w && b.y > box.y && b.y < box.y + box.h) for (let i = 0; i < 4; i++) scene.sparks.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 40, life: 0.4, color: '#e0c890' });
      } else {
        on.thin.carry += on.thin.share ?? 0.4;
        if (on.thin.carry >= 1) {
          on.thin.carry -= 1;
          b.spent = true;
        }
      }
    }
  }
  // TEA LEAVES: each new bullet holds still a moment, blinking, so you can see where it's going.
  if (on.trace) {
    for (const b of fresh) {
      if (b.spent || b.homing || !(b.vx || b.vy)) continue;
      b.warn = Math.max(b.warn ?? 0, b.age + (on.trace.seconds ?? 0.35));
      b.traced = true;
    }
  }
  // CURTAIN OF RAIN: they lose track of you.
  if (on.straighten) {
    for (const b of scene.bullets) if (plainBullet(b) && b.homing) b.homing = null;
    for (const b of fresh) {
      const speed = Math.hypot(b.vx, b.vy);
      if (!speed) continue;
      const toSoul = Math.atan2(soul.y - b.y, soul.x - b.x);
      const heading = Math.atan2(b.vy, b.vx);
      const off = Math.abs(((toSoul - heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (off > 0.2) continue;
      const turn = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.2);
      b.vx = Math.cos(heading + turn) * speed;
      b.vy = Math.sin(heading + turn) * speed;
    }
  }
  // Paper Swallow: round and round the shadow, catching what it touches.
  if (on.swallow && on.swallow.t < (on.swallow.seconds ?? 4)) {
    const s = on.swallow;
    s.angle += dt * 6.5;
    s.x = soul.x + Math.cos(s.angle) * 13;
    s.y = soul.y + Math.sin(s.angle) * 13;
    for (const b of scene.bullets) {
      if (!plainBullet(b) || b.spent || b.edgeDistance(s.x, s.y) > 4) continue;
      b.spent = true;
      s.caught++;
      for (let i = 0; i < 3; i++) scene.sparks.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 0.35, color: '#ffffff' });
    }
  }
  // DRAW FIRE: bullets near the umbrella bend into it.
  if (on.rod && on.rod.taken < on.rod.cap) {
    const r = on.rod;
    const tipY = r.y - 12;
    for (const b of scene.bullets) {
      if (!plainBullet(b) || b.spent || !b.active) continue;
      const dx = r.x - b.x;
      const dy = tipY - b.y;
      const d = Math.hypot(dx, dy);
      if (d < 5) {
        b.spent = true;
        r.taken++;
        r.flash = 0.15;
        for (let i = 0; i < 3; i++) scene.sparks.push({ x: r.x, y: tipY, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 70, life: 0.3, color: '#fff2a0' });
        if (r.taken >= r.cap) {
          sfx('zap');
          break;
        }
        continue;
      }
      if (d < 20) {
        const speed = Math.max(30, Math.hypot(b.vx, b.vy));
        const pull = Math.min(1, dt * 8 * (1 - d / 20) + 0.02);
        b.vx += ((dx / d) * speed - b.vx) * pull;
        b.vy += ((dy / d) * speed - b.vy) * pull;
        b.homing = null;
      }
    }
    r.flash = Math.max(0, (r.flash ?? 0) - dt);
  }
  // LOG WALL: bullets stop on the logs.
  if (on.logs) {
    for (const b of scene.bullets) {
      if (!plainBullet(b) || b.spent || !b.active) continue;
      for (const log of on.logs.list) {
        const r = b.r ?? 2;
        if (b.x + r < log.x || b.x - r > log.x + log.w || b.y + r < log.y || b.y - r > log.y + log.h) continue;
        b.spent = true;
        log.hit = 0.12;
        for (let i = 0; i < 2; i++) scene.sparks.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 50, life: 0.3, color: '#e0b888' });
        break;
      }
    }
    for (const log of on.logs.list) log.hit = Math.max(0, (log.hit ?? 0) - dt);
  }
}

// Under the bullets, in world pixels, clipped to the box.
export function drawBox(scene, { ctx }) {
  const on = scene.boxOn;
  if (!on || !Object.keys(on).length) return;
  const box = hud.BOX;
  const t = scene.time;
  // SUDDEN FROST: a pale rime over the box while it holds, frost at the corners.
  if (on.freeze && scene.dodgeTime < (on.freeze.seconds ?? 1)) {
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#d8f4ff';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 24; i++) {
      const cx = i % 2 ? box.x : box.x + box.w;
      const cy = i % 4 < 2 ? box.y : box.y + box.h;
      ctx.fillStyle = i % 3 ? '#bfe8ff' : '#ffffff';
      ctx.fillRect(Math.round(cx + (cx === box.x ? 1 : -1) * rand(on.freeze.seed, i) * 10), Math.round(cy + (cy === box.y ? 1 : -1) * rand(on.freeze.seed, i, 1) * 10), 1, 1);
    }
    // Rime on every bullet that's held.
    ctx.fillStyle = '#ffffff';
    for (const b of scene.bullets) if (plainBullet(b)) ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 4, 2, 1);
    ctx.globalAlpha = 1;
  }
  // SNOW GLOBE: the glass's shine and snow drifting about inside.
  if (on.globe) {
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 26; i++) {
      const x = box.x + ((rand(on.globe.seed, i) * box.w + Math.sin(t * 0.8 + i) * 6) % box.w + box.w) % box.w;
      const y = box.y + ((rand(on.globe.seed, i, 1) * box.h + t * (6 + rand(on.globe.seed, i, 2) * 8)) % box.h);
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.globalAlpha = 0.35;
    for (let k = 0; k < 10; k++) ctx.fillRect(box.x + 3 + k, box.y + 10 - Math.round(Math.sqrt(k) * 3), 1, 1);
    ctx.globalAlpha = 1;
  }
  // CURTAIN OF RAIN: fine rain falling right across it.
  if (on.straighten) {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#8fd0ff';
    for (let i = 0; i < 30; i++) {
      const x = box.x + rand(on.straighten.seed, i) * box.w;
      const y = box.y + ((rand(on.straighten.seed, i, 1) * box.h + t * 90) % box.h);
      ctx.fillRect(Math.round(x), Math.round(y), 1, 4);
    }
    ctx.globalAlpha = 1;
  }
  // BLOSSOM VEIL: a twig across the top, strings of petals hanging off it.
  if (on.veil) {
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(box.x, box.y + 1, box.w, 2);
    ctx.fillStyle = '#7a4f2a';
    ctx.fillRect(box.x, box.y + 1, box.w, 1);
    const pinks = ['#ffd6e4', '#ff9ec0', '#ffffff', '#ff7aa8'];
    for (const [k, p] of on.veil.list.entries()) {
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#ff9ec0';
      ctx.fillRect(Math.round(p.x), box.y + 3, p.w, p.h);
      ctx.globalAlpha = 1;
      for (let s = 0; s < 4; s++) {
        const sx = p.x + 1 + s * 3.4;
        for (let y = 4; y < p.h; y += 3) {
          ctx.fillStyle = pinks[(s + y + k) % 4];
          ctx.fillRect(Math.round(sx + Math.sin(t * 2 + y * 0.3 + s) * 1), box.y + y, 2, 2);
        }
      }
    }
  }
  // LOG WALL.
  if (on.logs) for (const log of on.logs.list) {
    drawLog(ctx, log.x + (log.hit ? 1 : 0), log.y, log.w, log.h);
  }
  // DRAW FIRE: her umbrella, point down in the floor, crackling as it takes the bullets.
  if (on.rod) {
    const r = on.rod;
    const { open, shut } = umbrellaSprites();
    const full = r.taken >= r.cap;
    const art = full ? shut : open;
    ctx.save();
    ctx.translate(Math.round(r.x), Math.round(r.y));
    ctx.scale(1, -1);
    ctx.drawImage(art, -Math.floor(art.width / 2), -art.height + 4, art.width, art.height);
    ctx.restore();
    if (!full) {
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 12);
      ctx.strokeStyle = '#fff2a0';
      ctx.beginPath();
      ctx.arc(r.x, r.y - 12, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (r.flash > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(r.x) - 1, Math.round(r.y) - 14, 3, 3);
      }
    }
    // How full it is: pips under it.
    for (let i = 0; i < r.cap; i++) {
      ctx.fillStyle = i < r.taken ? '#fff2a0' : '#3a3450';
      ctx.fillRect(Math.round(r.x - r.cap + i * 2), Math.round(r.y + 4), 1, 2);
    }
  }
  // TEA LEAVES: a dotted line ahead of each bullet that's still waiting.
  if (on.trace) {
    ctx.fillStyle = '#c8b878';
    for (const b of scene.bullets) {
      if (!b.traced || b.age >= b.warn) continue;
      const speed = Math.hypot(b.vx, b.vy) || 1;
      ctx.globalAlpha = 0.55;
      for (let d = 6; d < 60; d += 4) ctx.fillRect(Math.round(b.x + (b.vx / speed) * d), Math.round(b.y + (b.vy / speed) * d), 1, 1);
    }
    ctx.globalAlpha = 1;
  }
  // Paper Swallow (drawn over the rest; it flaps).
  if (on.swallow && on.swallow.t < (on.swallow.seconds ?? 4) && on.swallow.x !== undefined) {
    const s = on.swallow;
    const left = Math.sin(s.angle) > 0;
    const last = (on.swallow.seconds ?? 4) - s.t;
    ctx.globalAlpha = last < 0.5 ? last / 0.5 : 1;
    drawSwallow(ctx, s.x, s.y, Math.floor(t * 12) % 2, left, 1);
    ctx.globalAlpha = 1;
  }
}
