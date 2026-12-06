// THE DUNE TOP (a back way, 2026-11-22): the clifftop over the Wrack Shore, from the top of the dunes
// to the grass above the boardwalk. The shore folk walked it to the boats in Saltcombe when the tide
// was over the tide-clock rocks; their path is still trodden into the marram. It skips the tide clock
// and the bathtub, so it's a quick way back to the dunes (and the hulk) from the boardwalk's updraft.
//   - From the dunes: rocks heaped against the north-east cliff (wrack_dunes 39-40, rows 2-3: a `b`
//     step and a `B` ledge) jump you up to a slip in the cliff (39-40, 1), and out at the west end here,
//     on a low shelf (rows 5-7) under a rock step.
//   - From the boardwalk: a scuffed rock at the edge of the boards (wrack_boardwalk 11,11) is a step up
//     onto the clifftop grass (out of reach before this), and a gap at its west edge (0, rows 9-10) comes
//     out at the east end here.
//   - THE LADDER (22 Nov 2026, was a gate tied shut): the trodden path climbs the rock step from the
//     shelf to the ledge above (row 2) by a rope ladder at x 4 (rows 3-4). The fishers left it rolled up
//     and lashed to two stakes on the ledge (the lever `dune_gate`, 4,2), so it can only be kicked down
//     from up there, coming from the boardwalk: the way can't be used to walk past the Dowager going
//     east until then. Once it's down it stays down (`ladder: 2` on the gate, see room.js ladderAt).
// PUZZLE-FREE, no monsters. A purse by the lifebuoy post (60). Hints are in the world only: boot
// prints up to the rocks in the dunes, the scuffed step on the boardwalk, and from the shelf the rolled
// ladder showing over the lip of the step; nobody in the party says a word.
// Tile key (see src/overworld/coastTiles.js, wrack):
//   #  cliff top (solid)   W  cliff face (solid)   ,  salt grass   :  the trodden path   N  marram (walk)
//   O  boulder (solid)   ~  sea (solid)   x  barnacle rock (solid)
// (draft)

export const WRACK_DUNE_TOP = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'wrack_dune_top',
  // The room's name, for the Room Editor.
  name: 'THE DUNE TOP',
  // The region it's in (src/data/areas.js): the title card, the storm look and the battle background.
  area: 'wrack',
  // The Wrack Shore's song (src/data/music/wrackTheme.js), and the sounds of the place under it.
  music: 'wrack',
  ambience: 'storm_shore',
  // After chapter 5 the storm is over (`calmAfter`, see atmosphere.js): no rain, a washed grey-blue light, quieter sounds.
  calmAfter: { scene: 'the_light_answers', atmosphere: { rain: 0, lightning: 0, spray: 0.2, foam: 0.6, fog: 0.15, drips: 0.4, gulls: 0.6, shimmer: 0.5 }, ambience: 'calm_shore', lamplight: { shade: 0.16, tint: '34, 44, 68' }, skyline: true },
  vesWell: true,
  // Weathered open-air rock (coastTiles.js `crag`), as on the headland.
  crag: [{ x: 0, y: 0, w: 34, h: 2 }, { x: 0, y: 3, w: 9, h: 2 }, { x: 9, y: 5, w: 2, h: 2 }, { x: 0, y: 7, w: 34, h: 4 }],
  // The Last Light's foot, on the skyline, far off to the north-east.
  lastLight: { x: 27, y: 1, scale: 0.75 },

  tiles: [
    '##################################', // 0
    '##WWWW####WWWWWWWWW####WWWWWW###WW', // 1
    '#W,,:::::::,,,,,,,,WWWW,,,,,,WW,,#', // 2
    '#WWWWWWWW::::,,,,,,,,,,,,,::::::::', // 3
    '#WWWWWWWW,,::::::::::::::::,,,,,,:', // 4
    ':::::,N,,WW,,,O,,,,,,N,,,,,,,,,,,#', // 5
    ':,,N,,,,,WW,,,,,,,,,,,,,,,,,,,,O,#', // 6
    '#W,,,WWWWWWW,,,WWWWWWWWW,,WWWWWWW#', // 7
    '#WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW#', // 8
    '#WWWWWWWW##WWWWWWWWWWWWWWWW##WWWW#', // 9
    'xWWWWWWWWWWWWW~~~WWWWWWWWWWWWWWWWx', // 10
    '~~~x~~~~~~~~~~~~~~~~~~~x~~~~~~~~~~', // 11
    '~~~~~~~~~~x~~~~~~~~~~~~~~~~~x~~~~~', // 12
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 13
  ],

  // Where the player starts, in tile coordinates (up from the dunes, on the shelf).
  playerStart: { x: 2, y: 5 },

  doors: [
    // West, off the shelf: down the slip to the top of the dunes' rocks.
    { x: 0, y: 5, w: 1, h: 2, to: 'wrack_dunes', spawn: { x: 39, y: 4 } },
    // East: out onto the grass over the boardwalk.
    { x: 33, y: 3, w: 1, h: 2, to: 'wrack_boardwalk', spawn: { x: 2, y: 9 } },
  ],

  cutscenes: [],

  textFile: 'interactions/wrack.txt',
  props: [
    // The fishers' rope ladder down the rock step: rolled up and lashed to its stakes on the ledge
    // (only from up there), and hanging down the face (4, rows 3-4) once it's been kicked down.
    { sprite: 'c5_dune_ladder_stakes', x: 4, y: 2, flat: true, walkable: true, text: 'dunetop_stakes', lever: 'dune_gate' },
    { sprite: 'c5_dune_ladder_up', x: 4, y: 4, flat: true, text: 'dunetop_ladder', opensWith: ['dune_gate'], openText: 'dunetop_ladder_down', openLook: 'c5_dune_ladder_down', ladder: 2 },
    // The lifebuoy post the fishers kept up here, and a purse in the grass by it.
    { sprite: 'c5_lifebuoy_post', x: 24, y: 2, text: 'dunetop_buoy' },
    { sprite: 'gold_pouch', x: 26, y: 2, text: 'dunetop_pouch', gold: 60, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // A boat turned over to sit out the weather, a cairn, wind in the grass.
    { sprite: 'c5_boat_upturned', x: 17, y: 6, text: 'dunetop_boat' },
    { sprite: 'c5_rocks_weedy', x: 11, y: 6, text: 'dunetop_cairn' },
    { sprite: 'c5_rock_weedy', x: 30, y: 5, text: 'shore_rocks' },
    { sprite: 'shore_nest', x: 7, y: 6, text: 'sl_nest', walkable: true },
    { sprite: 'sy_dune_grass', x: 3, y: 2, text: 'steps_dune', animation: 'sy_dune_grass', speed: 0.4, walkable: true },
    { sprite: 'sy_dune_grass', x: 15, y: 2, text: 'steps_dune', animation: 'sy_dune_grass', speed: 0.44, walkable: true },
    { sprite: 'sy_dune_grass', x: 22, y: 6, text: 'steps_dune', animation: 'sy_dune_grass', speed: 0.38, walkable: true },
    { sprite: 'sy_dune_grass', x: 29, y: 6, text: 'steps_dune', animation: 'sy_dune_grass', speed: 0.42, walkable: true },
    { sprite: 'c5_marram', x: 13, y: 5, flat: true, walkable: true },
    { sprite: 'c5_marram', x: 27, y: 5, flat: true, walkable: true },
    { sprite: 'c5_sea_holly', x: 20, y: 5, flat: true, walkable: true },
    { sprite: 'c5_sea_holly', x: 5, y: 5, flat: true, walkable: true },
    { sprite: 'boot_print', x: 10, y: 4, flat: true, walkable: true },
    { sprite: 'boot_print', x: 2, y: 6, flat: true, walkable: true },
    { sprite: 'boot_print', x: 21, y: 3, flat: true, walkable: true },
    { sprite: 'c5_gull_marks', x: 31, y: 3, flat: true, walkable: true },
  ],
  tileTexts: { '#': 'landing_cliff', W: 'landing_cliff', '~': 'walk_sea', x: 'landing_rock', ':': 'dunetop_path' },

  npcs: [],
};
