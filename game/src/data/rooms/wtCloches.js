// THE CLOCHE GARDEN: inside a flint wall behind the Watch, rows of glass bells, and under every one of them,
// green: lettuce, beans on twigs, a little apple tree no higher than your hand. The downs were green once.
// The Watch keeps some green, for when it's wanted. Calm. Nettle's errand (`nettles_errand`): water from the
// dew pond for the cloches; bring it back (`nettles_errand_done`). PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const WT_CLOCHES = {
  id: 'wt_cloches',
  name: 'THE CLOCHE GARDEN',
  area: 'ashroad',
  titleArea: 'watch',
  tileLook: 'downs',
  // (draft) "Somebody's Still Up" (watchTheme.js): the Watch's hymn on the old harmonium, the downs' tune made plain.
  music: 'watch',
  ambience: 'ash_station',
  weather: { kind: 'ash_light', flakes: 0.2, haze: 0.12, gusts: 0.7, embers: 0.05 },
  battleArea: 'ashroad_flats',
  vesWell: true,

  tiles: [
    '#WWWWWWWWWWW::WWWWWWWWWWW#',
    '#fffffffffff::fffffffffff#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#f..........::..........f#',
    '#ffffffffffffffffffffffff#',
    '##########################',
  ],

  playerStart: { x: 12, y: 1 },

  doors: [
    { x: 12, y: 0, w: 2, h: 1, to: 'wt_yard', spawn: { x: 14, y: 18 } },
  ],

  cutscenes: [
    // (27 Nov 2026) Both on a band right across the garden at row 2, just in from the gate (12,1).
    { x: 2, y: 2, w: 22, h: 1, scene: 'nettles_errand' },
    { x: 2, y: 2, w: 22, h: 1, scene: 'nettles_errand_done', gear: ['dew_pond_water'] },
  ],

  textFile: 'interactions/watch.txt',
  props: [
    { sprite: 'wt_cloche_b', x: 4, y: 4, text: 'cloche' },
    { sprite: 'wt_cloche', x: 6, y: 4, text: 'cloche' },
    { sprite: 'wt_cloche_c', x: 8, y: 4, text: 'cloche' },
    { sprite: 'wt_cloche_b', x: 16, y: 4, text: 'cloche' },
    { sprite: 'wt_cloche', x: 18, y: 4, text: 'cloche' },
    { sprite: 'wt_cloche_c', x: 20, y: 4, text: 'cloche' },
    { sprite: 'wt_cloche_c', x: 4, y: 7, text: 'cloche' },
    { sprite: 'wt_cloche_b', x: 6, y: 7, text: 'cloche' },
    { sprite: 'wt_cloche', x: 8, y: 7, text: 'cloche' },
    { sprite: 'wt_cloche_c', x: 16, y: 7, text: 'cloche' },
    { sprite: 'wt_cloche_b', x: 18, y: 7, text: 'cloche' },
    { sprite: 'wt_cloche', x: 20, y: 7, text: 'cloche' },
    { sprite: 'wt_cloche', x: 4, y: 10, text: 'cloche' },
    { sprite: 'wt_cloche_c', x: 6, y: 10, text: 'cloche' },
    { sprite: 'wt_cloche_b', x: 8, y: 10, text: 'cloche' },
    { sprite: 'wt_cloche', x: 16, y: 10, text: 'cloche' },
    { sprite: 'wt_cloche_c', x: 18, y: 10, text: 'cloche' },
    { sprite: 'wt_cloche_b', x: 20, y: 10, text: 'cloche' },
    { sprite: 'wt_butt', x: 22, y: 11, text: 'garden_butt' },
    { sprite: 'wt_nettle', x: 14, y: 6, npc: 'watch_nettle', animation: 'wt_nettle', speed: 0.45 },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_snag', x: 23, y: 2, decor: true },
    { sprite: 'aw_flowers_blue', x: 4, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 3, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 16, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'dn_skull', x: 12, y: 12, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  npcs: [],
};
