// THE FORD: the old stone ford, its stepping stones worn into cups by a thousand years of feet, zig-zagging across the
// river to the north bank, with two shingle hummocks to rest on. Beyond, the town's water gate. THE SURGE's finale:
// the river breathes in slow swells that run downstream (east) along the ford, so each stone floods a moment after
// the one west of it; time the stones. A slurry pike under the first hummock. Out through the water gate to
// Cinderford (fd_water_gate).
// (draft, 24 November 2026)
// (draft, 29 Nov 2026, P2) Rebuilt as the surge's finale with the gust and the ash storm mixed in. Straight runs of
// stones between three hummocks; the swell runs east along the river (`lag`), so on the long runs it chases you.
//   1. run A (x 6, rows 15-13) up to the first hummock; on it, a drift of ash at its east edge (8,11);
//   2. blow the drift east along run B: it rides six stones and comes down on the last one (14,11), in the way;
//   3. stand on run B's fifth stone (13,11, timing the swell) and blow it again: it pours into the hot split across
//      the second hummock's way in (15,11) and smothers it;
//   4. rest on the second hummock (a purse), then run C, eight stones east and one up, with the swell ahead of you:
//      start a moment after it, or you catch it up.
// Danger: an ash storm every 28 s; when it clears, a drift that has been blown but not used is laid back on the
// first hummock (the split stays smothered once it is). A wash only puts you back on a bank or a hummock.
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_THE_FORD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_the_ford',
  // The room's name, for the Room Editor.
  name: 'THE FORD',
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
  surge: { every: 6, warn: 1.3, lasts: 1.6, lag: 0.3, first: 'ford_first' },
  ashStorm: { every: 28, lasts: 7 },

  tiles: [
    '#####################W################',
    '##############WWWWWWW.WWWWWW##WWWWWWW#',
    '##############..............::.......#',
    '##############.......................#',
    '##############.......................#',
    '##############.......................#',
    '##############.......................W',
    'WWWWWWWWWWWWWWqqqqqqqqqqqqqqqqqqqqqqq#',
    '~~~~~~~~~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~qqq--------~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~qqq~~~~~~~~~~~~~~~~~~~~',
    '~~~~~qqqq------**q~~~~~~~~~~~~~~~~~~~~',
    '~~~~~qqqq~~~~~~qqq~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~-~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~-~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~-~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '#qqqqqqqqqqqqqqqqqqqqqq###############',
    '#......................W##############',
    '........................##############',
    '........................##############',
    '#......................###############',
    '###.######.#########..################',
    '######################################',
    '######################################',
  ],

  playerStart: { x: 1, y: 18 },

  doors: [
    { x: 0, y: 18, w: 1, h: 2, to: 'rv_ford_meadows', spawn: { x: 38, y: 10 } },
    // Through the water gate into Cinderford (fd_water_gate: Cinderford's first room).
    { x: 28, y: 2, w: 2, h: 1, to: 'fd_water_gate', spawn: { x: 2, y: 10 } },
  ],

  cutscenes: [
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // The town's water gate, its portcullis half down.
    { sprite: 'rv_water_gate', x: 27, y: 1, text: 'water_gate' },
    // On the second hummock.
    { sprite: 'gold_pouch', x: 17, y: 12, text: 'ford_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'rv_mooring_stone', x: 9, y: 16, text: 'ford_stone' },
    // (draft, 29 Nov 2026, P2) The drift on the first hummock.
    { sprite: 'ar_drift', x: 8, y: 11, heap: 1, text: 'crest_drift' },
    { sprite: 'rv_mooring_stone', x: 26, y: 7, text: 'ford_stone' },
    { sprite: 'rv_reeds', x: 4, y: 16, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 33, y: 7, walkable: true, decor: true },
    { sprite: 'rv_pollard', x: 18, y: 4, text: 'pollard' },
    { sprite: 'cl6_crow_snag', x: 34, y: 3, text: 'rv_snag' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'rv_pollard', x: 23, y: 2, decor: true },
    { sprite: 'cl6_bracket_stump', x: 15, y: 2, decor: true },
    { sprite: 'rv_reeds_b', x: 17, y: 7, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 18, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 23, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 22, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 12, y: 20, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 11, y: 20, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', q: 'rv_shingle', '-': 'rv_stone', '*': 'ford_split' },

  // A slurry pike under the open water east of the ford (x 30, row 13), well off the stones. No scenes here.
  npcs: [
    { enemy: 'slurry_pike', x: 30, y: 13, patrol: [14, 14], behaviour: 'burrow', look: 'slurry_pool', reach: 2.2 },
  ],
};
