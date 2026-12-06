// THE ADIT (the Flint Pits, room 12 of 12): the long level tunnel the miners drove out through the side of
// the downs to drain the workings, and the way out. Dark, timbered, straight; at the far end a square of red
// light that gets bigger as you walk: the red country. Out through it to the ash line (el_ash_line's west
// edge). Free.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_ADIT = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_adit',
  // The room's name, for the Room Editor.
  name: "THE ADIT",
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
  emberDark: 0.9,

  tiles: [
    '############################################',
    '############################################',
    '############################################',
    'W#WWWWWWW####WW################W#####WW#WW#W',
    'WWWWWWWWWWWWWWWWW#W###WW#WW##W#WWWWWWWWWWWWW',
    '................WWWWWWWWWWWWWWW.............',
    '............................................',
    '##############..................############',
    '############################################',
    '############################################',
    '############################################',
    '############################################',
  ],

playerStart: { x: 1, y: 5 },

  doors: [
    { x: 0, y: 5, w: 1, h: 2, to: 'fp_lost_level', spawn: { x: 38, y: 11 } },
    // Out where the grey stops.
    { x: 43, y: 5, w: 1, h: 2, to: 'el_ash_line', spawn: { x: 1, y: 9 } },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    // The square of red light at the end.
    { sprite: 'fp_adit_light', x: 41, y: 4, animation: 'fp_adit_light', speed: 0.5, light: 150, text: 'adit_light' },
    { sprite: 'fp_prop', x: 6, y: 5, text: 'pit_prop' },
    { sprite: 'fp_prop', x: 14, y: 7, text: 'pit_prop' },
    { sprite: 'fp_prop', x: 22, y: 7, text: 'pit_prop' },
    { sprite: 'fp_prop', x: 30, y: 7, text: 'pit_prop' },
    { sprite: 'fp_prop', x: 37, y: 6, text: 'pit_prop' },
    { sprite: 'fp_antler_pick', x: 11, y: 6, flat: true, walkable: true, text: 'antler_pick' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'dg_prop_lean', x: 18, y: 6, decor: true },
    { sprite: 'dg_boots', x: 19, y: 6, walkable: true, decor: true },
    { sprite: 'fp_flake_heap', x: 19, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'dg_scorch', x: 34, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'dg_rope_coil', x: 26, y: 6, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face' },
};
