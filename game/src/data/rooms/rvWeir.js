// THE WEIR: a stepped stone weir across the river, north bank to south bank, the slurry pouring over its lip with a
// roar. Its crest is a line of stones with two dry piers on it, where the old sluice gates were. THE SURGE, twisted:
// the slurry comes over the crest in pulses that run up it from the south (`lagY`), so you meet each one coming;
// wait on a pier for it to pass, then go. A slurry pike in the pool below the weir by the south end; sooty otters on
// the north bank. A purse on the south bank.
// (draft, 24 November 2026)
// (draft, 29 Nov 2026, P2) Made harder: surge + gust + embers in one crossing. A drift of ash has come over onto the
// crest (17,7); a jam of dry drift-timber (the wrack) blocks the south bank at x 24. In five linked steps:
//   1. stand on a crest stone (17,6, timing the swell) and blow the drift down the crest: it rides to pier 2 (17,13);
//   2. take an ember at the smouldering snag on the north bank (12,2) and cross to pier 1: light the sluice-keeper's
//      fire basket there (18,9). The swell DOUSES the ember (`douses`) and puts you back on the last dry ground;
//   3. from the stone above pier 2 (17,12, timed) blow the drift off the pier: it rides on to the south bank (17,19);
//   4. on pier 2, light its fire basket (18,13) with the ember warmed at pier 1 (from the snag the ember can't reach it);
//   5. over the last stones and along the bank with the ember to the wrack (24,18-20): it burns, the way is open.
// Reach 7 (Bramble walks a little behind you): snag to basket 1 costs about 5.5, snag to basket 2 about 9,
// basket 1 to the wrack about 9.5, basket 2 to the wrack about 5.5 (measured in the play harness).
// The wind post on the north bank lays the drift back. A wash only ever puts you back on a bank or a pier.
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_WEIR = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_weir',
  // The room's name, for the Room Editor.
  name: 'THE WEIR',
  // Drawn and lit as the Ash Road (so its heaps, embers, digging, weather and fights work here), with the
  // river's own letters (rooms rv_*, src/overworld/ashwaterTiles.js) and title card (THE ASHWATER).
  area: 'ashroad',
  titleArea: 'ashwater',
  // "Grey Water" (src/data/music/ashwaterTheme.js), and the river under it (src/audio/roomAmbience.js).
  music: 'ashwater',
  ambience: 'rv_weir',
  weather: 'ash',
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '44, 42, 40' },
  surge: { every: 5.2, warn: 1.1, lasts: 1.5, lagY: -0.28, first: 'weir_first', douses: true },
  embers: { reach: 7 },

  tiles: [
    '################W###################',
    'WWWWWWWWWWWWWWWW.###################',
    '#...............####################',
    '................WWW#################',
    '...................WWWWWWWWWWWWWWWWW',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~R=R~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~R=R~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~-~~~~~~~~~~~~~~~~~~',
    '################....................',
    '################....................',
    '###################................#',
    '####################################',
  ],

  playerStart: { x: 1, y: 3 },

  doors: [
    { x: 0, y: 3, w: 1, h: 2, to: 'rv_long_reach', spawn: { x: 48, y: 2 } },
    { x: 35, y: 18, w: 1, h: 2, to: 'rv_drowned_chapel', spawn: { x: 1, y: 12 } },
  ],

  cutscenes: [
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // The old sluice gates' winding gear on the piers, rusted solid.
    { sprite: 'rv_haul_post', x: 16, y: 9, text: 'sluice_gear' },
    { sprite: 'rv_haul_post', x: 16, y: 13, text: 'sluice_gear' },
    { sprite: 'gold_pouch', x: 33, y: 20, text: 'weir_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'rv_reeds', x: 3, y: 4, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 28, y: 18, walkable: true, decor: true },
    { sprite: 'cl6_great_snag', x: 10, y: 2, text: 'rv_snag' },
    { sprite: 'rv_pike_bones', x: 26, y: 19, walkable: true, decor: true, text: 'pike_bones' },
    // (draft, 29 Nov 2026, P2) The weir's puzzle: the drift on the crest, the snag, the two fire baskets, the wrack.
    { sprite: 'ar_drift', x: 17, y: 7, heap: 1, text: 'crest_drift' },
    { sprite: 'aw_smoulder_stump', x: 12, y: 2, emberSource: true, text: 'weir_snag', animation: 'aw_smoulder_stump', speed: 0.3 },
    { sprite: 'aw_brazier', x: 18, y: 9, brazier: 'basket_1', text: 'sluice_basket' },
    { sprite: 'aw_brazier', x: 18, y: 13, brazier: 'basket_2', text: 'sluice_basket' },
    { sprite: 'rv_wrack', x: 24, y: 18, burns: 'wrack', scorch: 'rv_wrack_scorch', text: 'wrack' },
    { sprite: 'rv_wrack_b', x: 24, y: 19, burns: 'wrack', scorch: 'rv_wrack_scorch', text: 'wrack' },
    { sprite: 'rv_wrack', x: 24, y: 20, burns: 'wrack', scorch: 'rv_wrack_scorch', text: 'wrack' },
    { sprite: 'ar_windpost', x: 6, y: 2, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.3 },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'rv_pollard', x: 14, y: 2, decor: true },
    { sprite: 'rv_reeds', x: 16, y: 4, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 15, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 18, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 21, y: 20, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 20, y: 20, walkable: true, flat: true, decor: true },
    { sprite: 'al_shoe', x: 27, y: 20, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', '-': 'rv_stone', R: 'rv_rubble' },

  // Sooty otters on the north bank (x 5 to 11, row 3), west of the crest's foot; a slurry pike under the
  // pool below the weir by the south end of the crest.
  npcs: [
    { enemy: 'smut_otter', x: 8, y: 3, patrol: [5, 11], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the pike below the weir is gone, so the crest's timing walk has nothing leaping at it.
  ],
};
