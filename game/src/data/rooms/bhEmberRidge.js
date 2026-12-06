// THE EMBER RIDGE: a long bare ridge with a drop on either side, and at its far end a shed skin caught
// across the only way down. Fire is the only thing that will move it, and the one live heap is at the
// near end, a whole ridge away. An ember lasts 7 tiles here (the wind on the ridge), so it goes by
// relay: warm it at the cracks along the edge (x 9, 20, 31) and light the three old fire-baskets (x 14,
// 26, 36) to warm it at as you go. The first basket has a heap of ash blown onto it: Ves gusts it off
// first (north, onto the rock; east works too). A wind post by the start puts the ash back. Without
// any one basket the ember goes out before the next warm place (embers.js). A tinderwolf at the start.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_EMBER_RIDGE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_ember_ridge',
  // The room's name, for the Room Editor.
  name: "THE EMBER RIDGE",
  // Drawn and lit as the Ash Road (heaps, embers, weather and fights all work here), with the ember
  // lands' look (`tileLook: 'ember'`) and its own title card (THE BREATHING HILLS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'hills',
  tileLook: 'ember',
  // The hills have almost no music: the breath is the beat, and "In, and Out" (breathingHillsTheme.js, draft)
  // sits very quietly under it.
  music: 'breathingHills',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.18, haze: 0.5, gusts: 0.3, embers: 1.2, warm: 1.2, fall: 0.5 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  lamplight: { tint: '60, 22, 12' },
  // The land breathes out every so often (src/overworld/breathingHills.js). Nothing hangs on it.
  // (draft, 4 Dec 2026) Quicker than the rooms before: it's waking.
  breathing: { every: 12, phase: 3, strength: 1 },
  embers: { reach: 7 },

  tiles: [
    '////////////////////////////////////////////',
    '////////////////////////////////////////////',
    '/#////////#/#////////###//////#/#////###/W##',
    '#W##W/W//WWWW#W////WWWWW/#WW/#WWWWWW/WWWWW##',
    '#.WW.W.WW....W./WWW.....WW..WW......W....W##',
    '#........*.....W.........................W##',
    '#...................*...,................W##',
    '#...........,......................,.....W##',
    '............................................',
    '................,...........................',
    '#....,....................W.WW.*.........W##',
    '#.......W...W.WW..W.WW...W/W//WWW...W....W##',
    '#WWWWWWW/WWW/W//WW/W//WWW////////WWW/WWWWW##',
    '/////////////////////////////////////////W##',
    '////////////////////////////////////////////',
    '////////////////////////////////////////////',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'bh_drove_road', spawn: { x: 40, y: 8 } },
    { x: 43, y: 8, w: 1, h: 2, to: 'bh_the_tor', spawn: { x: 1, y: 17 } },
  ],

  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    { sprite: 'el_smoulder', x: 2, y: 6, text: 'smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    { sprite: 'ar_windpost', x: 3, y: 9, text: 'windpost', ashReset: true, animation: 'ar_windpost', speed: 0.35 },
    // The fire-baskets along the ridge (the first under a heap).
    { sprite: 'bh_fire_basket', x: 14, y: 7, brazier: true, text: 'fire_basket' },
    { sprite: 'ar_drift', x: 14, y: 7, heap: 1, text: 'heap' },
    { sprite: 'bh_fire_basket', x: 26, y: 8, brazier: true, text: 'fire_basket' },
    { sprite: 'bh_fire_basket', x: 36, y: 6, brazier: true, text: 'fire_basket' },
    // The skin across the way down.
    { sprite: 'el_skin', x: 41, y: 8, burns: 'ridge_skin', text: 'ridge_skin', scorch: 'el_skin_ash' },
    { sprite: 'el_skin_b', x: 41, y: 9, burns: 'ridge_skin', text: 'ridge_skin', scorch: 'el_skin_ash' },
    { sprite: 'cl6_basalt_stubs', x: 22, y: 9, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'el_skin', x: 6, y: 4, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 30, y: 4, decor: true },
    { sprite: 'cl6_fireweed_b', x: 23, y: 11, walkable: true, decor: true },
    { sprite: 'el_glass', x: 24, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 33, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'el_claw_marks', x: 27, y: 5, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    // At the near end, off the line the ember goes (rows 5-8).
    { enemy: 'tinderwolf', x: 5, y: 10, patrol: [2, 8], behaviour: 'patrol' },
  ],
};
