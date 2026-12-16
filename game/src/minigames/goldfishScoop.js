import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand, clamp } from './moatGameKit.js';
import { StallGame, look, heroLook } from './stallKit.js';

// (draft, 14 Dec 2026) GOLDFISH SCOOPING (the festival night, fn_6; stall game 1). 30 seconds, three paper scoops.
// A round tub from above: quick little fish, fat slow ones, a lily pad, and the Duchess going round the rim at her own
// pace. MOVE the scoop, HOLD Z to dip it, let go to lift: whatever's over the middle of the scoop when you lift is
// caught. Paper soaks: the ring darkens while it's under, and about 1.3 seconds under tears it (it dries slowly out of
// the water). Fat fish soak it a little more as they come up. Fish notice a dipped scoop's shadow after a moment and
// dart away, so you dip AHEAD of them: quick dips are always safe, greed tears paper.
// Points: little fish 1, fat fish 2, the Duchess 5. She slides out of a scoop more than half soaked; she slows at the
// lily pad to nibble (three bubbles first). Marks 5 / 9 / 14. Charm: the Torn Scoop.

const CX = 320;
const CY = 250;
const R = 172;
const SOAK = 1.3;
const NET = 20;
const PAD = { ang: -0.6 };
const padXY = () => ({ x: CX + Math.cos(PAD.ang) * (R - 34), y: CY + Math.sin(PAD.ang) * (R - 34) * 0.82 });
const KINDS = {
  small: { points: 1, speed: [70, 95], len: 4, notice: 0.42, color: ['#f06a2a', '#ffb060'], wet: 0 },
  fat: { points: 2, speed: [34, 46], len: 6, notice: 0.6, color: ['#e8462a', '#ff9a5a'], wet: 0.22 },
  duchess: { points: 5, speed: [26, 26], len: 8, notice: 9, color: ['#f0782a', '#fff0e0'], wet: 0.12 },
};

export class GoldfishGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'goldfish';
    this.title = 'GOLDFISH SCOOPING';
    this.host = 'c7_goldfish_stall';
    this.marks = [5, 9, 14];
    this.seconds = 30;
    this.figure = 'fn_fig_scooper';
    this.charm = 'fn_torn_scoop';
    this.rules = ['MOVE the scoop. HOLD Z to dip, let go to lift.',
      'Lift with a fish in the middle. Quick dips save paper.'];
    this.fish = [];
    this.reset();
    this.open();
  }

  reset() {
    this.scoops = 3;
    this.net = { x: CX, y: CY + 60, dipped: false, wet: 0, torn: 0, under: 0 };
    this.fish = [];
    for (let i = 0; i < 7; i++) this.fish.push(this.newFish('small'));
    for (let i = 0; i < 3; i++) this.fish.push(this.newFish('fat'));
    this.duchess = { kind: 'duchess', phi: rand(0, 6.28), x: 0, y: 0, ang: 0, speed: 26, at: 'rim', padT: 0, nextPad: rand(4, 6), bubbles: 0, back: 0 };
    this.placeDuchess();
    this.caught = [];
    this.splashes = [];
    this.over = false;
  }

  newFish(kind) {
    const a = rand(0, 6.28);
    const d = rand(20, R - 50);
    const k = KINDS[kind];
    return { kind, x: CX + Math.cos(a) * d, y: CY + Math.sin(a) * d * 0.82, ang: rand(0, 6.28), speed: rand(...k.speed), turn: 0, notice: null, flee: 0, wig: rand(0, 6) };
  }

  placeDuchess() {
    const d = this.duchess;
    d.x = CX + Math.cos(d.phi) * (R - 34);
    d.y = CY + Math.sin(d.phi) * (R - 34) * 0.82;
    d.ang = d.phi + Math.PI / 2;
  }

  inTub(x, y) { return Math.hypot((x - CX), (y - CY) / 0.82) < R - 14; }

  step(dt, keys) {
    const n = this.net;
    // The scoop.
    if (n.torn > 0) {
      n.torn -= dt;
      if (n.torn <= 0) { n.wet = 0; if (this.scoops <= 0) this.over = true; }
    } else {
      const mx = (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
      const my = (keys.isDown('down') ? 1 : 0) - (keys.isDown('up') ? 1 : 0);
      const sp = n.dipped ? 120 : 220;
      const nx = n.x + mx * sp * dt;
      const ny = n.y + my * sp * dt;
      if (this.inTub(nx, n.y)) n.x = nx;
      if (this.inTub(n.x, ny)) n.y = ny;
      const hold = keys.isDown('confirm');
      if (hold && !n.dipped) this.dip();
      else if (!hold && n.dipped) this.lift();
      if (n.dipped) {
        n.wet += dt / SOAK;
        n.under += dt;
        if (n.wet >= 1) this.tear('The paper goes.');
      } else n.wet = Math.max(0, n.wet - dt * 0.1);
    }
    // The fish.
    for (const f of this.fish) this.swim(f, dt);
    this.swimDuchess(dt);
    for (const s of this.splashes) s.t += dt;
    this.splashes = this.splashes.filter((s) => s.t < 0.6);
    // The stallholder tips a few more in now and then.
    const small = this.fish.filter((f) => f.kind === 'small').length;
    const fat = this.fish.filter((f) => f.kind === 'fat').length;
    if (small < 6 && Math.random() < dt * 0.8) this.fish.push(this.newFish('small'));
    if (fat < 2 && Math.random() < dt * 0.5) this.fish.push(this.newFish('fat'));
  }

  swim(f, dt) {
    const n = this.net;
    f.wig += dt * (f.flee > 0 ? 18 : 9);
    // Noticing a dipped scoop's shadow: a moment, then off.
    const near = n.dipped && Math.hypot(f.x - n.x, f.y - n.y) < 70;
    if (near && f.notice === null) f.notice = KINDS[f.kind].notice;
    if (!near) f.notice = null;
    if (f.notice !== null) {
      f.notice -= dt;
      if (f.notice <= 0) { f.notice = null; this.startle(f); }
    }
    if (f.flee > 0) f.flee -= dt;
    else {
      f.turn += rand(-1, 1) * dt * 2;
      f.turn = clamp(f.turn, -1.2, 1.2);
      f.ang += f.turn * dt;
    }
    const sp = f.speed * (f.flee > 0 ? 2.2 : 1);
    let nx = f.x + Math.cos(f.ang) * sp * dt;
    let ny = f.y + Math.sin(f.ang) * sp * dt * 0.82;
    if (!this.inTub(nx, ny)) {
      f.ang = Math.atan2((CY - f.y) / 0.82, CX - f.x) + rand(-0.5, 0.5);
      nx = f.x; ny = f.y;
    }
    f.x = nx; f.y = ny;
  }

  startle(f) {
    const n = this.net;
    f.ang = Math.atan2(f.y - n.y, f.x - n.x) + rand(-0.4, 0.4);
    f.flee = 0.6;
  }

  swimDuchess(dt) {
    const d = this.duchess;
    if (d.back > 0) { d.back -= dt; return; }
    if (d.at === 'pad') {
      d.padT -= dt;
      if (d.padT <= 0) { d.at = 'rim'; d.nextPad = rand(7, 9); }
      return;
    }
    d.nextPad -= dt;
    // Three bubbles, then she stops at the pad when she gets there.
    if (d.nextPad <= 1.2) d.bubbles += dt;
    d.phi += (d.speed / (R - 34)) * dt;
    this.placeDuchess();
    const p = padXY();
    if (d.nextPad <= 0 && Math.hypot(d.x - p.x, d.y - p.y) < 14) { d.at = 'pad'; d.padT = 2.6; d.bubbles = 0; }
  }

  dip() {
    const n = this.net;
    n.dipped = true;
    n.under = 0;
    sfx('splash');
    this.splashes.push({ x: n.x, y: n.y, t: 0 });
    // Straight down on top of a fish: it's off at once.
    for (const f of this.fish) if (Math.hypot(f.x - n.x, f.y - n.y) < 26) this.startle(f);
  }

  lift() {
    const n = this.net;
    n.dipped = false;
    const over = this.fish.filter((f) => Math.hypot(f.x - n.x, f.y - n.y) < NET);
    const d = this.duchess;
    const duchessOver = d.back <= 0 && Math.hypot(d.x - n.x, d.y - n.y) < NET + 2;
    if (!over.length && !duchessOver) return;
    for (const f of over) n.wet += KINDS[f.kind].wet;
    if (duchessOver) n.wet += KINDS.duchess.wet;
    if (n.wet >= 1) { this.tear('Too heavy. The paper goes, and the fish go with it.'); return; }
    for (const f of over) {
      this.fish.splice(this.fish.indexOf(f), 1);
      this.score += KINDS[f.kind].points;
      this.caught.push(f.kind);
      this.pop(f.x, f.y - 16, `+${KINDS[f.kind].points}`);
      sfx('pickup');
    }
    if (duchessOver) {
      if (n.wet > 0.5) {
        this.pop(d.x, d.y - 18, 'SHE SLIDES OFF', '#ffb0b0');
        sfx('splash');
      } else {
        this.score += 5;
        this.caught.push('duchess');
        this.pop(d.x, d.y - 18, 'THE DUCHESS! +5', '#ff8ad0');
        sfx('ping');
        // Into a bowl, admired, and back in the tub a moment later.
        d.back = 2.5;
        d.at = 'rim';
        d.nextPad = rand(7, 9);
      }
    }
  }

  tear(why) {
    const n = this.net;
    n.dipped = false;
    n.torn = 0.9;
    this.scoops--;
    sfx('rustle');
    this.pop(n.x, n.y - 22, 'RIP!', '#ffffff');
    if (why && this.mode === 'play' && this.scoops > 0) this.pops.push({ x: 320, y: 70, text: why, color: '#e8e4f4', t: 0 });
  }

  // --- The bot: the nearest fish not running, scoop ahead of it, dip just before, lift when it's over the middle ---
  autoPlay(keys) {
    const n = this.net;
    if (n.torn > 0) return;
    const d = this.duchess;
    const fish = [...this.fish];
    if (d.back <= 0) fish.push(d);
    const goDuchess = d.at === 'pad' && d.back <= 0 && n.wet < 0.25;
    const pick = goDuchess ? d : fish.filter((f) => !(f.flee > 0) && f !== d)
      .sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y))[0];
    if (n.dipped) {
      const over = fish.some((f) => Math.hypot(f.x - n.x, f.y - n.y) < NET - 6);
      if (!over && n.wet < 0.55 && n.under < 0.6) keys.down.add('confirm');
      return;
    }
    if (!pick) return;
    const lead = pick === d ? 0 : 34;
    const tx = pick.x + Math.cos(pick.ang) * lead;
    const ty = pick.y + Math.sin(pick.ang) * lead * 0.82;
    if (tx > n.x + 3) keys.down.add('right');
    if (tx < n.x - 3) keys.down.add('left');
    if (ty > n.y + 3) keys.down.add('down');
    if (ty < n.y - 3) keys.down.add('up');
    const close = Math.hypot(tx - n.x, ty - n.y) < 10 && Math.hypot(pick.x - n.x, pick.y - n.y) < (pick === d ? 12 : 40);
    if (close && n.wet < 0.3) keys.down.add('confirm');
  }

  // --- Drawing ---
  paintGame(ctx) {
    // The stall at night: a warm lantern-less dark, the cooking fire's glow from the left.
    const bg = ctx.createLinearGradient(0, 0, 0, 480);
    bg.addColorStop(0, '#1a1830');
    bg.addColorStop(1, '#3a2a30');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = 'rgba(255,150,70,0.10)';
    ctx.fillRect(0, 0, 640, 480);
    // The planks round the tub.
    ctx.fillStyle = '#5a3e2c';
    for (let y = 40; y < 470; y += 18) { ctx.fillRect(0, y, 640, 16); }
    ctx.fillStyle = '#4a3222';
    for (let y = 40; y < 470; y += 18) for (let x = (y * 7) % 90; x < 640; x += 90) ctx.fillRect(x, y, 2, 16);
    // The tub: a wooden rim, blue paint inside, water.
    this.ellipse(ctx, CX, CY + 8, R + 16, (R + 16) * 0.82, '#2a1a14');
    this.ellipse(ctx, CX, CY, R + 14, (R + 14) * 0.82, '#8a6a46');
    this.ellipse(ctx, CX, CY, R + 6, (R + 6) * 0.82, '#a8845a');
    this.ellipse(ctx, CX, CY, R, R * 0.82, '#2e6aa8');
    this.ellipse(ctx, CX, CY + 6, R - 8, (R - 8) * 0.8, '#3a7ec0');
    // Ripples drifting.
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 12; i++) {
      const a = i * 0.52 + this.time * 0.2;
      const r = 40 + (i * 37) % (R - 50);
      ctx.fillRect(Math.round(CX + Math.cos(a) * r), Math.round(CY + Math.sin(a) * r * 0.82), 12, 2);
    }
    // The lily pad.
    const p = padXY();
    this.ellipse(ctx, p.x, p.y, 20, 15, '#2e7a3a');
    this.ellipse(ctx, p.x - 2, p.y - 2, 15, 11, '#46a050');
    ctx.fillStyle = '#3a7ec0';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 22, p.y - 6); ctx.lineTo(p.x + 22, p.y + 6); ctx.fill();
    ctx.fillStyle = '#f4b4ca'; ctx.fillRect(Math.round(p.x - 8), Math.round(p.y - 6), 6, 6); ctx.fillStyle = '#ffe0ea'; ctx.fillRect(Math.round(p.x - 7), Math.round(p.y - 5), 3, 3);
    // Fish (under the scoop if it's dipped, over a lifted one's shadow).
    for (const f of this.fish) this.drawFish(ctx, f);
    const d = this.duchess;
    if (d.back <= 0) {
      this.drawFish(ctx, d);
      if (d.bubbles > 0 && d.at === 'rim') {
        ctx.fillStyle = '#e8f6ff';
        for (let i = 0; i < 3; i++) if (d.bubbles > i * 0.35) ctx.fillRect(Math.round(d.x + 10 + i * 3), Math.round(d.y - 10 - i * 7 - (d.bubbles * 10) % 6), 3, 3);
      }
    }
    for (const s of this.splashes) {
      ctx.strokeStyle = `rgba(255,255,255,${0.6 - s.t})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, 14 + s.t * 50, (14 + s.t * 50) * 0.7, 0, 0, Math.PI * 2); ctx.stroke();
    }
    this.drawNet(ctx);
    // Who's playing, kneeling at the tub's edge; the stallholder watching; the bowl of fish so far.
    const t = this.time;
    if (this.bramble) {
      drawBig(ctx, look('bramble_stand'), 110, 470, 3);
      drawBig(ctx, look('vesper_stand'), 560, 470, 3);
    } else {
      drawBig(ctx, heroLook('up', 0), 110, 470, 3);
      drawBig(ctx, look('bramble_stand'), 560, 470, 3);
    }
    drawBig(ctx, look('c7f_goldfish_stall'), 560, 150, 3);
    drawText(ctx, `SCOOPS ${'O'.repeat(Math.max(0, this.scoops))}`, 210, 448, { size: 24, color: '#ffffff', outline: '#08070d' });
    this.drawBowl(ctx, 470, 400);
    void t;
  }

  ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // A fish seen from above, built of 3-pixel squares along its heading: a fat head, a body tapering, a fanned tail.
  drawFish(ctx, f) {
    const k = KINDS[f.kind];
    const u = 3;
    const dx = Math.cos(f.ang);
    const dy = Math.sin(f.ang) * 0.82;
    const wig = Math.sin(f.wig) * 0.35;
    const sq = (x, y, c, s = u) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x / u) * u, Math.round(y / u) * u, s, s); };
    // Shadow on the tub floor.
    ctx.fillStyle = 'rgba(10,30,60,0.35)';
    ctx.fillRect(Math.round(f.x - k.len * 2), Math.round(f.y + 6), k.len * 4, 4);
    const w = f.kind === 'small' ? 1 : f.kind === 'fat' ? 2 : 2;
    for (let i = 0; i < k.len; i++) {
      const bend = wig * (i / k.len) * (i / k.len) * 2;
      const ax = Math.cos(f.ang + bend);
      const ay = Math.sin(f.ang + bend) * 0.82;
      const x = f.x - ax * i * u;
      const y = f.y - ay * i * u;
      const half = Math.max(0, Math.round(w * (1 - i / (k.len + 1)) + (i < 2 ? 0 : 0)));
      for (let j = -half; j <= half; j++) sq(x - ay * j * u, y + ax * j * u, i === 0 ? k.color[1] : (j === 0 ? k.color[0] : k.color[1]));
    }
    // The tail fan.
    const tb = f.ang + wig * 2;
    const tx = f.x - Math.cos(tb) * k.len * u;
    const ty = f.y - Math.sin(tb) * k.len * u * 0.82;
    sq(tx - (-dy) * u, ty - dx * u, k.color[1]);
    sq(tx + (-dy) * u, ty + dx * u, k.color[1]);
    sq(tx - Math.cos(tb) * u - (-dy) * u * 2, ty - Math.sin(tb) * u - dx * u * 2, '#ffd8b0');
    sq(tx - Math.cos(tb) * u + (-dy) * u * 2, ty - Math.sin(tb) * u + dx * u * 2, '#ffd8b0');
    // Eyes.
    sq(f.x + dx * u - dy * u, f.y + dy * u + dx * u, '#1a1418', 2);
    sq(f.x + dx * u + dy * u, f.y + dy * u - dx * u, '#1a1418', 2);
    // The Duchess's white patches and her little pink bow.
    if (f.kind === 'duchess') {
      sq(f.x - dx * 3 * u, f.y - dy * 3 * u, '#fff6ec');
      sq(f.x - dx * 5 * u + dy * u, f.y - dy * 5 * u - dx * u, '#fff6ec');
      sq(f.x - dx * u, f.y - dy * u - 4, '#ff8ab4', 4);
    }
    if (f.notice !== null && f.notice < 0.3) drawText(ctx, '!', f.x, f.y - 22, { size: 18, align: 'center', color: '#ffffff', outline: '#08070d' });
  }

  drawNet(ctx) {
    const n = this.net;
    const x = Math.round(n.x);
    const y = Math.round(n.y);
    const r = n.dipped ? 21 : 24;
    // Its shadow, then the handle and frame.
    if (!n.dipped) this.ellipse(ctx, x + 6, y + 10, r, r * 0.7, 'rgba(10,30,60,0.35)');
    ctx.fillStyle = '#c8303a';
    ctx.fillRect(x + r - 4, y + 2, 34, 6);
    ctx.fillStyle = '#e85a6a';
    ctx.fillRect(x + r - 4, y + 2, 34, 2);
    this.ellipse(ctx, x, y, r + 3, (r + 3) * 0.85, '#c8303a');
    if (n.torn > 0) {
      // Torn: a ragged hole with flaps.
      this.ellipse(ctx, x, y, r, r * 0.85, n.dipped ? '#3a7ec0' : '#2e6aa8');
      ctx.fillStyle = '#d8d2c4';
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7;
        ctx.fillRect(Math.round(x + Math.cos(a) * (r - 4)) - 2, Math.round(y + Math.sin(a) * (r - 4) * 0.85) - 2, 5, 4);
      }
      return;
    }
    // The paper: white, greying with the soak from the rim in, see-through while it's under.
    const wet = n.wet;
    const paper = `rgba(${Math.round(250 - wet * 80)},${Math.round(248 - wet * 70)},${Math.round(240 - wet * 40)},${n.dipped ? 0.55 : 0.95})`;
    this.ellipse(ctx, x, y, r, r * 0.85, paper);
    if (wet > 0.05) {
      ctx.strokeStyle = `rgba(120,130,150,${0.3 + wet * 0.6})`;
      ctx.lineWidth = 2 + wet * 6;
      ctx.beginPath(); ctx.ellipse(x, y, r - 1, (r - 1) * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // The soak gauge over it.
    if (wet > 0.02) {
      ctx.fillStyle = '#08070d'; ctx.fillRect(x - 20, y - r - 14, 40, 7);
      ctx.fillStyle = wet > 0.7 ? '#ff6a5a' : wet > 0.45 ? '#ffd24a' : '#8fe08a';
      ctx.fillRect(x - 19, y - r - 13, Math.round(38 * Math.min(1, wet)), 5);
    }
    if (n.dipped) { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, r + 7, (r + 7) * 0.7, 0, 0, Math.PI * 2); ctx.stroke(); }
  }

  drawBowl(ctx, x, y) {
    this.ellipse(ctx, x, y, 36, 26, 'rgba(200,230,255,0.35)');
    this.ellipse(ctx, x, y + 4, 32, 20, 'rgba(90,160,220,0.55)');
    ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 14, 26, 6, 0, 0, Math.PI * 2); ctx.stroke();
    this.caught.slice(-10).forEach((kind, i) => {
      ctx.fillStyle = kind === 'duchess' ? '#ff8ab4' : KINDS[kind].color[0];
      ctx.fillRect(x - 24 + (i % 5) * 11, y - 4 + Math.floor(i / 5) * 9 + Math.round(Math.sin(this.time * 3 + i) * 2), kind === 'small' ? 6 : 9, 4);
    });
  }
}
