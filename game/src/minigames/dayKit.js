import { music, sfx } from '../audio/music.js';
import { HERO_STATE } from '../characters/heroState.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { drawText } from '../ui/text.js';
import { StallGame } from './stallKit.js';

// (draft, 16 Dec 2026) CHERRYWICK'S DAYTIME GAMES (area 11, the day rooms): dango stack (ww_4), kite flying (ww_8) and
// paper boats (ww_4). The festival night's stall kit (stallKit.js) with the night's money taken out: a go is 15 G
// (the first is free), no Blossom Tokens, no Bramble's turn (he has his own go on the night). Pay is gold:
//   every go     good 20, great 45, perfect 80 G
//   first time   good +60, great +120, perfect +200 G (once each, kept with the world)
// A game's words are in text/interactions/cherrywick_games.txt. Subclasses give what StallGame asks for, plus `key`,
// `title`, `host`, `marks`, `seconds`, `rules`, reset(), step(dt, keys), paintGame(ctx), autoPlay(keys).

export const DAY_TEXT = 'interactions/cherrywick_games.txt';
const EVERY = { go: 0, good: 20, great: 45, perfect: 80 };
const FIRST = { good: 60, great: 120, perfect: 200 };

export function dayRecord(key) {
  WORLD_STATE.dayGames ??= {};
  WORLD_STATE.dayGames[key] ??= { goes: 0, best: -1, firsts: [] };
  return WORLD_STATE.dayGames[key];
}

export class DayGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, { ...opts, brambleTurns: false });
    this.textFile = DAY_TEXT;
    this.tallyCounts = false;
  }

  // The base class's free-first-go test reads `fest.goes`; keep that and our own record in step.
  end() {
    music.play(null);
    const rec = dayRecord(this.key);
    const f = this.fest;
    const score = this.score;
    const mark = this.markOf(score);
    const best = rec.best;
    rec.goes++;
    rec.best = Math.max(best, score);
    f.goes[this.key] = rec.goes;
    f.best[this.key] = rec.best;
    let gold = EVERY[mark];
    const firsts = [];
    for (const m of ['good', 'great', 'perfect']) {
      const reached = this.marks[['good', 'great', 'perfect'].indexOf(m)] <= score;
      if (reached && !rec.firsts.includes(m)) { rec.firsts.push(m); gold += FIRST[m]; firsts.push(m); }
    }
    this.stats.goes++;
    this.stats.scores.push(score);
    this.stats.marks.push(mark);
    this.stats.gold = (this.stats.gold ?? 0) + gold;
    this.card = { score, mark, best: rec.best };
    this.mode = 'result';
    sfx(mark === 'go' ? 'thud' : 'crowdCheer');
    this.say(`${this.key}_mark_${mark}`);
    if (gold > 0) {
      HERO_STATE.gold = (HERO_STATE.gold ?? 0) + gold;
      sfx('coins');
      this.note(`${gold} G${firsts.length ? ' (a first for that mark, so extra)' : ''}.`);
    }
    this.queue.push({ then: () => this.offer() });
    if (!this.talking) this.nextLine();
  }

  drawPurse(ctx) {
    drawText(ctx, `${HERO_STATE.gold ?? 0} G`, 620, 448, { size: 22, align: 'right', color: '#ffe14d', outline: '#08070d' });
  }
}

// A dusk sky and ground for a day game's backdrop.
export function duskSky(ctx, top = '#f0b090', mid = '#f6d0a8', ground = '#6a4a38', groundY = 430) {
  const g = ctx.createLinearGradient(0, 0, 0, groundY);
  g.addColorStop(0, top);
  g.addColorStop(1, mid);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 480);
  ctx.fillStyle = ground;
  ctx.fillRect(0, groundY, 640, 480 - groundY);
}
