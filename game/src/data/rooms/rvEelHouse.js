// THE EEL HOUSE (chapter 6's Ashwater secret): a brick vault under the lock-keeper's cottage, the cut's water along
// its foot, where the keeper kept his eel traps. Sailed into through the culvert (rv_lock_cut). Left for the next one:
// his oilskins on a peg with a card pinned to them, FOR WHOEVER KEEPS THE LOCK, and his great green umbrella
// (the Lockkeeper's Brolly, for Ves). Out by the ladder, up through a trapdoor into the cottage.
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_EEL_HOUSE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_eel_house',
  // The room's name, for the Room Editor.
  name: 'THE EEL HOUSE',
  area: 'ashroad',
  titleArea: 'ashwater',
  indoors: true,
  music: 'ashwater',
  ambience: 'rv_eel',
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '40, 36, 32' },

  tiles: [
    '####################',
    '###############WW###',
    '##WWWWWWWWWWWWW..W##',
    '##................##',
    '##................##',
    '##................##',
    '##................##',
    '##................##',
    '#W......====......W#',
    '#~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~#',
    '####################',
    '####################',
  ],

  playerStart: { x: 9, y: 7 },

  doors: [
    // Up the ladder and out through the cottage, onto the north bank of the cut.
    { x: 15, y: 2, w: 2, h: 1, to: 'rv_lock_cut', spawn: { x: 15, y: 7 } },
  ],

  cutscenes: [
    // Coming in off the water (src/data/scenes/theEelHouse.js).
    // (draft, 27 Nov 2026) `the_eel_house` is optional now: Z on the prop it's about (props below).
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // The keeper's oilskins on their peg, and with them his umbrella.
    { sprite: 'rv_oilskins', x: 5, y: 3, text: 'oilskins', gives: 'lockkeepers_brolly', notice: true, taken: { text: 'oilskins_taken' } },
    // (draft, 27 Nov 2026) Z on it plays `the_eel_house` the first time; after that, its own words.
    { sprite: 'rv_eel_traps', x: 11, y: 3, text: 'eel_traps', after: 'the_eel_house' },
    { sprite: 'rv_eel_traps', x: 11, y: 3, text: 'eel_traps', notice: true, playScene: 'the_eel_house', until: 'the_eel_house' },
    { sprite: 'rv_ladder', x: 15, y: 2, walkable: true, decor: true },
    { sprite: 'rv_pike_bones', x: 3, y: 7, walkable: true, decor: true, text: 'eel_bones' },
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry' },

  // None.
  npcs: [
  ],
};
