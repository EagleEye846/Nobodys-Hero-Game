import { defineBulletArt } from '../projectiles.js';
import { sfx } from '../../audio/music.js';
import { heat, realDt, ease } from './valleyKit.js';

// (draft, 11 Dec 2026) The attacks of the River Road's three monsters (chapter 7, act two, area 9): the STREAMER CARP
// (a cloth carp windsock off its pole; its family of three flies with it), the LUCKY CAT (a beckoning cat out of a
// shop window that will not let you leave without buying something) and the RIDGE TILE (a grumpy face-tile off a
// roof ridge). Household things, indignant. Each attack has one idea you can feel:
//   STREAMER CARP carpRipples   WIND RIPPLES: columns of wind ripples blow across with a gap in each; halfway the
//                               wind turns and they come from the other side.
//                 carpStreamers TAIL-FLICK: long striped streamers flicked in from its tail, curling as they go.
//                 carpGulp      GULP AND BLOW: its hoop mouth opens at the end of one lane, gulps the air (and you)
//                               towards it, then blows it all back out as cloth scraps and petals. Get out of the lane.
//                 carpFamily    THE FAMILY: the big black one, the red one and the little blue one fly across in a
//                               line, weaving, shedding scraps of cloth, back and forth.
//   LUCKY CAT     catBeckon     THE BECKONING PAW: its raised paw waves at the right of the box and every wave tugs
//                               you a step towards it; goods it would like you to buy slide out past you.
//                 catCoins      OLD COINS: holed coins flung in high arcs land on marked spots and roll off along
//                               the floor on their edges.
//                 catTags       PRICE TAGS: tags on strings swing from a shop rail across the top like pendulums;
//                               at the end the pegs slide along the rail.
//                 catBell       THE SHOP BELL: the door bell rings from a corner, each ring a spreading ring with a
//                               gap in it.
//   RIDGE TILE    tileSlide     ROOF COMING OFF: courses of roof tiles slide down the box, faster as they go, with a
//                               gap in each course; halfway the roof slopes the other way.
//                 tileWall      TILE WALL: a whole row of round tile-ends drops with one gap; twice a row comes in
//                               from the side instead.
//                 tileRain      GUTTER: it spits rain from its mouth in a spurting arc that sweeps in and out, then
//                               a fan of gobs at you.
// They keep the River Road fight song's beat ("Slipped the Pole", riverRoadBattleTheme.js, 168 to the minute) and
// their own time (valleyKit.js): `heat` only thins or tightens things. Each monster stands to the right of the box.

const BEAT = 60 / 168;

const TAU = Math.PI * 2;
const wrap = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const blinkAlpha = (age) => (Math.floor(age * 8) % 2 ? 0.3 : 0.85);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));

const CLOTH = { k: '#1a1820', w: '#f6f1e4', W: '#ffffff', a: '#cfe4f0', b: '#3f6fc4', B: '#7fa6e8', r: '#c8402f', R: '#ee7558', y: '#c9a24a', Y: '#ecd078', p: '#f7c1d3', P: '#e8809f' };
const CAT = { k: '#1c1416', w: '#fbf6ea', W: '#ffffff', p: '#f2a0b4', r: '#c8402f', R: '#e86a52', y: '#c9a24a', Y: '#f2d36b', d: '#8a6a28', t: '#efe2c0', T: '#b89f70', g: '#4d8b6e' };
const TILE = { k: '#16181c', s: '#6e7680', S: '#a3abb5', d: '#454b54', l: '#c9d0d8', m: '#6f9a4a', a: '#7fc6e0', A: '#d8f3fb', w: '#ffffff', b: '#3e8fd0' };

// ---- Streamer Carp's bullets ----
// A ripple of wind: a little white wave.
defineBulletArt('carpRipple', { frames: [['.aWa.....', 'a...Wa.aW', '......Wa.'], ['....aWa..', 'aW.a...Wa', '.Wa......']], palette: CLOTH, hitbox: { w: 7, h: 3 }, frameSeconds: 0.14 });
// A scrap of striped cloth, tumbling.
defineBulletArt('carpScrap', { frames: [['.rw', 'rwb', 'wb.']], palette: CLOTH, radius: 1.6, spin: 4 });
// Where the family will come in (harmless): a little gold hoop, blinking at the edge.
defineBulletArt('carpHoop', { frames: [['.yY.', 'y..Y', 'y..Y', '.yY.']], palette: CLOTH, radius: 1 });

// A small carp windsock, facing left: a gold hoop for a mouth, a printed eye, a body of scales with a pale belly and
// a forked tail. `len` x `h` pixels.
function carpArt(len, h) {
  const g = Array.from({ length: h }, () => Array(len).fill('.'));
  const mid = (h - 1) / 2;
  const tailStart = len - Math.max(3, Math.round(len * 0.26));
  for (let y = 0; y < h; y++) {
    const dy = Math.abs(y - mid);
    for (let x = 0; x < len; x++) {
      if (x <= 1) { g[y][x] = x === 0 ? 'y' : 'Y'; continue; }
      if (x < tailStart) {
        const half = mid - mid * 0.3 * ((x - 2) / Math.max(1, tailStart - 2));
        if (dy > half + 0.01) continue;
        g[y][x] = y < mid - half * 0.4 ? 'B' : y > mid + half * 0.45 ? 'w' : (x + y) % 3 === 0 ? 'B' : 'b';
        if (x === 3 && h > 5) g[y][x] = 'r';
        continue;
      }
      const u = (x - tailStart + 1) / (len - tailStart);
      if (dy <= mid * 0.5 + u * mid * 0.5 + 0.01 && dy >= u * mid * 0.7 - 0.01) g[y][x] = 'b';
    }
  }
  const ey = Math.max(1, Math.round(mid - 1));
  g[ey][len > 10 ? 4 : 3] = 'W';
  g[ey][len > 10 ? 5 : 4] = 'k';
  return g.map((r) => r.join(''));
}
const FAMILY = [
  { name: 'carpBig', len: 17, h: 9, b: '#2a2832', B: '#55525f', box: { w: 15, h: 7 } },
  { name: 'carpMid', len: 13, h: 7, b: '#c43a2c', B: '#ee7558', box: { w: 11, h: 5 } },
  { name: 'carpSmall', len: 9, h: 5, b: '#3f6fc4', B: '#7fa6e8', box: { w: 7, h: 4 } },
];
for (const f of FAMILY) {
  const rows = carpArt(f.len, f.h);
  // Two frames: the tail flaps (the last column shifts a row).
  const flap = rows.map((r, y) => r.slice(0, -1) + (rows[(y + 1) % rows.length].slice(-1)));
  const palette = { ...CLOTH, b: f.b, B: f.B };
  defineBulletArt(`${f.name}L`, { frames: [rows, flap], palette, hitbox: f.box, frameSeconds: 0.16 });
  defineBulletArt(`${f.name}R`, { frames: [mirror(rows), mirror(flap)], palette, hitbox: f.box, frameSeconds: 0.16 });
}

// ---- Lucky Cat's bullets ----
// An old coin with a square hole, face on, and turning on its edge as it rolls.
defineBulletArt('catCoin', { frames: [['.yYy.', 'yYYdy', 'yY.dy', 'yYddy', '.ydy.'], ['..y..', '.yYd.', '.yYd.', '.yYd.', '..d..'], ['.yYy.', 'ydYYy', 'yd.Yy', 'yddYy', '.ydy.']], palette: CAT, radius: 2.4, frameSeconds: 0.08 });
// Where a coin will land (harmless): a dashed gold ring.
defineBulletArt('catCoinMark', { frames: [['.y.y.', 'y...y', '.y.y.']], palette: CAT, radius: 1, rim: false });
// Goods it would like you to buy: a rice bowl with a red band, and a little daruma.
defineBulletArt('catBowl', { frames: [['WwwwwwW', 'wrrrrrw', '.wwwww.', '..TTT..']], palette: CAT, radius: 2.8 });
defineBulletArt('catDaruma', { frames: [['.rrr.', 'rwwwr', 'rkwkr', 'rrRrr', '.rrr.'], ['.rrr.', 'rwwwr', 'rwkwk', 'rrRrr', '.rrr.']], palette: CAT, radius: 2.6, frameSeconds: 0.3 });
// A price tag: card with a punched hole, the price written on it in ink.
defineBulletArt('catTag', { frames: [['..t..', '.t.t.', 'ttttt', 'tkTkt', 'ttttt', 'tTkkt', 'ttttt']], palette: CAT, hitbox: { w: 5, h: 6 } });
// The shop bell (harmless): a small gold bell with a red cord.
defineBulletArt('catBellMark', { frames: [['..r..', '.yYy.', '.yYy.', 'yYYYy', 'yyyyy', '..d..']], palette: CAT, radius: 1 });

// ---- Ridge Tile's bullets ----
// A roof tile, sliding: a curved grey tile seen from above.
defineBulletArt('tilePiece', { frames: [['dsSSSsd', 'dsSlSsd', 'dsSSSsd', 'dsSSSsd', '.ddddd.']], palette: TILE, hitbox: { w: 7, h: 5 } });
// The round end of a ridge tile, with its stamped ring.
defineBulletArt('tileEnd', { frames: [['..sss..', '.sSSSs.', 'sSlllSs', 'sSl.lSs', 'sSlllSs', '.sSSSs.', '..sss..']], palette: TILE, hitbox: { w: 7, h: 7 } });
// A fat drop of rain it spat, and a splash.
defineBulletArt('tileSpit', { frames: [['..a..', '.aAa.', 'aAwAa', 'aAAAb', '.abb.']], palette: TILE, radius: 2.2 });
defineBulletArt('tileSplash', { frames: [['.a.', 'aAa', 'b.b'], ['a.a', '.A.', 'b.b']], palette: TILE, radius: 1.3, frameSeconds: 0.08 });
// A gob of rain with a bit of roof moss in it.
defineBulletArt('tileGob', { frames: [['.aAa.', 'aAwAa', 'aAmAb', '.abb.']], palette: TILE, radius: 2.4 });

// ---------------------------------------------------------------------------
// Set pieces

// A STREAMER: a long striped ribbon of cloth whose head flies at `heading`, turning by `curl` radians a second
// (the other way after `flip` seconds), so it curls in an S. The rest of it follows the head's path. It blinks at
// its start for `warn` seconds first. It hurts all along its length.
class Streamer {
  constructor({ x, y, heading, speed, curl, flip, warn = 0.5, life = 4, length = 24, stripes = ['r', 'w', 'b'] }) {
    Object.assign(this, { heading, speed, curl, flip, warn, life, length, stripes });
    this.hx = x;
    this.hy = y;
    this.pts = [{ x, y }];
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
  }

  update(dt) {
    this.age += dt;
    if (this.age < this.warn) return;
    const t = this.age - this.warn;
    this.heading += (t < this.flip ? this.curl : -this.curl) * dt;
    this.hx += Math.cos(this.heading) * this.speed * dt;
    this.hy += Math.sin(this.heading) * this.speed * dt;
    const last = this.pts[0];
    if (Math.hypot(this.hx - last.x, this.hy - last.y) >= 2) {
      this.pts.unshift({ x: this.hx, y: this.hy });
      if (this.pts.length > this.length) this.pts.pop();
    }
  }

  isGone() { return this.age >= this.warn + this.life; }

  edgeDistance(x, y) {
    if (this.age < this.warn) return Infinity;
    let best = Infinity;
    for (const p of this.pts) best = Math.min(best, Math.hypot(x - p.x, y - p.y) - 1.5);
    return best;
  }

  draw(ctx) {
    ctx.save();
    if (this.age < this.warn) {
      ctx.globalAlpha = blinkAlpha(this.age);
      ctx.fillStyle = CLOTH.r;
      ctx.fillRect(Math.round(this.hx) - 2, Math.round(this.hy) - 2, 4, 4);
      ctx.restore();
      return;
    }
    const end = this.warn + this.life;
    if (this.age > end - 0.3) ctx.globalAlpha = Math.max(0, (end - this.age) / 0.3);
    ctx.fillStyle = CLOTH.k;
    for (const p of this.pts) ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 4, 4);
    this.pts.forEach((p, i) => {
      ctx.fillStyle = CLOTH[this.stripes[Math.floor(i / 3) % this.stripes.length]];
      ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
    });
    // The frayed tail end.
    const tail = this.pts[this.pts.length - 1];
    ctx.fillStyle = CLOTH.W;
    ctx.fillRect(Math.round(tail.x), Math.round(tail.y), 1, 1);
    ctx.restore();
  }
}

// THE CARP'S MOUTH on one lane (harmless): its gold hoop at the right end of the lane, gaping, with air streaming
// into it while it gulps (`gulp` seconds) and out of it while it blows (`blow` seconds). The lane is tinted.
class GulpLane {
  constructor({ box, y0, y1, gulp, blow }) {
    Object.assign(this, { box, y0, y1, gulp, blow });
    this.age = 0;
    this.harmless = true;
    this.grazed = true;
  }

  update(dt) { this.age += dt; }

  isGone() { return this.age >= this.gulp + this.blow + 0.2; }

  edgeDistance() { return Infinity; }

  draw(ctx) {
    const b = this.box;
    const blowing = this.age >= this.gulp;
    const h = this.y1 - this.y0;
    ctx.save();
    ctx.globalAlpha = blowing ? 0.12 : 0.06 + 0.08 * (Math.floor(this.age * 6) % 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(b.x, this.y0, b.w, h);
    // Air streaks: towards the mouth while it gulps, away while it blows.
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = CLOTH.a;
    for (let i = 0; i < 7; i++) {
      const lane = this.y0 + 3 + ((i * 7) % Math.max(4, h - 6));
      const run = (this.age * (blowing ? 120 : 60) + i * 23) % b.w;
      const x = blowing ? b.x + b.w - 8 - run : b.x + run;
      ctx.fillRect(Math.round(x), Math.round(lane), 5, 1);
    }
    // The hoop: an upright gold ellipse, opening wider while it gulps.
    const open = blowing ? 1 : ease(Math.min(1, this.age / 0.4));
    const mx = b.x + b.w - 4;
    const my = (this.y0 + this.y1) / 2;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.ellipse(mx, my, 1.5 + open * 2, h / 2 - 1, 0, 0, TAU);
    ctx.strokeStyle = CLOTH.k;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = CLOTH.Y;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

// THE BECKONING PAW: the cat's raised forearm standing up from the floor at the right of the box, the white paw
// on top dipping down and up on each wave (`wave` seconds a wave). It hurts at the paw and along the arm under it.
class BeckonPaw {
  constructor({ box, life, waveAt }) {
    Object.assign(this, { box, life, waveAt });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.x = box.x + box.w - 6;
    this.py = box.y + 16;
  }

  update(dt) {
    this.age += dt;
    // 0 at the top of a wave, 1 at the bottom of the dip.
    const dip = this.waveAt(this.age);
    this.py = this.box.y + 14 + dip * this.box.h * 0.38;
  }

  isGone() { return this.age >= this.life; }

  edgeDistance(x, y) {
    if (this.age < 0.5) return Infinity;
    const paw = Math.hypot(x - this.x, y - this.py) - 5;
    const dx = Math.max(Math.abs(x - this.x) - 4, 0);
    const dy = y < this.py ? this.py - y : 0;
    return Math.min(paw, Math.hypot(dx, dy));
  }

  draw(ctx) {
    const b = this.box;
    const x = Math.round(this.x);
    const y = Math.round(this.py);
    ctx.save();
    if (this.age < 0.5) ctx.globalAlpha = blinkAlpha(this.age);
    // The arm, white glaze, down to the floor, with a red cuff.
    ctx.fillStyle = CAT.k;
    ctx.fillRect(x - 5, y, 10, b.y + b.h - y);
    ctx.fillStyle = CAT.w;
    ctx.fillRect(x - 4, y, 8, b.y + b.h - y);
    ctx.fillStyle = CAT.t;
    ctx.fillRect(x + 2, y, 2, b.y + b.h - y);
    ctx.fillStyle = CAT.r;
    ctx.fillRect(x - 4, y + 9, 8, 2);
    // The paw: round, curled over, with pink pads.
    ctx.fillStyle = CAT.k;
    ctx.fillRect(x - 6, y - 6, 12, 11);
    ctx.fillStyle = CAT.w;
    ctx.fillRect(x - 5, y - 5, 10, 9);
    ctx.fillStyle = CAT.p;
    for (const tx of [-3, 0, 3]) ctx.fillRect(x + tx - 1, y - 4, 2, 2);
    ctx.fillRect(x - 2, y, 4, 3);
    ctx.fillStyle = CAT.W;
    ctx.fillRect(x - 4, y - 5, 2, 1);
    ctx.restore();
  }
}

// A PRICE TAG ON A STRING swinging from a peg on the shop rail along the top of the box. The string lets out to
// `len` over the first moments (blinking, harmless), then the tag swings to `amp` radians either way every
// `period` seconds. The peg can slide along the rail (`vx`). Only the tag hurts. Draws its own bit of rail.
class TagPendulum {
  constructor({ box, x, len, amp, period, phase = 0, vx = 0, life = 3 }) {
    Object.assign(this, { box, x, len, amp, period, phase, vx, life });
    this.py = box.y + 2;
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
    this.tx = x;
    this.ty = this.py;
    this.drop = 0.45;
  }

  update(dt) {
    this.age += dt;
    this.x += this.vx * dt;
    const out = ease(Math.min(1, this.age / this.drop));
    const a = this.amp * Math.sin((TAU * this.age) / this.period + this.phase) * Math.min(1, this.age / 0.8);
    this.tx = this.x + Math.sin(a) * this.len * out;
    this.ty = this.py + Math.cos(a) * this.len * out;
  }

  isGone() { return this.age >= this.life; }

  edgeDistance(x, y) {
    if (this.age < this.drop) return Infinity;
    const dx = Math.max(Math.abs(x - this.tx) - 2.5, 0);
    const dy = Math.max(Math.abs(y - this.ty - 1) - 3, 0);
    return Math.hypot(dx, dy);
  }

  draw(ctx) {
    const b = this.box;
    ctx.save();
    // The rail.
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(b.x, b.y, b.w, 3);
    ctx.fillStyle = '#a8784a';
    ctx.fillRect(b.x, b.y, b.w, 1);
    if (this.age > this.life - 0.25) ctx.globalAlpha = Math.max(0, (this.life - this.age) / 0.25);
    // The peg, the string, the tag.
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(Math.round(this.x) - 1, this.py - 1, 3, 3);
    ctx.strokeStyle = CAT.r;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x + 0.5, this.py + 1);
    ctx.lineTo(this.tx + 0.5, this.ty - 2);
    ctx.stroke();
    if (this.age < this.drop) ctx.globalAlpha *= blinkAlpha(this.age);
    const x = Math.round(this.tx) - 3;
    const y = Math.round(this.ty) - 3;
    ctx.fillStyle = CAT.k;
    ctx.fillRect(x, y, 7, 9);
    ctx.fillStyle = CAT.t;
    ctx.fillRect(x + 1, y + 1, 5, 7);
    ctx.fillStyle = CAT.k;
    ctx.fillRect(x + 3, y + 2, 1, 1);
    ctx.fillRect(x + 2, y + 4, 3, 1);
    ctx.fillRect(x + 2, y + 6, 2, 1);
    ctx.fillStyle = CAT.r;
    ctx.fillRect(x + 4, y + 6, 1, 1);
    ctx.restore();
  }
}

// THE SHOP BELL'S RING: a gold band spreading from (x, y), with a gap round `gapAt` always `gapArc` pixels wide.
class ShopRing {
  constructor({ x, y, gapAt, speed = 44, r0 = 5, gapArc = 22, thick = 2 }) {
    Object.assign(this, { x, y, gapAt, speed, r0, gapArc, thick });
    this.age = 0;
    this.grazed = false;
    this.dmg = null;
  }

  update(dt) { this.age += dt; }

  rad() { return this.r0 + this.age * this.speed; }

  half() { return Math.min(1.2, this.gapArc / 2 / Math.max(4, this.rad())); }

  isGone() { return this.rad() > 160; }

  edgeDistance(px, py) {
    const r = this.rad();
    const h = this.half();
    const off = wrap(Math.atan2(py - this.y, px - this.x) - this.gapAt);
    if (Math.abs(off) < h) {
      let best = Infinity;
      for (const s of [-1, 1]) {
        const a = this.gapAt + s * h;
        best = Math.min(best, Math.hypot(px - (this.x + Math.cos(a) * r), py - (this.y + Math.sin(a) * r)) - this.thick);
      }
      return best;
    }
    return Math.abs(Math.hypot(px - this.x, py - this.y) - r) - this.thick;
  }

  draw(ctx) {
    const r = this.rad();
    const h = this.half();
    const from = this.gapAt + h;
    const to = this.gapAt - h + TAU;
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, r, from, to);
    ctx.strokeStyle = CAT.k;
    ctx.lineWidth = this.thick * 2 + 2;
    ctx.stroke();
    ctx.strokeStyle = CAT.y;
    ctx.lineWidth = this.thick * 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(this.x, this.y, r - 1, from, to);
    ctx.strokeStyle = CAT.Y;
    ctx.lineWidth = 1;
    ctx.stroke();
    // Little coin glints round it, and bright ends either side of the gap.
    ctx.fillStyle = CAT.W;
    const step = 9 / r;
    for (let a = from + ((this.age * 1.5) % 1) * step; a < to; a += step) ctx.fillRect(Math.round(this.x + Math.cos(a) * r), Math.round(this.y + Math.sin(a) * r), 1, 1);
    for (const a of [from, to]) ctx.fillRect(Math.round(this.x + Math.cos(a) * r) - 1, Math.round(this.y + Math.sin(a) * r) - 1, 2, 2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------

export const RIVER_ROAD_MONSTER_ATTACKS = {
  // ---- THE STREAMER CARP ----

  // WIND RIPPLES. Columns of little wind ripples blow across the box, each with a gap that wanders a little from
  // the last one's; halfway the wind turns and they blow the other way.
  carpRipples(box, density, { Shot, rand }) {
    const h = heat(density);
    const EVERY = h >= 0.95 ? 2 * BEAT : 2.3 * BEAT;
    const COLS = 10;
    const SPEED = h >= 0.95 ? 44 : 38;
    const GAP = h >= 0.95 ? 20 : 24;
    const STEP = 7;
    let t = 0;
    let made = 0;
    let gapY = box.y + box.h / 2;
    return {
      duration: 0.4 + (COLS - 1) * EVERY + 2.4,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < COLS && t >= 0.4 + made * EVERY) {
          const fromRight = made < COLS / 2;
          if (made === 0 || made === COLS / 2) gapY = soul.y;
          gapY = clampN(gapY + rand(-14, 14), box.y + GAP / 2 + 2, box.y + box.h - GAP / 2 - 2);
          const x = fromRight ? box.x + box.w + 4 : box.x - 4;
          for (let y = box.y + 2; y < box.y + box.h; y += STEP) {
            if (Math.abs(y - gapY) < GAP / 2) continue;
            bullets.push(new Shot({ x, y, vx: fromRight ? -SPEED : SPEED, art: 'carpRipple', wobble: { frequency: 9, amplitude: 1.5 }, life: 3.4 }));
          }
          sfx(made === COLS / 2 ? 'updraft' : 'whoosh');
          made++;
        }
      },
    };
  },

  // TAIL-FLICK. It flicks its tail and long striped streamers come curling in from the right (from above and below
  // by turns), each curling one way then the other. Five flicks; the last two are pairs.
  carpStreamers(box, density, { rand }) {
    const h = heat(density);
    const FLICKS = [0.3, 1.8, 3.3, 4.8, 6.2];
    const SPEED = h >= 0.95 ? 54 : 46;
    let t = 0;
    let made = 0;
    return {
      duration: 9.0,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < FLICKS.length && t >= FLICKS[made]) {
          const pair = made >= 3 && h >= 0.8;
          const sides = pair ? [-1, 1] : [made % 2 ? 1 : -1];
          for (const s of sides) {
            // From the right edge, high or low, heading in and across; curling back towards the middle.
            const y = s < 0 ? box.y + 8 + rand(0, 10) : box.y + box.h - 8 - rand(0, 10);
            const aim = Math.atan2(clampN(soul.y, box.y + 10, box.y + box.h - 10) - y, box.x + box.w * 0.4 - (box.x + box.w - 2));
            bullets.push(new Streamer({
              x: box.x + box.w - 2,
              y,
              heading: aim - s * 0.35,
              speed: SPEED,
              curl: s * 1.5,
              flip: 0.9 + rand(0, 0.3),
              warn: 0.5,
              life: 3.2,
              length: pair ? 20 : 26,
              stripes: pick([['r', 'w', 'b'], ['b', 'w', 'r', 'w'], ['r', 'R', 'w']]),
            }));
          }
          sfx('whoosh');
          made++;
        }
      },
    };
  },

  // GULP AND BLOW. The box is three lanes. Its hoop mouth opens at the right end of one: it gulps (the air streams
  // in, and so do you, slowly, if you're in that lane), then it blows everything back out down the lane as scraps of
  // cloth and petals (and pushes you along it). Get out of the lane. The last time it does two lanes at once.
  carpGulp(box, density, { Shot, rand }) {
    const h = heat(density);
    const GULP = h >= 0.95 ? 1.1 : 1.25;
    const BLOW = 0.9;
    const STARTS = [0.3, 2.3, 4.3, 6.3];
    const lanes = [0, 1, 2].map((i) => ({ y0: box.y + (i * box.h) / 3, y1: box.y + ((i + 1) * box.h) / 3 }));
    const plan = [];
    const order = [0, 1, 2].sort(() => Math.random() - 0.5);
    for (let k = 0; k < STARTS.length; k++) {
      if (k === 3) plan.push(h >= 0.8 ? [0, 1, 2].filter((i) => i !== order[2]) : [order[2]]);
      else plan.push([order[k]]);
    }
    let t = 0;
    let opened = 0;
    const live = [];
    return {
      duration: STARTS[STARTS.length - 1] + GULP + BLOW + 0.9,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        while (opened < STARTS.length && t >= STARTS[opened]) {
          for (const i of plan[opened]) {
            bullets.push(new GulpLane({ box, y0: lanes[i].y0, y1: lanes[i].y1, gulp: GULP, blow: BLOW }));
            live.push({ lane: lanes[i], at: STARTS[opened] });
          }
          sfx('updraft');
          opened++;
        }
        for (let n = live.length - 1; n >= 0; n--) {
          const l = live[n];
          const age = t - l.at;
          if (age > GULP + BLOW) { live.splice(n, 1); continue; }
          const inLane = soul.y > l.lane.y0 && soul.y < l.lane.y1;
          if (age < GULP) {
            if (inLane) soul.x = clampN(soul.x + 16 * real, box.x + 3, box.x + box.w - 3);
          } else {
            if (inLane) soul.x = clampN(soul.x - 26 * real, box.x + 3, box.x + box.w - 3);
            if (!l.blown) { l.blown = true; sfx('whoosh'); }
            if (t - (l.puff ?? 0) >= 0.045) {
              l.puff = t;
              const y = rand(l.lane.y0 + 3, l.lane.y1 - 3);
              bullets.push(new Shot({ x: box.x + box.w - 6, y, vx: -rand(95, 125), vy: rand(-6, 6), art: Math.random() < 0.5 ? 'carpScrap' : 'vkPetal', life: 1.2 }));
            }
          }
        }
      },
    };
  },

  // THE FAMILY. The big black carp, the red one and the little blue one fly across the box in a line, nose to
  // tail, weaving along the same path, each shedding a scrap of cloth now and then. Four passes, turn and turn
  // about, each at a new height; a little hoop blinks at the edge where they'll come in.
  carpFamily(box, density, { Shot, rand }) {
    const h = heat(density);
    const SPEED = h >= 0.95 ? 50 : 44;
    const PASSES = [0.2, 2.2, 4.2, 6.0];
    const AMP = h >= 0.95 ? 16 : 13;
    let t = 0;
    let made = 0;
    const flyers = [];
    return {
      duration: 9.0,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        while (made < PASSES.length && t >= PASSES[made]) {
          const right = made % 2 === 0;
          const y = clampN(soul.y + rand(-10, 10), box.y + AMP + 4, box.y + box.h - AMP - 4);
          const x = right ? box.x + box.w + 10 : box.x - 10;
          bullets.push(new Shot({ x: right ? box.x + box.w - 3 : box.x + 3, y, art: 'carpHoop', harmless: true, warn: 0.6, life: 0.01 }));
          FAMILY.forEach((f, i) => {
            const s = new Shot({ x, y, vx: right ? -SPEED : SPEED, art: `${f.name}${right ? 'L' : 'R'}`, warn: 0.6 + i * 0.36, wobble: { frequency: 3.2, amplitude: AMP }, life: 4 });
            s.shed = rand(0, 0.3);
            flyers.push(s);
            bullets.push(s);
          });
          sfx('whoosh');
          made++;
        }
        for (let i = flyers.length - 1; i >= 0; i--) {
          const f = flyers[i];
          if (f.age > f.warn + f.life) { flyers.splice(i, 1); continue; }
          if (f.age < f.warn || f.x < box.x + 4 || f.x > box.x + box.w - 4) continue;
          f.shed -= real;
          if (f.shed <= 0) {
            f.shed = h >= 0.95 ? 0.42 : 0.55;
            bullets.push(new Shot({ x: f.x, y: f.y + 2, vx: -f.vx * 0.12, vy: 12, gravity: 26, art: 'carpScrap', life: 2.4 }));
          }
        }
      },
    };
  },

  // ---- THE LUCKY CAT ----

  // THE BECKONING PAW. Its paw comes up at the right of the box and waves you in: each wave dips the paw down the
  // wall, and tugs you a step towards it. Out of the paw come goods it would like you to buy (rice bowls, little
  // daruma), sliding left past you. The last waves come quicker.
  catBeckon(box, density, { Shot, rand }) {
    const h = heat(density);
    const waves = [];
    let s = 0.6;
    for (let i = 0; i < 6; i++) { waves.push({ at: s, len: 2 * BEAT }); s += 2 * BEAT + 0.12; }
    for (let i = 0; i < (h >= 0.95 ? 5 : 4); i++) { waves.push({ at: s, len: 1.5 * BEAT }); s += 1.5 * BEAT; }
    const end = s + 1.6;
    const waveAt = (age) => {
      for (const w of waves) {
        if (age >= w.at && age < w.at + w.len) return Math.sin((Math.PI * (age - w.at)) / w.len);
      }
      return 0;
    };
    const TUG = h >= 0.95 ? 8 : 6;
    let t = 0;
    let paw = null;
    let next = 0;
    return {
      duration: end,
      update: (dt, bullets, soul) => {
        const real = realDt(dt, density);
        t += real;
        if (!paw) {
          paw = new BeckonPaw({ box, life: end, waveAt });
          bullets.push(paw);
          sfx('creak');
        }
        // The tug: over the first fifth of each wave, a step towards the paw.
        for (const w of waves) {
          const u = (t - w.at) / (w.len * 0.2);
          if (u >= 0 && u < 1) {
            const step = (TUG * real) / (w.len * 0.2);
            soul.x = clampN(soul.x + step, box.x + 3, box.x + box.w - 3);
            soul.y = clampN(soul.y + Math.sign(paw.py - soul.y) * step * 0.25, box.y + 3, box.y + box.h - 3);
          }
        }
        // The goods, out of the paw on each wave.
        while (next < waves.length && t >= waves[next].at + 0.1) {
          const quick = waves[next].len < 2 * BEAT;
          const n = quick ? 3 : 2;
          const lanes = [];
          for (let i = 0; i < n; i++) lanes.push(box.y + 8 + ((i + rand(0.15, 0.85)) * (box.h - 16)) / n);
          for (const y of lanes) {
            bullets.push(new Shot({ x: box.x + box.w - 12, y, vx: -rand(36, 46) * (quick ? 1.15 : 1), art: Math.random() < 0.5 ? 'catBowl' : 'catDaruma', warn: 0.25, life: 3.2 }));
          }
          sfx(next % 2 ? 'clink' : 'click');
          next++;
        }
      },
    };
  },

  // OLD COINS. It flings holed coins up in high arcs; each lands on a spot marked on the floor of the box, then
  // rolls off along the floor on its edge. Volleys of 3, 4, 5 and 6, landing round where you are.
  catCoins(box, density, { Shot, rand }) {
    const h = heat(density);
    const VOLLEYS = h >= 0.95 ? [3, 4, 5, 6] : [3, 4, 4, 5];
    const AT = [0.3, 2.1, 3.9, 5.7];
    const G = 150;
    const floor = box.y + box.h - 3;
    let t = 0;
    let made = 0;
    const coins = [];
    return {
      duration: 9.0,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < AT.length && t >= AT[made]) {
          const n = VOLLEYS[made];
          const x0 = box.x + box.w - 6;
          const y0 = box.y + 10;
          for (let i = 0; i < n; i++) {
            const lx = clampN(soul.x + (i - (n - 1) / 2) * 13 + rand(-3, 3), box.x + 4, box.x + box.w - 10);
            const vy = -rand(55, 75);
            const T = (-vy + Math.sqrt(vy * vy + 2 * G * (floor - y0))) / G;
            const delay = i * 0.12;
            bullets.push(new Shot({ x: lx, y: floor, art: 'catCoinMark', harmless: true, life: T + delay + 0.1 }));
            const c = new Shot({ x: x0, y: y0, vx: (lx - x0) / T, vy, gravity: G, art: 'catCoin', warn: delay, life: T + 0.2 });
            c.roll = (made + i) % 3 === 2 ? 1 : -1;
            coins.push(c);
            bullets.push(c);
          }
          sfx('clink');
          made++;
        }
        // A coin that reaches the floor rolls off along it.
        for (let i = coins.length - 1; i >= 0; i--) {
          const c = coins[i];
          if (c.age < c.warn || c.y < floor || c.vy <= 0) continue;
          coins.splice(i, 1);
          c.spent = true;
          bullets.push(new Shot({ x: c.x, y: floor - 1, vx: c.roll * rand(40, 55), art: 'catCoin', life: 3 }));
          sfx('click');
        }
      },
    };
  },

  // PRICE TAGS. A shop rail along the top of the box; price tags on red strings let down from it and swing like
  // pendulums, long and short out of step. Three sets: three tags, then four, then five on pegs that slide along
  // the rail.
  catTags(box, density) {
    const h = heat(density);
    const per = h >= 0.95 ? 1 : 1.15;
    const SETS = [
      { at: 0.2, life: 2.9, tags: [[0.2, 0.75, 0], [0.5, 0.4, Math.PI], [0.8, 0.75, Math.PI]] },
      { at: 3.0, life: 2.9, tags: [[0.15, 0.45, 0], [0.38, 0.85, Math.PI], [0.62, 0.85, 0], [0.85, 0.45, Math.PI]] },
      { at: 5.8, life: 3.0, slide: true, tags: [[0.1, 0.6, 0], [0.3, 0.85, Math.PI], [0.5, 0.5, 0.5], [0.7, 0.85, 0], [0.9, 0.6, Math.PI]] },
    ];
    let t = 0;
    let made = 0;
    return {
      duration: 9.0,
      update: (dt, bullets) => {
        t += realDt(dt, density);
        while (made < SETS.length && t >= SETS[made].at) {
          const set = SETS[made];
          const tags = h >= 0.8 ? set.tags : set.tags.filter((_, i) => i !== 1);
          for (const [fx, fl, phase] of tags) {
            const len = 10 + fl * (box.h - 18);
            bullets.push(new TagPendulum({ box, x: box.x + fx * box.w, len, amp: 0.85, period: (1.3 + fl * 0.8) * per, phase, vx: set.slide ? -14 : 0, life: set.life }));
          }
          sfx('rustle');
          made++;
        }
      },
    };
  },

  // THE SHOP BELL. The bell over the shop door hangs in a corner of the box (it blinks first) and rings: each ring a
  // gold ring spreading out with a gap, a beat apart, the gaps stepping along. Corner after corner; at the end two
  // corners take turns.
  catBell(box, density, { Shot }) {
    const h = heat(density);
    const SPEED = h >= 0.95 ? 46 : 40;
    const corners = [[box.x + 4, box.y + 4], [box.x + box.w - 4, box.y + 4], [box.x + 4, box.y + box.h - 4], [box.x + box.w - 4, box.y + box.h - 4]];
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    const DOORS = [
      { at: 0.4, at2: [order[0]], rings: 3 },
      { at: 2.4, at2: [order[1]], rings: 3 },
      { at: 4.4, at2: [order[2]], rings: 3 },
      { at: 6.2, at2: h >= 0.8 ? [order[3], order[0]] : [order[3]], rings: h >= 0.8 ? 4 : 2, take: true },
    ];
    let t = 0;
    const done = DOORS.map(() => ({ shown: false, rung: 0, base: null }));
    return {
      duration: 9.2,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        DOORS.forEach((d, k) => {
          const st = done[k];
          if (!st.shown && t >= d.at - 0.6) {
            st.shown = true;
            for (const c of d.at2) bullets.push(new Shot({ x: corners[c][0], y: corners[c][1], art: 'catBellMark', harmless: true, warn: 0.6, life: d.rings * BEAT + 0.6 }));
          }
          while (st.rung < d.rings && t >= d.at + st.rung * BEAT * (d.take ? 1.25 : 1.5)) {
            // The last door: two bells taking turns, never ringing at the same moment.
            for (const c of d.take ? [d.at2[st.rung % d.at2.length]] : d.at2) {
              const [x, y] = corners[c];
              const toSoul = Math.atan2(soul.y - y, soul.x - x);
              const dist = Math.max(20, Math.hypot(soul.x - x, soul.y - y));
              st.base ??= {};
              st.base[c] ??= toSoul + (Math.random() < 0.5 ? -1 : 1) * (8 / dist);
              // The gaps step a little along (a small stride, so one slide takes you to the next).
              const n = d.take ? Math.floor(st.rung / d.at2.length) : st.rung;
              const gapAt = st.base[c] + (n % 2 ? 1 : -1) * (n ? 8 / dist : 0);
              bullets.push(new ShopRing({ x, y, gapAt, speed: SPEED, gapArc: h >= 0.95 ? 24 : 27 }));
            }
            sfx(st.rung === 0 ? 'bell' : 'ping');
            st.rung++;
          }
        });
      },
    };
  },

  // ---- THE RIDGE TILE ----

  // ROOF COMING OFF. Courses of roof tiles slide down the box like a roof shedding its tiles, slow at first and
  // faster as they go, each course with a gap two tiles wide (the courses stagger by half a tile, as a roof's do).
  // Halfway the roof slopes the other way.
  tileSlide(box, density, { Shot, rand }) {
    const h = heat(density);
    const EVERY = h >= 0.95 ? 2 * BEAT : 2.3 * BEAT;
    const COURSES = 10;
    const W = 8;
    let t = 0;
    let made = 0;
    let gap = null;
    return {
      duration: 0.3 + (COURSES - 1) * EVERY + 2.0,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < COURSES && t >= 0.3 + made * EVERY) {
          const slope = made < COURSES / 2 ? -1 : 1;
          const off = made % 2 ? W / 2 : 0;
          const cols = Math.ceil(box.w / W) + 2;
          if (gap === null || made === COURSES / 2) gap = Math.round((soul.x - box.x) / W);
          gap = clampN(gap + Math.round(rand(-1.6, 1.6)), 1, cols - 3);
          for (let c = 0; c < cols; c++) {
            if (c === gap || c === gap + 1) continue;
            const x = box.x - W + off + c * W - slope * 4;
            bullets.push(new Shot({ x, y: box.y - 3, vx: slope * 5, vy: 16, accel: h >= 0.95 ? 58 : 48, art: 'tilePiece', life: 3 }));
          }
          sfx(made % 3 ? 'clack' : 'crumble');
          made++;
        }
      },
    };
  },

  // TILE WALL. A whole row of round tile-ends shows at the top (blinking) and drops with one gap in it; the gap
  // moves along from wall to wall. The fourth and the seventh come in from the left side as a column instead.
  tileWall(box, density, { Shot, rand }) {
    const h = heat(density);
    const EVERY = h >= 0.95 ? 1.0 : 1.15;
    const WALLS = 7;
    const STEP = 8;
    const GAP = 2;
    let t = 0;
    let made = 0;
    let gx = null;
    let gy = null;
    return {
      duration: 0.3 + (WALLS - 1) * EVERY + 2.0,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        while (made < WALLS && t >= 0.3 + made * EVERY) {
          const side = made === 3 || made === 6;
          const n = Math.ceil((side ? box.h : box.w) / STEP);
          if (side) {
            gy = clampN(Math.round((soul.y - box.y) / STEP) + Math.round(rand(-2, 2)), 0, n - GAP);
            for (let i = 0; i < n; i++) {
              if (i >= gy && i < gy + GAP) continue;
              bullets.push(new Shot({ x: box.x + 4, y: box.y + 4 + i * STEP, vx: 62, art: 'tileEnd', warn: 0.6, life: 2.2 }));
            }
          } else {
            const start = gx ?? Math.round((soul.x - box.x) / STEP);
            gx = clampN(start + Math.round(rand(-3, 3)), 0, n - GAP);
            for (let i = 0; i < n; i++) {
              if (i >= gx && i < gx + GAP) continue;
              bullets.push(new Shot({ x: box.x + 4 + i * STEP, y: box.y + 4, vy: 40, gravity: 70, art: 'tileEnd', warn: 0.55, life: 2.2 }));
            }
          }
          sfx(side ? 'thud' : 'crumble');
          made++;
        }
      },
    };
  },

  // GUTTER. It spits rain out of its mouth from the right wall in spurts, in an arc that sweeps in and out across
  // the floor; drops splash where they land. Between the spouts it spits a fan of mossy gobs at you.
  tileRain(box, density, { Shot, rand }) {
    const h = heat(density);
    const floor = box.y + box.h - 2;
    const G = 120;
    const SPOUTS = [{ from: 0.4, to: 3.2, y: box.y + 10, sweep: 1.7 }, { from: 4.2, to: 7.2, y: box.y + box.h * 0.42, sweep: h >= 0.95 ? 2.3 : 2.0 }];
    const GOBS = [3.5, 7.6];
    let t = 0;
    let last = 0;
    let gobbed = 0;
    const drops = [];
    return {
      duration: 8.6,
      update: (dt, bullets, soul) => {
        t += realDt(dt, density);
        for (const sp of SPOUTS) {
          if (t < sp.from || t > sp.to) continue;
          // Spurts: on for most of a beat, off for the rest, so there's a way through.
          const on = ((t - sp.from) % (2 * BEAT)) < 1.3 * BEAT;
          if (!on || t - last < 0.07) continue;
          last = t;
          const speed = 26 + 56 * (0.5 - 0.5 * Math.cos((t - sp.from) * sp.sweep));
          const d = new Shot({ x: box.x + box.w - 3, y: sp.y + rand(-1, 1), vx: -speed * rand(0.95, 1.05), vy: rand(-8, 2), gravity: G, art: 'tileSpit', life: 3 });
          drops.push(d);
          bullets.push(d);
          if (Math.random() < 0.15) sfx('splash');
        }
        // A drop that hits the floor splashes.
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          if (d.y < floor) continue;
          drops.splice(i, 1);
          d.spent = true;
          for (const s of [-1, 1]) bullets.push(new Shot({ x: d.x, y: floor - 2, vx: s * rand(14, 24), vy: -rand(30, 45), gravity: 170, art: 'tileSplash', life: 0.45 }));
        }
        while (gobbed < GOBS.length && t >= GOBS[gobbed]) {
          const n = h >= 0.95 ? 7 : 5;
          const x = box.x + box.w - 4;
          const y = box.y + box.h * 0.3;
          const aim = Math.atan2(soul.y - y, soul.x - x);
          for (let i = 0; i < n; i++) {
            const a = aim + (i - (n - 1) / 2) * 0.22;
            bullets.push(new Shot({ x, y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, gravity: 20, art: 'tileGob', warn: 0.3, life: 2.4 }));
          }
          sfx('splash');
          gobbed++;
        }
      },
    };
  },
};
