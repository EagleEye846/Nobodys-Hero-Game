import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig } from './moatGameKit.js';
import { look, heroLook } from './stallKit.js';
import { ContestRound } from './contestKit.js';

// (draft, 15 Dec 2026) ROUND THREE: THE QUIET ROUND (the festival night's contest, fn_21; the hero; scene 2.43). The stage
// side-on. The hero with a brim-full bowl of tea; a table at the far side; the cup at the edge on its plinth, innocent.
//   - Walk across with LEFT and RIGHT. The tea slops with every change of speed, so smooth is dry. HOLD Z to stop and
//     steady the bowl with both hands.
//   - THE CUP CHEATS. Three times it rocks its plinth and a ripple runs along the boards toward you. It always gives itself
//     away first: it looks at the ceiling and whistles. Steady the bowl as the ripple passes under you. The third time
//     it "coughs" twice (two ripples).
//   - Score: tea left, and a little for time. The crowd gasps and claps on every ripple you ride out (a crowd point each:
//     this round moves the crowd most).
//   - GREAT: nine-tenths of the tea, inside 40 seconds. GOOD: across with three-fifths of it. Out of time at 60 s.

const FROM = 90;
const TO = 548;
const VMAX = 15;
const ACCEL = 15;
const BRAKE = 30;
const SPRING = 30;
const DAMP = 2.4;
const GAIN = 0.3;
const SPILL_AT = 0.42;
const RIPPLE_SPEED = 250;
const CUP_X = 618;
// When the cup gives itself away (the ripple comes 1.3 s later), and what it does.
const CHEATS = [{ t: 7, n: 1 }, { t: 16, n: 1 }, { t: 25, n: 2 }];
const TELL = 1.3;

export class QuietRoundGame extends ContestRound {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'quiet';
    this.round = 3;
    this.title = 'THE QUIET ROUND';
    this.seconds = 60;
    this.rules = ['LEFT / RIGHT: walk the tea across. Smooth is dry.',
      'HOLD Z: stop and steady it. Watch the cup. It whistles first.'];
    this.reset();
    this.open();
  }

  reset() {
    this.x = FROM;
    this.v = 0;
    this.phi = 0;
    this.dphi = 0;
    this.tea = 100;
    this.ripples = [];
    this.cheats = CHEATS.map((c) => ({ ...c, told: false, sent: 0 }));
    this.ridden = 0;
    this.hit = 0;
    this.steady = false;
    this.arrived = false;
    this.arriveT = 0;
    this.walkT = 0;
    this.over = false;
    this.score = 0;
    this.crowdBonus = 0;
    this.spillPop = 0;
  }

  get telling() {
    const now = this.playT;
    return this.cheats.some((c) => now >= c.t - TELL && now < c.t + (c.n - 1) * 0.6);
  }

  step(dt, keys) {
    const now = this.playT;
    if (this.arrived) { this.arriveT += dt; if (this.arriveT > 0.8) this.over = true; return; }
    const hold = keys.isDown('confirm');
    const dir = hold ? 0 : (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
    const before = this.v;
    if (dir) this.v += Math.sign(dir * VMAX - this.v) * Math.min(Math.abs(dir * VMAX - this.v), ACCEL * dt);
    else this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), (hold ? BRAKE : ACCEL) * dt);
    const acc = (this.v - before) / dt;
    this.x += this.v * dt;
    this.x = Math.max(FROM - 20, this.x);
    if (Math.abs(this.v) > 1) this.walkT += dt;
    this.steady = hold && Math.abs(this.v) < 4;
    // The tea: a spring that every change of speed sets going; steady hands damp it hard.
    const damp = this.steady ? DAMP * 4 : DAMP;
    this.dphi += (-SPRING * this.phi - damp * this.dphi - acc * GAIN) * dt;
    this.phi += this.dphi * dt;
    if (Math.abs(this.phi) > SPILL_AT) {
      const lost = (Math.abs(this.phi) - SPILL_AT) * 60 * dt;
      this.tea = Math.max(0, this.tea - lost);
      this.spillPop -= dt;
      if (this.spillPop <= 0) { this.spillPop = 0.5; this.pop(this.x + 16, 250, 'slop', '#a8d0ee'); sfx('splash'); }
    }
    // The cup: looks up, whistles, rocks its plinth.
    for (const c of this.cheats) {
      if (!c.told && now >= c.t - TELL) { c.told = true; sfx('whistle'); }
      if (c.sent < c.n && now >= c.t + c.sent * 0.6) {
        c.sent++;
        this.ripples.push({ x: CUP_X, passed: false });
        sfx(c.n > 1 ? 'cough' : 'thud');
        if (c.n > 1 && c.sent === 1) this.pop(CUP_X, 230, '*cough*', '#e0b43a');
      }
    }
    for (const rp of this.ripples) {
      rp.x -= RIPPLE_SPEED * dt;
      if (!rp.passed && rp.x <= this.x) {
        rp.passed = true;
        if (this.steady) {
          this.ridden++;
          this.crowdBonus = this.ridden;
          sfx('crowdCheer');
          this.pop(this.x, 200, 'STEADY! (the crowd claps)', '#8fe08a');
        } else {
          this.hit++;
          this.dphi += 8 * (Math.random() < 0.5 ? -1 : 1);
          sfx('gasp');
          this.pop(this.x, 200, 'WOBBLE!', '#ff9a8a');
        }
      }
    }
    this.ripples = this.ripples.filter((rp) => rp.x > -40);
    if (this.x >= TO) { this.arrived = true; this.v = 0; sfx('clink'); this.pop(TO + 20, 220, 'SET DOWN', '#ffe14d'); }
    this.score = this.points();
  }

  points() {
    const time = this.arrived ? Math.max(0, Math.round((45 - this.playT) / 2)) : 0;
    return Math.round(this.tea) + time;
  }

  judge() {
    const t = this.playT;
    if (this.arrived && this.tea >= 90 && t <= 40) return 'great';
    if (this.arrived && this.tea >= 60) return 'good';
    return 'fine';
  }

  scoreLine() { return this.arrived ? `${Math.round(this.tea)}% OF THE TEA, ${Math.round(this.playT)} S` : `${Math.round(this.tea)}% OF THE TEA, NOT ACROSS`; }
  hudLine() { return `TEA ${Math.round(this.tea)}%`; }

  // The bot: walks steadily; when the cup whistles or a ripple is near, stops and steadies until it's past.
  autoPlay(keys) {
    const near = this.ripples.some((rp) => !rp.passed && rp.x - this.x < 150);
    const coming = this.cheats.some((c) => this.playT >= c.t - 0.4 && c.sent < c.n);
    if ((near || coming) && Math.random() < this.skill + 0.02) keys.down.add('confirm');
    else keys.down.add('right');
  }

  // --- Drawing ---
  paintGame(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#0e1430'); sky.addColorStop(1, '#2a2840');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 480);
    drawBig(ctx, look('fns_backdrop_pond'), 320, 290, 2);
    // The boards, side-on: a long plank floor, the ripples running along it.
    const floor = 330;
    ctx.fillStyle = '#56422f'; ctx.fillRect(0, floor, 640, 24);
    ctx.fillStyle = '#6f563f'; ctx.fillRect(0, floor, 640, 3);
    for (let x = 0; x < 640; x += 40) { ctx.fillStyle = '#3a2c24'; ctx.fillRect(x, floor + 3, 1, 21); }
    ctx.fillStyle = '#2e221c'; ctx.fillRect(0, floor + 24, 640, 126);
    // The crowd's heads along the bottom; they lean in on a ripple.
    const lean = this.ripples.some((rp) => !rp.passed) ? 4 : 0;
    for (let k = 0; k < 3; k++) drawBig(ctx, look(k % 2 ? 'fns_crowd_b' : 'fns_crowd'), 100 + k * 240, 480 - lean, 2);
    for (const rp of this.ripples) {
      if (rp.passed && rp.x < this.x - 60) continue;
      ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
      for (let k = -2; k <= 2; k++) ctx.fillRect(rp.x + k * 8, floor - 3 + Math.abs(k), 6, 3);
    }
    // The table at the far side.
    drawBig(ctx, look('fns_tea_table'), TO + 26, floor + 2, 3);
    // The cup at the edge: looking at the ceiling, whistling, rocking.
    const telling = this.telling;
    const rock = this.cheats.some((c) => this.playT >= c.t && this.playT < c.t + c.n * 0.6) ? Math.sin(this.playT * 30) * 3 : 0;
    drawBig(ctx, look('fns_cup'), CUP_X + rock, floor + 2, 2);
    if (telling) {
      drawText(ctx, '~ fweet ~', CUP_X - 4, 200, { size: 22, align: 'center', color: '#e0b43a', outline: '#08070d' });
      drawText(ctx, '(looking at the ceiling)', CUP_X - 40, 176, { size: 16, align: 'center', color: '#c8c4d8', outline: '#08070d' });
    }
    // The hero and his bowl, the tea's surface tilting.
    const step = Math.floor(this.walkT * 6) % 4;
    drawBig(ctx, heroLook(this.v < -1 ? 'left' : 'right', Math.abs(this.v) > 1 ? step : 0), this.x, floor + 2, 3);
    const bx = this.x + 18;
    const by = floor - 50;
    ctx.fillStyle = '#3a5a4a'; ctx.beginPath(); ctx.ellipse(bx, by, 16, 8, 0, 0, Math.PI); ctx.fill();
    ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.max(-0.6, Math.min(0.6, this.phi)));
    ctx.fillStyle = '#a8903a'; ctx.fillRect(-14, -2, 28, 3);
    ctx.restore();
    if (this.steady) drawText(ctx, 'steady...', bx, by - 34, { size: 18, align: 'center', color: '#8fe08a', outline: '#08070d' });
    // A tea gauge.
    ctx.fillStyle = 'rgba(8, 7, 13, 0.7)'; ctx.fillRect(470, 400, 150, 18);
    ctx.fillStyle = this.tea >= 90 ? '#8fe08a' : this.tea >= 60 ? '#ffe14d' : '#ff9a8a'; ctx.fillRect(472, 402, (this.tea / 100) * 146, 14);
    drawText(ctx, 'TEA', 470, 380, { size: 18, color: '#e8e4f4', outline: '#08070d' });
  }
}
