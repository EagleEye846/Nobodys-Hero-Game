// THE BACKSTREETS: a tangle of narrow alleys behind the guildhall, a washing line
// of clothes gone to ash that hold their shape. The folk barricaded the alley out with their furniture, and
// it's still there. EMBERS: a cellar grating in the first yard still glows (an ember source); an ember lasts 12
// tiles of walking. The short way to the second yard (its own glowing grating, to warm the ember up again) is
// the alley along row 12, choked by a heap of ash: Ves gusts it on. The long way round the north is too far for
// an ember. From the second yard the barricade (x 26) is near: burn it. The schoolhouse door is on the second
// yard's south side. Ration rats in the north alley and past the barricade.
// (draft, 25 November 2026)
// (draft, 29 Nov 2026, P2) Made harder, with a clock on it: the ash storm (every 30 s, 8 s long). The second yard's
// grating has a drift over it (18,13), so it gives no warmth till Ves blows it off; when a storm clears, both
// drifts (the alley's and the grating's) are laid back where they were. So, between two storms: blow the alley,
// blow the grating clear, take the ember at the first grating, run it down the alley, warm it at the second,
// and burn the barricade. The first grating to the barricade is about 17 tiles (reach 12): no way without the
// second grating, and the north way round is longer still.
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_BACKSTREETS = {
  id: 'fd_backstreets',
  name: "THE BACKSTREETS",
  area: 'ashroad',
  titleArea: 'cinderford',
  tileLook: 'cinder',
  textFile: 'interactions/cinderford.txt',
  music: 'cinderford',
  ambience: 'ash_waste',
  weather: { kind: 'ash_thin', flakes: 0.45, haze: 0.35 },
  battleArea: 'cinderford_square',
  vesWell: true,
  lamplight: { tint: '40, 34, 30' },

  tiles: [
    '####################################',
    '###WWWwWWWWWWWWwWWWW################',
    '###.................################',
    '###.................################',
    '###..#############..################',
    '###..#############..################',
    '#WW..WWw##########..################',
    '#.......##########..################',
    '#.......######WWWW..#######WWwWWWWW#',
    'W.......######XXXXXXWWwWWWW........W',
    ':.......######XXXXXX:::::::........:',
    ':.......wWWWWWXXXXXX:::::::........:',
    '#.......::::::XXXXXX#######........#',
    '#.......######XXXXXX################',
    '##############XXXXXX################',
    '################D###################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
  ],

  playerStart: { x: 1, y: 10 },

  embers: { reach: 12 },
  ashStorm: { every: 30, lasts: 8 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'fd_guildhall', spawn: { x: 32, y: 9 } },
    { x: 35, y: 10, w: 1, h: 2, to: 'fd_wharf', spawn: { x: 1, y: 10 } },
    { x: 16, y: 15, w: 1, h: 1, to: 'fd_schoolhouse', spawn: { x: 11, y: 13 } },
  ],

  props: [
    { sprite: 'fd_cellar_glow', x: 6, y: 11, emberSource: true, text: 'cellar_glow', animation: 'fd_cellar_glow', speed: 0.35 },
    { sprite: 'fd_cellar_glow', x: 18, y: 13, emberSource: true, text: 'cellar_glow', animation: 'fd_cellar_glow', speed: 0.35 },
    // The heap in the short alley.
    { sprite: 'ar_drift', x: 9, y: 12, heap: 1, text: 'heap' },
    // (draft, 29 Nov 2026, P2) The drift over the second yard's grating (it smothers its glow).
    { sprite: 'ar_drift', x: 18, y: 13, heap: 1, text: 'heap' },
    { sprite: 'ar_windpost', x: 2, y: 7, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.3 },
    // The barricade across the alley out.
    { sprite: 'fd_barricade', x: 26, y: 10, burns: true, text: 'barricade', scorch: 'fd_barricade_scorch' },
    { sprite: 'fd_barricade', x: 26, y: 11, burns: true, text: 'barricade', scorch: 'fd_barricade_scorch' },
    { sprite: 'fd_washing_line', x: 14, y: 9, text: 'washing_line' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 3 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_crow_snag', x: 21, y: 10, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'cl6_tuft_b', x: 4, y: 3, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 23, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'house_front', w: 'window', '#': 'wall_top', D: 'school_door' },

  // A rat in the long north alley (x 8-15, row 2) and one past the barricade (x 28-34, row 12): the ember's
  // short way (rows 10-13, x 5-26) is clear of both.
  npcs: [
    { enemy: 'ration_rat', x: 11, y: 2, patrol: [8, 15], behaviour: 'patrol' },
    { enemy: 'ration_rat', x: 31, y: 12, patrol: [28, 34], behaviour: 'patrol' },
  ],
};
