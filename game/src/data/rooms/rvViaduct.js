// THE VIADUCT: a tall stone bridge of many arches across the gorge, the river far below. Two arches have fallen, and
// over them only the north half of the deck is left, with the drop beside you. THE CROSS-WIND (ashwater.js): down
// the gorge the wind comes in bursts from the north; in a hard one, out in the open, it shoves you south. On the
// sound spans the south parapet stops you; on the broken spans it's the edge, and you stagger back to the last
// shelter. Shelter: the stubs of the north parapet. Soot gulls. Ferris's small boots go over ahead of you.
// (draft, 24 November 2026)
// (draft, 30 Nov 2026, A2) Made a GAUNTLET (Patrick: "too easy"; the First Tube's rope room is the bar). Over
// both broken spans only a ONE-TILE LANE of deck is left, twisting round holes (down a row, up a row) with the drop
// on both sides, and one parapet stub half way along each span. The wind comes harder and quicker (every 2.8 s,
// hard for 1 s): stand under a stub through the burst, then RUN the next leg (about ten tiles, a turn in it) in
// the 1.8 s of calm; walked, it catches you. A fall (`safe`) puts you back at the start of that span, not the
// last stub, and knocks a little HP off (`hurt`). Four legs: sound span, stub, sound span, stub, far bank.
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_VIADUCT = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_viaduct',
  // The room's name, for the Room Editor.
  name: 'THE VIADUCT',
  // Drawn and lit as the Ash Road (so its heaps, embers, digging, weather and fights work here), with the
  // river's own letters (rooms rv_*, src/overworld/ashwaterTiles.js) and title card (THE ASHWATER).
  area: 'ashroad',
  titleArea: 'ashwater',
  // "Grey Water" (src/data/music/ashwaterTheme.js), and the river under it (src/audio/roomAmbience.js).
  music: 'ashwater',
  // The grey stretch's one fight song, for the Ash Road's monsters that turn up here too (draft).
  battleSongs: { ashBattle: 'ashBattleRiff' },
  ambience: 'rv_wind',
  weather: 'ash',
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '44, 42, 40' },
  // (draft, 30 Nov 2026, A2) Quicker, and a fall costs the whole span: `safe` is the two sound spans (ashwater.js).
  crosswind: { every: 2.8, warn: 0.8, lasts: 1.0, box: [4, 6, 41, 10], first: 'wind_first', safe: [[4, 6, 7, 10], [24, 6, 27, 10]], hurt: 0.06 },

  tiles: [
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    'WWWW//////////////////////////////////////WWWW',
    '::::::::///////://:::://::::///////:/::::/::::',
    '::::::::::://:::::://::::::::://:::::://::::::',
    ':::::::://:::://////////::::/:::://///////::::',
    '::::::::////////////////:::://////////////::::',
    '::::::::////////////////:::://////////////::::',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
    '####//////////////////////////////////////####',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 6, w: 1, h: 5, to: 'rv_gorge_run', spawn: { x: 64, y: 3 } },
    { x: 45, y: 6, w: 1, h: 5, to: 'rv_ford_meadows', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    // (draft, 30 Nov 2026, A2) The sound spans (x 4-7 and 24-27) keep both parapets; over the broken spans only the
    // one-tile lane is left, and one stub of the north parapet on each (x 15 and x 35, over the lane: shelter).
    { sprite: 'rv_parapet', x: 4, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 5, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 6, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 7, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 24, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 25, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 26, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 27, y: 6, shelter: true, text: 'parapet' },
    { sprite: 'rv_parapet', x: 15, y: 6, shelter: true, text: 'parapet_stub' },
    { sprite: 'rv_parapet', x: 35, y: 6, shelter: true, text: 'parapet_stub' },
    { sprite: 'rv_parapet', x: 4, y: 10, text: 'parapet' },
    { sprite: 'rv_parapet', x: 5, y: 10, text: 'parapet' },
    { sprite: 'rv_parapet', x: 6, y: 10, text: 'parapet' },
    { sprite: 'rv_parapet', x: 7, y: 10, text: 'parapet' },
    { sprite: 'rv_parapet', x: 24, y: 10, text: 'parapet' },
    { sprite: 'rv_parapet', x: 25, y: 10, text: 'parapet' },
    { sprite: 'rv_parapet', x: 26, y: 10, text: 'parapet' },
    { sprite: 'rv_parapet', x: 27, y: 10, text: 'parapet' },
    { sprite: 'rv_pike_bones', x: 26, y: 9, walkable: true, decor: true, text: 'gull_leavings' },
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '/': 'rv_drop' },

  // A soot gull on the far bank (x 43 to 45, row 9), off the lane; no scenes here. (draft, 30 Nov 2026, A2: it was
  // over the first sound span, which is now where you wait out the wind.)
  npcs: [
    { enemy: 'soot_gull', x: 44, y: 9, patrol: [43, 45], behaviour: 'patrol' },
    // (28 Nov 2026, draft) Fewer monsters here, for room to walk: the gull over the second span is gone.
  ],
};
