// THE PLUM GARDEN (cw_4), chapter 7, area 13 (the Castle Walls, batch A). Every line is (draft), 15 December 2026.
// Quiet; optional; the one soft room of the walls.
//
// A walled garden tucked inside the outer wall. Old plum trees, crooked and black, in full bloom under the frost (plum
// flowers in the cold: the only trees in the valley that don't mind tonight). Gravel paths, a stone basin frozen over,
// a wheelbarrow, a cold frame. Above the trees the petal stream (castleWalls.js `petalStream`): a faint ribbon of plum
// petals rising off the tallest crown to the top of the wall, frozen still in the air.
//
// Mossop the gardener (an old hare in a straw hat with a scarf tied over it) fusses at his trees with sacking
// (`cw4_meet` the first time in). Three clay smudge pots: Z lights one (scenes `cw4_pot_a`, `cw4_pot_b`). The third
// is under the rounded drift against the wall with a handle just showing: Bramble digs it out (`cw4_pot_dug`), then
// Z lights it (`cw4_pot_c`). With all three lit, `cw4_stream_wakes`: three warm pools, the nearest blossom goes dark
// and wet, and the petals let go one by one and the stream runs, up and over the wall.
//
// The ride (step onto the stream at the low stone bench under the tallest plum) is `planned` until batch B brings
// the highest roof (cw_s1); Mossop's word on it until then. A robin that follows whoever dug last; plum petals that
// fall one at a time, properly (Bramble goes for one). Reward: 65 G in the cold frame. No fights.
//
// Doors: east, the turret stair up to the wall-top (cw_3).
//
// Tile key (moatTiles.js): # the outer wall's cap, H its face (the garden's back wall), f the garden's low walls,
// , grass under frost, ; gravel paths, n snow, s the turret stair.

import { CW_BASE, CW_TILE_TEXTS, DECOR, FLAT, PURSE, BREATH } from './cwKit.js';

const TILES = [
  '##############################',
  '##############################',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'fnnn,,,,nnn,,,,,,,,,nnnn,,,,nf',
  'f,,,,,,,,,;;;;;,,,,,,,,,,,,,,f',
  'f,,,,,,,,;;,,,;;,,,,,,,,,,,,,f',
  'f,nn,,,,;;,,,,,;;;;;;;;;;;;;ss',
  'f,,,,,,;;,,,,,,,,,,,,,,,,,;;ss',
  'f,,,,,;;,,,,nn,,,,,,,,,,,,,;ss',
  'f,,,,;;,,,,,,,,,,,,,,,,,,,;;,f',
  'f,,,,;,,,,,,,,,,;;;;;;,,,,;,,f',
  'f,,nn;,,,,,,,,;;;,,,,;;;;;;,,f',
  'f,,,,;;,,,,,;;;,,,,,,,,,,,,,,f',
  'f,,,,,;;;;;;;,,,,,,,nnn,,,,,,f',
  'f,,,,,,,,;,,,,,,,,,,,,,,,,,,,f',
  'f,nnn,,,,;,,,,,,,,,,,,,,,nn,,f',
  'f,,,,,,,,;;,,,,,,,,,,,,,,,,,,f',
  'fnn,,,,,,,;,,,,,,,,,,,nnn,,,,f',
  'ffffffffffffffffffffffffffffff',
];

const LIT = (flag) => ({ after: flag });
const POT_GLOW = [
  { dy: -10, bloom: 9, strength: 0.6, flicker: 0.85, color: '255, 140, 60' },
  { dy: 2, pool: 58, strength: 0.5, flicker: 0.7, color: '255, 130, 55' },
];
// A plum: frost on its blossom until the pot by it is lit, then the warm, wet version.
const PLUM = (look, x, y, warmAfter) => [
  { sprite: `cwp_${look}`, x, y, text: 'cw4_plum', until: warmAfter },
  { sprite: `cwp_${look}_warm`, x, y, text: 'cw4_plum_warm', after: warmAfter },
];
// A smudge pot: Z lights it (its scene); lit, it glows.
const POT = (x, y, scene, more = {}) => [
  { sprite: 'cwp_pot', x, y, text: 'cw4_pot', playScene: scene, until: scene, ...more },
  { sprite: 'cwp_pot_lit', x, y, animation: 'cwp_pot_lit', speed: 0.16, text: 'cw4_pot_lit', glow: POT_GLOW, after: scene },
];

export const CW_PLUM_GARDEN = {
  ...CW_BASE,
  id: 'cw_4',
  name: 'THE PLUM GARDEN',
  music: 'castleWallsGarden',   // the area song's quiet mix (flute and harps only)
  ambience: 'calm_tower',
  tiles: TILES,
  playerStart: { x: 28, y: 10 },
  tileTexts: { ...CW_TILE_TEXTS, H: 'cw4_back_wall', '#': 'cw4_back_wall', f: 'cw4_low_wall' },

  // The stream off the tallest plum, up and over the wall (castleWalls.js).
  castleWalls: {
    petalStream: { flag: 'cw4_stream_wakes', from: [214, 66], via: [250, 0], to: [340, -60], petals: 160 },
  },

  // Petals caught still in the air under the trees (they chime as you walk through).
  frozenPetals: [{ x: 9, y: 9, n: 6 }, { x: 19, y: 12, n: 5 }, { x: 5, y: 16, n: 5 }, { x: 24, y: 16, n: 4 }],

  doors: [
    { x: 29, y: 9, w: 1, h: 3, to: 'cw_3', spawn: { x: 1, y: 10 } },
    // The petal ride, from the bench under the tallest plum: the highest roof (cw_s1, batch B).
    { x: 13, y: 8, w: 2, h: 1, to: 'cw_s1', spawn: { x: 10, y: 8 }, planned: true, after: 'cw_area_13_b', notYet: 'cw4_ride_wait' },
  ],

  cutscenes: [
    // The first time in: Mossop and his trees.
    { x: 20, y: 7, w: 8, h: 7, scene: 'cw4_meet' },
    // All three pots lit: the stream wakes.
    { x: 1, y: 6, w: 28, h: 15, scene: 'cw4_stream_wakes', afterAll: ['cw4_pot_a', 'cw4_pot_b', 'cw4_pot_c'] },
  ],

  narrations: [],

  props: [
    // --- The plums (the tallest one under the stream, with the low stone bench that's the step up) ---
    ...PLUM('plum_tall', 12, 7, 'cw4_pot_a'),
    ...PLUM('plum', 4, 10, 'cw4_pot_c'),
    ...PLUM('plum_b', 17, 10, 'cw4_pot_a'),
    ...PLUM('plum', 23, 14, 'cw4_pot_b'),
    ...PLUM('plum_b', 7, 18, 'cw4_pot_c'),
    ...PLUM('plum_b', 25, 19, 'cw4_pot_b'),
    { sprite: 'cwp_bench', x: 13, y: 8, ...DECOR, text: 'cw4_bench', breather: 'breather_plum_garden', breatherSeat: 10 },
    // --- The three smudge pots: two in plain sight, the third under the drift by the wall ---
    ...POT(15, 11, 'cw4_pot_a'),
    ...POT(20, 16, 'cw4_pot_b'),
    { sprite: 'cwp_pot_drift', x: 1, y: 7, dig: 'mound', digSets: 'cw4_pot_dug', text: 'cw4_pot_drift', dugText: 'cw4_pot_drift_dug', digText: 'cw4_pot_digging' },
    ...POT(1, 8, 'cw4_pot_c', { after: 'cw4_pot_dug' }),
    // --- Mossop, at his trees with sacking ---
    { sprite: 'cwf_mossop', x: 10, y: 12, animation: 'cwf_mossop', speed: 0.4, speaker: 'c7_mossop', cast: 'cw4_mossop', text: 'cw4_mossop', floats: 'cw4_mossop_floats', floatEvery: 11 },
    BREATH(10, 11, 0.26),
    { sprite: 'cwp_sacking', x: 9, y: 11, text: 'cw4_sacking' },
    // --- The garden's things ---
    { sprite: 'cwp_basin', x: 14, y: 14, text: 'cw4_basin' },
    { sprite: 'cwp_barrow', x: 18, y: 19, text: 'cw4_barrow' },
    { sprite: 'cwp_cold_frame', x: 22, y: 7, text: 'cw4_cold_frame' },
    PURSE(24, 7, 'cw4_frame_purse', 65),
    // --- Alive: the robin; petals that fall properly ---
    { sprite: 'cwp_robin', x: 6, y: 12, animation: 'cwp_robin', speed: 0.35, ...DECOR, text: 'cw4_robin' },
    { sprite: 'cwp_petal_fall', x: 18, y: 12, animation: 'cwp_petal_fall', speed: 0.18, ...DECOR, text: 'cw4_petal_fall' },
    { sprite: 'cwp_petal_fall', x: 6, y: 16, animation: 'cwp_petal_fall', speed: 0.15, ...DECOR },
    { sprite: 'cwp_drift_b', x: 21, y: 6, ...FLAT }, { sprite: 'cwp_drift', x: 1, y: 19, ...FLAT },
  ],

  npcs: [],
};
