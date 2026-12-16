import { sfx } from '../audio/music.js';
import { giveGear, hasGear } from '../data/gear.js';
import { drawText } from '../ui/text.js';
import { drawBig } from './moatGameKit.js';
import { StallGame, look } from './stallKit.js';
import { festival, spendTokens } from './festivalState.js';

// (draft, 14 Dec 2026) THE PRIZE TRAY (the festival night, fn_6, by the armourer's): the prize-booth keeper's tray of
// joke prizes, out on the street until his booth (fn_10) is built. Prices in Blossom Tokens; it buys nothing back and
// takes no coins. The four joke prizes only (scene 2.34's lines, one set each). Later the booth carries the gear too.

export const TRAY = [
  { id: 'fn_radish', name: 'RADISH', tokens: 2 },
  { id: 'fn_second_ribbon', name: 'RIBBON', tokens: 3 },
  { id: 'fn_confetti', name: 'CONFETTI', tokens: 4 },
  { id: 'fn_empty_bowl', name: 'FISH BOWL', tokens: 5 },
];

export class PrizeTray extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'tray';
    this.title = 'THE PRIZE TRAY';
    this.host = 'c7_prize_stall';
    this.marks = [1, 2, 3];
    this.seconds = 1;
    this.bought = [];
    this.open();
  }

  open() {
    const f = festival();
    const first = !f.goes.tray;
    f.goes.tray = (f.goes.tray ?? 0) + 1;
    this.say(first ? 'tray_hello' : 'tray_again', null, () => this.offer());
  }

  offer() {
    this.mode = 'menu';
    const left = TRAY.filter((p) => !hasGear(p.id));
    const opts = [...left.map((p) => `${p.name} (${p.tokens})`), 'LEAVE'];
    this.choose(opts, (i) => {
      if (i >= left.length) { this.say('tray_bye', null, () => this.leave()); return; }
      const prize = left[i];
      if (!spendTokens(prize.tokens)) { sfx('error'); this.say('tray_short', null, () => this.offer()); return; }
      sfx('buy');
      giveGear(prize.id);
      festival().bought.push(prize.id);
      this.bought.push(prize.id);
      this.stats.goes++;
      this.say(`tray_${prize.id}`, null, () => this.offer());
    });
  }

  reset() {}
  step() {}
  autoPlay() {}

  paintGame(ctx) {
    ctx.fillStyle = '#16142a';
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(80, 250, 480, 22);
    ctx.fillStyle = '#6a4a32'; ctx.fillRect(80, 240, 480, 12);
    ctx.fillStyle = '#c84a3a'; ctx.fillRect(80, 252, 480, 4);
    drawBig(ctx, look('c7f_prize_stall'), 320, 236, 4);
    drawBig(ctx, look('fnp_prize_tray'), 320, 300, 4);
    drawText(ctx, 'TOKENS FOR PRIZES. THE RADISH IS AT THE FRONT.', 320, 330, { size: 22, align: 'center', color: '#e8e4f4', outline: '#08070d' });
  }
}
