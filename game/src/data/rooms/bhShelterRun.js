// THE SHELTER RUN: a long open slope going up north-east, with old scales stuck upright in it like
// gravestones, and nothing else to tell one bit of it from another. Every so often the hills breathe
// out hard and the ash lifts off the whole slope (an ash storm, ashRoad.js `ashStorm`): you can see only a
// little way, and only the standing scales show through it (`marker`). Off the line of scales there
// are patches of hot ground and open cracks, so in the ash you follow the scales. A pair of tinderwolves
// work across the middle of the slope (rows 10 and 13); a puffscale low in the south-east. A purse in
// the lee of a scale. (The plan's hiding from the pack is dropped, Patrick 24 Nov: old tools only the
// grapple; this room is the chapter's own ash storm and markers instead.)
// (draft, 24 November 2026)
// Tile key (drawn by src/overworld/emberTiles.js, the ember lands' look):
//   #  basalt top   W  basalt face, in columns   .  black ground   ,  clinker   :  the old road
//   q  grey ash still lying   +  HOT GROUND (walk across it, don't stand on it)   -  a cool stone
//   /  a drop (solid)   O  boulder   R  a drystone wall   b / B  basalt step and shelf
//   *  a hot crack (solid until ash smothers it)

export const BH_SHELTER_RUN = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_shelter_run',
  // The room's name, for the Room Editor.
  name: "THE SHELTER RUN",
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
  breathing: { every: 14, phase: 9, strength: 1 },
  ashStorm: { every: 26, lasts: 9 },

  tiles: [
    '############################################',
    '#########WWWWWWW#######WWWWWWW##############',
    '####WWWWW.......WWWWWWW.......WWWWWWWWW#####',
    '##WW......+++.................*.......WWW###',
    '#W.......++++.......*.......................',
    '#.....*...++..............+++.........,.....',
    '#.................,......++++...*.......W###',
    '#...++.......*............++............W###',
    '#..++++.................,..........*....W###',
    '#...++....,.......*..............+......####',
    '#...............+++..........,...++.....####',
    '#.....*........+++++...................W####',
    '#................+++.....*..........,..W####',
    '#..,.......*...........................W####',
    '#.........................++.......*...W####',
    '.........,.........*.....++++..........#####',
    '..............+..........++.........,..#####',
    '#W..*........+++..............*........#####',
    '##W.........,.+.........,..........WWWW#####',
    '###WWWW.........WWWWWWW......WWWWWW#########',
    '#######WWWWWWWWW#######WWWWWW###############',
    '############################################',
  ],

  playerStart: { x: 1, y: 15 },

  doors: [
    { x: 0, y: 15, w: 1, h: 2, to: 'bh_first_breath', spawn: { x: 38, y: 9 } },
    { x: 43, y: 4, w: 1, h: 2, to: 'bh_shed_skin', spawn: { x: 1, y: 4 } },
  ],

  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    // The line of standing scales up the slope: they show through the ash.
    { sprite: 'el_scale_standing', x: 6, y: 13, text: 'scale_marker', marker: true },
    { sprite: 'el_scale_standing_b', x: 11, y: 11, text: 'scale_marker', marker: true },
    { sprite: 'el_scale_standing', x: 20, y: 7, text: 'scale_marker', marker: true },
    { sprite: 'el_scale_standing_b', x: 27, y: 8, text: 'scale_marker', marker: true },
    { sprite: 'el_scale_standing', x: 33, y: 6, text: 'scale_marker', marker: true },
    { sprite: 'el_scale_standing_b', x: 36, y: 4, text: 'scale_marker', marker: true },
    { sprite: 'gold_pouch', x: 30, y: 13, text: 'run_pouch', gold: 120, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'el_skin', x: 4, y: 18, text: 'shed_skin_small' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 8 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 17, y: 3, decor: true },
    { sprite: 'cl6_obsidian', x: 5, y: 3, decor: true },
    { sprite: 'cl6_fireweed', x: 16, y: 16, walkable: true, decor: true },
    { sprite: 'el_glass', x: 17, y: 16, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 12, y: 19, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 29, y: 18, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 28, y: 18, walkable: true, flat: true, decor: true },
    { sprite: 'el_claw_marks', x: 33, y: 3, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    // The pair across the middle of the slope (within four tiles: they come as a pack); the puffscale low down.
    { enemy: 'tinderwolf', x: 22, y: 10, patrol: [20, 28], behaviour: 'patrol' },
    { enemy: 'tinderwolf', x: 24, y: 13, patrol: [16, 30], behaviour: 'patrol' },
    { enemy: 'puffscale', x: 35, y: 17, patrol: [32, 38], behaviour: 'patrol' },
  ],
};
