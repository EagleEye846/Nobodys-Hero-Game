import { TILE_SIZE as T, SCREEN_WIDTH, SCREEN_HEIGHT } from '../config.js';
import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import { PLAYER_PALETTE, PLAYER_SPRITES, PLAYER_RUN_SPRITES } from '../data/art/player.js';
import { VES_PALETTE, VES_SIT_SPRITES } from '../data/art/vesper.js';
import { memberFrames, inParty } from '../characters/party.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { skillBonus } from '../characters/progress.js';

// (draft, 27 Nov 2026) PETAL SURFING: chapter 7's showpiece. Where the wind is
// squeezed the blossom blows in a thick stream, a pink river in the air. Step
// onto the low swirl of petals where one starts and it carries the whole party
// through the air to wherever it ends. While riding, steer towards another
// stream that runs close by to hop across to it.
//
// A room lists its streams in `petalStreams` (how to lay them out is in
// notes/docs/petal-surfing-engine.md):
//
//   petalStreams: [
//     { id: 'river', from: { x: 11, y: 14 }, to: { x: 60, y: 26 }, speed: 105,
//       points: [[17, 11], [24, 13], [31, 17]] },
//   ],
//
//   id      a name for it (for `joins`, and for error messages)
//   points  the path through the air, in tiles (fractions are fine); a smooth
//           curve is drawn through them
//   from    the tile with the swirl you step on to board it (leave it out for
//           a stream you can only reach by hopping across from another)
//   to      the tile it sets you down on (leave it out and the stream gives
//           out at its end: it thins, pales, and drops you back where you
//           boarded, nothing lost)
//   joins   the id of a stream it pours into at its end, instead of `to`
//   speed   pixels a second (105 if left out); width in pixels (20)
//   fade    how much of its end thins and pales, 0 to 1 (0.4 for one that
//           gives out, 0 otherwise)
//   hop     false: nobody can hop onto or off this one
//
// Hops need no data: wherever two streams run within REACH pixels of each
// other, steering towards the other one (up, down, left or right, whichever
// way it lies) hops across. Flat rooms only: a spire room's wrap-round view
// can't show a stream.

const REACH = 36;        // how near two streams must run for a hop
// (draft, 6 Dec 2026) STREAM HOP (the hero's field move, `hopReach`: tiles): riding, you can hop that much further.
// The room check above still uses REACH, so no stream ever needs it.
const hopReach = () => REACH + T * Math.max(0, skillBonus('hopReach'));
const STEP = 2;          // pixels between the points a stream is worked out at
const BOARD_SECONDS = 0.5;
const HOP_SECONDS = 0.24;
const LAND_SECONDS = 0.42;
const SPILL_SECONDS = 0.75;
const LAGS = { hero: 0, ves: 17, bramble: 37 }; // how far behind the front each one rides
const WAYS = ['up', 'down', 'left', 'right'];
const HISTORY = 90;      // pixels of the front rider's track that are kept

const PETAL = ['#ffc2d6', '#ff9dbd', '#f97aa6', '#ffdbe7', '#ee6c9c'];
const PETAL_SHADE = '#cf4f84';
const PETAL_LIT = '#fff4f8';
const PETAL_PALE = ['#f7e1e9', '#efd0dc', '#fbeef2', '#f3d8e2', '#ead0da'];
const GLOW = '#ff9fc2';
const GLOW_CORE = '#ffe6ef';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
const wrap = (v, n) => ((v % n) + n) % n;

// The same petals every time (so a still of a room is always the same still).
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const footOf = (tile, up = 2) => ({ x: (tile.x + 0.5) * T, y: (tile.y + 1) * T - up });

// What's wrong with a room's streams, as a list of plain sentences (empty if
// nothing is). preview.html's room check calls this; the scene throws on it too.
export function petalProblems(data, room) {
  const problems = [];
  const specs = data.petalStreams ?? [];
  const ids = new Set();
  const ground = (tile, what, id) => {
    if (!tile) return;
    if (room.tileAt(tile.x, tile.y) === null) problems.push(`petal stream '${id}': its ${what} ${tile.x},${tile.y} is outside the room`);
    else if (room.tileAt(tile.x, tile.y) === '_') problems.push(`petal stream '${id}': its ${what} ${tile.x},${tile.y} is open air`);
    else if (room.isSolidTile(tile.x, tile.y)) problems.push(`petal stream '${id}': its ${what} ${tile.x},${tile.y} is solid`);
  };
  for (const spec of specs) {
    const id = spec.id ?? '(no id)';
    if (!spec.id) problems.push('a petal stream has no id');
    if (ids.has(spec.id)) problems.push(`two petal streams are called '${id}'`);
    ids.add(spec.id);
    const count = (spec.points?.length ?? 0) + (spec.from ? 1 : 0) + (spec.to ? 1 : 0);
    if (count < 2) problems.push(`petal stream '${id}' needs at least two points`);
    for (const [x, y] of spec.points ?? []) {
      if (x < -1 || y < -1 || x > room.width || y > room.height) problems.push(`petal stream '${id}': point ${x},${y} is outside the room`);
    }
    ground(spec.from, 'boarding tile', id);
    ground(spec.to, 'landing tile', id);
    if (spec.to && spec.joins) problems.push(`petal stream '${id}' has both a landing and a stream to join: pick one`);
    if (spec.joins && !specs.some((other) => other.id === spec.joins)) problems.push(`petal stream '${id}' joins unknown stream '${spec.joins}'`);
    if (spec.joins === spec.id) problems.push(`petal stream '${id}' joins itself`);
  }
  // A stream nobody can get onto: no swirl, nothing pours into it, nothing runs near it.
  if (!problems.length) {
    const built = specs.map((spec, i) => new Stream(spec, i));
    for (const stream of built) {
      if (stream.mount || built.some((other) => other.spec.joins === stream.id)) continue;
      const near = stream.hops && built.some((other) => other !== stream && other.hops && other.near(stream, REACH));
      if (!near) problems.push(`petal stream '${stream.id}' can't be reached: no boarding tile, and no other stream runs within ${REACH} pixels of it`);
    }
  }
  return problems;
}

// One stream: its curve worked out every STEP pixels, and its petals.
class Stream {
  constructor(spec, index) {
    this.spec = spec;
    this.id = spec.id;
    this.speed = spec.speed ?? 105;
    this.half = (spec.width ?? 20) / 2;
    this.hops = spec.hop !== false;
    this.mount = spec.from ? footOf(spec.from, 3) : null;
    this.landing = spec.to ? footOf(spec.to) : null;
    this.fade = spec.fade ?? (spec.to || spec.joins ? 0 : 0.4);

    // The swirl lifts into the stream's first point; its last point hangs over the landing.
    const points = (spec.points ?? []).map(([x, y]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T }));
    if (this.mount) points.unshift({ x: this.mount.x, y: this.mount.y - 10 });
    if (this.landing) points.push({ x: this.landing.x, y: this.landing.y - 13 });
    this.build(points);
    this.scatter(index);
  }

  // A smooth curve through the points, then cut into even steps.
  build(points) {
    const dense = [];
    const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      for (let j = 0; j < 24; j++) {
        const k = j / 24;
        const k2 = k * k;
        const k3 = k2 * k;
        dense.push({
          x: 0.5 * (2 * b.x + (c.x - a.x) * k + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * k2 + (3 * b.x - a.x - 3 * c.x + d.x) * k3),
          y: 0.5 * (2 * b.y + (c.y - a.y) * k + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * k2 + (3 * b.y - a.y - 3 * c.y + d.y) * k3),
        });
      }
    }
    dense.push(points[points.length - 1]);
    const xs = [dense[0].x];
    const ys = [dense[0].y];
    let carried = 0;
    for (let i = 1; i < dense.length; i++) {
      let from = dense[i - 1];
      const to = dense[i];
      let gap = Math.hypot(to.x - from.x, to.y - from.y);
      while (carried + gap >= STEP) {
        const k = (STEP - carried) / gap;
        from = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
        xs.push(from.x);
        ys.push(from.y);
        gap = Math.hypot(to.x - from.x, to.y - from.y);
        carried = 0;
      }
      carried += gap;
    }
    this.xs = Float32Array.from(xs);
    this.ys = Float32Array.from(ys);
    this.count = xs.length;
    this.length = (this.count - 1) * STEP;
    // Which way it runs at each step (smoothed over a few, so riders don't twitch).
    this.dx = new Float32Array(this.count);
    this.dy = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) {
      const a = Math.max(0, i - 3);
      const b = Math.min(this.count - 1, i + 3);
      const len = Math.hypot(xs[b] - xs[a], ys[b] - ys[a]) || 1;
      this.dx[i] = (xs[b] - xs[a]) / len;
      this.dy[i] = (ys[b] - ys[a]) / len;
    }
    this.box = [Math.min(...xs) - 24, Math.min(...ys) - 24, Math.max(...xs) + 24, Math.max(...ys) + 24];
  }

  // Its petals: where along it each starts, which side of the middle, how fast, what it looks like.
  scatter(index) {
    const random = seeded(7919 * (index + 1));
    const n = Math.round(this.length * (this.spec.density ?? 1) * (this.half / 6.5));
    this.petals = n;
    this.pu = new Float32Array(n);
    this.plane = new Float32Array(n);
    this.pspeed = new Float32Array(n);
    this.pphase = new Float32Array(n);
    this.plook = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      this.pu[i] = random();
      // Thick in the middle, a few strays out at the edges.
      const r = random() + random() + random() - 1.5;
      this.plane[i] = r * (random() < 0.12 ? 1.5 : 0.85);
      this.pspeed[i] = 0.75 + random() * 0.65;
      this.pphase[i] = random() * 6.283;
      // bits 0-2 colour, bit 3 big, bit 4 in front of the riders, bits 5-7 for thinning out.
      this.plook[i] = Math.floor(random() * 5) | (random() < 0.3 ? 8 : 0) | (random() < 0.45 ? 16 : 0) | (Math.floor(random() * 8) << 5);
    }
  }

  // Where it is `s` pixels along, and which way it's going there.
  at(s, out = {}) {
    const f = Math.max(0, Math.min(this.count - 1.001, s / STEP));
    const i = Math.floor(f);
    const k = f - i;
    out.x = this.xs[i] + (this.xs[i + 1] - this.xs[i]) * k;
    out.y = this.ys[i] + (this.ys[i + 1] - this.ys[i]) * k;
    out.dx = this.dx[i];
    out.dy = this.dy[i];
    return out;
  }

  // 0 where it runs full, up to 1 at the very end of one that's giving out.
  paleAt(s) {
    if (!this.fade) return 0;
    const tail = this.length * this.fade;
    return clamp01((s - (this.length - tail)) / tail);
  }

  // Half its width there: swelling out of its start, thinning where it gives out.
  halfAt(s) {
    return this.half * Math.min(1, 0.45 + s / 50) * (1 - 0.7 * this.paleAt(s));
  }

  // The nearest point of it to (x, y): how far along, and how far away.
  nearest(x, y) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < this.count; i += 3) {
      const d = (this.xs[i] - x) ** 2 + (this.ys[i] - y) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    for (let i = Math.max(0, best - 3); i <= Math.min(this.count - 1, best + 3); i++) {
      const d = (this.xs[i] - x) ** 2 + (this.ys[i] - y) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    return { s: best * STEP, d: Math.sqrt(bestD) };
  }

  // Does it run within `reach` of the other anywhere?
  near(other, reach) {
    for (let i = 0; i < this.count; i += 4) {
      if (other.nearest(this.xs[i], this.ys[i]).d <= reach) return true;
    }
    return false;
  }
}

// The streams of a room. Null in a room without any.
export function makePetalStreams(scene) {
  if (!scene.roomData.petalStreams?.length) return null;
  const problems = petalProblems(scene.roomData, scene.room);
  if (problems.length) throw new Error(`${scene.roomData.id}: ${problems.join('; ')}`);
  return new PetalStreams(scene);
}

class PetalStreams {
  constructor(scene) {
    this.scene = scene;
    this.streams = scene.roomData.petalStreams.map((spec, i) => new Stream(spec, i));
    for (const stream of this.streams) stream.next = this.streams.find((other) => other.id === stream.spec.joins) ?? null;
    // The swirl you're standing on that's already had its go (you were set
    // back onto it, or landed on it): step off and on again to ride.
    this.spent = null;
    this.glow = null;
    this.point = {};
  }

  get time() {
    return this.scene.time;
  }

  stream(id) {
    return this.streams.find((stream) => stream.id === id) ?? null;
  }

  // Called as the hero walks: standing on a swirl starts the ride. True if it did.
  mount() {
    const { scene } = this;
    const [tx, ty] = scene.player.tilePosition();
    const stream = this.streams.find((s) => s.spec.from && s.spec.from.x === tx && s.spec.from.y === ty);
    if (!stream) {
      this.spent = null;
      return false;
    }
    if (stream === this.spent) return false;
    // All of you, together, or not at all (not while you're split up, or carrying anyone).
    if (scene.others?.length || scene.player.skin || scene.player.carrying || scene.cutscene) return false;
    scene.ride = new PetalRide(this, stream);
    sfx('flare');
    return true;
  }

  // The soft band under every stream, drawn once for the whole room.
  bands() {
    if (this.glow) return this.glow;
    const make = () => {
      const canvas = document.createElement('canvas');
      canvas.width = this.scene.room.pixelWidth;
      canvas.height = this.scene.room.pixelHeight;
      return canvas;
    };
    const wide = make();
    const core = make();
    const w = wide.getContext('2d');
    const c = core.getContext('2d');
    w.fillStyle = GLOW;
    c.fillStyle = GLOW_CORE;
    for (const stream of this.streams) {
      for (let i = 0; i < stream.count; i++) {
        const half = stream.halfAt(i * STEP);
        w.beginPath();
        w.arc(stream.xs[i], stream.ys[i], half + 3, 0, Math.PI * 2);
        w.fill();
        c.beginPath();
        c.arc(stream.xs[i], stream.ys[i], Math.max(1, half * 0.5), 0, Math.PI * 2);
        c.fill();
      }
    }
    this.glow = { wide, core };
    return this.glow;
  }

  // Everything, over the room: the bands, the petals behind, whoever's
  // riding, the petals in front.
  drawOver(ctx) {
    const { camera } = this.scene;
    const time = this.time;
    const ride = this.scene.ride instanceof PetalRide ? this.scene.ride : null;
    const { wide, core } = this.bands();
    ctx.save();
    ctx.globalAlpha = 0.24 + 0.04 * Math.sin(time * 1.7);
    ctx.drawImage(wide, -camera.x, -camera.y);
    ctx.globalAlpha = 0.26 + 0.06 * Math.sin(time * 2.3 + 1);
    ctx.drawImage(core, -camera.x, -camera.y);
    ctx.restore();
    for (const stream of this.streams) this.drawPetals(ctx, stream, false);
    for (const stream of this.streams) {
      if (stream.mount) this.drawSwirl(ctx, stream.mount, time, 1, stream.at(0, this.point));
      if (stream.landing) this.drawSwirl(ctx, stream.landing, -time * 0.6, 0.6, null);
    }
    ride?.drawParty(ctx, camera);
    for (const stream of this.streams) this.drawPetals(ctx, stream, true, ride?.faces);
    ride?.drawFront(ctx, camera);
  }

  // A stream's petals, the ones behind the riders or the ones in front.
  // (`faces`: the riders' heads and shoulders, which the ones in front keep off.)
  drawPetals(ctx, stream, front, faces = null) {
    const { camera } = this.scene;
    const [x0, y0, x1, y1] = stream.box;
    if (x1 < camera.x || x0 > camera.x + SCREEN_WIDTH || y1 < camera.y || y0 > camera.y + SCREEN_HEIGHT) return;
    const time = this.time;
    const flow = stream.speed * (stream.spec.flow ?? 1.55);
    const length = stream.length;
    const { xs, ys, dx, dy, pu, plane, pspeed, pphase, plook } = stream;
    for (let i = 0; i < stream.petals; i++) {
      const look = plook[i];
      if (Boolean(look & 16) !== front) continue;
      const s = (pu[i] * length + time * flow * pspeed[i]) % length;
      const k = Math.floor(s / STEP);
      const px = xs[k];
      const py = ys[k];
      if (px < camera.x - 12 || px > camera.x + SCREEN_WIDTH + 12 || py < camera.y - 12 || py > camera.y + SCREEN_HEIGHT + 12) continue;
      // Fewer and paler where it's giving out.
      const pale = stream.paleAt(s);
      if (pale > 0 && (look >> 5) / 8 < pale * 0.8) continue;
      const half = stream.halfAt(s);
      const side = plane[i] * half + Math.sin(time * (2 + pspeed[i]) + pphase[i]) * 1.6;
      const x = Math.round(px - dy[k] * side - camera.x);
      const y = Math.round(py + dx[k] * side - camera.y);
      if (faces && faces.some((f) => x >= f.x - 9 && x <= f.x + 8 && y >= f.y - f.h && y <= f.y - 6)) continue;
      // Gusts run down it: bands of brighter petals, so you can see which way it goes.
      const lit = wrap(s - time * flow * 0.55, 150) < 20;
      const colour = pale > 0.35 ? PETAL_PALE[look & 7] : lit ? PETAL_LIT : PETAL[look & 7];
      // Tumbling: flat, on edge, flat, a dot.
      const turn = Math.floor(time * 5 * pspeed[i] + pphase[i]) & 3;
      ctx.fillStyle = colour;
      if (look & 8 && pale < 0.6) {
        if (turn === 0) { ctx.fillRect(x, y, 3, 1); ctx.fillStyle = PETAL_SHADE; ctx.fillRect(x + 1, y + 1, 2, 1); }
        else if (turn === 1) ctx.fillRect(x, y, 2, 2);
        else if (turn === 2) { ctx.fillRect(x, y, 1, 3); ctx.fillStyle = PETAL_SHADE; ctx.fillRect(x + 1, y + 1, 1, 2); }
        else ctx.fillRect(x, y, 2, 1);
      } else if (turn & 1) ctx.fillRect(x, y, 2, 1);
      else ctx.fillRect(x, y, 1, turn ? 2 : 1);
    }
  }

  // A low ring of petals spinning on the ground: where a stream starts (and,
  // slower and smaller, where one sets you down). `up` is where the stream
  // begins above it: a few petals spiral up into it.
  drawSwirl(ctx, foot, time, strength, up) {
    const { camera } = this.scene;
    const cx = foot.x - camera.x;
    const cy = foot.y - camera.y;
    if (cx < -30 || cx > SCREEN_WIDTH + 30 || cy < -30 || cy > SCREEN_HEIGHT + 40) return;
    // A drift of fallen petals lying under it.
    ctx.save();
    ctx.globalAlpha = 0.3 * strength;
    ctx.fillStyle = GLOW;
    for (let dy = -4; dy <= 4; dy++) {
      const half = Math.round(15 * Math.sqrt(1 - (dy * dy) / 20.25));
      ctx.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2, 1);
    }
    ctx.restore();
    const n = Math.round(36 * strength);
    for (let i = 0; i < n; i++) {
      const ring = i % 3;
      const a = time * (3.4 - ring * 0.7) + (i / n) * Math.PI * 2 * 3;
      const near = Math.sin(a) > 0;
      const r = 6 + ring * 4;
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(cy + Math.sin(a) * r * 0.36 - (near ? 0 : 1));
      ctx.fillStyle = near ? PETAL[i % 5] : PETAL_PALE[i % 5];
      ctx.fillRect(x, y, near && i % 2 ? 2 : 1, 1);
    }
    if (!up) return;
    // Lifting off it, round and round, into the stream.
    for (let i = 0; i < 14; i++) {
      const k = wrap(time * 0.8 + i / 14, 1);
      const a = time * 5 + i * 2.4;
      const r = 9 * (1 - k) + 2;
      const x = Math.round(cx + (up.x - foot.x) * k * k + Math.cos(a) * r);
      const y = Math.round(cy + (up.y - foot.y) * k + Math.sin(a) * r * 0.36);
      ctx.fillStyle = i % 4 === 0 ? PETAL_LIT : PETAL[i % 5];
      ctx.fillRect(x, y, i % 3 ? 1 : 2, 1);
    }
  }

  // For the play harness's report.
  describe() {
    const ride = this.scene.ride instanceof PetalRide ? this.scene.ride : null;
    return ride ? `petals: riding '${ride.stream.id}' ${ride.state} ${Math.round(ride.s)}/${Math.round(ride.stream.length)}` : 'petals: on foot';
  }
}

// The riders' pictures, made once.
let made = null;
function pictures() {
  if (made) return made;
  const left = {
    stand: makeSprite(PLAYER_SPRITES.leftIdle, PLAYER_PALETTE),
    surf: makeSprite(PLAYER_RUN_SPRITES.leftStride, PLAYER_PALETTE),
    lean: makeSprite(PLAYER_RUN_SPRITES.leftPass, PLAYER_PALETTE),
  };
  // Ves, sat with her knees up (her sitting picture, without the umbrella
  // that leans beside her in it: she's sitting on that).
  const sat = (rows) => makeSprite(rows.map((row) => `${row.slice(0, 13)}...`), VES_PALETTE);
  made = {
    hero: { left, right: Object.fromEntries(Object.entries(left).map(([name, sprite]) => [name, flipHorizontal(sprite)])) },
    ves: [sat(VES_SIT_SPRITES.think), sat(VES_SIT_SPRITES.breathe)],
    bramble: null,
  };
  return made;
}

// A picture turned a quarter turn, to lie somebody down.
function turned(sprite, clockwise) {
  const canvas = document.createElement('canvas');
  canvas.width = sprite.height;
  canvas.height = sprite.width;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (clockwise) { ctx.translate(canvas.width, 0); ctx.rotate(Math.PI / 2); } else { ctx.translate(0, canvas.height); ctx.rotate(-Math.PI / 2); }
  ctx.drawImage(sprite, 0, 0);
  return canvas;
}

// Bramble flat on his stomach, head first, kicking: his side-on walk laid down.
function bramblePictures() {
  const set = pictures();
  if (!set.bramble) {
    const frames = memberFrames('bramble');
    set.bramble = {
      right: [turned(frames.rightIdle, true), turned(frames.rightStep, true)],
      left: [turned(frames.leftIdle, false), turned(frames.leftStep, false)],
    };
  }
  return set.bramble;
}

// The ride itself. The scene stops drawing the party while it runs
// (`trio`), hands it the keys (update's `input`), and follows `focus`; the
// streams draw the riders in among their petals (drawParty, drawFront).
//
// The hero rides in front. Ves and Bramble follow along the hero's own track,
// a little behind, so the three string out along the stream and swing round
// its bends one after another.
export class PetalRide {
  constructor(streams, stream) {
    this.streams = streams;
    this.scene = streams.scene;
    this.stream = stream;
    this.first = stream;   // where a stream that gives out sets you back to
    this.trio = true;      // (the scene hides Ves and Bramble from the room)
    this.done = false;
    this.state = 'board';
    this.t = 0;            // seconds into this state
    this.age = 0;          // seconds in all
    this.s = 0;
    this.v = stream.speed * 0.45;
    this.cool = 0;
    this.dark = 0;
    this.faceRight = stream.dx[0] >= 0;
    const { player } = this.scene;
    this.from = { x: player.x, y: player.y };
    this.x = player.x;
    this.y = player.y;
    this.dx = this.faceRight ? 1 : -1;
    this.dy = 0;
    this.look = { x: 0, y: 0 };
    this.rush = { x: 0, y: 0 };
    this.travelled = 0;
    this.clock = 0;
    this.track = [{ d: 0, x: this.x, y: this.y, dx: this.dx, dy: 0, air: true }];
    this.options = [];
    this.riders = ['hero'];
    if (inParty('vesper') && WORLD_STATE.carrying !== 'vesper') this.riders.push('ves');
    if (inParty('bramble')) this.riders.push('bramble');
    this.spot = {};
    this.faces = [];
    this.held = new Set();
  }

  // Over everything in the room. (Nothing to draw here: the streams draw the
  // riders, see PetalStreams.drawOver.)
  get sortY() {
    return 1e9;
  }

  draw() {}

  get blackout() {
    return this.dark;
  }

  // The camera looks a little ahead of them, the way they're going.
  get focus() {
    return { x: this.x + this.look.x, y: this.y + this.look.y - 4 };
  }

  update(dt, input) {
    this.t += dt;
    this.age += dt;
    this.cool = Math.max(0, this.cool - dt);
    const before = { x: this.x, y: this.y };
    // An arrow still held from walking on, or from the last hop, doesn't count
    // again until it's let go: every hop is its own press.
    for (const way of WAYS) {
      if (!input?.isDown(way)) this.held.delete(way);
      else if (this.state === 'board') this.held.add(way);
    }
    let air = false;
    let lead = this.stream.spec.lead ?? 46;
    if (this.state === 'board') {
      // Up off the swirl in a hop, into the stream's start.
      const k = clamp01(this.t / BOARD_SECONDS);
      const start = this.stream.at(0, this.spot);
      this.x = this.from.x + (start.x - this.from.x) * ease(k);
      this.y = this.from.y + (start.y - this.from.y) * ease(k) - Math.sin(Math.PI * k) * 12;
      air = k < 0.8;
      lead *= k;
      if (k >= 1) this.enter('ride');
    } else if (this.state === 'ride') {
      this.glide(dt);
      this.options = this.cool > 0 ? [] : this.findOptions();
      const pick = input && this.options.find((option) => input.isDown(option.way) && !this.held.has(option.way));
      if (pick) this.hopTo(pick.stream, pick.s, pick.way);
      else if (this.s >= this.stream.length) this.runOut();
    } else if (this.state === 'hop') {
      // Across to the other stream, which is carrying its own petals on meanwhile.
      const k = clamp01(this.t / HOP_SECONDS);
      this.hop.s = Math.min(this.hop.stream.length, this.hop.s + this.v * dt);
      const to = this.hop.stream.at(this.hop.s, this.spot);
      this.x = this.hop.x + (to.x - this.hop.x) * ease(k);
      this.y = this.hop.y + (to.y - this.hop.y) * ease(k) - Math.sin(Math.PI * k) * 5;
      this.dx += (to.dx - this.dx) * k;
      this.dy += (to.dy - this.dy) * k;
      if (k >= 1) {
        this.stream = this.hop.stream;
        this.s = this.hop.s;
        this.cool = 0.3;
        this.enter('ride');
      }
    } else if (this.state === 'land') {
      // Off the end, down onto the landing; then the others come in behind.
      const k = clamp01(this.t / LAND_SECONDS);
      const { landing } = this.stream;
      this.x = this.hop.x + (landing.x - this.hop.x) * ease(k);
      this.y = this.hop.y + (landing.y - this.hop.y) * k * k - Math.sin(Math.PI * k) * 6;
      air = true;
      lead = 0;
      if (k >= 1 && !this.landed) {
        this.landed = true;
        sfx('land');
      }
      if (this.landed) this.clock += 120 * dt;
      if (this.landed && this.clock - LAGS[this.riders[this.riders.length - 1]] >= this.travelled) this.finish(landing);
    } else if (this.state === 'spill') {
      // It gave out under you: on a little way, falling, and the screen goes dark.
      this.fall += 320 * dt;
      this.x += this.dx * this.v * 0.6 * dt;
      this.y += (this.dy * this.v * 0.6 + this.fall) * dt;
      this.dark = clamp01(this.t / SPILL_SECONDS);
      air = true;
      lead = 0;
      if (this.t >= SPILL_SECONDS + 0.15) this.setBack();
    }
    // The camera's look ahead eases round after them; the petals whipping
    // past the screen go the other way.
    const ease2 = Math.min(1, dt * (lead ? 2.2 : 5));
    this.look.x += (this.dx * lead - this.look.x) * ease2;
    this.look.y += (this.dy * lead * 0.6 - this.look.y) * ease2;
    this.rush.x -= this.dx * this.v * 2.4 * dt;
    this.rush.y -= this.dy * this.v * 2.4 * dt;
    if (Math.abs(this.dx) > 0.25) this.faceRight = this.dx > 0;
    // The track the others follow.
    const moved = Math.hypot(this.x - before.x, this.y - before.y);
    if (moved > 0) {
      this.travelled += moved;
      this.track.push({ d: this.travelled, x: this.x, y: this.y, dx: this.dx, dy: this.dy, air });
      while (this.track.length > 2 && this.track[1].d < this.travelled - HISTORY) this.track.shift();
    }
    if (!this.landed) this.clock = this.travelled;
  }

  enter(state) {
    this.state = state;
    this.t = 0;
  }

  // Carried along: quicker running downhill, slower climbing.
  glide(dt) {
    const here = this.stream.at(this.s, this.spot);
    const want = this.stream.speed * (1 + 0.3 * here.dy);
    this.v += (want - this.v) * Math.min(1, dt * 2.5);
    this.s += this.v * dt;
    const now = this.stream.at(this.s, this.spot);
    this.x = now.x;
    this.y = now.y;
    this.dx = now.dx;
    this.dy = now.dy;
  }

  // The streams near enough to hop to from here, and which key goes to each.
  findOptions() {
    const options = [];
    if (!this.stream.hops) return options;
    const reach = hopReach();
    for (const other of this.streams.streams) {
      if (other === this.stream || !other.hops) continue;
      const near = other.nearest(this.x, this.y);
      // (Not onto the last scrap of one, and not while the two are still one stream.)
      if (near.d > reach || near.d < 7 || other.length - near.s < 40) continue;
      const at = other.at(near.s, {});
      const ox = at.x - this.x;
      const oy = at.y - this.y;
      const way = Math.abs(oy) >= Math.abs(ox) ? (oy < 0 ? 'up' : 'down') : (ox < 0 ? 'left' : 'right');
      if (options.some((option) => option.way === way)) continue;
      options.push({ way, stream: other, s: near.s, x: at.x, y: at.y });
    }
    return options;
  }

  hopTo(stream, s, way = null) {
    if (way) this.held.add(way);
    this.hop = { stream, s, x: this.x, y: this.y };
    this.options = [];
    this.enter('hop');
    sfx('flutter');
  }

  // The end of the stream: onto the one it joins, down onto its landing, or nothing.
  runOut() {
    this.options = [];
    const { stream } = this;
    if (stream.next) this.hopTo(stream.next, stream.next.nearest(this.x, this.y).s);
    else if (stream.landing) {
      this.hop = { x: this.x, y: this.y };
      this.enter('land');
    } else {
      this.fall = 0;
      this.enter('spill');
      sfx('whoosh');
    }
  }

  // Set down: the hero stands where the stream ends, and the others gather.
  finish(landing) {
    const { scene } = this;
    const { player } = scene;
    player.x = landing.x;
    player.y = landing.y;
    player.facing = 'down';
    player.moving = false;
    scene.unstick?.();
    // (If that tile is another stream's swirl, it waits till you step off and on.)
    const [tx, ty] = player.tilePosition();
    this.streams.spent = this.streams.streams.find((s) => s.spec.from && s.spec.from.x === tx && s.spec.from.y === ty) ?? null;
    this.done = true;
  }

  // The stream gave out: back on the swirl you boarded at, nothing lost.
  setBack() {
    this.streams.spent = this.first;
    this.scene.fadeIn = 0.4;
    this.scene.player.facing = 'down';
    this.scene.player.moving = false;
    this.dark = 0;
    this.done = true;
  }

  // Where the rider `lag` pixels behind the front is, on the front's own track.
  behind(lag) {
    const d = this.clock - lag;
    const { track } = this;
    if (d <= track[0].d) return track[0];
    for (let i = track.length - 1; i > 0; i--) {
      if (track[i - 1].d <= d) {
        const a = track[i - 1];
        const b = track[i];
        if (d >= b.d) return b;
        const k = (d - a.d) / (b.d - a.d || 1);
        return { d, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dx: b.dx, dy: b.dy, air: a.air && b.air };
      }
    }
    return track[0];
  }

  // The three of them, back to front, each on a crest of petals with a wake behind.
  drawParty(ctx, camera) {
    const time = this.age;
    const going = clamp01(this.v / 60) * (this.state === 'ride' || this.state === 'hop' ? 1 : 0.4);
    this.faces = [];
    for (let i = this.riders.length - 1; i >= 0; i--) {
      const who = this.riders[i];
      const at = this.behind(LAGS[who]);
      // Standing where they'll get on, till it's their turn.
      const waiting = at === this.track[0] && this.state === 'board';
      // Set down: a step apart, not all on one spot.
      const arrived = this.landed && at === this.track[this.track.length - 1];
      const aside = arrived ? (this.faceRight ? -1 : 1) * i * 10 : 0;
      // Swaying across the stream and bobbing on it, each in their own time.
      const sway = at.air ? 0 : Math.sin(time * 2.6 + i * 1.9) * 2.2;
      const bob = at.air ? 0 : Math.sin(time * 5.2 + i * 2.3) * 1.3;
      const x = Math.round(at.x - at.dy * sway + aside - camera.x);
      const y = Math.round(at.y + at.dx * sway + bob - camera.y);
      if (!at.air) this.drawCrest(ctx, x, y, at, time, i, going);
      this.faces.push({ x, y, h: who === 'hero' ? 26 : who === 'ves' ? 20 : 16 });
      if (who === 'hero') this.drawHero(ctx, x, y, at, time);
      else if (who === 'ves') this.drawVes(ctx, x, y, at, time, waiting || arrived);
      else this.drawBramble(ctx, x, y, at, time, waiting || arrived);
    }
  }

  // The petals bunched up under a rider like a board, and thrown back behind.
  drawCrest(ctx, x, y, at, time, index, going) {
    for (let i = 0; i < 11; i++) {
      const across = (i - 5) * 1.7;
      const jitter = Math.sin(time * 9 + i * 2.1 + index) * 0.8;
      ctx.fillStyle = i % 3 === 0 ? PETAL_LIT : PETAL[(i + index) % 5];
      ctx.fillRect(Math.round(x + at.dx * across - at.dy * jitter), Math.round(y + at.dy * across + 1 + jitter + Math.abs(i - 5) * 0.25), 2, i % 2 ? 1 : 2);
    }
    // The wake: petals flung out behind, spreading.
    for (let i = 0; i < 9; i++) {
      const k = wrap(time * 2.2 + i / 9 + index * 0.37, 1);
      const back = 7 + k * 22 * going;
      const spread = (i % 2 ? 1 : -1) * (1 + k * 6) + Math.sin(time * 7 + i) * 0.8;
      ctx.fillStyle = k > 0.6 ? PETAL_PALE[i % 5] : PETAL[i % 5];
      ctx.fillRect(Math.round(x - at.dx * back - at.dy * spread), Math.round(y - at.dy * back + at.dx * spread + 1), k < 0.5 ? 2 : 1, 1);
    }
    // Speed: thin bright lines streaming back from them.
    if (going < 0.6) return;
    ctx.fillStyle = PETAL_LIT;
    for (let i = 0; i < 3; i++) {
      const flick = wrap(time * 3.1 + i * 0.41 + index * 0.2, 1);
      if (flick > 0.7) continue;
      const off = (i - 1) * 7 - 9;
      const start = 9 + flick * 14;
      for (let j = 0; j < 9; j++) {
        ctx.fillRect(Math.round(x - at.dx * (start + j) - at.dy * off * 0.2), Math.round(y - at.dy * (start + j) + off), 1, 1);
      }
    }
  }

  // The hero stands on it, knees bent, leaning into the wind.
  drawHero(ctx, x, y, at, time) {
    const set = pictures().hero[this.faceRight ? 'right' : 'left'];
    const picture = at.air ? set.stand : Math.sin(time * 1.3) > 0.82 ? set.lean : set.surf;
    ctx.drawImage(picture, x - Math.floor(picture.width / 2), y - picture.height + 1);
  }

  // Ves sits side-saddle on her shut umbrella and looks bored.
  drawVes(ctx, x, y, at, time, standing) {
    if (standing || at.air) {
      const frames = memberFrames('vesper');
      const picture = standing ? frames.downIdle : frames[this.faceRight ? 'rightIdle' : 'leftIdle'];
      ctx.drawImage(picture, x - Math.floor(picture.width / 2), y - picture.height + 1);
      return;
    }
    const way = this.faceRight ? 1 : -1;
    const row = y - 4;
    // The umbrella under her, furled, point first: handle, cloth, tip.
    const bar = (from, to, dy, h, colour) => {
      ctx.fillStyle = colour;
      const a = x + Math.min(from * way, to * way);
      ctx.fillRect(a, row + dy, Math.abs(to - from) + 1, h);
    };
    bar(-13, 14, -1, 5, VES_PALETTE.k);
    bar(-12, -9, 0, 3, VES_PALETTE.d);
    bar(-13, -12, 1, 4, VES_PALETTE.d);
    bar(-8, 9, 0, 3, VES_PALETTE.q);
    bar(-8, 9, 2, 1, VES_PALETTE.Q);
    for (let i = -6; i <= 8; i += 4) bar(i, i, 0, 3, VES_PALETTE.Q);
    bar(10, 13, 1, 1, VES_PALETTE.d);
    const picture = pictures().ves[Math.sin(time * 0.9) > 0.9 ? 1 : 0];
    ctx.drawImage(picture, x - 7, y - picture.height + 2);
  }

  // Bramble goes on his stomach, head first, kicking, shouting the whole way.
  drawBramble(ctx, x, y, at, time, standing) {
    if (standing || at.air) {
      const frames = memberFrames('bramble');
      const picture = standing ? frames.downIdle : frames[this.faceRight ? 'rightStep' : 'leftStep'];
      ctx.drawImage(picture, x - Math.floor(picture.width / 2), y - picture.height + 1);
      return;
    }
    const way = this.faceRight ? 1 : -1;
    const picture = bramblePictures()[this.faceRight ? 'right' : 'left'][Math.floor(time / 0.14) % 2];
    const wobble = Math.round(Math.sin(time * 11) * 0.8);
    const left = x - Math.floor(picture.width / 2);
    ctx.drawImage(picture, left, y - picture.height + 2 + wobble);
    // The shout: three short lines off his open mouth, flickering.
    if (Math.floor(time / 0.09) % 3 === 0) return;
    const mouth = x + way * (Math.floor(picture.width / 2) + 2);
    for (const [ox, oy] of [[0, -6], [2, -3], [0, 0]]) {
      ctx.fillStyle = '#120c1c';
      ctx.fillRect(mouth + way * ox - (way < 0 ? 2 : 0), y - 5 + oy + 1, 3, 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mouth + way * ox - (way < 0 ? 2 : 0), y - 5 + oy, 3, 1);
    }
  }

  // Over the stream's own petals: where you can hop to, and the petals
  // whipping past close to the screen.
  drawFront(ctx, camera) {
    const time = this.age;
    for (const option of this.options) this.drawHint(ctx, camera, option, time);
    const going = this.state === 'ride' || this.state === 'hop' ? clamp01((this.age - BOARD_SECONDS) * 2) * clamp01(this.v / 70) : 0;
    if (going <= 0) return;
    ctx.save();
    ctx.globalAlpha = 0.8 * going;
    const random = seeded(4242);
    const long = Math.abs(this.dx) >= Math.abs(this.dy);
    for (let i = 0; i < 16; i++) {
      const quick = 0.7 + random() * 0.8;
      const x = Math.round(wrap(random() * 360 + this.rush.x * quick, 360) - 20);
      const y = Math.round(wrap(random() * 280 + this.rush.y * quick + Math.sin(time * 2 + i) * 5, 280) - 20);
      const big = random() < 0.4;
      ctx.fillStyle = PETAL_SHADE;
      ctx.fillRect(x + 1, y + 1, long ? (big ? 5 : 3) : 2, long ? 2 : (big ? 5 : 3));
      ctx.fillStyle = i % 3 ? PETAL[i % 5] : PETAL_LIT;
      ctx.fillRect(x, y, long ? (big ? 5 : 3) : 2, long ? 2 : (big ? 5 : 3));
    }
    ctx.restore();
  }

  // A hop you can make: a pair of chevrons on that side of you, and a dotted
  // line of petals across to the other stream.
  drawHint(ctx, camera, option, time) {
    const x = Math.round(this.x - camera.x);
    const y = Math.round(this.y - camera.y) - 12;
    const tx = option.x - camera.x;
    const ty = option.y - camera.y - 2;
    for (let i = 1; i <= 5; i++) {
      const k = wrap(i / 6 + time * 1.5, 1);
      ctx.fillStyle = PETAL_LIT;
      ctx.fillRect(Math.round(x + (tx - x) * k), Math.round(y + 10 + (ty - y - 10) * k), 2, 2);
    }
    const [ox, oy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[option.way];
    const reach = option.way === 'up' ? 22 : option.way === 'down' ? 22 : 18;
    const pulse = Math.round(wrap(time * 2.4, 1) * 3);
    for (let n = 0; n < 2; n++) {
      const cx = x + ox * (reach + n * 5 + pulse);
      const cy = y + oy * (reach + n * 5 + pulse);
      for (const [colour, shift] of [['#7a2a52', 1], ['#ffffff', 0]]) {
        ctx.fillStyle = colour;
        // The point, then two arms swept back from it.
        for (let j = 0; j <= 3; j++) {
          for (const side of [-1, 1]) {
            ctx.fillRect(cx - ox * j + (oy ? side * j : 0), cy - oy * j + (ox ? side * j : 0) + shift, 1 + (oy ? 0 : 1), 1 + (ox ? 0 : 1));
          }
        }
      }
    }
  }
}
