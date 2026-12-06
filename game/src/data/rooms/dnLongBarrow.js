// THE LONG BARROW: a long mound along the ridge, older than the downs' names, turfed over; at its west end
// the great stone door, two stones standing and one across, the gap between them packed shut with chalk
// rubble long ago. A quiet place. On the mound's back, a flat stone with a hole worn through it (the vent
// stone), soft ash in the hole. THE WAY INTO THE SECRET (secret_long_barrow): the mound's sides are twice
// as high as anyone can jump, so build a dune step at its foot (blow the two heaps north, into each other,
// to (22, 10)), get up on its back, and Bramble digs the vent stone's ash out; down you go. The main way
// runs along the south, west to east, and needs none of it. A pair of gustlings by the east end.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_LONG_BARROW = {
  id: 'dn_long_barrow',
  name: 'THE LONG BARROW',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_cut',
  weather: { kind: 'ash_light', flakes: 0.25, haze: 0.15, gusts: 0.5, embers: 0.05 },
  battleArea: 'ashroad_flats',
  vesWell: true,
  duneSteps: true,

  tiles: [
    '######################################',
    '################WWWWWW################',
    '##########WWWWWW......WWWWWW##########',
    '#######WWW................,,WWW#######',
    '####WWW...................,,,,,WWW####',
    '###W........BBBBBBBBBBBBBBBB......W###',
    '##W.....BBBBBBBBBBBBBBBBBBBBBBBB...W##',
    '#W.....BBBBBBBBBBBBBBBBBBBBBBBBBB...W#',
    '#.......BBBBBBBBBBBBBBBBBBBBBBBB.....#',
    '#...........BBBBBBBBBBBBBBBB.........#',
    '#.....................,..............#',
    'W.....................,..............W',
    '......................,...............',
    '......................,...............',
    '####,,,,,,............,.......,,,.####',
    '#######,,,............,.....,,,#######',
    '##########..................##########',
    '################......################',
  ],

  playerStart: { x: 1, y: 12 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: 'dn_dew_pond', spawn: { x: 28, y: 8 } },
    { x: 37, y: 12, w: 1, h: 2, to: 'dn_sheepfold', spawn: { x: 1, y: 9 } },
    // Down through the vent stone, once Bramble has dug it out.
    { x: 20, y: 6, w: 1, h: 1, to: 'secret_long_barrow', spawn: { x: 8, y: 8 } },
  ],

  cutscenes: [],

  textFile: 'interactions/downs.txt',
  props: [
    // The barrow's stone door at its west end.
    { sprite: 'dn_barrow_door', x: 4, y: 8, text: 'barrow_door' },
    // The vent stone on its back, and the soft ash in its hole (over the way down).
    { sprite: 'dn_vent_stone', x: 21, y: 6, text: 'vent_stone', decor: true, walkable: true, flat: true },
    { sprite: 'hd_soft_mound', x: 20, y: 6, dig: 'mound', text: 'vent_ash', digText: 'vent_dig', dugText: 'vent_dug' },
    // Two heaps south of the mound, in a line north of each other (x 22): blown north they meet at its foot.
    { sprite: 'ar_drift', x: 22, y: 12, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_drift', x: 22, y: 14, heap: 1, text: 'dune_heap' },
    { sprite: 'ar_windpost', x: 14, y: 14, ashReset: true, text: 'windpost' },
    { sprite: 'dn_harebells', x: 11, y: 11, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_harebells', x: 27, y: 11, animation: 'dn_harebells', speed: 0.46, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 30, y: 4, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fern', x: 26, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 27, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 17, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 18, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 10, y: 3, walkable: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // Two gustlings by the east end (x 27-34, rows 12-13): together, one fight.
  npcs: [
    { enemy: 'gustling', x: 29, y: 12, patrol: [27, 32], behaviour: 'patrol' },
    { enemy: 'gustling', x: 32, y: 13, patrol: [29, 34], behaviour: 'patrol' },
  ],
};
