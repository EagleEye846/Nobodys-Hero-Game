// THE MARKET PLACE: Cinderford's great triangle of a square, iron stall frames
// standing empty, and in the middle the market cross, its clock stopped at ten to four. `the_empty_town` plays
// as you come in (Bramble shouts HELLO and the town shouts it back). The post office's door on the north-west
// side; the bank on the east, kept its stone roof: an iron ring over the bank's front reaches its roof and the
// skylight (the Strongroom, secret). The street up to the terraces goes north; a lane east to the dyers' row.
// Two ration rats in the south-east, clear of the scene (it plays at x 4).
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_MARKET_CROSS = {
  id: 'fd_market_cross',
  name: "THE MARKET PLACE",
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
    '###################::###################',
    '###################::###################',
    '###################::###################',
    '##############WawWW::WWWawW#############',
    '#############WXXXXXXXXXXXXXw############',
    '############WXXXXXXXXXXXXXXXW###########',
    '###########WXXXXXXXX...XXXXXX##wWW######',
    '##########DXXXXXXX......XXXXX##::::#####',
    'WWWWWWWWwWXXXXXXX.......XXXXX##::::#####',
    '::::::::::XXXXXXX......XXXXXX###########',
    '::::::::::XXXXXXXX....XXXXXXXWWWaWW#####',
    '######WXXXXXXXXXXXXXXXXXXXXXXXXX.XW#####',
    '#####aXXXXXXXXXXXXXXXXXXXXXXXXXXXXXW####',
    '####WXXXXXXXXXXXXXXXXXXXXXXXXXX..XXXa###',
    '###WXXXX....XXXXXXXXXXXXXXXXXX...XXXXWwW',
    '##WXXX......XXXXXXXXXXXXXXXX.....XXXXX::',
    '#WXXX.......XXXXXXX.......XX.....XXXXX::',
    '#XXXX......XXXXXXXX......XXXXXXXXXXXXXX#',
    '#XXXXXXXXXXXXXXXXXX....XXXXXXXXXXXXXXXX#',
    '#XXXXXXXXXXXXXXXXXXX..XXXXXXXXXXXXXXXXX#',
    '#.R..................................O.#',
    '#................................R.....#',
    '########################################',
    '########################################',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'fd_water_gate', spawn: { x: 32, y: 10 } },
    { x: 19, y: 0, w: 2, h: 1, to: 'fd_terraces', spawn: { x: 14, y: 30 } },
    { x: 10, y: 7, w: 1, h: 1, to: 'fd_post_office', spawn: { x: 10, y: 11 } },
    { x: 39, y: 15, w: 1, h: 2, to: 'fd_dyers_row', spawn: { x: 18, y: 18 } },
    // (secret) Through the skylight in the bank's roof, down into its strongroom.
    { x: 32, y: 7, w: 1, h: 1, to: 'fd_strongroom', spawn: { x: 9, y: 6 } },
  ],

  cutscenes: [
    { x: 4, y: 4, w: 1, h: 17, scene: 'the_empty_town' },
    // (draft, 3 Dec 2026) Coming back out of the post office after Mr Penny's errand: the old man at his little
    // fire by the market cross (keeper_in_cinderford). The errand leaves you on the doorstep (10,8).
    { x: 11, y: 8, w: 1, h: 1, scene: 'keeper_in_cinderford', after: 'mr_pennys_errand' },
    { x: 9, y: 9, w: 6, h: 2, scene: 'keeper_in_cinderford', after: 'mr_pennys_errand' },
    // (draft, 5 Dec 2026) The old man is the Keeper's one scene this chapter, and the post office is a side door, so
    // he mustn't hang on it. If you head on into town without going in, he calls you over as you cross the middle of
    // the square: a line right down x 19, from the north wall to the south wall, by the market cross. Every way on
    // (the street north, the lane east, the bank roof) is past it. Not once you're out of Cinderford (the Kilnworks
    // on), so an old save that went straight through doesn't get his warning after the fact. It plays once, whichever
    // line you cross; the walks come round north of his fire, clear of the rats (x 24-36).
    { x: 19, y: 4, w: 1, h: 18, scene: 'keeper_in_cinderford', after: 'the_empty_town', until: ['into_the_kilnworks', 'dragon_wakes', 'dragon_beaten'] },
  ],

  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_wrapper_pile', x: 21, y: 12, text: 'boy_pile' },
    // The market cross and its clock, ten to four.
    { sprite: 'fd_market_cross', x: 19, y: 12, text: 'market_cross' },
    // The stalls, empty frames.
    { sprite: 'fd_stall_rag', x: 9, y: 16, text: 'stall' },
    { sprite: 'fd_stall', x: 27, y: 16, text: 'stall_scales' },
    { sprite: 'fd_stall', x: 13, y: 8, text: 'stall' },
    { sprite: 'fd_stall_rag', x: 25, y: 8, text: 'stall' },
    // The bank: its sign, and the ring on the roof's edge to haul up by. (26 Nov 2026) Moved to the east end of
    // the roof (the roof one tile wider), two columns from the bank's front: Z on the shopfront tries the rope on
    // the column either side first, so with the ring over it, reading the bank hauled you up by accident. Now you
    // have to go and face the ring.
    { sprite: 'grapple_ring', x: 34, y: 8, grapple: true },
    { sprite: 'fd_skylight', x: 32, y: 7, walkable: true, flat: true, text: 'skylight' },
    { sprite: 'fd_sign_bracket', x: 30, y: 11, walkable: true, decor: true },
    // The post office's sign by its door.
    { sprite: 'fd_pillar_box', x: 12, y: 8, text: 'pillar_box' },
    // (draft, 28 Nov 2026) So the door can't be missed: the POST board on its bracket off the house front, with
    // the one lamp still kept lit in town hanging under it (warm light on the doorway and the cobbles), and a
    // little trail of dropped letters leading over the square to the door.
    { sprite: 'fd_post_sign', x: 11, y: 6, animation: 'fd_post_sign', speed: 0.3, walkable: true, decor: true,
      glow: [
        { dx: 9, dy: -16, bloom: 14, strength: 0.8, flicker: 0.35, color: '255, 156, 68' },
        { dx: -10, dy: 10, pool: 64, strength: 0.7, flicker: 0.25, color: '255, 156, 68' },
      ] },
    { sprite: 'fd_stray_letter', x: 11, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'fd_stray_letter_b', x: 13, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'fd_stray_letter', x: 15, y: 11, walkable: true, flat: true, decor: true },
    // (draft, 3 Dec 2026) Where the old man's fire was, after keeper_in_cinderford: a cold ring of stones.
    { sprite: 'campfire_cold', x: 15, y: 14, text: 'keeper_fire_cold', after: 'keeper_in_cinderford' },
    { sprite: 'gold_pouch', x: 36, y: 19, text: 'market_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_tuft', x: 22, y: 19, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 10 pieces (4 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_crow_snag', x: 16, y: 4, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'al_barrel', x: 21, y: 4, decor: true },
    { sprite: 'al_pump', x: 26, y: 4, decor: true },
    { sprite: 'al_chair', x: 2, y: 16, decor: true },
    { sprite: 'cl6_tuft_b', x: 13, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 14, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 6, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 25, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 25, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_crow', x: 20, y: 15, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { a: 'shopfront', W: 'house_front', w: 'window', '#': 'wall_top', R: 'masonry', O: 'masonry' },

  // Two ration rats round the south-east stalls (x 24-36, rows 17-19): the scene's line is x 4.
  npcs: [
    { enemy: 'ration_rat', x: 30, y: 18, patrol: [24, 35], behaviour: 'patrol' },
    { enemy: 'ration_rat', x: 34, y: 14, patrol: [30, 36], behaviour: 'wander' },
  ],
};
