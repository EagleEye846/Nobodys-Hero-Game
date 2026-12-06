// THE GREY SHALLOWS: a wide shingle bend with the river round three sides of it. A drowned rowing boat full of ash,
// one oar standing up out of it. The way on is across the north channel on four stepping stones to the far bank;
// a purse lies on a shingle island off the east end, four more stones out. THE SURGE, taught: the river breathes,
// and every few seconds it swells up over the stones (ashwater.js); caught on one, you're washed back. A slurry
// pike lies under the slurry by the island's stones.
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_GREY_SHALLOWS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_grey_shallows',
  // The room's name, for the Room Editor.
  name: 'THE GREY SHALLOWS',
  // Drawn and lit as the Ash Road (so its heaps, embers, digging, weather and fights work here), with the
  // river's own letters (rooms rv_*, src/overworld/ashwaterTiles.js) and title card (THE ASHWATER).
  area: 'ashroad',
  titleArea: 'ashwater',
  // "Grey Water" (src/data/music/ashwaterTheme.js), and the river under it (src/audio/roomAmbience.js).
  music: 'ashwater',
  ambience: 'rv_river',
  weather: 'ash',
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '44, 42, 40' },
  // The river breathes: the swell comes over the stones every 5.6 s, moving downstream (east).
  surge: { every: 5.6, warn: 1.3, lasts: 1.4, lag: 0.28, first: 'surge_first' },

  tiles: [
    '#################~~~~~~~~WWWW..WWW####',
    '#################~~~~~~~..........WWW#',
    '#################~~~~~~~~............W',
    '#################~~~~~~~~~~~~-~~~~~~~~',
    '#################~~~~~~~~~~~~-~~~~~~~~',
    '#################~~~~~~~~~~~~-~~~~~~~~',
    '##W###W####WW##WW~~~~~~~~~~~~-~~~~~~~~',
    '#WqWWWqWWWWqqWW~~~q~~~~~~~~qqqq~~~~~~~',
    '#..........qqqqqqqqqqqqqqqqqqqq~~~~~~~',
    'W..........qqqqqqqqqqqqqqqq~~~~~~~~~~~',
    ':::........qqqqqqqqqqqqqqqq~~~~~~~~~~~',
    ':::........qqqqqqqqqqqqqqqq~~~~~~~~~~~',
    '#...........Oqqqqqqqqqqqqqq~~~~qqqq~~~',
    '#..........qqqqqqqqqqqqqqqq----qqq~~~~',
    '#..........qqqqqqqqqqqqqqqqq~~~qqq~~~~',
    '#..........qqqqqqqqqOqqqqqqq~~~q~~~~~~',
    '#..........qqqqqqqqqqqqqqqq~~~~~~~~~~~',
    'Wq..qqqqqqqqqqqqqqqqqqqqqqq~~~~~~~~~~~',
    '~~~~~q~~~~~~~~~~q~q~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'rv_falling_road', spawn: { x: 34, y: 16 } },
    { x: 29, y: 0, w: 2, h: 1, to: 'rv_wading_poles', spawn: { x: 6, y: 16 } },
  ],

  cutscenes: [
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // The drowned rowing boat, aground on the shingle, its oar up.
    { sprite: 'rv_rowboat', x: 17, y: 15, text: 'rowboat' },
    // The purse on the island.
    { sprite: 'gold_pouch', x: 32, y: 13, text: 'island_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'rv_pike_bones', x: 8, y: 15, walkable: true, decor: true, text: 'pike_bones' },
    { sprite: 'rv_pollard', x: 5, y: 9, text: 'pollard' },
    { sprite: 'rv_reeds', x: 24, y: 17, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 4, y: 17, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 26, y: 9, walkable: true, decor: true },
    { sprite: 'rv_mooring_stone', x: 22, y: 10, text: 'mooring_stone' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 10 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'rv_pollard', x: 8, y: 8, decor: true },
    { sprite: 'rv_reeds', x: 30, y: 8, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 29, y: 8, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 34, y: 2, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 35, y: 2, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 12, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 11, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 4, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 4, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'rv_pike_bones', x: 21, y: 14, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  // (draft, 4 Dec 2026) The rock faces here carry the burn marks (scorch_lines).
  tileTexts: { '#': 'rv_rock', W: 'scorch_lines', '~': 'rv_slurry', q: 'rv_shingle', '-': 'rv_stone', O: 'rv_boulder' },

  // Sooty otters on the shingle (x 15 to 22, row 10), off the way to the stones. A slurry pike under the
  // slurry south of the island's stones (it comes up when you're on them). No scenes here.
  npcs: [
    { enemy: 'smut_otter', x: 18, y: 10, patrol: [15, 22], behaviour: 'patrol' },
    { enemy: 'slurry_pike', x: 29, y: 15, patrol: [29, 29], behaviour: 'burrow', look: 'slurry_pool', reach: 2.2 },
  ],
};
