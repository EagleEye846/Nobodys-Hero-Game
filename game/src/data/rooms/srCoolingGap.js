// THE COOLING GAP: three narrow channels of slag cut across the way like the strings of a net, a fourth across
// the top. Too wide to jump, too narrow for a floe. The footbridge over the middle one is burnt to its two
// stumps. Face a channel and press Z: Ves gusts it, the top crusts over grey, and it's ground for a few
// seconds before it glows again. COOL IT TEACH (one channel, then two wide, then three). The fourth, the
// top one, cools to a pocket with a purse in it. Slagheaps on the west bank and the middle island.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_COOLING_GAP = {
  id: 'sr_cooling_gap',
  name: "THE COOLING GAP",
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
    '########~#####~~######~~~#######',
    '######WW~WWWWW~~WWWWWW~~~WWWW###',
    '###WW...~.....~~....OW~~~....W##',
    '##......~..,..~~.....W~~~..,...#',
    '##..,...~.....~~~~~~~~~~~......#',
    '##......~.....~~.....~~~.......#',
    '##......~..,..~~.....~~~...,...#',
    '##......~.....~~..,..~~~.......#',
    '........~.....~~.....~~~........',
    '........~.....~~.....~~~........',
    '##......~.....~~.....~~~.......#',
    '##..,...~.....~~..,..~~~.......#',
    '##......~..,..~~.....~~~...,...#',
    '###.....~.....~~.....~~~......##',
    '###W....~.....~~.....~~~.....W##',
    '#####WWW~WWWWW~~WWWWW~~~WWWWW###',
    '########~#####~~#####~~~########',
    '########~#####~~#####~~~########',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'sr_crust_floes', spawn: { x: 36, y: 8 } },
    { x: 31, y: 8, w: 1, h: 2, to: 'sr_scale_ride', spawn: { x: 1, y: 4 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_cooling_gap` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // The seams: the narrow places Ves can cool across (slagRivers.js).
    { sprite: 'sr_seam', x: 8, y: 8, flat: true, walkable: true, cool: { id: 'a' }, text: 'seam' },
    { sprite: 'sr_seam', x: 8, y: 9, flat: true, walkable: true, cool: { id: 'a' }, text: 'seam' },
    { sprite: 'sr_seam', x: 14, y: 8, flat: true, walkable: true, cool: { id: 'b' }, text: 'seam' },
    { sprite: 'sr_seam', x: 15, y: 8, flat: true, walkable: true, cool: { id: 'b' }, text: 'seam' },
    { sprite: 'sr_seam', x: 14, y: 9, flat: true, walkable: true, cool: { id: 'b' }, text: 'seam' },
    { sprite: 'sr_seam', x: 15, y: 9, flat: true, walkable: true, cool: { id: 'b' }, text: 'seam' },
    { sprite: 'sr_seam', x: 21, y: 8, flat: true, walkable: true, cool: { id: 'c', hold: 5.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 22, y: 8, flat: true, walkable: true, cool: { id: 'c', hold: 5.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 23, y: 8, flat: true, walkable: true, cool: { id: 'c', hold: 5.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 21, y: 9, flat: true, walkable: true, cool: { id: 'c', hold: 5.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 22, y: 9, flat: true, walkable: true, cool: { id: 'c', hold: 5.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 23, y: 9, flat: true, walkable: true, cool: { id: 'c', hold: 5.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 18, y: 4, flat: true, walkable: true, cool: { id: 'd', hold: 4 }, text: 'seam' },
    // The old footbridge over the middle channel, burnt down to its two stumps.
    // (draft, 27 Nov 2026) Z on it plays `the_cooling_gap` the first time; after that, its own words.
    { sprite: 'sr_stump', x: 13, y: 7, text: 'footbridge_stump', after: 'the_cooling_gap' },
    { sprite: 'sr_stump', x: 13, y: 7, text: 'footbridge_stump', notice: true, playScene: 'the_cooling_gap', until: 'the_cooling_gap' },
    { sprite: 'sr_stump_b', x: 16, y: 7, text: 'footbridge_stump' },
    { sprite: 'gold_pouch', x: 18, y: 2, text: 'pocket_pouch', gold: 140, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'lc_glow', x: 8, y: 12, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 14, y: 3, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 22, y: 13, walkable: true, flat: true, glow: [{ dy: -4, pool: 110, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 19, y: 4, walkable: true, flat: true, glow: [{ dy: -4, pool: 80, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'cl6_fireweed', x: 4, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 27, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 11, y: 3, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 28, y: 13, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'sr_pots', x: 28, y: 2, decor: true },
    { sprite: 'sr_stump_b', x: 5, y: 2, decor: true },
    { sprite: 'cl6_fireweed_b', x: 11, y: 11, walkable: true, decor: true },
    { sprite: 'el_glass', x: 10, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 27, y: 7, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'slagheap', x: 4, y: 12, patrol: [2, 6], behaviour: 'patrol' },
    { enemy: 'slagheap', x: 18, y: 12, patrol: [16, 19], behaviour: 'patrol' },
  ],
};
