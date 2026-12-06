import { TILE_SIZE as T } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection } from '../engine/textLoader.js';
import { SCENES } from '../data/scenes/index.js';
import { inParty, memberFrames } from '../characters/party.js';
import { promptName } from '../engine/input.js';
import { TILES } from './tileset.js';
import { drawFootShadow } from './shadows.js';
import { glideRoute } from './petalGlide.js';

// CLIMB AND SHAKE (Chapter 7, Bramble's move, draft 7 December 2026). Old trees Bramble can shin up.
// Stand at the foot of one with him and press E (his key, the one that steers him: here it sends him up
// the tree instead, the way Q at a glide's edge sends Ves up with her umbrella). He scrambles up the
// trunk, gets to the top, says loudly how high it is the first time, and SHAKES it: petals pour down,
// and whatever the tree was hiding comes out of it. Then he slides back down and hops off.
//
// A room lists its trees in `climbTrees` (the tree itself is a tile, like the valley's T, or a prop
// standing on that tile; either one sways while he shakes it):
//
//   climbTrees: [
//     { id: 'purse', x: 6, y: 5, drops: 'tt_purse_down' },
//     { id: 'stones', x: 14, y: 5, reveals: { tiles: [{ x: 16, y: 9, w: 1, h: 4 }], cover: '~', seconds: 6 } },
//     { id: 'bough', x: 22, y: 5, knocks: 'tt_bough_down' },
//   ],
//
//   id       a name for it (kept in the save once it's been shaken: WORLD_STATE.shaken)
//   x, y     the tree's own tile (its trunk). You stand on the tile in front of it, or either side.
//   drops    a flag. The shake sets it, and anything with `after: <flag>` (a purse, an item, a chest)
//            falls out of the crown and bounces onto its own tile. Once only.
//   knocks   a flag. Something loose is knocked down: a bough falls out of the crown to where the room's
//            `tileSwaps` (room.js) with `after: <flag>` are, and they change with a crash (a fallen
//            bough over a gap, a hatch knocked shut). Props with `after`/`until` it come and go too. Once.
//   reveals  { tiles: [boxes], cover: '<tile letter>', seconds }: a hidden path. Those tiles are really
//            ground you can stand on (stepping stones, say) but are drawn as `cover` (the brook), so
//            nobody can see them; a shake sends petals down that settle on them, and the path shimmers
//            into view for `seconds` (6 if not said), then fades back. Every shake shows it again.
//            (draft, 7 Dec 2026) With `onWater: true` (the Paddy Steps' orchard step), the tiles are WATER (a
//            paddy, `$`) and stay water: the shake's petals settle on the stones hidden just under it, and for
//            `seconds` you can stand on them (room.shownPaths), then they're gone again, and anyone still on
//            them drops in with a splash and climbs out back at the tree's foot. Its seconds only count down
//            once Bramble's down and nobody's talking. No `cover`. The time it takes to walk across is part
//            of the Paddy Steps' route proof (paddySteps.js paddyProblems).
//   text     (optional) a section of the room's text file Bramble says once he's down (otherwise his
//            own words from interactions/treeclimb.txt, if the shake did something).
//   scene    (optional, draft 7 Dec 2026) a scene to play once he's down, the first time only (the Paddy Steps'
//            orchard step: the first stones anyone's seen). Stones in the water wait for it before they count.
//   petals   (optional) the petals' colours, for a tree that isn't a pink cherry.
//
// The first climb ever sets `first_tree_climb` (as a seen scene), so a scene can tell whether he's
// learnt it yet (Petalford's dojo gate-keeper steering you to the oldest tree).
//
// treeProblems(data, room) is the room check, in the style of petalGlide's glideProblems: every tree
// has a tile to stand on in front of it you can reach, its drops land somewhere sensible, its knocks
// have something to change, its hidden path is really ground under a real tile letter.

const TEXT = 'interactions/treeclimb.txt';
const FIRST_FLAG = 'first_tree_climb';
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2', '#ffffff'];
const CROWN = ['#f7c1d3', '#e8809f', '#ffe2ec', '#f9a9c6'];
const UP_SECONDS = 1.05;
const SHAKE_SECONDS = 1.5;
const FIRE_AT = 0.5;        // how far into the shake things come loose
const DOWN_SECONDS = 0.7;
const HOP_SECONDS = 0.3;
const WALK_SPEED = 70;
const REVEAL_SECONDS = 6;
const clamp01 = (k) => Math.max(0, Math.min(1, k));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const boxTiles = (b) => {
  const out = [];
  for (let y = b.y; y < b.y + (b.h ?? 1); y++) for (let x = b.x; x < b.x + (b.w ?? 1); x++) out.push({ x, y });
  return out;
};
const seen = () => (WORLD_STATE.seenScenes ??= []);
const mark = (flag) => { if (flag && !seen().includes(flag)) seen().push(flag); };

// The tiles you can stand on to send him up: in front of the trunk, then either side of it.
const STAND = [[0, 1], [-1, 0], [1, 0]];

function standable(room, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= room.width || ty >= room.height) return false;
  if (room.isSolidTile(tx, ty)) return false;
  return !room.collides(tx * T + 4, ty * T + 9, tx * T + 12, ty * T + 15, true);
}

// --- The room check ---

export function treeProblems(data, room) {
  const problems = [];
  const trees = data.climbTrees ?? [];
  if (!trees.length) return problems;
  const ids = new Set();
  const { reached } = glideRoute(data, room);
  const showsAfter = (flag) => (data.props ?? []).filter((p) => [p.after].flat().includes(flag));
  for (const tree of trees) {
    const id = tree.id ?? '(no id)';
    if (!tree.id) problems.push('a climbing tree has no id');
    if (ids.has(tree.id)) problems.push(`two climbing trees are called '${id}'`);
    ids.add(tree.id);
    if (!(tree.x >= 0 && tree.y >= 0 && tree.x < room.width && tree.y < room.height)) { problems.push(`tree '${id}' is off the room at ${tree.x},${tree.y}`); continue; }
    const spots = STAND.map(([dx, dy]) => ({ x: tree.x + dx, y: tree.y + dy })).filter((s) => standable(room, s.x, s.y));
    if (!spots.length) problems.push(`tree '${id}': nowhere to stand at its foot (in front of ${tree.x},${tree.y}, or either side)`);
    else if (!spots.some((s) => reached.has(`${s.x},${s.y}`))) problems.push(`tree '${id}': you can never get to its foot from where you start`);
    if (!tree.drops && !tree.knocks && !tree.reveals) problems.push(`tree '${id}' has nothing in it: give it drops, knocks or reveals`);
    if (tree.drops) {
      const items = showsAfter(tree.drops);
      if (!items.length) problems.push(`tree '${id}' drops '${tree.drops}', but nothing in the room shows up after it`);
      for (const p of items) {
        const far = Math.hypot(p.x - tree.x, p.y - tree.y);
        if (far > 4) problems.push(`tree '${id}': what it drops lands ${far.toFixed(1)} tiles away (${p.x},${p.y}); keep it under its crown (4 at most)`);
        if (!reached.has(`${p.x},${p.y}`) && !STAND.some(([dx, dy]) => reached.has(`${p.x + dx},${p.y - dy}`))) problems.push(`tree '${id}': what it drops at ${p.x},${p.y} can't be got to`);
      }
    }
    if (tree.knocks) {
      const swaps = (data.tileSwaps ?? []).filter((s) => [s.after].flat().includes(tree.knocks));
      const props = (data.props ?? []).filter((p) => [p.after, p.until].flat().includes(tree.knocks));
      if (!swaps.length && !props.length) problems.push(`tree '${id}' knocks '${tree.knocks}' loose, but no tileSwaps or props change with it`);
    }
    if (tree.reveals?.onWater) {
      const r = tree.reveals;
      if (!r.tiles?.length) problems.push(`tree '${id}': reveals needs tiles`);
      for (const box of r.tiles ?? []) {
        for (const t of boxTiles(box)) if (!room.isSolidTile(t.x, t.y) || (room.blockedTiles?.has(`${t.x},${t.y}`))) problems.push(`tree '${id}': its stone at ${t.x},${t.y} should be in the water (a solid tile), not on dry ground`);
      }
    } else if (tree.reveals) {
      const r = tree.reveals;
      if (!r.tiles?.length) problems.push(`tree '${id}': reveals needs tiles`);
      if (!TILES[r.cover]) problems.push(`tree '${id}': reveals has an unknown cover tile '${r.cover}'`);
      for (const box of r.tiles ?? []) {
        for (const t of boxTiles(box)) if (!standable(room, t.x, t.y)) problems.push(`tree '${id}': its hidden path tile ${t.x},${t.y} isn't ground you can stand on`);
      }
    }
  }
  return problems;
}

// --- In the room ---

export function makeTreeClimbs(scene) {
  const data = scene.roomData;
  if (!data.climbTrees?.length) return null;
  return new TreeClimbs(scene, data);
}

export class TreeClimbs {
  constructor(scene, data) {
    this.scene = scene;
    this.data = data;
    this.room = scene.room;
    const problems = treeProblems({ ...data, doors: [] }, scene.room).filter((p) => !p.includes('never get to') && !p.includes("can't be got to"));
    if (problems.length) throw new Error(`Climbing trees in ${data.id}: ${problems.join('; ')}`);
    this.trees = data.climbTrees.map((spec) => ({ spec, sway: 0, revealed: 0, revealFor: spec.reveals?.seconds ?? REVEAL_SECONDS }));
    this.run = null;
    this.petals = [];      // falling
    this.lying = [];       // landed, fading
    this.dust = [];
    this.falling = [];     // drops and boughs in the air
    this.time = 0;
    this.buildCovers();
    // One thing among the room's characters: Bramble up the tree (drawn just in front of it), and the
    // petals and whatever's falling (over everyone).
    const self = this;
    this.climber = { get sortY() { return self.run ? self.run.sortY : -1e9; }, draw: (ctx, camera) => self.drawClimber(ctx, camera) };
    this.air = { sortY: 1e7, draw: (ctx, camera) => self.drawAir(ctx, camera) };
  }

  get things() {
    return [this.climber, this.air];
  }

  get busy() {
    return Boolean(this.run);
  }

  get saved() {
    WORLD_STATE.shaken ??= {};
    return WORLD_STATE.shaken[this.data.id] ?? [];
  }

  remember(id) {
    WORLD_STATE.shaken ??= {};
    const list = WORLD_STATE.shaken[this.data.id] ?? [];
    if (!list.includes(id)) list.push(id);
    WORLD_STATE.shaken[this.data.id] = list;
  }

  // The hidden paths' covers: the cover tile drawn over each hidden tile, once, into one picture per tree.
  buildCovers() {
    for (const tree of this.trees) {
      const r = tree.spec.reveals;
      if (!r) continue;
      // (Stones in the water have no cover: the water is the room's own.)
      if (r.onWater) {
        tree.stones = r.tiles.flatMap(boxTiles);
        this.room.shownPaths ??= new Set();
        continue;
      }
      const tiles = r.tiles.flatMap(boxTiles);
      const x0 = Math.min(...tiles.map((t) => t.x));
      const y0 = Math.min(...tiles.map((t) => t.y));
      const x1 = Math.max(...tiles.map((t) => t.x)) + 1;
      const y1 = Math.max(...tiles.map((t) => t.y)) + 1;
      const c = Object.assign(document.createElement('canvas'), { width: (x1 - x0) * T, height: (y1 - y0) * T });
      const g = c.getContext('2d');
      for (const t of tiles) TILES[r.cover].draw(g, (t.x - x0) * T, (t.y - y0) * T, t.x, t.y, this.room);
      tree.cover = { canvas: c, x: x0 * T, y: y0 * T, tiles };
    }
  }

  // The tree you're standing at the foot of, or null.
  treeAt(body) {
    const [tx, ty] = body.tilePosition();
    return this.trees.find(({ spec }) => STAND.some(([dx, dy]) => spec.x + dx === tx && spec.y + dy === ty)) ?? null;
  }

  // Bramble, if he's here to climb: following you, or the one you steer.
  bramble() {
    const scene = this.scene;
    if (!inParty('bramble')) return null;
    if (scene.player?.skin === 'bramble') return { body: scene.player, steered: true };
    const f = (scene.followers ?? []).find((b) => b.id === 'bramble' && !b.hidden);
    return f && scene.player === scene.heroBody ? { body: f, steered: false } : null;
  }

  canStart() {
    const scene = this.scene;
    const p = scene.player;
    if (!p || p.isAirborne || p.carrying || scene.cutscene || scene.ride || scene.hop || scene.climb || scene.rope || this.run) return null;
    if (scene.textbox?.isOpen) return null;
    const tree = this.treeAt(p);
    if (!tree) return null;
    const who = this.bramble();
    return who ? { tree, who } : null;
  }

  // E at the foot of a tree, with Bramble: up he goes. True if he did (so E doesn't also steer him).
  tryStart(input) {
    if (!input.wasPressed('swapB')) return false;
    const ok = this.canStart();
    if (!ok) return false;
    const { tree, who } = ok;
    const { spec } = tree;
    const body = who.body;
    const foot = { x: (spec.x + 0.5) * T, y: (spec.y + 1) * T + 1 };
    const height = this.treeHeight(spec);
    this.run = {
      tree, spec, body, steered: who.steered,
      state: 'go', t: 0, age: 0,
      from: { x: body.x, y: body.y }, x: body.x, y: body.y, z: 0,
      foot, top: Math.max(16, height - 24), height,
      fired: false, first: !seen().includes(FIRST_FLAG),
      did: [],
    };
    body.hidden = true;
    body.moving = false;
    this.scene.player.moving = false;
    // Where you were standing: if the stones go from under you, you climb out here.
    tree.foot = { x: this.scene.player.x, y: this.scene.player.y };
    sfx('select');
    return true;
  }

  treeHeight(spec) {
    const prop = this.treeProp(spec);
    if (prop) return prop.sprite?.height ?? 40;
    return TILES[this.room.tileAt(spec.x, spec.y)]?.height ?? 40;
  }

  // A tree that's a prop standing on its tile (rather than a tile), if it is one.
  treeProp(spec) {
    return (this.room.props ?? []).find((p) => !p.hidden && spec.x * T >= p.x && spec.x * T < p.x + p.width && p.y === spec.y * T) ?? null;
  }

  // The tree's standing tile in the room's drawing, made to sway with the shake (wrapped once; the room
  // makes new ones after a tile swap, so it's looked for again each frame).
  wrapStanding(tree) {
    const { spec } = tree;
    const piece = (this.room.standing ?? []).find((s) => s.x === spec.x * T + T / 2 && s.sortY === (spec.y + 1) * T);
    if (!piece || piece.swayWrapped) return;
    const draw = piece.draw;
    piece.draw = (ctx, camera) => draw(ctx, tree.sway ? { x: camera.x - tree.sway, y: camera.y } : camera);
    piece.swayWrapped = true;
  }

  update(dt, input) {
    this.time += dt;
    for (const tree of this.trees) {
      this.wrapStanding(tree);
      // (Stones in the water: their time only runs once Bramble's down and nobody's talking.)
      tree.since = (tree.since ?? 99) + dt;
      if (tree.stones && (this.run || this.scene.textbox?.isOpen || this.scene.cutscene)) continue;
      tree.revealed = Math.max(0, tree.revealed - dt);
    }
    this.updateStones();
    this.updateBits(dt);
    const r = this.run;
    if (!r) return;
    // The view leans up the tree with him, so you see him at the top and what comes down.
    this.scene.followCamera?.({ x: (this.scene.player.x + r.x) / 2, y: Math.min(this.scene.player.y, r.y - r.z * 0.7) });
    // His words at the top: the climb waits for you to read them.
    if (r.waitingText) {
      if (this.scene.textbox.isOpen) { this.scene.textbox.update(dt, input); return; }
      r.waitingText = false;
    }
    r.t += dt;
    r.age += dt;
    if (r.state === 'go') {
      const dx = r.foot.x - r.from.x;
      const dy = r.foot.y - r.from.y;
      const seconds = Math.max(0.2, Math.min(0.8, Math.hypot(dx, dy) / WALK_SPEED));
      const k = clamp01(r.t / seconds);
      r.x = r.from.x + dx * k;
      r.y = r.from.y + dy * k;
      r.facing = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'up' : 'down') : dx < 0 ? 'left' : 'right';
      if (k >= 1) { this.enter('up'); sfx('rustle'); }
    } else if (r.state === 'up') {
      const k = clamp01(r.t / UP_SECONDS);
      // Up in pulls: each one a scramble, then a breath.
      const pulls = 4;
      const step = Math.min(pulls, Math.floor(k * pulls));
      const within = k * pulls - step;
      r.z = r.top * ((step + ease(clamp01(within / 0.7))) / pulls);
      if (Math.floor((r.t - dt) / (UP_SECONDS / pulls)) !== Math.floor(r.t / (UP_SECONDS / pulls))) sfx('creak');
      if (k >= 1) {
        r.z = r.top;
        if (r.first) {
          mark(FIRST_FLAG);
          this.scene.textbox.open(textSection(TEXT, 'climb_first'), 'bramble');
          r.waitingText = true;
        }
        this.enter('shake');
        sfx('rustle');
      }
    } else if (r.state === 'shake') {
      const k = r.t / SHAKE_SECONDS;
      const strength = Math.sin(Math.PI * clamp01(k)) ** 0.6;
      r.tree.sway = Math.round(Math.sin(r.t * 38) * 2.2 * strength);
      const prop = this.treeProp(r.spec);
      if (prop) prop.shake = strength > 0.1 ? 0.2 : 0;
      // Petals pouring out of the crown, thickest in the middle of it.
      const rate = 70 * strength;
      for (let n = Math.floor(rate * dt + hash(r.age * 91) ); n > 0; n--) this.spawnPetal(r);
      if (Math.floor((r.t - dt) / 0.42) !== Math.floor(r.t / 0.42) && r.t < SHAKE_SECONDS - 0.3) sfx('rustle');
      if (!r.fired && r.t >= FIRE_AT) { r.fired = true; this.fire(r); }
      if (k >= 1) {
        r.tree.sway = 0;
        if (prop) prop.shake = 0;
        this.enter('down');
      }
    } else if (r.state === 'down') {
      const k = clamp01(r.t / DOWN_SECONDS);
      r.z = r.top * (1 - k * k);
      if (k >= 1) {
        r.z = 0;
        r.land = this.landingSpot(r);
        r.hopFrom = { x: r.x, y: r.y };
        this.enter('hop');
      }
    } else if (r.state === 'hop') {
      const k = clamp01(r.t / HOP_SECONDS);
      r.x = r.hopFrom.x + (r.land.x - r.hopFrom.x) * k;
      r.y = r.hopFrom.y + (r.land.y - r.hopFrom.y) * k;
      r.z = Math.sin(Math.PI * k) * 7;
      if (k >= 1) this.finish(r);
    }
  }

  enter(state) {
    this.run.state = state;
    this.run.t = 0;
  }

  // Where he lands when he hops off: back where he was following from, or (steering him) the tile in front.
  landingSpot(r) {
    if (r.steered) {
      const s = STAND.map(([dx, dy]) => ({ x: r.spec.x + dx, y: r.spec.y + dy })).find((t) => standable(this.room, t.x, t.y));
      return s ? { x: (s.x + 0.5) * T, y: (s.y + 1) * T - 2 } : { x: r.from.x, y: r.from.y };
    }
    return { x: r.from.x, y: r.from.y };
  }

  finish(r) {
    const scene = this.scene;
    r.body.hidden = false;
    if (r.steered) {
      r.body.x = r.land.x;
      r.body.y = r.land.y;
      r.body.facing = 'down';
      scene.unstick?.();
    } else {
      r.body.warpTo?.(r.land.x, r.land.y);
      r.body.facing = 'down';
    }
    sfx('land');
    this.run = null;
    this.remember(r.spec.id);
    // What he says, once he's down: the room's own words for this tree, or his, if it did something new.
    const own = r.spec.text && textSection(this.data.textFile, r.spec.text);
    const section = r.did.includes('drop') ? 'climb_dropped' : r.did.includes('knock') ? 'climb_knocked' : r.did.includes('again') ? 'climb_nothing' : null;
    // A scene of its own, the first time (it's remembered as seen): instead of his words.
    const sceneData = r.spec.scene && SCENES[r.spec.scene];
    if (sceneData && !seen().includes(r.spec.scene)) {
      mark(r.spec.scene);
      scene.playCutscene?.(sceneData);
      return;
    }
    if (own?.length) scene.textbox.open(own, 'bramble');
    else if (section) scene.textbox.open(textSection(TEXT, section), 'bramble');
  }

  // (draft, 7 Dec 2026) Stones in the water: standable while they show (a moment after the petals land), and when
  // they go, anyone on them drops in, splashes, and climbs out at the tree's foot (or the nearest dry ground).
  updateStones() {
    const paths = this.room.shownPaths;
    if (!paths) return;
    for (const tree of this.trees) {
      if (!tree.stones) continue;
      const up = tree.revealed > 0 && tree.since > 0.3;
      if (up === Boolean(tree.stonesUp)) continue;
      tree.stonesUp = up;
      for (const t of tree.stones) {
        if (up) paths.add(`${t.x},${t.y}`);
        else paths.delete(`${t.x},${t.y}`);
      }
      if (!up) this.dunk(tree);
    }
  }

  dunk(tree) {
    const scene = this.scene;
    const on = (b) => b && !b.hidden && tree.stones.some((t) => Math.floor(b.x / T) === t.x && Math.floor((b.y - 1) / T) === t.y);
    const steered = scene.player;
    if (!on(steered)) return;
    for (let i = 0; i < 8; i++) this.puff(steered.x + (hash(i + this.time) - 0.5) * 8, steered.y - 2, 1, i % 2 ? '#d8f3fb' : '#7fc6e0');
    sfx('splash');
    const back = tree.foot ?? { x: (tree.spec.x + 0.5) * T, y: (tree.spec.y + 2) * T - 2 };
    steered.x = back.x;
    steered.y = back.y;
    steered.z = 0;
    steered.ground = 0;
    scene.unstick?.();
    for (const f of scene.followers ?? []) if (!f.hidden) f.warpTo?.(steered.x, steered.y);
    scene.shakeCamera?.(1, 0.2);
    const flag = 'stones_dunked';
    if (!seen().includes(flag)) { mark(flag); scene.textbox.open(textSection('interactions/knockers.txt', 'stones_dunked')); }
  }

  // The moment the shake knocks things loose.
  fire(r) {
    const { spec } = r;
    const shaken = this.saved.includes(spec.id);
    if (spec.reveals) {
      r.tree.revealed = r.tree.revealFor;
      r.tree.since = 0;
      r.did.push('reveal');
      sfx('flutter');
    }
    if (spec.drops && !seen().includes(spec.drops)) {
      mark(spec.drops);
      this.room.refreshShowsUp?.();
      const items = this.room.props.filter((p) => [p.showsUp?.after].flat().includes(spec.drops));
      for (const p of items) {
        p.lift = r.top + 6 + (p.y / T - spec.y) * 4;
        this.falling.push({ prop: p, v: 0, bounced: false });
      }
      this.freeBodies();
      r.did.push('drop');
    }
    if (spec.knocks && !seen().includes(spec.knocks)) {
      // A bough comes out of the crown and lands where the change is; the change happens as it lands.
      const swaps = (this.room.tileSwaps ?? []).filter((s) => [s.after].flat().includes(spec.knocks));
      const props = (this.room.allProps ?? []).filter((p) => [p.showsUp?.after, p.showsUp?.until].flat().includes(spec.knocks));
      const box = swaps[0] ?? (props[0] ? { x: props[0].x / T, y: props[0].y / T, w: props[0].width / T, h: 1 } : { x: spec.x, y: spec.y + 1, w: 1, h: 1 });
      const to = { x: (box.x + (box.w ?? 1) / 2) * T, y: (box.y + (box.h ?? 1) / 2) * T + 4 };
      this.falling.push({ bough: true, from: { x: (spec.x + 0.5) * T, y: (spec.y + 1) * T, z: r.top + 10 }, to, t: 0, seconds: 0.6, flag: spec.knocks, boxes: swaps.length ? swaps : [box] });
      sfx('creak');
      r.did.push('knock');
    }
    if (shaken && !spec.reveals && !r.did.includes('drop') && !r.did.includes('knock')) r.did.push('again');
  }

  // Whatever came down must never land round someone: anyone it landed on steps to open floor (as digging.js).
  freeBodies() {
    const scene = this.scene;
    if (!scene.unstick || !scene.player) return;
    const steered = scene.player;
    for (const body of [steered, ...(scene.others ?? [])]) {
      if (!body?.collidesAt || !body.collidesAt(this.room, body.x, body.y)) continue;
      scene.player = body;
      try { scene.unstick(); } finally { scene.player = steered; }
    }
  }

  spawnPetal(r) {
    const n = this.petals.length + this.time * 1000;
    const a = hash(n);
    const b = hash(n + 7.3);
    const c = hash(n + 13.1);
    const colors = r.spec.petals ?? PETAL;
    this.petals.push({
      x: r.foot.x + (a - 0.5) * 40,
      y: r.foot.y - 4 + (b - 0.3) * 30,
      z: r.height - 6 - c * 22,
      vz: 16 + hash(n + 3) * 18,
      vx: (hash(n + 5) - 0.5) * 10,
      phase: hash(n + 9) * 6,
      color: colors[Math.floor(hash(n + 11) * colors.length) % colors.length],
    });
  }

  updateBits(dt) {
    for (const p of this.petals) {
      p.z -= p.vz * dt;
      p.x += (p.vx + Math.sin(this.time * 3 + p.phase) * 9) * dt;
      if (p.z <= 0) { p.z = 0; p.done = true; this.lying.push({ x: p.x, y: p.y, color: p.color, life: 2.4 + hash(p.x) * 1.4 }); }
    }
    this.petals = this.petals.filter((p) => !p.done);
    for (const l of this.lying) l.life -= dt;
    this.lying = this.lying.filter((l) => l.life > 0);
    for (const d of this.dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 30 * dt; }
    this.dust = this.dust.filter((d) => d.t < d.life);
    for (const f of this.falling) {
      if (f.bough) {
        f.t += dt;
        if (f.t >= f.seconds && !f.done) { f.done = true; this.boughLands(f); }
        continue;
      }
      // A drop: falls, bounces once, settles.
      f.v += 520 * dt;
      f.prop.lift -= f.v * dt;
      if (f.prop.lift <= 0) {
        f.prop.lift = 0;
        if (!f.bounced && f.v > 60) {
          f.bounced = true;
          f.v = -f.v * 0.3;
          sfx('pouch');
          this.puff((f.prop.x + f.prop.width / 2), f.prop.y + T - 2, 5, '#ffe2ec');
        } else f.done = true;
      }
    }
    this.falling = this.falling.filter((f) => !f.done);
  }

  boughLands(f) {
    mark(f.flag);
    this.room.refreshShowsUp?.();
    this.freeBodies();
    sfx('thud');
    sfx('crumble');
    this.scene.shakeCamera?.(2, 0.3);
    for (const box of f.boxes) for (const t of boxTiles(box)) this.puff((t.x + 0.5) * T, (t.y + 1) * T - 3, 6, '#c9b08a');
  }

  puff(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      const r = hash(this.time * 53 + i + x);
      this.dust.push({ x: x + (r - 0.5) * 10, y, vx: (hash(r * 9 + i) - 0.5) * 50, vy: -(15 + hash(r * 3 + i) * 30), t: 0, life: 0.45 + r * 0.3, color });
    }
  }

  // --- Drawing ---

  // On the floor: the hidden paths' covers (and the path shimmering through while it shows), and petals lying.
  drawFloor(ctx) {
    const cam = this.scene.camera;
    for (const tree of this.trees) {
      if (tree.stones) { this.drawStones(ctx, tree, cam); continue; }
      const cover = tree.cover;
      if (!cover) continue;
      const left = tree.revealed;
      const shown = left <= 0 ? 0 : Math.min(1, (tree.revealFor - left) / 0.5, left / 1.4);
      // Flickering back as it goes: the last moments come and go.
      const flicker = left > 0 && left < 1.4 ? (Math.sin(left * 30) > 0 ? 0.15 : 0) : 0;
      const alpha = 1 - Math.max(0, shown - flicker);
      if (alpha > 0.01) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(cover.canvas, Math.round(cover.x - cam.x), Math.round(cover.y - cam.y));
        ctx.globalAlpha = 1;
      }
      if (shown > 0) {
        // Petals settled on the path, and a glint running along it.
        for (const [i, t] of cover.tiles.entries()) {
          const bx = t.x * T - cam.x;
          const by = t.y * T - cam.y;
          ctx.globalAlpha = shown * 0.5;
          ctx.strokeStyle = '#fff6fa';
          ctx.strokeRect(Math.round(bx) + 1.5, Math.round(by) + 1.5, T - 3, T - 3);
          ctx.globalAlpha = shown;
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = PETAL[(i + k) % 4];
            ctx.fillRect(Math.round(bx + 3 + hash(i * 7 + k) * 10), Math.round(by + 3 + hash(i * 11 + k * 3) * 10), 2, 1);
          }
          const run = ((this.time * 1.6 - i * 0.18) % 1.4 + 1.4) % 1.4;
          if (run < 0.25) {
            ctx.globalAlpha = shown * (1 - run / 0.25);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(bx + 7), Math.round(by + 6), 2, 2);
          }
          ctx.globalAlpha = 1;
        }
      }
    }
    for (const l of this.lying) {
      ctx.globalAlpha = Math.min(1, l.life / 0.6);
      ctx.fillStyle = l.color;
      ctx.fillRect(Math.round(l.x - cam.x), Math.round(l.y - cam.y), 2, 1);
    }
    ctx.globalAlpha = 1;
  }

  // (draft, 7 Dec 2026) Stones just under the water, while the petals show them: each a flat grey stone breaking
  // the surface, wet at its rim, petals settled on it, a ring on the water round it; fading in, flickering at the end.
  drawStones(ctx, tree, cam) {
    const left = tree.revealed;
    if (left <= 0) return;
    const shown = Math.min(1, tree.since / 0.5, left / 1.4);
    const flicker = left < 1.4 ? (Math.sin(left * 30) > 0 ? 0.35 : 0) : 0;
    const a = Math.max(0, shown - flicker);
    for (const [i, t] of tree.stones.entries()) {
      const bx = Math.round(t.x * T - cam.x);
      const by = Math.round(t.y * T - cam.y);
      const wob = Math.round(Math.sin(this.time * 2 + i) * 0.6);
      ctx.globalAlpha = a * 0.5;
      ctx.strokeStyle = '#d8f3fb';
      ctx.beginPath();
      ctx.ellipse(bx + 8, by + 9, 7 + ((this.time * 3 + i) % 2), 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#5f5a52';
      ctx.beginPath();
      ctx.ellipse(bx + 8, by + 9 + wob, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b8b2a8';
      ctx.beginPath();
      ctx.ellipse(bx + 8, by + 8 + wob, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dcd7ce';
      ctx.fillRect(bx + 5, by + 6 + wob, 4, 1);
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = PETAL[(i + k) % 4];
        ctx.fillRect(bx + 4 + Math.round(hash(i * 7 + k) * 7), by + 7 + wob + Math.round(hash(i * 11 + k * 3) * 2), 2, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Bramble: walking to the trunk, up it, shaking at the top, sliding down, hopping off.
  drawClimber(ctx, camera) {
    const r = this.run;
    if (!r) return;
    const frames = memberFrames('bramble');
    if (!frames) return;
    const sx = (x) => Math.round(x - camera.x);
    if (r.state === 'go' || r.state === 'hop') {
      const dir = r.state === 'hop' ? 'down' : r.facing ?? 'up';
      const f = r.state === 'hop' ? frames.downIdle : frames[`${dir}${Math.floor(r.age / 0.14) % 2 ? 'Step' : 'Idle'}`] ?? frames.upIdle;
      drawFootShadow(ctx, sx(r.x), Math.round(r.y - camera.y));
      ctx.drawImage(f, sx(r.x - f.width / 2), Math.round(r.y - r.z - f.height - camera.y));
      return;
    }
    // On the trunk: his back to us, legs going and hands over hands.
    const shaking = r.state === 'shake';
    const pull = r.state === 'up' ? Math.floor(r.age / 0.13) % 2 : shaking ? Math.floor(r.age / 0.09) % 2 : 0;
    const base = pull ? frames.upStep : frames.upIdle;
    const bob = shaking ? Math.round(Math.sin(r.t * 38) * 1.5) : 0;
    const left = sx(r.foot.x - base.width / 2) + (shaking ? r.tree.sway : Math.round(Math.sin(r.age * 9) * (r.state === 'up' ? 1 : 0)));
    const top = Math.round(r.foot.y - r.z - base.height - camera.y) + bob;
    const shadowA = clamp01(1 - r.z / 40) * 0.3;
    if (shadowA > 0.02) drawFootShadow(ctx, sx(r.foot.x), Math.round(r.foot.y - camera.y), shadowA);
    ctx.drawImage(base, left, top);
    // His hands gripping the trunk above his head: one higher than the other, swapping each pull.
    const hand = (x, y) => {
      ctx.fillStyle = '#120c1c';
      ctx.fillRect(x - 1, y - 1, 4, 4);
      ctx.fillStyle = '#f2d6b0';
      ctx.fillRect(x, y, 2, 2);
    };
    const high = shaking ? 0 : pull ? 1 : -1;
    hand(left + 3, top + 2 + (high > 0 ? -2 : 2));
    hand(left + 11, top + 2 + (high < 0 ? -2 : 2));
    // Up in the crown, blossom round his legs: he's in it, not standing on top of it.
    if (r.z > r.top * 0.8) {
      const k = clamp01((r.z - r.top * 0.8) / (r.top * 0.2));
      for (let i = 0; i < 9; i++) {
        const bx = left - 4 + hash(i * 3.1) * 24 + (shaking ? r.tree.sway : 0);
        const by = top + 13 + hash(i * 5.7) * 9;
        ctx.globalAlpha = k;
        ctx.fillStyle = CROWN[i % 4];
        ctx.fillRect(Math.round(bx), Math.round(by), 4 + Math.round(hash(i) * 3), 3);
      }
      ctx.globalAlpha = 1;
    }
  }

  // Over everyone: petals falling, dust, what's dropping out of the tree, the bough coming down.
  drawAir(ctx, camera) {
    for (const p of this.petals) {
      ctx.fillStyle = p.color;
      const flip = Math.sin(this.time * 7 + p.phase) > 0;
      ctx.fillRect(Math.round(p.x - camera.x), Math.round(p.y - p.z - camera.y), flip ? 2 : 1, flip ? 1 : 2);
    }
    for (const d of this.dust) {
      ctx.globalAlpha = 1 - d.t / d.life;
      ctx.fillStyle = d.color;
      ctx.fillRect(Math.round(d.x - camera.x), Math.round(d.y - camera.y), 2, 2);
    }
    ctx.globalAlpha = 1;
    for (const f of this.falling) {
      if (!f.bough) continue;
      const k = clamp01(f.t / f.seconds);
      const x = f.from.x + (f.to.x - f.from.x) * k;
      const y = f.from.y + (f.to.y - f.from.y) * k;
      const z = f.from.z * (1 - k * k);
      this.drawBough(ctx, x - camera.x, y - z - camera.y, k * 4.5);
    }
  }

  // A bough of blossom tumbling down: a dark branch, a twig off it, clusters of flowers.
  drawBough(ctx, cx, cy, angle) {
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.rotate(angle);
    ctx.fillStyle = '#4a2e22';
    ctx.fillRect(-10, -1, 20, 3);
    ctx.fillStyle = '#6b4430';
    ctx.fillRect(-10, -1, 20, 1);
    ctx.fillStyle = '#4a2e22';
    ctx.fillRect(2, -5, 2, 5);
    for (const [x, y, c] of [[-9, -3, 0], [-4, -4, 1], [3, -7, 2], [8, -3, 0], [9, 1, 3], [-7, 2, 1]]) {
      ctx.fillStyle = CROWN[c];
      ctx.fillRect(x - 2, y - 1, 4, 3);
    }
    ctx.restore();
  }

  // Standing at a tree's foot with Bramble: his key over your head, so you know you can.
  drawOver(ctx) {
    const scene = this.scene;
    if (this.run || scene.cutscene || scene.textbox?.isOpen) return;
    const ok = this.canStart();
    if (!ok) return;
    const p = scene.player;
    const cam = scene.camera;
    const bob = Math.round(Math.sin(this.time * 4) * 1.5);
    const x = Math.round(p.x - cam.x) - 5;
    const y = Math.round(p.y - cam.y) - 40 + bob;
    let key = promptName('swapB');
    if (typeof key !== 'string' || key.length > 2) key = 'E';
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(x - 1, y - 1, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, 10, 10);
    ctx.fillStyle = '#c43b3b';
    ctx.fillRect(x, y + 8, 10, 2);
    ctx.fillStyle = '#3a2418';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(key, x + 5, y + 4.5);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // For the play harness.
  describe() {
    return `trees ${this.trees.map((t) => `${t.spec.id}${this.saved.includes(t.spec.id) ? '*' : ''}`).join(' ')}${this.run ? ` (${this.run.state})` : ''}`;
  }
}
