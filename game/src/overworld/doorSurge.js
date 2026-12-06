import { lastLightDoor } from './lastLightNear.js';

// (draft, 2026-11-18) THE SEA COMING OUT OF THE TOWER DOOR, at the end of chapter 5 (the_bell in
// tideHeldFinale.js, at the foot of the Last Light). Switched on through the sea's effects
// (tideFx.js) by a scene's `stage` step:
//
//   { fx: { door: { at: { x: 20, y: 17 }, thud: 1 } } }
//         the door takes a blow from inside: both leaves jolt out a pixel or two and spring
//         back, the stones round it shake, grit comes down off the arch, and water squirts out
//         through the crack (and the hinges, on the harder ones). `at` is the room's
//         `lastLightNear` spot (the tile the door is centred on, the tower's last row).
//         `thud` is how hard (0.5 to 1.5). The sound is the scene's own `sound` step.
//   { fx: { door: { open: true } } }
//         the doors fling open and bang back against the tower, and the inside of the arch is
//         the sea, standing up in there and coming out.
//   { fx: { outflow: { power: 1 } } }
//         the sea pouring out through the doorway: a heavy body of water out of the arch, down
//         the step and across the rock, spreading and thinning as it goes, a white foam front
//         running ahead of it, spray thrown up at the frame.
//   { fx: { outflow: { hold: 'player' } } }
//         someone stands in the way (an actor id, or 'player'): the heavy water piles up against
//         their back and breaks round them, foam boiling either side, and the thin water in
//         front of them runs off. `rate: 0, seconds: 2` slows it all to a stand (the light
//         holding it); `power: 0` (with `seconds`) fades it out; `outflow: null` clears it.
//   { fx: { door: { at, open: 'wide' } } }  standing open already (no bang, no spray).
//   { fx: { door: { close: 3 } } }  the doors drift shut by themselves over that many seconds (the
//         scene gives it its creak and its soft thud).
//   { fx: { door: null } }  the door back to the picture in the tower.
//
// How it sits among the people: the door and the water are one thing drawn on the floor of the
// room, sorted just in front of the tower's foot (`sortY` below), so everyone standing on the
// rock (the hero in the doorway too) is drawn over it. Only the spray thrown up round whoever
// holds it is drawn over them (drawOver), so it breaks round them.

function noise(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
// Soft, cloudy noise (smooth between whole numbers): for foam that comes in clumps, not salt and pepper.
function cloud(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const at = (i, j) => noise(i * 57.3 + j * 113.9);
  const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * sx;
  const bottom = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * sx;
  return top + (bottom - top) * sy;
}
const ease = (k) => k * k * (3 - 2 * k);
const tween = (from, to, seconds) => ({ from, to, t: 0, seconds: seconds ?? 0 });
const now = (tw) => (!tw ? 0 : !tw.seconds || tw.t >= tw.seconds ? tw.to : tw.from + (tw.to - tw.from) * ease(tw.t / tw.seconds));

// The water's colours, deep to light, and the foam.
const DEEP = [16, 62, 60];
const BODY = [34, 108, 98];
const THIN = [78, 156, 140];
const LIGHT = [160, 224, 204];
const FOAM = [236, 252, 244];

// How far the water can get across the rock (pixels from the step): short of where Ves and
// Bramble stand (row 21), so it never runs under them.
const REACH = 46;
// The heavy water, piling out behind the thin front.
const PILE = 30;
// The picture the water is painted into each frame (round the door, world pixels).
const BW = 200;
const BH = 150;

export class DoorSurge {
  constructor() {
    this.time = 0;
    this.door = null;
    this.flow = null;
    this.drops = [];
    this.grit = [];
    this.buffer = null;
  }

  get active() {
    return Boolean(this.door || this.flow);
  }

  apply(fx) {
    if (fx.door !== undefined) {
      const d = fx.door;
      if (!d) this.door = null;
      else {
        if (!this.door || d.at) this.door = { spec: d.at ?? this.door.spec, thuds: this.door?.thuds ?? [], open: this.door?.open ?? null, seep: this.door?.seep ?? 0, count: this.door?.count ?? 0 };
        if (d.thud) this.thud(d.thud);
        if (d.open) this.fling(d.open === 'wide');
        if (d.close && this.door.open) this.door.open.closing = { t: 0, seconds: d.close };
      }
    }
    if (fx.outflow !== undefined) {
      const o = fx.outflow;
      if (!o) this.flow = null;
      else {
        const old = this.flow;
        this.flow = {
          power: tween(now(old?.power), o.power ?? now(old?.power) ?? 1, o.seconds),
          rate: tween(now(old?.rate) || (old ? 0 : 1), o.rate ?? (old ? now(old.rate) : 1), o.seconds),
          hold: o.hold !== undefined ? o.hold : old?.hold ?? null,
          held: old?.held ?? 0,
          reach: old?.reach ?? 0,
          pile: old?.pile ?? 0,
          phase: old?.phase ?? 0,
        };
      }
    }
  }

  // Where the door is in the room, and its middle and foot (pixels).
  geometry() {
    const g = lastLightDoor(this.door?.spec ?? { x: 20, y: 17 });
    return { ...g, cx: g.x + g.w / 2, foot: g.y + g.h };
  }

  // A blow from inside.
  thud(power) {
    const d = this.door;
    d.thuds.push({ t: 0, power });
    d.count++;
    d.seep = Math.min(1, d.seep + 0.25 * power);
    const g = this.geometry();
    const seed = this.time * 71 + d.count * 13;
    // Grit and flakes of stone shaken off the arch, and a breath of dust.
    for (let i = 0; i < Math.round(14 * power); i++) {
      const a = Math.PI * (0.15 + 0.7 * noise(seed + i));
      const x = g.cx - Math.cos(a) * (g.w / 2 + 3);
      const y = g.y + 20 - Math.sin(a) * 22 - 2;
      this.grit.push({ x, y, vx: (noise(seed + i + 5) - 0.5) * 14, vy: -noise(seed + i + 7) * 12, floor: g.foot + 1 + noise(seed + i + 9) * 12, size: noise(seed + i + 11) > 0.8 ? 2 : 1, life: 0, color: ['#4a5a54', '#2b3a35', '#6a7a70', '#1a2622'][Math.floor(noise(seed + i + 13) * 4)] });
    }
    for (let i = 0; i < Math.round(4 * power); i++) {
      this.grit.push({ dust: true, x: g.cx + (noise(seed + i + 30) - 0.5) * g.w, y: g.y + 6 + noise(seed + i + 31) * 14, r: 1.5 + noise(seed + i + 32) * 2, vy: 6 + noise(seed + i + 33) * 6, life: 0, span: 1 + noise(seed + i + 34) });
    }
    // Water forced out through the crack between the leaves, toward us and down onto the rock.
    for (let i = 0; i < Math.round(18 * power); i++) {
      const y = g.foot - 4 - noise(seed + i + 50) * 30;
      const side = noise(seed + i + 51) < 0.5 ? -1 : 1;
      this.drops.push({ x: g.cx + side * 0.5, y, vx: side * (8 + noise(seed + i + 52) * 34), vy: -10 - noise(seed + i + 53) * 30, floor: g.foot + 2 + noise(seed + i + 54) * 14, life: 0, white: noise(seed + i + 55) > 0.4 });
    }
    // The harder ones: out round the hinges as well.
    if (d.count >= 2 || power >= 1) {
      for (const [side, hx] of [[-1, g.x + 1], [1, g.x + g.w - 1]]) {
        for (const hy of [g.foot - 32, g.foot - 18, g.foot - 4]) {
          for (let i = 0; i < 4; i++) {
            this.drops.push({ x: hx, y: hy + (noise(seed + hy + i) - 0.5) * 3, vx: side * (14 + noise(seed + hy + i + 1) * 26), vy: -8 - noise(seed + hy + i + 2) * 18, floor: g.foot + 1 + noise(seed + hy + i + 3) * 10, life: 0, white: true });
          }
        }
      }
    }
  }

  // Flung open: the leaves bang back against the tower, and spray goes up off the frame.
  fling(wide) {
    const d = this.door;
    d.open = { t: wide ? 9 : 0 };
    if (wide) return;
    const g = this.geometry();
    const seed = this.time * 37;
    for (let i = 0; i < 90; i++) {
      // All round the inside edge of the arch, thrown out and up.
      const a = Math.PI * noise(seed + i);
      const x = g.cx - Math.cos(a) * (g.w / 2 - 1);
      const y = g.y + 20 - Math.sin(a) * 20;
      const out = Math.cos(a);
      this.drops.push({ x, y, vx: -out * (30 + noise(seed + i + 1) * 60), vy: -30 - noise(seed + i + 2) * 70, floor: g.foot + 4 + noise(seed + i + 3) * 30, life: 0, white: noise(seed + i + 4) > 0.3 });
    }
  }

  // How far the leaves are jolted out by the blows right now (a quick shove, springing back).
  jolt() {
    let j = 0;
    for (const th of this.door?.thuds ?? []) {
      const t = th.t;
      // (Out fast, held there a moment under the weight, then springing back and shivering still.)
      if (t < 0.04) j += th.power * (t / 0.04);
      else if (t < 0.16) j += th.power;
      else j += th.power * Math.exp(-(t - 0.16) * 7) * Math.cos((t - 0.16) * 18);
    }
    return j;
  }

  update(dt, bodyAt) {
    this.time += dt;
    const d = this.door;
    if (d) {
      for (const th of d.thuds) th.t += dt;
      d.thuds = d.thuds.filter((th) => th.t < 1.2);
      if (d.open) d.open.t += dt;
      // Drifting shut: once it's home, it's the door in the tower's picture again.
      if (d.open?.closing) {
        d.open.closing.t += dt;
        if (d.open.closing.t >= d.open.closing.seconds) d.open = null;
      }
    }
    const f = this.flow;
    const g = this.door || f ? this.geometry() : null;
    if (f) {
      f.power.t += dt;
      f.rate.t += dt;
      const rate = now(f.rate);
      const power = now(f.power);
      // (Held, it doesn't freeze dead: it stops coming, but still shivers a little where it stands.)
      f.phase += dt * (rate * 46 + 3);
      // Out it comes: fast at first, slowing as it spreads and thins.
      f.reach = Math.min(REACH, f.reach + dt * rate * 150 * Math.pow(Math.max(0, 1 - f.reach / REACH), 0.7));
      f.pile = Math.min(PILE, f.pile + dt * rate * 70 * Math.pow(Math.max(0, 1 - f.pile / PILE), 0.6));
      const holder = f.hold ? bodyAt?.(f.hold) : null;
      f.at = holder ? { x: holder.x, y: holder.y } : null;
      if (holder) f.held = Math.min(1, f.held + dt * 1.2);
      // Spray: off the frame of the arch while it comes, and up round whoever holds it.
      const spray = dt * rate * power;
      const seed = this.time * 53;
      for (let i = 0; i < Math.round(spray * 50); i++) {
        const side = noise(seed + i) < 0.5 ? -1 : 1;
        const y = g.foot - 6 - noise(seed + i + 1) * 30;
        this.drops.push({ x: g.cx + side * (g.w / 2 - 2), y, vx: side * (14 + noise(seed + i + 2) * 30), vy: -20 - noise(seed + i + 3) * 40, floor: g.foot + 2 + noise(seed + i + 4) * 20, life: 0, white: noise(seed + i + 5) > 0.3 });
      }
      if (f.at) {
        for (let i = 0; i < Math.round(spray * 70 * f.held); i++) {
          const side = noise(seed + i + 20) < 0.5 ? -1 : 1;
          this.drops.push({ front: true, x: f.at.x + side * (5 + noise(seed + i + 21) * 4), y: f.at.y - 3 - noise(seed + i + 22) * 4, vx: side * (18 + noise(seed + i + 23) * 40), vy: -30 - noise(seed + i + 24) * 60, floor: f.at.y + 2 + noise(seed + i + 25) * 8, life: 0, white: noise(seed + i + 26) > 0.25 });
        }
      }
    }
    for (const p of this.drops) {
      p.life += dt;
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.drops = this.drops.filter((p) => !(p.vy > 0 && p.y >= p.floor) && p.life < 2.5);
    for (const p of this.grit) {
      p.life += dt;
      if (p.dust) { p.y += p.vy * dt; p.r += dt * 4; continue; }
      if (p.y >= p.floor) continue;
      p.vy += 200 * dt;
      p.x += p.vx * dt;
      p.y = Math.min(p.floor, p.y + p.vy * dt);
    }
    this.grit = this.grit.filter((p) => (p.dust ? p.life < p.span : p.life < 2.2));
  }

  // Sorted with the people: just in front of the tower's foot, so all of them are over it.
  get drawables() {
    if (!this.active) return [];
    const g = this.geometry();
    return [{ sortY: g.foot + 1, draw: (ctx, camera) => this.draw(ctx, camera) }];
  }

  draw(ctx, camera) {
    const g = this.geometry();
    const sx = Math.round(g.x - camera.x);
    const sy = Math.round(g.y - camera.y);
    const d = this.door;
    const open = d?.open;
    const j = this.jolt();
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (d && !open) {
      // The stones round it shaking with each blow.
      const shake = Math.abs(j) > 0.12 ? Math.round(Math.sin(this.time * 90) * Math.min(1, Math.abs(j))) : 0;
      if (shake) ctx.drawImage(g.frame, Math.round(g.frameX - camera.x) + shake, Math.round(g.frameY - camera.y));
      // The leaves: shoved out (toward us: a little apart and down) and springing back. The
      // crack between them shows the water behind, bright where it's forced through.
      const push = Math.max(0, j);
      const gap = Math.round(push * 1.5);
      const drop = Math.round(push);
      if (gap > 0 || drop > 0) {
        ctx.fillStyle = '#020707';
        ctx.fillRect(sx + 1, sy + 18, g.w - 2, g.h - 20);
        const half = g.w / 2;
        ctx.drawImage(g.leaves, 0, 0, half, g.leaves.height, sx - gap + shake, sy + drop, half, g.leaves.height);
        ctx.drawImage(g.leaves, half, 0, half, g.leaves.height, sx + half + gap + shake, sy + drop, half, g.leaves.height);
        // Bright water in the crack, and the leaves' lower edges catching the light as they come out.
        // (Thin and dark up the arch, where it only seeps; forced through white low down.)
        for (let y = sy + 18; y < sy + g.h - 2; y++) {
          const k = (y - sy - 18) / (g.h - 20);
          ctx.fillStyle = `rgba(${LIGHT.join(',')}, ${(0.25 + 0.7 * k * k).toFixed(3)})`;
          ctx.fillRect(sx + half - gap + shake, y, gap * 2, 1);
        }
        ctx.fillStyle = `rgba(${FOAM.join(',')}, 0.95)`;
        for (let y = sy + 30; y < sy + g.h - 2; y += 2) if (noise(y + Math.floor(this.time * 20)) > 0.5) ctx.fillRect(sx + half - gap + shake, y, gap * 2, 1);
        ctx.fillStyle = 'rgba(120, 170, 150, 0.6)';
        ctx.fillRect(sx - gap + shake, sy + drop + g.leaves.height - 1, half, 1);
        ctx.fillRect(sx + half + gap + shake, sy + drop + g.leaves.height - 1, half, 1);
      }
    }
    // Open: the dark inside of the tower where the door was (the water, if any, goes over it).
    if (open) {
      if (!this.hole) {
        this.hole = Object.assign(document.createElement('canvas'), { width: g.leaves.width, height: g.leaves.height });
        const hg = this.hole.getContext('2d');
        hg.drawImage(g.leaves, 0, 0);
        hg.globalCompositeOperation = 'source-in';
        hg.fillStyle = '#020707';
        hg.fillRect(0, 0, g.leaves.width, g.leaves.height);
      }
      ctx.drawImage(this.hole, sx, sy);
    }
    // The water: in the arch once it's open, and out over the step and the rock.
    this.paintWater(ctx, camera, g);
    if (open) this.drawLeavesOpen(ctx, camera, g);
    // Grit, dust and spray behind the people.
    this.drawBits(ctx, camera, false);
    ctx.restore();
  }

  // The leaves flung back: each one swinging out on its hinge toward us (narrowing, its far edge
  // coming down the step) and banging flat against the tower beside the arch, with a bounce.
  drawLeavesOpen(ctx, camera, g) {
    const t = this.door.open.t;
    const k = Math.min(1, t / 0.3);
    let angle = (1 - Math.pow(1 - k, 3)) * 168;
    if (t > 0.3) angle = 168 - 16 * Math.exp(-(t - 0.3) * 6) * Math.abs(Math.sin((t - 0.3) * 14));
    // (draft) Drifting shut by themselves: slow off the wall, swinging home, gentler at the end.
    const closing = this.door.open.closing;
    if (closing) angle *= 1 - ease(Math.min(1, closing.t / closing.seconds));
    const a = (angle * Math.PI) / 180;
    const half = g.w / 2;
    const top = Math.round(g.y - camera.y);
    const h = g.leaves.height;
    for (const side of [-1, 1]) {
      const hinge = Math.round((side < 0 ? g.x : g.x + g.w) - camera.x);
      ctx.save();
      ctx.translate(hinge, top);
      // (x along the leaf from its hinge; its far edge drops toward us as it swings.)
      ctx.transform(Math.cos(a), -side * 0.3 * Math.sin(a), 0, 1, 0, 0);
      if (side < 0) ctx.drawImage(g.leaves, 0, 0, half, h, 0, 0, half, h);
      else ctx.drawImage(g.leaves, half, 0, half, h, -half, 0, half, h);
      // Wet and in shadow once it's round against the wall.
      if (angle > 90) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(0, 8, 8, 0.35)';
        ctx.fillRect(side < 0 ? 0 : -half, 0, half, h);
      }
      ctx.restore();
    }
  }

  // The water, painted pixel by pixel into a picture round the door and put once.
  paintWater(ctx, camera, g) {
    const f = this.flow;
    const d = this.door;
    const open = d?.open;
    const seep = d?.seep ?? 0;
    if (!f && !seep) return;
    if (!this.buffer) {
      this.buffer = Object.assign(document.createElement('canvas'), { width: BW, height: BH });
      this.image = this.buffer.getContext('2d').createImageData(BW, BH);
    }
    const data = this.image.data;
    data.fill(0);
    const ox = Math.round(g.cx - BW / 2);
    const oy = Math.round(g.y - 12);
    const put = (x, y, c, a) => {
      const i = (y * BW + x) * 4;
      const old = data[i + 3] / 255;
      const out = a + old * (1 - a);
      if (out <= 0) return;
      data[i] = (c[0] * a + data[i] * old * (1 - a)) / out;
      data[i + 1] = (c[1] * a + data[i + 1] * old * (1 - a)) / out;
      data[i + 2] = (c[2] * a + data[i + 2] * old * (1 - a)) / out;
      data[i + 3] = out * 255;
    };
    const mix = (c1, c2, k) => [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k];
    const t = this.time;
    const power = f ? now(f.power) : 0;
    const rate = f ? now(f.rate) : 0;
    const phase = f ? f.phase : t * 10;
    const foamy = 0.35 + 0.65 * rate;
    const footY = g.foot - oy;
    const cxL = g.cx - ox;

    // 1. Inside the arch, once it's open: the sea standing up in the tower, nearly to the top of
    // the arch, churning, coming at us. Darker up in the arch, foam boiling where it tops out.
    if (open && f) {
      const level = 6 + Math.round(4 * (1 - rate)) + Math.round(Math.sin(t * 3) * 1.5);
      for (let j = 0; j < g.leaves.height + 2; j++) {
        for (let i = 0; i < g.w; i++) {
          if (!g.inside(i, j, -1) && j < g.leaves.height) continue;
          const x = Math.round(g.x - ox) + i;
          const y = Math.round(g.y - oy) + j;
          if (x < 0 || y < 0 || x >= BW || y >= BH) continue;
          const surface = level + Math.sin(i * 0.5 + t * 5) * 1.2 + Math.sin(i * 1.3 - t * 7) * 0.8;
          if (j < surface) { put(x, y, [2, 7, 7], 0.95); continue; }
          const depth = (j - surface) / (g.h - surface);
          // Long streaks rushing down at us, faster in the middle of the door; the water bulging
          // (lighter and darker swells sliding down it), and clumps of foam carried along.
          const mid = 1 - Math.abs(i - g.w / 2) / (g.w / 2);
          const fall = j - phase * (0.7 + mid * 0.5);
          const band = noise(Math.floor(i / 2) * 7.3 + 11);
          const streak = ((fall + band * 60) % 15 + 15) % 15;
          const swell = 0.5 + 0.5 * Math.sin(fall * 0.35 + i * 0.25);
          let c = mix(DEEP, BODY, Math.min(1, depth * 1.2) * (0.6 + 0.4 * swell));
          let a = 0.97 * power;
          if (streak < 3 && band > 0.35) c = mix(c, LIGHT, 0.45 + 0.2 * mid);
          if (cloud(i * 0.3, fall * 0.18) > 0.78 - 0.08 * foamy) c = mix(c, FOAM, 0.85);
          if (j - surface < 2 && cloud(i * 0.5, t * 3) > 0.3 * foamy) c = FOAM;
          // Foam tumbling over the step at the bottom.
          if (j > g.h - 7 && cloud(i * 0.45, fall * 0.4) > 0.5 - 0.25 * foamy) c = mix(c, FOAM, 0.9);
          put(x, y, c, a);
        }
      }
    }

    // 2. Out over the step and the rock: a sheet spreading out from the doorway, thinning as it
    // goes, the heavy water piled up behind its front, a white front running ahead.
    const reach = f ? f.reach : seep * 14;
    const pile = f ? f.pile : 0;
    // Before it opens it's only what gets out under the door: a narrow trickle.
    const mouth = open ? g.w / 2 - 3 : 2 + seep * 3;
    const holder = f?.at;
    const held = f?.held ?? 0;
    const hx = holder ? holder.x - ox : 0;
    const hy = holder ? holder.y - oy : 0;
    const alpha = f ? power : 0.7;
    if (reach > 0.5) {
      for (let y = footY - 3; y < Math.min(BH, footY + REACH + 4); y++) {
        const dy = y - (footY - 3);
        for (let x = 0; x < BW; x++) {
          const dx = x - cxL;
          const lat = Math.max(0, Math.abs(dx) - mouth);
          // It fans out from the door's corners: not sideways along the tower's foot straight away.
          if (lat > (dy + 3) * (2 + cloud(dx * 0.15, t * 0.8))) continue;
          const dist = Math.hypot(lat * 0.72, dy);
          const ang = Math.atan2(dy, lat * Math.sign(dx || 1));
          // The front: ragged, and the ragged bits move.
          const wob = 1 + 0.07 * Math.sin(ang * 7 + t * 2.1) + 0.04 * Math.sin(ang * 13 - t * 3.7) + 0.12 * (cloud(ang * 5 + 40, t * 0.6) - 0.5);
          let front = reach * wob;
          let pileFront = pile * (1 + 0.05 * Math.sin(ang * 9 + t * 4));
          // Whoever stands in it: the heavy water stops at their back and goes round them.
          let shade = 1;
          if (holder) {
            const ax = Math.abs(x - hx);
            const back = hy - 3 - (footY - 3);
            if (ax < 9) pileFront = Math.min(pileFront, back + (ax / 9) * 3);
            else if (ax < 16) pileFront = Math.max(pileFront, Math.min(back + 6, pile + 4));
            // In front of them the thin water runs off: a dry-ish lane opening where they stand.
            if (y > hy - 1 && ax < 6 + (y - hy) * 0.35) shade = 1 - held * Math.min(1, (y - hy + 2) / 5) * 0.92;
          }
          if (dist > front) continue;
          const k = dist / Math.max(1, front);
          // Streaks: thin lines running out along the flow, each its own length and place.
          const band = Math.floor(ang * 34);
          const n = noise(band * 1.7 + 300);
          const streak = ((dist - phase + n * 50) % 18 + 18) % 18;
          const lined = n > 0.45 && streak < 2 + n * 4;
          // Foam in clumps, carried out with it.
          const fleck = cloud(ang * 9, (dist - phase * 0.8) * 0.22);
          let c;
          let a;
          if (dist < pileFront) {
            // The heavy water: deep, fast, churning.
            const kk = dist / Math.max(1, pileFront);
            c = mix(BODY, DEEP, 0.4 * (1 - kk));
            a = 0.95;
            if (lined) c = mix(c, LIGHT, 0.55);
            if (fleck > 0.8 - 0.1 * foamy) c = mix(c, FOAM, 0.8);
            // Its crest: a rolling white lip along the front of it.
            if (pileFront - dist < 3) c = noise(x * 1.3 + Math.floor(t * 12) * 0.5) > 0.2 * foamy ? FOAM : LIGHT;
          } else {
            // The thin sheet running out ahead: paler and see-through, thinner as it goes.
            c = mix(BODY, THIN, Math.min(1, k * 1.2));
            a = 0.9 - 0.45 * k;
            if (lined) c = mix(c, LIGHT, 0.45);
            // Ripples of foam running out after the front, one behind another: the surge still coming.
            const ripple = ((dist - phase * 0.9) % 11 + 11) % 11;
            if (ripple < 1.2 && cloud(ang * 16, dist * 0.2) > 0.45) { c = mix(c, FOAM, 0.6); a = Math.max(a, 0.65); }
            if (fleck > 0.84 - 0.06 * foamy) { c = mix(c, FOAM, 0.7); a = Math.max(a, 0.7); }
            // The foam front: a broken white edge, thick in places, and lacy foam just behind it.
            const edge = cloud(ang * 14, t * 1.5);
            if (k > 0.9 - 0.06 * edge) { c = FOAM; a = 0.9 * (k > 0.97 ? 0.65 : 1); }
            else if (k > 0.72 && cloud(ang * 20, dist * 0.4 + t) > 0.66) { c = mix(c, FOAM, 0.75); a = Math.max(a, 0.6); }
          }
          // The foam heaped up at the back of whoever holds it, and boiling out at their sides.
          if (holder) {
            const ax = Math.abs(x - hx);
            const ry = y - hy;
            const boil = cloud(x * 0.4, y * 0.5 - f.phase * 0.12);
            if (ax < 12 && ry > -10 && ry < 0 && boil > 0.42 - 0.2 * held + (ax / 12) * 0.2) { c = FOAM; a = 0.95; }
            if (ax >= 5 && ax < 16 && ry > -5 && ry < 5 && boil > 0.35 + Math.abs(ry) * 0.06) { c = FOAM; a = 0.95; }
          }
          put(x, y, c, a * alpha * shade);
        }
      }
    }
    this.buffer.getContext('2d').putImageData(this.image, 0, 0);
    ctx.drawImage(this.buffer, ox - Math.round(camera.x), oy - Math.round(camera.y));
  }

  drawBits(ctx, camera, front) {
    for (const p of this.grit) {
      if (front) break;
      const x = Math.round(p.x - camera.x);
      const y = Math.round(p.y - camera.y);
      if (p.dust) {
        const a = Math.sin(Math.min(1, p.life / p.span) * Math.PI) * 0.14;
        ctx.fillStyle = `rgba(150, 170, 160, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, (2.2 - p.life) / 0.6));
      ctx.fillStyle = p.color;
      ctx.fillRect(x, y, p.size, p.size);
      ctx.globalAlpha = 1;
    }
    for (const p of this.drops) {
      if (Boolean(p.front) !== front) continue;
      const x = Math.round(p.x - camera.x);
      const y = Math.round(p.y - camera.y);
      ctx.fillStyle = p.white ? 'rgba(240, 255, 250, 0.9)' : 'rgba(150, 220, 200, 0.8)';
      ctx.fillRect(x, y, 1, p.vy < 0 && p.white ? 2 : 1);
    }
  }

  // Over the people: the spray breaking round whoever holds it.
  drawOver(ctx, camera) {
    // (draft, 2026-11-22) No arms drawn on him any more: his own sprite only, at its own proportions.
    this.drawShins(ctx, camera);
    if (!this.drops.length) return;
    this.drawBits(ctx, camera, true);
  }

  // (draft, 2026-11-22) Round whoever holds it, over them but only at shin height: the water parting
  // round his legs, a thin see-through sheet over his feet, and foam spouting up and out either side.
  // He stands on the rock with it breaking round him, not sunk in it.
  drawShins(ctx, camera) {
    const f = this.flow;
    if (!f?.at || f.held <= 0) return;
    const x = Math.round(f.at.x - camera.x);
    const feet = Math.round(f.at.y - camera.y);
    const k = Math.min(1, f.held) * Math.max(0.3, now(f.power));
    const step = Math.floor(f.phase * 0.6);
    ctx.save();
    // The sheet running past his feet.
    ctx.globalAlpha = 0.55 * k;
    ctx.fillStyle = `rgb(${THIN.join(',')})`;
    ctx.fillRect(x - 7, feet - 2, 14, 3);
    for (let i = -11; i <= 11; i++) {
      const n = noise(i * 7.1 + step * 0.37);
      const side = Math.abs(i);
      // Foam: low and lacy across the front of his feet, heaping up at his sides where it splits.
      const high = side < 4 ? (n > 0.5 ? 1 : 0) : side < 9 ? 2 + Math.round(n * 4) : Math.round(n * 2);
      if (!high) continue;
      ctx.globalAlpha = (side < 4 ? 0.7 : 0.95) * k;
      ctx.fillStyle = n > 0.3 ? `rgb(${FOAM.join(',')})` : `rgb(${LIGHT.join(',')})`;
      ctx.fillRect(x + i, feet + 1 - high, 1, high);
    }
    ctx.restore();
  }
}
