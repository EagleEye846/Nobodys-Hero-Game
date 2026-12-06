// THE DRYING SHEDS: two long open sheds either side of the works' lane, their brick floors lined with
// racks of grey unfired pots, row on row, left to dry for a firing that never came. `the_thumbprint`
// plays as you come along the lane (x 15): Bramble finds a pot set apart at the end of a shelf with a
// child's thumbprint pressed into its side. A purse at the back of the north shed. A brickbat in the
// lane's east end. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  bank top   W  bank face   .  ash over clay   ,  scoured clay   :  brick floor

export const KW_DRYING_SHEDS = {
  id: 'kw_drying_sheds',
  name: 'THE DRYING SHEDS',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_waste',
  weather: { kind: 'ash_still', flakes: 0.4, haze: 0.4 },
  battleArea: 'ashroad_road',
  vesWell: true,

  tiles: [
    '####################################',
    '####################################',
    '###WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW###',
    '##W..............................W##',
    '#W..::::::::::::::::::::::::::::..W#',
    '#...::::::::::::::::::::::::::::...#',
    '#...::::::::::::::::::::::::::::...#',
    'W...::::::::::::::::::::::::::::...W',
    'W.......,.........,..........,.....W',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#.......,.........,..........,.....#',
    '#...::::::::::::::::::::::::::::...#',
    '#...::::::::::::::::::::::::::::...#',
    '#...::::::::::::::::::::::::::::...#',
    '##..::::::::::::::::::::::::::::..##',
    '###..............................###',
    '####################################',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 9, w: 1, h: 2, to: 'kw_bottle_kilns', spawn: { x: 32, y: 9 } },
    { x: 35, y: 9, w: 1, h: 2, to: 'kw_chimney_field', spawn: { x: 1, y: 12 } },
  ],

  cutscenes: [
    // (draft, 27 Nov 2026) `the_thumbprint` is optional now: Z on the prop it's about (props below).
    // (draft, 30 Nov 2026) Ferris at the first rack, trying on a pot (src/data/scenes/ch6Moments.js). Once; not after the dragon.
    { x: 4, y: 3, w: 1, h: 14, scene: 'ferris_tries_a_helm', until: ['ferris_at_the_line', 'dragon_wakes'] },
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The north shed: racks along it, aisles between.
    { sprite: 'kw_pot_rack', x: 5, y: 6, text: 'pot_rack' },
    { sprite: 'kw_pot_rack', x: 10, y: 6, text: 'pot_rack' },
    { sprite: 'kw_pot_rack', x: 15, y: 6, text: 'pot_rack' },
    { sprite: 'kw_pot_rack', x: 20, y: 6, text: 'pot_rack' },
    { sprite: 'kw_pot_rack', x: 25, y: 6, text: 'pot_rack' },
    // The south shed, and at the end of one low shelf the pot with the thumbprint.
    { sprite: 'kw_pot_rack', x: 6, y: 13, text: 'pot_rack' },
    { sprite: 'kw_pot_rack', x: 11, y: 13, text: 'pot_rack' },
    // (draft, 27 Nov 2026) Z on it plays `the_thumbprint` the first time; after that, its own words.
    { sprite: 'kw_pot_rack_thumb', x: 17, y: 13, text: 'thumb_pot', after: 'the_thumbprint' },
    { sprite: 'kw_pot_rack_thumb', x: 17, y: 13, text: 'thumb_pot', notice: true, playScene: 'the_thumbprint', until: 'the_thumbprint' },
    { sprite: 'kw_pot_rack', x: 22, y: 13, text: 'pot_rack' },
    { sprite: 'kw_pot_rack', x: 27, y: 13, text: 'pot_rack' },
    // At the back of the north shed.
    { sprite: 'gold_pouch', x: 31, y: 4, text: 'sheds_pouch', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'kw_brick_stack', x: 2, y: 5 },
    { sprite: 'kw_shards_b', x: 32, y: 15, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 9 pieces (4 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'kw_saggars', x: 25, y: 3, decor: true },
    { sprite: 'kw_saggars_low', x: 15, y: 3, decor: true },
    { sprite: 'kw_slate', x: 20, y: 3, decor: true },
    { sprite: 'kw_brick_cart', x: 8, y: 3, decor: true },
    { sprite: 'cl6_tuft', x: 30, y: 16, walkable: true, decor: true },
    { sprite: 'kw_shards', x: 29, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'kw_shards_b', x: 26, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_crow', x: 21, y: 3, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_green_patch', x: 27, y: 3, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', ':': 'kw_shed_floor', ',': 'kw_clay' },

  // A brickbat in the lane's east end (x 26-32, row 8), clear of the scene's walk (x 15-19, rows 8-12).
  npcs: [
    { enemy: 'brickbat', x: 29, y: 8, patrol: [26, 32], behaviour: 'patrol' },
  ],
};
