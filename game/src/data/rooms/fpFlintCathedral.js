// THE FLINT CATHEDRAL (the Flint Pits, room 8 of 12): a huge cavern the miners worked out over a hundred
// years, so big your light doesn't reach the walls. Where it does, flint nodules stare out of the white
// chalk in their thousands, like eyes. A crack in the roof lets down a thread of the day. `the_flint_cathedral`
// plays as you come in. Free of puzzles: a purse up on a shelf of chalk in the east (jump to the low step,
// then the shelf). A knapper and a fug.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_FLINT_CATHEDRAL = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_flint_cathedral',
  // The room's name, for the Room Editor.
  name: "THE FLINT CATHEDRAL",
  area: 'ashroad',
  titleArea: 'flintpits',
  tileLook: 'flint',
  // Under the ground: lit as it's lit (no sky; daylight.js), with any shaft to the sky carrying the hour.
  underground: true,
  music: 'flintPits',
  echo: 'cave',
  battleArea: 'flint_gallery',
  vesWell: true,
  // No lamplight: the dark and the light in it are the pits' own (flintPits.js).
  lamplight: false,
  ambience: 'deep_camp',
  emberDark: 0.82,
  // The crack in the roof.
  skyOpenings: [{ x: 18, y: 1, w: 3, h: 1, reach: 120 }],

  tiles: [
    '######################################',
    '##############WW#W#WWWW###############',
    'WWW#W######WWWWWWWWWWWWW#WW####WW#####',
    'WWWWWW#####WWW..........WWWW###WWW####',
    '.....WWW#WW.................WW#BBB####',
    '......WWW.....................WBBB####',
    '##............................bbbW####',
    '###...........................bbb.####',
    '####W.............................WW##',
    '###W........OO..,..,,,,............W##',
    '###W...........,,,,,..,,,...........##',
    '###..........,.,.,,,,,,,,,..........##',
    '###..........,,,,,..,,,,,...........##',
    '###..........,,,,,,,,,,,,...........##',
    '####..........,,..,.,,,,OO.........###',
    '####............,.,.,.,...........##WW',
    '#####.............................WWWW',
    '######..........O.....................',
    '#######.........................##....',
    '#########....................#.#######',
    '###########..................#########',
    '###############.........##############',
    '######################################',
    '######################################',
  ],

playerStart: { x: 1, y: 4 },

  doors: [
    { x: 0, y: 4, w: 1, h: 2, to: 'fp_deep_shaft', spawn: { x: 22, y: 3 } },
    { x: 37, y: 17, w: 1, h: 2, to: 'fp_bad_air', spawn: { x: 1, y: 43 } },
  ],

  // (27 Nov 2026) No walk-on scene any more: the west flint wall is an optional look (below).
  cutscenes: [
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    // (draft, 29 Nov 2026, Patrick: 'like no save points in the flint') A save before the bad air, by the way east.
    { sprite: 'savepoint', x: 32, y: 16, save: true },
    // The walls of knapped flint, like dark mirrors.
    // (27 Nov 2026) The first Z plays the_flint_cathedral (optional; the "!" copy), after that the plain words.
    { sprite: 'fp_flint_mirror', x: 15, y: 3, text: 'flint_eyes', after: 'the_flint_cathedral' },
    { sprite: 'fp_flint_mirror', x: 15, y: 3, text: 'flint_eyes', notice: true, playScene: 'the_flint_cathedral', until: 'the_flint_cathedral' },
    { sprite: 'fp_flint_mirror', x: 20, y: 3, text: 'flint_eyes' },
    { sprite: 'fp_prop_smoulder', x: 6, y: 7, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 8, y: 16, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    // The purse up on the shelf.
    { sprite: 'gold_pouch', x: 32, y: 4, text: 'shelf_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'fp_flake_heap', x: 17, y: 12, flat: true, walkable: true, text: 'flake_heap' },
    { sprite: 'fp_flake_heap', x: 22, y: 10, flat: true, walkable: true, text: 'flake_heap' },
    { sprite: 'fp_antler_pick', x: 27, y: 19, flat: true, walkable: true, text: 'antler_pick' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 10 pieces (4 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'dg_rota_board', x: 25, y: 4, decor: true },
    { sprite: 'dg_prop_lean', x: 4, y: 4, decor: true },
    { sprite: 'dg_prop_stub', x: 12, y: 4, decor: true },
    { sprite: 'fp_antler_pick', x: 31, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'dg_grit', x: 30, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'fp_flake_heap', x: 14, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'dg_boots', x: 26, y: 4, walkable: true, decor: true },
    { sprite: 'dg_scorch', x: 21, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'dg_tin_mug', x: 27, y: 13, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'cathedral_wall', '#': 'cathedral_wall', O: 'nodule', b: 'chalk_step', B: 'chalk_step', ',': 'flakes_floor' },

  npcs: [
    { enemy: 'knapper', x: 22, y: 18, patrol: [18, 27], behaviour: 'patrol' },
    { enemy: 'fug', x: 25, y: 8, patrol: [22, 28], behaviour: 'patrol' },
  ],
};
