// THE SMOKE SUMP (the Flint Pits, room 4 of 12): the gallery dips low in the middle, and the smoke that
// drifted down into the pits a hundred years ago has settled there, lying flat as a pond, filling the low
// part wall to wall. SMOKE TEACH (flintPits.js): walk into it and you're straight back out, coughing; face it
// and press Z, and Ves gusts a lane through it, three wide, that stays clear a few seconds. A short pool
// first (one gust, gentle: the teach). Old props smoulder along the walls, so the smoke glows dull red and
// you can see it. A fug in the pocket under the first pool, one on the landing at the top.
// (draft, 24 November 2026)
// (draft, 30 Nov 2026, A3: made hard) THE DEEP SUMP: past the first pool the gallery drops into a narrow way
// that twists through rock in six legs, all of it under deep smoke, up to the landing. Down there a lane stays
// clear only 2.3 seconds and starts thinning at once, and choking in it puts you back at its edge (16,11). So
// it's a chain: gust, go, turn at the end of the lane, gust the next leg before the last one closes on you,
// and on: east 5, down 4, east 6, up 7, west 3, up 4. Walked it fits with about a second at each bend; stop
// anywhere and you're back at the start of it. A smouldering prop in a niche at two of the bends.
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_SMOKE_SUMP = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_smoke_sump',
  // The room's name, for the Room Editor.
  name: "THE SMOKE SUMP",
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
  emberDark: 0.72,
  // The pools of smoke: [x, y, w, h] (flintPits.js).
  // (draft, 30 Nov 2026, A3) The first pool is the gentle one (as it was). The sump proper beyond it is deep: a lane
  // there stays clear 2.3 s, and choke in it and you're back at its edge (16,11) (flintPits.js, the fifth entry).
  smoke: [[11, 9, 4, 5], [17, 5, 12, 9, { lane: 2.3, back: [16, 11] }], [19, 14, 10, 3, { lane: 2.3, back: [16, 11] }]],

  tiles: [
    '################################',
    '########################WWWWWWWW',
    'WWW#WWWW################...,,...',
    'WWWWWWWWW###############.,.,.,..',
    '........W##############W..,.,...',
    '.,,,,,...W##############.,######',
    '..,.,.....W#############.#######',
    '######....W#W#WW########.WWW####',
    '#######....WWWWWW#######....####',
    '#######..........WWW#######.####',
    '########.........,,,WW####W.W###',
    '########..............W###,..###',
    '########.........###W.,###,.####',
    '#########........###..####,.####',
    '#############WW..####.WWWWW.####',
    '############W....####.......####',
    '############.....######,,,######',
    '#############....###############',
    '################################',
    '################################',
  ],

playerStart: { x: 1, y: 5 },

  doors: [
    { x: 0, y: 4, w: 1, h: 3, to: 'fp_prop_gallery', spawn: { x: 36, y: 6 } },
    { x: 31, y: 2, w: 1, h: 3, to: 'fp_miners_rest', spawn: { x: 1, y: 7 } },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    { sprite: 'fp_prop_smoulder', x: 6, y: 4, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 16, y: 9, animation: 'fp_prop_smoulder', speed: 0.24, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 28, y: 2, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    // (draft, 30 Nov 2026, A3) Two more in niches off the deep sump's twisting way: a dull red glow at two of its bends.
    { sprite: 'fp_prop_smoulder', x: 20, y: 13, animation: 'fp_prop_smoulder', speed: 0.23, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 28, y: 11, animation: 'fp_prop_smoulder', speed: 0.21, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop', x: 2, y: 4, text: 'pit_prop' },
    { sprite: 'fp_antler_pick', x: 14, y: 16, flat: true, walkable: true, text: 'antler_pick' },
    { sprite: 'fp_flake_heap', x: 26, y: 4, flat: true, walkable: true, text: 'flake_heap' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 4 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'dg_rota_board', x: 9, y: 6, decor: true },
    { sprite: 'fp_antler_pick', x: 26, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'dg_scorch', x: 16, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'dg_grit', x: 24, y: 16, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face', ',': 'flakes_floor' },

  npcs: [
    { enemy: 'fug', x: 14, y: 16, patrol: [13, 16], behaviour: 'patrol' },
    { enemy: 'fug', x: 27, y: 3, patrol: [25, 30], behaviour: 'patrol' },
  ],
};
