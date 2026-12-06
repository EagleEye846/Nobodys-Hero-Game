// THE WILLOW BANKS: hollowed banks and otter holts, and across the way a side stream of slurry running north to
// south, too wide to cross. On the near bank a great dead willow leans out over it. THE FALLEN WILLOW (ashwater.js,
// with the embers of embers.js): its foot is dry as tinder; Bramble brings an ember from the smouldering stump up the
// bank and burns it through, and the willow comes down across the stream as a bridge. Otter holts Bramble can dig;
// one has a purse in it. Sooty otters both sides.
// (draft, 24 November 2026)
// (draft, 30 Nov 2026, A2) Harder (Patrick: "too easy"). The bank above the road is a jumble of boulders and old
// otter holts now, with one twisting lane through it (in off the road at x 19, row 8; west along row 8, up at x 14,
// west along row 6, up at x 6, west along row 4) to the stump, at the far end in the north-west corner. And the
// wind off the water eats at the coal (`embers.fuse`): it burns down even while Bramble stands. So it's a run, all
// the way back down the lane and along the road to the willow's foot (about 22 steps): walked, it's out before the
// last bend, and it's back up the lane for another.
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_WILLOW_BANKS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_willow_banks',
  // The room's name, for the Room Editor.
  name: 'THE WILLOW BANKS',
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
  // (draft, 30 Nov 2026, A2) The draught off the water eats the coal (`fuse`, embers.js): from the stump to the foot is
  // about 22 steps down the lane; run, it gets there red; walked, it's out on the last bend.
  embers: { reach: 60, fuse: 4.5 },
  // The willow's foot burns through, the lever goes on, and the trunk comes down across row 10.
  trunk: { lever: 'willow_down', tiles: [[21, 10], [22, 10], [23, 10], [24, 10], [25, 10], [26, 10]], said: 'willow_down' },

  tiles: [
    '######################~~~~##############',
    '####W#######WW#######W~~~~W#####W###W##W',
    'WWWW.WWWWWWW.,WWWWWWWq~~~~qWWWWW.WWW,WW#',
    '#OOTOTOOTOOOOOROOTRTOq~~~~q............#',
    '#,.....ROROOOOROTTOTOq~~~~q.....,...,,.#',
    '#OOTOO.TTORTOTTRROROOq~~~~q.,..,.T.....#',
    '#ROTOT..,......,RTROTq~~~~q............#',
    '#TTTRRTTORTRRO.OTOTOOq~~~~q.....,..,.,.#',
    '#OROOOROOTRRRO...,..Oq~~~~q...,,.....,.#',
    '.,...,..,........,,..q~~~~q...,.........',
    ':::::::::::::::::::::q~~~~q:::::::::::::',
    '#.......,..........,.q~~~~q......,.....#',
    '#,.............,..,..q~~~~q,...........#',
    '#..,.................q~~~~q....O.......#',
    '#.,...,...O..........q~~~~q............#',
    '#.,...........,.,....q~~~~q.........T..#',
    '#.............T...,..q~~~~q..,.........#',
    '#...........,.,......q~~~~q.......,..,.#',
    '#,..,......,.........q~~~~q,...,......,#',
    '##.###.####.#########q~~~~q######.####.#',
    '######################~~~~##############',
    '######################~~~~##############',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'rv_drowned_chapel', spawn: { x: 30, y: 13 } },
    { x: 39, y: 9, w: 1, h: 2, to: 'rv_lock_cut', spawn: { x: 1, y: 5 } },
  ],

  cutscenes: [
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // The great willow (hidden once it's down), and its foot, which burns.
    // (draft, 28 Nov 2026) Two tiles further east (it was x 19), so the trunk stands on its foot and the crown hangs
    // out over the water; it falls from there (the felling, ashwater.js). Burnt through, the foot leaves a black stump.
    { sprite: 'rv_willow', x: 21, y: 9, willow: true, text: 'willow', walkable: true },
    { sprite: 'rv_willow_foot', x: 20, y: 10, burns: 'willow_down', scorch: 'rv_willow_stump', text: 'willow_foot' },
    // (draft, 30 Nov 2026, A2) The smouldering stump, at the far end of the holts' lane (up in the north-west corner).
    { sprite: 'aw_smoulder_stump', x: 1, y: 4, emberSource: true, text: 'smoulder_stump', animation: 'aw_smoulder_stump', speed: 0.3 },
    // Otter holts: soft ash in the bank (Bramble digs). One has something in it.
    { sprite: 'hd_soft_mound', x: 4, y: 16, dig: 'mound', text: 'holt', digSets: 'rv_holt_dug', dugText: 'holt_dug' },
    // (28 Nov 2026) The purse lies in the holt itself, on the mound's own tile. It was one tile south (4,17), the
    // spot you stand on to dig the holt from below, so it came up round you and you couldn't take a step.
    { sprite: 'gold_pouch', x: 4, y: 16, after: 'rv_holt_dug', text: 'holt_pouch', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'hd_soft_mound', x: 35, y: 17, dig: 'mound', text: 'holt', dugText: 'holt_empty' },
    { sprite: 'rv_reeds', x: 21, y: 4, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 26, y: 15, walkable: true, decor: true },
    { sprite: 'rv_reeds', x: 26, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_great_snag', x: 30, y: 3, text: 'rv_snag' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 11 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_crow_snag', x: 33, y: 8, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'rv_eel_traps', x: 8, y: 12, decor: true },
    { sprite: 'rv_reeds_b', x: 26, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 18, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 19, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 36, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 37, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_crow', x: 15, y: 10, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_feathers', x: 16, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 26, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 27, y: 10, walkable: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', q: 'rv_shingle', O: 'rv_boulder', T: 'rv_tree' },

  // Sooty otters on each bank, well off the way (west: x 6 to 11, row 14; east: x 30 to 35, row 14).
  // A slurry pike under the stream south of where the willow falls (x 23, row 14). No scenes here.
  npcs: [
    { enemy: 'smut_otter', x: 32, y: 14, patrol: [30, 35], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the west bank's otters and the stream's pike are gone; the east bank's otters stay.
  ],
};
