// THE POTTER'S HOUSE: the potter's cottage and workshop on the far side of the great kiln, a little yard
// paved in brick in front. You come down into it out of the sky, off the great kiln's heat. Under the
// workshop's lean-to roof stands the wheel, with a pot still on it, half thrown, dried grey; by the
// kiln door the firing slate, chalked LEAVE TILL MORNING. Nobody comes to the door. A save crystal.
// West, the lane back to the pug mill (its garden gate bolted on this side: draw the bolt to open
// the way back). East, out to the spoil heaps. No monsters. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  bank top   W  bank face   .  ash over clay   ,  scoured clay   :  brick yard

export const KW_POTTERS_HOUSE = {
  id: 'kw_potters_house',
  name: "THE POTTER'S HOUSE",
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_waste',
  weather: { kind: 'ash_light', flakes: 0.35, haze: 0.3 },
  battleArea: 'ashroad_road',
  vesWell: true,

  tiles: [
    '##############################',
    '##############################',
    '##############################',
    '###WWWWWWWWWWWWWWWWWWWWWWWW###',
    '##W........................W##',
    '#W..........................W#',
    '#............................#',
    '#............................#',
    '#.........::::::::::::.......#',
    '#.........::::::::::::.......#',
    '#.........::::::::::::....,,,,',
    '##........::::::::::::....,,,,',
    '####......::::::::::::....,,,,',
    ',,,,.........................#',
    '####.........................#',
    '#########.............########',
    '##############################',
    '##############################',
  ],

  playerStart: { x: 10, y: 11 },

  doors: [
    { x: 0, y: 13, w: 1, h: 1, to: 'kw_pug_mill', spawn: { x: 30, y: 9 } },
    { x: 29, y: 10, w: 1, h: 3, to: 'kw_spoil_heaps', spawn: { x: 1, y: 16 } },
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The cottage, and the workshop's lean-to with the wheel under it.
    { sprite: 'kw_cottage', x: 4, y: 7, text: 'cottage' },
    { sprite: 'kw_lean_to', x: 17, y: 6, text: 'lean_to' },
    { sprite: 'kw_wheel', x: 18, y: 8, text: 'wheel' },
    // The potter's own kiln, cold, and the firing slate by its door.
    { sprite: 'kw_kiln', x: 23, y: 7, text: 'potters_kiln' },
    { sprite: 'kw_slate', x: 22, y: 8, text: 'firing_slate', notice: true },
    // The save crystal by the yard.
    { sprite: 'savepoint', x: 14, y: 7, save: true },
    // (draft, 28 Nov 2026) The updraft (travel, `kilnworks`; you travel from a save point).
    { sprite: 'travel_draft', x: 14, y: 8, travel: 'kilnworks', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    // The lane's garden gate (bolted on this side), and its bolt.
    { sprite: 'kw_garden_gate', x: 3, y: 13, opensWith: ['potters_bolt'], openLook: 'kw_garden_gate_open', text: 'garden_gate', openText: 'garden_gate_open' },
    { sprite: 'kw_bolt', x: 4, y: 12, lever: 'potters_bolt', text: 'garden_bolt' },
    { sprite: 'kw_brick_stack', x: 26, y: 13 },
    { sprite: 'kw_saggars_low', x: 9, y: 14 },
    { sprite: 'kw_shards', x: 20, y: 13, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_tuft', x: 27, y: 5, walkable: true, decor: true },
    { sprite: 'kw_shards', x: 14, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'al_shoe', x: 14, y: 4, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', ':': 'kw_yard', ',': 'kw_clay' },
};
