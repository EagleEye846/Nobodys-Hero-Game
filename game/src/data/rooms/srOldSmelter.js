// THE OLD SMELTER: the green land's ironworks, before. A ruined furnace house stands on a rise of black ground,
// three broken walls round the furnace's great stone mouth (the landmark), its heaps of slag round it, the old
// road running past in front. The smelter's tin sign has rusted through, but the painting shows where the rust
// hasn't got: a green hill, a wheel, a sky (then and now, light). And along the way, low stones with little
// chalk arrows on them at a child's height, THIS WAY, and a smiley at the end: the youngest of the six came
// through here (`the_chalk_arrows`). PUZZLE-FREE. A slagheap in the north-east, off the road.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_OLD_SMELTER = {
  id: 'sr_old_smelter',
  name: "THE OLD SMELTER",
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
    '##################################',
    '########WWWWWWWWWWWWWWWWW#########',
    '#####WWW.........,.......WWWW#####',
    '####W....,..RR........,......W####',
    '###W.......RO.............O...W###',
    '###......,..............,......W##',
    '###.............................##',
    '##.....,.....................,...#',
    '##...............................#',
    '##.....,...........,.............#',
    '#...............................,#',
    '..................................',
    '..........,.......................',
    '#.....::::::::::::::::::::::::....',
    '##....,..............,..........##',
    '###~~~...........................#',
    '##~~~~~~......,......~~~~~.......#',
    '#~~~~~~~~~..........~~~~~~~~~~..##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~###',
    '##################################',
  ],

  playerStart: { x: 1, y: 11 },

  doors: [
    { x: 0, y: 11, w: 1, h: 2, to: 'sr_toad_flats', spawn: { x: 34, y: 10 } },
    { x: 33, y: 11, w: 1, h: 3, to: 'sr_floe_maze', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) A whole band across the way in (rows 4-14), so it can't be walked round.
    { x: 4, y: 4, w: 1, h: 11, scene: 'the_chalk_arrows' },
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_boy_pile', x: 20, y: 7, text: 'boy_pile' },
    // The smelter: three broken walls round the furnace's great stone mouth, a tongue of old slag frozen running out.
    { sprite: 'sr_smelter', x: 15, y: 7, text: 'smelter' },
    { sprite: 'sr_tin_sign', x: 11, y: 9, text: 'smelter_sign', notice: true },
    // Slag heaps round it, the works' leavings.
    { sprite: 'kw_saggars', x: 6, y: 5, text: 'smelter_heap' },
    { sprite: 'kw_brick_stack', x: 24, y: 6, text: 'smelter_bricks' },
    // The child's trail: small chalk arrows on low stones at the side of the way, at a child's height, pointing
    // east. THIS WAY, and a smiley at the end. (The six heroes' marks: hers, the freshest.)
    { sprite: 'sr_chalk_arrow', x: 5, y: 12, text: 'chalk_arrow' },
    { sprite: 'sr_chalk_arrow', x: 12, y: 14, text: 'chalk_arrow' },
    { sprite: 'sr_chalk_words', x: 19, y: 12, text: 'chalk_words' },
    { sprite: 'sr_chalk_arrow', x: 26, y: 14, text: 'chalk_arrow' },
    { sprite: 'sr_chalk_smiley', x: 31, y: 10, text: 'chalk_smiley' },
    { sprite: 'lc_glow', x: 6, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 130, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 25, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 130, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 19, y: 9, walkable: true, flat: true, glow: [{ dy: -4, pool: 70, strength: 0.3, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'gold_pouch', x: 28, y: 4, text: 'smelter_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 8, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 29, y: 8, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 4, y: 3, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 30, y: 15, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 9 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 17, y: 2, decor: true },
    { sprite: 'sr_pots_b', x: 8, y: 2, decor: true },
    { sprite: 'sr_pots', x: 22, y: 2, decor: true },
    { sprite: 'cl6_fireweed_b', x: 9, y: 15, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 8, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 13, y: 17, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 14, y: 17, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed', x: 27, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 27, y: 11, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'slagheap', x: 27, y: 3, patrol: [25, 29], behaviour: 'patrol' },
  ],
};
