// THE MAYOR'S GARDEN: a walled garden behind the mayor's house: black topiary
// peacocks, a dry fountain, and a small maze of burnt box hedges round it, with a purse at the middle by the
// fountain. No puzzle beyond the maze. A bell moth along the outer walk.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_MAYORS_GARDEN = {
  id: 'fd_mayors_garden',
  name: "THE MAYOR'S GARDEN",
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
    '############################',
    '############################',
    '#WwWWWWWWWWwWWWWWWWWwWWWWWW#',
    '#..........................#',
    '#..........................#',
    '#...ffffffffffffffffffff...#',
    '#...f..................f...#',
    '#...f..ffffffffffffff..f...#',
    '#...f..f............f..f...#',
    '#...f..f..ffffffff..f..f...#',
    '#...f..f..f......f..f..f...#',
    '#...f.....f.........f..f...#',
    '#...f.....f.........f..f...#',
    '#...f..f..f......f..f..f...#',
    '#...f..f..ffffffff..f..f...#',
    '#...f..f............f..f...#',
    '#...f..ffffffffffffff..f...#',
    '#...f..................f...#',
    '#...fffffffff..fffffffff...#',
    '#..........................#',
    '#..........................#',
    '#############::#############',
  ],

  playerStart: { x: 13, y: 20 },

  doors: [
    { x: 13, y: 21, w: 2, h: 1, to: 'fd_fire_square', spawn: { x: 17, y: 1 } },
  ],

  props: [
    { sprite: 'fd_fountain', x: 13, y: 12, text: 'fountain' },
    { sprite: 'gold_pouch', x: 12, y: 11, text: 'fountain_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'fd_topiary', x: 2, y: 4, text: 'topiary' },
    { sprite: 'fd_topiary_b', x: 25, y: 4, text: 'topiary' },
    { sprite: 'fd_topiary', x: 2, y: 19, text: 'topiary' },
    { sprite: 'fd_topiary_b', x: 25, y: 19, text: 'topiary' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 10 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_crow_snag', x: 7, y: 11, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'fd_hose_reel', x: 17, y: 11, decor: true },
    { sprite: 'al_signboard', x: 14, y: 17, decor: true },
    { sprite: 'cl6_tuft_b', x: 6, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 5, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 1, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 1, y: 8, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 18, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_crow', x: 19, y: 11, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'al_shoe', x: 9, y: 11, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { f: 'hedge', W: 'garden_wall', w: 'window', '#': 'wall_top' },

  // A bell moth along the outer walk at the top (x 3-24, row 3).
  npcs: [
    { enemy: 'bell_moth', x: 10, y: 3, patrol: [3, 24], behaviour: 'patrol' },
  ],
};
