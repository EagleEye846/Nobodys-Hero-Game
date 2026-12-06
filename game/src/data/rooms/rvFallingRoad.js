// THE FALLING ROAD: the road drops off the camps' high ground in three switchbacks down a long slope, east, back
// west, east again, and at the foot the river: grey, slow, wide. A signpost at the top with every arm burnt blank
// but one, pointing down: FORD. Ferris's small boots go down ahead of you. Puzzle-free. The first sight (and the
// first sound, after a long hush) of moving water: the scene ashwater_below on the first bend.
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_FALLING_ROAD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_falling_road',
  // The room's name, for the Room Editor.
  name: 'THE FALLING ROAD',
  // Drawn and lit as the Ash Road (so its heaps, embers, digging, weather and fights work here), with the
  // river's own letters (rooms rv_*, src/overworld/ashwaterTiles.js) and title card (THE ASHWATER).
  area: 'ashroad',
  titleArea: 'ashwater',
  // "Grey Water" (src/data/music/ashwaterTheme.js), and the river under it (src/audio/roomAmbience.js).
  music: 'ashwater',
  // The grey stretch's one fight song, for the Ash Road's monsters that turn up here too (draft).
  battleSongs: { ashBattle: 'ashBattleRiff' },
  ambience: 'rv_river',
  weather: 'ash',
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '44, 42, 40' },

  tiles: [
    '#########W#W##W####WW#W##W##WW######',
    '#WWWWWWWW.W.WW.WWWW..W.WW.WW.,WWW###',
    'W........,.T.........,.......,.,.W##',
    ':::::::::::::::::::::::::::::::.,.##',
    '.,............O....,.,....,,.::..W##',
    '#.............,..............::...##',
    '#######.#####.###.###.#..#,..::...##',
    '##W#####W##W######W#W#####..,::..###',
    '##,WWWWW.WW.WWWWWW,W.WWWWW...::.,W##',
    '###.........,....,.......T...::...##',
    '##W..::::::::::::::::::::::::::..,##',
    '##...::..,............O.........,W##',
    '###..::,.#######,#####.###.#..###.##',
    '###..::..W#################W########',
    '###..::...WWWWWWWWWWWWWWWWW.WWWWWWW#',
    '##W..::....................,..T,..,W',
    '##...:::::::::::::::::::::::::::::::',
    '##.....,....,.....,O,.......,.......',
    '##,.,......,..,...............,....#',
    'WWqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqW',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],

  playerStart: { x: 1, y: 3 },

  doors: [
    { x: 0, y: 3, w: 1, h: 2, to: 'camps_last_fire', spawn: { x: 30, y: 8 } },
    { x: 35, y: 16, w: 1, h: 2, to: 'rv_grey_shallows', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // The first bend: the river comes into sight below (src/data/scenes/ashwaterBelow.js).
    { x: 26, y: 7, w: 7, h: 1, scene: 'ashwater_below' },
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // The signpost at the top: every arm burnt blank but the one pointing down the slope.
    { sprite: 'rv_signpost', x: 4, y: 2, text: 'signpost' },
    // In a nook at the west end of the second run.
    { sprite: 'gold_pouch', x: 32, y: 11, text: 'falling_pouch', gold: 70, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // A few things on the slope, and the shingle at the foot.
    { sprite: 'cl6_lean_snag', x: 20, y: 2, text: 'rv_snag' },
    { sprite: 'cl6_crow_snag', x: 9, y: 9, text: 'rv_snag' },
    { sprite: 'lc_tuft', x: 17, y: 5, walkable: true, decor: true },
    { sprite: 'lc_tuft_b', x: 27, y: 17, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 6, y: 19, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 28, y: 19, walkable: true, decor: true },
    { sprite: 'rv_pike_bones', x: 15, y: 19, walkable: true, decor: true, text: 'pike_bones' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 11 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag_tree', x: 8, y: 2, decor: true },
    { sprite: 'al_stump_axe', x: 10, y: 15, decor: true },
    { sprite: 'rv_pollard', x: 28, y: 15, decor: true },
    { sprite: 'rv_reeds', x: 10, y: 19, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 6, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 5, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 25, y: 19, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 26, y: 19, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 4, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 5, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'rv_pike_bones', x: 12, y: 16, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  // (draft, 4 Dec 2026) The rock faces here carry the burn marks (scorch_lines).
  tileTexts: { '#': 'rv_rock', W: 'scorch_lines', '~': 'rv_slurry', q: 'rv_shingle', O: 'rv_boulder', T: 'rv_tree' },

  // A soot gull on the second run (x 10 to 18, row 11); the scene is on the first bend (x 26 to 32).
  npcs: [
    { enemy: 'soot_gull', x: 14, y: 11, patrol: [10, 18], behaviour: 'patrol' },
  ],
};
