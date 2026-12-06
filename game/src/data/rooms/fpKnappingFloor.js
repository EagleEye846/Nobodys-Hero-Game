// THE KNAPPING FLOOR (the Flint Pits, room 2 of 12): the bottom of the shaft, a low cave floor where the
// miners split their flints, a carpet of black flakes that glitter when the light finds them. It's dark: the
// only light is the coin of daylight down the shaft, and one old prop smouldering in its heart at the foot of
// it. EMBER LIGHT TEACH: `dark_down_here` plays when you land; Bramble takes a coal off the smouldering prop
// and his little circle of light is all there is (flintPits.js). The way on: east along a neck to the flake
// floor (a heap of ash fell down the shaft and blocks it: Ves gusts it on), then south down a second neck
// (another heap), and east along the lower gallery. A prop smoulders on the flake floor and one in the lower
// gallery, to warm the coal. Two knappers. A purse in the dark bay off the lower gallery.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/flintTiles.js, the pits' look):
//   .  trodden chalk   ,  knapped flakes   :  the old way   !  a sagging floor (it gives way)
//   #  rock overhead   W  a chalk face, flint in bands   O  a great flint nodule   R  chalk fallen from the roof
//   b / B  chalk ledges (the jump steps)   /  a drop: a shaft or a sump

export const FP_KNAPPING_FLOOR = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'fp_knapping_floor',
  // The room's name, for the Room Editor.
  name: "THE KNAPPING FLOOR",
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
  // How dark it is between the lights (flintPits.js), and how far the coal lasts (embers.js); Bramble's
  // holding one once the landing scene has played.
  emberDark: 0.95,
  embers: { reach: 14, handAfter: 'dark_down_here' },
  // The shaft overhead: a coin of daylight, carrying the hour (flintPits.js and skyOpenings.js).
  skyOpenings: [{ x: 5, y: 2, w: 4, h: 3, reach: 64 }],

  tiles: [
    '##################################',
    '######WW##########################',
    '####WWWWW#W###########WW##########',
    '###WWW...WW#########WWWWW#########',
    '###........W########....WWW#######',
    '###.........W####WWW,,.,,.W#######',
    '###...,....WWWWWWWW,,,.,,,.#######',
    '###.,...,..........,,,,,.,,W######',
    '####..,....######.,,,,,,,.,.######',
    '#######..######W#.,,,.,,,,..######',
    '#############WWW##.,,,,,,,.#######',
    '#############...W#####,,,.########',
    '#############...WW####.###########',
    '#############.....####.###########',
    '#############....#WWW#.#WW#WWW##W#',
    '#############W...WWWWW.WWWWWWWWWWW',
    '#############...........,,,,,.....',
    '#############..........,..,,,,....',
    '##################################',
    '##################################',
  ],

playerStart: { x: 7, y: 6 },

  doors: [
    // Up in the basket.
    { x: 6, y: 3, w: 2, h: 1, to: 'fp_shaft_head', spawn: { x: 17, y: 10 } },
    { x: 33, y: 16, w: 1, h: 2, to: 'fp_prop_gallery', spawn: { x: 1, y: 6 } },
  ],

  cutscenes: [
    // Landing in the dark: you start on it.
    { x: 4, y: 5, w: 6, h: 3, scene: 'dark_down_here' },
  ],

  textFile: 'interactions/flintpits.txt',
  props: [
    // The basket, come down on its rope out of the light.
    { sprite: 'fp_basket', x: 6, y: 3, walkable: true, text: 'basket_bottom' },
    // The props still smouldering in their hearts: the coal comes from them, and warms at them.
    { sprite: 'fp_prop_smoulder', x: 10, y: 4, animation: 'fp_prop_smoulder', speed: 0.22, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 19, y: 9, animation: 'fp_prop_smoulder', speed: 0.25, emberSource: true, text: 'smoulder_prop' },
    { sprite: 'fp_prop_smoulder', x: 28, y: 16, animation: 'fp_prop_smoulder', speed: 0.2, emberSource: true, text: 'smoulder_prop' },
    // The ash that came down the shaft and lies in the necks (Ves gusts them on: ashRoad.js).
    { sprite: 'ar_drift', x: 13, y: 7, heap: 1, text: 'shaft_ash' },
    { sprite: 'ar_drift', x: 22, y: 13, heap: 1, text: 'shaft_ash' },
    // A purse in the dark bay.
    { sprite: 'gold_pouch', x: 14, y: 11, text: 'floor_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The knappers' floor: heaps of flakes, a pick, a plain prop.
    { sprite: 'fp_flake_heap', x: 23, y: 6, flat: true, walkable: true, text: 'flake_heap' },
    { sprite: 'fp_flake_heap', x: 5, y: 8, flat: true, walkable: true, text: 'flake_heap' },
    { sprite: 'fp_antler_pick', x: 25, y: 11, flat: true, walkable: true, text: 'antler_pick' },
    { sprite: 'fp_prop', x: 3, y: 6, text: 'pit_prop' },
    { sprite: 'fp_prop', x: 16, y: 16, text: 'pit_prop' },
  ],
  tileTexts: { W: 'chalk_face', '#': 'chalk_face', ',': 'flakes_floor' },

  // Two knappers chipping in the dark: one on the flake floor, one in the lower gallery (both well off the landing).
  npcs: [
    { enemy: 'knapper', x: 22, y: 10, patrol: [19, 25], behaviour: 'patrol' },
    { enemy: 'knapper', x: 16, y: 17, patrol: [14, 20], behaviour: 'patrol' },
  ],
};
