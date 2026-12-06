// THE CLAY ROAD: the road out of Cinderford's east gate, rutted deep into the red clay between two
// banks, onto the flats where the town made its bricks and pots. Carts of bricks stand where they were
// stopped in the middle of an afternoon, one with a shaft down in the ash. The works' sign by the
// road, its letters flaked off, and chimneys on the skyline over the north bank. `into_the_kilnworks`
// plays as you come along the road (x 5). A purse up in the notch in the north bank. A brickbat on the
// south verge, east of the scene's walk. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/kilnTiles.js, the Kilnworks' look):
//   #  clay bank top   W  clay bank face   .  ash over clay   ,  scoured clay (the road's ruts)
//   :  brick yard   m / M  brick wall top / face   *  a hot crack   b / B  ledge and shelf

export const KW_CLAY_ROAD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'kw_clay_road',
  // The room's name, for the Room Editor.
  name: 'THE CLAY ROAD',
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // Kilnworks' own look (`tileLook: 'kiln'`, kilnTiles.js) and title card (THE KILNWORKS).
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  // "Hands in the Clay" (kilnworksTheme.js, draft): the works' own song, a work-song tread on clay drums.
  music: 'kilnworks',
  ambience: 'ash_waste',
  weather: { kind: 'ash_thin', flakes: 0.5, haze: 0.4 },
  battleArea: 'ashroad_road',
  vesWell: true,

  tiles: [
    '########################################',
    '######################WWWW##############',
    '#######WWWWW#########W....WW############',
    '####WWW.....WWWWWWWWW.......WWWWW#######',
    '##WW..........,..............,....WWW###',
    '#W.....,.......................,.....W##',
    'W.......,,,...........,,.............WW#',
    'W....,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,....W',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#....,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,..#',
    '#.......,...........,,...........,.....#',
    '##.....,.......,.............,.......###',
    '####.........#####.......,.......#######',
    '########################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 9 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  // (West: Cinderford's east gate, fd_east_gate, being built alongside; its spawn is a guess until it exists.)
  doors: [
    { x: 0, y: 8, w: 1, h: 3, to: 'fd_east_gate', spawn: { x: 38, y: 9 } },
    { x: 39, y: 8, w: 1, h: 3, to: 'kw_clay_pits', spawn: { x: 1, y: 8 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (draft, 5 Dec 2026) Rows 4-14, wall to wall: the top and bottom rows of the cutting went round it.
    { x: 5, y: 4, w: 1, h: 11, scene: 'into_the_kilnworks' },
  ],

  // Things you can press Z on. `text` names a section of interactions/kilnworks.txt.
  textFile: 'interactions/kilnworks.txt',
  props: [
    // Chimneys on the skyline, standing up behind the north bank.
    { sprite: 'kw_chimney', x: 5, y: 2 },
    { sprite: 'kw_chimney_short', x: 16, y: 2 },
    { sprite: 'kw_chimney', x: 31, y: 2 },
    // The carts of bricks, stopped where they stood (one in each lane, room to go round).
    { sprite: 'kw_brick_cart', x: 13, y: 8, text: 'brick_cart' },
    { sprite: 'kw_brick_cart', x: 26, y: 10, text: 'brick_cart_two' },
    { sprite: 'kw_brick_stack', x: 9, y: 12, text: 'brick_stack' },
    { sprite: 'kw_brick_stack', x: 30, y: 5 },
    // The works' sign on the north verge, near the end of the road.
    { sprite: 'kw_works_sign', x: 33, y: 6, text: 'works_sign' },
    // Up in the notch in the north bank.
    { sprite: 'gold_pouch', x: 24, y: 2, text: 'clay_road_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'kw_shards', x: 2, y: 12, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 9 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'kw_slate', x: 13, y: 4, decor: true },
    { sprite: 'kw_brick_stack', x: 21, y: 3, decor: true },
    { sprite: 'kw_harness', x: 8, y: 3, decor: true },
    { sprite: 'cl6_tuft', x: 18, y: 10, walkable: true, decor: true },
    { sprite: 'kw_shards', x: 17, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'kw_shards_b', x: 23, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 23, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 31, y: 9, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 30, y: 9, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', m: 'kw_wall', M: 'kw_wall', ',': 'kw_clay' },

  // A brickbat on the south verge (x 22-30, row 13), well east of the scene's walk (x 5-10, rows 8-10).
  npcs: [
    { enemy: 'brickbat', x: 26, y: 13, patrol: [22, 30], behaviour: 'patrol' },
  ],
};
