import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand } from './moatGameKit.js';
import { StallGame, look, heroLook } from './stallKit.js';

// (draft, 14 Dec 2026) LIGHTING THE FUSES (the festival night, fn_13, the firework-maker's barge; stall game 8). The barge
// deck side-on: seven numbered mortar tubes in a row, you with a taper, the firework-maker at the far end shouting the
// order. Each number pops up over his head and stays. LEFT and RIGHT walk the row, Z lights the tube you're standing at.
// Four volleys: three tubes, then four, five, six. About 30 seconds for a good go.
// Points: a tube lit in the right order 1, and 1 more if it's lit before its little sand mark runs out (the sand for
// the next tube starts when the last one's lit, and is longer the further you have to walk). The sky scores it too: a
// right tube opens as a pink-and-gold flower, a wrong one goes up brown (no points, nothing lost, that tube's spent).
// HE SHOUTS IT WRONG ONCE, in the second volley: "Three! One! Four!" and a second after you light the one, "...Did I say
// four? I meant two!" If you'd already lit four: it goes up green and he calls it a test (no points lost). Hear the
// correction and light two: 2 bonus points. Marks 13 / 25 / 35 (of 38 with the bonus). Scene 2.32 plays in the hello.
// Mastery: walking towards the next number while he's still calling, so no sand runs out in the six-tube volley.
// Charm: the Singed Taper. Figure: the Brown Shell.
// BRAMBLE'S TURN: he lights them all at once "to save time". It makes a shape (a plus and a one). Nobody can say how.

const TUBES = 7;
const tubeX = (i) => 100 + i * 66;
const DECK_Y = 398;
const SPEED = 230;
const REACH = 20;
const CALL_GAP = 0.5;
const FUSE = 0.65;
const SAND_BASE = 0.75;
const SAND_PER_TUBE = 0.34;
const VOLLEYS = [3, 4, 5, 6];
const MAKER_X = 588;

const PINK = ['#ff8ad0', '#ffd24a', '#ffb0d8', '#fff2a8'];
const BROWN = ['#7a5a3a', '#8e6a44', '#5e4630'];
const GREEN = ['#6ae07a', '#a8f0a0', '#3aa85a'];

// A run of distinct tube numbers (1 to 7), each a short walk from the one before (at most four tubes).
function walkOrder(n, from = null) {
  const out = [];
  let last = from;
  for (let guard = 0; out.length < n && guard < 400; guard++) {
    const t = 1 + Math.floor(Math.random() * TUBES);
    if (out.includes(t)) continue;
    if (last && Math.abs(t - last) > 4) continue;
    if (last === t) continue;
    out.push(t);
    last = t;
  }
  return out;
}

export class FuseLightGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'fuses';
    this.textFile = 'interactions/festival_games_d.txt';
    this.title = 'LIGHTING THE FUSES';
    this.host = 'c7_firework_maker';
    this.marks = [13, 25, 35];
    this.seconds = 40;
    this.figure = 'fn_fig_brown_shell';
    this.charm = 'fn_singed_taper';
    this.rules = ['LEFT/RIGHT walk the row. Z lights the tube you are at.',
      'In the order he shouts! Before the sand runs out: 1 more.'];
    this.reset();
    this.open();
  }

  reset() {
    this.x = 44;
    this.facing = 1;
    this.walkT = 0;
    this.volley = -1;
    this.finishedAt = null;
    this.volleyOver = null;
    this.wentGreen = false;
    this.heard = false;
    this.brambleUp = false;
    this.shells = [];
    this.sparks = [];
    this.over = false;
    this.done = false;
    this.bT = 0;
    this.brambleLit = 0;
    this.shout = null;
    this.nextVolley(0);
  }

  // A new volley: fresh tubes, a fresh order, and him calling it out.
  nextVolley(at) {
    this.volley++;
    this.volleyOver = null;
    if (this.volley >= VOLLEYS.length) { this.finishedAt = at; this.volley = VOLLEYS.length; return; }
    const n = VOLLEYS[this.volley];
    let order;
    if (this.volley === 1) {
      // "Three! One! Four!" (2.32), then one more; four becomes two once he hears himself.
      order = [3, 1, 4, 5 + Math.floor(Math.random() * 3)];
      this.wrongCall = { step: 2, said: 4, meant: 2, fired: false, at: null };
    } else {
      order = walkOrder(n);
      this.wrongCall = null;
    }
    this.order = order;
    this.steps = order.map((tube) => ({ tube, result: null }));
    this.tubes = Array.from({ length: TUBES }, () => ({ lit: false, fuse: 0, kind: null }));
    this.callStart = at;
    this.callEnd = at + n * CALL_GAP + 0.2;
    this.sandStart = this.callEnd;
    this.sandFrom = null;
    this.volleyCap = this.callEnd + 5 + n * 1.6;
    this.volleyOver = null;
  }

  get shown() { return Math.min(this.order.length, Math.floor((this.playT - this.callStart) / CALL_GAP) + 1); }
  get nextStep() { return this.steps.findIndex((s) => !s.result); }

  // How long the next tube's sand lasts: a little, and a little more for every tube you have to walk.
  sandFor(k) {
    const from = this.sandFrom ?? Math.round((this.x - tubeX(0)) / 66) + 1;
    return SAND_BASE + Math.abs(this.steps[k].tube - from) * SAND_PER_TUBE;
  }

  noise(name) { if (!this.bramble) sfx(name); }

  step(dt, keys) {
    if (this.bramble) { this.brambleStep(dt); return; }
    const now = this.playT;
    // Walk the row.
    let move = 0;
    if (keys.isDown('left')) move -= 1;
    if (keys.isDown('right')) move += 1;
    if (move) { this.facing = move; this.walkT += dt; }
    this.x = Math.max(36, Math.min(tubeX(TUBES - 1) + 28, this.x + move * SPEED * dt));
    // The calling: a number every CALL_GAP, a little pop as each appears.
    if (this.volley < VOLLEYS.length && this.lastShown !== `${this.volley}:${this.shown}` && now >= this.callStart) {
      this.lastShown = `${this.volley}:${this.shown}`;
      this.noise('ping');
    }
    // The next tube's sand starts once the call's done (or once the last tube's lit).
    const k = this.nextStep;
    if (this.volley < VOLLEYS.length && k >= 0 && this.sandKey !== `${this.volley}:${k}` && now >= this.callEnd) {
      this.sandKey = `${this.volley}:${k}`;
      this.sandDur = this.sandFor(k);
      this.sandStart = Math.max(now, this.callEnd);
    }
    // He hears himself (volley two).
    const w = this.wrongCall;
    if (w && !w.fired && w.at != null && now >= w.at) this.correct(now);
    if (w && !w.fired && w.at == null && now >= this.callEnd + 4) this.correct(now);
    // Z: light the tube you're at.
    if (keys.wasPressed('confirm') && this.volley < VOLLEYS.length) {
      const i = this.tubeAt(this.x);
      if (i >= 0 && !this.tubes[i].lit) this.light(i, now);
      else this.noise('move');
    }
    this.tickTubes(dt, now);
    // The volley's over when every step's done (or it's run long); then a breath of sky, and the next.
    if (this.volley < VOLLEYS.length && this.volleyOver == null && (this.nextStep < 0 || now > this.volleyCap)) {
      this.volleyOver = now;
      for (const s of this.steps) if (!s.result) s.result = 'missed';
    }
    if (this.volleyOver != null && now - this.volleyOver > FUSE + 2.0) this.nextVolley(now);
    if (this.finishedAt != null && now - this.finishedAt > 0.3) this.over = true;
    if (this.shout) { this.shout.t += dt; if (this.shout.t > 2.4) this.shout = null; }
  }

  tubeAt(x) {
    for (let i = 0; i < TUBES; i++) if (Math.abs(x - tubeX(i)) <= REACH) return i;
    return -1;
  }

  // "...Did I say four? I meant two!"
  correct(now) {
    const w = this.wrongCall;
    w.fired = true;
    const s = this.steps[w.step];
    if (s.result) {
      // Already lit four: it went up green, and he calls it a test. Nothing lost.
      this.shout = { text: 'A TEST! That was a test! Carry on!', t: 0 };
      this.wentGreen = true;
      if (s.result === 'right' || s.result === 'late') this.tubes[w.said - 1].kind = 'green';
      return;
    }
    s.tube = w.meant;
    this.order[w.step] = w.meant;
    s.corrected = true;
    this.shout = { text: 'Did I say FOUR? I meant TWO!', t: 0 };
    this.noise('squeak');
    // The sand for two starts again, fair's fair.
    if (this.nextStep === w.step) this.sandKey = null;
  }

  light(i, now) {
    const tube = this.tubes[i];
    tube.lit = true;
    tube.fuse = FUSE;
    this.noise('forgeHitHiss');
    const k = this.nextStep;
    const s = this.steps[k];
    if (k >= 0 && s.tube === i + 1) {
      const onTime = now <= this.sandStart + (this.sandDur ?? 99) || now < this.callEnd;
      s.result = onTime ? 'right' : 'late';
      let points = onTime ? 2 : 1;
      if (s.corrected) { points += 2; this.heard = true; this.pop(tubeX(i), DECK_Y - 120, 'HEARD HIM! +2', '#a8f0a0'); }
      this.score += points;
      tube.kind = this.wrongCall && !this.wrongCall.fired && k === this.wrongCall.step ? 'test' : 'flower';
      this.pop(tubeX(i), DECK_Y - 96, onTime ? `+${points}` : `+${points} (sand's out)`, onTime ? '#ffe14d' : '#ffffff');
      this.sandFrom = i + 1;
      // The one before his slip: he notices a second after it's lit.
      if (this.wrongCall && !this.wrongCall.fired && k === this.wrongCall.step - 1) this.wrongCall.at = now + 1.0;
      // Lit four before he noticed: green, a test.
      if (tube.kind === 'test') this.correct(now);
    } else {
      // Not the next one: it goes up brown. If it was further on in the order, that step's lost.
      tube.kind = 'brown';
      const later = this.steps.find((st) => !st.result && st.tube === i + 1);
      if (later) later.result = 'spent';
      this.pop(tubeX(i), DECK_Y - 96, 'NOT THAT ONE', '#c8a888');
    }
  }

  tickTubes(dt, now) {
    for (const [i, t] of this.tubes.entries()) {
      if (!t.lit || t.fuse <= 0) continue;
      t.fuse -= dt;
      if (t.fuse <= 0) this.launch(tubeX(i), t.kind);
    }
    for (const sh of this.shells) {
      sh.t += dt;
      if (!sh.burst && sh.t >= sh.rise) { sh.burst = true; this.noise(sh.kind === 'brown' ? 'thud' : 'boom'); this.burst(sh); }
    }
    this.shells = this.shells.filter((sh) => !sh.burst);
    for (const p of this.sparks) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.heavy ? 70 : 26) * dt; p.vx *= 0.985; }
    this.sparks = this.sparks.filter((p) => p.t < p.life);
  }

  launch(x, kind) {
    this.noise('whoosh');
    this.shells.push({ x0: x, x: x + rand(-30, 30), y: DECK_Y - 70, top: rand(70, 150), kind, t: 0, rise: 0.75 });
  }

  burst(sh) {
    const n = sh.kind === 'brown' ? 14 : 28;
    for (let a = 0; a < n; a++) {
      const ang = (a / n) * Math.PI * 2;
      const sp = sh.kind === 'brown' ? rand(30, 60) : rand(70, 110);
      const cols = sh.kind === 'brown' ? BROWN : sh.kind === 'green' || sh.kind === 'test' ? GREEN : PINK;
      this.sparks.push({ x: sh.x, y: sh.top, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * 0.8, t: 0, life: sh.kind === 'brown' ? 1.1 : 1.6, c: cols[a % cols.length], heavy: sh.kind === 'brown' });
    }
    if (sh.kind === 'flower') for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      this.sparks.push({ x: sh.x, y: sh.top, vx: Math.cos(ang) * 34, vy: Math.sin(ang) * 30, t: 0, life: 1.4, c: '#fff8e0' });
    }
  }

  // --- Bramble's turn: every tube at once, in about six seconds of real time ---
  brambleStep(dt) {
    const real = dt / Math.max(1, Math.round(this.seconds / 7));
    this.bT += real;
    const t = this.bT;
    // He runs the row, lighting as he goes, one every quarter second.
    if (t < 2.2) {
      this.x = Math.min(tubeX(TUBES - 1), 44 + t * 220);
      this.facing = 1;
      this.walkT += real;
      const i = this.tubeAt(this.x);
      if (i >= 0 && !this.tubes[i].lit) { this.tubes[i].lit = true; this.tubes[i].fuse = 99; this.brambleLit++; this.score = this.brambleLit * 4; if (this.brambleLit === 1) sfx('forgeHitHiss'); }
    }
    // All seven go up together, and come down as a shape.
    if (t >= 2.6 && !this.brambleUp) {
      this.brambleUp = true;
      sfx('whoosh');
      for (const tb of this.tubes) tb.fuse = 0;
      this.shape = { t: 0 };
    }
    if (this.shape) {
      this.shape.t += real;
      if (!this.shape.bang && this.shape.t > 0.8) { this.shape.bang = true; sfx('boom'); }
    }
    for (const p of this.sparks) { p.t += real; }
    if (t > 6.2) this.over = true;
  }

  // The bot: walk to the next number he's called and light it. (Bramble's own turn ignores it.)
  autoPlay(keys) {
    if (this.bramble || this.volley >= VOLLEYS.length) return;
    const k = this.nextStep;
    if (k < 0 || k >= this.shown) return;
    const tx = tubeX(this.steps[k].tube - 1);
    if (this.x < tx - 6) keys.down.add('right');
    else if (this.x > tx + 6) keys.down.add('left');
    else if (!this.tubes[this.steps[k].tube - 1].lit) keys.pressed.add('confirm');
  }

  // --- Drawing ---
  paintGame(ctx) {
    // The night sky, the town's roofs low behind, the moat under the barge.
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#0c0e26'); sky.addColorStop(0.55, '#1e1a3a'); sky.addColorStop(1, '#2a2238');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#e8ecf4';
    for (let i = 0; i < 46; i++) ctx.fillRect((i * 137) % 640, (i * 71) % 220, i % 7 ? 1 : 2, i % 7 ? 1 : 2);
    ctx.fillStyle = '#141428';
    for (let x = 0; x < 640; x += 48) { const h = 30 + ((x * 7) % 26); ctx.beginPath(); ctx.moveTo(x - 4, 320); ctx.lineTo(x + 20, 320 - h); ctx.lineTo(x + 52, 320); ctx.fill(); }
    ctx.fillRect(0, 318, 640, 30);
    ctx.fillStyle = '#ffb860';
    for (let i = 0; i < 9; i++) ctx.fillRect(30 + i * 70 + (i % 3) * 9, 322 + (i % 2) * 8, 4, 4);
    // The water, black with the fires in it.
    ctx.fillStyle = '#0e1626'; ctx.fillRect(0, 348, 640, 132);
    for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 3 ? 'rgba(255, 170, 90, 0.25)' : 'rgba(255, 140, 200, 0.22)'; ctx.fillRect((i * 97 + Math.floor(this.time * 18)) % 640, 356 + (i * 13) % 110, 18 + (i % 4) * 6, 2); }
    // Sparks and shells in the sky.
    for (const sh of this.shells) {
      const k = Math.min(1, sh.t / sh.rise);
      const y = sh.y + (sh.top - sh.y) * k;
      const x = sh.x0 + (sh.x - sh.x0) * k;
      ctx.fillStyle = '#fff2a8'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
      ctx.fillStyle = 'rgba(255, 200, 120, 0.5)'; ctx.fillRect(Math.round(x), Math.round(y) + 3, 1, 8);
    }
    for (const p of this.sparks) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
      ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3);
    }
    ctx.globalAlpha = 1;
    if (this.shape) this.paintShape(ctx);
    // The barge: a long flat deck, a low rail, crates stencilled TEST, sand buckets.
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(14, DECK_Y + 6, 612, 34);
    ctx.fillStyle = '#5a4030'; ctx.fillRect(14, DECK_Y - 2, 612, 10);
    ctx.fillStyle = '#7a5a40';
    for (let x = 14; x < 626; x += 26) ctx.fillRect(x, DECK_Y - 2, 1, 10);
    ctx.fillStyle = '#8e6c4c'; ctx.fillRect(14, DECK_Y - 2, 612, 2);
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(14, DECK_Y + 22, 612, 3);
    // The tubes.
    for (let i = 0; i < TUBES; i++) this.paintTube(ctx, i);
    // The firework-maker at the far end, with his taper up, and the order over his head.
    drawBig(ctx, look('c7f_firework_maker'), MAKER_X, DECK_Y + 2, 3);
    if (!this.bramble && this.volley < VOLLEYS.length) this.paintOrder(ctx);
    if (this.shout) drawText(ctx, this.shout.text, 430, 118, { size: 22, align: 'center', color: '#ffb070', outline: '#08070d' });
    // You (or Bramble), taper lit.
    const who = this.bramble ? look('bramble_stand') : heroLook(this.facing > 0 ? 'right' : 'left', Math.floor(this.walkT * 8));
    drawBig(ctx, who, this.x, DECK_Y + 2, 3, this.bramble && this.facing < 0);
    const hx = this.x + this.facing * 16;
    ctx.fillStyle = '#c8a070'; ctx.fillRect(Math.round(hx) - 1, DECK_Y - 46, 2, 18);
    ctx.fillStyle = Math.floor(this.time * 12) % 2 ? '#ffd24a' : '#ff8a3a'; ctx.fillRect(Math.round(hx) - 2, DECK_Y - 50, 4, 4);
    ctx.fillStyle = 'rgba(255, 200, 120, 0.18)'; ctx.beginPath(); ctx.arc(hx, DECK_Y - 48, 14, 0, Math.PI * 2); ctx.fill();
  }

  paintTube(ctx, i) {
    const x = tubeX(i);
    const t = this.tubes[i];
    // The tube: dark iron with a paper band and its number.
    ctx.fillStyle = '#1a1a22'; ctx.fillRect(x - 11, DECK_Y - 44, 22, 46);
    ctx.fillStyle = t.lit && t.fuse <= 0 ? '#2a2a30' : '#3a3c48'; ctx.fillRect(x - 9, DECK_Y - 42, 18, 42);
    ctx.fillStyle = '#565a68'; ctx.fillRect(x - 9, DECK_Y - 42, 3, 42);
    ctx.fillStyle = '#e6dcbe'; ctx.fillRect(x - 9, DECK_Y - 30, 18, 12);
    drawText(ctx, `${i + 1}`, x, DECK_Y - 32, { size: 18, align: 'center', color: '#a8322a' });
    // The fuse: a little curl, then a spark running down it once lit.
    if (!t.lit) { ctx.fillStyle = '#c8b080'; ctx.fillRect(x + 6, DECK_Y - 50, 2, 8); ctx.fillRect(x + 8, DECK_Y - 52, 2, 2); }
    else if (t.fuse > 0) {
      ctx.fillStyle = Math.floor(this.time * 20) % 2 ? '#fff2a8' : '#ff8a3a';
      ctx.fillRect(x + 6, DECK_Y - 44 - Math.max(0, Math.min(8, t.fuse * 12)), 3, 3);
    } else { ctx.fillStyle = 'rgba(160, 160, 170, 0.4)'; ctx.fillRect(x - 4, DECK_Y - 58 - ((this.time * 20) % 10), 8, 6); }
    // The sand mark on the deck at its foot: a little heap that runs away while it's this tube's turn.
    if (this.bramble || this.volley >= VOLLEYS.length) return;
    const k = this.nextStep;
    const isNext = k >= 0 && k < this.shown && this.steps[k].tube === i + 1 && this.playT >= this.callEnd;
    if (isNext && this.sandDur) {
      const left = Math.max(0, 1 - (this.playT - this.sandStart) / this.sandDur);
      const w = Math.round(20 * left);
      ctx.fillStyle = left > 0 ? '#e8c878' : '#7a6a50';
      ctx.fillRect(x - 10, DECK_Y + 9, Math.max(2, w), 4);
      ctx.fillStyle = '#c8a858'; ctx.fillRect(x - 10, DECK_Y + 13, 20, 1);
      // A little arrow, so you know whose turn it is.
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(x - 2, DECK_Y - 66, 4, 6); ctx.fillRect(x - 4, DECK_Y - 62, 8, 2);
    }
  }

  // The order over his head: each number as he shouts it, crossed through once it's lit.
  paintOrder(ctx) {
    const n = this.shown;
    const w = 40 + this.order.length * 36;
    const x0 = MAKER_X - w + 30;
    const y0 = 150;
    ctx.fillStyle = 'rgba(8, 7, 13, 0.75)'; ctx.fillRect(x0, y0, w, 48);
    ctx.fillStyle = '#e6dcbe'; ctx.fillRect(x0, y0, w, 2);
    drawText(ctx, `VOLLEY ${this.volley + 1}`, x0 + 6, y0 + 4, { size: 16, color: '#c8c4d8' });
    for (let k = 0; k < n; k++) {
      const s = this.steps[k];
      const cx = x0 + 30 + k * 36;
      const col = s.result === 'right' ? '#8fe08a' : s.result === 'late' ? '#ffffff' : s.result ? '#8a7060' : k === this.nextStep ? '#ffe14d' : '#e8e4f4';
      drawText(ctx, `${s.tube}`, cx, y0 + 18, { size: 26, align: 'center', color: col, outline: '#08070d' });
      if (s.corrected && !s.result) { ctx.fillStyle = '#c8a888'; ctx.fillRect(cx + 8, y0 + 14, 10, 2); drawText(ctx, '4', cx + 13, y0 + 4, { size: 14, align: 'center', color: '#8a7060' }); }
      if (s.result) { ctx.fillStyle = col; ctx.fillRect(cx - 10, y0 + 31, 20, 2); }
    }
  }

  // Bramble's shape: a plus and a one, in sparks, drifting down.
  paintShape(ctx) {
    const t = this.shape.t;
    if (t < 0.8) {
      for (let i = 0; i < TUBES; i++) { const y = DECK_Y - 60 - t * 220; ctx.fillStyle = '#fff2a8'; ctx.fillRect(tubeX(i) - 1, Math.round(y), 3, 3); }
      return;
    }
    const k = Math.min(1, (t - 0.8) * 3);
    const drop = Math.max(0, t - 1.6) * 14;
    const fade = Math.max(0, 1 - Math.max(0, t - 2.6) / 1.4);
    const dots = [];
    for (let j = -3; j <= 3; j++) { dots.push([220 + j * 16, 150]); dots.push([220, 150 + j * 16]); }
    for (let j = -4; j <= 4; j++) dots.push([380, 150 + j * 14]);
    dots.push([366, 104], [354, 116], [366, 214], [394, 214]);
    ctx.globalAlpha = fade;
    dots.forEach(([dx, dy], i) => {
      const x = 320 + (dx - 320) * k;
      const y = 120 + (dy - 120) * k + drop;
      ctx.fillStyle = i % 3 ? '#ffd24a' : '#ff8ad0';
      ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
    });
    ctx.globalAlpha = 1;
  }

  // After your go: his word on the green four, or on you hearing him say two (once each a go).
  afterEnd() {
    if (this.wentGreen) this.say('fuses_green');
    else if (this.heard) this.say('fuses_heard');
    this.wentGreen = false;
    this.heard = false;
  }

  paintHud(ctx) {
    this.drawMarks(ctx);
  }
}
