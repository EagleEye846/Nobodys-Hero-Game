// THE EAST GATE: the gate on the town's east side, and the road outside it.
// The road splits: one arm on east to the brick and pottery works (the Kilnworks), one south, choked with rubble
// a little way down (room for more). By the gate the town's sign, its name worn half off. A ration rat outside.
// No puzzle.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_EAST_GATE = {
  id: 'fd_east_gate',
  name: "THE EAST GATE",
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
    '########################################',
    '########################################',
    '#######################WWwWWWWWWWWwWWWW#',
    '#######################................#',
    '#######################..........O.....#',
    '#######################................#',
    '#######################................#',
    '#WWWWWWWwWWWWWWWW###WWW................W',
    'WXXXXXXXXXXXXXXXXWWwXXX:::::::::::::::::',
    '::::::::::::::::::::::::::::::::::::::::',
    '::::::::::::::::::::::::::::::::::::::::',
    '#XXXXXXXXXXXXXXXX###XXX.......::.......#',
    '#######################.......::.......#',
    '#######################.......::.......#',
    '#######################.......::....R..#',
    '#######################.R.....::.......#',
    '#######################.......::.......#',
    '##############################RR########',
    '##############################RR########',
    '##############################RR########',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'fd_fire_square', spawn: { x: 34, y: 10 } },
    // On to the Kilnworks (kw_clay_road, its first room).
    { x: 39, y: 8, w: 1, h: 3, to: 'kw_clay_road', spawn: { x: 1, y: 9 } },
  ],

  props: [
    { sprite: 'fd_town_sign', x: 25, y: 6, text: 'town_sign' },
    { sprite: 'cl6_tuft', x: 28, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 35, y: 5, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_dinner_bell', x: 29, y: 3, decor: true },
    { sprite: 'cl6_wheel_drift', x: 13, y: 8, decor: true },
    { sprite: 'cl6_fern', x: 33, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 32, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 10, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 11, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'town_wall', w: 'window', '#': 'wall_top', R: 'south_road', O: 'masonry' },

  // A ration rat on the road outside (x 25-36, row 13), off the way east.
  npcs: [
    { enemy: 'ration_rat', x: 32, y: 13, patrol: [25, 36], behaviour: 'patrol' },
  ],
};
