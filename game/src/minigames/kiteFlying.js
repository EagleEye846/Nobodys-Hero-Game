import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand, clamp } from './moatGameKit.js';
import { look, heroLook } from './stallKit.js';
import { DayGame, duskSky } from './dayKit.js';

// (draft, 16 Dec 2026) KITE FLYING (ww_8, the festival ground; a kid with a carp kite). 25 seconds. The kite is steered
// with LEFT/RIGHT and lifted by HOLDING Z (it sinks when you let go). A glowing ring of warm air drifts about the sky:
// every half second the kite is inside it is a point (3 in its bright middle). A gust shoves the kite (a streamer
// flutters 1 second first). Fly low into the ground and the kite bumps, a half-second stall. Marks 26 / 38 / 50.
const GROUND = 400;

export class KiteFlyingGame extends DayGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'kites';
    this.title = 'KITE FLYING';
    this.host = 'c7_petal_kid';
    this.marks = [26, 38, 50];
    this.seconds = 25;
    this.rules = ['LEFT/RIGHT steer. HOLD Z to climb, let go to sink.', 'Stay in the glowing ring. Gusts shove: watch the streamer.'];
    this.reset();
    this.open();
  }

  reset() {
    this.kx = 200; this.ky = 260; this.vy = 0; this.tick = 0; this.stall = 0;
    this.gust = { warn: 0, push: 0, side: 1, next: rand(3, 5) };
  }

  ring() {
    const t = this.playT;
    return { x: 320 + Math.sin(t * 0.7) * 190, y: 230 + Math.sin(t * 1.1 + 1) * 90, r: 58 };
  }

  step(dt, keys) {
    const g = this.gust;
    if (this.stall > 0) this.stall -= dt;
    const move = this.stall > 0 ? 0 : (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
    this.kx = clamp(this.kx + move * 190 * dt + g.push * dt, 40, 600);
    const up = this.stall <= 0 && keys.isDown('confirm');
    this.vy += (up ? -520 : 300) * dt;
    this.vy = clamp(this.vy, -170, 150);
    this.ky += this.vy * dt;
    if (this.ky > GROUND - 20) { this.ky = GROUND - 20; this.vy = 0; if (this.stall <= 0) { this.stall = 0.5; sfx('thud'); } }
    this.ky = Math.max(70, this.ky);
    g.next -= dt;
    if (g.next <= 0 && g.warn <= 0 && g.push === 0) { g.warn = 1; g.side = Math.random() < 0.5 ? -1 : 1; g.next = rand(4, 6); }
    if (g.warn > 0) { g.warn -= dt; if (g.warn <= 0) { g.push = g.side * 190; g.len = 0.6; sfx('zephyr'); } }
    else if (g.push) { g.len -= dt; if (g.len <= 0) g.push = 0; }
    this.tick += dt;
    if (this.tick >= 0.5) {
      this.tick -= 0.5;
      const r = this.ring();
      const d = Math.hypot(this.kx - r.x, this.ky - r.y);
      if (d < r.r) { const p = d < r.r * 0.4 ? 3 : 1; this.score += p; this.pop(this.kx, this.ky - 24, `+${p}`, p === 3 ? '#ffd24a' : '#fff'); sfx('pickup'); }
    }
  }

  autoPlay(keys) {
    const r = this.ring();
    if (r.x > this.kx + 8) keys.down.add('right'); else if (r.x < this.kx - 8) keys.down.add('left');
    const want = r.y + this.vy * 0.25;
    if (this.ky > want) keys.down.add('confirm');
  }

  paintGame(ctx) {
    duskSky(ctx, '#6a9ad8', '#f6d6b8', '#58783c', GROUND);
    ctx.fillStyle = '#ffffff60';
    for (const [x, y] of [[90, 120], [300, 80], [500, 140]]) { ctx.fillRect(x, y, 90, 12); ctx.fillRect(x + 14, y - 8, 56, 10); }
    const r = this.ring();
    for (let i = 3; i >= 0; i--) { ctx.fillStyle = `rgba(255,214,120,${0.1 + 0.07 * (3 - i)})`; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.4 + i * 0.2), 0, 6.3); ctx.fill(); }
    ctx.strokeStyle = '#ffe8a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.3); ctx.stroke();
    // The string down to the kid.
    const kidX = 60;
    ctx.strokeStyle = '#f0e8d8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(kidX + 20, GROUND - 40); ctx.quadraticCurveTo((kidX + this.kx) / 2, (GROUND + this.ky) / 2 + 40, this.kx, this.ky); ctx.stroke();
    drawBig(ctx, look('c7f_petal_kid_tanuki'), kidX, GROUND + 14, 3);
    // The kite: a little carp, diamond body and a wagging tail.
    const x = Math.round(this.kx); const y = Math.round(this.ky);
    ctx.fillStyle = this.stall > 0 ? '#c8c0b0' : '#e8503a';
    ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + 16, y); ctx.lineTo(x, y + 18); ctx.lineTo(x - 16, y); ctx.fill();
    ctx.fillStyle = '#ffd0b0'; ctx.fillRect(x - 3, y - 6, 6, 6);
    ctx.fillStyle = '#e8503a';
    for (let i = 1; i < 6; i++) ctx.fillRect(x - 4 + Math.round(Math.sin(this.time * 6 + i) * 4), y + 18 + i * 6, 6 - Math.floor(i / 2), 5);
    // The gust's streamer on the pole.
    const g = this.gust;
    ctx.fillStyle = '#a8382a'; ctx.fillRect(590, GROUND - 90, 4, 90);
    ctx.fillStyle = '#ffd24a';
    const flutter = g.warn > 0 ? Math.sin(this.time * 30) * 6 : 0;
    ctx.fillRect(594 - (g.warn > 0 ? 0 : 0), GROUND - 88 + flutter, 26 * (g.warn > 0 ? 1 : 0.4), 6);
    if (g.warn > 0) drawText(ctx, g.side > 0 ? 'GUST >' : '< GUST', 540, GROUND - 120, { size: 20, align: 'center', color: '#fff', outline: '#08070d' });
    const me = heroLook('up', Math.floor(this.time * 6));
    drawBig(ctx, me, 150, GROUND + 14, 3);
    this.drawMarks(ctx);
  }
}
