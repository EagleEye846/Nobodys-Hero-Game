import { sfx } from '../audio/music.js';
import { animationFrame } from '../engine/animations.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { drawText } from '../ui/text.js';
import { MiniGame, gameRecord, drawBig } from './moatGameKit.js';

// (draft, 12 Dec 2026) THE LOCK BOAT RACE (the Moat, mt_4, once you're over the lock): you on the raft, Dibs in his tub
// with one oar. One length of the lock chamber, round the buoy at the top, and back.
//   Tap LEFT, RIGHT, LEFT, RIGHT to paddle. Taps in an even beat go faster than mashing (a little wake shows when
//   you're in time); the same side twice is a wasted stroke. The lock's CROSS-WASH rolls down the chamber every few
//   seconds: hold UP as it reaches you to meet it bow-on, or it knocks the way off you. (Holding UP all the time
//   costs you: braced, you only paddle half as hard.)
//   Three heats, 20 G each. Heat 1: Dibs showboats and stops to wave (anyone wins: 60 G and the Tub Rosette). Heat 2:
//   he tries (40 G). Heat 3: he's turned the wheel so the water drops as you race, the wash comes quicker, and he cuts
//   inside the buoy. Winning it wants a clean beat and every wash met: Dibs's Lucky Oar (Bramble's). A heat won again
//   pays back your 20 and no more. Each heat opens when you've won the one before.

export const ENTRY = 20;
// Dibs's time for the course, his stop to wave (heat 1), and how often the wash comes.
export const HEATS = [
  { dibs: 40, wave: 3, wash: 3.4, prize: { gold: 60, item: 'tub_rosette' } },
  { dibs: 21, wave: 0, wash: 3.2, prize: { gold: 40 } },
  { dibs: 14.6, wave: 0, wash: 2.6, prize: { weapon: 'dibs_lucky_oar' }, drop: true },
];
// Paddling: a stroke's push (lengths a second), and the drag on the raft.
const FULL = 0.05;
const OK = 0.032;
const MASH = 0.008;
const DRAG = 1.0;
const WASH_SPEED = 0.55; // lengths a second, down the chamber
const COURSE = 2;

const CH = { x: 200, w: 240, top: 96, bottom: 430 };

export class LockRaceGame extends MiniGame {
  constructor(onExit, { bot = null, unlock = 0 } = {}) {
    super(onExit, { bot });
    this.rec = gameRecord('lockRace', () => ({ won: [false, false, false], races: 0 }));
    for (let i = 0; i < unlock; i++) this.rec.won[i] = true;
    this.mode = 'menu';
    this.stats = { races: 0, won: 0, times: [] };
    this.chat(this.rec.races ? 'dibs_again' : 'dibs_hello', () => this.offer());
  }

  offer() {
    this.mode = 'menu';
    const open = [0, 1, 2].filter((i) => i === 0 || this.rec.won[i - 1]);
    const opts = [...open.map((i) => `HEAT ${i + 1} (${ENTRY} G)${this.rec.won[i] ? ' - won' : ''}`), 'LEAVE'];
    this.choose(opts, (k) => {
      if (k >= open.length) { this.chat('dibs_bye', () => this.leave()); return; }
      if (!this.pay(ENTRY)) { this.say('dibs_skint', null, () => this.offer()); return; }
      this.heat = open[k];
      this.chat(`dibs_heat_${this.heat + 1}`, () => this.start());
    });
  }

  start() {
    const h = HEATS[this.heat];
    this.mode = 'count';
    this.modeTime = 0;
    this.d = 0;
    this.v = 0;
    this.dibsD = 0;
    this.lastKey = null;
    this.lastTap = -1;
    this.lastGap = null;
    this.wake = 0;
    this.stall = 0;
    this.washes = [];
    this.nextWash = 1.6;
    this.washInfo = { met: 0, missed: 0 };
    this.raceT = 0;
    this.water = 1;
    this.h = h;
    this.rec.races++;
    this.stats.races++;
  }

  // Where along the chamber (0 bottom, 1 top) a course distance is.
  height(d) { return d <= 1 ? d : 2 - d; }

  play(dt, input) {
    this.modeTime += dt;
    if (this.mode === 'count') {
      if (Math.floor(this.modeTime) !== Math.floor(this.modeTime - dt) && this.modeTime < 3) sfx('click');
      if (this.modeTime >= 3) { this.mode = 'race'; sfx('whistle'); }
      return;
    }
    if (this.mode !== 'race') return;
    const h = this.h;
    this.raceT += dt;
    const t = this.raceT;
    // Your strokes.
    const braced = input.isDown('up');
    for (const key of ['left', 'right']) {
      if (!input.wasPressed(key)) continue;
      const gap = t - this.lastTap;
      let push;
      if (key === this.lastKey) { push = 0; sfx('clack'); }
      else if (gap < 0.12) push = MASH;
      else if (gap >= 0.22 && gap <= 0.45 && this.lastGap !== null && Math.abs(gap - this.lastGap) <= 0.08) { push = FULL; this.wake = 0.35; }
      else push = OK;
      if (push) sfx('paddle');
      if (braced) push *= 0.5;
      if (this.stall <= 0) this.v += push;
      this.lastGap = key === this.lastKey ? null : gap;
      this.lastKey = key;
      this.lastTap = t;
    }
    this.v -= this.v * DRAG * dt;
    this.stall = Math.max(0, this.stall - dt);
    this.wake = Math.max(0, this.wake - dt);
    this.d = Math.min(COURSE, this.d + this.v * dt);
    // The wash: a band coming down from the top gate. It reaches the raft once (or twice, if you're going up).
    if (t >= this.nextWash) { this.washes.push({ y: 1.05, hit: false }); this.nextWash += h.wash; sfx('tideRush'); }
    const mine = this.height(this.d);
    for (const w of this.washes) {
      w.y -= WASH_SPEED * dt;
      if (!w.hit && w.y <= mine + 0.02) {
        w.hit = true;
        if (braced) { this.washInfo.met++; sfx('splash'); }
        else { this.washInfo.missed++; this.v *= 0.3; this.stall = 0.5; sfx('splashes'); }
      }
    }
    this.washes = this.washes.filter((w) => w.y > -0.1);
    // Heat 3: the water drops.
    if (h.drop) this.water = Math.max(0.55, 1 - t * 0.03);
    // Dibs.
    const moving = h.wave && t > 6 && t < 6 + h.wave ? 0 : 1;
    this.dibsD = Math.min(COURSE, this.dibsD + (COURSE / h.dibs) * dt * moving);
    if (this.d >= COURSE || this.dibsD >= COURSE) this.finish();
  }

  finish() {
    const won = this.d >= COURSE && (this.dibsD < COURSE || this.d >= this.dibsD);
    this.mode = 'result';
    this.won = won;
    this.stats.times.push(Math.round(this.raceT * 10) / 10);
    sfx(won ? 'crowdCheer' : 'thud');
    if (!won) { this.chat(`dibs_beat_you_${this.heat + 1}`, () => this.offer()); return; }
    this.stats.won++;
    const first = !this.rec.won[this.heat];
    this.rec.won[this.heat] = true;
    this.chat(`dibs_lost_${this.heat + 1}`);
    if (first) {
      const p = HEATS[this.heat].prize;
      if (p.gold) { this.earn(p.gold); this.note(`Dibs counts out ${p.gold} G, very slowly.`); }
      if (p.item) this.note(this.prize(p.item));
      if (p.weapon) { this.note(this.prize(p.weapon)); this.chat('dibs_tolly'); this.say('dibs_tolly_end'); }
    } else {
      this.earn(ENTRY);
      this.note(`Dibs gives you your ${ENTRY} G back. He doesn't look at you while he does it.`);
    }
    this.queue.push({ then: () => this.offer() });
    if (!this.talking) this.nextLine();
  }

  // --- Drawing ---------------------------------------------------------------------------------------------------
  yOf(height) { return CH.bottom - height * (CH.bottom - CH.top); }

  paint(ctx) {
    // Quays either side, the chamber's stone walls, the water (dropping, in heat 3: the wet band shows).
    ctx.fillStyle = '#b8b2a2';
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#a8a292';
    for (let y = 0; y < 480; y += 20) for (let x = (y / 20) % 2 ? 0 : 30; x < 640; x += 60) ctx.fillRect(x, y, 58, 18);
    ctx.fillStyle = '#5a5a52';
    ctx.fillRect(CH.x - 10, CH.top - 30, CH.w + 20, CH.bottom - CH.top + 60);
    const water = this.water ?? 1;
    const inset = Math.round((1 - water) * 30);
    ctx.fillStyle = '#3e5a4e';
    ctx.fillRect(CH.x - 4, CH.top - 24, CH.w + 8, CH.bottom - CH.top + 48);
    ctx.fillStyle = '#2f6e72';
    ctx.fillRect(CH.x + inset, CH.top - 24, CH.w - inset * 2, CH.bottom - CH.top + 48);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 26; i++) ctx.fillRect(CH.x + inset + ((i * 47) % (CH.w - inset * 2 - 16)), CH.top + ((i * 61 + (this.time * 12)) % (CH.bottom - CH.top)), 12, 2);
    // The gates, top and bottom.
    ctx.fillStyle = '#6a4a2e';
    ctx.fillRect(CH.x - 10, CH.top - 40, CH.w + 20, 14);
    ctx.fillRect(CH.x - 10, CH.bottom + 26, CH.w + 20, 14);
    // The buoy, drifting a little in heat 3.
    const drift = this.h?.drop ? Math.sin(this.raceT ?? 0) * 10 : 0;
    const bx = CH.x + CH.w / 2 + drift;
    ctx.fillStyle = '#c8402f';
    ctx.fillRect(bx - 8, CH.top - 14, 16, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 8, CH.top - 9, 16, 4);
    // The washes.
    for (const w of this.washes ?? []) {
      const y = this.yOf(w.y);
      ctx.fillStyle = 'rgba(220, 240, 240, 0.55)';
      ctx.fillRect(CH.x + inset, y - 3, CH.w - inset * 2, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let x = CH.x + inset; x < CH.x + CH.w - inset; x += 14) ctx.fillRect(x, y - 4 + ((x / 14) % 2) * 2, 8, 2);
    }
    if (this.mode === 'menu' && !this.h) { this.drawBoats(ctx, 0, 0); }
    else this.drawBoats(ctx, this.d, this.dibsD);
    this.drawRules(ctx, [
      'Tap LEFT, RIGHT, LEFT, RIGHT in an even beat. Mashing is slower.',
      'Hold UP as the wash reaches you. Up the lock, round the buoy, back.',
    ]);
    if (this.mode === 'count') this.drawBanner(ctx, this.modeTime < 2 ? String(3 - Math.floor(this.modeTime)) : 'GO!');
    if (this.mode === 'race' || this.mode === 'result') drawText(ctx, (this.raceT ?? 0).toFixed(1), 600, 100, { size: 30, align: 'right', color: '#ffe14d', outline: '#08070d' });
    if (this.mode === 'result') this.drawBanner(ctx, this.won ? 'YOU WIN!' : 'DIBS WINS', `HEAT ${this.heat + 1}`);
    this.drawGold(ctx);
  }

  drawBoats(ctx, d, dibsD) {
    // You on the raft, left lane; Dibs in his tub, right lane.
    const rx = CH.x + CH.w * 0.3;
    const ry = this.yOf(this.height(d));
    const goingUp = d < 1;
    ctx.fillStyle = '#8a6a44';
    ctx.fillRect(rx - 24, ry - 14, 48, 28);
    ctx.fillStyle = '#a8865a';
    for (let i = 0; i < 4; i++) ctx.fillRect(rx - 22 + i * 12, ry - 12, 10, 24);
    if (this.wake > 0) {
      ctx.fillStyle = `rgba(255,255,255,${this.wake * 2})`;
      const wy = goingUp ? ry + 18 : ry - 22;
      ctx.fillRect(rx - 20, wy, 8, 3);
      ctx.fillRect(rx + 12, wy, 8, 3);
      ctx.fillRect(rx - 4, wy + (goingUp ? 6 : -6), 8, 3);
    }
    drawBig(ctx, (goingUp ? HERO_ANIMATIONS.up : HERO_ANIMATIONS.down)?.[0] ?? HERO_ANIMATIONS.right?.[0], rx, ry + 8, 2);
    // Dibs, cutting inside the buoy in heat 3 (his lane swings toward the middle at the top).
    const cut = this.h?.drop && dibsD > 0.8 && dibsD < 1.2 ? 30 : 0;
    const dx = CH.x + CH.w * 0.7 - cut;
    const dy = this.yOf(this.height(dibsD));
    ctx.fillStyle = '#7a8a92';
    ctx.beginPath();
    ctx.ellipse(dx, dy, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8b4ba';
    ctx.fillRect(dx - 16, dy - 4, 32, 4);
    drawBig(ctx, animationFrame('c7f_lookout_kid', this.time, 0.25), dx, dy + 8, 2);
    // His one oar.
    ctx.fillStyle = '#c09a6a';
    const sw = Math.sin(this.time * 6) * 8;
    ctx.fillRect(dx + 14, dy - 2 + sw, 18, 3);
  }
}

// The test page's bots. 'best' keeps an even 0.3 s beat and braces only for the wash; 'mash' hammers both keys and
// never braces. `heat` (0 to 2) is the heat it enters; it races `times` times then leaves.
export function lockBot(style, heat = 0, times = 1) {
  let next = 0;
  let side = 'left';
  return (game, keys) => {
    if (game.choice) {
      const opts = game.choice.options;
      const want = game.stats.races >= times ? opts.length - 1 : opts.findIndex((o) => o.startsWith(`HEAT ${heat + 1}`));
      game.choice.cursor = Math.max(0, want);
      keys.pressed.add('confirm');
      return;
    }
    if (game.mode !== 'race') { next = 0; return; }
    const t = game.raceT;
    const gap = style === 'best' ? 0.3 : 0.07;
    if (t >= next) {
      keys.pressed.add(side);
      side = side === 'left' ? 'right' : 'left';
      next = t + gap;
    }
    if (style === 'best') {
      const mine = game.height(game.d);
      if (game.washes.some((w) => !w.hit && w.y - mine < 0.12)) keys.down.add('up');
    }
  };
}

