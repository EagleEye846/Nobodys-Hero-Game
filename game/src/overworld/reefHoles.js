import { TILE_SIZE as T } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection } from '../engine/textLoader.js';
import { inParty } from '../characters/party.js';
import { heroHp, heroMaxHp, setHeroHp } from '../characters/progress.js';
import { VES } from './windGeyser.js';

// BREATHING BLOWHOLES (draft, 30 Nov 2026, A8): opt-in, only in a room with a `reefHoles` field (the Storm
// Reach's reef). Every other updraft and room is exactly as it was.
//
// A `gusts` entry may breathe: { x, y, to, breath: { every: 4, lasts: 0.6, at: 1.5, warn: 0.6 } }. It blows for
// `lasts` seconds every `every` seconds (`at`: where in the cycle its blow starts), and the spray builds in it for
// `warn` seconds before. Blowing, it throws you as any updraft does. Between blows it is drawing in: step on it
// then and it DRINKS you (you're spat out at `back`, a little HP gone, never the last of it).
// `awash`: single coral heads out in the cuts. Stand on them longer than `seconds` and the swell takes you off
// them, to `back` the same way (the foam climbs over the head as the time runs out).
// The clock stands still while words are up or a scene plays.
//
// Room field:
//   reefHoles: { back: { x, y }, share: 0.04, awash: { seconds: 1.6, tiles: [[x, y], ...] },
//                drunk: 'section', washed: 'section' }   // said (by Ves, if she's with you) the first time each way
// Play script (tools/preview.html): `breathwait:x,y` waits until the hole on that tile has just started blowing.

export function makeReefHoles(scene) {
  const cfg = scene.roomData.reefHoles;
  return cfg ? new ReefHoles(scene, cfg) : null;
}

class ReefHoles {
  constructor(scene, cfg) {
    this.scene = scene;
    this.cfg = cfg;
    this.t = 0;
    this.stand = 0;
    this.awash = new Set((cfg.awash?.tiles ?? []).map(([x, y]) => `${x},${y}`));
    const self = this;
    for (const u of scene.updrafts ?? []) {
      const spec = (scene.roomData.gusts ?? []).find((g) => g.x === u.tx && g.y === u.ty);
      if (!spec?.breath) continue;
      u.breath = spec.breath;
      Object.defineProperty(u, 'isOn', { get: () => self.blowing(u.breath), configurable: true });
      const draw = u.draw.bind(u);
      u.draw = (ctx, camera, time = performance.now() / 1000) => self.drawHole(u, draw, ctx, camera, time);
    }
  }

  phase(b) {
    return ((((this.t - (b.at ?? 0)) % b.every) + b.every) % b.every);
  }

  blowing(b) {
    return this.phase(b) < b.lasts;
  }

  // 0 to 1 as the spray builds before a blow.
  warming(b) {
    const warn = b.warn ?? 0.6;
    const p = this.phase(b);
    return p > b.every - warn ? (p - (b.every - warn)) / warn : 0;
  }

  // The hole on this tile, if it breathes.
  holeAt(tx, ty) {
    return (this.scene.updrafts ?? []).find((u) => u.breath && u.covers(tx, ty)) ?? null;
  }

  update(dt) {
    const s = this.scene;
    if (s.cutscene || s.textbox?.isOpen || s.caught || s.doorway) return;
    this.t += dt;
    if (s.hop || s.player.isAirborne || s.ride || s.climb) {
      this.stand = 0;
      return;
    }
    const [tx, ty] = s.player.tilePosition();
    const hole = this.holeAt(tx, ty);
    if (hole && !this.blowing(hole.breath)) {
      this.sendBack('drunk');
      return;
    }
    if (this.awash.has(`${tx},${ty}`)) {
      this.stand += dt;
      if (this.stand >= (this.cfg.awash?.seconds ?? 1.6)) this.sendBack('washed');
    } else this.stand = 0;
  }

  // Spat out (or washed off) at `back`, everyone together, a little HP gone.
  sendBack(kind) {
    const s = this.scene;
    const at = this.cfg.back;
    s.rejoin?.();
    s.player.x = at.x * T + T / 2;
    s.player.y = (at.y + 1) * T;
    s.player.ground = s.room.raiseAt(at.x, at.y);
    s.player.z = 0;
    s.unstick?.();
    for (const f of s.followers ?? []) f.warpTo(s.player.x, s.player.y);
    this.stand = 0;
    s.lampFade = 0.6;
    sfx('splash');
    s.shakeCamera?.(3, 0.4);
    const before = heroHp();
    setHeroHp(Math.max(1, before - Math.max(2, Math.round(heroMaxHp() * (this.cfg.share ?? 0.04)))));
    this.sentBack = (this.sentBack ?? 0) + 1;
    const section = this.cfg[kind];
    if (!section) return;
    const key = `${s.roomData.id}:reef_${kind}`;
    WORLD_STATE.read ??= [];
    if (WORLD_STATE.read.includes(key)) return;
    WORLD_STATE.read.push(key);
    s.textbox.open(textSection(s.roomData.textFile, section), inParty(VES) ? VES : null);
  }

  // Blowing: the column as any updraft. Drawing in: a black mouth in the coral with the sea working in it, and
  // the spray building up out of it in the last moments before a blow.
  drawHole(u, draw, ctx, camera, time) {
    const b = u.breath;
    if (this.blowing(b)) {
      const p = this.phase(b);
      const k = Math.max(0.35, Math.min(1, p / 0.12, (b.lasts - p) / 0.12));
      draw(ctx, camera, time, 0.5 * k);
      return;
    }
    const cx = Math.round(u.x - camera.x);
    const base = Math.round(u.y - camera.y);
    const w = this.warming(b);
    for (let dy = -3; dy <= 3; dy++) {
      const half = Math.round(7 * Math.sqrt(1 - (dy * dy) / 12.25));
      ctx.fillStyle = `rgba(4, 16, 20, ${Math.abs(dy) >= 3 ? 0.45 : 0.8})`;
      ctx.fillRect(cx - half, base + dy - 1, half * 2, 1);
    }
    // The sea sucking round its rim.
    for (let i = 0; i < 10; i++) {
      const a = -time * 2.4 + (i / 10) * Math.PI * 2;
      ctx.fillStyle = `rgba(200, 236, 228, ${(0.25 + 0.5 * w).toFixed(3)})`;
      ctx.fillRect(Math.round(cx + Math.cos(a) * (5 + w * 3)), Math.round(base - 1 + Math.sin(a) * 2), 1, 1);
    }
    // Spray climbing as the next blow comes.
    if (w > 0) {
      for (let i = 0; i < 8; i++) {
        const up = ((time * 3 + i * 0.37) % 1) * 18 * w;
        ctx.fillStyle = `rgba(236, 250, 246, ${(0.8 * w * (1 - up / 20)).toFixed(3)})`;
        ctx.fillRect(Math.round(cx + Math.sin(i * 2.1 + time * 5) * 4), Math.round(base - 2 - up), 1, 2);
      }
    }
  }

  // The swell climbing over a head as your time on it runs out (drawn over the floor, under people).
  drawAwash(ctx, camera) {
    if (!this.stand) return;
    const s = this.scene;
    const [tx, ty] = s.player.tilePosition();
    if (!this.awash.has(`${tx},${ty}`)) return;
    const k = Math.min(1, this.stand / (this.cfg.awash?.seconds ?? 1.6));
    for (const key of this.awash) {
      const [x, y] = key.split(',').map(Number);
      if (Math.abs(x - tx) + Math.abs(y - ty) > 2) continue;
      ctx.fillStyle = `rgba(190, 232, 222, ${(0.15 + 0.45 * k).toFixed(3)})`;
      const h = Math.round(16 * k);
      ctx.fillRect(Math.round(x * T - camera.x), Math.round((y + 1) * T - h - camera.y), T, h);
    }
  }

  describe() {
    const holes = (this.scene.updrafts ?? []).filter((u) => u.breath).map((u) => `${u.tx},${u.ty}:${this.blowing(u.breath) ? 'BLOW' : 'in'}`);
    return `reef t ${this.t.toFixed(2)} ${holes.join(' ')} stand ${this.stand.toFixed(2)} sentBack ${this.sentBack ?? 0}`;
  }
}
