// THE DUNE VALLEY: a long valley between two downs, its floor all drift, the ash blown off the tops and
// dumped here in dunes that move. A shepherd's cart stranded up to its axles. Halfway along, an old chalk
// bank crosses the whole valley, twice as high as anyone can jump. DUNE STEPS TEACH (downs.js): two heaps
// of ash lie before the bank, in a line with it. Blow one heap into the other and the wind drops them as
// one, twice as big, at the foot of the bank: high enough to jump up onto, and from it, the bank. The wind
// post lays them back. A purse up on the bank's north end. Gustling and pugil hare past the bank.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_DUNE_VALLEY = {
  id: 'dn_dune_valley',
  name: 'THE DUNE VALLEY',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.3, haze: 0.18, gusts: 1.4, embers: 0.1, fall: 0.8 },
  battleArea: 'ashroad_flats',
  vesWell: true,
  // Heaps that pile up into steps (downs.js).
  duneSteps: true,

  tiles: [
    '####################################',
    '########WWWWWWWWWWWWWWWW############',
    '######WW.,,,,.........BBWWWWW#######',
    '####WW..,,,,,,,,......BB.....WWWW###',
    '###W....,,,,,,,,,.....BB......,,,W##',
    '##W.......,,,,,,......BB.....,,,,,W#',
    '#W..O......,,,,.......BB....,,,,,,.#',
    '#..........,,,,,......BB.....,,,,..#',
    'W.........,,,,,,,,,...BB...........W',
    ',,,,,,,,,,,,,,,,,,,,,,BB,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,BB,,,,,,,,,,,,',
    '#.........,,,,,,,,,...BB...........#',
    '##.......,,,,,,,,.....BB.....,,,...#',
    '###.....,,,,,,,.......BB....,,,,,..#',
    '####...........O......BB....,,,,..##',
    '#####.................BB.........###',
    '######...,,,,.........BB........####',
    '########..,,,.........BB.....#######',
    '####################################',
    '####################################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'dn_chalk_track', spawn: { x: 32, y: 6 } },
    { x: 35, y: 9, w: 1, h: 2, to: 'dn_shepherds_hut', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [],

  textFile: 'interactions/downs.txt',
  props: [
    // The two heaps before the bank (x 22-23), in a line with it on row 10: blown east, the first carries
    // the second to the bank's foot (21, 10) as one heap of two.
    { sprite: 'ar_drift', x: 15, y: 10, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_drift', x: 18, y: 10, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_windpost', x: 6, y: 12, ashReset: true, text: 'windpost' },
    // The stranded cart.
    { sprite: 'dn_cart', x: 3, y: 4, text: 'stranded_cart' },
    { sprite: 'gold_pouch', x: 22, y: 2, text: 'bank_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'dn_harebells', x: 31, y: 15, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_hurdles', x: 27, y: 2, text: 'hurdles' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag', x: 10, y: 2, decor: true },
    { sprite: 'al_stalks', x: 4, y: 7, decor: true },
    { sprite: 'cl6_crow', x: 11, y: 2, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_feathers', x: 11, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 8, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 8, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'aw_flowers_blue', x: 12, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 11, y: 12, walkable: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // Past the bank (x 24-34): a pugil hare on the north side, a gustling in the south drift.
  npcs: [
    { enemy: 'pugil_hare', x: 29, y: 5, patrol: [26, 33], behaviour: 'patrol' },
    { enemy: 'gustling', x: 30, y: 13, patrol: [27, 33], behaviour: 'patrol' },
  ],
};
