// THE GLAZE HOUSE: Slagside's inn, round a warm vent in the floor with a kettle always on it. Plates on every wall,
// painted with the land as it was: green hills, the river, sheep, the orchards (then and now: the potters paint
// it from the old ones' telling, and get it a bit wrong). Beds in the nook (REST), a SAVE point and the updraft
// (travel, `slagside`). The innkeeper, a potter who'd rather be at the wheel. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (src/overworld/hearthTiles.js, indoors):
//   #  the dark under the rafters   h  a wall   o  boards

export const SS_GLAZE_HOUSE = {
  id: 'ss_glaze_house',
  name: "THE GLAZE HOUSE",
  area: 'hearth',
  titleArea: 'slagside',
  // (draft) Hearth's inn song for now (Slagside's own is still to write).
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
    '##oooooooooooooo######',
    '#########oo###########',
  ],

  playerStart: { x: 10, y: 11 },

  doors: [
    { x: 9, y: 12, w: 2, h: 1, to: 'ss_vent_lane', spawn: { x: 4, y: 7 } },
  ],

  cutscenes: [

  ],

  textFile: 'interactions/slagside.txt',
  props: [
    // Plates on every wall, painted with the land as it was: green hills, the river, the orchards (then and now).
    { sprite: 'ss_plate_rail', x: 2, y: 2, text: 'plates_west' },
    { sprite: 'ss_plate_rail', x: 7, y: 2, text: 'plates_middle' },
    { sprite: 'ss_plate_rail', x: 11, y: 2, text: 'plates_east' },
    // Yours, once you've painted one on the terrace (the_glaze_game): hung with the others.
    { sprite: 'ss_plate_yours', x: 14, y: 2, text: 'plate_yours', after: 'plate_painted' },
    // The inn's warm vent in the middle of the floor, a ring of stones round it, a kettle on it.
    { sprite: 'el_kettle', x: 7, y: 6, text: 'inn_vent', animation: 'el_kettle', speed: 0.4 },
    { sprite: 'ss_potter', x: 13, y: 4, npc: 'ss_innkeeper', animation: 'ss_potter', speed: 0.5 },
    { sprite: 'counter', x: 12, y: 5, npc: 'ss_innkeeper' },
    { sprite: 'counter', x: 13, y: 5, npc: 'ss_innkeeper' },
    { sprite: 'counter', x: 14, y: 5, npc: 'ss_innkeeper' },
    { sprite: 'table', x: 4, y: 9, text: 'inn_table' },
    { sprite: 'chair', x: 3, y: 9, text: 'inn_chair' },
    { sprite: 'table', x: 11, y: 9, text: 'inn_table' },
    // The nook: beds (REST).
    { sprite: 'bed', x: 17, y: 4, text: 'inn_bed', rest: true },
    { sprite: 'bed', x: 19, y: 6, text: 'inn_bed', rest: true },
    { sprite: 'savepoint', x: 2, y: 11, save: true },
    // The updraft (travel, `slagside`; you travel from a save point).
    { sprite: 'travel_draft', x: 4, y: 11, travel: 'slagside', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    { sprite: 'sr_pots', x: 14, y: 10, text: 'inn_pots' },
  ],
  tileTexts: { h: 'ss_wall' },

  npcs: [

  ],
};
