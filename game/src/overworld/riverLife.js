import { TILE_SIZE as T, SCREEN_WIDTH as SW, SCREEN_HEIGHT as SH } from '../config.js';
import { isRiverRoom } from './riverTiles.js';

// THE RIVER'S DRIFT (Chapter 7, area 4, draft 6 December 2026): what moves on the river's water in a river room
// (`town: 'river'`, riverTiles.js), drawn over the water each frame (under the ferry and everyone):
//
//  - petals riding the slow current, each turning a little and bobbing side to side as it goes, the way the
//    room's `riverDrift: { dir: 'right', speed: 5 }` says (the same as the tiles' streaks; 'right' and 5 pixels
//    a second if it doesn't say);
//  - where a current runs (a `flow` prop on the tile: the ferry's currents, riverFerry.js), its petals go the
//    current's way instead, quicker, so you can see which way the water will take you;
//  - now and then a ring spreading on the open water where a fish has come up.
//
// All of it is worked out from the scene's clock, so a still of a room comes out the same.

const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2'];
const PETAL_DEEP = '#d8709a';
const RING = '#b8e2f0';
const DIRS = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const CELL = 40;           // each petal drifts within a band this many pixels across...
const RUN = 120;           // ...over this far, then it's gone and another comes in behind
const CURRENT_SPEED = 16;  // pixels a second along a current
const RING_EVERY = 2.6;
// (draft, 8 Dec 2026) Petals that fall onto the water: a slot a cell, each lands, rings once, floats off with the
// drift and fades. LAND_CELL pixels a side, about one cell in three has one at any moment (light, never a carpet).
const LAND_CELL = 72;
const LAND_CYCLE = 12;
const LAND_FALL = 1.1;
// A log carried down the river: one a room, a lane of open water, in off one edge and out the other.
const LOG_LEN = 34;
const LOG_GAP = 14;        // seconds of empty river between one log leaving and the next coming in
const LOG_DARK = ['#3a2a22', '#4b372b', '#5a4434'];    // seconds between fish rings

function hash(a, b, salt = 0) {
  let h = (a * 374761393 + b * 668265263 + salt * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const OPEN = (c) => c === '~' || c === 'u';

export function makeRiverLife(scene) {
  if (!isRiverRoom(scene.room)) return null;
  return new RiverLife(scene);
}

export class RiverLife {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    const drift = scene.roomData?.riverDrift ?? {};
    this.dir = DIRS[drift.dir] ?? DIRS.right;
    this.dirName = DIRS[drift.dir] ? drift.dir : 'right';
    this.speed = drift.speed ?? 5;
  }

  petal(ctx, x, y, seed, size) {
    const c = PETAL[Math.floor(seed * 4) % 4];
    if (size < 2) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); return; }
    // Two shapes in turn as it turns on the water.
    ctx.fillStyle = c;
    if (Math.floor(seed * 8 + this.scene.time * 0.6) % 2) { ctx.fillRect(x, y, 2, 1); ctx.fillStyle = PETAL_DEEP; ctx.fillRect(x + 1, y + 1, 1, 1); }
    else { ctx.fillRect(x, y, 1, 2); ctx.fillStyle = PETAL[2]; ctx.fillRect(x, y, 1, 1); }
  }

  drawFloor(ctx) {
    const cam = this.scene.camera;
    const time = this.scene.time;
    const room = this.room;
    const [dx, dy] = this.dir;
    const x0 = Math.floor(cam.x / CELL) - 3;
    const y0 = Math.floor(cam.y / CELL) - 3;
    const x1 = Math.ceil((cam.x + SW) / CELL) + 3;
    const y1 = Math.ceil((cam.y + SH) / CELL) + 3;
    // The slow drift: two petals a cell, each starting somewhere along its run.
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        for (let k = 0; k < 2; k++) {
          const s = hash(cx, cy, 31 + k);
          if (s < 0.8) continue;
          const along = (s * RUN + time * this.speed) % RUN;
          const wob = Math.sin(time * 1.3 + s * 40) * 1.5;
          const bx = cx * CELL + hash(cx, cy, 41 + k) * CELL;
          const by = cy * CELL + hash(cx, cy, 51 + k) * CELL;
          const wx = Math.round(bx + dx * (along - RUN / 2) + (dy ? wob : 0));
          const wy = Math.round(by + dy * (along - RUN / 2) + (dx ? wob : 0));
          const tx = Math.floor(wx / T);
          const ty = Math.floor(wy / T);
          if (!OPEN(room.tileAt(tx, ty))) continue;
          // Where a current runs another way, it's that current's petals that show.
          const flow = room.flowAt?.(tx, ty);
          if (flow && flow !== this.dirName) continue;
          const size = along < RUN * 0.08 || along > RUN * 0.92 ? 1 : 2;
          this.petal(ctx, wx - Math.round(cam.x), wy - Math.round(cam.y), s, size);
        }
      }
    }
    // Along the currents: petals running quicker the current's way, two a tile.
    const tx0 = Math.max(0, Math.floor(cam.x / T) - 1);
    const ty0 = Math.max(0, Math.floor(cam.y / T) - 1);
    const tx1 = Math.min(room.width - 1, Math.ceil((cam.x + SW) / T) + 1);
    const ty1 = Math.min(room.height - 1, Math.ceil((cam.y + SH) / T) + 1);
    if (room.props?.some((p) => p.flow)) {
      for (let ty = ty0; ty <= ty1; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          const flow = room.flowAt?.(tx, ty);
          if (!flow || flow === this.dirName || !DIRS[flow]) continue;
          const [fx, fy] = DIRS[flow];
          for (let k = 0; k < 2; k++) {
            const s = hash(tx, ty, 61 + k);
            const along = (s * T + time * CURRENT_SPEED) % T;
            const side = 3 + hash(tx, ty, 71 + k) * 10;
            const wx = tx * T + (fx ? (fx > 0 ? along : T - along) : side);
            const wy = ty * T + (fy ? (fy > 0 ? along : T - along) : side);
            this.petal(ctx, Math.round(wx - cam.x), Math.round(wy - cam.y), s, along < 2 || along > T - 2 ? 1 : 2);
          }
        }
      }
    }
    this.drawLanding(ctx, cam, time, room);
    this.drawLog(ctx, cam, time, room);
    // A fish coming up: a ring spreading and fading on the open water.
    const slot = Math.floor(time / RING_EVERY);
    const age = time - slot * RING_EVERY;
    if (age < 1.4) {
      const rtx = tx0 + Math.floor(hash(slot, 3, 81) * (tx1 - tx0 + 1));
      const rty = ty0 + Math.floor(hash(slot, 5, 82) * (ty1 - ty0 + 1));
      if (room.tileAt(rtx, rty) === '~' && room.tileAt(rtx + 1, rty) === '~' && room.tileAt(rtx, rty + 1) === '~') {
        const r = 1 + age * 5;
        const cx = Math.round(rtx * T + 8 - cam.x);
        const cy = Math.round(rty * T + 8 - cam.y);
        ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
        ctx.fillStyle = RING;
        const rx = Math.round(r);
        const ry = Math.max(1, Math.round(r * 0.55));
        ctx.fillRect(cx - rx, cy, 1, 1); ctx.fillRect(cx + rx, cy, 1, 1);
        ctx.fillRect(cx - Math.round(rx * 0.6), cy - ry, Math.round(rx * 1.2) + 1, 1);
        ctx.fillRect(cx - Math.round(rx * 0.6), cy + ry, Math.round(rx * 1.2) + 1, 1);
        ctx.globalAlpha = 1;
      }
    }
  }

  // (draft, 8 Dec 2026) Falling petals touching down: fall, a tiny ring, then off with the river and fading.
  drawLanding(ctx, cam, time, room) {
    const [dx, dy] = this.dir;
    const x0 = Math.floor(cam.x / LAND_CELL) - 1;
    const y0 = Math.floor(cam.y / LAND_CELL) - 1;
    const x1 = Math.ceil((cam.x + SW) / LAND_CELL) + 1;
    const y1 = Math.ceil((cam.y + SH) / LAND_CELL) + 1;
    const sp = Math.max(5, this.speed);
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const s = hash(cx, cy, 91);
        if (s > 0.34) continue;
        const t = (time + hash(cx, cy, 92) * LAND_CYCLE) % LAND_CYCLE;
        const gen = Math.floor((time + hash(cx, cy, 92) * LAND_CYCLE) / LAND_CYCLE);
        // Where it lands: somewhere new each time round.
        const lx = cx * LAND_CELL + hash(cx + gen * 7, cy, 93) * LAND_CELL;
        const ly = cy * LAND_CELL + hash(cx, cy + gen * 5, 94) * LAND_CELL;
        if (room.tileAt(Math.floor(lx / T), Math.floor(ly / T)) !== '~') continue;
        let x = lx;
        let y = ly;
        let alpha = 1;
        const sx = () => Math.round(x - cam.x);
        const sy = () => Math.round(y - cam.y);
        if (t < LAND_FALL) {
          // Coming down, swaying, a petal in the air (nothing on the water yet).
          const k = t / LAND_FALL;
          y = ly - (1 - k) * 22;
          x = lx + Math.sin(k * 6 + s * 30) * 3;
          this.petal(ctx, sx(), sy(), s, 2);
          continue;
        }
        const w = t - LAND_FALL;
        if (w < 1.2) {
          // The touch: a ring, one pixel, spreading and gone.
          const r = 1 + Math.round(w * 4);
          ctx.globalAlpha = Math.max(0, 1 - w / 1.2) * 0.8;
          ctx.fillStyle = RING;
          const cxp = sx();
          const cyp = sy();
          ctx.fillRect(cxp - r, cyp, 1, 1); ctx.fillRect(cxp + r, cyp, 1, 1);
          ctx.fillRect(cxp - (r >> 1), cyp - 1, r + (r & 1), 1); ctx.fillRect(cxp - (r >> 1), cyp + 1, r + (r & 1), 1);
          ctx.globalAlpha = 1;
        }
        x = lx + dx * w * sp;
        y = ly + dy * w * sp;
        const life = LAND_CYCLE - LAND_FALL;
        alpha = Math.min(1, Math.max(0, (life - w) / 3));
        if (room.tileAt(Math.floor(x / T), Math.floor(y / T)) !== '~') continue;
        ctx.globalAlpha = alpha;
        this.petal(ctx, sx(), sy(), s, 2);
        ctx.globalAlpha = 1;
      }
    }
  }

  // (draft, 8 Dec 2026) A dark log rolling down the river: the open-water row with the most river is its lane; it
  // comes in off the upstream edge, turns as it goes (its bark ridges roll), drips at its ends, and leaves off the
  // downstream edge. Then, after a gap, another. Looks only: it's under everything and the ferry doesn't see it.
  drawLog(ctx, cam, time, room) {
    if (this.scene.roomData?.driftLog === false) return;
    if (this.logLane === undefined) {
      let best = -1;
      let bestN = 0;
      const horiz = this.dir[0] !== 0;
      const rows = horiz ? room.height : room.width;
      const cols = horiz ? room.width : room.height;
      for (let a = 0; a < rows; a++) {
        let n = 0;
        for (let b = 0; b < cols; b++) if (room.tileAt(horiz ? b : a, horiz ? a : b) === '~') n++;
        if (n > bestN) { bestN = n; best = a; }
      }
      this.logLane = bestN >= cols * 0.6 ? best : null;
    }
    if (this.logLane == null) return;
    const [dx, dy] = this.dir;
    const horiz = dx !== 0;
    const span = (horiz ? room.width : room.height) * T;
    const sp = Math.max(8, this.speed * 2);
    const run = (span + LOG_LEN * 2) / sp;
    const cycle = run + LOG_GAP;
    const gen = Math.floor(time / cycle);
    const w = time - gen * cycle;
    if (w > run) return;
    const along = (horiz ? (dx > 0 ? 1 : -1) : (dy > 0 ? 1 : -1)) > 0 ? -LOG_LEN + w * sp : span + LOG_LEN - w * sp;
    const lane = this.logLane * T + T / 2 + Math.round(Math.sin(time * 0.7) * 1.5) + (hash(gen, 1, 95) - 0.5) * 6;
    const roll = Math.floor(time * 5);
    for (let i = 0; i < LOG_LEN; i += 2) {
      const px = horiz ? along + i : lane;
      const py = horiz ? lane : along + i;
      if (room.tileAt(Math.floor(px / T), Math.floor(py / T)) !== '~') continue;
      const sx = Math.round(px - cam.x) - (horiz ? 0 : 3);
      const sy = Math.round(py - cam.y) - (horiz ? 3 : 0);
      const ridge = ((i >> 1) + roll) % 3 === 0;
      const taper = i < 3 || i > LOG_LEN - 5 ? 1 : 0;
      for (let k = taper; k < 6 - taper; k++) {
        // The bark turning: ridges slide across the log's width as it rolls.
        const lit = (k + (roll % 6)) % 6 < 2 ? 2 : (k + (roll % 6)) % 6 < 4 ? 1 : 0;
        ctx.fillStyle = ridge && k === (roll % 5) + taper ? LOG_DARK[0] : LOG_DARK[lit];
        if (horiz) ctx.fillRect(sx, sy + k, 2, 1); else ctx.fillRect(sx + k, sy, 1, 2);
      }
    }
    // A wet shadow line under it and the drips at the downstream end.
    const hx = horiz ? Math.round(along + (dx > 0 ? LOG_LEN : 0) - cam.x) : Math.round(lane - cam.x);
    const hy = horiz ? Math.round(lane - cam.y) : Math.round(along + (dy > 0 ? LOG_LEN : 0) - cam.y);
    ctx.fillStyle = RING;
    for (let d = 0; d < 3; d++) {
      const f = (time * 2 + d * 0.33) % 1;
      ctx.globalAlpha = 1 - f;
      ctx.fillRect(hx + (horiz ? (dx > 0 ? 1 : -2) : d - 1), hy + 4 + Math.round(f * 3), 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}
