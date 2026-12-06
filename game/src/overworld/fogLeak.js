import { TILE_SIZE as T } from '../config.js';
import { hash } from '../engine/noise.js';

// FOG LEAKING THROUGH A DOOR (draft, 29 Nov 2026). The rooms beside the Whiteout (the High Downs' fog-bound
// down) show what's coming: fog spilling out of the way in, rolling a few tiles into the room along the
// ground and thinning to nothing. Drawn over everyone; it changes nothing about how a room plays.
//
// On a room: `fogLeak: [{ x, y, h, dir, reach }]`: the door's tile (`x`, `y`, `h` tiles tall, as its door),
// `dir` the way the fog rolls into the room ('left' from an east door, 'right' from a west one, 'up', 'down'),
// `reach` how many tiles it gets before it's gone (6 if left out).

const PUFFS = 40;
const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

class FogLeak {
  constructor(scene, leaks) {
    this.scene = scene;
    this.leaks = leaks.map((leak) => ({ ...leak, h: leak.h ?? 1, reach: leak.reach ?? 6, dir: DIRS[leak.dir] ?? DIRS.left }));
    this.t = 0;
  }

  update(dt) {
    this.t += dt;
  }

  drawOver(ctx) {
    const cam = this.scene.camera;
    const t = this.t;
    ctx.save();
    for (const leak of this.leaks) {
      const [dx, dy] = leak.dir;
      // The door's middle, on its own edge.
      const ox = (leak.x + 0.5) * T - dx * T * 0.5 - cam.x;
      const oy = (leak.y + leak.h / 2) * T - dy * T * 0.5 - cam.y;
      const span = leak.h * T;
      // A pale wall of it right in the doorway.
      const mouth = ctx.createRadialGradient(ox, oy, 2, ox, oy, span * 1.1);
      mouth.addColorStop(0, 'rgba(240, 243, 242, 0.8)');
      mouth.addColorStop(1, 'rgba(226, 230, 228, 0)');
      ctx.fillStyle = mouth;
      ctx.fillRect(ox - span * 1.2, oy - span * 1.2, span * 2.4, span * 2.4);
      // Puffs rolling out, each on its own loop: born in the doorway, drifting in and spreading, thinning away.
      for (let i = 0; i < PUFFS; i++) {
        const speed = 0.11 + hash(i * 7.1 + leak.x) * 0.08;
        const life = (t * speed + hash(i * 3.3 + leak.y)) % 1;
        const along = life * leak.reach * T;
        const side = (hash(i * 5.7) - 0.5) * span * (0.8 + life * 1.6) + Math.sin(t * 0.6 + i) * 3 * life;
        const px = ox + dx * along + (dx === 0 ? side : 0);
        const py = oy + dy * along + (dy === 0 ? side : 0) + Math.sin(t * 0.8 + i * 1.7) * 1.5;
        const r = 7 + life * 18 + hash(i * 1.3) * 6;
        const a = 0.55 * Math.sin(Math.PI * Math.min(1, life * 1.15)) * (1 - life * 0.6);
        if (a <= 0.01) continue;
        const g = ctx.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, `rgba(244, 246, 245, ${a.toFixed(3)})`);
        g.addColorStop(1, 'rgba(232, 236, 234, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
      }
    }
    ctx.restore();
  }
}

export function makeFogLeak(scene) {
  const leaks = scene.roomData.fogLeak;
  return leaks?.length ? new FogLeak(scene, leaks) : null;
}
