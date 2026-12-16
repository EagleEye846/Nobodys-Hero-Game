// THE WALL-TOP (cw_3), chapter 7, area 13 (the Castle Walls, batch A). Every line is (draft), 15 December 2026.
// Long; fights; no puzzle.
//
// The wall-walk, wide enough for four, crenellated both sides. North: the white moat, the inner wall and the keep, the
// mountain (the open air `_`, fireworkShow.js kind 'roof', frozen since the rite). South: the town below, knocked
// about and lit by cooking fires, already standing its stalls back up (a far cheer now and then; once, a pop and a
// tiny "SORRY!"). Two small watch turrets. Streamers blown up from the festival caught on the merlons.
//
// The garrison: a snowman in a real helmet holding a paper Brolly on a stick, a board on it: GARRISON. The spyglass
// (Z: three looks, words over the picture, no box). The first of Bodkin's hour-boards by the first turret (Z strikes
// it; `cw_board_1`; nothing else happens yet). Pigeons along the parapet; a kettle frozen mid-pour in the second
// turret, the 70 G purse behind it. Fights: a Grin Mask (blown up here), a Dud Shell, the first Rimed Ridge Tile.
//
// Doors: the gate stair down to the outer wall's foot (cw_2, south-west). West, a turret stair down to the plum
// garden (cw_4). East, along and down to storehouse row (cw_5: `planned`, batch B).
//
// Tile key (moatTiles.js): _ open air (the view north), f the parapets, . the wall-walk's flags, n snow on it,
// s the gate stair's head, e 7 5 6 8 the town's roofs and walls below, X its streets.

import { CW_BASE, CW_TILE_TEXTS, DECOR, FLAT, PURSE } from './cwKit.js';

const TILES = [
  '____________________________________________________________',
  '____________________________________________________________',
  '____________________________________________________________',
  '____________________________________________________________',
  '____________________________________________________________',
  '____________________________________________________________',
  '____________________________________________________________',
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
  'nnnn......nn.........nnn..........n.......nnnn.........nnnnn',
  '............................................................',
  '....n.......................nn......................n.......',
  '..........nnn........................nnn..................n.',
  'n....ssss.....nn.........................nn..........nnnnnnn',
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
  'eeeeeeeeeeeXXXXeeeeeeeeeeXXXXXeeeeeeeeeeXXXXXeeeeeeeeeeeXXee',
  '77777777777XXXX7777777777XXXXX7777777777XXXXX77777777777XX77',
  '56556856556XXXX5655655655XXXXX5655655685XXXXX56556556556XX65',
  'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
];

// The view north from up here: the moat (frozen white since the rite), the inner wall and the keep, the mountain.
const VIEW = { kind: 'roof', horizon: 100, peak: { x: 520, y: 40 }, big: 0.9, keep: 470, snow: 0.9, frozenAfter: 'fn_rite' };

const MERLONS = (x, y) => ({ sprite: 'cwp_merlons', x, y, ...DECOR });
const STREAMERS = (x, y, speed = 0.5) => ({ sprite: 'cwp_streamers', x, y, animation: 'cwp_streamers', speed, ...DECOR, text: 'cw3_streamers' });
const PIGEONS = (x, y, speed = 0.3) => ({ sprite: 'cwp_pigeons', x, y, animation: 'cwp_pigeons', speed, ...DECOR, text: 'cw3_pigeons' });
// The town's cooking fires far below; somebody down there now and then.
const TOWN_FIRE = (x, more = {}) => ({
  sprite: 'cwp_town_fire', x, y: 17, animation: 'cwp_town_fire', speed: 0.2, ...DECOR, text: 'cw_town_below',
  glow: [{ dy: -8, bloom: 8, strength: 0.55, flicker: 0.8, color: '255, 150, 70' }, { dy: 2, pool: 40, strength: 0.4, flicker: 0.7, color: '255, 140, 60' }],
  ...more,
});

export const CW_WALL_TOP = {
  ...CW_BASE,
  id: 'cw_3',
  name: 'THE WALL-TOP',
  fireworkSky: VIEW,
  tiles: TILES,
  playerStart: { x: 7, y: 11 },
  tileTexts: { ...CW_TILE_TEXTS, f: 'cw3_parapet' },

  doors: [
    { x: 5, y: 12, w: 4, h: 1, to: 'cw_2', spawn: { x: 15, y: 17 } },
    { x: 0, y: 8, w: 1, h: 5, to: 'cw_4', spawn: { x: 28, y: 10 } },
    // On along the wall and down to storehouse row (batch B).
    { x: 59, y: 8, w: 1, h: 5, to: 'cw_5', spawn: { x: 1, y: 10 }, planned: true, after: 'cw_area_13_b', notYet: 'cw3_east_dark' },
  ],

  cutscenes: [],
  narrations: [],

  props: [
    // --- Merlons along both parapets; the streamers blown up from the festival, caught and standing straight out ---
    MERLONS(2, 7), MERLONS(8, 7), MERLONS(20, 7), MERLONS(26, 7), MERLONS(32, 7), MERLONS(46, 7), MERLONS(52, 7),
    MERLONS(14, 13), MERLONS(20, 13), MERLONS(30, 13), MERLONS(36, 13), MERLONS(48, 13), MERLONS(54, 13),
    STREAMERS(22, 7), STREAMERS(34, 7, 0.45), STREAMERS(50, 13, 0.55), STREAMERS(16, 13, 0.5),
    // --- The first turret: the garrison, and the first hour-board by its door ---
    { sprite: 'cwp_turret', x: 11, y: 8, text: 'cw3_turret' },
    { sprite: 'cwp_snowman', x: 15, y: 9, text: 'cw3_snowman' },
    { sprite: 'cwp_hour_board', x: 10, y: 9, text: 'cw3_board', playScene: 'cw3_board' },
    // --- The spyglass on its swivel ---
    { sprite: 'cwp_spyglass', x: 28, y: 8, animation: 'cwp_spyglass', speed: 0.15, playScene: 'cw3_spyglass' },
    // --- The second turret: the kettle frozen mid-pour, the purse behind it ---
    { sprite: 'cwp_turret', x: 41, y: 8, text: 'cw3_turret_2' },
    { sprite: 'cwp_kettle', x: 43, y: 9, text: 'cw3_kettle' },
    PURSE(44, 8, 'cw3_kettle_purse', 70),
    // --- Pigeons that shuffle along the parapet ---
    PIGEONS(5, 13), PIGEONS(24, 7, 0.35), PIGEONS(38, 13, 0.28), PIGEONS(56, 7, 0.32),
    // --- Snow drifted against the parapets ---
    { sprite: 'cwp_drift', x: 18, y: 8, ...FLAT }, { sprite: 'cwp_drift_b', x: 36, y: 12, ...FLAT }, { sprite: 'cwp_drift', x: 49, y: 8, ...FLAT },
    // --- The town below, lit by its cooking fires ---
    TOWN_FIRE(4, { floats: 'cw3_town_floats', floatEvery: 12 }), TOWN_FIRE(13), TOWN_FIRE(27, { floats: 'cw3_town_floats_b', floatEvery: 15 }),
    TOWN_FIRE(42), TOWN_FIRE(52, { floats: 'cw3_town_floats', floatEvery: 13 }),
  ],

  npcs: [
    { enemy: 'grin_mask', x: 20, y: 10, patrol: [17, 24], behaviour: 'wander' },
    { enemy: 'dud_shell', x: 33, y: 11, patrol: [30, 36], behaviour: 'wander' },
    { enemy: 'rimed_ridge_tile', x: 47, y: 10, patrol: [45, 52], behaviour: 'wander' },
  ],
};
