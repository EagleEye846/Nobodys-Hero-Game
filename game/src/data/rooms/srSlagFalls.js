// THE SLAG FALLS: a cliff, and along its foot a ledge two strides wide, and below the ledge the slag. Over the
// lip of the cliff the slag comes down in glowing curtains straight onto the ledge and on over the edge.
// Walk behind the falls: five curtains two strides apart (draft, 29 Nov 2026: was three). Four come and go on their
// own, each on its own beat (go when one stops); the middle one never stops, so face it and press Z and Ves cools
// its lip for a moment. Behind the middle fall, a niche in
// the rock with a purse. TIMING AND COOL IT (twist). Nobody to fight on the ledge.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_SLAG_FALLS = {
  id: 'sr_slag_falls',
  name: "THE SLAG FALLS",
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
    '##################################',
    '##################################',
    '##################################',
    '########WWWW######WWWW############',
    '####WWWW....WWWWWW....WWWWWWW#####',
    '###W....########.##########...WW##',
    'WWW..W..WWWWWWWW.WWWWWWWWWW....W##',
    '..................................',
    '..................................',
    '##...,..~~~~~~~~~~~~~~~~~~~~~..,.#',
    '##......~~~~~~~~~~~~~~~~~~~~~~...#',
    '###....~~~~~~~~~~~~~~~~~~~~~~~~.##',
    '####W~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '#####~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '####~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '#####~~~~~~~~~~~~~~~~~~~~~~~~~~###',
    '##################################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'sr_scale_ride', spawn: { x: 38, y: 22 } },
    { x: 33, y: 8, w: 1, h: 2, to: 'sr_toad_flats', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // (draft, 30 Nov 2026) Ferris, away at the east end past the last curtain, steaming (src/data/scenes/ch6Moments.js).
    { x: 2, y: 8, w: 1, h: 3, scene: 'smoking_again', until: ['ferris_sits_for_his_statue', 'tatter_takes_the_ember', 'dragon_wakes'] },
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // Three curtains of slag falling from the lip above onto the ledge (slagRivers.js `drip`): the first and the
    // last come and go on their own; the middle one never stops, so Ves must cool its lip.
    { sprite: 'sr_drip', x: 10, y: 8, walkable: true, flat: true, drip: { id: 'd1', cycle: [2.0, 2.0] }, text: 'drip' },
    { sprite: 'sr_drip', x: 10, y: 9, walkable: true, flat: true, drip: { id: 'd1', cycle: [2.0, 2.0] }, text: 'drip' },
    // (29 Nov 2026) Five curtains now, close together: a run in rhythm. Between each pair, two tiles of dry ledge.
    { sprite: 'sr_drip', x: 13, y: 8, walkable: true, flat: true, drip: { id: 'd1b', cycle: [1.4, 1.8], phase: 0.6 }, text: 'drip' },
    { sprite: 'sr_drip', x: 13, y: 9, walkable: true, flat: true, drip: { id: 'd1b', cycle: [1.4, 1.8], phase: 0.6 }, text: 'drip' },
    { sprite: 'sr_drip', x: 16, y: 8, walkable: true, flat: true, drip: { id: 'd2', hold: 2.6 }, text: 'drip' },
    { sprite: 'sr_drip', x: 16, y: 9, walkable: true, flat: true, drip: { id: 'd2', hold: 2.6 }, text: 'drip' },
    { sprite: 'sr_drip', x: 19, y: 8, walkable: true, flat: true, drip: { id: 'd2b', cycle: [2.2, 1.4], phase: 2.0 }, text: 'drip' },
    { sprite: 'sr_drip', x: 19, y: 9, walkable: true, flat: true, drip: { id: 'd2b', cycle: [2.2, 1.4], phase: 2.0 }, text: 'drip' },
    { sprite: 'sr_drip', x: 22, y: 8, walkable: true, flat: true, drip: { id: 'd3', cycle: [1.6, 2.4], phase: 1.3 }, text: 'drip' },
    { sprite: 'sr_drip', x: 22, y: 9, walkable: true, flat: true, drip: { id: 'd3', cycle: [1.6, 2.4], phase: 1.3 }, text: 'drip' },
    { sprite: 'gold_pouch', x: 16, y: 6, text: 'falls_niche_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'lc_glow', x: 12, y: 13, walkable: true, flat: true, glow: [{ dy: -4, pool: 150, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 20, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 150, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 28, y: 13, walkable: true, flat: true, glow: [{ dy: -4, pool: 130, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 16, y: 9, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.35, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'el_scale_standing', x: 30, y: 6, text: 'falls_scale' },
    { sprite: 'cl6_fireweed', x: 3, y: 10, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 4, y: 6, decor: true },
    { sprite: 'cl6_fireweed_b', x: 30, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 27, y: 6, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 4 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'sr_pots', x: 5, y: 8, decor: true },
    { sprite: 'cl6_fireweed_b', x: 28, y: 9, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 29, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 21, y: 9, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [

  ],
};
