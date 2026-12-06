// THE CHALK TRACK: up out of the Kilnworks' spoil heaps onto the High Downs. A white track climbs from
// the west, up the open turf, to the east. Up here the wind never stops: it has blown the ash off the
// tops, so the old turf shows pale and the chalk shows white, and dumped it in the hollows as drifts.
// On the skyline to the north, the first beacon tower. The sky is the biggest in the game. Arrival scene
// `up_on_the_downs` (the first wind). An old fingerpost with one arm left. A gustling plays in the drift
// in the south-west, off the scene's walk. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_CHALK_TRACK = {
  id: 'dn_chalk_track',
  name: 'THE CHALK TRACK',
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
    '##################################',
    '#####################WWWW#########',
    '############WWWWWWWWW....WWWW#####',
    '########WWWW.........,,,.....W####',
    '######WW.....,,,.......O......WW##',
    '#####W......,,,,,..........::::.WW',
    '####W......,,,,,,.......::::::::::',
    '###W......,,,,,.......:::::.....::',
    '##W....O..,,,,......:::::........#',
    'WW.................::::..,,,.....#',
    '..................:::...,,,,,,...#',
    '..............::::::....,,,,,...##',
    ':::::::::::::::::.........,,....##',
    '::::::::::.................O...###',
    '##.......,,,,.................####',
    '###.....,,,,,,,..............#####',
    '####.....,,,,,.............#######',
    '######................############',
    '##################################',
    '##################################',
  ],

  playerStart: { x: 1, y: 12 },

  doors: [
    // From the Kilnworks' last room, the spoil heaps (area 8; kw_spoil_heaps is still being built).
    { x: 0, y: 10, w: 1, h: 4, to: 'kw_spoil_heaps', spawn: { x: 34, y: 3 } },
    { x: 33, y: 6, w: 1, h: 2, to: 'dn_dune_valley', spawn: { x: 1, y: 9 } },
  ],

  cutscenes: [
    // Up out of the heaps, onto the turf: the wind, and the sky.
    // (draft, 5 Dec 2026) Rows 5-17, wall to wall: the turf above and below the track went round it. It's where
    // you first see Ferris up on the downs.
    { x: 6, y: 5, w: 1, h: 13, scene: 'up_on_the_downs' },
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // The first beacon tower, far off on the skyline to the north.
    { sprite: 'dn_far_beacon', x: 22, y: 2, text: 'far_beacon', decor: true },
    { sprite: 'dn_fingerpost', x: 18, y: 9, text: 'fingerpost' },
    { sprite: 'dn_harebells', x: 12, y: 15, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true, text: 'harebells' },
    { sprite: 'dn_harebells', x: 27, y: 4, animation: 'dn_harebells', speed: 0.45, walkable: true, decor: true },
    { sprite: 'dn_skull', x: 25, y: 13, walkable: true, flat: true, text: 'sheep_skull' },
    { sprite: 'gold_pouch', x: 29, y: 4, text: 'track_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag', x: 10, y: 4, decor: true },
    { sprite: 'al_bucket', x: 16, y: 3, decor: true },
    { sprite: 'cl6_lean_snag', x: 4, y: 7, decor: true },
    { sprite: 'dn_harebells', x: 21, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 20, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 20, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'aw_flowers_white', x: 31, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 31, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // A gustling plays in the drift in the south-west (x 8-14, rows 14-16): clear of the scene at x 6 (rows 9-15
  // are walked only along the track, rows 11-13).
  npcs: [
    { enemy: 'gustling', x: 11, y: 15, patrol: [8, 14], behaviour: 'patrol' },
  ],
};
