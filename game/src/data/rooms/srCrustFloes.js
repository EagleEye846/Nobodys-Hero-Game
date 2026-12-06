// THE CRUST FLOES: a broad slow channel between two banks, split by a rock island in the middle. Grey rafts of
// crust go back and forth on the red like ferries with nobody aboard. Stand on one and it carries you; stand too
// long and it softens under you (the hot-ground timer, slagRivers.js). Clinker toads on both banks.
// (draft, 24 November 2026; the east channel made hard 30 November 2026)
// THE WEST FLOE TEACHES: one slow, forgiving ferry from the west bank to the island.
// THE EAST CHANNEL IS THE TEST (draft, 30 Nov 2026): twice as wide, and no one floe crosses it. Two quick floes
// meet in the middle: one from the island, one from the east bank, each waiting a moment at either end, and both
// soften in a little over two seconds, which is less than the whole crossing. Step on as it comes AND step across
// as they touch, and the first goes soft under you; so step on late, or step across late, and step off the moment
// you land. Dawdle anywhere and it goes soft under you, and the slag throws you all the way back to the WEST bank
// (`sendBack`), to ride the slow ferry again, a little burnt. The same relay brings you back.
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_CRUST_FLOES = {
  id: 'sr_crust_floes',
  name: "THE CRUST FLOES",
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
  // The floes (slagRivers.js). The west one is the teach: about seven seconds of standing before it softens, a ride
  // of about three. (draft, 30 Nov 2026) The east two are a relay: each leaves its outer end at the same moment,
  // meets the other in the middle (x 23 | 24) for 0.7 s, and goes back; 2.2 s of standing on each. Board the moment
  // it comes and cross the moment they meet, and the first softens first; board or cross a little late.
  floes: [
    { id: 'west', w: 2, h: 2, path: [[9, 8], [13, 8]], speed: 1.4, wait: 1.6, heat: 7 },
    { id: 'east', w: 2, h: 2, path: [[19, 8], [22, 8]], speed: 2, wait: 0.7, heat: 2.2 },
    { id: 'far', w: 2, h: 2, path: [[27, 8], [24, 8]], speed: 2, wait: 0.7, heat: 2.2 },
  ],
  // (draft, 30 Nov 2026) Burnt in the east channel, having set off from the island: back to the west bank's landing
  // (slagRivers.js, emberLands.js `sendBack`), and it stings.
  sendBack: [{ from: [15, 0, 18, 17], to: [8, 8], hurt: 0.05 }],

  tiles: [
    '#########~~~~~~####~~~~~~~~~~#########',
    '#####WWW.~~~~~~WWWW~~~~~~~~~~.WW######',
    '####W....~~~~~~....~~~~~~~~~~....W####',
    '###..,...~~~~~~..,.~~~~~~~~~~.,....W##',
    '##.......~~~~~~....~~~~~~~~~~.......W#',
    '##...,...~~~~~~....~~~~~~~~~~...,....#',
    '##.......~~~~~~.,..~~~~~~~~~~........#',
    '##.......~~~~~~....~~~~~~~~~~........#',
    '.........~~~~~~....~~~~~~~~~~.........',
    '.........~~~~~~....~~~~~~~~~~.........',
    '##..,....~~~~~~..,.~~~~~~~~~~....,...#',
    '##.......~~~~~~....~~~~~~~~~~........#',
    '###......~~~~~~WW..~~~~~~~~~~.......##',
    '###..,...~~~~~~~W..~~~~~~~~~~...,...##',
    '####.....~~~~~~~~~~~~~~~~~~~~.......##',
    '####W....~~~~~~~~~~~~~~~~~~~~....W####',
    '######WWW~~~~~~~~~~~~~~~~~~~~WWWW#####',
    '#########~~~~~~~~~~~~~~~~~~~~#########',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'sr_red_steps', spawn: { x: 34, y: 13 } },
    { x: 37, y: 8, w: 1, h: 2, to: 'sr_cooling_gap', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_crust_floes` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // An iron post on each bank where the floes come in, the old ferry's.
    // (draft, 27 Nov 2026) Z on it plays `the_crust_floes` the first time; after that, its own words.
    { sprite: 'sr_chain_post', x: 8, y: 7, text: 'floe_post', after: 'the_crust_floes' },
    { sprite: 'sr_chain_post', x: 8, y: 7, text: 'floe_post', notice: true, playScene: 'the_crust_floes', until: 'the_crust_floes' },
    { sprite: 'sr_chain_post', x: 29, y: 10, text: 'floe_post' },
    { sprite: 'el_scale_standing', x: 16, y: 5, text: 'island_scale' },
    { sprite: 'lc_glow', x: 12, y: 4, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 21, y: 13, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'lc_glow', x: 12, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.4, flicker: 0.14, color: '255, 90, 30' }] },
    { sprite: 'gold_pouch', x: 17, y: 11, text: 'island_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 3, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 34, y: 5, decor: true },
    { sprite: 'cl6_fireweed_b', x: 31, y: 14, walkable: true, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 5, y: 2, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'sr_pots', x: 32, y: 2, decor: true },
    { sprite: 'cl6_fireweed', x: 29, y: 7, walkable: true, decor: true },
    { sprite: 'el_glass', x: 30, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 7, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 7, y: 13, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'clinker_toad', x: 4, y: 4, patrol: [2, 7], behaviour: 'patrol' },
    { enemy: 'clinker_toad', x: 33, y: 12, patrol: [30, 35], behaviour: 'patrol' },
  ],
};
