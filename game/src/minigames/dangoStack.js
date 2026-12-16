import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand, clamp } from './moatGameKit.js';
import { look } from './stallKit.js';
import { DayGame, duskSky } from './dayKit.js';

// (draft, 16 Dec 2026) DANGO STACK (ww_4, the dango stall on the south grass). 25 seconds. A skewer slides along the
// counter (LEFT/RIGHT); dumplings drop from the awning in three colours. Skewer them in the stall's order, PINK, WHITE,
// GREEN (the tri-colour, shown on the board). A right one is 1; a full stick of three is 3 more and the cook takes it
// off and hands you a fresh one. A wrong colour knocks the stick clean off (the stack resets), and Z flicks the
// skewer's tip to shake off the top dumpling on purpose (a short cooldown). A sticky one (honey glaze, a shine) is
// worth double. Marks 14 / 24 / 34.
const COLORS = ['#f4a0c0', '#f4f0e4', '#8cc860'];
const SKEWER_Y = 400;

export class DangoStackGame extends DayGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'dango';
    this.title = 'DANGO STACK';
    this.host = 'c7_prize_stall';
    this.marks = [14, 24, 34];
    this.seconds = 25;
    this.rules = ['LEFT/RIGHT: slide the skewer. Z: shake off the top one.', 'Pink, white, green, in that order. A full stick is +3.'];
    this.reset();
    this.open();
  }

  reset() {
    this.x = 320; this.stack = []; this.drops = []; this.next = 0.4; this.cool = 0; this.done = 0; this.sticks = 0;
  }

  step(dt, keys) {
    const move = (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
    this.x = clamp(this.x + move * 250 * dt, 50, 590);
    this.cool -= dt;
    if (keys.wasPressed('confirm') && this.cool <= 0 && this.stack.length) { this.stack.pop(); this.cool = 0.5; sfx('twig'); }
    this.next -= dt;
    if (this.next <= 0) {
      this.next = rand(0.42, 0.6);
      const need = this.stack.length % 3;
      const c = Math.random() < 0.5 ? need : Math.floor(Math.random() * 3);
      this.drops.push({ x: rand(70, 570), y: 70, c, v: rand(120, 150), glaze: Math.random() < 0.12 });
    }
    for (const d of this.drops) d.y += d.v * dt;
    for (const d of this.drops) {
      const top = SKEWER_Y - 6 - this.stack.length * 14;
      if (d.y >= top - 6 && Math.abs(d.x - this.x) < 22) { d.caught = true; this.take(d); }
      else if (d.y > 440) d.gone = true;
    }
    this.drops = this.drops.filter((d) => !d.caught && !d.gone);
  }

  take(d) {
    if (d.c === this.stack.length % 3) {
      this.stack.push(d.c);
      const pts = d.glaze ? 2 : 1;
      this.score += pts;
      this.pop(this.x, SKEWER_Y - 60, `+${pts}`, '#ffffff');
      sfx('pickup');
      if (this.stack.length % 3 === 0) {
        this.score += 3; this.sticks++;
        this.pop(this.x, SKEWER_Y - 90, 'STICK! +3', '#ffd24a');
        sfx('ping');
        this.stack = [];
      }
    } else {
      this.stack = [];
      this.pop(this.x, SKEWER_Y - 60, 'OFF!', '#ff8a8a');
      sfx('thud');
    }
  }

  autoPlay(keys) {
    const need = this.stack.length % 3;
    const top = SKEWER_Y - 6 - this.stack.length * 14;
    let best = null;
    for (const d of this.drops) {
      if (d.c !== need || d.y > top - 6) continue;
      const t = (top - 6 - d.y) / d.v;
      if (Math.abs(d.x - this.x) / 250 > t + 0.05) continue;
      if (!best || t < best.t) best = { x: d.x, t };
    }
    if (!best) return;
    if (best.x > this.x + 5) keys.down.add('right'); else if (best.x < this.x - 5) keys.down.add('left');
  }

  paintGame(ctx) {
    duskSky(ctx, '#e88a78', '#f6c89a', '#5a3a2c', 420);
    ctx.fillStyle = '#7a2620'; ctx.fillRect(0, 0, 640, 60);
    ctx.fillStyle = '#a8382a'; for (let x = 0; x < 640; x += 40) ctx.fillRect(x, 54, 24, 14);
    ctx.fillStyle = '#2a1812'; ctx.fillRect(0, 420, 640, 14);
    // The tri-colour board.
    for (let i = 0; i < 3; i++) { ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(560, 108 + i * 28, 10, 0, 6.3); ctx.fill(); }
    drawText(ctx, 'ORDER', 560, 76, { size: 16, align: 'center', color: '#fff', outline: '#08070d' });
    for (const d of this.drops) this.ball(ctx, d.x, d.y, d.c, d.glaze);
    const x = Math.round(this.x);
    ctx.fillStyle = '#c8a46a'; ctx.fillRect(x - 2, SKEWER_Y - 70, 4, 76);
    this.stack.forEach((c, i) => this.ball(ctx, x, SKEWER_Y - 6 - i * 14, c, false));
    drawBig(ctx, look('c7f_townswoman'), 60, 470, 3);
    drawText(ctx, `STICKS ${this.sticks}`, 180, 448, { size: 22, color: '#fff', outline: '#08070d' });
    this.drawMarks(ctx);
  }

  ball(ctx, x, y, c, glaze) {
    ctx.fillStyle = '#00000030'; ctx.beginPath(); ctx.arc(x + 1, y + 2, 11, 0, 6.3); ctx.fill();
    ctx.fillStyle = COLORS[c]; ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#ffffff90'; ctx.fillRect(x - 5, y - 6, 4, 3);
    if (glaze) { ctx.fillStyle = '#e8a030'; ctx.fillRect(x - 6, y + 1, 12, 4); }
  }
}
