// THE BANKED FIRE: Hearth's inn (Chapter 6, area 2), low and warm, its one window with ash
// pressed flat against the glass right up to the sill on the other side. The fire is banked up
// every night and has never once been let go out. Wether, a broad old ram, keeps it; Old Nan
// Pell, the oldest in Hearth, sits in her chair by the fire knitting something very long and
// green. The whole back wall is the board of old pictures: the town as it was, green (then and
// now starts here). Two beds in the nook (REST), a SAVE point.
// Old Nan remembers the kind man with the lamp who came after the fire (her lines: the one
// Keeper hint in Hearth, decided 14 November; nobody says who he was). Bring her the letters from
// under the linden and she reads her own, from when she was seven (wren_reads). PUZZLE-FREE. (draft)
// Tile key (src/overworld/hearthTiles.js, hearth, indoors):
//   #  the dark under the rafters   h  a wall, sooty plaster and beams   o  old boards

export const HEARTH_INN = {
  id: 'hearth_inn',
  name: 'THE BANKED FIRE',
  area: 'hearth',
  // "Sweep the Step (By the Fire)" (src/data/music/hearthInnTheme.js): the street's tune, slow,
  // on the inn's old piano, with the fire under it.
  music: 'hearthInn',
  ambience: 'hearth',
  vesWell: true,
  indoors: true,

  tiles: [
    '######################',
    'hhhhhhhhhhhhhhhhhhhhhh',
    'hhhhhhhhhhhhhhhhhhhhhh',
    '#ooooooooooooooh#oooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#oooooooooooooooooooo#',
    '#ooooooooooooooh#oooo#',
    '#oooooooooooooohhhhhh#',
    '#ooooooooooooooo######',
    '#ooooooooooooooo######',
    '#ooooooooooooooo######',
    '##oooooooooooooo######',
    '#########oo###########',
  ],

  playerStart: { x: 9, y: 12 },

  doors: [
    { x: 9, y: 13, w: 2, h: 1, to: 'hearth_swept_street', spawn: { x: 9, y: 6 } },
  ],

  // Carrying the letters from under the linden (hundred_years), Nan reads her own (wren_reads).
  // Just in from the door; she's in her chair by the fire, nobody walks near the tables.
  cutscenes: [
    // (27 Nov 2026) banter_a_dog is now an optional look: Z on the fire (1,3), after Nan has read her letter.
    { x: 7, y: 10, w: 6, h: 3, scene: 'wren_reads', gear: ['hundred_year_letters'] },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // (draft, 27 Nov 2026) Optional, after wren_reads: Z on the fire plays banter_a_dog (Bramble offers Nan
    // the only dog to hand). It comes first, so it takes the press while it's there; then the plain fire.
    { sprite: 'fireplace', x: 1, y: 3, text: 'inn_fire', notice: true, playScene: 'banter_a_dog', after: 'wren_reads', until: 'banter_a_dog' },
    { sprite: 'fireplace', x: 1, y: 3, text: 'inn_fire' },
    // The board of old pictures, the whole of the back wall.
    { sprite: 'hd_picture_board', x: 4, y: 2, text: 'inn_board' },
    { sprite: 'hd_ash_window', x: 10, y: 2, text: 'inn_window' },
    // Old Nan Pell in her chair, close to the fire.
    { sprite: 'hd_nan_pell', x: 4, y: 5, npc: 'old_nan_pell', animation: 'hd_nan_pell', speed: 0.55, idle: false },
    // Wether behind his counter.
    { sprite: 'hd_wether', x: 13, y: 4, npc: 'hearth_innkeeper', animation: 'hd_wether', speed: 0.5 },
    { sprite: 'counter', x: 12, y: 5, npc: 'hearth_innkeeper' },
    { sprite: 'counter', x: 13, y: 5, npc: 'hearth_innkeeper' },
    { sprite: 'counter', x: 14, y: 5, npc: 'hearth_innkeeper' },
    { sprite: 'table', x: 7, y: 8, text: 'inn_table' },
    { sprite: 'chair', x: 6, y: 8, text: 'inn_chair' },
    { sprite: 'table', x: 10, y: 10, text: 'inn_table_b' },
    { sprite: 'chair', x: 12, y: 10, text: 'inn_chair' },
    // The nook: two beds made up, the blankets green (Nan's).
    { sprite: 'bed', x: 17, y: 4, text: 'inn_bed', rest: true },
    { sprite: 'bed', x: 19, y: 6, text: 'inn_bed', rest: true },
    { sprite: 'in_coat_pegs', x: 18, y: 8, text: 'inn_pegs' },
    { sprite: 'in_rug_red', x: 7, y: 11, text: 'inn_rug', walkable: true, flat: true },
    { sprite: 'savepoint', x: 2, y: 11, save: true },
    // The updraft (travel, `hearth`; you travel from a save point).
    { sprite: 'travel_draft', x: 2, y: 12, travel: 'hearth', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    { sprite: 'hd_pot_seedling', x: 15, y: 11, text: 'inn_pot' },
  ],
  tileTexts: { h: 'inn_wall' },

  // None: an inn.
  npcs: [],
};
