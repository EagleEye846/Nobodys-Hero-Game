// THE ENGINE HOUSE: a tall shed with its big doors open, the engine bay empty,
// two wheel ruts running out east to the fire square. On the wall the crew's board: CALLED OUT 3.52. ALL HANDS.
// A hose reel, empty pegs. A save crystal (the last before the square). No puzzle, no monsters.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_ENGINE_HOUSE = {
  id: 'fd_engine_house',
  name: "THE ENGINE HOUSE",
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
    '##########################',
    '##########################',
    '##########################',
    '#WWwaWWWWWWWwWWWWWWWawWWW#',
    '#XXXXXXXXXXXXXXXXXXXXXXXX#',
    '#XXXXXXXXXXXXXXXXXXXXXXXX#',
    '#XXXXXXXXXXXXXXXXXXXXXXXX#',
    '#XXXXXXXXXXXXXXXXXXX...XX#',
    '#.XXXXXXXXXXXXXXXXX.....XW',
    '#.XXXXXX::::::::::::::::::',
    '#XXXXXXXXXXXXXXXXX.....XX:',
    'WXXXXXXX:::::::::::::::::#',
    ':XXXXXXXXXXXXXXXXXXXXXXXX#',
    ':XXXXXXXXXXXXXXXXXXXXXXXX#',
    '#XXXXXXXXXXXXXXXXXXXXXXXX#',
    '#XXXXXXX....XXXXXXXXXXXXX#',
    '##########################',
    '##########################',
  ],

  playerStart: { x: 1, y: 12 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: 'fd_drift_lane', spawn: { x: 42, y: 12 } },
    { x: 25, y: 9, w: 1, h: 2, to: 'fd_fire_square', spawn: { x: 1, y: 10 } },
  ],

  props: [
    { sprite: 'fd_crew_board', x: 11, y: 4, text: 'crew_board' },
    { sprite: 'fd_hose_reel', x: 16, y: 4, text: 'hose_reel' },
    { sprite: 'fd_hose_reel', x: 2, y: 5, text: 'hose_reel_empty' },
    { sprite: 'savepoint', x: 4, y: 13, save: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_mailbox', x: 6, y: 4, decor: true },
    { sprite: 'al_chair', x: 22, y: 4, decor: true },
    { sprite: 'cl6_crow', x: 19, y: 5, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_green_patch_b', x: 20, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 12, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 11, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_chalk', x: 18, y: 15, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { a: 'engine_doors', W: 'shed_wall', w: 'window', '#': 'wall_top', ':': 'ruts' },
};
