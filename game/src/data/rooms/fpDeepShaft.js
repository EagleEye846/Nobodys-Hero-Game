// THE DEEP SHAFT (the Flint Pits, room 7 of 12): a tall old shaft, ledge over ledge up its sides, and far,
// far above, daylight: a hole the size of a coin. A climb in ember light: four ledges joined by steps of
// chalk (jump onto the low one, then the high one, then down onto the next ledge). The coal doesn't last
// from one ledge to the next unless you warm it: an old prop smoulders on each of the lower three. In the
// dark the next steps can't be seen at all. A knapper on the third ledge; a purse in the corner of the
// second.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_DEEP_SHAFT = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_deep_shaft',
  // The room's name, for the Room Editor.
  name: "THE DEEP SHAFT",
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
  ambience: 'mine_shaft',
  emberDark: 0.95,
  embers: { reach: 9 },
  // The coin of daylight at the top (flintPits.js and skyOpenings.js).
  skyOpenings: [{ x: 11, y: 0, w: 2, h: 1, reach: 96 }],

  tiles: [
    '########################',
    '#######W#W#WW#WW#W#WWWW#',
    '####WWWWWWWWWWWWWWWWWWWW',
    '###WWWW.........W.......',
    '###W....................',
    '###.................####',
    '####...............#####',
    '#######.........########',
    '########bb######W#######',
    '######WWBBWWWWWWWW#WW###',
    '###WWWWWbb.......WWWW###',
    '###W.................W##',
    '###...................##',
    '####.................###',
    '########............####',
    '##################bb####',
    '#####W#WWWWWWWWWW#BBW###',
    '###WWWWW.........WbbW###',
    '###..................W##',
    '###...................##',
    '####..................##',
    '#####..#..........######',
    '#####bb#################',
    '#####BBWWWWWWWWW#W######',
    '#####bbWW.......WW##W###',
    'W#WWW.............WWW###',
    'WWWWW................###',
    '.....................###',
    '....#...............####',
    '#####.#............#####',
    '#########......#########',
    '########################',
  ],

playerStart: { x: 1, y: 27 },

  doors: [
    { x: 0, y: 27, w: 1, h: 2, to: 'fp_echo_galleries', spawn: { x: 34, y: 4 } },
    { x: 23, y: 3, w: 1, h: 2, to: 'fp_flint_cathedral', spawn: { x: 1, y: 4 } },
  ],

  cutscenes: [
    // (draft, 30 Nov 2026) Across the top ledge, under the coin of daylight: Ferris's voice, from far above (src/data/scenes/ch6Moments.js).
    { x: 13, y: 3, w: 1, h: 5, scene: 'a_voice_down_the_shaft', until: ['ferris_at_the_line', 'dragon_wakes'] },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    { sprite: 'fp_prop_smoulder', x: 9, y: 25, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 15, y: 18, animation: 'fp_prop_smoulder', speed: 0.24, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 11, y: 11, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'gold_pouch', x: 4, y: 19, text: 'shaft_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'fp_basket_up', x: 15, y: 28, text: 'old_basket' },
    { sprite: 'fp_antler_pick', x: 13, y: 5, flat: true, walkable: true, text: 'antler_pick' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'dg_rota_board', x: 7, y: 3, decor: true },
    { sprite: 'dg_prop_stub', x: 17, y: 3, decor: true },
    { sprite: 'dg_boots', x: 5, y: 13, walkable: true, decor: true },
    { sprite: 'dg_scorch', x: 6, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'dg_grit', x: 5, y: 29, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face', b: 'chalk_step', B: 'chalk_step' },

  npcs: [
    { enemy: 'knapper', x: 15, y: 12, patrol: [13, 19], behaviour: 'patrol' },
  ],
};
