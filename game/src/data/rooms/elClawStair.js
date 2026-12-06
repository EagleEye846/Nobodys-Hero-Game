// THE CLAW STAIR: three terraces up a mountainside, one over another, each reached by a jump up a
// step and a shelf of basalt. Gouged down the rock above the middle terrace, three great claw marks
// (the landmark). At the top, the way on is a gap between two jaws of rock, and caught across it an
// old shed skin, grey and dry as paper. The FINALE: take fire up to it. The only fire is a burning
// heap on an island far out in a pool of hot ground at the bottom, too wide to run: only Bramble,
// steered alone (E), walks out to it. Then up, with the ember: a strip of hot ground (run; it keeps
// the ember hot), a vent across the middle terrace, and on the top terrace two vents one after the
// other, the second breathing in and out. Two cracks by the top of the climb to warm the ember. A
// furzepig on the middle terrace by the landing, a cinder adder on the bottom terrace, east. A purse
// at the top terrace's dead end.
// (draft, 23 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a chasm   =  a bridge of fitted stone   O  boulder   R  rubble   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const EL_CLAW_STAIR = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'el_claw_stair',
  // The room's name, for the Room Editor.
  name: "THE CLAW STAIR",
  // Drawn and lit as the Ash Road (so its heaps, embers, weather and fights all work here), with the
  // ember lands' own look (`tileLook: 'ember'`, emberTiles.js) and title card (THE EMBER LANDS).
  area: 'ashroad',
  titleArea: 'embers',
  tileLook: 'ember',
  // "Footprints Fill In" for now: the ember lands have no song of their own yet (the plan wants hand drums
  // and a ticking heat; see the area doc).
  music: 'ash',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.25, haze: 0.5, gusts: 0.6, embers: 2.2, warm: 1.5, fall: 0.75 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  // Lit from below, red (src/overworld/lamplight.js).
  lamplight: { tint: '72, 26, 12' },
  embers: { reach: 22 },

  tiles: [
    '###############..#################',
    '#############WW..WWW##############',
    '###########WW......WW#############',
    '##########W##..,...##W############',
    '##############...#################',
    '#######WWWWWWW...WWWWWWWWWWW######',
    '#####WWW....................WW####',
    '####W..*......................####',
    '####W....................,....####',
    '####*.....................,...####',
    '#####.......................######',
    '#####B############################',
    '####WbWWWWWWWWWWWWWWWWWWWWWWW#####',
    '###W................+++......WW###',
    '###.......,.........+++.......W###',
    '###........,........+++........###',
    '####................+++........###',
    '###########################B######',
    '####WWWWWWWWWWWWWWWWWWWWWWWbWW####',
    '##WW++++++....................WW##',
    '##.+++++++++....................##',
    '##+--++++++++...........,.......##',
    '##+--+++++++++....,.............##',
    '##+++++++++++......,............##',
    '###+++++++++...................###',
    '#####+++++...................#####',
    '#############.........############',
    '################..################',
  ],

  // Where the player starts, in tile coordinates.
  playerStart: { x: 16, y: 26 },

  // Walking onto a door's tiles takes you to another room; `spawn` is where you arrive.
  doors: [
    { x: 16, y: 27, w: 2, h: 1, to: 'el_wind_bridge', spawn: { x: 37, y: 1 } },
    { x: 15, y: 0, w: 2, h: 1, to: 'el_chalk_scale', spawn: { x: 14, y: 16 } },
  ],

  // Stepping onto these tiles plays a cutscene (a file in src/data/scenes/).
  cutscenes: [
    // The first look up the stair, from the bottom.
    // (draft, 27 Nov 2026) `the_claw_stair` is optional now: Z on the prop it's about (props below).
  ],

  // Things you can press Z on. `text` names a section of interactions/emberlands.txt.
  textFile: 'interactions/emberlands.txt',
  props: [
    // (29 Nov 2026, Patrick: no save points in the ember lands) A save crystal near the way in.
    { sprite: 'savepoint', x: 20, y: 25, save: true },
    // The bottom: the burning heap on its island in the fire. No running gets there.
    { sprite: 'el_smoulder', x: 3, y: 21, text: 'far_smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    // Tier 1: the claw marks on the rock above it, and a vent across it.
    // (draft, 27 Nov 2026) Z on it plays `the_claw_stair` the first time; after that, its own words.
    { sprite: 'el_claw_marks', x: 10, y: 12, decor: true, text: 'claw_marks', after: 'the_claw_stair' },
    { sprite: 'el_claw_marks', x: 10, y: 12, decor: true, text: 'claw_marks', notice: true, playScene: 'the_claw_stair', until: 'the_claw_stair' },
    { sprite: 'el_vent', x: 16, y: 13, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'claw' }, text: 'vent' },
    { sprite: 'el_vent', x: 16, y: 14, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'claw' }, text: 'vent' },
    { sprite: 'el_vent', x: 16, y: 15, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'claw' }, text: 'vent' },
    { sprite: 'el_vent', x: 16, y: 16, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'claw' }, text: 'vent' },
    // Tier 2: two, one after the other. The west one breathes in and out.
    { sprite: 'el_vent', x: 9, y: 6, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_a' }, text: 'vent' },
    { sprite: 'el_vent', x: 9, y: 7, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_a' }, text: 'vent' },
    { sprite: 'el_vent', x: 9, y: 8, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_a' }, text: 'vent' },
    { sprite: 'el_vent', x: 9, y: 9, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_a' }, text: 'vent' },
    { sprite: 'el_vent', x: 9, y: 10, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_a' }, text: 'vent' },
    { sprite: 'el_vent', x: 12, y: 6, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_b', cycle: [2.2, 2.2] }, text: 'vent' },
    { sprite: 'el_vent', x: 12, y: 7, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_b', cycle: [2.2, 2.2] }, text: 'vent' },
    { sprite: 'el_vent', x: 12, y: 8, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_b', cycle: [2.2, 2.2] }, text: 'vent' },
    { sprite: 'el_vent', x: 12, y: 9, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_b', cycle: [2.2, 2.2] }, text: 'vent' },
    { sprite: 'el_vent', x: 12, y: 10, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'pair_b', cycle: [2.2, 2.2] }, text: 'vent' },
    // A purse at the dead end of tier 2.
    { sprite: 'gold_pouch', x: 27, y: 8, text: 'stair_pouch', gold: 130, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // The top: an old shed skin caught across the gap, dry as paper. It would burn.
    { sprite: 'el_skin', x: 14, y: 5, burns: true, text: 'shed_skin', scorch: 'el_skin_ash' },
    { sprite: 'el_skin_b', x: 15, y: 5, burns: true, text: 'shed_skin', scorch: 'el_skin_ash' },
    { sprite: 'el_skin', x: 16, y: 5, burns: true, text: 'shed_skin', scorch: 'el_skin_ash' },
    { sprite: 'lc_glow', x: 7, y: 22, walkable: true, flat: true, glow: [{ dy: -4, pool: 150, strength: 0.42, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 21, y: 14, walkable: true, flat: true, glow: [{ dy: -4, pool: 90, strength: 0.34, flicker: 0.14, color: '255, 70, 24' }] },
    { sprite: 'lc_glow', x: 15, y: 3, walkable: true, flat: true, glow: [{ dy: -4, pool: 80, strength: 0.2, flicker: 0.14, color: '120, 200, 180' }] },
    // (draft, 23 Nov 2026) The bolder life pass (src/data/art/ch6Life.js, cl6_*):
    // basalt stubs and a smoking cone on the top terrace's dead end (east of the way up), black glass on the
    // bottom terrace's east end, fireweed on each terrace. Nothing on Bramble's walk to the fire, a vent or
    // the climb.
    { sprite: 'cl6_basalt_stubs', x: 21, y: 6, decor: true },
    { sprite: 'cl6_fumarole', x: 25, y: 6, animation: 'cl6_fumarole', speed: 0.25, decor: true },
    { sprite: 'cl6_obsidian', x: 28, y: 24, decor: true },
    { sprite: 'cl6_fireweed', x: 18, y: 25, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 14, y: 21, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 6, y: 15, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 27, y: 9, walkable: true, decor: true },
    { sprite: 'cl6_fireweed', x: 24, y: 14, walkable: true, decor: true },
    // (end of the bolder life pass)
  ],
  tileTexts: { '#': 'el_rock', W: 'el_rock', O: 'el_boulder', b: 'el_ledge', B: 'el_ledge', '-': 'el_cool', '/': 'el_chasm', ',': 'el_clinker', q: 'el_grey', '=': 'el_bridge' },

  // A furzepig on the middle terrace by the landing (x 23-28, row 14) and a cinder adder on the bottom
  // terrace, east (x 24-30, row 21). The scene at the bottom (row 23, x 13-21) walks only west of them.
  npcs: [
    { enemy: 'scorched_furzepig', x: 25, y: 14, patrol: [23, 28], behaviour: 'patrol' },
    { enemy: 'scorched_cinder_adder', x: 27, y: 21, patrol: [24, 30], behaviour: 'wander' },
  ],
};
