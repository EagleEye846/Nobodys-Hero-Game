import { TILE_SIZE as T, SCREEN_WIDTH as W, SCREEN_HEIGHT as H } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile } from '../engine/textLoader.js';
import { inParty } from '../characters/party.js';
import { SCENES } from '../data/scenes/index.js';
import { skyLight } from './skyOpenings.js';

// THE FLINT PITS (Chapter 6, area 10): ember light and smoke, under the High Downs. (draft, 24 Nov 2026)
// Rooms with `tileLook: 'flint'` (drawn by flintTiles.js). Works on top of the embers Bramble carries
// (embers.js: smouldering props are `emberSource`, a prop that burns is `burns`), and changes nothing there.
//
// EMBER LIGHT (`emberDark: 0.95` on a room: how dark it is). Down here there's no light but what you bring.
// Bramble's ember is it: a circle of warm light round him, big when the coal is hot and shrinking as it
// cools (it cools as he walks, as always; it warms right up again by anything still burning, as always).
// The old props that have smouldered for a hundred years give a little light of their own (and warm the
// coal); so does anything burning, the save crystal, and any opening to the sky (`skyOpenings`, which
// carries the hour: bright by day, gold at dusk, a faint moon-blue at night). Anything with `light: r` in
// its data gives a circle of r pixels. You give off almost none. Steer Bramble ahead (E) and the light goes
// with him. A sagging floor (`!`) is only to be seen in the light.
//
// SMOKE (`smoke: [[x, y, w, h], ...]` on a room). Smoke drifted in long ago and lies in the low galleries
// like water. Walk into it and you can't breathe: you're back out of it, coughing, at the last clear spot.
// Face it and press Z: Ves gusts a lane through it, three tiles wide, straight on from you until a wall
// stops it (up to LANE tiles), and the lane stays clear for LANE_SECONDS before the smoke rolls back in.
// If it rolls back while you're in it, out you come.
// (draft, 30 Nov 2026, A3) A DEEP POOL, only where a pool asks for it: a fifth entry `{ lane, back }` on that pool,
// [x, y, w, h, { lane: 2.6, back: [x, y] }]. Down there a lane stays clear only `lane` seconds (it starts thinning
// back in at once, so you can see it going), and choke in it and you're put back at `back` (where you went in), not
// at the last clear spot. Every other pool is as it was.
//
// THE BAD AIR (`chase` on a room; rewritten 29 Nov 2026 so it follows a winding way, not one straight
// gallery). The smoke wakes at `source` and floods out along every passage, tile by tile, the way water
// would: a tile `d` steps from the source (walking steps, round corners, into dead ends) is smoke once the
// front has come `d` steps. Box = [x, y, w, h].
//   chase: {
//     key,              what the room remembers it by once beaten (defaults to the room's id)
//     source: [x, y],   where it lies sleeping
//     start: box,       step in here and it wakes (with `startSay` words, `gather0` seconds before it rolls)
//     to: box,          reach this and you're out of it, for good (`doneSay` words)
//     speed,            steps a second to begin with
//     back: [x, y],     where you're put, coughing, if it catches you before any checkpoint
//     maxGap, catchUp,  get more than maxGap steps ahead and it comes at catchUp steps a second till it's close
//     lead,             from a checkpoint, it starts this many steps behind you when you set off again
//     cues: [{ at: box, say, who, sfx, shake, dust }],   once a visit as you walk in (words only ever once)
//     stages: [{ at: box, speed, back, say, sfx, shake }],  while it's after you: from here on it comes at
//                       `speed`; with `back`, a checkpoint (caught after it, you're put back there)
//   }
// If it reaches you, you're back at the last checkpoint (or `back`), coughing, and it starts again when
// you set off. Turn back the way you came and gust it (Z, within three steps) and it's blown back three
// steps (it takes `pushCooldown` seconds to gather again). While it's close, the ground shakes with it.
//
// A ROOF SLAB (`slab: 'name'` on a prop, with `tiles: [[x, y], ...]`): hidden till switch `name` is on
// (burn the prop holding the roof up: `burns: 'name'`); then it's down across the gap, and its tiles can be
// walked. A SCENE WHEN A SWITCH COMES ON (`switchScene: { lever, scene }` on a room), played once.
//
// Words: text/interactions/flintpits.txt (the room's own text file is looked in first).

const TEXT = 'interactions/flintpits.txt';
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const LANE = 8;
const LANE_SECONDS = 5;
const CHOKE_SECONDS = 0.28;
const PUSH_TILES = 3;
const PUSH_COOLDOWN = 1.1;
const OWN_GLOW = 16;
const BRAMBLE = 'bramble';
// The chase's last checkpoint reached, by chase key, for this visit (a fall through the floor reloads the
// room and keeps it; walking in through a door far from it forgets it).
const REACHED = new Map();
const inBox = (b, x, y) => Boolean(b) && x >= b[0] && x < b[0] + (b[2] ?? 1) && y >= b[1] && y < b[1] + (b[3] ?? 1);
const VES = 'vesper';

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const tileOf = (b) => [Math.floor(b.x / T), Math.floor((b.y - 1) / T)];

export class FlintPits {
  constructor(scene) {
    this.scene = scene;
    this.room = scene.room;
    this.data = scene.roomData;
    this.time = 0;
    this.gusts = [];
    this.chokes = 0;
    this.lastClear = null;
    this.inSmoke = 0;
    // Smoke: every tile of every pool, and how long each stays clear ("x,y" -> seconds left).
    this.smoke = new Set();
    // (draft, 30 Nov 2026, A3) A deep pool's own lane time and way back, by tile ("x,y" -> { lane, back }).
    this.deep = new Map();
    for (const [x, y, w, h, deep] of this.data.smoke ?? []) {
      for (let ty = y; ty < y + h; ty++) for (let tx = x; tx < x + w; tx++) {
        if (this.room.isSolidTile(tx, ty)) continue;
        this.smoke.add(`${tx},${ty}`);
        if (deep) this.deep.set(`${tx},${ty}`, deep);
      }
    }
    this.clear = new Map();
    // Roof slabs that drop when the prop under them burns.
    this.slabs = [];
    (this.data.props ?? []).forEach((info, i) => {
      const prop = this.room.allProps[i];
      if (!prop || !info.slab) return;
      prop.slab = info.slab;
      prop.slabTiles = info.tiles ?? [];
      this.slabs.push(prop);
    });
    this.slabsDown = new Set();
    for (const s of this.slabs) if (this.room.isLeverOn(s.slab)) this.dropSlab(s, true);
    for (const s of this.slabs) if (!this.slabsDown.has(s)) s.hidden = true;
    // The bad air.
    const c = this.data.chase;
    this.chase = null;
    if (c) {
      const key = c.key ?? this.data.id;
      this.chase = { ...c, key, front: null, gather: 0, speedNow: c.speed, hit: new Set(), cued: new Set(), beat: 0, done: (WORLD_STATE.flintChases ?? []).includes(key) };
      this.chaseDist = this.flood(c.source);
      this.chaseOrder = [...this.chaseDist.entries()].map(([k, d]) => [...k.split(',').map(Number), d]).sort((a, b) => a[2] - b[2]);
    }
    this.dark = this.data.emberDark ?? 0;
    this.canvas = null;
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
    WORLD_STATE.flintSaid ??= [];
    if (WORLD_STATE.flintSaid.includes(section)) return false;
    WORLD_STATE.flintSaid.push(section);
    this.say(section, who);
    return true;
  }

  // --- Smoke ---
  smokyAt(tx, ty) {
    const k = `${tx},${ty}`;
    if (this.smoke.has(k) && !((this.clear.get(k) ?? 0) > 0)) return true;
    return this.inChase(tx, ty);
  }

  inChase(tx, ty) {
    const c = this.chase;
    if (!c || c.front == null) return false;
    return this.distAt(tx, ty) <= c.front;
  }

  // Walking steps from the source to every open tile (round corners, through every passage).
  flood([sx, sy]) {
    const dist = new Map([[`${sx},${sy}`, 0]]);
    const queue = [[sx, sy]];
    for (let i = 0; i < queue.length; i++) {
      const [x, y] = queue[i];
      const d = dist.get(`${x},${y}`);
      for (const [dx, dy] of Object.values(DIRS)) {
        const nx = x + dx;
        const ny = y + dy;
        const k = `${nx},${ny}`;
        if (dist.has(k) || this.room.tileAt(nx, ny) === null || this.room.isSolidTile(nx, ny)) continue;
        dist.set(k, d + 1);
        queue.push([nx, ny]);
      }
    }
    return dist;
  }

  distAt(tx, ty) {
    return this.chaseDist?.get(`${tx},${ty}`) ?? Infinity;
  }

  whyNot() {
    const scene = this.scene;
    if (scene.player.skin === VES) return null;
    if (scene.player.skin === BRAMBLE) return 'gust_bramble';
    if (!inParty(VES)) return 'gust_no_ves';
    if (scene.isSplitOff?.(VES)) return 'gust_ves_away';
    return null;
  }

  // Z with nothing in front of you. Returns true if the pits took the press (there's smoke ahead).
  gustOpen() {
    const p = this.scene.player;
    const [dx, dy] = DIRS[p.facing] ?? [0, 1];
    const [tx, ty] = tileOf(p);
    // The bad air behind you (you're facing back the way it comes): blow it back.
    const c = this.chase;
    const pd = this.distAt(tx, ty);
    if (c && c.front != null && this.distAt(tx + dx, ty + dy) < pd && pd - c.front <= PUSH_TILES + 0.5) {
      const why = this.whyNot();
      if (why) { this.say(why, why === 'gust_bramble' ? BRAMBLE : null); return true; }
      if (c.gather > 0) return true;
      c.front = Math.max(-1, c.front - PUSH_TILES);
      c.gather = c.pushCooldown ?? PUSH_COOLDOWN;
      this.pushes = (this.pushes ?? 0) + 1;
      sfx('whoosh');
      this.gusts.push({ path: [[tx, ty], [tx + dx * PUSH_TILES, ty + dy * PUSH_TILES]], dx, dy, t: 0 });
      return true;
    }
    // Smoke within two tiles ahead?
    let ahead = false;
    for (let i = 1; i <= 2; i++) if (this.smoke.has(`${tx + dx * i},${ty + dy * i}`)) ahead = true;
    if (!ahead) return false;
    const why = this.whyNot();
    if (why) { this.say(why, why === 'gust_bramble' ? BRAMBLE : null); return true; }
    const path = [];
    let x = tx;
    let y = ty;
    for (let i = 0; i < LANE; i++) {
      const nx = x + dx;
      const ny = y + dy;
      if (this.room.tileAt(nx, ny) === null || this.room.isSolidTile(nx, ny)) break;
      x = nx;
      y = ny;
      path.push([x, y]);
    }
    for (const [sx, sy] of path) {
      for (let k = -1; k <= 1; k++) {
        const key = `${sx + (dx ? 0 : k)},${sy + (dy ? 0 : k)}`;
        if (this.smoke.has(key)) this.clear.set(key, this.deep.get(key)?.lane ?? LANE_SECONDS);
      }
    }
    this.lanes = (this.lanes ?? 0) + 1;
    sfx('whoosh');
    this.gusts.push({ path: [[tx, ty], ...path], dx, dy, t: 0 });
    if (this.lanes === 1) this.sayOnce('smoke_first_gust', VES);
    return true;
  }

  // Back out of the smoke to the last clear spot (or, caught by the bad air, back to its start).
  putBack(at) {
    const scene = this.scene;
    const p = scene.player;
    p.x = at.x * T + T / 2;
    p.y = (at.y + 1) * T - 1;
    p.z = 0;
    p.velocityZ = 0;
    p.ground = this.room.raiseAt(at.x, at.y) ?? 0;
    scene.unstick?.();
    if (!scene.others?.length) for (const f of scene.followers ?? []) f.warpTo(p.x, p.y, p.ground);
    sfx('cough');
    this.flash = 1;
  }

  updateSmoke(dt) {
    for (const [k, v] of this.clear) {
      if (v - dt <= 0) this.clear.delete(k);
      else this.clear.set(k, v - dt);
    }
    const p = this.scene.player;
    const [tx, ty] = tileOf(p);
    if (!this.smokyAt(tx, ty) || p.isAirborne) {
      if (!p.isAirborne && !this.smokyAt(tx, ty)) this.lastClear = { x: tx, y: ty };
      this.inSmoke = 0;
      return;
    }
    // Caught by the bad air: back to the last checkpoint (or the start), and it starts again.
    if (this.inChase(tx, ty)) {
      this.chokes++;
      const c = this.chase;
      const [bx, by] = this.checkpoint()?.back ?? c.back;
      c.front = null;
      c.hit.clear();
      this.putBack({ x: bx, y: by });
      if (!this.sayOnce('chase_caught')) { /* the cough says it */ }
      return;
    }
    this.inSmoke += dt;
    if (this.inSmoke < CHOKE_SECONDS) return;
    this.inSmoke = 0;
    this.chokes++;
    // (draft, 30 Nov 2026, A3) In a deep pool: back out where you went in.
    const deep = this.deep.get(`${tx},${ty}`);
    this.putBack(deep?.back ? { x: deep.back[0], y: deep.back[1] } : this.lastClear ?? { x: this.scene.arrival?.x ?? 1, y: this.scene.arrival?.y ?? 1 });
    if (deep && this.sayOnce('smoke_choke_deep')) return;
    if (!this.sayOnce('smoke_choke') && this.chokes % 6 === 0) this.say('smoke_choke_again');
  }

  // --- The bad air ---
  checkpoint() {
    const c = this.chase;
    const i = REACHED.get(c?.key);
    return i == null ? null : c.stages?.[i] ?? null;
  }

  // Words, a sound, a shake, a puff of dust: the cues and the stages.
  beat(b, at) {
    if (b.sfx) sfx(b.sfx);
    if (b.shake) this.scene.shakeCamera(b.shake, 0.2 + b.shake * 0.15);
    if (b.dust) this.dust = { x: at.x, y: at.y - T, t: 0 };
    if (b.say) this.sayOnce(b.say, b.who ?? null);
  }

  updateChase(dt) {
    const c = this.chase;
    if (!c || c.done) return;
    const p = this.scene.player;
    const [tx, ty] = tileOf(p);
    const pd = this.distAt(tx, ty);
    // Walked in through a door far from the last checkpoint: this is a fresh go.
    if (!this.chaseLooked) {
      this.chaseLooked = true;
      const cp = this.checkpoint();
      if (cp && Math.abs(cp.back[0] - tx) + Math.abs(cp.back[1] - ty) > 4) REACHED.delete(c.key);
    }
    (c.cues ?? []).forEach((cue, i) => {
      if (c.cued.has(i) || !inBox(cue.at, tx, ty)) return;
      c.cued.add(i);
      this.beat(cue, p);
    });
    if (this.scene.textbox?.isOpen) return;
    if (c.front == null) {
      const k = REACHED.get(c.key);
      if (k == null) {
        if (!inBox(c.start, tx, ty)) return;
        c.front = -0.5;
        c.gather = c.gather0 ?? 0.6;
        c.speedNow = c.speed;
        sfx('boom');
        this.scene.shakeCamera(3, 0.7);
        this.sayOnce(c.startSay ?? 'chase_start');
        return;
      }
      // From a checkpoint: it comes again as soon as you set off.
      const cp = c.stages[k];
      const bd = this.distAt(...cp.back);
      if (pd <= bd + 1.5 || pd === Infinity) return;
      c.front = bd - (c.lead ?? 6);
      c.gather = 0.3;
      c.speedNow = c.speed;
      for (let i = 0; i <= k; i++) { c.hit.add(i); c.speedNow = c.stages[i].speed ?? c.speedNow; }
      sfx('thud');
      this.scene.shakeCamera(2, 0.4);
      return;
    }
    (c.stages ?? []).forEach((st, i) => {
      if (c.hit.has(i) || !inBox(st.at, tx, ty)) return;
      c.hit.add(i);
      if (st.speed) c.speedNow = st.speed;
      if (st.back) REACHED.set(c.key, i);
      this.beat(st, p);
    });
    c.gather = Math.max(0, c.gather - dt);
    // It never falls far behind: get more than `maxGap` steps ahead and it surges at `catchUp` till it's close.
    const surging = pd !== Infinity && pd - c.front > (c.maxGap ?? Infinity);
    if (c.gather <= 0) c.front += (surging ? Math.max(c.speedNow, c.catchUp ?? c.speedNow) : c.speedNow) * dt;
    // Close behind you, the ground shakes with it.
    c.beat -= dt;
    if (pd - c.front < 5 && c.beat <= 0) {
      c.beat = 0.7;
      this.scene.shakeCamera(1, 0.12);
    }
    if (inBox(c.to, tx, ty)) {
      c.done = true;
      c.front = null;
      REACHED.delete(c.key);
      (WORLD_STATE.flintChases ??= []).push(c.key);
      sfx('whoosh');
      this.sayOnce(c.doneSay ?? 'chase_done');
    }
  }

  // --- Roof slabs ---
  dropSlab(s, quiet = false) {
    this.slabsDown.add(s);
    s.hidden = false;
    for (const [x, y] of s.slabTiles) this.room.bridged.add(`${x},${y}`);
    if (!quiet) {
      sfx('crumble');
      setTimeout(() => sfx('bump'), 260);
      this.dust = { x: s.x + s.width / 2, y: s.y + T / 2, t: 0 };
    }
  }

  updateSlabs() {
    for (const s of this.slabs) {
      if (!this.slabsDown.has(s) && this.room.isLeverOn(s.slab)) this.dropSlab(s);
      // (A room puzzle reset clears the bridged tiles; a slab that's down stays down.)
      if (this.slabsDown.has(s)) for (const [x, y] of s.slabTiles) this.room.bridged.add(`${x},${y}`);
    }
  }

  updateScenes() {
    const scene = this.scene;
    if (scene.cutscene || scene.textbox?.isOpen) return;
    const s = this.data.switchScene;
    if (!s || !this.room.isLeverOn(s.lever) || !SCENES[s.scene] || (WORLD_STATE.seenScenes ?? []).includes(s.scene)) return;
    if (this.sceneAt == null) { this.sceneAt = this.time + (s.delay ?? 0.9); return; }
    if (this.time < this.sceneAt) return;
    WORLD_STATE.seenScenes ??= [];
    WORLD_STATE.seenScenes.push(s.scene);
    scene.playCutscene(SCENES[s.scene]);
  }

  update(dt) {
    for (const g of this.gusts) g.t += dt;
    this.gusts = this.gusts.filter((g) => g.t < 1.1);
    this.flash = Math.max(0, (this.flash ?? 0) - dt * 2.5);
    if (this.dust) { this.dust.t += dt; if (this.dust.t > 1.4) this.dust = null; }
    this.updateSlabs();
    const scene = this.scene;
    // The smoke drifts on while you read; the bad air waits.
    this.time += dt;
    if (scene.cutscene || scene.textbox?.isOpen) return;
    this.updateChase(dt);
    this.updateSmoke(dt);
    this.updateScenes();
  }

  // For the play harness (tools/preview.html).
  describe() {
    const parts = [];
    if (this.smoke.size) parts.push(`smoke ${this.smoke.size} clear ${this.clear.size} chokes ${this.chokes}`);
    if (this.chase) {
      const [tx, ty] = tileOf(this.scene.player);
      parts.push(`chase ${this.chase.done ? 'done' : this.chase.front == null ? 'waiting' : this.chase.front.toFixed(1)} you ${this.distAt(tx, ty)} cp ${REACHED.get(this.chase.key) ?? '-'} speed ${this.chase.speedNow} pushes ${this.pushes ?? 0}`);
    }
    if (this.slabs.length) parts.push(`slabs ${this.slabsDown.size}/${this.slabs.length}`);
    if (this.dark) parts.push(`light ${Math.round(this.emberRadius())}`);
    if (this.lastSaid) parts.push(`said ${this.lastSaid}`);
    return `flint ${parts.join(' ')}`;
  }

  // --- Light ---
  // The ember's circle, in pixels (0 if nobody's carrying one).
  emberRadius() {
    const e = this.scene.embers;
    if (!e?.carrying) return 0;
    const flare = e.warmedAt != null ? Math.max(0, 1 - (e.time - e.warmedAt) / 0.6) : 0;
    return 26 + 78 * e.heat + 14 * flare;
  }

  lights() {
    const scene = this.scene;
    const t = this.time;
    const out = [];
    const flick = (seed, amt = 0.06) => 1 + Math.sin(t * 7 + seed) * amt + Math.sin(t * 17 + seed * 2) * amt * 0.6;
    // The ember.
    const e = scene.embers;
    if (e?.carrying) {
      const br = e.bramble();
      if (br) out.push({ x: br.x, y: br.y - 9, r: this.emberRadius() * flick(1, 0.05), warm: 1 });
    }
    // You: hardly anything.
    const p = scene.player;
    out.push({ x: p.x, y: p.y - 8 - p.ground, r: OWN_GLOW, warm: 0 });
    // The smouldering props, anything burning, the crystal, and anything that says it gives light.
    for (const s of e?.sources ?? []) if (!s.hidden) out.push({ x: s.x + s.width / 2, y: s.y + T / 2, r: 44 * flick(s.x * 0.1), warm: 0.7 });
    for (const b of e?.burnables ?? []) if (b.burning != null && !b.burnt) out.push({ x: b.x + b.width / 2, y: b.y + T / 2, r: 80 * flick(b.x * 0.2, 0.1), warm: 1 });
    for (const b of e?.braziers ?? []) if (b.lit) out.push({ x: b.x + b.width / 2, y: b.y, r: 70 * flick(b.x * 0.3), warm: 1 });
    for (const prop of this.room.props) {
      if (prop.hidden || prop.emberSource) continue;
      const r = prop.light ?? (prop.save ? 44 : 0);
      if (r) out.push({ x: prop.x + prop.width / 2, y: prop.y + T / 2 - (prop.raise ?? 0), r, warm: 0.3, color: prop.lightColor });
    }
    // Openings to the sky, carrying the hour.
    for (const o of this.data.skyOpenings ?? []) {
      const sky = skyLight('255, 246, 220');
      out.push({ x: (o.x + o.w / 2) * T, y: (o.y + o.h / 2) * T, r: (o.reach ?? Math.max(o.w, o.h) * T * 0.9) * (0.45 + 0.55 * sky.strength), warm: 0, sky: sky.color, strength: sky.strength });
    }
    for (const l of scene.cutscene?.lights ?? []) out.push({ x: l.x, y: l.y, r: l.radius ?? 40, warm: 0.5 });
    return out;
  }

  // --- Drawing ---
  // The smoke lying in the low galleries, the lanes Ves has blown through it, and the bad air rolling.
  drawGlow(ctx) {
    const cam = this.scene.camera;
    const t = this.time;
    // (29 Nov 2026, Patrick: "smoke looks ugly") The smoke used to be a see-through square per tile, and
    // where they overlapped they darkened into a grid. Now every tile of it is drawn solid, as a few
    // overlapping drifting puffs, into a layer of its own (so overlaps don't stack), softened at the edge,
    // and laid over the room once, see-through; then a few pale wisps curling on top.
    if (!this.smokeLayer) this.smokeLayer = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const sl = this.smokeLayer.getContext('2d');
    sl.clearRect(0, 0, W, H);
    const wisps = [];
    const drawPuff = (tx, ty, a) => {
      const x = tx * T - cam.x;
      const y = ty * T - cam.y;
      if (x < -T * 2 || y < -T * 2 || x > W + T || y > H + T) return;
      const seed = tx * 13.1 + ty * 7.7;
      sl.globalAlpha = a;
      sl.fillStyle = 'rgb(78, 74, 70)';
      for (let i = 0; i < 3; i++) {
        const ox = Math.sin(t * 0.5 + seed + i * 2.1) * 3;
        const oy = Math.cos(t * 0.4 + seed * 1.3 + i) * 2;
        sl.beginPath();
        sl.arc(x + T / 2 + ox + (i - 1) * 3, y + T / 2 + oy - (i === 1 ? 2 : 0), T * 0.62, 0, Math.PI * 2);
        sl.fill();
      }
      if (a > 0.6 && hash(tx * 31 + ty * 17) < 0.3) wisps.push([x, y, seed, a]);
    };
    for (const k of this.smoke) {
      const [tx, ty] = k.split(',').map(Number);
      const left = this.clear.get(k) ?? 0;
      // A lane: clear, then thinning back in over its last second and a half (a deep pool's short lane: over
      // its last two thirds, so it's plainly going from the moment it's blown).
      const deep = this.deep.get(k);
      const thin = deep?.lane ? deep.lane * 0.66 : 1.5;
      const a = left > 0 ? Math.max(0, 1 - left / thin) : 1;
      if (a > 0.02) drawPuff(tx, ty, a);
    }
    const c = this.chase;
    if (c && c.front != null) {
      const edge = [];
      for (const [tx, ty, d] of this.chaseOrder) {
        if (d > c.front + 2.5) break;
        if (d <= c.front) {
          drawPuff(tx, ty, 1);
          if (d > c.front - 1) edge.push([tx, ty]);
        } else drawPuff(tx, ty, 0.35 * (1 - (d - c.front) / 2.5)); // feelers creeping on ahead of it
      }
      // The rolling edge: billows going over and over.
      sl.globalAlpha = 1;
      sl.fillStyle = 'rgb(96, 92, 86)';
      for (const [tx, ty] of edge) {
        const b = Math.sin(t * 5 + tx * 1.7 + ty * 1.3) * 3;
        sl.beginPath();
        sl.arc(tx * T + T / 2 - cam.x, ty * T + T / 2 - cam.y + b, 9, 0, Math.PI * 2);
        sl.fill();
      }
    }
    sl.globalAlpha = 1;
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.filter = 'blur(2px)';
    ctx.drawImage(this.smokeLayer, 0, 0);
    ctx.restore();
    // Pale wisps curling slowly over the top of it.
    for (const [x, y, seed, a] of wisps) {
      const ph = t * 0.35 + seed;
      const wx = x + T / 2 + Math.sin(ph) * 6;
      const wy = y + T / 2 + Math.cos(ph * 0.8) * 3;
      ctx.strokeStyle = `rgba(150, 144, 136, ${(0.22 * a * (0.6 + 0.4 * Math.sin(ph * 1.7))).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(wx, wy, 5 + (seed % 3), Math.PI * (0.9 + 0.2 * Math.sin(ph)), Math.PI * 1.9);
      ctx.stroke();
    }
    for (const g of this.gusts) {
      const p = Math.min(1, g.t / 0.55);
      const fade = g.t > 0.55 ? Math.max(0, 1 - (g.t - 0.55) / 0.5) : 1;
      const [sx, sy] = g.path[0];
      const [ex, ey] = g.path[g.path.length - 1];
      for (let i = 0; i < 18; i++) {
        const along = hash(i + g.path.length * 3) * p;
        const across = (hash(i + 40) - 0.5) * 18;
        const x = (sx + (ex - sx) * along) * T + T / 2 + (g.dy ? across : 0) - cam.x;
        const y = (sy + (ey - sy) * along) * T + T / 2 + (g.dx ? across : 0) - cam.y;
        ctx.fillStyle = `rgba(214, 208, 198, ${0.55 * fade})`;
        ctx.fillRect(Math.round(x), Math.round(y), g.dx ? 4 : 1, g.dy ? 4 : 1);
      }
    }
    if (this.dust) {
      const k = this.dust.t / 1.4;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = 6 + k * 26 * (0.6 + hash(i) * 0.4);
        ctx.fillStyle = `rgba(214, 210, 198, ${0.5 * (1 - k)})`;
        ctx.fillRect(Math.round(this.dust.x + Math.cos(a) * r - cam.x), Math.round(this.dust.y + Math.sin(a) * r * 0.5 - cam.y), 3, 2);
      }
    }
  }

  // The dark over everything, with soft holes where the light reaches; the ember's warmth over it.
  drawOver(ctx) {
    if (this.dark > 0) {
      const cam = this.scene.camera;
      if (!this.canvas) this.canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
      const g = this.canvas.getContext('2d');
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W, H);
      g.fillStyle = `rgba(5, 4, 7, ${this.dark})`;
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'destination-out';
      const lights = this.lights();
      for (const l of lights) {
        const x = l.x - cam.x;
        const y = l.y - cam.y;
        if (x < -l.r || y < -l.r || x > W + l.r || y > H + l.r) continue;
        const grad = g.createRadialGradient(x, y, l.r * 0.15, x, y, l.r);
        const s = l.strength ?? 1;
        grad.addColorStop(0, `rgba(0, 0, 0, ${s})`);
        grad.addColorStop(0.55, `rgba(0, 0, 0, ${0.82 * s})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = grad;
        g.fillRect(x - l.r, y - l.r, l.r * 2, l.r * 2);
      }
      ctx.drawImage(this.canvas, 0, 0);
      // Warm light where the fires are, cool daylight under an opening.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const l of lights) {
        if (!l.warm && !l.sky) continue;
        const x = l.x - cam.x;
        const y = l.y - cam.y;
        if (x < -l.r || y < -l.r || x > W + l.r || y > H + l.r) continue;
        const grad = g.createRadialGradient(x, y, 1, x, y, l.r);
        const color = l.sky ?? '255, 150, 70';
        const a = l.sky ? 0.14 * (l.strength ?? 1) : 0.16 * l.warm;
        grad.addColorStop(0, `rgba(${color}, ${a})`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(x - l.r, y - l.r, l.r * 2, l.r * 2);
      }
      ctx.restore();
    }
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(70, 66, 62, ${0.55 * this.flash})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

// A room in the pits gets this (anywhere else, nothing).
export function makeFlintPits(scene) {
  const data = scene.roomData;
  if (data.tileLook === 'flint' || data.emberDark || data.smoke || data.chase) return new FlintPits(scene);
  return null;
}
