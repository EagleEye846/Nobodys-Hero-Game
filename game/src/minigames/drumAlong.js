import { music, sfx } from '../audio/music.js';
import { drawText } from '../ui/text.js';
import { FESTIVAL_DRUM_CALLS } from '../data/music/festivalNightTheme.js';
import { drawBig } from './moatGameKit.js';
import { StallGame, look } from './stallKit.js';

// (draft, 14 Dec 2026) DRUM-ALONG (the festival night, fn_9, the drum yard; stall game 7). The free drum at the foot
// of the drum tower, close up; the three drummers behind it. Call and answer: the drummers play a bar, you play it back.
// Z hits the drum's middle (DON); LEFT or RIGHT hits the rim (KA); UP on the shout (HUP!). Three short songs, each
// faster (138, 152, 168), about 36 seconds in all. The calls are the festival song's own drum calls
// (FESTIVAL_DRUM_CALLS in festivalNightTheme.js, its drum tower break), so the stall plays what the town is playing.
// A hit's on the beat of a call's step: a step on the beat is a DON, the rest are KA. The notes fall while the
// drummers play them, so you always hear the bar before you play it.
// Points: a hit near its beat (a tenth of a second either side, wide) 1, on it 2. Each song ends on a shout: UP on the
// "HUP!" for 2. Marks 40 / 70 / 96 (of 118). The third song is the cruel one: its answers come on the off-beats.
// The drummers play the stall's whole song themselves, so "Three Goes a Coin" is not played here.
// Scene 2.29 plays in the first hello (Bramble gets the shouting bit). Charm: the Drummer's Callus.
// BRAMBLE'S TURN: he does the shouting bit through all three songs, including where there isn't one. The drummers
// follow him. It scores.

const SONGS = [
  { bpm: 138, calls: [0, 1, 0], off: 0 },
  { bpm: 152, calls: [1, 0, 1], off: 0 },
  { bpm: 168, calls: [0, 2], off: 2 },
];
const NEAR = 0.12;
const ON = 0.05;
const LINE_Y = 352;
const LANES = { don: 320, ka: 220, hup: 420 };
const GAP = 1.2;

// Every song laid out in time: the count-in, each call bar (the drummers), each answer bar (you), the shout.
export function drumChart() {
  const notes = [];
  const calls = [];
  const clicks = [];
  const songStarts = [];
  let t = 1;
  SONGS.forEach((song, si) => {
    const beat = 60 / song.bpm;
    const bar = beat * 4;
    const sixteenth = beat / 4;
    songStarts.push({ t, si, bpm: song.bpm });
    for (let b = 0; b < 4; b++) clicks.push({ t: t + b * beat });
    t += bar;
    for (const ci of song.calls) {
      const pattern = FESTIVAL_DRUM_CALLS[ci];
      for (let s = 0; s < 16; s++) if (pattern[s] === 'x') calls.push({ t: t + s * sixteenth, type: s % 4 === 0 ? 'don' : 'ka' });
      t += bar;
      for (let s = 0; s < 16; s++) {
        if (pattern[s] !== 'x') continue;
        const at = s + song.off;
        notes.push({ t: t + at * sixteenth, type: at % 4 === 0 ? 'don' : 'ka', song: si, bar, judged: false });
      }
      t += bar;
    }
    // The shout, a beat after the last answer (the cruel song's off-beat answers run on into that beat).
    notes.push({ t: t + beat, type: 'hup', song: si, bar, judged: false });
    calls.push({ t: t + beat, type: 'hup' });
    t += beat + GAP;
  });
  return { notes, calls, clicks, songStarts, length: t + 0.6 };
}

export class DrumAlongGame extends StallGame {
  constructor(onExit, opts = {}) {
    super(onExit, opts);
    this.key = 'drums';
    this.textFile = 'interactions/festival_games_c.txt';
    this.title = 'DRUM-ALONG';
    this.host = 'c7_bandleader';
    this.marks = [40, 70, 96];
    this.seconds = drumChart().length;
    this.figure = 'fn_fig_drummer';
    this.charm = 'fn_drummers_callus';
    this.rules = ['They play a bar; you play it back. Z: DON (the middle).',
      'LEFT or RIGHT: KA (the rim). UP on the HUP!'];
    this.reset();
    this.open();
  }

  reset() {
    const chart = drumChart();
    this.notes = chart.notes;
    this.calls = chart.calls.map((c) => ({ ...c, done: false }));
    this.clicks = chart.clicks.map((c) => ({ ...c, done: false }));
    this.songStarts = chart.songStarts;
    this.song = 0;
    this.flash = { don: 0, ka: 0, hup: 0 };
    this.drummerHit = [0, 0, 0];
    this.hushed = false;
    this.judge = null;
    this.over = false;
    this.shouts = 0;
  }

  noise(name) { if (!this.bramble) sfx(name); }

  step(dt, keys) {
    if (!this.hushed) { music.play(null); this.hushed = true; }
    const now = this.playT;
    for (const s of this.songStarts) if (now >= s.t) this.song = s.si;
    // The count-in and the drummers' calls.
    for (const c of this.clicks) if (!c.done && now >= c.t) { c.done = true; this.noise('knockShort'); }
    for (const [i, c] of this.calls.entries()) {
      if (c.done || now < c.t) continue;
      c.done = true;
      if (c.type === 'hup') { this.drummerHit = [0.2, 0.2, 0.2]; continue; }
      this.drummerHit[i % 3] = 0.12;
      this.noise(c.type === 'don' ? 'thud' : 'clack');
    }
    for (const k of Object.keys(this.flash)) this.flash[k] = Math.max(0, this.flash[k] - dt);
    this.drummerHit = this.drummerHit.map((v) => Math.max(0, v - dt));
    if (this.judge) { this.judge.t += dt; if (this.judge.t > 0.5) this.judge = null; }
    // Your hits.
    const press = keys.wasPressed('confirm') ? 'don' : (keys.wasPressed('left') || keys.wasPressed('right')) ? 'ka' : keys.wasPressed('up') ? 'hup' : null;
    if (press) this.hit(press, now);
    // Notes gone past.
    for (const n of this.notes) if (!n.judged && now - n.t > NEAR) { n.judged = true; n.result = 'miss'; }
    // Bramble shouts whenever he likes. The drummers follow him.
    if (this.bramble && Math.random() < dt * 1.4) { this.shouts++; this.pop(120 + Math.random() * 400, 150 + Math.random() * 80, 'HUP!', '#ffb070'); }
  }

  hit(type, now) {
    this.flash[type] = 0.12;
    this.noise(type === 'don' ? 'thud' : type === 'ka' ? 'clack' : 'holler');
    let best = null;
    for (const n of this.notes) {
      if (n.judged) continue;
      const d = Math.abs(n.t - now);
      if (d <= NEAR && (!best || d < Math.abs(best.t - now))) best = n;
    }
    if (!best) return;
    best.judged = true;
    if (best.type !== type) { best.result = 'wrong'; this.judge = { text: type === 'hup' ? 'NOT YET' : 'OTHER DRUM', color: '#c8c4d8', t: 0 }; return; }
    const on = Math.abs(best.t - now) <= ON;
    const points = best.type === 'hup' ? 2 : on ? 2 : 1;
    best.result = on ? 'on' : 'near';
    this.score += points;
    this.judge = { text: best.type === 'hup' ? 'HUP! +2' : on ? 'ON IT! +2' : 'NEAR +1', color: on || best.type === 'hup' ? '#ffe14d' : '#ffffff', t: 0 };
  }

  // The bot: hits every note the moment it's due, with the right drum.
  autoPlay(keys) {
    const now = this.playT;
    const due = this.notes.find((n) => !n.judged && Math.abs(n.t - now) <= 0.012);
    if (!due) return;
    keys.pressed.add(due.type === 'don' ? 'confirm' : due.type === 'ka' ? (Math.random() < 0.5 ? 'left' : 'right') : 'up');
  }

  // --- Drawing ---
  paintGame(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 480);
    sky.addColorStop(0, '#121430'); sky.addColorStop(0.7, '#2a2040'); sky.addColorStop(1, '#3a2830');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 480);
    // The tower's timbers behind, the three drummers at their drums.
    ctx.fillStyle = '#2e221c';
    for (const x of [70, 230, 410, 570]) ctx.fillRect(x, 40, 10, 220);
    ctx.fillRect(60, 120, 530, 8); ctx.fillRect(60, 200, 530, 8);
    const who = ['c7f_bandleader', 'fnf_oni_bear', 'fnf_tiger_dog'];
    [150, 320, 490].forEach((x, i) => {
      const bob = this.drummerHit[i] > 0 ? 6 : 0;
      ctx.fillStyle = '#a8322a'; ctx.beginPath(); ctx.ellipse(x, 262, 46, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e6dcbe'; ctx.beginPath(); ctx.ellipse(x, 250, 38, 14, 0, 0, Math.PI * 2); ctx.fill();
      drawBig(ctx, look(who[i]), x, 246 + bob, 3);
      if (this.drummerHit[i] > 0) { ctx.fillStyle = 'rgba(255, 240, 200, 0.6)'; ctx.beginPath(); ctx.ellipse(x, 250, 30, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    });
    // The lanes the notes come down: KA on the left, DON in the middle, the shout on the right.
    const lead = this.notes[0]?.bar ?? 1.74;
    for (const [type, x] of Object.entries(LANES)) {
      ctx.fillStyle = 'rgba(8, 7, 13, 0.45)'; ctx.fillRect(x - 30, 60, 60, LINE_Y - 40);
      ctx.fillStyle = this.flash[type] > 0 ? '#ffe14d' : '#c8c4d8'; ctx.fillRect(x - 30, LINE_Y - 2, 60, 4);
      drawText(ctx, type === 'don' ? 'DON (Z)' : type === 'ka' ? 'KA (L/R)' : 'HUP! (UP)', x, LINE_Y + 8, { size: 18, align: 'center', color: '#e8e4f4', outline: '#08070d' });
    }
    if (this.mode === 'play' || this.mode === 'bramble') {
      for (const n of this.notes) {
        if (n.judged && n.result !== 'on' && n.result !== 'near') continue;
        const ahead = n.t - this.playT;
        if (ahead > n.bar || ahead < -0.2) continue;
        if (n.judged) continue;
        const y = LINE_Y - (ahead / n.bar) * (LINE_Y - 70);
        const x = LANES[n.type];
        if (n.type === 'don') { ctx.fillStyle = '#d04a36'; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f6efda'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); }
        else if (n.type === 'ka') { ctx.strokeStyle = '#4ab0e0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.stroke(); }
        else drawText(ctx, 'HUP!', x, y - 12, { size: 26, align: 'center', color: '#ffb070', outline: '#08070d' });
      }
      // Which bar is whose.
      const listening = this.calls.some((c) => !c.done && c.t - this.playT < lead * 0.5) && !this.notes.some((n) => !n.judged && n.t - this.playT < lead * 0.95);
      drawText(ctx, listening ? 'LISTEN...' : 'PLAY IT BACK!', 320, 64, { size: 22, align: 'center', color: listening ? '#a8d0ee' : '#ffe14d', outline: '#08070d' });
      drawText(ctx, `SONG ${this.song + 1}/3  (${SONGS[this.song].bpm})${this.song === 2 ? '  the cruel one' : ''}`, 320, 88, { size: 18, align: 'center', color: '#c8c4d8', outline: '#08070d' });
    }
    // The free drum, close up.
    ctx.fillStyle = '#6e1f1c'; ctx.beginPath(); ctx.ellipse(320, 430, 120, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = this.flash.ka > 0 ? '#fae890' : '#c0921e'; ctx.beginPath(); ctx.ellipse(320, 412, 110, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = this.flash.don > 0 ? '#fffaf0' : '#e6dcbe'; ctx.beginPath(); ctx.ellipse(320, 412, 96, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(160, 120, 80, 0.35)'; ctx.beginPath(); ctx.ellipse(320, 412, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (this.judge) drawText(ctx, this.judge.text, 320, 300 - this.judge.t * 30, { size: 26, align: 'center', color: this.judge.color, outline: '#08070d' });
    if (this.mode === 'bramble') drawBig(ctx, look('bramble_stand'), 470, 470, 3);
  }

  paintHud(ctx) {
    this.drawMarks(ctx);
  }
}
