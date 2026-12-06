// THE LADLE BRIDGE: a gorge of slag, and across it the old smelting chain with its ladles hanging off it by their
// bails, iron pots as big as baths (the landmark). THE FINALE: a floe from the west bank to the pier; from the
// pier, the grapple, ring to ring along the ladles' chain to the north bank; there, Bramble takes an ember from
// the heap, Ves cools the gap where the ladles tipped, and the ember lights the windlass furnace: the last
// ladles come up level, a bridge of them to the east bank and the way on. (The ladles' bridge is a chain bridge,
// slagRivers.js.) Back the other way: rope down from the top ring to the pier. A clinker toad on the pier.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_LADLE_BRIDGE = {
  id: 'sr_ladle_bridge',
  name: "THE LADLE BRIDGE",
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
  embers: { reach: 32 },
  // (4 Dec 2026) Ring to ring in order: a long swing can't fling straight up the column past the zigzag.
  climbRoute: true,
  floes: [{ id: 'pier', w: 2, h: 2, path: [[6, 16], [11, 16]], speed: 1.3, wait: 1.6, heat: 7.5 }],
  chains: [[17, 14, 19, 12], [19, 12, 22, 10], [22, 10, 19, 8], [19, 8, 21, 5], [5, 9, 13, 9], [13, 9, 19, 8], [22, 10, 28, 9], [28, 9, 36, 7]],
  // The last ladles wound up level by the windlass: a bridge of them to the east bank.
  chainBridges: [{ lever: 'ladles', tiles: [[31, 3], [32, 3], [33, 3], [34, 3], [35, 3], [36, 3], [37, 3], [31, 4], [32, 4], [33, 4], [34, 4], [35, 4], [36, 4], [37, 4]] }],

  tiles: [
    '########################################',
    '######WWWWWWWWWWWWWWWWWW##WWWWWW########',
    '#####W..................~~.....~~~~~~~.#',
    '#####...,...............~~.....~~~~~~~..',
    '#####..........,........~~.....~~~~~~~..',
    '#####...................~~.....~~~~~~~.#',
    '####~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~###',
    '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~###',
    '###~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~###',
    '####~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '####~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '#####~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#####',
    '#####W~~~~~~~...................W#######',
    '######~~~~~~~.......,...........W#######',
    '......~~~~~~~...................########',
    '......~~~~~~~.........,.........########',
    '#.....~~~~~~~...................########',
    '##.,..~~~~~~~..................#########',
    '###...~~~~~~~WWWWWWWWWWWWWWWWWW#########',
    '####WW~~~~~~~###########################',
    '########################################',
    '########################################',
  ],

  playerStart: { x: 1, y: 16 },

  doors: [
    { x: 0, y: 16, w: 1, h: 2, to: 'sr_the_kettle', spawn: { x: 32, y: 4 } },
    { x: 39, y: 3, w: 1, h: 2, to: 'sr_hot_road', spawn: { x: 1, y: 13 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_ladle_bridge` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // THE GRAPPLE: the old smelting chain across the gorge, its ladles hanging off it by their bails. Swing ring
    // to ring with the rope (climbing.js), from the pier to the north bank; or rope down from the top ring.
    { sprite: 'swing_ring', x: 19, y: 12 },
    { sprite: 'swing_ring', x: 22, y: 10 },
    { sprite: 'swing_ring', x: 19, y: 8 },
    { sprite: 'grapple_ring', x: 19, y: 5, grapple: true },
    { sprite: 'sr_ladle', x: 22, y: 11, walkable: true, decor: true },
    { sprite: 'sr_ladle', x: 19, y: 9, walkable: true, decor: true },
    { sprite: 'sr_ladle', x: 13, y: 9, walkable: true, decor: true },
    { sprite: 'sr_ladle', x: 28, y: 9, walkable: true, decor: true },
    // (draft, 27 Nov 2026) Z on it plays `the_ladle_bridge` the first time; after that, its own words.
    { sprite: 'sr_chain_post', x: 17, y: 14, text: 'ladle_post', after: 'the_ladle_bridge' },
    { sprite: 'sr_chain_post', x: 17, y: 14, text: 'ladle_post', notice: true, playScene: 'the_ladle_bridge', until: 'the_ladle_bridge' },
    { sprite: 'sr_chain_post', x: 21, y: 5, text: 'ladle_post' },
    // The north bank: a smouldering heap (the ember), a gap of slag where the ladles tipped (cool it), and the
    // windlass furnace that winds the last ladles up level (a brazier: embers.js; its switch lets the bridge down).
    { sprite: 'el_smoulder', x: 8, y: 3, text: 'ladle_smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    { sprite: 'sr_seam', x: 24, y: 3, flat: true, walkable: true, cool: { id: 'tip', hold: 6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 25, y: 3, flat: true, walkable: true, cool: { id: 'tip', hold: 6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 24, y: 4, flat: true, walkable: true, cool: { id: 'tip', hold: 6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 25, y: 4, flat: true, walkable: true, cool: { id: 'tip', hold: 6 }, text: 'seam' },
    { sprite: 'sr_windlass', x: 27, y: 2, brazier: 'ladles', text: 'windlass' },
    { sprite: 'sr_chain_post', x: 30, y: 2, text: 'ladle_post' },
    { sprite: 'gold_pouch', x: 29, y: 19, text: 'pier_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'lc_glow', x: 10, y: 9, walkable: true, flat: true, glow: [{ dy: -4, pool: 160, strength: 0.45, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 26, y: 10, walkable: true, flat: true, glow: [{ dy: -4, pool: 160, strength: 0.45, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 35, y: 4, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 9, y: 17, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'cl6_fireweed', x: 2, y: 17, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 28, y: 15, decor: true },
    { sprite: 'cl6_fireweed_b', x: 12, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 6, y: 2, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 4 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fireweed_b', x: 22, y: 16, walkable: true, decor: true },
    { sprite: 'el_glass', x: 17, y: 17, walkable: true, flat: true, decor: true },
    { sprite: 'el_ox_bones', x: 5, y: 5, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'clinker_toad', x: 27, y: 17, patrol: [25, 30], behaviour: 'patrol' },
  ],
};
