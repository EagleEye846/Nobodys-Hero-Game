import { music, sfx } from '../audio/music.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { HERO_STATE } from '../characters/heroState.js';
import { giveItem, ITEMS } from '../data/items.js';
import { drawText } from '../ui/text.js';
import { roundSong } from '../data/contestSongs.js';
import { panel } from './moatGameKit.js';
import { StallGame, Keys } from './stallKit.js';
import { festival, addTokens } from './festivalState.js';

// (draft, 15 Dec 2026) THE CONTEST ROUNDS (Whitewall's festival night, fn_19 to fn_22; notes/docs/chapter-7-area12-festival.md,
// "The contest rounds"). Four rounds on the stage, one a room, each a minigame of 40 to 60 seconds on the stall kit
// (stallKit.js: same keys, same words), but no cost, no Bramble's turn, and one go each:
//   round 1 ricePound.js      rice-cake pounding (Bramble)        round 3 quietRound.js   the quiet round (the hero, tea)
//   round 2 umbrellaTwirl.js  the umbrella twirl (Ves)            round 4 threeLegged.js  the three-legged race (all three)
// What every round shares:
//   - Move keys and Z only. No walking away: you're on a stage.
//   - Three marks: FINE, GOOD, GREAT (each round's own `judge()`). Pay 2 / 5 / 8 Blossom Tokens.
//   - THE CROWD for the final: 0 / 3 / 5 a round (plus a round's own `crowdBonus`, the quiet round's ripples ridden),
//     added up into WORLD_STATE.contestCrowd (0 to 20), which the Grand Prize's fight starts from (src/battle/grandPrize.js).
//   - Kept in festival().contest = { <key>: { score, mark, crowd } }. Each round sets `fn_round_<n>`; the fourth sets
//     `fn_rounds_done` (the final, fn_23, batch G, waits on it) and pays THE PURSE: 400 G, 500 G with two greats, 600 G
//     with four (and with four, the Crowd-Pleaser charm).
//   - The song: "Scores on the Boards" a notch faster each round (src/data/contestSongs.js).
// A round's words are in text/interactions/festival_f.txt: `<key>_rules` before it, `<key>_mark_<fine|good|great>`
// after. A page can start `ves:`, `bramble:` or `words:` (no host: the caller and the cup speak in `words:`).
// Subclasses give: `key`, `round`, `title`, `seconds`, `rules`, reset(), step(dt, keys), paintGame(ctx), autoPlay(keys),
// judge() ('fine' | 'good' | 'great'), scoreLine() (the card's middle line), hudLine() (bottom left while playing).

export const CONTEST_TEXT = 'interactions/festival_f.txt';
export const ROUND_PAY = { fine: 2, good: 5, great: 8 };
export const ROUND_CROWD = { fine: 0, good: 3, great: 5 };
export const PURSE = [400, 500, 600];
const MARK_COLORS = { fine: '#e8e4f4', good: '#8fe08a', great: '#ffd24a' };
const ROUND_NAMES = ['ROUND ONE', 'ROUND TWO', 'ROUND THREE', 'ROUND FOUR'];
const COUNT_IN = 2.4;
const CROWD_PLEASER = 'fn_crowd_pleaser';

const seenAdd = (id) => {
  WORLD_STATE.seenScenes ??= [];
  if (!WORLD_STATE.seenScenes.includes(id)) WORLD_STATE.seenScenes.push(id);
};

// The contest as it stands: each round's record, the crowd, how many greats.
export function contest() {
  const f = festival();
  f.contest ??= {};
  return f.contest;
}

export function crowdNow() {
  const total = Object.values(contest()).reduce((n, r) => n + (r?.crowd ?? 0), 0);
  return Math.max(0, Math.min(20, total));
}

export class ContestRound extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, { ...opts, brambleTurns: false });
    this.textFile = CONTEST_TEXT;
    this.host = null;
    this.skill = opts.skill ?? 1;
    this.crowdBonus = 0;
  }

  // Call at the end of the subclass's constructor.
  open() {
    this.mode = 'menu';
    this.say(`${this.key}_rules`, null, () => this.countIn());
  }

  countIn() {
    this.mode = 'count';
    this.countT = 0;
    this.playT = 0;
    this.score = 0;
    this.pops = [];
    this.over = false;
    this.reset();
    music.play(roundSong(this.round));
  }

  play(dt, input) {
    if (this.mode === 'count') {
      this.countT += dt;
      this.idleCount?.(dt);
      if (this.countT >= COUNT_IN) { this.mode = 'play'; sfx('bell'); }
      return;
    }
    if (this.mode !== 'play') return;
    this.playT += dt;
    this.step(dt, input);
    this.tickPops(dt);
    if (this.over || this.playT >= this.seconds) this.end();
  }

  idle(dt) { this.tickPops(dt); this.idleResult?.(dt); }

  end() {
    if (this.mode === 'result') return;
    this.mode = 'result';
    const mark = this.judge();
    const tokensWon = ROUND_PAY[mark];
    const crowd = ROUND_CROWD[mark] + this.crowdBonus;
    const record = contest();
    record[this.key] = { score: this.score, mark, crowd, line: this.scoreLine(), ...(this.details?.() ?? {}) };
    WORLD_STATE.contestCrowd = crowdNow();
    addTokens(tokensWon);
    seenAdd(`fn_round_${this.round}`);
    this.stats.goes++;
    this.stats.scores.push(this.score);
    this.stats.marks.push(mark);
    this.stats.tokens += tokensWon;
    (this.stats.secs ??= []).push(Number(this.playT.toFixed(1)));
    this.stats.crowd = WORLD_STATE.contestCrowd;
    this.card = { mark, line: this.scoreLine() };
    sfx(mark === 'fine' ? 'thud' : 'crowdCheer');
    this.say(`${this.key}_mark_${mark}`);
    this.note([`${tokensWon} Blossom Tokens. (${festival().tokens} in all.)`,
      `The crowd ${crowd >= 5 ? 'is on your side' : crowd > 0 ? 'warms to you' : 'claps politely'}. (The crowd: ${WORLD_STATE.contestCrowd} of 20.)`]);
    if (this.round === 4) this.purse();
    this.queue.push({ then: () => this.leave() });
    if (!this.talking) this.nextLine();
  }

  // After the fourth round: the purse, and with four greats the Crowd-Pleaser.
  purse() {
    seenAdd('fn_rounds_done');
    const greats = Object.values(contest()).filter((r) => r?.mark === 'great').length;
    const gold = greats >= 4 ? PURSE[2] : greats >= 2 ? PURSE[1] : PURSE[0];
    HERO_STATE.gold = (HERO_STATE.gold ?? 0) + gold;
    sfx('coins');
    this.stats.purse = gold;
    this.say('contest_purse');
    this.note(`The contest purse: ${gold} G. (${greats} great${greats === 1 ? '' : 's'} out of four.)`);
    if (greats >= 4 && !(WORLD_STATE.seenScenes ?? []).includes('fn_crowd_pleaser')) {
      seenAdd('fn_crowd_pleaser');
      this.say('contest_crowd_pleaser');
      const got = giveItem(CROWD_PLEASER);
      this.note(got ? `You got the ${ITEMS[CROWD_PLEASER]?.name ?? 'Crowd-Pleaser'}.` : `You'd take the ${ITEMS[CROWD_PLEASER]?.name ?? 'Crowd-Pleaser'}, but you've nowhere to put it.`);
    }
  }

  // --- Drawing ---
  paint(ctx) {
    this.paintGame(ctx);
    for (const p of this.pops) drawText(ctx, p.text, p.x, p.y - p.t * 30, { size: 22, align: 'center', color: p.color, outline: '#08070d' });
    if (this.mode === 'play' || this.mode === 'count') {
      drawText(ctx, this.hudLine(), 20, 448, { size: 24, color: '#ffe14d', outline: '#08070d' });
      drawText(ctx, `${Math.max(0, Math.ceil(this.seconds - this.playT))}`, 620, 448, { size: 26, align: 'right', color: '#ffffff', outline: '#08070d' });
      this.drawRules(ctx, this.rules);
    }
    if (this.mode === 'count') {
      const left = COUNT_IN - this.countT;
      this.drawBanner(ctx, ROUND_NAMES[this.round - 1], left > 0.8 ? this.title : 'GO!');
    }
    if (this.mode === 'result' && this.card) this.drawCard(ctx);
  }

  drawCard(ctx) {
    const c = this.card;
    const x = 170;
    const y = 120;
    panel(ctx, x, y, 300, 120);
    drawText(ctx, `${ROUND_NAMES[this.round - 1]}: ${this.title}`, 320, y + 12, { size: 20, align: 'center', color: '#c8c4d8' });
    drawText(ctx, c.line, 320, y + 40, { size: 26, align: 'center', color: '#ffffff' });
    drawText(ctx, c.mark.toUpperCase(), 320, y + 74, { size: 32, align: 'center', color: MARK_COLORS[c.mark] });
  }
}

// A test-page bot for a round: reads every page, plays with the round's own autoPlay (`best`), or barely (`lazy`).
export function roundBot(style = 'best') {
  return (game, keys) => {
    if (game.choice) { keys.pressed.add('confirm'); return; }
    if (game.mode !== 'play') return;
    if (style === 'lazy') { if (Math.floor(game.playT * 3) % 3 === 0) keys.down.add('confirm'); return; }
    const k = new Keys();
    game.autoPlay(k);
    for (const a of k.down) keys.down.add(a);
    for (const a of k.pressed) keys.pressed.add(a);
  };
}
