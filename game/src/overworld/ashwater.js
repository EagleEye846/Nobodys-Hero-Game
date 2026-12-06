import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile } from '../engine/textLoader.js';
import { inParty, memberHp, setMemberHp, memberMaxHp } from '../characters/party.js';
import { heroHp, setHeroHp, heroMaxHp } from '../characters/progress.js';
import { SLURRY_HI, SLURRY_SKIN } from './ashwaterTiles.js';
import { WillowFall } from './willowFall.js';

// THE ASHWATER (chapter 6, area 6): the grey river. (draft, 24 November 2026)
// Rooms `rv_*` (drawn by ashwaterTiles.js). Four things live here, each switched on by a field on the room:
//
// THE SAIL RAFT (`raft` on a room). Mother Lugg's ferries: a flat raft of planks with a patched sail. It is
// two tiles by two and floats on the slurry (`~`). Face it from the bank and press Z to step aboard, all of
// you. On board, the arrow keys turn you (they don't walk) and Z has Ves fill the sail with a gust: the raft
// runs the way you face until something stops it (a bank, a rock, a post: anything that isn't slurry). With
// the raft stopped against a bank, press the way of the bank to step off.
//   raft: { home: [[x, y], ...],                where it lies when you come in (its top-left tile): of a room's
//                                               landings, the one nearest where you came in
//           flows: [ '....<<<<....', ... ],     the current, a letter a tile, the size of `tiles`:
//                                               > < ^ v. A raft left in a current drifts with it till
//                                               something stops it or it reaches slack water. Gusting
//                                               against a current gets you nowhere; gusting across it,
//                                               you're carried a tile downstream for every tile across.
//           rapid: true,                        the current is the gorge's: fast, and running into a rock
//                                               in it is a crash (back to the last `checkpoints` you passed,
//                                               or home). Up and down steer, on the way down (Ves gusts that side).
//           checkpoints: [[x, y], ...],
//           doors: [{ x, y, w, h, to, spawn }], sailing into one takes you through, on foot, to `spawn`
//           first: 'section',                   said the first time you step aboard (once ever)
//           arrive: { box: [x0, y0, x1, y1], say: 'section' } }  said once ever when the raft first gets there
//   A haul post (a prop with `raftHome: true`): Z on it and you haul the raft back to its landing on its line.
//   Anyone in the room's `npcs` who gets within a tile and a half of you on the raft starts a fight there and
//   then (a slurry pike coming up out of the river at you).
//
// THE SURGE (`surge: { every, warn, lasts, lag, lagY }` on a room). The river "breathes": every `every` seconds it
// swells up over the stepping stones (`-`) for `lasts` seconds, after `warn` seconds of rising. The swell moves
// along the river: a stone `lag` seconds later for every tile further east (and `lagY` for every tile further south). Caught on a stone when it comes
// over, you're washed back to the last dry ground you stood on. A jump doesn't count while you're in the air.
//
// THE CROSS-WIND (`crosswind: { every, warn, lasts, box: [x0, y0, x1, y1] }` on a room). Down the gorge comes a
// wind in bursts, from the north. In a hard burst, out in the open inside `box`, it shoves you south; with a
// parapet or a pier (any solid tile, or a prop with `shelter: true`) just north of you, you're in its lee and it
// can't. Shoved at the broken edge (a `/` just south of you), you're thrown off balance and stagger back to the
// last shelter you stood in.
//   (draft, 30 Nov 2026) Two opt-in knobs, only where a room asks (every other cross-wind is as it was):
//   `safe: [[x0, y0, x1, y1], ...]`: a stagger takes you back to the last of these boxes you stood in (the sound
//   spans), not just the last parapet stub, so a fall costs you the whole broken span; the stubs still shelter you.
//   `hurt: 0.06`: a stagger costs whoever you're steering that share of their max HP (never below 1).
//
// THE FALLEN WILLOW (`trunk: { lever, tiles: [[x, y], ...], from: [x, y] }` on a room). A great dead willow
// leans over the water; its foot is a `burns: '<lever>'` prop (embers.js). Burnt through, the lever goes on and
// it comes down across the river: the tiles listed become a bridge, for good. The standing willow is any prop
// with `willow: true` (hidden once it's down). (draft, 28 Nov 2026) It doesn't just appear: the willow burns at the
// foot, creaks, leans and crashes down, timed to the words, and lies there as the log (the felling, willowFall.js).
//
// Words: text/interactions/ashwater.txt (a room's own text file is looked in first).

const TEXT = 'interactions/ashwater.txt';
const SAIL_SPEED = 6;
const DRIFT_SPEED = 2.2;
const RAPID_SPEED = 6.5;
const STEER_SECONDS = 0.25;
const NEAR_FOE = T * 1.5;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const FLOW = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], v: [0, 1] };
const VES = 'vesper';
const BRAMBLE = 'bramble';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const tileOf = (b) => [Math.floor(b.x / T), Math.floor((b.y - 1) / T)];

export class Ashwater {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.time = 0;
    this.puffs = [];
    this.flash = 0;
    this.washes = 0;
    this.staggers = 0;
    this.crashes = 0;
    this.lastSaid = null;
    // The river's tiles, for the ripples.
    this.wet = [];
    this.room.tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '~') this.wet.push([tx, ty]); }));
    // --- The raft ---
    const r = this.data.raft ?? null;
    this.raftData = r;
    this.flows = r?.flows ?? null;
    this.homes = r ? (Array.isArray(r.home[0]) ? r.home : [r.home]) : [];
    const start = r ? this.homeNear(scene.player?.x ?? 0, scene.player?.y ?? 0) : null;
    this.raft = r ? { tx: start[0], ty: start[1], x: start[0] * T, y: start[1] * T, mode: null, dir: null, step: null, sail: 0, bob: 0, steer: null, steerAt: -1, checkpoint: null } : null;
    this.riding = false;
    this.gusts = 0;
    this.stops = 0;
    // Haul posts.
    this.hauls = [];
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (!prop) return;
      if (info.raftHome) { prop.raftHome = true; this.hauls.push(prop); }
      if (info.willow) prop.willow = true;
      if (info.shelter) prop.shelter = true;
    });
    // --- The surge ---
    this.surge = this.data.surge ?? null;
    this.lastDry = null;
    // --- The cross-wind ---
    this.wind = this.data.crosswind ?? null;
    this.lastShelter = null;
    this.wasHard = false;
    // --- The fallen willow ---
    this.trunk = this.data.trunk ?? null;
    this.trunkDown = this.trunk ? this.room.isLeverOn(this.trunk.lever) : false;
    this.trunkFall = this.trunkDown ? 1 : 0;
    this.willowProp = this.room.allProps.find((pr) => pr.willow) ?? null;
    this.footProp = this.trunk ? this.room.allProps.find((pr) => pr.burnLever === this.trunk.lever) ?? null : null;
    this.fell = null;
    if (this.trunkDown) this.layTrunk();
  }

  // (For the felling, willowFall.js.) A section said once ever, and its words.
  markSaid(section) {
    WORLD_STATE.ashwaterSaid ??= [];
    if (!WORLD_STATE.ashwaterSaid.includes(section)) WORLD_STATE.ashwaterSaid.push(section);
  }

  wordsOf(file, section) {
    return textSection(file, section);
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
    WORLD_STATE.ashwaterSaid ??= [];
    if (WORLD_STATE.ashwaterSaid.includes(section)) return false;
    WORLD_STATE.ashwaterSaid.push(section);
    this.say(section, who);
    return true;
  }

  // The landing nearest a point (pixels): where the raft lies when you come in, or comes back to on its line.
  homeNear(x, y) {
    let best = this.homes[0];
    for (const h of this.homes) if (Math.hypot(h[0] * T + T - x, h[1] * T + T - y) < Math.hypot(best[0] * T + T - x, best[1] * T + T - y)) best = h;
    return best;
  }

  // --- The raft: where it can go ---
  isSlurry(tx, ty) {
    return this.room.tileAt(tx, ty) === '~' && !this.room.bridged.has(`${tx},${ty}`);
  }

  fits(tx, ty) {
    return this.isSlurry(tx, ty) && this.isSlurry(tx + 1, ty) && this.isSlurry(tx, ty + 1) && this.isSlurry(tx + 1, ty + 1);
  }

  flowAt(tx, ty) {
    if (!this.flows) return null;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const c = this.flows[ty + dy]?.[tx + dx];
      if (FLOW[c]) return FLOW[c];
    }
    return null;
  }

  // The next tile the raft moves to from (tx, ty), or null: sailing `dir` (or drifting, dir null).
  nextFrom(tx, ty, dir, steer = null) {
    const flow = this.flowAt(tx, ty);
    if (dir) {
      const [dx, dy] = DIRS[dir];
      if (flow && flow[0] === -dx && flow[1] === -dy) return null;
      if (flow && (flow[0] !== dx || flow[1] !== dy) && this.fits(tx + dx + flow[0], ty + dy + flow[1]) && this.fits(tx + dx, ty + dy)) return [tx + dx + flow[0], ty + dy + flow[1]];
      return this.fits(tx + dx, ty + dy) ? [tx + dx, ty + dy] : null;
    }
    if (!flow) return null;
    if (steer) {
      const [sx, sy] = DIRS[steer];
      if (this.fits(tx + flow[0] + sx, ty + flow[1] + sy) && this.fits(tx + sx, ty + sy)) return [tx + flow[0] + sx, ty + flow[1] + sy];
    }
    return this.fits(tx + flow[0], ty + flow[1]) ? [tx + flow[0], ty + flow[1]] : null;
  }

  playerOnRaftSpot() {
    const r = this.raft;
    return { x: r.x + 16, y: r.y + 26 + Math.round(r.bob) };
  }

  bodiesOnRaft() {
    const scene = this.scene;
    return (scene.followers ?? []).filter((f) => !f.hidden && !scene.isSplitOff?.(f.id));
  }

  // Everybody stands where they stand on the deck.
  seat() {
    const r = this.raft;
    const p = this.scene.player;
    const spot = this.playerOnRaftSpot();
    p.x = spot.x;
    p.y = spot.y;
    p.moving = false;
    p.ground = 0;
    const seats = { [VES]: [6, 17], [BRAMBLE]: [26, 17] };
    let k = 0;
    for (const f of this.bodiesOnRaft()) {
      const [sx, sy] = seats[f.id] ?? [8 + 16 * (k++ % 2), 17];
      f.x = r.x + sx;
      f.y = r.y + sy + Math.round(r.bob);
      f.walking = false;
      f.trail = [{ x: f.x, y: f.y, ground: 0 }];
      if (this.raft.dir === 'left') f.facing = -1;
      else if (this.raft.dir === 'right') f.facing = 1;
    }
  }

  // Facing the raft from the bank.
  facingRaft() {
    const r = this.raft;
    if (!r || this.riding || r.mode) return false;
    const p = this.scene.player;
    if (p.isAirborne || p.ground > 0) return false;
    // (Standing at the edge of a landing you're a few pixels short of the water: that's close enough.)
    const m = 7;
    return p.interactionPoints().some(([x, y]) => x >= r.x - m && x < r.x + 2 * T + m && y >= r.y - m && y < r.y + 2 * T + m);
  }

  board() {
    const scene = this.scene;
    if (scene.isSplitOff?.(VES) || scene.isSplitOff?.(BRAMBLE)) {
      sfx('error');
      return this.say('raft_together');
    }
    this.riding = true;
    this.raft.dir = scene.player.facing;
    sfx('stepPlanks');
    this.seat();
    this.lastSaid = 'board';
    if (this.raftData.first) this.sayOnce(this.raftData.first);
  }

  // Off onto the bank the way you're pressing, if it's land.
  disembark(dir) {
    const r = this.raft;
    const scene = this.scene;
    const p = scene.player;
    const [dx, dy] = DIRS[dir];
    const spots = dx ? [[dx > 0 ? r.tx + 2 : r.tx - 1, r.ty + 1], [dx > 0 ? r.tx + 2 : r.tx - 1, r.ty]] : [[r.tx, dy > 0 ? r.ty + 2 : r.ty - 1], [r.tx + 1, dy > 0 ? r.ty + 2 : r.ty - 1]];
    for (const [tx, ty] of spots) {
      const x = tx * T + T / 2;
      const y = (ty + 1) * T - 1;
      if (this.room.isSolidTile(tx, ty) || this.room.raiseAt(tx, ty) > 0 || p.collidesAt(this.room, x, y)) continue;
      if ((scene.npcs ?? []).some((n) => Math.hypot(n.x - x, n.y - y) < 20)) continue;
      p.x = x;
      p.y = y;
      p.facing = dir;
      p.moving = false;
      this.riding = false;
      scene.unstick?.();
      for (const f of scene.followers ?? []) if (!scene.isSplitOff?.(f.id)) f.warpTo(p.x, p.y);
      for (const npc of scene.npcs ?? []) if (Math.hypot(npc.x - p.x, npc.y - p.y) < 70) npc.startCooldown?.();
      sfx('stepPlanks');
      this.lastSaid = 'ashore';
      return true;
    }
    return false;
  }

  // Z on board: Ves fills the sail.
  gust() {
    const scene = this.scene;
    const r = this.raft;
    if (!inParty(VES)) return this.say('raft_no_ves');
    const dir = scene.player.facing;
    this.gusts++;
    r.sail = 1;
    sfx('whoosh');
    const ves = (scene.followers ?? []).find((f) => f.id === VES && !f.hidden);
    if (ves) {
      ves.animation = { name: 'ves_shield', start: performance.now() / 1000, speed: 0.07 };
      setTimeout(() => { if (ves.animation?.name === 'ves_shield') ves.animation = null; }, 560);
    }
    for (let i = 0; i < 6; i++) this.puffs.push({ x: r.x + 16 - DIRS[dir][0] * 18 + (hash(i + this.time) - 0.5) * 10, y: r.y + 10 + (hash(i * 3 + this.time) - 0.5) * 10, vx: DIRS[dir][0] * 60, vy: DIRS[dir][1] * 60, t: 0, life: 0.4, spark: false, grey: true });
    // Rapids: a gust across steers.
    if (r.mode === 'drift' && this.raftData.rapid) {
      const flow = this.flowAt(r.tx, r.ty);
      if (flow && DIRS[dir][0] !== flow[0] && DIRS[dir][1] !== flow[1]) { r.steer = dir; r.steerAt = this.time; }
      return;
    }
    if (r.mode) return;
    const next = this.nextFrom(r.tx, r.ty, dir);
    if (!next) {
      // Against the current, or straight into the bank: the sail fills, and nothing.
      const flow = this.flowAt(r.tx, r.ty);
      if (flow && flow[0] === -DIRS[dir][0] && flow[1] === -DIRS[dir][1]) { this.sayOnce('raft_against'); this.startDrift(); }
      else sfx('bump');
      return;
    }
    r.mode = 'sail';
    r.dir = dir;
    this.beginStep(next);
  }

  beginStep(to) {
    const r = this.raft;
    r.step = { fx: r.tx, fy: r.ty, tx: to[0], ty: to[1], k: 0 };
  }

  startDrift() {
    const r = this.raft;
    const next = this.nextFrom(r.tx, r.ty, null, this.steerNow());
    if (!next) { this.stop(); return; }
    r.mode = 'drift';
    this.beginStep(next);
  }

  steerNow() {
    const r = this.raft;
    return r.steer && this.time - r.steerAt < STEER_SECONDS + 0.4 ? r.steer : null;
  }

  stop(bumped = false) {
    const r = this.raft;
    r.mode = null;
    r.step = null;
    r.steer = null;
    this.stops++;
    if (bumped) { sfx('bump'); this.scene.shakeCamera(1, 0.15); }
    else sfx('creak');
  }

  // Into a rock in the rapids: a crash, and you're put back.
  crash() {
    const r = this.raft;
    this.crashes++;
    sfx('splash');
    sfx('hit');
    this.scene.shakeCamera(3, 0.35);
    this.flash = 1;
    for (let i = 0; i < 16; i++) this.puffs.push({ x: r.x + 16 + (hash(i) - 0.5) * 30, y: r.y + 14, vx: (hash(i * 3) - 0.5) * 80, vy: -30 - hash(i * 7) * 40, t: 0, life: 0.7, spray: true });
    const back = r.checkpoint ?? this.homes[0];
    r.tx = back[0];
    r.ty = back[1];
    r.x = r.tx * T;
    r.y = r.ty * T;
    r.mode = null;
    r.step = null;
    r.steer = null;
    if (!this.sayOnce('rapids_crash')) if (this.crashes % 3 === 0) this.say('rapids_crash_again');
  }

  // Home again on the line.
  haul(prop) {
    const r = this.raft;
    if (!r) return;
    if (this.riding) return;
    const [hx, hy] = this.homeNear(prop.x + T / 2, prop.y + T);
    if (r.tx === hx && r.ty === hy) return this.say(prop.text ? `${prop.text}_home` : 'haul_home');
    r.tx = hx;
    r.ty = hy;
    r.x = hx * T;
    r.y = hy * T;
    r.mode = null;
    r.step = null;
    sfx('creak');
    this.say(prop.text ? `${prop.text}_haul` : 'haul');
  }

  handles(prop) {
    return Boolean(prop?.raftHome && this.raft);
  }

  use(prop) {
    if (prop.raftHome) this.haul(prop);
  }

  updateRaft(dt, input) {
    const r = this.raft;
    const scene = this.scene;
    r.bob = Math.sin(this.time * 2.4) * 0.8;
    // In the rapids, up and down steer (Ves gusting that side) for as long as you hold them: read before the
    // raft moves on, so what you're holding as it reaches a tile is where it goes from there.
    if (this.riding && r.mode === 'drift' && this.raftData.rapid && input) {
      const way = input.isDown('up') ? 'up' : input.isDown('down') ? 'down' : null;
      if (way) { r.steer = way; r.steerAt = this.time; r.sail = Math.max(r.sail, 0.7); if (input.wasPressed(way)) sfx('whoosh'); }
    }
    r.sail = Math.max(0, r.sail - dt * 1.4);
    // Moving.
    if (r.step) {
      const speed = r.mode === 'sail' ? SAIL_SPEED : this.raftData.rapid ? RAPID_SPEED : DRIFT_SPEED;
      r.step.k += dt * speed;
      const k = Math.min(1, r.step.k);
      r.x = (r.step.fx + (r.step.tx - r.step.fx) * k) * T;
      r.y = (r.step.fy + (r.step.ty - r.step.fy) * k) * T;
      if (k >= 1) {
        r.tx = r.step.tx;
        r.ty = r.step.ty;
        r.step = null;
        // A checkpoint passed.
        for (const cp of this.raftData.checkpoints ?? []) if (Math.abs(cp[0] - r.tx) <= 1 && Math.abs(cp[1] - r.ty) <= 1) r.checkpoint = cp;
        // A door on the water.
        const door = (this.raftData.doors ?? []).find((d) => r.tx + 1 >= d.x && r.tx <= d.x + (d.w ?? 1) - 1 && r.ty + 1 >= d.y && r.ty <= d.y + (d.h ?? 1) - 1);
        if (door && this.riding) return this.passDoor(door);
        // Somewhere worth a word, the first time.
        const arrive = this.raftData.arrive;
        if (arrive && this.riding && r.tx >= arrive.box[0] && r.tx <= arrive.box[2] && r.ty >= arrive.box[1] && r.ty <= arrive.box[3]) this.sayOnce(arrive.say);
        // In the rapids, the river has you: you go where it goes.
        if (this.raftData.rapid && this.flowAt(r.tx, r.ty)) r.mode = 'drift';
        let next = r.mode === 'sail' ? this.nextFrom(r.tx, r.ty, r.dir) : this.nextFrom(r.tx, r.ty, null, this.steerNow());
        if (r.mode === 'drift' && this.steerNow()) r.steer = null;
        if (next) this.beginStep(next);
        else if (r.mode === 'sail' && this.flowAt(r.tx, r.ty)) {
          next = this.nextFrom(r.tx, r.ty, null);
          if (next) { r.mode = 'drift'; this.beginStep(next); } else this.stop(true);
        } else if (r.mode === 'drift' && this.raftData.rapid && this.flowAt(r.tx, r.ty)) this.crash();
        else this.stop(r.mode === 'sail');
      }
    }
    if (!this.riding) return false;
    this.seat();
    // Something in the water (or on the bank) at you.
    const p = scene.player;
    const foe = (scene.npcs ?? []).find((n) => (n.cooldown ?? 0) <= 0 && Math.hypot(n.x - p.x, n.y - p.y) < (n.lurking ? Math.max(NEAR_FOE, n.springDistance ?? 0) : NEAR_FOE));
    if (foe && !scene.battleFlash) {
      r.mode = null;
      r.step = null;
      r.x = r.tx * T;
      r.y = r.ty * T;
      this.seat();
      this.lastSaid = 'ambush';
      scene.caughtBy(foe);
      return false;
    }
    if (scene.battleFlash) return false;
    if (scene.textbox.isOpen) {
      scene.textbox.update(dt, input);
      scene.followCamera(this.playerOnRaftSpot());
      return true;
    }
    // The arrow keys turn you; the way of a bank steps you off (when the raft's still).
    for (const dir of ['up', 'down', 'left', 'right']) {
      if (!input.wasPressed(dir) && !(input.isDown(dir) && !r.mode)) continue;
      p.facing = dir;
      if (!r.mode && input.wasPressed(dir) && this.disembark(dir)) return true;
      if (!r.mode && input.isDown(dir)) {
        this.holdFor = (this.holdDir === dir ? this.holdFor ?? 0 : 0) + dt;
        this.holdDir = dir;
        if (this.holdFor > 0.18 && this.disembark(dir)) return true;
      }
    }
    if (!['up', 'down', 'left', 'right'].some((d) => input.isDown(d))) this.holdDir = null;
    if (input.wasPressed('confirm')) this.gust();
    scene.followCamera(this.playerOnRaftSpot());
    return true;
  }

  passDoor(door) {
    const scene = this.scene;
    this.riding = false;
    this.raft.mode = null;
    this.raft.step = null;
    scene.doorway = { door, t: 0 };
    sfx('door');
  }

  // --- The surge ---
  surgeState(tx, ty = 0) {
    const s = this.surge;
    if (!s) return 'low';
    const every = s.every ?? 5.5;
    const lasts = s.lasts ?? 1.4;
    const warn = s.warn ?? 1.2;
    const t = (((this.time - tx * (s.lag ?? 0) - ty * (s.lagY ?? 0)) % every) + every) % every;
    if (t >= every - lasts) return 'over';
    if (t >= every - lasts - warn) return 'rising';
    return 'low';
  }

  updateSurge() {
    const scene = this.scene;
    const p = scene.player;
    if (scene.cutscene) return;
    const [tx, ty] = tileOf(p);
    const onStone = this.room.tileAt(tx, ty) === '-';
    if (!onStone) {
      if (!p.isAirborne && !this.room.isSolidTile(tx, ty)) this.lastDry = { x: tx, y: ty };
      return;
    }
    if (p.isAirborne || this.surgeState(tx, ty) !== 'over') return;
    this.washBack();
  }

  washBack() {
    const scene = this.scene;
    const p = scene.player;
    this.washes++;
    this.flash = 0.8;
    sfx('splash');
    for (let i = 0; i < 12; i++) this.puffs.push({ x: p.x + (hash(i + this.time) - 0.5) * 12, y: p.y - 3, vx: (hash(i * 3 + this.time) - 0.5) * 50, vy: -20 - hash(i * 7) * 30, t: 0, life: 0.6, spray: true });
    const back = this.lastDry ?? { x: Math.floor((scene.arrival?.x ?? 1)), y: Math.floor((scene.arrival?.y ?? 1)) };
    p.x = back.x * T + T / 2;
    p.y = (back.y + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    p.ground = this.room.raiseAt(back.x, back.y) ?? 0;
    scene.unstick?.();
    for (const f of scene.followers ?? []) if (!scene.isSplitOff?.(f.id)) f.warpTo(p.x, p.y, p.ground);
    // (draft, 29 Nov 2026, P2) `surge: { douses: true }`: the swell puts out the ember Bramble is carrying (embers.js).
    if (this.surge.douses && scene.embers?.carrying) {
      const br = scene.embers.bramble();
      if (br) scene.embers.goOut(br);
    }
    if (!this.sayOnce(this.surge.first ?? 'surge_wash')) if (this.washes % 4 === 0) this.say('surge_wash_again');
  }

  // --- The cross-wind ---
  windNow() {
    const w = this.wind;
    if (!w) return 0;
    const every = w.every ?? 4.2;
    const warn = w.warn ?? 1.2;
    const lasts = w.lasts ?? 1.1;
    const t = this.time % every;
    const start = every - warn - lasts;
    if (t < start) return 0.08;
    if (t < start + warn) return 0.08 + 0.5 * ((t - start) / warn);
    return t - start - warn < lasts ? 1 : 0.08;
  }

  sheltered(tx, ty) {
    if (this.room.isSolidTile(tx, ty - 1) && this.room.tileAt(tx, ty - 1) !== '/') return true;
    return this.room.props.some((pr) => pr.shelter && !pr.hidden && Math.floor(pr.x / T) <= tx && tx < Math.floor(pr.x / T) + Math.max(1, Math.round((pr.width ?? T) / T)) && Math.floor((pr.y + (pr.height ?? T) - 1) / T) === ty - 1);
  }

  updateWind(dt) {
    const w = this.wind;
    const scene = this.scene;
    const p = scene.player;
    if (scene.cutscene || p.isAirborne) { this.wasHard = false; return; }
    const [tx, ty] = tileOf(p);
    const [x0, y0, x1, y1] = w.box;
    const inside = tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1;
    const lee = this.sheltered(tx, ty);
    // (draft, 30 Nov 2026) `safe` boxes: only those (or anywhere out of the wind) count as where you go back to.
    const safe = w.safe ? w.safe.some(([a, b, c, d]) => tx >= a && tx <= c && ty >= b && ty <= d) : lee;
    if (safe || !inside) this.lastShelter = { x: tx, y: ty };
    const hard = this.windNow() >= 1;
    if (hard && !this.wasHard) sfx('headwind');
    this.wasHard = hard;
    if (!hard || !inside || lee) return;
    // Shoved south.
    if (this.room.tileAt(tx, ty + 1) === '/') return this.stagger();
    const ny = p.y + 34 * dt;
    if (!p.collidesAt(this.room, p.x, ny)) p.y = ny;
  }

  stagger() {
    const scene = this.scene;
    const p = scene.player;
    this.staggers++;
    this.flash = 0.6;
    sfx('bump');
    scene.shakeCamera(2, 0.25);
    const back = this.lastShelter ?? { x: Math.floor(p.x / T), y: Math.floor((p.y - 1) / T) - 1 };
    p.x = back.x * T + T / 2;
    p.y = (back.y + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    scene.unstick?.();
    for (const f of scene.followers ?? []) if (!scene.isSplitOff?.(f.id)) f.warpTo(p.x, p.y);
    // (draft, 30 Nov 2026) `hurt`: the fall knocks some HP off (only where the room asks for it).
    if (this.wind.hurt) {
      const id = p.skin === VES || p.skin === BRAMBLE ? p.skin : 'hero';
      const before = id === 'hero' ? heroHp() : memberHp(id);
      if (id === 'hero') setHeroHp(Math.max(1, before - Math.ceil(heroMaxHp() * this.wind.hurt)));
      else setMemberHp(id, Math.max(1, before - Math.ceil(memberMaxHp(id) * this.wind.hurt)));
      scene.showHurt?.([{ id, n: before - (id === 'hero' ? heroHp() : memberHp(id)) }], 'wind');
    }
    if (!this.sayOnce(this.wind.first ?? 'wind_stagger')) if (this.staggers % 4 === 0) this.say('wind_stagger_again');
  }

  // --- The fallen willow ---
  // The bridge across (for good), and the standing tree gone (`tree: false`: it's still falling, willowFall.js).
  layTrunk(tree = true) {
    for (const [tx, ty] of this.trunk.tiles) this.room.bridged.add(`${tx},${ty}`);
    if (tree) for (const pr of this.room.allProps) if (pr.willow) { pr.hidden = true; pr.walkable = true; }
  }

  updateTrunk(dt) {
    const section = this.trunk.said ?? 'willow_down';
    // The fire's caught in the foot (or the lever's gone on some other way): the felling starts.
    const caught = this.footProp?.burning != null || this.room.isLeverOn(this.trunk.lever);
    if (!this.trunkDown && !this.fell && caught && this.willowProp) {
      this.fell = new WillowFall(this, this.willowProp, [this.fileFor(section), section]);
      this.trunkFall = 0;
    }
    if (!this.trunkDown && this.room.isLeverOn(this.trunk.lever)) {
      this.trunkDown = true;
      // Bridged from now on; the tree stays standing till it has fallen.
      this.layTrunk(!this.fell);
      if (!this.fell) {
        this.trunkFall = 1;
        this.sayOnce(section);
      }
    }
    if (this.fell) {
      const over = this.fell.update(dt);
      this.trunkFall = this.fell.logAlpha;
      if (over) {
        this.layTrunk();
        this.trunkFall = 1;
        this.fallen = this.fell;
        this.fell = null;
      }
    }
    // The last of the spray and ash settling after it's down.
    if (this.fallen) {
      this.fallen.update(dt);
      if (!this.fallen.bits.length) this.fallen = null;
    }
  }

  // --- Each frame. True while the raft has you (the scene does nothing else then). ---
  update(dt, input) {
    this.flash = Math.max(0, this.flash - dt * 2.5);
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.spray) p.vy += 120 * dt; }
    this.puffs = this.puffs.filter((p) => p.t < p.life);
    const scene = this.scene;
    if (scene.cutscene && !this.riding) return false;
    this.time += dt;
    if (this.trunk) this.updateTrunk(dt);
    // (draft, 28 Nov 2026) Everyone stands and watches while the willow comes down (the words keep their own box).
    if (this.fell && !scene.textbox?.isOpen) return true;
    if (this.raft) {
      if (!this.riding && !scene.textbox.isOpen && !scene.cutscene && !scene.battleFlash && input?.wasPressed?.('confirm') && this.facingRaft()) {
        this.board();
        return true;
      }
      if (this.updateRaft(dt, input)) return true;
    }
    if (scene.textbox?.isOpen) return false;
    if (this.surge) this.updateSurge();
    if (this.wind) this.updateWind(dt);
    return false;
  }

  // For the play harness (tools/preview.html).
  describe() {
    const r = this.raft;
    const bits = [];
    if (r) bits.push(`raft ${r.tx},${r.ty}${r.mode ? `(${r.mode})` : ''}${this.riding ? ' RIDING' : ''} gusts ${this.gusts} crashes ${this.crashes}`);
    if (this.surge) bits.push(`washes ${this.washes}`);
    if (this.wind) bits.push(`wind ${this.windNow().toFixed(2)} staggers ${this.staggers}`);
    if (this.trunk) bits.push(`willow ${this.trunkDown ? 'down' : 'standing'}${this.fell ? ` (felling: ${this.fell.phase})` : ''}`);
    if (this.lastSaid) bits.push(`said ${this.lastSaid}`);
    return `ashwater ${bits.join(' | ')}`;
  }

  // --- Drawing ---
  // The slurry moving: slow skins drifting west (or the way the current runs), white water in the rapids,
  // the swell coming up over the stepping stones, and the raft (under everyone standing on it).
  drawFloor(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    for (const [tx, ty] of this.wet) {
      const x = tx * T - cam.x;
      const y = ty * T - cam.y;
      if (x < -T || y < -T || x > W || y > H) continue;
      const c = this.flows?.[ty]?.[tx];
      const flow = FLOW[c] ?? [1, 0];
      const fast = FLOW[c] ? (this.raftData?.rapid ? 70 : 26) : 7;
      for (let i = 0; i < (FLOW[c] ? 3 : 2); i++) {
        const k = hash(tx * 7 + ty * 13 + i);
        const along = (((k * 16 + t * fast) % 16) + 16) % 16;
        const across = Math.floor(hash(tx * 3 + ty * 5 + i * 11) * 14) + 1;
        const sx = flow[0] ? x + (flow[0] > 0 ? along : 15 - along) : x + across;
        const sy = flow[0] ? y + across : y + (flow[1] > 0 ? along : 15 - along);
        const len = FLOW[c] ? (this.raftData?.rapid ? 4 : 3) : 2;
        ctx.fillStyle = this.raftData?.rapid && FLOW[c] ? (i === 0 ? '#c9c5bd' : '#a6a29b') : i === 0 ? SLURRY_SKIN : SLURRY_HI;
        if (flow[0]) ctx.fillRect(Math.round(sx), Math.round(sy), len, 1);
        else ctx.fillRect(Math.round(sx), Math.round(sy), 1, len);
      }
    }
    // The swell over the stepping stones.
    if (this.surge) {
      this.room.tiles.forEach((row, ty) => [...row].forEach((ch, tx) => {
        if (ch !== '-') return;
        const x = tx * T - cam.x;
        const y = ty * T - cam.y;
        if (x < -T || y < -T || x > W || y > H) return;
        const state = this.surgeState(tx, ty);
        if (state === 'low') return;
        if (state === 'rising') {
          // The slurry licking up round the rim.
          ctx.fillStyle = 'rgba(118, 113, 106, 0.55)';
          const lick = Math.round(2 + Math.sin(t * 9 + tx) * 1.5);
          ctx.fillRect(x + 1, y + 1, 14, lick);
          ctx.fillRect(x + 1, y + 15 - lick, 14, lick);
          return;
        }
        ctx.fillStyle = 'rgba(85, 81, 75, 0.92)';
        ctx.fillRect(x, y, T, T);
        ctx.fillStyle = '#8a857d';
        for (let i = 0; i < 4; i++) ctx.fillRect(x + Math.floor(hash(tx + i) * 12), y + 2 + i * 4 + Math.round(Math.sin(t * 6 + i) * 1), 4, 1);
      }));
    }
    // The fallen willow, across the water (and while it falls, the crown's shadow coming down on it).
    if (this.fell) this.fell.drawFloor(ctx, cam);
    if (this.trunk && this.trunkDown && this.trunkFall > 0.01) this.drawTrunk(ctx, cam);
    if (this.raft) this.drawRaft(ctx, cam);
  }

  drawTrunk(ctx, cam) {
    const tiles = this.trunk.tiles;
    const xs = tiles.map((p) => p[0]);
    const ys = tiles.map((p) => p[1]);
    const x0 = Math.min(...xs) * T - cam.x;
    const x1 = (Math.max(...xs) + 1) * T - cam.x;
    const y0 = Math.min(...ys) * T - cam.y;
    const y1 = (Math.max(...ys) + 1) * T - cam.y;
    const along = x1 - x0 >= y1 - y0;
    const k = this.trunkFall;
    ctx.save();
    if (k < 1) ctx.globalAlpha = Math.max(0, k);
    if (along) {
      const cy = Math.round((y0 + y1) / 2);
      ctx.fillStyle = '#1e1816';
      ctx.fillRect(x0 - 2, cy - 6, x1 - x0 + 4, 13);
      ctx.fillStyle = '#2e2622';
      ctx.fillRect(x0 - 1, cy - 5, x1 - x0 + 2, 11);
      ctx.fillStyle = '#45382f';
      for (let x = x0; x < x1; x += 5) ctx.fillRect(x, cy - 5 + (x % 3), 3, 1);
      ctx.fillStyle = '#8b8782';
      for (let x = x0; x < x1; x += 2) if (hash(x) < 0.6) ctx.fillRect(x, cy - 5, 2, 1);
      ctx.fillStyle = '#0e0c0b';
      ctx.fillRect(x0 - 1, cy + 5, x1 - x0 + 2, 1);
    } else {
      const cx = Math.round((x0 + x1) / 2);
      ctx.fillStyle = '#1e1816';
      ctx.fillRect(cx - 7, y0 - 2, 14, y1 - y0 + 4);
      ctx.fillStyle = '#2e2622';
      ctx.fillRect(cx - 6, y0 - 1, 12, y1 - y0 + 2);
      ctx.fillStyle = '#45382f';
      for (let y = y0; y < y1; y += 5) ctx.fillRect(cx - 5 + (y % 4), y, 1, 3);
      ctx.fillStyle = '#8b8782';
      for (let y = y0; y < y1; y += 2) if (hash(y) < 0.6) ctx.fillRect(cx - 6, y, 1, 2);
    }
    ctx.restore();
  }

  drawRaft(ctx, cam) {
    const r = this.raft;
    const x = Math.round(r.x - cam.x);
    const y = Math.round(r.y - cam.y + r.bob);
    if (x < -40 || y < -50 || x > W + 10 || y > H + 10) return;
    // The wake behind it when it moves.
    if (r.step) {
      const [dx, dy] = [r.step.tx - r.step.fx, r.step.ty - r.step.fy];
      ctx.fillStyle = 'rgba(201, 197, 189, 0.45)';
      for (let i = 0; i < 5; i++) {
        const back = 4 + i * 4;
        ctx.fillRect(x + 16 - dx * (18 + back) + (dy ? (i % 2 ? -10 : 8) : 0), y + 18 - dy * (14 + back) + (dx ? (i % 2 ? -6 : 8) : 0), dx ? 4 : 2, dx ? 1 : 3);
      }
    }
    // The water line, dark round the deck.
    ctx.fillStyle = 'rgba(40, 37, 34, 0.55)';
    ctx.fillRect(x + 1, y + 26, 30, 3);
    // The deck: seven planks running across, lashed at both ends.
    const PL = ['#4e4033', '#4a3c30', '#54452f', '#47392d'];
    ctx.fillStyle = '#1e1816';
    ctx.fillRect(x + 1, y + 6, 30, 22);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = PL[i % PL.length];
      ctx.fillRect(x + 2, y + 7 + i * 3, 28, 2);
      ctx.fillStyle = '#6a5844';
      ctx.fillRect(x + 2 + (i * 5) % 7, y + 7 + i * 3, 9, 1);
    }
    ctx.fillStyle = '#8c7656';
    for (const lx of [4, 27]) for (let i = 0; i < 7; i++) ctx.fillRect(x + lx, y + 7 + i * 3, 1, 2);
    // Ash in the cracks, a coil of rope, a pole.
    ctx.fillStyle = '#8b8782';
    ctx.fillRect(x + 9, y + 12, 3, 1);
    ctx.fillRect(x + 20, y + 21, 4, 1);
    ctx.fillStyle = '#806a50';
    ctx.fillRect(x + 23, y + 8, 4, 2);
    ctx.fillRect(x + 22, y + 9, 1, 1);
    ctx.fillStyle = '#64503c';
    ctx.fillRect(x + 2, y + 25, 26, 1);
    // The mast, at the back in the middle, and the patched sail on its yard.
    const fill = r.sail;
    const mx = x + 15;
    ctx.fillStyle = '#2a201a';
    ctx.fillRect(mx, y - 18, 2, 27);
    ctx.fillStyle = '#45362a';
    ctx.fillRect(mx - 10, y - 17, 22, 2);
    const way = r.dir === 'left' ? -1 : r.dir === 'right' ? 1 : 0;
    const belly = Math.round(fill * 3 + Math.sin(this.time * 3) * 0.6);
    const SAIL = ['#9a8e78', '#a89c84', '#8c806c'];
    for (let row = 0; row < 15; row++) {
      const bow = Math.round(Math.sin((row / 14) * Math.PI) * belly) * (way || 1);
      ctx.fillStyle = SAIL[(row >> 2) % 3];
      ctx.fillRect(mx - 9 + bow, y - 15 + row, 20, 1);
    }
    // Patches: a square of old blue, a square of red, stitching.
    ctx.fillStyle = '#4a5a6a';
    ctx.fillRect(mx - 6 + Math.round(belly * 0.6) * (way || 1), y - 12, 5, 4);
    ctx.fillStyle = '#7a3a2a';
    ctx.fillRect(mx + 4 + Math.round(belly * 0.6) * (way || 1), y - 6, 4, 4);
    ctx.fillStyle = '#5e5650';
    for (let i = 0; i < 5; i++) ctx.fillRect(mx - 7 + i * 4 + Math.round(belly * 0.6) * (way || 1), y - 8, 2, 1);
    ctx.fillStyle = '#1a1614';
    ctx.fillRect(mx - 9, y + 0, 20, 1);
  }

  drawGlow(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    // The cross-wind: grey streaks across the viaduct, thick when it's hard.
    if (this.wind) {
      const wind = this.windNow();
      const [x0, y0, x1, y1] = this.wind.box;
      const n = Math.round(8 + 50 * wind);
      for (let i = 0; i < n; i++) {
        const span = (y1 - y0 + 8) * T;
        const wy = (y0 - 4) * T + ((hash(i * 7) * span + t * (150 + hash(i) * 110) * (0.4 + wind)) % span);
        const wx = (x0 - 2) * T + hash(i * 3) * (x1 - x0 + 4) * T;
        const sx = wx - cam.x + Math.sin(t * 3 + i) * 3;
        const sy = wy - cam.y;
        if (sx < -10 || sx > W + 10 || sy < -20 || sy > H + 20) continue;
        ctx.fillStyle = `rgba(190, 186, 178, ${0.12 + 0.4 * wind})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 1, Math.round(3 + 9 * wind));
      }
    }
    // The willow's fire, and what it throws up coming down (willowFall.js).
    (this.fell ?? this.fallen)?.drawGlow(ctx, cam);
    // Spray, ash puffed off the sail, splashes.
    for (const p of this.puffs) {
      const a = 1 - p.t / p.life;
      ctx.fillStyle = p.spray ? `rgba(201, 197, 189, ${0.8 * a})` : `rgba(166, 162, 155, ${0.5 * a})`;
      const s = p.spray ? 2 : 2 + Math.round(p.t * 4);
      ctx.fillRect(Math.round(p.x - cam.x), Math.round(p.y - cam.y), s, s);
    }
    // A wash of grey when you're soaked or knocked about.
    if (this.flash > 0.02) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
      g.addColorStop(0, 'rgba(120, 116, 108, 0)');
      g.addColorStop(1, `rgba(120, 116, 108, ${0.5 * this.flash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

// A room on the Ashwater gets this (anywhere else, nothing).
export function makeAshwater(scene) {
  const data = scene.roomData;
  if (data.raft || data.surge || data.crosswind || data.trunk || (data.id?.startsWith?.('rv_') && !data.tileLook)) return new Ashwater(scene);
  return null;
}
