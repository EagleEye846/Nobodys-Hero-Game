// THE BAD AIR (the Flint Pits, room 9 of 12): the long way up out of the deep workings, and the smoke that
// comes after you. (draft, 24 November 2026; made longer, harder and twistier 29 November 2026)
// THE QUIET (rows 41-46): a low drift east to the sump, where a hundred years of smoke lies sleeping. On the
// way it breathes (a creak, a shake), dust comes down, and by the corner it's stirring (cues).
// THE CHASE (flintPits.js `chase`, the winding kind): step up the first climb and the sump heaves up and
// floods after you along every passage. The way: up the first climb (a pool of smoke across it: gust a
// lane), west along the run, north up the jump steps (b/B), a checkpoint, then a FORK: the wide way east
// with daylight at the end is a dead end of fallen chalk; the narrow worn way north (`:`) is the real one,
// with a strip of sagging floor (`!`) that drops behind you (fall and you land back at the checkpoint,
// hurt). East along the top to a chamber with daylight pouring down: THE FALSE END, its way up choked with
// fallen chalk, a checkpoint. The only way on is DOWN, back towards the smoke (a pool in the dip to gust),
// then east and up the last long straight, with the smoke at its fastest. Speeds climb 4.6 / 5.2 / 5.8 /
// 6.4 steps a second (walking is 4.4, running 8), and it never drops more than 9 steps behind (it surges
// at 8.5 to catch up), so every stop costs you. Caught: back to the
// last checkpoint. No monsters (fast, exciting).
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)

export const FP_BAD_AIR = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_bad_air',
  // The room's name, for the Room Editor.
  name: "THE BAD AIR",
  area: 'ashroad',
  titleArea: 'flintpits',
  tileLook: 'flint',
  // Under the ground: lit as it's lit (no sky; daylight.js), with any shaft to the sky carrying the hour.
  underground: true,
  music: 'flintPits',
  echo: 'cave',
  battleArea: 'flint_gallery',
  vesWell: true,
  // No lamplight: the dark and the light in it are the pits' own (flintPits.js).
  lamplight: false,
  ambience: 'deep_draught',
  emberDark: 0.62,
  // The sump where it sleeps; across the first climb; in the dip after the false end.
  smoke: [[26, 42, 6, 4], [22, 33, 3, 3], [34, 13, 3, 3]],
  chase: {
    key: 'fp_bad_air_2',
    source: [28, 44],
    start: [22, 37, 3, 2],
    startSay: 'bad_air_wakes',
    gather0: 1.4,
    to: [38, 0, 3, 3],
    doneSay: 'bad_air_done',
    speed: 4.6,
    maxGap: 9,
    catchUp: 8.5,
    back: [21, 43],
    lead: 6,
    pushCooldown: 1.4,
    cues: [
      { at: [6, 41, 1, 5], say: 'bad_air_sigh', sfx: 'creak', shake: 1 },
      { at: [15, 41, 1, 6], sfx: 'thud', shake: 2, dust: true },
      { at: [21, 41, 1, 5], say: 'bad_air_stir', sfx: 'creak' },
    ],
    stages: [
      // Up the jump steps: a checkpoint, and it finds the draught.
      { at: [8, 18, 3, 3], speed: 5.2, back: [9, 19], sfx: 'whoosh', shake: 1 },
      // The false end: daylight, and no way up. A checkpoint.
      { at: [29, 2, 8, 7], speed: 5.8, back: [31, 5], say: 'bad_air_false_end', shake: 2 },
      // Down into the dip, towards it: it pours down after you.
      { at: [34, 9, 3, 2], speed: 6.4, sfx: 'thud', shake: 2 },
    ],
  },
  // The sagging strip on the old way: fall through and you're back at the checkpoint below it (hurt).
  crumble: { drops: [{ x: 9, y: 11, w: 2, h: 1, to: 'fp_bad_air', spawn: { x: 9, y: 19 } }] },
  // Daylight through the fallen chalk: a crack at the dead end, and the false end's choked shaft.
  skyOpenings: [{ x: 20, y: 15, w: 2, h: 1, reach: 44 }, { x: 31, y: 1, w: 4, h: 1, reach: 72 }],

  tiles: [
    '#############################WW#RR#W##...###',
    '################WW#WW########W.RRRR.W#...###',
    '##########WW#WW#WWWWWWWW#WW#W........#...###',
    '#########WWWWWWW......WWWWWWW........#...###',
    '#########............................#...W##',
    '#########............................#...W##',
    '#########............................#....##',
    '#########::#..##########....#........#....##',
    '#########::##################........#....##',
    '#########::#######################...#....##',
    '#########::#######################...#...###',
    '#########!!######################W...#...###',
    '#########::#####WW#W#############....#...###',
    '########W::W#WWWWWWW#############....#...###',
    '########W::WWWW.....RW###########....#...###',
    '########..............R###########...#...###',
    '########..............R###########...W...###',
    '########..............R###########...W...###',
    '########...W####...R##############.......###',
    '########....######################.......###',
    '########...#######################.......###',
    '########...#################################',
    '########bbb#################################',
    '#######WBBB#################################',
    '#######Wbbb#################################',
    '#######....###W#WW##########################',
    '#######....W#WWWWWWWW#WW####################',
    '#######....WWW.....WWWWWW###################',
    '########.................###################',
    '########.................###################',
    '########.................###################',
    '############....######...###################',
    '######################...###################',
    '######################...###################',
    '#####################W...###################',
    '#####################....###################',
    '#####################....W##################',
    '#####################....W##################',
    '######################....##WW##############',
    '#####W#WW###########W#....WWWWWW############',
    '#WW#WWWWWWWW#WW#WW#WW#...WW....W############',
    'WWWWW.....WWWWWWWWWW.W..........W###########',
    '...........,,,..................W###########',
    '...........,,,...................###########',
    '...........,,,...................###########',
    '##############......#####........###########',
    '#########################.......############',
    '############################################',
  ],

playerStart: { x: 1, y: 43 },

  doors: [
    { x: 0, y: 42, w: 1, h: 3, to: 'fp_flint_cathedral', spawn: { x: 36, y: 17 } },
    { x: 38, y: 0, w: 3, h: 1, to: 'fp_collapsed_drift', spawn: { x: 1, y: 9 } },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    { sprite: 'fp_prop', x: 5, y: 41, text: 'pit_prop' },
    { sprite: 'fp_antler_pick', x: 12, y: 43, flat: true, walkable: true, text: 'antler_pick' },
    // Old props still smouldering, in their niches: a little light on the way, and warmth for the ember.
    { sprite: 'fp_prop_smoulder', x: 20, y: 41, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 11, y: 19, animation: 'fp_prop_smoulder', speed: 0.24, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 29, y: 2, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 41, y: 7, animation: 'fp_prop_smoulder', speed: 0.23, emberSource: true, text: 'smoulder_prop' },
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face', R: 'bad_air_rubble' },
};
