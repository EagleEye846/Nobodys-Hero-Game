// THE WIND BRIDGE: a chasm the whole height of the room, a glow far down in it, and over it an old
// bridge of fitted stone that bends as the rock let its builders. On the far side a wall across the
// way north, a gate in it, and by the gate a dead beacon: whoever built it wanted fire before they'd
// open. On the near side, a heap of clinker still burning. Carry an ember over (Bramble), and the
// WIND comes up the chasm in gusts (emberLands.js `windBridge`): one hard gust out on the bridge and
// it's gone, unless you stand still and let Ves hold her umbrella over it. `ves_shields_the_ember` the
// first time. On the far bank, with the ember: `tatter_takes_the_ember` (Ferris's fifth appearance,
// draft). A spur of the bridge runs out to the old pier on a pillar, a purse on it. A charcur on the
// near bank, south, off the way.
// (draft, 23 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_WIND_BRIDGE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_wind_bridge',
  // The room's name, for the Room Editor.
  name: "THE WIND BRIDGE",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.3, haze: 0.45, gusts: 0.8, embers: 2, warm: 1.4, fall: 0.8 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },
  // The ember: it has a long way to go here (a bridge of 33 tiles, and the bank).
  embers: { reach: 44, handAfter: 'tatter_takes_the_ember' },
  // The wind up the chasm, over the bridge (x 10-32, rows 5-14).
  windBridge: { box: [10, 5, 32, 14], every: 4.6, warn: 1.4, lasts: 1.2, blow: 0.75, firstScene: 'ves_shields_the_ember' },
  // Ferris, on the far bank, if you come with fire.
  emberScene: { scene: 'tatter_takes_the_ember', box: [32, 9, 36, 14] },

  tiles: [
    '####################################W..#####',
    '###############////###/////#########...#####',
    '##############////////////////######...#####',
    '#####WWW####///////////////////#####...#####',
    '##WWW...WW#/////////////////////###W...W####',
    '##........#/////////////////////###.....####',
    '#W......../////////////////////####.....####',
    '#.........//////=========//////##WW.....WW##',
    '#.........//////=///=///=//////#W.........W#',
    'W........../////=///=///=//////#...........#',
    '............////=///=///=///////...........#',
    '..........=======//===//=///////...........#',
    '#...........///////===//=////////..........#',
    '#........../////////////=========..........#',
    '#..........//////////////////////..........#',
    '#.........///////////////////////+++++++++.#',
    '##........//////////////////////.+++++++++.#',
    '###.......//////////////////////.+++++++++##',
    '#####...###////////////////////##++++-++++##',
    '##############////////#///////#####+++++####',
    '################/////####///################',
    '############################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 10 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    // (draft, 24 Nov 2026) The near bank now comes down from the Breathing Hills (their last room, the Bellows Pass).
    { x: 0, y: 10, w: 1, h: 2, to: 'bh_bellows_pass', spawn: { x: 33, y: 16 } },
    { x: 37, y: 0, w: 2, h: 1, to: 'el_claw_stair', spawn: { x: 16, y: 26 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [

  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (29 Nov 2026, Patrick: no save points in the ember lands) A save crystal near the way in.
    { sprite: 'savepoint', x: 2, y: 6, save: true },
    // The near bank: the burning heap.
    { sprite: 'el_smoulder', x: 5, y: 8, text: 'smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    // The far bank: the beacon, and the gate it opens.
    { sprite: 'el_beacon', x: 40, y: 8, brazier: 'wind_gate', text: 'beacon' },
    { sprite: 'el_fire_gate', x: 36, y: 4, opensWith: ['wind_gate'], openLook: 'el_fire_gate_open', text: 'fire_gate', openText: 'fire_gate_open' },
    // The old pier.
    { sprite: 'gold_pouch', x: 20, y: 12, text: 'pier_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // Scales the wind has blown against the far bank's foot.
    { sprite: 'el_scale_standing', x: 33, y: 17, text: 'scale_standing' },
    { sprite: 'lc_glow', x: 20, y: 16, walkable: true, flat: true, glow: [{ dy: -4, pool: 160, strength: 0.42, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 14, y: 3, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 27, y: 18, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 37, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.34, flicker: 0.14, color: '255, 70, 24' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // basalt stubs and black glass in the near bank's north-west corner, a smoking cone on the far bank's east
    // edge, fireweed on both banks. Nothing between the burning heap and the bridge, or the bridge and the
    // beacon.
    { sprite: 'cl6_basalt_stubs', x: 2, y: 5, decor: true },
    { sprite: 'cl6_obsidian', x: 8, y: 5, decor: true },
    { sprite: 'cl6_fumarole', x: 42, y: 14, animation: 'cl6_fumarole', speed: 0.25, decor: true },
    { sprite: 'cl6_fireweed', x: 36, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 3, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 6, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 38, y: 12, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // A charcur on the near bank, south (x 2-8, row 15), off the walk to the heap and the bridge (rows 8-11).
  npcs: [
    { enemy: 'scorched_charcur', x: 5, y: 15, patrol: [2, 8], behaviour: 'patrol' },
  ],
};
