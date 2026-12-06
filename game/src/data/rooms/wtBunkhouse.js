// THE BUNKHOUSE: the west cottage, one long low room, bunks along it, a stove kept in. On pegs down the
// back wall, the wardens' coats, one for each who kept the Watch: the oldest faded nearly white, the
// newest still dark blue. REST, SAVE. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (src/overworld/hearthTiles.js, indoors):
//   #  the dark under the rafters   h  a wall, whitewashed chalk and beams   o  old boards

export const WT_BUNKHOUSE = {
  id: 'wt_bunkhouse',
  name: 'THE BUNKHOUSE',
  area: 'hearth',
  titleArea: 'watch',
  mapArea: 'watch',
  indoors: true,
  music: 'watch',
  ambience: 'hearth',
  vesWell: true,

  tiles: [
    '####################',
    'hhhhhhhhhhhhhhhhhhhh',
    'hhhhhhhhhhhhhhhhhhhh',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '#oooooooooooooooooo#',
    '##oooooooooooooooo##',
    '########oo##########',
  ],

  playerStart: { x: 9, y: 10 },

  doors: [
    { x: 8, y: 11, w: 2, h: 1, to: 'wt_yard', spawn: { x: 5, y: 8 } },
  ],

  cutscenes: [],

  textFile: 'interactions/watch.txt',
  props: [
    { sprite: 'wt_coats', x: 7, y: 2, text: 'coats' },
    { sprite: 'fireplace', x: 1, y: 3, text: 'bunk_stove' },
    { sprite: 'bed', x: 3, y: 6, text: 'bunk', rest: true },
    { sprite: 'bed', x: 13, y: 5, text: 'bunk', rest: true },
    { sprite: 'bed', x: 16, y: 7, text: 'bunk', rest: true },
    { sprite: 'table', x: 8, y: 6, text: 'bunk_table' },
    { sprite: 'savepoint', x: 13, y: 9, save: true },
  ],
  tileTexts: { h: 'bunk_wall' },

  npcs: [],
};
