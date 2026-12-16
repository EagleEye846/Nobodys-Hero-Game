import { defineBulletArt } from '../projectiles.js';
import { sfx } from '../../audio/music.js';
import { heat, realDt, ease } from './valleyKit.js';

// (draft, 15 Dec 2026) The shake's three monsters' attacks (chapter 7, act two, Festival Night's last room, fn_29;
// they carry on into the castle walls): the GRIN MASK, the DUD SHELL and the SPINNING TOP. Festival things that woke
// at a hundred when the ground shook. Every bullet is a bit of the monster: ribbons, HA puffs, fuses, star-willow
// trails, tops and string. Each attack has one idea, and a twist that turns up partway through:
//
// GRIN MASK
//   maskFaces    FACES ALL ROUND: four masks ring the box, each pulling a face, and in turn they lash ribbons out of
//                their mouths at you. The sulking one never does: stand in front of it. Every two seconds they all
//                flip over to new faces, and the sulk moves: follow it.
//   maskRibbons  CORDS: its cords hang across the box, sagging, pinned at both ends, then snap tight in a straight
//                line. Halfway they come in crossed pairs: where they cross they knot, and the knot is thrown at you.
//   maskLaugh    IT CAN'T STOP: laughter comes out as puffs of HA that drift across and pop. The puffs get bigger and
//                slower until one huge HA fills half the box (it shows which half first). Be on the other side.
// DUD SHELL
//   dudFuse      FUSES: fuse cord is laid across the box and lit from one end; the spark runs along it spitting
//                embers. Burnt fuse is safe. Halfway the fuses cross, and a spark that meets a crossing splits and
//                runs both ways along the other fuse.
//   dudFlower    IT FINALLY GOES OFF: a shell goes up and opens into a slow ring of stars (its gap shown as it
//                rises), which hangs, then falls as willow trails. Each flower is a ring bigger than the last and
//                its gap turns a notch round each time, so later ones can only be got through the gap.
//   dudFizzle    DUDS: small shells roll in and sit fizzing. Most go out. The colour of the fizz says which will go
//                off: gold goes off, grey goes out. On the third wave the colours change: now pink goes off, gold
//                goes out.
// SPINNING TOP
//   topBounce    TOPS: tops spin across the box in straight lines and rebound off the walls, scratching the floor
//                behind them. When two meet they swap directions with a clack. One more joins every two seconds.
//   topString    THE STRING: its string whips across the box, lies there, and is yanked back, pulling you a step
//                with it (along it, and in towards it if you're close: lean away). Halfway tops are left standing in the box: the string winds round one, and when it's
//                yanked the top is launched at you (where it's going is scratched in first).
//   topDance     THE BIG TOP: one big top dances over your head, its shadow following you; the shadow stops, it drops
//                there and throws a ring of paint chips (laid round the shadow first, gap and all) and a flick of
//                chips at you. Halfway it starts to wobble: the gap widens, but the drops come sooner.
//   (topBounce: every knock off a wall also kicks a splinter at you, and a clack sprays chips.)
//
// They keep the festival fight song's beat ("Stall Brawl", 160 to the minute) and their own time (valleyKit.js):
// `heat` only thins or tightens things. The monster stands to the right of the box.
//
// Everything here works out where it is from its own age (or from paths worked out when it's made), so the dodge
// bot's look-ahead copies step it safely.

const TAU = Math.PI * 2;
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const blinkAlpha = (age) => (Math.floor(age * 8) % 2 ? 0.3 : 0.85);
const wrapA = (a) => ((a + Math.PI * 3) % TAU) - Math.PI;

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const u = l2 ? clampN(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
  return Math.hypot(px - (ax + dx * u), py - (ay + dy * u));
}
const rect = (ctx, color, x, y, w = 1, h = 1) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};
function disc(ctx, color, cx, cy, rx, ry = rx) {
  ctx.fillStyle = color;
  const r = Math.round(ry);
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.25))));
    ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
  }
}
// The line through (px, py) at `ang`, cut to the box (pushed `m` past its walls).
function chord(box, px, py, ang, m = 0) {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  let lo = -1e9;
  let hi = 1e9;
  const x0 = box.x - m; const x1 = box.x + box.w + m; const y0 = box.y - m; const y1 = box.y + box.h + m;
  if (Math.abs(dx) > 1e-6) { const a = (x0 - px) / dx; const b = (x1 - px) / dx; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); }
  if (Math.abs(dy) > 1e-6) { const a = (y0 - py) / dy; const b = (y1 - py) / dy; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); }
  return { ax: px + dx * lo, ay: py + dy * lo, bx: px + dx * hi, by: py + dy * hi };
}
// A value bounced back and forth between lo and hi (for things that rebound off the walls).
function fold(v, lo, hi) {
  const span = hi - lo;
  const m = (((v - lo) % (2 * span)) + 2 * span) % (2 * span);
  return lo + (m <= span ? m : 2 * span - m);
}
// Rows of palette letters, drawn centred on (x, y) at `scale`.
function drawRows(ctx, rows, pal, x, y, scale = 1) {
  const w = rows[0].length;
  const h = rows.length;
  const ox = Math.round(x - (w * scale) / 2);
  const oy = Math.round(y - (h * scale) / 2);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const c = pal[rows[j][i]];
      if (c) rect(ctx, c, ox + i * scale, oy + j * scale, scale, scale);
    }
  }
}
// H and A, 3x5.
const GLYPHS = { H: ['1.1', '1.1', '111', '1.1', '1.1'], A: ['.1.', '1.1', '111', '1.1', '1.1'] };
function drawHa(ctx, x, y, scale, color, shadow) {
  const w = 7 * scale;
  const ox = Math.round(x - w / 2);
  const oy = Math.round(y - (5 * scale) / 2);
  ['H', 'A'].forEach((ch, n) => {
    GLYPHS[ch].forEach((row, j) => {
      for (let i = 0; i < 3; i++) {
        if (row[i] !== '1') continue;
        if (shadow) rect(ctx, shadow, ox + (n * 4 + i) * scale + 1, oy + j * scale + 1, scale, scale);
        rect(ctx, color, ox + (n * 4 + i) * scale, oy + j * scale, scale, scale);
      }
    });
  });
}

class Thing {
  constructor(life) {
    this.age = 0;
    this.life = life;
    this.grazed = false;
    this.dmg = null;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.life; }

  edgeDistance() { return Infinity; }
}

// ===========================================================================
// GRIN MASK

const MASK = {
  k: '#1a1218', w: '#f6efe0', W: '#d9cdb6', r: '#d8452f', R: '#f2826a', d: '#9c2a26', e: '#ffffff',
  b: '#2e3f86', B: '#5773c4', p: '#f2a0b4', y: '#f2c230', g: '#8a8fa8', G: '#5d6078',
};

// A knot of two ribbons, tied where they crossed.
defineBulletArt('gmKnot', { frames: [['Rr...rR', 'rRrdrRr', '.rrdrr.', 'rRrdrRr', 'Rr...rR']], palette: MASK, radius: 2.6, spin: 5 });
// A bit of a popped HA.
defineBulletArt('gmHaBit', { frames: [['.w.', 'wrw', '.w.'], ['.W.', 'WrW', '.W.']], palette: MASK, radius: 1.6, frameSeconds: 0.1 });

// A little festival mask, 15 across, centred on (x, y), pulling `expr`: 'grin' | 'scowl' | 'shock' | 'sulk'. `open`
// opens its mouth to spit; `flip` (0-1) squashes it sideways as it turns over to a new face.
function drawFace(ctx, x, y, expr, { open = false, flip = 1 } = {}) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip < 1) ctx.scale(Math.max(0.1, flip), 1);
  const sulk = expr === 'sulk';
  if (sulk) {
    // A little grey cloud over it, raining.
    disc(ctx, MASK.G, -2, -11, 3, 2);
    disc(ctx, MASK.G, 2, -12, 3, 2);
    disc(ctx, MASK.g, -2, -12, 2, 1);
    disc(ctx, MASK.g, 2, -13, 2, 1);
    rect(ctx, MASK.B, -3, -8, 1, 1);
    rect(ctx, MASK.B, 1, -9, 1, 1);
    rect(ctx, MASK.B, 3, -8, 1, 1);
  }
  disc(ctx, MASK.k, 0, 0, 7, 7);
  disc(ctx, sulk ? MASK.W : MASK.w, 0, 0, 6, 6);
  if (!sulk) {
    rect(ctx, MASK.W, 2, 3, 3, 2);
    rect(ctx, MASK.W, 4, 1, 1, 2);
  }
  rect(ctx, MASK.r, 0, -5, 1, 1);
  rect(ctx, MASK.p, -5, 1, 2, 1);
  rect(ctx, MASK.p, 4, 1, 2, 1);
  if (expr === 'grin') {
    for (const s of [-1, 1]) {
      rect(ctx, MASK.k, s * 3 - 1, -2, 1, 1);
      rect(ctx, MASK.k, s * 3, -3, 1, 1);
      rect(ctx, MASK.k, s * 3 + 1, -2, 1, 1);
    }
    if (!open) {
      rect(ctx, MASK.k, -4, 2, 9, 3);
      rect(ctx, MASK.e, -3, 2, 7, 1);
      rect(ctx, MASK.r, -2, 3, 5, 1);
    }
  } else if (expr === 'scowl') {
    rect(ctx, MASK.k, -5, -4, 2, 1);
    rect(ctx, MASK.k, -3, -3, 1, 1);
    rect(ctx, MASK.k, 4, -4, 2, 1);
    rect(ctx, MASK.k, 3, -3, 1, 1);
    rect(ctx, MASK.r, -3, -2, 1, 1);
    rect(ctx, MASK.r, 3, -2, 1, 1);
    if (!open) {
      rect(ctx, MASK.k, -2, 3, 5, 1);
      rect(ctx, MASK.k, -3, 4, 1, 1);
      rect(ctx, MASK.k, 3, 4, 1, 1);
    }
  } else if (expr === 'shock') {
    rect(ctx, MASK.k, -4, -3, 2, 2);
    rect(ctx, MASK.k, 3, -3, 2, 2);
    if (!open) {
      rect(ctx, MASK.k, -1, 2, 3, 3);
      rect(ctx, MASK.r, 0, 3, 1, 1);
    }
  } else {
    // The sulk: eyes half shut, a pout.
    rect(ctx, MASK.k, -4, -2, 3, 1);
    rect(ctx, MASK.k, 2, -2, 3, 1);
    rect(ctx, MASK.G, -4, -3, 3, 1);
    rect(ctx, MASK.G, 2, -3, 3, 1);
    rect(ctx, MASK.k, -2, 4, 1, 1);
    rect(ctx, MASK.k, -1, 3, 3, 1);
    rect(ctx, MASK.k, 2, 4, 1, 1);
    rect(ctx, MASK.R, -1, 4, 3, 1);
  }
  if (open && !sulk) {
    rect(ctx, MASK.k, -2, 1, 5, 4);
    rect(ctx, MASK.d, -1, 2, 3, 2);
    rect(ctx, MASK.r, 0, 3, 1, 2);
  }
  ctx.restore();
}

// A ribbon from (x0, y0) to (x1, y1), waving a little along its length; `forked` puts a swallowtail on the far end.
function drawRibbon(ctx, x0, y0, x1, y1, age, { forked = true, sag = 0 } = {}) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 1) return;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  const n = Math.ceil(len);
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    const wave = Math.sin(k * 0.45 - age * 18) * 1.1;
    const drop = sag * 4 * u * (1 - u);
    const x = x0 + ux * k - uy * wave;
    const y = y0 + uy * k + ux * wave + drop;
    rect(ctx, MASK.k, x, y + 1, 2, 1);
    rect(ctx, Math.floor(k / 4) % 2 ? MASK.r : MASK.R, x, y, 2, 1);
  }
  if (forked) {
    const ex = x1;
    const ey = y1 + sag * 0;
    rect(ctx, MASK.r, ex - uy * 2 + ux, ey + ux * 2 + uy, 1, 1);
    rect(ctx, MASK.r, ex + uy * 2 + ux, ey - ux * 2 + uy, 1, 1);
  }
}

// The four faces round the inside of the box (top, right, bottom, left), hung on its frame. `plan` is when they turn over and what each shows then;
// `spits` is when each opens its mouth (its lash comes `warn` later).
class FaceRing extends Thing {
  constructor({ box, plan, spits, warn, life }) {
    super(life);
    Object.assign(this, { box, plan, spits, warn });
  }

  spot(i) {
    const b = this.box;
    return [
      { x: b.x + b.w / 2, y: b.y + 8 },
      { x: b.x + b.w - 8, y: b.y + b.h / 2 },
      { x: b.x + b.w / 2, y: b.y + b.h - 8 },
      { x: b.x + 8, y: b.y + b.h / 2 },
    ][i];
  }

  // Where a face's ribbon comes from: its mouth.
  mouth(i) {
    const p = this.spot(i);
    return { x: p.x, y: p.y + 3 };
  }

  // The masks themselves are solid: don't stand on one.
  edgeDistance(x, y) {
    if (this.age < 0.25) return Infinity;
    let best = Infinity;
    for (let i = 0; i < 4; i++) {
      const p = this.spot(i);
      best = Math.min(best, Math.hypot(x - p.x, y - p.y) - 6);
    }
    return best;
  }

  entryAt(t) {
    let e = this.plan[0];
    for (const p of this.plan) if (p.t <= t) e = p;
    return e;
  }

  draw(ctx) {
    const t = this.age;
    const fade = Math.min(1, t / 0.25, (this.life - t) / 0.3);
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    const now = this.entryAt(t);
    const k = this.plan.indexOf(now);
    const since = t - now.t;
    for (let i = 0; i < 4; i++) {
      const p = this.spot(i);
      let expr = now.faces[i];
      let flip = 1;
      // Turning over: the old face squashes away, the new one opens out.
      if (k > 0 && since < 0.24) {
        flip = Math.abs(1 - since / 0.12);
        if (since < 0.12) expr = this.plan[k - 1].faces[i];
      }
      const open = this.spits.some((s) => s.f === i && t >= s.t && t < s.t + this.warn + 0.45);
      drawFace(ctx, p.x, p.y, expr, { open, flip });
    }
    ctx.restore();
  }
}

// A RIBBON LASHED out of a face's mouth at (ox, oy), towards where you were, and swept across: for `warn` the fan it
// will sweep shows as a dotted arc; then it shoots out to `reach` at one side of the fan, sweeps across to the
// other, and is pulled back in. Out of its reach is the only safe place from it.
class Lash extends Thing {
  constructor({ ox, oy, tx, ty, reach, warn, sweep = 0.55, way = 1 }) {
    super(warn + 0.1 + 0.3 + 0.15);
    Object.assign(this, { ox, oy, reach, warn, sweep, way, aim: Math.atan2(ty - oy, tx - ox) });
  }

  len() {
    const t = this.age - this.warn;
    if (t < 0) return 0;
    if (t < 0.1) return this.reach * (t / 0.1);
    if (t < 0.4) return this.reach;
    return this.reach * Math.max(0, 1 - (t - 0.4) / 0.15);
  }

  angle() {
    const t = clampN((this.age - this.warn - 0.1) / 0.3, 0, 1);
    return this.aim + this.way * this.sweep * (2 * ease(t) - 1);
  }

  edgeDistance(x, y) {
    const l = this.len();
    if (l < 2) return Infinity;
    const a = this.angle();
    return segDist(x, y, this.ox, this.oy, this.ox + Math.cos(a) * l, this.oy + Math.sin(a) * l) - 1.8;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blinkAlpha(this.age) * 0.7;
      const steps = Math.ceil((this.sweep * 2 * this.reach) / 4);
      for (let k = 0; k <= steps; k++) {
        const a = this.aim - this.sweep + (2 * this.sweep * k) / steps;
        rect(ctx, MASK.R, this.ox + Math.cos(a) * this.reach, this.oy + Math.sin(a) * this.reach, 1, 1);
      }
      const a0 = this.aim - this.way * this.sweep;
      for (let k = 4; k < this.reach; k += 4) rect(ctx, MASK.R, this.ox + Math.cos(a0) * k, this.oy + Math.sin(a0) * k, 1, 1);
    } else {
      const l = this.len();
      const a = this.angle();
      if (l >= 1) drawRibbon(ctx, this.ox, this.oy, this.ox + Math.cos(a) * l, this.oy + Math.sin(a) * l, this.age);
    }
    ctx.restore();
  }
}

// A CORD hung across the box between two pins (ax, ay) and (bx, by): it sags (harmless, fluttering) for `hang`, then
// snaps tight in a straight line (it hurts) for `hold`, then goes slack and falls away.
class Cord extends Thing {
  constructor({ ax, ay, bx, by, hang, hold }) {
    super(hang + hold + 0.35);
    Object.assign(this, { ax, ay, bx, by, hang, hold });
  }

  get taut() { return this.age >= this.hang && this.age < this.hang + this.hold; }

  edgeDistance(x, y) {
    if (!this.taut) return Infinity;
    return segDist(x, y, this.ax, this.ay, this.bx, this.by) - 1.6;
  }

  draw(ctx) {
    const t = this.age;
    ctx.save();
    // The pins: a red tassel knob at each end.
    for (const [px, py] of [[this.ax, this.ay], [this.bx, this.by]]) {
      rect(ctx, MASK.k, px - 2, py - 2, 5, 5);
      rect(ctx, MASK.r, px - 1, py - 1, 3, 3);
      rect(ctx, MASK.y, px, py, 1, 1);
    }
    if (t < this.hang) {
      ctx.globalAlpha = 0.45 + 0.4 * (t / this.hang) * (Math.floor(t * 10) % 2 ? 0.6 : 1);
      drawRibbon(ctx, this.ax, this.ay, this.bx, this.by, t, { forked: false, sag: 14 * (1 - 0.5 * (t / this.hang)) + Math.sin(t * 9) * 1.5 });
    } else if (t < this.hang + this.hold) {
      drawRibbon(ctx, this.ax, this.ay, this.bx, this.by, 0, { forked: false });
      if (t < this.hang + 0.06) {
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = MASK.e;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.ax, this.ay);
        ctx.lineTo(this.bx, this.by);
        ctx.stroke();
      }
    } else {
      const u = (t - this.hang - this.hold) / 0.35;
      ctx.globalAlpha = Math.max(0, 1 - u);
      drawRibbon(ctx, this.ax, this.ay, this.bx, this.by, t, { forked: false, sag: 24 * u });
    }
    ctx.restore();
  }
}

// A PUFF OF LAUGHTER: a little cloud with HA in it, drifting left from (x0, y0) at `speed` and bobbing; it swells
// for a moment and pops at `popAt` (the attack throws its bits).
class HaPuff extends Thing {
  constructor({ x0, y0, speed, r, popAt, bob }) {
    super(popAt);
    Object.assign(this, { x0, y0, speed, r, popAt, bob });
    this.popped = false;
  }

  where() {
    return { x: this.x0 - this.speed * this.age, y: this.y0 + Math.sin(this.age * this.bob.f + this.bob.p) * this.bob.a };
  }

  edgeDistance(x, y) {
    const p = this.where();
    return Math.hypot(x - p.x, y - p.y) - (this.r - 1);
  }

  draw(ctx) {
    const p = this.where();
    const swell = this.age > this.popAt - 0.25;
    const r = this.r + (swell ? 1 : 0);
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.age / 0.12);
    disc(ctx, MASK.k, p.x, p.y, r + 1, r);
    disc(ctx, swell && Math.floor(this.age * 16) % 2 ? MASK.e : MASK.w, p.x, p.y, r, r - 1);
    disc(ctx, MASK.W, p.x + 1, p.y + Math.round(r * 0.45), Math.max(1, r - 3), 1);
    drawHa(ctx, p.x, p.y, r >= 10 ? 2 : 1, MASK.r);
    ctx.restore();
  }
}

// THE BIG HA: it fills one half of the box (`side`). For `warn` its outline flashes there and the letters grow; then
// it's there for `hold` (it hurts anywhere in that half).
class BigHa extends Thing {
  constructor({ box, side, warn, hold }) {
    super(warn + hold + 0.3);
    Object.assign(this, { box, side, warn, hold });
    const b = box;
    const half = { left: [b.x - 6, b.y - 6, b.w / 2 + 7, b.h + 12], right: [b.x + b.w / 2 - 1, b.y - 6, b.w / 2 + 7, b.h + 12], top: [b.x - 6, b.y - 6, b.w + 12, b.h / 2 + 7], bottom: [b.x - 6, b.y + b.h / 2 - 1, b.w + 12, b.h / 2 + 7] }[side];
    [this.x, this.y, this.w, this.h] = half;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.age >= this.warn + this.hold) return Infinity;
    const dx = Math.max(this.x - px, 0, px - (this.x + this.w));
    const dy = Math.max(this.y - py, 0, py - (this.y + this.h));
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const t = this.age;
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const scale = this.w < this.h ? 4 : 5;
    ctx.save();
    if (t < this.warn) {
      // The outline of the half it'll fill, flashing, and the HA growing in it.
      ctx.globalAlpha = blinkAlpha(t) * 0.75;
      ctx.strokeStyle = MASK.R;
      ctx.setLineDash([3, 2]);
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x + 6.5, this.y + 6.5, this.w - 13, this.h - 13);
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.35 + 0.35 * (t / this.warn);
      drawHa(ctx, cx, cy, Math.max(1, Math.round(scale * (0.4 + 0.6 * (t / this.warn)))), MASK.R);
    } else {
      const u = t - this.warn;
      ctx.globalAlpha = u > this.hold ? Math.max(0, 1 - (u - this.hold) / 0.3) : 1;
      // A great puff filling the half: lumps round the edge, one cloud.
      const lumps = 10;
      for (let i = 0; i < lumps; i++) {
        const a = (i / lumps) * TAU + u * 2;
        const lx = cx + Math.cos(a) * (this.w / 2 - 8);
        const ly = cy + Math.sin(a) * (this.h / 2 - 8);
        disc(ctx, MASK.k, lx, ly, 9, 8);
      }
      ctx.fillStyle = MASK.k;
      ctx.fillRect(this.x + 4, this.y + 4, this.w - 8, this.h - 8);
      for (let i = 0; i < lumps; i++) {
        const a = (i / lumps) * TAU + u * 2;
        disc(ctx, MASK.w, cx + Math.cos(a) * (this.w / 2 - 8), cy + Math.sin(a) * (this.h / 2 - 8), 8, 7);
      }
      ctx.fillStyle = MASK.w;
      ctx.fillRect(this.x + 5, this.y + 5, this.w - 10, this.h - 10);
      const shake = u < this.hold ? Math.round(Math.sin(u * 60)) : 0;
      drawHa(ctx, cx + shake, cy, scale, MASK.r, MASK.d);
    }
    ctx.restore();
  }
}

export const FESTIVAL_SHAKE_ATTACKS = {
  // FACES ALL ROUND. Four masks ring the box and lash ribbons at you in turn; the sulking one never does, and the
  // others can't quite reach the front of it. Every two seconds or so they all turn over, and the sulk moves.
  maskFaces(box, density, { rand }) {
    const h = heat(density);
    const WARN = h >= 0.95 ? 0.36 : 0.44;
    // (The ribbons are short: only right in front of the sulk is out of reach of the other three.)
    const REACH = 34;
    const CHANGES = [0, 2.4, 4.2, 5.8, 7.0];
    const END = 8.4;
    const EXPR = ['grin', 'scowl', 'shock'];
    const plan = [];
    let sulk = Math.min(3, Math.floor(rand(0, 4)));
    for (const [k, t] of CHANGES.entries()) {
      if (k) {
        // The new sulk is never the old one, and never right next to it twice running: you have to cross.
        const prev = sulk;
        const options = [0, 1, 2, 3].filter((i) => i !== prev);
        sulk = options[Math.min(options.length - 1, Math.floor(rand(0, options.length)))];
      }
      plan.push({ t, sulk, faces: [0, 1, 2, 3].map((i) => (i === sulk ? 'sulk' : EXPR[Math.min(2, Math.floor(rand(0, 3)))])) });
    }
    const sulkAt = (t) => { let s = plan[0].sulk; for (const p of plan) if (p.t <= t) s = p.sulk; return s; };
    const spits = [];
    let turn = 0;
    // In turn round the ring; from halfway, two at once.
    for (let t = 0.35; t < END - 1.0; t += (t < 4.2 ? 0.36 : 0.5) * (h >= 0.95 ? 1 : 1.15)) {
      const others = [0, 1, 2, 3].filter((i) => i !== sulkAt(t) && i !== sulkAt(t + WARN));
      spits.push({ t, f: others[turn % others.length] });
      turn++;
      if (t >= 4.2 && others.length > 1) {
        spits.push({ t, f: others[turn % others.length] });
        turn++;
      }
    }
    const ring = new FaceRing({ box, plan, spits, warn: WARN, life: END });
    let t = 0;
    let made = 0;
    let flips = 1;
    let placed = false;
    return {
      duration: END,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        if (!placed) { placed = true; bullets.push(ring); }
        while (made < spits.length && t >= spits[made].t) {
          const m = ring.mouth(spits[made].f);
          bullets.push(new Lash({ ox: m.x, oy: m.y, tx: soul.x + rand(-2, 2), ty: soul.y + rand(-2, 2), reach: REACH, warn: WARN, way: made % 2 ? 1 : -1 }));
          if (made % 2 === 0) sfx('flutter');
          made++;
        }
        while (flips < plan.length && t >= plan[flips].t) { sfx('twirl'); flips++; }
      },
    };
  },

  // CORDS. Its cords hang across the box, sagging between two pins, then snap tight in a straight line. Halfway they
  // come in crossed pairs; where they cross they knot, and the knot is thrown at you.
  maskRibbons(box, density, { Shot, rand }) {
    const h = heat(density);
    const HANG = h >= 0.95 ? 0.44 : 0.56;
    const HOLD = 0.65;
    const PLAN = [0, 0.38, 0.76, 1.14, 1.52, 1.9, 2.28, 2.66].map((at) => ({ at, pair: false }))
      .concat([3.05, 3.8, 4.55, 5.3, 6.05, 6.8].map((at, k) => ({ at, pair: true, three: k >= 4 })));
    let last = null;
    let vx = 0;
    let vy = 0;
    const knots = [];
    let t = 0;
    let made = 0;
    const hang = (bullets, px, py, ang) => {
      const c = chord(box, px, py, ang, 2);
      bullets.push(new Cord({ ...c, hang: HANG, hold: HOLD }));
    };
    return {
      duration: 6.8 + HANG + HOLD + 0.8,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        // Which way you're going: the single cords are hung where you're heading.
        if (last && real > 0) { vx = vx * 0.8 + ((soul.x - last.x) / real) * 0.2; vy = vy * 0.8 + ((soul.y - last.y) / real) * 0.2; }
        last = { x: soul.x, y: soul.y };
        while (made < PLAN.length && t >= PLAN[made].at) {
          const step = PLAN[made];
          if (!step.pair) {
            const lead = made % 2 ? 0.35 : 0;
            hang(bullets, clampN(soul.x + vx * lead + rand(-3, 3), box.x + 4, box.x + box.w - 4), clampN(soul.y + vy * lead + rand(-3, 3), box.y + 4, box.y + box.h - 4), rand(0, Math.PI));
          } else {
            // Crossed a little way off you, so the knot has somewhere to come from.
            const a = rand(0, TAU);
            const d = rand(13, 20);
            const cx = clampN(soul.x + Math.cos(a) * d, box.x + 10, box.x + box.w - 10);
            const cy = clampN(soul.y + Math.sin(a) * d, box.y + 10, box.y + box.h - 10);
            const a1 = rand(0, Math.PI);
            hang(bullets, cx, cy, a1);
            if (step.three) {
              // Last, three crossed in a star.
              hang(bullets, cx, cy, a1 + Math.PI / 3 + rand(-0.15, 0.15));
              hang(bullets, cx, cy, a1 + (2 * Math.PI) / 3 + rand(-0.15, 0.15));
            } else hang(bullets, cx, cy, a1 + rand(0.9, 1.6));
            knots.push({ at: t + HANG, x: cx, y: cy });
          }
          sfx('rustle');
          made++;
        }
        for (let i = knots.length - 1; i >= 0; i--) {
          if (t < knots[i].at) continue;
          const k = knots.splice(i, 1)[0];
          const a = Math.atan2(soul.y - k.y, soul.x - k.x);
          bullets.push(new Shot({ x: k.x, y: k.y, vx: Math.cos(a) * 100 * h, vy: Math.sin(a) * 100 * h, art: 'gmKnot', warn: 0.1, life: 1.4 }));
          sfx('whoosh');
        }
      },
    };
  },

  // IT CAN'T STOP. Puffs of HA drift across and pop; they get bigger and slower, until one huge HA fills half the
  // box (the half you're in: it shows its outline first). Be on the other side.
  maskLaugh(box, density, { Shot, rand }) {
    const h = heat(density);
    const STOP = 5.2;
    const BIG_AT = 5.45;
    const BIG_WARN = h >= 0.95 ? 1.05 : 1.2;
    const BIG_HOLD = 0.7;
    const puffs = [];
    let t = 0;
    let next = 0;
    let n = 0;
    let big = false;
    return {
      duration: BIG_AT + BIG_WARN + BIG_HOLD + 0.35,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (t >= next && next < STOP) {
          const u = next / STOP;
          const r = Math.round(5 + u * 5);
          const speed = (54 - u * 28) * h;
          const aimed = n % 2 === 0;
          const y0 = clampN(aimed ? soul.y + rand(-4, 4) : box.y + rand(0, box.h), box.y + r - 2, box.y + box.h - r + 2);
          const d = 8 + box.w * rand(0.35, 0.85);
          const p = new HaPuff({ x0: box.x + box.w + r + 2, y0, speed, r, popAt: d / speed + r / speed, bob: { a: 2 + u * 3, f: rand(4, 7), p: rand(0, TAU) } });
          bullets.push(p);
          puffs.push(p);
          next += (0.27 + u * 0.36) / Math.min(1.1, h);
          n++;
        }
        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i];
          if (p.age < p.popAt) continue;
          puffs.splice(i, 1);
          const c = p.where();
          const bits = p.r >= 8 ? 7 : 5;
          const a0 = rand(0, TAU);
          for (let k = 0; k < bits; k++) {
            const a = a0 + (k * TAU) / bits;
            bullets.push(new Shot({ x: c.x + Math.cos(a) * (p.r - 2), y: c.y + Math.sin(a) * (p.r - 2), vx: Math.cos(a) * 42 * h, vy: Math.sin(a) * 42 * h, art: 'gmHaBit', life: 0.5 }));
          }
          sfx('click');
        }
        if (!big && t >= BIG_AT) {
          big = true;
          const across = rand(0, 1) < 0.5;
          const side = across
            ? (soul.x < box.x + box.w / 2 ? 'left' : 'right')
            : (soul.y < box.y + box.h / 2 ? 'top' : 'bottom');
          bullets.push(new BigHa({ box, side, warn: BIG_WARN, hold: BIG_HOLD }));
          sfx('gasp');
        }
      },
    };
  },
};

// ===========================================================================
// DUD SHELL

const DUD = {
  k: '#1a1218', n: '#a8845a', m: '#c9a678', M: '#e6cc9c', N: '#6e5234', r: '#d8452f', y: '#f2c230', Y: '#fff0a8',
  f: '#cdbf9a', e: '#fffdf2', s: '#b9b3c4', S: '#7d778a', c: '#8fe0e8', C: '#3f9fb0', p: '#f7a8c4', P: '#e8609a',
  a: '#3a3438',
};

// An ember spat off a running spark.
defineBulletArt('dsEmber', { frames: [['.Y.', 'YyY', '.Y.'], ['.y.', 'yYy', '.y.']], palette: DUD, radius: 1.4, frameSeconds: 0.06 });
// A star off a dud going off, gold or pink.
defineBulletArt('dsShardGold', { frames: [['..Y..', '.YeY.', 'YeyeY', '.YeY.', '..Y..'], ['..y..', '.yYy.', 'yYeYy', '.yYy.', '..y..']], palette: DUD, radius: 2, frameSeconds: 0.07 });
defineBulletArt('dsShardPink', { frames: [['..p..', '.peP.', 'pePep', '.pPp.', '..p..'], ['..P..', '.PpP.', 'PpepP', '.PpP.', '..P..']], palette: DUD, radius: 2, frameSeconds: 0.07 });

// FUSES laid across the box and lit. `lines` are { ax, ay, bx, by }; `lights` are { li, end (0: the a end, 1: the
// b end), t }. Where the sparks run is worked out when it's made: a spark burns along unburnt fuse at `speed`, stops
// at fuse that's already burnt, and where it passes a crossing two more set off along the other fuse, both ways.
class FuseNet extends Thing {
  constructor({ lines, lights, speed, lay = 0.45, life }) {
    super(life);
    this.lay = lay;
    this.lights = lights;
    this.speed = speed;
    this.lines = lines.map((l) => ({ ...l, len: Math.hypot(l.bx - l.ax, l.by - l.ay), cross: [] }));
    const L = this.lines;
    // Crossings.
    for (let i = 0; i < L.length; i++) {
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i]; const b = L[j];
        const rx = a.bx - a.ax; const ry = a.by - a.ay; const sx = b.bx - b.ax; const sy = b.by - b.ay;
        const den = rx * sy - ry * sx;
        if (Math.abs(den) < 1e-6) continue;
        const u = ((b.ax - a.ax) * sy - (b.ay - a.ay) * sx) / den;
        const v = ((b.ax - a.ax) * ry - (b.ay - a.ay) * rx) / den;
        if (u <= 0 || u >= 1 || v <= 0 || v >= 1) continue;
        a.cross.push({ s: u * a.len, other: j, os: v * b.len });
        b.cross.push({ s: v * b.len, other: i, os: u * a.len });
      }
    }
    this.burn = L.map((l) => new Float32Array(Math.ceil(l.len) + 2).fill(Infinity));
    this.runs = [];
    this.splits = [];
    const DT = 1 / 120;
    const pending = lights.map(({ li, end, t }) => ({ li, s: end ? L[li].len : 0, dir: end ? -1 : 1, born: t })).sort((p, q) => p.born - q.born);
    const active = [];
    let t = pending.length ? pending[0].born : 0;
    const start = (sp, at) => {
      const c = Math.round(sp.s);
      if (this.burn[sp.li][c] !== Infinity && this.burn[sp.li][c] < at) return;
      this.burn[sp.li][c] = Math.min(this.burn[sp.li][c], at);
      sp.s0 = sp.s;
      sp.born = at;
      active.push(sp);
    };
    while ((active.length || pending.length) && t < life) {
      while (pending.length && pending[0].born <= t) start(pending.shift(), t);
      for (let i = active.length - 1; i >= 0; i--) {
        const sp = active[i];
        const l = L[sp.li];
        const ns = sp.s + sp.dir * speed * DT;
        let dead = false;
        let c = Math.round(sp.s);
        const cEnd = Math.round(clampN(ns, 0, l.len));
        while (c !== cEnd) {
          c += sp.dir;
          if (this.burn[sp.li][c] !== Infinity) { dead = true; break; }
          this.burn[sp.li][c] = t;
        }
        if (!dead) {
          for (const cr of l.cross) {
            if ((cr.s - sp.s) * (cr.s - ns) > 0) continue;
            let any = false;
            for (const d of [-1, 1]) {
              const nb = this.burn[cr.other][Math.round(cr.os) + d];
              if (nb === undefined || nb !== Infinity) continue;
              start({ li: cr.other, s: cr.os, dir: d }, t);
              any = true;
            }
            if (any) this.splits.push(t);
          }
        }
        if (ns < 0 || ns > l.len) dead = true;
        if (dead) {
          this.runs.push({ li: sp.li, s0: sp.s0, dir: sp.dir, t0: sp.born, t1: t });
          active.splice(i, 1);
        } else sp.s = ns;
      }
      t += DT;
    }
    for (const sp of active) this.runs.push({ li: sp.li, s0: sp.s0, dir: sp.dir, t0: sp.born, t1: t });
  }

  // Where the sparks are at age `a`: [{ x, y, nx, ny }] (n: across the fuse).
  heads(a = this.age) {
    const out = [];
    for (const r of this.runs) {
      if (a < r.t0 || a >= r.t1) continue;
      const l = this.lines[r.li];
      const s = clampN(r.s0 + r.dir * this.speed * (a - r.t0), 0, l.len);
      const ux = (l.bx - l.ax) / l.len; const uy = (l.by - l.ay) / l.len;
      out.push({ x: l.ax + ux * s, y: l.ay + uy * s, nx: -uy, ny: ux });
    }
    return out;
  }

  edgeDistance(x, y) {
    let best = Infinity;
    for (const p of this.heads()) best = Math.min(best, Math.hypot(x - p.x, y - p.y) - 2.8);
    return best;
  }

  draw(ctx) {
    const a = this.age;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (this.life - a) / 0.3);
    const laid = ease(Math.min(1, a / this.lay));
    this.lines.forEach((l, li) => {
      const ux = (l.bx - l.ax) / l.len; const uy = (l.by - l.ay) / l.len;
      const n = Math.floor(l.len * laid);
      for (let c = 0; c <= n; c++) {
        const x = l.ax + ux * c; const y = l.ay + uy * c;
        const bt = this.burn[li][c];
        if (a >= bt) {
          const since = a - bt;
          rect(ctx, since < 0.15 ? DUD.y : since < 0.5 ? DUD.r : DUD.a, x, y, 1, 1);
          if (since < 0.6 && c % 5 === 0) rect(ctx, DUD.S, x + Math.sin(c + a * 3) * 1.5, y - 2 - since * 8, 1, 1);
        } else {
          rect(ctx, DUD.N, x, y + 1, 1, 1);
          rect(ctx, (c >> 1) % 2 ? DUD.f : DUD.n, x, y, 1, 1);
        }
      }
    });
    // The match at each end before it's lit.
    for (const lt of this.lights) {
      if (a < lt.t - 0.4 || a >= lt.t) continue;
      const l = this.lines[lt.li];
      const x = lt.end ? l.bx : l.ax; const y = lt.end ? l.by : l.ay;
      ctx.globalAlpha = blinkAlpha(a);
      rect(ctx, DUD.y, x - 1, y - 1, 3, 3);
      rect(ctx, DUD.e, x, y, 1, 1);
      ctx.globalAlpha = 1;
    }
    // The sparks.
    for (const p of this.heads()) {
      const f = Math.floor(a * 20) % 2;
      rect(ctx, DUD.k, p.x - 2, p.y - 2, 5, 5);
      rect(ctx, f ? DUD.y : DUD.Y, p.x - 1, p.y - 1, 3, 3);
      rect(ctx, DUD.e, p.x, p.y, 1, 1);
      for (let k = 0; k < 3; k++) {
        const ang = a * 23 + k * 2.1;
        rect(ctx, k % 2 ? DUD.y : DUD.r, p.x + Math.cos(ang) * 3.5, p.y + Math.sin(ang) * 3.5, 1, 1);
      }
    }
    ctx.restore();
  }
}

// A SHELL going up from the bottom of the box to (cx, cy) over `rise` (harmless: it's the warning). As it rises the
// flower it will make is shown as a faint ring of dots, gap and all.
class Rocket extends Thing {
  constructor({ box, cx, cy, rise, R, n, skip, color }) {
    super(rise + 0.15);
    Object.assign(this, { box, cx, cy, rise, R, n, skip, color });
  }

  draw(ctx) {
    const u = Math.min(1, this.age / this.rise);
    const y0 = this.box.y + this.box.h + 4;
    const y = y0 + (this.cy - y0) * ease(u);
    ctx.save();
    // The trail.
    for (let k = 1; k < 6; k++) rect(ctx, k % 2 ? DUD.y : DUD.r, this.cx + Math.sin(k + this.age * 30) * 0.6, y + k * 2, 1, 1);
    rect(ctx, DUD.k, this.cx - 1, y - 2, 3, 4);
    rect(ctx, DUD.n, this.cx, y - 1, 1, 2);
    // The flower to come.
    ctx.globalAlpha = blinkAlpha(this.age) * 0.6;
    for (let j = 0; j < this.n; j++) {
      if (this.skip(j)) continue;
      const a = this.angle(j);
      rect(ctx, this.color, this.cx + Math.cos(a) * this.R * 0.75, this.cy + Math.sin(a) * this.R * 0.75, 1, 1);
    }
    ctx.restore();
  }
}

// A STAR off a flower: out from (cx, cy) along `ang`, slowing, to `R` over a second; it hangs, then droops and falls,
// a willow trail behind it.
class FlowerStar extends Thing {
  constructor({ box, cx, cy, ang, R, color, light }) {
    super(4);
    Object.assign(this, { box, cx, cy, ang, R, color, light });
  }

  at(t) {
    const OPEN = 1.0;
    const HANG = 0.3;
    const K = 2.4;
    const r = (this.R * (1 - Math.exp(-K * Math.min(t, OPEN)))) / (1 - Math.exp(-K * OPEN));
    let x = this.cx + Math.cos(this.ang) * r;
    let y = this.cy + Math.sin(this.ang) * r;
    if (t > OPEN) x += Math.cos(this.ang) * 3 * (t - OPEN);
    const f = t - OPEN - HANG;
    if (f > 0) y += 0.5 * 75 * f * f + 4 * f;
    return { x, y };
  }

  isGone(box) {
    return this.age >= this.life || this.at(this.age).y > box.y + box.h + 8;
  }

  edgeDistance(x, y) {
    const p = this.at(this.age);
    return Math.hypot(x - p.x, y - p.y) - 1.9;
  }

  draw(ctx) {
    const t = this.age;
    ctx.save();
    // The willow trail, once it's falling (and a short one as it opens).
    for (let k = 6; k >= 1; k--) {
      const q = this.at(Math.max(0, t - k * 0.05));
      ctx.globalAlpha = 0.5 * (1 - k / 7);
      rect(ctx, k > 3 ? DUD.N : this.color, q.x, q.y, 1, 1);
    }
    ctx.globalAlpha = 1;
    const p = this.at(t);
    const tw = Math.floor(t * 12) % 2;
    rect(ctx, DUD.k, p.x - 1, p.y - 2, 3, 5);
    rect(ctx, DUD.k, p.x - 2, p.y - 1, 5, 3);
    rect(ctx, this.color, p.x - 1, p.y, 3, 1);
    rect(ctx, this.color, p.x, p.y - 1, 1, 3);
    rect(ctx, tw ? DUD.e : this.light, p.x, p.y, 1, 1);
    ctx.restore();
  }
}

// A LITTLE SHELL rolled in from (fx, fy) to (tx, ty), sitting there fizzing in `fizz` colour until `goAt`. Then a dud
// puffs grey smoke and is done; a live one is gone (the attack sets it off).
class FizzShell extends Thing {
  constructor({ fx, fy, tx, ty, roll, goAt, live, fizz }) {
    super(goAt + 0.4);
    Object.assign(this, { fx, fy, tx, ty, roll, goAt, live, fizz });
    this.fired = false;
  }

  where() {
    const u = ease(Math.min(1, this.age / this.roll));
    return { x: this.fx + (this.tx - this.fx) * u, y: this.fy + (this.ty - this.fy) * u };
  }

  edgeDistance(x, y) {
    if (this.age >= this.goAt) return Infinity;
    const p = this.where();
    return Math.hypot(x - p.x, y - p.y) - 3;
  }

  draw(ctx) {
    const p = this.where();
    const t = this.age;
    ctx.save();
    if (t >= this.goAt) {
      if (!this.live) {
        // A sad grey puff.
        const u = (t - this.goAt) / 0.4;
        ctx.globalAlpha = Math.max(0, 0.8 - u);
        disc(ctx, DUD.S, p.x, p.y - 2 - u * 6, 2 + u * 3, 2 + u * 2);
        disc(ctx, DUD.s, p.x - 1, p.y - 3 - u * 6, 1 + u * 2, 1 + u * 2);
      }
      ctx.restore();
      return;
    }
    const swell = this.live && t > this.goAt - 0.25 && Math.floor(t * 18) % 2;
    const spin = t < this.roll ? Math.floor(t * 16) % 2 : 0;
    // The shell: pasted brown paper, a red label, the fuse.
    disc(ctx, DUD.k, p.x, p.y, swell ? 5 : 4, swell ? 5 : 4);
    disc(ctx, swell ? DUD.e : DUD.n, p.x, p.y, swell ? 4 : 3, swell ? 4 : 3);
    rect(ctx, DUD.M, p.x - 2, p.y - 2, 1, 1);
    rect(ctx, DUD.r, p.x + (spin ? -1 : 1), p.y, 2, 2);
    rect(ctx, DUD.N, p.x, p.y - 5, 1, 2);
    // The fizz, in its colour.
    if (t >= this.roll) {
      const pal = { gold: [DUD.y, DUD.Y], grey: [DUD.s, DUD.S], pink: [DUD.P, DUD.p] }[this.fizz];
      for (let k = 0; k < 5; k++) {
        const ang = t * 11 + k * 1.3;
        const d = 2 + ((t * 9 + k * 0.7) % 3);
        rect(ctx, pal[k % 2], p.x + Math.cos(ang) * d, p.y - 6 + Math.sin(ang) * d * 0.7 - (k % 3), 1, 1);
      }
    }
    ctx.restore();
  }
}

// A flash where a little shell went off: it hurts for a moment, out to `r`.
class Flash extends Thing {
  constructor({ x, y, r, color }) {
    super(0.32);
    Object.assign(this, { x, y, r, color });
  }

  edgeDistance(x, y) {
    if (this.age > 0.16) return Infinity;
    return Math.hypot(x - this.x, y - this.y) - this.r * Math.min(1, this.age / 0.08 + 0.4);
  }

  draw(ctx) {
    const u = this.age / this.life;
    const rr = this.r * Math.min(1, this.age / 0.08 + 0.4);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - u);
    disc(ctx, this.color, this.x, this.y, rr, rr);
    disc(ctx, DUD.e, this.x, this.y, rr * 0.55, rr * 0.55);
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      rect(ctx, DUD.Y, this.x + Math.cos(a) * (rr + 2), this.y + Math.sin(a) * (rr + 2), 1, 1);
    }
    ctx.restore();
  }
}

Object.assign(FESTIVAL_SHAKE_ATTACKS, {
  // FUSES. Fuse is laid across the box (through you) and lit at one end; the spark runs along, spitting embers to
  // either side. Burnt fuse is safe. Halfway the fuses cross, and a spark that meets a crossing splits both ways.
  dudFuse(box, density, { Shot, rand }) {
    const h = heat(density);
    const SPEED = 62 * Math.min(1.1, h);
    const WAVES = [0, 1.9, 3.7, 5.7];
    const nets = [];
    let t = 0;
    let made = 0;
    let nextSpit = 0;
    const X0 = box.x - 3; const X1 = box.x + box.w + 3; const Y0 = box.y - 3; const Y1 = box.y + box.h + 3;
    const inX = (v) => clampN(v, box.x + 8, box.x + box.w - 8);
    const inY = (v) => clampN(v, box.y + 8, box.y + box.h - 8);
    const other = (v, lo, hi) => (v + 28 <= hi ? v + 28 : v - 28 >= lo ? v - 28 : v + 28);
    return {
      duration: 5.7 + 0.6 + 2.3,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        while (made < WAVES.length && t >= WAVES[made]) {
          const k = made;
          let lines; let lights;
          if (k === 0) {
            const y1 = inY(soul.y); const y2 = other(y1, box.y + 8, box.y + box.h - 8);
            lines = [{ ax: X0, ay: y1, bx: X1, by: y1 }, { ax: X0, ay: y2, bx: X1, by: y2 }];
            lights = [{ li: 0, end: rand(0, 1) < 0.5 ? 0 : 1, t: 0.6 }, { li: 1, end: rand(0, 1) < 0.5 ? 0 : 1, t: 0.85 }];
          } else if (k === 1) {
            const x1 = inX(soul.x); const x2 = other(x1, box.x + 8, box.x + box.w - 8);
            lines = [{ ax: x1, ay: Y0, bx: x1, by: Y1 }, { ax: x2, ay: Y0, bx: x2, by: Y1 }];
            lights = [{ li: 0, end: 0, t: 0.6 }, { li: 1, end: 1, t: 0.85 }];
          } else if (k === 2) {
            // A grid, through you, lit at one end: it splits at every crossing.
            const x1 = inX(soul.x); const x2 = other(x1, box.x + 8, box.x + box.w - 8);
            const y1 = inY(soul.y + (rand(0, 1) < 0.5 ? -14 : 14)); const y2 = other(y1, box.y + 8, box.y + box.h - 8);
            lines = [{ ax: X0, ay: y1, bx: X1, by: y1 }, { ax: X0, ay: y2, bx: X1, by: y2 }, { ax: x1, ay: Y0, bx: x1, by: Y1 }, { ax: x2, ay: Y0, bx: x2, by: Y1 }];
            lights = [{ li: 0, end: soul.x < box.x + box.w / 2 ? 1 : 0, t: 0.6 }];
          } else {
            // A star of three crossing near you, lit at a corner.
            const px = inX(soul.x + rand(-8, 8)); const py = inY(soul.y + rand(-8, 8));
            const a = rand(0.6, 0.95);
            lines = [chord(box, px, py, a, 3), chord(box, px, py, Math.PI - a, 3), chord(box, px, py + (rand(0, 1) < 0.5 ? -12 : 12), 0, 3)];
            lights = [{ li: 0, end: rand(0, 1) < 0.5 ? 0 : 1, t: 0.6 }, { li: 2, end: rand(0, 1) < 0.5 ? 0 : 1, t: 1.3 }];
          }
          const net = new FuseNet({ lines, lights, speed: SPEED, life: 2.5 });
          bullets.push(net);
          nets.push({ net, lit: 0, split: 0 });
          sfx('rustle');
          made++;
        }
        // Spitting embers off each spark, to either side; a crackle as each is lit and where they split.
        for (const n of nets) {
          while (n.lit < n.net.lights.length && n.net.age >= n.net.lights[n.lit].t) { sfx('ember'); n.lit++; }
          while (n.split < n.net.splits.length && n.net.age >= n.net.splits[n.split]) { sfx('click'); n.split++; }
        }
        if (t >= nextSpit) {
          nextSpit = t + (h >= 0.95 ? 0.1 : 0.13);
          for (const n of nets) {
            if (n.net.isGone()) continue;
            for (const p of n.net.heads()) {
              if (rand(0, 1) < 0.4) continue;
              const s = rand(0, 1) < 0.5 ? -1 : 1;
              const v = rand(28, 36);
              bullets.push(new Shot({ x: p.x, y: p.y, vx: p.nx * s * v + rand(-8, 8), vy: p.ny * s * v + rand(-8, 8), art: 'dsEmber', life: 0.3 }));
            }
          }
        }
      },
    };
  },

  // IT FINALLY GOES OFF. A shell goes up and opens into a slow ring of stars, which hangs and falls as willow. The
  // gap shows as it rises. Each flower is bigger than the last, and the gap turns a notch round each time.
  dudFlower(box, density, { rand }) {
    const h = heat(density);
    const RISE = h >= 0.95 ? 0.6 : 0.7;
    const AT = [0, 1.45, 2.9, 4.35, 5.8];
    const N = [12, 14, 16, 18, 20];
    const R = [20, 27, 34, 41, 48];
    const COLORS = [[DUD.y, DUD.Y], [DUD.P, DUD.p], [DUD.c, DUD.e]];
    const NOTCH = TAU / 8;
    const gap0 = rand(0, TAU);
    const turnWay = rand(0, 1) < 0.5 ? -1 : 1;
    const pending = [];
    let t = 0;
    let made = 0;
    return {
      duration: 5.8 + RISE + 2.2,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < AT.length && t >= AT[made]) {
          const k = made;
          const gapA = gap0 + turnWay * k * NOTCH;
          // Its middle a little way off you (so the ring reaches you a moment after it opens), kept in the box.
          const off = rand(0, TAU);
          // (Three quarters of the way out, so you've half a second to find the gap; aimed back into the box if
          // that would put it outside.)
          let cx = soul.x + Math.cos(off) * R[k] * 0.75;
          let cy = soul.y + Math.sin(off) * R[k] * 0.75;
          if (cx < box.x + 8 || cx > box.x + box.w - 8) cx = soul.x - Math.cos(off) * R[k] * 0.75;
          if (cy < box.y + 8 || cy > box.y + box.h - 12) cy = soul.y - Math.sin(off) * R[k] * 0.75;
          cx = clampN(cx, box.x + 8, box.x + box.w - 8);
          cy = clampN(cy, box.y + 8, box.y + box.h - 12);
          const n = N[k];
          const angle = (j) => gapA + Math.PI + (TAU * j) / n;
          // The gap: the three stars nearest gapA aren't there.
          const skip = (j) => Math.abs(wrapA(angle(j) - gapA)) < (1.5 * TAU) / n - 1e-6;
          const [color, light] = COLORS[k % COLORS.length];
          const rocket = new Rocket({ box, cx, cy, rise: RISE, R: R[k], n, skip, color });
          rocket.angle = angle;
          bullets.push(rocket);
          pending.push({ at: t + RISE, cx, cy, n, angle, skip, R: R[k], color, light });
          sfx('whistleShort');
          made++;
        }
        for (let i = pending.length - 1; i >= 0; i--) {
          const f = pending[i];
          if (t < f.at) continue;
          pending.splice(i, 1);
          for (let j = 0; j < f.n; j++) {
            if (f.skip(j)) continue;
            bullets.push(new FlowerStar({ box, cx: f.cx, cy: f.cy, ang: f.angle(j), R: f.R, color: f.color, light: f.light }));
          }
          sfx('sunburst');
        }
      },
    };
  },

  // DUDS. Little shells roll in and sit fizzing; most go out. The fizz says which go off: gold goes off and grey goes
  // out, until the third wave, when pink goes off and gold goes out.
  dudFizzle(box, density, { Shot, rand }) {
    const h = heat(density);
    const WAVES = [0, 1.9, 3.8, 5.6];
    const ROLL = 0.45;
    const FIZZ = h >= 0.95 ? 1.1 : 1.25;
    const live = [];
    let t = 0;
    let made = 0;
    return {
      duration: 5.6 + 0.4 + ROLL + FIZZ + 0.8,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < WAVES.length && t >= WAVES[made]) {
          const k = made;
          const swapped = k >= 2;
          const spots = [];
          for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 3; col++) {
              spots.push({ x: box.x + 14 + col * 26 + rand(-5, 5), y: box.y + 20 + row * 38 + rand(-5, 5) });
            }
          }
          // The one nearest you always goes off; one or two more besides.
          let near = 0;
          spots.forEach((s, j) => { if (Math.hypot(s.x - soul.x, s.y - soul.y) < Math.hypot(spots[near].x - soul.x, spots[near].y - soul.y)) near = j; });
          const order = [0, 1, 2, 3, 4, 5].filter((j) => j !== near).sort(() => rand(-1, 1));
          const liveSet = new Set([near, ...order.slice(0, k === 3 ? 2 : 1)]);
          spots.forEach((s, j) => {
            const isLive = liveSet.has(j);
            const fizz = swapped ? (isLive ? 'pink' : 'gold') : (isLive ? 'gold' : 'grey');
            const delay = j * 0.06;
            const shell = new FizzShell({ fx: box.x + box.w + 8, fy: s.y + rand(-6, 6), tx: s.x, ty: s.y, roll: ROLL + delay, goAt: ROLL + delay + FIZZ + (j % 3) * 0.08, live: isLive, fizz });
            bullets.push(shell);
            if (isLive) live.push({ shell, pink: swapped });
          });
          sfx('pack');
          made++;
        }
        for (let i = live.length - 1; i >= 0; i--) {
          const { shell, pink } = live[i];
          if (shell.age < shell.goAt) continue;
          live.splice(i, 1);
          const p = shell.where();
          bullets.push(new Flash({ x: p.x, y: p.y, r: 8, color: pink ? DUD.P : DUD.y }));
          const a0 = rand(0, TAU);
          for (let j = 0; j < 6; j++) {
            const a = a0 + (j * TAU) / 6;
            bullets.push(new Shot({ x: p.x, y: p.y, vx: Math.cos(a) * 50 * h, vy: Math.sin(a) * 50 * h, art: pink ? 'dsShardPink' : 'dsShardGold', life: 0.75 }));
          }
          sfx('burst');
        }
      },
    };
  },
});

// ===========================================================================
// SPINNING TOP

const TOP = {
  k: '#1a1218', n: '#c99a5e', N: '#8a5f36', r: '#d8452f', R: '#9c2a26', y: '#f2c230', Y: '#c28f1c', g: '#5fa052',
  G: '#3c6e38', w: '#f4e8cc', W: '#d6c39c', i: '#6a7078', e: '#ffffff', s: '#e8dcc0',
};

// A splinter of painted wood off the big top.
defineBulletArt('tpChip', { frames: [['rr.', 'Rry', '.yY'], ['gg.', 'Ggy', '.yY']], palette: TOP, radius: 1.6, spin: 10, frameSeconds: 0.12 });

// A little top, 9 across, its stripes going round with `phase`.
const MINI_TOP = [
  '....n....',
  '...kNk...',
  '.kk111kk.',
  'k2222222k',
  '.k33333k.',
  '..kwwwk..',
  '...kWk...',
  '....i....',
];
function drawMiniTop(ctx, x, y, phase, scale = 1, tilt = 0) {
  const cols = [TOP.r, TOP.y, TOP.g];
  const pal = { ...TOP, 1: cols[phase % 3], 2: cols[(phase + 1) % 3], 3: cols[(phase + 2) % 3] };
  ctx.save();
  if (tilt) {
    ctx.translate(Math.round(x), Math.round(y + 4 * scale));
    ctx.rotate(tilt);
    drawRows(ctx, MINI_TOP, pal, 0, -4 * scale, scale);
  } else drawRows(ctx, MINI_TOP, pal, x, y, scale);
  // A glint that goes round.
  rect(ctx, TOP.e, x - 3 * scale + (phase % 3) * 2 * scale, y - scale, scale, scale);
  ctx.restore();
}

// TOPS bouncing round the box. `tops` are { x, y, vx, vy, wait } (each sits spinning where it is for `wait`, then
// goes). The whole run is worked out when it's made: straight lines, rebounds off the walls, and two that meet swap
// directions (`clacks` are when).
class Troupe extends Thing {
  constructor({ box, tops, life }) {
    super(life);
    this.box = box;
    this.tops = tops.map((p) => ({ ...p }));
    this.cut = false;
    const DT = 1 / 120;
    const n = Math.ceil(life / DT) + 2;
    this.xs = this.tops.map(() => new Float32Array(n));
    this.ys = this.tops.map(() => new Float32Array(n));
    this.clacks = [];
    this.knocks = [];
    const lo = { x: box.x + 4, y: box.y + 4 };
    const hi = { x: box.x + box.w - 4, y: box.y + box.h - 4 };
    const s = this.tops.map((p) => ({ ...p }));
    for (let f = 0; f < n; f++) {
      const t = f * DT;
      s.forEach((p, i) => {
        if (t >= p.wait) {
          p.x += p.vx * DT;
          p.y += p.vy * DT;
          const was = p.vx * 1000 + p.vy;
          if (p.x < lo.x) { p.x = lo.x; p.vx = Math.abs(p.vx); }
          if (p.x > hi.x) { p.x = hi.x; p.vx = -Math.abs(p.vx); }
          if (p.y < lo.y) { p.y = lo.y; p.vy = Math.abs(p.vy); }
          if (p.y > hi.y) { p.y = hi.y; p.vy = -Math.abs(p.vy); }
          if (p.vx * 1000 + p.vy !== was) this.knocks.push({ t, x: p.x, y: p.y });
        }
        this.xs[i][f] = p.x;
        this.ys[i][f] = p.y;
      });
      for (let i = 0; i < s.length; i++) {
        for (let j = i + 1; j < s.length; j++) {
          const a = s[i]; const b = s[j];
          if (t < a.wait || t < b.wait) continue;
          const dx = b.x - a.x; const dy = b.y - a.y;
          if (dx * dx + dy * dy > 49) continue;
          if ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy >= 0) continue;
          [a.vx, b.vx] = [b.vx, a.vx];
          [a.vy, b.vy] = [b.vy, a.vy];
          this.clacks.push({ t, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        }
      }
    }
  }

  isGone() { return this.cut || this.age >= this.life; }

  pos(i, a = this.age) {
    const f = clampN(Math.floor(a * 120), 0, this.xs[i].length - 1);
    return { x: this.xs[i][f], y: this.ys[i][f] };
  }

  // Where each is and how it's going now (to carry them on into a new troupe when one joins).
  stateAt(a = this.age) {
    return this.tops.map((p, i) => {
      const now = this.pos(i, a);
      const before = this.pos(i, a - 1 / 60);
      const moving = a >= p.wait;
      const sp = Math.hypot(p.vx, p.vy);
      let vx = (now.x - before.x) * 60; let vy = (now.y - before.y) * 60;
      const got = Math.hypot(vx, vy);
      if (!moving || got < 1) { vx = p.vx; vy = p.vy; } else { vx *= sp / got; vy *= sp / got; }
      return { x: now.x, y: now.y, vx, vy, wait: Math.max(0, p.wait - a) };
    });
  }

  edgeDistance(x, y) {
    let best = Infinity;
    this.tops.forEach((p, i) => {
      if (this.age < p.wait) return;
      const a = this.pos(i);
      const b = this.pos(i, Math.max(p.wait, this.age - 0.16));
      best = Math.min(best, Math.hypot(x - a.x, y - a.y) - 3.8, segDist(x, y, a.x, a.y, b.x, b.y) - 1.2);
    });
    return best;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (this.life - this.age) / 0.3);
    const phase = Math.floor(this.age * 14);
    this.tops.forEach((p, i) => {
      if (this.age < p.wait) {
        // Spinning on the spot, its line scratched in first.
        const sp = Math.hypot(p.vx, p.vy) || 1;
        ctx.globalAlpha = blinkAlpha(this.age) * 0.8;
        for (let k = 6; k < 24; k += 3) rect(ctx, TOP.s, p.x + (p.vx / sp) * k, p.y + (p.vy / sp) * k, 1, 1);
        ctx.globalAlpha = 1;
        drawMiniTop(ctx, p.x, p.y, phase + i);
        return;
      }
      // The scratch behind it.
      for (let k = 1; k <= 8; k++) {
        const q = this.pos(i, Math.max(p.wait, this.age - k * 0.03));
        ctx.globalAlpha = 0.7 * (1 - k / 9);
        rect(ctx, TOP.s, q.x, q.y + 3, 1, 1);
      }
      ctx.globalAlpha = 1;
      const q = this.pos(i);
      drawMiniTop(ctx, q.x, q.y, phase + i);
    });
    // A white star where two clacked.
    for (const c of this.clacks) {
      const u = this.age - c.t;
      if (u < 0 || u > 0.2) continue;
      rect(ctx, TOP.e, c.x - 3, c.y, 7, 1);
      rect(ctx, TOP.e, c.x, c.y - 3, 1, 7);
    }
    ctx.restore();
  }
}

// THE STRING, whipped from (ax, ay) (the right of the box) out to (bx, by): dotted for `warn`, it lashes out, lies
// there, and is yanked back (all of it hurts: it's a line across the box for a moment). With `wound` it ends round a top standing in the box.
class Whip extends Thing {
  constructor({ ax, ay, bx, by, warn, lie = 0.55, wound = null }) {
    super(warn + 0.14 + lie + 0.18 + 0.05);
    Object.assign(this, { ax, ay, bx, by, warn, lie, wound });
  }

  get yankAt() { return this.warn + 0.14 + this.lie; }

  get yanking() { return this.age >= this.yankAt && this.age < this.yankAt + 0.18; }

  seg() {
    const t = this.age - this.warn;
    if (t < 0) return null;
    if (t < 0.14) {
      const u = ease(t / 0.14);
      return { x0: this.ax, y0: this.ay, x1: this.ax + (this.bx - this.ax) * u, y1: this.ay + (this.by - this.ay) * u, hurts: true };
    }
    if (t < 0.14 + this.lie) return { x0: this.ax, y0: this.ay, x1: this.bx, y1: this.by, hurts: true, lying: true };
    const y = t - 0.14 - this.lie;
    if (y < 0.18) {
      const u = y / 0.18;
      return { x0: this.ax, y0: this.ay, x1: this.bx + (this.ax - this.bx) * u, y1: this.by + (this.ay - this.by) * u, hurts: true };
    }
    return null;
  }

  edgeDistance(x, y) {
    const s = this.seg();
    if (!s || !s.hurts) return Infinity;
    return segDist(x, y, s.x0, s.y0, s.x1, s.y1) - 1.3;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blinkAlpha(this.age) * 0.7;
      const len = Math.hypot(this.bx - this.ax, this.by - this.ay);
      for (let k = 2; k < len; k += 4) rect(ctx, TOP.W, this.ax + ((this.bx - this.ax) * k) / len, this.ay + ((this.by - this.ay) * k) / len, 1, 1);
      ctx.restore();
      return;
    }
    const s = this.seg();
    if (!s) { ctx.restore(); return; }
    const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
    const n = Math.ceil(len);
    const lying = !!s.lying;
    for (let k = 0; k <= n; k++) {
      const u = n ? k / n : 0;
      const wav = lying ? Math.sin(k * 0.3) * 0.8 : 0;
      const x = s.x0 + (s.x1 - s.x0) * u;
      const y = s.y0 + (s.y1 - s.y0) * u + wav;
      rect(ctx, TOP.k, x, y + 1, 1, 1);
      rect(ctx, k % 3 === 0 ? TOP.W : TOP.w, x, y, 1, 1);
    }
    // Wound round the top: three turns of string.
    if (this.wound && lying) {
      const p = this.wound;
      for (let k = 0; k < 3; k++) rect(ctx, TOP.w, p.x - 4, p.y - 1 + k * 2, 9, 1);
    }
    ctx.restore();
  }
}

// A TOP LEFT IN THE BOX: it drops in at (x, y) (its shadow shows first), stands spinning, and at `launchAt` it's
// launched along `ang` (set just before, and scratched in), bouncing off the walls.
class StandTop extends Thing {
  constructor({ box, x, y, drop = 0.4, launchAt }) {
    super(launchAt + 1.4);
    Object.assign(this, { box, x, y, drop, launchAt });
    this.ang = null;
  }

  where() {
    const t = this.age;
    if (t < this.launchAt || this.ang === null) {
      const shake = t > this.launchAt - 0.3 ? Math.sin(t * 70) : 0;
      return { x: this.x + shake, y: this.y };
    }
    const d = (t - this.launchAt) * 128;
    const b = this.box;
    return { x: fold(this.x + Math.cos(this.ang) * d, b.x + 4, b.x + b.w - 4), y: fold(this.y + Math.sin(this.ang) * d, b.y + 4, b.y + b.h - 4) };
  }

  edgeDistance(x, y) {
    if (this.age < this.drop) return Infinity;
    const p = this.where();
    return Math.hypot(x - p.x, y - p.y) - 3.3;
  }

  draw(ctx) {
    const t = this.age;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (this.life - t) / 0.3);
    if (t < this.drop) {
      const u = t / this.drop;
      ctx.globalAlpha = 0.5;
      disc(ctx, '#6a6488', this.x, this.y + 4, 2 + u * 2, 1);
      ctx.globalAlpha = 1;
      drawMiniTop(ctx, this.x, this.y - 30 * (1 - u * u), Math.floor(t * 14));
      ctx.restore();
      return;
    }
    if (this.ang !== null && t < this.launchAt) {
      ctx.globalAlpha = blinkAlpha(t);
      for (let k = 6; k < 26; k += 3) rect(ctx, TOP.s, this.x + Math.cos(this.ang) * k, this.y + Math.sin(this.ang) * k, 1, 1);
      ctx.globalAlpha = 1;
    }
    const p = this.where();
    drawMiniTop(ctx, p.x, p.y, Math.floor(t * (t > this.launchAt - 0.3 ? 26 : 14)));
    ctx.restore();
  }
}

// THE BIG TOP, one drop: its shadow follows you for `follow` (the attack moves it), stops for `lock` (the ring's gap
// shown round it), the top drops there and hurts for a moment out to 9, then bounces back up. `wobble` tilts it.
class Dance extends Thing {
  constructor({ box, sx, sy, follow, lock, n, gap, gapA, wobble }) {
    super(follow + lock + 0.18 + 0.12 + 0.3);
    Object.assign(this, { box, sx, sy, follow, lock, n, gap, gapA, wobble });
  }

  get landAt() { return this.follow + this.lock + 0.18; }

  angle(j) { return this.gapA + (TAU * j) / this.n + (this.gap % 2 ? 0 : TAU / (2 * this.n)); }

  skip(j) { return Math.abs(wrapA(this.angle(j) - this.gapA)) < (this.gap * TAU) / (2 * this.n) - 1e-6; }

  height() {
    const t = this.age;
    const L = this.follow + this.lock;
    if (t < L) return 18 + Math.sin(t * 9) * 2;
    if (t < L + 0.18) { const u = (t - L) / 0.18; return 18 * (1 - u * u); }
    if (t < L + 0.3) return 0;
    return 18 * ease((t - L - 0.3) / 0.3);
  }

  edgeDistance(x, y) {
    const t = this.age;
    if (t < this.landAt - 0.02 || t > this.landAt + 0.12) return Infinity;
    return Math.hypot(x - this.sx, y - this.sy) - 11;
  }

  draw(ctx) {
    const t = this.age;
    const locked = t >= this.follow;
    ctx.save();
    // The shadow.
    ctx.globalAlpha = locked ? (t < this.landAt ? blinkAlpha(t) * 0.7 : 0.5) : 0.45;
    disc(ctx, '#6a6488', this.sx, this.sy, 9, 4);
    disc(ctx, '#8a84a8', this.sx, this.sy, 5, 2);
    ctx.globalAlpha = 1;
    const hgt = this.height();
    const wob = this.wobble ? Math.sin(t * 13) * 0.35 : Math.sin(t * 5) * 0.06;
    drawMiniTop(ctx, this.sx + (this.wobble ? Math.sin(t * 13) * 2 : 0), this.sy - 8 - hgt, Math.floor(t * 18), 2, wob);
    if (t >= this.landAt && t < this.landAt + 0.14) {
      ctx.globalAlpha = 0.8;
      disc(ctx, TOP.e, this.sx, this.sy, 10, 5);
    }
    ctx.restore();
  }
}

Object.assign(FESTIVAL_SHAKE_ATTACKS, {
  // TOPS. They spin across in straight lines and rebound off the walls, scratching the floor; two that meet swap
  // directions with a clack. Two to start, and one more joins every couple of seconds.
  topBounce(box, density, { Shot, rand }) {
    const h = heat(density);
    const SPEED = 72 * Math.min(1.1, h);
    const JOIN = [{ at: 0, n: 2 }, { at: 1.6, n: 1 }, { at: 3.2, n: 1 }, { at: 4.8, n: 1 }, { at: 6.2, n: 1 }];
    const END = 8.3;
    let troupe = null;
    let clack = 0;
    let knock = 0;
    let t = 0;
    let made = 0;
    const edgeSpot = (side) => {
      const u = rand(0.2, 0.8);
      return [
        { x: box.x + 4 + u * (box.w - 8), y: box.y + 4 },
        { x: box.x + box.w - 4, y: box.y + 4 + u * (box.h - 8) },
        { x: box.x + 4 + u * (box.w - 8), y: box.y + box.h - 4 },
        { x: box.x + 4, y: box.y + 4 + u * (box.h - 8) },
      ][side];
    };
    return {
      duration: END,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < JOIN.length && t >= JOIN[made].at) {
          const tops = troupe ? troupe.stateAt() : [];
          if (troupe) troupe.cut = true;
          for (let k = 0; k < JOIN[made].n; k++) {
            // From the wall furthest from you, at you (a little off); a second one at a slant.
            const far = [soul.y - box.y, box.x + box.w - soul.x, box.y + box.h - soul.y, soul.x - box.x];
            let side = far.indexOf(Math.max(...far));
            if (k) side = (side + (rand(0, 1) < 0.5 ? 1 : 3)) % 4;
            const p = edgeSpot(side);
            const a = Math.atan2(soul.y - p.y, soul.x - p.x) + (k ? rand(-0.6, 0.6) : rand(-0.2, 0.2));
            tops.push({ x: p.x, y: p.y, vx: Math.cos(a) * SPEED, vy: Math.sin(a) * SPEED, wait: 0.55 });
          }
          troupe = new Troupe({ box, tops, life: END - t + 0.1 });
          bullets.push(troupe);
          clack = 0;
          knock = 0;
          sfx('twirl');
          made++;
        }
        // Each clack knocks a spray of paint chips off both, out to the sides.
        while (troupe && clack < troupe.clacks.length && troupe.age >= troupe.clacks[clack].t) {
          const c = troupe.clacks[clack];
          const a0 = rand(0, TAU);
          for (let k = 0; k < 4; k++) {
            const a = a0 + (k * TAU) / 4;
            bullets.push(new Shot({ x: c.x, y: c.y, vx: Math.cos(a) * 46, vy: Math.sin(a) * 46, art: 'tpChip', life: 0.7 }));
          }
          sfx('clack');
          clack++;
        }
        // Every other knock off a wall kicks a splinter at you.
        while (troupe && knock < troupe.knocks.length && troupe.age >= troupe.knocks[knock].t) {
          const c = troupe.knocks[knock];
          {
            const a = Math.atan2(soul.y - c.y, soul.x - c.x);
            bullets.push(new Shot({ x: c.x, y: c.y, vx: Math.cos(a) * 72, vy: Math.sin(a) * 72, art: 'tpChip', life: 1.2 }));
          }
          knock++;
        }
      },
    };
  },

  // THE STRING. It whips across (through you), lies there, and is yanked back, pulling you a step along it and in
  // towards it.
  // Halfway tops are left standing in the box; the string winds round one, and when it's yanked the top is launched
  // at you (its line is scratched in just before).
  topString(box, density, { rand }) {
    const h = heat(density);
    const WARN = h >= 0.95 ? 0.4 : 0.48;
    const LIE = 0.55;
    const PULL = 12;
    const PLAN = [
      { at: 0 }, { at: 0.62 }, { at: 1.24, two: true }, { at: 1.95, two: true }, { at: 2.6 },
      { at: 3.05, drop: 0 }, { at: 3.45, wind: 0 }, { at: 3.95 },
      { at: 4.45, drop: 1 }, { at: 4.85, wind: 1 }, { at: 5.35 },
      { at: 5.8, drop: 2 }, { at: 5.9, drop: 3 }, { at: 6.2, wind: 2 }, { at: 6.45, wind: 3 },
    ];
    const tops = [];
    const whips = [];
    let t = 0;
    let made = 0;
    const AX = box.x + box.w + 3;
    const spot = (soul) => {
      for (let tries = 0; tries < 12; tries++) {
        const a = rand(0, TAU);
        const d = rand(22, 34);
        const x = soul.x + Math.cos(a) * d;
        const y = soul.y + Math.sin(a) * d;
        if (x > box.x + 8 && x < box.x + box.w - 16 && y > box.y + 10 && y < box.y + box.h - 8) return { x, y };
      }
      return { x: box.x + 14 + rand(0, box.w - 30), y: box.y + 12 + rand(0, box.h - 22) };
    };
    return {
      duration: 6.45 + WARN + 0.14 + LIE + 0.18 + 1.0,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        while (made < PLAN.length && t >= PLAN[made].at) {
          const step = PLAN[made];
          if (step.drop !== undefined) {
            const p = spot(soul);
            // Launched when its string is yanked: that string comes 0.4 s (or so) after it lands.
            const windStep = PLAN.find((s) => s.wind === step.drop);
            const top = new StandTop({ box, x: p.x, y: p.y, launchAt: windStep.at - step.at + WARN + 0.14 + LIE });
            tops[step.drop] = top;
            bullets.push(top);
            sfx('thud');
          } else if (step.wind !== undefined) {
            const top = tops[step.wind];
            const ay = clampN(top.y + rand(-14, 14), box.y + 4, box.y + box.h - 4);
            const w = new Whip({ ax: AX, ay, bx: top.x, by: top.y, warn: WARN, lie: LIE, wound: top });
            bullets.push(w);
            whips.push(w);
            sfx('rope');
          } else {
            const ay = box.y + 6 + rand(0, box.h - 12);
            const a = Math.atan2(soul.y + rand(-3, 3) - ay, soul.x - AX);
            const c = chord(box, soul.x, soul.y, a, 3);
            const far = c.ax < c.bx ? { x: c.ax, y: c.ay } : { x: c.bx, y: c.by };
            const w = new Whip({ ax: AX, ay, bx: far.x, by: far.y, warn: WARN, lie: LIE });
            bullets.push(w);
            whips.push(w);
            if (step.two) {
              // A second from the other end of the right wall, crossing the first just past you: a V to stand in.
              const ay2 = ay < box.y + box.h / 2 ? box.y + box.h - 6 - rand(0, 14) : box.y + 6 + rand(0, 14);
              const px2 = clampN(soul.x - 12, box.x + 2, box.x + box.w - 2);
              const a2 = Math.atan2(soul.y - ay2, px2 - AX);
              const c2 = chord(box, px2, soul.y, a2, 3);
              const far2 = c2.ax < c2.bx ? { x: c2.ax, y: c2.ay } : { x: c2.bx, y: c2.by };
              const w2 = new Whip({ ax: AX, ay: ay2, bx: far2.x, by: far2.y, warn: WARN + 0.12, lie: LIE });
              bullets.push(w2);
              whips.push(w2);
            }
            sfx('whoosh');
          }
          made++;
        }
        // Tops about to go: aim them at you just before (their line is scratched in).
        for (const top of tops) {
          if (top && top.ang === null && top.age >= top.launchAt - 0.32) top.ang = Math.atan2(soul.y - top.y, soul.x - top.x);
        }
        // The yank pulls you a step along the string, towards the top's end of it.
        for (let i = whips.length - 1; i >= 0; i--) {
          const w = whips[i];
          if (w.age >= w.yankAt + 0.18) { whips.splice(i, 1); continue; }
          if (!w.yanking) continue;
          if (!w.yankSounded) { w.yankSounded = true; sfx('ropeSlip'); }
          // A step along it towards the top, and, if you're close, a step in towards the string.
          const len = Math.hypot(w.ax - w.bx, w.ay - w.by) || 1;
          const step = (PULL * real) / 0.18;
          let dx = ((w.ax - w.bx) / len) * step;
          let dy = ((w.ay - w.by) / len) * step;
          const ux = (w.ax - w.bx) / len; const uy = (w.ay - w.by) / len;
          const off = (soul.x - w.bx) * -uy + (soul.y - w.by) * ux;
          if (Math.abs(off) < 20) { dx += uy * Math.sign(off) * step * 0.6; dy += -ux * Math.sign(off) * step * 0.6; }
          soul.x = clampN(soul.x + dx, box.x + 3, box.x + box.w - 3);
          soul.y = clampN(soul.y + dy, box.y + 3, box.y + box.h - 3);
        }
      },
    };
  },

  // THE BIG TOP. Its shadow follows you, stops, and it drops there, throwing a ring of paint chips (the gap is shown
  // round the shadow before it lands). Halfway it starts to wobble: the gap widens, but the drops come sooner.
  topDance(box, density, { Shot, rand }) {
    const h = heat(density);
    const quick = h >= 0.95 ? 1 : 1.15;
    const DROPS = [
      { follow: 0.7, lock: 0.4, gap: 2 }, { follow: 0.7, lock: 0.4, gap: 2 }, { follow: 0.7, lock: 0.4, gap: 2 },
      { follow: 0.5, lock: 0.3, gap: 3, wobble: true }, { follow: 0.5, lock: 0.3, gap: 3, wobble: true },
      { follow: 0.4, lock: 0.26, gap: 3, wobble: true },
    ].map((d) => ({ ...d, follow: d.follow * quick, lock: d.lock * quick }));
    const N = 18;
    let t = 0;
    let made = 0;
    let cur = null;
    let nextAt = 0;
    let sx = box.x + box.w / 2;
    let sy = box.y + box.h / 2;
    let dur = 0;
    for (const d of DROPS) dur += d.follow + d.lock + 0.3;
    return {
      duration: dur + 0.9,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        if (made < DROPS.length && t >= nextAt) {
          const d = DROPS[made];
          cur = new Dance({ box, sx, sy, follow: d.follow, lock: d.lock, n: N, gap: d.gap, gapA: rand(0, TAU), wobble: !!d.wobble });
          cur.thrown = false;
          bullets.push(cur);
          nextAt = t + d.follow + d.lock + 0.3;
          if (made === 3) sfx('shake');
          made++;
        }
        if (cur) {
          if (cur.age < cur.follow) {
            const k = Math.min(1, real * 7);
            cur.sx += (soul.x - cur.sx) * k;
            cur.sy += (soul.y - cur.sy) * k;
            sx = cur.sx;
            sy = cur.sy;
          }
          // Once the shadow stops, the ring of chips is laid round it (flashing, harmless) until the top lands and
          // throws them.
          if (!cur.laid && cur.age >= cur.follow) {
            cur.laid = true;
            const wait = cur.landAt - cur.age;
            for (let j = 0; j < cur.n; j++) {
              if (cur.skip(j)) continue;
              const a = cur.angle(j);
              bullets.push(new Shot({ x: cur.sx + Math.cos(a) * 10, y: cur.sy + Math.sin(a) * 10, vx: Math.cos(a) * 44 * h, vy: Math.sin(a) * 44 * h, art: 'tpChip', warn: wait, life: 1.3 }));
              bullets[bullets.length - 1].vx *= 1.25;
              bullets[bullets.length - 1].vy *= 1.25;
            }
          }
          if (!cur.thrown && cur.age >= cur.landAt) {
            cur.thrown = true;
            // And a flick of three chips straight at you, a beat behind the ring.
            const a = Math.atan2(soul.y - cur.sy, soul.x - cur.sx);
            for (const da of [-0.36, -0.18, 0, 0.18, 0.36]) {
              bullets.push(new Shot({ x: cur.sx, y: cur.sy, vx: Math.cos(a + da) * 78 * h, vy: Math.sin(a + da) * 78 * h, art: 'tpChip', warn: 0.1, life: 1.2 }));
            }
            sfx('thud');
          }
        }
      },
    };
  },
});
