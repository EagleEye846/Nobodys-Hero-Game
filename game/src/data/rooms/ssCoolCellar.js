// THE COOL CELLAR: a cellar cut deep into the cliff, the only cool room in the red country, so everybody comes
// down to it to complain that it's cold. The food shop (`cool_cellar`). A calm room. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (src/overworld/hearthTiles.js, indoors):
//   #  the dark under the rafters   h  a wall   o  boards

export const SS_COOL_CELLAR = {
  id: 'ss_cool_cellar',
  name: "THE COOL CELLAR",
  area: 'hearth',
  titleArea: 'slagside',
  // (draft) Hearth's inn song for now (Slagside's own is still to write).
  music: 'hearthInn',
  ambience: 'hearth',
  vesWell: true,
  indoors: true,
  // Cut into the rock: no windows (daylight.js leaves it lit as it is).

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
    '########oo##########',
  ],

  playerStart: { x: 9, y: 9 },

  doors: [
    { x: 8, y: 10, w: 2, h: 1, to: 'ss_vent_lane', spawn: { x: 30, y: 12 } },
  ],

  cutscenes: [

  ],

  textFile: 'interactions/slagside.txt',
  props: [
    // The cellar keeper behind her barrels (the food shop, `cool_cellar`).
    { sprite: 'ss_potter', x: 15, y: 4, shop: 'cool_cellar', animation: 'ss_potter', speed: 0.5 },
    { sprite: 'counter', x: 14, y: 5, shop: 'cool_cellar' },
    { sprite: 'counter', x: 15, y: 5, shop: 'cool_cellar' },
    { sprite: 'counter', x: 16, y: 5, shop: 'cool_cellar' },
    { sprite: 'barrel', x: 18, y: 3, text: 'cellar_barrel' },
    { sprite: 'barrel', x: 13, y: 3, text: 'cellar_barrel' },
    { sprite: 'crates', x: 2, y: 3, text: 'cellar_crates' },
    // Everybody comes down here to complain about it.
    { sprite: 'ss_elder', x: 4, y: 7, npc: 'ss_cellar_grumbler', animation: 'ss_elder', speed: 0.6 },
    { sprite: 'ss_potter', x: 7, y: 5, npc: 'ss_cellar_visitor', animation: 'ss_potter', speed: 0.5 },
  ],
  tileTexts: { h: 'ss_wall' },

  npcs: [

  ],
};
