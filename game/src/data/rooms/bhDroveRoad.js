// THE DROVE ROAD: an old cattle road over the hills between two drystone walls, wide enough for a herd.
// By the way, the drovers' tally post: notched for every herd that went up to the summer grazing, a ring
// of carved cows walking round its top. Then and now (light): the post's words. A puffscale on the road;
// a purse over the north wall, through its gap. No puzzle.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_DROVE_ROAD = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_drove_road',
  // The room's name, for the Room Editor.
  name: "THE DROVE ROAD",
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
  breathing: { every: 12, phase: 7, strength: 0.9 },

  tiles: [
    '##########################################',
    '####WWWWWWW#########WWWWWWWWW#############',
    '##WW.......WWWWWWWWW.........WWWWWWWW#####',
    '#WW..*...........,.......*...........WWW##',
    '#........,...................,.......*...#',
    '#RRRRRRRRR.RRRRRRRRRRRRRRR..RRRRRRRRRRRRR#',
    '#......................................,.#',
    '#........................................#',
    '::::::::::::::::::::::::::::::::::::::::::',
    '::::::::::::::::::::::::::::::::::::::::::',
    '#........,...............................#',
    '#........................................#',
    '#RRRRRRRRRRRRR.RRRRRRRRRRRRRRRRR.RRRRRRRR#',
    '#....*.......,..........*.........,......#',
    '#WW.....................................W#',
    '###WWW.......,..........WWWWWW.......WWW##',
    '######WWWWWWWWWWWWWWWWWW######WWWWWWW#####',
    '##########################################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'bh_breath_vents', spawn: { x: 36, y: 9 } },
    { x: 41, y: 8, w: 1, h: 2, to: 'bh_ember_ridge', spawn: { x: 1, y: 8 } },
  ],

  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    { sprite: 'bh_tally_post', x: 20, y: 6, text: 'tally_post' },
    { sprite: 'gold_pouch', x: 14, y: 3, text: 'drove_pouch', gold: 110, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'el_scale', x: 32, y: 14, text: 'scale_lying' },
    { sprite: 'cl6_tuft', x: 6, y: 11, walkable: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 35, y: 6, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 9, y: 2, decor: true },
    { sprite: 'sr_stump', x: 29, y: 3, decor: true },
    { sprite: 'cl6_fireweed', x: 12, y: 14, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 11, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 16, y: 13, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 6, y: 8, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 7, y: 8, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    { enemy: 'puffscale', x: 30, y: 9, patrol: [26, 36], behaviour: 'patrol' },
  ],
};
