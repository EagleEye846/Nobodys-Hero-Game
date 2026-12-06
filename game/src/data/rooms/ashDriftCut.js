// THE DRIFT CUT: the area's last ash puzzle, everything together (reworked 29 Nov 2026, draft). The road goes
// through a cut in the rock, and three seams cross it from wall to wall: x 14, x 18, and a DOUBLE seam at
// x 26-27 that needs two heaps' worth at once. ASH STORMS here too (`ashStorm`, every 24 s): when one
// clears, every heap is laid back where it started (smothered seams stay smothered).
// The heaps: a BIG heap on the road (11,8), a small one up in the north-west (9,4), one in the alcove (21,3).
// A loose stone lies south of the road (9,12). Push it up three times into the road (9,9): now the
// north-west heap blown down stops on the road (9,8) in line with the big one. Then, inside one calm: blow
// them along together (one seam filled, two heaps' worth left, coming down at 15,8), blow on (the second
// seam, one left, at 21,8), blow the alcove heap down onto it (the boulder at 21,9 stops it: two again),
// and blow the pair into the double seam. A storm halfway only costs the heaps, never a filled seam: build
// two heaps' worth again and carry on. Proved: 3 pushes and 5 gusts, no shorter way (the solver and the
// ?play= walker); with storms on there is no dead end (the storm lays it all back), the wind post (3,10)
// and Z twice on the stone put things back too. In the east hollow a step (b) and a shelf (B) with a purse.
// A soot gull and a milestone in the east hollow.
// (draft, 30 Nov 2026, Patrick: "too easy") CAUGHT IN THE OPEN (ashRoad.js `drive`), as on the Open Flats: storms
// every 13 seconds, and at a storm's thickest anyone out of a cairn's lee is driven back to the last one and hurt.
// Three cairns: one by the stone's furrow (8,11) for the pushes, one in the north-west nook right by the small heap
// (8,4), one past the double seam (30,10). Nothing between. A storm lays the north-west heap back too, so the five
// gusts (the small heap down, the two along, on, the alcove heap down, the pair through) are ONE dash from the nook
// cairn to the east one inside one calm: about 42 tiles and five gusts, 7 seconds running, and from the moment the
// storm lays the heaps back to the next peak you have about 11 (walked, the gusts only just fit and the storm
// catches you short of the east cairn). Fumble a gust or go the long way round and the storm takes you
// back and lays the heaps back (filled seams stay filled, so the next dash is shorter: the big heap alone carries
// two heaps' worth on). Proved with the ?play= walker (the dash running, nobody caught; walking it, caught at
// the very end; caught halfway, then the shorter dash). No dead ends: the storm, the wind post and Z on the stone.
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_DRIFT_CUT = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_drift_cut',
  // The room's name, for the Room Editor.
  name: 'THE DRIFT CUT',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_waste',
  weather: 'ash_storm',
  ashStorm: { every: 13, lasts: 6, drive: true },
  // Fights here have their own backdrop (src/battle/ashBackdrops.js `ashroad_road`). (draft)
  battleArea: 'ashroad_road',
  vesWell: true,

  tiles: [
    '######################################',
    '####WW##############WWW############WW#',
    '###W,.WWWWW#########...########WWWW,.#',
    '#WW.......,#########...########...BB.#',
    '#.......,,.WWW######...WW###WW#..bBB.#',
    '#..T..........WWWWWW.,...WWW..W.....,#',
    '#.,.....,...,.*.O.*.......**.O.......#',
    'W.............*...*.,.....**.........W',
    '::::::::::::::*:::*:::::::**::::::::::',
    '::::::::::::::*:::*::O::::**::::::::::',
    '#.............*...*.....,.**..,......#',
    '#..,...T..O.O,*.,.*.....O.**........O#',
    '#...O..,..#####..##..######...#.,T...#',
    '#.........#####################......#',
    '###......#########################...#',
    '####.#############################,.##',
    '######################################',
    '######################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 8 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'ash_waystation', spawn: { x: 28, y: 7 } },
    { x: 37, y: 8, w: 1, h: 2, to: 'ash_town_gate', spawn: { x: 1, y: 10 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) banter_chimney_smoke is now an optional look: Z on the crow by the shelf (36,4), below.
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    { sprite: 'ar_drift_mid', x: 11, y: 8, heap: 2, text: 'heap' },
    { sprite: 'ar_drift', x: 21, y: 3, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 9, y: 4, heap: 1, text: 'heap' },
    { sprite: 'push_rock', x: 9, y: 12, text: 'cut_stone', rock: true },
    // (draft, 30 Nov 2026) The cut's two cairns: the only still air in a storm (ashRoad.js `drive`).
    { sprite: 'ar_cairn', x: 8, y: 11, text: 'cairn', marker: true },
    { sprite: 'ar_cairn', x: 8, y: 4, text: 'cairn', marker: true },
    { sprite: 'ar_cairn', x: 30, y: 10, text: 'cairn', marker: true },
    { sprite: 'ar_windpost', x: 3, y: 10, text: 'windpost', ashReset: true, animation: 'ar_windpost', speed: 0.35 },
    { sprite: 'gold_pouch', x: 35, y: 3, text: 'ash_pouch', gold: 225, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    { sprite: 'ar_signpost', x: 5, y: 6, text: 'cut_toll' },
    { sprite: 'al_chair', x: 3, y: 13, text: 'cut_chair' },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak in the north-west, a crow on a snag past the cracks, a fallen trunk in the south-west
    // bay and a burning log in the corner, green in the grey.
    { sprite: 'cl6_crow_snag', x: 8, y: 3, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'cl6_fallen_trunk', x: 5, y: 14, decor: true },
    { sprite: 'cl6_ember_log', x: 1, y: 13, animation: 'cl6_ember_log', speed: 0.3, glow: [{ dy: -6, bloom: 12, strength: 0.5, flicker: 0.8, color: '255, 128, 48' }, { dy: -2, pool: 40, strength: 0.4, flicker: 0.6, color: '255, 128, 48' }], decor: true },
    { sprite: 'cl6_crow', x: 30, y: 7, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    // (draft, 27 Nov 2026) Optional: a crow at the end of the shelf, looking east. Z plays banter_chimney_smoke
    // (Bramble hops to see what it's looking at: smoke, going straight up). The crow flies off, and stays gone.
    { sprite: 'cl6_crow', x: 36, y: 4, animation: 'cl6_crow', speed: 0.3, cast: 'cut_crow', text: 'ash_shelf', notice: true, playScene: 'banter_chimney_smoke', until: 'banter_chimney_smoke' },
    { sprite: 'cl6_tuft', x: 33, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 2, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fern', x: 35, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_crow_snag', x: 28, y: 5, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'cl6_tuft_b', x: 4, y: 3, walkable: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 31, y: 10, walkable: true, flat: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "*": 'crack', "#": 'ash_rock', W: 'ash_rock', O: 'ash_boulder', T: 'burnt_tree', b: 'ash_shelf', B: 'ash_shelf' },

  // A soot gull and a milestone together in the east hollow (x 31-36, rows 10-14), south of
  // the road and clear of the shelf. No cutscenes in this room.
  npcs: [
    { enemy: 'soot_gull', x: 33, y: 11, patrol: [31, 35], behaviour: 'wander' },
    { enemy: 'milestone', x: 34, y: 13, patrol: [32, 36], behaviour: 'patrol' },
    // (draft) A peatstack and a cinder adder together in the west end (x 4-8, row 10, clear of the stone's way up at x 9),
    // south of the road; the wind post (3,10) is near.
    // (30 Nov 2026) Moved down to row 13 (x 2-6), off the west cairn's lee.
    { enemy: 'peatstack', x: 4, y: 13, patrol: [2, 6], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the cinder adder in the west end is gone.
  ],
};
