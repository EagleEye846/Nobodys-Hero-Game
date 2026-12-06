// THE DEW POND: a round hollow on the top of the down, and in it a pond of clean grey water, the only clean
// water for miles. The old folk made dew ponds: a dish of clay and chalk that fills from the mist and the
// dew. The wind goes over the top of the hollow and leaves it still. Calm. Bramble drinks, loudly
// (`the_dew_pond`). Nettle's errand: dip the Watch's can here (after she's asked). No monsters.
// PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const DN_DEW_POND = {
  id: 'dn_dew_pond',
  name: 'THE DEW POND',
  area: 'ashroad',
  titleArea: 'downs',
  tileLook: 'downs',
  // (draft) "Up Where It Clears" (downsTheme.js): the downs' own song, a folk air on a fiddle and a whistle.
  music: 'downs',
  ambience: 'ash_cut',
  weather: { kind: 'ash_light', flakes: 0.25, haze: 0.15, gusts: 0.5, embers: 0.05 },
  battleArea: 'ashroad_flats',
  vesWell: true,

  tiles: [
    '##############################',
    '#########WWWWWWWWWWWW#########',
    '######WWW............WWW######',
    '####WW................,,WW####',
    '###W...O..............,,,,W###',
    '##W........................W##',
    '##............~~~...........##',
    'WW..........~~~~~~~.........WW',
    '...........~~~~~~~~~..........',
    '...........~~~~~~~~~..........',
    '##..........~~~~~~~.........##',
    '##............~~~...........##',
    '###,,,,,...................###',
    '####,,,,,............O....####',
    '######,,................######',
    '#########............#########',
    '##############################',
    '##############################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'wt_yard', spawn: { x: 28, y: 10 } },
    { x: 29, y: 8, w: 1, h: 2, to: 'dn_long_barrow', spawn: { x: 1, y: 12 } },
  ],

  // (27 Nov 2026) No scenes on the floor any more: the pond is an optional look (the ripples, below).
  cutscenes: [
  ],

  textFile: 'interactions/downs.txt',
  props: [
    // Where the bank slopes into the water: somewhere to dip a can (Nettle's errand).
    { sprite: 'dn_harebells', x: 9, y: 5, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true, text: 'harebells' },
    { sprite: 'dn_harebells', x: 20, y: 12, animation: 'dn_harebells', speed: 0.45, walkable: true, decor: true },
    { sprite: 'dn_harebells', x: 12, y: 12, animation: 'dn_harebells', speed: 0.55, walkable: true, decor: true },
    { sprite: 'dn_skull', x: 25, y: 11, walkable: true, flat: true, text: 'sheep_skull' },
    { sprite: 'cl6_tuft', x: 18, y: 5, walkable: true, decor: true },
    // (draft, 27 Nov 2026) Optional: Z on the ripples at the west edge (from 10,8 or 11,7) plays the_dew_pond
    // (Bramble drinks like a horse, and gets the hiccups). After it, the pond reads as usual.
    { sprite: 'mw_ripples', x: 11, y: 8, text: 'dn_pond', flat: true, walkable: true, animation: 'mw_ripples', speed: 0.22, notice: true, playScene: 'the_dew_pond', until: 'the_dew_pond' },
    { sprite: 'dn_dip', x: 15, y: 12, text: 'dew_dip', gives: 'dew_pond_water', after: 'nettles_errand', taken: { gone: true } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag_tree_b', x: 15, y: 2, decor: true },
    { sprite: 'al_log', x: 22, y: 3, decor: true },
    { sprite: 'rv_reeds_b', x: 15, y: 5, walkable: true, decor: true },
    { sprite: 'rv_reeds_b', x: 16, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_fern', x: 4, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 4, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 18, y: 13, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  // None: somewhere to stop.
  npcs: [],
};
