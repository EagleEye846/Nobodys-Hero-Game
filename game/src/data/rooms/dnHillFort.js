// THE HILL FORT: an old hill fort on the top of the down, three rings of chalk banks one inside another,
// each twice as high as anyone can jump, with ditches of drift between them. The old road ran straight
// through the gates, south to north; now the middle ring's south gate has fallen in, so the way through
// goes round the ditches: in at the outer south gate, east round the outer ditch, through the middle
// ring's east gate (choked with soft ash: Bramble digs it), round the inner ditch to the north, out
// through the middle and outer north gates. The inner ring, its own north gate open, holds a sarsen and a
// purse. A gustling in the outer ditch, a pugil hare in the inner. Bramble's digging (digging.js).
// (draft, 24 November 2026)
// (draft, 30 Nov 2026, A3: made hard) DRIFT RUNS (downs.js `runs`): the wind gets into the ditches and drives
// the loose drift down them in a rolling wall of ash, on a clock. Caught in one and you're bowled back to the
// south gate (17,21), a little hurt. The drift only runs where the drift lies: the chalk track through the gates
// and three turf ledges scooped into the banks are out of it. So:
//   1. The outer run comes over the fallen flints in the north-east (31,9), down the east ditch and west along
//      the south one to the track, every 5.5 s. Go as one passes you: east along the south ditch to the ledge at
//      the south-east bend (29,18): about two thirds of a second to spare walked, plenty run.
//   2. Let the next one by; on up the east ditch to the ledge beside the middle ring's choked east gate (29,13).
//   3. Let one by; step out to the gate, Bramble digs a mound, and into the gate (it's out of both runs).
//   4. The inner run comes in over the inner ditch's north-west (12,7), east along the north stretch and down the
//      east side, every 6 s. As one passes the gate, run for the ledge at the inner ring's north gate (18,8): 13
//      steps into its teeth, about half a second to spare walked, plenty run. Let it by, and up through the
//      middle ring's north gate onto the track. The purse is through the inner ring's north gate, from the ledge.
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_HILL_FORT = {
  id: 'dn_hill_fort',
  // (29 Nov 2026, Patrick: you could jump over the maze) The banks are two steps high, and the Acrobat skill's
  // extra step cleared them: not in here (player.js, setAcrobatOff).
  noAcrobat: true,
  name: 'THE HILL FORT',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_flats',
  weather: { kind: 'ash_thin', flakes: 0.3, haze: 0.18, gusts: 1.4, embers: 0.1, fall: 0.8 },
  battleArea: 'ashroad_flats',
  vesWell: true,
  // (draft, 30 Nov 2026, A3) The drift runs down the ditches (downs.js): the outer one, then the inner.
  runs: [
    { from: [31, 9], area: [[28, 9, 5, 9], [25, 17, 6, 2], [19, 19, 9, 3]], every: 5.5, offset: 0, speed: 7, length: 3, back: [17, 21] },
    { from: [12, 7], area: [[11, 6, 16, 3], [25, 9, 2, 6]], every: 6, offset: 2.5, speed: 7, length: 3, back: [17, 21] },
  ],

  tiles: [
    '###########WWWWWW::WWWWWW###########',
    '#########WWBBBBBB::BBBBBBWW#########',
    '#######WWBBBBB,,,::,,,BBBBBWW#######',
    '#####WWBBB,,,,,,,::,,,,,,,BBBWW#####',
    '####WBBB,,,,,BBBB::BBBB,,,,,BBBW####',
    '###WBBB,,,,BBBBBB::BBBBBB,,,,BBBW###',
    '##WBB,,,,BBBB,,,,,,,,,,BBBB,,,,BBW##',
    '##BBB,,,BBB,,,,,,,,,,,,,,BBB,,,BBB##',
    '#WBB,,,BBB,,,,BBB..BBB,,,,BBBRRRRBW#',
    '#BB,,,BBB,,,BBB..,,..BBB,,,BBB,,,BB#',
    '#BB,,,BBB,,BBB........BBB,,BBB,,,BB#',
    '#BBRRRBB,,,BB..........BB,,,,,,,,BB#',
    '#BBRRRBB,,,BB......O...BB,,,,,,,,BB#',
    '#BB,,,BBB,,BBB........BBB,,BB.,,,BB#',
    '#BB,,,BBB,,,BBB......BBB,,,BBB,,,BB#',
    '##BB,,,BBB,,,,BBBBBBBB,,,,BBB,,,BB##',
    '##BBB,,,BBB,,,,,,BB,,,,,,BBB,,,BBB##',
    '###BB,,,,BBBB,,,,,,,,,,BBBB,,,,BB###',
    '####BBB,,,,BBBBBBRRBBBBBB,,,,.BB####',
    '#####BBB,,,,,BBBBRRBBBB,,,,,BBB#####',
    '#######BBB,,,,,,,::,,,,,,,BBB#######',
    '#########BBBBB,,,::,,,BBBBB#########',
    '###########BBBBBB::BBBBBB###########',
    '#################::#################',
  ],

  playerStart: { x: 17, y: 22 },

  doors: [
    { x: 17, y: 23, w: 2, h: 1, to: 'dn_wind_gap', spawn: { x: 3, y: 1 } },
    { x: 17, y: 0, w: 2, h: 1, to: 'dn_beacon_hill', spawn: { x: 4, y: 20 } },
  ],

  cutscenes: [
    // (draft, 30 Nov 2026) Out through the north gates, past the drift runs: a small moment, once (src/data/scenes/ch6Moments.js).
    { x: 17, y: 4, w: 2, h: 1, scene: 'ash_lying_down', until: 'ferris_on_beacon_hill' },
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // The middle ring's east gate, choked with soft ash: Bramble digs it (digging.js).
    { sprite: 'hd_soft_mound', x: 27, y: 11, dig: 'mound', text: 'fort_mound', dugText: 'fort_mound_dug' },
    { sprite: 'hd_soft_mound', x: 27, y: 12, dig: 'mound', text: 'fort_mound', dugText: 'fort_mound_dug' },
    // In the inner ring.
    { sprite: 'gold_pouch', x: 16, y: 11, text: 'fort_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'dn_skull', x: 21, y: 13, walkable: true, flat: true, text: 'sheep_skull' },
    { sprite: 'dn_harebells', x: 14, y: 12, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    { sprite: 'dn_harebells', x: 8, y: 3, animation: 'dn_harebells', speed: 0.44, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 4 pieces (0 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'aw_flowers_white', x: 20, y: 2, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 21, y: 2, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 6, y: 8, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 5, y: 8, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // A gustling in the outer ditch to the south-west (x 5-8, row 17), a pugil hare in the inner ditch to the
  // south (x 13-21, row 17), past the fallen south gate.
  npcs: [
    { enemy: 'gustling', x: 6, y: 17, patrol: [5, 8], behaviour: 'patrol' },
    { enemy: 'pugil_hare', x: 17, y: 17, patrol: [13, 21], behaviour: 'patrol' },
  ],
};
