import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand, clamp } from './moatGameKit.js';
import { StallGame, look } from './stallKit.js';

// (draft, 14 Dec 2026) RING TOSS (the festival night, fn_6; stall game 2). 30 seconds, nine rope rings, thrown off the
// crook of Ves's umbrella. Pegs in three rows on a sloping board: three near, two in the middle, one far. LEFT and RIGHT
// slide your aim; HOLD Z to wind the umbrella back (the bar fills through three wide bands: near, middle, far, and swings
// back down if you hold on), let go to flick. Streamers along the top show the breeze, which carries a ring sideways
// (more the further it goes). The breeze changes once, with a clear flutter first. Your last throw's path stays on the
// board as a dotted arc, so each throw teaches the next.
// Points: near 1, middle 2, far 3; another ring on a peg that already has one: 1 more, and its bell dings a note higher.
// Three on the far peg in a row plays a little tune. The stallholder's flopped ear is a target too: ring it once for 2.
// Marks 6 / 12 / 20. Charm: the Crook Ring.

const RINGS = 9;
const ROWS = [
  { band: 'near', y: 338, value: 1, drift: 0.35, scale: 1 },
  { band: 'middle', y: 262, value: 2, drift: 0.65, scale: 0.85 },
  { band: 'far', y: 190, value: 3, drift: 1, scale: 0.7 },
];
const PEGS = [
  { row: 0, x: 210 }, { row: 0, x: 320 }, { row: 0, x: 430 },
  { row: 1, x: 262 }, { row: 1, x: 378 },
  { row: 2, x: 320 },
];
const EAR = { x: 548, y: 168 };
const WIND = 1.1; // seconds from empty to full
const BANDS = [0.12, 0.4, 0.7];
const CATCH = 15;
const bandOf = (p) => (p >= BANDS[2] ? 2 : p >= BANDS[1] ? 1 : p >= BANDS[0] ? 0 : -1);

export class RingTossGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'rings';
    this.title = 'RING TOSS';
    this.host = 'c7_ring_stall';
    this.marks = [6, 12, 20];
    this.seconds = 30;
    this.figure = 'fn_fig_ringer';
    this.charm = 'fn_crook_ring';
    this.rules = ['LEFT/RIGHT to aim. HOLD Z to wind back, let go to flick.',
      'Near 1, middle 2, far 3. Watch the streamers for the breeze.'];
    this.reset();
    this.open();
  }

  reset() {
    this.aim = 150;
    this.power = null;
    this.dir = 1;
    this.ringsLeft = RINGS;
    this.flying = null;
    this.onPeg = PEGS.map(() => 0);
    this.breeze = rand(-24, 24);
    this.nextBreeze = -Math.sign(this.breeze || 1) * rand(14, 32);
    this.changeAt = rand(12, 16);
    this.changed = false;
    this.farRun = 0;
    this.earHit = false;
    this.lastArc = null;
    this.landed = [];
    this.over = false;
  }

  get fluttering() { return !this.changed && this.playT > this.changeAt - 2; }

  step(dt, keys) {
    if (!this.changed && this.playT >= this.changeAt) { this.changed = true; this.breeze = this.nextBreeze; sfx('flutter'); }
    if (!this.flying) {
      const move = (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
      this.aim = clamp(this.aim + move * 200 * dt, 120, 560);
      if (this.ringsLeft > 0 && keys.isDown('confirm')) {
        if (this.power === null) { this.power = 0; this.dir = 1; }
        this.power += (this.dir * dt) / WIND;
        if (this.power >= 1) { this.power = 1; this.dir = -1; }
        if (this.power <= 0) { this.power = 0; this.dir = 1; }
      } else if (this.power !== null) this.throw();
    } else {
      const f = this.flying;
      f.t += dt / f.time;
      if (f.t >= 1) this.land();
    }
    if (this.ringsLeft <= 0 && !this.flying) this.over = true;
  }

  throw() {
    const row = bandOf(this.power);
    // A flick is never quite the same twice (Bramble's, by hand, a lot less so).
    const wild = this.bramble ? rand(-22, 22) : rand(-5, 5);
    const toY = row < 0 ? 400 : ROWS[row].y;
    const drift = row < 0 ? 0 : this.breeze * ROWS[row].drift;
    this.flying = { row, x0: this.aim, y0: 440, x1: this.aim + drift + wild, y1: toY, t: 0, time: 0.45 + Math.max(0, row) * 0.12, peak: 80 + Math.max(0, row) * 50 };
    this.ringsLeft--;
    this.power = null;
    sfx('whoosh');
  }

  land() {
    const f = this.flying;
    this.flying = null;
    this.lastArc = f;
    if (f.row < 0) { this.pop(f.x1, f.y1 - 20, 'SHORT', '#c8c4d8'); sfx('thud'); this.farRun = 0; return; }
    // The ear (only from the far band).
    if (f.row === 2 && !this.earHit && Math.abs(f.x1 - EAR.x) < 14) {
      this.earHit = true;
      this.score += 2;
      this.pop(EAR.x, EAR.y - 30, "THAT'S A TWO", '#ff8ad0');
      sfx('squeak');
      return;
    }
    const i = PEGS.findIndex((p) => p.row === f.row && Math.abs(p.x - f.x1) < CATCH * ROWS[f.row].scale);
    if (i < 0) {
      this.landed.push({ x: f.x1, y: f.y1 + 8, row: f.row });
      sfx('thud');
      this.farRun = 0;
      return;
    }
    const value = ROWS[f.row].value + (this.onPeg[i] ? 1 : 0);
    this.onPeg[i]++;
    this.score += value;
    this.pop(PEGS[i].x, f.y1 - 34, `+${value}`);
    sfx(this.onPeg[i] > 1 ? 'ping' : 'bell');
    if (f.row === 2) {
      this.farRun++;
      if (this.farRun === 3) { this.pop(320, 120, 'A LITTLE TUNE!', '#ffd24a'); sfx('shimmer'); }
    } else this.farRun = 0;
  }

  autoPlay(keys) {
    if (this.flying) return;
    const peg = PEGS[5];
    const target = peg.x - this.breeze * ROWS[2].drift;
    if (target > this.aim + 2) keys.down.add('right');
    else if (target < this.aim - 2) keys.down.add('left');
    else if (this.power === null || (this.power < 0.84 || this.dir < 0)) keys.down.add('confirm');
  }

  // --- Drawing ---
  paintGame(ctx) {
    ctx.fillStyle = '#16142a';
    ctx.fillRect(0, 0, 640, 480);
    // The stall's back cloth and the streamers along the top (they show the breeze).
    ctx.fillStyle = '#3a2442';
    ctx.fillRect(40, 50, 560, 120);
    for (let x = 40; x < 600; x += 40) { ctx.fillStyle = x % 80 ? '#4a2c52' : '#3e2648'; ctx.fillRect(x, 50, 40, 120); }
    ctx.fillStyle = '#c8a468'; ctx.fillRect(30, 44, 580, 6);
    const lean = this.breeze / 26;
    const shake = this.fluttering ? Math.sin(this.time * 40) * 0.6 : 0;
    const colors = ['#e84a5a', '#f2c040', '#4ab0e0', '#f080b0', '#7ad070'];
    for (let i = 0; i < 14; i++) {
      const x = 52 + i * 40;
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(Math.round(x + (lean + shake) * k * 3 + Math.sin(this.time * 4 + i + k) * 1.5), 50 + k * 4, 4, 4);
      }
    }
    // The sloping board, near to far: lighter at the back where the light from the street falls.
    ctx.fillStyle = '#4e3626';
    ctx.beginPath(); ctx.moveTo(60, 400); ctx.lineTo(580, 400); ctx.lineTo(480, 160); ctx.lineTo(160, 160); ctx.fill();
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = k % 2 ? '#6a4a32' : '#5e422c';
      const y0 = 160 + k * 30;
      const w0 = 160 - (k * 100) / 8;
      ctx.fillRect(Math.round(w0), y0, Math.round(640 - w0 * 2), 30);
    }
    // Row lines in chalk.
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (const r of ROWS) ctx.fillRect(140, r.y + 6, 360, 1);
    // Rings lying on the board (missed).
    for (const l of this.landed) this.ring(ctx, l.x, l.y, ROWS[l.row].scale, '#a88a58');
    // Pegs, back to front, with their rings and little bells.
    for (const i of [5, 3, 4, 0, 1, 2]) this.peg(ctx, PEGS[i], this.onPeg[i]);
    // The stallholder, side of the board, her one flopped ear out (the ear's a target).
    drawBig(ctx, look('c7f_ring_stall'), 560, 260, 3);
    if (!this.earHit) { ctx.strokeStyle = 'rgba(255,220,120,0.35)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(EAR.x, EAR.y, 10, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    // The last throw's arc, dotted.
    if (this.lastArc) {
      ctx.fillStyle = 'rgba(255,240,200,0.45)';
      for (let t = 0; t <= 1; t += 0.06) { const p = this.arcAt(this.lastArc, t); ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
    }
    if (this.flying) { const p = this.arcAt(this.flying, this.flying.t); this.ring(ctx, p.x, p.y, 1 - this.flying.t * 0.3, '#e2c68a', this.time * 12); }
    // Ves (or Bramble, by hand) at the front, along the aim.
    const thrower = this.bramble ? look('bramble_stand') : look('vesper_stand');
    drawBig(ctx, thrower, this.aim, 476, 3);
    if (!this.bramble) {
      // The umbrella's crook forward, a ring hung on it.
      ctx.fillStyle = '#2a2430'; ctx.fillRect(this.aim + 14, 404, 3, 40);
      ctx.fillStyle = '#5a3a6e'; ctx.fillRect(this.aim + 12, 400, 8, 4);
      if (this.ringsLeft > 0 && !this.flying) this.ring(ctx, this.aim + 15, 400, 0.8, '#e2c68a');
    }
    // The aim mark on the board.
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(Math.round(this.aim) - 1, 404, 3, 8);
    this.paintGauge(ctx);
  }

  paintHud(ctx) {
    drawText(ctx, `RINGS ${this.ringsLeft}`, 200, 448, { size: 24, color: '#ffffff', outline: '#08070d' });
    if (this.fluttering) drawText(ctx, 'The streamers flutter...', 320, 140, { size: 20, align: 'center', color: '#c8e8ff', outline: '#08070d' });
    this.drawMarks(ctx);
  }

  arcAt(f, t) {
    return { x: f.x0 + (f.x1 - f.x0) * t, y: f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * f.peak };
  }

  ring(ctx, x, y, s, color, spin = 0) {
    const rx = Math.round(13 * s);
    const ry = Math.max(2, Math.round(5 * s * (0.6 + Math.abs(Math.sin(spin)) * 0.4)));
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  }

  peg(ctx, p, rings) {
    const s = ROWS[p.row].scale;
    const h = Math.round(34 * s);
    const y = ROWS[p.row].y;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(p.x - 8 * s, y + 4, 16 * s, 3);
    ctx.fillStyle = '#c89a5a'; ctx.fillRect(Math.round(p.x - 3 * s), y - h, Math.max(3, Math.round(6 * s)), h + 4);
    ctx.fillStyle = '#e8c080'; ctx.fillRect(Math.round(p.x - 3 * s), y - h, Math.max(1, Math.round(2 * s)), h + 4);
    // The bell on top.
    ctx.fillStyle = '#e8c040'; ctx.fillRect(Math.round(p.x - 4 * s), y - h - 6, Math.round(8 * s), 6);
    ctx.fillStyle = '#fae890'; ctx.fillRect(Math.round(p.x - 3 * s), y - h - 6, 2, 2);
    for (let k = 0; k < rings; k++) this.ring(ctx, p.x, y - k * 4, s, '#e2c68a');
    drawText(ctx, `${ROWS[p.row].value}`, p.x, y + 8, { size: 16, align: 'center', color: 'rgba(255,255,255,0.5)' });
  }

  paintGauge(ctx) {
    const x = 22;
    const top = 150;
    const h = 220;
    ctx.fillStyle = '#08070d'; ctx.fillRect(x - 2, top - 2, 24, h + 4);
    const bandCol = ['#3a5a3a', '#5a5a2a', '#6a3a2a'];
    for (let b = 0; b < 3; b++) {
      const lo = BANDS[b];
      const hi = b < 2 ? BANDS[b + 1] : 1;
      ctx.fillStyle = bandCol[b];
      ctx.fillRect(x, top + h - hi * h, 20, (hi - lo) * h);
    }
    ctx.fillStyle = '#2a2838'; ctx.fillRect(x, top + h - BANDS[0] * h, 20, BANDS[0] * h);
    const p = this.power ?? 0;
    ctx.fillStyle = '#ffe14d'; ctx.fillRect(x, Math.round(top + h - p * h) - 2, 20, 4);
    drawText(ctx, 'FAR', x + 26, top + 10, { size: 16, color: '#e8a890' });
    drawText(ctx, 'MID', x + 26, top + h * 0.45, { size: 16, color: '#e8e0a0' });
    drawText(ctx, 'NEAR', x + 26, top + h * 0.75, { size: 16, color: '#a8e0a0' });
  }
}
