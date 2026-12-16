// THE OUTER WALL'S FOOT (cw_2), chapter 7, area 13 (the Castle Walls, batch A). Every line is (draft), 15 December
// 2026. A tall room; puzzle: steer Bramble.
//
// The castle's outer wall: a sloped base of big fitted grey stones (W), white plaster above (H), its cap (#) at the
// top with a windlass beside a gap in the parapet. The gate arch at the bottom, its iron grille down and iced in its
// grooves. A sentry box with a snow hat. A notice.
//
// Scene 2.55 (`cw2_stone`, mandatory, walking up to the wall): "Cracks are just branches going inwards." Then E at the
// wall's foot (right of the gate, where the cracks start) sends Bramble up (castleWalls.js `climb`). The cracks fork
// four times. Dry cracks are dark; iced cracks shine blue, and on those he slides back to the last ledge ("aaaAAAa",
// no harm). At the third fork a crack runs off sideways to a jackdaw's nest on a drain spout (80 G and a festival
// token). An owl asleep in an arrow slit by the third ledge; sparrows in the top cracks. At the top he winds the
// windlass (`cw2_windlass`): the grille grinds up half way, and stays (he pegs it). Then the gate is the way on.
//
// No fights. Reward: the nest purse.
//
// Doors: south, the steps down to the frozen moat (cw_1). North, through the gate to the stair up to the wall-top
// (cw_3), once the grille is up.
//
// Tile key (moatTiles.js): # the wall's cap, H the white plastered wall, W the sloped base of fitted stones, D the gate
// arch, n lying snow, X the road to the gate, O boulders, f the bank's parapet, s steps.

import { CW_BASE, CW_TILE_TEXTS, DECOR, FLAT } from './cwKit.js';

const TILES = [
  '##############################',
  '##############################',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWDDDDWWWWWWWWWWWWW',
  'nWWnnnnnnnnnnXXXXnnnnnnnnnWWnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'OnnnnnnnnnnnnXXXXnnnnnnnnnnnnO',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'OnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnO',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnXXXXnnnnnnnnnnnnn',
  'fffffffffffffssssfffffffffffff',
];

// Bramble's route (pixels: his feet). The foot is at the wall's base right of the gate; the top is on the cap by
// the windlass. Each fork: dry (a number: the next ledge), iced ('slide': half way and back), or the nest ('find').
const LEDGES = [{ x: 360, y: 262 }, { x: 392, y: 212 }, { x: 352, y: 164 }, { x: 384, y: 116 }, { x: 364, y: 36 }];
const FORKS = [
  [
    { key: 'left', to: 'slide', path: [[360, 262], [346, 238], [338, 212]] },
    { key: 'right', to: 1, path: [[360, 262], [378, 240], [392, 212]] },
  ],
  [
    { key: 'left', to: 2, path: [[392, 212], [370, 190], [352, 164]] },
    { key: 'right', to: 'slide', path: [[392, 212], [410, 190], [416, 166]] },
  ],
  [
    { key: 'left', to: 'find', path: [[352, 164], [328, 160], [302, 150]], find: { flag: 'cw2_nest', gold: 80, text: 'cw2_nest_found' } },
    { key: 'up', to: 'slide', path: [[352, 164], [356, 140], [350, 118]] },
    { key: 'right', to: 3, path: [[352, 164], [370, 140], [384, 116]] },
  ],
  [
    { key: 'left', to: 4, path: [[384, 116], [372, 84], [364, 36]] },
    { key: 'right', to: 'slide', path: [[384, 116], [402, 90], [410, 62]] },
  ],
];

const SLIT = (x, y, more = {}) => ({ sprite: 'cwp_slit', x, y, ...DECOR, ...more });
const DRIFT = (x, y, b = false) => ({ sprite: b ? 'cwp_drift_b' : 'cwp_drift', x, y, ...FLAT });

export const CW_WALL_FOOT = {
  ...CW_BASE,
  id: 'cw_2',
  name: "THE OUTER WALL'S FOOT",
  tiles: TILES,
  playerStart: { x: 15, y: 28 },
  tileTexts: { ...CW_TILE_TEXTS, H: 'cw2_wall', W: 'cw2_wall_base', '#': 'cw2_wall', D: 'cw2_gate_arch', f: 'cw1_parapet', O: 'cw2_boulder' },

  castleWalls: {
    climb: {
      after: 'cw2_stone', done: 'cw_gate_up', scene: 'cw2_windlass', foot: { x: 22, y: 16 },
      ledges: LEDGES, forks: FORKS, heights: 'cw2_height', slides: 'cw2_slide',
      passes: [{ ledge: 3, text: 'cw2_owl' }],
    },
  },

  doors: [
    { x: 13, y: 29, w: 4, h: 1, to: 'cw_1', spawn: { x: 20, y: 5 } },
    { x: 13, y: 15, w: 4, h: 1, to: 'cw_3', spawn: { x: 7, y: 11 }, after: 'cw_gate_up', notYet: 'cw2_gate_shut' },
  ],

  cutscenes: [
    // Walking up to the wall: 2.55, stone isn't a tree.
    { x: 2, y: 18, w: 26, h: 2, scene: 'cw2_stone' },
  ],

  narrations: [],

  props: [
    // --- The gate: the grille down and iced; then wound half up and pegged ---
    { sprite: 'cwp_gate_shut', x: 13, y: 15, text: 'cw2_grille', until: 'cw_gate_up' },
    { sprite: 'cwp_gate_up', x: 13, y: 15, ...DECOR, text: 'cw2_grille_up', after: 'cw_gate_up' },
    // --- The top: the windlass by the gap in the parapet; sparrows in the top cracks ---
    { sprite: 'cwp_windlass', x: 23, y: 2, ...DECOR },
    { sprite: 'cwp_sparrows', x: 25, y: 4, animation: 'cwp_sparrows', speed: 0.4, ...DECOR },
    { sprite: 'cwp_sparrows', x: 19, y: 3, animation: 'cwp_sparrows', speed: 0.35, ...DECOR },
    // --- Arrow slits; the owl asleep in the one by the third ledge ---
    SLIT(4, 6), SLIT(9, 8), SLIT(27, 6), SLIT(6, 12), SLIT(10, 4),
    SLIT(23, 8, { sprite: 'cwp_owl', animation: 'cwp_owl', speed: 0.12 }),
    // --- The jackdaw's nest on a drain spout (the sideways crack at the third fork) ---
    { sprite: 'cwp_nest', x: 18, y: 9, ...DECOR },
    // --- At the foot: the sentry box with a snow hat, the notice ---
    { sprite: 'cwp_sentry_box', x: 5, y: 17, text: 'cw2_sentry_box' },
    { sprite: 'cwp_notice', x: 10, y: 17, text: 'cw2_notice' },
    // --- Snow drifted against the base ---
    DRIFT(1, 17), DRIFT(8, 16, true), DRIFT(18, 16, true), DRIFT(25, 17), DRIFT(4, 27), DRIFT(23, 26, true), DRIFT(26, 21, true),
  ],

  npcs: [],
};
