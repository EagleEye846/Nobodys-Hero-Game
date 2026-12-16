import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { drawBig, rand, clamp } from './moatGameKit.js';
import { StallGame, look, heroLook } from './stallKit.js';

// (draft, 14 Dec 2026) THE CORK-GUN GALLERY (the festival night, fn_8, the shooting alley; stall game 6). Three
// shelves of targets sliding at different speeds, a crosshair, ten corks. The move keys move the crosshair, Z fires
// (half a second to reload). Corks drop: aim a touch high for the far shelf (the first three corks draw a faint arc).
// Points: a tin cup 1; the small quick fox figure 3; the wishing doll 3 (it gets back up: two hits close together);
// the bell at the top 2 and one cork back. The stallholder ducks along behind the shelves, tidying: hit him and he
// yelps (no points, no penalty) and gets visibly more worried all game. Big slow cups on the near shelf are always there
// for a "good". Marks 6 / 12 / 18. Scene 2.31 plays in the first hello (only the top of Bramble's head shows over
// the counter). Charm: the Dented Cork. Figure: the Sharpshooter's Hat.
// The stallholder's lost spectacles (Bramble digs them out of the sawdust in fn_8; give them back: `fn8_specs_back`)
// mean the far shelf stands still for your next go: one easy go, once (`WORLD_STATE.festival.easyGallery`).
// BRAMBLE'S TURN: only the gun shows over the counter. His last cork goes off the bell, the lamp bracket and the
// stallholder, and takes down one more than you did.

const SHELVES = [
  { y: 168, speed: 70, drop: 16, far: true },    // the top shelf (far): the doll and the bell
  { y: 252, speed: 52, drop: 9 },                // the middle: cups and the fox
  { y: 334, speed: 30, drop: 3 },                // the near shelf: big slow cups
];
const CORKS = 10;
const RELOAD = 0.5;
const FLIGHT = 0.28;

export class CorkGalleryGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'gallery';
    this.textFile = 'interactions/festival_games_c.txt';
    this.title = 'THE CORK-GUN GALLERY';
    this.host = 'c7_gallery_stall';
    this.marks = [6, 12, 18];
    this.seconds = 30;
    this.figure = 'fn_fig_hat';
    this.charm = 'fn_dented_cork';
    this.rules = ['ARROWS aim, Z fires (ten corks). Corks drop: aim a touch high.',
      'Cup 1. Fox 3. Doll 3 (hit it twice, quick). Bell 2 and a cork back.'];
    this.reset();
    this.open();
  }

  reset() {
    this.aim = { x: 320, y: 300 };
    this.corks = CORKS;
    this.reload = 0;
    this.flying = [];
    this.shots = 0;
    this.worry = 0;
    this.over = false;
    this.overT = 0;
    this.trail = [];
    // Easy go: the spectacles are back, and this is the first go since.
    const f = this.fest;
    this.easy = !this.bramble && (WORLD_STATE.seenScenes ?? []).includes('fn8_specs_back') && !f.easyGallery;
    this.targets = [];
    const add = (shelf, kind, x, more = {}) => this.targets.push({ shelf, kind, x, down: 0, state: 'up', timer: 0, ...more });
    for (let i = 0; i < 5; i++) add(2, 'cup', 60 + i * 130, { big: true });
    for (let i = 0; i < 4; i++) add(1, 'cup', 40 + i * 160);
    add(1, 'fox', 130, { fast: 2.2 });
    add(0, 'doll', 200);
    add(0, 'doll', 520);
    add(0, 'cup', 360);
    this.bell = { x: 320, swing: 0, rung: 0, cool: 0 };
    this.keeper = { x: 100, dir: 1, yelp: 0, pause: 0 };
  }

  step(dt, keys) {
    const mx = (keys.isDown('right') ? 1 : 0) - (keys.isDown('left') ? 1 : 0);
    const my = (keys.isDown('down') ? 1 : 0) - (keys.isDown('up') ? 1 : 0);
    this.aim.x = clamp(this.aim.x + mx * 280 * dt, 30, 610);
    this.aim.y = clamp(this.aim.y + my * 280 * dt, 70, 380);
    if (this.reload > 0) this.reload -= dt;
    if (keys.wasPressed('confirm') && this.reload <= 0 && this.corks > 0) this.fire();
    // The shelves slide (wrapping round behind the canvas).
    for (const t of this.targets) {
      const s = SHELVES[t.shelf];
      if (!(this.easy && s.far)) t.x += s.speed * (t.fast ?? 1) * dt * (t.shelf === 1 ? -1 : 1);
      if (t.x > 660) t.x -= 700; if (t.x < -40) t.x += 700;
      if (t.down > 0) t.down -= dt;
      if (t.timer > 0) { t.timer -= dt; if (t.timer <= 0) t.state = 'up'; }
    }
    // The bell goes to and fro on a long cord over the top shelf; rung, it rocks and can't ring again till it settles.
    this.bell.swing *= Math.pow(0.4, dt);
    if (this.bell.cool > 0) this.bell.cool -= dt;
    this.bell.x = 320 + Math.sin(this.playT * 1.1) * 150;
    // The stallholder, ducking along behind the middle shelf, stopping to tidy.
    const k = this.keeper;
    if (k.yelp > 0) k.yelp -= dt;
    if (k.pause > 0) k.pause -= dt;
    else { k.x += k.dir * (60 + this.worry * 12) * dt; if (k.x > 600 || k.x < 40) { k.dir *= -1; k.pause = rand(0.6, 1.4); } if (Math.random() < dt * 0.25) k.pause = rand(0.5, 1); }
    // Corks in the air.
    for (const c of this.flying) {
      c.t += dt;
      if (c.t >= FLIGHT && !c.landed) { c.landed = true; this.land(c); }
    }
    this.flying = this.flying.filter((c) => c.t < FLIGHT + 0.3);
    if (this.corks <= 0 && !this.flying.some((c) => !c.landed)) {
      this.overT += dt;
      if (this.overT > 0.8) this.over = true;
    }
  }

  fire() {
    this.corks--;
    this.shots++;
    this.reload = RELOAD;
    // Where it comes down: lower than the aim, more for the far shelf.
    const shelf = this.shelfFor(this.aim.y);
    const drop = shelf ? SHELVES[SHELVES.indexOf(shelf)].drop : 6;
    this.flying.push({ x0: this.aim.x, y0: 470, x: this.aim.x, y: this.aim.y + drop, aimY: this.aim.y, t: 0, landed: false, show: this.shots <= 3, last: this.bramble && this.corks === 0 });
    sfx('pebble');
  }

  shelfFor(y) {
    let best = null;
    for (const s of SHELVES) if (!best || Math.abs(s.y - 26 - y) < Math.abs(best.y - 26 - y)) best = s;
    return best;
  }

  land(c) {
    if (c.show) this.trail.push({ x0: c.x0, y0: c.y0, x: c.x, y: c.y, aimY: c.aimY, t: 0 });
    // The bell, hung over the top shelf.
    if (Math.abs(c.x - this.bell.x) < 12 && Math.abs(c.y - 92) < 12 && this.bell.cool <= 0) {
      this.bell.swing = 0.6; this.bell.rung++; this.bell.cool = 2;
      // A cork back for the first three rings only (the stallholder only has so many).
      const back = this.bell.rung <= 3;
      this.score += 2; if (back) this.corks++;
      this.pop(this.bell.x, 70, back ? '+2  +1 CORK' : '+2', '#ffd24a');
      sfx('bell');
      return;
    }
    // The stallholder, ducking behind the middle shelf.
    const k = this.keeper;
    if (Math.abs(c.x - k.x) < 14 && c.y > 196 && c.y < 236) {
      k.yelp = 0.7; this.worry++; k.dir *= -1;
      this.pop(k.x, 190, 'OW!', '#ff8a6a');
      sfx('squeak');
      return;
    }
    for (const t of this.targets) {
      const s = SHELVES[t.shelf];
      if (t.down > 0 || t.state === 'down') continue;
      const w = t.big ? 20 : t.kind === 'fox' ? 9 : t.kind === 'doll' ? 11 : 13;
      const h = t.big ? 30 : 26;
      if (Math.abs(c.x - t.x) > w || c.y < s.y - h || c.y > s.y + 2) continue;
      if (t.kind === 'doll') {
        // Rocked back by the first cork; a second while it's still rocking knocks it flat. Too slow and it's back up.
        if (t.state === 'rock') { t.state = 'down'; t.timer = 2.4; this.score += 3; this.pop(t.x, s.y - 40, '+3', '#ff8ad0'); sfx('ping'); return; }
        t.state = 'rock'; t.timer = 1; this.pop(t.x, s.y - 40, 'AGAIN!', '#ffd0d8'); sfx('clack'); return;
      }
      t.down = t.kind === 'fox' ? 2.6 : 2;
      const p = t.kind === 'fox' ? 3 : 1;
      this.score += p;
      this.pop(t.x, s.y - 40, `+${p}`, p > 1 ? '#ffd24a' : '#ffffff');
      sfx(t.kind === 'fox' ? 'ping' : 'clink');
      return;
    }
    sfx('thunk');
  }

  // The bot: picks the shot worth most it can lead, a touch high for the drop.
  autoPlay(keys) {
    let best = null;
    const lead = FLIGHT;
    const consider = (x, y, value, drop) => {
      const d = Math.hypot(x - this.aim.x, y - drop - this.aim.y);
      const score = value * 100 - d;
      if (!best || score > best.score) best = { x, y: y - drop, score };
    };
    if (this.bell.cool <= 0) consider(320 + Math.sin((this.playT + FLIGHT) * 1.1) * 150, 88, this.bell.rung < 3 ? 4 : 1.6, 6);
    for (const t of this.targets) {
      if (t.down > 0 || t.state === 'down') continue;
      const s = SHELVES[t.shelf];
      const sp = this.easy && s.far ? 0 : s.speed * (t.fast ?? 1) * (t.shelf === 1 ? -1 : 1);
      // Where it'll be when the cork lands; plus, if the crosshair is still far off, the time to get there.
      const px = t.x + sp * lead;
      const reach = Math.max(0, Math.hypot(px - this.aim.x, s.y - 12 - s.drop - this.aim.y) - 12) / 280;
      const x = px + sp * reach;
      if (x < 30 || x > 610) continue;
      const v = t.kind === 'cup' ? 1 : t.kind === 'doll' ? (t.state === 'rock' ? 4 : 2) : 3;
      consider(x, s.y - 12, v, s.drop);
    }
    if (!best) return;
    const ex = best.x - this.aim.x; const ey = best.y - this.aim.y;
    if (ex > 4) keys.down.add('right'); else if (ex < -4) keys.down.add('left');
    if (ey > 4) keys.down.add('down'); else if (ey < -4) keys.down.add('up');
    if (Math.abs(ex) < 6 && Math.abs(ey) < 6 && this.reload <= 0) keys.pressed.add('confirm');
  }

  // --- Drawing ---
  paintGame(ctx) {
    // The alley's canvas, a striped back cloth, the lamp bracket.
    ctx.fillStyle = '#16142a'; ctx.fillRect(0, 0, 640, 480);
    for (let x = 0; x < 640; x += 32) { ctx.fillStyle = (x / 32) % 2 ? '#3a3062' : '#a8322a'; ctx.fillRect(x, 40, 32, 330); }
    ctx.fillStyle = 'rgba(10, 8, 20, 0.45)'; ctx.fillRect(0, 40, 640, 330);
    const warm = ctx.createRadialGradient(320, 200, 30, 320, 200, 380);
    warm.addColorStop(0, 'rgba(255, 180, 100, 0.25)'); warm.addColorStop(1, 'rgba(255, 180, 100, 0)');
    ctx.fillStyle = warm; ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#3a3c44'; ctx.fillRect(560, 46, 4, 40); ctx.fillRect(540, 46, 24, 4);
    // The bell, on its bracket over the top shelf.
    const bx = Math.round(this.bell.x);
    ctx.fillStyle = '#5a4435'; ctx.fillRect(150, 50, 340, 4); ctx.fillStyle = '#9c8256'; ctx.fillRect(bx - 1, 54, 2, 16);
    ctx.save(); ctx.translate(bx, 70); ctx.rotate(Math.sin(this.time * 12) * this.bell.swing);
    ctx.fillStyle = '#c0921e'; ctx.fillRect(-11, 4, 22, 20); ctx.fillStyle = '#e8c040'; ctx.fillRect(-8, 4, 8, 18); ctx.fillStyle = '#8a6418'; ctx.fillRect(-13, 22, 26, 4); ctx.fillRect(-2, 26, 4, 4);
    ctx.restore();
    // The stallholder behind the middle shelf (drawn first, so the shelf hides his legs).
    const k = this.keeper;
    const kl = look('c7f_gallery_stall');
    if (kl) drawBig(ctx, kl, k.x + (k.yelp > 0 ? Math.sin(this.time * 50) * 2 : 0), 250 - (k.yelp > 0 ? 8 : 0), 2, k.dir < 0);
    if (this.worry >= 2) drawText(ctx, this.worry >= 4 ? '!!' : '!', k.x, 168, { size: 20, align: 'center', color: '#ffb070', outline: '#08070d' });
    // The shelves and what's on them.
    SHELVES.forEach((s, i) => {
      ctx.fillStyle = '#6f563f'; ctx.fillRect(0, s.y, 640, 8); ctx.fillStyle = '#a68a6a'; ctx.fillRect(0, s.y, 640, 2); ctx.fillStyle = '#3a2c24'; ctx.fillRect(0, s.y + 8, 640, 4);
      for (const t of this.targets.filter((q) => q.shelf === i)) this.drawTarget(ctx, t, s.y);
    });
    // The counter, high: the hero over it (or, on Bramble's turn, only his gun).
    ctx.fillStyle = '#55402f'; ctx.fillRect(0, 384, 640, 96); ctx.fillStyle = '#8a6f52'; ctx.fillRect(0, 384, 640, 6); ctx.fillStyle = '#3a2c24'; ctx.fillRect(0, 390, 640, 3);
    for (let x = 10; x < 640; x += 80) { ctx.fillStyle = '#433228'; ctx.fillRect(x, 400, 60, 70); }
    if (this.mode === 'bramble') {
      // Only the gun shows over the counter. Ves calls it.
      ctx.fillStyle = '#3a2c24'; ctx.fillRect(this.aim.x - 3, 360, 6, 26); ctx.fillStyle = '#25262c'; ctx.fillRect(this.aim.x - 4, 352, 8, 10);
      ctx.fillStyle = '#c27a3a'; ctx.fillRect(this.aim.x - 8, 380, 16, 4);
      drawText(ctx, 'Ves: "Left. More left. Up."', 320, 360, { size: 20, align: 'center', color: '#e0c8ff', outline: '#08070d' });
    } else {
      drawBig(ctx, heroLook('up', 0), 320 + (this.aim.x - 320) * 0.15, 410, 3);
      ctx.fillStyle = '#3a2c24'; ctx.fillRect(320 + (this.aim.x - 320) * 0.15 - 2, 340, 4, 26);
    }
    // The corks: in flight, and the first three's faint arcs.
    for (const tr of this.trail) {
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.28)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tr.x0, tr.y0); ctx.quadraticCurveTo(tr.x0, (tr.y0 + tr.aimY) / 2 - 60, tr.x, tr.aimY); ctx.lineTo(tr.x, tr.y); ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const c of this.flying) {
      const k2 = Math.min(1, c.t / FLIGHT);
      const x = c.x0 + (c.x - c.x0) * k2;
      const y = c.y0 + (c.aimY - c.y0) * k2 - Math.sin(Math.PI * k2) * 40 + (c.y - c.aimY) * k2 * k2;
      ctx.fillStyle = '#c4aa80'; ctx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6); ctx.fillStyle = '#8a7052'; ctx.fillRect(Math.round(x) - 3, Math.round(y) + 1, 6, 2);
    }
    // The crosshair.
    if (this.mode === 'play' || this.mode === 'bramble') {
      const { x, y } = this.aim;
      ctx.fillStyle = '#ffe14d';
      ctx.fillRect(x - 14, y - 1, 9, 2); ctx.fillRect(x + 5, y - 1, 9, 2); ctx.fillRect(x - 1, y - 14, 2, 9); ctx.fillRect(x - 1, y + 5, 2, 9);
      ctx.fillStyle = this.reload > 0 ? '#8a86a0' : '#ffffff'; ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    if (this.easy && this.mode === 'play') drawText(ctx, 'The far shelf is standing still. (He can see.)', 320, 46, { size: 18, align: 'center', color: '#a8e0ff', outline: '#08070d' });
  }

  drawTarget(ctx, t, y) {
    const x = Math.round(t.x);
    if (t.kind === 'cup') {
      if (t.down > 0) { ctx.fillStyle = '#7a7f8a'; ctx.fillRect(x - 10, y - 6, 20, 6); return; }
      const w = t.big ? 18 : 12; const h = t.big ? 26 : 18;
      ctx.fillStyle = '#25262c'; ctx.fillRect(x - w / 2 - 1, y - h - 1, w + 2, h + 1);
      ctx.fillStyle = '#7a7f8a'; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = '#b4b8c0'; ctx.fillRect(x - w / 2 + 2, y - h, 3, h);
      ctx.fillStyle = '#d04a36'; ctx.fillRect(x - w / 2, y - h + 4, w, 3);
    } else if (t.kind === 'fox') {
      if (t.down > 0) return;
      ctx.fillStyle = '#c0401e'; ctx.fillRect(x - 6, y - 16, 12, 14); ctx.fillRect(x - 6, y - 22, 4, 6); ctx.fillRect(x + 2, y - 22, 4, 6);
      ctx.fillStyle = '#fff4e8'; ctx.fillRect(x - 4, y - 9, 8, 5); ctx.fillStyle = '#1c2029'; ctx.fillRect(x - 3, y - 13, 2, 2); ctx.fillRect(x + 1, y - 13, 2, 2);
      ctx.fillStyle = '#ee7a26'; ctx.fillRect(x + 6, y - 8, 6, 4);
    } else {
      // The wishing doll: round, red, one painted eye. Knocked once it rocks back, and gets back up.
      const lean = t.state === 'down' ? 1.45 : t.state === 'rock' ? 0.35 + Math.sin(this.time * 9) * 0.25 : 0;
      ctx.save(); ctx.translate(x, y); ctx.rotate(lean);
      ctx.fillStyle = '#6e1f1c'; ctx.beginPath(); ctx.ellipse(0, -12, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d04a36'; ctx.beginPath(); ctx.ellipse(0, -12, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f6efda'; ctx.fillRect(-6, -19, 12, 8); ctx.fillStyle = '#1c2029'; ctx.fillRect(-4, -17, 3, 3);
      ctx.fillStyle = '#e8c040'; ctx.fillRect(-6, -6, 12, 2);
      ctx.restore();
    }
  }

  paintHud(ctx) {
    drawText(ctx, `CORKS ${this.corks}`, 180, 448, { size: 22, color: '#ffffff', outline: '#08070d' });
    this.drawMarks(ctx);
  }

  // Back with his spectacles on, the first go since: he says so.
  open() {
    const goes = this.fest.goes[this.key] ?? 0;
    const specs = (WORLD_STATE.seenScenes ?? []).includes('fn8_specs_back') && !this.fest.easyGallery;
    this.say(goes ? (specs ? 'gallery_again_specs' : 'gallery_again') : 'gallery_hello', null, () => this.offer());
  }

  afterEnd() {
    if (this.easy) { this.fest.easyGallery = true; this.easy = false; }
  }
}
