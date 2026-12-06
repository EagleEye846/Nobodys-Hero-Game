// THE GORGE RUN: the river squeezed into a narrow gorge, grey water gone white over the rocks, the wind howling up
// it. THE SAIL RAFT's finale: from the head pool, gust east and the rapids have you (`rapid`); hold up or down and Ves
// gusts that side to steer between the rocks; hit one and it's a crash, back to the head pool. Short and fast. At
// the tail, a quiet pool and a landing. Along the top of the north cliff runs an old goat path on a high shelf,
// 24 high: from the east you can get up onto it (one step) and walk it back west, and drop off its end at the
// head: the way back. Its own song ("White Water", ashwaterGorgeTheme.js).
// (draft, 24 November 2026)
// Tile key (src/overworld/ashtiles.js, and ashwaterTiles.js for the river's own letters):
//   #  rock top   W  rock face   .  ash   :  the old road   ,  burnt stubble   T  burnt tree   O  boulder
//   ~  the slurry (the sail raft rides it)   q  shingle   =  planks: a landing   -  a stepping stone
//   J  a post   R  rubble   /  the drop (off the viaduct)   b / B  a ledge (12 / 24 high)

export const RV_GORGE_RUN = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'rv_gorge_run',
  // The room's name, for the Room Editor.
  name: 'THE GORGE RUN',
  // Drawn and lit as the Ash Road (so its heaps, embers, digging, weather and fights work here), with the
  // river's own letters (rooms rv_*, src/overworld/ashwaterTiles.js) and title card (THE ASHWATER).
  area: 'ashroad',
  titleArea: 'ashwater',
  // "Grey Water" (src/data/music/ashwaterTheme.js), and the river under it (src/audio/roomAmbience.js).
  music: 'ashwaterGorge',
  ambience: 'rv_gorge',
  // (draft, 28 Nov 2026) The ash flung along by the gale (more of it, hardly falling: it goes sideways).
  weather: { kind: 'ash', flakes: 1.3, fall: 0.6, haze: 0.45 },
  // (draft, 28 Nov 2026) The gale howling up the gorge, the white water and the roar (src/overworld/gorgeWind.js;
  // the sound is the `rv_gorge` ambience): nobody can hear a word. Looks only: it doesn't push you about.
  gorgeWind: { every: 8, base: 0.42 },
  battleArea: 'ashroad_river',
  vesWell: true,
  lamplight: { tint: '44, 42, 40' },
  // The ferry in the head pool (or the tail pool, coming back from the viaduct).

  tiles: [
    '##################################################################',
    'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
    '.....BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBb......',
    '.....BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBb......',
    '#====WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW========.#',
    '#~~~~~~~~~~~~~~~O~~~~~~~~~~~~O~~~~~~~~~~~O~~~~~O~~~~~~~~~~~~~~~~##',
    '#~~~~~~~~~~~~~~~O~~~~~~~~~~~~O~~~~~~~~~~~O~~~~~O~~~~~~~~~~~~~~~~##',
    '#~~~~~~~~~~~~~~~O~~~~~~~~~~~~O~~~~~~~~~~~~~~~~~O~~~~~~~~~~~~~~~~##',
    '#~~~~~~~~~~~~~~~O~~~~~~~~~~~~O~~~~~O~~~~~~~~~~~O~~~~~~~~~~~~~~~~##',
    '#~~~~~~~~~~~~~~~O~~~~~~O~~~~~~~~~~~O~~~~~~~~~~~O~~~~~~~~~~~~~~~~##',
    '#~~~~~~~~~~~~~~~~~~~~~~O~~~~~~~~~~~O~~~~~~~~~~~~~~~~O~~~~~~~~~~~##',
    '#~~~~~~~~~~~~~~~~~~~~~~O~~~~~~~~~~~O~~~~~O~~~~~~~~~~O~~~~~~~~~~~##',
    '#~~~~~~~~~~~~~~~~~~~~~~O~~~~~~~~~~~O~~~~~O~~~~~~~~~~O~~~~~~~~~~~##',
    '##################################################################',
    '##################################################################',
    '##################################################################',
    '##################################################################',
    '##################################################################',
  ],

  raft: {
    home: [[2, 5], [57, 5]],
    rapid: true,
    first: 'gorge_first',
    arrive: { box: [56, 5, 62, 12], say: 'gorge_done' },
    flows: [
      '..................................................................',
      '..................................................................',
      '..................................................................',
      '..................................................................',
      '..................................................................',
      '.......>>>>>>>>>.>>>>>>>>>>>>.>>>>>>>>>>>.>>>>>.>>>>>>>>..........',
      '.......>>>>>>>>>.>>>>>>>>>>>>.>>>>>>>>>>>.>>>>>.>>>>>>>>..........',
      '.......>>>>>>>>>.>>>>>>>>>>>>.>>>>>>>>>>>>>>>>>.>>>>>>>>..........',
      '.......>>>>>>>>>.>>>>>>>>>>>>.>>>>>.>>>>>>>>>>>.>>>>>>>>..........',
      '.......>>>>>>>>>.>>>>>>.>>>>>>>>>>>.>>>>>>>>>>>.>>>>>>>>..........',
      '.......>>>>>>>>>>>>>>>>.>>>>>>>>>>>.>>>>>>>>>>>>>>>>.>>>..........',
      '.......>>>>>>>>>>>>>>>>.>>>>>>>>>>>.>>>>>.>>>>>>>>>>.>>>..........',
      '.......>>>>>>>>>>>>>>>>.>>>>>>>>>>>.>>>>>.>>>>>>>>>>.>>>..........',
      '..................................................................',
      '..................................................................',
      '..................................................................',
      '..................................................................',
      '..................................................................',
    ],
  },

  playerStart: { x: 1, y: 3 },

  doors: [
    { x: 0, y: 2, w: 1, h: 2, to: 'rv_lock_cut', spawn: { x: 42, y: 17 } },
    { x: 65, y: 2, w: 1, h: 2, to: 'rv_viaduct', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
    // The head of the gorge, the first time (src/data/scenes/theGorge.js).
    // (draft, 27 Nov 2026) `the_gorge` is optional now: Z on the reeds at the lip of the ledge (props below).
  ],

  textFile: 'interactions/ashwater.txt',
  props: [
    { sprite: 'rv_haul_post', x: 3, y: 2, raftHome: true, text: 'haul_post' },
    // (draft, 27 Nov 2026) Reeds at the lip of the head ledge. Z on them the first time plays `the_gorge`.
    { sprite: 'rv_reeds', x: 4, y: 3, walkable: true, decor: true, text: 'gorge_reeds', after: 'the_gorge' },
    { sprite: 'rv_reeds', x: 4, y: 3, walkable: true, decor: true, text: 'gorge_reeds', notice: true, playScene: 'the_gorge', until: 'the_gorge' },
    { sprite: 'rv_haul_post', x: 63, y: 2, raftHome: true, text: 'haul_post' },
    { sprite: 'rv_reeds', x: 60, y: 4, walkable: true, decor: true },
  ],
  tileTexts: { '#': 'rv_rock', W: 'rv_rock', '~': 'rv_slurry', O: 'rv_boulder', b: 'rv_ledge', B: 'rv_ledge' },

  // None: the rapids are enough.
  npcs: [
  ],
};
