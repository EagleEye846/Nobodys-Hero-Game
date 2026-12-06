// THE SHEEPFOLD: a round fold walled with flint on the open down, the shepherd's, where the flock came in
// for the night. Its gate on the south side is still shut, tied with a good knot; somebody chewed through a
// hurdle on the west side and got in. A pack of furzepigs has: they are rooting about in the middle of the
// fold (one fight, three of them). A set-piece fight room: no puzzle. A purse in the lee of the wall.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

// The fold's three furzepigs (their keys: this room's npcs, by index).
const FOLD_PIGS = ['dn_sheepfold:0', 'dn_sheepfold:1', 'dn_sheepfold:2'];

export const DN_SHEEPFOLD = {
  id: 'dn_sheepfold',
  name: 'THE SHEEPFOLD',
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
    '#############WWWWWWW############',
    '########WWWWW.......WWWWW#######',
    '######WW.................WW#####',
    '#####W.....................W####',
    '###WW........fffffff........WW##',
    '###........fff.....fff........##',
    '##W.......ff....,....ff.......W#',
    'WW........f...,,,,,...f........W',
    '.............,,,,,,,..ff........',
    '............,,,,,,,,,.ff........',
    '##.......ff..,,,,,,,..ff.......#',
    '##........f...,,,,,...f........#',
    '###.......ff....,....ff.......##',
    '###........fff.....fff........##',
    '#####........fffffff........####',
    '######.....................#####',
    '########.................#######',
    '#############.......############',
    '################################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'dn_long_barrow', spawn: { x: 36, y: 12 } },
    { x: 31, y: 9, w: 1, h: 2, to: 'dn_twin_beacons', spawn: { x: 1, y: 14 } },
  ],

  // (27 Nov 2026) No walk-on scene any more: the tied gate is an optional look (below).
  cutscenes: [
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // The gate, still tied shut.
    // (27 Nov 2026) The first Z (from the south) plays the_sheepfold (optional; the "!" copy), then the plain words.
    { sprite: 'dn_fold_gate', x: 15, y: 15, text: 'fold_gate', after: 'the_sheepfold' },
    { sprite: 'dn_fold_gate', x: 15, y: 15, text: 'fold_gate', notice: true, playScene: 'the_sheepfold', until: 'the_sheepfold', untilBeaten: FOLD_PIGS },
    // (draft, 29 Nov 2026) The furzepigs beaten before the scene: nothing left inside to snuffle, so the plain gate.
    { sprite: 'dn_fold_gate', x: 15, y: 15, text: 'fold_gate', until: 'the_sheepfold', afterBeaten: FOLD_PIGS },
    { sprite: 'dn_hurdles', x: 20, y: 6, text: 'hurdles' },
    { sprite: 'dn_skull', x: 13, y: 12, walkable: true, flat: true, text: 'sheep_skull' },
    { sprite: 'gold_pouch', x: 19, y: 12, text: 'fold_pouch', gold: 140, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'dn_harebells', x: 5, y: 14, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_harebells', x: 26, y: 5, animation: 'dn_harebells', speed: 0.45, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 10 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag', x: 10, y: 14, decor: true },
    { sprite: 'cl6_fallen_trunk', x: 22, y: 3, decor: true },
    { sprite: 'cl6_lean_snag', x: 9, y: 3, decor: true },
    { sprite: 'cl6_crow', x: 8, y: 12, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_feathers', x: 9, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 24, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 24, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'aw_flowers_white', x: 15, y: 18, walkable: true, flat: true, decor: true },
    { sprite: 'dn_harebells', x: 16, y: 18, walkable: true, decor: true },
    { sprite: 'dn_skull', x: 16, y: 3, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // The furzepigs in the fold (x 14-19, rows 9-11), close together: one fight of three. The scene at x 6 is
  // outside the wall.
  npcs: [
    { enemy: 'furzepig', x: 15, y: 9, patrol: [14, 18], behaviour: 'patrol' },
    { enemy: 'furzepig', x: 17, y: 11, patrol: [15, 19], behaviour: 'patrol' },
    { enemy: 'furzepig', x: 18, y: 10, patrol: [16, 19], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the pugil hare is gone; the fold's three furzepigs are the room's fight.
  ],
};
