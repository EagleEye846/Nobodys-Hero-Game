// THE GUILDHALL: the town's great hall, roof gone, the long table still laid for
// a feast. At the east end the dais, its front buried in a drift: three soft heaps against it (x 23, rows 7, 10
// and 13). THEN AND NOW: the guild's painting of the hall, on the north wall, shows the stair up to the dais in
// the middle. Bramble digs out the middle heap and it's the stair; the other two hide small things in niches.
// On the dais, the scholar's measurement chalked long ago, faded (his trail). The way on is off the dais, east.
// A ration rat at the west end, low down.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_GUILDHALL = {
  id: 'fd_guildhall',
  name: "THE GUILDHALL",
  area: 'ashroad',
  titleArea: 'cinderford',
  tileLook: 'cinder',
  textFile: 'interactions/cinderford.txt',
  music: 'cinderford',
  ambience: 'ash_waste',
  weather: { kind: 'ash_thin', flakes: 0.45, haze: 0.35 },
  battleArea: 'cinderford_square',
  vesWell: true,
  lamplight: { tint: '40, 34, 30' },

  tiles: [
    '##################################',
    '##################################',
    '##################################',
    '#WWWWwWWWWWWWWwWWWWWWWW###########',
    '#::::::::::::::::::::::#WWWWWWWW##',
    '#::::::::::::::::::::::#XXXXXXXX##',
    '#::::::::::::::::::::::WXXXXXXXX##',
    '#:::::::::::::::::::::::#XXXXXXX##',
    '#::::::::::::::::::::::#XXXXXXXXWw',
    'W::::::::::::::::::::::WXXXXXXXX::',
    '::::::::::::::::::::::::XXXXXXXX::',
    ':::::::::::::::::::::::#XXXXXXXX##',
    '#::::::::::::::::::::::wXXXXXXXX##',
    '#:::::::::::::::::::::::#XXXXXXX##',
    '#::::::::::::::::::::::#XXXXXXXX##',
    '#::::::::::::::::::::::#XXXXXXXX##',
    '#::::::::::::::::::::::###########',
    '#::::::::::::::::::::::###########',
    '##################################',
    '##################################',
    '##################################',
    '##################################',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'fd_dyers_row', spawn: { x: 36, y: 9 } },
    { x: 33, y: 9, w: 1, h: 2, to: 'fd_backstreets', spawn: { x: 1, y: 10 } },
  ],

  props: [
    { sprite: 'fd_guild_painting', x: 9, y: 4, text: 'guild_painting' },
    { sprite: 'fd_feast_table', x: 5, y: 10, text: 'feast_table' },
    { sprite: 'fd_feast_table', x: 12, y: 10, text: 'feast_table' },
    // The drift against the dais: the stair (middle) and two niches.
    // What's in the niches (listed first, so Z finds them once the drift is dug off).
    { sprite: 'gold_pouch', x: 23, y: 7, text: 'niche_pouch', gold: 100, after: 'fd_niche_north', taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'chest', x: 23, y: 13, text: 'niche_tin', gives: 'tin_of_ancient_beans', after: 'fd_niche_south', taken: { sprite: 'chest_open', text: 'chest_empty' } },
    { sprite: 'hd_soft_mound', x: 23, y: 10, dig: 'mound', text: 'dais_drift', dugText: 'dais_stair' },
    { sprite: 'hd_soft_mound', x: 23, y: 7, dig: 'mound', text: 'dais_drift', dugText: 'dais_niche', digSets: 'fd_niche_north' },
    { sprite: 'hd_soft_mound', x: 23, y: 13, dig: 'mound', text: 'dais_drift', dugText: 'dais_niche', digSets: 'fd_niche_south' },
    // The scholar's trail, on the dais.
    { sprite: 'fd_chalk_measure', x: 27, y: 12, walkable: true, flat: true, text: 'chalk_measure' },
  ],
  tileTexts: { W: 'hall_wall', w: 'hall_window', '#': 'wall_top' },

  // A ration rat at the west end, low down (x 2-10, row 16), clear of the table and the dais.
  npcs: [
    { enemy: 'ration_rat', x: 6, y: 16, patrol: [2, 10], behaviour: 'patrol' },
  ],
};
