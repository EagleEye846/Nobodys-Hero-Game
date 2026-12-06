// THE HEADLAND: between the landing and the pools the beach runs out against a black headland,
// and the sea breaks right up against its foot, so there's no walking round. Long ago the shore
// folk dragged their boats up here out of the storms, and hammered a line of iron mooring rings up
// the face for the tackle. They're still there. So the way on is up: the first swinging climb of the
// coast. (It was a gentle one; see the 30 Nov 2026 note below for how it goes now.)
// Across the top, a shorter drop on the east side has one ring at its edge: one throw down to the
// shelf of shingle above the pools, or one throw back up.
//
//   East edge: the ring (33,6) is one throw down to (33,10), or up from there.
//   The sea (x 20 to 30, rows 15-19) and the face (rows 7-14) close the beach off: no way round.
// The tide doesn't reach here (no tide in the room): the beach and both feet are dry for good.
// (draft, 30 Nov 2026, Patrick: the chapter 5 puzzles are "too easy"; made hard like the First Tube)
// The gentle climb up the west end is gone. The rings now run ACROSS the face, east, from a nook in the
// foot of the cliff (stand at 14,14, the first ring straight above at 14,11) to the east edge's ring
// (33,6), which hauls you over: (14,11), (19,11), (23,9), (28,9), then (33,6). Every fling is near the
// end of its reach (66 to 91 pixels; the last is the longest), so each one wants the swing pumped most
// of the way up, and no ring can be skipped. On top of that loose stones
// work out of the rock above you and drop (`climbDrips`, drawn as stones: watch for the grit trickling,
// then swing clear; every other one comes down right over your ring). Hit, or miss, and you drop back
// into the nook. The way down the west end is a single rope at (3,7) to the foot at (3,15) (out of
// reach of every ring), and the east edge still ropes down to the shelf above the pools, or up again.
// Proved with the play script's climb (it pumps and flings like a careful player; the stones are
// random, so it can be knocked off, and it was run until it made it).
// Ves and Bramble come up and down with you (they wait out of sight while you climb, as on the
// mountain). One monster on the clifftop, well away from both rings.
// Tile key (see src/overworld/coastTiles.js, wrack):
//   #  cliff top (solid)   W  cliff face (solid)   .  wet shingle   ,  salt grass   :  shell path
//   ;  shallows   ~  sea (solid)   x  barnacle rock (solid)   O  boulder (solid)   F  weed pile (solid)
//   q  shingle

export const WRACK_HEADLAND = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'wrack_headland',
  // The room's name, for the Room Editor.
  name: 'THE HEADLAND',
  // The region it's in (src/data/areas.js): the title card, the storm look and the battle background.
  area: 'wrack',
  // The Wrack Shore's song (src/data/music/wrackTheme.js), and the sounds of the place under it.
  music: 'wrack',
  ambience: 'storm_shore',
  // After chapter 5 the storm is over (`calmAfter`, see atmosphere.js): no rain, a washed grey-blue light, quieter sounds.
  calmAfter: { scene: 'the_light_answers', atmosphere: { rain: 0, lightning: 0, spray: 0.2, foam: 0.6, fog: 0.15, drips: 0.4, gulls: 0.6, shimmer: 0.5 }, ambience: 'calm_shore', lamplight: { shade: 0.16, tint: '34, 44, 68' }, skyline: true },
  vesWell: true,
  // The headland is drawn as weathered open-air rock (coastTiles.js `crag`), not the dark mass.
  crag: [{ x: 0, y: 0, w: 40, h: 3 }, { x: 0, y: 7, w: 40, h: 8 }],
  // (draft, 30 Nov 2026) Loose stones (climbing.js). No wind or tighter grab: Patrick wants the swing itself left
  // as it is everywhere ("dont change overall things like swing"); the hard part is the reach and the stones.
  climbDrips: { every: 1.2, warn: 0.55, speed: 160, spread: 2, look: 'stone' },
  // The Last Light's foot, on the skyline, far off to the north-east.
  lastLight: { x: 30, y: 2, scale: 0.75 },

  tiles: [
    '########################################', // 0
    '##WWW####WWWWWWW#####WWWWWWWWW###WWWWW##', // 1
    '#W,,,WWWW,,,,,,,WWWWW,,,,,,,,,WWW,,,,,W#', // 2
    '#,,,,,,,,,,,,,,,,,,,,,,,,,:::::,,,,,,,,#', // 3
    '#,,,O,,,,,,,::::::::::::::,,,,,,,,,,O,,#', // 4
    '#,,,,,,::::::,,,,,,,,,,,,,,,,,,,::::,,,#', // 5
    '#,,,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,,,,#', // 6
    '#W,,,WWWWWWWWWW,,,,WWWWWWW,,WWWWWWWWWWW#', // 7
    '#WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW#', // 8
    '#WWWWWWWWWWWWWWWWWWWWWWW##WWWWWWWWWWWWW#', // 9
    '#WWWWWWWWWWWWWW##WWWWWWWWWWWWWW.......,#', // 10
    '#WW#WWWWWWWWWWWW#WWWWWWWWWWWWWx....,,...', // 11
    '#WW#WWWWWWWWWWWWWWWWWWWWWWWWWW.....,,...', // 12
    '#WWWWWWWWWWWWWWWWWW##WWWWWWWWW;....O...#', // 13
    '#WWWWWWWWWWWW...WWWWWWWWWWWWWW;;.......#', // 14
    '#x........,,....x.;;~~~~~~~~~~~;.....F.#', // 15
    '..........,,,....;;~~~~~~~~~~~~;.......#', // 16
    '...q......:::....;~~~~~~~~~~~~~;;......#', // 17
    '#..qq..O..:::...;;~~~~~~~~~~~~~~;;.....#', // 18
    '########################################', // 19
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 2, y: 16 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 0, y: 16, w: 1, h: 2, to: 'wrack_landing', spawn: { x: 38, y: 10 } },
    { x: 39, y: 11, w: 1, h: 2, to: 'wrack_pools', spawn: { x: 2, y: 9 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [],

  // Things you can press Z on. `text` names a section of this room's text file.
  textFile: 'interactions/wrack.txt',
  props: [
    // (22 Nov 2026, draft) A chest the far west end of the clifftop, under the cliff, where the boats were dragged up.
    { sprite: 'c5_chest', x: 2, y: 2, text: 'headland_chest', gives: 'tackle_flapjack', taken: { sprite: 'c5_chest_open', text: 'chest_empty' } },
    // The old mooring rings, hammered across the face (30 Nov 2026). The first is straight above the
    // nook at (14,14).
    { sprite: 'swing_ring', x: 14, y: 11 },
    { sprite: 'swing_ring', x: 19, y: 11 },
    { sprite: 'swing_ring', x: 23, y: 9 },
    { sprite: 'swing_ring', x: 28, y: 9 },
    // The east edge: the end of the climb (it hauls you over), and one throw down to the shelf above
    // the pools, or back up.
    { sprite: 'grapple_ring', x: 33, y: 6, grapple: true },
    // The way back down the west end: ropes you down to the foot at (3,15). (Was 10,6: a ring could reach it.)
    { sprite: 'grapple_ring', x: 3, y: 7, grapple: true },
    // At the west foot: a sign, and the end of the old tackle, rotted through.
    { sprite: 'sign', x: 11, y: 15, text: 'headland_sign' },
    { sprite: 'c5_rope_coil', x: 8, y: 16, text: 'headland_tackle', walkable: true },
    { sprite: 'c5_rocks_weedy', x: 14, y: 17, text: 'shore_rocks' },
    { sprite: 'c5_driftwood', x: 9, y: 17, text: 'landing_driftwood' },
    // On top: the bollard they hauled round, a boat that never went back down, a purse.
    { sprite: 'c5_chain_bollard', x: 13, y: 4, text: 'headland_bollard' },
    { sprite: 'c5_boat_upturned', x: 22, y: 3, text: 'headland_boat' },
    { sprite: 'gold_pouch', x: 37, y: 3, text: 'headland_pouch', gold: 40, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'c5_rock_weedy', x: 28, y: 5, text: 'shore_rocks' },
    // The east shelf: weed, wrack, a pool.
    { sprite: 'c5_seaweed_heap', x: 37, y: 14, text: 'landing_weed' },
    { sprite: 'c5_lobster_pots', x: 31, y: 12, text: 'landing_pots' },
    // Dressing.
    { sprite: 'c5_marram', x: 5, y: 3, flat: true, walkable: true },
    { sprite: 'c5_marram', x: 19, y: 6, flat: true, walkable: true },
    { sprite: 'c5_marram', x: 34, y: 4, flat: true, walkable: true },
    { sprite: 'c5_sea_holly', x: 9, y: 2, flat: true, walkable: true },
    { sprite: 'c5_sea_holly', x: 26, y: 6, flat: true, walkable: true },
    { sprite: 'c5_turf_patch', x: 16, y: 5, flat: true, walkable: true },
    { sprite: 'c5_gull_marks', x: 30, y: 4, flat: true, walkable: true },
    { sprite: 'c5_wrack_line', x: 4, y: 18, flat: true, walkable: true },
    { sprite: 'c5_wrack_line', x: 33, y: 16, flat: true, walkable: true },
    { sprite: 'c5_crab_trail', x: 11, y: 17, flat: true, walkable: true },
    { sprite: 'c5_rock_pool', x: 35, y: 11, flat: true, walkable: true },
    { sprite: 'c5_weed_mat', x: 2, y: 15, flat: true, walkable: true },
    { sprite: 'c5_puddle', x: 34, y: 17, flat: true, walkable: true },
    { sprite: 'c5_rust_bloom', x: 7, y: 14, flat: true, walkable: true },
    // LIFE-PASS-BEGIN (builder 3, 2026-11-14): rock-pool life, shells, kelp, the odds the sea left. Everything here is walkable, so nothing is ever in anyone's way.
    { sprite: 'gold_pouch', x: 38, y: 6, text: 'sl_pouch_headland', gold: 35, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'c5_barrel', x: 1, y: 4, text: 'sl_barrel' },
    { sprite: 'shore_starfish', x: 5, y: 4, text: 'sl_star_a', flat: true, walkable: true },
    { sprite: 'shore_kelp_b', x: 30, y: 14, text: 'sl_kelp_b', walkable: true, animation: 'shore_kelp_b', speed: 0.4 },
    { sprite: 'c5_net_torn', x: 31, y: 10, text: 'sl_net', flat: true, walkable: true },
    { sprite: 'shore_starfish_pink', x: 3, y: 3, text: 'sl_star_c', flat: true, walkable: true },
    { sprite: 'c5_pot_single', x: 31, y: 3, text: 'sl_pot' },
    // LIFE-PASS-END
    // (draft, 27 Nov 2026) The bolder life pass (src/data/art/ch5Life.js, c5_*): driftwood and a sea stack.
    // Standing pieces keep to the edges, off the doors, spawns, scene walks, monster beats, puzzle lanes and
    // the walk-through's route (proved with tools/collide.html?mode=verify); the flat ones are walked over.
    { sprite: 'c5_driftwood', x: 34, y: 15, decor: true },
    { sprite: 'c5_sea_stack', x: 5, y: 3, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'landing_cliff', W: 'headland_face', '~': 'landing_sea', x: 'landing_rock', O: 'landing_rock', F: 'landing_weed' },

  // A pinwheel rolling about the clifftop, well clear of both rings (3,7) and (33,6).
  npcs: [
    { enemy: 'pinwheel', x: 20, y: 4, patrol: [17, 25], behaviour: 'wander' },
  ],
};
