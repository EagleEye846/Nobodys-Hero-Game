// THE LOST LEVEL (the Flint Pits, room 11 of 12): the last and oldest working, wide and low, pillars of
// chalk left standing to hold the roof; the miners' bench with their tools set down tidy at the end of a
// shift; walls of knapped flint like dark mirrors. The FINALE: light, smoke and props together. The old seam
// door in the east is the way out, and a baulk of dry timber is jammed against it (burn it, `seam_wedge`,
// and the door swings: `the_old_way`). Between: a bank of smoke from wall to wall (gust a lane), a sump
// right across the working (burn the dry prop beside it and its slab comes down: `lost_slab`), and a second
// bank of smoke. The coal won't last the way: warm it at the props still smouldering (west, middle, and past
// the sump). A knapper in the west, a fug in the middle.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_LOST_LEVEL = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_lost_level',
  // The room's name, for the Room Editor.
  name: "THE LOST LEVEL",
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
  ambience: 'deep_tight',
  emberDark: 0.95,
  embers: { reach: 12 },
  smoke: [[9, 3, 5, 18], [28, 3, 4, 18]],
  // When the wedge has burned, the seam door swings and the scene plays (flintPits.js).
  switchScene: { lever: 'seam_wedge', scene: 'the_old_way', delay: 1.2 },

  tiles: [
    '########################################',
    '##W#W#WW#W#WW#WW#W#WWWW####W##WWW#W#####',
    '#WWWWWWWWWWWWWWWWWWWWWW//WWWWWWWWWW#####',
    '#W.....................//..........#####',
    '#............,.,,,.....//..........#####',
    '#......##...,,,,,,,....//....##....#####',
    '#......WW....,,,,,.....//....WW....#####',
    '#......................//..........#####',
    '#......................//..........#####',
    '#......................//..........WWWW#',
    'W......................//..,,,.....WWWWW',
    '...................##..//.,..,,.........',
    '...................WW..//.,,.,.....#####',
    '#......................//.,,,,,....#####',
    '#......................//..,,,.....#####',
    '#...........##.........//..........#####',
    '#...........WW.........//.....##...#####',
    '#......................//.....WW...#####',
    '#......................//..........#####',
    '#......................//..........#####',
    '#......................//..........#####',
    '#######################//###############',
    '########################################',
    '########################################',
  ],

playerStart: { x: 1, y: 11 },

  doors: [
    { x: 0, y: 11, w: 1, h: 2, to: 'fp_collapsed_drift', spawn: { x: 34, y: 9 } },
    { x: 39, y: 11, w: 1, h: 1, to: 'fp_adit', spawn: { x: 1, y: 5 } },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    // (draft, 29 Nov 2026) A save over the sump, once the slab's down, before the way out.
    { sprite: 'savepoint', x: 33, y: 14, save: true },
    { sprite: 'fp_prop_smoulder', x: 4, y: 8, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 16, y: 7, animation: 'fp_prop_smoulder', speed: 0.24, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 26, y: 12, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    // The dry prop by the sump, and the slab it holds.
    { sprite: 'fp_prop_dry', x: 22, y: 14, burns: 'lost_slab', scorch: 'fp_prop_scorch', text: 'dry_prop_lost' },
    { sprite: 'fp_slab', x: 23, y: 15, flat: true, walkable: true, slab: 'lost_slab', tiles: [[23, 15], [24, 15]], text: 'slab' },
    // The seam door, and the wedge jammed against it.
    { sprite: 'fp_wedge', x: 35, y: 11, burns: 'seam_wedge', scorch: 'fp_prop_scorch', text: 'wedge' },
    { sprite: 'fp_seam_door', x: 36, y: 11, opensWith: ['seam_wedge'], openLook: 'fp_seam_door_open', text: 'seam_door' },
    // The miners' bench, their tools set down tidy; the flint mirrors.
    { sprite: 'fp_tool_bench', x: 2, y: 4, text: 'tool_bench' },
    { sprite: 'fp_flint_mirror', x: 15, y: 3, text: 'flint_mirror' },
    { sprite: 'fp_flint_mirror', x: 32, y: 3, text: 'flint_mirror' },
    { sprite: 'fp_antler_pick', x: 6, y: 14, flat: true, walkable: true, text: 'antler_pick' },
    { sprite: 'fp_flake_heap', x: 19, y: 16, flat: true, walkable: true, text: 'flake_heap' },
    { sprite: 'fp_prop', x: 26, y: 18, text: 'pit_prop' },
    { sprite: 'gold_pouch', x: 33, y: 19, text: 'lost_pouch', gold: 140, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'dg_rota_board', x: 12, y: 17, decor: true },
    { sprite: 'fp_bench', x: 19, y: 3, decor: true },
    { sprite: 'fp_antler_pick', x: 31, y: 8, walkable: true, flat: true, decor: true },
    { sprite: 'dg_grit', x: 31, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'fp_flake_heap', x: 28, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'dg_boots', x: 18, y: 10, walkable: true, decor: true },
    { sprite: 'dg_scorch', x: 19, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'dg_boot', x: 10, y: 13, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face', '/': 'sump_gap', ',': 'flakes_floor' },

  npcs: [
    { enemy: 'knapper', x: 5, y: 17, patrol: [2, 8], behaviour: 'patrol' },
    { enemy: 'fug', x: 18, y: 18, patrol: [15, 21], behaviour: 'patrol' },
  ],
};
