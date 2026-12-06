// THE TRAY RUN: off the old square (Chapter 6, area 2), the biggest drift in Hearth, one long
// slope from a shelf up by the roofs right down to the bottom of the dig, and Hearth's kids
// slide down it on their mothers' tea trays all day long, and trudge back up the side dragging
// them on strings (the kids and the ride: src/overworld/hearthLife.js, `trayRun`). There is a
// line scratched across the bottom and a post with a rag on it for the finish. A spare tray at
// the top: Z on it and the three of you go down. Midge sits up there on her tray and doesn't
// slide: she looks up, holding a wooden reel with no string on it (a hook for the star guardian,
// not decided: notes/docs/ch6-star-guardian-draft-2026-11-22.md). The first time in: the_tray_run.
// A climb up the side to the top (steps of the drift). No monsters (a town). (draft)
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a dug face   b / B  the slope's steps and the shelf at the top   .  ash

// (draft, 28 Nov 2026) Midge's reel is her scene now (midges_kite, src/data/scenes/kiteTrail.js): the first Z on her
// plays it, and she gives you Gran-gran's reel (kite_reel). The old two-talk quest is gone.

export const HEARTH_TRAY_RUN = {
  id: 'hearth_tray_run',
  name: 'THE TRAY RUN',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  weather: 'ash_light',
  vesWell: true,

  tiles: [
    '##################WWWWWWWWW###',
    '#################WWWWWWWWWW###',
    '################WWBBBBBBBBB###',
    '###############WWBBBBBBBBBB###',
    '##############WWBBBBBBBBBBB###',
    '#############WWbBBBBBBBBBBB###',
    '############WWbbBBBBBBbbbBB###',
    '###########WWbbbbBBBBbbbbbB###',
    '##########WWbbbbbbbbbbbbbb####',
    '#########WWbbbbbbbbbbbbbbb####',
    '########WWbbbbbbbbbbbb.bbbW###',
    '#######WWbbbbbbbbbbb.....bW###',
    '######WWbbbbbbbbbb.........###',
    '#####WWbbbbbbbbb...........###',
    '####WWbbbbbbb..............###',
    '###WW.........,............###',
    'WWWW.......................W##',
    'WWW........................W##',
    '..............................',
    '..............................',
    '##..........,..............###',
    '####......................####',
    '##############################',
    '##############################',
  ],

  playerStart: { x: 1, y: 18 },

  doors: [
    { x: 0, y: 18, w: 1, h: 2, to: 'hearth_old_square', spawn: { x: 32, y: 10 } },
    // (draft, 24 Nov 2026) East along a trench at the bottom of the run, to the back of the town (chapter 6's
    // ending, "Home again": home_east_drifts, where you come down off the drifts after the Cinderwyrm).
    { x: 29, y: 18, w: 1, h: 2, to: 'home_east_drifts', spawn: { x: 1, y: 9 } },
  ],

  // The kids' run, top to bottom ([x, y, how high off the floor]), and the way they trudge back up.
  trayRun: {
    path: [[22, 4, 24], [19, 6, 24], [16, 8, 12], [12, 11, 12], [9, 13, 12], [6, 15, 0], [4, 18, 0]],
    up: [[4, 18, 0], [12, 18, 0], [20, 15, 0], [22, 11, 0], [22, 10, 0], [23, 9, 12], [23, 7, 12], [22, 5, 24], [22, 4, 24]],
    kids: ['hd_kid_tray_a', 'hd_kid_tray_b'],
    seconds: 3.4,
    upSeconds: 9,
  },

  cutscenes: [
    { x: 3, y: 17, w: 1, h: 4, scene: 'the_tray_run' },
    // (draft, 23 Nov 2026) Home with Highflyer (chapter 6's star guardian, spared or beaten): Midge gets it back.
    { x: 3, y: 17, w: 1, h: 4, scene: 'kite_comes_home', gear: 'highflyer_kite' },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // The spare tray at the top.
    { sprite: 'hd_tray_b', x: 23, y: 4, text: 'tray_spare', trayRide: true },
    // Midge, on her tray, looking up. Gran-gran's reel, strung new (kite_reel), is the key to bringing Highflyer
    // down (the star detour).
    // (draft, 28 Nov 2026) The first Z plays her scene (midges_kite); then her lap is empty till the kite comes home
    // (kite_comes_home), when she has the reel back.
    { sprite: 'hd_midge', x: 19, y: 3, npc: 'hearth_midge', animation: 'hd_midge', speed: 0.6, idle: false, playScene: 'midges_kite', until: ['midges_kite', 'kite_comes_home'] },
    { sprite: 'hd_midge_empty', x: 19, y: 3, npc: 'hearth_midge', animation: 'hd_midge_empty', speed: 0.6, idle: false, after: 'midges_kite', until: 'kite_comes_home' },
    { sprite: 'hd_midge', x: 19, y: 3, npc: 'hearth_midge', animation: 'hd_midge', speed: 0.6, idle: false, after: 'kite_comes_home' },
    // (draft) Home: the kite rests by her, rolled up, till the green comes (kite_comes_home).
    { sprite: 'gh_updraft', x: 21, y: 3, animation: 'gh_kite_dark', speed: 0.3, after: 'kite_comes_home', text: 'kite_home', walkable: true },
    // The finish.
    { sprite: 'hd_finish_flag', x: 6, y: 16, text: 'tray_flag', animation: 'hd_finish_flag', speed: 0.4 },
    { sprite: 'hd_tray_c', x: 9, y: 19, text: 'tray_dropped', walkable: true, flat: true },
    // (draft, 23 Nov 2026) Star lore: a child's chalk drawing low on the trench wall by the way in.
    { sprite: 'stl_chalk_star', x: 1, y: 17, text: 'star_chalk' },
    // Shaken out of somebody's pocket on the way down.
    { sprite: 'gold_pouch', x: 24, y: 20, text: 'tray_pouch', gold: 60, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'hd_chimney', x: 27, y: 13, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.44 },
    { sprite: 'ar_buried_roof', x: 8, y: 6, text: 'hearth_roof' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_chalk', x: 20, y: 18, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_mitten', x: 15, y: 17, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_shovel', x: 26, y: 17, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a bench of pots for whoever watches the run, and a woodpile, both along the bottom, clear of the slide
    // and the climb back up.
    { sprite: 'cl6_bench_pots', x: 14, y: 21, text: 'cl6_bench_tray' },
    { sprite: 'cl6_woodpile', x: 22, y: 21, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'hearth_drift', W: 'hearth_face', B: 'tray_slope', b: 'tray_slope' },

  // None: a town.
  npcs: [],
};
