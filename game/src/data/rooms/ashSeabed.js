// THE BARE SEABED: the first room of Chapter 6. The sea pulled back at the end of Chapter 5,
// further than anyone has seen it go, and the three of them come down the old boat-slip (the one
// with the prow carved in its head, seen from the Last Light's balcony) onto the sand it left: long
// ripples, weed lying flat, a boat on its side, the last pools. The surf is a murmur far behind. To
// the north-east the sand turns grey: the first of the ash. The opening scene (ash_road_opens)
// plays as you step off the slip. PUZZLE-FREE, no monsters (the first room of the area).
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_SEABED = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_seabed',
  // The room's name, for the Room Editor.
  name: 'THE BARE SEABED',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_seabed',
  weather: 'ash_thin',
  vesWell: true,
  lamplight: { shade: 0.18, tint: '46, 38, 30' },

  tiles: [
    '########################################',
    '##########WWWW#######WWWWWWW############',
    '###WWWWWWW....WWWWWWW.......WWWWWW######',
    '##W.........................,,....WWW###',
    '#W..q.qq.........q.....,,,.........,..W#',
    '#qqqqqqqqq.qqqqqqqqqqqqq.....,,,....::..',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqq.....:::...',
    '#qqqqOqqqqqqqqqqqqqqqqqqqqqqqqqqq....:.#',
    '#qqqqqqqqqqqqqqqq~~~qqqqqqqqqqqqqqqq...#',
    '#qqqqqqqqqqqqq~~~~~~~qqqqqqqqqqqqqqqqq.#',
    '#qqqq~~qqqqqqqqq~~~~qqqqqqqqqOqqqqqqqqq#',
    '#qq~~~~~qqqqqqqqqqqqqqqqqqqqqqqqqq~~qqq#',
    '#qq~~~~qqqqqqqqqqqqqqqqqqqqqqqqq~~~~~qq#',
    '##qqqqqqqqqqqOqqqqqqqqqqqqq~~~~~~~~~~qq#',
    '##~~qqqqqqqqqqqqqqqqqqqqq~~~~~~~~~~~~~q#',
    '###~~~~~qqqqqqqqqq~~~~~~~~~~~~~~~~~~~~~#',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 5, y: 5 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 39, y: 5, w: 1, h: 2, to: 'ash_tideline', spawn: { x: 1, y: 5 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) banter_a_shell is now an optional look: Z on the shells in the sand (30,8), below.
    { x: 3, y: 4, w: 5, h: 3, scene: 'ash_road_opens' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    { sprite: 'ar_slip_prow', x: 3, y: 3, text: 'seabed_slip' },
    // (draft, 4 Dec 2026) The boy's boat: Saltcombe's mark, the name board blank like the ledger's line. A look mark
    // on it once the opening has played, so the trail is found in the first room.
    { sprite: 'ar_boat', x: 12, y: 7, text: 'seabed_boat', notice: true, after: 'ash_road_opens' },
    { sprite: 'ar_boat', x: 12, y: 7, text: 'seabed_boat', until: 'ash_road_opens' },
    { sprite: 'c5_anchor', x: 24, y: 10, text: 'seabed_anchor' },
    { sprite: 'c5_rocks_weedy', x: 2, y: 9, text: 'seabed_rocks' },
    { sprite: 'c5_rock_weedy', x: 31, y: 10, text: 'seabed_rocks' },
    { sprite: 'ar_weed', x: 8, y: 6, flat: true, walkable: true },
    { sprite: 'ar_weed', x: 19, y: 11, flat: true, walkable: true },
    { sprite: 'ar_weed', x: 27, y: 8, flat: true, walkable: true },
    { sprite: 'ar_weed', x: 34, y: 9, flat: true, walkable: true },
    // (draft, 23 Nov 2026) Star lore: glass beads in the sand, in a line running north-east. Flat.
    { sprite: 'stl_beads', x: 27, y: 7, text: 'star_beads', flat: true, walkable: true },
    { sprite: 'ar_weed', x: 15, y: 13, flat: true, walkable: true },
    // (draft, 27 Nov 2026) Optional: Z on the shells plays banter_a_shell (Bramble listens for the sea in one,
    // and gets an ear full of sand). He pockets it: they're gone after. The text is only a fallback.
    { sprite: 'shore_shells', x: 30, y: 8, flat: true, cast: 'seabed_shell', text: 'seabed_sand', notice: true, playScene: 'banter_a_shell', until: 'banter_a_shell', after: 'ash_road_opens' },
    { sprite: 'gold_pouch', x: 37, y: 12, text: 'ash_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // the bare seabed: a whole trunk washed up and left on the north edge, crows picking over the sand, a
    // little green where the ash starts.
    { sprite: 'cl6_fallen_trunk', x: 24, y: 2, text: 'cl6_trunk_seabed' },
    { sprite: 'cl6_crow', x: 24, y: 4, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_crow', x: 31, y: 7, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_green_patch', x: 33, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 12, y: 3, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 27, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 36, y: 5, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { q: 'seabed_sand', "~": 'seabed_pool', "#": 'ash_rock', W: 'ash_rock', O: 'seabed_boulder' },

  // None: the first room of the area.
  npcs: [
  ],
};
