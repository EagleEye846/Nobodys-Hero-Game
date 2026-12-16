import { sfx } from '../audio/music.js';
import { MTP_GULL_GLIDE_SPRITES, MTP_PALETTE } from '../data/art/moatProps.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { inParty } from '../characters/party.js';
import { drawText } from '../ui/text.js';
import { MiniGame, gameRecord, rand, clamp, picture, drawBig, BRAMBLE, VES } from './moatGameKit.js';

// (draft, 12 Dec 2026) THE GULL CATCH (the Moat, mt_7, the wall top: the crust seller). 40 seconds, 12 crusts, 15 G.
// Gulls glide along the wall on the wind, in from the right at three heights. LEFT and RIGHT walk the wall; HOLD Z to
// wind up and let go to throw (the longer the hold, the higher it goes: the gauge shows the three heights).
//   A gull that takes a crust in the air: 1 point. Taken right at the top of the throw (the crust hangs there for a
//   blink): 2 points, and the gull loops for joy.
//   The GULL BANDIT (the masked one) crosses now and then. Feed it and it robs two crusts off your tray. Hit it on the
//   head with a crust still on its way up and it drops something shiny: 3 points.
// EASY: 5 points, 50 G and a Gull Quill (the first time; after that 5 points gets your 15 G back). HARD: 18 points
// (most throws taken at the top, and the bandit bonked twice): the Wind-Reader's Cap. Bramble's go is free, and he
// scores nothing.

export const PRICE = 15;
export const CRUSTS = 12;
export const SECONDS = 40;
export const EASY = 5;
export const HARD = 18;
const EASY_GOLD = 50;
const PRIZE_EASY = 'gull_quill';
const PRIZE_HARD = 'wind_readers_cap';

const HAND_Y = 392;
const LANES = [300, 222, 140]; // low, mid, high (UI y)
const G = 620; // the crust's fall, px a second a second
const WIND_UP = 1.05; // seconds to a full hold
const HANG = 0.2; // the blink at the top
const CATCH = 22;
const apexOf = (charge) => 70 + charge * 250;

export class GullCatchGame extends MiniGame {
  constructor(onExit, { bot = null } = {}) {
    super(onExit, { bot });
    this.rec = gameRecord('gulls', () => ({ goes: 0, best: 0, easy: false, hard: false }));
    this.glide = Object.values(MTP_GULL_GLIDE_SPRITES).map((rows) => picture(rows, MTP_PALETTE));
    this.mode = 'menu';
    this.stats = { goes: 0, scores: [] };
    this.chat(this.rec.goes ? 'gull_again' : 'gull_hello', () => this.offer());
  }

  offer() {
    this.mode = 'menu';
    const opts = [`HAVE A GO (${PRICE} G)`, ...(inParty(BRAMBLE) ? ['BRAMBLE\'S GO (free)'] : []), 'LEAVE'];
    this.choose(opts, (i) => {
      const pick = opts[i];
      if (pick === 'LEAVE') this.say('gull_bye', null, () => this.leave());
      else if (pick.startsWith('BRAMBLE')) {
        this.say('gull_bramble');
        this.say('gull_bramble_shout', BRAMBLE);
        if (inParty(VES)) this.say('gull_bramble_score', VES);
        this.queue.push({ then: () => this.offer() });
        if (!this.talking) this.nextLine();
      }
      else if (!this.pay(PRICE)) this.say('gull_skint', null, () => this.offer());
      else this.chat(this.rec.goes ? 'gull_go' : 'gull_rules', () => this.start());
    });
  }

  start() {
    this.mode = 'play';
    this.playT = 0;
    this.tray = CRUSTS;
    this.score = 0;
    this.bonks = 0;
    this.robbed = 0;
    this.tops = 0;
    this.x = 320;
    this.charge = null;
    this.crusts = [];
    this.gulls = [];
    this.pops = [];
    this.nextGull = 0.8;
    this.nextBandit = rand(6, 9);
    this.rec.goes++;
    this.stats.goes++;
    sfx('birdCall');
  }

  play(dt, input) {
    if (this.mode !== 'play') return;
    this.playT += dt;
    // Walking and winding up.
    const walk = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    this.x = clamp(this.x + walk * 150 * dt, 60, 580);
    if (this.tray > 0 && input.isDown('confirm')) this.charge = Math.min(1, (this.charge ?? 0) + dt / WIND_UP);
    else if (this.charge !== null) {
      const vy = -Math.sqrt(2 * G * apexOf(this.charge));
      this.crusts.push({ x: this.x, y: HAND_Y, vy, hang: 0, up: true });
      this.tray--;
      this.charge = null;
      sfx('whoosh');
    }
    // Crusts: up, a blink at the top, down.
    for (const c of this.crusts) {
      if (c.hang > 0) { c.hang -= dt; c.atTop = true; continue; }
      c.atTop = false;
      const before = c.vy;
      c.vy += G * dt;
      c.y += c.vy * dt;
      if (before < 0 && c.vy >= 0 && c.up) { c.up = false; c.hang = HANG; c.atTop = true; }
    }
    // Gulls: in from the right on the wind.
    if (this.playT >= this.nextGull && this.playT < SECONDS - 2) {
      const lane = Math.floor(rand(0, 3));
      this.gulls.push({ x: 680, y: LANES[lane], lane, speed: rand(80, 120), bob: rand(0, 6), fed: false });
      this.nextGull += rand(1.1, 1.8);
    }
    if (this.playT >= this.nextBandit && this.playT < SECONDS - 3) {
      this.gulls.push({ x: 680, y: LANES[Math.floor(rand(0, 2))], speed: 95, bob: 0, bandit: true });
      this.nextBandit += rand(8, 11);
      sfx('squeak');
    }
    for (const g of this.gulls) {
      if (g.loop) { g.loop += dt; g.x -= g.speed * dt * 0.5; g.y += Math.sin(g.loop * 10) * 4; continue; }
      g.x -= g.speed * dt * (g.fled ? -1.6 : 1);
      if (g.fed && !g.fled) g.y -= 60 * dt;
    }
    // Catches.
    for (const c of this.crusts) {
      if (c.done) continue;
      for (const g of this.gulls) {
        if (g.fed || g.fled || g.loop) continue;
        if (Math.hypot(c.x - g.x, c.y - g.y) > CATCH) continue;
        // A crust still going up fast is past an ordinary gull before it can snap (only the bandit gets hit by one).
        if (!g.bandit && c.up && c.vy < -170) continue;
        c.done = true;
        if (g.bandit) {
          if (c.up && c.vy < -170) {
            g.fled = true;
            this.bonks++;
            this.add(3, g, 'BONK! +3');
            sfx('bump');
            setTimeout(() => sfx('pickup'), 120);
          } else {
            g.fed = true;
            const robbed = Math.min(2, this.tray);
            this.robbed = (this.robbed ?? 0) + robbed;
            this.tray -= robbed;
            this.pops.push({ x: g.x, y: g.y - 20, text: robbed ? `-${robbed} CRUSTS` : 'GULP', t: 0, color: '#ee7558' });
            sfx('squeak');
          }
        } else if (c.atTop || Math.abs(c.vy) < 120) {
          g.loop = 0.001;
          this.tops++;
          this.add(2, g, 'TOP! +2');
          sfx('ping');
        } else {
          g.fed = true;
          this.add(1, g, '+1');
          sfx('birdCall');
        }
        break;
      }
    }
    this.crusts = this.crusts.filter((c) => !c.done && c.y < 500);
    this.gulls = this.gulls.filter((g) => g.x > -60 && g.x < 760 && g.y > -60 && (!g.loop || g.loop < 1.4));
    for (const p of this.pops) p.t += dt;
    this.pops = this.pops.filter((p) => p.t < 1);
    const out = this.tray <= 0 && !this.crusts.length && this.charge === null;
    if (this.playT >= SECONDS || out) this.end();
  }

  add(points, g, text) {
    this.score += points;
    this.pops.push({ x: g.x, y: g.y - 20, text, t: 0, color: '#ffe14d' });
  }

  end() {
    this.mode = 'result';
    const rec = this.rec;
    const score = this.score;
    this.stats.scores.push(score);
    (this.stats.detail ??= []).push({ tops: this.tops, bonks: this.bonks, robbed: this.robbed ?? 0 });
    rec.best = Math.max(rec.best, score);
    sfx(score >= EASY ? 'crowdCheer' : 'thud');
    this.note(`Time! ${score} point${score === 1 ? '' : 's'}.`);
    if (score >= HARD && !rec.hard) {
      rec.hard = true;
      this.chat('gull_hard');
      this.note(this.prize(PRIZE_HARD));
    } else if (score >= EASY && !rec.easy) {
      rec.easy = true;
      this.chat('gull_easy');
      this.earn(EASY_GOLD);
      this.note([`She pays you ${EASY_GOLD} G.`, this.prize(PRIZE_EASY)]);
    } else if (score >= EASY) {
      this.say('gull_easy_again');
      this.earn(PRICE);
      this.note(`She gives you your ${PRICE} G back.`);
    } else this.chat('gull_low');
    this.queue.push({ then: () => this.offer() });
    if (!this.talking) this.nextLine();
  }

  // --- Drawing ---------------------------------------------------------------------------------------------------
  paint(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 340);
    sky.addColorStop(0, '#8cc8ea');
    sky.addColorStop(1, '#dff0f2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 340);
    ctx.fillStyle = '#3f7f9a';
    ctx.fillRect(0, 300, 640, 50);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = 0; i < 14; i++) ctx.fillRect(((i * 83 - this.time * 14) % 700 + 700) % 700 - 30, 306 + (i % 4) * 10, 20, 2);
    // The parapet and the walk.
    ctx.fillStyle = '#e2ddcc';
    ctx.fillRect(0, 338, 640, 30);
    ctx.fillStyle = '#c8c2ae';
    for (let x = 0; x < 640; x += 40) ctx.fillRect(x, 338, 2, 30);
    ctx.fillStyle = '#d0cab6';
    ctx.fillRect(0, 368, 640, 112);
    // The three heights, faint, while you play.
    if (this.mode === 'play') {
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (const y of LANES) ctx.fillRect(0, y, 640, 1);
    }
    for (const g of this.gulls ?? []) this.drawGull(ctx, g);
    // Crusts.
    for (const c of this.crusts ?? []) {
      ctx.fillStyle = '#6a4a2a';
      ctx.fillRect(Math.round(c.x) - 5, Math.round(c.y) - 4, 10, 8);
      ctx.fillStyle = c.atTop ? '#ffe9a0' : '#d8a860';
      ctx.fillRect(Math.round(c.x) - 4, Math.round(c.y) - 3, 8, 6);
    }
    // You, winding up.
    if (this.mode === 'play' || this.mode === 'result') {
      drawBig(ctx, HERO_ANIMATIONS.up?.[0] ?? HERO_ANIMATIONS.right?.[0], this.x, HAND_Y + 46, 3);
      this.drawGauge(ctx);
      drawText(ctx, `POINTS ${this.score}`, 20, 448, { size: 26, color: '#ffe14d', outline: '#08070d' });
      drawText(ctx, `CRUSTS ${this.tray}`, 200, 448, { size: 26, color: '#ffffff', outline: '#08070d' });
      drawText(ctx, `${Math.max(0, SECONDS - this.playT).toFixed(0)}`, 380, 448, { size: 26, color: '#ffffff', outline: '#08070d' });
    }
    for (const p of this.pops ?? []) drawText(ctx, p.text, p.x, p.y - p.t * 30, { size: 22, align: 'center', color: p.color, outline: '#08070d' });
    this.drawRules(ctx, [
      'LEFT/RIGHT to walk. HOLD Z and let go to throw: longer is higher.',
      'Taken at the very top: 2 points. Hit the masked one on the way UP.',
    ]);
    if (this.mode === 'result') this.drawBanner(ctx, `${this.score} POINTS`);
    this.drawGold(ctx);
  }

  drawGull(ctx, g) {
    const frame = this.glide[Math.floor((this.time * 6 + (g.bob ?? 0)) % this.glide.length)];
    const y = g.y + Math.sin(this.time * 2 + (g.bob ?? 0)) * 3;
    drawBig(ctx, frame, g.x, y + 15, 3, !g.fled);
    if (g.bandit) {
      // The mask, across its eyes; a stolen spoon in its feet.
      const hx = g.fled ? g.x + 9 : g.x - 9;
      ctx.fillStyle = '#16181e';
      ctx.fillRect(Math.round(hx - 7), Math.round(y - 3), 14, 4);
      if (!g.fed) { ctx.fillStyle = '#c8d6e0'; ctx.fillRect(Math.round(g.x - 2), Math.round(y + 10), 3, 8); }
    }
  }

  drawGauge(ctx) {
    const x = 22;
    const top = 120;
    const h = 180;
    ctx.fillStyle = '#08070d';
    ctx.fillRect(x - 2, top - 2, 20, h + 4);
    ctx.fillStyle = '#33304a';
    ctx.fillRect(x, top, 16, h);
    const c = this.charge ?? 0;
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(x, top + h - c * h, 16, c * h);
    ctx.fillStyle = '#ffffff';
    for (const y of LANES) {
      const need = (HAND_Y - y - 70) / 250;
      ctx.fillRect(x - 6, Math.round(top + h - need * h), 28, 2);
    }
  }
}

// The test page's bots. 'best' stands its ground and times each throw to meet a gull at the top (and a bandit on the
// way up); 'lazy' throws little lobs at nothing.
export function gullBot(style, goes = 1) {
  let plan = null;
  return (game, keys) => {
    if (game.choice) {
      const opts = game.choice.options;
      game.choice.cursor = game.stats.goes >= goes ? opts.length - 1 : 0;
      keys.pressed.add('confirm');
      return;
    }
    if (game.mode !== 'play') { plan = null; return; }
    if (style === 'lazy') {
      if (Math.floor(game.playT * 2) % 2 === 0 && game.tray > 0) keys.down.add('confirm');
      return;
    }
    if (game.x < 318) keys.down.add('right');
    else if (game.x > 322) keys.down.add('left');
    if (plan && game.charge !== null && game.charge >= plan.charge) { plan = null; return; }
    if (plan) { keys.down.add('confirm'); return; }
    if (game.tray <= 0) return;
    for (const g of game.gulls) {
      if (g.fed || g.fled || g.loop || g.x < game.x + 10 || g.claimed) continue;
      const height = HAND_Y - g.y;
      let charge;
      let rise;
      if (g.bandit) {
        charge = 1;
        const vy = Math.sqrt(2 * G * apexOf(1));
        rise = (vy - Math.sqrt(Math.max(0, vy * vy - 2 * G * height))) / G;
      } else {
        charge = clamp((height - 70) / 250, 0, 1);
        rise = Math.sqrt(2 * apexOf(charge) / G) + HANG * 0.4;
      }
      const tau = (g.x - game.x) / g.speed;
      const wind = charge * WIND_UP;
      if (tau - rise - wind <= 0.03 && tau - rise - wind > -0.1) {
        g.claimed = true;
        plan = { charge };
        keys.down.add('confirm');
        return;
      }
    }
  };
}
