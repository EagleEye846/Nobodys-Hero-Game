import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile } from '../engine/textLoader.js';
import { inParty, memberHp, setMemberHp, memberMaxHp } from '../characters/party.js';
import { heroHp, setHeroHp, heroMaxHp } from '../characters/progress.js';
import { SCENES } from '../data/scenes/index.js';

// THE HIGH DOWNS (Chapter 6, area 9): dune steps, the wind, the beacon line, the whiteout, and scouring
// the chalk horse. (draft, 24 Nov 2026) Rooms with `tileLook: 'downs'` (drawn by downsTiles.js). Works
// alongside the Ash Road's heaps and gust (ashRoad.js) and the embers Bramble carries (embers.js), with two
// small hooks in each (the gust's reach, the ember's cost per step).
//
// DUNE STEPS (`duneSteps: true` on a room). Up here the heaps pile up: blow one heap into another and the
// wind drops them as one, bigger. A heap of 2 is as high as a chalk bank (`b`, 12): jump up onto it. A heap
// of 3 or more is as high as a big bank (`B`, 24): too high to jump from the ground, but from the top of a
// heap of 2 beside it, or a bank, you're up. So Ves builds the stair. A heap of 1 is still only in the way.
// (A heap you stand on can't be blown: you're on it.) The wind post (ashRoad.js) lays them all back.
//
// THE WIND (`wind: { dir: 'right' }` on a room). It always blows that way. A gust WITH it carries twice as
// far (`with`, default 12 tiles); a gust AGAINST it barely gets going (`against`, default 3); across it, as
// usual (6). And an ember Bramble carries cools as he walks, as always, but walking WITH the wind (it at his
// back, his body sheltering the coal) it cools at `emberWith` (0.45) of the usual rate, and walking INTO it
// at `emberAgainst` (2.4): the beacon line. Across it, as usual. `turns: { lever, dir }`: once that switch is
// on (a beacon lit), the wind swings round to `dir` and stays there.
//
// A SCENE WHEN A SWITCH COMES ON (`litScene: { lever, scene }` on a room): played once, the first moment the
// switch is on and nothing else is playing (Ferris on Beacon Hill, when the beacon catches).
//
// THE WHITEOUT (`whiteout: { glow: [x, y] }` on a room). The ash comes down so thick you can see about a
// tile round you. Far off, the glow at (x, y) shows through it (the Watch's light); props with `marker:
// true` show through too. Face open ground and press Z: Ves gusts the air clear round you for a few seconds.
// DEEP DRIFT (`q`) lies off the firm ground: step into it and you flounder, and you're back on the last firm
// ground you stood on (the first time, words).
// (draft, 30 Nov 2026, A3) `whiteout: { ..., back: 'marker' }`: there, floundering costs more. By the time you're
// out of it you've lost the way, and you're back at the last marker stone you passed (stood beside, on the firm
// way), or where you came in if you've passed none. Every other whiteout is as it was.
//
// SCOURING (`scour: { scene }` on a room, with the horse's lines as `X` tiles). Face the drift and press Z:
// Ves's gust runs on from in front of you, the way you face, up to 6 tiles (stopped by anything raised or
// solid, as a gust is), and every `X` it crosses is scoured clean: white chalk shows. When the last one is
// clean, `scene` plays (once). The room remembers what's scoured (WORLD_STATE.downs).
//
// (draft, 30 Nov 2026, A3) DRIFT RUNS (`runs: [...]` on a room; only where a room has them). Up here the wind gets
// into a ditch and drives the loose drift down it in a rolling wall of ash, again and again, on a clock: dust lifts
// where it starts, it gathers, and away it comes along the ditch, round every bend, filling it bank to bank. It runs
// only where the drift lies (`,`): a turf ledge (`.`) or the chalk track (`:`) is out of it. Caught in it and you're
// bowled over and carried back to `back` (hurt a little). Each run:
//   { from: [x, y]   where it starts (the dust lifts there first)
//     area: [[x, y, w, h], ...]   the stretch of ditch it runs down (drift tiles in these boxes, joined to `from`)
//     every: s, offset: s   how often, and where in the clock this one starts
//     speed: tiles a second, length: tiles (how long the wall of ash is), gather: s (the dust lifting before it goes)
//     back: [x, y], hurt: share of max HP (default 0.05) }
// The clock stands still while you read or a scene plays. Nothing else on the downs changes.
//
// Words: text/interactions/downs.txt (the room's own text file is looked in first).

const TEXT = 'interactions/downs.txt';
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const CLEAR_SECONDS = 3.2;
const CLEAR_SIGHT = 112;
const SIGHT = 22;
const FLOUNDER_SECONDS = 0.22;
const SCOUR_TILES = 6;
const BRAMBLE = 'bramble';
const VES = 'vesper';
// (draft, 30 Nov 2026, A3) Drift runs: the dust lifting before one rolls, and what being bowled over costs.
const RUN_GATHER = 0.8;
const RUN_HURT = 0.05;
const RUN_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const tileOf = (b) => [Math.floor(b.x / T), Math.floor((b.y - 1) / T)];

export class Downs {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.time = 0;
    this.clearT = 0;
    this.flounders = 0;
    this.gusts = [];
    this.lastFirm = null;
    this.underFoot = 0;
    this.markers = [];
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (prop && info.marker) this.markers.push(prop);
    });
    this.horse = [];
    this.room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === 'X') this.horse.push(`${tx},${ty}`); }));
    const saved = WORLD_STATE.downs?.[this.data.id];
    this.scoured = new Set(saved?.scoured ?? []);
    // (draft, 30 Nov 2026, A3) Drift runs down the ditches.
    this.bowled = 0;
    this.runs = (this.data.runs ?? []).map((r) => this.makeRun(r));
  }

  // --- Drift runs (draft, 30 Nov 2026, A3) ---
  // Steps along the ditch from where it starts, to every drift tile it can reach inside its boxes.
  makeRun(r) {
    const inArea = (x, y) => (r.area ?? []).some(([bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
    const drift = (x, y) => inArea(x, y) && this.room.tileAt(x, y) === ',' && !this.room.isSolidTile(x, y);
    const [sx, sy] = r.from;
    const dist = new Map([[`${sx},${sy}`, 0]]);
    const queue = [[sx, sy]];
    for (let i = 0; i < queue.length; i++) {
      const [x, y] = queue[i];
      const d = dist.get(`${x},${y}`);
      for (const [dx, dy] of RUN_DIRS) {
        const k = `${x + dx},${y + dy}`;
        if (dist.has(k) || !drift(x + dx, y + dy)) continue;
        dist.set(k, d + 1);
        queue.push([x + dx, y + dy]);
      }
    }
    const tiles = [...dist.entries()].map(([k, d]) => [...k.split(',').map(Number), d]);
    return { ...r, dist, tiles, far: Math.max(...tiles.map((t) => t[2])), started: -1 };
  }

  // How far along the ditch the front of the wall of ash is now (negative while it's gathering or between).
  runFront(run) {
    const t = (this.time + (run.offset ?? 0)) % run.every;
    return (t - (run.gather ?? RUN_GATHER)) * run.speed;
  }

  // Whether the wall of ash is over tile (tx, ty).
  inRun(run, tx, ty) {
    const d = run.dist.get(`${tx},${ty}`);
    if (d == null) return false;
    const f = this.runFront(run);
    return d <= f + 0.5 && d >= f - (run.length ?? 3);
  }

  updateRuns() {
    if (!this.runs.length) return;
    const scene = this.scene;
    const p = scene.player;
    const [tx, ty] = tileOf(p);
    for (const run of this.runs) {
      // The roar as one sets off (only if it's anywhere near you).
      const cycle = Math.floor((this.time + (run.offset ?? 0)) / run.every);
      if (run.started !== cycle && this.runFront(run) >= 0) {
        run.started = cycle;
        if (Math.abs(run.from[0] - tx) + Math.abs(run.from[1] - ty) < 22) sfx('whoosh');
      }
    }
    if (p.isAirborne || scene.doorway) return;
    const run = this.runs.find((r) => this.inRun(r, tx, ty));
    if (run) this.bowl(run);
  }

  bowl(run) {
    const scene = this.scene;
    const p = scene.player;
    this.bowled++;
    const who = p.skin === VES || p.skin === BRAMBLE ? p.skin : 'hero';
    const share = run.hurt ?? RUN_HURT;
    const before = who === 'hero' ? heroHp() : memberHp(who);
    const cut = (max) => Math.ceil(max * share);
    if (who === 'hero') setHeroHp(Math.max(1, before - cut(heroMaxHp())));
    else setMemberHp(who, Math.max(1, before - cut(memberMaxHp(who))));
    const after = who === 'hero' ? heroHp() : memberHp(who);
    scene.showHurt?.([{ id: who, n: before - after }], 'storm');
    scene.shakeCamera?.(3, 0.3);
    sfx('headwind');
    const [bx, by] = run.back;
    p.x = bx * T + T / 2;
    p.y = (by + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    p.ground = this.room.raiseAt(bx, by) ?? 0;
    scene.unstick?.();
    if (!scene.others?.length) for (const f of scene.followers ?? []) f.warpTo(p.x, p.y, p.ground);
    this.flash = 1;
    this.sayOnce('drift_run_caught');
  }

  // --- Words ---
  fileFor(section) {
    const own = this.data.textFile ? textFile(this.data.textFile)?.[section] : null;
    return own?.length ? this.data.textFile : TEXT;
  }

  say(section, who = null) {
    this.lastSaid = section;
    const file = this.fileFor(section);
    this.scene.textbox.open(textSection(file, section), who);
    this.scene.queueAnswers?.(file, section);
  }

  sayOnce(section, who = null) {
    WORLD_STATE.downsSaid ??= [];
    if (WORLD_STATE.downsSaid.includes(section)) return false;
    WORLD_STATE.downsSaid.push(section);
    this.say(section, who);
    return true;
  }

  remember() {
    WORLD_STATE.downs ??= {};
    WORLD_STATE.downs[this.data.id] = { scoured: [...this.scoured] };
  }

  // --- The wind ---
  windDir() {
    const w = this.data.wind;
    if (!w) return null;
    if (w.turns && this.room.isLeverOn(w.turns.lever)) return w.turns.dir;
    return w.dir ?? 'right';
  }

  windVec() {
    const d = this.windDir();
    return d ? DIRS[d] : null;
  }

  // How far a gust the way (dx, dy) runs (ashRoad.js asks).
  gustReach(dx, dy, usual) {
    const v = this.windVec();
    if (!v) return usual;
    const dot = v[0] * dx + v[1] * dy;
    if (dot > 0) return this.data.wind.with ?? 12;
    if (dot < 0) return this.data.wind.against ?? 3;
    return usual;
  }

  // What a step of (dx, dy) pixels costs the ember, as a share of the usual (embers.js asks).
  emberCost(dx, dy) {
    const v = this.windVec();
    const len = Math.hypot(dx, dy);
    if (!v || len < 0.01) return 1;
    const dot = (v[0] * dx + v[1] * dy) / len;
    const withK = this.data.wind.emberWith ?? 0.45;
    const againstK = this.data.wind.emberAgainst ?? 2.4;
    if (dot > 0.5) return withK;
    if (dot < -0.5) return againstK;
    return 1;
  }

  // --- Dune steps ---
  updateDunes() {
    if (!this.data.duneSteps) return;
    for (const h of this.scene.ash?.heaps ?? []) {
      const size = h.hidden ? 0 : h.size;
      h.dune = size >= 2;
      h.stepHeight = size >= 3 ? 24 : size === 2 ? 12 : 0;
    }
  }

  // --- Ves's gust on open ground (the whiteout, scouring) ---
  whyNot() {
    const scene = this.scene;
    if (scene.player.skin === VES) return null;
    if (scene.player.skin === BRAMBLE) return 'gust_bramble';
    if (!inParty(VES)) return 'gust_no_ves';
    if (scene.isSplitOff?.(VES)) return 'gust_ves_away';
    return null;
  }

  // Z with nothing in front of you. Returns true if the downs took the press.
  gustOpen() {
    if (!this.data.whiteout && !this.data.scour) return false;
    const why = this.whyNot();
    if (why) {
      this.say(why, why === 'gust_bramble' ? BRAMBLE : null);
      return true;
    }
    const p = this.scene.player;
    const [dx, dy] = DIRS[p.facing] ?? [0, 1];
    const [tx, ty] = tileOf(p);
    if (this.data.whiteout) {
      this.clearT = CLEAR_SECONDS;
      this.clears = (this.clears ?? 0) + 1;
      sfx('whoosh');
      this.gusts.push({ path: [[tx, ty], [tx + dx * 3, ty + dy * 3]], dx, dy, t: 0 });
      if (this.clears === 1 && !this.scene.cutscene) this.sayOnce('whiteout_first_gust', VES);
      return true;
    }
    // Scouring: the gust runs on from the tile in front of you.
    const path = [];
    let x = tx;
    let y = ty;
    for (let i = 0; i < SCOUR_TILES; i++) {
      const nx = x + dx;
      const ny = y + dy;
      if (this.room.tileAt(nx, ny) === null || this.room.isSolidTile(nx, ny) || this.room.raiseAt(nx, ny) > 0) break;
      const box = [nx * T + 1, ny * T + 1, (nx + 1) * T - 1, (ny + 1) * T - 1];
      if (this.room.props.some((pr) => !pr.walkable && !pr.hidden && pr.overlaps(...box))) break;
      x = nx;
      y = ny;
      path.push([x, y]);
    }
    if (!path.length) {
      this.say('scour_stuck');
      return true;
    }
    let fresh = 0;
    for (const [sx, sy] of path) {
      const k = `${sx},${sy}`;
      if (this.room.tileAt(sx, sy) === 'X' && !this.scoured.has(k)) { this.scoured.add(k); fresh++; }
    }
    this.scours = (this.scours ?? 0) + 1;
    sfx('whoosh');
    this.gusts.push({ path: [[tx, ty], ...path], dx, dy, t: 0, scour: true });
    this.remember();
    if (fresh && !this.scene.cutscene) {
      if (this.scoured.size >= this.horse.length) this.doneAt = this.time + 0.7;
      else if (!this.sayOnce('scour_first')) { /* the chalk showing says it */ }
    } else if (!fresh) this.sayOnce('scour_nothing');
    return true;
  }

  scourDone() {
    return this.horse.length > 0 && this.horse.every((k) => this.scoured.has(k));
  }

  // --- The whiteout: floundering in deep drift ---
  updateDrift(dt) {
    if (!this.data.whiteout) return;
    const scene = this.scene;
    const p = scene.player;
    const [tx, ty] = tileOf(p);
    const deep = this.room.tileAt(tx, ty) === 'q' && !(p.ground > 0) && !p.isAirborne;
    if (!deep) {
      if (!p.isAirborne) this.lastFirm = { x: tx, y: ty };
      // (draft, 30 Nov 2026, A3) Beside a marker stone, on the firm way: that's where you'll be put back to.
      if (!p.isAirborne && this.data.whiteout.back === 'marker' && this.markers.some((m) => !m.hidden && Math.abs(Math.floor(m.x / T) - tx) + Math.abs(Math.floor(m.y / T) - ty) === 1)) this.lastMarker = { x: tx, y: ty };
      this.underFoot = 0;
      return;
    }
    this.underFoot += dt;
    if (this.underFoot < FLOUNDER_SECONDS) return;
    this.underFoot = 0;
    this.flounders++;
    const byMarker = this.data.whiteout.back === 'marker';
    const back = (byMarker ? this.lastMarker : this.lastFirm) ?? { x: scene.arrival?.x ?? 1, y: scene.arrival?.y ?? 1 };
    p.x = back.x * T + T / 2;
    p.y = (back.y + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    p.ground = this.room.raiseAt(back.x, back.y) ?? 0;
    scene.unstick?.();
    if (!scene.others?.length) for (const f of scene.followers ?? []) f.warpTo(p.x, p.y, p.ground);
    sfx('bump');
    this.flash = 1;
    if (byMarker) { this.sayOnce('drift_flounder_marker'); return; }
    if (!this.sayOnce('drift_flounder') && this.flounders % 5 === 0) this.say('drift_flounder_again');
  }

  // --- Scenes ---
  updateScenes() {
    const scene = this.scene;
    if (scene.cutscene || scene.textbox?.isOpen) return;
    const play = (id) => {
      if (!id || !SCENES[id] || (WORLD_STATE.seenScenes ?? []).includes(id)) return false;
      WORLD_STATE.seenScenes ??= [];
      WORLD_STATE.seenScenes.push(id);
      scene.playCutscene(SCENES[id]);
      return true;
    };
    const lit = this.data.litScene;
    if (lit && this.room.isLeverOn(lit.lever) && play(lit.scene)) return;
    if (this.data.scour && this.scourDone() && (this.doneAt == null || this.time >= this.doneAt)) play(this.data.scour.scene);
  }

  update(dt) {
    for (const g of this.gusts) g.t += dt;
    this.gusts = this.gusts.filter((g) => g.t < 1.1);
    this.flash = Math.max(0, (this.flash ?? 0) - dt * 2.5);
    this.updateDunes();
    const scene = this.scene;
    if (scene.cutscene || scene.textbox?.isOpen) return;
    this.time += dt;
    this.clearT = Math.max(0, this.clearT - dt);
    this.updateDrift(dt);
    this.updateRuns();
    this.updateScenes();
    // The first time anybody stands up on a dune step: Bramble has something to say about it (once ever).
    if (this.data.duneSteps && scene.player.ground > 0 && !scene.player.isAirborne) {
      const [tx, ty] = tileOf(scene.player);
      if ((scene.ash?.heaps ?? []).some((h) => h.dune && !h.hidden && h.x === tx * T && h.y === ty * T)) this.sayOnce('dune_stand', BRAMBLE);
    }
  }

  // For the play harness (tools/preview.html).
  describe() {
    const parts = [];
    if (this.data.wind) parts.push(`wind ${this.windDir()}`);
    if (this.data.whiteout) parts.push(`flounders ${this.flounders} clears ${this.clears ?? 0}`);
    if (this.data.scour) parts.push(`scoured ${this.scoured.size}/${this.horse.length}`);
    if (this.runs.length) parts.push(`runs ${this.runs.map((r) => this.runFront(r).toFixed(1)).join(',')} bowled ${this.bowled}`);
    if (this.lastSaid) parts.push(`said ${this.lastSaid}`);
    return `downs ${parts.join(' ')}`;
  }

  // --- Drawing ---
  // The horse's lines, white where they've been scoured.
  drawFloor(ctx) {
    if (!this.scoured.size) return;
    const cam = this.scene.camera;
    for (const k of this.scoured) {
      const [tx, ty] = k.split(',').map(Number);
      const x = tx * T - cam.x;
      const y = ty * T - cam.y;
      if (x < -T || y < -T || x > W || y > H) continue;
      const on = (dx, dy) => this.scoured.has(`${tx + dx},${ty + dy}`);
      ctx.fillStyle = '#7d8270';
      ctx.fillRect(x, y, T, T);
      // The chalk: a broad white line, joined to its neighbours, ragged at the edges like cut turf.
      ctx.fillStyle = '#e8e4d8';
      ctx.fillRect(x + 3, y + 3, T - 6, T - 6);
      if (on(-1, 0)) ctx.fillRect(x, y + 3, 4, T - 6);
      if (on(1, 0)) ctx.fillRect(x + T - 4, y + 3, 4, T - 6);
      if (on(0, -1)) ctx.fillRect(x + 3, y, T - 6, 4);
      if (on(0, 1)) ctx.fillRect(x + 3, y + T - 4, T - 6, 4);
      ctx.fillStyle = '#f6f2e6';
      ctx.fillRect(x + 5, y + 5, T - 10, 2);
      ctx.fillStyle = '#c8c4b8';
      for (let i = 0; i < 3; i++) ctx.fillRect(x + 3 + Math.floor(hash(tx * 7 + ty * 13 + i) * 9), y + 3 + Math.floor(hash(tx * 11 + ty * 3 + i) * 9), 2, 1);
    }
  }

  drawGlow(ctx) {
    const cam = this.scene.camera;
    this.drawRuns(ctx);
    for (const g of this.gusts) {
      const p = Math.min(1, g.t / 0.55);
      const fade = g.t > 0.55 ? Math.max(0, 1 - (g.t - 0.55) / 0.5) : 1;
      const [sx, sy] = g.path[0];
      const [ex, ey] = g.path[g.path.length - 1];
      for (let i = 0; i < 16; i++) {
        const along = hash(i + g.path.length * 3) * p;
        const across = (hash(i + 40) - 0.5) * 12;
        const x = (sx + (ex - sx) * along) * T + T / 2 + (g.dy ? across : 0) - cam.x;
        const y = (sy + (ey - sy) * along) * T + T / 2 + (g.dx ? across : 0) - cam.y;
        ctx.fillStyle = g.scour ? `rgba(236, 232, 220, ${0.6 * fade})` : `rgba(214, 208, 198, ${0.55 * fade})`;
        ctx.fillRect(Math.round(x), Math.round(y), g.dx ? 4 : 1, g.dy ? 4 : 1);
      }
    }
  }

  // (draft, 30 Nov 2026, A3) The drift runs: dust lifting where one gathers, then the rolling wall of ash, thick and
  // pale at its front, billowing over and over, thinning out behind, a few feelers of ash blown on ahead of it.
  drawRuns(ctx) {
    if (!this.runs.length) return;
    const cam = this.scene.camera;
    const t = this.time;
    for (const run of this.runs) {
      const f = this.runFront(run);
      const len = run.length ?? 3;
      const gather = run.gather ?? RUN_GATHER;
      // Gathering: the drift at the start lifts and swirls.
      if (f < 0 && f > -gather * run.speed) {
        const k = 1 + f / (gather * run.speed);
        const [gx, gy] = run.from;
        for (let i = 0; i < 14; i++) {
          const a = t * 4 + i * 0.9;
          const r = 3 + k * 9 * hash(i + 3);
          ctx.fillStyle = `rgba(222, 218, 208, ${((0.25 + 0.45 * k) * hash(i + 7)).toFixed(3)})`;
          ctx.fillRect(Math.round(gx * T + T / 2 + Math.cos(a) * r - cam.x), Math.round(gy * T + T / 2 + Math.sin(a) * r * 0.6 - k * 6 - cam.y), 2, 2);
        }
      }
      if (f < -0.5 || f - len > run.far + 1) continue;
      for (const [tx, ty, d] of run.tiles) {
        if (d > f + 1.6 || d < f - len - 0.5) continue;
        const x = tx * T - cam.x;
        const y = ty * T - cam.y;
        if (x < -T * 2 || y < -T * 2 || x > W + T || y > H + T) continue;
        const seed = tx * 13.1 + ty * 7.7;
        if (d > f + 0.5) {
          // Feelers blown on ahead.
          const a = 0.35 * (1 - (d - f - 0.5) / 1.1);
          for (let i = 0; i < 3; i++) {
            ctx.fillStyle = `rgba(226, 222, 212, ${a.toFixed(3)})`;
            ctx.fillRect(Math.round(x + hash(seed + i) * T), Math.round(y + 4 + hash(seed + i * 3) * 8 + Math.sin(t * 6 + i) * 1.5), 4, 1);
          }
          continue;
        }
        // In the wall: thick at the front, thinning behind.
        const back = Math.max(0, Math.min(1, (f - d) / len));
        const a = 0.85 * (1 - back * 0.75);
        for (let i = 0; i < 3; i++) {
          const ox = Math.sin(t * 7 + seed + i * 2.1) * 2;
          const oy = Math.cos(t * 6 + seed * 1.3 + i) * 1.5 - back * 3;
          ctx.fillStyle = `rgba(${200 + i * 10}, ${196 + i * 10}, ${186 + i * 10}, ${(a * (0.55 + 0.2 * i)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x + T / 2 + ox + (i - 1) * 3, y + T / 2 + oy - (i === 1 ? 3 : 0), T * (0.46 - back * 0.14), 0, Math.PI * 2);
          ctx.fill();
        }
        // The front edge: billows going over and over, and streaks.
        if (d > f - 1) {
          const b = Math.sin(t * 9 + tx * 1.7 + ty * 1.3) * 3;
          ctx.fillStyle = 'rgba(240, 236, 228, 0.7)';
          ctx.beginPath();
          ctx.arc(x + T / 2, y + T / 2 - 5 + b, 6, 0, Math.PI * 2);
          ctx.fill();
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = 'rgba(244, 240, 232, 0.55)';
            ctx.fillRect(Math.round(x + hash(seed + i * 5 + Math.floor(t * 8)) * T), Math.round(y + hash(seed + i * 9) * T), 5, 1);
          }
        }
      }
    }
  }

  // The wind across the view (always, where there is one), and the whiteout over everything.
  drawOver(ctx) {
    const t = this.time;
    const v = this.windVec();
    if (v && !this.data.whiteout) {
      for (let i = 0; i < 26; i++) {
        const speed = 120 + hash(i + 900) * 90;
        if (v[0]) {
          const y = Math.floor(hash(i + 910) * H);
          const x0 = (hash(i + 920) * (W + 80) + t * speed) % (W + 80) - 40;
          const x = v[0] > 0 ? x0 : W - x0;
          ctx.fillStyle = `rgba(220, 216, 206, ${0.12 + hash(i + 930) * 0.14})`;
          ctx.fillRect(Math.round(x), y + Math.round(Math.sin(t * 2 + i) * 2), 5 + Math.round(hash(i + 940) * 7), 1);
        } else {
          const x = Math.floor(hash(i + 910) * W);
          const y0 = (hash(i + 920) * (H + 80) + t * speed) % (H + 80) - 40;
          const y = v[1] > 0 ? y0 : H - y0;
          ctx.fillStyle = `rgba(220, 216, 206, ${0.12 + hash(i + 930) * 0.14})`;
          ctx.fillRect(x + Math.round(Math.sin(t * 2 + i) * 2), Math.round(y), 1, 5 + Math.round(hash(i + 940) * 7));
        }
      }
    }
    if (!this.data.whiteout) return;
    const cam = this.scene.camera;
    const p = this.scene.player;
    const px = p.x - cam.x;
    const py = p.y - 8 - cam.y;
    const k = Math.min(1, this.clearT / 0.8);
    const sight = SIGHT + (CLEAR_SIGHT - SIGHT) * k + Math.sin(t * 1.3) * 2;
    const g = ctx.createRadialGradient(px, py, sight * 0.4, px, py, sight);
    g.addColorStop(0, 'rgba(178, 174, 166, 0)');
    g.addColorStop(1, 'rgba(178, 174, 166, 0.97)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Driven ash, thick, across everything.
    for (let i = 0; i < 90; i++) {
      const y = (hash(i + 500) * H + Math.sin(t + i) * 4) | 0;
      const x = ((hash(i + 600) * (W + 80) + t * (200 + hash(i + 700) * 140)) % (W + 80)) - 40;
      ctx.fillStyle = `rgba(214, 210, 202, ${0.3 + hash(i + 710) * 0.3})`;
      ctx.fillRect(Math.round(x), y, 6 + Math.round(hash(i + 800) * 10), 1);
    }
    // The far light, steady through it: the one thing to walk to.
    const [gx, gy] = this.data.whiteout.glow ?? [0, 0];
    const lx = gx * T + T / 2 - cam.x;
    const ly = gy * T - cam.y;
    const pulse = 0.75 + 0.25 * Math.sin(t * 1.7);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 46);
    lg.addColorStop(0, `rgba(255, 200, 120, ${0.55 * pulse})`);
    lg.addColorStop(0.35, `rgba(255, 150, 70, ${0.22 * pulse})`);
    lg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 46, ly - 46, 92, 92);
    ctx.restore();
    // The markers show through.
    for (const m of this.markers) {
      if (m.hidden) continue;
      ctx.save();
      ctx.globalAlpha = 0.85;
      m.draw(ctx, cam);
      // Anyone standing in front of it goes back over the top (or the post is drawn through the hero).
      for (const who of [...(this.scene.followers ?? []), p]) {
        if (!(who.sortY > m.sortY) || Math.abs(who.x - (m.x + m.width / 2)) > 14 || who.y < m.y || who.y > m.y + T + 22) continue;
        who.draw(ctx, cam);
      }
      ctx.restore();
    }
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(230, 226, 218, ${0.5 * this.flash})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

// A room on the downs gets this (anywhere else, nothing).
export function makeDowns(scene) {
  const data = scene.roomData;
  if (data.tileLook === 'downs' || data.duneSteps || data.wind || data.whiteout || data.scour || data.runs) return new Downs(scene);
  return null;
}
