// THE TOR: a granite tor of great stacked blocks right across the way, rock walls either side, so the
// only way on is over the top: a jump onto the step (x 10), a jump onto the top, and off the far side
// (or back up its step, x 23). From the top, north over the drop, the mountain, close for the first time
// (`the_tor_top`, across the top at x 16). A purse on the top; a puffscale at the west foot.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_THE_TOR = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_the_tor',
  // The room's name, for the Room Editor.
  name: "THE TOR",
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
  breathing: { every: 11, phase: 5, strength: 0.9 },

  tiles: [
    '//////////////////////////////////',
    '//////////////////////////////////',
    '//////////////////////////////////',
    '//////////////////////////////////',
    '/////////////BBBBBBBBB////////////',
    '###########bBBBBBBBBBBb###########',
    '###########bBBBBBBBBBBB###########',
    '####WWWWWWWBBBBBBBBBBBBWWWWWWW####',
    '##WW.......bBBBBBBBBBBB.......WW##',
    '#W.........bBBBBBBBBBBB.........W#',
    '#......,...bBBBBBBBBBBb....,.....#',
    '#..*.......BBBBBBBBBBBb.......*..#',
    '#..........BBBBBBBBBBBb..........#',
    '#....,.....BBBBBBBBBBBb..........#',
    '#..........BBBBBBBBBBBB.....,....#',
    '#.........bBBBBBBBBBBBBb.........#',
    '#.........bBBBBBBBBBBBBb.........#',
    '..........bBBBBBBBBBBBBb..........',
    '..........bBBBBBBBBBBBBb..........',
    '#W.....,...bbBBBBBBBBbb........WW#',
    '##WWWW.....WbBBBBBBBBbW.....WWW###',
    '######WWWWWWWWWWWWWWWWWWWWWW######',
    '##################################',
    '##################################',
  ],

  playerStart: { x: 1, y: 17 },

  doors: [
    { x: 0, y: 17, w: 1, h: 2, to: 'bh_ember_ridge', spawn: { x: 42, y: 8 } },
    { x: 33, y: 17, w: 1, h: 2, to: 'bh_listening_rock', spawn: { x: 1, y: 8 } },
  ],

  // (27 Nov 2026) No scenes on the floor any more: the view north is an optional look (Z on it, below).
  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    // (draft, 4 Dec 2026) The boy's pile: three flat stones and a sweet wrapper, older than anything else here. A quiet look.
    { sprite: 'lc_boy_pile', x: 17, y: 8, text: 'boy_pile' },
    // The mountain, far off over the drop (decor, drawn on the drop's rows).
    { sprite: 'bh_far_mountain', x: 12, y: 3, decor: true, walkable: true, after: 'the_tor_top' },
    // (27 Nov 2026) Optional: before you've looked, the same view has a "!" and Z on it (from the top's north
    // edge, row 4) plays the_tor_top.
    { sprite: 'bh_far_mountain', x: 12, y: 3, walkable: true, text: 'bh_drop', notice: true, playScene: 'the_tor_top', until: 'the_tor_top' },
    // Up on the top.
    { sprite: 'el_scale_standing', x: 12, y: 7, text: 'scale_standing' },
    { sprite: 'el_scale_b', x: 18, y: 15, text: 'scale_lying' },
    { sprite: 'gold_pouch', x: 20, y: 6, text: 'tor_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'el_skin', x: 6, y: 8, decor: true },
    { sprite: 'sr_stump', x: 27, y: 8, decor: true },
    { sprite: 'cl6_fireweed', x: 10, y: 11, walkable: true, decor: true },
    { sprite: 'el_glass', x: 10, y: 12, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 5, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 4, y: 12, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    { enemy: 'puffscale', x: 5, y: 19, patrol: [2, 8], behaviour: 'patrol' },
  ],
};
