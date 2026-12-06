// THE MINERS' REST (the Flint Pits, room 5 of 12): a dry round chamber with benches cut in the chalk, where
// the miners ate. The shift board stands by the wall: DOWN AT 6. UP AT 4. Two rows of tally pegs, the
// morning shift's all moved across, the afternoon's one short: the afternoon's UP never ticked. And the
// singer's trail (the fifth of the six): the chamber hums back when anyone speaks, and somebody scratched
// little marks on the stones here like notes on a line. `the_miners_rest` plays as you come in. A save
// crystal; a prop smoulders in the corner. Free; no monsters.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_MINERS_REST = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_miners_rest',
  // The room's name, for the Room Editor.
  name: "THE MINERS' REST",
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
  ambience: 'deep_camp',
  emberDark: 0.8,

  tiles: [
    '##########################',
    '###########WW#WW#W########',
    '#######WW#WWWWWWWW########',
    '#####WWWWW........WWW#####',
    '#####WW............WWWW###',
    '#WW#W.................WW#W',
    'WWWW...................WWW',
    '..........................',
    '..........................',
    '###.....................##',
    '####...................###',
    '#####.................####',
    '######..............######',
    '##########.......#########',
    '##########################',
    '##########################',
  ],

playerStart: { x: 1, y: 7 },

  doors: [
    { x: 0, y: 7, w: 1, h: 2, to: 'fp_smoke_sump', spawn: { x: 30, y: 3 } },
    { x: 25, y: 7, w: 1, h: 2, to: 'fp_echo_galleries', spawn: { x: 1, y: 12 } },
  ],

  // (27 Nov 2026) No walk-on scene any more: the shift board is an optional look (below).
  cutscenes: [
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_boy_pile', x: 20, y: 5, text: 'boy_pile' },
    { sprite: 'savepoint', x: 13, y: 9, save: true },
    // (draft, 28 Nov 2026) The updraft (travel, `miners_rest`; you travel from a save point).
    { sprite: 'travel_draft', x: 13, y: 10, travel: 'miners_rest', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    // (27 Nov 2026) The first Z plays the_miners_rest (optional; the "!" copy), after that the plain words.
    { sprite: 'fp_shift_board', x: 12, y: 3, text: 'shift_board', after: 'the_miners_rest' },
    { sprite: 'fp_shift_board', x: 12, y: 3, text: 'shift_board', notice: true, playScene: 'the_miners_rest', until: 'the_miners_rest' },
    { sprite: 'fp_bench', x: 7, y: 5, text: 'chalk_bench' },
    { sprite: 'fp_bench', x: 17, y: 5, text: 'chalk_bench' },
    { sprite: 'fp_prop_smoulder', x: 21, y: 10, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    // The singer's marks.
    { sprite: 'fp_marked_stone', x: 9, y: 11, text: 'singer_marks' },
    { sprite: 'fp_marked_stone', x: 16, y: 11, text: 'singer_marks_b' },
    { sprite: 'fp_antler_pick', x: 4, y: 9, flat: true, walkable: true, text: 'antler_pick' },
    { sprite: 'fp_flake_heap', x: 19, y: 12, flat: true, walkable: true, text: 'flake_heap' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 3 pieces (0 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'dg_boots', x: 17, y: 8, walkable: true, decor: true },
    { sprite: 'fp_flake_heap', x: 12, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'dg_grit', x: 13, y: 12, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face' },
};
