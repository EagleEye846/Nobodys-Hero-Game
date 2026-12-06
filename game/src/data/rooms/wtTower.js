// THE TOWER: inside the Watch's tower, the lookout room at the top of the stairs (one room: the stair is
// in the wall). Whitewashed, the beams black. THE LOG BOOK on its stand: a hundred years of the Watch's
// entries, and never a year on any page; the day of the fire, then the weather and the blue nights counted,
// the pages jumping on with only "Years later." The telescope, brass, pointed east out of the window.
// On the wall, THEN AND NOW: the old picture of the downs green, the beacons on the tops, and a white horse on
// the hill across the valley. Warden Mabb at the telescope. The updraft (travel, `watch`). After the Long
// Mare, `mabb_sees_the_mare`. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (src/overworld/hearthTiles.js, indoors):
//   #  the dark under the rafters   h  a wall, whitewashed chalk and beams   o  old boards

export const WT_TOWER = {
  id: 'wt_tower',
  name: 'THE TOWER',
  area: 'hearth',
  titleArea: 'watch',
  mapArea: 'watch',
  indoors: true,
  music: 'watch',
  ambience: 'hearth',
  vesWell: true,

  tiles: [
    '################',
    'hhhhhhhhhhhhhhhh',
    'hhhhhhhhhhhhhhhh',
    '#oooooooooooooo#',
    '#oooooooooooooo#',
    '#oooooooooooooo#',
    '#oooooooooooooo#',
    '#oooooooooooooo#',
    '#oooooooooooooo#',
    '#oooooooooooooo#',
    '##oooooooooooo##',
    '#######oo#######',
  ],

  playerStart: { x: 7, y: 10 },

  doors: [
    { x: 7, y: 11, w: 2, h: 1, to: 'wt_yard', spawn: { x: 14, y: 7 } },
  ],

  cutscenes: [
    // Once the Long Mare is up on her hill again, white: Mabb at the telescope.
    { x: 5, y: 8, w: 6, h: 3, scene: 'mabb_sees_the_mare', after: 'long_mare_done' },
  ],

  textFile: 'interactions/watch.txt',
  props: [
    { sprite: 'wt_then_board', x: 3, y: 2, text: 'then_board' },
    { sprite: 'wt_log_book', x: 4, y: 5, text: 'log_book' },
    { sprite: 'wt_telescope', x: 11, y: 4, text: 'telescope' },
    { sprite: 'wt_mabb', x: 10, y: 6, npc: 'warden_mabb', animation: 'wt_mabb', speed: 0.5 },
    // A save point by the stair, for the updraft (you travel from a save point).
    { sprite: 'savepoint', x: 13, y: 9, save: true },
    { sprite: 'travel_draft', x: 2, y: 9, travel: 'watch', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
  ],
  tileTexts: { h: 'tower_wall' },

  npcs: [],
};
