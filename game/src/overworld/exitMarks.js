// Exit marks (15 Dec 2026, Patrick: "some exits are just a big slab and then a random part is an exit, you gotta
// slam against every surface. Make it more obvious in a nice way"). Where a way out isn't plain to see, a worn
// footpath leads into it: trodden earth and a few stepping stones, part of the ground (16 Dec 2026: the drifting
// arrows and light line were dropped, Patrick wanted something in the world, "like pathways").
//
// Which ways out get them (worked out once per room, from its doors):
//   a door on the room's edge, when that edge has other ground you can walk on that ISN'T the way out;
//   a door inside the room on plain ground (not a doorway tile `D` and not stairs `s`), which nothing marks.
// Never: a way into a secret room (a room id ending _s1, _s2...), a door with `secret: true` or `mark: false`,
// or a door that isn't open yet (`after` / `until`, the same rules as checkDoors).

import { TILE_SIZE as T } from '../config.js';
import { TILES } from './tileset.js';
import { WORLD_STATE } from '../state/saveGame.js';

const SECRET = /_s\d+$/;

function walkable(room, x, y) {
  const c = room.tiles[y]?.[x];
  return Boolean(c && TILES[c] && !TILES[c].solid);
}

export function makeExitMarks(scene) {
  const room = scene.roomData;
  if (!room?.tiles || room.exitMarks === false) return null;
  const H = room.tiles.length;
  const W = room.tiles[0].length;
  const doors = room.doors ?? [];
  const isDoor = (x, y) => doors.some((o) => x >= o.x && x < o.x + (o.w ?? 1) && y >= o.y && y < o.y + (o.h ?? 1));
  const marks = [];
  for (const d of doors) {
    if (d.secret || d.mark === false || SECRET.test(d.to ?? '')) continue;
    const w = d.w ?? 1;
    const h = d.h ?? 1;
    const edge = d.x <= 0 ? 'W' : d.y <= 0 ? 'N' : d.x + w >= W ? 'E' : d.y + h >= H ? 'S' : null;
    let dir = null;
    if (edge) {
      let others = 0;
      if (edge === 'W' || edge === 'E') {
        const x = edge === 'W' ? 0 : W - 1;
        for (let y = 0; y < H; y++) if (walkable(room, x, y) && !isDoor(x, y)) others++;
      } else {
        const y = edge === 'N' ? 0 : H - 1;
        for (let x = 0; x < W; x++) if (walkable(room, x, y) && !isDoor(x, y)) others++;
      }
      if (!others) continue;
      dir = { W: [-1, 0], E: [1, 0], N: [0, -1], S: [0, 1] }[edge];
    } else {
      const under = [];
      for (let y = d.y; y < d.y + h; y++) for (let x = d.x; x < d.x + w; x++) under.push(room.tiles[y]?.[x]);
      if (under.some((c) => c === 'D' || c === 's')) continue;
      // Point at whichever side of it you can't walk on: that's the way the door goes.
      const sides = [[0, -1], [0, 1], [-1, 0], [1, 0]];
      dir = sides.find(([dx, dy]) => {
        const sx = dx > 0 ? d.x + w : dx < 0 ? d.x - 1 : d.x;
        const sy = dy > 0 ? d.y + h : dy < 0 ? d.y - 1 : d.y;
        return !walkable(room, sx, sy);
      }) ?? null;
      if (!dir) continue;
    }
    marks.push({ door: d, dir, x: d.x * T, y: d.y * T, w: w * T, h: h * T });
  }
  if (!marks.length) return null;
  return new ExitMarks(scene, marks);
}

class ExitMarks {
  constructor(scene, marks) {
    this.scene = scene;
    this.marks = marks;
    this.cache = new Map();
  }

  open(d) {
    const seen = WORLD_STATE.seenScenes ?? [];
    return (!d.after || [d.after].flat().some((id) => seen.includes(id))) && (!d.until || ![d.until].flat().some((id) => seen.includes(id)));
  }

  // A worn footpath into the way out, painted once per mark onto its own little canvas (16 Dec 2026, Patrick: "I
  // don't like the arrows on the ground, it ruins the aesthetic. Can we have a diegetic way, like pathways"). Bare
  // trodden earth, thickest at the exit and thinning into the room over about five tiles, with a few flat stepping
  // stones and pebbles; only over ground you can walk on. Part of the ground: always there, no glow, no motion.
  path(m) {
    if (this.cache.has(m)) return this.cache.get(m);
    const room = this.scene.roomData;
    const [dx, dy] = m.dir;
    const LEN = 5;
    const across = dx ? m.h / T : m.w / T;
    // The band, in tiles: from the exit inward (against dir), as wide as the way out.
    const x0 = dx > 0 ? m.x / T + m.w / T - LEN : dx < 0 ? m.x / T : m.x / T;
    const y0 = dy > 0 ? m.y / T + m.h / T - LEN : dy < 0 ? m.y / T : m.y / T;
    const wT = dx ? LEN : across;
    const hT = dy ? LEN : across;
    const c = document.createElement('canvas');
    c.width = wT * T;
    c.height = hT * T;
    const g = c.getContext('2d');
    let seed = (m.x * 73856093) ^ (m.y * 19349663) ^ 0x5bd1e995;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const half = (across * T) / 2;
    for (let py = 0; py < c.height; py += 2) {
      for (let px = 0; px < c.width; px += 2) {
        const tx = Math.floor(x0 + px / T);
        const ty = Math.floor(y0 + py / T);
        if (!walkable(room, tx, ty) && !(room.doors ?? []).some((o) => tx >= o.x && tx < o.x + (o.w ?? 1) && ty >= o.y && ty < o.y + (o.h ?? 1))) continue;
        // How far in from the exit (0 at it, 1 at the far end) and how far off the middle of the band.
        const along = dx > 0 ? 1 - px / c.width : dx < 0 ? px / c.width : dy > 0 ? 1 - py / c.height : py / c.height;
        const off = Math.abs((dx ? py : px) - half) / half;
        // The trodden middle narrows as it goes in; ragged edges.
        const width = 0.78 - along * 0.42 + (rnd() - 0.5) * 0.22;
        if (off > width) continue;
        const strength = (1 - along) ** 1.2 * (1 - (off / width) ** 3);
        if (rnd() > 0.35 + strength * 0.65) continue;
        g.fillStyle = `rgba(104, 74, 46, ${(0.16 + 0.34 * strength).toFixed(3)})`;
        g.fillRect(px, py, 2, 2);
        if (rnd() < 0.05 * strength) { g.fillStyle = 'rgba(236, 220, 190, 0.55)'; g.fillRect(px, py, 1, 1); }
      }
    }
    // Flat stepping stones along the middle, close together at the exit, further apart going in.
    for (let i = 0; i < 4; i++) {
      const along = 0.08 + i * 0.22 + (rnd() - 0.5) * 0.06;
      const side = (rnd() - 0.5) * 0.5 * half;
      const ax = dx ? (dx > 0 ? (1 - along) * c.width : along * c.width) : half + side;
      const ay = dy ? (dy > 0 ? (1 - along) * c.height : along * c.height) : half + side;
      const sx = Math.round(ax - 3);
      const sy = Math.round(ay - 2);
      if (!walkable(room, Math.floor(x0 + ax / T), Math.floor(y0 + ay / T))) continue;
      const fade = 1 - along * 0.8;
      g.globalAlpha = fade;
      g.fillStyle = 'rgba(40, 30, 26, 0.45)';
      g.fillRect(sx + 1, sy + 4, 6, 1);
      g.fillStyle = '#a89a86';
      g.fillRect(sx + 1, sy, 5, 4);
      g.fillRect(sx, sy + 1, 7, 2);
      g.fillStyle = '#c8bca8';
      g.fillRect(sx + 1, sy + 1, 3, 1);
      g.globalAlpha = 1;
    }
    const out = { canvas: c, x: x0 * T, y: y0 * T };
    this.cache.set(m, out);
    return out;
  }

  drawFloor(ctx) {
    const cam = this.scene.camera;
    for (const m of this.marks) {
      if (!this.open(m.door)) continue;
      const p = this.path(m);
      ctx.drawImage(p.canvas, Math.round(p.x - cam.x), Math.round(p.y - cam.y));
    }
  }
}
