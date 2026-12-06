// THE WHARF: warehouses along the river and the town crane on the quay, its
// net of apples gone to coal. Ash heaps lie along the quay: one in a warehouse doorway (gust it in, and there's
// a purse inside), two across the narrow bit past the crane store (x 23-24, rows 12-13). A sooty otter and a
// ration rat. The river is the Ashwater, grey.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_WHARF = {
  id: 'fd_wharf',
  name: "THE WHARF",
  area: 'ashroad',
  titleArea: 'cinderford',
  tileLook: 'cinder',
  textFile: 'interactions/cinderford.txt',
  music: 'cinderford',
  ambience: 'ash_waste',
  weather: { kind: 'ash_thin', flakes: 0.45, haze: 0.35 },
  battleArea: 'cinderford_square',
  vesWell: true,
  lamplight: { tint: '40, 34, 30' },

  tiles: [
    '########################################',
    '########################################',
    '########WWWWW###########################',
    '########.....###########################',
    '########.....###########################',
    '########.....###########################',
    '########.....###########################',
    '#wWWaWWWWWDWWWWWaWWwWW#####WwWWaWWWaWwW#',
    '#:::::::::::::::::::::#####::::::::::::w',
    'W:::::::::::::::::::::#####:::::::::::::',
    '::::::::::::::::::::::#####:::::::::::::',
    '::::::::::::::::::::::WWWWW::::::::::::#',
    '#::::::::::::::::::::::::::::::::::::::#',
    '#::::::::::::::::::::::::::::::::::::::#',
    '#:::::::::::::::::::::~~~~~::::::::::::#',
    '#XXXXXXXXXXXXXXXXXXXXX~~~~~XXXXXXXXXXXX#',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],

  playerStart: { x: 1, y: 10 },

  doors: [
    { x: 0, y: 10, w: 1, h: 2, to: 'fd_backstreets', spawn: { x: 34, y: 10 } },
    { x: 39, y: 9, w: 1, h: 2, to: 'fd_drift_lane', spawn: { x: 1, y: 12 } },
  ],

  props: [
    { sprite: 'fd_crane', x: 18, y: 15, text: 'crane' },
    { sprite: 'ar_drift', x: 10, y: 7, heap: 1, text: 'heap' },
    { sprite: 'gold_pouch', x: 9, y: 3, text: 'warehouse_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'ar_drift', x: 24, y: 12, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 24, y: 13, heap: 2, text: 'heap' },
    { sprite: 'ar_windpost', x: 2, y: 13, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.3 },
    { sprite: 'ar_boat', x: 30, y: 15, text: 'quay_boat' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_dinner_bell', x: 27, y: 8, decor: true },
    { sprite: 'al_mailbox', x: 12, y: 3, decor: true },
    { sprite: 'rv_reeds_b', x: 37, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 27, y: 9, walkable: true, decor: true },
    { sprite: 'cl6_feathers', x: 27, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 4, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { a: 'warehouse', W: 'house_front', w: 'window', '#': 'wall_top', '~': 'river' },

  // A sooty otter on the west quay (x 4-14, row 14) and a rat past the heaps (x 30-37, row 9).
  npcs: [
    { enemy: 'smut_otter', x: 8, y: 14, patrol: [4, 14], behaviour: 'patrol' },
    { enemy: 'ration_rat', x: 33, y: 9, patrol: [30, 37], behaviour: 'patrol' },
  ],
};
