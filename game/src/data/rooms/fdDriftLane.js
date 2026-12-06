// THE DRIFT LANE: the one deep street, a wind tunnel of ash, the drifts carved
// into waves up the house fronts. THE TOWN'S FINALE, grapple and gust together, in a storm: the lane is choked
// half way along by fallen houses. Blow the heaps along the low end of the lane clear of the foot of the north
// wall (x 12), swing up its sign hooks to the wall-walk, pull the lane gate's lever at its east end, and rope down
// (the ring at x 31) into the far end of the lane. The ash storms through every 30 seconds or so and, when it
// clears, lays the heaps back. A bell moth in the far end. The rings at x 31 climb back up too.
// (draft, 25 November 2026)
// Tile key (src/overworld/cinderTiles.js, Cinderford's look over the Ash Road's floors):
//   #  wall tops, roofless shells   W / w  a house front / with an empty window   a  a shopfront
//   8  a doorway choked with rubble   D  an open doorway   X  cobbles   .  ash   :  the old road   ,  stubble
//   R  fallen masonry   O  a fallen block   ~  the river   b / B  beams and blocks to jump (12 / 24 high)

export const FD_DRIFT_LANE = {
  id: 'fd_drift_lane',
  name: "THE DRIFT LANE",
  area: 'ashroad',
  titleArea: 'cinderford',
  tileLook: 'cinder',
  textFile: 'interactions/cinderford.txt',
  music: 'cinderford',
  ambience: 'ash_waste',
  weather: { kind: 'ash', flakes: 0.8, haze: 0.5, gusts: 1 },
  battleArea: 'cinderford_square',
  vesWell: true,
  lamplight: { tint: '40, 34, 30' },

  tiles: [
    '############################################',
    '########WWWWwWWWWWWWWwWWWWWWWWwWWW##########',
    '########::::::::::::::::::::::::::##########',
    '########::::::::::::::::::::::::::##########',
    '############################################',
    '############################################',
    '############################################',
    '############################################',
    '############################################',
    '##########wWWWW############WwWWWWWWW###WWWW#',
    '#WWwWWWWWW.....############.........###....#',
    'W..............############.........###....W',
    '...............############................:',
    '...............############................:',
    '###########################.........###....#',
    '###########################.........###....#',
    '############################################',
    '############################################',
    '############################################',
    '############################################',
  ],

  playerStart: { x: 1, y: 12 },
  ashStorm: { every: 30, lasts: 8 },

  doors: [
    { x: 0, y: 12, w: 1, h: 2, to: 'fd_wharf', spawn: { x: 38, y: 9 } },
    { x: 43, y: 12, w: 1, h: 2, to: 'fd_engine_house', spawn: { x: 1, y: 12 } },
  ],

  props: [
    // The drifts along the low end of the lane.
    { sprite: 'ar_drift', x: 6, y: 11, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 6, y: 12, heap: 1, text: 'heap' },
    { sprite: 'ar_drift', x: 6, y: 13, heap: 2, text: 'heap' },
    { sprite: 'ar_drift', x: 12, y: 10, heap: 1, text: 'heap' },
    { sprite: 'ar_windpost', x: 2, y: 11, ashReset: true, text: 'windpost', animation: 'ar_windpost', speed: 0.3 },
    // The north wall's sign hooks, up to the wall-walk.
    { sprite: 'swing_ring', x: 12, y: 7 },
    { sprite: 'swing_ring', x: 10, y: 5 },
    { sprite: 'grapple_ring', x: 10, y: 3, grapple: true },
    { sprite: 'fd_sign_bracket', x: 14, y: 8, walkable: true, decor: true },
    // The lane gate's lever on the wall-walk, and the ring to rope down by.
    { sprite: 'lever', x: 33, y: 2, text: 'lane_lever', lever: 'lane_gate' },
    { sprite: 'grapple_ring', x: 31, y: 3, grapple: true },
    { sprite: 'swing_ring', x: 31, y: 5 },
    { sprite: 'swing_ring', x: 31, y: 7 },
    { sprite: 'gate_narrow', x: 37, y: 12, text: 'lane_gate', opensWith: ['lane_gate'], openText: 'lane_gate_open' },
    { sprite: 'gate_narrow', x: 37, y: 13, text: 'lane_gate', opensWith: ['lane_gate'], openText: 'lane_gate_open' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (1 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'al_dinner_bell', x: 30, y: 10, decor: true },
    { sprite: 'cl6_tuft_b', x: 22, y: 2, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 23, y: 2, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_feathers', x: 32, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_green_patch_b', x: 33, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_boot', x: 41, y: 15, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { W: 'drift_front', w: 'window', '#': 'wall_top' },

  // A bell moth in the far end of the lane (x 28-34, row 15), under the rope.
  npcs: [
    { enemy: 'bell_moth', x: 30, y: 15, patrol: [28, 34], behaviour: 'patrol' },
  ],
};
