// THE BLACK ORCHARD: rows of fruit trees, burnt black and still standing in their rows, the
// ash knee-deep between them. A cart left where it stopped. A rock shelf in the north-east corner you
// jump up onto (b, then B) for a purse. One green shoot, the only green for miles (24,13). PUZZLE-FREE.
// orchard_talk (Ves and Bramble about Corrie and "My turn.") is an optional look: Z on the crow
// (21,5) (27 Nov 2026). Two ashlings in the
// south-east, a soot gull in the north-west.
// (draft)
// Tile key (see src/overworld/ashTiles.js, ashroad):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   q  bare seabed sand
//   ~  a pool (solid)   *  a hot crack (solid until ash smothers it)   O  boulder   T  burnt tree
//   J  stump or post   R  burnt rubble   f  charred fence   X  old cobbles   b / B  rock step and shelf

export const ASH_ORCHARD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'ash_orchard',
  // The room's name, for the Room Editor.
  name: 'THE BLACK ORCHARD',
  // The region it's in (src/data/areas.js): the title card, the look and the battle background.
  area: 'ashroad',
  // "Footprints Fill In" (src/data/music/ashTheme.js), and the sounds of the place under it.
  music: 'ash',
  ambience: 'ash_waste',
  weather: 'ash',
  // Fights here have their own backdrop (src/battle/ashBackdrops.js `ashroad_orchard`). (draft)
  battleArea: 'ashroad_orchard',
  vesWell: true,

  tiles: [
    '########################################',
    '####WWWWWWWWW#########WWW#WWW#WWWWW#####',
    '##WW...O.,.,.WWWWWWWWW,,.W...W.....WWWW#',
    '##....,,,..,..,.,.,..,,...,.,......BB.R#',
    '#W....T.,......J..J,,.T...T...T.,.bbB.W#',
    '##....,,..,...,.....,.,..,,..,..,.....O#',
    '#W..,......,,,......,,,.,,..,.,......###',
    'W.....T,.,T,.,T.,,J..,,T..T.,..,.....WW#',
    ':::::::,.,..,.,,..............,........W',
    '::::::::::::::::::.,....,,..,,,.::::::::',
    '#......:::::::::::::::::::::::::::::::::',
    '#W..,.......,.,,,.::::::::::::::......O#',
    '##.....,,,T....T,.T..,,...T..,T.......##',
    '##O......,....,,,......W.,.,...,.....OW#',
    '##......,..,..#....O..,R##,.,...,..#...#',
    '####,.,J.,################.T..J,,#######',
    '#####.##################################',
    '########################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 8 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'ash_cinder_field', spawn: { x: 34, y: 8 } },
    { x: 39, y: 9, w: 1, h: 2, to: 'ash_storm_flats', spawn: { x: 1, y: 9 } },
    // (draft, 23 Nov 2026) Down the press house's cellar steps, once Bramble has dug the soft ash out of
    // the stair-head (5,15): the Cider Cellar (secret_orchard_cellar). Nobody in the party mentions it.
    { x: 5, y: 16, w: 1, h: 1, to: 'secret_orchard_cellar', spawn: { x: 3, y: 2 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  // (27 Nov 2026) None now: orchard_talk plays from the crow (21,5), below.
  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of this room's text file. Heaps of ash
  // (`heap`), the wind post (`ashReset`) and things `buried` under a heap: see src/overworld/ashRoad.js.
  textFile: 'interactions/ashroad.txt',
  props: [
    { sprite: 'ar_cart', x: 31, y: 6, text: 'orchard_cart' },
    { sprite: 'ar_shoot', x: 24, y: 13, text: 'orchard_shoot', flat: true, walkable: true },
    { sprite: 'gold_pouch', x: 36, y: 3, text: 'ash_pouch', gold: 180, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'ar_signpost', x: 36, y: 12, text: 'orchard_sign' },
    { sprite: 'ar_rubble', x: 3, y: 4, text: 'rubble' },
    { sprite: 'col_flower_violet', x: 38, y: 14, walkable: true, flat: true, gives: 'flower_violet', taken: { gone: true } },
    // The life pass (14 November 2026): signs of old life, things to look at, depth.
    { sprite: 'al_signboard', x: 2, y: 6, text: 'orchard_board' },
    { sprite: 'al_dinner_bell', x: 9, y: 3, text: 'orchard_bell' },
    { sprite: 'al_cairn_rag', x: 8, y: 12, text: 'rag_orchard', gives: 'ash_rag_4', react: true, taken: { sprite: 'al_cairn_bare', text: 'rag_cairn_bare' } },
    // (draft, 23 Nov 2026) A SECRET (notes/docs/secrets-ch6-2026-11-23.md). In the south-west corner, the footings
    // of the orchard's press house, burnt to knee height, and its cider-mill stone left on its edge. In the bank
    // behind them, the cellar steps going down into the dark (5,16), and soft ash slid into the stair-head (5,15),
    // breathing cold. Nothing to do about it on the way to Hearth; once Dibble has shown Bramble how (dig_lesson),
    // he digs it out and the steps lead down to the Cider Cellar. The hints are all in the world.
    { sprite: 'sx_press_stair', x: 5, y: 16, flat: true, walkable: true, text: 'press_stair' },
    { sprite: 'hd_soft_mound', x: 5, y: 15, dig: 'mound', text: 'press_mound', dugLook: 'sx_press_mound_dug', dugText: 'press_mound_dug', digText: 'press_mound_digging' },
    { sprite: 'al_wall_end', x: 2, y: 14, text: 'press_footings' },
    { sprite: 'al_wall_end', x: 7, y: 13, text: 'press_footings' },
    { sprite: 'sx_mill_stone', x: 4, y: 12, text: 'press_mill_stone' },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // the black orchard: a fungus-grown stump by the north wall, a fallen trunk in the south bay, crows in the
    // rows, and green coming back under the trees.
    { sprite: 'cl6_bracket_stump', x: 10, y: 2, text: 'cl6_fungus' },
    { sprite: 'cl6_fallen_trunk', x: 12, y: 14, decor: true },
    { sprite: 'cl6_green_patch', x: 5, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 24, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft', x: 11, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 34, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 3, y: 10, walkable: true, decor: true },
    // (draft, 27 Nov 2026) Optional: Z on the crow plays orchard_talk ("My turn.", which Bramble shows you, at
    // the crow). It goes, and stays gone. The text is only a fallback.
    { sprite: 'cl6_crow', x: 21, y: 5, animation: 'cl6_crow', speed: 0.3, cast: 'orchard_crow', text: 'orchard_tree', notice: true, playScene: 'orchard_talk', until: 'orchard_talk' },
    { sprite: 'cl6_crow', x: 30, y: 11, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { "#": 'ash_rock', W: 'ash_rock', O: 'ash_boulder', T: 'orchard_tree', J: 'orchard_stump', b: 'ash_shelf', B: 'ash_shelf' },

  // Two ashlings together in the south-east (x 27-33, rows 11-14) and a soot gull in the
  // north-west (x 5-11, rows 4-6). orchard_talk's walks stay by the crow (x 19-22, rows 5-6) and it flies
  // off north (x 21-22), between the gull and the peatstack.
  npcs: [
    { enemy: 'ashling', x: 29, y: 13, patrol: [27, 32], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: one ashling in the south-east now, not two.
    { enemy: 'soot_gull', x: 8, y: 5, patrol: [5, 11], behaviour: 'wander' },
    // (draft) A peatstack stumping about the north-east (x 29-34, row 5), under the shelf, far
    // from the crow (21,5).
    { enemy: 'peatstack', x: 32, y: 5, patrol: [29, 34], behaviour: 'patrol' },
  ],
};
