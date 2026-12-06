// THE BELL TOWER: a hollow tower, its floors gone, its beams fallen across the
// bottom in a heap you climb (b, then B: jump). The great bell lies split at the foot. Over the far side, the
// belfry's wall (four high) with a ring on it: haul up onto the belfry ledge, the view over the town, a purse,
// and the wall-walk east (the hoist door) down to the dyers' row. Nobody rings anything. A bell moth.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_BELL_TOWER = {
  id: 'fd_bell_tower',
  name: "THE BELL TOWER",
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
    '######WwWWWWWWWWwWWWWW##',
    '######::::::::::::::::WW',
    '######::::::::::::::::::',
    '######::::::::::::::::::',
    '########################',
    '########################',
    '########################',
    '##WwWWWWWWWWwWWWWWWWWw##',
    '##....................##',
    '##....................##',
    '##.R..................##',
    '##....................##',
    '##....................##',
    '##....................##',
    '##..............bbb...##',
    '##BBBBBBBBBBBBBBBBBBBB##',
    '##BBBBBBBBBBBBBBBBBBBB##',
    '##BBBBBBBBBBBBBBBBBBBB##',
    '##WWWbbbWWWWWWWWwWWWWW##',
    '##....................##',
    '##....................##',
    '##.................R..##',
    '##....................##',
    '##....................##',
    '##....................##',
    '##.R..................##',
    '##..................R.##',
    '##....................##',
    '##....................##',
    '###########::###########',
  ],

  playerStart: { x: 11, y: 27 },

  doors: [
    { x: 11, y: 29, w: 2, h: 1, to: 'fd_terraces', spawn: { x: 19, y: 1 } },
    // Out of the hoist door on the belfry and down the old hoist rope to the dyers' row.
    { x: 23, y: 2, w: 1, h: 2, to: 'fd_dyers_row', spawn: { x: 1, y: 9 } },
  ],

  props: [
    { sprite: 'fd_bell_fallen', x: 7, y: 24, text: 'bell_fallen' },
    { sprite: 'grapple_ring', x: 11, y: 3, grapple: true },
    { sprite: 'gold_pouch', x: 7, y: 2, text: 'belfry_pouch', gold: 140, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'fd_sign_bracket', x: 17, y: 2, text: 'belfry_view' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_handcart', x: 6, y: 8, decor: true },
    { sprite: 'cl6_crow', x: 15, y: 20, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_cinders', x: 19, y: 25, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 18, y: 25, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 6, y: 27, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 5, y: 27, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { B: 'beams', b: 'beams', R: 'masonry', W: 'tower_wall', w: 'tower_window', '#': 'wall_top' },

  // A bell moth in the top of the tower (x 4-18, row 11), over the beams.
  npcs: [
    { enemy: 'bell_moth', x: 12, y: 11, patrol: [4, 18], behaviour: 'patrol' },
  ],
};
