// THE WADING PLACE: a straight shallow ford between two banks, the river across the middle of the room. Across it
// from bank to bank stands a line of tall poles, grey with age, the oldest wood in the valley, set so far apart
// that only somebody very tall could have waded from one to the next: THE KNIGHT'S TRAIL (the_wading_poles).
// Nobody crosses here now; you walk the south bank on east. Puzzle-free. Sooty otters, an ashling.
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_WADING_POLES = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_wading_poles',
  // The room's name, for the Room Editor.
  name: 'THE WADING PLACE',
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
    '#WW##WW##W##W####WW################W####',
    '#..WW..WW.WW.WWWW..WWWWWWWWWWWWWWWW.WW##',
    '##,......,,.....................,.....##',
    '##..,........,.,...........,..........##',
    '#W..,.................................W#',
    'WqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqW',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~.~~~~~~.~..~~~~~q.~.....~~~~~~~~~~~',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqW',
    '#.qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq...',
    '#....q::::::::::::::::::::::::::::::::::',
    '#.....::........,...,,,..O.......,....,#',
    '#....,::.....T..,..............T.,....,#',
    '######::################################',
  ],

  playerStart: { x: 6, y: 16 },

  doors: [
    { x: 6, y: 17, w: 2, h: 1, to: 'rv_grey_shallows', spawn: { x: 29, y: 1 } },
    { x: 39, y: 13, w: 1, h: 2, to: 'rv_ferry_steps', spawn: { x: 1, y: 4 } },
  ],

  cutscenes: [
    // Level with the poles, on the bank path (src/data/scenes/theWadingPoles.js).
    // (draft, 27 Nov 2026) A whole band across the bank (rows 12-16), so it can't be walked round.
    { x: 16, y: 12, w: 1, h: 5, scene: 'the_wading_poles' },
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_wrapper_pile', x: 2, y: 15, text: 'boy_pile' },
    // The knight's wading poles, from the north bank's shingle across to the south bank's.
    { sprite: 'rv_wading_pole', x: 18, y: 5, text: 'wading_pole' },
    { sprite: 'rv_wading_pole_b', x: 18, y: 8, text: 'wading_pole' },
    { sprite: 'rv_wading_pole', x: 18, y: 11, text: 'wading_pole' },
    { sprite: 'rv_reeds', x: 9, y: 12, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 27, y: 12, walkable: true, decor: true },
    { sprite: 'rv_pollard', x: 35, y: 15, text: 'pollard' },
    { sprite: 'lc_tuft', x: 22, y: 16, walkable: true, decor: true },
    { sprite: 'rv_mooring_stone', x: 3, y: 13, text: 'mooring_stone' },
    // Across the river, out of reach on the north bank: an old boat turned over.
    { sprite: 'ar_boat', x: 30, y: 3, text: 'far_boat' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'rv_mooring_stone', x: 34, y: 2, decor: true },
    { sprite: 'al_snag_tree', x: 22, y: 2, decor: true },
    { sprite: 'rv_reeds_b', x: 15, y: 5, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 38, y: 5, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 37, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 33, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 6, y: 12, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', q: 'rv_shingle', O: 'rv_boulder', T: 'rv_tree' },

  // Sooty otters at either end of the bank path (x 9 to 12 and x 26 to 32, rows 13 to 15), and an ashling
  // by the east end (x 33 to 36): all clear of the scene's walk (x 16 to 20).
  npcs: [
    { enemy: 'smut_otter', x: 10, y: 15, patrol: [9, 12], behaviour: 'patrol' },
    { enemy: 'smut_otter', x: 29, y: 15, patrol: [26, 32], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the ashling by the east end is gone.
  ],
};
