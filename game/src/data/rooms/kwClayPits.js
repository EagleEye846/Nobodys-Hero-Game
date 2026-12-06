// THE CLAY PITS: the road runs through the bottom of the great clay pit, its sides cut back in steps by
// a hundred years of spades, a ladder tower still standing on the floor of it. Right across the pit
// floor runs a seam where the clay was burnt hard and still glows: a line of hot cracks you can't step
// over. A heap of spoil lies just west of it: Ves's gust (as on the Ash Road) blows it along into the
// seam and fills the way across (a re-teach of the chapter's ash before the flues). Up the steps on
// the north side, on the top terrace, a purse (a jump onto the step, then the shelf). Over the seam,
// a brickbat and a wobblepot. (Was the carts' room in the plan; the carts are dropped, 24 Nov.)
// (draft, 24 November 2026)
// (draft, 30 Nov 2026, A2) Made hard (Patrick: "too easy"). The seam is three cracks wide now (x 22-24), and the
// pit is open to the sky: the ash storms through every 11 s (`ashStorm` with `drive`, ashRoad.js): at its
// thickest, anyone not by one of the two cairns (x 6 row 4 in the west, x 27 row 7 over the seam) is knocked flat,
// driven back to the last cairn, and hurt, and when it clears every heap blown but not used is laid back.
// The big spoil heap (18, 8) holds two cracks' worth; the third needs the little heap up in the north-west corner
// (6, 5), brought all the way down in one calm: east along row 5 (it rides six tiles to x 12), down from row 4 (a
// brick stack at (12, 9) stops it on row 8), east along row 8 (it picks up the big heap and lands at x 18), and into
// the seam (all three cracks at once), then over to the far cairn before the storm's at its thickest. Four gusts and
// about thirty
// steps: walked, the storm has you; run, it fits. (Fill two with the big heap first and the storm lays it back on
// row 8: the chain then leaves a heap on the far crack, one more gust.) The wind post at the west end lays it all back.
// Tile key (kilnTiles.js): #  clay bank top   W  clay bank face   .  ash over clay   ,  scoured clay
//   *  a hot crack (solid until ash smothers it)   b / B  the pit's cut steps (12 / 24 high)

export const KW_CLAY_PITS = {
  id: 'kw_clay_pits',
  name: 'THE CLAY PITS',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_waste',
  weather: { kind: 'ash_thin', flakes: 0.5, haze: 0.4 },
  battleArea: 'ashroad_road',
  vesWell: true,
  // (draft, 30 Nov 2026, A2) The storm across the open pit: every 11 s, and caught in the open you're driven back.
  ashStorm: { every: 11, lasts: 6, drive: true },

  tiles: [
    '####################################',
    '###WWWWWWWWWWWWWWWWWW###############',
    '##WBBBBBBBBBBBBBBBBBBW##############',
    '#WbbbbbbbBBBBBBBBBBBBBWWWWWWWWWWWW##',
    'W.....................***........W##',
    'W.....................***.........W#',
    'W.....................***..........W',
    ',,,,,,................***....,,,,,,,',
    ',,,,,,................***....,,,,,,,',
    ',,,,,,................***....,,,,,,,',
    '#.....................***..........#',
    '#.....................***..........#',
    '##.....bbbbbbbbbbbbbbb***bb.......##',
    '###....BBBBBBBBBBBBBBB***BB......###',
    '####################################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 7, w: 1, h: 3, to: 'kw_clay_road', spawn: { x: 38, y: 9 } },
    { x: 35, y: 7, w: 1, h: 3, to: 'kw_bottle_kilns', spawn: { x: 1, y: 11 } },
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_boy_pile', x: 5, y: 13, text: 'boy_pile' },
    // (draft, 4 Dec 2026) Ferris's boots across the scoured clay, going east: he's ahead of you.
    { sprite: 'boot_print', x: 29, y: 8, text: 'ferris_prints', flat: true, walkable: true },
    { sprite: 'boot_print', x: 31, y: 8, text: 'ferris_prints', flat: true, walkable: true },
    { sprite: 'boot_print', x: 33, y: 8, text: 'ferris_prints', flat: true, walkable: true },
    // (draft, 30 Nov 2026, A2) The big spoil heap: blown east along row 8 it fills two of the seam's three cracks (22, 23).
    { sprite: 'ar_drift_mid', x: 18, y: 8, heap: 2, text: 'pit_spoil' },
    // The little heap in the north-west corner, for the third crack (24, 8): four gusts, in one calm.
    { sprite: 'ar_drift', x: 6, y: 5, heap: 1, text: 'pit_spoil' },
    // The stack of bricks that stops it on row 8 when it's blown down from row 4.
    { sprite: 'kw_brick_stack', x: 12, y: 9, text: 'brick_stack' },
    // The two cairns of the old works road: the only still air in a storm.
    { sprite: 'ar_cairn', x: 6, y: 4, text: 'cairn', marker: true },
    { sprite: 'ar_cairn', x: 27, y: 7, text: 'cairn', marker: true },
    // If it goes wrong: the wind post lays the spoil back and opens the seam again.
    { sprite: 'ar_windpost', x: 3, y: 11, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.4 },
    // The ladder tower on the pit floor (the landmark), and ladders left against the cut steps.
    { sprite: 'kw_ladder_tower', x: 10, y: 11, text: 'ladder_tower' },
    { sprite: 'kw_pit_ladder', x: 4, y: 4, decor: true },
    { sprite: 'kw_pit_ladder', x: 29, y: 11, decor: true },
    // Up on the top step, at the west end.
    { sprite: 'gold_pouch', x: 4, y: 2, text: 'pits_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'kw_shards_b', x: 30, y: 4, decor: true },
    { sprite: 'kw_brick_stack', x: 32, y: 11 },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 5 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_tuft', x: 19, y: 6, walkable: true, decor: true },
    { sprite: 'kw_shards', x: 9, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'kw_shards_b', x: 10, y: 5, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_boot', x: 1, y: 5, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_bank', ',': 'kw_clay', b: 'kw_steps', B: 'kw_steps' },

  // Over the seam, east of the far cairn: a brickbat on the north side (x 29-33, row 5) and a wobblepot to the south
  // (x 29-33, row 10).
  npcs: [
    { enemy: 'brickbat', x: 31, y: 5, patrol: [29, 33], behaviour: 'patrol' },
    { enemy: 'wobblepot', x: 31, y: 10, patrol: [29, 33], behaviour: 'patrol' },
  ],
};
