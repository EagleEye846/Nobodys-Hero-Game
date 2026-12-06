// THE RED STEPS: three terraces of black rock stepping down south-east from Pim's hollow, the old road
// zig-zagging through the gaps in their lips, and at the bottom, filling the whole south of the room, the
// first slag river: slow, glowing, crusted grey in plates that drift and crack. `the_red_rivers` as you come in.
// No puzzle. A cinder adder on the middle terrace, off the road's line. A purse in the east corner.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_RED_STEPS = {
  id: 'sr_red_steps',
  name: "THE RED STEPS",
  area: 'ashroad',
  titleArea: 'slag',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the Slag Rivers have no song of their own yet (the plan wants hand drums and a
  // ticking heat; see notes/docs/ch6-slag-build-2026-11-24.md).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.15, haze: 0.5, gusts: 0.3, embers: 2.6, warm: 1.8, fall: 0.6 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '96, 32, 12' },

  tiles: [
    '####################################',
    '##########WWWWWWWWWW################',
    '#####WWWWW..........WWWWWWW#########',
    '..:::::::::::::::.......,..W########',
    '......,......,.....:::::....W#######',
    '##WWWWWWWWWWWWWW..WW:::WWWWWW#######',
    '###..........,....:::.........W#####',
    '###..::::::::::::::::.....,....W####',
    '###.::.....,..............O....W####',
    '####WWWWWW:::WWWWWWWWWWWWWWWWW..W###',
    '####......:::..........,.......:.###',
    '###...,...:::::::::::::::::::::..###',
    '###.....~~~~~.........,.......::..##',
    '##.....~~~~~~~~~..............::....',
    '##....~~~~~~~~~~~~~~~.........:::...',
    '##...~~~~~~~~~~~~~~~~~~~~......::..#',
    '###..~~~~~~~~~~~~~~~~~~~~~~~~.....##',
    '####W~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '#####~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '####################################',
  ],

  playerStart: { x: 1, y: 3 },

  doors: [
    { x: 0, y: 3, w: 1, h: 2, to: 'el_pims_hollow', spawn: { x: 26, y: 8 } },
    { x: 35, y: 13, w: 1, h: 2, to: 'sr_crust_floes', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
    { x: 3, y: 3, w: 1, h: 2, scene: 'the_red_rivers' },
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // The view: the first slag river, filling the bottom of the room. Its glow comes up the terraces.
    { sprite: 'lc_glow', x: 10, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 150, strength: 0.45, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 20, y: 16, walkable: true, flat: true, glow: [{ dy: -4, pool: 150, strength: 0.45, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 29, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'el_scale', x: 21, y: 7, text: 'steps_scale' },
    { sprite: 'sr_stump', x: 9, y: 11, text: 'steps_post' },
    { sprite: 'sr_tin_sign', x: 24, y: 10, text: 'steps_sign' },
    { sprite: 'gold_pouch', x: 32, y: 10, text: 'steps_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 6, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 28, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 13, y: 13, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 3, y: 10, decor: true },
    { sprite: 'cl6_fireweed', x: 33, y: 14, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_obsidian', x: 29, y: 10, decor: true },
    { sprite: 'sr_pots_b', x: 21, y: 3, decor: true },
    { sprite: 'cl6_fireweed_b', x: 9, y: 7, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 8, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 26, y: 4, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'cinder_adder', x: 16, y: 10, patrol: [14, 22], behaviour: 'patrol' },
  ],
};
