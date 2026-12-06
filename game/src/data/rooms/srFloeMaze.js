// THE FLOE MAZE: a round pool of slag with floes going about on it, a rock in the middle, and the far bank's jetty
// under a curtain of slag pouring off the cliff. The iron boom that used to cross it is broken; its posts still stand.
// (draft, reworked 29 Nov 2026: four linked steps, each with its own danger)
//   1. The jetty floe shuttles from the near jetty to the middle rock. Board it while it waits (it heats: don't
//      dawdle), step off on the rock.
//   2. The boom floe works the old boom's line east of the rock, from a seam by the rock out to the far jetty. Cool
//      the seam and the floe stops dead in it (a floe in a cooled channel stops: slagRivers.js).
//   3. Board it LATE. While the seam holds, the stopped floe heats under you all the same: board as soon as you cool
//      it and it's soft before the far side, and you're thrown back to the rock. Step on when the crust starts to
//      glow again (the last second or two of the hold), and the ride takes just under all the heat it has.
//   4. At the far jetty the slag curtain falls across the landing. Cool its lip from the floe while it waits at the
//      jetty, and step off. Miss it, and the floe takes you back the way you came, still heating.
//   Every failure throws you back to the rock or the near jetty; the jetty floe always runs, so nothing strands you.
//   Back west: cool the curtain from the bank, ride the boom floe back, and cool the seam from the floe to step off.
//   A short seam north of the rock (cool, cross) to a knob of rock with a purse. Clinker toads on both banks.
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_FLOE_MAZE = {
  id: 'sr_floe_maze',
  name: "THE FLOE MAZE",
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
  // (draft, 29 Nov 2026) The jetty floe (near jetty to the middle rock), the boom floe (the seam by the rock out to the
  // far jetty: board it late, see the header), and two that only go about for the look of it, off every shore.
  floes: [
    { id: 'jetty', w: 2, h: 2, path: [[8, 8], [12, 8]], speed: 1.2, wait: 1.4, heat: 6 },
    { id: 'boom', w: 2, h: 2, path: [[18, 8], [25, 8]], speed: 1.6, wait: 1.6, heat: 9 },
    { id: 'north', w: 2, h: 2, path: [[18, 3], [24, 3]], speed: 0.8, wait: 1.4 },
    { id: 'south', w: 2, h: 2, path: [[9, 13], [23, 13]], speed: 0.9, wait: 1.0 },
  ],

  tiles: [
    '##################################',
    '##WWWW~~~~~~~~~~~~~~~~~~~~~~~WWW##',
    '##W....~~~~~~~~.~~~~~~~~~~~~..WW##',
    '##W....~~~~~~~...~~~~~~~~~~~....##',
    '##......~~~~~~~~~~~~~~~~~~~~.,..##',
    '##..,..~~~~~~~~~~~~~~~~~~~~~....##',
    '##.....~~~~~~~~.~~~~~~~~~~~#....##',
    '##......~~~~~~,..~~~~~~~~~~W....##',
    '........~~~~~~...~~~~~~~~~~.......',
    '........~~~~~~.,.~~~~~~~~~~.......',
    '##......~~~~~~..,~~~~~~~~~~~....##',
    '##.,...~~~~~~~..,~~~~~~~~~~~....##',
    '##.....~~~~~~~~.~~~~~~~~~~~~..,.##',
    '##...,.~~~~~~~~~~~~~~~~~~~~~....##',
    '##....~~~~~~~~~~~~~~~~~~~~~~....##',
    '##WWW~~~~~~~~~~~~~~~~~~~~~~~~WWW##',
    '##########~~~~~~~~~~~~~~~~~#######',
    '##################################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'sr_old_smelter', spawn: { x: 32, y: 12 } },
    { x: 33, y: 8, w: 1, h: 2, to: 'sr_thin_crust', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_floe_maze` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // The old iron boom across the pool, broken: its two end posts, one on each bank, in a line. Its line
    // is the seam Ves can cool (slagRivers.js), from x 14 to x 23.
    // (draft, 27 Nov 2026) Z on it plays `the_floe_maze` the first time; after that, its own words.
    { sprite: 'sr_boom', x: 5, y: 7, text: 'boom_post', after: 'the_floe_maze' },
    { sprite: 'sr_boom', x: 5, y: 7, text: 'boom_post', notice: true, playScene: 'the_floe_maze', until: 'the_floe_maze' },
    { sprite: 'sr_chain_post', x: 32, y: 7, text: 'boom_post_far' },
    // The boom's seam by the rock (x 17) and under the boom floe's west end (x 18-19): cooled, it stops the floe there.
    { sprite: 'sr_seam', x: 17, y: 8, flat: true, walkable: true, cool: { id: 'boom', hold: 4.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 17, y: 9, flat: true, walkable: true, cool: { id: 'boom', hold: 4.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 18, y: 8, flat: true, walkable: true, cool: { id: 'boom', hold: 4.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 18, y: 9, flat: true, walkable: true, cool: { id: 'boom', hold: 4.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 19, y: 8, flat: true, walkable: true, cool: { id: 'boom', hold: 4.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 19, y: 9, flat: true, walkable: true, cool: { id: 'boom', hold: 4.5 }, text: 'seam' },
    // The slag curtain over the far jetty: it never stops on its own (cool its lip, slagRivers.js `drip`).
    { sprite: 'sr_drip', x: 27, y: 8, walkable: true, flat: true, drip: { id: 'jetty_fall', hold: 3.2 }, text: 'drip' },
    { sprite: 'sr_drip', x: 27, y: 9, walkable: true, flat: true, drip: { id: 'jetty_fall', hold: 3.2 }, text: 'drip' },
    // The short seam north of the rock to the knob with the purse.
    { sprite: 'sr_seam', x: 15, y: 4, flat: true, walkable: true, cool: { id: 'knob', hold: 3.5 }, text: 'seam' },
    { sprite: 'sr_seam', x: 15, y: 5, flat: true, walkable: true, cool: { id: 'knob', hold: 3.5 }, text: 'seam' },
    { sprite: 'gold_pouch', x: 15, y: 3, text: 'maze_pouch', gold: 140, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 3, y: 12, walkable: true, decor: true },
    // (29 Nov 2026) The middle rock: a few things on it so it reads as rock, not a slab.
    { sprite: 'cl6_fireweed_b', x: 14, y: 10, walkable: true, decor: true },
    { sprite: 'el_glass', x: 15, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 16, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_obsidian', x: 5, y: 3, decor: true },
    { sprite: 'cl6_fireweed_b', x: 31, y: 13, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fireweed_b', x: 5, y: 10, walkable: true, decor: true },
    { sprite: 'el_glass', x: 6, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 4, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 3, y: 14, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock', O: 'sr_rock', R: 'sr_rock', ',': 'sr_clinker', '-': 'sr_cool', b: 'sr_ledge', B: 'sr_ledge' },

  npcs: [
    { enemy: 'clinker_toad', x: 4, y: 4, patrol: [2, 6], behaviour: 'patrol' },
    { enemy: 'clinker_toad', x: 30, y: 12, patrol: [29, 31], behaviour: 'patrol' },
  ],
};
