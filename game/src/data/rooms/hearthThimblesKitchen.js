// THIMBLE'S KITCHEN (draft, 28 November 2026): inside Thimble's house on the cellar row
// (hd_thimble_house, hearth_cellar_row), down a step from the front door. A cellar-kitchen, warm:
// the range banked low in its brick chimney breast (Hearth never lets a fire go out), a lamp on
// the wall, the table laid for tea with a note against the pot. And what Bramble did to it on
// his way in (bramble_lets_us_in): he came down the coal chute onto the heap, off the heap into
// the jam bench, and the jam went everywhere; the bar he lifted off the door lies on the boards
// where he dropped it. There's no spider. There's a LITTLE spider, over the jam bench. The steps at the back
// go down into the next cellar and on under the slide to the old square.
// The apples and the forgotten purse that used to be out under the sky in the open cellar are
// in here now. PUZZLE-FREE, no monsters, no scene: the room tells it.
// Tile key (src/overworld/hearthTiles.js, hearth, indoors):
//   #  the dark under the rafters   h  a wall, sooty plaster and beams   o  old boards

// The grey daylight coming in down the coal chute, now it's dug.
const CHUTE_LIGHT = [{ dx: -6, dy: -22, bloom: 9, strength: 0.3, flicker: 0.04, color: '200, 204, 210' }, { dx: 4, dy: 2, pool: 34, strength: 0.3, flicker: 0.04, color: '196, 200, 206' }];
// The range's banked fire.
const RANGE_LIGHT = [{ dy: -10, bloom: 12, strength: 0.55, flicker: 0.6, color: '255, 128, 48' }, { dy: 6, pool: 64, strength: 0.5, flicker: 0.45, color: '255, 140, 60' }];
// The candle stub in the niche by the steps.
const CANDLE_LIGHT = [{ dx: 12, dy: -19, bloom: 5, strength: 0.45, flicker: 0.4, color: '255, 180, 92' }];

export const HEARTH_THIMBLES_KITCHEN = {
  id: 'hearth_thimbles_kitchen',
  name: "THIMBLE'S KITCHEN",
  area: 'hearth',
  music: 'hearth',
  ambience: 'hearth',
  vesWell: true,
  indoors: true,

  tiles: [
    '#############',
    'hhhhhhhhhhhhh',
    'hhhhhhhhhhhhh',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '#ooooooooooo#',
    '##ooooooooo##',
    '######oo#####',
  ],

  playerStart: { x: 6, y: 9 },

  doors: [
    // Up the step and out of the front door, onto its step on the row.
    { x: 6, y: 10, w: 2, h: 1, to: 'hearth_cellar_row', spawn: { x: 18, y: 7 } },
    // Down the steps at the back, through the cellars under the slide, and up into the old square.
    { x: 10, y: 3, w: 2, h: 1, to: 'hearth_old_square', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [],

  textFile: 'interactions/hearth.txt',
  props: [
    // Along the back wall: the chute and its heap, the jam bench with the spider's web over it, the range, the
    // jars, the lamp, the steps.
    { sprite: 'hd_chute_heap', x: 1, y: 3, text: 'kitchen_chute', glow: CHUTE_LIGHT },
    { sprite: 'hd_jam_bench', x: 3, y: 3, text: 'kitchen_jam_bench' },
    { sprite: 'hd_kitchen_range', x: 5, y: 3, text: 'kitchen_range', animation: 'hd_kitchen_range', speed: 0.3, glow: RANGE_LIGHT },
    { sprite: 'hd_jar_shelf', x: 7, y: 3, text: 'cellar_jars' },
    { sprite: 'hd_little_spider', x: 4, y: 2, text: 'kitchen_spider', animation: 'hd_little_spider', speed: 0.45 },
    { sprite: 'hd_cellar_steps', x: 10, y: 3, text: 'cellar_way_on', walkable: true, glow: CANDLE_LIGHT },
    { sprite: 'in_wall_lamp', x: 9, y: 2, decor: true },
    // The jam, on the floor, and his prints going off through it.
    { sprite: 'hd_jam_spill', x: 3, y: 4, text: 'kitchen_jam', walkable: true, flat: true },
    // The table laid for tea, a chair pulled up; the rug.
    { sprite: 'in_rug_red', x: 4, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'hd_kitchen_table', x: 4, y: 6, text: 'kitchen_table' },
    { sprite: 'al_chair', x: 6, y: 6, text: 'kitchen_chair' },
    // The apples on their rack against the east wall, and the purse tucked behind it.
    { sprite: 'hd_apple_rack', x: 9, y: 8, text: 'cellar_apples' },
    { sprite: 'gold_pouch', x: 11, y: 8, text: 'cellar_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // Inside the door: the step down (mind it), and the bar, where Bramble dropped it.
    { sprite: 'hd_kitchen_step', x: 6, y: 9, text: 'kitchen_step', walkable: true, flat: true },
    { sprite: 'hd_bar_down', x: 8, y: 9, text: 'kitchen_bar', walkable: true, flat: true },
  ],
  tileTexts: { h: 'kitchen_wall', '#': 'kitchen_wall', o: 'kitchen_floor' },

  // Nobody home.
  npcs: [],
};
