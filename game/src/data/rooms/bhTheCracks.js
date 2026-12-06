// THE CRACKS: the FINALE. The way down out of the hills, cut off over and over. (draft, reworked 29 Nov 2026)
//   1. A crack right across the room (x 12): Ves gusts the heap (7, 11) east into it and smothers a way over (a
//      wind post in the south-west puts it back).
//   2. A band of hot ground (x 16-22) with one cool stone in each row of crossings (x 19): run it.
//   3. Out on the open ground, where the two tinderwolves work, the one live heap: Bramble takes an ember. It
//      lasts 12 tiles, and the skin over the way down is further than that.
//   4. By the wall, a cold fire-basket: light it, and it warms the ember again for the last stretch.
//   5. The one gap in the wall (x 34, rows 6-8) is a crack that breathes on its own: gust it or wait for it,
//      ember in hand.
//   6. Across the way down a shed skin: burn it. Dawdle in the chamber and the ember dies (the basket is two
//      steps back through the gap; the heap a little further).
// A purse in the chamber. (The plan's hiding, lures and crumbling edges are dropped, Patrick 24 Nov.)

export const BH_THE_CRACKS = {
  // Used to remember things about this room (like beaten enemies) and for doors.
  id: 'bh_the_cracks',
  // The room's name, for the Room Editor.
  name: "THE CRACKS",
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
  breathing: { every: 8, phase: 0, strength: 1.1 },
  embers: { reach: 12 },

  tiles: [
    '############################################',
    '##WWWW#W#WW#W#W###W#WWWWW#WW###WWWWW#W#WWWW#',
    '#W.W...WW...*..W+++++++W..W.....WWW...WW..W#',
    '#...........*...+++++++......*....W.......W#',
    '#...........*...+++++++....,......W.......W#',
    '#...,.......*...+++-+++...........W.......W#',
    '#...........*...+++++++..,................W#',
    '#...........*...+++++++...................W#',
    '#..*........*...+++++++...................W#',
    '#...........*...+++++++...........W.......W#',
    '#...........*...+++++++...,.......W.......W#',
    '............*...+++-+++...........W.........',
    '............*...+++-+++...........W.........',
    '#...........*...+++++++...........W.......W#',
    '#...........*...+++++++...........W.......W#',
    '#...........*...+++++++...........W...,...W#',
    '#......,....*...+++-+++...........W.......W#',
    '#........*..*...+++++++.......,...W.......W#',
    '#...........*...+++++++........*..W....*..W#',
    '#W....WW.W.W*W..+++++++...WW....WWWWW.W.W.W#',
    '#W#WWWW#WW###WW####WW###WWWW#W##WWWW#WWW#WW#',
    '############################################',
    '############################################',
  ],

  playerStart: { x: 1, y: 11 },

  doors: [
    { x: 0, y: 11, w: 1, h: 2, to: 'bh_listening_rock', spawn: { x: 28, y: 8 } },
    { x: 43, y: 11, w: 1, h: 2, to: 'bh_last_shelter', spawn: { x: 1, y: 9 } },
  ],

  cutscenes: [
  ],

  // Things you can press Z on. `text` names a section of interactions/hills.txt.
  textFile: 'interactions/hills.txt',
  props: [
    { sprite: 'ar_drift', x: 7, y: 11, heap: 1, text: 'heap' },
    { sprite: 'ar_windpost', x: 3, y: 17, text: 'windpost', ashReset: true, animation: 'ar_windpost', speed: 0.35 },
    // The gap in the wall: a crack that breathes on its own (up 2.6 s, down 2.0 s).
    { sprite: 'el_vent', x: 34, y: 6, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'gap', cycle: [2.6, 2.0] }, text: 'vent' },
    { sprite: 'el_vent', x: 34, y: 7, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'gap', cycle: [2.6, 2.0] }, text: 'vent' },
    { sprite: 'el_vent', x: 34, y: 8, walkable: true, flat: true, animation: 'el_vent', speed: 0.3, vent: { id: 'gap', cycle: [2.6, 2.0] }, text: 'vent' },
    // (29 Nov 2026) The live heap is out on the open ground now, past the hot band, where the pack runs: the ember
    // has to go the whole way to the skin from here, and it lasts 12 tiles, so it goes by the cold fire-basket by
    // the wall (light it: it warms the ember for the last stretch through the gap).
    { sprite: 'el_smoulder', x: 26, y: 5, text: 'smoulder', emberSource: true, animation: 'el_smoulder', speed: 0.35 },
    { sprite: 'bh_fire_basket', x: 32, y: 7, brazier: true, text: 'fire_basket' },
    { sprite: 'el_skin', x: 42, y: 11, burns: 'cracks_skin', text: 'cracks_skin', scorch: 'el_skin_ash' },
    { sprite: 'el_skin_b', x: 42, y: 12, burns: 'cracks_skin', text: 'cracks_skin', scorch: 'el_skin_ash' },
    { sprite: 'gold_pouch', x: 40, y: 17, text: 'chamber_pouch', gold: 150, taken: { sprite: 'gold_pouch_empty', text: 'gold_pouch_empty' } },
    { sprite: 'el_scale_standing_b', x: 27, y: 3, text: 'scale_standing' },
    // (draft, 26 Nov 2026) The life pass, chapter 6 (existing art): 7 pieces (2 standing, with bodies); kept clear of doors, spawns, scene walks, monster ranges, lanes and everything already here.
    { sprite: 'cl6_fumarole', x: 5, y: 2, decor: true },
    { sprite: 'cl6_basalt_stubs', x: 10, y: 2, decor: true },
    { sprite: 'cl6_fireweed', x: 14, y: 4, walkable: true, decor: true },
    { sprite: 'el_glass', x: 15, y: 4, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_cinders', x: 37, y: 19, walkable: true, flat: true, decor: true },
    { sprite: 'cl6_fireweed_b', x: 15, y: 19, walkable: true, decor: true },
    { sprite: 'el_glass_b', x: 14, y: 19, walkable: true, flat: true, decor: true },
    // (end of the life pass)
  ],
  tileTexts: { '#': 'bh_rock', W: 'bh_rock', O: 'bh_boulder', b: 'bh_ledge', B: 'bh_ledge', '*': 'bh_crack', '+': 'bh_hot', '-': 'bh_cool', '/': 'bh_drop', ',': 'bh_clinker', R: 'bh_wall', ':': 'bh_road' },

  npcs: [
    // The pack on the open ground between the hot band and the wall (rows 9 and 12: within four tiles).
    { enemy: 'tinderwolf', x: 27, y: 9, patrol: [24, 32], behaviour: 'patrol' },
    { enemy: 'tinderwolf', x: 29, y: 12, patrol: [24, 32], behaviour: 'patrol' },
  ],
};
