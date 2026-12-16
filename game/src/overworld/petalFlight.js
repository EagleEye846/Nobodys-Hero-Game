import { TILE_SIZE as T, SCREEN_WIDTH, SCREEN_HEIGHT } from '../config.js';
import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import { PLAYER_PALETTE, PLAYER_SPRITES, PLAYER_RUN_SPRITES } from '../data/art/player.js';
import { memberFrames } from '../characters/party.js';
import { sfx } from '../audio/music.js';
import { skillBonus } from '../characters/progress.js';
import { inUiSpace } from '../engine/screen.js';
import { drawText } from '../ui/text.js';
import { SCENES } from '../data/scenes/index.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { HERO_STATE } from '../characters/heroState.js';

// PETAL SURFING (Chapter 7, draft 6 December 2026): the design in notes/docs/chapter-7-petal-surfing-design.md.
// (This replaces the old stream ride in petalSurf.js for crossings; that file stays for its own test room.)
//
// Height is your fuel. In the normal overworld camera, over a big drop, screen-up is higher in the air and
// your shadow lands far below on the chasm floor. Each of the party stands on their own thin petal; the
// hero leads and Ves and Bramble follow the hero's exact line a little behind.
//
// Step onto a mini petal geyser at a cliff edge and it throws you up onto your petals. In the air:
//   Left / Right  lean (momentum: you can nearly hover, even drift back a little)
//   nothing       a slow feather sink
//   Down          dive: drop fast and gain speed (kept for a moment after you pull out)
//   Z             flutter: a small lift (3, shown as petals by your feet)
//   Q             Ves's gust: her umbrella snaps open behind you, one strong push forward that cancels a
//                 fall. Once per perch: it comes back when you land
//   Down + Z      over a ledge: hop straight down off your petal
// Petal clusters give back a flutter; perches (floating rocks) refill everything and are checkpoints.
// Updrafts lift you, downdrafts push you down; branches knock you down and cost a flutter. Fall to the
// chasm floor and the wind puts you back on the last perch or geyser: no damage.
//
// (draft, 11 Dec 2026) The River Road's first ride (rr_1) adds, all optional, so the test rooms are untouched:
//   streams: [{ x, y, w, h, push, sink }]  thick streams of petals through the air: inside one you're carried
//            level (`sink` px/s, default 0) and pushed on at `push` px/s (default 70) unless you hold Left.
//   gentle: true, rescue: row  a fall can't fail: the wind lifts you back onto the petals at that row.
//   look: 'morning'  a morning sky and a green river valley below, not the sunset chasm.
//   castle: { from, to }  a small white castle far off, growing as you go from column `from` to `to`.
//   lines: 'scene_id'  that scene's `say` steps drift up over the picture as you pass each one's `at` column.
//   landScenes: { ledge: 'scene_id' }  set down on that ledge, the scene plays (once).
//   rewards: { chestId: { gold } }  a chest rock with that id gives gold once (kept in WORLD_STATE.taken).
//   poses: true  Bramble rides on his front.
// A room lays it out in `petalSky` (see src/data/rooms/testPetalSurf.js for every field). The physics is a
// pure step (stepFlight) at a fixed 120 steps a second, so tools/petalSurfTest.html can search for a line
// through each crossing with it (findLine) and then fly that line through the real scene, step for step.

// The feel. Pixels and seconds. tools/petalSurfTest.html?tune=sink:30,flutter:110 tries other numbers.
export const FLIGHT = {
  sink: 30,           // the feather sink with no input (px/s down)
  fallAccel: 170,     // how quickly up/down speed settles back to the sink (px/s²): a flutter's "gravity"
  cruise: 88,         // forward speed with Right held
  drift: 34,          // forward speed with nothing held
  back: -22,          // with Left held: a slight drift back
  lean: 380,          // how quickly leaning changes your speed (px/s²): under a third of a second to swing
  diveFall: 150,      // down speed in a dive
  diveAccel: 520,     // how quickly a dive takes hold (and lets go)
  pullOut: 420,       // (draft, 11 Dec 2026, ride feel pass) letting go of a dive: how quickly you level out (px/s²)
  diveGain: 1.4,      // forward speed gained for each pixel of height a dive spends...
  diveSpeed: 180,     // ...up to this
  keep: 0.6,          // most seconds the extra speed is kept after a dive...
  keepGain: 1.5,      // ...earned at this many seconds per second of diving (a dab of a dive keeps little)
  bleed: 140,         // then it bleeds away this fast (px/s²)
  flutter: 100,       // a flutter's lift (px/s up): about 29 px of height
  flutters: 3,
  settle: 70,         // over a ledge your petal settles you down onto it this fast (px/s): float over one to get off
  hop: 90,            // a hop off a perch (free)
  walk: 40,           // walking along a perch
  updraft: 95,        // the speed an updraft lifts you at
  updraftAccel: 340,
  downdraft: 120,     // the speed a downdraft pushes you down at
  downdraftAccel: 320,
  gust: 170,          // Ves's gust: forward speed it throws you to...
  gustLift: 45,       // ...and the lift it gives (any fall is cancelled first)
  gustKeep: 0.25,     // seconds its speed is kept before it bleeds away
  launch: 210,        // a mini geyser's throw (px/s up): about 130 px of height
  launchForward: 60,
  burstMult: 2,       // the chest on the wind: your forward speed times this becomes lift
  burstKeep: 30,      // forward speed left after a burst
  puff: 40,           // a burst hit too slowly just puffs you up a little
  bump: 70,           // a branch knocks you down at this speed
  dropFall: 260,      // Down + Z over a ledge
};

// (draft, 6 Dec 2026) Field moves that change the feel, for the one riding (never the planner: a line found by
// findLine and every route proof use FLIGHT as it is). LONG FLUTTER (`flutters`) adds a flutter; STEEP DIVE
// (`diveCarry`) keeps a dive's speed that much longer after you pull out. With none learnt it's FLIGHT itself.
// The feel rides on the state (`s.feel`), so a planned line through the same sky is untouched.
export function flightFeel() {
  const more = Math.max(0, Math.round(skillBonus('flutters')));
  const carry = Math.max(0, skillBonus('diveCarry'));
  if (!more && !carry) return FLIGHT;
  return { ...FLIGHT, flutters: FLIGHT.flutters + more, keep: FLIGHT.keep * (1 + carry), keepGain: FLIGHT.keepGain * (1 + carry) };
}

const STEP = 1 / 120;
export const SEGMENT = 24; // steps per decision in a planned line (0.2 s)
const LAGS = [0.45, 0.9];  // how far behind the hero Ves and Bramble ride (seconds)
const HALF = 7;            // half the board's width for walls (a little kinder than the 29 px it is)
const BODY = 18;           // how tall a rider is, for bumps

const approach = (v, target, step) => (v < target ? Math.min(target, v + step) : Math.max(target, v - step));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inside = (z, x, y) => x >= z.left && x <= z.right && y >= z.top && y <= z.bottom;
const zoneAt = (zones, x, y) => zones.findIndex((z) => inside(z, x, y));

// --- The world, in pixels ---

export function buildSky(data) {
  const sky = data.petalSky;
  const floor = sky.floor * T;
  const deep = floor + 400;
  const lands = sky.lands.map((l, i) => ({ i, kind: 'land', x0: l.x0, x1: l.x1, front: l.front, left: l.x0 * T, right: (l.x1 + 1) * T, top: (l.front + 1) * T - 2, bottom: deep }));
  const rocks = (sky.rocks ?? []).map((r, i) => ({
    i, kind: 'rock', id: r.id ?? `rock${i}`, left: r.x * T, right: (r.x + r.w) * T, top: r.y * T,
    bottom: r.ground ? deep : r.y * T + (r.h ?? 0.8) * T, ground: Boolean(r.ground), geyser: r.geyser ?? 0, stand: Boolean(r.stand),
    chest: r.chest ?? null, bush: Boolean(r.bush), hidden: Boolean(r.hidden), check: r.check ?? (!r.geyser || Boolean(r.stand)),
  }));
  const zone = (z) => ({ ...z, left: z.x * T, right: (z.x + z.w) * T, top: z.y * T, bottom: (z.y + z.h) * T });
  const geysers = sky.geysers.map((g, i) => ({ i, tx: g.x, ty: g.y, x: (g.x + 0.5) * T, y: (g.y + 1) * T - 2 }));
  return {
    floor, ceil: (sky.ceil ?? 1) * T, width: data.tiles[0].length * T, height: data.tiles.length * T,
    lands, rocks, solids: [...lands, ...rocks], geysers,
    updrafts: (sky.updrafts ?? []).map(zone), downdrafts: (sky.downdrafts ?? []).map(zone),
    bursts: (sky.bursts ?? []).map((b) => ({ ...zone(b), need: b.need ?? 150 })),
    branches: (sky.branches ?? []).map(zone),
    clusters: (sky.clusters ?? []).map(([x, y], i) => ({ i, x: (x + 0.5) * T, y: (y + 0.5) * T })),
    crossings: sky.crossings ?? [],
    streams: (sky.streams ?? []).map((z) => ({ ...zone(z), push: z.push ?? 70, sink: z.sink ?? 0 })),
    gentle: Boolean(sky.gentle), rescue: (sky.rescue ?? 8) * T, look: sky.look ?? 'sunset',
    castle: sky.castle ?? null, lines: sky.lines ?? null, landScenes: sky.landScenes ?? {}, rewards: sky.rewards ?? {}, poses: Boolean(sky.poses),
  };
}

// What's wrong with a room's petalSky (geysers and landings on ground you can stand on), as sentences.
export function skyProblems(data, room) {
  const problems = [];
  const w = buildSky(data);
  const stand = (tx, ty) => !room.isSolidTile(tx, ty);
  for (const g of w.geysers) {
    const land = w.lands.find((l) => g.tx >= l.x0 && g.tx <= l.x1);
    if (!land) problems.push(`geyser ${g.i} at ${g.tx},${g.ty} isn't on a ledge`);
    else if (g.ty !== land.front) problems.push(`geyser ${g.i} isn't on its ledge's front row (${land.front})`);
    if (!stand(g.tx, g.ty) || !stand(g.tx - 1, g.ty)) problems.push(`geyser ${g.i} at ${g.tx},${g.ty} (or the tile before it) can't be stood on`);
  }
  for (const l of w.lands) {
    const blocked = [];
    for (let x = l.x0; x <= l.x1; x++) if (!stand(x, l.front)) blocked.push(x);
    if (blocked.length) problems.push(`ledge ${l.i}'s front row ${l.front} is blocked at x ${blocked.join(', ')}`);
  }
  return problems;
}

// --- The rider (pure: the state is a plain object, the step changes it) ---

export function launchState(w, g) {
  return {
    x: g.x, y: g.y, vx: FLIGHT.launchForward, vy: -FLIGHT.launch, mode: 'air', n: 0, since: 0,
    flutters: FLIGHT.flutters, gust: 1, gusting: false, keep: 0, bumpT: 0, diving: false, drop: false,
    inUp: -1, inDown: -1, inBurst: -1, took: 0, opened: 0, perch: -1, land: -1, check: { kind: 'geyser', i: g.i },
  };
}

export function perchState(w, rock, from) {
  const s = from ? { ...from } : launchState(w, w.geysers[0]);
  Object.assign(s, { x: (rock.left + rock.right) / 2, y: rock.top, vx: 0, vy: 0, mode: 'perch', perch: rock.i, since: 0, flutters: (s.feel ?? FLIGHT).flutters, gust: 1, gusting: false, keep: 0, took: 0, drop: false, diving: false, inUp: -1, inDown: -1, inBurst: -1, check: { kind: 'rock', i: rock.i } });
  return s;
}

const landBelow = (w, s) => w.lands.find((l) => s.x > l.left + 4 && s.x < l.right - 4 && s.y < l.top);

// One step (1/120 s). `k`: { left, right, down, z, q } (z and q: pressed this step). Events go in `ev`.
export function stepFlight(s, k, w, ev) {
  const F = s.feel ?? FLIGHT;
  const dt = STEP;
  s.n++;
  s.since += dt;
  s.bumpT = Math.max(0, s.bumpT - dt);
  s.gusting = false;
  if (s.mode === 'perch') return stepPerch(s, k, w, ev, dt);
  if (s.mode !== 'air') return;
  const px = s.x;
  const py = s.y;

  // Ves's gust: one strong push forward that cancels a fall.
  if (k.q && s.gust > 0) {
    s.gust = 0;
    s.vx = Math.max(s.vx, F.gust);
    s.vy = Math.min(s.vy, -F.gustLift);
    s.keep = F.gustKeep;
    s.gustT = 0.35;
    ev.push({ e: 'gust' });
  }
  s.gustT = Math.max(0, (s.gustT ?? 0) - dt);
  const gusting = s.gustT > 0;
  s.gusting = gusting;

  // Lean, dive, and the speed a dive or a gust leaves you with.
  const diving = k.down && !s.drop && !gusting;
  s.diving = diving;
  // (draft, 11 Dec 2026) A stream of petals carries you on (unless you hold back) and holds you level.
  const st = w.streams?.length ? zoneAt(w.streams, s.x, s.y - 8) : -1;
  if (st >= 0 && s.inStream !== st) ev.push({ e: 'stream' });
  s.inStream = st;
  let target = k.right ? F.cruise : k.left ? F.back : F.drift;
  if (st >= 0 && !k.left) target = Math.max(target, w.streams[st].push);
  if (diving) { s.vx = Math.min(Math.max(s.vx, F.diveSpeed), s.vx + F.diveGain * Math.max(0, s.vy) * dt); if (s.vx < target) s.vx = approach(s.vx, target, F.lean * dt); s.keep = Math.min(F.keep, s.keep + dt * F.keepGain); }
  else if (s.vx > target && s.vx > F.cruise && !k.left) {
    if (s.keep > 0) s.keep -= dt;
    else s.vx = Math.max(target, s.vx - F.bleed * dt);
  } else s.vx = approach(s.vx, target, F.lean * dt);

  // Up and down: the sink, the dive, the winds.
  let vTarget = diving ? F.diveFall : F.sink;
  let rate = diving ? F.diveAccel : F.fallAccel;
  if (s.drop) { vTarget = F.dropFall; rate = F.diveAccel; }
  else if (!diving && landBelow(w, s)) vTarget = Math.max(vTarget, F.settle);
  else if (st >= 0 && !diving) vTarget = w.streams[st].sink;
  const up = zoneAt(w.updrafts, s.x, s.y - 8);
  const down = zoneAt(w.downdrafts, s.x, s.y - 8);
  if (up >= 0) {
    if (s.inUp !== up) ev.push({ e: 'updraft' });
    if (!diving && !s.drop) { vTarget = -F.updraft; rate = F.updraftAccel; } else vTarget *= 0.4;
  }
  if (down >= 0) {
    if (s.inDown !== down) ev.push({ e: 'downdraft' });
    vTarget = Math.max(vTarget, F.downdraft);
    rate = F.downdraftAccel;
  }
  // (draft, 11 Dec 2026, ride feel pass) Let go of a dive (or get knocked down) and the petal levels out briskly,
  // instead of sinking on for most of a second.
  if (!diving && !s.drop && down < 0 && up < 0 && s.vy > vTarget) rate = Math.max(rate, F.pullOut ?? rate);
  if (s.wasDiving && !diving && s.vy > 90) ev.push({ e: 'pull' });
  s.wasDiving = diving;
  s.inUp = up;
  s.inDown = down;
  s.vy = approach(s.vy, vTarget, rate * dt);

  // The chest on the wind: hit fast enough, your speed becomes lift.
  const b = zoneAt(w.bursts, s.x, s.y - 8);
  if (b >= 0 && s.inBurst !== b) {
    if (s.vx >= w.bursts[b].need) { s.vy = -s.vx * F.burstMult; s.vx = F.burstKeep; s.keep = 0; s.burst = true; ev.push({ e: 'burst' }); }
    else { s.vy = Math.min(s.vy, -F.puff); ev.push({ e: 'puff' }); }
  }
  s.inBurst = b;

  // Z: a flutter, or (Down + Z over a ledge) a hop straight down off your petal.
  if (k.z) {
    if (k.down && landBelow(w, s)) { s.drop = true; s.vy = Math.max(s.vy, F.dropFall * 0.6); ev.push({ e: 'drop' }); }
    else if (s.flutters > 0) { s.flutters--; s.vy = Math.min(s.vy, -F.flutter); ev.push({ e: 'flutter' }); }
    else ev.push({ e: 'empty' });
  }

  s.x += s.vx * dt;
  s.y += s.vy * dt;
  if (s.y < w.ceil) { s.y = w.ceil; s.vy = Math.max(0, s.vy); }
  s.x = clamp(s.x, 8, w.width - 8);

  // Ledges and rocks: land on top, bump off the sides and undersides.
  for (const o of w.solids) {
    if (s.x + HALF <= o.left || s.x - HALF >= o.right) continue;
    if (py <= o.top + 0.01 && s.y >= o.top && s.vy >= 0 && s.x > o.left - 4 && s.x < o.right + 4) {
      s.y = o.top;
      touchDown(s, o, w, ev);
      return;
    }
    if (s.y > o.top + 0.5 && s.y - BODY < o.bottom) {
      // (draft, 11 Dec 2026) On a gentle ride the wind rolls you up and over whatever you run into.
      if (px + HALF <= o.left + 0.01) { s.x = o.left - HALF; s.vx = -15; if (w.gentle) s.vy = Math.min(s.vy, -70); ev.push({ e: 'wall' }); }
      else if (px - HALF >= o.right - 0.01) { s.x = o.right + HALF; s.vx = Math.max(15, s.vx); ev.push({ e: 'wall' }); }
      else if (py - BODY >= o.bottom - 0.01) { s.y = o.bottom + BODY; s.vy = Math.max(30, s.vy); ev.push({ e: 'wall' }); }
      else { s.y = o.top; touchDown(s, o, w, ev); return; }
    }
  }

  // Branches: knocked down, a flutter lost.
  if (s.bumpT <= 0) {
    for (const br of w.branches) {
      if (s.x + 8 > br.left && s.x - 8 < br.right && s.y > br.top && s.y - BODY < br.bottom) {
        s.vy = F.bump;
        s.vx *= 0.5;
        s.flutters = Math.max(0, s.flutters - 1);
        s.bumpT = 0.8;
        ev.push({ e: 'bump' });
        break;
      }
    }
  }

  // Petal clusters: a flutter back.
  for (const c of w.clusters) {
    if (s.took & (1 << c.i)) continue;
    if (Math.abs(s.x - c.x) < 13 && Math.abs(s.y - 10 - c.y) < 15) {
      s.took |= 1 << c.i;
      s.flutters = Math.min(F.flutters, s.flutters + 1);
      ev.push({ e: 'cluster', i: c.i });
    }
  }

  if (s.y >= w.floor - 2) { s.mode = 'fallen'; ev.push({ e: 'fall' }); }
}

function touchDown(s, o, w, ev) {
  const F = s.feel ?? FLIGHT;
  s.drop = false;
  if (o.kind === 'land') {
    s.vy = 0; s.vx = 0; s.mode = 'landed'; s.land = o.i;
    ev.push({ e: 'landed' });
    return;
  }
  if (o.chest && !(s.opened & (1 << o.i))) { s.opened |= 1 << o.i; ev.push({ e: 'chest', i: o.i }); }
  if (o.check) s.check = { kind: 'rock', i: o.i };
  if (o.geyser && !o.stand) {
    s.vy = -F.launch * o.geyser;
    s.vx = Math.max(s.vx * 0.6, F.launchForward);
    s.since = 0;
    ev.push({ e: 'launch', i: o.i });
    return;
  }
  s.mode = 'perch'; s.perch = o.i; s.vx = 0; s.vy = 0; s.since = 0;
  s.flutters = F.flutters; s.gust = 1; s.took = 0;
  ev.push({ e: 'perch', i: o.i });
}

function stepPerch(s, k, w, ev, dt) {
  const F = s.feel ?? FLIGHT;
  const o = w.rocks[s.perch];
  if (k.z) {
    s.mode = 'air'; s.since = 0;
    if (o.geyser) { s.vy = -F.launch * o.geyser; s.vx = F.launchForward * 0.5; ev.push({ e: 'launch', i: o.i }); }
    else { s.vy = -F.hop; s.vx = k.right ? F.drift : k.left ? -F.drift * 0.5 : 0; ev.push({ e: 'hop' }); }
    return;
  }
  if (k.q && s.gust > 0) { s.mode = 'air'; s.since = 0; s.vy = 0; stepFlight(s, k, w, ev); return; }
  s.vx = k.right ? F.walk : k.left ? -F.walk : 0;
  s.x += s.vx * dt;
  if (s.x < o.left - 3 || s.x > o.right + 3) { s.mode = 'air'; s.vy = 10; s.since = 0; s.vx = s.vx * 1.4; }
}

// --- Finding a line (for the checks) ---

// The actions a planned line chooses from, every 0.2 s.
export const ACTIONS = [
  { right: true }, { right: true, z: true }, { right: true, down: true }, {}, { left: true },
  { right: true, q: true }, { left: true, z: true }, { down: true }, { down: true, z: true }, { z: true },
];
export const ACTION_NAMES = ['right', 'right+Z', 'right+dive', 'none', 'left', 'right+Q', 'left+Z', 'dive', 'down+Z', 'Z'];

// The keys for step n of a plan (Z and Q pressed on a decision's first step only).
export function planKeys(plan, n) {
  const j = Math.floor(n / SEGMENT);
  const a = ACTIONS[plan[Math.min(j, plan.length - 1)] ?? 3];
  const first = n % SEGMENT === 0 && j < plan.length;
  return { left: Boolean(a.left), right: Boolean(a.right), down: Boolean(a.down), z: Boolean(a.z) && first, q: Boolean(a.q) && first };
}

function runSegment(s, action, w) {
  const a = ACTIONS[action];
  const ev = [];
  for (let i = 0; i < SEGMENT; i++) {
    stepFlight(s, { left: !!a.left, right: !!a.right, down: !!a.down, z: !!a.z && i === 0, q: !!a.q && i === 0 }, w, ev);
    if (s.mode === 'fallen' || s.mode === 'landed') break;
  }
  return ev;
}

// A beam search over the actions. `goal(s)` true when done; `score(s)` higher is nearer.
// Returns { plan, state, seconds } or null.
export function findLine(w, start, goal, score, { beam = 260, seconds = 16, actions = null } = {}) {
  const pick = actions ?? ACTIONS.map((_, i) => i);
  let layer = [{ s: { ...start, check: { ...start.check } }, plan: [] }];
  for (let depth = 0; depth < seconds / (SEGMENT * STEP); depth++) {
    const next = new Map();
    for (const node of layer) {
      for (const a of pick) {
        if (node.s.mode === 'perch' && ![0, 1, 4, 3, 5, 9].includes(a)) continue;
        const s = { ...node.s, check: { ...node.s.check } };
        runSegment(s, a, w);
        if (s.mode === 'fallen') continue;
        const plan = [...node.plan, a];
        if (goal(s)) return { plan, state: s, seconds: plan.length * SEGMENT * STEP };
        if (s.mode === 'landed') continue;
        const key = `${s.mode}|${Math.round(s.x / 6)}|${Math.round(s.y / 6)}|${Math.round(s.vx / 15)}|${Math.round(s.vy / 20)}|${s.flutters}|${s.gust}|${s.perch}`;
        const sc = score(s);
        const had = next.get(key);
        if (!had || had.sc < sc) next.set(key, { s, plan, sc });
      }
    }
    layer = [...next.values()].sort((a, b) => b.sc - a.sc).slice(0, beam);
    if (!layer.length) return null;
  }
  return null;
}

// The ready-made goals for a crossing: reach its far ledge, or open its chest.
export function crossingGoal(w, crossing, what = 'land') {
  if (what === 'chest') {
    const rock = w.rocks.find((r) => r.id === crossing.chest);
    const cx = (rock.left + rock.right) / 2;
    // A chest on the wind: first get to its burst, fast; then up to the chest.
    const burst = w.bursts.find((b) => b.left > w.geysers[crossing.geyser].x && b.right < rock.right + 4 * T);
    const near = (s) => -(Math.abs(s.x - cx) + 1.6 * Math.abs(s.y - rock.top)) + s.flutters * 6 + s.gust * 14;
    return {
      goal: (s) => Boolean(s.opened & (1 << rock.i)),
      score: burst ? (s) => (s.burst ? 2000 + near(s) : -(Math.abs(s.x - burst.left) + Math.abs(s.y - (burst.top + burst.bottom) / 2)) + Math.min(s.vx, burst.need) * 1.5) : near,
    };
  }
  const land = w.lands[crossing.land];
  return {
    goal: (s) => s.mode === 'landed' && s.land === land.i,
    score: (s) => -(Math.max(0, land.left + 12 - s.x) + 2.2 * Math.max(0, s.y - land.top + 6)) + s.flutters * 8 + s.gust * 12 + (s.mode === 'perch' ? 4 : 0),
  };
}

// Holding Right and nothing else: does it get across? (A crossing should mostly need more than that.)
export function holdRightOnly(w, start, landIndex) {
  const s = { ...start };
  for (let i = 0; i < 20 * 120 && s.mode === 'air'; i++) stepFlight(s, { right: true }, w, []);
  return s.mode === 'landed' && s.land === landIndex;
}

// --- The scene's side: riding it, drawing it ---

export function makePetalFlight(scene) {
  return scene.roomData.petalSky ? new PetalFlight(scene) : null;
}

const PINK = ['#ffc2d8', '#f9a0c4', '#ffe0ec', '#ee82ae', '#f7b4cf'];
const GOLD = ['#ffe9a0', '#ffd46a', '#fff6d4'];

// The board: a thin side-on petal, 29 x 6 with its curled tips.
const BOARD_ROWS = [
  'OO.........................OO',
  'OLO' + 'O'.repeat(23) + 'OLO',
  '.OL' + 'L'.repeat(23) + 'LO.',
  '..O' + Array.from({ length: 23 }, (_, i) => (i % 4 < 2 ? 'P' : 'S')).join('') + 'O..',
  '...O' + 'M'.repeat(21) + 'O...',
  '.....' + 'O'.repeat(19) + '.....',
];
const BOARD_PAL = { O: '#5c2142', L: '#fff0f6', P: '#f7a3c6', S: '#d9649a', M: '#e586b1' };
let boards = null;
function boardPictures() {
  if (boards) return boards;
  // (draft, 11 Dec 2026, ride feel pass) Five tilts, -2 (nose up) to 2 (nose down), each a turn about the middle
  // where the rider stands drawn as pixel steps (no blurry rotation): the nose dips as the tail lifts.
  const make = (tilt) => {
    const c = Object.assign(document.createElement('canvas'), { width: 29, height: 10 });
    const g = c.getContext('2d');
    BOARD_ROWS.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      g.fillStyle = BOARD_PAL[ch];
      const dy = Math.round(((x - 14) / 14) * tilt * 0.75);
      g.fillRect(x, y + 2 + dy, 1, 1);
    }));
    return c;
  };
  boards = { '-2': make(-2), '-1': make(-1), 0: make(0), 1: make(1), 2: make(2) };
  return boards;
}

let heroPics = null;
function heroPictures() {
  heroPics ??= {
    stand: flipHorizontal(makeSprite(PLAYER_SPRITES.leftIdle, PLAYER_PALETTE)),
    lean: flipHorizontal(makeSprite(PLAYER_RUN_SPRITES.leftStride, PLAYER_PALETTE)),
  };
  return heroPics;
}

// The same scatter every time.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DRIFT_LIFE = 3.6;

// (draft, 11 Dec 2026) The white castle far off on the water: a stone base, white walls, three grey roofs stepping
// up, a glint of gold at the top. 13 x 15 pixels, drawn bigger as you come nearer.
let castleCanvas = null;
function castlePicture() {
  if (castleCanvas) return castleCanvas;
  const rows = [
    '......g......',
    '.....rrr.....',
    '....rrrrr....',
    '.....www.....',
    '...rrrrrrr...',
    '....wwwww....',
    '....wdwdw....',
    '..rrrrrrrrr..',
    '...wwwwwww...',
    '...wdwwwdw...',
    '...wwwwwww...',
    '..sssssssss..',
    '.sssssssssss.',
    'sssssssssssss',
    '~~~~~~~~~~~~~',
  ];
  const pal = { g: '#e8c35a', r: '#7d8a9c', w: '#f6f6f2', d: '#9aa6b4', s: '#a8a49a', '~': '#d6ecf4' };
  castleCanvas = Object.assign(document.createElement('canvas'), { width: 13, height: rows.length });
  const g = castleCanvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return castleCanvas;
}

class PetalFlight {
  constructor(scene) {
    this.scene = scene;
    this.world = buildSky(scene.roomData);
    const problems = skyProblems(scene.roomData, scene.room);
    if (problems.length) throw new Error(`petalSky in ${scene.roomData.id}: ${problems.join('; ')}`);
    this.s = null;
    this.acc = 0;
    this.track = [];
    this.particles = [];
    this.opened = 0;
    this.prevTile = null;
    this.autopilot = null;
    this.frozen = false;
    this.fall = null;
    this.landT = 0;
    this.rideT = 0;
    this.log = [];
    this.cam = null;
    // (draft, 11 Dec 2026) Lines drifting up over the ride (`lines`), and which have been shown this visit.
    this.drifts = [];
    this.driftsShown = new Set();
    // (draft, 11 Dec 2026, ride feel pass) Z and Q pressed between physics steps wait a moment for the next one,
    // where the rider is drawn between steps, the board's smoothed tilt and lean, the wind's swoop after a fall.
    this.zBuf = 0;
    this.qBuf = 0;
    this.prev = null;
    this.tiltV = 0;
    this.leanV = 0;
    this.lastVx = 0;
    this.swoop = null;
    this.wallCool = 0;
    this.trailT = 0;
    this.focus = null;
  }

  // Where the hero is drawn: between the last two physics steps, so the picture moves evenly whatever the
  // screen's frame rate (the steps are 120 a second, the frames 60, 144 or uneven).
  view() {
    const s = this.s;
    const p = this.prev;
    if (!p || (s.mode !== 'air' && s.mode !== 'perch')) return { x: s.x, y: s.y };
    const a = clamp(this.acc / STEP, 0, 1);
    return { x: p.x + (s.x - p.x) * a, y: p.y + (s.y - p.y) * a };
  }

  get riding() {
    return Boolean(this.s);
  }

  // Which crossing you're in or nearest (for the test page).
  crossingAt(x) {
    const w = this.world;
    for (const c of w.crossings) {
      const g = w.geysers[c.geyser];
      const land = w.lands[c.land];
      if (x >= g.x - 2 * T && x <= land.right) return c;
    }
    return null;
  }

  riders() {
    const ids = this.scene.followers.filter((f) => !f.hidden && (f.id === 'vesper' || f.id === 'bramble')).map((f) => f.id);
    return ids;
  }

  update(dt, input) {
    const scene = this.scene;
    if (!this.s) {
      // On foot: walking onto a geyser throws you up.
      const p = scene.player;
      const tile = p.tilePosition();
      const key = `${tile[0]},${tile[1]}`;
      const was = this.prevTile;
      this.prevTile = key;
      if (key === was || p.isAirborne || scene.cutscene || scene.textbox.isOpen || scene.pauseMenu.isOpen || scene.ride || scene.hop || p !== scene.heroBody) return false;
      const g = this.world.geysers.find((gy) => gy.tx === tile[0] && gy.ty === tile[1]);
      if (!g) return false;
      this.start(launchState(this.world, g));
      sfx('updraft');
      this.burst(g.x, g.y, 16, PINK, -60);
      return true;
    }
    if (this.frozen) { this.updateParticles(dt * 0.0); this.followCam(); return true; }
    this.rideT += dt;
    this.updateParticles(dt);
    this.updateDrifts(dt);
    this.wallCool = Math.max(0, this.wallCool - dt);
    // Presses wait up to 0.15 s for a physics step to use them (at 144 frames a second some frames have none).
    this.zBuf = input.wasPressed('confirm') ? 0.15 : Math.max(0, this.zBuf - dt);
    this.qBuf = input.wasPressed('swap') ? 0.15 : Math.max(0, this.qBuf - dt);
    if (this.swoop) { this.updateSwoop(dt); return true; }
    if (this.fall) {
      this.fall.t += dt;
      if (this.fall.t >= 0.4 && !this.fall.moved) this.respawn();
      if (this.fall && this.fall.t >= 0.8) this.fall = null;
      this.followCam();
      return true;
    }
    const s = this.s;
    if (s.mode === 'landed') {
      this.landT += dt;
      this.record();
      this.updateCamera(dt);
      if (this.landT >= LAGS[this.riders().length - 1 >= 0 ? this.riders().length - 1 : 0] + 0.3) this.finish();
      return true;
    }
    const held = { left: input.isDown('left'), right: input.isDown('right'), down: input.isDown('down') };
    this.acc += Math.min(dt, 0.05);
    const ev = [];
    while (this.acc >= STEP && (s.mode === 'air' || s.mode === 'perch')) {
      const k = this.autopilot ? planKeys(this.autopilot, s.n) : { ...held, z: this.zBuf > 0, q: this.qBuf > 0 };
      if (!this.autopilot) { this.zBuf = 0; this.qBuf = 0; }
      this.prev = { x: s.x, y: s.y };
      stepFlight(s, k, this.world, ev);
      this.acc -= STEP;
    }
    if (s.mode !== 'air' && s.mode !== 'perch') this.acc = 0;
    for (const e of ev) this.react(e);
    this.opened |= s.opened;
    // Juice: petals peeling off the board in a dive, streaks at speed, and (ride feel pass) a soft trail of petals
    // off the board's tail while you fly.
    this.trailT -= dt;
    if (s.mode === 'air' && !s.diving && this.trailT <= 0 && Math.abs(s.vx) > 30) {
      this.trailT = 0.07 - Math.min(0.04, Math.abs(s.vx) / 4000);
      const v = this.view();
      this.particles.push({ x: v.x - 13, y: v.y + 1 + Math.random() * 2, vx: -s.vx * 0.15 - 8, vy: 4 + Math.random() * 8, life: 0.5, max: 0.5, col: PINK[Math.floor(Math.random() * 5)] });
    }
    if (s.diving && Math.random() < 0.8) this.particles.push({ x: s.x - 12, y: s.y + 1 + Math.random() * 3, vx: -s.vx * 0.25 - 10, vy: -15 - Math.random() * 20, life: 0.6, max: 0.6, col: PINK[Math.floor(Math.random() * 5)] });
    if (s.gusting && Math.random() < 0.7) this.particles.push({ x: s.x - 22, y: s.y - 14 + Math.random() * 14, vx: -60, vy: (Math.random() - 0.5) * 20, life: 0.4, max: 0.4, col: '#f4ecff' });
    this.record();
    if (s.mode === 'fallen' && this.netReady) this.catchWithNet(s);
    if (s.mode === 'fallen') {
      sfx('whoosh');
      // (draft, 11 Dec 2026, ride feel pass) Caught by the wind: on a gentle ride, or with a perch to go back to, a
      // visible swoop carries you there (about 0.9 s); only a fall back to the geyser still fades out.
      if (this.world.gentle || s.check.kind === 'rock') this.startSwoop();
      else this.fall = { t: 0 };
    }
    this.updateCamera(dt);
    return true;
  }

  // --- (draft, 11 Dec 2026, ride feel pass) The wind's swoop after a fall ---
  startSwoop() {
    const s = this.s;
    const from = { x: s.x, y: Math.min(s.y, this.world.floor - 2) };
    let next;
    if (this.world.gentle) {
      const F = s.feel ?? FLIGHT;
      next = { ...s, mode: 'air', x: Math.max(8, s.x - 2 * T), y: this.world.rescue, vx: F.drift, vy: -40, flutters: F.flutters, gust: 1, keep: 0, diving: false, wasDiving: false, drop: false, gustT: 0, bumpT: 0, inUp: -1, inDown: -1, inBurst: -1, inStream: -1 };
    } else {
      next = perchState(this.world, this.world.rocks[s.check.i], s);
      next.opened = this.opened;
    }
    s.mode = 'swoop';
    this.swoop = { t: 0, seconds: this.world.gentle ? 0.85 : 1, from, to: { x: next.x, y: next.y }, next };
    this.burst(from.x, from.y, 12, ['#ffffff', ...PINK], -50);
  }

  updateSwoop(dt) {
    const sw = this.swoop;
    const s = this.s;
    sw.t += dt;
    const k = clamp(sw.t / sw.seconds, 0, 1);
    // Slow to pick you up, quick through the middle, easing in at the end; up first, then across.
    const e = k * k * (3 - 2 * k);
    const c = { x: sw.from.x + (sw.to.x - sw.from.x) * 0.15, y: Math.min(sw.from.y, sw.to.y) - 18 };
    const u = 1 - e;
    s.x = u * u * sw.from.x + 2 * u * e * c.x + e * e * sw.to.x;
    s.y = u * u * sw.from.y + 2 * u * e * c.y + e * e * sw.to.y;
    s.vx = 0;
    s.vy = (sw.to.y - sw.from.y) * (1 - k);
    this.prev = null;
    if (Math.random() < 0.9) this.particles.push({ x: s.x + (Math.random() - 0.5) * 30, y: s.y - 6 + (Math.random() - 0.5) * 16, vx: (sw.to.x - sw.from.x) * 0.6, vy: -50 - Math.random() * 40, life: 0.5, max: 0.5, col: Math.random() < 0.3 ? '#ffffff' : PINK[Math.floor(Math.random() * 5)] });
    this.record();
    this.updateCamera(dt);
    if (k < 1) return;
    this.swoop = null;
    this.resume(sw.next);
    sfx('lift');
    this.burst(s.x, s.y, 14, PINK, -40);
  }

  // Back on the petals after a swoop: the same ride goes on (the party's line and the camera aren't reset).
  resume(state) {
    state.opened = this.opened;
    this.s = state;
    this.acc = 0;
    this.prev = null;
    this.netReady = !this.autopilot && skillBonus('flightSave') > 0 && this.riders().includes('vesper');
  }

  // The camera on its smoothed point, snapped so the hero's own pixel on screen only moves when the camera's lead
  // changes, never flickering a pixel back and forth as he and the camera round differently.
  followCam() {
    const v = this.s ? this.view() : this.cam;
    const fx = Math.round(v.x) - Math.round(v.x - this.cam.x);
    const fy = Math.round(v.y) - Math.round(v.y - this.cam.y);
    this.focus = { x: fx, y: fy };
    this.scene.followCamera(this.focus);
  }

  // (draft, 6 Dec 2026) Safety Net: sinking to the floor, Ves's petal swoops in under the hero and lifts him back
  // up, about two thirds of a geyser's throw. Once, then it's spent till you launch or perch again.
  catchWithNet(s) {
    this.netReady = false;
    s.mode = 'air';
    s.y = this.world.floor - 6;
    s.vy = -FLIGHT.launch * 0.66;
    s.vx = Math.max(s.vx, FLIGHT.drift);
    s.drop = false;
    s.diving = false;
    this.prev = null;
    this.log.push({ t: +this.rideT.toFixed(2), e: 'net' });
    sfx('umbrella');
    sfx('updraft');
    this.burst(s.x, s.y, 16, ['#9a7ad8', '#c9b6f0', ...PINK], -70);
  }

  start(state) {
    this.s = state;
    this.s.opened = this.opened;
    // The field moves' feel (none on an autopilot: a planned line is flown exactly as it was found).
    const feel = this.autopilot ? FLIGHT : flightFeel();
    if (feel !== FLIGHT && !state.feel) {
      state.feel = feel;
      if (state.flutters === FLIGHT.flutters) state.flutters = feel.flutters;
    }
    // SAFETY NET (Ves's field move, `flightSave`): once a flight (a launch, or a perch), her petal can catch you.
    this.netReady = !this.autopilot && skillBonus('flightSave') > 0 && this.riders().includes('vesper');
    this.acc = 0;
    this.track = [];
    this.landT = 0;
    this.rideT = 0;
    this.blown = [];
    this.prev = null;
    this.tiltV = 0;
    this.leanV = 0;
    this.lastVx = state.vx;
    this.swoop = null;
    this.record();
    // (ride feel pass) The camera starts where it was looking (at the hero on foot) and glides up after you,
    // rather than jumping 20-odd pixels on the geyser's throw.
    const p = this.scene.player;
    this.cam = p && Number.isFinite(p.x) ? { x: p.x, y: p.y } : { x: state.x, y: state.y - 20 };
  }

  record() {
    const s = this.s;
    const last = this.track[this.track.length - 1];
    const standing = s.mode === 'perch' || s.mode === 'landed';
    // (ride feel pass) The board's tilt follows the rise and fall smoothly (nose down diving, falling or knocked by a
    // branch; nose up rising), and the rider leans with the change in speed: forward pressing on, back holding off.
    const step = Math.max(0, this.rideT - (last?.t ?? this.rideT));
    const air = s.mode === 'air' || s.mode === 'swoop';
    const tiltTo = !air ? 0 : s.diving || s.bumpT > 0.5 ? 2 : clamp(s.vy / 70, -1.6, 1.6);
    this.tiltV += (tiltTo - this.tiltV) * (1 - Math.exp(-10 * step));
    const accel = step > 0 ? (s.vx - this.lastVx) / step : 0;
    this.lastVx = s.vx;
    this.leanV += ((air ? clamp(accel / 200, -1, 1) : 0) - this.leanV) * (1 - Math.exp(-8 * step));
    const v = this.view();
    const tl = Math.round(this.tiltV);
    this.track.push({ t: this.rideT, x: v.x, y: v.y, mode: s.mode === 'swoop' ? 'air' : s.mode, tilt: s.diving || tl >= 2 ? 'down' : tl <= -1 ? 'up' : 'level', tl, lean: Math.round(this.leanV), stand: standing ? (last?.stand ?? 0) + step : 0 });
    while (this.track.length > 2 && this.track[1].t < this.rideT - 1.5) this.track.shift();
  }

  // Where a follower is: the hero's own line, `lag` seconds back.
  sample(lag) {
    const t = this.rideT - lag;
    const tr = this.track;
    if (t <= tr[0].t) return tr[0];
    for (let i = tr.length - 1; i >= 0; i--) {
      if (tr[i].t <= t) {
        const a = tr[i];
        const b = tr[i + 1] ?? a;
        const k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
        return { ...a, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
      }
    }
    return tr[tr.length - 1];
  }

  updateCamera(dt) {
    const s = this.s;
    const v = this.view();
    // (ride feel pass) A shorter look-ahead, so a dive or a gust doesn't swing the picture far out and back.
    const tx = v.x + clamp(s.vx * 0.2, -12, 28);
    const ty = v.y - 20 + clamp(s.vy * 0.1, -10, 14);
    const k = 1 - Math.exp(-5 * dt);
    this.cam.x += (tx - this.cam.x) * k;
    this.cam.y += (ty - this.cam.y) * k;
    this.followCam();
  }

  react(ev) {
    const s = this.s;
    this.log.push({ t: +this.rideT.toFixed(2), e: ev.e });
    switch (ev.e) {
      case 'flutter': sfx('flutter'); this.burst(s.x, s.y + 2, 10, PINK, 30); break;
      case 'empty': sfx('clink'); break;
      case 'cluster': sfx('ping'); { const c = this.world.clusters[ev.i]; this.burst(c.x, c.y, 10, ['#ffffff', ...PINK], 0); } break;
      case 'bump': sfx('bump'); this.scene.shakeCamera?.(2, 0.25); this.burst(s.x, s.y - 10, 8, ['#6a3a2a', ...PINK], 20); break;
      case 'updraft': sfx('updraft'); break;
      case 'downdraft': sfx('downdraft'); break;
      case 'gust': sfx('umbrella'); sfx('zephyr'); this.burst(s.x - 16, s.y - 8, 10, ['#f4ecff', ...PINK], 0, -80); break;
      case 'burst': sfx('shimmer'); this.burst(s.x, s.y, 18, GOLD, -40); break;
      case 'puff': sfx('lift'); this.burst(s.x, s.y, 6, GOLD, -20); break;
      case 'launch': sfx('updraft'); this.burst(s.x, s.y, 14, PINK, -60); break;
      case 'perch': sfx('land'); this.burst(s.x, s.y, 6, PINK, -10); this.netReady = skillBonus('flightSave') > 0 && !this.autopilot && this.riders().includes('vesper'); break;
      case 'hop': sfx('flutter'); break;
      case 'chest': sfx('chest'); { const r = this.world.rocks[ev.i]; this.burst((r.left + r.right) / 2, r.top - 6, 20, GOLD, -40); this.reward(r); } break;
      case 'stream': sfx('lift'); this.burst(s.x, s.y - 4, 8, PINK, -10, 30); break;
      case 'landed': sfx('land'); this.burst(s.x, s.y, 14, PINK, -30, -50); break;
      case 'drop': sfx('whoosh'); break;
      // (ride feel pass) A knock off a rock's side: one bump, a little shake and a puff of petals (not a buzz of
      // sounds every step you're pressed against it).
      case 'wall': if (this.wallCool <= 0) { this.wallCool = 0.4; sfx('bump'); this.scene.shakeCamera?.(1, 0.15); this.burst(s.x + 6, s.y - 8, 6, ['#a59684', ...PINK], -10, -30); } break;
      case 'pull': sfx('flutter'); this.burst(s.x - 6, s.y + 2, 6, PINK, 10, -40); break;
      default: break;
    }
  }

  burst(x, y, n, cols, up = 0, side = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const sp = 30 + Math.random() * 40;
      this.particles.push({ x, y, vx: Math.cos(a) * sp + side, vy: Math.sin(a) * sp * 0.6 + up, life: 0.7, max: 0.7, col: cols[i % cols.length] });
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 40 * dt;
      p.vx *= 1 - dt * 1.5;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  // The wind puts you back: on the last perch, or on foot by the geyser you launched from.
  respawn() {
    const s = this.s;
    this.fall.moved = true;
    // (draft, 11 Dec 2026) A gentle ride (rr_1): the wind lifts the three of you back onto the petals, a little back.
    if (this.world.gentle) {
      const F = s.feel ?? FLIGHT;
      const next = { ...s, mode: 'air', x: Math.max(8, s.x - 2 * T), y: this.world.rescue, vx: F.drift, vy: -40, flutters: F.flutters, gust: 1, keep: 0, diving: false, drop: false, gustT: 0, bumpT: 0, inUp: -1, inDown: -1, inBurst: -1, inStream: -1 };
      this.start(next);
      sfx('lift');
      this.burst(next.x, next.y, 16, PINK, -40);
      return;
    }
    if (s.check.kind === 'rock') {
      const rock = this.world.rocks[s.check.i];
      const next = perchState(this.world, rock, s);
      next.opened = this.opened;
      this.start(next);
      sfx('lift');
      return;
    }
    const g = this.world.geysers[s.check.i];
    this.endRide(g.x - T, g.y, []);
  }

  // Landed on a ledge: everyone has come in, the petals blow away, and you're on foot.
  finish() {
    const s = this.s;
    const land = this.world.lands[s.land];
    const x = clamp(s.x, land.left + 8, land.right - 8);
    const spots = this.riders().map((_, i) => ({ x: clamp(x - (i + 1) * 12, land.left + 6, land.right - 6), y: land.top }));
    this.endRide(x, land.top, spots, true);
    // (draft, 11 Dec 2026) Set down on a ledge with a scene (rr_1's 2.03): it plays, once.
    const id = this.world.landScenes[land.i];
    if (id && SCENES[id] && !this.autopilot) {
      WORLD_STATE.seenScenes ??= [];
      if (!WORLD_STATE.seenScenes.includes(id)) {
        WORLD_STATE.seenScenes.push(id);
        this.scene.playCutscene(SCENES[id]);
      }
    }
  }

  // (draft, 11 Dec 2026) A chest on the wind with a reward (`rewards` in petalSky): its gold, once.
  takenKey(r) {
    return `${this.scene.roomData.id}:${r.chest}`;
  }

  reward(r) {
    const got = this.world.rewards[r.chest];
    if (!got || this.autopilot) return;
    WORLD_STATE.taken ??= [];
    const key = this.takenKey(r);
    if (WORLD_STATE.taken.includes(key)) return;
    WORLD_STATE.taken.push(key);
    if (got.gold) {
      HERO_STATE.gold += got.gold;
      sfx('coins');
      this.drifts.push({ who: null, text: `You found ${got.gold} gold!`, t: 0 });
    }
  }

  endRide(x, y, spots, glide = false) {
    const scene = this.scene;
    const p = scene.player;
    // (ride feel pass) Set down on a ledge: the camera glides from the ride's view to the hero on foot.
    if (glide && this.focus) scene.easeCamera?.(this.focus.x - x, this.focus.y - y, 0.5);
    else scene.camEase = null;
    p.x = x;
    p.y = y;
    p.z = 0;
    p.ground = 0;
    p.facing = 'right';
    p.moving = false;
    scene.followers.forEach((f, i) => { const at = spots[i] ?? { x: x - (i + 1) * 10, y }; f.warpTo(at.x, at.y); });
    const tile = p.tilePosition();
    this.prevTile = `${tile[0]},${tile[1]}`;
    this.s = null;
    this.fall = null;
    this.swoop = null;
    scene.unstick?.();
    scene.followCamera(p);
  }

  // --- Drawing ---

  skyStrip() {
    if (this.strip) return this.strip;
    const h = this.world.height;
    const c = Object.assign(document.createElement('canvas'), { width: 1, height: h });
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, h);
    const f = this.world.floor / h;
    if (this.world.look === 'morning') {
      // (draft, 11 Dec 2026) Morning: clear blue high up, pale and warm toward the far hills, the valley's green haze.
      grad.addColorStop(0, '#6aa6dc');
      grad.addColorStop(0.2, '#8cc0ea');
      grad.addColorStop(0.42, '#c4e0f0');
      grad.addColorStop(0.55, '#f2ecd8');
      grad.addColorStop(f * 0.86, '#b9d2b8');
      grad.addColorStop(f, '#7ea888');
      grad.addColorStop(1, '#5c8a6c');
      g.fillStyle = grad;
      g.fillRect(0, 0, 1, h);
      this.strip = c;
      return c;
    }
    grad.addColorStop(0, '#5d3f80');
    grad.addColorStop(0.16, '#9a5590');
    grad.addColorStop(0.32, '#e08a8e');
    grad.addColorStop(0.45, '#f3b07e');
    grad.addColorStop(0.55, '#d27e98');
    grad.addColorStop(f * 0.85, '#7c4a7e');
    grad.addColorStop(f, '#523160');
    grad.addColorStop(1, '#3a2246');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1, h);
    this.strip = c;
    return c;
  }

  haze() {
    if (this.hazeCanvas) return this.hazeCanvas;
    const c = Object.assign(document.createElement('canvas'), { width: 320, height: 240 });
    const g = c.getContext('2d');
    const r = seeded(77);
    for (let i = 0; i < 70; i++) {
      const x = r() * 320;
      const y = r() * 240;
      const w = 10 + r() * 34;
      const h = 4 + r() * 10;
      g.fillStyle = this.world.look === 'morning' ? (r() < 0.55 ? 'rgba(255, 255, 255, 0.09)' : 'rgba(255, 214, 228, 0.06)') : r() < 0.55 ? 'rgba(70, 24, 80, 0.06)' : 'rgba(255, 214, 228, 0.05)';
      // A soft blob: rows narrowing toward the top and bottom.
      for (const dx of [-320, 0, 320]) for (const dy of [-240, 0, 240]) {
        for (let row = 0; row < h; row++) {
          const k = 1 - Math.abs((row + 0.5) / h * 2 - 1) ** 2;
          const half = Math.round((w / 2) * Math.sqrt(Math.max(0, k)));
          g.fillRect(Math.round(x + dx + w / 2 - half), Math.round(y + dy + row), half * 2, 1);
        }
      }
    }
    this.hazeCanvas = c;
    return c;
  }

  // Under the room's own tiles: the sky down into the chasm, its far floor, the cliffs, the rocks, branches.
  drawBack(ctx) {
    const cam = this.scene.camera;
    const w = this.world;
    ctx.drawImage(this.skyStrip(), 0, Math.max(0, cam.y), 1, SCREEN_HEIGHT, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    const hz = this.haze();
    const ox = -Math.round(((cam.x * 0.6) % 320 + 320) % 320);
    const oy = -Math.round(((cam.y * 0.6) % 240 + 240) % 240);
    if (this.world.look === 'morning') this.drawFarOff(ctx);
    for (const dx of [0, 320]) for (const dy of [0, 240]) ctx.drawImage(hz, ox + dx, oy + dy);
    if (this.world.look === 'morning') {
      this.drawValleyFloor(ctx);
      for (const l of w.lands) this.drawFace(ctx, l.left, l.right, l.top + 2, l, true);
      for (const r of w.rocks) this.drawRock(ctx, r);
      for (const b of w.branches) this.drawBranch(ctx, b);
      return;
    }
    // The chasm floor far below: a dusky ground with a pink thread of a stream and dark hollows.
    const fy = w.floor - cam.y;
    if (fy < SCREEN_HEIGHT) {
      ctx.fillStyle = '#41264c';
      ctx.fillRect(0, Math.round(fy), SCREEN_WIDTH, SCREEN_HEIGHT);
      const r = seeded(5);
      for (let i = 0; i < 60; i++) {
        const x = r() * w.width;
        const y = w.floor + 8 + r() * 40;
        if (x + 40 < cam.x || x > cam.x + SCREEN_WIDTH) continue;
        ctx.fillStyle = 'rgba(28, 12, 36, 0.45)';
        ctx.fillRect(Math.round(x - cam.x), Math.round(y - cam.y), 14 + Math.round(r() * 24), 4 + Math.round(r() * 4));
      }
      ctx.fillStyle = '#5a3466';
      ctx.fillRect(0, Math.round(fy), SCREEN_WIDTH, 2);
      for (let sx = 0; sx < SCREEN_WIDTH; sx++) {
        const wx = sx + cam.x;
        const y = w.floor + 14 + Math.sin(wx * 0.021) * 6 + Math.sin(wx * 0.007) * 9;
        ctx.fillStyle = '#e48db8';
        ctx.fillRect(sx, Math.round(y - cam.y), 1, 1);
      }
    }
    for (const l of w.lands) this.drawFace(ctx, l.left, l.right, l.top + 2, l, true);
    for (const r of w.rocks) this.drawRock(ctx, r);
    for (const b of w.branches) this.drawBranch(ctx, b);
  }

  // A cliff face from `top` down to the floor: warm under the sunset, purple lower down, with cracks and a
  // faint height tick every two tiles on the edges.
  drawFace(ctx, left, right, top, o, ticks) {
    const cam = this.scene.camera;
    const w = this.world;
    const x0 = Math.round(left - cam.x);
    const x1 = Math.round(right - cam.x);
    if (x1 < 0 || x0 > SCREEN_WIDTH) return;
    const y0 = Math.round(top - cam.y);
    const y1 = Math.round(w.floor + 6 - cam.y);
    const grad = ctx.createLinearGradient(0, y0, 0, y1);
    const morning = w.look === 'morning';
    grad.addColorStop(0, morning ? '#a59684' : '#9b5a68');
    grad.addColorStop(0.4, morning ? '#7f7668' : '#7a4468');
    grad.addColorStop(1, morning ? '#4c5a4e' : '#4b2a55');
    ctx.fillStyle = grad;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const r = seeded(Math.round(left) * 7 + 3);
    ctx.fillStyle = 'rgba(40, 14, 44, 0.35)';
    for (let x = x0 + 3; x < x1 - 2; x += 3 + Math.floor(r() * 5)) {
      const a = y0 + 4 + Math.floor(r() * 20);
      ctx.fillRect(x, a, 1, Math.floor(10 + r() * (y1 - a) * 0.6));
    }
    ctx.fillStyle = 'rgba(255, 210, 200, 0.18)';
    ctx.fillRect(x0, y0, 1, y1 - y0);
    ctx.fillStyle = 'rgba(30, 10, 36, 0.35)';
    ctx.fillRect(x1 - 1, y0, 1, y1 - y0);
    if (ticks) {
      ctx.fillStyle = 'rgba(255, 220, 236, 0.28)';
      for (let y = top + 2 * T; y < w.floor; y += 2 * T) {
        const sy = Math.round(y - cam.y);
        ctx.fillRect(x0 + 1, sy, 3, 1);
        ctx.fillRect(x1 - 4, sy, 3, 1);
      }
    }
    ctx.fillStyle = 'rgba(20, 6, 26, 0.35)';
    ctx.fillRect(x0, y1 - 8, x1 - x0, 8);
  }

  drawGrassTop(ctx, x0, x1, y) {
    ctx.fillStyle = '#6f6a30';
    ctx.fillRect(x0, y + 3, x1 - x0, 2);
    ctx.fillStyle = '#c9c45c';
    ctx.fillRect(x0, y, x1 - x0, 4);
    ctx.fillStyle = '#e8de86';
    ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 1);
    for (let x = x0 + 2; x < x1 - 2; x += 3) {
      ctx.fillStyle = (x * 7) % 5 < 2 ? '#a9a548' : '#d8cf6e';
      ctx.fillRect(x, y + 4 + ((x * 3) % 2), 1, 2);
    }
  }

  drawRock(ctx, r) {
    const cam = this.scene.camera;
    const x0 = Math.round(r.left - cam.x);
    const x1 = Math.round(r.right - cam.x);
    if (x1 < -20 || x0 > SCREEN_WIDTH + 20) return;
    const y = Math.round(r.top - cam.y);
    if (r.ground) this.drawFace(ctx, r.left, r.right, r.top + 4, r, false);
    else {
      // A floating rock: tapering down under its grass.
      const h = Math.round(r.bottom - r.top) + 8;
      for (let i = 0; i < h; i++) {
        const inset = Math.round((i / h) ** 1.6 * (x1 - x0) * 0.42);
        ctx.fillStyle = this.world.look === 'morning' ? (i < 3 ? '#a59684' : i < h * 0.6 ? '#7f7668' : '#5e6458') : i < 3 ? '#9b5a68' : i < h * 0.6 ? '#7a4468' : '#5d335d';
        ctx.fillRect(x0 + inset, y + 4 + i, x1 - x0 - inset * 2, 1);
      }
      ctx.fillStyle = 'rgba(30, 10, 36, 0.3)';
      ctx.fillRect(x0 + Math.round((x1 - x0) * 0.6), y + 6, 2, h - 6);
    }
    this.drawGrassTop(ctx, x0, x1, y);
    if (r.bush) {
      const bx = x0 + 3;
      ctx.fillStyle = '#8c3a62';
      ctx.fillRect(bx, y - 5, 9, 5);
      ctx.fillStyle = '#f29cc2';
      ctx.fillRect(bx + 1, y - 6, 7, 5);
      ctx.fillStyle = '#ffd3e4';
      ctx.fillRect(bx + 2, y - 6, 3, 1);
    }
    if (r.chest) this.drawChest(ctx, Math.round((x0 + x1) / 2), y, Boolean(this.opened & (1 << r.i)) || Boolean(this.s && this.s.opened & (1 << r.i)) || (this.world.rewards[r.chest] && (WORLD_STATE.taken ?? []).includes(this.takenKey(r))));
    if (r.hidden) {
      // The crevasse's dark: the hidden ledge shows only once you're down in it.
      const near = this.s ? clamp(1 - Math.abs(this.s.y - r.top) / 110, 0, 1) : 0;
      ctx.fillStyle = `rgba(22, 8, 30, ${(0.75 * (1 - near)).toFixed(3)})`;
      ctx.fillRect(x0 - 2, y - 7 * T, x1 - x0 + 4, 7 * T + 40);
    }
  }

  drawChest(ctx, cx, y, open) {
    const x = cx - 5;
    ctx.fillStyle = '#3a2414';
    ctx.fillRect(x, y - 8, 10, 8);
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(x + 1, y - 7, 8, 6);
    ctx.fillStyle = '#e8c35a';
    ctx.fillRect(x + 1, y - 5, 8, 1);
    ctx.fillRect(x + 4, y - 5, 2, 2);
    if (open) {
      ctx.fillStyle = '#3a2414';
      ctx.fillRect(x, y - 12, 10, 4);
      ctx.fillStyle = '#ffe9a0';
      ctx.fillRect(x + 1, y - 9, 8, 1);
    } else {
      ctx.fillStyle = '#a8703a';
      ctx.fillRect(x + 1, y - 7, 8, 1);
      if (Math.floor(this.scene.time * 2) % 3 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 8, y - 10, 1, 1); }
    }
  }

  drawBranch(ctx, b) {
    const cam = this.scene.camera;
    const x0 = Math.round(b.left - cam.x);
    const x1 = Math.round(b.right - cam.x);
    if (x1 < -10 || x0 > SCREEN_WIDTH + 10) return;
    const y = Math.round((b.top + b.bottom) / 2 - cam.y);
    const root = b.from === 'right' ? x1 : x0;
    ctx.fillStyle = '#3e2218';
    ctx.fillRect(x0, y - 1, x1 - x0, 3);
    ctx.fillStyle = '#6a3e2a';
    ctx.fillRect(x0, y - 1, x1 - x0, 1);
    ctx.fillRect(root - 1, y - 2, 3, 5);
    const n = Math.max(2, Math.round((x1 - x0) / 12));
    for (let i = 0; i < n; i++) {
      const bx = x0 + Math.round(((i + 0.5) / n) * (x1 - x0));
      const by = y - 3 - (i % 2) * 2;
      ctx.fillStyle = '#8c3a62';
      ctx.fillRect(bx - 4, by - 2, 9, 5);
      ctx.fillStyle = '#f4a6c8';
      ctx.fillRect(bx - 3, by - 3, 7, 4);
      ctx.fillStyle = '#ffd6e6';
      ctx.fillRect(bx - 2, by - 3, 3, 1);
    }
  }

  // Over everything: the winds, the geysers, the clusters, shadows, the three of you, the petals flying.
  drawOver(ctx) {
    const cam = this.scene.camera;
    const w = this.world;
    const t = this.scene.time;
    for (const z of w.updrafts) this.drawWind(ctx, z, t, -1);
    for (const z of w.downdrafts) this.drawWind(ctx, z, t, 1);
    for (const z of w.bursts) this.drawBurst(ctx, z, t);
    for (const g of w.geysers) this.drawGeyser(ctx, g.x, g.y, t, 1);
    for (const r of w.rocks) if (r.geyser) this.drawGeyser(ctx, (r.left + r.right) / 2, r.top, t, r.geyser);
    // The low sun over it all: warm gold high up, rose lower down.
    for (const z of w.streams) this.drawStream(ctx, z, t);
    const wash = ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
    const morning = w.look === 'morning';
    wash.addColorStop(0, morning ? 'rgba(255, 248, 214, 0.08)' : 'rgba(255, 176, 96, 0.13)');
    wash.addColorStop(1, morning ? 'rgba(190, 226, 255, 0.05)' : 'rgba(232, 96, 140, 0.08)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    const took = this.s?.took ?? 0;
    for (const c of w.clusters) if (!(took & (1 << c.i))) this.drawCluster(ctx, c, t);
    if (this.s) {
      const ids = this.riders();
      const people = [{ id: 'hero', at: this.track[this.track.length - 1] }, ...ids.map((id, i) => {
        const at = this.sample(LAGS[i]);
        const off = at.stand > 0 ? Math.min(1, at.stand / 0.25) * (i + 1) * 12 : 0;
        return { id, at: { ...at, x: at.x - off } };
      })];
      for (const p of people) this.drawShadow(ctx, p.at);
      for (let i = people.length - 1; i >= 0; i--) this.drawRider(ctx, people[i], i, t);
      this.drawHud(ctx);
    }
    for (const p of this.particles) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.col;
      ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), 2, 1);
    }
    ctx.globalAlpha = 1;
    if (this.fall) {
      const k = this.fall.t < 0.4 ? this.fall.t / 0.4 : 1 - (this.fall.t - 0.4) / 0.4;
      ctx.fillStyle = `rgba(255, 236, 244, ${clamp(k, 0, 1).toFixed(3)})`;
      ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    }
    this.drawDrifts(ctx);
  }

  // --- (draft, 11 Dec 2026) The River Road's first ride: lines drifting up, the far hills and the castle, the streams ---

  updateDrifts(dt) {
    for (const d of this.drifts) d.t += dt;
    this.drifts = this.drifts.filter((d) => d.t < DRIFT_LIFE);
    const scene = this.world.lines && SCENES[this.world.lines];
    if (!scene || !this.s) return;
    scene.steps.forEach((step, i) => {
      if (step.do !== 'say' || this.driftsShown.has(i) || this.s.x < step.at * T) return;
      // One at a time: the next waits till the last has risen a little way.
      if (this.drifts.some((d) => d.who !== undefined && d.t < 1.1)) return;
      this.driftsShown.add(i);
      this.drifts.push({ who: step.who ?? null, text: step.text.replace(/^\{\w+\}/, ''), t: 0 });
    });
  }

  // Each line rises from low on the screen and fades: the name in its colour, then the words. None stops the ride.
  drawDrifts(ctx) {
    if (!this.drifts.length) return;
    inUiSpace(ctx, () => {
      for (const d of this.drifts) {
        const k = d.t / DRIFT_LIFE;
        const a = clamp(Math.min(d.t / 0.35, (DRIFT_LIFE - d.t) / 0.8), 0, 1);
        const y = Math.round(150 - k * 90);
        ctx.globalAlpha = a;
        const name = d.who === 'bramble' ? 'Bramble' : d.who === 'ves' ? 'Ves' : '';
        const col = d.who === 'bramble' ? '#ffd27a' : d.who === 'ves' ? '#d8c2ff' : '#fff4f8';
        const line = name ? `${name}: ${d.text}` : d.text;
        drawText(ctx, line, 320, y, { size: 16, color: col, align: 'center', outline: '#2a1830' });
      }
      ctx.globalAlpha = 1;
    });
  }

  // Far off: soft blue hills, the river's mouth and the sea, and on the water a small white castle that grows.
  drawFarOff(ctx) {
    const cam = this.scene.camera;
    const w = this.world;
    const base = Math.round(150 - (cam.y - 180) * 0.12);
    for (const [par, amp, off, col] of [[0.04, 10, 0, '#a9c8dc'], [0.09, 14, 30, '#94b8c8']]) {
      ctx.fillStyle = col;
      for (let sx = 0; sx < SCREEN_WIDTH; sx++) {
        const wx = sx + cam.x * par;
        const hgt = Math.round(amp + Math.sin(wx * 0.018 + off) * amp * 0.6 + Math.sin(wx * 0.047 + off) * amp * 0.3);
        ctx.fillRect(sx, base + off * 0.4 - hgt, 1, hgt + 80);
      }
    }
    // The sea along the horizon, a glint on it.
    const seaY = base + 8;
    ctx.fillStyle = '#bfe0ee';
    ctx.fillRect(0, seaY, SCREEN_WIDTH, 2);
    ctx.fillStyle = '#e8f6fa';
    for (let sx = (Math.round(-cam.x * 0.05) % 9 + 9) % 9; sx < SCREEN_WIDTH; sx += 9) ctx.fillRect(sx, seaY, 3, 1);
    if (!w.castle) return;
    const k = clamp(((this.s?.x ?? cam.x) / T - w.castle.from) / (w.castle.to - w.castle.from), 0, 1);
    const scale = 1 + Math.floor(k * 2.99);
    const pic = castlePicture();
    const cx = Math.round(SCREEN_WIDTH * 0.72 - k * 30);
    ctx.drawImage(pic, cx - Math.round(pic.width * scale / 2), seaY + 1 - pic.height * scale, pic.width * scale, pic.height * scale);
  }

  // The valley floor far below: green fields, the river winding through it with blossom on the water.
  drawValleyFloor(ctx) {
    const cam = this.scene.camera;
    const w = this.world;
    const fy = w.floor - cam.y;
    if (fy >= SCREEN_HEIGHT) return;
    ctx.fillStyle = '#6e9a68';
    ctx.fillRect(0, Math.round(fy), SCREEN_WIDTH, SCREEN_HEIGHT);
    ctx.fillStyle = '#86ae74';
    ctx.fillRect(0, Math.round(fy), SCREEN_WIDTH, 2);
    const r = seeded(9);
    for (let i = 0; i < 70; i++) {
      const x = r() * w.width;
      const y = w.floor + 6 + r() * 44;
      if (x + 40 < cam.x || x > cam.x + SCREEN_WIDTH) continue;
      ctx.fillStyle = i % 3 ? 'rgba(52, 92, 58, 0.45)' : 'rgba(250, 190, 214, 0.55)';
      ctx.fillRect(Math.round(x - cam.x), Math.round(y - cam.y), i % 3 ? 10 + Math.round(r() * 18) : 3, i % 3 ? 3 : 2);
    }
    for (let sx = 0; sx < SCREEN_WIDTH; sx++) {
      const wx = sx + cam.x;
      const y = w.floor + 18 + Math.sin(wx * 0.017) * 7 + Math.sin(wx * 0.006) * 10;
      ctx.fillStyle = '#4f86a0';
      ctx.fillRect(sx, Math.round(y - cam.y) - 1, 1, 6);
      ctx.fillStyle = '#7cc0d8';
      ctx.fillRect(sx, Math.round(y - cam.y), 1, 3);
      if ((Math.floor(wx) * 13) % 17 === 0) { ctx.fillStyle = '#ffc2d8'; ctx.fillRect(sx, Math.round(y - cam.y) + 1, 2, 1); }
    }
  }

  // A stream of petals through the air: a soft pink band, rippling, thick with petals pouring along it.
  drawStream(ctx, z, t) {
    const cam = this.scene.camera;
    const x0 = Math.max(0, Math.round(z.left - cam.x));
    const x1 = Math.min(SCREEN_WIDTH, Math.round(z.right - cam.x));
    if (x1 <= x0) return;
    const h = z.bottom - z.top;
    for (let sx = x0; sx < x1; sx++) {
      const wx = sx + cam.x;
      const fade = clamp(Math.min(wx - z.left, z.right - wx) / 40, 0, 1);
      const wob = Math.sin(wx * 0.03 + t * 1.6) * 3;
      const top = Math.round(z.top + 6 + wob - cam.y);
      const bot = Math.round(z.bottom - 2 + wob * 0.6 - cam.y);
      ctx.fillStyle = `rgba(246, 150, 190, ${(0.2 * fade).toFixed(3)})`;
      ctx.fillRect(sx, top, 1, bot - top);
      ctx.fillStyle = `rgba(255, 196, 222, ${(0.26 * fade).toFixed(3)})`;
      ctx.fillRect(sx, top + Math.round((bot - top) * 0.2), 1, Math.round((bot - top) * 0.55));
      // Its soft edges: a paler rim above, a deeper pink one below.
      ctx.fillStyle = `rgba(255, 228, 240, ${(0.35 * fade).toFixed(3)})`;
      ctx.fillRect(sx, top - 1 + Math.round(Math.sin(wx * 0.11 + t * 3) * 1.2), 1, 1);
      ctx.fillStyle = `rgba(214, 100, 150, ${(0.3 * fade).toFixed(3)})`;
      ctx.fillRect(sx, bot + Math.round(Math.sin(wx * 0.09 - t * 2.4) * 1.2), 1, 1);
    }
    const r = seeded(Math.round(z.left) + 11);
    const n = Math.round((z.right - z.left) * h / 110);
    const span = z.right - z.left;
    for (let i = 0; i < n; i++) {
      const lane = r();
      const speed = 55 + r() * 45;
      const x = z.left + ((r() * span + t * speed) % span);
      const sx = Math.round(x - cam.x);
      if (sx < -2 || sx > SCREEN_WIDTH + 2) continue;
      const fade = clamp(Math.min(x - z.left, z.right - x) / 40, 0, 1);
      if (fade < r()) continue;
      const y = z.top + 6 + lane * (h - 8) + Math.sin(x * 0.03 + t * 1.6) * 3 + Math.sin(t * 3 + i) * 1.5;
      ctx.fillStyle = i % 9 === 0 ? '#d9649a' : PINK[i % 5];
      ctx.fillRect(sx, Math.round(y - cam.y), i % 3 === 0 ? 1 : 2, i % 5 === 0 ? 2 : 1);
    }
  }

  // An updraft (dir -1): petals and pale streaks rising; a downdraft (1): pale blue streaks falling.
  drawWind(ctx, z, t, dir) {
    const cam = this.scene.camera;
    const x0 = z.left - cam.x;
    const wd = z.right - z.left;
    if (x0 + wd < 0 || x0 > SCREEN_WIDTH) return;
    const top = Math.max(z.top, cam.y - 10);
    const bottom = Math.min(z.bottom, cam.y + SCREEN_HEIGHT + 10);
    const span = z.bottom - z.top;
    const r = seeded(Math.round(z.left));
    const n = Math.round(span / 9);
    for (let i = 0; i < n; i++) {
      const lane = r();
      const speed = 60 + r() * 50;
      const off = r() * span;
      const y = z.top + ((((off - dir * -1 * t * speed) % span) + span) % span);
      if (y < top || y > bottom) continue;
      const x = x0 + lane * wd + Math.sin(t * 3 + i) * 2;
      if (dir < 0) {
        if (i % 3 === 0) { ctx.fillStyle = PINK[i % 5]; ctx.fillRect(Math.round(x), Math.round(y - cam.y), 2, 1); }
        else { ctx.fillStyle = 'rgba(255, 246, 250, 0.4)'; ctx.fillRect(Math.round(x), Math.round(y - cam.y), 1, 4); }
        if (i % 7 === 0) { ctx.fillStyle = 'rgba(255, 246, 250, 0.6)'; ctx.fillRect(Math.round(x) - 1, Math.round(y - cam.y) + 1, 1, 1); ctx.fillRect(Math.round(x) + 1, Math.round(y - cam.y) + 1, 1, 1); }
      } else {
        ctx.fillStyle = 'rgba(200, 226, 255, 0.5)';
        ctx.fillRect(Math.round(x), Math.round(y - cam.y), 1, 5);
        if (i % 6 === 0) { ctx.fillStyle = 'rgba(220, 236, 255, 0.7)'; ctx.fillRect(Math.round(x) - 1, Math.round(y - cam.y) + 3, 1, 1); ctx.fillRect(Math.round(x) + 1, Math.round(y - cam.y) + 3, 1, 1); }
      }
    }
  }

  drawBurst(ctx, z, t) {
    const cam = this.scene.camera;
    const cx = (z.left + z.right) / 2 - cam.x;
    const cy = (z.top + z.bottom) / 2 - cam.y;
    if (cx < -20 || cx > SCREEN_WIDTH + 20) return;
    for (let i = 0; i < 10; i++) {
      const a = t * 5 + i * 0.63;
      const rr = 4 + (i % 4) * 2.5;
      ctx.fillStyle = GOLD[i % 3];
      ctx.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr * 1.4 - ((t * 20 + i * 3) % 12)), 1, 1);
    }
    if (Math.floor(t * 3) % 2) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(cx), Math.round(cy - 12), 1, 1); }
  }

  // A mini petal geyser: a ring of petals and two strands twisting up.
  drawGeyser(ctx, x, y, t, power) {
    const cam = this.scene.camera;
    const sx = x - cam.x;
    const sy = y - cam.y;
    if (sx < -20 || sx > SCREEN_WIDTH + 20 || sy < -40 || sy > SCREEN_HEIGHT + 10) return;
    // A soft pink glow on the ground, a ring of petals turning, and three strands twisting up.
    ctx.fillStyle = 'rgba(255, 170, 210, 0.25)';
    ctx.fillRect(Math.round(sx - 9), Math.round(sy - 3), 18, 4);
    ctx.fillRect(Math.round(sx - 6), Math.round(sy - 4), 12, 6);
    for (let i = 0; i < 12; i++) {
      const a = t * 3 + i * 0.524;
      ctx.fillStyle = i % 4 === 0 ? '#5c2142' : PINK[i % 5];
      ctx.fillRect(Math.round(sx + Math.cos(a) * 10), Math.round(sy - 1 + Math.sin(a) * 3), 2, 2);
    }
    const height = 30 * power;
    for (let i = 0; i < 14; i++) {
      const k = ((t * 0.9 + i / 14) % 1);
      const h = k * height;
      for (const strand of [0, Math.PI * 0.667, Math.PI * 1.333]) {
        const a = t * 4 + k * 9 + strand;
        ctx.fillStyle = k > 0.75 ? '#ffe0ec' : PINK[(i + (strand ? 2 : 0)) % 5];
        ctx.fillRect(Math.round(sx + Math.cos(a) * (3 + k * 3)), Math.round(sy - 2 - h), 2, 2);
      }
    }
  }

  // A petal cluster: a little five-petal blossom with a glint, bobbing.
  drawCluster(ctx, c, t) {
    const cam = this.scene.camera;
    const x = Math.round(c.x - cam.x);
    const y = Math.round(c.y - cam.y + Math.sin(t * 2.4 + c.i) * 1.5);
    if (x < -10 || x > SCREEN_WIDTH + 10 || y < -10 || y > SCREEN_HEIGHT + 10) return;
    ctx.fillStyle = '#9a3a68';
    for (const [dx, dy] of [[0, -3], [-3, -1], [3, -1], [-2, 2], [2, 2]]) ctx.fillRect(x + dx - 1, y + dy - 1, 3, 3);
    ctx.fillStyle = '#ffb6d2';
    for (const [dx, dy] of [[0, -3], [-3, -1], [3, -1], [-2, 2], [2, 2]]) ctx.fillRect(x + dx - 1, y + dy - 1, 2, 2);
    ctx.fillStyle = '#ffe36e';
    ctx.fillRect(x, y, 1, 1);
    if (Math.floor(t * 2.5 + c.i) % 4 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 4, y - 5, 1, 3);
      ctx.fillRect(x + 3, y - 4, 3, 1);
    }
  }

  // The shadow lands on whatever is straight below: a rock, a ledge, or the chasm floor far down.
  drawShadow(ctx, at) {
    const cam = this.scene.camera;
    const w = this.world;
    let ground = w.floor;
    for (const o of w.solids) if (at.x > o.left && at.x < o.right && o.top >= at.y - 1 && o.top < ground) ground = o.top;
    const h = ground - at.y;
    const width = Math.round(clamp(18 - h / 18, 6, 18));
    const a = clamp(0.38 - h / 900, 0.14, 0.38);
    const x = Math.round(at.x - width / 2 - cam.x);
    const y = Math.round(ground - cam.y);
    ctx.fillStyle = `rgba(36, 10, 46, ${a.toFixed(3)})`;
    ctx.fillRect(x + 1, y - 2, width - 2, 1);
    ctx.fillRect(x, y - 1, width, 2);
    ctx.fillRect(x + 1, y + 1, width - 2, 1);
  }

  drawRider(ctx, person, index, t) {
    const cam = this.scene.camera;
    const at = person.at;
    const air = at.mode === 'air';
    // (ride feel pass) A slow bob in the air, each a little out of step; a two-pixel give as you touch down on a
    // perch or ledge, settling back over a fifth of a second; leaning a pixel into a speed-up or back from a slow-down.
    const bob = air ? Math.round(Math.sin(t * 3 + index * 1.7) * 0.9) : 0;
    const dip = at.stand > 0 && at.stand < 0.2 ? Math.round(2 * (1 - at.stand / 0.2)) : 0;
    const lean = air ? (at.lean ?? 0) : 0;
    const x = Math.round(at.x - cam.x);
    const y = Math.round(at.y - cam.y) + bob + dip;
    if (index === 0) this.drawnAt = { x, y };
    const leaning = air && (at.tilt === 'down' || lean > 0);
    let pic;
    if (person.id === 'hero') pic = leaning ? heroPictures().lean : heroPictures().stand;
    else {
      const frames = memberFrames(person.id);
      pic = (leaning ? frames.rightStep : frames.rightIdle) ?? frames.downIdle;
    }
    const onBoard = at.mode !== 'landed';
    if (onBoard) {
      const tl = clamp(at.tl ?? (at.tilt === 'down' ? 1 : at.tilt === 'up' ? -1 : 0), -2, 2);
      ctx.drawImage(boardPictures()[tl], x - 14, y - 3);
    }
    // (draft, 11 Dec 2026) `poses`: Bramble rides on his front, flat along his petal, head first.
    if (this.world.poses && person.id === 'bramble' && onBoard) {
      ctx.save();
      ctx.translate(x - Math.floor(pic.height / 2), y - pic.width + 1);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(pic, 0, -pic.height);
      ctx.restore();
      return;
    }
    ctx.drawImage(pic, x - Math.floor(pic.width / 2) + lean, y - pic.height + (onBoard ? 0 : 1));
  }

  // By the hero's feet: three little petals for the flutters, and a little umbrella while Ves's gust is ready.
  drawHud(ctx) {
    const s = this.s;
    if (s.mode === 'landed') return;
    const cam = this.scene.camera;
    const at = this.track[this.track.length - 1];
    const x = Math.round(at.x - cam.x);
    const y = Math.round(at.y - cam.y) + 8;
    // (Long Flutter: four, the row a little wider, the umbrella moved along to match.)
    const n = (s.feel ?? FLIGHT).flutters;
    const x0 = x - 8 - (n - 3) * 3;
    for (let i = 0; i < n; i++) {
      const px = x0 + i * 6;
      ctx.fillStyle = '#5c2142';
      ctx.fillRect(px - 1, y - 1, 5, 4);
      ctx.fillStyle = i < s.flutters ? '#ff9dc4' : '#3a1630';
      ctx.fillRect(px, y, 3, 2);
      if (i < s.flutters) { ctx.fillStyle = '#ffe0ec'; ctx.fillRect(px, y, 2, 1); }
    }
    if (s.gust > 0) {
      const ux = x0 + n * 6 + 1;
      ctx.fillStyle = '#2c1640';
      ctx.fillRect(ux - 1, y - 2, 7, 4);
      ctx.fillStyle = '#9a6ad0';
      ctx.fillRect(ux, y - 1, 5, 2);
      ctx.fillStyle = '#d8c2ff';
      ctx.fillRect(ux + 1, y - 1, 3, 1);
      ctx.fillStyle = '#2c1640';
      ctx.fillRect(ux + 2, y + 2, 1, 3);
      ctx.fillRect(ux + 1, y + 4, 1, 1);
    }
  }
}
