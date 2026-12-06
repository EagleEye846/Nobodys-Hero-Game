// THE LISTENING ROCK: a quiet round hollow with one great grey rock in the middle, smooth in one place
// at head height where people have leaned to listen. Z on it: you put your ear to it, and you hear the
// breathing, loud, far down (no line explains it). No monsters, no puzzle.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_LISTENING_ROCK = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_listening_rock',
  // The room's name, for the Room Editor.
  name: "THE LISTENING ROCK",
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
  breathing: { every: 9, phase: 8, strength: 1.4 },

  tiles: [
    '##############################',
    '##########WWWWWWWWW###########',
    '######WWWW.........WWWWW######',
    '####WW..................WW####',
    '###W......................W###',
    '##W........................W##',
    '#W..........................W#',
    '#............................#',
    '..............................',
    '..............................',
    '#............................#',
    '#W..........................W#',
    '##W........................W##',
    '###W......................W###',
    '####WW..................WW####',
    '######WWWW.........WWWWW######',
    '##########WWWWWWWWW###########',
    '##############################',
  ],

  playerStart: { x: 1, y: 8 },

  doors: [
    { x: 0, y: 8, w: 1, h: 2, to: 'bh_the_tor', spawn: { x: 32, y: 17 } },
    { x: 29, y: 8, w: 1, h: 2, to: 'bh_the_cracks', spawn: { x: 1, y: 11 } },
  ],

  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    { sprite: 'bh_listening_rock', x: 13, y: 7, text: 'listening_rock' },
    { sprite: 'cl6_fireweed', x: 9, y: 12, walkable: true, decor: true },
    { sprite: 'cl6_tuft_b', x: 20, y: 4, walkable: true, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_obsidian', x: 13, y: 2, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 6, y: 3, decor: true },
    { sprite: 'cl6_fireweed', x: 22, y: 7, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 23, y: 7, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 10, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'el_ox_bones', x: 23, y: 10, walkable: true, flat: true, decor: true },
    // (end of the life pass)
    // (draft, 27 Nov 2026) A secret: soft ash heaped at the head of the ox's bones (24,11). Bramble digs it (after the dig
    // lesson) and there's a tin under it. The hints: the heap is patted flat, and it's the only soft ash in the hollow.
    { sprite: 'st_tin_box', x: 24, y: 11, text: 'rock_tin', gives: 'ox_bell', after: 'bh_ox_cache', taken: { gone: true } },
    { sprite: 'hd_soft_mound', x: 24, y: 11, dig: 'mound', text: 'rock_mound', dugText: 'rock_mound_dug', digSets: 'bh_ox_cache' },
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },
};
