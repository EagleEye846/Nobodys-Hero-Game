import { promptName } from '../engine/input.js';
import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H, UI_SCALE } from '../config.js';
import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import { PLAYER_PALETTE, PLAYER_HANG_SPRITES } from '../data/art/player.js';
import { VES_PALETTE } from '../data/art/vesper.js';
import { memberFrames } from '../characters/party.js';
import { sfx } from '../audio/music.js';
import { textFile } from '../engine/textLoader.js';
import { inUiSpace } from '../engine/screen.js';
import { drawText } from '../ui/text.js';
import { drawKeyBadge } from '../ui/keyBadge.js';
import { canRide, VES, HOLD_OFFSET } from './windGeyser.js';
import { drawWordBubble } from './narration.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { SCENES } from '../data/scenes/index.js';

// HOOK LINES (draft, 11 Dec 2026; chapter 7 act two, the Moat). Ropes strung high across the canals between
// posts and hooks in the walls: washing lines, streamer lines. Stand by a line's first post with Ves along and
// press Q: she hooks the crook of her umbrella over the rope, the hero holds on to her hand, and the pair of
// you slide along it. The rope sags in the middle; downhill you pick up speed, uphill you slow (never to a stop).
//
// Where two lines cross or run close, a prompt flashes (brackets on the other rope, a Q over you). Press Q
// while it shows and you JUMP across to the other line, keeping your speed: a rhythm, line to line. Miss it and
// you ride to the end of the line you're on. A line that ends at a landing sets you down there; one that ends
// over water drops you in: a splash, no harm done, and you're back where you got on.
//
// Things hanging on a line (a sheet, a shirt, a flag) knock you off if you ride into them: hop to another line
// to get past. Knocked off over water is a splash (back to the start); over dry ground you just land there.
//
// Bramble doesn't ride. He runs along the bank below yelling after you, and gets to the far end last, out of
// breath. Give the line a `bank` path for him; without one he catches up just after you land.
//
// A room lists its lines in `hookLines`:
//
//   hookLines: [
//     { id: 'a', from: { x: 4, y: 9 }, to: { x: 15, y: 9, h: 40 }, land: { x: 16, y: 9 },
//       bank: [[4, 11], [15, 11], [16, 10]],
//       hangs: [{ at: 0.6, look: 'sheet' }] },
//     { id: 'b', from: { x: 9, y: 6, look: 'hook' }, to: { x: 20, y: 12 }, board: false },
//   ],
//
//   id      a name for it (for messages)
//   from    where the rope starts: the tile its post stands on. `h`: how high up the rope ties on, in pixels
//           (48 if left out). `look`: 'post' (a wooden pole, the default: its tile becomes solid), 'pole' (the
//           same pole standing in the water) or 'hook' (an iron eye in a wall: nothing stands on the tile)
//   to      where it ends, the same way. Tie it lower than `from` and the ride runs downhill, faster.
//   land    the tile the end of the ride sets you down on (next to the `to` post). Leave it out and the line
//           ends over water: you drop in and go back to the start.
//   board   false: you can't get on at `from`, only hop across onto it from another line
//   hop     false: no hopping on or off this line
//   sag     how far the middle dips, in pixels (from its length if left out)
//   speed   pixels a second as you push off (60)
//   bank    Bramble's run: tiles, a path along the ground from by the first post to by the landing
//   hangs   things on the line: { at: 0 to 1 along it, look: 'sheet' | 'shirt' | 'socks' | 'flag',
//           blocks: false for one you pass under } (every one blocks unless it says not)
//   streamers  false for a bare rope; otherwise little pennants hang along it (colours: an array of hex)
//   knots   how many knots, evenly along it (0). Passing one: a wooden tock, Ves lifts her knees. They set a beat.
//   next    the id of the line the FLAG KNOT jumps you to. The last knot becomes a bunch of bright streamers
//           (fluttering harder as you near it); press Q within `window` seconds of passing it (0.20; tight lines
//           0.14) and you sail across to `next`, keeping your speed, with a rising note (each good jump in a
//           chain a step higher). Press early, or not at all, and you come off. A line with `next` has no
//           proximity hops of its own.
//   on      the plan's way of writing hangs: { kind: 'washing', at } (a sheet) or { kind: 'gull_row', at, span }
//           (gulls sat along that stretch: they lift off at the tock of the knot before them and settle back a
//           second later; arrive on the beat and they're up, off it and they knock you loose)
//   sag     'water': slack enough that the middle dips to the water: feet skim, spray, speed drops
//   jumpSlow    stretches this line's flag jump (2 = twice as long: the breath where time slows)
//   jumpNarrate floating words shown as you make that jump (narration.js), `jumpScreen` { x, y } for where
//
// Ends and landings can also be written [x, y]. A room can give Bramble one route for all its lines with
// `bankPath: [[x, y], ...]` (used by the first line, or the only one), and its own yells with
// `bankLines: { start: [...], run: [...], jump: [...], miss: [...], arrive: [...] }`.
//
// Hops (the proximity kind) need no data: wherever two lines without `next` pass within HOP_REACH pixels in the
// air, the prompt shows there.
//
// A RACE (draft, 12 Dec 2026; the washer twins in mt_6): `hookRace: { from, to, route, par, armed, win, winAgain,
// winMore, finish, again }`. While the scene `armed` counts as seen (a scene's `see` step sets it), getting on line
// `from` starts the clock and uses it up. A sheet runs the `route` lines (ids, in order) at `par` seconds, a little
// above your ropes, so you can see whether you're ahead. Landing off line `to` stops the clock: inside `par` plays
// `win` (the first time), then `winAgain` (once), then `winMore`; slower plays `finish` the first time, then
// `again`. A splash ends the heat; so does standing about off the lines for more than 8 seconds.
//
// Words (Bramble's yells, a line with no Ves) are in text/interactions/hooklines.txt; the room's own
// `textFile` is looked in first, so a room can give its own.

const TEXT = 'interactions/hooklines.txt';
const POST_H = 48;
const HOP_REACH = 26;        // how near two lines must pass (pixels, in the air) for a hop
const HOP_LEAD = 10;         // the prompt shows this far before the sweet spot ...
const HOP_TAIL = 8;          // ... and this far past it
const HOP_SECONDS = 0.28;
const BOARD_SECONDS = 0.55;
const LAND_SECONDS = 0.38;
const GRAVITY = 240;         // the pull along the rope downhill (px/s^2 per unit of slope)
const CRUISE = 95;           // the speed a level line settles to (px/s): a 4-knot line is about 3 seconds
const SETTLE = 0.8;          // how quickly the speed settles back towards CRUISE
const SKIM_SPEED = 55;       // feet in the water on a `sag: 'water'` line
const MIN_SPEED = 28;
const MAX_SPEED = 210;
const FALL_G = 520;
const BRAMBLE_RUN = 82;      // px/s along the bank while you ride
const BRAMBLE_SPRINT = 100;  // once you've landed
const BRAMBLE_WAIT = 4;      // longest you'll stand waiting for him (seconds)
const YELL_EVERY = 1.7;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
const footOf = (t) => ({ x: (t.x + 0.5) * T, y: (t.y + 1) * T - 3 });
// An end or a landing given as [x, y] (the plan's way) or { x, y, h, look }.
const tileOf = (t) => (Array.isArray(t) ? { x: t[0], y: t[1] } : t);
const GULL_LIFT = 1.0;       // seconds a row of gulls stays up after the tock before them
const FLAG_EARLY = 0.6;      // a press this far (seconds) before the flag knot's window counts as a miss
const tileKey = (t) => `${t.x},${t.y}`;
const STREAMERS = ['#e8f1f8', '#3d7fb8', '#f2c94c', '#d9553f', '#7fc4d8'];

// --- The rope's shape ---
// Sampled every 2 pixels of ground: { x, y } the ground under it, z its height, s the length along it so far.
export function buildLine(raw, index = 0) {
  const spec = { ...raw, from: tileOf(raw.from), to: tileOf(raw.to), land: raw.land && typeof raw.land === 'object' ? tileOf(raw.land) : null };
  const a = footOf(spec.from);
  const b = footOf(spec.to);
  const ha = spec.from.h ?? POST_H;
  const hb = spec.to.h ?? POST_H;
  const ground = Math.hypot(b.x - a.x, b.y - a.y);
  // `sag: 'water'`: slack enough that the middle dips to the water (feet skim it).
  const skims = spec.sag === 'water';
  const sag = skims ? Math.max(0, (ha + hb) / 2 - 26) : typeof spec.sag === 'number' ? spec.sag : Math.min(14, 4 + ground * 0.04);
  const n = Math.max(2, Math.ceil(ground / 2));
  const pts = [];
  let s = 0;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: ha + (hb - ha) * u - sag * 4 * u * (1 - u), u };
    if (i) {
      const q = pts[i - 1];
      s += Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
    }
    p.s = s;
    pts.push(p);
  }
  // Knots, evenly along it; with a `next` line the last is the flag knot, where you jump.
  const nKnots = Math.max(0, spec.knots ?? 0);
  const knots = Array.from({ length: nKnots }, (_, k) => (s * (k + 1)) / (nKnots + 1));
  const flag = spec.next ? (knots.length ? knots[knots.length - 1] : s * 0.8) : null;
  // Things on it: `hangs` (this file's name) or `on` (the plan's: kind 'washing' or 'gull_row', with `span`).
  const things = [...(spec.hangs ?? []), ...(spec.on ?? []).map((o) => ({ ...o, look: o.look ?? (o.kind === 'gull_row' ? 'gulls' : 'sheet') }))];
  const hangs = things.map((h) => {
    const at = clamp(h.at ?? 0.5, 0, 1) * s;
    const span = h.look === 'gulls' ? Math.max(8, (h.span ?? 0.15) * s) : 0;
    // Gulls lift off at the tock of the last knot before them.
    const before = knots.filter((k) => k <= at).pop() ?? null;
    return { ...h, s: at, s0: at, s1: at + span, blocks: h.blocks !== false, knot: before };
  });
  return {
    spec, index, id: spec.id ?? `line ${index + 1}`, pts, length: s, dir: Math.sign(b.x - a.x) || 1,
    hangs, hops: [], knots, flag, skims,
  };
}

// The point `s` along a line, eased between samples.
function pointAt(line, s) {
  const pts = line.pts;
  s = clamp(s, 0, line.length);
  let lo = 0;
  let hi = pts.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].s <= s) lo = mid; else hi = mid;
  }
  const p = pts[lo];
  const q = pts[hi];
  const k = q.s > p.s ? (s - p.s) / (q.s - p.s) : 0;
  return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, z: p.z + (q.z - p.z) * k, u: p.u + (q.u - p.u) * k };
}

// Where each line passes near another: a run of samples within HOP_REACH (in the air), and its closest point.
// Each hop is { to, at (s on this line), toAt (s on the other at the closest point), from, until }.
function findHops(lines) {
  for (const a of lines) {
    if (a.spec.hop === false || a.flag !== null) continue;
    for (const b of lines) {
      if (a === b || b.spec.hop === false) continue;
      // (draft, 12 Dec 2026) `hopsTo: [ids]`: only these lines can be hopped onto from this one (mt_9's fork, where
      // the pontoon's line back crosses line e at the same spot as line f and would always win the hop).
      if (a.spec.hopsTo && !a.spec.hopsTo.includes(b.id)) continue;
      let run = null;
      const flush = () => {
        if (run) a.hops.push({ to: b, at: run.best.s, toAt: run.best.toS, from: run.from - HOP_LEAD, until: Math.max(run.until, run.best.s) + HOP_TAIL });
        run = null;
      };
      for (const p of a.pts) {
        let near = null;
        for (const q of b.pts) {
          const d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
          if (d <= HOP_REACH && (!near || d < near.d)) near = { d, s: q.s };
        }
        if (!near) { flush(); continue; }
        // Not the very ends: a hop is mid-line.
        if (near.s < 6 || near.s > b.length - 10) { flush(); continue; }
        if (!run) run = { from: p.s, until: p.s, best: { d: near.d, s: p.s, toS: near.s } };
        run.until = p.s;
        if (near.d < run.best.d) run.best = { d: near.d, s: p.s, toS: near.s };
      }
      flush();
    }
  }
}

// --- Pictures ---
// Ves hanging from the crook of her furled umbrella, the hero holding her hand, made for going right (mirrored
// for left). Her own hand-float frames from the umbrella's shaft down (the open canopy left off), the crook
// drawn over the rope, and the furled canopy's tip poking out below her coat.
const VX = 6;
const VY = 4;
export const HOOK_AT = { x: VX + 8, y: VY + 1 };   // where the crook sits on the rope
const RIDE_SCALE = 1;
const CW = 36;
const CH = 42;
let pairs = null;
let heroHold = null;
function pairPicture(frame, left) {
  pairs ??= new Map();
  const key = `${frame}|${left}`;
  if (pairs.has(key)) return pairs.get(key);
  const ves = memberFrames(VES)?.[frame ? 'floatHandB' : 'floatHandA'];
  heroHold ??= [makeSprite(PLAYER_HANG_SPRITES.holdA, PLAYER_PALETTE), makeSprite(PLAYER_HANG_SPRITES.holdB, PLAYER_PALETTE)];
  const c = Object.assign(document.createElement('canvas'), { width: CW, height: CH });
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (ves) {
    // The furled canopy's tip, behind her: hanging down past her coat.
    g.fillStyle = VES_PALETTE.k;
    g.fillRect(VX + 10, VY + 18, 4, 11);
    g.fillStyle = VES_PALETTE.q;
    g.fillRect(VX + 11, VY + 18, 2, 9);
    g.fillStyle = VES_PALETTE.Q;
    g.fillRect(VX + 11, VY + 22, 1, 1);
    g.fillStyle = VES_PALETTE.k;
    g.fillRect(VX + 11, VY + 29, 1, 2);
    // Her, from the shaft down.
    g.drawImage(ves, 0, 6, ves.width, ves.height - 6, VX, VY + 6, ves.width, ves.height - 6);
    // The shaft up to the crook, and the crook over the rope.
    g.fillStyle = VES_PALETTE.k;
    g.fillRect(VX + 6, VY + 1, 1, 5);
    g.fillRect(VX + 9, VY + 1, 1, 5);
    g.fillStyle = VES_PALETTE.d;
    g.fillRect(VX + 7, VY + 1, 2, 5);
    g.fillStyle = VES_PALETTE.k;
    g.fillRect(VX + 7, VY - 3, 4, 1);
    g.fillRect(VX + 6, VY - 2, 1, 3);
    g.fillRect(VX + 11, VY - 2, 1, 3);
    g.fillStyle = VES_PALETTE.d;
    g.fillRect(VX + 7, VY - 2, 4, 1);
    g.fillRect(VX + 7, VY - 1, 1, 2);
    g.fillRect(VX + 10, VY - 1, 1, 2);
    g.fillStyle = VES_PALETTE['4'];
    g.fillRect(VX + 8, VY - 2, 1, 1);
  }
  g.drawImage(heroHold[frame], VX + HOLD_OFFSET.x, VY + HOLD_OFFSET.y);
  const out = left ? flipHorizontal(c) : c;
  pairs.set(key, out);
  return out;
}

// --- Words ---
function words(scene, section) {
  for (const path of [scene.roomData.textFile, TEXT]) {
    if (!path) continue;
    try {
      const entries = textFile(path)[section];
      if (entries?.length) return entries;
    } catch { /* that file isn't loaded */ }
  }
  return [];
}
const pick = (list) => list[Math.floor(Math.random() * list.length)] ?? '';

// (draft, 12 Dec 2026) Whether a line with `when` is taut now (its lever as it says); a line without one always is.
export function leverSaysFor(name, on) {
  return name.startsWith('!') ? !on(name.slice(1)) : on(name);
}
function lineTaut(scene, line) {
  const when = line.spec.when;
  return !when || leverSaysFor(when, (n) => Boolean(scene.room?.isLeverOn?.(n)));
}

// --- The lines in a room ---
export class HookLines {
  constructor(scene) {
    this.scene = scene;
    this.lines = scene.roomData.hookLines.map((spec, i) => buildLine(spec, i));
    findHops(this.lines);
    this.ride = null;
    this.splashes = [];
    this.bubbles = [];
    this.time = 0;
    // The posts stand in the way.
    const room = scene.room;
    room.blockedTiles ??= new Set();
    for (const line of this.lines) {
      for (const end of [line.spec.from, line.spec.to]) if ((end.look ?? 'post') !== 'hook') room.blockedTiles.add(tileKey(end));
    }
    this.things = [];
    for (const line of this.lines) {
      for (const [end, other] of [[line.spec.from, line.spec.to], [line.spec.to, line.spec.from]]) {
        const look = end.look ?? 'post';
        const foot = footOf(end);
        const lean = Math.sign(footOf(other).x - foot.x);
        this.things.push({ sortY: look === 'hook' ? -1e9 : foot.y, draw: (ctx, cam) => drawAnchor(ctx, cam, foot, end.h ?? POST_H, look, lean) });
      }
    }
  }

  get riding() {
    return Boolean(this.ride);
  }

  // Q by a line's first post: on you get (Q is Ves's key; it was Z until 13 Dec 2026). True if Q was used.
  tryStart(input) {
    if (!input.wasPressed('swap') || this.ride) return false;
    const scene = this.scene;
    const p = scene.player;
    if (p.isAirborne || p !== (scene.heroBody ?? p)) return false;
    const [tx, ty] = p.tilePosition();
    const line = this.lines.find((l) => l.spec.board !== false && Math.abs(l.spec.from.x - tx) <= 1 && Math.abs(l.spec.from.y - ty) <= 1);
    if (!line) return false;
    // (draft, 12 Dec 2026) `when: '<lever>'` ('!name' for off): a line that's only taut while that lever says so
    // (mt_9's lines, strung to posts on pontoons: slack in the mud at low water). Slack, its `slackText` is said.
    if (!lineTaut(scene, line)) {
      const said = words(scene, line.spec.slackText ?? 'line_slack');
      if (said.length) scene.textbox.open([said[0]]);
      return true;
    }
    if (!canRide()) {
      const said = words(scene, 'line_no_ves');
      if (said.length) scene.textbox.open([said[0]]);
      return true;
    }
    this.board(line);
    return true;
  }

  board(line) {
    const scene = this.scene;
    const p = scene.player;
    p.moving = false;
    const ves = scene.followers.find((f) => f.id === VES);
    const bramble = scene.followers.find((f) => f.id === 'bramble' && !f.hidden && !scene.isSplitOff?.('bramble'));
    this.ride = {
      line, s: 0, v: line.spec.speed ?? 60, state: 'board', t: 0, frame: 0, cool: 0, gone: 0,
      start: { x: p.x, y: p.y, facing: p.facing }, from: { x: p.x, y: p.y },
      ves, vesWasHidden: ves?.hidden ?? false, bramble, hop: null, yellT: 0.6, waited: 0,
    };
    if (ves) ves.hidden = true;
    this.startRace(line);
    this.startBramble(line);
    sfx('umbrella');
  }

  // Bramble's run along the bank (or off out of sight, to catch you up after).
  startBramble(line) {
    const r = this.ride;
    const b = r.bramble;
    if (!b) return;
    const first = this.poolLine('start');
    if (first) this.bubble(() => b, first, 1.6, 0.3);
    r.yellT = 2.2;
    const route = line.spec.bank ?? (this.lines.length === 1 || line.index === 0 ? this.scene.roomData.bankPath : null) ?? [];
    const bank = route.map(([x, y]) => footOf({ x, y }));
    if (bank.length >= 2) {
      let len = 0;
      const path = bank.map((pt, i) => {
        if (i) len += Math.hypot(pt.x - bank[i - 1].x, pt.y - bank[i - 1].y);
        return { ...pt, d: len };
      });
      r.bank = { path, len, d: 0 };
      // He sets off from where he stood: straight to the start of his path first.
      r.bank.lead = { x: b.x, y: b.y };
    } else {
      r.bank = null;
      b.hidden = true;
    }
  }

  // Where Bramble is `d` along his bank run.
  bankPoint(d) {
    const path = this.ride.bank.path;
    for (let i = 1; i < path.length; i++) {
      if (path[i].d >= d) {
        const a = path[i - 1];
        const b = path[i];
        const k = b.d > a.d ? (d - a.d) / (b.d - a.d) : 1;
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dx: b.x - a.x, dy: b.y - a.y };
      }
    }
    const last = path[path.length - 1];
    return { x: last.x, y: last.y, dx: 0, dy: 0 };
  }

  // --- The race (hookRace, above) ---
  startRace(line) {
    const spec = this.scene.roomData.hookRace;
    if (!spec || line.spec.id !== spec.from) return;
    const seen = (WORLD_STATE.seenScenes ??= []);
    if (!seen.includes(spec.armed)) return;
    WORLD_STATE.seenScenes = seen.filter((id) => id !== spec.armed);
    const route = (spec.route ?? []).map((id) => this.lines.find((l) => l.spec.id === id)).filter(Boolean);
    this.race = { t: 0, idle: 0, spec, route, len: route.reduce((a, l) => a + l.length, 0) };
  }

  updateRace(dt) {
    const race = this.race;
    if (!race) return;
    race.t += dt;
    race.idle = this.ride ? 0 : race.idle + dt;
    if (race.idle > 8) this.race = null;
  }

  // Off line `to` and down: the clock stops, and the twins have their say.
  endRace() {
    const race = this.race;
    this.race = null;
    const spec = race.spec;
    const seen = WORLD_STATE.seenScenes ?? [];
    const won = race.t <= spec.par;
    const id = won ? [spec.win, spec.winAgain, spec.winMore].find((s, i) => i === 2 || !seen.includes(s))
      : !seen.includes(spec.finish) ? spec.finish : spec.again;
    this.lastRace = { t: race.t, won };
    if (SCENES[id]) this.scene.playCutscene(SCENES[id]);
  }

  // The sheet, run out hand over hand along the route at par pace, a little above the ropes.
  drawRace(ctx, cam, t) {
    const race = this.race;
    if (!race?.route.length) return;
    let d = Math.min(1, race.t / race.spec.par) * race.len;
    let line = race.route[race.route.length - 1];
    for (const l of race.route) {
      if (d <= l.length) { line = l; break; }
      d -= l.length;
    }
    const p = pointAt(line, Math.min(d, line.length));
    drawHang(ctx, Math.round(p.x - cam.x), Math.round(p.y - p.z - 12 - cam.y), 'sheet', t, d);
  }

  update(dt, input) {
    this.time += dt;
    this.updateFx(dt);
    this.updateRace(dt);
    const r = this.ride;
    if (!r) return false;
    const scene = this.scene;
    r.t += dt;
    r.frame = Math.floor(this.time / 0.22) % 2;
    r.cool = Math.max(0, r.cool - dt);
    this.updateBramble(dt);
    const line = r.line;

    if (r.state === 'board') {
      // Ves hops up and hooks on; you go up with her.
      if (r.t >= BOARD_SECONDS) {
        sfx('hook');
        r.state = 'ride';
        r.t = 0;
      }
    } else if (r.state === 'ride') {
      const a = pointAt(line, r.s);
      const b = pointAt(line, r.s + 2);
      const slope = (a.z - b.z) / 2;
      // Downhill speeds you up, uphill slows you; on the level it settles back to a steady glide.
      const skimming = line.skims && a.z < 36;
      const settle = skimming ? SKIM_SPEED : CRUISE;
      r.v = clamp(r.v + (GRAVITY * slope + (settle - r.v) * SETTLE) * dt, MIN_SPEED, MAX_SPEED);
      if (skimming && Math.random() < dt * 30) this.spray(a.x, a.y);
      const was = r.s;
      r.s += r.v * dt;
      // A tock at each knot, Ves lifting her knees.
      for (const k of line.knots) {
        if (was < k && r.s >= k) {
          sfx('lineTock');
          r.knee = this.time;
          (r.tocks ??= new Map()).set(`${line.index}:${k}`, this.time);
        }
      }
      const hop = this.hopOnOffer();
      const flag = this.flagOnOffer();
      const pressed = input.wasPressed('swap') && r.cool <= 0;
      if (pressed && flag?.inWindow) this.startHop({ to: flag.to, toAt: 0 }, true);
      else if (pressed && flag) {
        // Early, out of the window: the hook slips.
        this.missed();
        this.knockOff('miss');
      } else if (hop && pressed) this.startHop(hop);
      // Into something hanging on the line: knocked off.
      else if (this.hitsHang(line, r.s)) {
        const h = this.hitsHang(line, r.s);
        h.flap = this.time;
        sfx('thud');
        this.missed();
        this.knockOff('knock');
      } else if (line.flag !== null && r.s > line.flag + (line.spec.window ?? 0.2) * r.v) {
        // Past the flag knot without jumping: you come off.
        this.missed();
        this.knockOff('miss');
      } else if (r.s >= line.length - 4) {
        if (line.spec.land) this.startLanding(line.spec.land);
        else this.knockOff('end');
      }
    } else if (r.state === 'hop') {
      const k = Math.min(1, r.t / r.hop.seconds);
      if (k >= 1) {
        r.line = r.hop.to;
        r.s = r.hop.toAt;
        r.hop = null;
        r.state = 'ride';
        r.cool = 0.25;
        sfx('hook');
      }
    } else if (r.state === 'land') {
      if (r.t >= LAND_SECONDS) {
        sfx('land');
        this.placeHero(r.landAt);
        r.state = 'wait';
        r.t = 0;
      }
    } else if (r.state === 'fall') {
      r.vz += FALL_G * dt;
      r.z -= r.vz * dt;
      if (r.z <= 0) this.hitBottom();
    } else if (r.state === 'splash') {
      if (this.race) this.race = null;
      if (r.t >= 1.15) {
        // Under the dark: back to the start, dripping.
        this.placeHero(r.start, r.start.facing);
        this.resetBramble();
        r.state = 'reset';
        r.t = 0;
        const line2 = pick(words(scene, 'splash_ves'));
        if (line2 && r.ves) this.bubble(() => this.vesSpot(), line2, 2.4, 0.5);
      }
    } else if (r.state === 'reset') {
      if (r.t >= 0.45) this.end();
    } else if (r.state === 'wait') {
      // On the far side: waiting for Bramble to puff up.
      r.waited += dt;
      if (this.brambleArrived() || r.waited >= BRAMBLE_WAIT) {
        if (r.bramble && !r.panted) this.pant();
        if (r.t >= 0.35) this.end();
      } else r.t = 0;
    }
    if (this.ride) scene.followCamera(this.focus());   // (end() above clears the ride)
    return true;
  }

  // The hop the prompt shows right now, if any.
  hopOnOffer() {
    const r = this.ride;
    if (!r || r.state !== 'ride') return null;
    return r.line.hops.find((h) => r.s >= h.from && r.s <= h.until) ?? null;
  }

  // The flag knot's jump, if this line has one and it's near: { to, inWindow }. In the window, Z jumps;
  // pressed before it (within FLAG_EARLY seconds of it), the hook slips.
  flagOnOffer() {
    const r = this.ride;
    const line = r?.line;
    if (!line || line.flag === null || r.state !== 'ride') return null;
    const to = this.lines.find((l) => l.id === line.spec.next);
    if (!to) return null;
    const window = line.spec.window ?? 0.2;
    const until = (line.flag - r.s) / Math.max(1, r.v);
    if (until > window + FLAG_EARLY || until < -window) return null;
    return { to, inWindow: Math.abs(until) <= window, until, window };
  }

  // The hanging thing you're riding into, if any: a sheet or a shirt where it hangs; a row of gulls anywhere
  // along their stretch unless they're up (they lift at the tock of the knot before them, for GULL_LIFT seconds).
  hitsHang(line, s) {
    const r = this.ride;
    return line.hangs.find((h) => {
      if (!h.blocks) return false;
      if (h.look !== 'gulls') return Math.abs(h.s - s) < 5;
      if (s < h.s0 - 3 || s > h.s1 + 3) return false;
      return !this.gullsUp(line, h, r);
    }) ?? null;
  }

  gullsUp(line, h, r = this.ride) {
    if (h.knot === null) return Boolean(r && r.line === line && r.s > h.s0 - 30);
    const at = r?.tocks?.get(`${line.index}:${h.knot}`);
    return at !== undefined && this.time - at < GULL_LIFT;
  }

  missed() {
    const r = this.ride;
    r.chain = 0;
    const yell = this.poolLine('miss');
    if (yell && r.bramble && !r.bramble.hidden) this.bubble(() => r.bramble, yell, 1.8, 0.4);
  }

  startHop(hop, flagJump = false) {
    const r = this.ride;
    const from = pointAt(r.line, r.s);
    if (flagJump) {
      r.chain = (r.chain ?? 0) + 1;
      sfx(`lineJump${Math.min(5, r.chain)}`);
      // (draft, 12 Dec 2026) A room's `bankLines.count`: Bramble counts the jumps of a chain in order (mt_9), every time.
      const count = this.scene.roomData.bankLines?.count;
      const yell = count?.length ? count[Math.min(r.chain, count.length) - 1] : this.poolLine('jump');
      if (yell && r.bramble && !r.bramble.hidden && (count?.length || Math.random() < 0.6)) this.bubble(() => r.bramble, yell, 1.2);
      const said = r.line.spec.jumpNarrate;
      if (said) this.scene.narration?.show({ text: said, screen: r.line.spec.jumpScreen ?? { x: 160, y: 36 }, hold: 1.6 });
    } else if (hop.to.spec.hopNarrate) {
      // (draft, 12 Dec 2026) The same breath for a hop ONTO a line (mt_9's last line, reached from the fork line):
      // `hopNarrate` words, `hopSlow` stretching the hop.
      this.scene.narration?.show({ text: hop.to.spec.hopNarrate, screen: hop.to.spec.jumpScreen ?? { x: 160, y: 36 }, hold: 1.6 });
      if (hop.to.spec.hopYell && r.bramble && !r.bramble.hidden) this.bubble(() => r.bramble, hop.to.spec.hopYell, 1.4);
    }
    // Onto the other line where it's nearest to where you are now.
    let best = hop.toAt;
    let bestD = Infinity;
    for (const q of hop.to.pts) {
      const d = Math.hypot(from.x - q.x, from.y - q.y, from.z - q.z);
      if (d < bestD && q.s > 4 && q.s < hop.to.length - 8) { bestD = d; best = q.s; }
    }
    // A long jump across a gap takes longer; `jumpSlow` stretches the line's jump (the time-slows breath).
    const to = pointAt(hop.to, best);
    const slow = flagJump ? (r.line.spec.jumpSlow ?? 1) : (hop.to.spec.hopSlow ?? 1);
    const seconds = HOP_SECONDS * Math.max(1, Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) / 30) * slow;
    r.hop = { to: hop.to, toAt: best, from, seconds };
    r.state = 'hop';
    r.t = 0;
    if (!flagJump) sfx('whoosh');
  }

  startLanding(tile) {
    const r = this.ride;
    const at = pointAt(r.line, r.line.length);
    r.landFrom = { x: at.x, y: at.y, z: at.z };
    r.landAt = footOf(tile);
    r.landAt.y += 2;
    r.state = 'land';
    r.t = 0;
    if (this.race && r.line.spec.id === this.race.spec.to) r.raceDone = true;
    sfx('umbrella');
  }

  // Off the line: dropping from where you are.
  knockOff(why) {
    const r = this.ride;
    const at = pointAt(r.line, r.s);
    r.fallAt = { x: at.x, y: at.y };
    r.z = at.z;
    r.vz = why === 'knock' ? -40 : 0;
    r.state = 'fall';
    r.t = 0;
    if (why === 'end') sfx('back');
  }

  hitBottom() {
    const r = this.ride;
    const scene = this.scene;
    const tx = Math.floor(r.fallAt.x / T);
    const ty = Math.floor((r.fallAt.y - 1) / T);
    r.z = 0;
    if (scene.room.isSolidTile(tx, ty)) {
      // In the water: a splash, then back to the start.
      sfx('splash');
      this.splash(r.fallAt.x, r.fallAt.y);
      r.state = 'splash';
      r.t = 0;
      scene.shakeCamera?.(2, 0.2);
      return;
    }
    // On dry ground: you land where you fell, and that's the ride over.
    sfx('bump');
    scene.shakeCamera?.(2, 0.2);
    this.placeHero(r.fallAt);
    r.state = 'wait';
    r.t = 0;
  }

  placeHero(at, facing = null) {
    const p = this.scene.player;
    p.x = Math.round(at.x);
    p.y = Math.round(at.y);
    p.remainderX = p.remainderY = 0;
    p.ground = 0;
    p.z = 0;
    p.moving = false;
    p.facing = facing ?? (this.ride.line.dir > 0 ? 'right' : 'left');
  }

  // (polish E, 13 Dec 2026) A spot `back` pixels beside (x, y) that isn't water or wall: that side, else the other
  // side, else right there (a pontoon two tiles wide, mt_9: Bramble and Ves were set down on the pool).
  firmBeside(x, y, back) {
    const room = this.scene.room;
    const firm = (px) => !room.isSolidTile(Math.floor(px / T), Math.floor((y - 1) / T));
    for (const dx of [back, -back]) if (firm(x + dx)) return { x: x + dx, y };
    return { x, y };
  }

  // (polish E) Whether a straight walk from a to b crosses water or wall (Bramble's last stretch to you).
  crossesSolid(a, b) {
    const room = this.scene.room;
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6);
    for (let i = 1; i < n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n;
      const y = a.y + ((b.y - a.y) * i) / n;
      if (room.isSolidTile(Math.floor(x / T), Math.floor((y - 1) / T))) return true;
    }
    return false;
  }

  // --- Bramble ---
  updateBramble(dt) {
    const r = this.ride;
    const b = r.bramble;
    if (!b) return;
    if (!r.bank) {
      // Out of sight, running round. He turns up just after you land.
      if (r.state === 'wait' && r.waited >= 0.7 && b.hidden) {
        const p = this.scene.player;
        const spot = this.firmBeside(p.x, p.y, r.line.dir > 0 ? -14 : 14);
        b.warpTo(spot.x, spot.y);
        b.hidden = false;
        this.dust(b.x, b.y);
        r.brambleHere = true;
      }
      return;
    }
    b.time += dt;
    const bank = r.bank;
    // In the water and back at the start: he's been put back with you.
    if (r.state === 'splash' || r.state === 'reset') {
      b.walking = b.running = false;
      return;
    }
    const riding = r.state === 'ride' || r.state === 'hop' || r.state === 'board';
    let speed = riding ? BRAMBLE_RUN : BRAMBLE_SPRINT;
    // Never ahead of you: on the line he set off along, he keeps a little behind you.
    if (riding && r.line === bank.line0) speed = Math.min(speed, Math.max(0, (r.s / r.line.length) * bank.len * 0.88 - bank.d) / Math.max(dt, 1e-3));
    bank.line0 ??= r.line;
    let target;
    if (bank.lead) {
      // To the start of his path first.
      const s = bank.path[0];
      const d = Math.hypot(s.x - bank.lead.x, s.y - bank.lead.y);
      const step = Math.min(d, BRAMBLE_SPRINT * dt);
      if (d <= 1) bank.lead = null;
      else {
        bank.lead.x += ((s.x - bank.lead.x) / d) * step;
        bank.lead.y += ((s.y - bank.lead.y) / d) * step;
      }
      target = { x: bank.lead?.x ?? s.x, y: bank.lead?.y ?? s.y, dx: s.x - b.x, dy: s.y - b.y };
    } else if (bank.d < bank.len) {
      bank.d = Math.min(bank.len, bank.d + speed * dt);
      target = this.bankPoint(bank.d);
    } else if (r.state === 'wait' || r.state === 'land') {
      // The end of his path: over to you.
      const p = this.scene.player;
      const goal = r.state === 'wait' ? this.firmBeside(p.x, p.y, r.line.dir > 0 ? -14 : 14) : { x: p.x + (r.line.dir > 0 ? -14 : 14), y: p.y };
      // (polish E) Water between the end of his run and where you came down (mt_9's pontoon): no walking on it.
      // He's off round the long way, out of sight, and turns up beside you as on a line with no bank.
      if (r.state === 'wait' && this.crossesSolid(b, goal)) {
        r.bank = null;
        b.hidden = true;
        b.walking = b.running = false;
        return;
      }
      const back = goal.x < p.x ? -14 : 14;
      const d = Math.hypot(goal.x - b.x, goal.y - b.y);
      if (d <= 1.5) {
        r.brambleHere = true;
        b.walking = false;
        b.running = false;
        b.dir = back < 0 ? 'right' : 'left';
        b.facing = back < 0 ? 1 : -1;
        return;
      }
      const step = Math.min(d, BRAMBLE_SPRINT * dt);
      target = { x: b.x + ((goal.x - b.x) / d) * step, y: b.y + ((goal.y - b.y) / d) * step, dx: goal.x - b.x, dy: goal.y - b.y };
    } else {
      // There before you (a fast line, a long hop away): stand and shout.
      b.walking = false;
      b.running = false;
      return;
    }
    const moved = Math.hypot(target.x - b.x, target.y - b.y);
    b.x = target.x;
    b.y = target.y;
    b.walking = moved > 0.05;
    b.running = b.walking;
    if (Math.abs(target.dx) > 0.5) b.facing = Math.sign(target.dx);
    if (Math.abs(target.dx) + Math.abs(target.dy) > 0.5) b.dir = Math.abs(target.dx) >= Math.abs(target.dy) ? (target.dx < 0 ? 'left' : 'right') : (target.dy < 0 ? 'up' : 'down');
    // Yelling after you.
    if (r.state !== 'splash' && r.state !== 'reset') {
      r.yellT -= dt;
      if (r.yellT <= 0) {
        r.yellT = YELL_EVERY + Math.random() * 0.8;
        const yell = this.nextYell();
        if (yell) this.bubble(() => b, yell, 1.4);
      }
    }
  }

  // A line from one of Bramble's pools: the room's `bankLines` ({ start, run, jump, miss, arrive }) if it has
  // that pool, else the room's text file or hooklines.txt ([bramble_start], [bramble_run], [bramble_jump],
  // [bramble_miss], [bramble_pant]).
  poolLine(pool) {
    const own = this.scene.roomData.bankLines?.[pool];
    if (own?.length) return pick(own);
    return pick(words(this.scene, pool === 'arrive' ? 'bramble_pant' : `bramble_${pool}`));
  }

  nextYell() {
    const own = this.scene.roomData.bankLines?.run;
    if (own?.length) return pick(own);
    const list = words(this.scene, 'bramble_run');
    if (!list.length) return '';
    this.yells = ((this.yells ?? Math.floor(Math.random() * list.length)) + 1) % list.length;
    return list[this.yells];
  }

  brambleArrived() {
    const r = this.ride;
    return !r.bramble || r.brambleHere;
  }

  pant() {
    const r = this.ride;
    r.panted = true;
    const b = r.bramble;
    if (!b || b.hidden) return;
    sfx('cough');
    b.perform?.('sigh');
    const said = this.poolLine('arrive');
    if (said) this.bubble(() => b, said, 2.2);
  }

  resetBramble() {
    const r = this.ride;
    const b = r.bramble;
    if (!b) return;
    const spot = this.firmBeside(r.start.x, r.start.y, r.start.facing === 'left' ? 14 : -14);
    b.warpTo(spot.x, spot.y);
    b.hidden = false;
  }

  // The ride over: everyone back on foot.
  end() {
    const r = this.ride;
    const scene = this.scene;
    const p = scene.player;
    if (r.ves) {
      const spot = this.firmBeside(p.x, p.y, p.facing === 'left' ? 12 : -12);
      r.ves.warpTo(spot.x, spot.y);
      r.ves.hidden = r.vesWasHidden;
    }
    const b = r.bramble;
    if (b) {
      if (b.hidden) {
        const spot = this.firmBeside(p.x, p.y, p.facing === 'left' ? 24 : -24);
        b.warpTo(spot.x, spot.y);
        b.hidden = false;
      } else b.warpTo(b.x, b.y);
      b.walking = b.running = false;
    }
    this.ride = null;
    if (r.raceDone && this.race) this.endRace();
    scene.checkDoors?.();
  }

  // --- Little things ---
  bubble(who, text, seconds, delay = 0) {
    this.bubbles.push({ who, text, t: -delay, life: seconds });
  }

  splash(x, y) {
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * (0.1 + 0.8 * Math.random());
      const v = 50 + Math.random() * 70;
      this.splashes.push({ x, y, z: 2, vx: Math.cos(a) * v * (Math.random() < 0.5 ? -1 : 1) * 0.6, vz: Math.sin(a) * v, life: 0.9, t: 0, col: i % 3 ? '#d8eef8' : '#ffffff' });
    }
    this.rings = [{ x, y, t: 0 }];
  }

  spray(x, y) {
    for (let i = 0; i < 3; i++) this.splashes.push({ x: x + (Math.random() - 0.5) * 8, y, z: 1, vx: (Math.random() - 0.5) * 40, vz: 30 + Math.random() * 40, life: 0.45, t: 0, col: '#e8f6ff' });
  }

  dust(x, y) {
    for (let i = 0; i < 8; i++) this.splashes.push({ x, y, z: 1, vx: (Math.random() - 0.5) * 50, vz: 10 + Math.random() * 20, life: 0.5, t: 0, col: '#c8b89a' });
  }

  updateFx(dt) {
    for (const d of this.splashes) {
      d.t += dt;
      d.vz -= 260 * dt;
      d.x += d.vx * dt;
      d.z = Math.max(0, d.z + d.vz * dt);
    }
    this.splashes = this.splashes.filter((d) => d.t < d.life);
    for (const ring of this.rings ?? []) ring.t += dt;
    for (const b of this.bubbles) b.t += dt;
    this.bubbles = this.bubbles.filter((b) => b.t < b.life);
  }

  vesSpot() {
    return this.ride?.ves ?? this.scene.followers.find((f) => f.id === VES);
  }

  // Where the pair of you are: { x, y (ground), z (height of the crook) }.
  pairAt() {
    const r = this.ride;
    if (r.state === 'board') {
      const k = ease(Math.min(1, r.t / BOARD_SECONDS));
      const to = pointAt(r.line, 0);
      return { x: r.from.x + (to.x - r.from.x) * k, y: r.from.y + (to.y - r.from.y) * k, z: 30 * Math.min(1, k * 1.4) + (to.z - 30) * k, k };
    }
    if (r.state === 'hop') {
      const k = Math.min(1, r.t / r.hop.seconds);
      const to = pointAt(r.hop.to, r.hop.toAt);
      const f = r.hop.from;
      return { x: f.x + (to.x - f.x) * k, y: f.y + (to.y - f.y) * k, z: f.z + (to.z - f.z) * k + Math.sin(Math.PI * k) * 10 };
    }
    if (r.state === 'land') {
      const k = ease(Math.min(1, r.t / LAND_SECONDS));
      const f = r.landFrom;
      return { x: f.x + (r.landAt.x - f.x) * k, y: f.y + (r.landAt.y - f.y) * k, z: f.z * (1 - k) + Math.sin(Math.PI * k) * 6 };
    }
    if (r.state === 'fall') return { x: r.fallAt.x, y: r.fallAt.y, z: r.z };
    return pointAt(r.line, r.s);
  }

  focus() {
    const r = this.ride;
    if (r.state === 'wait' || r.state === 'reset' || r.state === 'splash') return this.scene.player;
    const at = this.pairAt();
    return { x: at.x, y: at.y - at.z * 0.6 + 10 };
  }

  // --- Drawing ---
  // The ropes, whoever is on one, and splashes: over the world (the lines are strung high).
  drawOver(ctx) {
    const cam = this.scene.camera;
    const r = this.ride;
    const t = this.time;
    for (const line of this.lines) this.drawLine(ctx, cam, line, r && r.line === line && r.state === 'ride' ? r.s : null, t);
    this.drawRace(ctx, cam, t);
    // Rings on the water where you went in.
    for (const ring of this.rings ?? []) {
      if (ring.t > 1.2) continue;
      const rad = 3 + ring.t * 16;
      ctx.strokeStyle = `rgba(230, 245, 255, ${(0.7 * (1 - ring.t / 1.2)).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(Math.round(ring.x - cam.x) + 0.5, Math.round(ring.y - cam.y) + 0.5, rad, rad * 0.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (r) this.drawPair(ctx, cam, t);
    for (const d of this.splashes) {
      ctx.globalAlpha = clamp(1 - d.t / d.life, 0, 1);
      ctx.fillStyle = d.col;
      ctx.fillRect(Math.round(d.x - cam.x), Math.round(d.y - d.z - cam.y), 1, 2);
    }
    ctx.globalAlpha = 1;
    if (r) this.drawHopPrompt(ctx, cam, t);
    else this.drawStartPrompt(ctx, cam, t);
    for (const b of this.bubbles) {
      if (b.t < 0) continue;
      const who = b.who();
      if (!who || who.hidden) continue;
      const head = { x: who.x - cam.x, y: who.y - 26 - cam.y };
      drawWordBubble(ctx, b.text, head.x, head.y, { pop: clamp(b.t / 0.12, 0, 1), alpha: clamp((b.life - b.t) / 0.3, 0, 1) });
    }
    // Dark over a splash while you're put back at the start.
    if (r && (r.state === 'splash' || r.state === 'reset')) {
      const k = r.state === 'splash' ? clamp((r.t - 0.75) / 0.4, 0, 1) : 1 - clamp(r.t / 0.45, 0, 1);
      if (k > 0) {
        ctx.fillStyle = `rgba(6, 10, 20, ${k.toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
  }

  drawLine(ctx, cam, line, riderS, t) {
    const pts = line.pts;
    const sway = (s) => Math.sin(t * 1.3 + s * 0.05 + line.index) * 0.6;
    // A rider pulls the rope down where they are.
    const pull = (s) => (riderS === null ? 0 : 4 * Math.exp(-(((s - riderS) / 18) ** 2)));
    // (draft, 12 Dec 2026) A slack line (`when` not met) hangs down in a deep belly, nearly to the ground.
    const slack = lineTaut(this.scene, line) ? 0 : Math.max(0, Math.min(...[line.spec.from.h ?? POST_H, line.spec.to.h ?? POST_H]) - 6);
    const droop = (p) => (slack ? slack * 4 * (p.u ?? 0.5) * (1 - (p.u ?? 0.5)) : 0);
    const scr = (p) => ({ x: p.x - cam.x, y: p.y - p.z + pull(p.s) + sway(p.s) + droop(p) - cam.y });
    let minX = Infinity;
    let maxX = -Infinity;
    for (const p of pts) { minX = Math.min(minX, p.x - cam.x); maxX = Math.max(maxX, p.x - cam.x); }
    if (maxX < -20 || minX > W + 20) return;
    // The rope: a dark underside and a pale top, a pixel each.
    for (const [dy, col] of [[1, '#3a2a1c'], [0, '#c8a878']]) {
      ctx.fillStyle = col;
      let last = null;
      for (let i = 0; i < pts.length; i++) {
        const q = scr(pts[i]);
        const x = Math.round(q.x);
        const y = Math.round(q.y) + dy;
        if (last && last.x === x && last.y === y) continue;
        ctx.fillRect(x, y, 1, 1);
        if (last && Math.abs(y - last.y) > 1) ctx.fillRect(x, Math.min(y, last.y) + 1, 1, Math.abs(y - last.y) - 1);
        last = { x, y };
      }
    }
    // Pennants along it, every 9 pixels, fluttering.
    if (line.spec.streamers !== false) {
      const colours = line.spec.streamers?.length ? line.spec.streamers : STREAMERS;
      let n = 0;
      for (let s = 7; s < line.length - 6; s += 9, n++) {
        const p = pointAt(line, s);
        const q = scr({ ...p, s });
        const x = Math.round(q.x);
        const y = Math.round(q.y) + 1;
        const flap = Math.round(Math.sin(t * 6 + n * 1.7));
        ctx.fillStyle = colours[n % colours.length];
        ctx.fillRect(x - 1, y, 3, 2);
        ctx.fillRect(x + (flap > 0 ? 1 : 0), y + 2, 1, 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.fillRect(x - 1, y + 1, 3, 1);
      }
    }
    // Knots: a fat lump of rope each; the flag knot a bunch of bright streamers, flapping harder as you near it.
    for (const k of line.knots) {
      const q = scr({ ...pointAt(line, k), s: k });
      const x = Math.round(q.x);
      const y = Math.round(q.y);
      ctx.fillStyle = '#3a2a1c';
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.fillStyle = '#e0c090';
      ctx.fillRect(x, y - 1, 1, 1);
      if (k === line.flag) {
        const near = riderS === null ? 0 : clamp(1 - Math.abs(k - riderS) / 80, 0, 1);
        const rate = 5 + near * 14;
        ['#3d7fb8', '#f2c94c', '#e8f1f8', '#d9553f', '#7fc4d8'].forEach((col, i) => {
          const flick = Math.round(Math.sin(t * rate + i * 1.3) * (1 + near * 2));
          ctx.fillStyle = col;
          ctx.fillRect(x - 2 + i, y + 1, 1, 4 + (i % 2) * 2);
          ctx.fillRect(x - 2 + i + flick, y + 5 + (i % 2) * 2, 1, 2);
        });
      }
    }
    for (const h of line.hangs) {
      if (h.look === 'gulls') {
        this.drawGullRow(ctx, line, h, scr, t);
        continue;
      }
      const p = pointAt(line, h.s);
      const q = scr({ ...p, s: h.s });
      const flap = h.flap && t - h.flap < 0.6 ? Math.sin((t - h.flap) * 30) * 3 * (1 - (t - h.flap) / 0.6) : 0;
      drawHang(ctx, Math.round(q.x + flap), Math.round(q.y) + 1, h.look ?? 'sheet', t, h.s);
    }
  }

  // A row of gulls sat on the line, or up and flapping just over it for a moment after the tock before them.
  drawGullRow(ctx, line, h, scr, t) {
    const up = this.gullsUp(line, h);
    const n = Math.max(2, Math.round((h.s1 - h.s0) / 9));
    for (let i = 0; i < n; i++) {
      const s = h.s0 + ((h.s1 - h.s0) * (i + 0.5)) / n;
      const q = scr({ ...pointAt(line, s), s });
      const x = Math.round(q.x);
      const lift = up ? 7 + Math.round(Math.sin(t * 9 + i) * 2) : 0;
      const y = Math.round(q.y) - 4 - lift;
      const flap = up && Math.floor(t / 0.1 + i) % 2;
      ctx.fillStyle = '#2a2e36';
      ctx.fillRect(x - 3, y, 7, 4);
      ctx.fillStyle = '#f4f6f8';
      ctx.fillRect(x - 2, y + 1, 5, 2);
      ctx.fillRect(x + 1 * line.dir, y - 1, 2, 2);
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(x + 3 * line.dir, y, 1, 1);
      ctx.fillStyle = '#a8b0bc';
      if (up) ctx.fillRect(x - 3, y + (flap ? -2 : 2), 4, 2);
      else ctx.fillRect(x - 2, y + 2, 3, 1);
    }
  }

  drawPair(ctx, cam, t) {
    const r = this.ride;
    if (r.state === 'wait' || r.state === 'reset' || r.state === 'splash') {
      // On foot again: the hero and Ves stand where they came down (or are back at the start).
      if (r.state === 'splash') return;
      const p = this.scene.player;
      const ves = memberFrames(VES)?.downIdle;
      if (ves) {
        const back = p.facing === 'left' ? 12 : -12;
        ctx.drawImage(ves, Math.round(p.x + back - ves.width / 2 - cam.x), Math.round(p.y - ves.height - cam.y));
      }
      p.draw?.(ctx, cam);
      return;
    }
    const at = this.pairAt();
    const left = (r.state === 'hop' ? r.hop.to.dir : r.state === 'board' ? r.line.dir : r.line.dir) < 0;
    // Their shadow on the ground (or water) below.
    const shade = clamp(1 - at.z / 110, 0.25, 1);
    ctx.fillStyle = `rgba(10, 20, 30, ${(0.3 * shade).toFixed(3)})`;
    ctx.fillRect(Math.round(at.x - 9 - cam.x), Math.round(at.y - 2 - cam.y), 18, 3);
    if (r.state === 'board' && at.k < 0.35) {
      // Still on the ground, Ves reaching up.
      const ves = memberFrames(VES)?.upIdle;
      const p = this.scene.player;
      if (ves) ctx.drawImage(ves, Math.round(at.x - ves.width / 2 - cam.x), Math.round(at.y - ves.height - cam.y));
      p.draw?.(ctx, cam);
      return;
    }
    const pic = pairPicture(r.frame, left);
    const ax = left ? CW - 1 - HOOK_AT.x : HOOK_AT.x;
    // Swinging back a touch as you speed up.
    const lean = r.state === 'ride' ? Math.round(clamp((r.v - 60) / 60, -1, 2)) * (left ? 1 : -1) : 0;
    // (13 Dec 2026) Drawn half as big again so Ves reads clearly on the rope; the crook stays on the rope.
    const S = RIDE_SCALE;
    const x = Math.round(at.x - ax * S - cam.x) + lean;
    const knee = r.knee !== undefined && this.time - r.knee < 0.12 ? -1 : 0;
    const y = Math.round(at.y - at.z - HOOK_AT.y * S - cam.y) + (r.state === 'ride' ? 3 : 0) + knee;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pic, x, y, Math.round(CW * S), Math.round(CH * S));
  }

  // (13 Dec 2026) Q over you when you stand by a line's first post: the same prompt the hops use.
  drawStartPrompt(ctx, cam, t) {
    const scene = this.scene;
    const p = scene.player;
    if (!p || p.isAirborne || p !== (scene.heroBody ?? p) || scene.textbox?.isOpen || !canRide()) return;
    const [tx, ty] = p.tilePosition();
    const line = this.lines.find((l) => l.spec.board !== false && Math.abs(l.spec.from.x - tx) <= 1 && Math.abs(l.spec.from.y - ty) <= 1);
    if (!line || !lineTaut(scene, line)) return;
    // (15 Dec 2026) The same Q badge as the petal geysers and glides.
    drawKeyBadge(ctx, Math.round(p.x - cam.x), Math.round(p.y - cam.y) - 40 + Math.round(Math.sin(t * 4) * 1.5));
  }

  drawHopPrompt(ctx, cam, t) {
    const r = this.ride;
    const flag = this.flagOnOffer();
    const hop = flag ? null : this.hopOnOffer();
    if (!hop && !flag?.inWindow) return;
    const sweet = flag ? true : Math.abs(r.s - hop.at) < 7;
    const to = flag ? pointAt(flag.to, Math.min(flag.to.length * 0.15, 24)) : pointAt(hop.to, hop.toAt);
    const cx = Math.round(to.x - cam.x);
    const cy = Math.round(to.y - to.z - cam.y);
    const flash = Math.floor(t / 0.08) % 2 === 0;
    ctx.fillStyle = sweet ? (flash ? '#ffffff' : '#ffe14d') : 'rgba(255, 225, 77, 0.55)';
    const rad = sweet ? 5 : 7;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = cx + sx * rad;
      const y = cy + sy * rad;
      ctx.fillRect(sx > 0 ? x - 2 : x, y, 3, 1);
      ctx.fillRect(x, sy > 0 ? y - 2 : y, 1, 3);
    }
    const me = this.pairAt();
    drawKeyBadge(ctx, Math.round(me.x - cam.x), Math.round(me.y - me.z - cam.y) - 22, { flash: sweet && flash, dim: !sweet });
  }
}

// A post (a weathered pole with an iron eye and the rope's knot), a pole in the water, or an iron eye in a wall.
function drawAnchor(ctx, cam, foot, h, look, lean) {
  const x = Math.round(foot.x - cam.x);
  const y = Math.round(foot.y - cam.y);
  if (x < -10 || x > ctx.canvas.width + 10) return;
  if (look === 'hook') {
    // A plate bolted to the wall and the eye standing off it.
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(x - 2, y - h - 2, 5, 5);
    ctx.fillStyle = '#6a6a78';
    ctx.fillRect(x - 1, y - h - 1, 3, 3);
    ctx.fillStyle = '#9a9aa8';
    ctx.fillRect(x, y - h - 4, 1, 2);
    ctx.fillRect(x + lean, y - h - 3, 1, 1);
    return;
  }
  // Its foot: a stone collar on land, rings of weed and wet in the water.
  if (look === 'pole') {
    ctx.fillStyle = 'rgba(220, 240, 250, 0.5)';
    ctx.fillRect(x - 4, y, 9, 1);
    ctx.fillStyle = '#2d4a3a';
    ctx.fillRect(x - 2, y - 3, 5, 3);
  } else {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(x - 3, y - 1, 8, 2);
    ctx.fillStyle = '#6e6a64';
    ctx.fillRect(x - 3, y - 3, 7, 3);
    ctx.fillStyle = '#9a958c';
    ctx.fillRect(x - 2, y - 3, 5, 1);
  }
  // The pole, a little thicker at the foot, with a darker side.
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(x - 2, y - h - 3, 5, h);
  ctx.fillStyle = '#7a5838';
  ctx.fillRect(x - 1, y - h - 2, 3, h - 2);
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(x + 1, y - h - 2, 1, h - 2);
  ctx.fillStyle = '#9c7a52';
  for (let i = 0; i < h - 6; i += 7) ctx.fillRect(x - 1, y - h + i, 1, 3);
  // The cap, the iron eye and the knot of rope.
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(x - 2, y - h - 4, 5, 2);
  ctx.fillStyle = '#6a6a78';
  ctx.fillRect(x + (lean >= 0 ? 2 : -3), y - h - 1, 2, 2);
  ctx.fillStyle = '#c8a878';
  ctx.fillRect(x - 1, y - h, 3, 2);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 1, y - h + 2, 3, 1);
}

// Something pegged on a line, hanging from the rope at (x, y), swaying in the breeze.
export function drawHang(ctx, x, y, look, t, s) {
  const sway = Math.round(Math.sin(t * 2.2 + s * 0.1));
  const peg = (px) => {
    ctx.fillStyle = '#8a6a44';
    ctx.fillRect(px, y - 1, 1, 3);
  };
  if (look === 'flag') {
    ctx.fillStyle = '#1e3a5a';
    ctx.fillRect(x - 4, y, 9, 7);
    ctx.fillStyle = '#e8f1f8';
    ctx.fillRect(x - 3, y + 1, 7, 5);
    ctx.fillStyle = '#d9553f';
    ctx.fillRect(x - 1 + sway, y + 2, 3, 3);
    peg(x - 4);
    peg(x + 4);
    return;
  }
  if (look === 'socks') {
    for (const [dx, col] of [[-3, '#d9553f'], [2, '#3d7fb8']]) {
      ctx.fillStyle = '#1a1a22';
      ctx.fillRect(x + dx - 1, y, 4, 8);
      ctx.fillStyle = col;
      ctx.fillRect(x + dx, y, 2, 6);
      ctx.fillRect(x + dx + (sway > 0 ? 1 : -1), y + 5, 2, 2);
      peg(x + dx);
    }
    return;
  }
  if (look === 'shirt') {
    ctx.fillStyle = '#1a1a22';
    ctx.fillRect(x - 6, y, 13, 4);
    ctx.fillRect(x - 4, y + 3, 9, 8);
    ctx.fillStyle = '#e8eef4';
    ctx.fillRect(x - 5, y + 1, 11, 2);
    ctx.fillRect(x - 3, y + 3, 7, 7 + (sway > 0 ? 0 : -1));
    ctx.fillStyle = '#b8c8d8';
    ctx.fillRect(x - 3, y + 8, 7, 1);
    peg(x - 5);
    peg(x + 5);
    return;
  }
  // A sheet: big, white, blue-striped, its hem lifting in the breeze.
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(x - 8, y, 17, 15);
  ctx.fillStyle = '#f2f6f8';
  ctx.fillRect(x - 7, y, 15, 13);
  ctx.fillStyle = '#7fa8c8';
  ctx.fillRect(x - 7, y + 4, 15, 1);
  ctx.fillRect(x - 7, y + 9, 15, 1);
  ctx.fillStyle = '#d0dce4';
  ctx.fillRect(x + 4, y + 1, 3, 12);
  ctx.fillStyle = '#f2f6f8';
  ctx.fillRect(x - 7 + Math.max(0, sway) * 2, y + 13, 13, 1);
  peg(x - 6);
  peg(x);
  peg(x + 6);
}

// The room check (tools/preview.html?check=1): every line boardable from somewhere, every landing and every
// step of Bramble's run on ground you can stand on.
export function hookLineProblems(data, room) {
  const problems = [];
  const ids = new Set();
  const inRoom = (t) => t && t.x >= 0 && t.y >= 0 && t.y < data.tiles.length && t.x < data.tiles[0].length;
  const lines = (data.hookLines ?? []).map((spec, i) => buildLine(spec, i));
  findHops(lines);
  for (const line of lines) {
    const { spec, id } = line;
    if (ids.has(id)) problems.push(`hook line '${id}' is listed twice`);
    ids.add(id);
    if (!inRoom(spec.from) || !inRoom(spec.to)) { problems.push(`hook line '${id}': an end is outside the room`); continue; }
    if (spec.board !== false) {
      const spot = [[-1, 0], [1, 0], [0, 1], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]].some(([dx, dy]) => !room.isSolidTile(spec.from.x + dx, spec.from.y + dy));
      if (!spot) problems.push(`hook line '${id}': nowhere to stand by its first post at ${spec.from.x},${spec.from.y}`);
    } else if (!lines.some((o) => o.spec.next === id || o.hops.some((h) => h.to === line))) problems.push(`hook line '${id}' has board: false but no other line hops onto it`);
    if (spec.land && room.isSolidTile(spec.land.x, spec.land.y)) problems.push(`hook line '${id}': its landing ${spec.land.x},${spec.land.y} is solid`);
    for (const [x, y] of spec.bank ?? []) if (room.isSolidTile(x, y)) problems.push(`hook line '${id}': Bramble's bank run crosses a solid tile at ${x},${y}`);
    for (const h of spec.hangs ?? []) if (!(h.at > 0 && h.at < 1)) problems.push(`hook line '${id}': a hanging thing's 'at' should be between 0 and 1`);
    if (spec.next && !lines.some((o) => o.id === spec.next)) problems.push(`hook line '${id}': its next line '${spec.next}' isn't in the room`);
    if (!line.skims && line.pts.some((p) => p.z < 34)) problems.push(`hook line '${id}' sags too low (riders' feet would touch the ground): tie it higher or give it less sag`);
  }
  return problems;
}

// (draft, 12 Dec 2026) For a room check's route proof (paddySteps.js, a lock room): every line you can get on, with
// the tiles its ride can set you down on, by flag jumps (`next`) and hops, and the lever it waits on (`when`).
export function hookLineReach(data) {
  const lines = (data.hookLines ?? []).map((spec, i) => buildLine(spec, i));
  findHops(lines);
  return lines.filter((l) => l.spec.board !== false).map((start) => {
    const seen = new Set([start]);
    const queue = [start];
    while (queue.length) {
      const line = queue.shift();
      const on = [...line.hops.map((h) => h.to), ...lines.filter((o) => o.id === line.spec.next)];
      for (const o of on) if (!seen.has(o)) { seen.add(o); queue.push(o); }
    }
    return { from: start.spec.from, when: start.spec.when ?? null, lands: [...seen].map((l) => l.spec.land).filter(Boolean) };
  });
}

export function makeHookLines(scene) {
  return scene.roomData.hookLines?.length ? new HookLines(scene) : null;
}
