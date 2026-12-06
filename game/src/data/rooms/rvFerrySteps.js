// THE FERRY STEPS: stone steps down from the north bank to a plank landing, and the river. Mother Lugg's house on
// stilts over the landing, and Lugg (an old water vole, still running the ferry: "Twopence. Same as always."), who
// sells river food. THE SAIL RAFT, taught: her ferry is a flat raft with a patched sail, and with no wind on the
// river Ves fills the sail with a gust (ashwater.js). Out from the landing, a sandbar stops you first time; then
// two posts. Over on the far bank, the landing and the way on east. A save crystal. No monsters.
// (draft, 24 November 2026)
// Tile key (see src/overworld/tileset.js):
//   #  wall top (solid)   W  wall face (solid)
//   .  floor              R  fallen stones (solid)
//   ~  water (solid)      J  broken pillar (walk or hide behind) (solid)
//   ,  grass              :  dirt path
//   q  cave floor         =  (see tileset.js)
export const RV_FERRY_STEPS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_ferry_steps',
  // The room's name, for the Room Editor.
  name: 'THE FERRY STEPS',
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
  raft: { home: [[14, 10], [27, 15]], first: 'raft_first' },

  tiles: [
    '#############WW####W#W############',
    '#WWWWWWWWWWWW,.WWWW.W.W###########',
    '#...,..........,.......W##########',
    'W,..........,.........,.##########',
    '..........,..,.,......,,##########',
    '................,......W##########',
    '#..........:::.......,,.##########',
    '######.#...:::......##,.##########',
    '########...:::.,....##############',
    '###WWWWWWWWW======WWWWWWWWWWWWW###',
    '##W~~~~~~~~~~~~~~~~~~~~~~~~~~~~W##',
    '##~~~~~~~~~~~~~~~~~~~~J~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~J~~~~~~~~~##',
    '##~~~~~~~~~~~~qqqq~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~q~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##.~~~~~.~.~~,~~~~~~.~~~.~~~~~~WW#',
    '##qqqqqqRRqqqqqqqqRqqqqqq,=====..#',
    '##.....................,.........W',
    '##.......................,::::::::',
    '##................................',
    '##...........,.,.......,.,.....,.#',
    '##,.....................,..,....##',
    '##################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 4 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 4, w: 1, h: 2, to: 'rv_wading_poles', spawn: { x: 38, y: 14 } },
    { x: 33, y: 19, w: 1, h: 2, to: 'rv_long_reach', spawn: { x: 1, y: 16 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    { x: 1, y: 6, w: 23, h: 1, scene: 'the_ferry' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file;
  // `npc` names a file in text/npcs/; `shop` a shop in src/data/shops.js; `save` a save point.
  textFile: 'interactions/ashwater.txt',
  props: [
    { sprite: 'rv_stilt_house', x: 4, y: 9, text: 'stilt_house' },
    { sprite: 'rv_lugg', x: 9, y: 7, shop: 'lugg_ferry', animation: 'rv_lugg', speed: 0.3 },
    { sprite: 'savepoint', x: 16, y: 4, save: true },
    { sprite: 'rv_haul_post', x: 10, y: 8, text: 'haul_post', raftHome: true },
    { sprite: 'rv_haul_post', x: 31, y: 17, text: 'haul_post', raftHome: true },
    { sprite: 'rv_ferry_bell', x: 18, y: 8, text: 'ferry_bell' },
    { sprite: 'rv_reeds', x: 4, y: 17, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 22, y: 17, walkable: true, decor: true },
    { sprite: 'rv_pollard', x: 20, y: 3, text: 'pollard' },
    { sprite: 'lc_tuft', x: 6, y: 3, walkable: true, decor: true },
    { sprite: 'rv_eel_traps', x: 14, y: 7, text: 'eel_traps' },
    { sprite: 'al_snag_tree', x: 9, y: 2, decor: true },
    { sprite: 'cl6_bracket_stump', x: 4, y: 2, decor: true },
    { sprite: 'rv_reeds', x: 8, y: 16, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 12, y: 22, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 13, y: 22, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 27, y: 18, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 28, y: 18, walkable: true, flat: true, decor: true },
    { sprite: 'travel_draft', x: 15, y: 4, animation: 'travel_draft', speed: 0.14, walkable: true, notice: true, travel: 'ferry_steps' },
  ],

  // Words for tiles, shown when you press Z on them: `looks` for one spot,
  // `tileTexts` for every tile of a kind (by its letter). Both name sections
  // of the text file, like signs.
  looks: [],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', q: 'rv_shingle', J: 'rv_post', R: 'rv_rubble' },

  // Enemies wandering the room, by their file name in src/data/enemies/.
  // patrol is the leftmost and rightmost tile they walk between. `behaviour`
  // is how they move (see BEHAVIOURS in src/overworld/npc.js); hiding ones go
  // just above a tall pillar or statue, and `reach` is how many tiles away they
  // leap from.
  npcs: [],
};
