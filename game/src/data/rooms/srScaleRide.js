// THE SCALE RIDE: a long run of slag that zig-zags down the slope in three legs, east, back west, and east again,
// walled in by rock all the way. At its head, drawn up at the bank like a boat, a shed scale lies on the slag. Step
// aboard and it goes, all three of you on it, carried down the run and faster the further it goes. You steer it
// across the stream with the arrows (forward to push on, back to hold it): spurs of rock stand up out of the slag,
// bubbles swell and burst on a beat, and clinker drops off the walls (dodge it, or Z and Ves gusts it off, though
// her umbrella needs a moment between gusts). Each knock cracks the scale; the third sinks it and you're thrown
// back to the top. At the bottom, the bank and the way on; board it there and it takes you back up, slowly, with
// nothing to hit. A SET-PIECE RIDE (slagRivers.js `ride`). A purse at the bottom.
// (draft, 24 November 2026; steered and lengthened 3 December 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_SCALE_RIDE = {
  id: 'sr_scale_ride',
  name: "THE SCALE RIDE",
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
  // The scale's run (slagRivers.js `ride`): its top-left tile at each turn of the run. In the slag along it (tiles):
  // `snags`, spurs of rock; `bursts`, bubbles that swell and burst (`every` seconds, offset by `phase`); `rocks`,
  // where clinker falls as you come up to it.
  ride: {
    w: 3, h: 2, speed: 3.1, board: [4, 4], boardEnd: [34, 22],
    path: [[5, 4], [31, 4], [31, 13], [7.5, 13], [7.5, 22], [31, 22]],
    snags: [[10, 2], [10, 3], [14, 6], [14, 7], [24, 2], [24, 7], [33, 9],
      [28, 11], [28, 12], [15, 13], [10, 17],
      [15, 24], [15, 25], [21, 20], [21, 21], [29, 22]],
    bursts: [[18, 4, 3, 0], [21, 12, 3, 0.4], [21, 15, 3, 1.9], [12, 21, 2.6, 0.8], [26, 24, 2.4, 0.2], [25, 21, 2.4, 1.4]],
    rocks: [[20, 3], [27, 5], [25, 15], [23, 12], [12, 14], [8, 20], [18, 22], [27, 21], [31, 24]],
  },

  tiles: [
    '##WWW###################################',
    'WW...WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW####',
    '..,..~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '.....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '.....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '.,...~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '.....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '.....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '##############################~~~~~~####',
    '##############################~~~~~~####',
    '######WWWWWWWWWWWWWWWWWWWWWWWW~~~~~~####',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~####',
    '######~~~~~~############################',
    '######~~~~~~######################WWWWWW',
    '######~~~~~~WWWWWWWWWWWWWWWWWWWWWW......',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~......',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~...,..',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~......',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~......',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~......',
    '######~~~~~~~~~~~~~~~~~~~~~~~~~~~~.,....',
    '##################################....,.',
    '##################################......',
    '########################################',
    '########################################',
  ],

  playerStart: { x: 1, y: 4 },

  doors: [
    { x: 0, y: 3, w: 1, h: 3, to: 'sr_cooling_gap', spawn: { x: 30, y: 8 } },
    { x: 39, y: 22, w: 1, h: 2, to: 'sr_slag_falls', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_scale_ride` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // The bank at the top of the run, and the scale lying at its foot like a boat drawn up.
    // (draft, 27 Nov 2026) Z on it plays `the_scale_ride` the first time; after that, its own words.
    { sprite: 'sr_chain_post', x: 3, y: 2, text: 'ride_post', after: 'the_scale_ride' },
    { sprite: 'sr_chain_post', x: 3, y: 2, text: 'ride_post', notice: true, playScene: 'the_scale_ride', until: 'the_scale_ride' },
    { sprite: 'el_scale_standing_b', x: 1, y: 2, text: 'ride_scale_other' },
    { sprite: 'lc_glow', x: 12, y: 5, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 22, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 20, y: 23, walkable: true, flat: true, glow: [{ dy: -4, pool: 140, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'gold_pouch', x: 38, y: 26, text: 'ride_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 2, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 38, y: 20, decor: true },
    { sprite: 'cl6_fireweed_b', x: 35, y: 26, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 1 pieces (0 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fireweed', x: 4, y: 6, walkable: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'clinker_toad', x: 36, y: 25, patrol: [35, 38], behaviour: 'patrol' },
  ],
};
