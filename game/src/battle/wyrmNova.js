import { textFile } from '../engine/textLoader.js';
import { makeSprite } from '../engine/sprite.js';
import { music, sfx } from '../audio/music.js';
import { flashScale } from '../state/settings.js';
import { PLAYER_SPRITES, PLAYER_PALETTE } from '../data/art/player.js';
import { wyrmArt } from './wyrmArt.js';
import { drawText, textWidth } from '../ui/text.js';

// THE LAST BLOW (draft, 5 Dec 2026): the end of the Cinderwyrm's fight, from the
// moment you stand on its breastbone to the fight being over. wyrmStage.js hands
// the whole screen to this while it plays: the panel goes, black bars close in
// top and bottom, and there is a camera (it pushes in, punches, shakes, pulls out).
//
// Patrick, 5 Dec: the old one "sucks and doesn't have any emotional pressure or
// amazingness... a power point presentation with just floating pngs of the dudes
// and just a star like ms paint". And: "it needs to be cool." So:
//
//   1. THE CAGE (HOLD Z). The hero from behind, a hand on the ribs each side,
//      heaving. They crack a third at a time: the picture stops dead for a
//      moment and flips to its negative, the camera punches in, the fire pours
//      out round him. Bramble has the rope's end, Ves her umbrella up against
//      the heat. Then he steps over the breastbone and walks into the fire.
//   2. INSIDE (MASH Z). A wall of flame goes up the screen and we are in its
//      chest: ribs going by like a hall of pillars, its fire a great heart
//      ahead, all of it blowing back at him. He leans into it with Nova's light
//      held out in front, and the light pushes the fire back in a ring.
//      Half way THE FIRE CLOSES IN: the flames come down from above and up from
//      below, the light gutters to a spark, he is driven down onto one knee and
//      your mashing does almost nothing. Then the rope goes tight: Bramble,
//      across the bottom of the screen, hauling. Then the wind: Ves, across the
//      top. He gets up. The second half the light is winning.
//   3. NOVA. At its heart everything stops: the fire hangs in the air, the
//      colour goes, no sound but his own heart, twice. He draws the light back
//      to one point. A held breath. Then the song's great hit: four flat cards
//      (black on white, white on black), and we are outside again, wide, the
//      light blowing out between every rib, the dragon black against it, its
//      own fire thrown off it; then out of its eyes and mouth; then the white
//      takes the whole screen, bars and all.
//   4. AFTER. The white goes slowly. Its fire is out. Pale motes come down like
//      snow. He is on one knee in front of it. Bramble runs up; Ves walks; she
//      puts his smoking scarf out with her umbrella. He gets up. Dark.
//
// None of it can be failed: holding and mashing only make it quicker.
// The hero never speaks. Ves's and Bramble's lines are in
// text/enemies/cinderwyrm.txt ([last_blow: ...] and [last_blow_after: ...]).
// The song is not touched: its 'nova' coda starts on the hit, and its solo
// violin comes in (two bars on) just as the white is whole.

// NOVA's own clock, from the moment the push is done.
export const NOVA = (() => {
  const STOP = 1.5; // the held breath
  const CARDS = 0.2; // the four flat cards
  return { STOP, CARDS, BURST: STOP + CARDS, EYES: STOP + 1.15, WHITE: STOP + 1.8, FULL: STOP + 2.8, FADE: STOP + 4.4, AFTER: STOP + 5.8, BRAM: STOP + 6.6, VES: STOP + 8.5, SWAT: STOP + 10.0, RISE: STOP + 11.1, OUT: STOP + 12.3, END: STOP + 13.3 };
})();
// The fire closing in, half way through the push (seconds from when it starts).
const WALL_AT = 0.5;
const WALL = { DOWN: 1.0, BRAM: 1.25, VES: 2.15, RISE: 3.25, END: 3.6 };
// The cage: held, it takes this long; not held at all, this long.
const RIP_SECONDS = 2.6;
const RIP_SLOW = 7;
// With nobody pressing, the push takes this long; each press of Z takes this much off it.
// (5 Dec, Patrick: "much more mashing to really sell it") 7 s / 0.045 (about 22 presses) -> 45 s / 0.011:
// about 90 presses, some 11-12 s of hard mashing. It still gets there on its own, slowly, so it can't be failed.
const PUSH_SECONDS = 45;
const PUSH_PRESS = 0.011;
// From the cage giving way to being inside.
const WALK_IN = 1.15;

const W = 320;
const H = 164;
const BAR = 38;
const CHEST = { x: 160, y: 112 };
const CAGE_AT = { x: 160, y: 132 };
const ROPE_AT = { x: 96, y: 160 };
const HEART = { x: 272, y: 74 };
const AFTER_AT = { hero: { x: 158, y: 154 }, bramble: { x: 102, y: 160 }, vesper: { x: 130, y: 151 } };

const EMBER = ['#8a2a0c', '#de5a16', '#ffae3c', '#fff0b4'];
const INK = '#05030a';
const ICE = '#bfe8ff';

const clamp01 = (u) => Math.min(1, Math.max(0, u));
const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
const easeOut = (u) => 1 - (1 - clamp01(u)) ** 3;
const easeIn = (u) => clamp01(u) ** 2;
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (i) => { const n = Math.sin(i * 127.1) * 43758.5453; return n - Math.floor(n); };
const g2 = (v) => Math.round(v / 2) * 2;
const flashy = () => flashScale() >= 0.99;

// ---------- what happens ----------

export function updateDive(battle, st, dt, input, { jolt, megaCue }) {
  const foe = battle.phased;
  if (!st.dive) {
    // (Anyone knocked down gets up for this, on their last legs. And the rope is put away.)
    for (const member of battle.party) if (member.hp <= 0) member.hp = 1;
    if (st.roped) battle.giveAbility(null);
    const friend = (id) => battle.party.find((m) => m.id === id && !m.hurt) ?? null;
    const d = { t: 0, ft: 0, q: 0, third: 0, idle: 0, holding: false, ripped: false, inAt: Infinity, p: 0, pv: 0, leg: 0, wallT: 0, nova: -1, done: {}, open: 0, openNow: 0, kick: 0, beat: 0, stop: 0, card: 0, punch: 0, cine: 0, steps: 0, light: 0, squeeze: 0.15, knee: 0, wind: 0, taut: 0, cue: null, hero: battle.hero, ves: friend('vesper'), bram: friend('bramble'), at: new Map() };
    for (const member of battle.party) d.at.set(member, { ...battle.memberFeet(member) });
    // (Bramble is at the foot of the climb with the rope's end already; if he isn't, he goes there.)
    if (st.ropeMan) { st.ropeMan.who.offstage = false; st.ropeMan = null; if (d.bram) d.at.set(d.bram, { ...ROPE_AT }); }
    st.dive = d;
    sfx('thud');
    jolt(st, 0.3, 3);
  }
  const d = st.dive;
  if (d.ended) return;
  d.cine = Math.min(1, d.cine + dt * 2.6);
  d.card = Math.max(0, d.card - dt);
  d.punch = Math.max(0, d.punch - dt * 3.2);
  // (A crack lands: everything stops dead for a few frames.)
  if (d.stop > 0) {
    d.stop -= dt;
    if (d.cue) megaCue(d.cue);
    return;
  }
  d.t += dt;
  const t = d.t;
  const once = (key, when, fn, clock = t) => { if (!d.done[key] && clock >= when) { d.done[key] = true; fn(); } };
  const toward = (key, want, rate) => { d[key] += (want - d[key]) * Math.min(1, dt * rate); };
  d.kick = Math.max(0, d.kick - dt);
  const cue = { wingL: 0.3, wingR: 0.3, jaw: 0.2, throat: 0.3, headX: 0, eye: 0, glow: 0.8 };
  if (d.bram) { const at = d.at.get(d.bram); at.x += (ROPE_AT.x - at.x) * Math.min(1, dt * 5); at.y += (ROPE_AT.y - at.y) * Math.min(1, dt * 5); }

  // THE CAGE: a hand on the ribs each side. Held, they come apart; a third at a time they crack.
  if (!d.ripped) {
    const holding = t > 0.4 && Boolean(input?.isDown?.('confirm'));
    if (holding) { d.q += dt / RIP_SECONDS; d.idle = 0; jolt(st, 0.06, 1 + 2 * d.q); } else {
      d.idle += dt;
      // (Let go, they ease back, never past the last crack; left alone long enough, they go by themselves.)
      if (d.idle > 1.5) d.q += dt / RIP_SLOW; else d.q = Math.max(d.third / 3, d.q - dt * 0.12);
    }
    d.holding = holding || d.idle > 1.5;
    const third = Math.min(3, Math.floor(d.q * 3 + 1e-6));
    if (third > d.third) {
      d.third = third;
      d.open = [0, 2.5, 5, 9][third];
      sfx('thud');
      sfx(third === 3 ? 'boom' : 'flare');
      jolt(st, 0.45, 3 + third * 1.5);
      d.stop = 0.07 + 0.03 * third;
      d.card = d.stop;
      d.punch = 1;
      d.crackAt = t;
    }
    Object.assign(cue, { wingL: 0.4 + 0.3 * Math.sin(t * 7) * d.q, wingR: 0.4 - 0.3 * Math.sin(t * 7) * d.q, headX: Math.sin(t * 5) * 10 * d.q, jaw: 0.4 + 0.6 * d.q, throat: 1, eye: 1, glow: 1 + 0.3 * d.q });
    if (d.q >= 1) { d.q = 1; d.ripped = true; d.inAt = t + WALK_IN; }
  } else if (t < d.inAt) {
    Object.assign(cue, { wingL: 0.75 + 0.2 * Math.sin(t * 11), wingR: 0.75 - 0.2 * Math.sin(t * 11), headX: Math.sin(t * 7) * 14, jaw: 1, throat: 1, eye: 1, glow: 1.3 });
    jolt(st, 0.1, 2);
  }
  // (The ribs creep with the strain, and spring to each crack.)
  const creep = d.ripped ? 0 : (d.q * 3 - d.third) * 1.4 + (d.holding ? Math.sin(t * 41) * 0.25 : 0);
  d.openNow += (d.open + creep - d.openNow) * Math.min(1, dt * 16);
  // In.
  once('in', d.inAt - 0.12, () => { sfx('flare'); sfx('whoosh'); jolt(st, 0.3, 3); });

  // The push: it thrashes, trying to shake him out. Mashing is only quicker.
  if (t >= d.inAt && d.nova < 0) {
    const pressed = Boolean(input?.wasPressed?.('confirm'));
    if (pressed) { d.kick = 0.14; d.steps++; }
    if (d.leg === 1) {
      // THE FIRE CLOSES IN. Nothing you press gets him further till his friends have hold of him.
      d.wallT += dt;
      const w = d.wallT;
      once('bram', WALL.BRAM, () => { if (d.bram) { sfx('rope'); jolt(st, 0.25, 3); } }, w);
      once('ves', WALL.VES, () => { if (d.ves) { sfx('whoosh'); jolt(st, 0.25, 3); } }, w);
      // (He gets up, and the song's climb, both tunes at once, starts again from its first bar.)
      once('rise', WALL.RISE, () => { music.play('cinderwyrm', null, 'G'); sfx('flare'); d.punch = 1; jolt(st, 0.4, 4); }, w);
      if (w >= WALL.END) d.leg = 2;
    } else {
      if (pressed) d.p += PUSH_PRESS;
      d.p += dt / PUSH_SECONDS;
      if (d.leg === 0 && d.p >= WALL_AT) {
        d.p = WALL_AT;
        d.leg = 1;
        d.wallT = 0;
        // (The song is cut dead: only his heart, till his friends have him.)
        music.play(null);
        sfx('boom');
        jolt(st, 0.7, 6);
        d.stop = 0.1;
        d.card = 0.1;
      }
      // (And cut again, for the held breath.)
      if (d.p >= 1) { d.p = 1; d.nova = 0; music.play(null); }
    }
    const down = d.leg === 1 && d.wallT < WALL.RISE;
    d.beat -= dt;
    if (d.beat <= 0) { d.beat = down ? 0.62 : 0.75 - 0.35 * d.p; sfx(down ? 'heartbeat' : 'thud'); }
    jolt(st, 0.1, down ? 3 : 1.5 + 1.5 * d.p);
    const helped = d.leg === 2 || (d.leg === 1 && d.wallT >= WALL.VES);
    toward('light', down ? (helped ? 0.3 : 0.07) : 0.22 + 0.78 * d.p, down && !helped ? 3 : 6);
    toward('squeeze', d.leg === 0 ? 0.12 + 0.6 * d.p : down ? (helped ? 0.6 : 1) : 0.45 * (1 - (d.p - WALL_AT) / (1 - WALL_AT)), 3.5);
    toward('knee', d.leg === 1 && d.wallT > 0.35 && d.wallT < WALL.RISE ? 1 : 0, 7);
    toward('wind', helped && d.ves ? 1 : 0, 6);
    toward('taut', (d.leg === 2 || (d.leg === 1 && d.wallT >= WALL.BRAM)) && d.bram ? 1 : 0, 9);
    toward('pv', d.p, 8);
    Object.assign(cue, { wingL: 0.55 + 0.45 * Math.sin(t * 9), wingR: 0.55 + 0.45 * Math.sin(t * 9 + 2.2), headX: Math.sin(t * 6.3) * 16, jaw: 0.8, throat: 1, eye: 1, glow: 1.3 });
  }
  // NOVA: everything stops; a held breath; then the hit.
  let rate = 1;
  if (d.nova >= 0) {
    d.nova += dt;
    const n = d.nova;
    rate = Math.max(0.03, 1 - n / 0.4);
    toward('pv', 1, 8);
    toward('squeeze', 0.2, 3);
    toward('light', 1, 6);
    const N = NOVA;
    const spent = n >= N.FADE;
    Object.assign(cue, spent ? { wingL: 0.34, wingR: 0.34, headX: 0, jaw: 0.12, throat: 0, eye: 0, glow: 0.2 } : { wingL: 0.02, wingR: 0.02, headX: 0, jaw: n > N.EYES ? 1 : 0.45, throat: 1, eye: 1, glow: 1.3 });
    if (n < N.STOP) st.shake = 0; else if (n < N.FULL) jolt(st, 0.1, n < N.BURST + 0.5 ? 6 : 3);
    once('hb1', 0.25, () => sfx('heartbeat'), n);
    once('hb2', 0.95, () => sfx('heartbeat'), n);
    once('slam', N.STOP, () => { sfx('novaDive'); music.play('cinderwyrm', null, 'nova'); jolt(st, 1.6, 7); d.open = 12; d.openNow = 6; st.fireOut = true; }, n);
    once('eyes', N.EYES, () => { sfx('flare'); sfx('boom'); jolt(st, 0.6, 6); d.card = 0.06; d.punch = 1; }, n);
    // (Under the white its ribs sag back, and everybody is put where they'll be found.)
    once('dark', N.FULL + 0.3, () => { d.open = 5; d.openNow = 5; }, n);
    once('run', N.BRAM - 0.2, () => { if (d.bram) sfx('thud'); }, n);
    for (const [i, at] of [N.SWAT, N.SWAT + 0.34].entries()) once(`swat${i}`, at + 0.08, () => { if (d.ves) sfx('thud'); }, n);
    once('end', N.END, () => {
      d.ended = true;
      st.blackout = 1;
      foe.scriptedEnd = true;
      foe.hp = 0;
      // (The turn is over now, however much of its room was left: the battle finds it beaten.)
      battle.turnLength = battle.dodgeTime;
    }, n);
  }
  // (The fire's own clock: it slows to nothing in the held breath.)
  d.ft += dt * rate;
  d.cue = cue;
  megaCue(cue);
}

// ---------- the figures ----------

// One of the party as the battle draws them (partyMoves.js puts them together: body, arm, weapon),
// in a pose of ours, feet at (x, y). `s` is how big (2 is the battle's own size).
function posed(ctx, battle, member, x, y, pose, s = 2, flip = false) {
  const key = battle.moves.rigKey(battle, member);
  if (!key) {
    const w = member.sprite.width * s;
    const h = member.sprite.height * s;
    ctx.drawImage(member.sprite, Math.round(x - w / 2), Math.round(y - h), w, h);
    return;
  }
  battle.moves.compose(battle, member, key, pose);
  const c = battle.moves.canvas;
  if (flip) {
    ctx.save();
    ctx.translate(Math.round(x), 0);
    ctx.scale(-1, 1);
    ctx.drawImage(c, -48 * s, Math.round(y) - 70 * s, c.width * s, c.height * s);
    ctx.restore();
  } else ctx.drawImage(c, Math.round(x) - 48 * s, Math.round(y) - 70 * s, c.width * s, c.height * s);
}
// Where the hero's hand is in a pose (from his feet, in the stage's pixels at the battle's size).
function heroHand(pose) {
  const a = (pose.weapon ?? pose.arm).arm ?? (pose.weapon ?? pose.arm).angle;
  const r = 4 * ((pose.weapon ?? pose.arm).reach ?? 1);
  return { x: (-1 + (pose.dx ?? 0) + Math.round((pose.lean ?? 0) / 2) + Math.round(Math.sin(a) * r)) * 2, y: (-8 + (pose.dy ?? 0) + (pose.crouch ?? 0) - Math.round(Math.cos(a) * r)) * 2 };
}
// His scarf, streaming out behind him (to the left) in a wind: a few pixels more of it off the knot.
const scarf = (clock, lean, crouch, long = 5, wild = 1) => (c, ox, oy) => {
  for (let i = 1; i <= long; i++) {
    c.fillStyle = i > long - 2 ? '#c85a26' : '#e8743b';
    c.fillRect(ox + 2 + lean - i, oy + 9 + crouch + Math.round(Math.sin(clock * 17 - i * 1.1) * i * 0.3 * wild), 1, i > 3 ? 1 : 2);
  }
};

// The hero from behind (his own back-view sprite), his arms taken off his sides: they're out on the ribs.
let BACK = null;
function backSprites() {
  if (BACK) return BACK;
  const bare = (rows) => rows.map((row, y) => (y >= 10 && y <= 14 ? `..k${row.slice(3, 9)}k..` : row));
  BACK = { idle: makeSprite(bare(PLAYER_SPRITES.upIdle), PLAYER_PALETTE), step: makeSprite(bare(PLAYER_SPRITES.upStep), PLAYER_PALETTE) };
  for (const key of ['idle', 'step']) {
    const c = document.createElement('canvas');
    c.width = BACK[key].width;
    c.height = BACK[key].height;
    const x = c.getContext('2d');
    x.drawImage(BACK[key], 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, c.width, c.height);
    BACK[`${key}Shape`] = c;
  }
  return BACK;
}
// Him from behind, feet at (x, y): `crouch` rows his body is down into his legs, `head` rows his head is
// thrown back, `dark` how far he's only a shape against the fire, `hands` where his two hands are (or none).
function drawBack(ctx, x, y, { step = false, crouch = 0, head = 0, dark = 0, white = false, rim = '#ffae3c', hands = null, t = 0 } = {}) {
  const B = backSprites();
  const sp = step ? B.step : B.idle;
  const shape = step ? B.stepShape : B.idleShape;
  const left = Math.round(x) - 12;
  const top = Math.round(y) - 36;
  const parts = (img, ox, oy) => {
    ctx.drawImage(img, 0, 15, 12, 3, left + ox, top + 30 + oy, 24, 6);
    ctx.drawImage(img, 0, 9, 12, 6, left + ox, top + 18 + crouch * 2 + oy, 24, 12);
    ctx.drawImage(img, 0, 0, 12, 9, left + ox, top + (crouch + head) * 2 + oy, 24, 18);
  };
  const arm = (color, grow) => {
    if (!hands) return;
    for (const [i, hand] of hands.entries()) {
      const sx = left + (i ? 18 : 4);
      const sy = top + 22 + crouch * 2;
      const steps = Math.max(2, Math.ceil(Math.hypot(hand.x - sx, hand.y - sy) / 2));
      ctx.fillStyle = color;
      for (let k = 0; k <= steps; k++) ctx.fillRect(g2(lerp(sx, hand.x, k / steps)) - grow, g2(lerp(sy, hand.y, k / steps)) - grow, 2 + grow * 2, 2 + grow * 2);
    }
  };
  // (The fire's light on the edge of him: his own shape, a pixel up and out, behind him.)
  if (rim) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    parts(tintOf(shape, rim), 0, -2);
    ctx.restore();
  }
  arm('#120c1c', 2);
  parts(sp, 0, 0);
  arm('#3e7bd6', 0);
  if (hands) { ctx.fillStyle = '#f1c49a'; for (const hand of hands) ctx.fillRect(g2(hand.x), g2(hand.y), 2, 2); }
  // His scarf's end, whipping in the heat coming out of it.
  ctx.fillStyle = '#e8743b';
  for (let i = 0; i < 5; i++) ctx.fillRect(left + 2 - i * 2 + Math.round(Math.sin(t * 15 + i) * 1) * 2, top + 20 + crouch * 2 + i * 2 + Math.round(Math.sin(t * 19 - i * 1.3) * i * 0.4) * 2, 2, i < 3 ? 4 : 2);
  if (dark > 0.01 || white) {
    ctx.globalAlpha = white ? 0.9 : dark;
    parts(tintOf(shape, white ? '#ffffff' : '#12060a'), 0, 0);
    if (white) arm('#ffffff', 0);
    ctx.globalAlpha = 1;
  }
}
const TINTS = new Map();
function tintOf(shape, color) {
  let by = TINTS.get(shape);
  if (!by) TINTS.set(shape, by = {});
  if (by[color]) return by[color];
  const c = document.createElement('canvas');
  c.width = shape.width;
  c.height = shape.height;
  const x = c.getContext('2d');
  x.drawImage(shape, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  by[color] = c;
  return c;
}

// ---------- little drawing helpers (all on the art's own pixels) ----------

// A filled circle in rows of pixels.
function disc(ctx, cx, cy, r, color) {
  if (r < 1) return;
  ctx.fillStyle = color;
  for (let dy = -Math.floor(r / 2) * 2; dy <= r; dy += 2) {
    const half = Math.sqrt(Math.max(0, r * r - dy * dy));
    ctx.fillRect(g2(cx - half), g2(cy + dy), Math.max(2, g2(half * 2)), 2);
  }
}
// A ring of pixels; `pick` gives each its colour (or null to leave it out).
function ringOf(ctx, cx, cy, r, pick, size = 2) {
  const count = Math.max(12, Math.round(r * 2.2));
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const color = pick(a, i);
    if (!color) continue;
    ctx.fillStyle = color;
    ctx.fillRect(g2(cx + Math.cos(a) * r), g2(cy + Math.sin(a) * r), size, size);
  }
}
// A line of pixels with a dark edge (the rope).
function cord(ctx, pts, color = '#c8a878') {
  for (const [fill, grow] of [['#1a1016', 2], [color, 0]]) {
    ctx.fillStyle = fill;
    for (const [x, y] of pts) ctx.fillRect(g2(x) - grow, g2(y) - grow, 2 + grow * 2, 2 + grow);
  }
}
// The rope from a to b: slack it hangs, tight it's straight and shivers.
function ropeLine(ctx, a, b, taut, t) {
  const pts = [];
  const steps = Math.max(4, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 2));
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    pts.push([lerp(a.x, b.x, k), lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * (10 * (1 - taut) + (taut > 0.6 ? Math.sin(t * 60) * 0.8 : 0))]);
  }
  cord(ctx, pts);
}

// ---------- the light (its own small canvas, drawn up big and added on: it glows, and stays on the pixels) ----------

let LB = null;
function lightBuffer() {
  if (!LB) {
    LB = document.createElement('canvas');
    LB.width = 160;
    LB.height = 120;
  }
  const c = LB.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.clearRect(0, 0, 160, 120);
  c.globalCompositeOperation = 'lighter';
  return c;
}
// A glow in flat bands: [share of r, colour] from the outside in.
function halo(c, x, y, r, bands) {
  for (const [share, color] of bands) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, Math.max(0.5, r * share), 0, Math.PI * 2);
    c.fill();
  }
}
// A spike of light: wide at (x, y), a point `len` away.
function spike(c, x, y, a, len, wide, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x + Math.cos(a + Math.PI / 2) * wide, y + Math.sin(a + Math.PI / 2) * wide);
  c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
  c.lineTo(x + Math.cos(a - Math.PI / 2) * wide, y + Math.sin(a - Math.PI / 2) * wide);
  c.closePath();
  c.fill();
}
// A beam: a point at (x, y), widening out to `len`.
function beam(c, x, y, a, len, spread, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + Math.cos(a - spread) * len, y + Math.sin(a - spread) * len);
  c.lineTo(x + Math.cos(a + spread) * len, y + Math.sin(a + spread) * len);
  c.closePath();
  c.fill();
}
const BLUE_BANDS = [[1, 'rgba(40, 90, 255, 0.10)'], [0.74, 'rgba(70, 140, 255, 0.14)'], [0.52, 'rgba(130, 190, 255, 0.2)'], [0.34, 'rgba(190, 228, 255, 0.34)'], [0.2, 'rgba(255, 255, 255, 0.6)'], [0.1, 'rgba(255, 255, 255, 1)']];
const FIRE_BANDS = [[1, 'rgba(160, 40, 8, 0.10)'], [0.7, 'rgba(222, 90, 22, 0.14)'], [0.45, 'rgba(255, 150, 50, 0.2)'], [0.22, 'rgba(255, 230, 170, 0.3)']];
// NOVA'S STAR as light, not as a shape: a white-hot middle in rings of blue, five long points (the
// five of the little star by his shoulder) and five short between them, all of them breathing, and
// one long thin streak straight across.
function novaLight(c, x, y, r, t, a = 1) {
  if (r < 0.6) return;
  c.globalAlpha = Math.min(1, a);
  halo(c, x, y, r * 1.15, BLUE_BANDS);
  const turn = Math.sin(t * 0.9) * 0.06;
  for (let i = 0; i < 10; i++) {
    const major = i % 2 === 0;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5 + turn;
    const len = r * (major ? 2.6 : 1.3) * (1 + 0.12 * Math.sin(t * (major ? 7 : 11) + i * 2.1));
    spike(c, x, y, ang, len, Math.max(0.7, r * (major ? 0.17 : 0.11)), 'rgba(110, 170, 255, 0.45)');
    spike(c, x, y, ang, len * 0.8, Math.max(0.5, r * (major ? 0.09 : 0.06)), 'rgba(255, 255, 255, 0.9)');
  }
  c.fillStyle = 'rgba(150, 200, 255, 0.5)';
  c.fillRect(x - r * 4.2, Math.round(y) - 1, r * 8.4, 2);
  c.fillStyle = 'rgba(255, 255, 255, 0.9)';
  c.fillRect(x - r * 3, Math.round(y), r * 6, 1);
  c.globalAlpha = 1;
}

// ---------- the camera ----------

function heroInside(d) {
  return { x: 78 + 84 * d.pv, y: 128 };
}
function camera(d) {
  const n = d.nova;
  const t = d.t;
  let cam;
  if (n >= NOVA.FADE) {
    const k = ease((n - NOVA.AFTER + 0.4) / 5);
    cam = { x: lerp(160, 146, k), y: lerp(82, 106, k), z: 1 + 0.32 * k };
  } else if (n >= NOVA.BURST) {
    const k = n - NOVA.BURST;
    cam = { x: 160, y: lerp(100, 82, easeOut(k / 0.5)), z: 1 + 0.4 * (1 - easeOut(k / 0.45)) + 0.1 * d.punch };
  } else if (t >= d.inAt) {
    const h = heroInside(d);
    const close = n >= 0 ? 0.5 + 0.5 * ease(n / NOVA.STOP) : d.knee * 0.55;
    cam = { x: lerp(h.x + 62, h.x + 14, Math.min(1, close * 1.4)), y: lerp(92, h.y - 22, Math.min(1, close * 1.4)), z: 1.22 + 0.75 * close + 0.04 * (d.kick > 0 ? 1 : 0) + 0.12 * d.punch };
  } else {
    const walk = d.ripped ? ease((t - (d.inAt - WALK_IN)) / WALK_IN) : 0;
    cam = { x: 160, y: lerp(100, 110, walk), z: 1.22 + 0.3 * ease(d.q) + 0.14 * d.punch + 0.7 * walk * walk };
  }
  // (Never past the edge of the picture.)
  cam.x = Math.min(W - W / 2 / cam.z, Math.max(W / 2 / cam.z, cam.x));
  cam.y = Math.min(H - H / 2 / cam.z, Math.max(H / 2 / cam.z, cam.y));
  return cam;
}

// ---------- 1. THE CAGE ----------

// (Called by the stage from the middle of the dragon: after its fire, before its ribs.)
export function drawInRibs(ctx, st) {
  const d = st.dive;
  if (!d || d.ended) return;
  const t = d.t;
  // NOVA, from the outside: the light where its fire was, the ribs black bars across it.
  const n = d.nova;
  if (n >= NOVA.BURST && n < NOVA.FADE) {
    const k = n - NOVA.BURST;
    const r = 14 + 30 * easeOut(k / 0.9);
    for (const [share, color] of [[1.24, 'rgba(60, 120, 255, 0.35)'], [1.12, 'rgba(140, 195, 255, 0.6)'], [1, '#d8eeff'], [0.8, '#ffffff']]) disc(ctx, CHEST.x, CHEST.y - 6, r * share, color);
  }
}

function fireGouts(ctx, d, t) {
  if (d.q <= 0.05) return;
  const burst = d.crackAt !== undefined ? Math.max(0, 1 - (t - d.crackAt) / 0.5) : 0;
  const count = 46;
  for (let i = 0; i < count; i++) {
    if (hash(i + 9) > d.q + burst) continue;
    const u = (t * (0.9 + hash(i) * 0.9) + hash(i + 40)) % 1;
    const side = hash(i + 3) - 0.5;
    // (Once he's going in, it parts round him.)
    if (d.ripped && Math.abs(side) < 0.2) continue;
    const x = CHEST.x + side * (14 + 40 * d.q) + side * (60 + 80 * burst) * u;
    const y = CHEST.y - 8 + u * u * (70 + 30 * hash(i + 2)) - Math.sin(u * Math.PI) * 14 * hash(i + 7);
    const size = i % 4 === 0 ? 6 : i % 3 ? 2 : 4;
    ctx.globalAlpha = 1 - u * 0.75;
    ctx.fillStyle = EMBER[u < 0.2 ? 3 : u < 0.5 ? 2 : u < 0.8 ? 1 : 0];
    ctx.fillRect(g2(x), g2(y), size, size);
  }
  ctx.globalAlpha = 1;
}

// Ves and Bramble where they stand while he's at the cage: her umbrella up against the heat, him on the rope.
function friendsAtCage(ctx, battle, st, d, t) {
  const heat = d.q + (d.ripped ? 0.4 : 0);
  for (const member of battle.party) {
    if (member === d.hero) continue;
    const at = d.at.get(member);
    if (member === d.ves) {
      const push = Math.round(Math.sin(t * 31) * heat);
      posed(ctx, battle, member, at.x + push, at.y, { crouch: 1 + (heat > 0.6 ? 1 : 0), lean: heat > 0.3 ? 1 : 0, weapon: { kind: 'umbrellaOpen', angle: 1.2 + Math.sin(t * 27) * 0.05 * heat, arm: 1.3, reach: 0.9 } });
    } else if (member === d.bram) {
      const heave = d.holding ? Math.round(Math.sin(t * 9)) : 0;
      posed(ctx, battle, member, at.x - heave * 2, at.y, { crouch: 1 + (heave > 0 ? 1 : 0), lean: -2 - (heave > 0 ? 1 : 0), arm: { angle: 1.35, reach: 1.2 } });
    } else posed(ctx, battle, member, at.x, at.y, {});
  }
}

function drawCage(ctx, battle, st, d, drawDragon) {
  const t = d.t;
  battle.backdrop(ctx, battle.time, H, battle);
  drawDragon();
  friendsAtCage(ctx, battle, st, d, t);
  const walking = d.ripped ? (t - (d.inAt - WALK_IN)) / WALK_IN : -1;
  // The rope: Bramble's hands to the hero's belt.
  if (d.bram) {
    const b = d.at.get(d.bram);
    const k = walking > 0.3 ? (walking - 0.3) / 0.7 : 0;
    ropeLine(ctx, { x: b.x + 12, y: b.y - 24 }, { x: CAGE_AT.x - 2, y: CAGE_AT.y - 14 - 14 * k }, d.holding ? 0.8 : 0.3, t);
  }
  if (walking < 0.3) {
    // On its breastbone, a hand on the ribs each side. He heaves, and is rocked back when they give.
    const since = d.crackAt !== undefined ? t - d.crackAt : 9;
    const rocked = since < 0.28;
    const heave = d.holding && !d.ripped ? (Math.sin(t * 9) > 0 ? 2 : 1) : rocked ? 0 : Math.sin(t * 3) > 0.4 ? 1 : 0;
    const shiver = d.holding && !d.ripped ? Math.round(Math.sin(t * 34)) * 2 : 0;
    const drop = d.ripped ? ease(walking / 0.3) : 0;
    const hands = [
      { x: lerp(CHEST.x - 16 + st.dxL * 2, CAGE_AT.x - 10, drop), y: lerp(CAGE_AT.y - 28 - heave, CAGE_AT.y - 14, drop) },
      { x: lerp(CHEST.x + 14 + st.dxR * 2, CAGE_AT.x + 8, drop), y: lerp(CAGE_AT.y - 28 - heave, CAGE_AT.y - 14, drop) },
    ];
    drawBack(ctx, CAGE_AT.x + shiver, CAGE_AT.y, { crouch: heave, head: rocked ? -1 : d.holding ? 1 : 0, hands, white: since < 0.05, dark: 0.45 + 0.25 * d.q, rim: '#fff0b4', t });
    // (Sweat off him, and grit off the bone where his hands are.)
    if (d.holding && !d.ripped) {
      ctx.fillStyle = '#d8c8b0';
      for (let i = 0; i < 6; i++) {
        const u = (t * 2.2 + hash(i + 3)) % 1;
        const hand = hands[i % 2];
        ctx.fillRect(g2(hand.x + (hash(i) - 0.5) * 10), g2(hand.y + u * 22), 2, 2);
      }
    }
  }
  fireGouts(ctx, d, t);
  // Going in: a black shape with the fire's white edge on it, walking up into its chest, smaller with every step.
  if (walking >= 0.3 && t < d.inAt + 0.2) {
    const k = Math.min(1, (walking - 0.3) / 0.7);
    drawBack(ctx, CAGE_AT.x, CAGE_AT.y - 4 - 16 * k, { step: Math.floor(k * 7) % 2 === 1, crouch: Math.floor(k * 7) % 2, dark: 0.82 + 0.18 * k, rim: '#ffffff', t });
  }
  // Embers going up off all of it.
  for (let i = 0; i < 26; i++) {
    const k = (t * (0.16 + (i % 4) * 0.05) + hash(i + 60)) % 1;
    const x = (i % 2 ? 108 : 212) + (hash(i + 77) - 0.5) * 60 - k * 30 + Math.sin(t * 1.3 + i * 1.9) * 5;
    ctx.globalAlpha = 1 - k * 0.8;
    ctx.fillStyle = EMBER[k < 0.2 ? 3 : k < 0.5 ? 2 : k < 0.8 ? 1 : 0];
    ctx.fillRect(g2(x), g2(126 - k * 130), 2, 2);
  }
  ctx.globalAlpha = 1;
}

// ---------- 2. INSIDE ----------

function insidePose(d, clock) {
  const n = d.nova;
  const k = d.knee;
  const step = d.kick > 0 ? 1 : 0;
  let lean = Math.round(lerp(2 + step, 3, k));
  let crouch = Math.round(lerp(step + (Math.sin(clock * 9) > 0.5 ? 1 : 0), 3 + (Math.sin(clock * 5) > 0 ? 1 : 0), k));
  let angle = lerp(1.25 + Math.sin(clock * 13) * 0.06, 1.95, k);
  let reach = lerp(1.7, 0.9, k);
  let dx = d.kick > 0.07 ? 1 : 0;
  if (n >= 0) {
    // The wind-up: the light drawn down and right back to his hip, his weight going with it. Then nothing moves.
    const u = ease(n / 1.05);
    lean = Math.round(lerp(2, -1, u));
    crouch = Math.round(lerp(0, 2, u));
    angle = lerp(1.25, 4.1, u);
    reach = lerp(1.7, 1.5, u);
    dx = 0;
  }
  return { lean, crouch, dx, arm: { angle, reach }, extra: scarf(clock, lean, crouch, n >= 0 ? 4 : 6, n >= 0 ? 0.4 : 1) };
}

function drawInsideSet(ctx, battle, st, d) {
  const t = d.ft;
  const n = d.nova;
  const sq = d.squeeze;
  const hero = heroInside(d);
  const pose = insidePose(d, t);
  const hand = heroHand(pose);
  const lightAt = { x: hero.x + hand.x + (n >= 0 ? lerp(10, -4, ease(n / 1.05)) : 10), y: hero.y + hand.y - 2 };
  const flick = d.leg === 1 && d.wallT < WALL.VES ? 0.6 + 0.4 * Math.sin(d.t * 37) * Math.sin(d.t * 11) : 1;
  const bubble = (6 + 50 * d.light + (d.kick > 0 ? 4 : 0)) * flick * (n >= 0 ? 1 - ease(n / 1.1) : 1);
  const scroll = d.pv * 300 + d.steps * 0;
  const beat = Math.max(0, 1 - ((d.t * 1.6) % 1) * 3);
  d.lightAt = lightAt;
  d.bubble = bubble;

  // Its fire: a great heart ahead of him, swelling when it has him, shrinking from the light.
  ctx.fillStyle = '#0d0306';
  ctx.fillRect(0, 0, W, H);
  const swell = (1 + 0.3 * sq - 0.3 * d.light * (d.leg === 2 || n >= 0 ? 1 : 0)) * (1 + 0.05 * beat);
  const HEART_BANDS = [[176, '#170506'], [140, '#260807'], [108, '#3e0e08'], [80, '#6a1c0a'], [58, '#a8380e'], [40, '#de5a16'], [26, '#ffae3c'], [14, '#fff0b4']];
  for (const [r, color] of HEART_BANDS) disc(ctx, HEART.x, HEART.y, r * swell, color);
  // Ribs going by behind, lit on the side the fire's on.
  for (let i = 0; i < 8; i++) {
    const x = ((i * 62 - scroll * 0.45) % 496 + 496) % 496 - 60;
    for (let y = 0; y < 132; y += 2) {
      const bow = Math.sin((y / 150) * Math.PI) * 16;
      const wide = 8 + Math.round((1 - y / 132) * 3) * 2;
      ctx.fillStyle = '#1a0608';
      ctx.fillRect(g2(x - bow), y, wide, 2);
      ctx.fillStyle = '#7a220c';
      ctx.fillRect(g2(x - bow) + wide - 2, y, 2, 2);
    }
  }
  // The flames coming down from above.
  const tongues = (fromTop, base, phase) => {
    for (const [share, color] of [[1, '#6a1808'], [0.74, '#de5a16'], [0.46, '#ffae3c'], [0.2, '#fff0b4']]) {
      ctx.fillStyle = color;
      for (let x = 0; x < W; x += 4) {
        const h = Math.max(0, base + 8 * Math.sin(x * 0.045 + t * 4.3 + phase) + 6 * Math.sin(x * 0.13 - t * 7.1 + phase * 2) + 4 * Math.sin(x * 0.31 + t * 11)) * share;
        if (h < 2) continue;
        if (fromTop) ctx.fillRect(x, 0, 4, g2(h)); else ctx.fillRect(x, H - g2(h), 4, g2(h));
      }
    }
  };
  tongues(true, 4 + 58 * sq, 0);
  // Its breastbone underfoot, knuckle after knuckle.
  ctx.fillStyle = '#080305';
  ctx.fillRect(0, 128, W, H - 128);
  for (let i = 0; i < 14; i++) {
    const x = ((i * 28 - scroll) % 392 + 392) % 392 - 30;
    ctx.fillStyle = '#080305';
    ctx.fillRect(g2(x), 124, 18, 4);
    ctx.fillStyle = '#6a1c0a';
    ctx.fillRect(g2(x) + 2, 124, 14, 2);
  }
  // The rope, back the way he came.
  if (d.bram) ropeLine(ctx, { x: -4, y: 112 }, { x: hero.x - 6, y: hero.y - 14 - pose.crouch * 2 }, d.taut, d.t);
  // Nova's light pushing the fire off him: a ring of dark with the fire piled white against its far side.
  if (bubble > 5) {
    disc(ctx, lightAt.x, lightAt.y, bubble, 'rgba(8, 12, 44, 0.78)');
    disc(ctx, lightAt.x, lightAt.y, bubble * 0.62, 'rgba(26, 44, 110, 0.5)');
    disc(ctx, lightAt.x, lightAt.y, bubble * 0.3, 'rgba(90, 150, 240, 0.45)');
    ringOf(ctx, lightAt.x, lightAt.y, bubble, (a, i) => {
      const facing = Math.cos(a - Math.atan2(HEART.y - lightAt.y, HEART.x - lightAt.x));
      if (facing > 0.25) return (i + Math.floor(t * 30)) % 3 ? '#fff0b4' : '#ffffff';
      return (i + Math.floor(t * 12)) % 2 ? '#9ad8ff' : null;
    }, bubble > 20 ? 4 : 2);
    ringOf(ctx, lightAt.x, lightAt.y, bubble + 4, (a, i) => (Math.cos(a - Math.atan2(HEART.y - lightAt.y, HEART.x - lightAt.x)) > 0.55 && (i + Math.floor(t * 24)) % 2 ? '#ffae3c' : null));
    // (Each push: a ring of it going out.)
    if (d.kick > 0) ringOf(ctx, lightAt.x, lightAt.y, bubble + (0.14 - d.kick) * 160, () => '#ffffff');
  }
  // The fire blowing back at him, breaking round the light.
  const thick = 0.35 + 0.65 * sq;
  for (let i = 0; i < 90; i++) {
    if (hash(i + 5) > thick) continue;
    const speed = 170 + 260 * hash(i);
    const x = W + 30 - ((t * speed + hash(i + 11) * 400) % 400);
    const y = hash(i + 23) * 150 + Math.sin(t * 3 + i) * 5;
    const len = 6 + Math.round(hash(i + 31) * 7) * 2;
    const dist = Math.hypot(x - lightAt.x, (y - lightAt.y) * 1.1);
    if (dist < bubble + 2) continue;
    ctx.fillStyle = EMBER[1 + Math.floor(hash(i + 3) * 3)];
    ctx.fillRect(g2(x), g2(y + (dist < bubble + 14 ? Math.sign(y - lightAt.y) * 6 : 0)), len, i % 5 ? 2 : 4);
  }
  // Ves's wind coming in behind him, cold and pale, cutting the fire.
  if (d.wind > 0.02) {
    for (let i = 0; i < 26; i++) {
      if (hash(i + 70) > d.wind) continue;
      const speed = 300 + 300 * hash(i + 71);
      const x = ((d.t * speed + hash(i + 72) * 380) % 380) - 40;
      if (x > lightAt.x + bubble + 30) continue;
      const y = hero.y - 22 + (hash(i + 73) - 0.5) * 84 + Math.sin(d.t * 5 + i) * 3;
      ctx.fillStyle = ['#ffffff', '#d8f0fa', '#9a7ad8'][i % 3];
      ctx.fillRect(g2(x), g2(y), 12 + (i % 4) * 6, i % 6 ? 2 : 4);
    }
  }
  // Him.
  const lit = Math.min(1, d.light * 1.3) * flick;
  posed(ctx, battle, d.hero, hero.x - (d.kick > 0 ? 0 : Math.round(Math.sin(d.t * 23) * (1 - d.knee))), hero.y, { ...pose, tint: lit > 0.5 ? { color: '#bfe8ff', alpha: 0.22 * lit } : { color: '#1a0a06', alpha: 0.5 * (1 - lit) } });
  // Ribs going by in front, black.
  for (let i = 0; i < 2; i++) {
    const x = ((i * 250 + 190 - scroll * 1.8) % 500 + 500) % 500 - 70;
    for (let y = 0; y < H; y += 2) {
      const bow = Math.sin((y / 190) * Math.PI) * 26;
      ctx.fillStyle = INK;
      ctx.fillRect(g2(x - bow), y, 26, 2);
      ctx.fillStyle = '#4a1208';
      ctx.fillRect(g2(x - bow) + 24, y, 2, 2);
    }
  }
  // The flames coming up from below, over his boots, then his knees.
  tongues(false, 2 + 40 * sq, 2.4);
  // The fire closing in at the edges of everything.
  if (sq > 0.5) {
    const a = (sq - 0.5) * 1.1;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(190, 40, 6, ${(a * 0.16).toFixed(3)})`;
      ctx.fillRect(0, 0, 14 + i * 12, H);
      ctx.fillRect(W - 14 - i * 12, 0, 14 + i * 12, H);
    }
  }
  // THE HELD BREATH: the colour goes out of everything but him and the light.
  if (n >= 0) {
    const dark = ease(n / 0.9) * 0.94;
    ctx.fillStyle = `rgba(3, 2, 8, ${dark.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    // (What was fire a moment ago, hanging in the air, grey.)
    ctx.fillStyle = `rgba(120, 130, 160, ${(0.5 * dark).toFixed(3)})`;
    for (let i = 0; i < 40; i++) {
      const x = W + 30 - ((t * (170 + 260 * hash(i)) + hash(i + 11) * 400) % 400);
      ctx.fillRect(g2(x), g2(hash(i + 23) * 150), 2 + (i % 3) * 2, 2);
    }
    posed(ctx, battle, d.hero, hero.x, hero.y, { ...pose, tint: { color: '#dff2ff', alpha: 0.12 + 0.14 * ease(n / NOVA.STOP) } });
    // The light, drawn in to one point: specks of it coming in from all round.
    const pull = ease(n / 1.1);
    for (let i = 0; i < 18; i++) {
      const u = (n * 1.5 + hash(i + 50)) % 1;
      const a = hash(i + 51) * Math.PI * 2;
      const r = (1 - u) * (70 - 40 * pull);
      ctx.fillStyle = i % 3 ? '#9ad8ff' : '#ffffff';
      if (n < NOVA.STOP - 0.25) ctx.fillRect(g2(lightAt.x + Math.cos(a) * r), g2(lightAt.y + Math.sin(a) * r * 0.8), 2, 2);
    }
  }
}

// A wall of flame going up the screen (k: 0 the bottom edge comes in, 1 it's all fire, 2 gone off the top).
function fireWipe(ctx, k, t) {
  if (k <= 0 || k >= 2) return;
  const front = H * (1 - k * 1.25);
  const tail = H * (2.5 - k * 1.25) - H * 0.25;
  for (const [off, color] of [[0, '#de5a16'], [14, '#ffae3c'], [30, '#fff0b4'], [52, '#ffffff']]) {
    ctx.fillStyle = color;
    for (let x = 0; x < W; x += 4) {
      const wob = 10 * Math.sin(x * 0.06 + t * 22) + 7 * Math.sin(x * 0.17 - t * 31);
      const top = Math.max(0, g2(front + off + wob));
      const bottom = Math.min(H, g2(tail - off * 0.6 + wob));
      if (bottom > top) ctx.fillRect(x, top, 4, bottom - top);
    }
  }
}

// ---------- 3. NOVA ----------

// The four cards on the hit: flat black and white, him thrown forward with the light, every line coming off it.
function drawCards(ctx, battle, d, n) {
  const i = flashy() ? Math.min(3, Math.floor((n - NOVA.STOP) / (NOVA.CARDS / 4))) : 1;
  const [bg, fg] = [['#ffffff', INK], [INK, '#ffffff'], [ICE, INK], ['#ffffff', '#9ad8ff']][i];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 480);
  const pose = { lean: 3, crouch: 1, dx: 1, arm: { angle: 1.45, reach: 1.9 }, extra: scarf(i * 1.7, 3, 1, 7, 2) };
  const s = 8;
  const feet = { x: 196 + i * 8, y: 356 };
  const cx = 408 + i * 6;
  const cy = 214;
  ctx.fillStyle = fg;
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2 + hash(k + i * 31) * 0.3 + i * 0.4;
    const len = 240 + hash(k + i * 7) * 620;
    const wide = 5 + hash(k + i * 13) * (i === 1 ? 34 : 20);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a + 1.57) * wide, cy + Math.sin(a + 1.57) * wide);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a - 1.57) * wide, cy + Math.sin(a - 1.57) * wide);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 34 + i * 16, 0, Math.PI * 2);
  ctx.fill();
  // (The hole in the middle of the light.)
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 13 + i * 7, 0, Math.PI * 2);
  ctx.fill();
  // Him, thrown forward behind it: a flat shape, cut out of the lines with an edge of the card's own colour.
  if (i < 3) {
    for (const [ox, oy] of [[-8, 0], [8, 0], [0, -8], [0, 8], [-8, -8], [8, -8], [-8, 8], [8, 8]]) posed(ctx, battle, d.hero, feet.x + ox, feet.y + oy, { ...pose, tint: { color: bg, alpha: 1 } }, s);
    posed(ctx, battle, d.hero, feet.x, feet.y, { ...pose, tint: { color: fg, alpha: 1 } }, s);
  }
}

// The dragon's own fire, thrown off it by the light.
function blownFire(ctx, k) {
  for (let i = 0; i < 80; i++) {
    const a = hash(i) * Math.PI * 2;
    const speed = 120 + 300 * hash(i + 1);
    const u = k * (0.7 + 0.6 * hash(i + 2));
    if (u > 1.3) continue;
    const r = 20 + speed * easeOut(u / 1.3) + 10 * u;
    const size = i % 5 === 0 ? 4 : 2;
    ctx.globalAlpha = Math.max(0, 1 - u / 1.3);
    // (Each a streak, flying: three pixels of it, the hot end first.)
    for (let j = 0; j < 3; j++) {
      const q = r - j * (4 + 6 * (1 - u));
      ctx.fillStyle = EMBER[Math.max(0, (u < 0.4 ? 2 : 1) - (j > 1 ? 1 : 0))];
      ctx.fillRect(g2(CHEST.x + Math.cos(a) * q), g2(CHEST.y - 6 + Math.sin(a) * q * 0.8 + u * u * 26), size, size);
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- 4. AFTER ----------

function drawAfter(ctx, battle, st, d, drawDragon) {
  const n = d.nova;
  const a = n - NOVA.FADE;
  battle.backdrop(ctx, battle.time, H, battle);
  drawDragon();
  // Colder: the orange has gone out of the place.
  ctx.fillStyle = 'rgba(8, 14, 40, 0.34)';
  ctx.fillRect(0, 0, W, H);
  // Smoke going up out of its ribs, where the fire was.
  for (let i = 0; i < 26; i++) {
    const u = (a * (0.1 + 0.06 * hash(i)) + hash(i + 4)) % 1;
    const size = 2 + Math.floor(u * 3) * 2;
    ctx.fillStyle = `rgba(150, 150, 166, ${(0.42 * (1 - u)).toFixed(3)})`;
    ctx.fillRect(g2(CHEST.x + (hash(i + 8) - 0.5) * 46 + Math.sin(a * 0.9 + i * 2.1) * (3 + u * 9)), g2(CHEST.y + 4 - u * 96), size, size);
  }
  const N = NOVA;
  const here = AFTER_AT;
  const figures = [];
  // Him: down on one knee in front of it, heaving; then, slowly, up.
  const up = ease((n - N.RISE) / 0.9);
  const swats = [N.SWAT, N.SWAT + 0.34].map((at) => n - at);
  const swatted = swats.some((s) => s > 0.08 && s < 0.2);
  const out = n > N.SWAT + 0.42;
  const heave = Math.sin(a * 2.4) > 0.2 ? 1 : 0;
  const heroPose = { crouch: Math.round(lerp(3 + heave, 0, up)) + (swatted ? 1 : 0), lean: Math.round(lerp(2, 0, up)), dx: swatted ? 1 : 0, arm: { angle: lerp(2.75, 2.2, up), reach: lerp(1.1, 0.9, up) } };
  figures.push([here.hero.y, () => {
    posed(ctx, battle, d.hero, here.hero.x, here.hero.y, heroPose);
    // His scarf, still smoking, till she sees to it.
    if (!out) {
      for (let i = 0; i < 5; i++) {
        const u = (a * 0.8 + i / 5) % 1;
        ctx.fillStyle = i === 0 && Math.sin(a * 9) > 0 ? '#ffae3c' : `rgba(170, 170, 184, ${(0.7 * (1 - u)).toFixed(3)})`;
        ctx.fillRect(g2(here.hero.x - 12 + Math.sin(a * 2 + i) * 2 * u), g2(here.hero.y - 20 - heroPose.crouch * 2 + 8 - u * 18), 2, 2);
      }
    }
    // (A puff, where the umbrella lands.)
    for (const s of swats) {
      if (s < 0.08 || s > 0.45) continue;
      const u = (s - 0.08) / 0.37;
      ctx.fillStyle = `rgba(200, 200, 212, ${(0.8 * (1 - u)).toFixed(3)})`;
      for (let i = 0; i < 6; i++) ctx.fillRect(g2(here.hero.x - 12 + Math.cos(i * 1.05 + 2) * u * 12), g2(here.hero.y - 26 + Math.sin(i * 1.05 + 2) * u * 9), 2, 2);
    }
  }]);
  for (const member of battle.party) {
    if (member === d.hero) continue;
    const from = d.at.get(member);
    if (member === d.bram) {
      // Bramble runs up, and stops short.
      const k = clamp01((n - (N.BRAM - 1.0)) / 0.8);
      const x = lerp(from.x, here.bramble.x, ease(k));
      const y = lerp(from.y, here.bramble.y, ease(k)) - (k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * 4)) * 4 : 0);
      const skid = k >= 1 ? Math.max(0, 1 - (n - (N.BRAM - 0.2)) / 0.3) : 0;
      figures.push([lerp(from.y, here.bramble.y, k), () => posed(ctx, battle, member, x, y, { lean: k > 0 && k < 1 ? 2 : -Math.round(skid * 2), crouch: k > 0 && k < 1 ? (Math.sin(k * Math.PI * 8) > 0 ? 1 : 0) : Math.round(skid) })]);
    } else if (member === d.ves) {
      // Ves walks. She looks at it; then at his scarf; two smart taps of the umbrella; then she leans on it.
      const k = clamp01((n - (N.VES - 1.7)) / 1.5);
      const x = lerp(from.x, here.vesper.x, ease(k));
      const y = lerp(from.y, here.vesper.y, ease(k)) - (k > 0 && k < 1 ? (Math.sin(k * Math.PI * 7) > 0 ? 2 : 0) : 0);
      let pose = {};
      if (n >= N.SWAT - 0.35 && n < N.SWAT + 0.8) {
        let angle = lerp(0.5, -0.2, ease((n - (N.SWAT - 0.35)) / 0.3));
        for (const s of swats) if (s > 0) angle = s < 0.09 ? lerp(-0.2, 1.75, s / 0.09) : s < 0.3 ? lerp(1.75, 0.1, ease((s - 0.09) / 0.21)) : angle;
        if (n > N.SWAT + 0.64) angle = lerp(0.1, 0.5, (n - N.SWAT - 0.64) / 0.16);
        pose = { lean: angle > 1 ? 1 : 0, weapon: { kind: 'umbrella', angle, arm: 0.9 + angle * 0.3, reach: 1 } };
      } else if (n >= N.SWAT + 0.8) {
        const set = ease((n - N.SWAT - 0.8) / 0.4);
        pose = { weapon: { kind: 'umbrella', angle: lerp(0.5, 3.0, set), arm: lerp(1.0, 2.2, set), reach: 1 } };
      }
      figures.push([lerp(from.y, here.vesper.y, k), () => posed(ctx, battle, member, x, y, pose)]);
    } else figures.push([from.y, () => posed(ctx, battle, member, from.x, from.y, {})]);
  }
  figures.sort((p, q) => p[0] - q[0]);
  for (const [, draw] of figures) draw();
  // What's left of the light, coming down like snow.
  for (let i = 0; i < 80; i++) {
    const u = (a * (0.045 + 0.03 * hash(i)) + hash(i + 14)) % 1;
    const x = hash(i + 15) * (W + 40) - 20 + Math.sin(a * 0.7 + i * 1.7) * 9;
    ctx.globalAlpha = (0.35 + 0.65 * hash(i + 16)) * (0.6 + 0.4 * Math.sin(a * 3 + i * 2.3));
    ctx.fillStyle = i % 4 ? '#dff2ff' : '#9ad8ff';
    ctx.fillRect(g2(x), g2(u * (H + 8) - 4), i % 7 === 0 ? 4 : 2, i % 7 === 0 ? 4 : 2);
  }
  ctx.globalAlpha = 1;
}

// ---------- words ----------

function lineOf(battle, section) {
  const file = textFile(battle.phased?.data?.textFile ?? 'enemies/cinderwyrm.txt');
  return file[section]?.[0] ?? null;
}
function wrapped(ctx, text, size, max) {
  if (textWidth(ctx, text, size) <= max) return [text];
  // (A break between two sentences reads better than one wherever the words run out.)
  const cut = text.search(/[.!?] /);
  if (cut > 0 && textWidth(ctx, text.slice(0, cut + 1), size) <= max && textWidth(ctx, text.slice(cut + 2), size) <= max) return [text.slice(0, cut + 1), text.slice(cut + 2)];
  const lines = [''];
  for (const word of text.split(' ')) {
    const tryLine = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (textWidth(ctx, tryLine, size) > max && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = tryLine;
  }
  return lines;
}
// One of them across the screen in a slanted band: big, straining, shouting in. `side` -1 comes in
// from the left (and stands at the left), 1 from the right. `k` 0..1 in, `away` 0..1 gone again.
function cutIn(ctx, battle, d, member, { top, side, k, away, colors, pose, text, since, feet }) {
  if (k <= 0 || away >= 1) return;
  const slide = (1 - easeOut(k)) * -side * 700 + easeIn(away) * side * 760;
  const tall = 112;
  const slant = 26;
  ctx.save();
  ctx.translate(Math.round(slide), 0);
  ctx.beginPath();
  ctx.moveTo(-40, top + slant * 0.5 * side);
  ctx.lineTo(680, top - slant * 0.5 * side);
  ctx.lineTo(680, top + tall - slant * 0.5 * side);
  ctx.lineTo(-40, top + tall + slant * 0.5 * side);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = colors[0];
  ctx.fillRect(-40, top - slant, 720, tall + slant * 2);
  // (Lines tearing across behind them.)
  for (let i = 0; i < 34; i++) {
    const speed = 900 + 900 * hash(i + 3);
    const x = ((since * speed * side + hash(i) * 900) % 900 + 900) % 900 - 130;
    ctx.fillStyle = colors[1 + (i % (colors.length - 1))];
    ctx.fillRect(Math.round(x / 4) * 4, top - slant + Math.round((hash(i + 9) * (tall + slant * 2)) / 4) * 4, 60 + (i % 5) * 40, i % 4 ? 4 : 8);
  }
  const shake = Math.round(Math.sin(since * 47)) * 2;
  const fx = side < 0 ? 118 : 522;
  // (The rope in Bramble's hands, bar-tight, off the way the hero went.)
  if (side > 0) for (const [color, up, thick] of [['#1a1016', -4, 16], ['#c8a878', 0, 8], ['#e8d0a0', 0, 4]]) { ctx.fillStyle = color; for (let x = -40; x < fx - 40 + shake; x += 4) ctx.fillRect(x, Math.round((top + tall - 40 + (fx - x) * 0.03) / 4) * 4 + up + (Math.sin(since * 70) > 0 ? 2 : 0), 4, thick); }
  posed(ctx, battle, member, fx + shake, top + tall + feet, pose, 8, side > 0);
  ctx.restore();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (text) {
    const shown = text.slice(0, Math.ceil(clamp01((since - 0.12) / 0.5) * text.length));
    const lines = wrapped(ctx, text, 28, 400);
    let left = shown.length;
    const tx = side < 0 ? 410 : 230;
    lines.forEach((line, i) => {
      const part = line.slice(0, Math.max(0, left));
      left -= line.length + 1;
      if (part) drawText(ctx, part, tx + Math.round(Math.sin(since * 53 + i)) * (since < 0.5 ? 2 : 0), top + tall / 2 - lines.length * 16 + i * 32 + (side < 0 ? -4 : -18), { size: 28, align: 'center', color: '#ffffff', outline: INK });
    });
  }
  ctx.restore();
}
// A quiet line under the picture, in the black: who, and what they say.
function caption(ctx, member, text, since, fade = 1) {
  if (!text || since < 0 || fade <= 0) return;
  ctx.globalAlpha = clamp01(fade);
  drawText(ctx, member.name ?? '', 320, 414, { size: 20, align: 'center', color: member.color ?? '#ffffff', outline: INK });
  drawText(ctx, text.slice(0, Math.ceil(clamp01(since / Math.max(0.3, text.length / 34)) * text.length)), 320, 436, { size: 28, align: 'center', color: '#fff6e8', outline: INK });
  ctx.globalAlpha = 1;
}

// ---------- all of it, over the whole screen ----------

// (Called by the stage last of all, with the screen's own pixels: 640 x 480.) True while it has the screen.
export function drawCinema(ctx, battle, st, drawDragon) {
  const d = st.dive;
  if (!d || d.ended) return false;
  const N = NOVA;
  const n = d.nova;
  const t = d.t;
  const cine = ease(d.cine);
  const bar = Math.round(BAR * cine);
  const inside = t >= d.inAt && (n < 0 || n < N.BURST);
  const cards = n >= N.STOP && n < N.BURST;
  const after = n >= N.FADE;
  const cam = camera(d);
  const sx = n >= 0 && n < N.STOP ? 0 : st.sx;
  const sy = n >= 0 && n < N.STOP ? 0 : st.sy;
  const toScreen = (x, y) => ({ x: 320 + (x - cam.x) * cam.z * 2 + sx * 2, y: (bar + H / 2) * 2 + (y - cam.y) * cam.z * 2 + sy * 2 });
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // The panel goes; the bars close.
  ctx.fillStyle = `rgba(0, 0, 0, ${cine.toFixed(3)})`;
  ctx.fillRect(0, 0, 640, 480);
  if (cards) {
    drawCards(ctx, battle, d, n);
    ctx.restore();
    return true;
  }
  // The picture, through the camera.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, bar * 2, 640, H * 2);
  ctx.clip();
  ctx.translate(Math.round(320 + sx * 2), Math.round((bar + H / 2) * 2 + sy * 2));
  ctx.scale(cam.z * 2, cam.z * 2);
  ctx.translate(-cam.x, -cam.y);
  if (inside) drawInsideSet(ctx, battle, st, d);
  else if (after) drawAfter(ctx, battle, st, d, drawDragon);
  else if (n >= N.BURST) {
    battle.backdrop(ctx, battle.time, H, battle);
    // (The sky behind it lit cold by it.)
    ctx.fillStyle = `rgba(30, 60, 150, ${(0.4 * easeOut((n - N.BURST) / 0.5)).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    drawDragon();
    for (const member of battle.party) {
      if (member === d.hero) continue;
      const at = d.at.get(member);
      // (Thrown back on their heels by it, an arm up.)
      const pose = member === d.ves ? { lean: -2, crouch: 1, weapon: { kind: 'umbrellaOpen', angle: 1.0, arm: 1.2, reach: 0.9 } } : member === d.bram ? { lean: -2, crouch: 2, arm: { angle: 0.6, reach: 1 } } : {};
      posed(ctx, battle, member, at.x - 4, at.y, { ...pose, tint: { color: '#05040c', alpha: 0.7 } });
    }
    blownFire(ctx, n - N.BURST);
  } else {
    drawCage(ctx, battle, st, d, drawDragon);
  }
  // Into the fire, and through it.
  if (n < 0 && t > d.inAt - 0.35 && t < d.inAt + 0.4) {
    ctx.setTransform(2, 0, 0, 2, 0, bar * 2);
    fireWipe(ctx, (t - (d.inAt - 0.35)) / 0.36, t);
  }
  ctx.restore();

  // The light over it all.
  const c = lightBuffer();
  let lightAlpha = 1;
  if (inside) {
    const heart = toScreen(HEART.x, HEART.y);
    const dim = n >= 0 ? 1 - ease(n / 0.8) : 1;
    halo(c, heart.x / 4, heart.y / 4, 62 * cam.z * (0.9 + 0.3 * d.squeeze), FIRE_BANDS.slice(0, 2));
    if (dim < 1) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = `rgba(0, 0, 0, ${(1 - dim).toFixed(3)})`; c.fillRect(0, 0, 160, 120); c.globalCompositeOperation = 'lighter'; }
    if (d.lightAt) {
      const at = toScreen(d.lightAt.x, d.lightAt.y);
      const flick = d.leg === 1 && d.wallT < WALL.VES ? 0.55 + 0.45 * Math.abs(Math.sin(t * 29)) : 1;
      let r = (1.5 + 5.5 * d.light + (d.kick > 0 ? 1.2 : 0)) * flick * cam.z * 0.8;
      if (n >= 0) {
        // (Drawn in to one point; then, at the very last, a glint.)
        r = lerp(r, 1.3, ease(n / 1.0));
        if (n > N.STOP - 0.3) r += 2.2 * Math.sin(((n - (N.STOP - 0.3)) / 0.3) * Math.PI);
      }
      novaLight(c, at.x / 4, at.y / 4, r, t);
    }
  } else if (n >= N.BURST && !after) {
    const k = n - N.BURST;
    const at = toScreen(CHEST.x, CHEST.y - 6);
    const x = at.x / 4;
    const y = at.y / 4;
    // Out between every rib, all the way round, and turning.
    const reach = 34 + 190 * easeOut(k / 0.8);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + hash(i) * 0.22 + k * 0.05 * (i % 2 ? 1 : -1);
      const len = reach * (0.55 + 0.45 * hash(i + 3));
      const strength = 0.2 + 0.2 * Math.sin(n * 23 + i * 2);
      beam(c, x, y, a, len, 0.018 + 0.05 * hash(i + 5), `rgba(120, 180, 255, ${strength.toFixed(3)})`);
      beam(c, x, y, a, len * 0.7, 0.01 + 0.02 * hash(i + 5), `rgba(255, 255, 255, ${(strength + 0.15).toFixed(3)})`);
    }
    novaLight(c, x, y, 7 + 22 * easeOut(k / 1.2) + 60 * easeIn((n - N.WHITE) / (N.FULL - N.WHITE)), n);
    // The blow going out through the air, past the bars.
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const u = k - i * 0.16;
      if (u < 0 || u > 1.2) continue;
      c.strokeStyle = `rgba(${i === 1 ? '110, 170, 255' : '220, 238, 255'}, ${(0.9 * (1 - u / 1.2)).toFixed(3)})`;
      c.lineWidth = 5 - i * 1.5 + 4 * (1 - u / 1.2);
      c.beginPath();
      c.ellipse(x, y, 6 + u * 190, (6 + u * 190) * 0.78, 0, 0, Math.PI * 2);
      c.stroke();
    }
    // Then out of its eyes and its mouth.
    if (n >= N.EYES) {
      const e = easeOut((n - N.EYES) / 0.6);
      const A = wyrmArt().final;
      const spot = A.at[A.at.length - 1];
      const hx = Math.round(st.headX / 2);
      for (const [i, eye] of spot.eyes.entries()) {
        const p = toScreen((eye[0] + hx) * 2, (eye[1] + st.boxTop) * 2);
        beam(c, p.x / 4, p.y / 4, i ? -0.7 : Math.PI + 0.7, 16 + e * 180, 0.07, 'rgba(150, 200, 255, 0.5)');
        beam(c, p.x / 4, p.y / 4, i ? -0.7 : Math.PI + 0.7, 12 + e * 150, 0.03, 'rgba(255, 255, 255, 0.9)');
        halo(c, p.x / 4, p.y / 4, 7 + 4 * e, BLUE_BANDS);
      }
      const m = toScreen((spot.mouth[0] + hx) * 2, (spot.mouth[1] + st.boxTop) * 2);
      beam(c, m.x / 4, m.y / 4 - 1, -Math.PI / 2, 10 + e * 130, 0.16, 'rgba(150, 200, 255, 0.45)');
      beam(c, m.x / 4, m.y / 4 - 1, -Math.PI / 2, 8 + e * 110, 0.07, 'rgba(255, 255, 255, 0.85)');
      halo(c, m.x / 4, m.y / 4, 12 + 6 * e, BLUE_BANDS);
    }
    // To white: it grows out of the middle till there's nothing else.
    if (n >= N.WHITE) {
      const grow = easeIn((n - N.WHITE) / (N.FULL - N.WHITE));
      c.globalCompositeOperation = 'source-over';
      for (const [extra, alpha] of [[16, 0.3], [8, 0.6], [0, 1]]) {
        c.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        c.beginPath();
        c.arc(x, y, grow * 215 + extra * grow, 0, Math.PI * 2);
        c.fill();
      }
    }
    lightAlpha = Math.max(0.6, flashScale());
  } else if (after) {
    // What's left of it on him, going.
    const at = toScreen(AFTER_AT.hero.x + 8, AFTER_AT.hero.y - 12);
    novaLight(c, at.x / 4, at.y / 4, 1.5 * (1 - ease((n - N.FADE - 1) / 4)) * cam.z, n * 0.6, 0.7);
    // And over them the smoke has opened: a little cold light coming down where there was none for a hundred years.
    const sky = ease((n - N.FADE) / 2.5);
    const top = toScreen(150, 0);
    c.globalAlpha = sky;
    halo(c, top.x / 4, top.y / 4 - 6, 64 * cam.z, [[1, 'rgba(40, 70, 170, 0.10)'], [0.62, 'rgba(80, 120, 220, 0.10)'], [0.32, 'rgba(160, 195, 255, 0.12)']]);
    beam(c, top.x / 4, top.y / 4 - 20, Math.PI / 2 + 0.03, 150, 0.2, 'rgba(110, 150, 255, 0.07)');
    beam(c, top.x / 4, top.y / 4 - 20, Math.PI / 2 + 0.03, 150, 0.1, 'rgba(170, 200, 255, 0.07)');
    c.globalAlpha = 1;
  } else {
    // The cage: its fire's own glow, bigger with every crack, and a glare on each.
    const at = toScreen(CHEST.x, CHEST.y - 4);
    const since = d.crackAt !== undefined ? t - d.crackAt : 9;
    halo(c, at.x / 4, at.y / 4, (18 + 30 * d.q + 26 * Math.max(0, 1 - since / 0.4)) * cam.z * (0.92 + 0.08 * Math.sin(t * 13)), FIRE_BANDS.slice(0, 2 + (since < 0.25 ? 2 : 0)));
  }
  // (Only Nova's burst is let out over the bars.)
  ctx.save();
  if (!(n >= N.BURST && !after)) { ctx.beginPath(); ctx.rect(0, bar * 2, 640, H * 2); ctx.clip(); }
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = lightAlpha;
  ctx.drawImage(LB, 0, 0, 640, 480);
  ctx.restore();

  // A crack landing: one frame of the picture's negative.
  if (d.card > 0 && flashy()) {
    ctx.globalCompositeOperation = 'difference';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, bar * 2, 640, H * 2);
    ctx.globalCompositeOperation = 'source-over';
  }

  // The white: whole, then going, slowly.
  if (n >= N.FULL - 0.1) {
    const white = n < N.FADE ? ease((n - (N.FULL - 0.1)) / 0.2) : 1 - ease((n - N.FADE) / (N.AFTER - N.FADE));
    if (white > 0.005) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(white * Math.max(0.6, flashScale())).toFixed(3)})`;
      ctx.fillRect(0, 0, 640, 480);
      // (In the white: the last of its fire going up, and out; and the star's five points, fading.)
      const w = n - N.FULL;
      if (n < N.FADE + 0.6) {
        const gone = ease((n - N.FADE + 0.4) / 1.0);
        ctx.globalAlpha = (1 - gone) * ease(w / 0.5);
        for (let i = 0; i < 10; i++) {
          const major = i % 2 === 0;
          const a = -Math.PI / 2 + (i * Math.PI) / 5 + w * 0.04;
          const len = (major ? 330 : 120) * (0.8 + 0.4 * hash(i + 2)) * (1 - 0.25 * ease(w / 2));
          ctx.fillStyle = major ? '#d6ebff' : '#e6f3ff';
          ctx.beginPath();
          ctx.moveTo(320 + Math.cos(a + 1.57) * 6, 240 + Math.sin(a + 1.57) * 6);
          ctx.lineTo(320 + Math.cos(a) * len, 240 + Math.sin(a) * len);
          ctx.lineTo(320 + Math.cos(a - 1.57) * 6, 240 + Math.sin(a - 1.57) * 6);
          ctx.fill();
        }
        for (let i = 0; i < 16; i++) {
          const u = clamp01(w * (0.3 + 0.25 * hash(i)) - hash(i + 2) * 0.3);
          if (u <= 0 || u >= 1) continue;
          ctx.globalAlpha = (1 - u) * (1 - gone);
          ctx.fillStyle = u < 0.5 ? '#ffae3c' : '#de5a16';
          ctx.fillRect(Math.round((200 + hash(i + 4) * 240 + Math.sin(w * 2 + i) * 10) / 4) * 4, Math.round((330 - u * 200 - hash(i + 6) * 60) / 4) * 4, 4, 4);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  // His friends, across the screen, when the fire has him down.
  if (d.leg === 1 && n < 0) {
    const w = d.wallT;
    const away = w > WALL.RISE ? (w - WALL.RISE) / 0.3 : 0;
    if (d.bram) cutIn(ctx, battle, d, d.bram, { top: 300, side: 1, k: (w - WALL.BRAM) / 0.22, away, since: w - WALL.BRAM, colors: ['#0e2a1a', '#2f6b45', '#4a9a5a', '#8ad07a', '#1f4a30'], feet: 22, text: lineOf(battle, 'last_blow: bramble'), pose: { lean: -2 - (Math.sin(w * 14) > 0 ? 1 : 0), crouch: 1 + (Math.sin(w * 14) > 0 ? 1 : 0), arm: { angle: 1.4, reach: 1.25 } } });
    if (d.ves) cutIn(ctx, battle, d, d.ves, { top: 62, side: -1, k: (w - WALL.VES) / 0.22, away, since: w - WALL.VES, colors: ['#1c1838', '#9a7ad8', '#d8f0fa', '#ffffff', '#4a3a80'], feet: 44, text: lineOf(battle, 'last_blow: vesper'), pose: { lean: 1, crouch: 1, dx: Math.round(Math.sin(w * 30)), weapon: { kind: 'umbrellaOpen', angle: 1.3 + Math.sin(w * 26) * 0.06, arm: 1.35, reach: 1.1 } } });
  }

  // What to do, and how far along it is.
  if (n < 0) {
    const rip = !d.ripped;
    if (rip || t >= d.inAt + 0.3) {
      const down = d.leg === 1 && d.wallT < WALL.RISE;
      const pulse = Math.floor(battle.time * 8) % 2 === 0 || d.kick > 0 || (rip && d.holding);
      const jx = down ? Math.round(Math.sin(t * 61)) * 3 : 0;
      const jy = down ? Math.round(Math.sin(t * 47)) * 2 : 0;
      if (cine > 0.9 && !(d.leg === 1 && d.wallT > WALL.BRAM)) {
        drawText(ctx, rip ? 'HOLD Z!' : 'MASH Z!', 320 + jx, 418 + jy, { size: pulse ? 30 : 26, align: 'center', color: down ? (pulse ? '#ff5a3c' : '#a8200c') : pulse ? '#fff6d6' : '#ffae3c', outline: '#1a1424' });
        const x = 232 + jx;
        const y = 452 + jy;
        const w = 176;
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(x - 3, y - 3, w + 6, 16);
        ctx.fillStyle = '#3a1208';
        ctx.fillRect(x, y, w, 10);
        ctx.fillStyle = rip ? (d.kick > 0 ? '#ffffff' : '#fff0b4') : down ? '#9ad8ff' : d.kick > 0 ? '#ffffff' : ICE;
        const share = rip ? d.q : down ? WALL_AT * (0.86 + 0.14 * Math.abs(Math.sin(t * 19))) : d.p;
        ctx.fillRect(x, y, Math.round(w * Math.min(1, share)), 10);
        if (rip) { ctx.fillStyle = '#1a1424'; ctx.fillRect(x + Math.round(w / 3) - 1, y, 2, 10); ctx.fillRect(x + Math.round((w * 2) / 3) - 1, y, 2, 10); }
      }
    }
  }
  // After: one quiet line each.
  if (after) {
    if (d.bram) caption(ctx, d.bram, lineOf(battle, 'last_blow_after: bramble'), n - N.BRAM, d.ves ? (N.VES - 0.15 - n) / 0.25 : (N.OUT - n) / 0.4);
    if (d.ves) caption(ctx, d.ves, lineOf(battle, 'last_blow_after: vesper'), n - N.VES, (N.OUT - n) / 0.4);
    // And dark.
    const dark = ease((n - N.OUT) / (N.END - N.OUT - 0.2));
    if (dark > 0.005) { ctx.fillStyle = `rgba(4, 2, 4, ${dark.toFixed(3)})`; ctx.fillRect(0, 0, 640, 480); }
  }
  ctx.restore();
  return true;
}
