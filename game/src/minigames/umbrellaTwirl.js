import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig } from './moatGameKit.js';
import { look } from './stallKit.js';
import { ContestRound } from './contestKit.js';

// (draft, 15 Dec 2026) ROUND TWO: THE UMBRELLA TWIRL (the festival night's contest, fn_20; Ves; scene 2.42). Ves, her
// umbrella open and spinning, a thing rolling round on top of it. She is looking at her nails.
//   - The thing circles with the spin and creeps out toward the edge. LEFT and RIGHT tip the umbrella: tip AWAY from
//     the side the thing is on and it rolls back toward the middle (tipping toward it sends it out). A tip does most
//     when the thing is out at the left or right, least at the front or back.
//   - Z flicks the spin. The spin slowly dies; too little and the thing stops being carried and slides off; too much
//     and it flies outward.
//   - Three things, 15 seconds each: a BALL (easy), a CUP (slides faster, and tips over if the spin gets low), then the
//     GOLDFISH BOWL with the Duchess in it (heavy: a flick does less; the water slops, and she swims against the spin,
//     which pulls it off line). A thing that goes over the edge is gone till the next one.
//   - STYLE: three seconds with no key pressed and the thing still on, Ves yawns. Each yawn is 4 points. The fewest
//     touches is exactly how she'd do it.
//   - Score: a point a second the thing is up, plus the yawns. GREAT: all three kept up and four yawns. GOOD: 30.

const SLOT = 15;
const THINGS = [
  { name: 'ball', drift: 0.07, decay: 0.1, flick: 0.38, centrifugal: 0.16 },
  { name: 'cup', drift: 0.1, decay: 0.12, flick: 0.38, centrifugal: 0.18, tips: 0.35 },
  { name: 'bowl', drift: 0.08, decay: 0.07, flick: 0.24, centrifugal: 0.16, duchess: true },
];
const TIP = 0.95;
const YAWN = 3;
const CX = 320;
const CY = 250;
const RX = 136;
const RY = 46;

export class UmbrellaTwirlGame extends ContestRound {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'twirl';
    this.round = 2;
    this.title = 'THE UMBRELLA TWIRL';
    this.seconds = SLOT * 3;
    this.rules = ['LEFT / RIGHT tip the umbrella: tip AWAY from the side it rolls to.',
      'Z flicks the spin (not too much). Leave it alone and Ves yawns.'];
    this.reset();
    this.open();
  }

  reset() {
    this.slot = -1;
    this.kept = 0;
    this.dropped = 0;
    this.yawns = 0;
    this.secondsUp = 0;
    this.yawnT = 0;
    this.tilt = 0;
    this.ribs = 0;
    this.over = false;
    this.score = 0;
    this.newThing(0);
  }

  newThing(i) {
    this.slot = i;
    this.thing = { ...THINGS[i], r: 0.12, th: Math.random() * Math.PI * 2, s: 1.0, low: 0, on: true, slop: 0, fell: 0 };
    this.yawnT = 0;
  }

  step(dt, keys) {
    const now = this.playT;
    const slot = Math.min(2, Math.floor(now / SLOT));
    if (slot !== this.slot) {
      if (this.thing.on) this.kept++;
      this.newThing(slot);
      sfx('twirl');
      this.pop(CX, 90, ['', 'NOW A CUP!', 'NOW, THE BOWL!'][slot], '#ffe14d');
    }
    const t = this.thing;
    const left = keys.isDown('left');
    const right = keys.isDown('right');
    const flick = keys.wasPressed('confirm');
    const touched = left || right || flick;
    this.tilt += ((left ? -1 : right ? 1 : 0) - this.tilt) * Math.min(1, dt * 10);
    if (!t.on) {
      t.fell += dt;
      this.ribs += dt * 2;
      if (now >= this.seconds - 0.05) this.finish();
      return;
    }
    if (flick) { t.s = Math.min(1.7, t.s + t.flick); sfx('umbrella'); }
    t.s = Math.max(0, t.s - t.decay * dt);
    // Round it goes with the spin (the Duchess swims against it).
    const w = 2.4 * t.s * (t.duchess ? 0.75 : 1);
    t.th += w * dt;
    this.ribs += w * dt;
    // Out it creeps: drift, the spin flinging it, the slop; too little spin and it isn't held at all.
    let dr = t.drift + t.centrifugal * t.s * t.s;
    if (t.s < 0.45) dr += (0.45 - t.s) * 0.9;
    if (t.duchess) dr += Math.sin(now * 1.7) * 0.14 + Math.sin(now * 5.3) * 0.04;
    // The tip: away from its side brings it in.
    dr += this.tilt * Math.cos(t.th) * TIP;
    t.r = Math.max(0.03, t.r + dr * dt);
    // The cup tips over if the spin gets too low for a second.
    if (t.tips) { t.low = t.s < t.tips ? t.low + dt : 0; if (t.low > 1) this.drop('IT TIPPED!'); }
    if (t.r >= 1) this.drop('OVER THE EDGE!');
    if (!t.on) return;
    this.secondsUp += dt;
    // Ves's style: no hands.
    if (touched) this.yawnT = 0;
    else {
      this.yawnT += dt;
      if (this.yawnT >= YAWN) {
        this.yawnT = 0;
        this.yawns++;
        sfx('breath');
        this.pop(CX, 330, '*yawn* +4', '#f2b6ca');
      }
    }
    this.score = Math.floor(this.secondsUp) + this.yawns * 4;
    if (now >= this.seconds - 0.05) this.finish();
  }

  drop(why) {
    this.thing.on = false;
    this.dropped++;
    sfx('thud');
    this.pop(CX, 120, why, '#ff9a8a');
  }

  finish() {
    if (this.over) return;
    if (this.thing.on) this.kept++;
    this.over = true;
  }

  judge() {
    if (this.kept >= 3 && this.yawns >= 4) return 'great';
    return this.score >= 30 ? 'good' : 'fine';
  }

  scoreLine() { return `${this.kept} of 3 KEPT UP, ${this.yawns} YAWN${this.yawns === 1 ? '' : 'S'}`; }
  details() { return { kept: this.kept, yawns: this.yawns, dropped: this.dropped }; }

  hudLine() { return `POINTS ${this.score}   YAWNS ${this.yawns}`; }

  // The bot: brings it in when it's out at the sides, flicks when the spin sags, otherwise leaves it be (to yawn).
  autoPlay(keys) {
    // Pull it right in, then leave it alone till it's well out (that's where the yawns come from).
    const t = this.thing;
    if (!t?.on) return;
    const c = Math.cos(t.th);
    if (t.r > (t.duchess ? 0.6 : 0.7)) this.botPull = true;
    if (t.r < 0.06) this.botPull = false;
    if (this.botPull && Math.abs(c) > 0.25 && Math.random() < this.skill) keys.down.add(c > 0 ? 'left' : 'right');
    if (t.s < (t.tips ? 0.5 : 0.45)) keys.pressed.add('confirm');
  }

  // --- Drawing ---
  paintGame(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#0c1030'); sky.addColorStop(0.7, '#1c2048'); sky.addColorStop(1, '#2a2238');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 480);
    drawBig(ctx, look('fns_backdrop_moon'), 320, 300, 2);
    ctx.fillStyle = '#4a3828'; ctx.fillRect(0, 380, 640, 100);
    for (let y = 380; y < 480; y += 14) { ctx.fillStyle = y % 28 ? '#56422f' : '#4e3b2a'; ctx.fillRect(0, y, 640, 13); }
    drawBig(ctx, look('fns_judges'), 90, 420, 2);
    drawBig(ctx, look('fns_cup'), 590, 410, 2);
    // Ves, looking at her nails; the handle up to the canopy.
    drawBig(ctx, look('vesper_stand'), CX, 470, 4);
    ctx.fillStyle = '#3a2a24'; ctx.fillRect(CX + 14, CY + 10, 4, 150);
    // The canopy: an ellipse, tipped a little, ribs going round with the spin.
    const tip = this.tilt * 0.12;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(tip);
    ctx.fillStyle = '#4a2a5a'; ctx.beginPath(); ctx.ellipse(0, 6, RX, RY, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a8a'; ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b07ac0'; ctx.lineWidth = 2;
    for (let k = 0; k < 8; k++) {
      const a = this.ribs + (k * Math.PI) / 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * RX, Math.sin(a) * RY); ctx.stroke();
    }
    ctx.fillStyle = '#e0c060'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    // A faint ring: inside it, Ves is happy.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)'; ctx.beginPath(); ctx.ellipse(0, 0, RX * 0.35, RY * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    const t = this.thing;
    if (t) {
      const x = Math.cos(t.th) * t.r * RX;
      const y = Math.sin(t.th) * t.r * RY + (t.on ? 0 : t.fell * 240);
      const sx = t.on ? x : x + Math.sign(x || 1) * t.fell * 120;
      this.paintThing(ctx, t, sx, y);
    }
    ctx.restore();
    // The spin.
    const s = t?.s ?? 0;
    ctx.fillStyle = 'rgba(8, 7, 13, 0.7)'; ctx.fillRect(470, 400, 150, 18);
    ctx.fillStyle = s < 0.5 ? '#ff9a8a' : s > 1.4 ? '#ffb070' : '#8fe08a'; ctx.fillRect(472, 402, Math.min(146, (s / 1.7) * 146), 14);
    drawText(ctx, 'SPIN', 470, 380, { size: 18, color: '#e8e4f4', outline: '#08070d' });
    drawText(ctx, `${['BALL', 'CUP', 'BOWL'][Math.max(0, this.slot)]} ${this.slot + 1}/3`, 20, 420, { size: 20, color: '#c8c4d8', outline: '#08070d' });
    if (this.mode === 'play' && t?.on && this.yawnT > 1.2) drawText(ctx, 'z'.repeat(1 + Math.floor(this.yawnT)), CX + 40, 300, { size: 20, color: '#f2b6ca', outline: '#08070d' });
  }

  paintThing(ctx, t, x, y) {
    if (t.name === 'ball') {
      ctx.fillStyle = '#d04a36'; ctx.beginPath(); ctx.arc(x, y - 10, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f6efda'; ctx.fillRect(x - 11, y - 12, 22, 4);
    } else if (t.name === 'cup') {
      const lean = t.low > 0 ? Math.min(0.9, t.low) : 0;
      ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
      ctx.fillStyle = '#f2ecd6'; ctx.fillRect(-10, -22, 20, 18); ctx.fillStyle = '#5a8a7a'; ctx.fillRect(-10, -22, 20, 4);
      ctx.strokeStyle = '#f2ecd6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(12, -14, 5, -1.2, 1.2); ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(170, 215, 240, 0.65)'; ctx.beginPath(); ctx.ellipse(x, y - 18, 20, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d8eef8'; ctx.fillRect(x - 14, y - 36, 28, 3);
      const fx = x + Math.cos(-this.ribs * 1.3) * 9;
      ctx.fillStyle = '#e8702a'; ctx.beginPath(); ctx.ellipse(fx, y - 16, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(fx - 3, y - 18, 2, 2);
    }
  }
}
