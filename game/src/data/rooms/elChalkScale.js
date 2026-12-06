// THE CHALK SCALE: a quiet hollow very near the cave, the smoke thick. A scale stands against the
// rock at the back, and on its face, in chalk, by the same hand as the drawing under the leaning slab
// at the last fire: a small figure in a cape, the five others faint behind her, and in front, a great
// dark scribble with a mouth. Her chalk lies at the foot, worn down to nothing. The last sign of the
// six. `the_chalk_scale`. No monsters, nothing to solve. The old way south-west is choked by a fall of
// rock (somewhere for later).
// (draft, 23 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_CHALK_SCALE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_chalk_scale',
  // The room's name, for the Room Editor.
  name: "THE CHALK SCALE",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.4, haze: 0.75, gusts: 0.35, embers: 1.2, warm: 1.1, fall: 0.6 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },

  tiles: [
    '################################',
    '################################',
    '################################',
    '#########WWWWWWWWWWWWWW#########',
    '#####WWWW..............WWW######',
    '####W.....................WW####',
    '###W....................,...WWWW',
    '#WW..........................:::',
    '#......................:::::::::',
    '#................::::::::::::.##',
    '##......,.....:::::::::......###',
    '#W.......,....:::............###',
    '#RR...........::.....,,......###',
    '#RR...........::.........#######',
    '########......::........########',
    '##############::.###############',
    '##############::################',
    '##############::################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 14, y: 16 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 14, y: 17, w: 2, h: 1, to: 'el_claw_stair', spawn: { x: 15, y: 1 } },
    { x: 31, y: 7, w: 1, h: 2, to: 'el_cave_mouth', spawn: { x: 1, y: 15 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // Up the road from the stair, the scale in sight.
    { x: 1, y: 11, w: 29, h: 1, scene: 'the_chalk_scale' },
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (draft, 4 Dec 2026) The last of the boy's piles, by the way on up to the cave, well away from the chalk scale:
    // three stones and nothing under them. (It belongs at the cave mouth itself; it can move there later.)
    { sprite: 'lc_boy_pile_bare', x: 25, y: 5, text: 'last_pile' },
    { sprite: 'el_chalk_scale', x: 14, y: 4, text: 'chalk_scale' },
    { sprite: 'el_chalk_nub', x: 17, y: 5, flat: true, walkable: true, text: 'chalk_nub' },
    { sprite: 'el_scale_b', x: 22, y: 11, text: 'scale' },
    { sprite: 'el_scale_standing_b', x: 4, y: 7, text: 'scale_standing' },
    { sprite: 'lc_glow', x: 30, y: 7, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.32, flicker: 0.14, color: '90, 190, 170' }] },
    { sprite: 'lc_glow', x: 15, y: 9, walkable: true, flat: true, glow: [{ dy: -4, pool: 80, strength: 0.16, flicker: 0.14, color: '255, 110, 40' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // black glass and basalt stubs in the south-west by the fallen rock, fireweed in the hollow.
    { sprite: 'cl6_obsidian', x: 4, y: 13, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 9, y: 14, decor: true },
    { sprite: 'cl6_fireweed', x: 20, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 12, y: 8, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 25, y: 8, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 7, y: 6, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', R: 'rockfall', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // None. It's quiet here.
  npcs: [

  ],
};
