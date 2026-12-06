// THE WATCH YARD: a walled yard on the highest down, the Watch's tower at its head, the wardens' cottages
// either side under thatch gone grey. Flint walls, the yard paved with chalk where the feet go. The family
// who keep the Watch: Warden Mabb, an old barn owl (up the tower); her son Tor, who keeps the stores at a
// trestle under the east cottage's eaves (THE WATCH STORES); and his girl Nettle (in the garden). The west cottage is the
// bunkhouse (rest, save); a gate in the south wall goes into the cloche garden. `the_watch` as you come in
// out of the whiteout. No monsters. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/downsTiles.js, the downs' look):
//   #  the top of a down   W  a chalk face   .  old turf   ,  ash drift   :  the chalk track   q  deep drift
//   O  a sarsen stone   R  fallen flints   f  a flint wall   b / B  chalk banks (12 / 24 high)
//   ~  the dew pond   /  the scarp (the land drops away)   X  the horse's lines, under the drift

export const WT_YARD = {
  id: 'wt_yard',
  name: 'THE WATCH YARD',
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
    '##############################',
    '##############################',
    '##############################',
    '##############################',
    '#W##WWWWWWWWWWWWWWWWWWWWWW##W#',
    '#fWW......................WWf#',
    '#f............::............f#',
    '#f............::............f#',
    '#f............::............f#',
    'Wf............::............fW',
    '::::::::::::::::::::::::::::::',
    '::::::::::::::::::::::::::::::',
    '#f............::............f#',
    '#f............::............f#',
    '#f...,,,,,....::.....,,,,,..f#',
    '#f..,,,,,,,...::....,,,,,,,.f#',
    '#f...,,,,,....::.....,,,,,..f#',
    '#f............::............f#',
    '#fffffffffffff::fffffffffffff#',
    '##############::##############',
    '##############::##############',
    '##############::##############',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'dn_whiteout', spawn: { x: 38, y: 10 } },
    { x: 29, y: 10, w: 1, h: 2, to: 'dn_dew_pond', spawn: { x: 1, y: 8 } },
    // The tower's door.
    { x: 14, y: 6, w: 1, h: 1, to: 'wt_tower', spawn: { x: 7, y: 10 } },
    // The bunkhouse door (the west cottage).
    { x: 5, y: 7, w: 1, h: 1, to: 'wt_bunkhouse', spawn: { x: 9, y: 10 } },
    // The garden gate.
    { x: 14, y: 21, w: 2, h: 1, to: 'wt_cloches', spawn: { x: 12, y: 1 } },
  ],
  // (draft, 29 Nov 2026) The Whiteout's fog spilling out of the way on west (fogLeak.js).
  fogLeak: [{ x: 0, y: 10, h: 2, dir: 'right', reach: 7 }],

  cutscenes: [
    // In out of the white.
    // (draft, 5 Dec 2026) Rows 6-17, fence to fence: the yard either side of the road went round it.
    { x: 3, y: 6, w: 1, h: 12, scene: 'the_watch' },
  ],

  textFile: 'interactions/watch.txt',
  props: [
    // The tower, its door at (14, 6).
    { sprite: 'wt_tower', x: 13, y: 5, text: 'tower' },
    // The west cottage (the bunkhouse, its door at (5, 7)) and the east cottage, with the stores under its eaves.
    { sprite: 'wt_cottage', x: 3, y: 6, text: 'bunkhouse_front' },
    { sprite: 'wt_cottage_b', x: 21, y: 6, text: 'east_cottage' },
    { sprite: 'wt_tor', x: 22, y: 8, shop: 'watch_stores', animation: 'wt_tor', speed: 0.4 },
    { sprite: 'wt_stores', x: 21, y: 9, shop: 'watch_stores' },
    { sprite: 'wt_butt', x: 8, y: 8, text: 'water_butt' },
    { sprite: 'wt_cloche', x: 18, y: 15, text: 'yard_cloche', animation: 'wt_cloche', speed: 0.6 },
    { sprite: 'dn_hurdles', x: 24, y: 15, text: 'hurdles' },
    { sprite: 'dn_harebells', x: 4, y: 16, animation: 'dn_harebells', speed: 0.5, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_lean_snag', x: 10, y: 5, decor: true },
    { sprite: 'al_fence_bit', x: 26, y: 6, decor: true },
    { sprite: 'al_snag', x: 18, y: 5, decor: true },
    { sprite: 'dn_harebells', x: 14, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_green_patch', x: 15, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 27, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'aw_flowers_white', x: 8, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 9, y: 13, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'dn_down', W: 'dn_chalk', O: 'dn_sarsen', R: 'dn_flints', f: 'dn_wall', b: 'dn_bank', B: 'dn_bank', q: 'dn_deep', '~': 'dn_pond', '/': 'dn_scarp', X: 'dn_horse_line' },

  npcs: [],
};
