import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand, clamp } from './moatGameKit.js';
import { StallGame, look } from './stallKit.js';

// (draft, 14 Dec 2026) TOP DUEL (the festival night, fn_7, the old akita's barrel head; stall game 5). A barrel head
// from above, slightly domed, a painted ring. Your top (BRAMBLE TWO, Bramble named it) and the Widow, thirty years
// unbeaten. The move keys lean your top: it slides with weight. Z pulls the string: a burst of spin and speed the way
// you're heading (three pulls a bout). Three short bouts (10 s each at most).
// Rules: a top that leaves the ring loses the bout. Tops slow down; a slow top slides outward on the dome. Hit the
// other top side-on while you're the faster one and you knock it toward the rim.
// Points: win a bout 3; each solid side-hit 1 (two counted a bout). Marks 4 / 8 / 12.
// Bout one: the Widow circles lazily and anyone can nudge her out; she wobbles before every lunge. Bout three: she
// hugs the middle. Scene 2.28 ("Name yours." "BRAMBLE TWO!") plays in the first hello. Charm: the Widow's Peg.
// BRAMBLE'S TURN: he spins it so hard it leaves the barrel, crosses the row and comes back. It wins on the way back.

const CX = 320;
const CY = 258;
const RING = 150;
const TOP_R = 15;
const BOUT_SECONDS = 10;
const PULLS = 3;

export class TopDuelGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'tops';
    this.textFile = 'interactions/festival_games_c.txt';
    this.title = 'TOP DUEL';
    this.host = 'c7_top_stall';
    this.marks = [4, 8, 12];
    this.seconds = 3 * BOUT_SECONDS + 6;
    this.figure = 'fn_fig_widow';
    this.charm = 'fn_widows_peg';
    this.rules = ['ARROWS lean your top. Z pulls the string (3 a bout).',
      'Knock the Widow out of the ring. Faster top wins a bump.'];
    this.reset();
    this.open();
  }

  reset() {
    this.bout = 0;
    this.wins = 0;
    this.over = false;
    this.startBout();
  }

  startBout() {
    this.bout++;
    this.boutT = 0;
    this.pause = 1.1;
    this.pulls = PULLS;
    this.hitsThisBout = 0;
    this.hitCool = 0;
    this.result = null;
    this.you = { x: CX - 70, y: CY + 20, vx: 0, vy: 0, spin: 1, ang: 0, out: 0 };
    this.widow = { x: CX + 70, y: CY - 20, vx: 0, vy: 0, spin: 1, ang: 0, wob: 0, lunge: rand(1.6, 2.4), orbit: Math.random() < 0.5 ? 1 : -1, out: 0 };
    // Bramble's throw: his top goes off the barrel at the start and comes back in.
    this.fling = this.bramble && this.bout === 1 ? 1.4 : 0;
    if (this.bout > 1) sfx('clack');
  }

  step(dt, keys) {
    if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0 && this.result) this.nextBout(); return; }
    this.boutT += dt;
    const y = this.you;
    const w = this.widow;
    // Your lean, and the string.
    const ax = (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
    const ay = (keys.isDown('down') ? 1 : 0) - (keys.isDown('up') ? 1 : 0);
    const lean = 260 * (0.45 + y.spin * 0.55);
    y.vx += ax * lean * dt;
    y.vy += ay * lean * dt;
    if (keys.wasPressed('confirm') && this.pulls > 0) {
      this.pulls--;
      y.spin = Math.min(1.25, y.spin + 0.5);
      let dx = ax; let dy = ay;
      if (!dx && !dy) { const sp = Math.hypot(y.vx, y.vy) || 1; dx = y.vx / sp; dy = y.vy / sp; }
      const n = Math.hypot(dx, dy) || 1;
      y.vx += (dx / n) * 170; y.vy += (dy / n) * 170;
      sfx('whoosh');
    }
    if (this.fling > 0) {
      // Off the barrel, across the row, back again: drawn far off, and nothing can touch it.
      this.fling -= dt;
      const k = 1 - this.fling / 1.4;
      y.x = CX - 70 + Math.sin(k * Math.PI) * 420; y.y = CY + 20 - Math.sin(k * Math.PI) * 120;
      y.vx = -60; y.vy = 0;
      if (this.fling <= 0) { y.x = CX + 150; y.y = CY; y.vx = -260; y.vy = 0; y.spin = 1.25; sfx('whoosh'); }
    }
    this.widowThink(dt);
    for (const t of [y, w]) {
      if (t === y && this.fling > 0) continue;
      // The dome: a slow top slides outward.
      const dx = t.x - CX; const dy = t.y - CY; const d = Math.hypot(dx, dy) || 1;
      const slump = (1 - Math.min(1, t.spin)) * 120;
      t.vx += (dx / d) * slump * dt; t.vy += (dy / d) * slump * dt;
      // Friction and spin loss.
      const f = Math.pow(0.5, dt / 1.1);
      t.vx *= f; t.vy *= f;
      const v = Math.hypot(t.vx, t.vy);
      if (v > 360) { t.vx *= 360 / v; t.vy *= 360 / v; }
      t.x += t.vx * dt; t.y += t.vy * dt;
      t.spin = Math.max(0, t.spin - dt * (0.085 + (this.bout === 3 && t === w ? -0.02 : 0)));
      t.ang += dt * (8 + t.spin * 26);
    }
    // The bump.
    if (this.fling <= 0) this.bump();
    if (this.hitCool > 0) this.hitCool -= dt;
    // Out of the ring?
    const out = (t) => Math.hypot(t.x - CX, t.y - CY) > RING;
    const spunDown = (t) => t.spin <= 0.02;
    if (this.fling <= 0 && (out(w) || spunDown(w))) this.endBout(true);
    else if (this.fling <= 0 && (out(y) || spunDown(y))) this.endBout(false);
    else if (this.boutT >= BOUT_SECONDS) this.endBout(null);
  }

  widowThink(dt) {
    const w = this.widow;
    const y = this.you;
    const lazy = this.bout === 1;
    const dx = w.x - CX; const dy = w.y - CY; const d = Math.hypot(dx, dy) || 1;
    if (this.bout === 3) {
      // She hugs the middle.
      w.vx += (-dx / d) * Math.min(1, d / 40) * 200 * dt; w.vy += (-dy / d) * Math.min(1, d / 40) * 200 * dt;
    } else {
      // A lazy circle round the barrel.
      const want = lazy ? 85 : 65;
      const tx = -dy / d * w.orbit; const ty = dx / d * w.orbit;
      const along = w.vx * tx + w.vy * ty;
      const push = along < (lazy ? 55 : 75) ? 120 : 0;
      w.vx += (tx * push + (-dx / d) * (d - want) * 3) * dt;
      w.vy += (ty * push + (-dy / d) * (d - want) * 3) * dt;
    }
    // Near the rim she leans back in (less in bout one, so anyone can nudge her out).
    if (d > RING - 40) {
      const pull = (lazy ? 90 : 220) * ((d - (RING - 40)) / 40);
      w.vx -= (dx / d) * pull * dt; w.vy -= (dy / d) * pull * dt;
    }
    // The lunge: a wobble first (the tell), then a run at you.
    if (w.wob > 0) {
      w.wob -= dt;
      if (w.wob <= 0) {
        const lx = y.x - w.x; const ly = y.y - w.y; const ln = Math.hypot(lx, ly) || 1;
        // Thirty years unbeaten: she runs at you hard enough to reach you and a little past, never off her own barrel.
        const reach = (ln + 25) * Math.LN2 / 1.1;
        const pow = Math.min(lazy ? 170 : this.bout === 2 ? 240 : 260, reach);
        w.vx += (lx / ln) * pow; w.vy += (ly / ln) * pow;
        w.spin = Math.min(1.1, w.spin + 0.25);
        sfx('whoosh');
        w.lunge = lazy ? rand(2.6, 3.4) : this.bout === 2 ? rand(1.8, 2.4) : rand(1.5, 2);
      }
    } else {
      w.lunge -= dt;
      if (w.lunge <= 0) { w.wob = lazy ? 0.8 : 0.6; }
    }
  }

  bump() {
    const y = this.you;
    const w = this.widow;
    const dx = w.x - y.x; const dy = w.y - y.y; const d = Math.hypot(dx, dy);
    if (d >= TOP_R * 2 || d === 0) return;
    const nx = dx / d; const ny = dy / d;
    // Pull them apart.
    const push = (TOP_R * 2 - d) / 2;
    y.x -= nx * push; y.y -= ny * push; w.x += nx * push; w.y += ny * push;
    // The faster-spinning top wins the knock.
    const rel = (y.vx - w.vx) * nx + (y.vy - w.vy) * ny;
    const youWin = y.spin >= w.spin;
    const kick = 120 + Math.max(0, rel) * 0.6;
    // In bout three she sits low and heavy in the middle: a knock moves her less.
    const heavy = this.bout === 3 && !this.bramble ? 0.7 : 1;
    if (youWin) { w.vx += nx * kick * heavy; w.vy += ny * kick * heavy; y.vx -= nx * kick * 0.35; y.vy -= ny * kick * 0.35; w.spin = Math.max(0, w.spin - 0.08); }
    else { y.vx -= nx * kick; y.vy -= ny * kick; w.vx += nx * kick * 0.35; w.vy += ny * kick * 0.35; y.spin = Math.max(0, y.spin - 0.08); }
    sfx('clack');
    if (this.hitCool <= 0) {
      this.hitCool = 0.5;
      // A solid side-hit: you're the faster one and you came in hard.
      if (youWin && rel > 70 && this.hitsThisBout < 2) {
        this.hitsThisBout++;
        this.score++;
        this.pop((y.x + w.x) / 2, (y.y + w.y) / 2 - 24, 'BUMP +1', '#ffffff');
      }
    }
  }

  endBout(won) {
    this.result = won ? 'win' : won === null ? 'draw' : 'lose';
    (this.stats.bouts ??= []).push(`${this.bramble ? 'B' : ''}${this.bout}:${this.result}@${this.boutT.toFixed(1)}`);
    this.pause = 1.2;
    // Time: both still spinning in the ring. Nobody takes it.
    if (won === null) { this.pop(CX, CY - RING - 20, 'TIME: A DRAW', '#c8c4d8'); sfx('thud'); return; }
    if (won) { this.score += 3; this.wins++; this.pop(CX, CY - RING - 20, 'OUT! +3', '#ffe14d'); sfx('crowdCheer'); }
    else { this.pop(CX, CY - RING - 20, this.you.spin <= 0.02 ? 'SPUN DOWN' : 'RINGED OUT', '#c8c4d8'); sfx('thud'); }
  }

  nextBout() {
    if (this.bout >= 3) { this.over = true; return; }
    this.startBout();
  }

  // The bot: steers by speed, not by place (the barrel is slippery). Gets between her and the middle, then pushes
  // outward; pulls the string to win the knock, or when it's slowing; backs off to the middle while she wobbles.
  autoPlay(keys) {
    if (this.pause > 0 || this.fling > 0) return;
    const y = this.you;
    const w = this.widow;
    const wr = Math.hypot(w.x - CX, w.y - CY) || 1;
    const ux = (w.x - CX) / wr; const uy = (w.y - CY) / wr;
    let dvx = 0; let dvy = 0;
    const toward = (px, py, k, cap) => {
      let vx = (px - y.x) * k; let vy = (py - y.y) * k;
      const v = Math.hypot(vx, vy);
      if (v > cap) { vx *= cap / v; vy *= cap / v; }
      return [vx, vy];
    };
    const gap = Math.hypot(w.x - y.x, w.y - y.y);
    const myR = Math.hypot(y.x - CX, y.y - CY);
    const faster = y.spin >= w.spin - 0.02 || this.bramble;
    // Slower than her and she isn't winding up: a pull, to be the faster one.
    if (!faster && w.wob <= 0 && this.pulls > 0 && myR < RING - 50) keys.pressed.add('confirm');
    if (myR > RING - 38) [dvx, dvy] = toward(CX, CY, 3, 150);
    else if (!faster || (w.wob > 0 && !this.bramble)) [dvx, dvy] = toward(CX - ux * 20, CY - uy * 20, 3, 120);
    else {
      const bx = w.x - ux * 30; const by = w.y - uy * 30;
      const behind = Math.hypot(bx - y.x, by - y.y);
      if (behind > 18 && gap > 26) [dvx, dvy] = toward(bx, by, 3, 170);
      else { dvx = ux * 220; dvy = uy * 220; if (this.pulls > 0 && gap < 40 && w.spin > y.spin - 0.3) keys.pressed.add('confirm'); }
    }
    const ex = dvx - y.vx; const ey = dvy - y.vy;
    if (ex > 15) keys.down.add('right'); else if (ex < -15) keys.down.add('left');
    if (ey > 15) keys.down.add('down'); else if (ey < -15) keys.down.add('up');
    if (y.spin < 0.35 && this.pulls > 0) keys.pressed.add('confirm');
  }

  // --- Drawing ---
  paintGame(ctx) {
    ctx.fillStyle = '#141426'; ctx.fillRect(0, 0, 640, 480);
    // The barrel head: staves round the rim, the dome's light, the painted ring.
    ctx.fillStyle = '#2e221c'; ctx.beginPath(); ctx.ellipse(CX, CY + 8, RING + 34, RING + 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#55402f'; ctx.beginPath(); ctx.arc(CX, CY, RING + 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3c44'; ctx.lineWidth = 6; ctx.strokeStyle = '#3a3c44'; ctx.beginPath(); ctx.arc(CX, CY, RING + 22, 0, Math.PI * 2); ctx.stroke();
    const dome = ctx.createRadialGradient(CX - 30, CY - 40, 10, CX, CY, RING + 18);
    dome.addColorStop(0, '#c4aa80'); dome.addColorStop(0.7, '#8a6f52'); dome.addColorStop(1, '#6f563f');
    ctx.fillStyle = dome; ctx.beginPath(); ctx.arc(CX, CY, RING + 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(58, 44, 36, 0.35)'; ctx.lineWidth = 2;
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(CX + i * 26, CY - RING); ctx.lineTo(CX + i * 26, CY + RING); ctx.stroke(); }
    ctx.strokeStyle = '#d04a36'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(CX, CY, RING, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(208, 74, 54, 0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(CX, CY, 30, 0, Math.PI * 2); ctx.stroke();
    // The stallholder at the back, the crowd's heads along the bottom.
    drawBig(ctx, look('c7f_top_stall'), 60, 200, 3);
    this.drawTop(ctx, this.widow, '#1e1a20', '#d0402e', this.widow.wob > 0);
    this.drawTop(ctx, this.you, this.bramble ? '#4a8a3a' : '#2a69ad', '#f2c040', false);
    drawText(ctx, `BOUT ${this.bout}/3`, 320, 52, { size: 22, align: 'center', color: '#e8e4f4', outline: '#08070d' });
    if (this.pause > 0 && !this.result && this.mode !== 'menu') this.drawBanner(ctx, `BOUT ${this.bout}`, null, '#ffe14d');
  }

  drawTop(ctx, t, body, band, wobble) {
    const wob = wobble ? Math.sin(this.time * 40) * 3 : 0;
    const tilt = (1 - Math.min(1, t.spin)) * 4;
    const x = Math.round(t.x + wob);
    const y = Math.round(t.y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 5, TOP_R, TOP_R * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(x, y - tilt, TOP_R, 0, Math.PI * 2); ctx.fill();
    // The spin: a band of colour that turns.
    for (let i = 0; i < 4; i++) {
      const a = t.ang + (i * Math.PI) / 2;
      ctx.fillStyle = i % 2 ? band : '#f6efda';
      ctx.fillRect(Math.round(x + Math.cos(a) * 9) - 2, Math.round(y - tilt + Math.sin(a) * 9) - 2, 5, 5);
    }
    ctx.fillStyle = '#e6dcbe'; ctx.fillRect(x - 2, y - tilt - 2, 4, 4);
    if (wobble) drawText(ctx, '!', x, y - 40, { size: 26, align: 'center', color: '#ff8a6a', outline: '#08070d' });
  }

  paintHud(ctx) {
    drawText(ctx, `PULLS ${'|'.repeat(this.pulls)}`, 180, 448, { size: 22, color: '#ffffff', outline: '#08070d' });
    this.drawMarks(ctx);
  }
}
