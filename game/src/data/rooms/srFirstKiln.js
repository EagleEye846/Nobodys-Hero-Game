// THE POTTERS' FIRST KILN (a secret, off the toad flats): a cave up behind the slag seam under the north-east
// cliff, glazed shards along the bank to it. Inside, the first kiln the salamanders ever built, before Slagside
// was a village: a low stone beehive. On the shelf, a cup for every family that ever lived in Slagside, each its
// own colour, and one spare, with a heavy clay-cutter's cleaver laid beside it (Bramble's: the Ochre Cleaver).
// Something left for whoever came next. Ves and Bramble only react once you're inside.
// (draft, 24 November 2026)
// Tile key (src/overworld/emberTiles.js, the ember lands' look; slagTiles.js for the slag):
//   #  basalt top   W  basalt face   .  black ground   ,  clinker   :  the old road   O  boulder   R  rubble
//   ~  SLAG (solid: floes, cooled seams and the chain bridges make it ground)   +  hot ground   -  a cool stone
//   b / B  basalt step and shelf

export const SR_FIRST_KILN = {
  id: 'sr_first_kiln',
  name: "THE POTTERS' FIRST KILN",
  area: 'ashroad',
  titleArea: 'slag',
  tileLook: 'ember',
  // A cave: lit as it is, no day and night (daylight.js).
  cave: true,
  music: null,
  ambience: 'ash_cinder',
  vesWell: true,
  lamplight: { tint: '96, 40, 14' },

  tiles: [
    '####################',
    '####################',
    '####WWWWWWWWWWW#####',
    '###W...........W####',
    '###.............W###',
    '##W..............###',
    '##...............###',
    '##...............###',
    '###.............####',
    '####...........#####',
    '######.......#######',
    '########....########',
    '#########..#########',
    '#########..#########',
    '####################',
  ],

  playerStart: { x: 9, y: 12 },

  doors: [
    { x: 9, y: 13, w: 2, h: 1, to: 'sr_toad_flats', spawn: { x: 31, y: 2 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_first_kiln` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/slagrivers.txt',
  props: [
    // The first potters' kiln: a low stone beehive, the oldest thing in Slagside, and on its shelf a cup for
    // every family that ever lived here, every colour, and one spare.
    // (draft, 27 Nov 2026) Z on it plays `the_first_kiln` the first time; after that, its own words.
    { sprite: 'ss_first_kiln', x: 8, y: 6, text: 'first_kiln', after: 'the_first_kiln' },
    { sprite: 'ss_first_kiln', x: 8, y: 6, text: 'first_kiln', notice: true, playScene: 'the_first_kiln', until: 'the_first_kiln' },
    { sprite: 'kw_cup_shelf', x: 3, y: 5, text: 'first_cups', gives: 'ochre_cleaver', taken: { sprite: 'kw_cup_shelf_taken', text: 'first_cups_taken' } },
    { sprite: 'sr_pots', x: 14, y: 6, text: 'first_pots' },
    { sprite: 'lc_glow', x: 9, y: 8, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.35, flicker: 0.14, color: '255, 90, 30' }] },
  ],
  tileTexts: { '#': 'sr_rock', W: 'sr_rock' },

  npcs: [

  ],
};
