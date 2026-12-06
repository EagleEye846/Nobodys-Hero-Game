import { TILE_SIZE as T } from '../config.js';

// (draft, 2026-11-22) THE SEA RUNNING THROUGH THE HALLS, at the end of chapter 5 (the_crank and
// the_light_answers in tideHeldFinale.js). Switched on through the sea's effects (tideFx.js) by a
// scene's `stage` step:
//
//   { fx: { hallFlood: { id: 'door', from: [{ x: 1, y: 2 }], front: 3, seconds: 0.8 } } }
//         water coming in from those floor tiles and spreading tile by tile over the room's
//         walkable floor (never the walls), out and round corners and down the flights. `front`
//         is how far it has got (in tiles, walked along the floor from `from`); with `seconds` it
//         runs there, without it it is there at once. `speed` (tiles a second) keeps it coming
//         instead. Later steps with the same `id` move it on: { id: 'door', front: 20, seconds: 3 }.
//     area: { x, y, w, h }   only this box of the room gets wet (tiles; the whole room without it).
//     mouth: { x, y, w, h }  where it comes out of the wall (a doorway): a gush of white water there.
//     falls: [{ x, y, w }]   where it goes over an edge (the top of a flight): spray thrown up.
//     wade: ['player', 'ves'] whoever runs through it kicks up spray.
//     depth: 1               how heavy it looks (0.4: a thin sheet over the flags; 1: the sea).
//     rate: 1                how hard it runs (streaks and foam); 0.1 with `seconds`: settling to a bob.
//     power: 1               0 with `seconds` drains it away.
//   { fx: { hallFlood: { id: 'door', off: true } } }   that one gone; `hallFlood: null` all of them.
//   { fx: { pane: { at: { x: 21, y: 1 }, smash: true } } }
//         the slit window in that wall tile smashed out: glass flying, the storm showing through
//         the hole, rain and spray blowing in. `pane: null` puts it back.
//
// How it sits: drawn on the floor under everyone and every standing prop (over the flat things
// lying on the floor: they go under the water), clipped to the floor tiles, so the walls stay dry.
// The look is two small baked pictures of moving water (one for running across the view, one for
// running up or down it), each tile showing its piece of them slid along the way the water runs
// there; nothing is read back off the screen and nothing is worked out pixel by pixel each frame.

function noise(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
// Soft cloudy noise that repeats every `px` by `py` lattice cells (so the baked pictures tile).
function cloudWrap(x, y, px, py) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const at = (i, j) => noise((((i % px) + px) % px) * 57.3 + (((j % py) + py) % py) * 113.9);
  const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * sx;
  const bottom = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * sx;
  return top + (bottom - top) * sy;
}
function cloud(x, y) {
  return cloudWrap(x, y, 9973, 9973);
}
const ease = (k) => k * k * (3 - 2 * k);
const tween = (from, to, seconds) => ({ from, to, t: 0, seconds: seconds ?? 0 });
const now = (tw) => (!tw ? 0 : !tw.seconds || tw.t >= tw.seconds ? tw.to : tw.from + (tw.to - tw.from) * ease(tw.t / tw.seconds));
const mod = (a, n) => ((a % n) + n) % n;

// The same water as the sea out of the tower door (doorSurge.js), a shade darker indoors.
const DARK = [8, 36, 38];
const DEEP = [16, 62, 60];
const BODY = [34, 108, 98];
const THIN = [78, 156, 140];
const LIGHT = [160, 224, 204];
const FOAM = [236, 252, 244];
const rgb = (c) => `rgb(${c.map(Math.round).join(',')})`;
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// --- The baked pictures: S px square, painted twice each way so any 16 px piece can be cut out. ---
const S = 64;
let TEX = null;
function bake() {
  const make = (paint) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: S * 2, height: S * 2 });
    const g = canvas.getContext('2d');
    const image = g.createImageData(S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const [r, gg, b, a] = paint(x, y);
        const i = (y * S + x) * 4;
        image.data[i] = r;
        image.data[i + 1] = gg;
        image.data[i + 2] = b;
        image.data[i + 3] = a;
      }
    }
    for (const [ox, oy] of [[0, 0], [S, 0], [0, S], [S, S]]) g.putImageData(image, ox, oy);
    return canvas;
  };
  // `u` runs along the flow, `w` across it.
  const body = (u, w) => {
    const m = cloudWrap(u / 16, w / 8, S / 16, S / 8);
    const swell = cloudWrap(u / 32, w / 16, S / 32, S / 16);
    const level = 0.55 * m + 0.45 * swell;
    let c = level < 0.36 ? mix(DEEP, BODY, 0.15) : level < 0.52 ? mix(DEEP, BODY, 0.55) : level < 0.72 ? BODY : mix(BODY, THIN, 0.45);
    // Streaks: thin light lines running along the flow, each row its own length and place.
    const n = noise(w * 3.7 + 11);
    if (n > 0.42 && mod(u + n * 64, S) < 3 + n * 9) c = mix(c, LIGHT, 0.45 + 0.2 * n);
    return [...c.map(Math.round), 255];
  };
  // The foam carried along on top: clumps drawn out along the flow, lace round them, flecks.
  const foam = (u, w) => {
    const f = cloudWrap(u / 16, w / 2, S / 16, S / 2);
    if (f > 0.81) return [...FOAM, 215];
    if (f > 0.76) return [...LIGHT, 110];
    if (noise(u * 13.1 + w * 71.7) > 0.985) return [...FOAM, 230];
    return [0, 0, 0, 0];
  };
  TEX = {
    bodyH: make((x, y) => body(x, y)),
    bodyV: make((x, y) => body(y, x)),
    foamH: make((x, y) => foam(x, y)),
    foamV: make((x, y) => foam(y, x)),
  };
  return TEX;
}

// A table of noise for the churning foam (looked up, not worked out, each frame).
const CHURN = Float32Array.from({ length: 1024 }, (_, i) => noise(i * 1.37 + 5));

// Cells: each tile is split into 8 by 8 cells of 2 px, for the ragged front.
const CELL = 2;
const CELLS = T / CELL;
const FOAMW = 0.42;
const WOB = 0.16;

class Flood {
  constructor(spec) {
    this.from = spec.from ?? [];
    this.area = spec.area ?? null;
    this.mouth = spec.mouth ?? null;
    this.falls = spec.falls ?? [];
    this.wade = spec.wade ?? [];
    this.depth = spec.depth ?? 1;
    this.front = 0;
    this.go = null;
    this.speed = 0;
    this.power = tween(1, 1, 0);
    this.rate = tween(1, 1, 0);
    this.scroll = 0;
    this.time = 0;
    this.built = null;
    this.last = new Map();
  }

  set(spec) {
    if (spec.area !== undefined) this.area = spec.area;
    if (spec.mouth !== undefined) this.mouth = spec.mouth;
    if (spec.falls !== undefined) this.falls = spec.falls;
    if (spec.wade !== undefined) this.wade = spec.wade;
    if (spec.depth !== undefined) this.depth = spec.depth;
    if (spec.from !== undefined) { this.from = spec.from; this.built = null; }
    if (spec.speed !== undefined) this.speed = spec.speed;
    if (spec.front !== undefined) {
      if (spec.seconds && spec.front > this.front) this.go = { from: this.front, to: spec.front, t: 0, seconds: spec.seconds };
      else { this.front = spec.front; this.go = null; }
    }
    if (spec.power !== undefined) this.power = tween(now(this.power), spec.power, spec.seconds);
    if (spec.rate !== undefined) this.rate = tween(now(this.rate), spec.rate, spec.seconds);
  }

  // The floor worked out once: how far each tile is from where the water comes in, walking the
  // floor (round corners, not through walls), which way the water runs over it, and its cells.
  build(room) {
    const W = room.width;
    const H = room.height;
    const a = this.area ?? { x: 0, y: 0, w: W, h: H };
    const inside = (x, y) => x >= a.x && y >= a.y && x < a.x + a.w && y < a.y + a.h && x >= 0 && y >= 0 && x < W && y < H;
    const floor = (x, y) => inside(x, y) && !room.isSolidTile(x, y);
    const dist = new Float32Array(W * H).fill(Infinity);
    const queue = [];
    for (const s of this.from) {
      if (!floor(s.x, s.y)) continue;
      dist[s.y * W + s.x] = 0;
      queue.push(s.y * W + s.x);
    }
    // (Few enough tiles that a plain relaxing queue does it; diagonals only past open corners.)
    const steps = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
    while (queue.length) {
      const i = queue.shift();
      const x = i % W;
      const y = (i - x) / W;
      for (const [dx, dy, cost] of steps) {
        const nx = x + dx;
        const ny = y + dy;
        if (!floor(nx, ny)) continue;
        if (dx && dy && (!floor(x + dx, y) || !floor(x, y + dy))) continue;
        const j = ny * W + nx;
        if (dist[i] + cost < dist[j] - 1e-4) {
          dist[j] = dist[i] + cost;
          queue.push(j);
        }
      }
    }
    const d = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? dist[y * W + x] : Infinity);
    const tiles = [];
    let far = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const here = d(x, y);
        if (!Number.isFinite(here)) continue;
        far = Math.max(far, here);
        // Which way it runs: down the slope of the distance (to the neighbour further on).
        const side = (v) => (Number.isFinite(v) ? v : here);
        const gx = side(d(x + 1, y)) - side(d(x - 1, y));
        const gy = side(d(x, y + 1)) - side(d(x, y - 1));
        const across = Math.abs(gx) >= Math.abs(gy);
        const sign = (across ? gx : gy) < 0 ? -1 : 1;
        // Walls round it: a lap of foam along those edges.
        const edges = (room.isSolidTile(x, y - 1) ? 1 : 0) | (room.isSolidTile(x, y + 1) ? 2 : 0) | (room.isSolidTile(x - 1, y) ? 4 : 0) | (room.isSolidTile(x + 1, y) ? 8 : 0);
        // The cells: each one's distance smoothed from the tile centres round it, plus a ragged
        // offset (in lobes, not salt and pepper) and a phase for the front's wobble.
        const cells = new Float32Array(CELLS * CELLS);
        const phase = new Float32Array(CELLS * CELLS);
        let lo = Infinity;
        let hi = -Infinity;
        for (let cy = 0; cy < CELLS; cy++) {
          for (let cx = 0; cx < CELLS; cx++) {
            const px = x * T + cx * CELL + CELL / 2;
            const py = y * T + cy * CELL + CELL / 2;
            const u = px / T - 0.5;
            const v = py / T - 0.5;
            const u0 = Math.floor(u);
            const v0 = Math.floor(v);
            const fu = u - u0;
            const fv = v - v0;
            let sum = 0;
            let weight = 0;
            for (const [ox, oy, wgt] of [[0, 0, (1 - fu) * (1 - fv)], [1, 0, fu * (1 - fv)], [0, 1, (1 - fu) * fv], [1, 1, fu * fv]]) {
              const val = d(u0 + ox, v0 + oy);
              if (!Number.isFinite(val) || wgt <= 0) continue;
              sum += val * wgt;
              weight += wgt;
            }
            const gxl = x * CELLS + cx;
            const gyl = y * CELLS + cy;
            const value = (weight > 0 ? sum / weight : here) + (cloud(gxl * 0.3, gyl * 0.3) - 0.5) * 0.7;
            const k = cy * CELLS + cx;
            cells[k] = value;
            phase[k] = cloud(gxl * 0.18 + 50, gyl * 0.18) * Math.PI * 4;
            lo = Math.min(lo, value);
            hi = Math.max(hi, value);
          }
        }
        tiles.push({ x, y, d: here, across, sign, edges, cells, phase, lo, hi, i: tiles.length });
      }
    }
    this.built = { tiles, far, W, H, dist };
  }

  // How far in the water is at a tile (Infinity: never gets there).
  distAt(tx, ty) {
    const b = this.built;
    if (!b || tx < 0 || ty < 0 || tx >= b.W || ty >= b.H) return Infinity;
    return b.dist[ty * b.W + tx];
  }

  update(dt, room, bodyAt, drops) {
    if (!this.built && room) this.build(room);
    this.time += dt;
    this.power.t += dt;
    this.rate.t += dt;
    const before = this.front;
    if (this.go) {
      const g = this.go;
      g.t += dt;
      // (Fast out of the door, then running on steadily: a little ease at the start only.)
      const k = Math.min(1, g.t / g.seconds);
      this.front = g.from + (g.to - g.from) * (k < 0.15 ? (k * k) / 0.3 : 0.075 + (k - 0.15) * (0.925 / 0.85));
      if (k >= 1) { this.front = g.to; this.go = null; }
    } else if (this.speed > 0) this.front += this.speed * dt;
    if (this.built) this.front = Math.min(this.front, this.built.far + 2);
    const moving = Math.max(0, this.front - before) / Math.max(dt, 1e-4);
    const rate = now(this.rate);
    const power = now(this.power);
    this.scroll += dt * (64 * rate + 5);
    if (!this.built || power <= 0.01 || this.front <= 0) return;
    const seed = this.time * 61;
    const spray = (x, y, n, up = 1, wide = 1) => {
      for (let i = 0; i < n; i++) {
        const s = seed + i * 7.3 + x * 0.13;
        drops.push({ x: x + (noise(s) - 0.5) * 4 * wide, y, vx: (noise(s + 1) - 0.5) * 50 * wide, vy: -(20 + noise(s + 2) * 50) * up, floor: y + 2 + noise(s + 3) * 8, life: 0, white: noise(s + 4) > 0.3 });
      }
    };
    // Out of the doorway in the wall: a gush, thrown out onto the floor.
    if (this.mouth) {
      const m = this.mouth;
      const n = Math.round(dt * 70 * rate * power + noise(seed) * 1.2);
      for (let i = 0; i < n; i++) {
        const s = seed + i * 3.1;
        const x = (m.x + noise(s) * (m.w ?? 1)) * T;
        const y = (m.y + (m.h ?? 1)) * T - 1;
        drops.push({ x, y, vx: (noise(s + 1) - 0.5) * 70, vy: -20 - noise(s + 2) * 45, floor: y + 4 + noise(s + 3) * 18, life: 0, white: noise(s + 4) > 0.25 });
      }
    }
    // Over an edge: spray off the lip.
    for (const f of this.falls) {
      if (this.distAt(f.x, f.y) > this.front - 0.4) continue;
      const n = Math.round(dt * 34 * (f.w ?? 1) * Math.max(0.4, rate) * power + noise(seed + 9));
      for (let i = 0; i < n; i++) spray((f.x + noise(seed + i * 5.7) * (f.w ?? 1)) * T, f.y * T + 2, 1, 0.8, 0.8);
    }
    // The front while it's running: spray kicked up along it.
    if (moving > 0.5) {
      const edge = this.built.tiles.filter((t) => t.lo - WOB < this.front && t.hi > this.front - FOAMW);
      const n = Math.min(10, Math.round(dt * moving * 6 * power + noise(seed + 3)));
      for (let i = 0; i < n && edge.length; i++) {
        const t = edge[Math.floor(noise(seed + i * 11) * edge.length)];
        spray((t.x + noise(seed + i * 2.3)) * T, (t.y + noise(seed + i * 4.1)) * T + 4, 1, 0.7);
      }
    }
    // Whoever runs through it.
    for (const id of this.wade) {
      const body = bodyAt?.(id);
      if (!body || body.hidden) continue;
      const was = this.last.get(id);
      this.last.set(id, { x: body.x, y: body.y });
      const tx = Math.floor(body.x / T);
      const ty = Math.floor((body.y - 2) / T);
      if (this.distAt(tx, ty) > this.front - 0.3) continue;
      const pace = was ? Math.hypot(body.x - was.x, body.y - was.y) / Math.max(dt, 1e-4) : 0;
      const n = Math.round(dt * (pace * 0.35 + 3) * power + noise(seed + id.length) * 0.8);
      for (let i = 0; i < n; i++) spray(body.x + (noise(seed + i + 40) - 0.5) * 10, body.y - 1, 1, 0.6 + pace / 160, 0.8);
    }
  }

  // On the floor, under everyone.
  draw(ctx, camera) {
    const b = this.built;
    const power = now(this.power);
    if (!b || power <= 0.01 || this.front <= 0) return;
    const tex = TEX ?? bake();
    const F = this.front;
    const t = this.time;
    const rate = now(this.rate);
    const calm = 1 - Math.min(1, rate);
    const step = Math.floor(t * 12);
    const camX = Math.round(camera.x);
    const camY = Math.round(camera.y);
    const alpha = power * (0.55 + 0.4 * this.depth);
    const cover = new Float32Array(CELLS * CELLS);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (const tile of b.tiles) {
      const wx = tile.x * T;
      const wy = tile.y * T;
      const sx = wx - camX;
      const sy = wy - camY;
      if (sx < -T || sy < -T || sx > ctx.canvas.width || sy > ctx.canvas.height) continue;
      if (tile.lo - WOB > F) continue;
      const full = tile.hi + WOB < F - FOAMW * 2;
      if (!full) {
        // Which cells are under it yet: a ragged front, wobbling.
        let any = false;
        for (let k = 0; k < cover.length; k++) {
          cover[k] = F - (tile.cells[k] + WOB * Math.sin(tile.phase[k] + t * 4.5));
          if (cover[k] > 0) any = true;
        }
        if (!any) continue;
        ctx.save();
        ctx.beginPath();
        for (let cy = 0; cy < CELLS; cy++) {
          let run = -1;
          for (let cx = 0; cx <= CELLS; cx++) {
            const wet = cx < CELLS && cover[cy * CELLS + cx] > 0;
            if (wet && run < 0) run = cx;
            if (!wet && run >= 0) {
              ctx.rect(sx + run * CELL, sy + cy * CELL, (cx - run) * CELL, CELL);
              run = -1;
            }
          }
        }
        ctx.clip();
      }
      this.paintTile(ctx, tex, tile, wx, wy, sx, sy, F, t, alpha, calm, step, full);
      if (!full) {
        ctx.restore();
        // The front: a churning white edge, lace just behind it.
        for (let k = 0; k < cover.length; k++) {
          const gap = cover[k];
          if (gap <= 0) continue;
          const churn = CHURN[(tile.i * 64 + k * 7 + step) & 1023];
          let c = null;
          let a = 0;
          if (gap < FOAMW) { c = churn > 0.22 ? FOAM : LIGHT; a = 0.95; }
          else if (gap < FOAMW * 2.3 && churn > 0.7) { c = churn > 0.86 ? FOAM : LIGHT; a = 0.7; }
          if (!c) continue;
          ctx.globalAlpha = alpha * a;
          ctx.fillStyle = rgb(c);
          ctx.fillRect(sx + (k % CELLS) * CELL, sy + Math.floor(k / CELLS) * CELL, CELL, CELL);
        }
      }
    }
    this.drawMouth(ctx, tex, camX, camY, alpha);
    ctx.restore();
  }

  paintTile(ctx, tex, tile, wx, wy, sx, sy, F, t, alpha, calm, step, full) {
    const slide = this.scroll * tile.sign;
    // (The body slower than the foam on it: the surface sliding over the depths.)
    const pick = (canvas, speed) => {
      const ox = tile.across ? mod(wx - slide * speed, S) : mod(wx, S);
      const oy = tile.across ? mod(wy, S) : mod(wy - slide * speed, S);
      ctx.drawImage(canvas, ox, oy, T, T, sx, sy, T, T);
    };
    ctx.globalAlpha = alpha;
    pick(tile.across ? tex.bodyH : tex.bodyV, 0.55);
    // Deeper and darker behind the front; light and thin right at it.
    const behind = F - tile.d;
    const deep = Math.max(0, Math.min(1, behind / 6)) * (0.35 + 0.65 * this.depth);
    if (deep > 0.02) {
      ctx.globalAlpha = alpha * 0.5 * deep;
      ctx.fillStyle = rgb(DARK);
      ctx.fillRect(sx, sy, T, T);
    }
    if (behind < 2.5) {
      ctx.globalAlpha = alpha * 0.3 * (1 - Math.max(0, behind) / 2.5);
      ctx.fillStyle = rgb(THIN);
      ctx.fillRect(sx, sy, T, T);
    }
    // Settled: a slow bob, light swelling and falling across it.
    const bob = 0.5 + 0.5 * Math.sin(t * 1.6 + tile.x * 0.8 + tile.y * 0.55);
    ctx.globalAlpha = alpha * (0.03 + 0.07 * calm) * bob;
    ctx.fillStyle = rgb(LIGHT);
    ctx.fillRect(sx, sy, T, T);
    ctx.globalAlpha = alpha * (0.55 + 0.45 * (1 - calm));
    pick(tile.across ? tex.foamH : tex.foamV, 1);
    // Lapping at the walls round it.
    if (full && tile.edges) {
      ctx.globalAlpha = alpha * 0.8;
      for (let s = 0; s < 4; s++) {
        const lit = CHURN[(tile.i * 13 + s * 5 + (step >> 1)) & 1023];
        ctx.fillStyle = lit > 0.45 ? rgb(FOAM) : rgb(LIGHT);
        const along = s * 4;
        const thick = lit > 0.8 ? 2 : 1;
        if (tile.edges & 1) ctx.fillRect(sx + along, sy, 4, thick);
        if (tile.edges & 2) ctx.fillRect(sx + along, sy + T - thick, 4, thick);
        if (tile.edges & 4) ctx.fillRect(sx, sy + along, thick, 4);
        if (tile.edges & 8) ctx.fillRect(sx + T - thick, sy + along, thick, 4);
      }
    }
  }

  // Out of the doorway: the sea falling out of it, white at the foot.
  drawMouth(ctx, tex, camX, camY, alpha) {
    const m = this.mouth;
    if (!m) return;
    const w = (m.w ?? 1) * T;
    const h = (m.h ?? 1) * T;
    const sx = m.x * T - camX;
    const sy = m.y * T - camY;
    const rate = now(this.rate);
    const fall = this.scroll * 2.2;
    ctx.globalAlpha = alpha;
    for (let x = 0; x < w; x += T) {
      for (let y = 0; y < h; y += T) {
        ctx.drawImage(tex.bodyV, mod(m.x * T + x, S), mod(m.y * T + y - fall, S), T, T, sx + x, sy + y, T, T);
        ctx.drawImage(tex.foamV, mod(m.x * T + x + 7, S), mod(m.y * T + y - fall * 1.4, S), T, T, sx + x, sy + y, T, T);
      }
    }
    // Its edges and its foot boiling.
    const step = Math.floor(this.time * 14);
    for (let x = 0; x < w; x += 2) {
      const c = CHURN[(x * 5 + step) & 1023];
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = c > 0.3 ? rgb(FOAM) : rgb(LIGHT);
      ctx.fillRect(sx + x, sy + h - 3 - Math.round(c * 2 * rate), 2, 3 + Math.round(c * 2));
      if (c > 0.55) ctx.fillRect(sx + x, sy + Math.round(c * 4), 2, 1);
    }
    ctx.fillStyle = rgb(FOAM);
    ctx.globalAlpha = alpha * 0.8;
    ctx.fillRect(sx, sy, 1, h);
    ctx.fillRect(sx + w - 1, sy, 1, h);
  }
}

// A slit window smashed out: the storm through the hole, the last teeth of glass in the frame.
class Pane {
  constructor(at) {
    this.at = at;
    this.t = 0;
    this.shards = [];
    const x = (at.x + 0.5) * T;
    const y = at.y * T + 8;
    for (let i = 0; i < 26; i++) {
      this.shards.push({ x: x + (noise(i + 3) - 0.5) * 8, y: y + (noise(i + 5) - 0.5) * 6, vx: (noise(i + 7) - 0.5) * 90, vy: -10 + noise(i + 9) * 60, floor: y + 14 + noise(i + 11) * 26, life: 0, size: noise(i + 13) > 0.7 ? 2 : 1 });
    }
  }

  update(dt) {
    this.t += dt;
    for (const s of this.shards) {
      s.life += dt;
      if (s.y >= s.floor) continue;
      s.vy += 260 * dt;
      s.x += s.vx * dt;
      s.y = Math.min(s.floor, s.y + s.vy * dt);
    }
  }

  draw(ctx, camera) {
    const x = Math.round(this.at.x * T - camera.x);
    const y = Math.round(this.at.y * T - camera.y);
    // (The glass of the window picture is 10 by 9 at (3, 3) in its tile, coastTiles.js HOUSES.window.)
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#04100e';
    ctx.fillRect(x + 3, y + 3, 10, 9);
    // The storm out there: green-black, rain slanting past, the odd flicker.
    const flick = CHURN[Math.floor(this.t * 9) & 1023] > 0.93 ? 1 : 0;
    ctx.fillStyle = flick ? '#9ad8b0' : '#0c2a22';
    ctx.fillRect(x + 3, y + 3, 10, 4);
    ctx.fillStyle = '#5a9a84';
    for (let i = 0; i < 5; i++) {
      const rx = x + 3 + mod(Math.floor(i * 3.7 + this.t * 40), 10);
      const ry = y + 3 + mod(Math.floor(i * 5.3 + this.t * 70), 9);
      ctx.fillRect(rx, ry, 1, 2);
    }
    // Teeth of glass left in the corners.
    ctx.fillStyle = '#ffd488';
    ctx.fillRect(x + 3, y + 3, 2, 1);
    ctx.fillRect(x + 3, y + 4, 1, 1);
    ctx.fillRect(x + 11, y + 3, 2, 1);
    ctx.fillRect(x + 12, y + 4, 1, 2);
    ctx.fillRect(x + 3, y + 10, 1, 2);
    ctx.fillRect(x + 4, y + 11, 1, 1);
    ctx.fillRect(x + 12, y + 11, 1, 1);
    // What's left of the cross bar, snapped.
    ctx.fillStyle = '#1a2022';
    ctx.fillRect(x + 3, y + 7, 3, 1);
    ctx.fillRect(x + 8, y + 3, 1, 2);
    // Glass on the floor and in the air.
    for (const s of this.shards) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (6 - s.life) / 2));
      ctx.fillStyle = s.size > 1 ? '#fff0b8' : '#ffd488';
      ctx.fillRect(Math.round(s.x - camera.x), Math.round(s.y - camera.y), s.size, 1);
    }
    ctx.restore();
  }
}

// All of them together, for tideFx.js.
export class HallFloods {
  constructor() {
    this.floods = new Map();
    this.drops = [];
    this.pane = null;
  }

  get active() {
    return this.floods.size > 0 || Boolean(this.pane) || this.drops.length > 0;
  }

  apply(fx) {
    if (fx.hallFlood !== undefined) {
      const h = fx.hallFlood;
      if (!h) this.floods.clear();
      else {
        const id = h.id ?? 'sea';
        if (h.off) this.floods.delete(id);
        else {
          if (!this.floods.has(id)) this.floods.set(id, new Flood(h));
          this.floods.get(id).set(h);
        }
      }
    }
    if (fx.pane !== undefined) this.pane = fx.pane ? new Pane(fx.pane.at) : null;
  }

  update(dt, room, bodyAt) {
    for (const f of this.floods.values()) f.update(dt, room, bodyAt, this.drops);
    this.pane?.update(dt);
    for (const p of this.drops) {
      p.life += dt;
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.drops = this.drops.filter((p) => !(p.vy > 0 && p.y >= p.floor) && p.life < 2);
    if (this.drops.length > 400) this.drops.splice(0, this.drops.length - 400);
  }

  // On the floor: over the flat things lying there (flat props sort at y - 1e6), under everyone.
  get drawables() {
    if (!this.floods.size && !this.pane) return [];
    return [{ sortY: -5e5, draw: (ctx, camera) => this.drawFloor(ctx, camera) }];
  }

  drawFloor(ctx, camera) {
    this.pane?.draw(ctx, camera);
    for (const f of this.floods.values()) f.draw(ctx, camera);
  }

  // Over everyone: the spray.
  drawOver(ctx, camera) {
    if (!this.drops.length) return;
    ctx.save();
    for (const p of this.drops) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (2 - p.life) / 0.5));
      ctx.fillStyle = p.white ? '#f0fffa' : '#96dcc8';
      ctx.fillRect(Math.round(p.x - camera.x), Math.round(p.y - camera.y), 1, p.vy < 0 && p.white ? 2 : 1);
    }
    ctx.restore();
  }
}
