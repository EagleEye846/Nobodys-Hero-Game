import { UI_WIDTH, UI_HEIGHT } from '../config.js';
import { STAR_FORGINGS } from '../data/fallenStar.js';
import { drawText, textWidth } from '../ui/text.js';
import { music, sfx } from '../audio/music.js';

// THE REFORGE SHOW: the big moment every time the Fallen Star is reforged,
// once a chapter, in each smith's own style.
//
// (draft, 22 November 2026) Redrawn after Patrick's playtest: the old show had
// a giant smith, a stick arm with a big floating hammer and a sunburst of rays
// ("the hammer looks goofy and the light looks goofy"). Now it's a close-up in
// the dark: the screen is black but for the one warm light of the forge. In
// that light lie the anvil and the blade; the smith's paw holds the grip, and
// the other paw swings the hammer down out of the dark. Everything is drawn in
// pixels at the game's own size (one art pixel = 4 screen pixels), the hands
// and the hammer in the colours of the smith's own sprite, with the hammer no
// bigger than it is in their hand in the world. The light is worked out per
// pixel, so the hammer is only seen when it comes into the glow (or in the
// flash of a blow). Each blow: a hit stop, a white flash that lights the paw
// and hammer for an instant, a hard glint along the anvil, a spray of sparks,
// the smith's own anvil sound. Then the smith brings the star shard down in
// tongs and it melts into the chipped blade, and star-light runs out along the
// steel from the mend. The blade lifts and turns point-up in the dark, glowing
// softly, and the new name is shown.
// The old drawing is in notes/overnight-backup-2026-11-22/reforge/.
//
// About ten seconds, and the sting is written to the show's clock (12
// November 2026). Every smith's show keeps the same marks, in real seconds
// from the start:
//   0       the screen goes dark, the sting begins (the Falling Star rung
//           once, softly, its last note landing on the first blow)
//   ~0.7    the fire flares
//   1.5-4.5 the blows, each on a beat of the sting (Orla's 2, 3, 4)
//   ~5      the shard comes down; the sting plays the Falling Star again
//   6.0     THE FLARE: the shard is gone into the blade on the star's last
//           note, the sting's big hit
//   7.2     the new name
//   8.7     Z can end it; at 10.1 it has ended by itself
// The show keeps its clock on the sting's (the audio clock), so the blows
// and the flare land on the music even if a frame comes late. Each style's
// `lead`, `interval`, `toSink` and `fallTime` were worked out (with the slow
// motion and the hit stops counted in) to put the blows and the flare on
// those seconds; change one and the sting no longer lines up.
//
// It is a `forge_show` step in a cutscene (src/overworld/scenePlayer.js), and
// plays after reforgeAt() whether the reforge came from a room's trigger or
// from the shop's TALK topic ("The star sword"). It does not change the save:
// the reforge has already happened. It always ends by itself (a hold-to-
// continue, then an automatic end), so it can never hold the game.
//
// Time inside the show is its own clock `u` that slows down around each
// strike (the slow motion) and stops for a moment on each hit (the hit stop).
// The look is seeded, so a still of any moment is the same every time
// (tools/preview.html?reforge=<smith>&at=<moment>).

const W = UI_WIDTH;
const H = UI_HEIGHT;
// The close-up is drawn in art pixels, each P screen pixels across.
const P = 4;
const AW = Math.round(W / P);
const AH = Math.round(H / P);

// The sword, drawn point-right on its own little canvas (art pixels):
// pommel, grip, crossguard, then 64 pixels of blade, with the chip the shard
// goes back into near the point.
const SWORD_W = 80;
const SWORD_H = 13;
const SWORD_CY = 6;
const BLADE_X0 = 14;
const BLADE_LEN = 64;
const NOTCH_L = 59;
// Where it lies on the anvil (the sword canvas's top-left, art pixels), the
// blade's top edge, where the hammer lands, and the anvil's face.
const REST = { x: 22, y: 78 };
const BLADE_TOP = REST.y + SWORD_CY - 2;
const STRIKE_AX = 74;
const ANVIL_TOP = 86;
// The reveal: point-up in the middle of the screen, three screen pixels an art pixel.
const RAISED = { x: 320, y: 128, scale: 3 };
// The smith's shoulders, off the left edge: the hammer arm from up high, the
// holding arm from low down.
const SHOULDER = { x: -18, y: 14 };
const LOW_SHOULDER = { x: -16, y: 124 };
const OUTLINE = '#120c1c';

// Each smith's forge: how it looks, how fast they work, what the fire is like,
// and their paws and hammer (colours from their own sprites: Teasel in
// src/data/art/lasthome.js + props.js, Hobnail in belowFolk.js, Orla in coastFolk.js).
export const REFORGE_STYLES = {
  // Teasel: a village smith. Brisk, four quick blows, sparks everywhere.
  // Blows at 1.5, 2.5, 3.5, 4.5 s; the shard starts down at 5.0 and lands at 6.0.
  lasthome_smithy: {
    who: 'Teasel', backdrop: 'hearth', sting: 'reforgeTeasel',
    strikes: 4, windup: 0.42, interval: 0.579, fall: 0.1, hitStop: 0.06, slow: 0.45, shake: 5, sparks: 54, power: 1,
    lead: 0.359, toSink: 0.254, fallTime: 0.89,
    hit: 'forgeHitBright', quench: false,
    glow: '255, 170, 70', fire: ['#fff4c0', '#ffb030', '#d8480c'], spark: ['#fffbe0', '#ffe27a', '#ffa23a'],
    light: { x: 150, y: 100, r: 135 },
    name: ['#fff0b8', '#ffc84a'], nameGlow: '255, 200, 80',
    // A marmot's paws, in her iron arm guards; her hammer's ash handle.
    hand: {
      fur: '#b08858', furLit: '#dcc096', furDark: '#7a5a3a', claw: '#3a2a1c',
      sleeve: '#2a2630', sleeveLit: '#4a4a58', cuff: '#5a5a68',
      handle: '#8a5a32', handleDark: '#5a3a1e', head: '#b8c0d0', headLit: '#e4e8f0', headDark: '#5a5e6c',
      headW: 9, headH: 6, handleLen: 21,
    },
    captions: { intro: 'Steady. Hold it right there.', mid: 'Good iron. Better than good.', name: 'Hot work, that.' },
  },
  // Hobnail: a mole at a heat vent. Slow, heavy, three deliberate blows; dust shakes down.
  // Blows at 1.5, 3.0, 4.5 s; the shard starts down at 5.3 and lands at 6.0.
  hobnail_forge: {
    who: 'Hobnail', backdrop: 'vent', sting: 'reforgeHobnail',
    strikes: 3, windup: 0.7, interval: 0.768, fall: 0.18, hitStop: 0.12, slow: 0.3, shake: 9, sparks: 40, power: 1.5,
    lead: -0.036, toSink: 0.325, fallTime: 0.627,
    hit: 'forgeHitHeavy', quench: false, pops: 'Hn.',
    glow: '255, 110, 40', fire: ['#ffe9b0', '#ff7a22', '#a01c08'], spark: ['#fff0c8', '#ffa040', '#ff5a1c'],
    light: { x: 84, y: 132, r: 140 },
    name: ['#ffe2b0', '#ff9a40'], nameGlow: '255, 110, 40',
    // A mole's huge pink digging paws, pale claws, velvet arms; a heavier head on a short handle.
    hand: {
      fur: '#eaa8a0', furLit: '#f6cfc8', furDark: '#c27a7a', claw: '#f4f1ea',
      sleeve: '#4c465c', sleeveLit: '#6e6882', cuff: '#6e6882',
      handle: '#b87c3e', handleDark: '#7a5028', head: '#bcc4d4', headLit: '#e0e6f0', headDark: '#8a8498',
      headW: 11, headH: 7, handleLen: 19,
    },
    captions: { intro: 'Hn.', mid: 'Hn. Hn.', name: 'Hn.' },
  },
  // Orla Cobb: a seal at a lighthouse forge. The lamp's beam sweeps over the dark; sea spray hisses on the hot metal.
  // Blows at 2.0, 3.0, 4.0 s; the shard starts down at 4.9 and lands at 6.0.
  orla_forge: {
    who: 'Orla', backdrop: 'lighthouse', sting: 'reforgeOrla',
    strikes: 3, windup: 0.5, interval: 0.478, fall: 0.14, hitStop: 0.08, slow: 0.38, shake: 6, sparks: 44, power: 1.15,
    lead: 0.734, toSink: 0.573, fallTime: 0.999,
    hit: 'forgeHitHiss', quench: true,
    glow: '255, 196, 110', fire: ['#fff6d0', '#ffc050', '#c85a18'], spark: ['#fffbe8', '#ffe8a0', '#9fe0ff'],
    light: { x: 150, y: 102, r: 135 },
    name: ['#fffbe8', '#ffd98a'], nameGlow: '120, 210, 255',
    // A seal's grey flippers, the red shirt sleeve; a bright steel head.
    hand: {
      fur: '#8c949e', furLit: '#b6bdc7', furDark: '#5f6772', claw: '#2e2a30',
      sleeve: '#7a3028', sleeveLit: '#a8483a', cuff: '#8a5530',
      handle: '#a8743c', handleDark: '#5e3c1e', head: '#d6dde8', headLit: '#f2f5fa', headDark: '#8890a0',
      headW: 9, headH: 6, handleLen: 21,
    },
    captions: { intro: 'Keep it steady. The sea is watching.', mid: 'Hiss, you old gull. Take it.', name: 'Mind it. Still hot.' },
  },
  // (draft, 23 Nov 2026) Hettie Flint: a badger at the forge in Hearth whose fire never went out in a hundred
  // years. Five even, patient blows, like sweeping a step, the same every time; a dull warm anvil. Deep ember red
  // and soft ash-white, the star's light cold and clear against them. Sting "Never Went Out" (reforgeHettie).
  // Blows at 1.5, 2.25, 3.0, 3.75, 4.5 s; the shard starts down at 5.0 and lands at 6.0.
  hearth_smithy: {
    who: 'Hettie', backdrop: 'hearth', sting: 'reforgeHettie',
    strikes: 5, windup: 0.42, interval: 0.376, fall: 0.1, hitStop: 0.06, slow: 0.45, shake: 4, sparks: 34, power: 1,
    lead: 0.359, toSink: 0.254, fallTime: 0.84,
    hit: 'forgeHitHeavy', quench: false,
    glow: '255, 96, 44', fire: ['#ffd8a8', '#e0501a', '#7a1408'], spark: ['#fff0d8', '#ff9a50', '#ff4a1c'],
    light: { x: 150, y: 100, r: 135 },
    name: ['#fff4ea', '#ff8a50'], nameGlow: '191, 244, 255',
    // A badger's broad dark paws, pale claws, a leather apron's sleeve; an old, heavy hammer.
    hand: {
      fur: '#4a4646', furLit: '#7a7676', furDark: '#2a2828', claw: '#e0d8c8',
      sleeve: '#5a3a24', sleeveLit: '#7a5236', cuff: '#3a2a1c',
      handle: '#6a4a2a', handleDark: '#3a2814', head: '#9aa0aa', headLit: '#d0d6de', headDark: '#5a5e66',
      headW: 10, headH: 6, handleLen: 20,
    },
    captions: { intro: "Hold it still. Fire's older than you.", mid: 'Hm.', name: "A hundred years this fire's been waiting for some proper iron." },
  },
};

const SEEN_KEY = 'ruins-rpg-reforge-seen-v1';
function seenBefore() {
  try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
}
function markSeen() {
  try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* nothing to skip next time */ }
}

const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (x) => 1 - (1 - clamp01(x)) ** 3;
const easeIn = (x) => clamp01(x) ** 2.2;
// Colours as [r, g, b] (0-255), so they can be lit and mixed.
const hexA = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const css = (a) => `rgb(${Math.round(Math.min(255, a[0]))}, ${Math.round(Math.min(255, a[1]))}, ${Math.round(Math.min(255, a[2]))})`;
const mixA = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const lit = (hex, l) => css(hexA(hex).map((v, i) => v * l[i]));

// The blade's heat colour: cold steel, dull red, orange, yellow, white.
const HEAT = ['#8a98ae', '#7a3a30', '#e0561c', '#ffb43a', '#fff0b8', '#ffffff'].map(hexA);
function heatA(h) {
  const p = clamp01(h) * (HEAT.length - 1);
  const i = Math.min(HEAT.length - 2, Math.floor(p));
  return mixA(HEAT[i], HEAT[i + 1], p - i);
}
// The star-metal of the finished blade (the sword's own colours in src/data/art/player.js).
const STAR_EDGE = hexA('#eaf6ff');
const STAR_CORE = hexA('#9ad8ff');
const STAR_DARK = hexA('#5a9ad0');
const WHITE = [255, 255, 255];

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// A fixed scatter for a pixel at a moment (flicker that's the same in every still).
const hash = (x, y, t) => {
  let h = (x * 374761393 + y * 668265263 + t * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
// A thick pixel line: squares stamped along it (crisp at art size).
function thickLine(c, x0, y0, x1, y1, w, col) {
  c.fillStyle = col;
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let k = 0; k <= n; k++) {
    const x = lerp(x0, x1, k / n);
    const y = lerp(y0, y1, k / n);
    c.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w);
  }
}

export class ReforgeShow {
  // `smith`: a shop id with a REFORGE_STYLES entry. `forging`/`previous`: the new
  // and the old STAR_FORGINGS rows (the show reads them from the smith's own
  // row if they aren't given). `quiet`: no sound (a cutscene being skipped).
  constructor(smith, { forging = null, previous = null, quiet = false } = {}) {
    this.style = REFORGE_STYLES[smith] ?? REFORGE_STYLES.lasthome_smithy;
    const index = Math.max(1, STAR_FORGINGS.findIndex((f) => f.smith === smith));
    this.forging = forging ?? STAR_FORGINGS[index];
    this.previous = previous ?? STAR_FORGINGS[index - 1];
    this.quiet = quiet;
    this.rand = seeded(1109);
    const s = this.style;

    // The timeline, in the show's own seconds (u). (The real seconds these
    // come to, with the slow motion and hit stops, are in the header.)
    this.dimEnd = 0.55;
    this.fireAt = this.dimEnd + 0.1;               // the fire flares
    this.strikeStart = this.dimEnd + s.lead;
    this.hits = Array.from({ length: s.strikes }, (_, i) => this.strikeStart + s.windup + i * s.interval);
    this.sinkStart = this.hits[this.hits.length - 1] + s.toSink;
    this.sinkHit = this.sinkStart + s.fallTime;     // the shard is gone into the blade: the flare
    this.raiseStart = this.sinkHit + 0.35;
    this.raiseEnd = this.raiseStart + 0.7;
    this.nameStart = this.raiseEnd + 0.05;
    this.holdMin = this.nameStart + 1.5;            // Z can end it from here
    this.holdMax = this.nameStart + 2.4;            // and it ends itself here
    this.fadeOut = 0.5;
    // Real seconds of each moment as it happens (for the preview's check).
    this.marks = {};
    this.waited = 0;

    this.u = 0;
    this.real = 0;
    this.freeze = 0;
    this.hitIndex = 0;
    this.heat = 0.05;
    this.local = 0;            // heat of the spot under the hammer
    this.flash = 0;
    this.shakeAmp = 0;
    this.flareStars = 0;
    this.healed = 0;
    this.particles = [];
    this.glints = [];
    this.twinkles = [];
    this.pops = [];
    this.done = false;
    this.ending = false;
    this.endT = 0;
    this.flags = {};
    this.skipHeld = 0;
    this.canSkip = seenBefore();
    this.prevSong = null;
  }

  // ----- sound -----
  play(name) { if (!this.quiet) sfx(name); }
  // The sting starts with the show: it's written to the show's ten seconds.
  startMusic() {
    if (this.quiet || this.flags.music) return;
    this.flags.music = true;
    this.prevSong = music.songName ?? null;
    music.play(this.style.sting);
    this.playback = music.current ?? null;
  }
  // A held skip lands on the name: the sting starts again from its ring
  // (the hit and what follows), so the name still gets its chord.
  ringSting() {
    this.playback = null;
    if (this.quiet || !this.flags.music) return;
    music.play(this.style.sting, null, 'ring');
  }

  // How far to run the show this frame: the frame's own time, or, while the
  // sting is playing, however far the sting has got past the show (so the
  // blows and the flare stay on the music). Null: the sting's recordings are
  // still loading the first time, so the show waits for it (at most two
  // seconds, then it goes on without it).
  clockStep(dt) {
    const p = this.playback;
    if (!p) return dt;
    if (p.stopped || music.current !== p || !music.ctx) {
      this.playback = null;
      return dt;
    }
    if (!Number.isFinite(p.startTime)) {
      this.waited += dt;
      if (this.waited > 2) this.playback = null;
      return this.waited > 2 ? dt : null;
    }
    const heard = music.ctx.currentTime - p.startTime;
    return Math.max(0, Math.min(0.1, heard - this.real));
  }
  endMusic() {
    if (this.quiet || !this.flags.music) return;
    music.play(this.prevSong ?? null);
  }

  // ----- the slow motion -----
  // How fast the show's clock runs: slowed to `slow` around each strike and the sink.
  scale() {
    const s = this.style;
    let k = 1;
    for (const ts of this.hits) {
      const d = this.u - ts;
      const span = d < 0 ? 0.35 : 0.4;
      if (Math.abs(d) < span) k = Math.min(k, s.slow + (1 - s.slow) * smooth(Math.abs(d) / span));
    }
    const sd = this.u - this.sinkHit;
    if (Math.abs(sd) < 0.35) k = Math.min(k, 0.6 + 0.4 * smooth(Math.abs(sd) / 0.35));
    return k;
  }

  // The phase the show is in (for captions, and the preview's stills).
  get phase() {
    const u = this.u;
    if (u < this.dimEnd) return 'dim';
    if (u < this.strikeStart) return 'fire';
    if (u < this.sinkStart) return 'strike';
    if (u < this.sinkHit) return 'sink';
    if (u < this.raiseStart) return 'sunk';
    if (u < this.nameStart) return 'raise';
    return 'name';
  }

  // Runs the clock (quietly) to a moment: for stills, and for a held skip.
  jumpTo(u, { quiet = true } = {}) {
    const was = this.quiet;
    this.quiet = quiet;
    let guard = 0;
    while (this.u < u && !this.done && guard++ < 20000) this.update(1 / 60);
    this.quiet = was;
  }

  update(dt, input = null, skipping = false) {
    if (this.done) return;
    if (skipping && !this.quiet) this.quiet = true;
    this.startMusic();
    const frame = dt;
    const step = this.ending ? dt : this.clockStep(dt);
    if (step === null) return;          // waiting for the sting to start
    dt = step;
    this.real += dt;

    // Hold the skip key (C) to jump to the name, once you've seen one before.
    if (input && this.canSkip && this.u < this.nameStart) {
      this.skipHeld = input.isDown?.('skip') ? this.skipHeld + frame : 0;
      if (this.skipHeld > 0.8) {
        this.skipHeld = 0;
        this.skipped = true;
        this.playback = null;
        this.jumpTo(this.nameStart + 0.01, { quiet: true });
        this.ringSting();
      }
    }

    // Ending: fade out, then done.
    if (this.ending) {
      this.endT += dt;
      this.simulate(dt);
      if (this.endT >= this.fadeOut) this.finish();
      return;
    }
    if (this.u >= this.holdMin && input?.wasPressed?.('confirm')) this.ending = true;
    if (this.u >= this.holdMax) this.ending = true;

    // The hit stop: the whole show holds for a moment on a hit (and what's
    // left of the frame after it runs on, so the show doesn't fall behind).
    if (this.freeze > 0) {
      this.freeze -= dt;
      if (this.freeze > 0) return;
      dt = -this.freeze;
      this.freeze = 0;
    }
    this.simulate(dt);
  }

  finish() {
    this.done = true;
    markSeen();
    this.endMusic();
  }

  simulate(dt) {
    const s = this.style;
    const step = dt * this.scale();
    this.u += step;
    const u = this.u;
    const rand = this.rand;

    // Heat rises as the fire flares, and with each strike; the spot under the hammer glows.
    const baseHeat = u < this.fireAt ? 0.05 : u < this.sinkHit ? 0.12 + 0.5 * smooth((u - this.fireAt) / 1.6) + 0.1 * this.hitIndex : 1;
    this.heat += (Math.min(1, baseHeat) - this.heat) * Math.min(1, step * 5);
    this.local = Math.max(0, this.local - step * 1.6);
    this.flash = Math.max(0, this.flash - step * 4);
    this.shakeAmp = Math.max(0, this.shakeAmp - step * 22);
    this.flareStars = Math.max(0, this.flareStars - step * 1.4);

    // The flare of the fire.
    if (!this.flags.flare && u >= this.fireAt) {
      this.flags.flare = true;
      this.play('forgeFlare');
    }

    // Each blow.
    while (this.hitIndex < this.hits.length && u >= this.hits[this.hitIndex]) this.strike(this.hitIndex++);

    // The shard comes down and melts in.
    if (!this.flags.sink && u >= this.sinkStart) {
      this.flags.sink = true;
      this.marks.sinkStart = this.real;
      this.play('forgeShard');
    }
    if (!this.flags.sinkHit && u >= this.sinkHit) {
      this.flags.sinkHit = true;
      this.marks.flare = this.real;
      this.flash = 0.75;
      this.flareStars = 1;
      this.shakeAmp = Math.max(this.shakeAmp, 4);
      this.play('forgeSink');
      const at = this.bladePoint(NOTCH_L);
      this.glints.push({ x: at.x, y: at.y, t: 0, life: 0.6, w: 300, col: '220, 244, 255' });
      this.burst(at.x, at.y, 46, 1.1, ['#ffffff', '#eaf6ff', '#9ad8ff']);
    }
    this.healed = u >= this.sinkHit ? 1 : 0;

    // The blade comes up.
    if (!this.flags.raise && u >= this.raiseStart) {
      this.flags.raise = true;
      this.play('shimmer');
    }
    if (u >= this.nameStart && !this.flags.name) {
      this.flags.name = true;
      this.marks.name = this.real;
      this.play('forgeName');
    }

    // Small glints of star-light along the blade once it's up.
    if (u > this.raiseStart && rand() < step * 7) {
      this.twinkles.push({ f: 0.08 + rand() * 0.9, side: (rand() < 0.5 ? -1 : 1) * (1 + rand() * 2), t: 0, life: 0.45 + rand() * 0.4, size: 4 + rand() * 6 });
    }

    // Embers rise off the fire all the while.
    if (u > this.fireAt - 0.2) {
      const where = this.fireSpot();
      const rate = (u < this.sinkHit ? 9 : 5) * (s.backdrop === 'vent' ? 1.4 : 1) * (u > this.raiseStart ? 0.4 : 1);
      for (let n = rand() * rate * step * 2; n > 0; n -= 1) {
        this.particles.push({
          kind: 'ember', x: where.x + (rand() - 0.5) * where.w, y: where.y + rand() * 8,
          vx: (rand() - 0.5) * 24, vy: -(30 + rand() * 60), life: 1.4 + rand() * 1.8, t: 0, size: 2,
          col: s.fire[1 + (rand() < 0.4 ? 1 : 0)], wob: rand() * 6,
        });
      }
    }
    // Steam over the quench tub (Orla).
    if (s.quench && u > this.fireAt && u < this.raiseStart && rand() < step * 3) this.puff(480 + (rand() - 0.5) * 30, 392, 0.6);

    this.updateParticles(step);
  }

  // Where the fire's embers come from (screen pixels).
  fireSpot() {
    const b = this.style.backdrop;
    if (b === 'vent') return { x: 340, y: 454, w: 340 };
    if (b === 'lighthouse') return { x: 586, y: 400, w: 56 };
    return { x: 580, y: 392, w: 76 };
  }

  strike(i) {
    const s = this.style;
    const at = { x: (STRIKE_AX + 0.5) * P, y: BLADE_TOP * P };
    this.freeze = s.hitStop;
    this.flash = Math.max(this.flash, 0.7 + 0.08 * i);
    this.shakeAmp = s.shake * 0.6 + i * 0.5;
    this.local = 1;
    this.hitCount = i + 1;
    (this.marks.hits ??= []).push(this.real);
    this.play(s.hit);
    this.burst(at.x, at.y, s.sparks, s.power, s.spark);
    // The glint: one hard line of light along the anvil, there and gone.
    this.glints.push({ x: at.x, y: at.y + 2, t: 0, life: 0.32, w: 150 + 60 * s.power, col: '255, 240, 210' });
    if (s.quench) for (let n = 0; n < 4; n++) this.puff(at.x + (this.rand() - 0.5) * 40, at.y - 6, 0.8);
    if (s.backdrop === 'vent') for (let n = 0; n < 16; n++) this.dust();
    if (s.pops) {
      const hand = this.handAt(this.hammerPose());
      this.pops.push({ text: s.pops, t: 0, life: 1.1, x: hand.x * P - 30, y: hand.y * P - 70 });
    }
  }

  burst(x, y, count, power, cols) {
    const rand = this.rand;
    for (let n = 0; n < count; n++) {
      const a = -Math.PI / 2 + (rand() - 0.5) * 2.9;
      const v = (110 + rand() * 330) * power;
      this.particles.push({
        kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.9 - 40, t: 0, life: 0.45 + rand() * 0.7,
        size: 1 + rand() * 1.4, col: cols[Math.floor(rand() * cols.length)],
      });
    }
    // A few slow heavy sparks that fall back onto the anvil.
    for (let n = 0; n < 3; n++) {
      const a = -Math.PI / 2 + (rand() - 0.5) * 1.6;
      this.particles.push({ kind: 'glow', x, y, vx: Math.cos(a) * 60 * power, vy: Math.sin(a) * 90 * power, t: 0, life: 0.8 + rand() * 0.5, size: 3 + rand() * 3, col: cols[1] });
    }
  }

  puff(x, y, size) {
    const rand = this.rand;
    this.particles.push({ kind: 'steam', x, y, vx: (rand() - 0.5) * 30, vy: -(26 + rand() * 40), t: 0, life: 1.4 + rand() * 1.2, size: (10 + rand() * 12) * size });
  }

  dust() {
    const rand = this.rand;
    this.particles.push({ kind: 'dust', x: 40 + rand() * (W - 80), y: -10 + rand() * 40, vx: (rand() - 0.5) * 16, vy: 20 + rand() * 60, t: 0, life: 1.8 + rand() * 1.4, size: 2 + Math.floor(rand() * 2) * 2 });
  }

  updateParticles(step) {
    const anvilY = ANVIL_TOP * P;
    for (const p of this.particles) {
      p.t += step;
      if (p.kind === 'spark' || p.kind === 'glow') {
        p.vy += 760 * step;
        p.vx *= 1 - 0.9 * step;
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx * step;
        p.y += p.vy * step;
        // Bounce off the anvil's face.
        if (p.y > anvilY - 2 && p.x > 44 * P && p.x < 122 * P && p.vy > 0) {
          p.y = anvilY - 2;
          p.vy *= -0.36;
          p.vx *= 0.8;
        }
      } else if (p.kind === 'ember') {
        p.x += (p.vx + Math.sin(p.t * 3 + p.wob) * 14) * step;
        p.y += p.vy * step;
      } else if (p.kind === 'steam') {
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.vx *= 1 - 0.5 * step;
      } else if (p.kind === 'dust') {
        p.x += p.vx * step;
        p.y += p.vy * step;
      }
    }
    this.particles = this.particles.filter((p) => p.t < p.life);
    if (this.particles.length > 900) this.particles.splice(0, this.particles.length - 900);
    for (const g of this.glints) g.t += step;
    this.glints = this.glints.filter((g) => g.t < g.life);
    for (const t of this.twinkles) t.t += step;
    this.twinkles = this.twinkles.filter((t) => t.t < t.life);
    for (const p of this.pops) p.t += step;
    this.pops = this.pops.filter((p) => p.t < p.life);
  }

  // ----- where things are -----
  // How high the hammer is: 0 on the blade, about 0.4 resting, 1 at the top of
  // the swing (up in the dark). After the last blow it goes up out of sight.
  hammerLift(u = this.u) {
    const s = this.style;
    const REST_R = 0.4;
    // Back up after a blow before lifting for the next (quicker when the
    // blows come close), so the hammer never jumps.
    const back = (i) => (i < this.hits.length - 1 ? Math.min(0.32, (this.hits[i + 1] - this.hits[i]) * 0.35) : 0.32);
    let r = REST_R;
    for (let i = 0; i < this.hits.length; i++) {
      const ts = this.hits[i];
      const lift = i ? Math.max(ts - s.windup, this.hits[i - 1] + back(i - 1)) : ts - s.windup;
      const fall = ts - s.fall;
      if (u < lift) break;
      if (u < fall) r = lerp(REST_R, 1, easeOut((u - lift) / Math.max(0.01, fall - lift - 0.05)));
      else if (u < ts) r = lerp(1, 0, easeIn((u - fall) / s.fall));
      else if (u < ts + back(i)) r = lerp(0, REST_R, easeOut((u - ts) / back(i)));
      else r = REST_R;
    }
    const last = this.hits[this.hits.length - 1] + back(this.hits.length - 1);
    if (u > last) r = lerp(REST_R, 1.7, smooth((u - last) / 0.6));
    return r;
  }

  // The hammer's striking face (art pixels) and its tilt: the head swings up
  // and back into the dark and comes down flat on the blade.
  hammerPose(u = this.u) {
    const r = this.hammerLift(u);
    return { r, x: STRIKE_AX - r * 8, y: BLADE_TOP - r * 76, angle: -Math.min(1.2, r) * 0.95 };
  }

  // Where the paw on the hammer's handle is, for a pose (art pixels).
  handAt(pose) {
    const h = this.style.hand;
    const lx = -h.headW / 2 - h.handleLen + 4;
    const ly = -h.headH / 2;
    const c = Math.cos(pose.angle);
    const sn = Math.sin(pose.angle);
    return { x: pose.x + lx * c - ly * sn, y: pose.y + lx * sn + ly * c };
  }

  // Where the blade is: its centre (screen), angle and scale. Lying on the
  // anvil it is at the art's own size; the raise lifts it to the middle of the
  // screen, point-up.
  bladePose() {
    const p = easeOut((this.u - this.raiseStart) / (this.raiseEnd - this.raiseStart));
    const lift = smooth((this.u - this.raiseStart) / (this.raiseEnd - this.raiseStart));
    // The smith shifts the iron along between blows (a pixel or two).
    const slide = this.u < this.sinkStart ? this.slideAt() : 0;
    const rest = { x: (REST.x + slide + SWORD_W / 2) * P, y: (REST.y + SWORD_H / 2) * P };
    return {
      x: lerp(rest.x, RAISED.x, lift),
      y: lerp(rest.y, RAISED.y, lift),
      angle: lerp(0, -Math.PI / 2, p),
      scale: lerp(P, RAISED.scale, lift),
      lift,
      slide,
    };
  }

  slideAt() {
    let slide = 0;
    for (let i = 0; i < this.hits.length; i++) {
      const d = this.u - (this.hits[i] + 0.2);
      if (d > 0) slide = Math.round((i % 2 ? -1 : 1) * 2 * easeOut(d / 0.35));
    }
    return slide;
  }

  // A point on the blade's top edge, `lx` art pixels along the sword canvas
  // (and `across` pixels down from the edge), in screen pixels.
  bladePoint(lx, across = 0) {
    const pose = this.bladePose();
    const dx = (lx - SWORD_W / 2) * pose.scale;
    const dy = (SWORD_CY - 2 + across - SWORD_H / 2) * pose.scale;
    const c = Math.cos(pose.angle);
    const s = Math.sin(pose.angle);
    return { x: pose.x + dx * c - dy * s, y: pose.y + dx * s + dy * c };
  }

  // Where the shard is while it comes down (art pixels): lowered in tongs,
  // then sinking into the chip as it melts. `sunk`: rows gone into the blade.
  shardPose() {
    const p = clamp01((this.u - this.sinkStart) / (this.sinkHit - this.sinkStart));
    const lower = smooth(p / 0.5);
    const melt = clamp01((p - 0.5) / 0.5);
    const x = REST.x + NOTCH_L - 2;
    const y = Math.round(lerp(18, BLADE_TOP - 6, lower));
    return { p, x, y, sunk: Math.round(7 * easeIn(melt)), melt };
  }

  // ----- the light -----
  // Every light this moment, in art pixels: the forge (the one real light), and
  // the heat and flashes it makes. `c` is the colour as 0-1, `i` its strength.
  lightsNow() {
    const s = this.style;
    const u = this.u;
    const lights = [];
    const glow = s.glow.split(',').map((v) => Number(v) / 255);
    const raiseP = smooth((u - this.raiseStart) / 0.9);
    const f = this.fireLevel() * (1 - 0.85 * raiseP);
    lights.push({ ...s.light, c: glow, i: 1.15 * f });
    // Orla's lamp: a faint cold sweep through the dark, high up.
    if (s.backdrop === 'lighthouse') {
      const sweep = 0.5 + 0.5 * Math.sin(this.real * 0.7);
      lights.push({ x: 10 + 130 * sweep, y: 12, r: 60, c: [0.6, 0.76, 1], i: 0.28 * (1 - raiseP) });
    }
    // The hot blade lights what's near it.
    if (u < this.raiseStart) {
      const warm = this.healed ? [0.8, 0.92, 1] : [1, 0.62, 0.3];
      const hot = this.healed ? 0.7 : this.heat;
      for (const lx of [24, 42, 60]) lights.push({ x: REST.x + BLADE_X0 + lx, y: BLADE_TOP + 2, r: 12 + 22 * hot, c: warm, i: 0.5 * hot });
    }
    // The blow: a white flash that lights the hammer and the paw for an instant.
    if (this.flash > 0.02) lights.push({ x: STRIKE_AX, y: BLADE_TOP - 6, r: 48, c: [1, 0.95, 0.86], i: 1.3 * this.flash });
    // The shard's own pale light.
    if (u >= this.sinkStart && u < this.sinkHit) {
      const sp = this.shardPose();
      lights.push({ x: sp.x + 2, y: sp.y + 3, r: 30 + 14 * sp.melt, c: [0.75, 0.92, 1], i: 0.9 + 0.6 * sp.melt });
    }
    // The flare as it goes in.
    if (this.flareStars > 0.02) lights.push({ x: REST.x + NOTCH_L, y: BLADE_TOP, r: 80, c: [0.85, 0.95, 1], i: 1.2 * this.flareStars });
    // The lifted blade's own glow.
    if (u >= this.raiseStart) {
      const pose = this.bladePose();
      lights.push({ x: pose.x / P, y: pose.y / P, r: 50, c: [0.8, 0.92, 1], i: 0.35 * (1 - 0.5 * smooth((u - this.nameStart) / 0.6)) });
    }
    return lights;
  }

  // The light at one art pixel (0-1 each, a little over 1 near a flash).
  lightAt(x, y, lights = this.lightsNow()) {
    const out = [0, 0, 0];
    for (const l of lights) {
      const d = Math.hypot(x - l.x, y - l.y);
      if (d >= l.r) continue;
      const k = (1 - d / l.r) ** 1.3 * l.i;
      out[0] += k * l.c[0];
      out[1] += k * l.c[1];
      out[2] += k * l.c[2];
    }
    return out;
  }

  // The light over the whole close-up, banded in steps so it sits with the pixel art.
  buildLight() {
    const lights = this.lightsNow();
    const buf = this.lightBuf ?? (this.lightBuf = new Float32Array(AW * AH * 3));
    const band = (v) => Math.round(Math.min(1.3, v) * 14) / 14;
    let j = 0;
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        let r = 0;
        let g = 0;
        let b = 0;
        for (const l of lights) {
          const dx = x + 0.5 - l.x;
          const dy = y + 0.5 - l.y;
          const d2 = dx * dx + dy * dy;
          if (d2 >= l.r * l.r) continue;
          const k = (1 - Math.sqrt(d2) / l.r) ** 1.3 * l.i;
          r += k * l.c[0];
          g += k * l.c[1];
          b += k * l.c[2];
        }
        // Band the brightness, not each colour, so the light keeps its hue.
        const m = Math.max(r, g, b);
        const k = m > 0 ? band(m) / m : 0;
        buf[j++] = r * k;
        buf[j++] = g * k;
        buf[j++] = b * k;
      }
    }
    return lights;
  }

  // Lights one art layer: each pixel times the light on it.
  applyLight(c) {
    const img = c.getImageData(0, 0, AW, AH);
    const d = img.data;
    const L = this.lightBuf;
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
      if (!d[i + 3]) continue;
      d[i] = Math.min(255, d[i] * L[j]);
      d[i + 1] = Math.min(255, d[i + 1] * L[j + 1]);
      d[i + 2] = Math.min(255, d[i + 2] * L[j + 2]);
    }
    c.putImageData(img, 0, 0);
  }

  // How bright the fire is: low, a flare, then a steady roar.
  fireLevel() {
    const u = this.u;
    if (u < this.fireAt) return 0.4 + 0.15 * smooth(u / this.fireAt);
    const flare = Math.exp(-(((u - this.fireAt - 0.3) / 0.55) ** 2));
    return 0.78 + 0.22 * flare + 0.04 * Math.sin(this.real * 17) + 0.03 * Math.sin(this.real * 29);
  }

  // ----- drawing -----
  ensureLayers() {
    if (this.art) return;
    this.art = canvas(AW, AH);            // the finished close-up
    this.back = canvas(AW, AH);           // the forge, the anvil: lit
    this.front = canvas(AW, AH);          // the paws, the hammer, the tongs: lit
    this.swordCv = canvas(SWORD_W, SWORD_H);
    this.hammerCv = this.buildHammer();
  }

  draw(ctx) {
    this.ensureLayers();
    const u = this.u;
    const dim = smooth(u / this.dimEnd) * (this.ending ? 1 - clamp01(this.endT / this.fadeOut) : 1);
    if (dim <= 0.001) return;
    const pose = this.bladePose();
    const lights = this.buildLight();

    // The forge and the anvil, lit.
    const b = this.back.getContext('2d', { willReadFrequently: true });
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.fillStyle = '#000';
    b.fillRect(0, 0, AW, AH);
    this.drawBackdrop(b);
    this.drawAnvil(b);
    this.applyLight(b);
    // The paws, the hammer and the tongs, lit.
    const f = this.front.getContext('2d', { willReadFrequently: true });
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, AW, AH);
    this.drawHands(f);
    this.applyLight(f);

    // Put the close-up together: the lit back, what glows by itself (the
    // coals, the hot blade, the shard), then the lit paws and hammer.
    const a = this.art.getContext('2d');
    a.imageSmoothingEnabled = false;
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.globalAlpha = 1;
    a.drawImage(this.back, 0, 0);
    this.drawFire(a);
    this.buildSword(lights);
    if (u < this.raiseStart) a.drawImage(this.swordCv, REST.x + pose.slide, REST.y);
    if (u >= this.sinkStart && u < this.sinkHit) this.drawShard(a);
    a.drawImage(this.front, 0, 0);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // Dark over the room.
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.96 * dim).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // The close-up, at four screen pixels an art pixel, with the blow's shake.
    const shake = this.shakeAmp;
    const ox = shake ? Math.round((this.rand2(1) - 0.5) * shake) : 0;
    const oy = shake ? Math.round((this.rand2(2) - 0.5) * shake) : 0;
    ctx.globalAlpha = dim;
    ctx.drawImage(this.art, ox, oy, W, H);
    // The name pushes the forge back into the dark.
    const nameP = smooth((u - this.nameStart) / 0.6);
    if (nameP > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${(0.55 * nameP).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    // The lifted sword, turning point-up.
    if (u >= this.raiseStart) {
      ctx.save();
      ctx.translate(pose.x + ox, pose.y + oy);
      ctx.rotate(pose.angle);
      ctx.scale(pose.scale, pose.scale);
      ctx.drawImage(this.swordCv, -SWORD_W / 2, -SWORD_H / 2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // What shines over it: the haze off the fire, the hot blade, the blow's
    // flash and glint, the sparks.
    ctx.globalCompositeOperation = 'lighter';
    this.drawGlows(ctx, dim, ox, oy);
    this.drawGlints(ctx, dim);
    this.drawParticles(ctx, dim);
    this.drawTwinkles(ctx, dim);
    if (this.flash > 0.01) {
      ctx.fillStyle = `rgba(255, 246, 228, ${(0.1 * this.flash * dim).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.globalCompositeOperation = 'source-over';
    this.drawSteamDust(ctx, dim);
    this.drawText(ctx, dim);
    ctx.restore();
  }

  // A shake that is the same for every draw of one moment (the show's own time, not the frame's).
  rand2(salt) {
    return seeded(Math.floor(this.real * 40) * 7 + salt * 131)();
  }

  // ----- the forge (art pixels; lit afterwards) -----
  bricks(c, x0, y0, w, h, brick, mortar, seed, bw = 10, bh = 4) {
    c.fillStyle = mortar;
    c.fillRect(x0, y0, w, h);
    c.fillStyle = brick;
    const r = seeded(seed);
    for (let row = 0; row * bh < h; row++) {
      let x = x0 - (row % 2) * Math.floor(bw / 2);
      while (x < x0 + w) {
        const len = bw - 1 + Math.floor(r() * 3);
        const left = Math.max(x0, x);
        const right = Math.min(x0 + w, x + len - 1);
        if (right > left) c.fillRect(left, y0 + row * bh, right - left, Math.min(bh - 1, y0 + h - (y0 + row * bh)));
        x += len;
      }
    }
  }

  drawBackdrop(c) {
    const b = this.style.backdrop;
    if (b === 'hearth') {
      // Teasel's: the smithy's brick wall, a shelf of mended pots far off in the dark, the hearth on the right.
      this.bricks(c, 0, 0, AW, 106, '#120c0e', '#070405', 4);
      c.fillStyle = '#3a2618';
      c.fillRect(4, 40, 40, 2);
      for (const [x, w, h, col] of [[6, 6, 8, '#6a4a3a'], [15, 7, 10, '#7a5a42'], [25, 5, 7, '#5a3e30'], [33, 7, 9, '#6e4c3a']]) {
        c.fillStyle = col;
        c.fillRect(x, 40 - h, w, h);
        c.fillRect(x + 1, 40 - h - 1, w - 2, 1);
      }
      // The hearth: a brick block with a hooded mouth.
      c.fillStyle = '#4a3632';
      c.fillRect(128, 40, 32, 4);
      this.bricks(c, 130, 44, 30, 62, '#3a2a28', '#1a1012', 9, 8, 4);
      c.fillStyle = '#0c0606';
      c.fillRect(136, 76, 20, 28);
      c.fillRect(138, 74, 16, 2);
      c.fillRect(141, 73, 10, 1);
      // A bellows hung on a peg beside it.
      c.fillStyle = '#3a2a1e';
      c.fillRect(121, 74, 1, 2);
      c.fillStyle = '#5a4030';
      c.fillRect(118, 76, 7, 10);
      c.fillStyle = '#7a5a40';
      c.fillRect(119, 77, 5, 1);
      this.floor(c, 106, '#1c1412', '#2c201a');
    } else if (b === 'vent') {
      // Hobnail's: rough cave rock and hanging points of stone; the floor split by a crack of fire.
      this.bricks(c, 0, 0, AW, 112, '#100b0b', '#060404', 31, 14, 6);
      c.fillStyle = '#0c0808';
      for (let i = 0; i < 10; i++) {
        const x = 6 + i * 17 + ((i * 7) % 9);
        const h = 8 + ((i * 13) % 14);
        for (let k = 0; k < h; k++) c.fillRect(x - Math.round(4 * (1 - k / h)), k, 1 + Math.round(8 * (1 - k / h)), 1);
      }
      // A coal heap on the right, and his pick leaning on it.
      c.fillStyle = '#18100e';
      for (let k = 0; k < 12; k++) c.fillRect(128 + k, 112 - k, 32 - k * 2, 1);
      c.fillStyle = '#4a3624';
      thickLine(c, 142, 92, 150, 110, 1, '#5a4030');
      c.fillStyle = '#58585e';
      c.fillRect(138, 90, 9, 2);
      this.floor(c, 112, '#1a1210', '#2a1c16');
    } else {
      // Orla's: the lighthouse's round stone wall, a little round window on the
      // night sea, the furnace on the right and the quench tub by it.
      this.bricks(c, 0, 0, AW, 108, '#0e1218', '#06080b', 17, 12, 5);
      c.fillStyle = '#3a4656';
      c.fillRect(30, 12, 16, 16);
      c.fillStyle = '#122036';
      c.fillRect(32, 14, 12, 12);
      c.fillStyle = '#1e3656';
      c.fillRect(32, 20, 12, 6);
      c.fillStyle = '#3a4656';
      c.fillRect(37, 14, 2, 12);
      c.fillRect(32, 19, 12, 1);
      c.fillStyle = '#2c2c34';
      c.fillRect(132, 60, 28, 48);
      this.bricks(c, 132, 64, 28, 44, '#34343e', '#1a1a20', 21, 7, 4);
      c.fillStyle = '#080608';
      c.fillRect(138, 80, 18, 24);
      c.fillRect(140, 78, 14, 2);
      // The quench tub: staves, two iron hoops, a line of water.
      c.fillStyle = '#4a3a2c';
      c.fillRect(112, 96, 14, 12);
      c.fillStyle = '#2a2018';
      c.fillRect(112, 96, 14, 1);
      c.fillStyle = '#3a6a90';
      c.fillRect(113, 97, 12, 1);
      c.fillStyle = '#5a5a68';
      c.fillRect(112, 100, 14, 1);
      c.fillRect(112, 105, 14, 1);
      this.floor(c, 108, '#141a20', '#222a34');
    }
  }

  floor(c, y, col, edge) {
    c.fillStyle = col;
    c.fillRect(0, y, AW, AH - y);
    c.fillStyle = edge;
    c.fillRect(0, y, AW, 1);
  }

  // What glows by itself: the coals and the flames (or Hobnail's crack of fire).
  drawFire(c) {
    const s = this.style;
    const f = this.fireLevel() * (1 - 0.7 * smooth((this.u - this.raiseStart) / 0.9));
    const tick = Math.floor(this.real * 10);
    const coal = [hexA('#5a1408'), hexA(s.fire[2]), hexA(s.fire[1]), hexA(s.fire[0])];
    const coalAt = (x, y) => {
      const v = clamp01(hash(x, y, tick) * 0.7 + f * 0.5 - 0.1);
      return css(coal[Math.min(3, Math.floor(v * 3.6))]);
    };
    const flames = (x0, x1, base, tall) => {
      for (let x = x0; x <= x1; x++) {
        const h = Math.round(f * tall * (0.55 + 0.3 * Math.sin(this.real * 7 + x * 1.3) + 0.2 * Math.sin(this.real * 13 + x * 0.7)));
        for (let k = 0; k < h; k++) {
          const t = k / Math.max(1, h);
          if (hash(x, k, tick) < t * 0.6) continue;
          c.fillStyle = t < 0.3 ? s.fire[0] : t < 0.7 ? s.fire[1] : s.fire[2];
          c.fillRect(x, base - k, 1, 1);
        }
      }
    };
    if (s.backdrop === 'vent') {
      // The crack runs across the floor, jagged, brighter in the middle.
      for (let x = 26; x < 140; x++) {
        const y = 113 + Math.round(1.2 * Math.sin(x * 0.45) + 0.8 * Math.sin(x * 0.17));
        const mid = 1 - Math.abs(x - 84) / 60;
        if (hash(x, 0, 0) > 0.2 + mid) continue;
        c.fillStyle = coalAt(x, y);
        c.fillRect(x, y, 1, 1 + (mid > 0.5 ? 1 : 0));
      }
      // A few live coals in the heap.
      for (const [x, y] of [[140, 108], [146, 110], [133, 111], [151, 109]]) {
        c.fillStyle = coalAt(x, y);
        c.fillRect(x, y, 1, 1);
      }
      return;
    }
    const [x0, x1, base, tall] = s.backdrop === 'hearth' ? [137, 155, 99, 18] : [139, 154, 99, 14];
    for (let x = x0; x <= x1; x++) for (let y = base; y < base + 4; y++) {
      c.fillStyle = coalAt(x, y);
      c.fillRect(x, y, 1, 1);
    }
    flames(x0 + 1, x1 - 1, base - 1, tall);
  }

  drawAnvil(c) {
    const iron = '#3c3c4a';
    const top = '#7a7a8c';
    const dark = '#22202a';
    const y = ANVIL_TOP;
    // The face, the heel and the horn.
    c.fillStyle = iron;
    c.fillRect(42, y, 66, 6);
    c.fillRect(108, y, 6, 5);
    c.fillRect(114, y + 1, 4, 3);
    c.fillRect(118, y + 1, 4, 2);
    c.fillRect(122, y + 2, 2, 1);
    c.fillStyle = top;
    c.fillRect(42, y, 76, 1);
    c.fillStyle = dark;
    c.fillRect(42, y + 5, 66, 1);
    // The waist and the foot.
    c.fillStyle = dark;
    c.fillRect(60, y + 6, 32, 8);
    c.fillStyle = '#2e2c38';
    c.fillRect(88, y + 6, 4, 8);
    c.fillStyle = iron;
    c.fillRect(52, y + 14, 48, 5);
    c.fillStyle = '#5a5a6a';
    c.fillRect(52, y + 14, 48, 1);
    // The block it stands on: a stump (wood rings at the top), or Orla's driftwood.
    c.fillStyle = '#3a2c22';
    c.fillRect(48, y + 19, 56, AH - y - 19);
    c.fillStyle = '#4e3a2a';
    c.fillRect(48, y + 19, 56, 1);
    c.fillStyle = '#2a1e16';
    for (const gx of [55, 63, 78, 91, 99]) c.fillRect(gx, y + 21, 1, AH - y - 21);
  }

  // ----- the paws and the hammer (art pixels; lit afterwards) -----
  // The hammer with the paw round its handle, drawn once: the head's
  // striking face sits at (ox, oy) on this little canvas.
  buildHammer() {
    const h = this.style.hand;
    const ox = Math.ceil(h.headW / 2) + h.handleLen + 5;
    const oy = h.headH + 2;
    const cv = canvas(ox + Math.ceil(h.headW / 2) + 2, oy + 6);
    const c = cv.getContext('2d');
    const px = (x, y, w, hh, col) => { c.fillStyle = col; c.fillRect(ox + x, oy + y, w, hh); };
    const hw = h.headW;
    const hh = h.headH;
    const left = -Math.floor(hw / 2);
    // The handle, from the head back past the paw.
    const hy = -Math.ceil(hh / 2) - 1;
    px(left - h.handleLen - 1, hy - 1, h.handleLen + 2, 4, OUTLINE);
    px(left - h.handleLen, hy, h.handleLen, 2, h.handle);
    px(left - h.handleLen, hy + 1, h.handleLen, 1, h.handleDark);
    // The head: outlined, lit on top, darker at the striking face.
    px(left - 1, -hh - 1, hw + 2, hh + 2, OUTLINE);
    px(left, -hh, hw, hh, h.head);
    px(left, -hh, hw, 1, h.headLit);
    px(left, -1, hw, 1, h.headDark);
    px(left + hw - 2, -hh + 1, 1, hh - 2, h.headDark);
    // The paw round the handle.
    this.paw(c, ox + left - h.handleLen + 1, oy + hy - 2, h);
    return { cv, ox, oy };
  }

  // A paw, closed round something: an outlined block of fur, lit on top,
  // knuckles, two claws over the front.
  paw(c, x, y, h) {
    c.fillStyle = OUTLINE;
    c.fillRect(x, y, 7, 6);
    c.fillStyle = h.fur;
    c.fillRect(x + 1, y + 1, 5, 4);
    c.fillStyle = h.furLit;
    c.fillRect(x + 1, y + 1, 4, 1);
    c.fillStyle = h.furDark;
    c.fillRect(x + 1, y + 4, 5, 1);
    c.fillRect(x + 3, y + 2, 1, 1);
    c.fillStyle = h.claw;
    c.fillRect(x + 6, y + 2, 1, 1);
    c.fillRect(x + 6, y + 4, 1, 1);
  }

  // An arm from a paw back to a shoulder off the edge: sleeve, a lit edge, a cuff.
  arm(c, from, to, h) {
    // A forearm's width (not a stick), widening a little toward the elbow.
    const len = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y));
    const k = 5 / len;
    thickLine(c, from.x, from.y, to.x, to.y, 10, OUTLINE);
    thickLine(c, from.x, from.y, to.x, to.y, 8, h.sleeve);
    thickLine(c, from.x, from.y - 3, to.x, to.y - 3, 2, h.sleeveLit);
    // The fur of the wrist, then the cuff.
    thickLine(c, from.x, from.y, lerp(from.x, to.x, k), lerp(from.y, to.y, k), 6, h.fur);
    thickLine(c, lerp(from.x, to.x, k), lerp(from.y, to.y, k), lerp(from.x, to.x, k * 1.6), lerp(from.y, to.y, k * 1.6), 9, h.cuff);
  }

  drawHands(c) {
    const h = this.style.hand;
    const u = this.u;
    // The holding paw on the grip, from low on the left (until the blade lifts).
    if (u < this.raiseStart) {
      const gx = REST.x + this.bladePose().slide + 4;
      const gy = REST.y + SWORD_CY - 3;
      this.arm(c, { x: gx + 2, y: gy + 4 }, LOW_SHOULDER, h);
      this.paw(c, gx, gy, h);
    }
    // The hammer and its arm, while it's in sight.
    const pose = this.hammerPose();
    if (pose.y > -16) {
      const hand = this.handAt(pose);
      this.arm(c, { x: hand.x - 2, y: hand.y + 1 }, SHOULDER, h);
      // A faint trail behind it as it comes down (the slow motion's smear).
      const falling = this.hits.some((ts) => u > ts - this.style.fall * 1.4 && u < ts);
      if (falling) {
        c.globalAlpha = 0.3;
        this.drawHammer(c, this.hammerPose(u - 0.03));
        c.globalAlpha = 1;
      }
      this.drawHammer(c, pose);
    }
    // The tongs, bringing the shard down from the dark and letting it go.
    if (u >= this.sinkStart && u < this.sinkHit) {
      const sp = this.shardPose();
      const open = sp.melt > 0 ? 1 : 0;
      const back = easeIn(sp.melt * 1.6) * 30;
      const tip = { x: sp.x + 2, y: sp.y + 1 - back };
      for (const side of [-1, 1]) {
        thickLine(c, tip.x + side * (2 + open), tip.y + 2, 150 + side * 2, -10 - back, 2, OUTLINE);
        thickLine(c, tip.x + side * (2 + open), tip.y + 2, 150 + side * 2, -10 - back, 1, '#5a5a68');
      }
    }
  }

  drawHammer(c, pose) {
    const { cv, ox, oy } = this.hammerCv;
    c.save();
    c.imageSmoothingEnabled = false;
    c.translate(Math.round(pose.x), Math.round(pose.y));
    c.rotate(pose.angle);
    c.drawImage(cv, -ox, -oy);
    c.restore();
  }

  // ----- the sword -----
  // Drawn pixel by pixel each moment so the heat can run through it: cold
  // steel lit by the forge, glowing from red to white as it's worked; after
  // the shard goes in, the star-metal spreads out from the mend.
  buildSword(lights) {
    const c = this.swordCv.getContext('2d');
    c.clearRect(0, 0, SWORD_W, SWORD_H);
    const u = this.u;
    const pose = this.bladePose();
    const cy = SWORD_CY;
    const raw = this.lightAt(REST.x + 20, BLADE_TOP + 2, lights);
    const l = raw.map((v) => lerp(Math.min(1.1, 0.12 + v), 1, pose.lift));
    const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    // Pommel, grip, crossguard (gold and leather, lit by the forge).
    px(0, cy - 3, 4, 7, OUTLINE);
    px(1, cy - 2, 2, 5, lit('#f0c050', l));
    px(1, cy - 2, 1, 2, lit('#ffe09a', l));
    px(3, cy - 2, 9, 5, OUTLINE);
    px(3, cy - 1, 9, 3, lit('#5a3a2a', l));
    for (let x = 4; x < 12; x += 2) px(x, cy - 1, 1, 3, lit('#38241a', l));
    px(11, cy - 6, 4, 13, OUTLINE);
    px(12, cy - 5, 2, 11, lit('#f0c050', l));
    px(12, cy - 5, 1, 11, lit('#ffe09a', l));
    px(13, cy + 4, 1, 1, lit('#a87a28', l));
    // The blade, one column at a time.
    const steel = [hexA('#c8d2e0'), hexA('#8a98ae'), hexA('#56607a')].map((a) => a.map((v, i) => v * Math.min(1.1, 0.12 + raw[i] * 1.3)));
    const wave = this.healed ? ((u - this.sinkHit) / 0.32) * 66 : -1;
    const shine = pose.lift > 0 ? ((u - this.raiseStart) * 46) % 100 - 18 : -99;
    for (let i = 0; i < BLADE_LEN; i++) {
      const x = BLADE_X0 + i;
      const top = i >= 63 ? cy : i >= 62 ? cy - 1 : i >= 60 ? cy - 1 : cy - 2;
      const bottom = i >= 63 ? cy : i >= 62 ? cy : cy + 1;
      const artX = REST.x + pose.slide + x;
      const near = Math.exp(-(((artX - STRIKE_AX) / 9) ** 2)) * this.local * 0.6;
      const h = clamp01(this.heat * (0.9 + 0.1 * (i / BLADE_LEN)) + near);
      const glowW = clamp01((h - 0.12) * 1.6);
      let rows = [mixA(steel[0], heatA(Math.min(1, h + 0.15)), glowW), mixA(steel[1], heatA(h), glowW), mixA(steel[2], heatA(h * 0.8), glowW)];
      const dist = Math.abs(x - NOTCH_L);
      if (wave >= 0 && dist <= wave) {
        rows = wave - dist < 4 && wave < 70 ? [WHITE, WHITE, STAR_EDGE] : [STAR_EDGE, STAR_CORE, STAR_DARK];
        if (Math.abs(i - shine) < 2) rows = [WHITE, STAR_EDGE, STAR_CORE];
      }
      px(x, top - 1, 1, bottom - top + 3, OUTLINE);
      for (let y = top; y <= bottom; y++) px(x, y, 1, 1, css(y === top ? rows[0] : y === bottom && bottom > top ? rows[2] : rows[1]));
    }
    px(BLADE_X0 + BLADE_LEN, cy, 1, 1, OUTLINE);
    // The chip where the shard broke away, until the shard is back in it.
    if (!this.healed) {
      const sp = u >= this.sinkStart ? this.shardPose() : null;
      const bite = sp && sp.melt > 0.4 ? (sp.melt > 0.75 ? 0 : 1) : 2;
      if (bite) {
        px(NOTCH_L - 1, cy - 2, 3, 1, OUTLINE);
        if (bite > 1) px(NOTCH_L, cy - 1, 1, 1, OUTLINE);
      }
    }
  }

  // The shard, in the tongs, then melting down into the chip: each row that
  // sinks below the blade's edge is gone, and the metal round it runs white.
  drawShard(c) {
    const sp = this.shardPose();
    const rows = [
      '..w..',
      '.wbb.',
      'wbbbB',
      'wbbBB',
      '.bbB.',
      '.bBB.',
      '..B..',
    ];
    const melt = sp.melt;
    const cols = { w: mixA(hexA('#ffffff'), WHITE, melt), b: mixA(hexA('#bfeaff'), WHITE, melt * 0.8), B: mixA(hexA('#6aa8e0'), hexA('#dff4ff'), melt) };
    const top = sp.y + sp.sunk;
    rows.forEach((row, ry) => {
      const y = top + ry;
      if (y >= BLADE_TOP + 1) return;
      [...row].forEach((ch, rx) => {
        if (ch === '.') return;
        c.fillStyle = css(cols[ch]);
        c.fillRect(sp.x + rx, y, 1, 1);
      });
    });
    // The melt: a bead of white metal pooling in the chip and running along the edge.
    if (melt > 0) {
      const spread = Math.round(melt * 4);
      c.fillStyle = css(mixA(hexA('#bfeaff'), WHITE, melt));
      c.fillRect(REST.x + NOTCH_L - spread, BLADE_TOP, spread * 2 + 1, 1);
      c.fillStyle = '#ffffff';
      c.fillRect(REST.x + NOTCH_L - 1, BLADE_TOP, 3, 1);
    }
  }

  // ----- what shines (screen pixels, added) -----
  glowAt(ctx, x, y, r, a, col) {
    if (a <= 0.003) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col}, ${a.toFixed(3)})`);
    g.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  drawGlows(ctx, dim, ox, oy) {
    const s = this.style;
    const u = this.u;
    const raiseP = smooth((u - this.raiseStart) / 0.9);
    // A low warm haze over the fire.
    const spot = this.fireSpot();
    this.glowAt(ctx, spot.x + ox, spot.y - 20 + oy, 150, 0.1 * this.fireLevel() * (1 - raiseP) * dim, s.glow);
    // The hot blade, a soft line of heat close round it.
    if (u < this.raiseStart) {
      const hot = this.healed ? 0.9 : this.heat;
      const col = this.healed ? '200, 236, 255' : s.glow;
      for (let k = 0; k < 6; k++) {
        const at = this.bladePoint(BLADE_X0 + 6 + k * 11, 2);
        this.glowAt(ctx, at.x + ox, at.y + oy, 34, 0.08 * hot * dim, col);
      }
    }
    // The blow's flash, round where the hammer lands.
    if (this.flash > 0.01) this.glowAt(ctx, (STRIKE_AX + 0.5) * P + ox, BLADE_TOP * P + oy, 150, 0.4 * this.flash * dim, '255, 240, 214');
    // The shard's light as it comes down.
    if (u >= this.sinkStart && u < this.sinkHit) {
      const sp = this.shardPose();
      this.glowAt(ctx, (sp.x + 2.5) * P + ox, (sp.y + sp.sunk + 3) * P + oy, 46 + 30 * sp.melt, (0.35 + 0.3 * sp.melt) * dim, '190, 234, 255');
    }
    // The flare as it goes in: a thin star of light at the mend.
    if (this.flareStars > 0.01) {
      const at = this.bladePoint(NOTCH_L);
      this.glowAt(ctx, at.x + ox, at.y + oy, 130, 0.45 * this.flareStars * dim, '230, 246, 255');
      this.star(ctx, at.x + ox, at.y + oy, 150 * this.flareStars + 10, 22 * this.flareStars + 6, 0.8 * this.flareStars * dim);
    }
    // The star-light running out along the blade.
    if (this.healed && u < this.raiseStart) {
      const wave = ((u - this.sinkHit) / 0.32) * 66;
      for (const dir of [-1, 1]) {
        const lx = NOTCH_L + dir * wave;
        if (lx < BLADE_X0 || lx > BLADE_X0 + BLADE_LEN) continue;
        const at = this.bladePoint(lx, 1);
        this.glowAt(ctx, at.x + ox, at.y + oy, 28, 0.5 * dim, '230, 246, 255');
      }
    }
    // The lifted blade: a soft, narrow glow round it, and the point's gleam.
    if (u >= this.raiseStart) {
      const lift = this.bladePose().lift;
      const fade = 1 - 0.35 * smooth((u - this.nameStart) / 0.8);
      for (let k = 0; k < 8; k++) {
        const at = this.bladePoint(BLADE_X0 + 4 + k * 8, 2);
        this.glowAt(ctx, at.x, at.y, 30, 0.09 * lift * fade * dim, '200, 232, 255');
      }
      const mid = this.bladePoint(BLADE_X0 + 30, 2);
      this.glowAt(ctx, mid.x, mid.y, 150, 0.12 * lift * fade * dim, '170, 210, 255');
      const tip = this.bladePoint(BLADE_X0 + BLADE_LEN - 1, 2);
      const pulse = 0.6 + 0.4 * Math.sin(this.real * 3);
      this.star(ctx, tip.x, tip.y, 16 * lift, 16 * lift, 0.7 * lift * pulse * fade * dim);
    }
  }

  // A sparkle: four points (long across, `tall` up and down) and a bright core.
  star(ctx, x, y, wide, tall, alpha, col = '255, 250, 230') {
    if (alpha <= 0.003) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(${col}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    const thin = Math.max(1, Math.min(wide, tall) * 0.08);
    ctx.moveTo(0, -tall);
    ctx.quadraticCurveTo(thin, -thin, wide, 0);
    ctx.quadraticCurveTo(thin, thin, 0, tall);
    ctx.quadraticCurveTo(-thin, thin, -wide, 0);
    ctx.quadraticCurveTo(-thin, -thin, 0, -tall);
    ctx.fill();
    ctx.restore();
  }

  // Each blow's glint: a hard line of light along the anvil's face that
  // stretches out and is gone in a third of a second.
  drawGlints(ctx, dim) {
    for (const g of this.glints) {
      const p = g.t / g.life;
      const a = (1 - p) ** 2 * dim;
      this.star(ctx, g.x, g.y, g.w * (0.35 + 0.65 * easeOut(p * 2)), 10 * (1 - p) + 2, 0.9 * a, g.col);
    }
  }

  drawParticles(ctx, dim) {
    for (const p of this.particles) {
      const life = 1 - p.t / p.life;
      if (p.kind === 'spark') {
        ctx.strokeStyle = p.col;
        ctx.globalAlpha = Math.min(1, life * 1.6) * dim;
        ctx.lineWidth = Math.max(1, p.size * (0.6 + life * 0.6));
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.px ?? p.x, p.py ?? p.y);
        ctx.stroke();
      } else if (p.kind === 'glow') {
        ctx.globalAlpha = Math.min(1, life * 1.4) * dim;
        ctx.fillStyle = p.col;
        const sz = Math.round(p.size);
        ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      } else if (p.kind === 'ember') {
        const flick = 0.6 + 0.4 * Math.sin(p.t * 20 + p.wob);
        ctx.globalAlpha = Math.min(1, life * 2) * flick * dim * 0.8;
        ctx.fillStyle = p.col;
        ctx.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  drawTwinkles(ctx, dim) {
    for (const t of this.twinkles) {
      const p = t.t / t.life;
      const at = this.bladePoint(BLADE_X0 + t.f * BLADE_LEN, 2 + t.side * 3);
      const pulse = Math.sin(p * Math.PI);
      this.star(ctx, at.x, at.y, t.size * (0.4 + 0.8 * pulse), t.size * (0.4 + 0.8 * pulse), 0.85 * pulse * dim);
    }
  }

  // Steam and dust sit in front of the light (drawn normally, not added).
  drawSteamDust(ctx, dim) {
    for (const p of this.particles) {
      const life = 1 - p.t / p.life;
      if (p.kind === 'steam') {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (1.2 + (1 - life)));
        g.addColorStop(0, `rgba(200, 214, 226, ${(0.22 * life * dim).toFixed(3)})`);
        g.addColorStop(1, 'rgba(200, 214, 226, 0)');
        ctx.fillStyle = g;
        const r = p.size * (1.2 + (1 - life));
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      } else if (p.kind === 'dust') {
        ctx.fillStyle = `rgba(120, 100, 92, ${(0.6 * Math.min(1, life * 2) * dim).toFixed(3)})`;
        ctx.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.size, p.size);
      }
    }
  }

  // ----- the words -----
  caption(ctx, text, alpha) {
    if (alpha <= 0.01) return;
    drawText(ctx, text, W / 2, H - 56, { size: 26, color: `rgba(255, 246, 224, ${alpha.toFixed(3)})`, align: 'center', outline: `rgba(0,0,0,${alpha.toFixed(3)})` });
  }

  drawText(ctx, dim) {
    const s = this.style;
    const u = this.u;
    const fadeEnd = this.ending ? 1 - clamp01(this.endT / this.fadeOut) : 1;
    // Captions: what the smith says, over the work.
    const cap = (from, to, text) => this.caption(ctx, text, smooth((u - from) / 0.3) * (1 - smooth((u - to) / 0.3)) * fadeEnd);
    const second = this.hits[1] ?? this.sinkStart;
    cap(this.dimEnd + 0.1, second - 0.2, s.captions.intro);
    if (this.hits.length > 1) cap(second + 0.2, this.sinkStart, s.captions.mid);
    // Hobnail's grunt, by his hammer paw on each blow.
    for (const p of this.pops) {
      const k = p.t / p.life;
      drawText(ctx, p.text, p.x, p.y - k * 24, { size: 30, color: `rgba(255, 214, 160, ${(1 - k).toFixed(3)})`, align: 'center', outline: `rgba(0,0,0,${(1 - k).toFixed(3)})` });
    }
    if (u < this.nameStart - 0.1) return;
    this.drawName(ctx, fadeEnd, dim);
  }

  drawName(ctx, fade, dim) {
    const s = this.style;
    const u = this.u - this.nameStart;
    const name = this.forging.name.toUpperCase();
    const size = name.length > 14 ? 54 : 58;
    const cx = W / 2;
    const y = 286;
    // A band of dark behind the words, so they read.
    const band = ctx.createLinearGradient(0, y - 40, 0, y + 190);
    band.addColorStop(0, 'rgba(0, 0, 0, 0)');
    band.addColorStop(0.18, `rgba(0, 0, 0, ${(0.5 * smooth(u / 0.6) * fade).toFixed(3)})`);
    band.addColorStop(0.9, `rgba(0, 0, 0, ${(0.5 * smooth(u / 0.6) * fade).toFixed(3)})`);
    band.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, y - 40, W, 230);

    // The name, a letter at a time, each settling into place.
    const letters = [...name];
    const total = letters.reduce((sum, ch) => sum + textWidth(ctx, ch, size), 0);
    let x = cx - total / 2;
    letters.forEach((ch, i) => {
      const w = textWidth(ctx, ch, size);
      const p = clamp01((u - 0.05 * i) / 0.32);
      if (p > 0) {
        const pop = 1 + (1 - easeOut(p)) * 0.5;
        ctx.save();
        ctx.translate(x + w / 2, y + size / 2);
        ctx.scale(pop, pop);
        ctx.globalAlpha = clamp01(p * 1.6) * fade;
        ctx.shadowColor = `rgba(${s.nameGlow}, 0.8)`;
        ctx.shadowBlur = 18 + 8 * Math.sin(u * 3 + i * 0.7);
        const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
        g.addColorStop(0, s.name[0]);
        g.addColorStop(1, s.name[1]);
        drawText(ctx, ch, 0, -size / 2 + 2, { size, color: g, align: 'center', outline: 'rgba(20, 10, 4, 0.9)' });
        ctx.restore();
      }
      x += w;
    });
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    // A thin line of light under it.
    const line = smooth((u - 0.5) / 0.6) * fade;
    const lw = 280 * line;
    const lg = ctx.createLinearGradient(cx - lw, 0, cx + lw, 0);
    lg.addColorStop(0, 'rgba(255, 240, 200, 0)');
    lg.addColorStop(0.5, `rgba(255, 240, 200, ${(0.9 * line).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(cx - lw, y + size + 4, lw * 2, 2);

    // Its power, and what STARFALL does now.
    const a1 = smooth((u - 0.5) / 0.4) * fade;
    const was = this.previous?.fightPower;
    const power = `POWER  x${this.forging.fightPower.toFixed(2)}`;
    drawText(ctx, power, cx - (was ? 40 : 0), y + size + 12, { size: 32, color: `rgba(255, 246, 224, ${a1.toFixed(3)})`, align: 'center', outline: `rgba(0,0,0,${a1.toFixed(3)})` });
    if (was) {
      const pw = textWidth(ctx, power, 32);
      drawText(ctx, `was x${was.toFixed(2)}`, cx - 40 + pw / 2 + 16, y + size + 18, { size: 24, color: `rgba(190, 180, 210, ${(a1 * 0.9).toFixed(3)})`, outline: `rgba(0,0,0,${a1.toFixed(3)})` });
    }
    const a2 = smooth((u - 0.85) / 0.4) * fade;
    const stars = this.forging.stars;
    drawText(ctx, 'STARFALL', cx - 4, y + size + 50, { size: 30, color: `rgba(255, 224, 150, ${a2.toFixed(3)})`, align: 'right', outline: `rgba(0,0,0,${a2.toFixed(3)})` });
    for (let i = 0; i < stars; i++) {
      const sa = smooth((u - 1.0 - i * 0.12) / 0.25) * fade * dim;
      if (sa <= 0) continue;
      const newest = i === stars - 1;
      const big = newest ? 14 + 3 * Math.sin(u * 5) : 11;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      this.star(ctx, cx + 22 + i * 36, y + size + 64, big * 1.4, big * 1.4, sa * (newest ? 1 : 0.7), newest ? '255, 250, 230' : '255, 214, 120');
      ctx.restore();
    }
    // The smith's last word.
    const a3 = smooth((u - 1.3) / 0.4) * fade;
    drawText(ctx, s.captions.name, cx, y + size + 92, { size: 24, color: `rgba(230, 220, 240, ${a3.toFixed(3)})`, align: 'center', outline: `rgba(0,0,0,${a3.toFixed(3)})` });
    // Every forging cuts one more SPELL NOTCH too (forgedNotches in src/characters/notches.js).
    drawText(ctx, '+1 SPELL NOTCH', cx, y - 34, { size: 24, color: `rgba(255, 225, 77, ${a3.toFixed(3)})`, align: 'center', outline: `rgba(0,0,0,${a3.toFixed(3)})` });
    // Z to go on, once it can be.
    if (this.u >= this.holdMin && !this.ending) {
      const blink = 0.5 + 0.5 * Math.sin(this.real * 4);
      drawText(ctx, '▼', W - 40, H - 44, { size: 22, color: `rgba(255, 255, 255, ${(0.4 + 0.5 * blink).toFixed(3)})`, align: 'center', outline: '#000' });
    }
  }
}
