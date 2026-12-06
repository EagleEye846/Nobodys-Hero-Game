// THE TOWN GATE: the end of the Ash Road (area 1 of Chapter 6). A burnt farmhouse stands by the
// road. Across the road before the gate lies the Heath Hart, the mini-boss, under a drift of ash (draft,
// 22 November 2026: he replaced the Lum; the_heath_hart plays at x 13, once he's in plain sight). Past
// it, the gate of the buried town stands up out of the ash, and behind it a bank of ash as high as
// the roofs, with the roofs showing in it. After the fight, gate_choked: the gate is full of ash to
// the lintel. The town is the next part of the chapter (not built yet). No monsters but the Hart.
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_TOWN_GATE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_town_gate',
  // The room's name, for the Room Editor.
  name: 'THE TOWN GATE',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_waste',
  weather: 'ash',
  vesWell: true,

  tiles: [
    '####################################',
    '####################################',
    '##########WWWW###W##########WWWW####',
    '#########W....WWW.######WW##bBBBWWW#',
    '########W....,....W#W##W..WWBBBBBBB#',
    '##WWW##W.........,.W.WW....bBBBBBBB#',
    '#W...WW.........T....O....bbBBBBBBB#',
    '#.....O.................J...BBBBBBB#',
    '#...T....................,.bBBBBBBB#',
    'W.......,...............,.......BBB#',
    '::::::::....,........::::::::...BBB#',
    ':::::::::::::::::::::::::::::...BBB#',
    '##,.....:::::::::::::..........bBBB#',
    '#W.,........,........,........bbBBB#',
    '#..O,...,.............,......,..BBB#',
    '#.....,.............T.......O#.bBBB#',
    '#..,,..,##....#............#####bb##',
    '#####.,.##O#R#####R.,.,##,.#########',
    '###################...##############',
    '####################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 10 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'ash_drift_cut', spawn: { x: 36, y: 8 } },
    // (draft, 22 Nov 2026) Through the gate, once the folk have dug it (gate_choked): into Hearth.
    { x: 29, y: 9, w: 3, h: 1, to: 'hearth_gate_trench', spawn: { x: 1, y: 8 }, after: 'gate_choked' },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) banter_hot_end is now an optional look: Z on the well (23,6), below.
    // (draft) The Heath Hart: the trigger is far enough in that you've seen the drift across the road.
    // (draft, 5 Dec 2026) The line now runs the whole height of the road, rows 3-16: before, you could go round its
    // top end through the high corner (rows 3-5) and reach the gate with the stag never waking.
    { x: 13, y: 3, w: 1, h: 14, scene: 'the_heath_hart' },
    { x: 27, y: 9, w: 5, h: 3, scene: 'gate_choked', after: 'heath_hart_passed' },
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    // (draft) The farmhouse keeps its chimney now the Lum is retired: nothing in the room changes look.
    { sprite: 'ar_farmhouse_whole', x: 8, y: 5, text: 'farmhouse_gate' },
    // (draft) The Heath Hart, lying in the road under a drift of ash, from the moment you come in:
    // the_heath_hart's actor takes over from him (cast 'hart'). Gone once he has let you by.
    { sprite: 'ar_heath_hart', x: 22, y: 11, text: 'hart_drift', cast: 'hart', animation: 'heath_hart_ow_lying', speed: 0.45, until: 'heath_hart_passed' },
    // (27 Nov 2026) cast 'town_gate': gate_choked's gate actor takes its place and is dug through a stage at a time.
    { sprite: 'ar_town_gate', x: 29, y: 9, text: 'town_gate', until: 'gate_choked', cast: 'town_gate' },
    // (draft, 22 Nov 2026) Dug through by Hearth's folk (gate_choked): a way in under the arch.
    { sprite: 'hd_gate_dug', x: 29, y: 9, text: 'town_gate_dug', after: 'gate_choked', walkable: true },
    { sprite: 'ar_buried_roof', x: 32, y: 5, text: 'roofs' },
    { sprite: 'ar_buried_roof', x: 29, y: 4, text: 'roofs' },
    { sprite: 'ar_buried_roof', x: 32, y: 12, text: 'roofs' },
    { sprite: 'ar_milestone', x: 20, y: 8, text: 'milestone_last' },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    { sprite: 'al_mailbox', x: 16, y: 9, text: 'gate_mailbox' },
    { sprite: 'al_barrel', x: 17, y: 5, text: 'barrel_plain' },
    // The town's well, by the road (the scarecrow stays on the Open Flats, where it's one of a kind).
    // (draft, 27 Nov 2026) Optional, once you have the Hart's tine and until the gate is dug: Z on the well plays
    // banter_hot_end (Bramble carries the tine by the hot end, and cools his hands in the well, which is full
    // of ash). This copy comes first, so it takes the press while it's there; then it's the plain well below.
    { sprite: 'al_well', x: 23, y: 6, text: 'gate_well', notice: true, playScene: 'banter_hot_end', after: 'heath_hart_passed', until: ['banter_hot_end', 'gate_choked'] },
    { sprite: 'al_well', x: 23, y: 6, text: 'gate_well' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_stump_shoot', x: 3, y: 12, decor: true },
    { sprite: 'cl6_post', x: 10, y: 13, decor: true },
    { sprite: 'cl6_post', x: 13, y: 13, decor: true },
    { sprite: 'cl6_boot', x: 7, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 19, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 21, y: 14, walkable: true, flat: true, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak in the north alcove, a crow on a snag by the west wall, a fallen trunk and a cartwheel
    // in the drift along the south, green patches either side of the road.
    { sprite: 'cl6_great_snag', x: 10, y: 4, text: 'cl6_oak_gate' },
    { sprite: 'cl6_fern', x: 14, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_tuft', x: 16, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_crow_snag', x: 3, y: 6, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'cl6_fallen_trunk', x: 6, y: 17, decor: true },
    { sprite: 'cl6_crow', x: 8, y: 13, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_green_patch', x: 5, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 9, y: 8, walkable: true, decor: true },
    { sprite: 'cl6_wheel_drift', x: 23, y: 16, decor: true },
    { sprite: 'cl6_green_patch_b', x: 25, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 29, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_crow', x: 18, y: 7, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": 'ash_rock', W: 'ash_rock', O: 'ash_boulder', T: 'burnt_tree', J: 'ash_post', B: 'ash_bank' },

  // None: the Heath Hart is the fight here (the_heath_hart).
  npcs: [
  ],
};
