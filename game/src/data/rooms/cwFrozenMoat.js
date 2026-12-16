// THE FROZEN MOAT (cw_1), chapter 7, area 13 (the Castle Walls, batch A). Every line is (draft), 15 December 2026.
//
// Past fn_29's dropped gate the causeway to the castle used to be a three-span stone bridge. The shake has dropped
// the middle span: two stubs stick out with nothing between them. The way across is the moat itself, frozen white.
// You skate: the ice (`z`) builds speed, you overshoot and bump. The bridge's fallen stones stand out of the ice like
// teeth, and they and the mooring posts are the bumpers. It isn't a puzzle; it's a toy. Patches of rough snow (`n`)
// at both banks and round the two Spinning Tops, so no fight starts mid-slide.
//
// Mandatory scenes: `cw1_arrive` on the near bank (Bramble's FLOOR). The first time you're out in the middle, the shape
// under the ice goes by (castleWalls.js `underIce`, first tremor) and a hairline crack follows it (props after
// `cw1_shadow`). Finds: the boat frozen in to the east (85 G: skate at it from the reed bed to its north, which
// catches you right at its side), and 60 G at the end of the far stub (walk out from the far bank).
//
// Doors: south, up the steps to fn_29's gate. North, the steps up the far bank to the outer wall's foot (cw_2).
//
// Tile key (moatTiles.js, `tileLook: 'moat'`): _ open air (the view: mountain, the keep above the far wall), f the
// bank's parapet and the stubs' parapets, s steps, n lying snow, X old cobbles (the
// causeway's road), g the bridge deck, O the broken ends (fallen stones), z the frozen moat.

import { CW_BASE, CW_TILE_TEXTS, DECOR, FLAT, PURSE, FIRE } from './cwKit.js';

const TILES = [
  '____________________________________________',
  '____________________________________________',
  '____________________________________________',
  '____________________________________________',
  'fffffffffffffffffffssssfffffffffffffffffffff',
  'nnnnnnnnnnnnnnnnnnnXXXXnnnnnnnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnnnnnXXXXnnnnnnnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnnnnfggggfnnnnnnnnnnnnnnnnnnnn',
  'zznnnzzzznnnzzzzzzfggggfzzzznnnzzzzzznnnnzzz',
  'zzzzzzzzzzzzzzzzzzfggggfzzzzzzzzzzzzzzzzzzzz',
  'zzzzzzzzzzzzzzzzzzfggggfzzzzzzzzzzzzzzzzzzzz',
  'zzzzzzzzzzzzzzzzzzfOOOOfzzzzzzzzznnnnzzzzzzz',
  'zzzzzzzznnnzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz',
  'zzzzzzznnnnzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz',
  'zzzzzzzznnzzzzzzzzfOOOOfzzzzzzzzzzzzzzzzzzzz',
  'zzzzzzzzzzzzzzzzzzfggggfzzzzzzzznnnzzzzzzzzz',
  'zzzzzzzzzzzzzzzzzzfggggfzzzzzzznnnnzzzzzzzzz',
  'zzzzzzzzzzzzzzzzzzfggggfzzzzzzzznnzzzzzzzzzz',
  'zzznnnzzzzznnzzzzzfggggfzzzzznnnzzzzzzznnzzz',
  'nnnnnnnnnnnnnnnnnnfggggfnnnnnnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnnnnnXXXXnnnnnnnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnnnnnXXXXnnnnnnnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnnnnnXXXXnnnnnnnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnnnnnXXXXnnnnnnnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnnnnnXXXXnnnnnnnnnnnnnnnnnnnnn',
  'fffffffffffffffffffssssfffffffffffffffffffff',
];

// The view north: the mountain filling the top of the room, the keep white above the far wall. The moat's own
// ice is the room's tiles.
const VIEW = { kind: 'bank', horizon: 64, peak: { x: 360, y: 6 }, big: 1.2, keep: 352, snow: 0.9 };

const TOOTH = (which, x, y) => ({ sprite: `cwp_tooth_${which}`, x, y, text: 'cw1_tooth' });
const POST = (x, y) => ({ sprite: 'cwp_post', x, y, text: 'cw1_post' });
const REEDS = (x, y, b = false) => ({ sprite: b ? 'cwp_reeds_b' : 'cwp_reeds', x, y, ...DECOR, text: 'cw1_reeds' });
const DRIFT = (x, y, b = false) => ({ sprite: b ? 'cwp_drift_b' : 'cwp_drift', x, y, ...FLAT });
const CRACK = (x) => ({ sprite: 'cwp_ice_crack', x, y: 13, ...FLAT, after: 'cw1_shadow' });

export const CW_FROZEN_MOAT = {
  ...CW_BASE,
  id: 'cw_1',
  name: 'THE FROZEN MOAT',
  fireworkSky: VIEW,
  tiles: TILES,
  playerStart: { x: 20, y: 24 },
  tileTexts: { ...CW_TILE_TEXTS, f: 'cw1_parapet', g: 'cw1_stub', O: 'cw1_broken_end' },

  // The shape under the ice: the first time you're out in the middle (castleWalls.js).
  castleWalls: {
    underIce: {
      flag: 'cw1_shadow', at: { x: 0, y: 11, w: 44, h: 4 }, y: 200, seconds: 7,
      lines: [['bramble', 'cw1_shadow_bramble', 1.6], ['ves', 'cw1_shadow_ves', 4.2]],
    },
  },

  doors: [
    { x: 19, y: 25, w: 4, h: 1, to: 'fn_29', spawn: { x: 20, y: 4 } },
    { x: 19, y: 4, w: 4, h: 1, to: 'cw_2', spawn: { x: 15, y: 28 } },
  ],

  cutscenes: [
    // On the near bank: Bramble's FLOOR.
    { x: 10, y: 20, w: 24, h: 2, scene: 'cw1_arrive' },
  ],

  narrations: [],

  props: [
    // --- The bridge's fallen stones, standing out of the ice like teeth; the old mooring posts ---
    TOOTH('a', 5, 10), TOOTH('b', 13, 9), TOOTH('c', 15, 15), TOOTH('a', 27, 10), TOOTH('b', 26, 16),
    TOOTH('c', 39, 9), TOOTH('a', 41, 16), TOOTH('b', 3, 15), TOOTH('c', 22, 12), TOOTH('a', 35, 14),
    POST(10, 17), POST(30, 12), POST(38, 17), POST(6, 12),
    // --- Frozen in at angles: the rowing boat (its purse and somebody's supper), the TEST crate, a paper carp ---
    { sprite: 'cwp_boat', x: 33, y: 12, text: 'cw1_boat' },
    PURSE(36, 11, 'cw1_boat_purse', 85),
    { sprite: 'cwp_supper', x: 33, y: 11, ...DECOR, text: 'cw1_supper' },
    { sprite: 'cwp_crate', x: 9, y: 6, text: 'cw1_crate' },
    { sprite: 'cwp_carp_tail', x: 25, y: 13, text: 'cw1_carp' },
    // The far stub's end: 60 G where the span broke off.
    PURSE(21, 10, 'cw1_stub_purse', 60),
    // --- Reeds stiff with rime along both shores, and the reed bed north of the boat ---
    REEDS(2, 8), REEDS(3, 8, true), REEDS(10, 8), REEDS(11, 8, true), REEDS(29, 8), REEDS(30, 8, true), REEDS(39, 8),
    REEDS(40, 8, true), REEDS(33, 11, true), REEDS(34, 10), REEDS(35, 10, true),
    REEDS(3, 18), REEDS(5, 18, true), REEDS(12, 18), REEDS(30, 18, true), REEDS(31, 18), REEDS(40, 18, true),
    // --- Snow drifted against the parapets ---
    DRIFT(2, 5), DRIFT(13, 6, true), DRIFT(28, 5), DRIFT(37, 6, true), DRIFT(4, 24), DRIFT(12, 23, true),
    DRIFT(28, 24), DRIFT(36, 23, true), DRIFT(15, 7, true), DRIFT(25, 19, true),
    // --- Alive: six ducks standing where the water was; a cat on the near stub, looking at the gap ---
    { sprite: 'cwp_ducks', x: 11, y: 14, animation: 'cwp_ducks', speed: 0.5, ...DECOR, text: 'cw1_ducks' },
    { sprite: 'cwp_stub_cat', x: 19, y: 15, animation: 'cwp_stub_cat', speed: 0.22, ...DECOR, text: 'cw1_cat' },
    // --- The crack that follows the shape across (drawn after it has passed) ---
    CRACK(0), CRACK(4), CRACK(8), CRACK(12), CRACK(16), CRACK(20), CRACK(24), CRACK(28), CRACK(32), CRACK(36), CRACK(40),
    // --- One watch fire by the gate steps, somebody's, left burning ---
    FIRE(16, 23), FIRE(26, 6, 0.21),
  ],

  // Two Spinning Tops out on the ice (each on its own snow patch) and a Dud Shell on the far bank by the crate.
  npcs: [
    { enemy: 'spinning_top', x: 9, y: 13, patrol: [8, 10], behaviour: 'wander' },
    { enemy: 'spinning_top', x: 33, y: 16, patrol: [32, 34], behaviour: 'wander' },
    { enemy: 'dud_shell', x: 7, y: 6, patrol: [5, 11], behaviour: 'wander' },
  ],
};
