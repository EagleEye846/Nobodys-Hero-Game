// THE FIRE SQUARE: a square by the east gate, its hoses laid out across the
// cobbles where the crew ran them out a hundred years ago. In the middle stands the engine, Old No. 2, cold,
// ash on its brass. Cross x 9 and it wakes (engine_wakes): the midboss (src/data/enemies/cinderford_engine.js).
// Spared, engine_spared; beaten, engine_beaten: both mark engine_passed and give its nozzle, and it rolls home
// to the engine house. North, the mayor's garden; east, the gate. The save is next door, in the engine house.
// No monsters (the scene walks rows 9-12, x 1-16).
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_FIRE_SQUARE = {
  id: 'fd_fire_square',
  name: "THE FIRE SQUARE",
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
    '#################::#################',
    '#################::#################',
    '#################::#################',
    '#WWWWWaWwWWWWWWWW::WWWWWWWwWaWWWWWW#',
    '#XXXXXXXXXXX....XXXXXXXXXXXXXXXXXO.#',
    '#XXXXXXXXXX.....XXXXXXXXXXXXXXXXX..#',
    '#XXXXXXXXX......XXXXXXXX....XXXX...#',
    '#XXXXXXXXX.....XXXXXXXXX.....XXXXXX#',
    '#XXXXXXXXXXXXXXXXXXXXXXX...XXXXXXXX#',
    'WXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXW',
    ':::::::::::XXXXXXXXXXXXXXXXXXXXXXXX:',
    ':::::::::::XXXXXXXXXXXXXXXXXXXXXXXX:',
    '#...XXXXXXXXXXXXXXXXXXX..XXXXXXXXXX#',
    '#...XXXXXXXXX....XXXXX...XXXXXXXXX.#',
    '#...XXXXXXXX......XXXXXXXXXXXXXXX..#',
    '#.XXXXXXXXX......XXXXXXXXXXXXXXXX..#',
    '#XXXXXXXXXXX...XXXXXXXXXXXXXXXXXXX.#',
    '#XRXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX#',
    '####################################',
    '####################################',
    '####################################',
    '####################################',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'fd_engine_house', spawn: { x: 24, y: 9 } },
    { x: 35, y: 10, w: 1, h: 2, to: 'fd_east_gate', spawn: { x: 1, y: 9 } },
    { x: 17, y: 0, w: 2, h: 1, to: 'fd_mayors_garden', spawn: { x: 13, y: 20 } },
  ],

  cutscenes: [
    { x: 9, y: 4, w: 1, h: 14, scene: 'engine_wakes' },
  ],

  props: [
    // Old No. 2, cold in the middle of the square, until it's been met.
    { sprite: 'fd_engine', x: 17, y: 11, text: 'engine_cold', cast: 'engine', animation: 'cinderford_engine_ow_still', speed: 0.4, until: 'engine_passed' },
    // The hoses the crew ran out.
    { sprite: 'fd_hose', x: 12, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'fd_hose_b', x: 22, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'fd_hose', x: 25, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'fd_hose_b', x: 10, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'fd_hose_reel', x: 31, y: 15, text: 'hose_reel' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 10 pieces (4 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_signboard', x: 25, y: 4, decor: true },
    { sprite: 'al_barrel', x: 7, y: 4, decor: true },
    { sprite: 'al_pump', x: 12, y: 4, decor: true },
    { sprite: 'cl6_woodpile', x: 20, y: 4, decor: true },
    { sprite: 'cl6_tuft_b', x: 31, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 17, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 16, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 23, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 23, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_crow', x: 24, y: 5, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { a: 'shopfront', W: 'house_front', w: 'window', '#': 'wall_top', R: 'masonry', O: 'masonry' },
};
