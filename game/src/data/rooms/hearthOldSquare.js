// THE OLD SQUARE: Hearth's square (Chapter 6, area 2), dug out as a great round bowl in the
// drift, its rim in rings like the inside of a cup, the old cobbles uncovered in the middle.
// What still shows of the square as it was: the top of the clock tower (stopped at ten past four),
// the stone hare's ears, the linden's burnt crown, two market poles. On an easel at the bowl's
// rim, the old picture of the square, painted the summer before the fire.
// THEN AND NOW, TAUGHT HERE: Z on the picture shows the square as it was (square_then, the
// vision hearth_square_then: src/overworld/hearthVisions.js), with the same clock and hare and
// tree where they still are. Children are burying something at the linden's foot, on the side
// toward the clock. Of the soft mounds round the square, that one has it: Bramble digs it up
// (digging, taught in the cellar row) and it's opened there and then (hundred_years): in it, letters written to whoever opened
// it in a hundred years. The other mounds have small things in them.
// No monsters (a town). (draft, 22 November 2026)
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a dug face   b / B  the bowl's rings   .  ash   X  the old cobbles

export const HEARTH_OLD_SQUARE = {
  id: 'hearth_old_square',
  name: 'THE OLD SQUARE',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  weather: 'ash_light',
  vesWell: true,

  tiles: [
    '######################..##########',
    '#######WWWWWWWWWWWWWWW..WWWWW#####',
    '#####WWWWWWWWWWWWWWWWW..WWWWWWW###',
    '####WWWBBBBBBBBBBBBBBB..BBBBBWWW##',
    '###WWBBBBBBBBBBBBBBBBB..BBBBBBBWW#',
    '###WBBBbbbbbbbbbbbbbbb..bbbbbBBBW#',
    '##WBBbbbbbbbbbbbbbbbbb..bbbbbbbBB#',
    '##WBBbb..................bbbbbbBB#',
    'WWBBbb.....................bbbbBBW',
    'WWBBbb.....XXXXXXXXXXX......bbbBBW',
    '.........XXXXXXXXXXXXXXX..........',
    '.........XXXXXXXXXXXXXXX..........',
    '##BBbb...XXXXXXXXXXXXXXX....bbbBB#',
    '##BBbb.....XXXXXXXXXXX......bbbBB#',
    '##BBbbb....................bbbBBB#',
    '###BBbbbb................bbbbBBB##',
    '###BBBbbbbbbbbbbbbbbbbbbbbbbBBB###',
    '####BBBBBBBBBBBBBBBBBBBBBBBBBB####',
    '######BBBBBBBBBBBBBBBBBBBBBBB#####',
    '##################################',
    '##################################',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    // Back down through the cellars into Thimble's kitchen (28 Nov 2026: the house on the cellar row has an inside now).
    { x: 0, y: 10, w: 1, h: 2, to: 'hearth_thimbles_kitchen', spawn: { x: 10, y: 4 } },
    { x: 22, y: 0, w: 2, h: 1, to: 'hearth_north_trench', spawn: { x: 8, y: 30 } },
    { x: 33, y: 10, w: 1, h: 2, to: 'hearth_tray_run', spawn: { x: 1, y: 18 } },
  ],

  // Coming up out of the cellar the first time: the square, and nobody in it.
  cutscenes: [
    // (27 Nov 2026) None now. the_old_square is an optional look (Z on the lantern by the way in, 6,9) and so is
    // banter_light_cobbles (Z on the boot by the cobbles, 10,14). The easel gets a "!" instead.
    // (draft, 5 Dec 2026) Patrick: the arrival plays for sure again. A band right across the way up out of the cellar
    // (x 3, rows 6-16, the floor and the blocks either side), so the_old_square plays as you come into the square.
    // Not on the way home (the woods on, or the dragon beaten). The lantern's "!" copy below only shows for a save
    // that somehow hasn't seen it; the clock keeps its own words (square_clock) either way.
    { x: 3, y: 6, w: 1, h: 11, scene: 'the_old_square', until: ['woods_under_ash', 'dragon_beaten'] },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    // What still shows.
    { sprite: 'hd_clock_top', x: 11, y: 4, text: 'square_clock' },
    { sprite: 'hd_hare_ears', x: 3, y: 13, text: 'square_hare' },
    { sprite: 'hd_linden_top', x: 25, y: 7, text: 'square_linden' },
    { sprite: 'hd_stall_poles', x: 8, y: 16, text: 'square_stalls' },
    // The old picture, on its easel: then and now.
    { sprite: 'hd_easel', x: 14, y: 14, text: 'square_picture', playScene: 'square_then', notice: true },
    // The soft mounds. The one at the linden's foot, on the clock side, has the tin box.
    { sprite: 'hd_soft_mound', x: 24, y: 8, dig: 'mound', text: 'square_mound', digSets: 'square_box_dug', digScene: 'hundred_years' },
    { sprite: 'hd_soft_mound', x: 12, y: 8, dig: 'mound', text: 'square_mound', digText: 'mound_clock' },
    { sprite: 'hd_soft_mound', x: 7, y: 12, dig: 'mound', text: 'square_mound', digText: 'mound_hare' },
    { sprite: 'hd_soft_mound', x: 19, y: 13, dig: 'mound', text: 'square_mound', digText: 'mound_middle' },
    { sprite: 'hd_soft_mound', x: 29, y: 12, dig: 'mound', text: 'square_mound', digText: 'mound_far' },
    // The tin box, dug up and opened (hundred_years plays the moment Bramble digs it out).
    { sprite: 'hd_tin_box_open', x: 24, y: 8, text: 'square_box_open', after: 'hundred_years' },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'cl6_chalk', x: 20, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_shovel', x: 26, y: 14, decor: true },
    // (draft, 27 Nov 2026) Optional, after the square scene: Z on the boot by the cobbles plays banter_light_cobbles
    // (Bramble hops the dark cobbles only; Ves walks the light ones). It comes first, so it takes the press.
    { sprite: 'cl6_boot', x: 10, y: 14, flat: true, text: 'square_cobbles', notice: true, playScene: 'banter_light_cobbles', after: 'the_old_square', until: 'banter_light_cobbles' },
    { sprite: 'cl6_boot', x: 10, y: 14, walkable: true, flat: true, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // two lanterns on posts where the square opens out, and a bench of pots along the south side, so it looks
    // kept.
    // (draft, 27 Nov 2026) Optional: Z on the lantern by the way in plays the_old_square (a lit lamp in an empty
    // square; Bramble calls hello into it). It comes first, so it takes the press while it's there.
    { sprite: 'cl6_lantern_post', x: 6, y: 9, text: 'square_cobbles', notice: true, playScene: 'the_old_square', until: 'the_old_square', animation: 'cl6_lantern_post', speed: 0.22 },
    { sprite: 'cl6_lantern_post', x: 6, y: 9, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_lantern_post', x: 27, y: 9, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_bench_pots', x: 11, y: 15, text: 'cl6_bench_square' },
    // (draft, 28 Nov 2026) The kite's trail (src/data/scenes/kiteTrail.js): Midge's lost-kite notice, on a stick by
    // the way to the tray run. One of its four clues (kite_clue_notice).
    { sprite: 'gh_lost_notice', x: 26, y: 12, text: 'lost_kite_notice', sees: 'kite_clue_notice', notice: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'hearth_drift', W: 'hearth_face', B: 'square_rim', b: 'square_rim', X: 'square_cobbles' },

  // None: a town.
  npcs: [],
};
