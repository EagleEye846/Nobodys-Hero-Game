// THE DROWNED CHAPEL: the shore path along the south bank, and out in the river a chapel half sunk in slurry, its
// nave down to the eaves, its tower leaning hard, the door at the tower's foot with the slurry up to the lintel.
// Quiet. Ves at the water's edge by the door (the_drowned_chapel; she was found praying in a chapel, and says one dry
// thing). Puzzle-free, no monsters.
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_DROWNED_CHAPEL = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_drowned_chapel',
  // The room's name, for the Room Editor.
  name: 'THE DROWNED CHAPEL',
  // Drawn and lit as the Ash Road (so its heaps, embers, digging, weather and fights work here), with the
  // river's own letters (rooms rv_*, src/overworld/ashwaterTiles.js) and title card (THE ASHWATER).
  area: 'ashroad',
  titleArea: 'ashwater',
  // "Grey Water" (src/data/music/ashwaterTheme.js), and the river under it (src/audio/roomAmbience.js).
  music: 'ashwater',
  ambience: 'rv_quiet',
  weather: 'ash',
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '44, 42, 40' },

  tiles: [
    '################################',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~.~~~~~.~.~~~~~~~.~~.~~~~~~.~~~~',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#',
    '#...qqqqqqqqqqqqqqqqqqqqqqqq.,.#',
    '.......q..q...qq.q....,...q.,.,.',
    '::::::::::::::::::::::::::::::::',
    '#...........,.,.............,..#',
    '#,.,.T....................T....#',
    '#......,.,..........O,........,#',
    '#.#####.###########.############',
    '################################',
    '################################',
  ],

  playerStart: { x: 1, y: 13 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: 'rv_weir', spawn: { x: 34, y: 18 } },
    { x: 31, y: 12, w: 1, h: 2, to: 'rv_willow_banks', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // Opposite the door (src/data/scenes/theDrownedChapel.js).
    // (draft, 27 Nov 2026) `the_drowned_chapel` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // The chapel, standing in the river.
    // (draft, 27 Nov 2026) Z on it plays `the_drowned_chapel` the first time; after that, its own words.
    // (28 Nov 2026) Solid: its foot (the row it stands on, x 14-18) blocks; the shore in front stays open to look from.
    // Its "!" sits just clear of the nave's ridge (noticeY), not on the slates.
    { sprite: 'rv_chapel', x: 14, y: 9, text: 'chapel', after: 'the_drowned_chapel' },
    { sprite: 'rv_chapel', x: 14, y: 9, text: 'chapel', notice: true, noticeY: 44, playScene: 'the_drowned_chapel', until: 'the_drowned_chapel' },
    { sprite: 'rv_reeds', x: 4, y: 10, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 27, y: 10, walkable: true, decor: true },
    { sprite: 'rv_pollard', x: 9, y: 15, text: 'pollard' },
    { sprite: 'lc_tuft', x: 23, y: 15, walkable: true, decor: true },
    // A pew washed up on the shingle.
    { sprite: 'cl6_fallen_trunk', x: 25, y: 11, text: 'pew' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (0 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'rv_reeds_b', x: 8, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 15, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 16, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 27, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 27, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'rv_pike_bones', x: 7, y: 11, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', q: 'rv_shingle', O: 'rv_boulder', T: 'rv_tree' },

  // None: it's quiet here.
  npcs: [
  ],
};
