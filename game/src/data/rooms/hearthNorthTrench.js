// THE NORTH TRENCH: the last of Hearth (Chapter 6, area 2), the trench the folk dug north out of
// the square toward the fields, deeper and narrower as it goes. The last house, its step still
// swept though nobody lives there. Haw, an old heron, watches the north from a tower made of
// doors nailed up the bank; the warning board by it is scratched in fives, a mark for every night
// the clouds over the north went that colour. At the top the digging stops at a rope.
// Going up the first time: the_north_trench (Haw tells you about the north, and about the sky
// at night; nobody knows what burned the land, and nobody says). The way on, past the rope, is
// the buried woods and fields (area 3). No monsters (a town). (draft, 22 November 2026)
// Tile key (src/overworld/hearthTiles.js, hearth):
//   #  the drift   W  a dug face   e  eaves   a / w  the last house   8  its shut door   .  ash

// Haw and the letters from under the linden: one of them is Tom Ashby's. (draft)
const TOMS_LETTER = [
  { needs: ['has:hundred_year_letters', '!q_haw_letters'], set: 'q_haw_letters', text: 'letters' },
];

export const HEARTH_NORTH_TRENCH = {
  id: 'hearth_north_trench',
  name: 'THE NORTH TRENCH',
  area: 'hearth',
  music: 'hearth',
  ambience: 'ash_waste',
  weather: 'ash_light',
  vesWell: true,

  tiles: [
    '#######..#########',
    '#######..#########',
    '#####WW..WW#######',
    '####WWW..WWW######',
    '####W......WW#####',
    '###W........W#####',
    '###W.........W####',
    '###..........W####',
    '###...........####',
    '###...........####',
    '###...........####',
    '###..........W####',
    '##eeeee.......####',
    '#Waaaaa.......####',
    '#Waa8aa.......####',
    '#.............####',
    '#...........,.####',
    '##............####',
    '###...........####',
    '###...........####',
    '####..........####',
    '####.........#####',
    '#####........#####',
    '#####.......######',
    '######......######',
    '######.....#######',
    '######.....#######',
    '#######....#######',
    '#######....#######',
    '#######....#######',
    '#######....#######',
    '#######....#######',
  ],

  playerStart: { x: 8, y: 30 },

  doors: [
    { x: 7, y: 31, w: 4, h: 1, to: 'hearth_old_square', spawn: { x: 22, y: 1 } },
    // (draft, 23 Nov) The way on north, past the rope: area 3, the buried woods and fields (its first room).
    { x: 7, y: 0, w: 2, h: 1, to: 'aw_last_lane', spawn: { x: 11, y: 20 } },
  ],

  // Haw's warning, on the way up (well below the tower and the board).
  cutscenes: [
    // (27 Nov 2026) banter_our_step is now an optional look: Z on Tom Ashby's broom (6,15), below.
    { x: 4, y: 20, w: 10, h: 1, scene: 'the_north_trench' },
    // (draft, 26 Nov 2026) Mr Penny's letters reach Haw (src/data/scenes/hearthLater.js): in front of him, carrying the bundle.
    // (27 Nov 2026) A band right across the trench at row 15, just past Haw, so it catches you coming down from
    // the north (where the letters come from) or up from the square.
    { x: 1, y: 15, w: 13, h: 1, scene: 'the_post_gets_through', gear: 'penny_letters', after: 'the_north_trench' },
  ],

  textFile: 'interactions/hearth.txt',
  props: [
    { sprite: 'hd_watch_tower', x: 11, y: 10, text: 'north_tower' },
    { sprite: 'hd_haw', x: 10, y: 12, npc: 'hearth_haw', animation: 'hd_haw', speed: 0.6, quest: TOMS_LETTER, after: 'the_north_trench' },
    { sprite: 'hd_warning_board', x: 4, y: 8, text: 'north_board' },
    // The last house's step, swept.
    { sprite: 'hd_swept_step', x: 3, y: 15, walkable: true, flat: true, decor: true },
    // (draft, 27 Nov 2026) Optional, after Haw's warning: Z on the broom plays banter_our_step (Bramble sweeps
    // Tom Ashby's step, and the cat off it). It comes first, so it takes the press while it's there.
    { sprite: 'hd_broom_lean', x: 6, y: 15, text: 'north_broom', notice: true, playScene: 'banter_our_step', after: 'the_north_trench', until: 'banter_our_step' },
    { sprite: 'hd_broom_lean', x: 6, y: 15, text: 'north_broom' },
    // Where the digging stops.
    // (draft, 23 Nov) You step over the rope now: the way on north is open (walkable).
    { sprite: 'hd_last_rope', x: 7, y: 3, text: 'north_rope', animation: 'hd_last_rope', speed: 0.5, walkable: true },
    { sprite: 'hd_chimney', x: 14, y: 22, text: 'hearth_chimney', animation: 'hd_chimney', speed: 0.4 },
    // (draft, 23 Nov 2026) Chapter 6 life pass: small things for a bare patch of floor (cl6_*).
    { sprite: 'hd_pots_a', x: 2, y: 15, decor: true },
    { sprite: 'cl6_cat', x: 5, y: 15, decor: true, cast: 'step_cat' },
    { sprite: 'cl6_chalk', x: 8, y: 23, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_shovel', x: 4, y: 18, decor: true },
    { sprite: 'hd_pots_a', x: 2, y: 15, decor: true },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // a lantern on its post by Tom Ashby's step, a woodpile down the lane, and a bird table out in the trench
    // with sparrows at it.
    { sprite: 'cl6_lantern_post', x: 7, y: 12, animation: 'cl6_lantern_post', speed: 0.22, glow: [{ dx: 4, dy: -22, bloom: 12, strength: 0.65, flicker: 0.4, color: '255, 156, 68' }, { dx: 4, dy: -4, pool: 44, strength: 0.5, flicker: 0.3, color: '255, 156, 68' }], decor: true },
    { sprite: 'cl6_woodpile', x: 11, y: 22, decor: true },
    { sprite: 'cl6_bird_table', x: 12, y: 9, animation: 'cl6_bird_table', speed: 0.35, text: 'cl6_bird_table' },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'hearth_drift', W: 'hearth_face', e: 'hearth_eaves', a: 'north_house', w: 'north_house_window', 8: 'north_house_door' },

  // None: a town.
  npcs: [],
};
