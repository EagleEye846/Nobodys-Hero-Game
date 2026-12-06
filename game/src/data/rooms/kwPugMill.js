// THE PUG MILL: a round yard where the clay was mixed. In the middle the pug mill, an iron tub on a
// brick base with a shaft and a long sweep arm, and round it the ring the mill horse wore into the
// ground walking round and round; its harness still hangs on a post. A painted board by the track
// shows the works as it was (a little then and now: green round the kilns, smoke going up, a white
// horse at the mill). North, an arch into the great kiln; east, the lane to the potter's house (its
// garden gate is bolted on the far side). A purse by the board. A wobblepot on the track. PUZZLE-FREE.
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  bank top   W  bank face   .  ash over clay   ,  scoured clay (the horse's
//   track)   :  brick (the arch)   M  brick wall face

export const KW_PUG_MILL = {
  id: 'kw_pug_mill',
  name: 'THE PUG MILL',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_waste',
  weather: { kind: 'ash_still', flakes: 0.45, haze: 0.4 },
  battleArea: 'ashroad_road',
  vesWell: true,

  tiles: [
    '################################',
    '##############::::##############',
    '###WWWWWWWWWWM::::MWWWWWWWWWW###',
    '##W..........................W##',
    '#W............................W#',
    '#...........,,,,,,,,...........#',
    '#.........,,,,....,,,,.........#',
    '#........,,,........,,,........#',
    ',,,,.....,,..........,,.....,,,,',
    ',,,,.....,,..........,,.....,,,,',
    ',,,,.....,,..........,,.....,,,,',
    '#........,,,........,,,........#',
    '#.........,,,,....,,,,.........#',
    '#...........,,,,,,,,...........#',
    '##............................##',
    '######...................#######',
    '################################',
    '################################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    { x: 0, y: 8, w: 1, h: 3, to: 'kw_hot_kiln', spawn: { x: 30, y: 4 } },
    { x: 14, y: 1, w: 4, h: 1, to: 'kw_great_kiln', spawn: { x: 15, y: 21 } },
    { x: 31, y: 8, w: 1, h: 3, to: 'kw_potters_house', spawn: { x: 1, y: 13 } },
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The mill in the middle of the horse's ring.
    { sprite: 'kw_pug_mill', x: 15, y: 9, text: 'pug_mill' },
    { sprite: 'kw_harness', x: 7, y: 5, text: 'harness' },
    // The painted board by the track (then and now, a little).
    { sprite: 'kw_mill_board', x: 22, y: 4, text: 'mill_board' },
    { sprite: 'gold_pouch', x: 25, y: 4, text: 'mill_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'kw_brick_stack', x: 4, y: 13 },
    { sprite: 'kw_saggars', x: 27, y: 13 },
    { sprite: 'kw_shards_b', x: 6, y: 12, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 10 pieces (3 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'kw_slate', x: 11, y: 3, decor: true },
    { sprite: 'kw_brick_stack', x: 18, y: 3, decor: true },
    { sprite: 'al_signboard', x: 4, y: 3, decor: true },
    { sprite: 'cl6_tuft', x: 3, y: 6, walkable: true, decor: true },
    { sprite: 'kw_shards_b', x: 4, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'kw_shards', x: 23, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 24, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_crow', x: 23, y: 13, walkable: true, animation: 'cl6_crow', speed: 0.3, decor: true },
    { sprite: 'cl6_feathers', x: 24, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_boot', x: 11, y: 5, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', M: 'kw_wall', ',': 'kw_track', ':': 'kw_yard' },

  // A wobblepot going round the horse's track on its south side (x 11-20, row 13).
  npcs: [
    { enemy: 'wobblepot', x: 15, y: 13, patrol: [11, 20], behaviour: 'patrol' },
  ],
};
