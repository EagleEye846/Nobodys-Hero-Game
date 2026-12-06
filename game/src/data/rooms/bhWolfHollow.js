// THE WOLF HOLLOW: a round hollow with dens dug into its banks, their mouths scorched black. The pack
// lives here: three tinderwolves about the middle, and the way across goes through them (a set-piece
// fight; no puzzle). A purse by the south den.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_WOLF_HOLLOW = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_wolf_hollow',
  // The room's name, for the Room Editor.
  name: "THE WOLF HOLLOW",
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
  breathing: { every: 13, phase: 6, strength: 1 },

  tiles: [
    '##################################',
    '###########WWWWWWWWWW#############',
    '#######WWWW..........WWWWW########',
    '#####WW...................WWWWW###',
    '####W.........,...............WWW#',
    '###W.....................*.......#',
    '###...............................',
    '##W...............................',
    '##.......................,.....###',
    '#W...*.....................*...W##',
    '#...............,..............W##',
    '#.............................W###',
    '#W...........................W####',
    '............,...............W#####',
    '.........................,..W#####',
    '#W.....*...................W######',
    '##W...........,..........WW#######',
    '###W....................W#########',
    '####WW..............WWWW##########',
    '######WWWW.......WWW##############',
    '##########WWWWWWW#################',
    '##################################',
  ],

  playerStart: { x: 1, y: 13 },

  doors: [
    { x: 0, y: 13, w: 1, h: 2, to: 'bh_shed_skin', spawn: { x: 34, y: 14 } },
    { x: 33, y: 6, w: 1, h: 2, to: 'bh_wallow', spawn: { x: 1, y: 6 } },
  ],

  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    { sprite: 'bh_den', x: 12, y: 3, text: 'den' },
    { sprite: 'bh_den', x: 14, y: 18, text: 'den' },
    { sprite: 'gold_pouch', x: 17, y: 18, text: 'den_pouch', gold: 140, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'el_scale_b', x: 24, y: 16, text: 'scale_lying' },
    { sprite: 'cl6_cinders', x: 8, y: 9, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 6, y: 4, decor: true },
    { sprite: 'sr_stump', x: 17, y: 2, decor: true },
    { sprite: 'cl6_fireweed', x: 24, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 26, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 25, y: 11, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 18, y: 3, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 19, y: 3, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    // The pack, close together in the middle (they come two and three at a time).
    { enemy: 'tinderwolf', x: 14, y: 10, patrol: [11, 18], behaviour: 'wander' },
    { enemy: 'tinderwolf', x: 18, y: 12, patrol: [14, 22], behaviour: 'wander' },
    { enemy: 'tinderwolf', x: 20, y: 8, patrol: [16, 24], behaviour: 'wander' },
  ],
};
