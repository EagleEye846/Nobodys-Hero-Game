// THE BELLOWS PASS: the old road winds down out of the hills to the chasm. Below, along the bottom of
// the view, the drop, and far down in it, small with distance, the wind bridge. The way out at the
// bottom right comes down onto the bridge's near bank (el_wind_bridge). A puffscale off the road; a
// purse at the top. No puzzle.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_BELLOWS_PASS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_bellows_pass',
  // The room's name, for the Room Editor.
  name: "THE BELLOWS PASS",
  // Drawn and lit as the Ash Road (heaps, embers, weather and fights all work here), with the ember
  // lands' look (`tileLook: 'ember'`) and its own title card (THE BREATHING HILLS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'hills',
  tileLook: 'ember',
  // The hills have almost no music: the breath is the beat, and "In, and Out" (breathingHillsTheme.js, draft)
  // sits very quietly under it.
  music: 'breathingHills',
  ambience: 'ash_cinder',
  weather: { kind: 'ash_warm', flakes: 0.18, haze: 0.5, gusts: 0.3, embers: 1.2, warm: 1.2, fall: 0.5 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  lamplight: { tint: '60, 22, 12' },
  // The land breathes out every so often (src/overworld/breathingHills.js). Nothing hangs on it.
  // (draft, 4 Dec 2026) Quicker than the rooms before: it's waking.
  breathing: { every: 6.5, phase: 5.5, strength: 0.8 },

  tiles: [
    '###################################',
    '######WWWWWWWWWW###################',
    '###WWW..........WWWWWWW############',
    '##W..........,.........WWWWW#######',
    '#W..::::.....................WW####',
    '::::..::::.........*...........W###',
    '::.......:::::...................W#',
    '#W...*.......::::.....,..........W#',
    '##W.............:::::............W#',
    '###W................:::::........W#',
    '####W.......,...........:::......W#',
    '#####W....................::.....W#',
    '######W.......*.............::...W#',
    '#######W.......................::W#',
    '########WW...........,..........:W#',
    '##########W......................:#',
    '###########W.....................::',
    '############WWWWW...........,.....:',
    '/////////////////WWWWWWWWWWWWWWWWW#',
    '//////////////////////////////////#',
    '//////////////////////////////////#',
    '///////////////////////////////////',
  ],

  playerStart: { x: 1, y: 5 },

  doors: [
    { x: 0, y: 5, w: 1, h: 2, to: 'bh_last_shelter', spawn: { x: 28, y: 9 } },
    // the wind bridge's near bank
    { x: 34, y: 16, w: 1, h: 2, to: 'el_wind_bridge', spawn: { x: 1, y: 10 } },
  ],

  cutscenes: [
    // (draft, 30 Nov 2026) The first sight of the bridge, and a speck at its far gate (src/data/scenes/ch6Moments.js).
    { x: 3, y: 3, w: 1, h: 6, scene: 'far_below', until: ['tatter_takes_the_ember', 'dragon_wakes'] },
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    { sprite: 'bh_far_bridge', x: 14, y: 20, decor: true, walkable: true },
    // (draft, 30 Nov 2026) Ferris, a speck sat against the far gate, from the moment you've spotted him till you meet him on the bridge.
    { sprite: 'bh_far_fox', x: 17.2, y: 19.3, decor: true, walkable: true, after: 'far_below', until: ['tatter_takes_the_ember', 'dragon_wakes'] },
    { sprite: 'el_scale_standing_b', x: 9, y: 11, text: 'scale_standing' },
    { sprite: 'gold_pouch', x: 14, y: 3, text: 'pass_pouch', gold: 90, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 27, y: 14, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_obsidian', x: 6, y: 2, decor: true },
    { sprite: 'cl6_obsidian', x: 20, y: 3, decor: true },
    { sprite: 'cl6_fireweed_b', x: 31, y: 10, walkable: true, decor: true },
    { sprite: 'el_glass', x: 31, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 22, y: 15, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 22, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed', x: 13, y: 14, walkable: true, decor: true },
    { sprite: 'el_ox_bones', x: 20, y: 12, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    { enemy: 'puffscale', x: 24, y: 6, patrol: [20, 28], behaviour: 'patrol' },
  ],
};
