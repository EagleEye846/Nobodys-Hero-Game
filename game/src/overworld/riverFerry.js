import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { drawKeyBadge } from '../ui/keyBadge.js';
import { sfx, music } from '../audio/music.js';
import { textSection, textFile } from '../engine/textLoader.js';
import { inParty } from '../characters/party.js';
import { makeSprite } from '../engine/sprite.js';
import { animationFrame } from '../engine/animations.js';
import { isRiverWater } from './riverTiles.js';
import { valleyNight } from './blossomNight.js';
import { gustAt, petalWindOf, tellFor } from './petalWeather.js';
import { FerryRules, boatsOf, DIRS, STEP_SECONDS, FERRY_W, FERRY_H, sailSeconds } from './ferryRoute.js';
import { RFY_PALETTE, RFY_PROP_SPRITES, RFY_WEIR_LIFT_SPRITES, RFY_WEIR_DROP_SPRITES } from '../data/art/riverFerryProps.js';

// THE FERRY (chapter 7, area 4, the River and the Ferry; draft, 6 Dec 2026).
//
// A flat old raft-boat the whole party stands on, the ferryman at the back with his pole. It drifts with the
// river's currents, bumps to a stop at banks and islands and ties up at landings. You steer it by changing the
// currents: lifting and dropping WEIR BOARDS on the islands. Where the petal gusts blow over the water, Ves
// can open her umbrella on board as a sail (Q): it holds the ferry where it is till a gust comes, and the gust
// drives the ferry the way it blows. (Reworked 7 Dec 2026, draft: see notes/docs/ferry-gust-rework-2026-12-07.md.)
// The rules (what moves where, and when) are in ferryRoute.js, shared with the route proof.
//
// A room switches it on with `ferry`:
//
//   ferry: {
//     landings: [[x, y], ...],          where it ties up (its top-left tile; it is 3 tiles wide, 2 tall). When you
//                                       come into the room it's at the landing nearest you. Or, for more than one
//                                       ferry in a room: boats: [{ id, landings: [...] }, ...]
//     currents: ['....>>>>vv..', ...], the river's currents, a letter a tile like `tiles`: > < ^ v, anything
//                                       else slack. Read under the ferry's middle column, top tile first.
//     weirs: [{ lever: 'rf2_a', set: [[x0, y0, x1, y1, 'v'], ...] }, ...],
//                                       while the board's lever is ON (the board lifted) those boxes of
//                                       `currents` take that letter ('.' for slack). The board itself is a
//                                       lever prop: { sprite: 'rfy_weir', lever: 'rf2_a', x, y } on the
//                                       island's edge.
//     gust: { box: [x0, y0, x1, y1] },  the water the petal gusts blow over (their rhythm and way are the
//                                       room's `petalWind`). With Ves's umbrella open the ferry holds there till
//                                       a gust, then runs before it till something stops it; furled, the gust
//                                       only tugs at the umbrella (the first time, Ves twigs it: `sail_tug`).
//     crossings: [{ name, from: [x, y], to: [x, y], sail: true }],
//                                       for the route proof (tools/riverFerry.html): every crossing must be
//                                       possible however the boards were left; `sail` says it should need the sail.
//     ferryman: 'animation name',       his sprite at the back: the old otter 'c7f_ferryman' (ch7Folk.js) if it
//                                       doesn't say, poling with 'c7f_ferryman_pole' / '_pole_left' as it moves.
//     first: 'section',                 said the first time you step aboard in this room (once ever)
//     after: 'scene', notYet: 'section' (draft, 6 Dec 2026) nobody boards till that scene has played; the words
//                                       say why (rf_1: the fish aren't settled)
//     blocks: [{ x, y, w, h, until }]   (draft, 6 Dec 2026) water the ferry can't pass till `until` (a scene or a
//                                       shake's flag) is seen: rf_7's petal jam
//     returns: [{ from, to, after, text }] (draft, 6 Dec 2026) from that landing, once `after` is seen, X has the
//                                       ferryman pole you all the way back to `to` (rf_7, against the current)
//     textFile: ...                     the words are looked for in the room's `textFile` first, then
//                                       text/interactions/ferry.txt
//   }
//
// On board: Z has the ferryman push off from the bank the way you face (his pole only finds the bottom near
// one); Q has Ves open or furl her umbrella; X has him pole you back to the landing you set off from; with the
// ferry still, press the way of a bank to step off. You board by pressing Z at it (or walking into it) from the
// bank. Leaving the room aboard can't happen (doors are on land); coming back in, the ferry is at the landing
// nearest you, so you're never stranded.

const TEXT = 'interactions/ferry.txt';
const VES = 'vesper';
const BRAMBLE = 'bramble';
const FERRYMAN = 'c7f_ferryman';
const STUB = 'rfy_ferryman_stub';
// Where everyone stands on the deck (pixels from the ferry's top-left; feet).
const SEATS = { hero: [24, 24], [VES]: [9, 23], [BRAMBLE]: [17, 16], ferryman: [41, 22] };
const WEIR_FRAME = 0.09;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

let ferryCanvas = null;
let liftFrames = null;
let dropFrames = null;
function pictures() {
  if (!ferryCanvas) {
    ferryCanvas = makeSprite(RFY_PROP_SPRITES.rfy_ferry, RFY_PALETTE);
    liftFrames = Object.values(RFY_WEIR_LIFT_SPRITES).map((rows) => makeSprite(rows, RFY_PALETTE));
    dropFrames = Object.values(RFY_WEIR_DROP_SPRITES).map((rows) => makeSprite(rows, RFY_PALETTE));
  }
}

// (draft, 7 Dec 2026) Ves's umbrella as the sail (her own colours: src/data/art/vesper.js VES_PALETTE).
const VES_SAIL = { k: '#120c1c', q: '#7a3a5e', Q: '#5a2846', lit: '#a65a86', d: '#7a4f2a', m: '#f0c050' };

// (draft, 7 Dec 2026) A frame turned left-for-right (Ves's leaning umbrella, for a wind blowing right).
const mirrored = new WeakMap();
function mirror(frame) {
  let m = mirrored.get(frame);
  if (!m) {
    m = document.createElement('canvas');
    m.width = frame.width;
    m.height = frame.height;
    const c = m.getContext('2d');
    c.translate(frame.width, 0);
    c.scale(-1, 1);
    c.drawImage(frame, 0, 0);
    mirrored.set(frame, m);
  }
  return m;
}

export class RiverFerry {
  constructor(scene) {
    pictures();
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData.ferry;
    this.time = 0;
    this.puffs = [];
    const room = this.room;
    this.map = {
      water: (tx, ty) => isRiverWater(room.tileAt(tx, ty)) && !room.bridged.has(`${tx},${ty}`),
      land: (tx, ty) => room.tileAt(tx, ty) !== null && !room.collides(tx * T + 3, ty * T + 3, tx * T + 13, ty * T + 13),
      leverOn: (name) => room.isLeverOn(name),
      // (draft, 6 Dec 2026) For `blocks` (ferryRoute.js): the petal jam lets the ferry by once its scene has played.
      seen: (flag) => (WORLD_STATE.seenScenes ?? []).includes(flag),
    };
    this.rules = new FerryRules(this.data, this.map);
    this.wind = petalWindOf(scene.roomData);
    const px = scene.player?.x ?? 0;
    const py = scene.player?.y ?? 0;
    this.boats = boatsOf(this.data).map((b) => {
      const at = this.landingNear(b.landings, px, py) ?? [0, 0];
      return { ...b, tx: at[0], ty: at[1], x: at[0] * T, y: at[1] * T, step: null, bob: 0, home: at, shovedN: null, docked: this.rules.isLanding(at[0], at[1]) };
    });
    this.aboard = null;
    this.sailOpen = false;
    this.holdDir = null;
    this.holdFor = 0;
    this.lastSaid = null;
    this.rides = 0;
    this.sails = 0;
    this.shoves = 0;
    this.pushes = 0;
    this.bumps = 0;
    // The weir boards: each lever prop drawn as `rfy_weir`, and how it was last time we looked.
    const levers = new Set((this.data.weirs ?? []).map((w) => w.lever));
    this.weirProps = room.props.filter((p) => p.lever && levers.has(p.lever));
    this.weirWas = new Map(this.weirProps.map((p) => [p, room.isLeverOn(p.lever)]));
    this.weirAnim = new Map();
    for (const p of this.weirProps) this.showWeir(p);
    // The ferryman at the back of each, sorted in with everyone else.
    this.drawables = this.boats.map((b) => ({ boat: b, get sortY() { return b.y + SEATS.ferryman[1] + Math.round(b.bob); }, draw: (ctx, cam) => this.drawFerryman(ctx, cam, b) }));
    // (draft, 7 Dec 2026) Ves with her umbrella up as the sail: drawn here (she's `tucked` out of the party's own
    // drawing meanwhile), so the umbrella can lean the way the ferry will go and strain while it carries you.
    const self = this;
    this.drawables.push({ get sortY() { const v = self.ves(); return v ? v.y : -1e9; }, draw: (ctx, cam) => this.drawVesSail(ctx, cam) });
    // (draft, 7 Dec 2026) The gust's tells on the banks: the paper pinwheels spin up as it comes and whirl while it blows.
    this.pinwheels = room.props.filter((p) => p.animation === 'prl_pinwheel');
    this.sailAnim = null;
    this.heardTellN = null;
    this.tuggedN = null;
  }

  get things() {
    return this.drawables;
  }

  // --- Words ---
  fileFor(section) {
    const own = this.scene.roomData.textFile ? textFile(this.scene.roomData.textFile)?.[section] : null;
    return own?.length ? this.scene.roomData.textFile : TEXT;
  }

  say(section) {
    this.lastSaid = section;
    const file = this.fileFor(section);
    const words = textSection(file, section);
    if (!words?.length) return;
    this.scene.textbox.open(words);
    this.scene.queueAnswers?.(file, section);
  }

  sayOnce(section) {
    WORLD_STATE.ferrySaid ??= [];
    const key = `${this.scene.roomData.id}:${section}`;
    if (WORLD_STATE.ferrySaid.includes(key) || WORLD_STATE.ferrySaid.includes(section)) return false;
    WORLD_STATE.ferrySaid.push(key);
    this.say(section);
    return true;
  }

  // Said once in the whole game (the first time you meet a thing anywhere).
  sayFirstEver(section) {
    WORLD_STATE.ferrySaid ??= [];
    if (WORLD_STATE.ferrySaid.includes(section)) return false;
    WORLD_STATE.ferrySaid.push(section);
    this.say(section);
    return true;
  }

  landingNear(list, x, y) {
    let best = null;
    let bestD = Infinity;
    for (const l of list) {
      const d = Math.hypot(l[0] * T + (FERRY_W * T) / 2 - x, l[1] * T + T - y);
      if (d < bestD) { bestD = d; best = l; }
    }
    return best;
  }

  // --- The gust ---
  gust() {
    return gustAt(this.wind, this.scene.time, tellFor());
  }

  boatFocus(b) {
    return { x: b.x + (FERRY_W * T) / 2, y: b.y + T };
  }

  // --- Boarding ---
  boatRect(b) {
    return { x0: b.x, y0: b.y, x1: b.x + FERRY_W * T, y1: b.y + FERRY_H * T };
  }

  facingBoat() {
    const p = this.scene.player;
    if (p.isAirborne || (p.ground ?? 0) > 0) return null;
    const m = 7;
    return this.boats.find((b) => !b.step && p.interactionPoints().some(([x, y]) => x >= b.x - m && x < b.x + FERRY_W * T + m && y >= b.y - m && y < b.y + FERRY_H * T + m)) ?? null;
  }

  // (draft, 8 Dec 2026) Nobody in the party stands out on the river: a follower whose feet are on open water (left
  // over from the ferry, or a short cut across a bend) goes back to the last dry spot on the hero's path, or to the
  // hero. (Not while the hero is in the air or the follower is hopping: that's the stepping stones.)
  keepFollowersDry() {
    const scene = this.scene;
    const p = scene.player;
    if (!p || p.isAirborne || scene.cutscene) return;
    for (const f of scene.followers ?? []) {
      if (f.hidden || f.hopZ || f.leaping || scene.isSplitOff?.(f.id)) continue;
      if (!this.map.water(Math.floor(f.x / T), Math.floor((f.y - 1) / T))) continue;
      let spot = null;
      for (let i = (f.trail?.length ?? 0) - 1; i >= 0; i--) {
        const q = f.trail[i];
        if (!q.air && !this.map.water(Math.floor(q.x / T), Math.floor((q.y - 1) / T))) { spot = q; break; }
      }
      spot = spot ?? p;
      f.warpTo(spot.x, spot.y, spot.ground ?? 0);
    }
  }

  canBoard() {
    const scene = this.scene;
    return !scene.textbox.isOpen && !scene.cutscene && !scene.battleFlash && !scene.doorway && !scene.ride;
  }

  board(b) {
    const scene = this.scene;
    // (draft, 6 Dec 2026, the River rooms) `after` / `notYet`: the ferryman won't take anybody till a scene has
    // played (rf_1: not till the fish are settled). `notYet` is a section of the room's text file (or ferry.txt).
    if (this.data.after && ![this.data.after].flat().some((id) => (WORLD_STATE.seenScenes ?? []).includes(id))) {
      if (this.time - (this.refusedAt ?? -9) < 1.5) return;
      this.refusedAt = this.time;
      this.say(this.data.notYet ?? 'ferry_not_yet');
      return;
    }
    if ((scene.heroBody && scene.player !== scene.heroBody) || scene.isSplitOff?.(VES) || scene.isSplitOff?.(BRAMBLE)) {
      sfx('error');
      this.say('ferry_together');
      return;
    }
    this.aboard = b;
    b.home = this.rules.isLanding(b.tx, b.ty) ? [b.tx, b.ty] : b.home;
    const g0 = this.gust();
    b.shovedN = g0.blowing ? g0.n : null;
    this.rides++;
    sfx('stepPlanks');
    scene.player.facing = b.tx * T + (FERRY_W * T) / 2 < scene.player.x ? 'left' : 'right';
    // (ride feel pass) The camera glides from you on the bank to the ferry instead of jumping.
    const was = { x: scene.player.x, y: scene.player.y };
    const to = this.boatFocus(b);
    scene.easeCamera?.(was.x - to.x, was.y - to.y, 0.4);
    this.seat();
    this.lastSaid = 'board';
    if (!this.sayFirstEver('ferry_first') && this.data.first) this.sayOnce(this.data.first);
    // (draft, 6 Dec 2026) At a landing he'll pole you back from (`returns`): say so, once.
    else if (this.rules.returnFrom(b.tx, b.ty)) this.sayOnce('ferry_return');
  }

  // Everybody where they stand on the deck.
  seat() {
    const b = this.aboard;
    if (!b) return;
    const scene = this.scene;
    const p = scene.player;
    const bob = Math.round(b.bob);
    // (ride feel pass) Everyone sways a pixel or two on the deck as it speeds up, slows and knocks (`lurch`), and
    // the deck itself kicks back off a bank (`kick`).
    const ox = Math.round((b.kickX ?? 0) + (b.lurchX ?? 0));
    const oy = Math.round((b.kickY ?? 0) + (b.lurchY ?? 0));
    p.x = b.x + SEATS.hero[0] + ox;
    p.y = b.y + SEATS.hero[1] + bob + oy;
    p.moving = false;
    p.ground = 0;
    let k = 0;
    for (const f of scene.followers ?? []) {
      if (f.hidden || scene.isSplitOff?.(f.id)) continue;
      // (draft, 7 Dec 2026) With the umbrella up she stands at the front, the downwind end (the left, unless the
      // wind blows right).
      const [sx, sy] = f.id === VES && this.tuckedVes && this.wind.sign > 0 ? [33, 23] : SEATS[f.id] ?? [14 + 10 * (k++ % 2), 18];
      f.x = b.x + sx + ox;
      f.y = b.y + sy + bob + oy;
      f.walking = false;
      f.trail = [{ x: f.x, y: f.y, ground: 0 }];
      if (f.id === VES && this.sailOpen) f.facing = this.wind.sign;
      else f.facing = p.facing === 'left' ? -1 : p.facing === 'right' ? 1 : f.facing;
    }
  }

  ves() {
    return (this.scene.followers ?? []).find((f) => f.id === VES && !f.hidden) ?? null;
  }

  // Off onto the bank the way you're pressing, if there's ground there.
  disembark(dir) {
    const b = this.aboard;
    const scene = this.scene;
    const p = scene.player;
    for (const [tx, ty] of this.rules.sideTiles(b.tx, b.ty, dir)) {
      if (this.map.water(tx, ty) || !this.map.land(tx, ty)) continue;
      const x = tx * T + T / 2;
      const y = (ty + 1) * T - 1;
      if (p.collidesAt(this.room, x, y)) continue;
      if ((scene.npcs ?? []).some((n) => Math.hypot(n.x - x, n.y - y) < 20)) continue;
      if (this.sailOpen) this.furl(true);
      this.untuckVes();
      // (ride feel pass) And back from the ferry to you on the bank.
      const from = this.boatFocus(b);
      scene.easeCamera?.(from.x - x, from.y - y, 0.4);
      p.x = x;
      p.y = y;
      p.facing = dir;
      p.moving = false;
      this.aboard = null;
      scene.unstick?.();
      for (const f of scene.followers ?? []) if (!scene.isSplitOff?.(f.id)) f.warpTo(p.x, p.y);
      for (const npc of scene.npcs ?? []) if (Math.hypot(npc.x - p.x, npc.y - p.y) < 70) npc.startCooldown?.();
      sfx('stepPlanks');
      this.lastSaid = 'ashore';
      return true;
    }
    return false;
  }

  // --- The sail ---
  // (draft, 7 Dec 2026) Q opens Ves's umbrella at the front of the ferry, leaning the way the wind blows. In the
  // gust's water it holds the ferry where it is till a gust comes (or takes it at once if one's blowing), and the
  // gust runs it that way till something stops it. Q again furls it and the current has you.
  openSail() {
    if (!inParty(VES) || !this.ves()) { sfx('error'); this.say('ferry_no_ves'); return; }
    if (!this.rules.gustBox) { sfx('error'); this.sayOnce('sail_no_wind'); return; }
    this.sailOpen = true;
    this.sails++;
    const ves = this.ves();
    ves.animation = null;
    ves.tucked = true;
    this.tuckedVes = true;
    this.sailAnim = { kind: 'open', t: 0 };
    sfx('umbrella');
    this.sayFirstEver('sail_first');
  }

  furl(quiet = false) {
    this.sailOpen = false;
    const ves = this.ves();
    if (ves) {
      ves.animation = null;
      ves.tucked = true;
      this.tuckedVes = true;
      // The closing frames play in drawVesSail; then she's back to her own drawing.
      this.sailAnim = { kind: 'close', t: 0 };
    }
    if (!quiet) sfx('umbrellaShut');
  }

  // Ves back in the party's own drawing (the umbrella furled, or off the ferry).
  untuckVes() {
    this.sailAnim = null;
    if (!this.tuckedVes) return;
    this.tuckedVes = false;
    for (const f of this.scene.followers ?? []) if (f.id === VES) f.tucked = false;
  }

  // --- Moving ---
  begin(b, to, kind, sign = 0) {
    // (draft, 7 Dec 2026) `run`: how many tiles into a run before the wind (it gathers speed: sailSeconds).
    const run = kind === 'sail' ? (b.step?.kind === 'sail' ? b.step.run + 1 : 0) : 0;
    // (draft, 11 Dec 2026, ride feel pass) Each tile's move is a smooth curve that comes in at the speed the last
    // one left at and goes out at the speed the next one wants (or eases to a stop at a landing, or where the
    // umbrella holds it; into a bank it still arrives with a little speed, for the knock). The time a tile takes
    // is unchanged, so the route rules and the proof are the same.
    const dur = kind === 'sail' ? sailSeconds(run) : STEP_SECONDS[kind];
    const next = this.peekNext(to, kind, sign, run);
    const m0 = kind === 'push' || kind === 'shove' ? 1.8 : b.moving ? (b.vOut ?? 0) * dur : 0;
    const m1 = next.dur ? dur / next.dur : next.bump ? 0.35 : 0;
    b.step = { fx: b.tx, fy: b.ty, tx: to[0], ty: to[1], k: 0, kind, sign, run, dur, m0: clamp(m0, 0, 1.5), m1: clamp(m1, 0, 1.5) };
    b.vOut = b.step.m1 / dur;
    b.dirX = Math.sign(to[0] - b.tx);
    b.dirY = Math.sign(to[1] - b.ty);
    if (to[0] !== b.tx) b.heading = to[0] > b.tx ? 'right' : 'left';
    b.docked = false;
  }

  // What comes after arriving at `to` (the same choices `arrive` makes, without making them): the next tile's
  // time, or a stop (and whether it's a knock against a bank). Only for the look of the motion.
  peekNext([x, y], kind, sign, run) {
    const r = this.rules;
    if (kind === 'sail') {
      const on = r.isLanding(x, y) || !this.sailOpen ? null : r.windNext(x, y, sign);
      if (on) return { dur: sailSeconds(run + 1) };
      const d = r.isLanding(x, y) || (this.sailOpen && r.sailHolds(x, y)) ? null : r.driftNext(x, y);
      if (d) return { dur: STEP_SECONDS.drift };
      return { stop: true, bump: !r.isLanding(x, y) && this.sailOpen };
    }
    if (r.isLanding(x, y)) return { stop: true };
    if (this.sailOpen && r.sailHolds(x, y)) return { stop: true };
    if (r.driftNext(x, y)) return { dur: STEP_SECONDS.drift };
    return { stop: true, bump: Boolean(r.keelFlow(x, y)) };
  }

  rest(b, bumped) {
    b.step = null;
    b.moving = false;
    b.docked = this.rules.isLanding(b.tx, b.ty);
    if (b.docked) {
      // (ride feel pass) It comes in slowly now: a creak, no jolt.
      sfx('creak');
    } else if (bumped) {
      this.bumps++;
      sfx('bump');
      // The deck kicks back a couple of pixels off the bank and settles.
      b.kickX = -(b.dirX ?? 0) * 2.5;
      b.kickY = -(b.dirY ?? 0) * 2.5;
      if (this.aboard === b) this.scene.shakeCamera(1, 0.15);
    }
  }

  // (draft, 7 Dec 2026) Off before the wind: the umbrella fills with a thump and everyone faces the way it goes.
  startRun(b, to, sign) {
    this.puffSail(b, sign);
    this.sayFirstEver('sail_runs');
    if (this.aboard === b) this.scene.player.facing = sign < 0 ? 'left' : 'right';
    this.begin(b, to, 'sail', sign);
  }

  // Arrived on a whole tile: where next (ferryRoute.js's rules, the same as the route proof's).
  arrive(b) {
    const r = this.rules;
    const s = b.step;
    b.tx = s.tx;
    b.ty = s.ty;
    b.x = b.tx * T;
    b.y = b.ty * T;
    if (s.kind === 'sail') {
      // Running before the wind: on till something stops it (or the umbrella's furled: then the current has it).
      const on = r.isLanding(b.tx, b.ty) || !this.sailOpen ? null : r.windNext(b.tx, b.ty, s.sign);
      if (on) return this.begin(b, on, 'sail', s.sign);
      b.step = null;
      const stopped = !r.isLanding(b.tx, b.ty) && this.sailOpen && r.windNext(b.tx, b.ty, s.sign) == null;
      const d = r.isLanding(b.tx, b.ty) || (this.sailOpen && r.sailHolds(b.tx, b.ty)) ? null : r.driftNext(b.tx, b.ty);
      if (d) return this.begin(b, d, 'drift');
      return this.rest(b, stopped);
    }
    b.step = null;
    if (r.isLanding(b.tx, b.ty)) return this.rest(b, false);
    // With the umbrella up in the gust's water: off at once if a gust is blowing, or held here till one comes.
    if (this.sailOpen && r.sailHolds(b.tx, b.ty)) {
      const g = this.gust();
      const w = g.blowing ? r.windNext(b.tx, b.ty, g.sign) : null;
      if (w) return this.startRun(b, w, g.sign);
      return this.rest(b, false);
    }
    const d = r.driftNext(b.tx, b.ty);
    if (d) return this.begin(b, d, 'drift');
    this.rest(b, Boolean(r.keelFlow(b.tx, b.ty)));
  }

  // Still, with you aboard: the current (after boarding, a board flipped, or the umbrella furled), or a gust.
  stillAboard(b) {
    const r = this.rules;
    if (this.sailOpen && r.inGust(b.tx, b.ty)) {
      const g = this.gust();
      if (g.blowing) {
        const w = r.windNext(b.tx, b.ty, g.sign);
        if (w) return this.startRun(b, w, g.sign);
        // Pinned against a bank by the wind: the first time, Ves says so (and Q is how out of it).
        if (!r.isLanding(b.tx, b.ty) && g.phase > 0.8) this.sayFirstEver('sail_pinned');
      }
      // Held here, the umbrella braced, till the gust comes.
      if (r.sailHolds(b.tx, b.ty)) return;
    }
    if (!r.isLanding(b.tx, b.ty)) {
      const d = r.driftNext(b.tx, b.ty);
      if (d) this.begin(b, d, 'drift');
    }
  }

  // (draft, 7 Dec 2026) The first gust that blows while you're aboard in its water with the umbrella furled: it
  // gets under the umbrella and nearly takes it out of Ves's hand, and she works out what she's holding.
  tug(b) {
    if (this.sailOpen || !inParty(VES) || !this.ves() || !this.rules.inGust(b.tx, b.ty)) return;
    const g = this.gust();
    if (!g.blowing || g.phase > 0.6 || this.tuggedN === g.n) return;
    this.tuggedN = g.n;
    const ves = this.ves();
    // A few petals torn off past her, every gust; the words only the first time.
    for (let i = 0; i < 5; i++) this.puffs.push({ x: ves.x + 2, y: ves.y - 24 + i * 2, vx: g.sign * (70 + hash(i + g.n) * 50), vy: (hash(i * 3 + g.n) - 0.5) * 16, t: 0, life: 0.6, petal: i % 2 === 0 });
    if (!(WORLD_STATE.ferrySaid ?? []).includes('sail_tug')) {
      this.scene.shakeCamera(1, 0.12);
      this.sayFirstEver('sail_tug');
    }
  }

  puffSail(b, sign) {
    this.sailRuns = (this.sailRuns ?? 0) + 1;
    sfx('whoosh');
    this.thump();
    const ves = this.ves();
    const ox = ves ? ves.x : b.x + 10;
    const oy = ves ? ves.y - 30 : b.y - 6;
    for (let i = 0; i < 12; i++) this.puffs.push({ x: ox - sign * (4 + hash(i + this.time) * 10), y: oy + hash(i * 3 + this.time) * 14, vx: sign * (80 + hash(i * 5) * 60), vy: (hash(i * 7) - 0.5) * 14, t: 0, life: 0.6, petal: i % 2 === 0 });
  }

  pushOff(b, dir) {
    if (!this.rules.canPush(b.tx, b.ty, dir)) {
      sfx('bump');
      // Out in open water, his pole doesn't find the bottom.
      const near = Object.keys(DIRS).some((d) => this.rules.sideTiles(b.tx, b.ty, d).some(([x, y]) => !this.map.water(x, y)));
      if (!near) this.sayOnce('pole_deep');
      return;
    }
    const [dx, dy] = DIRS[dir];
    this.pushes++;
    sfx('creak');
    this.begin(b, [b.tx + dx, b.ty + dy], 'push');
  }

  // X: back to the landing you set off from, the ferryman poling hard and saying nothing about it.
  poleHome(b) {
    // (draft, 6 Dec 2026) From a `returns` landing, once it's open: all the way back up to where the room's crossing starts.
    const back = this.rules.returnFrom(b.tx, b.ty);
    if (back) {
      b.home = back.to;
      this.flash = 1;
      this.placeAt(b, back.to);
      if (this.sailOpen) this.furl(true);
      sfx('creak');
      this.seat();
      this.say(back.text ?? 'pole_back');
      return;
    }
    if (b.tx === b.home[0] && b.ty === b.home[1]) return;
    this.flash = 1;
    b.tx = b.home[0];
    b.ty = b.home[1];
    b.x = b.tx * T;
    b.y = b.ty * T;
    b.step = null;
    b.moving = false;
    b.docked = true;
    if (this.sailOpen) this.furl(true);
    sfx('creak');
    this.seat();
    if (!this.sayOnce('pole_home')) this.say('pole_home_again');
  }

  moveBoat(b, dt) {
    if (!b.step) return;
    b.moving = true;
    b.step.k += dt / b.step.dur;
    if (b.step.k >= 1) {
      // (ride feel pass) The bit of the frame past the tile carries on into the next one, so there's no little
      // stall at every tile.
      const spare = (b.step.k - 1) * b.step.dur;
      this.arrive(b);
      if (!b.step) return;
      b.step.k = Math.min(0.95, spare / b.step.dur);
    }
    // A push starts quick (m0) and, like every tile, meets the next tile's speed (see begin).
    const { k, m0, m1 } = b.step;
    const e = (k * k * k - 2 * k * k + k) * m0 + (3 * k * k - 2 * k * k * k) + (k * k * k - k * k) * m1;
    b.x = (b.step.fx + (b.step.tx - b.step.fx) * e) * T;
    b.y = (b.step.fy + (b.step.ty - b.step.fy) * e) * T;
  }

  // (ride feel pass) The sway on deck: the party leans against the ferry's speeding up and slowing down (a spring,
  // a pixel or two), and a knock off a bank dies away.
  sway(b, dt) {
    const vx = b.lastX === undefined ? 0 : (b.x - b.lastX) / dt;
    const vy = b.lastY === undefined ? 0 : (b.y - b.lastY) / dt;
    const jumped = Math.abs(b.x - (b.lastX ?? b.x)) > 8 || Math.abs(b.y - (b.lastY ?? b.y)) > 8;
    const ax = jumped || b.lastVx === undefined ? 0 : (vx - b.lastVx) / dt;
    const ay = jumped || b.lastVy === undefined ? 0 : (vy - b.lastVy) / dt;
    b.lastX = b.x; b.lastY = b.y; b.lastVx = jumped ? 0 : vx; b.lastVy = jumped ? 0 : vy;
    const spring = (l, v, a) => {
      const nv = v + (-clamp(a, -900, 900) * 0.8 - 120 * l - 14 * v) * dt;
      return [clamp(l + nv * dt, -2, 2), nv];
    };
    [b.lurchX, b.lurchVX] = spring(b.lurchX ?? 0, b.lurchVX ?? 0, ax);
    [b.lurchY, b.lurchVY] = spring(b.lurchY ?? 0, b.lurchVY ?? 0, ay);
    const fade = Math.exp(-9 * dt);
    b.kickX = (b.kickX ?? 0) * fade;
    b.kickY = (b.kickY ?? 0) * fade;
  }

  // Tied up at this landing (or anywhere on the water), still.
  placeAt(b, [tx, ty]) {
    b.tx = tx;
    b.ty = ty;
    b.x = tx * T;
    b.y = ty * T;
    b.step = null;
    b.moving = false;
    b.docked = this.rules.isLanding(tx, ty);
  }

  inView(tx, ty) {
    const cam = this.scene.camera;
    const m = T;
    return tx * T + FERRY_W * T > cam.x - m && tx * T < cam.x + W + m && ty * T + FERRY_H * T > cam.y - m && ty * T < cam.y + H + m;
  }

  fetch() {
    const p = this.scene.player;
    for (const b of this.boats) {
      if (b.step || this.aboard === b) continue;
      const l = this.landingNear(b.landings, p.x, p.y);
      if (!l || (l[0] === b.tx && l[1] === b.ty)) continue;
      if (this.inView(b.tx, b.ty) || this.inView(l[0], l[1])) continue;
      this.placeAt(b, l);
      b.home = l;
    }
  }

  // --- The weir boards: a lift or a drop played out, and the water running while it's up ---
  showWeir(p) {
    const on = this.room.isLeverOn(p.lever);
    p.animation = on ? 'rfy_weir_running' : null;
    p.speed = 0.12;
  }

  updateWeirs(dt) {
    for (const p of this.weirProps) {
      const on = this.room.isLeverOn(p.lever);
      if (on !== this.weirWas.get(p)) {
        this.weirWas.set(p, on);
        this.weirAnim.set(p, { t: 0, frames: on ? liftFrames : dropFrames });
        sfx(on ? 'creak' : 'splash');
      }
      const a = this.weirAnim.get(p);
      if (a) {
        a.t += dt;
        const i = Math.floor(a.t / WEIR_FRAME);
        if (i >= a.frames.length) {
          this.weirAnim.delete(p);
          p.setOn(on);
          this.showWeir(p);
        } else {
          p.animation = null;
          p.sprite = a.frames[i];
        }
      }
    }
  }

  // --- The wind's cues (draft, 7 Dec 2026) ---
  // Each gust is heard coming (a rush of air swelling from the upwind side over the tell, peaking as it arrives
  // and dying with it) and seen on the banks (the paper pinwheels spin up, then whirl).
  updateWind() {
    if (!this.rules.gustBox) return;
    const g = this.gust();
    const speed = g.blowing ? 0.035 + 0.05 * (1 - g.k) : g.tell > 0 ? 0.2 - 0.14 * g.tell : 0.35;
    for (const p of this.pinwheels) p.speed = speed;
    if (g.tell > 0 && this.heardTellN !== g.n) {
      this.heardTellN = g.n;
      this.windSwell(g);
    }
  }

  windSwell(g) {
    const ctx = music.ctx;
    if (!ctx || music.muted || !music.noise) return;
    const now = ctx.currentTime;
    const rise = Math.max(0.3, tellFor() * (1 - g.tell));
    const blow = this.wind.blow * (g.strength >= 2 ? 4 / 3 : 1);
    const level = this.aboard ? 1 : 0.75;
    const source = ctx.createBufferSource();
    source.buffer = music.noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.linearRampToValueAtTime(650, now + rise);
    filter.frequency.linearRampToValueAtTime(1050, now + rise + 0.4);
    filter.frequency.linearRampToValueAtTime(260, now + rise + blow + 0.5);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.03 * level, now + rise);
    gain.gain.linearRampToValueAtTime(0.065 * level, now + rise + 0.35);
    gain.gain.linearRampToValueAtTime(0.045 * level, now + rise + blow * 0.7);
    gain.gain.linearRampToValueAtTime(0, now + rise + blow + 0.5);
    const pan = ctx.createStereoPanner();
    const from = this.wind.sign < 0 ? 0.85 : -0.85;
    pan.pan.setValueAtTime(from, now);
    pan.pan.linearRampToValueAtTime(from * 0.2, now + rise);
    pan.pan.linearRampToValueAtTime(-from * 0.7, now + rise + blow + 0.5);
    source.connect(filter).connect(gain).connect(pan).connect(music.ambienceBus ?? music.sfxBus);
    source.start(now, Math.random());
    source.stop(now + rise + blow + 0.6);
  }

  // The umbrella filling: a soft low thump of cloth snapping taut.
  thump() {
    const ctx = music.ctx;
    if (!ctx || music.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain).connect(music.sfxBus ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // --- Each frame. True while you're aboard (the scene does nothing else then). ---
  update(dt, input) {
    const scene = this.scene;
    this.time += dt;
    this.flash = Math.max(0, (this.flash ?? 0) - dt * 2.5);
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    this.updateWeirs(dt);
    this.updateWind(dt);
    for (const b of this.boats) b.bob = Math.sin(this.time * 2.2 + b.x * 0.01) * 0.8;
    const b = this.aboard;
    if (this.sailAnim) {
      this.sailAnim.t += dt;
      if (this.sailAnim.kind === 'close' && this.sailAnim.t > 0.24) this.untuckVes();
    }
    if (!b) {
      if (this.sailAnim || this.tuckedVes) this.untuckVes();
      // A ferry nobody's on stays tied up where it is, but the ferryman goes back for passengers: walk off
      // towards another of its landings and, once neither is in sight, it's waiting there for you.
      this.fetch();
      this.keepFollowersDry();
      if (!this.canBoard() || !input) return false;
      const at = this.facingBoat();
      if (at && input.wasPressed('confirm')) { this.board(at); return true; }
      // Or walk into it from the bank.
      const dir = ['up', 'down', 'left', 'right'].find((d) => input.isDown(d));
      if (at && dir && dir === scene.player.facing) {
        this.holdFor = this.holdDir === dir ? this.holdFor + dt : 0;
        this.holdDir = dir;
        if (this.holdFor > 0.22) { this.holdFor = 0; this.board(at); return true; }
      } else this.holdDir = null;
      return false;
    }
    // Aboard.
    if (scene.battleFlash) return false;
    if (!scene.textbox.isOpen && !scene.cutscene) {
      if (b.step) this.moveBoat(b, dt);
      if (!b.step) this.stillAboard(b);
      this.tug(b);
    }
    if (dt > 0) this.sway(b, dt);
    this.seat();
    // (ride feel pass) The camera rides the ferry, not its bob: the bob used to shake the whole picture a pixel.
    scene.followCamera(this.boatFocus(b));
    if (scene.textbox.isOpen) {
      scene.textbox.update(dt, input);
      return true;
    }
    if (scene.cutscene || !input) return true;
    if (input.wasPressed('swap')) { if (this.sailOpen) this.furl(); else this.openSail(); }
    if (input.wasPressed('cancel')) { this.poleHome(b); return true; }
    const still = !b.step;
    for (const dir of ['up', 'down', 'left', 'right']) {
      if (!input.wasPressed(dir) && !(still && input.isDown(dir))) continue;
      scene.player.facing = dir;
      if (still && input.wasPressed(dir) && this.disembark(dir)) return true;
      if (still && input.isDown(dir)) {
        this.holdFor = this.holdDir === dir ? this.holdFor + dt : 0;
        this.holdDir = dir;
        if (this.holdFor > 0.18 && this.disembark(dir)) return true;
      }
    }
    if (!['up', 'down', 'left', 'right'].some((d) => input.isDown(d))) this.holdDir = null;
    if (input.wasPressed('confirm')) {
      if (still) this.pushOff(b, scene.player.facing);
      else this.sayOnce('ferry_moving');
    }
    return true;
  }

  // For the play harness (tools/preview.html, tools/riverFerry.html).
  describe() {
    const g = this.gust();
    const boats = this.boats.map((b) => `${b.id}@${b.tx},${b.ty}${b.step ? `(${b.step.kind})` : b.docked ? '(docked)' : '(still)'}`).join(' ');
    return `ferry ${boats}${this.aboard ? ` ABOARD ${this.aboard.id}` : ''} sail ${this.sailOpen ? (this.aboard && !this.aboard.step && this.rules.sailHolds(this.aboard.tx, this.aboard.ty) ? 'open(held)' : 'open') : 'furled'} gust ${g.blowing ? 'BLOWING' : g.tell > 0 ? 'tell' : '-'} | weirs ${(this.data.weirs ?? []).map((w) => `${w.lever}:${this.room.isLeverOn(w.lever) ? 'up' : 'down'}`).join(' ')} | pushes ${this.pushes} sails ${this.sailRuns ?? 0} bumps ${this.bumps}${this.lastSaid ? ` | said ${this.lastSaid}` : ''}`;
  }

  // --- Drawing ---
  // The currents (streaks and petals riding them, so you can read where the water goes), the gust's cat's-paws on
  // the water, and the ferries (their decks: under everyone standing on them).
  drawFloor(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    const r = this.rules;
    const tx0 = Math.floor(cam.x / T) - 1;
    const ty0 = Math.floor(cam.y / T) - 1;
    for (let ty = ty0; ty < ty0 + H / T + 3; ty++) {
      for (let tx = tx0; tx < tx0 + W / T + 3; tx++) {
        if (!this.map.water(tx, ty)) continue;
        const f = r.flowAt(tx, ty);
        if (!f) continue;
        const x = tx * T - cam.x;
        const y = ty * T - cam.y;
        // The lane a current runs in: deeper, darker water than the still water round it, so it reads as a channel
        // (8 Dec: Patrick, "hard to see that it's special"). Its edges fade out over a few pixels wherever the lane
        // ends, so the tile squares never show as boxes.
        const open = (dx, dy) => !r.flowAt(tx + dx, ty + dy) || !this.map.water(tx + dx, ty + dy);
        const edgeL = open(-1, 0), edgeR = open(1, 0), edgeU = open(0, -1), edgeD = open(0, 1);
        for (let j = 0; j < T; j += 2) {
          for (let i = 0; i < T; i += 2) {
            let d = 6;
            if (edgeL) d = Math.min(d, i);
            if (edgeR) d = Math.min(d, T - 2 - i);
            if (edgeU) d = Math.min(d, j);
            if (edgeD) d = Math.min(d, T - 2 - j);
            // A ragged, wavy edge rather than a ruler line.
            d += (hash(tx * 16 + i + (ty * 16 + j) * 977) - 0.5) * 2;
            const a = 0.26 * Math.max(0, Math.min(1, d / 6));
            if (a <= 0.005) continue;
            ctx.fillStyle = `rgba(16, 58, 100, ${a.toFixed(3)})`;
            ctx.fillRect(x + i, y + j, 2, 2);
          }
        }
        // Foam flecks along the lane's edges, drifting with it, so the channel's outline reads.
        const sides = [[edgeU, 0, 1], [edgeD, 0, 14], [edgeL, 1, 0], [edgeR, 14, 0]];
        for (const [edge, ex, ey] of sides) {
          if (!edge) continue;
          // Only the edges that run the same way as the water (top and bottom for a sideways current).
          if ((ex === 0) !== !!f[0]) continue;
          for (let n = 0; n < 3; n++) {
            const p = ((((hash(tx * 5 + ty * 9 + n * 3 + ex + ey) * 16 + n * 5.3 + t * 18) % 16) + 16) % 16);
            const s = (f[0] || f[1]) > 0 ? p : 15 - p;
            const wob = Math.round(Math.sin(t * 2 + n + tx + ty) * 0.6);
            const fx = ex === 0 ? x + s : x + ex + wob;
            const fy = ex === 0 ? y + (ey === 1 ? 2 : 13) + wob : y + s;
            ctx.fillStyle = 'rgba(236, 250, 255, 0.7)';
            ctx.fillRect(Math.round(fx), Math.round(fy), ex === 0 ? 2 : 1, ex === 0 ? 1 : 2);
          }
        }
        // Streaks of light sliding along it: each a bright head with a tail that fades behind, so the way the
        // water runs reads at a glance without any arrow shapes. (8 Dec: more of them, longer and brighter.)
        for (let i = 0; i < 3; i++) {
          const k = hash(tx * 7 + ty * 13 + i);
          const along = (((k * 16 + t * 26) % 16) + 16) % 16;
          const across = Math.floor(hash(tx * 3 + ty * 5 + i * 11) * 12) + 2;
          const fade = Math.min(1, Math.min(along, 16 - along) / 3);
          for (let n = 0; n < 10; n++) {
            const a2 = (along - n + 16) % 16;
            const px = f[0] ? x + (f[0] > 0 ? a2 : 15 - a2) : x + across;
            const py = f[0] ? y + across : y + (f[1] > 0 ? a2 : 15 - a2);
            ctx.fillStyle = `rgba(232, 248, 255, ${(0.85 * fade * (1 - n / 10)).toFixed(3)})`;
            ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
          }
        }
        // Now and then a petal riding it.
        if (hash(tx * 31 + ty * 17) < 0.1) {
          const along = (((hash(tx + ty * 3) * 16 + t * 14) % 16) + 16) % 16;
          const sx = f[0] ? x + (f[0] > 0 ? along : 15 - along) : x + 6 + Math.round(hash(tx) * 4);
          const sy = f[0] ? y + 6 + Math.round(hash(ty) * 4) : y + (f[1] > 0 ? along : 15 - along);
          ctx.fillStyle = '#ffc6da';
          ctx.fillRect(Math.round(sx), Math.round(sy), 2, 1);
          ctx.fillStyle = '#f9a9c6';
          ctx.fillRect(Math.round(sx) + 1, Math.round(sy) + 1, 1, 1);
        }
      }
    }
    if (r.gustBox) this.drawGustWater(ctx, cam);
    for (const b of this.boats) this.drawBoat(ctx, cam, b);
  }

  // (draft, 7 Dec 2026) The wind on the water, over every bit of it on screen (not just round the ferry). THE TELL:
  // ruffled water (cat's-paws: dark crests with a glint, sliding downwind) sweeping in from the upwind edge of the
  // screen, reaching right across it just as the gust arrives. THE GUST: all the water ruffled, white flecks streaming
  // the way it blows. (No flat darkening: drawn tile by tile it showed square edges at the banks.) (The long streaks through the air are drawWindOver.)
  drawGustWater(ctx, cam) {
    const g = this.gust();
    const sign = this.wind.sign;
    const k = g.blowing ? g.k : 0;
    if (g.tell <= 0 && k <= 0.01) return;
    // How far in from the upwind edge the ruffled water has come (screen pixels), its front ragged.
    const front = g.blowing ? W + 80 : g.tell * g.tell * (W + 80);
    const tx0 = Math.floor(cam.x / T);
    const ty0 = Math.floor(cam.y / T);
    const t = this.time;
    for (let ty = ty0; ty < ty0 + H / T + 2; ty++) {
      for (let tx = tx0; tx < tx0 + W / T + 2; tx++) {
        if (!this.map.water(tx, ty)) continue;
        const sx = tx * T - cam.x;
        const sy = ty * T - cam.y;
        // Keep off the bank's ragged edge: inset where the tile meets land.
        const inL = this.map.water(tx - 1, ty) ? 0 : 4;
        const inR = this.map.water(tx + 1, ty) ? 0 : 4;
        const inU = this.map.water(tx, ty - 1) ? 0 : 5;
        const inD = this.map.water(tx, ty + 1) ? 0 : 3;
        // The ripples (cat's-paws): little dark crests with a glint, sliding downwind.
        const n = g.blowing ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const h1 = hash(tx * 7 + ty * 31 + i * 5);
          const pace = g.blowing ? 70 + 40 * k : 26;
          const along = (((h1 * 16 + t * pace * sign) % 16) + 16) % 16;
          const rx = sx + Math.round(along);
          const ry = sy + inU + 1 + Math.floor(hash(tx * 3 + ty * 11 + i * 17) * (T - inU - inD - 3));
          const up = sign < 0 ? W - rx : rx;
          const cover = Math.max(0, Math.min(1, (front - up) / 30));
          if (cover <= 0 || rx < sx + inL || rx > sx + T - inR - 4) continue;
          ctx.fillStyle = `rgba(10, 28, 52, ${(0.42 * cover).toFixed(3)})`;
          ctx.fillRect(rx, ry + 1, 4, 1);
          ctx.fillStyle = `rgba(220, 240, 255, ${((g.blowing ? 0.55 : 0.35) * cover).toFixed(3)})`;
          ctx.fillRect(rx + (sign < 0 ? 0 : 2), ry, 2, 1);
        }
        // White flecks blown off the crests while it blows.
        if (g.blowing && hash(tx * 5 + ty * 19) < 0.55) {
          const run = (((hash(tx + ty * 9) * 16 + t * 140 * sign) % 16) + 16) % 16;
          const fx = sx + Math.round(run);
          if (fx >= sx + inL && fx <= sx + T - inR - 3) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.6 * k).toFixed(3)})`;
            ctx.fillRect(fx, sy + inU + 2 + Math.floor(hash(tx * 9 + ty) * 9), 3, 1);
          }
        }
      }
    }
  }

  // (draft, 7 Dec 2026) The gust through the air, the whole width of the screen, over the water and the banks
  // alike: long wavering streaks of wind with petals riding them, and in the tell the first few thin ones coming
  // in from the upwind edge. (petalWeather.js's own few streaks and falling petals go on as well.)
  drawWindOver(ctx) {
    if (!this.rules.gustBox) return;
    const g = this.gust();
    const sign = this.wind.sign;
    const t = this.scene.time;
    const k = g.blowing ? g.k : 0;
    if (g.tell < 0.4 && k <= 0.02) return;
    const count = g.blowing ? (g.strength >= 2 ? 20 : 15) : 4;
    for (let r = 0; r < count; r++) {
      const lane = 10 + hash(r * 9.7 + 3) * (H - 20);
      const length = 50 + hash(r * 4.1) * 90;
      const speed = 300 + hash(r * 2.3) * 160;
      const span = W + length + 40;
      const seed = hash(r * 6.7 + (g.n % 7)) * span;
      // In the tell: only the first streaks, not yet across.
      let head;
      if (g.blowing) head = (seed + g.phase * speed) % span;
      else head = (g.tell - 0.4) / 0.6 * (60 + hash(r) * 80);
      const fade = g.blowing ? k : (g.tell - 0.4) / 0.6 * 0.6;
      const wave = 3 + hash(r * 3.3) * 6;
      for (let d = 0; d < length; d += 1) {
        const a = head - d;
        if (a < 0) break;
        const x = sign < 0 ? W + 20 - a : a - 20;
        if (x < 0 || x >= W) continue;
        const y = lane + Math.sin((a + r * 37) * 0.025 + t * 1.6) * wave;
        const alpha = fade * (1 - d / length) * 0.8;
        if (alpha < 0.03) continue;
        ctx.fillStyle = `rgba(255, 252, 250, ${alpha.toFixed(3)})`;
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
        if (d < length * 0.35) ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 1);
        // A petal riding it near its head.
        if (d % 11 === 3 && hash(r * 13 + d) < 0.7 - d / length) {
          const py = Math.round(y + (hash(r * 5 + d) - 0.5) * 6);
          ctx.fillStyle = (d + r) % 2 ? '#ffc6da' : '#f9a9c6';
          ctx.fillRect(Math.round(x), py, 2, 1);
          ctx.fillStyle = '#ee8db2';
          ctx.fillRect(Math.round(x) + 1, py + 1, 1, 1);
        }
      }
    }
  }

  // (draft, 7 Dec 2026) Ves with the umbrella up as the sail. Her ordinary pictures already carry it open over her
  // head, so as a sail it's drawn on its own: held out at arm's length on the downwind side, its open mouth to the
  // wind, so which way she holds it is the way the ferry goes. Slack and low while the ferry holds (waiting on the
  // wind), twitching fuller as the gust comes, then bellied right out, lifted and straining while it carries you.
  drawVesSail(ctx, cam) {
    const ves = this.ves();
    const b = this.aboard;
    if (!ves || !this.tuckedVes || !b) return;
    const a = this.sailAnim;
    const sign = this.wind.sign;
    // Opening and closing: her own three pictures (furled, half, open), quick.
    if (a && ((a.kind === 'open' && a.t < 0.21) || a.kind === 'close')) {
      const f = a.kind === 'open' ? animationFrame('ves_open_umbrella', a.t, 0.07, true) : animationFrame('ves_close_umbrella', a.t, 0.08, true);
      if (f) ctx.drawImage(f, Math.round(ves.x) - cam.x - Math.floor(f.width / 2), Math.round(ves.y) - cam.y - f.height);
      return;
    }
    const g = this.gust();
    const inWind = this.rules.inGust(b.tx, b.ty);
    const running = b.step?.kind === 'sail';
    // 0 slack, 1 full.
    let fill = 0;
    if (running || (inWind && g.blowing && g.k > 0.2)) fill = 1;
    else if (inWind && g.tell > 0.25) fill = Math.floor(this.time * (4 + 10 * g.tell)) % 2 ? 0.55 : 0.2;
    const strain = fill === 1 ? Math.floor(this.time * 12) % 2 : 0;
    // Her body: the furled frame of her opening, without the furled umbrella at its side.
    const body = animationFrame('ves_open_umbrella', 0, 0.07, true);
    if (!body) return;
    const img = sign > 0 ? mirror(body) : body;
    const fx = Math.round(ves.x) - cam.x - Math.floor(body.width / 2) + (fill === 1 ? -sign * strain : 0);
    const fy = Math.round(ves.y) - cam.y - body.height;
    if (sign < 0) ctx.drawImage(img, 0, 0, 13, body.height, fx, fy, 13, body.height);
    else ctx.drawImage(img, 3, 0, 13, body.height, fx + 3, fy, 13, body.height);
    // Her hands at the shaft, on the downwind side.
    const hx = sign < 0 ? fx + 3 : fx + 12;
    const hy = fy + 15;
    const depth = Math.round(3 + fill * 5) - (fill === 1 ? strain : 0);
    const hh = Math.round(7 + fill * 2);
    const lift = Math.round(-fill * 3);
    const reach = 5;
    const rimX = hx + sign * reach;
    const cy = hy - 6 + lift;
    const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    // The shaft from her mittens out to the canopy.
    for (let i = 0; i <= reach; i++) px(hx + sign * i, Math.round(hy + ((cy - hy) * i) / reach), VES_SAIL.d);
    ctx.fillStyle = VES_SAIL.k;
    ctx.fillRect(hx - 1, hy - 1, 3, 3);
    ctx.fillStyle = VES_SAIL.m;
    ctx.fillRect(hx, hy, 1, 1);
    // The canopy, side on: a dome bellying out downwind from its rim.
    for (let j = -hh - 1; j <= hh + 1; j++) {
      const edge = Math.abs(j) > hh;
      const t2 = Math.min(1, Math.abs(j) / (hh + 0.6));
      const w = Math.max(1, Math.round(depth * Math.sqrt(1 - t2 * t2)));
      const y = cy + j;
      for (let i = 0; i <= w; i++) {
        const x = rimX + sign * i;
        let c = VES_SAIL.q;
        if (edge || i === w) c = VES_SAIL.k;
        else if (i === 0) c = j % 3 === 0 ? VES_SAIL.k : VES_SAIL.Q;
        else if (i === Math.round(w * 0.5)) c = VES_SAIL.Q;
        else if (j < -hh / 2 && i === w - 1) c = VES_SAIL.lit;
        px(x, y, c);
      }
    }
    // Her umbrella's yellow patch.
    const pw = Math.max(1, Math.round(depth * 0.7));
    ctx.fillStyle = VES_SAIL.m;
    ctx.fillRect(sign < 0 ? rimX - pw - 1 : rimX + pw, cy + 2, 2, 2); // (sign: downwind of the rim)
    // Wind pouring into its mouth from behind her, and spilling past it, while it's full.
    if (fill === 1) {
      for (let i = 0; i < 4; i++) {
        const p = (this.time * 3.2 + i * 0.27) % 1;
        const len = 5 + (i % 2) * 3;
        const y = cy - hh + 2 + i * Math.round((2 * hh - 2) / 3);
        const head = rimX - sign * Math.round(22 - p * 30);
        ctx.fillStyle = `rgba(216, 240, 250, ${(0.8 * (1 - p)).toFixed(3)})`;
        ctx.fillRect(Math.min(head, head + sign * -len), y, len, 1);
      }
    }
  }

  // (draft, 7 Dec 2026) The key to press, over Ves's head, in the same little key-cap look as the paddy knockers'
  // Z (paddySteps.js): Q SAIL aboard in the gust's water once Ves has twigged it (sail_tug), Q FURL when the open
  // umbrella has you pinned against a bank.
  drawSailPrompt(ctx, cam) {
    const b = this.aboard;
    const scene = this.scene;
    if (!b || scene.textbox.isOpen || scene.cutscene || !inParty(VES) || !this.ves() || !this.rules.inGust(b.tx, b.ty)) return;
    const said = WORLD_STATE.ferrySaid ?? [];
    let label = null;
    if (!this.sailOpen && !this.sailAnim && (said.includes('sail_tug') || said.includes('sail_first'))) label = 'SAIL';
    else if (this.sailOpen && !b.step && !this.rules.isLanding(b.tx, b.ty) && !this.rules.windNext(b.tx, b.ty, this.wind.sign)) label = 'FURL';
    if (!label) return;
    const ves = this.ves();
    const bob = Math.round(Math.sin(this.time * 4) * 0.8);
    const x = Math.round(ves.x - cam.x) - 14;
    const y = Math.round(ves.y - cam.y) - 46 + bob;
    const bw = drawKeyBadge(ctx, x + 5, y);
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'start';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3a2418';
    ctx.fillText(label, x + 5 + bw / 2 + 4, y + 5.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + 5 + bw / 2 + 3, y + 4.5);
    ctx.textBaseline = 'alphabetic';
  }

  drawBoat(ctx, cam, b) {
    const x = Math.round(b.x + (b.kickX ?? 0) - cam.x);
    // (ride feel pass) The bob rounded on its own, the same as the party standing on the deck, so they never part by a pixel.
    const y = Math.round(b.y + (b.kickY ?? 0) - cam.y) + Math.round(b.bob);
    if (x < -60 || y < -50 || x > W + 10 || y > H + 10) return;
    // The wake behind it when it moves.
    if (b.step) {
      const dx = Math.sign(b.step.tx - b.step.fx);
      const dy = Math.sign(b.step.ty - b.step.fy);
      ctx.fillStyle = 'rgba(232, 246, 250, 0.5)';
      for (let i = 0; i < 6; i++) {
        const back = 4 + i * 5;
        const sx = dx ? (dx > 0 ? x - back : x + FERRY_W * T + back) : x + 6 + (i % 3) * 16;
        const sy = dy ? (dy > 0 ? y - back + 6 : y + FERRY_H * T + back) : y + 10 + (i % 2) * 14;
        ctx.fillRect(sx, sy, dx ? 4 : 2, dx ? 1 : 3);
      }
    }
    // The mooring rope, tied up at a landing: from the bow cleat to a stake on the bank.
    if (b.docked && !b.step) this.drawMooring(ctx, cam, b, x, y);
    ctx.drawImage(ferryCanvas, x, y - 4);
    // Water lapping along the hull.
    ctx.fillStyle = 'rgba(232, 246, 250, 0.55)';
    const lap = Math.round(Math.sin(this.time * 3 + b.x) * 2);
    ctx.fillRect(x + 4 + lap, y + 31, 10, 1);
    ctx.fillRect(x + 26 - lap, y + 31, 12, 1);
  }

  drawMooring(ctx, cam, b, x, y) {
    const r = this.rules;
    for (const dir of ['left', 'right', 'up', 'down']) {
      const land = r.sideTiles(b.tx, b.ty, dir).find(([tx, ty]) => !this.map.water(tx, ty));
      if (!land) continue;
      const [tx, ty] = land;
      const sx = Math.round(tx * T - cam.x + (dir === 'left' ? 11 : dir === 'right' ? 4 : 8));
      const sy = Math.round(ty * T - cam.y + (dir === 'up' ? 12 : 6));
      // The stake: a short post driven into the bank.
      ctx.fillStyle = '#2a1e22';
      ctx.fillRect(sx - 2, sy - 7, 4, 9);
      ctx.fillStyle = '#714c2b';
      ctx.fillRect(sx - 1, sy - 6, 2, 7);
      ctx.fillStyle = '#a87a4a';
      ctx.fillRect(sx - 1, sy - 6, 2, 1);
      // The rope from the cleat, sagging.
      const cx = x + (dir === 'right' ? 44 : 6);
      const cy = y + 8;
      ctx.fillStyle = '#a8844e';
      for (let i = 0; i <= 12; i++) {
        const k = i / 12;
        const px = cx + (sx - cx) * k;
        const py = cy + (sy - 4 - cy) * k + Math.sin(k * Math.PI) * 3;
        ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
      return;
    }
  }

  // The ferryman: the river folk's old otter (ch7Folk.js), arms folded while the ferry's still and poling from
  // the back (`_pole`, `_pole_left`: facing the way it goes) while it moves. A room can name another with
  // `ferryman`; the stand-in only if neither exists.
  drawFerryman(ctx, cam, b) {
    const base = b.ferryman ?? FERRYMAN;
    const moving = Boolean(b.step);
    let name = animationFrame(base, 0) ? base : STUB;
    if (moving && name === base) {
      const pole = b.heading === 'left' ? `${base}_pole_left` : `${base}_pole`;
      if (animationFrame(pole, 0)) name = pole;
    }
    const frame = animationFrame(name, moving ? this.time : this.time * 0.5, moving ? 0.22 : 0.4);
    if (!frame) return;
    const fx = Math.round(b.x + (b.kickX ?? 0) - cam.x + SEATS.ferryman[0] - frame.width / 2);
    const fy = Math.round(b.y + (b.kickY ?? 0) - cam.y + SEATS.ferryman[1] - frame.height) + Math.round(b.bob);
    ctx.drawImage(frame, fx, fy);
  }

  drawGlow(ctx) {
    const cam = this.scene.camera;
    // (7 Dec 2026, Patrick: the ferry was a muddy box at night.) Moonlight on the deck: the planks' seams, the
    // rail's top edge and the ferryman's outline pick up a cool light so they read against the water.
    const night = valleyNight().night;
    if (night > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const bt of this.boats) {
        const bx = Math.round(bt.x - cam.x);
        const by = Math.round(bt.y - cam.y + bt.bob) - 4;
        if (bx < -60 || by < -50 || bx > W + 10 || by > H + 10) continue;
        ctx.fillStyle = `rgba(70, 82, 120, ${(0.2 * night).toFixed(3)})`;
        ctx.fillRect(bx + 2, by + 9, 44, 21);
        ctx.fillStyle = `rgba(150, 165, 215, ${(0.16 * night).toFixed(3)})`;
        for (let row = 0; row < 7; row++) ctx.fillRect(bx + 2, by + 8 + row * 3 + (row > 3 ? 1 : 0) + 1, 44, 1);
        ctx.fillStyle = `rgba(190, 205, 255, ${(0.5 * night).toFixed(3)})`;
        ctx.fillRect(bx + 1, by + 2, 46, 1);
        ctx.fillRect(bx + 1, by + 30, 46, 1);
        ctx.globalAlpha = 0.28 * night;
        this.drawFerryman(ctx, cam, bt);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    // Puffs of wind and petals off the sail.
    for (const p of this.puffs) {
      const a = 1 - p.t / p.life;
      ctx.fillStyle = p.petal ? `rgba(255, 198, 218, ${a})` : `rgba(255, 255, 255, ${0.6 * a})`;
      ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), p.petal ? 2 : 3, 1);
    }
    // (draft, 7 Dec 2026) The gust through the air across the whole screen, and the Q prompt. (The little wind mark
    // that used to sit over the ferry is gone: the whole water and sky tell it now.)
    this.drawWindOver(ctx);
    this.drawSailPrompt(ctx, cam);
    if (this.flash > 0.02) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.35 * this.flash})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

// A room with a `ferry` gets one (anywhere else, nothing).
export function makeRiverFerry(scene) {
  return scene.roomData?.ferry ? new RiverFerry(scene) : null;
}
