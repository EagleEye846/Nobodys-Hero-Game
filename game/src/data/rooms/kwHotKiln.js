// THE HOT KILN: a low yard under the works' high loading ledge, where the carts were loaded from above.
// Between the yard and the foot of the ledge runs the old flue trench, still smouldering (hot cracks):
// no way up. A small kiln stands in the yard, its door open, cold; beside it an iron grate over its
// flue. HOT AIR TEACH: a heap of clinker in the west of the yard is still smouldering from the last
// firing; Bramble takes an ember from it (as in the buried woods), carries it to the kiln, and lights
// it. The heat comes up out of the grate, Ves opens her umbrella into it, and up you all go, hand in
// hand (the mountain's old geysers), onto the ledge (`hot_air`: Z on the bricks up there, optional). Along the ledge to
// the loading bay and out. A purse at the ledge's west end. A wobblepot in the yard's east end.
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  bank top   W  bank face   .  ash over clay   ,  scoured clay   :  brick
//   m / M  brick wall top / face   *  a hot crack   b / B  step and loading ledge (12 / 24 high)

export const KW_HOT_KILN = {
  id: 'kw_hot_kiln',
  name: 'THE HOT KILN',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.45, haze: 0.45, embers: 1.4 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // The ember: from the clinker in the west of the yard to the kiln is about a dozen steps.
  embers: { reach: 16 },

  tiles: [
    '################################',
    '#####mmmmmmmmmmmmmmmmmmmmmmmmmm#',
    '#####MMMMMMMMMMMMMMMMMMMMMMMMMM#',
    '#####BBBBBBBBBBBBBBBBBBBBb:::::#',
    '#####BBBBBBBBBBBBBBBBBBBBb::::::',
    '#####BBBBBBBBBBBBBBBBBBBBb::::::',
    '#####BBBBBBBBBBBBBBBBBBBBb:::::#',
    '#####*********************mmmmm#',
    '#####.....................MMMMM#',
    '#W........::::::::::::.........#',
    '#.........::::::::::::.........#',
    '#.........::::::::::::.........#',
    ',,,,,,,,,,::::::::::::.........#',
    ',,,,,,,,,,,....................#',
    ',,,,,,,,,,,....................#',
    '#..............................#',
    '#..............................#',
    '#######.................########',
    '################################',
    '################################',
  ],

  playerStart: { x: 1, y: 13 },

  doors: [
    { x: 0, y: 12, w: 1, h: 3, to: 'kw_chimney_field', spawn: { x: 38, y: 13 } },
    { x: 31, y: 4, w: 1, h: 2, to: 'kw_pug_mill', spawn: { x: 1, y: 9 } },
  ],

  // HOT AIR: the grate beside the kiln lifts you onto the ledge while the kiln is lit (kilnworks.js).
  gusts: [
    { x: 16, y: 9, to: { x: 16, y: 4 }, hot: 'kiln' },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `hot_air` is optional now: Z on the bricks at the back of the ledge (props below).
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The kiln, and the grate over its flue.
    { sprite: 'kw_kiln', x: 13, y: 9, brazier: 'kiln', text: 'small_kiln' },
    { sprite: 'kw_grate', x: 16, y: 9, walkable: true, flat: true, text: 'grate' },
    // The clinker from the last firing, still smouldering.
    { sprite: 'el_smoulder', x: 5, y: 14, text: 'clinker', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    // The loading ledge: a purse at its west end, a cart's worth of bricks waiting at the bay.
    { sprite: 'gold_pouch', x: 6, y: 3, text: 'ledge_pouch', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'kw_brick_stack', x: 29, y: 3 },
    { sprite: 'kw_brick_cart', x: 27, y: 6, text: 'brick_cart_bay' },
    // (draft, 27 Nov 2026) The rest of the cart's load, still up on the ledge, against the back wall. Z on it the first
    // time plays `hot_air`; after that, its own words.
    { sprite: 'kw_brick_stack', x: 23, y: 3, text: 'ledge_bricks', after: 'hot_air' },
    { sprite: 'kw_brick_stack', x: 23, y: 3, text: 'ledge_bricks', notice: true, playScene: 'hot_air', until: 'hot_air' },
    { sprite: 'kw_saggars_low', x: 21, y: 4 },
    { sprite: 'kw_chimney_short', x: 10, y: 2 },
    { sprite: 'kw_shards', x: 23, y: 15, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'kw_harness', x: 28, y: 9, decor: true },
    { sprite: 'cl6_tuft', x: 22, y: 9, walkable: true, decor: true },
    { sprite: 'kw_shards', x: 22, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'kw_shards_b', x: 30, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 30, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', m: 'kw_wall', M: 'kw_wall', ':': 'kw_yard', ',': 'kw_clay', B: 'kw_ledge', b: 'kw_ledge' },

  // A wobblepot in the yard's east end (x 24-29, row 13), off the way from the clinker to the kiln.
  npcs: [
    { enemy: 'wobblepot', x: 26, y: 13, patrol: [24, 29], behaviour: 'patrol' },
  ],
};
