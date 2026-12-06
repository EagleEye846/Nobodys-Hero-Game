// THE LONG REACH: a long straight stretch of river between steep banks. The old towpath along the south bank has
// fallen in, so it's the raft or nothing. THE SAIL RAFT, twisted: down the middle the current runs fast (`flows`),
// along the banks the water's slack. Stop in the current and you're carried downstream; gust across it and you're
// carried a tile downstream for every tile across; gust against it and you go nowhere. So you tack: across,
// along, across, to the east landing on the north bank. A shoal mid-river with a purse on it. A slurry pike comes up
// at the raft by the north posts. Sooty otters at the east landing.
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_LONG_REACH = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_long_reach',
  // The room's name, for the Room Editor.
  name: 'THE LONG REACH',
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
  // The ferry at the west landing (or the east one, coming in from the weir). The current: `flows`.

  tiles: [
    '############################################WWWWWW',
    '########################################WWWW.....#',
    '########################################..........',
    '########################################..........',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW=======WWW',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~J~~~~~~~~~~J~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~J~~~~~~~~~~J~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~qqq~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~O~~qqq~~~~~O~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~J~~~~~~~~~~~~~~~~J~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~J~~~~~~~~~~~~~~~~J~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '#:=====:::::.R:::::::::R#R::::::::R###############',
    '.............####...##############################',
    '.............#####################################',
    '########.###.#####################################',
    '##################################################',
  ],

  raft: {
    home: [[3, 13], [41, 5]],
    first: 'reach_first',
    flows: [
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '.>>>>>>>>>>>>>>>>>>>>>>...>>>>>>>>>>>>>>>>>>>>>>>.',
      '.>>>>>>>>>>>>>>>>>>>.>>...>>>>>.>>>>>>>>>>>>>>>>>.',
      '.>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>.',
      '.>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>.',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
      '..................................................',
    ],
  },

  playerStart: { x: 1, y: 16 },

  doors: [
    { x: 0, y: 16, w: 1, h: 2, to: 'rv_ferry_steps', spawn: { x: 32, y: 19 } },
    { x: 49, y: 2, w: 1, h: 2, to: 'rv_weir', spawn: { x: 1, y: 3 } },
  ],

  cutscenes: [
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    { sprite: 'rv_haul_post', x: 8, y: 16, raftHome: true, text: 'haul_post' },
    { sprite: 'rv_haul_post', x: 47, y: 3, raftHome: true, text: 'haul_post' },
    // The towpath's mooring stones, where the path still is.
    { sprite: 'rv_mooring_stone', x: 10, y: 15, text: 'mooring_stone' },
    { sprite: 'rv_mooring_stone', x: 20, y: 15, text: 'mooring_stone' },
    { sprite: 'rv_mooring_stone', x: 30, y: 15, text: 'mooring_stone' },
    // On the shoal.
    { sprite: 'gold_pouch', x: 24, y: 8, text: 'shoal_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'rv_reeds', x: 25, y: 9, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 3, y: 16, walkable: true, decor: true },
    { sprite: 'cl6_crow_snag', x: 42, y: 2, text: 'rv_snag' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (0 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'rv_reeds', x: 17, y: 15, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 16, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 5, y: 17, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 26, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 27, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'rv_pike_bones', x: 15, y: 15, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', q: 'rv_shingle', O: 'rv_boulder', J: 'rv_post', R: 'rv_rubble' },

  // A slurry pike under the north slack water by the posts (it comes up at the raft as it passes); smut
  // otters on the east landing (x 43 to 47, row 2).
  npcs: [
    { enemy: 'slurry_pike', x: 20, y: 7, patrol: [20, 20], behaviour: 'burrow', look: 'slurry_pool', reach: 2.5 },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the otters on the east landing are gone; the pike is the room's one fight.
  ],
};
