// THE SCALE FIELD: a long rolling field of black ground, and lying in it, in a trail that curves
// from the south-west to the north-east, old black scales as big as doors. Some flat, some sunk on
// edge like gravestones, one propped on a stone. The biggest stands upright by the road like a door
// in nothing (20,7): Bramble knocks on it (`the_scales`). Puzzle-free: a fight setup among the
// scales, which make blind corners. A charcoal stray hunts the way out (it chases), a soot gull
// wanders the north, a kindle beetle rolls its ball along the south. A purse under the lean-to.
// (draft, 23 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_SCALE_FIELD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_scale_field',
  // The room's name, for the Room Editor.
  name: "THE SCALE FIELD",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.32, haze: 0.5, gusts: 0.55, embers: 1.9, warm: 1.4, fall: 0.8 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },

  tiles: [
    '##########################################',
    '##########################################',
    '#################WWWWWWWWW################',
    '#########WWWWWWWW.........WWWWWWWWWWWW####',
    '########W...++.*......................WWWW',
    '####WWWW....+++...................,,,..:::',
    '####............................,:::::::::',
    '###W..........................:::::::::.##',
    'WWW........................::::::.......##',
    '::::::::::::..............::::,........###',
    ':::::::::::::::::::::::::::,,..........W##',
    '##..........::::::::::::::,,............##',
    '#W..............,,,.....................##',
    '#..............,,.......................##',
    '#.....mmmmmmm.,,.......................###',
    '###...MMMMMMM,,.......................####',
    '####.......,,,.................+.*....####',
    '######,,,,,,..................+++#########',
    '#########................*.......#########',
    '############.............#################',
    '##########################################',
    '##########################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 9 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'el_ash_line', spawn: { x: 34, y: 9 } },
    { x: 41, y: 5, w: 1, h: 2, to: 'el_glowing_flats', spawn: { x: 1, y: 5 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (draft, 27 Nov 2026) Banter triggers are whole bands across the room (a line you cross), not a patch.
    // (draft) Chapter 6 banter, second batch (src/data/scenes/ch6Banter.js): optional, plays once.
    // (draft, 27 Nov 2026) `banter_counting_scales` is optional now: Z on the prop it's about (props below).
    // Coming up the road, the first big one in sight.
    { x: 15, y: 1, w: 1, h: 20, scene: 'the_scales' },
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (29 Nov 2026, Patrick: no save points in the ember lands) A save crystal near the way in.
    { sprite: 'savepoint', x: 4, y: 12, save: true },
    // The door that isn't: the biggest, standing by the road.
    { sprite: 'el_scale_door', x: 20, y: 7, text: 'scale_door' },
    // The trail of them, south-west to north-east.
    { sprite: 'el_scale', x: 12, y: 17, text: 'scale' },
    { sprite: 'el_scale_standing_b', x: 8, y: 12, text: 'scale_standing' },
    // (draft, 27 Nov 2026) Z on it plays `banter_counting_scales` the first time; after that, its own words.
    { sprite: 'el_scale_b', x: 17, y: 14, text: 'scale', after: 'banter_counting_scales' },
    { sprite: 'el_scale_b', x: 17, y: 14, text: 'scale', notice: true, playScene: 'banter_counting_scales', until: 'banter_counting_scales' },
    { sprite: 'el_scale', x: 25, y: 13, text: 'scale' },
    { sprite: 'el_scale_standing', x: 29, y: 11, text: 'scale_standing' },
    { sprite: 'el_scale_b', x: 33, y: 8, text: 'scale' },
    { sprite: 'el_scale_standing_b', x: 37, y: 9, text: 'scale_standing' },
    // Propped on a stone, and something kept dry under it.
    { sprite: 'el_scale_leanto', x: 33, y: 15, text: 'leanto' },
    { sprite: 'gold_pouch', x: 35, y: 15, text: 'leanto_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'lc_glow', x: 13, y: 5, walkable: true, flat: true, glow: [{ dy: -4, pool: 70, strength: 0.3, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 31, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 70, strength: 0.3, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 41, y: 3, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.36, flicker: 0.14, color: '255, 70, 24' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // basalt stubs by the north rock, a smoking cone in the north-east, black glass in the south-west,
    // fireweed among the scales.
    { sprite: 'cl6_basalt_stubs', x: 18, y: 3, decor: true },
    { sprite: 'cl6_fumarole', x: 35, y: 4, animation: 'cl6_fumarole', speed: 0.25, decor: true },
    { sprite: 'cl6_obsidian', x: 10, y: 13, decor: true },
    { sprite: 'cl6_fireweed', x: 5, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 28, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 38, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 12, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 24, y: 17, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 33, y: 12, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // The charcur hunts the way out (x 34-38, row 7: it sees you and comes); the soot gull wanders the
  // north (x 24-31, row 4); the kindle beetle rolls along the south (x 12-21, row 18). All clear of the
  // scene's walk (x 15-19, rows 8-10).
  npcs: [
    { enemy: 'scorched_charcur', x: 36, y: 7, patrol: [34, 38], behaviour: 'chase' },
    { enemy: 'scorched_soot_gull', x: 28, y: 4, patrol: [24, 31], behaviour: 'wander' },
    { enemy: 'scorched_kindle_beetle', x: 16, y: 18, patrol: [12, 21], behaviour: 'patrol' },
  ],
};
