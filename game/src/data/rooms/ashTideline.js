// THE TIDELINE: where the bare sand gives out and the ash begins, over the old high-water mark.
// The first of the ash is still coming down, slow as snow (first_ash: Bramble is sure it is snow).
// The old road starts here under the ash, with its first milestone. PUZZLE-FREE. A soot gull and an
// ashling keep to the east end together.
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_TIDELINE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_tideline',
  // The room's name, for the Room Editor.
  name: 'THE TIDELINE',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_waste',
  weather: 'ash',
  // Fights here have their own backdrop (src/battle/ashBackdrops.js `ashroad_tideline`). (draft)
  battleArea: 'ashroad_tideline',
  vesWell: true,

  tiles: [
    '######################################',
    '####WWWWW###########WWWWW#####WWWW####',
    '#WWW.....WWWWW######.....WWWWW....WW##',
    '#qqq...........WWWW...,,.......T....W#',
    '#qqqqq..............,,,,,..........T.#',
    'qqqqqqqq.....::::.......,,.....,,....#',
    'qqqqqqqqq..::::::::::........,,,,....#',
    '#qqqqqqq.....,,,..:::::::::.....,....#',
    '#qqqqqq...O.........,,..::::::::::::::',
    '#qqqqqqq.............T.....,,::::::::.',
    '#qqq~~qqqq.......,,,.............,...#',
    '#qq~~~~qqqq...T.......O........T.....#',
    '#qqq~~qqqqqq.........,,,,...........##',
    '##qqqqqqqqqqqqq.......,,.....O....####',
    '###qqqqqqqq~~~qqq.....WWW#####WWWW####',
    '######################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 5 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 5, w: 1, h: 2, to: 'ash_seabed', spawn: { x: 38, y: 5 } },
    { x: 37, y: 8, w: 1, h: 2, to: 'ash_buried_road', spawn: { x: 1, y: 7 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) banter_last_of_the_sea is now an optional look: Z on the ripples in the pool (6,11), below.
    { x: 11, y: 3, w: 1, h: 11, scene: 'first_ash' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    { sprite: 'ar_milestone', x: 18, y: 4, text: 'milestone_far' },
    // (draft, 23 Nov 2026) Star lore: a little pile of flat stones at the first milestone's foot.
    { sprite: 'stl_little_stones', x: 19, y: 4, text: 'star_stones' },
    { sprite: 'ar_signpost', x: 27, y: 4, text: 'tide_signpost' },
    { sprite: 'ar_weed', x: 5, y: 8, flat: true, walkable: true },
    { sprite: 'ar_weed', x: 8, y: 12, flat: true, walkable: true },
    { sprite: 'c5_driftwood', x: 7, y: 10, text: 'tide_driftwood' },
    // (draft, 27 Nov 2026) Optional: rings on the last pool of the sea. Z plays banter_last_of_the_sea (Bramble
    // says hello to it, and tastes it). After it, the pool reads as usual.
    { sprite: 'mw_ripples', x: 6, y: 11, text: 'seabed_pool', flat: true, walkable: true, animation: 'mw_ripples', speed: 0.22, notice: true, playScene: 'banter_last_of_the_sea', until: 'banter_last_of_the_sea' },
    { sprite: 'gold_pouch', x: 34, y: 4, text: 'ash_pouch', gold: 105, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'col_flower_harebell', x: 1, y: 3, walkable: true, flat: true, gives: 'flower_harebell', taken: { gone: true } },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    { sprite: 'al_cairn_rag', x: 17, y: 12, text: 'rag_tide', gives: 'ash_rag_1', react: true, notice: true, taken: { sprite: 'al_cairn_bare', text: 'rag_cairn_bare' } },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_stump_shoot', x: 12, y: 7, decor: true },
    { sprite: 'cl6_post', x: 33, y: 5, decor: true },
    { sprite: 'cl6_boot', x: 2, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 24, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_post', x: 31, y: 5, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // where the sand gives out to ash: a great dead oak by the north wall, a crow on a snag further on, a
    // cartwheel in a drift, and the first green.
    { sprite: 'cl6_great_snag', x: 22, y: 4, decor: true },
    { sprite: 'cl6_crow_snag', x: 31, y: 5, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'cl6_wheel_drift', x: 13, y: 3, decor: true },
    { sprite: 'cl6_green_patch', x: 25, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 16, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 34, y: 9, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 28, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_crow', x: 19, y: 7, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_tuft', x: 8, y: 3, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 14, y: 12, walkable: true, flat: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { q: 'seabed_sand', "~": 'seabed_pool', "#": 'ash_rock', W: 'ash_rock', O: 'ash_boulder', T: 'burnt_tree' },

  // A soot gull and an ashling together at the east end (x 26-34, rows 10-13), well clear of
  // the first_ash trigger (x 11), which has no walks in it.
  npcs: [
    { enemy: 'soot_gull', x: 29, y: 10, patrol: [26, 33], behaviour: 'wander' },
    { enemy: 'ashling', x: 31, y: 12, patrol: [28, 34], behaviour: 'patrol' },
    // (draft) A furzepig snuffling in the stubble south of the road (x 19-25, row 12), clear of first_ash.
    { enemy: 'furzepig', x: 22, y: 12, patrol: [19, 25], behaviour: 'wander' },
  ],
};
