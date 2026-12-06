// THE CHIMNEY FIELD: open ground east of the sheds where the works' chimneys stand like a burnt forest,
// all sizes, the tallest cracked down one side. Right across the field runs a seam of hot cracks
// (x 24-25), the clay under it burnt hard. FLUES TWIST: one network, many mouths. By the old works road
// stands a stub of brick with four iron ash-pit doors in a row, painted 1 to 4; under the ground they
// go off to four different chimneys, and you find out which by trying:
//   1  the little chimney by the north-west corner: soot down onto the crack in front of a purse on a
//      ledge (fills it: the way to the purse)
//   2  the chimney standing in the seam at row 11: soot straight down onto the crack below it (24, 12)
//   3  the chimney at the back of an alcove (20, 12): blows the heap lying in the alcove east along row
//      12 into the seam (it fills the first open crack it reaches)
//   4  the tall cracked one, standing in the seam at row 17: soot onto the crack below it (24, 18), which
//      gets you nowhere (one crack of a two-crack seam)
// The way over needs both cracks of one row filled, and only the alcove's heap can reach the far one:
// so 2 first, then 3. (3 first, the heap fills the near crack and there's nothing left for the far
// one: the wind post by the road lays everything back.) The heap can't be blown by Ves herself: the
// alcove's walls let you at it only from the seam side, and from there it only packs tighter.
// And in the south-west corner, alone, a fifth door painted 5, whose chimney is nowhere here (it is
// kiln 5's in the kiln yard: the secret, kw_last_firing). Two brickbats, one each side of the seam.
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  bank top   W  bank face   .  ash over clay   ,  scoured clay
//   m  brick footing (solid)   *  a hot crack (solid until ash smothers it)

export const KW_CHIMNEY_FIELD = {
  id: 'kw_chimney_field',
  name: 'THE CHIMNEY FIELD',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_cinder',
  weather: { kind: 'ash', flakes: 0.7, haze: 0.5, embers: 1.2 },
  battleArea: 'ashroad_cinders',
  vesWell: true,

  tiles: [
    '########################################',
    '###WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW###',
    '##W.mmm.................**...........W##',
    '#W..m.m....,............**............W#',
    '#....*..................**.............#',
    '#...............,.......**.............#',
    '#.......................**.....,.......#',
    '#.......................**.............#',
    '#.......................**.............#',
    '#............,..........**.............#',
    '#.......................**..........,..#',
    '#....................m..m*.............#',
    ',,,,,,,,,,,,,,,,,,,,m...**,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,m,,**,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,**,,,,,,,,,,,,,,',
    '#.......................**.......,.....#',
    '#.......................**.............#',
    '#.......................m*.............#',
    '#.......................**....,........#',
    '#.......,...............**.............#',
    '#.......................**.............#',
    '####..........#####.....**..........####',
    '########################################',
    '########################################',
  ],

  playerStart: { x: 1, y: 13 },

  doors: [
    { x: 0, y: 12, w: 1, h: 3, to: 'kw_drying_sheds', spawn: { x: 34, y: 10 } },
    { x: 39, y: 12, w: 1, h: 3, to: 'kw_hot_kiln', spawn: { x: 1, y: 13 } },
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The four mouths in a row on their brick stub by the road (face them from the road, row 16... 17).
    { sprite: 'kw_flue_mouth_1', x: 8, y: 16, text: 'flue_mouth', flue: { id: 'one', out: [5, 4], dir: 'down', reach: 0, soot: 1 } },
    { sprite: 'kw_flue_mouth_2', x: 10, y: 16, text: 'flue_mouth', flue: { id: 'two', out: [24, 12], dir: 'down', reach: 0, soot: 1 } },
    { sprite: 'kw_flue_mouth_3', x: 12, y: 16, text: 'flue_mouth', flue: { id: 'three', out: [21, 12], dir: 'right', reach: 6 } },
    { sprite: 'kw_flue_mouth_4', x: 14, y: 16, text: 'flue_mouth', flue: { id: 'four', out: [24, 18], dir: 'down', reach: 0, soot: 1 } },
    // The fifth, alone in the south-west corner: its chimney is kiln 5's, back in the kiln yard.
    { sprite: 'kw_flue_mouth_5', x: 2, y: 20, text: 'flue_mouth_five', flue: { id: 'five', far: { room: 'kw_bottle_kilns', lever: 'last_firing' } } },
    // Their chimneys.
    { sprite: 'kw_chimney_short', x: 6, y: 3, chimney: 'one', text: 'field_chimney' },
    { sprite: 'kw_chimney', x: 24, y: 11, chimney: 'two', text: 'field_chimney' },
    { sprite: 'kw_chimney', x: 20, y: 12, chimney: 'three', text: 'field_chimney' },
    { sprite: 'kw_chimney_tall', x: 24, y: 17, chimney: 'four', text: 'tall_chimney' },
    // The heap in the alcove, and the purse on its ledge.
    { sprite: 'ar_drift', x: 21, y: 12, heap: 1, text: 'alcove_heap' },
    { sprite: 'gold_pouch', x: 5, y: 3, text: 'field_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The wind post by the road: everything back as it was.
    { sprite: 'ar_windpost', x: 17, y: 15, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.4 },
    // The rest of the forest of chimneys (all standing, none of them joined to anything you can reach).
    { sprite: 'kw_chimney', x: 13, y: 5, text: 'field_chimney' },
    { sprite: 'kw_chimney_short', x: 17, y: 8, text: 'field_chimney' },
    { sprite: 'kw_chimney', x: 9, y: 9 },
    { sprite: 'kw_chimney_short', x: 30, y: 4 },
    { sprite: 'kw_chimney', x: 34, y: 8, text: 'field_chimney' },
    { sprite: 'kw_chimney_short', x: 31, y: 17 },
    { sprite: 'kw_chimney', x: 36, y: 19 },
    { sprite: 'kw_chimney_short', x: 4, y: 9 },
    { sprite: 'kw_shards', x: 28, y: 9, decor: true },
    { sprite: 'kw_shards_b', x: 11, y: 19, decor: true },
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', m: 'kw_footing', ',': 'kw_clay' },

  // A brickbat west of the seam (x 9-15, row 6; well off the mouths and the alcove) and one east (x 29-35, row 11).
  npcs: [
    { enemy: 'brickbat', x: 12, y: 7, patrol: [9, 15], behaviour: 'patrol' },
    { enemy: 'brickbat', x: 32, y: 11, patrol: [29, 35], behaviour: 'patrol' },
  ],
};
