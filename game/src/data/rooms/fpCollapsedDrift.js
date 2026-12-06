// THE COLLAPSED DRIFT (the Flint Pits, room 10 of 12): a gallery dug over an older, deeper one. The floor
// between them has sagged, the props under it cracked, and most of it will go if you put a foot on it
// (crumble.js: `!` gives way). One way across holds, winding; in the dark the sagging floor and the sound
// floor look the same, and only in the ember's light do the cracks show. Fall through and you land in the
// old gallery below and climb back up at the start (crumble `drops`). Props smoulder at the start, in the
// middle (beside the way) and at the far side. A knapper each side.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_COLLAPSED_DRIFT = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_collapsed_drift',
  // The room's name, for the Room Editor.
  name: "THE COLLAPSED DRIFT",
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
  ambience: 'mine_slip',
  emberDark: 0.95,
  embers: { reach: 10 },
  // Fall through the sagging floor and you're in the old gallery under it, back at the start (crumble.js).
  crumble: { drops: [{ x: 9, y: 6, w: 18, h: 8, to: 'fp_collapsed_drift', spawn: { x: 2, y: 9 } }] },

  tiles: [
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '######WW####W#WWW#W###WW#WW##W######',
    '####WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW##',
    '###W.....!!!!!!!!!!!!!!!!!!......W##',
    'WWW......!!!!!!!....!!!!!!!.......##',
    'WW.......!....!!.!!.!!!!!!!.......WW',
    '.........!.!!.!!.!!....!!!!.........',
    '...........!!.!!.!!!!!.!!...........',
    '###......!!!!....!!!!!.!!.!.......##',
    '#####....!!!!!!!!!!!!!....!..#...###',
    '#######..!!!!!!!!!!!!!!!!!!..#######',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
  ],

playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'fp_bad_air', spawn: { x: 39, y: 1 } },
    { x: 35, y: 9, w: 1, h: 2, to: 'fp_lost_level', spawn: { x: 1, y: 11 } },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    { sprite: 'fp_prop_smoulder', x: 4, y: 7, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 18, y: 6, animation: 'fp_prop_smoulder', speed: 0.24, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 30, y: 7, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_cracked', x: 11, y: 6, text: 'cracked_prop' },
    { sprite: 'fp_prop_cracked', x: 24, y: 7, text: 'cracked_prop' },
    { sprite: 'fp_prop_cracked', x: 14, y: 13, text: 'cracked_prop' },
    { sprite: 'fp_antler_pick', x: 32, y: 12, flat: true, walkable: true, text: 'antler_pick' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 3 pieces (0 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'fp_antler_pick', x: 20, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'dg_grit', x: 25, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'fp_flake_heap', x: 25, y: 11, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face', '!': 'sagging_floor' },

  npcs: [
    { enemy: 'knapper', x: 5, y: 11, patrol: [3, 7], behaviour: 'patrol' },
    { enemy: 'knapper', x: 31, y: 11, patrol: [28, 33], behaviour: 'patrol' },
  ],
};
