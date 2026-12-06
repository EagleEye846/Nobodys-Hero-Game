// (draft) Soft edges for Chapters 1 and 2: the Long Stair's grass, Mount Vigil's snow
// and its ice caves. The same pass the coast, Sunnyside and Chapters 3 and 4 use
// (tileBlend.js), with these places' own colours, so their rooms stop reading as a
// grid of squares:
//
//  - the grass slopes of the Long Stair: one green under big soft patches of
//    lighter and darker turf (no more checkerboard), the dirt paths fraying into the
//    grass instead of stopping on a ruled line, grass creeping over the edges of the
//    old stone stair, the rock cliffs with a ragged overhang and a foot with stones
//    fallen from it, and tufts, clover, pebbles and twigs lying about;
//  - Mount Vigil and Heralds' Rest under snow: soft wind-scalloped shading over the
//    snow (it stays calm and white: only a few things lying about), trodden paths
//    with wandering edges, snow drifted over the edges of the swept lanes and the
//    frozen pools, a cornice of snow hanging over the ice cliffs, a soft shadow at
//    the foot of every cabin and cliff;
//  - the ice caves inside the spire: the floor one cold stone under patches of frost
//    and shadow (no more squares), ragged frozen pools, rough rock walls with a
//    ragged overhang and fallen stones, and a soft shadow along every wall.
//
// Only the room's picture changes, painted once when the room is built: no tile's
// solidity or height, nothing you can walk on or bump into, and none of the lighting.
// It is on only for the rooms listed in ROOM_LOOKS, picked in the rooms pass of
// 23 November 2026 (notes/docs/rooms-pass-ch1-2-2026-11-23.md). A room can still
// opt out with `softEdges: false`.

// Which look each room gets.
const ROOM_LOOKS = {
  // The Long Stair (Chapter 2's start).
  beyond_ruins: 'grass',
  climb_start: 'grass',
  goat_track: 'grass',
  sheer_face: 'grass',
  // Mount Vigil's snowfields and shelves, and Heralds' Rest (not the spire's wrap-round faces).
  vigil_second_cairn: 'snow',
  vigil_cloud_bank: 'snow',
  vigil_high_shelf: 'snow',
  vigil_broken_span: 'snow',
  vigil_lamplighters_ledge: 'snow',
  vigil_weathervanes: 'snow',
  vigil_vane_gardens: 'snow',
  vigil_owl_shelf: 'snow',
  vigil_summit: 'snow',
  rest_gate: 'snow',
  rest_square: 'snow',
  rest_lookout: 'snow',
  // The spire's wrap-round climbs: only those with no ground running over the seam where the
  // picture wraps (the pass doesn't wrap its patches), so no line shows at the join.
  vigil_ice_face: 'snow',
  vigil_knife_edge: 'snow',
  vigil_shoulder: 'snow',
  vigil_spire_neck: 'snow',
  vigil_gale_face: 'snow',
  vigil_hollow: 'grass',
  // The ice caves inside the spire.
  cave_entry: 'icecave',
  cave_gallery: 'icecave',
  ice_cave_throat: 'icecave',
  ice_cave_grotto: 'icecave',
  ice_cave_hall: 'icecave',
  ice_cave_roost: 'icecave',
  vigil_ice_chimney: 'icecave',
  // The Ruins (Chapter 1).
  ruins_entrance: 'ruins',
  lantern_hall: 'ruins',
  pillar_room: 'ruins',
  flower_room: 'ruins',
  way_out: 'ruins',
};

const ROCK = {
  // The Long Stair's grey cliffs (the same stone as drawCliffFace in tileset.js).
  deepRock: '#2c5230', deepRock2: '#1c2a1e', rockLo: '#443e4c', rim: '#4f8a4a',
  rock: ['#6a6372', '#736c7c', '#625b6a'],
};

const LOOKS = {
  grass: {
    kinds: { ',': 'turf', ':': 'path', s: 'steps' },
    standing: 'T',
    walls: 'm',
    faces: 'M',
    tops: 'm',
    natural: 'mM',
    amplitude: { 'path|turf': 5 },
    patches: {
      turf: ['#62a056', 0.3, '#3a6c37', 0.42],
      path: ['#a5845a', 0.28, '#6e5236', 0.34],
      steps: ['#cfc8ba', 0.16, '#6a6274', 0.24, true],
    },
    p: {
      ...ROCK,
      ground: ['#8f6f48'], hi: '#a5845a', lo: '#76583a', crack: '#5e4630', speck: ['#6a5a52', '#b0a090', '#8a8698'],
      turf: ['#4a8446', '#4f8a4a'], turfHi: '#6aa65c', turfLo: '#3b6d38', flowers: ['#f2e6c8', '#ffd25e', '#f0a8c8', '#a8c8f0'],
      weed: ['#3b6d38', '#4f8a4a'], weedHi: '#6aa65c', driftwood: '#5a4632',
    },
    lists: { turf: ['tuft', 'flowers', 'clover', 'tuft', 'pebble', 'tuft'], path: ['pebble', 'stone', 'twig', 'pebble', 'tuft'], steps: ['weed'] },
    chance: { turf: 0.3, path: 0.3, steps: 0.08 },
    edgeScatter: [{ on: 'path', from: 'turf', colors: ['#4f8a4a', '#3b6d38', '#6aa65c'], chance: [0.12, 0.07, 0.035, 0.015, 0.006] }],
    land: ['turf', 'path'],
  },
  snow: {
    kinds: { n: 'snow', i: 'trodden', l: 'lane', z: 'ice', s: 'steps', ',': 'turf', ':': 'path' },
    standing: 'YT',
    onFloor: 'Q',
    walls: 'AEm',
    faces: 'EM',
    tops: 'Am',
    natural: 'AEmM',
    amplitude: { 'snow|trodden': 3, 'ice|snow': 4, 'ice|trodden': 4, 'snow|turf': 4 },
    patches: {
      snow: ['#ffffff', 0.3, '#e2e9f3', 0.3],
      trodden: ['#e8edf5', 0.2, '#c3cddd', 0.2],
      lane: ['#c2b7a9', 0.12, '#6e6670', 0.22, true],
      ice: ['#eef8fc', 0.35, '#a4cde0', 0.3],
    },
    p: {
      // Under the cornice: snow, its lit lip, then the ice-veined rock (drawIceCliffFace's stone).
      deepRock: '#e2e9f3', deepRock2: '#7a86a0', rockLo: '#9aa6be', rim: '#f6f9fc',
      rock: ['#6f7a94', '#78849e', '#66718a'],
      ground: ['#edf2f9'], hi: '#ffffff', lo: '#b8c4d6', crack: '#8f9ab0', speck: ['#7e7890', '#9a95a6', '#5e5a6a'],
      turf: ['#8a8060'], turfHi: '#b8a878', turfLo: '#7a6e50', flowers: [],
      weed: ['#7a6e50', '#8a8060'], weedHi: '#b8a878', driftwood: '#5a3a22', track: '#c6d1e2',
    },
    lists: { snow: ['tracks', 'stone', 'tuft', 'tracks', 'twig'], trodden: ['pebble', 'tracks', 'pebble'], lane: ['pebble'], turf: ['tuft', 'pebble'], path: ['pebble'] },
    chance: { snow: 0.16, trodden: 0.22, lane: 0.04, turf: 0.2, path: 0.2 },
    land: ['snow', 'trodden', 'ice', 'turf', 'path'],
    stamps: snowStamps,
  },
  icecave: {
    kinds: { q: 'rockfloor', z: 'ice' },
    // (The false wall G is drawn as rough as the real rock round it, so the pass never gives a secret away.)
    natural: 'kKGE',
    walls: 'E',
    faces: 'E',
    amplitude: { 'ice|rockfloor': 5 },
    patches: {
      rockfloor: ['#46506a', 0.32, '#16131f', 0.46],
      ice: ['#d4ecf6', 0.12, '#7fa8c0', 0.22],
    },
    p: {
      deepRock: '#15121f', deepRock2: '#09070f', rockLo: '#27233a', rim: '#625a86', topRock: '#1f1a2e',
      rock: ['#3e3a52', '#46415c', '#39354c'],
      ground: ['#2d2a3c'], hi: '#3d394f', lo: '#211d2e', crack: '#17141f', speck: ['#3d394f', '#56506e', '#8fb0c8'],
      fleck: '#cfe6f5', driftwood: '#3d394f', weed: ['#39354c'], weedHi: '#56506e', turfLo: '#211d2e', turfHi: '#56506e',
    },
    lists: { rockfloor: ['crack', 'pebble', 'stone', 'barnacles', 'crack', 'pebble'], ice: [] },
    chance: { rockfloor: 0.28 },
    land: ['rockfloor', 'ice'],
  },
  ruins: {
    // The Ruins' halls: built stone, so no edge goes ragged. Big soft stains of grime and
    // wear run across the slabs (so a long hall isn't one tile over and over), a soft
    // shadow gathers along every wall and deepest in its corners, and grit, moss and
    // cracks lie about.
    kinds: { '.': 'flags', c: 'flags' },
    standing: 'SC',
    natural: '',
    patches: { flags: ['#463c7a', 0.16, '#1a1230', 0.28, true] },
    p: {
      ground: ['#2f2752'], hi: '#3f3570', lo: '#251e44', crack: '#1c1534', speck: ['#3f3570', '#5b4b8c', '#211a3c'],
      weed: ['#2e4a38', '#3a5a40'], weedHi: '#4f7a52', driftwood: '#7a2626', turfLo: '#2e4a38', turfHi: '#4f7a52',
      deepRock: '#120c1c', deepRock2: '#07040c', rockLo: '#251e44', rim: '#3d3168', rock: ['#4b3d78'],
    },
    lists: { flags: ['crack', 'pebble', 'weed', 'crack', 'stone'] },
    chance: { flags: 0.2 },
    land: [],
  },
};

// The snow's own little things: a bird's tracks running across it.
function snowStamps(p) {
  const f = (ctx, c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  return {
    tracks(ctx, x, y, r) {
      const n = 3 + Math.floor(r * 3);
      const dir = r > 0.5 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const bx = x + i * 3 * dir;
        const by = y + (i % 2) * 2;
        f(ctx, p.track, bx, by, 1, 1);
        f(ctx, p.track, bx - 1, by + 1, 3, 1);
      }
    },
  };
}

// Is the pass on for this room?
export function ch12BlendOn(room) {
  // (For before-and-after stills: tools/_roomStill.html?before=1 leaves the pass out.)
  if (globalThis.ROOMS_PASS_BEFORE) return false;
  return Boolean(room && ROOM_LOOKS[room.id] && room.softEdges !== false);
}
const cfgOf = (room) => LOOKS[ROOM_LOOKS[room.id]];

export function ch12BlendLook(room) {
  if (!ch12BlendOn(room)) return null;
  const cfg = cfgOf(room);
  // Nothing lies about on a ground with its own words (look at it and you read about it).
  const worded = new Set(Object.keys(room.tileTexts ?? {}).map((c) => cfg.kinds[c]).filter(Boolean));
  const lists = { ...cfg.lists };
  for (const k of worded) lists[k] = [];
  const land = new Set(cfg.land);
  return {
    p: cfg.p,
    kind: (c) => (c == null ? null : cfg.kinds[c] ?? null),
    naturalWall: (c) => cfg.natural.includes(c),
    isLand: (k) => land.has(k),
    isWater: (k) => k === 'water',
    patches: cfg.patches,
    lists,
    chance: cfg.chance,
    standing: cfg.standing,
    onFloor: cfg.onFloor,
    walls: cfg.walls,
    faces: cfg.faces,
    tops: cfg.tops,
    edgeScatter: (cfg.edgeScatter ?? []).filter((r) => !worded.has(r.on)),
    amplitude: (a, b) => (cfg.amplitude ?? {})[[a, b].sort().join('|')] ?? 0,
    stamps: cfg.stamps,
  };
}
