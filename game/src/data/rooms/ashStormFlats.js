// THE OPEN FLATS: a wide flat of ash with nothing to break the wind, and the ASH STORMS (ashRoad.js,
// `ashStorm`): every 22 seconds the wind gets up and for a few seconds you can see only a little way round
// you; the road's cairns, each with its red rag, still show through it. When a storm clears, every heap
// that has been blown is laid again where it lay (a seam once smothered stays so).
// (Reworked 29 Nov 2026, draft.) A seam crosses the whole flat (x 15): blow the road's heap (12,9) into it
// (that one stays done). Further on, the only way between the two smouldering fields is a single pass
// (30,9) with a heap in it, and past the fields a DOUBLE seam (x 38-39) needs two heaps' worth at once.
// The second heap is up in the corner by the seam (37,4): blown down, it stops on the road against a
// boulder (37,10). So, all between one storm and the next: blow the pass clear (it lands at 36,9), blow the
// corner heap down beside it, and blow the two together into the double seam. Too slow, and the storm
// lays both heaps back (the pass shut again: blow it from either side). Proved: 4 gusts, the last three
// inside one calm; the storm itself is the reset (no dead ends with storms on). A milestone in the
// south-east, a soot gull in the north-west.
// (draft, 30 Nov 2026, Patrick: "too easy") CAUGHT IN THE OPEN (ashRoad.js `drive`): storms every 14 seconds
// now, and at a storm's thickest anyone out of a cairn's lee is knocked flat, driven back to the last cairn they
// sheltered at, and hurt. The cairn that stood by the double seam (35,11) has fallen: past the pass the nearest
// lee is back at 26,8 or on beyond the seam (41,8). So: shelter at 26,8, and the moment the storm thins (it lays
// the heaps back as it goes) run the chain: blow the pass, up to the corner, blow it down, back to the road, blow
// the pair through, and into the lee at 41,8 before the next storm's peak (about 12 seconds, running it's 6).
// Dawdle at the corner and the storm catches you out there: back to 26,8, the heaps laid back, start again.
// Proved with the ?play= walker: walking the chain makes it (no one driven); stopping at the corner to wait
// gets you driven back, and a fresh try from 26,8 works (notes/docs/chapter-6-playthrough.txt).
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_STORM_FLATS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_storm_flats',
  // The room's name, for the Room Editor.
  name: 'THE OPEN FLATS',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_waste',
  weather: 'ash_storm',
  // Fights here have their own backdrop (src/battle/ashBackdrops.js `ashroad_flats`). (draft)
  battleArea: 'ashroad_flats',
  vesWell: true,
  ashStorm: { every: 12, lasts: 6, drive: true },

  tiles: [
    '##############################################',
    '######WWW#WWW################WWWWW#W##########',
    '#####W...#.,.WWWWWW##WWWWWWWW.*.,.WR#WWWWWWWW#',
    '###WW....W...***...WW...,..**.***.....**.....#',
    '#W#,..T..,,..***......O...*******...,.**,..,.#',
    '#OW.,....,..,***...........******.....**T....#',
    '#..,....T......*..........*****.....,,**....W#',
    '#.,....,.......*....,.....*****.......**,.O..#',
    'W,.............*...,..........*.......**....,W',
    ':::::::::::::::*::::::::::::::::::::::**::::::',
    ':::::::::::::::*::::::::::::::*::::::O**::::::',
    '##.............*.,.,.....,....***.....**.,.WO#',
    '##..........,..***..........*.*****...**...OO#',
    '#W...O.........***..........*******.,T**....,#',
    '#..,,,.........***..........*******..,**.....#',
    '#,........,T...*........O...*****.....**.....#',
    '#........O.....*...#O#R,.....***......R#O#...#',
    '################################.....#########',
    '##############################################',
    '##############################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 9 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'ash_orchard', spawn: { x: 38, y: 9 } },
    { x: 45, y: 9, w: 1, h: 2, to: 'ash_waystation', spawn: { x: 1, y: 7 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (27 Nov 2026) banter_storm_coat is now an optional look: Z on the scarecrow (7,12), below.
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    { sprite: 'ar_drift', x: 12, y: 9, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 30, y: 9, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 37, y: 4, heap: 1, text: 'heap' },
    { sprite: 'ar_cairn', x: 5, y: 8, text: 'cairn', marker: true },
    { sprite: 'ar_cairn', x: 10, y: 11, text: 'cairn', marker: true },
    { sprite: 'ar_cairn', x: 20, y: 11, text: 'cairn', marker: true },
    { sprite: 'ar_cairn', x: 26, y: 8, text: 'cairn', marker: true },
    { sprite: 'ar_cairn', x: 41, y: 8, text: 'cairn', marker: true },
    { sprite: 'gold_pouch', x: 43, y: 4, text: 'ash_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    { sprite: 'al_scarecrow', x: 7, y: 12, text: 'scarecrow', after: 'banter_storm_coat' },
    // (draft, 27 Nov 2026) Optional: Z on the scarecrow plays banter_storm_coat (Bramble, still hanging on to
    // Ves's coat, says he'll go in front next time; goes in front of the scarecrow; comes back). Then it reads as usual.
    { sprite: 'al_scarecrow', x: 7, y: 12, text: 'scarecrow', notice: true, playScene: 'banter_storm_coat', until: 'banter_storm_coat' },
    { sprite: 'ar_milestone', x: 23, y: 12, text: 'milestone_joke' },
    { sprite: 'al_cairn_rag', x: 3, y: 15, text: 'rag_flats', gives: 'ash_rag_5', react: true, taken: { sprite: 'al_cairn_bare', text: 'rag_cairn_bare' } },
    { sprite: 'al_wheel_sunk', x: 3, y: 5, text: 'wheel_sunk', walkable: true },
    { sprite: 'old_pack', x: 35, y: 17, text: 'storm_pack', gives: 'kept_bun', taken: { text: 'storm_pack_empty' } },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_stump_shoot', x: 19, y: 5, decor: true },
    { sprite: 'cl6_post', x: 6, y: 15, decor: true },
    { sprite: 'cl6_feathers', x: 33, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_boot', x: 24, y: 3, walkable: true, flat: true, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a great dead oak in the north-west nook, a crow on a snag over the far cracks, a fallen trunk in the
    // south-west and a burning log by the south way out, and green between.
    { sprite: 'cl6_great_snag', x: 22, y: 5, text: 'cl6_oak_storm' },
    { sprite: 'cl6_crow_snag', x: 32, y: 2, animation: 'cl6_crow_snag', speed: 0.45, decor: true },
    { sprite: 'cl6_fallen_trunk', x: 7, y: 16, decor: true },
    { sprite: 'cl6_ember_log', x: 27, y: 16, animation: 'cl6_ember_log', speed: 0.3, glow: [{ dy: -6, bloom: 12, strength: 0.5, flicker: 0.8, color: '255, 128, 48' }, { dy: -2, pool: 40, strength: 0.4, flicker: 0.6, color: '255, 128, 48' }], decor: true },
    { sprite: 'cl6_green_patch', x: 20, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 40, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 3, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 18, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_crow', x: 22, y: 13, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_green_patch_b', x: 40, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 9, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 41, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 8, y: 15, walkable: true, flat: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "*": 'crack', "#": 'ash_rock', W: 'ash_rock', O: 'ash_boulder', T: 'burnt_tree' },

  // A milestone in the south-east (x 40-43, row 14) and a soot gull in the north-west
  // (x 6-12, rows 3-5), off the road. No cutscenes in this room.
  npcs: [
    { enemy: 'milestone', x: 41, y: 14, patrol: [40, 43], behaviour: 'patrol' },
    { enemy: 'soot_gull', x: 9, y: 5, patrol: [7, 12], behaviour: 'wander' },
    // (draft) A cinder adder basking in the north-east (x 40-44, row 4), and a kindle beetle
    // in the south between the fields (x 18-24, row 14), both off the road.
    { enemy: 'cinder_adder', x: 41, y: 4, patrol: [40, 44], behaviour: 'wander' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the kindle beetle in the south is gone.
  ],
};
