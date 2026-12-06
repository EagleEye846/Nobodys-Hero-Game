// THE SINGING CHAMBER (the Flint Pits' secret, off the Echo Galleries: the fork whose marks hum wrong): a
// little round chamber where the singer (the fifth of the six) sat out a night. Her marks all over the
// stones, going down the line, not up. On the ledge, a shawl, folded small, a note under a flint: FOR THE COLD
// ONE AFTER ME. She never knew who'd come next. `the_singing_chamber` plays as you come in (Ves and Bramble
// only react once you're inside). The shawl is Ves's (singers_shawl). A stub of prop smoulders. No monsters.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_SINGING_CHAMBER = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_singing_chamber',
  // The room's name, for the Room Editor.
  name: "THE SINGING CHAMBER",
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
  ambience: 'deep_vug',
  emberDark: 0.85,

  tiles: [
    '#######..#######',
    '######W..W######',
    '####WWW..WWWW###',
    '###WWW.....WWW##',
    '###W.........W##',
    '###...........##',
    '###...........##',
    '###...........##',
    '####.........###',
    '######.....#####',
    '################',
    '################',
  ],

playerStart: { x: 7, y: 2 },

  doors: [
    { x: 7, y: 0, w: 2, h: 1, to: 'fp_echo_galleries', spawn: { x: 33, y: 12 } },
  ],

  // (27 Nov 2026) No walk-on scene any more: the marked stone by the west wall is an optional look (below).
  cutscenes: [
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    { sprite: 'fp_shawl', x: 8, y: 5, text: 'shawl', gives: 'singers_shawl', taken: { sprite: 'fp_shawl_taken', text: 'shawl_ledge' } },
    // (27 Nov 2026) The first Z (from 5,6) plays the_singing_chamber (optional; the "!" copy), then the plain words.
    { sprite: 'fp_marked_stone_odd', x: 4, y: 6, text: 'chamber_marks', after: 'the_singing_chamber' },
    { sprite: 'fp_marked_stone_odd', x: 4, y: 6, text: 'chamber_marks', notice: true, playScene: 'the_singing_chamber', until: 'the_singing_chamber' },
    { sprite: 'fp_marked_stone_odd', x: 12, y: 6, text: 'chamber_marks' },
    { sprite: 'fp_prop_smoulder', x: 5, y: 8, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face' },
};
