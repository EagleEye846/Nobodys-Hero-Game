// THE SHED SKIN: two valleys, a high one and a low one, and the only way between is a slot through the
// rock (x 14-17, rows 8-12). Across the slot, hung from a standing rock on either side, a shed skin as big
// as a tent, thin as paper, the ghosts of scales all over it. You walk under it. `the_shed_coat` in the
// slot (row 9). Free: no puzzle. A puffscale in the low valley's west end, off the way.
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_SHED_SKIN = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_shed_skin',
  // The room's name, for the Room Editor.
  name: "THE SHED SKIN",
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
  breathing: { every: 12, phase: 2, strength: 1 },

  tiles: [
    '####################################',
    '#####WWWWWWWW######WWWWWWW##########',
    '###WW........WWWWWW.......WWWWWWW###',
    '##W...................*.........WW##',
    '........,.......................W###',
    '...........*........,......*....####',
    '#W.....................,......WW####',
    '##WWWW.......................WW#####',
    '######WWWWWWWW....WWWWWWWWWWW#######',
    '##############....##################',
    '##############....##################',
    '##############....##################',
    '#######WWWWWWW....WWWWWW############',
    '####WWW......,..........WWWWWWWW....',
    '###W.....*..............,...........',
    '###.....................*......WW###',
    '####WWWW.....,.......WWWWWWWWWW#####',
    '####################################',
  ],

  playerStart: { x: 1, y: 4 },

  doors: [
    { x: 0, y: 4, w: 1, h: 2, to: 'bh_shelter_run', spawn: { x: 42, y: 4 } },
    { x: 35, y: 13, w: 1, h: 2, to: 'bh_wolf_hollow', spawn: { x: 1, y: 13 } },
  ],

  // (27 Nov 2026) No scenes on the floor any more: the skin is an optional look (Z on it, below).
  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    // The skin over the slot (walkable: you go under it; its standing rocks are the slot's walls).
    // (27 Nov 2026) Optional: Z on it the first time plays the_shed_coat (the "!" copy); after, the plain words.
    { sprite: 'bh_skin_tent', x: 13, y: 11, walkable: true, text: 'skin_tent', after: 'the_shed_coat' },
    { sprite: 'bh_skin_tent', x: 13, y: 11, walkable: true, text: 'skin_tent', notice: true, playScene: 'the_shed_coat', until: 'the_shed_coat' },
    { sprite: 'el_skin_b', x: 25, y: 4, text: 'shed_skin_small' },
    { sprite: 'el_scale', x: 26, y: 15, text: 'scale_lying' },
    { sprite: 'cl6_basalt_stubs', x: 4, y: 3, decor: true },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 6 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'el_skin', x: 15, y: 3, decor: true },
    { sprite: 'sr_stump', x: 7, y: 2, decor: true },
    { sprite: 'cl6_fireweed_b', x: 15, y: 4, walkable: true, decor: true },
    { sprite: 'cl6_cinders', x: 14, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass', x: 20, y: 14, walkable: true, flat: true, decor: true },
    { sprite: 'el_glass_b', x: 20, y: 15, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    // West end of the low valley (x 4-8, row 14), clear of the slot and the way east.
    { enemy: 'puffscale', x: 6, y: 14, patrol: [4, 8], behaviour: 'patrol' },
  ],
};
