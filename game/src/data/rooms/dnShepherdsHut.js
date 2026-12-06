// THE SHEPHERD'S HUT: a lone ridge, the turf blown bare, and on it a shepherd's hut on iron wheels, the
// kind dragged out to the lambing. It has stood here since. Somebody gnawed its wheel spokes, round and round,
// one right through; and up on its curved roof, in the ash, small split hoofprints, all over, where a goat
// stood a long time ago looking east (the goat's trail, the fourth of the six: marks only, very old). A
// pugil hare boxes the wind on the ridge. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_SHEPHERDS_HUT = {
  id: 'dn_shepherds_hut',
  name: "THE SHEPHERD'S HUT",
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.3, haze: 0.18, gusts: 1.4, embers: 0.1, fall: 0.8 },
  battleArea: 'ashroad_flats',
  vesWell: true,

  tiles: [
    '################################',
    '##########WWWWWWWWWWWWW#########',
    '#######WWW.............WWW######',
    '#####WW.......,,,.........WW####',
    '###WW.....,,,,,,,,..........WW##',
    '##W.......,,,,,,.......O......W#',
    '#W.....O.............,,,,......#',
    'W...................,,,,,,.....#',
    '.......:::::::::::::::::::.....#',
    '.....:::......,,,......::::....#',
    '#...::.......,,,,,........:::..#',
    '##.::.......................::.W',
    '###::.........,,,..........::...',
    '####:.........,,,,,.........::..',
    '#####.......................####',
    '#####.......................####',
    '################################',
    '################################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'dn_dune_valley', spawn: { x: 34, y: 9 } },
    { x: 31, y: 12, w: 1, h: 2, to: 'dn_wind_gap', spawn: { x: 1, y: 13 } },
  ],

  cutscenes: [],

  textFile: 'interactions/downs.txt',
  props: [
    // The hut on its wheels, and what's round it.
    { sprite: 'dn_hut', x: 13, y: 5, text: 'shepherds_hut' },
    { sprite: 'dn_hurdles', x: 18, y: 4, text: 'hurdles' },
    { sprite: 'dn_skull', x: 8, y: 11, walkable: true, flat: true, text: 'sheep_skull' },
    { sprite: 'dn_harebells', x: 4, y: 6, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_harebells', x: 26, y: 13, animation: 'dn_harebells', speed: 0.42, walkable: true, decor: true },
    // Behind the hut, out of the wind: a purse.
    { sprite: 'gold_pouch', x: 12, y: 3, text: 'hut_pouch', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 9 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag_tree_b', x: 5, y: 4, decor: true },
    { sprite: 'al_snag', x: 22, y: 2, decor: true },
    { sprite: 'al_bucket', x: 15, y: 2, decor: true },
    { sprite: 'aw_flowers_blue', x: 17, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 18, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 13, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 21, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 20, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'dn_boots', x: 11, y: 9, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  npcs: [
    { enemy: 'pugil_hare', x: 24, y: 6, patrol: [21, 28], behaviour: 'patrol' },
  ],
};
