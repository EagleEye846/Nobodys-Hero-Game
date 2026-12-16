// THE FERRY'S RULES (chapter 7, area 4, the River and the Ferry; draft, 6 Dec 2026).
//
// Everything about where the ferry goes, kept apart from the drawing and the keys so the game (riverFerry.js)
// and the route proof (`ferryProof` below, shown by tools/riverFerry.html) use the very same rules. Nothing here
// draws or reads the keyboard. The room's data is described in riverFerry.js.
//
// THE RULES, in plain words:
//  - The ferry is 3 tiles wide and 2 tall (FERRY_W x FERRY_H) and floats on river water only (`isRiverWater`
//    from riverTiles.js). Where it is means its top-left tile.
//  - The current under it is read from its KEEL: the middle column, top tile first, then the bottom one.
//    `>` `<` `^` `v` run that way; anything else is slack water.
//  - Weir boards change the current: while a board is LIFTED (its lever on) every tile in its `set` boxes takes
//    the letter given (`.` for slack). Later boards win over earlier ones.
//  - Drifting, the ferry moves a tile at a time with the current until the next tile won't take it (a bank, an
//    island, the ferry would stick out over land): it bumps to a stop there. Coming exactly onto a LANDING it
//    ties up and stops, whatever the current does.
//  - The ferryman's pole only finds the bottom near a bank: still, the ferry can be PUSHED OFF one tile, the way
//    you face, when there is land right behind it on the other side. In open water the pole finds nothing.
//  - A GUST (the room's petal gusts, `petalWind`) only works on the ferry inside the gust's box, and only through
//    Ves's umbrella (the SAIL). (draft, 7 Dec 2026: the furled-sail shove is gone; it read as the ferry twitching
//    a tile for no reason.) With the sail OPEN in the gust's water:
//      - between gusts the ferry HOLDS where it is (the umbrella braced in the breeze; it stops at the next whole
//        tile if it was drifting), so the player can wait for the gust in the right place;
//      - when a gust blows (or the moment the sail opens, if one is blowing), it RUNS before the wind the way it
//        blows, gathering speed over the first tiles, till something stops it (land, or a landing it comes onto);
//        stopped there, still in the gust's water, it holds again.
//    FURLED, the current has it as usual (furling mid-run hands it back to the current at the next whole tile).
//  - The ferry only moves with somebody aboard. Ashore, it waits where you left it (tied up).

export const FERRY_W = 3;
export const FERRY_H = 2;
export const FLOW = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], v: [0, 1] };
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// Seconds a tile: drifting with the current, the pole's push off a bank, a gust's shove (no longer used), running
// before the wind (at full speed; `sailSeconds` for the first tiles of a run, as the umbrella fills).
export const STEP_SECONDS = { drift: 0.42, push: 0.55, shove: 0.45, sail: 0.17 };
// (draft, 7 Dec 2026) A run starts slower and gathers speed, so it never jumps from still to flat out.
const SAIL_RAMP = [0.34, 0.25, 0.2];
export const sailSeconds = (i) => SAIL_RAMP[i] ?? STEP_SECONDS.sail;

const dirOf = (dx, dy) => Object.keys(DIRS).find((d) => DIRS[d][0] === dx && DIRS[d][1] === dy);

// The room's boats, each { id, landings: [[x, y], ...], ferryman }. A room can have `ferry.boats` or just
// `ferry.landings` (one boat).
export function boatsOf(ferry) {
  if (!ferry) return [];
  if (ferry.boats?.length) return ferry.boats.map((b, i) => ({ id: b.id ?? `boat${i}`, landings: b.landings ?? [], ferryman: b.ferryman ?? ferry.ferryman ?? null, start: b.start ?? null }));
  return [{ id: 'boat0', landings: ferry.landings ?? [], ferryman: ferry.ferryman ?? null, start: ferry.start ?? null }];
}

// The rules for one room. `map` says what's where:
//   water(tx, ty)   river water the ferry floats on
//   land(tx, ty)    ground you can stand on (to step off onto, and behind for a push)
//   leverOn(name)   whether a weir board's lever is on (lifted)
export class FerryRules {
  constructor(ferry, map) {
    this.ferry = ferry;
    this.map = map;
    this.base = ferry.currents ?? [];
    this.weirs = ferry.weirs ?? [];
    this.landings = boatsOf(ferry).flatMap((b) => b.landings);
    this.gustBox = ferry.gust?.box ?? null;
    // (draft, 6 Dec 2026, the River rooms) `blocks`: water the ferry can't get through until a scene or flag has been
    // seen (rf_7's petal jam): [{ x, y, w, h, until: '<scene or flag>' }]. `map.seen(flag)` says whether it has.
    this.blocks = ferry.blocks ?? [];
    // (draft, 6 Dec 2026) `returns: [{ from: [x, y], to: [x, y], after }]`: from that landing, once `after` is seen, X has the
    // ferryman pole you all the way back to `to` against the current (rf_7: back up the jam's channel).
    this.returns = ferry.returns ?? [];
  }

  returnFrom(tx, ty) {
    return this.returns.find((r) => r.from[0] === tx && r.from[1] === ty && (!r.after || this.map.seen?.(r.after))) ?? null;
  }

  blockedAt(tx, ty) {
    return this.blocks.some((b) => tx >= b.x && tx < b.x + (b.w ?? 1) && ty >= b.y && ty < b.y + (b.h ?? 1) && !this.map.seen?.(b.until));
  }

  // The current letter on a tile just now, the boards taken into account.
  letterAt(tx, ty, leverOn = this.map.leverOn) {
    let c = this.base[ty]?.[tx] ?? '.';
    for (const w of this.weirs) {
      if (!leverOn(w.lever)) continue;
      for (const [x0, y0, x1, y1, letter] of w.set ?? []) if (tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1) c = letter;
    }
    return c;
  }

  flowAt(tx, ty, leverOn) {
    return FLOW[this.letterAt(tx, ty, leverOn)] ?? null;
  }

  // The current the ferry at (tx, ty) feels: its keel, top tile first.
  keelFlow(tx, ty, leverOn) {
    const k = Math.floor(FERRY_W / 2);
    for (let dy = 0; dy < FERRY_H; dy++) {
      const f = this.flowAt(tx + k, ty + dy, leverOn);
      if (f) return f;
    }
    return null;
  }

  fits(tx, ty) {
    for (let dy = 0; dy < FERRY_H; dy++) for (let dx = 0; dx < FERRY_W; dx++) if (!this.map.water(tx + dx, ty + dy) || this.blockedAt(tx + dx, ty + dy)) return false;
    return true;
  }

  isLanding(tx, ty) {
    return this.landings.some(([x, y]) => x === tx && y === ty);
  }

  // (draft, 7 Dec 2026) With the sail open, does the ferry hold here between gusts? In the gust's water, off a landing.
  sailHolds(tx, ty) {
    return this.inGust(tx, ty) && !this.isLanding(tx, ty);
  }

  inGust(tx, ty) {
    const b = this.gustBox;
    if (!b) return false;
    return tx + FERRY_W - 1 >= b[0] && tx <= b[2] && ty + FERRY_H - 1 >= b[1] && ty <= b[3];
  }

  // The tiles just off one side of the ferry (the middle first), for stepping off and for the pole.
  sideTiles(tx, ty, dir) {
    const [dx, dy] = DIRS[dir];
    const out = [];
    if (dx) {
      const x = dx > 0 ? tx + FERRY_W : tx - 1;
      for (const j of [FERRY_H - 1, 0]) out.push([x, ty + j]);
    } else {
      const y = dy > 0 ? ty + FERRY_H : ty - 1;
      const k = Math.floor(FERRY_W / 2);
      out.push([tx + k, y]);
      for (let i = 0; i < FERRY_W; i++) if (i !== k) out.push([tx + i, y]);
    }
    return out;
  }

  // Whether the pole can push the ferry off one tile `dir` from here: land right behind, and room ahead.
  canPush(tx, ty, dir) {
    const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[dir];
    const [dx, dy] = DIRS[dir];
    return this.sideTiles(tx, ty, back).some(([x, y]) => !this.map.water(x, y) && this.map.land(x, y)) && this.fits(tx + dx, ty + dy);
  }

  // Where the current takes it next, or null (it stays put).
  driftNext(tx, ty, leverOn) {
    const f = this.keelFlow(tx, ty, leverOn);
    if (!f) return null;
    return this.fits(tx + f[0], ty + f[1]) ? [tx + f[0], ty + f[1]] : null;
  }

  // One tile `sign` (-1 west, 1 east) before the wind, or null.
  windNext(tx, ty, sign) {
    return this.fits(tx + sign, ty) ? [tx + sign, ty] : null;
  }

  dirName(dx, dy) {
    return dirOf(dx, dy);
  }
}

// --- The route proof ---------------------------------------------------------------------------------------
// From each crossing's `from` landing, with the weir boards in EVERY way they could have been left (they're
// remembered in the save), can the ferry reach its `to` landing? The search follows the game's rules exactly:
// at rest you can push off (with the pole), step ashore and flip any board you can walk to, or wait for a gust
// with the sail open; drifting, at any whole tile in the gust's water you can open the sail (it holds there, or runs
// at once if a gust is blowing), and running you can furl it (the current has it at the next tile).
// Time matters only for the gusts, so drifting is followed in real time from every moment you could push off
// (sampled every `PHASE_STEP` seconds through the gusts' rhythm).
//
// `gustAt(t)` is the room's gust at time t ({ blowing, n, sign, ... }, petalWeather.js); `every` its period.
// Returns { crossings: [{ name, from, to, ok: [mask...], fail: [mask...], needsSail, steps }], deadEnds, weirs }.
const PHASE_STEP = 0.1;

export function ferryProof(ferry, map, gust) {
  const weirs = ferry.weirs ?? [];
  const n = weirs.length;
  const leverFn = (mask) => (name) => {
    const i = weirs.findIndex((w) => w.lever === name);
    return i >= 0 && Boolean(mask & (1 << i));
  };
  const rules = new FerryRules(ferry, { ...map, leverOn: leverFn(0) });
  const every = gust?.every ?? 0;
  const gustAt = gust?.gustAt ?? null;

  // Ashore at a still ferry: the ground you can walk to from where you'd step off, and the boards on it.
  const ashoreCache = new Map();
  const boardsFrom = (tx, ty) => {
    const key = `${tx},${ty}`;
    if (ashoreCache.has(key)) return ashoreCache.get(key);
    const seen = new Set();
    const todo = [];
    for (const dir of Object.keys(DIRS)) for (const [x, y] of rules.sideTiles(tx, ty, dir)) if (!map.water(x, y) && map.land(x, y)) { seen.add(`${x},${y}`); todo.push([x, y]); }
    while (todo.length) {
      const [x, y] = todo.pop();
      for (const [dx, dy] of Object.values(DIRS)) {
        const k = `${x + dx},${y + dy}`;
        if (seen.has(k) || !map.land(x + dx, y + dy) || map.water(x + dx, y + dy)) continue;
        seen.add(k);
        todo.push([x + dx, y + dy]);
      }
    }
    const boards = [];
    weirs.forEach((w, i) => {
      const at = map.boardAt?.(w.lever) ?? [];
      if (at.some(([x, y]) => Object.values(DIRS).some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)))) boards.push(i);
    });
    const out = { ashore: seen.size > 0, boards };
    ashoreCache.set(key, out);
    return out;
  };

  // Following the ferry from the moment a move starts until it's still again. `kind` is the move under way
  // ('push', 'shove', 'sail', 'drift'), from (tx, ty) to (nx, ny), starting at time t. With `sailOK` false the
  // sail is never opened (to tell whether a crossing needs it). Returns the set of rest places reached.
  const follow = (mask, tx, ty, nx, ny, kind, t, sailOK, sign) => {
    const lever = leverFn(mask);
    const rests = new Set();
    const seen = new Set();
    // (draft, 7 Dec 2026) A run's tiles gather speed (`sailSeconds`): `run` is how far into a run, `way` the wind's sign.
    const todo = [[nx, ny, kind, t + (kind === 'sail' ? sailSeconds(0) : STEP_SECONDS[kind]), 1, sign]];
    while (todo.length) {
      const [x, y, how, at, run, way] = todo.pop();
      const key = `${x},${y},${how},${Math.min(run, SAIL_RAMP.length)},${every ? Math.round(((at % every) + every) % every / 0.05) : 0}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (seen.size > 20000) break;
      // Arrived at (x, y), having come by `how`, at time `at`.
      if (how === 'sail') {
        const on = rules.isLanding(x, y) || !way ? null : rules.windNext(x, y, way);
        if (on) todo.push([on[0], on[1], 'sail', at + sailSeconds(run), run + 1, way]);
        // Stopped by the bank (or furled on the way: the current has it at the next whole tile), or held there.
        const d = rules.isLanding(x, y) ? null : rules.driftNext(x, y, lever);
        if (d) todo.push([d[0], d[1], 'drift', at + STEP_SECONDS.drift, 0, way]);
        // Still here: stopped with the sail held open, stopped in slack water, or furled mid-run in slack water.
        if (!d || (!on && rules.sailHolds(x, y))) rests.add(`${x},${y}`);
        continue;
      }
      if (rules.isLanding(x, y) && !(how === 'push' && x === tx && y === ty)) { rests.add(`${x},${y}`); continue; }
      // In the gust's water the umbrella can go up on any whole tile, and it holds there: a still place. Everything
      // that could happen on from here (a gust's run, or furling and drifting on) is followed from that still place
      // (movesFrom), so the drift isn't followed further (it kept the proof from finishing).
      if (sailOK && gustAt && rules.sailHolds(x, y)) { rests.add(`${x},${y}`); continue; }
      const d = rules.driftNext(x, y, lever);
      if (d) todo.push([d[0], d[1], 'drift', at + STEP_SECONDS.drift, 0, way]);
      else rests.add(`${x},${y}`);
    }
    return rests;
  };

  // Every move from a still ferry at (tx, ty) with the boards `mask`: the still places it can end up.
  const movesFrom = (tx, ty, mask, sailOK) => {
    const out = new Set();
    const lever = leverFn(mask);
    // (draft, 6 Dec 2026) Poled back from a `returns` landing (X).
    const back = rules.returnFrom(tx, ty);
    if (back) out.add(`${back.to[0]},${back.to[1]}`);
    // Right after boarding (or a board flipped while you were ashore), the current may take it at once.
    const phases = every ? Array.from({ length: Math.ceil(every / PHASE_STEP) }, (_, i) => i * PHASE_STEP) : [0];
    const d0 = rules.driftNext(tx, ty, lever);
    if (d0 && !rules.isLanding(tx, ty)) for (const t of phases) for (const r of follow(mask, tx, ty, d0[0], d0[1], 'drift', t, sailOK, 0)) out.add(r);
    // The pole.
    for (const dir of Object.keys(DIRS)) {
      if (!rules.canPush(tx, ty, dir)) continue;
      const [dx, dy] = DIRS[dir];
      for (const t of phases) for (const r of follow(mask, tx, ty, tx + dx, ty + dy, 'push', t, sailOK, 0)) out.add(r);
    }
    // Waiting for a gust with the sail open (held there): running before it.
    if (gustAt && rules.inGust(tx, ty)) {
      const starts = [];
      for (let t = 0; t < every * (ferry.gust?.proofGusts ?? 6); t += 0.05) {
        const g = gustAt(t);
        const before = gustAt(t - 0.05);
        if (g.blowing && !before.blowing) starts.push([t, g.sign]);
      }
      for (const [t, sign] of starts) {
        const w = rules.windNext(tx, ty, sign);
        if (!w) continue;
        // (draft, 7 Dec 2026) No shove with the sail furled any more: only the sail catches a gust.
        if (sailOK) for (const r of follow(mask, tx, ty, w[0], w[1], 'sail', t, sailOK, sign)) out.add(r);
      }
    }
    return out;
  };

  const search = (from, mask0, sailOK) => {
    const start = `${from[0]},${from[1]}|${mask0}`;
    const seen = new Map([[start, null]]);
    const todo = [start];
    while (todo.length) {
      const key = todo.shift();
      const [pos, m] = key.split('|');
      const [x, y] = pos.split(',').map(Number);
      const mask = Number(m);
      const next = [];
      for (const r of movesFrom(x, y, mask, sailOK)) next.push([`${r}|${mask}`, `ferry to ${r}`]);
      const { boards } = boardsFrom(x, y);
      for (const i of boards) next.push([`${pos}|${mask ^ (1 << i)}`, `${mask & (1 << i) ? 'drop' : 'lift'} ${weirs[i].lever}`]);
      for (const [k, how] of next) if (!seen.has(k)) { seen.set(k, [key, how]); todo.push(k); }
    }
    return seen;
  };

  const pathTo = (seen, goal) => {
    const steps = [];
    let k = goal;
    while (seen.get(k)) { const [prev, how] = seen.get(k); steps.unshift(how); k = prev; }
    return steps;
  };

  const masks = Array.from({ length: 1 << n }, (_, i) => i);
  const crossings = [];
  const deadEnds = new Set();
  for (const c of ferry.crossings ?? []) {
    const ok = [];
    const fail = [];
    let steps = null;
    for (const m of masks) {
      const seen = search(c.from, m, true);
      const goal = [...seen.keys()].find((k) => k.startsWith(`${c.to[0]},${c.to[1]}|`));
      if (goal) { ok.push(m); if (m === 0) steps = pathTo(seen, goal); } else fail.push(m);
      // A still place you can get to but never on from (the ferryman's X brings you home from there).
      if (m === 0) {
        for (const k of seen.keys()) {
          const s2 = search(k.split('|')[0].split(',').map(Number), Number(k.split('|')[1]), true);
          if (![...s2.keys()].some((kk) => kk.startsWith(`${c.to[0]},${c.to[1]}|`))) deadEnds.add(`${c.name ?? 'crossing'}: ${k.split('|')[0]} (boards ${k.split('|')[1]})`);
        }
      }
    }
    const without = search(c.from, 0, false);
    const needsSail = ![...without.keys()].some((k) => k.startsWith(`${c.to[0]},${c.to[1]}|`));
    crossings.push({ name: c.name ?? `${c.from} to ${c.to}`, from: c.from, to: c.to, ok, fail, needsSail, wantsSail: Boolean(c.sail), steps });
  }
  return { crossings, deadEnds: [...deadEnds], weirs: weirs.map((w) => w.lever) };
}
