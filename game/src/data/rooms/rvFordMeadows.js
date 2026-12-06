// THE WATER MEADOWS: flat grey meadows cut up by channels of slurry, little plank bridges over them, and across them
// on the skyline, Cinderford: spires and gables with no roofs, black against the grey (cinderford_ahead). A vista,
// puzzle-free. A furzepig rooting about; sooty otters by the far channel. A purse in the corner.
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_FORD_MEADOWS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_ford_meadows',
  // The room's name, for the Room Editor.
  name: 'THE WATER MEADOWS',
  // Drawn and lit as the Ash Road (so its heaps, embers, digging, weather and fights work here), with the
  // river's own letters (rooms rv_*, src/overworld/ashwaterTiles.js) and title card (THE ASHWATER).
  area: 'ashroad',
  titleArea: 'ashwater',
  // "Grey Water" (src/data/music/ashwaterTheme.js), and the river under it (src/audio/roomAmbience.js).
  music: 'ashwater',
  // The grey stretch's one fight song, for the Ash Road's monsters that turn up here too (draft).
  battleSongs: { ashBattle: 'ashBattleRiff' },
  ambience: 'rv_meadow',
  weather: 'ash',
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '44, 42, 40' },

  tiles: [
    '########################################',
    'W##############W#######W######W####WW#W#',
    '#WWWWWWWWWWWWWW.WWWWWWW.WWWWWW.WWWW..W.#',
    '#...,.....,.~......,......~........,...#',
    '#.,.......,.~...........,.~..,,,.....,.W',
    '#....T,,...,~..,......,...~~~~~~=~~~~~~#',
    '#..,.,..,,..~.......T.,..,~,..,,..,..,,#',
    'W..........,~..,..,,.....,~,...,.,....,#',
    '.......,....~,........,..,~...,....,.,.#',
    '::::::::::::=:,....,......~,,.....,....W',
    '#.,,........~:::::::::::::=:::::::::::::',
    '#..,,...,,,.~.,,.,......,.~...,.....,...',
    '#,.,,,......~,,.,,.,,,,...~,..,,...,...#',
    '#~~~~~=~~~~~~..,,.......,.~,.....,,....#',
    '#..,........~...,,..,...,.~....,,T...,.#',
    '#,...,......~,.,,....,.,.,~............#',
    '#.,.,......,~,,,.....,..,.~.,..........W',
    '###,####,##,#.############.######,####,#',
    '########################################',
    '########################################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'rv_viaduct', spawn: { x: 44, y: 8 } },
    { x: 39, y: 10, w: 1, h: 2, to: 'rv_the_ford', spawn: { x: 1, y: 18 } },
  ],

  cutscenes: [
    // Halfway across, the town comes into view (src/data/scenes/cinderfordAhead.js).
    // (draft, 27 Nov 2026) `cinderford_ahead` is optional now: Z on the prop it's about (props below).
    // (draft, 30 Nov 2026) Off the viaduct onto solid ground: a small moment, once (src/data/scenes/ch6Moments.js).
    { x: 3, y: 3, w: 1, h: 14, scene: 'legs_on_the_bridge', until: 'the_empty_town' },
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // Cinderford's skyline, far off over the meadows.
    // (draft, 27 Nov 2026) Z on it plays `cinderford_ahead` the first time; after that, its own words.
    { sprite: 'rv_skyline', x: 27, y: 2, text: 'skyline', walkable: true, decor: true, after: 'cinderford_ahead' },
    { sprite: 'rv_skyline', x: 27, y: 2, text: 'skyline', walkable: true, decor: true, notice: true, playScene: 'cinderford_ahead', until: 'cinderford_ahead' },
    { sprite: 'gold_pouch', x: 37, y: 15, text: 'meadow_pouch', gold: 80, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'rv_reeds', x: 11, y: 5, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 25, y: 14, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 13, y: 15, walkable: true, decor: true },
    { sprite: 'rv_pollard', x: 8, y: 4, text: 'pollard' },
    { sprite: 'cl6_tuft', x: 30, y: 8, walkable: true, decor: true },
    { sprite: 'lc_tuft_b', x: 16, y: 12, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 14 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'rv_pollard', x: 15, y: 2, decor: true },
    { sprite: 'rv_mooring_stone', x: 23, y: 2, decor: true },
    { sprite: 'al_snag_tree', x: 36, y: 2, decor: true },
    { sprite: 'rv_reeds', x: 13, y: 12, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 13, y: 13, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 3, y: 14, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 4, y: 14, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 27, y: 8, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 33, y: 17, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 10, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 9, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed', x: 1, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 8, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 9, y: 14, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', T: 'rv_tree' },

  // A furzepig wandering in the west meadow (x 3 to 9, rows 3 to 7); sooty otters in the east meadow
  // (x 29 to 36, row 13). The scene's camera move has no walk.
  npcs: [
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the furzepig in the west meadow is gone; the otters stay.
    { enemy: 'smut_otter', x: 32, y: 13, patrol: [29, 36], behaviour: 'patrol' },
  ],
};
