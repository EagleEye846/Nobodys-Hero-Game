// THE SPOIL HEAPS: the works' tip, hills of broken pots and kiln waste, saggars stacked like stepped towers,
// and above them the steep bank of spoil up onto the open hills (the High Downs). The climb out:
//   - from the low field, up the cut steps onto the spoil terraces (a jump onto the step, then the shelf);
//   - the spoil kiln on the high terrace, cold: the only fire is a heap of spoil still smouldering down in
//     the field, and the ember won't last the climb; but a hot crack at the foot of the steps warms it
//     again on the way (a HOT AIR twist: carry the fire up to the kiln);
//   - lit, its grate lifts you up the face of the bank onto the crest, and out north-east;
//   - (draft, 29 Nov 2026) the way back down: on the crest's east end (x 33, row 4) the tippers' rope
//     ladder is lashed to its stakes; Z kicks it down the spoil bank to the field (x 33, rows 5-12),
//     and it stays down. From below it's out of reach, so it never skips the kiln.
// Two wobblepots in the field; a brickbat on the crest. (Was the stepping rocks' room in the plan; the old
// tools are dropped, 24 Nov.)
// (draft, 24 November 2026)
// Tile key (kilnTiles.js): #  bank top   W  bank face   .  ash over clay   ,  scoured clay
//   *  a hot crack   b / B  the spoil's step and terrace (12 / 24 high)

export const KW_SPOIL_HEAPS = {
  id: 'kw_spoil_heaps',
  name: 'THE SPOIL HEAPS',
  area: 'ashroad',
  titleArea: 'kilnworks',
  tileLook: 'kiln',
  music: 'kilnworks',
  ambience: 'ash_waste',
  weather: { kind: 'ash', flakes: 0.6, haze: 0.45, gusts: 1.2 },
  battleArea: 'ashroad_road',
  vesWell: true,
  // The ember: about a dozen steps (the smouldering spoil to the crack, the crack to the kiln).
  embers: { reach: 12 },

  tiles: [
    '####################################',
    '##################WWW##WWWWWWWWWWWWW',
    '##################...,.......,......',
    '#################.,,,,,,.,,,,,,,,,,,',
    '##################.......,......,...',
    '####################################',
    '#################WWWWWWWWWWWWWWWWWW#',
    '#################WWWWWWWWWWWWWWWWWW#',
    '###################BBBBBBBBBBBB#####',
    '###################BBBBBBBBBBBB#####',
    '############WWWWWWWBBBBBBBBBBBBWWWW#',
    '##WWWWWWWWWWbbbbbbbbbbbbbbbbbbbbWWW#',
    '#W..........bbbbbbbbbbbbbbbbbbbbWWW#',
    '#..................................#',
    '#............*.....................#',
    ',,,,,,,............................#',
    ',,,,,,,............................#',
    ',,,,,,,............................#',
    '#..................................#',
    '#..................................#',
    '#..................................#',
    '#####.........######.........#######',
    '####################################',
    '####################################',
  ],

  playerStart: { x: 1, y: 16 },

  // (East, up on the crest: the High Downs' first room, dn_chalk_track; it comes back to (34, 3) here.)
  doors: [
    { x: 0, y: 15, w: 1, h: 3, to: 'kw_potters_house', spawn: { x: 28, y: 11 } },
    { x: 35, y: 2, w: 1, h: 3, to: 'dn_chalk_track', spawn: { x: 1, y: 12 } },
  ],

  // HOT AIR: the spoil kiln's grate lifts you up the face of the bank onto the crest while it's lit.
  gusts: [
    { x: 27, y: 9, to: { x: 27, y: 3 }, hot: 'spoil_kiln' },
  ],

  textFile: 'interactions/kilnworks.txt',
  props: [
    // The smouldering spoil in the field (the ember), and the hot crack at the foot of the steps.
    { sprite: 'el_smoulder', x: 5, y: 18, text: 'spoil_smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    // The spoil kiln on the high terrace, and its grate.
    { sprite: 'kw_kiln', x: 21, y: 9, brazier: 'spoil_kiln', text: 'spoil_kiln' },
    { sprite: 'kw_grate', x: 27, y: 9, walkable: true, flat: true, text: 'grate' },
    // Saggar towers and broken pots.
    { sprite: 'kw_saggars', x: 9, y: 13, text: 'saggars' },
    { sprite: 'kw_saggars', x: 30, y: 14, text: 'saggars' },
    { sprite: 'kw_saggars_low', x: 24, y: 12 },
    { sprite: 'kw_saggars_low', x: 16, y: 18 },
    { sprite: 'kw_shards', x: 20, y: 15, decor: true },
    { sprite: 'kw_shards_b', x: 3, y: 13, decor: true },
    { sprite: 'kw_shards', x: 31, y: 19, decor: true },
    { sprite: 'kw_shards_b', x: 25, y: 3, decor: true },
    // Up on the terrace, by the kiln.
    // (draft, 29 Nov 2026) The way back down: the tippers' rope ladder, rolled up and lashed to its stakes on
    // the crest. Kicked down from the top (`spoil_ladder`), it hangs down the spoil bank (x 33, rows 5-12) to
    // the field and stays down. One way only: from the field it's out of reach, so the kiln is still the way up.
    { sprite: 'c5_dune_ladder_stakes', x: 33, y: 4, flat: true, walkable: true, text: 'spoil_stakes', lever: 'spoil_ladder', notice: true },
    { sprite: 'kw_spoil_ladder_up', x: 33, y: 12, flat: true, text: 'spoil_ladder', opensWith: ['spoil_ladder'], openText: 'spoil_ladder_down', openLook: 'kw_spoil_ladder_down', ladder: 8 },
    { sprite: 'gold_pouch', x: 29, y: 8, text: 'spoil_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_tuft', x: 9, y: 16, walkable: true, decor: true },
    { sprite: 'kw_shards', x: 8, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'kw_shards_b', x: 15, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch', x: 15, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 33, y: 14, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 33, y: 15, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'kw_bank', W: 'kw_spoil_bank', ',': 'kw_clay', b: 'kw_spoil', B: 'kw_spoil' },

  // Two wobblepots in the field (x 22-30, row 17; x 9-14, row 20), off the ember's way (the spoil at x 5,
  // row 18, to the crack at x 13, row 14); a brickbat on the crest (x 18-22, row 3), clear of the landing (x 27).
  npcs: [
    { enemy: 'wobblepot', x: 26, y: 17, patrol: [22, 30], behaviour: 'patrol' },
    { enemy: 'wobblepot', x: 11, y: 20, patrol: [9, 14], behaviour: 'patrol' },
    { enemy: 'brickbat', x: 20, y: 3, patrol: [18, 22], behaviour: 'patrol' },
  ],
};
