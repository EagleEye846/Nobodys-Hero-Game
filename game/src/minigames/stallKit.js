import { music, sfx } from '../audio/music.js';
import { textFile } from '../engine/textLoader.js';
import { makeSprite } from '../engine/sprite.js';
import { animationFrame } from '../engine/animations.js';
import { HERO_STATE } from '../characters/heroState.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { inParty } from '../characters/party.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { PROP_PALETTE, PROP_SPRITES } from '../data/art/props.js';
import { GEAR, giveGear } from '../data/gear.js';
import { drawText } from '../ui/text.js';
import { MiniGame, panel, VES, BRAMBLE } from './moatGameKit.js';
import { festival, addTokens, tallyLine } from './festivalState.js';

// (draft, 14 Dec 2026) THE FESTIVAL STALLS (chapter 7, area 12; notes/docs/chapter-7-area12-festival.md, "The stall
// games"). Built on the Moat's kit (moatGameKit.js): each game is a screen of its own. What every stall shares:
//   - 15 G a go; the first go at each stall is free ("It's the festival."). No HP at stake, ever.
//   - Move keys and Z only. X walks away mid-go (no refund, no penalty).
//   - Four marks: a go, GOOD, GREAT, PERFECT (`marks: [good, great, perfect]`). Pay in Blossom Tokens, never coins:
//     a go 1, good 2, great 4, perfect 6. The first good gives the stall's figure (a keepsake), the first great its charm
//     and 5 tokens more, the first perfect 10 tokens more.
//   - BRAMBLE'S TURN: after your first go at a stall, and after any go that beats your best, Bramble has his: the same
//     game played fast by the stall's own bot (about 7 seconds), ending on YOUR SCORE PLUS ONE. If you scored perfect he
//     can only match it, and Ves gives the point to you. A line from the 2.33 pool, a mark on Ves's tally, and he hands
//     over 1 token, eventually. X skips it. It never plays for a go that didn't beat your best.
//   - Music: "Three Goes a Coin" (`stallGames`) while you play; the room's song comes back when you leave.
// A game's words are in text/interactions/festival_games.txt. A page can start `ves:`, `bramble:`, `host:` or `words:`
// to say who's speaking (the stallholder, `host`, is the default).
// Subclasses give: `key`, `title`, `host` (portrait), `marks`, `seconds`, `figure`, `charm`, `rules` (two lines), and
// reset(), step(dt, keys), paintGame(ctx), autoPlay(keys) (the bot: Bramble's turn and the test page), `score`, `over`.

export const FN_TEXT = 'interactions/festival_games.txt';
export const PRICE = 15;
export const PAY = { go: 1, good: 2, great: 4, perfect: 6 };
const BRAMBLE_SECONDS = 7;
const MARK_NAMES = { go: 'A GO', good: 'GOOD', great: 'GREAT', perfect: 'PERFECT' };
const MARK_COLORS = { go: '#e8e4f4', good: '#8fe08a', great: '#ffd24a', perfect: '#ff8ad0' };

// A prop's picture (cached), and an animation's frame now.
const LOOKS = new Map();
export function look(name) {
  if (!LOOKS.has(name)) LOOKS.set(name, PROP_SPRITES[name] ? makeSprite(PROP_SPRITES[name], PROP_PALETTE) : null);
  return LOOKS.get(name);
}
export const frameOf = (name, t, speed = 0.3) => animationFrame(name, t, speed) || look(name);
export const heroLook = (dir = 'up', i = 0) => HERO_ANIMATIONS[dir]?.[i % 4] ?? HERO_ANIMATIONS.down[0];

// Keys a bot fills (shaped like Input).
export class Keys {
  constructor() { this.down = new Set(); this.pressed = new Set(); }
  isDown(a) { return this.down.has(a); }
  heldDown(a) { return this.down.has(a); }
  wasPressed(a) { return this.pressed.has(a); }
  firstPressed(a) { return this.pressed.has(a); }
  clear() { this.down.clear(); this.pressed.clear(); }
}

export class StallGame extends MiniGame {
  constructor(onExit, { bot = null, brambleTurns = true } = {}) {
    super(onExit, { bot });
    this.fest = festival();
    this.brambleTurns = brambleTurns;
    this.mode = 'menu';
    this.score = 0;
    this.stats = { goes: 0, scores: [], marks: [], bramble: [], tokens: 0 };
    this.autoKeys = new Keys();
    this.playT = 0;
    this.pops = [];
  }

  // Call at the end of the subclass's constructor, once its fields are set.
  open() {
    const goes = this.fest.goes[this.key] ?? 0;
    this.say(goes ? `${this.key}_again` : `${this.key}_hello`, null, () => this.offer());
  }

  // --- Words: a page can say who speaks (`ves:`, `bramble:`, `host:`, `words:`) ---
  say(section, who = null, then = null, fill = null) {
    // (batch C, 14 Dec 2026) A game can keep its words in its own file (`this.textFile`); the shared pools (turn_a...) stay here.
    const pages = Array.isArray(section) ? section : (textFile(this.textFile ?? FN_TEXT)[section] ?? textFile(FN_TEXT)[section]);
    if (!pages?.length) { then?.(); return; }
    let run = null;
    const flush = () => { if (run?.text.length) this.queue.push(run); run = null; };
    for (const raw of pages) {
      const m = /^(ves|bramble|host|words):\s*/.exec(raw);
      const speaker = m ? { ves: VES, bramble: BRAMBLE, host: this.host, words: null }[m[1]] : (who ?? this.host);
      if ((speaker === VES && !inParty(VES)) || (speaker === BRAMBLE && !inParty(BRAMBLE))) continue;
      const text = (fill ? fill(raw) : raw).slice(m ? m[0].length : 0);
      if (!run || run.who !== speaker) { flush(); run = { text: [], who: speaker }; }
      run.text.push(text);
    }
    flush();
    if (then) this.queue.push({ then });
    if (!this.talking) this.nextLine();
  }

  chat(section, then = null, fill = null) { this.say(section, null, then, fill); }

  note(lines, then = null) {
    const pages = [lines].flat().map((l) => `words:${l}`);
    this.say(pages, null, then);
  }

  // --- The stall's menu ---
  offer() {
    this.mode = 'menu';
    music.play(null);
    const free = !(this.fest.goes[this.key] ?? 0);
    const opts = [free ? 'HAVE A GO (free)' : `HAVE A GO (${PRICE} G)`, 'LEAVE'];
    this.choose(opts, (i) => {
      if (opts[i] === 'LEAVE') { this.say(`${this.key}_bye`, null, () => this.leave()); return; }
      if (!free && !this.pay(PRICE)) { this.say(`${this.key}_skint`, null, () => this.offer()); return; }
      this.say(free ? `${this.key}_rules` : `${this.key}_go`, null, () => this.begin());
    });
  }

  begin() {
    this.mode = 'play';
    this.bramble = false;
    this.playT = 0;
    this.score = 0;
    this.pops = [];
    this.reset();
    music.play('stallGames');
  }

  // --- The loop ---
  play(dt, input) {
    if (this.mode === 'play') {
      if (input.wasPressed('cancel')) { this.walkAway(); return; }
      this.playT += dt;
      this.step(dt, input);
      this.tickPops(dt);
      if (this.over || this.playT >= this.seconds) this.end();
    } else if (this.mode === 'bramble') {
      if (input.wasPressed('cancel')) { this.brambleDone(true); return; }
      this.brT += dt;
      // He plays it fast: the whole game in about 7 seconds.
      const subs = Math.max(1, Math.round(this.seconds / BRAMBLE_SECONDS));
      for (let i = 0; i < subs && !this.over && this.playT < this.seconds; i++) {
        this.autoKeys.clear();
        this.autoPlay(this.autoKeys);
        this.playT += 1 / 60;
        this.step(1 / 60, this.autoKeys);
      }
      this.tickPops(dt);
      if (this.over || this.playT >= this.seconds) this.brambleDone(false);
    }
  }

  idle(dt) { this.tickPops(dt); }

  tickPops(dt) {
    for (const p of this.pops) p.t += dt;
    this.pops = this.pops.filter((p) => p.t < 1);
  }

  pop(x, y, text, color = '#ffe14d') { this.pops.push({ x, y, text, color, t: 0 }); }

  walkAway() {
    music.play(null);
    this.mode = 'menu';
    this.say(`${this.key}_walk_away`, null, () => this.offer());
  }

  markOf(score) {
    const [good, great, perfect] = this.marks;
    return score >= perfect ? 'perfect' : score >= great ? 'great' : score >= good ? 'good' : 'go';
  }

  // Your go is over: the card, the tokens, any first prizes, then maybe Bramble's turn.
  end() {
    music.play(null);
    const f = this.fest;
    const score = this.score;
    const mark = this.markOf(score);
    const firstGo = !(f.goes[this.key] ?? 0);
    const best = f.best[this.key] ?? -1;
    f.goes[this.key] = (f.goes[this.key] ?? 0) + 1;
    f.best[this.key] = Math.max(best, score);
    const firsts = (f.firsts[this.key] ??= []);
    let tokensWon = PAY[mark];
    const lines = [];
    const prizes = [];
    if (mark !== 'go' && !firsts.includes('good')) {
      firsts.push('good');
      // (Remembered as a seen scene too, so a room can wait on it: Tolly's fish waits on `fn_good_goldfish`.)
      WORLD_STATE.seenScenes ??= [];
      if (!WORLD_STATE.seenScenes.includes(`fn_good_${this.key}`)) WORLD_STATE.seenScenes.push(`fn_good_${this.key}`);
      giveGear(this.figure);
      if (!f.figures.includes(this.figure)) f.figures.push(this.figure);
      prizes.push(`${this.key}_figure`);
    }
    if ((mark === 'great' || mark === 'perfect') && !firsts.includes('great')) {
      firsts.push('great');
      tokensWon += 5;
      prizes.push(`${this.key}_charm`);
    }
    if (mark === 'perfect' && !firsts.includes('perfect')) {
      firsts.push('perfect');
      tokensWon += 10;
      prizes.push(`${this.key}_perfect`);
    }
    addTokens(tokensWon);
    this.stats.goes++;
    this.stats.scores.push(score);
    (this.stats.secs ??= []).push(Number(this.playT.toFixed(1)));
    this.stats.marks.push(mark);
    this.stats.tokens += tokensWon;
    this.card = { score, mark, tokens: tokensWon, best: f.best[this.key] };
    this.mode = 'result';
    sfx(mark === 'go' ? 'thud' : 'crowdCheer');
    this.say(`${this.key}_mark_${mark}`);
    lines.push(`${tokensWon} Blossom Token${tokensWon === 1 ? '' : 's'}. (${f.tokens} in all.)`);
    this.note(lines);
    for (const p of prizes) {
      this.say(p);
      if (p.endsWith('_figure')) this.note(this.prizeLine(this.figure));
      if (p.endsWith('_charm')) this.note(this.prize(this.charm));
    }
    this.afterEnd?.(mark, score);
    const beatBest = score > best;
    if (this.brambleTurns && inParty(BRAMBLE) && (firstGo || beatBest)) {
      this.queue.push({ then: () => this.brambleTurn(score, mark) });
    } else this.queue.push({ then: () => this.offer() });
    if (!this.talking) this.nextLine();
  }

  prizeLine(id) {
    sfx('heal');
    return `You got the ${{ fn_fig_scooper: 'Scooper Figure', fn_fig_ringer: "Ringer's Umbrella Figure", fn_fig_catcher: 'Catcher Figure' }[id] ?? GEAR[id]?.name ?? id}! (KEEPSAKES)`;
  }

  // --- Bramble's turn ---
  brambleTurn(yours, mark) {
    this.say(`${this.key}_bramble_up`, null, () => {
      this.mode = 'bramble';
      this.bramble = true;
      this.brT = 0;
      this.playT = 0;
      this.score = 0;
      this.pops = [];
      this.yours = yours;
      this.yourMark = mark;
      this.target = mark === 'perfect' ? yours : yours + 1;
      this.reset();
      music.play('stallGames');
    });
  }

  // What his score shows as he goes: never past one under where he ends (he lands it at the very end).
  get brambleShown() {
    if (this.mode !== 'bramble') return this.score;
    return Math.min(this.score, Math.max(0, this.target - 1));
  }

  brambleDone(skipped) {
    music.play(null);
    this.mode = 'result';
    this.score = this.target;
    const f = this.fest;
    const counts = this.tallyCounts !== false;
    const perfect = this.yourMark === 'perfect';
    if (counts) {
      if (perfect) f.tally.hero++;
      else f.tally.bramble++;
    }
    this.stats.bramble.push(this.target);
    this.card = { score: this.target, mark: this.markOf(this.target), bramble: true };
    sfx('crowdCheer');
    if (skipped) this.note('Bramble finishes his go. You missed it. He tells you about it.');
    this.say(`${this.key}_bramble_end`);
    if (counts) {
      const pool = perfect ? ['turn_perfect'] : ['turn_a', 'turn_b', 'turn_c', 'turn_d'];
      this.say(pool[Math.floor(Math.random() * pool.length)]);
      this.note(`Ves's tally: ${tallyLine()}`);
    }
    addTokens(1);
    this.stats.tokens += 1;
    this.note('After a while, Bramble hands you 1 Blossom Token. He was going to keep it.');
    this.queue.push({ then: () => this.offer() });
    if (!this.talking) this.nextLine();
  }

  // --- Drawing ---
  paint(ctx) {
    this.paintGame(ctx);
    for (const p of this.pops) drawText(ctx, p.text, p.x, p.y - p.t * 30, { size: 22, align: 'center', color: p.color, outline: '#08070d' });
    if (this.mode === 'play' || this.mode === 'bramble') {
      const shown = this.mode === 'bramble' ? this.brambleShown : this.score;
      drawText(ctx, `${this.mode === 'bramble' ? 'BRAMBLE' : 'POINTS'} ${shown}`, 20, 448, { size: 26, color: '#ffe14d', outline: '#08070d' });
      drawText(ctx, `${Math.max(0, Math.ceil(this.seconds - this.playT))}`, 320, 448, { size: 26, align: 'center', color: '#ffffff', outline: '#08070d' });
      this.paintHud?.(ctx);
    }
    if (this.mode === 'bramble') {
      drawText(ctx, `BRAMBLE'S TURN  (to beat: ${this.yours})`, 320, 8, { size: 24, align: 'center', color: '#ffb070', outline: '#08070d' });
      drawText(ctx, 'X: skip', 620, 448, { size: 20, align: 'right', color: '#c8c4d8', outline: '#08070d' });
    } else if (this.mode === 'play') this.drawRules(ctx, this.rules);
    if (this.mode === 'result' && this.card) this.drawCard(ctx);
    if (this.mode !== 'bramble') this.drawPurse(ctx);
  }

  drawPurse(ctx) {
    drawText(ctx, `${this.fest.tokens} TOKENS`, 620, 424, { size: 22, align: 'right', color: '#ffb0d0', outline: '#08070d' });
    drawText(ctx, `${HERO_STATE.gold ?? 0} G`, 620, 448, { size: 22, align: 'right', color: '#ffe14d', outline: '#08070d' });
  }

  drawCard(ctx) {
    const c = this.card;
    const x = 190;
    const y = 120;
    panel(ctx, x, y, 260, 120);
    drawText(ctx, c.bramble ? "BRAMBLE'S GO" : this.title, 320, y + 12, { size: 22, align: 'center', color: '#c8c4d8' });
    drawText(ctx, `${c.score} POINTS`, 320, y + 38, { size: 32, align: 'center', color: '#ffffff' });
    drawText(ctx, MARK_NAMES[c.mark], 320, y + 74, { size: 30, align: 'center', color: MARK_COLORS[c.mark] });
    if (!c.bramble) drawText(ctx, `best ${c.best}`, x + 248, y + 98, { size: 18, align: 'right', color: '#8a86a0' });
  }

  // The marks along the bottom-right, so you know what you're going for.
  drawMarks(ctx, x = 420, y = 452) {
    const [good, great, perfect] = this.marks;
    drawText(ctx, `${good} / ${great} / ${perfect}`, x, y, { size: 18, align: 'center', color: '#c8c4d8', outline: '#08070d' });
  }
}

// A test-page bot for any stall: plays `goes` goes with the stall's own autoPlay, then leaves.
export function stallBot(goes = 2, style = 'best') {
  return (game, keys) => {
    if (game.choice) {
      const opts = game.choice.options;
      game.choice.cursor = game.stats.goes >= goes ? opts.length - 1 : 0;
      keys.pressed.add('confirm');
      return;
    }
    if (game.mode !== 'play') return;
    if (style === 'lazy') { if (Math.floor(game.playT * 3) % 3 === 0) keys.down.add('confirm'); return; }
    const k = new Keys();
    game.autoPlay(k);
    for (const a of k.down) keys.down.add(a);
    for (const a of k.pressed) keys.pressed.add(a);
  };
}
