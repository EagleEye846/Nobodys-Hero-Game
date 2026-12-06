// THE LOCK CUT: a canal cut beside the river, and its lock, long broken: the chamber walls and the jammed gates make
// a maze of the water, with posts sunk where the gates were. The keeper's cottage on the north bank; beyond it the
// bank is walled off, so the raft is the way on, through the lock to the landing on the south bank. THE SAIL RAFT
// again. Under the cottage a culvert, black, the cut going in under it: sail in and you're in THE EEL HOUSE (the
// secret). THEN AND NOW (light): the keeper's painted sign shows the lock as it was, barges of apples, and by the
// gate a little box going into the bank: Bramble digs there. A save crystal at the west landing.
// (draft, 24 November 2026)
// Tile key (see src/overworld/tileset.js):
//   #  wall top (solid)                              W  wall face (solid)
//   .  floor                                         ~  water (solid)
//   J  broken pillar (walk or hide behind) (solid)   ,  grass
//   O  boulder (solid)                               =  (see tileset.js)
export const RV_LOCK_CUT = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_lock_cut',
  // The room's name, for the Room Editor.
  name: 'THE LOCK CUT',
  // The region it's in (see src/data/areas.js): names the title card you see
  // on arriving from another region, and picks the battle background.
  area: 'ashroad',
  // The song that plays here (a file in src/data/music/).
  music: 'ashwater',
  // The sounds of the place, under the song (see AMBIENCES in src/audio/music.js).
  ambience: 'rv_river',
  // Lit only by what's lit in it (see src/overworld/lamplight.js).
  lamplight: { tint: '44, 42, 40' },
  // The weather over the room (see src/overworld/weather.js).
  weather: 'ash',
  titleArea: 'ashwater',
  battleArea: 'ashroad_river',
  vesWell: true,
  raft: { home: [[4, 9], [34, 13]], first: 'raft_again', doors: [{ x: 18, y: 7, w: 2, h: 1, to: 'rv_eel_house', spawn: { x: 9, y: 7 } }] },

  tiles: [
    '############################################',
    '################W###########################',
    'WWWWWWWWWWWWWWWW.WWWWWWWWWW#################',
    '#..,.....,,.....,........,.#################',
    '#.....,.........,........,.#################',
    '...,.......................#################',
    '...,...........,..,....,...#################',
    '#........,......,.~~.......#################',
    '#..======...,.....~~.......WWWWWWWWWWWWWWWWW',
    '~~~~~~~~~~~~~~~~~~~~J~~~~#~~~~~~~~~~O~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~J~~~~#~~~~~~~~~~O~~~~~~~',
    '~~~~~~~~~~~~~~J~~~~~J~~~~#~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~J~~~~~J~~~~W~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~#~~~~~~~~~~~~~~~O~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~W~~~~~~~~~~~~~~~O~~~~~~~~~~~~~',
    '#..........................W##..,.======...#',
    '#W...............,......,...##......,......#',
    '#.........,..,..,..........###...,........,.',
    '##.######################.####..............',
    '##############################........,....#',
    '################################.#.#######.#',
    '############################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 5 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 5, w: 1, h: 2, to: 'rv_willow_banks', spawn: { x: 38, y: 10 } },
    { x: 43, y: 17, w: 1, h: 2, to: 'rv_gorge_run', spawn: { x: 1, y: 3 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [],

  // Things you can press Z on. `text` names a section of this room's text file;
  // `npc` names a file in text/npcs/; `shop` a shop in src/data/shops.js; `save` a save point.
  textFile: 'interactions/ashwater.txt',
  props: [
    { sprite: 'rv_lock_cottage', x: 17, y: 6, text: 'lock_cottage' },
    { sprite: 'rv_culvert', x: 18, y: 7, text: 'culvert', walkable: true, decor: true },
    { sprite: 'rv_lock_gate', x: 22, y: 8, text: 'lock_gate' },
    { sprite: 'rv_painted_sign', x: 11, y: 4, text: 'lock_sign' },
    { sprite: 'hd_soft_mound', x: 25, y: 7, text: 'lock_mound', dig: 'mound', digSets: 'rv_strongbox_dug', dugText: 'lock_mound_dug' },
    { sprite: 'gold_pouch', x: 25, y: 7, text: 'strongbox', after: 'rv_strongbox_dug', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'strongbox_empty' } },
    { sprite: 'savepoint', x: 6, y: 5, save: true },
    { sprite: 'rv_haul_post', x: 9, y: 8, text: 'haul_post', raftHome: true },
    { sprite: 'rv_haul_post', x: 40, y: 15, text: 'haul_post', raftHome: true },
    { sprite: 'gold_pouch', x: 8, y: 16, text: 'strip_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'rv_reeds', x: 2, y: 8, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 31, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_crow_snag', x: 3, y: 3, text: 'rv_snag' },
    { sprite: 'al_snag_tree', x: 16, y: 2, decor: true },
    { sprite: 'rv_eel_traps', x: 21, y: 3, decor: true },
    { sprite: 'rv_reeds', x: 21, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 2, y: 16, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 3, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 16, y: 17, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 17, y: 17, walkable: true, flat: true, decor: true },
    { sprite: 'travel_draft', x: 5, y: 5, animation: 'travel_draft', speed: 0.14, walkable: true, notice: true, travel: 'the_lock_cut' },
  ],

  // Words for tiles, shown when you press Z on them: `looks` for one spot,
  // `tileTexts` for every tile of a kind (by its letter). Both name sections
  // of the text file, like signs.
  looks: [],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', O: 'rv_boulder', J: 'rv_post' },

  // Enemies wandering the room, by their file name in src/data/enemies/.
  // patrol is the leftmost and rightmost tile they walk between. `behaviour`
  // is how they move (see BEHAVIOURS in src/overworld/npc.js); hiding ones go
  // just above a tall pillar or statue, and `reach` is how many tiles away they
  // leap from.
  npcs: [
    { enemy: 'slurry_pike', x: 28, y: 11, patrol: [28, 28], behaviour: 'burrow', reach: 2.3, look: 'slurry_pool' },
  ],
};
