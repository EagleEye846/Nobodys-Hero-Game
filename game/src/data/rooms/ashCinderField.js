// THE CINDER FIELD: the ash heaps' first twist (reworked 29 Nov 2026, draft). THREE seams of smouldering
// ground cross the field from wall to wall (x 14, x 19 and x 27), and a gust drops its ash into the FIRST
// crack it crosses. Three heaps: one on the road (10,9), one up in the west field (12,5), one up in the
// strip between the first two seams (17,4). The old boulder that used to stop the west heap on the road is
// a loose stone now, rolled off south (12,12): push it back up into the road's edge (12,10) and the west
// heap blown down stops on the road beside the other. Blown along the road together they fill the first
// seam and the rest comes down between the seams (16,9). The strip's own heap blown down stops on the road
// against a boulder (17,10); blow both on east: they fill the second seam and come down short of the third;
// one more gust fills it. (Proved: 2 pushes, 5 gusts, no shorter way; no dead end, every state can reach
// the wind post (5,12), and Z twice on the stone rolls it home.) A purse between the first two seams. A
// charcur and an ashling keep past the third seam.
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_CINDER_FIELD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_cinder_field',
  // The room's name, for the Room Editor.
  name: 'THE CINDER FIELD',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_waste',
  weather: 'ash',
  // Fights here have their own backdrop (src/battle/ashBackdrops.js `ashroad_cinders`). (draft)
  battleArea: 'ashroad_cinders',
  vesWell: true,

  tiles: [
    '####################################',
    '##WW###WWWWW############WWWWWWWWW###',
    '#W.,WWW.,,..WWWWWWWWW##W..*......WW#',
    '#............**,..**.WW..,*.....,..#',
    '#......,.....***.,.*.....T**....T.,#',
    '##..T.....,...*....**,,.,..*,.....##',
    '#W........,...*...,*.,....,*..,...W#',
    'W.......,....,*....*,.....,*.......W',
    ':::::...,,.,..*....*....:::*::::::::',
    '::::::::::::::*::::*:::::::*::::::::',
    '#,...:::::::::*::O:*::::...*.......#',
    '#.,.,.,.......*...**.......*,T....W#',
    '#W.O..,.T...,.**...*.......*....,.,#',
    '#.,..........**....**...O..**..O.,.#',
    '#..##.,...,...*....*..##R,..*##O,..#',
    '#########...,###.,##################',
    '##########.,########################',
    '####################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 8 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'ash_buried_road', spawn: { x: 32, y: 7 } },
    { x: 35, y: 8, w: 1, h: 2, to: 'ash_orchard', spawn: { x: 1, y: 8 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) banter_prints_fill is now an optional look: Z on the feathers (31,5), below.
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    { sprite: 'ar_drift', x: 12, y: 5, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 10, y: 9, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 17, y: 4, heap: 1, text: 'heap' },
    { sprite: 'push_rock', x: 12, y: 12, text: 'field_stone', rock: true },
    // (draft, 29 Nov) Where the stone used to sit: a dent in the road's edge with the ash pushed up round it.
    { sprite: 'cl6_cinders', x: 12, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'ar_windpost', x: 5, y: 12, text: 'windpost', ashReset: true, animation: 'ar_windpost', speed: 0.35 },
    { sprite: 'gold_pouch', x: 17, y: 13, text: 'ash_pouch', gold: 135, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'ar_rubble', x: 7, y: 3, text: 'rubble' },
    { sprite: 'ar_old_fire', x: 26, y: 10, text: 'old_fire', flat: true, walkable: true },
    // One shoe, in the road: it walked this far. Flat, so it never blocks the heaps' route.
    { sprite: 'al_shoe', x: 6, y: 9, text: 'road_shoe', flat: true, walkable: true },
    { sprite: 'ar_skull', x: 4, y: 13, text: 'skull' },
    { sprite: 'ar_milestone', x: 29, y: 7, text: 'milestone' },
    // (draft, 23 Nov 2026) Star lore: a boulder glazed blue along the top, off the road in the north-east corner.
    { sprite: 'stl_glazed_boulder', x: 29, y: 3, text: 'star_boulder' },
    { sprite: 'col_flower_poppy', x: 34, y: 13, walkable: true, flat: true, gives: 'flower_poppy', taken: { gone: true } },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    { sprite: 'al_cairn_rag', x: 8, y: 13, text: 'rag_field', gives: 'ash_rag_3', react: true, taken: { sprite: 'al_cairn_bare', text: 'rag_cairn_bare' } },
    { sprite: 'gold_pouch', x: 10, y: 15, text: 'ash_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_stump_shoot', x: 22, y: 4, decor: true },
    { sprite: 'cl6_post', x: 32, y: 2, decor: true },
    { sprite: 'cl6_feathers', x: 31, y: 5, walkable: true, flat: true, decor: true },
    // (draft, 27 Nov 2026) Optional: Z on the feathers plays banter_prints_fill (Bramble stamps a loop of deep
    // prints round them, and the ash fills them in anyway). The text is only a fallback.
    { sprite: 'cl6_feathers', x: 31, y: 5, flat: true, text: 'rubble', notice: true, playScene: 'banter_prints_fill', until: 'banter_prints_fill' },
    { sprite: 'cl6_boot', x: 22, y: 13, walkable: true, flat: true, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak against the north rock, a cartwheel in a drift in the south pocket past the cracks, a
    // burning log in the south-west corner, green in the grey.
    { sprite: 'cl6_great_snag', x: 25, y: 6, text: 'cl6_oak_road' },
    { sprite: 'cl6_crow', x: 22, y: 6, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_tuft', x: 26, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 31, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 6, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 2, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_wheel_drift', x: 20, y: 14, text: 'cl6_wheel' },
    { sprite: 'cl6_ember_log', x: 1, y: 14, animation: 'cl6_ember_log', speed: 0.3, glow: [{ dy: -6, bloom: 12, strength: 0.5, flicker: 0.8, color: '255, 128, 48' }, { dy: -2, pool: 40, strength: 0.4, flicker: 0.6, color: '255, 128, 48' }], decor: true },
    { sprite: 'cl6_green_patch_b', x: 24, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 30, y: 3, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 8, y: 6, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "*": 'crack', "#": 'ash_rock', W: 'ash_rock', O: 'ash_boulder', T: 'burnt_tree' },

  // A charcur and an ashling together beyond the third seam (x 28-33, rows 11-14),
  // off the road. No cutscenes in this room.
  npcs: [
    { enemy: 'charcur', x: 30, y: 12, patrol: [28, 33], behaviour: 'patrol' },
    { enemy: 'ashling', x: 29, y: 13, patrol: [28, 30], behaviour: 'wander' },
    // (draft) A kindle beetle rolling its ball about the north-west of the field (x 2-10, row 4),
    // west of the top heap (12,5).
    { enemy: 'kindle_beetle', x: 6, y: 4, patrol: [2, 10], behaviour: 'patrol' },
  ],
};
