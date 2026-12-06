// THE FIRST BREATH: the way up out of Slagside comes over a rise into a wide low valley of black
// ground, cracked all over, and the first thing that happens is the whole valley breathing out. Every
// crack in it at once: a long slow push of hot air, the ash lifting and settling. `the_hills_breathe`
// as you come in (the trigger at x 5, rows 3-16; the walks keep to x 3-9, rows 8-11). Free: no puzzle.
// A puffscale out in the south-east (x 26-34, row 14), off the walks. A purse by the crack in the
// north-east corner.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_FIRST_BREATH = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_first_breath',
  // The room's name, for the Room Editor.
  name: "THE FIRST BREATH",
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
  breathing: { every: 13, phase: 4, strength: 1.1 },

  tiles: [
    '########################################',
    '#####WWWWW##########WWWWWWW#############',
    '###WW.....WWWW#####W.......WW####WWWW###',
    '##W...*.......WWWWW....*.....WWWW....W##',
    '#W.......................,..........*.W#',
    '#.....,......*..................*......#',
    '#..*..................*................#',
    '#.........,.....*...........,......*...#',
    '#......*......................*........#',
    '::::::::::::.......:::::::::......::::::',
    '::::::::::::::::::::::::::::::::::::::::',
    '#.....*.........,.......*..........*...#',
    '#..,.......*..........................,#',
    '#.....................*.....,......*...#',
    '#...*......,.....*.....................#',
    '#W..........................*.......WW##',
    '##W.....*......WWW.........,.....WWW####',
    '###WWW.....WWWW###WWWW.......WWWW#######',
    '######WWWWW###########WWWWWWW###########',
    '########################################',
  ],

  playerStart: { x: 1, y: 9 },

  doors: [
    // Slagside (the far ledge, being built: the plan's id)
    { x: 0, y: 9, w: 1, h: 2, to: 'ss_far_ledge', spawn: { x: 28, y: 8 } },
    { x: 39, y: 9, w: 1, h: 2, to: 'bh_shelter_run', spawn: { x: 1, y: 15 } },
  ],

  cutscenes: [
    { x: 5, y: 3, w: 1, h: 14, scene: 'the_hills_breathe' },
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    { sprite: 'el_scale_standing', x: 14, y: 6, text: 'scale_standing' },
    { sprite: 'el_scale', x: 24, y: 13, text: 'scale_lying' },
    { sprite: 'el_skin_b', x: 30, y: 16, text: 'shed_skin_small' },
    { sprite: 'gold_pouch', x: 37, y: 4, text: 'first_pouch', gold: 100, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'cl6_fireweed', x: 8, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_obsidian', x: 18, y: 15, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 19, y: 3, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 10, y: 3, decor: true },
    { sprite: 'cl6_fireweed', x: 33, y: 9, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 34, y: 8, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 18, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 19, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 12, y: 14, walkable: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    // Clear of the arrival walks (x 3-9, rows 8-11).
    { enemy: 'puffscale', x: 30, y: 14, patrol: [26, 34], behaviour: 'patrol' },
  ],
};
