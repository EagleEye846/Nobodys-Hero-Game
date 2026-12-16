import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { rand } from './moatGameKit.js';
import { DayGame } from './dayKit.js';

// (draft, 16 Dec 2026) PAPER BOATS (ww_4, the canal; the boat kid at the west bank). 25 seconds, side view. Your folded
// boat rides the canal's current. UP and DOWN hop it between three lanes; things drift in from the right: a floating
// lantern +1 (a gold one +3), a clump of reeds (-1 and a half-second stall), and a carp: a ring of ripples shows its
// lane a moment before it leaps (-2 if you're in it). Z tucks the boat low for a quick skim (short cooldown): a
// tucked boat slides under a leaping carp and takes reeds with no stall. Marks 12 / 20 / 28.
const LANES = [196, 270, 344];

export class PaperBoatsGame extends DayGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'boats';
    this.title = 'PAPER BOATS';
    this.host = 'c7_petal_kid';
    this.marks = [12, 20, 28];
    this.seconds = 25;
    this.rules = ['UP/DOWN hop lanes. Z: tuck low (skims carp and reeds).', 'Lanterns +1, gold +3. Reeds -1. Ripples mean a carp.'];
    this.reset();
    this.open();
  }

  reset() {
    this.lane = 1; this.y = LANES[1]; this.items = []; this.next = 0.5; this.tuck = 0; this.cool = 0; this.stall = 0; this.goldAt = [5, 12, 19];
  }

  step(dt, keys) {
    if (this.stall > 0) this.stall -= dt;
    if (this.stall <= 0) {
      if (keys.wasPressed('up') && this.lane > 0) { this.lane--; sfx('move'); }
      if (keys.wasPressed('down') && this.lane < 2) { this.lane++; sfx('move'); }
    }
    this.y += (LANES[this.lane] - this.y) * Math.min(1, dt * 14);
    this.cool -= dt;
    if (this.tuck > 0) this.tuck -= dt;
    if (keys.wasPressed('confirm') && this.cool <= 0) { this.tuck = 0.35; this.cool = 0.9; sfx('sidestep'); }
    this.next -= dt;
    const t = this.playT;
    if (this.next <= 0) {
      this.next = rand(0.5, 0.75);
      const lane = Math.floor(Math.random() * 3);
      const r = Math.random();
      if (r < 0.5) this.items.push({ k: 'lantern', lane, x: 680 });
      else if (r < 0.75) this.items.push({ k: 'reeds', lane, x: 680 });
      else this.items.push({ k: 'carp', lane, x: 520 + rand(0, 40), warn: 1.0 });
    }
    if (this.goldAt.length && t >= this.goldAt[0]) { this.goldAt.shift(); this.items.push({ k: 'gold', lane: Math.floor(Math.random() * 3), x: 680 }); }
    for (const i of this.items) {
      if (i.k === 'carp') {
        i.warn -= dt;
        if (i.warn <= 0) { i.leap = (i.leap ?? 0) + dt; if (i.leap > 0.45) i.done = true; }
        if (i.warn <= 0 && i.leap < 0.45 && !i.hit && i.lane === this.lane && this.tuck <= 0 && !this.stall) { i.hit = true; this.hurt(-2, 'SPLASH! -2'); }
      } else {
        i.x -= 150 * dt;
        if (!i.hit && Math.abs(i.x - 150) < 24 && i.lane === this.lane) {
          i.hit = true; i.done = true;
          if (i.k === 'reeds') { if (this.tuck <= 0) { this.hurt(-1, 'REEDS -1'); this.stall = 0.5; } }
          else { const p = i.k === 'gold' ? 3 : 1; this.score += p; this.pop(150, this.y - 30, `+${p}`, i.k === 'gold' ? '#ffd24a' : '#fff'); sfx(i.k === 'gold' ? 'ping' : 'pickup'); }
        }
        if (i.x < -30) i.done = true;
      }
    }
    this.items = this.items.filter((i) => !i.done);
  }

  hurt(n, text) { this.score = Math.max(0, this.score + n); this.pop(150, this.y - 30, text, '#ff8a8a'); sfx('thud'); }

  autoPlay(keys) {
    const danger = (l) => this.items.some((i) => (i.k === 'reeds' && i.lane === l && i.x < 330 && i.x > 120) || (i.k === 'carp' && i.lane === l && i.warn < 0.5 && i.leap === undefined));
    const prize = (l) => this.items.some((i) => (i.k === 'lantern' || i.k === 'gold') && i.lane === l && i.x > 160 && i.x < 420);
    const score = (l) => (danger(l) ? -9 : 0) + (prize(l) ? 3 : 0) - Math.abs(l - this.lane) * 0.4;
    let best = this.lane;
    for (let l = 0; l < 3; l++) if (score(l) > score(best)) best = l;
    if (best < this.lane) keys.pressed.add('up'); else if (best > this.lane) keys.pressed.add('down');
  }

  paintGame(ctx) {
    ctx.fillStyle = '#f0b890'; ctx.fillRect(0, 0, 640, 140);
    ctx.fillStyle = '#7a2620'; for (let x = 0; x < 640; x += 64) { ctx.fillRect(x, 120, 60, 26); ctx.fillStyle = '#a8382a'; ctx.fillRect(x, 120, 60, 6); ctx.fillStyle = '#7a2620'; }
    const w = ctx.createLinearGradient(0, 146, 0, 420); w.addColorStop(0, '#4a88a8'); w.addColorStop(1, '#2e5a78');
    ctx.fillStyle = w; ctx.fillRect(0, 146, 640, 280);
    ctx.fillStyle = '#ffffff30';
    for (let i = 0; i < 18; i++) ctx.fillRect(((i * 97 - this.time * 90) % 700 + 700) % 700 - 30, 170 + (i * 37) % 240, 22, 2);
    ctx.fillStyle = '#6a4a38'; ctx.fillRect(0, 426, 640, 54);
    for (const i of this.items) {
      const y = LANES[i.lane];
      if (i.k === 'carp') {
        if (i.warn > 0) { ctx.strokeStyle = '#ffffffa0'; ctx.lineWidth = 2; const r = 8 + (1 - i.warn) * 22; ctx.beginPath(); ctx.ellipse(i.x, y, r, r * 0.4, 0, 0, 6.3); ctx.stroke(); }
        else { const u = i.leap / 0.45; const yy = y - Math.sin(u * Math.PI) * 52; ctx.fillStyle = '#e8503a'; ctx.beginPath(); ctx.ellipse(i.x, yy, 26, 10, -0.3, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(i.x + 14, yy - 4, 4, 4); }
      } else if (i.k === 'reeds') {
        ctx.fillStyle = '#4a7a38'; for (let r = 0; r < 5; r++) ctx.fillRect(i.x - 12 + r * 6, y - 22 + (r % 2) * 5, 3, 26);
      } else {
        ctx.fillStyle = i.k === 'gold' ? '#ffd24a' : '#e8503a'; ctx.fillRect(i.x - 9, y - 12, 18, 14);
        ctx.fillStyle = '#fff8d0'; ctx.fillRect(i.x - 4, y - 8, 8, 6);
        ctx.fillStyle = '#2a1812'; ctx.fillRect(i.x - 10, y + 2, 20, 3);
      }
    }
    // The boat: a folded paper hull and sail.
    const x = 150; const y = Math.round(this.y) + (this.tuck > 0 ? 6 : 0);
    ctx.fillStyle = '#00000030'; ctx.fillRect(x - 24, y + 8, 48, 5);
    ctx.fillStyle = this.stall > 0 ? '#c8c0b0' : '#f6f0e0';
    ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x + 26, y); ctx.lineTo(x + 16, y + 10); ctx.lineTo(x - 16, y + 10); ctx.fill();
    if (this.tuck <= 0) { ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x - 2, y - 28); ctx.lineTo(x + 16, y); ctx.fill(); }
    ctx.fillStyle = '#d8d0c0'; ctx.fillRect(x - 16, y + 6, 32, 2);
    drawText(ctx, this.cool > 0 ? 'tucking...' : 'Z ready', 90, 448, { size: 18, color: '#c8c4d8', outline: '#08070d' });
    this.drawMarks(ctx);
  }
}
