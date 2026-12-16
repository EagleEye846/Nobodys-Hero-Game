import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig } from './moatGameKit.js';
import { look, heroLook } from './stallKit.js';
import { ContestRound } from './contestKit.js';

// (draft, 15 Dec 2026) ROUND ONE: RICE-CAKE POUNDING (the festival night's contest, fn_19; Bramble; scene 2.41). A great
// wooden mortar; Bramble with a mallet as tall as he is; the hero kneeling to turn the cake; the caller clapping time.
//   - On each CLAP: Z brings Bramble's mallet down. Then, before the next clap, any MOVE KEY turns the cake (the hero's
//     hand goes in, then out again). A pound on its clap plus a turn after it is a CLEAN PAIR: 1 point.
//   - The caller speeds up from a walk to a gallop: a clap every 0.95 s at the start, every 0.47 s by the end (46 s).
//   - THE JOKE AND THE RISK: pound while the hand is still in. No HP lost, but a yelp, the hero shakes his hand, and
//     Bramble apologises at the top of his voice, which costs the next two claps.
//   - THE TWIST: twice the caller lifts his hands and doesn't clap. Don't pound on the gap (it costs a point).
//   - Marks: GOOD from about half the claps; GREAT 60 clean pairs (of 64). Ves fans the cake and takes the credit.
// The timing window is wide (0.16 s either side of a clap; 0.06 is "on it", which only shows).

const LENGTH = 46;
const START = 1.0;
const SLOW = 0.95;
const FAST = 0.47;
const NEAR = 0.16;
const ON = 0.06;

// Every clap laid out in time; two of them are gaps (the caller's hands go up and stay up).
export function clapChart() {
  const claps = [];
  let t = START;
  while (t < LENGTH - 0.6) {
    const gap = SLOW - (SLOW - FAST) * Math.min(1, t / LENGTH);
    claps.push({ t, gap: false, every: gap });
    t += gap;
  }
  const holes = [Math.floor(claps.length * 0.38), Math.floor(claps.length * 0.72)];
  for (const i of holes) claps[i].gap = true;
  return claps;
}

export class RicePoundGame extends ContestRound {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'pound';
    this.round = 1;
    this.title = 'RICE-CAKE POUNDING';
    this.seconds = LENGTH;
    const real = clapChart().filter((c) => !c.gap).length;
    this.goodAt = Math.round(real * 0.5);
    this.greatAt = Math.min(60, real - 3);
    this.rules = ['On the clap: Z, the mallet. Then any arrow key: turn the cake.',
      "Hand out before the next clap! And if he doesn't clap... don't."];
    this.reset();
    this.open();
  }

  reset() {
    this.claps = clapChart().map((c) => ({ ...c, pounded: false, on: false, turned: false, judged: false, lost: false }));
    this.mallet = 0;
    this.handIn = 0;
    this.yelp = 0;
    this.lostLeft = 0;
    this.clapFlash = 0;
    this.pairs = 0;
    this.misses = 0;
    this.gapsHit = 0;
    this.yelps = 0;
    this.fan = 0;
    this.over = false;
    this.score = 0;
  }

  idleCount(dt) { this.clapFlash = Math.max(0, this.clapFlash - dt); }

  nextClap(now) { return this.claps.find((c) => c.t > now - NEAR && !c.judged); }

  step(dt, keys) {
    const now = this.playT;
    this.mallet = Math.max(0, this.mallet - dt);
    this.handIn = Math.max(0, this.handIn - dt);
    this.yelp = Math.max(0, this.yelp - dt);
    this.clapFlash = Math.max(0, this.clapFlash - dt);
    this.fan = Math.max(0, this.fan - dt);
    // The caller's claps (or his hands up on a gap).
    for (const c of this.claps) {
      if (c.sounded || now < c.t) continue;
      c.sounded = true;
      if (c.gap) { this.pop(320, 150, '...!', '#a8d0ee'); continue; }
      this.clapFlash = 0.12;
      sfx('clack');
      if (this.lostLeft > 0) { c.lost = true; this.lostLeft--; }
    }
    // Claps gone by: judged.
    for (const c of this.claps) {
      if (c.judged || now - c.t < NEAR) continue;
      if (c.gap) { c.judged = true; continue; }
      // A pound needs its turn before the next clap comes round.
      if (c.pounded && !c.turned && now - c.t < c.every - NEAR) continue;
      c.judged = true;
      if (c.pounded && c.turned && !c.lost) {
        this.pairs++;
        this.score = this.pairs;
        if (this.pairs % 10 === 0) { this.fan = 0.8; this.pop(460, 250, `${this.pairs}!`, '#ffe14d'); }
      } else if (!c.lost) this.misses++;
    }
    if (keys.wasPressed('confirm')) this.pound(now);
    if (['left', 'right', 'up', 'down'].some((k) => keys.wasPressed(k))) this.turn(now);
    if (now > LENGTH - 0.2) this.over = true;
  }

  pound(now) {
    if (this.yelp > 0) return;
    this.mallet = 0.16;
    if (this.handIn > 0) {
      // The hand was still in.
      this.handIn = 0;
      this.yelp = 1.0;
      this.yelps++;
      this.lostLeft = 2;
      sfx('hurt');
      this.pop(430, 270, 'YELP!', '#ff9a8a');
      this.pop(230, 220, 'SORRY!! SORRY!!', '#ffb070');
      return;
    }
    sfx('thud');
    let best = null;
    for (const c of this.claps) {
      if (c.judged || c.pounded) continue;
      const d = Math.abs(c.t - now);
      if (d <= NEAR && (!best || d < Math.abs(best.t - now))) best = c;
    }
    if (!best) return;
    if (best.gap) {
      best.judged = true;
      this.gapsHit++;
      this.pairs = Math.max(0, this.pairs - 1);
      this.score = this.pairs;
      sfx('gasp');
      this.pop(320, 200, "HE DIDN'T CLAP!", '#ff9a8a');
      return;
    }
    best.pounded = true;
    best.on = Math.abs(best.t - now) <= ON;
    if (best.on) this.pop(320, 300, 'ON IT!', '#ffe14d');
  }

  turn(now) {
    if (this.yelp > 0 || this.handIn > 0) return;
    const c = [...this.claps].reverse().find((k) => k.pounded && !k.turned && k.t <= now + 0.02);
    if (!c) return;
    // The hand goes in, then comes out in a moment (a bit quicker as the claps speed up).
    c.turned = true;
    this.handIn = Math.min(0.2, c.every * 0.3);
    sfx('squish');
  }

  judge() {
    return this.pairs >= this.greatAt ? 'great' : this.pairs >= this.goodAt ? 'good' : 'fine';
  }

  scoreLine() { return `${this.pairs} CLEAN PAIRS`; }
  hudLine() { return `PAIRS ${this.pairs}`; }

  // The bot: pounds on every clap (never a gap), turns at the half-beat.
  autoPlay(keys) {
    const now = this.playT;
    const due = this.claps.find((c) => !c.pounded && !c.gap && !c.judged && Math.abs(c.t - now) <= 0.012);
    if (due && this.handIn <= 0 && Math.random() < this.skill) keys.pressed.add('confirm');
    const toTurn = this.claps.find((c) => c.pounded && !c.turned && now >= c.t + c.every * 0.35);
    if (toTurn) keys.pressed.add('left');
  }

  // --- Drawing ---
  paintGame(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#0e1028'); sky.addColorStop(0.6, '#231a38'); sky.addColorStop(1, '#2e2230');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 480);
    drawBig(ctx, look('fns_backdrop_blossom'), 320, 250, 2);
    // The stage boards.
    ctx.fillStyle = '#4a3828'; ctx.fillRect(0, 300, 640, 180);
    for (let y = 300; y < 480; y += 14) { ctx.fillStyle = y % 28 ? '#56422f' : '#4e3b2a'; ctx.fillRect(0, y, 640, 13); }
    // The cup on its plinth, stage right, watching.
    drawBig(ctx, look('fns_cup'), 590, 330, 2);
    // The caller behind the mortar, clapping (or hands up on a gap).
    const caller = look('fnf_oni_bear');
    drawBig(ctx, caller, 320, 300, 3);
    const now = this.playT;
    const next = this.claps.find((c) => c.t >= now - 0.05);
    if (next && (this.mode === 'play' || this.mode === 'count')) {
      const until = next.t - now;
      if (next.gap && until < next.every) drawText(ctx, 'HANDS UP!', 320, 168, { size: 22, align: 'center', color: '#a8d0ee', outline: '#08070d' });
      else if (until < 0.9) {
        // A ring closing in on his hands as the clap comes.
        ctx.strokeStyle = 'rgba(255, 225, 77, 0.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(320, 268, 10 + Math.max(0, until) * 60, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (this.clapFlash > 0) {
      ctx.fillStyle = '#fff4c0'; ctx.beginPath(); ctx.arc(320, 268, 9, 0, Math.PI * 2); ctx.fill();
      drawText(ctx, 'CLAP!', 320, 196, { size: 24, align: 'center', color: '#ffe14d', outline: '#08070d' });
    }
    // The mortar, big.
    drawBig(ctx, look('fns_mortar'), 320, 430, 4);
    // Bramble on the left with the mallet: up, or down in the mortar.
    const bx = 200;
    drawBig(ctx, look('bramble_stand'), bx, 440, 3);
    ctx.save();
    ctx.translate(bx + 18, 380);
    ctx.rotate(this.mallet > 0 ? 1.35 : -0.35);
    ctx.fillStyle = '#c4aa80'; ctx.fillRect(-4, -120, 8, 120);
    ctx.fillStyle = '#8a6f52'; ctx.fillRect(-20, -150, 40, 34);
    ctx.fillStyle = '#a68a6a'; ctx.fillRect(-20, -150, 40, 6);
    ctx.restore();
    // The hero kneeling on the right; his hand reaches in when it's turning time.
    const hx = 450;
    drawBig(ctx, heroLook('left', 0), hx, 450, 3);
    if (this.handIn > 0) { ctx.fillStyle = '#f0e0d0'; ctx.fillRect(360, 334, hx - 380, 10); }
    if (this.yelp > 0) drawText(ctx, '!!', hx, 330 + Math.sin(this.yelp * 30) * 3, { size: 30, align: 'center', color: '#ff9a8a', outline: '#08070d' });
    // Ves, fanning the cake, taking the credit.
    drawBig(ctx, look('vesper_stand'), 540, 470, 3);
    if (this.fan > 0) drawText(ctx, '*fans*', 540, 380, { size: 20, align: 'center', color: '#f2b6ca', outline: '#08070d' });
    drawText(ctx, `${this.goodAt} / ${this.greatAt}`, 420, 452, { size: 18, align: 'center', color: '#c8c4d8', outline: '#08070d' });
  }
}
