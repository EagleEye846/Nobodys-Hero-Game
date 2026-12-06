// UNDER THE LONG BARROW (secret, the downs'): the chamber inside the barrow, chalk-walled, dry, still. The
// shepherd who kept the downs' flocks used it as his winter store, the one dry place for miles: his coat
// hung on a peg driven into the chalk, his crook against it, a sack and a crock. A slate on the crook:
// FOR WHOEVER MINDS THEM NEXT. Left for the next one (the chapter's secret theme); nobody came. Gives the
// Shepherd's Spear (the hero, a notch over the Watch Stores' Beacon Pike). The way out is the barrow's
// own door: from inside, the packed chalk gives.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const SECRET_LONG_BARROW = {
  id: 'secret_long_barrow',
  name: "THE SHEPHERD'S STORE",
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  indoors: true,
  music: 'downs',
  ambience: 'ash_cut',
  battleArea: 'ashroad_flats',
  vesWell: true,

  tiles: [
    '################',
    '###WWWWWWWWWW###',
    '##W..........W##',
    '#W............W#',
    '#..............#',
    '#..............#',
    '#..............#',
    '##............##',
    '###....::....###',
    '#######::#######',
  ],

  playerStart: { x: 8, y: 8 },

  doors: [
    // Out through the barrow's stone door, at its west end.
    { x: 7, y: 9, w: 2, h: 1, to: 'dn_long_barrow', spawn: { x: 4, y: 10 } },
  ],

  cutscenes: [
    // (27 Nov 2026) A band right across the chamber, just in from where you come down (8,8).
    { x: 2, y: 7, w: 12, h: 1, scene: 'the_shepherds_store' },
  ],

  textFile: 'interactions/downs.txt',
  props: [
    { sprite: 'dn_winter_store', x: 7, y: 3, text: 'winter_store', gives: 'shepherds_spear', taken: { sprite: 'dn_winter_store_taken', text: 'winter_store_taken' } },
    { sprite: 'dn_skull', x: 3, y: 6, walkable: true, flat: true, text: 'sheep_skull' },
    { sprite: 'dn_hurdles', x: 11, y: 4, text: 'store_hurdles' },
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  npcs: [],
};
