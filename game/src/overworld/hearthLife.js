import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { PROP_PALETTE, PROP_SPRITES } from '../data/art/props.js';
import { makeSprite } from '../engine/sprite.js';
import { animationFrame } from '../engine/animations.js';

// THE TRAY RUN (Hearth, Chapter 6): the town's kids slide down the big drift on tea trays,
// one after another, and trudge back up the side dragging them; and a spare tray at the top
// is yours. (draft, 22 November 2026)
//
// A room's `trayRun` field:
//   trayRun: {
//     path: [[x, y, lift], ...]   the run, top to bottom, in tiles; `lift` is how high off the
//                                 floor that point is, in pixels (24 on a shelf, 12 on a step, 0 down)
//     up:   [[x, y, lift], ...]   the way the kids trudge back up, bottom to top
//     kids: ['hd_kid_tray_a', ...] who's sliding (an animation each, and `<name>_walk` going up)
//     seconds: 3.4                how long a slide takes
//   }
// and a prop with `trayRide: true` (the spare tray): Z on it and the three of you go down the
// run on trays in a line, the hero first, fast, ash spraying; at the bottom you're set down at
// the run's last point. The first time, [tray_first] in the room's text; after, [tray_again].

const ease = (k) => k * k * (3 - 2 * k);
const clamp01 = (k) => Math.max(0, Math.min(1, k));

// (27 Nov 2026) The run as one smooth curve, not straight lines with corners: a Catmull-Rom curve through
// the room's points, cut fine, with the distance along it, so a slider keeps one even speed round the
// bends. The height off the floor eases from point to point (smoothstep), so a tray rolls over the lip of
// each step and settles, instead of sinking at a steady slant.
const curves = new WeakMap();
function curveOf(points) {
  if (curves.has(points)) return curves.get(points);
  const P = points.map(([x, y, h = 0]) => ({ x: x * T + T / 2, y: y * T + T, lift: h }));
  const out = [];
  const N = 16;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < N; j++) {
      const t = j / N, t2 = t * t, t3 = t2 * t;
      const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
      out.push({ x: cr(p0.x, p1.x, p2.x, p3.x), y: cr(p0.y, p1.y, p2.y, p3.y), lift: p1.lift + (p2.lift - p1.lift) * ease(t) });
    }
  }
  out.push({ ...P[P.length - 1] });
  let d = 0;
  out[0].d = 0;
  for (let i = 1; i < out.length; i++) { d += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y); out[i].d = d; }
  const curve = { pts: out, length: d };
  curves.set(points, curve);
  return curve;
}

// Where you are `dist` pixels along the curve (and which way it's heading there).
function atDistance(points, dist) {
  const { pts, length } = curveOf(points);
  const d = Math.max(0, Math.min(length, dist));
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].d <= d) lo = mid; else hi = mid; }
  const a = pts[lo], b = pts[hi];
  const r = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
  return { x: a.x + (b.x - a.x) * r, y: a.y + (b.y - a.y) * r, lift: a.lift + (b.lift - a.lift) * r, dx: b.x - a.x, dy: b.y - a.y };
}

// `k` (0 to 1) of the way along, by distance.
function along(points, k) {
  return atDistance(points, clamp01(k) * curveOf(points).length);
}

// How far down a slide is after `k` of its time: a push off, picking up speed down the steps, and a long
// glide out across the flat to a stop (no dead stop at full speed). Speed peaks a little past halfway.
const slide = (k) => ease(Math.pow(clamp01(k), 1.25));
// Its speed then (for the spray and the rattle), 0 to about 1.
const slideSpeed = (k) => { const e = 0.01; return Math.min(1, (slide(Math.min(1, k + e)) - slide(Math.max(0, k - e))) / (2 * e) / 1.9); };

const canvases = new Map();
function spriteOf(name) {
  if (!canvases.has(name)) canvases.set(name, PROP_SPRITES[name] ? makeSprite(PROP_SPRITES[name], PROP_PALETTE) : null);
  return canvases.get(name);
}

export class HearthLife {
  constructor(scene, run) {
    this.scene = scene;
    this.run = run;
    this.time = 0;
    this.ride = null;
    this.spray = [];
    const seconds = run.seconds ?? 3.4;
    // Each kid: a slide, a sit, a trudge up, a pause at the top, round again; spread out.
    this.cycle = seconds + 1.2 + (run.upSeconds ?? 9) + 1.6;
    this.kids = (run.kids ?? []).map((name, i) => ({ name, offset: (i * this.cycle) / Math.max(1, run.kids.length) }));
    const data = scene.roomData;
    (data.props ?? []).forEach((info, i) => {
      const prop = scene.room.allProps[i];
      if (prop && info.trayRide) prop.trayRide = true;
    });
  }

  get busy() {
    return Boolean(this.ride);
  }

  // Z on the spare tray. (27 Nov 2026) The three of you push off one after another, sitting on your trays,
  // and come to a stop in a line at the bottom, each where their own slide ran out: nobody pops into place.
  use(prop) {
    if (this.ride) return;
    const scene = this.scene;
    const seconds = (this.run.seconds ?? 3.4) * 0.95;
    const L = curveOf(this.run.path).length;
    const riders = [{ who: null, tray: 'hd_tray_b' }];
    for (const [id, tray, sit] of [['vesper', 'hd_tray_a', 'vesper_sit'], ['bramble', 'hd_tray_c', 'bramble_sit']]) {
      const f = (scene.followers ?? []).find((x) => x.id === id);
      if (f) riders.push({ who: id, f, tray, sit });
    }
    // Each one starts a beat after the one in front, and stops a tray's length behind them.
    riders.forEach((rd, i) => { rd.delay = i * 0.24; rd.end = L - i * 15; });
    this.ride = { t: 0, prop, seconds, riders, done: seconds + riders[riders.length - 1].delay + 0.45 };
    prop.hidden = true;
    for (const f of scene.followers ?? []) f.hidden = true;
    scene.player.perform?.('crouch');
    sfx('whoosh');
  }

  // Where rider `rd` is at ride time `t`: along the run, a rattle over the steps at speed.
  riderAt(rd, t) {
    const r = this.ride;
    const k = clamp01((t - rd.delay) / r.seconds);
    const p = atDistance(this.run.path, slide(k) * rd.end);
    const speed = k > 0 && k < 1 ? slideSpeed(k) : 0;
    const rattle = speed > 0.45 && Math.sin(t * 37 + rd.delay * 11) > 0.55 ? 1 : 0;
    return { ...p, k, speed, lift: p.lift + rattle };
  }

  update(dt) {
    this.time += dt;
    for (const s of this.spray) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 200 * dt; }
    this.spray = this.spray.filter((s) => s.t < 0.5);
    const scene = this.scene;
    // The kids' sprays, while they're on screen, heavier the faster they go.
    for (const kid of this.kids) {
      const at = this.kidAt(kid);
      if (at.sliding && Math.random() < dt * 26 * at.speed) this.puff(at.x, at.y - at.lift, at.dx, at.dy);
      if (at.sliding && at.k < 0.05 && Math.floor((this.time - dt + kid.offset) % this.cycle * 10) !== Math.floor((this.time + kid.offset) % this.cycle * 10)) {
        const cam = scene.camera;
        if (at.x - cam.x > -20 && at.x - cam.x < W + 20 && at.y - cam.y > -20 && at.y - cam.y < H + 20) sfx('whoosh');
      }
    }
    const r = this.ride;
    if (!r) return;
    r.t += dt;
    const player = scene.player;
    for (const rd of r.riders) {
      const p = this.riderAt(rd, r.t);
      rd.at = p;
      if (p.speed > 0.05 && Math.random() < dt * 40 * p.speed) this.puff(p.x, p.y - p.lift, p.dx, p.dy);
      // A soft scrunch as each tray comes to rest.
      if (p.k >= 1 && !rd.stopped) { rd.stopped = true; sfx('crumble'); }
      if (rd.who) continue;
      player.x = Math.round(p.x);
      player.y = Math.round(p.y);
      player.ground = p.lift;
      player.facing = 'down';
    }
    scene.followCamera?.(player);
    if (r.t >= r.done) {
      const end = r.riders[0].at;
      player.x = Math.round(end.x);
      player.y = Math.round(end.y);
      player.ground = 0;
      player.perform?.('stand');
      // The other two get up off their trays where they stopped.
      for (const rd of r.riders) {
        if (!rd.f) continue;
        rd.f.hidden = false;
        rd.f.warpTo(Math.round(rd.at.x), Math.round(rd.at.y));
      }
      for (const f of scene.followers ?? []) f.hidden = false;
      r.prop.hidden = false;
      this.ride = null;
      WORLD_STATE.read ??= [];
      const first = !WORLD_STATE.read.includes('hearth_tray_ride');
      if (first) WORLD_STATE.read.push('hearth_tray_ride');
      // (Bramble's words, and Ves's answer after, if the text file has one.)
      scene.say(scene.roomData.textFile, first ? 'tray_first' : 'tray_again', 'bramble');
    }
  }

  // Ash thrown up off a tray's front edge, out to the sides and back the way it came.
  puff(x, y, dx = 0, dy = 1) {
    const n = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < 3; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      this.spray.push({ x: x + (dx / n) * 6 + (Math.random() - 0.5) * 6, y: y - 1, vx: (-dy / n) * side * (25 + Math.random() * 30) - (dx / n) * 20, vy: -35 - Math.random() * 40, t: Math.random() * 0.15 });
    }
  }

  // Where a kid is now: sliding down, sat at the bottom, trudging up or waiting at the top.
  kidAt(kid) {
    const seconds = this.run.seconds ?? 3.4;
    const up = this.run.upSeconds ?? 9;
    let t = (this.time + kid.offset) % this.cycle;
    if (t < seconds) {
      const k = t / seconds;
      return { ...along(this.run.path, slide(k)), sliding: true, k, speed: slideSpeed(k) };
    }
    t -= seconds;
    if (t < 1.2) return { ...along(this.run.path, 1), sat: true };
    t -= 1.2;
    if (t < up) return { ...along(this.run.up, t / up), walking: true };
    return { ...along(this.run.path, 0), sat: true };
  }

  draw(ctx) {
    const cam = this.scene.camera;
    for (const kid of this.kids) {
      const at = this.kidAt(kid);
      // Sliding, arms up and the scarf going; sat still, hands on the rim (`<name>_sat`); trudging up, the walk.
      const name = at.walking ? `${kid.name}_walk` : at.sat ? `${kid.name}_sat` : kid.name;
      const frame = (at.sat ? spriteOf(name) : animationFrame(name, this.time, at.walking ? 0.22 : 0.16)) ?? spriteOf(name) ?? spriteOf(kid.name);
      if (!frame) continue;
      const x = Math.round(at.x - frame.width / 2 - cam.x);
      const y = Math.round(at.y - at.lift - frame.height - cam.y + 2);
      if (x < -frame.width || y < -frame.height || x > W || y > H) continue;
      ctx.fillStyle = 'rgba(30, 26, 24, 0.25)';
      ctx.fillRect(x + 4, Math.round(at.y - at.lift - cam.y) - 1, frame.width - 8, 2);
      ctx.drawImage(frame, x, y);
    }
    // You (and the other two behind) sat on trays, the back ones first.
    const r = this.ride;
    if (r) {
      const scene = this.scene;
      for (let i = r.riders.length - 1; i >= 0; i--) {
        const rd = r.riders[i];
        const p = rd.at ?? this.riderAt(rd, r.t);
        const gx = Math.round(p.x - cam.x);
        const gy = Math.round(p.y - p.lift - cam.y);
        ctx.fillStyle = 'rgba(30, 26, 24, 0.25)';
        ctx.fillRect(gx - 7, Math.round(p.y - p.lift - cam.y) + 2, 14, 2);
        const traySprite = spriteOf(rd.tray);
        if (traySprite) ctx.drawImage(traySprite, Math.round(gx - traySprite.width / 2), gy - traySprite.height + 4);
        if (!rd.who) { scene.player.draw(ctx, cam); continue; }
        const body = spriteOf(rd.sit);
        if (body) ctx.drawImage(body, Math.round(gx - body.width / 2), gy - body.height + 1);
      }
    }
    for (const s of this.spray) {
      ctx.fillStyle = s.t > 0.35 ? 'rgba(200, 196, 188, 0.5)' : 'rgba(220, 216, 208, 0.9)';
      ctx.fillRect(Math.round(s.x - cam.x), Math.round(s.y - cam.y), 1, 1);
    }
  }
}

// A room with a `trayRun` gets this; anywhere else, nothing.
export function makeHearthLife(scene) {
  return scene.roomData.trayRun ? new HearthLife(scene, scene.roomData.trayRun) : null;
}
