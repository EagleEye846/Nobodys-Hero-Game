// THE WALLOW: a vast smooth hollow pressed into the hill, ten tiles across, glassed black in long curving
// sweeps. Nothing grows in it and no ash lies in it. It's warm. Something lay here a long time; nobody
// says what. No music, no sound but the breath. `the_wallow` at the rim (x 10): one line each. No
// monsters, no puzzle.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_WALLOW = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_wallow',
  // The room's name, for the Room Editor.
  name: "THE WALLOW",
  // Drawn and lit as the Ash Road (heaps, embers, weather and fights all work here), with the ember
  // lands' look (`tileLook: 'ember'`) and its own title card (THE BREATHING HILLS, src/data/areas.js).
  area: 'ashroad',
  titleArea: 'hills',
  tileLook: 'ember',
  // The Wallow keeps its silence: no song here, not even the hills' quiet one ("In, and Out").
  music: null,
  ambience: null,
  weather: { kind: 'ash_warm', flakes: 0.18, haze: 0.5, gusts: 0.3, embers: 1.2, warm: 1.2, fall: 0.5 },
  battleArea: 'ashroad_cinders',
  vesWell: true,
  lamplight: { tint: '60, 22, 12' },
  // The land breathes out every so often (src/overworld/breathingHills.js). Nothing hangs on it.
  breathing: { every: 12, phase: 1, strength: 1.3 },

  tiles: [
    '########################################',
    '######WWWWWWWWWWWW######################',
    '####WW............WWWWWWWWWWWWWW########',
    '##WW..........,.................WWW#####',
    '#W...,..............................W###',
    '#.....................................W#',
    '.............................,........W#',
    '.......................................#',
    '#..*...................................#',
    '#.......,..............................#',
    '#......................................#',
    '#..............................,.......#',
    '#.,....................................#',
    '#......................................#',
    '#...*..................................#',
    '#...................................*..#',
    '#.......................................',
    '#.......................................',
    '#W.....,...............................#',
    '##W..................................W##',
    '###WW....................,.........WW###',
    '#####WWWW.......................WWWW####',
    '#########WWWWWWWWWWWWWWWWWWWWWWWW#######',
    '########################################',
  ],

  playerStart: { x: 1, y: 6 },

  doors: [
    { x: 0, y: 6, w: 1, h: 2, to: 'bh_wolf_hollow', spawn: { x: 32, y: 7 } },
    { x: 39, y: 16, w: 1, h: 2, to: 'bh_breath_vents', spawn: { x: 1, y: 9 } },
  ],

  // (27 Nov 2026) No scenes on the floor any more: the hollow is an optional look (the glassy patch, below).
  cutscenes: [
    // (draft, 4 Dec 2026) The wallow plays as you come in (Patrick: a scene that sets the place is mandatory).
    { x: 8, y: 2, w: 1, h: 19, scene: 'the_wallow' },
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    // The hollow itself, lying on the ground (rows 12-17, x 14-24).
    { sprite: 'bh_wallow', x: 14, y: 17, walkable: true, flat: true, text: 'wallow' },
    // The glassy patch at the west rim, where Bramble lies down in the_wallow.
    { sprite: 'el_glass', x: 13, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'el_scale_b', x: 30, y: 19, text: 'wallow_scale' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'el_skin', x: 20, y: 3, decor: true },
    { sprite: 'cl6_obsidian', x: 25, y: 3, decor: true },
    { sprite: 'cl6_fireweed_b', x: 13, y: 5, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 13, y: 6, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 19, y: 9, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 18, y: 10, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed', x: 20, y: 5, walkable: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },
};
