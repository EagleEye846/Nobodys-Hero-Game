import { TILE_SIZE as T } from '../config.js';
import { sfx } from '../audio/music.js';

// FROZEN PETALS (chapter 7, the River Road's orchards, draft 11 December 2026): the cold has caught some of the
// falling blossom in mid-air. Little clumps of petals hang still at head height, rimed blue-white at the edges, and
// when any of you walks through one they shiver and tinkle like glass, then settle back where they were.
//
// A room lists them in `frozenPetals: [{ x, y, n }]` (tiles: the clump hangs over that tile; `n` petals, default 7).
// Nothing blocks: they're only the air, frozen.

const PINK = ['#ffc2d8', '#f9a0c4', '#ffe0ec', '#f7b4cf'];
const RIME = '#e8f4ff';
const EDGE = '#9cc4e4';

function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class FrozenPetals {
  constructor(scene, list) {
    this.scene = scene;
    this.quiet = 0;
    this.clumps = list.map(({ x, y, n = 7 }, i) => {
      const r = seeded(x * 131 + y * 17 + i);
      const petals = [];
      for (let k = 0; k < n; k++) petals.push({ dx: Math.round((r() - 0.5) * 18), dy: -6 - Math.round(r() * 18), ph: r() * 6.28, col: PINK[k % 4], flip: r() < 0.5 });
      return { x: (x + 0.5) * T, y: (y + 1) * T - 2, petals, shake: 0, inside: false };
    });
  }

  update(dt) {
    const scene = this.scene;
    const bodies = [scene.player, ...(scene.followers ?? []).filter((f) => !f.hidden), ...(scene.others ?? [])];
    this.quiet = Math.max(0, this.quiet - dt);
    for (const c of this.clumps) {
      const near = bodies.some((b) => b && Math.abs(b.x - c.x) < 10 && Math.abs(b.y - c.y) < 9);
      if (near && !c.inside) {
        c.shake = 1;
        if (this.quiet <= 0) { sfx('shimmer'); this.quiet = 0.25; }
      }
      c.inside = near;
      c.shake = Math.max(0, c.shake - dt * 1.1);
    }
  }

  draw(ctx) {
    const cam = this.scene.camera;
    const t = this.scene.time;
    for (const c of this.clumps) {
      const cx = c.x - cam.x;
      const cy = c.y - cam.y;
      if (cx < -20 || cx > 340 || cy < -10 || cy > 270) continue;
      for (const p of c.petals) {
        const s = c.shake * c.shake;
        const x = Math.round(cx + p.dx + Math.sin(t * 38 + p.ph) * 2 * s);
        const y = Math.round(cy + p.dy + Math.sin(t * 0.9 + p.ph) * 0.5 + Math.sin(t * 31 + p.ph) * s);
        // A petal held flat in the air: rimed blue at the edge, pink inside, a white glint on top.
        ctx.fillStyle = EDGE;
        ctx.fillRect(x - 1, y - 1, 4, 3);
        ctx.fillStyle = p.col;
        ctx.fillRect(x, y, 2, 1);
        ctx.fillStyle = RIME;
        ctx.fillRect(p.flip ? x + 1 : x, y - 1, 2, 1);
        if (Math.floor(t * 1.7 + p.ph * 3) % 9 === 0 || s > 0.2) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + (p.flip ? 2 : -1), y - 2, 1, 1);
        }
      }
    }
  }
}

export function makeFrozenPetals(scene) {
  const list = scene.roomData.frozenPetals;
  return list?.length ? new FrozenPetals(scene, list) : null;
}
