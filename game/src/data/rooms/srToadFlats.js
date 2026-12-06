// THE TOAD FLATS: wide black flats sunk among the slag, islands of rock in the red joined by narrow necks of
// ground. The clinker toads live here, hopping from island to island. In the middle, on its own island, a lump
// of rock everybody thinks is a toad (the landmark). A FIGHT ROOM, no puzzle. In the north-east corner, under the
// cliff, a narrow seam of slag and a cave mouth above it, glazed shards along the bank leading to it: cool the
// seam and go up, to the first potters' kiln (the secret, sr_first_kiln).
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_TOAD_FLATS = {
  id: 'sr_toad_flats',
  name: "THE TOAD FLATS",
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
    '######WWWWWWWW#######WWWWWWWW#W.W###',
    '#####W........WWWWWWW........WW.W###',
    '####.....,.....~~~~~~.....,...W~W.##',
    '###...........~~~~~~~~........W~W..#',
    '###....~~~~....~~~~~~....~~~~......#',
    '##....~~~~~~~...~~~~...~~~~~~~...,.#',
    '##...~~~~~~~~~.......~~~~~~~~~~....#',
    '##..~~~~~...~~~..,..~~~~...~~~~....#',
    '#...~~~~.....~~~...~~~~.....~~~~...#',
    '....~~~~..O..............,..~~~~....',
    '....~~~~.....~~~...~~~~.....~~~~....',
    '#...~~~~~...~~~~...~~~~~...~~~~~...#',
    '##...~~~~~~~~~~.....~~~~~~~~~~~....#',
    '##....~~~~~~~~...,...~~~~~~~~~.....#',
    '###....~~~~~...........~~~~~......##',
    '###..,.......~~~~~~~........,.....##',
    '####W.......~~~~~~~~~...........W###',
    '######WWWWWW~~~~~~~~~WWWWWWWWWW#####',
    '############~~~~~~~~~###############',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'sr_slag_falls', spawn: { x: 32, y: 8 } },
    { x: 35, y: 10, w: 1, h: 2, to: 'sr_old_smelter', spawn: { x: 1, y: 11 } },
    // The cave mouth: the first potters' kiln (a secret).
    { x: 31, y: 1, w: 1, h: 1, to: 'sr_first_kiln', spawn: { x: 9, y: 12 } },
  ],

  cutscenes: [

  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // The toad rock on its island: everybody thinks it's a toad. It isn't.
    { sprite: 'sr_toad_rock', x: 9, y: 10, text: 'toad_rock' },
    // The way to the first potters' kiln (a secret): a narrow seam under the cliff in the north-east, a cave
    // mouth above it, and a trail of glazed shards along the bank to it, every colour.
    { sprite: 'sr_seam', x: 31, y: 3, flat: true, walkable: true, cool: { id: 'kiln', hold: 4.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 31, y: 4, flat: true, walkable: true, cool: { id: 'kiln', hold: 4.5 }, text: 'seam' },
    { sprite: 'kw_shards', x: 30, y: 6, text: 'glazed_shards', walkable: true, flat: true },
    { sprite: 'kw_shards_b', x: 32, y: 7, text: 'glazed_shards', walkable: true, flat: true },
    { sprite: 'kw_shards', x: 33, y: 5, text: 'glazed_shards', walkable: true, flat: true },
    { sprite: 'lc_glow', x: 10, y: 7, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 21, y: 9, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 30, y: 11, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 16, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 130, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'gold_pouch', x: 26, y: 9, text: 'flats_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 3, y: 14, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 18, y: 3, decor: true },
    { sprite: 'cl6_fireweed_b', x: 33, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 6, y: 3, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fireweed', x: 26, y: 3, walkable: true, decor: true },
    { sprite: 'el_glass', x: 25, y: 3, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 8, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 7, y: 16, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'clinker_toad', x: 18, y: 8, patrol: [17, 19], behaviour: 'patrol' },
    { enemy: 'clinker_toad', x: 26, y: 11, patrol: [24, 28], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the south toad is gone.
    { enemy: 'slagheap', x: 24, y: 16, patrol: [22, 28], behaviour: 'patrol' },
  ],
};
