// PIM'S HOLLOW: a round hollow under an overhang of black rock, out of the wind, warm as a kitchen.
// Pim, a sand skink, lives here, and trades with whoever comes by (nobody, mostly). Her hut is a
// wall of stacked stones with one great scale laid over it for a roof. Her kettle sits on its own
// little vent. And by the door, tied to a stick in a pot, a tomato plant: the one green thing for
// miles, grown huge in the heat (the landmark). A save crystal. No monsters. `pims_hollow` as you
// come up out of the gully. Her stall is `pims_stall` (src/data/shops.js).
// (draft, 23 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

import { KITE_CLUES, KITE_WAY_FOUND } from '../scenes/kiteTrail.js';

// (draft, 28 Nov 2026) The kite's trail (src/data/scenes/kiteTrail.js): Bramble only feels the draught out of the
// split once you carry Gran-gran's reel and have seen three of the four clues. Where you meet him on it: the
// middle of the hollow, where both ways in (the gully, the road from the east) cross.
const DRAUGHT = { scene: 'kite_draught', after: 'pims_hollow', gear: 'kite_reel', afterSome: [3, KITE_CLUES], until: KITE_WAY_FOUND };

export const EL_PIMS_HOLLOW = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_pims_hollow',
  // The room's name, for the Room Editor.
  name: "PIM'S HOLLOW",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_station',
  weather: { kind: 'ash_warm', flakes: 0.2, haze: 0.35, gusts: 0.25, embers: 1.2, warm: 1.2, fall: 0.6 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },

  tiles: [
    '###########.################',
    '###########.################',
    '##########W.##WWWWW#########',
    '########WW..WW.....WWW######',
    '#####WWW..............WWW###',
    '####W....................###',
    '####.....................###',
    '###W.....................WWW',
    '##W.....................::::',
    '##...............:::::::::::',
    '##...........:::::::::::...#',
    '###..........::::.........##',
    '#####.,,.....::......,...###',
    '#####....,...::.....,...####',
    '########.....::......#######',
    '###########..::..###########',
    '#############::#############',
    '#############::#############',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 13, y: 16 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 13, y: 17, w: 2, h: 1, to: 'el_bellows', spawn: { x: 14, y: 1 } },
    // (draft, 24 Nov 2026) Door 2: the way on is now the Slag Rivers (it was the wind bridge; the Breathing Hills
    // come down to the bridge's near bank instead).
    { x: 27, y: 8, w: 1, h: 2, to: 'sr_red_steps', spawn: { x: 1, y: 3 } },
    // (draft, 23 Nov 2026) The cleft in the back wall, once Bramble has dug its mouth out: the star detour
    // (the glass hollow, gh_hollow_rim; chapter 6's star guardian, Highflyer).
    { x: 11, y: 0, w: 1, h: 1, to: 'gh_hollow_rim', spawn: { x: 15, y: 22 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (draft, 27 Nov 2026) Banter triggers are whole bands across the room (a line you cross), not a patch.
    // (draft) Chapter 6 banter, second batch (src/data/scenes/ch6Banter.js): optional, plays once.
    // (draft, 27 Nov 2026) `banter_eyes_count` is optional now: Z on the prop it's about (props below).
    // Up out of the gully.
    { x: 1, y: 13, w: 26, h: 1, scene: 'pims_hollow' },
    // (draft, 28 Nov 2026) The kite's trail: Bramble feels the draught (once, with the reel and three clues).
    { x: 12, y: 8, w: 7, h: 6, ...DRAUGHT },
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_boy_pile', x: 23, y: 11, text: 'boy_pile' },
    // The hut, and what's round it.
    { sprite: 'el_hut', x: 11, y: 4, text: 'hut' },
    // (draft, 27 Nov 2026) Z on it plays `banter_eyes_count` the first time; after that, its own words.
    { sprite: 'el_tomato', x: 15, y: 4, text: 'tomato', after: 'banter_eyes_count' },
    { sprite: 'el_tomato', x: 15, y: 4, text: 'tomato', notice: true, playScene: 'banter_eyes_count', until: 'banter_eyes_count' },
    { sprite: 'el_kettle', x: 17, y: 5, text: 'kettle', animation: 'el_kettle', speed: 0.35 },
    // Pim, at her door.
    { sprite: 'el_pim', x: 12, y: 6, shop: 'pims_stall', animation: 'el_pim', speed: 0.32 },
    // Her stock in trade, waiting to be sold to somebody: scales off the field.
    { sprite: 'el_scale_b', x: 19, y: 9, text: 'pims_scales' },
    { sprite: 'el_scale', x: 6, y: 7, text: 'pims_scales' },
    // (draft, 23 Nov 2026) THE CLEFT: a split in the back of the hollow (x 11), warm air and a glint of green glass
    // coming out of it, its mouth choked with soft ash. Bramble digs it (digging.js), and the way is open to the
    // glass hollow (the star detour). Nothing on the main road needs it.
    // (draft, 28 Nov 2026) Hidden until the kite's trail is followed (kite_draught, or a save that already found the
    // way): before, a dark crack with ash packed in it, no gleam, no "!", nothing Bramble will dig.
    { sprite: 'gh_cleft_dark', x: 11, y: 1, walkable: true, flat: true, decor: true, until: KITE_WAY_FOUND },
    { sprite: 'hd_soft_mound', x: 11, y: 2, text: 'cleft_ash', until: KITE_WAY_FOUND },
    { sprite: 'gh_cleft', x: 11, y: 1, animation: 'gh_cleft', speed: 0.5, walkable: true, flat: true, decor: true, after: KITE_WAY_FOUND },
    { sprite: 'hd_soft_mound', x: 11, y: 2, dig: 'mound', text: 'cleft_mound', digText: 'cleft_dig', dugText: 'cleft_dug', notice: true, after: KITE_WAY_FOUND },
    // The save crystal, by the warm rock.
    { sprite: 'savepoint', x: 8, y: 10, save: true },
    // (draft, 29 Nov 2026) A green updraft by the save, for Highflyer's trail (the Bellows next door, the split here).
    { sprite: 'travel_draft', x: 8, y: 11, travel: 'pims_hollow', animation: 'travel_draft', speed: 0.14, notice: true, walkable: true },
    { sprite: 'lc_glow', x: 17, y: 5, walkable: true, flat: true, glow: [{ dy: -4, pool: 60, strength: 0.3, flicker: 0.14, color: '255, 120, 44' }] },
    { sprite: 'lc_glow', x: 13, y: 8, walkable: true, flat: true, glow: [{ dy: -4, pool: 120, strength: 0.24, flicker: 0.14, color: '255, 140, 60' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // basalt stubs and black glass against the back of the hollow, a little fireweed (Pim's tomato is still
    // the only green).
    { sprite: 'cl6_basalt_stubs', x: 19, y: 4, decor: true },
    { sprite: 'cl6_obsidian', x: 23, y: 5, decor: true },
    { sprite: 'cl6_fireweed', x: 21, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 4, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 9, y: 12, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // None. Somewhere to stop.
  npcs: [

  ],
};
