import { sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { drawBig } from './moatGameKit.js';
import { look, heroLook } from './stallKit.js';
import { ContestRound } from './contestKit.js';

// (draft, 15 Dec 2026) ROUND FOUR: THE THREE-LEGGED RACE (the festival night's contest, fn_22; all three; scene 2.44). A
// lane across the stage. The three of you tied at the ankles with festival ribbon, the hero in the middle: Ves on the
// left ribbon, Bramble on the right. Two other teams: the second-place regulars, and Starch, Mangle and Tolly.
//   - The ribbons flash in turn: LEFT for the left ribbon, RIGHT for the right, and Z when Bramble has to HOP to keep up
//     (his legs are shorter: every third step is a hop). Keep the pattern and you trot. Break it and you all go over, in
//     order of height (Ves, then you, then Bramble), and lie there a second.
//   - THE TWIST: Bramble shouts the legs as you go and is wrong about a third of the time. Trust the ribbons, not Bramble.
//   - Falling over is fine: the crowd loves it. A fall costs about a second.
//   - GREAT: across inside 30 seconds, or four falls or more (either: the judges give up). GOOD: across inside 45, or two
//     falls. Out of time at 60 s, the judges carry you over the line (it still counts as across, slowly).

const STEPS = 72;
const MIN_GAP = 0.27;
const FALL = 1.1;
const PATTERN = ['left', 'right', 'hop'];
const LANE_FROM = 70;
const LANE_TO = 560;
const KEY_OF = { left: 'left', right: 'right', hop: 'confirm' };
const SAY = { left: 'LEFT!', right: 'RIGHT!', hop: 'HOP!' };

export class ThreeLeggedGame extends ContestRound {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'legs';
    this.round = 4;
    this.title = 'THE THREE-LEGGED RACE';
    this.seconds = 60;
    this.rules = ['Follow the RIBBONS: LEFT, RIGHT, and Z when Bramble has to hop.',
      'Bramble shouts the legs too. He is often wrong.'];
    this.reset();
    this.open();
  }

  reset() {
    this.steps = 0;
    this.due = 0;
    this.gap = 0;
    this.falls = 0;
    this.down = 0;
    this.bump = 0;
    this.shout = null;
    this.shoutT = 0;
    this.wrongShouts = 0;
    this.finishedAt = null;
    this.carried = false;
    this.others = [{ who: 'regulars', at: 0, speed: STEPS / 27, down: 0 }, { who: 'washers', at: 0, speed: STEPS / 24, down: 0, clumsy: true }];
    this.over = false;
    this.score = 0;
    this.newShout();
  }

  newShout() {
    const right = PATTERN[this.due % 3];
    const wrong = Math.random() < 0.34;
    const pick = wrong ? PATTERN.filter((p) => p !== right)[Math.floor(Math.random() * 2)] : right;
    if (wrong) this.wrongShouts++;
    this.shout = pick;
    this.shoutT = 0;
  }

  step(dt, keys) {
    const now = this.playT;
    this.gap = Math.max(0, this.gap - dt);
    this.bump = Math.max(0, this.bump - dt);
    this.shoutT += dt;
    // The other teams: the regulars trot, the washers go over now and then.
    for (const o of this.others) {
      if (o.down > 0) { o.down -= dt; continue; }
      o.at = Math.min(STEPS, o.at + o.speed * dt);
      if (o.clumsy && Math.random() < dt * 0.35) o.down = 1.2;
    }
    if (this.finishedAt != null) { if (now - this.finishedAt > 1) this.over = true; return; }
    if (this.down > 0) { this.down -= dt; if (this.down <= 0) this.newShout(); return; }
    const pressed = ['left', 'right', 'confirm'].find((k) => keys.wasPressed(k));
    if (pressed && this.gap <= 0) {
      const want = KEY_OF[PATTERN[this.due % 3]];
      if (pressed === want) {
        this.steps++;
        this.due++;
        this.gap = MIN_GAP;
        this.bump = 0.12;
        sfx(want === 'confirm' ? 'jump' : 'stepPlanks');
        this.newShout();
        if (this.steps >= STEPS) { this.finishedAt = now; sfx('crowdCheer'); this.pop(LANE_TO, 190, 'OVER THE LINE!', '#ffe14d'); }
      } else {
        this.falls++;
        this.down = FALL;
        sfx('thud');
        sfx('crowdCheer');
        this.pop(this.xNow(), 220, ['DOWN WE GO!', 'IN ORDER OF HEIGHT!', 'THE CROWD LOVES IT!', 'AGAIN!'][this.falls % 4], '#ffb070');
      }
    }
    this.score = this.steps;
    if (now >= this.seconds - 0.05 && this.finishedAt == null) {
      this.carried = true;
      this.finishedAt = now;
      this.over = true;
    }
  }

  xNow() { return LANE_FROM + (LANE_TO - LANE_FROM) * (this.steps / STEPS); }

  judge() {
    const t = this.finishedAt ?? this.playT;
    // Carried over the line by the stagehands: fine, however many falls (mashing the keys never finishes).
    // On your own feet, the crowd loves a good tumble on the way: 4+ falls counts like a fast run.
    if (this.carried) return 'fine';
    if (t <= 30 || this.falls >= 4) return 'great';
    if (t <= 45 || this.falls >= 2) return 'good';
    return 'fine';
  }

  scoreLine() {
    const t = Math.round(this.finishedAt ?? this.playT);
    return this.carried ? `CARRIED OVER, ${this.falls} FALL${this.falls === 1 ? '' : 'S'}` : `${t} S, ${this.falls} FALL${this.falls === 1 ? '' : 'S'}`;
  }

  details() { return { falls: this.falls, carried: this.carried }; }

  hudLine() { return `STEPS ${this.steps}/${STEPS}   FALLS ${this.falls}`; }

  // The bot: the ribbon's leg, just after the last step lands (and now and then Bramble's, if it's not playing well).
  autoPlay(keys) {
    if (this.down > 0 || this.gap > 0 || this.finishedAt != null) return;
    const right = KEY_OF[PATTERN[this.due % 3]];
    keys.pressed.add(Math.random() < this.skill ? right : KEY_OF[this.shout]);
  }

  // --- Drawing ---
  paintGame(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#101634'); sky.addColorStop(1, '#2a2440');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 480);
    drawBig(ctx, look('fns_backdrop_race'), 320, 210, 2);
    ctx.fillStyle = '#4e3b2a'; ctx.fillRect(0, 210, 640, 270);
    // Three lanes: the regulars, the washers, then you at the front.
    const lanes = [250, 300, 380];
    for (const y of lanes) { ctx.fillStyle = '#6f563f'; ctx.fillRect(0, y, 640, 2); }
    drawBig(ctx, look('fns_finish'), LANE_TO + 30, 388, 2);
    const xOf = (at) => LANE_FROM + (LANE_TO - LANE_FROM) * (at / STEPS);
    const team = (sprites, x, y, down, scale) => {
      sprites.forEach((name, i) => {
        const sx = x - 20 * scale + i * 14 * scale;
        if (down > 0) {
          ctx.save(); ctx.translate(sx, y); ctx.rotate(Math.PI / 2); drawBig(ctx, look(name) ?? name, 0, 0, scale); ctx.restore();
        } else drawBig(ctx, typeof name === 'string' ? look(name) : name, sx, y, scale);
      });
    };
    team(['c7f_mt_society_c', 'c7f_parasol_lady', 'c7f_townsman'], xOf(this.others[0].at), lanes[0], this.others[0].down, 1.5);
    team(['c7f_mt_starch', 'c7f_mt_tolly', 'c7f_mt_mangle'], xOf(this.others[1].at), lanes[1], this.others[1].down, 1.5);
    // You three: Ves, the hero, Bramble; over in order of height when you fall.
    const x = this.xNow();
    const y = lanes[2] + (this.bump > 0 ? -4 : 0);
    const fallen = this.down > 0 ? Math.min(3, Math.floor((FALL - this.down) / 0.12) + 1) : 0;
    const three = [look('vesper_stand'), heroLook('right', this.steps % 4), look('bramble_stand')];
    three.forEach((sprite, i) => {
      const sx = x - 44 + i * 40;
      if (i < fallen) { ctx.save(); ctx.translate(sx, lanes[2] - 6); ctx.rotate(Math.PI / 2); drawBig(ctx, sprite, 0, 0, 3); ctx.restore(); }
      else drawBig(ctx, sprite, sx, i === 2 && this.bump > 0 && PATTERN[(this.due + 2) % 3] === 'hop' ? y - 10 : y, 3);
    });
    // The ribbons at the ankles: the one that's due flashes.
    const due = PATTERN[this.due % 3];
    const flash = this.down <= 0 && this.finishedAt == null && Math.floor(this.playT * 8) % 2 === 0;
    const ribbon = (x0, x1, color, on) => { ctx.fillStyle = on && flash ? '#ffffff' : color; ctx.fillRect(x0, lanes[2] - 8, x1 - x0, on ? 6 : 4); };
    ribbon(x - 44, x - 4, '#dc5a8a', due === 'left');
    ribbon(x - 4, x + 36, '#4a80c4', due === 'right');
    if (due === 'hop' && this.down <= 0) drawText(ctx, 'HOP (Z)', x + 36, lanes[2] - 104, { size: 20, align: 'center', color: flash ? '#ffffff' : '#ffe14d', outline: '#08070d' });
    if (due !== 'hop' && this.down <= 0) drawText(ctx, due === 'left' ? 'LEFT' : 'RIGHT', due === 'left' ? x - 24 : x + 16, lanes[2] + 4, { size: 18, align: 'center', color: '#ffffff', outline: '#08070d' });
    // Bramble's shout, in a bubble over him.
    if (this.shout && this.down <= 0 && this.finishedAt == null && this.mode === 'play') {
      drawText(ctx, SAY[this.shout], x + 36, lanes[2] - 80, { size: 22, align: 'center', color: '#ffb070', outline: '#08070d' });
    }
    // The crowd along the front.
    for (let k = 0; k < 3; k++) drawBig(ctx, look(k % 2 ? 'fns_crowd' : 'fns_crowd_b'), 100 + k * 240, 484, 2);
  }
}
