// THE TERRACES: a steep street of row houses stepping up the hill, every roof
// gone. THE GRAPPLE, AGAIN: the stair is open up the first wall; up the second it has fallen in, so you haul up
// on the ring at x 10 (four high). Three houses have a purse inside, each behind a short wall with a ring over it
// (x 4 and x 25 on the middle terrace, x 10 on the top one). The top wall is too tall for one throw: the sign
// hooks hammered into it are swing rings up to the ledge, where the street goes on to the bell tower. Bell moths
// on the bottom and middle terraces.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_TERRACES = {
  id: 'fd_terraces',
  name: "THE TERRACES",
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
    '################:::::::#######',
    '################:::::::#######',
    '##############################',
    '##############################',
    '#########WwW##################',
    '#########...##################',
    '#########...##################',
    '#######wWWWWWWWWwWWWWWWW######',
    '#######.......::........######',
    '#######.......::........######',
    '#######.......::........######',
    '#######.......::........######',
    '#######.......::........######',
    '###WWW#.......::........WWW###',
    '###...########RR########...###',
    '###...########RR########...###',
    '##############RR##############',
    '##WWWWWWawWWWWRRWWwWWWWWWWWw##',
    '##............::............##',
    '##............::............##',
    '##............::............##',
    '##............::............##',
    '##............::............##',
    '##............::............##',
    '##############::##############',
    '##############::##############',
    '##WWWWaWWwWWWW::WWwWWWaWWWWw##',
    '##............::............##',
    '##............::............##',
    '##............::............##',
    '##............::............##',
    '##############::##############',
  ],

  playerStart: { x: 14, y: 30 },

  doors: [
    { x: 14, y: 31, w: 2, h: 1, to: 'fd_market_cross', spawn: { x: 19, y: 1 } },
    { x: 19, y: 0, w: 2, h: 1, to: 'fd_bell_tower', spawn: { x: 11, y: 27 } },
  ],

  props: [
    // The middle wall: its stair fallen in; the ring to haul up by (x 10).
    { sprite: 'grapple_ring', x: 10, y: 13, grapple: true },
    // Three houses with a purse inside, each over a short wall.
    { sprite: 'grapple_ring', x: 4, y: 15, grapple: true },
    { sprite: 'gold_pouch', x: 3, y: 14, text: 'terrace_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'grapple_ring', x: 25, y: 15, grapple: true },
    { sprite: 'gold_pouch', x: 26, y: 14, text: 'terrace_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'grapple_ring', x: 10, y: 6, grapple: true },
    { sprite: 'gold_pouch', x: 9, y: 5, text: 'terrace_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The top wall: sign hooks (swing rings) up to the ledge.
    { sprite: 'swing_ring', x: 20, y: 5 },
    { sprite: 'swing_ring', x: 18, y: 3 },
    { sprite: 'grapple_ring', x: 18, y: 1, grapple: true },
    { sprite: 'fd_sign_bracket', x: 22, y: 6, walkable: true, decor: true },
    { sprite: 'fd_sign_bracket', x: 16, y: 4, walkable: true, decor: true },
    // The fallen stair: a sign about it.
    { sprite: 'fd_sign_bracket', x: 12, y: 17, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 4, y: 29, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_mailbox', x: 17, y: 27, decor: true },
    { sprite: 'al_dinner_bell', x: 15, y: 8, decor: true },
    { sprite: 'cl6_fern', x: 14, y: 27, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 15, y: 26, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 14, y: 22, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 7, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_boot', x: 2, y: 19, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { R: 'fallen_stair', a: 'shopfront', W: 'house_front', w: 'window', '#': 'wall_top' },

  // Bell moths drifting on the bottom terrace (x 3-10) and the middle one (x 18-26). No scenes here.
  npcs: [
    { enemy: 'bell_moth', x: 6, y: 28, patrol: [3, 10], behaviour: 'patrol' },
    { enemy: 'bell_moth', x: 22, y: 20, patrol: [18, 26], behaviour: 'patrol' },
  ],
};
