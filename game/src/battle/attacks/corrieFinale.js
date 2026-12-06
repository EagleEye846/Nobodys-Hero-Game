import { defineBulletArt, Shot } from '../projectiles.js';
import { makeSprite } from '../../engine/sprite.js';
import { art } from '../../data/art/ch5Kit.js';
import { music, sfx } from '../../audio/music.js';
import { textFile } from '../../engine/textLoader.js';
import { SOUL_MODES, SOUL_INSET } from '../soulModes.js';

// CORRIE's finale (corrieLastSpell, his lamp phase's `finale` in
// src/data/enemies/corrie.js): once, when he's nearly beaten, he pours
// everything he has left into the thing he went out to do, in one go, each
// part quicker and thicker than the last, no let-up between. The box tears
// open over the whole stage, edge to edge, for all of it (22 November 2026,
// draft; reworked twice the same day after Patrick played it).
//
//   THE OPENING: the music stops for a breath; the room goes dark, the rain
//      drives across the stage, the sea comes up behind him and he rises up
//      over it all. Then lightning, a white flash, the box tears open over the
//      whole stage (see-through: the storm, the sea and him show through it,
//      corrieStage.js), the song crashes back in at its biggest part (F, "all
//      hands"), and he says it ([finale foe] in text/enemies/corrie.txt).
//   1. STOP THE SEA (about 17 s): the sea stands up in walls on two sides
//      (water full of shells, wreck wood and paper boats). The calm lane
//      between them shows first, glowing; then the walls crash in and leave
//      only that lane. While they stand, spray flies off both crests into it,
//      shells come tumbling down it (step to the other side of the lane) and
//      wreckage is thrown across it at your row. It pulls back and comes the
//      other way, quicker each time; twice the lane drifts while the walls
//      hold; and last, all four walls at once, leaving only the calm eye
//      where the lanes cross.
//   2. THE STAIR (16 s): the sea falls away and the stage is the Last Light
//      itself: the black brick tower in the middle, its stair winding round
//      it, and the SHADOW turns HEAVY (hold UP to jump). The tower turns as
//      you climb: the step you're on slides round toward the back, so keep
//      hopping up to the next, up and to the right (Climb, the SHADOW's
//      mover, and the stair a plain function of time). Below, the sea climbs
//      the tower and surges up it (how high shows first, in foam); above,
//      the lamp's glass falls in panes and lightning strikes down past the
//      stair, near you. At the top, the lamp room's floor.
//   3. THE LAST LIGHT (12 s): the lamp catches and Haddock's bell tolls. Its
//      beam sweeps across the stage, and in the beam nothing can touch you.
//      Everywhere else the storm's rain falls, and behind the beam, in the
//      dark it leaves, drowned boats come up out of the sea: let the light
//      reach you, then walk with it. Between its two sweeps (the second
//      quicker), while it's all dark, five rows of drowned boats sail in
//      from his side, each with one gap, through the rain.
//   4. THE SPELL (about 6 s, then the wave): as the beam goes, the spell he
//      cast is chalked on the floor in circles of sea-glyphs, first round
//      where you stand. They light one after another (lightning down into
//      each, its path flickering first, and a ring of foam out from its rim).
//      Last the whole spell: eight round the middle lighting round in a
//      chase, and the middle one.
//   THE LAST WAVE (the hardest of the whole fight): the song crashes in at F
//      again, the sea rears up behind him the height of the stage, he grows
//      bigger still, and the wave comes in from his side, the whole height of
//      the stage, on to the far wall: no outrunning it. It throws shells on
//      ahead off its crest, three abreast, lightning strikes down ahead of it
//      near you, and four times it hangs still (its crest flashes gold
//      first): go through it then.
//   THE END OF IT: the wave breaks on the far wall and the storm breaks with
//      it: a great white flash, the music stops, the dark and the sea fall
//      away, and he shrinks back to a small, spent boy. In the silence he
//      says one more thing ([finale_spent foe]) and one of his paper boats
//      drifts across the calm; the song comes back quietly (H, the choir and
//      the lullaby) as the fight goes on.
//
// About 65 seconds. Everything warns before it can hurt; it hits harder
// than his lamp attacks (FINALE_DAMAGE; the sea at the foot of the stair,
// SEA_DAMAGE, as hard as they do); and everything moves itself (`drives`), as a pure
// function of its own age, so tools/dodgeCheck.html's bot can read it ahead
// the way a player does (on the stair, through Climb's simState/advance, as
// it does Madam Fairweather's deck). The stage follows `box.tear.corrie`
// (written every frame by lastSpell; the battle clears `tear` when the
// turn's over).

const TAU = Math.PI * 2;
const DOWN = Math.PI / 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (k) => {
  const u = Math.min(1, Math.max(0, k));
  return u * u * (3 - 2 * u);
};

// His lamp attacks hit for 138; this, about 1.2 times that (110 before
// 22 November 2026's second rework: Patrick, "finales do barely any damage").
const FINALE_DAMAGE = 165;

// The box, torn open for it (from 80 x 80) over the whole stage, edge to
// edge, for all of it; the stage shows through it (corrieStage.js).
const WIDE = { x: 4, y: 4, w: 312, h: 156 };
const OPEN = 0.45;

// THE OPENING: the music stops dead for a breath; the room goes dark and he
// rises up over the stage, the sea coming up behind him; then the SLAM:
// lightning, a white flash, the box tears open over the whole stage, and
// the song crashes back in at its biggest part (F, "all hands") as he
// says it (SAY, in a bubble).
const SLAM = 0.5;
const SAY = [0.15, 2.6];
const A1 = 1.4;

// Act 1, STOP THE SEA: each crash of the sea (`at` from A1). `axis` 'x':
// walls from the left and right, the calm lane up and down; 'y': from the
// top and bottom, the lane across; 'xy': all four at once, leaving only
// the calm eye where the lanes cross. `warn`: the lane glows and the sea
// rises at the edges (harmless); `close`: the walls run in; `hold`: they
// stand; `recede`: they pull back. `drift`: the calm lane moves this far
// while they hold. Each crash is quicker and thicker than the last:
// `spray`, `shell` and `across`, how often each comes (see below).
const LANE_HALF = 11;
const CRASHES = [
  { at: 0, axis: 'x', warn: 1.0, close: 0.9, hold: 1.5, recede: 0.5, spray: 0.04, shell: 0.26, across: 0.42 },
  { at: 3.3, axis: 'y', warn: 0.9, close: 0.8, hold: 1.5, recede: 0.5, spray: 0.026, shell: 0.22, across: 0.36 },
  { at: 6.4, axis: 'x', warn: 0.85, close: 0.75, hold: 1.7, recede: 0.5, drift: 60, spray: 0.032, across: 0.34 },
  { at: 9.6, axis: 'y', warn: 0.8, close: 0.7, hold: 1.6, recede: 0.5, drift: 40, spray: 0.022, across: 0.3 },
  { at: 12.6, axis: 'xy', warn: 1.1, close: 0.8, hold: 1.8, recede: 0.6, half: 15, spray: 0.05 },
].map((c) => ({ ...c, at: A1 + c.at }));
// The shells down the calm lane: `side` px to one side of its middle or the
// other. The wreckage the walls throw across the lane: a paper boat (or a
// plank, top and bottom) from one front to the other. The spray off both
// crests into the lane, all the while they stand.
const SHELL = { side: 4, speed: 105, warn: 0.32 };
const ACROSS = { speed: 75, warn: 0.32 };
const SPRAY = { speed: 50, warn: 0.25 };

// Act 2, THE STAIR: as the sea falls away, the stage is the Last Light
// itself, the tower in the middle and its stair winding round it, and the
// SHADOW turns HEAVY (UP to jump). The tower turns as you climb: the step
// you're on slides round toward the back, so keep hopping up to the next,
// up and to the right. Below, the sea climbs the tower; above, the lamp's
// glass falls and lightning strikes. At the top, the lamp room.
const TOWER_AT = A1 + 17.0;
const TOWER = {
  seconds: 16,
  cx: 160, R: 74, // the stair's middle and how far out its steps stand
  dTheta: 0.6, dH: 18, omega: 0.5, // radians and px between steps; how fast the tower turns
  stepW: 28, front: 0.3, // a step can be stood on while cos(its angle) is above this
  ground: 119, camFrom: 1.5, camSpeed: 15, // where the stair starts, and how the view climbs it
  sea: 147, // the sea's surface, on the screen
  floorTill: 3.0, // the gallery floor you start on, till it sinks
  topFrom: 12.5, // the lamp room's floor, from here
  jump: 168, gravity: 420, speed: 72, shortHop: 0.45, thrown: 265,
  glass: [3.4, 0.65, 0.4], strike: [3.0, 1.0, 0.6], // first, then every (falling to)
  // The sea surging up the tower: at each `surges` time it shows how high
  // it'll come (a dashed line of foam, `warn`), comes up `surge` px, holds,
  // and falls back.
  surges: [5.0, 8.4, 11.2, 13.8], surge: 32, surgeWarn: 0.9, surgeUp: 0.4, surgeHold: 0.6, surgeDown: 0.6,
};
// Where the sea's surface is on the screen at the act's time `t`, and how
// high the next surge will come while it warns ({ at, y } or null).
function seaAt(t) {
  let y = TOWER.sea;
  for (const at of TOWER.surges) {
    const k = t - at - TOWER.surgeWarn;
    if (k < 0) continue;
    const up = k < TOWER.surgeUp ? ease(k / TOWER.surgeUp) : k < TOWER.surgeUp + TOWER.surgeHold ? 1 : 1 - ease((k - TOWER.surgeUp - TOWER.surgeHold) / TOWER.surgeDown);
    y = Math.min(y, TOWER.sea - TOWER.surge * Math.max(0, up));
  }
  return y;
}
function surgeWarning(t) {
  return TOWER.surges.find((at) => t >= at && t < at + TOWER.surgeWarn) ?? null;
}
const SEA_DAMAGE = 138;

// Act 3, THE LAST LIGHT: from the lamp room at the top, the lighthouse
// beam, from high above the middle of the stage. Each sweep glows faintly
// where it'll start (`warn`), then swings across in its `sweep` seconds,
// the boats coming up behind it every `every`; `dark` between the two.
// The second is quicker.
const A2 = TOWER_AT + TOWER.seconds;
const LIGHT = { warn: 0.8, dark: 1.8, half: 0.2, swing: 1.3, rise: 0.45 };
const SWEEPS = [
  { at: LIGHT.warn, side: 1, sweep: 5.0, every: 0.045 },
  { at: LIGHT.warn + 5.0 + LIGHT.dark, side: -1, sweep: 4.5, every: 0.035 },
];
const DARK_AT = SWEEPS[0].at + SWEEPS[0].sweep;
const ROWS = [0.1, 0.42, 0.74, 1.06, 1.38].map((t) => DARK_AT + t);
const ROW = { speed: 72, warn: 0.5, gapHalf: 8.5, step: 9.5 };
// The storm's rain, in the dark: while the beam sweeps (it can't touch you
// in the light either), and thicker in the dark between the sweeps.
const RAIN = { every: 0.016, dark: 0.012, speed: 80, drift: 16, warn: 0.3 };
const ACT2_END = A2 + SWEEPS[1].at + SWEEPS[1].sweep;

// Act 4, THE SPELL, chalked as the beam goes, and the last wave.
const A3 = A2 + 11.6;
const CIRCLE = { r: 15, reach: 22, burn: 0.35, foam: 0.55, apart: 34, near: 72, bolt: 0.18 };
// Each chalking: when, and when each of its circles lights (the first is
// always chalked where you stand). The last is the whole spell: a ring of
// eight round the middle of the stage lighting one after another round it,
// and the middle one last.
const GLYPHS = [
  { at: 0, fires: [0.85, 1.0, 1.15, 1.3, 1.45, 1.6] },
  { at: 1.75, fires: [0.85, 0.97, 1.09, 1.21, 1.33, 1.45, 1.57, 1.69] },
  { at: 3.5, ring: 46, count: 8, fires: [0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.85] },
];
// THE LAST WAVE: everything he has left. `legs` moving, hanging, moving,
// ... : four times it hangs still. As it moves its crest throws shells on
// ahead, three abreast (`spray`), and lightning strikes down ahead of it
// (`strike`, near where you are, its path flickering first).
// (draft, 23 Nov 2026: `warn` was 1.3. At 1.07 the wave starts to move on the downbeat of bar 2
// of F, and it breaks, and the music stops, on the downbeat of bar 10, not just after it.)
const WAVE = {
  at: 5.6, warn: 1.07, thick: 36, speed: 58, legs: [1.2, 0.8, 1.1, 0.8, 1.1, 0.8, 1.1, 0.8, 2.8], tell: 0.5,
  spray: 0.2, sprayWarn: 0.3, spraySpeed: 90, strike: 0.7, strikeWarn: 0.7,
};
const WAVE_LENGTH = WAVE.warn + WAVE.legs.reduce((a, b) => a + b, 0);
// After it breaks: the storm breaks with it. A great flash, the music
// stops, he shrinks back to a boy, says one more thing in the silence, and
// the song comes back quietly (H, the choir and the lullaby) as the turn
// ends. (The time it breaks, CRASH, is worked out from the wave in
// lastSpell.)
const SPENT = 3.3;

// What the panel says as each part starts: [from, to, words].
const HINTS = [
  [A1 + 0.1, A1 + 2.8, 'The sea stands up in walls! Get into the calm between them.'],
  [A1 + 12.6, A1 + 14.4, 'All four walls! Get into the calm eye where the lanes cross!'],
  [TOWER_AT, TOWER_AT + 4.5, 'The stair! Your SHADOW is HEAVY: hold UP to jump. It turns under you: climb up and right!'],
  [A2 + 0.3, A2 + 3.3, "The lamp! Haddock's bell! Nothing can touch you in its beam."],
  [A3 + 0.1, A3 + 2.0, 'His spell lights, circle by circle. Keep out of them!'],
  [A3 + WAVE.at, A3 + WAVE.at + 3, 'The last wave! When it hangs still, go through it.'],
];

const P = {
  k: '#0b1626', w: '#ffffff', c: '#d8f6ff', C: '#7fd4ee', b: '#3c8cc0', B: '#1e5a8a',
  p: '#f6e6da', q: '#e2ac98', Q: '#a8705e',
  // (The drowned boats are pale and lit green, so they show in the dark.)
  d: '#3f7a64', D: '#94c8ac', m: '#b4e8b8', g: '#8ee0a0', G: '#e0ffe0', s: '#eef8f0', S: '#a8c0b0',
};

// --- Bullet art ------------------------------------------------------------

// A scallop shell, off the floor of the sea, tumbling.
defineBulletArt('corShell', {
  frames: [art(9, 8, (p) => {
    p.poly([[4, 7], [0, 3], [1, 1], [4, 0], [7, 1], [8, 3]], 'p');
    p.line(4, 7, 1, 2, 'q');
    p.line(4, 7, 4, 1, 'q');
    p.line(4, 7, 7, 2, 'q');
    p.rect(3, 6, 3, 1, 'Q');
    p.set(4, 1, 'w');
    p.set(2, 2, 'w');
  })],
  palette: P,
  radius: 3,
  spin: 3,
});

// A drowned boat, come up from the bottom: black, waterlogged planks with
// holes in them, a snapped mast with its sail in rags, weed hanging off the
// keel, and a little green light still burning at the stern.
const drowned = (rag) => art(17, 11, (p) => {
  p.poly([[0, 5], [16, 5], [14, 9], [2, 9]], 'D');
  p.rect(2, 9, 13, 1, 'd');
  p.line(1, 6, 15, 6, 'd');
  p.set(6, 7, 'k');
  p.set(10, 8, 'k');
  p.line(8, 0, 8, 5, 'S');
  p.poly([[8, 1], [12 + rag, 3], [10, 4], [9, 4]], 's');
  p.set(11, 4, 'S');
  p.set(3, 10, 'm');
  p.set(12, 10, 'm');
  p.set(7, 10, 'm');
  p.set(14, 3, 'g');
  p.set(14, 4, 'G');
});
defineBulletArt('corDrowned', { frames: [drowned(0), drowned(1)], palette: P, radius: 4, hitbox: { w: 13, h: 6 }, frameSeconds: 0.3 });

// The sea-glyphs chalked round each circle of the spell: a wave, a spiral,
// a fish hook, a star.
const GLYPH_ROWS = [
  ['.......', '.......', '.c...c.', 'c.c.c.c', '...c...', '.......', '.......'],
  ['.ccccc.', 'c.....c', 'c.ccc.c', 'c.c.c.c', 'c...c.c', '.ccc..c', '.......'],
  ['...c...', '...c...', '...c...', '...c...', 'c..c...', '.c.c...', '..c....'],
  ['...c...', '.c.c.c.', '..ccc..', 'ccc.ccc', '..ccc..', '.c.c.c.', '...c...'],
];
let glyphLooks = null;
const glyphs = () => (glyphLooks ??= GLYPH_ROWS.map((rows) => makeSprite(rows, { c: '#e8f6f0' })));

// The look of one of his other bullets (corrie.js defines them), for the
// wreckage riding in the walls and the wave.
const looks = new Map();
const look = (name) => {
  if (!looks.has(name)) looks.set(name, new Shot({ x: 0, y: 0, art: name }).art.frames);
  return looks.get(name);
};

// A little harmless picture in the box: `paint(ctx, age)` for `life` seconds.
class Deco {
  constructor({ life, paint }) {
    Object.assign(this, { life, paint });
    this.age = 0;
    this.dmg = null;
    this.grazed = false;
    this.drives = true;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.life;
  }

  edgeDistance() {
    return Infinity;
  }

  draw(ctx) {
    ctx.save();
    this.paint(ctx, this.age);
    ctx.restore();
  }
}

// --- Act 1: STOP THE SEA ---------------------------------------------------

// Two walls of sea, from either side of the box, running in to leave only
// the calm lane between them (`lane`, its middle; LANE_HALF either side).
class SeaWall {
  constructor({ box, axis, lane, warn, close, hold, recede, drift = 0, seed, half = LANE_HALF }) {
    Object.assign(this, { box, axis, lane, warn, close, hold, recede, drift, half });
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = false;
    this.drives = true;
    // The wreckage riding in the water: what, how far behind the front, and
    // where along it.
    this.junk = [];
    for (let i = 0; i < 16; i++) {
      const r = (n) => ((Math.sin(seed * 12.9898 + i * 78.233 + n * 37.719) * 43758.5453) % 1 + 1) % 1;
      this.junk.push({ art: ['corShell', 'corPlank', 'corBoat', 'corShell'][i % 4], behind: 4 + r(1) * 40, along: r(2), side: i % 2 ? 1 : -1, bob: r(3) * TAU });
    }
  }

  // How far in the walls are, 0 (at the edges) to 1 (at the lane).
  shut(age = this.age) {
    const t = age - this.warn;
    if (t < 0) return 0;
    if (t < this.close) return ease(t / this.close);
    if (t < this.close + this.hold) return 1;
    return 1 - ease((t - this.close - this.hold) / this.recede);
  }

  middle(age = this.age) {
    return this.lane + this.drift * ease((age - this.warn - this.close) / this.hold);
  }

  // The two fronts, along the axis.
  fronts(age = this.age) {
    const lo = this.axis === 'x' ? this.box.x : this.box.y;
    const hi = lo + (this.axis === 'x' ? this.box.w : this.box.h);
    const k = this.shut(age);
    const c = this.middle(age);
    return [lo + (c - this.half - lo) * k, hi - (hi - (c + this.half)) * k, lo, hi];
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.close + this.hold + this.recede + 0.1;
  }

  edgeDistance(px, py) {
    if (this.age < this.warn || this.shut() <= 0) return Infinity;
    const [a, b] = this.fronts();
    const p = this.axis === 'x' ? px : py;
    return Math.min(p - a, b - p);
  }

  draw(ctx) {
    const box = this.box;
    const X = this.axis === 'x';
    const [a, b, lo, hi] = this.fronts();
    const t = this.age;
    ctx.save();
    // The calm lane, shown first: its edges dotted and a slow ripple in it.
    if (t < this.warn + this.close) {
      const c = this.middle(this.warn + this.close);
      const blink = t < this.warn ? (Math.floor(t * 8) % 2 ? 0.45 : 0.85) : 0.5;
      ctx.globalAlpha = blink;
      ctx.fillStyle = 'rgba(190, 240, 255, 0.12)';
      if (X) ctx.fillRect(Math.round(c - this.half), box.y, this.half * 2, box.h);
      else ctx.fillRect(box.x, Math.round(c - this.half), box.w, this.half * 2);
      ctx.fillStyle = '#d8f6ff';
      for (let s = 0; s < (X ? box.h : box.w); s += 4) {
        for (const e of [c - this.half, c + this.half]) {
          if (X) ctx.fillRect(Math.round(e), box.y + s, 1, 2);
          else ctx.fillRect(box.x + s, Math.round(e), 2, 1);
        }
      }
      // (Which way the lane will drift, if it does: little chevrons.)
      if (this.drift) {
        const way = Math.sign(this.drift);
        const mid = X ? box.y + box.h / 2 : box.x + box.w / 2;
        for (let j = -1; j <= 1; j++) {
          const at = Math.round(c + way * (j * 5 + ((t * 10) % 5)));
          for (let q = -3; q <= 3; q++) {
            const off = Math.abs(q);
            if (X) ctx.fillRect(at - way * off, Math.round(mid + q), 1, 1);
            else ctx.fillRect(Math.round(mid + q), at - way * off, 1, 1);
          }
        }
      }
    }
    // The sea: from each edge in to its front, deep and dark with a white
    // crest along the front, wreckage riding in it.
    const rise = t < this.warn ? 3 + 2 * Math.sin(t * 9) : 0;
    ctx.globalAlpha = t < this.warn ? 0.7 : 1;
    const walls = [[lo, Math.max(a, lo + rise), 1], [Math.min(b, hi - rise), hi, -1]];
    for (const [from, to, inward] of walls) {
      const len = to - from;
      if (len < 0.5) continue;
      ctx.fillStyle = '#0f4258';
      if (X) ctx.fillRect(Math.floor(from), box.y, Math.ceil(len), box.h);
      else ctx.fillRect(box.x, Math.floor(from), box.w, Math.ceil(len));
      ctx.fillStyle = 'rgba(60, 150, 170, 0.55)';
      for (let s = 0; s < (X ? box.h : box.w); s += 5) {
        const sway = Math.sin(s * 0.4 + t * 6) * 2;
        const streak = Math.max(0, len - 4 - ((s * 7) % 9));
        const at = inward > 0 ? from : to - streak;
        if (X) ctx.fillRect(Math.round(at + sway), box.y + s, Math.round(streak * 0.6), 1);
        else ctx.fillRect(box.x + s, Math.round(at + sway), 1, Math.round(streak * 0.6));
      }
      // The wreckage it carries.
      for (const j of this.junk) {
        if (j.side !== inward) continue;
        const front = inward > 0 ? to : from;
        const depth = front - inward * j.behind;
        if (inward > 0 ? depth < from + 2 : depth > to - 2) continue;
        const frame = look(j.art)[0];
        const along = (X ? box.y + box.h * j.along : box.x + box.w * j.along) + Math.sin(t * 3 + j.bob) * 2;
        const x = X ? depth : along;
        const y = X ? along : depth;
        ctx.drawImage(frame, Math.round(x - frame.width / 2), Math.round(y - frame.height / 2));
      }
      // The crest.
      const crest = inward > 0 ? to : from;
      ctx.fillStyle = '#e8fbff';
      for (let s = 0; s < (X ? box.h : box.w); s += 2) {
        const wave = Math.sin(s * 0.35 + t * 8) * 1.5;
        if (X) ctx.fillRect(Math.round(crest + wave) - 1, box.y + s, 2, 2);
        else ctx.fillRect(box.x + s, Math.round(crest + wave) - 1, 2, 2);
      }
    }
    ctx.restore();
  }
}

// --- Act 2: THE LAST LIGHT -------------------------------------------------

// The lighthouse beam, as a plain function of the act's time `t`, so a boat
// can ask where the light will be. Returns { a (its angle), lit, warn } or
// null while it's dark.
function beamAt(t) {
  for (const s of SWEEPS) {
    if (t < s.at - LIGHT.warn || t >= s.at + s.sweep + 0.3) continue;
    const u = Math.min(1, Math.max(0, (t - s.at) / s.sweep));
    const e = 0.7 * u + 0.3 * ease(u);
    return { a: DOWN + s.side * LIGHT.swing * (1 - 2 * e), lit: t >= s.at && t < s.at + s.sweep, warn: t < s.at, side: s.side, after: Math.max(0, t - s.at - s.sweep), sweep: s };
  }
  return null;
}
const LAMP = { x: WIDE.x + WIDE.w / 2, y: WIDE.y - 54 };
function inLight(px, py, t) {
  const beam = beamAt(t);
  if (!beam?.lit) return false;
  return Math.abs(wrap(Math.atan2(py - LAMP.y, px - LAMP.x) - beam.a)) < LIGHT.half - 0.02;
}

// The dark over the box, and the beam cutting through it (harmless: it's
// what keeps you safe). Its age is the act's time.
class LastLight extends Deco {
  constructor({ box, life }) {
    super({ life, paint: () => {} });
    this.box = box;
  }

  draw(ctx) {
    const box = this.box;
    const t = this.age;
    const beam = beamAt(t);
    // (Coming on at the start, and going out over the beat after.)
    // (Its age is the act's time, so it starts below 0, in the beat before.)
    const dim = Math.min(1, Math.max(0, (t + 1) / 0.6)) * Math.min(1, Math.max(0, (this.life - t) / 0.8));
    const ray = (a, r) => [LAMP.x + Math.cos(a) * r, LAMP.y + Math.sin(a) * r];
    ctx.save();
    ctx.globalAlpha = dim;
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    if (beam?.lit) {
      ctx.moveTo(LAMP.x, LAMP.y);
      ctx.lineTo(...ray(beam.a + LIGHT.half, 260));
      ctx.lineTo(...ray(beam.a - LIGHT.half, 260));
      ctx.closePath();
    }
    ctx.fillStyle = 'rgba(2, 8, 14, 0.62)';
    ctx.fill('evenodd');
    // Rain in the dark.
    ctx.fillStyle = 'rgba(150, 190, 200, 0.35)';
    for (let i = 0; i < 26; i++) {
      const x = box.x + ((i * 37 + t * 30) % box.w);
      const y = box.y + ((i * 53 + t * 140) % box.h);
      if (beam?.lit && Math.abs(wrap(Math.atan2(y - LAMP.y, x - LAMP.x) - beam.a)) < LIGHT.half) continue;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 3);
    }
    if (beam) {
      // The beam: warm, with bright edges; only a glow while it's coming.
      const a = beam.a;
      const fade = beam.lit ? 1 : beam.warn ? 0.35 + 0.25 * Math.sin(t * 18) : Math.max(0, 1 - beam.after / 0.3);
      ctx.globalAlpha = dim * fade;
      ctx.beginPath();
      ctx.moveTo(LAMP.x, LAMP.y);
      ctx.lineTo(...ray(a + LIGHT.half, 260));
      ctx.lineTo(...ray(a - LIGHT.half, 260));
      ctx.closePath();
      ctx.fillStyle = beam.lit ? 'rgba(255, 236, 170, 0.22)' : 'rgba(255, 236, 170, 0.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 220, 0.8)';
      ctx.lineWidth = 1;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(LAMP.x, LAMP.y);
        ctx.lineTo(...ray(a + side * LIGHT.half, 260));
        ctx.stroke();
      }
    }
    // Haddock's bell, tolling as each sweep comes round: a ring going out
    // from the top of the box.
    for (const s of SWEEPS) {
      const k = (t - (s.at - LIGHT.warn)) / 1.3;
      if (k < 0 || k > 1) continue;
      ctx.globalAlpha = dim * (1 - k) * 0.8;
      ctx.strokeStyle = '#ffe48a';
      ctx.beginPath();
      ctx.arc(LAMP.x, box.y, 6 + k * 90, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// The storm's rain, in the dark: it can't touch you in the beam, and in
// the beam it's only a ghost. (`born`: the act's time when it was made.)
class DarkDrop extends Shot {
  constructor({ born, ...rest }) {
    super({ art: 'corDrop', dmg: FINALE_DAMAGE, ...rest });
    this.born = born;
    this.drives = true;
  }

  edgeDistance(px, py) {
    if (inLight(px, py, this.born + this.age)) return Infinity;
    return super.edgeDistance(px, py);
  }

  draw(ctx) {
    if (!inLight(this.x, this.y, this.born + this.age)) return super.draw(ctx);
    ctx.save();
    ctx.globalAlpha = 0.3;
    super.draw(ctx);
    ctx.restore();
  }
}

// A drowned boat. In the lighthouse's beam it can't touch you: it only
// hurts in the dark.
class DrownedBoat extends Shot {
  constructor({ born, flip = false, ...rest }) {
    super({ art: 'corDrowned', dmg: FINALE_DAMAGE, ...rest });
    this.born = born;
    this.flip = flip;
    this.drives = true;
  }

  edgeDistance(px, py) {
    if (inLight(px, py, this.born + this.age)) return Infinity;
    return super.edgeDistance(px, py);
  }

  draw(ctx) {
    const frames = this.art.frames;
    const frame = frames[Math.floor(this.age / this.art.frameSeconds) % frames.length];
    let alpha = 1;
    // Coming up: blinking, a little low, bubbles round it.
    let sink = 0;
    if (this.age < this.warn) {
      alpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.65;
      sink = 3 * (1 - this.age / this.warn);
    }
    const over = this.age - this.warn - this.life;
    if (over > 0) {
      alpha = Math.max(0, 1 - over / 0.25);
      sink = over * 10;
    }
    // In the light, only a ghost of it.
    if (inLight(this.x, this.y, this.born + this.age)) alpha *= 0.4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(this.x), Math.round(this.y + sink));
    if (this.flip) ctx.scale(-1, 1);
    ctx.drawImage(frame, -Math.round(frame.width / 2), -Math.round(frame.height / 2));
    ctx.restore();
    if (this.age < this.warn) {
      ctx.save();
      ctx.fillStyle = 'rgba(216, 246, 255, 0.7)';
      for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(this.x - 5 + i * 5), Math.round(this.y + 4 - ((this.age * 20 + i * 3) % 8)), 1, 1);
      ctx.restore();
    }
  }
}

// --- Act 3: THE SPELL ------------------------------------------------------

// One circle of the spell, chalked on the floor with sea-glyphs round it.
// The chalk brightens as it comes (`warn`); then lightning strikes into it
// and it burns (all of it, for `burn`), and a ring of foam goes out from its
// rim (`reach` further, over `foam`).
class SpellCircle {
  constructor({ box, x, y, warn, seed, reach = CIRCLE.reach }) {
    Object.assign(this, { box, x, y, warn });
    this.r = CIRCLE.r;
    this.reach = reach;
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = false;
    this.drives = true;
    this.turn = seed * 2.1;
    // The bolt's path, from the top of the box down into the circle.
    this.bolt = [];
    const top = box.y - 2;
    for (let i = 0; i <= 6; i++) {
      const k = i / 6;
      const wiggle = i === 0 || i === 6 ? 0 : Math.sin(seed * 9.7 + i * 2.3) * 5;
      this.bolt.push({ x: x + wiggle + (seed % 2 ? 1 : -1) * (1 - k) * 8, y: top + (y - top) * k });
    }
  }

  ring(t) {
    return this.r + this.reach * Math.min(1, t / CIRCLE.foam);
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + CIRCLE.foam + 0.35;
  }

  edgeDistance(px, py) {
    const t = this.age - this.warn;
    if (t < 0 || t >= CIRCLE.foam) return Infinity;
    const d = Math.hypot(px - this.x, py - this.y);
    let best = Math.abs(d - this.ring(t)) - 2.5;
    if (t < CIRCLE.burn) best = Math.min(best, d - this.r);
    // The bolt down into it, for a moment (its path flickers first).
    if (t < CIRCLE.bolt) {
      for (let i = 0; i + 1 < this.bolt.length; i++) {
        const a = this.bolt[i];
        const b = this.bolt[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const k = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)));
        best = Math.min(best, Math.hypot(px - (a.x + dx * k), py - (a.y + dy * k)) - 1.5);
      }
    }
    return best;
  }

  draw(ctx) {
    const t = this.age - this.warn;
    ctx.save();
    if (t < 0) {
      // The chalk, brighter as it comes; blinking at the end.
      const k = this.age / this.warn;
      const last = this.age > this.warn - 0.4;
      ctx.globalAlpha = last ? (Math.floor(this.age * 12) % 2 ? 0.55 : 1) : 0.3 + 0.45 * k;
      ctx.strokeStyle = last ? '#bff4ff' : '#e8f6f0';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r - 5, 0, TAU);
      ctx.stroke();
      // The bolt's path, flickering, just before it strikes.
      if (this.age > this.warn - 0.5) {
        ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.3 : 0.75;
        ctx.fillStyle = '#fff2a0';
        for (let i = 0; i + 1 < this.bolt.length; i++) {
          const a = this.bolt[i];
          const b = this.bolt[i + 1];
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          for (let d = 0; d < len; d += 3) ctx.fillRect(Math.round(a.x + ((b.x - a.x) * d) / len), Math.round(a.y + ((b.y - a.y) * d) / len), 1, 1);
        }
        ctx.globalAlpha = last ? (Math.floor(this.age * 12) % 2 ? 0.55 : 1) : 0.3 + 0.45 * k;
      }
      const g = glyphs();
      for (let i = 0; i < 4; i++) {
        const a = this.turn + (i * TAU) / 4 + this.age * 0.4;
        const frame = g[i];
        ctx.drawImage(frame, Math.round(this.x + Math.cos(a) * (this.r - 2.5) - 3.5), Math.round(this.y + Math.sin(a) * (this.r - 2.5) - 3.5));
      }
      ctx.restore();
      return;
    }
    // Lit: the bolt, the burning circle, and the foam ring going out.
    if (t < CIRCLE.bolt + 0.05) {
      ctx.strokeStyle = '#fff8d0';
      ctx.shadowColor = '#fff6a0';
      ctx.shadowBlur = 6;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.bolt[0].x, this.bolt[0].y);
      for (const p of this.bolt.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    if (t < CIRCLE.burn + 0.15) {
      ctx.globalAlpha = t < CIRCLE.burn ? 0.75 : Math.max(0, 0.75 * (1 - (t - CIRCLE.burn) / 0.15));
      ctx.fillStyle = '#c8f4ff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r * 0.45, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = t < CIRCLE.foam ? 1 : Math.max(0, 1 - (t - CIRCLE.foam) / 0.35);
    const R = this.ring(t);
    const foam = look('corFoam');
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = this.turn + (i * TAU) / n;
      const frame = foam[(i + Math.floor(t / 0.12)) % foam.length];
      ctx.drawImage(frame, Math.round(this.x + Math.cos(a) * R - frame.width / 2), Math.round(this.y + Math.sin(a) * R - frame.height / 2));
    }
    ctx.restore();
  }
}

// The great wave: the whole height of the box, coming in from his side and
// on across to the far wall. Twice it hangs still (`legs`: moving, hanging,
// moving, hanging, moving): while it hangs it can't hurt, and you can go
// through it. Its crest flashes just before it hangs.
class GreatWave {
  constructor({ box, seed }) {
    this.box = box;
    this.warn = WAVE.warn;
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = false;
    this.drives = true;
    this.junk = [];
    for (let i = 0; i < 9; i++) this.junk.push({ art: ['corPlank', 'corShell', 'corBoat'][i % 3], y: ((i * 0.37 + seed) % 1), x: 5 + ((i * 7) % 15) });
  }

  // Where its front (left edge) is, and whether it's hanging, at `age`.
  state(age = this.age) {
    let t = age - this.warn;
    let x = this.box.x + this.box.w;
    if (t < 0) return { x, hanging: false, tell: false };
    for (let i = 0; i < WAVE.legs.length; i++) {
      const leg = WAVE.legs[i];
      const hang = i % 2 === 1;
      if (t < leg) {
        if (hang) return { x, hanging: true, tell: false };
        // (The flash before the next hang.)
        const tell = i + 1 < WAVE.legs.length && leg - t < WAVE.tell;
        return { x: x - WAVE.speed * t, hanging: false, tell };
      }
      if (!hang) x -= WAVE.speed * leg;
      t -= leg;
    }
    return { x, hanging: false, tell: false };
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + WAVE.legs.reduce((a, b) => a + b, 0) + 0.3;
  }

  edgeDistance(px) {
    if (this.age < this.warn) return Infinity;
    const { x, hanging } = this.state();
    if (hanging) return Infinity;
    if (px < x) return x - px;
    if (px > x + WAVE.thick) return px - x - WAVE.thick;
    return -1;
  }

  draw(ctx) {
    const box = this.box;
    const t = this.age;
    ctx.save();
    if (t < this.warn) {
      // Rearing up behind him: the right edge of the box darkening, and
      // where its front will come, dotted.
      const k = t / this.warn;
      ctx.globalAlpha = Math.floor(t * 10) % 2 ? 0.45 : 0.8;
      ctx.fillStyle = '#0f4258';
      ctx.fillRect(box.x + box.w - Math.round(4 + 6 * k), box.y, Math.round(4 + 6 * k), box.h);
      ctx.fillStyle = '#e8fbff';
      for (let y = box.y; y < box.y + box.h; y += 4) ctx.fillRect(box.x + box.w - Math.round(5 + 6 * k), y, 1, 2);
      ctx.restore();
      return;
    }
    const { x, hanging, tell } = this.state();
    const over = Math.max(0, t - this.warn - WAVE.legs.reduce((a, b) => a + b, 0) + 0.6);
    ctx.globalAlpha = (hanging ? 0.45 : 1) * Math.max(0, 1 - over / 0.9);
    // The body: deep water, with streaks running back from the front.
    ctx.fillStyle = hanging ? '#5aa8c0' : '#0f4258';
    ctx.fillRect(Math.round(x), box.y, WAVE.thick, box.h);
    ctx.fillStyle = 'rgba(80, 170, 190, 0.6)';
    for (let y = box.y + 2; y < box.y + box.h; y += 4) {
      const len = 6 + ((y * 5) % 9);
      ctx.fillRect(Math.round(x + 4 + Math.sin(y * 0.5 + t * 7) * 2), y, len, 1);
    }
    for (const j of this.junk) {
      const frame = look(j.art)[0];
      ctx.drawImage(frame, Math.round(x + j.x - frame.width / 2), Math.round(box.y + 6 + j.y * (box.h - 12) + Math.sin(t * 4 + j.x) * 2 - frame.height / 2));
    }
    // The curling crest along its front: white, and gold as it's about to hang.
    ctx.fillStyle = tell ? '#fff2a0' : '#e8fbff';
    for (let y = box.y; y < box.y + box.h; y += 2) {
      const curl = Math.sin(y * 0.3 + t * 9) * 1.5;
      ctx.fillRect(Math.round(x + curl) - 1, y, 3, 2);
    }
    // Its back edge, foam trailing.
    ctx.fillStyle = 'rgba(216, 246, 255, 0.7)';
    for (let y = box.y + 1; y < box.y + box.h; y += 3) ctx.fillRect(Math.round(x + WAVE.thick - 1 + Math.sin(y + t * 5)), y, 1, 1);
    if (hanging) {
      // Hanging still: see-through, its front and back drawn in dashes.
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#ffffff';
      for (let y = box.y; y < box.y + box.h; y += 5) {
        ctx.fillRect(Math.round(x), y, 1, 2);
        ctx.fillRect(Math.round(x + WAVE.thick - 1), y, 1, 2);
      }
    }
    ctx.restore();
  }
}

// A bolt of lightning straight down the box at `x`: its path flickers,
// dotted, for `warn`; then it strikes, for a moment. (The last wave.)
class Strike {
  constructor({ box, x, warn, life = 0.2, seed }) {
    Object.assign(this, { box, x, warn, life });
    this.age = 0;
    this.dmg = FINALE_DAMAGE;
    this.grazed = false;
    this.drives = true;
    this.path = [];
    for (let i = 0; i <= 8; i++) this.path.push({ x: x + (i === 0 || i === 8 ? 0 : Math.sin(seed * 7.1 + i * 2.7) * 2.5), y: box.y - 2 + ((box.h + 4) * i) / 8 });
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= this.warn + this.life + 0.25;
  }

  edgeDistance(px) {
    if (this.age < this.warn || this.age >= this.warn + this.life) return Infinity;
    return Math.abs(px - this.x) - 3.5;
  }

  draw(ctx) {
    ctx.save();
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(this.path[0].x, this.path[0].y);
      for (const p of this.path.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    if (this.age < this.warn) {
      ctx.globalAlpha = Math.floor(this.age * 10) % 2 ? 0.35 : 0.8;
      ctx.strokeStyle = '#fff2a0';
      ctx.setLineDash([2, 2]);
      path();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffe48a';
      ctx.fillRect(Math.round(this.x) - 2, this.box.y + this.box.h - 2, 5, 2);
    } else {
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, this.age - this.warn - this.life) / 0.25);
      ctx.shadowColor = '#fff6a0';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = '#fff8d0';
      ctx.lineWidth = 4;
      path();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      path();
    }
    ctx.restore();
  }
}

// --- THE STAIR -------------------------------------------------------------

// The stair round the tower, as a plain function of the act's time `t`, so
// the SHADOW's mover (and the dodging bot) can read where every step will
// be. Step `i` is at angle i * dTheta round the tower and i * dH up it; the
// tower turns (`omega`), and the view climbs (`camSpeed`).
const towerTurn = (t) => TOWER.omega * t;
const towerCam = (t) => TOWER.camSpeed * Math.max(0, t - TOWER.camFrom);
const STEPS = 22;
function stepAt(i, t) {
  const phi = i * TOWER.dTheta - towerTurn(t);
  const c = Math.cos(phi);
  return { id: i, x: TOWER.cx + TOWER.R * Math.sin(phi), y: TOWER.ground - i * TOWER.dH + towerCam(t), w: TOWER.stepW, solid: c > TOWER.front, c, phi };
}
// The gallery floor you start on (sinking into the sea as the stair gets
// going), and the lamp room's floor at the top.
const TOP_STEP = Math.ceil((TOWER.omega * TOWER.topFrom + 1.27) / TOWER.dTheta) + 1;
function floorAt(id, t) {
  if (id === 'gallery') {
    const sink = Math.max(0, t - TOWER.floorTill + 0.8) * 30;
    return { id, x: WIDE.x + WIDE.w / 2, y: TOWER.ground + 17 + sink, w: WIDE.w, solid: t < TOWER.floorTill };
  }
  return { id, x: TOWER.cx, y: TOWER.ground - TOP_STEP * TOWER.dH + towerCam(t), w: 190, solid: t >= TOWER.topFrom };
}
function standOn(t) {
  const list = [floorAt('gallery', t), floorAt('lamp', t)];
  for (let i = 0; i < STEPS; i++) list.push(stepAt(i, t));
  return list;
}
const findStand = (id, t) => (typeof id === 'number' ? stepAt(id, t) : floorAt(id, t));

// The SHADOW on the stair (soul.mover while it lasts): heavy, it falls, runs
// left and right, and jumps while UP is held and it's standing; it rides the
// step it's on round the turning tower, and falls when that step goes round
// the back. Into the sea, and it's thrown back up out of it. `t` is the
// act's time (lastSpell keeps it); a state is { x, y, vy, on, t }.
class Climb {
  constructor() {
    this.t = 0;
  }

  stateFor(soul) {
    return { x: soul.x, y: soul.y, vy: soul.climb?.vy ?? 0, on: soul.climb?.on ?? null, t: this.t };
  }

  simState(soul) {
    return this.stateFor(soul);
  }

  advance(st, dir, focus, dt, box) {
    const t0 = st.t;
    st.t += dt;
    st.x += dir[0] * TOWER.speed * dt;
    const up = dir[1] < -0.3;
    const room = (p, x) => x >= p.x - p.w / 2 - 2 && x <= p.x + p.w / 2 + 2;
    // Riding a step round.
    // (The sea surging up over the step you're on lifts you off it.)
    if (st.on !== null && st.y > seaAt(st.t) + 1) st.on = null;
    if (st.on !== null) {
      const was = findStand(st.on, t0);
      const now = findStand(st.on, st.t);
      st.x += now.x - was.x;
      if (!now.solid || !room(now, st.x)) st.on = null;
      else {
        st.y = now.y - SOUL_INSET;
        st.vy = 0;
      }
    }
    if (st.on !== null && up) {
      st.vy = -TOWER.jump;
      st.on = null;
    }
    if (st.on === null) {
      if (!up && st.vy < -TOWER.jump * TOWER.shortHop) st.vy = -TOWER.jump * TOWER.shortHop;
      const was = st.y;
      st.vy += TOWER.gravity * dt;
      st.y += st.vy * dt;
      if (st.vy >= 0) {
        for (const p of standOn(st.t)) {
          if (!p.solid || !room(p, st.x)) continue;
          const before = findStand(p.id, t0);
          if (was <= before.y - SOUL_INSET + 1.5 && st.y >= p.y - SOUL_INSET) {
            st.on = p.id;
            st.y = p.y - SOUL_INSET;
            st.vy = 0;
            break;
          }
        }
      }
      // Into the sea: thrown back up out of it (and it hurts: TowerSea).
      if (st.y > seaAt(st.t) + 1) st.vy = -TOWER.thrown;
    }
    st.x = Math.min(Math.max(st.x, box.x + SOUL_INSET), box.x + box.w - SOUL_INSET);
    if (st.y < box.y + SOUL_INSET) {
      st.y = box.y + SOUL_INSET;
      st.vy = Math.max(0, st.vy);
    }
    st.y = Math.min(st.y, box.y + box.h - SOUL_INSET);
    return st;
  }

  update(soul, dt, input, box) {
    soul.focused = false;
    const ax = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const ay = input.isDown('up') || input.isDown('jump') ? -1 : 0;
    const st = this.stateFor(soul);
    this.advance(st, [ax, ay], false, dt, box);
    soul.x = st.x;
    soul.y = st.y;
    soul.climb = { vy: st.vy, on: st.on };
  }
}

// The tower and its stair, drawn under everything (harmless): black brick
// with slit windows and lamp niches, turning; the steps round it, the far
// ones dim behind; the lamp room's floor at the top; and the sea climbing
// it at the bottom. `age` is the act's time.
class Tower extends Deco {
  constructor({ box }) {
    super({ life: TOWER.seconds + 0.6, paint: () => {} });
    this.box = box;
  }

  draw(ctx) {
    const t = Math.min(this.age, TOWER.seconds);
    const box = this.box;
    const fade = Math.min(1, this.age / 0.5) * Math.min(1, Math.max(0, (this.life - this.age) / 0.6));
    const rot = towerTurn(t);
    const cam = towerCam(t);
    const body = TOWER.R - 12;
    ctx.save();
    ctx.globalAlpha = fade;
    const steps = [];
    for (let i = 0; i < STEPS; i++) steps.push(stepAt(i, t));
    const drawStep = (s) => {
      const w = Math.round(TOWER.stepW * (0.55 + 0.45 * Math.max(0, s.c)));
      const x = Math.round(s.x - w / 2);
      const y = Math.round(s.y);
      if (y < box.y - 8 || y > box.y + box.h + 8) return;
      const dim = s.c < TOWER.front;
      ctx.fillStyle = dim ? '#2a2420' : '#8a6a48';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = dim ? '#3a3028' : '#c49c70';
      ctx.fillRect(x, y, w, 1);
      ctx.fillStyle = dim ? '#1a1410' : '#5a4030';
      ctx.fillRect(x + 2, y + 4, w - 4, 2);
      if (!dim) {
        // Its iron bracket into the wall.
        ctx.fillStyle = '#3a4048';
        ctx.fillRect(Math.round(s.x - Math.sin(s.phi) * 6) - 1, y + 4, 2, 5);
      }
    };
    // The steps round the back first, then the tower over them.
    for (const s of steps) if (s.c <= 0) drawStep(s);
    const g = ctx.createLinearGradient(TOWER.cx - body, 0, TOWER.cx + body, 0);
    g.addColorStop(0, '#0e1014');
    g.addColorStop(0.35, '#2a2e36');
    g.addColorStop(0.6, '#22262c');
    g.addColorStop(1, '#08090c');
    ctx.fillStyle = g;
    ctx.fillRect(TOWER.cx - body, box.y, body * 2, box.h);
    // Courses of brick going down as you climb, and joints turning round.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    for (let y = box.y + ((cam * 1) % 8); y < box.y + box.h; y += 8) ctx.fillRect(TOWER.cx - body, Math.round(y), body * 2, 1);
    for (let j = 0; j < 24; j++) {
      const a = (j * TAU) / 24 - rot;
      if (Math.cos(a) < 0.05) continue;
      const x = Math.round(TOWER.cx + body * Math.sin(a));
      for (let y = box.y + ((cam + j * 4) % 16); y < box.y + box.h; y += 16) ctx.fillRect(x, Math.round(y), 1, 8);
    }
    // Slit windows and lamp niches, round the tower and up it.
    for (let k = 0; k < 9; k++) {
      const a = k * 2.1 - rot;
      if (Math.cos(a) < 0.25) continue;
      const x = TOWER.cx + body * 0.92 * Math.sin(a);
      const y = TOWER.ground - k * 46 - 20 + cam;
      if (y < box.y - 20 || y > box.y + box.h) continue;
      const w = Math.max(1, Math.round(3 * Math.cos(a)));
      if (k % 3 === 2) {
        ctx.fillStyle = '#ffd27a';
        ctx.fillRect(Math.round(x - w), Math.round(y), w * 2, 5);
        ctx.fillStyle = 'rgba(255, 210, 120, 0.18)';
        ctx.fillRect(Math.round(x - w - 4), Math.round(y - 3), w * 2 + 8, 11);
      } else {
        ctx.fillStyle = '#5a7884';
        ctx.fillRect(Math.round(x - w / 2), Math.round(y), Math.max(1, w), 10);
      }
    }
    // The lamp room's floor at the top, and its rail.
    const top = floorAt('lamp', t);
    if (top.y > box.y - 10) {
      ctx.globalAlpha = fade * (top.solid ? 1 : 0.5);
      ctx.fillStyle = '#6a5a48';
      ctx.fillRect(Math.round(top.x - top.w / 2), Math.round(top.y), top.w, 5);
      ctx.fillStyle = '#c4a878';
      ctx.fillRect(Math.round(top.x - top.w / 2), Math.round(top.y), top.w, 1);
      ctx.fillStyle = '#3a4048';
      for (let x = top.x - top.w / 2; x <= top.x + top.w / 2; x += 10) ctx.fillRect(Math.round(x), Math.round(top.y) - 9, 1, 9);
      ctx.fillRect(Math.round(top.x - top.w / 2), Math.round(top.y) - 9, top.w, 1);
      ctx.globalAlpha = fade;
    }
    // The steps at the front, over the tower.
    for (const s of steps) if (s.c > 0) drawStep(s);
    // The gallery floor you start on, sinking.
    const gal = floorAt('gallery', t);
    if (gal.y < box.y + box.h) {
      ctx.fillStyle = '#4a4038';
      ctx.fillRect(box.x, Math.round(gal.y), box.w, 6);
      ctx.fillStyle = '#8a7a64';
      ctx.fillRect(box.x, Math.round(gal.y), box.w, 1);
    }
    // The sea, climbing the tower: white along its top.
    const level = seaAt(t);
    const surface = (x) => level + Math.sin(x * 0.08 + this.age * 4) * 1.5;
    // A surge coming: how high it'll reach, in dashed foam, blinking.
    if (surgeWarning(t) !== null) {
      ctx.globalAlpha = fade * (Math.floor(this.age * 10) % 2 ? 0.45 : 0.9);
      ctx.fillStyle = '#bff4ff';
      const y = Math.round(TOWER.sea - TOWER.surge);
      for (let x = box.x; x < box.x + box.w; x += 6) ctx.fillRect(x, y, 3, 1);
      ctx.globalAlpha = fade;
    }
    ctx.fillStyle = 'rgba(15, 66, 88, 0.92)';
    ctx.beginPath();
    ctx.moveTo(box.x, box.y + box.h);
    for (let x = box.x; x <= box.x + box.w; x += 4) ctx.lineTo(x, surface(x));
    ctx.lineTo(box.x + box.w, box.y + box.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8fbff';
    for (let x = box.x; x <= box.x + box.w; x += 2) ctx.fillRect(x, Math.round(surface(x)) - 1, 2, 2);
    ctx.restore();
  }
}

// The sea at the foot of the stair: it hurts to fall in (and throws you back
// up: Climb).
class TowerSea {
  constructor() {
    this.age = 0;
    this.dmg = SEA_DAMAGE;
    this.grazed = false;
    this.drives = true;
  }

  update(dt) {
    this.age += dt;
  }

  isGone() {
    return this.age >= TOWER.seconds;
  }

  edgeDistance(px, py) {
    return seaAt(this.age) + 2 - py;
  }

  draw() {}
}

// When the last wave's front reaches the far wall, in its own age.
function waveBreaks() {
  const probe = new GreatWave({ box: WIDE, seed: 0 });
  for (let a = 0; a < 30; a += 0.01) if (probe.state(a).x <= WIDE.x) return a;
  return 30;
}

// --- The finale --------------------------------------------------------------

export function lastSpell(box, density, { rand }) {
  const CRASH = A3 + WAVE.at + waveBreaks();
  const END = CRASH + SPENT;
  let real = 0;
  let home = null;
  let crash = 0;
  const walls = [];
  const lanes = [];
  const across = [];
  const tolled = new Set();
  let light = null;
  let nextRiser = Infinity;
  let row = 0;
  let glyph = 0;
  let wave = null;
  let nextStrike = 0;
  let tower = null;
  const seed = rand(0, 10);
  const clampTo = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
  // A spot for the calm lane: between `near` and `far` from where you are
  // along the axis, inside [lo, hi].
  const laneFrom = (at, lo, hi, near, far) => {
    let pick = clampTo(at + (Math.random() < 0.5 ? -1 : 1) * rand(near, far), lo, hi);
    for (let tries = 0; tries < 12; tries++) {
      const c = rand(lo, hi);
      const d = Math.abs(c - at);
      if (d >= near && d <= far) { pick = c; break; }
    }
    return pick;
  };
  // The music: stopped dead, then crashing back in at its biggest part;
  // stopped again as the storm breaks, and back, quiet, at the end.
  const tunes = [
    [0, null], [SLAM, 'F'], [TOWER_AT, 'W'], [A3 + WAVE.at, 'F'], [CRASH, null], [END - 0.35, 'H'],
  ];
  let tune = 0;
  // What the stage reads (corrieStage.js: `tear.corrie`). Its cues are
  // steps like a phase change's: flashes, strikes, shakes, bursts.
  const words = (key) => textFile('enemies/corrie.txt')[key]?.[0] ?? null;
  const fin = {
    t: 0, dark: 0, loom: 1, sea: 0, shake: 0, say: null, sayAt: 0,
    cues: [
      // (draft) His stinger in the silence: lightning, a drowned bell, the sea standing up (finaleSounds.js).
      { at: 0.05, shake: 0.3, sfx: 'stingCorrie' },
      { at: SLAM, bolt: 1, tint: '240, 255, 240', alpha: 0.9, fade: 0.9, shake: 1, burst: 'storm', sfx: ['thunderclap', 'tideRush'] },
      { at: A1 + 9.6, burst: 'geyser', shake: 0.5, sfx: 'splash' },
      { at: A1 + 12.6, bolt: 0.7, tint: '120, 255, 170', alpha: 0.35, fade: 0.5, shake: 0.7, sfx: 'thunderclap' },
      { at: TOWER_AT, bolt: 1, tint: '220, 240, 255', alpha: 0.6, fade: 0.7, shake: 0.9, burst: 'drain', sfx: ['thunderclap', 'crumble'] },
      { at: TOWER_AT + 8, bolt: 0.7, tint: '120, 255, 170', alpha: 0.3, fade: 0.4, shake: 0.4, sfx: 'thunderclap' },
      { at: A2 + 0.6, tint: '255, 240, 190', alpha: 0.45, fade: 0.8, burst: 'light', sfx: 'flare' },
      { at: A3 - 0.1, bolt: 0.8, tint: '120, 255, 170', alpha: 0.4, fade: 0.5, shake: 0.5, burst: 'storm', sfx: 'thunderclap' },
      { at: A3 + WAVE.at, shake: 0.7, burst: 'geyser', sfx: 'tideRush' },
      { at: A3 + WAVE.at + WAVE.warn, bolt: 0.9, tint: '200, 240, 255', alpha: 0.4, fade: 0.5, shake: 0.8, sfx: 'thunderclap' },
      // (draft) The last wave breaking: the drowned bell tolled deep in the silence after it ('boom' before).
      { at: CRASH, bolt: 1, tint: '255, 255, 255', alpha: 1, fade: 1.9, shake: 1.3, burst: 'storm', sfx: ['thunderclap', 'lastCorrie'] },
      { at: CRASH + 0.5, burst: 'drain', sfx: 'splashes' },
    ],
  };
  const stage = (real) => {
    const waveFrom = A3 + WAVE.at;
    fin.t = real;
    // The room's dark: in over the first second; out as the storm breaks.
    fin.dark = real < CRASH ? Math.min(1, real / 1.1) : Math.max(0, 1 - (real - CRASH) / 1.6);
    // Him: up over the box as he speaks; bigger still for the last wave;
    // after it, smaller than he was, spent, and back.
    if (real < CRASH) {
      const rise = 1 + 0.4 * ease(real / 1.6);
      const last = 0.2 * ease((real - waveFrom) / (CRASH - waveFrom));
      fin.loom = rise + last + 0.015 * Math.sin(real * 2.4);
    } else {
      const k = real - CRASH;
      fin.loom = k < 1.2 ? 1.6 + (0.9 - 1.6) * ease(k / 0.9) : 0.9 + 0.1 * ease((k - 1.6) / 1.2);
    }
    // The sea behind him: up as he rises, higher through the walls, lower
    // under the light, and right up behind the last wave; gone after.
    if (real < CRASH) {
      const base = real < TOWER_AT ? 0.35 + 0.2 * ease((real - A1) / 3) : real < A2 ? 0.55 + 0.3 * ease((real - TOWER_AT) / TOWER.seconds) : 0.85 - 0.5 * ease((real - A2) / 2);
      fin.sea = Math.min(1, Math.max(0, base * ease(real / 1.5) + 0.65 * ease((real - waveFrom) / WAVE.warn)));
    } else fin.sea = Math.max(0, 0.95 * (1 - ease((real - CRASH) / 1.4)));
    fin.shake = real > waveFrom && real < CRASH ? 1 : 0;
    // His words, in the silences.
    const said = real >= SAY[0] && real < SAY[1] ? 'finale foe' : real >= CRASH + 0.8 && real < END - 0.2 ? 'finale_spent foe' : null;
    if (said && fin.sayKey !== said) { fin.sayKey = said; fin.say = words(said); fin.sayAt = real; }
    if (!said) { fin.sayKey = null; fin.say = null; }
    box.tear = { corrie: fin };
  };
  return {
    duration: END,
    // (Grazing doesn't cut this turn short, as it does others: it always
    // plays in full, the last wave and the quiet after it too.)
    keepsTime: true,
    update: (dt, bullets, soul) => {
      real += dt / density;
      stage(real);
      while (tune < tunes.length && real >= tunes[tune][0]) {
        const [, from] = tunes[tune++];
        music.play(from ? 'corrieBattle' : null, null, from);
      }
      // The box tears open at the slam, and at the very end closes back.
      if (!home) home = { x: box.x, y: box.y, w: box.w, h: box.h };
      const open = real < SLAM ? 0 : real < SLAM + OPEN ? ease((real - SLAM) / OPEN) : real > END - 0.6 ? 1 - ease((real - END + 0.6) / 0.6) : 1;
      for (const key of ['x', 'y', 'w', 'h']) box[key] = home[key] + (WIDE[key] - home[key]) * open;
      // What the panel says, act by act.
      const hintAt = HINTS.find(([from, to]) => real >= from && real < to);
      if (hintAt) box.hint = hintAt[2];
      else delete box.hint;

      // ACT 1: STOP THE SEA.
      while (crash < CRASHES.length && real >= CRASHES[crash].at) {
        const c = CRASHES[crash++];
        if (c.axis === 'xy') {
          // All four walls at once: the calm eye, where the two lanes cross,
          // a little way from you.
          const pick = (at, lo, hi) => laneFrom(at, lo + c.half + 16, hi - c.half - 16, 30, 70);
          for (const axis of ['x', 'y']) {
            const X = axis === 'x';
            const lane = X ? pick(soul.x, WIDE.x, WIDE.x + WIDE.w) : pick(soul.y, WIDE.y, WIDE.y + WIDE.h);
            const wall = new SeaWall({ box: WIDE, axis, lane, warn: c.warn, close: c.close, hold: c.hold, recede: c.recede, seed: seed + crash + (X ? 0 : 7), half: c.half });
            wall.spray = c.spray;
            bullets.push(wall);
            walls.push(wall);
          }
          sfx('splash');
          continue;
        }
        const X = c.axis === 'x';
        const lo = (X ? WIDE.x : WIDE.y) + LANE_HALF + 14;
        const hi = (X ? WIDE.x + WIDE.w : WIDE.y + WIDE.h) - LANE_HALF - 14;
        const at = X ? soul.x : soul.y;
        let lane;
        let drift = 0;
        if (c.drift) {
          // (It drifts toward the middle, so start it off to one side.)
          lane = laneFrom(at, lo, hi - c.drift, 28, 60);
          const mid = (lo + hi) / 2;
          drift = lane < mid ? c.drift : -c.drift;
          if (drift < 0) lane = clampTo(lane, lo + c.drift, hi);
        } else {
          lane = laneFrom(at, lo, hi, X ? 40 : 28, X ? 110 : 64);
        }
        const wall = new SeaWall({ box: WIDE, axis: c.axis, lane, warn: c.warn, close: c.close, hold: c.hold, recede: c.recede, drift, seed: seed + crash });
        wall.spray = c.spray;
        bullets.push(wall);
        walls.push(wall);
        sfx('splash');
        // Shells tumbling down the lane while the walls stand (not in the
        // drifting ones): each on one side of it or the other.
        if (c.shell) {
          for (let t = c.at + c.warn + 0.4; t < c.at + c.warn + c.close + c.hold - 0.4; t += c.shell) lanes.push({ at: t, X, lane, side: Math.random() < 0.5 ? -1 : 1 });
        }
        // Wreckage thrown across it, from one wall to the other, in turn.
        let from = Math.random() < 0.5 ? -1 : 1;
        for (let t = c.at + c.warn + c.close - 0.15; t < c.at + c.warn + c.close + c.hold - 0.35; t += c.across) {
          across.push({ at: t, X, wall, from });
          from = -from;
        }
        across.sort((a, b) => a.at - b.at);
      }
      for (const wall of walls) {
        if (!wall.crashed && wall.age >= wall.warn + wall.close) {
          wall.crashed = true;
          sfx('tideRush');
        }
      }
      for (const wall of walls) {
        const held = wall.age - wall.warn - wall.close;
        if (held < 0 || held > wall.hold - 0.3 || real < (wall.nextSpray ?? 0)) continue;
        wall.nextSpray = real + wall.spray;
        const c = wall.middle();
        const from = Math.random() < 0.5 ? -1 : 1;
        const X = wall.axis === 'x';
        const along = X ? rand(WIDE.y + 3, WIDE.y + WIDE.h - 3) : rand(WIDE.x + 3, WIDE.x + WIDE.w - 3);
        const edge = c + from * (wall.half + 1);
        bullets.push(new Shot({ x: X ? edge : along, y: X ? along : edge, vx: X ? -from * SPRAY.speed : 0, vy: X ? 0 : -from * SPRAY.speed, warn: SPRAY.warn, life: (wall.half * 2 + 2) / SPRAY.speed, art: 'corDrop', dmg: FINALE_DAMAGE }));
      }
      while (across.length && real >= across[0].at) {
        const a = across.shift();
        const { wall, from } = a;
        const c = wall.middle();
        // Along your row (or column), give or take, from that wall's front.
        if (a.X) {
          const y = clampTo(soul.y + rand(-4, 4), WIDE.y + 5, WIDE.y + WIDE.h - 5);
          bullets.push(new Shot({ x: c + from * (LANE_HALF + 3), y, vx: -from * ACROSS.speed, warn: ACROSS.warn, life: 1.2, art: 'corBoat', dmg: FINALE_DAMAGE }));
        } else {
          const x = clampTo(soul.x + rand(-4, 4), WIDE.x + 5, WIDE.x + WIDE.w - 5);
          bullets.push(new Shot({ x, y: c + from * (LANE_HALF + 3), vy: -from * ACROSS.speed, warn: ACROSS.warn, life: 1.2, art: 'corPlank', dmg: FINALE_DAMAGE }));
        }
      }
      while (lanes.length && real >= lanes[0].at) {
        const l = lanes.shift();
        const off = l.lane + l.side * SHELL.side;
        bullets.push(l.X
          ? new Shot({ x: off, y: WIDE.y + 4, vy: SHELL.speed, warn: SHELL.warn, life: 2, art: 'corShell', dmg: FINALE_DAMAGE })
          : new Shot({ x: WIDE.x + WIDE.w - 4, y: off, vx: -SHELL.speed, warn: SHELL.warn, life: 2, art: 'corShell', dmg: FINALE_DAMAGE }));
      }

      // THE STAIR.
      const tt = real - TOWER_AT;
      if (!tower && tt >= 0) {
        tower = { climb: new Climb(), nextGlass: TOWER.glass[0], nextStrike: TOWER.strike[0] };
        const deco = new Tower({ box: WIDE });
        bullets.unshift(deco);
        bullets.push(new TowerSea());
        soul.mode = SOUL_MODES.heavy;
        soul.modeName = 'heavy';
        soul.modeFlash = 0.4;
        soul.climb = { vy: 0, on: null };
        soul.mover = tower.climb;
        sfx('crumble');
      }
      if (tower && !tower.done) {
        // (The mover moves the SHADOW after this, from the act's time less
        // this frame's step.)
        tower.climb.t = tt - dt / density;
        const k = Math.min(1, tt / TOWER.seconds);
        // The lamp's glass falling, pane after pane, near you; quicker as
        // you climb.
        if (tt >= tower.nextGlass && tt < TOWER.seconds - 1.2) {
          tower.nextGlass = tt + TOWER.glass[1] + (TOWER.glass[2] - TOWER.glass[1]) * k;
          const x = clampTo(soul.x + rand(-16, 16), WIDE.x + 12, WIDE.x + WIDE.w - 12);
          for (let j = -2; j <= 2; j++) bullets.push(new Shot({ x: x + j * 5, y: WIDE.y + 3, vx: j * 3, vy: 20, gravity: 70, warn: 0.6, life: 3, art: 'corGlass', dmg: FINALE_DAMAGE }));
        }
        // Lightning down past the stair, near you.
        if (tt >= tower.nextStrike && tt < TOWER.seconds - 1.2) {
          tower.nextStrike = tt + TOWER.strike[1] + (TOWER.strike[2] - TOWER.strike[1]) * k;
          bullets.push(new Strike({ box: WIDE, x: clampTo(soul.x + rand(-12, 12), WIDE.x + 4, WIDE.x + WIDE.w - 4), warn: 0.8, seed: real }));
          sfx('zap');
        }
        if (tt >= TOWER.seconds) {
          // The lamp room: the SHADOW is itself again.
          tower.done = true;
          soul.mover = null;
          soul.mode = SOUL_MODES.normal;
          soul.modeName = 'normal';
          soul.modeFlash = 0.4;
          soul.vy = 0;
          soul.climb = null;
        }
      }

      // THE LAST LIGHT.
      const t2 = real - A2;
      if (!light && real >= A2 - 0.4) {
        light = new LastLight({ box: WIDE, life: ACT2_END - A2 + 1.0 });
        // (Its age is the act's time, so it starts a little below 0.)
        light.age = real - A2;
        bullets.push(light);
      }
      for (const s of SWEEPS) {
        if (!tolled.has(s) && t2 >= s.at - LIGHT.warn) {
          tolled.add(s);
          sfx('toll');
          nextRiser = s.at + 0.4;
        }
      }
      // The drowned boats, coming up in the dark behind the beam.
      const beam = beamAt(t2);
      const sweep = beam?.sweep;
      if (beam?.lit && t2 >= nextRiser && t2 - sweep.at < sweep.sweep - 0.6) {
        nextRiser = t2 + sweep.every;
        for (let tries = 0; tries < 14; tries++) {
          const x = rand(WIDE.x + 7, WIDE.x + WIDE.w - 7);
          const y = rand(WIDE.y + 5, WIDE.y + WIDE.h - 5);
          // (Behind the beam: on the side it came from.)
          const off = wrap(Math.atan2(y - LAMP.y, x - LAMP.x) - beam.a) * beam.side;
          if (off < LIGHT.half + 0.01 || off > LIGHT.half + 0.38) continue;
          if (Math.hypot(x - soul.x, y - soul.y) < 14) continue;
          // (They sink again as the beam goes, so the dark between the
          // sweeps is the rows' alone.)
          bullets.push(new DrownedBoat({ x, y, vx: beam.side * 12, warn: LIGHT.rise, life: Math.min(1.5, sweep.at + sweep.sweep + 0.2 - t2 - LIGHT.rise), born: t2, flip: beam.side < 0, wobble: { amplitude: 1.2, frequency: 4 } }));
          break;
        }
      }
      // The rain, everywhere in the dark while the beam sweeps, and between.
      const raining = beam?.lit ? t2 - sweep.at < sweep.sweep - 0.4 : t2 >= DARK_AT && t2 < DARK_AT + LIGHT.dark - 0.3;
      if (light && raining && t2 >= (light.nextRain ?? 0)) {
        light.nextRain = t2 + (beam?.lit ? RAIN.every : RAIN.dark);
        bullets.push(new DarkDrop({ x: rand(WIDE.x - 10, WIDE.x + WIDE.w - 4), y: WIDE.y + 2, vx: RAIN.drift, vy: RAIN.speed, warn: RAIN.warn, life: 2, born: t2 }));
      }
      // In the dark between the sweeps: rows of them, in from his side,
      // each with one gap near you.
      while (row < ROWS.length && t2 >= ROWS[row]) {
        row++;
        const way = soul.y < WIDE.y + 24 ? 1 : soul.y > WIDE.y + WIDE.h - 24 ? -1 : Math.random() < 0.5 ? -1 : 1;
        const gap = clampTo(soul.y + way * rand(12, 26), WIDE.y + 12, WIDE.y + WIDE.h - 12);
        for (let y = WIDE.y + 3; y <= WIDE.y + WIDE.h - 2; y += ROW.step) {
          if (Math.abs(y - gap) < ROW.gapHalf) continue;
          bullets.push(new DrownedBoat({ x: WIDE.x + WIDE.w - 3, y, vx: -ROW.speed, warn: ROW.warn, life: 4.6, born: t2, flip: true }));
        }
        sfx('drownedBell');
      }

      // THE SPELL.
      const t3 = real - A3;
      while (glyph < GLYPHS.length && t3 >= GLYPHS[glyph].at) {
        const g = GLYPHS[glyph++];
        const pad = CIRCLE.r + 2;
        const spots = [{ x: clampTo(soul.x, WIDE.x + pad, WIDE.x + WIDE.w - pad), y: clampTo(soul.y, WIDE.y + pad, WIDE.y + WIDE.h - pad) }];
        if (g.ring) {
          // The whole spell: six round the middle, starting from the one
          // nearest you and going round, and the middle one last. (They
          // barely foam past their rims: it's the order they light in that
          // you read.)
          const mid = { x: WIDE.x + WIDE.w / 2, y: WIDE.y + WIDE.h / 2 };
          const start = Math.atan2(soul.y - mid.y, soul.x - mid.x);
          const way = Math.random() < 0.5 ? -1 : 1;
          spots.length = 0;
          const n = g.count ?? 6;
          for (let i = 0; i < n; i++) {
            const a = start + way * (i * TAU) / n;
            spots.push({ x: mid.x + Math.cos(a) * g.ring * 2.4, y: mid.y + Math.sin(a) * g.ring, reach: 4 });
          }
          spots.push({ ...mid, reach: 4 });
        }
        // (The rest round about you, first near, then anywhere.)
        for (let tries = 0; tries < 120 && spots.length < g.fires.length; tries++) {
          const p = { x: rand(WIDE.x + pad, WIDE.x + WIDE.w - pad), y: rand(WIDE.y + pad, WIDE.y + WIDE.h - pad) };
          if (tries < 60 && Math.hypot(p.x - soul.x, p.y - soul.y) > CIRCLE.near) continue;
          if (spots.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= CIRCLE.apart)) spots.push(p);
        }
        spots.forEach((p, i) => {
          bullets.push(new SpellCircle({ box: WIDE, x: p.x, y: p.y, warn: g.fires[i], seed: seed + i, reach: p.reach }));
        });
      }
      for (const b of bullets) {
        if (b instanceof SpellCircle && !b.lit && b.age >= b.warn) {
          b.lit = true;
          sfx('boom');
        }
      }

      // THE LAST WAVE.
      if (!wave && t3 >= WAVE.at) {
        wave = new GreatWave({ box: WIDE, seed: seed % 1 });
        bullets.push(wave);
      }
      if (wave && !wave.crashed) {
        const front = wave.state();
        const moving = wave.age >= wave.warn + 0.2 && !front.hanging && front.x > WIDE.x + 24;
        // Shells flung off its crest, on ahead along where you are.
        if (moving && real >= (wave.nextSpray ?? 0)) {
          wave.nextSpray = real + WAVE.spray;
          const y = clampTo(soul.y + rand(-3, 3), WIDE.y + 4, WIDE.y + WIDE.h - 4);
          for (const dy of [-10, 0, 10]) {
            if (y + dy < WIDE.y + 2 || y + dy > WIDE.y + WIDE.h - 2) continue;
            bullets.push(new Shot({ x: front.x - 4 - WAVE.speed * WAVE.sprayWarn, y: y + dy, vx: -WAVE.spraySpeed, warn: WAVE.sprayWarn, life: 2.2, art: 'corShell', dmg: FINALE_DAMAGE }));
          }
        }
        // Lightning down ahead of it, near you (never in the wave itself).
        if (wave.age >= wave.warn && real >= nextStrike) {
          nextStrike = real + WAVE.strike;
          const x = soul.x + rand(-9, 9);
          if (x < front.x - 14 && x > WIDE.x + 3) bullets.push(new Strike({ box: WIDE, x, warn: WAVE.strikeWarn, seed: real }));
        }
        if (front.hanging && !wave.hung) sfx('splashes');
        wave.hung = front.hanging;
        if (front.x <= WIDE.x) {
          wave.crashed = true;
          for (let j = 0; j < 10; j++) bullets.push(new Shot({ x: WIDE.x + 3, y: WIDE.y + 8 + j * 11, vx: rand(10, 40), vy: rand(-25, 25), life: 0.9, art: 'corFoam', harmless: true }));
        }
      }
      // And when it's all gone quiet: one of his paper boats, the kind
      // Haddock taught him to fold, drifting across the calm. (Harmless.)
      if (wave?.crashed && !wave.boat && real >= CRASH + 1.2) {
        wave.boat = true;
        bullets.push(new Shot({ x: WIDE.x + WIDE.w + 6, y: WIDE.y + WIDE.h * 0.62, vx: -20, life: 6, art: 'corBoat', harmless: true, wobble: { amplitude: 1.5, frequency: 2.2 } }));
      }
    },
  };
}
