// THE HORSE HILL: a long hillside facing the Watch across the valley, the tower small on the highest down
// to the north. Under the drift, if you know to look (the picture on the Watch's wall), the faint shape of
// a horse. THEN AND NOW FINALE (downs.js, `scour`): face the drift and press Z, and Ves's gust runs on the way
// you face and scours the chalk clean (six tiles at a time): her lines come up white out of the grey, one
// stroke at a time. When the last is clean, the Long Mare gets up out of the hill (`the_long_mare_rises`;
// the midboss, src/data/enemies/long_mare.js). A save before. The drift banked across the way east is gone
// after (she took it with her when she rose). No monsters.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_HORSE_HILL = {
  id: 'dn_horse_hill',
  name: 'THE HORSE HILL',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.25, haze: 0.15, gusts: 1.2, embers: 0.05, fall: 0.8 },
  battleArea: 'ashroad_flats',
  vesWell: true,
  // The horse's lines (`X`), to scour clean; then her scene (downs.js).
  scour: { scene: 'the_long_mare_rises' },

  tiles: [
    '########################################',
    '##############WWWWWWWWWWWW##############',
    '##########WWWW............WWWW##########',
    '#######WWW...............,,,,,WWW#######',
    '#####WW................,,,,,,,,,.WW#####',
    '####W....................,,,,,.....W####',
    '###W....X..X........................W###',
    '##W...XXXXXXX........................W##',
    '#W..........X..................XXXXX..##',
    '#...........XXXXXXXXXXXXXXXXXXX.....WWWW',
    '#..............X...X......X...X.........',
    '#..............X...X......X...X.........',
    '#..............X...X......X...X.....WWW#',
    '#..............X...X......X...X........#',
    '#..................X..........X........#',
    '#......................................#',
    '##......,......................,......##',
    '###..,,,,,,,...............,,,,,,,,,.###',
    '####::,,,,,,,.............,,,,,,,,,,####',
    '####::,,,,,,...............,,,,,,,,#####',
    '####::#.,......................,.#######',
    '####::####....................##########',
    '####::########............##############',
    '####::##################################',
  ],

  playerStart: { x: 4, y: 22 },

  doors: [
    { x: 4, y: 23, w: 2, h: 1, to: 'dn_twin_beacons', spawn: { x: 35, y: 1 } },
    { x: 39, y: 10, w: 1, h: 2, to: 'dn_east_scarp', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
    { x: 3, y: 19, w: 4, h: 1, scene: 'horse_hill_first' },
  ],

  textFile: 'interactions/downs.txt',
  props: [
    { sprite: 'savepoint', x: 8, y: 19, save: true },
    // The Watch, far off to the north across the valley.
    { sprite: 'dn_far_beacon_lit', x: 20, y: 1, decor: true, animation: 'dn_far_beacon_lit', speed: 0.3 },
    // The drift banked across the way east, until she has risen.
    { sprite: 'ar_drift_big', x: 38, y: 10, text: 'east_drift', until: 'long_mare_done' },
    { sprite: 'ar_drift_big', x: 38, y: 11, text: 'east_drift', until: 'long_mare_done' },
    { sprite: 'dn_harebells', x: 14, y: 19, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_harebells', x: 33, y: 15, animation: 'dn_harebells', speed: 0.46, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 9 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_lean_snag', x: 30, y: 4, decor: true },
    { sprite: 'al_trough', x: 17, y: 2, decor: true },
    { sprite: 'dn_harebells', x: 28, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 27, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 24, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_crow', x: 7, y: 4, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_green_patch_b', x: 2, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 1, y: 11, walkable: true, decor: true },
    { sprite: 'dn_boots', x: 22, y: 5, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // None: the Long Mare is the fight here.
  npcs: [],
};
