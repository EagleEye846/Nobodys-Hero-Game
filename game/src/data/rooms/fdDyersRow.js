// THE DYERS' ROW: a lane of dyers' shops, their vats crusted blue, madder red and
// weld yellow: the only colour in the town. Cloths still on their rails. On a post at the east end, a strip
// torn from a bolt of blue, years ago (the sister's trail: the blue at her camp came from here). No puzzle.
// The old hoist rope comes down from the bell tower at the west end; the lane goes on east to the guildhall,
// and south back to the market. A ration rat and a bell moth.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_DYERS_ROW = {
  id: 'fd_dyers_row',
  name: "THE DYERS' ROW",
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
    '######################################',
    '######################################',
    '######################################',
    '######################################',
    '######################################',
    '######################################',
    '#WWWaWwWWWaWWWWwaWWWWWaWwWWWaWWWWwWWW#',
    '#XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX#',
    'WXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXw',
    '::::::::::::::::::::::::::::::::::::::',
    '::::::::::::::::::::::::::::::::::::::',
    '#XXX......XXXXXXXXXXXXXXX.......XXXXX#',
    '#XXX.....XXXXXXXXXXXXXXXX......XXXXXX#',
    '#XOX....XXXXXXXXXXXXXXXXXXX..XXXXXRXX#',
    '##################::##################',
    '##################::##################',
    '##################::##################',
    '##################::##################',
    '##################::##################',
    '##################::##################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'fd_bell_tower', spawn: { x: 21, y: 2 } },
    { x: 37, y: 9, w: 1, h: 2, to: 'fd_guildhall', spawn: { x: 1, y: 10 } },
    { x: 18, y: 19, w: 2, h: 1, to: 'fd_market_cross', spawn: { x: 38, y: 16 } },
  ],

  props: [
    { sprite: 'fd_vat_blue', x: 4, y: 7, text: 'vat_blue' },
    { sprite: 'fd_vat_red', x: 10, y: 12, text: 'vat_red' },
    { sprite: 'fd_vat_yellow', x: 15, y: 7, text: 'vat_yellow' },
    { sprite: 'fd_cloth_rail', x: 22, y: 7, text: 'cloth_rail' },
    { sprite: 'fd_vat_blue', x: 26, y: 12, text: 'vat_blue' },
    { sprite: 'fd_cloth_rail_b', x: 7, y: 12, text: 'cloth_rail' },
    // The sister's trail: the strip torn from the blue.
    { sprite: 'fd_blue_strip', x: 32, y: 7, text: 'blue_strip' },
    // The hoist rope you came down by.
    { sprite: 'fd_sign_bracket', x: 1, y: 7, text: 'hoist_rope' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_pump', x: 19, y: 7, decor: true },
    { sprite: 'fd_hose_reel', x: 28, y: 7, decor: true },
    { sprite: 'cl6_crow', x: 4, y: 10, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_cinders', x: 18, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 19, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'al_shoe', x: 29, y: 8, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { a: 'dyers_shop', W: 'house_front', w: 'window', '#': 'wall_top', R: 'masonry', O: 'masonry' },

  // A ration rat at the east end (x 24-35, row 12) and a bell moth over the vats (x 8-16, row 9).
  npcs: [
    { enemy: 'ration_rat', x: 30, y: 12, patrol: [24, 35], behaviour: 'patrol' },
    { enemy: 'bell_moth', x: 12, y: 9, patrol: [8, 16], behaviour: 'patrol' },
  ],
};
