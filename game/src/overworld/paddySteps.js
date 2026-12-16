import { TILE_SIZE as T } from '../config.js';
import { skillBonus } from '../characters/progress.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection } from '../engine/textLoader.js';
import { SCENES } from '../data/scenes/index.js';
import { TILES } from './tileset.js';
import { glideProblems } from './petalGlide.js';
import { petalWindOf } from './petalWeather.js';
import { hookLineReach } from './hookLines.js';
import { makeSprite, flipHorizontal } from '../engine/sprite.js';
import { animationFrame } from '../engine/animations.js';
import { PROP_SPRITES, PROP_PALETTE } from '../data/art/props.js';
import { PDS_PALETTE, tuneStoneRows, TUNE_MARKS } from '../data/art/paddyProps.js';

// THE PADDY STEPS' WATERWORKS (Chapter 7, area 3, draft 7 December 2026): the water-knockers and the water
// they send about, for the rooms of the Paddy Steps (`town: 'paddy'`, paddyTiles.js).
//
// KNOCKERS. A bamboo water-knocker by a channel, with a tune carved on the stone it strikes: long, short,
// short, say ('LSS'). Stand at it and knock it with Z: TAP Z for a short knock, HOLD Z (past HOLD seconds:
// the little meter over your head fills and turns gold) for a long one. Each right knock lights its mark on
// the stone; a wrong one just clacks, dull, and the marks go dark again. Knock the whole tune and the
// knocker does what it was put there for: it sets its lever (lifts a sluice, fills a channel, opens a gate),
// for good (it's kept in the save with the other levers).
//
//   knockers: [
//     { id: 'k1', x: 12, y: 6, tune: 'LSS', sets: 'k1_water' },
//     { id: 'k2', x: 20, y: 6, tune: 'SLSL', needs: 'k1_water', sets: 'k2_water', blank: true },
//   ],
//
//   id       a name for it
//   x, y     its TUNE STONE (the upright slab with the tune carved down it, paddyProps.js `pds_tune_stone`).
//            The knocker itself (`pds_knocker`, two tiles: the spout's stand, the basin, the bamboo on its
//            pin) stands on the two tiles beside it, its knocking end by the stone (`side: 'left'`, the
//            default, or 'right': then it's drawn the other way round). All three tiles are solid. You knock
//            it from the tile in front of any of them (below), or the stone's open side.
//   tune     its tune, L for long and S for short (2 to 6 knocks)
//   sets     the lever its tune sets (a name, like a sluice lever's: a gate's `opensWith`, a `waterSwaps`
//            entry or a valley `wet` prop can answer to it)
//   needs    (optional) a lever that has to be on for there to be water in it. Without it the tube's dry, and a
//            knock is only a little dry tok (`dryText`, a section of the room's text, the first time)
//   blank    (optional) no marks of its own carved on its stone (its tune is carved on another's: `carves`)
//   carves   (optional) another knocker's tune carved on this stone as well, under its own: [{ tune, for: id }]
//   answers  (optional) knocked right, it knocks a bit of tune back by itself ('LS'): three that answer make
//            one tune between them (the three knockers of ps_11; their gate opensWith all three levers)
//   scene    (optional) a scene to play the first time it's knocked right (it plays once)
//   text     (optional) a section of the room's text file to say when it's knocked right
//   duet     (optional, draft 6 Dec 2026) the id of a second knocker: its tune only takes with Bramble standing at
//            that one and knocking along (his field move KNOCK TOGETHER, `brambleKnocks`). Steer him there, swap back,
//            and knock: each of your knocks, he knocks his too. Without the move, or without him there, it's a
//            dull clack (`duetText`, a section of the room's text, the first time). A SECRET only: the route proof
//            never counts what a duet sets, so nothing on the way can need one.
//
// WATER SWAPS. Water that comes and goes with a lever, as tiles: a paddy that drains to show what's under it
// (`$` flooded to `;` mud, and whatever was under the water, a stone shelf, `B`), a channel that fills (`y`
// dry to `~` running). The room's tiles are the water as it starts; each swap says what the tiles become while
// its lever is on, and they go back when it's off (never onto anyone standing there: the water waits).
//
//   waterSwaps: [
//     { id: 'drain', lever: 'sluice', swaps: [{ x: 10, y: 8, w: 6, h: 4, tile: ';' }, { x: 13, y: 9, tile: 'B' }] },
//     { id: 'ch1', lever: 'k1_water', from: { x: 13, y: 7 }, swaps: [{ x: 13, y: 7, w: 1, h: 5, tile: '~' }] },
//   ],
//
//   lever   the lever it answers to ('!name': while it's OFF)
//   swaps   tile boxes and the letter each becomes while the lever's on
//   from    (optional) where the water comes in, for a channel filling: the water runs on from there
//
// Draining shows the water sinking away off the mud; filling shows the water running along from `from`.
// A glide across to something that's only there once a paddy's drained has `when: '<lever>'` (petalGlide.js):
// its edge only stirs, and Ves only takes you, while that lever's on.
//
// paddyProblems(data, room) is the room check: the knockers are where they can be knocked, their tunes are
// tunes, and the ROUTE PROOF: from the start, on foot, by glide, by every lever and knocker you can get to,
// by every tree Bramble can shake a stretch of stones out of (reveals with `onWater`, treeClimb.js), and only
// if the stones stay up long enough to walk across (walking, not running, with a second to spare), every
// knocker, glide edge, tree and door can be reached. tools/preview.html's room check runs it.

const TEXT = 'interactions/knockers.txt';
// Held this long (seconds), a knock is a LONG one. Under it, a short one.
export const HOLD = 0.3;
// (draft, 6 Dec 2026) KNOCKER'S EAR (the hero's field move, `knockEase`): a long knock needs that much less holding.
const holdFor = () => HOLD * (1 - Math.min(0.5, skillBonus('knockEase')));
// Between knocks: after this long with nothing, the marks go dark again and the tune starts over.
const FORGET = 4;
// A knocker left alone, with water in it, fills and tips by itself about this often.
const AMBIENT_EVERY = 5.5;
// The tune it knocks back: a long knock takes this long, a short one this.
const ANSWER_L = 0.75;
const ANSWER_S = 0.42;
const DRAIN_SECONDS = 1.8;
const FILL_SPEED = 9; // tiles a second the water runs along a channel
const WALK = 70; // the hero's walking speed (player.js), for the stones' timing
const SPARE = 1; // seconds to spare crossing the stones
const TIP_FRAME = 0.12; // seconds a frame of the knocker's tip

const STONE = ['#b8b2a8', '#c4beb4', '#aca69c'];
const STONE_HI = '#dcd7ce';
const STONE_LO = '#8a847a';
const STONE_DARK = '#5f5a52';
const CARVE = '#6e6960';
const LIT = '#ffd85a';
const LIT_HI = '#fff4c2';
const WRONG = '#e0705a';
const BAMBOO = '#8fae4e';
const WATER = '#7fc6e0';
const WATER_HI = '#d8f3fb';
const clamp01 = (k) => Math.max(0, Math.min(1, k));
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
const boxTiles = (b) => {
  const out = [];
  for (let y = b.y; y < b.y + (b.h ?? 1); y++) for (let x = b.x; x < b.x + (b.w ?? 1); x++) out.push({ x, y });
  return out;
};
const seen = () => (WORLD_STATE.seenScenes ??= []);

// The three tiles a knocker stands on: its tune stone, and the knocker's two beside it.
export function knockerTiles(spec) {
  const dir = spec.side === 'right' ? 1 : -1;
  return [{ x: spec.x, y: spec.y }, { x: spec.x + dir, y: spec.y }, { x: spec.x + 2 * dir, y: spec.y }];
}

// Where you can stand to knock it: in front of any of its tiles, or the stone's open side.
function knockSpots(spec) {
  const dir = spec.side === 'right' ? 1 : -1;
  return [...knockerTiles(spec).map((t) => ({ x: t.x, y: t.y + 1 })), { x: spec.x - dir, y: spec.y }];
}

// Is a lever name (or '!name') satisfied by `on` (a function)?
const leverSays = (name, on) => (name.startsWith('!') ? !on(name.slice(1)) : on(name));

// --- The room check, and the route proof ---

export function paddyProblems(data, room) {
  const problems = [];
  const knockers = data.knockers ?? [];
  const ids = new Set();
  for (const k of knockers) {
    const id = k.id ?? '(no id)';
    if (!k.id) problems.push('a knocker has no id');
    if (ids.has(k.id)) problems.push(`two knockers are called '${id}'`);
    ids.add(k.id);
    if (!/^[LS]{2,6}$/.test(k.tune ?? '')) problems.push(`knocker '${id}': its tune '${k.tune}' should be 2 to 6 of L and S`);
    if (k.answers && !/^[LS]{1,6}$/.test(k.answers)) problems.push(`knocker '${id}': it answers '${k.answers}', which isn't a tune`);
    if (!k.sets && !k.scene) problems.push(`knocker '${id}' does nothing: give it sets (a lever) or a scene`);
    for (const c of k.carves ?? []) {
      const other = knockers.find((o) => o.id === c.for);
      if (!other) problems.push(`knocker '${id}' carves a tune for '${c.for}', which isn't a knocker here`);
      else if (other.tune !== c.tune) problems.push(`knocker '${id}' carves '${c.tune}' for '${c.for}', but its tune is '${other.tune}'`);
    }
    if (k.blank && !knockers.some((o) => (o.carves ?? []).some((c) => c.for === k.id))) problems.push(`knocker '${id}' is blank, but no other stone has its tune carved on it`);
    if (k.duet && (k.duet === k.id || !knockers.some((o) => o.id === k.duet))) problems.push(`knocker '${id}' plays a duet with '${k.duet}', which isn't another knocker here`);
    for (const t of knockerTiles(k)) {
      if (!(t.x >= 0 && t.y >= 0 && t.x < room.width && t.y < room.height)) problems.push(`knocker '${id}' runs off the room at ${t.x},${t.y}`);
    }
  }
  for (const w of data.waterSwaps ?? []) {
    if (!w.lever) problems.push(`water swap '${w.id}' has no lever`);
    for (const s of w.swaps ?? []) if (!TILES[s.tile]) problems.push(`water swap '${w.id}': unknown tile '${s.tile}'`);
  }
  if (problems.length) return problems;
  // The glides' own checks (all but what they can reach: that's below, with the water in it).
  if (data.glides?.length) problems.push(...glideProblems({ ...data, doors: [] }, room).filter((p) => !p.includes('never get to')));
  const { reached, levers, shaken, crossings } = paddyRoute(data, room);
  problems.push(...crossings.filter((c) => c.problem).map((c) => c.problem));
  for (const k of knockers) {
    if (!knockSpots(k).some((s) => reached.has(`${s.x},${s.y}`))) problems.push(`knocker '${k.id}': you can never get to it`);
    else if (k.needs && !levers.has(k.needs)) problems.push(`knocker '${k.id}' needs '${k.needs}' for its water, and nothing you can get to turns it on`);
  }
  for (const g of data.glides ?? []) {
    if (!boxTiles(g.from).some((t) => reached.has(`${t.x},${t.y}`))) problems.push(`glide '${g.id}': you can never get to its edge`);
    if (g.when && !levers.has(g.when)) problems.push(`glide '${g.id}' waits on '${g.when}', which nothing you can get to turns on`);
  }
  for (const tree of data.climbTrees ?? []) {
    if (!shaken.has(tree.id)) problems.push(`tree '${tree.id}': you can never get to its foot`);
  }
  for (const door of data.doors ?? []) {
    if (!boxTiles(door).some((t) => reached.has(`${t.x},${t.y}`))) problems.push(`the door to '${door.to}' at ${door.x},${door.y} can't be reached from the start`);
  }
  return problems;
}

// Walks the room from its start, the way a player could: on foot (up a block only from one 12 lower at
// most), by glide, pulling every lever and knocking every knocker it gets to (so the water they send comes and
// goes), and over every stretch of stones a tree it gets to shows, if there's time to walk it. Returns the
// tiles reached, the levers on, the trees shaken and each stretch's timing.
export function paddyRoute(data, room) {
  const levers = new Set();
  const shaken = new Set();
  const crossings = [];
  const knockers = data.knockers ?? [];
  const blocked = new Set(knockers.flatMap((k) => knockerTiles(k).map((t) => `${t.x},${t.y}`)));
  const wind = petalWindOf(data);
  // (draft, 12 Dec 2026) Ves's hook lines (mt_9): getting on by a line's first post takes you to where its rides land.
  const hooks = data.hookLines?.length ? hookLineReach(data) : [];
  let reached = new Set();
  for (let round = 0; round < 12; round++) {
    const on = (name) => levers.has(name);
    // The tiles as the water stands with these levers.
    const letter = new Map();
    for (const w of data.waterSwaps ?? []) {
      if (!leverSays(w.lever, on)) continue;
      for (const s of w.swaps) for (const t of boxTiles(s)) letter.set(`${t.x},${t.y}`, s.tile);
    }
    const shown = new Set();
    const tileOf = (x, y) => letter.get(`${x},${y}`) ?? room.tileAt(x, y);
    const raise = (x, y) => TILES[tileOf(x, y)]?.raise ?? 0;
    const propBlocks = (x, y) => room.allProps.some((p) => {
      if (p.hidden && !p.wet && !p.opensWith) return false;
      if (!(x * T < p.x + p.width && x * T + T > p.x && y * T < p.y + p.height && y * T + T > p.y)) return false;
      if (p.wet) return p.wet.every((n) => leverSays(n, on));
      if (p.opensWith) return !p.opensWith.every(on);
      if (!p.showsUp || room.props.includes(p)) return !p.walkable || Boolean(p.solidSides);
      return false;
    });
    const stand = (x, y) => {
      if (x < 0 || y < 0 || x >= room.width || y >= room.height) return false;
      const k = `${x},${y}`;
      if (blocked.has(k)) return false;
      if (!shown.has(k) && TILES[tileOf(x, y)]?.solid) return false;
      return !propBlocks(x, y);
    };
    const walk = (from, extra = null) => {
      const seenTiles = new Set();
      const queue = [];
      const add = (x, y) => {
        const k = `${x},${y}`;
        if (seenTiles.has(k) || !(stand(x, y) || extra?.has(k))) return;
        seenTiles.add(k);
        queue.push([x, y]);
      };
      for (const f of from) add(f.x, f.y);
      while (queue.length) {
        const [x, y] = queue.shift();
        const h = raise(x, y);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          if (raise(nx, ny) - h > 12) continue;
          add(nx, ny);
        }
        for (const hk of hooks) {
          if (hk.when && !leverSays(hk.when, on)) continue;
          if (Math.abs(hk.from.x - x) > 1 || Math.abs(hk.from.y - y) > 1) continue;
          for (const land of hk.lands) add(land.x, land.y);
        }
        for (const g of data.glides ?? []) {
          if (g.when && !on(g.when)) continue;
          if (!boxTiles(g.from).some((t) => t.x === x && t.y === y)) continue;
          if (g.needs !== 2) add(g.to.x, g.to.y);
          if (wind.pattern.includes(2)) add((g.far ?? g.to).x, (g.far ?? g.to).y);
        }
      }
      return seenTiles;
    };
    reached = walk([data.playerStart]);
    // Stones a tree shows, for every tree whose foot you can stand at: can you get across in time? (Over
    // and over: one stretch can take you to the next tree.)
    const done = new Set();
    for (let pass = 0, grew = true; grew && pass < 8; pass++) {
      grew = false;
      for (const tree of data.climbTrees ?? []) {
        if (done.has(tree.id)) continue;
        const feet = [[0, 1], [-1, 0], [1, 0]].map(([dx, dy]) => ({ x: tree.x + dx, y: tree.y + dy })).filter((f) => reached.has(`${f.x},${f.y}`));
        if (!feet.length) continue;
        done.add(tree.id);
        shaken.add(tree.id);
        const r = tree.reveals;
        if (!r?.onWater) continue;
        const stones = new Set(r.tiles.flatMap(boxTiles).map((t) => `${t.x},${t.y}`));
        // The quickest way from the tree's foot, over its stones, to ground you couldn't reach before.
        const dist = new Map(feet.map((f) => [`${f.x},${f.y}`, 0]));
        const queue = feet.map((f) => [f.x, f.y]);
        let best = null;
        while (queue.length) {
          const [x, y] = queue.shift();
          const d = dist.get(`${x},${y}`);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            const k = `${nx},${ny}`;
            if (dist.has(k)) continue;
            const isStone = stones.has(k);
            if (!isStone && !stand(nx, ny)) continue;
            if (!isStone && !reached.has(k)) { best ??= { d: d + 1, at: k }; continue; }
            dist.set(k, d + 1);
            queue.push([nx, ny]);
          }
        }
        const seconds = r.seconds ?? 6;
        if (!best) {
          crossings.push({ tree: tree.id, problem: null, note: 'leads nowhere new' });
          continue;
        }
        const walkSeconds = (best.d * T) / WALK;
        const ok = walkSeconds + SPARE <= seconds;
        crossings.push({
          tree: tree.id, tiles: best.d, walkSeconds, seconds,
          problem: ok ? null : `tree '${tree.id}': walking over its stones takes ${walkSeconds.toFixed(1)} s and they show for ${seconds} s (wants ${SPARE} s to spare)`,
        });
        if (ok) { for (const k of stones) shown.add(k); grew = true; }
      }
      if (grew) reached = walk([data.playerStart], shown);
    }
    // Levers you can get to (from any side), and knockers with water in them.
    let more = false;
    for (const p of room.allProps) {
      if (!p.lever || levers.has(p.lever)) continue;
      const tx = p.x / T;
      const ty = p.y / T;
      if ([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => reached.has(`${tx + dx},${ty + dy}`))) { levers.add(p.lever); more = true; }
    }
    for (const k of knockers) {
      // (A duet needs Bramble's field move: never on the way, so the proof doesn't count it.)
      if (!k.sets || levers.has(k.sets) || k.duet) continue;
      if (k.needs && !on(k.needs)) continue;
      if (knockSpots(k).some((s) => reached.has(`${s.x},${s.y}`))) { levers.add(k.sets); more = true; }
    }
    if (!more) break;
    crossings.length = 0;
  }
  return { reached, levers, shaken, crossings };
}

// --- In the room ---

export function makePaddySteps(scene) {
  const data = scene.roomData;
  if (!data.knockers?.length && !data.waterSwaps?.length) return null;
  return new PaddySteps(scene, data);
}

export class PaddySteps {
  constructor(scene, data) {
    this.scene = scene;
    this.data = data;
    this.room = scene.room;
    this.time = 0;
    const problems = paddyProblems({ ...data, doors: [], glides: [], climbTrees: [] }, scene.room).filter((p) => !p.includes('never get to') && !p.includes('nothing you can get to'));
    if (problems.length) throw new Error(`Knockers in ${data.id}: ${problems.join('; ')}`);
    this.knockers = (data.knockers ?? []).map((spec) => ({ spec, input: [], idle: 0, clack: 0, tipAt: null, flash: 0, wrong: 0, ambient: 1 + Math.random() * AMBIENT_EVERY, solvedFlash: 0 }));
    // The knockers stand on their tiles.
    this.room.blockedTiles ??= new Set();
    for (const k of this.knockers) for (const t of knockerTiles(k.spec)) this.room.blockedTiles.add(`${t.x},${t.y}`);
    // The water as it stands now (the levers are kept in the save), put straight in.
    this.swaps = (data.waterSwaps ?? []).map((spec) => ({ spec, applied: false, orig: new Map() }));
    let changed = false;
    for (const s of this.swaps) if (this.wants(s)) { this.apply(s, true); changed = true; }
    if (changed) this.rerender();
    this.moves = [];        // water draining or running, being drawn
    this.press = null;      // Z held down at a knocker
    this.solving = null;    // a tune just knocked right, playing out
    const self = this;
    this.drawables = this.knockers.map((k) => ({ sortY: (k.spec.y + 1) * T, draw: (ctx, camera) => self.drawKnocker(ctx, camera, k) }));
    this.pictures = new Map();
  }

  get things() {
    return this.drawables;
  }

  get busy() {
    return Boolean(this.press || this.solving);
  }

  // --- The water ---

  wants(s) {
    return leverSays(s.spec.lever, (n) => this.room.isLeverOn(n));
  }

  apply(s, on) {
    const rows = this.room.tiles.map((row) => [...row]);
    const changed = [];
    if (on) {
      for (const box of s.spec.swaps) {
        for (const t of boxTiles(box)) {
          if (rows[t.y]?.[t.x] == null) continue;
          const k = `${t.x},${t.y}`;
          if (!s.orig.has(k)) s.orig.set(k, rows[t.y][t.x]);
          rows[t.y][t.x] = box.tile;
          changed.push(t);
        }
      }
    } else {
      for (const [k, letter] of s.orig) {
        const [x, y] = k.split(',').map(Number);
        rows[y][x] = letter;
        changed.push({ x, y });
      }
      s.orig.clear();
    }
    this.room.tiles = rows.map((row) => row.join(''));
    s.applied = on;
    return changed;
  }

  rerender() {
    const room = this.room;
    room.background = room.renderBackground();
    room.standing = room.findStandingTiles();
    room.tileLights = null;
  }

  bodies() {
    const scene = this.scene;
    return [scene.player, ...(scene.followers ?? []).filter((f) => !f.hidden), ...(scene.others ?? [])].filter(Boolean);
  }

  updateWater(dt) {
    for (const m of this.moves) m.t += dt;
    this.moves = this.moves.filter((m) => m.t < m.seconds);
    for (const s of this.swaps) {
      const want = this.wants(s);
      if (want === s.applied) continue;
      // Water coming back (or running in) never lands on anyone: it waits till they're out of the way.
      const tiles = want ? s.spec.swaps.flatMap((b) => boxTiles(b).filter(() => TILES[b.tile]?.solid)) : [...s.orig.keys()].map((k) => { const [x, y] = k.split(',').map(Number); return { x, y }; }).filter((t) => TILES[s.orig.get(`${t.x},${t.y}`)]?.solid);
      const inIt = this.bodies().some((b) => tiles.some((t) => b.x + 5 > t.x * T && b.x - 5 < (t.x + 1) * T && b.y > t.y * T && b.y - 6 < (t.y + 1) * T));
      if (inIt) continue;
      const old = this.room.background;
      const changed = this.apply(s, want);
      this.rerender();
      // Draining (water going off the tiles) or filling (water coming on): told by whether the new tiles are the solid ones.
      const filling = changed.some((t) => TILES[this.room.tileAt(t.x, t.y)]?.solid);
      const from = s.spec.from ?? changed[0];
      const dist = new Map();
      if (filling) {
        // How far along the water has to run to each tile (through the changed tiles, from where it comes in).
        const keys = new Set(changed.map((t) => `${t.x},${t.y}`));
        const queue = [[from.x, from.y]];
        dist.set(`${from.x},${from.y}`, 0);
        while (queue.length) {
          const [x, y] = queue.shift();
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const k = `${x + dx},${y + dy}`;
            if (!keys.has(k) || dist.has(k)) continue;
            dist.set(k, dist.get(`${x},${y}`) + 1);
            queue.push([x + dx, y + dy]);
          }
        }
      }
      const far = Math.max(1, ...dist.values());
      this.moves.push({ old, tiles: changed, filling, dist, t: 0, seconds: filling ? far / FILL_SPEED + 0.4 : DRAIN_SECONDS });
      sfx(filling ? 'channelFill' : 'paddyDrain');
      // Anyone who was standing where the water went is fine: the water waited. Anyone now on a tile that
      // just became solid some other way (it can't, but) is stepped off.
      this.scene.unstick?.();
    }
  }

  // --- Knocking ---

  // The knocker you're standing at, or null.
  knockerAt(body) {
    const [tx, ty] = body.tilePosition();
    return this.knockers.find((k) => knockSpots(k.spec).some((s) => s.x === tx && s.y === ty)) ?? null;
  }

  watered(k) {
    return !k.spec.needs || this.room.isLeverOn(k.spec.needs);
  }

  solved(k) {
    return k.spec.sets ? this.room.isLeverOn(k.spec.sets) : seen().includes(`knocked_${this.data.id}_${k.spec.id}`);
  }

  canKnock() {
    const scene = this.scene;
    const p = scene.player;
    if (!p || p.isAirborne || p.carrying || scene.cutscene || scene.ride || scene.hop || scene.climb || scene.rope || this.busy) return null;
    if (scene.textbox?.isOpen || scene.trees?.busy) return null;
    return this.knockerAt(p);
  }

  // Z at a knocker: you take hold of the bamboo. True if so (so Z doesn't also look at what's in front of you).
  tryKnock(input) {
    if (!input.wasPressed('confirm')) return false;
    const k = this.canKnock();
    if (!k) return false;
    this.press = { k, t: 0 };
    k.tipAt = null;
    this.scene.player.moving = false;
    // Face it.
    const p = this.scene.player;
    const [tx, ty] = p.tilePosition();
    p.facing = ty > k.spec.y ? 'up' : tx < k.spec.x ? 'right' : 'left';
    return true;
  }

  // A knock: long or short.
  knock(k, long) {
    // The tail comes down on the stone: CLACK.
    k.clack = long ? 0.3 : 0.18;
    k.idle = 0;
    k.ambient = AMBIENT_EVERY;
    if (!this.watered(k)) {
      sfx('knockDry');
      const flag = `knock_dry_${this.data.id}_${k.spec.id}`;
      if (!seen().includes(flag)) {
        seen().push(flag);
        const own = k.spec.dryText && textSection(this.data.textFile, k.spec.dryText);
        this.scene.textbox.open(own?.length ? own : textSection(TEXT, 'knock_dry'));
      }
      return;
    }
    sfx(long ? 'knockLong' : 'knockShort');
    if (this.solved(k)) { k.solvedFlash = 0.4; return; }
    // A duet: Bramble, standing at the other knocker, knocks along with you; without him it won't take.
    if (k.spec.duet) {
      const partner = this.duetPartner(k);
      if (!partner) {
        sfx('knockWrong');
        k.wrong = 0.55;
        k.wrongAt = k.input.length;
        k.input = [];
        const flag = `knock_duet_${this.data.id}_${k.spec.id}`;
        const own = k.spec.duetText && textSection(this.data.textFile, k.spec.duetText);
        if (own?.length && !seen().includes(flag)) { seen().push(flag); this.scene.textbox.open(own); }
        return;
      }
      partner.clack = k.clack;
      partner.flash = 0.35;
    }
    const want = k.spec.tune[k.input.length];
    const got = long ? 'L' : 'S';
    if (got !== want) {
      // A wrong one: just a dull clack, and the marks go dark.
      sfx('knockWrong');
      k.wrong = 0.55;
      k.wrongAt = k.input.length;
      k.input = [];
      return;
    }
    k.input.push(got);
    k.flash = 0.35;
    // Knocker's Ear: the tune stone hums back on a right knock.
    if (skillBonus('knockEase') > 0) sfx('ping');
    if (k.input.length === k.spec.tune.length) { k.input = []; this.solve(k); }
  }

  // The other knocker of a duet, if Bramble's standing at it (left there, not steered) and knows how.
  duetPartner(k) {
    if (!(skillBonus('brambleKnocks') > 0)) return null;
    const other = this.knockers.find((o) => o.spec.id === k.spec.duet);
    if (!other) return null;
    const kid = (this.scene.others ?? []).find((b) => b.skin === 'bramble' && !b.hidden);
    if (!kid) return null;
    const [tx, ty] = kid.tilePosition();
    return knockSpots(other.spec).some((s) => s.x === tx && s.y === ty) ? other : null;
  }

  solve(k) {
    sfx('knockTune');
    k.solvedFlash = 1;
    // Its answer, if it has one: a bit of tune knocked back by itself, after a breath.
    const beats = [];
    let at = 0.9;
    for (const c of k.spec.answers ?? '') {
      beats.push({ at, long: c === 'L' });
      at += c === 'L' ? ANSWER_L : ANSWER_S;
    }
    this.solving = { k, t: 0, beats, next: 0, end: (beats.length ? at + 0.2 : 0.7) };
  }

  finishSolve(k) {
    const scene = this.scene;
    const spec = k.spec;
    if (!spec.sets) seen().push(`knocked_${this.data.id}_${spec.id}`);
    let opened = [];
    let reset = [];
    if (spec.sets && !this.room.isLeverOn(spec.sets)) ({ opened, reset } = this.room.flipLever(spec.sets));
    // (draft, 8 Dec 2026, the Temple Woods' knocker court) A gate that wants its knockers `inOrder` (room.js): one
    // knocked out of turn puts every one of its levers back off. A dull clack and the gate's `resetText`; nothing else.
    if (reset.length) {
      sfx('knockWrong');
      const words = reset[0].resetText && textSection(this.data.textFile, reset[0].resetText);
      if (words?.length) scene.textbox.open(words);
      return;
    }
    if (opened.length) sfx('doorWood');
    const own = spec.text && textSection(this.data.textFile, spec.text);
    if (own?.length) scene.textbox.open(own);
    else if (opened.length && opened[0].openText) scene.textbox.open(textSection(this.data.textFile, opened[0].openText));
    const sceneData = spec.scene && SCENES[spec.scene];
    if (sceneData && !seen().includes(spec.scene)) {
      seen().push(spec.scene);
      if (scene.textbox.isOpen) scene.afterText = () => scene.playCutscene(sceneData);
      else scene.playCutscene(sceneData);
    }
  }

  // For the play harness and checks: knock a tune right now ('LSS'), as if by hand, at the knocker you're at.
  knockTune(tune, k = this.knockerAt(this.scene.player)) {
    if (!k) return false;
    for (const c of tune) this.knock(k, c === 'L');
    return true;
  }

  update(dt, input) {
    this.time += dt;
    this.updateWater(dt);
    const p = this.scene.player;
    const here = p ? this.knockerAt(p) : null;
    for (const k of this.knockers) {
      k.flash = Math.max(0, k.flash - dt);
      k.wrong = Math.max(0, k.wrong - dt);
      k.clack = Math.max(0, k.clack - dt);
      k.solvedFlash = Math.max(0, k.solvedFlash - dt * 0.8);
      if (k.input.length) {
        k.idle += dt;
        if (k.idle > FORGET || (here !== k && !this.press)) { k.input = []; k.idle = 0; }
      }
      // Left alone, with water in it: it fills, tips, and clacks down by itself now and then.
      // (The tip plays its frames, `pds_knocker_tip`: the clack is its fifth, about half a second in.)
      if (this.watered(k) && here !== k && !this.solving) {
        k.ambient -= dt;
        if (k.ambient <= 0) {
          k.ambient = AMBIENT_EVERY + Math.random();
          k.tipAt = this.time;
          k.tipClacked = false;
        }
      }
      if (k.tipAt !== null && !k.tipClacked && this.time - k.tipAt >= TIP_FRAME * 4) {
        k.tipClacked = true;
        if (p && Math.hypot(p.x / T - k.spec.x, p.y / T - k.spec.y) < 12) sfx('knockAmbient');
      }
      if (k.tipAt !== null && this.time - k.tipAt >= TIP_FRAME * 6) k.tipAt = null;
    }
    // Z held down: how long? Let go, and that's the knock.
    if (this.press) {
      const pr = this.press;
      pr.t += dt;
      if (!input?.isDown?.('confirm')) {
        this.press = null;
        this.knock(pr.k, pr.t >= holdFor());
      } else if (pr.t >= holdFor() && !pr.longShown) {
        pr.longShown = true;
        sfx('select');
      }
    }
    // A tune knocked right: its answer plays, then the water goes.
    if (this.solving) {
      const s = this.solving;
      s.t += dt;
      while (s.next < s.beats.length && s.t >= s.beats[s.next].at) {
        const b = s.beats[s.next++];
        s.k.clack = b.long ? 0.3 : 0.18;
        s.k.answerFlash = 0.4;
        sfx(b.long ? 'knockLong' : 'knockShort');
      }
      if (s.t >= s.end) {
        this.solving = null;
        this.finishSolve(s.k);
      }
    }
    for (const k of this.knockers) k.answerFlash = Math.max(0, (k.answerFlash ?? 0) - dt);
  }

  // --- Drawing ---

  // The water going: the old picture of those tiles over the new, fading (draining) or eaten away from where
  // the water comes in (filling), with a line of foam on the front.
  drawFloor(ctx) {
    const cam = this.scene.camera;
    for (const m of this.moves) {
      if (m.filling) {
        const front = m.t * FILL_SPEED;
        for (const t of m.tiles) {
          const d = m.dist.get(`${t.x},${t.y}`) ?? 0;
          if (d <= front - 1) continue;
          const part = clamp01(front - d + 1);
          // The part the water hasn't reached yet still shows dry.
          ctx.drawImage(m.old, t.x * T, t.y * T, T, T, Math.round(t.x * T - cam.x), Math.round(t.y * T - cam.y), T, T);
          if (part > 0) {
            ctx.globalAlpha = part;
            ctx.fillStyle = WATER_HI;
            for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(t.x * T - cam.x + 2 + ((i * 5 + Math.floor(this.time * 20)) % 12)), Math.round(t.y * T - cam.y + 3 + i * 3), 2, 1);
            ctx.globalAlpha = 1;
          }
        }
      } else {
        const k = clamp01(m.t / m.seconds);
        // Each tile lets its water go a moment apart, so it doesn't all vanish at once.
        for (const t of m.tiles) {
          const delay = ((t.x * 7 + t.y * 13) % 10) / 10 * 0.35;
          const a = 1 - ease(clamp01((k - delay) / (1 - 0.35)));
          if (a <= 0.01) continue;
          ctx.globalAlpha = a;
          ctx.drawImage(m.old, t.x * T, t.y * T, T, T, Math.round(t.x * T - cam.x), Math.round(t.y * T - cam.y), T, T);
          // Rings on the going water.
          ctx.fillStyle = WATER_HI;
          const r = (this.time * 2 + t.x * 0.3 + t.y * 0.7) % 1;
          ctx.fillRect(Math.round(t.x * T - cam.x + 4 + r * 6), Math.round(t.y * T - cam.y + 8), 3, 1);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  // A picture of a prop's rows (or any rows), made once and kept.
  picture(key, rows, palette, flip = false) {
    const k = `${key}|${flip ? 'f' : ''}`;
    if (!this.pictures.has(k)) {
      const img = makeSprite(rows, palette);
      this.pictures.set(k, flip ? flipHorizontal(img) : img);
    }
    return this.pictures.get(k);
  }

  // The knocker's look just now (paddyProps.js): held down while Z is (`pds_knocker_knock`: swung back, then
  // pressed), its tail just down on the stone after a knock, tipping by itself, filling, or dry.
  knockerLook(k) {
    if (this.press?.k === k) return animationFrame('pds_knocker_knock', this.press.t < 0.07 ? 0 : 0.2, 0.12, true);
    if (k.tipAt !== null) return animationFrame('pds_knocker_tip', this.time - k.tipAt, TIP_FRAME, true);
    if (!this.watered(k)) return null;
    return animationFrame('pds_knocker_fill', this.time, 0.4);
  }

  // A water-knocker (`pds_knocker`, two tiles) and its tune stone beside it, the marks lit as you go.
  drawKnocker(ctx, camera, k) {
    const spec = k.spec;
    const right = spec.side === 'right';
    const kx = (right ? spec.x + 1 : spec.x - 2) * T;
    const base = (spec.y + 1) * T;
    const sx = Math.round(kx - camera.x);
    const sy = Math.round(base - camera.y);
    if (sx < -48 || sx > 368 || sy < -10 || sy > 290) return;
    // The knocker: its frame for now (an animation's frames are made once by animations.js), the other way round
    // for a knocker on the right of its stone.
    let img;
    if (this.press?.k !== k && k.clack > 0) img = this.picture('pds_knocker_clack', PROP_SPRITES.pds_knocker_clack, PROP_PALETTE, right);
    else if (this.press?.k !== k && k.tipAt === null && !this.watered(k)) img = this.picture('pds_knocker_dry', PROP_SPRITES.pds_knocker_dry, PROP_PALETTE, right);
    else {
      const frame = this.knockerLook(k) ?? this.picture('pds_knocker', PROP_SPRITES.pds_knocker, PROP_PALETTE);
      img = right ? (this.flipped ??= new Map()).get(frame) ?? (() => { const f = flipHorizontal(frame); this.flipped.set(frame, f); return f; })() : frame;
    }
    ctx.drawImage(img, sx, sy - img.height);
    // The tune stone.
    const stone = this.stonePicture(k);
    ctx.drawImage(stone, Math.round(spec.x * T - camera.x), sy - stone.height);
  }

  // The tune stone as it should look now: its tune carved down it, the marks knocked so far lit gold (flashing
  // as it's knocked right, red-brown for a wrong one). A blank stone shows only what you've knocked on it. A stone
  // with another knocker's tune carved on it too has both, closer together, a little channel cut between them.
  stonePicture(k) {
    const spec = k.spec;
    const { lit, wrong } = this.stoneState(k);
    if (spec.carves?.length) return this.twoTuneStone(k, lit, wrong);
    const tune = spec.blank ? (this.solved(k) ? spec.tune : k.input.join('')) : spec.tune;
    const shown = spec.blank ? tune.length : lit;
    return this.picture(`stone:${tune}:${shown}:${wrong}`, tuneStoneRows(tune, shown, { wrong }), PDS_PALETTE);
  }

  stoneState(k) {
    if (k.wrong > 0) return { lit: 0, wrong: Math.floor(k.wrong * 12) % 2 === 0 };
    if (this.solved(k) || k.solvedFlash > 0) return { lit: k.solvedFlash > 0 && Math.floor(k.solvedFlash * 10) % 2 ? 0 : k.spec.tune.length, wrong: false };
    return { lit: k.input.length, wrong: false };
  }

  twoTuneStone(k, lit, wrong) {
    const spec = k.spec;
    const other = spec.carves[0].tune;
    // (A blank stone that carries another's tune, ps_11's middle one: its own shows only as it's knocked.)
    const own = spec.blank ? (this.solved(k) ? spec.tune : k.input.join('')) : spec.tune;
    const key = `stone2:${own}:${other}:${lit}:${wrong}:${spec.blank ? 1 : 0}`;
    if (this.pictures.has(key)) return this.pictures.get(key);
    const blank = makeSprite(tuneStoneRows('', 0), PDS_PALETTE);
    const c = Object.assign(document.createElement('canvas'), { width: blank.width, height: blank.height });
    const g = c.getContext('2d');
    g.drawImage(blank, 0, 0);
    const M = TUNE_MARKS;
    const mark = (ch, y, on, color) => {
      const len = ch === 'L' ? M.long : M.short;
      const x = Math.round(M.x - len / 2);
      g.fillStyle = on ? color : '#4e4a44';
      g.fillRect(x, y, len, 2);
      g.fillStyle = on ? LIT_HI : '#8a847a';
      g.fillRect(x, y + 1, len, 1);
    };
    // Its own tune at the top, three to a mark's room.
    [...own].forEach((ch, i) => mark(ch, M.y0 - 2 + i * 3, spec.blank || wrong || i < lit, wrong ? WRONG : LIT));
    // The little channel cut across under it, running off to the side.
    const cy = M.y0 - 2 + spec.tune.length * 3 + 1;
    g.fillStyle = '#4e4a44';
    g.fillRect(4, cy, 7, 1);
    g.fillRect(10, cy + 1, 2, 1);
    // The other's tune under that, never lit (it isn't this one's).
    [...other].forEach((ch, i) => mark(ch, cy + 3 + i * 3, false, LIT));
    this.pictures.set(key, c);
    return c;
  }

  // The marks: a dot for a short knock, a dash for a long one, for the close-up over the stone.
  marksRow(tune) {
    const dot = 4;
    const dash = 10;
    const gap = 3;
    const parts = [...tune].map((c) => ({ w: c === 'L' ? dash : dot, lit: false }));
    const width = parts.reduce((sum, part) => sum + part.w, 0) + gap * (parts.length - 1);
    return { parts, width, h: dot, gap };
  }

  drawRow(ctx, row, cx, cy, color) {
    let x = Math.round(cx - row.width / 2);
    for (const part of row.parts) {
      ctx.fillStyle = part.lit ? (color ?? LIT) : CARVE;
      ctx.fillRect(x, Math.round(cy - row.h / 2), part.w, row.h);
      if (part.lit && row.h > 2) { ctx.fillStyle = LIT_HI; ctx.fillRect(x, Math.round(cy - row.h / 2), part.w, 1); }
      x += part.w + row.gap;
    }
  }

  // How many of its own marks are lit just now in the close-up, and in what colour.
  litState(k) {
    if (this.solved(k) || k.solvedFlash > 0) return { lit: k.spec.tune.length, color: k.solvedFlash > 0 && Math.floor(k.solvedFlash * 10) % 2 ? LIT_HI : LIT };
    if (k.wrong > 0) return { lit: Math.floor(k.wrong * 12) % 2 ? (k.wrongAt ?? 0) + 1 : 0, color: WRONG };
    return { lit: k.input.length, color: k.flash > 0 ? LIT_HI : LIT };
  }

  // Over everything: at a knocker, the stone close up over it (its tune, and any other carved on it), a Z,
  // and while Z is held, the meter that says long or short.
  drawOver(ctx) {
    const scene = this.scene;
    if (scene.cutscene) return;
    const cam = scene.camera;
    const p = scene.player;
    const k = this.press?.k ?? this.solving?.k ?? (this.canKnock() || null);
    if (!k || !p) return;
    const spec = k.spec;
    // The close-up: a slab of the same stone, with its rows.
    const rows = [];
    if (!spec.blank) rows.push({ row: this.marksRow(spec.tune, 0, k, 'big'), own: true });
    else if (k.input.length || this.solved(k)) rows.push({ row: this.marksRow(this.solved(k) ? spec.tune : k.input.join(''), 0, k, 'big'), own: true, blank: true });
    for (const c of spec.carves ?? []) rows.push({ row: this.marksRow(c.tune, 0, k, 'big'), carved: c });
    if (rows.length) {
      const w = Math.max(...rows.map((r) => r.row.width + (r.carved ? 12 : 0))) + 12;
      const h = rows.length * 9 + 7;
      const cx = Math.round(spec.x * T + T / 2 - cam.x);
      const top = Math.round(spec.y * T - cam.y) - h - 14;
      ctx.fillStyle = STONE_DARK;
      ctx.fillRect(cx - w / 2 - 1, top - 1, w + 2, h + 2);
      ctx.fillStyle = STONE[1];
      ctx.fillRect(cx - w / 2, top, w, h);
      ctx.fillStyle = STONE_HI;
      ctx.fillRect(cx - w / 2, top, w, 1);
      ctx.fillStyle = STONE_LO;
      ctx.fillRect(cx - w / 2, top + h - 1, w, 1);
      rows.forEach((r, i) => {
        const cy = top + 6 + i * 9;
        if (r.own) {
          const { lit, color } = r.blank ? { lit: r.row.parts.length, color: this.solved(k) ? LIT : LIT_HI } : this.litState(k);
          r.row.parts.forEach((part, j) => { part.lit = j < lit; });
          this.drawRow(ctx, r.row, cx, cy, color);
        } else {
          // Another knocker's tune, cut under a little channel mark (water running off to the side).
          const x0 = Math.round(cx - r.row.width / 2) - 8;
          ctx.fillStyle = CARVE;
          ctx.fillRect(x0, cy, 5, 1);
          ctx.fillRect(x0 + 4, cy - 2, 1, 2);
          ctx.fillRect(x0 + 3, cy - 1, 1, 1);
          this.drawRow(ctx, r.row, cx + 4, cy, LIT);
        }
      });
    }
    // Z over your head, and while it's held, the meter.
    const bob = Math.round(Math.sin(this.time * 4) * 1.5);
    const hx = Math.round(p.x - cam.x);
    const hy = Math.round(p.y - cam.y) - 40;
    if (this.press) {
      const t = this.press.t;
      const long = t >= holdFor();
      const fill = clamp01(t / holdFor());
      ctx.fillStyle = '#2a2018';
      ctx.fillRect(hx - 11, hy + 2, 22, 7);
      ctx.fillStyle = '#4a3c2e';
      ctx.fillRect(hx - 10, hy + 3, 20, 5);
      // Short, up to the notch; long, the whole bar lit gold.
      ctx.fillStyle = long ? LIT : '#ffffff';
      ctx.fillRect(hx - 10, hy + 3, long ? 20 : Math.round(fill * 9), 5);
      ctx.fillStyle = '#2a2018';
      ctx.fillRect(hx - 1, hy + 2, 1, 7);
      // A dot under the short end, a dash under the long.
      ctx.fillStyle = long ? CARVE : '#ffffff';
      ctx.fillRect(hx - 7, hy + 11, 2, 2);
      ctx.fillStyle = long ? LIT : CARVE;
      ctx.fillRect(hx + 2, hy + 11, 6, 2);
    } else if (!this.solving) {
      const x = hx - 5;
      const y = hy + bob;
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x - 1, y - 1, 12, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, 10, 10);
      ctx.fillStyle = BAMBOO;
      ctx.fillRect(x, y + 8, 10, 2);
      ctx.fillStyle = '#3a2418';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Z', x + 5, y + 4.5);
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
    }
  }

  // For the play harness.
  describe() {
    const ks = this.knockers.map((k) => `${k.spec.id}${this.solved(k) ? '*' : ''}${k.input.length ? `(${k.input.join('')})` : ''}${this.watered(k) ? '' : '[dry]'}`).join(' ');
    const ws = this.swaps.map((s) => `${s.spec.id}${s.applied ? '+' : '-'}`).join(' ');
    return `knockers ${ks || '-'} | water ${ws || '-'}${this.press ? ' (holding)' : ''}${this.solving ? ' (answering)' : ''}`;
  }
}
