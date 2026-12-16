import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand, clamp } from './moatGameKit.js';
import { StallGame, look, heroLook } from './stallKit.js';

// (draft, 14 Dec 2026) PETAL CATCH (the festival night, fn_6, under the street's blossom tree; stall game 3). The
// Petalford petal-race kids, down for the night, running their game with a basket and a prize this time. 30 seconds.
// Petals come down in slow even sways; LEFT and RIGHT move the basket, Z is a quick side-step (a short cooldown).
// Catch petals before they land: a petal 1, a gold blossom 3 (five in a game). Five in a row without a miss and the
// basket counts double for three seconds. The kids cheat, loudly: one puffs his cheeks and blows (every petal in the
// air jumps sideways), one lobs leaves in from the edge (a leaf in the basket is minus 1).
// Marks 15 / 26 / 36. Charm: the Leaf Basket.
// BRAMBLE'S TURN here: he gets one more than you, and every one is a leaf. It doesn't go on Ves's tally (the chapter's
// thread: his never-caught petal stays never caught).

const BASKET_Y = 410;
const REACH = 28;
const GROUND = 444;
const GOLD_AT = [4, 9.5, 15, 20.5, 26];

export class PetalCatchGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'petals';
    this.title = 'PETAL CATCH';
    this.host = 'c7_petal_kid';
    this.marks = [15, 26, 36];
    this.seconds = 30;
    this.figure = 'fn_fig_catcher';
    this.charm = 'fn_leaf_basket';
    this.tallyCounts = false;
    this.rules = ['LEFT/RIGHT to move the basket. Z: a quick side-step.',
      'Petal 1, gold 3. Five in a row: double. Leaves are minus 1!'];
    this.reset();
    this.open();
  }

  reset() {
    this.x = 320;
    this.facing = 1;
    this.dash = 0;
    this.cool = 0;
    this.petals = [];
    this.fallen = [];
    this.nextPetal = 0.4;
    this.gold = [...GOLD_AT];
    this.streak = 0;
    this.double = 0;
    this.puff = { warn: 0, blow: 0, side: 1, next: rand(6, 8) };
    this.nextLeaf = rand(4, 6);
    this.over = false;
  }

  spawn(kind) {
    const x0 = rand(110, 530);
    this.petals.push({ kind, x0, x: x0, y: 118 + rand(0, 14), amp: rand(26, 48), freq: rand(1.1, 1.6), ph: rand(0, 6.28), fall: kind === 'gold' ? 82 : rand(58, 72), push: 0, spin: rand(0, 6) });
  }

  step(dt, keys) {
    // The basket.
    const move = (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
    if (move) this.facing = move;
    if (this.cool > 0) this.cool -= dt;
    if (keys.wasPressed('confirm') && this.cool <= 0) { this.dash = 0.12; this.cool = 0.6; sfx('sidestep'); }
    let v = move * 230;
    if (this.dash > 0) { this.dash -= dt; v = this.facing * 820; }
    this.x = clamp(this.x + v * dt, 60, 580);
    if (this.double > 0) this.double -= dt;
    // New petals; in Bramble's turn every one is a leaf.
    const t = this.playT;
    if (t >= this.nextPetal && t < this.seconds - 2) {
      this.spawn(this.bramble ? 'leaf' : 'petal');
      this.nextPetal += rand(0.6, 0.9);
    }
    if (!this.bramble && this.gold.length && t >= this.gold[0]) { this.gold.shift(); this.spawn('gold'); }
    // The puffer: cheeks first, then a blow that shoves everything in the air across.
    const p = this.puff;
    if (!this.bramble) {
      p.next -= dt;
      if (p.next <= 0 && p.warn <= 0 && p.blow <= 0) { p.warn = 1.1; p.side = Math.random() < 0.5 ? -1 : 1; p.next = rand(7, 9); }
      if (p.warn > 0) { p.warn -= dt; if (p.warn <= 0) { p.blow = 0.45; sfx('zephyr'); } }
      if (p.blow > 0) { p.blow -= dt; for (const q of this.petals) if (q.kind !== 'lob') q.push += -p.side * 150 * dt; }
      // The lobber: a leaf thrown in from the edge.
      this.nextLeaf -= dt;
      if (this.nextLeaf <= 0 && t < this.seconds - 3) {
        this.nextLeaf = rand(4.5, 6.5);
        const from = Math.random() < 0.5 ? 20 : 620;
        const to = clamp(this.x + rand(-60, 60), 80, 560);
        this.petals.push({ kind: 'lob', x: from, y: 300, vx: (to - from) / 1.2, vy: -260, x0: from, push: 0, spin: 0 });
        sfx('twig');
      }
    }
    // Falling.
    for (const q of this.petals) {
      q.spin += dt * 5;
      const before = q.y;
      if (q.kind === 'lob') { q.vy += 380 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      else { q.y += q.fall * dt; q.x = q.x0 + q.push + q.amp * Math.sin(q.ph + this.playT * q.freq); }
      // Into the basket as it passes the rim.
      if (before < BASKET_Y - 6 && q.y >= BASKET_Y - 6 && Math.abs(q.x - this.x) < REACH && (q.kind !== 'lob' || q.vy > 0)) q.caught = true;
      else if (q.y >= GROUND) q.landed = true;
    }
    for (const q of this.petals.filter((q) => q.caught)) this.catchOne(q);
    for (const q of this.petals.filter((q) => q.landed)) {
      this.fallen.push({ x: q.x, kind: q.kind });
      if (q.kind === 'petal' || q.kind === 'gold') this.streak = 0;
    }
    this.petals = this.petals.filter((q) => !q.caught && !q.landed);
    if (this.fallen.length > 60) this.fallen.shift();
  }

  catchOne(q) {
    if (q.kind === 'lob' || (q.kind === 'leaf' && !this.bramble)) {
      this.score = Math.max(0, this.score - 1);
      this.streak = 0;
      this.pop(this.x, BASKET_Y - 30, 'LEAF! -1', '#9ad070');
      sfx('twig');
      return;
    }
    const base = q.kind === 'gold' ? 3 : 1;
    const points = this.double > 0 ? base * 2 : base;
    this.score += points;
    this.streak++;
    if (this.streak === 5 && !this.bramble) { this.double = 3; this.streak = 0; this.pop(320, 200, 'DOUBLE!', '#ff8ad0'); sfx('shimmer'); }
    this.pop(this.x, BASKET_Y - 30, `+${points}`, q.kind === 'gold' ? '#ffd24a' : '#ffffff');
    sfx(q.kind === 'gold' ? 'ping' : 'pickup');
  }

  // The bot: under the petal that gets to the basket first, leaves and lobs left alone (Bramble wants the leaves).
  autoPlay(keys) {
    const want = (q) => (this.bramble ? q.kind === 'leaf' : q.kind === 'petal' || q.kind === 'gold');
    let best = null;
    for (const q of this.petals) {
      if (!want(q) || q.y > BASKET_Y - 6) continue;
      const tArrive = (BASKET_Y - 6 - q.y) / q.fall;
      const xAt = q.x0 + q.push + q.amp * Math.sin(q.ph + (this.playT + tArrive) * q.freq);
      const need = Math.abs(xAt - this.x) / 230;
      if (need > tArrive + 0.05) continue;
      const score = tArrive - (q.kind === 'gold' ? 0.6 : 0);
      if (!best || score < best.score) best = { xAt, score };
    }
    if (!best) return;
    if (best.xAt > this.x + 6) keys.down.add('right');
    else if (best.xAt < this.x - 6) keys.down.add('left');
  }

  // --- Drawing ---
  paintGame(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#141634');
    sky.addColorStop(0.6, '#2a2240');
    sky.addColorStop(1, '#3a2c34');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 480);
    // The street's cobbles, the tree's trunk, its crown full of blossom (and a streamer or two in it).
    ctx.fillStyle = '#3e3a44'; ctx.fillRect(0, 430, 640, 50);
    ctx.fillStyle = '#4a4650';
    for (let x = 0; x < 640; x += 22) ctx.fillRect(x + ((x / 22) % 2) * 6, 436, 16, 6);
    ctx.fillStyle = '#3a2a24'; ctx.fillRect(300, 110, 40, 320); ctx.fillStyle = '#4e3a30'; ctx.fillRect(304, 110, 10, 320);
    ctx.fillStyle = '#3a2a24';
    ctx.fillRect(220, 120, 90, 12); ctx.fillRect(330, 112, 110, 12);
    const clump = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill(); };
    const crown = [[150, 90, 70], [250, 70, 80], [360, 66, 86], [470, 88, 74], [560, 104, 50], [80, 108, 46], [310, 110, 60]];
    for (const [x, y, r] of crown) clump(x, y + 6, r, '#8a4a6a');
    for (const [x, y, r] of crown) clump(x, y, r - 6, '#d88aac');
    for (const [x, y, r] of crown) clump(x - r * 0.2, y - r * 0.18, r * 0.55, '#f4b4ca');
    ctx.fillStyle = '#ffe0ea';
    for (let i = 0; i < 40; i++) ctx.fillRect(Math.round(60 + ((i * 131) % 520)), Math.round(40 + ((i * 53) % 90)), 3, 3);
    // Streamers hung in the tree.
    const sc = ['#e84a5a', '#4ab0e0', '#f2c040'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = sc[i % 3];
      for (let k = 0; k < 10; k++) ctx.fillRect(Math.round(130 + i * 95 + Math.sin(this.time * 2 + i + k * 0.5) * 3), 118 + k * 5, 3, 5);
    }
    // Fallen petals on the cobbles.
    for (const f of this.fallen) this.drawPetal(ctx, f.x, GROUND, f.kind, 0, 0.6);
    // The kids at the sides: the puffer (cheeks out before he blows), the lobber.
    const p = this.puff;
    const pufferX = p.side < 0 ? 46 : 594;
    drawBig(ctx, look('c7f_petal_kid_mouse'), pufferX, 300, 3, p.side > 0);
    if (p.warn > 0) {
      ctx.fillStyle = '#ffd0d8'; ctx.beginPath(); ctx.arc(pufferX + (p.side < 0 ? 12 : -12), 252, 7 + Math.sin(this.time * 20), 0, Math.PI * 2); ctx.fill();
      drawText(ctx, 'puffs his cheeks', pufferX + (p.side < 0 ? 60 : -60), 214, { size: 18, align: 'center', color: '#ffd0d8', outline: '#08070d' });
    }
    if (p.blow > 0) {
      ctx.fillStyle = 'rgba(220,240,255,0.5)';
      for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(pufferX + -p.side * (30 + i * 40 + (this.time * 400) % 40)), 200 + i * 24, 24, 2);
    }
    drawBig(ctx, look('c7f_petal_kid_tanuki'), p.side < 0 ? 600 : 40, 300, 3, p.side < 0);
    drawBig(ctx, look('c7f_petal_kid_rabbit'), 590, 470, 3);
    // Petals in the air.
    for (const q of this.petals) this.drawPetal(ctx, q.x, q.y, q.kind, q.spin, 1);
    // You (or Bramble) with the basket.
    const who = this.bramble ? look('bramble_stand') : heroLook('up', Math.floor(this.time * 8));
    drawBig(ctx, who, this.x, 470, 3);
    this.drawBasket(ctx, this.x, BASKET_Y + 4);
    if (this.double > 0) drawText(ctx, 'x2', this.x, BASKET_Y - 54, { size: 22, align: 'center', color: '#ff8ad0', outline: '#08070d' });
  }

  paintHud(ctx) {
    drawText(ctx, `ROW ${this.streak}/5`, 180, 448, { size: 22, color: '#ffffff', outline: '#08070d' });
    this.drawMarks(ctx);
  }

  drawPetal(ctx, x, y, kind, spin, alpha) {
    ctx.globalAlpha = alpha;
    const flat = Math.abs(Math.cos(spin));
    const w = Math.max(2, Math.round(7 * flat));
    if (kind === 'leaf' || kind === 'lob') {
      ctx.fillStyle = '#3e7a34'; ctx.fillRect(Math.round(x - w / 2) - 1, Math.round(y) - 3, w + 2, 7);
      ctx.fillStyle = '#6aae4a'; ctx.fillRect(Math.round(x - w / 2), Math.round(y) - 2, w, 5);
      ctx.fillStyle = '#2a5a24'; ctx.fillRect(Math.round(x), Math.round(y) - 3, 1, 7);
    } else if (kind === 'gold') {
      ctx.fillStyle = '#c0921e'; ctx.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 10);
      ctx.fillStyle = '#fae890';
      for (const [dx, dy] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) ctx.fillRect(Math.round(x + dx) - 2, Math.round(y + dy) - 2, 4, 4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
    } else {
      ctx.fillStyle = '#e08eac'; ctx.fillRect(Math.round(x - w / 2), Math.round(y) - 2, w, 5);
      ctx.fillStyle = '#ffd6e4'; ctx.fillRect(Math.round(x - w / 2), Math.round(y) - 2, Math.max(1, w - 2), 2);
    }
    ctx.globalAlpha = 1;
  }

  drawBasket(ctx, x, y) {
    x = Math.round(x);
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - 28, y - 12, 56, 24);
    ctx.fillStyle = '#a07a44';
    for (let i = 0; i < 7; i++) ctx.fillRect(x - 26 + i * 8, y - 10, 5, 20);
    ctx.fillStyle = '#c89a5a'; ctx.fillRect(x - 30, y - 14, 60, 4);
    ctx.fillStyle = '#8a6438'; ctx.fillRect(x - 26, y - 4, 52, 3);
    // What's in it, peeking over the rim.
    ctx.fillStyle = this.bramble ? '#6aae4a' : '#f4b4ca';
    const n = Math.min(10, Math.max(0, this.bramble ? this.brambleShown : this.score));
    for (let i = 0; i < n; i++) ctx.fillRect(x - 22 + (i % 5) * 9, y - 17 - Math.floor(i / 5) * 3, 6, 3);
  }
}
