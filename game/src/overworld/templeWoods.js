import { TILE_SIZE as T } from '../config.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { sfx } from '../audio/music.js';
import { textSection, textFile, variantSection } from '../engine/textLoader.js';
import { SCENES } from '../data/scenes/index.js';
import { inParty } from '../characters/party.js';
import { hasGear, giveGear } from '../data/gear.js';
import { animationFrame } from '../engine/animations.js';
import { makeSprite } from '../engine/sprite.js';
import { PROP_SPRITES, PROP_PALETTE } from '../data/art/props.js';
import { TILES } from './tileset.js';
import { petalWindOf } from './petalWeather.js';
import { drawHangingRope } from './ropeClimb.js';
import { promptName } from '../engine/input.js';

// THE TEMPLE WOODS' WORKINGS (Chapter 7, area 6, draft 8 December 2026). Three small systems for the climb to the
// bell house, each a room field, and the route proof for all of them (templeProblems, run by tools/preview.html's
// room check). Words in text/interactions/temple_woods_systems.txt (a room can give its own: `text` sections of the
// room's own file where noted).
//
// 1. SHUTTERS (tw_8, the pagoda's middle floor). Wooden shutters in the walls; Z on one (standing in front of it,
//    facing it) opens or shuts it. The wind outside presses on some walls (`shutterWind`). With a shutter open on a
//    windward wall AND the one straight across from it open (same row for east/west walls, same column for
//    north/south), the petal wind blows straight through the floor between them, in a LANE three tiles wide; you
//    see petals streaming along it. A glide whose edge is in a lane blowing its way goes as usual. Anywhere else
//    Ves won't go (she says why, drily, once each kind a visit). The shutters can always be shut again, and they
//    start as the room says every time you come in (nothing is saved), so a wrong pair never strands anyone.
//
//      shutterWind: ['east', 'south'],      the walls the wind outside presses on (never two opposite walls)
//      shutterLane: 1,                      (optional) how many tiles either side of the line the draught fills
//      shutters: [
//        { id: 'e1', x: 23, y: 8, side: 'east' },              a shutter in the east wall, its tile 23,8 (the wall)
//        { id: 'w1', x: 2, y: 8, side: 'west', open: true },  starts open
//      ],
//
//      shutterAlone: true,                  (draft, 9 Dec 2026) ONE open windward shutter is enough: the wind comes in
//                                           through it and straight across the floor to the far wall (no partner
//                                           shutter needed). tw_8 uses this: you see the whole draught at once.
//
//    Feedback (draft, 9 Dec 2026): a shut shutter on a windward wall rattles in its frame and leaks a petal or two
//    (the wind's leaning on it); opening one sends a burst of petals right across its lane, the lane keeps a stream
//    of petals and streaks on the floor, and a glide edge only glows bright while a draught is carrying it
//    (petalGlide.js). The first draught of a save, Ves says so (`shutter_first_draught`).
//
//    `side` is the wall it's in: you stand on the tile inside it (west: x+1; east: x-1; north: y+1; south: y-1),
//    facing it. Art: `twp_shutter` / `twp_shutter_open` (or `twp_shutter_<side>` / `twp_shutter_<side>_open` if
//    they're drawn per wall), from the foundations builder; a plain wooden stand-in until they exist.
//    A glide's way is its biggest step from edge to landing: left, right, up or down (a glide in a shutter room may
//    go up or down the screen too). The room's `petalWind` still sets the gusts' rhythm (and its big gusts), but
//    not their direction.
//
// 2. THE STONE BALL (tw_13). Z on a marked spot on the ridge, holding the Gate Twins' stone ball
//    (`twins_stone_ball`), and you let it go: it rolls off the edge, drops onto the ice round the striking log,
//    the ice cracks, and the flag is set (as a seen scene), so the room's `tileSwaps` and props `after`/`until`
//    it change (the log free on its ropes, swinging). The ball bounces off the roof and rolls back to you: it's
//    kept (a keepsake). Without it, one plain line.
//
//      stoneBall: {
//        x: 20, y: 3,                  the spot you stand on (a worn notch in the ridge is drawn on it)
//        facing: 'down',               (optional) the way you face to let it go (default down)
//        at: { x: 20, y: 9 },          where it lands: the middle of the ice
//        sets: 'tw_log_freed',         the flag (seen scene) it sets
//        text: 'ball_dropped',         (optional) a section of the room's file instead of ours, after it lands
//        standIn: { x: 18, y: 9, w: 5 },  (optional) draw a stand-in iced log there (before) and a swinging one
//                                         (after), for test rooms and until the real props exist
//      },
//
// 3. THE BELL ROPE (tw_13, the climb finale). Bramble's last climb: up the bell rope to the roof hatch. Stand at the
//    rope's foot (on it, or either side) with him and press E. Then the arrows steer HIM: up and down the ropes,
//    left and right along the beams between them. Some bits of rope are iced: climb onto one and he slips, sliding
//    down that rope to the next beam (or to the floor: then he's off it, and you start again). Get him to the hatch
//    and he shoves it open and lets the rope ladder down (the lever `sets` goes on, so a gate prop with
//    `opensWith: [sets]` and `ladder: rows` drops, the Dune Top's rope ladder: room.js ladderAt), and the hero and
//    Ves climb up after him. E lets go any time (he slides back down).
//
//      bellRope: {
//        foot: { x: 12, y: 15 },                 the bottom of the climb (on a rope's bottom tile)
//        ropes: [{ x: 12, top: 6, bottom: 15 }, { x: 16, top: 4, bottom: 11 }],   tile columns he can climb
//        beams: [{ y: 11, x: 12, w: 5 }, { y: 7, x: 12, w: 5 }],                  tile rows he can shuffle along
//        ice: [{ x: 12, y: 9 }, { x: 16, y: 6 }],  iced bits of rope (tiles on a rope, never a beam)
//        hatch: { x: 16, y: 4 },                 where the hatch is: the top of a rope
//        sets: 'tw_hatch',                       the lever he opens (the ladder's `opensWith`)
//        scene: 'tw_hatch_open',                 (optional) a scene to play once he's opened it, the first time
//        draw: true,                             (optional, default true) draw the ropes and the ice; false if the
//                                                room's own props show them
//        standIns: true,                         (optional) also draw stand-in beams and a hatch (test rooms)
//      },
//
// The route proof (templeProblems) walks the room the way a player could. In a room with shutters: every
// combination of the shutters you can get to, the glides each one lets go, and it checks that every door can be
// reached from every way in (the room's start and every door into it from other rooms) and that nothing you can
// do strands you where no door can be reached. Anywhere else: on foot, pulling levers, shaking climb trees (their
// `knocks` and `drops`; a tree that `teaches` crowns goes across to its pair), letting the stone ball go, the
// bell rope (round the ice) and the ladder it drops, over and over, and every door, tree and spot must be reached.

const TEXT = 'interactions/temple_woods_systems.txt';
const SIDES = { west: [1, 0, 'left'], east: [-1, 0, 'right'], north: [0, 1, 'up'], south: [0, -1, 'down'] };
const OPPOSITE = { west: 'east', east: 'west', north: 'south', south: 'north' };
// The way the draught blows from each windward wall.
const BLOWS = { east: 'left', west: 'right', north: 'down', south: 'up' };
const PETAL = ['#ffc6da', '#f9a9c6', '#ffe2ec', '#ee8db2', '#ffffff'];
const ICE = '#d8f0fb';
const ICE_HI = '#ffffff';
const ICE_LO = '#9cc8e0';
const STONE = '#8e8a84';
const STONE_HI = '#c4c0b8';
const STONE_LO = '#5e5a54';
const WOOD = '#6b4a32';
const WOOD_HI = '#9a6e48';
const WOOD_LO = '#3a2618';
const CLIMB_STEP = 0.2;   // seconds a tile, up or down the rope
const SHUFFLE_STEP = 0.16; // along a beam
const SLIP_SPEED = 9;      // tiles a second, sliding down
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
const covers = (b, tx, ty) => tx >= b.x && tx < b.x + (b.w ?? 1) && ty >= b.y && ty < b.y + (b.h ?? 1);
const seenList = () => (WORLD_STATE.seenScenes ??= []);
const mark = (flag) => { if (flag && !seenList().includes(flag)) seenList().push(flag); };

// --- Shutters: where you stand, and the lanes of wind ---

export const shutterStand = (s) => ({ x: s.x + SIDES[s.side][0], y: s.y + SIDES[s.side][1] });
export const shutterFacing = (s) => SIDES[s.side][2];

// The way a glide goes: its biggest step from edge to landing.
export function glideWay(g) {
  const from = boxTiles(g.from)[0];
  const dx = g.to.x - from.x;
  const dy = g.to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

// The lanes of wind with these shutters open (a Set of ids): [{ dir, box, from, to }]. A lane runs between a
// windward shutter and the one straight across from it, both open.
export function shutterLanes(data, open) {
  const list = data.shutters ?? [];
  const windward = new Set(data.shutterWind ?? []);
  const half = data.shutterLane ?? 1;
  const lanes = [];
  // (draft, 9 Dec 2026) `shutterAlone`: each open windward shutter blows straight across to the far wall by itself.
  if (data.shutterAlone) {
    const wall = (x, y) => {
      const c = data.tiles?.[y]?.[x];
      return c == null || c === '#' || c === 'h';
    };
    for (const s of list) {
      if (!open.has(s.id) || !windward.has(s.side) || !SIDES[s.side]) continue;
      const [sx, sy] = SIDES[s.side];
      const first = { x: s.x + sx, y: s.y + sy };
      let last = { ...first };
      while (!wall(last.x + sx, last.y + sy)) last = { x: last.x + sx, y: last.y + sy };
      const dir = BLOWS[s.side];
      const box = (dir === 'left' || dir === 'right')
        ? { x: Math.min(first.x, last.x), y: s.y - half, w: Math.abs(first.x - last.x) + 1, h: half * 2 + 1 }
        : { x: s.x - half, y: Math.min(first.y, last.y), w: half * 2 + 1, h: Math.abs(first.y - last.y) + 1 };
      lanes.push({ dir, box, from: s, to: null });
    }
    return lanes;
  }
  for (const s of list) {
    if (!open.has(s.id) || !windward.has(s.side)) continue;
    const across = list.filter((o) => o !== s && open.has(o.id) && o.side === OPPOSITE[s.side]
      && ((s.side === 'east' || s.side === 'west') ? o.y === s.y : o.x === s.x));
    for (const o of across) {
      const dir = BLOWS[s.side];
      let box;
      if (dir === 'left' || dir === 'right') {
        const x0 = Math.min(s.x, o.x) + 1;
        box = { x: x0, y: s.y - half, w: Math.max(s.x, o.x) - x0, h: half * 2 + 1 };
      } else {
        const y0 = Math.min(s.y, o.y) + 1;
        box = { x: s.x - half, y: y0, w: half * 2 + 1, h: Math.max(s.y, o.y) - y0 };
      }
      lanes.push({ dir, box, from: s, to: o });
    }
  }
  return lanes;
}

// Does the wind carry this glide from this tile, with these lanes blowing?
const windCarries = (lanes, g, tx, ty) => lanes.some((l) => l.dir === glideWay(g) && covers(l.box, tx, ty));

// --- The route proof ---

function standable(room, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= room.width || ty >= room.height) return false;
  if (room.isSolidTile(tx, ty)) return false;
  return !room.collides(tx * T + 4, ty * T + 9, tx * T + 12, ty * T + 15, true);
}

// Every way into the room: its start, and where each door into it from another room sets you down.
function entries(data, rooms) {
  const out = [{ at: data.playerStart, from: 'the start' }];
  for (const other of Object.values(rooms ?? {})) {
    if (!other || other.id === data.id) continue;
    for (const d of other.doors ?? []) {
      if (d.to === data.id && d.spawn && !d.planned) out.push({ at: d.spawn, from: `the door from ${other.id}` });
    }
  }
  return out;
}

// The shutters' route proof: states are (where you came down, which shutters are open).
export function shutterProblems(data, room, rooms = null) {
  const problems = [];
  const list = data.shutters ?? [];
  const windward = data.shutterWind ?? [];
  const ids = new Set();
  for (const s of list) {
    const id = s.id ?? '(no id)';
    if (!s.id) problems.push('a shutter has no id');
    if (ids.has(s.id)) problems.push(`two shutters are called '${id}'`);
    ids.add(s.id);
    if (!SIDES[s.side]) { problems.push(`shutter '${id}': side should be west, east, north or south, not '${s.side}'`); continue; }
    const stand = shutterStand(s);
    if (!standable(room, stand.x, stand.y)) problems.push(`shutter '${id}': nowhere to stand in front of it (${stand.x},${stand.y} for one in the ${s.side} wall)`);
  }
  if (list.length > 10) problems.push(`${list.length} shutters: 10 at most (the route proof tries every combination)`);
  for (const w of windward) if (!SIDES[w]) problems.push(`shutterWind: '${w}' isn't a wall (west, east, north, south)`);
  for (const w of windward) if (windward.includes(OPPOSITE[w])) problems.push(`shutterWind: the wind can't press on both the ${w} and the ${OPPOSITE[w]} walls`);
  if (!windward.length) problems.push('shutterWind: say which walls the wind presses on (e.g. [\'east\'])');
  // Every glide must be able to get its wind from some pair.
  const allOpen = new Set(list.map((s) => s.id));
  const anyLanes = shutterLanes(data, allOpen);
  for (const g of data.glides ?? []) {
    if (!g.from || !g.to) continue;
    if (!boxTiles(g.from).some((t) => windCarries(anyLanes, g, t.x, t.y))) problems.push(`glide '${g.id}' (going ${glideWay(g)}) never has a wind: no windward shutter and the one across from it make a lane over its edge blowing that way`);
  }
  if (problems.length) return problems;

  const n = list.length;
  const bit = new Map(list.map((s, i) => [s.id, 1 << i]));
  const startMask = list.reduce((m, s) => (s.open ? m | bit.get(s.id) : m), 0);
  const openOf = (mask) => new Set(list.filter((s) => mask & bit.get(s.id)).map((s) => s.id));
  const wind = petalWindOf(data);
  const big = wind.pattern.includes(2);
  // On foot from a tile (shutters don't change the floor): kept per tile.
  const footCache = new Map();
  const foot = (at) => {
    const key = `${at.x},${at.y}`;
    if (footCache.has(key)) return footCache.get(key);
    const reached = new Set();
    const queue = [];
    const add = (x, y) => {
      const k = `${x},${y}`;
      if (reached.has(k) || !standable(room, x, y)) return;
      reached.add(k);
      queue.push([x, y]);
    };
    add(at.x, at.y);
    while (queue.length) {
      const [x, y] = queue.shift();
      const h = room.raiseAt(x, y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (room.raiseAt(x + dx, y + dy) - h > 12) continue;
        add(x + dx, y + dy);
      }
    }
    footCache.set(key, reached);
    return reached;
  };
  const doorTiles = (d) => boxTiles(d).map((t) => `${t.x},${t.y}`);
  const doors = data.doors ?? [];
  // The states and where each leads.
  const graph = new Map();
  const explore = (at, mask) => {
    const out = [];
    const queue = [[at, mask]];
    const keyOf = (a, m) => `${a.x},${a.y}|${m}`;
    const local = new Set([keyOf(at, mask)]);
    while (queue.length) {
      const [a, m] = queue.shift();
      const k = keyOf(a, m);
      out.push(k);
      if (graph.has(k)) {
        // Seen from another way in: go on through what it already leads to.
        for (const nk of graph.get(k).next) {
          if (local.has(nk)) continue;
          local.add(nk);
          const [xy, nm] = nk.split('|');
          const [nx, ny] = xy.split(',').map(Number);
          queue.push([{ x: nx, y: ny }, Number(nm)]);
        }
        continue;
      }
      const tiles = foot(a);
      const next = [];
      // Open or shut any shutter you can stand in front of.
      for (const s of list) {
        const st = shutterStand(s);
        if (tiles.has(`${st.x},${st.y}`)) next.push([a, m ^ bit.get(s.id)]);
      }
      // Any glide whose edge you can stand on, with the wind blowing its way there.
      const lanes = shutterLanes(data, openOf(m));
      for (const g of data.glides ?? []) {
        if (g.when) continue;
        if (!boxTiles(g.from).some((t) => tiles.has(`${t.x},${t.y}`) && windCarries(lanes, g, t.x, t.y))) continue;
        if (g.needs !== 2) next.push([g.to, m]);
        if (big) next.push([g.far ?? g.to, m]);
      }
      const doorsHere = doors.filter((d) => doorTiles(d).some((t) => tiles.has(t)));
      graph.set(k, { next: next.map(([na, nm]) => keyOf(na, nm)), doors: doorsHere, tiles, mask: m });
      for (const [na, nm] of next) {
        const nk = keyOf(na, nm);
        if (local.has(nk)) continue;
        local.add(nk);
        queue.push([na, nm]);
      }
    }
    return out;
  };
  // Can a door be reached from each state? (Worked backwards to a fixed point.)
  const canLeave = new Map();
  const settle = () => {
    let changed = true;
    while (changed) {
      changed = false;
      for (const [k, s] of graph) {
        if (canLeave.get(k)) continue;
        if (s.doors.length || s.next.some((nk) => canLeave.get(nk))) { canLeave.set(k, true); changed = true; }
      }
    }
  };
  const glideUsed = new Set();
  const shutterTouched = new Set();
  for (const entry of entries(data, rooms)) {
    if (!standable(room, entry.at.x, entry.at.y)) { problems.push(`${entry.from} sets you down at ${entry.at.x},${entry.at.y}, which isn't ground you can stand on`); continue; }
    const states = explore(entry.at, startMask);
    const doorsReached = new Set(states.flatMap((k) => graph.get(k).doors));
    for (const d of doors) {
      if (data.shutterOneWay || doorsReached.has(d)) continue;
      problems.push(`from ${entry.from} (${entry.at.x},${entry.at.y}) the door to '${d.to}' at ${d.x},${d.y} can never be reached, whatever's opened`);
    }
    for (const k of states) {
      const s = graph.get(k);
      for (const sh of list) { const st = shutterStand(sh); if (s.tiles.has(`${st.x},${st.y}`)) shutterTouched.add(sh.id); }
      const lanes = shutterLanes(data, openOf(s.mask));
      for (const g of data.glides ?? []) if (boxTiles(g.from).some((t) => s.tiles.has(`${t.x},${t.y}`) && windCarries(lanes, g, t.x, t.y))) glideUsed.add(g.id);
    }
  }
  settle();
  const stuck = [...graph.entries()].filter(([k]) => !canLeave.get(k));
  if (stuck.length) {
    const [k, s] = stuck[0];
    const at = k.split('|')[0];
    const open = [...openOf(s.mask)].join(', ') || 'none';
    problems.push(`a player can get stuck: at ${at} (shutters open: ${open}) no door can ever be reached again (${stuck.length} such states)`);
  }
  for (const g of data.glides ?? []) if (!g.when && !glideUsed.has(g.id)) problems.push(`glide '${g.id}' can never be used: you never get to its edge with its wind blowing`);
  for (const s of list) if (!shutterTouched.has(s.id) && !s.open) problems.push(`shutter '${s.id}' can never be got to (and it starts shut, so it's never any use)`);
  return problems;
}

// The rest of the area's route proof (no shutters): on foot, levers, climb trees, the stone ball, the bell rope.
export function templeRoute(data, room) {
  const flags = new Set(WORLD_STATE.seenScenes ?? []);
  const levers = new Set();
  const shaken = new Set();
  const things = { ball: false, rope: false, hatch: false };
  const trees = data.climbTrees ?? [];
  const props = room.allProps ?? [];
  let reached = new Set();
  for (let round = 0; round < 16; round++) {
    const letter = new Map();
    for (const swap of data.tileSwaps ?? []) {
      if (![swap.after].flat().some((f) => flags.has(f))) continue;
      for (const t of boxTiles(swap)) letter.set(`${t.x},${t.y}`, swap.tile);
    }
    const tileOf = (x, y) => letter.get(`${x},${y}`) ?? room.tileAt(x, y);
    const raise = (x, y) => TILES[tileOf(x, y)]?.raise ?? 0;
    const shows = (p) => {
      const s = p.showsUp ?? {};
      if (s.after && ![s.after].flat().some((f) => flags.has(f))) return false;
      if (s.until && [s.until].flat().some((f) => flags.has(f))) return false;
      return true;
    };
    const gateOpen = (p) => p.opensWith && p.opensWith.every((name) => levers.has(name));
    const ladder = (x, y) => props.some((p) => p.ladder && gateOpen(p) && shows(p) && x === p.x / T && y <= p.y / T && y > p.y / T - p.ladder);
    const propBlocks = (x, y) => props.some((p) => {
      if (!shows(p)) return false;
      if (!(x * T < p.x + p.width && x * T + T > p.x && y * T < p.y + p.height && y * T + T > p.y)) return false;
      if (p.ladder && gateOpen(p)) return false;
      if (p.opensWith) return !gateOpen(p);
      return !p.walkable || Boolean(p.solidSides);
    });
    const stand = (x, y) => {
      if (x < 0 || y < 0 || x >= room.width || y >= room.height) return false;
      if (ladder(x, y)) return true;
      if (TILES[tileOf(x, y)]?.solid) return false;
      return !propBlocks(x, y);
    };
    reached = new Set();
    const queue = [];
    const add = (x, y) => {
      const k = `${x},${y}`;
      if (reached.has(k) || !stand(x, y)) return;
      reached.add(k);
      queue.push([x, y]);
    };
    add(data.playerStart.x, data.playerStart.y);
    while (queue.length) {
      const [x, y] = queue.shift();
      const h = raise(x, y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        // Up and down a rope ladder, whatever the heights.
        if (!ladder(x, y) && !ladder(nx, ny) && raise(nx, ny) - h > 12) continue;
        add(nx, ny);
      }
      for (const g of data.glides ?? []) {
        if (g.when || !covers(g.from, x, y)) continue;
        if (g.needs !== 2) add(g.to.x, g.to.y);
        if (petalWindOf(data).pattern.includes(2)) add((g.far ?? g.to).x, (g.far ?? g.to).y);
      }
    }
    const at = (x, y) => reached.has(`${x},${y}`);
    let more = false;
    const set = (flag) => { if (flag && !flags.has(flag)) { flags.add(flag); more = true; } };
    // Climb trees with a foot you can stand at (and their crowns' pairs, if this one teaches the way across).
    for (const tree of trees) {
      if (shaken.has(tree.id)) continue;
      if (![[0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => at(tree.x + dx, tree.y + dy))) continue;
      shaken.add(tree.id);
      set(tree.knocks);
      set(tree.drops);
      if (tree.teaches) {
        set(tree.teaches);
        for (const pair of data.crowns ?? []) {
          if (!pair.includes(tree.id)) continue;
          const other = trees.find((t) => t.id === pair.find((id) => id !== tree.id));
          if (other && !shaken.has(other.id)) { shaken.add(other.id); set(other.knocks); set(other.drops); }
        }
      }
      more = true;
    }
    // Levers you can get to.
    for (const p of props) {
      if (!p.lever || levers.has(p.lever) || !shows(p)) continue;
      const tx = p.x / T;
      const ty = p.y / T;
      if ([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => at(tx + dx, ty + dy))) { levers.add(p.lever); more = true; }
    }
    // The stone ball (you have it: the Twins give it on the way in).
    const ball = data.stoneBall;
    if (ball && !things.ball && at(ball.x, ball.y)) { things.ball = true; set(ball.sets); }
    // The bell rope: its foot, then up round the ice to the hatch.
    const rope = data.bellRope;
    if (rope && !things.rope && [[0, 0], [-1, 0], [1, 0], [0, 1]].some(([dx, dy]) => at(rope.foot.x + dx, rope.foot.y + dy))) {
      things.rope = true;
      if (ropeReach(rope).has(`${rope.hatch.x},${rope.hatch.y}`)) { things.hatch = true; levers.add(rope.sets); set(rope.scene); }
      more = true;
    }
    if (!more) break;
  }
  return { reached, flags, levers, shaken, things };
}

// The bell rope's spots he can get to from its foot without going onto ice (a Set of 'x,y').
export function ropeNodes(rope) {
  const nodes = new Set();
  for (const r of rope.ropes ?? []) for (let y = r.top; y <= r.bottom; y++) nodes.add(`${r.x},${y}`);
  for (const b of rope.beams ?? []) for (let x = b.x; x < b.x + b.w; x++) nodes.add(`${x},${b.y}`);
  return nodes;
}
const onRope = (rope, x, y) => (rope.ropes ?? []).find((r) => r.x === x && y >= r.top && y <= r.bottom) ?? null;
const onBeam = (rope, x, y) => (rope.beams ?? []).find((b) => b.y === y && x >= b.x && x < b.x + b.w) ?? null;
const iced = (rope, x, y) => (rope.ice ?? []).some((i) => i.x === x && i.y === y);
// Where he can go from a spot (before any slip).
function ropeMoves(rope, x, y) {
  const out = [];
  if (onRope(rope, x, y)) {
    if (onRope(rope, x, y - 1)) out.push(['up', x, y - 1]);
    if (onRope(rope, x, y + 1)) out.push(['down', x, y + 1]);
  }
  if (onBeam(rope, x, y)) {
    if (onBeam(rope, x - 1, y)) out.push(['left', x - 1, y]);
    if (onBeam(rope, x + 1, y)) out.push(['right', x + 1, y]);
  }
  return out;
}
export function ropeReach(rope) {
  const seen = new Set();
  const queue = [[rope.foot.x, rope.foot.y]];
  seen.add(`${rope.foot.x},${rope.foot.y}`);
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const [, nx, ny] of ropeMoves(rope, x, y)) {
      const k = `${nx},${ny}`;
      if (seen.has(k) || iced(rope, nx, ny)) continue;
      seen.add(k);
      queue.push([nx, ny]);
    }
  }
  return seen;
}

export function bellRopeProblems(data, room) {
  const rope = data.bellRope;
  const problems = [];
  if (!rope) return problems;
  for (const key of ['foot', 'hatch', 'sets']) if (!rope[key]) problems.push(`bellRope needs ${key}`);
  if (!rope.ropes?.length) problems.push('bellRope needs ropes');
  if (problems.length) return problems;
  if (!onRope(rope, rope.foot.x, rope.foot.y)) problems.push(`bellRope: its foot ${rope.foot.x},${rope.foot.y} isn't on a rope`);
  if (!onRope(rope, rope.hatch.x, rope.hatch.y)) problems.push(`bellRope: its hatch ${rope.hatch.x},${rope.hatch.y} isn't on a rope`);
  for (const i of rope.ice ?? []) {
    if (!onRope(rope, i.x, i.y)) problems.push(`bellRope: ice at ${i.x},${i.y} isn't on a rope (only rope ices)`);
    if (onBeam(rope, i.x, i.y)) problems.push(`bellRope: ice at ${i.x},${i.y} is where a beam crosses: put it on the rope between beams`);
    if (i.x === rope.foot.x && i.y === rope.foot.y) problems.push('bellRope: the foot is iced');
  }
  for (const b of rope.beams ?? []) {
    const ropesOn = (rope.ropes ?? []).filter((r) => r.x >= b.x && r.x < b.x + b.w && b.y >= r.top && b.y <= r.bottom);
    if (ropesOn.length < 2) problems.push(`bellRope: the beam at row ${b.y} (x ${b.x}-${b.x + b.w - 1}) should join two ropes`);
  }
  if (!ropeReach(rope).has(`${rope.hatch.x},${rope.hatch.y}`)) problems.push('bellRope: he can never get to the hatch round the ice');
  const ladders = (room.allProps ?? []).filter((p) => p.ladder && p.opensWith?.includes(rope.sets));
  if (!ladders.length) problems.push(`bellRope: no rope ladder opens with '${rope.sets}' (a prop with opensWith: ['${rope.sets}'] and ladder: rows), so nobody can follow him up`);
  return problems;
}

export function templeProblems(data, room, rooms = null) {
  const problems = [];
  if (data.shutters?.length) problems.push(...shutterProblems(data, room, rooms));
  if (data.bellRope) problems.push(...bellRopeProblems(data, room));
  const ball = data.stoneBall;
  if (ball) {
    if (!ball.sets) problems.push('stoneBall needs sets (a flag)');
    if (!ball.at) problems.push('stoneBall needs at (where it lands)');
    if (!standable(room, ball.x, ball.y)) problems.push(`stoneBall: its spot ${ball.x},${ball.y} isn't ground you can stand on`);
    const swaps = (data.tileSwaps ?? []).filter((s) => [s.after].flat().includes(ball.sets));
    const showing = (data.props ?? []).filter((p) => [p.after, p.until].flat().includes(ball.sets));
    if (!swaps.length && !showing.length && !ball.standIn) problems.push(`stoneBall sets '${ball.sets}', but no tileSwaps or props change with it`);
  }
  for (const tree of data.climbTrees ?? []) {
    if (!tree.teaches) continue;
    if (!(data.crowns ?? []).some((pair) => pair.includes(tree.id))) problems.push(`tree '${tree.id}' teaches '${tree.teaches}' but isn't in any crowns pair`);
    if (!SCENES[tree.teaches]) problems.push(`tree '${tree.id}' teaches '${tree.teaches}', which isn't a scene`);
  }
  if (problems.length || data.shutters?.length) return problems;
  // Everything else: walk it.
  const { reached, shaken, things } = templeRoute(data, room);
  for (const tree of data.climbTrees ?? []) if (!shaken.has(tree.id)) problems.push(`tree '${tree.id}': you can never get to its foot (or across the crowns to it)`);
  if (ball && !things.ball) problems.push(`stoneBall: you can never get to its spot ${ball.x},${ball.y}`);
  if (data.bellRope && !things.rope) problems.push(`bellRope: you can never get to its foot ${data.bellRope.foot.x},${data.bellRope.foot.y}`);
  for (const door of data.doors ?? []) {
    if (door.planned) continue;
    if (!boxTiles(door).some((t) => reached.has(`${t.x},${t.y}`))) problems.push(`the door to '${door.to}' at ${door.x},${door.y} can't be reached from the start`);
  }
  return problems;
}

// Does a room want templeProblems? (preview.html asks.)
export const isTempleRoom = (data) => Boolean(data.shutters?.length || data.stoneBall || data.bellRope || data.climbTrees?.some((t) => t.teaches));

// --- In the room ---

export function makeTempleWoods(scene) {
  const data = scene.roomData;
  if (!isTempleRoom(data)) return null;
  return new TempleWoods(scene, data);
}

export class TempleWoods {
  constructor(scene, data) {
    this.scene = scene;
    this.data = data;
    this.room = scene.room;
    this.time = 0;
    this.open = new Set((data.shutters ?? []).filter((s) => s.open).map((s) => s.id));
    this.lanes = shutterLanes(data, this.open);
    this.swing = new Map();  // shutter id -> seconds since it last moved
    this.bursts = [];        // (draft, 9 Dec 2026) rushes of petals along a lane just opened
    this.pendingLine = null; // (draft, 9 Dec 2026) Ves's word on the first draught, said a moment after
    this.said = new Set();   // Ves's refusals said this visit
    this.drop = null;        // the stone ball in the air
    this.shards = [];
    this.climb = null;       // Bramble on the bell rope
    this.pictures = new Map();
    const self = this;
    this.shutterThings = (data.shutters ?? []).map((s) => ({ get sortY() { return (s.y + 1) * T - 1; }, draw: (ctx, camera) => self.drawShutter(ctx, camera, s) }));
    this.climber = { get sortY() { return self.climb ? (self.climb.y + 1) * T + 6 : -1e9; }, draw: (ctx, camera) => self.drawClimber(ctx, camera) };
    this.air = { sortY: 1e7, draw: (ctx, camera) => self.drawAir(ctx, camera) };
  }

  get things() {
    return [...this.shutterThings, this.climber, this.air];
  }

  get busy() {
    return Boolean(this.drop || this.climb);
  }

  picture(id) {
    if (!PROP_SPRITES[id]) return null;
    if (!this.pictures.has(id)) this.pictures.set(id, makeSprite(PROP_SPRITES[id], PROP_PALETTE));
    return this.pictures.get(id);
  }

  say(section, portrait = null) {
    // (draft, 8 Dec 2026, rooms builder) A room's own file needn't have every section: textSection throws on a
    // missing one, so look first and fall back to ours.
    const has = this.data.textFile && textFile(this.data.textFile)[variantSection(this.data.textFile, section)]?.length;
    const own = has ? textSection(this.data.textFile, section) : null;
    const lines = own?.length ? own : textSection(TEXT, section);
    if (lines?.length) this.scene.textbox.open(lines, portrait);
  }

  // --- Shutters ---

  shutterAt(body) {
    const [tx, ty] = body.tilePosition();
    return (this.data.shutters ?? []).find((s) => {
      const st = shutterStand(s);
      return st.x === tx && st.y === ty && body.facing === shutterFacing(s);
    }) ?? null;
  }

  toggle(s) {
    const was = this.lanes.length;
    if (this.open.has(s.id)) this.open.delete(s.id);
    else this.open.add(s.id);
    this.swing.set(s.id, 0);
    sfx(this.open.has(s.id) ? 'shutterOpen' : 'shutterShut');
    this.lanes = shutterLanes(this.data, this.open);
    if (this.lanes.length > was) {
      sfx('draught');
      // (draft, 9 Dec 2026) The wind comes in all at once: a rush of petals right along the new lane, and a little
      // shake. The first draught of a save, Ves remarks on it, a moment later (so the rush is seen first).
      for (const l of this.lanes) if (l.from === s) this.bursts.push({ lane: l, t: 0 });
      this.scene.shakeCamera?.(1, 0.25);
      if (!seenList().includes('tw_first_draught')) {
        mark('tw_first_draught');
        this.pendingLine = { section: 'shutter_first_draught', at: this.time + 1.1 };
      }
    }
  }

  // For checks and the play harness: open exactly these shutters.
  setOpen(ids) {
    this.open = new Set(ids);
    this.lanes = shutterLanes(this.data, this.open);
  }

  // The glide system asks: will the wind take this glide from here? (petalGlide.js)
  windFor(spec, tx, ty) {
    if (!this.data.shutters?.length) return true;
    return windCarries(this.lanes, spec, tx, ty);
  }

  // Ves won't go: why, once a visit for each kind (no draught at all / one that's going the wrong way here).
  refuse(spec, tx, ty) {
    const here = this.lanes.filter((l) => covers(l.box, tx, ty));
    const kind = !this.lanes.length ? 'glide_no_wind' : here.length ? 'glide_against' : 'glide_not_here';
    sfx('umbrellaShut');
    if (this.said.has(kind)) return;
    this.said.add(kind);
    this.say(kind, 'vesper');
  }

  // --- Z: shutters and the stone ball ---

  tryZ(input) {
    if (!input.wasPressed('confirm')) return false;
    const scene = this.scene;
    const p = scene.player;
    if (!p || p.isAirborne || p.carrying || scene.cutscene || scene.ride || scene.textbox?.isOpen || this.busy) return false;
    const s = this.shutterAt(p);
    if (s) { this.toggle(s); return true; }
    const ball = this.data.stoneBall;
    if (ball) {
      const [tx, ty] = p.tilePosition();
      // (draft, 9 Dec 2026) Any way you're facing on the notch (you turn to the edge yourself). And never stuck for
      // the ball: a save that came through the Twins without it (an older build) finds it in the bag here.
      if (tx === ball.x && ty === ball.y) {
        p.facing = ball.facing ?? 'down';
        if (seenList().includes(ball.sets)) this.say('ball_done');
        else {
          if (!hasGear('twins_stone_ball')) giveGear('twins_stone_ball');
          this.letGo(ball);
        }
        return true;
      }
    }
    return false;
  }

  letGo(ball) {
    const p = this.scene.player;
    const to = { x: (ball.at.x + 0.5) * T, y: (ball.at.y + 0.5) * T };
    const [dx, dy] = { left: [-12, 0], right: [12, 0], up: [0, -12], down: [0, 10] }[ball.facing ?? 'down'];
    const edge = { x: p.x + dx, y: p.y - 4 + dy };
    this.drop = { t: 0, from: { x: p.x, y: p.y - 4 }, edge, to, ball, cracked: false };
    sfx('marbles');
  }

  updateDrop(dt) {
    const d = this.drop;
    d.t += dt;
    const ROLL = 0.5;
    const FALL = 0.75;
    if (d.t < ROLL) {
      const k = d.t / ROLL;
      d.x = d.from.x + (d.edge.x - d.from.x) * k;
      d.y = d.from.y + (d.edge.y - d.from.y) * k;
      d.z = 0;
    } else if (d.t < ROLL + FALL) {
      const k = (d.t - ROLL) / FALL;
      d.x = d.edge.x + (d.to.x - d.edge.x) * k;
      d.y = d.edge.y + (d.to.y - d.edge.y) * k * k;
      d.z = 0;
    } else if (!d.cracked) {
      d.cracked = true;
      d.x = d.to.x;
      d.y = d.to.y;
      sfx('iceCrack');
      this.scene.shakeCamera?.(3, 0.35);
      for (let i = 0; i < 26; i++) {
        const a = hash(i * 3.1) * Math.PI * 2;
        const v = 30 + hash(i * 7.7) * 60;
        this.shards.push({ x: d.to.x, y: d.to.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 40, life: 0.7 + hash(i) * 0.5, age: 0, c: [ICE, ICE_HI, ICE_LO][i % 3] });
      }
      mark(d.ball.sets);
      this.room.refreshShowsUp?.();
      this.freeAt = this.time;
    } else if (d.t > ROLL + FALL + 0.9) {
      sfx('logSwing');
      this.drop = null;
      const own = d.ball.text;
      if (own) this.say(own);
      else this.say('ball_dropped');
      // (draft, 9 Dec 2026) Straight on into the scene the log's fall sets off, if one waits on this spot (tw_13's
      // tw_log_swings), rather than leaving it till you happen to step off the notch and back.
      const scene = this.scene;
      if (scene.textbox?.isOpen) scene.afterText = () => scene.checkCutscenes?.();
    }
  }

  // --- E: the bell rope ---

  bramble() {
    const scene = this.scene;
    if (!inParty('bramble') || scene.player !== scene.heroBody) return null;
    return (scene.followers ?? []).find((b) => b.id === 'bramble' && !b.hidden) ?? null;
  }

  // (draft, 9 Dec 2026) Standing near enough the rope's foot, with Bramble along and the hatch still shut: E works
  // here (and his key bobs over your head, drawOver). Near = the foot or any tile round it on the yard side.
  canRope() {
    const rope = this.data.bellRope;
    const scene = this.scene;
    const p = scene.player;
    if (!rope || !p || p.isAirborne || scene.cutscene || scene.ride || scene.textbox?.isOpen || this.busy) return false;
    if (rope.sets && this.room.isLeverOn(rope.sets)) return false;
    const [tx, ty] = p.tilePosition();
    if (Math.abs(tx - rope.foot.x) > 1 || ty < rope.foot.y || ty > rope.foot.y + 1) return false;
    return Boolean(this.bramble());
  }

  tryE(input) {
    const rope = this.data.bellRope;
    if (!rope || !input.wasPressed('swapB')) return false;
    if (!this.canRope()) return false;
    const body = this.bramble();
    const p = this.scene.player;
    p.moving = false;
    // (draft, 9 Dec 2026) He walks over to the rope first (no popping onto it from wherever he was), then grabs it.
    const to = { x: rope.foot.x * T + T / 2, y: (rope.foot.y + 1) * T - 1 };
    this.climb = { body, x: rope.foot.x, y: rope.foot.y, fx: rope.foot.x, fy: rope.foot.y, move: null, slip: null, t: 0, grips: 0, state: 'walkin', to, idle: 0 };
    return true;
  }

  // (draft, 9 Dec 2026) Bramble walking up to the rope's foot, visibly, before he climbs.
  updateWalkIn(dt) {
    const c = this.climb;
    const b = c.body;
    const dx = c.to.x - b.x;
    const dy = c.to.y - b.y;
    const d = Math.hypot(dx, dy);
    const step = 70 * dt;
    b.time = (b.time ?? 0) + dt;
    if (d <= step || c.t > 3) {
      b.x = c.to.x;
      b.y = c.to.y;
      b.walking = false;
      b.hidden = true;
      c.state = 'climb';
      c.t = 0;
      sfx('rope');
      if (!seenList().includes('tw_rope_grabbed')) { mark('tw_rope_grabbed'); this.say('rope_start', 'bramble'); }
      return;
    }
    b.x += (dx / d) * step;
    b.y += (dy / d) * step;
    b.walking = true;
    if (Math.abs(dx) > 0.5) b.facing = Math.sign(dx);
    b.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  }

  updateClimb(dt, input) {
    const c = this.climb;
    const rope = this.data.bellRope;
    const scene = this.scene;
    c.t += dt;
    scene.followCamera?.({ x: (scene.player.x + (c.fx + 0.5) * T) / 2, y: Math.min(scene.player.y, (c.fy + 0.5) * T) });
    if (scene.textbox.isOpen) { scene.textbox.update(dt, input); return; }
    if (c.state === 'walkin') { this.updateWalkIn(dt); return; }
    if (c.state === 'down') { this.updateDown(dt); return; }
    if (c.state === 'done') { this.letGoRope(true); return; }
    if (c.state === 'hatch') {
      if (c.t > 0.5) {
        const opened = this.room.flipLever(rope.sets).opened ?? [];
        sfx(opened.length ? 'doorHatch' : 'doorWood');
        // (draft, 9 Dec 2026) Kept as a seen flag too, so the yard's first look (tw_bell_yard) stops once it's open.
        mark('tw_hatch_opened');
        c.state = 'done';
        const sceneData = rope.scene && SCENES[rope.scene];
        if (sceneData && !seenList().includes(rope.scene)) {
          mark(rope.scene);
          this.letGoRope(true);
          scene.playCutscene?.(sceneData);
          return;
        }
        this.say('rope_hatch', 'bramble');
      }
      return;
    }
    // Sliding down off the ice.
    if (c.slip) {
      c.slip.t += dt;
      const k = clamp01(c.slip.t * SLIP_SPEED / Math.max(1, c.slip.to - c.slip.from));
      c.fy = c.slip.from + (c.slip.to - c.slip.from) * k;
      if (k >= 1) {
        const off = c.slip.off;
        c.y = c.slip.to;
        c.fy = c.y;
        c.slip = null;
        sfx('land');
        if (off) { this.letGoRope(false); this.say('rope_fell', 'bramble'); return; }
        if (!seenList().includes('tw_rope_slipped')) { mark('tw_rope_slipped'); this.say('rope_first_slip', 'bramble'); }
      }
      return;
    }
    // A step in hand: carry on with it.
    if (c.move) {
      c.move.t += dt;
      const k = ease(clamp01(c.move.t / c.move.seconds));
      c.fx = c.move.from.x + (c.move.to.x - c.move.from.x) * k;
      c.fy = c.move.from.y + (c.move.to.y - c.move.from.y) * k;
      if (k >= 1) {
        c.x = c.move.to.x;
        c.y = c.move.to.y;
        c.move = null;
        c.grips++;
        if (c.grips % 2 === 0) sfx('creak');
        if (iced(rope, c.x, c.y)) this.slip();
        else if (c.x === rope.hatch.x && c.y === rope.hatch.y) { c.state = 'hatch'; c.t = 0; sfx('thunk'); }
      }
      return;
    }
    if (input.wasPressed('swapB')) { this.letGoRope(true); return; }
    const want = ['up', 'down', 'left', 'right'].find((d) => input.isDown(d));
    if (!want) { c.idle += dt; return; }
    c.idle = 0;
    const move = ropeMoves(rope, c.x, c.y).find(([d]) => d === want);
    // (draft, 9 Dec 2026) Down at the bottom of any rope: off he gets (he climbs down, you see him do it).
    if (!move && want === 'down' && onRope(rope, c.x, c.y)) { this.letGoRope(true); return; }
    if (!move) return;
    const [, nx, ny] = move;
    c.move = { from: { x: c.x, y: c.y }, to: { x: nx, y: ny }, t: 0, seconds: ny !== c.y ? CLIMB_STEP : SHUFFLE_STEP };
    c.facing = want;
  }

  // Onto ice: he slides down this rope to the next beam below, or off the bottom onto the floor.
  slip() {
    const c = this.climb;
    const rope = this.data.bellRope;
    const r = onRope(rope, c.x, c.y);
    let y = c.y + 1;
    while (y < r.bottom && !(onBeam(rope, c.x, y) && !iced(rope, c.x, y))) y++;
    const off = !(onBeam(rope, c.x, y)) && !(c.x === rope.foot.x && y === rope.foot.y);
    c.slip = { from: c.y, to: y, t: 0, off };
    sfx('ropeSlip');
    for (let i = 0; i < 10; i++) this.shards.push({ x: (c.x + 0.5) * T + (hash(i) - 0.5) * 6, y: (c.y + 0.5) * T, vx: (hash(i + 2) - 0.5) * 50, vy: -20 - hash(i + 5) * 30, life: 0.5, age: 0, c: i % 2 ? ICE : ICE_HI });
  }

  // He lets go and comes back to you (or slides down the ladder he's dropped, the same thing to look at).
  // (draft, 9 Dec 2026) No more popping back beside you: he comes down the rope (or drops off the beam) to the floor
  // below where he is, steps off there, and walks back to you like any follower.
  letGoRope(soft) {
    const c = this.climb;
    if (!c) return;
    if (c.state === 'walkin') { c.body.walking = false; c.body.hidden = false; this.climb = null; return; }
    let floor = Math.round(c.y);
    while (floor < this.room.height - 1 && this.room.isSolidTile(c.x, floor)) floor++;
    c.state = 'down';
    c.move = null;
    c.slip = null;
    c.down = { from: c.fy, to: floor, t: 0, soft };
  }

  updateDown(dt) {
    const c = this.climb;
    const d = c.down;
    d.t += dt;
    const span = Math.max(0.01, d.to - d.from);
    const k = clamp01(d.t * 8 / span);
    c.fy = d.from + span * k;
    if (k < 1) return;
    const scene = this.scene;
    const b = c.body;
    const x = c.x * T + T / 2;
    const y = (d.to + 1) * T - 1;
    b.warpTo?.(x, y);
    // A path from where he lands to you, so he walks straight back over.
    b.trail?.push({ x: scene.player.x, y: scene.player.y, ground: scene.player.ground ?? 0 });
    b.hidden = false;
    b.dir = 'down';
    if (!d.soft) scene.shakeCamera?.(1, 0.2);
    sfx('land');
    this.climb = null;
  }

  // --- Each frame ---

  update(dt, input) {
    this.time += dt;
    for (const [id, t] of this.swing) this.swing.set(id, t + dt);
    for (const s of this.shards) {
      s.age += dt;
      s.vy += 160 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    this.shards = this.shards.filter((s) => s.age < s.life);
    for (const b of this.bursts) b.t += dt;
    this.bursts = this.bursts.filter((b) => b.t < 1.2 && this.lanes.includes(b.lane));
    const line = this.pendingLine;
    const scene = this.scene;
    if (line && this.time >= line.at && !scene.cutscene && !scene.ride && !scene.textbox?.isOpen) {
      this.pendingLine = null;
      // Shut again already: not said now, so it's still to come the next time one lets the wind in.
      if (!this.lanes.length) {
        const seen = seenList();
        if (seen.includes('tw_first_draught')) seen.splice(seen.indexOf('tw_first_draught'), 1);
      } else if (inParty('vesper')) this.say(line.section, 'vesper');
    }
    if (this.drop) this.updateDrop(dt);
    if (this.climb) this.updateClimb(dt, input);
  }

  // --- Drawing ---

  drawFloor(ctx) {
    const cam = this.scene.camera;
    // The worn notch on the ridge where the ball goes from.
    const ball = this.data.stoneBall;
    if (ball && !seenList().includes(ball.sets)) {
      const x = Math.round((ball.x + 0.5) * T - cam.x);
      const y = Math.round((ball.y + 1) * T - 5 - cam.y);
      ctx.fillStyle = STONE_LO;
      ctx.fillRect(x - 4, y, 8, 2);
      ctx.fillStyle = STONE;
      ctx.fillRect(x - 3, y - 1, 6, 1);
      if (Math.floor(this.time * 1.5) % 3 === 0) { ctx.fillStyle = ICE_HI; ctx.fillRect(x + 2, y - 2, 1, 1); }
      // (draft, 9 Dec 2026) The hollow catches the light, softly breathing, so the spot reads from across the ridge.
      const glow = 0.18 + 0.14 * Math.sin(this.time * 3);
      ctx.fillStyle = `rgba(255, 244, 200, ${glow.toFixed(3)})`;
      ctx.fillRect(x - 6, y - 3, 12, 6);
      ctx.fillRect(x - 4, y - 5, 8, 10);
    }
    // (draft, 9 Dec 2026) The bell rope's foot, while the hatch is shut: a soft pale ring on the flagstones under it.
    const foot = this.data.bellRope?.foot;
    if (foot && !this.room.isLeverOn(this.data.bellRope.sets) && !this.climb) {
      const x = Math.round((foot.x + 0.5) * T - cam.x);
      const y = Math.round((foot.y + 1) * T - 4 - cam.y);
      const a = 0.22 + 0.16 * Math.sin(this.time * 3);
      ctx.fillStyle = `rgba(255, 244, 200, ${a.toFixed(3)})`;
      ctx.fillRect(x - 7, y - 2, 14, 4);
      ctx.fillRect(x - 5, y - 3, 10, 6);
    }
    // The bell rope's beams and hatch, stand-ins (test rooms).
    const rope = this.data.bellRope;
    if (rope?.standIns) {
      for (const b of rope.beams ?? []) {
        const x = Math.round(b.x * T - cam.x);
        const y = Math.round((b.y + 0.5) * T - 3 - cam.y);
        ctx.fillStyle = WOOD_LO;
        ctx.fillRect(x, y, b.w * T, 6);
        ctx.fillStyle = WOOD;
        ctx.fillRect(x, y + 1, b.w * T, 3);
        ctx.fillStyle = WOOD_HI;
        ctx.fillRect(x, y + 1, b.w * T, 1);
      }
      const hx = Math.round(rope.hatch.x * T - cam.x);
      const hy = Math.round((rope.hatch.y - 0.5) * T - cam.y);
      const open = this.room.isLeverOn(rope.sets);
      ctx.fillStyle = WOOD_LO;
      ctx.fillRect(hx - 2, hy - 2, T + 4, 12);
      ctx.fillStyle = open ? '#9ed2ef' : WOOD;
      ctx.fillRect(hx, hy, T, 8);
      if (!open) { ctx.fillStyle = WOOD_HI; ctx.fillRect(hx, hy, T, 1); }
    }
    // The ropes themselves and the ice on them.
    if (rope && rope.draw !== false) {
      for (const r of rope.ropes ?? []) drawHangingRope(ctx, cam, { x: r.x, top: r.top, bottom: r.bottom }, this.time);
      for (const i of rope.ice ?? []) {
        const x = Math.round((i.x + 0.5) * T - cam.x);
        const y = Math.round(i.y * T - cam.y);
        ctx.fillStyle = ICE_LO;
        ctx.fillRect(x - 4, y, 8, T);
        ctx.fillStyle = ICE;
        ctx.fillRect(x - 3, y + 1, 6, T - 2);
        ctx.fillStyle = ICE_HI;
        ctx.fillRect(x - 2, y + 2, 1, T - 6);
        // Icicles off the bottom of it.
        ctx.fillStyle = ICE;
        ctx.fillRect(x - 3, y + T, 1, 3);
        ctx.fillRect(x + 1, y + T, 1, 4);
        if (Math.floor(this.time * 2 + i.y) % 4 === 0) { ctx.fillStyle = ICE_HI; ctx.fillRect(x + 2, y + 4, 1, 1); }
      }
    }
    // The wind lanes: a pale band along each, under everything, and (draft, 9 Dec 2026) streaks of dust swept along
    // the boards the way it blows, so the draught's line and its way show on the floor even between petals.
    for (const l of this.lanes) {
      const x0 = Math.round(l.box.x * T - cam.x);
      const y0 = Math.round(l.box.y * T - cam.y);
      ctx.fillStyle = 'rgba(255, 236, 244, 0.1)';
      ctx.fillRect(x0, y0, l.box.w * T, l.box.h * T);
      const horiz = l.dir === 'left' || l.dir === 'right';
      const sign = l.dir === 'right' || l.dir === 'down' ? 1 : -1;
      const len = (horiz ? l.box.w : l.box.h) * T;
      const across = (horiz ? l.box.h : l.box.w) * T;
      const n = Math.max(6, Math.round(len / 10));
      ctx.fillStyle = 'rgba(255, 246, 250, 0.35)';
      for (let i = 0; i < n; i++) {
        const along = (this.time * (120 + (i % 4) * 25) + hash(i + 40) * len) % len;
        const d = sign > 0 ? along : len - along;
        const off = 3 + hash(i * 5.7) * (across - 6);
        const streak = 6 + (i % 3) * 3;
        if (horiz) ctx.fillRect(Math.round(x0 + d - (sign > 0 ? streak : 0)), Math.round(y0 + off), streak, 1);
        else ctx.fillRect(Math.round(x0 + off), Math.round(y0 + d - (sign > 0 ? streak : 0)), 1, streak);
      }
    }
  }

  // (draft, 9 Dec 2026) A shut shutter on a wall the wind leans on: it knocks in its frame now and then.
  rattle(s) {
    if (this.open.has(s.id) || !(this.data.shutterWind ?? []).includes(s.side)) return 0;
    const t = this.time + hash(s.x * 7 + s.y) * 3;
    const beat = t % 2.6;
    if (beat > 0.5) return 0;
    return Math.floor(beat / 0.08) % 2 ? 1 : -1;
  }

  drawShutter(ctx, camera, s) {
    const open = this.open.has(s.id);
    const img = this.picture(`twp_shutter_${s.side}${open ? '_open' : ''}`) ?? this.picture(open ? 'twp_shutter_open' : 'twp_shutter');
    // (draft, 9 Dec 2026) Rattling on a windward wall: knocked a pixel along the wall, a petal squeezed in.
    const knock = this.rattle(s);
    const along = s.side === 'east' || s.side === 'west' ? [0, knock] : [knock, 0];
    const x = Math.round(s.x * T - camera.x) + along[0];
    const base = Math.round((s.y + 1) * T - camera.y) + along[1];
    if (knock || (!open && (this.data.shutterWind ?? []).includes(s.side))) this.drawLeak(ctx, camera, s);
    if (img) {
      ctx.drawImage(img, Math.round(x + T / 2 - img.width / 2), base - img.height);
      return;
    }
    // The stand-in: a wooden shutter in a dark frame; open, the two leaves folded back and the day through it.
    const k = clamp01((this.swing.get(s.id) ?? 9) / 0.18);
    const y = base - 14;
    ctx.fillStyle = WOOD_LO;
    ctx.fillRect(x + 1, y - 1, 14, 14);
    const shut = open ? 1 - k : k;
    if (open || shut < 1) {
      ctx.fillStyle = '#bfe4f5';
      ctx.fillRect(x + 2, y, 12, 12);
      ctx.fillStyle = '#ffd6e4';
      ctx.fillRect(x + 3, y + 7, 3, 2);
      ctx.fillRect(x + 9, y + 3, 2, 2);
    }
    const leaf = Math.round(6 * (open ? 1 - k * 0.8 : 0.2 + k * 0.8));
    ctx.fillStyle = WOOD;
    ctx.fillRect(x + 2, y, leaf, 12);
    ctx.fillRect(x + 14 - leaf, y, leaf, 12);
    ctx.fillStyle = WOOD_HI;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x + 2, y + 1 + i * 3, leaf, 1);
      ctx.fillRect(x + 14 - leaf, y + 1 + i * 3, leaf, 1);
    }
  }

  // (draft, 9 Dec 2026) Petals squeezed in round a shut windward shutter, drifting a little way into the room.
  drawLeak(ctx, camera, s) {
    const [ix, iy] = SIDES[s.side];
    const cx = (s.x + 0.5) * T + ix * T * 0.5;
    const cy = (s.y + 0.5) * T + iy * T * 0.5 + (iy === 0 ? 0 : -4);
    for (let i = 0; i < 4; i++) {
      const k = (this.time * 0.55 + i / 4 + hash(s.x + s.y * 3)) % 1;
      const drift = k * T * 1.6;
      const wob = Math.sin(this.time * 5 + i * 2) * 2;
      const x = cx + ix * drift + (ix === 0 ? wob + (i - 1.5) * 3 : 0);
      const y = cy + iy * drift + (iy === 0 ? wob + (i - 1.5) * 3 : 0);
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = PETAL[i % PETAL.length];
      ctx.fillRect(Math.round(x - camera.x), Math.round(y - camera.y), 2, 1);
    }
    ctx.globalAlpha = 1;
  }

  drawClimber(ctx, camera) {
    const c = this.climb;
    if (!c) return;
    const moving = c.move || c.slip;
    const frame = moving
      ? animationFrame('finale_rope_bramble', c.grips + (c.move ? Math.floor(c.move.t / 0.07) : 0), 1)
      : animationFrame('finale_rope_bramble_hang', this.time, 0.9);
    if (c.state === 'walkin') return;
    const x = Math.round((c.fx + 0.5) * T - camera.x);
    const y = Math.round((c.fy + 1) * T + 4 - camera.y);
    if (frame) ctx.drawImage(frame, x - Math.floor(frame.width / 2), y - frame.height);
    else {
      ctx.fillStyle = '#6a8a3a';
      ctx.fillRect(x - 4, y - 14, 8, 12);
    }
    // (draft, 9 Dec 2026) Holding still on the rope: little arrows show each way he can go from here, so the
    // controls are plain without a word. Ice shows for itself (it glints); the arrows don't judge.
    if (c.state === 'climb' && !c.move && !c.slip && c.idle > 0.35 && !this.scene.textbox?.isOpen) {
      const rope = this.data.bellRope;
      const pulse = Math.floor(this.time * 3) % 2;
      const cx = Math.round((c.x + 0.5) * T - camera.x);
      const cy = Math.round((c.y + 0.5) * T - camera.y) - 4;
      const moves = ropeMoves(rope, c.x, c.y).map(([d]) => d);
      if (onRope(rope, c.x, c.y) && !moves.includes('down')) moves.push('down');
      for (const d of moves) {
        const [ux, uy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d];
        const ax = cx + ux * (11 + pulse);
        const ay = cy + uy * (13 + pulse);
        ctx.fillStyle = '#3a2418';
        ctx.fillRect(ax - 3, ay - 3, 7, 7);
        ctx.fillStyle = '#fff6d8';
        if (uy) for (let i = 0; i < 3; i++) ctx.fillRect(ax - i, ay + (uy < 0 ? i - 1 : 1 - i), 1 + i * 2, 1);
        else for (let i = 0; i < 3; i++) ctx.fillRect(ax + (ux < 0 ? i - 1 : 1 - i), ay - i, 1, 1 + i * 2);
      }
    }
  }

  // (draft, 9 Dec 2026) Your key over your head where it works: E at the rope's foot with Bramble (as at a climbing
  // tree), Z on the notch on the ridge with the ball in hand.
  drawOver(ctx) {
    const scene = this.scene;
    if (scene.cutscene || scene.textbox?.isOpen || this.busy) return;
    let action = null;
    if (this.canRope()) action = 'swapB';
    else if (this.atBallSpot()) action = 'confirm';
    if (!action) return;
    const p = scene.player;
    const cam = scene.camera;
    const bob = Math.round(Math.sin(this.time * 4) * 1.5);
    const x = Math.round(p.x - cam.x) - 5;
    const y = Math.round(p.y - cam.y) - 40 + bob;
    let key = promptName(action);
    if (typeof key !== 'string' || key.length > 2) key = action === 'swapB' ? 'E' : 'Z';
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(x - 1, y - 1, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, 10, 10);
    ctx.fillStyle = action === 'swapB' ? '#6a9a3a' : '#c43b3b';
    ctx.fillRect(x, y + 8, 10, 2);
    ctx.fillStyle = '#3a2418';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(key, x + 5, y + 4.5);
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  // (draft, 9 Dec 2026) Standing on the ball's notch, the log still iced.
  atBallSpot() {
    const ball = this.data.stoneBall;
    const p = this.scene.player;
    if (!ball || !p || p.isAirborne || seenList().includes(ball.sets)) return false;
    const [tx, ty] = p.tilePosition();
    return tx === ball.x && ty === ball.y;
  }

  drawAir(ctx, camera) {
    const t = this.time;
    // Petals streaming along each lane of wind, from the windward shutter to the one across.
    for (const l of this.lanes) {
      const horiz = l.dir === 'left' || l.dir === 'right';
      const sign = l.dir === 'right' || l.dir === 'down' ? 1 : -1;
      const len = (horiz ? l.box.w : l.box.h) * T;
      const across = (horiz ? l.box.h : l.box.w) * T;
      // (draft, 9 Dec 2026) Thicker the longer the lane (was 28 on any lane: thin over a whole floor).
      const count = Math.max(28, Math.round(len / 5));
      for (let i = 0; i < count; i++) {
        const along = ((t * (90 + (i % 5) * 14) + hash(i) * len) % len);
        const off = hash(i * 3.3) * across + Math.sin(t * 4 + i) * 2;
        const d = sign > 0 ? along : len - along;
        const x = horiz ? l.box.x * T + d : l.box.x * T + off;
        const y = horiz ? l.box.y * T + off : l.box.y * T + d;
        ctx.fillStyle = PETAL[i % PETAL.length];
        ctx.fillRect(Math.round(x - camera.x), Math.round(y - camera.y), 2, 1);
      }
    }
    // (draft, 9 Dec 2026) A shutter just opened: a front of petals rushing in and right across to the far wall.
    for (const b of this.bursts) {
      const l = b.lane;
      const horiz = l.dir === 'left' || l.dir === 'right';
      const sign = l.dir === 'right' || l.dir === 'down' ? 1 : -1;
      const len = (horiz ? l.box.w : l.box.h) * T;
      const across = (horiz ? l.box.h : l.box.w) * T;
      const front = ease(clamp01(b.t / 0.9)) * len;
      ctx.globalAlpha = clamp01(1.2 - b.t);
      for (let i = 0; i < 40; i++) {
        const back = hash(i * 1.7) * 28;
        const along = Math.max(0, front - back);
        const d = sign > 0 ? along : len - along;
        const off = hash(i * 9.1) * across + Math.sin(b.t * 12 + i) * 3;
        const x = horiz ? l.box.x * T + d : l.box.x * T + off;
        const y = horiz ? l.box.y * T + off : l.box.y * T + d;
        ctx.fillStyle = i % 4 === 0 ? '#ffffff' : PETAL[i % PETAL.length];
        ctx.fillRect(Math.round(x - camera.x), Math.round(y - camera.y), horiz ? 3 : 1, horiz ? 1 : 3);
      }
      ctx.globalAlpha = 1;
    }
    // The stone ball, rolling and falling.
    const d = this.drop;
    if (d && !d.cracked) {
      const x = Math.round(d.x - camera.x);
      const y = Math.round(d.y - camera.y);
      ctx.fillStyle = STONE_LO;
      ctx.fillRect(x - 3, y - 3, 6, 6);
      ctx.fillStyle = STONE;
      ctx.fillRect(x - 2, y - 3, 4, 5);
      ctx.fillStyle = STONE_HI;
      ctx.fillRect(x - 2, y - 2, 2, 1);
    }
    // The ice before, and the log, as stand-ins.
    const ball = this.data.stoneBall;
    if (ball?.standIn) this.drawLogStandIn(ctx, camera, ball);
    for (const s of this.shards) {
      ctx.globalAlpha = clamp01(1 - s.age / s.life);
      ctx.fillStyle = s.c;
      ctx.fillRect(Math.round(s.x - camera.x), Math.round(s.y - camera.y), 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  drawLogStandIn(ctx, camera, ball) {
    const b = ball.standIn;
    const free = seenList().includes(ball.sets);
    const x = Math.round(b.x * T - camera.x);
    const w = (b.w ?? 4) * T;
    if (!free) {
      const y = Math.round(b.y * T - camera.y);
      ctx.fillStyle = WOOD_LO;
      ctx.fillRect(x, y + 3, w, 8);
      ctx.fillStyle = WOOD;
      ctx.fillRect(x + 1, y + 4, w - 2, 5);
      ctx.fillStyle = 'rgba(216, 240, 251, 0.75)';
      ctx.fillRect(x - 4, y, w + 8, 14);
      ctx.fillStyle = ICE_HI;
      ctx.fillRect(x - 2, y + 1, w + 4, 1);
      for (let i = 0; i < b.w * 2; i++) ctx.fillRect(x + i * 8 + 2, y + 14, 1, 3 + (i % 3));
      return;
    }
    // Free: hanging lower on its two ropes, swinging (more just after it came loose).
    const since = this.time - (this.freeAt ?? -99);
    const amp = 3 + 6 * Math.exp(-Math.max(0, since) * 0.6);
    const sw = Math.round(Math.sin(this.time * 1.6) * amp);
    const top = Math.round(b.y * T - camera.y);
    const y = top + 14;
    ctx.fillStyle = '#c8a46a';
    ctx.fillRect(x + 6, top, 1, 14);
    ctx.fillRect(x + w - 7, top, 1, 14);
    ctx.fillStyle = WOOD_LO;
    ctx.fillRect(x + sw, y, w, 8);
    ctx.fillStyle = WOOD;
    ctx.fillRect(x + 1 + sw, y + 1, w - 2, 5);
    ctx.fillStyle = WOOD_HI;
    ctx.fillRect(x + 1 + sw, y + 1, w - 2, 1);
  }

  describe() {
    return `open: ${[...this.open].join(',') || '-'}; lanes: ${this.lanes.map((l) => `${l.from.id}->${l.to?.id ?? 'wall'} ${l.dir}`).join(', ') || '-'}; climb: ${this.climb ? `${this.climb.x},${this.climb.y}` : '-'}`;
  }
}
