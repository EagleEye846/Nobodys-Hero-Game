// THE ASH LINE: where the Ash Road's grey gives out. The ash lies as it has all chapter on the west
// side of the room, and stops along a ragged line, as a tide stops: past it the ground is black,
// baked hard, cracked, and warm through your boots. On a rise to the north a dead tree with every
// branch swept east, pointing. Across the whole room, a band of HOT GROUND (the teach): straight
// along the road it's too far to walk; two cool stones in it, north and south of the road, make it
// two short hops. (Or run it.) `into_the_embers` plays at the line. A cinder adder basks in the
// south-east, off the scene's walk. A purse up on the rise by the tree.
// (draft, 23 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_ASH_LINE = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_ash_line',
  // The room's name, for the Room Editor.
  name: "THE ASH LINE",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.55, haze: 0.5, gusts: 0.6, embers: 1.4, warm: 1.1, fall: 0.85 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },

  tiles: [
    '####################################',
    '##############WW####################',
    '##########WWWW..WWWWWWW#############',
    '#########Wq.qbbbb.+++++WWWW#########',
    '#####WWWWqqq.bBBb..+++++...WW#######',
    '####Wqqq......bb...+++++....*WWW####',
    '####qqqqqq..........+++++.,,....WW##',
    '#WWWqqqqqq.q.......++-++.......,..W#',
    'Wqqqqqqqq.q........+++++...........W',
    ':::::::::::::::::::+++++::::::::::::',
    '::::::::::::::::::+++++:::::::::::::',
    '##qqqqqqqqq.........+++++..........#',
    '##qqqqqqqq.........++-++..........##',
    '##qqqqqqq..........+++++....,,...*##',
    '####qqqq...........+++++.,........##',
    '#######qqq.........+++++..........##',
    '#######qq.qq........+++++.*...,,..##',
    '#################.+++++#####...#####',
    '####################################',
    '####################################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 1, y: 9 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    // (draft, 24 Nov 2026) From the Flint Pits' adit (area 10's last room): the grey stretch comes out here now.
    { x: 0, y: 9, w: 1, h: 2, to: 'fp_adit', spawn: { x: 42, y: 5 } },
    { x: 35, y: 9, w: 1, h: 2, to: 'el_scale_field', spawn: { x: 1, y: 9 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // (draft, 27 Nov 2026) Banter triggers are whole bands across the room (a line you cross), not a patch.
    // (draft) Chapter 6 banter, second batch (src/data/scenes/ch6Banter.js): optional, plays once.
    // (draft, 27 Nov 2026) `banter_on_the_line` is optional now: Z on the prop it's about (props below).
    // Where the grey stops.
    { x: 12, y: 2, w: 1, h: 16, scene: 'into_the_embers' },
    // (draft, 29 Nov 2026) Ferris, on the far side of the hot ground, straight after (src/data/scenes/ferrisOnTheRoad.js).
    { x: 16, y: 2, w: 1, h: 16, scene: 'ferris_at_the_line', after: 'into_the_embers' },
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (29 Nov 2026, Patrick: no save points in the ember lands) A save crystal near the way in.
    { sprite: 'savepoint', x: 4, y: 7, save: true },
    // The pointing tree, up on the rise, and the purse at its foot.
    { sprite: 'el_pointing_tree', x: 14, y: 3, text: 'pointing_tree' },
    { sprite: 'gold_pouch', x: 17, y: 4, text: 'line_pouch', gold: 60, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // Where the ash stops: an ox's bones and a wheel, from a cart that didn't go on.
    // (draft, 27 Nov 2026) The edge of the grey, where the ash stops in a line (flat, on the ground). Z on it the first
    // time, once the line's been seen, plays `banter_on_the_line`; after that, its own words.
    { sprite: 'el_glass_b', x: 10, y: 12, flat: true, walkable: true, text: 'ash_line_edge', after: 'banter_on_the_line' },
    { sprite: 'el_glass_b', x: 10, y: 12, flat: true, walkable: true, text: 'ash_line_edge', notice: true, playScene: 'banter_on_the_line', after: 'into_the_embers', until: 'banter_on_the_line' },
    { sprite: 'el_ox_bones', x: 6, y: 13, flat: true, walkable: true, text: 'ox_bones' },
    { sprite: 'el_wheel', x: 8, y: 6, text: 'wheel' },
    // The heat ahead, and the red glow on the horizon.
    { sprite: 'lc_glow', x: 21, y: 9, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.3, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 34, y: 6, walkable: true, flat: true, glow: [{ dy: -4, pool: 130, strength: 0.4, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 33, y: 15, walkable: true, flat: true, glow: [{ dy: -4, pool: 100, strength: 0.3, flicker: 0.14, color: '255, 70, 24' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // where the grey gives out: a tuft of the last green on the ash side; past the line, fireweed (the first
    // thing back after a fire) in pink spikes, basalt stubs, black glass and a little smoking cone on the
    // black ground.
    { sprite: 'cl6_tuft', x: 6, y: 6, walkable: true, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 28, y: 6, text: 'cl6_basalt' },
    { sprite: 'cl6_obsidian', x: 32, y: 7, decor: true },
    { sprite: 'cl6_fumarole', x: 25, y: 4, animation: 'cl6_fumarole', speed: 0.25, text: 'cl6_fumarole' },
    { sprite: 'cl6_fireweed', x: 27, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 30, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 9, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 31, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 26, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 3, y: 8, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // A cinder adder basking on the warm ground in the south-east (x 26-32, row 15): well clear of the
  // scene's walk at the ash line (x 10-14) and of the road.
  npcs: [
    { enemy: 'scorched_cinder_adder', x: 29, y: 15, patrol: [26, 32], behaviour: 'patrol' },
  ],
};
