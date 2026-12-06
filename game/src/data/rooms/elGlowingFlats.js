// THE GLOWING FLATS: a bowl of HOT GROUND from wall to wall, and a broken chain of cool stones across it, west
// shelf to east shelf. In the middle, a chimney of basalt on its own island of cool stone, smoking (the landmark).
// (draft, 23 November 2026; made hard 30 November 2026)
// (draft, 30 Nov 2026) THE CROSSING. The ground here is hotter than anywhere on the road (`hotSeconds` 0.5: two
// tiles of it at a walk, three at a run, and that's all), and the stones are as far apart as a run will carry
// you: every gap is three tiles of fire, most with a turn in it round a boulder, so you run each one from a
// standing start and turn without slowing. Stones that look like the way and aren't: from them, the next stone
// is a tile too far, and you go back the way you came. Burn anywhere on the first half and you're thrown right
// back to the west shelf; past the chimney's island, back to the island (`sendBack`). Walk a gap and you burn.
// A soot gull flies to and fro south of the island. A purse on a stone off the last one but one (north, a
// short run), and far out in the south, alone in the fire, one stone with a purse on it that no running reaches:
// only Bramble, steered on his own (E), can walk out to it. An ashling on the east shelf.
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_GLOWING_FLATS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_glowing_flats',
  // The room's name, for the Room Editor.
  name: "THE GLOWING FLATS",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.32, haze: 0.5, gusts: 0.55, embers: 1.9, warm: 1.4, fall: 0.8 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },
  // (draft, 30 Nov 2026) Hotter ground than the road's (emberLands.js: 0.62 s anywhere else).
  hotSeconds: 0.48,
  // (draft, 30 Nov 2026) Burnt before the island: back to the west shelf. On the island or past it: back to the island.
  sendBack: [
    { from: [7, 2, 16, 18], to: [5, 6] },
    { from: [17, 2, 33, 18], to: [18, 11] },
  ],

  tiles: [
    '########################################',
    '###############WWWWWWWW##WW#############',
    '##WWW#####WWWWW++++++++WW++WWWW#########',
    '#W...WWWWW+++++++++++++O+++++++WWW######',
    'W......+++++O+++++O++++++++++O+--+WWW###',
    '.......++++++++++++++++++O+++++++++++W##',
    '.......++-+++-++++++-+++++++++++++++++W#',
    '#......+++++++O++++++++++++-+++-+++++++#',
    '#.....++++O++++-+++++++++O++O+O+++.....#',
    '#+...+++++++-+++O++++O+++-++++++++.....#',
    '#++++++++++++++++---++++O+O+++++++++...#',
    '##++++++O++++++++---+++-++++++++++.....#',
    '##+++++++++++++O+---+++++++-+++++O.....W',
    '##++++++++++++++++++++O+++++++++++......',
    '####++O++++++O+++++++++++++++-+O++......',
    '####+++++++-++++++++++++O++O++++++.....#',
    '#######+++++++++++++O+++++++++++++##...#',
    '##########+++++++++++++++++++++#########',
    '#################+++++++++##############',
    '########################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 5 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 5, w: 1, h: 2, to: 'el_scale_field', spawn: { x: 40, y: 5 } },
    { x: 39, y: 13, w: 1, h: 2, to: 'el_bellows', spawn: { x: 1, y: 21 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (29 Nov 2026, Patrick: "the optional cutscene here should be mandatory") `the_glowing_flats` plays as you walk
    // onto the shelf (it can still be started from the lip of black glass, below, if you somehow get past this).
    // (draft, 5 Dec 2026) Down to row 15: the hot ground south of the shelf went round the old line (rows 3-9).
    { x: 4, y: 3, w: 1, h: 13, scene: 'the_glowing_flats' },
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (29 Nov 2026, Patrick: no save points in the ember lands) A save crystal near the way in.
    { sprite: 'savepoint', x: 2, y: 8, save: true },
    // The chimney on its island.
    // (draft, 27 Nov 2026) A lip of black glass at the shelf's edge, over the bowl. Z on it the first time plays `the_glowing_flats`.
    { sprite: 'el_glass', x: 6, y: 4, flat: true, walkable: true, text: 'flats_lip', after: 'the_glowing_flats' },
    { sprite: 'el_glass', x: 6, y: 4, flat: true, walkable: true, text: 'flats_lip', notice: true, playScene: 'the_glowing_flats', until: 'the_glowing_flats' },
    { sprite: 'el_chimney', x: 19, y: 12, text: 'chimney', animation: 'el_chimney', speed: 0.45 },
    { sprite: 'gold_pouch', x: 32, y: 4, text: 'flats_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // Bramble's stone.
    { sprite: 'gold_pouch', x: 11, y: 15, text: 'bramble_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'lc_glow', x: 19, y: 9, walkable: true, flat: true, glow: [{ dy: -4, pool: 150, strength: 0.32, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 10, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.3, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 30, y: 6, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.3, flicker: 0.14, color: '255, 70, 24' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // fireweed on the west shelf, basalt stubs and black glass on the east shelf; nothing in the fire or on a
    // cool stone.
    { sprite: 'cl6_fireweed', x: 2, y: 8, walkable: true, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 36, y: 16, decor: true },
    { sprite: 'cl6_fireweed_b', x: 35, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 34, y: 15, decor: true },
    { sprite: 'cl6_fireweed', x: 37, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 3, y: 4, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // The soot gull flies to and fro south of the second half of the way (x 21-30, row 14: over the fire, where
  // it's at home; draft, 30 Nov 2026: moved off the stones' line); the ashling keeps to the east shelf (x 35-38, row 11). No scene walks past either.
  npcs: [
    { enemy: 'scorched_soot_gull', x: 26, y: 14, patrol: [21, 30], behaviour: 'patrol' },
    { enemy: 'scorched_ashling', x: 36, y: 11, patrol: [35, 38], behaviour: 'patrol' },
  ],
};
