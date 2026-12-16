import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig, rand } from './moatGameKit.js';
import { StallGame, look } from './stallKit.js';

// (draft, 14 Dec 2026) MASK MATCH (the festival night, fn_7, the mask-maker's second table; stall game 4). Sixteen
// masks face-down on a board, four by four, and a sand timer: 35 seconds. The move keys move the cursor, Z turns a
// mask; turn two: a pair stays up, a miss turns back. The kind trick: a face-down mask can't keep still, and each
// kind wobbles its own way (the sleeper rises and falls, the snorer the same but quick, the giggler shakes, the
// shiverer trembles, the sulker leans away left, the other sulker right, the winkers twitch one side), so you can
// find pairs by watching, without remembering anything. Halfway, the mask-maker "tidies": two unmatched masks swap
// places, slowly, in plain sight. Score: a pair 1; all eight with 8 s of sand left is one more (9), so the marks are
// 4 / 7 / 9 (the plan's "4 pairs / 7 pairs / all 8 with 8 s left").
// Scene 2.27 plays in the first hello. Charm: the Two-Faced Charm. Figure: the One-Eyed Figure.
// BRAMBLE'S TURN: he turns them all over at once "to have a look". The mask-maker lets him.

const KINDS = ['fox', 'oni', 'carp', 'tiger', 'cat', 'smile', 'tanuki', 'oneeye'];
// Each kind's wobble when face-down: [style, speed]. Pairs share theirs.
const WOBBLES = {
  fox: ['rise', 1.1], oni: ['rise', 3.2], carp: ['shake', 9], tiger: ['shiver', 22],
  cat: ['lean', -1], smile: ['lean', 1], tanuki: ['wink', -1], oneeye: ['wink', 1],
};
const COLS = 4;
const CELL = 86;
const X0 = 320 - (COLS * CELL) / 2 + CELL / 2;
const Y0 = 118;
const TIDY_AT = 16;

export class MaskMatchGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'masks';
    this.textFile = 'interactions/festival_games_c.txt';
    this.title = 'MASK MATCH';
    this.host = 'c7_mask_maker';
    this.marks = [4, 7, 9];
    this.seconds = 35;
    this.figure = 'fn_fig_one_eyed';
    this.charm = 'fn_two_faced';
    this.rules = ['ARROWS to move, Z to turn a mask. Find the pairs.',
      'Face-down, each kind wobbles its own way. Watch them.'];
    this.reset();
    this.open();
  }

  reset() {
    const deck = [...KINDS, ...KINDS];
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    this.cards = deck.map((kind, i) => ({ kind, i, up: false, done: false, flip: 0, ph: rand(0, 6.28), dx: 0, dy: 0 }));
    this.cursor = 5;
    this.open1 = null;
    this.open2 = null;
    this.shutIn = 0;
    this.pairs = 0;
    this.tidy = null;
    this.tidied = false;
    this.peek = 0;
    this.seen = new Map();
    this.over = false;
    this.botWait = 0;
    if (this.bramble) { this.peek = 1.2; sfx('clack'); }
  }

  cellAt(i) { return { x: X0 + (i % COLS) * CELL, y: Y0 + Math.floor(i / COLS) * CELL }; }

  step(dt, keys) {
    for (const c of this.cards) c.flip += ((c.up || c.done || this.peek > 0 ? 1 : 0) - c.flip) * Math.min(1, dt * 14);
    if (this.peek > 0) { this.peek -= dt; if (this.peek > 0) return; }
    // The cursor.
    let col = this.cursor % COLS;
    let row = Math.floor(this.cursor / COLS);
    if (keys.wasPressed('left')) col = (col + COLS - 1) % COLS;
    if (keys.wasPressed('right')) col = (col + 1) % COLS;
    if (keys.wasPressed('up')) row = (row + 3) % 4;
    if (keys.wasPressed('down')) row = (row + 1) % 4;
    if (col * 1 + row * COLS !== this.cursor) { this.cursor = col + row * COLS; sfx('move'); }
    // The tidy: halfway, two unmatched face-down masks slowly trade places.
    if (!this.tidied && this.playT >= TIDY_AT && !this.bramble) this.startTidy();
    if (this.tidy) {
      const t = this.tidy;
      t.t += dt;
      const k = Math.min(1, t.t / t.len);
      const a = this.cellAt(t.a); const b = this.cellAt(t.b);
      const lift = Math.sin(Math.PI * k) * 26;
      this.cards[t.a].dx = (b.x - a.x) * k; this.cards[t.a].dy = (b.y - a.y) * k - lift;
      this.cards[t.b].dx = (a.x - b.x) * k; this.cards[t.b].dy = (a.y - b.y) * k + lift * 0.4;
      if (k >= 1) {
        const ca = this.cards[t.a]; const cb = this.cards[t.b];
        ca.dx = ca.dy = cb.dx = cb.dy = 0;
        [this.cards[t.a], this.cards[t.b]] = [cb, ca];
        // What the bot remembered moves with them (it watched).
        const ka = this.seen.get(t.a); const kb = this.seen.get(t.b);
        this.seen.delete(t.a); this.seen.delete(t.b);
        if (ka) this.seen.set(t.b, ka);
        if (kb) this.seen.set(t.a, kb);
        this.tidy = null;
      }
      return;
    }
    // A miss turning back.
    if (this.shutIn > 0) {
      this.shutIn -= dt;
      if (this.shutIn <= 0) {
        this.cards[this.open1].up = false; this.cards[this.open2].up = false;
        this.open1 = this.open2 = null;
      }
      return;
    }
    if (keys.wasPressed('confirm')) this.turn(this.cursor);
  }

  startTidy() {
    this.tidied = true;
    const free = this.cards.map((c, i) => (!c.done && !c.up ? i : -1)).filter((i) => i >= 0);
    const pick = free.filter((i) => free.some((j) => j !== i && this.cards[j].kind !== this.cards[i].kind));
    if (pick.length < 2 || this.shutIn > 0) return;
    const a = pick[Math.floor(Math.random() * pick.length)];
    const others = pick.filter((j) => this.cards[j].kind !== this.cards[a].kind);
    const b = others[Math.floor(Math.random() * others.length)];
    this.tidy = { a, b, t: 0, len: 1.8 };
    this.pop(320, 96, 'TIDYING!', '#ffd0a0');
    sfx('creak');
  }

  turn(i) {
    const c = this.cards[i];
    if (c.up || c.done) return;
    c.up = true;
    sfx('flutter');
    this.seen.set(i, c.kind);
    if (this.open1 === null) { this.open1 = i; return; }
    this.open2 = i;
    const a = this.cards[this.open1];
    if (a.kind === c.kind) {
      a.done = c.done = true;
      this.pairs++;
      this.score = this.pairs;
      const at = this.cellAt(i);
      this.pop(at.x, at.y - 30, '+1', '#ffe14d');
      sfx('ping');
      this.open1 = this.open2 = null;
      if (this.pairs === 8) {
        if (this.seconds - this.playT >= 8) { this.score = 9; this.pop(320, 90, 'SAND TO SPARE! +1', '#ff8ad0'); sfx('shimmer'); }
        this.over = true;
      }
    } else {
      this.shutIn = 0.7;
      sfx('thud');
    }
  }

  // The bot: a known pair first; else a mask it hasn't seen; second pick its match if known.
  autoPlay(keys) {
    if (this.peek > 0 || this.tidy || this.shutIn > 0) return;
    this.botWait -= 1 / 60;
    if (this.botWait > 0) return;
    const sure = this.bramble;
    const free = this.cards.map((c, i) => (!c.done && !c.up ? i : -1)).filter((i) => i >= 0);
    let target = null;
    const knownKind = (i) => (sure ? this.cards[i].kind : this.seen.get(i));
    if (this.open1 !== null) {
      const want = this.cards[this.open1].kind;
      target = free.find((i) => knownKind(i) === want) ?? free.find((i) => !this.seen.has(i)) ?? free[0];
    } else {
      for (const i of free) {
        const k = knownKind(i);
        if (k && free.some((j) => j !== i && knownKind(j) === k)) { target = i; break; }
      }
      if (target === null) target = free.find((i) => !this.seen.has(i)) ?? free[0];
    }
    if (target === undefined || target === null) return;
    if (target === this.cursor) { keys.pressed.add('confirm'); this.botWait = sure ? 0.05 : 0.25; return; }
    const tc = target % COLS; const tr = Math.floor(target / COLS);
    const cc = this.cursor % COLS; const cr = Math.floor(this.cursor / COLS);
    if (tc > cc) keys.pressed.add('right'); else if (tc < cc) keys.pressed.add('left');
    else if (tr > cr) keys.pressed.add('down'); else keys.pressed.add('up');
    this.botWait = sure ? 0.02 : 0.12;
  }

  // --- Drawing ---
  paintGame(ctx) {
    ctx.fillStyle = '#17142a'; ctx.fillRect(0, 0, 640, 480);
    // The stall's canvas back, hung with masks for sale, and a lamp-warm glow on the board.
    ctx.fillStyle = '#2a2448'; ctx.fillRect(0, 40, 640, 40);
    for (let x = 0; x < 640; x += 40) { ctx.fillStyle = (x / 40) % 2 ? '#3a3062' : '#2e2852'; ctx.fillRect(x, 40, 40, 40); }
    for (let i = 0; i < 9; i++) this.drawMask(ctx, 40 + i * 70, 62, KINDS[i % 8], 0.55, 1);
    const glow = ctx.createRadialGradient(320, 280, 40, 320, 280, 340);
    glow.addColorStop(0, 'rgba(255, 170, 90, 0.22)'); glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 640, 480);
    // The board: dark lacquer with a red rim.
    ctx.fillStyle = '#5a1e1a'; ctx.fillRect(X0 - CELL / 2 - 14, Y0 - CELL / 2 - 14, COLS * CELL + 28, 4 * CELL + 28);
    ctx.fillStyle = '#2a1a16'; ctx.fillRect(X0 - CELL / 2 - 8, Y0 - CELL / 2 - 8, COLS * CELL + 16, 4 * CELL + 16);
    // The sand timer, on the right.
    this.drawTimer(ctx, 586, 250);
    // The mask-maker beside the board.
    drawBig(ctx, look('c7f_mask_maker'), 56, 430, 3);
    this.cards.forEach((c, i) => {
      const at = this.cellAt(i);
      const sel = i === this.cursor && this.mode === 'play';
      this.drawCard(ctx, at.x + c.dx, at.y + c.dy, c, sel);
    });
    if (this.peek > 0) drawText(ctx, '"Just having a look!"', 320, 470 - 50, { size: 22, align: 'center', color: '#ffb070', outline: '#08070d' });
  }

  drawCard(ctx, x, y, c, sel) {
    const t = this.time + c.ph;
    let ox = 0; let oy = 0; let tilt = 0; let wink = 0;
    if (c.flip < 0.5 && !c.done) {
      const [style, sp] = WOBBLES[c.kind];
      if (style === 'rise') oy = Math.sin(t * sp) * 3;
      if (style === 'shake') ox = Math.sin(t * sp) * 2;
      if (style === 'shiver') ox = (Math.sin(t * sp) > 0 ? 1 : -1);
      if (style === 'lean') tilt = sp * (0.12 + Math.sin(t * 1.4) * 0.05);
      if (style === 'wink') wink = Math.sin(t * 2.6) > 0.7 ? sp : 0;
    }
    ctx.save();
    ctx.translate(Math.round(x + ox), Math.round(y + oy));
    ctx.rotate(tilt);
    if (sel) { ctx.fillStyle = '#ffe14d'; ctx.fillRect(-37, -37, 74, 74); ctx.fillStyle = '#2a1a16'; ctx.fillRect(-33, -33, 66, 66); }
    const w = Math.max(0.08, Math.abs(c.flip * 2 - 1));
    ctx.scale(w, 1);
    if (c.flip >= 0.5) this.drawMask(ctx, 0, 0, c.kind, 1, c.done ? 1 : 0.92);
    else this.drawBack(ctx, wink);
    ctx.restore();
  }

  // A mask's back: plain pale wood, a tie string, a twitch at one side for the winkers.
  drawBack(ctx, wink) {
    ctx.fillStyle = '#6e5238'; ctx.fillRect(-27, -29, 54, 58);
    ctx.fillStyle = '#b8946a'; ctx.fillRect(-25, -27, 50, 54);
    ctx.fillStyle = '#d4b488'; ctx.fillRect(-25, -27, 50, 6);
    ctx.fillStyle = '#9a7650';
    for (let i = 0; i < 4; i++) ctx.fillRect(-20 + i * 12, -14 + (i % 2) * 6, 7, 2);
    ctx.fillStyle = '#c84a3a'; ctx.fillRect(-27, -2, 6, 3); ctx.fillRect(21, -2, 6, 3);
    if (wink) { ctx.fillStyle = '#e8d0a8'; ctx.fillRect(wink < 0 ? -25 : 13, -24, 12, 4); }
  }

  drawMask(ctx, x, y, kind, s = 1, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(s, s);
    const R = (c, x0, y0, w, h) => { ctx.fillStyle = c; ctx.fillRect(x0, y0, w, h); };
    const base = { fox: '#f6efe2', oni: '#c8322a', carp: '#f07a2a', tiger: '#f0a030', cat: '#2a2a34', smile: '#fbe8d4', tanuki: '#8a6a4a', oneeye: '#dfe8f0' }[kind];
    R('#1c2029', -26, -26, 52, 54);
    R(base, -24, -24, 48, 50);
    R('rgba(255,255,255,0.22)', -24, -24, 48, 6);
    if (kind === 'fox') {
      R('#f6efe2', -24, -34, 10, 12); R('#f6efe2', 14, -34, 10, 12); R('#d04a36', -21, -31, 4, 6); R('#d04a36', 17, -31, 4, 6);
      R('#d04a36', -16, -8, 10, 3); R('#d04a36', 6, -8, 10, 3); R('#1c2029', -14, -6, 6, 2); R('#1c2029', 8, -6, 6, 2);
      R('#d04a36', -3, 10, 6, 3); R('#e8c040', -2, -20, 4, 8);
    } else if (kind === 'oni') {
      R('#f2eee2', -20, -34, 6, 12); R('#f2eee2', 14, -34, 6, 12);
      R('#fae890', -16, -10, 10, 7); R('#fae890', 6, -10, 10, 7); R('#1c2029', -13, -8, 4, 4); R('#1c2029', 9, -8, 4, 4);
      R('#1c2029', -18, -14, 12, 3); R('#1c2029', 6, -14, 12, 3);
      R('#3a1010', -14, 8, 28, 10); R('#f2eee2', -12, 8, 4, 5); R('#f2eee2', 8, 8, 4, 5);
    } else if (kind === 'carp') {
      R('#ffb060', -24, -24, 48, 10); R('#fff4e8', -16, -10, 10, 10); R('#fff4e8', 6, -10, 10, 10);
      R('#1c2029', -13, -7, 5, 5); R('#1c2029', 9, -7, 5, 5); R('#c0401a', -8, 10, 16, 10); R('#6e1f1c', -5, 13, 10, 5);
      for (let i = 0; i < 4; i++) R('#c0401a', -20 + i * 11, 22, 6, 3);
    } else if (kind === 'tiger') {
      for (let i = 0; i < 3; i++) { R('#1c2029', -24, -18 + i * 10, 8, 3); R('#1c2029', 16, -18 + i * 10, 8, 3); }
      R('#1c2029', -3, -24, 6, 8); R('#fff4e8', -14, 4, 28, 14);
      R('#2a8a3a', -15, -8, 9, 6); R('#2a8a3a', 6, -8, 9, 6); R('#1c2029', -11, -7, 3, 5); R('#1c2029', 10, -7, 3, 5); R('#c84a6a', -3, 6, 6, 4);
    } else if (kind === 'cat') {
      R('#2a2a34', -24, -34, 10, 12); R('#2a2a34', 14, -34, 10, 12); R('#e8c040', -16, -8, 10, 7); R('#e8c040', 6, -8, 10, 7);
      R('#1c2029', -12, -8, 2, 7); R('#1c2029', 10, -8, 2, 7); R('#f0a0a8', -3, 6, 6, 3);
      R('#e6dcbe', -22, 8, 10, 1); R('#e6dcbe', 12, 8, 10, 1); R('#e6dcbe', -22, 12, 10, 1); R('#e6dcbe', 12, 12, 10, 1);
    } else if (kind === 'smile') {
      R('#1c2029', -16, -6, 10, 2); R('#1c2029', 6, -6, 10, 2); R('#1c2029', -17, -8, 2, 2); R('#1c2029', 15, -8, 2, 2);
      R('#f4a0a0', -22, 2, 8, 6); R('#f4a0a0', 14, 2, 8, 6); R('#c84a3a', -6, 12, 12, 3); R('#c84a3a', -8, 10, 2, 2); R('#c84a3a', 6, 10, 2, 2);
      R('#1c2029', -10, -20, 6, 3); R('#1c2029', 4, -20, 6, 3);
    } else if (kind === 'tanuki') {
      R('#8a6a4a', -24, -32, 8, 10); R('#8a6a4a', 16, -32, 8, 10); R('#3a2a20', -20, -12, 16, 14); R('#3a2a20', 4, -12, 16, 14);
      R('#fff4e8', -14, -7, 5, 5); R('#fff4e8', 9, -7, 5, 5); R('#e6dcbe', -10, 6, 20, 16); R('#1c2029', -4, 6, 8, 5);
    } else {
      // The one-eyed one: pale blue paper, one painted eye, the other a smooth blank (the doll-painter's clue).
      R('#a8d0ee', -24, -24, 48, 4); R('#fffaf0', -16, -10, 12, 9); R('#3c84c6', -13, -8, 6, 6); R('#1c2029', -11, -6, 3, 3);
      R('#c8d8e4', 6, -8, 10, 2); R('#8a70b8', -4, 10, 8, 3);
    }
    ctx.restore();
  }

  drawTimer(ctx, x, y) {
    const k = Math.max(0, Math.min(1, 1 - this.playT / this.seconds));
    const top = this.mode === 'play' || this.mode === 'bramble' ? k : 1;
    ctx.fillStyle = '#5a4435'; ctx.fillRect(x - 26, y - 92, 52, 8); ctx.fillRect(x - 26, y + 84, 52, 8);
    ctx.fillStyle = '#3a2c24'; ctx.fillRect(x - 24, y - 84, 4, 168); ctx.fillRect(x + 20, y - 84, 4, 168);
    ctx.fillStyle = 'rgba(200, 230, 240, 0.25)';
    ctx.beginPath(); ctx.moveTo(x - 18, y - 84); ctx.lineTo(x + 18, y - 84); ctx.lineTo(x + 3, y); ctx.lineTo(x + 18, y + 84); ctx.lineTo(x - 18, y + 84); ctx.lineTo(x - 3, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8c890';
    const hTop = 80 * top; const hBot = 80 * (1 - top);
    ctx.beginPath(); ctx.moveTo(x - 3 - 15 * (hTop / 84), y - hTop); ctx.lineTo(x + 3 + 15 * (hTop / 84), y - hTop); ctx.lineTo(x + 3, y - 2); ctx.lineTo(x - 3, y - 2); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 17, y + 84 - hBot, 34, hBot);
    if (top > 0 && top < 1) ctx.fillRect(x - 1, y, 2, 84 - hBot);
  }

  paintHud(ctx) {
    drawText(ctx, `PAIRS ${this.pairs}/8`, 180, 448, { size: 22, color: '#ffffff', outline: '#08070d' });
    this.drawMarks(ctx);
  }
}
