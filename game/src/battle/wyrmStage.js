import { UI_SCALE as S } from '../config.js';
import { textFile } from '../engine/textLoader.js';
import { makeSprite } from '../engine/sprite.js';
import { sfx } from '../audio/music.js';
import * as hud from './hud.js';
import { flashScale } from '../state/settings.js';
import * as feel from './battleFeel.js';
import { wyrmArt, whiteOf } from './wyrmArt.js';
import { updateDive, drawInRibs, drawCinema } from './wyrmNova.js';

// THE CINDERWYRM's stage (5 Dec 2026; src/data/enemies/cinderwyrm.js: every
// one of its phases has `stage: 'wyrm'`). It is never a sprite standing at the
// side: this draws all of it, and only part of it ever fits on the stage.
//
// Nothing here paints the dragon. Every part of it is a picture made ahead of
// time (src/data/art/cinderwyrmBattle.js, unpacked once by wyrmArt.js); each
// frame this only picks which pictures and where they go, so a frame costs a
// couple of dozen drawImage calls however big it is.
//
// THE NORMAL PHASES (watching, wings open, the old fire): reared up at the
// right of the stage, the fire burning inside its burnt-open ribs, its neck
// going up off the top and coming back down so its head hangs over the top
// left corner of the box, the back of its jaw behind the box.
//   - it breathes: the belly swells, the ribs part, the fire in them flickers
//     and swells with the breath; its head drifts and bobs; it blinks
//   - on your turns its eye is narrowed, on its own it's wide
//   - its attacks move it: before a breath the head rears back and the fire
//     climbs its throat, then it thrusts down and the jaw drops (read off the
//     Jets in the box); wyrmPulse('beat') throws the wings up and brings them
//     down; wyrmPulse('claw') lifts its hand over the box and slams it down;
//     wyrmPulse('heart') makes the fire in its ribs jump
//   - wings open: it throws them up and roars; from then they beat slowly
//   - the old fire: a flash, splits open all over it with the fire showing
//     through, the fire in its ribs white-hot, its head hanging lower
// THE LAST PHASE: it takes off. It crouches, the wings come down, and it goes
// straight up off the top of the stage. Then it comes down again far back,
// facing you: its wings sweep round both sides of the box and shut (a flash,
// the stage shakes), its head comes down over the top, the box inside its rib
// cage with the fire either side.
//   - the wings and ribs follow the box's sides, so when an attack squeezes
//     or tears the box, it's the dragon doing it
//   - megaCue (below) is what the last phase's attacks ask of it
//   - its ultimate (wyrmMegaFinale) leaves what it wants shown on the box as
//     `box.tear.wyrmMega`: its line in a bubble, the last flash
//   - beaten, the fire goes out in its ribs, the wings fall open and it sinks
// THE LAST BLOW: its ultimate ends in a climb up its body (the attack's:
// wyrmClimb in attacks/cinderwyrmMega.js; while it lasts Bramble stands at the
// foot of the box with the rope's end, and this gives your shadow the ROPE),
// and at the top the fight is ended, not by a last hit, but by the whole
// screen being handed to src/battle/wyrmNova.js (draft, 5 Dec 2026): the hero
// wrenches its ribs apart (HOLD Z), walks into the fire in its chest (MASH Z),
// is nearly beaten there till Bramble's rope and Ves's wind have hold of him,
// and lets NOVA go from inside it. Read that file's own notes for all of it.
// (It is Nova, the hero's own star, whether or not Nova is in his spell
// notches. Nothing to do with his sword.)

// Where the box sits: in the normal phases under its jaw; in the last, lower,
// inside its ribs. Each attack moves the box there as it starts.
export const WYRM_BOX = { x: 120, y: 64, w: 80, h: 80 };
export const MEGA_BOX = { x: 120, y: 72, w: 80, h: 80 };
export function wyrmBox(box) {
  Object.assign(box, WYRM_BOX);
  return box;
}
export function megaBox(box) {
  Object.assign(box, MEGA_BOX);
  return box;
}
// Its mouth when it breathes (the stage's pixels): the box's top left corner.
export const WYRM_MOUTH = { x: WYRM_BOX.x - 4, y: WYRM_BOX.y - 4 };

// What the last phase's attacks ask of it. Set every frame by whichever attack
// is playing (anything left alone goes back to rest); read and cleared here.
//   wingL, wingR   0 (reared back) .. 1 (round the box); a little over 1 slams it in
//   jaw, throat    0..1
//   headX          its head along the top of the box (pixels)
//   eye            0..1: its eyes wide
//   glow           how hot it burns (1 at rest)
//   shake          seconds of shaking to add (once); shakeSize how hard
//   flash          0..1: a flash over the stage (once)
const REST = { wingL: null, wingR: null, jaw: 0, throat: 0, headX: 0, tilt: 0, eye: 0, glow: null, shake: 0, shakeSize: 3, flash: 0 };
const CUE = { ...REST };
export function megaCue(what) {
  Object.assign(CUE, what);
}
// What the normal phases' attacks ask of it, once each: 'beat' (the wings go up
// for `lead` seconds, then come down), 'claw' (its hand goes up over the box
// for `lead` seconds, then slams), 'heart' (the fire in its ribs jumps),
// 'shiver' (its wings shake for `lead` seconds).
const PULSES = [];
export function wyrmPulse(kind, lead = 0.45) {
  if (PULSES.length < 8) PULSES.push({ kind, lead });
}

const finale = (battle) => (battle.phase === 'dodge' ? hud.BOX.tear?.wyrmMega ?? null : null);
const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const hash = (i) => { const n = Math.sin(i * 127.1) * 43758.5453; return n - Math.floor(n); };
const pick = (list, u) => list[Math.max(0, Math.min(list.length - 1, Math.round(u * (list.length - 1))))];
// The wing pictures aren't evenly spaced (more of them near shut): which one is nearest `w`.
const FINAL_WINGS = [0, 0.2, 0.4, 0.6, 0.8, 0.92, 1, 1.1];
const NORMAL_WINGS = [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1];
const nearest = (steps, w) => { let best = 0; for (let i = 1; i < steps.length; i++) if (Math.abs(steps[i] - w) < Math.abs(steps[best] - w)) best = i; return best; };

// The take-off, in seconds from the last phase's start.
const CROUCH = 0.5;
const LAUNCH = 0.85;
const GONE = 1.5;
const FALL_AT = 1.9;
const LAND = 3.0;
const SLAM_AT = 3.25;
const EYE_AT = 3.45;
const ENTER_END = 3.7;

const EMBER = ['#8a2a0c', '#de5a16', '#ffae3c', '#fff0b4'];
const WARM = '255, 236, 200';

const BLANK = () => makeSprite(Array.from({ length: 26 }, () => '.'.repeat(44)), {});
// Where blows land and numbers pop (the middle of an empty sprite): its ribs, or its head in the last phase.
const SPOT = {
  coiled: { x: 276, y: 74 },
  risen: { x: 276, y: 74 },
  old: { x: 276, y: 74 },
  mega: { x: 160, y: 40 },
};

// Draws picture `pic` (art pixels, double size), moved by (dx, dy) art pixels.
function put(ctx, pic, dx = 0, dy = 0) {
  ctx.drawImage(pic.c, (pic.x + dx) * 2, (pic.y + dy) * 2, pic.w * 2, pic.h * 2);
}
// A banded light centred on art (x, y), `a` strong.
function light(ctx, pic, x, y, a) {
  if (a <= 0.02) return;
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(pic.c, Math.round(x - pic.w / 2) * 2, Math.round(y - pic.h / 2) * 2, pic.w * 2, pic.h * 2);
  ctx.globalAlpha = 1;
}

// A breath of its fire in the box (the Jet of src/battle/attacks/cinderwyrm.js), by its shape:
// the fire climbs its throat while the jet warns, and its jaw is open while it pours.
function breathing(battle) {
  let jaw = 0;
  let throat = 0;
  if (battle.phase !== 'dodge') return { jaw, throat };
  for (const b of battle.bullets ?? []) {
    if (b.a0 === undefined || b.pour === undefined || b.warn === undefined) continue;
    if (b.age < b.warn) throat = Math.max(throat, b.age / b.warn);
    else if (b.age < b.warn + b.pour) { jaw = 1; throat = 1; }
  }
  return { jaw, throat };
}

function jolt(st, seconds, size) {
  st.shake = Math.max(st.shake, seconds);
  st.shakeSize = size;
}

// --- The normal phases: which pictures, and how it's moving ---
function updateNormal(battle, st, dt) {
  const foe = battle.phased;
  const at = st.at;
  const mode = st.mode === 'mega' ? 'old' : st.mode;
  const dodging = battle.phase === 'dodge' || battle.phase === 'defeat';
  const once = (key, when, fn) => { if (!st.done[key] && at >= when) { st.done[key] = true; fn(); } };
  const toward = (key, want, rate) => { st[key] += (want - st[key]) * Math.min(1, dt * rate); };
  const hit = (foe?.flash ?? 0) > 0;
  const breath = breathing(battle);

  // What its attacks asked for.
  for (const p of PULSES.splice(0)) {
    if (p.kind === 'beat') st.beat = { t: 0, lead: p.lead };
    else if (p.kind === 'claw') st.claw = { t: 0, lead: p.lead };
    else if (p.kind === 'heart') st.heart = 1;
    else if (p.kind === 'shiver') st.shiver = p.lead;
  }

  // Its head: drifting at rest; reared back while the fire climbs, thrust down while it pours.
  let pose = (mode === 'old' ? 0.56 : 0.5) + 0.1 * Math.sin(st.t * 0.55) + 0.035 * Math.sin(st.t * 1.7);
  let jaw = mode === 'coiled' ? 0.08 : 0.2 + 0.06 * Math.sin(st.t * 1.15);
  let rate = 2.2;
  if (breath.jaw > 0) { pose = 0.96; jaw = 1; rate = 14; } else if (breath.throat > 0) { pose = 0.5 - 0.42 * ease(breath.throat * 1.6); jaw = 0.2 + 0.2 * breath.throat; rate = 7; }
  let wing = mode === 'coiled' ? 0.3 + 0.04 * Math.sin(st.t * 0.9) : 0.2 + 0.14 * Math.sin(st.t * 1.5);
  let wingRate = 5;
  let arm = 0;
  let lift = 0;
  let eye = hit ? 2 : dodging ? (mode === 'coiled' ? 1 : 2) : mode === 'old' ? 1 : mode === 'coiled' ? 0 : 1;

  // As the fight opens: its eye shut, its head low; then the eye comes open.
  if (st.mode === 'coiled' && !st.prev && battle.phase === 'bossIntro') {
    if (at < 1.5) { eye = -1; pose = 0.66; }
    once('wake', 1.5, () => jolt(st, 0.2, 2));
  }
  // WINGS OPEN (3.2 s): it draws its head down and its wings in; rears; and roars, the wings thrown
  // open, rings of it going out over the stage, the ash storm coming in on the roar.
  if (st.mode === 'risen' && st.prev === 'coiled' && at < 3.0) {
    eye = 2;
    if (at < 0.7) { pose = 0.5 + 0.28 * ease(at / 0.6); wing = 0.3 + 0.2 * ease(at / 0.6); jaw = 0.05; lift = 2 * ease(at / 0.6); rate = 7; } else if (at < 1.0) { pose = 0.04; wing = 0; jaw = 0.25; rate = 14; wingRate = 14; lift = -1; } else if (at < 2.5) { pose = 0.26; jaw = 1; wing = at < 1.16 ? 1 : 0.08; wingRate = at < 1.16 ? 34 : 4; rate = 12; jolt(st, 0.1, 4); st.roar = at - 1.0; } else { pose = 0.4; jaw = 0.35; wing = 0.15; }
    once('roar', 1.0, () => { sfx('boom'); jolt(st, 0.6, 6); st.flash = Math.max(st.flash, 0.3); st.heart = 1; });
    if (at >= 2.5) st.roar = -1;
  }
  // THE OLD FIRE (3.2 s): its hand goes up, and it comes down on its claws with all its weight (the
  // ground splits, the sky goes dark); then its chest flares, beat after beat, and it splits all over.
  if (st.mode === 'old' && st.prev === 'risen' && at < 3.0) {
    eye = 2;
    if (at < 0.8) { arm = 1; pose = 0.5 - 0.3 * ease(at / 0.7); lift = -2 * ease(at / 0.7); jaw = 0.3; rate = 6; wing = 0.05; } else if (at < 1.5) { arm = 0; pose = 0.82; lift = 5 * (1 - ease((at - 0.95) / 0.5)); jaw = 0.1; rate = 16; wing = 0.6; wingRate = 20; } else { pose = 0.36; jaw = 0.7; rate = 6; wing = 0.2; }
    once('slam', 0.88, () => { sfx('boom'); jolt(st, 0.7, 7); st.dust = 1; st.flash = Math.max(st.flash, 0.35); });
    for (const [i, when] of [1.6, 1.95, 2.3].entries()) once(`flare${i}`, when, () => { st.heart = 1; sfx(i ? 'thud' : 'flare'); jolt(st, 0.25, 3 + i); if (!i) st.flash = Math.max(st.flash, 0.4); });
  }
  st.crack = st.mode === 'old' || st.mode === 'mega' ? (st.prev === 'risen' && st.mode === 'old' ? ease((at - 1.6) / 0.9) : 1) : 0;

  // A wingbeat: up for `lead`, down hard, back.
  if (st.beat) {
    const b = st.beat;
    b.t += dt;
    if (b.t < b.lead) { wing = 0; wingRate = 9; } else if (b.t < b.lead + 0.14) { wing = 1; wingRate = 40; if (!b.hit) { b.hit = true; jolt(st, 0.2, 3); } } else if (b.t > b.lead + 0.6) st.beat = null;
  }
  if (st.shiver > 0) { st.shiver -= dt; wing += 0.16 * Math.sin(st.t * 38); wingRate = 40; }
  // A claw: its hand up over the box for `lead`, then down.
  if (st.claw) {
    const c = st.claw;
    c.t += dt;
    if (c.t < c.lead) arm = ease(c.t / Math.min(0.5, c.lead * 0.7)); else if (c.t < c.lead + 0.5) { arm = 0; if (!c.hit) { c.hit = true; jolt(st, 0.25, 4); sfx('thud'); } } else st.claw = null;
  }
  st.heart = Math.max(0, st.heart - dt * 2.4);

  // Taking off (the last phase's first moments): crouch, wings down, gone.
  if (st.mode === 'mega') {
    eye = 2;
    if (at < CROUCH) { lift = 4 * ease(at / CROUCH); wing = 0; pose = 0.72; wingRate = 8; } else if (at < LAUNCH) { lift = 4; wing = 1; wingRate = 30; pose = 0.3; jaw = 1; rate = 10; } else { const k = (at - LAUNCH) / (GONE - LAUNCH); lift = 4 - 190 * k * k; wing = Math.sin(k * 14) > 0 ? 0.15 : 0.9; wingRate = 22; pose = 0.2; jaw = 0.6; }
    once('push', CROUCH, () => { sfx('whoosh'); });
    once('launch', LAUNCH, () => { sfx('boom'); jolt(st, 0.7, 6); st.dust = 1; });
  }

  toward('pose', pose, rate);
  toward('jaw', jaw, breath.jaw > 0 ? 16 : 7);
  toward('throat', Math.max(breath.throat, st.heart * 0.6), 8);
  toward('wing', Math.max(0, Math.min(1, wing)), wingRate);
  // (Its hand comes down much faster than it goes up.)
  toward('arm', arm, arm < st.arm ? 26 : 9);
  st.lift = lift;
  // It blinks.
  st.blink -= dt;
  if (st.blink < -0.13) st.blink = 2.5 + Math.random() * 4;
  st.eyeNow = eye < 0 || (st.blink < 0 && eye < 2) ? -1 : eye;
  st.hit = hit;
}

function drawNormal(ctx, battle, st) {
  const A = wyrmArt().normal;
  const G = wyrmArt().glow;
  const mode = st.mode === 'mega' ? 'old' : st.mode;
  const dy = Math.round(st.lift);
  // Breathing: in over two seconds, out over two.
  const br = 0.5 - 0.5 * Math.cos(st.t * 1.6);
  const hot = st.crack > 0.5 || st.heart > 0.3;
  const fi = Math.floor(st.t * 9) % A.fire.length;
  const bob = Math.round(Math.sin(st.t * 1.6 - 0.6) * 0.9);
  put(ctx, A.tail, 0, dy);
  put(ctx, A.wings[nearest(NORMAL_WINGS, st.wing)], 0, dy);
  put(ctx, A.haunch, 0, dy);
  put(ctx, (hot ? A.fireHot : A.fire)[fi], 0, dy);
  put(ctx, pick(A.trunk, br), 0, dy);
  if (st.crack > 0.02) {
    ctx.globalAlpha = st.crack * (0.65 + 0.35 * Math.max(0, Math.sin(st.t * 2.2)) ** 4);
    put(ctx, A.cracks, 0, dy);
    ctx.globalAlpha = 1;
  }
  const pi = Math.max(0, Math.min(A.head.length - 1, Math.round(st.pose * (A.head.length - 1))));
  const ji = Math.max(0, Math.min(A.head[0].length - 1, Math.round(st.jaw * (A.head[0].length - 1))));
  put(ctx, A.neck[pi], 0, dy + bob);
  const head = A.head[pi][ji];
  put(ctx, head, 0, dy + bob);
  const spot = A.at[pi][ji];
  if (st.eyeNow >= 0) put(ctx, A.eye[pi][st.eyeNow], 0, dy + bob);
  if (st.hit) { ctx.globalAlpha = 0.75; ctx.drawImage(whiteOf(head), head.x * 2, (head.y + dy + bob) * 2, head.w * 2, head.h * 2); ctx.globalAlpha = 1; }
  put(ctx, pick(A.arm, st.arm), 0, dy);
  // Its lights: the fire in its ribs on everything near, the fire in its throat, its eye.
  const flick = 0.85 + 0.15 * Math.sin(st.t * 13);
  ctx.globalCompositeOperation = 'lighter';
  light(ctx, G.big, 143, 36 + dy, (0.2 + 0.14 * br + 0.2 * st.crack + 0.3 * st.heart) * flick);
  light(ctx, G.mid, spot.mouth[0], spot.mouth[1] + dy + bob, (0.5 * st.throat + 0.4 * st.jaw * (st.jaw > 0.5 ? 1 : 0)) * flick);
  if (st.eyeNow === 2) light(ctx, G.small, spot.eye[0], spot.eye[1] + dy + bob, 0.55 * flick);
  ctx.globalCompositeOperation = 'source-over';
  // Its roar: rings going out from its mouth, in steps.
  if (st.roar >= 0 && st.roar < 1.5) {
    for (let k = 0; k < 3; k++) {
      const u = st.roar * 1.1 - k * 0.22;
      if (u < 0 || u > 1) continue;
      const r = 10 + u * 150;
      ctx.fillStyle = `rgba(232, 226, 210, ${(0.7 * (1 - u)).toFixed(3)})`;
      const n = Math.max(10, Math.round(r * 0.5));
      for (let i = 0; i < n; i++) {
        const a = Math.PI * 0.55 + (i / n) * Math.PI * 0.95;
        ctx.fillRect(Math.round((spot.mouth[0] * 2 + Math.cos(a) * r) / 4) * 4, Math.round(((spot.mouth[1] + dy) * 2 + Math.sin(a) * r * 0.8) / 4) * 4, 4, 4);
      }
    }
  }
  // Smoke from its nostril, going up.
  if (dy > -20) {
    for (let k = 0; k < 5; k++) {
      const u = (st.t * 0.36 + k / 5) % 1;
      const size = 1 + Math.floor(u * 3);
      ctx.fillStyle = `rgba(150, 140, 132, ${(0.3 * (1 - u)).toFixed(3)})`;
      ctx.fillRect(Math.round(spot.nostril[0] - 2 * u + Math.sin(st.t * 1.4 + k * 2.3) * (1 + u * 2)) * 2, Math.round(spot.nostril[1] + dy + bob - 2 - u * 16) * 2, size * 2, size * 2);
    }
  }
  // The dust it kicks up as it goes.
  if (st.dust > 0.02) {
    for (let i = 0; i < 14; i++) {
      const u = 1 - st.dust;
      const x = 110 + hash(i) * 50 + (hash(i + 9) - 0.5) * 90 * u;
      ctx.fillStyle = `rgba(110, 98, 90, ${(0.6 * st.dust).toFixed(3)})`;
      ctx.fillRect(Math.round(x) * 2, Math.round(78 - hash(i + 20) * 26 * u) * 2, 6 + (i % 3) * 2, 4 + (i % 2) * 2);
    }
  }
}

// --- THE LAST BLOW: the dive ---
// (draft, 5 Dec 2026) All of it is src/battle/wyrmNova.js now: the cage, the fire inside, Nova, and after.
// It takes the whole screen while it plays (drawUi, below); only the climb's rope is still here.
// Where Bramble stands with the rope (the stage's pixels; feet).
const ROPE_AT = { x: 96, y: 160 };

// The climb (the attack runs it): the rope in your shadow's hand, Bramble at the foot of it.
function updateClimb(battle, st) {
  if (st.roped) return;
  st.roped = true;
  battle.giveAbility('rope');
  for (const member of battle.party) if (member.hp <= 0) member.hp = 1;
  const bram = battle.party.find((m) => m.id === 'bramble' && !m.hurt) ?? null;
  if (bram) {
    st.ropeMan = { who: bram, from: battle.memberFeet(bram), t: 0 };
    bram.offstage = true;
    battle.addPopup('Tied!', ROPE_AT.x, ROPE_AT.y - 52, '#ffd25e');
  }
}

// A party member's own sprite at feet (x, y), leaning.
function drawFigure(ctx, member, x, y, { lean = 0 } = {}) {
  const w = member.sprite.width * 2;
  const h = member.sprite.height * 2;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (lean) ctx.rotate(lean);
  ctx.drawImage(member.sprite, -w / 2, -h, w, h);
  ctx.restore();
}

// The climb: Bramble at the foot of the box, leaning back on the rope's end. And, after the last blow,
// the dark lifting off what's left.
function drawDiveOver(ctx, battle, st) {
  const W = 320;
  const H = hud.STAGE_HEIGHT;
  const man = st.ropeMan;
  if (man && man.who.offstage) {
    const k = ease(man.t);
    const x = man.from.x + (ROPE_AT.x - man.from.x) * k;
    const y = man.from.y + (ROPE_AT.y - man.from.y) * k - (k < 1 ? Math.abs(Math.sin(st.t * 16)) * 3 : 0);
    if (k >= 1 && finale(battle)?.climb) {
      ctx.fillStyle = '#c8a878';
      for (let i = 0; i <= 7; i++) ctx.fillRect(Math.round((x + 6 + (116 - x - 6) * (i / 7)) / 2) * 2, Math.round((y - 22 + (146 - y + 22) * (i / 7) + Math.sin((i / 7) * Math.PI) * 3) / 2) * 2, 2, 2);
    }
    drawFigure(ctx, man.who, x, y, { lean: k >= 1 ? -0.22 + Math.sin(st.t * 9) * 0.02 : 0 });
  }
  if (st.blackout > 0.01) { ctx.fillStyle = `rgba(4, 2, 4, ${st.blackout.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
}

// --- The last phase: which pictures, and how it's moving ---
function updateFinal(battle, st, dt) {
  const foe = battle.phased;
  const entering = st.at < ENTER_END;
  const dodging = battle.phase === 'dodge' || battle.phase === 'defeat';
  const beaten = foe?.state === 'defeated';
  // Where its wings want to be: shut round the box on its turns, a little lifted on yours.
  const sway = 0.05 * Math.sin(st.t * 1.6);
  const rest = entering ? (st.at < LAND ? 0.1 + 0.25 * Math.max(0, Math.sin(st.at * 9)) : 1.1) : dodging ? 1 + sway * 0.6 : 0.82 + sway;
  const wantL = beaten ? 0.12 : CUE.wingL ?? rest;
  const wantR = beaten ? 0.12 : CUE.wingR ?? rest;
  // (A heavy spring: they overshoot a touch and settle, like something with weight.)
  for (const [c, v, want] of [['wingL', 'vL', wantL], ['wingR', 'vR', wantR]]) {
    st[v] += ((want - st[c]) * 70 - st[v] * 11) * dt;
    st[c] += st[v] * dt;
  }
  const toward = (key, want, rate) => { st[key] += (want - st[key]) * Math.min(1, dt * rate); };
  toward('jaw', beaten ? 0 : CUE.jaw, 9);
  toward('throat', beaten ? 0 : CUE.throat, 6);
  toward('headX', beaten ? 0 : CUE.headX, 4);
  toward('eye', CUE.eye, 5);
  toward('glow', CUE.glow ?? (dodging ? 1 : 0.8), 4);
  if (CUE.shake) jolt(st, CUE.shake, CUE.shakeSize);
  if (CUE.flash) st.flash = Math.max(st.flash, CUE.flash);
  Object.assign(CUE, REST);

  // Coming down: the wings shut round the box (a boom, a flash, a shake), then its eyes.
  if (!st.slammed && st.at >= SLAM_AT) {
    st.slammed = true;
    jolt(st, 0.6, 5);
    st.flash = 0.7;
    sfx('boom');
  }
  if (!st.eyed && st.at >= EYE_AT) {
    st.eyed = true;
    jolt(st, 0.25, 3);
    sfx('flare');
  }
  // Beaten: rocked while the battle's own last bursts go off, then everything comes down.
  if (beaten && foe.leftAt !== undefined && battle.time < foe.leftAt) jolt(st, 0.1, 3);
  const fin = finale(battle);
  st.spent = beaten && foe.leftAt !== undefined ? ease((battle.time - foe.leftAt) / 2.6) : fin?.spent ?? 0;
  st.fall = entering ? -100 * (1 - ease((st.at - FALL_AT) / (LAND - FALL_AT))) ** 2 : 0;
  st.headDrop = entering ? -14 * (1 - ease((st.at - LAND + 0.2) / 0.6)) : 0;
  st.eyeFlare = Math.max(st.eye, fin?.eye ?? 0, entering && st.at > EYE_AT ? 1 : 0);
  st.blink -= dt;
  if (st.blink < -0.13) st.blink = 2.5 + Math.random() * 4;
  st.eyeNow = st.spent > 0.6 || st.fireOut || (entering && st.at < EYE_AT) ? -1 : (foe?.flash ?? 0) > 0 || st.eyeFlare > 0.5 ? 2 : st.blink < 0 ? -1 : dodging ? 1 : 0;
  st.hit = (foe?.flash ?? 0) > 0 && !beaten;
  const b = dodging && !beaten && !st.dive && !finale(battle)?.climb ? hud.BOX : MEGA_BOX;
  // How far each side of it has gone with the box's sides (art pixels).
  // (In the dive its ribs are cracked, then hauled, then blown apart: `open` art pixels.)
  const open = Math.round((st.dive?.openNow ?? 0) * 2) / 2;
  st.dxL = Math.round((b.x - MEGA_BOX.x) / 2) - open;
  st.dxR = Math.round((b.x + b.w - MEGA_BOX.x - MEGA_BOX.w) / 2) + Math.round(open * 1.6) / 2;
  if (st.blackout > 0 && beaten) st.blackout = Math.max(0, st.blackout - dt * 0.7);
  st.boxTop = Math.round((b.y - MEGA_BOX.y) / 2);
}

function drawFinal(ctx, battle, st) {
  const A = wyrmArt().final;
  const G = wyrmArt().glow;
  const alive = st.fireOut ? 0 : 1 - st.spent;
  const sink = Math.round(st.spent * 26);
  const dy = Math.round(st.fall) + sink;
  const br = Math.round(Math.sin(st.t * 1.6) * 0.8);
  const flick = 0.85 + 0.15 * Math.sin(st.t * 13);
  const fi = Math.floor(st.t * 9) % A.fireL.length;
  const { dxL, dxR } = st;
  // Its fire behind everything, low on the sky.
  ctx.globalCompositeOperation = 'lighter';
  light(ctx, G.big, 80, 56 + dy, 0.5 * st.glow * alive * flick);
  light(ctx, G.big, 80 + dxL - 26, 58 + dy, 0.3 * st.glow * alive);
  light(ctx, G.big, 80 + dxR + 26, 58 + dy, 0.3 * st.glow * alive);
  ctx.globalCompositeOperation = 'source-over';
  put(ctx, A.wingL[nearest(FINAL_WINGS, st.wingL)], dxL, dy + Math.round(st.spent * 10));
  put(ctx, A.wingR[nearest(FINAL_WINGS, st.wingR)], dxR, dy + Math.round(st.spent * 10));
  put(ctx, A.tail, dxR, dy + br);
  // (The middle of its chest, when its two halves are apart: the dark of it, and the fire's hot middle.)
  if (dxR - dxL > 0) {
    ctx.fillStyle = '#07060a';
    ctx.fillRect((80 + dxL) * 2, (30 + dy + br) * 2, (dxR - dxL) * 2, 56 * 2);
    if (alive > 0.02) {
      ctx.globalAlpha = alive;
      ctx.fillStyle = '#ffae3c';
      ctx.fillRect((80 + dxL) * 2, (40 + dy + br) * 2, (dxR - dxL) * 2, 40 * 2);
      ctx.fillStyle = '#fff0b4';
      ctx.fillRect((80 + dxL) * 2, (52 + dy + br) * 2, (dxR - dxL) * 2, 12 * 2);
      ctx.globalAlpha = 1;
    }
  }
  put(ctx, A.fireOutL, dxL, dy + br);
  put(ctx, A.fireOutR, dxR, dy + br);
  if (alive > 0.02) {
    ctx.globalAlpha = alive;
    put(ctx, A.fireL[fi], dxL, dy + br);
    put(ctx, A.fireR[(fi + 3) % A.fireR.length], dxR, dy + br);
    ctx.globalAlpha = 1;
  }
  drawInRibs(ctx, st);
  put(ctx, A.torsoL, dxL, dy + br);
  put(ctx, A.torsoR, dxR, dy + br);
  put(ctx, A.neck, 0, dy + br);
  const hx = Math.round(st.headX / 2);
  const hy = dy + Math.round(st.headDrop) + Math.round(st.spent * 8) + st.boxTop + (Math.sin(st.t * 1.6 - 0.7) > 0.5 ? 1 : 0);
  const ji = Math.max(0, Math.min(A.head.length - 1, Math.round(st.jaw * (A.head.length - 1))));
  const head = A.head[ji];
  put(ctx, head, hx, hy);
  if (st.eyeNow >= 0) put(ctx, A.eye[st.eyeNow], hx, hy);
  if (st.hit) { ctx.globalAlpha = 0.75; ctx.drawImage(whiteOf(head), (head.x + hx) * 2, (head.y + hy) * 2, head.w * 2, head.h * 2); ctx.globalAlpha = 1; }
  const spot = A.at[ji];
  ctx.globalCompositeOperation = 'lighter';
  light(ctx, G.mid, spot.mouth[0] + hx, spot.mouth[1] + hy, (0.45 * st.throat + 0.5 * st.jaw) * alive * flick);
  if (st.eyeNow === 2) for (const e of spot.eyes) light(ctx, G.small, e[0] + hx, e[1] + hy, 0.6 * alive * flick);
  ctx.globalCompositeOperation = 'source-over';
}

export const WYRM_STAGE = {
  start(battle, foe) {
    wyrmArt();
    // It isn't the sprite at the side: the battle keeps an empty one where
    // blows land and numbers pop, and this draws it.
    foe.sprite = BLANK();
    foe.flashSprite = foe.sprite;
    foe.anim = null;
    foe.beatenSprite = null;
    const mode = battle.bossPhase(foe)?.id ?? 'coiled';
    const order = ['coiled', 'risen', 'old', 'mega'];
    // (Entered again from itself, as a preview does: it comes from the phase before.)
    const prev = foe.wyrmMode === mode ? order[order.indexOf(mode) - 1] ?? null : foe.wyrmMode ?? null;
    foe.wyrmMode = mode;
    const spot = SPOT[mode] ?? SPOT.mega;
    foe.pos = { x: spot.x - 44, y: spot.y - 26 };
    foe.center = { x: spot.x, y: spot.y };
    Object.assign(CUE, REST);
    PULSES.length = 0;
    if (mode === 'old') battle.stageFlash = Math.max(battle.stageFlash ?? 0, 0.6);
    return {
      mode, prev, done: {}, t: 0, at: 0, shake: 0, shakeSize: 3, flash: 0, sx: 0, sy: 0, kx: 0, ky: 0, baseE: 0, baseF: 0,
      // the normal phases
      pose: 0.5, jaw: 0.1, throat: 0, wing: 0.3, arm: 0, lift: 0, crack: mode === 'old' && prev !== 'risen' ? 1 : 0, heart: 0, beat: null, claw: null, shiver: 0, dust: 0, roar: -1, blink: 3, eyeNow: 1, hit: false,
      // the last
      wingL: 0.1, wingR: 0.1, vL: 0, vR: 0, headX: 0, eye: 0, glow: 1, spent: 0, fall: 0, headDrop: 0, eyeFlare: 0, dxL: 0, dxR: 0, boxTop: 0, slammed: false, eyed: false,
      // the dive
      dive: null, fireOut: false, blackout: 0, roped: false, ropeMan: null,
      // the sky (wyrmBackdrop.js draws it): from the last phase's to this one's, while the change plays
      sky: { from: prev ? Math.max(0, order.indexOf(prev)) : order.indexOf(mode), to: order.indexOf(mode), k: prev ? 0 : 1 },
    };
  },

  // Straight to how it is once the phase's change has played.
  skip(battle) {
    const st = battle.stageState;
    if (!st) return;
    st.at = ENTER_END + 1;
    st.prev = null;
    st.slammed = true;
    st.eyed = true;
    st.wingL = st.wingR = 1;
    st.crack = st.mode === 'old' || st.mode === 'mega' ? 1 : 0;
    st.sky.from = st.sky.to;
    st.sky.k = 1;
    st.roar = -1;
  },

  // The whole stage is its: the SP gauge and its name and HP are drawn from here (drawUi), out of its way.
  ownsStage(battle) {
    return Boolean(battle.stageState);
  },

  update(battle, dt) {
    const st = battle.stageState;
    if (!st) return;
    st.t += dt;
    st.at += dt;
    // (Is it still the near one: every phase but the last, and the last's take-off.)
    st.near = st.mode !== 'mega' || (st.prev === 'old' && st.at < GONE);
    // The sky turns while the change plays: on the roar, on the slam, as it leaves the ground.
    if (st.sky.to !== st.sky.from) st.sky.k = st.mode === 'risen' ? ease((st.at - 1.0) / 1.6) : st.mode === 'old' ? ease((st.at - 0.88) / 1.0) : ease((st.at - 0.6) / 2.0);
    if (st.near) updateNormal(battle, st, dt);
    else updateFinal(battle, st, dt);
    if (st.near) Object.assign(CUE, REST); else PULSES.length = 0;
    if (st.ropeMan) st.ropeMan.t = Math.min(1, st.ropeMan.t + dt * 2.2);
    st.dust = Math.max(0, st.dust - dt * 1.4);
    st.shake = Math.max(0, st.shake - dt);
    st.flash = Math.max(0, st.flash - dt * 1.6);
    const size = st.shake > 0 ? st.shakeSize * Math.min(1, st.shake / 0.3) : 0;
    // (It shakes in whole art pixels.)
    st.sx = Math.round((Math.random() - 0.5) * size) * 2;
    st.sy = Math.round((Math.random() - 0.5) * size * 0.7) * 2;
  },

  // The dusk gone darker and redder in the last phase, and darker still for its ultimate; then the dragon.
  drawBack(ctx, battle) {
    const st = battle.stageState;
    if (!st) return;
    const m = ctx.getTransform();
    st.baseE = m.e;
    st.baseF = m.f;
    // (THE LAST BLOW draws all of this itself, through its own camera: wyrmNova.js.)
    if (st.dive && !st.dive.ended && st.dive.cine >= 1) return;
    if (st.mode === 'mega') {
      const dark = Math.min(1, st.at / 1.2);
      const fin = finale(battle);
      // (The sky is black already: only its ultimate darkens it more.)
      if (fin) { ctx.fillStyle = `rgba(6, 3, 4, ${(0.5 * dark).toFixed(3)})`; ctx.fillRect(0, 0, 320, hud.STAGE_HEIGHT); }
    }
    // All of it is drawn here, behind the party (the battle draws its enemies over the party, and this
    // one is big enough to bury them: the three of you must always stand in front of it).
    ctx.save();
    ctx.translate(st.sx, st.sy);
    ctx.imageSmoothingEnabled = false;
    if (st.near ?? st.mode !== 'mega') drawNormal(ctx, battle, st);
    else drawFinal(ctx, battle, st);
    ctx.restore();
  },

  // (Drawn already, in drawBack: this only tells the battle not to draw its empty sprite.)
  drawFoe() {
    return true;
  },

  // The keys, every frame of its turn: only the dive wants them (mash Z to push through).
  input(battle, input, dt) {
    const st = battle.stageState;
    if (!st) return;
    const fin = finale(battle);
    if (fin?.climb) updateClimb(battle, st);
    if (st.dive || fin?.dive) updateDive(battle, st, dt, input, { jolt, megaCue });
  },

  // In front of it: embers going up off its fire, ash coming down; the flash.
  drawOver(ctx, battle) {
    const st = battle.stageState;
    if (!st) return;
    const W = 320;
    const H = hud.STAGE_HEIGHT;
    const far = st.mode === 'mega' && !st.near;
    const alive = far ? 1 - st.spent : 1;
    const busy = st.mode === 'coiled' ? 0.5 : st.mode === 'risen' ? 0.75 : 1;
    // (A fixed few, placed by the clock: nothing is made or kept.)
    for (let i = 0; i < 22; i++) {
      if (hash(i + 3) > busy) continue;
      const k = (st.t * (0.14 + (i % 4) * 0.035) + hash(i + 60)) % 1;
      // Off its ribs (at the right; in the last phase, either side of the box), drifting left on the wind.
      const from = far ? (i % 2 ? 108 : 212) : 286;
      const x = from + (hash(i + 77) - 0.5) * 44 - k * (40 + 60 * hash(i + 11)) + Math.sin(st.t * 1.3 + i * 1.9) * 5;
      const y = (far ? 120 : 96) - k * (110 + 30 * hash(i + 5));
      if (x < 0 || x >= W || y < 0) continue;
      ctx.globalAlpha = alive * (1 - k * 0.8);
      ctx.fillStyle = EMBER[k < 0.2 ? 3 : k < 0.5 ? 2 : k < 0.8 ? 1 : 0];
      ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2);
    }
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#8a7f74';
    for (let i = 0; i < 14; i++) {
      const k = (st.t * (0.06 + (i % 5) * 0.012) + hash(i + 90)) % 1;
      const x = (hash(i + 31) * (W + 40) - 20 + Math.sin(st.t * 0.6 + i * 1.9) * 12 - k * 30 + W) % W;
      ctx.fillRect(Math.round(x / 2) * 2, Math.round((k * (H + 8) - 4) / 2) * 2, 2, 2);
    }
    ctx.globalAlpha = 1;
    if (st.dive || st.ropeMan || st.blackout > 0) drawDiveOver(ctx, battle, st);
    const white = Math.max(st.flash, far ? finale(battle)?.flash ?? 0 : 0);
    if (white > 0.01) {
      ctx.fillStyle = `rgba(${WARM}, ${(Math.min(1, white) * flashScale()).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  },

  // The box shakes with it.
  boxSway(battle) {
    const st = battle.stageState;
    return st && (st.sx || st.sy) ? { x: st.sx, y: st.sy } : null;
  },

  // The box in the last phase, lit from above by the fire in its mouth.
  drawBoxBack(ctx, battle, open) {
    const st = battle.stageState;
    if (!st || st.near || st.mode !== 'mega') return false;
    hud.drawBoxBack(ctx, open);
    const r = hud.boxRect(open);
    const a = Math.min(0.5, (0.1 + 0.4 * st.jaw + 0.15 * st.throat) * st.glow * (1 - st.spent));
    // (Three flat bands, not a smooth fade.)
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = `rgba(222, 90, 22, ${(a * (1 - i / 3) * 0.6).toFixed(3)})`;
      ctx.fillRect(r.x, r.y + Math.round((r.h * 0.14) * i), r.w, Math.round(r.h * 0.14));
    }
    return true;
  },

  // The SP gauge, its name and HP; and its ultimate's line.
  drawUi(ctx, battle) {
    const st = battle.stageState;
    if (!st) return;
    const fin = finale(battle);
    const foe = battle.phased;
    // THE LAST BLOW has the whole screen, panel and all (wyrmNova.js).
    if (drawCinema(ctx, battle, st, () => drawFinal(ctx, battle, st))) return;
    if (!fin) {
      hud.drawSpGauge(ctx, battle.sp, battle.time);
      feel.drawSpTick(ctx, battle);
      // (Down in the right corner, clear of its head and the box. Not while it's in the air.)
      const there = st.mode !== 'mega' || st.at > ENTER_END - 0.4;
      if (foe?.state === 'active' && battle.phase !== 'bossIntro' && there) {
        const cx = 262 * S;
        const top = hud.STAGE_HEIGHT * S - 46;
        hud.drawEnemyStatus(ctx, foe.name, foe.hp, foe.maxHp, foe.calm, cx, top, battle.time, false);
        feel.drawStatusGhost?.(ctx, foe, cx, top);
      }
    }
    if (!fin?.say || !foe) return;
    const line = textFile(foe.data.textFile)['finale foe']?.[0];
    if (!line) return;
    const shown = line.slice(0, Math.ceil(ease((fin.t - 0.05) / 0.7) * line.length));
    hud.drawSpeech(ctx, shown, 150 * S, 34 * S, hud.STAGE_HEIGHT * S);
  },
};
