import { sfx } from '../audio/music.js';
import { MTP_PROP_SPRITES, MTP_PALETTE } from '../data/art/moatProps.js';
import { drawText } from '../ui/text.js';
import { inParty } from '../characters/party.js';
import { MiniGame, gameRecord, clamp, picture, drawBig, BRAMBLE } from './moatGameKit.js';

// (draft, 12 Dec 2026) CRAB RACING (the Moat, mt_3: Odo's chalk ring). Five crabs, five sideways lanes, a chalk
// line. Bet 20, 50 or 100 G on one. Read the form (the board by the ring) and watch the paddock first: every tell is
// in plain sight, and the race follows them exactly.
//   SIR PINCH  2 to 1   fastest (6 s), but if the puddle in his lane (lane 1, always: he insists) is wet he stops to
//                       fight his reflection (+3 s). The puddle dries and refills between races.
//   KIPPER     3 to 1   always 7.5 s. Wins when nobody else behaves.
//   DORY       4 to 1   rides her neighbour's back and steps off at the line: as fast as the quicker crab beside her.
//   TIBB       6 to 1   5.5 s if he runs the right way; half the time he runs the wrong way (out). He faces the way
//                       he'll run, in the paddock.
//   MUSSEL     20 to 1  a stone, mostly. When his eyes are up in the paddock (rare) he goes, 7 s.
// Odo pays at most 150 G of winnings on one race.
// EASY: your first bet, win or lose, Odo gives you a Betting Slip keepsake and a bun. Backing Kipper every time comes
// out about even. HARD: three winners in a row, the Paddock Pass (a little more gold from fights). CAP: Odo's tin holds
// 600 G of winnings, all told; then the book is shut till the festival (once you've had
// the pass: till then he runs races for honour, the stake back on a win).

export const CRABS = [
  { id: 'pinch', name: 'SIR PINCH', odds: 2, shell: 'mtp_race_crab' },
  { id: 'kipper', name: 'KIPPER', odds: 3, shell: 'mtp_race_crab_b' },
  { id: 'dory', name: 'DORY', odds: 4, shell: 'mtp_race_crab_c' },
  { id: 'tibb', name: 'TIBB', odds: 6, shell: 'mtp_race_crab' },
  { id: 'mussel', name: 'MUSSEL', odds: 20, shell: 'mtp_race_crab_b' },
];
const BY_ID = Object.fromEntries(CRABS.map((c) => [c.id, c]));
export const TIN = 600;
// The most the tin pays on one race (Mussel at 20 to 1 would empty it at a stroke).
export const PER_RACE = 150;
export const STAKES = [20, 50, 100];
const PRIZE_SLIP = 'betting_slip';
const PRIZE_BUN = 'penny_bun';
const PRIZE_PASS = 'paddock_pass';

// A fresh paddock: the puddle, Tibb's facing, Mussel's eyes, and the draw for lanes 2 to 5.
export function newPaddock() {
  const rest = ['kipper', 'dory', 'tibb', 'mussel'].sort(() => Math.random() - 0.5);
  return {
    lanes: ['pinch', ...rest],
    wet: Math.random() < 0.5,
    tibbBack: Math.random() < 0.5,
    musselUp: Math.random() < 0.16,
  };
}

// Each crab's time (Infinity: never gets there), and who Dory rode.
export function raceTimes(p) {
  const times = {
    pinch: 6 + (p.wet ? 3 : 0),
    kipper: 7.5,
    tibb: p.tibbBack ? Infinity : 5.5,
    mussel: p.musselUp ? 7 : Infinity,
  };
  const lane = p.lanes.indexOf('dory');
  const beside = [p.lanes[lane - 1], p.lanes[lane + 1]].filter(Boolean);
  const ride = beside.reduce((best, id) => (times[id] < times[best] ? id : best), beside[0]);
  times.dory = times[ride] - 0.1;
  return { times, ride };
}

export function winnerOf(p) {
  const { times } = raceTimes(p);
  return Object.keys(times).reduce((best, id) => (times[id] < times[best] ? id : best), 'kipper');
}

const TRACK = { x0: 150, x1: 560, top: 150, lane: 48 };

export class CrabRaceGame extends MiniGame {
  constructor(onExit, { bot = null } = {}) {
    super(onExit, { bot });
    this.rec = gameRecord('crabs', () => ({ bets: 0, paid: 0, streak: 0, wins: 0, slip: false, pass: false }));
    this.sprites = Object.fromEntries(CRABS.map((c) => [c.id, picture(MTP_PROP_SPRITES[c.shell], MTP_PALETTE)]));
    this.paddock = newPaddock();
    this.mode = 'paddock';
    this.stats = { races: 0, won: 0 };
    if (this.shut) { this.chat('crab_shut', () => this.leave()); return; }
    this.chat(this.rec.bets ? 'crab_again' : 'crab_hello', () => this.offer());
  }

  // The book shuts when the tin's empty, but not before you've had your chance at the pass (bets for honour: the
  // stake back on a win, nothing more).
  get shut() { return this.rec.paid >= TIN && this.rec.pass; }

  offer() {
    this.mode = 'paddock';
    this.choose(['PLACE A BET', 'READ THE FORM', 'LEAVE'], (i) => {
      if (i === 0) this.pickCrab();
      else if (i === 1) this.say('crab_form', null, () => this.offer());
      else this.say('crab_bye', null, () => this.leave());
    });
  }

  pickCrab() {
    const opts = [...CRABS.map((c) => `${c.name} (${c.odds} to 1)`), 'NOT YET'];
    this.choose(opts, (i) => {
      if (i >= CRABS.length) { this.offer(); return; }
      this.pick = CRABS[i].id;
      this.choose([...STAKES.map((s) => `${s} G`), 'NOT YET'], (j) => {
        if (j >= STAKES.length) { this.offer(); return; }
        if (!this.pay(STAKES[j])) { this.say('crab_skint', null, () => this.offer()); return; }
        this.stake = STAKES[j];
        this.rec.bets++;
        if (this.pick === 'mussel' && inParty(BRAMBLE)) this.say('crab_bet_mussel_bramble', BRAMBLE);
        this.say('crab_off', null, () => this.startRace());
      });
    });
  }

  startRace() {
    const { times, ride } = raceTimes(this.paddock);
    this.times = times;
    this.ride = ride;
    this.winner = winnerOf(this.paddock);
    this.mode = 'race';
    this.raceTime = 0;
    this.stats.races++;
    sfx('whistle');
  }

  // Where a crab is along the track, 0 to 1 (below 0: walked off the wrong way).
  progress(id, t) {
    const p = this.paddock;
    // In the paddock (no race run yet) every crab waits at the line: the times only exist once a race starts.
    if (!this.times) return 0;
    if (id === 'mussel') return p.musselUp ? clamp(t / 7, 0, 1) : 0;
    if (id === 'tibb' && p.tibbBack) return -t * 0.25;
    if (id === 'pinch' && p.wet) {
      // Runs to the puddle (40% along), squares up to it for 3 s, then on.
      if (t < 2.4) return t / 6;
      if (t < 5.4) return 0.4;
      return clamp((t - 3) / 6, 0, 1);
    }
    if (id === 'dory') {
      const ridden = this.progress(this.ride, t);
      return t >= this.times.dory ? 1 : clamp(ridden, 0, 0.99);
    }
    return clamp(t / this.times[id], 0, 1);
  }

  play(dt) {
    if (this.mode !== 'race') return;
    this.raceTime += dt;
    if (Math.floor(this.raceTime * 4) !== Math.floor((this.raceTime - dt) * 4)) sfx('scuttle');
    const end = Math.min(this.times[this.winner] + 1.2, 12);
    if (this.raceTime >= end) this.finish();
  }

  finish() {
    this.mode = 'result';
    const rec = this.rec;
    const won = this.pick === this.winner;
    sfx(won ? 'crowdCheer' : 'thud');
    const lines = [];
    this.say(`crab_won_${this.winner}`);
    if (won) {
      this.stats.won++;
      rec.wins++;
      rec.streak++;
      const profit = Math.min(this.stake * BY_ID[this.pick].odds, PER_RACE, TIN - rec.paid);
      rec.paid += profit;
      this.earn(this.stake + profit);
      lines.push(`Odo pays you ${this.stake + profit} G.`);
      if (this.pick === 'mussel') this.chat('crab_mussel_paid');
    } else {
      rec.streak = 0;
      this.say('crab_lost');
    }
    if (lines.length) this.note(lines);
    if (!rec.slip) {
      rec.slip = true;
      this.say('crab_first_bet');
      this.note(this.prize(PRIZE_SLIP));
      this.note(this.prize(PRIZE_BUN));
    }
    if (rec.streak >= 3 && !rec.pass) {
      rec.pass = true;
      this.chat('crab_three');
      this.note(this.prize(PRIZE_PASS));
    }
    this.queue.push({ then: () => {
      // (polish C, 13 Dec 2026) The new paddock comes with the paddock look: every crab back at the line, no race
      // times (the last race's times and rider belong to the old draw; Odo's last words can still be on screen).
      this.paddock = newPaddock();
      this.mode = 'paddock';
      this.times = null;
      this.ride = null;
      if (this.shut) this.chat('crab_tin_empty', () => this.leave());
      else if (rec.paid >= TIN) this.chat('crab_honour', () => this.offer());
      else this.offer();
    } });
    if (!this.talking) this.nextLine();
  }

  // --- Drawing ---------------------------------------------------------------------------------------------------
  paint(ctx) {
    // Wet flagstones, the chalk ring's lanes.
    ctx.fillStyle = '#8f9a9a';
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#829090';
    for (let y = 0; y < 480; y += 24) for (let x = (y / 24) % 2 ? 0 : 24; x < 640; x += 48) ctx.fillRect(x, y, 46, 22);
    const T = TRACK;
    ctx.fillStyle = '#f2f0e6';
    for (let i = 0; i <= CRABS.length; i++) ctx.fillRect(T.x0 - 20, T.top + i * T.lane - 1, T.x1 - T.x0 + 40, 2);
    ctx.fillRect(T.x0, T.top - 6, 4, CRABS.length * T.lane + 12);
    for (let y = T.top; y < T.top + CRABS.length * T.lane; y += 8) ctx.fillRect(T.x1 + (y % 16 ? 0 : 4), y, 4, 4);
    drawText(ctx, 'FINISH', T.x1 + 6, T.top - 30, { size: 20, align: 'center', color: '#f2f0e6' });
    // Lane 1's puddle, wet or dry.
    const px = T.x0 + (T.x1 - T.x0) * 0.42;
    const py = T.top + T.lane / 2;
    ctx.fillStyle = this.paddock.wet ? '#5a9ac0' : '#7d8a88';
    ctx.fillRect(px - 22, py - 9, 44, 18);
    ctx.fillRect(px - 28, py - 5, 56, 10);
    if (this.paddock.wet) { ctx.fillStyle = '#d6f0f8'; ctx.fillRect(px - 14, py - 6, 10, 2); }
    const t = this.mode === 'race' || this.mode === 'result' ? this.raceTime : 0;
    this.paddock.lanes.forEach((id, lane) => this.drawCrab(ctx, id, lane, t));
    this.drawRules(ctx, [
      'Read the form, watch the paddock, then bet. Every tell is in plain sight.',
      `Odo's tin: ${Math.max(0, TIN - this.rec.paid)} G left in it.${this.rec.streak ? `   Winners in a row: ${this.rec.streak}` : ''}`,
    ]);
    if (this.mode === 'result') this.drawBanner(ctx, `${BY_ID[this.winner].name} WINS`, this.pick === this.winner ? 'You called it!' : null);
    if (this.stake && this.mode !== 'paddock') drawText(ctx, `Your ${this.stake} G on ${BY_ID[this.pick].name}`, 20, 448, { size: 22, color: '#ffffff', outline: '#08070d' });
    this.drawGold(ctx);
  }

  drawCrab(ctx, id, lane, t) {
    const T = TRACK;
    const crab = BY_ID[id];
    let u = this.progress(id, t);
    let y = T.top + lane * T.lane + T.lane - 8;
    // Dory rides: drawn on top of the one she's riding till she steps off.
    if (id === 'dory' && this.mode === 'race' && t > 0.2 && u < 1) {
      const rl = this.paddock.lanes.indexOf(this.ride);
      y = T.top + rl * T.lane + T.lane - 20;
    }
    const x = T.x0 + 10 + u * (T.x1 - T.x0 - 10);
    const scuttle = this.mode === 'race' && u > 0 && u < 1 ? Math.round(Math.sin(t * 20 + lane) * 2) : 0;
    const flip = id === 'tibb' && this.paddock.tibbBack;
    drawBig(ctx, this.sprites[id], x, y + scuttle, 4, flip);
    // Mussel's eyes, up or down; Tibb's facing arrow in the paddock.
    // Tibb holds his big claw up on the side he means to run (the paddock tell).
    if (id === 'tibb') {
      const cx = x + (flip ? -26 : 18);
      ctx.fillStyle = '#121a22';
      ctx.fillRect(cx - 1, y - 27, 10, 10);
      ctx.fillStyle = '#f47a2a';
      ctx.fillRect(cx, y - 26, 8, 8);
      ctx.fillStyle = '#121a22';
      ctx.fillRect(cx + (flip ? 0 : 5), y - 26, 3, 3);
    }
    // Mussel: a stone with its eyes in, mostly. When they're up (stalks and all), he means it.
    if (id === 'mussel' && this.paddock.musselUp) {
      for (const ex of [x - 8, x + 4]) {
        ctx.fillStyle = '#141a22';
        ctx.fillRect(ex, y - 50, 4, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex, y - 54, 4, 4);
      }
    }
    drawText(ctx, crab.name, 14, T.top + lane * T.lane + 14, { size: 20, color: id === this.pick && this.mode !== 'paddock' ? '#ffe14d' : '#ffffff', outline: '#08070d' });
  }
}

// The test page's bots. 'sharp' reads the paddock and bets 100 on the real winner; 'mug' always backs Mussel for 20.
export function crabBot(style, races = 4) {
  let stage = 0;
  return (game, keys) => {
    if (!game.choice) return;
    const opts = game.choice.options;
    let want;
    if (opts[0] === 'PLACE A BET') want = game.stats.races >= races ? 2 : 0;
    else if (opts.length === CRABS.length + 1) {
      const id = style === 'sharp' ? winnerOf(game.paddock) : 'mussel';
      want = CRABS.findIndex((c) => c.id === id);
    } else want = style === 'sharp' ? 2 : 0;
    stage++;
    game.choice.cursor = want;
    keys.pressed.add('confirm');
  };
}
