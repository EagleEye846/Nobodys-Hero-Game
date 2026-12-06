// THE THIN CRUST: a wide lake of slag, and in the middle of it an island with a dead brazier on it (the
// landmark), and the posts of a chain bridge on the island's east shore and the far bank, the bridge itself
// wound up out of reach. EMBERS, COOL IT AND A VENT, all at once. (draft, reworked 29 Nov 2026)
//   1. Bramble takes an ember from the smouldering heap on the west bank. It lasts 10 tiles here.
//   2. Ves cools the near seam (short hold) out to the middle stone; the crack on the stone warms the ember again.
//   3. The stone's east half is a vent breathing on its own: gust it down and step onto it.
//   4. From the vent, cool the far seam (4 tiles, quick to glow again) and run it to the island before the vent
//      comes back up under you or the seam glows. Then the walk to the brazier: the ember only just lasts.
//   5. Light the brazier with what's left of the ember: the chain bridge comes down to the east bank, for good.
//   Fail and you're thrown back to the stone or the bank (never onto the vent); the heap is always there to take
//   another ember from. A short seam south of the island to an islet with a purse. A slagheap on the east bank.
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_THIN_CRUST = {
  id: 'sr_thin_crust',
  name: "THE THIN CRUST",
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
  // (29 Nov 2026) An ember lasts 10 tiles here: from the heap to the crack on the middle stone, and from there to the island.
  embers: { reach: 10 },
  // Let down when the island's brazier is lit (slagRivers.js).
  chainBridges: [{ lever: 'chain', tiles: [[22, 10], [23, 10], [24, 10], [25, 10], [26, 10], [27, 10], [28, 10], [29, 10], [22, 11], [23, 11], [24, 11], [25, 11], [26, 11], [27, 11], [28, 11], [29, 11]] }],

  tiles: [
    '##################################',
    '#######WWWWWW~~~~~~~~~~~~WWWWW####',
    '#####WW.....~~~~~~~~~~~~~~.....W##',
    '####W.....~~~~~~~~~~~~~~~~~~....W#',
    '###.....~~~~~~~~~~~~~~~~~~~~~....#',
    '###.....~~~~~~~~~~~~~~~~~~~~~....#',
    '##...,..~~~~~~~~....~~~~~~~~~..,.#',
    '##......~~~~~~~~.....~~~~~~~~....#',
    '##......~~~~~~~~......~~~~~~~....#',
    '##......~~*~~~~~,......~~~~~~....#',
    '........~~..~~~~......~~~~~~~~....',
    '........~~..~~~~......~~~~~~~~....',
    '##..,...~~~~~~~~.......~~~~~~....#',
    '##......~~~~~~~~.....~~~~~~~~..,.#',
    '###.....~~~~~~~~~~.~~~~~~~~~~....#',
    '###.....~~~~~~~~~~~~~~~~~~~~~....#',
    '####W...~~~~~~~...~~~~~~~~~~~...W#',
    '#####W..~~~~~~~...~~~~~~~~~~~..W##',
    '######WW~~~~~~~...~~~~~~~~~~~WW###',
    '########~~~~~~~~~~~~~~~~~~~~~#####',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'sr_floe_maze', spawn: { x: 32, y: 8 } },
    { x: 33, y: 10, w: 1, h: 2, to: 'sr_the_kettle', spawn: { x: 1, y: 19 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_thin_crust` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // A heap of clinker on the west bank, still smouldering: Bramble's ember comes from here (embers.js).
    { sprite: 'el_smoulder', x: 3, y: 13, text: 'crust_smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    // (29 Nov 2026) The causeway is in two now. The near seam (x 8-9) out to the middle stone, where a crack warms the
    // ember; on the stone's far side a vent that breathes on its own (gust it to stand there); from the vent, the far
    // seam (x 12-15), long and quick to glow again (run it).
    { sprite: 'sr_seam', x: 8, y: 10, flat: true, walkable: true, cool: { id: 'causeway', hold: 3.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 8, y: 11, flat: true, walkable: true, cool: { id: 'causeway', hold: 3.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 9, y: 10, flat: true, walkable: true, cool: { id: 'causeway', hold: 3.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 9, y: 11, flat: true, walkable: true, cool: { id: 'causeway', hold: 3.5 }, text: 'seam' },
    { sprite: 'el_vent', x: 11, y: 10, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'mid', cycle: [2.6, 1.6], hold: 3.5 }, text: 'vent' },
    { sprite: 'el_vent', x: 11, y: 11, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'mid', cycle: [2.6, 1.6], hold: 3.5 }, text: 'vent' },
    { sprite: 'sr_seam', x: 12, y: 10, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 12, y: 11, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 13, y: 10, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 13, y: 11, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 14, y: 10, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 14, y: 11, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 15, y: 10, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    { sprite: 'sr_seam', x: 15, y: 11, flat: true, walkable: true, cool: { id: 'far', hold: 2.6 }, text: 'seam' },
    // The short seam south of the island down to the islet.
    { sprite: 'sr_seam', x: 16, y: 14, flat: true, walkable: true, cool: { id: 'islet', hold: 4 }, text: 'seam' },
    { sprite: 'sr_seam', x: 16, y: 15, flat: true, walkable: true, cool: { id: 'islet', hold: 4 }, text: 'seam' },
    // The dead brazier on the island (the landmark): lit, it lets the chain bridge down to the east bank.
    { sprite: 'sr_brazier', x: 18, y: 8, brazier: 'chain', text: 'crust_brazier' },
    // (draft, 27 Nov 2026) Z on it plays `the_thin_crust` the first time; after that, its own words.
    { sprite: 'sr_chain_post', x: 21, y: 9, text: 'chain_post', after: 'the_thin_crust' },
    { sprite: 'sr_chain_post', x: 21, y: 9, text: 'chain_post', notice: true, playScene: 'the_thin_crust', until: 'the_thin_crust' },
    { sprite: 'sr_chain_post', x: 30, y: 9, text: 'chain_post' },
    { sprite: 'gold_pouch', x: 16, y: 17, text: 'islet_pouch', gold: 160, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'lc_glow', x: 10, y: 4, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 25, y: 4, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 11, y: 16, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 25, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'cl6_fireweed', x: 3, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 17, y: 7, decor: true },
    { sprite: 'cl6_fireweed_b', x: 31, y: 13, walkable: true, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 31, y: 4, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 4 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_obsidian', x: 5, y: 3, decor: true },
    { sprite: 'cl6_fireweed_b', x: 28, y: 2, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 7, y: 2, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'slagheap', x: 31, y: 6, patrol: [30, 32], behaviour: 'patrol' },
  ],
};
