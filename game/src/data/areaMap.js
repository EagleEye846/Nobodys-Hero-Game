import { ROOMS } from './rooms/index.js';
import { TRAVEL_DRAFTS, TRAVEL_ROUTES } from './travel.js';
import { WORLD_STATE } from '../state/saveGame.js';
import { roomForChapter } from '../overworld/chapterRooms.js';
import { TILES } from '../overworld/tileset.js';

// The area map (draft): the MAP screen in the pause menu (src/ui/mapMenu.js)
// draws the area you're in as a sketch map. Nothing here is placed by hand:
// every area's map is worked out from its rooms' doors, so new rooms show up
// on it as soon as they're built.
//
// Which rooms you've been in is WORLD_STATE.mapRooms, in the order you first
// walked into them (markVisited, called whenever a room is entered). A save
// from before the map has no list: it's given one from what the save already
// shows (seededRooms below).
//
// A room can say a few things to the map, all optional:
//   mapArea: 'saltcombe'   which area's map it's drawn on (otherwise its
//                          `titleArea`, then its `area`: the name the pause card shows)
//   mapSecret: true        kept off the map until you've been in it (rooms
//                          whose id starts `secret_` are kept off anyway)
//   mapHide: true          never drawn (a room you only see in a cutscene)

export function mapAreaOf(room) {
  return room?.mapArea ?? room?.titleArea ?? room?.area ?? null;
}

export function isSecretRoom(room) {
  return Boolean(room?.mapSecret || room?.id?.startsWith('secret_'));
}

// ---- Rooms you've been in -------------------------------------------------

// Every room a save from before the map has plainly been in: the room it's in,
// any room whose cutscenes it has seen, whose monsters it has beaten, whose
// gifts it has taken, whose levers and puzzles it has worked, and whose
// updrafts it has found. In a chapter with a known road (travel.js's ROUTE),
// every room at or behind the room it's in too; and every room on the main
// road of each chapter already finished.
function seededRooms() {
  const found = [];
  const add = (id) => {
    if (id && ROOMS[id] && !found.includes(id)) found.push(id);
  };
  const { ROUTE } = TRAVEL_ROUTES;
  const chapter = WORLD_STATE.chapter ?? 1;
  const lines = (n) => {
    const route = ROUTE[n] ?? [];
    return typeof route[0] === 'string' ? [route] : route;
  };
  for (const n of Object.keys(ROUTE).map(Number).sort((a, b) => a - b)) {
    // The main road only: a side way (the star's seam, the ghost ship) may never have been walked.
    if (n < chapter) lines(n)[0]?.forEach(add);
  }
  const here = WORLD_STATE.room;
  for (const line of lines(chapter)) {
    const at = line.indexOf(here);
    if (at >= 0) line.slice(0, at + 1).forEach(add);
  }
  const seen = new Set(WORLD_STATE.seenScenes ?? []);
  for (const room of Object.values(ROOMS)) {
    const scenes = [...(room.cutscenes ?? []), ...(room.chapter5?.cutscenes ?? [])];
    if (scenes.some((c) => seen.has(c.scene))) add(room.id);
  }
  const keyed = [...(WORLD_STATE.defeated ?? []), ...(WORLD_STATE.taken ?? []), ...(WORLD_STATE.levers ?? []), ...(WORLD_STATE.read ?? [])];
  for (const key of keyed) if (typeof key === 'string') add(key.split(':')[0]);
  Object.keys(WORLD_STATE.passed ?? {}).forEach(add);
  Object.keys(WORLD_STATE.carts ?? {}).forEach(add);
  for (const id of WORLD_STATE.travelDrafts ?? []) add(TRAVEL_DRAFTS.find((d) => d.id === id)?.room);
  add(here);
  return found;
}

export function visitedRooms() {
  if (!Array.isArray(WORLD_STATE.mapRooms)) WORLD_STATE.mapRooms = seededRooms();
  return WORLD_STATE.mapRooms;
}

export function hasVisited(id) {
  return visitedRooms().includes(id);
}

// Walking into a room puts it on the map (OverworldScene's constructor).
export function markVisited(id) {
  const rooms = visitedRooms();
  if (id && !rooms.includes(id)) rooms.push(id);
}

// The areas you've been in, in the order you first came to them.
export function visitedAreas() {
  const areas = [];
  for (const id of visitedRooms()) {
    const room = ROOMS[id];
    if (!room || room.mapHide) continue;
    const area = mapAreaOf(roomForChapter(room));
    if (area && !areas.includes(area)) areas.push(area);
  }
  return areas;
}

// ---- Working out an area's layout -----------------------------------------
//
// Each room is laid down at its real size in tiles. The first room goes at
// the origin; every room it has a door to goes beside it on that door's side
// (a door on the right edge puts the next room to the right, lined up so the
// two doorways meet), and so on outwards. A door in the middle of a room (a
// house door, a hatch) goes the way you arrive in the next room: come in at
// its bottom and it's above. A room that would land on one already placed is
// slid along until it's clear. Loops that don't quite close are drawn as a
// bent path between the two doorways.

const GAP = 3;
const MARGIN = 2;
const SIDES = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const OPPOSITE = { left: 'right', right: 'left', up: 'down', down: 'up' };

function size(room) {
  return { w: Math.max(...room.tiles.map((row) => row.length)), h: room.tiles.length };
}

function doorCentre(door) {
  return { x: door.x + (door.w ?? 1) / 2, y: door.y + (door.h ?? 1) / 2 };
}

// Which way a door leads out of `room`, towards `target`.
function doorSide(room, door, target) {
  const { w, h } = size(room);
  const dw = door.w ?? 1;
  const dh = door.h ?? 1;
  if (door.x <= 0) return 'left';
  if (door.x + dw >= w) return 'right';
  if (door.y <= 0) return 'up';
  if (door.y + dh >= h) return 'down';
  if (door.x <= 1 && dh >= dw) return 'left';
  if (door.x + dw >= w - 1 && dh >= dw) return 'right';
  if (door.y <= 1) return 'up';
  if (door.y + dh >= h - 1) return 'down';
  // In the middle of the room: the way you come into the next one.
  if (target && door.spawn) {
    const t = size(target);
    const s = door.spawn;
    if (s.y >= t.h - 3) return 'up';
    if (s.y <= 2) return 'down';
    if (s.x <= 2) return 'right';
    if (s.x >= t.w - 3) return 'left';
  }
  // Otherwise the nearest edge.
  const c = doorCentre(door);
  const near = [['left', c.x / w], ['right', 1 - c.x / w], ['up', c.y / h], ['down', 1 - c.y / h]];
  return near.sort((a, b) => a[1] - b[1])[0][0];
}

// Where on a room's edge a doorway (at `point`, in the room's tiles) meets the way out on `side`.
function edgePoint(box, point, side) {
  const x = Math.min(box.w, Math.max(0, point.x));
  const y = Math.min(box.h, Math.max(0, point.y));
  if (side === 'left') return { x: box.x, y: box.y + y };
  if (side === 'right') return { x: box.x + box.w, y: box.y + y };
  if (side === 'up') return { x: box.x + x, y: box.y };
  return { x: box.x + x, y: box.y + box.h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w + MARGIN && b.x < a.x + a.w + MARGIN && a.y < b.y + b.h + MARGIN && b.y < a.y + a.h + MARGIN;
}

// The nearest clear spot to `box`, sliding it on along `side` or across it.
function clearSpot(box, side, placed) {
  const [dx, dy] = SIDES[side];
  const tries = [];
  for (let along = 0; along <= 60; along += 2) {
    for (let across = 0; across <= 60; across += 2) {
      tries.push([along, across], ...(across ? [[along, -across]] : []));
    }
  }
  tries.sort((a, b) => a[0] + Math.abs(a[1]) * 0.8 - (b[0] + Math.abs(b[1]) * 0.8));
  for (const [along, across] of tries) {
    const x = box.x + dx * along + (dx ? 0 : across);
    const y = box.y + dy * along + (dy ? 0 : across);
    const spot = { ...box, x, y };
    if (!placed.some((other) => overlaps(spot, other))) return spot;
  }
  return box;
}

// Which tiles of a room you can walk on (1), which are water (2), and which are walls (0).
function roomMask(room) {
  const { w, h } = size(room);
  const mask = new Uint8Array(w * h);
  room.tiles.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      const tile = TILES[c];
      if (c === '~' || c === '≈') mask[y * w + x] = 2;
      else if (!tile || !tile.solid) mask[y * w + x] = 1;
    }
  });
  return { w, h, cells: mask };
}

// The room in an area its map grows out from: the earliest on any chapter's
// road, otherwise one with a door out of the area, otherwise the first by name.
function rootOf(ids, rooms) {
  const { ROUTE } = TRAVEL_ROUTES;
  const roads = Object.values(ROUTE).flatMap((route) => (typeof route[0] === 'string' ? [route] : route));
  let best = null;
  for (const road of roads) {
    for (const id of road) {
      if (!ids.includes(id)) continue;
      const at = road.indexOf(id);
      if (!best || at < best.at) best = { id, at };
      break;
    }
  }
  if (best) return best.id;
  const edge = ids.filter((id) => (rooms[id].doors ?? []).some((d) => ROOMS[d.to] && !ids.includes(d.to)));
  return (edge.length ? edge : ids).slice().sort()[0];
}

const layouts = new Map();

// An area's map: its rooms, laid out (`boxes`, by id, in tiles), the paths
// between them (`links`) and the ways out of it (`exits`).
export function areaLayout(area) {
  const chapter = WORLD_STATE.chapter ?? 1;
  const key = `${area}|${chapter >= 5 ? 5 : 1}|${Object.keys(ROOMS).length}`;
  if (layouts.has(key)) return layouts.get(key);

  const rooms = {};
  for (const data of Object.values(ROOMS)) {
    if (data.mapHide) continue;
    const room = roomForChapter(data);
    if (mapAreaOf(room) === area) rooms[room.id] = room;
  }
  const ids = Object.keys(rooms);

  // Every door between two rooms of the area, either way round, once a pair.
  const pairs = new Map();
  for (const id of ids) {
    for (const door of rooms[id].doors ?? []) {
      if (!rooms[door.to] || door.to === id) continue;
      const pair = [id, door.to].sort().join('>');
      const list = pairs.get(pair) ?? [];
      list.push({ from: id, door });
      pairs.set(pair, list);
    }
  }
  // The doorway in `id` leading to `other`: its door if it has one, or else
  // where the other room's door brings you in.
  const doorway = (id, other) => {
    const own = (rooms[id].doors ?? []).filter((d) => d.to === other);
    if (own.length) {
      const back = (rooms[other].doors ?? []).find((d) => d.to === id);
      const pick = back?.spawn ? own.sort((a, b) => dist(doorCentre(a), back.spawn) - dist(doorCentre(b), back.spawn))[0] : own[0];
      return { point: doorCentre(pick), side: doorSide(rooms[id], pick, rooms[other]), door: pick };
    }
    const theirs = (rooms[other].doors ?? []).find((d) => d.to === id);
    const p = theirs.spawn ?? rooms[id].playerStart ?? { x: 0, y: 0 };
    return { point: { x: p.x + 0.5, y: p.y + 0.5 }, side: OPPOSITE[doorSide(rooms[other], theirs, rooms[id])], door: null };
  };
  const neighbours = (id) => [...pairs.keys()]
    .map((pair) => pair.split('>'))
    .filter(([a, b]) => a === id || b === id)
    .map(([a, b]) => (a === id ? b : a));

  const boxes = {};
  const placed = [];
  let left = ids.slice();
  let shelfX = 0;
  while (left.length) {
    // Each piece of the area not joined to the rest by its own doors starts
    // a patch of its own: past the way out into the area between them, when
    // there is one (Mount Vigil's two halves, either side of Heralds' Rest),
    // or else to the right of what's there.
    const bridge = placed.length ? bridgeTo(left, rooms, boxes) : null;
    const root = bridge?.id ?? rootOf(left, rooms);
    let first = { id: root, x: shelfX, y: 0, ...size(rooms[root]) };
    if (bridge) first = clearSpot({ ...first, x: bridge.x, y: bridge.y }, bridge.side, placed);
    boxes[root] = first;
    placed.push(first);
    const queue = [root];
    while (queue.length) {
      const id = queue.shift();
      const here = boxes[id];
      // Doors in the order they appear in the room, so the same rooms always lay out the same way.
      for (const next of neighbours(id).sort((a, b) => order(rooms[id], a) - order(rooms[id], b))) {
        if (boxes[next]) continue;
        const out = doorway(id, next);
        const back = doorway(next, id);
        const { w, h } = size(rooms[next]);
        const box = { id: next, w, h, x: 0, y: 0 };
        if (out.side === 'right' || out.side === 'left') {
          box.x = out.side === 'right' ? here.x + here.w + GAP : here.x - GAP - w;
          box.y = Math.round(here.y + out.point.y - back.point.y);
        } else {
          box.y = out.side === 'down' ? here.y + here.h + GAP : here.y - GAP - h;
          box.x = Math.round(here.x + out.point.x - back.point.x);
        }
        const spot = clearSpot(box, out.side, placed);
        boxes[next] = spot;
        placed.push(spot);
        queue.push(next);
      }
    }
    left = left.filter((id) => !boxes[id]);
    shelfX = Math.max(...placed.map((b) => b.x + b.w)) + GAP * 3;
  }

  const links = [...pairs.keys()].map((pair) => {
    const [a, b] = pair.split('>');
    const out = doorway(a, b);
    const back = doorway(b, a);
    return { a, b, from: edgePoint(boxes[a], out.point, out.side), fromSide: out.side, to: edgePoint(boxes[b], back.point, back.side), toSide: back.side };
  });

  // Doors out of the area, and to rooms of it you haven't been in.
  const exits = [];
  for (const id of ids) {
    for (const door of rooms[id].doors ?? []) {
      const target = ROOMS[door.to];
      if (!target || door.to === id) continue;
      const inside = Boolean(rooms[door.to]);
      const side = doorSide(rooms[id], door, roomForChapter(target));
      exits.push({ room: id, to: door.to, inside, side, at: edgePoint(boxes[id], doorCentre(door), side), area: mapAreaOf(roomForChapter(target)) });
    }
  }

  // Things worth a mark: save points, shops and green updrafts.
  const marks = [];
  for (const id of ids) {
    const room = rooms[id];
    for (const prop of room.props ?? []) {
      const kind = prop.save ? 'save' : prop.shop ? 'shop' : prop.travel ? 'draft' : null;
      if (kind) marks.push({ room: id, kind, x: boxes[id].x + prop.x + 0.5, y: boxes[id].y + prop.y + 0.5 });
    }
    for (const npc of room.npcs ?? []) {
      if (npc.shop) marks.push({ room: id, kind: 'shop', x: boxes[id].x + (npc.x ?? 0) + 0.5, y: boxes[id].y + (npc.y ?? 0) + 0.5 });
    }
  }

  const masks = Object.fromEntries(ids.map((id) => [id, roomMask(rooms[id])]));
  const layout = { area, rooms, boxes, links, exits, marks, masks };
  layouts.set(key, layout);
  return layout;
}

// A room not yet placed that a way out of the placed rooms leads round to,
// through another area: where it goes, a long step past that way out.
function bridgeTo(left, rooms, boxes) {
  const areaOfDoor = (door) => (ROOMS[door.to] ? mapAreaOf(roomForChapter(ROOMS[door.to])) : null);
  for (const [id, box] of Object.entries(boxes)) {
    for (const door of rooms[id].doors ?? []) {
      const via = areaOfDoor(door);
      if (!via || rooms[door.to]) continue;
      for (const other of left) {
        const back = (rooms[other].doors ?? []).find((d) => areaOfDoor(d) === via && d.to !== door.to);
        if (!back) continue;
        const side = doorSide(rooms[id], door, roomForChapter(ROOMS[door.to]));
        const { w, h } = size(rooms[other]);
        const from = edgePoint(box, doorCentre(door), side);
        const into = doorCentre(back);
        const far = GAP * 8;
        if (side === 'right') return { id: other, side, x: from.x + far, y: Math.round(from.y - into.y) };
        if (side === 'left') return { id: other, side, x: from.x - far - w, y: Math.round(from.y - into.y) };
        if (side === 'up') return { id: other, side, x: Math.round(from.x - into.x), y: from.y - far - h };
        return { id: other, side, x: Math.round(from.x - into.x), y: from.y + far };
      }
    }
  }
  return null;
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Where a room's first door to `other` comes in its list (for a steady order).
function order(room, other) {
  const i = (room.doors ?? []).findIndex((d) => d.to === other);
  return i < 0 ? 999 : i;
}
